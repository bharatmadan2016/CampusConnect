import Announcement from '../models/announcement.js';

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
  try {
    const ann = await Announcement.findByIdAndUpdate(id, req.body, { new: true, runValidators: true });
    if (!ann) return res.status(404).json({ message: 'Announcement not found' });
    res.json(ann);
  } catch (err) {
    console.error(err);
    res.status(400).json({ message: err.message });
  }
};

export const deleteAnnouncement = async (req, res) => {
  const { id } = req.params;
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
  if (hostel) filter.targetHostel = hostel;
  if (block) filter.targetBlock = block;
  try {
    const anns = await Announcement.find(filter).sort({ createdAt: -1 });
    res.json(anns);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: err.message });
  }
};

export const getAnnouncementById = async (req, res) => {
  const { id } = req.params;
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
  try {
    const ann = await Announcement.findByIdAndUpdate(id, { pinned: true }, { new: true });
    if (!ann) return res.status(404).json({ message: 'Announcement not found' });
    res.json(ann);
  } catch (err) {
    console.error(err);
    res.status(400).json({ message: err.message });
  }
};
