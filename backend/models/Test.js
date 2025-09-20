import mongoose from 'mongoose';

const testSchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, 'Please provide a test title'],
    trim: true,
    maxlength: [100, 'Test title cannot exceed 100 characters']
  },
  description: {
    type: String,
    required: [true, 'Please provide a test description'],
    maxlength: [500, 'Description cannot exceed 500 characters']
  },
  subject: {
    type: String,
    required: [true, 'Please specify the subject'],
    trim: true
  },
  category: {
    type: String,
    required: true,
    enum: ['Academic', 'Professional', 'Certification', 'Practice', 'Assessment'],
    default: 'Academic'
  },
  difficulty: {
    type: String,
    required: true,
    enum: ['Beginner', 'Intermediate', 'Advanced', 'Expert'],
    default: 'Intermediate'
  },
  creator: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  questions: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Question'
  }],
  duration: {
    type: Number, // Duration in minutes
    required: [true, 'Please specify test duration'],
    min: [1, 'Duration must be at least 1 minute']
  },
  totalMarks: {
    type: Number,
    required: true,
    min: [1, 'Total marks must be at least 1']
  },
  passingMarks: {
    type: Number,
    required: true,
    min: [0, 'Passing marks cannot be negative']
  },
  settings: {
    isPublic: {
      type: Boolean,
      default: false
    },
    allowReview: {
      type: Boolean,
      default: true
    },
    showResults: {
      type: Boolean,
      default: true
    },
    showCorrectAnswers: {
      type: Boolean,
      default: false
    },
    randomizeQuestions: {
      type: Boolean,
      default: false
    },
    randomizeOptions: {
      type: Boolean,
      default: false
    },
    allowBackNavigation: {
      type: Boolean,
      default: true
    },
    webcamRequired: {
      type: Boolean,
      default: false
    },
    fullScreenRequired: {
      type: Boolean,
      default: false
    },
    maxAttempts: {
      type: Number,
      default: 1,
      min: [1, 'Max attempts must be at least 1']
    }
  },
  schedule: {
    startDate: {
      type: Date,
      required: true
    },
    endDate: {
      type: Date,
      required: true
    },
    timezone: {
      type: String,
      default: 'UTC'
    }
  },
  instructions: {
    type: String,
    maxlength: [2000, 'Instructions cannot exceed 2000 characters']
  },
  tags: [{
    type: String,
    trim: true
  }],
  assignedCandidates: [{
    candidate: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    assignedAt: {
      type: Date,
      default: Date.now
    },
    attempts: {
      type: Number,
      default: 0
    },
    maxAttempts: {
      type: Number,
      default: 1
    }
  }],
  status: {
    type: String,
    enum: ['draft', 'scheduled', 'active', 'completed', 'archived'],
    default: 'draft'
  },
  results: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Result'
  }],
  analytics: {
    totalAttempts: {
      type: Number,
      default: 0
    },
    completedAttempts: {
      type: Number,
      default: 0
    },
    averageScore: {
      type: Number,
      default: 0
    },
    averageTime: {
      type: Number,
      default: 0
    },
    passRate: {
      type: Number,
      default: 0
    }
  },
  proctoring: {
    enabled: {
      type: Boolean,
      default: false
    },
    settings: {
      faceDetection: {
        type: Boolean,
        default: false
      },
      multiplePersonDetection: {
        type: Boolean,
        default: false
      },
      mobilePhoneDetection: {
        type: Boolean,
        default: false
      },
      tabSwitchDetection: {
        type: Boolean,
        default: false
      },
      copyPasteDetection: {
        type: Boolean,
        default: false
      }
    },
    alerts: [{
      type: {
        type: String,
        enum: ['face_not_detected', 'multiple_faces', 'tab_switch', 'mobile_detected', 'copy_paste']
      },
      candidate: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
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
      description: String
    }]
  },
  isActive: {
    type: Boolean,
    default: true
  }
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Virtual for question count
testSchema.virtual('questionCount').get(function() {
  return this.questions ? this.questions.length : 0;
});

// Virtual for active candidates count
testSchema.virtual('activeCandidatesCount').get(function() {
  return this.assignedCandidates ? this.assignedCandidates.length : 0;
});

// Virtual for completion rate
testSchema.virtual('completionRate').get(function() {
  if (this.analytics.totalAttempts === 0) return 0;
  return (this.analytics.completedAttempts / this.analytics.totalAttempts * 100).toFixed(2);
});

// Pre-save middleware to calculate total marks
testSchema.pre('save', async function(next) {
  if (this.isModified('questions') && this.questions.length > 0) {
    const Question = mongoose.model('Question');
    const questions = await Question.find({ _id: { $in: this.questions } });
    this.totalMarks = questions.reduce((total, question) => total + question.marks, 0);
  }
  next();
});

// Pre-save middleware to update status based on schedule
testSchema.pre('save', function(next) {
  const now = new Date();
  const startDate = new Date(this.schedule.startDate);
  const endDate = new Date(this.schedule.endDate);

  if (this.status === 'scheduled') {
    if (now >= startDate && now <= endDate) {
      this.status = 'active';
    } else if (now > endDate) {
      this.status = 'completed';
    }
  }
  next();
});

// Instance method to check if test is available for candidate
testSchema.methods.isAvailableFor = function(candidateId) {
  if (this.status !== 'active') return false;
  
  const now = new Date();
  const startDate = new Date(this.schedule.startDate);
  const endDate = new Date(this.schedule.endDate);
  
  if (now < startDate || now > endDate) return false;

  // Check if candidate is assigned (if not public)
  if (!this.settings.isPublic) {
    const assignment = this.assignedCandidates.find(
      assign => assign.candidate.toString() === candidateId.toString()
    );
    if (!assignment) return false;
    if (assignment.attempts >= assignment.maxAttempts) return false;
  }

  return true;
};

// Instance method to add proctoring alert
testSchema.methods.addProctoringAlert = function(alertData) {
  this.proctoring.alerts.push({
    type: alertData.type,
    candidate: alertData.candidate,
    severity: alertData.severity || 'medium',
    description: alertData.description || '',
    timestamp: new Date()
  });
  return this.save();
};

// Static method to get test statistics
testSchema.statics.getTestStats = async function(testId) {
  const stats = await this.aggregate([
    { $match: { _id: new mongoose.Types.ObjectId(testId) } },
    {
      $lookup: {
        from: 'results',
        localField: '_id',
        foreignField: 'test',
        as: 'results'
      }
    },
    {
      $project: {
        title: 1,
        totalQuestions: { $size: '$questions' },
        totalCandidates: { $size: '$assignedCandidates' },
        totalAttempts: { $size: '$results' },
        completedAttempts: {
          $size: {
            $filter: {
              input: '$results',
              as: 'result',
              cond: { $eq: ['$$result.status', 'completed'] }
            }
          }
        },
        averageScore: { $avg: '$results.score' },
        highestScore: { $max: '$results.score' },
        lowestScore: { $min: '$results.score' },
        passRate: {
          $multiply: [
            {
              $divide: [
                {
                  $size: {
                    $filter: {
                      input: '$results',
                      as: 'result',
                      cond: { $gte: ['$$result.score', '$passingMarks'] }
                    }
                  }
                },
                { $size: '$results' }
              ]
            },
            100
          ]
        }
      }
    }
  ]);

  return stats[0] || null;
};

// Indexes for better query performance
testSchema.index({ creator: 1 });
testSchema.index({ status: 1 });
testSchema.index({ 'schedule.startDate': 1, 'schedule.endDate': 1 });
testSchema.index({ subject: 1 });
testSchema.index({ category: 1 });
testSchema.index({ createdAt: -1 });
testSchema.index({ 'assignedCandidates.candidate': 1 });

const Test = mongoose.model('Test', testSchema);

export default Test;