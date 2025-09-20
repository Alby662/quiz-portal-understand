import Question from '../models/Question.js';
import { asyncHandler } from '../middleware/errorHandler.js';
import { ErrorResponse } from '../middleware/errorHandler.js';

// @desc    Get all questions
// @route   GET /api/questions
// @access  Private
export const getQuestions = asyncHandler(async (req, res, next) => {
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
  let baseQuery = { isActive: true };
  if (req.user.role === 'teacher') {
    baseQuery = {
      ...baseQuery,
      $or: [
        { creator: req.user.id },
        { isPublic: true }
      ]
    };
  } else if (req.user.role === 'candidate') {
    // Candidates can only see public questions
    baseQuery.isPublic = true;
  }

  // Merge base query with parsed query
  const finalQuery = { ...baseQuery, ...JSON.parse(queryStr) };

  // Finding resource
  query = Question.find(finalQuery);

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
  const total = await Question.countDocuments(finalQuery);

  query = query.skip(startIndex).limit(limit);

  // Populate fields
  query = query.populate('creator', 'name email');

  // For candidates, hide correct answers
  if (req.user.role === 'candidate') {
    query = query.select('-correctAnswer -explanation');
  }

  // Executing query
  const questions = await query;

  // Hide correct answers in options for candidates
  if (req.user.role === 'candidate') {
    questions.forEach(question => {
      if (question.options) {
        question.options.forEach(option => {
          option.isCorrect = undefined;
        });
      }
    });
  }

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
    count: questions.length,
    pagination,
    data: questions
  });
});

// @desc    Get single question
// @route   GET /api/questions/:id
// @access  Private
export const getQuestion = asyncHandler(async (req, res, next) => {
  const question = await Question.findById(req.params.id)
    .populate('creator', 'name email department')
    .populate('usage.tests', 'title');

  if (!question) {
    return next(new ErrorResponse(`Question not found with id of ${req.params.id}`, 404));
  }

  // Check access permissions
  if (req.user.role === 'teacher') {
    if (question.creator.toString() !== req.user.id && !question.isPublic) {
      return next(new ErrorResponse('Not authorized to access this question', 403));
    }
  } else if (req.user.role === 'candidate') {
    if (!question.isPublic) {
      return next(new ErrorResponse('Not authorized to access this question', 403));
    }
    
    // Hide correct answers for candidates
    if (question.options) {
      question.options.forEach(option => {
        option.isCorrect = undefined;
      });
    }
    question.correctAnswer = undefined;
    question.explanation = undefined;
  }

  res.status(200).json({
    success: true,
    data: question
  });
});

// @desc    Create new question
// @route   POST /api/questions
// @access  Private (Teacher/Admin)
export const createQuestion = asyncHandler(async (req, res, next) => {
  // Add user to req.body
  req.body.creator = req.user.id;

  const question = await Question.create(req.body);

  // Populate the created question
  const populatedQuestion = await Question.findById(question._id)
    .populate('creator', 'name email');

  res.status(201).json({
    success: true,
    data: populatedQuestion
  });
});

// @desc    Update question
// @route   PUT /api/questions/:id
// @access  Private (Teacher/Admin - Owner only)
export const updateQuestion = asyncHandler(async (req, res, next) => {
  let question = await Question.findById(req.params.id);

  if (!question) {
    return next(new ErrorResponse(`Question not found with id of ${req.params.id}`, 404));
  }

  // Make sure user is question owner or admin
  if (question.creator.toString() !== req.user.id && req.user.role !== 'admin') {
    return next(new ErrorResponse(`User ${req.user.id} is not authorized to update this question`, 401));
  }

  question = await Question.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true
  }).populate('creator', 'name email');

  res.status(200).json({
    success: true,
    data: question
  });
});

// @desc    Delete question
// @route   DELETE /api/questions/:id
// @access  Private (Teacher/Admin - Owner only)
export const deleteQuestion = asyncHandler(async (req, res, next) => {
  const question = await Question.findById(req.params.id);

  if (!question) {
    return next(new ErrorResponse(`Question not found with id of ${req.params.id}`, 404));
  }

  // Make sure user is question owner or admin
  if (question.creator.toString() !== req.user.id && req.user.role !== 'admin') {
    return next(new ErrorResponse(`User ${req.user.id} is not authorized to delete this question`, 401));
  }

  // Check if question is being used in any tests
  if (question.usage.timesUsed > 0) {
    return next(new ErrorResponse('Cannot delete question that is being used in tests', 400));
  }

  await question.deleteOne();

  res.status(200).json({
    success: true,
    data: {}
  });
});

// @desc    Get questions by filters
// @route   POST /api/questions/filter
// @access  Private
export const getQuestionsByFilters = asyncHandler(async (req, res, next) => {
  const filters = req.body;
  
  // Add role-based filtering
  if (req.user.role === 'teacher') {
    filters.$or = [
      { creator: req.user.id },
      { isPublic: true }
    ];
  } else if (req.user.role === 'candidate') {
    filters.isPublic = true;
  }

  const questions = await Question.getQuestionsByFilters(filters)
    .populate('creator', 'name email');

  // For candidates, hide correct answers
  if (req.user.role === 'candidate') {
    questions.forEach(question => {
      if (question.options) {
        question.options.forEach(option => {
          option.isCorrect = undefined;
        });
      }
      question.correctAnswer = undefined;
      question.explanation = undefined;
    });
  }

  res.status(200).json({
    success: true,
    count: questions.length,
    data: questions
  });
});

// @desc    Get random questions
// @route   POST /api/questions/random
// @access  Private (Teacher/Admin)
export const getRandomQuestions = asyncHandler(async (req, res, next) => {
  const { count = 10, filters = {} } = req.body;

  if (count > 100) {
    return next(new ErrorResponse('Cannot request more than 100 questions at once', 400));
  }

  // Add role-based filtering
  if (req.user.role === 'teacher') {
    filters.$or = [
      { creator: req.user.id },
      { isPublic: true }
    ];
  } else if (req.user.role === 'candidate') {
    filters.isPublic = true;
  }

  const questions = await Question.getRandomQuestions(count, filters);

  res.status(200).json({
    success: true,
    count: questions.length,
    data: questions
  });
});

// @desc    Get question statistics
// @route   GET /api/questions/:id/stats
// @access  Private (Teacher/Admin - Owner only)
export const getQuestionStats = asyncHandler(async (req, res, next) => {
  const question = await Question.findById(req.params.id);

  if (!question) {
    return next(new ErrorResponse(`Question not found with id of ${req.params.id}`, 404));
  }

  // Make sure user is question owner or admin
  if (question.creator.toString() !== req.user.id && req.user.role !== 'admin') {
    return next(new ErrorResponse(`User ${req.user.id} is not authorized to view question statistics`, 401));
  }

  const stats = {
    id: question._id,
    question: question.question,
    subject: question.subject,
    topic: question.topic,
    difficulty: question.difficulty,
    type: question.type,
    marks: question.marks,
    usage: question.usage,
    statistics: question.statistics,
    successRate: question.successRate,
    difficultyScore: question.difficultyScore,
    createdAt: question.createdAt,
    lastModified: question.lastModified
  };

  res.status(200).json({
    success: true,
    data: stats
  });
});

// @desc    Get subjects and topics
// @route   GET /api/questions/metadata
// @access  Private
export const getQuestionsMetadata = asyncHandler(async (req, res, next) => {
  // Build base query based on user role
  let baseQuery = { isActive: true };
  if (req.user.role === 'teacher') {
    baseQuery = {
      ...baseQuery,
      $or: [
        { creator: req.user.id },
        { isPublic: true }
      ]
    };
  } else if (req.user.role === 'candidate') {
    baseQuery.isPublic = true;
  }

  const metadata = await Question.aggregate([
    { $match: baseQuery },
    {
      $group: {
        _id: null,
        subjects: { $addToSet: '$subject' },
        topics: { $addToSet: '$topic' },
        categories: { $addToSet: '$category' },
        difficulties: { $addToSet: '$difficulty' },
        types: { $addToSet: '$type' },
        tags: { $push: '$tags' }
      }
    },
    {
      $project: {
        _id: 0,
        subjects: { $sortArray: { input: '$subjects', sortBy: 1 } },
        topics: { $sortArray: { input: '$topics', sortBy: 1 } },
        categories: { $sortArray: { input: '$categories', sortBy: 1 } },
        difficulties: ['Easy', 'Medium', 'Hard'],
        types: ['multiple-choice', 'single-choice', 'true-false', 'short-answer', 'essay'],
        tags: {
          $sortArray: {
            input: {
              $setUnion: [
                { $reduce: { input: '$tags', initialValue: [], in: { $concatArrays: ['$$value', '$$this'] } } }
              ]
            },
            sortBy: 1
          }
        }
      }
    }
  ]);

  res.status(200).json({
    success: true,
    data: metadata[0] || {
      subjects: [],
      topics: [],
      categories: [],
      difficulties: ['Easy', 'Medium', 'Hard'],
      types: ['multiple-choice', 'single-choice', 'true-false', 'short-answer', 'essay'],
      tags: []
    }
  });
});

// @desc    Bulk import questions
// @route   POST /api/questions/bulk-import
// @access  Private (Teacher/Admin)
export const bulkImportQuestions = asyncHandler(async (req, res, next) => {
  const { questions } = req.body;

  if (!questions || !Array.isArray(questions) || questions.length === 0) {
    return next(new ErrorResponse('Please provide questions array', 400));
  }

  if (questions.length > 100) {
    return next(new ErrorResponse('Cannot import more than 100 questions at once', 400));
  }

  // Add creator to each question
  const questionsWithCreator = questions.map(question => ({
    ...question,
    creator: req.user.id
  }));

  try {
    const createdQuestions = await Question.insertMany(questionsWithCreator, {
      ordered: false // Continue on error
    });

    res.status(201).json({
      success: true,
      message: `Successfully imported ${createdQuestions.length} questions`,
      data: createdQuestions
    });
  } catch (error) {
    // Handle validation errors
    const validationErrors = [];
    if (error.insertedDocs) {
      // Some questions were inserted successfully
      const insertedCount = error.insertedDocs.length;
      const failedCount = questions.length - insertedCount;
      
      return res.status(207).json({
        success: 'partial',
        message: `Imported ${insertedCount} questions, ${failedCount} failed`,
        data: error.insertedDocs,
        errors: error.writeErrors?.map(err => err.errmsg) || []
      });
    }
    
    return next(new ErrorResponse('Failed to import questions', 400));
  }
});