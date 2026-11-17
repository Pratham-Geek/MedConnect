const mongoose = require('mongoose');

async function connectToMongoDB(uri) {
  if (!uri) {
    throw new Error('MONGODB_URI is required. Set it in your .env file.');
  }

  await mongoose.connect(uri);
  console.log('Connected to MongoDB.');
}

module.exports = connectToMongoDB;