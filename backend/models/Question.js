import mongoose from 'mongoose';

const questionSchema = new mongoose.Schema({
  question: {
    type: String,
    required: [true, 'Please provide a question'],
    trim: true,
    maxlength: [1000, 'Question cannot exceed 1000 characters']
  },
  type: {
    type: String,
    required: true,
    enum: ['multiple-choice', 'single-choice', 'true-false', 'short-answer', 'essay'],
    default: 'multiple-choice'
  },
  options: [{
    text: {
      type: String,
      required: true,
      trim: true,
      maxlength: [500, 'Option text cannot exceed 500 characters']
    },
    isCorrect: {
      type: Boolean,
      default: false
    }
  }],
  correctAnswer: {
    type: String, // For short-answer and essay questions
    trim: true
  },
  explanation: {
    type: String,
    trim: true,
    maxlength: [1000, 'Explanation cannot exceed 1000 characters']
  },
  marks: {
    type: Number,
    required: [true, 'Please specify marks for this question'],
    min: [0.5, 'Marks must be at least 0.5'],
    default: 1
  },
  difficulty: {
    type: String,
    required: true,
    enum: ['Easy', 'Medium', 'Hard'],
    default: 'Medium'
  },
  subject: {
    type: String,
    required: [true, 'Please specify the subject'],
    trim: true
  },
  topic: {
    type: String,
    required: [true, 'Please specify the topic'],
    trim: true
  },
  subtopic: {
    type: String,
    trim: true
  },
  category: {
    type: String,
    required: true,
    enum: ['Academic', 'Professional', 'Certification', 'Practice'],
    default: 'Academic'
  },
  tags: [{
    type: String,
    trim: true
  }],
  creator: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  media: {
    image: {
      url: String,
      alt: String,
      filename: String
    },
    video: {
      url: String,
      filename: String
    },
    audio: {
      url: String,
      filename: String
    }
  },
  timeLimit: {
    type: Number, // Time limit in seconds for this question
    min: [0, 'Time limit cannot be negative']
  },
  isPublic: {
    type: Boolean,
    default: false
  },
  usage: {
    timesUsed: {
      type: Number,
      default: 0
    },
    tests: [{
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Test'
    }]
  },
  statistics: {
    totalAttempts: {
      type: Number,
      default: 0
    },
    correctAttempts: {
      type: Number,
      default: 0
    },
    averageTime: {
      type: Number,
      default: 0
    }
  },
  isActive: {
    type: Boolean,
    default: true
  },
  lastModified: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Virtual for success rate
questionSchema.virtual('successRate').get(function() {
  if (this.statistics.totalAttempts === 0) return 0;
  return ((this.statistics.correctAttempts / this.statistics.totalAttempts) * 100).toFixed(2);
});

// Virtual for difficulty score
questionSchema.virtual('difficultyScore').get(function() {
  const successRate = this.successRate;
  if (successRate >= 70) return 'Easy';
  if (successRate >= 40) return 'Medium';
  return 'Hard';
});

// Pre-save middleware to validate options based on question type
questionSchema.pre('save', function(next) {
  if (this.type === 'multiple-choice' || this.type === 'single-choice') {
    if (!this.options || this.options.length < 2) {
      return next(new Error('Multiple choice questions must have at least 2 options'));
    }

    const correctOptions = this.options.filter(option => option.isCorrect);
    
    if (this.type === 'single-choice' && correctOptions.length !== 1) {
      return next(new Error('Single choice questions must have exactly one correct answer'));
    }
    
    if (this.type === 'multiple-choice' && correctOptions.length < 1) {
      return next(new Error('Multiple choice questions must have at least one correct answer'));
    }
  }

  if (this.type === 'true-false') {
    if (!this.options || this.options.length !== 2) {
      this.options = [
        { text: 'True', isCorrect: false },
        { text: 'False', isCorrect: false }
      ];
    }
    
    const correctOptions = this.options.filter(option => option.isCorrect);
    if (correctOptions.length !== 1) {
      return next(new Error('True/False questions must have exactly one correct answer'));
    }
  }

  if (this.type === 'short-answer' || this.type === 'essay') {
    if (!this.correctAnswer && !this.explanation) {
      return next(new Error('Short answer and essay questions must have either a correct answer or explanation'));
    }
  }

  this.lastModified = Date.now();
  next();
});

// Instance method to check if answer is correct
questionSchema.methods.checkAnswer = function(userAnswer) {
  switch (this.type) {
    case 'single-choice':
    case 'true-false':
      const correctOption = this.options.find(option => option.isCorrect);
      return correctOption && correctOption.text.toLowerCase() === userAnswer.toLowerCase();
    
    case 'multiple-choice':
      if (!Array.isArray(userAnswer)) return false;
      const correctOptions = this.options.filter(option => option.isCorrect);
      const correctTexts = correctOptions.map(option => option.text.toLowerCase()).sort();
      const userTexts = userAnswer.map(answer => answer.toLowerCase()).sort();
      return JSON.stringify(correctTexts) === JSON.stringify(userTexts);
    
    case 'short-answer':
      if (!this.correctAnswer) return null; // Needs manual evaluation
      return this.correctAnswer.toLowerCase().trim() === userAnswer.toLowerCase().trim();
    
    case 'essay':
      return null; // Always needs manual evaluation
    
    default:
      return false;
  }
};

// Instance method to update statistics
questionSchema.methods.updateStatistics = async function(isCorrect, timeSpent) {
  this.statistics.totalAttempts += 1;
  if (isCorrect) {
    this.statistics.correctAttempts += 1;
  }
  
  // Update average time
  if (timeSpent > 0) {
    const currentAverage = this.statistics.averageTime || 0;
    const totalAttempts = this.statistics.totalAttempts;
    this.statistics.averageTime = ((currentAverage * (totalAttempts - 1)) + timeSpent) / totalAttempts;
  }
  
  return await this.save();
};

// Static method to get questions by filters
questionSchema.statics.getQuestionsByFilters = function(filters) {
  const query = { isActive: true };
  
  if (filters.subject) query.subject = new RegExp(filters.subject, 'i');
  if (filters.topic) query.topic = new RegExp(filters.topic, 'i');
  if (filters.difficulty) query.difficulty = filters.difficulty;
  if (filters.type) query.type = filters.type;
  if (filters.category) query.category = filters.category;
  if (filters.tags && filters.tags.length > 0) {
    query.tags = { $in: filters.tags };
  }
  if (filters.creator) query.creator = filters.creator;
  
  return this.find(query).sort({ createdAt: -1 });
};

// Static method to get random questions
questionSchema.statics.getRandomQuestions = function(count, filters = {}) {
  const matchQuery = { isActive: true, ...filters };
  
  return this.aggregate([
    { $match: matchQuery },
    { $sample: { size: count } },
    {
      $lookup: {
        from: 'users',
        localField: 'creator',
        foreignField: '_id',
        as: 'creator'
      }
    },
    {
      $unwind: '$creator'
    },
    {
      $project: {
        'creator.password': 0
      }
    }
  ]);
};

// Indexes for better query performance
questionSchema.index({ subject: 1, topic: 1 });
questionSchema.index({ difficulty: 1 });
questionSchema.index({ type: 1 });
questionSchema.index({ category: 1 });
questionSchema.index({ tags: 1 });
questionSchema.index({ creator: 1 });
questionSchema.index({ isActive: 1 });
questionSchema.index({ createdAt: -1 });
questionSchema.index({ 'statistics.successRate': 1 });

const Question = mongoose.model('Question', questionSchema);

export default Question;