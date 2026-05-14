// ============================================
// Dashboard Page – QuizIQ
// ============================================
import { useState, useEffect, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { FiBookOpen, FiStar, FiZap, FiSearch } from 'react-icons/fi';
import useAuth from '../hooks/useAuth';
import StatsCard from '../components/dashboard/StatsCard';
import ProgressChart from '../components/dashboard/ProgressChart';
import ContributionHeatmap from '../components/dashboard/ContributionHeatmap';
import ActivityFeed from '../components/dashboard/ActivityFeed';
import { ROUTES } from '../utils/constants';
import recommendationService from '../services/recommendationService';
import '../styles/dashboard.css';

const DEFAULT_STATS = [
  { icon: '🧪', value: '-', label: 'Quizzes Completed', change: 'Loading...', changeType: 'up', variant: 'purple' },
  { icon: '⭐', value: '-', label: 'Avg. Score',         change: 'Loading...', changeType: 'up', variant: 'cyan'   },
  { icon: '🎓', value: '-', label: 'Courses Completed',  change: 'Loading...', changeType: 'up', variant: 'gold'   },
  { icon: '📖', value: '-', label: 'Ongoing Courses',    change: 'Loading...', changeType: 'up', variant: 'pink'   },
];

const AVAILABLE_COURSES = [
  { slug: 'java', name: 'Java Programming', icon: '☕', color: '#f89820' },
  { slug: 'python', name: 'Python Programming', icon: '🐍', color: '#3776ab' },
  { slug: 'computer-networks', name: 'Computer Networks', icon: '🌐', color: '#00d4aa' },
];

const Dashboard = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const firstName = user?.name?.split(' ')[0] || 'Learner';
  const [stats, setStats] = useState(DEFAULT_STATS);
  const [weeklyData, setWeeklyData] = useState([]);
  const [courseSearch, setCourseSearch] = useState('');
  const [showSuggestions, setShowSuggestions] = useState(false);
  const searchRef = useRef(null);

  const filteredCourses = AVAILABLE_COURSES.filter(c =>
    c.name.toLowerCase().includes(courseSearch.toLowerCase()) ||
    c.slug.toLowerCase().includes(courseSearch.toLowerCase())
  );

  const handleCourseSelect = (slug) => {
    setCourseSearch('');
    setShowSuggestions(false);
    navigate(`/quiz/course/${slug}`);
  };

  // Close dropdown on outside click
  useEffect(() => {
    const handler = (e) => {
      if (searchRef.current && !searchRef.current.contains(e.target)) setShowSuggestions(false);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const data = await recommendationService.getDashboardStats();
        if (data && data.stats) {
          setStats(data.stats);
        }
      } catch (error) {
        console.error("Failed to load dashboard stats", error);
      }
    };
    const fetchProgress = async () => {
      try {
        const data = await recommendationService.getWeeklyProgress();
        if (data?.weekly) setWeeklyData(data.weekly);
      } catch (error) {
        console.error("Failed to load progress data", error);
      }
    };
    fetchStats();
    fetchProgress();
  }, []);

  return (
    <div className="page-container">
      {/* Hero */}
      <div className="dashboard__hero animate-fade-in">
        <p className="dashboard__hero-greeting">👋 Good day,</p>
        <h1 className="dashboard__hero-title">
          Welcome back,{' '}
          <span className="gradient-text">{firstName}!</span>
        </h1>
        <p className="dashboard__hero-sub">
          Search a course, take a quiz, and get AI-powered learning recommendations!
        </p>

        {/* Course Search Bar */}
        <div ref={searchRef} style={{ position: 'relative', maxWidth: '500px', margin: '20px 0' }}>
          <div style={{
            display: 'flex', alignItems: 'center', gap: '10px',
            background: 'var(--color-bg-card)', border: '2px solid var(--color-border)',
            borderRadius: 'var(--radius-lg)', padding: '12px 18px',
            transition: 'border-color 0.2s ease',
            borderColor: showSuggestions ? 'var(--color-primary)' : 'var(--color-border)',
          }}>
            <FiSearch size={20} style={{ color: 'var(--color-primary)', flexShrink: 0 }} />
            <input
              id="course-search"
              type="text"
              placeholder="Search courses — Java, Python, Computer Networks..."
              value={courseSearch}
              onChange={(e) => { setCourseSearch(e.target.value); setShowSuggestions(true); }}
              onFocus={() => setShowSuggestions(true)}
              style={{
                flex: 1, background: 'transparent', border: 'none', outline: 'none',
                color: 'var(--color-text-primary)', fontSize: '0.95rem',
              }}
              autoComplete="off"
            />
          </div>

          {/* Suggestions Dropdown */}
          {showSuggestions && filteredCourses.length > 0 && (
            <div style={{
              position: 'absolute', top: '100%', left: 0, right: 0, marginTop: '6px',
              background: 'var(--color-bg-secondary)', border: '1px solid var(--color-border)',
              borderRadius: 'var(--radius-md)', overflow: 'hidden',
              boxShadow: 'var(--shadow-lg)', zIndex: 50,
            }}>
              {filteredCourses.map((course) => (
                <button
                  key={course.slug}
                  onClick={() => handleCourseSelect(course.slug)}
                  style={{
                    display: 'flex', alignItems: 'center', gap: '12px', width: '100%',
                    padding: '14px 18px', background: 'transparent', border: 'none',
                    cursor: 'pointer', transition: 'background 0.15s ease',
                    textAlign: 'left', color: 'var(--color-text-primary)',
                  }}
                  onMouseEnter={e => e.currentTarget.style.background = 'rgba(108,99,255,0.1)'}
                  onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
                >
                  <span style={{ fontSize: '1.4rem' }}>{course.icon}</span>
                  <div>
                    <div style={{ fontWeight: 700, fontSize: '0.9rem' }}>{course.name}</div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--color-text-muted)' }}>
                      Take assessment quiz → Get personalized resources
                    </div>
                  </div>
                  <span style={{
                    marginLeft: 'auto', fontSize: '0.7rem', fontWeight: 600,
                    padding: '4px 10px', borderRadius: '20px',
                    background: 'rgba(108,99,255,0.15)', color: 'var(--color-primary-light)',
                  }}>
                    Start Quiz →
                  </span>
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="dashboard__hero-actions">
          <Link to={ROUTES.QUIZ} className="btn btn-primary" id="hero-start-quiz">
            <FiBookOpen size={16} /> All Quizzes
          </Link>
          <Link to={ROUTES.RECOMMENDATIONS} className="btn btn-secondary" id="hero-recommendations">
            <FiStar size={16} /> My Recommendations
          </Link>
        </div>
      </div>

      {/* Stats */}
      <section aria-label="Learning statistics">
        <div className="stats-grid stagger">
          {stats.map((s, i) => {
            let onClick = undefined;
            if (s.label === 'Ongoing Courses') {
              onClick = () => navigate('/recommendations?status=ongoing');
            } else if (s.label === 'Courses Completed') {
              onClick = () => navigate('/recommendations?status=completed');
            }
            return <StatsCard key={i} {...s} delay={i * 0.1} onClick={onClick} />;
          })}
        </div>
      </section>

      {/* Charts: Weekly Activity + Contribution Heatmap side by side */}
      <section style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px', marginBottom: '24px' }} aria-label="Progress charts">
        {/* Area Chart */}
        <div className="chart-card animate-fade-in" style={{ animationDelay: '0.3s' }}>
          <div className="chart-card__header">
            <h2 className="chart-card__title">Weekly Activity</h2>
            <span className="badge badge-primary">This Week</span>
          </div>
          <ProgressChart type="area" data={weeklyData} />
        </div>

        {/* Contribution Heatmap */}
        <div className="chart-card animate-fade-in" style={{ animationDelay: '0.4s' }}>
          <div className="chart-card__header">
            <h2 className="chart-card__title">📅 Learning Activity</h2>
            <span className="badge badge-primary">Last 90 Days</span>
          </div>
          <ContributionHeatmap />
        </div>
      </section>

      {/* Activity Feed + Quick Actions */}
      <section style={{ display: 'grid', gridTemplateColumns: '1fr 340px', gap: '24px', alignItems: 'start' }}>
        <ActivityFeed />

        {/* Quick Actions */}
        <div className="animate-fade-in" style={{ animationDelay: '0.5s' }}>
          <h2 className="section-title"><FiZap size={20} style={{ color: 'var(--color-warning)' }} /> Quick Actions</h2>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {[
              { to: ROUTES.QUIZ,            icon: '🧪', label: 'Take a Random Quiz',         sub: 'AI picks the perfect quiz for you' },
              { to: ROUTES.RECOMMENDATIONS, icon: '🎬', label: 'Browse Video Lessons',        sub: 'Curated video recommendations' },
              { to: ROUTES.RECOMMENDATIONS, icon: '📝', label: 'Download Study Notes',        sub: 'PDF notes for your weak areas' },
              { to: ROUTES.PROFILE,         icon: '⚙️', label: 'Update Preferences',          sub: 'Fine-tune your learning profile' },
            ].map(({ to, icon, label, sub }, i) => (
              <Link
                key={i}
                to={to}
                style={{
                  display: 'flex', alignItems: 'center', gap: '14px',
                  padding: '14px 16px',
                  background: 'var(--color-bg-card)',
                  border: '1px solid var(--color-border)',
                  borderRadius: 'var(--radius-md)',
                  textDecoration: 'none', color: 'var(--color-text-primary)',
                  transition: 'all 0.2s ease',
                }}
                onMouseEnter={e => {
                  e.currentTarget.style.background = 'var(--color-bg-card-hover)';
                  e.currentTarget.style.borderColor = 'var(--color-primary)';
                  e.currentTarget.style.transform = 'translateX(4px)';
                }}
                onMouseLeave={e => {
                  e.currentTarget.style.background = 'var(--color-bg-card)';
                  e.currentTarget.style.borderColor = 'var(--color-border)';
                  e.currentTarget.style.transform = 'translateX(0)';
                }}
              >
                <span style={{ fontSize: '24px' }}>{icon}</span>
                <div>
                  <div style={{ fontWeight: 600, fontSize: 'var(--font-size-sm)' }}>{label}</div>
                  <div style={{ fontSize: 'var(--font-size-xs)', color: 'var(--color-text-muted)' }}>{sub}</div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
};

export default Dashboard;
