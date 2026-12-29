// The game's own countdown: three bright "wooden bell" ticks that climb, then a needle-drop sweep.
// Built with Web Audio, so there is no sound file to load. step = seconds between ticks.
const CUE_TAIL = 0.55; // Seconds that the final sweep lasts.
function scheduleCue(ctx, out, t0, step) {
  const nodes = [];
  const add = n => { nodes.push(n); return n; };
  const env = (peak, t, attack, length) => {
    const g = ctx.createGain(); g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(peak, t + attack); g.gain.exponentialRampToValueAtTime(0.012, t + length * 0.85); g.gain.linearRampToValueAtTime(0, t + length);
    g.connect(out); return g;
  };
  // Each tick is a quick pair of notes ("ta-dín"), always the same shape and each one higher.
  [[523.25, 783.99], [659.25, 987.77], [783.99, 1174.66]].forEach((pair, i) => pair.forEach((f, k) => {
    const t = t0 + i * step + k * 0.085, len = k ? 0.46 : 0.12;
    const car = add(ctx.createOscillator()), mod = add(ctx.createOscillator()), amt = ctx.createGain();
    car.frequency.value = f; mod.frequency.value = f * 3.5; // This ratio is what gives it the wood and bell color.
    amt.gain.setValueAtTime(f * 1.6, t); amt.gain.exponentialRampToValueAtTime(1, t + 0.09);
    mod.connect(amt).connect(car.frequency); car.connect(env(k ? 0.8 : 0.6, t, 0.004, len));
    car.start(t); mod.start(t); car.stop(t + len + 0.02); mod.stop(t + len + 0.02);
  }));
  // Needle drop: a rising tone, a soft thump and a little vinyl crackle.
  const t = t0 + 3 * step;
  const up = add(ctx.createOscillator()); up.type = 'triangle';
  up.frequency.setValueAtTime(320, t); up.frequency.exponentialRampToValueAtTime(1568, t + 0.3);
  up.connect(env(0.75, t, 0.03, 0.36)); up.start(t); up.stop(t + 0.4);
  const thump = add(ctx.createOscillator());
  thump.frequency.setValueAtTime(190, t + 0.32); thump.frequency.exponentialRampToValueAtTime(70, t + 0.46);
  thump.connect(env(0.85, t + 0.32, 0.005, 0.18)); thump.start(t + 0.32); thump.stop(t + 0.54);
  const buf = ctx.createBuffer(1, Math.round(ctx.sampleRate * 0.2), ctx.sampleRate), d = buf.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = Math.random() < 0.012 ? Math.random() * 2 - 1 : (Math.random() - 0.5) * 0.05;
  const crackle = add(ctx.createBufferSource()); crackle.buffer = buf; crackle.connect(env(0.6, t + 0.33, 0.01, 0.2)); crackle.start(t + 0.33);
  return () => nodes.forEach(n => { try { n.stop(); } catch (e) {} });
}
let cueCtx = null;
function unlockCue() { // Must run inside a tap: phones keep Web Audio silent until then.
  try {
    cueCtx = cueCtx || new (window.AudioContext || window.webkitAudioContext)();
    if (cueCtx.state !== 'running') cueCtx.resume().catch(() => {});
  } catch (e) {}
}
function playCue(step) { // Returns a function that stops it. Without sound the countdown still runs.
  if (!cueCtx) return () => {};
  try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch (e) {} // iPhone: heard even in silent mode, like the song.
  let stop = () => {}, cancelled = false;
  const go = () => { if (!cancelled) stop = scheduleCue(cueCtx, cueCtx.destination, cueCtx.currentTime + 0.03, step); };
  if (cueCtx.state === 'running') go(); else { const asked = Date.now(); cueCtx.resume().then(() => { if (Date.now() - asked < 200) go(); }).catch(() => {}); }
  return () => { cancelled = true; stop(); };
}
