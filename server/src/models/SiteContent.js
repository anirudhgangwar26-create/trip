import mongoose from 'mongoose';
import { SITE_CONTENT_TYPES } from '../config/constants.js';

const siteContentSchema = new mongoose.Schema(
  {
    sectionType: {
      type: String,
      required: [true, 'sectionType is required'],
      enum: {
        values: Object.values(SITE_CONTENT_TYPES),
        message: 'Invalid sectionType: {VALUE}',
      },
      default: SITE_CONTENT_TYPES.CAROUSEL,
    },
    title: {
      type: String,
      required: [true, 'Title is required'],
      trim: true,
      maxlength: [160, 'Title cannot exceed 160 characters'],
    },
    subtitle: {
      type: String,
      trim: true,
      default: '',
    },
    description: {
      type: String,
      trim: true,
      default: '',
    },
    imageUrl: {
      type: String,
      trim: true,
      default: '',
    },
    ctaText: {
      type: String,
      trim: true,
      default: '',
    },
    ctaLink: {
      type: String,
      trim: true,
      default: '/login',
    },
    iconName: {
      type: String,
      trim: true,
      default: '',
    },
    authorName: {
      type: String,
      trim: true,
      default: '',
    },
    authorRole: {
      type: String,
      trim: true,
      default: '',
    },
    order: {
      type: Number,
      default: 0,
      min: [0, 'Order cannot be negative'],
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
    collection: 'siteContent',
  }
);

siteContentSchema.index({ sectionType: 1, isActive: 1, order: 1 });

const SiteContent = mongoose.model('SiteContent', siteContentSchema);
export default SiteContent;
