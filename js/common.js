// Shared helpers: sound effects, speech, stars, assets, win overlay, router glue.

export const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
export const rand = (a, b) => a + Math.random() * (b - a);

export function shuffle(arr) {
  for (let i = arr.length - 1; i > 0; i--) {
    const j = (Math.random() * (i + 1)) | 0;
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

/* ---------- synthesized sound effects ---------- */
let actx = null;

export function ensureSynthAudio() {
  if (!actx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (AC) actx = new AC();
  }
  if (actx && actx.state === 'suspended') actx.resume();
}

function tone(freq, dur, type, when, vol, slideTo) {
  if (!actx) return;
  const t0 = actx.currentTime + (when || 0);
  const osc = actx.createOscillator();
  const gain = actx.createGain();
  osc.type = type || 'sine';
  osc.frequency.setValueAtTime(freq, t0);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
  gain.gain.setValueAtTime(0.0001, t0);
  gain.gain.exponentialRampToValueAtTime(vol || 0.14, t0 + 0.02);
  gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(gain).connect(actx.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.05);
}

export const sfx = {
  chime(n) {
    ensureSynthAudio();
    const base = 640 + (n || 0) * 70;
    tone(base, 0.15, 'sine', 0, 0.13);
    tone(base * 1.5, 0.22, 'sine', 0.08, 0.11);
  },
  wrong() {
    ensureSynthAudio();
    tone(190, 0.15, 'square', 0, 0.05, 150);
  },
  pop() {
    ensureSynthAudio();
    tone(880, 0.08, 'sine', 0, 0.14, 1320);
    tone(1760, 0.1, 'sine', 0.04, 0.08);
  },
  win() {
    ensureSynthAudio();
    [523.25, 659.25, 783.99, 1046.5, 1318.5].forEach((f, i) => tone(f, 0.3, 'triangle', i * 0.11, 0.13));
    tone(392, 0.7, 'sine', 0.5, 0.1);
    tone(523.25, 0.7, 'sine', 0.5, 0.09);
    tone(659.25, 0.7, 'sine', 0.5, 0.09);
    tone(1046.5, 0.8, 'sine', 0.65, 0.07);
  },
};

/* ---------- stars ---------- */
const STAR_KEY = 'qk-stars';

export function getStars() {
  try { return parseInt(localStorage.getItem(STAR_KEY) || '0', 10) || 0; } catch (e) { return 0; }
}

export function addStars(n) {
  const total = getStars() + n;
  try { localStorage.setItem(STAR_KEY, String(total)); } catch (e) { /* private mode */ }
  updateStarPills();
}

export function updateStarPills() {
  document.querySelectorAll('.js-stars').forEach((el) => {
    el.textContent = getStars();
    const pill = el.closest('.pill');
    if (pill) {
      pill.classList.remove('pop');
      void pill.offsetWidth;
      pill.classList.add('pop');
    }
  });
}

/* ---------- learning progress ---------- */
const LEARN_KEY = 'qk-learned';
const TOTAL_LETTERS = 28;

export function getLearned() {
  try {
    const n = parseInt(localStorage.getItem(LEARN_KEY) || '0', 10) || 0;
    return clamp(n, 0, TOTAL_LETTERS);
  } catch (e) { return 0; }
}

export function setLearned(n) {
  try { localStorage.setItem(LEARN_KEY, String(n)); } catch (e) { /* private mode */ }
}

export function gamesUnlocked() {
  return getLearned() >= TOTAL_LETTERS;
}

export function resetProgress() {
  try {
    localStorage.removeItem(LEARN_KEY);
    localStorage.removeItem(STAR_KEY);
  } catch (e) { /* private mode */ }
  updateStarPills();
}

/* ---------- toast ---------- */
let toastTimer = 0;

export function showToast(text, ms = 2200) {
  const t = document.getElementById('toast');
  if (!t) return;
  t.textContent = text;
  t.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.remove('show'), ms);
}

/* ---------- assets ---------- */
export function loadImage(src) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('Failed to load ' + src));
    img.src = src;
  });
}

export function chromaSprite(img) {
  const c = document.createElement('canvas');
  c.width = img.naturalWidth;
  c.height = img.naturalHeight;
  const g = c.getContext('2d', { willReadFrequently: true });
  g.drawImage(img, 0, 0);
  const id = g.getImageData(0, 0, c.width, c.height);
  const d = id.data;
  const W = c.width;
  const px = (x, y) => { const i = (y * W + x) * 4; return [d[i], d[i + 1], d[i + 2]]; };
  const corners = [px(3, 3), px(W - 4, 3), px(3, c.height - 4), px(W - 4, c.height - 4)];
  let kr = 0, kg = 0, kb = 0;
  for (const p of corners) { kr += p[0]; kg += p[1]; kb += p[2]; }
  kr /= 4; kg /= 4; kb /= 4;
  if (kr > 170 && kb > 170 && kg < 110) {
    for (let i = 0; i < d.length; i += 4) {
      const r = d[i], gg = d[i + 1], b = d[i + 2];
      const dist = Math.sqrt((r - kr) ** 2 + (gg - kg) ** 2 + (b - kb) ** 2);
      let a;
      if (dist < 95) a = 0;
      else if (dist < 165) a = (dist - 95) / 70;
      else a = 1;
      if (a > 0 && a < 1) {
        const spill = clamp((Math.min(r, b) - gg) / 220, 0, 1);
        d[i] = clamp(r - spill * 120, 0, 255);
        d[i + 2] = clamp(b - spill * 120, 0, 255);
      }
      d[i + 3] = Math.round(a * 255);
    }
  }
  g.putImageData(id, 0, 0);
  let minX = W, minY = c.height, maxX = 0, maxY = 0;
  for (let y = 0; y < c.height; y += 2) {
    for (let x = 0; x < W; x += 2) {
      if (d[(y * W + x) * 4 + 3] > 10) {
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
      }
    }
  }
  return { canvas: c, bx: minX, by: minY, bw: Math.max(1, maxX - minX + 1), bh: Math.max(1, maxY - minY + 1) };
}

/* ---------- win overlay ---------- */
let winAgainCb = null;

export function showWin({ stars = 0, title = 'Masha’Allah!', message = '', onAgain = null, onHome = null }) {
  const ov = document.getElementById('win-overlay');
  const starsEl = ov.querySelector('.win-stars');
  if (stars == null) {
    starsEl.style.display = 'none';
  } else {
    starsEl.style.display = '';
    starsEl.textContent = '+' + stars;
  }
  ov.querySelector('.win-title').textContent = title;
  ov.querySelector('.win-message').textContent = message;
  winAgainCb = onAgain;
  const againBtn = ov.querySelector('#win-again');
  againBtn.style.display = onAgain ? '' : 'none';
  againBtn.onclick = () => {
    hideWin();
    if (winAgainCb) winAgainCb();
  };
  ov.querySelector('#win-home').onclick = onHome ? () => { hideWin(); onHome(); } : null;
  ov.classList.remove('hidden');
  sfx.win();
}

export function hideWin() {
  document.getElementById('win-overlay').classList.add('hidden');
}
