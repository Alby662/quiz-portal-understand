import Result from '../models/Result.js';
import Test from '../models/Test.js';
import Question from '../models/Question.js';
import { asyncHandler } from '../middleware/errorHandler.js';
import { ErrorResponse } from '../middleware/errorHandler.js';

// Get Socket.IO instance - will be set by server
let io = null;
export const setSocketIO = (socketInstance) => {
  io = socketInstance;
};

// @desc    Submit test answer
// @route   POST /api/results/:resultId/answer
// @access  Private (Candidate only)
export const submitAnswer = asyncHandler(async (req, res, next) => {
  if (req.user.role !== 'candidate') {
    return next(new ErrorResponse('This route is only for candidates', 403));
  }

  const { questionId, userAnswer, timeSpent } = req.body;
  const { resultId } = req.params;

  if (!questionId || userAnswer === undefined) {
    return next(new ErrorResponse('Please provide question ID and answer', 400));
  }

  const result = await Result.findById(resultId)
    .populate('test')
    .populate('answers.question');

  if (!result) {
    return next(new ErrorResponse(`Result not found with id of ${resultId}`, 404));
  }

  // Check if user owns this result
  if (result.candidate.toString() !== req.user.id) {
    return next(new ErrorResponse('Not authorized to access this result', 403));
  }

  // Check if test is still in progress
  if (result.status !== 'in-progress') {
    return next(new ErrorResponse('Test is not in progress', 400));
  }

  // Find the answer to update
  const answerIndex = result.answers.findIndex(
    answer => answer.question._id.toString() === questionId
  );

  if (answerIndex === -1) {
    return next(new ErrorResponse('Question not found in this test', 404));
  }

  const question = result.answers[answerIndex].question;

  // Update the answer
  result.answers[answerIndex].userAnswer = userAnswer;
  result.answers[answerIndex].timeSpent = timeSpent || 0;

  // Check if answer is correct (for auto-grading)
  let isCorrect = false;
  let marksAwarded = 0;

  const correctnessCheck = question.checkAnswer(userAnswer);
  if (correctnessCheck === true) {
    isCorrect = true;
    marksAwarded = question.marks;
  } else if (correctnessCheck === false) {
    isCorrect = false;
    marksAwarded = 0;
  } else {
    // Needs manual evaluation
    result.answers[answerIndex].reviewRequired = true;
  }

  result.answers[answerIndex].isCorrect = isCorrect;
  result.answers[answerIndex].marksAwarded = marksAwarded;

  // Update question statistics
  if (correctnessCheck !== null) {
    await question.updateStatistics(isCorrect, timeSpent || 0);
  }

  await result.save();

  res.status(200).json({
    success: true,
    message: 'Answer submitted successfully',
    data: {
      questionId,
      isCorrect: correctnessCheck !== null ? isCorrect : null,
      marksAwarded,
      needsReview: correctnessCheck === null
    }
  });
});

// @desc    Submit complete test
// @route   POST /api/results/:resultId/submit
// @access  Private (Candidate only)
export const submitTest = asyncHandler(async (req, res, next) => {
  if (req.user.role !== 'candidate') {
    return next(new ErrorResponse('This route is only for candidates', 403));
  }

  const { resultId } = req.params;
  const { endMethod = 'manual' } = req.body; // manual, auto-submit, timeout

  const result = await Result.findById(resultId)
    .populate('test')
    .populate('candidate', 'name email')
    .populate('answers.question');

  if (!result) {
    return next(new ErrorResponse(`Result not found with id of ${resultId}`, 404));
  }

  // Check if user owns this result
  if (result.candidate._id.toString() !== req.user.id) {
    return next(new ErrorResponse('Not authorized to access this result', 403));
  }

  // Check if test is still in progress
  if (result.status !== 'in-progress') {
    return next(new ErrorResponse('Test is already submitted', 400));
  }

  // Set end time and calculate total time
  result.timing.endTime = new Date();
  result.timing.totalTime = Math.floor((result.timing.endTime - result.timing.startTime) / 1000);

  // Calculate remaining time
  const testDurationSeconds = result.test.duration * 60;
  result.timing.remainingTime = Math.max(0, testDurationSeconds - result.timing.totalTime);

  // Set submission method
  result.submission.method = endMethod;
  result.submission.ipAddress = req.ip;
  result.submission.userAgent = req.get('User-Agent');

  // Calculate final score
  result.score = result.answers.reduce((total, answer) => total + answer.marksAwarded, 0);

  // Update status
  result.status = 'completed';

  await result.save();

  // Update test analytics
  const test = result.test;
  test.analytics.totalAttempts += 1;
  test.analytics.completedAttempts += 1;
  
  // Recalculate averages
  const allResults = await Result.find({ test: test._id, status: 'completed' });
  test.analytics.averageScore = allResults.reduce((sum, r) => sum + r.score, 0) / allResults.length;
  test.analytics.averageTime = allResults.reduce((sum, r) => sum + r.timing.totalTime, 0) / allResults.length;
  test.analytics.passRate = (allResults.filter(r => r.isPassed).length / allResults.length) * 100;

  await test.save();

  // Emit real-time update to teachers
  io.to('teachers').emit('test-completed', {
    testId: test._id,
    candidateId: result.candidate._id,
    candidateName: result.candidate.name,
    score: result.score,
    percentage: result.percentage,
    isPassed: result.isPassed,
    completedAt: result.timing.endTime
  });

  res.status(200).json({
    success: true,
    message: 'Test submitted successfully',
    data: {
      resultId: result._id,
      score: result.score,
      percentage: result.percentage,
      grade: result.grade,
      isPassed: result.isPassed,
      totalTime: result.timing.totalTime,
      canViewResults: test.settings.showResults
    }
  });
});

// @desc    Get test results
// @route   GET /api/results/:resultId
// @access  Private
export const getResult = asyncHandler(async (req, res, next) => {
  const result = await Result.findById(req.params.resultId)
    .populate('test', 'title description totalMarks passingMarks settings')
    .populate('candidate', 'name email')
    .populate('answers.question');

  if (!result) {
    return next(new ErrorResponse(`Result not found with id of ${req.params.resultId}`, 404));
  }

  // Check access permissions
  if (req.user.role === 'candidate') {
    if (result.candidate._id.toString() !== req.user.id) {
      return next(new ErrorResponse('Not authorized to access this result', 403));
    }
    
    // Check if candidate can view results
    if (!result.test.settings.showResults && result.status === 'completed') {
      return next(new ErrorResponse('Results are not available yet', 403));
    }

    // Hide correct answers unless allowed
    if (!result.test.settings.showCorrectAnswers) {
      result.answers.forEach(answer => {
        if (answer.question.options) {
          answer.question.options.forEach(option => {
            option.isCorrect = undefined;
          });
        }
        answer.question.correctAnswer = undefined;
        answer.question.explanation = undefined;
      });
    }
  } else if (req.user.role === 'teacher') {
    // Teachers can only view results for their tests
    const test = await Test.findById(result.test._id);
    if (test.creator.toString() !== req.user.id && req.user.role !== 'admin') {
      return next(new ErrorResponse('Not authorized to access this result', 403));
    }
  }

  res.status(200).json({
    success: true,
    data: result
  });
});

// @desc    Get all results for a test
// @route   GET /api/tests/:testId/results
// @access  Private (Teacher/Admin - Owner only)
export const getTestResults = asyncHandler(async (req, res, next) => {
  const test = await Test.findById(req.params.testId);

  if (!test) {
    return next(new ErrorResponse(`Test not found with id of ${req.params.testId}`, 404));
  }

  // Check permissions
  if (test.creator.toString() !== req.user.id && req.user.role !== 'admin') {
    return next(new ErrorResponse('Not authorized to access test results', 403));
  }

  const results = await Result.find({ test: req.params.testId })
    .populate('candidate', 'name email')
    .sort('-createdAt');

  res.status(200).json({
    success: true,
    count: results.length,
    data: results
  });
});

// @desc    Get candidate's results
// @route   GET /api/results/my-results
// @access  Private (Candidate only)
export const getMyCandidateResults = asyncHandler(async (req, res, next) => {
  if (req.user.role !== 'candidate') {
    return next(new ErrorResponse('This route is only for candidates', 403));
  }

  const results = await Result.find({ 
    candidate: req.user.id,
    status: { $in: ['completed', 'submitted'] }
  })
    .populate('test', 'title subject category duration totalMarks passingMarks settings')
    .sort('-createdAt');

  // Filter results based on test settings
  const visibleResults = results.filter(result => result.test.settings.showResults);

  res.status(200).json({
    success: true,
    count: visibleResults.length,
    data: visibleResults
  });
});

// @desc    Update result (for review/manual grading)
// @route   PUT /api/results/:resultId/review
// @access  Private (Teacher/Admin only)
export const reviewResult = asyncHandler(async (req, res, next) => {
  const { answers, comments, adjustedScore } = req.body;

  const result = await Result.findById(req.params.resultId)
    .populate('test')
    .populate('candidate', 'name email');

  if (!result) {
    return next(new ErrorResponse(`Result not found with id of ${req.params.resultId}`, 404));
  }

  // Check permissions
  const test = await Test.findById(result.test._id);
  if (test.creator.toString() !== req.user.id && req.user.role !== 'admin') {
    return next(new ErrorResponse('Not authorized to review this result', 403));
  }

  // Update individual answers if provided
  if (answers && Array.isArray(answers)) {
    answers.forEach(answerUpdate => {
      const answerIndex = result.answers.findIndex(
        a => a.question.toString() === answerUpdate.questionId
      );
      if (answerIndex !== -1) {
        result.answers[answerIndex].marksAwarded = answerUpdate.marksAwarded || 0;
        result.answers[answerIndex].isCorrect = answerUpdate.marksAwarded > 0;
        result.answers[answerIndex].reviewNote = answerUpdate.reviewNote || '';
        result.answers[answerIndex].reviewRequired = false;
      }
    });
  }

  // Update review information
  result.review.isReviewed = true;
  result.review.reviewedBy = req.user.id;
  result.review.reviewedAt = new Date();
  result.review.comments = comments || '';
  
  if (adjustedScore !== undefined) {
    result.review.adjustedScore = adjustedScore;
    result.score = adjustedScore;
  } else {
    // Recalculate score based on updated answers
    result.score = result.answers.reduce((total, answer) => total + answer.marksAwarded, 0);
  }

  await result.save();

  // Emit real-time update to candidate if they can see results
  if (test.settings.showResults) {
    io.to(`user-${result.candidate._id}`).emit('result-reviewed', {
      resultId: result._id,
      score: result.score,
      percentage: result.percentage,
      grade: result.grade,
      isPassed: result.isPassed,
      reviewComments: result.review.comments
    });
  }

  res.status(200).json({
    success: true,
    message: 'Result reviewed successfully',
    data: result
  });
});

// @desc    Add proctoring violation
// @route   POST /api/results/:resultId/violation
// @access  Private (Candidate only - called by frontend)
export const addProctoringViolation = asyncHandler(async (req, res, next) => {
  if (req.user.role !== 'candidate') {
    return next(new ErrorResponse('This route is only for candidates', 403));
  }

  const { type, severity, description, screenshot } = req.body;
  const { resultId } = req.params;

  if (!type) {
    return next(new ErrorResponse('Violation type is required', 400));
  }

  const result = await Result.findById(resultId)
    .populate('test')
    .populate('candidate', 'name email');

  if (!result) {
    return next(new ErrorResponse(`Result not found with id of ${resultId}`, 404));
  }

  // Check if user owns this result
  if (result.candidate._id.toString() !== req.user.id) {
    return next(new ErrorResponse('Not authorized to access this result', 403));
  }

  // Add violation
  await result.addProctoringViolation({
    type,
    severity: severity || 'medium',
    description: description || '',
    screenshot: screenshot || ''
  });

  // Emit real-time alert to teachers
  io.to('teachers').emit('proctoring-violation', {
    testId: result.test._id,
    testTitle: result.test.title,
    candidateId: result.candidate._id,
    candidateName: result.candidate.name,
    candidateEmail: result.candidate.email,
    violation: {
      type,
      severity: severity || 'medium',
      description: description || '',
      timestamp: new Date()
    },
    riskLevel: result.proctoring.riskLevel
  });

  res.status(200).json({
    success: true,
    message: 'Proctoring violation recorded',
    data: {
      riskLevel: result.proctoring.riskLevel,
      violationCount: result.proctoring.violations.length
    }
  });
});

// @desc    Get analytics for teacher dashboard
// @route   GET /api/analytics/teacher
// @access  Private (Teacher/Admin only)
export const getTeacherAnalytics = asyncHandler(async (req, res, next) => {
  // Get teacher's tests
  const tests = await Test.find({ creator: req.user.id });
  const testIds = tests.map(test => test._id);

  // Get all results for teacher's tests
  const results = await Result.find({ 
    test: { $in: testIds },
    status: 'completed'
  });

  // Calculate analytics
  const analytics = {
    totalTests: tests.length,
    activeTests: tests.filter(test => test.status === 'active').length,
    totalCandidates: new Set(results.map(result => result.candidate.toString())).size,
    totalAttempts: results.length,
    averageScore: results.length > 0 ? results.reduce((sum, result) => sum + result.score, 0) / results.length : 0,
    passRate: results.length > 0 ? (results.filter(result => result.isPassed).length / results.length) * 100 : 0,
    
    // Recent activity (last 7 days)
    recentActivity: {
      testsCreated: tests.filter(test => {
        const weekAgo = new Date();
        weekAgo.setDate(weekAgo.getDate() - 7);
        return test.createdAt >= weekAgo;
      }).length,
      testsCompleted: results.filter(result => {
        const weekAgo = new Date();
        weekAgo.setDate(weekAgo.getDate() - 7);
        return result.createdAt >= weekAgo;
      }).length
    },

    // Top performing tests
    topTests: tests
      .filter(test => test.analytics.completedAttempts > 0)
      .sort((a, b) => b.analytics.averageScore - a.analytics.averageScore)
      .slice(0, 5)
      .map(test => ({
        id: test._id,
        title: test.title,
        averageScore: test.analytics.averageScore,
        completedAttempts: test.analytics.completedAttempts,
        passRate: test.analytics.passRate
      })),

    // Grade distribution
    gradeDistribution: results.reduce((dist, result) => {
      dist[result.grade] = (dist[result.grade] || 0) + 1;
      return dist;
    }, {}),

    // Proctoring alerts
    proctoringAlerts: {
      high: results.filter(result => result.proctoring.riskLevel === 'high').length,
      medium: results.filter(result => result.proctoring.riskLevel === 'medium').length,
      low: results.filter(result => result.proctoring.riskLevel === 'low').length
    }
  };

  res.status(200).json({
    success: true,
    data: analytics
  });
});

// @desc    Get analytics for candidate dashboard
// @route   GET /api/analytics/candidate
// @access  Private (Candidate only)
export const getCandidateAnalytics = asyncHandler(async (req, res, next) => {
  if (req.user.role !== 'candidate') {
    return next(new ErrorResponse('This route is only for candidates', 403));
  }

  const results = await Result.find({ 
    candidate: req.user.id,
    status: 'completed'
  }).populate('test', 'title subject category');

  const analytics = {
    totalTests: results.length,
    passedTests: results.filter(result => result.isPassed).length,
    averageScore: results.length > 0 ? results.reduce((sum, result) => sum + result.score, 0) / results.length : 0,
    averagePercentage: results.length > 0 ? results.reduce((sum, result) => sum + result.percentage, 0) / results.length : 0,
    totalTimeSpent: results.reduce((sum, result) => sum + result.timing.totalTime, 0),
    
    // Performance by subject
    subjectPerformance: results.reduce((subjects, result) => {
      const subject = result.test.subject;
      if (!subjects[subject]) {
        subjects[subject] = {
          totalTests: 0,
          totalScore: 0,
          totalMarks: 0,
          passedTests: 0
        };
      }
      subjects[subject].totalTests += 1;
      subjects[subject].totalScore += result.score;
      subjects[subject].totalMarks += result.totalMarks;
      if (result.isPassed) subjects[subject].passedTests += 1;
      return subjects;
    }, {}),

    // Recent performance (last 10 tests)
    recentPerformance: results
      .sort((a, b) => b.createdAt - a.createdAt)
      .slice(0, 10)
      .map(result => ({
        testTitle: result.test.title,
        score: result.score,
        percentage: result.percentage,
        grade: result.grade,
        isPassed: result.isPassed,
        completedAt: result.createdAt
      })),

    // Grade distribution
    gradeDistribution: results.reduce((dist, result) => {
      dist[result.grade] = (dist[result.grade] || 0) + 1;
      return dist;
    }, {})
  };

  // Calculate percentages for subject performance
  Object.keys(analytics.subjectPerformance).forEach(subject => {
    const subjectData = analytics.subjectPerformance[subject];
    subjectData.averagePercentage = (subjectData.totalScore / subjectData.totalMarks) * 100;
    subjectData.passRate = (subjectData.passedTests / subjectData.totalTests) * 100;
  });

  res.status(200).json({
    success: true,
    data: analytics
  });
});