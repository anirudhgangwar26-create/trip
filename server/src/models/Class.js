import mongoose from 'mongoose';

const classSchema = new mongoose.Schema(
  {
    className: {
      type: String,
      required: [true, 'Class name is required'],
      trim: true,
      maxlength: [100, 'Class name cannot exceed 100 characters'],
    },
    semester: {
      type: Number,
      required: [true, 'Semester is required'],
      min: [1, 'Semester must be at least 1'],
      max: [16, 'Semester cannot exceed 16'],
    },
    division: {
      type: String,
      required: [true, 'Division is required'],
      trim: true,
    },
    academicYear: {
      type: String,
      required: [true, 'Academic year is required (e.g., 2025-26)'],
      trim: true,
    },
    teacherIds: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
      },
    ],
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
    yearId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Year',
      required: [true, 'yearId is required'],
    },
    divisionId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Division',
      required: [true, 'divisionId is required'],
    },
  },
  {
    timestamps: true,
    collection: 'classes',
  }
);

classSchema.index(
  { schoolId: 1, departmentId: 1, yearId: 1, divisionId: 1, academicYear: 1 },
  { unique: true }
);
classSchema.index({ schoolId: 1, teacherIds: 1 });

const Class = mongoose.model('Class', classSchema);
export default Class;
