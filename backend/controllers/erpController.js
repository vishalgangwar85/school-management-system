const User              = require('../models/User');
const Staff             = require('../models/Staff');
const Teacher           = require('../models/Teacher');
const Student           = require('../models/Student');
const Class             = require('../models/Class');
const Attendance        = require('../models/Attendance');
const TeacherAttendance = require('../models/TeacherAttendance');
const AcademicSession   = require('../models/AcademicSession');
const Syllabus          = require('../models/Syllabus');
const Exam              = require('../models/Exam');
const Mark              = require('../models/Mark');
const LeaveRequest      = require('../models/LeaveRequest');
const FeeStructure      = require('../models/FeeStructure');
const Fee               = require('../models/Fee');

const escapeRegex = (str) => String(str).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const parseUTCDate = (dateInput) => {
  if (!dateInput) return null;
  if (typeof dateInput === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(dateInput.trim())) {
    const [y, m, d] = dateInput.trim().split('-').map(Number);
    return new Date(Date.UTC(y, m - 1, d, 0, 0, 0, 0));
  }
  const parsed = new Date(dateInput);
  if (Number.isNaN(parsed.getTime())) return null;
  return new Date(Date.UTC(parsed.getUTCFullYear(), parsed.getUTCMonth(), parsed.getUTCDate()));
};

// ── UNIFIED USER ACCOUNTS (STATUS, RESET PASSWORD, CREATE ADMIN) ──────────
exports.getUsers = async (req, res, next) => {
  try {
    const { role, status, search } = req.query;
    const query = {};
    if (role) query.role = String(role).trim();
    if (status === 'active') query.isActive = true;
    if (status === 'inactive') query.isActive = false;
    if (search && String(search).trim()) {
      const safe = escapeRegex(String(search).trim());
      query.$or = [
        { name: { $regex: safe, $options: 'i' } },
        { email: { $regex: safe, $options: 'i' } },
        { loginId: { $regex: safe, $options: 'i' } },
      ];
    }
    const users = await User.find(query).select('-password').sort('-createdAt').limit(200);
    res.json({ success: true, data: users });
  } catch (err) {
    next(err);
  }
};

exports.createAdminUser = async (req, res, next) => {
  try {
    const { name, email, loginId, password } = req.body || {};
    if (!name || !email || !password || String(password).length < 8) {
      return res.status(400).json({
        success: false,
        message: 'Name, email, and strong password (min 8 chars) are required',
      });
    }
    const normalizedEmail = String(email).trim().toLowerCase();
    const normalizedLoginId = loginId ? String(loginId).trim().toUpperCase() : `ADM-${Date.now().toString().slice(-4)}`;
    const dup = await User.findOne({ $or: [{ email: normalizedEmail }, { loginId: normalizedLoginId }] });
    if (dup) return res.status(400).json({ success: false, message: 'Email or Login ID already exists' });

    const created = await User.create({
      name: String(name).trim(),
      email: normalizedEmail,
      loginId: normalizedLoginId,
      password,
      role: 'admin',
      isActive: true,
    });
    res.status(201).json({
      success: true,
      data: { _id: created._id, name: created.name, email: created.email, loginId: created.loginId, role: created.role, isActive: created.isActive },
    });
  } catch (err) {
    next(err);
  }
};

exports.toggleUserStatus = async (req, res, next) => {
  try {
    if (req.params.id === String(req.user._id)) {
      return res.status(400).json({ success: false, message: 'You cannot deactivate your own active Admin account' });
    }
    const target = await User.findById(req.params.id);
    if (!target) return res.status(404).json({ success: false, message: 'User not found' });
    target.isActive = req.body?.isActive !== undefined ? Boolean(req.body.isActive) : !target.isActive;
    await target.save({ validateBeforeSave: false });
    res.json({ success: true, data: { _id: target._id, isActive: target.isActive } });
  } catch (err) {
    next(err);
  }
};

exports.resetUserPassword = async (req, res, next) => {
  try {
    const { newPassword, mustChangePassword = true } = req.body || {};
    if (typeof newPassword !== 'string' || newPassword.length < 8) {
      return res.status(400).json({ success: false, message: 'New password must be at least 8 characters' });
    }
    const target = await User.findById(req.params.id).select('+password');
    if (!target) return res.status(404).json({ success: false, message: 'User not found' });
    target.password = newPassword;
    target.mustChangePassword = Boolean(mustChangePassword);
    target.passwordResetTokenHash = undefined;
    target.passwordResetExpires = undefined;
    await target.save();
    res.json({ success: true, message: 'User password reset securely' });
  } catch (err) {
    next(err);
  }
};

// ── STAFF / NON-TEACHING FACULTY CRUD ─────────────────────────────────────
exports.getStaff = async (req, res, next) => {
  try {
    const staff = await Staff.find()
      .populate('user', 'name email loginId isActive lastLogin')
      .sort('-createdAt');
    res.json({ success: true, data: staff });
  } catch (err) {
    next(err);
  }
};

exports.createStaff = async (req, res, next) => {
  let createdUser = null;
  try {
    const {
      name, email, password, loginId, employeeId, designation, department,
      category, qualification, phone, address, salary, responsibilities,
    } = req.body || {};
    if (!name || !email || !employeeId || !designation || typeof password !== 'string' || password.length < 8) {
      return res.status(400).json({
        success: false,
        message: 'Name, email, employeeId, designation, and password (min 8 chars) are required',
      });
    }
    const normalizedEmail = String(email).trim().toLowerCase();
    const normalizedEmpId = String(employeeId).trim().toUpperCase();
    const normalizedLoginId = loginId ? String(loginId).trim().toUpperCase() : normalizedEmpId;

    const [dupUser, dupStaff] = await Promise.all([
      User.findOne({ $or: [{ email: normalizedEmail }, { loginId: normalizedLoginId }] }),
      Staff.findOne({ employeeId: normalizedEmpId }),
    ]);
    if (dupUser) return res.status(400).json({ success: false, message: 'email or loginId already exists' });
    if (dupStaff) return res.status(400).json({ success: false, message: 'employeeId already exists' });

    createdUser = await User.create({
      name: String(name).trim(),
      email: normalizedEmail,
      loginId: normalizedLoginId,
      password,
      role: 'staff',
      mustChangePassword: true,
    });

    const staff = await Staff.create({
      user: createdUser._id,
      employeeId: normalizedEmpId,
      designation: String(designation).trim(),
      department: department ? String(department).trim() : 'Administration',
      category: category || 'administrative',
      qualification: qualification || '',
      phone: phone || '',
      address: address || '',
      salary: Number(salary) || 0,
      responsibilities: Array.isArray(responsibilities) ? responsibilities : [],
    });

    const populated = await Staff.findById(staff._id).populate('user', '-password');
    res.status(201).json({ success: true, data: populated });
  } catch (err) {
    if (createdUser) await User.findByIdAndDelete(createdUser._id).catch(() => {});
    next(err);
  }
};

exports.updateStaff = async (req, res, next) => {
  try {
    const staff = await Staff.findById(req.params.id);
    if (!staff) return res.status(404).json({ success: false, message: 'Staff member not found' });

    const { name, email, employeeId, designation, department, category, qualification, phone, address, salary, responsibilities } = req.body || {};
    if (name !== undefined || email !== undefined) {
      const userUpdates = {};
      if (name && String(name).trim()) userUpdates.name = String(name).trim();
      if (email && String(email).trim()) userUpdates.email = String(email).trim().toLowerCase();
      if (Object.keys(userUpdates).length) await User.findByIdAndUpdate(staff.user, userUpdates, { runValidators: true });
    }

    const updates = {};
    if (employeeId) updates.employeeId = String(employeeId).trim().toUpperCase();
    if (designation !== undefined) updates.designation = String(designation).trim();
    if (department !== undefined) updates.department = String(department).trim();
    if (category !== undefined) updates.category = category;
    if (qualification !== undefined) updates.qualification = qualification;
    if (phone !== undefined) updates.phone = phone;
    if (address !== undefined) updates.address = address;
    if (salary !== undefined) updates.salary = Number(salary) || 0;
    if (Array.isArray(responsibilities)) updates.responsibilities = responsibilities;

    const updated = await Staff.findByIdAndUpdate(req.params.id, updates, { new: true, runValidators: true })
      .populate('user', '-password');
    res.json({ success: true, data: updated });
  } catch (err) {
    next(err);
  }
};

exports.deleteStaff = async (req, res, next) => {
  try {
    const staff = await Staff.findById(req.params.id);
    if (!staff) return res.status(404).json({ success: false, message: 'Staff member not found' });
    await Promise.all([
      User.findByIdAndDelete(staff.user),
      Staff.findByIdAndDelete(req.params.id),
    ]);
    res.json({ success: true, message: 'Staff profile deleted' });
  } catch (err) {
    next(err);
  }
};

// ── VALIDATED CSV IMPORT / EXPORT ─────────────────────────────────────────
exports.importAccounts = async (req, res, next) => {
  try {
    const role = req.params.role;
    if (!['students', 'teachers', 'staff'].includes(role)) {
      return res.status(400).json({ success: false, message: 'Role must be students, teachers, or staff' });
    }
    const { rows, defaultPassword } = req.body || {};
    if (!Array.isArray(rows) || rows.length === 0) {
      return res.status(400).json({ success: false, message: 'Provide a non-empty rows array' });
    }
    if (rows.length > 200) {
      return res.status(400).json({ success: false, message: 'Maximum 200 rows per import batch' });
    }

    let createdCount = 0;
    const errors = [];

    for (let i = 0; i < rows.length; i += 1) {
      const r = rows[i] || {};
      const rowPassword = typeof r.password === 'string' && r.password.length >= 8
        ? r.password
        : (typeof defaultPassword === 'string' && defaultPassword.length >= 8 ? defaultPassword : '');

      if (!rowPassword) {
        errors.push(`Row ${i + 1}: password >= 8 chars required (either in row or batch default)`);
        continue;
      }

      let createdUser = null;
      try {
        const email = String(r.email || '').trim().toLowerCase();
        const name = String(r.name || '').trim();
        if (!name || !email) {
          errors.push(`Row ${i + 1}: name and email are required`);
          continue;
        }

        if (role === 'students') {
          const rollNumber = String(r.rollNumber || '').trim().toUpperCase();
          const grade = String(r.grade || '').trim();
          const section = String(r.section || '').trim().toUpperCase();
          if (!rollNumber || !grade || !section) {
            errors.push(`Row ${i + 1}: rollNumber, grade, and section required`);
            continue;
          }
          const loginId = r.loginId ? String(r.loginId).trim().toUpperCase() : rollNumber;
          const dup = await User.findOne({ $or: [{ email }, { loginId }] }).lean();
          const dupRoll = await Student.findOne({ rollNumber }).lean();
          if (dup || dupRoll) {
            errors.push(`Row ${i + 1}: duplicate email/loginId/rollNumber (${rollNumber})`);
            continue;
          }
          createdUser = await User.create({ name, email, loginId, password: rowPassword, role: 'student', mustChangePassword: true });
          let matchedClass = null;
          if (r.classId) matchedClass = r.classId;
          else {
            const cls = await Class.findOne({ grade, section }).select('_id').lean();
            if (cls) matchedClass = cls._id;
          }
          await Student.create({
            user: createdUser._id,
            rollNumber,
            grade,
            section,
            class: matchedClass || undefined,
            phone: r.phone || '',
            parentName: r.parentName || '',
            parentPhone: r.parentPhone || '',
          });
          createdCount += 1;
        } else if (role === 'teachers') {
          const employeeId = String(r.employeeId || '').trim().toUpperCase();
          const department = String(r.department || '').trim();
          if (!employeeId || !department) {
            errors.push(`Row ${i + 1}: employeeId and department required`);
            continue;
          }
          const loginId = r.loginId ? String(r.loginId).trim().toUpperCase() : employeeId;
          const dup = await User.findOne({ $or: [{ email }, { loginId }] }).lean();
          const dupT = await Teacher.findOne({ employeeId }).lean();
          if (dup || dupT) {
            errors.push(`Row ${i + 1}: duplicate email/loginId/employeeId (${employeeId})`);
            continue;
          }
          createdUser = await User.create({ name, email, loginId, password: rowPassword, role: 'teacher', mustChangePassword: true });
          await Teacher.create({
            user: createdUser._id,
            employeeId,
            department,
            qualification: r.qualification || '',
            phone: r.phone || '',
          });
          createdCount += 1;
        } else {
          const employeeId = String(r.employeeId || '').trim().toUpperCase();
          const designation = String(r.designation || '').trim();
          if (!employeeId || !designation) {
            errors.push(`Row ${i + 1}: employeeId and designation required`);
            continue;
          }
          const loginId = r.loginId ? String(r.loginId).trim().toUpperCase() : employeeId;
          const dup = await User.findOne({ $or: [{ email }, { loginId }] }).lean();
          const dupS = await Staff.findOne({ employeeId }).lean();
          if (dup || dupS) {
            errors.push(`Row ${i + 1}: duplicate email/loginId/employeeId (${employeeId})`);
            continue;
          }
          createdUser = await User.create({ name, email, loginId, password: rowPassword, role: 'staff', mustChangePassword: true });
          await Staff.create({
            user: createdUser._id,
            employeeId,
            designation,
            department: r.department || 'Administration',
            phone: r.phone || '',
          });
          createdCount += 1;
        }
      } catch (rowErr) {
        if (createdUser) await User.findByIdAndDelete(createdUser._id).catch(() => {});
        errors.push(`Row ${i + 1}: ${rowErr.message}`);
      }
    }

    res.status(createdCount > 0 ? 201 : 400).json({
      success: createdCount > 0,
      createdCount,
      skippedCount: errors.length,
      errors,
    });
  } catch (err) {
    next(err);
  }
};

exports.exportAccounts = async (req, res, next) => {
  try {
    const role = req.params.role;
    const csvCell = (val) => `"${String(val ?? '').replace(/"/g, '""')}"`;

    let lines = [];
    if (role === 'students') {
      lines.push(['Name', 'Email', 'LoginID', 'RollNumber', 'Grade', 'Section', 'Phone', 'ParentName', 'FeeStatus', 'Active'].join(','));
      const rows = await Student.find().populate('user', 'name email loginId isActive').sort('grade section rollNumber').lean();
      for (const s of rows) {
        lines.push([
          csvCell(s.user?.name), csvCell(s.user?.email), csvCell(s.user?.loginId),
          csvCell(s.rollNumber), csvCell(s.grade), csvCell(s.section),
          csvCell(s.phone), csvCell(s.parentName), csvCell(s.feeStatus), csvCell(s.user?.isActive),
        ].join(','));
      }
    } else if (role === 'teachers') {
      lines.push(['Name', 'Email', 'LoginID', 'EmployeeID', 'Department', 'Qualification', 'Phone', 'Active'].join(','));
      const rows = await Teacher.find().populate('user', 'name email loginId isActive').sort('employeeId').lean();
      for (const t of rows) {
        lines.push([
          csvCell(t.user?.name), csvCell(t.user?.email), csvCell(t.user?.loginId),
          csvCell(t.employeeId), csvCell(t.department), csvCell(t.qualification),
          csvCell(t.phone), csvCell(t.user?.isActive),
        ].join(','));
      }
    } else if (role === 'staff') {
      lines.push(['Name', 'Email', 'LoginID', 'EmployeeID', 'Designation', 'Department', 'Phone', 'Active'].join(','));
      const rows = await Staff.find().populate('user', 'name email loginId isActive').sort('employeeId').lean();
      for (const st of rows) {
        lines.push([
          csvCell(st.user?.name), csvCell(st.user?.email), csvCell(st.user?.loginId),
          csvCell(st.employeeId), csvCell(st.designation), csvCell(st.department),
          csvCell(st.phone), csvCell(st.user?.isActive),
        ].join(','));
      }
    } else {
      return res.status(400).json({ success: false, message: 'Export role must be students, teachers, or staff' });
    }

    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader('Content-Disposition', `attachment; filename="edumatrix-${role}.csv"`);
    res.send(lines.join('\n'));
  } catch (err) {
    next(err);
  }
};

// ── ACADEMIC SESSIONS & CLASS PROMOTION ───────────────────────────────────
exports.getSessions = async (req, res, next) => {
  try {
    const sessions = await AcademicSession.find().sort('-startDate');
    res.json({ success: true, data: sessions });
  } catch (err) { next(err); }
};

exports.createSession = async (req, res, next) => {
  try {
    const { name, startDate, endDate, isCurrent, status, description } = req.body || {};
    if (!name || !startDate || !endDate) {
      return res.status(400).json({ success: false, message: 'Name, startDate, and endDate are required' });
    }
    if (isCurrent) await AcademicSession.updateMany({}, { $set: { isCurrent: false } });
    const session = await AcademicSession.create({
      name: String(name).trim(), startDate, endDate, isCurrent: Boolean(isCurrent), status: status || 'upcoming', description: description || '',
    });
    res.status(201).json({ success: true, data: session });
  } catch (err) { next(err); }
};

exports.updateSession = async (req, res, next) => {
  try {
    const { name, startDate, endDate, isCurrent, status, description } = req.body || {};
    if (isCurrent) await AcademicSession.updateMany({ _id: { $ne: req.params.id } }, { $set: { isCurrent: false } });
    const updated = await AcademicSession.findByIdAndUpdate(
      req.params.id,
      { name, startDate, endDate, isCurrent, status, description },
      { new: true, runValidators: true }
    );
    if (!updated) return res.status(404).json({ success: false, message: 'Session not found' });
    res.json({ success: true, data: updated });
  } catch (err) { next(err); }
};

exports.deleteSession = async (req, res, next) => {
  try {
    const deleted = await AcademicSession.findByIdAndDelete(req.params.id);
    if (!deleted) return res.status(404).json({ success: false, message: 'Session not found' });
    res.json({ success: true, message: 'Academic session deleted' });
  } catch (err) { next(err); }
};

exports.promoteStudents = async (req, res, next) => {
  try {
    const { fromClassId, toClassId, studentIds } = req.body || {};
    if (!toClassId) return res.status(400).json({ success: false, message: 'Destination classId required' });
    const targetClass = await Class.findById(toClassId);
    if (!targetClass) return res.status(404).json({ success: false, message: 'Target class not found' });

    const filter = Array.isArray(studentIds) && studentIds.length > 0
      ? { _id: { $in: studentIds } }
      : (fromClassId ? { class: fromClassId } : null);
    if (!filter) return res.status(400).json({ success: false, message: 'Provide fromClassId or studentIds' });

    const result = await Student.updateMany(filter, {
      $set: { class: targetClass._id, grade: targetClass.grade, section: targetClass.section },
    });
    res.json({ success: true, message: `Promoted ${result.modifiedCount} students to ${targetClass.name}`, modifiedCount: result.modifiedCount });
  } catch (err) { next(err); }
};

// ── SYLLABUS MANAGEMENT ───────────────────────────────────────────────────
exports.getSyllabi = async (req, res, next) => {
  try {
    const { classId } = req.query;
    const query = classId ? { class: classId } : {};
    const items = await Syllabus.find(query)
      .populate('class', 'name grade section')
      .populate({ path: 'teacher', populate: { path: 'user', select: 'name' } })
      .sort('-createdAt');
    res.json({ success: true, data: items });
  } catch (err) { next(err); }
};

exports.createSyllabus = async (req, res, next) => {
  try {
    const { classId, subject, teacherId, academicSession, title, description, documentUrl, documentName, units, isPublished } = req.body || {};
    if (!classId || !subject || !title) {
      return res.status(400).json({ success: false, message: 'classId, subject, and title are required' });
    }
    const doc = await Syllabus.create({
      class: classId,
      subject: String(subject).trim(),
      teacher: teacherId || undefined,
      academicSession: academicSession || '',
      title: String(title).trim(),
      description: description || '',
      documentUrl: documentUrl || '',
      documentName: documentName || '',
      units: Array.isArray(units) ? units : [],
      isPublished: isPublished !== false,
    });
    const populated = await Syllabus.findById(doc._id)
      .populate('class', 'name grade section')
      .populate({ path: 'teacher', populate: { path: 'user', select: 'name' } });
    res.status(201).json({ success: true, data: populated });
  } catch (err) { next(err); }
};

exports.updateSyllabus = async (req, res, next) => {
  try {
    const { classId, subject, teacherId, academicSession, title, description, documentUrl, documentName, units, isPublished } = req.body || {};
    const updates = {};
    if (classId) updates.class = classId;
    if (subject) updates.subject = String(subject).trim();
    if (teacherId !== undefined) updates.teacher = teacherId || undefined;
    if (academicSession !== undefined) updates.academicSession = academicSession;
    if (title) updates.title = String(title).trim();
    if (description !== undefined) updates.description = description;
    if (documentUrl !== undefined) updates.documentUrl = documentUrl;
    if (documentName !== undefined) updates.documentName = documentName;
    if (Array.isArray(units)) updates.units = units;
    if (typeof isPublished === 'boolean') updates.isPublished = isPublished;

    const updated = await Syllabus.findByIdAndUpdate(req.params.id, updates, { new: true, runValidators: true })
      .populate('class', 'name grade section')
      .populate({ path: 'teacher', populate: { path: 'user', select: 'name' } });
    if (!updated) return res.status(404).json({ success: false, message: 'Syllabus not found' });
    res.json({ success: true, data: updated });
  } catch (err) { next(err); }
};

exports.deleteSyllabus = async (req, res, next) => {
  try {
    const deleted = await Syllabus.findByIdAndDelete(req.params.id);
    if (!deleted) return res.status(404).json({ success: false, message: 'Syllabus not found' });
    res.json({ success: true, message: 'Syllabus deleted' });
  } catch (err) { next(err); }
};

// ── EXAMINATIONS & SCHEDULES ──────────────────────────────────────────────
exports.getExams = async (req, res, next) => {
  try {
    const exams = await Exam.find()
      .populate('schedules.class', 'name grade section')
      .sort('-startDate -createdAt');
    res.json({ success: true, data: exams });
  } catch (err) { next(err); }
};

exports.createExam = async (req, res, next) => {
  try {
    const { title, examType, term, academicSession, startDate, endDate, description, isPublished, resultsPublished, schedules } = req.body || {};
    if (!title || !startDate) {
      return res.status(400).json({ success: false, message: 'Exam title and startDate are required' });
    }
    const exam = await Exam.create({
      title: String(title).trim(),
      examType: examType || 'Unit Test',
      term: term || 'Term 1',
      academicSession: academicSession || '',
      startDate,
      endDate: endDate || undefined,
      description: description || '',
      isPublished: isPublished !== false,
      resultsPublished: Boolean(resultsPublished),
      schedules: Array.isArray(schedules) ? schedules : [],
    });
    const populated = await Exam.findById(exam._id).populate('schedules.class', 'name grade section');
    res.status(201).json({ success: true, data: populated });
  } catch (err) { next(err); }
};

exports.updateExam = async (req, res, next) => {
  try {
    const { title, examType, term, academicSession, startDate, endDate, description, isPublished, resultsPublished, schedules } = req.body || {};
    const updates = {};
    if (title) updates.title = String(title).trim();
    if (examType) updates.examType = examType;
    if (term) updates.term = term;
    if (academicSession !== undefined) updates.academicSession = academicSession;
    if (startDate) updates.startDate = startDate;
    if (endDate !== undefined) updates.endDate = endDate || undefined;
    if (description !== undefined) updates.description = description;
    if (typeof isPublished === 'boolean') updates.isPublished = isPublished;
    if (typeof resultsPublished === 'boolean') updates.resultsPublished = resultsPublished;
    if (Array.isArray(schedules)) updates.schedules = schedules;

    const updated = await Exam.findByIdAndUpdate(req.params.id, updates, { new: true, runValidators: true })
      .populate('schedules.class', 'name grade section');
    if (!updated) return res.status(404).json({ success: false, message: 'Exam not found' });
    res.json({ success: true, data: updated });
  } catch (err) { next(err); }
};

exports.deleteExam = async (req, res, next) => {
  try {
    const deleted = await Exam.findByIdAndDelete(req.params.id);
    if (!deleted) return res.status(404).json({ success: false, message: 'Exam not found' });
    res.json({ success: true, message: 'Exam deleted' });
  } catch (err) { next(err); }
};

// ── ATTENDANCE REPORTS, TEACHER ATTENDANCE & LEAVE MANAGEMENT ───────────────
exports.getMonthlyAttendanceReport = async (req, res, next) => {
  try {
    const { classId, month, year } = req.query;
    const m = Number(month) || (new Date().getUTCMonth() + 1);
    const y = Number(year) || new Date().getUTCFullYear();
    const start = new Date(Date.UTC(y, m - 1, 1));
    const end   = new Date(Date.UTC(y, m, 1));

    const match = { date: { $gte: start, $lt: end } };
    if (classId) match.class = classId;

    const records = await Attendance.find(match)
      .populate({ path: 'student', populate: { path: 'user', select: 'name' } })
      .lean();

    const byStudent = {};
    for (const r of records) {
      if (!r.student) continue;
      const sid = String(r.student._id);
      if (!byStudent[sid]) {
        byStudent[sid] = {
          studentId: sid,
          name: r.student.user?.name || 'Student',
          rollNumber: r.student.rollNumber || '',
          present: 0, absent: 0, late: 0, excused: 0, total: 0,
        };
      }
      byStudent[sid].total += 1;
      if (byStudent[sid][r.status] !== undefined) byStudent[sid][r.status] += 1;
    }

    const report = Object.values(byStudent).map((row) => ({
      ...row,
      percentage: row.total ? +((row.present / row.total) * 100).toFixed(1) : 0,
    }));
    res.json({ success: true, month: m, year: y, data: report });
  } catch (err) { next(err); }
};

exports.getTeacherAttendance = async (req, res, next) => {
  try {
    const day = parseUTCDate(req.query.date || new Date());
    const nextDay = new Date(day.getTime() + 86400000);
    const records = await TeacherAttendance.find({ date: { $gte: day, $lt: nextDay } })
      .populate('user', 'name email role loginId')
      .lean();
    res.json({ success: true, data: records });
  } catch (err) { next(err); }
};

exports.markTeacherAttendance = async (req, res, next) => {
  try {
    const { date, records } = req.body || {};
    const day = parseUTCDate(date || new Date());
    if (!day || !Array.isArray(records) || records.length === 0) {
      return res.status(400).json({ success: false, message: 'Valid date and attendance records required' });
    }
    const ops = records.map((r) => ({
      updateOne: {
        filter: { user: r.userId, date: day },
        update: {
          $set: {
            user: r.userId,
            teacher: r.teacherId || undefined,
            staff: r.staffId || undefined,
            role: r.role === 'staff' ? 'staff' : 'teacher',
            date: day,
            status: r.status || 'present',
            remarks: r.remarks || '',
          },
        },
        upsert: true,
      },
    }));
    await TeacherAttendance.bulkWrite(ops);
    res.json({ success: true, message: `Attendance recorded for ${records.length} staff/teachers` });
  } catch (err) { next(err); }
};

exports.getAllLeaves = async (req, res, next) => {
  try {
    const { status, role } = req.query;
    const query = {};
    if (status) query.status = status;
    if (role) query.role = role;
    const leaves = await LeaveRequest.find(query)
      .populate('applicant', 'name email role loginId')
      .populate('class', 'name grade section')
      .populate('reviewedBy', 'name')
      .sort('-createdAt');
    res.json({ success: true, data: leaves });
  } catch (err) { next(err); }
};

exports.reviewLeave = async (req, res, next) => {
  try {
    const { status, reviewNotes } = req.body || {};
    if (!['approved', 'rejected', 'pending'].includes(status)) {
      return res.status(400).json({ success: false, message: 'Invalid leave status' });
    }
    const leave = await LeaveRequest.findByIdAndUpdate(
      req.params.id,
      { status, reviewNotes: reviewNotes || '', reviewedBy: req.user._id },
      { new: true, runValidators: true }
    ).populate('applicant', 'name email role');
    if (!leave) return res.status(404).json({ success: false, message: 'Leave request not found' });
    res.json({ success: true, data: leave });
  } catch (err) { next(err); }
};

// ── FEE STRUCTURES & BULK FEE INVOICE GENERATION ──────────────────────────
exports.getFeeStructures = async (req, res, next) => {
  try {
    const items = await FeeStructure.find().sort('grade name');
    res.json({ success: true, data: items });
  } catch (err) { next(err); }
};

exports.createFeeStructure = async (req, res, next) => {
  try {
    const { name, grade, academicYear, components, dueDate, isActive } = req.body || {};
    if (!name || !grade || !Array.isArray(components) || components.length === 0) {
      return res.status(400).json({ success: false, message: 'Name, grade, and fee components required' });
    }
    const doc = await FeeStructure.create({
      name: String(name).trim(),
      grade: String(grade).trim(),
      academicYear: academicYear || '',
      components,
      dueDate: dueDate || undefined,
      isActive: isActive !== false,
    });
    res.status(201).json({ success: true, data: doc });
  } catch (err) { next(err); }
};

exports.deleteFeeStructure = async (req, res, next) => {
  try {
    const deleted = await FeeStructure.findByIdAndDelete(req.params.id);
    if (!deleted) return res.status(404).json({ success: false, message: 'Fee structure not found' });
    res.json({ success: true, message: 'Fee structure deleted' });
  } catch (err) { next(err); }
};

exports.generateClassFees = async (req, res, next) => {
  try {
    const { structureId, grade, month, dueDate } = req.body || {};
    if (!structureId || !dueDate) {
      return res.status(400).json({ success: false, message: 'structureId and dueDate are required' });
    }
    const structure = await FeeStructure.findById(structureId);
    if (!structure) return res.status(404).json({ success: false, message: 'Fee structure not found' });

    const students = await Student.find({ grade: grade || structure.grade }).select('_id').lean();
    if (students.length === 0) {
      return res.status(400).json({ success: false, message: 'No students found for that grade' });
    }
    const records = students.map((st) => ({
      student: st._id,
      amount: structure.totalAmount,
      type: structure.components[0]?.category || 'tuition',
      status: 'pending',
      dueDate,
      month: month || structure.name,
      year: new Date(dueDate).getUTCFullYear(),
      remarks: `Generated from ${structure.name}`,
      collectedBy: req.user._id,
    }));
    await Fee.insertMany(records);
    res.status(201).json({ success: true, message: `Generated ${records.length} fee invoices` });
  } catch (err) { next(err); }
};
