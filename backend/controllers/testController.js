import Test from '../models/Test.js';
import Question from '../models/Question.js';
import Result from '../models/Result.js';
import { asyncHandler } from '../middleware/errorHandler.js';
import { ErrorResponse } from '../middleware/errorHandler.js';

// @desc    Get all tests
// @route   GET /api/tests
// @access  Private
export const getTests = asyncHandler(async (req, res, next) => {
  let query;

  // Copy req.query
  const reqQuery = { ...req.query };

  // Fields to exclude
  const removeFields = ['select', 'sort', 'page', 'limit'];

  // Loop over removeFields and delete them from reqQuery
  removeFields.forEach(param => delete reqQuery[param]);

  // Create query string
  let queryStr = JSON.stringify(reqQuery);

  // Create operators ($gt, $gte, etc)
  queryStr = queryStr.replace(/\b(gt|gte|lt|lte|in)\b/g, match => `$${match}`);

  // Role-based filtering
  let baseQuery = {};
  if (req.user.role === 'teacher') {
    baseQuery.creator = req.user.id;
  } else if (req.user.role === 'candidate') {
    // Show only assigned tests or public tests
    baseQuery = {
      $or: [
        { 'settings.isPublic': true },
        { 'assignedCandidates.candidate': req.user.id }
      ]
    };
  }

  // Merge base query with parsed query
  const finalQuery = { ...baseQuery, ...JSON.parse(queryStr) };

  // Finding resource
  query = Test.find(finalQuery);

  // Select Fields
  if (req.query.select) {
    const fields = req.query.select.split(',').join(' ');
    query = query.select(fields);
  }

  // Sort
  if (req.query.sort) {
    const sortBy = req.query.sort.split(',').join(' ');
    query = query.sort(sortBy);
  } else {
    query = query.sort('-createdAt');
  }

  // Pagination
  const page = parseInt(req.query.page, 10) || 1;
  const limit = parseInt(req.query.limit, 10) || 25;
  const startIndex = (page - 1) * limit;
  const endIndex = page * limit;
  const total = await Test.countDocuments(finalQuery);

  query = query.skip(startIndex).limit(limit);

  // Populate fields
  query = query
    .populate('creator', 'name email')
    .populate('questions', 'question type difficulty marks subject topic')
    .populate('assignedCandidates.candidate', 'name email');

  // Executing query
  const tests = await query;

  // Pagination result
  const pagination = {};

  if (endIndex < total) {
    pagination.next = {
      page: page + 1,
      limit
    };
  }

  if (startIndex > 0) {
    pagination.prev = {
      page: page - 1,
      limit
    };
  }

  res.status(200).json({
    success: true,
    count: tests.length,
    pagination,
    data: tests
  });
});

// @desc    Get single test
// @route   GET /api/tests/:id
// @access  Private
export const getTest = asyncHandler(async (req, res, next) => {
  const test = await Test.findById(req.params.id)
    .populate('creator', 'name email department')
    .populate('questions')
    .populate('assignedCandidates.candidate', 'name email')
    .populate('results');

  if (!test) {
    return next(new ErrorResponse(`Test not found with id of ${req.params.id}`, 404));
  }

  // Check access permissions
  if (req.user.role === 'candidate') {
    // Check if test is available for candidate
    if (!test.isAvailableFor(req.user.id) && !test.settings.isPublic) {
      return next(new ErrorResponse('Not authorized to access this test', 403));
    }
    
    // For candidates, don't show correct answers unless allowed
    if (!test.settings.showCorrectAnswers) {
      test.questions.forEach(question => {
        question.options.forEach(option => {
          option.isCorrect = undefined;
        });
        question.correctAnswer = undefined;
        question.explanation = undefined;
      });
    }
  }

  res.status(200).json({
    success: true,
    data: test
  });
});

// @desc    Create new test
// @route   POST /api/tests
// @access  Private (Teacher/Admin)
export const createTest = asyncHandler(async (req, res, next) => {
  // Add user to req.body
  req.body.creator = req.user.id;

  // Validate questions if provided
  if (req.body.questions && req.body.questions.length > 0) {
    const questions = await Question.find({ _id: { $in: req.body.questions } });
    if (questions.length !== req.body.questions.length) {
      return next(new ErrorResponse('Some questions not found', 400));
    }
    
    // Calculate total marks
    req.body.totalMarks = questions.reduce((total, question) => total + question.marks, 0);
  }

  const test = await Test.create(req.body);

  // Populate the created test
  const populatedTest = await Test.findById(test._id)
    .populate('creator', 'name email')
    .populate('questions');

  res.status(201).json({
    success: true,
    data: populatedTest
  });
});

// @desc    Update test
// @route   PUT /api/tests/:id
// @access  Private (Teacher/Admin - Owner only)
export const updateTest = asyncHandler(async (req, res, next) => {
  let test = await Test.findById(req.params.id);

  if (!test) {
    return next(new ErrorResponse(`Test not found with id of ${req.params.id}`, 404));
  }

  // Make sure user is test owner or admin
  if (test.creator.toString() !== req.user.id && req.user.role !== 'admin') {
    return next(new ErrorResponse(`User ${req.user.id} is not authorized to update this test`, 401));
  }

  // Validate questions if being updated
  if (req.body.questions) {
    const questions = await Question.find({ _id: { $in: req.body.questions } });
    if (questions.length !== req.body.questions.length) {
      return next(new ErrorResponse('Some questions not found', 400));
    }
    
    // Calculate total marks
    req.body.totalMarks = questions.reduce((total, question) => total + question.marks, 0);
  }

  test = await Test.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true
  }).populate('creator', 'name email').populate('questions');

  res.status(200).json({
    success: true,
    data: test
  });
});

// @desc    Delete test
// @route   DELETE /api/tests/:id
// @access  Private (Teacher/Admin - Owner only)
export const deleteTest = asyncHandler(async (req, res, next) => {
  const test = await Test.findById(req.params.id);

  if (!test) {
    return next(new ErrorResponse(`Test not found with id of ${req.params.id}`, 404));
  }

  // Make sure user is test owner or admin
  if (test.creator.toString() !== req.user.id && req.user.role !== 'admin') {
    return next(new ErrorResponse(`User ${req.user.id} is not authorized to delete this test`, 401));
  }

  // Check if test has results
  const resultCount = await Result.countDocuments({ test: req.params.id });
  if (resultCount > 0) {
    return next(new ErrorResponse('Cannot delete test that has results', 400));
  }

  await test.deleteOne();

  res.status(200).json({
    success: true,
    data: {}
  });
});

// @desc    Assign candidates to test
// @route   POST /api/tests/:id/assign
// @access  Private (Teacher/Admin - Owner only)
export const assignCandidates = asyncHandler(async (req, res, next) => {
  const test = await Test.findById(req.params.id);

  if (!test) {
    return next(new ErrorResponse(`Test not found with id of ${req.params.id}`, 404));
  }

  // Make sure user is test owner or admin
  if (test.creator.toString() !== req.user.id && req.user.role !== 'admin') {
    return next(new ErrorResponse(`User ${req.user.id} is not authorized to assign candidates to this test`, 401));
  }

  const { candidateIds, maxAttempts = 1 } = req.body;

  if (!candidateIds || !Array.isArray(candidateIds) || candidateIds.length === 0) {
    return next(new ErrorResponse('Please provide candidate IDs', 400));
  }

  // Add candidates to assigned list
  for (const candidateId of candidateIds) {
    // Check if candidate already assigned
    const existingAssignment = test.assignedCandidates.find(
      assignment => assignment.candidate.toString() === candidateId
    );

    if (!existingAssignment) {
      test.assignedCandidates.push({
        candidate: candidateId,
        maxAttempts: maxAttempts,
        assignedAt: new Date()
      });
    }
  }

  await test.save();

  const updatedTest = await Test.findById(req.params.id)
    .populate('assignedCandidates.candidate', 'name email');

  res.status(200).json({
    success: true,
    data: updatedTest
  });
});

// @desc    Remove candidates from test
// @route   DELETE /api/tests/:id/assign
// @access  Private (Teacher/Admin - Owner only)
export const unassignCandidates = asyncHandler(async (req, res, next) => {
  const test = await Test.findById(req.params.id);

  if (!test) {
    return next(new ErrorResponse(`Test not found with id of ${req.params.id}`, 404));
  }

  // Make sure user is test owner or admin
  if (test.creator.toString() !== req.user.id && req.user.role !== 'admin') {
    return next(new ErrorResponse(`User ${req.user.id} is not authorized to unassign candidates from this test`, 401));
  }

  const { candidateIds } = req.body;

  if (!candidateIds || !Array.isArray(candidateIds) || candidateIds.length === 0) {
    return next(new ErrorResponse('Please provide candidate IDs', 400));
  }

  // Remove candidates from assigned list
  test.assignedCandidates = test.assignedCandidates.filter(
    assignment => !candidateIds.includes(assignment.candidate.toString())
  );

  await test.save();

  const updatedTest = await Test.findById(req.params.id)
    .populate('assignedCandidates.candidate', 'name email');

  res.status(200).json({
    success: true,
    data: updatedTest
  });
});

// @desc    Get test statistics
// @route   GET /api/tests/:id/stats
// @access  Private (Teacher/Admin - Owner only)
export const getTestStats = asyncHandler(async (req, res, next) => {
  const test = await Test.findById(req.params.id);

  if (!test) {
    return next(new ErrorResponse(`Test not found with id of ${req.params.id}`, 404));
  }

  // Make sure user is test owner or admin
  if (test.creator.toString() !== req.user.id && req.user.role !== 'admin') {
    return next(new ErrorResponse(`User ${req.user.id} is not authorized to view test statistics`, 401));
  }

  const stats = await Test.getTestStats(req.params.id);

  res.status(200).json({
    success: true,
    data: stats
  });
});

// @desc    Get available tests for candidate
// @route   GET /api/tests/available
// @access  Private (Candidate only)
export const getAvailableTests = asyncHandler(async (req, res, next) => {
  if (req.user.role !== 'candidate') {
    return next(new ErrorResponse('This route is only for candidates', 403));
  }

  const tests = await Test.find({
    $or: [
      { 'settings.isPublic': true, status: 'active' },
      { 'assignedCandidates.candidate': req.user.id, status: 'active' }
    ]
  })
    .populate('creator', 'name')
    .select('title description subject category difficulty duration totalMarks passingMarks schedule settings');

  // Filter tests based on availability
  const availableTests = tests.filter(test => test.isAvailableFor(req.user.id));

  res.status(200).json({
    success: true,
    count: availableTests.length,
    data: availableTests
  });
});

// @desc    Start test (for candidates)
// @route   POST /api/tests/:id/start
// @access  Private (Candidate only)
export const startTest = asyncHandler(async (req, res, next) => {
  if (req.user.role !== 'candidate') {
    return next(new ErrorResponse('This route is only for candidates', 403));
  }

  const test = await Test.findById(req.params.id).populate('questions');

  if (!test) {
    return next(new ErrorResponse(`Test not found with id of ${req.params.id}`, 404));
  }

  // Check if test is available
  if (!test.isAvailableFor(req.user.id)) {
    return next(new ErrorResponse('Test is not available for you', 403));
  }

  // Check if candidate already has an active attempt
  const existingResult = await Result.findOne({
    test: req.params.id,
    candidate: req.user.id,
    status: 'in-progress'
  });

  if (existingResult) {
    return next(new ErrorResponse('You already have an active attempt for this test', 400));
  }

  // Check attempt limit
  const previousAttempts = await Result.countDocuments({
    test: req.params.id,
    candidate: req.user.id
  });

  const assignment = test.assignedCandidates.find(
    assignment => assignment.candidate.toString() === req.user.id.toString()
  );

  const maxAttempts = assignment ? assignment.maxAttempts : test.settings.maxAttempts;

  if (previousAttempts >= maxAttempts) {
    return next(new ErrorResponse('Maximum attempts exceeded', 400));
  }

  // Randomize questions if enabled
  let questions = test.questions;
  if (test.settings.randomizeQuestions) {
    questions = questions.sort(() => Math.random() - 0.5);
  }

  // Randomize options if enabled
  if (test.settings.randomizeOptions) {
    questions.forEach(question => {
      if (question.options && question.options.length > 0) {
        question.options = question.options.sort(() => Math.random() - 0.5);
      }
    });
  }

  // Create new result entry
  const result = await Result.create({
    test: req.params.id,
    candidate: req.user.id,
    answers: questions.map(question => ({
      question: question._id,
      userAnswer: null,
      isCorrect: false,
      marksAwarded: 0,
      timeSpent: 0
    })),
    score: 0,
    percentage: 0,
    totalMarks: test.totalMarks,
    passingMarks: test.passingMarks,
    isPassed: false,
    grade: 'F',
    status: 'in-progress',
    attemptNumber: previousAttempts + 1,
    timing: {
      startTime: new Date()
    },
    proctoring: {
      enabled: test.proctoring.enabled
    }
  });

  // Remove correct answers for response
  const questionsForResponse = questions.map(question => {
    const questionObj = question.toObject();
    if (questionObj.options) {
      questionObj.options = questionObj.options.map(option => ({
        text: option.text,
        // Don't send isCorrect field
      }));
    }
    // Don't send correct answers or explanations
    delete questionObj.correctAnswer;
    delete questionObj.explanation;
    return questionObj;
  });

  res.status(200).json({
    success: true,
    data: {
      resultId: result._id,
      test: {
        id: test._id,
        title: test.title,
        description: test.description,
        duration: test.duration,
        totalMarks: test.totalMarks,
        settings: test.settings,
        instructions: test.instructions
      },
      questions: questionsForResponse,
      startTime: result.timing.startTime
    }
  });
});