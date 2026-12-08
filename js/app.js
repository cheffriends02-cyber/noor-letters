// App boot, screen routing, game lifecycle.
import { unlockAudio, stopLetters } from './audio.js';
import { ensureSynthAudio, updateStarPills, hideWin } from './common.js';
import { initHome, refreshHome } from './home.js';
import { initChase } from './chase.js';
import { initMemory } from './memory.js';
import { initBubbles } from './bubbles.js';
import { initHunt } from './hunt.js';
import { initLearn } from './learn.js';
import { initAds } from './ads.js';
import { initSettings } from './settings.js';
import { initLogin } from './login.js';
import { getLearned, getStars } from './common.js';

const ONBOARD_KEY = 'qk-onboarded';

const games = {
  learn: initLearn,
  chase: initChase,
  memory: initMemory,
  bubbles: initBubbles,
  hunt: initHunt,
};

let current = null;
let currentName = null;

export function show(name) {
  stopLetters();
  document.querySelectorAll('.screen').forEach((s) => s.classList.remove('active'));
  document.getElementById('screen-' + name).classList.add('active');
  if (name === 'home') refreshHome();
}

export function goHome() {
  if (current) {
    current.destroy();
    current = null;
    currentName = null;
  }
  hideWin();
  show('home');
}

export function startGame(name) {
  if (current) {
    current.destroy();
    current = null;
  }
  hideWin();
  const el = document.getElementById('screen-' + name);
  show(name);
  current = games[name](el, goHome);
  currentName = name;
}

export function openPage(name, opts = {}) {
  if (current) {
    current.destroy();
    current = null;
  }
  hideWin();
  const el = document.getElementById('screen-' + name);
  show(name);
  if (name === 'settings') {
    current = initSettings(el, goHome, () => openPage('login', { back: () => openPage('settings') }));
  } else if (name === 'login') {
    current = initLogin(el, opts.back || goHome, opts);
  }
  currentName = name;
}

function markOnboarded() {
  try { localStorage.setItem(ONBOARD_KEY, '1'); } catch (e) { /* private mode */ }
}

function isFirstRun() {
  try {
    return !localStorage.getItem(ONBOARD_KEY) && getLearned() === 0 && getStars() === 0;
  } catch (e) {
    return false;
  }
}

// Audio unlock on first interaction (mobile autoplay rules).
function unlock() {
  unlockAudio();
  ensureSynthAudio();
  window.removeEventListener('pointerdown', unlock);
  window.removeEventListener('keydown', unlock);
}
window.addEventListener('pointerdown', unlock);
window.addEventListener('keydown', unlock);

initHome(startGame);
updateStarPills();
initAds();

document.getElementById('btn-settings').addEventListener('click', () => openPage('settings'));

if (isFirstRun()) {
  openPage('login', { firstRun: true, back: () => { markOnboarded(); goHome(); } });
} else {
  show('home');
}

// Debug/test hook
window.__qk = { startGame, goHome, show, openPage };
