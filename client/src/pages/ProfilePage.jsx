import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { User, Shield, Coins, Award, CheckCircle, AlertCircle, Save, Lock } from 'lucide-react';
import { AVATAR_THEMES, ProfileAvatar } from '../components/ProfileAvatar';
import { LiteracyLevelProgress } from '../components/LiteracyLevelProgress';

export const ProfilePage = () => {
  const { user, updateProfile, t } = useAuth();

  const [formData, setFormData] = useState({
    name: '',
    schoolOrCollege: '',
    preferredLanguage: 'te',
    bio: '',
    avatarTheme: 'forest',
  });

  const [success, setSuccess] = useState('');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (user) {
      setFormData({
        name: user.name || '',
        schoolOrCollege: user.schoolOrCollege || '',
        preferredLanguage: user.preferredLanguage || 'te',
        bio: user.bio || '',
        avatarTheme: user.avatarTheme || 'forest',
      });
    }
  }, [user]);

  if (!user) {
    return (
      <div style={{ textAlign: 'center', padding: '4rem 1rem' }}>
        <p>Please log in to view your profile.</p>
      </div>
    );
  }

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSuccess('');
    setError('');
    setSaving(true);

    try {
      await updateProfile(formData);
      setSuccess(t.updateSuccess);
    } catch (err) {
      setError(err.message || 'Failed to update profile.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div style={{ maxWidth: '720px', margin: '2rem auto' }}>
      <div className="glass-card">
        {/* Profile Header */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '1.25rem', marginBottom: '1.75rem', paddingBottom: '1.5rem', borderBottom: '1px solid var(--border-color)' }}>
          <ProfileAvatar name={formData.name || user.name} theme={formData.avatarTheme} size={72} />
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
              <h1 style={{ fontSize: '1.5rem', fontWeight: 800 }}>{user.name}</h1>
              <span className={`badge badge-${user.role}`}>{user.role}</span>
            </div>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem' }}>@{user.username} • {user.email}</p>
          </div>
        </div>

        <div className="profile-avatar-picker" role="group" aria-label="Choose generated profile image">
          <p className="form-label">Generated profile image</p>
          <div className="profile-avatar-options">
            {AVATAR_THEMES.map((theme) => (
              <button
                key={theme.id}
                type="button"
                className={`profile-avatar-option${formData.avatarTheme === theme.id ? ' is-selected' : ''}`}
                aria-pressed={formData.avatarTheme === theme.id}
                onClick={() => setFormData((current) => ({ ...current, avatarTheme: theme.id }))}
              >
                <ProfileAvatar name={formData.name || user.name} theme={theme.id} size={52} />
                <span>{theme.label}</span>
              </button>
            ))}
          </div>
          <p className="profile-avatar-help">Choose a locally generated avatar style. Your selection is saved with your profile.</p>
        </div>

        <LiteracyLevelProgress points={user.points || 0} />

        {/* Stats Row */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '2rem' }}>
          <div style={{ background: 'rgba(16, 185, 129, 0.08)', border: '1px solid rgba(16, 185, 129, 0.2)', padding: '1.25rem', borderRadius: 'var(--radius-md)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: '#34d399', fontSize: '0.85rem', fontWeight: 600 }}>
              <Coins size={16} />
              <span>{t.virtualBalance}</span>
            </div>
            <div style={{ fontSize: '1.75rem', fontWeight: 800, marginTop: '0.35rem', color: '#10b981' }}>
              ₹{(user.virtualCash || 5000).toLocaleString('en-IN')}
            </div>
            <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '0.2rem' }}>
              Educational starting virtual money
            </div>
          </div>

          <div style={{ background: 'rgba(99, 102, 241, 0.08)', border: '1px solid rgba(99, 102, 241, 0.2)', padding: '1.25rem', borderRadius: 'var(--radius-md)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: '#818cf8', fontSize: '0.85rem', fontWeight: 600 }}>
              <Award size={16} />
              <span>{t.knowledgePoints}</span>
            </div>
            <div style={{ fontSize: '1.75rem', fontWeight: 800, marginTop: '0.35rem', color: '#818cf8' }}>
              {(user.points || 0).toLocaleString()} XP
            </div>
            <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '0.2rem' }}>
              Earned from smart financial choices
            </div>
          </div>
        </div>

        {success && (
          <div className="alert alert-success">
            <CheckCircle size={18} />
            <span>{success}</span>
          </div>
        )}

        {error && (
          <div className="alert alert-error">
            <AlertCircle size={18} />
            <span>{error}</span>
          </div>
        )}

        {/* Edit Form */}
        <form onSubmit={handleSubmit}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
            <div className="form-group">
              <label className="form-label">{t.fullName}</label>
              <input
                type="text"
                name="name"
                className="form-input"
                value={formData.name}
                onChange={handleChange}
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label">{t.preferredLanguage}</label>
              <select
                name="preferredLanguage"
                className="form-select"
                value={formData.preferredLanguage}
                onChange={handleChange}
              >
                <option value="te">తెలుగు (Telugu)</option>
                <option value="en">English</option>
              </select>
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">{t.schoolOrCollege}</label>
            <input
              type="text"
              name="schoolOrCollege"
              className="form-input"
              value={formData.schoolOrCollege}
              onChange={handleChange}
              placeholder="e.g. ITDA High School, Paderu"
            />
          </div>

          <div className="form-group">
            <label className="form-label">{t.bio}</label>
            <textarea
              name="bio"
              rows={3}
              className="form-textarea"
              value={formData.bio}
              onChange={handleChange}
              placeholder="Tell us about your financial learning goals..."
            />
          </div>

          {/* Protected Fields Notice */}
          <div
            style={{
              padding: '0.85rem',
              background: 'rgba(255, 255, 255, 0.04)',
              border: '1px solid var(--border-color)',
              borderRadius: 'var(--radius-md)',
              marginBottom: '1.25rem',
              display: 'flex',
              alignItems: 'center',
              gap: '0.6rem',
              fontSize: '0.8rem',
              color: 'var(--text-secondary)',
            }}
          >
            <Lock size={15} color="#9ca3af" />
            <span>
              <strong>Security Guard:</strong> Roles and virtual currency balances are protected and cannot be directly modified through profile settings.
            </span>
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem' }}>
            <button
              type="submit"
              className="btn btn-primary"
              disabled={saving}
            >
              <Save size={16} />
              <span>{saving ? 'Saving...' : t.saveChanges}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
