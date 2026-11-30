import mongoose from 'mongoose';
import dotenv from 'dotenv';

dotenv.config({ path: './backend/services/user-service/.env' });

const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI, {
      dbName: 'campus_users',
    });
    console.log('MongoDB connected for User Service');
  } catch (err) {
    console.error('MongoDB connection error:', err);
    process.exit(1);
  }
};

export default connectDB;
