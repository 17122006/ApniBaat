const USERS_STORAGE_KEY = 'apnibaat_users_v1';
const SESSION_STORAGE_KEY = 'apnibaat_session_v1';
const LOCKOUT_STORAGE_KEY = 'apnibaat_auth_lockout_v1';

function getLockoutKey(portal = 'default') {
  return `${LOCKOUT_STORAGE_KEY}_${portal}`;
}

const SESSION_DURATION_MS = 2 * 60 * 60 * 1000; // 2 hours
const MAX_FAILED_ATTEMPTS = 5;
const LOCKOUT_DURATION_MS = 30 * 1000; // 30 seconds

export function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(String(email).trim());
}

export function isGmailAddress(email) {
  const lower = String(email).trim().toLowerCase();
  return lower.endsWith('@gmail.com') || lower.endsWith('@googlemail.com');
}

export function evaluatePasswordStrength(password) {
  const value = String(password || '');
  const checks = {
    length: value.length >= 8,
    upper: /[A-Z]/.test(value),
    lower: /[a-z]/.test(value),
    number: /[0-9]/.test(value),
    symbol: /[^A-Za-z0-9]/.test(value),
  };

  const passed = Object.values(checks).filter(Boolean).length;
  let label = 'Too Weak';
  let color = '#e11d48';

  if (passed === 5 && value.length >= 10) {
    label = 'Strong';
    color = '#16a34a';
  } else if (passed >= 4) {
    label = 'Good';
    color = '#22c55e';
  } else if (passed >= 3) {
    label = 'Fair';
    color = '#d97706';
  } else if (value.length > 0) {
    label = 'Weak';
    color = '#ef4444';
  }

  return { score: passed, label, color, checks, isAcceptable: passed >= 4 };
}

export function generateSalt() {
  if (typeof window !== 'undefined' && window.crypto?.getRandomValues) {
    const bytes = new Uint8Array(16);
    window.crypto.getRandomValues(bytes);
    return Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
  }
  return Math.random().toString(36).slice(2) + Date.now().toString(36);
}

export async function hashPassword(password, salt) {
  const payload = `${salt}:${password}`;
  if (typeof window !== 'undefined' && window.crypto?.subtle) {
    const encoded = new TextEncoder().encode(payload);
    const digest = await window.crypto.subtle.digest('SHA-256', encoded);
    return Array.from(new Uint8Array(digest), (b) => b.toString(16).padStart(2, '0')).join('');
  }
  // Fallback deterministic hash if SubtleCrypto is unavailable in non-secure context
  let hash = 2166136261;
  for (let i = 0; i < payload.length; i++) {
    hash ^= payload.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return (hash >>> 0).toString(16);
}

async function ensureSeededUsers() {
  try {
    const raw = localStorage.getItem(USERS_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    }
  } catch {
    // Re-seed if corrupted
  }

  const patientSalt = 'apnibaat_seed_p1';
  const doctorSalt = 'apnibaat_seed_d1';
  const seeded = [
    {
      email: 'sinchana@apnibaat.health',
      name: 'Sinchana',
      age: 20,
      role: 'patient',
      provider: 'password',
      salt: patientSalt,
      passwordHash: await hashPassword('ApniBaat@2026', patientSalt),
    },
    {
      email: 'dr.mehta@apnibaat.health',
      name: 'Dr. Mehta',
      age: 36,
      specialty: 'Obstetrics & Gynecology',
      licenseId: 'NMC-OBG-2026',
      role: 'doctor',
      provider: 'password',
      salt: doctorSalt,
      passwordHash: await hashPassword('Doctor@2026', doctorSalt),
    },
  ];

  localStorage.setItem(USERS_STORAGE_KEY, JSON.stringify(seeded));
  return seeded;
}

export async function registerLocalUser({
  name,
  age,
  specialty = '',
  licenseId = '',
  role,
  email,
  password,
}) {
  const normalizedEmail = email.trim().toLowerCase();
  const users = await ensureSeededUsers();
  const existing = users.find((u) => u.email === normalizedEmail);
  if (existing) {
    throw new Error('An account with this email already exists. Please login instead.');
  }

  const salt = generateSalt();
  const passwordHash = await hashPassword(password, salt);
  const newUser = {
    email: normalizedEmail,
    name: name.trim(),
    age: Number(age) || (role === 'doctor' ? 35 : 20),
    specialty: role === 'doctor' ? specialty.trim() || 'Obstetrics & Gynecology' : '',
    licenseId: role === 'doctor' ? licenseId.trim() : '',
    role,
    provider: 'password',
    salt,
    passwordHash,
  };

  localStorage.setItem(USERS_STORAGE_KEY, JSON.stringify([...users, newUser]));
  return {
    name: newUser.name,
    email: newUser.email,
    age: newUser.age,
    specialty: newUser.specialty,
    licenseId: newUser.licenseId,
    role: newUser.role,
    provider: 'password',
  };
}

export async function verifyLocalUser({ email, password, expectedRole }) {
  const normalizedEmail = email.trim().toLowerCase();
  const users = await ensureSeededUsers();
  const found = users.find((u) => u.email === normalizedEmail);

  if (!found) {
    throw new Error('Invalid email or password.');
  }

  if (expectedRole && found.role !== expectedRole) {
    throw new Error(
      expectedRole === 'doctor'
        ? 'This email belongs to a Patient account. Please switch to Patient Login.'
        : 'This email belongs to a Doctor account. Please switch to Doctor Login.'
    );
  }

  if (found.provider === 'google' && !found.passwordHash) {
    throw new Error('This account uses Gmail Sign-In. Please click "Continue with Gmail".');
  }

  const candidateHash = await hashPassword(password, found.salt);
  if (candidateHash !== found.passwordHash) {
    throw new Error('Invalid email or password.');
  }

  return {
    name: found.name,
    email: found.email,
    age: found.age,
    specialty: found.specialty || '',
    licenseId: found.licenseId || '',
    role: found.role,
    provider: 'password',
  };
}

export function getLockoutState(portal = 'default') {
  try {
    const raw = localStorage.getItem(getLockoutKey(portal));
    if (!raw) return { attempts: 0, lockedUntil: 0, remainingSeconds: 0 };
    const data = JSON.parse(raw);
    const now = Date.now();
    if (data.lockedUntil && data.lockedUntil > now) {
      return {
        attempts: data.attempts || MAX_FAILED_ATTEMPTS,
        lockedUntil: data.lockedUntil,
        remainingSeconds: Math.ceil((data.lockedUntil - now) / 1000),
      };
    }
    if (data.lockedUntil && data.lockedUntil <= now) {
      localStorage.removeItem(getLockoutKey(portal));
      return { attempts: 0, lockedUntil: 0, remainingSeconds: 0 };
    }
    return { attempts: data.attempts || 0, lockedUntil: 0, remainingSeconds: 0 };
  } catch {
    return { attempts: 0, lockedUntil: 0, remainingSeconds: 0 };
  }
}

export function recordFailedAttempt(portal = 'default') {
  const current = getLockoutState(portal);
  const nextAttempts = current.attempts + 1;
  if (nextAttempts >= MAX_FAILED_ATTEMPTS) {
    const lockedUntil = Date.now() + LOCKOUT_DURATION_MS;
    localStorage.setItem(
      getLockoutKey(portal),
      JSON.stringify({ attempts: nextAttempts, lockedUntil })
    );
    return {
      attempts: nextAttempts,
      lockedUntil,
      remainingSeconds: Math.ceil(LOCKOUT_DURATION_MS / 1000),
    };
  }
  localStorage.setItem(
    getLockoutKey(portal),
    JSON.stringify({ attempts: nextAttempts, lockedUntil: 0 })
  );
  return { attempts: nextAttempts, lockedUntil: 0, remainingSeconds: 0 };
}

export function clearFailedAttempts(portal = 'default') {
  localStorage.removeItem(getLockoutKey(portal));
}

export function saveSession(user) {
  const sessionPayload = {
    user,
    expiresAt: Date.now() + SESSION_DURATION_MS,
  };
  sessionStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(sessionPayload));
}

export function loadSession() {
  try {
    const raw = sessionStorage.getItem(SESSION_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed?.expiresAt || parsed.expiresAt < Date.now()) {
      sessionStorage.removeItem(SESSION_STORAGE_KEY);
      return null;
    }
    return parsed.user || null;
  } catch {
    return null;
  }
}

export function clearSession() {
  sessionStorage.removeItem(SESSION_STORAGE_KEY);
}

let googleScriptPromise = null;

export function loadGoogleIdentityScript() {
  if (typeof window === 'undefined') return Promise.reject(new Error('No window context'));
  if (window.google?.accounts?.oauth2) return Promise.resolve(window.google);
  if (googleScriptPromise) return googleScriptPromise;

  googleScriptPromise = new Promise((resolve, reject) => {
    const existing = document.querySelector('script[src="https://accounts.google.com/gsi/client"]');
    if (existing) {
      existing.addEventListener('load', () => resolve(window.google));
      existing.addEventListener('error', () => reject(new Error('Failed to load Google Sign-In SDK')));
      return;
    }

    const script = document.createElement('script');
    script.src = 'https://accounts.google.com/gsi/client';
    script.async = true;
    script.defer = true;
    script.onload = () => {
      if (window.google?.accounts?.oauth2) resolve(window.google);
      else reject(new Error('Google Identity Services did not initialize.'));
    };
    script.onerror = () => reject(new Error('Unable to reach Google Sign-In services.'));
    document.head.appendChild(script);
  });

  return googleScriptPromise;
}

export async function signInWithGoogleOAuth(clientId) {
  const google = await loadGoogleIdentityScript();

  return new Promise((resolve, reject) => {
    const tokenClient = google.accounts.oauth2.initTokenClient({
      client_id: clientId,
      scope: 'openid email profile',
      prompt: 'select_account',
      callback: async (tokenResponse) => {
        if (tokenResponse?.error) {
          reject(new Error(tokenResponse.error_description || 'Google authentication was cancelled.'));
          return;
        }
        try {
          const res = await fetch('https://www.googleapis.com/oauth2/v3/userinfo', {
            headers: {
              Authorization: `Bearer ${tokenResponse.access_token}`,
            },
          });
          if (!res.ok) {
            throw new Error('Failed to fetch verified Gmail profile.');
          }
          const profile = await res.json();
          if (!profile.email || profile.email_verified === false) {
            throw new Error('Your Google account email is not verified.');
          }
          resolve({
            name: profile.name || profile.given_name || profile.email.split('@')[0],
            email: profile.email,
            picture: profile.picture || '',
            emailVerified: true,
            provider: 'google',
          });
        } catch (err) {
          reject(err);
        }
      },
    });

    tokenClient.requestAccessToken();
  });
}
