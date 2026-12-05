import { DEFAULT_PAGE_LIMIT, MAX_PAGE_LIMIT, USER_ROLES } from '../config/constants.js';
import Option from '../models/Option.js';
import Question from '../models/Question.js';
import QuestionBank from '../models/QuestionBank.js';
import Subject from '../models/Subject.js';
import { ApiError } from '../utils/ApiError.js';
import { ApiResponse } from '../utils/ApiResponse.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const listQuestionBanks = asyncHandler(async (req, res) => {
  const page = Math.max(1, Number(req.query.page) || 1);
  const limit = Math.min(MAX_PAGE_LIMIT, Math.max(1, Number(req.query.limit) || DEFAULT_PAGE_LIMIT));

  const filter = { schoolId: req.schoolId };
  if (req.query.subjectId) filter.subjectId = req.query.subjectId;
  if (req.query.search) {
    filter.bankName = { $regex: req.query.search.trim(), $options: 'i' };
  }

  // Enforce private bank visibility within the school
  if (req.user.role === USER_ROLES.TEACHER) {
    filter.$or = [{ isPublic: true }, { createdBy: req.user._id }];
  }

  const [banks, total] = await Promise.all([
    QuestionBank.find(filter)
      .populate('subjectId', 'subjectName subjectCode')
      .populate('createdBy', 'name email')
      .sort({ updatedAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit),
    QuestionBank.countDocuments(filter),
  ]);

  res.status(200).json(
    new ApiResponse(200, banks, 'Question banks fetched successfully', {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    })
  );
});

export const getQuestionBankById = asyncHandler(async (req, res) => {
  const bank = await QuestionBank.findOne({ _id: req.params.id, schoolId: req.schoolId })
    .populate('subjectId', 'subjectName subjectCode')
    .populate('createdBy', 'name email')
    .populate('questionIds');

  if (!bank) {
    throw new ApiError(404, 'Question bank not found.');
  }

  if (
    req.user.role === USER_ROLES.TEACHER &&
    !bank.isPublic &&
    String(bank.createdBy._id) !== String(req.user._id)
  ) {
    throw new ApiError(403, 'You do not have access to this private question bank.');
  }

  const qIds = bank.questionIds.map((q) => q._id);
  const options = await Option.find({ questionId: { $in: qIds } }).sort({ order: 1 });
  const optMap = new Map();
  for (const opt of options) {
    const key = String(opt.questionId);
    if (!optMap.has(key)) optMap.set(key, []);
    optMap.get(key).push(opt);
  }

  const populatedQuestions = bank.questionIds.map((q) => ({
    ...q.toObject(),
    options: optMap.get(String(q._id)) || [],
  }));

  res.status(200).json(
    new ApiResponse(
      200,
      { ...bank.toObject(), questions: populatedQuestions },
      'Question bank details fetched'
    )
  );
});

export const createQuestionBank = asyncHandler(async (req, res) => {
  const subject = await Subject.findOne({ _id: req.body.subjectId, schoolId: req.schoolId });
  if (!subject) {
    throw new ApiError(404, 'Subject not found in your school.');
  }

  const bank = await QuestionBank.create({
    ...req.body,
    createdBy: req.user._id,
    schoolId: req.schoolId,
  });

  res.status(201).json(new ApiResponse(201, bank, 'Question bank created successfully'));
});

export const updateQuestionBank = asyncHandler(async (req, res) => {
  const bank = await QuestionBank.findOne({ _id: req.params.id, schoolId: req.schoolId });
  if (!bank) {
    throw new ApiError(404, 'Question bank not found.');
  }

  if (req.user.role === USER_ROLES.TEACHER && String(bank.createdBy) !== String(req.user._id)) {
    throw new ApiError(403, 'Only the bank owner can modify this question bank.');
  }

  Object.assign(bank, req.body);
  await bank.save();

  res.status(200).json(new ApiResponse(200, bank, 'Question bank updated successfully'));
});

export const addQuestionsToBank = asyncHandler(async (req, res) => {
  const bank = await QuestionBank.findOne({ _id: req.params.id, schoolId: req.schoolId });
  if (!bank) {
    throw new ApiError(404, 'Question bank not found.');
  }
  if (req.user.role === USER_ROLES.TEACHER && String(bank.createdBy) !== String(req.user._id)) {
    throw new ApiError(403, 'Only the bank owner can add questions.');
  }

  const validCount = await Question.countDocuments({
    _id: { $in: req.body.questionIds },
    schoolId: req.schoolId,
  });
  if (validCount !== req.body.questionIds.length) {
    throw new ApiError(400, 'One or more questions do not belong to your school.');
  }

  const updated = await QuestionBank.findByIdAndUpdate(
    bank._id,
    { $addToSet: { questionIds: { $each: req.body.questionIds } } },
    { new: true }
  );

  res.status(200).json(new ApiResponse(200, updated, 'Questions added to bank'));
});

export const removeQuestionFromBank = asyncHandler(async (req, res) => {
  const bank = await QuestionBank.findOne({ _id: req.params.id, schoolId: req.schoolId });
  if (!bank) {
    throw new ApiError(404, 'Question bank not found.');
  }
  if (req.user.role === USER_ROLES.TEACHER && String(bank.createdBy) !== String(req.user._id)) {
    throw new ApiError(403, 'Only the bank owner can remove questions.');
  }

  bank.questionIds = bank.questionIds.filter((qid) => String(qid) !== req.params.questionId);
  await bank.save();

  res.status(200).json(new ApiResponse(200, bank, 'Question removed from bank'));
});

export const deleteQuestionBank = asyncHandler(async (req, res) => {
  const bank = await QuestionBank.findOne({ _id: req.params.id, schoolId: req.schoolId });
  if (!bank) {
    throw new ApiError(404, 'Question bank not found.');
  }
  if (req.user.role === USER_ROLES.TEACHER && String(bank.createdBy) !== String(req.user._id)) {
    throw new ApiError(403, 'Only the bank owner can delete this bank.');
  }

  await bank.deleteOne();
  res.status(200).json(new ApiResponse(200, null, 'Question bank deleted successfully'));
});
