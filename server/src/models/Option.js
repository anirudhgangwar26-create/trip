import mongoose from 'mongoose';

const optionSchema = new mongoose.Schema(
  {
    questionId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Question',
      required: [true, 'questionId is required'],
    },
    optionText: {
      type: String,
      required: [true, 'optionText is required'],
      trim: true,
    },
    isCorrect: {
      type: Boolean,
      required: true,
      default: false,
    },
    order: {
      type: Number,
      required: [true, 'order is required'],
      min: [1, 'Order must be at least 1'],
    },
  },
  {
    timestamps: true,
    collection: 'options',
  }
);

optionSchema.index({ questionId: 1 });
optionSchema.index({ questionId: 1, order: 1 });

const Option = mongoose.model('Option', optionSchema);
export default Option;
