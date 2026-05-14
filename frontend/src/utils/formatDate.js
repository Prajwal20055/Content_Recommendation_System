// ============================================
// Date Formatting – QuizIQ
// ============================================

/**
 * Format a date to a readable string
 * @param {string|Date} date
 * @param {object} options - Intl.DateTimeFormat options
 */
export const formatDate = (date, options = {}) => {
  if (!date) return '—';
  const d = new Date(date);
  if (isNaN(d)) return '—';
  const defaultOpts = { day: 'numeric', month: 'short', year: 'numeric' };
  return new Intl.DateTimeFormat('en-IN', { ...defaultOpts, ...options }).format(d);
};

/**
 * Format relative time (e.g. "2 hours ago")
 */
export const formatRelativeTime = (date) => {
  if (!date) return '—';
  const d    = new Date(date);
  const now  = new Date();
  const diff = now - d; // ms

  const seconds = Math.floor(diff / 1000);
  const minutes = Math.floor(seconds / 60);
  const hours   = Math.floor(minutes / 60);
  const days    = Math.floor(hours / 24);
  const weeks   = Math.floor(days / 7);
  const months  = Math.floor(days / 30);
  const years   = Math.floor(days / 365);

  if (seconds < 60)  return 'just now';
  if (minutes < 60)  return `${minutes}m ago`;
  if (hours < 24)    return `${hours}h ago`;
  if (days < 7)      return `${days}d ago`;
  if (weeks < 5)     return `${weeks}w ago`;
  if (months < 12)   return `${months}mo ago`;
  return `${years}y ago`;
};

/**
 * Format a date as "Mon, 14 May 2026"
 */
export const formatLong = (date) =>
  formatDate(date, { weekday: 'short', day: 'numeric', month: 'long', year: 'numeric' });

/**
 * Format a date as "14/05/2026"
 */
export const formatShort = (date) =>
  formatDate(date, { day: '2-digit', month: '2-digit', year: 'numeric' });

/**
 * Format a date as time string "13:45"
 */
export const formatTime = (date) => {
  if (!date) return '—';
  const d = new Date(date);
  return d.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' });
};

/**
 * Check if a date is today
 */
export const isToday = (date) => {
  const d   = new Date(date);
  const now = new Date();
  return d.toDateString() === now.toDateString();
};

/**
 * Get days since a date
 */
export const daysSince = (date) => {
  const diff = new Date() - new Date(date);
  return Math.floor(diff / (1000 * 60 * 60 * 24));
};
