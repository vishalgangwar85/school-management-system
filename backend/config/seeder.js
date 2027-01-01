require('dotenv').config();
const mongoose  = require('mongoose');
const connectDB = require('./db');
const User       = require('../models/User');
const Student    = require('../models/Student');
const Teacher    = require('../models/Teacher');
const Class      = require('../models/Class');
const Fee        = require('../models/Fee');
const Attendance = require('../models/Attendance');
const Mark       = require('../models/Mark');

/**
 * Development-only database seeder for edumatrix_school.
 * Passwords must be provided at runtime via SEED_ADMIN_PASSWORD and SEED_USER_PASSWORD
 * environment variables — never hardcoded in source control.
 */
const seed = async () => {
  if (process.env.NODE_ENV === 'production') {
    console.error('❌ Refusing to run development seeder with NODE_ENV=production.');
    process.exit(1);
  }
  const adminPassword = process.env.SEED_ADMIN_PASSWORD;
  const userPassword  = process.env.SEED_USER_PASSWORD;

  if (!adminPassword || adminPassword.length < 8 || !userPassword || userPassword.length < 8) {
    console.error('❌ Provide SEED_ADMIN_PASSWORD and SEED_USER_PASSWORD (min 8 chars) via environment variables.');
    process.exit(1);
  }

  const connected = await connectDB();
  if (!connected || mongoose.connection.name !== 'edumatrix_school') {
    console.error('❌ Cannot seed without an active isolated connection to edumatrix_school.');
    process.exit(1);
  }

  const existingUsers = await User.countDocuments();
  if (existingUsers > 0 && process.env.ALLOW_SEED_OVERWRITE !== 'true') {
    console.error('❌ Database already contains users. Set ALLOW_SEED_OVERWRITE=true explicitly to reset.');
    process.exit(1);
  }

  console.log('🌱 Seeding edumatrix_school database...');

  await Promise.all([
    User.deleteMany({}), Student.deleteMany({}), Teacher.deleteMany({}),
    Class.deleteMany({}), Fee.deleteMany({}), Attendance.deleteMany({}), Mark.deleteMany({}),
  ]);

  await User.create({
    name: 'School Administrator',
    email: process.env.SEED_ADMIN_EMAIL || 'admin@school.local',
    loginId: 'ADM001',
    password: adminPassword,
    role: 'admin',
  });

  const classes = await Class.insertMany([
    { name: 'Class 10-A', grade: '10', section: 'A', subject: 'Mathematics', room: '101' },
    { name: 'Class 10-B', grade: '10', section: 'B', subject: 'Science', room: '102' },
  ]);

  const teacherUser = await User.create({
    name: 'Sample Faculty',
    email: 'faculty1@school.local',
    loginId: 'EMP001',
    password: userPassword,
    role: 'teacher',
    mustChangePassword: true,
  });

  const teacher = await Teacher.create({
    user: teacherUser._id,
    employeeId: 'EMP001',
    department: 'Mathematics',
    subjects: ['Mathematics'],
    qualification: 'MSc Mathematics',
    assignedClasses: [classes[0]._id],
  });

  await Class.findByIdAndUpdate(classes[0]._id, { teacher: teacher._id, classTeacher: teacher._id });

  const studentUser = await User.create({
    name: 'Sample Student',
    email: 'student1@school.local',
    loginId: 'STU001',
    password: userPassword,
    role: 'student',
    mustChangePassword: true,
  });

  const student = await Student.create({
    user: studentUser._id,
    rollNumber: 'STU001',
    grade: '10',
    section: 'A',
    class: classes[0]._id,
  });

  await Fee.create({
    student: student._id,
    amount: 5000,
    type: 'tuition',
    status: 'pending',
    dueDate: new Date(),
    month: 'Current Term',
    year: new Date().getFullYear(),
  });

  console.log('✅ Development seed complete inside edumatrix_school (no credentials logged).');
  process.exit(0);
};

seed().catch((e) => { console.error(e.message); process.exit(1); });
