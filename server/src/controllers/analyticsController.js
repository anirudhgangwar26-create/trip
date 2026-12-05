import { QUIZ_STATUS, USER_ROLES } from '../config/constants.js';
import Attempt from '../models/Attempt.js';
import Class from '../models/Class.js';
import Department from '../models/Department.js';
import Question from '../models/Question.js';
import Quiz from '../models/Quiz.js';
import Result from '../models/Result.js';
import School from '../models/School.js';
import Subject from '../models/Subject.js';
import User from '../models/User.js';
import { ApiResponse } from '../utils/ApiResponse.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const getAdminDashboardStats = asyncHandler(async (_req, res) => {
  const [
    totalSchools,
    activeSchools,
    totalSchoolAdmins,
    totalTeachers,
    totalStudents,
    totalQuizzes,
    totalAttempts,
    schoolBreakdown,
    recentAttemptsTrend,
  ] = await Promise.all([
    School.countDocuments(),
    School.countDocuments({ isActive: true }),
    User.countDocuments({ role: USER_ROLES.SCHOOL_ADMIN }),
    User.countDocuments({ role: USER_ROLES.TEACHER }),
    User.countDocuments({ role: USER_ROLES.STUDENT }),
    Quiz.countDocuments(),
    Attempt.countDocuments(),
    Attempt.aggregate([
      { $group: { _id: '$schoolId', attempts: { $sum: 1 } } },
      {
        $lookup: {
          from: 'schools',
          localField: '_id',
          foreignField: '_id',
          as: 'school',
        },
      },
      { $unwind: { path: '$school', preserveNullAndEmptyArrays: true } },
      { $project: { name: '$school.name', code: '$school.code', attempts: 1 } },
      { $sort: { attempts: -1 } },
      { $limit: 8 },
    ]),
    Attempt.aggregate([
      {
        $group: {
          _id: { $dateToString: { format: '%Y-%m-%d', date: '$startedAt' } },
          count: { $sum: 1 },
        },
      },
      { $sort: { _id: 1 } },
      { $limit: 14 },
    ]),
  ]);

  res.status(200).json(
    new ApiResponse(200, {
      kpis: {
        totalSchools,
        activeSchools,
        totalSchoolAdmins,
        totalTeachers,
        totalStudents,
        totalQuizzes,
        totalAttempts,
      },
      schoolBreakdown,
      recentAttemptsTrend: recentAttemptsTrend.map((d) => ({ date: d._id, attempts: d.count })),
    })
  );
});

export const adminGlobalSearch = asyncHandler(async (req, res) => {
  const q = (req.query.q || '').trim();
  if (!q) {
    return res.status(200).json(new ApiResponse(200, { schools: [], users: [], quizzes: [] }));
  }

  const regex = { $regex: q, $options: 'i' };
  const [schools, users, quizzes] = await Promise.all([
    School.find({ $or: [{ name: regex }, { code: regex }, { city: regex }] }).limit(10),
    User.find({ $or: [{ name: regex }, { email: regex }] })
      .select('name email role schoolId isActive')
      .populate('schoolId', 'name code')
      .limit(10),
    Quiz.find({ title: regex })
      .select('title status schoolId')
      .populate('schoolId', 'name code')
      .limit(10),
  ]);

  return res.status(200).json(new ApiResponse(200, { schools, users, quizzes }));
});

export const getSchoolAdminDashboardStats = asyncHandler(async (req, res) => {
  const schoolId = req.schoolId;
  const now = new Date();

  const [
    departmentsCount,
    classesCount,
    subjectsCount,
    teachersCount,
    studentsCount,
    activeQuizzesCount,
    totalAttemptsCount,
    departmentPerformance,
    quizStatusCounts,
  ] = await Promise.all([
    Department.countDocuments({ schoolId, isActive: true }),
    Class.countDocuments({ schoolId }),
    Subject.countDocuments({ schoolId }),
    User.countDocuments({ schoolId, role: USER_ROLES.TEACHER, isActive: true }),
    User.countDocuments({ schoolId, role: USER_ROLES.STUDENT, isActive: true }),
    Quiz.countDocuments({
      schoolId,
      status: QUIZ_STATUS.PUBLISHED,
      startTime: { $lte: now },
      endTime: { $gte: now },
    }),
    Attempt.countDocuments({ schoolId }),
    Result.aggregate([
      { $match: { schoolId } },
      {
        $lookup: {
          from: 'users',
          localField: 'studentId',
          foreignField: '_id',
          as: 'student',
        },
      },
      { $unwind: '$student' },
      {
        $group: {
          _id: '$student.department',
          avgPercentage: { $avg: '$percentage' },
          attempts: { $sum: 1 },
        },
      },
      {
        $project: {
          department: { $ifNull: ['$_id', 'General'] },
          avgPercentage: { $round: ['$avgPercentage', 1] },
          attempts: 1,
        },
      },
    ]),
    Quiz.aggregate([
      { $match: { schoolId } },
      { $group: { _id: '$status', count: { $sum: 1 } } },
    ]),
  ]);

  res.status(200).json(
    new ApiResponse(200, {
      kpis: {
        departmentsCount,
        classesCount,
        subjectsCount,
        teachersCount,
        studentsCount,
        activeQuizzesCount,
        totalAttemptsCount,
      },
      departmentPerformance,
      quizStatusCounts: quizStatusCounts.map((s) => ({ status: s._id, count: s.count })),
    })
  );
});

export const getSchoolReports = asyncHandler(async (req, res) => {
  const schoolId = req.schoolId;

  const [departments, classes, students, quizzes, results] = await Promise.all([
    Department.find({ schoolId }).lean(),
    Class.find({ schoolId }).populate('departmentId', 'name code').lean(),
    User.find({ schoolId, role: USER_ROLES.STUDENT, isActive: true })
      .select('classId department')
      .lean(),
    Quiz.find({ schoolId, status: { $ne: QUIZ_STATUS.DRAFT } })
      .select('title classIds totalMarks status')
      .lean(),
    Result.find({ schoolId }).select('quizId studentId percentage obtainedMarks totalMarks').lean(),
  ]);

  const studentClassMap = new Map(students.map((s) => [String(s._id), String(s.classId || '')]));
  const classDeptMap = new Map(
    classes.map((c) => [String(c._id), c.departmentId?.name || 'Unassigned'])
  );

  const deptBuckets = new Map();
  for (const d of departments) {
    deptBuckets.set(d.name, {
      departmentName: d.name,
      departmentCode: d.code,
      studentCount: 0,
      resultsCount: 0,
      totalPercentage: 0,
    });
  }

  for (const st of students) {
    const deptName = classDeptMap.get(String(st.classId)) || st.department || 'Unassigned';
    if (!deptBuckets.has(deptName)) {
      deptBuckets.set(deptName, {
        departmentName: deptName,
        departmentCode: 'GEN',
        studentCount: 0,
        resultsCount: 0,
        totalPercentage: 0,
      });
    }
    deptBuckets.get(deptName).studentCount += 1;
  }

  for (const r of results) {
    const cId = studentClassMap.get(String(r.studentId));
    const deptName = classDeptMap.get(cId) || 'Unassigned';
    if (deptBuckets.has(deptName)) {
      const bucket = deptBuckets.get(deptName);
      bucket.resultsCount += 1;
      bucket.totalPercentage += r.percentage;
    }
  }

  const departmentReport = Array.from(deptBuckets.values()).map((b) => ({
    departmentName: b.departmentName,
    departmentCode: b.departmentCode,
    studentCount: b.studentCount,
    attemptsEvaluated: b.resultsCount,
    avgPercentage: b.resultsCount > 0 ? Math.round((b.totalPercentage / b.resultsCount) * 10) / 10 : 0,
  }));

  const participationRate =
    students.length > 0 && quizzes.length > 0
      ? Math.min(
          100,
          Math.round((new Set(results.map((r) => String(r.studentId))).size / students.length) * 100)
        )
      : 0;

  res.status(200).json(
    new ApiResponse(200, {
      participationRate,
      totalStudents: students.length,
      totalQuizzes: quizzes.length,
      totalResults: results.length,
      departmentReport,
    })
  );
});

export const getTeacherDashboardStats = asyncHandler(async (req, res) => {
  const schoolId = req.schoolId;
  const teacherId = req.user._id;
  const now = new Date();

  const [myClasses, myQuizzes, myQuestionsCount, recentResults] = await Promise.all([
    Class.find({ schoolId, teacherIds: teacherId }).select('className semester division'),
    Quiz.find({ schoolId, createdBy: teacherId })
      .populate('subjectId', 'subjectName subjectCode')
      .sort({ createdAt: -1 }),
    Question.countDocuments({ schoolId, createdBy: teacherId, isActive: true }),
    Result.find({
      schoolId,
      quizId: {
        $in: await Quiz.find({ schoolId, createdBy: teacherId }).distinct('_id'),
      },
    })
      .populate('studentId', 'name rollNumber')
      .populate('quizId', 'title')
      .sort({ evaluatedAt: -1 })
      .limit(8),
  ]);

  const activeQuizzes = myQuizzes.filter(
    (q) => q.status === QUIZ_STATUS.PUBLISHED && q.startTime <= now && q.endTime >= now
  );
  const upcomingQuizzes = myQuizzes.filter(
    (q) => q.status === QUIZ_STATUS.PUBLISHED && q.startTime > now
  );

  res.status(200).json(
    new ApiResponse(200, {
      kpis: {
        myClassesCount: myClasses.length,
        totalQuizzesCount: myQuizzes.length,
        activeQuizzesCount: activeQuizzes.length,
        myQuestionsCount,
      },
      myClasses,
      activeQuizzes,
      upcomingQuizzes,
      recentResults,
    })
  );
});

export const getStudentDashboardStats = asyncHandler(async (req, res) => {
  const schoolId = req.schoolId;
  const studentId = req.user._id;
  const classId = req.user.classId;
  const now = new Date();

  const publishedQuizzes = classId
    ? await Quiz.find({
        schoolId,
        classIds: classId,
        status: QUIZ_STATUS.PUBLISHED,
        endTime: { $gte: now },
      })
        .populate('subjectId', 'subjectName subjectCode')
        .select('-questionIds')
        .sort({ startTime: 1 })
    : [];

  const [myAttempts, myResults] = await Promise.all([
    Attempt.find({ schoolId, studentId }).select('quizId status'),
    Result.find({ schoolId, studentId })
      .populate('quizId', 'title')
      .sort({ evaluatedAt: -1 })
      .limit(10),
  ]);

  const activeOrUpcoming = publishedQuizzes.map((quiz) => {
    const used = myAttempts.filter((a) => String(a.quizId) === String(quiz._id)).length;
    return {
      ...quiz.toObject(),
      attemptsUsed: used,
      attemptsRemaining: Math.max(0, quiz.attemptLimit - used),
      isLive: quiz.startTime <= now && quiz.endTime >= now,
    };
  });

  const avgPercentage =
    myResults.length > 0
      ? Math.round(
          (myResults.reduce((acc, r) => acc + r.percentage, 0) / myResults.length) * 10
        ) / 10
      : 0;

  res.status(200).json(
    new ApiResponse(200, {
      kpis: {
        liveQuizzesCount: activeOrUpcoming.filter((q) => q.isLive).length,
        upcomingQuizzesCount: activeOrUpcoming.filter((q) => !q.isLive).length,
        completedAttemptsCount: myResults.length,
        averagePercentage: avgPercentage,
      },
      quizzes: activeOrUpcoming,
      recentResults: myResults,
      performanceChart: [...myResults]
        .reverse()
        .map((r) => ({ title: r.quizId?.title || 'Quiz', percentage: r.percentage })),
    })
  );
});
