import mongoose from 'mongoose';
import Notification from '../models/notification.js';

// Get all notifications for logged‑in user (optionally filter by read flag)
export const getUserNotifications = async (req, res) => {
  const { read } = req.query;
  const filter = { userId: req.user.id };
  if (read !== undefined) filter.read = read === 'true';
  try {
    const notifs = await Notification.find(filter).sort({ createdAt: -1 });
    res.json(notifs);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: err.message });
  }
};

// Mark a specific notification as read
export const markNotificationRead = async (req, res) => {
  const { id } = req.params;
  if (!mongoose.isValidObjectId(id)) {
    return res.status(400).json({ message: 'Invalid notification ID' });
  }
  try {
    const notif = await Notification.findOneAndUpdate(
      { _id: id, userId: req.user.id },
      { $set: { read: true } },
      { new: true }
    );
    if (!notif) return res.status(404).json({ message: 'Notification not found' });
    res.json(notif);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: err.message });
  }
};

// Count unread notifications for the user
export const getUnreadCount = async (req, res) => {
  try {
    const count = await Notification.countDocuments({ userId: req.user.id, read: false });
    res.json({ unreadCount: count });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: err.message });
  }
};
