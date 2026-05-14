// ============================================
// ErrorMessage Component – QuizIQ
// ============================================
import { FiAlertCircle, FiRefreshCw } from 'react-icons/fi';

const ErrorMessage = ({
  message = 'Something went wrong.',
  onRetry,
  compact = false,
}) => {
  if (compact) {
    return (
      <div
        role="alert"
        style={{
          display: 'flex', alignItems: 'center', gap: '8px',
          padding: '10px 14px',
          background: 'rgba(255,101,132,0.1)',
          border: '1px solid rgba(255,101,132,0.3)',
          borderRadius: 'var(--radius-md)',
          color: 'var(--color-accent)',
          fontSize: 'var(--font-size-sm)',
        }}
      >
        <FiAlertCircle size={16} />
        <span>{message}</span>
        {onRetry && (
          <button
            onClick={onRetry}
            style={{
              marginLeft: 'auto', background: 'none', border: 'none',
              color: 'var(--color-accent)', cursor: 'pointer',
              display: 'flex', alignItems: 'center', gap: '4px',
              fontSize: 'var(--font-size-xs)', fontWeight: 600,
            }}
          >
            <FiRefreshCw size={13} /> Retry
          </button>
        )}
      </div>
    );
  }

  return (
    <div
      role="alert"
      id="error-container"
      style={{
        display: 'flex', flexDirection: 'column',
        alignItems: 'center', justifyContent: 'center',
        gap: '16px', padding: '48px 24px',
        textAlign: 'center',
        animation: 'fadeIn 0.4s ease',
      }}
    >
      <div style={{
        width: 64, height: 64, borderRadius: '50%',
        background: 'rgba(255,101,132,0.1)',
        border: '2px solid rgba(255,101,132,0.3)',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        color: 'var(--color-accent)',
      }}>
        <FiAlertCircle size={28} />
      </div>
      <div>
        <h3 style={{ fontWeight: 700, marginBottom: '8px' }}>Oops! An Error Occurred</h3>
        <p style={{ color: 'var(--color-text-secondary)', fontSize: 'var(--font-size-sm)' }}>
          {message}
        </p>
      </div>
      {onRetry && (
        <button
          id="error-retry-btn"
          className="btn btn-secondary"
          onClick={onRetry}
        >
          <FiRefreshCw size={16} /> Try Again
        </button>
      )}
    </div>
  );
};

export default ErrorMessage;
