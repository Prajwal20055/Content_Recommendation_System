// ============================================
// ActivityFeed – Dashboard Component
// ============================================
import { useState, useEffect } from 'react';
import { formatRelativeTime } from '../../utils/formatDate';
import recommendationService from '../../services/recommendationService';

const TYPE_CONFIG = {
  quiz:     { emoji: '🧪', dotClass: 'activity-dot--quiz' },
  resource: { emoji: '🎬', dotClass: 'activity-dot--resource' },
  trophy:   { emoji: '🏆', dotClass: 'activity-dot--trophy' },
  note:     { emoji: '📝', dotClass: 'activity-dot--note' },
};

const ActivityFeed = () => {
  const [activities, setActivities] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchActivities = async () => {
      try {
        const res = await recommendationService.getActivityFeed(10);
        if (res?.activities) {
          setActivities(res.activities);
        }
      } catch (err) {
        console.error('Failed to load activity feed', err);
      } finally {
        setLoading(false);
      }
    };
    fetchActivities();
  }, []);

  return (
    <div className="activity-feed">
      <div className="chart-card__header">
        <h3 className="chart-card__title">Recent Activity</h3>
        <span className="badge badge-primary">Live</span>
      </div>

      <div>
        {loading ? (
          <div style={{ padding: '2rem', textAlign: 'center', color: 'var(--color-text-muted)' }}>
            Loading activity...
          </div>
        ) : activities.length === 0 ? (
          <div style={{ padding: '2rem', textAlign: 'center', color: 'var(--color-text-muted)' }}>
            No activity yet. Take a quiz to get started! 🚀
          </div>
        ) : (
          activities.map((item, idx) => {
            const cfg = TYPE_CONFIG[item.type] || TYPE_CONFIG.resource;
            return (
              <div
                key={item.id || idx}
                className="activity-item animate-fade-in"
                style={{ animationDelay: `${idx * 0.07}s` }}
              >
                <div className={`activity-dot ${cfg.dotClass}`} aria-hidden="true">
                  {cfg.emoji}
                </div>
                <div className="activity-content">
                  <div className="activity-title">{item.title}</div>
                  <div className="activity-time">
                    {item.time ? formatRelativeTime(new Date(item.time)) : ''}
                    {item.score !== undefined && (
                      <span style={{
                        marginLeft: '8px',
                        color: item.score >= 75 ? 'var(--color-secondary)' : 'var(--color-warning)',
                        fontWeight: 700,
                      }}>
                        · Score: {item.score}%
                      </span>
                    )}
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};

export default ActivityFeed;
