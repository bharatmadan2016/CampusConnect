import express from 'express';
import { protect, authorize } from '../middleware/authMiddleware.js';
import { createIssue, getIssueById, getMyIssues, updateIssueStatus, getAllIssues } from '../controllers/issueController.js';

const router = express.Router();

router.use(protect);

// Student creates a new issue
router.post('/', authorize('Student', 'Admin'), createIssue);

// Student fetches own issues (with optional filters)
router.get('/my', authorize('Student'), getMyIssues);

// Staff/Warden/Admin fetch all issues (optional filters)
router.get('/', authorize('Staff', 'Warden', 'Admin'), getAllIssues);

// Get a single issue (authorized based on role)
router.get('/:id', getIssueById);

// Update status (staff/warden/admin)
router.patch('/:id/status', updateIssueStatus);

export default router;
