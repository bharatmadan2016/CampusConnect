import express from 'express';
import { protect } from '../middleware/authMiddleware.js';
import {
  getUserNotifications,
  markNotificationRead,
  getUnreadCount,
} from '../controllers/notificationController.js';

const router = express.Router();
router.use(protect);

router.get('/', getUserNotifications); // list all for logged user
router.patch('/:id/read', markNotificationRead);
router.get('/unread/count', getUnreadCount);

export default router;
