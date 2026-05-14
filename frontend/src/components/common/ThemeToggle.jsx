// ============================================
// ThemeToggle Component – QuizIQ
// ============================================
import { FiSun, FiMoon } from 'react-icons/fi';
import useTheme from '../../hooks/useTheme';

const ThemeToggle = () => {
  const { isDark, toggleTheme } = useTheme();

  return (
    <button
      id="theme-toggle"
      onClick={toggleTheme}
      aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
      style={{
        width: 40, height: 40,
        borderRadius: 'var(--radius-md)',
        background: 'var(--color-bg-card)',
        border: '1px solid var(--color-border)',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        color: isDark ? '#ffb347' : '#6c63ff',
        cursor: 'pointer',
        transition: 'all 0.25s ease',
        fontSize: '18px',
      }}
      onMouseEnter={e => {
        e.currentTarget.style.background = 'var(--color-bg-card-hover)';
        e.currentTarget.style.borderColor = 'var(--color-primary)';
        e.currentTarget.style.transform = 'rotate(15deg)';
      }}
      onMouseLeave={e => {
        e.currentTarget.style.background = 'var(--color-bg-card)';
        e.currentTarget.style.borderColor = 'var(--color-border)';
        e.currentTarget.style.transform = 'rotate(0deg)';
      }}
    >
      {isDark ? <FiSun size={18} /> : <FiMoon size={18} />}
    </button>
  );
};

export default ThemeToggle;
