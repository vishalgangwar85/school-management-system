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

const seed = async () => {
  const connected = await connectDB();
  if (!connected || mongoose.connection.name !== 'edumatrix_school') {
    console.error('❌ Cannot seed without an active isolated connection to edumatrix_school.');
    process.exit(1);
  }
  console.log('🌱 Seeding edumatrix_school database...');

  // Clear all
  await Promise.all([
    User.deleteMany({}), Student.deleteMany({}), Teacher.deleteMany({}),
    Class.deleteMany({}), Fee.deleteMany({}), Attendance.deleteMany({}), Mark.deleteMany({})
  ]);

  // Admin
  await User.create({ name: 'Admin User', email: 'admin@school.com', password: 'Admin@123', role: 'admin' });

  // Classes
  const classes = await Class.insertMany([
    { name: 'Class 10-A', grade: '10', section: 'A', subject: 'Mathematics', room: '101' },
    { name: 'Class 10-B', grade: '10', section: 'B', subject: 'Science',     room: '102' },
    { name: 'Class 11-A', grade: '11', section: 'A', subject: 'Physics',     room: '201' },
    { name: 'Class 12-B', grade: '12', section: 'B', subject: 'Chemistry',   room: '301' },
  ]);

  // Teachers (use User.create so pre-save bcrypt password hashing runs cleanly)
  const teacherUsers = await Promise.all([
    { name: 'Dr. Sarah Johnson', email: 'sarah@school.com', password: 'Teacher@123', role: 'teacher' },
    { name: 'Mr. Rahul Sharma',  email: 'rahul@school.com', password: 'Teacher@123', role: 'teacher' },
    { name: 'Ms. Priya Mehta',   email: 'priya@school.com', password: 'Teacher@123', role: 'teacher' },
  ].map((u) => User.create(u)));
  const teachers = await Teacher.insertMany([
    { user: teacherUsers[0]._id, employeeId: 'EMP001', department: 'Mathematics', qualification: 'PhD Mathematics', phone: '9876543210', assignedClasses: [classes[0]._id, classes[1]._id] },
    { user: teacherUsers[1]._id, employeeId: 'EMP002', department: 'Physics',     qualification: 'MSc Physics',     phone: '9876543211', assignedClasses: [classes[2]._id] },
    { user: teacherUsers[2]._id, employeeId: 'EMP003', department: 'Chemistry',   qualification: 'MSc Chemistry',   phone: '9876543212', assignedClasses: [classes[3]._id] },
  ]);

  // Link teachers to classes
  await Class.findByIdAndUpdate(classes[0]._id, { teacher: teachers[0]._id });
  await Class.findByIdAndUpdate(classes[1]._id, { teacher: teachers[0]._id });
  await Class.findByIdAndUpdate(classes[2]._id, { teacher: teachers[1]._id });
  await Class.findByIdAndUpdate(classes[3]._id, { teacher: teachers[2]._id });

  // Students
  const studentData = [
    { name: 'Aryan Gupta',   email: 'aryan@school.com',  roll: 'STU001', grade: '10', section: 'A', classIdx: 0 },
    { name: 'Neha Singh',    email: 'neha@school.com',   roll: 'STU002', grade: '10', section: 'A', classIdx: 0 },
    { name: 'Vikas Patel',   email: 'vikas@school.com',  roll: 'STU003', grade: '10', section: 'B', classIdx: 1 },
    { name: 'Anjali Verma',  email: 'anjali@school.com', roll: 'STU004', grade: '11', section: 'A', classIdx: 2 },
    { name: 'Rohan Kumar',   email: 'rohan@school.com',  roll: 'STU005', grade: '12', section: 'B', classIdx: 3 },
    { name: 'Divya Sharma',  email: 'divya@school.com',  roll: 'STU006', grade: '10', section: 'A', classIdx: 0 },
  ];

  const students = [];
  for (const s of studentData) {
    const u = await User.create({ name: s.name, email: s.email, password: 'Student@123', role: 'student' });
    const st = await Student.create({
      user: u._id, rollNumber: s.roll, grade: s.grade, section: s.section,
      class: classes[s.classIdx]._id, phone: '98000000' + s.roll.slice(-2),
      parentName: 'Parent of ' + s.name.split(' ')[0], parentPhone: '99000000' + s.roll.slice(-2),
      address: 'Bareilly, UP', gender: s.name === 'Neha Singh' || s.name === 'Anjali Verma' || s.name === 'Divya Sharma' ? 'Female' : 'Male'
    });
    students.push(st);
  }

  // Sample Fees for first student
  await Fee.insertMany([
    { student: students[0]._id, amount: 8000, type: 'tuition', status: 'paid', dueDate: new Date('2025-01-10'), paidDate: new Date('2025-01-08'), month: 'January 2025', year: 2025 },
    { student: students[0]._id, amount: 8000, type: 'tuition', status: 'paid', dueDate: new Date('2025-02-10'), paidDate: new Date('2025-02-07'), month: 'February 2025', year: 2025 },
    { student: students[0]._id, amount: 8000, type: 'tuition', status: 'pending', dueDate: new Date('2025-03-10'), month: 'March 2025', year: 2025 },
    { student: students[0]._id, amount: 2000, type: 'transport', status: 'paid', dueDate: new Date('2025-01-10'), paidDate: new Date('2025-01-08'), month: 'January 2025', year: 2025 },
  ]);

  // Sample Attendance
  const now = new Date();
  const today = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()));
  const attRecords = [];
  for (let i = 0; i < 7; i++) {
    const d = new Date(today); d.setUTCDate(d.getUTCDate() - i);
    for (const st of students.slice(0, 3)) {
      attRecords.push({
        student: st._id, class: classes[0]._id, teacher: teachers[0]._id, date: d,
        status: Math.random() > 0.2 ? 'present' : 'absent'
      });
    }
  }
  await Attendance.insertMany(attRecords);

  // Sample Marks
  const subjects = ['Mathematics', 'Science', 'English'];
  const markRecords = [];
  for (const st of students.slice(0, 3)) {
    for (const subj of subjects) {
      markRecords.push({
        student: st._id, class: classes[0]._id, teacher: teachers[0]._id,
        subject: subj, examType: 'Mid Term', maxMarks: 100,
        obtainedMarks: Math.floor(Math.random() * 30) + 65,
        term: 'Term 1', examDate: new Date('2025-02-15'), academicYear: '2025-2026'
      });
    }
  }
  await Mark.insertMany(markRecords);

  console.log('\n✅ Database seeded successfully!\n');
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
  console.log('  ADMIN   → admin@school.com / Admin@123');
  console.log('  TEACHER → sarah@school.com / Teacher@123');
  console.log('  STUDENT → aryan@school.com / Student@123');
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');
  process.exit(0);
};

seed().catch(e => { console.error(e); process.exit(1); });
