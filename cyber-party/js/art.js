// Cyber Party pixel-art scene. Everything is drawn in code into a 320x180
// pixel buffer, then scaled up with crisp pixels. No image files.
(function () {
  const W = 320, H = 180;
  const HORIZON = 88;                 // where water meets sand
  const TT = { x: 160, y: 120, rx: 40, ry: 14 };   // turntable
  const RING = { x: 160, y: 122, rx: 118, ry: 32 }; // where skeletons stand

  let canvas, ctx, img, buf, bg;
  // The play area is always 320x180 and stays centered. On screens with a
  // different shape the canvas grows past it by OX/OY pixels on each side,
  // and the background keeps going: more water above, more sand below, and a
  // repeating strip of reef art at the sides.
  let OX = 0, OY = 0, BW = W, BH = H;
  const X0 = () => -OX, X1 = () => W + OX, Y0 = () => -OY, Y1 = () => H + OY;

  // ---------- colour + raster helpers ----------
  const cache = {};
  function C(hex) {
    if (cache[hex] !== undefined) return cache[hex];
    const n = parseInt(hex.slice(1), 16);
    return (cache[hex] = (0xff000000 | ((n & 0xff) << 16) | (n & 0xff00) | (n >> 16)) >>> 0);
  }
  function rgbOf(c) { return [c & 0xff, (c >> 8) & 0xff, (c >> 16) & 0xff]; }
  function mixC(a, b, t) {
    const A = rgbOf(a), B = rgbOf(b);
    const r = Math.round(A[0] + (B[0] - A[0]) * t), g = Math.round(A[1] + (B[1] - A[1]) * t), bl = Math.round(A[2] + (B[2] - A[2]) * t);
    return (0xff000000 | (bl << 16) | (g << 8) | r) >>> 0;
  }
  function hexMix(h1, h2, t) { return mixC(C(h1), C(h2), t); }

  let B = null; // current target buffer
  function px(x, y, c) {
    x = Math.round(x) + OX; y = Math.round(y) + OY;
    if (x < 0 || y < 0 || x >= BW || y >= BH) return;
    B[y * BW + x] = c;
  }
  function blendPx(x, y, c, a) {
    x = Math.round(x) + OX; y = Math.round(y) + OY;
    if (x < 0 || y < 0 || x >= BW || y >= BH) return;
    const i = y * BW + x; B[i] = mixC(B[i], c, a);
  }
  function rect(x, y, w, h, c) { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c); }
  function disc(cx, cy, r, c) {
    const R = Math.ceil(r) + 1, rr = r * r + r * 0.6;
    for (let dy = -R; dy <= R; dy++) for (let dx = -R; dx <= R; dx++)
      if (dx * dx + dy * dy <= rr) px(Math.round(cx) + dx, Math.round(cy) + dy, c);
  }
  function ell(cx, cy, rx, ry, c, onlyBottom) {
    for (let dy = -Math.ceil(ry); dy <= Math.ceil(ry); dy++) {
      if (onlyBottom && dy < 0) continue;
      for (let dx = -Math.ceil(rx); dx <= Math.ceil(rx); dx++)
        if ((dx * dx) / (rx * rx) + (dy * dy) / (ry * ry) <= 1.02) px(Math.round(cx) + dx, Math.round(cy) + dy, c);
    }
  }
  function line(x0, y0, x1, y1, c, w) {
    w = w || 1;
    x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
    const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
    let err = dx + dy;
    const o = Math.floor((w - 1) / 2);
    for (;;) {
      if (w === 1) px(x0, y0, c); else rect(x0 - o, y0 - o, w, w, c);
      if (x0 === x1 && y0 === y1) break;
      const e2 = 2 * err;
      if (e2 >= dy) { err += dy; x0 += sx; }
      if (e2 <= dx) { err += dx; y0 += sy; }
    }
  }
  function rng(seed) {
    return function () {
      seed |= 0; seed = (seed + 0x6d2b79f5) | 0;
      let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  const horizonAt = (x) => HORIZON + Math.round(2 * Math.sin(x * 0.045) + 1.5 * Math.sin(x * 0.13 + 1));

  // ---------- static background (drawn once) ----------
  const WATER = ['#4cc3d1', '#38acc8', '#2a93b9', '#217ca8', '#1a6795', '#145482'];
  const UPPER = ['#4cc3d1', '#5ccbd6', '#6dd3dc', '#80dbe2', '#93e2e7', '#a6e9ec'];  // above the play area
  const SAND_BACK = '#c9b07c', SAND_FRONT = '#f1d9a0';

  function branchCoral(r, x, y, ang, len, th, col, dark, depth) {
    if (depth <= 0 || len < 2) return;
    const x2 = x + Math.cos(ang) * len, y2 = y + Math.sin(ang) * len;
    line(x, y, x2, y2, dark, th + 1);
    line(x, y, x2, y2, col, th);
    if (depth === 1) { disc(x2, y2, Math.max(1, th * 0.6), col); return; }
    const n = 2;
    for (let i = 0; i < n; i++) {
      const a = ang + (i === 0 ? -1 : 1) * (0.35 + r() * 0.35);
      branchCoral(r, x2, y2, a, len * (0.62 + r() * 0.2), Math.max(1, th - 1), col, dark, depth - 1);
    }
  }
  function brainCoral(r, x, y, rx, ry, col, dark, hi) {
    ell(x, y, rx + 1, ry + 1, C('#3a2340'));
    ell(x, y, rx, ry, col);
    for (let k = 0; k < 4; k++) {
      let px0 = x - rx + 2, py0 = y - ry + 2 + k * (ry * 2 - 3) / 4;
      for (let i = 0; i < rx * 2 - 4; i++) {
        const yy = py0 + Math.sin(i * 0.9 + k) * 1.2;
        const dx = (px0 + i - x) / rx, dy = (yy - y) / ry;
        if (dx * dx + dy * dy < 0.8) px(px0 + i, yy, dark);
      }
    }
    for (let i = -rx + 3; i < 0; i++) { const yy = y - ry + 1 + (i * i) / (rx * 3); px(x + i, yy, hi); }
  }
  function tubeCoral(r, x, y, col, dark, hi) {
    const tubes = [[-5, 10], [-1, 14], [3, 9], [6, 12], [-3, 6]];
    for (const [ox, h] of tubes) {
      const tx = x + ox, top = y - h;
      rect(tx - 2, top, 5, h, C('#2b1838'));
      rect(tx - 1, top, 3, h, col);
      px(tx - 1, top + 1, hi); line(tx - 1, top + 2, tx - 1, y - 1, hi);
      rect(tx - 2, top - 1, 5, 2, C('#2b1838'));
      rect(tx - 1, top - 1, 3, 1, dark);
    }
  }
  function fanCoral(r, x, y, R, col, dark) {
    for (let a = -2.6; a <= -0.5; a += 0.16) {
      line(x, y, x + Math.cos(a) * R, y + Math.sin(a) * R * 0.95, dark);
    }
    for (let k = 4; k < R; k += 4) {
      for (let a = -2.6; a <= -0.5; a += 0.04) px(x + Math.cos(a) * k, y + Math.sin(a) * k * 0.95, col);
    }
    for (let a = -2.6; a <= -0.5; a += 0.03) px(x + Math.cos(a) * R, y + Math.sin(a) * R * 0.95, col);
    line(x, y, x, y - 4, C('#5a2a4a'), 2);
  }
  function rock(r, x, y, rx, ry) {
    ell(x, y, rx + 1, ry + 1, C('#24324a'));
    ell(x, y, rx, ry, C('#55657e'));
    ell(x - rx * 0.25, y - ry * 0.3, rx * 0.6, ry * 0.55, C('#6f809a'));
    ell(x - rx * 0.4, y - ry * 0.5, rx * 0.22, ry * 0.2, C('#91a2b8'));
    for (let i = 0; i < rx; i++) px(x - rx + 1 + i * 2 * r(), y + ry * 0.6, C('#3f4d64'));
  }
  function starfish(x, y, col, dark) {
    for (let k = 0; k < 5; k++) {
      const a = -Math.PI / 2 + k * Math.PI * 2 / 5;
      line(x, y, x + Math.cos(a) * 4, y + Math.sin(a) * 3, dark, 2);
    }
    for (let k = 0; k < 5; k++) {
      const a = -Math.PI / 2 + k * Math.PI * 2 / 5;
      line(x, y, x + Math.cos(a) * 3, y + Math.sin(a) * 2, col);
    }
    px(x, y, C('#ffe1a8'));
  }
  function shell(x, y) {
    ell(x, y, 3, 2, C('#8a5a3c'));
    ell(x, y, 2, 1.4, C('#ffd7c2'));
    px(x - 1, y, C('#e7a98f')); px(x + 1, y, C('#e7a98f')); px(x, y + 1, C('#e7a98f'));
  }

  function drawBackground() {
    const r = rng(7);
    const xa = X0(), xb = X1(), ya = Y0(), yb = Y1();
    // water bands with dithered edges (lighter and lighter above the play area)
    for (let y = ya; y < yb; y++) {
      let c1, c2, frac;
      if (y >= 0) {
        const f = y / (HORIZON + 4) * (WATER.length - 1);
        const i = Math.min(WATER.length - 1, Math.floor(f));
        frac = f - i; c1 = WATER[i]; c2 = WATER[Math.min(WATER.length - 1, i + 1)];
      } else {
        const f = -y / 18, i = Math.min(UPPER.length - 1, Math.floor(f));
        frac = f - i; c1 = UPPER[i]; c2 = UPPER[Math.min(UPPER.length - 1, i + 1)];
      }
      for (let x = xa; x < xb; x++) px(x, y, frac > 0.75 && (x + y) % 2 === 0 ? C(c2) : C(c1));
    }
    // far reef silhouettes
    for (let x = xa; x < xb; x++) {
      const h1 = 14 + 6 * Math.sin(x * 0.03 + 2) + 4 * Math.sin(x * 0.09);
      const h2 = 8 + 5 * Math.sin(x * 0.05 + 0.5) + 3 * Math.sin(x * 0.17 + 3);
      for (let y = HORIZON - h1; y < HORIZON + 2; y++) px(x, y, C('#1b5f85'));
      for (let y = HORIZON - h2; y < HORIZON + 2; y++) px(x, y, C('#174f72'));
    }
    // far coral silhouettes on the reef
    for (let x0 = 15 + Math.floor((xa - 15) / 36) * 36; x0 < xb; x0 += 36) {
      const x = x0 + r() * 10, y = HORIZON - 4;
      branchCoral(r, x, y, -Math.PI / 2 + (r() - 0.5) * 0.4, 6 + r() * 4, 2, C('#1d6a8c'), C('#1d6a8c'), 3);
    }
    // sand
    for (let x = xa; x < xb; x++) {
      const top = horizonAt(x);
      for (let y = top; y < yb; y++) {
        const t = Math.min(1, (y - top) / (H - HORIZON));
        let c = hexMix(SAND_BACK, SAND_FRONT, Math.pow(t, 0.8));
        if (y === top) c = C('#a99263');
        px(x, y, c);
      }
    }
    // speckles + ripples, as dense off the play area as on it
    const area = ((xb - xa) * (yb - HORIZON)) / (W * (H - HORIZON));
    for (let i = 0; i < 900 * area; i++) {
      const x = Math.floor(xa + r() * (xb - xa)), y = horizonAt(x) + 2 + Math.floor(r() * (yb - HORIZON));
      px(x, y, r() < 0.6 ? C('#c4a46a') : C('#fff1c9'));
    }
    for (let i = 0; i < 70 * area; i++) {
      const x = xa + r() * (xb - xa), y = HORIZON + 8 + r() * (yb - HORIZON - 10), len = 4 + r() * 8;
      for (let k = 0; k < len; k++) px(x + k, y + Math.round(Math.sin(k * 0.6) * 0.8), C('#d4b677'));
    }
    // shells, starfish, small stones
    shell(54, 168); shell(250, 160); shell(118, 172); shell(292, 120);
    starfish(212, 170, C('#ff7f5a'), C('#a23d2e'));
    starfish(26, 118, C('#ffb347'), C('#a8602a'));
    for (let i = 0; i < 26 * area; i++) {
      const x = xa + r() * (xb - xa), y = HORIZON + 6 + r() * (yb - HORIZON - 6);
      if (Math.abs(x - 160) < 60 && y > 100 && y < 140) continue;
      px(x, y, C('#8d8a86')); px(x + 1, y, C('#b8b4ad'));
    }

    // ---- coral: left side ----
    rock(r, 18, 150, 16, 9);
    brainCoral(r, 40, 168, 13, 8, C('#f29e52'), C('#c26a2c'), C('#ffd09b'));
    branchCoral(r, 12, 140, -Math.PI / 2 - 0.15, 14, 3, C('#ff6f91'), C('#8e2c50'), 4);
    branchCoral(r, 28, 145, -Math.PI / 2 + 0.25, 11, 3, C('#ff9ab2'), C('#8e2c50'), 4);
    tubeCoral(r, 8, 178, C('#a06cd5'), C('#4b2a73'), C('#cfa6f5'));
    fanCoral(r, 30, 104, 16, C('#e45d9c'), C('#7c2457'));
    rock(r, 6, 100, 10, 6);
    brainCoral(r, 58, 99, 8, 5, C('#9bd46b'), C('#5c8f34'), C('#d4f5a6'));

    // ---- coral: right side ----
    rock(r, 300, 148, 18, 10);
    branchCoral(r, 296, 140, -Math.PI / 2 + 0.1, 15, 3, C('#ff8a4c'), C('#8e3c16'), 4);
    branchCoral(r, 312, 150, -Math.PI / 2 - 0.3, 10, 2, C('#ffb27a'), C('#8e3c16'), 4);
    brainCoral(r, 284, 170, 12, 7, C('#e66fa8'), C('#a23c70'), C('#ffb6d6'));
    tubeCoral(r, 312, 178, C('#3fc2b0'), C('#1b6b62'), C('#9cf0e3'));
    fanCoral(r, 292, 103, 15, C('#ffcc4d'), C('#9a6b10'));
    brainCoral(r, 262, 98, 9, 5, C('#7ab8f5'), C('#3c6fa8'), C('#c7e3ff'));
    rock(r, 316, 100, 9, 6);

    // a little coral behind the ring
    branchCoral(r, 112, 92, -Math.PI / 2, 7, 2, C('#ff7aa2'), C('#8e2c50'), 3);
    brainCoral(r, 214, 93, 6, 3, C('#f7b955'), C('#b17a22'), C('#ffe2a6'));

    // ---- reef strip repeating off both sides of the play area ----
    EXTRA_KELP.length = 0;
    let n = 0;
    for (let tx = -TILE; tx + TILE > xa; tx -= TILE) edgeTile(tx, n++, true);
    n = 0;
    for (let tx = W; tx < xb; tx += TILE) edgeTile(tx, n++, false);
    // ---- more sea floor below the play area on tall screens ----
    if (yb > H + 8) {
      let k = 0;
      for (let y = H + 14; y < yb - 4; y += 34) {
        for (let x = xa + ((k * 37) % 70); x < xb; x += 70 + ((k * 13) % 30)) {
          const kind = (k++) % 5, jx = x + (k % 3) * 7;
          if (kind === 0) shell(jx, y);
          else if (kind === 1) starfish(jx, y, C(k % 2 ? '#ff7f5a' : '#ffb347'), C(k % 2 ? '#a23d2e' : '#a8602a'));
          else if (kind === 2) rock(r, jx, y, 7 + (k % 3) * 2, 4 + (k % 2));
          else if (kind === 3) brainCoral(r, jx, y, 7, 4, C(PALS[k % 3].brain[0]), C(PALS[k % 3].brain[1]), C(PALS[k % 3].brain[2]));
          else { px(jx, y, C('#8d8a86')); px(jx + 1, y, C('#b8b4ad')); px(jx + 4, y + 2, C('#8d8a86')); }
        }
      }
    }
  }

  // One 150px slice of reef art. Slices repeat outward from the play area,
  // every other one mirrored, with the colours rotating so it doesn't look stamped.
  const TILE = 150;
  const EXTRA_KELP = [];
  const PALS = [
    { branch: ['#ff6f91', '#8e2c50'], brain: ['#f29e52', '#c26a2c', '#ffd09b'], tube: ['#a06cd5', '#4b2a73', '#cfa6f5'], fan: ['#e45d9c', '#7c2457'], small: ['#9bd46b', '#5c8f34', '#d4f5a6'] },
    { branch: ['#ff8a4c', '#8e3c16'], brain: ['#e66fa8', '#a23c70', '#ffb6d6'], tube: ['#3fc2b0', '#1b6b62', '#9cf0e3'], fan: ['#ffcc4d', '#9a6b10'], small: ['#7ab8f5', '#3c6fa8', '#c7e3ff'] },
    { branch: ['#c58bff', '#5a2a8e'], brain: ['#9bd46b', '#5c8f34', '#d4f5a6'], tube: ['#ff8ac2', '#8e2c5a'], fan: ['#4dd0ff', '#1d5c8a'], small: ['#f7b955', '#b17a22', '#ffe2a6'] },
  ];
  function edgeTile(tx, idx, leftSide) {
    const r = rng(101 + idx * 17 + (leftSide ? 500 : 0));
    const flip = idx % 2 === (leftSide ? 0 : 1);
    const X = (v) => (flip ? tx + TILE - v : tx + v);
    const pal = PALS[(idx + (leftSide ? 1 : 2)) % 3];
    const tube = pal.tube.length === 3 ? pal.tube : [pal.tube[0], pal.tube[1], '#ffd0e6'];
    rock(r, X(55), 99, 9, 5);
    brainCoral(r, X(128), 99, 8, 5, C(pal.small[0]), C(pal.small[1]), C(pal.small[2]));
    fanCoral(r, X(92), 104, 13 + (idx % 3), C(pal.fan[0]), C(pal.fan[1]));
    shell(X(40), 121); starfish(X(84), 126, C('#ff9a6b'), C('#a23d2e'));
    rock(r, X(28), 152, 15, 9);
    branchCoral(r, X(22), 144, -Math.PI / 2 - 0.15, 13, 3, C(pal.branch[0]), C(pal.branch[1]), 4);
    branchCoral(r, X(120), 150, -Math.PI / 2 + 0.2, 10, 2, C(pal.branch[0]), C(pal.branch[1]), 4);
    brainCoral(r, X(72), 170, 12, 7, C(pal.brain[0]), C(pal.brain[1]), C(pal.brain[2]));
    tubeCoral(r, X(108), 178, C(tube[0]), C(tube[1]), C(tube[2]));
    EXTRA_KELP.push(
      { x: X(58), y: 136, h: 30 + (idx % 3) * 4, c: '#3f9c4f', d: '#1f5a2c' },
      { x: X(140), y: 132, h: 22, c: '#53b45e', d: '#1f5a2c' },
      { x: X(14), y: 96, h: 17, c: '#2f7f55', d: '#174a33' },
    );
  }

  // ---------- dynamic layers ----------
  function lightRays(t) {
    const span = X1() - X0() + 120, ya = Y0(), rays = Math.max(5, Math.round(span / 70));
    for (let k = 0; k < rays; k++) {
      const base = X0() + ((k * 79 * (span / (W + 120)) + t * 6) % span) - 60;
      const width = 10 + (k % 3) * 6;
      for (let y = ya; y < HORIZON + 10; y++) {
        const x0 = base + (y - ya) * 0.45;
        const a = 0.09 * (1 - (y - ya) / (HORIZON + 10 - ya));
        for (let i = 0; i < width; i++) blendPx(x0 + i, y, C('#e9fbff'), a);
      }
    }
  }

  const KELP = [
    { x: 46, y: 132, h: 34, c: '#3f9c4f', d: '#1f5a2c' },
    { x: 52, y: 136, h: 26, c: '#53b45e', d: '#1f5a2c' },
    { x: 270, y: 132, h: 38, c: '#3f9c4f', d: '#1f5a2c' },
    { x: 278, y: 128, h: 24, c: '#5cc06a', d: '#1f5a2c' },
    { x: 84, y: 95, h: 18, c: '#2f7f55', d: '#174a33' },
    { x: 238, y: 96, h: 20, c: '#2f7f55', d: '#174a33' },
  ];
  function kelp(t) {
    for (const k of KELP.concat(EXTRA_KELP)) {
      let x = k.x, y = k.y;
      for (let i = 0; i < k.h; i++) {
        const sway = Math.sin(t * 1.6 + i * 0.22 + k.x) * (i / k.h) * 3.5;
        const xx = k.x + sway, yy = k.y - i;
        px(xx - 1, yy, C(k.d)); px(xx + 2, yy, C(k.d));
        px(xx, yy, C(k.c)); px(xx + 1, yy, C(k.c));
        if (i % 6 === 3) { px(xx + 2, yy, C(k.c)); px(xx + 3, yy - 1, C(k.c)); px(xx + 4, yy - 1, C(k.d)); }
        if (i % 6 === 0 && i > 0) { px(xx - 1, yy, C(k.c)); px(xx - 2, yy - 1, C(k.c)); px(xx - 3, yy - 1, C(k.d)); }
        x = xx; y = yy;
      }
    }
  }

  const bubbles = [];
  function spawnBubble(x, y, r, vy) { bubbles.push({ x, y, r: r || (Math.random() < 0.7 ? 1 : 2), vy: vy || (10 + Math.random() * 12), ph: Math.random() * 6, life: 0 }); }
  function updBubbles(dt, t) {
    const wide = (X1() - X0()) / W;
    if (Math.random() < dt * 2.2) spawnBubble(Math.random() < 0.5 ? 20 + Math.random() * 40 : 260 + Math.random() * 50, 150 + Math.random() * 20);
    if (OX > 0 && Math.random() < dt * 2.2 * (wide - 1)) {
      const side = Math.random() < 0.5 ? X0() + Math.random() * OX : W + Math.random() * OX;
      spawnBubble(side, 150 + Math.random() * 20);
    }
    for (let i = bubbles.length - 1; i >= 0; i--) {
      const b = bubbles[i];
      b.y -= b.vy * dt; b.life += dt;
      b.x += Math.sin(t * 3 + b.ph) * dt * 4;
      if (b.y < Y0() - 4) bubbles.splice(i, 1);
    }
  }
  function drawBubbles() {
    for (const b of bubbles) {
      if (b.r <= 1) { px(b.x, b.y, C('#c9f4ff')); px(b.x + 1, b.y - 1, C('#ffffff')); }
      else {
        const R = b.r;
        for (let a = 0; a < Math.PI * 2; a += 0.35) px(b.x + Math.cos(a) * R, b.y + Math.sin(a) * R, C('#c9f4ff'));
        px(b.x - R * 0.4, b.y - R * 0.4, C('#ffffff'));
      }
    }
  }

  // tiny swimming fish skeletons in the distance
  const fishes = [{ x: 40, y: 40, v: 9 }, { x: 220, y: 58, v: -7 }, { x: 140, y: 26, v: 5 }];
  function drawFish(dt) {
    for (const f of fishes) {
      f.x += f.v * dt;
      if (f.x > X1() + 10) f.x = X0() - 10; if (f.x < X0() - 10) f.x = X1() + 10;
      const d = f.v > 0 ? 1 : -1, c = C('#d9f2f5'), y = f.y + Math.sin(f.x * 0.2) * 1;
      px(f.x + 3 * d, y, c); px(f.x + 2 * d, y - 1, c); px(f.x + 2 * d, y + 1, c); // head
      px(f.x + 3 * d, y, C('#2a4a5a'));
      for (let i = 1; i >= -3; i--) px(f.x + i * d, y, c);
      px(f.x, y - 1, c); px(f.x, y + 1, c); px(f.x - 2 * d, y - 1, c); px(f.x - 2 * d, y + 1, c);
      px(f.x - 4 * d, y - 1, c); px(f.x - 4 * d, y + 1, c);
    }
  }

  // ---------- turntable + cannon ----------
  function turntable(theta) {
    const { x, y, rx, ry } = TT;
    // shadow
    for (let dy = -6; dy <= 6; dy++) for (let dx = -46; dx <= 46; dx++)
      if ((dx * dx) / (46 * 46) + (dy * dy) / (36) <= 1) blendPx(x + dx, y + 7 + dy, C('#7a6440'), 0.35);
    // side wall
    for (let k = 6; k >= 1; k--) ell(x, y + k, rx, ry, k <= 2 ? C('#3d4152') : C('#6b3d1f'), true);
    ell(x, y + 6, rx, ry, C('#2c1a10'), true);
    for (let dx = -rx; dx <= rx; dx += 9) {
      const yy = y + ry * Math.sqrt(Math.max(0, 1 - (dx * dx) / (rx * rx)));
      line(x + dx, yy + 1, x + dx, yy + 4, C('#4e2b15'));
    }
    // top planks
    const c = Math.cos(-theta), s = Math.sin(-theta);
    const woods = [C('#b8773f'), C('#a96a33'), C('#c2834a'), C('#ad6d37')];
    for (let dy = -ry; dy <= ry; dy++) for (let dx = -rx; dx <= rx; dx++) {
      const e = (dx * dx) / (rx * rx) + (dy * dy) / (ry * ry);
      if (e > 1.02) continue;
      const X = x + dx, Y = y + dy;
      if (e > 0.82) { px(X, Y, dy < 0 ? C('#6a7088') : C('#454a5e')); continue; }
      const u = dx, v = dy * rx / ry;
      const pu = u * c - v * s, pv = u * s + v * c;
      const pl = Math.floor((pv + 200) / 8);
      let col = woods[pl & 3];
      if (((pv + 200) % 8) < 1) col = C('#6e3e1d');
      else if (((pu * 7 + pl * 13) | 0) % 23 === 0) col = C('#8f5528');
      px(X, Y, col);
    }
    // bolts on the rim
    for (let a = 0; a < Math.PI * 2; a += Math.PI / 6) {
      const bx = x + Math.cos(a + theta) * (rx - 3), by = y + Math.sin(a + theta) * (ry - 1.2);
      px(bx, by, C('#d6dae6'));
    }
  }

  const IRON = '#2f3247', IRON_L = '#4b5070', IRON_H = '#8a90b4', IRON_O = '#14131f';
  const BRASS = '#e0a93b', BRASS_H = '#ffe08a';

  function cannon(theta, charge, fire, t) {
    // fire: null or {p: 0..1 bulge travel, recoil: 0..1}
    const cx = TT.x, cy = TT.y - 7;
    const dirx = Math.cos(theta), diry = Math.sin(theta) * 0.42;
    const rec = fire ? fire.recoil * 4 : 0;
    const shake = charge > 0.75 && !fire ? (Math.random() - 0.5) * (charge - 0.75) * 4 : 0;
    const ox = cx - dirx * rec + shake, oy = cy - diry * rec;

    // cradle: wooden block on the turntable
    ell(TT.x, TT.y - 1, 13, 5, C('#4a2a14'));
    ell(TT.x, TT.y - 2, 12, 4, C('#7c4a24'));
    ell(TT.x - 2, TT.y - 3, 7, 2, C('#95603a'));
    const pxp = -diry, pyp = dirx; // perpendicular
    for (const sgn of [-1, 1]) {
      const wx = ox + pxp * 8 * sgn, wy = oy + pyp * 3 * sgn + 3;
      rect(wx - 2, wy - 3, 5, 6, C('#3b2110'));
      rect(wx - 1, wy - 2, 3, 4, C('#a0673a'));
    }

    const bubbleR = 4 + charge * 9 + (charge > 0 ? Math.sin(t * 9) * charge * 0.8 : 0);
    const prof = (s) => {
      if (s > 17) return 6;                 // muzzle lip
      if (s > 15) return 4.6;
      return 6 - (s + 8) * 0.06;            // gentle taper
    };
    const samples = [];
    for (let s = -8; s <= 18.5; s += 0.5) {
      let r = prof(s);
      if (fire && fire.p < 1) r += 3.5 * Math.exp(-((s - (-8 + fire.p * 27)) ** 2) / 6);
      const band = (s > -6 && s < -4.5) || (s > 5 && s < 6.5) || (s > 16.5);
      samples.push({ s, r, band });
    }
    // the swelling bubble at the back of the barrel
    const bR = fire ? Math.max(3, bubbleR * (1 - fire.p * 1.4)) : bubbleR;
    const back = { s: -8 - bR * 0.75, r: bR, bubble: true };
    samples.push(back);
    samples.sort((a, b) => (diry >= 0 ? a.s - b.s : b.s - a.s));

    const K = 1.3;
    const pos = (s) => [ox + dirx * s * K, oy + diry * s * K - 3];
    // outline pass
    for (const sm of samples) { sm.r *= K; const [x, y] = pos(sm.s); disc(x, y, sm.r + 1, C(IRON_O)); }
    // body pass, in depth order
    const hot = Math.max(0, (charge - 0.35) / 0.65);
    for (const sm of samples) {
      const [x, y] = pos(sm.s);
      if (sm.bubble) {
        const base = mixC(C('#3b3f5c'), C('#ff5a36'), hot * 0.85);
        disc(x, y, sm.r, base);
        disc(x - sm.r * 0.15, y + sm.r * 0.2, sm.r * 0.7, mixC(base, C('#ffcf6b'), hot * 0.5));
        disc(x - sm.r * 0.4, y - sm.r * 0.45, Math.max(1, sm.r * 0.28), C('#ffffff'));
        px(x - sm.r * 0.05, y - sm.r * 0.65, C('#ffffff'));
        continue;
      }
      disc(x, y, sm.r, C(sm.band ? BRASS : IRON));
      disc(x - sm.r * 0.25, y - sm.r * 0.35, sm.r * 0.45, C(sm.band ? BRASS_H : IRON_L));
      px(x - sm.r * 0.35, y - sm.r * 0.6, C(sm.band ? '#fff6d0' : IRON_H));
    }
    // muzzle opening when it faces us
    const [mx, my] = pos(18.5);
    if (diry > -0.05) { disc(mx + dirx * 0.5, my + diry, 4, C('#0b0a12')); px(mx + dirx, my + diry + 1, C('#2a2838')); }
    // fuse with a spark
    const [fx, fy] = pos(-4);
    line(fx, fy - 6, fx + 1, fy - 9, C('#7d5a32'));
    if (!fire) {
      const sp = Math.sin(t * 30) > 0;
      px(fx + 1, fy - 10, C(sp ? '#fff7b0' : '#ffb13d'));
      if (Math.random() < 0.5) px(fx + 1 + (Math.random() * 4 - 2), fy - 10 - Math.random() * 3, C('#ffe066'));
    }
    return { mx, my };
  }

  // ---------- skeletons ----------
  const BONE = '#f6f1e1', BONE_S = '#cfc6ad', OUT = '#2a2440', SOCK = '#1a1626';

  function skeleton(x, y, pose, t, color, phase) {
    // x,y = between the feet
    const bob = pose === 'idle' ? Math.round(Math.sin(t * 2 + phase) * 0.6) : 0;
    const jit = pose === 'panic' ? Math.round(Math.sin(t * 30 + phase)) * 0.6 : 0;
    const by = y - bob;
    const head = { x: x + jit, y: by - 24 };
    let arms;
    if (pose === 'panic') arms = [[-4, -16, -9, -21, -5, -28], [4, -16, 9, -21, 5, -28]];
    else if (pose === 'cheer') { const w = Math.sin(t * 14) * 1.5; arms = [[-4, -16, -8, -21, -9 + w, -27], [4, -16, 8, -21, 9 - w, -27]]; }
    else if (pose === 'wave') { const w = Math.sin(t * 10) * 2; arms = [[-4, -16, -7, -12, -7, -8], [4, -16, 8, -21, 10 + w, -26]]; }
    else arms = [[-4, -16, -7, -12, -7, -8], [4, -16, 7, -12, 7, -8]];
    const kneeOut = pose === 'panic' ? 2 + Math.round(Math.sin(t * 30 + phase)) : 4;
    const legs = [[-2, -8, -kneeOut, -4, -3, 0], [2, -8, kneeOut, -4, 3, 0]];

    const prims = [];
    const L = (x1, y1, x2, y2) => prims.push({ t: 'l', x1: x + x1, y1: by + y1, x2: x + x2, y2: by + y2 });
    const D = (cx, cy, r) => prims.push({ t: 'd', x: x + cx, y: by + cy, r });
    // spine, ribs, pelvis
    L(0, -17, 0, -9);
    L(-4, -15, 4, -15); L(-4, -13, 4, -13); L(-3, -11, 3, -11);
    D(-4.5, -15, 0.6); D(4.5, -15, 0.6); D(-4.5, -13, 0.6); D(4.5, -13, 0.6); D(-3.5, -11, 0.6); D(3.5, -11, 0.6);
    L(-3, -8, 3, -8); D(-3, -8, 1); D(3, -8, 1);
    for (const [a, b, c, d, e, f] of legs) { L(a, b, c, d); L(c, d, e, f); D(c, d, 1); D(a, b, 0.8); }
    for (const [a, b, c, d, e, f] of arms) { L(a, b, c, d); L(c, d, e, f); D(c, d, 1); D(e, f, 1.4); }
    // feet
    for (const s of [-1, 1]) { const fx = x + s * 3; prims.push({ t: 'r', x: fx - (s < 0 ? 3 : 0), y: by - 1, w: 4, h: 2 }); }

    // outline pass, then fill pass
    for (const p of prims) {
      if (p.t === 'l') line(p.x1, p.y1, p.x2, p.y2, C(OUT), 3);
      else if (p.t === 'd') disc(p.x, p.y, p.r + 1, C(OUT));
      else rect(p.x - 1, p.y - 1, p.w + 2, p.h + 2, C(OUT));
    }
    disc(head.x, head.y, 7, C(OUT));
    disc(head.x, head.y + 5, 4.5, C(OUT));
    for (const p of prims) {
      if (p.t === 'l') line(p.x1, p.y1, p.x2, p.y2, C(BONE), 1);
      else if (p.t === 'd') disc(p.x, p.y, p.r, C(BONE));
      else rect(p.x, p.y, p.w, p.h, C(BONE));
    }
    // skull
    disc(head.x, head.y, 6, C(BONE));
    disc(head.x, head.y + 5, 3.5, C(BONE));
    for (let i = -4; i <= 2; i++) px(head.x + 5, head.y + i, C(BONE_S));
    px(head.x + 4, head.y + 3, C(BONE_S)); px(head.x + 4, head.y + 4, C(BONE_S));
    // eyes
    const eyeY = head.y - 1;
    rect(head.x - 4, eyeY - 1, 3, 3, C(SOCK)); rect(head.x + 1, eyeY - 1, 3, 3, C(SOCK));
    if (pose !== 'panic') { px(head.x - 3, eyeY - 1, C('#ffffff')); px(head.x + 2, eyeY - 1, C('#ffffff')); }
    else { px(head.x - 3, eyeY, C('#ffffff')); px(head.x + 2, eyeY, C('#ffffff')); }
    px(head.x, head.y + 2, C(SOCK)); // nose
    // mouth
    if (pose === 'panic') { rect(head.x - 2, head.y + 4, 4, 3, C(SOCK)); }
    else { rect(head.x - 3, head.y + 4, 6, 2, C(SOCK)); px(head.x - 2, head.y + 6, C(SOCK)); px(head.x + 1, head.y + 6, C(SOCK)); rect(head.x - 1, head.y + 6, 2, 1, C(SOCK)); px(head.x - 1, head.y + 4, C(BONE)); px(head.x + 1, head.y + 4, C(BONE)); }
    // bandana in the player's colour
    const col = C(color || '#ff5c7a'), dark = mixC(col, C('#000000'), 0.35);
    rect(x - 4, by - 18, 8, 2, dark); rect(x - 3, by - 18, 6, 1, col);
    px(x + 4, by - 17, col); px(x + 5, by - 16, dark); px(x + 5, by - 17, col);
    rect(head.x - 6, head.y - 6, 12, 2, dark); rect(head.x - 5, head.y - 6, 10, 1, col);
    px(head.x - 6, head.y - 4, dark);
  }

  function bonePile(x, y, color) {
    const segs = [[-7, -1, -1, -3], [0, -2, 7, -1], [-4, 0, 4, -2], [-2, -4, 3, -5]];
    for (const [a, b, c, d] of segs) line(x + a, y + b, x + c, y + d, C(OUT), 3);
    for (const [a, b, c, d] of segs) { line(x + a, y + b, x + c, y + d, C(BONE), 1); disc(x + a, y + b, 1, C(BONE)); disc(x + c, y + d, 1, C(BONE)); }
    disc(x + 1, y - 7, 6, C(OUT)); disc(x + 1, y - 7, 5, C(BONE));
    rect(x - 2, y - 9, 2, 2, C(SOCK)); rect(x + 2, y - 9, 2, 2, C(SOCK)); px(x + 1, y - 5, C(SOCK));
    rect(x - 4, y - 12, 10, 1, C(color || '#888'));
  }

  function heart(x, y, full) {
    const m = ['.##.##.', '#######', '#######', '.#####.', '..###..', '...#...'];
    for (let j = 0; j < m.length; j++) for (let i = 0; i < 7; i++) if (m[j][i] === '#') {
      const edge = j === 0 || (m[j][i - 1] !== '#') || (m[j][i + 1] !== '#') || !m[j + 1] || m[j + 1][i] !== '#';
      px(x + i, y + j, full ? (edge ? C('#8c1430') : C('#ff3d5e')) : (edge ? C('#3a3550') : C('#6d6880')));
    }
    if (full) px(x + 1, y + 1, C('#ffc2cc'));
  }

  // ---------- particles ----------
  const parts = [];
  function burstBones(x, y, color) {
    for (let i = 0; i < 9; i++) {
      const a = -Math.PI / 2 + (Math.random() - 0.5) * 2.6;
      const sp = 40 + Math.random() * 50;
      parts.push({ k: i === 0 ? 'skull' : 'bone', x, y: y - 12, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, rot: Math.random() * 6, vr: (Math.random() - 0.5) * 16, ground: y - 1 + Math.random() * 6, life: 0, max: 1.6, color });
    }
    for (let i = 0; i < 20; i++) spawnBubble(x + (Math.random() - 0.5) * 16, y - 10 - Math.random() * 16, Math.random() < 0.5 ? 1 : 2, 20 + Math.random() * 30);
    for (let i = 0; i < 12; i++) {
      const a = Math.random() * Math.PI * 2, sp = 30 + Math.random() * 40;
      parts.push({ k: 'spark', x, y: y - 12, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp * 0.6, life: 0, max: 0.35 });
    }
  }
  function muzzleBlast(x, y, dx, dy) {
    for (let i = 0; i < 14; i++) {
      const a = Math.atan2(dy, dx) + (Math.random() - 0.5) * 1.4, sp = 20 + Math.random() * 40;
      parts.push({ k: 'puff', x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 6, r: 2 + Math.random() * 3, life: 0, max: 0.7 + Math.random() * 0.4 });
    }
    for (let i = 0; i < 10; i++) spawnBubble(x, y, Math.random() < 0.5 ? 1 : 2, 15 + Math.random() * 25);
  }
  function confetti(x, y) {
    const cols = ['#ffe066', '#7cf5ff', '#ff7ab6', '#9dff7a', '#ffffff'];
    for (let i = 0; i < 10; i++) {
      const a = -Math.PI / 2 + (Math.random() - 0.5) * 2, sp = 25 + Math.random() * 30;
      parts.push({ k: 'conf', x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, c: cols[i % cols.length], life: 0, max: 0.9 });
    }
  }
  function updParts(dt) {
    for (let i = parts.length - 1; i >= 0; i--) {
      const p = parts[i];
      p.life += dt;
      if (p.life > p.max) { parts.splice(i, 1); continue; }
      if (p.k === 'bone' || p.k === 'skull') {
        if (p.y < p.ground) { p.vy += 140 * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.rot += p.vr * dt; }
        else { p.y = p.ground; p.vx *= 0.8; p.vy = 0; p.vr *= 0.8; p.x += p.vx * dt; }
      } else if (p.k === 'puff') { p.x += p.vx * dt; p.y += p.vy * dt; p.vx *= 0.92; p.vy = p.vy * 0.92 - 10 * dt; }
      else { p.vy += 60 * dt; p.x += p.vx * dt; p.y += p.vy * dt; }
    }
  }
  function drawParts() {
    for (const p of parts) {
      if (p.k === 'bone') {
        const dx = Math.cos(p.rot) * 3, dy = Math.sin(p.rot) * 3;
        line(p.x - dx, p.y - dy, p.x + dx, p.y + dy, C(OUT), 3);
        line(p.x - dx, p.y - dy, p.x + dx, p.y + dy, C(BONE), 1);
        disc(p.x - dx, p.y - dy, 0.8, C(BONE)); disc(p.x + dx, p.y + dy, 0.8, C(BONE));
      } else if (p.k === 'skull') {
        disc(p.x, p.y, 6, C(OUT)); disc(p.x, p.y, 5, C(BONE));
        rect(p.x - 3, p.y - 2, 2, 2, C(SOCK)); rect(p.x + 1, p.y - 2, 2, 2, C(SOCK)); rect(p.x - 1, p.y + 2, 2, 1, C(SOCK));
      } else if (p.k === 'puff') {
        const f = p.life / p.max;
        disc(p.x, p.y, p.r * (1 + f), mixC(C('#ffffff'), C('#8fc6d8'), f));
      } else if (p.k === 'spark') {
        px(p.x, p.y, C(p.life < 0.15 ? '#ffffff' : '#ffd23f'));
      } else if (p.k === 'conf') {
        px(p.x, p.y, C(p.c)); px(p.x + 1, p.y, C(p.c));
      }
    }
  }

  // ---------- scene state ----------
  const S = {
    players: [], turn: null, charge: 0, theta: Math.PI / 2, targetTheta: Math.PI / 2,
    mode: 'menu', fire: null, ball: null, hidden: {}, poses: {}, t: 0,
    onFrame: null,
  };

  function seatPositions(n) {
    const out = [];
    for (let i = 0; i < n; i++) {
      let a;
      if (n === 1) a = Math.PI / 2;
      else if (n === 2) a = i === 0 ? Math.PI : 0;
      else a = Math.PI / 2 + (i * Math.PI * 2) / n + Math.PI / n;
      out.push({ x: RING.x + Math.cos(a) * RING.rx, y: RING.y + Math.sin(a) * RING.ry, a });
    }
    return out;
  }
  function seatOf(id) {
    const i = S.players.findIndex((p) => p.id === id);
    if (i < 0) return null;
    return seatPositions(S.players.length)[i];
  }
  function angleTo(id) {
    const s = seatOf(id);
    if (!s) return S.targetTheta;
    // screen-space angle back into ground-plane angle
    return Math.atan2((s.y - TT.y) / 0.42, s.x - TT.x);
  }

  function frame(dt) {
    S.t += dt;
    const t = S.t;
    B.set(bg);
    lightRays(t);
    drawFish(dt);
    kelp(t);
    updBubbles(dt, t);

    // rotate cannon toward the current player
    if (S.mode !== 'game') S.targetTheta = Math.PI / 2 + Math.sin(t * 0.5) * 1.4;
    else if (S.turn) S.targetTheta = angleTo(S.turn);
    let d = S.targetTheta - S.theta;
    while (d > Math.PI) d -= Math.PI * 2;
    while (d < -Math.PI) d += Math.PI * 2;
    S.theta += d * Math.min(1, dt * 9);

    // fire animation
    let fireState = null;
    if (S.fire) {
      S.fire.time += dt;
      const ft = S.fire.time;
      const p = Math.min(1, ft / 0.35);
      const recoil = ft > 0.35 ? Math.max(0, 1 - (ft - 0.35) / 0.3) : 0;
      fireState = { p, recoil };
      if (ft > 0.35 && !S.fire.launched) {
        S.fire.launched = true;
        S.ball = { from: null, to: seatOf(S.fire.target), time: 0, target: S.fire.target };
      }
      if (ft > 1.2) S.fire = null;
    }

    // draw order: things behind the turntable first
    const seats = seatPositions(S.players.length);
    const people = S.players.map((p, i) => ({ p, s: seats[i] }));
    const behind = people.filter((o) => o.s.y < TT.y), front = people.filter((o) => o.s.y >= TT.y);
    const drawPerson = (o) => {
      const { p, s } = o;
      if (!p.alive) { bonePile(s.x, s.y, p.color); return; }
      if (S.hidden[p.id] && S.hidden[p.id] > t) return;
      let pose = 'idle';
      if (S.poses[p.id] && S.poses[p.id].until > t) pose = S.poses[p.id].pose;
      else if (S.mode === 'game' && p.id === S.turn) pose = 'panic';
      skeleton(Math.round(s.x), Math.round(s.y), pose, t, p.color, s.a * 3);
    };
    const drawHearts = () => {
      if (S.mode !== 'game') return;
      for (const { p, s } of people) {
        if (!p.alive) continue;
        const n = Math.max(p.hearts, 0), mx = Math.max(p.maxHearts || n, n);
        const w = mx * 8 - 1;
        for (let k = 0; k < mx; k++) heart(Math.round(s.x - w / 2 + k * 8), Math.round(s.y + 3), k < n);
      }
    };
    behind.sort((a, b) => a.s.y - b.s.y).forEach(drawPerson);
    turntable(S.theta);
    const charge = S.mode === 'game' ? S.charge : 0.15 + 0.1 * Math.sin(t * 2);
    const m = cannon(S.theta, S.fire ? 0 : charge, fireState, t);
    if (S.fire && S.fire.launched && !S.fire.blasted) {
      S.fire.blasted = true;
      muzzleBlast(m.mx, m.my, Math.cos(S.theta), Math.sin(S.theta) * 0.42);
      if (S.ball) S.ball.from = { x: m.mx, y: m.my };
      if (window.CP_SFX) CP_SFX.boom();
    }
    front.sort((a, b) => a.s.y - b.s.y).forEach(drawPerson);

    // cannonball in flight
    if (S.ball && S.ball.from && S.ball.to) {
      S.ball.time += dt;
      const k = Math.min(1, S.ball.time / 0.3);
      const bx = S.ball.from.x + (S.ball.to.x - S.ball.from.x) * k;
      const by = S.ball.from.y + (S.ball.to.y - 14 - S.ball.from.y) * k - Math.sin(k * Math.PI) * 10;
      disc(bx, by, 4, C(IRON_O)); disc(bx, by, 3, C('#3a3d55')); px(bx - 1, by - 1, C(IRON_H));
      if (Math.random() < 0.7) spawnBubble(bx, by, 1, 5);
      if (k >= 1) {
        burstBones(S.ball.to.x, S.ball.to.y, (S.players.find((p) => p.id === S.ball.target) || {}).color);
        S.hidden[S.ball.target] = t + 1.7;
        if (S.onImpact) S.onImpact(S.ball.target);
        if (window.CP_SFX) CP_SFX.crunch();
        S.ball = null;
        shakeUntil = t + 0.35;
      }
    }

    updParts(dt);
    drawParts();
    drawHearts();
    drawBubbles();
    ctx.putImageData(img, 0, 0);
    if (shakeUntil > t) canvas.style.transform = `translate(${(Math.random() - 0.5) * 8}px, ${(Math.random() - 0.5) * 8}px)`;
    else canvas.style.transform = '';
    if (S.onFrame) S.onFrame();
  }
  let shakeUntil = 0;

  let last = 0;
  function loop(ts) {
    const dt = Math.min(0.05, (ts - (last || ts)) / 1000);
    last = ts;
    frame(dt);
    requestAnimationFrame(loop);
  }

  // Size the canvas to the whole window. The 320x180 play area is scaled to
  // fit (like before) and centered; the canvas just keeps going past it.
  function fit() {
    const vw = innerWidth, vh = innerHeight;
    const scale = Math.min(vw / W, vh / H);
    OX = Math.max(0, Math.ceil((vw / scale - W) / 2) + 1);
    OY = Math.max(0, Math.ceil((vh / scale - H) / 2) + 1);
    BW = W + OX * 2; BH = H + OY * 2;
    canvas.width = BW; canvas.height = BH;
    Object.assign(canvas.style, {
      width: BW * scale + 'px', height: BH * scale + 'px',
      left: (vw - BW * scale) / 2 + 'px', top: (vh - BH * scale) / 2 + 'px',
    });
    const stage = document.getElementById('stage');
    if (stage) { Object.assign(stage.style, { width: W * scale + 'px', height: H * scale + 'px' }); stage.style.setProperty('--u', scale + 'px'); }
    img = ctx.createImageData(BW, BH);
    buf = new Uint32Array(img.data.buffer);
    bg = new Uint32Array(BW * BH);
    B = bg; drawBackground(); B = buf;
  }

  const Scene = {
    W, H,
    init(cv) {
      canvas = cv;
      ctx = canvas.getContext('2d');
      fit();
      let t = null;
      addEventListener('resize', () => { clearTimeout(t); t = setTimeout(fit, 120); });
      requestAnimationFrame(loop);
    },
    setMode(m) { S.mode = m; if (m === 'menu') { S.players = []; S.turn = null; } },
    setPlayers(list) { S.players = list.map((p) => ({ ...p })); },
    setTurn(id) { S.turn = id; },
    setCharge(c) { S.charge = Math.max(0, Math.min(1, c)); },
    fire(target, onImpact) { S.turn = target; S.fire = { time: 0, target }; S.onImpact = onImpact; },
    pose(id, pose, secs) { S.poses[id] = { pose, until: S.t + (secs || 1) }; },
    confettiAt(id) { const s = seatOf(id); if (s) confetti(s.x, s.y - 20); },
    seat(id) { return seatOf(id); },
    onFrame(fn) { S.onFrame = fn; },
    isBusy() { return !!(S.fire || S.ball); },
  };
  window.CP_Scene = Scene;
})();
