import { DEFAULT_PAGE_LIMIT, MAX_PAGE_LIMIT, QUIZ_STATUS, USER_ROLES } from '../config/constants.js';
import Option from '../models/Option.js';
import Question from '../models/Question.js';
import QuestionBank from '../models/QuestionBank.js';
import Quiz from '../models/Quiz.js';
import Subject from '../models/Subject.js';
import { importQuestionsFromCsv } from '../services/csvImportService.js';
import { ApiError } from '../utils/ApiError.js';
import { ApiResponse } from '../utils/ApiResponse.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const listQuestions = asyncHandler(async (req, res) => {
  const page = Math.max(1, Number(req.query.page) || 1);
  const limit = Math.min(MAX_PAGE_LIMIT, Math.max(1, Number(req.query.limit) || DEFAULT_PAGE_LIMIT));

  const filter = { schoolId: req.schoolId, isActive: true };
  if (req.query.subjectId) filter.subjectId = req.query.subjectId;
  if (req.query.difficulty) filter.difficulty = req.query.difficulty;
  if (req.query.questionType) filter.questionType = req.query.questionType;
  if (req.query.topic) filter.topic = { $regex: req.query.topic.trim(), $options: 'i' };
  if (req.query.search) {
    filter.$or = [
      { questionText: { $regex: req.query.search.trim(), $options: 'i' } },
      { topic: { $regex: req.query.search.trim(), $options: 'i' } },
    ];
  }
  if (req.query.mine === 'true' && req.user.role === USER_ROLES.TEACHER) {
    filter.createdBy = req.user._id;
  }

  const [questions, total] = await Promise.all([
    Question.find(filter)
      .populate('subjectId', 'subjectName subjectCode')
      .populate('createdBy', 'name email')
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit),
    Question.countDocuments(filter),
  ]);

  const questionIds = questions.map((q) => q._id);
  const options = await Option.find({ questionId: { $in: questionIds } }).sort({ order: 1 });

  const optionsMap = new Map();
  for (const opt of options) {
    const key = String(opt.questionId);
    if (!optionsMap.has(key)) optionsMap.set(key, []);
    optionsMap.get(key).push(opt);
  }

  const items = questions.map((q) => ({
    ...q.toObject(),
    options: optionsMap.get(String(q._id)) || [],
  }));

  res.status(200).json(
    new ApiResponse(200, items, 'Questions fetched successfully', {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    })
  );
});

export const createQuestion = asyncHandler(async (req, res) => {
  const {
    questionText,
    questionType,
    subjectId,
    marks,
    difficulty,
    topic,
    explanation,
    options,
    questionBankId,
  } = req.body;

  const subject = await Subject.findOne({ _id: subjectId, schoolId: req.schoolId });
  if (!subject) {
    throw new ApiError(404, 'Subject not found in your school.');
  }

  const question = await Question.create({
    questionText,
    questionType,
    subjectId: subject._id,
    createdBy: req.user._id,
    marks,
    difficulty,
    topic,
    explanation,
    schoolId: req.schoolId,
    isActive: true,
  });

  const optionDocs = options.map((opt, idx) => ({
    questionId: question._id,
    optionText: opt.optionText,
    isCorrect: Boolean(opt.isCorrect),
    order: opt.order || idx + 1,
  }));
  const createdOptions = await Option.insertMany(optionDocs);

  if (questionBankId) {
    await QuestionBank.findOneAndUpdate(
      {
        _id: questionBankId,
        schoolId: req.schoolId,
        ...(req.user.role === USER_ROLES.TEACHER ? { createdBy: req.user._id } : {}),
      },
      { $addToSet: { questionIds: question._id } }
    );
  }

  res.status(201).json(
    new ApiResponse(
      201,
      { ...question.toObject(), options: createdOptions },
      'Question created successfully'
    )
  );
});

export const updateQuestion = asyncHandler(async (req, res) => {
  const question = await Question.findOne({ _id: req.params.id, schoolId: req.schoolId });
  if (!question) {
    throw new ApiError(404, 'Question not found.');
  }

  if (
    req.user.role === USER_ROLES.TEACHER &&
    String(question.createdBy) !== String(req.user._id)
  ) {
    throw new ApiError(403, 'You can only edit questions you created.');
  }

  const usedInPublishedQuiz = await Quiz.exists({
    schoolId: req.schoolId,
    questionIds: question._id,
    status: QUIZ_STATUS.PUBLISHED,
  });
  if (usedInPublishedQuiz) {
    throw new ApiError(
      400,
      'This question is used in a published quiz and cannot be modified. Clone or create a new question instead.'
    );
  }

  const { options, ...questionUpdates } = req.body;
  Object.assign(question, questionUpdates);
  await question.save();

  let updatedOptions;
  if (Array.isArray(options)) {
    await Option.deleteMany({ questionId: question._id });
    updatedOptions = await Option.insertMany(
      options.map((opt, idx) => ({
        questionId: question._id,
        optionText: opt.optionText,
        isCorrect: Boolean(opt.isCorrect),
        order: opt.order || idx + 1,
      }))
    );
  } else {
    updatedOptions = await Option.find({ questionId: question._id }).sort({ order: 1 });
  }

  res.status(200).json(
    new ApiResponse(
      200,
      { ...question.toObject(), options: updatedOptions },
      'Question updated successfully'
    )
  );
});

export const deleteQuestion = asyncHandler(async (req, res) => {
  const question = await Question.findOne({ _id: req.params.id, schoolId: req.schoolId });
  if (!question) {
    throw new ApiError(404, 'Question not found.');
  }

  if (
    req.user.role === USER_ROLES.TEACHER &&
    String(question.createdBy) !== String(req.user._id)
  ) {
    throw new ApiError(403, 'You can only delete questions you created.');
  }

  const usedInQuiz = await Quiz.exists({ schoolId: req.schoolId, questionIds: question._id });
  if (usedInQuiz) {
    question.isActive = false;
    await question.save();
    return res
      .status(200)
      .json(new ApiResponse(200, null, 'Question archived because it is referenced by quizzes.'));
  }

  await Option.deleteMany({ questionId: question._id });
  await QuestionBank.updateMany(
    { schoolId: req.schoolId },
    { $pull: { questionIds: question._id } }
  );
  await question.deleteOne();

  return res.status(200).json(new ApiResponse(200, null, 'Question deleted successfully'));
});

export const importQuestionsCsv = asyncHandler(async (req, res) => {
  if (!req.file) {
    throw new ApiError(400, 'Please upload a CSV file.');
  }
  if (!req.body.subjectId) {
    throw new ApiError(400, 'subjectId is required for importing questions.');
  }

  const report = await importQuestionsFromCsv({
    csvBuffer: req.file.buffer,
    schoolId: req.schoolId,
    subjectId: req.body.subjectId,
    createdBy: req.user._id,
    questionBankId: req.body.questionBankId || null,
  });

  res.status(200).json(new ApiResponse(200, report, 'Question CSV import processed'));
});

export const downloadQuestionCsvTemplate = asyncHandler(async (_req, res) => {
  const csv =
    'questionText,questionType,marks,difficulty,topic,explanation,option1,option2,option3,option4,correctOption\n' +
    '"What is the default port for MongoDB?","mcq",2,"easy","MongoDB Basics","MongoDB listens on 27017 by default.","27017","3306","5432","6379",1\n' +
    '"MongoDB stores documents in BSON format.","true_false",1,"easy","MongoDB Basics","BSON is Binary JSON.","True","False","","",1\n';

  res.setHeader('Content-Type', 'text/csv');
  res.setHeader('Content-Disposition', 'attachment; filename="questions_template.csv"');
  res.status(200).send(csv);
});
