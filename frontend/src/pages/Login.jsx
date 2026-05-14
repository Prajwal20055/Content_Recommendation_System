// ============================================
// Login Page – QuizIQ
// ============================================
import { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { FiMail, FiLock, FiEye, FiEyeOff, FiArrowRight } from 'react-icons/fi';
import useAuth from '../hooks/useAuth';
import { ROUTES } from '../utils/constants';

const Login = () => {
  const { login, loading, error } = useAuth();
  const navigate  = useNavigate();
  const location  = useLocation();
  const from      = location.state?.from?.pathname || ROUTES.DASHBOARD;

  const [form, setForm]     = useState({ email: '', password: '' });
  const [showPw, setShowPw] = useState(false);
  const [errors, setErrors] = useState({});

  const validate = () => {
    const e = {};
    if (!form.email)    e.email = 'Email is required';
    else if (!/\S+@\S+\.\S+/.test(form.email)) e.email = 'Invalid email address';
    if (!form.password) e.password = 'Password is required';
    setErrors(e);
    return !Object.keys(e).length;
  };

  const handleChange = (e) => {
    setForm((f) => ({ ...f, [e.target.name]: e.target.value }));
    if (errors[e.target.name]) setErrors((er) => ({ ...er, [e.target.name]: '' }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;
    try {
      await login(form.email, form.password);
      navigate(from, { replace: true });
    } catch { /* handled in context */ }
  };

  return (
    <div
      id="login-page"
      style={{
        width: '100%', maxWidth: 440,
        background: 'var(--color-bg-card)',
        border: '1px solid var(--color-border)',
        borderRadius: 'var(--radius-xl)',
        padding: '40px',
        backdropFilter: 'blur(20px)',
        animation: 'fadeInScale 0.5s ease',
        boxShadow: 'var(--shadow-lg)',
      }}
    >
      {/* Header */}
      <div style={{ textAlign: 'center', marginBottom: '32px' }}>
        <div style={{
          width: 56, height: 56, margin: '0 auto 16px',
          background: 'var(--gradient-primary)',
          borderRadius: 'var(--radius-lg)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontSize: '24px', boxShadow: 'var(--shadow-glow)',
        }}>⚡</div>
        <h1 style={{ fontSize: 'var(--font-size-2xl)', fontWeight: 800 }}>Welcome Back</h1>
        <p style={{ color: 'var(--color-text-secondary)', marginTop: '6px', fontSize: 'var(--font-size-sm)' }}>
          Sign in to continue your learning journey
        </p>
      </div>

      {/* Error */}
      {error && (
        <div style={{
          padding: '10px 14px', marginBottom: '20px',
          background: 'rgba(255,101,132,0.1)',
          border: '1px solid rgba(255,101,132,0.3)',
          borderRadius: 'var(--radius-md)',
          color: 'var(--color-accent)',
          fontSize: 'var(--font-size-sm)',
        }} role="alert">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} noValidate>
        {/* Email */}
        <div className="form-group" style={{ marginBottom: '18px' }}>
          <label className="form-label" htmlFor="login-email">Email Address</label>
          <div style={{ position: 'relative' }}>
            <FiMail size={16} style={{
              position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)',
              color: 'var(--color-text-muted)', pointerEvents: 'none',
            }} />
            <input
              id="login-email"
              name="email"
              type="email"
              className="form-input"
              style={{ paddingLeft: '40px' }}
              placeholder="you@example.com"
              value={form.email}
              onChange={handleChange}
              autoComplete="email"
              aria-invalid={!!errors.email}
              aria-describedby={errors.email ? 'email-error' : undefined}
            />
          </div>
          {errors.email && <span id="email-error" className="form-error">{errors.email}</span>}
        </div>

        {/* Password */}
        <div className="form-group" style={{ marginBottom: '24px' }}>
          <label className="form-label" htmlFor="login-password">Password</label>
          <div style={{ position: 'relative' }}>
            <FiLock size={16} style={{
              position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)',
              color: 'var(--color-text-muted)', pointerEvents: 'none',
            }} />
            <input
              id="login-password"
              name="password"
              type={showPw ? 'text' : 'password'}
              className="form-input"
              style={{ paddingLeft: '40px', paddingRight: '44px' }}
              placeholder="Your password"
              value={form.password}
              onChange={handleChange}
              autoComplete="current-password"
              aria-invalid={!!errors.password}
              aria-describedby={errors.password ? 'pw-error' : undefined}
            />
            <button
              type="button"
              id="toggle-password"
              onClick={() => setShowPw((s) => !s)}
              style={{
                position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)',
                background: 'none', border: 'none', color: 'var(--color-text-muted)',
                cursor: 'pointer', padding: '4px',
              }}
              aria-label={showPw ? 'Hide password' : 'Show password'}
            >
              {showPw ? <FiEyeOff size={16} /> : <FiEye size={16} />}
            </button>
          </div>
          {errors.password && <span id="pw-error" className="form-error">{errors.password}</span>}
        </div>

        <button
          id="login-submit"
          type="submit"
          className="btn btn-primary"
          style={{ width: '100%', padding: '13px', fontSize: 'var(--font-size-md)' }}
          disabled={loading}
        >
          {loading ? 'Signing in…' : <>Sign In <FiArrowRight size={16} /></>}
        </button>
      </form>

      <div className="divider" style={{ margin: '24px 0' }} />

      <p style={{ textAlign: 'center', fontSize: 'var(--font-size-sm)', color: 'var(--color-text-secondary)' }}>
        Don't have an account?{' '}
        <Link to={ROUTES.REGISTER} id="go-to-register" style={{ fontWeight: 700, color: 'var(--color-primary-light)' }}>
          Create one free
        </Link>
      </p>
    </div>
  );
};

export default Login;
