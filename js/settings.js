// Settings: grown-up account (sign-out stays at the top), progress, about.
import * as C from './common.js';
import { getUser, getDisplayName, signOut, onUserChange, isConfigured } from './auth.js';
import { APP_VERSION } from './config.js';

const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

export function initSettings(container, goHome, openLogin) {
  container.innerHTML = `
    <div class="game-topbar">
      <button class="btn-round btn-back" aria-label="Back">
        <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="#5a4a33" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M15 5l-7 7 7 7"/></svg>
      </button>
      <div class="game-title">Settings <span class="ur">· ترتیبات</span></div>
      <div style="width:44px"></div>
    </div>
    <div class="settings-body">
      <div class="settings-card" id="account-card"></div>
      <div class="settings-card">
        <div class="settings-head">My child's progress <span class="ur">· پیش رفت</span></div>
        <div class="settings-stats">
          <div class="stat"><b id="stat-learned">0</b><span>of 28 letters</span></div>
          <div class="stat"><b id="stat-stars">0</b><span>stars earned</span></div>
        </div>
        <button class="settings-btn danger" id="reset-progress">Reset progress</button>
      </div>
      <div class="settings-card">
        <div class="settings-head">About <span class="ur">· تعارف</span></div>
        <p class="settings-copy">Noor's Letters ${APP_VERSION} · نور کے حروف</p>
        <p class="settings-copy muted">Sign-in is optional and only for grown-ups. Learning works fully offline. Ads are never personalised for children.</p>
      </div>
    </div>`;

  container.querySelector('.btn-back').addEventListener('click', goHome);

  const card = container.querySelector('#account-card');

  function renderAccount() {
    const u = getUser();
    if (u) {
      const initial = (getDisplayName(u) || u.email)[0].toUpperCase();
      card.innerHTML = `
        <button class="acct-signout" id="acct-signout">Sign out</button>
        <div class="acct-row">
          ${u.picture
            ? `<img class="acct-avatar" src="${esc(u.picture)}" alt="" referrerpolicy="no-referrer">`
            : `<div class="acct-avatar initial">${esc(initial)}</div>`}
          <div class="acct-info">
            <div class="acct-name">${esc(getDisplayName(u))}</div>
            <div class="acct-email">${esc(u.email)}</div>
          </div>
        </div>
        <span class="acct-chip">${esc(u.role || 'Parent')} account</span>`;
      card.querySelector('#acct-signout').addEventListener('click', () => {
        signOut();
        C.showToast('Signed out.');
      });
    } else {
      card.innerHTML = `
        <div class="acct-row">
          <div class="acct-avatar initial ghost">?</div>
          <div class="acct-info">
            <div class="acct-name">Not signed in</div>
            <div class="acct-email">Progress is kept on this phone only.</div>
          </div>
        </div>
        <span class="acct-chip off">Signed out · Parent account</span>
        <button class="acct-signin" id="acct-signin">Sign in with Google</button>
        ${isConfigured() ? '' : '<div class="acct-hint">Google sign-in needs a one-time setup (see app notes).</div>'}`;
      card.querySelector('#acct-signin').addEventListener('click', openLogin);
    }
  }

  function renderStats() {
    container.querySelector('#stat-learned').textContent = C.getLearned();
    container.querySelector('#stat-stars').textContent = C.getStars();
  }

  let armed = false;
  let armTimer = 0;
  const resetBtn = container.querySelector('#reset-progress');
  const disarm = () => {
    armed = false;
    resetBtn.classList.remove('armed');
    resetBtn.textContent = 'Reset progress';
  };
  resetBtn.addEventListener('click', () => {
    if (!armed) {
      armed = true;
      resetBtn.classList.add('armed');
      resetBtn.textContent = 'Tap again to erase progress';
      clearTimeout(armTimer);
      armTimer = setTimeout(disarm, 3200);
      return;
    }
    clearTimeout(armTimer);
    disarm();
    C.resetProgress();
    renderStats();
    C.showToast('Progress reset. Starting fresh with Alif.');
  });

  renderAccount();
  renderStats();
  const offUser = onUserChange(() => {
    renderAccount();
    renderStats();
  });

  return {
    destroy() {
      clearTimeout(armTimer);
      offUser();
    },
  };
}
