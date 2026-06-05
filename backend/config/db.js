const mongoose = require('mongoose');

let memoryServer = null;

const resolveMongoUri = async () => {
  if (process.env.MONGO_URI) {
    return {
      uri: process.env.MONGO_URI,
      source: 'configured',
    };
  }

  if ((process.env.NODE_ENV || 'development') !== 'development') {
    throw new Error('MONGO_URI is not configured');
  }

  const { MongoMemoryServer } = require('mongodb-memory-server');
  memoryServer = await MongoMemoryServer.create({
    instance: {
      dbName: process.env.MONGO_DB_NAME || 'careersync',
    },
  });

  return {
    uri: memoryServer.getUri(),
    source: 'memory',
  };
};

const connectDB = async () => {
  try {
    const { uri, source } = await resolveMongoUri();
    const conn = await mongoose.connect(uri);
    const host = conn.connection.host || 'localhost';
    console.log(`MongoDB Connected: ${host}${source === 'memory' ? ' (in-memory dev database)' : ''}`);
    return { connection: conn.connection, source };
  } catch (error) {
    console.error(`MongoDB connection error: ${error.message}`);
    process.exit(1);
  }
};

const stopMemoryServer = async () => {
  if (memoryServer) {
    await memoryServer.stop();
    memoryServer = null;
  }
};

module.exports = connectDB;
module.exports.stopMemoryServer = stopMemoryServer;
