import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { IntroExperience } from '../components/IntroExperience';
import { LandingPage } from '../components/LandingPage';
import { ProfileAvatar } from '../components/ProfileAvatar';
import { LiteracyLevelProgress } from '../components/LiteracyLevelProgress';
import {
  Coins,
  TrendingUp,
  Award,
  ShieldCheck,
  ArrowRight,
  BookOpen,
  PieChart,
  Users,
  Compass,
  CheckCircle2,
  Clock,
} from 'lucide-react';

export const DashboardPage = () => {
  const { user, t, loading } = useAuth();

  if (!user) {
    return (
      <>
        {!loading && <IntroExperience />}
        <LandingPage />
      </>
    );
  }

  return (
    <>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
      {/* Welcome Hero Banner */}
      <div
        className="glass-card"
        style={{
          background: 'linear-gradient(135deg, rgba(16, 185, 129, 0.15) 0%, rgba(99, 102, 241, 0.1) 100%)',
          border: '1px solid rgba(16, 185, 129, 0.3)',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '1.5rem',
        }}
      >
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem' }}>
            <span className="badge badge-student" style={{ textTransform: 'none', fontSize: '0.8rem' }}>
              Alluri Sitharama Raju District Educational Simulator
            </span>
            <span style={{ fontSize: '0.75rem', color: '#10b981', fontWeight: 600 }}>• API Release Audit</span>
          </div>
          <h1 style={{ fontSize: '2rem', fontWeight: 800, letterSpacing: '-0.025em' }}>
            {user ? `Namaskaram, ${user.name}!` : 'Welcome to ASR FinGame Simulator!'}
          </h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '1rem', marginTop: '0.25rem', maxWidth: '650px' }}>
            Learn money management, budgeting, and savings through gamified virtual simulations designed specifically for students in Andhra Pradesh.
          </p>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
          {user ? (
            <>
            <ProfileAvatar name={user.name} theme={user.avatarTheme} size={76} />
            <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
              <Link to="/simulator" className="btn btn-primary">
                <Coins size={16} />
                <span>Open Financial Simulator</span>
                <ArrowRight size={16} />
              </Link>
              <Link to="/profile" className="btn btn-secondary">
                <span>{t.profile}</span>
              </Link>
            </div>
            </>
          ) : (
            <div style={{ display: 'flex', gap: '0.75rem' }}>
              <Link to="/register" className="btn btn-primary">
                <span>{t.register}</span>
                <ArrowRight size={16} />
              </Link>
              <Link to="/login" className="btn btn-secondary">
                <span>{t.login}</span>
              </Link>
            </div>
          )}
        </div>
      </div>

      <LiteracyLevelProgress points={user.points || 0} />

      {/* Financial Health Summary Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '1.25rem' }}>
        <div className="glass-card" style={{ padding: '1.5rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
            <div style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', fontWeight: 600 }}>
              {t.virtualBalance}
            </div>
            <div style={{ padding: '0.5rem', borderRadius: 'var(--radius-md)', background: 'rgba(16, 185, 129, 0.15)', color: '#10b981' }}>
              <Coins size={20} />
            </div>
          </div>
          <div style={{ fontSize: '1.85rem', fontWeight: 800, marginTop: '0.75rem', color: '#10b981' }}>
            ₹{(user?.virtualCash || 5000).toLocaleString('en-IN')}
          </div>
          <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '0.25rem' }}>
            Virtual starting cash for simulations
          </div>
        </div>

        <div className="glass-card" style={{ padding: '1.5rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
            <div style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', fontWeight: 600 }}>
              Monthly Virtual Income
            </div>
            <div style={{ padding: '0.5rem', borderRadius: 'var(--radius-md)', background: 'rgba(99, 102, 241, 0.15)', color: '#6366f1' }}>
              <TrendingUp size={20} />
            </div>
          </div>
          <div style={{ fontSize: '1.85rem', fontWeight: 800, marginTop: '0.75rem', color: '#818cf8' }}>
            ₹3,000 / mo
          </div>
          <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '0.25rem' }}>
            Configurable simulated earnings
          </div>
        </div>

        <div className="glass-card" style={{ padding: '1.5rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
            <div style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', fontWeight: 600 }}>
              Emergency Target
            </div>
            <div style={{ padding: '0.5rem', borderRadius: 'var(--radius-md)', background: 'rgba(245, 158, 11, 0.15)', color: '#f59e0b' }}>
              <ShieldCheck size={20} />
            </div>
          </div>
          <div style={{ fontSize: '1.85rem', fontWeight: 800, marginTop: '0.75rem', color: '#fbbf24' }}>
            ₹2,000
          </div>
          <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '0.25rem' }}>
            Recommended safety cushion target
          </div>
        </div>

        <div className="glass-card" style={{ padding: '1.5rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
            <div style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', fontWeight: 600 }}>
              {t.knowledgePoints}
            </div>
            <div style={{ padding: '0.5rem', borderRadius: 'var(--radius-md)', background: 'rgba(168, 85, 247, 0.15)', color: '#a855f7' }}>
              <Award size={20} />
            </div>
          </div>
          <div style={{ fontSize: '1.85rem', fontWeight: 800, marginTop: '0.75rem', color: '#c084fc' }}>
            {(user?.points || 0).toLocaleString()} XP
          </div>
          <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '0.25rem' }}>
            Financial literacy progress score
          </div>
        </div>
      </div>

      {/* Simulator Roadmap & Modules */}
      <div>
        <h2 style={{ fontSize: '1.35rem', fontWeight: 800, marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <Compass size={20} color="#10b981" />
          <span>Simulation Roadmap & Modules</span>
        </h2>

        <div className="roadmap-grid">
          <div className="glass-card" style={{ padding: '1.25rem', borderLeft: '4px solid #10b981' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <span style={{ fontSize: '0.85rem', fontWeight: 700, color: '#34d399' }}>Phase 1 — Complete & Verified</span>
              <CheckCircle2 size={18} color="#10b981" />
            </div>
            <h3 style={{ fontSize: '1.05rem', fontWeight: 700, marginTop: '0.35rem' }}>
              Authentication & User Profiles
            </h3>
            <p style={{ fontSize: '0.825rem', color: 'var(--text-secondary)', marginTop: '0.35rem' }}>
              6 APIs: Register, Login, Refresh, Logout, Profile Get & Update with RBAC and privilege escalation protection.
            </p>
          </div>

          <div className="glass-card" style={{ padding: '1.25rem', borderLeft: '4px solid #6366f1' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <span style={{ fontSize: '0.85rem', fontWeight: 700, color: '#34d399' }}>Phase 2 — Implemented & Tested</span>
              <CheckCircle2 size={18} color="#10b981" />
            </div>
            <h3 style={{ fontSize: '1.05rem', fontWeight: 700, marginTop: '0.35rem' }}>
              Virtual Economy & Monthly Budget
            </h3>
            <p style={{ fontSize: '0.825rem', color: 'var(--text-secondary)', marginTop: '0.35rem' }}>
              8 APIs: Income, expenses, monthly advancement, budget category limits, and net-worth calculations.
            </p>
          </div>

          <div className="glass-card" style={{ padding: '1.25rem', borderLeft: '4px solid #f59e0b' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <span style={{ fontSize: '0.85rem', fontWeight: 700, color: '#34d399' }}>Phase 3 — Implemented & Tested</span>
              <CheckCircle2 size={18} color="#10b981" />
            </div>
            <h3 style={{ fontSize: '1.05rem', fontWeight: 700, marginTop: '0.35rem' }}>
              Portfolio, Savings Goals & Scenarios
            </h3>
            <p style={{ fontSize: '0.825rem', color: 'var(--text-secondary)', marginTop: '0.35rem' }}>
              12 APIs: Asset trades, goal milestones (e.g. bicycle), dilemmas, and Telugu/English consequence reviews.
            </p>
          </div>

          <div className="glass-card" style={{ padding: '1.25rem', borderLeft: '4px solid #f59e0b' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <span style={{ fontSize: '0.85rem', fontWeight: 700, color: '#fbbf24' }}>Phase 6 — Not Implemented</span>
              <Clock size={18} color="#f59e0b" />
            </div>
            <h3 style={{ fontSize: '1.05rem', fontWeight: 700, marginTop: '0.35rem' }}>
              Multiplayer Market Events
            </h3>
            <p style={{ fontSize: '0.825rem', color: 'var(--text-secondary)', marginTop: '0.35rem' }}>
              The five planned market-event APIs and authenticated real-time event workflow are not available yet.
            </p>
          </div>

          <div className="glass-card" style={{ padding: '1.25rem', borderLeft: '4px solid #6366f1' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <span style={{ fontSize: '0.85rem', fontWeight: 700, color: '#818cf8' }}>Phase 7 — Admin API Available</span>
              <ShieldCheck size={18} color="#6366f1" />
            </div>
            <h3 style={{ fontSize: '1.05rem', fontWeight: 700, marginTop: '0.35rem' }}>
              Administration & Security
            </h3>
            <p style={{ fontSize: '0.825rem', color: 'var(--text-secondary)', marginTop: '0.35rem' }}>
              Seven protected administration APIs are available; an admin control-panel page is not included.
            </p>
          </div>
        </div>
      </div>
      </div>
    </>
  );
};
