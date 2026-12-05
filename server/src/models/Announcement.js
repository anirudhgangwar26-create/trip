import mongoose from 'mongoose';
import { ANNOUNCEMENT_PRIORITY, ANNOUNCEMENT_SCOPE } from '../config/constants.js';

const announcementSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Announcement title is required'],
      trim: true,
      maxlength: [180, 'Title cannot exceed 180 characters'],
    },
    content: {
      type: String,
      required: [true, 'Announcement content is required'],
      trim: true,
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
    priority: {
      type: String,
      enum: {
        values: Object.values(ANNOUNCEMENT_PRIORITY),
        message: 'Invalid priority: {VALUE}',
      },
      default: ANNOUNCEMENT_PRIORITY.MEDIUM,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
    publishAt: {
      type: Date,
      default: Date.now,
    },
    expiresAt: {
      type: Date,
      default: null,
    },
    schoolId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'School',
      default: null,
    },
    scope: {
      type: String,
      required: true,
      enum: {
        values: Object.values(ANNOUNCEMENT_SCOPE),
        message: 'Invalid scope: {VALUE}',
      },
      default: ANNOUNCEMENT_SCOPE.CLASS,
    },
  },
  {
    timestamps: true,
    collection: 'announcements',
  }
);

announcementSchema.pre('validate', function validateAnnouncementScope() {
  if (this.scope === ANNOUNCEMENT_SCOPE.PLATFORM) {
    this.schoolId = null;
    this.classIds = [];
  } else if (!this.schoolId) {
    this.invalidate('schoolId', 'schoolId is required for school and class announcements');
  }
  if (this.scope === ANNOUNCEMENT_SCOPE.SCHOOL) {
    this.classIds = [];
  }
  if (this.scope === ANNOUNCEMENT_SCOPE.CLASS && (!this.classIds || this.classIds.length === 0)) {
    this.invalidate('classIds', 'At least one target classId is required for class-scoped announcements');
  }
  if (this.expiresAt && this.publishAt && this.expiresAt <= this.publishAt) {
    this.invalidate('expiresAt', 'expiresAt must be later than publishAt');
  }
});

announcementSchema.index({ scope: 1, isActive: 1, publishAt: -1 });
announcementSchema.index({ schoolId: 1, scope: 1, isActive: 1 });
announcementSchema.index({ schoolId: 1, classIds: 1, isActive: 1 });

const Announcement = mongoose.model('Announcement', announcementSchema);
export default Announcement;
