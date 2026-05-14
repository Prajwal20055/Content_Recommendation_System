// ============================================
// QuizResult Component
// ============================================
import { Link } from 'react-router-dom';
import { FiRefreshCw, FiStar, FiCheck, FiX } from 'react-icons/fi';
import { getScoreGrade, calcPercent } from '../../utils/helperFunctions';
import { ROUTES } from '../../utils/constants';

const QuizResult = ({ result, quiz, onRetry }) => {
  const { correct = 0, total = 0, timeTaken = 0, answers = [] } = result || {};
  const score     = calcPercent(correct, total);
  const grade     = getScoreGrade(score);
  const wrong     = total - correct;
  const mins      = Math.floor(timeTaken / 60);
  const secs      = timeTaken % 60;
  const timeStr   = `${mins}m ${String(secs).padStart(2, '0')}s`;

  return (
    <div className="quiz-result animate-fade-scale page-container">
      {/* Score Ring */}
      <div className="quiz-result__score-ring" aria-label={`Score: ${score}%`}>
        <div className="quiz-result__score-value">{score}%</div>
        <div className="quiz-result__score-label">Score</div>
      </div>

      <h2 className="quiz-result__message" style={{ color: grade.color }}>
        {grade.label}
      </h2>
      <p className="quiz-result__sub">
        You completed <strong>{quiz?.title || 'the quiz'}</strong>
      </p>

      {/* Stats */}
      <div className="quiz-result__stats">
        <div className="quiz-result__stat">
          <div className="quiz-result__stat-value" style={{ color: 'var(--color-secondary)' }}>
            <FiCheck style={{ display: 'inline' }} /> {correct}
          </div>
          <div className="quiz-result__stat-label">Correct</div>
        </div>
        <div className="quiz-result__stat">
          <div className="quiz-result__stat-value" style={{ color: 'var(--color-accent)' }}>
            <FiX style={{ display: 'inline' }} /> {wrong}
          </div>
          <div className="quiz-result__stat-label">Wrong</div>
        </div>
        <div className="quiz-result__stat">
          <div className="quiz-result__stat-value" style={{ color: 'var(--color-warning)' }}>
            ⏱ {timeStr}
          </div>
          <div className="quiz-result__stat-label">Time Taken</div>
        </div>
      </div>

      {/* Recommendation hint */}
      {score < 70 && (
        <div style={{
          padding: '16px', marginBottom: '24px',
          background: 'rgba(108,99,255,0.08)',
          border: '1px solid rgba(108,99,255,0.2)',
          borderRadius: 'var(--radius-md)',
          fontSize: 'var(--font-size-sm)',
          color: 'var(--color-text-secondary)',
        }}>
          <FiStar style={{ display: 'inline', color: 'var(--color-primary-light)', marginRight: 6 }} />
          Based on your performance, we've updated your personalized recommendations to help you improve!
        </div>
      )}

      {/* Actions */}
      <div className="quiz-result__actions">
        <button className="btn btn-secondary" onClick={onRetry} id="retry-quiz-btn">
          <FiRefreshCw size={15} /> Retry Quiz
        </button>
        <Link to={ROUTES.RECOMMENDATIONS} className="btn btn-primary" id="view-recommendations-btn">
          <FiStar size={15} /> View Recommendations
        </Link>
        <Link to={ROUTES.QUIZ} className="btn btn-ghost" id="back-to-quizzes-btn">
          ← All Quizzes
        </Link>
      </div>
    </div>
  );
};

export default QuizResult;
