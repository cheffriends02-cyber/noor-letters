// Home screen: learn banner, game cards, star total, keyed mascot sprites.
import { updateStarPills, loadImage, chromaSprite, getLearned, gamesUnlocked, showToast } from './common.js';

const GAME_CARDS = ['chase', 'memory', 'bubbles', 'hunt'];

export function initHome(startGame) {
  document.querySelectorAll('#screen-home [data-game]').forEach((card) => {
    card.addEventListener('click', () => {
      const name = card.dataset.game;
      if (name !== 'learn' && !gamesUnlocked()) {
        showToast('Learn all 28 letters first to unlock the games!');
        card.classList.remove('shake');
        void card.offsetWidth;
        card.classList.add('shake');
        return;
      }
      startGame(name);
    });
  });

  refreshHome();

  // strip the flat backdrop from mascot images
  [['.mascot-noor', 'assets/img/player.png'], ['.mascot-cat', 'assets/img/cat.png']].forEach(([sel, src]) => {
    const img = document.querySelector(sel);
    loadImage(src).then((im) => {
      const spr = chromaSprite(im);
      img.src = spr.canvas.toDataURL();
    }).catch(() => { /* keep original */ });
  });
}

export function refreshHome() {
  updateStarPills();
  const unlocked = gamesUnlocked();
  GAME_CARDS.forEach((name) => {
    const card = document.querySelector(`#screen-home [data-game="${name}"]`);
    if (card) card.classList.toggle('locked', !unlocked);
  });
  const status = document.getElementById('learn-status');
  if (status) {
    const learned = getLearned();
    status.textContent = learned >= 28 ? 'All 28 letters learned!' : `${learned} / 28 learned`;
  }
}
