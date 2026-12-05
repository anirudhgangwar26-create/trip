import mongoose from 'mongoose';

const yearSchema = new mongoose.Schema(
  {
    schoolId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'School',
      required: [true, 'schoolId is required'],
    },
    departmentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Department',
      required: [true, 'departmentId is required'],
    },
    name: {
      type: String,
      required: [true, 'Year name is required (e.g., FY, SY, TY, Final)'],
      trim: true,
      maxlength: [50, 'Year name cannot exceed 50 characters'],
    },
    order: {
      type: Number,
      required: [true, 'Year order is required'],
      min: [1, 'Order must be at least 1'],
    },
  },
  {
    timestamps: true,
    collection: 'years',
  }
);

yearSchema.index({ schoolId: 1, departmentId: 1, name: 1 }, { unique: true });
yearSchema.index({ schoolId: 1, departmentId: 1, order: 1 });

const Year = mongoose.model('Year', yearSchema);
export default Year;
