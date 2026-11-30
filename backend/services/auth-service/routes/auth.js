import express from 'express';
import { registerStudent, registerStaff, login, logout } from '../controllers/authController.js';
import { protect, authorize } from '../middleware/authMiddleware.js';

const router = express.Router();

// Public routes
router.post('/register/student', registerStudent);
router.post('/login', login);
router.post('/logout', logout); // could just be client side token discard

// Staff registration – admin only
router.post('/register/staff', protect, authorize('Admin'), registerStaff);

export default router;
