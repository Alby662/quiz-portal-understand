import mongoose from 'mongoose';

const resultSchema = new mongoose.Schema({
  test: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Test',
    required: true
  },
  candidate: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  answers: [{
    question: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Question',
      required: true
    },
    userAnswer: {
      type: mongoose.Schema.Types.Mixed, // Can be string, array, or other types
      required: true
    },
    isCorrect: {
      type: Boolean,
      required: true
    },
    marksAwarded: {
      type: Number,
      required: true,
      min: 0
    },
    timeSpent: {
      type: Number, // Time spent on this question in seconds
      default: 0
    },
    reviewRequired: {
      type: Boolean,
      default: false
    },
    reviewNote: {
      type: String,
      trim: true
    }
  }],
  score: {
    type: Number,
    required: true,
    min: 0
  },
  percentage: {
    type: Number,
    required: true,
    min: 0,
    max: 100
  },
  totalMarks: {
    type: Number,
    required: true
  },
  passingMarks: {
    type: Number,
    required: true
  },
  isPassed: {
    type: Boolean,
    required: true
  },
  grade: {
    type: String,
    enum: ['A+', 'A', 'B+', 'B', 'C+', 'C', 'D', 'F'],
    required: true
  },
  status: {
    type: String,
    enum: ['in-progress', 'completed', 'submitted', 'timed-out', 'cancelled'],
    default: 'in-progress'
  },
  attemptNumber: {
    type: Number,
    required: true,
    min: 1
  },
  timing: {
    startTime: {
      type: Date,
      required: true
    },
    endTime: {
      type: Date
    },
    totalTime: {
      type: Number, // Total time taken in seconds
      default: 0
    },
    remainingTime: {
      type: Number, // Remaining time when submitted
      default: 0
    }
  },
  proctoring: {
    enabled: {
      type: Boolean,
      default: false
    },
    violations: [{
      type: {
        type: String,
        enum: ['face_not_detected', 'multiple_faces', 'tab_switch', 'mobile_detected', 'copy_paste', 'suspicious_behavior']
      },
      timestamp: {
        type: Date,
        default: Date.now
      },
      severity: {
        type: String,
        enum: ['low', 'medium', 'high'],
        default: 'medium'
      },
      description: String,
      screenshot: String // URL to screenshot if available
    }],
    riskLevel: {
      type: String,
      enum: ['low', 'medium', 'high'],
      default: 'low'
    },
    suspiciousBehaviorCount: {
      type: Number,
      default: 0
    }
  },
  submission: {
    method: {
      type: String,
      enum: ['manual', 'auto-submit', 'timeout'],
      default: 'manual'
    },
    ipAddress: {
      type: String
    },
    userAgent: {
      type: String
    },
    location: {
      country: String,
      city: String,
      coordinates: {
        latitude: Number,
        longitude: Number
      }
    }
  },
  review: {
    isReviewed: {
      type: Boolean,
      default: false
    },
    reviewedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    reviewedAt: {
      type: Date
    },
    comments: {
      type: String,
      trim: true
    },
    adjustedScore: {
      type: Number,
      min: 0
    }
  },
  feedback: {
    overall: {
      type: String,
      trim: true
    },
    strengths: [{
      type: String,
      trim: true
    }],
    improvements: [{
      type: String,
      trim: true
    }],
    recommendations: [{
      type: String,
      trim: true
    }]
  },
  analytics: {
    correctAnswers: {
      type: Number,
      default: 0
    },
    wrongAnswers: {
      type: Number,
      default: 0
    },
    skippedAnswers: {
      type: Number,
      default: 0
    },
    averageTimePerQuestion: {
      type: Number,
      default: 0
    },
    difficultQuestions: [{
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Question'
    }],
    subjectWisePerformance: [{
      subject: String,
      score: Number,
      totalQuestions: Number,
      correctAnswers: Number
    }]
  }
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Virtual for accuracy
resultSchema.virtual('accuracy').get(function() {
  const totalQuestions = this.answers.length;
  if (totalQuestions === 0) return 0;
  return ((this.analytics.correctAnswers / totalQuestions) * 100).toFixed(2);
});

// Virtual for time efficiency
resultSchema.virtual('timeEfficiency').get(function() {
  if (!this.timing.totalTime) return 0;
  const averageTimePerQuestion = this.timing.totalTime / this.answers.length;
  // Efficiency based on optimal time (assume 1 minute per question is optimal)
  const optimalTime = 60; // seconds
  return Math.max(0, 100 - ((averageTimePerQuestion - optimalTime) / optimalTime * 100));
});

// Pre-save middleware to calculate derived fields
resultSchema.pre('save', function(next) {
  // Calculate percentage
  if (this.totalMarks > 0) {
    this.percentage = ((this.score / this.totalMarks) * 100);
  }

  // Determine if passed
  this.isPassed = this.score >= this.passingMarks;

  // Calculate grade
  this.grade = this.calculateGrade(this.percentage);

  // Calculate analytics
  this.calculateAnalytics();

  // Calculate total time if not set
  if (this.timing.startTime && this.timing.endTime && !this.timing.totalTime) {
    this.timing.totalTime = Math.floor((this.timing.endTime - this.timing.startTime) / 1000);
  }

  // Set proctoring risk level
  this.calculateProctoringRisk();

  next();
});

// Instance method to calculate grade
resultSchema.methods.calculateGrade = function(percentage) {
  if (percentage >= 95) return 'A+';
  if (percentage >= 90) return 'A';
  if (percentage >= 85) return 'B+';
  if (percentage >= 80) return 'B';
  if (percentage >= 75) return 'C+';
  if (percentage >= 70) return 'C';
  if (percentage >= 60) return 'D';
  return 'F';
};

// Instance method to calculate analytics
resultSchema.methods.calculateAnalytics = function() {
  const correctAnswers = this.answers.filter(answer => answer.isCorrect).length;
  const wrongAnswers = this.answers.filter(answer => !answer.isCorrect).length;
  const totalTime = this.answers.reduce((sum, answer) => sum + answer.timeSpent, 0);
  
  this.analytics.correctAnswers = correctAnswers;
  this.analytics.wrongAnswers = wrongAnswers;
  this.analytics.skippedAnswers = 0; // Will be calculated based on empty answers
  this.analytics.averageTimePerQuestion = this.answers.length > 0 ? totalTime / this.answers.length : 0;
};

// Instance method to calculate proctoring risk
resultSchema.methods.calculateProctoringRisk = function() {
  if (!this.proctoring.enabled) return;

  const violations = this.proctoring.violations;
  const highSeverityCount = violations.filter(v => v.severity === 'high').length;
  const mediumSeverityCount = violations.filter(v => v.severity === 'medium').length;
  const totalViolations = violations.length;

  if (highSeverityCount >= 3 || totalViolations >= 10) {
    this.proctoring.riskLevel = 'high';
  } else if (highSeverityCount >= 1 || mediumSeverityCount >= 3 || totalViolations >= 5) {
    this.proctoring.riskLevel = 'medium';
  } else {
    this.proctoring.riskLevel = 'low';
  }

  this.proctoring.suspiciousBehaviorCount = totalViolations;
};

// Instance method to add proctoring violation
resultSchema.methods.addProctoringViolation = function(violationData) {
  this.proctoring.violations.push({
    type: violationData.type,
    severity: violationData.severity || 'medium',
    description: violationData.description || '',
    screenshot: violationData.screenshot || '',
    timestamp: new Date()
  });
  
  this.calculateProctoringRisk();
  return this.save();
};

// Static method to get candidate statistics
resultSchema.statics.getCandidateStats = async function(candidateId, testId = null) {
  const matchQuery = { candidate: candidateId, status: 'completed' };
  if (testId) matchQuery.test = testId;

  const stats = await this.aggregate([
    { $match: matchQuery },
    {
      $group: {
        _id: '$candidate',
        totalTests: { $sum: 1 },
        averageScore: { $avg: '$score' },
        averagePercentage: { $avg: '$percentage' },
        highestScore: { $max: '$score' },
        lowestScore: { $min: '$score' },
        totalTimeTaken: { $sum: '$timing.totalTime' },
        passedTests: { $sum: { $cond: ['$isPassed', 1, 0] } },
        averageAccuracy: { $avg: '$analytics.correctAnswers' }
      }
    },
    {
      $project: {
        totalTests: 1,
        averageScore: { $round: ['$averageScore', 2] },
        averagePercentage: { $round: ['$averagePercentage', 2] },
        highestScore: 1,
        lowestScore: 1,
        totalTimeTaken: 1,
        passedTests: 1,
        passRate: { 
          $round: [{ 
            $multiply: [{ $divide: ['$passedTests', '$totalTests'] }, 100] 
          }, 2] 
        },
        averageAccuracy: { $round: ['$averageAccuracy', 2] }
      }
    }
  ]);

  return stats[0] || null;
};

// Static method to get test performance analytics
resultSchema.statics.getTestAnalytics = async function(testId) {
  const analytics = await this.aggregate([
    { $match: { test: new mongoose.Types.ObjectId(testId), status: 'completed' } },
    {
      $group: {
        _id: '$test',
        totalAttempts: { $sum: 1 },
        averageScore: { $avg: '$score' },
        averagePercentage: { $avg: '$percentage' },
        highestScore: { $max: '$score' },
        lowestScore: { $min: '$score' },
        averageTime: { $avg: '$timing.totalTime' },
        passCount: { $sum: { $cond: ['$isPassed', 1, 0] } },
        gradeDistribution: {
          $push: '$grade'
        }
      }
    },
    {
      $project: {
        totalAttempts: 1,
        averageScore: { $round: ['$averageScore', 2] },
        averagePercentage: { $round: ['$averagePercentage', 2] },
        highestScore: 1,
        lowestScore: 1,
        averageTime: { $round: ['$averageTime', 0] },
        passRate: { 
          $round: [{ 
            $multiply: [{ $divide: ['$passCount', '$totalAttempts'] }, 100] 
          }, 2] 
        },
        gradeDistribution: 1
      }
    }
  ]);

  return analytics[0] || null;
};

// Indexes for better query performance
resultSchema.index({ test: 1, candidate: 1 });
resultSchema.index({ candidate: 1, status: 1 });
resultSchema.index({ test: 1, status: 1 });
resultSchema.index({ createdAt: -1 });
resultSchema.index({ score: -1 });
resultSchema.index({ percentage: -1 });
resultSchema.index({ 'timing.startTime': 1 });
resultSchema.index({ 'proctoring.riskLevel': 1 });

const Result = mongoose.model('Result', resultSchema);

export default Result;