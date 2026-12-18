'use strict';
/* Catalyst — chemistry pieces for the cartoon stage: lab props, a lab set, atoms with orbiting electrons,
   nuclide notation, particle boxes, radiation, a mini periodic table and an energy-level ladder.
   Bench props are drawn with their BASE at y = 0, so put them on the counter at y = COUNTER. */

const COUNTER = 250;
const SYM = ['', 'H', 'He', 'Li', 'Be', 'B', 'C', 'N', 'O', 'F', 'Ne', 'Na', 'Mg', 'Al', 'Si', 'P', 'S', 'Cl', 'Ar', 'K', 'Ca', 'Sc', 'Ti', 'V', 'Cr', 'Mn', 'Fe', 'Co', 'Ni', 'Cu', 'Zn', 'Ga', 'Ge', 'As', 'Se', 'Br', 'Kr'];
/* group number for elements 1–36 */
const GROUP = z => z === 1 ? 1 : z === 2 ? 18 : z <= 10 ? (z <= 4 ? z - 2 : z + 8) : z <= 18 ? (z <= 12 ? z - 10 : z) : z - 18;
const PERIOD = z => z <= 2 ? 1 : z <= 10 ? 2 : z <= 18 ? 3 : 4;

/* ── sets ── */
SETS.lab = () => `<defs><linearGradient id="g-lab" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#10232b"/><stop offset="1" stop-color="#173540"/></linearGradient></defs>
<rect width="640" height="360" fill="url(#g-lab)"/>
<path d="M0 60 H640 M0 120 H640 M0 180 H640 M80 0 V250 M200 0 V250 M320 0 V250 M440 0 V250 M560 0 V250" class="lab-tile"/>
<rect x="30" y="74" width="200" height="8" rx="2" class="lab-shelf"/>
<g class="lab-jars"><rect x="44" y="40" width="22" height="34" rx="4" style="fill:#3fbf7f"/><rect x="74" y="48" width="18" height="26" rx="4" style="fill:#5aa9ff"/><path d="M104 74 L110 52 L110 40 L118 40 L118 52 L124 74 Z" style="fill:#ff8a3d"/><rect x="134" y="44" width="24" height="30" rx="4" style="fill:#b18cff"/><rect x="166" y="54" width="16" height="20" rx="4" style="fill:#ffcc33"/><rect x="190" y="38" width="26" height="36" rx="4" style="fill:#ff4f5e"/></g>
<g class="lab-sign" transform="translate(520 70)"><rect x="-52" y="-30" width="104" height="60" rx="8"/><path d="M-30 14 L-18 -10 L-6 14 Z M18 -10 a10 10 0 1 0 .1 0" class="lab-sign-i"/><text y="24" text-anchor="middle">GOGGLES ON</text></g>
<rect x="0" y="${COUNTER}" width="640" height="10" class="counter-top"/><rect x="0" y="${COUNTER + 10}" width="640" height="${360 - COUNTER - 10}" class="counter"/>
<path d="M0 ${COUNTER + 40} H640" class="counter-line"/>`;
SETS.board = () => `<rect width="640" height="360" class="board"/><rect x="10" y="10" width="620" height="340" rx="10" class="board-in"/>`;
SETS.space = () => `<rect width="640" height="360" class="space"/>` + Array.from({ length: 46 }, (_, i) => `<circle cx="${(i * 137.5) % 640}" cy="${(i * 71.3 + 13) % 360}" r="${i % 5 === 0 ? 1.6 : .9}" class="star-dot" style="animation-delay:${(i % 7) * .4}s"/>`).join('');

/* ── props (bench props: base at y = 0) ── */
Object.assign(PROPS, {
  beaker: (o = {}) => {
    const w = o.w || 50, h = o.h || 64, L = Math.max(0, h * (o.lvl == null ? .5 : o.lvl));
    return `<path d="M${-w / 2} ${-h} L${-w / 2} -5 Q${-w / 2} 0 ${-w / 2 + 5} 0 L${w / 2 - 5} 0 Q${w / 2} 0 ${w / 2} -5 L${w / 2} ${-h}" class="glass"/>` +
      (L ? `<path d="M${-w / 2 + 3} ${-L} L${w / 2 - 3} ${-L} L${w / 2 - 3} -5 Q${w / 2 - 3} -3 ${w / 2 - 7} -3 L${-w / 2 + 7} -3 Q${-w / 2 + 3} -3 ${-w / 2 + 3} -5 Z" class="liq" style="fill:${o.liq || '#5aa9ff'}"/>` : '') +
      `<path d="M${-w / 2 - 5} ${-h} L${w / 2 + 2} ${-h}" class="ink-line"/><path d="M${w / 2 - 12} ${-h * .75} h8 M${w / 2 - 12} ${-h * .5} h8 M${w / 2 - 12} ${-h * .25} h8" class="grad"/>` +
      (o.text ? `<text y="${-h - 10}" text-anchor="middle" class="prop-t">${escH(o.text)}</text>` : '');
  },
  flask: (o = {}) => `<path d="M-9 -78 L-9 -48 L-32 -6 Q-34 0 -27 0 L27 0 Q34 0 32 -6 L9 -48 L9 -78" class="glass"/>` +
    `<path d="M-22 -22 L22 -22 L30 -6 Q31 -3 27 -3 L-27 -3 Q-31 -3 -30 -6 Z" class="liq" style="fill:${o.liq || '#4ee39b'}"/><path d="M-13 -78 L13 -78" class="ink-line"/>`,
  burner: (o = {}) => `<rect x="-26" y="-8" width="52" height="8" rx="3" class="f-metal"/><rect x="-7" y="-58" width="14" height="52" rx="2" class="f-metal"/><rect x="-10" y="-26" width="20" height="8" rx="2" class="f-ink"/>` +
    (o.on === false ? '' : `<g class="flame"><path d="M0 -112 Q-16 -84 -9 -66 Q-4 -58 0 -58 Q4 -58 9 -66 Q16 -84 0 -112 Z" class="flame-o"/><path d="M0 -94 Q-8 -76 -4 -66 Q0 -61 4 -66 Q8 -76 0 -94 Z" class="flame-i"/></g>`),
  bottle: (o = {}) => `<path d="M-20 -64 Q-20 -76 -9 -78 L-9 -92 L9 -92 L9 -78 Q20 -76 20 -64 L20 -4 Q20 0 16 0 L-16 0 Q-20 0 -20 -4 Z" class="bottle"/><rect x="-11" y="-100" width="22" height="10" rx="2" class="${o.open ? 'cap-off' : 'f-ink'}"/>` +
    `<rect x="-17" y="-56" width="34" height="38" rx="3" class="f-paper"/><text y="-42" text-anchor="middle" class="label-t">${escH(o.text || 'ETHANOL')}</text>` +
    (o.hazard !== false ? `<g transform="translate(0 -28)"><path d="M0 -8 L8 0 L0 8 L-8 0 Z" class="f-red"/><path d="M0 4 Q-4 0 -1 -4 Q0 -1 2 -3 Q4 1 0 4 Z" class="f-white" style="stroke:none"/></g>` : ''),
  clipboard: (o = {}) => `<rect x="-34" y="-46" width="68" height="92" rx="6" class="f-wood"/><rect x="-28" y="-38" width="56" height="78" rx="3" class="f-paper"/><rect x="-14" y="-50" width="28" height="12" rx="3" class="f-metal"/>` +
    `<text x="0" y="-24" text-anchor="middle" class="label-t">${escH(o.text || 'PROCEDURE')}</text>` + [0, 1, 2, 3, 4].map(i => `<text x="-23" y="${-10 + i * 11}" class="clip-n">${i + 1}</text><path d="M-15 ${-13 + i * 11} h${28 - (i % 2) * 8}" class="clip-l"/>`).join(''),
  sink: () => `<rect x="-60" y="-26" width="120" height="26" rx="4" class="f-metal"/><path d="M-50 -26 L-46 -6 L46 -6 L50 -26" class="sink-in"/><path d="M-6 -26 L-6 -98 Q-6 -112 10 -112 L34 -112 L34 -100" class="faucet"/><rect x="-14" y="-40" width="16" height="8" rx="3" class="f-blue"/>`,
  water: () => `<path d="M0 0 L0 70" class="stream"/>`,
  shards: () => `<path d="M-30 0 L-22 -12 L-14 0 Z M-6 0 L2 -16 L8 0 Z M14 0 L24 -9 L30 0 Z M-18 -2 L-12 -6 L-8 -1 Z" class="shard"/>`,
  broom: () => `<path d="M0 -150 L0 -40" class="handle"/><path d="M-22 0 L-12 -40 L12 -40 L22 0 Z" class="f-yellow"/><path d="M-12 0 L-6 -36 M0 0 L0 -36 M12 0 L6 -36" class="ink-line" style="stroke-width:1.6"/>`,
  dustpan: () => `<path d="M-30 0 L-24 -26 L24 -26 L30 0 Z" class="f-blue"/><rect x="-8" y="-40" width="16" height="16" rx="3" class="f-blue"/>`,
  glassbox: () => `<rect x="-38" y="-70" width="76" height="70" rx="4" class="glassbox"/><rect x="-30" y="-56" width="60" height="22" rx="3" class="f-paper"/><text y="-48" text-anchor="middle" class="label-t sm">BROKEN</text><text y="-38" text-anchor="middle" class="label-t sm">GLASS</text>`,
  trash: () => `<path d="M-26 -64 L26 -64 L20 0 L-20 0 Z" class="f-ink"/><rect x="-30" y="-72" width="60" height="9" rx="3" class="f-metal"/><path d="M-10 -54 L-8 -10 M0 -54 V-10 M10 -54 L8 -10" class="ink-line" style="stroke:#55505f"/>`,
  magnet: () => `<path d="M-30 30 L-30 -2 A30 30 0 0 1 30 -2 L30 30 L14 30 L14 -2 A14 14 0 0 0 -14 -2 L-14 30 Z" class="f-red"/><rect x="-30" y="22" width="16" height="12" class="f-metal"/><rect x="14" y="22" width="16" height="12" class="f-metal"/>`,
  funnel: () => `<path d="M-40 -60 L40 -60 L8 -20 L8 0 L-8 0 L-8 -20 Z" class="glass"/><path d="M-32 -56 L32 -56 L4 -22 L-4 -22 Z" class="filter"/>`,
  strip: (o = {}) => `<rect x="-22" y="-150" width="44" height="150" rx="3" class="f-paper"/><path d="M-22 -24 H22" class="pencil"/>` + (o.dots === false ? '' : `<circle cx="0" cy="-24" r="7" class="ink-dot"/>`),
  still: () => `<path d="M-120 -50 a30 30 0 1 0 60 0 a30 30 0 1 0 -60 0 Z" class="glass"/><path d="M-110 -40 a20 22 0 0 0 40 0 Z" class="liq" style="fill:#c98e66"/><path d="M-96 -78 L-96 -96 L-84 -96 L-84 -78" class="glass"/>` +
    `<path d="M-90 -92 L40 -40" class="tube"/><path d="M-40 -84 L30 -56 L22 -36 L-48 -64 Z" class="condenser"/><path d="M-30 -86 L-34 -96 M14 -68 L18 -58" class="ink-line" style="stroke:#5aa9ff"/>` +
    `<path d="M30 -36 L30 0 L70 0 L70 -36" class="glass"/><rect x="33" y="-14" width="34" height="11" class="liq" style="fill:#8fd3ff"/>`,
  ice: () => `<rect x="-24" y="-46" width="46" height="46" rx="7" class="ice"/><path d="M-16 -38 L-6 -38 M-16 -30 L-12 -30" class="ink-line" style="stroke:#fff;stroke-width:2.6"/>`,
  puddle: () => `<ellipse cx="0" cy="-3" rx="42" ry="7" class="puddle"/>`,
  butter: (o = {}) => o.melted ? `<path d="M-40 0 Q-30 -10 -10 -8 Q10 -12 30 -6 Q44 -2 40 0 Z" class="f-yellow2"/>` : `<path d="M-30 0 L-22 -26 L34 -26 L30 0 Z" class="f-yellow2"/><path d="M-30 0 L-22 -26 L-14 0 Z" class="f-yellow"/>`,
  apple: (o = {}) => `<path d="M0 -50 Q-30 -62 -32 -32 Q-32 -2 -12 0 Q-4 -4 0 -2 Q4 -4 12 0 Q32 -2 32 -32 Q30 -62 0 -50 Z" class="f-red"/>` +
    (o.cut ? `<path d="M-2 -48 L-2 -2 Q-24 -4 -26 -28 Q-24 -50 -2 -48 Z" class="${o.brown ? 'apple-brown' : 'apple-in'}"/>` : '') + `<path d="M0 -50 L4 -62" class="ink-line"/><path d="M4 -58 Q16 -66 20 -56 Q10 -52 4 -58 Z" class="f-leaf"/>`,
  nail: (o = {}) => `<rect x="-50" y="-10" width="92" height="10" rx="2" class="${o.rust ? 'rust' : 'f-metal'}"/><path d="M42 -10 L56 -5 L42 0 Z" class="${o.rust ? 'rust' : 'f-metal'}"/><rect x="-56" y="-16" width="8" height="22" rx="2" class="${o.rust ? 'rust' : 'f-metal'}"/>` +
    (o.rust ? `<circle cx="-20" cy="-6" r="4" class="rust2"/><circle cx="10" cy="-4" r="3" class="rust2"/><circle cx="30" cy="-7" r="3.5" class="rust2"/>` : ''),
  paper: (o = {}) => o.shred ? [-18, -9, 0, 9, 18].map((x, i) => `<rect x="${x - 3}" y="${-40 + (i % 2) * 6}" width="6" height="${34 + (i % 3) * 4}" class="f-paper" transform="rotate(${(i - 2) * 6} ${x} -20)"/>`).join('') : `<rect x="-24" y="-60" width="48" height="60" rx="2" class="f-paper"/><path d="M-16 -46 h32 M-16 -36 h32 M-16 -26 h22" class="clip-l"/>`,
  fire: () => `<g class="flame"><path d="M0 -70 Q-30 -36 -18 -12 Q-8 0 0 0 Q8 0 18 -12 Q30 -36 0 -70 Z" class="flame-o"/><path d="M0 -44 Q-12 -24 -6 -10 Q0 -4 6 -10 Q12 -24 0 -44 Z" class="flame-i"/></g><path d="M-26 0 L26 -8 M-26 -8 L26 0" class="log"/>`,
  sheet: (o = {}) => `<rect x="-5" y="-60" width="10" height="120" rx="2" class="${o.kind === 'foil' ? 'foil' : o.kind === 'lead' ? 'lead' : 'f-paper'}" ${o.kind === 'lead' ? 'transform="scale(3,1)"' : ''}/>`,
  source: () => `<rect x="-26" y="-22" width="52" height="44" rx="8" class="f-ink"/><circle cx="0" cy="0" r="12" class="f-yellow"/><path d="M0 0 L6 -10 A12 12 0 0 1 12 0 Z M0 0 L-12 0 A12 12 0 0 1 -6 -10 Z M0 0 L-6 10 A12 12 0 0 0 6 10 Z" class="f-ink" style="stroke:none"/><circle r="3" class="f-ink" style="stroke:none"/>`,
  sun: () => `<circle r="34" class="f-sun"/><g class="sun-rays">${Array.from({ length: 12 }, (_, i) => `<path d="M0 -44 L0 -56" transform="rotate(${i * 30})" class="ink-line" style="stroke:#ffd34d"/>`).join('')}</g>`
});
['broom', 'trash', 'glassbox'].forEach(k => FLOOR_PROPS.add(k));

/* ── helpers that build markup ── */
function nucleusSVG(p, n, r = 5) {
  /* pack protons (red) and neutrons (grey) in a sunflower spiral, mixed */
  const tot = p + n; let s = '';
  if (tot > 40) return `<circle r="${r * 5.2}" class="nuc-blob"/><text y="5" text-anchor="middle" class="nuc-t">${p}p⁺ ${n}n</text>`;
  const kinds = []; for (let i = 0; i < tot; i++) kinds.push(i % 2 === 0 ? (kinds.filter(k => k === 'p').length < p ? 'p' : 'n') : (kinds.filter(k => k === 'n').length < n ? 'n' : 'p'));
  for (let i = tot - 1; i >= 0; i--) { const a = i * 2.39996, d = Math.sqrt(i) * r * 1.15; s += `<circle cx="${(Math.cos(a) * d).toFixed(1)}" cy="${(Math.sin(a) * d).toFixed(1)}" r="${r}" class="${kinds[i] === 'p' ? 'proton' : 'neutron'}"/>`; }
  return s;
}
const SHELL_R = [0, 40, 62, 84, 106];
function atomSVG(o) {
  let s = '';
  const shells = o.shells || [];
  shells.forEach((c, k) => {
    const R = (o.r0 || 0) + SHELL_R[k + 1];
    s += `<circle r="${R}" class="shell${o.hiShell === k ? ' hi' : ''}"/>`;
    if (c) {
      s += `<g class="orbit" style="animation-duration:${10 + k * 6}s;${k % 2 ? 'animation-direction:reverse' : ''}">`;
      for (let i = 0; i < c; i++) { const a = (i / c) * Math.PI * 2 - Math.PI / 2 + k * .4; s += `<circle cx="${(Math.cos(a) * R).toFixed(1)}" cy="${(Math.sin(a) * R).toFixed(1)}" r="5.5" class="electron${o.hiShell === k ? ' hi' : ''}"/>`; }
      s += `</g>`;
    }
  });
  s += `<g class="nucleus">${nucleusSVG(o.p, o.n == null ? o.p : o.n, o.pr || 5)}</g>`;
  if (o.sym) s += `<g transform="translate(0 ${-(o.r0 || 0) - SHELL_R[Math.max(1, shells.length)] - 16})"><rect x="-34" y="-15" width="68" height="26" rx="9" class="atom-tag"/><text y="4" text-anchor="middle" class="atom-tag-t">${escH(o.sym)}</text></g>`;
  if (o.badge) {
    const e = shells.reduce((a, b) => a + b, 0), c = o.p - e, R = (o.r0 || 0) + SHELL_R[Math.max(1, shells.length)];
    s += `<g class="charge ${c > 0 ? 'pos' : c < 0 ? 'neg' : 'zero'}" transform="translate(${R * .78} ${-R * .78})"><circle r="19"/><text y="6" text-anchor="middle">${c === 0 ? '0' : (c > 0 ? '+' : '−') + Math.abs(c)}</text></g>`;
  }
  return s;
}
/* ⁴₂He style notation: big symbol, mass on top-left, atomic number bottom-left */
function nucSVG(sym, A, Z, size = 30) {
  const k = size / 30;
  return `<text x="${-6 * k}" y="${-12 * k}" text-anchor="end" class="nz nA" style="font-size:${15 * k}px">${A}</text><text x="${-6 * k}" y="${12 * k}" text-anchor="end" class="nz nZ" style="font-size:${15 * k}px">${String(Z).replace('-', '−')}</text><text x="${-2 * k}" y="${11 * k}" class="nsym" style="font-size:${size}px">${escH(sym)}</text>`;
}

/* ── stage methods ── */
Object.assign(Stage.prototype, {
  /* an atom: o = { p, n, shells: [2, 4], sym: 'Carbon', badge: true (charge bubble), scale } */
  atom(id, x, y, o = {}) {
    const it = this._make(id, this.gBack, x, y, atomSVG(o), 'atom', o.scale || 1);
    it.atom = Object.assign({}, o); it.atom.shells = (o.shells || []).slice();
    return it.g;
  },
  atomSet(id, patch) {
    const it = this.items[id]; if (!it || !it.atom) return;
    Object.assign(it.atom, patch);
    it.i.innerHTML = atomSVG(it.atom);
  },
  /* an electron leaves the outer shell and flies to (tx, ty) */
  async loseE(id, tx, ty) {
    const it = this.items[id]; if (!it || !it.atom) return;
    const sh = it.atom.shells, k = sh.length - 1, R = (SHELL_R[k + 1] + (it.atom.r0 || 0)) * it.s;
    const sx = it.x + R * .7, sy = it.y - R * .7;
    sh[k]--; it.i.innerHTML = atomSVG(it.atom);
    if (!this.fast) {
      this.sound('whoosh');
      this._make('__e', this.gFx, sx, sy, '<circle r="6" class="electron fly"/><text y="-11" text-anchor="middle" class="e-lbl">e⁻</text>', 'efly');
      await this.move('__e', tx == null ? sx + 150 : tx, ty == null ? sy - 60 : ty, 700);
      await this.fade('__e', 250);
    }
    if (it.atom.badge) this.pulse(id);
  },
  async gainE(id, fx, fy) {
    const it = this.items[id]; if (!it || !it.atom) return;
    const sh = it.atom.shells, k = sh.length - 1, R = (SHELL_R[k + 1] + (it.atom.r0 || 0)) * it.s;
    if (!this.fast) {
      this.sound('whoosh');
      this._make('__e', this.gFx, fx == null ? it.x + R + 140 : fx, fy == null ? it.y - 80 : fy, '<circle r="6" class="electron fly"/><text y="-11" text-anchor="middle" class="e-lbl">e⁻</text>', 'efly');
      await this.move('__e', it.x + R * .7, it.y - R * .7, 700);
      this.remove('__e');
    }
    sh[k]++; it.i.innerHTML = atomSVG(it.atom);
    if (!this.fast) this.sound('pop');
    if (it.atom.badge) this.pulse(id);
  },
  nuc(id, x, y, sym, A, Z, opts = {}) { return this._make(id, this.gText, x, y, nucSVG(sym, A, Z, opts.size || 30), 'nuclide ' + (opts.cls || '')).g; },
  /* colour part of a nuclide: which = 'A' (mass), 'Z' (atomic number) or 'S' (symbol) */
  nucHi(id, which, cls) { const it = this.items[id]; if (!it) return; it.i.querySelectorAll('.n' + (which === 'S' ? 'sym' : which)).forEach(t => t.setAttribute('class', t.getAttribute('class').replace(/ hi-\w+/, '') + (cls ? ' hi-' + cls : ''))); },
  /* a box of particles: kind = 'solid' | 'liquid' | 'gas' | 'plasma' */
  particles(id, x, y, kind, opts = {}) {
    const w = opts.w || 110, h = opts.h || 100;
    let s = `<rect x="${-w / 2}" y="${-h}" width="${w}" height="${h}" rx="8" class="pbox"/>`;
    const dot = (cx, cy, cls, i) => `<circle cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="7" class="pt ${cls}" style="animation-delay:${(-i * .37).toFixed(2)}s"/>`;
    if (kind === 'solid') for (let r = 0; r < 4; r++) for (let c = 0; c < 5; c++) s += dot(-34 + c * 17, -12 - r * 17, 'vib', r * 5 + c);
    else if (kind === 'liquid') for (let i = 0; i < 18; i++) s += dot(-40 + (i % 6) * 16 + (Math.floor(i / 6) % 2) * 6, -12 - Math.floor(i / 6) * 14 - (i % 3), 'slide', i);
    else { for (let i = 0; i < (kind === 'plasma' ? 9 : 10); i++) s += dot(-w / 2 + 14 + ((i * 37) % (w - 28)), -h + 14 + ((i * 53) % (h - 28)), 'gas g' + (i % 4), i); }
    if (kind === 'plasma') for (let i = 0; i < 7; i++) s += `<circle cx="${(-w / 2 + 12 + (i * 29) % (w - 24)).toFixed(1)}" cy="${(-h + 12 + (i * 41) % (h - 24)).toFixed(1)}" r="3.2" class="pt e gas g${(i + 2) % 4}" style="animation-delay:${-i * .5}s"/>`;
    if (opts.label) s += `<text y="24" text-anchor="middle" class="prop-t">${escH(opts.label)}</text>`;
    return this._make(id, this.gBack, x, y, s, 'particles ' + kind + (kind === 'plasma' ? ' glowing' : '')).g;
  },
  /* radiation from (x1, y) toward x2. kind: 'alpha' | 'beta' | 'gamma'. Resolves when it arrives */
  async ray(id, kind, x1, y, x2, ms = 1100) {
    if (kind === 'gamma') {
      let d = `M0 0`; const L = x2 - x1;
      for (let x = 0; x <= L; x += 4) d += ` L${x} ${(Math.sin(x / 7) * 9).toFixed(1)}`;
      const it = this._make(id, this.gFx, x1, y, `<path d="${d}" class="gwave"/>`, 'ray gamma');
      const p = it.i.firstChild;
      if (!this.fast && !RM && p.getTotalLength) { const len = p.getTotalLength(); p.style.strokeDasharray = len; this.sound('whoosh'); await new Promise(r => { const a = p.animate([{ strokeDashoffset: len }, { strokeDashoffset: 0 }], { duration: ms, easing: 'linear' }); a.onfinish = r; a.oncancel = r; }); p.style.strokeDasharray = ''; }
      return;
    }
    const inner = kind === 'alpha'
      ? `<circle cx="-6" cy="-6" r="7" class="proton"/><circle cx="6" cy="-6" r="7" class="neutron"/><circle cx="-6" cy="6" r="7" class="neutron"/><circle cx="6" cy="6" r="7" class="proton"/>`
      : `<circle r="6" class="electron"/><text y="-11" text-anchor="middle" class="e-lbl">e⁻</text>`;
    this._make(id, this.gFx, x1, y, inner, 'ray ' + kind);
    if (!this.fast) this.sound('whoosh');
    await this.move(id, x2, y, ms);
  },
  /* the first four rows of the periodic table. opts: { c (cell size), gaps: [31, 32] shown as ?, show: 'sym' | 'none' } */
  ptable(id, x, y, opts = {}) {
    const c = opts.c || 26; let s = '';
    for (let z = 1; z <= 36; z++) {
      const g = GROUP(z), p = PERIOD(z), cx = (g - 1) * c, cy = (p - 1) * c, gap = (opts.gaps || []).includes(z);
      s += `<g class="pt-cell" data-g="${g}" data-z="${z}"><rect x="${cx}" y="${cy}" width="${c - 2}" height="${c - 2}" rx="3"/><text x="${cx + (c - 2) / 2}" y="${cy + c * .62}" text-anchor="middle" style="font-size:${c * .42}px">${gap ? '?' : SYM[z]}</text></g>`;
    }
    const it = this._make(id, this.gBack, x, y, s, 'ptable' + (opts.gaps ? ' mendeleev' : ''));
    it.c = c;
    return it.g;
  },
  /* light up a family: which = group number or 'tm' (3–12); cls = r o y g b v */
  ptHi(id, which, cls) {
    const it = this.items[id]; if (!it) return;
    it.i.querySelectorAll('.pt-cell').forEach(g => { const gr = +g.dataset.g; if (g.dataset.z === '1' && which === 1) return; if (which === 'tm' ? gr >= 3 && gr <= 12 : gr === which) g.setAttribute('class', 'pt-cell on ' + cls); });
  },
  ptOne(id, z, cls) { const it = this.items[id]; if (!it) return; const g = it.i.querySelector(`.pt-cell[data-z="${z}"]`); if (g) g.setAttribute('class', 'pt-cell one ' + cls); },
  ptClear(id) { const it = this.items[id]; if (!it) return; it.i.querySelectorAll('.pt-cell').forEach(g => g.setAttribute('class', 'pt-cell')); },
  /* an energy-level ladder (n = 1..4), with one electron on it */
  ladder(id, x, y, opts = {}) {
    let s = '';
    [0, 1, 2, 3].forEach(k => { const ly = -k * 52 - k * k * 3; s += `<path d="M-70 ${ly} H70" class="lvl"/><text x="-80" y="${ly + 5}" text-anchor="end" class="lvl-t">n = ${k + 1}</text>`; });
    s += `<circle cx="0" cy="-8" r="9" class="electron lad-e"/>`;
    const it = this._make(id, this.gBack, x, y, s, 'ladder'); it.lvl = opts.at || 0;
    this._ladPlace(it);
    return it.g;
  },
  _ladPlace(it) { const e = it.i.querySelector('.lad-e'); const k = it.lvl; e.setAttribute('cy', String(-k * 52 - k * k * 3 - 9)); },
  async jump(id, to) {
    const it = this.items[id]; if (!it) return;
    const from = it.lvl, e = it.i.querySelector('.lad-e');
    const yOf = k => -k * 52 - k * k * 3 - 9;
    this.sound(to > from ? 'pop' : 'soft');
    await this._tween(650, u => e.setAttribute('cy', String(lerp(yOf(from), yOf(to), u) - Math.sin(u * Math.PI) * 16)));
    it.lvl = to; this._ladPlace(it);
  },
  /* a wiggly light wave (photon) from (x1,y1) to (x2,y2) */
  async photon(id, x1, y1, x2, y2, color = '#4ee39b', ms = 700) {
    const L = Math.hypot(x2 - x1, y2 - y1), ang = Math.atan2(y2 - y1, x2 - x1) * 180 / Math.PI;
    let d = 'M0 0'; for (let x = 0; x <= L - 10; x += 3) d += ` L${x} ${(Math.sin(x / 5) * 6).toFixed(1)}`;
    const it = this._make(id, this.gFx, x1, y1, `<g transform="rotate(${ang})"><path d="${d}" class="photon" style="stroke:${color}" marker-end="url(#ah)"/></g>`, 'photon-g');
    const p = it.i.querySelector('path');
    if (!this.fast && !RM && p.getTotalLength) { const len = p.getTotalLength(); p.style.strokeDasharray = len; await new Promise(r => { const a = p.animate([{ strokeDashoffset: len }, { strokeDashoffset: 0 }], { duration: ms }); a.onfinish = r; a.oncancel = r; }); p.style.strokeDasharray = ''; }
  },
  /* an emission spectrum: coloured lines on a dark strip */
  spectrum(id, x, y, lines, opts = {}) {
    const w = opts.w || 220;
    let s = `<rect x="${-w / 2}" y="-22" width="${w}" height="44" rx="6" class="spec"/>`;
    lines.forEach(([f, col]) => { s += `<rect x="${-w / 2 + f * w - 2.5}" y="-18" width="5" height="36" style="fill:${col}" class="spec-line"/>`; });
    if (opts.label) s += `<text y="40" text-anchor="middle" class="prop-t">${escH(opts.label)}</text>`;
    return this._make(id, this.gBack, x, y, s, 'spectrum').g;
  },
  /* a row of orbital boxes: n boxes with up to 2 arrows each */
  orbitals(id, x, y, label, n, e) {
    let s = `<text x="-10" y="20" text-anchor="end" class="orb-t">${escH(label)}</text>`;
    for (let i = 0; i < n; i++) {
      s += `<rect x="${i * 30}" y="0" width="28" height="28" rx="4" class="orb"/>`;
      const k = Math.min(2, Math.max(0, e - i * 2));
      if (k > 0) s += `<path d="M${i * 30 + 9} 23 V6 M${i * 30 + 5} 10 L${i * 30 + 9} 5 L${i * 30 + 13} 10" class="spin"/>`;
      if (k > 1) s += `<path d="M${i * 30 + 19} 5 V22 M${i * 30 + 15} 18 L${i * 30 + 19} 23 L${i * 30 + 23} 18" class="spin"/>`;
    }
    return this._make(id, this.gBack, x, y, s, 'orbitals').g;
  },
  /* a little molecule with δ+ and δ− ends (water-ish) */
  polar(id, x, y) {
    const s = `<circle cx="0" cy="0" r="30" class="o-atom"/><text y="7" text-anchor="middle" class="mol-t">O</text><circle cx="-38" cy="28" r="19" class="h-atom"/><text x="-38" y="34" text-anchor="middle" class="mol-t sm">H</text><circle cx="38" cy="28" r="19" class="h-atom"/><text x="38" y="34" text-anchor="middle" class="mol-t sm">H</text>`;
    return this._make(id, this.gBack, x, y, s, 'molecule').g;
  }
});
