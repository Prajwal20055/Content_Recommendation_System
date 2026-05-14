// ============================================
// Sidebar Component – QuizIQ (Hover to expand)
// ============================================
import { useState, useEffect } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import {
  FiGrid, FiStar, FiBookOpen, FiUser, FiLogOut,
} from 'react-icons/fi';
import useAuth from '../../hooks/useAuth';
import { getInitials } from '../../utils/helperFunctions';
import { ROUTES } from '../../utils/constants';
import recommendationService from '../../services/recommendationService';

const COLLAPSED_W = 72;
const EXPANDED_W  = 240;

const NAV_ITEMS = [
  { to: ROUTES.DASHBOARD,       icon: <FiGrid size={20} />,      label: 'Dashboard',       id: 'nav-dashboard' },
  { to: ROUTES.RECOMMENDATIONS, icon: <FiStar size={20} />,      label: 'Recommendations', id: 'nav-recommendations' },
  { to: ROUTES.QUIZ,            icon: <FiBookOpen size={20} />,  label: 'Quizzes',         id: 'nav-quiz' },
  { to: ROUTES.PROFILE,         icon: <FiUser size={20} />,      label: 'Profile',         id: 'nav-profile' },
];

const Sidebar = ({ open }) => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [hovered, setHovered] = useState(false);
  const [streak, setStreak] = useState(user?.streak || 0);

  useEffect(() => {
    const fetchStreak = async () => {
      try {
        const data = await recommendationService.getContributions();
        if (data && data.streak !== undefined) {
          setStreak(data.streak);
        }
      } catch (err) {
        console.error("Failed to fetch streak", err);
      }
    };
    if (user) {
      fetchStreak();
    }
  }, [user]);

  const expanded = hovered;
  const width = expanded ? EXPANDED_W : COLLAPSED_W;

  const handleLogout = () => {
    logout();
    navigate(ROUTES.LOGIN);
  };

  if (!open) return null;

  return (
    <aside
      id="main-sidebar"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        position: 'fixed',
        top: 64,
        left: 0,
        bottom: 0,
        width,
        background: 'var(--color-bg-secondary)',
        borderRight: '1px solid var(--color-border)',
        display: 'flex',
        flexDirection: 'column',
        padding: expanded ? '20px 14px' : '20px 10px',
        gap: '6px',
        overflowY: 'auto',
        overflowX: 'hidden',
        zIndex: 100,
        transition: 'width 0.3s cubic-bezier(0.4, 0, 0.2, 1), padding 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
      }}
      aria-label="Sidebar navigation"
    >
      {/* User avatar / mini-profile */}
      {user && (
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '12px',
            padding: expanded ? '14px' : '8px',
            marginBottom: '8px',
            background: 'var(--color-bg-card)',
            borderRadius: 'var(--radius-md)',
            border: '1px solid var(--color-border)',
            overflow: 'hidden',
            transition: 'padding 0.3s ease',
            justifyContent: expanded ? 'flex-start' : 'center',
          }}
        >
          <div
            style={{
              width: 36, height: 36, minWidth: 36, borderRadius: '50%',
              background: 'var(--gradient-primary)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontWeight: 700, fontSize: '0.8rem', color: '#fff', flexShrink: 0,
            }}
          >
            {getInitials(user.name)}
          </div>
          <div style={{
            opacity: expanded ? 1 : 0,
            width: expanded ? 'auto' : 0,
            whiteSpace: 'nowrap',
            transition: 'opacity 0.25s ease 0.1s',
            overflow: 'hidden',
          }}>
            <div style={{ fontWeight: 700, fontSize: '0.8rem' }}>{user.name}</div>
            <div style={{ fontSize: '0.7rem', color: 'var(--color-text-muted)' }}>
              {user.email}
            </div>
          </div>
        </div>
      )}

      {/* Menu label */}
      <p style={{
        fontSize: '0.65rem', fontWeight: 700, color: 'var(--color-text-muted)',
        textTransform: 'uppercase', letterSpacing: '0.1em',
        padding: '6px 8px 2px',
        opacity: expanded ? 1 : 0,
        transition: 'opacity 0.2s ease',
        whiteSpace: 'nowrap',
        height: expanded ? 'auto' : '0',
        margin: expanded ? undefined : 0,
        overflow: 'hidden',
      }}>
        Menu
      </p>

      {/* Navigation items */}
      <nav aria-label="Sidebar links">
        {NAV_ITEMS.map(({ to, icon, label, id }) => (
          <NavLink
            key={to}
            to={to}
            id={id}
            title={!expanded ? label : undefined}
            style={({ isActive }) => ({
              display: 'flex',
              alignItems: 'center',
              gap: '12px',
              padding: expanded ? '11px 14px' : '11px 0',
              borderRadius: 'var(--radius-md)',
              fontWeight: 600,
              fontSize: '0.875rem',
              textDecoration: 'none',
              marginBottom: '4px',
              transition: 'all 0.2s ease',
              background: isActive ? 'rgba(108,99,255,0.15)' : 'transparent',
              color: isActive ? 'var(--color-primary-light)' : 'var(--color-text-secondary)',
              borderLeft: isActive ? '3px solid var(--color-primary)' : '3px solid transparent',
              justifyContent: expanded ? 'flex-start' : 'center',
              whiteSpace: 'nowrap',
              overflow: 'hidden',
            })}
          >
            <span style={{ flexShrink: 0, display: 'flex', alignItems: 'center' }}>{icon}</span>
            <span style={{
              opacity: expanded ? 1 : 0,
              width: expanded ? 'auto' : 0,
              transition: 'opacity 0.25s ease 0.1s',
              overflow: 'hidden',
            }}>
              {label}
            </span>
          </NavLink>
        ))}
      </nav>

      <div style={{ flex: 1 }} />

      {/* Streak card */}
      <div style={{
        padding: expanded ? '14px' : '10px 6px',
        background: 'var(--gradient-card)',
        border: '1px solid var(--color-border-accent)',
        borderRadius: 'var(--radius-md)',
        marginBottom: '8px',
        textAlign: 'center',
        overflow: 'hidden',
        transition: 'padding 0.3s ease',
      }}>
        <div style={{ fontSize: expanded ? '26px' : '22px', marginBottom: expanded ? '6px' : '0', transition: 'all 0.3s ease' }}>🔥</div>
        <div style={{
          fontWeight: 700, fontSize: '0.8rem',
          opacity: expanded ? 1 : 0,
          maxHeight: expanded ? '60px' : '0',
          transition: 'opacity 0.25s ease 0.1s, max-height 0.3s ease',
          overflow: 'hidden',
        }}>
          {streak} Day Streak
          <div style={{ fontSize: '0.7rem', color: 'var(--color-text-muted)', marginTop: '4px', fontWeight: 400 }}>
            Keep learning daily!
          </div>
        </div>
      </div>

      {/* Logout */}
      <button
        id="sidebar-logout"
        onClick={handleLogout}
        title={!expanded ? 'Logout' : undefined}
        style={{
          display: 'flex', alignItems: 'center', gap: '12px',
          padding: expanded ? '11px 14px' : '11px 0',
          borderRadius: 'var(--radius-md)',
          fontWeight: 600, fontSize: '0.875rem',
          color: 'var(--color-accent)', background: 'rgba(255,101,132,0.08)',
          border: '1px solid rgba(255,101,132,0.2)', cursor: 'pointer',
          transition: 'all 0.2s ease',
          width: '100%',
          justifyContent: expanded ? 'flex-start' : 'center',
          whiteSpace: 'nowrap',
          overflow: 'hidden',
        }}
        onMouseEnter={e => e.currentTarget.style.background = 'rgba(255,101,132,0.15)'}
        onMouseLeave={e => e.currentTarget.style.background = 'rgba(255,101,132,0.08)'}
      >
        <span style={{ flexShrink: 0, display: 'flex', alignItems: 'center' }}><FiLogOut size={20} /></span>
        <span style={{
          opacity: expanded ? 1 : 0,
          width: expanded ? 'auto' : 0,
          transition: 'opacity 0.25s ease 0.1s',
          overflow: 'hidden',
        }}>
          Logout
        </span>
      </button>
    </aside>
  );
};

export default Sidebar;
