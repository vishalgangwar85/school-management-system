const Staff           = require('../models/Staff');
const Notice          = require('../models/Notice');
const SchoolCalendar  = require('../models/SchoolCalendar');
const Syllabus        = require('../models/Syllabus');
const StaffAttendance = require('../models/StaffAttendance');
const LeaveRequest    = require('../models/LeaveRequest');
const Student         = require('../models/Student');
const Fee             = require('../models/Fee');
const Download        = require('../models/Download');

const requireModule = async (req, moduleName) => {
  if (req.user.role === 'admin') return true;
  const staff = await Staff.findOne({ user: req.user._id }).lean();
  if (!staff) return false;
  return Array.isArray(staff.assignedModules) && staff.assignedModules.includes(moduleName);
};

exports.getDashboard = async (req, res, next) => {
  try {
    const staff = await Staff.findOne({ user: req.user._id });
    if (!staff) return res.status(404).json({ success: false, message: 'Staff/Faculty profile not found' });

    const [noticesCount, calendarCount, myAttendanceCount, pendingLeaves] = await Promise.all([
      Notice.countDocuments({ isPublished: true, audience: { $in: ['all', 'teachers', 'parents'] } }),
      SchoolCalendar.countDocuments({ isPublished: true }),
      StaffAttendance.countDocuments({ user: req.user._id }),
      LeaveRequest.countDocuments({ user: req.user._id, status: 'pending' }),
    ]);

    res.json({
      success: true,
      data: {
        staff,
        stats: { noticesCount, calendarCount, myAttendanceCount, pendingLeaves },
      },
    });
  } catch (err) { next(err); }
};

const { activeNoticeExpiryFilter } = require('../utils/validators');

exports.getNotices = async (req, res, next) => {
  try {
    const notices = await Notice.find({
      isPublished: true,
      audience: { $in: ['all', 'teachers', 'parents'] },
      ...activeNoticeExpiryFilter(),
    }).sort('-isPinned -publishDate -createdAt');
    res.json({ success: true, data: notices });
  } catch (err) { next(err); }
};

exports.getCalendar = async (req, res, next) => {
  try {
    const entries = await SchoolCalendar.find({
      isPublished: true,
      audience: { $in: ['all', 'portal', 'staff', 'teachers'] },
    }).sort('date');
    res.json({ success: true, data: entries });
  } catch (err) { next(err); }
};

exports.getSyllabus = async (req, res, next) => {
  try {
    if (!(await requireModule(req, 'syllabus'))) {
      return res.status(403).json({ success: false, message: 'Not authorized for syllabus module' });
    }
    const list = await Syllabus.find({ isPublished: true })
      .populate('class', 'name grade section')
      .sort('grade subject');
    res.json({ success: true, data: list });
  } catch (err) { next(err); }
};

exports.getMyAttendance = async (req, res, next) => {
  try {
    const records = await StaffAttendance.find({ user: req.user._id }).sort('-date');
    res.json({ success: true, data: records });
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
      return res.status(400).json({ success: false, message: 'startDate, endDate, and reason are required' });
    }
    const leave = await LeaveRequest.create({
      user: req.user._id,
      role: req.user.role === 'teacher' ? 'teacher' : 'staff',
      leaveType: leaveType || 'Personal',
      startDate,
      endDate,
      reason: String(reason).trim(),
    });
    res.status(201).json({ success: true, data: leave });
  } catch (err) { next(err); }
};

exports.getModuleStudents = async (req, res, next) => {
  try {
    if (!(await requireModule(req, 'students'))) {
      return res.status(403).json({ success: false, message: 'Not authorized for students directory module' });
    }
    const students = await Student.find()
      .populate('user', 'name email isActive')
      .populate('class', 'name grade section')
      .sort('grade section rollNumber')
      .limit(200);
    res.json({ success: true, data: students });
  } catch (err) { next(err); }
};

exports.getModuleFees = async (req, res, next) => {
  try {
    if (!(await requireModule(req, 'fees'))) {
      return res.status(403).json({ success: false, message: 'Not authorized for fees module' });
    }
    const fees = await Fee.find()
      .populate({ path: 'student', populate: { path: 'user', select: 'name email' } })
      .sort('-createdAt')
      .limit(100);
    res.json({ success: true, data: fees });
  } catch (err) { next(err); }
};

exports.getModuleDownloads = async (req, res, next) => {
  try {
    if (!(await requireModule(req, 'downloads'))) {
      return res.status(403).json({ success: false, message: 'Not authorized for downloads module' });
    }
    const items = await Download.find({ isPublished: true }).sort('-createdAt');
    res.json({ success: true, data: items });
  } catch (err) { next(err); }
};
