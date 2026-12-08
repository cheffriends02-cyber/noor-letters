// Letter audio playback (recorded clips, never TTS).
import { LETTERS } from './letters.js';

const BASE = 'assets/audio/letters-family/';
const cache = new Map();
let unlocked = false;

function getAudio(file) {
  if (!cache.has(file)) {
    const a = new Audio(BASE + file);
    a.preload = 'auto';
    cache.set(file, a);
  }
  return cache.get(file);
}

// Call on first user gesture so mobile browsers allow playback.
export function unlockAudio() {
  if (unlocked) return;
  unlocked = true;
  for (const l of LETTERS) {
    const a = getAudio(l.file);
    a.load();
  }
}

// Play a letter's recorded name. Resolves when playback finishes or fails.
// Any other letter clip stops first so voices never overlap.
export function playLetter(id) {
  return new Promise((resolve) => {
    const l = LETTERS.find((x) => x.id === id);
    if (!l) return resolve();
    for (const other of cache.values()) {
      if (other !== getAudio(l.file) && !other.paused) {
        try { other.pause(); other.currentTime = 0; } catch (e) { /* ignore */ }
      }
    }
    const a = getAudio(l.file);
    try {
      a.pause();
      a.currentTime = 0;
      const p = a.play();
      if (p && p.then) {
        p.then(() => {
          const onEnd = () => { a.removeEventListener('ended', onEnd); resolve(); };
          a.addEventListener('ended', onEnd, { once: true });
        }).catch(() => resolve());
      } else {
        resolve();
      }
    } catch (e) {
      resolve();
    }
  });
}

export function stopLetters() {
  for (const a of cache.values()) {
    try { a.pause(); a.currentTime = 0; } catch (e) { /* ignore */ }
  }
}
