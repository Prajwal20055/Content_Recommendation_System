// ============================================
// QuizCard Component – List item card
// ============================================
import { Link } from 'react-router-dom';
import { FiClock, FiBookOpen, FiBarChart2, FiPlay } from 'react-icons/fi';
import { capitalize } from '../../utils/helperFunctions';

const DIFF_STYLE = {
  beginner:     { bg: 'rgba(0,212,170,0.15)',  color: 'var(--color-secondary)', label: 'Beginner' },
  intermediate: { bg: 'rgba(255,179,71,0.15)', color: 'var(--color-warning)',   label: 'Intermediate' },
  advanced:     { bg: 'rgba(255,101,132,0.15)', color: 'var(--color-accent)',   label: 'Advanced' },
};

const QuizCard = ({ quiz, delay = 0 }) => {
  const diff = DIFF_STYLE[quiz?.difficulty] || DIFF_STYLE.beginner;

  return (
    <div
      className="quiz-card animate-fade-in"
      style={{ animationDelay: `${delay}s` }}
      id={`quiz-card-${quiz?.id}`}
    >
      <div className="quiz-card__accent" aria-hidden="true" />

      <div className="quiz-card__header">
        <div className="quiz-card__icon" aria-hidden="true">🧪</div>
        <span
          className="badge"
          style={{ background: diff.bg, color: diff.color, border: `1px solid ${diff.color}40` }}
        >
          {diff.label}
        </span>
      </div>

      <h3 className="quiz-card__title">{quiz?.title || 'Untitled Quiz'}</h3>

      <div className="quiz-card__meta">
        <span className="quiz-card__stat">
          <FiBookOpen size={12} /> {quiz?.questions?.length || 0} Questions
        </span>
        <span className="quiz-card__stat">
          <FiClock size={12} /> {quiz?.duration || '15 min'}
        </span>
        <span className="quiz-card__stat">
          <FiBarChart2 size={12} /> {quiz?.category || 'General'}
        </span>
      </div>

      {quiz?.bestScore !== undefined && (
        <div>
          <div className="flex-between" style={{ marginBottom: '4px' }}>
            <span style={{ fontSize: '0.75rem', color: 'var(--color-text-muted)' }}>Best Score</span>
            <span style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--color-secondary)' }}>
              {quiz.bestScore}%
            </span>
          </div>
          <div className="progress-bar">
            <div className="progress-fill" style={{ width: `${quiz.bestScore}%` }} />
          </div>
        </div>
      )}

      <div className="quiz-card__footer">
        <span style={{ fontSize: '0.75rem', color: 'var(--color-text-muted)' }}>
          {quiz?.attempts || 0} attempts
        </span>
        <Link
          to={`/quiz/${quiz?.id}`}
          className="btn btn-primary"
          style={{ padding: '8px 16px', fontSize: '0.8rem' }}
          id={`start-quiz-${quiz?.id}`}
          aria-label={`Start ${quiz?.title} quiz`}
        >
          <FiPlay size={13} /> Start
        </Link>
      </div>
    </div>
  );
};

export default QuizCard;
