import React, { useEffect, useState } from 'react';
import {
  Mail,
  Lock,
  User,
  Calendar,
  Stethoscope,
  HeartHandshake,
  Eye,
  EyeOff,
  ShieldCheck,
  AlertTriangle,
  Check,
  X,
} from 'lucide-react';
import { LotusLogo, WomanFloralIllustration } from './Illustrations';
import './AuthScreen.css';
import {
  isValidEmail,
  isGmailAddress,
  evaluatePasswordStrength,
  registerLocalUser,
  verifyLocalUser,
  getLockoutState,
  recordFailedAttempt,
  clearFailedAttempts,
  signInWithGoogleOAuth,
} from '../utils/authSecurity';

const GOOGLE_CLIENT_ID = import.meta.env.VITE_GOOGLE_CLIENT_ID || '';

function GoogleGIcon({ size = 18 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
      <path
        fill="#4285F4"
        d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.44a5.5 5.5 0 0 1-2.39 3.61v3h3.86c2.26-2.08 3.58-5.15 3.58-8.85z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.15-4.07 1.15-3.13 0-5.78-2.11-6.73-4.96H1.28v3.09A12 12 0 0 0 12 24z"
      />
      <path
        fill="#FBBC05"
        d="M5.27 14.28A7.2 7.2 0 0 1 4.89 12c0-.79.14-1.56.38-2.28V6.63H1.28a12 12 0 0 0 0 10.74l3.99-3.09z"
      />
      <path
        fill="#EA4335"
        d="M12 4.76c1.76 0 3.34.61 4.58 1.8l3.43-3.43C17.95 1.19 15.24 0 12 0A12 12 0 0 0 1.28 6.63l3.99 3.09C6.22 6.87 8.87 4.76 12 4.76z"
      />
    </svg>
  );
}

export default function AuthScreen({ onLogin }) {
  const [mode, setMode] = useState('login'); // 'login' | 'register'
  const [role, setRole] = useState('patient'); // 'patient' | 'doctor'
  const [name, setName] = useState('');
  const [age, setAge] = useState('20');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [lockoutSeconds, setLockoutSeconds] = useState(() => getLockoutState().remainingSeconds);

  // Preview Gmail modal (used when VITE_GOOGLE_CLIENT_ID is not yet configured)
  const [gmailModalOpen, setGmailModalOpen] = useState(false);
  const [gmailStep, setGmailStep] = useState('email'); // 'email' | 'otp'
  const [gmailAddress, setGmailAddress] = useState('');
  const [gmailName, setGmailName] = useState('');
  const [gmailRole, setGmailRole] = useState('patient');
  const [gmailOtpInput, setGmailOtpInput] = useState('');
  const [generatedOtp, setGeneratedOtp] = useState('');
  const [gmailError, setGmailError] = useState('');

  const strength = evaluatePasswordStrength(password);

  useEffect(() => {
    if (lockoutSeconds <= 0) return;
    const timer = setInterval(() => {
      const next = getLockoutState().remainingSeconds;
      setLockoutSeconds(next);
    }, 1000);
    return () => clearInterval(timer);
  }, [lockoutSeconds]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    const lockState = getLockoutState();
    if (lockState.remainingSeconds > 0) {
      setLockoutSeconds(lockState.remainingSeconds);
      setError(`Too many failed attempts. Please wait ${lockState.remainingSeconds}s.`);
      return;
    }

    if (!isValidEmail(email)) {
      setError('Please enter a valid email address.');
      return;
    }

    if (mode === 'register') {
      if (!name.trim()) {
        setError('Please enter your full name.');
        return;
      }
      if (!strength.isAcceptable) {
        setError('Please choose a stronger password (at least 8 chars with upper, lower, number, or symbol).');
        return;
      }
      if (password !== confirmPassword) {
        setError('Passwords do not match.');
        return;
      }
    } else if (!password) {
      setError('Please enter your password.');
      return;
    }

    setSubmitting(true);
    try {
      const user =
        mode === 'register'
          ? await registerLocalUser({ name, age, role, email, password })
          : await verifyLocalUser({ email, password });

      clearFailedAttempts();
      onLogin(user);
    } catch (err) {
      if (mode === 'login') {
        const nextLock = recordFailedAttempt();
        if (nextLock.remainingSeconds > 0) {
          setLockoutSeconds(nextLock.remainingSeconds);
          setError(`Too many failed login attempts. Locked for ${nextLock.remainingSeconds}s.`);
        } else {
          setError(`${err.message} (${5 - nextLock.attempts} attempts left)`);
        }
      } else {
        setError(err.message || 'Unable to authenticate.');
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleGmailClick = async () => {
    setError('');
    if (GOOGLE_CLIENT_ID) {
      setGoogleLoading(true);
      try {
        const googleUser = await signInWithGoogleOAuth(GOOGLE_CLIENT_ID);
        clearFailedAttempts();
        onLogin({
          role: 'patient',
          name: googleUser.name,
          email: googleUser.email,
          picture: googleUser.picture,
          provider: 'google',
          age: 20,
        });
      } catch (err) {
        setError(err.message || 'Google Sign-In failed. Please try again.');
      } finally {
        setGoogleLoading(false);
      }
      return;
    }

    // Open interactive Gmail verification modal when live OAuth Client ID is not configured
    setGmailStep('email');
    setGmailError('');
    setGmailOtpInput('');
    setGmailModalOpen(true);
  };

  const handleGmailSendOtp = (e) => {
    e.preventDefault();
    const cleaned = gmailAddress.trim().toLowerCase();
    if (!isValidEmail(cleaned) || !isGmailAddress(cleaned)) {
      setGmailError('Please enter a valid @gmail.com address.');
      return;
    }
    const code = String(Math.floor(100000 + Math.random() * 900000));
    setGeneratedOtp(code);
    setGmailOtpInput('');
    setGmailError('');
    setGmailStep('otp');
  };

  const handleGmailVerifyOtp = (e) => {
    e.preventDefault();
    if (gmailOtpInput.trim() !== generatedOtp) {
      setGmailError('Incorrect verification code. Please check the 6-digit code shown above.');
      return;
    }
    const cleaned = gmailAddress.trim().toLowerCase();
    const derivedName =
      gmailName.trim() ||
      cleaned
        .split('@')[0]
        .replace(/[._-]+/g, ' ')
        .replace(/\b\w/g, (c) => c.toUpperCase());

    setGmailModalOpen(false);
    clearFailedAttempts();
    onLogin({
      role: gmailRole,
      name: gmailRole === 'doctor' && !gmailName.trim() ? 'Dr. Mehta' : derivedName,
      email: cleaned,
      provider: 'google',
      age: 20,
    });
  };

  const quickDemoLogin = (targetRole) => {
    clearFailedAttempts();
    onLogin({
      role: targetRole,
      name: targetRole === 'doctor' ? 'Dr. Mehta' : 'Sinchana',
      email: targetRole === 'doctor' ? 'dr.mehta@apnibaat.health' : 'sinchana@apnibaat.health',
      provider: 'demo',
      age: 20,
    });
  };

  return (
    <div className="auth-page">
      <div className="auth-card">
        {/* Left Visual Panel */}
        <div className="auth-left">
          <div style={{ width: '100%', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
            <span className="status-badge moderate" style={{ background: 'rgba(255,255,255,0.8)' }}>
              Women&apos;s Cycle &amp; Wellness
            </span>
            <span className="security-pill">
              <ShieldCheck size={14} /> Secure Auth
            </span>
          </div>

          <div style={{ margin: '12px 0' }}>
            <WomanFloralIllustration />
          </div>

          <div className="auth-left-brand">
            <LotusLogo size={42} />
            <span className="brand-wordmark">ApniBaat</span>
            <span className="auth-tagline">Your Health, Our Priority ♡</span>
          </div>
        </div>

        {/* Right Form Panel */}
        <div className="auth-right">
          <div className="auth-header">
            <LotusLogo size={38} />
            <h1 className="brand-wordmark">ApniBaat</h1>
            <p>No Symptom Goes Unheard ♡</p>
          </div>

          {/* Primary Gmail / Google OAuth Sign-In */}
          <button
            type="button"
            className="google-auth-btn"
            onClick={handleGmailClick}
            disabled={googleLoading || lockoutSeconds > 0}
          >
            <GoogleGIcon size={19} />
            <span>{googleLoading ? 'Connecting to Google...' : 'Continue with Gmail'}</span>
          </button>

          <div className="auth-divider">
            <span>or continue with email</span>
          </div>

          <div className="auth-tabs" role="tablist">
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'login'}
              className={`auth-tab ${mode === 'login' ? 'active' : ''}`}
              onClick={() => {
                setMode('login');
                setError('');
              }}
            >
              Login
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'register'}
              className={`auth-tab ${mode === 'register' ? 'active' : ''}`}
              onClick={() => {
                setMode('register');
                setError('');
              }}
            >
              Register
            </button>
          </div>

          <form onSubmit={handleSubmit}>
            {mode === 'register' && (
              <>
                <div className="form-group">
                  <label className="form-label" htmlFor="auth-name">Full Name</label>
                  <div className="input-wrap">
                    <User size={17} className="input-icon" />
                    <input
                      id="auth-name"
                      type="text"
                      className="form-input with-icon"
                      placeholder="Enter your name"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      autoComplete="name"
                    />
                  </div>
                </div>

                <div className="grid-2" style={{ gap: 12 }}>
                  <div className="form-group">
                    <label className="form-label" htmlFor="auth-age">Age</label>
                    <div className="input-wrap">
                      <Calendar size={17} className="input-icon" />
                      <input
                        id="auth-age"
                        type="number"
                        min="12"
                        max="80"
                        className="form-input with-icon"
                        value={age}
                        onChange={(e) => setAge(e.target.value)}
                      />
                    </div>
                  </div>

                  <div className="form-group">
                    <label className="form-label" htmlFor="auth-role">Account Type</label>
                    <select
                      id="auth-role"
                      className="form-select"
                      value={role}
                      onChange={(e) => setRole(e.target.value)}
                    >
                      <option value="patient">Patient</option>
                      <option value="doctor">Doctor</option>
                    </select>
                  </div>
                </div>
              </>
            )}

            <div className="form-group">
              <label className="form-label" htmlFor="auth-email">Email Address</label>
              <div className="input-wrap">
                <Mail size={17} className="input-icon" />
                <input
                  id="auth-email"
                  type="email"
                  className="form-input with-icon"
                  placeholder="you@gmail.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  autoComplete="email"
                />
              </div>
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="auth-password">Password</label>
              <div className="input-wrap">
                <Lock size={17} className="input-icon" />
                <input
                  id="auth-password"
                  type={showPassword ? 'text' : 'password'}
                  className="form-input with-icon with-right-icon"
                  placeholder={mode === 'register' ? 'Create a strong password' : 'Enter your password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  autoComplete={mode === 'register' ? 'new-password' : 'current-password'}
                />
                <button
                  type="button"
                  className="password-toggle-btn"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  onClick={() => setShowPassword((prev) => !prev)}
                >
                  {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                </button>
              </div>

              {mode === 'register' && password.length > 0 && (
                <div className="strength-meter-wrap">
                  <div className="strength-bar-track">
                    <div
                      className="strength-bar-fill"
                      style={{
                        width: `${(strength.score / 5) * 100}%`,
                        backgroundColor: strength.color,
                      }}
                    />
                  </div>
                  <div className="strength-meta">
                    <span style={{ color: strength.color, fontWeight: 700 }}>{strength.label}</span>
                    <div className="strength-checks">
                      <span className={strength.checks.length ? 'met' : ''}>8+ chars</span>
                      <span className={strength.checks.upper ? 'met' : ''}>A-Z</span>
                      <span className={strength.checks.lower ? 'met' : ''}>a-z</span>
                      <span className={strength.checks.number ? 'met' : ''}>0-9</span>
                      <span className={strength.checks.symbol ? 'met' : ''}>!@#</span>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {mode === 'register' && (
              <div className="form-group">
                <label className="form-label" htmlFor="auth-confirm-password">Confirm Password</label>
                <div className="input-wrap">
                  <Lock size={17} className="input-icon" />
                  <input
                    id="auth-confirm-password"
                    type={showPassword ? 'text' : 'password'}
                    className="form-input with-icon"
                    placeholder="Re-enter your password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    autoComplete="new-password"
                  />
                </div>
              </div>
            )}

            {lockoutSeconds > 0 && (
              <div className="auth-lockout-alert">
                <AlertTriangle size={16} />
                <span>Login temporarily locked for security ({lockoutSeconds}s remaining)</span>
              </div>
            )}

            {error && (
              <p style={{ color: '#d6336c', fontSize: '0.84rem', fontWeight: 600, marginBottom: 12 }}>
                {error}
              </p>
            )}

            <button
              type="submit"
              className="btn-primary"
              style={{ width: '100%', padding: '12px 20px' }}
              disabled={submitting || lockoutSeconds > 0}
            >
              {submitting ? 'Verifying...' : mode === 'login' ? 'Secure Login' : 'Create Secure Account'}
            </button>
          </form>

          <p style={{ textAlign: 'center', fontSize: '0.86rem', color: 'var(--text-secondary)', marginTop: 14 }}>
            {mode === 'login' ? (
              <>
                Don&apos;t have an account?{' '}
                <button
                  type="button"
                  className="btn-ghost"
                  style={{ padding: '2px 4px', fontSize: '0.86rem' }}
                  onClick={() => {
                    setMode('register');
                    setError('');
                  }}
                >
                  Sign Up
                </button>
              </>
            ) : (
              <>
                Already have an account?{' '}
                <button
                  type="button"
                  className="btn-ghost"
                  style={{ padding: '2px 4px', fontSize: '0.86rem' }}
                  onClick={() => {
                    setMode('login');
                    setError('');
                  }}
                >
                  Login
                </button>
              </>
            )}
          </p>

          <div className="demo-switcher">
            <span className="demo-switcher-label">Quick Demo Access</span>
            <div className="demo-btn-row">
              <button
                type="button"
                className="btn-secondary"
                style={{ padding: '7px 13px', fontSize: '0.82rem' }}
                onClick={() => quickDemoLogin('patient')}
              >
                <HeartHandshake size={15} /> Patient (Sinchana)
              </button>
              <button
                type="button"
                className="btn-secondary"
                style={{ padding: '7px 13px', fontSize: '0.82rem' }}
                onClick={() => quickDemoLogin('doctor')}
              >
                <Stethoscope size={15} /> Doctor (Dr. Mehta)
              </button>
            </div>
          </div>

          <div className="auth-security-footer">
            <ShieldCheck size={14} />
            <span>
              SHA-256 Salted Credentials •{' '}
              {GOOGLE_CLIENT_ID ? 'Google OAuth 2.0 Connected' : 'Google OAuth 2.0 Ready'}
            </span>
          </div>
        </div>
      </div>

      {/* Gmail Verification Modal (Fallback when VITE_GOOGLE_CLIENT_ID is not set) */}
      {gmailModalOpen && (
        <div className="modal-backdrop" role="dialog" aria-modal="true" aria-label="Sign in with Gmail">
          <div className="modal-card" style={{ maxWidth: 460 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <GoogleGIcon size={22} />
                <h3 style={{ fontSize: '1.15rem', fontWeight: 700, color: 'var(--text-primary)' }}>
                  Sign in with Gmail
                </h3>
              </div>
              <button
                type="button"
                className="btn-ghost"
                aria-label="Close modal"
                onClick={() => setGmailModalOpen(false)}
              >
                <X size={19} />
              </button>
            </div>

            <div
              style={{
                background: '#f5effd',
                border: '1px solid var(--border-strong)',
                borderRadius: 12,
                padding: '10px 12px',
                fontSize: '0.8rem',
                color: 'var(--purple-deep)',
                marginBottom: 16,
              }}
            >
              <strong>Preview Gmail Verification:</strong> Add <code>VITE_GOOGLE_CLIENT_ID</code> in Vercel
              Environment Variables to launch Google&apos;s live OAuth 2.0 popup directly.
            </div>

            {gmailStep === 'email' ? (
              <form onSubmit={handleGmailSendOtp}>
                <div className="form-group">
                  <label className="form-label" htmlFor="gmail-input">Gmail Address</label>
                  <div className="input-wrap">
                    <Mail size={17} className="input-icon" />
                    <input
                      id="gmail-input"
                      type="email"
                      className="form-input with-icon"
                      placeholder="yourname@gmail.com"
                      value={gmailAddress}
                      onChange={(e) => setGmailAddress(e.target.value)}
                      required
                    />
                  </div>
                </div>

                <div className="grid-2" style={{ gap: 12 }}>
                  <div className="form-group">
                    <label className="form-label" htmlFor="gmail-name">Display Name (Optional)</label>
                    <input
                      id="gmail-name"
                      type="text"
                      className="form-input"
                      placeholder="e.g. Sinchana"
                      value={gmailName}
                      onChange={(e) => setGmailName(e.target.value)}
                    />
                  </div>

                  <div className="form-group">
                    <label className="form-label" htmlFor="gmail-role">Portal</label>
                    <select
                      id="gmail-role"
                      className="form-select"
                      value={gmailRole}
                      onChange={(e) => setGmailRole(e.target.value)}
                    >
                      <option value="patient">Patient</option>
                      <option value="doctor">Doctor</option>
                    </select>
                  </div>
                </div>

                {gmailError && (
                  <p style={{ color: '#d6336c', fontSize: '0.84rem', fontWeight: 600, marginBottom: 12 }}>
                    {gmailError}
                  </p>
                )}

                <button type="submit" className="btn-primary" style={{ width: '100%' }}>
                  Send Verification Code
                </button>
              </form>
            ) : (
              <form onSubmit={handleGmailVerifyOtp}>
                <p style={{ fontSize: '0.88rem', color: 'var(--text-secondary)', marginBottom: 10 }}>
                  Enter the 6-digit verification code for <strong>{gmailAddress}</strong>:
                </p>
                <div
                  style={{
                    background: '#eefaf3',
                    border: '1px solid #c6eed8',
                    borderRadius: 12,
                    padding: '10px 14px',
                    marginBottom: 14,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    fontSize: '0.86rem',
                    color: '#166534',
                  }}
                >
                  <span>Preview OTP Code:</span>
                  <strong style={{ fontSize: '1.1rem', letterSpacing: '0.14em' }}>{generatedOtp}</strong>
                </div>

                <div className="form-group">
                  <label className="form-label" htmlFor="gmail-otp">6-Digit Code</label>
                  <input
                    id="gmail-otp"
                    type="text"
                    inputMode="numeric"
                    maxLength={6}
                    className="form-input"
                    placeholder="Enter 6-digit code"
                    value={gmailOtpInput}
                    onChange={(e) => setGmailOtpInput(e.target.value)}
                    required
                  />
                </div>

                {gmailError && (
                  <p style={{ color: '#d6336c', fontSize: '0.84rem', fontWeight: 600, marginBottom: 12 }}>
                    {gmailError}
                  </p>
                )}

                <div style={{ display: 'flex', gap: 10 }}>
                  <button
                    type="button"
                    className="btn-secondary"
                    onClick={() => {
                      setGmailStep('email');
                      setGmailError('');
                    }}
                  >
                    Back
                  </button>
                  <button type="submit" className="btn-primary" style={{ flex: 1 }}>
                    <Check size={16} /> Verify &amp; Login
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
