// ============================================
// NotFound Page – QuizIQ
// ============================================
import { Link } from 'react-router-dom';
import { ROUTES } from '../utils/constants';

const NotFound = () => {
  return (
    <div
      id="not-found-page"
      style={{
        minHeight: '100vh',
        display: 'flex', flexDirection: 'column',
        alignItems: 'center', justifyContent: 'center',
        padding: '24px', textAlign: 'center',
        background: 'var(--color-bg-primary)',
        animation: 'fadeIn 0.5s ease',
      }}
    >
      <div style={{ fontSize: '96px', marginBottom: '16px', animation: 'float 3s ease-in-out infinite' }}>
        🌌
      </div>
      <h1 style={{ fontSize: '6rem', fontWeight: 900, lineHeight: 1 }} className="gradient-text">404</h1>
      <h2 style={{ fontSize: 'var(--font-size-2xl)', fontWeight: 700, margin: '16px 0 8px' }}>
        Page Not Found
      </h2>
      <p style={{ color: 'var(--color-text-secondary)', maxWidth: 400, marginBottom: '32px' }}>
        The page you're looking for doesn't exist or has been moved. Let's get you back on track.
      </p>
      <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap', justifyContent: 'center' }}>
        <Link to={ROUTES.DASHBOARD} id="go-to-dashboard" className="btn btn-primary">
          🏠 Go to Dashboard
        </Link>
        <button
          onClick={() => window.history.back()}
          id="go-back-btn"
          className="btn btn-secondary"
        >
          ← Go Back
        </button>
      </div>
    </div>
  );
};

export default NotFound;
