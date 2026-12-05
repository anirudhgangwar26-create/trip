import mongoose from 'mongoose';

const divisionSchema = new mongoose.Schema(
  {
    schoolId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'School',
      required: [true, 'schoolId is required'],
    },
    yearId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Year',
      required: [true, 'yearId is required'],
    },
    name: {
      type: String,
      required: [true, 'Division name is required (e.g., A, B, C)'],
      uppercase: true,
      trim: true,
      maxlength: [20, 'Division name cannot exceed 20 characters'],
    },
  },
  {
    timestamps: true,
    collection: 'divisions',
  }
);

divisionSchema.index({ schoolId: 1, yearId: 1, name: 1 }, { unique: true });

const Division = mongoose.model('Division', divisionSchema);
export default Division;
