import Issue from '../models/issue.js';
import mongoose from 'mongoose';
import { Queue } from 'bullmq';
import dotenv from 'dotenv';

dotenv.config();

const redisUrl = process.env.REDIS_URL || 'redis://redis:6379';
const parsedRedisUrl = new URL(redisUrl);
if (!['redis:', 'rediss:'].includes(parsedRedisUrl.protocol)) {
  throw new Error('REDIS_URL must use the redis:// or rediss:// protocol');
}
const redisConnection = {
  host: parsedRedisUrl.hostname,
  port: Number(parsedRedisUrl.port) || 6379,
  ...(parsedRedisUrl.username && { username: decodeURIComponent(parsedRedisUrl.username) }),
  ...(parsedRedisUrl.password && { password: decodeURIComponent(parsedRedisUrl.password) }),
  ...(parsedRedisUrl.protocol === 'rediss:' && { tls: {} }),
};

// Simple BullMQ queue
const notificationQueue = new Queue('notifications', { connection: redisConnection });

// Category -> Department name mapping (simplified)
const categoryToDept = {
  Mess: 'Mess Management',
  Laundry: 'Laundry Management',
  Washroom: 'Housekeeping',
  Electricity: 'Electrical Maintenance',
  Plumbing: 'Plumbing',
  Housekeeping: 'Housekeeping',
  'Wi-Fi': 'Internet Support',
  Maintenance: 'General Maintenance',
  Security: 'Security',
  Other: 'General Maintenance',
};

const getDepartmentStaff = async (department, hostel) => {
  const internalSecret = process.env.INTERNAL_SERVICE_SECRET;
  if (!internalSecret) {
    throw new Error('INTERNAL_SERVICE_SECRET is not configured');
  }

  const configuredUrl = process.env.USER_SERVICE_URL || 'user-service:5002';
  const userServiceUrl = /^https?:\/\//i.test(configuredUrl)
    ? configuredUrl
    : `http://${configuredUrl}`;
  const endpoint = new URL('/users/internal/staff', userServiceUrl);
  endpoint.searchParams.set('department', department);
  endpoint.searchParams.set('hostel', hostel);

  const response = await fetch(endpoint, {
    headers: { 'x-internal-service-secret': internalSecret },
    signal: AbortSignal.timeout(5000)
  });
  if (!response.ok) {
    throw new Error(`Departmental staff lookup failed with status ${response.status}`);
  }

  const staff = await response.json();
  if (!Array.isArray(staff)) {
    throw new Error('Departmental staff lookup returned an invalid response');
  }

  return staff.filter((user) => (
    typeof user.id === 'string'
    && user.department === department
    && (!user.hostel || user.hostel === hostel)
  ));
};

const chooseLeastLoadedStaff = async (staff) => {
  if (staff.length === 0) return null;

  const staffIds = staff.map((user) => user.id);
  const workload = await Issue.aggregate([
    {
      $match: {
        assignedStaffId: { $in: staffIds },
        status: { $nin: ['Resolved', 'Closed', 'Rejected'] }
      }
    },
    { $group: { _id: '$assignedStaffId', count: { $sum: 1 } } }
  ]);
  const workloadByStaff = new Map(workload.map((entry) => [entry._id, entry.count]));

  return staff.slice().sort((left, right) => (
    (workloadByStaff.get(left.id) || 0) - (workloadByStaff.get(right.id) || 0)
    || left.id.localeCompare(right.id)
  ))[0];
};

const canAccessIssue = (user, issue) => {
  if (user.role === 'Admin') return true;
  if (user.role === 'Student') return issue.studentId === user.id;
  if (user.role === 'Warden') return Boolean(user.hostel) && issue.hostel === user.hostel;
  if (user.role === 'Staff') {
    return issue.departmentId === user.department
      && (!issue.assignedStaffId || issue.assignedStaffId === user.id);
  }
  return false;
};

// Helper to push notification jobs
const pushNotification = async (type, payload) => {
  try {
    await notificationQueue.add(type, { type, payload });
  } catch (err) {
    console.error('Failed to enqueue notification', err);
  }
};

// Create a new issue (student only)
export const createIssue = async (req, res) => {
  const {
    title,
    description,
    category,
    subcategory,
    priority,
    images,
    hostel,
    block,
    roomNumber,
  } = req.body;

  // Basic validation
  if (!title || !description || !category || !hostel) {
    return res.status(400).json({ message: 'Missing required fields' });
  }

  const studentId = req.user.id;

  // Auto-assign department based on category
  const departmentName = categoryToDept[category] || 'General Maintenance';
  const departmentId = departmentName;

  let assignedStaff;
  try {
    const staff = await getDepartmentStaff(departmentName, hostel);
    assignedStaff = await chooseLeastLoadedStaff(staff);
  } catch (err) {
    console.error('Unable to route issue to departmental staff:', err.message);
    return res.status(503).json({ message: 'Issue routing is temporarily unavailable; please try again' });
  }

  try {
    const initialStatus = assignedStaff ? 'Assigned' : 'Submitted';
    const issue = await Issue.create({
      title,
      description,
      category,
      subcategory,
      priority: priority || 'Medium',
      images: images || [],
      hostel,
      block,
      roomNumber,
      studentId,
      departmentId,
      assignedStaffId: assignedStaff?.id,
      status: initialStatus,
      statusHistory: [
        {
          previousStatus: 'None',
          newStatus: initialStatus,
          updatedBy: studentId || 'Student',
          remarks: assignedStaff
            ? 'Complaint lodged and assigned to departmental staff'
            : 'Complaint lodged; awaiting departmental staff assignment',
          timestamp: new Date(),
        },
      ],
    });

    // Enqueue notification for submission
    await pushNotification('ISSUE_SUBMITTED', {
      issueId: issue._id.toString(),
      studentId,
      assignedStaffId: assignedStaff?.id
    });

    res.status(201).json(issue);
  } catch (err) {
    console.error('Error creating issue:', err);
    res.status(500).json({ message: err.message });
  }
};

// Get a single issue
export const getIssueById = async (req, res) => {
  const { id } = req.params;
  if (!mongoose.isValidObjectId(id)) {
    console.warn(`[issue-details] invalid MongoDB _id: ${id}; requester=${req.user?.id || 'unknown'} role=${req.user?.role || 'unknown'}`);
    return res.status(400).json({ message: 'Invalid complaint ID' });
  }

  try {
    const issue = await Issue.findById(id);
    if (!issue) {
      console.warn(`[issue-details] complaint not found: _id=${id}; requester=${req.user?.id || 'unknown'} role=${req.user?.role || 'unknown'}`);
      return res.status(404).json({ message: 'Issue not found' });
    }

    if (!canAccessIssue(req.user, issue)) {
      console.warn(
        `[issue-details] access denied: _id=${id}; requester=${req.user?.id || 'unknown'} `
        + `role=${req.user?.role || 'unknown'} studentId=${issue.studentId} `
        + `assignedStaffId=${issue.assignedStaffId || 'unassigned'} hostel=${issue.hostel} `
        + `departmentId=${issue.departmentId || 'unassigned'}`
      );
      return res.status(403).json({ message: 'Forbidden: You cannot view this complaint' });
    }

    res.json(issue);
  } catch (err) {
    console.error(`[issue-details] database failure for _id=${id}:`, err);
    res.status(500).json({ message: err.message });
  }
};

// Get issues created by logged-in student
export const getMyIssues = async (req, res) => {
  const { status, priority, category, page = 1, limit = 10 } = req.query;
  const studentId = req.user.id;

  const filter = { studentId };
  if (status) filter.status = status;
  if (priority) filter.priority = priority;
  if (category) filter.category = category;

  try {
    const issues = await Issue.find(filter)
      .skip((page - 1) * limit)
      .limit(Number(limit))
      .sort({ createdAt: -1 });
    const total = await Issue.countDocuments(filter);
    res.json({ total, page: Number(page), limit: Number(limit), issues });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: err.message });
  }
};

// Get all issues (admin/warden/staff)
export const getAllIssues = async (req, res) => {
  const { status, priority, category, department, page = 1, limit = 50 } = req.query;
  const filter = {};
  if (status) filter.status = status;
  if (priority) filter.priority = priority;
  if (category) filter.category = category;
  if (department) filter.departmentId = department;

  const user = req.user;

  if (user.role === 'Staff') {
    if (!user.department) {
      return res.status(403).json({ message: 'Staff account must have an assigned department' });
    }
    filter.departmentId = user.department;
    filter.$or = [
      { assignedStaffId: user.id },
      { assignedStaffId: null },
      { assignedStaffId: { $exists: false } }
    ];
  } else if (user.role === 'Warden') {
    if (!user.hostel) {
      return res.status(403).json({ message: 'Warden account must have an assigned hostel' });
    }
    filter.hostel = user.hostel;
  }

  try {
    const issues = await Issue.find(filter)
      .skip((page - 1) * limit)
      .limit(Number(limit))
      .sort({ createdAt: -1 });
    const total = await Issue.countDocuments(filter);
    res.json({ total, page: Number(page), limit: Number(limit), issues });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: err.message });
  }
};

// Update issue status
export const updateIssueStatus = async (req, res) => {
  const { id } = req.params;
  const { newStatus, remarks } = req.body;

  if (!mongoose.isValidObjectId(id)) {
    return res.status(400).json({ message: 'Invalid complaint ID' });
  }
  if (!newStatus) return res.status(400).json({ message: 'newStatus is required' });
  if (!Issue.schema.path('status').enumValues.includes(newStatus)) {
    return res.status(400).json({ message: 'Invalid complaint status' });
  }

  try {
    const issue = await Issue.findById(id);
    if (!issue) return res.status(404).json({ message: 'Issue not found' });

    const user = req.user;

    if (!canAccessIssue(user, issue)) {
      return res.status(403).json({ message: 'Forbidden: You cannot update this complaint' });
    }

    const allowedTransitions = {
      Student: {
        Resolved: ['Closed', 'Reopened'],
        Closed: ['Reopened'],
      },
      Staff: {
        Submitted: ['In Progress', 'Resolved'],
        Assigned: ['In Progress', 'Resolved'],
        'In Progress': ['On Hold', 'Resolved'],
        'On Hold': ['In Progress', 'Resolved'],
        Reopened: ['In Progress', 'Resolved'],
      },
      Warden: {
        Submitted: ['Rejected'],
        Assigned: ['Rejected'],
        Reopened: ['Rejected'],
      },
      Admin: {
        Submitted: ['Assigned', 'In Progress', 'Rejected'],
        Assigned: ['In Progress', 'On Hold', 'Rejected'],
        'In Progress': ['On Hold', 'Resolved', 'Rejected'],
        'On Hold': ['In Progress', 'Resolved', 'Rejected'],
        Resolved: ['Closed', 'Reopened'],
        Closed: ['Reopened'],
        Reopened: ['Assigned', 'In Progress', 'Rejected'],
        Rejected: ['Reopened'],
      },
    };

    if (!allowedTransitions[user.role]?.[issue.status]?.includes(newStatus)) {
      return res.status(409).json({ message: 'Invalid complaint status transition' });
    }

    const historyEntry = {
      previousStatus: issue.status,
      newStatus,
      updatedBy: user.id || 'User',
      remarks: remarks || `Status changed to ${newStatus}`,
      timestamp: new Date(),
    };

    let updatedIssue;
    if (user.role === 'Staff') {
      updatedIssue = await Issue.findOneAndUpdate(
        {
          _id: id,
          departmentId: user.department,
          status: issue.status,
          $or: [
            { assignedStaffId: user.id },
            { assignedStaffId: null },
            { assignedStaffId: { $exists: false } }
          ]
        },
        {
          $set: { status: newStatus, assignedStaffId: user.id },
          $push: { statusHistory: historyEntry }
        },
        { new: true, runValidators: true }
      );
      if (!updatedIssue) {
        return res.status(409).json({ message: 'Complaint was updated or assigned by another staff member' });
      }
    } else {
      issue.statusHistory.push(historyEntry);
      issue.status = newStatus;
      updatedIssue = await issue.save();
    }

    // Enqueue status change notification
    await pushNotification('ISSUE_STATUS_CHANGED', {
      issueId: updatedIssue._id.toString(),
      studentId: updatedIssue.studentId,
      newStatus,
    });

    res.json(updatedIssue);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: err.message });
  }
};
