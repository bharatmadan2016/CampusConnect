import mongoose from 'mongoose';
import Department from '../models/department.js';

const ensureValidObjectId = (id, res) => {
  if (!mongoose.isValidObjectId(id)) {
    res.status(400).json({ message: 'Invalid department ID' });
    return false;
  }
  return true;
};

// Create a new department (Admin only)
export const createDepartment = async (req, res) => {
  const { name, description, departmentHead } = req.body;
  try {
    const dept = await Department.create({ name, description, departmentHead });
    res.status(201).json(dept);
  } catch (err) {
    console.error(err);
    res.status(400).json({ message: err.message });
  }
};

export const updateDepartment = async (req, res) => {
  const { id } = req.params;
  if (!ensureValidObjectId(id, res)) return;
  const allowedFields = ['name', 'description', 'departmentHead'];
  const updates = {};
  for (const field of allowedFields) {
    if (req.body[field] !== undefined) updates[field] = req.body[field];
  }
  try {
    const dept = await Department.findByIdAndUpdate(id, updates, { new: true, runValidators: true });
    if (!dept) return res.status(404).json({ message: 'Department not found' });
    res.json(dept);
  } catch (err) {
    console.error(err);
    res.status(400).json({ message: err.message });
  }
};

export const deleteDepartment = async (req, res) => {
  const { id } = req.params;
  if (!ensureValidObjectId(id, res)) return;
  try {
    const dept = await Department.findByIdAndDelete(id);
    if (!dept) return res.status(404).json({ message: 'Department not found' });
    res.json({ message: 'Department deleted' });
  } catch (err) {
    console.error(err);
    res.status(400).json({ message: err.message });
  }
};

export const getAllDepartments = async (req, res) => {
  try {
    const depts = await Department.find().select('-__v');
    res.json(depts);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: err.message });
  }
};

export const getDepartmentById = async (req, res) => {
  const { id } = req.params;
  if (!ensureValidObjectId(id, res)) return;
  try {
    const dept = await Department.findById(id).select('-__v');
    if (!dept) return res.status(404).json({ message: 'Department not found' });
    res.json(dept);
  } catch (err) {
    console.error(err);
    res.status(400).json({ message: err.message });
  }
};

// Assign staff members (array of user IDs) to a department
export const assignStaff = async (req, res) => {
  const { id } = req.params;
  if (!ensureValidObjectId(id, res)) return;
  const { staffIds } = req.body; // expect array of Auth Service user IDs
  if (!Array.isArray(staffIds)) {
    return res.status(400).json({ message: 'staffIds must be an array' });
  }
  try {
    const dept = await Department.findByIdAndUpdate(
      id,
      { $addToSet: { staff: { $each: staffIds } } },
      { new: true }
    ).select('-__v');
    if (!dept) return res.status(404).json({ message: 'Department not found' });
    res.json(dept);
  } catch (err) {
    console.error(err);
    res.status(400).json({ message: err.message });
  }
};

export const getDepartmentStaff = async (req, res) => {
  const { id } = req.params;
  if (!ensureValidObjectId(id, res)) return;
  try {
    const dept = await Department.findById(id);
    if (!dept) return res.status(404).json({ message: 'Department not found' });
    res.json(dept.staff || []);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: err.message });
  }
};

// Simple stats endpoint – returns number of staff and placeholder for issue count
export const getDepartmentStats = async (req, res) => {
  const { id } = req.params;
  if (!ensureValidObjectId(id, res)) return;
  try {
    const dept = await Department.findById(id);
    if (!dept) return res.status(404).json({ message: 'Department not found' });
    const staffCount = dept.staff.length;
    // Issue count would normally query Issue Service; placeholder 0 for now
    const issueCount = 0;
    res.json({ staffCount, issueCount });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: err.message });
  }
};
