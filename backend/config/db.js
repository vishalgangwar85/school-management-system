const mongoose = require('mongoose');

const isServerless = Boolean(process.env.VERCEL || process.env.AWS_LAMBDA_FUNCTION_NAME);
const REQUIRED_DB_NAME = 'edumatrix_school';
const DEDICATED_SCHOOL_HOST = 'school.lstdbnr.mongodb.net';

const sanitizeErrorMessage = (msg) =>
  String(msg || 'Unknown MongoDB error').replace(/mongodb(\+srv)?:\/\/[^\s'"]+/gi, '[REDACTED_URI]');

const extractHostFromUri = (uri) => {
  try {
    const clean = String(uri || '').trim();
    const atIdx = clean.indexOf('@');
    if (atIdx === -1) return '';
    const afterAt = clean.slice(atIdx + 1);
    const endIdx = afterAt.search(/[/?]/);
    return (endIdx === -1 ? afterAt : afterAt.slice(0, endIdx)).toLowerCase().trim();
  } catch {
    return '';
  }
};

const extractDbNameFromUri = (uri) => {
  try {
    const clean = String(uri || '').trim();
    const schemeEnd = clean.indexOf('://');
    if (schemeEnd === -1) return '';
    const afterScheme = clean.slice(schemeEnd + 3);
    const slashIdx = afterScheme.indexOf('/');
    if (slashIdx === -1) return '';
    const pathAndQuery = afterScheme.slice(slashIdx + 1);
    const qIdx = pathAndQuery.indexOf('?');
    return decodeURIComponent((qIdx === -1 ? pathAndQuery : pathAndQuery.slice(0, qIdx)).trim());
  } catch {
    return '';
  }
};

if (!global._edumatrixMongoose) {
  global._edumatrixMongoose = {
    conn: null,
    promise: null,
    lastError: null,
    listenersAttached: false,
  };
}

const cache = global._edumatrixMongoose;

const attachListeners = () => {
  if (cache.listenersAttached) return;
  cache.listenersAttached = true;

  mongoose.connection.on('error', (err) => {
    cache.lastError = sanitizeErrorMessage(err.message);
    console.error(`❌ MongoDB runtime error: ${cache.lastError}`);
  });

  mongoose.connection.on('disconnected', () => {
    cache.conn = null;
    cache.promise = null;
    console.warn('⚠️  MongoDB disconnected');
  });

  mongoose.connection.on('reconnected', () => {
    cache.lastError = null;
    cache.conn = mongoose.connection;
    console.log(`✅ MongoDB reconnected (db: ${mongoose.connection.name})`);
  });
};

const getMongooseOptions = () => {
  if (isServerless) {
    return {
      dbName: REQUIRED_DB_NAME,
      maxPoolSize: 5,
      minPoolSize: 0,
      maxIdleTimeMS: 20000,
      serverSelectionTimeoutMS: 5000,
      connectTimeoutMS: 10000,
      socketTimeoutMS: 30000,
      bufferCommands: false,
    };
  }
  return {
    dbName: REQUIRED_DB_NAME,
    maxPoolSize: 10,
    serverSelectionTimeoutMS: 10000,
    connectTimeoutMS: 10000,
    socketTimeoutMS: 30000,
  };
};

const connectDB = async () => {
  if (mongoose.connection.readyState === 1) {
    if (mongoose.connection.name !== REQUIRED_DB_NAME) {
      const errMsg = `Database isolation check blocked connection: active db "${mongoose.connection.name}" does not match "${REQUIRED_DB_NAME}"`;
      await mongoose.disconnect().catch(() => {});
      cache.conn = null;
      cache.promise = null;
      cache.lastError = errMsg;
      console.error(`❌ MongoDB Error: ${errMsg}`);
      return false;
    }
    cache.conn = mongoose.connection;
    cache.lastError = null;
    return true;
  }

  const rawUri = process.env.MONGO_URI || process.env.MONGODB_URI;
  const uri = typeof rawUri === 'string' ? rawUri.trim() : '';
  if (!uri) {
    cache.lastError = 'MONGO_URI environment variable is not set';
    console.error(`❌ MongoDB Error: ${cache.lastError}`);
    return false;
  }
  if (/[<>]/.test(uri)) {
    cache.lastError = 'MONGO_URI contains unreplaced placeholder brackets (< >)';
    console.error(`❌ MongoDB Error: ${cache.lastError}`);
    return false;
  }

  const targetDbName = extractDbNameFromUri(uri);
  const targetHost = extractHostFromUri(uri);
  const isDedicatedSchoolHostWithEmptyDb = !targetDbName && targetHost === DEDICATED_SCHOOL_HOST;

  if (targetDbName !== REQUIRED_DB_NAME && !isDedicatedSchoolHostWithEmptyDb) {
    cache.conn = null;
    cache.promise = null;
    cache.lastError = `Database isolation check blocked connection: target database "${targetDbName || '(unspecified)'}" must be "${REQUIRED_DB_NAME}"`;
    console.error(`❌ MongoDB Error: ${cache.lastError}`);
    return false;
  }

  attachListeners();

  if (!cache.promise) {
    cache.promise = mongoose
      .connect(uri, getMongooseOptions())
      .then(async (conn) => {
        if (conn.connection.name !== REQUIRED_DB_NAME) {
          const errMsg = `Database isolation check disconnected: connected to "${conn.connection.name}" instead of "${REQUIRED_DB_NAME}"`;
          await mongoose.disconnect().catch(() => {});
          cache.conn = null;
          cache.lastError = errMsg;
          console.error(`❌ MongoDB Error: ${errMsg}`);
          return false;
        }
        cache.conn = conn.connection;
        cache.lastError = null;
        console.log(`✅ MongoDB Connected: ${conn.connection.host} (db: ${conn.connection.name})`);
        return true;
      })
      .catch((error) => {
        cache.lastError = sanitizeErrorMessage(error.message);
        cache.conn = null;
        console.error(`❌ MongoDB Error: ${cache.lastError}`);
        return false;
      })
      .finally(() => {
        cache.promise = null;
      });
  }

  return cache.promise;
};

connectDB.REQUIRED_DB_NAME = REQUIRED_DB_NAME;
connectDB.DEDICATED_SCHOOL_HOST = DEDICATED_SCHOOL_HOST;
connectDB.extractDbNameFromUri = extractDbNameFromUri;
connectDB.extractHostFromUri = extractHostFromUri;
connectDB.sanitizeErrorMessage = sanitizeErrorMessage;
connectDB.getLastDbError = () => cache.lastError;

module.exports = connectDB;
