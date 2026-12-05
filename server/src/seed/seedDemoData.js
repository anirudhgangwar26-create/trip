import { connectDB, disconnectDB } from '../config/db.js';
import {
  ANNOUNCEMENT_PRIORITY,
  ANNOUNCEMENT_SCOPE,
  QUESTION_DIFFICULTY,
  QUESTION_TYPES,
  QUIZ_STATUS,
  USER_ROLES,
} from '../config/constants.js';
import Announcement from '../models/Announcement.js';
import Class from '../models/Class.js';
import Department from '../models/Department.js';
import Division from '../models/Division.js';
import Option from '../models/Option.js';
import Question from '../models/Question.js';
import QuestionBank from '../models/QuestionBank.js';
import Quiz from '../models/Quiz.js';
import School from '../models/School.js';
import Subject from '../models/Subject.js';
import User from '../models/User.js';
import Year from '../models/Year.js';
import { hashPassword } from '../services/passwordService.js';
import { logger } from '../utils/logger.js';
import { seedPlatformAdmin } from './seedAdmin.js';
import { seedSiteContent } from './seedSiteContent.js';

export async function seedDemoData() {
  const admin = await seedPlatformAdmin();
  await seedSiteContent();

  let school = await School.findOne({ code: 'HORIZON01' });
  if (school) {
    logger.info('Demo school HORIZON01 already exists. Skipping demo data creation.');
    return;
  }

  school = await School.create({
    name: 'Horizon Institute of Technology',
    code: 'HORIZON01',
    address: '140 Knowledge Park, Andheri West',
    city: 'Mumbai',
    contactEmail: 'office@horizon.edu',
    contactPhone: '+91 22 4001 8820',
    isActive: true,
  });

  const demoPasswordHash = await hashPassword('Demo@12345');

  const schoolAdmin = await User.create({
    name: 'Dr. Vikram Sethi',
    email: 'schooladmin@horizon.edu',
    password: demoPasswordHash,
    role: USER_ROLES.SCHOOL_ADMIN,
    employeeId: 'EMP-SA-001',
    department: 'Administration',
    schoolId: school._id,
    mustChangePassword: false,
    createdBy: admin._id,
    isActive: true,
  });

  const dept = await Department.create({
    schoolId: school._id,
    name: 'Computer Applications',
    code: 'MCA',
    isActive: true,
  });

  const year = await Year.create({
    schoolId: school._id,
    departmentId: dept._id,
    name: 'FY',
    order: 1,
  });

  const division = await Division.create({
    schoolId: school._id,
    yearId: year._id,
    name: 'A',
  });

  const teacher = await User.create({
    name: 'Prof. Sneha Joshi',
    email: 'teacher@horizon.edu',
    password: demoPasswordHash,
    role: USER_ROLES.TEACHER,
    employeeId: 'EMP-T-104',
    department: 'Computer Applications',
    departmentIds: [dept._id],
    schoolId: school._id,
    mustChangePassword: false,
    createdBy: schoolAdmin._id,
    isActive: true,
  });

  const demoClass = await Class.create({
    className: 'FY MCA - Div A',
    semester: 1,
    division: 'A',
    academicYear: '2026-27',
    teacherIds: [teacher._id],
    schoolId: school._id,
    departmentId: dept._id,
    yearId: year._id,
    divisionId: division._id,
  });

  const subject = await Subject.create({
    subjectName: 'Database Management Systems',
    subjectCode: 'MCA102',
    description: 'Relational & NoSQL modeling, indexing, transactions, and aggregation pipelines.',
    teacherIds: [teacher._id],
    classIds: [demoClass._id],
    schoolId: school._id,
    departmentId: dept._id,
    yearId: year._id,
  });

  const student1 = await User.create({
    name: 'Aarav Mehta',
    email: 'student1@horizon.edu',
    password: demoPasswordHash,
    role: USER_ROLES.STUDENT,
    rollNumber: 'MCA2601',
    classId: demoClass._id,
    department: 'Computer Applications',
    schoolId: school._id,
    mustChangePassword: false,
    createdBy: teacher._id,
    isActive: true,
  });

  const student2 = await User.create({
    name: 'Diya Sharma',
    email: 'student2@horizon.edu',
    password: demoPasswordHash,
    role: USER_ROLES.STUDENT,
    rollNumber: 'MCA2602',
    classId: demoClass._id,
    department: 'Computer Applications',
    schoolId: school._id,
    mustChangePassword: false,
    createdBy: teacher._id,
    isActive: true,
  });

  const sampleQuestions = [
    {
      questionText: 'Which MongoDB index guarantees uniqueness on a field across documents?',
      questionType: QUESTION_TYPES.MCQ,
      marks: 2,
      difficulty: QUESTION_DIFFICULTY.EASY,
      topic: 'Indexing',
      explanation: 'A unique index rejects duplicate values for the indexed field.',
      options: [
        { optionText: 'Sparse index', isCorrect: false },
        { optionText: 'Unique index', isCorrect: true },
        { optionText: 'Text index', isCorrect: false },
        { optionText: 'TTL index', isCorrect: false },
      ],
    },
    {
      questionText: 'In Mongoose, setting timestamps: true automatically adds createdAt and updatedAt.',
      questionType: QUESTION_TYPES.TRUE_FALSE,
      marks: 2,
      difficulty: QUESTION_DIFFICULTY.EASY,
      topic: 'Mongoose',
      explanation: 'Mongoose manages createdAt and updatedAt automatically when timestamps is enabled.',
      options: [
        { optionText: 'True', isCorrect: true },
        { optionText: 'False', isCorrect: false },
      ],
    },
    {
      questionText: 'Which HTTP status code indicates an authenticated user lacks role permission?',
      questionType: QUESTION_TYPES.MCQ,
      marks: 2,
      difficulty: QUESTION_DIFFICULTY.MEDIUM,
      topic: 'REST Security',
      explanation: '403 Forbidden means the server understood the identity but refuses authorization.',
      options: [
        { optionText: '401 Unauthorized', isCorrect: false },
        { optionText: '403 Forbidden', isCorrect: true },
        { optionText: '404 Not Found', isCorrect: false },
        { optionText: '409 Conflict', isCorrect: false },
      ],
    },
  ];

  const questionIds = [];
  for (const item of sampleQuestions) {
    const q = await Question.create({
      questionText: item.questionText,
      questionType: item.questionType,
      subjectId: subject._id,
      createdBy: teacher._id,
      marks: item.marks,
      difficulty: item.difficulty,
      topic: item.topic,
      explanation: item.explanation,
      schoolId: school._id,
      isActive: true,
    });
    questionIds.push(q._id);
    await Option.insertMany(
      item.options.map((opt, idx) => ({
        questionId: q._id,
        optionText: opt.optionText,
        isCorrect: opt.isCorrect,
        order: idx + 1,
      }))
    );
  }

  await QuestionBank.create({
    bankName: 'DBMS Core Concepts',
    description: 'Starter bank covering NoSQL indexing and backend fundamentals.',
    subjectId: subject._id,
    createdBy: teacher._id,
    questionIds,
    isPublic: true,
    schoolId: school._id,
  });

  const now = new Date();
  const end = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);

  await Quiz.create({
    title: 'DBMS Unit 1 Readiness Quiz',
    description: 'Short diagnostic quiz covering MongoDB indexing and API fundamentals.',
    subjectId: subject._id,
    createdBy: teacher._id,
    classIds: [demoClass._id],
    questionIds,
    totalMarks: 6,
    duration: 15,
    attemptLimit: 2,
    negativeMarking: false,
    negativeMarkValue: 0,
    startTime: now,
    endTime: end,
    status: QUIZ_STATUS.PUBLISHED,
    shuffleQuestions: true,
    shuffleOptions: true,
    showResults: true,
    schoolId: school._id,
  });

  await Announcement.create({
    title: 'Welcome to Semester 1 Online Assessments',
    content: 'All FY MCA Div A students must complete the DBMS Readiness Quiz within 7 days.',
    createdBy: teacher._id,
    classIds: [demoClass._id],
    priority: ANNOUNCEMENT_PRIORITY.HIGH,
    scope: ANNOUNCEMENT_SCOPE.CLASS,
    schoolId: school._id,
    isActive: true,
  });

  logger.info('Demo data seeded successfully!');
  logger.info(`School Admin: ${schoolAdmin.email} / Demo@12345`);
  logger.info(`Teacher: ${teacher.email} / Demo@12345`);
  logger.info(`Students: ${student1.email}, ${student2.email} / Demo@12345`);
}

if (process.argv[1] && process.argv[1].endsWith('seedDemoData.js')) {
  connectDB()
    .then(() => seedDemoData())
    .then(() => disconnectDB())
    .then(() => process.exit(0))
    .catch((err) => {
      logger.error('seedDemoData failed', { message: err.message });
      process.exit(1);
    });
}
