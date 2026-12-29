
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
  evaluatePasswordStrength,
  registerLocalUser,
  verifyLocalUser,
  getLockoutState,
  recordFailedAttempt,
  clearFailedAttempts,
  signInWithGoogleOAuth,
} from '../utils/authSecurity';

const GOOGLE_CLIENT_ID = import.meta.env.VITE_GOOGLE_CLIENT_ID || '';
console.log("Google Client ID:", GOOGLE_CLIENT_ID);

const DOCTOR_SPECIALTIES = [
  'Obstetrics & Gynecology',
  'Endocrinology',
  'Reproductive Medicine',
  'General Physician',
];

function getInitialPortal(propPortal) {
  if (propPortal === 'doctor' || propPortal === 'patient') return propPortal;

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
      <path fill="#4285F4" d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.44a5.5 5.5 0 0 1-2.39 3.61v3h3.86c2.26-2.08 3.58-5.15 3.58-8.85z" />
      <path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.15-4.07 1.15-3.13 0-5.78-2.11-6.73-4.96H1.28v3.09A12 12 0 0 0 12 24z" />
      <path fill="#FBBC05" d="M5.27 14.28A7.2 7.2 0 0 1 4.89 12c0-.79.14-1.56.38-2.28V6.63H1.28a12 12 0 0 0 0 10.74l3.99-3.09z" />
      <path fill="#EA4335" d="M12 4.76c1.76 0 3.34.61 4.58 1.8l3.43-3.43C17.95 1.19 15.24 0 12 0A12 12 0 0 0 1.28 6.63l3.99 3.09C6.22 6.87 8.87 4.76 12 4.76z" />
    </svg>
  );
}

export default function AuthScreen({ onLogin, initialPortal }) {
  const [portal, setPortal] = useState(() => getInitialPortal(initialPortal));
  const [mode, setMode] = useState('login');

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
      setLockoutSeconds(getLockoutState(portal).remainingSeconds);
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
      setError(`Please wait ${lockState.remainingSeconds} seconds before trying again.`);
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

      if (isDoctorPortal && !licenseId.trim()) {
        setError('Please enter your medical registration ID.');
        return;
      }

      if (!strength.isAcceptable) {
        setError('Please choose a stronger password.');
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
              name:
                isDoctorPortal && !/^dr\.?\s/i.test(name.trim())
                  ? `Dr. ${name.trim()}`
                  : name.trim(),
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
          setError(`Too many failed attempts. Try again in ${nextLock.remainingSeconds}s.`);
        } else {
          setError(`${err.message} (${5 - nextLock.attempts} attempts remaining)`);
        }
      } else {
        setError(err.message || 'Unable to create account.');
      }
    } finally {
      setSubmitting(false);
    }
  };

  // Google Sign-In for patients
  const handleGoogleLogin = async () => {
    setError('');

    if (!GOOGLE_CLIENT_ID) {
      setError('Google Sign-In is not configured. Please check your Client ID.');
      return;
    }

    // Google sign-in alone does not grant doctor access
    if (isDoctorPortal) {
      setError('Doctor accounts require verified clinician registration. Please use Doctor Login.');
      return;
    }

    setGoogleLoading(true);

    try {
      const googleUser = await signInWithGoogleOAuth(GOOGLE_CLIENT_ID);

      clearFailedAttempts('patient');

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
  };

  return (
    <div className="auth-page premium-auth-page">
      <style>{`
        .premium-auth-page {
          min-height: 100vh;
          padding: 28px 18px;
          background:
            radial-gradient(circle at 10% 10%, rgba(218,195,240,.35), transparent 30%),
            radial-gradient(circle at 90% 90%, rgba(245,211,224,.4), transparent 32%),
            #faf8fc;
        }

        .premium-auth-page .auth-card {
          width: min(1050px, 100%);
          border-radius: 26px;
          overflow: hidden;
          background: #fff;
          box-shadow: 0 24px 70px rgba(62,35,82,.13);
          border: 1px solid rgba(255,255,255,.8);
        }

        .premium-auth-page .auth-left {
          padding: 34px;
          background: linear-gradient(145deg,#f0e7fa 0%,#f9edf4 55%,#eee8fb 100%);
        }

        .premium-auth-page .auth-right {
          padding: 34px 42px;
          background: rgba(255,255,255,.97);
        }

        .premium-auth-page .auth-header {
          margin-bottom: 23px;
        }

        .premium-auth-page .auth-header h1 {
          color: #49315f;
          letter-spacing: -.7px;
        }

        .premium-auth-page .auth-header p {
          color: #8b8093;
          font-size: .9rem;
        }

        .premium-auth-page .portal-switcher {
          padding: 5px;
          background: #f6f2f9;
          border-radius: 14px;
          gap: 6px;
          margin-bottom: 27px;
        }

        .premium-auth-page .portal-switch-btn {
          border-radius: 10px;
          transition: all .2s ease;
        }

        .premium-auth-page .portal-switch-btn.active {
          background: white;
          color: #70469a;
          box-shadow: 0 3px 12px rgba(69,42,88,.09);
        }

        .premium-auth-page .form-group {
          margin-bottom: 16px;
        }

        .premium-auth-page .form-label {
          color: #51435d;
          font-weight: 650;
          font-size: .83rem;
          margin-bottom: 7px;
        }

        .premium-auth-page .form-input,
        .premium-auth-page .form-select {
          min-height: 46px;
          border-radius: 11px;
          border: 1px solid #e8e1ed;
          background: #fdfcfe;
          transition: border-color .2s, box-shadow .2s;
        }

        .premium-auth-page .form-input:focus,
        .premium-auth-page .form-select:focus {
          border-color: #a77bc4;
          box-shadow: 0 0 0 3px rgba(167,123,196,.13);
          outline: none;
        }

        .premium-auth-page .btn-primary {
          min-height: 47px;
          border-radius: 12px;
          background: linear-gradient(110deg,#8052a5,#a56ab4);
          box-shadow: 0 7px 18px rgba(128,82,165,.2);
          font-weight: 650;
          transition: transform .2s, box-shadow .2s;
        }

        .premium-auth-page .btn-primary:hover:not(:disabled) {
          transform: translateY(-1px);
          box-shadow: 0 10px 22px rgba(128,82,165,.26);
        }

        .premium-auth-page .google-auth-btn {
          min-height: 46px;
          border: 1px solid #e9e3ed;
          border-radius: 12px;
          background: white;
          color: #51435d;
          font-weight: 600;
          transition: background .2s, border-color .2s;
        }

        .premium-auth-page .google-auth-btn:hover:not(:disabled) {
          background: #faf8fc;
          border-color: #cdb8dc;
        }

        .premium-auth-page .auth-divider {
          color: #a39aa9;
          margin: 19px 0;
          font-size: .78rem;
        }

        .premium-auth-page .auth-tab {
          font-weight: 650;
        }

        .premium-auth-page .auth-tab.active {
          color: #754a96;
        }

        .premium-auth-page .security-pill {
          border-radius: 30px;
          padding: 7px 11px;
          background: rgba(255,255,255,.75);
          color: #654c76;
          font-size: .74rem;
          font-weight: 650;
        }

        .premium-auth-page .auth-tagline {
          color: #786582;
        }

        .premium-auth-page .auth-lockout-alert {
          border-radius: 10px;
        }

        @media(max-width: 760px) {
          .premium-auth-page {
            padding: 12px;
          }

          .premium-auth-page .auth-card {
            border-radius: 19px;
          }

          .premium-auth-page .auth-left {
            padding: 20px;
          }

          .premium-auth-page .auth-right {
            padding: 24px 19px;
          }
        }
      `}</style>

      <div className="auth-card">
        <div className={`auth-left ${isDoctorPortal ? 'doctor-theme' : ''}`}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
            <span className="status-badge moderate">
              {isDoctorPortal ? 'Clinical Specialist Portal' : "Women's Cycle & Wellness"}
            </span>

            <span className="security-pill">
              <ShieldCheck size={14} /> Secure Access
            </span>
          </div>

          <div style={{ margin: '18px 0' }}>
            {isDoctorPortal ? <DoctorConsultIllustration /> : <WomanFloralIllustration />}
          </div>

          <div className="auth-left-brand">
            <LotusLogo size={44} />
            <span className="brand-wordmark">ApniBaat</span>
            <span className="auth-tagline">
              {isDoctorPortal
                ? 'Clinical Insights & Patient Care'
                : 'Your Health, Our Priority'}
            </span>
          </div>
        </div>

        <div className="auth-right">
          <div className="portal-switcher" role="tablist" aria-label="Select login portal">
            <button
              type="button"
              role="tab"
              aria-selected={!isDoctorPortal}
              className={`portal-switch-btn ${!isDoctorPortal ? 'active' : ''}`}
              onClick={() => switchPortal('patient')}
            >
              <HeartHandshake size={16} />
              <span>Patient</span>
            </button>

            <button
              type="button"
              role="tab"
              aria-selected={isDoctorPortal}
              className={`portal-switch-btn ${isDoctorPortal ? 'active doctor' : ''}`}
              onClick={() => switchPortal('doctor')}
            >
              <Stethoscope size={16} />
              <span>Doctor</span>
            </button>
          </div>

          <div className="auth-header">
            <LotusLogo size={36} />
            <h1 className="brand-wordmark">
              {isDoctorPortal ? 'Doctor Portal' : 'Welcome to ApniBaat'}
            </h1>
            <p>
              {isDoctorPortal
                ? 'Access your clinical workspace'
                : 'A thoughtful space for your health journey'}
            </p>

            {isDoctorPortal && (
              <span className="doctor-portal-pill">
                <BadgeCheck size={14} /> Clinician Access
              </span>
            )}
          </div>

          <button
            type="button"
            className="google-auth-btn"
            onClick={handleGoogleLogin}
            disabled={googleLoading || lockoutSeconds > 0}
          >
            <GoogleGIcon size={19} />
            <span>
              {googleLoading ? 'Connecting...' : 'Continue with Google'}
            </span>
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
              Create Account
            </button>
          </div>

          <form onSubmit={handleSubmit}>
            {mode === 'register' && (
              <>
                <div className="form-group">
                  <label className="form-label" htmlFor="auth-name">
                    {isDoctorPortal ? 'Doctor Name' : 'Full Name'}
                  </label>

                  <div className="input-wrap">
                    <User size={17} className="input-icon" />
                    <input
                      id="auth-name"
                      type="text"
                      className="form-input with-icon"
                      placeholder="Enter your full name"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      autoComplete="name"
                      required
                    />
                  </div>
                </div>

                {isDoctorPortal ? (
                  <div className="grid-2" style={{ gap: 12 }}>
                    <div className="form-group">
                      <label className="form-label" htmlFor="auth-license">
                        Medical Registration ID
                      </label>

                      <div className="input-wrap">
                        <BadgeCheck size={17} className="input-icon" />
                        <input
                          id="auth-license"
                          type="text"
                          className="form-input with-icon"
                          placeholder="Registration ID"
                          value={licenseId}
                          onChange={(e) => setLicenseId(e.target.value)}
                          required
                        />
                      </div>
                    </div>

                    <div className="form-group">
                      <label className="form-label" htmlFor="auth-specialty">
                        Specialty
                      </label>

                      <select
                        id="auth-specialty"
                        className="form-select"
                        value={specialty}
                        onChange={(e) => setSpecialty(e.target.value)}
                      >
                        {DOCTOR_SPECIALTIES.map((spec) => (
                          <option key={spec} value={spec}>{spec}</option>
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
                        required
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
                  placeholder="Enter your email address"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  autoComplete="email"
                  required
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
                  placeholder={mode === 'register' ? 'Create a password' : 'Enter your password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  autoComplete={mode === 'register' ? 'new-password' : 'current-password'}
                  required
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
                    <span style={{ color: strength.color, fontWeight: 700 }}>
                      {strength.label}
                    </span>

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
                <label className="form-label" htmlFor="auth-confirm-password">
                  Confirm Password
                </label>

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
                    required
                  />
                </div>
              </div>
            )}

            {lockoutSeconds > 0 && (
              <div className="auth-lockout-alert">
                <ShieldCheck size={16} />
                <span>Temporarily locked. Try again in {lockoutSeconds}s.</span>
              </div>
            )}

            {error && (
              <p
                role="alert"
                style={{
                  color: '#c03965',
                  fontSize: '.84rem',
                  fontWeight: 600,
                  marginBottom: 12,
                }}
              >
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
                ? 'Please wait...'
                : mode === 'login'
                  ? 'Sign In'
                  : 'Create Account'}
              {!submitting && <ArrowRight size={17} style={{ marginLeft: 7 }} />}
            </button>
          </form>

          <p
            style={{
              textAlign: 'center',
              fontSize: '.86rem',
              color: 'var(--text-secondary)',
              marginTop: 19,
            }}
          >
            {mode === 'login' ? (
              <>
                Don't have an account?{' '}
                <button
                  type="button"
                  className="btn-ghost"
                  style={{ padding: '2px 4px', fontSize: '.86rem' }}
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
                  style={{ padding: '2px 4px', fontSize: '.86rem' }}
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
        </div>
      </div>
    </div>
  );
}
