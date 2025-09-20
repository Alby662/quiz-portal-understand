import express from 'express';
import {
  getQuestions,
  getQuestion,
  createQuestion,
  updateQuestion,
  deleteQuestion,
  getQuestionsByFilters,
  getRandomQuestions,
  getQuestionStats,
  getQuestionsMetadata,
  bulkImportQuestions
} from '../controllers/questionController.js';
import { protect, authorize } from '../middleware/auth.js';
import { body } from 'express-validator';
import { validate } from '../middleware/validation.js';

const router = express.Router();

// Validation rules
const questionValidation = [
  body('question')
    .trim()
    .isLength({ min: 10, max: 1000 })
    .withMessage('Question must be between 10 and 1000 characters'),
  body('type')
    .isIn(['multiple-choice', 'single-choice', 'true-false', 'short-answer', 'essay'])
    .withMessage('Invalid question type'),
  body('subject')
    .trim()
    .notEmpty()
    .withMessage('Subject is required'),
  body('topic')
    .trim()
    .notEmpty()
    .withMessage('Topic is required'),
  body('difficulty')
    .isIn(['Easy', 'Medium', 'Hard'])
    .withMessage('Difficulty must be Easy, Medium, or Hard'),
  body('marks')
    .isFloat({ min: 0.5, max: 100 })
    .withMessage('Marks must be between 0.5 and 100'),
  body('options')
    .optional()
    .isArray({ min: 2 })
    .withMessage('Multiple choice questions must have at least 2 options'),
  body('options.*.text')
    .optional()
    .trim()
    .notEmpty()
    .withMessage('Option text is required'),
  body('options.*.isCorrect')
    .optional()
    .isBoolean()
    .withMessage('isCorrect must be a boolean')
];

const bulkImportValidation = [
  body('questions')
    .isArray({ min: 1, max: 100 })
    .withMessage('Questions array must contain 1-100 questions'),
  body('questions.*.question')
    .trim()
    .isLength({ min: 10, max: 1000 })
    .withMessage('Each question must be between 10 and 1000 characters'),
  body('questions.*.type')
    .isIn(['multiple-choice', 'single-choice', 'true-false', 'short-answer', 'essay'])
    .withMessage('Invalid question type'),
  body('questions.*.subject')
    .trim()
    .notEmpty()
    .withMessage('Subject is required for each question'),
  body('questions.*.topic')
    .trim()
    .notEmpty()
    .withMessage('Topic is required for each question')
];

// Protected routes
router.use(protect);

// Metadata route (must be before /:id route)
router.get('/metadata', getQuestionsMetadata);

// Filter and random questions
router.post('/filter', getQuestionsByFilters);
router.post('/random', authorize('teacher', 'admin'), getRandomQuestions);
router.post('/bulk-import', authorize('teacher', 'admin'), bulkImportValidation, validate, bulkImportQuestions);

// CRUD routes
router
  .route('/')
  .get(getQuestions)
  .post(authorize('teacher', 'admin'), questionValidation, validate, createQuestion);

router
  .route('/:id')
  .get(getQuestion)
  .put(authorize('teacher', 'admin'), questionValidation, validate, updateQuestion)
  .delete(authorize('teacher', 'admin'), deleteQuestion);

// Question statistics
router.get('/:id/stats', authorize('teacher', 'admin'), getQuestionStats);

export default router;