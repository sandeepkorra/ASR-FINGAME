import React, { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { AlertCircle, Eye, EyeOff, LogIn, ShieldCheck } from 'lucide-react';
import { AuthPageLayout } from '../components/AuthPageLayout';

export const LoginPage = () => {
  const { login, t } = useAuth();
  const navigate = useNavigate();
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [passwordVisible, setPasswordVisible] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);
  const submittingRef = useRef(false);
  const redirectTimerRef = useRef(null);
  const identifierRef = useRef(null);
  const passwordRef = useRef(null);

  useEffect(() => () => window.clearTimeout(redirectTimerRef.current), []);

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (submittingRef.current) return;
    setError('');
    setSuccess('');

    if (!identifier.trim()) {
      setError('Enter your email address or username.');
      identifierRef.current?.focus();
      return;
    }
    if (!password) {
      setError('Enter your password.');
      passwordRef.current?.focus();
      return;
    }

    submittingRef.current = true;
    setLoading(true);
    try {
      await login(identifier.trim(), password);
      setSuccess('Sign-in successful. Opening your dashboard…');
      redirectTimerRef.current = window.setTimeout(() => {
        navigate('/', { replace: true });
      }, 450);
    } catch (authError) {
      setError(authError instanceof Error
        ? authError.message
        : 'Unable to sign in right now. Please try again.');
    } finally {
      submittingRef.current = false;
      setLoading(false);
    }
  };

  return (
    <AuthPageLayout mode="login">
      <div className="auth-form-heading">
        <span className="auth-form-icon"><LogIn size={23} aria-hidden="true" /></span>
        <p className="auth-form-eyebrow">Welcome back</p>
        <h1>{t.login}</h1>
        <p className="auth-form-subtitle">{t.brandSubtitle}</p>
      </div>

      {error && (
        <div className="auth-message auth-message-error" role="alert" aria-live="assertive">
          <AlertCircle size={18} aria-hidden="true" />
          <span>{error}</span>
        </div>
      )}
      {success && (
        <div className="auth-message auth-message-success" role="status" aria-live="polite">
          <ShieldCheck size={18} aria-hidden="true" />
          <span>{success}</span>
        </div>
      )}

      <form className="auth-form" onSubmit={handleSubmit} noValidate aria-busy={loading}>
        <div className="form-group">
          <label className="form-label" htmlFor="login-identifier">{t.email} / {t.username}</label>
          <input
            ref={identifierRef}
            id="login-identifier"
            name="identifier"
            type="text"
            className="form-input"
            value={identifier}
            onChange={(event) => {
              setIdentifier(event.target.value);
              setError('');
            }}
            placeholder="e.g. sandeep_asr or student@asr.edu"
            autoComplete="username"
            autoCapitalize="none"
            spellCheck="false"
            maxLength={320}
            required
            disabled={loading || Boolean(success)}
            aria-invalid={Boolean(error && !identifier.trim())}
            aria-describedby="login-identifier-hint"
            autoFocus
          />
          <small className="auth-field-hint" id="login-identifier-hint">Use the email address or username linked to your account.</small>
        </div>

        <div className="form-group">
          <label className="form-label" htmlFor="login-password">{t.password}</label>
          <div className="auth-password-field">
            <input
              ref={passwordRef}
              id="login-password"
              name="password"
              type={passwordVisible ? 'text' : 'password'}
              className="form-input"
              value={password}
              onChange={(event) => {
                setPassword(event.target.value);
                setError('');
              }}
              placeholder="••••••••"
              autoComplete="current-password"
              required
              disabled={loading || Boolean(success)}
              aria-invalid={Boolean(error && !password)}
            />
            <button
              className="auth-password-toggle"
              type="button"
              aria-label={passwordVisible ? 'Hide password' : 'Show password'}
              aria-pressed={passwordVisible}
              disabled={loading || Boolean(success)}
              onClick={() => setPasswordVisible((visible) => !visible)}
            >
              {passwordVisible
                ? <EyeOff size={18} aria-hidden="true" />
                : <Eye size={18} aria-hidden="true" />}
            </button>
          </div>
        </div>

        <button type="submit" className="auth-submit" disabled={loading || Boolean(success)}>
          {loading ? <span className="auth-spinner" aria-hidden="true" /> : <LogIn size={17} aria-hidden="true" />}
          <span>{loading ? 'Signing in…' : t.loginButton}</span>
        </button>
      </form>

      <p className="auth-account-prompt">
        {t.dontHaveAccount}{' '}
        <Link to="/register">{t.register}</Link>
      </p>

      <div className="auth-security-note">
        <ShieldCheck size={16} aria-hidden="true" />
        <span>{t.noticeVirtual}</span>
      </div>
    </AuthPageLayout>
  );
};
