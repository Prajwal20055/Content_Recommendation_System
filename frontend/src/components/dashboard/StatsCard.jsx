// ============================================
// StatsCard – Dashboard Component
// ============================================
import { FiTrendingUp, FiTrendingDown } from 'react-icons/fi';

const StatsCard = ({ icon, value, label, change, changeType = 'up', variant = 'purple', delay = 0, onClick }) => {
  const CardContainer = onClick ? 'button' : 'div';
  
  return (
    <CardContainer
      className={`stats-card stats-card--${variant} animate-fade-in`}
      style={{ 
        animationDelay: `${delay}s`,
        cursor: onClick ? 'pointer' : 'default',
        border: onClick ? '1px solid transparent' : undefined,
        textAlign: 'left',
        width: '100%',
        display: 'block'
      }}
      onClick={onClick}
    >
      <div className="stats-card__icon" aria-hidden="true">{icon}</div>
      <div className="stats-card__value gradient-text">{value}</div>
      <div className="stats-card__label">{label}</div>
      {change !== undefined && (
        <div className={`stats-card__change stats-card__change--${changeType}`}>
          {changeType === 'up'
            ? <FiTrendingUp size={13} />
            : <FiTrendingDown size={13} />}
          {change}
        </div>
      )}
    </CardContainer>
  );
};

export default StatsCard;
