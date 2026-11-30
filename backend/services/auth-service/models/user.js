import mongoose from 'mongoose';

const userSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  passwordHash: { type: String, required: true },
  role: {
    type: String,
    enum: ['Student', 'Staff', 'Warden', 'Admin'],
    default: 'Student',
  },
  phoneNumber: { type: String },
  hostel: { type: String },
  block: { type: String },
  roomNumber: { type: String },
  department: { type: String },
  year: { type: Number },
}, { timestamps: true });

export default mongoose.model('User', userSchema);
