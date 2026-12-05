import Faq from '../models/Faq.js';
import { ApiError } from '../utils/ApiError.js';
import { ApiResponse } from '../utils/ApiResponse.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const listPublicFaqs = asyncHandler(async (_req, res) => {
  const faqs = await Faq.find({ isActive: true }).sort({ order: 1, createdAt: 1 });
  res.status(200).json(new ApiResponse(200, faqs, 'FAQs fetched'));
});

export const listAllFaqs = asyncHandler(async (_req, res) => {
  const faqs = await Faq.find().sort({ order: 1, createdAt: 1 });
  res.status(200).json(new ApiResponse(200, faqs, 'All FAQs fetched'));
});

export const createFaq = asyncHandler(async (req, res) => {
  const faq = await Faq.create(req.body);
  res.status(201).json(new ApiResponse(201, faq, 'FAQ created successfully'));
});

export const updateFaq = asyncHandler(async (req, res) => {
  const faq = await Faq.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true,
  });
  if (!faq) {
    throw new ApiError(404, 'FAQ not found.');
  }
  res.status(200).json(new ApiResponse(200, faq, 'FAQ updated successfully'));
});

export const deleteFaq = asyncHandler(async (req, res) => {
  const deleted = await Faq.findByIdAndDelete(req.params.id);
  if (!deleted) {
    throw new ApiError(404, 'FAQ not found.');
  }
  res.status(200).json(new ApiResponse(200, null, 'FAQ deleted successfully'));
});
