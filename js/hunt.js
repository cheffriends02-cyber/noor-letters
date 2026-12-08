// Letter Hunt: hear a letter name, tap its shape on the board.
// The target glyph is never shown — only the recorded name is played.
import { LETTERS } from './letters.js';
import { playLetter } from './audio.js';
import * as C from './common.js';

const GOAL = 6;
const TILE_COUNT = 9;

export function initHunt(container, goHome) {
  container.innerHTML = `
    <div class="game-topbar">
      <button class="btn-round btn-back" aria-label="Back">
        <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="#5a4a33" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M15 5l-7 7 7 7"/></svg>
      </button>
      <div class="game-title">Letter Hunt <span class="ur">· حروف کی پہچان</span></div>
      <div class="pill"><svg viewBox="0 0 24 24" width="18" height="18"><path d="M12 2l2.9 6.2 6.8.8-5 4.7 1.3 6.7L12 17.2 5.9 20.4 7.2 13.7l-5-4.7 6.8-.8z" fill="#FFC93C" stroke="#E9A400" stroke-width="1.2" stroke-linejoin="round"/></svg><span class="js-stars">${C.getStars()}</span></div>
    </div>
    <div class="prompt-badge" id="hunt-prompt"><span class="prompt-glyph">؟</span></div>
    <button class="btn-round btn-listen" id="hunt-listen" aria-label="Listen again">
      <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="#1fa28e" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9v6h4l5 4V5L8 9H4z" fill="#1fa28e" stroke="none"/><path d="M16.5 8.5a5 5 0 0 1 0 7"/></svg>
    </button>
    <div class="game-round-pill" id="hunt-round">Found 0/${GOAL}</div>
    <div class="hunt-board" id="hunt-board"></div>
  `;

  const board = container.querySelector('#hunt-board');
  const promptEl = container.querySelector('#hunt-prompt');
  const roundEl = container.querySelector('#hunt-round');

  let destroyed = false;
  let tiles = [];
  let target = null;
  let found = 0;
  let lock = false;

  function buildBoard() {
    board.innerHTML = '';
    tiles = [];
    const letters = C.shuffle([...LETTERS]).slice(0, TILE_COUNT);
    letters.forEach((letter) => {
      const el = document.createElement('button');
      el.className = 'hunt-tile';
      el.textContent = letter.ch;
      el.setAttribute('aria-label', 'Letter ' + letter.slug);
      const tile = { el, letter, found: false };
      el.addEventListener('click', () => onTap(tile));
      tiles.push(tile);
      board.appendChild(el);
    });
  }

  function pulsePrompt() {
    promptEl.classList.remove('pulse');
    void promptEl.offsetWidth;
    promptEl.classList.add('pulse');
  }

  function newTarget() {
    const remaining = tiles.filter((t) => !t.found);
    if (!remaining.length) return;
    const t = remaining[(Math.random() * remaining.length) | 0];
    target = t.letter;
    pulsePrompt();
    playLetter(target.id);
  }

  function onTap(tile) {
    if (destroyed || lock || !target || tile.found) return;
    if (tile.letter.id === target.id) {
      lock = true;
      tile.found = true;
      tile.el.classList.add('found');
      C.sfx.chime(found + 1);
      C.addStars(1);
      found++;
      roundEl.textContent = `Found ${found}/${GOAL}`;
      if (found >= GOAL) {
        setTimeout(() => {
          if (destroyed) return;
          C.showWin({
            stars: GOAL,
            message: 'You know your letters! Alhamdulillah!',
            onAgain: restart,
            onHome: goHome,
          });
        }, 700);
      } else {
        setTimeout(() => {
          if (destroyed) return;
          lock = false;
          newTarget();
        }, 900);
      }
    } else {
      tile.el.classList.remove('shake');
      void tile.el.offsetWidth;
      tile.el.classList.add('shake');
      C.sfx.wrong();
    }
  }

  function restart() {
    lock = false;
    found = 0;
    target = null;
    roundEl.textContent = `Found 0/${GOAL}`;
    buildBoard();
    newTarget();
  }

  container.querySelector('.btn-back').addEventListener('click', goHome);
  container.querySelector('#hunt-listen').addEventListener('click', () => {
    if (target) playLetter(target.id);
  });

  // Debug/test hook
  window.__qkHunt = {
    get target() { return target; },
    get tiles() { return tiles; },
    get found() { return found; },
    tap(i) { onTap(tiles[i]); },
  };

  buildBoard();
  // let the board animate in before the first prompt
  setTimeout(() => { if (!destroyed) newTarget(); }, 500);

  return {
    destroy() {
      destroyed = true;
    },
  };
}
