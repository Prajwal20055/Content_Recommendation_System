// ============================================
// RecommendationList Component
// ============================================
import RecommendationCard from './RecommendationCard';
import Loader from '../common/Loader';
import ErrorMessage from '../common/ErrorMessage';

const RecommendationList = ({ items = [], loading, error, onRetry, onBookmark }) => {
  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', padding: '48px' }}>
        <Loader text="Loading recommendations…" />
      </div>
    );
  }

  if (error) {
    return <ErrorMessage message={error} onRetry={onRetry} />;
  }

  if (!items.length) {
    return (
      <div className="rec-empty animate-fade-in">
        <div className="rec-empty__icon">🔍</div>
        <h3 className="rec-empty__title">No Results Found</h3>
        <p className="rec-empty__text">
          Try adjusting your filters or search query to find what you're looking for.
        </p>
      </div>
    );
  }

  return (
    <div className="rec-grid stagger" id="rec-list">
      {items.map((item, idx) => (
        <RecommendationCard
          key={item.id || idx}
          item={item}
          onBookmark={onBookmark}
        />
      ))}
    </div>
  );
};

export default RecommendationList;
