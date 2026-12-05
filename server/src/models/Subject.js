import mongoose from 'mongoose';

const subjectSchema = new mongoose.Schema(
  {
    subjectName: {
      type: String,
      required: [true, 'Subject name is required'],
      trim: true,
      maxlength: [120, 'Subject name cannot exceed 120 characters'],
    },
    subjectCode: {
      type: String,
      required: [true, 'Subject code is required'],
      uppercase: true,
      trim: true,
      maxlength: [30, 'Subject code cannot exceed 30 characters'],
    },
    description: {
      type: String,
      trim: true,
      default: '',
    },
    teacherIds: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
      },
    ],
    classIds: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Class',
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
      default: null,
    },
    yearId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Year',
      default: null,
    },
  },
  {
    timestamps: true,
    collection: 'subjects',
  }
);

subjectSchema.index({ schoolId: 1, subjectCode: 1 }, { unique: true });
subjectSchema.index({ schoolId: 1, departmentId: 1, yearId: 1 });
subjectSchema.index({ schoolId: 1, teacherIds: 1 });
subjectSchema.index({ schoolId: 1, classIds: 1 });

const Subject = mongoose.model('Subject', subjectSchema);
export default Subject;
