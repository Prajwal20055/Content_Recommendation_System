// ============================================
// Profile Page – QuizIQ
// ============================================
import { useState, useEffect } from 'react';
import { FiEdit2, FiSave, FiX, FiMail, FiUser, FiBook, FiAward } from 'react-icons/fi';
import useAuth from '../hooks/useAuth';
import { getInitials } from '../utils/helperFunctions';
import { SUBJECTS } from '../utils/constants';
import recommendationService from '../services/recommendationService';
import toast from 'react-hot-toast';

const Profile = () => {
  const { user, updateProfile, loading } = useAuth();
  const [editing, setEditing] = useState(false);
  const [statItems, setStatItems] = useState([]);
  const [form, setForm] = useState({
    name:     user?.name    || '',
    email:    user?.email   || '',
    subject:  user?.subject || '',
    bio:      user?.bio     || '',
  });

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const data = await recommendationService.getDashboardStats();
        if (data?.stats) {
          setStatItems(data.stats);
        }
      } catch (err) {
        console.error('Failed to load profile stats', err);
      }
    };
    fetchStats();
  }, []);

  const handleChange = (e) => setForm((f) => ({ ...f, [e.target.name]: e.target.value }));

  const handleSave = async () => {
    try {
      await updateProfile(form);
      setEditing(false);
    } catch {
      toast.error('Failed to save changes');
    }
  };

  const handleCancel = () => {
    setForm({ name: user?.name || '', email: user?.email || '', subject: user?.subject || '', bio: user?.bio || '' });
    setEditing(false);
  };

  return (
    <div className="page-container" id="profile-page" style={{ maxWidth: 900 }}>
      <h1 className="page-title">My <span className="gradient-text">Profile</span></h1>

      {/* Profile Card */}
      <div className="glass-card" style={{ padding: '32px', marginBottom: '24px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '24px', marginBottom: '28px', flexWrap: 'wrap' }}>
          {/* Avatar */}
          <div style={{
            width: 80, height: 80, borderRadius: '50%',
            background: 'var(--gradient-primary)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: '28px', fontWeight: 800, color: '#fff',
            boxShadow: 'var(--shadow-glow)', flexShrink: 0,
          }}>
            {getInitials(user?.name || 'U')}
          </div>

          <div style={{ flex: 1 }}>
            <h2 style={{ fontSize: 'var(--font-size-2xl)', fontWeight: 800 }}>{user?.name}</h2>
            <p style={{ color: 'var(--color-text-secondary)', fontSize: 'var(--font-size-sm)', marginTop: '4px' }}>
              {user?.email}
            </p>
            {user?.subject && (
              <span className="badge badge-primary" style={{ marginTop: '8px' }}>
                📚 {user.subject}
              </span>
            )}
          </div>

          {!editing ? (
            <button id="edit-profile-btn" className="btn btn-secondary" onClick={() => setEditing(true)}>
              <FiEdit2 size={15} /> Edit Profile
            </button>
          ) : (
            <div style={{ display: 'flex', gap: '8px' }}>
              <button id="save-profile-btn" className="btn btn-primary" onClick={handleSave} disabled={loading}>
                <FiSave size={15} /> {loading ? 'Saving…' : 'Save'}
              </button>
              <button id="cancel-edit-btn" className="btn btn-secondary" onClick={handleCancel}>
                <FiX size={15} /> Cancel
              </button>
            </div>
          )}
        </div>

        {/* Form / Display */}
        {editing ? (
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
            {[
              { id: 'pf-name',  name: 'name',  label: 'Full Name',  icon: <FiUser size={15} /> },
              { id: 'pf-email', name: 'email', label: 'Email',      icon: <FiMail size={15} /> },
            ].map(({ id, name, label, icon }) => (
              <div key={id} className="form-group">
                <label className="form-label" htmlFor={id}>{label}</label>
                <div style={{ position: 'relative' }}>
                  <span style={{
                    position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)',
                    color: 'var(--color-text-muted)',
                  }}>{icon}</span>
                  <input
                    id={id} name={name} type="text"
                    className="form-input" style={{ paddingLeft: '36px' }}
                    value={form[name]} onChange={handleChange}
                  />
                </div>
              </div>
            ))}

            <div className="form-group">
              <label className="form-label" htmlFor="pf-subject">Favourite Subject</label>
              <select id="pf-subject" name="subject" className="form-input" value={form.subject} onChange={handleChange}>
                <option value="">Select subject</option>
                {SUBJECTS.map((s) => <option key={s} value={s}>{s}</option>)}
              </select>
            </div>

            <div className="form-group" style={{ gridColumn: '1 / -1' }}>
              <label className="form-label" htmlFor="pf-bio">Bio</label>
              <textarea
                id="pf-bio" name="bio"
                className="form-input" rows={3}
                placeholder="Tell us a bit about yourself…"
                value={form.bio} onChange={handleChange}
                style={{ resize: 'vertical' }}
              />
            </div>
          </div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
            {[
              { icon: <FiUser size={14} />,  label: 'Full Name',  value: user?.name },
              { icon: <FiMail size={14} />,  label: 'Email',      value: user?.email },
              { icon: <FiBook size={14} />,  label: 'Subject',    value: user?.subject || '—' },
            ].map(({ icon, label, value }, i) => (
              <div key={i} style={{
                padding: '14px 16px',
                background: 'var(--color-bg-secondary)',
                border: '1px solid var(--color-border)',
                borderRadius: 'var(--radius-md)',
              }}>
                <div style={{
                  display: 'flex', alignItems: 'center', gap: '6px',
                  fontSize: 'var(--font-size-xs)', color: 'var(--color-text-muted)', marginBottom: '4px',
                }}>
                  {icon} {label}
                </div>
                <div style={{ fontWeight: 600, fontSize: 'var(--font-size-sm)' }}>{value}</div>
              </div>
            ))}
            {user?.bio && (
              <div style={{
                gridColumn: '1 / -1', padding: '14px 16px',
                background: 'var(--color-bg-secondary)',
                border: '1px solid var(--color-border)',
                borderRadius: 'var(--radius-md)',
                fontSize: 'var(--font-size-sm)',
                color: 'var(--color-text-secondary)',
              }}>
                {user.bio}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Stats Grid */}
      <h2 className="section-title"><FiAward size={20} style={{ color: 'var(--color-warning)' }} /> Learning Stats</h2>
      <div style={{
        display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '16px',
        marginBottom: '24px',
      }}>
        {statItems.length === 0 ? (
          <div className="glass-card" style={{ padding: '20px', textAlign: 'center', color: 'var(--color-text-muted)', gridColumn: '1 / -1' }}>
            Take some quizzes to see your stats here!
          </div>
        ) : (
          statItems.map(({ icon, label, value }, i) => (
          <div key={i} className="glass-card" style={{
            padding: '20px', textAlign: 'center',
            animation: `fadeIn 0.5s ease ${i * 0.08}s both`,
          }}>
            <div style={{ fontSize: '28px', marginBottom: '8px' }}>{icon}</div>
            <div style={{ fontSize: 'var(--font-size-2xl)', fontWeight: 800 }} className="gradient-text">{value}</div>
            <div style={{ fontSize: 'var(--font-size-xs)', color: 'var(--color-text-muted)', marginTop: '4px' }}>{label}</div>
          </div>
          ))
        )}
      </div>

      {/* Badges */}
      <h2 className="section-title">🏅 Badges</h2>
      <div style={{ display: 'flex', gap: '16px', flexWrap: 'wrap' }}>
        {[
          { emoji: '🔥', label: '7-Day Streak', earned: true },
          { emoji: '⚡', label: 'Speed Demon',   earned: true },
          { emoji: '🏆', label: 'Top Scorer',    earned: true },
          { emoji: '📚', label: 'Bookworm',      earned: false },
          { emoji: '🎯', label: 'Perfect Score',  earned: false },
          { emoji: '🌟', label: 'All-Rounder',   earned: false },
        ].map(({ emoji, label, earned }, i) => (
          <div key={i} style={{
            padding: '14px 20px',
            background: earned ? 'rgba(108,99,255,0.12)' : 'var(--color-bg-card)',
            border: `1px solid ${earned ? 'rgba(108,99,255,0.3)' : 'var(--color-border)'}`,
            borderRadius: 'var(--radius-md)',
            textAlign: 'center',
            opacity: earned ? 1 : 0.5,
            filter: earned ? 'none' : 'grayscale(1)',
            transition: 'all 0.2s ease',
          }}>
            <div style={{ fontSize: '28px', marginBottom: '6px' }}>{emoji}</div>
            <div style={{ fontSize: 'var(--font-size-xs)', fontWeight: 600, color: earned ? 'var(--color-primary-light)' : 'var(--color-text-muted)' }}>
              {label}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default Profile;
