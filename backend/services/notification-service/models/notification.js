import mongoose from 'mongoose';

const notificationSchema = new mongoose.Schema({
  userId: { type: String, required: true }, // Auth Service user ID
  type: { type: String, required: true }, // e.g., ISSUE_SUBMITTED, ISSUE_STATUS_CHANGED, ANNOUNCEMENT_PUBLISHED
  data: { type: mongoose.Schema.Types.Mixed }, // payload specific to type
  read: { type: Boolean, default: false },
  createdAt: { type: Date, default: Date.now },
}, { timestamps: true });

export default mongoose.model('Notification', notificationSchema);
