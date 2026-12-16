// seed.js - fills the database with starting data.  Run with:  npm run seed
require('dotenv').config({ quiet: true });
const mongoose = require('mongoose');
const seedData = require('./utils/seedData');

mongoose.connect(process.env.MONGO_URI)
  .then(seedData)
  .then(() => console.log('Database seeded.'))
  .catch((err) => console.error('Seeding failed:', err.message))
  .finally(() => mongoose.disconnect());
