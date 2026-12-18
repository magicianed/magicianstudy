// Quiz mode: solo, no cannon. The real test questions one at a time with four
// coloured answer tiles. A wrong pick shows the right answer and makes you wait
// 3 seconds before the next question. END (or finishing) shows what you missed
// and what you got right, each with a button to replay just those questions.
(function () {
  const $ = (id) => document.getElementById(id);
  const { UNITS } = window.CP_QUESTIONS;
  const PENALTY = 3;                       // seconds you sit out after a wrong answer
  const RIGHT_PAUSE = 900;                 // ms to enjoy a right answer
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const shuffle = (a) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

  // The 30 real test questions, in test order.
  const REAL = [];
  for (const u of UNITS) for (const t of u.topics) for (const it of t.items) if (it.gk) REAL.push({ it, topic: t.title });

  let hooks = null;          // { show(id), SFX, onClose() }
  let pool = [];             // questions this run uses
  let queue = [], cur = null, order = [], results = [], streak = 0, locked = false, timer = null, run = 0;

  function start(qs) {
    pool = qs && qs.length ? qs : REAL;
    queue = shuffle(pool.slice());
    results = []; streak = 0; run++;
    hooks.show('quiz');
    next();
  }

  function next() {
    clearTimeout(timer);
    $('qzPenalty').classList.remove('on');
    if (!queue.length) { finish(); return; }
    cur = queue.shift();
    order = shuffle(cur.it.options.map((_, i) => i));
    locked = false;
    $('qzTopic').textContent = cur.topic.toUpperCase();
    $('qzText').textContent = cur.it.q;
    $('qzText').classList.toggle('long', cur.it.q.length > 130);
    $('qzGrid').innerHTML = order.map((oi, k) =>
      `<button class="qz-opt c${k}" data-k="${k}"><span class="k">${'ABCD'[k]}</span><span class="t">${esc(cur.it.options[oi])}</span></button>`).join('');
    for (const b of $('qzGrid').children) b.onclick = () => pick(+b.dataset.k);
    stats();
  }

  function stats() {
    const done = results.length, right = results.filter((r) => r.ok).length;
    $('qzProg').textContent = `${Math.min(done + 1, pool.length)}/${pool.length}`;
    $('qzScore').textContent = `${right} right`;
    $('qzStreak').textContent = streak >= 2 ? `🔥 ${streak} in a row` : '';
  }

  function pick(k) {
    if (locked || !cur) return;
    locked = true;
    const oi = order[k], ok = oi === cur.it.a;
    results.push({ q: cur, ok, picked: cur.it.options[oi] });
    const tiles = [...$('qzGrid').children];
    tiles.forEach((t, i) => {
      t.classList.add(order[i] === cur.it.a ? 'right' : (i === k ? 'wrong' : 'dim'));
    });
    const myRun = run;
    if (ok) {
      streak++; hooks.SFX.correct(); stats();
      timer = setTimeout(() => { if (run === myRun) next(); }, RIGHT_PAUSE);
    } else {
      streak = 0; hooks.SFX.wrong(); stats();
      // Sit out the penalty, with the right answer on screen.
      $('qzPenAns').textContent = cur.it.options[cur.it.a];
      let left = PENALTY;
      $('qzCount').textContent = left;
      $('qzPenalty').classList.add('on');
      const tick = () => {
        if (run !== myRun) return;
        left--;
        if (left <= 0) { next(); return; }
        $('qzCount').textContent = left;
        timer = setTimeout(tick, 1000);
      };
      timer = setTimeout(tick, 1000);
    }
  }

  function finish() {
    clearTimeout(timer); run++;
    $('qzPenalty').classList.remove('on');
    const wrong = results.filter((r) => !r.ok), right = results.filter((r) => r.ok);
    const n = results.length;
    $('qzSummary').innerHTML = n
      ? `<b>${right.length}</b> / ${n} right · ${Math.round(right.length / n * 100)}%` + (n < pool.length ? ` <span class="dimtxt">(answered ${n} of ${pool.length})</span>` : '')
      : 'You didn’t answer any questions.';
    section('qzWrong', `✗ MISSED (${wrong.length})`, wrong, false);
    section('qzRight', `✓ GOT RIGHT (${right.length})`, right, true);
    hooks.show('quizEnd');
    $('quizEnd').querySelector('.qz-end-card').scrollTop = 0;
  }

  // One results section: header (click to collapse), "play just these", list.
  function section(id, title, rows, collapsed) {
    const el = $(id);
    el.classList.toggle('collapsed', collapsed);
    el.querySelector('.qz-sec-title').textContent = title;
    const play = el.querySelector('.qz-only');
    play.disabled = !rows.length;
    play.onclick = (e) => { e.stopPropagation(); hooks.SFX.click(); start(rows.map((r) => r.q)); };
    el.querySelector('.qz-sec-head').onclick = () => { hooks.SFX.click(); el.classList.toggle('collapsed'); };
    el.querySelector('.qz-list').innerHTML = rows.length ? rows.map((r) => `<li><div class="qq">${esc(r.q.it.q)}</div>` +
      (r.ok ? `<div class="ya">✓ ${esc(r.picked)}</div>`
        : `<div class="na">✗ You said: ${esc(r.picked)}</div><div class="ya">✓ Answer: ${esc(r.q.it.options[r.q.it.a])}</div>`) + '</li>').join('')
      : '<li class="none">None.</li>';
  }

  function init(h) {
    hooks = h;
    $('qzEnd').onclick = () => { hooks.SFX.click(); finish(); };
    $('qzAgain').onclick = () => { hooks.SFX.click(); start(pool); };
    $('qzClose').onclick = () => { hooks.SFX.click(); clearTimeout(timer); run++; hooks.onClose(); };
    // Keys 1-4 or A-D pick a tile.
    document.addEventListener('keydown', (e) => {
      if (!$('quiz').classList.contains('on') || e.target.tagName === 'INPUT') return;
      const k = '1234'.indexOf(e.key) >= 0 ? '1234'.indexOf(e.key) : 'abcd'.indexOf(e.key.toLowerCase());
      if (k >= 0 && e.key.length === 1 && cur && k < order.length) pick(k);
    });
  }

  window.CP_Quiz = { init, start, REAL };
})();
