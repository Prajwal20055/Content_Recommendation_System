// ============================================
// Navbar Component – QuizIQ
// ============================================
import { Link, useNavigate } from 'react-router-dom';
import { FiBell, FiMenu, FiX } from 'react-icons/fi';
import { useState } from 'react';
import useAuth from '../../hooks/useAuth';
import ThemeToggle from './ThemeToggle';
import { getInitials } from '../../utils/helperFunctions';
import { ROUTES } from '../../utils/constants';
import '../../styles/navbar.css';

const Navbar = ({ onToggleSidebar, sidebarOpen }) => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [userMenuOpen, setUserMenuOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate(ROUTES.LOGIN);
  };

  return (
    <nav className="navbar" role="navigation" aria-label="Main navigation">
      {/* Left – Logo + Hamburger */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
        <button
          id="sidebar-toggle"
          className="navbar__hamburger"
          onClick={onToggleSidebar}
          aria-label={sidebarOpen ? 'Close sidebar' : 'Open sidebar'}
        >
          {sidebarOpen ? <FiX size={18} /> : <FiMenu size={18} />}
        </button>

        <Link to={ROUTES.DASHBOARD} className="navbar__logo">
          <div className="navbar__logo-icon" aria-hidden="true">⚡</div>
          <span className="navbar__logo-text">
            Quiz<span>IQ</span>
          </span>
        </Link>
      </div>

      {/* Right – Actions */}
      <div className="navbar__actions">
        <ThemeToggle />

        <button className="navbar__notification-btn" aria-label="Notifications" id="notifications-btn">
          <FiBell size={18} />
          <span className="navbar__notification-dot" aria-hidden="true" />
        </button>

        {user && (
          <div style={{ position: 'relative' }}>
            <button
              id="user-menu-btn"
              className="navbar__user"
              onClick={() => setUserMenuOpen((o) => !o)}
              aria-label="User menu"
              aria-expanded={userMenuOpen}
            >
              <div className="navbar__avatar" aria-hidden="true">
                {getInitials(user.name)}
              </div>
              <span className="navbar__username">{user.name?.split(' ')[0]}</span>
            </button>

            {userMenuOpen && (
              <div
                id="user-dropdown"
                style={{
                  position: 'absolute',
                  top: 'calc(100% + 8px)',
                  right: 0,
                  width: 200,
                  background: 'var(--color-bg-secondary)',
                  border: '1px solid var(--color-border)',
                  borderRadius: 'var(--radius-md)',
                  overflow: 'hidden',
                  boxShadow: 'var(--shadow-lg)',
                  zIndex: 1001,
                  animation: 'fadeInScale 0.2s ease',
                }}
              >
                <Link
                  to={ROUTES.PROFILE}
                  onClick={() => setUserMenuOpen(false)}
                  style={{
                    display: 'block', padding: '12px 16px',
                    fontSize: 'var(--font-size-sm)', color: 'var(--color-text-primary)',
                    borderBottom: '1px solid var(--color-border)',
                    transition: 'background 0.15s',
                  }}
                  onMouseEnter={e => e.target.style.background = 'var(--color-bg-card-hover)'}
                  onMouseLeave={e => e.target.style.background = 'transparent'}
                >
                  👤 &nbsp;My Profile
                </Link>
                <button
                  id="logout-btn"
                  onClick={handleLogout}
                  style={{
                    display: 'block', width: '100%', padding: '12px 16px',
                    fontSize: 'var(--font-size-sm)', color: 'var(--color-accent)',
                    textAlign: 'left', background: 'none', border: 'none',
                    cursor: 'pointer', transition: 'background 0.15s',
                  }}
                  onMouseEnter={e => e.target.style.background = 'rgba(255,101,132,0.08)'}
                  onMouseLeave={e => e.target.style.background = 'transparent'}
                >
                  🚪 &nbsp;Logout
                </button>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Overlay to close dropdown */}
      {userMenuOpen && (
        <div
          style={{ position: 'fixed', inset: 0, zIndex: 1000 }}
          onClick={() => setUserMenuOpen(false)}
        />
      )}
    </nav>
  );
};

export default Navbar;
