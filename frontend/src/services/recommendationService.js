// ============================================
// Recommendation Service – QuizIQ
// ============================================
import api from './api';
import { toQueryString } from '../utils/helperFunctions';

const recommendationService = {
  /**
   * Get personalized recommendations for the logged-in user
   */
  getRecommendations: async (filters = {}) => {
    const query = toQueryString(filters);
    const { data } = await api.get(`/recommendations${query ? `?${query}` : ''}`);
    return data;
  },

  /**
   * Get a single recommendation by ID
   */
  getById: async (id) => {
    const { data } = await api.get(`/recommendations/${id}`);
    return data;
  },

  /**
   * Get recommendations by subject/topic
   */
  getBySubject: async (subject) => {
    const { data } = await api.get(`/recommendations/subject/${encodeURIComponent(subject)}`);
    return data;
  },

  /**
   * Mark a recommendation as completed
   */
  markCompleted: async (id) => {
    const { data } = await api.post(`/recommendations/${id}/complete`);
    return data;
  },

  /**
   * Rate a recommendation
   */
  rate: async (id, rating) => {
    const { data } = await api.post(`/recommendations/${id}/rate`, { rating });
    return data;
  },

  /**
   * Get quiz list (all available quizzes)
   */
  getQuizzes: async (filters = {}) => {
    const query = toQueryString(filters);
    const { data } = await api.get(`/quiz${query ? `?${query}` : ''}`);
    return data;
  },

  /**
   * Get a single quiz with questions
   */
  getQuizById: async (id) => {
    const { data } = await api.get(`/quiz/${id}`);
    return data;
  },

  /**
   * Submit quiz answers and get result
   */
  submitQuiz: async (quizId, answers, timeTaken) => {
    const { data } = await api.post(`/quiz/${quizId}/submit`, { answers, timeTaken });
    return data;
  },

  /**
   * Get user's quiz history
   */
  getQuizHistory: async () => {
    const { data } = await api.get('/quiz/history');
    return data;
  },

  /**
   * Get dashboard stats
   */
  getDashboardStats: async () => {
    const { data } = await api.get('/analytics/dashboard');
    return data;
  },

  /**
   * Get weekly progress data
   */
  getWeeklyProgress: async () => {
    const { data } = await api.get('/analytics/weekly-progress');
    return data;
  },

  /**
   * Get activity feed
   */
  getActivityFeed: async (limit = 10) => {
    const { data } = await api.get(`/analytics/activity?limit=${limit}`);
    return data;
  },

  /**
   * Get contribution heatmap data (GitHub-style)
   */
  getContributions: async () => {
    const { data } = await api.get('/analytics/contributions');
    return data;
  },

  /**
   * Get quiz for a specific course (for adaptive recommendations)
   */
  getCourseQuiz: async (category) => {
    const { data } = await api.get(`/quiz/course/${encodeURIComponent(category)}`);
    return data;
  },

  /**
   * Check if user has already taken a quiz for a specific course
   */
  getCourseQuizStatus: async (category) => {
    const { data } = await api.get(`/quiz/course/${encodeURIComponent(category)}/status`);
    return data;
  },

  /**
   * Get recommended resources for a course based on quiz score or explicit difficulty
   */
  getCourseRecommendations: async (category, score, difficulty) => {
    const params = new URLSearchParams();
    if (score !== undefined) params.append('score', score);
    if (difficulty) params.append('difficulty', difficulty);
    
    const queryString = params.toString() ? `?${params.toString()}` : '';
    const { data } = await api.get(`/recommendations/course/${encodeURIComponent(category)}${queryString}`);
    return data;
  },

  /**
   * Get available courses list
   */
  getCourses: async () => {
    const { data } = await api.get('/quiz/');
    // Filter to only course quizzes
    return (data || []).filter(q => q.course_category);
  },

  /**
   * Track when user opens a resource (ongoing)
   */
  trackResourceOpen: async (resourceData) => {
    const { data } = await api.post('/analytics/resources/track', resourceData);
    return data;
  },

  /**
   * Mark tracked resource as complete
   */
  markResourceComplete: async (resource_id) => {
    const { data } = await api.put('/analytics/resources/complete', { resource_id });
    return data;
  },

  /**
   * Get user's tracked resources (ongoing/completed)
   */
  getUserResources: async (status) => {
    const params = status ? `?status=${status}` : '';
    const { data } = await api.get(`/analytics/resources${params}`);
    return data;
  },
};

export default recommendationService;
