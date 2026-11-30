import mongoose from 'mongoose';
import dotenv from 'dotenv';

dotenv.config({ path: './backend/services/issue-service/.env' });

const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI, {
      dbName: 'campus_issues',
    });
    console.log('MongoDB connected for Issue Service');
  } catch (err) {
    console.error('MongoDB connection error:', err);
    process.exit(1);
  }
};

export default connectDB;
