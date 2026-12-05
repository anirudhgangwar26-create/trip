import { SITE_CONTENT_TYPES, USER_ROLES } from '../config/constants.js';
import Attempt from '../models/Attempt.js';
import Faq from '../models/Faq.js';
import Quiz from '../models/Quiz.js';
import School from '../models/School.js';
import SiteContent from '../models/SiteContent.js';
import User from '../models/User.js';
import { ApiError } from '../utils/ApiError.js';
import { ApiResponse } from '../utils/ApiResponse.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const getPublicLandingContent = asyncHandler(async (_req, res) => {
  const [contentItems, faqs, totalSchools, totalStudents, totalQuizzes, totalAttempts] =
    await Promise.all([
      SiteContent.find({ isActive: true }).sort({ order: 1, createdAt: 1 }),
      Faq.find({ isActive: true }).sort({ order: 1, createdAt: 1 }),
      School.countDocuments({ isActive: true }),
      User.countDocuments({ role: USER_ROLES.STUDENT, isActive: true }),
      Quiz.countDocuments({ status: 'published' }),
      Attempt.countDocuments(),
    ]);

  const grouped = {
    carousel: contentItems.filter((c) => c.sectionType === SITE_CONTENT_TYPES.CAROUSEL),
    intro: contentItems.filter((c) => c.sectionType === SITE_CONTENT_TYPES.INTRO),
    features: contentItems.filter((c) => c.sectionType === SITE_CONTENT_TYPES.FEATURE),
    testimonials: contentItems.filter((c) => c.sectionType === SITE_CONTENT_TYPES.TESTIMONIAL),
  };

  res.status(200).json(
    new ApiResponse(
      200,
      {
        ...grouped,
        faqs,
        stats: {
          schools: totalSchools,
          students: totalStudents,
          quizzes: totalQuizzes,
          attempts: totalAttempts,
        },
      },
      'Landing content fetched'
    )
  );
});

export const listAllSiteContent = asyncHandler(async (req, res) => {
  const filter = {};
  if (req.query.sectionType) {
    filter.sectionType = req.query.sectionType;
  }
  const items = await SiteContent.find(filter).sort({ sectionType: 1, order: 1 });
  res.status(200).json(new ApiResponse(200, items, 'Site content items fetched'));
});

export const createSiteContent = asyncHandler(async (req, res) => {
  const item = await SiteContent.create(req.body);
  res.status(201).json(new ApiResponse(201, item, 'Site content created successfully'));
});

export const updateSiteContent = asyncHandler(async (req, res) => {
  const item = await SiteContent.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true,
  });
  if (!item) {
    throw new ApiError(404, 'Site content item not found.');
  }
  res.status(200).json(new ApiResponse(200, item, 'Site content updated successfully'));
});

export const deleteSiteContent = asyncHandler(async (req, res) => {
  const deleted = await SiteContent.findByIdAndDelete(req.params.id);
  if (!deleted) {
    throw new ApiError(404, 'Site content item not found.');
  }
  res.status(200).json(new ApiResponse(200, null, 'Site content deleted successfully'));
});
