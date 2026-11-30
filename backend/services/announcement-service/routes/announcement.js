import express from 'express';
import { protect, authorize } from '../middleware/authMiddleware.js';
import {
  createAnnouncement,
  updateAnnouncement,
  deleteAnnouncement,
  getAllAnnouncements,
  getAnnouncementById,
  pinAnnouncement,
} from '../controllers/announcementController.js';

const router = express.Router();

router.use(protect);

// Only Warden or Admin can create, update, delete, pin
router.post('/', authorize('Warden', 'Admin'), createAnnouncement);
router.put('/:id', authorize('Warden', 'Admin'), updateAnnouncement);
router.delete('/:id', authorize('Warden', 'Admin'), deleteAnnouncement);
router.patch('/:id/pin', authorize('Warden', 'Admin'), pinAnnouncement);

// All authenticated users can view announcements (filtered by target)
router.get('/', getAllAnnouncements);
router.get('/:id', getAnnouncementById);

export default router;
