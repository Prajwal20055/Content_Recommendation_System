// ============================================
// Register Page – QuizIQ
// ============================================
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { FiUser, FiMail, FiLock, FiEye, FiEyeOff, FiArrowRight } from 'react-icons/fi';
import useAuth from '../hooks/useAuth';
import { ROUTES, SUBJECTS } from '../utils/constants';

// Reusable field component — defined OUTSIDE the Register component to prevent re-mount on every keystroke
const Field = ({ id, name, label, type = 'text', placeholder, icon, extra, value, onChange, error }) => (
  <div className="form-group" style={{ marginBottom: '16px' }}>
    <label className="form-label" htmlFor={id}>{label}</label>
    <div style={{ position: 'relative' }}>
      <span style={{
        position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)',
        color: 'var(--color-text-muted)', pointerEvents: 'none', display: 'flex',
      }}>{icon}</span>
      <input
        id={id}
        name={name}
        type={type}
        className="form-input"
        style={{ paddingLeft: '40px', ...(extra || {}) }}
        placeholder={placeholder}
        value={value}
        onChange={onChange}
        aria-invalid={!!error}
        aria-describedby={error ? `${id}-error` : undefined}
      />
    </div>
    {error && <span id={`${id}-error`} className="form-error">{error}</span>}
  </div>
);

const Register = () => {
  const { register, loading, error } = useAuth();
  const navigate = useNavigate();

  const [form, setForm]     = useState({ name: '', email: '', password: '', confirm: '', subject: '' });
  const [showPw, setShowPw] = useState(false);
  const [errors, setErrors] = useState({});

  const validate = () => {
    const e = {};
    if (!form.name.trim())    e.name = 'Full name is required';
    if (!form.email)          e.email = 'Email is required';
    else if (!/\S+@\S+\.\S+/.test(form.email)) e.email = 'Invalid email address';
    if (!form.password)       e.password = 'Password is required';
    else if (form.password.length < 6) e.password = 'Password must be at least 6 characters';
    if (form.confirm !== form.password) e.confirm = 'Passwords do not match';
    setErrors(e);
    return !Object.keys(e).length;
  };

  const handleChange = (e) => {
    setForm((f) => ({ ...f, [e.target.name]: e.target.value }));
    if (errors[e.target.name]) setErrors((er) => ({ ...er, [e.target.name]: '' }));
  };

  const handleSubmit = async (ev) => {
    ev.preventDefault();
    if (!validate()) return;
    try {
      await register({ username: form.name, email: form.email, password: form.password, subject: form.subject });
      navigate(ROUTES.DASHBOARD);
    } catch { /* handled in context */ }
  };

  return (
    <div
      id="register-page"
      style={{
        width: '100%', maxWidth: 480,
        background: 'var(--color-bg-card)',
        border: '1px solid var(--color-border)',
        borderRadius: 'var(--radius-xl)',
        padding: '40px',
        backdropFilter: 'blur(20px)',
        animation: 'fadeInScale 0.5s ease',
        boxShadow: 'var(--shadow-lg)',
      }}
    >
      <div style={{ textAlign: 'center', marginBottom: '28px' }}>
        <div style={{
          width: 56, height: 56, margin: '0 auto 14px',
          background: 'var(--gradient-primary)', borderRadius: 'var(--radius-lg)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontSize: '24px', boxShadow: 'var(--shadow-glow)',
        }}>🚀</div>
        <h1 style={{ fontSize: 'var(--font-size-2xl)', fontWeight: 800 }}>Create Account</h1>
        <p style={{ color: 'var(--color-text-secondary)', marginTop: '6px', fontSize: 'var(--font-size-sm)' }}>
          Start your personalized learning journey
        </p>
      </div>

      {error && (
        <div style={{
          padding: '10px 14px', marginBottom: '18px',
          background: 'rgba(255,101,132,0.1)', border: '1px solid rgba(255,101,132,0.3)',
          borderRadius: 'var(--radius-md)', color: 'var(--color-accent)',
          fontSize: 'var(--font-size-sm)',
        }} role="alert">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} noValidate>
        <Field id="reg-name"    name="name"    label="Full Name"        placeholder="Jane Doe"           icon={<FiUser size={16} />} value={form.name}    onChange={handleChange} error={errors.name} />
        <Field id="reg-email"   name="email"   label="Email Address"    placeholder="jane@example.com"   icon={<FiMail size={16} />} value={form.email}   onChange={handleChange} error={errors.email} />

        {/* Subject preference */}
        <div className="form-group" style={{ marginBottom: '16px' }}>
          <label className="form-label" htmlFor="reg-subject">Favourite Subject</label>
          <select id="reg-subject" name="subject" className="form-input" value={form.subject} onChange={handleChange} style={{ appearance: 'none' }}>
            <option value="">Select a subject</option>
            {SUBJECTS.map((s) => <option key={s} value={s}>{s}</option>)}
          </select>
        </div>

        {/* Password */}
        <div className="form-group" style={{ marginBottom: '16px' }}>
          <label className="form-label" htmlFor="reg-password">Password</label>
          <div style={{ position: 'relative' }}>
            <FiLock size={16} style={{
              position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)',
              color: 'var(--color-text-muted)', pointerEvents: 'none',
            }} />
            <input
              id="reg-password" name="password"
              type={showPw ? 'text' : 'password'}
              className="form-input"
              style={{ paddingLeft: '40px', paddingRight: '44px' }}
              placeholder="At least 6 characters"
              value={form.password}
              onChange={handleChange}
              aria-invalid={!!errors.password}
            />
            <button
              type="button" id="toggle-reg-password"
              onClick={() => setShowPw((s) => !s)}
              style={{
                position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)',
                background: 'none', border: 'none', color: 'var(--color-text-muted)', cursor: 'pointer',
              }}
              aria-label={showPw ? 'Hide password' : 'Show password'}
            >
              {showPw ? <FiEyeOff size={16} /> : <FiEye size={16} />}
            </button>
          </div>
          {errors.password && <span className="form-error">{errors.password}</span>}
        </div>

        <Field
          id="reg-confirm" name="confirm"
          label="Confirm Password" type={showPw ? 'text' : 'password'}
          placeholder="Repeat password" icon={<FiLock size={16} />}
          value={form.confirm} onChange={handleChange} error={errors.confirm}
        />

        <button
          id="register-submit" type="submit"
          className="btn btn-primary"
          style={{ width: '100%', padding: '13px', fontSize: 'var(--font-size-md)', marginTop: '8px' }}
          disabled={loading}
        >
          {loading ? 'Creating account…' : <>Create Account <FiArrowRight size={16} /></>}
        </button>
      </form>

      <div className="divider" style={{ margin: '24px 0' }} />

      <p style={{ textAlign: 'center', fontSize: 'var(--font-size-sm)', color: 'var(--color-text-secondary)' }}>
        Already have an account?{' '}
        <Link to={ROUTES.LOGIN} id="go-to-login" style={{ fontWeight: 700, color: 'var(--color-primary-light)' }}>
          Sign in
        </Link>
      </p>
    </div>
  );
};

export default Register;
