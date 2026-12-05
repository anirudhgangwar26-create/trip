import Class from '../models/Class.js';
import Option from '../models/Option.js';
import Question from '../models/Question.js';
import QuestionBank from '../models/QuestionBank.js';
import Subject from '../models/Subject.js';
import User from '../models/User.js';
import { QUESTION_DIFFICULTY, QUESTION_TYPES, USER_ROLES } from '../config/constants.js';
import { ApiError } from '../utils/ApiError.js';
import { parseCsvBuffer } from '../utils/csvParser.js';
import { createTemporaryPassword, hashPassword } from './passwordService.js';

const EMAIL_REGEX = /^\S+@\S+\.\S+$/;

export async function importTeachersFromCsv({ csvBuffer, schoolId, createdBy }) {
  const { rows } = parseCsvBuffer(csvBuffer);
  if (rows.length === 0) {
    throw new ApiError(400, 'CSV file is empty or has no data rows.');
  }

  const created = [];
  const errors = [];

  for (const { rowNumber, data } of rows) {
    const name = data.name || '';
    const email = (data.email || '').toLowerCase();
    const employeeId = data.employeeId || '';
    const department = data.department || '';

    if (!name || name.length < 2) {
      errors.push({ row: rowNumber, email, message: 'Name is required (min 2 chars).' });
      continue;
    }
    if (!email || !EMAIL_REGEX.test(email)) {
      errors.push({ row: rowNumber, email, message: 'Valid email is required.' });
      continue;
    }

    const existing = await User.findOne({ email });
    if (existing) {
      errors.push({ row: rowNumber, email, message: 'Email already registered.' });
      continue;
    }

    const temporaryPassword = createTemporaryPassword(data.password);
    const passwordHash = await hashPassword(temporaryPassword);

    const teacher = await User.create({
      name,
      email,
      password: passwordHash,
      role: USER_ROLES.TEACHER,
      employeeId: employeeId || null,
      department,
      schoolId,
      mustChangePassword: true,
      createdBy,
      isActive: true,
    });

    created.push({
      _id: teacher._id,
      name: teacher.name,
      email: teacher.email,
      employeeId: teacher.employeeId,
      department: teacher.department,
      temporaryPassword,
    });
  }

  return {
    totalRows: rows.length,
    importedCount: created.length,
    errorCount: errors.length,
    created,
    errors,
  };
}

export async function importStudentsFromCsv({ csvBuffer, schoolId, classId, createdBy }) {
  const targetClass = await Class.findOne({ _id: classId, schoolId });
  if (!targetClass) {
    throw new ApiError(404, 'Target class not found in your school.');
  }

  const { rows } = parseCsvBuffer(csvBuffer);
  if (rows.length === 0) {
    throw new ApiError(400, 'CSV file is empty or has no data rows.');
  }

  const created = [];
  const errors = [];

  for (const { rowNumber, data } of rows) {
    const name = data.name || '';
    const email = (data.email || '').toLowerCase();
    const rollNumber = data.rollNumber || '';

    if (!name || name.length < 2) {
      errors.push({ row: rowNumber, email, message: 'Name is required (min 2 chars).' });
      continue;
    }
    if (!email || !EMAIL_REGEX.test(email)) {
      errors.push({ row: rowNumber, email, message: 'Valid email is required.' });
      continue;
    }

    const existing = await User.findOne({ email });
    if (existing) {
      errors.push({ row: rowNumber, email, message: 'Email already registered.' });
      continue;
    }

    const temporaryPassword = createTemporaryPassword(data.password);
    const passwordHash = await hashPassword(temporaryPassword);

    const student = await User.create({
      name,
      email,
      password: passwordHash,
      role: USER_ROLES.STUDENT,
      rollNumber: rollNumber || null,
      classId: targetClass._id,
      department: data.department || targetClass.className,
      schoolId,
      mustChangePassword: true,
      createdBy,
      isActive: true,
    });

    created.push({
      _id: student._id,
      name: student.name,
      email: student.email,
      rollNumber: student.rollNumber,
      temporaryPassword,
    });
  }

  return {
    totalRows: rows.length,
    importedCount: created.length,
    errorCount: errors.length,
    created,
    errors,
  };
}

export async function importQuestionsFromCsv({
  csvBuffer,
  schoolId,
  subjectId,
  createdBy,
  questionBankId = null,
}) {
  const subject = await Subject.findOne({ _id: subjectId, schoolId });
  if (!subject) {
    throw new ApiError(404, 'Subject not found in your school.');
  }

  let bank = null;
  if (questionBankId) {
    bank = await QuestionBank.findOne({ _id: questionBankId, schoolId });
    if (!bank) {
      throw new ApiError(404, 'Question bank not found in your school.');
    }
  }

  const { rows } = parseCsvBuffer(csvBuffer);
  if (rows.length === 0) {
    throw new ApiError(400, 'CSV file is empty or has no data rows.');
  }

  const createdIds = [];
  const errors = [];

  for (const { rowNumber, data } of rows) {
    const questionText = data.questionText || '';
    const questionType = (data.questionType || QUESTION_TYPES.MCQ).toLowerCase();
    const marks = Number(data.marks || 1);
    const difficulty = (data.difficulty || QUESTION_DIFFICULTY.MEDIUM).toLowerCase();
    const topic = data.topic || '';
    const explanation = data.explanation || '';
    const correctIndex = Number(data.correctOption);

    if (!questionText) {
      errors.push({ row: rowNumber, message: 'questionText is required.' });
      continue;
    }
    if (!Object.values(QUESTION_TYPES).includes(questionType)) {
      errors.push({ row: rowNumber, message: 'questionType must be mcq or true_false.' });
      continue;
    }
    if (!Object.values(QUESTION_DIFFICULTY).includes(difficulty)) {
      errors.push({ row: rowNumber, message: 'difficulty must be easy, medium, or hard.' });
      continue;
    }
    if (Number.isNaN(marks) || marks < 0.5) {
      errors.push({ row: rowNumber, message: 'marks must be >= 0.5.' });
      continue;
    }

    const rawOptions = [data.option1, data.option2, data.option3, data.option4].filter(
      (opt) => opt !== undefined && opt !== ''
    );

    if (questionType === QUESTION_TYPES.TRUE_FALSE && rawOptions.length !== 2) {
      errors.push({ row: rowNumber, message: 'true_false questions require exactly 2 options.' });
      continue;
    }
    if (questionType === QUESTION_TYPES.MCQ && rawOptions.length < 2) {
      errors.push({ row: rowNumber, message: 'mcq questions require at least 2 options.' });
      continue;
    }
    if (
      Number.isNaN(correctIndex) ||
      correctIndex < 1 ||
      correctIndex > rawOptions.length
    ) {
      errors.push({
        row: rowNumber,
        message: `correctOption must be an index between 1 and ${rawOptions.length}.`,
      });
      continue;
    }

    const question = await Question.create({
      questionText,
      questionType,
      subjectId: subject._id,
      createdBy,
      marks,
      difficulty,
      topic,
      explanation,
      schoolId,
      isActive: true,
    });

    const optionDocs = rawOptions.map((optionText, idx) => ({
      questionId: question._id,
      optionText,
      isCorrect: idx + 1 === correctIndex,
      order: idx + 1,
    }));

    await Option.insertMany(optionDocs);
    createdIds.push(question._id);
  }

  if (bank && createdIds.length > 0) {
    bank.questionIds.push(...createdIds);
    await bank.save();
  }

  return {
    totalRows: rows.length,
    importedCount: createdIds.length,
    errorCount: errors.length,
    createdQuestionIds: createdIds,
    errors,
  };
}
