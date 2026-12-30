const express   = require('express');
const cors      = require('cors');
const helmet    = require('helmet');
const morgan    = require('morgan');
const rateLimit = require('express-rate-limit');
const mongoose  = require('mongoose');
require('dotenv').config();

const connectDB = require('./config/db');

// Route imports
const authRoutes         = require('./routes/auth');
const adminRoutes        = require('./routes/admin');
const accountAdminRoutes = require('./routes/accounts');
const academicRoutes     = require('./routes/academic');
const websiteAdminRoutes = require('./routes/websiteAdmin');
const teacherRoutes      = require('./routes/teacher');
const staffRoutes        = require('./routes/staff');
const studentRoutes      = require('./routes/student');
const publicRoutes       = require('./routes/public');

if (!process.env.JWT_SECRET) {
  console.warn('⚠️  WARNING: JWT_SECRET is not set. Authentication tokens cannot be signed or verified.');
}

const app = express();
app.set('trust proxy', 1);
app.set('etag', false);

// Security headers
app.use(helmet({ crossOriginResourcePolicy: { policy: 'cross-origin' } }));

// Prevent stale cross-origin cached 304 responses on API routes
app.use('/api', (req, res, next) => {
  res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate');
  res.setHeader('Pragma', 'no-cache');
  res.setHeader('Expires', '0');
  next();
});

// CORS configuration (always allows production frontend + comma-separated CLIENT_URL origins)
const DEFAULT_ALLOWED_ORIGINS = [
  'https://edumatrix-pro.vercel.app',
  'https://edumatrix-pro-vishal-6baa.vercel.app',
  'https://edumatrix-pro-git-main-vishal-6baa.vercel.app',
];

const parseAllowedOrigins = () => {
  const raw = process.env.CLIENT_URL || 'http://localhost:3000';
  const origins = raw
    .split(',')
    .map((o) => o.trim().replace(/\/+$/, ''))
    .filter(Boolean);

  for (const prodOrigin of DEFAULT_ALLOWED_ORIGINS) {
    if (!origins.includes(prodOrigin)) origins.push(prodOrigin);
  }

  if (process.env.NODE_ENV !== 'production') {
    if (!origins.includes('http://localhost:3000')) origins.push('http://localhost:3000');
    if (!origins.includes('http://127.0.0.1:3000')) origins.push('http://127.0.0.1:3000');
  }
  return origins;
};

const VERCEL_PREVIEW_ORIGIN_RE = /^https:\/\/edumatrix-[a-z0-9-]+-vishal-6baa\.vercel\.app$/i;

app.use(cors({
  origin: (origin, callback) => {
    if (!origin) return callback(null, true);
    const normalized = origin.replace(/\/+$/, '');
    const allowedOrigins = parseAllowedOrigins();
    if (
      allowedOrigins.includes('*') ||
      allowedOrigins.includes(normalized) ||
      VERCEL_PREVIEW_ORIGIN_RE.test(normalized)
    ) {
      return callback(null, true);
    }
    const err = new Error('Not allowed by CORS');
    err.statusCode = 403;
    return callback(err);
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
}));

// Body parser
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// Logger
app.use(morgan(process.env.NODE_ENV === 'production' ? 'short' : 'dev'));

// Root banner route
app.get('/', (req, res) => {
  res.json({
    success: true,
    message: 'EduMatrix Pro API',
    health: '/api/health',
  });
});

// Health check (placed before rate limiting and DB gate; verifies live MongoDB connectivity)
const DB_STATES = {
  0: 'disconnected',
  1: 'connected',
  2: 'connecting',
  3: 'disconnecting',
};

app.get('/api/health', async (req, res) => {
  await connectDB();
  const state = mongoose.connection.readyState;
  const dbStatus = DB_STATES[state] || 'unknown';
  const dbName = state === 1 ? mongoose.connection.name : null;
  let dbHealthy = state === 1 && dbName === connectDB.REQUIRED_DB_NAME;

  if (dbHealthy && mongoose.connection.db) {
    try {
      await mongoose.connection.db.admin().ping();
    } catch {
      dbHealthy = false;
    }
  }

  const payload = {
    success: dbHealthy,
    status: dbHealthy ? 'OK' : 'ERROR',
    message: dbHealthy ? 'EduMatrix API Running' : 'EduMatrix API Running — Database Disconnected',
    api: 'running',
    database: {
      connected: dbHealthy,
      status: dbHealthy ? 'connected' : dbStatus,
      state,
      name: dbName,
      requiredDatabase: connectDB.REQUIRED_DB_NAME,
      isolatedToRequiredDb: dbHealthy,
    },
    uptime: Math.round(process.uptime()),
    time: new Date().toISOString(),
  };

  return res.status(dbHealthy ? 200 : 503).json(payload);
});

// Rate limiting
app.use('/api', rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 300,
  standardHeaders: true,
  legacyHeaders: false,
  skip: (req) => req.path === '/health',
  message: { success: false, message: 'Too many requests, please try again later.' },
}));

app.use('/api/auth/login', rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 30,
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, message: 'Too many login attempts, please try again later.' },
}));

// Ensure MongoDB connection on serverless cold starts before executing API routes
app.use('/api', async (req, res, next) => {
  if (req.path === '/health') return next();
  const connected = await connectDB();
  if (
    !connected ||
    mongoose.connection.readyState !== 1 ||
    mongoose.connection.name !== connectDB.REQUIRED_DB_NAME
  ) {
    return res.status(503).json({
      success: false,
      message: 'Database connection unavailable. Please try again shortly.',
    });
  }
  next();
});

// Routes
app.use('/api/public',         publicRoutes);
app.use('/api/auth',           authRoutes);
app.use('/api/admin/accounts', accountAdminRoutes);
app.use('/api/admin/academic', academicRoutes);
app.use('/api/admin/website',  websiteAdminRoutes);
app.use('/api/admin',          adminRoutes);
app.use('/api/teacher',        teacherRoutes);
app.use('/api/staff',          staffRoutes);
app.use('/api/student',        studentRoutes);

// 404
app.use('*', (req, res) => {
  res.status(404).json({ success: false, message: `Route ${req.originalUrl} not found` });
});

// Global error handler
app.use((err, req, res, next) => {
  const safeMsg = connectDB.sanitizeErrorMessage(err?.message || 'Server Error');
  if (process.env.NODE_ENV !== 'production') {
    console.error(safeMsg, err?.stack ? connectDB.sanitizeErrorMessage(err.stack) : '');
  } else {
    console.error(safeMsg);
  }

  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({ success: false, message: 'Invalid JSON payload' });
  }
  if (err.code === 11000) {
    const field = err.keyValue ? Object.keys(err.keyValue)[0] : 'Record';
    return res.status(400).json({ success: false, message: `${field} already exists` });
  }
  if (err.name === 'CastError') {
    return res.status(400).json({ success: false, message: `Invalid ${err.path || 'ID'} format` });
  }
  if (err.name === 'ValidationError') {
    const msgs = Object.values(err.errors).map((e) => e.message);
    return res.status(400).json({ success: false, message: msgs.join(', ') });
  }
  if (err.name === 'JsonWebTokenError') {
    return res.status(401).json({ success: false, message: 'Invalid token' });
  }
  if (err.name === 'TokenExpiredError') {
    return res.status(401).json({ success: false, message: 'Token expired' });
  }

  const statusCode = err.statusCode || 500;
  res.status(statusCode).json({
    success: false,
    message: statusCode < 500 ? safeMsg : (process.env.NODE_ENV === 'production' ? 'Server Error' : safeMsg),
  });
});

// Start local HTTP server only when executed directly (never in Vercel serverless imports)
if (require.main === module) {
  const PORT = process.env.PORT || 5000;
  connectDB().finally(() => {
    app.listen(PORT, () => {
      console.log(`\n🎓 EduMatrix Server running on port ${PORT}`);
      console.log(`   Mode: ${process.env.NODE_ENV || 'development'}\n`);
    });
  });
}

module.exports = app;
