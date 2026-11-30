import express from 'express';
import { getProfile, updateProfile, getUserById, searchUsers, getInternalStaff } from '../controllers/userController.js';
import { protect, authorize, requireInternalService } from '../middleware/authMiddleware.js';

const router = express.Router();

router.get('/internal/staff', requireInternalService, getInternalStaff);
router.use(protect); // all routes require authentication

router.get('/profile', getProfile);
router.put('/profile', updateProfile);
router.get('/search', authorize('Admin', 'Warden'), searchUsers);
router.get('/:id', authorize('Admin', 'Warden'), getUserById);

export default router;
