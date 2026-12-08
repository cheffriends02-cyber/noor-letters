// Learn Letters: letters arrive one at a time (Alif first).
// Hear the name, see the shape, then pass a quick recognition quiz to master it.
// After all 28, the Learn screen switches to free practice.
import { LETTERS } from './letters.js';
import { GUIDES, mouthDiagram } from './articulation.js';
import { playLetter } from './audio.js';
import * as C from './common.js';

const TOTAL = LETTERS.length;
const displayName = (l) => l.slug.replace(/Heavy|Light/, '');

export function initLearn(container, goHome) {
  container.innerHTML = `
    <div class="game-topbar">
      <button class="btn-round btn-back" aria-label="Back">
        <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="#5a4a33" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M15 5l-7 7 7 7"/></svg>
      </button>
      <div class="game-title">Learn Letters <span class="ur">· حروف سیکھو</span></div>
      <div class="pill"><svg viewBox="0 0 24 24" width="18" height="18"><path d="M12 2l2.9 6.2 6.8.8-5 4.7 1.3 6.7L12 17.2 5.9 20.4 7.2 13.7l-5-4.7 6.8-.8z" fill="#FFC93C" stroke="#E9A400" stroke-width="1.2" stroke-linejoin="round"/></svg><span class="js-stars">${C.getStars()}</span></div>
    </div>
    <div class="learn-bar"><div class="learn-bar-fill" id="learn-bar-fill"></div></div>
    <div class="game-round-pill" id="learn-round"></div>
    <div class="learn-stage" id="learn-stage"></div>
  `;

  const stage = container.querySelector('#learn-stage');
  const barFill = container.querySelector('#learn-bar-fill');
  const roundEl = container.querySelector('#learn-round');

  let destroyed = false;
  let learned = C.getLearned();
  let mode = learned >= TOTAL ? 'review' : 'learn';
  let phase = 'meet';
  let target = null;
  let lock = false;

  function updateHud() {
    if (mode === 'review') {
      roundEl.textContent = 'Practice';
      barFill.style.width = '100%';
    } else {
      roundEl.textContent = `Letter ${Math.min(learned + 1, TOTAL)}/${TOTAL}`;
      barFill.style.width = (learned / TOTAL * 100) + '%';
    }
  }

  function meet() {
    phase = 'meet';
    const letter = LETTERS[learned];
    const guide = GUIDES[letter.id];
    updateHud();
    stage.innerHTML = `
      <div class="learn-meet">
        <button class="learn-card" id="learn-card" aria-label="Hear the letter again">
          <span class="learn-glyph">${letter.ch}</span>
        </button>
        <div class="learn-name">${displayName(letter)}</div>
        <div class="sound-guide">
          <div class="mouth-wrap">
            ${mouthDiagram(guide.zones)}
            <div class="mouth-caption">Side view of the mouth <span>· منہ کا اندرونی منظر</span></div>
          </div>
          <div class="guide-text">
            <div class="guide-head">How to say it <span class="guide-head-ur">· آواز کیسے بنائیں</span></div>
            <div class="guide-en">${guide.en}</div>
            <div class="guide-ur">${guide.ur}</div>
          </div>
        </div>
        <button class="learn-next" id="learn-next">Next ›</button>
      </div>`;
    stage.querySelector('#learn-card').addEventListener('click', () => playLetter(letter.id));
    stage.querySelector('#learn-next').addEventListener('click', () => showQuiz(letter));
    playLetter(letter.id);
  }

  function showQuiz(letter) {
    phase = 'quiz';
    target = letter;
    lock = false;
    updateHud();
    const distractors = C.shuffle(LETTERS.filter((l) => l.id !== letter.id)).slice(0, 2);
    const opts = C.shuffle([letter, ...distractors]);
    stage.innerHTML = `
      <div class="learn-quiz">
        <div class="learn-quiz-title">Where is <b>${displayName(letter)}</b>? <span class="ur">· کون سا حرف؟</span></div>
        <div class="learn-tiles">
          ${opts.map((l) => `<button class="learn-tile" aria-label="Letter ${displayName(l)}">${l.ch}</button>`).join('')}
        </div>
        <button class="btn-round learn-replay" aria-label="Listen again">
          <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="#1fa28e" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9v6h4l5 4V5L8 9H4z" fill="#1fa28e" stroke="none"/><path d="M16.5 8.5a5 5 0 0 1 0 7"/></svg>
        </button>
      </div>`;
    stage.querySelectorAll('.learn-tile').forEach((el, i) => {
      el.addEventListener('click', () => pick(el, opts[i]));
    });
    stage.querySelector('.learn-replay').addEventListener('click', () => {
      if (target) playLetter(target.id);
    });
    setTimeout(() => { if (!destroyed && phase === 'quiz') playLetter(letter.id); }, 500);
  }

  function pick(el, letter) {
    if (destroyed || lock || !target) return;
    if (letter.id === target.id) {
      lock = true;
      el.classList.add('right');
      C.sfx.chime(1 + (learned % 5));
      C.addStars(1);
      if (mode === 'learn') {
        learned++;
        C.setLearned(learned);
        updateHud();
        setTimeout(() => {
          if (destroyed) return;
          if (learned >= TOTAL) finish();
          else { lock = false; meet(); }
        }, 1300);
      } else {
        setTimeout(() => {
          if (destroyed) return;
          practice();
        }, 1100);
      }
    } else {
      el.classList.remove('shake');
      void el.offsetWidth;
      el.classList.add('shake');
      C.sfx.wrong();
      setTimeout(() => {
        if (!destroyed && phase === 'quiz' && target) playLetter(target.id);
      }, 550);
    }
  }

  function practice() {
    showQuiz(LETTERS[(Math.random() * TOTAL) | 0]);
  }

  function finish() {
    C.showWin({
      stars: null,
      title: 'You know all the letters!',
      message: 'Every game is now unlocked. Masha’Allah!',
      onAgain: null,
      onHome: goHome,
    });
  }

  container.querySelector('.btn-back').addEventListener('click', goHome);

  // Debug/test hook
  window.__qkLearn = {
    get learned() { return learned; },
    get phase() { return phase; },
    get target() { return target; },
    get mode() { return mode; },
    next() { const b = stage.querySelector('#learn-next'); if (b) b.click(); },
    tap(i) {
      const tiles = stage.querySelectorAll('.learn-tile');
      if (tiles[i]) tiles[i].click();
    },
    tiles() {
      return [...stage.querySelectorAll('.learn-tile')].map((el) => el.textContent);
    },
  };

  if (mode === 'review') practice();
  else meet();

  return {
    destroy() {
      destroyed = true;
    },
  };
}
