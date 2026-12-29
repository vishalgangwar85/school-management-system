const Student        = require('../models/Student');
const Attendance     = require('../models/Attendance');
const Mark           = require('../models/Mark');
const Fee            = require('../models/Fee');
const Assignment     = require('../models/Assignment');
const Notice         = require('../models/Notice');
const Timetable      = require('../models/Timetable');
const Syllabus       = require('../models/Syllabus');
const Exam           = require('../models/Exam');
const SchoolCalendar = require('../models/SchoolCalendar');
const LeaveRequest   = require('../models/LeaveRequest');

exports.getDashboard = async (req, res, next) => {
  try {
    const student = await Student.findOne({ user: req.user._id }).populate('user', 'name email').populate('class');
    if (!student) return res.status(404).json({ success: false, message: 'Student profile not found' });

    const [allAtt, recentMarks, totalMarks, fees] = await Promise.all([
      Attendance.find({ student: student._id }),
      Mark.find({ student: student._id }).sort('-examDate').limit(5),
      Mark.countDocuments({ student: student._id }),
      Fee.find({ student: student._id }),
    ]);

    const present = allAtt.filter((a) => a.status === 'present').length;
    const attendancePct = allAtt.length ? +((present / allAtt.length) * 100).toFixed(1) : 0;
    const totalFee = fees.reduce((s, f) => s + f.amount, 0);
    const paidFee  = fees.filter((f) => f.status === 'paid').reduce((s, f) => s + f.amount, 0);

    res.json({
      success: true,
      data: {
        student,
        stats: {
          attendanceTotal: allAtt.length,
          attendancePresent: present,
          attendancePct,
          totalMarks,
          totalFee,
          paidFee,
          pendingFee: totalFee - paidFee,
        },
        recentMarks,
      },
    });
  } catch (err) {
    next(err);
  }
};

exports.getMyAttendance = async (req, res, next) => {
  try {
    const student = await Student.findOne({ user: req.user._id });
    if (!student) return res.status(404).json({ success: false, message: 'Student profile not found' });

    const { month, year } = req.query;
    const query = { student: student._id };

    if (month && year) {
      const m = Number(month);
      const y = Number(year);
      query.date = {
        $gte: new Date(Date.UTC(y, m - 1, 1)),
        $lt:  new Date(Date.UTC(y, m, 1)),
      };
    } else if (year) {
      const y = Number(year);
      query.date = {
        $gte: new Date(Date.UTC(y, 0, 1)),
        $lt:  new Date(Date.UTC(y + 1, 0, 1)),
      };
    } else if (month) {
      const m = Number(month);
      const y = new Date().getUTCFullYear();
      query.date = {
        $gte: new Date(Date.UTC(y, m - 1, 1)),
        $lt:  new Date(Date.UTC(y, m, 1)),
      };
    }

    const records = await Attendance.find(query).sort('date');
    const summary = {
      total:   records.length,
      present: records.filter((r) => r.status === 'present').length,
      absent:  records.filter((r) => r.status === 'absent').length,
      late:    records.filter((r) => r.status === 'late').length,
      excused: records.filter((r) => r.status === 'excused').length,
    };
    summary.percentage = summary.total ? +((summary.present / summary.total) * 100).toFixed(1) : 0;

    res.json({ success: true, summary, data: records });
  } catch (err) {
    next(err);
  }
};

exports.getMyMarks = async (req, res, next) => {
  try {
    const student = await Student.findOne({ user: req.user._id });
    if (!student) return res.status(404).json({ success: false, message: 'Student profile not found' });

    const { subject, term } = req.query;
    const query = { student: student._id };
    if (subject) query.subject = subject;
    if (term)    query.term    = term;

    const marks = await Mark.find(query).sort('-examDate');
    const bySubject = marks.reduce((acc, m) => {
      if (!acc[m.subject]) acc[m.subject] = [];
      acc[m.subject].push(m);
      return acc;
    }, {});

    const avg = marks.length
      ? +(marks.reduce((s, m) => s + (m.obtainedMarks / m.maxMarks) * 100, 0) / marks.length).toFixed(1)
      : 0;

    res.json({ success: true, average: avg, bySubject, data: marks });
  } catch (err) {
    next(err);
  }
};

exports.getMyFees = async (req, res, next) => {
  try {
    const student = await Student.findOne({ user: req.user._id });
    if (!student) return res.status(404).json({ success: false, message: 'Student profile not found' });

    const fees = await Fee.find({ student: student._id }).sort('-createdAt');
    res.json({ success: true, data: fees });
  } catch (err) {
    next(err);
  }
};

exports.getMyAssignments = async (req, res, next) => {
  try {
    const student = await Student.findOne({ user: req.user._id });
    if (!student) return res.status(404).json({ success: false, message: 'Student profile not found' });
    if (!student.class) return res.json({ success: true, data: [] });

    const assignments = await Assignment.find({ class: student.class, isActive: true })
      .populate({ path: 'teacher', populate: { path: 'user', select: 'name' } })
      .populate('class', 'name grade section')
      .sort('dueDate -createdAt');
    res.json({ success: true, data: assignments });
  } catch (err) {
    next(err);
  }
};

exports.getMyNotices = async (req, res, next) => {
  try {
    const notices = await Notice.find({
      isPublished: true,
      audience: { $in: ['all', 'students'] },
    }).sort('-isPinned -publishDate -createdAt');
    res.json({ success: true, data: notices });
  } catch (err) {
    next(err);
  }
};

exports.getMyTimetable = async (req, res, next) => {
  try {
    const student = await Student.findOne({ user: req.user._id });
    if (!student) return res.status(404).json({ success: false, message: 'Student profile not found' });
    if (!student.class) return res.json({ success: true, data: [] });

    const entries = await Timetable.find({ class: student.class }).populate('class', 'name grade section');
    res.json({ success: true, data: entries });
  } catch (err) {
    next(err);
  }
};

exports.getMySyllabus = async (req, res, next) => {
  try {
    const student = await Student.findOne({ user: req.user._id });
    if (!student) return res.status(404).json({ success: false, message: 'Student profile not found' });
    if (!student.class) return res.json({ success: true, data: [] });

    const items = await Syllabus.find({ class: student.class, isPublished: true })
      .populate('class', 'name grade section')
      .populate({ path: 'teacher', populate: { path: 'user', select: 'name' } })
      .sort('subject');
    res.json({ success: true, data: items });
  } catch (err) {
    next(err);
  }
};

exports.getMyExams = async (req, res, next) => {
  try {
    const student = await Student.findOne({ user: req.user._id })
      .populate('user', 'name email loginId')
      .populate('class', 'name grade section');
    if (!student) return res.status(404).json({ success: false, message: 'Student profile not found' });

    const [exams, marks] = await Promise.all([
      Exam.find({ isPublished: true }).populate('schedules.class', 'name grade section').sort('-startDate'),
      Mark.find({ student: student._id }).sort('-examDate'),
    ]);

    const classIdStr = student.class?._id ? String(student.class._id) : null;
    const filteredExams = exams.map((ex) => {
      const obj = ex.toObject();
      if (classIdStr) {
        obj.schedules = (obj.schedules || []).filter((s) => s.class && String(s.class._id || s.class) === classIdStr);
      }
      return obj;
    });

    const totalMax = marks.reduce((s, m) => s + (m.maxMarks || 0), 0);
    const totalObt = marks.reduce((s, m) => s + (m.obtainedMarks || 0), 0);
    const overallPct = totalMax > 0 ? +((totalObt / totalMax) * 100).toFixed(1) : 0;

    res.json({
      success: true,
      data: {
        student,
        exams: filteredExams,
        marks,
        reportSummary: {
          totalSubjects: marks.length,
          totalObtained: totalObt,
          totalMax,
          overallPercentage: overallPct,
        },
      },
    });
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

exports.getMyLeaves = async (req, res, next) => {
  try {
    const leaves = await LeaveRequest.find({ applicant: req.user._id })
      .populate('reviewedBy', 'name')
      .sort('-createdAt');
    res.json({ success: true, data: leaves });
  } catch (err) {
    next(err);
  }
};

exports.applyLeave = async (req, res, next) => {
  try {
    const student = await Student.findOne({ user: req.user._id });
    if (!student) return res.status(404).json({ success: false, message: 'Student profile not found' });
    const { leaveType, fromDate, toDate, reason } = req.body || {};
    if (!fromDate || !toDate || !reason) {
      return res.status(400).json({ success: false, message: 'fromDate, toDate, and reason are required' });
    }
    const leave = await LeaveRequest.create({
      applicant: req.user._id,
      role: 'student',
      student: student._id,
      class: student.class || undefined,
      leaveType: leaveType || 'Sick',
      fromDate,
      toDate,
      reason: String(reason).trim(),
    });
    res.status(201).json({ success: true, data: leave });
  } catch (err) {
    next(err);
  }
};

