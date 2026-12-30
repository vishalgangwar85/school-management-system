const crypto  = require('crypto');
const User    = require('../models/User');
const Teacher = require('../models/Teacher');
const Staff   = require('../models/Staff');
const Student = require('../models/Student');
const Class   = require('../models/Class');
const Fee     = require('../models/Fee');
const Mark    = require('../models/Mark');
const Attendance = require('../models/Attendance');
const Assignment = require('../models/Assignment');

const escapeRegex = (str) => String(str).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const parseCsvRows = (csvText) => {
  const rows = [];
  let row = [];
  let cur = '';
  let inQuotes = false;
  const text = String(csvText || '').replace(/\r\n/g, '\n').replace(/\r/g, '\n');

  for (let i = 0; i < text.length; i += 1) {
    const ch = text[i];
    if (inQuotes) {
      if (ch === '"' && text[i + 1] === '"') {
        cur += '"';
        i += 1;
      } else if (ch === '"') {
        inQuotes = false;
      } else {
        cur += ch;
      }
    } else if (ch === '"') {
      inQuotes = true;
    } else if (ch === ',') {
      row.push(cur.trim());
      cur = '';
    } else if (ch === '\n') {
      row.push(cur.trim());
      if (row.some((cell) => cell !== '')) rows.push(row);
      row = [];
      cur = '';
    } else {
      cur += ch;
    }
  }
  row.push(cur.trim());
  if (row.some((cell) => cell !== '')) rows.push(row);
  return rows;
};

const csvCell = (val) => {
  const s = String(val ?? '');
  if (/[",\n\r]/.test(s)) return `"${s.replace(/"/g, '""')}"`;
  return s;
};

// GET /api/admin/accounts
exports.listAccounts = async (req, res, next) => {
  try {
    const { role, status, search } = req.query;
    const query = {};
    if (role && ['admin', 'teacher', 'staff', 'student'].includes(role)) query.role = role;
    if (status === 'active')   query.isActive = true;
    if (status === 'inactive') query.isActive = false;
    if (search && String(search).trim()) {
      const safe = escapeRegex(String(search).trim());
      query.$or = [
        { name: { $regex: safe, $options: 'i' } },
        { email: { $regex: safe, $options: 'i' } },
        { loginId: { $regex: safe, $options: 'i' } },
      ];
    }

    const users = await User.find(query).sort('-createdAt').lean();
    const userIds = users.map((u) => u._id);

    const [teachers, staffProfiles, students] = await Promise.all([
      Teacher.find({ user: { $in: userIds } }).populate('assignedClasses', 'name grade section').lean(),
      Staff.find({ user: { $in: userIds } }).lean(),
      Student.find({ user: { $in: userIds } }).populate('class', 'name grade section').lean(),
    ]);

    const tMap = new Map(teachers.map((t) => [t.user.toString(), t]));
    const stfMap = new Map(staffProfiles.map((s) => [s.user.toString(), s]));
    const sMap = new Map(students.map((s) => [s.user.toString(), s]));

    const enriched = users.map((u) => {
      const id = u._id.toString();
      return {
        ...u,
        profile: u.role === 'teacher' ? tMap.get(id) || null
          : u.role === 'staff' ? stfMap.get(id) || null
          : u.role === 'student' ? sMap.get(id) || null
          : null,
      };
    });

    res.json({
      success: true,
      staffModules: Staff.MODULES,
      data: enriched,
    });
  } catch (err) {
    next(err);
  }
};

// POST /api/admin/accounts
exports.createAccount = async (req, res, next) => {
  let createdUser = null;
  try {
    const {
      name, email, loginId, password, issueResetToken, role,
      employeeId, department, designation, staffCategory, subjects,
      qualification, phone, assignedClasses, assignedModules,
      rollNumber, grade, section, classId, parentName, parentPhone,
    } = req.body || {};

    if (!name || !email || !['admin', 'teacher', 'staff', 'student'].includes(role)) {
      return res.status(400).json({ success: false, message: 'Name, email, and valid role are required' });
    }

    const useTokenFlow = Boolean(issueResetToken);
    if (!useTokenFlow && (typeof password !== 'string' || password.length < 8)) {
      return res.status(400).json({
        success: false,
        message: 'Provide an initial password (min 8 chars) or choose one-time password setup link',
      });
    }

    const normalizedEmail = String(email).trim().toLowerCase();
    const fallbackLoginId =
      role === 'teacher' || role === 'staff' ? employeeId : role === 'student' ? rollNumber : undefined;
    const normalizedLoginId =
      loginId && String(loginId).trim()
        ? String(loginId).trim().toUpperCase()
        : fallbackLoginId
        ? String(fallbackLoginId).trim().toUpperCase()
        : undefined;

    const dupChecks = [User.findOne({ email: normalizedEmail })];
    if (normalizedLoginId) dupChecks.push(User.findOne({ loginId: normalizedLoginId }));
    else dupChecks.push(Promise.resolve(null));

    const [dupEmail, dupLogin] = await Promise.all(dupChecks);
    if (dupEmail) return res.status(400).json({ success: false, message: 'Email already exists' });
    if (dupLogin) return res.status(400).json({ success: false, message: 'Login ID already exists' });

    const initialPassword = useTokenFlow
      ? crypto.randomBytes(24).toString('hex')
      : password;

    const userDoc = new User({
      name: String(name).trim(),
      email: normalizedEmail,
      loginId: normalizedLoginId,
      password: initialPassword,
      role,
      isActive: true,
      mustChangePassword: true,
    });

    let resetPath = null;
    if (useTokenFlow) {
      const rawToken = userDoc.createPasswordResetToken(48);
      resetPath = `/portal/reset-password?token=${rawToken}`;
    }

    createdUser = await userDoc.save();

    let profile = null;
    if (role === 'teacher') {
      if (!employeeId || !department) {
        throw Object.assign(new Error('Employee ID and department are required for teachers'), { statusCode: 400 });
      }
      profile = await Teacher.create({
        user: createdUser._id,
        employeeId: String(employeeId).trim().toUpperCase(),
        department: String(department).trim(),
        subjects: Array.isArray(subjects)
          ? subjects.map((s) => String(s).trim()).filter(Boolean)
          : typeof subjects === 'string'
          ? subjects.split(',').map((s) => s.trim()).filter(Boolean)
          : [],
        qualification: qualification || '',
        phone: phone || '',
        assignedClasses: Array.isArray(assignedClasses) ? assignedClasses.filter(Boolean) : [],
      });
    } else if (role === 'staff') {
      if (!employeeId || !designation) {
        throw Object.assign(new Error('Employee ID and designation are required for staff/faculty accounts'), { statusCode: 400 });
      }
      profile = await Staff.create({
        user: createdUser._id,
        employeeId: String(employeeId).trim().toUpperCase(),
        designation: String(designation).trim(),
        department: department || 'Administration',
        staffCategory: ['faculty', 'administrative', 'support'].includes(staffCategory) ? staffCategory : 'administrative',
        qualification: qualification || '',
        phone: phone || '',
        assignedModules: Array.isArray(assignedModules) && assignedModules.length > 0
          ? assignedModules.filter((m) => Staff.MODULES.includes(m))
          : ['notices', 'calendar'],
      });
    } else if (role === 'student') {
      if (!rollNumber || !grade || !section) {
        throw Object.assign(new Error('Roll number, grade, and section are required for students'), { statusCode: 400 });
      }
      profile = await Student.create({
        user: createdUser._id,
        rollNumber: String(rollNumber).trim().toUpperCase(),
        grade: String(grade).trim(),
        section: String(section).trim().toUpperCase(),
        class: classId && String(classId).trim() ? classId : undefined,
        phone: phone || '',
        parentName: parentName || '',
        parentPhone: parentPhone || '',
      });
    }

    const safeUser = await User.findById(createdUser._id).lean();
    res.status(201).json({
      success: true,
      data: { ...safeUser, profile },
      ...(resetPath ? { resetPath } : {}),
    });
  } catch (err) {
    if (createdUser) {
      await User.findByIdAndDelete(createdUser._id).catch(() => {});
    }
    next(err);
  }
};

// PUT /api/admin/accounts/:id
exports.updateAccount = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ success: false, message: 'Account not found' });

    const {
      name, email, loginId, isActive,
      department, designation, staffCategory, subjects, qualification, phone,
      assignedClasses, assignedModules, classId, grade, section, parentName, parentPhone,
    } = req.body || {};

    if (name !== undefined && String(name).trim()) user.name = String(name).trim();
    if (email !== undefined && String(email).trim()) user.email = String(email).trim().toLowerCase();
    if (loginId !== undefined) user.loginId = String(loginId).trim() ? String(loginId).trim().toUpperCase() : undefined;
    if (typeof isActive === 'boolean') user.isActive = isActive;
    await user.save();

    if (user.role === 'teacher') {
      const updates = {};
      if (department !== undefined) updates.department = String(department).trim();
      if (qualification !== undefined) updates.qualification = qualification;
      if (phone !== undefined) updates.phone = phone;
      if (subjects !== undefined) {
        updates.subjects = Array.isArray(subjects)
          ? subjects.map((s) => String(s).trim()).filter(Boolean)
          : String(subjects || '').split(',').map((s) => s.trim()).filter(Boolean);
      }
      if (Array.isArray(assignedClasses)) updates.assignedClasses = assignedClasses.filter(Boolean);
      await Teacher.findOneAndUpdate({ user: user._id }, updates, { new: true });
    } else if (user.role === 'staff') {
      const updates = {};
      if (designation !== undefined) updates.designation = String(designation).trim();
      if (department !== undefined) updates.department = String(department).trim();
      if (staffCategory !== undefined) updates.staffCategory = staffCategory;
      if (qualification !== undefined) updates.qualification = qualification;
      if (phone !== undefined) updates.phone = phone;
      if (Array.isArray(assignedModules)) {
        updates.assignedModules = assignedModules.filter((m) => Staff.MODULES.includes(m));
      }
      await Staff.findOneAndUpdate({ user: user._id }, updates, { new: true });
    } else if (user.role === 'student') {
      const updates = {};
      if (grade !== undefined) updates.grade = String(grade).trim();
      if (section !== undefined) updates.section = String(section).trim().toUpperCase();
      if (classId !== undefined) updates.class = classId && String(classId).trim() ? classId : null;
      if (phone !== undefined) updates.phone = phone;
      if (parentName !== undefined) updates.parentName = parentName;
      if (parentPhone !== undefined) updates.parentPhone = parentPhone;
      await Student.findOneAndUpdate({ user: user._id }, updates, { new: true });
    }

    const updated = await User.findById(user._id).lean();
    res.json({ success: true, data: updated });
  } catch (err) {
    next(err);
  }
};

// PATCH /api/admin/accounts/:id/status
exports.toggleAccountStatus = async (req, res, next) => {
  try {
    if (req.params.id === req.user._id.toString()) {
      return res.status(400).json({ success: false, message: 'You cannot deactivate your own active admin account' });
    }
    const { isActive } = req.body || {};
    const user = await User.findByIdAndUpdate(
      req.params.id,
      { isActive: Boolean(isActive) },
      { new: true }
    );
    if (!user) return res.status(404).json({ success: false, message: 'Account not found' });
    res.json({ success: true, data: user });
  } catch (err) {
    next(err);
  }
};

// POST /api/admin/accounts/:id/reset-token
exports.issueResetToken = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ success: false, message: 'Account not found' });

    const rawToken = user.createPasswordResetToken(24);
    user.mustChangePassword = true;
    await user.save({ validateBeforeSave: false });

    res.json({
      success: true,
      message: 'One-time password reset link generated (valid for 24 hours). Share securely with the account holder.',
      resetPath: `/portal/reset-password?token=${rawToken}`,
      expiresAt: user.resetPasswordExpire,
    });
  } catch (err) {
    next(err);
  }
};

// GET /api/admin/accounts/export
exports.exportAccountsCsv = async (req, res, next) => {
  try {
    const { role } = req.query;
    const query = role && ['admin', 'teacher', 'staff', 'student'].includes(role) ? { role } : {};
    const users = await User.find(query).sort('role name').lean();
    const userIds = users.map((u) => u._id);

    const [teachers, staffProfiles, students] = await Promise.all([
      Teacher.find({ user: { $in: userIds } }).lean(),
      Staff.find({ user: { $in: userIds } }).lean(),
      Student.find({ user: { $in: userIds } }).populate('class', 'name').lean(),
    ]);
    const tMap = new Map(teachers.map((t) => [t.user.toString(), t]));
    const stfMap = new Map(staffProfiles.map((s) => [s.user.toString(), s]));
    const sMap = new Map(students.map((s) => [s.user.toString(), s]));

    const header = ['Name', 'Email', 'LoginID', 'Role', 'Status', 'IDNumber', 'DepartmentOrGrade', 'SectionOrDesignation', 'LastLogin'];
    const lines = [header.join(',')];
    for (const u of users) {
      const uid = u._id.toString();
      const t = tMap.get(uid);
      const stf = stfMap.get(uid);
      const st = sMap.get(uid);
      const idNum = t?.employeeId || stf?.employeeId || st?.rollNumber || '';
      const colB = t?.department || stf?.department || st?.grade || '';
      const colC = stf?.designation || st?.section || t?.qualification || '';
      lines.push([
        csvCell(u.name),
        csvCell(u.email),
        csvCell(u.loginId || ''),
        csvCell(u.role),
        csvCell(u.isActive ? 'active' : 'inactive'),
        csvCell(idNum),
        csvCell(colB),
        csvCell(colC),
        csvCell(u.lastLogin ? new Date(u.lastLogin).toISOString() : ''),
      ].join(','));
    }

    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader('Content-Disposition', 'attachment; filename="edumatrix-accounts.csv"');
    res.send(lines.join('\n'));
  } catch (err) {
    next(err);
  }
};

// POST /api/admin/accounts/import
exports.importAccountsCsv = async (req, res, next) => {
  try {
    const { csvText } = req.body || {};
    if (typeof csvText !== 'string' || !csvText.trim()) {
      return res.status(400).json({ success: false, message: 'CSV text is required' });
    }
    const rows = parseCsvRows(csvText);
    if (rows.length < 2) {
      return res.status(400).json({ success: false, message: 'CSV must include header row and at least 1 data row' });
    }
    if (rows.length > 201) {
      return res.status(400).json({ success: false, message: 'Maximum 200 rows per import batch' });
    }

    const headers = rows[0].map((h) => h.toLowerCase().trim());
    const idx = (key) => headers.indexOf(key);
    if (idx('name') === -1 || idx('email') === -1 || idx('role') === -1) {
      return res.status(400).json({
        success: false,
        message: 'CSV header must contain at least: name, email, role (plus optional loginId, password, rollNumber/employeeId, grade, section, department, designation)',
      });
    }

    const results = { created: 0, skipped: [], resetLinks: [] };
    for (let r = 1; r < rows.length; r += 1) {
      const cols = rows[r];
      const get = (k) => (idx(k) !== -1 ? (cols[idx(k)] || '').trim() : '');
      const name = get('name');
      const email = get('email').toLowerCase();
      const role = get('role').toLowerCase();
      const pw = get('password');

      if (!name || !email || !['teacher', 'staff', 'student'].includes(role)) {
        results.skipped.push({ row: r + 1, reason: 'Invalid name, email, or role (teacher/staff/student)' });
        continue;
      }

      const exists = await User.findOne({ email }).select('_id').lean();
      if (exists) {
        results.skipped.push({ row: r + 1, email, reason: 'Email already exists' });
        continue;
      }

      const useToken = !pw || pw.length < 8;
      let createdUser = null;
      try {
        const userDoc = new User({
          name,
          email,
          loginId: get('loginid') ? get('loginid').toUpperCase() : undefined,
          password: useToken ? crypto.randomBytes(24).toString('hex') : pw,
          role,
          mustChangePassword: true,
        });
        let rawToken = null;
        if (useToken) rawToken = userDoc.createPasswordResetToken(72);
        createdUser = await userDoc.save();

        if (role === 'student') {
          const roll = (get('rollnumber') || get('idnumber') || `STU-${Date.now().toString().slice(-4)}-${r}`).toUpperCase();
          await Student.create({
            user: createdUser._id,
            rollNumber: roll,
            grade: get('grade') || '1',
            section: (get('section') || 'A').toUpperCase(),
            phone: get('phone'),
            parentName: get('parentname'),
            parentPhone: get('parentphone'),
          });
        } else if (role === 'teacher') {
          const emp = (get('employeeid') || get('idnumber') || `TCH-${Date.now().toString().slice(-4)}-${r}`).toUpperCase();
          await Teacher.create({
            user: createdUser._id,
            employeeId: emp,
            department: get('department') || 'General',
            qualification: get('qualification'),
            phone: get('phone'),
          });
        } else if (role === 'staff') {
          const emp = (get('employeeid') || get('idnumber') || `STF-${Date.now().toString().slice(-4)}-${r}`).toUpperCase();
          await Staff.create({
            user: createdUser._id,
            employeeId: emp,
            designation: get('designation') || 'Staff Member',
            department: get('department') || 'Administration',
            phone: get('phone'),
          });
        }

        results.created += 1;
        if (rawToken) {
          results.resetLinks.push({ email, resetPath: `/portal/reset-password?token=${rawToken}` });
        }
      } catch (rowErr) {
        if (createdUser) await User.findByIdAndDelete(createdUser._id).catch(() => {});
        results.skipped.push({ row: r + 1, email, reason: rowErr.message });
      }
    }

    res.status(201).json({ success: true, data: results });
  } catch (err) {
    next(err);
  }
};

// DELETE /api/admin/accounts/:id
exports.deleteAccount = async (req, res, next) => {
  try {
    if (req.params.id === req.user._id.toString()) {
      return res.status(400).json({ success: false, message: 'Cannot delete currently signed-in admin account' });
    }
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ success: false, message: 'Account not found' });

    if (user.role === 'student') {
      const st = await Student.findOne({ user: user._id });
      if (st) {
        await Promise.all([
          Attendance.deleteMany({ student: st._id }),
          Mark.deleteMany({ student: st._id }),
          Fee.deleteMany({ student: st._id }),
          Student.findByIdAndDelete(st._id),
        ]);
      }
    } else if (user.role === 'teacher') {
      const tc = await Teacher.findOne({ user: user._id });
      if (tc) {
        await Promise.all([
          Class.updateMany({ teacher: tc._id }, { $unset: { teacher: 1 } }),
          Class.updateMany({ classTeacher: tc._id }, { $unset: { classTeacher: 1 } }),
          Assignment.deleteMany({ teacher: tc._id }),
          Teacher.findByIdAndDelete(tc._id),
        ]);
      }
    } else if (user.role === 'staff') {
      await Staff.deleteOne({ user: user._id });
    }

    await User.findByIdAndDelete(user._id);
    res.json({ success: true, message: 'Account deleted cleanly' });
  } catch (err) {
    next(err);
  }
};
