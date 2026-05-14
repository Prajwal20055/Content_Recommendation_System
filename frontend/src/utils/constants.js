// ============================================
// Constants – QuizIQ
// ============================================

export const APP_NAME = 'QuizIQ';

export const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api';

export const ROUTES = {
  HOME:            '/',
  LOGIN:           '/login',
  REGISTER:        '/register',
  DASHBOARD:       '/dashboard',
  RECOMMENDATIONS: '/recommendations',
  QUIZ:            '/quiz',
  QUIZ_ACTIVE:     '/quiz/:id',
  PROFILE:         '/profile',
  NOT_FOUND:       '*',
};

export const CONTENT_TYPES = {
  VIDEO:  'video',
  NOTES:  'notes',
  QUIZ:   'quiz',
  ALL:    'all',
};

export const DIFFICULTY_LEVELS = {
  BEGINNER:     'beginner',
  INTERMEDIATE: 'intermediate',
  ADVANCED:     'advanced',
};

export const DIFFICULTY_COLORS = {
  beginner:     'success',
  intermediate: 'warning',
  advanced:     'danger',
};

export const QUIZ_STATUS = {
  NOT_STARTED: 'not_started',
  IN_PROGRESS: 'in_progress',
  COMPLETED:   'completed',
};

export const SCORE_GRADES = [
  { min: 90, label: 'Excellent! 🏆',    color: '#00d4aa' },
  { min: 75, label: 'Great Job! 🎉',    color: '#6c63ff' },
  { min: 60, label: 'Good Work! 👍',    color: '#ffb347' },
  { min: 40, label: 'Keep Practicing ✊', color: '#ff9f43' },
  { min: 0,  label: 'Keep Going! 💪',   color: '#ff6584' },
];

export const SUBJECTS = [
  'Mathematics',
  'Physics',
  'Chemistry',
  'Biology',
  'Computer Science',
  'History',
  'Geography',
  'English',
  'Economics',
  'Psychology',
];

export const LOCAL_STORAGE_KEYS = {
  TOKEN:     'quiziq_token',
  USER:      'quiziq_user',
  THEME:     'quiziq_theme',
  BOOKMARKS: 'quiziq_bookmarks',
};

export const DEFAULT_QUIZ_TIME = 30; // seconds per question

export const TOAST_DURATION = 3000; // ms
