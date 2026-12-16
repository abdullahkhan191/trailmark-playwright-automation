// test-server.js - one command that gives the tests a clean application:
// a temporary MongoDB, fresh seed data and the website on http://localhost:3100
const crypto = require('crypto');
const { MongoMemoryServer } = require('mongodb-memory-server');
const mongoose = require('mongoose');

(async () => {
  const db = await MongoMemoryServer.create({ binary: { version: '7.0.24' } });
  process.env.MONGO_URI = db.getUri('trailmark_test');
  process.env.PORT = process.env.PORT || '3100';
  process.env.TEST_MODE = 'true';
  // New random secrets on every start, so none are stored in the repository.
  process.env.SESSION_SECRET = process.env.SESSION_SECRET || crypto.randomBytes(32).toString('hex');
  process.env.JWT_SECRET = process.env.JWT_SECRET || crypto.randomBytes(32).toString('hex');

  await mongoose.connect(process.env.MONGO_URI);
  await require('./utils/seedData')();
  require('./server');   // server.js re-uses the open connection
})().catch((err) => {
  console.error('Could not start the test server:', err);
  process.exit(1);
});
