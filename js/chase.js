// Letter Chase: hear a letter name, walk to the stone showing that letter.
import { LETTERS } from './letters.js';
import { playLetter } from './audio.js';
import * as C from './common.js';

const ROUNDS = 5;
const SPEED = 360;
const PLAYER_H = 250;

const SPOTS = [[268, 640], [756, 668], [512, 985], [296, 1252], [768, 1428]];
const SPAWN = { x: 512, y: 1600 };
const CAT_POS = { x: 652, y: 1122 };
const BOUNDS = { x1: 138, x2: 886, y1: 460, y2: 1722 };
const FOUNTAIN = { x: 168, y: 1496, r: 196 };

export function initChase(container, goHome) {
  container.innerHTML = `
    <canvas class="game-canvas"></canvas>
    <div class="game-topbar">
      <button class="btn-round btn-back" aria-label="Back">
        <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="#5a4a33" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M15 5l-7 7 7 7"/></svg>
      </button>
      <div class="game-title">Letter Chase <span class="ur">· حرف کی دوڑ</span></div>
      <div class="pill"><svg viewBox="0 0 24 24" width="18" height="18"><path d="M12 2l2.9 6.2 6.8.8-5 4.7 1.3 6.7L12 17.2 5.9 20.4 7.2 13.7l-5-4.7 6.8-.8z" fill="#FFC93C" stroke="#E9A400" stroke-width="1.2" stroke-linejoin="round"/></svg><span class="js-stars">${C.getStars()}</span></div>
    </div>
    <div class="prompt-badge" id="chase-prompt"><span class="prompt-glyph"></span></div>
    <button class="btn-round btn-listen" id="chase-listen" aria-label="Listen again">
      <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="#1fa28e" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9v6h4l5 4V5L8 9H4z" fill="#1fa28e" stroke="none"/><path d="M16.5 8.5a5 5 0 0 1 0 7"/></svg>
    </button>
    <div class="game-round-pill" id="chase-round">Round 1/${ROUNDS}</div>
  `;

  const canvas = container.querySelector('canvas');
  const ctx = canvas.getContext('2d');
  const promptEl = container.querySelector('#chase-prompt');
  const promptGlyph = promptEl.querySelector('.prompt-glyph');
  const roundEl = container.querySelector('#chase-round');

  let raf = 0;
  let destroyed = false;

  let worldImg, playerSpr, catSpr;
  let W = 1024, H = 1792;
  let dpr = 1, cssW = 0, cssH = 0, viewScale = 1;

  const p = { x: SPAWN.x, y: SPAWN.y, vx: 0, vy: 0, facing: 1, walkPhase: 0 };
  const cam = { x: 0, y: 0 };
  const keys = {};
  const joy = { active: false, id: null, ox: 0, oy: 0, dx: 0, dy: 0 };
  const cat = { x: CAT_POS.x, y: CAT_POS.y };
  const particles = [];

  let round = 0;
  let stones = [];
  let target = null;
  let mode = 'play';
  let time = 0;

  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    cssW = container.clientWidth;
    cssH = container.clientHeight;
    canvas.width = Math.round(cssW * dpr);
    canvas.height = Math.round(cssH * dpr);
  }
  const onResize = () => resize();
  window.addEventListener('resize', onResize);

  /* input */
  function onDown(e) {
    if (e.target.closest && e.target.closest('button')) return;
    if (joy.active) return;
    joy.active = true;
    joy.id = e.pointerId;
    joy.ox = e.clientX;
    joy.oy = e.clientY;
    joy.dx = 0;
    joy.dy = 0;
  }
  function onMove(e) {
    if (!joy.active || e.pointerId !== joy.id) return;
    let dx = e.clientX - joy.ox;
    let dy = e.clientY - joy.oy;
    const len = Math.hypot(dx, dy);
    if (len > 62) { dx = dx / len * 62; dy = dy / len * 62; }
    joy.dx = dx;
    joy.dy = dy;
  }
  function onUp(e) {
    if (!joy.active || (e.pointerId !== undefined && e.pointerId !== joy.id)) return;
    joy.active = false;
    joy.id = null;
    joy.dx = 0;
    joy.dy = 0;
  }
  function onKeyDown(e) { keys[e.key.toLowerCase()] = true; }
  function onKeyUp(e) { keys[e.key.toLowerCase()] = false; }
  canvas.addEventListener('pointerdown', onDown);
  window.addEventListener('pointermove', onMove);
  window.addEventListener('pointerup', onUp);
  window.addEventListener('pointercancel', onUp);
  window.addEventListener('keydown', onKeyDown);
  window.addEventListener('keyup', onKeyUp);

  function newRound() {
    round++;
    if (round > ROUNDS) {
      mode = 'done';
      C.addStars(ROUNDS);
      C.showWin({
        stars: ROUNDS,
        message: 'You found every letter. Alhamdulillah!',
        onAgain: () => { round = 0; mode = 'play'; newRound(); },
        onHome: goHome,
      });
      return;
    }
    roundEl.textContent = `Round ${round}/${ROUNDS}`;
    const spots = C.shuffle([...SPOTS]).slice(0, 3);
    const letters = C.shuffle([...LETTERS]).slice(0, 3);
    stones = spots.map((s, i) => ({ x: s[0], y: s[1], letter: letters[i], shakeUntil: 0, coolUntil: 0 }));
    target = letters[(Math.random() * letters.length) | 0];
    promptGlyph.textContent = target.ch;
    promptEl.classList.remove('pulse');
    void promptEl.offsetWidth;
    promptEl.classList.add('pulse');
    mode = 'play';
    playLetter(target.id);
  }

  function burst(x, y, n) {
    for (let i = 0; i < n; i++) {
      const a = C.rand(0, Math.PI * 2);
      const sp = C.rand(100, 320);
      particles.push({
        x, y,
        vx: Math.cos(a) * sp,
        vy: Math.sin(a) * sp - 100,
        life: C.rand(0.45, 0.95),
        maxLife: 0.95,
        size: C.rand(3, 7),
        color: ['#FFE58A', '#FFC93C', '#FFF3C4'][(Math.random() * 3) | 0],
      });
    }
  }

  function update(dt) {
    time += dt;
    if (mode === 'play') {
      let ix = 0, iy = 0;
      if (joy.active) { ix = joy.dx / 54; iy = joy.dy / 54; }
      let kx = 0, ky = 0;
      if (keys['arrowleft'] || keys['a']) kx -= 1;
      if (keys['arrowright'] || keys['d']) kx += 1;
      if (keys['arrowup'] || keys['w']) ky -= 1;
      if (keys['arrowdown'] || keys['s']) ky += 1;
      if (kx || ky) { ix = kx; iy = ky; }
      let len = Math.hypot(ix, iy);
      if (len > 1) { ix /= len; iy /= len; }
      if (len < 0.14) { ix = 0; iy = 0; }

      const k = 1 - Math.exp(-11 * dt);
      p.vx += (ix * SPEED - p.vx) * k;
      p.vy += (iy * SPEED - p.vy) * k;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.x = C.clamp(p.x, BOUNDS.x1, BOUNDS.x2);
      p.y = C.clamp(p.y, BOUNDS.y1, BOUNDS.y2);

      const fdx = p.x - FOUNTAIN.x, fdy = p.y - FOUNTAIN.y;
      const fd = Math.hypot(fdx, fdy);
      if (fd < FOUNTAIN.r && fd > 0.001) {
        p.x = FOUNTAIN.x + fdx / fd * FOUNTAIN.r;
        p.y = FOUNTAIN.y + fdy / fd * FOUNTAIN.r;
      }
      const cdx = p.x - cat.x, cdy = p.y - cat.y;
      const cd = Math.hypot(cdx, cdy);
      if (cd < 58 && cd > 0.001) {
        p.x = cat.x + cdx / cd * 58;
        p.y = cat.y + cdy / cd * 58;
      }

      const speed = Math.hypot(p.vx, p.vy);
      p.walkPhase += speed * dt * 0.052;
      if (p.vx > 25) p.facing = 1;
      else if (p.vx < -25) p.facing = -1;

      for (const s of stones) {
        if (time < s.coolUntil) continue;
        const d = Math.hypot(p.x - s.x, p.y - s.y);
        if (d < 78) {
          if (s.letter.id === target.id) {
            s.coolUntil = time + 10;
            burst(s.x, s.y - 40, 24);
            C.sfx.chime(round);
            C.addStars(1);
            mode = 'between';
            setTimeout(() => { if (!destroyed) newRound(); }, 700);
          } else {
            s.shakeUntil = time + 0.35;
            s.coolUntil = time + 0.6;
            C.sfx.wrong();
          }
        }
      }
    }

    const visW = cssW / viewScale;
    const visH = cssH / viewScale;
    cam.x += (C.clamp(p.x - visW / 2, 0, Math.max(0, W - visW)) - cam.x) * (1 - Math.exp(-6.5 * dt));
    cam.y += (C.clamp(p.y - visH / 2, 0, Math.max(0, H - visH)) - cam.y) * (1 - Math.exp(-6.5 * dt));

    for (let i = particles.length - 1; i >= 0; i--) {
      const pt = particles[i];
      pt.life -= dt;
      if (pt.life <= 0) { particles.splice(i, 1); continue; }
      pt.vy += 620 * dt;
      pt.vx *= 1 - 2.2 * dt;
      pt.x += pt.vx * dt;
      pt.y += pt.vy * dt;
    }
  }

  function drawStone(s) {
    const shaking = time < s.shakeUntil;
    const off = shaking ? Math.sin(time * 45) * 9 : 0;
    const bob = Math.sin(time * 2 + s.x) * 3;
    const x = s.x + off, y = s.y + bob;
    const rw = 92, rh = 64;

    ctx.fillStyle = 'rgba(40, 30, 10, 0.18)';
    ctx.beginPath();
    ctx.ellipse(x, y + rh * 0.72, rw * 0.9, rh * 0.28, 0, 0, Math.PI * 2);
    ctx.fill();

    const g = ctx.createLinearGradient(x, y - rh, x, y + rh);
    g.addColorStop(0, '#e8dcc8');
    g.addColorStop(1, '#c4b294');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.ellipse(x, y, rw, rh, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.lineWidth = 4;
    ctx.strokeStyle = '#9d8a6d';
    ctx.stroke();

    if (shaking) {
      ctx.lineWidth = 5;
      ctx.strokeStyle = 'rgba(224, 74, 74, 0.9)';
      ctx.stroke();
    }

    ctx.fillStyle = '#4a3b2a';
    ctx.font = '700 64px "Noto Naskh Arabic", "Amiri", serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(s.letter.ch, x, y + 2);
    ctx.textAlign = 'left';
    ctx.textBaseline = 'alphabetic';
  }

  function draw() {
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = '#7cbf94';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    const s = viewScale * dpr;
    ctx.setTransform(s, 0, 0, s, -cam.x * s, -cam.y * s);

    ctx.drawImage(worldImg, 0, 0, W, H);

    for (const st of stones) drawStone(st);

    const speed = Math.hypot(p.vx, p.vy);
    const mv = C.clamp(speed / SPEED, 0, 1);
    const bob = mv > 0.05 ? Math.sin(p.walkPhase * 2) * 5 * mv : 0;
    const tilt = mv > 0.05 ? Math.sin(p.walkPhase) * 0.05 * mv : 0;
    const breathe = 1 + Math.sin(time * 2.2) * 0.012 * (1 - mv);
    const catBob = Math.sin(time * 2.6) * 3;

    const drawCat = () => {
      ctx.fillStyle = 'rgba(40, 30, 10, 0.16)';
      ctx.beginPath();
      ctx.ellipse(cat.x, cat.y + 2, 50, 13, 0, 0, Math.PI * 2);
      ctx.fill();
      const h = 148;
      const w = h * (catSpr.bw / catSpr.bh);
      ctx.save();
      ctx.translate(cat.x, cat.y + catBob);
      ctx.drawImage(catSpr.canvas, catSpr.bx, catSpr.by, catSpr.bw, catSpr.bh, -w / 2, -h, w, h);
      ctx.restore();
    };
    const drawPlayer = () => {
      ctx.fillStyle = 'rgba(40, 30, 10, 0.18)';
      ctx.beginPath();
      ctx.ellipse(p.x, p.y + 2, 46, 13, 0, 0, Math.PI * 2);
      ctx.fill();
      const h = PLAYER_H * breathe;
      const w = h * (playerSpr.bw / playerSpr.bh);
      ctx.save();
      ctx.translate(p.x, p.y + bob);
      ctx.rotate(tilt);
      ctx.scale(p.facing, 1);
      ctx.drawImage(playerSpr.canvas, playerSpr.bx, playerSpr.by, playerSpr.bw, playerSpr.bh, -w / 2, -h, w, h);
      ctx.restore();
    };
    if (p.y < cat.y) { drawPlayer(); drawCat(); } else { drawCat(); drawPlayer(); }

    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    for (const pt of particles) {
      ctx.globalAlpha = C.clamp(pt.life / pt.maxLife, 0, 1);
      ctx.fillStyle = pt.color;
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, pt.size, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    if (joy.active) {
      ctx.globalAlpha = 0.5;
      ctx.beginPath();
      ctx.arc(joy.ox, joy.oy, 62, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(255,255,255,0.16)';
      ctx.fill();
      ctx.lineWidth = 2;
      ctx.strokeStyle = 'rgba(255,255,255,0.65)';
      ctx.stroke();
      ctx.globalAlpha = 0.85;
      ctx.beginPath();
      ctx.arc(joy.ox + joy.dx, joy.oy + joy.dy, 28, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(255,255,255,0.8)';
      ctx.fill();
      ctx.globalAlpha = 1;
    }
  }

  let lastT = 0;
  function frame(t) {
    if (destroyed) return;
    if (!lastT) lastT = t;
    let dt = (t - lastT) / 1000;
    lastT = t;
    if (dt > 0.05) dt = 0.05;
    if (dt < 0) dt = 0;
    viewScale = Math.max(cssW / W, cssH / H);
    update(dt);
    draw();
    raf = requestAnimationFrame(frame);
  }

  container.querySelector('.btn-back').addEventListener('click', goHome);
  container.querySelector('#chase-listen').addEventListener('click', () => {
    if (target) playLetter(target.id);
  });

  // Debug/test hook
  window.__qkChase = {
    get target() { return target; },
    get stones() { return stones; },
    get round() { return round; },
    moveTo(x, y) { p.x = x; p.y = y; },
  };

  resize();
  Promise.all([
    C.loadImage('assets/img/world.png'),
    C.loadImage('assets/img/player.png'),
    C.loadImage('assets/img/cat.png'),
  ]).then(([w, pl, ct]) => {
    if (destroyed) return;
    worldImg = w;
    W = w.naturalWidth;
    H = w.naturalHeight;
    playerSpr = C.chromaSprite(pl);
    catSpr = C.chromaSprite(ct);
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(() => { if (!destroyed) newRound(); });
    } else {
      newRound();
    }
    raf = requestAnimationFrame(frame);
  });

  return {
    destroy() {
      destroyed = true;
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', onResize);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('pointercancel', onUp);
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
    },
  };
}
