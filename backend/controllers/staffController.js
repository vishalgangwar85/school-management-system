const Staff          = require('../models/Staff');
const Notice         = require('../models/Notice');
const SchoolCalendar = require('../models/SchoolCalendar');
const LeaveRequest   = require('../models/LeaveRequest');
const TeacherAttendance = require('../models/TeacherAttendance');

exports.getDashboard = async (req, res, next) => {
  try {
    const staff = await Staff.findOne({ user: req.user._id }).populate('user', 'name email loginId isActive lastLogin');
    const [notices, upcomingEvents, myLeaves, attendanceCount] = await Promise.all([
      Notice.find({ isPublished: true, audience: { $in: ['all', 'teachers', 'parents'] } })
        .sort('-isPinned -publishDate')
        .limit(5),
      SchoolCalendar.find({ isPublished: true, date: { $gte: new Date() } })
        .sort('date')
        .limit(5),
      LeaveRequest.find({ applicant: req.user._id }).sort('-createdAt').limit(5),
      TeacherAttendance.countDocuments({ user: req.user._id }),
    ]);

    res.json({
      success: true,
      data: {
        staff,
        stats: {
          noticesCount: notices.length,
          upcomingCount: upcomingEvents.length,
          pendingLeaves: myLeaves.filter((l) => l.status === 'pending').length,
          attendanceDays: attendanceCount,
        },
        notices,
        upcomingEvents,
      },
    });
  } catch (err) {
    next(err);
  }
};

exports.getNotices = async (req, res, next) => {
  try {
    const notices = await Notice.find({ isPublished: true }).sort('-isPinned -publishDate -createdAt');
    res.json({ success: true, data: notices });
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
    const { leaveType, fromDate, toDate, reason } = req.body || {};
    if (!fromDate || !toDate || !reason) {
      return res.status(400).json({ success: false, message: 'fromDate, toDate, and reason are required' });
    }
    const leave = await LeaveRequest.create({
      applicant: req.user._id,
      role: 'staff',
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
