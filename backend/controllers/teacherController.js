const Teacher        = require('../models/Teacher');
const Student        = require('../models/Student');
const Attendance     = require('../models/Attendance');
const Mark           = require('../models/Mark');
const Assignment     = require('../models/Assignment');
const Notice         = require('../models/Notice');
const Timetable      = require('../models/Timetable');
const SchoolCalendar = require('../models/SchoolCalendar');
const Syllabus       = require('../models/Syllabus');
const Exam           = require('../models/Exam');
const LeaveRequest   = require('../models/LeaveRequest');

const VALID_STATUSES = ['present', 'absent', 'late', 'excused'];

const parseUTCDateRange = (dateInput) => {
  if (!dateInput) return null;
  if (typeof dateInput === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(dateInput.trim())) {
    const [y, m, d] = dateInput.trim().split('-').map(Number);
    const start = new Date(Date.UTC(y, m - 1, d, 0, 0, 0, 0));
    const end   = new Date(Date.UTC(y, m - 1, d + 1, 0, 0, 0, 0));
    return { start, end };
  }
  const parsed = new Date(dateInput);
  if (Number.isNaN(parsed.getTime())) return null;
  const start = new Date(Date.UTC(parsed.getUTCFullYear(), parsed.getUTCMonth(), parsed.getUTCDate()));
  const end   = new Date(start.getTime() + 24 * 60 * 60 * 1000);
  return { start, end };
};

const isClassAssigned = (teacher, classId) =>
  teacher.assignedClasses.some((c) => c.toString() === String(classId));

exports.getDashboard = async (req, res, next) => {
  try {
    const teacher = await Teacher.findOne({ user: req.user._id }).populate('assignedClasses');
    if (!teacher) return res.status(404).json({ success: false, message: 'Teacher profile not found' });

    const classIds = teacher.assignedClasses.map((c) => c._id);
    const studentCount = await Student.countDocuments({ class: { $in: classIds } });

    const now = new Date();
    const today = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()));
    const tomorrow = new Date(today.getTime() + 24 * 60 * 60 * 1000);
    const todayAttendance = await Attendance.countDocuments({
      teacher: teacher._id,
      date: { $gte: today, $lt: tomorrow },
    });

    const recentMarks = await Mark.find({ teacher: teacher._id })
      .populate({ path: 'student', populate: { path: 'user', select: 'name' } })
      .sort('-createdAt')
      .limit(5);

    res.json({
      success: true,
      data: {
        teacher,
        stats: { classCount: classIds.length, studentCount, todayAttendance },
        recentMarks,
      },
    });
  } catch (err) {
    next(err);
  }
};

exports.getMyStudents = async (req, res, next) => {
  try {
    const teacher = await Teacher.findOne({ user: req.user._id });
    if (!teacher) return res.status(404).json({ success: false, message: 'Teacher not found' });

    const students = await Student.find({ class: { $in: teacher.assignedClasses } })
      .populate('user', 'name email')
      .populate('class', 'name grade section');

    res.json({ success: true, data: students });
  } catch (err) {
    next(err);
  }
};

exports.markAttendance = async (req, res, next) => {
  try {
    const { classId, date, records } = req.body || {};
    if (!classId || !date || !Array.isArray(records) || records.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'classId, date, and at least one attendance record are required',
      });
    }

    const teacher = await Teacher.findOne({ user: req.user._id });
    if (!teacher) {
      return res.status(404).json({ success: false, message: 'Teacher profile not found' });
    }
    if (req.user.role === 'teacher' && !isClassAssigned(teacher, classId)) {
      return res.status(403).json({ success: false, message: 'Not assigned to this class' });
    }

    const range = parseUTCDateRange(date);
    if (!range) {
      return res.status(400).json({ success: false, message: 'Invalid attendance date' });
    }

    for (const r of records) {
      if (!r.studentId || !VALID_STATUSES.includes(r.status)) {
        return res.status(400).json({ success: false, message: 'Invalid attendance record entry' });
      }
    }

    const attendanceDate = range.start;
    const ops = records.map((r) => ({
      updateOne: {
        filter: { student: r.studentId, class: classId, date: attendanceDate },
        update: {
          $set: {
            student: r.studentId,
            class: classId,
            teacher: teacher._id,
            date: attendanceDate,
            status: r.status,
            remarks: r.remarks || '',
          },
        },
        upsert: true,
      },
    }));

    await Attendance.bulkWrite(ops);
    res.json({ success: true, message: `Attendance marked for ${records.length} students` });
  } catch (err) {
    next(err);
  }
};

exports.getAttendance = async (req, res, next) => {
  try {
    const { classId, date } = req.query;
    if (!classId || !date) return res.json({ success: true, data: [] });

    if (req.user.role === 'teacher') {
      const teacher = await Teacher.findOne({ user: req.user._id });
      if (!teacher) return res.status(404).json({ success: false, message: 'Teacher profile not found' });
      if (!isClassAssigned(teacher, classId)) {
        return res.status(403).json({ success: false, message: 'Not assigned to this class' });
      }
    }

    const range = parseUTCDateRange(date);
    if (!range) return res.status(400).json({ success: false, message: 'Invalid date' });

    const records = await Attendance.find({
      class: classId,
      date: { $gte: range.start, $lt: range.end },
    }).populate({ path: 'student', populate: { path: 'user', select: 'name' } });

    res.json({ success: true, data: records });
  } catch (err) {
    next(err);
  }
};

exports.uploadMarks = async (req, res, next) => {
  try {
    const teacher = await Teacher.findOne({ user: req.user._id });
    if (!teacher) {
      return res.status(404).json({ success: false, message: 'Teacher profile not found' });
    }

    const { classId, subject, examType, maxMarks = 100, term, examDate, records } = req.body || {};
    if (!classId || !subject || !Array.isArray(records) || records.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'classId, subject, and at least one mark record are required',
      });
    }
    if (req.user.role === 'teacher' && !isClassAssigned(teacher, classId)) {
      return res.status(403).json({ success: false, message: 'Not assigned to this class' });
    }

    const parsedMax = Number(maxMarks);
    if (Number.isNaN(parsedMax) || parsedMax <= 0) {
      return res.status(400).json({ success: false, message: 'maxMarks must be greater than 0' });
    }

    const marks = [];
    for (const r of records) {
      const obtained = Number(r.obtainedMarks);
      if (!r.studentId || Number.isNaN(obtained) || obtained < 0 || obtained > parsedMax) {
        return res.status(400).json({
          success: false,
          message: `Obtained marks must be between 0 and ${parsedMax}`,
        });
      }
      marks.push({
        student: r.studentId,
        class: classId,
        teacher: teacher._id,
        subject: String(subject).trim(),
        examType: examType || 'Unit Test',
        maxMarks: parsedMax,
        obtainedMarks: obtained,
        remarks: r.remarks || '',
        term: term || 'Term 1',
        examDate: examDate || new Date(),
      });
    }

    await Mark.insertMany(marks);
    res.status(201).json({ success: true, message: `${marks.length} marks uploaded` });
  } catch (err) {
    next(err);
  }
};

exports.getClassMarks = async (req, res, next) => {
  try {
    const { classId, subject, examType } = req.query;
    const query = {};

    if (req.user.role === 'teacher') {
      const teacher = await Teacher.findOne({ user: req.user._id });
      if (!teacher) return res.status(404).json({ success: false, message: 'Teacher profile not found' });
      if (classId) {
        if (!isClassAssigned(teacher, classId)) {
          return res.status(403).json({ success: false, message: 'Not assigned to this class' });
        }
        query.class = classId;
      } else {
        query.class = { $in: teacher.assignedClasses };
      }
    } else if (classId) {
      query.class = classId;
    }

    if (subject)  query.subject  = subject;
    if (examType) query.examType = examType;

    const marks = await Mark.find(query)
      .populate({ path: 'student', populate: { path: 'user', select: 'name' } })
      .sort('-examDate');

    res.json({ success: true, data: marks });
  } catch (err) {
    next(err);
  }
};

exports.getAssignments = async (req, res, next) => {
  try {
    const teacher = await Teacher.findOne({ user: req.user._id });
    if (!teacher && req.user.role === 'teacher') {
      return res.status(404).json({ success: false, message: 'Teacher profile not found' });
    }
    const query = teacher ? { teacher: teacher._id } : {};
    const assignments = await Assignment.find(query)
      .populate('class', 'name grade section')
      .sort('-createdAt');
    res.json({ success: true, data: assignments });
  } catch (err) {
    next(err);
  }
};

exports.createAssignment = async (req, res, next) => {
  try {
    const teacher = await Teacher.findOne({ user: req.user._id });
    if (!teacher) {
      return res.status(404).json({ success: false, message: 'Teacher profile not found' });
    }
    const { title, description, classId, subject, dueDate, attachmentUrl, maxMarks } = req.body || {};
    if (!title || !classId || !subject || !dueDate) {
      return res.status(400).json({
        success: false,
        message: 'Title, class, subject, and dueDate are required',
      });
    }
    if (req.user.role === 'teacher' && !isClassAssigned(teacher, classId)) {
      return res.status(403).json({ success: false, message: 'Not assigned to this class' });
    }
    const assignment = await Assignment.create({
      title: String(title).trim(),
      description: description || '',
      class: classId,
      teacher: teacher._id,
      subject: String(subject).trim(),
      dueDate,
      attachmentUrl: attachmentUrl || '',
      maxMarks: Number(maxMarks) || 20,
    });
    const populated = await Assignment.findById(assignment._id).populate('class', 'name grade section');
    res.status(201).json({ success: true, data: populated });
  } catch (err) {
    next(err);
  }
};

exports.deleteAssignment = async (req, res, next) => {
  try {
    const teacher = await Teacher.findOne({ user: req.user._id });
    const assignment = await Assignment.findById(req.params.id);
    if (!assignment) {
      return res.status(404).json({ success: false, message: 'Assignment not found' });
    }
    if (req.user.role === 'teacher' && (!teacher || assignment.teacher.toString() !== teacher._id.toString())) {
      return res.status(403).json({ success: false, message: 'Not authorized to delete this assignment' });
    }
    await Assignment.findByIdAndDelete(req.params.id);
    res.json({ success: true, message: 'Assignment deleted' });
  } catch (err) {
    next(err);
  }
};

exports.getNotices = async (req, res, next) => {
  try {
    const notices = await Notice.find({
      isPublished: true,
      audience: { $in: ['all', 'teachers'] },
    }).sort('-isPinned -publishDate -createdAt');
    res.json({ success: true, data: notices });
  } catch (err) {
    next(err);
  }
};

exports.getMyTimetable = async (req, res, next) => {
  try {
    const teacher = await Teacher.findOne({ user: req.user._id });
    if (!teacher) return res.status(404).json({ success: false, message: 'Teacher profile not found' });
    const entries = await Timetable.find({ class: { $in: teacher.assignedClasses } })
      .populate('class', 'name grade section');
    res.json({ success: true, data: entries });
  } catch (err) {
    next(err);
  }
};

exports.getCalendar = async (req, res, next) => {
  try {
    const entries = await SchoolCalendar.find({ isPublished: true }).sort('date');
    res.json({ success: true, data: entries });
  } catch (err) {
    next(err);
  }
};

exports.getMySyllabus = async (req, res, next) => {
  try {
    const teacher = await Teacher.findOne({ user: req.user._id });
    if (!teacher) return res.status(404).json({ success: false, message: 'Teacher profile not found' });
    const items = await Syllabus.find({
      isPublished: true,
      $or: [{ teacher: teacher._id }, { class: { $in: teacher.assignedClasses } }],
    })
      .populate('class', 'name grade section')
      .sort('-createdAt');
    res.json({ success: true, data: items });
  } catch (err) {
    next(err);
  }
};

exports.updateSyllabusProgress = async (req, res, next) => {
  try {
    const teacher = await Teacher.findOne({ user: req.user._id });
    if (!teacher) return res.status(404).json({ success: false, message: 'Teacher profile not found' });
    const syllabus = await Syllabus.findById(req.params.id);
    if (!syllabus) return res.status(404).json({ success: false, message: 'Syllabus not found' });

    const assigned = teacher.assignedClasses.some((c) => c.toString() === String(syllabus.class));
    const isOwner = syllabus.teacher && syllabus.teacher.toString() === teacher._id.toString();
    if (!assigned && !isOwner && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Not assigned to this syllabus' });
    }

    const { unitId, status, completionPercent } = req.body || {};
    const unit = syllabus.units.id(unitId);
    if (!unit) return res.status(404).json({ success: false, message: 'Syllabus unit not found' });

    if (['not_started', 'in_progress', 'completed'].includes(status)) {
      unit.status = status;
      unit.completedAt = status === 'completed' ? new Date() : undefined;
      if (status === 'completed' && completionPercent === undefined) unit.completionPercent = 100;
    }
    if (completionPercent !== undefined) {
      unit.completionPercent = Math.max(0, Math.min(100, Number(completionPercent) || 0));
    }
    await syllabus.save();
    res.json({ success: true, data: syllabus });
  } catch (err) {
    next(err);
  }
};

exports.getExams = async (req, res, next) => {
  try {
    const teacher = await Teacher.findOne({ user: req.user._id });
    if (!teacher) return res.status(404).json({ success: false, message: 'Teacher profile not found' });
    const exams = await Exam.find({ isPublished: true })
      .populate('schedules.class', 'name grade section')
      .sort('-startDate');
    res.json({ success: true, data: exams });
  } catch (err) {
    next(err);
  }
};

exports.getLeaves = async (req, res, next) => {
  try {
    const teacher = await Teacher.findOne({ user: req.user._id });
    if (!teacher) return res.status(404).json({ success: false, message: 'Teacher profile not found' });
    const [myLeaves, studentLeaves] = await Promise.all([
      LeaveRequest.find({ applicant: req.user._id }).populate('reviewedBy', 'name').sort('-createdAt'),
      LeaveRequest.find({ role: 'student', class: { $in: teacher.assignedClasses } })
        .populate('applicant', 'name email loginId')
        .populate('class', 'name grade section')
        .sort('-createdAt'),
    ]);
    res.json({ success: true, data: { myLeaves, studentLeaves } });
  } catch (err) {
    next(err);
  }
};

exports.applyLeave = async (req, res, next) => {
  try {
    const { leaveType, fromDate, toDate, reason } = req.body || {};
    if (!fromDate || !toDate || !reason) {
      return res.status(400).json({ success: false, message: 'fromDate, toDate, and reason are required' });
    }
    const leave = await LeaveRequest.create({
      applicant: req.user._id,
      role: 'teacher',
      leaveType: leaveType || 'Casual',
      fromDate,
      toDate,
      reason: String(reason).trim(),
    });
    res.status(201).json({ success: true, data: leave });
  } catch (err) {
    next(err);
  }
};

exports.reviewStudentLeave = async (req, res, next) => {
  try {
    const teacher = await Teacher.findOne({ user: req.user._id });
    if (!teacher) return res.status(404).json({ success: false, message: 'Teacher profile not found' });
    const leave = await LeaveRequest.findById(req.params.id);
    if (!leave || leave.role !== 'student') {
      return res.status(404).json({ success: false, message: 'Student leave request not found' });
    }
    if (!leave.class || !isClassAssigned(teacher, leave.class)) {
      return res.status(403).json({ success: false, message: 'Not assigned to this student class' });
    }
    const { status, reviewNotes } = req.body || {};
    if (!['approved', 'rejected'].includes(status)) {
      return res.status(400).json({ success: false, message: 'Status must be approved or rejected' });
    }
    leave.status = status;
    leave.reviewNotes = reviewNotes || '';
    leave.reviewedBy = req.user._id;
    await leave.save();
    res.json({ success: true, data: leave });
  } catch (err) {
    next(err);
  }
};

