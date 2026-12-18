// The game itself. Runs only in the host's browser; everyone else just sends
// their answers here and draws the state this sends back.
(function () {
  const { UNITS, matchAnswer, matchMcq } = window.CP_QUESTIONS;
  const MAX_PLAYERS = 8;
  const HEART_EVERY = 6;          // correct answers needed to earn a heart back
  const MCQ_STRIKES = 2;          // guesses each player gets on a test question; the last wrong one fires the cannon
  const FUSES = { short: [9, 18], normal: [14, 28], long: [22, 40] };
  const BLAST_PAUSE = 2600;       // ms between the blast and the next round
  const BOT_NAMES = ['Bonesy', 'Rattles', 'Sir Femur', 'Clavicle', 'Tibia Tina', 'Marrow', 'Skully', 'Patella'];

  const shuffle = (a) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const rand = (a, b) => a + Math.random() * (b - a);
  // "Echo Request" -> "E _ _ _   R _ _ _ _ _ _": first letter of each word, blanks for the rest.
  function maskAnswer(label) {
    return label.split(/(\s+)/).map((w) => {
      if (/^\s+$/.test(w)) return '   ';
      let shown = false;
      return w.split('').map((c) => {
        if (!/[a-z0-9]/i.test(c)) return c;
        if (!shown) { shown = true; return c; }
        return '_';
      }).join(' ');
    }).join('');
  }

  class HostGame {
    constructor(opts) {
      this.code = opts.code || null;
      this.quick = !!opts.quick;
      this.practice = !!opts.practice;
      this.broadcast = opts.broadcast;     // (msg) => send to everyone
      this.sendTo = opts.sendTo;           // (id, msg) => send to one player
      this.hostId = null;
      this.players = [];
      this.phase = 'lobby';
      // everyoneMcq: on test questions every skeleton has to answer before the
      // question changes, and what people type stays hidden.
      // fuse 'off' (only for multiple-choice-only pools): the cannon never fires
      // on time, only when someone misses a test question twice.
      this.settings = { lives: 2, fuse: 'normal', units: UNITS.map((u) => u.id), mode: 'real', everyoneMcq: true };
      this.typing = {};
      this.deck = []; this.deckPos = 0; this.item = null;
      this.turn = null; this.roundStart = 0; this.fuseMs = 0;
      this.countdownEnd = 0; this.overAt = 0; this.winner = null; this.nextRoundAt = 0;
      this.lastReveal = null;
      this.timer = setInterval(() => this.tick(), 100);
      this.dirty = true; this.lastSent = 0;
    }

    destroy() { clearInterval(this.timer); for (const p of this.players) clearTimeout(p.botTimer); }

    // ---------- players ----------
    addPlayer(info) {
      if (this.players.length >= MAX_PLAYERS) return 'full';
      if (this.phase !== 'lobby' && this.phase !== 'countdown') return 'in-game';
      let name = String(info.name || 'Skeleton').trim().slice(0, 14) || 'Skeleton';
      const taken = new Set(this.players.map((p) => p.name.toLowerCase()));
      let n = 2, base = name;
      while (taken.has(name.toLowerCase())) name = `${base} ${n++}`;
      const used = new Set(this.players.map((p) => p.color));
      let color = info.color || '#ff5c7a';
      if (used.has(color)) color = window.CP_COLORS.find((c) => !used.has(c)) || color;
      const p = { id: info.id, name, color, hearts: this.settings.lives, maxHearts: this.settings.lives, alive: true, isBot: !!info.isBot, correct: 0, toward: 0, connected: true };
      this.players.push(p);
      if (!this.hostId) this.hostId = p.id;
      this.event({ k: 'join', id: p.id, name: p.name });
      this.dirty = true;
      return null;
    }

    addBot() {
      const used = new Set(this.players.map((p) => p.name));
      const name = BOT_NAMES.find((n) => !used.has(n)) || 'Bot';
      return this.addPlayer({ id: 'bot-' + Math.random().toString(36).slice(2, 8), name, isBot: true });
    }

    removePlayer(id) {
      const i = this.players.findIndex((p) => p.id === id);
      if (i < 0) return;
      const p = this.players[i];
      clearTimeout(p.botTimer);
      if (this.phase === 'lobby' || this.phase === 'countdown' || this.phase === 'over') {
        this.players.splice(i, 1);
      } else {
        p.alive = false; p.hearts = 0; p.connected = false;
        if (!this.checkWin() && this.phase === 'playing') {
          if (this.hidden() && this.allDone()) { this.nextItem(); if (this.turn === id) this.advanceTurn(id); }
          else if (this.turn === id) this.passTurn(id);
        }
      }
      delete this.typing[id];
      this.event({ k: 'leave', id, name: p.name });
      if (this.hostId === id) this.hostId = this.players[0] ? this.players[0].id : null;
      this.dirty = true;
    }

    alive() { return this.players.filter((p) => p.alive); }
    get(id) { return this.players.find((p) => p.id === id); }

    // ---------- questions ----------
    buildDeck() {
      const units = UNITS.filter((u) => this.settings.units.includes(u.id));
      const topics = [];
      for (const u of (units.length ? units : UNITS)) for (const t of u.topics) topics.push({ unit: u.name, t });
      shuffle(topics);
      this.deck = [];
      for (const { unit, t } of topics) {
        // mixed: everything; test: every multiple choice; real: only the 30
        // questions from the actual test; list: only name-one prompts.
        const m = this.settings.mode;
        let items = t.items.filter((it) => m === 'mixed' || (m === 'test' ? it.type === 'mcq' : m === 'real' ? it.gk : it.type === 'list'));
        if (!items.length) continue;
        // Within a topic: "name one" lists and test questions, shuffled.
        for (const it of shuffle(items.slice())) this.deck.push({ unit, topic: t.title, it });
      }
      this.deckPos = -1;
    }

    nextItem() {
      this.deckPos++;
      if (this.deckPos >= this.deck.length) { this.buildDeck(); this.deckPos = 0; }
      const d = this.deck[this.deckPos];
      const it = d.it;
      if (it.type === 'list') {
        this.item = { kind: 'list', unit: d.unit, topic: d.topic, text: it.q, src: it, used: [], hintVotes: [], hintOn: false };
      } else {
        const order = shuffle(it.options.map((_, i) => i));
        this.item = { kind: 'mcq', unit: d.unit, topic: d.topic, text: it.q, src: it, order, gk: it.gk, strikes: {}, done: [] };
      }
      this.dirty = true;
    }

    // ---------- flow ----------
    // Anyone can play alone (quick play still waits for a second player).
    canStart() { return this.quick ? this.players.length >= 2 : this.players.length >= 1; }
    mcqOnly() { return this.settings.mode === 'real' || this.settings.mode === 'test'; }
    fuseOff() { return this.settings.fuse === 'off' && this.mcqOnly(); }

    start() {
      if (this.phase !== 'lobby' && this.phase !== 'countdown') return;
      if (!this.canStart()) return;
      for (const p of this.players) {
        p.hearts = this.settings.lives; p.maxHearts = this.settings.lives; p.alive = true; p.correct = 0; p.toward = 0;
      }
      this.winner = null; this.lastReveal = null; this.pendingNext = false;
      // Solo: no one to beat, so the questions just keep coming until your hearts run out.
      this.solo = this.players.length === 1;
      this.buildDeck();
      this.nextItem();
      this.phase = 'playing';
      this.turn = shuffle(this.players.slice())[0].id;
      this.event({ k: 'start' });
      this.startRound();
    }

    startRound() {
      const [a, b] = FUSES[this.settings.fuse] || FUSES.normal;
      this.fuseMs = rand(a, b) * 1000;
      this.roundStart = Date.now();
      this.phase = 'playing';
      this.typing = {};
      this.dirty = true;
      this.onTurn();
    }

    charge() {
      if (this.phase !== 'playing') return 0;
      if (this.fuseOff()) {
        // No timer: the bubble shows how close the current skeleton is to a second miss.
        const it = this.item, n = it && it.kind === 'mcq' ? (it.strikes[this.turn] || 0) : 0;
        return n / MCQ_STRIKES * 0.8;
      }
      const f = Math.min(1, (Date.now() - this.roundStart) / this.fuseMs);
      // Grows unevenly so you can't count exactly how long is left.
      return Math.min(1, Math.max(0, f * 0.92 + Math.sin(f * 17) * 0.03));
    }

    nextAliveAfter(id) {
      const n = this.players.length;
      let i = this.players.findIndex((p) => p.id === id);
      for (let k = 1; k <= n; k++) {
        const p = this.players[(i + k + n) % n];
        if (p && p.alive) return p.id;
      }
      return null;
    }

    advanceTurn(fromId) {
      this.turn = this.nextAliveAfter(fromId);
      this.typing = {};
      this.dirty = true;
      this.onTurn();
    }

    // "Everybody answers" test question: typing is hidden and the question
    // stays until every living skeleton has had a go at it.
    hidden() { return !!(this.item && this.item.kind === 'mcq' && this.settings.everyoneMcq); }
    allDone() { return this.alive().every((p) => this.item.done.includes(p.id)); }
    // Can this player see what others type? Yes once they're finished with the
    // hidden question (right, blasted or out), since it no longer matters to them.
    canSee(viewerId) {
      if (!this.hidden()) return true;
      const v = this.get(viewerId);
      return !v || !v.alive || this.item.done.includes(viewerId);
    }
    // An event whose answer text only players who are finished get to see.
    eventSplit(e, text) {
      for (const p of this.players) if (!p.isBot) this.sendTo(p.id, { t: 'ev', e: this.canSee(p.id) ? { ...e, text } : e });
    }
    // What someone answered, as shown to finished players ("b" -> "B) UDP").
    shownAnswer(it, text, letter) {
      const t = letter >= 0 ? `${'ABCDEFGH'[letter]}) ${it.src.options[it.order[letter]]}` : text.slice(0, 40);
      return t.length > 64 ? t.slice(0, 63) + '…' : t;
    }

    // Next living skeleton after `id` who still has to answer this question.
    nextPendingAfter(id) {
      const n = this.players.length;
      const i = this.players.findIndex((p) => p.id === id);
      for (let k = 1; k <= n; k++) {
        const p = this.players[(i + k + n) % n];
        if (p && p.alive && !this.item.done.includes(p.id)) return p.id;
      }
      return null;
    }

    // Moves the cannon on: to the next skeleton who still owes an answer on a
    // hidden test question, otherwise just to the next skeleton.
    passTurn(fromId) {
      if (this.hidden()) {
        const nxt = this.nextPendingAfter(fromId);
        if (nxt) { this.turn = nxt; this.typing = {}; this.dirty = true; this.onTurn(); return; }
      }
      this.advanceTurn(fromId);
    }

    onTurn() {
      const p = this.get(this.turn);
      if (p && p.isBot && this.phase === 'playing') this.botThink(p);
    }

    handle(id, msg) {
      const p = this.get(id);
      if (!p || !msg) return;
      if (msg.t === 'typing') {
        if (this.phase === 'playing' && this.turn === id) {
          // Kept as typed; publicState hides it from players who still have to answer.
          this.typing[id] = String(msg.text || '').slice(0, 40);
          this.dirty = true;
        }
        return;
      }
      if (msg.t === 'start' && id === this.hostId) { this.start(); return; }
      if (msg.t === 'again' && id === this.hostId && this.phase === 'over') { this.toLobby(); return; }
      if (msg.t === 'settings' && id === this.hostId && this.phase === 'lobby') {
        const s = msg.settings || {};
        if ([1, 2, 3, 4, 5].includes(s.lives)) this.settings.lives = s.lives;
        if (['mixed', 'test', 'real', 'list'].includes(s.mode)) this.settings.mode = s.mode;
        if (FUSES[s.fuse] || (s.fuse === 'off' && this.mcqOnly())) this.settings.fuse = s.fuse;
        if (this.settings.fuse === 'off' && !this.mcqOnly()) this.settings.fuse = 'normal';
        if (typeof s.everyoneMcq === 'boolean') this.settings.everyoneMcq = s.everyoneMcq;
        if (Array.isArray(s.units)) {
          const ok = s.units.filter((u) => UNITS.some((x) => x.id === u));
          if (ok.length) this.settings.units = ok;
        }
        for (const pl of this.players) { pl.hearts = this.settings.lives; pl.maxHearts = this.settings.lives; }
        this.dirty = true;
        return;
      }
      if (msg.t === 'addBot' && id === this.hostId && this.phase === 'lobby') { this.addBot(); return; }
      if (msg.t === 'removeBot' && id === this.hostId && this.phase === 'lobby') {
        const bot = this.players.slice().reverse().find((p) => p.isBot);
        if (bot) this.removePlayer(bot.id);
        return;
      }
      if (msg.t === 'hintVote') { this.hintVote(p); return; }
      if (msg.t === 'kick' && id === this.hostId && this.phase === 'lobby' && msg.id !== id) {
        const k = this.get(msg.id);
        if (k) { this.sendTo(msg.id, { t: 'kicked' }); this.removePlayer(msg.id); }
        return;
      }
      if (this.phase !== 'playing' || this.turn !== id) return;
      if (msg.t === 'answer' && this.item.kind === 'list') this.tryList(p, String(msg.text || ''));
      if (msg.t === 'answer' && this.item.kind === 'mcq') this.tryMcq(p, String(msg.text || ''));
    }

    tryList(p, text) {
      const it = this.item;
      if (!text.trim()) return;
      const idx = matchAnswer(it.src, text);
      // Wrong or repeated: keep trying. The cannon stays on you and keeps charging.
      if (idx < 0) { this.typing[p.id] = ''; this.event({ k: 'wrong', id: p.id, text: text.slice(0, 40) }); this.dirty = true; return; }
      const label = it.src.answers[idx].label;
      if (it.used.includes(idx)) { this.typing[p.id] = ''; this.event({ k: 'used', id: p.id, text: label }); this.dirty = true; return; }
      it.used.push(idx);
      const cleared = it.used.length >= it.src.answers.length;
      this.correct(p, label);
      this.revealTo(p, { ok: true, answer: label, others: this.openAnswers(it), last: cleared });
      if (cleared) { this.event({ k: 'cleared', topic: it.text }); this.nextItem(); }
      this.advanceTurn(p.id);
    }

    // "b", "(B)", "c)", "option d" -> that choice in the order the hint shows them.
    letterPick(it, text) {
      const m = /^\s*(?:(?:option|choice|answer|letter)\s*)?[(\[]?\s*([a-h])\s*[)\].:]?\s*$/i.exec(text);
      if (!m) return -1;
      const i = m[1].toLowerCase().charCodeAt(0) - 97;
      return i < it.order.length ? i : -1;
    }

    tryMcq(p, text) {
      const it = this.item;
      if (!text.trim()) return;
      const letter = this.letterPick(it, text);
      const right = letter >= 0 ? it.order[letter] === it.src.a : matchMcq(it.src, text);
      const hidden = this.hidden();
      const shown = this.shownAnswer(it, text, letter);
      this.typing[p.id] = '';
      if (right) {
        if (hidden) it.done.push(p.id);
        this.correct(p, it.src.answer, hidden ? shown : null);
        this.revealTo(p, { ok: true, answer: it.src.answer, full: it.src.options[it.src.a] });
        if (hidden) {
          if (this.allDone()) { this.event({ k: 'allAnswered' }); this.nextItem(); this.advanceTurn(p.id); }
          else this.passTurn(p.id);
        } else { this.nextItem(); this.advanceTurn(p.id); }
        return;
      }
      // Wrong: everyone gets two guesses per test question (so nobody can just
      // run through the choices). The second wrong one fires the cannon.
      const n = it.strikes[p.id] = (it.strikes[p.id] || 0) + 1;
      if (hidden) this.eventSplit({ k: 'wrong', id: p.id, text: null, hidden, strike: n }, shown);
      else this.event({ k: 'wrong', id: p.id, text: shown, strike: n });
      if (n >= MCQ_STRIKES) { this.blast('strikes'); return; }
      this.dirty = true;
    }

    // Pop the right answer up on one player's screen only, so the next
    // player still has to work it out.
    revealTo(p, info) {
      this.sendTo(p.id, { t: 'reveal', q: this.item.text, ...info });
    }

    // Hint votes on "name one" prompts. Only humans vote; bots go with
    // whatever the humans decide, so the hint opens once every human still
    // in the game has voted for it.
    hintVoters() {
      const humans = this.players.filter((p) => !p.isBot && p.connected !== false);
      const alive = humans.filter((p) => p.alive);
      return alive.length ? alive : humans;
    }

    hintVote(p) {
      const it = this.item;
      if (!it || it.kind !== 'list' || it.hintOn || p.isBot) return;
      if (this.phase !== 'playing' && this.phase !== 'blast') return;
      const i = it.hintVotes.indexOf(p.id);
      if (i >= 0) it.hintVotes.splice(i, 1); else it.hintVotes.push(p.id);
      const voters = this.hintVoters();
      if (voters.length && voters.every((v) => it.hintVotes.includes(v.id))) {
        it.hintOn = true;
        this.event({ k: 'hint' });
      } else if (i < 0) this.event({ k: 'hintVote', id: p.id, name: p.name });
      this.dirty = true;
    }

    openAnswers(it) {
      return it.src.answers.filter((_, i) => !it.used.includes(i)).map((a) => a.label).slice(0, 6);
    }

    // hiddenText: on a hidden test question, what they answered; only players
    // who are finished with the question see it.
    correct(p, label, hiddenText) {
      p.correct++; p.toward++;
      let heart = false;
      if (p.toward >= HEART_EVERY) {
        p.toward = 0;
        if (p.hearts < p.maxHearts) { p.hearts++; heart = true; }
      }
      if (hiddenText != null) this.eventSplit({ k: 'correct', id: p.id, text: null, hidden: true, heart }, hiddenText);
      else this.event({ k: 'correct', id: p.id, text: label, heart });
      this.dirty = true;
    }

    blast(why) {
      const p = this.get(this.turn);
      if (!p) return;
      p.hearts--;
      if (p.hearts <= 0) { p.hearts = 0; p.alive = false; }
      clearTimeout(p.botTimer);
      const it = this.item;
      const hidden = this.hidden();
      let reveal = null;
      if (it && it.kind === 'mcq') {
        reveal = it.src.answer;
        // Hidden mode: only the blasted skeleton sees the answer; the others
        // still have to work it out. They are done with this question.
        if (hidden) { it.done.push(p.id); this.revealTo(p, { ok: false, blasted: true, answer: it.src.answer, full: it.src.options[it.src.a] }); }
      }
      this.event({ k: 'blast', id: p.id, out: !p.alive, reveal: hidden ? null : reveal, question: reveal && !hidden ? it.text : null, strikes: why === 'strikes' });
      if (it && it.kind === 'list') this.revealTo(p, { ok: false, blasted: true, others: this.openAnswers(it) });
      // Show the next question once the next round starts.
      this.pendingNext = !!reveal && (!hidden || this.allDone());
      this.phase = 'blast';
      this.nextRoundAt = Date.now() + BLAST_PAUSE;
      this.blastedId = p.id;
      this.typing = {};
      this.dirty = true;
    }

    checkWin() {
      if (this.phase !== 'playing' && this.phase !== 'blast') return false;
      const al = this.alive();
      if (this.solo ? al.length === 0 : al.length <= 1) {
        this.phase = 'over';
        this.winner = al[0] ? al[0].id : null;
        this.overAt = Date.now();
        this.event({ k: 'win', id: this.winner, name: al[0] ? al[0].name : null });
        for (const p of this.players) clearTimeout(p.botTimer);
        this.dirty = true;
        return true;
      }
      return false;
    }

    toLobby() {
      this.phase = 'lobby';
      this.winner = null; this.turn = null; this.item = null;
      for (const p of this.players) { p.hearts = this.settings.lives; p.alive = true; }
      // Players who left mid-game are gone for good.
      this.players = this.players.filter((p) => p.connected !== false);
      this.dirty = true;
    }

    tick() {
      const now = Date.now();
      if (this.quick) {
        if (this.phase === 'lobby' && this.players.length >= 2) { this.phase = 'countdown'; this.countdownEnd = now + 10000; this.dirty = true; }
        if (this.phase === 'countdown' && this.players.length < 2) { this.phase = 'lobby'; this.dirty = true; }
        if (this.phase === 'countdown' && now >= this.countdownEnd) this.start();
        if (this.phase === 'over' && now - this.overAt > 9000) this.toLobby();
      }
      if (this.phase === 'playing' && !this.fuseOff() && now - this.roundStart >= this.fuseMs) this.blast();
      if (this.phase === 'blast' && now >= this.nextRoundAt) {
        if (!this.checkWin()) {
          if (this.pendingNext) { this.pendingNext = false; this.nextItem(); }
          // After a blast the cannon moves on to the next skeleton.
          if (this.hidden()) this.turn = this.nextPendingAfter(this.blastedId) || this.nextAliveAfter(this.blastedId);
          else this.turn = this.nextAliveAfter(this.blastedId);
          this.startRound();
        }
      }
      // Send state ~8 times a second while the cannon charges, or right away after a change.
      if (this.dirty || (this.phase === 'playing' && now - this.lastSent > 120) || (this.phase === 'countdown' && now - this.lastSent > 500)) {
        this.dirty = false; this.lastSent = now;
        if (this.hidden() && this.phase === 'playing') {
          // Hidden test question: each player gets their own view of the typing.
          for (const p of this.players) if (!p.isBot) this.sendTo(p.id, { t: 'state', s: this.publicState(p.id) });
        } else this.broadcast({ t: 'state', s: this.publicState() });
      }
    }

    event(e) { this.broadcast({ t: 'ev', e }); }

    publicState(viewerId) {
      let prompt = null;
      if (this.item && (this.phase === 'playing' || this.phase === 'blast')) {
        const it = this.item;
        if (it.kind === 'list') {
          const voters = this.hintVoters();
          prompt = {
            kind: 'list', unit: it.unit, topic: it.topic, text: it.text, used: it.used.map((i) => it.src.answers[i].label), total: it.src.answers.length,
            hintVoted: it.hintVotes.filter((id) => voters.some((v) => v.id === id)), hintNeed: voters.length,
            hint: it.hintOn ? this.openAnswers(it).slice(0, 5).map(maskAnswer) : null,
          };
        }
        else {
          const hidden = this.hidden();
          const al = this.alive();
          prompt = {
            kind: 'mcq', unit: it.unit, topic: it.topic, text: it.text, hints: it.order.map((i) => it.src.options[i]), gk: it.gk,
            strikes: it.strikes, maxStrikes: MCQ_STRIKES, everyone: hidden, hidden: hidden && !this.canSee(viewerId),
            done: hidden ? it.done.filter((id) => al.some((p) => p.id === id)) : null, need: hidden ? al.length : null,
          };
        }
      }
      return {
        phase: this.phase, code: this.code, quick: this.quick, practice: this.practice, hostId: this.hostId, solo: !!this.solo, fuseOff: this.fuseOff(),
        settings: this.settings,
        players: this.players.map(({ id, name, color, hearts, maxHearts, alive, isBot, correct, toward, connected }) => ({ id, name, color, hearts, maxHearts, alive, isBot, correct, toward, connected })),
        turn: this.turn, charge: this.charge(), prompt, typing: this.maskedTyping(viewerId),
        countdown: this.phase === 'countdown' ? Math.max(0, Math.ceil((this.countdownEnd - Date.now()) / 1000)) : 0,
        winner: this.winner, heartEvery: HEART_EVERY,
      };
    }

    maskedTyping(viewerId) {
      if (this.canSee(viewerId)) return this.typing;
      const out = {};
      for (const id in this.typing) out[id] = id === viewerId ? this.typing[id] : '•'.repeat(Math.min(this.typing[id].trim().length, 10));
      return out;
    }

    // ---------- bots (practice mode) ----------
    botThink(p) {
      clearTimeout(p.botTimer);
      const it = this.item;
      const delay = rand(1600, 5200);
      p.botTimer = setTimeout(() => {
        if (this.phase !== 'playing' || this.turn !== p.id || this.item !== it) return;
        const smart = Math.random() < 0.72;
        if (it.kind === 'list') {
          const left = it.src.answers.map((_, i) => i).filter((i) => !it.used.includes(i));
          const guess = smart && left.length ? it.src.answers[left[Math.floor(Math.random() * left.length)]].label : ['uhh', 'router?', 'the internet', 'cables'][Math.floor(Math.random() * 4)];
          this.typing[p.id] = guess; this.dirty = true;
          setTimeout(() => { if (this.turn === p.id && this.item === it && this.phase === 'playing') this.tryList(p, guess); if (this.turn === p.id) this.botThink(p); }, 500);
        } else {
          const guess = smart ? it.src.answer : ['no idea', 'router', 'port 80', 'layer 2'][Math.floor(Math.random() * 4)];
          this.typing[p.id] = guess; this.dirty = true;
          setTimeout(() => { if (this.turn === p.id && this.item === it && this.phase === 'playing') this.tryMcq(p, guess); if (this.turn === p.id) this.botThink(p); }, 500);
        }
      }, delay);
    }
  }

  window.CP_HostGame = HostGame;
  window.CP_COLORS = ['#ff5c7a', '#4dd0ff', '#ffd23f', '#7dff8a', '#c58bff', '#ff9a3d', '#ffffff', '#ff7ad9'];
})();
