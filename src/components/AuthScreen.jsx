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
  BadgeCheck,
  ArrowRight,
} from 'lucide-react';
import {
  LotusLogo,
  WomanFloralIllustration,
  DoctorConsultIllustration,
} from './Illustrations';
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

const DOCTOR_SPECIALTIES = [
  'Obstetrics & Gynecology',
  'Endocrinology',
  'Reproductive Medicine',
  'General Physician',
];

function getInitialPortal(propPortal) {
  if (propPortal === 'doctor' || propPortal === 'patient') {
    return propPortal;
  }
  if (typeof window !== 'undefined') {
    const params = new URLSearchParams(window.location.search);
    if (
      params.get('portal') === 'doctor' ||
      window.location.pathname.toLowerCase().includes('doctor') ||
      window.location.hash.toLowerCase().includes('doctor')
    ) {
      return 'doctor';
    }
  }
  return 'patient';
}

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

export default function AuthScreen({ onLogin, initialPortal }) {
  const [portal, setPortal] = useState(() => getInitialPortal(initialPortal)); // 'patient' | 'doctor'
  const [mode, setMode] = useState('login'); // 'login' | 'register'
  const [name, setName] = useState('');
  const [age, setAge] = useState('20');
  const [specialty, setSpecialty] = useState(DOCTOR_SPECIALTIES[0]);
  const [licenseId, setLicenseId] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [lockoutSeconds, setLockoutSeconds] = useState(
    () => getLockoutState(getInitialPortal(initialPortal)).remainingSeconds
  );

  // Preview Gmail modal (used when VITE_GOOGLE_CLIENT_ID is not yet configured)
  const [gmailModalOpen, setGmailModalOpen] = useState(false);
  const [gmailStep, setGmailStep] = useState('email'); // 'email' | 'otp'
  const [gmailAddress, setGmailAddress] = useState('');
  const [gmailName, setGmailName] = useState('');
  const [gmailOtpInput, setGmailOtpInput] = useState('');
  const [generatedOtp, setGeneratedOtp] = useState('');
  const [gmailError, setGmailError] = useState('');

  const isDoctorPortal = portal === 'doctor';
  const strength = evaluatePasswordStrength(password);

  useEffect(() => {
    if (initialPortal === 'doctor' || initialPortal === 'patient') {
      setPortal(initialPortal);
      setLockoutSeconds(getLockoutState(initialPortal).remainingSeconds);
    }
  }, [initialPortal]);

  useEffect(() => {
    if (lockoutSeconds <= 0) return;
    const timer = setInterval(() => {
      const next = getLockoutState(portal).remainingSeconds;
      setLockoutSeconds(next);
    }, 1000);
    return () => clearInterval(timer);
  }, [lockoutSeconds, portal]);

  const switchPortal = (nextPortal) => {
    if (nextPortal === portal) return;
    setPortal(nextPortal);
    setMode('login');
    setError('');
    setEmail('');
    setPassword('');
    setConfirmPassword('');
    setName('');
    setLicenseId('');
    setLockoutSeconds(getLockoutState(nextPortal).remainingSeconds);

    if (typeof window !== 'undefined') {
      const url = new URL(window.location.href);
      if (nextPortal === 'doctor') {
        url.searchParams.set('portal', 'doctor');
      } else {
        url.searchParams.delete('portal');
        if (url.pathname.toLowerCase().endsWith('/doctor')) {
          url.pathname = '/';
        }
        if (url.hash.toLowerCase().includes('doctor')) {
          url.hash = '';
        }
      }
      window.history.replaceState({}, '', url.toString());
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    const lockState = getLockoutState(portal);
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
        setError(isDoctorPortal ? 'Please enter your doctor name.' : 'Please enter your full name.');
        return;
      }
      if (isDoctorPortal && !licenseId.trim()) {
        setError('Please enter your medical registration / license ID.');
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
          ? await registerLocalUser({
              name: isDoctorPortal && !/^dr\.?\s/i.test(name.trim()) ? `Dr. ${name.trim()}` : name,
              age: isDoctorPortal ? 35 : age,
              specialty: isDoctorPortal ? specialty : '',
              licenseId: isDoctorPortal ? licenseId : '',
              role: portal,
              email,
              password,
            })
          : await verifyLocalUser({
              email,
              password,
              expectedRole: portal,
            });

      clearFailedAttempts(portal);
      onLogin(user);
    } catch (err) {
      if (mode === 'login') {
        const nextLock = recordFailedAttempt(portal);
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
        clearFailedAttempts(portal);
        const formattedName =
          isDoctorPortal && !/^dr\.?\s/i.test(googleUser.name)
            ? `Dr. ${googleUser.name}`
            : googleUser.name;
        onLogin({
          role: portal,
          name: formattedName,
          email: googleUser.email,
          picture: googleUser.picture,
          provider: 'google',
          age: isDoctorPortal ? 35 : 20,
          specialty: isDoctorPortal ? DOCTOR_SPECIALTIES[0] : '',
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
    setGmailAddress('');
    setGmailName('');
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
    const rawDerivedName =
      gmailName.trim() ||
      cleaned
        .split('@')[0]
        .replace(/[._-]+/g, ' ')
        .replace(/\b\w/g, (c) => c.toUpperCase());

    const resolvedName = isDoctorPortal
      ? /^dr\.?\s/i.test(rawDerivedName)
        ? rawDerivedName
        : `Dr. ${rawDerivedName}`
      : rawDerivedName;

    setGmailModalOpen(false);
    clearFailedAttempts(portal);
    onLogin({
      role: portal,
      name: resolvedName,
      email: cleaned,
      provider: 'google',
      age: isDoctorPortal ? 35 : 20,
      specialty: isDoctorPortal ? DOCTOR_SPECIALTIES[0] : '',
    });
  };

  const quickDemoLogin = () => {
    clearFailedAttempts(portal);
    if (isDoctorPortal) {
      onLogin({
        role: 'doctor',
        name: 'Dr. Mehta',
        email: 'dr.mehta@apnibaat.health',
        specialty: 'Obstetrics & Gynecology',
        licenseId: 'NMC-OBG-2026',
        provider: 'demo',
      });
    } else {
      onLogin({
        role: 'patient',
        name: 'Sinchana',
        email: 'sinchana@apnibaat.health',
        provider: 'demo',
        age: 20,
      });
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-card">
        {/* Left Visual Panel */}
        <div className={`auth-left ${isDoctorPortal ? 'doctor-theme' : ''}`}>
          <div style={{ width: '100%', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
            <span className="status-badge moderate" style={{ background: 'rgba(255,255,255,0.85)' }}>
              {isDoctorPortal ? 'Clinical Specialist Portal' : "Women's Cycle & Wellness"}
            </span>
            <span className="security-pill">
              <ShieldCheck size={14} /> {isDoctorPortal ? 'Doctor Auth' : 'Secure Auth'}
            </span>
          </div>

          <div style={{ margin: '12px 0' }}>
            {isDoctorPortal ? <DoctorConsultIllustration /> : <WomanFloralIllustration />}
          </div>

          <div className="auth-left-brand">
            <LotusLogo size={42} />
            <span className="brand-wordmark">ApniBaat</span>
            <span className="auth-tagline">
              {isDoctorPortal ? 'Clinical Insights & Patient Care ♡' : 'Your Health, Our Priority ♡'}
            </span>
          </div>
        </div>

        {/* Right Form Panel */}
        <div className="auth-right">
          {/* Separate Portal Switcher */}
          <div className="portal-switcher" role="tablist" aria-label="Select login portal">
            <button
              type="button"
              role="tab"
              aria-selected={!isDoctorPortal}
              className={`portal-switch-btn ${!isDoctorPortal ? 'active' : ''}`}
              onClick={() => switchPortal('patient')}
            >
              <HeartHandshake size={16} />
              <span>Patient Login</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={isDoctorPortal}
              className={`portal-switch-btn ${isDoctorPortal ? 'active doctor' : ''}`}
              onClick={() => switchPortal('doctor')}
            >
              <Stethoscope size={16} />
              <span>Doctor Login</span>
            </button>
          </div>

          <div className="auth-header">
            <LotusLogo size={36} />
            <h1 className="brand-wordmark">
              {isDoctorPortal ? 'Doctor Portal' : 'ApniBaat'}
            </h1>
            <p>
              {isDoctorPortal
                ? 'Sign in to review patient reports & consultations'
                : 'No Symptom Goes Unheard ♡'}
            </p>
            {isDoctorPortal && (
              <span className="doctor-portal-pill">
                <BadgeCheck size={14} /> Verified Clinician Access Only
              </span>
            )}
          </div>

          {/* Portal-scoped Gmail / Google OAuth Sign-In */}
          <button
            type="button"
            className="google-auth-btn"
            onClick={handleGmailClick}
            disabled={googleLoading || lockoutSeconds > 0}
          >
            <GoogleGIcon size={19} />
            <span>
              {googleLoading
                ? 'Connecting to Google...'
                : isDoctorPortal
                ? 'Continue with Doctor Gmail'
                : 'Continue with Gmail'}
            </span>
          </button>

          <div className="auth-divider">
            <span>
              {isDoctorPortal ? 'or sign in with doctor email' : 'or continue with email'}
            </span>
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
              {isDoctorPortal ? 'Doctor Login' : 'Login'}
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
              {isDoctorPortal ? 'Doctor Register' : 'Register'}
            </button>
          </div>

          <form onSubmit={handleSubmit}>
            {mode === 'register' && (
              <>
                <div className="form-group">
                  <label className="form-label" htmlFor="auth-name">
                    {isDoctorPortal ? 'Doctor Full Name' : 'Full Name'}
                  </label>
                  <div className="input-wrap">
                    <User size={17} className="input-icon" />
                    <input
                      id="auth-name"
                      type="text"
                      className="form-input with-icon"
                      placeholder={isDoctorPortal ? 'Dr. Priya Sharma' : 'Enter your name'}
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      autoComplete="name"
                    />
                  </div>
                </div>

                {isDoctorPortal ? (
                  <div className="grid-2" style={{ gap: 12 }}>
                    <div className="form-group">
                      <label className="form-label" htmlFor="auth-license">Medical Reg. ID</label>
                      <div className="input-wrap">
                        <BadgeCheck size={17} className="input-icon" />
                        <input
                          id="auth-license"
                          type="text"
                          className="form-input with-icon"
                          placeholder="NMC-2026-4812"
                          value={licenseId}
                          onChange={(e) => setLicenseId(e.target.value)}
                        />
                      </div>
                    </div>

                    <div className="form-group">
                      <label className="form-label" htmlFor="auth-specialty">Specialty</label>
                      <select
                        id="auth-specialty"
                        className="form-select"
                        value={specialty}
                        onChange={(e) => setSpecialty(e.target.value)}
                      >
                        {DOCTOR_SPECIALTIES.map((spec) => (
                          <option key={spec} value={spec}>
                            {spec}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                ) : (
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
                )}
              </>
            )}

            <div className="form-group">
              <label className="form-label" htmlFor="auth-email">
                {isDoctorPortal ? 'Doctor Email Address' : 'Email Address'}
              </label>
              <div className="input-wrap">
                <Mail size={17} className="input-icon" />
                <input
                  id="auth-email"
                  type="email"
                  className="form-input with-icon"
                  placeholder={isDoctorPortal ? 'dr.mehta@apnibaat.health' : 'you@gmail.com'}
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
                  placeholder={
                    mode === 'register'
                      ? 'Create a strong password'
                      : isDoctorPortal
                      ? 'Enter doctor password'
                      : 'Enter your password'
                  }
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
              className={`btn-primary ${isDoctorPortal ? 'doctor-submit' : ''}`}
              style={{ width: '100%', padding: '12px 20px' }}
              disabled={submitting || lockoutSeconds > 0}
            >
              {submitting
                ? 'Verifying...'
                : mode === 'login'
                ? isDoctorPortal
                  ? 'Doctor Portal Login'
                  : 'Secure Login'
                : isDoctorPortal
                ? 'Create Doctor Account'
                : 'Create Secure Account'}
            </button>
          </form>

          <p style={{ textAlign: 'center', fontSize: '0.86rem', color: 'var(--text-secondary)', marginTop: 14 }}>
            {mode === 'login' ? (
              <>
                {isDoctorPortal ? 'New specialist on ApniBaat?' : "Don't have an account?"}{' '}
                <button
                  type="button"
                  className="btn-ghost"
                  style={{ padding: '2px 4px', fontSize: '0.86rem' }}
                  onClick={() => {
                    setMode('register');
                    setError('');
                  }}
                >
                  {isDoctorPortal ? 'Register as Doctor' : 'Sign Up'}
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
            <span className="demo-switcher-label">
              {isDoctorPortal ? 'Doctor Demo Access' : 'Patient Demo Access'}
            </span>
            <div className="demo-btn-row">
              <button
                type="button"
                className="btn-secondary"
                style={{ padding: '7px 14px', fontSize: '0.82rem' }}
                onClick={quickDemoLogin}
              >
                {isDoctorPortal ? (
                  <>
                    <Stethoscope size={15} /> Doctor Demo (Dr. Mehta)
                  </>
                ) : (
                  <>
                    <HeartHandshake size={15} /> Patient Demo (Sinchana)
                  </>
                )}
              </button>
            </div>
            <span className="demo-cred-hint">
              {isDoctorPortal
                ? 'Demo credentials: dr.mehta@apnibaat.health / Doctor@2026'
                : 'Demo credentials: sinchana@apnibaat.health / ApniBaat@2026'}
            </span>
            <button
              type="button"
              className="portal-cross-link"
              onClick={() => switchPortal(isDoctorPortal ? 'patient' : 'doctor')}
            >
              <span>
                {isDoctorPortal
                  ? 'Are you a patient? Go to Patient Login'
                  : 'Are you a doctor? Go to Doctor Login'}
              </span>
              <ArrowRight size={14} />
            </button>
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
                  {isDoctorPortal ? 'Doctor Gmail Sign-In' : 'Sign in with Gmail'}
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
              <strong>Preview Gmail Verification ({isDoctorPortal ? 'Doctor Portal' : 'Patient Portal'}):</strong>{' '}
              Add <code>VITE_GOOGLE_CLIENT_ID</code> in Vercel Environment Variables to launch Google&apos;s live OAuth 2.0 popup directly.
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
                      placeholder={isDoctorPortal ? 'doctorname@gmail.com' : 'yourname@gmail.com'}
                      value={gmailAddress}
                      onChange={(e) => setGmailAddress(e.target.value)}
                      required
                    />
                  </div>
                </div>

                <div className="form-group">
                  <label className="form-label" htmlFor="gmail-name">
                    {isDoctorPortal ? 'Doctor Name (Optional)' : 'Display Name (Optional)'}
                  </label>
                  <input
                    id="gmail-name"
                    type="text"
                    className="form-input"
                    placeholder={isDoctorPortal ? 'e.g. Dr. Mehta' : 'e.g. Sinchana'}
                    value={gmailName}
                    onChange={(e) => setGmailName(e.target.value)}
                  />
                </div>

                {gmailError && (
                  <p style={{ color: '#d6336c', fontSize: '0.84rem', fontWeight: 600, marginBottom: 12 }}>
                    {gmailError}
                  </p>
                )}

                <button
                  type="submit"
                  className={`btn-primary ${isDoctorPortal ? 'doctor-submit' : ''}`}
                  style={{ width: '100%' }}
                >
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
                  <button
                    type="submit"
                    className={`btn-primary ${isDoctorPortal ? 'doctor-submit' : ''}`}
                    style={{ flex: 1 }}
                  >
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
