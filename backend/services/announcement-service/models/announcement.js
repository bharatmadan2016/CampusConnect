import mongoose from 'mongoose';

const announcementSchema = new mongoose.Schema({
  title: { type: String, required: true },
  description: { type: String },
  category: { type: String },
  targetHostel: { type: String },
  targetBlock: { type: String },
  createdBy: { type: String, required: true }, // Auth Service user ID
  expiryDate: { type: Date },
  pinned: { type: Boolean, default: false },
}, { timestamps: true });

export default mongoose.model('Announcement', announcementSchema);
