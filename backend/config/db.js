const mongoose = require('mongoose');

const isServerless = Boolean(process.env.VERCEL || process.env.AWS_LAMBDA_FUNCTION_NAME);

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
    cache.lastError = err.message;
    console.error(`❌ MongoDB runtime error: ${err.message}`);
  });

  mongoose.connection.on('disconnected', () => {
    cache.conn = null;
    cache.promise = null;
    console.warn('⚠️  MongoDB disconnected');
  });

  mongoose.connection.on('reconnected', () => {
    cache.lastError = null;
    cache.conn = mongoose.connection;
    console.log('✅ MongoDB reconnected');
  });
};

const getMongooseOptions = () => {
  if (isServerless) {
    return {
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
    maxPoolSize: 10,
    serverSelectionTimeoutMS: 10000,
    connectTimeoutMS: 10000,
    socketTimeoutMS: 30000,
  };
};

const connectDB = async () => {
  if (mongoose.connection.readyState === 1) {
    cache.conn = mongoose.connection;
    cache.lastError = null;
    return true;
  }

  const uri = process.env.MONGO_URI || process.env.MONGODB_URI;
  if (!uri) {
    cache.lastError = 'MONGO_URI environment variable is not set';
    console.error(`❌ MongoDB Error: ${cache.lastError}`);
    return false;
  }

  attachListeners();

  if (!cache.promise) {
    cache.promise = mongoose
      .connect(uri, getMongooseOptions())
      .then((conn) => {
        cache.conn = conn.connection;
        cache.lastError = null;
        console.log(`✅ MongoDB Connected: ${conn.connection.host} (db: ${conn.connection.name})`);
        return true;
      })
      .catch((error) => {
        cache.lastError = error.message;
        cache.conn = null;
        cache.promise = null;
        console.error(`❌ MongoDB Error: ${error.message}`);
        return false;
      });
  }

  return cache.promise;
};

connectDB.getLastDbError = () => cache.lastError;

module.exports = connectDB;
