const mongoose = require('mongoose');

const connectionUri = process.env.MONGODB_URI;

mongoose.set('strictQuery', true);

mongoose
  .connect(connectionUri, {
    autoIndex: true,
  })
  .then(() => {
    /* eslint-disable no-console */
    console.log('Connected to MongoDB');
  })
  .catch((error) => {
    console.error('MongoDB connection error:', error.message);
    process.exit(1);
  });

module.exports = mongoose;

