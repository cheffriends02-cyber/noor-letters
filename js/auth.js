// Grown-up Google sign-in. Optional: children can use the app without an account.
// Android: local Capacitor plugin "GoogleSignIn" (Credential Manager).
// Browser: Google Identity Services, only when a client ID is configured.
import { GOOGLE_WEB_CLIENT_ID } from './config.js';

const KEY = 'qk-user';
const USER_EVENT = 'qk-user-changed';

export function getUser() {
  try {
    const u = JSON.parse(localStorage.getItem(KEY) || 'null');
    return u && u.email ? u : null;
  } catch {
    return null;
  }
}

export function getDisplayName(user) {
  if (!user) return '';
  return user.name || user.email.split('@')[0];
}

export function signOut() {
  localStorage.removeItem(KEY);
  window.dispatchEvent(new CustomEvent(USER_EVENT));
}

export function onUserChange(fn) {
  window.addEventListener(USER_EVENT, fn);
  return () => window.removeEventListener(USER_EVENT, fn);
}

export function isConfigured() {
  return Boolean(GOOGLE_WEB_CLIENT_ID);
}

function save(jwtPayload) {
  const user = {
    sub: jwtPayload.sub,
    email: jwtPayload.email,
    name: jwtPayload.name || '',
    picture: jwtPayload.picture || '',
    role: 'Parent',
    signedInAt: Date.now(),
  };
  localStorage.setItem(KEY, JSON.stringify(user));
  window.dispatchEvent(new CustomEvent(USER_EVENT));
  return user;
}

function decodeJwt(token) {
  const part = token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/');
  const bin = atob(part + '='.repeat((4 - (part.length % 4)) % 4));
  const bytes = Uint8Array.from(bin, (c) => c.charCodeAt(0));
  return JSON.parse(new TextDecoder().decode(bytes));
}

export function signInError(err) {
  const code = err?.code || '';
  const msg = String(err?.message || '');
  if (code === 'setup' || /missing_client_id|not configured/i.test(msg)) {
    return 'Google sign-in is not set up yet.';
  }
  if (/cancel|canceled|cancelled|interrupted/i.test(code) || /cancel/i.test(msg)) {
    return 'Sign-in cancelled.';
  }
  if (/no credential|NoCredential|no_credential|matching credential/i.test(code + msg)) {
    return 'No Google account found on this phone. Add one in Android Settings first.';
  }
  const raw = [code, msg.slice(0, 120)].filter(Boolean).join(': ');
  return raw ? `Sign-in failed: ${raw}` : 'Sign-in failed. Please try again.';
}

export async function signInWithGoogle() {
  const native = window.Capacitor?.isNativePlatform?.() && window.Capacitor?.Plugins?.GoogleSignIn;
  if (native) {
    if (!isConfigured()) throw Object.assign(new Error('not configured'), { code: 'setup' });
    const result = await native.signIn({ clientId: GOOGLE_WEB_CLIENT_ID });
    if (!result || !result.idToken) throw Object.assign(new Error('no id token'), { code: 'no_token' });
    return save(decodeJwt(result.idToken));
  }
  if (!isConfigured()) throw Object.assign(new Error('not configured'), { code: 'setup' });
  const payload = await webSignIn();
  return save(payload);
}

function loadGis() {
  if (window.google?.accounts?.id) return Promise.resolve();
  return new Promise((resolve, reject) => {
    const s = document.createElement('script');
    s.src = 'https://accounts.google.com/gsi/client';
    s.async = true;
    s.onload = () => resolve();
    s.onerror = () => reject(new Error('Could not load Google sign-in.'));
    document.head.appendChild(s);
  });
}

function webSignIn() {
  return loadGis().then(() => new Promise((resolve, reject) => {
    const timeout = setTimeout(() => reject(new Error('cancel')), 60000);
    window.google.accounts.id.initialize({
      client_id: GOOGLE_WEB_CLIENT_ID,
      callback: (res) => {
        clearTimeout(timeout);
        try {
          resolve(decodeJwt(res.credential));
        } catch (e) {
          reject(e);
        }
      },
    });
    window.google.accounts.id.prompt((notification) => {
      if (notification.isNotDisplayed?.() || notification.isSkippedMoment?.()) {
        clearTimeout(timeout);
        reject(new Error('Google sign-in popup was blocked in this browser. Use the Android app.'));
      }
    });
  }));
}
