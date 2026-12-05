import { Router } from 'express';
import analyticsRoutes from './analyticsRoutes.js';
import announcementRoutes from './announcementRoutes.js';
import attemptRoutes from './attemptRoutes.js';
import auditRoutes from './auditRoutes.js';
import authRoutes from './authRoutes.js';
import classRoutes from './classRoutes.js';
import departmentRoutes from './departmentRoutes.js';
import divisionRoutes from './divisionRoutes.js';
import faqRoutes from './faqRoutes.js';
import feedbackRoutes from './feedbackRoutes.js';
import notificationRoutes from './notificationRoutes.js';
import questionBankRoutes from './questionBankRoutes.js';
import questionRoutes from './questionRoutes.js';
import quizRoutes from './quizRoutes.js';
import resultRoutes from './resultRoutes.js';
import schoolAdminRoutes from './schoolAdminRoutes.js';
import schoolRoutes from './schoolRoutes.js';
import siteContentRoutes from './siteContentRoutes.js';
import studentRoutes from './studentRoutes.js';
import subjectRoutes from './subjectRoutes.js';
import teacherRoutes from './teacherRoutes.js';
import yearRoutes from './yearRoutes.js';

const router = Router();

router.get('/health', (_req, res) => {
  res.status(200).json({
    success: true,
    statusCode: 200,
    message: 'QuizPulse API is healthy',
    timestamp: new Date().toISOString(),
  });
});

router.use('/auth', authRoutes);
router.use('/schools', schoolRoutes);
router.use('/school-admins', schoolAdminRoutes);
router.use('/departments', departmentRoutes);
router.use('/years', yearRoutes);
router.use('/divisions', divisionRoutes);
router.use('/classes', classRoutes);
router.use('/subjects', subjectRoutes);
router.use('/teachers', teacherRoutes);
router.use('/students', studentRoutes);
router.use('/questions', questionRoutes);
router.use('/question-banks', questionBankRoutes);
router.use('/quizzes', quizRoutes);
router.use('/attempts', attemptRoutes);
router.use('/results', resultRoutes);
router.use('/notifications', notificationRoutes);
router.use('/feedback', feedbackRoutes);
router.use('/announcements', announcementRoutes);
router.use('/faqs', faqRoutes);
router.use('/site-content', siteContentRoutes);
router.use('/analytics', analyticsRoutes);
router.use('/audit-logs', auditRoutes);

export default router;
