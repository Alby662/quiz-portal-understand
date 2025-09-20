import express from 'express';
import {
  getTeacherAnalytics,
  getCandidateAnalytics
} from '../controllers/resultController.js';
import { protect, authorize } from '../middleware/auth.js';

const router = express.Router();

// Protected routes
router.use(protect);

// Role-specific analytics
router.get('/teacher', authorize('teacher', 'admin'), getTeacherAnalytics);
router.get('/candidate', authorize('candidate'), getCandidateAnalytics);

export default router;