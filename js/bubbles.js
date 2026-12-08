// Bubble Pop: listen for the letter, tap the bubble that shows it.
import { LETTERS } from './letters.js';
import { playLetter } from './audio.js';
import * as C from './common.js';

const ROUNDS = 6;
const BUBBLE_COUNT = 10;

export function initBubbles(container, goHome) {
  container.innerHTML = `
    <div class="bubble-bg"></div>
    <div class="game-topbar">
      <button class="btn-round btn-back" aria-label="Back">
        <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="#5a4a33" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M15 5l-7 7 7 7"/></svg>
      </button>
      <div class="game-title">Bubble Pop <span class="ur">· بلبلے</span></div>
      <div class="pill"><svg viewBox="0 0 24 24" width="18" height="18"><path d="M12 2l2.9 6.2 6.8.8-5 4.7 1.3 6.7L12 17.2 5.9 20.4 7.2 13.7l-5-4.7 6.8-.8z" fill="#FFC93C" stroke="#E9A400" stroke-width="1.2" stroke-linejoin="round"/></svg><span class="js-stars">${C.getStars()}</span></div>
    </div>
    <div class="prompt-badge" id="bubbles-prompt"><span class="prompt-glyph"></span></div>
    <button class="btn-round btn-listen" id="bubbles-listen" aria-label="Listen again">
      <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="#1fa28e" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9v6h4l5 4V5L8 9H4z" fill="#1fa28e" stroke="none"/><path d="M16.5 8.5a5 5 0 0 1 0 7"/></svg>
    </button>
    <div class="game-round-pill" id="bubbles-round">Round 1/${ROUNDS}</div>
    <div class="bubble-field" id="bubble-field"></div>
  `;

  const field = container.querySelector('#bubble-field');
  const promptEl = container.querySelector('#bubbles-prompt');
  const promptGlyph = promptEl.querySelector('.prompt-glyph');
  const roundEl = container.querySelector('#bubbles-round');

  let raf = 0;
  let destroyed = false;
  let round = 0;
  let target = null;
  let lock = false;
  const bubbles = [];

  function fieldSize() {
    return { w: field.clientWidth, h: field.clientHeight };
  }

  function makeBubble(letter, spawnAnywhere) {
    const el = document.createElement('button');
    el.className = 'bubble';
    const size = C.rand(64, 108);
    el.style.width = size + 'px';
    el.style.height = size + 'px';
    el.style.fontSize = Math.round(size * 0.5) + 'px';
    el.textContent = letter.ch;
    el.setAttribute('aria-label', 'Letter ' + letter.slug);
    const { w, h } = fieldSize();
    const b = {
      el,
      letter,
      size,
      x: C.rand(size / 2 + 6, w - size / 2 - 6),
      y: spawnAnywhere ? C.rand(size, h) : h + size + C.rand(0, 240),
      vy: C.rand(28, 52),
      swayAmp: C.rand(10, 26),
      swaySpd: C.rand(0.8, 1.6),
      phase: C.rand(0, Math.PI * 2),
    };
    el.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      onTap(b);
    });
    bubbles.push(b);
    field.appendChild(el);
    return b;
  }

  function removeBubble(b) {
    b.el.classList.add('popping');
    setTimeout(() => b.el.remove(), 240);
    const i = bubbles.indexOf(b);
    if (i >= 0) bubbles.splice(i, 1);
  }

  function onTap(b) {
    if (lock || !target) return;
    if (b.letter.id === target.id) {
      lock = true;
      C.sfx.pop();
      C.sfx.chime(round);
      removeBubble(b);
      C.addStars(1);
      setTimeout(() => {
        if (destroyed) return;
        lock = false;
        nextRound();
      }, 550);
    } else {
      b.el.classList.remove('shake');
      void b.el.offsetWidth;
      b.el.classList.add('shake');
      C.sfx.wrong();
    }
  }

  function nextRound() {
    round++;
    if (round > ROUNDS) {
      C.showWin({
        stars: ROUNDS,
        message: 'You popped all the right bubbles. Alhamdulillah!',
        onAgain: restart,
        onHome: goHome,
      });
      return;
    }
    roundEl.textContent = `Round ${round}/${ROUNDS}`;
    // keep 8-12 bubbles on screen
    while (bubbles.length < BUBBLE_COUNT) {
      makeBubble(LETTERS[(Math.random() * LETTERS.length) | 0], false);
    }
    target = bubbles[(Math.random() * bubbles.length) | 0].letter;
    promptGlyph.textContent = target.ch;
    promptEl.classList.remove('pulse');
    void promptEl.offsetWidth;
    promptEl.classList.add('pulse');
    playLetter(target.id);
  }

  function restart() {
    round = 0;
    for (const b of [...bubbles]) removeBubble(b);
    bubbles.length = 0;
    nextRound();
  }

  let lastT = 0;
  function frame(t) {
    if (destroyed) return;
    if (!lastT) lastT = t;
    let dt = (t - lastT) / 1000;
    lastT = t;
    if (dt > 0.05) dt = 0.05;
    const { w, h } = fieldSize();
    const time = t / 1000;
    for (const b of bubbles) {
      b.y -= b.vy * dt;
      if (b.y < -b.size) {
        b.y = h + b.size + C.rand(0, 120);
        b.x = C.rand(b.size / 2 + 6, w - b.size / 2 - 6);
      }
      const x = b.x + Math.sin(time * b.swaySpd + b.phase) * b.swayAmp;
      b.el.style.transform = `translate(${x - b.size / 2}px, ${b.y - b.size / 2}px)`;
    }
    raf = requestAnimationFrame(frame);
  }

  container.querySelector('.btn-back').addEventListener('click', goHome);
  container.querySelector('#bubbles-listen').addEventListener('click', () => {
    if (target) playLetter(target.id);
  });

  // Debug/test hook
  window.__qkBubbles = {
    get target() { return target; },
    get round() { return round; },
    get bubbles() { return bubbles; },
    tap(b) { onTap(b); },
  };

  for (let i = 0; i < BUBBLE_COUNT; i++) {
    makeBubble(LETTERS[(Math.random() * LETTERS.length) | 0], true);
  }
  raf = requestAnimationFrame(frame);
  // slight delay so layout is settled
  setTimeout(() => { if (!destroyed) nextRound(); }, 400);

  return {
    destroy() {
      destroyed = true;
      cancelAnimationFrame(raf);
    },
  };
}
