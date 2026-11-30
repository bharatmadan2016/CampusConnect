import mongoose from 'mongoose';

const userProfileSchema = new mongoose.Schema({
  authUserId: { type: String },
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  phoneNumber: { type: String },
  profilePictureUrl: { type: String },
  role: {
    type: String,
    enum: ['Student', 'Staff', 'Warden', 'Admin'],
    required: true,
  },
  hostel: { type: String },
  block: { type: String },
  roomNumber: { type: String },
  department: { type: String },
  year: { type: Number },
}, { timestamps: true });

userProfileSchema.index({ authUserId: 1 }, { unique: true, sparse: true });

export default mongoose.model('UserProfile', userProfileSchema);
