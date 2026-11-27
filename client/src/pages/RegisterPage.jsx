import React, { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { AlertCircle, Coins, Eye, EyeOff, ShieldAlert, ShieldCheck, UserPlus } from 'lucide-react';
import { AuthPageLayout } from '../components/AuthPageLayout';

const initialFormData = {
  name: '',
  email: '',
  username: '',
  password: '',
  role: 'student',
  schoolOrCollege: '',
  preferredLanguage: 'te',
};

export const RegisterPage = () => {
  const { register, t } = useAuth();
  const navigate = useNavigate();
  const [formData, setFormData] = useState(initialFormData);
  const [passwordVisible, setPasswordVisible] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);
  const submittingRef = useRef(false);
  const redirectTimerRef = useRef(null);
  const nameRef = useRef(null);
  const emailRef = useRef(null);
  const usernameRef = useRef(null);
  const passwordRef = useRef(null);
  const formRef = useRef(null);

  useEffect(() => () => window.clearTimeout(redirectTimerRef.current), []);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setFormData((current) => ({ ...current, [name]: value }));
    setError('');
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (submittingRef.current) return;
    setError('');
    setSuccess('');

    const name = formData.name.trim();
    const email = formData.email.trim();
    const username = formData.username.trim();

    if (!name) {
      setError('Enter your full name.');
      nameRef.current?.focus();
      return;
    }
    if (!email || emailRef.current?.validity.typeMismatch) {
      setError('Enter a valid email address.');
      emailRef.current?.focus();
      return;
    }
    if (!/^[a-zA-Z0-9_]{3,30}$/.test(username)) {
      setError('Username must be 3–30 characters and use only letters, numbers, or underscores.');
      usernameRef.current?.focus();
      return;
    }
    if (formData.password.length < 6) {
      setError('Password must be at least 6 characters long.');
      passwordRef.current?.focus();
      return;
    }
    const invalidField = formRef.current?.querySelector(':invalid');
    if (invalidField) {
      setError(invalidField.validationMessage || 'Check the highlighted fields and try again.');
      invalidField.focus();
      return;
    }
    if (!['student', 'teacher'].includes(formData.role)) {
      setError('Choose Student or Teacher / Facilitator to continue.');
      return;
    }
    if (!['te', 'en'].includes(formData.preferredLanguage)) {
      setError('Choose a supported language to continue.');
      return;
    }

    submittingRef.current = true;
    setLoading(true);
    try {
      await register({
        ...formData,
        name,
        email,
        username,
        schoolOrCollege: formData.schoolOrCollege.trim(),
      });
      setSuccess('Your account is ready. Opening your dashboard…');
      redirectTimerRef.current = window.setTimeout(() => {
        navigate('/', { replace: true });
      }, 550);
    } catch (registrationError) {
      setError(registrationError instanceof Error
        ? registrationError.message
        : 'Unable to create your account right now. Please try again.');
    } finally {
      submittingRef.current = false;
      setLoading(false);
    }
  };

  return (
    <AuthPageLayout mode="register">
      <div className="auth-form-heading">
        <span className="auth-form-icon"><UserPlus size={23} aria-hidden="true" /></span>
        <p className="auth-form-eyebrow">Start with a small step</p>
        <h1>{t.register}</h1>
        <p className="auth-form-subtitle">{t.brandSubtitle}</p>
        <span className="auth-starting-cash"><Coins size={16} aria-hidden="true" /> Includes ₹5,000 starting virtual cash</span>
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

      <form ref={formRef} className="auth-form auth-register-form" onSubmit={handleSubmit} noValidate aria-busy={loading}>
        <div className="form-group">
          <label className="form-label" htmlFor="register-name">{t.fullName}</label>
          <input
            ref={nameRef}
            id="register-name"
            name="name"
            type="text"
            className="form-input"
            value={formData.name}
            onChange={handleChange}
            placeholder="e.g. Raju Chintapalli"
            autoComplete="name"
            maxLength={100}
            required
            disabled={loading || Boolean(success)}
          />
        </div>

        <div className="auth-field-row">
          <div className="form-group">
            <label className="form-label" htmlFor="register-email">{t.email}</label>
            <input
              ref={emailRef}
              id="register-email"
              name="email"
              type="email"
              className="form-input"
              value={formData.email}
              onChange={handleChange}
              placeholder="raju@asr.edu"
              autoComplete="email"
              autoCapitalize="none"
              maxLength={254}
              required
              disabled={loading || Boolean(success)}
            />
          </div>
          <div className="form-group">
            <label className="form-label" htmlFor="register-username">{t.username}</label>
            <input
              ref={usernameRef}
              id="register-username"
              name="username"
              type="text"
              className="form-input"
              value={formData.username}
              onChange={handleChange}
              placeholder="raju_asr"
              autoComplete="username"
              autoCapitalize="none"
              spellCheck="false"
              minLength={3}
              maxLength={30}
              pattern="[A-Za-z0-9_]{3,30}"
              required
              disabled={loading || Boolean(success)}
            />
          </div>
        </div>

        <div className="form-group">
          <label className="form-label" htmlFor="register-password">{t.password}</label>
          <div className="auth-password-field">
            <input
              ref={passwordRef}
              id="register-password"
              name="password"
              type={passwordVisible ? 'text' : 'password'}
              className="form-input"
              value={formData.password}
              onChange={handleChange}
              placeholder="At least 6 characters"
              autoComplete="new-password"
              minLength={6}
              required
              disabled={loading || Boolean(success)}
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

        <div className="auth-field-row">
          <div className="form-group">
            <label className="form-label" htmlFor="register-role">{t.role}</label>
            <select
              id="register-role"
              name="role"
              className="form-select"
              value={formData.role}
              onChange={handleChange}
              required
              disabled={loading || Boolean(success)}
            >
              <option value="student">{t.student}</option>
              <option value="teacher">{t.teacher}</option>
            </select>
          </div>
          <div className="form-group">
            <label className="form-label" htmlFor="register-language">{t.preferredLanguage}</label>
            <select
              id="register-language"
              name="preferredLanguage"
              className="form-select"
              value={formData.preferredLanguage}
              onChange={handleChange}
              required
              disabled={loading || Boolean(success)}
            >
              <option value="te">తెలుగు (Telugu)</option>
              <option value="en">English</option>
            </select>
          </div>
        </div>

        <div className="form-group">
          <label className="form-label" htmlFor="register-school">{t.schoolOrCollege}</label>
          <input
            id="register-school"
            name="schoolOrCollege"
            type="text"
            className="form-input"
            value={formData.schoolOrCollege}
            onChange={handleChange}
            placeholder="e.g. ITDA Paderu / Araku Govt College"
            autoComplete="organization"
            maxLength={120}
            disabled={loading || Boolean(success)}
          />
        </div>

        <div className="auth-role-note">
          <ShieldAlert size={15} aria-hidden="true" />
          <span>Administrator accounts are created only through an authorized workflow.</span>
        </div>

        <button type="submit" className="auth-submit" disabled={loading || Boolean(success)}>
          {loading ? <span className="auth-spinner" aria-hidden="true" /> : <UserPlus size={17} aria-hidden="true" />}
          <span>{loading ? 'Creating your account…' : t.registerButton}</span>
        </button>
      </form>

      <p className="auth-account-prompt">
        {t.alreadyHaveAccount}{' '}
        <Link to="/login">{t.login}</Link>
      </p>

      <div className="auth-security-note">
        <ShieldCheck size={16} aria-hidden="true" />
        <span>{t.noticeVirtual}</span>
      </div>
    </AuthPageLayout>
  );
};
