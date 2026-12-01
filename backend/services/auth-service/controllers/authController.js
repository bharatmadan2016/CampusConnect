import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import User from '../models/user.js';
import dotenv from 'dotenv';

dotenv.config();

const MIN_PASSWORD_LENGTH = 8;
const isValidEmail = (email) => (
  typeof email === 'string' && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())
);

const syncUserProfile = async (user) => {
  const configuredUrl = process.env.USER_SERVICE_URL || 'user-service:5002';
  const userServiceUrl = /^https?:\/\//i.test(configuredUrl)
    ? configuredUrl
    : `http://${configuredUrl}`;
  const response = await fetch(`${userServiceUrl.replace(/\/$/, '')}/users/profile`, {
    headers: {
      Authorization: `Bearer ${signToken(user)}`
    },
    signal: AbortSignal.timeout(5000)
  });
  if (!response.ok) {
    throw new Error(`User profile synchronization failed with status ${response.status}`);
  }
};

const signToken = (user) => {
  return jwt.sign(
    {
      id: user._id.toString(),
      email: user.email,
      name: user.name,
      role: user.role,
      phoneNumber: user.phoneNumber || '',
      department: user.department || '',
      hostel: user.hostel || '',
      block: user.block || '',
      roomNumber: user.roomNumber || '',
      year: user.year || 1
    },
    process.env.JWT_SECRET || 'your_jwt_secret',
    { expiresIn: process.env.JWT_EXPIRES_IN || '1d' }
  );
};

// 1. Student self-registration (Students cannot make themselves Admin, Staff, or Warden)
export const registerStudent = async (req, res) => {
  try {
    const {
      name,
      email,
      password,
      phoneNumber,
      hostel,
      block,
      roomNumber,
      department,
      year
    } = req.body;

    if (typeof name !== 'string' || !name.trim() || !email || !password) {
      return res.status(400).json({ message: 'Name, email, and password are required' });
    }
    if (!isValidEmail(email)) {
      return res.status(400).json({ message: 'Please provide a valid email address' });
    }
    if (typeof password !== 'string' || password.length < MIN_PASSWORD_LENGTH) {
      return res.status(400).json({ message: `Password must be at least ${MIN_PASSWORD_LENGTH} characters` });
    }

    const existing = await User.findOne({ email: email.toLowerCase().trim() });
    if (existing) {
      return res.status(409).json({ message: 'User with this email already exists' });
    }

    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash(password, salt);

    const newUser = await User.create({
      name: name.trim(),
      email: email.toLowerCase().trim(),
      passwordHash,
      role: 'Student', // Enforce Student role
      phoneNumber: phoneNumber || '',
      hostel: hostel || '',
      block: block || '',
      roomNumber: roomNumber || '',
      department: department || '',
      year: year ? Number(year) : 1
    });

    const token = signToken(newUser);
    return res.status(201).json({
      token,
      user: {
        id: newUser._id.toString(),
        name: newUser.name,
        email: newUser.email,
        role: newUser.role,
        hostel: newUser.hostel,
        block: newUser.block,
        roomNumber: newUser.roomNumber,
        department: newUser.department,
        year: newUser.year
      }
    });
  } catch (err) {
    console.error('Registration error:', err);
    if (err.code === 11000) {
      return res.status(409).json({ message: 'User with this email already exists' });
    }
    return res.status(500).json({ message: err.message || 'Error registering user' });
  }
};

// 2. Staff/Warden/Admin registration (Admin only endpoint)
export const registerStaff = async (req, res) => {
  try {
    const {
      name,
      email,
      password,
      role,
      department,
      phoneNumber,
      hostel
    } = req.body;

    if (typeof name !== 'string' || !name.trim() || !email || !password || !role) {
      return res.status(400).json({ message: 'Name, email, password, and role are required' });
    }
    if (!isValidEmail(email)) {
      return res.status(400).json({ message: 'Please provide a valid email address' });
    }
    if (typeof password !== 'string' || password.length < MIN_PASSWORD_LENGTH) {
      return res.status(400).json({ message: `Password must be at least ${MIN_PASSWORD_LENGTH} characters` });
    }

    if (!['Staff', 'Warden', 'Admin'].includes(role)) {
      return res.status(400).json({ message: 'Invalid role assignment' });
    }
    if (role === 'Staff' && (typeof department !== 'string' || !department.trim())) {
      return res.status(400).json({ message: 'A department is required for Staff accounts' });
    }
    if (role === 'Warden' && (typeof hostel !== 'string' || !hostel.trim())) {
      return res.status(400).json({ message: 'A hostel is required for Warden accounts' });
    }

    const existing = await User.findOne({ email: email.toLowerCase().trim() });
    if (existing) {
      return res.status(409).json({ message: 'Account with this email already exists' });
    }

    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash(password, salt);

    const newStaff = await User.create({
      name: name.trim(),
      email: email.toLowerCase().trim(),
      passwordHash,
      role,
      department: typeof department === 'string' ? department.trim() : '',
      phoneNumber: phoneNumber || '',
      hostel: typeof hostel === 'string' ? hostel.trim() : ''
    });

    try {
      await syncUserProfile(newStaff);
    } catch (syncError) {
      await User.deleteOne({ _id: newStaff._id });
      console.error('Staff profile synchronization failed:', syncError.message);
      return res.status(502).json({ message: 'Account creation failed because its profile could not be saved' });
    }

    return res.status(201).json({
      message: `${role} account created successfully`,
      user: {
        id: newStaff._id.toString(),
        _id: newStaff._id.toString(),
        name: newStaff.name,
        email: newStaff.email,
        role: newStaff.role,
        department: newStaff.department,
        phoneNumber: newStaff.phoneNumber,
        hostel: newStaff.hostel
      }
    });
  } catch (err) {
    console.error('Staff creation error:', err);
    if (err.code === 11000) {
      return res.status(409).json({ message: 'Account with this email already exists' });
    }
    return res.status(500).json({ message: err.message || 'Error creating staff' });
  }
};

// 3. Login with password verification and JWT issuance
export const login = async (req, res) => {
  try {
    const { email, password } = req.body;
    if (typeof email !== 'string' || !email.trim() || typeof password !== 'string' || !password) {
      return res.status(400).json({ message: 'Please provide both email and password' });
    }
    if (!isValidEmail(email)) {
      return res.status(400).json({ message: 'Please provide a valid email address' });
    }

    const user = await User.findOne({ email: email.toLowerCase().trim() });
    if (!user) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }

    const isMatch = await bcrypt.compare(password, user.passwordHash);
    if (!isMatch) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }

    const token = signToken(user);
    return res.json({
      token,
      user: {
        id: user._id.toString(),
        name: user.name,
        email: user.email,
        role: user.role,
        hostel: user.hostel,
        block: user.block,
        roomNumber: user.roomNumber,
        department: user.department,
        year: user.year
      }
    });
  } catch (err) {
    console.error('Login error:', err);
    return res.status(500).json({ message: 'Server error during login' });
  }
};

// 4. Logout (client-side discard + acknowledgment)
export const logout = async (req, res) => {
  return res.json({ message: 'Logged out successfully' });
};
