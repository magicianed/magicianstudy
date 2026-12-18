(function () {
  const $ = (id) => document.getElementById(id);
  const Scene = window.CP_Scene, Net = window.CP_Net, SFX = window.CP_SFX;
  const { UNITS } = window.CP_QUESTIONS;
  const COLORS = window.CP_COLORS;

  // ---------- prefs ----------
  const me = {
    name: localStorage.getItem('cp-name') || '',
    color: localStorage.getItem('cp-color') || COLORS[Math.floor(Math.random() * COLORS.length)],
  };
  $('name').value = me.name;
  $('name').addEventListener('input', () => { me.name = $('name').value.trim(); localStorage.setItem('cp-name', me.name); });
  function drawSwatches() {
    $('swatches').innerHTML = '';
    for (const c of COLORS) {
      const b = document.createElement('button');
      b.className = 'sw' + (c === me.color ? ' sel' : '');
      b.style.background = c; b.title = 'Bandana colour';
      b.onclick = () => { me.color = c; localStorage.setItem('cp-color', c); drawSwatches(); SFX.click(); };
      $('swatches').appendChild(b);
    }
  }
  drawSwatches();
  const joinParam = new URLSearchParams(location.search).get('join');
  if (joinParam) $('code').value = joinParam.toUpperCase().slice(0, 4);

  const homeErr = document.createElement('div');
  homeErr.id = 'homeErr';
  homeErr.style.cssText = 'color:#ff8a9a;font-size:.8em;margin-top:calc(var(--u)*2);text-align:center;min-height:1em';
  document.querySelector('.home-card').appendChild(homeErr);

  Scene.init($('scene'));

  // ---------- screens ----------
  function show(id) {
    for (const s of document.querySelectorAll('.screen')) s.classList.toggle('on', s.id === id);
  }
  let toastTimer = null;
  function toast(text, small, ms) {
    const t = $('toast');
    t.textContent = text; t.classList.toggle('small', !!small); t.classList.add('on');
    clearTimeout(toastTimer); toastTimer = setTimeout(() => t.classList.remove('on'), ms || 1500);
  }
  let revealTimer = null;
  function reveal(html, ms) {
    const r = $('reveal');
    r.innerHTML = html; r.classList.add('on');
    clearTimeout(revealTimer); revealTimer = setTimeout(() => r.classList.remove('on'), ms || 3000);
  }

  // ---------- session ----------
  let sess = null;      // {role:'host'|'client', game, peer, conn, conns, myId}
  let state = null;
  let busyToken = 0;

  const hello = () => ({ t: 'hello', v: 1, name: me.name || 'Skeleton', color: me.color });
  const safeSend = (conn, msg) => { try { if (conn && conn.open) conn.send(msg); } catch (e) {} };

  function send(msg) {
    if (!sess) return;
    if (sess.role === 'host') sess.game.handle(sess.myId, msg);
    else safeSend(sess.conn, msg);
  }

  function startHosting({ peer, code, quick, practice }) {
    const myId = 'h-' + Math.random().toString(36).slice(2, 9);
    const conns = {};
    const game = new window.CP_HostGame({
      code, quick, practice,
      broadcast: (msg) => { for (const id in conns) safeSend(conns[id], msg); onMessage(msg); },
      sendTo: (id, msg) => { if (id === myId) onMessage(msg); else if (conns[id]) safeSend(conns[id], msg); },
    });
    sess = { role: 'host', game, peer, conns, myId };
    game.addPlayer({ id: myId, name: me.name || 'Skeleton', color: me.color });
    if (peer) {
      peer.on('connection', (conn) => {
        conn.on('data', (msg) => {
          if (!conn._pid) {
            if (!msg || msg.t !== 'hello') return;
            const id = conn.peer;
            const err = game.addPlayer({ id, name: msg.name, color: msg.color });
            if (err) { safeSend(conn, { t: 'reject', reason: err }); setTimeout(() => conn.close(), 600); return; }
            conn._pid = id; conns[id] = conn;
            safeSend(conn, { t: 'welcome', you: id, code, quick: !!quick });
            game.dirty = true;
            return;
          }
          game.handle(conn._pid, msg);
        });
        const gone = () => { if (conn._pid && conns[conn._pid] === conn) { delete conns[conn._pid]; game.removePlayer(conn._pid); } };
        conn.on('close', gone);
        conn.on('error', gone);
      });
      // If the link to the matchmaking server drops, get it back so new people can still join.
      peer.on('disconnected', () => { if (sess && sess.peer === peer && !peer.destroyed) setTimeout(() => { try { peer.reconnect(); } catch (e) {} }, 1000); });
    }
    game.tick();
  }

  // A quick play host who is still alone keeps checking lower-numbered rooms,
  // so two lone players never sit waiting in different rooms.
  function watchQuickMerge(mySess) {
    let busyMerge = false;
    const timer = setInterval(async () => {
      if (sess !== mySess) { clearInterval(timer); return; }
      const g = mySess.game;
      if (busyMerge || g.players.length !== 1 || g.phase !== 'lobby' || mySess.slot <= 1) return;
      busyMerge = true;
      try {
        const r = await Net.quickMerge(hello(), mySess.slot);
        if (r && sess === mySess && g.players.length === 1 && g.phase === 'lobby') {
          clearInterval(timer);
          g.destroy(); try { mySess.peer.destroy(); } catch (e) {}
          sess = null; startClient(r);
        } else if (r) { try { r.conn.close(); r.peer.destroy(); } catch (e) {} }
      } catch (e) {}
      busyMerge = false;
    }, 7000);
  }

  function startClient({ peer, conn, welcome }) {
    sess = { role: 'client', peer, conn, myId: welcome.you };
    conn.on('data', onMessage);
    const lost = () => { if (sess && sess.conn === conn) endSession('Lost connection to the party host.'); };
    conn.on('close', lost);
    conn.on('error', lost);
  }

  function endSession(message) {
    const s = sess; sess = null; state = null;
    if (s) {
      if (s.game) s.game.destroy();
      try { if (s.conn) s.conn.close(); } catch (e) {}
      try { if (s.peer) s.peer.destroy(); } catch (e) {}
    }
    SFX.humStop();
    Scene.setMode('menu');
    for (const id in tagEls) { tagEls[id].remove(); delete tagEls[id]; }
    show('home');
    homeErr.textContent = message || '';
    if (history.replaceState && location.search.includes('join=')) history.replaceState(null, '', location.pathname + location.search.replace(/[?&]join=[A-Za-z]*/, '').replace(/^&/, '?'));
  }

  function busy(msg) { $('busyMsg').textContent = msg; show('busy'); }

  async function begin(fn) {
    SFX.unlock(); SFX.click();
    homeErr.textContent = '';
    if (!me.name) { me.name = 'Skeleton' + Math.floor(Math.random() * 90 + 10); $('name').value = me.name; localStorage.setItem('cp-name', me.name); }
    const token = ++busyToken;
    try {
      const res = await fn((m) => { if (token === busyToken) busy(m); });
      if (token !== busyToken) { // cancelled while we waited
        try { if (res && res.conn) res.conn.close(); } catch (e) {}
        try { if (res && res.peer) res.peer.destroy(); } catch (e) {}
        return;
      }
    } catch (e) {
      if (token !== busyToken) return;
      console.warn(e);
      endSession(e.message || 'Something went wrong.');
    }
  }

  $('btnCancel').onclick = () => { busyToken++; endSession(''); };

  $('btnQuick').onclick = () => begin(async (status) => {
    status('Looking for a room…');
    const r = await Net.quickPlay(hello(), status);
    if (r.role === 'host') { startHosting({ peer: r.peer, code: null, quick: true }); sess.slot = r.slot; watchQuickMerge(sess); }
    else startClient(r);
    return r;
  });
  $('btnHost').onclick = () => begin(async (status) => {
    status('Opening a party…');
    const r = await Net.hostParty();
    startHosting({ peer: r.peer, code: r.code });
    return r;
  });
  $('btnJoin').onclick = () => {
    const code = $('code').value.trim().toUpperCase();
    if (!/^[A-Z]{4}$/.test(code)) { homeErr.textContent = 'Party codes are 4 letters.'; $('code').focus(); return; }
    begin(async (status) => {
      status(`Joining ${code}…`);
      const r = await Net.joinParty(code, hello());
      startClient(r);
      return r;
    });
  };
  $('code').addEventListener('keydown', (e) => { if (e.key === 'Enter') $('btnJoin').click(); });
  $('btnPractice').onclick = () => begin(async () => { startHosting({ peer: null, practice: true }); return null; });
  window.CP_Quiz.init({ show, SFX, onClose: () => { show('home'); Scene.setMode('menu'); } });
  $('btnQuiz').onclick = () => { SFX.unlock(); SFX.click(); homeErr.textContent = ''; Scene.setMode('menu'); window.CP_Quiz.start(); };
  $('btnHow').onclick = () => { SFX.click(); $('howto').classList.add('on'); };
  $('btnHowClose').onclick = () => { SFX.click(); $('howto').classList.remove('on'); };
  $('btnStudy').onclick = $('btnStudyLobby').onclick = () => { SFX.click(); $('study').classList.add('on'); $('study').querySelector('.study-card').scrollTop = 0; };
  $('btnStudyClose').onclick = () => { SFX.click(); $('study').classList.remove('on'); };
  $('btnLeave').onclick = () => endSession('');
  $('btnOverLeave').onclick = () => endSession('');
  $('btnStart').onclick = () => { SFX.click(); send({ t: 'start' }); };
  $('btnAgain').onclick = () => { SFX.click(); send({ t: 'again' }); };
  $('btnBot').onclick = () => { SFX.click(); send({ t: 'addBot' }); };
  $('btnBotOff').onclick = () => { SFX.click(); send({ t: 'removeBot' }); };
  $('btnCopy').onclick = async () => {
    if (!state || !state.code) return;
    const url = location.origin + location.pathname + '?join=' + state.code;
    try { await navigator.clipboard.writeText(url); toast('Invite link copied!', true); }
    catch (e) { prompt('Copy this invite link:', url); }
  };
  $('btnMute').onclick = () => { const m = SFX.toggle(); $('btnMute').classList.toggle('off', m); };
  $('btnMute').classList.toggle('off', SFX.muted);

  // ---------- answering ----------
  let typingAt = 0, typingTimer = null;
  $('answer').addEventListener('input', () => {
    const now = Date.now();
    const push = () => { typingAt = Date.now(); send({ t: 'typing', text: $('answer').value }); };
    clearTimeout(typingTimer);
    if (now - typingAt > 90) push(); else typingTimer = setTimeout(push, 90);
  });
  $('answer').addEventListener('keydown', (e) => {
    if (e.key === 'Enter') { const v = $('answer').value.trim(); if (v) send({ t: 'answer', text: v }); }
  });
  function shakeBar() { const b = $('answerBar'); b.classList.remove('shake'); void b.offsetWidth; b.classList.add('shake'); }
  $('btnHint').onclick = () => {
    SFX.click();
    if (state && state.prompt && state.prompt.kind === 'list') {
      if (!state.prompt.hint) send({ t: 'hintVote' });
      if ($('answerBar').classList.contains('on')) $('answer').focus();
      return;
    }
    const open = !$('hints').classList.contains('open');
    $('hints').classList.toggle('open', open); $('btnHint').classList.toggle('open', open);
    if ($('answerBar').classList.contains('on')) $('answer').focus();
  };

  // ---------- messages from the host ----------
  function onMessage(msg) {
    if (!msg) return;
    if (msg.t === 'state') { const prev = state; state = msg.s; render(prev); }
    else if (msg.t === 'ev') onEvent(msg.e);
    else if (msg.t === 'kicked') endSession('You were removed from the party.');
    else if (msg.t === 'reveal') showMyAnswer(msg);
  }

  const nameOf = (id) => { const p = state && state.players.find((x) => x.id === id); return p ? p.name : 'Someone'; };
  const isMe = (id) => sess && id === sess.myId;

  function floatAt(id, text, cls) {
    const s = Scene.seat(id); if (!s) return;
    const d = document.createElement('div');
    d.className = 'float ' + cls; d.textContent = text;
    d.style.left = (s.x / Scene.W * 100) + '%'; d.style.top = ((s.y - 50) / Scene.H * 100) + '%';
    $('floaters').appendChild(d);
    setTimeout(() => d.remove(), 1500);
  }

  function onEvent(e) {
    switch (e.k) {
      case 'join': if (state && !isMe(e.id)) { SFX.join(); toast(`${e.name} joined`, true); } break;
      case 'leave': toast(`${e.name} left`, true); break;
      case 'start': toast('GO!'); SFX.yourTurn(); break;
      case 'correct':
        SFX.correct(); Scene.pose(e.id, 'cheer', 0.7); Scene.confettiAt(e.id);
        // Hidden test question: a check in their bubble (plus what they said,
        // once you're finished with the question yourself).
        if (e.hidden) flashBubble(e.id, 'ok', e.text);
        else setTimeout(() => floatAt(e.id, '✓ ' + e.text, 'good'), 20);
        if (isMe(e.id)) $('answer').value = '';
        if (e.heart) { setTimeout(() => { SFX.heart(); floatAt(e.id, '+1 ♥', 'good'); }, 300); }
        break;
      case 'wrong':
        SFX.wrong();
        if (e.hidden) flashBubble(e.id, 'no', e.text); else floatAt(e.id, '✗ ' + e.text, 'bad');
        if (isMe(e.id)) { shakeBar(); $('answer').value = ''; }
        if (e.strike === 1) toast(isMe(e.id) ? 'STRIKE ONE! ONE GUESS LEFT' : `${nameOf(e.id)}: strike one`, true);
        break;
      case 'used': SFX.wrong(); floatAt(e.id, e.text + ' already said', 'bad'); if (isMe(e.id)) { shakeBar(); $('answer').value = ''; } break;
      case 'allAnswered': toast('EVERYONE ANSWERED! NEXT QUESTION', true); break;
      case 'cleared': SFX.cleared(); toast('TOPIC CLEARED!'); break;
      case 'hintVote': if (!isMe(e.id)) toast(`${e.name} wants a hint 💡`, true); break;
      case 'hint': SFX.heart(); toast('HINT UNLOCKED!', true); break;
      case 'blast': {
        SFX.humStop();
        const name = nameOf(e.id);
        Scene.fire(e.id, () => {
          toast((e.strikes ? 'STRIKE TWO! ' : '') + (isMe(e.id) ? (e.out ? "YOU'RE OUT!" : 'YOU GOT BLASTED!') : `${name.toUpperCase()} ${e.out ? 'IS OUT!' : 'GOT BLASTED!'}`));
        });
        if (e.reveal) setTimeout(() => reveal(`<div class="rq">${esc(e.question)}</div>Answer: <b>${esc(e.reveal)}</b>`, 3200), 500);
        $('answer').value = '';
        break;
      }
      case 'win':
        SFX.win();
        if (e.id) { Scene.pose(e.id, 'cheer', 999); setTimeout(() => Scene.confettiAt(e.id), 200); }
        break;
    }
  }

  // The pop-up you get after your own answer (or blast).
  function showMyAnswer(m) {
    let head, body = '';
    const list = (xs) => xs.map((x) => `<b>${esc(x)}</b>`).join(', ');
    if (m.ok) head = '<span class="ok">✓ RIGHT!</span>';
    else if (m.blasted) head = '<span class="no">💥 BLASTED</span>';
    else if (m.used) head = `<span class="no">✗ ${esc(m.used)} was already said</span>`;
    else head = `<span class="no">✗ "${esc(m.typed)}" isn't right</span>`;
    if (m.full) {
      body = `Answer: <b>${esc(m.answer)}</b>`;
      if (m.full.toLowerCase() !== String(m.answer).toLowerCase()) body += `<div class="rfull">${esc(m.full)}</div>`;
    } else if (m.ok) {
      body = `<b>${esc(m.answer)}</b> counts.` + (m.last ? ' That was the last one!' : (m.others.length ? ` Still open: ${list(m.others)}` : ''));
    } else if (m.others && m.others.length) {
      body = `You could have said: ${list(m.others)}`;
    }
    setTimeout(() => reveal(`<div class="rhead">${head}</div><div class="rq">${esc(m.q)}</div>${body}`, m.ok ? 3000 : 4200), m.blasted ? 500 : 0);
  }

  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  // A check or an X that pops up in someone's speech bubble instead of what
  // they typed (hidden test questions).
  const flashes = {};
  function flashBubble(id, kind, text) {
    flashes[id] = { kind, text, until: Date.now() + (text ? 2200 : 1500), n: (flashes[id] ? flashes[id].n : 0) + 1 };
    if (state) renderTags(state, sess && sess.myId);
    setTimeout(() => { if (state && sess) renderTags(state, sess.myId); }, flashes[id].until - Date.now() + 50);
  }

  // ---------- drawing the state ----------
  function render(prev) {
    const s = state; if (!s || !sess) return;
    const myId = sess.myId;
    const amHost = s.hostId === myId;
    const inGame = s.phase === 'playing' || s.phase === 'blast';

    Scene.setPlayers(s.players);
    if (inGame) {
      Scene.setMode('game');
      Scene.setTurn(s.turn);
      Scene.setCharge(s.phase === 'playing' ? s.charge : 0);
      if (s.phase === 'playing') SFX.humSet(s.charge); else SFX.humStop();
    } else {
      Scene.setMode('lobby');
      SFX.humStop();
    }

    if (s.phase === 'lobby' || s.phase === 'countdown') { show('lobby'); renderLobby(s, amHost); }
    else if (inGame) { show('hud'); renderHud(s, prev, myId); }
    else if (s.phase === 'over') { show('over'); renderOver(s, amHost, prev); }
    renderTags(s, myId);
  }

  function seg(el, options, current, onPick, locked) {
    el.innerHTML = '';
    for (const [val, label] of options) {
      const b = document.createElement('button');
      const on = Array.isArray(current) ? current.includes(val) : current === val;
      b.className = on ? 'on' : ''; b.textContent = label;
      if (!locked) b.onclick = () => { SFX.click(); onPick(val); };
      el.appendChild(b);
    }
  }

  function renderLobby(s, amHost) {
    $('roomKind').textContent = s.quick ? 'QUICK PLAY' : s.practice ? 'PRACTICE' : 'PARTY CODE';
    const bots = s.players.filter((p) => p.isBot).length;
    $('roomCode').textContent = s.quick ? 'PUBLIC' : s.practice ? (bots ? 'VS BOTS' : 'SOLO') : s.code;
    $('btnCopy').style.display = s.code ? '' : 'none';
    const n = s.players.length;
    let status;
    if (s.quick) status = s.phase === 'countdown' ? `Game starts in ${s.countdown}… (${n}/8 skeletons)` : 'Waiting for one more skeleton to join… Share the site with a friend and have them hit Quick Play.';
    else if (s.practice) status = bots ? 'Pick your questions, then start. Last skeleton standing wins.' : 'Play solo (the questions just keep coming until your hearts run out), or add bots to play against.';
    else status = `${n}/8 skeletons in the party · ` + (amHost ? (n < 2 ? 'send your friend the code or invite link, or start solo' : 'start when everyone is here') : 'waiting for the host to start');
    $('lobbyStatus').textContent = status;

    const locked = !amHost || s.quick;
    document.querySelector('.lobby-card').classList.toggle('locked', locked);
    const st = s.settings;
    const set = (patch) => send({ t: 'settings', settings: Object.assign({}, st, patch) });
    seg($('setLives'), [[1, '1'], [2, '2'], [3, '3'], [4, '4'], [5, '5']], st.lives, (v) => set({ lives: v }), locked);
    // The fuse can only be switched off for multiple-choice-only question pools.
    const mcqOnly = st.mode === 'real' || st.mode === 'test';
    const fuses = [['short', 'SHORT'], ['normal', 'NORMAL'], ['long', 'LONG']].concat(mcqOnly ? [['off', 'OFF']] : []);
    seg($('setFuse'), fuses, st.fuse, (v) => set({ fuse: v }), locked);
    $('setFuse').title = mcqOnly ? 'OFF: the cannon never fires on time, only after two wrong guesses on a question' : 'How long the cannon takes to fire';
    seg($('setMode'), [['mixed', 'MIXED'], ['real', 'REAL TEST'], ['test', 'ALL MCQ'], ['list', 'NAME-ONE']], st.mode, (v) => set({ mode: v, fuse: v === 'real' || v === 'test' ? st.fuse : (st.fuse === 'off' ? 'normal' : st.fuse) }), locked);
    seg($('setEveryone'), [[true, 'ON'], [false, 'OFF']], st.everyoneMcq !== false, (v) => set({ everyoneMcq: v }), locked);
    seg($('setUnits'), UNITS.map((u) => [u.id, u.short]), st.units, (v) => {
      const has = st.units.includes(v);
      const next = has ? st.units.filter((x) => x !== v) : st.units.concat(v);
      if (next.length) set({ units: next });
    }, locked);

    $('btnBot').style.display = amHost && !s.quick ? '' : 'none';
    $('btnBot').disabled = n >= 8;
    $('btnBotOff').style.display = amHost && !s.quick && bots ? '' : 'none';
    $('btnStart').style.display = amHost && !s.quick ? '' : 'none';
    $('btnStart').disabled = n < 1;
    $('btnStart').textContent = n === 1 ? 'START SOLO' : 'START';
  }

  let choiceKey = '';
  function renderHud(s, prev, myId) {
    const p = s.prompt;
    const myTurn = s.turn === myId && s.phase === 'playing';
    const mine = s.players.find((x) => x.id === myId);
    if (p) {
      $('topicChip').textContent = (p.unit.split(' · ')[0] + ' · ' + p.topic).toUpperCase();
      $('gkBadge').style.display = p.gk ? 'inline-block' : 'none';
      if (p.kind === 'list') $('foundCount').textContent = `${p.used.length}/${p.total} FOUND`;
      else {
        // Strikes belong to whoever has the cannon right now.
        const k = (p.strikes && p.strikes[s.turn]) || 0;
        const marks = Array.from({ length: p.maxStrikes }, (_, i) => (i < k ? '✗' : '○')).join(' ');
        const done = p.everyone ? `${p.done.length}/${p.need} ANSWERED · ` : '';
        $('foundCount').innerHTML = `${done}STRIKES <span class="${k ? 'strk' : ''}">${marks}</span>`;
        $('foundCount').title = `Everyone gets ${p.maxStrikes} guesses per test question; the last wrong one fires the cannon` + (p.everyone ? '. The question stays until every skeleton has answered.' : '');
      }
      $('promptText').textContent = p.text;
      $('promptText').classList.toggle('long', p.text.length > 110);
      const chips = p.kind === 'list' ? p.used.map((u) => `<span class="chip">${esc(u)}</span>`).join('') : '';
      if ($('usedChips').innerHTML !== chips) $('usedChips').innerHTML = chips;
      const key = p.kind + '|' + p.text + '|' + (p.hint ? p.hint.join('/') : '');
      if (key !== choiceKey) {
        const sameMcq = p.kind === 'mcq' && choiceKey === key;
        choiceKey = key;
        if (!sameMcq) { $('hints').classList.remove('open'); $('btnHint').classList.remove('open'); }
        if (p.kind === 'mcq') { $('hints').className = ''; $('hints').innerHTML = p.hints.map((h) => `<li>${esc(h)}</li>`).join(''); }
        else {
          $('hints').className = 'masked' + (p.hint ? ' open' : '');
          $('hints').innerHTML = p.hint ? p.hint.map((h) => `<li>${esc(h)}</li>`).join('') : '';
        }
      }
      $('btnHint').classList.add('on');
      if (p.kind === 'list') {
        const iVoted = p.hintVoted.includes(myId);
        const bots = s.players.some((x) => x.isBot);
        const label = p.hint ? '💡 HINT ON' : `💡 HINT? ${p.hintVoted.length}/${p.hintNeed}`;
        $('btnHint').innerHTML = esc(label) + (bots && !p.hint ? ' <span class="caret">+ bots</span>' : '');
        $('btnHint').classList.toggle('voted', iVoted && !p.hint);
        $('btnHint').disabled = !!p.hint;
        $('btnHint').title = p.hint ? 'Hint unlocked' : (iVoted ? 'You voted for a hint (tap to take it back)' : 'Vote for a hint. It opens when every player votes; bots go with the players.');
      } else {
        $('btnHint').innerHTML = '💡 HINT <span class="caret">▾</span>';
        $('btnHint').classList.remove('voted'); $('btnHint').disabled = false;
        $('btnHint').title = 'Show the answer choices';
      }
      $('answer').placeholder = p.kind === 'mcq' ? 'type the answer (or A-D) + enter' : 'name one + enter';
    }
    const wantInput = myTurn && !!p;
    const bar = $('answerBar');
    if (wantInput && !bar.classList.contains('on')) { bar.classList.add('on'); $('answer').value = ''; setTimeout(() => $('answer').focus(), 0); }
    if (!wantInput) bar.classList.remove('on');
    if (myTurn && (!prev || prev.turn !== myId || prev.phase !== 'playing')) SFX.yourTurn();

    let wait = '';
    if (s.phase === 'playing') {
      const answered = p && p.everyone && p.done.includes(myId) ? "You're done · watching · " : '';
      if (!myTurn) wait = (mine && !mine.alive ? "You're out · watching · " : answered) + `<b>${esc(nameOf(s.turn))}</b> is answering…`;
    }
    if ($('waitBar').innerHTML !== wait) $('waitBar').innerHTML = wait;
  }

  function renderOver(s, amHost, prev) {
    const w = s.players.find((p) => p.id === s.winner);
    $('overLbl').textContent = s.solo ? 'SOLO' : 'LAST SKELETON STANDING';
    if (s.solo) {
      const meP = s.players.find((p) => p.id === sess.myId) || s.players[0];
      $('winnerName').textContent = 'GAME OVER';
      $('scoreList').innerHTML = `You got <b>${meP ? meP.correct : 0}</b> right before the cannon got you.`;
      $('btnAgain').style.display = amHost ? '' : 'none';
      $('overNote').textContent = '';
      return;
    }
    $('winnerName').textContent = w ? (w.id === sess.myId ? 'YOU WIN!' : w.name.toUpperCase() + ' WINS!') : 'NOBODY WINS';
    const rows = s.players.slice().sort((a, b) => b.correct - a.correct).map((p) => `${esc(p.name)}: ${p.correct} right`);
    $('scoreList').innerHTML = rows.join(' · ');
    $('btnAgain').style.display = amHost && !s.quick ? '' : 'none';
    $('overNote').textContent = s.quick ? 'Next game starts in a few seconds…' : (amHost ? '' : 'Waiting for the host to start another round…');
  }

  // name tags + speech bubbles over the skeletons
  const tagEls = {};
  function renderTags(s, myId) {
    const keep = new Set();
    for (const p of s.players) {
      const seat = Scene.seat(p.id); if (!seat) continue;
      keep.add(p.id);
      let el = tagEls[p.id];
      if (!el) {
        el = document.createElement('div'); el.className = 'tag';
        el.innerHTML = '<span class="nm"></span><div class="bubble"></div>';
        $('tags').appendChild(el); tagEls[p.id] = el;
      }
      el.style.setProperty('--c', p.color);
      el.style.left = (seat.x / Scene.W * 100) + '%';
      el.style.top = ((seat.y - 33) / Scene.H * 100) + '%';
      const crown = !s.quick && !s.practice && p.id === s.hostId ? '♛ ' : '';
      const nm = crown + esc(p.name) + (p.id === myId ? ' <span class="me">(you)</span>' : '') + (p.isBot ? ' 🤖' : '');
      const n = el.querySelector('.nm'); if (n.innerHTML !== nm) n.innerHTML = nm;
      const inGame = s.phase === 'playing' || s.phase === 'blast';
      el.classList.toggle('turn', inGame && s.turn === p.id && p.alive);
      el.classList.toggle('out', inGame && !p.alive);
      const b = el.querySelector('.bubble');
      const f = flashes[p.id];
      if (f && Date.now() < f.until && inGame) {
        // ✓ / ✗ in place of the hidden answer. Re-adding the element restarts the animation.
        const key = f.kind + f.n;
        if (b.dataset.flash !== key) {
          b.dataset.flash = key; b.className = 'bubble flash ' + f.kind;
          b.innerHTML = `<span class="mark">${f.kind === 'ok' ? '✓' : '✗'}</span>` + (f.text ? ` <span class="said">${esc(f.text)}</span>` : '');
        }
        continue;
      }
      if (f) delete flashes[p.id];
      if (b.dataset.flash) { b.dataset.flash = ''; b.className = 'bubble'; b.textContent = ''; }
      const typed = inGame && s.turn === p.id && s.typing && s.typing[p.id] ? s.typing[p.id] : '';
      const masked = inGame && s.prompt && s.prompt.hidden;
      b.classList.toggle('dots', !!(masked && typed));
      if (b.textContent !== typed) b.textContent = typed;
    }
    for (const id in tagEls) if (!keep.has(id)) { tagEls[id].remove(); delete tagEls[id]; }
  }

  show('home');
  Scene.setMode('menu');
  window.__cp = { get state() { return state; }, get sess() { return sess; } }; // handy for debugging
})();
