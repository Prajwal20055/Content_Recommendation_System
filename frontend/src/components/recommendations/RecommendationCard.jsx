// ============================================
// RecommendationCard Component
// ============================================
import { useState } from 'react';
import { FiClock, FiStar, FiBookmark, FiExternalLink, FiPlay, FiFileText, FiCheck, FiCheckCircle } from 'react-icons/fi';
import { capitalize, getContentTypeIcon } from '../../utils/helperFunctions';
import { formatRelativeTime } from '../../utils/formatDate';
import recommendationService from '../../services/recommendationService';

const TYPE_ICONS = { video: <FiPlay size={14} />, notes: <FiFileText size={14} />, quiz: '🧪' };
const TYPE_COLORS = {
  video: { bg: 'rgba(108,99,255,0.15)', color: '#8b83ff' },
  notes: { bg: 'rgba(0,212,170,0.15)',  color: '#00d4aa' },
  quiz:  { bg: 'rgba(255,101,132,0.15)', color: '#ff6584' },
};

const RecommendationCard = ({ item, onBookmark }) => {
  const [bookmarked, setBookmarked] = useState(item?.bookmarked || false);
  const [status, setStatus] = useState(item?.status || null); // null, 'ongoing', 'completed'

  const handleBookmark = (e) => {
    e.stopPropagation();
    setBookmarked((b) => !b);
    onBookmark?.(item.id, !bookmarked);
  };

  const handleOpen = async (e) => {
    e.preventDefault();
    window.open(item?.url || '#', '_blank');
    
    // Track as ongoing if not already completed
    if (status !== 'completed') {
      setStatus('ongoing');
      try {
        await recommendationService.trackResourceOpen({
          resource_id: item.id,
          title: item.title,
          category: item.subject,
          difficulty: item.difficulty,
          url: item.url
        });
      } catch (err) {
        console.error("Failed to track resource", err);
      }
    }
  };

  const handleComplete = async (e) => {
    e.stopPropagation();
    setStatus('completed');
    try {
      await recommendationService.markResourceComplete(item.id);
    } catch (err) {
      console.error("Failed to mark complete", err);
    }
  };

  const typeStyle = TYPE_COLORS[item?.type] || TYPE_COLORS.notes;
  const emoji     = getContentTypeIcon(item?.type);
  const matchPct  = item?.matchScore ?? Math.floor(60 + Math.random() * 40);

  return (
    <article className="rec-card animate-fade-in" id={`rec-card-${item?.id}`}>
      {/* Thumbnail */}
      <div className="rec-card__thumbnail">
        <div className="rec-card__thumbnail-icon" aria-hidden="true">{emoji}</div>

        <div className="rec-card__type-badge">
          <span
            className="badge"
            style={{ background: typeStyle.bg, color: typeStyle.color, border: `1px solid ${typeStyle.color}40` }}
          >
            {capitalize(item?.type || 'notes')}
          </span>
        </div>

        <button
          className={`rec-card__bookmark ${bookmarked ? 'rec-card__bookmark--active' : ''}`}
          onClick={handleBookmark}
          aria-label={bookmarked ? 'Remove bookmark' : 'Add bookmark'}
        >
          <FiBookmark size={14} fill={bookmarked ? 'currentColor' : 'none'} />
        </button>
      </div>

      {/* Body */}
      <div className="rec-card__body">
        <h3 className="rec-card__title">{item?.title || 'Untitled Resource'}</h3>
        <p className="rec-card__description">
          {item?.description || 'No description available for this resource.'}
        </p>

        <div className="rec-card__meta">
          {item?.duration && (
            <span className="rec-card__meta-item">
              <FiClock size={12} /> {item.duration}
            </span>
          )}
          <span className="rec-card__rating">
            <FiStar size={12} fill="currentColor" />
            {item?.rating ?? '4.5'}
          </span>
          {item?.subject && (
            <span className="badge badge-primary">{item.subject}</span>
          )}
          {item?.difficulty && (
            <span className={`badge badge-${item.difficulty === 'beginner' ? 'success' : item.difficulty === 'intermediate' ? 'warning' : 'danger'}`}>
              {capitalize(item.difficulty)}
            </span>
          )}
        </div>
      </div>

      {/* Footer */}
      <div className="rec-card__footer" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        {status === 'completed' ? (
          <div style={{ color: 'var(--color-success)', display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.85rem', fontWeight: 'bold' }}>
            <FiCheckCircle size={16} /> Completed
          </div>
        ) : (
          <div className="rec-match">
            <span className="rec-match__label">Match</span>
            <div className="rec-match__bar" role="progressbar" aria-valuenow={matchPct} aria-valuemin={0} aria-valuemax={100}>
              <div className="rec-match__fill" style={{ width: `${matchPct}%` }} />
            </div>
            <span className="rec-match__percent">{matchPct}%</span>
          </div>
        )}

        <div style={{ display: 'flex', gap: '8px' }}>
          {status === 'ongoing' && (
            <button
              onClick={handleComplete}
              className="btn"
              style={{
                padding: '7px 10px', fontSize: '0.78rem', background: 'var(--color-success)',
                color: 'white', border: 'none', borderRadius: 'var(--radius-md)'
              }}
              title="Mark as completed"
            >
              <FiCheck size={14} /> Done
            </button>
          )}
          <button
            onClick={handleOpen}
            className={status === 'completed' ? "btn btn-secondary" : "btn btn-primary"}
            style={{ padding: '7px 14px', fontSize: '0.78rem', border: 'none', cursor: 'pointer' }}
          >
            <FiExternalLink size={13} /> {status === 'ongoing' ? 'Continue' : 'Open'}
          </button>
        </div>
      </div>
    </article>
  );
};

export default RecommendationCard;
