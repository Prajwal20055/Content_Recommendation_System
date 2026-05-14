// ============================================
// Helper Functions – QuizIQ
// ============================================

import { SCORE_GRADES, DIFFICULTY_COLORS } from './constants';

/**
 * Returns grade info based on score percentage
 */
export const getScoreGrade = (score) => {
  return SCORE_GRADES.find((g) => score >= g.min) || SCORE_GRADES[SCORE_GRADES.length - 1];
};

/**
 * Returns badge variant for a difficulty string
 */
export const getDifficultyBadge = (level) => {
  return DIFFICULTY_COLORS[level?.toLowerCase()] || 'primary';
};

/**
 * Capitalize first letter
 */
export const capitalize = (str = '') =>
  str.charAt(0).toUpperCase() + str.slice(1).toLowerCase();

/**
 * Truncate text to a max length
 */
export const truncate = (text = '', max = 100) =>
  text.length > max ? text.slice(0, max) + '…' : text;

/**
 * Get user initials from name
 */
export const getInitials = (name = '') =>
  name
    .split(' ')
    .slice(0, 2)
    .map((n) => n[0]?.toUpperCase() || '')
    .join('');

/**
 * Format seconds to mm:ss
 */
export const formatTime = (seconds) => {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
};

/**
 * Calculate percentage
 */
export const calcPercent = (value, total) =>
  total === 0 ? 0 : Math.round((value / total) * 100);

/**
 * Shuffle an array (Fisher-Yates)
 */
export const shuffleArray = (arr) => {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};

/**
 * Deep clone an object
 */
export const deepClone = (obj) => JSON.parse(JSON.stringify(obj));

/**
 * Debounce a function
 */
export const debounce = (fn, delay = 300) => {
  let timer;
  return (...args) => {
    clearTimeout(timer);
    timer = setTimeout(() => fn(...args), delay);
  };
};

/**
 * Group array of objects by a key
 */
export const groupBy = (arr, key) =>
  arr.reduce((acc, item) => {
    const group = item[key] ?? 'other';
    if (!acc[group]) acc[group] = [];
    acc[group].push(item);
    return acc;
  }, {});

/**
 * Get a random element from an array
 */
export const randomFrom = (arr) => arr[Math.floor(Math.random() * arr.length)];

/**
 * Clamp a number between min and max
 */
export const clamp = (value, min, max) => Math.max(min, Math.min(max, value));

/**
 * Convert object to URL query string
 */
export const toQueryString = (params = {}) =>
  Object.entries(params)
    .filter(([, v]) => v !== undefined && v !== null && v !== '')
    .map(([k, v]) => `${encodeURIComponent(k)}=${encodeURIComponent(v)}`)
    .join('&');

/**
 * Check if user is authenticated (token exists)
 */
export const isAuthenticated = () => {
  return !!localStorage.getItem('quiziq_token');
};

/**
 * Get content type icon
 */
export const getContentTypeIcon = (type) => {
  const icons = { video: '🎬', notes: '📝', quiz: '🧪', article: '📄' };
  return icons[type?.toLowerCase()] || '📚';
};
