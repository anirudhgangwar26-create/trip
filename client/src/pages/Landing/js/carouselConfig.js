import heroSlide1 from '../../../assets/hero-slide-1.svg';
import heroSlide2 from '../../../assets/hero-slide-2.svg';
import heroSlide3 from '../../../assets/hero-slide-3.svg';

const BUNDLED_SLIDE_MAP = {
  '/assets/hero-slide-1.svg': heroSlide1,
  '/assets/hero-slide-2.svg': heroSlide2,
  '/assets/hero-slide-3.svg': heroSlide3,
};

export function resolveSlideImage(imageUrl, index = 0) {
  if (imageUrl && BUNDLED_SLIDE_MAP[imageUrl]) {
    return BUNDLED_SLIDE_MAP[imageUrl];
  }
  if (imageUrl && (imageUrl.startsWith('http') || imageUrl.startsWith('data:'))) {
    return imageUrl;
  }
  const fallbacks = [heroSlide1, heroSlide2, heroSlide3];
  return fallbacks[index % fallbacks.length];
}

export const FALLBACK_SLIDES = [
  {
    _id: 'fallback-slide-1',
    title: 'Multi-School Assessments, Built for Academic Clarity',
    subtitle:
      'Run timed quizzes across departments, years, and divisions with complete tenant isolation and instant server-side grading.',
    imageUrl: '/assets/hero-slide-1.svg',
    ctaText: 'Sign In to Portal',
    ctaLink: '/login',
  },
  {
    _id: 'fallback-slide-2',
    title: 'Reusable Question Banks & Zero-Leak Exam Security',
    subtitle:
      'Teachers curate MCQ and True/False banks with explanations while answer keys stay locked on the server during active quizzes.',
    imageUrl: '/assets/hero-slide-2.svg',
    ctaText: 'Explore Features',
    ctaLink: '#features',
  },
  {
    _id: 'fallback-slide-3',
    title: 'Actionable Analytics from Classroom to Campus',
    subtitle:
      'Track class leaderboards, question-level accuracy, department performance, and CSV/PDF reports in real time.',
    imageUrl: '/assets/hero-slide-3.svg',
    ctaText: 'How It Works',
    ctaLink: '#how-it-works',
  },
];

export const HOW_IT_WORKS_STEPS = [
  {
    step: '01',
    role: 'Platform Admin',
    title: 'Provision Schools & Governance',
    description:
      'Onboard institutions, assign dedicated School Admins, manage global landing announcements, and review platform-wide audit trails.',
  },
  {
    step: '02',
    role: 'School Admin',
    title: 'Structure Departments & Faculty',
    description:
      'Configure departments, academic years, divisions, classes, and subjects, then onboard teachers individually or via bulk CSV upload.',
  },
  {
    step: '03',
    role: 'Teacher',
    title: 'Build Banks & Publish Timed Quizzes',
    description:
      'Enroll students, assemble reusable MCQ or True/False question banks, set negative marking, attempt limits, and schedule exam windows.',
  },
  {
    step: '04',
    role: 'Student',
    title: 'Attempt Securely & Track Growth',
    description:
      'Take distraction-free quizzes with live timers and auto-save, then review server-verified scores, grades, and answer explanations.',
  },
];

export const ROLE_BENEFIT_CARDS = [
  {
    role: 'Platform Admin',
    badge: 'Multi-Tenant Core',
    accentClass: 'role-card--primary',
    summary: 'Centralized oversight across all partner schools without cross-tenant leakage.',
    points: [
      'Create, activate, or suspend schools & School Admins',
      'Curate landing carousel slides, features & FAQs',
      'Broadcast platform-wide system announcements',
      'Inspect security and authentication audit logs',
    ],
  },
  {
    role: 'School Admin',
    badge: 'Campus Control',
    accentClass: 'role-card--accent',
    summary: 'Mirror your exact academic hierarchy with zero spreadsheet chaos.',
    points: [
      'Tree builder for Department -> Year -> Division -> Class',
      'Assign teachers to subjects and classes seamlessly',
      'Single-click & bulk CSV teacher onboarding with temp passwords',
      'Department & subject performance reports across campus',
    ],
  },
  {
    role: 'Teacher',
    badge: 'Assessment Studio',
    accentClass: 'role-card--primary',
    summary: 'Author rigorous quizzes once, reuse forever, and grade automatically.',
    points: [
      'Private & school-shared reusable question banks',
      'Bulk CSV import for students and question sets',
      'Configurable shuffle, negative marking & attempt limits',
      'Question-wise accuracy analytics & CSV/PDF mark sheets',
    ],
  },
  {
    role: 'Student',
    badge: 'Focused Exam Mode',
    accentClass: 'role-card--accent',
    summary: 'Reliable, mobile-ready exam experience with transparent academic history.',
    points: [
      'Server-synchronized countdown timer & auto-submit safety',
      'Question navigator palette with Mark-for-Review',
      'Background auto-save protects against connection drops',
      'Instant grades & detailed solution review when permitted',
    ],
  },
];
