'use strict';
/* Catalyst — shared helpers (adapted from Take One), saving, sound, XP, and the stop registry. */

const RM = !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
const $ = (s, r = document) => r.querySelector(s);
function el(tag, attrs, ...kids) {
  const e = document.createElement(tag);
  if (attrs) for (const k in attrs) {
    const v = attrs[k];
    if (v == null || v === false) continue;
    if (k === 'class') e.className = v;
    else if (k === 'html') e.innerHTML = v;
    else if (k === 'style') e.style.cssText = v;
    else if (k.slice(0, 2) === 'on') e.addEventListener(k.slice(2).toLowerCase(), v);
    else e.setAttribute(k, v === true ? '' : v);
  }
  for (const kid of kids.flat(9)) { if (kid == null || kid === false) continue; e.append(kid instanceof Node ? kid : document.createTextNode(String(kid))); }
  return e;
}
const NS = 'http://www.w3.org/2000/svg';
function sv(tag, attrs, parent) { const e = document.createElementNS(NS, tag); if (attrs) for (const k in attrs) e.setAttribute(k, attrs[k]); if (parent) parent.appendChild(e); return e; }
const wait = ms => new Promise(r => setTimeout(r, RM ? Math.min(ms, 40) : ms));
const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const pick = a => a[Math.floor(Math.random() * a.length)];
const rand = (lo, hi) => lo + Math.random() * (hi - lo);
const randInt = (lo, hi) => lo + Math.floor(Math.random() * (hi - lo + 1));
const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
const lerp = (a, b, t) => a + (b - a) * t;
const ease = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
const escH = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const STAR = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.2l2.95 6.1 6.7.92-4.88 4.66 1.2 6.62L12 17.3l-5.97 3.2 1.2-6.62L2.35 9.22l6.7-.92z"/></svg>';
const praise = () => pick(['Nailed it.', 'Bonded!', 'Perfect.', 'Yes.']);

/* coloured words for captions and questions:
   R = red (the key term / danger)  Y = yellow (highlight)  G = green (allowed / good)  B = blue  V = violet  O = orange */
const R = s => `<b class="r">${s}</b>`, Y = s => `<b class="y">${s}</b>`, G = s => `<b class="g">${s}</b>`, B = s => `<b class="b">${s}</b>`, V = s => `<b class="v">${s}</b>`, O = s => `<b class="o">${s}</b>`;
/* quiz helpers: mc(question, right, [wrongs], explanation); ck(question, right, [[wrong, why]...], againBeat, yesText) */
const mc = (q, right, wrongs, exp) => ({ type: 'mc', q, options: [{ html: right, ok: true }].concat(wrongs.map(w => typeof w === 'string' ? { html: w } : w)), exp });
const ck = (q, right, wrongs, again, yes) => ({ q, again, yes, options: [{ html: right, ok: true }].concat(wrongs.map(([html, why]) => ({ html, why }))) });

/* ── the course map. Stops register themselves with STOP({...}) from js/stops/<id>.js ── */
const REELS = [
  { n: 1, title: 'The rules', sub: 'Copyright, consent and the law', color: 'r', ids: ['copyright', 'cc', 'fairuse', 'defame', 'consent'] },
  { n: 2, title: 'The business', sub: 'Broadcasting, the FCC and media history', color: 'o', ids: ['fcc', 'history'] },
  { n: 3, title: 'The crew', sub: 'How a production runs, who does what, staying safe', color: 'y', ids: ['stages', 'crew', 'safety'] },
  { n: 4, title: 'The camera', sub: 'Shots, angles, moves and composition', color: 'b', ids: ['shots', 'angles', 'compose'] },
  { n: 5, title: 'Light & sound', sub: 'Lighting setups, chroma key, mics and levels', color: 'v', ids: ['light', 'audio'] },
  { n: 6, title: 'The story', sub: 'Research, scripts, storyboards and interviews', color: 'g', ids: ['writing', 'interview'] },
  { n: 7, title: 'The show', sub: 'The studio, the switcher and being on camera', color: 'r', ids: ['studio', 'oncam'] },
  { n: 8, title: 'The edit', sub: 'Files, editing and finishing', color: 'b', ids: ['files', 'edit'] }
];
const ORDER = REELS.flatMap(r => r.ids);
const STOPS = {};   /* id → stop */
/* a stop: { id, title, blurb, icon (a PROPS kind for the map tile), game (GAMES id),
             scenes: () => [scene...], quiz: [mc...], exam: [mc...] (extra exam-only questions),
             terms: [[term, plain definition]...] (for the cheat sheet) } */
function STOP(s) { STOPS[s.id] = s; }
const GAMES = {};   /* each game file: GAMES[id] = { title, tagline, how: [...], preview(S), run(area, api) } */

/* ── saved progress ── */
const KEY = 'catalyst-v1';
const state = { xp: 0, sound: true, learn: {}, study: { best: 0, missed: [] } };
try { const raw = localStorage.getItem(KEY); if (raw) { const s = JSON.parse(raw); Object.assign(state, s); state.learn = s.learn || {}; state.study = Object.assign({ best: 0, missed: [] }, s.study); } } catch (e) { /* private window: play without saving */ }
let saveT = 0;
function save() { clearTimeout(saveT); saveT = setTimeout(() => { try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) {} }, 300); }
const lvlState = id => (state.levels[id] = state.levels[id] || { watch: false, play: 0, quiz: 0 });

/* ── sound: synthesized, but built to sound like real things (wood, paper, a slate, a shutter) ── */
const Sound = (() => {
  let ctx = null, out, room, noiseBuf;
  function init() {
    if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return true; }
    try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { return false; }
    const comp = ctx.createDynamicsCompressor(); comp.threshold.value = -20; comp.ratio.value = 3; comp.attack.value = .003; comp.release.value = .15;
    out = ctx.createGain(); out.gain.value = .85; out.connect(comp).connect(ctx.destination);
    const len = Math.floor(ctx.sampleRate * .55), ir = ctx.createBuffer(2, len, ctx.sampleRate);
    for (let ch = 0; ch < 2; ch++) { const d = ir.getChannelData(ch); for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3.5); }
    room = ctx.createConvolver(); room.buffer = ir;
    const wet = ctx.createGain(); wet.gain.value = .16; room.connect(wet).connect(out);
    noiseBuf = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
    const nd = noiseBuf.getChannelData(0); for (let i = 0; i < nd.length; i++) nd[i] = Math.random() * 2 - 1;
    return true;
  }
  const on = () => state.sound && init();
  const noise = () => { const s = ctx.createBufferSource(); s.buffer = noiseBuf; return s; };
  const env = (g, t, a, peak, dec) => { g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(peak, t + a); g.gain.exponentialRampToValueAtTime(.0001, t + a + dec); };
  const route = (node, wet = true) => { node.connect(out); if (wet) node.connect(room); };
  function bar(f, t, vol, dec) {
    [[1, 1, dec], [3.98, .22, dec * .32], [9.92, .06, dec * .14]].forEach(([r, v, d]) => {
      const o = ctx.createOscillator(), g = ctx.createGain();
      o.type = 'sine'; o.frequency.value = f * r; env(g, t, .003, vol * v, d);
      o.connect(g); route(g); o.start(t); o.stop(t + d + .1);
    });
    burst(t, Math.min(9000, f * 5), 2.5, vol * .5, .018, false);
  }
  function burst(t, freq, q, vol, dec, wet = true, type = 'bandpass') {
    const n = noise(), f = ctx.createBiquadFilter(), g = ctx.createGain();
    f.type = type; f.frequency.value = freq; f.Q.value = q; env(g, t, .001, vol, dec);
    n.connect(f).connect(g); route(g, wet); n.start(t, Math.random() * .5); n.stop(t + dec + .05);
  }
  function thump(t, f0, f1, vol, dec) {
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.type = 'sine'; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + dec);
    env(g, t, .002, vol, dec); o.connect(g); route(g); o.start(t); o.stop(t + dec + .05);
  }
  const STEPS = [0, 2, 4, 7, 9, 12, 14, 16, 19, 21, 24];
  const note = s => 523.25 * Math.pow(2, s / 12);
  let streak = 0;
  const T = () => ctx.currentTime + .005;
  return {
    good() { if (!on()) return; streak++; const t = T(), k = STEPS[Math.min(STEPS.length - 1, streak - 1)]; bar(note(k), t, .2, .42); bar(note(k + 7), t + .075, .17, .6); },
    bad() {
      if (!on()) return; streak = 0;
      const t = T(), o = ctx.createOscillator(), g = ctx.createGain(), lp = ctx.createBiquadFilter();
      o.type = 'triangle'; o.frequency.setValueAtTime(185, t); o.frequency.exponentialRampToValueAtTime(128, t + .14);
      lp.type = 'lowpass'; lp.frequency.value = 900; env(g, t, .004, .3, .16); o.connect(lp).connect(g); route(g); o.start(t); o.stop(t + .25);
      burst(t, 700, .7, .12, .04, false, 'lowpass');
    },
    /* a light tick, for taps and selections */
    tap() { if (!on()) return; const t = T(); burst(t, 2600, .7, .09, .012, false, 'highpass'); const o = ctx.createOscillator(), og = ctx.createGain(); o.frequency.value = 1700; env(og, t, .001, .035, .02); o.connect(og); route(og, false); o.start(t); o.stop(t + .05); },
    pop() { if (on()) bar(note(pick([4, 7, 9, 12])), T(), .1, .25); },
    soft() { if (on()) bar(note(4), T(), .12, .5); },
    /* the clapperboard: two hard wooden sticks */
    clap() { if (!on()) return; const t = T(); burst(t, 1800, 1.2, .5, .05); burst(t, 600, 1, .35, .07); thump(t, 220, 90, .25, .08); },
    /* a rubber stamp hitting paper */
    stamp() { if (!on()) return; const t = T(); thump(t, 140, 55, .5, .16); burst(t, 900, .8, .25, .06); },
    /* a camera shutter: two quick mechanical clicks */
    shutter() { if (!on()) return; const t = T(); burst(t, 3500, 1.5, .25, .02, false); burst(t + .07, 2400, 1.5, .2, .03, false); },
    /* air moving: transitions, swipes */
    whoosh(up = true) {
      if (!on()) return; const t = T(), n = noise(), bp = ctx.createBiquadFilter(), g = ctx.createGain();
      bp.type = 'bandpass'; bp.Q.value = 1.2; bp.frequency.setValueAtTime(up ? 500 : 2600, t); bp.frequency.exponentialRampToValueAtTime(up ? 2800 : 500, t + .26);
      g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(.14, t + .08); g.gain.exponentialRampToValueAtTime(.0001, t + .3);
      n.connect(bp).connect(g); route(g); n.start(t, Math.random() * .4); n.stop(t + .35);
    },
    /* a paper sheet sliding in */
    paper() { if (!on()) return; const t = T(); const n = noise(), bp = ctx.createBiquadFilter(), g = ctx.createGain(); bp.type = 'bandpass'; bp.Q.value = 1.1; bp.frequency.setValueAtTime(900, t); bp.frequency.exponentialRampToValueAtTime(3200, t + .2); g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(.13, t + .035); g.gain.exponentialRampToValueAtTime(.0001, t + .24); n.connect(bp).connect(g); route(g); n.start(t, Math.random() * .4); n.stop(t + .3); },
    /* a little bubbly blip when a character speaks */
    talk() { if (!on()) return; const t = T(), f = rand(380, 520); const o = ctx.createOscillator(), g = ctx.createGain(); o.type = 'sine'; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(f * 1.35, t + .06); env(g, t, .004, .045, .07); o.connect(g); route(g, false); o.start(t); o.stop(t + .1); },
    /* a gavel: one sharp knock on wood */
    knock() { if (!on()) return; const t = T(); thump(t, 320, 160, .35, .07); burst(t, 1300, 2, .3, .03); },
    /* the TV "beep" over bad language, and the on-air buzz */
    beep() { if (!on()) return; const t = T(), o = ctx.createOscillator(), g = ctx.createGain(); o.type = 'sine'; o.frequency.value = 1000; g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(.06, t + .01); g.gain.setValueAtTime(.06, t + .35); g.gain.exponentialRampToValueAtTime(.0001, t + .4); o.connect(g); route(g, false); o.start(t); o.stop(t + .45); },
    win() { if (!on()) return; const t = T() + .005; [0, 4, 7, 12, 16].forEach((s, i) => bar(note(s), t + i * .085, .16, .7)); bar(note(24), t + .5, .09, 1.1); },
    /* chord stinger for big reveals */
    sting() { if (!on()) return; const t = T(); [0, 7, 12, 16].forEach(s => bar(note(s - 12), t, .1, 1)); },
    tick() { if (!on()) return; burst(T(), 4200, 2, .04, .01, false); },
    resetStreak() { streak = 0; }
  };
})();

/* ── XP and ranks ── */
const RANKS = ['Lab Rookie', 'Beaker Washer', 'Bunsen Lighter', 'Lab Partner', 'Titrator', 'Lab Tech', 'Chemist', 'Lead Chemist', 'Professor', 'Nobel Laureate'];
const PER_RANK = 120;
function renderHUD() {
  const r = Math.min(RANKS.length - 1, Math.floor(state.xp / PER_RANK));
  $('#rank').textContent = RANKS[r];
  $('#xpFill').style.width = (r === RANKS.length - 1 ? 100 : (state.xp % PER_RANK) / PER_RANK * 100) + '%';
  $('#xpNum').textContent = state.xp + ' XP';
  const sb = $('#soundBtn');
  sb.setAttribute('aria-pressed', String(state.sound));
  sb.setAttribute('aria-label', state.sound ? 'Sound on' : 'Sound off');
  sb.innerHTML = state.sound
    ? '<svg viewBox="0 0 24 24"><path d="M4 9v6h4l5 4V5L8 9z"/><path d="M16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12"/></svg>'
    : '<svg viewBox="0 0 24 24"><path d="M4 9v6h4l5 4V5L8 9z"/><path d="M17 9.5l5 5M22 9.5l-5 5"/></svg>';
}
function award(n, target) {
  if (!n) return;
  const before = Math.floor(state.xp / PER_RANK);
  state.xp += n;
  floatXP(target, n);
  if (Math.floor(state.xp / PER_RANK) > before && before < RANKS.length - 1) { toast(`Promoted: ${RANKS[Math.min(RANKS.length - 1, before + 1)]}`); Sound.win(); }
  renderHUD(); save();
}
function floatXP(target, n) {
  const r = target && target.getBoundingClientRect ? target.getBoundingClientRect() : { left: innerWidth / 2, top: innerHeight / 2, width: 0 };
  const s = el('span', { class: 'xpfloat' }, '+' + n + ' XP');
  s.style.left = (r.left + r.width / 2) + 'px'; s.style.top = Math.max(70, r.top - 8) + 'px';
  document.body.append(s); setTimeout(() => s.remove(), 1000);
}
function toast(msg) { const t = el('div', { class: 'toast', role: 'status' }, msg); document.body.append(t); setTimeout(() => t.remove(), 2700); }
function shake(node) { if (!node || RM) return; node.classList.remove('shake'); void node.offsetWidth; node.classList.add('shake'); setTimeout(() => node.classList.remove('shake'), 420); }
function confetti() {
  if (RM) return;
  const c = $('#confetti'), g = c.getContext('2d'), dpr = window.devicePixelRatio || 1;
  c.width = innerWidth * dpr; c.height = innerHeight * dpr; g.setTransform(dpr, 0, 0, dpr, 0, 0);
  const cols = ['#ffcc33', '#ff4f5e', '#4ee39b', '#5aa9ff', '#b18cff', '#ff8a3d'];
  const parts = Array.from({ length: 150 }, () => {
    const a = -Math.PI / 2 + (Math.random() - .5) * 2.3, sp = 7 + Math.random() * 10;
    return { x: innerWidth / 2 + (Math.random() - .5) * 120, y: innerHeight * .42, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, r: Math.random() * 6.3, vr: (Math.random() - .5) * .35, w: 6 + Math.random() * 7, h: 4 + Math.random() * 5, col: pick(cols) };
  });
  const t0 = performance.now();
  (function frame(now) {
    const t = now - t0; g.clearRect(0, 0, innerWidth, innerHeight);
    for (const p of parts) { p.vy += .32; p.vx *= .985; p.x += p.vx; p.y += p.vy; p.r += p.vr; g.save(); g.translate(p.x, p.y); g.rotate(p.r); g.globalAlpha = Math.max(0, 1 - t / 2200); g.fillStyle = p.col; g.fillRect(-p.w / 2, -p.h / 2, p.w, p.h); g.restore(); }
    if (t < 2300) requestAnimationFrame(frame); else g.clearRect(0, 0, innerWidth, innerHeight);
  })(t0);
}
const starsHTML = (n, max = 3) => Array.from({ length: max }, (_, i) => STAR.replace('<svg', `<svg class="${i < n ? 'on' : ''}" style="animation-delay:${200 + i * 180}ms"`)).join('');
