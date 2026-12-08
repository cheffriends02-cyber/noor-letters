// Grown-up sign-in page. Also shown once on first launch (skippable).
import * as C from './common.js';
import { signInWithGoogle, signInError, getDisplayName } from './auth.js';

const GOOGLE_G = `<svg viewBox="0 0 48 48" width="20" height="20" aria-hidden="true">
  <path fill="#FFC107" d="M43.6 20.1H42V20H24v8h11.3C33.7 32.7 29.3 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.9 1.2 8 3l5.7-5.7C34 6.1 29.3 4 24 4 13 4 4 13 4 24s9 20 20 20 20-9 20-20c0-1.3-.1-2.6-.4-3.9z"/>
  <path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.9 1.2 8 3l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z"/>
  <path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.3 0-9.7-3.4-11.3-8.1l-6.5 5C9.5 39.6 16.2 44 24 44z"/>
  <path fill="#1976D2" d="M43.6 20.1H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C36.9 39.2 44 34 44 24c0-1.3-.1-2.6-.4-3.9z"/>
</svg>`;

export function initLogin(container, back, opts = {}) {
  const firstRun = Boolean(opts.firstRun);
  container.innerHTML = `
    <div class="login-body">
      <img class="login-moon" src="assets/img/player.png" alt="">
      <h1 class="login-title">Noor's Letters</h1>
      <p class="login-ur">نور کے حروف</p>
      <div class="login-card">
        <div class="login-head">Grown-ups only <span class="ur">· صرف بڑوں کے لیے</span></div>
        <p class="login-copy">Sign in with Google to keep your child's learning tied to your account. You can also skip this and play without an account.</p>
        <button class="google-btn" id="google-btn">${GOOGLE_G}<span>Sign in with Google</span></button>
        <p class="login-note">Your child never sees your name or email. Sign-in data stays on this phone.</p>
      </div>
      <button class="login-guest" id="guest-btn">${firstRun ? 'Continue without an account' : 'Back'}</button>
    </div>`;

  const btn = container.querySelector('#google-btn');

  const moon = container.querySelector('.login-moon');
  C.loadImage('assets/img/player.png')
    .then((im) => { moon.src = C.chromaSprite(im).canvas.toDataURL(); })
    .catch(() => { /* keep original */ });

  btn.addEventListener('click', async () => {
    if (btn.disabled) return;
    btn.disabled = true;
    btn.classList.add('busy');
    try {
      const user = await signInWithGoogle();
      C.showToast(`Signed in as ${getDisplayName(user)}.`);
      back();
    } catch (err) {
      C.showToast(signInError(err), 3200);
    } finally {
      btn.disabled = false;
      btn.classList.remove('busy');
    }
  });

  container.querySelector('#guest-btn').addEventListener('click', back);

  return { destroy() {} };
}
