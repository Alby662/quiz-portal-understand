import express from 'express';
import {
  submitAnswer,
  submitTest,
  getResult,
  getMyCandidateResults,
  reviewResult,
  addProctoringViolation
} from '../controllers/resultController.js';
import { protect, authorize } from '../middleware/auth.js';
import { body } from 'express-validator';
import { validate } from '../middleware/validation.js';

const router = express.Router();

// Validation rules
const submitAnswerValidation = [
  body('questionId')
    .isMongoId()
    .withMessage('Invalid question ID'),
  body('userAnswer')
    .notEmpty()
    .withMessage('User answer is required'),
  body('timeSpent')
    .optional()
    .isInt({ min: 0 })
    .withMessage('Time spent must be a positive integer')
];

const reviewResultValidation = [
  body('answers')
    .optional()
    .isArray()
    .withMessage('Answers must be an array'),
  body('answers.*.questionId')
    .optional()
    .isMongoId()
    .withMessage('Invalid question ID'),
  body('answers.*.marksAwarded')
    .optional()
    .isFloat({ min: 0 })
    .withMessage('Marks awarded must be a positive number'),
  body('adjustedScore')
    .optional()
    .isFloat({ min: 0 })
    .withMessage('Adjusted score must be a positive number')
];

const proctoringViolationValidation = [
  body('type')
    .isIn(['face_not_detected', 'multiple_faces', 'tab_switch', 'mobile_detected', 'copy_paste', 'suspicious_behavior'])
    .withMessage('Invalid violation type'),
  body('severity')
    .optional()
    .isIn(['low', 'medium', 'high'])
    .withMessage('Severity must be low, medium, or high'),
  body('description')
    .optional()
    .trim()
    .isLength({ max: 500 })
    .withMessage('Description cannot exceed 500 characters')
];

// Protected routes
router.use(protect);

// Candidate routes
router.get('/my-results', authorize('candidate'), getMyCandidateResults);

// Result submission routes (candidates only)
router.post('/:resultId/answer', authorize('candidate'), submitAnswerValidation, validate, submitAnswer);
router.post('/:resultId/submit', authorize('candidate'), submitTest);
router.post('/:resultId/violation', authorize('candidate'), proctoringViolationValidation, validate, addProctoringViolation);

// Result viewing and management
router.get('/:resultId', getResult);
router.put('/:resultId/review', authorize('teacher', 'admin'), reviewResultValidation, validate, reviewResult);

export default router;