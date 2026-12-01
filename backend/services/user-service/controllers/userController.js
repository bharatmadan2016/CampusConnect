import mongoose from 'mongoose';
import UserProfile from '../models/user.js';

const escapeRegExp = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

// Get own profile (based on JWT user id)
export const getProfile = async (req, res) => {
  try {
    const user = await UserProfile.findOneAndUpdate(
      { email: req.user.email },
      {
        $setOnInsert: {
          name: req.user.name,
          email: req.user.email,
          role: req.user.role,
          phoneNumber: req.user.phoneNumber,
          hostel: req.user.hostel,
          block: req.user.block,
          roomNumber: req.user.roomNumber,
          department: req.user.department,
          year: req.user.year,
        },
        $set: { authUserId: req.user.id },
      },
      { new: true, upsert: true, runValidators: true, setDefaultsOnInsert: true }
    ).select('-__v');
    res.json(user);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
};

export const getInternalStaff = async (req, res) => {
  const { department, hostel } = req.query;
  if (typeof department !== 'string' || !department.trim()) {
    return res.status(400).json({ message: 'department is required' });
  }

  const filter = {
    role: 'Staff',
    department: department.trim(),
    authUserId: { $exists: true, $ne: '' }
  };
  if (typeof hostel === 'string' && hostel.trim()) {
    filter.$or = [
      { hostel: hostel.trim() },
      { hostel: '' },
      { hostel: { $exists: false } }
    ];
  }

  try {
    const staff = await UserProfile.find(filter)
      .select('authUserId department hostel')
      .sort({ createdAt: 1, _id: 1 })
      .lean();
    res.json(staff.map((user) => ({
      id: user.authUserId,
      department: user.department,
      hostel: user.hostel || ''
    })));
  } catch (err) {
    console.error('Internal staff lookup failed:', err);
    res.status(500).json({ message: 'Unable to load departmental staff' });
  }
};

// Update own profile
export const updateProfile = async (req, res) => {
  const allowedFields = ['name', 'phoneNumber', 'profilePictureUrl', 'hostel', 'block', 'roomNumber', 'department', 'year'];
  const disallowedFields = Object.keys(req.body).filter((field) => !allowedFields.includes(field));
  if (disallowedFields.length > 0) {
    return res.status(400).json({ message: `Profile fields cannot be updated: ${disallowedFields.join(', ')}` });
  }
  const updates = req.body;
  try {
    const user = await UserProfile.findOneAndUpdate(
      { email: req.user.email },
      { $set: updates },
      { new: true, runValidators: true }
    ).select('-__v');
    if (!user) return res.status(404).json({ message: 'Profile not found' });
    res.json(user);
  } catch (err) {
    console.error(err);
    res.status(400).json({ message: err.message });
  }
};

// Get any user by ID (admin or warden allowed)
export const getUserById = async (req, res) => {
  const { id } = req.params;
  if (!mongoose.isValidObjectId(id)) {
    return res.status(400).json({ message: 'Invalid user ID' });
  }
  try {
    const user = await UserProfile.findById(id).select('-__v');
    if (!user) return res.status(404).json({ message: 'User not found' });
    res.json(user);
  } catch (err) {
    console.error(err);
    res.status(400).json({ message: err.message });
  }
};

// Search users by name/email/role
export const searchUsers = async (req, res) => {
  const { q, role, hostel, block } = req.query;
  const filter = {};
  if (typeof q === 'string' && q.trim()) {
    const safeRegex = new RegExp(escapeRegExp(q.trim()), 'i');
    filter.$or = [{ name: safeRegex }, { email: safeRegex }];
  }
  if (role) filter.role = role;
  if (hostel) filter.hostel = hostel;
  if (block) filter.block = block;
  try {
    const users = await UserProfile.find(filter).select('-__v');
    res.json(users);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: err.message });
  }
};
