// ============================================
// QuizQuestion Component
// ============================================
const LETTERS = ['A', 'B', 'C', 'D', 'E'];

const QuizQuestion = ({ question, questionIndex, selectedAnswer, onSelect, showAnswer }) => {
  const getOptionClass = (optIdx) => {
    if (!showAnswer) {
      return selectedAnswer === optIdx ? 'quiz-option quiz-option--selected' : 'quiz-option';
    }
    if (optIdx === question.correctIndex) return 'quiz-option quiz-option--correct';
    if (optIdx === selectedAnswer && optIdx !== question.correctIndex) return 'quiz-option quiz-option--wrong';
    return 'quiz-option';
  };

  return (
    <div className="quiz-question-card" id={`question-${questionIndex}`}>
      <div className="quiz-question-number">Question {questionIndex + 1}</div>
      <p className="quiz-question-text">{question.text}</p>

      <div className="quiz-options" role="radiogroup" aria-label="Answer options">
        {question.options.map((option, idx) => (
          <button
            key={idx}
            id={`option-${questionIndex}-${idx}`}
            role="radio"
            aria-checked={selectedAnswer === idx}
            className={getOptionClass(idx)}
            onClick={() => !showAnswer && onSelect(idx)}
            disabled={showAnswer}
          >
            <span className="quiz-option-letter" aria-hidden="true">{LETTERS[idx]}</span>
            {option}
            {showAnswer && idx === question.correctIndex && (
              <span style={{ marginLeft: 'auto', color: 'var(--color-secondary)' }}>✓</span>
            )}
            {showAnswer && idx === selectedAnswer && idx !== question.correctIndex && (
              <span style={{ marginLeft: 'auto', color: 'var(--color-accent)' }}>✗</span>
            )}
          </button>
        ))}
      </div>

      {showAnswer && question.explanation && (
        <div style={{
          marginTop: '20px', padding: '14px 16px',
          background: 'rgba(0,212,170,0.08)',
          border: '1px solid rgba(0,212,170,0.2)',
          borderRadius: 'var(--radius-md)',
          fontSize: 'var(--font-size-sm)',
          color: 'var(--color-text-secondary)',
          lineHeight: 1.6,
        }}>
          <strong style={{ color: 'var(--color-secondary)' }}>💡 Explanation: </strong>
          {question.explanation}
        </div>
      )}
    </div>
  );
};

export default QuizQuestion;
