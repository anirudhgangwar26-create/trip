import { connectDB, disconnectDB } from '../config/db.js';
import { SITE_CONTENT_TYPES } from '../config/constants.js';
import Faq from '../models/Faq.js';
import SiteContent from '../models/SiteContent.js';
import { logger } from '../utils/logger.js';

const INITIAL_SITE_CONTENT = [
  {
    sectionType: SITE_CONTENT_TYPES.CAROUSEL,
    title: 'Multi-School Assessments, Built for Academic Clarity',
    subtitle:
      'Run timed quizzes across departments, years, and divisions with complete tenant isolation and instant server-side grading.',
    imageUrl: '/assets/hero-slide-1.svg',
    ctaText: 'Sign In to Portal',
    ctaLink: '/login',
    order: 1,
    isActive: true,
  },
  {
    sectionType: SITE_CONTENT_TYPES.CAROUSEL,
    title: 'Reusable Question Banks & Zero-Leak Exam Security',
    subtitle:
      'Teachers curate MCQ and True/False banks with explanations while answer keys stay locked on the server during active quizzes.',
    imageUrl: '/assets/hero-slide-2.svg',
    ctaText: 'Explore Features',
    ctaLink: '#features',
    order: 2,
    isActive: true,
  },
  {
    sectionType: SITE_CONTENT_TYPES.CAROUSEL,
    title: 'Actionable Analytics from Classroom to Campus',
    subtitle:
      'Track class leaderboards, question-level accuracy, department performance, and CSV/PDF reports in real time.',
    imageUrl: '/assets/hero-slide-3.svg',
    ctaText: 'How It Works',
    ctaLink: '#how-it-works',
    order: 3,
    isActive: true,
  },
  {
    sectionType: SITE_CONTENT_TYPES.FEATURE,
    title: 'Strict School Isolation',
    subtitle: 'Tenant-scoped data boundaries',
    description:
      'Every school operates in its own isolated academic workspace with dedicated departments, years, divisions, and faculty.',
    iconName: 'ShieldCheck',
    order: 1,
    isActive: true,
  },
  {
    sectionType: SITE_CONTENT_TYPES.FEATURE,
    title: 'Server-Validated Quiz Timer',
    subtitle: 'Tamper-proof exam sessions',
    description:
      'Countdown timers, attempt limits, negative marking, auto-save, and auto-submit are enforced directly on the backend.',
    iconName: 'Timer',
    order: 2,
    isActive: true,
  },
  {
    sectionType: SITE_CONTENT_TYPES.FEATURE,
    title: 'Bulk CSV Onboarding',
    subtitle: 'Onboard entire classes in seconds',
    description:
      'Import teachers, students, and question banks via CSV with instant row-level validation reports and temporary passwords.',
    iconName: 'FileSpreadsheet',
    order: 3,
    isActive: true,
  },
  {
    sectionType: SITE_CONTENT_TYPES.FEATURE,
    title: 'Question Snapshot Integrity',
    subtitle: 'Accurate historical grading',
    description:
      'Each student attempt freezes a snapshot of question text, marks, and options so later edits never skew past results.',
    iconName: 'Camera',
    order: 4,
    isActive: true,
  },
  {
    sectionType: SITE_CONTENT_TYPES.TESTIMONIAL,
    title: 'Cut weekly grading overhead by 80%',
    description:
      'Our MCA and B.Sc. divisions run synchronized lab quizzes with zero answer leaks and instant CSV mark sheets.',
    authorName: 'Dr. Ananya Deshmukh',
    authorRole: 'Dean of Computing, Horizon Institute',
    order: 1,
    isActive: true,
  },
  {
    sectionType: SITE_CONTENT_TYPES.TESTIMONIAL,
    title: 'Smooth even on mobile data',
    description:
      'Auto-save and the question navigator palette make attempting timed tests from phones completely stress-free.',
    authorName: 'Rohan Kulkarni',
    authorRole: 'TY Computer Science Student',
    order: 2,
    isActive: true,
  },
  {
    sectionType: SITE_CONTENT_TYPES.TESTIMONIAL,
    title: 'Clean multi-campus governance',
    description:
      'Managing three sister colleges from one platform dashboard with full audit logs has simplified our academic oversight.',
    authorName: 'Meera Nair',
    authorRole: 'Platform Coordinator, EduTrust Network',
    order: 3,
    isActive: true,
  },
];

const INITIAL_FAQS = [
  {
    question: 'Why is there no public signup or registration page?',
    answer:
      'QuizPulse uses top-down institutional onboarding. Platform Admins create Schools and School Admins, School Admins onboard Teachers, and Teachers enroll Students—ensuring verified academic rosters.',
    order: 1,
    isActive: true,
  },
  {
    question: 'How does first-login password security work?',
    answer:
      'When an administrator or teacher creates an account, a temporary password is generated. The user is prompted to set a personal password immediately upon their first login.',
    order: 2,
    isActive: true,
  },
  {
    question: 'Can students inspect network responses to see correct answers during a quiz?',
    answer:
      'No. While a quiz is active, the API strips all correctness flags and answer explanations from the payload. Evaluation happens strictly on the server after submission.',
    order: 3,
    isActive: true,
  },
  {
    question: 'What happens if a student loses internet connection or runs out of time?',
    answer:
      'Answers auto-save periodically during the attempt. If the server-validated timer expires, the backend automatically evaluates and submits all saved responses.',
    order: 4,
    isActive: true,
  },
  {
    question: 'Can one school see another school’s teachers, students, or question banks?',
    answer:
      'Never. Every school-scoped record carries a schoolId enforced by backend tenant middleware on all reads and writes.',
    order: 5,
    isActive: true,
  },
  {
    question: 'How are forgot-password requests handled?',
    answer:
      'Password resets follow the academic hierarchy: Teachers reset Student passwords, School Admins reset Teacher passwords, and Platform Admins reset School Admin passwords.',
    order: 6,
    isActive: true,
  },
];

export async function seedSiteContent() {
  const existingContentCount = await SiteContent.countDocuments();
  if (existingContentCount === 0) {
    await SiteContent.insertMany(INITIAL_SITE_CONTENT);
    logger.info(`Seeded ${INITIAL_SITE_CONTENT.length} siteContent items (including 3 carousel slides).`);
  } else {
    logger.info(`SiteContent already populated (${existingContentCount} items).`);
  }

  const existingFaqCount = await Faq.countDocuments();
  if (existingFaqCount === 0) {
    await Faq.insertMany(INITIAL_FAQS);
    logger.info(`Seeded ${INITIAL_FAQS.length} FAQs.`);
  } else {
    logger.info(`FAQs already populated (${existingFaqCount} items).`);
  }
}

if (process.argv[1] && process.argv[1].endsWith('seedSiteContent.js')) {
  connectDB()
    .then(() => seedSiteContent())
    .then(() => disconnectDB())
    .then(() => process.exit(0))
    .catch((err) => {
      logger.error('seedSiteContent failed', { message: err.message });
      process.exit(1);
    });
}
