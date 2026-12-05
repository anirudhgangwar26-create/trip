export const USER_ROLES = Object.freeze({
  STUDENT: 'student',
  TEACHER: 'teacher',
  SCHOOL_ADMIN: 'school_admin',
  ADMIN: 'admin',
});

export const QUIZ_STATUS = Object.freeze({
  DRAFT: 'draft',
  PUBLISHED: 'published',
  CLOSED: 'closed',
});

export const QUESTION_TYPES = Object.freeze({
  MCQ: 'mcq',
  TRUE_FALSE: 'true_false',
});

export const QUESTION_DIFFICULTY = Object.freeze({
  EASY: 'easy',
  MEDIUM: 'medium',
  HARD: 'hard',
});

export const ATTEMPT_STATUS = Object.freeze({
  IN_PROGRESS: 'in_progress',
  SUBMITTED: 'submitted',
  EVALUATED: 'evaluated',
});

export const NOTIFICATION_TYPES = Object.freeze({
  QUIZ: 'quiz',
  RESULT: 'result',
  ANNOUNCEMENT: 'announcement',
  REMINDER: 'reminder',
});

export const ANNOUNCEMENT_PRIORITY = Object.freeze({
  LOW: 'low',
  MEDIUM: 'medium',
  HIGH: 'high',
});

export const ANNOUNCEMENT_SCOPE = Object.freeze({
  PLATFORM: 'platform',
  SCHOOL: 'school',
  CLASS: 'class',
});

export const SITE_CONTENT_TYPES = Object.freeze({
  CAROUSEL: 'carousel',
  INTRO: 'intro',
  FEATURE: 'feature',
  TESTIMONIAL: 'testimonial',
  STATS: 'stats',
});

export const GRADE_THRESHOLDS = [
  { min: 90, grade: 'A+' },
  { min: 80, grade: 'A' },
  { min: 70, grade: 'B+' },
  { min: 60, grade: 'B' },
  { min: 50, grade: 'C' },
  { min: 40, grade: 'D' },
  { min: 0, grade: 'F' },
];

export const DEFAULT_PAGE_LIMIT = 20;
export const MAX_PAGE_LIMIT = 100;
export const AUTO_SUBMIT_GRACE_MS = 5000;
