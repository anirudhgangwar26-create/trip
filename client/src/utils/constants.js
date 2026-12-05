export const USER_ROLES = Object.freeze({
  ADMIN: 'admin',
  SCHOOL_ADMIN: 'school_admin',
  TEACHER: 'teacher',
  STUDENT: 'student',
});

export const ROLE_LABELS = Object.freeze({
  admin: 'Platform Admin',
  school_admin: 'School Admin',
  teacher: 'Teacher',
  student: 'Student',
});

export const ROLE_HOME_ROUTES = Object.freeze({
  admin: '/admin/dashboard',
  school_admin: '/school-admin/dashboard',
  teacher: '/teacher/dashboard',
  student: '/student/dashboard',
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

export const QUESTION_DIFFICULTIES = Object.freeze({
  EASY: 'easy',
  MEDIUM: 'medium',
  HARD: 'hard',
});

export const PRIORITY_OPTIONS = [
  { value: 'low', label: 'Low' },
  { value: 'medium', label: 'Medium' },
  { value: 'high', label: 'High' },
];
