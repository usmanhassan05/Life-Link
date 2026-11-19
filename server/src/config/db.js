const mongoose = require('mongoose');
const dns = require('dns');

// Configure reliable DNS servers for MongoDB Atlas SRV resolution on Windows
try {
  dns.setServers(['8.8.8.8', '1.1.1.1']);
} catch (e) {
  // Ignore if cannot set custom DNS
}

let mongod = null;

const connectDB = async () => {
  let uri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/lifelink_db';

  try {
    const conn = await mongoose.connect(uri, {
      serverSelectionTimeoutMS: 8000,
      autoIndex: true
    });

    console.log(`[MongoDB Connected]: ${conn.connection.host} (${conn.connection.name})`);
    return conn;
  } catch (initialError) {
    console.warn(`\n[Notice]: MongoDB Atlas connection issue: ${initialError.message}`);

    // If connection failed due to bad auth or network, check if mongodb-memory-server is installed for instant zero-install dev
    try {
      const { MongoMemoryServer } = require('mongodb-memory-server');
      console.log('[Notice]: Starting embedded In-Memory MongoDB for zero-install development...');
      mongod = await MongoMemoryServer.create();
      const inMemoryUri = mongod.getUri();

      const conn = await mongoose.connect(inMemoryUri, {
        autoIndex: true
      });

      console.log(`[In-Memory MongoDB Connected]: Ready for development at ${inMemoryUri}\n`);
      return conn;
    } catch (memError) {
      console.error('\n' + '='.repeat(70));
      console.error('⚠️  MONGODB ATLAS AUTHENTICATION NOTICE');
      console.error('='.repeat(70));
      console.error('Please verify your MongoDB Atlas database username and password in server/.env');
      console.error('='.repeat(70) + '\n');
    }
  }
};

module.exports = connectDB;
