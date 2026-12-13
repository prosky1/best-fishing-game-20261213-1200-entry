export function createAudio() {
  let ctx = null;
  const state = { muted: false };
  function ensure() {
    if (ctx) return ctx;
    try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { ctx = null; }
    return ctx;
  }
  function tone(freq, dur, type = 'sine', gain = 0.15, slide = 0) {
    if (state.muted) return;
    const c = ensure();
    if (!c) return;
    const o = c.createOscillator();
    const g = c.createGain();
    o.type = type;
    o.frequency.setValueAtTime(freq, c.currentTime);
    if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(40, freq + slide), c.currentTime + dur);
    g.gain.setValueAtTime(gain, c.currentTime);
    g.gain.exponentialRampToValueAtTime(0.0001, c.currentTime + dur);
    o.connect(g).connect(c.destination);
    o.start();
    o.stop(c.currentTime + dur);
  }
  function noise(dur, gain = 0.08) {
    if (state.muted) return;
    const c = ensure();
    if (!c) return;
    const buf = c.createBuffer(1, c.sampleRate * dur, c.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length);
    const src = c.createBufferSource();
    src.buffer = buf;
    const g = c.createGain();
    g.gain.value = gain;
    src.connect(g).connect(c.destination);
    src.start();
  }
  return {
    state,
    ensure,
    setMuted(v) { state.muted = v; },
    plip() { tone(660, 0.08, 'sine', 0.12); },
    bite() { tone(880, 0.12, 'square', 0.14); tone(1100, 0.08, 'square', 0.1, 200); },
    snap() { tone(220, 0.4, 'sawtooth', 0.2, -180); noise(0.25, 0.12); },
    chime() { tone(523, 0.12, 'sine', 0.15); setTimeout(() => tone(659, 0.12, 'sine', 0.15), 100); setTimeout(() => tone(784, 0.18, 'sine', 0.15), 200); },
    whoosh() { noise(0.18, 0.06); tone(300, 0.15, 'triangle', 0.08, -200); },
    reelClick() { tone(1200, 0.03, 'square', 0.05); },
    splash() { noise(0.2, 0.1); tone(400, 0.1, 'sine', 0.08, -200); },
    catchChime() { tone(660, 0.1, 'sine', 0.15); setTimeout(() => tone(880, 0.12, 'sine', 0.15), 90); setTimeout(() => tone(1100, 0.16, 'sine', 0.15), 180); },
  };
}