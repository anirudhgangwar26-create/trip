import { GRADE_THRESHOLDS } from '../config/constants.js';

export function calculateGrade(percentage) {
  const numeric = Number(percentage) || 0;
  for (const tier of GRADE_THRESHOLDS) {
    if (numeric >= tier.min) {
      return tier.grade;
    }
  }
  return 'F';
}
