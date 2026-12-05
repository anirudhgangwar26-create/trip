import mongoose from 'mongoose';
import { QUESTION_DIFFICULTY, QUESTION_TYPES } from '../config/constants.js';

const questionSchema = new mongoose.Schema(
  {
    questionText: {
      type: String,
      required: [true, 'questionText is required'],
      trim: true,
    },
    questionType: {
      type: String,
      required: [true, 'questionType is required'],
      enum: {
        values: Object.values(QUESTION_TYPES),
        message: 'Invalid questionType: {VALUE}',
      },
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
    marks: {
      type: Number,
      required: [true, 'marks is required'],
      min: [0.5, 'Marks must be at least 0.5'],
    },
    difficulty: {
      type: String,
      enum: {
        values: Object.values(QUESTION_DIFFICULTY),
        message: 'Invalid difficulty: {VALUE}',
      },
      default: QUESTION_DIFFICULTY.MEDIUM,
    },
    topic: {
      type: String,
      trim: true,
      default: '',
    },
    explanation: {
      type: String,
      trim: true,
      default: '',
    },
    isActive: {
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
    collection: 'questions',
  }
);

questionSchema.index({ subjectId: 1 });
questionSchema.index({ schoolId: 1, subjectId: 1, isActive: 1 });
questionSchema.index({ schoolId: 1, createdBy: 1, difficulty: 1 });

const Question = mongoose.model('Question', questionSchema);
export default Question;
