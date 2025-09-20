import express from 'express';
import {
  getTests,
  getTest,
  createTest,
  updateTest,
  deleteTest,
  assignCandidates,
  unassignCandidates,
  getTestStats,
  getAvailableTests,
  startTest
} from '../controllers/testController.js';
import {
  getTestResults
} from '../controllers/resultController.js';
import { protect, authorize } from '../middleware/auth.js';
import { body } from 'express-validator';
import { validate } from '../middleware/validation.js';

const router = express.Router();

// Validation rules
const testValidation = [
  body('title')
    .trim()
    .isLength({ min: 3, max: 100 })
    .withMessage('Test title must be between 3 and 100 characters'),
  body('description')
    .trim()
    .isLength({ min: 10, max: 500 })
    .withMessage('Description must be between 10 and 500 characters'),
  body('subject')
    .trim()
    .notEmpty()
    .withMessage('Subject is required'),
  body('duration')
    .isInt({ min: 1, max: 600 })
    .withMessage('Duration must be between 1 and 600 minutes'),
  body('passingMarks')
    .isFloat({ min: 0 })
    .withMessage('Passing marks must be a positive number'),
  body('schedule.startDate')
    .isISO8601()
    .withMessage('Start date must be a valid date'),
  body('schedule.endDate')
    .isISO8601()
    .withMessage('End date must be a valid date')
    .custom((endDate, { req }) => {
      if (new Date(endDate) <= new Date(req.body.schedule.startDate)) {
        throw new Error('End date must be after start date');
      }
      return true;
    })
];

const assignCandidatesValidation = [
  body('candidateIds')
    .isArray({ min: 1 })
    .withMessage('At least one candidate ID is required'),
  body('candidateIds.*')
    .isMongoId()
    .withMessage('Invalid candidate ID'),
  body('maxAttempts')
    .optional()
    .isInt({ min: 1, max: 10 })
    .withMessage('Max attempts must be between 1 and 10')
];

// Protected routes
router.use(protect);

// Public routes for candidates (after auth middleware)
router.get('/available', authorize('candidate'), getAvailableTests);

// General routes
router
  .route('/')
  .get(getTests)
  .post(authorize('teacher', 'admin'), testValidation, validate, createTest);

// Specific test routes
router
  .route('/:id')
  .get(getTest)
  .put(authorize('teacher', 'admin'), testValidation, validate, updateTest)
  .delete(authorize('teacher', 'admin'), deleteTest);

// Test management routes
router.post('/:id/assign', authorize('teacher', 'admin'), assignCandidatesValidation, validate, assignCandidates);
router.delete('/:id/assign', authorize('teacher', 'admin'), unassignCandidates);
router.get('/:id/stats', authorize('teacher', 'admin'), getTestStats);
router.get('/:testId/results', authorize('teacher', 'admin'), getTestResults);

// Test taking routes (candidates only)
router.post('/:id/start', authorize('candidate'), startTest);

export default router;