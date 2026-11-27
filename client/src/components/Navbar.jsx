import React from 'react';
import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Coins, User, LogOut, Globe, Sparkles, Shield, GraduationCap, School, Briefcase, Compass, Menu, X } from 'lucide-react';
import { ProfileAvatar } from './ProfileAvatar';

export const Navbar = () => {
  const { user, logout, lang, toggleLanguage, t } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    setMenuOpen(false);
  }, [location.pathname, location.hash]);

  const closeMenu = () => setMenuOpen(false);
  const routeLinkClass = ({ isActive }) => (
    `btn ${isActive ? 'btn-primary' : 'btn-secondary'} navbar-link`
  );

  const handleLogout = async () => {
    closeMenu();
    await logout();
    navigate('/login');
  };

  const getRoleBadge = (role) => {
    switch (role) {
      case 'teacher':
        return (
          <span className="badge badge-teacher">
            <School size={12} /> {t.teacher}
          </span>
        );
      case 'admin':
        return (
          <span className="badge badge-admin">
            <Shield size={12} /> {t.admin}
          </span>
        );
      default:
        return (
          <span className="badge badge-student">
            <GraduationCap size={12} /> {t.student}
          </span>
        );
    }
  };

  return (
    <header className="navbar">
      <div className="navbar-inner">
        <Link to="/" className="brand">
          <div className="brand-icon">
            <Coins size={22} aria-hidden="true" />
          </div>
          <div>
            <div className="brand-title-line">
              <span>{t.brandTitle}</span>
              <span className="brand-district">ASR District</span>
            </div>
            <div className="brand-subtitle">
              {t.brandSubtitle}
            </div>
          </div>
        </Link>

        <div className="navbar-top-controls">
          <button
            onClick={toggleLanguage}
            className="lang-btn"
            title="Toggle Telugu / English"
            aria-label={`Switch language; current language is ${lang === 'te' ? 'Telugu' : 'English'}`}
          >
            <Globe size={14} aria-hidden="true" />
            <span>{lang === 'te' ? 'English' : 'తెలుగు'}</span>
          </button>
          <button
            className="navbar-menu-toggle"
            type="button"
            aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={menuOpen}
            aria-controls="primary-navigation"
            onClick={() => setMenuOpen((open) => !open)}
          >
            {menuOpen ? <X size={21} aria-hidden="true" /> : <Menu size={21} aria-hidden="true" />}
          </button>
        </div>

        <nav
          id="primary-navigation"
          className={`navbar-menu${menuOpen ? ' is-open' : ''}`}
          aria-label="Primary navigation"
        >
          {user ? (
            <>
              <div className="navbar-user-summary">
                <ProfileAvatar name={user.name} theme={user.avatarTheme} size={30} />
                <span className="navbar-cash"><Coins size={15} aria-hidden="true" />₹{(user.virtualCash ?? 5000).toLocaleString('en-IN')}</span>
                {getRoleBadge(user.role)}
              </div>
              <div className="navbar-menu-links">
                <NavLink onClick={closeMenu} to="/simulator" end className={routeLinkClass}>
                  <Coins size={15} aria-hidden="true" /><span>{lang === 'te' ? 'సిమ్యులేటర్' : 'Simulator'}</span>
                </NavLink>
                <NavLink onClick={closeMenu} to="/portfolio" end className={routeLinkClass}>
                  <Briefcase size={15} aria-hidden="true" /><span>{lang === 'te' ? 'పోర్ట్‌ఫోలియో' : 'Portfolio'}</span>
                </NavLink>
                <NavLink onClick={closeMenu} to="/scenarios" end className={routeLinkClass}>
                  <Compass size={15} aria-hidden="true" /><span>{lang === 'te' ? 'సవాళ్లు' : 'Scenarios'}</span>
                </NavLink>
                <NavLink onClick={closeMenu} to="/classrooms" end className={routeLinkClass}>
                  <School size={15} aria-hidden="true" /><span>{lang === 'te' ? 'తరగతులు' : 'Classrooms'}</span>
                </NavLink>
                {(user.role === 'teacher' || user.role === 'admin') && (
                  <NavLink onClick={closeMenu} to="/teacher/scenarios" end className={routeLinkClass}>
                    <Sparkles size={15} aria-hidden="true" /><span>{lang === 'te' ? 'రూపకర్త' : 'Builder'}</span>
                  </NavLink>
                )}
                <NavLink onClick={closeMenu} to="/profile" end className={routeLinkClass}>
                  <User size={15} aria-hidden="true" /><span>{user.name.split(' ')[0]}</span>
                </NavLink>
                <button onClick={handleLogout} className="btn btn-secondary navbar-link" title={t.logout} type="button">
                  <LogOut size={15} aria-hidden="true" /><span className="navbar-logout-label">{t.logout}</span>
                </button>
              </div>
            </>
          ) : (
            <>
              <div className="navbar-public-links">
                <a onClick={closeMenu} href="/#features">What you’ll learn</a>
                <a onClick={closeMenu} href="/#how-it-works">How it works</a>
                <a onClick={closeMenu} href="/#missions">Missions</a>
              </div>
              <div className="navbar-menu-links">
                <NavLink onClick={closeMenu} to="/login" end className={routeLinkClass}>{t.login}</NavLink>
                <NavLink onClick={closeMenu} to="/register" end className={routeLinkClass}>{t.register}</NavLink>
              </div>
            </>
          )}
        </nav>
      </div>
    </header>
  );
};
