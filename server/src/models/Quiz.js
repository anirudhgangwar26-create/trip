import mongoose from 'mongoose';
import { QUIZ_STATUS } from '../config/constants.js';

const quizSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Quiz title is required'],
      trim: true,
      maxlength: [180, 'Quiz title cannot exceed 180 characters'],
    },
    description: {
      type: String,
      trim: true,
      default: '',
    },
    subjectId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Subject',
      required: [true, 'subjectId is required'],
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'createdBy is required'],
    },
    classIds: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Class',
      },
    ],
    questionIds: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Question',
      },
    ],
    totalMarks: {
      type: Number,
      required: [true, 'totalMarks is required'],
      min: [0, 'totalMarks cannot be negative'],
    },
    duration: {
      type: Number,
      required: [true, 'Duration in minutes is required'],
      min: [1, 'Duration must be at least 1 minute'],
    },
    attemptLimit: {
      type: Number,
      required: [true, 'attemptLimit is required'],
      min: [1, 'Attempt limit must be at least 1'],
      default: 1,
    },
    negativeMarking: {
      type: Boolean,
      default: false,
    },
    negativeMarkValue: {
      type: Number,
      default: 0,
      min: [0, 'negativeMarkValue cannot be negative'],
    },
    startTime: {
      type: Date,
      required: [true, 'startTime is required'],
    },
    endTime: {
      type: Date,
      required: [true, 'endTime is required'],
    },
    status: {
      type: String,
      enum: {
        values: Object.values(QUIZ_STATUS),
        message: 'Invalid quiz status: {VALUE}',
      },
      default: QUIZ_STATUS.DRAFT,
    },
    shuffleQuestions: {
      type: Boolean,
      default: false,
    },
    shuffleOptions: {
      type: Boolean,
      default: false,
    },
    showResults: {
      type: Boolean,
      default: true,
    },
    schoolId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'School',
      required: [true, 'schoolId is required'],
    },
  },
  {
    timestamps: true,
    collection: 'quizzes',
  }
);

quizSchema.pre('validate', function validateQuizRules() {
  if (this.startTime && this.endTime && this.endTime <= this.startTime) {
    this.invalidate('endTime', 'endTime must be later than startTime');
  }
  if (!this.negativeMarking) {
    this.negativeMarkValue = 0;
  }
});

quizSchema.index({ createdBy: 1 });
quizSchema.index({ classIds: 1 });
quizSchema.index({ status: 1 });
quizSchema.index({ schoolId: 1, status: 1, startTime: 1, endTime: 1 });
quizSchema.index({ schoolId: 1, createdBy: 1 });
quizSchema.index({ schoolId: 1, classIds: 1, status: 1 });

const Quiz = mongoose.model('Quiz', quizSchema);
export default Quiz;
