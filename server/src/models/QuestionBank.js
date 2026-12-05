import mongoose from 'mongoose';

const questionBankSchema = new mongoose.Schema(
  {
    bankName: {
      type: String,
      required: [true, 'bankName is required'],
      trim: true,
      maxlength: [150, 'bankName cannot exceed 150 characters'],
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
    questionIds: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Question',
      },
    ],
    isPublic: {
      type: Boolean,
      default: false,
    },
    schoolId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'School',
      required: [true, 'schoolId is required'],
    },
  },
  {
    timestamps: true,
    collection: 'questionBanks',
  }
);

questionBankSchema.index({ schoolId: 1, subjectId: 1, isPublic: 1 });
questionBankSchema.index({ schoolId: 1, createdBy: 1 });

const QuestionBank = mongoose.model('QuestionBank', questionBankSchema);
export default QuestionBank;
