// ============================================
// QuizTimer Component
// ============================================
import { useEffect, useRef } from 'react';
import { FiClock } from 'react-icons/fi';
import { formatTime } from '../../utils/helperFunctions';

const QuizTimer = ({ timeLeft, totalTime, onExpire }) => {
  const prevRef = useRef(timeLeft);

  useEffect(() => {
    prevRef.current = timeLeft;
    if (timeLeft === 0) onExpire?.();
  }, [timeLeft, onExpire]);

  const pct     = totalTime > 0 ? (timeLeft / totalTime) * 100 : 0;
  const warning  = pct <= 40 && pct > 20;
  const critical = pct <= 20;

  const timerClass = critical
    ? 'quiz-timer quiz-timer--critical'
    : warning
    ? 'quiz-timer quiz-timer--warning'
    : 'quiz-timer';

  return (
    <div className={timerClass} role="timer" aria-live="polite" aria-label={`Time remaining: ${formatTime(timeLeft)}`}>
      <FiClock size={16} />
      <span>{formatTime(timeLeft)}</span>

      {/* Mini ring progress */}
      <svg width="28" height="28" viewBox="0 0 28 28" style={{ transform: 'rotate(-90deg)' }} aria-hidden="true">
        <circle cx="14" cy="14" r="11" fill="none" stroke="var(--color-border)" strokeWidth="3" />
        <circle
          cx="14" cy="14" r="11"
          fill="none"
          stroke={critical ? 'var(--color-accent)' : warning ? 'var(--color-warning)' : 'var(--color-primary)'}
          strokeWidth="3"
          strokeDasharray={`${2 * Math.PI * 11}`}
          strokeDashoffset={`${2 * Math.PI * 11 * (1 - pct / 100)}`}
          strokeLinecap="round"
          style={{ transition: 'stroke-dashoffset 1s linear, stroke 0.5s ease' }}
        />
      </svg>
    </div>
  );
};

export default QuizTimer;
