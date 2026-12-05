import { Camera, FileSpreadsheet, Layers, ShieldCheck, Sparkles, Timer } from 'lucide-react';

const ICON_MAP = {
  ShieldCheck,
  Timer,
  FileSpreadsheet,
  Camera,
  Layers,
  Sparkles,
};

export const FALLBACK_FEATURES = [
  {
    _id: 'f1',
    title: 'Strict School Isolation',
    subtitle: 'Tenant-scoped data boundaries',
    description:
      'Every school operates in its own isolated academic workspace with dedicated departments, years, divisions, and faculty.',
    iconName: 'ShieldCheck',
  },
  {
    _id: 'f2',
    title: 'Server-Validated Quiz Timer',
    subtitle: 'Tamper-proof exam sessions',
    description:
      'Countdown timers, attempt limits, negative marking, auto-save, and auto-submit are enforced directly on the backend.',
    iconName: 'Timer',
  },
  {
    _id: 'f3',
    title: 'Bulk CSV Onboarding',
    subtitle: 'Onboard entire classes in seconds',
    description:
      'Import teachers, students, and question banks via CSV with instant row-level validation reports and temporary passwords.',
    iconName: 'FileSpreadsheet',
  },
  {
    _id: 'f4',
    title: 'Question Snapshot Integrity',
    subtitle: 'Accurate historical grading',
    description:
      'Each student attempt freezes a snapshot of question text, marks, and options so later edits never skew past results.',
    iconName: 'Camera',
  },
];

export function getFeatureIconComponent(iconName) {
  return ICON_MAP[iconName] || Sparkles;
}
