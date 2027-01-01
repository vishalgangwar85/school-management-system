const AcademicSession = require('../models/AcademicSession');
const Syllabus        = require('../models/Syllabus');
const Exam            = require('../models/Exam');
const StaffAttendance = require('../models/StaffAttendance');
const LeaveRequest    = require('../models/LeaveRequest');
const FeeStructure    = require('../models/FeeStructure');
const Class           = require('../models/Class');
const Student         = require('../models/Student');
const Attendance      = require('../models/Attendance');
const User            = require('../models/User');

// ── ACADEMIC SESSIONS & CLASS PROMOTION ───────────────────────────────────
exports.getSessions = async (req, res, next) => {
  try {
    const sessions = await AcademicSession.find().sort('-startDate');
    res.json({ success: true, data: sessions });
  } catch (err) { next(err); }
};

exports.createSession = async (req, res, next) => {
  try {
    const { name, startDate, endDate, isCurrent, terms, notes } = req.body || {};
    if (!name || !startDate || !endDate) {
      return res.status(400).json({ success: false, message: 'Session name, startDate, and endDate are required' });
    }
    if (isCurrent) {
      await AcademicSession.updateMany({}, { $set: { isCurrent: false } });
    }
    const session = await AcademicSession.create({
      name: String(name).trim(),
      startDate,
      endDate,
      isCurrent: Boolean(isCurrent),
      terms: Array.isArray(terms) ? terms : [],
      notes: notes || '',
    });
    res.status(201).json({ success: true, data: session });
  } catch (err) { next(err); }
};

exports.updateSession = async (req, res, next) => {
  try {
    const { name, startDate, endDate, isCurrent, terms, notes } = req.body || {};
    if (isCurrent) {
      await AcademicSession.updateMany({ _id: { $ne: req.params.id } }, { $set: { isCurrent: false } });
    }
    const session = await AcademicSession.findByIdAndUpdate(
      req.params.id,
      { name, startDate, endDate, isCurrent, terms, notes },
      { new: true, runValidators: true }
    );
    if (!session) return res.status(404).json({ success: false, message: 'Academic session not found' });
    res.json({ success: true, data: session });
  } catch (err) { next(err); }
};

exports.deleteSession = async (req, res, next) => {
  try {
    const deleted = await AcademicSession.findByIdAndDelete(req.params.id);
    if (!deleted) return res.status(404).json({ success: false, message: 'Session not found' });
    res.json({ success: true, message: 'Academic session deleted' });
  } catch (err) { next(err); }
};

// POST /api/admin/academic/promote
exports.promoteStudents = async (req, res, next) => {
  try {
    const { fromClassId, toClassId, dryRun = true } = req.body || {};
    if (!fromClassId || !toClassId) {
      return res.status(400).json({ success: false, message: 'Source and target classes are required' });
    }
    if (fromClassId === toClassId) {
      return res.status(400).json({ success: false, message: 'Source and target class cannot be identical' });
    }

    const [fromCls, toCls] = await Promise.all([
      Class.findById(fromClassId),
      Class.findById(toClassId),
    ]);
    if (!fromCls || !toCls) {
      return res.status(404).json({ success: false, message: 'Source or target class not found' });
    }

    const eligibleCount = await Student.countDocuments({ class: fromClassId });
    if (dryRun) {
      return res.json({
        success: true,
        dryRun: true,
        data: {
          eligibleCount,
          fromClass: fromCls.name,
          toClass: toCls.name,
          targetGrade: toCls.grade,
          targetSection: toCls.section,
        },
      });
    }

    const result = await Student.updateMany(
      { class: fromClassId },
      { $set: { class: toCls._id, grade: toCls.grade, section: toCls.section } }
    );

    res.json({
      success: true,
      dryRun: false,
      message: `Promoted ${result.modifiedCount} student(s) to ${toCls.name}`,
      modifiedCount: result.modifiedCount,
    });
  } catch (err) { next(err); }
};

// ── SYLLABUS MANAGEMENT ───────────────────────────────────────────────────
exports.getSyllabi = async (req, res, next) => {
  try {
    const { classId } = req.query;
    const query = classId ? { class: classId } : {};
    const list = await Syllabus.find(query)
      .populate('class', 'name grade section')
      .populate({ path: 'teacher', populate: { path: 'user', select: 'name' } })
      .sort('-createdAt');
    res.json({ success: true, data: list });
  } catch (err) { next(err); }
};

exports.createSyllabus = async (req, res, next) => {
  try {
    const { classId, grade, subject, teacher, academicSession, title, description, documentUrl, chapters, isPublished } = req.body || {};
    if (!classId || !subject || !title) {
      return res.status(400).json({ success: false, message: 'classId, subject, and title are required' });
    }
    const cls = await Class.findById(classId).lean();
    if (!cls) return res.status(404).json({ success: false, message: 'Class not found' });

    const created = await Syllabus.create({
      class: classId,
      grade: grade || cls.grade,
      subject: String(subject).trim(),
      teacher: teacher || cls.teacher || undefined,
      academicSession: academicSession || cls.academicSession || '',
      title: String(title).trim(),
      description: description || '',
      documentUrl: documentUrl || '',
      chapters: Array.isArray(chapters) ? chapters : [],
      isPublished: isPublished !== false,
    });
    const populated = await Syllabus.findById(created._id)
      .populate('class', 'name grade section')
      .populate({ path: 'teacher', populate: { path: 'user', select: 'name' } });
    res.status(201).json({ success: true, data: populated });
  } catch (err) { next(err); }
};

exports.updateSyllabus = async (req, res, next) => {
  try {
    const { classId, grade, subject, teacher, academicSession, title, description, documentUrl, chapters, isPublished } = req.body || {};
    const updates = { grade, subject, academicSession, title, description, documentUrl, isPublished };
    if (classId) updates.class = classId;
    if (teacher !== undefined) updates.teacher = teacher || undefined;
    if (Array.isArray(chapters)) updates.chapters = chapters;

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
    const exams = await Exam.find().populate('class', 'name grade section').sort('-createdAt');
    res.json({ success: true, data: exams });
  } catch (err) { next(err); }
};

exports.createExam = async (req, res, next) => {
  try {
    const { title, examType, term, academicYear, classId, startDate, endDate, schedules, instructions, isPublished } = req.body || {};
    if (!title || !classId) {
      return res.status(400).json({ success: false, message: 'Exam title and class are required' });
    }
    const created = await Exam.create({
      title: String(title).trim(),
      examType: examType || 'Unit Test',
      term: term || 'Term 1',
      academicYear: academicYear || '',
      class: classId,
      startDate: startDate || undefined,
      endDate: endDate || undefined,
      schedules: Array.isArray(schedules) ? schedules : [],
      instructions: instructions || '',
      isPublished: Boolean(isPublished),
    });
    const populated = await Exam.findById(created._id).populate('class', 'name grade section');
    res.status(201).json({ success: true, data: populated });
  } catch (err) { next(err); }
};

exports.updateExam = async (req, res, next) => {
  try {
    const { title, examType, term, academicYear, classId, startDate, endDate, schedules, instructions, isPublished } = req.body || {};
    const updates = { title, examType, term, academicYear, startDate, endDate, instructions, isPublished };
    if (classId) updates.class = classId;
    if (Array.isArray(schedules)) updates.schedules = schedules;

    const updated = await Exam.findByIdAndUpdate(req.params.id, updates, { new: true, runValidators: true })
      .populate('class', 'name grade section');
    if (!updated) return res.status(404).json({ success: false, message: 'Exam not found' });
    res.json({ success: true, data: updated });
  } catch (err) { next(err); }
};

exports.publishExam = async (req, res, next) => {
  try {
    const { isPublished } = req.body || {};
    const exam = await Exam.findByIdAndUpdate(
      req.params.id,
      { isPublished: Boolean(isPublished) },
      { new: true }
    ).populate('class', 'name grade section');
    if (!exam) return res.status(404).json({ success: false, message: 'Exam not found' });
    res.json({ success: true, data: exam });
  } catch (err) { next(err); }
};

exports.deleteExam = async (req, res, next) => {
  try {
    const deleted = await Exam.findByIdAndDelete(req.params.id);
    if (!deleted) return res.status(404).json({ success: false, message: 'Exam not found' });
    res.json({ success: true, message: 'Exam deleted' });
  } catch (err) { next(err); }
};

// ── STAFF / TEACHER ATTENDANCE & LEAVES ───────────────────────────────────
exports.getStaffAttendance = async (req, res, next) => {
  try {
    const { date } = req.query;
    const personnel = await User.find({ role: { $in: ['teacher', 'staff'] }, isActive: true })
      .select('name email loginId role')
      .sort('role name')
      .lean();

    let records = [];
    if (date && /^\d{4}-\d{2}-\d{2}$/.test(date.trim())) {
      const [y, m, d] = date.trim().split('-').map(Number);
      const start = new Date(Date.UTC(y, m - 1, d, 0, 0, 0, 0));
      const end   = new Date(Date.UTC(y, m - 1, d + 1, 0, 0, 0, 0));
      records = await StaffAttendance.find({ date: { $gte: start, $lt: end } }).lean();
    }

    res.json({ success: true, data: { personnel, records } });
  } catch (err) { next(err); }
};

exports.markStaffAttendance = async (req, res, next) => {
  try {
    const { date, records } = req.body || {};
    if (!date || !/^\d{4}-\d{2}-\d{2}$/.test(String(date).trim()) || !Array.isArray(records) || records.length === 0) {
      return res.status(400).json({ success: false, message: 'Valid YYYY-MM-DD date and records array required' });
    }
    const [y, m, d] = String(date).trim().split('-').map(Number);
    const dayDate = new Date(Date.UTC(y, m - 1, d, 0, 0, 0, 0));

    const validStatuses = ['present', 'absent', 'late', 'half_day', 'on_leave'];
    for (const r of records) {
      if (!r.userId || !validStatuses.includes(r.status)) {
        return res.status(400).json({ success: false, message: 'Invalid staff attendance entry' });
      }
    }

    await StaffAttendance.bulkWrite(
      records.map((r) => ({
        updateOne: {
          filter: { user: r.userId, date: dayDate },
          update: {
            $set: {
              user: r.userId,
              role: r.role || 'teacher',
              date: dayDate,
              status: r.status,
              remarks: r.remarks || '',
              markedBy: req.user._id,
            },
          },
          upsert: true,
        },
      }))
    );

    res.json({ success: true, message: `Attendance recorded for ${records.length} staff/teacher(s)` });
  } catch (err) { next(err); }
};

exports.getLeaves = async (req, res, next) => {
  try {
    const { status } = req.query;
    const query = status ? { status } : {};
    const leaves = await LeaveRequest.find(query)
      .populate('user', 'name email loginId role')
      .populate('reviewedBy', 'name')
      .sort('-createdAt');
    res.json({ success: true, data: leaves });
  } catch (err) { next(err); }
};

exports.reviewLeave = async (req, res, next) => {
  try {
    const { status, reviewNotes } = req.body || {};
    if (!['approved', 'rejected', 'pending'].includes(status)) {
      return res.status(400).json({ success: false, message: 'Invalid leave review status' });
    }
    const leave = await LeaveRequest.findByIdAndUpdate(
      req.params.id,
      { status, reviewNotes: reviewNotes || '', reviewedBy: req.user._id },
      { new: true }
    ).populate('user', 'name email role');
    if (!leave) return res.status(404).json({ success: false, message: 'Leave request not found' });
    res.json({ success: true, data: leave });
  } catch (err) { next(err); }
};

// ── FEE STRUCTURES ────────────────────────────────────────────────────────
exports.getFeeStructures = async (req, res, next) => {
  try {
    const items = await FeeStructure.find().sort('grade name');
    res.json({ success: true, data: items });
  } catch (err) { next(err); }
};

exports.createFeeStructure = async (req, res, next) => {
  try {
    const { name, grade, academicYear, description, items, isActive } = req.body || {};
    if (!name || !grade) {
      return res.status(400).json({ success: false, message: 'Structure name and grade are required' });
    }
    const created = await FeeStructure.create({
      name: String(name).trim(),
      grade: String(grade).trim(),
      academicYear: academicYear || '',
      description: description || '',
      items: Array.isArray(items) ? items : [],
      isActive: isActive !== false,
    });
    res.status(201).json({ success: true, data: created });
  } catch (err) { next(err); }
};

exports.deleteFeeStructure = async (req, res, next) => {
  try {
    const deleted = await FeeStructure.findByIdAndDelete(req.params.id);
    if (!deleted) return res.status(404).json({ success: false, message: 'Fee structure not found' });
    res.json({ success: true, message: 'Fee structure deleted' });
  } catch (err) { next(err); }
};

// ── STUDENT MONTHLY ATTENDANCE REPORT ─────────────────────────────────────
exports.getAttendanceReport = async (req, res, next) => {
  try {
    const month = Number(req.query.month) || (new Date().getUTCMonth() + 1);
    const year  = Number(req.query.year)  || new Date().getUTCFullYear();
    if (!Number.isInteger(month) || month < 1 || month > 12 || !Number.isInteger(year) || year < 1900 || year > 2100) {
      return res.status(400).json({ success: false, message: 'Invalid month or year' });
    }
    const { classId } = req.query;

    const start = new Date(Date.UTC(year, month - 1, 1));
    const end   = new Date(Date.UTC(year, month, 1));
    const match = { date: { $gte: start, $lt: end } };
    if (classId) {
      if (typeof classId !== 'string') {
        return res.status(400).json({ success: false, message: 'Invalid classId' });
      }
      const cls = await Class.findById(classId).select('_id');
      if (!cls) {
        return res.json({ success: true, month, year, data: [] });
      }
      match.class = cls._id;
    }

    const rows = await Attendance.aggregate([
      { $match: match },
      {
        $group: {
          _id: '$student',
          total:   { $sum: 1 },
          present: { $sum: { $cond: [{ $eq: ['$status', 'present'] }, 1, 0] } },
          absent:  { $sum: { $cond: [{ $eq: ['$status', 'absent'] }, 1, 0] } },
          late:    { $sum: { $cond: [{ $eq: ['$status', 'late'] }, 1, 0] } },
          excused: { $sum: { $cond: [{ $eq: ['$status', 'excused'] }, 1, 0] } },
        },
      },
      { $lookup: { from: 'students', localField: '_id', foreignField: '_id', as: 'student' } },
      { $unwind: '$student' },
      { $lookup: { from: 'users', localField: 'student.user', foreignField: '_id', as: 'user' } },
      { $unwind: '$user' },
      {
        $project: {
          studentId: '$_id',
          rollNumber: '$student.rollNumber',
          grade: '$student.grade',
          section: '$student.section',
          name: '$user.name',
          total: 1,
          present: 1,
          absent: 1,
          late: 1,
          excused: 1,
        },
      },
      { $sort: { rollNumber: 1 } },
    ]);

    res.json({ success: true, month, year, data: rows });
  } catch (err) { next(err); }
};
