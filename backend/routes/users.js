import express from 'express';
import User from '../models/User.js';
import { asyncHandler } from '../middleware/errorHandler.js';
import { ErrorResponse } from '../middleware/errorHandler.js';
import { protect, authorize } from '../middleware/auth.js';
import { body } from 'express-validator';
import { validate } from '../middleware/validation.js';

const router = express.Router();

// @desc    Get all users
// @route   GET /api/users
// @access  Private (Admin/Teacher only)
const getUsers = asyncHandler(async (req, res, next) => {
  let query = {};

  // Role-based filtering
  if (req.user.role === 'teacher') {
    // Teachers can only see candidates
    query.role = 'candidate';
  }

  // Query parameters
  if (req.query.role) {
    query.role = req.query.role;
  }

  if (req.query.search) {
    query.$or = [
      { name: { $regex: req.query.search, $options: 'i' } },
      { email: { $regex: req.query.search, $options: 'i' } }
    ];
  }

  const users = await User.find(query)
    .select('-password -resetPasswordToken -resetPasswordExpire')
    .sort({ createdAt: -1 });

  res.status(200).json({
    success: true,
    count: users.length,
    data: users
  });
});

// @desc    Get single user
// @route   GET /api/users/:id
// @access  Private
const getUser = asyncHandler(async (req, res, next) => {
  const user = await User.findById(req.params.id)
    .select('-password -resetPasswordToken -resetPasswordExpire');

  if (!user) {
    return next(new ErrorResponse(`User not found with id of ${req.params.id}`, 404));
  }

  // Users can only view their own profile unless they're admin/teacher
  if (req.user.id !== req.params.id && req.user.role !== 'admin' && req.user.role !== 'teacher') {
    return next(new ErrorResponse('Not authorized to access this profile', 403));
  }

  res.status(200).json({
    success: true,
    data: user
  });
});

// @desc    Update user
// @route   PUT /api/users/:id
// @access  Private
const updateUser = asyncHandler(async (req, res, next) => {
  // Users can only update their own profile unless they're admin
  if (req.user.id !== req.params.id && req.user.role !== 'admin') {
    return next(new ErrorResponse('Not authorized to update this profile', 403));
  }

  const fieldsToUpdate = {
    name: req.body.name,
    email: req.body.email,
    phoneNumber: req.body.phoneNumber,
    dateOfBirth: req.body.dateOfBirth,
    address: req.body.address,
    profile: req.body.profile,
    preferences: req.body.preferences
  };

  // Only admin can update role and department
  if (req.user.role === 'admin') {
    if (req.body.role) fieldsToUpdate.role = req.body.role;
    if (req.body.department) fieldsToUpdate.department = req.body.department;
    if (req.body.isActive !== undefined) fieldsToUpdate.isActive = req.body.isActive;
  }

  // Remove undefined fields
  Object.keys(fieldsToUpdate).forEach(key => {
    if (fieldsToUpdate[key] === undefined) {
      delete fieldsToUpdate[key];
    }
  });

  const user = await User.findByIdAndUpdate(req.params.id, fieldsToUpdate, {
    new: true,
    runValidators: true
  }).select('-password');

  res.status(200).json({
    success: true,
    data: user
  });
});

// @desc    Delete user
// @route   DELETE /api/users/:id
// @access  Private (Admin only)
const deleteUser = asyncHandler(async (req, res, next) => {
  const user = await User.findById(req.params.id);

  if (!user) {
    return next(new ErrorResponse(`User not found with id of ${req.params.id}`, 404));
  }

  // Soft delete by deactivating the account
  user.isActive = false;
  await user.save();

  res.status(200).json({
    success: true,
    data: {}
  });
});

// @desc    Get candidates for test assignment
// @route   GET /api/users/candidates
// @access  Private (Teacher/Admin only)
const getCandidates = asyncHandler(async (req, res, next) => {
  const candidates = await User.find({ 
    role: 'candidate', 
    isActive: true 
  })
    .select('name email department createdAt')
    .sort({ name: 1 });

  res.status(200).json({
    success: true,
    count: candidates.length,
    data: candidates
  });
});

// @desc    Get user statistics
// @route   GET /api/users/:id/stats
// @access  Private
const getUserStats = asyncHandler(async (req, res, next) => {
  // Users can only view their own stats unless they're admin/teacher
  if (req.user.id !== req.params.id && req.user.role !== 'admin' && req.user.role !== 'teacher') {
    return next(new ErrorResponse('Not authorized to access these statistics', 403));
  }

  const stats = await User.getUserStats(req.params.id);

  if (!stats) {
    return next(new ErrorResponse(`User not found with id of ${req.params.id}`, 404));
  }

  res.status(200).json({
    success: true,
    data: stats
  });
});

// Validation rules
const updateUserValidation = [
  body('name')
    .optional()
    .trim()
    .isLength({ min: 2, max: 50 })
    .withMessage('Name must be between 2 and 50 characters'),
  body('email')
    .optional()
    .isEmail()
    .normalizeEmail()
    .withMessage('Please provide a valid email'),
  body('phoneNumber')
    .optional()
    .isMobilePhone()
    .withMessage('Please provide a valid phone number'),
  body('dateOfBirth')
    .optional()
    .isISO8601()
    .withMessage('Please provide a valid date')
];

// Protected routes
router.use(protect);

// Routes
router.get('/', authorize('teacher', 'admin'), getUsers);
router.get('/candidates', authorize('teacher', 'admin'), getCandidates);
router.get('/:id', getUser);
router.put('/:id', updateUserValidation, validate, updateUser);
router.delete('/:id', authorize('admin'), deleteUser);
router.get('/:id/stats', getUserStats);

export default router;