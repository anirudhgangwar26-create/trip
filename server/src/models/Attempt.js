import mongoose from 'mongoose';
import { ATTEMPT_STATUS, QUESTION_TYPES } from '../config/constants.js';

const responseSchema = new mongoose.Schema(
  {
    questionId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Question',
      required: true,
    },
    selectedOptionId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Option',
      default: null,
    },
    isCorrect: {
      type: Boolean,
      default: false,
    },
    marksAwarded: {
      type: Number,
      default: 0,
    },
    markedForReview: {
      type: Boolean,
      default: false,
    },
  },
  { _id: false }
);

const snapshotOptionSchema = new mongoose.Schema(
  {
    optionId: {
      type: mongoose.Schema.Types.ObjectId,
      required: true,
    },
    optionText: {
      type: String,
      required: true,
    },
    isCorrect: {
      type: Boolean,
      required: true,
    },
    order: {
      type: Number,
      required: true,
    },
  },
  { _id: false }
);

const questionSnapshotSchema = new mongoose.Schema(
  {
    questionId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Question',
      required: true,
    },
    questionText: {
      type: String,
      required: true,
    },
    questionType: {
      type: String,
      enum: Object.values(QUESTION_TYPES),
      required: true,
    },
    marks: {
      type: Number,
      required: true,
    },
    explanation: {
      type: String,
      default: '',
    },
    options: {
      type: [snapshotOptionSchema],
      default: [],
    },
  },
  { _id: false }
);

const attemptSchema = new mongoose.Schema(
  {
    studentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'studentId is required'],
    },
    quizId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Quiz',
      required: [true, 'quizId is required'],
    },
    attemptNumber: {
      type: Number,
      required: [true, 'attemptNumber is required'],
      min: [1, 'attemptNumber must be at least 1'],
    },
    startedAt: {
      type: Date,
      required: true,
      default: Date.now,
    },
    submittedAt: {
      type: Date,
      default: null,
    },
    status: {
      type: String,
      enum: {
        values: Object.values(ATTEMPT_STATUS),
        message: 'Invalid attempt status: {VALUE}',
      },
      default: ATTEMPT_STATUS.IN_PROGRESS,
    },
    responses: {
      type: [responseSchema],
      default: [],
    },
    timeTaken: {
      type: Number,
      default: 0,
      min: [0, 'timeTaken cannot be negative'],
    },
    questionSnapshots: {
      type: [questionSnapshotSchema],
      default: [],
    },
    schoolId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'School',
      required: [true, 'schoolId is required'],
    },
  },
  {
    timestamps: true,
    collection: 'attempts',
  }
);

attemptSchema.index({ studentId: 1, quizId: 1, attemptNumber: 1 }, { unique: true });
attemptSchema.index({ schoolId: 1, quizId: 1, studentId: 1 });
attemptSchema.index({ schoolId: 1, status: 1 });

const Attempt = mongoose.model('Attempt', attemptSchema);
export default Attempt;
