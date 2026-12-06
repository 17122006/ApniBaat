import React, { useState } from 'react';
import { Mail, Lock, User, Calendar, Stethoscope, HeartHandshake } from 'lucide-react';
import { LotusLogo, WomanFloralIllustration } from './Illustrations';

export default function AuthScreen({ onLogin }) {
  const [mode, setMode] = useState('login'); // 'login' | 'register'
  const [role, setRole] = useState('patient'); // 'patient' | 'doctor'
  const [name, setName] = useState('');
  const [age, setAge] = useState('20');
  const [email, setEmail] = useState('sinchana@apnibaat.health');
  const [password, setPassword] = useState('••••••••');
  const [error, setError] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!email.trim() || !password.trim()) {
      setError('Please enter both email address and password.');
      return;
    }
    if (mode === 'register' && !name.trim()) {
      setError('Please enter your name to create an account.');
      return;
    }
    setError('');
    onLogin({
      role,
      name: mode === 'register' ? name.trim() : role === 'doctor' ? 'Dr. Mehta' : 'Sinchana',
      email: email.trim(),
      age: Number(age) || 20,
    });
  };

  const quickDemoLogin = (targetRole) => {
    onLogin({
      role: targetRole,
      name: targetRole === 'doctor' ? 'Dr. Mehta' : 'Sinchana',
      email: targetRole === 'doctor' ? 'dr.mehta@apnibaat.health' : 'sinchana@apnibaat.health',
      age: 20,
    });
  };

  return (
    <div className="auth-page">
      <div className="auth-card">
        {/* Left Visual Panel */}
        <div className="auth-left">
          <div style={{ width: '100%', display: 'flex', justifyContent: 'flex-start' }}>
            <span className="status-badge moderate" style={{ background: 'rgba(255,255,255,0.75)' }}>
              Women&apos;s Cycle &amp; Wellness Companion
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
            <LotusLogo size={40} />
            <h1 className="brand-wordmark">ApniBaat</h1>
            <p>No Symptom Goes Unheard ♡</p>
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
                  placeholder="Email Address"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="auth-password">Password</label>
              <div className="input-wrap">
                <Lock size={17} className="input-icon" />
                <input
                  id="auth-password"
                  type="password"
                  className="form-input with-icon"
                  placeholder="Password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
              </div>
            </div>

            {error && (
              <p style={{ color: '#d6336c', fontSize: '0.84rem', fontWeight: 600, marginBottom: 12 }}>
                {error}
              </p>
            )}

            <button type="submit" className="btn-primary" style={{ width: '100%', padding: '12px 20px' }}>
              {mode === 'login' ? 'Login' : 'Create Account'}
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
                  onClick={() => setMode('register')}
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
                  onClick={() => setMode('login')}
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
        </div>
      </div>
    </div>
  );
}
