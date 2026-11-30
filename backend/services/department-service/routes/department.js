import express from 'express';
import { protect, authorize } from '../middleware/authMiddleware.js';
import {
  createDepartment,
  updateDepartment,
  deleteDepartment,
  getAllDepartments,
  getDepartmentById,
  assignStaff,
  getDepartmentStaff,
  getDepartmentStats,
} from '../controllers/departmentController.js';

const router = express.Router();

router.use(protect);

// Admin only routes
router.post('/', authorize('Admin'), createDepartment);
router.put('/:id', authorize('Admin'), updateDepartment);
router.delete('/:id', authorize('Admin'), deleteDepartment);
router.post('/:id/assign-staff', authorize('Admin'), assignStaff);
router.get('/:id/staff', authorize('Admin'), getDepartmentStaff);
router.get('/:id/stats', authorize('Admin'), getDepartmentStats);

// Public (authenticated) routes
router.get('/', getAllDepartments);
router.get('/:id', getDepartmentById);

export default router;
