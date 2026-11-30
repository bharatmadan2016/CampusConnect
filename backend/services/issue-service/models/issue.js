import mongoose from 'mongoose';

const statusHistorySchema = new mongoose.Schema({
  previousStatus: { type: String, required: true },
  newStatus: { type: String, required: true },
  updatedBy: { type: String, required: true }, // user ID (Auth Service)
  timestamp: { type: Date, default: Date.now },
  remarks: { type: String },
});

const issueSchema = new mongoose.Schema({
  title: { type: String, required: true },
  description: { type: String, required: true },
  category: { type: String, required: true },
  subcategory: { type: String },
  priority: { type: String, enum: ['Low', 'Medium', 'High', 'Critical'], default: 'Medium' },
  images: [{ type: String }], // URLs or Cloudinary IDs (optional)
  hostel: { type: String, required: true },
  block: { type: String },
  roomNumber: { type: String },
  studentId: { type: String, required: true }, // Auth Service user ID
  departmentId: { type: String }, // Department Service ID (assigned automatically)
  assignedStaffId: { type: String },
  status: { type: String, enum: ['Submitted','Assigned','In Progress','On Hold','Resolved','Closed','Reopened','Rejected'], default: 'Submitted' },
  statusHistory: [statusHistorySchema],
}, { timestamps: true });

export default mongoose.model('Issue', issueSchema);
