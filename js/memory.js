// Letter Match: flip cards and find the matching letter pairs.
import { LETTERS } from './letters.js';
import { playLetter } from './audio.js';
import * as C from './common.js';

const PAIRS = 4;

export function initMemory(container, goHome) {
  container.innerHTML = `
    <div class="game-topbar">
      <button class="btn-round btn-back" aria-label="Back">
        <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="#5a4a33" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M15 5l-7 7 7 7"/></svg>
      </button>
      <div class="game-title">Letter Match <span class="ur">· حروف جوڑو</span></div>
      <div class="pill"><svg viewBox="0 0 24 24" width="18" height="18"><path d="M12 2l2.9 6.2 6.8.8-5 4.7 1.3 6.7L12 17.2 5.9 20.4 7.2 13.7l-5-4.7 6.8-.8z" fill="#FFC93C" stroke="#E9A400" stroke-width="1.2" stroke-linejoin="round"/></svg><span class="js-stars">${C.getStars()}</span></div>
    </div>
    <div class="memory-sub">Match the letters! <span class="ur">· ایک جیسے حروف ملاؤ</span></div>
    <div class="memory-grid" id="memory-grid"></div>
  `;

  const grid = container.querySelector('#memory-grid');
  let first = null;
  let lock = false;
  let matched = 0;

  const chosen = C.shuffle([...LETTERS]).slice(0, PAIRS);
  const cards = C.shuffle(chosen.flatMap((l) => [l, l]));

  cards.forEach((letter) => {
    const card = document.createElement('button');
    card.className = 'card';
    card.dataset.letter = letter.id;
    card.innerHTML = `
      <div class="card-inner">
        <div class="card-face card-back">
          <svg viewBox="0 0 24 24" width="34" height="34"><path d="M14.5 3.5a8 8 0 1 0 4.2 13.6A9 9 0 0 1 14.5 3.5z" fill="#fff"/><path d="M17.8 8l.9 2 2.1.3-1.5 1.5.4 2.1-1.9-1-1.9 1 .4-2.1-1.5-1.5 2.1-.3z" fill="#FFD24A"/></svg>
        </div>
        <div class="card-face card-front"><span>${letter.ch}</span></div>
      </div>`;
    card.addEventListener('click', () => onCard(card, letter));
    grid.appendChild(card);
  });

  function onCard(card, letter) {
    if (lock || card.classList.contains('flipped')) return;
    card.classList.add('flipped');
    playLetter(letter.id);
    if (!first) {
      first = { card, letter };
      return;
    }
    const a = first;
    first = null;
    if (a.letter.id === letter.id) {
      a.card.classList.add('matched');
      card.classList.add('matched');
      matched++;
      C.sfx.chime(matched);
      C.addStars(1);
      if (matched === PAIRS) {
        setTimeout(() => {
          C.showWin({
            stars: PAIRS,
            message: 'Every pair found. Well done!',
            onAgain: restart,
            onHome: goHome,
          });
        }, 500);
      }
    } else {
      lock = true;
      C.sfx.wrong();
      a.card.classList.add('shake');
      card.classList.add('shake');
      setTimeout(() => {
        a.card.classList.remove('flipped', 'shake');
        card.classList.remove('flipped', 'shake');
        lock = false;
      }, 750);
    }
  }

  function restart() {
    first = null;
    lock = false;
    matched = 0;
    grid.innerHTML = '';
    const pick = C.shuffle([...LETTERS]).slice(0, PAIRS);
    C.shuffle(pick.flatMap((l) => [l, l])).forEach((letter) => {
      const card = document.createElement('button');
      card.className = 'card';
      card.innerHTML = `
        <div class="card-inner">
          <div class="card-face card-back">
            <svg viewBox="0 0 24 24" width="34" height="34"><path d="M14.5 3.5a8 8 0 1 0 4.2 13.6A9 9 0 0 1 14.5 3.5z" fill="#fff"/><path d="M17.8 8l.9 2 2.1.3-1.5 1.5.4 2.1-1.9-1-1.9 1 .4-2.1-1.5-1.5 2.1-.3z" fill="#FFD24A"/></svg>
          </div>
          <div class="card-face card-front"><span>${letter.ch}</span></div>
        </div>`;
      card.addEventListener('click', () => onCard(card, letter));
      grid.appendChild(card);
    });
  }

  container.querySelector('.btn-back').addEventListener('click', goHome);

  return { destroy() {} };
}
