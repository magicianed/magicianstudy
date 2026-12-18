'use strict';
/* Take One — the cartoon stage. A 640×360 (16:9) SVG "screen" with sets, a cast of characters,
   props, speech bubbles, stamps, arrows, a camera viewfinder and camera zooms.
   When `fast` is on (replaying earlier steps of a walk-through) everything appears instantly and
   nothing makes a sound. Every method that animates returns a promise you can await.

   Coordinates: x 0–640, y 0–360. The floor line in every set is y = 318.
   People and floor props are anchored at their FEET (x, y = where they stand). Other props are centered. */

const FLOOR = 318;

/* ───────────── the cast: recurring characters so the cartoons feel like one show ───────────── */
const CAST = {
  mia:   { name: 'Mia',   skin: '#e8b48f', hair: '#2b1d14', style: 'pony',   shirt: '#ffcc33', pants: '#2d3a5a' },                     /* student filmmaker, our host */
  dev:   { name: 'Dev',   skin: '#8d5a3b', hair: '#17151c', style: 'short',  shirt: '#3ad6c4', pants: '#3a3040', acc: ['cap'] },      /* camera operator */
  sam:   { name: 'Sam',   skin: '#f6d1b1', hair: '#d9a441', style: 'curly',  shirt: '#b18cff', pants: '#2f2b3a', acc: ['glasses'] },  /* editor / audio */
  rex:   { name: 'Rex',   skin: '#c98e66', hair: '#b4432f', style: 'spiky',  shirt: '#ff4f5e', pants: '#26242e', acc: ['shades'] },   /* cuts corners: our cautionary tale */
  ortiz: { name: 'Ms. Ortiz', skin: '#5e3a26', hair: '#17151c', style: 'bun', shirt: '#5aa9ff', pants: '#263048', acc: ['lanyard'] }, /* teacher / producer */
  judge: { name: 'Judge Park', skin: '#f0c9a6', hair: '#e9e3d5', style: 'bald', shirt: '#1d1a24', pants: '#1d1a24', acc: ['glasses', 'robe'] },
  lux:   { name: 'Lux',   skin: '#f6d1b1', hair: '#f3e7c9', style: 'long',   shirt: '#ff7eb6', pants: '#3b2a48', acc: ['shades'] },    /* a famous pop star: public figure */
  mayor: { name: 'Mayor Bell', skin: '#c98e66', hair: '#9b9aa3', style: 'short', shirt: '#4a4f61', pants: '#2f3342', acc: ['tie'] },  /* public figure */
  nora:  { name: 'Nora',  skin: '#8d5a3b', hair: '#3a2416', style: 'curly',  shirt: '#4ee39b', pants: '#33405a' },                     /* a private citizen */
  gus:   { name: 'Gus',   skin: '#e8b48f', hair: '#6b3e1e', style: 'short',  shirt: '#ff8a3d', pants: '#3a3a44', acc: ['apron'] },    /* store owner */
  anchor:{ name: 'Jordan', skin: '#c98e66', hair: '#17151c', style: 'short', shirt: '#2c3550', pants: '#22283a', acc: ['tie'] },      /* news anchor */
  kid:   { name: 'Theo',  skin: '#f6d1b1', hair: '#6b3e1e', style: 'spiky',  shirt: '#5aa9ff', pants: '#3a3040', scale: .72 },
  agent: { name: 'FCC',   skin: '#e8b48f', hair: '#3a2a20', style: 'short',  shirt: '#33384a', pants: '#262a38', acc: ['tie', 'badge'] },
  /* Catalyst (chemistry) cast */
  vega:  { name: 'Dr. Vega', skin: '#5e3a26', hair: '#17151c', style: 'bun', shirt: '#5aa9ff', pants: '#263048', acc: ['labcoat', 'glasses'] }, /* chemistry teacher */
  lab:   { name: 'Mia',   skin: '#e8b48f', hair: '#2b1d14', style: 'pony',   shirt: '#ffcc33', pants: '#2d3a5a', acc: ['labcoat', 'goggles'] },  /* our host, suited up */
  rexl:  { name: 'Rex',   skin: '#c98e66', hair: '#b4432f', style: 'spiky',  shirt: '#ff4f5e', pants: '#26242e' }                          /* cuts corners: no goggles, of course */
};

/* ───────────── face parts by mood ───────────── */
const BROWS = {
  neutral: 'M-15 -151 L-5 -151 M5 -151 L15 -151',
  happy:   'M-15 -150 Q-10 -155 -4 -152 M4 -152 Q10 -155 15 -150',
  sad:     'M-15 -150 L-5 -155 M5 -155 L15 -150',
  mad:     'M-15 -156 L-4 -150 M4 -150 L15 -156',
  shock:   'M-15 -157 Q-10 -161 -4 -158 M4 -158 Q10 -161 15 -157',
  smug:    'M-15 -151 L-5 -151 M5 -156 Q10 -158 15 -155',
  worried: 'M-15 -151 Q-10 -150 -5 -156 M5 -156 Q10 -150 15 -151'
};
const MOUTH = {
  neutral: '<path d="M-6 -125 Q0 -123 6 -125" class="ml"/>',
  happy:   '<path d="M-10 -128 Q0 -113 10 -128 Z" class="mo"/>',
  sad:     '<path d="M-7 -120 Q0 -127 7 -120" class="ml"/>',
  mad:     '<path d="M-8 -121 L8 -121 L8 -125 L-8 -125 Z" class="mo"/>',
  shock:   '<ellipse cx="0" cy="-121" rx="5.5" ry="7.5" class="mo"/>',
  smug:    '<path d="M-6 -124 Q3 -120 9 -128" class="ml"/>',
  worried: '<path d="M-8 -122 q4 -4 8 0 t8 0" class="ml"/>'
};
const HAIR_BACK = {
  long: '<path d="M-30 -140 Q-32 -172 0 -172 Q32 -172 30 -140 L33 -96 Q0 -90 -33 -96 Z" class="hair"/>',
  pony: '<path d="M18 -162 Q54 -156 48 -100 Q40 -118 24 -128 Z" class="hair"/>'
};
const HAIR_FRONT = {
  short: '<path d="M-27 -140 Q-29 -170 0 -169 Q29 -170 27 -140 Q20 -154 2 -154 Q-14 -153 -27 -140 Z" class="hair"/>',
  long:  '<path d="M-27 -138 Q-29 -170 0 -169 Q29 -170 27 -138 Q16 -156 -2 -152 Q-16 -150 -27 -138 Z" class="hair"/>',
  pony:  '<path d="M-27 -140 Q-29 -170 0 -169 Q29 -170 27 -140 Q18 -155 0 -153 Q-16 -152 -27 -140 Z" class="hair"/>',
  bun:   '<circle cx="0" cy="-172" r="12" class="hair"/><path d="M-27 -140 Q-29 -168 0 -167 Q29 -168 27 -140 Q18 -153 0 -152 Q-18 -153 -27 -140 Z" class="hair"/>',
  curly: '<g class="hair"><circle cx="-20" cy="-152" r="10"/><circle cx="-8" cy="-163" r="11"/><circle cx="8" cy="-164" r="11"/><circle cx="21" cy="-153" r="10"/><circle cx="-25" cy="-140" r="7"/><circle cx="25" cy="-140" r="7"/></g>',
  spiky: '<path d="M-27 -140 L-26 -160 L-17 -154 L-12 -172 L-3 -158 L5 -174 L11 -157 L20 -168 L21 -152 L28 -156 L27 -140 Q14 -152 0 -151 Q-14 -152 -27 -140 Z" class="hair"/>',
  bald:  '<path d="M-26 -146 Q-24 -156 -16 -158 M26 -146 Q24 -156 16 -158" class="hairline"/>'
};
/* where the hands go for each pose [left, right], and the elbow bend */
const POSES = {
  down:  [[-29, -62, -34, -86], [29, -62, 34, -86]],
  wave:  [[-29, -62, -34, -86], [44, -152, 50, -112]],
  point: [[-29, -62, -34, -86], [62, -110, 40, -112]],
  hips:  [[-24, -74, -48, -92], [24, -74, 48, -92]],
  up:    [[-40, -156, -46, -118], [40, -156, 46, -118]],
  hold:  [[-10, -84, -36, -88], [10, -84, 36, -88]],
  shrug: [[-46, -116, -42, -86], [46, -116, 42, -86]],
  think: [[-29, -62, -34, -86], [6, -118, 34, -88]],
  mic:   [[-29, -62, -34, -86], [12, -112, 38, -92]],
  cam:   [[-14, -126, -36, -100], [18, -124, 40, -100]],
  stop:  [[-29, -62, -34, -86], [52, -124, 46, -96]],
  facepalm: [[-29, -62, -34, -86], [2, -140, 36, -96]],
  cheer: [[-42, -150, -44, -112], [29, -62, 34, -86]],
  write: [[-12, -80, -34, -86], [14, -82, 36, -90]]
};

function personSVG(o) {
  const acc = o.acc || [];
  const robe = acc.includes('robe');
  const [L, Rh] = POSES[o.pose] || POSES.down;
  const arm = ([hx, hy, ex, ey], sx) => `<path d="M${sx} -106 Q${ex} ${ey} ${hx} ${hy}" class="arm-o"/><path d="M${sx} -106 Q${ex} ${ey} ${hx} ${hy}" class="arm" style="stroke:${acc.includes('labcoat') ? '#eeeae2' : o.shirt}"/><circle cx="${hx}" cy="${hy}" r="6.5" class="skin" style="fill:${o.skin}"/>`;
  const mood = o.mood || 'neutral';
  let s = `<ellipse cx="0" cy="1" rx="33" ry="6" class="shadow"/>`;
  s += `<g class="bod">`;
  if (HAIR_BACK[o.style]) s += HAIR_BACK[o.style].replace('class="hair"', `class="hair" style="fill:${o.hair}"`);
  if (robe) s += `<path d="M-30 -2 L-26 -104 Q-26 -116 -12 -117 L12 -117 Q26 -116 26 -104 L30 -2 Z" style="fill:${o.shirt}"/>`;
  else {
    s += `<rect x="-17" y="-60" width="14" height="58" rx="6" style="fill:${o.pants}"/><rect x="3" y="-60" width="14" height="58" rx="6" style="fill:${o.pants}"/>`;
    s += `<ellipse cx="-11" cy="-3" rx="12" ry="6" class="shoe"/><ellipse cx="11" cy="-3" rx="12" ry="6" class="shoe"/>`;
    s += `<path d="M-24 -54 L-26 -102 Q-26 -116 -12 -117 L12 -117 Q26 -116 26 -102 L24 -54 Q0 -50 -24 -54 Z" style="fill:${o.shirt}"/>`;
  }
  if (acc.includes('labcoat')) s += `<path d="M-25 -40 L-26 -102 Q-26 -116 -12 -117 L-4 -117 L-6 -40 Z M25 -40 L26 -102 Q26 -116 12 -117 L4 -117 L6 -40 Z" class="labcoat"/><path d="M-12 -117 L-3 -98 M12 -117 L3 -98" class="ink-line" style="stroke-width:2"/><rect x="12" y="-96" width="9" height="7" rx="1.5" class="labcoat"/>`;
  if (acc.includes('apron')) s += `<path d="M-15 -104 L15 -104 L18 -50 L-18 -50 Z" class="apron"/>`;
  if (acc.includes('tie')) s += `<path d="M-6 -116 L6 -116 L3 -108 L6 -78 L0 -71 L-6 -78 L-3 -108 Z" class="tie"/><path d="M-12 -117 L0 -105 L12 -117" class="collar"/>`;
  if (robe) s += `<path d="M-10 -117 L0 -100 L10 -117" class="collar"/>`;
  if (acc.includes('lanyard')) s += `<path d="M-12 -116 L0 -88 L12 -116" class="cord"/><rect x="-7" y="-90" width="14" height="17" rx="2" class="badge-card"/>`;
  if (acc.includes('badge')) s += `<path d="M14 -100 l4 -6 l4 6 l-4 6 z" class="star-badge"/>`;
  if (acc.includes('press')) s += `<rect x="6" y="-104" width="18" height="11" rx="2" class="badge-card"/><text x="15" y="-95.5" class="press-t" text-anchor="middle">PRESS</text>`;
  s += arm(L, -20) + arm(Rh, 20);
  s += `<circle cx="-25" cy="-136" r="6" style="fill:${o.skin}"/><circle cx="25" cy="-136" r="6" style="fill:${o.skin}"/>`;
  s += `<circle cx="0" cy="-138" r="26" style="fill:${o.skin}"/>`;
  s += (HAIR_FRONT[o.style] || '').replace(/class="hair"/g, `class="hair" style="fill:${o.hair}"`);
  const look = o.look || 0;   /* -1 left, 0 ahead, 1 right */
  const big = mood === 'shock' ? 1.25 : 1;
  s += `<g class="eyes"><ellipse cx="${-9 + look * 2.5}" cy="-138" rx="${3.6 * big}" ry="${4.8 * big}" class="eye"/><ellipse cx="${9 + look * 2.5}" cy="-138" rx="${3.6 * big}" ry="${4.8 * big}" class="eye"/>`;
  s += `<circle cx="${-8 + look * 2.5}" cy="-140" r="1.3" class="glint"/><circle cx="${10 + look * 2.5}" cy="-140" r="1.3" class="glint"/></g>`;
  s += `<path d="${BROWS[mood] || BROWS.neutral}" class="brow"/>`;
  s += `<circle cx="-16" cy="-127" r="4.2" class="cheek"/><circle cx="16" cy="-127" r="4.2" class="cheek"/>`;
  s += `<g class="mouth">${MOUTH[mood] || MOUTH.neutral}</g>`;
  if (acc.includes('glasses')) s += `<g class="specs"><circle cx="-9" cy="-138" r="8"/><circle cx="9" cy="-138" r="8"/><path d="M-1 -138 L1 -138"/></g>`;
  if (acc.includes('goggles')) s += `<g class="goggles"><path d="M-27 -142 L27 -142" class="gog-band"/><rect x="-22" y="-148" width="44" height="19" rx="8" class="gog"/><path d="M0 -147 L0 -131" class="gog-mid"/></g>`;
  if (acc.includes('shades')) s += `<g class="shades"><path d="M-19 -143 L-2 -143 L-3 -134 Q-10 -129 -17 -134 Z M2 -143 L19 -143 L17 -134 Q10 -129 3 -134 Z"/><path d="M-2 -141 L2 -141" class="bridge"/></g>`;
  if (acc.includes('cap')) s += `<path d="M-27 -146 Q-27 -172 0 -172 Q27 -172 27 -146 Z" class="cap"/><path d="M8 -150 Q30 -152 40 -146 L27 -146" class="cap"/>`;
  if (acc.includes('beret')) s += `<path d="M-28 -154 Q-26 -176 2 -176 Q30 -174 26 -152 Q0 -160 -28 -154 Z" class="beret"/><path d="M2 -176 L2 -181" class="ink-line"/>`;
  if (acc.includes('headset')) s += `<path d="M-27 -140 Q-28 -172 0 -172 Q28 -172 27 -140" class="hs"/><rect x="-32" y="-146" width="9" height="16" rx="4" class="hs-cup"/><rect x="23" y="-146" width="9" height="16" rx="4" class="hs-cup"/><path d="M-28 -132 Q-24 -118 -8 -120" class="hs"/>`;
  if (acc.includes('headphones')) s += `<path d="M-28 -140 Q-30 -176 0 -176 Q30 -176 28 -140" class="hs"/><rect x="-35" y="-150" width="12" height="22" rx="5" class="hs-cup"/><rect x="23" y="-150" width="12" height="22" rx="5" class="hs-cup"/>`;
  if (acc.includes('mustache')) s += `<path d="M-10 -128 Q-5 -133 0 -129 Q5 -133 10 -128 Q5 -126 0 -128 Q-5 -126 -10 -128 Z" class="stache" style="fill:${o.hair}"/>`;
  if (acc.includes('crown')) s += `<path d="M-14 -166 L-14 -182 L-7 -174 L0 -186 L7 -174 L14 -182 L14 -166 Z" class="crown"/>`;
  if (acc.includes('sweat')) s += `<path d="M24 -158 q4 8 0 11 q-4 -3 0 -11 z" class="sweat"/>`;
  s += `</g>`;
  return s;
}

/* ───────────── props. Floor props (anchored at the base) are marked in FLOOR_PROPS ───────────── */
const FLOOR_PROPS = new Set(['tripod', 'light', 'softbox', 'reflector', 'ladder', 'tree', 'house', 'store', 'sign', 'desk', 'extinguisher', 'tower', 'bench', 'car', 'building', 'teleprompter', 'boomstand', 'podium', 'cstand', 'plant', 'lamp', 'greenscreen', 'monitorstand', 'hydrant']);
const P = (cls, d) => `<path class="${cls}" d="${d}"/>`;
const PROPS = {
  camera: () => `<path class="ink-line thick" d="M-20 -20 L-20 -31 L12 -31 L12 -20"/><rect x="-34" y="-20" width="56" height="40" rx="8" class="f-ink"/><rect x="22" y="-14" width="18" height="28" rx="3" class="f-metal"/><ellipse cx="41" cy="0" rx="5" ry="14" class="f-glass"/><rect x="-30" y="-14" width="16" height="10" rx="2" class="f-metal"/><circle cx="-24" cy="10" r="3.5" class="f-red rec"/>`,
  tripod: () => `<path class="leg" d="M0 -92 L-38 0 M0 -92 L38 0 M0 -92 L3 0"/><rect x="-13" y="-101" width="26" height="10" rx="3" class="f-metal"/><path class="leg thin" d="M-12 -96 L-46 -84"/><g transform="translate(-4,-123)">${'CAM'}</g>`,
  phone: () => `<rect x="-14" y="-26" width="28" height="52" rx="6" class="f-ink"/><rect x="-10.5" y="-21" width="21" height="40" rx="2" class="f-glass"/><circle cx="0" cy="22.5" r="1.8" class="f-metal"/>`,
  mic: () => `<path class="f-ink" d="M-6 -14 L-4 28 L4 28 L6 -14 Z"/><rect x="-11" y="-12" width="22" height="13" rx="2" class="f-red"/><circle cx="0" cy="-24" r="12" class="f-metal"/><path class="grill" d="M-8 -30 L8 -18 M-8 -18 L8 -30 M-11 -24 L11 -24 M0 -35 L0 -13"/>`,
  lav: () => `<path class="wire" d="M0 10 Q-14 30 6 44"/><rect x="-4.5" y="-10" width="9" height="20" rx="4" class="f-ink"/><rect x="-6" y="2" width="12" height="5" rx="1" class="f-metal"/>`,
  shotgun: () => `<rect x="-46" y="-7" width="92" height="14" rx="7" class="f-metal"/><path class="grill" d="M-30 -7 L-30 7 M-18 -7 L-18 7 M-6 -7 L-6 7 M6 -7 L6 7 M18 -7 L18 7"/><rect x="34" y="-8" width="14" height="16" rx="3" class="f-ink"/>`,
  deadcat: () => `<rect x="-48" y="-14" width="96" height="28" rx="14" class="fuzz"/>`,
  boom: () => `<path class="leg" d="M-80 46 L58 -34"/><g transform="translate(66,-24) rotate(62)"><rect x="-30" y="-6" width="60" height="12" rx="6" class="f-metal"/><rect x="20" y="-7" width="12" height="14" rx="3" class="f-ink"/></g>`,
  light: () => `<path class="leg" d="M0 -40 L-30 0 M0 -40 L30 0 M0 -40 L0 -128"/><g class="lamp-head" transform="translate(0,-144)"><rect x="-24" y="-18" width="44" height="36" rx="7" class="f-ink"/><ellipse cx="20" cy="0" rx="6" ry="16" class="f-bulb"/><path class="ink-line" d="M22 -18 L34 -26 M22 18 L34 26"/></g>`,
  softbox: () => `<path class="leg" d="M0 -40 L-30 0 M0 -40 L30 0 M0 -40 L0 -120"/><path d="M-10 -136 L-10 -152 L30 -176 L30 -112 Z" class="f-ink"/><path d="M30 -176 L34 -176 L34 -112 L30 -112 Z" class="f-soft"/>`,
  reflector: () => `<path class="leg" d="M0 -40 L-24 0 M0 -40 L24 0 M0 -40 L0 -96"/><ellipse cx="0" cy="-124" rx="26" ry="30" class="f-gold"/><ellipse cx="0" cy="-124" rx="18" ry="22" class="shine"/>`,
  laptop: () => `<rect x="-30" y="-34" width="60" height="40" rx="4" class="f-ink"/><rect x="-25" y="-29" width="50" height="30" rx="2" class="f-glass"/><path d="M-40 6 L40 6 L34 14 L-34 14 Z" class="f-metal"/>`,
  tv: () => `<rect x="-52" y="-38" width="104" height="66" rx="6" class="f-ink"/><rect x="-46" y="-32" width="92" height="54" rx="2" class="f-screen"/><path class="leg" d="M-16 28 L-24 40 M16 28 L24 40"/>`,
  monitor: () => `<rect x="-46" y="-32" width="92" height="56" rx="5" class="f-ink"/><rect x="-41" y="-27" width="82" height="46" rx="2" class="f-screen"/><path class="leg" d="M0 24 L0 34 M-14 36 L14 36"/>`,
  tower: () => `<path class="leg" d="M0 -170 L-30 0 M0 -170 L30 0 M-24 -34 L24 -34 M-18 -68 L18 -68 M-12 -102 L12 -102 M-7 -136 L7 -136 M-24 -34 L18 -68 M24 -34 L-18 -68 M-18 -68 L12 -102 M18 -68 L-12 -102"/><circle cx="0" cy="-174" r="6" class="f-red rec"/><g class="waves"><path d="M-20 -190 Q-30 -174 -20 -158 M20 -190 Q30 -174 20 -158"/><path d="M-32 -200 Q-46 -174 -32 -148 M32 -200 Q46 -174 32 -148"/></g>`,
  radio: () => `<path class="ink-line thick" d="M18 -22 L34 -52"/><rect x="-36" y="-22" width="72" height="44" rx="8" class="f-wood"/><circle cx="-14" cy="0" r="13" class="f-ink"/><circle cx="-14" cy="0" r="6" class="f-metal"/><rect x="6" y="-10" width="22" height="8" rx="2" class="f-glass"/><circle cx="12" cy="10" r="3.5" class="f-ink"/><circle cx="23" cy="10" r="3.5" class="f-ink"/>`,
  paper: o => `<path d="M-26 -34 L16 -34 L26 -24 L26 34 L-26 34 Z" class="f-paper"/><path d="M16 -34 L16 -24 L26 -24" class="f-paper"/>${o.text ? `<text x="0" y="-14" class="p-title" text-anchor="middle">${escH(o.text)}</text>` : ''}<path class="rule" d="M-18 ${o.text ? -2 : -16} L18 ${o.text ? -2 : -16} M-18 ${o.text ? 8 : -6} L18 ${o.text ? 8 : -6} M-18 ${o.text ? 18 : 4} L10 ${o.text ? 18 : 4}${o.text ? '' : ' M-18 14 L18 14 M-18 24 L6 24'}"/>`,
  contract: o => `<path d="M-26 -34 L26 -34 L26 34 L-26 34 Z" class="f-paper"/><text x="0" y="-16" class="p-title" text-anchor="middle">${escH(o.text || 'RELEASE')}</text><path class="rule" d="M-18 -4 L18 -4 M-18 5 L18 5"/><path class="rule" d="M-18 24 L18 24"/>${o.signed ? '<path class="sig" d="M-16 21 q4 -10 7 -2 q3 6 6 -4 q3 -8 6 2 q2 5 8 -1"/>' : ''}`,
  stamp: () => `<path d="M-8 -34 Q-14 -34 -14 -26 Q-14 -18 -6 -14 L-6 -4 L6 -4 L6 -14 Q14 -18 14 -26 Q14 -34 8 -34 Z" class="f-wood"/><rect x="-22" y="-4" width="44" height="12" rx="3" class="f-red"/><rect x="-20" y="8" width="40" height="5" class="f-ink"/>`,
  gavel: () => `<g transform="rotate(-30)"><rect x="-4" y="-6" width="8" height="54" rx="3" class="f-wood"/><rect x="-24" y="-22" width="48" height="20" rx="5" class="f-wood"/><rect x="-26" y="-22" width="6" height="20" rx="2" class="f-gold"/><rect x="20" y="-22" width="6" height="20" rx="2" class="f-gold"/></g>`,
  money: () => `<rect x="-34" y="-18" width="68" height="36" rx="4" class="f-cash"/><circle cx="0" cy="0" r="11" class="f-cash2"/><text x="0" y="5.5" class="cash-t" text-anchor="middle">$</text>`,
  coin: () => `<circle r="14" class="f-gold"/><text y="6" class="cash-t" text-anchor="middle">$</text>`,
  music: () => `<path class="f-ink" d="M-14 14 a8 6 -20 1 1 -0.1 0 Z M14 6 a8 6 -20 1 1 -0.1 0 Z"/><path class="ink-line thick" d="M-7 12 L-7 -22 L21 -30 L21 4"/><path class="f-ink" d="M-7 -22 L21 -30 L21 -20 L-7 -12 Z"/>`,
  film: () => `<rect x="-44" y="-22" width="88" height="44" rx="3" class="f-ink"/>${[-36, -24, -12, 0, 12, 24, 36].map(x => `<rect x="${x - 3}" y="-19" width="6" height="5" rx="1" class="f-paper"/><rect x="${x - 3}" y="14" width="6" height="5" rx="1" class="f-paper"/>`).join('')}<rect x="-38" y="-11" width="22" height="22" class="f-glass"/><rect x="-11" y="-11" width="22" height="22" class="f-glass"/><rect x="16" y="-11" width="22" height="22" class="f-glass"/>`,
  photo: () => `<rect x="-26" y="-30" width="52" height="60" rx="3" class="f-paper"/><rect x="-20" y="-24" width="40" height="38" class="f-sky"/><path d="M-20 14 L-6 -2 L4 8 L10 2 L20 14 Z" class="f-hill"/><circle cx="10" cy="-14" r="5" class="f-sun"/>`,
  clapper: () => `<g class="clap-arm" transform="rotate(-18 -36 -14)"><rect x="-36" y="-26" width="72" height="12" rx="2" class="f-white"/><path class="stripe" d="M-28 -26 L-20 -14 M-12 -26 L-4 -14 M4 -26 L12 -14 M20 -26 L28 -14"/></g><rect x="-36" y="-12" width="72" height="12" rx="2" class="f-white"/><path class="stripe" d="M-28 -12 L-20 0 M-12 -12 L-4 0 M4 -12 L12 0 M20 -12 L28 0"/><rect x="-36" y="0" width="72" height="42" rx="3" class="f-ink"/><path class="chalk" d="M-30 14 L30 14 M-30 28 L30 28 M0 0 L0 42"/>`,
  teleprompter: () => `<path class="leg" d="M0 -40 L-30 0 M0 -40 L30 0 M0 -40 L0 -92"/><rect x="-14" y="-118" width="54" height="30" rx="6" class="f-ink"/><rect x="40" y="-112" width="16" height="18" rx="3" class="f-metal"/><path d="M-34 -156 L-14 -118 L-14 -88 L-34 -126 Z" class="f-glass"/><path class="prompt" d="M-30 -146 L-20 -126 M-31 -138 L-21 -118"/>`,
  switcher: () => `<path d="M-70 -14 L70 -14 L80 18 L-80 18 Z" class="f-ink"/>${[-54, -36, -18, 0, 18, 36].map(x => `<rect x="${x - 6}" y="-9" width="12" height="9" rx="2" class="f-red sw"/><rect x="${x - 7}" y="4" width="13" height="9" rx="2" class="f-green sw"/>`).join('')}<rect x="52" y="-10" width="14" height="24" rx="3" class="f-metal"/><rect x="50" y="-2" width="18" height="6" rx="2" class="f-white"/>`,
  headphones: () => `<path class="ink-line thick" d="M-24 8 Q-26 -30 0 -30 Q26 -30 24 8"/><rect x="-32" y="-4" width="14" height="24" rx="6" class="f-ink"/><rect x="18" y="-4" width="14" height="24" rx="6" class="f-ink"/>`,
  folder: o => `<path d="M-34 -22 L-10 -22 L-4 -14 L34 -14 L34 24 L-34 24 Z" class="f-yellow"/><path d="M-34 -8 L34 -8 L34 24 L-34 24 Z" class="f-yellow2"/>${o.text ? `<text x="0" y="12" class="p-title" text-anchor="middle">${escH(o.text)}</text>` : ''}`,
  cable: () => `<path class="cable" d="M-40 10 C-40 -30 0 -30 0 0 C0 30 40 30 40 -10"/><rect x="34" y="-26" width="12" height="18" rx="4" class="f-metal"/>`,
  xlr: () => `<path class="cable" d="M-50 0 L-24 0"/><rect x="-26" y="-12" width="40" height="24" rx="5" class="f-metal"/><circle cx="24" cy="0" r="13" class="f-ink"/><circle cx="20" cy="-5" r="2.3" class="f-metal"/><circle cx="20" cy="5" r="2.3" class="f-metal"/><circle cx="29" cy="0" r="2.3" class="f-metal"/>`,
  hdmi: () => `<path class="cable" d="M-50 0 L-24 0"/><rect x="-26" y="-11" width="36" height="22" rx="4" class="f-ink"/><path d="M10 -9 L34 -9 L34 5 L28 10 L16 10 L10 5 Z" class="f-metal"/>`,
  sdi: () => `<path class="cable" d="M-50 0 L-24 0"/><rect x="-26" y="-9" width="30" height="18" rx="4" class="f-ink"/><rect x="4" y="-11" width="18" height="22" rx="3" class="f-metal"/><rect x="22" y="-4" width="14" height="8" class="f-gold"/>`,
  usb: () => `<path class="cable" d="M-50 0 L-24 0"/><rect x="-26" y="-10" width="32" height="20" rx="4" class="f-ink"/><rect x="6" y="-6" width="18" height="12" rx="6" class="f-metal"/>`,
  jack: () => `<path class="cable" d="M-50 0 L-24 0"/><rect x="-26" y="-8" width="30" height="16" rx="4" class="f-ink"/><rect x="4" y="-3.5" width="30" height="7" rx="3.5" class="f-gold"/><path class="ink-line" d="M16 -3.5 L16 3.5 M24 -3.5 L24 3.5"/>`,
  extinguisher: () => `<rect x="-14" y="-84" width="28" height="84" rx="12" class="f-red"/><rect x="-8" y="-98" width="16" height="14" rx="3" class="f-ink"/><path class="ink-line thick" d="M8 -94 Q30 -96 26 -60"/><rect x="-10" y="-56" width="20" height="18" rx="2" class="f-white"/>`,
  firstaid: () => `<rect x="-30" y="-22" width="60" height="44" rx="6" class="f-white"/><path class="ink-line thick" d="M-10 -22 L-10 -30 L10 -30 L10 -22"/><path d="M-5 -14 L5 -14 L5 -5 L14 -5 L14 5 L5 5 L5 14 L-5 14 L-5 5 L-14 5 L-14 -5 L-5 -5 Z" class="f-red"/>`,
  sandbag: () => `<path d="M-34 -4 Q-34 -20 -14 -18 L-6 -26 L6 -26 L14 -18 Q34 -20 34 -4 Q34 8 20 8 L-20 8 Q-34 8 -34 -4 Z" class="f-sand"/><path class="ink-line" d="M-6 -26 L-6 6 M6 -26 L6 6"/>`,
  ladder: () => `<path class="leg wood" d="M-22 0 L-12 -150 M22 0 L12 -150"/><path class="leg wood thin" d="M-20 -24 L20 -24 M-18 -54 L18 -54 M-16 -84 L16 -84 M-14 -114 L14 -114 M-12 -140 L12 -140"/>`,
  cup: () => `<path d="M-14 -16 L14 -16 L11 18 L-11 18 Z" class="f-white"/><path class="ink-line thick" d="M14 -8 Q26 -6 12 8"/><path class="steam" d="M-6 -22 q-5 -8 0 -14 q5 -6 0 -12 M6 -22 q-5 -8 0 -14 q5 -6 0 -12"/>`,
  spill: () => `<path d="M-40 6 Q-44 -6 -26 -8 Q-20 -18 -2 -12 Q14 -20 26 -10 Q44 -10 40 4 Q36 14 14 12 Q-2 18 -20 12 Q-38 16 -40 6 Z" class="f-spill"/>`,
  trophy: () => `<path d="M-20 -30 L20 -30 L16 -4 Q0 8 -16 -4 Z" class="f-gold"/><path class="ink-line thick" d="M-20 -24 Q-34 -22 -18 -8 M20 -24 Q34 -22 18 -8"/><rect x="-4" y="4" width="8" height="12" class="f-gold"/><rect x="-16" y="16" width="32" height="9" rx="2" class="f-ink"/>`,
  star: () => `<path d="M0 -26 L7.6 -8 L27 -8 L11.5 4 L17 23 L0 12 L-17 23 L-11.5 4 L-27 -8 L-7.6 -8 Z" class="f-yellow"/>`,
  heart: () => `<path d="M0 22 C-34 0 -26 -26 -10 -24 C-4 -23 0 -18 0 -14 C0 -18 4 -23 10 -24 C26 -26 34 0 0 22 Z" class="f-red"/>`,
  check: () => `<circle r="24" class="f-green"/><path class="mark" d="M-11 0 L-3 9 L12 -8"/>`,
  cross: () => `<circle r="24" class="f-red"/><path class="mark" d="M-9 -9 L9 9 M9 -9 L-9 9"/>`,
  question: () => `<circle r="24" class="f-blue"/><text y="10" class="big-glyph" text-anchor="middle">?</text>`,
  alert: () => `<path d="M0 -26 L28 22 L-28 22 Z" class="f-yellow"/><text y="17" class="big-glyph dark" text-anchor="middle">!</text>`,
  lock: () => `<path class="ink-line thick" d="M-12 -6 L-12 -18 Q-12 -32 0 -32 Q12 -32 12 -18 L12 -6"/><rect x="-20" y="-8" width="40" height="32" rx="5" class="f-gold"/><circle cy="6" r="4" class="f-ink"/>`,
  clock: () => `<circle r="26" class="f-white"/><path class="ink-line thick" d="M0 0 L0 -16 M0 0 L11 6"/><circle r="2.5" class="f-ink"/>`,
  calendar: () => `<rect x="-26" y="-24" width="52" height="48" rx="5" class="f-white"/><rect x="-26" y="-24" width="52" height="13" rx="4" class="f-red"/>${[-14, 0, 14].map(x => [0, 12].map(y => `<rect x="${x - 4}" y="${y - 4}" width="8" height="7" rx="1" class="f-metal"/>`).join('')).join('')}`,
  globe: () => `<circle r="26" class="f-sea"/><path d="M-18 -12 Q-8 -20 0 -10 Q8 -2 -2 6 Q-10 12 -16 4 Z M6 -22 Q18 -18 20 -6 Q12 -4 8 -12 Z M4 10 Q16 8 18 18 Q8 24 2 16 Z" class="f-land"/>`,
  book: () => `<path d="M-30 -22 Q-15 -28 0 -20 Q15 -28 30 -22 L30 22 Q15 16 0 24 Q-15 16 -30 22 Z" class="f-white"/><path class="ink-line" d="M0 -20 L0 24"/><path class="rule" d="M-24 -12 L-6 -10 M-24 -4 L-6 -2 M6 -10 L24 -12 M6 -2 L24 -4"/>`,
  bulb: () => `<path d="M-16 -6 Q-24 -36 0 -38 Q24 -36 16 -6 Q10 2 10 10 L-10 10 Q-10 2 -16 -6 Z" class="f-bulb"/><rect x="-9" y="10" width="18" height="12" rx="3" class="f-metal"/><path class="rays" d="M0 -48 L0 -56 M-26 -40 L-32 -46 M26 -40 L32 -46 M-34 -18 L-42 -18 M34 -18 L42 -18"/>`,
  eye: () => `<path d="M-30 0 Q0 -26 30 0 Q0 26 -30 0 Z" class="f-white"/><circle r="11" class="f-blue"/><circle r="5" class="f-ink"/>`,
  crown: () => `<path d="M-26 14 L-26 -14 L-13 0 L0 -20 L13 0 L26 -14 L26 14 Z" class="f-gold"/>`,
  flag: () => `<path class="leg" d="M-20 30 L-20 -40"/><path d="M-20 -40 Q0 -48 10 -38 Q22 -28 34 -36 L34 -8 Q22 0 10 -10 Q0 -20 -20 -12 Z" class="f-red"/>`,
  sun: () => `<circle r="18" class="f-sun"/><path class="rays sunr" d="M0 -26 L0 -34 M0 26 L0 34 M-26 0 L-34 0 M26 0 L34 0 M-18 -18 L-24 -24 M18 18 L24 24 M18 -18 L24 -24 M-18 18 L-24 24"/>`,
  cloud: () => `<path d="M-34 14 Q-44 -6 -24 -10 Q-22 -28 -2 -24 Q10 -36 24 -22 Q42 -22 38 0 Q46 14 30 16 Z" class="f-white"/>`,
  bolt: () => `<path d="M6 -30 L-16 4 L-2 4 L-8 30 L16 -6 L2 -6 Z" class="f-yellow"/>`,
  speaker: () => `<path d="M-24 -10 L-12 -10 L4 -24 L4 24 L-12 10 L-24 10 Z" class="f-ink"/><path class="ink-line thick" d="M12 -10 Q20 0 12 10 M20 -18 Q34 0 20 18"/>`,
  waveform: () => `<path class="wave" d="M-44 0 L-38 -6 L-34 8 L-30 -18 L-26 14 L-22 -26 L-18 20 L-14 -10 L-10 6 L-6 -30 L-2 26 L2 -14 L6 10 L10 -22 L14 18 L18 -8 L22 4 L26 -16 L30 12 L34 -4 L38 2 L44 0"/>`,
  house: () => `<path d="M-50 0 L-50 -70 L0 -110 L50 -70 L50 0 Z" class="f-wall"/><path d="M-60 -64 L0 -114 L60 -64" class="roofline"/><rect x="-12" y="-44" width="24" height="44" rx="2" class="f-wood"/><rect x="-40" y="-60" width="20" height="18" rx="2" class="f-glass"/><rect x="20" y="-60" width="20" height="18" rx="2" class="f-glass"/>`,
  store: o => `<rect x="-70" y="-110" width="140" height="110" class="f-wall2"/><path d="M-76 -96 L76 -96 L70 -76 L-70 -76 Z" class="f-awning"/><path class="awn" d="M-54 -96 L-50 -76 M-30 -96 L-28 -76 M-8 -96 L-8 -76 M14 -96 L14 -76 M36 -96 L34 -76 M58 -96 L54 -76"/><rect x="-60" y="-66" width="60" height="50" rx="2" class="f-glass"/><rect x="12" y="-66" width="40" height="66" rx="2" class="f-wood"/><rect x="-60" y="-130" width="120" height="22" rx="4" class="f-ink"/><text x="0" y="-114" class="sign-t" text-anchor="middle">${escH(o.text || 'SHOP')}</text>`,
  building: () => `<rect x="-40" y="-170" width="80" height="170" class="f-wall2"/>${[-150, -120, -90, -60, -30].map(y => [-26, -6, 14].map(x => `<rect x="${x}" y="${y}" width="12" height="16" class="f-glass"/>`).join('')).join('')}`,
  tree: () => `<rect x="-7" y="-60" width="14" height="60" rx="3" class="f-wood"/><circle cx="0" cy="-84" r="34" class="f-leaf"/><circle cx="-22" cy="-66" r="20" class="f-leaf"/><circle cx="22" cy="-66" r="20" class="f-leaf"/>`,
  plant: () => `<path d="M-14 0 L-18 -26 L18 -26 L14 0 Z" class="f-wood"/><path d="M0 -26 Q-24 -40 -20 -64 Q-6 -48 0 -26 Q4 -56 18 -70 Q20 -44 0 -26 Z" class="f-leaf"/>`,
  car: () => `<path d="M-70 -14 L-66 -36 Q-62 -44 -50 -46 L-30 -70 L30 -70 L50 -46 Q68 -44 70 -30 L70 -14 Z" class="f-red"/><path d="M-24 -64 L-38 -46 L-4 -46 L-4 -64 Z M4 -64 L4 -46 L38 -46 L24 -64 Z" class="f-glass"/><circle cx="-40" cy="-12" r="14" class="f-ink"/><circle cx="40" cy="-12" r="14" class="f-ink"/><circle cx="-40" cy="-12" r="5" class="f-metal"/><circle cx="40" cy="-12" r="5" class="f-metal"/>`,
  bench: () => `<rect x="-50" y="-40" width="100" height="10" rx="3" class="f-wood"/><rect x="-50" y="-60" width="100" height="10" rx="3" class="f-wood"/><path class="leg" d="M-40 -30 L-40 0 M40 -30 L40 0"/>`,
  desk: o => `<path d="M-110 -70 L110 -70 L100 0 L-100 0 Z" class="f-desk"/><rect x="-116" y="-78" width="232" height="10" rx="4" class="f-ink"/>${o.text ? `<text x="0" y="-28" class="desk-t" text-anchor="middle">${escH(o.text)}</text>` : ''}`,
  podium: () => `<path d="M-30 -96 L30 -96 L24 0 L-24 0 Z" class="f-wood"/><rect x="-36" y="-104" width="72" height="10" rx="3" class="f-ink"/>`,
  sign: o => `<path class="leg" d="M0 0 L0 -70"/><rect x="-48" y="-104" width="96" height="40" rx="6" class="f-white"/><text x="0" y="-78" class="sign-t dark" text-anchor="middle">${escH(o.text || '')}</text>`,
  cc: o => `<circle r="26" class="f-white"/><text y="8" class="cc-t" text-anchor="middle">${escH(o.text || 'CC')}</text>`,
  copyright: () => `<circle r="26" class="f-white"/><text y="11" class="big-glyph dark" text-anchor="middle">©</text>`,
  scale: () => `<path class="leg" d="M0 34 L0 -30 M-36 -24 L36 -24"/><path d="M-20 34 L20 34" class="leg"/><path class="ink-line" d="M-36 -24 L-48 4 M-36 -24 L-24 4 M36 -24 L24 4 M36 -24 L48 4"/><path d="M-52 4 Q-36 18 -20 4 Z M20 4 Q36 18 52 4 Z" class="f-gold"/><circle cy="-30" r="5" class="f-gold"/>`,
  megaphone: () => `<path d="M-30 -8 L10 -24 L10 24 L-30 8 Z" class="f-red"/><rect x="-38" y="-9" width="10" height="18" rx="3" class="f-ink"/><path class="ink-line thick" d="M-20 8 L-16 22"/><path class="rays" d="M20 -14 L30 -20 M22 0 L34 0 M20 14 L30 20"/>`,
  newspaper: () => `<rect x="-30" y="-36" width="60" height="72" rx="2" class="f-paper"/><rect x="-24" y="-30" width="48" height="10" class="f-ink"/><rect x="-24" y="-14" width="22" height="18" class="f-metal"/><path class="rule" d="M4 -12 L24 -12 M4 -4 L24 -4 M4 4 L24 4 M-24 12 L24 12 M-24 20 L24 20 M-24 28 L14 28"/>`,
  popcorn: () => `<path d="M-16 -6 L16 -6 L12 26 L-12 26 Z" class="f-red"/><path class="stripe2" d="M-6 -6 L-4 26 M6 -6 L4 26"/><g class="f-white"><circle cx="-10" cy="-10" r="7"/><circle cx="0" cy="-15" r="8"/><circle cx="10" cy="-10" r="7"/></g>`,
  greenscreen: () => `<rect x="-90" y="-210" width="180" height="210" class="f-chroma"/><rect x="-94" y="-216" width="188" height="8" rx="3" class="f-ink"/>`,
  monitorstand: () => `<path class="leg" d="M0 -40 L-24 0 M0 -40 L24 0 M0 -40 L0 -96"/><rect x="-46" y="-150" width="92" height="56" rx="5" class="f-ink"/><rect x="-41" y="-145" width="82" height="46" rx="2" class="f-screen"/>`,
  cstand: () => `<path class="leg" d="M0 -40 L-28 0 M0 -40 L28 0 M0 -40 L0 -150 M0 -150 L-50 -170"/><circle cx="0" cy="-150" r="5" class="f-metal"/>`,
  lamp: () => `<path class="leg" d="M0 0 L0 -110 M-16 0 L16 0"/><path d="M-22 -110 L22 -110 L14 -140 L-14 -140 Z" class="f-yellow2"/>`,
  hydrant: () => `<rect x="-12" y="-44" width="24" height="44" rx="6" class="f-red"/><path d="M-14 -44 Q0 -60 14 -44 Z" class="f-red"/><rect x="-20" y="-32" width="40" height="8" rx="3" class="f-red"/>`,
  battery: o => `<rect x="-26" y="-14" width="48" height="28" rx="4" class="f-ink"/><rect x="22" y="-6" width="6" height="12" rx="2" class="f-ink"/><rect x="-22" y="-10" width="${Math.max(2, 40 * (o.level == null ? 1 : o.level))}" height="20" rx="2" class="${(o.level == null || o.level > .3) ? 'f-green' : 'f-red'}"/>`,
  sdcard: () => `<path d="M-18 -26 L10 -26 L20 -16 L20 26 L-18 26 Z" class="f-blue"/><path class="ink-line" d="M-12 -26 L-12 -16 M-6 -26 L-6 -16 M0 -26 L0 -16 M6 -26 L6 -16"/><rect x="-12" y="0" width="26" height="14" rx="2" class="f-white"/>`,
  harddrive: () => `<rect x="-30" y="-20" width="60" height="40" rx="6" class="f-metal"/><circle cx="18" cy="10" r="3" class="f-green"/><path class="ink-line" d="M-22 -10 L10 -10"/>`,
  gimbal: () => `<rect x="-6" y="0" width="12" height="40" rx="5" class="f-ink"/><path class="ink-line thick" d="M0 0 L0 -14 L22 -14 L22 -28"/><rect x="-14" y="-40" width="30" height="16" rx="3" class="f-ink"/><rect x="-10" y="-37" width="22" height="10" rx="1" class="f-glass"/>`,
  slider: () => `<rect x="-60" y="-4" width="120" height="8" rx="4" class="f-metal"/><rect x="-14" y="-12" width="28" height="8" rx="2" class="f-ink"/><path class="leg thin" d="M-56 4 L-62 20 M56 4 L62 20"/>`,
  dolly: () => `<rect x="-40" y="-22" width="80" height="14" rx="3" class="f-ink"/><circle cx="-26" cy="-4" r="8" class="f-metal"/><circle cx="26" cy="-4" r="8" class="f-metal"/><path class="ink-line" d="M-70 6 L70 6 M-70 2 L70 2"/>`,
  crane: () => `<path class="leg" d="M0 0 L0 -60 M-90 -110 L80 -40"/><rect x="-104" y="-122" width="26" height="22" rx="3" class="f-ink"/><rect x="74" y="-50" width="20" height="20" rx="3" class="f-metal"/>`
};
PROPS.tripod = () => `<path class="leg" d="M0 -92 L-38 0 M0 -92 L38 0 M0 -92 L3 0"/><rect x="-13" y="-101" width="26" height="10" rx="3" class="f-metal"/><path class="leg thin" d="M-12 -96 L-46 -84"/><g transform="translate(-4,-123)">${PROPS.camera()}</g>`;
PROPS.boomstand = () => `<path class="leg" d="M0 -40 L-28 0 M0 -40 L28 0 M0 -40 L0 -120 M0 -120 L80 -170"/><g transform="translate(86,-160) rotate(70)"><rect x="-28" y="-6" width="56" height="12" rx="6" class="f-metal"/></g>`;

/* ───────────── sets (backgrounds). Each draws the whole 640×360 frame ───────────── */
const SETS = {
  blank: () => `<rect width="640" height="360" fill="url(#g-spot)"/><path d="M0 ${FLOOR} L640 ${FLOOR}" class="floorline"/>`,
  studio: () => `<rect width="640" height="360" fill="url(#g-studio)"/>${[60, 180, 300, 420, 540].map(x => `<rect x="${x}" y="70" width="90" height="200" rx="6" class="panelw"/>`).join('')}<rect y="0" width="640" height="26" class="truss"/>${[80, 200, 320, 440, 560].map(x => `<path d="M${x} 26 L${x} 36" class="ink-line"/><rect x="${x - 12}" y="34" width="24" height="18" rx="4" class="f-ink"/><ellipse cx="${x}" cy="52" rx="9" ry="3" class="f-bulb"/>`).join('')}<rect y="${FLOOR}" width="640" height="${360 - FLOOR}" class="floor-studio"/>`,
  street: () => `<rect width="640" height="360" fill="url(#g-day)"/><circle cx="560" cy="70" r="28" class="f-sun"/>${[[20, 130, 90], [120, 90, 70], [200, 150, 110], [320, 110, 80], [410, 170, 100], [520, 120, 120]].map(([x, h, w]) => `<rect x="${x}" y="${FLOOR - 30 - h}" width="${w}" height="${h}" class="bldg"/>${Array.from({ length: Math.floor(h / 30) }, (_, r) => Array.from({ length: Math.floor(w / 26) }, (_, c) => `<rect x="${x + 10 + c * 26}" y="${FLOOR - 30 - h + 12 + r * 30}" width="12" height="15" class="win"/>`).join('')).join('')}`).join('')}<rect y="${FLOOR - 30}" width="640" height="30" class="sidewalk"/><rect y="${FLOOR}" width="640" height="${360 - FLOOR}" class="road"/><path d="M0 340 L640 340" class="lane"/>`,
  park: () => `<rect width="640" height="360" fill="url(#g-day)"/><circle cx="90" cy="70" r="26" class="f-sun"/><path d="M0 250 Q160 190 320 240 Q480 200 640 240 L640 360 L0 360 Z" class="hill2"/><path d="M0 290 Q200 250 400 285 Q520 270 640 280 L640 360 L0 360 Z" class="hill"/>${[[520, 260, .8], [600, 270, .7], [40, 272, .75]].map(([x, y, s]) => `<g transform="translate(${x},${y}) scale(${s})">${PROPS.tree()}</g>`).join('')}<rect y="${FLOOR}" width="640" height="${360 - FLOOR}" class="grass"/>`,
  court: () => `<rect width="640" height="360" class="wood-wall"/>${[0, 80, 160, 240, 320, 400, 480, 560].map(x => `<rect x="${x + 6}" y="20" width="68" height="200" rx="4" class="wood-panel"/>`).join('')}<circle cx="320" cy="72" r="34" class="seal"/><path d="M290 72 L350 72 M320 42 L320 102" class="seal-l"/><rect x="200" y="150" width="240" height="110" rx="6" class="bench-f"/><rect x="190" y="142" width="260" height="14" rx="4" class="f-ink"/><rect y="${FLOOR - 58}" width="640" height="12" class="rail"/><rect y="${FLOOR}" width="640" height="${360 - FLOOR}" class="floor-wood"/>`,
  news: () => `<rect width="640" height="360" fill="url(#g-news)"/>${[[40, 50], [180, 50], [320, 50], [460, 50]].map(([x, y]) => `<rect x="${x}" y="${y}" width="130" height="80" rx="4" class="vidwall"/>`).join('')}${[[40, 140], [180, 140], [320, 140], [460, 140]].map(([x, y]) => `<rect x="${x}" y="${y}" width="130" height="80" rx="4" class="vidwall b"/>`).join('')}<rect y="${FLOOR}" width="640" height="${360 - FLOOR}" class="floor-studio"/>`,
  office: () => `<rect width="640" height="360" class="wall-office"/><rect x="420" y="60" width="170" height="130" rx="6" class="window"/><path d="M505 60 L505 190 M420 125 L590 125" class="mullion"/><rect x="60" y="80" width="150" height="10" rx="2" class="f-wood"/><rect x="70" y="56" width="16" height="24" class="f-blue"/><rect x="90" y="50" width="14" height="30" class="f-red"/><rect x="108" y="58" width="18" height="22" class="f-yellow"/><rect y="${FLOOR}" width="640" height="${360 - FLOOR}" class="floor-wood"/>`,
  home: () => `<rect width="640" height="360" class="wall-home"/>${Array.from({ length: 16 }, (_, i) => `<path d="M${i * 40 + 20} 0 L${i * 40 + 20} ${FLOOR}" class="wp"/>`).join('')}<rect x="80" y="70" width="130" height="110" rx="6" class="window"/><path d="M145 70 L145 180 M80 125 L210 125" class="mullion"/><rect x="400" y="80" width="80" height="60" rx="3" class="frame-pic"/><rect y="${FLOOR}" width="640" height="${360 - FLOOR}" class="floor-wood"/>`,
  store: () => `<rect width="640" height="360" class="wall-store"/>${[60, 130, 200].map(y => `<rect x="20" y="${y}" width="600" height="8" class="shelf"/>${Array.from({ length: 22 }, (_, i) => `<rect x="${30 + i * 27}" y="${y - 34 + (i * 7) % 12}" width="20" height="${34 - (i * 7) % 12}" rx="2" class="prod p${i % 5}"/>`).join('')}`).join('')}<rect y="${FLOOR}" width="640" height="${360 - FLOOR}" class="floor-tile"/>`,
  night: () => `<rect width="640" height="360" fill="url(#g-night)"/>${Array.from({ length: 40 }, (_, i) => `<circle cx="${(i * 137) % 640}" cy="${(i * 71) % 180}" r="${i % 3 ? 1 : 1.6}" class="starpt"/>`).join('')}<circle cx="540" cy="70" r="24" class="moon"/>${[[0, 120, 100], [90, 160, 80], [170, 110, 120], [300, 180, 90], [390, 130, 110], [500, 150, 140]].map(([x, h, w]) => `<rect x="${x}" y="${FLOOR - h}" width="${w}" height="${h}" class="bldg-n"/>${Array.from({ length: 6 }, (_, k) => `<rect x="${x + 12 + (k * 23) % (w - 20)}" y="${FLOOR - h + 14 + (k * 31) % (h - 30)}" width="9" height="11" class="win-n"/>`).join('')}`).join('')}<rect y="${FLOOR}" width="640" height="${360 - FLOOR}" class="road"/>`,
  green: () => `<rect width="640" height="360" class="f-chroma flat"/><path d="M0 ${FLOOR} Q320 ${FLOOR + 10} 640 ${FLOOR}" class="cove"/>`,
  edit: () => `<rect width="640" height="360" fill="url(#g-edit)"/><rect x="70" y="40" width="230" height="140" rx="6" class="f-ink"/><rect x="78" y="48" width="214" height="124" class="f-screen"/><rect x="340" y="40" width="230" height="140" rx="6" class="f-ink"/><rect x="348" y="48" width="214" height="124" class="f-screen"/>${[0, 1, 2].map(r => `<rect x="${360 + r * 8}" y="${120 + r * 16}" width="${80 + r * 30}" height="10" rx="2" class="tl tl${r}"/>`).join('')}<rect y="${FLOOR - 70}" width="640" height="14" class="f-ink"/><rect y="${FLOOR}" width="640" height="${360 - FLOOR}" class="floor-studio"/>`,
  stadium: () => `<rect width="640" height="360" fill="url(#g-day)"/>${[0, 1, 2, 3].map(r => `<rect x="0" y="${70 + r * 34}" width="640" height="30" class="stands s${r}"/>${Array.from({ length: 30 }, (_, i) => `<circle cx="${12 + i * 22 + (r % 2) * 10}" cy="${84 + r * 34}" r="7" class="fan f${(i + r) % 4}"/>`).join('')}`).join('')}<rect y="210" width="640" height="${FLOOR - 210}" class="field"/><rect y="${FLOOR}" width="640" height="${360 - FLOOR}" class="field2"/>`,
  school: () => `<rect width="640" height="360" class="wall-school"/><rect x="150" y="50" width="340" height="150" rx="6" class="board"/><rect x="140" y="196" width="360" height="10" rx="3" class="f-wood"/><rect y="${FLOOR}" width="640" height="${360 - FLOOR}" class="floor-tile"/>`,
  curtain: () => `<rect width="640" height="360" fill="url(#g-curtain)"/>${Array.from({ length: 16 }, (_, i) => `<path d="M${i * 40} 0 Q${i * 40 + 20} 180 ${i * 40} 360" class="fold"/>`).join('')}<rect y="${FLOOR}" width="640" height="${360 - FLOOR}" class="floor-wood"/>`,
  hospital: () => `<rect width="640" height="360" class="wall-hosp"/><rect x="60" y="60" width="140" height="100" rx="4" class="window"/><rect x="420" y="80" width="60" height="60" rx="4" class="f-white"/><path d="M442 96 L458 96 L458 104 L466 104 L466 116 L458 116 L458 124 L442 124 L442 116 L434 116 L434 104 L442 104 Z" class="f-red"/><rect y="${FLOOR}" width="640" height="${360 - FLOOR}" class="floor-tile"/>`
};
const DEFS = `<filter id="glow" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="5" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
<radialGradient id="g-spot" cx="50%" cy="38%" r="70%"><stop offset="0" stop-color="#2b2536"/><stop offset="1" stop-color="#121016"/></radialGradient>
<linearGradient id="g-studio" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1b1a2a"/><stop offset="1" stop-color="#2a2540"/></linearGradient>
<linearGradient id="g-day" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7cc4ff"/><stop offset="1" stop-color="#d9f0ff"/></linearGradient>
<linearGradient id="g-night" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0b1030"/><stop offset="1" stop-color="#2a2150"/></linearGradient>
<linearGradient id="g-news" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#10284a"/><stop offset="1" stop-color="#1d1440"/></linearGradient>
<linearGradient id="g-edit" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#121018"/><stop offset="1" stop-color="#211c2b"/></linearGradient>
<linearGradient id="g-curtain" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7a1424"/><stop offset="1" stop-color="#3d0a14"/></linearGradient>
<linearGradient id="g-beam" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#fff3c4" stop-opacity=".75"/><stop offset="1" stop-color="#fff3c4" stop-opacity="0"/></linearGradient>
<marker id="ah" viewBox="0 0 10 10" refX="6" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse"><path d="M0 0 L10 5 L0 10 z" fill="context-stroke"/></marker>`;

class Stage {
  constructor(host, w = 640, h = 360) {
    this.w = w; this.h = h; this.fast = false; this.quiet = false;
    this.svg = sv('svg', { viewBox: `0 0 ${w} ${h}`, class: 'stage', role: 'img' });
    sv('defs', {}, this.svg).innerHTML = DEFS;
    this.cam = sv('g', { class: 'cam' }, this.svg);   /* everything inside the "camera" zooms together */
    const L = n => sv('g', { class: 'L-' + n }, this.cam);
    this.gBg = L('bg'); this.gBeam = L('beam'); this.gBack = L('back'); this.gChars = L('chars'); this.gFront = L('front'); this.gFx = L('fx'); this.gText = L('text');
    this.gOver = sv('g', { class: 'L-over' }, this.svg);   /* the viewfinder, captions and titles do NOT zoom */
    host.appendChild(this.svg);
    this.items = {}; this.view = [0, 0, w, h];
    this.set('blank');
  }
  /* ── housekeeping ── */
  clear() {
    [this.gBeam, this.gBack, this.gChars, this.gFront, this.gFx, this.gText, this.gOver].forEach(g => (g.innerHTML = ''));
    this.items = {}; this.view = [0, 0, this.w, this.h]; this.svg.setAttribute('viewBox', `0 0 ${this.w} ${this.h}`);
    this.set('blank');
  }
  get(id) { return this.items[id]; }
  has(id) { return !!this.items[id]; }
  remove(id) { const it = this.items[id]; if (it) { it.g.remove(); delete this.items[id]; } if (this.items['say:' + id]) this.hush(id); }
  wait(ms) { return this.fast ? Promise.resolve() : wait(ms); }
  sound(name) { if (!this.fast && !this.quiet && Sound[name]) Sound[name](); }
  _place(it) { it.g.setAttribute('transform', `translate(${it.x},${it.y})${it.s !== 1 ? ` scale(${it.s * (it.flip ? -1 : 1)},${it.s})` : it.flip ? ' scale(-1,1)' : ''}${it.r ? ` rotate(${it.r})` : ''}`); }
  _make(id, layer, x, y, inner, cls = '', s = 1, r = 0, flip = false) {
    this.remove(id);
    const g = sv('g', { class: 'it ' + cls }, layer);
    const i = sv('g', { class: 'in' }, g); i.innerHTML = inner;
    const it = this.items[id] = { g, i, x, y, s, r, flip, layer };
    this._place(it);
    this._in(it);
    return it;
  }
  /* things pop in; only the inner group is animated, never the positioned one */
  _in(it, kind = 'pop') {
    if (this.fast || RM || !it.i.animate) return;
    const o = { duration: 420, easing: 'cubic-bezier(.2,1.4,.4,1)' };
    if (kind === 'pop') it.i.animate([{ opacity: 0, transform: 'scale(.6)' }, { opacity: 1, transform: 'none' }], o);
    else it.i.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 380 });
  }
  _tween(ms, fn) {
    if (this.fast || RM) { fn(1); return Promise.resolve(); }
    return new Promise(res => {
      let t0 = null;
      const step = ts => { if (t0 == null) t0 = ts; const u = Math.min(1, (ts - t0) / ms); fn(ease(u)); if (u < 1) requestAnimationFrame(step); else res(); };
      requestAnimationFrame(step);
    });
  }
  _anim(id, frames, opts) {
    const it = this.items[id]; if (!it || this.fast || RM || !it.i.animate) return Promise.resolve();
    const a = it.i.animate(frames, opts);
    return new Promise(r => { a.onfinish = r; a.oncancel = r; });
  }

  /* ── the set ── */
  set(kind = 'blank') { this.gBg.innerHTML = (SETS[kind] || SETS.blank)(); this.setName = kind; if (!this.fast && !RM && kind !== 'blank' && this.gBg.animate) this.gBg.animate([{ opacity: .3 }, { opacity: 1 }], { duration: 500 }); }

  /* ── people ── opts: { look (CAST key or a full look object), mood, pose, scale, flip, eyes (-1/0/1), acc: [...extra], label } */
  person(id, x, y = FLOOR, opts = {}) {
    const base = typeof opts.look === 'string' ? CAST[opts.look] : opts.look || CAST.mia;
    const o = Object.assign({}, base, { mood: opts.mood || 'neutral', pose: opts.pose || 'down', look: opts.eyes || 0, acc: (base.acc || []).concat(opts.acc || []) });
    const s = opts.scale || base.scale || 1;
    const it = this._make(id, opts.front ? this.gFront : this.gChars, x, y, personSVG(o) + this._labelSVG(opts.label === false ? '' : opts.label || '', 24 / s), 'person', s, 0, !!opts.flip);
    it.kind = 'person'; it.o = o; it.base = base; it.label = opts.label; it.held = null;
    if (opts.hold) this.hold(id, opts.hold, opts.holdOpts);
    return it.g;
  }
  /* shorthand: S.cast('mia', 120) puts Mia at x=120 on the floor with her name tag */
  cast(who, x, opts = {}) { return this.person(opts.id || who, x, opts.y || FLOOR, Object.assign({ look: who, label: opts.label === undefined ? CAST[who].name : opts.label }, opts)); }
  _labelSVG(txt, dy) { if (!txt) return ''; const w = txt.length * 7.4 + 18; return `<g class="nametag" transform="translate(0,${dy})"><rect x="${-w / 2}" y="-11" width="${w}" height="22" rx="11"/><text y="4.5" text-anchor="middle">${escH(txt)}</text></g>`; }
  _redraw(id) {
    const it = this.items[id]; if (!it || it.kind !== 'person') return;
    const talking = it.i.querySelector('.mouth.talk');
    it.i.innerHTML = personSVG(it.o) + this._labelSVG(it.label === false ? '' : it.label || '', 24 / it.s);
    if (it.held) this._drawHeld(it);
    if (talking) it.i.querySelector('.mouth').classList.add('talk');
  }
  mood(id, m) { const it = this.items[id]; if (!it) return; it.o.mood = m; this._redraw(id); }
  pose(id, p) { const it = this.items[id]; if (!it) return; it.o.pose = p; this._redraw(id); }
  eyes(id, dir) { const it = this.items[id]; if (!it) return; it.o.look = dir; this._redraw(id); }
  acc(id, list) { const it = this.items[id]; if (!it) return; it.o.acc = list; this._redraw(id); }
  face(id, flip) { const it = this.items[id]; if (!it) return; it.flip = flip; this._place(it); }
  /* put a prop in a person's hand. opts: { scale, text, dx, dy, rot } */
  hold(id, kind, opts = {}) { const it = this.items[id]; if (!it) return; it.held = kind ? { kind, opts } : null; this._redraw(id); }
  _drawHeld(it) {
    const [, Rh] = POSES[it.o.pose] || POSES.down, o = it.held.opts || {};
    const two = it.o.pose === 'hold' || it.o.pose === 'write';
    const hx = two ? 0 : Rh[0], hy = two ? Rh[1] - 4 : Rh[1];
    const g = sv('g', { class: 'held', transform: `translate(${hx + (o.dx || 0)},${hy + (o.dy || 0)}) scale(${o.scale || .55}) rotate(${o.rot || 0})` }, it.i);
    g.innerHTML = (PROPS[it.held.kind] || (() => ''))(o);
    /* the hand goes back on top of the prop */
    if (!two) sv('circle', { cx: hx, cy: hy, r: 6.5, class: 'skin', style: `fill:${it.o.skin}` }, it.i);
  }

  /* ── props ── opts: { scale, rot, flip, text, label, front, back, cls, on } */
  prop(id, kind, x, y, opts = {}) {
    const layer = opts.front ? this.gFront : opts.fx ? this.gFx : this.gBack;
    if (y == null) y = FLOOR_PROPS.has(kind) ? FLOOR : 200;
    const inner = (PROPS[kind] ? PROPS[kind](opts) : '') + (opts.label ? this._labelSVG(opts.label, FLOOR_PROPS.has(kind) ? 22 : 46) : '');
    const it = this._make(id, layer, x, y, inner, 'prop ' + kind + ' ' + (opts.cls || ''), opts.scale || 1, opts.rot || 0, !!opts.flip);
    it.kind = kind;
    return it.g;
  }
  /* anything else: your own SVG markup, drawn around (x, y) */
  raw(id, svg, x = 0, y = 0, opts = {}) {
    const layer = opts.layer === 'front' ? this.gFront : opts.layer === 'fx' ? this.gFx : opts.layer === 'text' ? this.gText : opts.layer === 'over' ? this.gOver : opts.layer === 'chars' ? this.gChars : this.gBack;
    const it = this._make(id, layer, x, y, svg, 'raw ' + (opts.cls || ''), opts.scale || 1, opts.rot || 0, !!opts.flip);
    return it.g;
  }
  /* a stage light with a glowing beam aimed at a point. opts: { at:[x,y], on, color:'warm'|'cool'|'white', soft, label, scale } */
  lamp(id, x, y = FLOOR, opts = {}) {
    const s = opts.scale || 1, hx = x, hy = y - 144 * s;
    const at = opts.at || [x + 160, FLOOR - 90];
    const ang = Math.atan2(at[1] - hy, at[0] - hx) * 180 / Math.PI;
    this.remove(id + ':beam');
    if (opts.on !== false) {
      const len = Math.hypot(at[0] - hx, at[1] - hy) + 60, spread = opts.soft ? .55 : .3;
      const g = sv('g', { class: 'beam ' + (opts.color || 'warm') + (opts.soft ? ' soft' : ''), transform: `translate(${hx},${hy}) rotate(${ang})` }, this.gBeam);
      sv('path', { d: `M18 -10 L${len} ${-len * spread} L${len} ${len * spread} L18 10 Z` }, g);
      this.items[id + ':beam'] = { g, i: g };
      if (!this.fast && !RM && g.animate) g.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 500 });
    }
    const head = opts.soft ? `<g transform="translate(0,-144) rotate(${ang})"><path d="M-14 -12 L-14 12 L22 30 L22 -30 Z" class="f-ink"/><path d="M22 -30 L26 -30 L26 30 L22 30 Z" class="f-soft"/></g>` : `<g transform="translate(0,-144) rotate(${ang})"><rect x="-24" y="-18" width="44" height="36" rx="7" class="f-ink"/><ellipse cx="20" cy="0" rx="6" ry="16" class="${opts.on === false ? 'f-metal' : 'f-bulb'}"/><path class="ink-line" d="M22 -18 L34 -26 M22 18 L34 26"/></g>`;
    const inner = `<path class="leg" d="M0 -40 L-30 0 M0 -40 L30 0 M0 -40 L0 -128"/>${head}` + (opts.label ? this._labelSVG(opts.label, 22) : '');
    const it = this._make(id, this.gBack, x, y, inner, 'prop lamp-st', s);
    it.kind = 'lamp';
    return it.g;
  }

  /* ── speech ── opts: { think, cls ('r','y','g','b','v'), dx, dy, w (max chars per line) } */
  say(id, text, opts = {}) {
    const it = this.items[id]; if (!it) return Promise.resolve();
    this.hush(id);
    const per = opts.w || 22, words = String(text).split(' '), lines = [];
    let cur = '';
    words.forEach(wd => { if ((cur + ' ' + wd).trim().length > per && cur) { lines.push(cur); cur = wd; } else cur = (cur + ' ' + wd).trim(); });
    if (cur) lines.push(cur);
    const w = Math.max(...lines.map(l => l.length)) * 7.9 + 26, h = lines.length * 19 + 16;
    const top = it.kind === 'person' ? it.y - 182 * it.s : it.y - 60 * it.s;
    let bx = it.x + (opts.dx || 0), by = top - 14 - h + (opts.dy || 0);
    bx = clamp(bx, w / 2 + 6, this.w - w / 2 - 6); by = Math.max(6, by);
    const tailX = clamp(it.x - bx, -w / 2 + 14, w / 2 - 14);
    const g = sv('g', { class: 'bubble ' + (opts.think ? 'think ' : '') + (opts.cls || ''), transform: `translate(${bx},${by})` }, this.gText);
    const inner = sv('g', { class: 'in' }, g);
    if (opts.think) inner.innerHTML = `<circle cx="${tailX * .7}" cy="${h + 8}" r="5"/><circle cx="${tailX * .9}" cy="${h + 18}" r="3"/>`;
    else inner.innerHTML = `<path d="M${tailX - 9} ${h - 2} L${tailX} ${h + 13} L${tailX + 9} ${h - 2} Z" class="tail"/>`;
    inner.innerHTML = `<rect x="${-w / 2}" y="0" width="${w}" height="${h}" rx="${opts.think ? h / 2.4 : 13}"/>` + inner.innerHTML + `<path d="M${tailX - 7.5} ${h - 2.5} L${tailX + 7.5} ${h - 2.5}" class="seam"/>`;
    lines.forEach((l, i) => { const t = sv('text', { x: 0, y: 24 + i * 19, 'text-anchor': 'middle' }, inner); t.textContent = l; });
    this.items['say:' + id] = { g, i: inner, x: bx, y: by };
    if (!this.fast && !RM && inner.animate) inner.animate([{ opacity: 0, transform: `translate(${tailX}px,${h}px) scale(.4) translate(${-tailX}px,${-h}px)` }, { opacity: 1, transform: 'none' }], { duration: 360, easing: 'cubic-bezier(.2,1.4,.4,1)' });
    if (it.kind === 'person' && !this.fast) this.talk(id, Math.min(2600, 300 + text.length * 40));
    else if (!this.fast) this.sound('talk');
    return this.wait(260);
  }
  think(id, text, opts = {}) { return this.say(id, text, Object.assign({ think: true }, opts)); }
  hush(id) { const b = this.items['say:' + id]; if (b) { b.g.remove(); delete this.items['say:' + id]; } }
  hushAll() { Object.keys(this.items).filter(k => k.startsWith('say:')).forEach(k => this.hush(k.slice(4))); }
  talk(id, ms = 1200) {
    const it = this.items[id]; if (!it || this.fast || RM) return;
    const m = it.i.querySelector('.mouth'); if (!m) return;
    m.classList.add('talk'); clearTimeout(it.talkT);
    let n = 0; const blip = () => { if (n++ < ms / 260 && m.isConnected) { this.sound('talk'); it.blipT = setTimeout(blip, 230 + Math.random() * 80); } };
    clearTimeout(it.blipT); blip();
    it.talkT = setTimeout(() => { const mm = it.i.querySelector('.mouth'); if (mm) mm.classList.remove('talk'); }, ms);
  }
  /* a little symbol popping over someone's head: '!', '?', 'heart', 'idea', 'anger', 'sweat', 'music', 'zzz', 'check', 'cross', 'money' */
  emote(id, kind) {
    const it = this.items[id]; if (!it) return;
    const top = it.kind === 'person' ? it.y - 190 * it.s : it.y - 60;
    const map = { '!': '<text class="emote-t r" text-anchor="middle" y="10">!</text>', '?': '<text class="emote-t y" text-anchor="middle" y="10">?</text>', heart: PROPS.heart(), idea: PROPS.bulb(), anger: '<path class="anger" d="M-12 -4 L-4 -4 L-4 -12 M4 -12 L4 -4 L12 -4 M12 4 L4 4 L4 12 M-4 12 L-4 4 L-12 4"/>', sweat: '<path class="sweat" d="M0 -14 q9 16 0 22 q-9 -6 0 -22 z"/>', music: PROPS.music(), zzz: '<text class="emote-t b" text-anchor="middle" y="6">z z</text>', check: PROPS.check(), cross: PROPS.cross(), money: PROPS.coin(), star: PROPS.star() };
    this._make('emote:' + id, this.gText, it.x + 26 * it.s, top, `<g transform="scale(1.05)">${map[kind] || map['!']}</g>`, 'emote');
    if (!this.fast) this.sound(kind === 'cross' ? 'bad' : kind === 'check' ? 'good' : 'pop');
  }
  unemote(id) { this.remove('emote:' + id); }

  /* ── moving things ── */
  async move(id, x, y, ms = 700) {
    const it = this.items[id]; if (!it) return;
    const x0 = it.x, y0 = it.y; if (y == null) y = y0;
    this.hush(id);
    await this._tween(ms, u => { it.x = lerp(x0, x, u); it.y = lerp(y0, y, u); this._place(it); });
    it.x = x; it.y = y; this._place(it);
  }
  /* walking: a bouncy move, and they turn to face where they're going */
  async walk(id, x, ms = 900) {
    const it = this.items[id]; if (!it) return;
    const x0 = it.x, y0 = it.y;
    this.hush(id);
    await this._tween(ms, u => { it.x = lerp(x0, x, u); it.y = y0 - Math.abs(Math.sin(u * Math.PI * 4)) * 5; this._place(it); });
    it.x = x; it.y = y0; this._place(it);
  }
  hop(id) { this.sound('pop'); return this._anim(id, [{ transform: 'none' }, { transform: 'translateY(-22px)' }, { transform: 'none' }], { duration: 420, easing: 'cubic-bezier(.3,.7,.4,1)' }); }
  shake(id) { return this._anim(id, [{ transform: 'translateX(0)' }, { transform: 'translateX(-7px)' }, { transform: 'translateX(6px)' }, { transform: 'translateX(-4px)' }, { transform: 'none' }], { duration: 420 }); }
  pulse(id) { return this._anim(id, [{ transform: 'none' }, { transform: 'scale(1.18)' }, { transform: 'none' }], { duration: 480, easing: 'ease-in-out' }); }
  spin(id) { return this._anim(id, [{ transform: 'rotate(0)' }, { transform: 'rotate(360deg)' }], { duration: 600, easing: 'ease-in-out' }); }
  async fade(id, ms = 400) { const it = this.items[id]; if (!it) return; await this._anim(id, [{ opacity: 1 }, { opacity: 0 }], { duration: ms, fill: 'forwards' }); this.remove(id); }
  dim(...ids) { ids.forEach(k => this.items[k] && this.items[k].g.classList.add('dimmed')); }
  undim(...ids) { (ids.length ? ids : Object.keys(this.items)).forEach(k => this.items[k] && this.items[k].g.classList.remove('dimmed')); }
  lit(...ids) { Object.entries(this.items).forEach(([k, it]) => it.g.classList.toggle('lit', ids.includes(k))); }
  /* the clapperboard snapping shut (the prop must exist) */
  async clap(id) {
    const it = this.items[id]; if (!it) return;
    const arm = it.i.querySelector('.clap-arm'); if (!arm) return;
    if (this.fast || RM) { arm.setAttribute('transform', 'rotate(0 -36 -14)'); return; }
    arm.setAttribute('transform', 'rotate(-28 -36 -14)'); await wait(250);
    arm.setAttribute('transform', 'rotate(0 -36 -14)'); this.sound('clap'); this.shake(id);
    await wait(250); arm.setAttribute('transform', 'rotate(-18 -36 -14)');
  }

  /* ── words on screen ── */
  text(id, x, y, str, cls = '', anchor = 'middle') {
    const it = this._make(id, this.gText, x, y, '', 'st-text-g');
    const t = sv('text', { x: 0, y: 0, class: 'st-text ' + cls, 'text-anchor': anchor }, it.i); t.textContent = str;
    return t;
  }
  /* a rounded label chip. cls: r y g b v o, or ghost */
  chip(id, x, y, label, cls = 'y') {
    const w = Math.max(34, label.length * 8 + 22);
    return this._make(id, this.gFx, x, y, `<rect x="${-w / 2}" y="-14" width="${w}" height="28" rx="9"/><text y="5" text-anchor="middle">${escH(label)}</text>`, 'chip ' + cls).g;
  }
  /* a card with a title and lines of text. opts: { title, lines:[], cls, w, h, align } */
  panel(id, x, y, w, h, opts = {}) {
    const lines = opts.lines || [];
    let s = `<rect x="0" y="0" width="${w}" height="${h}" rx="12" class="pbg"/>`;
    if (opts.title) s += `<rect x="0" y="0" width="${w}" height="30" rx="12" class="phead"/><rect x="0" y="18" width="${w}" height="12" class="phead"/><text x="${w / 2}" y="20" text-anchor="middle" class="ptitle">${escH(opts.title)}</text>`;
    lines.forEach((l, i) => { s += `<text x="${opts.align === 'left' ? 14 : w / 2}" y="${(opts.title ? 52 : 24) + i * 22}" text-anchor="${opts.align === 'left' ? 'start' : 'middle'}" class="pline">${escH(l)}</text>`; });
    return this._make(id, this.gFx, x, y, s, 'panel ' + (opts.cls || '')).g;
  }
  /* SLAM a rubber stamp onto the scene */
  stamp(id, label, x, y, cls = 'r', rot = -10) {
    const w = label.length * 15 + 34;
    const it = this._make(id, this.gText, x, y, `<g transform="rotate(${rot})"><rect x="${-w / 2}" y="-24" width="${w}" height="48" rx="8" class="st-out"/><rect x="${-w / 2 + 5}" y="-19" width="${w - 10}" height="38" rx="5" class="st-in"/><text y="9" text-anchor="middle">${escH(label)}</text></g>`, 'stampmark ' + cls);
    if (!this.fast && !RM && it.i.animate) { it.i.getAnimations().forEach(a => a.cancel()); it.i.animate([{ transform: 'scale(2.6)', opacity: 0 }, { transform: 'scale(.92)', opacity: 1, offset: .7 }, { transform: 'none' }], { duration: 300, easing: 'cubic-bezier(.5,0,.6,1)' }); setTimeout(() => this.sound('stamp'), 200); }
    return this.wait(420);
  }
  /* a hand-drawn arrow from (x1,y1) to (x2,y2), bowed by `bend` */
  arrow(id, x1, y1, x2, y2, cls = 'y', bend = 30) {
    const mx = (x1 + x2) / 2, my = (y1 + y2) / 2, dx = x2 - x1, dy = y2 - y1, L = Math.hypot(dx, dy) || 1;
    const cx = mx - dy / L * bend, cy = my + dx / L * bend;
    const it = this._make(id, this.gFx, 0, 0, `<path d="M${x1} ${y1} Q${cx} ${cy} ${x2} ${y2}" marker-end="url(#ah)"/>`, 'arrow ' + cls);
    const p = it.i.firstChild;
    if (!this.fast && !RM && p.getTotalLength) { const len = p.getTotalLength(); p.style.strokeDasharray = len; p.animate([{ strokeDashoffset: len }, { strokeDashoffset: 0 }], { duration: 500, easing: 'ease-out' }).onfinish = () => (p.style.strokeDasharray = ''); }
    return it.g;
  }
  ring(id, x, y, r = 40, cls = 'y') { return this._make(id, this.gFx, x, y, `<circle r="${r}"/>`, 'ring ' + cls).g; }
  /* an audio level meter. frac 0..1, with green / yellow / red zones */
  meter(id, x, y, w, h, frac) {
    let it = this.items[id];
    if (!it) {
      it = this._make(id, this.gFx, x, y, `<rect width="${w}" height="${h}" rx="5" class="m-bg"/><rect x="3" y="3" width="0" height="${h - 6}" rx="3" class="m-fill"/><path d="M${w * .7} 0 L${w * .7} ${h} M${w * .88} 0 L${w * .88} ${h}" class="m-mark"/>`, 'meterbar');
      it.frac = 0; it.w = w; it.h = h;
    }
    const f = it.i.querySelector('.m-fill'), from = it.frac; it.frac = frac;
    const set = v => { f.setAttribute('width', Math.max(0, (it.w - 6) * v)); f.setAttribute('class', 'm-fill ' + (v > .88 ? 'red' : v > .7 ? 'yel' : 'grn')); };
    return this._tween(400, u => set(lerp(from, frac, u)));
  }

  /* ── camera language: viewfinder, zooms, cuts, flashes, tints ── */
  /* opts: { thirds, safe, rec (default true), label (e.g. 'CAM 1'), tc (show timecode) } */
  frame(opts = {}) {
    this.unframe();
    const W = this.w, H = this.h, c = 26;
    let s = `<path class="vf" d="M14 ${14 + c} L14 14 L${14 + c} 14 M${W - 14 - c} 14 L${W - 14} 14 L${W - 14} ${14 + c} M${W - 14} ${H - 14 - c} L${W - 14} ${H - 14} L${W - 14 - c} ${H - 14} M${14 + c} ${H - 14} L14 ${H - 14} L14 ${H - 14 - c}"/>`;
    if (opts.rec !== false) s += `<circle cx="36" cy="34" r="6" class="recdot"/><text x="48" y="39" class="vf-t">REC</text>`;
    if (opts.label) s += `<text x="${W - 30}" y="39" class="vf-t" text-anchor="end">${escH(opts.label)}</text>`;
    if (opts.tc !== false) s += `<text x="${W / 2}" y="${H - 24}" class="vf-t tc" text-anchor="middle">00:00:12:08</text>`;
    if (opts.thirds) s += `<path class="thirds" d="M${W / 3} 0 L${W / 3} ${H} M${W * 2 / 3} 0 L${W * 2 / 3} ${H} M0 ${H / 3} L${W} ${H / 3} M0 ${H * 2 / 3} L${W} ${H * 2 / 3}"/>`;
    if (opts.safe) s += `<rect x="${W * .1}" y="${H * .1}" width="${W * .8}" height="${H * .8}" class="safe"/><text x="${W * .1 + 6}" y="${H * .1 + 16}" class="safe-t">TITLE SAFE</text>`;
    const g = sv('g', { class: 'viewfinder' }, this.gOver); g.innerHTML = s;
    this.items.__frame = { g, i: g };
    if (!this.fast) this.sound('shutter');
  }
  unframe() { this.remove('__frame'); }
  /* zoom the camera so the box centred on (cx, cy) with width w fills the frame */
  zoom(cx, cy, w, ms = 900) {
    const h = w * this.h / this.w, to = [clamp(cx - w / 2, -200, this.w), clamp(cy - h / 2, -200, this.h), w, h], from = this.view.slice();
    this.view = to;
    return this._tween(ms, u => this.svg.setAttribute('viewBox', from.map((v, i) => lerp(v, to[i], u)).join(' ')));
  }
  unzoom(ms = 800) { return this.zoom(this.w / 2, this.h / 2, this.w, ms); }
  async flash(cls = 'white') {
    if (this.fast || RM) return;
    const r = sv('rect', { width: this.w, height: this.h, class: 'flash ' + cls }, this.gOver);
    this.sound(cls === 'white' ? 'shutter' : 'whoosh');
    await new Promise(res => { const a = r.animate([{ opacity: .9 }, { opacity: 0 }], { duration: 380 }); a.onfinish = res; });
    r.remove();
  }
  /* a hard cut to black and back, like an edit */
  async cut() { if (this.fast || RM) return; const r = sv('rect', { width: this.w, height: this.h, class: 'flash black' }, this.gOver); await wait(120); r.remove(); }
  /* wash the whole picture in a colour (white balance demos): 'orange', 'blue', 'green', or none */
  tint(color) {
    this.remove('__tint');
    if (!color) return;
    const g = sv('rect', { x: -400, y: -400, width: this.w + 800, height: this.h + 800, class: 'tint ' + color }, this.gText);
    this.items.__tint = { g, i: g };
    if (!this.fast && !RM) g.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 500 });
  }
  /* black bars in and out (widescreen), or a vertical frame */
  bars(kind) {
    this.remove('__bars');
    if (!kind) return;
    const W = this.w, H = this.h;
    let s = '';
    if (kind === 'vertical') { const w = H * 9 / 16; s = `<rect x="0" y="0" width="${(W - w) / 2}" height="${H}"/><rect x="${(W + w) / 2}" y="0" width="${(W - w) / 2}" height="${H}"/>`; }
    else if (kind === 'square') { s = `<rect x="0" y="0" width="${(W - H) / 2}" height="${H}"/><rect x="${(W + H) / 2}" y="0" width="${(W - H) / 2}" height="${H}"/>`; }
    else if (kind === '4:3') { const w = H * 4 / 3; s = `<rect x="0" y="0" width="${(W - w) / 2}" height="${H}"/><rect x="${(W + w) / 2}" y="0" width="${(W - w) / 2}" height="${H}"/>`; }
    else { const h = W / 2.39; s = `<rect x="0" y="0" width="${W}" height="${(H - h) / 2}"/><rect x="0" y="${(H + h) / 2}" width="${W}" height="${(H - h) / 2}"/>`; }
    const g = sv('g', { class: 'bars' }, this.gOver); g.innerHTML = s;
    this.items.__bars = { g, i: g };
    if (!this.fast && !RM) g.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 450 });
  }
  /* a subtitle strip along the bottom */
  caption(txt) {
    this.remove('__cap');
    if (!txt) return;
    const w = Math.min(600, txt.length * 9 + 40);
    const g = sv('g', { class: 'capbar', transform: `translate(${this.w / 2},${this.h - 26})` }, this.gOver);
    g.innerHTML = `<rect x="${-w / 2}" y="-17" width="${w}" height="32" rx="8"/><text y="5" text-anchor="middle">${escH(txt)}</text>`;
    this.items.__cap = { g, i: g };
  }
  /* a big title card in the middle, like a slate: S.title('SCENE 1', 'The stolen song') */
  title(main, sub, cls = 'y') {
    this.remove('__title');
    const w = Math.max(main.length * 22, (sub || '').length * 10.5) + 70;
    const g = sv('g', { class: 'titlecard ' + cls, transform: `translate(${this.w / 2},${this.h / 2})` }, this.gOver);
    const i = sv('g', { class: 'in' }, g);
    i.innerHTML = `<rect x="${-w / 2}" y="-52" width="${w}" height="${sub ? 104 : 74}" rx="14" class="tc-bg"/><rect x="${-w / 2}" y="-52" width="${w}" height="12" rx="6" class="tc-stripe"/><text y="${sub ? 4 : 10}" text-anchor="middle" class="tc-main">${escH(main)}</text>${sub ? `<text y="34" text-anchor="middle" class="tc-sub">${escH(sub)}</text>` : ''}`;
    this.items.__title = { g, i };
    if (!this.fast && !RM) { i.animate([{ transform: 'scale(.7)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 420, easing: 'cubic-bezier(.2,1.4,.4,1)' }); this.sound('clap'); }
    return this.wait(400);
  }
  untitle() { this.remove('__title'); }
}
