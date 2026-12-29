require('dotenv').config();
const mongoose  = require('mongoose');
const connectDB = require('./db');
const User      = require('../models/User');

/**
 * Safe bootstrap script: only creates an initial Admin if explicitly invoked
 * with SEED_ADMIN_EMAIL and SEED_ADMIN_PASSWORD env vars (never hardcoded).
 */
const seed = async () => {
  const adminEmail = process.env.SEED_ADMIN_EMAIL;
  const adminPass  = process.env.SEED_ADMIN_PASSWORD;
  const adminName  = process.env.SEED_ADMIN_NAME || 'School Administrator';

  if (!adminEmail || !adminPass || adminPass.length < 8) {
    console.error('❌ Set SEED_ADMIN_EMAIL and SEED_ADMIN_PASSWORD (>= 8 chars) in environment before running seeder.');
    process.exit(1);
  }

  const connected = await connectDB();
  if (!connected || mongoose.connection.name !== 'edumatrix_school') {
    console.error('❌ Cannot seed without an active isolated connection to edumatrix_school.');
    process.exit(1);
  }

  const exists = await User.findOne({ email: adminEmail.trim().toLowerCase() });
  if (exists) {
    console.log('ℹ️  Admin user already exists. No records modified.');
    process.exit(0);
  }

  await User.create({
    name: adminName,
    email: adminEmail.trim().toLowerCase(),
    loginId: process.env.SEED_ADMIN_LOGIN_ID || 'ADM001',
    password: adminPass,
    role: 'admin',
    isActive: true,
  });

  console.log('✅ Initial administrator created in edumatrix_school.');
  process.exit(0);
};

seed().catch((e) => {
  console.error(e.message || e);
  process.exit(1);
});
