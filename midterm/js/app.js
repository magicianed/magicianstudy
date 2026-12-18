'use strict';
/* Catalyst — the main menu, the Learn lessons and the router. */

const app = $('#app');
let live = null;   /* the running ponder, so it can be stopped when you leave */
const stopLive = () => { if (live && live.destroy) live.destroy(); live = null; };

const ICON = {
  learn: `<svg viewBox="0 0 120 120" class="mi"><circle cx="60" cy="60" r="10" class="mi-n"/><ellipse cx="60" cy="60" rx="46" ry="17" class="mi-o"/><ellipse cx="60" cy="60" rx="46" ry="17" transform="rotate(60 60 60)" class="mi-o"/><ellipse cx="60" cy="60" rx="46" ry="17" transform="rotate(-60 60 60)" class="mi-o"/><g class="mi-spin"><circle cx="106" cy="60" r="6" class="mi-e"/></g><g class="mi-spin2"><circle cx="37" cy="20" r="6" class="mi-e"/></g></svg>`,
  study: `<svg viewBox="0 0 120 120" class="mi"><rect x="12" y="14" width="96" height="30" rx="8" class="mi-q"/><rect x="12" y="54" width="46" height="24" rx="6" fill="#e21b3c"/><rect x="62" y="54" width="46" height="24" rx="6" fill="#1368ce"/><rect x="12" y="82" width="46" height="24" rx="6" fill="#d89e00"/><rect x="62" y="82" width="46" height="24" rx="6" fill="#26890c"/><path d="M28 26h64M28 34h40" class="mi-l"/></svg>`,
};

/* what a friend said is on the final → where it's taught */
const INTEL = [
  ['Physical vs chemical: “a LOT of questions”', 'matter', 1],
  ['Alpha, beta, gamma: what they are + largest → smallest', 'nuclear', 0],
  ['Max electrons per level: 2n²', 'electrons', 0],
  ['Finding the charge: lose an electron → +, gain → −', 'atoms', 2],
  ['Cation vs anion', 'atoms', 2],
  ['Memorize the 5 formulas and their names', 'bonds', 2],
  ['The three radiation symbols: ⁴₂He, ⁰₋₁e, ⁰₀γ', 'nuclear', 0]
];

function home() {
  stopLive(); document.title = 'Catalyst: Chemistry midterm';
  const missed = (state.study.missed || []).filter(id => QBY[id]).length;
  const watched = LESSONS.filter(L => (state.learn[L.id] || {}).watched).length;
  const card = (href, cls, icon, title, sub, meta) => el('a', { class: 'mcard ' + cls, href }, el('span', { class: 'mc-art', html: icon }), el('span', { class: 'mc-body' }, el('b', {}, title), el('span', {}, sub), meta ? el('small', {}, meta) : null), el('span', { class: 'mc-go', html: '<svg viewBox="0 0 24 24"><path d="M9 5l7 7-7 7"/></svg>' }));
  app.innerHTML = '';
  app.append(el('div', { class: 'home scr' },
    el('div', { class: 'hero2' },
      el('p', { class: 'eyebrow' }, el('span', { class: 'dot' }), 'Chemistry · Semester 1 midterm'),
      el('h1', {}, 'Catalyst'),
      el('p', { class: 'lede' }, 'Watch it, then play it. Everything here is on the test, built from the class Blooket and the study guide.')),
    el('div', { class: 'menu' },
      card('#/learn', 'learn', ICON.learn, 'Learn', 'Six cartoon walk-throughs with quick checks', `${watched} of ${LESSONS.length} watched`),
      card('#/study', 'study', ICON.study, 'Study', '4 colors, wrong = wait 3 seconds. Short answers with hints, keeps cycling', missed ? `${missed} still missed` : `${QB.filter(q => q.src === 'real').length} real test questions`)),
    el('section', { class: 'intel' },
      el('h2', {}, 'What’s on the test'),
      el('p', { class: 'muted' }, 'Straight from someone who already took it. Tap one to watch that part.'),
      el('ul', {}, INTEL.map(([t, id, sc]) => el('li', {}, el('a', { href: `#/learn/${id}/${sc}` }, el('span', { class: 'bolt', html: '<svg viewBox="0 0 24 24"><path d="M13 2L4 14h7l-1 8 9-12h-7z"/></svg>' }), el('span', { html: fmtQ(t) }))))))));
}

function learnList() {
  stopLive(); document.title = 'Learn · Catalyst';
  app.innerHTML = '';
  app.append(el('div', { class: 'learn-list scr' },
    el('div', { class: 'lhead' }, el('a', { class: 'back', href: '#/', html: '<svg viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7"/></svg>Menu' }), el('h1', {}, 'Learn'), el('p', { class: 'muted' }, 'Each lesson is a short cartoon. Every scene ends with a quick check.')),
    el('div', { class: 'lgrid' }, LESSONS.map((L, i) => {
      const u = UNITS.find(x => x.id === L.u), st = state.learn[L.id] || {};
      return el('a', { class: `lcard c-${u.color}` + (st.watched ? ' done' : ''), href: '#/learn/' + L.id },
        el('span', { class: 'ln' }, String(i + 1)),
        el('b', {}, L.title), el('span', {}, L.blurb),
        el('small', {}, st.watched ? '✓ Watched' : `${L.scenes().length} scenes`));
    }))));
}

function lesson(id, sceneIx) {
  stopLive();
  const L = LESSONS.find(x => x.id === id); if (!L) return learnList();
  const i = LESSONS.indexOf(L), u = UNITS.find(x => x.id === L.u);
  document.title = L.title + ' · Catalyst';
  const body = el('div', { class: 'lvl-body' });
  app.innerHTML = '';
  app.append(el('div', { class: 'lvl-head' },
    el('a', { class: 'back', href: '#/learn', html: '<svg viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7"/></svg>Lessons' }),
    el('div', { class: 'lvl-title' }, el('span', { class: 'eye c-' + u.color }, `Lesson ${i + 1} of ${LESSONS.length}`), el('h2', {}, L.title)),
    el('button', { class: 'btn sm ghost practice', type: 'button', onclick: () => practice(L) }, 'Practice this unit ▸')), body);
  live = ponder(body, L.scenes(), {
    start: sceneIx,
    doneLabel: 'Practice this unit',
    onDone: () => { practice(L); }
  });
  /* mark watched once the last scene's check is passed */
  const t = setInterval(() => {
    if (!live || !body.isConnected) return clearInterval(t);
    if (live.state.finished) { clearInterval(t); state.learn[L.id] = Object.assign({}, state.learn[L.id], { watched: true }); save(); addNext(body, i); }
  }, 500);
}
function addNext(body, i) {
  const end = body.querySelector('.pz-side .actions');
  if (!end || end.querySelector('.nextl')) return;
  if (i < LESSONS.length - 1) end.append(el('a', { class: 'btn ghost nextl', href: '#/learn/' + LESSONS[i + 1].id }, 'Next lesson ▸'));
}
let pendingPlay = null;
function practice(L) {
  stopLive();
  pendingPlay = { ids: QB.filter(q => q.u === L.u).map(q => q.id), typed: true, preset: { sets: ['real', 'tips'], units: [L.u] } };
  if (location.hash === '#/study') route(); else location.hash = '#/study';
}

function route() {
  const h = location.hash.replace(/^#\/?/, '');
  const [a, b, c] = h.split('/');
  document.body.classList.remove('playing');
  scrollTo(0, 0);
  if (a === 'learn' && b) return lesson(b, +c || 0);
  if (a === 'learn') return learnList();
  if (a === 'study' || a === 'quiz') {
    if (a === 'quiz') return location.replace('#/study');
    stopLive(); document.title = 'Study · Catalyst';
    if (pendingPlay) { const c = pendingPlay; pendingPlay = null; return studyPlay(app, c); }
    return studySetup(app);
  }
  return home();
}
window.addEventListener('hashchange', route);
$('#soundBtn').addEventListener('click', () => { state.sound = !state.sound; renderHUD(); save(); if (state.sound) Sound.pop(); });
renderHUD();
route();
