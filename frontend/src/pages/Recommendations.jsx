// ============================================
// Recommendations Page – QuizIQ
// ============================================
import { useState, useMemo, useEffect } from 'react';
import { useParams, useSearchParams, Link, useNavigate } from 'react-router-dom';
import { FiStar, FiExternalLink, FiArrowLeft } from 'react-icons/fi';
import RecommendationFilter from '../components/recommendations/RecommendationFilter';
import RecommendationList   from '../components/recommendations/RecommendationList';
import { CONTENT_TYPES } from '../utils/constants';
import recommendationService from '../services/recommendationService';
import useAuth from '../hooks/useAuth';
import '../styles/recommendations.css';

const DIFFICULTY_COLORS = {
  Beginner:     { bg: 'rgba(0,212,170,0.15)', color: '#00d4aa', label: '📗 Beginner (Easy)' },
  Intermediate: { bg: 'rgba(255,179,71,0.15)', color: '#ffb347', label: '📙 Intermediate' },
  Advanced:     { bg: 'rgba(255,101,132,0.15)', color: '#ff6584', label: '📕 Expert (Advanced)' },
};

const Recommendations = () => {
  const { category } = useParams();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const score = searchParams.get('score');

  const [filters, setFilters] = useState({ 
    type: CONTENT_TYPES.ALL, 
    search: '', 
    difficulty: '', 
    subject: '',
    status: searchParams.get('status') || ''
  });
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [courseData, setCourseData] = useState(null);
  const [manualDifficulty, setManualDifficulty] = useState(null);
  const { user } = useAuth();

  useEffect(() => {
    const fetchRecs = async () => {
      setLoading(true);
      try {
        let mappedItems = [];
        let localCourseData = null;
        if (category) {
          // Course-specific recommendations
          const data = await recommendationService.getCourseRecommendations(category, score, manualDifficulty);
          if (data) {
            localCourseData = data;
            setCourseData(data);
            // Map resources to match RecommendationCard format
            mappedItems = (data.resources || []).map((r, i) => ({
              id: r._id || r.resource_id || `res-${i}`,
              title: r.title,
              description: r.description || `${r.difficulty} level resource for ${data.course}`,
              type: (r.type || 'notes').toLowerCase(),
              difficulty: (r.difficulty || '').toLowerCase(),
              tags: r.tags || '',
              subject: r.category || data.course,
              url: r.url || '#',
              rating: '4.5',
              matchScore: score ? (100 - Math.abs(parseInt(score) - 70)) : 80,
            }));
          }
        } else {
          // General recommendations
          const data = await recommendationService.getRecommendations();
          mappedItems = (data || []).map((r, i) => ({
            id: r._id || r.resource_id || `res-${i}`,
            title: r.title,
            description: r.description || r.title,
            type: (r.type || 'notes').toLowerCase(),
            difficulty: (r.difficulty || '').toLowerCase(),
            tags: r.tags || '',
            subject: r.category || r.subject || 'General',
            url: r.url || '#',
            rating: '4.5',
            matchScore: r.matchScore || 85,
          }));
        }

        // Fetch user tracked resources to inject status
        try {
          const trackedData = await recommendationService.getUserResources();
          const allTracked = [...(trackedData.ongoing || []), ...(trackedData.completed || [])];
          const trackedMap = {};
          
          allTracked.forEach(r => {
            trackedMap[r.resource_id] = r.status;
          });
          
          // Inject status into existing items
          mappedItems = mappedItems.map(item => ({
            ...item,
            status: trackedMap[item.id] || null
          }));

          // Add any tracked items that are NOT in mappedItems
          const existingIds = new Set(mappedItems.map(i => i.id));
          allTracked.forEach(r => {
            if (!existingIds.has(r.resource_id)) {
              // If viewing a specific course, restrict appended items to that course & difficulty
              if (category && localCourseData) {
                const isSameCategory = r.category?.toLowerCase() === category.toLowerCase() || 
                                       r.category?.toLowerCase() === localCourseData?.course?.toLowerCase();
                const isSameDifficulty = !localCourseData?.difficulty || 
                                         r.difficulty?.toLowerCase() === localCourseData.difficulty.toLowerCase();
                
                if (!isSameCategory || !isSameDifficulty) return;
              }
              
              mappedItems.push({
                id: r.resource_id,
                title: r.title,
                description: 'You interacted with this resource previously.',
                type: 'notes', // Fallback type
                difficulty: r.difficulty?.toLowerCase() || '',
                subject: r.category || '',
                url: r.url || '#',
                rating: '4.5',
                matchScore: 90,
                status: r.status
              });
            }
          });
        } catch (e) {
          console.error("Failed to load tracked resources", e);
        }

        setItems(mappedItems);
      } catch (err) {
        console.error("Failed to fetch recommendations", err);
      } finally {
        setLoading(false);
      }
    };
    fetchRecs();
  }, [category, score, manualDifficulty]);

  const handleFilterChange = (patch) => setFilters((f) => ({ ...f, ...patch }));

  const handleBookmark = (id, bookmarked) => {
    console.log(`Bookmark item ${id}: ${bookmarked}`);
  };

  const filtered = useMemo(() => {
    return items.filter((item) => {
      if (filters.type !== CONTENT_TYPES.ALL && item.type !== filters.type) return false;
      if (filters.difficulty && item.difficulty && item.difficulty.toLowerCase() !== filters.difficulty.toLowerCase()) return false;
      if (filters.subject && item.subject && item.subject.toLowerCase() !== filters.subject.toLowerCase()) return false;
      
      if (filters.status) {
        if (filters.status === 'unstarted' && item.status) return false;
        if (filters.status !== 'unstarted' && item.status !== filters.status) return false;
      }
      
      const titleMatches = item.title && item.title.toLowerCase().includes(filters.search.toLowerCase());
      const descMatches = item.description && item.description.toLowerCase().includes(filters.search.toLowerCase());
      const tagsMatches = item.tags && item.tags.toLowerCase().includes(filters.search.toLowerCase());
      if (filters.search && !titleMatches && !descMatches && !tagsMatches) return false;
      return true;
    });
  }, [items, filters]);

  const diffStyle = courseData?.difficulty ? DIFFICULTY_COLORS[courseData.difficulty] : null;

  return (
    <div className="page-container" id="recommendations-page">
      {/* Course-specific banner */}
      {category && courseData && (
        <div style={{
          background: 'var(--gradient-card)',
          border: '1px solid var(--color-border-accent)',
          borderRadius: 'var(--radius-lg)',
          padding: '24px 28px',
          marginBottom: '24px',
          animation: 'fadeIn 0.5s ease',
        }}>
          <Link to="/dashboard" style={{
            display: 'inline-flex', alignItems: 'center', gap: '6px',
            color: 'var(--color-text-muted)', fontSize: '0.8rem', marginBottom: '12px',
            textDecoration: 'none',
          }}>
            <FiArrowLeft size={14} /> Back to Dashboard
          </Link>
          
          <h2 style={{ fontSize: '1.4rem', fontWeight: 800, marginBottom: '8px' }}>
            🎯 {courseData.course} — Personalized Resources
          </h2>

          <div style={{ display: 'flex', alignItems: 'center', gap: '16px', flexWrap: 'wrap' }}>
            {score && (
              <div style={{
                display: 'flex', alignItems: 'center', gap: '8px',
                padding: '6px 14px', borderRadius: '20px',
                background: 'rgba(108,99,255,0.15)', fontSize: '0.85rem', fontWeight: 700,
              }}>
                📊 Your Score: <span style={{ color: 'var(--color-primary-light)' }}>{score}%</span>
              </div>
            )}
            {diffStyle && (
              <div style={{
                display: 'flex', alignItems: 'center', gap: '8px',
                padding: '6px 14px', borderRadius: '20px',
                background: diffStyle.bg, color: diffStyle.color,
                fontSize: '0.85rem', fontWeight: 700,
              }}>
                {diffStyle.label}
              </div>
            )}
            <div style={{ fontSize: '0.8rem', color: 'var(--color-text-muted)' }}>
              {courseData.total} resources found
            </div>
          </div>

          <p style={{ fontSize: '0.85rem', color: 'var(--color-text-secondary)', marginTop: '10px' }}>
            {parseInt(score) < 40
              ? "Start with these beginner-friendly resources to build a strong foundation."
              : parseInt(score) < 70
              ? "You have a good base! These intermediate resources will help you level up."
              : "Great score! Challenge yourself with these advanced, expert-level resources."
            }
          </p>
        </div>
      )}

      {/* Standard header (for non-course view) */}
      {!category && (
        <div className="page-header">
          <h1 className="page-title">
            <FiStar style={{ display: 'inline', marginRight: '10px', color: 'var(--color-warning)' }} />
            My <span className="gradient-text">Recommendations</span>
          </h1>
          <p className="page-subtitle">
            AI-curated resources personalized to your learning history and performance
          </p>
        </div>
      )}

      <RecommendationFilter 
        filters={filters} 
        onChange={handleFilterChange} 
        hideSubjectAndLevel={!!category}
      />

      {/* Result count */}
      <div style={{
        fontSize: 'var(--font-size-sm)', color: 'var(--color-text-muted)',
        marginBottom: '20px',
      }}>
        Showing <strong style={{ color: 'var(--color-text-primary)' }}>{filtered.length}</strong> resources
        {filters.search && ` for "${filters.search}"`}
      </div>

      <RecommendationList
        items={filtered}
        loading={loading}
        error={null}
        onBookmark={handleBookmark}
      />

      {/* Level Navigation Buttons */}
      {category && !loading && courseData && (
        <div style={{
          marginTop: '56px',
          padding: '24px',
          borderTop: '1px solid var(--color-border)',
          display: 'flex',
          justifyContent: 'center',
          gap: '20px',
          animation: 'fadeIn 0.5s ease'
        }}>
          {courseData.difficulty !== 'Beginner' && (
            <button 
              className="btn btn-outline"
              onClick={() => setManualDifficulty(courseData.difficulty === 'Advanced' ? 'Intermediate' : 'Beginner')}
              style={{ padding: '10px 24px', borderRadius: 'var(--radius-md)' }}
            >
              ⬅️ Previous Level ({courseData.difficulty === 'Advanced' ? 'Intermediate' : 'Beginner'})
            </button>
          )}

          {courseData.difficulty !== 'Advanced' && (
            <button 
              className={`btn ${items.length > 0 && items.every(item => item.status === 'completed') ? 'btn-primary' : 'btn-outline'}`}
              onClick={() => {
                if (items.length > 0 && items.every(item => item.status === 'completed')) {
                  // Navigate to the quiz for a level-up assessment
                  navigate(`/quiz/course/${encodeURIComponent(category)}?levelUp=true`);
                } else {
                  alert("Please complete all resources in this level before taking the level-up assessment!");
                }
              }}
              style={{ 
                padding: '10px 24px', 
                borderRadius: 'var(--radius-md)',
                cursor: items.length > 0 && items.every(item => item.status === 'completed') ? 'pointer' : 'not-allowed',
                opacity: items.length > 0 && items.every(item => item.status === 'completed') ? 1 : 0.5
              }}
            >
              Take Level-Up Quiz 🏆
            </button>
          )}
        </div>
      )}
    </div>
  );
};

export default Recommendations;
