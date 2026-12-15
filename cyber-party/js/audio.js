// Small synthesized sound effects (Web Audio). No audio files.
(function () {
  let ac = null, muted = localStorage.getItem('cp-muted') === '1', hum = null;
  function ctx() {
    if (!ac) { try { ac = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { return null; } }
    if (ac.state === 'suspended') ac.resume();
    return ac;
  }
  function tone(freq, dur, type, vol, slideTo, delay) {
    const a = ctx(); if (!a || muted) return;
    const t = a.currentTime + (delay || 0);
    const o = a.createOscillator(), g = a.createGain();
    o.type = type || 'square'; o.frequency.setValueAtTime(freq, t);
    if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
    g.gain.setValueAtTime(vol || 0.08, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(a.destination); o.start(t); o.stop(t + dur + 0.02);
  }
  function noise(dur, vol, lp) {
    const a = ctx(); if (!a || muted) return;
    const n = Math.floor(a.sampleRate * dur), b = a.createBuffer(1, n, a.sampleRate), d = b.getChannelData(0);
    for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 2);
    const s = a.createBufferSource(), g = a.createGain(), f = a.createBiquadFilter();
    f.type = 'lowpass'; f.frequency.value = lp || 900;
    s.buffer = b; g.gain.value = vol || 0.3; s.connect(f); f.connect(g); g.connect(a.destination); s.start();
  }
  const SFX = {
    unlock() { ctx(); },
    get muted() { return muted; },
    toggle() { muted = !muted; localStorage.setItem('cp-muted', muted ? '1' : '0'); if (muted) SFX.humStop(); return muted; },
    click() { tone(520, 0.05, 'square', 0.04); },
    correct() { tone(660, 0.08, 'square', 0.06); tone(990, 0.12, 'square', 0.06, null, 0.07); },
    wrong() { tone(180, 0.18, 'sawtooth', 0.05, 120); },
    heart() { [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.1, 'triangle', 0.08, null, i * 0.07)); },
    boom() { noise(0.6, 0.45, 600); tone(120, 0.4, 'sine', 0.25, 40); },
    crunch() { noise(0.25, 0.25, 2500); [900, 700, 1100, 600].forEach((f, i) => tone(f, 0.04, 'square', 0.04, null, i * 0.045)); },
    cleared() { [392, 523, 659, 784, 1046].forEach((f, i) => tone(f, 0.12, 'square', 0.05, null, i * 0.06)); },
    win() { [523, 523, 659, 784, 659, 784, 1046].forEach((f, i) => tone(f, 0.16, 'square', 0.06, null, i * 0.12)); },
    join() { tone(440, 0.06, 'triangle', 0.06); tone(660, 0.08, 'triangle', 0.06, null, 0.06); },
    yourTurn() { tone(880, 0.06, 'triangle', 0.07); tone(1175, 0.09, 'triangle', 0.07, null, 0.08); },
    // a low hum that rises as the cannon charges
    humSet(level) {
      const a = ctx(); if (!a || muted) return;
      if (!hum) {
        const o = a.createOscillator(), g = a.createGain();
        o.type = 'triangle'; g.gain.value = 0; o.connect(g); g.connect(a.destination); o.start();
        hum = { o, g };
      }
      hum.o.frequency.setTargetAtTime(70 + level * 160, a.currentTime, 0.1);
      hum.g.gain.setTargetAtTime(level > 0 ? 0.015 + level * 0.035 : 0, a.currentTime, 0.1);
    },
    humStop() { if (hum && ac) hum.g.gain.setTargetAtTime(0, ac.currentTime, 0.05); },
  };
  window.CP_SFX = SFX;
})();
