// ============================================
// AuthLayout – Centered auth pages
// ============================================
import { Outlet, Link } from 'react-router-dom';
import ThemeToggle from '../components/common/ThemeToggle';

const AuthLayout = () => {
  return (
    <div
      id="auth-layout"
      style={{
        minHeight: '100vh',
        display: 'flex',
        flexDirection: 'column',
        background: 'var(--color-bg-primary)',
        position: 'relative',
        overflow: 'hidden',
      }}
    >
      {/* Background blobs */}
      <div aria-hidden="true" style={{
        position: 'fixed', top: '-20%', left: '-10%',
        width: '600px', height: '600px', borderRadius: '50%',
        background: 'radial-gradient(circle, rgba(108,99,255,0.12) 0%, transparent 70%)',
        pointerEvents: 'none',
      }} />
      <div aria-hidden="true" style={{
        position: 'fixed', bottom: '-20%', right: '-10%',
        width: '500px', height: '500px', borderRadius: '50%',
        background: 'radial-gradient(circle, rgba(0,212,170,0.08) 0%, transparent 70%)',
        pointerEvents: 'none',
      }} />

      {/* Header */}
      <header style={{
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        padding: '16px 32px',
      }}>
        <Link to="/" style={{
          display: 'flex', alignItems: 'center', gap: '10px',
          fontWeight: 800, fontSize: '1.25rem', color: 'var(--color-text-primary)',
          textDecoration: 'none',
        }}>
          <div style={{
            width: 36, height: 36, background: 'var(--gradient-primary)',
            borderRadius: '10px', display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: '18px',
          }}>⚡</div>
          Quiz<span style={{ background: 'var(--gradient-primary)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>IQ</span>
        </Link>
        <ThemeToggle />
      </header>

      {/* Content */}
      <div style={{
        flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center',
        padding: '24px 16px',
      }}>
        <Outlet />
      </div>

      {/* Footer */}
      <footer style={{
        textAlign: 'center', padding: '16px',
        fontSize: '0.75rem', color: 'var(--color-text-muted)',
      }}>
        © {new Date().getFullYear()} QuizIQ – AI-powered personalized learning
      </footer>
    </div>
  );
};

export default AuthLayout;
