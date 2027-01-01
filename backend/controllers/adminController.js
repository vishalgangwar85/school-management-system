const User       = require('../models/User');
const Student    = require('../models/Student');
const Teacher    = require('../models/Teacher');
const Class      = require('../models/Class');
const Attendance = require('../models/Attendance');
const Fee        = require('../models/Fee');
const Mark       = require('../models/Mark');
const Assignment = require('../models/Assignment');

const escapeRegex = (str) => String(str).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const parsePagination = (page, limit, maxLimit = 200) => {
  const safePage  = Math.max(1, parseInt(page, 10) || 1);
  const safeLimit = Math.min(maxLimit, Math.max(1, parseInt(limit, 10) || 10));
  return { page: safePage, limit: safeLimit };
};

// GET /api/admin/dashboard
exports.getDashboard = async (req, res, next) => {
  try {
    const [totalStudents, totalTeachers, totalClasses, pendingFees] = await Promise.all([
      Student.countDocuments(),
      Teacher.countDocuments(),
      Class.countDocuments(),
      Fee.countDocuments({ status: { $in: ['pending', 'overdue'] } }),
    ]);

    const sixMonthsAgo = new Date();
    sixMonthsAgo.setUTCMonth(sixMonthsAgo.getUTCMonth() - 6);
    const feeCollection = await Fee.aggregate([
      { $match: { status: 'paid', paidDate: { $gte: sixMonthsAgo } } },
      {
        $group: {
          _id: { year: { $year: '$paidDate' }, month: { $month: '$paidDate' } },
          total: { $sum: '$amount' },
        },
      },
      { $sort: { '_id.year': 1, '_id.month': 1 } },
      { $project: { _id: '$_id.month', year: '$_id.year', total: 1 } },
    ]);

    const now = new Date();
    const today = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()));
    const tomorrow = new Date(today.getTime() + 24 * 60 * 60 * 1000);
    const todayAttendance = await Attendance.aggregate([
      { $match: { date: { $gte: today, $lt: tomorrow } } },
      { $group: { _id: '$status', count: { $sum: 1 } } },
    ]);

    const gradeDistribution = await Student.aggregate([
      { $group: { _id: '$grade', count: { $sum: 1 } } },
      { $sort: { _id: 1 } },
    ]);

    const recentPayments = await Fee.find({ status: 'paid' })
      .populate({ path: 'student', populate: { path: 'user', select: 'name' } })
      .sort('-paidDate')
      .limit(5);

    res.json({
      success: true,
      data: {
        stats: { totalStudents, totalTeachers, totalClasses, pendingFees },
        feeCollection,
        todayAttendance,
        gradeDistribution,
        recentPayments,
      },
    });
  } catch (err) {
    next(err);
  }
};

// ── STUDENTS ──────────────────────────────────────────────
exports.getStudents = async (req, res, next) => {
  try {
    const { search, grade, section } = req.query;
    const { page, limit } = parsePagination(req.query.page, req.query.limit);
    const query = {};
    if (grade) query.grade = String(grade).trim();
    if (section) query.section = String(section).trim().toUpperCase();
    if (search && String(search).trim()) {
      const safeSearch = escapeRegex(String(search).trim());
      const users = await User.find({
        $or: [
          { name: { $regex: safeSearch, $options: 'i' } },
          { email: { $regex: safeSearch, $options: 'i' } },
        ],
      }).select('_id');
      query.$or = [
        { user: { $in: users.map((u) => u._id) } },
        { rollNumber: { $regex: safeSearch, $options: 'i' } },
      ];
    }

    const total = await Student.countDocuments(query);
    const students = await Student.find(query)
      .populate('user', 'name email isActive')
      .populate('class', 'name grade section')
      .sort('-createdAt')
      .skip((page - 1) * limit)
      .limit(limit);

    res.json({
      success: true,
      count: students.length,
      total,
      pages: Math.max(1, Math.ceil(total / limit)),
      currentPage: page,
      data: students,
    });
  } catch (err) {
    next(err);
  }
};

exports.getStudent = async (req, res, next) => {
  try {
    const student = await Student.findById(req.params.id).populate('user', '-password').populate('class');
    if (!student) return res.status(404).json({ success: false, message: 'Student not found' });
    res.json({ success: true, data: student });
  } catch (err) {
    next(err);
  }
};

exports.createStudent = async (req, res, next) => {
  let createdUser = null;
  try {
    const {
      name, email, password, loginId, rollNumber, grade, section,
      classId, phone, dateOfBirth, gender, address, parentName, parentPhone, parentEmail,
    } = req.body || {};

    if (!name || !email || !rollNumber || !grade || !section) {
      return res.status(400).json({
        success: false,
        message: 'Name, email, rollNumber, grade, and section are required',
      });
    }
    if (typeof password !== 'string' || password.length < 8) {
      return res.status(400).json({
        success: false,
        message: 'An initial password of at least 8 characters is required',
      });
    }

    const normalizedEmail = String(email).trim().toLowerCase();
    const normalizedRoll  = String(rollNumber).trim().toUpperCase();
    const normalizedLogin = loginId && String(loginId).trim() ? String(loginId).trim().toUpperCase() : normalizedRoll;

    const [existingUser, existingStudent, existingLogin] = await Promise.all([
      User.findOne({ email: normalizedEmail }),
      Student.findOne({ rollNumber: normalizedRoll }),
      User.findOne({ loginId: normalizedLogin }),
    ]);
    if (existingUser) {
      return res.status(400).json({ success: false, message: 'email already exists' });
    }
    if (existingStudent) {
      return res.status(400).json({ success: false, message: 'rollNumber already exists' });
    }
    if (existingLogin) {
      return res.status(400).json({ success: false, message: 'loginId already exists' });
    }

    createdUser = await User.create({
      name: String(name).trim(),
      email: normalizedEmail,
      loginId: normalizedLogin,
      password,
      role: 'student',
      mustChangePassword: true,
    });

    const studentPayload = {
      user: createdUser._id,
      rollNumber: normalizedRoll,
      grade: String(grade).trim(),
      section: String(section).trim().toUpperCase(),
      phone,
      address,
      parentName,
      parentPhone,
      parentEmail,
    };
    if (classId && String(classId).trim()) studentPayload.class = classId;
    if (dateOfBirth) studentPayload.dateOfBirth = dateOfBirth;
    if (gender && String(gender).trim()) studentPayload.gender = gender;

    const student = await Student.create(studentPayload);
    const populated = await Student.findById(student._id).populate('user', '-password').populate('class');
    res.status(201).json({ success: true, data: populated });
  } catch (err) {
    if (createdUser) {
      await User.findByIdAndDelete(createdUser._id).catch(() => {});
    }
    next(err);
  }
};

exports.updateStudent = async (req, res, next) => {
  try {
    const {
      name, email, rollNumber, grade, section, classId,
      phone, address, parentName, parentPhone, parentEmail, feeStatus, gender, dateOfBirth,
    } = req.body || {};

    const student = await Student.findById(req.params.id);
    if (!student) return res.status(404).json({ success: false, message: 'Student not found' });

    if (rollNumber !== undefined && String(rollNumber).trim()) {
      const normalizedRoll = String(rollNumber).trim().toUpperCase();
      const dupRoll = await Student.findOne({ rollNumber: normalizedRoll, _id: { $ne: student._id } });
      if (dupRoll) {
        return res.status(400).json({ success: false, message: 'rollNumber already exists' });
      }
    }

    if (name !== undefined || email !== undefined) {
      const userUpdates = {};
      if (name !== undefined && String(name).trim()) userUpdates.name = String(name).trim();
      if (email !== undefined && String(email).trim()) userUpdates.email = String(email).trim().toLowerCase();
      if (Object.keys(userUpdates).length > 0) {
        await User.findByIdAndUpdate(student.user, userUpdates, { new: true, runValidators: true });
      }
    }

    const updateSet = {};
    const updateUnset = {};
    if (rollNumber !== undefined && String(rollNumber).trim()) updateSet.rollNumber = String(rollNumber).trim().toUpperCase();
    if (grade !== undefined) updateSet.grade = String(grade).trim();
    if (section !== undefined) updateSet.section = String(section).trim().toUpperCase();
    if (classId !== undefined) {
      if (classId && String(classId).trim()) updateSet.class = classId;
      else updateUnset.class = 1;
    }
    if (phone !== undefined) updateSet.phone = phone;
    if (address !== undefined) updateSet.address = address;
    if (parentName !== undefined) updateSet.parentName = parentName;
    if (parentPhone !== undefined) updateSet.parentPhone = parentPhone;
    if (parentEmail !== undefined) updateSet.parentEmail = parentEmail;
    if (feeStatus !== undefined && feeStatus !== '') updateSet.feeStatus = feeStatus;
    if (dateOfBirth !== undefined) {
      if (dateOfBirth) updateSet.dateOfBirth = dateOfBirth;
      else updateUnset.dateOfBirth = 1;
    }
    if (gender !== undefined) {
      if (gender && String(gender).trim()) updateSet.gender = gender;
      else updateUnset.gender = 1;
    }

    const updateDoc = {};
    if (Object.keys(updateSet).length > 0) updateDoc.$set = updateSet;
    if (Object.keys(updateUnset).length > 0) updateDoc.$unset = updateUnset;

    const updated = await Student.findByIdAndUpdate(req.params.id, updateDoc, {
      new: true,
      runValidators: true,
    })
      .populate('user', '-password')
      .populate('class');

    res.json({ success: true, data: updated });
  } catch (err) {
    next(err);
  }
};

exports.deleteStudent = async (req, res, next) => {
  try {
    const student = await Student.findById(req.params.id);
    if (!student) return res.status(404).json({ success: false, message: 'Student not found' });

    await Promise.all([
      Attendance.deleteMany({ student: student._id }),
      Mark.deleteMany({ student: student._id }),
      Fee.deleteMany({ student: student._id }),
      User.findByIdAndDelete(student.user),
      Student.findByIdAndDelete(req.params.id),
    ]);

    res.json({ success: true, message: 'Student deleted' });
  } catch (err) {
    next(err);
  }
};

// ── TEACHERS ──────────────────────────────────────────────
exports.getTeachers = async (req, res, next) => {
  try {
    const { search } = req.query;
    const { page, limit } = parsePagination(req.query.page, req.query.limit);
    const query = {};
    if (search && String(search).trim()) {
      const safeSearch = escapeRegex(String(search).trim());
      const users = await User.find({
        $or: [
          { name: { $regex: safeSearch, $options: 'i' } },
          { email: { $regex: safeSearch, $options: 'i' } },
        ],
      }).select('_id');
      query.$or = [
        { user: { $in: users.map((u) => u._id) } },
        { employeeId: { $regex: safeSearch, $options: 'i' } },
        { department: { $regex: safeSearch, $options: 'i' } },
      ];
    }

    const total = await Teacher.countDocuments(query);
    const teachers = await Teacher.find(query)
      .populate('user', 'name email isActive')
      .populate('assignedClasses', 'name grade section')
      .sort('-createdAt')
      .skip((page - 1) * limit)
      .limit(limit);

    res.json({
      success: true,
      count: teachers.length,
      total,
      pages: Math.max(1, Math.ceil(total / limit)),
      currentPage: page,
      data: teachers,
    });
  } catch (err) {
    next(err);
  }
};

exports.createTeacher = async (req, res, next) => {
  let createdUser = null;
  try {
    const {
      name, email, password, loginId, employeeId, department, subjects,
      qualification, phone, address, salary, assignedClasses,
    } = req.body || {};

    if (!name || !email || !employeeId || !department) {
      return res.status(400).json({
        success: false,
        message: 'Name, email, employeeId, and department are required',
      });
    }
    if (typeof password !== 'string' || password.length < 8) {
      return res.status(400).json({
        success: false,
        message: 'An initial password of at least 8 characters is required',
      });
    }

    const normalizedEmail = String(email).trim().toLowerCase();
    const normalizedEmpId = String(employeeId).trim().toUpperCase();
    const normalizedLogin = loginId && String(loginId).trim() ? String(loginId).trim().toUpperCase() : normalizedEmpId;

    const [existingUser, existingTeacher, existingLogin] = await Promise.all([
      User.findOne({ email: normalizedEmail }),
      Teacher.findOne({ employeeId: normalizedEmpId }),
      User.findOne({ loginId: normalizedLogin }),
    ]);
    if (existingUser) {
      return res.status(400).json({ success: false, message: 'email already exists' });
    }
    if (existingTeacher) {
      return res.status(400).json({ success: false, message: 'employeeId already exists' });
    }
    if (existingLogin) {
      return res.status(400).json({ success: false, message: 'loginId already exists' });
    }

    createdUser = await User.create({
      name: String(name).trim(),
      email: normalizedEmail,
      loginId: normalizedLogin,
      password,
      role: 'teacher',
      mustChangePassword: true,
    });

    const teacher = await Teacher.create({
      user: createdUser._id,
      employeeId: normalizedEmpId,
      department: String(department).trim(),
      subjects: Array.isArray(subjects)
        ? subjects.map((s) => String(s).trim()).filter(Boolean)
        : typeof subjects === 'string'
        ? subjects.split(',').map((s) => s.trim()).filter(Boolean)
        : [],
      qualification,
      phone,
      address,
      salary: salary !== '' && salary !== undefined && !Number.isNaN(Number(salary)) ? Number(salary) : 0,
      assignedClasses: Array.isArray(assignedClasses) ? assignedClasses.filter(Boolean) : [],
    });

    const populated = await Teacher.findById(teacher._id)
      .populate('user', '-password')
      .populate('assignedClasses');

    res.status(201).json({ success: true, data: populated });
  } catch (err) {
    if (createdUser) {
      await User.findByIdAndDelete(createdUser._id).catch(() => {});
    }
    next(err);
  }
};

exports.updateTeacher = async (req, res, next) => {
  try {
    const {
      name, email, employeeId, department, qualification,
      phone, address, salary, assignedClasses,
    } = req.body || {};

    const teacher = await Teacher.findById(req.params.id);
    if (!teacher) return res.status(404).json({ success: false, message: 'Teacher not found' });

    if (employeeId !== undefined && String(employeeId).trim()) {
      const normalizedEmpId = String(employeeId).trim().toUpperCase();
      const dupEmp = await Teacher.findOne({ employeeId: normalizedEmpId, _id: { $ne: teacher._id } });
      if (dupEmp) {
        return res.status(400).json({ success: false, message: 'employeeId already exists' });
      }
    }

    if (name !== undefined || email !== undefined) {
      const userUpdates = {};
      if (name !== undefined && String(name).trim()) userUpdates.name = String(name).trim();
      if (email !== undefined && String(email).trim()) userUpdates.email = String(email).trim().toLowerCase();
      if (Object.keys(userUpdates).length > 0) {
        await User.findByIdAndUpdate(teacher.user, userUpdates, { new: true, runValidators: true });
      }
    }

    const teacherUpdates = {};
    if (employeeId !== undefined && String(employeeId).trim()) teacherUpdates.employeeId = String(employeeId).trim().toUpperCase();
    if (department !== undefined) teacherUpdates.department = String(department).trim();
    if (qualification !== undefined) teacherUpdates.qualification = qualification;
    if (phone !== undefined) teacherUpdates.phone = phone;
    if (address !== undefined) teacherUpdates.address = address;
    if (salary !== undefined) {
      teacherUpdates.salary = salary === '' || Number.isNaN(Number(salary)) ? 0 : Number(salary);
    }
    if (Array.isArray(assignedClasses)) {
      teacherUpdates.assignedClasses = assignedClasses.filter(Boolean);
    }

    const updated = await Teacher.findByIdAndUpdate(req.params.id, teacherUpdates, {
      new: true,
      runValidators: true,
    })
      .populate('user', '-password')
      .populate('assignedClasses');

    res.json({ success: true, data: updated });
  } catch (err) {
    next(err);
  }
};

exports.deleteTeacher = async (req, res, next) => {
  try {
    const teacher = await Teacher.findById(req.params.id);
    if (!teacher) return res.status(404).json({ success: false, message: 'Teacher not found' });

    await Promise.all([
      Class.updateMany({ teacher: teacher._id }, { $unset: { teacher: 1 } }),
      Class.updateMany({ classTeacher: teacher._id }, { $unset: { classTeacher: 1 } }),
      Assignment.deleteMany({ teacher: teacher._id }),
      Mark.updateMany({ teacher: teacher._id }, { $unset: { teacher: 1 } }),
      User.findByIdAndDelete(teacher.user),
      Teacher.findByIdAndDelete(req.params.id),
    ]);

    res.json({ success: true, message: 'Teacher deleted' });
  } catch (err) {
    next(err);
  }
};

// ── CLASSES ───────────────────────────────────────────────
exports.getClasses = async (req, res, next) => {
  try {
    const classes = await Class.find()
      .populate({ path: 'teacher', populate: { path: 'user', select: 'name email' } })
      .populate({ path: 'classTeacher', populate: { path: 'user', select: 'name email' } })
      .sort('grade section');
    res.json({ success: true, data: classes });
  } catch (err) {
    next(err);
  }
};

exports.createClass = async (req, res, next) => {
  try {
    const { name, grade, section, subject, teacher, classTeacher, academicSession, room, isActive } = req.body || {};
    if (!name || !grade || !section) {
      return res.status(400).json({ success: false, message: 'Name, grade, and section are required' });
    }

    const payload = {
      name: String(name).trim(),
      grade: String(grade).trim(),
      section: String(section).trim().toUpperCase(),
      subject,
      academicSession: academicSession ? String(academicSession).trim() : '',
      room,
    };
    if (typeof isActive === 'boolean') payload.isActive = isActive;
    if (teacher && String(teacher).trim()) payload.teacher = teacher;
    if (classTeacher && String(classTeacher).trim()) payload.classTeacher = classTeacher;

    const cls = await Class.create(payload);

    const teacherIds = [...new Set([cls.teacher, cls.classTeacher].filter(Boolean).map(String))];
    for (const tid of teacherIds) {
      await Teacher.findByIdAndUpdate(tid, { $addToSet: { assignedClasses: cls._id } });
    }

    const populated = await Class.findById(cls._id)
      .populate({ path: 'teacher', populate: { path: 'user', select: 'name email' } })
      .populate({ path: 'classTeacher', populate: { path: 'user', select: 'name email' } });

    res.status(201).json({ success: true, data: populated });
  } catch (err) {
    next(err);
  }
};

exports.updateClass = async (req, res, next) => {
  try {
    const existing = await Class.findById(req.params.id);
    if (!existing) return res.status(404).json({ success: false, message: 'Class not found' });

    const { name, grade, section, subject, teacher, classTeacher, academicSession, room, isActive } = req.body || {};
    const updateSet = {};
    const updateUnset = {};

    if (name !== undefined) updateSet.name = String(name).trim();
    if (grade !== undefined) updateSet.grade = String(grade).trim();
    if (section !== undefined) updateSet.section = String(section).trim().toUpperCase();
    if (subject !== undefined) updateSet.subject = subject;
    if (academicSession !== undefined) updateSet.academicSession = String(academicSession || '').trim();
    if (room !== undefined) updateSet.room = room;
    if (typeof isActive === 'boolean') updateSet.isActive = isActive;

    let nextTeacherId = existing.teacher ? existing.teacher.toString() : null;
    if (teacher !== undefined) {
      if (teacher && String(teacher).trim()) {
        updateSet.teacher = teacher;
        nextTeacherId = String(teacher);
      } else {
        updateUnset.teacher = 1;
        nextTeacherId = null;
      }
    }

    let nextClassTeacherId = existing.classTeacher ? existing.classTeacher.toString() : null;
    if (classTeacher !== undefined) {
      if (classTeacher && String(classTeacher).trim()) {
        updateSet.classTeacher = classTeacher;
        nextClassTeacherId = String(classTeacher);
      } else {
        updateUnset.classTeacher = 1;
        nextClassTeacherId = null;
      }
    }

    const updateDoc = {};
    if (Object.keys(updateSet).length > 0) updateDoc.$set = updateSet;
    if (Object.keys(updateUnset).length > 0) updateDoc.$unset = updateUnset;

    const cls = await Class.findByIdAndUpdate(req.params.id, updateDoc, {
      new: true,
      runValidators: true,
    })
      .populate({ path: 'teacher', populate: { path: 'user', select: 'name email' } })
      .populate({ path: 'classTeacher', populate: { path: 'user', select: 'name email' } });

    const prevTeacherId = existing.teacher ? existing.teacher.toString() : null;
    if (prevTeacherId !== nextTeacherId) {
      if (prevTeacherId && prevTeacherId !== nextClassTeacherId) {
        await Teacher.findByIdAndUpdate(prevTeacherId, { $pull: { assignedClasses: cls._id } });
      }
      if (nextTeacherId) {
        await Teacher.findByIdAndUpdate(nextTeacherId, { $addToSet: { assignedClasses: cls._id } });
      }
    }
    const prevClassTeacherId = existing.classTeacher ? existing.classTeacher.toString() : null;
    if (prevClassTeacherId !== nextClassTeacherId) {
      if (prevClassTeacherId && prevClassTeacherId !== nextTeacherId) {
        await Teacher.findByIdAndUpdate(prevClassTeacherId, { $pull: { assignedClasses: cls._id } });
      }
      if (nextClassTeacherId) {
        await Teacher.findByIdAndUpdate(nextClassTeacherId, { $addToSet: { assignedClasses: cls._id } });
      }
    }

    res.json({ success: true, data: cls });
  } catch (err) {
    next(err);
  }
};

exports.deleteClass = async (req, res, next) => {
  try {
    const cls = await Class.findById(req.params.id);
    if (!cls) return res.status(404).json({ success: false, message: 'Class not found' });

    await Promise.all([
      Teacher.updateMany({ assignedClasses: cls._id }, { $pull: { assignedClasses: cls._id } }),
      Student.updateMany({ class: cls._id }, { $unset: { class: 1 } }),
      Class.findByIdAndDelete(req.params.id),
    ]);

    res.json({ success: true, message: 'Class deleted' });
  } catch (err) {
    next(err);
  }
};

// ── FEES ──────────────────────────────────────────────────
exports.getFees = async (req, res, next) => {
  try {
    const { status } = req.query;
    const { page, limit } = parsePagination(req.query.page, req.query.limit);
    const query = typeof status === 'string' && status.trim() ? { status: status.trim() } : {};

    const [total, fees, summaryAgg] = await Promise.all([
      Fee.countDocuments(query),
      Fee.find(query)
        .populate({ path: 'student', populate: { path: 'user', select: 'name email' } })
        .sort('-createdAt')
        .skip((page - 1) * limit)
        .limit(limit),
      Fee.aggregate([
        {
          $group: {
            _id: '$status',
            amount: { $sum: '$amount' },
          },
        },
      ]),
    ]);

    const summary = { totalPaid: 0, totalPending: 0, totalAmount: 0 };
    for (const row of summaryAgg) {
      summary.totalAmount += row.amount;
      if (row._id === 'paid') summary.totalPaid += row.amount;
      else summary.totalPending += row.amount;
    }

    res.json({
      success: true,
      total,
      pages: Math.max(1, Math.ceil(total / limit)),
      currentPage: page,
      summary,
      data: fees,
    });
  } catch (err) {
    next(err);
  }
};

exports.createFee = async (req, res, next) => {
  try {
    const { student, amount, type, status, dueDate, paidDate, month, year, paymentMethod, transactionId, remarks } = req.body || {};
    if (!student || amount === undefined || amount === '' || !dueDate) {
      return res.status(400).json({ success: false, message: 'Student, amount, and dueDate are required' });
    }

    const numericAmount = Number(amount);
    if (Number.isNaN(numericAmount) || numericAmount < 0) {
      return res.status(400).json({ success: false, message: 'Amount must be a non-negative number' });
    }

    const feeData = {
      student,
      amount: numericAmount,
      type: type || 'tuition',
      status: status || 'pending',
      dueDate,
      month,
      year: year ? Number(year) : new Date(dueDate).getUTCFullYear(),
      paymentMethod: paymentMethod || 'cash',
      transactionId,
      remarks,
      collectedBy: req.user._id,
    };

    if (feeData.status === 'paid') {
      feeData.paidDate = paidDate || new Date();
    }

    const fee = await Fee.create(feeData);
    const populated = await Fee.findById(fee._id).populate({
      path: 'student',
      populate: { path: 'user', select: 'name email' },
    });
    res.status(201).json({ success: true, data: populated });
  } catch (err) {
    next(err);
  }
};

exports.updateFee = async (req, res, next) => {
  try {
    const { student, amount, type, status, dueDate, paidDate, month, year, paymentMethod, transactionId, remarks } = req.body || {};
    const existing = await Fee.findById(req.params.id);
    if (!existing) return res.status(404).json({ success: false, message: 'Fee not found' });

    if (student !== undefined) existing.student = student;
    if (amount !== undefined && amount !== '') {
      const numericAmount = Number(amount);
      if (Number.isNaN(numericAmount) || numericAmount < 0) {
        return res.status(400).json({ success: false, message: 'Amount must be a non-negative number' });
      }
      existing.amount = numericAmount;
    }
    if (type !== undefined) existing.type = type;
    if (dueDate !== undefined) existing.dueDate = dueDate;
    if (month !== undefined) existing.month = month;
    if (year !== undefined) existing.year = Number(year);
    if (paymentMethod !== undefined) existing.paymentMethod = paymentMethod;
    if (transactionId !== undefined) existing.transactionId = transactionId;
    if (remarks !== undefined) existing.remarks = remarks;

    if (status !== undefined) {
      existing.status = status;
      if (status === 'paid') {
        existing.paidDate = paidDate || existing.paidDate || new Date();
        if (!existing.collectedBy) existing.collectedBy = req.user._id;
      } else {
        existing.paidDate = null;
      }
    }

    await existing.save();

    const fee = await Fee.findById(existing._id).populate({
      path: 'student',
      populate: { path: 'user', select: 'name email' },
    });

    res.json({ success: true, data: fee });
  } catch (err) {
    next(err);
  }
};
