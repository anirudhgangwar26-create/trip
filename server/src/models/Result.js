import mongoose from 'mongoose';

const resultSchema = new mongoose.Schema(
  {
    attemptId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Attempt',
      required: [true, 'attemptId is required'],
      unique: true,
    },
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
    totalMarks: {
      type: Number,
      required: [true, 'totalMarks is required'],
      min: [0, 'totalMarks cannot be negative'],
    },
    obtainedMarks: {
      type: Number,
      required: [true, 'obtainedMarks is required'],
    },
    percentage: {
      type: Number,
      required: [true, 'percentage is required'],
    },
    correctAnswers: {
      type: Number,
      required: [true, 'correctAnswers is required'],
      min: [0, 'correctAnswers cannot be negative'],
    },
    wrongAnswers: {
      type: Number,
      required: [true, 'wrongAnswers is required'],
      min: [0, 'wrongAnswers cannot be negative'],
    },
    unanswered: {
      type: Number,
      required: [true, 'unanswered is required'],
      min: [0, 'unanswered cannot be negative'],
    },
    grade: {
      type: String,
      required: [true, 'grade is required'],
      trim: true,
    },
    evaluatedAt: {
      type: Date,
      required: true,
      default: Date.now,
    },
    schoolId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'School',
      required: [true, 'schoolId is required'],
    },
  },
  {
    timestamps: true,
    collection: 'results',
  }
);

resultSchema.index({ attemptId: 1 }, { unique: true });
resultSchema.index({ schoolId: 1, quizId: 1, obtainedMarks: -1 });
resultSchema.index({ schoolId: 1, studentId: 1, evaluatedAt: -1 });

const Result = mongoose.model('Result', resultSchema);
export default Result;
