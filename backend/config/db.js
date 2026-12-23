const mongoose = require('mongoose');

let dbConnected = false;

async function connectDB() {
  const uri = (process.env.MONGO_URI || '').trim();
  if (!uri) {
    dbConnected = false;
    console.log('[DB] MONGO_URI not set. Running in Guest Mode (AI generation works; local browser save active).');
    return false;
  }

  try {
    await mongoose.connect(uri, { serverSelectionTimeoutMS: 5000 });
    dbConnected = true;
    console.log(`[DB] MongoDB connected: ${mongoose.connection.host}`);
    return true;
  } catch (err) {
    dbConnected = false;
    console.error('[DB] MongoDB connection failed. Falling back to Guest Mode:', err.message);
    return false;
  }
}

function isDatabaseConnected() {
  return dbConnected && mongoose.connection.readyState === 1;
}

module.exports = { connectDB, isDatabaseConnected };
