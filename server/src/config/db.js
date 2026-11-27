import mongoose from 'mongoose';

export const connectDB = async (uri) => {
  const mongoURI = uri || process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/asr_fingame';
  try {
    const conn = await mongoose.connect(mongoURI);
    return conn;
  } catch (error) {
    console.error('MongoDB connection error:', error.message);
    throw error;
  }
};

export const disconnectDB = async () => {
  try {
    await mongoose.connection.close();
  } catch (error) {
    console.error('Error closing MongoDB connection:', error.message);
  }
};
