const Student    = require('../models/Student');
const Attendance = require('../models/Attendance');
const Mark       = require('../models/Mark');
const Fee        = require('../models/Fee');
const Assignment     = require('../models/Assignment');
const Notice         = require('../models/Notice');
const Timetable      = require('../models/Timetable');
const Syllabus       = require('../models/Syllabus');
const SchoolCalendar = require('../models/SchoolCalendar');
const Exam           = require('../models/Exam');
const Download       = require('../models/Download');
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
    if (typeof subject === 'string' && subject.trim()) query.subject = subject.trim();
    if (typeof term === 'string' && term.trim())       query.term    = term.trim();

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
    const now = new Date();
    const notices = await Notice.find({
      isPublished: true,
      audience: { $in: ['all', 'students'] },
      $or: [
        { expiryDate: { $exists: false } },
        { expiryDate: null },
        { expiryDate: { $gte: now } },
      ],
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
    const query = student.class
      ? { isPublished: true, $or: [{ class: student.class }, { grade: student.grade }] }
      : { isPublished: true, grade: student.grade };
    const list = await Syllabus.find(query)
      .populate('class', 'name grade section')
      .populate({ path: 'teacher', populate: { path: 'user', select: 'name' } })
      .sort('subject');
    res.json({ success: true, data: list });
  } catch (err) { next(err); }
};

exports.getMyCalendar = async (req, res, next) => {
  try {
    const entries = await SchoolCalendar.find({
      isPublished: true,
      audience: { $in: ['all', 'portal', 'students'] },
    }).sort('date');
    res.json({ success: true, data: entries });
  } catch (err) { next(err); }
};

exports.getMyExams = async (req, res, next) => {
  try {
    const student = await Student.findOne({ user: req.user._id });
    if (!student) return res.status(404).json({ success: false, message: 'Student profile not found' });
    if (!student.class) return res.json({ success: true, data: [] });

    const exams = await Exam.find({ class: student.class, isPublished: true }).populate('class', 'name grade section').sort('-startDate -createdAt');
    res.json({ success: true, data: exams });
  } catch (err) { next(err); }
};

exports.getMyResults = async (req, res, next) => {
  try {
    const student = await Student.findOne({ user: req.user._id }).populate('user', 'name email loginId').populate('class', 'name grade section');
    if (!student) return res.status(404).json({ success: false, message: 'Student profile not found' });

    const marks = await Mark.find({ student: student._id }).sort('-examDate');
    const byTerm = marks.reduce((acc, m) => {
      const key = `${m.term || 'Term 1'} (${m.examType || 'Assessment'})`;
      if (!acc[key]) acc[key] = { label: key, subjects: [], totalObtained: 0, totalMax: 0 };
      acc[key].subjects.push(m);
      acc[key].totalObtained += m.obtainedMarks || 0;
      acc[key].totalMax += m.maxMarks || 0;
      return acc;
    }, {});

    const terms = Object.values(byTerm).map((t) => ({
      ...t,
      percentage: t.totalMax ? +((t.totalObtained / t.totalMax) * 100).toFixed(1) : 0,
    }));

    res.json({ success: true, data: { student, terms } });
  } catch (err) { next(err); }
};

exports.getMyDownloads = async (req, res, next) => {
  try {
    const items = await Download.find({ isPublished: true }).sort('-createdAt');
    res.json({ success: true, data: items });
  } catch (err) { next(err); }
};

exports.getMyLeaves = async (req, res, next) => {
  try {
    const leaves = await LeaveRequest.find({ user: req.user._id }).sort('-createdAt');
    res.json({ success: true, data: leaves });
  } catch (err) { next(err); }
};

exports.submitLeave = async (req, res, next) => {
  try {
    const { leaveType, startDate, endDate, reason } = req.body || {};
    if (!startDate || !endDate || !reason) {
      return res.status(400).json({ success: false, message: 'startDate, endDate, and reason required' });
    }
    const leave = await LeaveRequest.create({
      user: req.user._id,
      role: 'student',
      leaveType: leaveType || 'Personal',
      startDate,
      endDate,
      reason: String(reason).trim(),
    });
    res.status(201).json({ success: true, data: leave });
  } catch (err) { next(err); }
};

