import mongoose from 'mongoose';
import Announcement from '../models/announcement.js';

const ensureValidObjectId = (id, res) => {
  if (!mongoose.isValidObjectId(id)) {
    res.status(400).json({ message: 'Invalid announcement ID' });
    return false;
  }
  return true;
};

// Create announcement (Warden/Admin)
export const createAnnouncement = async (req, res) => {
  const { title, description, category, targetHostel, targetBlock, expiryDate, pinned } = req.body;
  const createdBy = req.user.id;
  try {
    const ann = await Announcement.create({
      title,
      description,
      category,
      targetHostel,
      targetBlock,
      expiryDate,
      pinned: pinned ?? false,
      createdBy,
    });
    res.status(201).json(ann);
  } catch (err) {
    console.error(err);
    res.status(400).json({ message: err.message });
  }
};

export const updateAnnouncement = async (req, res) => {
  const { id } = req.params;
  if (!ensureValidObjectId(id, res)) return;
  const allowedFields = ['title', 'description', 'category', 'targetHostel', 'targetBlock', 'expiryDate', 'pinned'];
  const updates = {};
  for (const field of allowedFields) {
    if (req.body[field] !== undefined) updates[field] = req.body[field];
  }
  try {
    const ann = await Announcement.findByIdAndUpdate(id, updates, { new: true, runValidators: true });
    if (!ann) return res.status(404).json({ message: 'Announcement not found' });
    res.json(ann);
  } catch (err) {
    console.error(err);
    res.status(400).json({ message: err.message });
  }
};

export const deleteAnnouncement = async (req, res) => {
  const { id } = req.params;
  if (!ensureValidObjectId(id, res)) return;
  try {
    const ann = await Announcement.findByIdAndDelete(id);
    if (!ann) return res.status(404).json({ message: 'Announcement not found' });
    res.json({ message: 'Deleted' });
  } catch (err) {
    console.error(err);
    res.status(400).json({ message: err.message });
  }
};

export const getAllAnnouncements = async (req, res) => {
  const { hostel, block } = req.query;
  const filter = {};
  if (hostel) {
    filter.$or = [
      { targetHostel: hostel },
      { targetHostel: '' },
      { targetHostel: { $exists: false } }
    ];
  }
  if (block) filter.targetBlock = block;
  try {
    const anns = await Announcement.find(filter).sort({ pinned: -1, createdAt: -1 });
    res.json(anns);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: err.message });
  }
};

export const getAnnouncementById = async (req, res) => {
  const { id } = req.params;
  if (!ensureValidObjectId(id, res)) return;
  try {
    const ann = await Announcement.findById(id);
    if (!ann) return res.status(404).json({ message: 'Announcement not found' });
    res.json(ann);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: err.message });
  }
};

export const pinAnnouncement = async (req, res) => {
  const { id } = req.params;
  if (!ensureValidObjectId(id, res)) return;
  try {
    const ann = await Announcement.findByIdAndUpdate(id, { pinned: true }, { new: true });
    if (!ann) return res.status(404).json({ message: 'Announcement not found' });
    res.json(ann);
  } catch (err) {
    console.error(err);
    res.status(400).json({ message: err.message });
  }
};
