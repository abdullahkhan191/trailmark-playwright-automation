// config/db.js - connects the app to MongoDB using Mongoose (Lecture 13 and 14, Lab 12).
// The connection string comes from the .env file (process.env.MONGO_URI).

const mongoose = require('mongoose');

async function connectDB() {
  // mongoose.connect returns a Promise, so we can use await (Lecture 10).
  await mongoose.connect(process.env.MONGO_URI);
  console.log('Connected to MongoDB:', mongoose.connection.name);
}

module.exports = connectDB;
