'use strict';
/* Catalyst — Study: question on top, 4 coloured answers on the bottom, wrong = wait 3 seconds.
   Short answers are typed, with a hint that turns them into multiple choice.
   Solo: no bots, no lobby. It cycles through the questions forever and brings misses back.
   End (top left) shows what you missed (open) and what you got right (folded), each with "Play just these". */

const SUPD = '⁰¹²³⁴⁵⁶⁷⁸⁹', SUBD = '₀₁₂₃₄₅₆₇₈₉';
function normTxt(s) {
  return String(s).toLowerCase()
    .replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹]/g, c => SUPD.indexOf(c)).replace(/[₀₁₂₃₄₅₆₇₈₉]/g, c => SUBD.indexOf(c))
    .replace(/[−–—₋⁻]/g, '-').replace(/⁺/g, '+').replace(/\^/g, '').replace(/aluminium/g, 'aluminum')
    .replace(/[.!?'"’“”]/g, '').replace(/\s+/g, ' ').trim();
}
function ansKey(s) {
  let k = normTxt(s).replace(/^(a|an|the) /, '').replace(/[\s,;:]/g, '');
  const m = k.match(/^(\d+)([+-])$/); if (m) k = m[2] + m[1];
  return k;
}
function lev(a, b) {
  if (a === b) return 0; if (!a.length) return b.length; if (!b.length) return a.length;
  let prev = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const cur = [i];
    for (let j = 1; j <= b.length; j++) cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    prev = cur;
  }
  return prev[b.length];
}
function checkTyped(q, input) {
  const x = ansKey(input); if (!x) return false;
  const acc = (q.t || []).map(ansKey).concat([ansKey(q.a)]);
  if (acc.includes(x)) return true;
  const tol = x.length >= 12 ? 2 : x.length >= 5 ? 1 : 0;
  if (!tol || /\d/.test(x)) return false;             /* numbers and formulas must be exact */
  const best = Math.min(...acc.map(a => lev(a, x)));
  if (best > tol) return false;
  return best < Math.min(...q.d.map(d => lev(ansKey(d), x)));
}
/* ²³⁹₉₃Np → a stacked nuclide; everything else is escaped */
function fmtQ(s) {
  return escH(s).replace(/([⁰¹²³⁴⁵⁶⁷⁸⁹]+)([₋₀₁₂₃₄₅₆₇₈₉]+)([A-Z][a-z]?|[a-zγ])/g, (m, a, z, sym) =>
    `<span class="nuc"><span class="nz2"><sup>${a.replace(/./g, c => SUPD.indexOf(c))}</sup><sub>${z.replace(/₋/g, '−').replace(/[₀₁₂₃₄₅₆₇₈₉]/g, c => SUBD.indexOf(c))}</sub></span>${sym}</span>`);
}
const unitOf = q => UNITS.find(u => u.id === q.u);
const SHAPE = [
  '<svg viewBox="0 0 24 24"><path d="M12 3 L22 20 H2 Z"/></svg>',
  '<svg viewBox="0 0 24 24"><path d="M12 2 L22 12 L12 22 L2 12 Z"/></svg>',
  '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"/></svg>',
  '<svg viewBox="0 0 24 24"><rect x="3" y="3" width="18" height="18" rx="2"/></svg>'
];

/* ─────────────────────────── setup screen ─────────────────────────── */
function studySetup(host, preset = {}) {
  const cfg = { sets: new Set(preset.sets || ['real']), units: new Set(preset.units || UNITS.map(u => u.id)), typed: preset.typed !== false };
  const missedIds = () => (state.study.missed || []).filter(id => QBY[id]);
  const pool = () => {
    if (cfg.sets.has('missed')) return missedIds().filter(id => cfg.units.has(QBY[id].u));
    return QB.filter(q => cfg.sets.has(q.src) && cfg.units.has(q.u)).map(q => q.id);
  };
  const wrap = el('div', { class: 'setup scr' });
  host.innerHTML = ''; host.append(wrap);
  function paint() {
    const ids = pool(), nTyped = ids.filter(id => QBY[id].t).length;
    wrap.innerHTML = '';
    const setCard = (key, title, sub, n) => el('button', { type: 'button', class: 'set-card' + (cfg.sets.has(key) ? ' on' : '') + (n ? '' : ' empty'), 'aria-pressed': String(cfg.sets.has(key)), disabled: !n,
      onclick: () => { Sound.tap(); if (key === 'missed') { cfg.sets = new Set(cfg.sets.has('missed') ? ['real'] : ['missed']); } else { cfg.sets.delete('missed'); cfg.sets.has(key) ? cfg.sets.delete(key) : cfg.sets.add(key); } paint(); } },
      el('span', { class: 'tick', html: '<svg viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>' }), el('span', { class: 'set-t' }, el('b', {}, title), el('small', {}, sub)), el('span', { class: 'set-n' }, String(n)));
    const nReal = QB.filter(q => q.src === 'real').length, nTips = QB.filter(q => q.src === 'tips').length, nMiss = missedIds().length;
    wrap.append(
      el('div', { class: 'setup-head' }, el('h1', {}, 'Study'), el('p', { class: 'muted' }, 'Question on top, four colors on the bottom. Miss one and you wait 3 seconds. Short answers get a hint that turns them into multiple choice.')),
      el('h3', { class: 'setup-h' }, 'Questions'),
      el('div', { class: 'set-cards' },
        setCard('real', 'Real test questions', 'The class Blooket: closest to the actual test', nReal),
        setCard('tips', 'Friend’s tips', 'Charges, α β γ, 2n², the 5 formulas, physical vs chemical', nTips),
        setCard('missed', 'Still missed', 'Only the ones you’ve gotten wrong and not fixed yet', nMiss)),
      el('h3', { class: 'setup-h' }, 'Units'),
      el('div', { class: 'unit-chips' },
        el('button', { type: 'button', class: 'uchip all' + (cfg.units.size === UNITS.length ? ' on' : ''), onclick: () => { Sound.tap(); cfg.units = new Set(cfg.units.size === UNITS.length ? [] : UNITS.map(u => u.id)); paint(); } }, 'All'),
        UNITS.map(u => el('button', { type: 'button', class: `uchip c-${u.color}` + (cfg.units.has(u.id) ? ' on' : ''), 'aria-pressed': String(cfg.units.has(u.id)), onclick: () => { Sound.tap(); cfg.units.has(u.id) ? cfg.units.delete(u.id) : cfg.units.add(u.id); paint(); } }, `${u.id}. ${u.name}`))),
      el('label', { class: 'toggle' }, el('input', { type: 'checkbox', checked: cfg.typed, onchange: e => { cfg.typed = e.target.checked; Sound.tap(); paint(); } }), el('span', { class: 'tg' }), el('span', {}, el('b', {}, 'Short answers'), el('small', {}, ` ${nTyped} of these get typed like the real test (with a hint button)`))),
      el('div', { class: 'actions' },
        el('button', { class: 'btn primary big', type: 'button', disabled: !ids.length, onclick: () => { Sound.pop(); studyPlay(host, { ids, typed: cfg.typed, preset: { sets: [...cfg.sets], units: [...cfg.units], typed: cfg.typed } }); } }, ids.length ? `Start · ${ids.length} question${ids.length > 1 ? 's' : ''}` : 'Pick some questions'),
        el('a', { class: 'btn ghost', href: '#/' }, 'Back')));
  }
  paint();
}

/* ─────────────────────────── the game ─────────────────────────── */
function studyPlay(host, cfg) {
  const all = cfg.ids.map(id => QBY[id]).filter(Boolean);
  let queue = shuffle(all), qi = 0, round = 1, cur = null, locked = false, score = 0, streak = 0, bestStreak = 0, answered = 0, nRight = 0, alive = true;
  let contT = 0, nextT = 0, hinted = false, choices = [];
  const res = new Map();   /* id → { right, yours } */

  const endB = el('button', { class: 'p-end', type: 'button', onclick: () => finish() }, el('span', { html: '<svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg>' }), 'End');
  const prog = el('div', { class: 'p-prog' });
  const stats = el('div', { class: 'p-stats' });
  const unitTag = el('span', { class: 'p-unit' });
  const qText = el('div', { class: 'p-qtext', 'aria-live': 'polite' });
  const typed = el('div', { class: 'p-typed' });
  const ans = el('div', { class: 'p-ans' });
  const fb = el('div', { class: 'p-fb', 'aria-live': 'assertive' });
  const root = el('div', { class: 'play' },
    el('div', { class: 'p-top' }, endB, prog, stats),
    el('div', { class: 'p-qcard' }, unitTag, qText),
    typed, ans, fb);
  host.innerHTML = ''; host.append(root);
  document.body.classList.add('playing');

  function paintTop() {
    prog.innerHTML = '';
    prog.append(el('span', {}, `Question ${answered + 1}`)); if (round > 1) prog.append(el('span', { class: 'round' }, `Round ${round}`));
    stats.innerHTML = '';
    stats.append(el('span', { class: 'st-streak' + (streak >= 3 ? ' hot' : '') }, el('span', { html: '<svg viewBox="0 0 24 24"><path d="M12 2c1 4 5 6 5 11a5 5 0 0 1-10 0c0-2 1-3 2-4 0 2 1 3 2 3 0-4-1-6 1-10z"/></svg>' }), String(streak)),
      el('span', { class: 'st-score' }, score.toLocaleString()));
  }
  function nextQ() {
    if (!alive) return;
    clearTimeout(nextT); clearTimeout(contT);
    if (qi >= queue.length) {
      round++; const last = cur; queue = shuffle(all); if (queue.length > 1 && queue[0] === last) queue.push(queue.shift()); qi = 0;
    }
    cur = queue[qi]; locked = false; hinted = false;
    fb.className = 'p-fb'; fb.innerHTML = '';
    const u = unitOf(cur);
    unitTag.className = 'p-unit c-' + u.color; unitTag.textContent = `${u.id} · ${u.name}${cur.src === 'tips' ? ' · friend’s tip' : ''}`;
    qText.innerHTML = fmtQ(cur.q);
    qText.classList.toggle('long', cur.q.length > 90);
    if (!RM && qText.animate) qText.animate([{ opacity: 0, transform: 'translateY(8px)' }, { opacity: 1, transform: 'none' }], { duration: 320, easing: 'cubic-bezier(.2,.8,.2,1)' });
    choices = shuffle([cur.a, ...cur.d]);
    paintTop();
    if (cfg.typed && cur.t) showTyped(); else { typed.innerHTML = ''; typed.hidden = true; showChoices(); }
  }
  function showChoices() {
    ans.innerHTML = ''; ans.hidden = false;
    const longest = Math.max(...choices.map(c => c.length));
    ans.className = 'p-ans' + (longest > 70 ? ' xs' : longest > 38 ? ' sm' : longest < 18 ? ' lg' : '');
    choices.forEach((c, i) => {
      const b = el('button', { type: 'button', class: 'tile t' + i },
        el('span', { class: 'shape', html: SHAPE[i] }), el('span', { class: 'tt', html: fmtQ(c) }), el('span', { class: 'kbd' }, String(i + 1)));
      b.onclick = () => pick(i, b);
      if (!RM && b.animate) b.animate([{ opacity: 0, transform: 'scale(.9)' }, { opacity: 1, transform: 'none' }], { duration: 300, delay: i * 50, easing: 'cubic-bezier(.2,1.4,.4,1)', fill: 'backwards' });
      ans.append(b);
    });
  }
  function showTyped() {
    ans.innerHTML = ''; ans.hidden = true; typed.hidden = false; typed.innerHTML = '';
    const inp = el('input', { type: 'text', class: 'p-input', placeholder: 'Type your answer…', autocomplete: 'off', autocapitalize: 'off', spellcheck: 'false', enterkeyhint: 'done', 'aria-label': 'Your answer' });
    const go = el('button', { type: 'button', class: 'btn primary', onclick: () => submitTyped(inp) }, 'Check');
    const hint = el('button', { type: 'button', class: 'p-hint', onclick: () => { if (locked) return; hinted = true; Sound.tap(); typed.hidden = true; showChoices(); } },
      el('span', { html: '<svg viewBox="0 0 24 24"><path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2.1h5c0-.9.4-1.6 1-2.1A6 6 0 0 0 12 3z"/></svg>' }), 'Hint: show 4 choices');
    inp.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); submitTyped(inp); } });
    typed.append(el('div', { class: 'p-trow' }, inp, go), el('div', { class: 'p-trow2' }, el('span', { class: 'muted sm' }, 'Short answer, like the real test.'), hint));
    setTimeout(() => { if (alive && document.activeElement !== inp && !matchMedia('(hover: none)').matches) inp.focus(); }, 60);
  }
  function submitTyped(inp) {
    if (locked) return;
    const v = inp.value.trim(); if (!v) { shake(inp); return; }
    const ok = checkTyped(cur, v);
    inp.disabled = true; inp.classList.add(ok ? 'ok' : 'bad'); typed.querySelectorAll('button').forEach(b => (b.disabled = true));
    resolve(ok, v, { typed: true, inp });
  }
  function pick(i, b) {
    if (locked) return;
    const ok = choices[i] === cur.a;
    [...ans.children].forEach((t, j) => { if (choices[j] === cur.a) t.classList.add('right'); else if (j === i) t.classList.add('wrong'); else t.classList.add('dim'); });
    resolve(ok, choices[i], { tile: b });
  }
  function resolve(ok, yours, how) {
    locked = true; answered++;
    const prev = res.get(cur.id);
    if (ok) {
      streak++; bestStreak = Math.max(bestStreak, streak); nRight++;
      let pts = Math.round(100 * (1 + Math.min(streak - 1, 10) * .1));
      if (how.typed) pts += 50;
      if (hinted) pts = Math.round(pts / 2);
      score += pts;
      if (!prev) res.set(cur.id, { right: true, yours });
      Sound.good(); state.xp += 2; renderHUD(); save();
      fb.className = 'p-fb show good';
      fb.innerHTML = '';
      fb.append(el('div', { class: 'fb-main' }, el('b', {}, pick2(['Correct!', 'Nice!', 'Yes!', 'Nailed it!', 'Bonded!'])), el('span', { class: 'pts' }, '+' + pts)),
        how.typed ? el('div', { class: 'fb-sub', html: 'Answer: ' + fmtQ(cur.a) }) : null);
      if (how.tile && !RM && how.tile.animate) how.tile.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.04)' }, { transform: 'scale(1)' }], { duration: 300 });
      paintTop();
      nextT = setTimeout(advance, how.typed ? 1500 : 1050);
    } else {
      streak = 0; Sound.bad();
      res.set(cur.id, { right: false, yours });
      if (how.tile) shake(how.tile);
      if (how.typed) { [...ans.children].forEach(t => t.remove()); }
      /* study: bring it back a few questions later */
      { const at = Math.min(queue.length, qi + 4); queue.splice(at, 0, cur); }
      fb.className = 'p-fb show bad';
      fb.innerHTML = '';
      const ring = el('span', { class: 'ring3' }, el('span', {}, '3'));
      const cont = el('button', { type: 'button', class: 'btn primary', disabled: true, onclick: () => advance() }, 'Continue');
      const override = how.typed ? el('button', { type: 'button', class: 'linkbtn sm', onclick: () => {
        res.set(cur.id, { right: true, yours }); nRight++; streak = 1; { const k = queue.indexOf(cur, qi + 1); if (k > 0) queue.splice(k, 1); }
        override.remove(); fb.className = 'p-fb show good'; fb.querySelector('.fb-main b').textContent = 'Counted as right'; paintTop(); Sound.good();
      } }, 'I typed it right, count it') : null;
      fb.append(el('div', { class: 'fb-main' }, el('b', {}, how.typed ? 'Not quite' : 'Wrong'), ring),
        el('div', { class: 'fb-sub', html: 'Answer: <strong>' + fmtQ(cur.a) + '</strong>' }),
        cur.why ? el('div', { class: 'fb-why', html: fmtQ(cur.why) }) : null,
        el('div', { class: 'fb-act' }, override, cont));
      paintTop();
      let n = 3;
      const tick = () => {
        if (!alive) return;
        n--;
        if (n > 0) { ring.firstChild.textContent = String(n); contT = setTimeout(tick, 1000); }
        else { ring.classList.add('done'); ring.firstChild.textContent = '✓'; cont.disabled = false; cont.classList.add('ready'); if (!matchMedia('(hover: none)').matches) cont.focus(); }
      };
      contT = setTimeout(tick, 1000);
    }
  }
  const pick2 = a => a[Math.floor(Math.random() * a.length)];
  function advance() { if (!alive) return; const b = fb.querySelector('.btn'); if (b && b.disabled) return; qi++; nextQ(); }
  function finish() {
    if (!alive) return;
    alive = false; clearTimeout(nextT); clearTimeout(contT); document.removeEventListener('keydown', onKey);
    document.body.classList.remove('playing');
    /* remember what's still missed */
    const miss = new Set(state.study.missed || []);
    res.forEach((r, id) => { if (r.right) miss.delete(id); else miss.add(id); });
    state.study.missed = [...miss];
    state.study.best = Math.max(state.study.best || 0, score);
    save();
    summary(host, cfg, { res, score, bestStreak, answered, nRight });
  }
  const onKey = e => {
    if (!alive || !root.isConnected) return document.removeEventListener('keydown', onKey);
    if (e.target.closest && e.target.closest('input, textarea')) return;
    if (!locked && !ans.hidden && /^[1-4]$/.test(e.key)) { const b = ans.children[+e.key - 1]; if (b) { e.preventDefault(); b.click(); } }
    else if (locked && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); advance(); }
    else if (e.key === 'Escape') finish();
  };
  document.addEventListener('keydown', onKey);
  nextQ();
  window.PLAYTEST = { cur: () => cur, choices: () => choices, answer: right => { if (!ans.hidden) { const i = choices.findIndex(c => (c === cur.a) === right); ans.children[i].click(); } else { const inp = typed.querySelector('input'); inp.value = right ? (cur.t[0]) : 'zzz'; submitTyped(inp); } }, advance, finish, get locked() { return locked; } };
}

/* ─────────────────────────── the end screen ─────────────────────────── */
function summary(host, cfg, r) {
  const wrong = [], right = [];
  cfg.ids.forEach(id => { const x = r.res.get(id); if (!x) return; (x.right ? right : wrong).push([QBY[id], x]); });
  const pct = r.answered ? Math.round(r.nRight / r.answered * 100) : 0;
  const head = !r.answered ? 'See you next time' : r.answered < 10 ? 'Study session done'
    : pct >= 90 ? 'Exam-ready!' : pct >= 75 ? 'Solid run' : pct >= 50 ? 'Getting there' : 'Keep going';
  const playThese = list => el('button', { type: 'button', class: 'btn sm', onclick: e => { e.preventDefault(); e.stopPropagation(); Sound.pop(); studyPlay(host, Object.assign({}, cfg, { ids: list.map(([q]) => q.id) })); } }, '▶ Play just these');
  const item = ([q, x], bad) => el('li', { class: 'sum-item' + (bad ? ' bad' : '') },
    el('span', { class: 'si-u c-' + unitOf(q).color }, String(q.u)),
    el('div', {}, el('p', { class: 'si-q', html: fmtQ(q.q) }),
      bad ? el('p', { class: 'si-y', html: 'You said: ' + fmtQ(x.yours) }) : null,
      el('p', { class: 'si-a', html: (bad ? 'Answer: ' : '') + fmtQ(q.a) }),
      bad && q.why ? el('p', { class: 'si-why', html: fmtQ(q.why) }) : null));
  const sec = (list, bad, open) => {
    const d = el('details', { class: 'sum-sec ' + (bad ? 'bad' : 'good') });
    if (open) d.open = true;
    d.append(el('summary', {}, el('span', { class: 'chev', html: '<svg viewBox="0 0 24 24"><path d="M8 10l4 4 4-4"/></svg>' }), el('b', {}, bad ? `Missed (${list.length})` : `Got right (${list.length})`), list.length ? playThese(list) : null),
      list.length ? el('ol', {}, list.map(x => item(x, bad))) : el('p', { class: 'muted sum-empty' }, bad ? 'Nothing missed. Clean run!' : 'None yet.'));
    return d;
  };
  const wrap = el('div', { class: 'summary scr' },
    el('div', { class: 'sum-head' },
      el('p', { class: 'eyebrow' }, 'Study results'),
      el('h1', {}, head),
      el('div', { class: 'sum-stats' },
        el('div', {}, el('b', {}, r.score.toLocaleString()), el('small', {}, 'points')),
        el('div', {}, el('b', {}, pct + '%'), el('small', {}, `${r.nRight} / ${r.answered} right`)),
        el('div', {}, el('b', {}, String(r.bestStreak)), el('small', {}, 'best streak')))),
    sec(wrong, true, true), sec(right, false, false),
    el('div', { class: 'actions center' },
      el('button', { class: 'btn primary', type: 'button', onclick: () => { Sound.pop(); studyPlay(host, cfg); } }, 'Play again'),
      el('button', { class: 'btn', type: 'button', onclick: () => { location.hash = '#/'; } }, 'Close')));
  host.innerHTML = ''; host.append(wrap);
  scrollTo(0, 0);
  if (pct >= 80 && r.answered >= 10) { confetti(); Sound.win(); }
  window.SUMTEST = { wrong: wrong.map(([q]) => q.id), right: right.map(([q]) => q.id) };
}
