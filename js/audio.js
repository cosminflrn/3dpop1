let C, M, N, mode = '', step = 0, next = 0;
let muted = false; try { muted = localStorage.pop_mute === '1' } catch {}
const hz = m => 440 * 2 ** ((m - 69) / 12);
const env = (g, t, v, d, a = .005) => { g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(v, t + a); g.gain.exponentialRampToValueAtTime(.0001, t + a + d) };
function tone(f, t, d, v = .2, type = 'sine', to, a) {
  const o = C.createOscillator(), g = C.createGain(); o.type = type; o.frequency.setValueAtTime(f, t);
  if (to) o.frequency.exponentialRampToValueAtTime(to, t + d); env(g, t, v, d, a); o.connect(g).connect(M); o.start(t); o.stop(t + d + (a || 0) + .1);
}
function noise(t, d, f, v = .2, q = 1, type = 'bandpass', to) {
  const s = C.createBufferSource(), b = C.createBiquadFilter(), g = C.createGain(); s.buffer = N; s.loop = true;
  b.type = type; b.Q.value = q; b.frequency.setValueAtTime(f, t); if (to) b.frequency.exponentialRampToValueAtTime(to, t + d);
  env(g, t, v, d); s.connect(b).connect(g).connect(M); s.start(t, Math.random()); s.stop(t + d + .1);
}
// Chime voice
const chime = (m, t, v = .16) => { const f = hz(m); tone(f, t, .9, v); tone(f * 3.93, t, .18, v * .35); tone(f * 9.1, t, .05, v * .15) };
const bass = (m, t, v = .13) => { tone(hz(m), t, .55, v, 'triangle'); tone(hz(m - 12), t, .7, v * .7) };
// Themes: [midi, eighths]; 7/8 title, 6/8 ambience, 5/8 duel
const T = {
  title: { b: .2, n: [62,3,69,1,67,1,65,2, 64,3,60,2,57,2, 62,2,65,1,69,2,71,2, 69,5,0,2, 74,3,72,1,69,1,67,2, 71,3,67,2,64,2, 65,2,64,1,62,2,60,2, 62,5,0,2], l: [38,38,36,36,34,34,41,38,43,43,36,36,34,33,38,38], bar: 7 },
  play: { amb: 1, b: .3, n: [62,6,0,6,69,4,67,2,0,6, 60,6,0,6,64,4,65,2,0,12, 57,6,62,6,0,12], l: [38,0,0,0,36,0,0,0,34,0,0,0], bar: 6, q: .4 },
  fight: { b: .13, n: [62,2,62,1,65,2, 62,2,68,1,67,2, 62,2,62,1,70,2, 68,2,67,1,65,2], l: [38,38,38,36,34,34,36,37], bar: 5, q: .7 }
};
let seq = [];
export function music(m) {
  if (m === mode) return; mode = m; step = 0; seq = [];
  if (T[m]) { let p = 0; for (let i = 0; i < T[m].n.length; i += 2) { if (T[m].n[i]) seq[p] = T[m].n[i]; p += T[m].n[i + 1] } seq.length = p }
  if (C) next = C.currentTime + .15;
}
function tick() {
  if (!C || C.state !== 'running' || !T[mode]) return; const s = T[mode], q = s.q || 1;
  if (next < C.currentTime) next = C.currentTime + .05;
  while (next < C.currentTime + .3) {
    const n = seq[step % seq.length], beat = step % s.bar, b = s.l[(step / s.bar | 0) % s.l.length];
    if (n) { chime(n, next, .15 * q); if (mode === 'title') chime(n - 12, next, .05) }
    if (b && (!beat || (!s.amb && beat === 3))) bass(b + (beat ? 7 : 0), next, .14 * q);
    if (mode === 'title' && beat % 2 === 1) noise(next, .03, 5200, .025, 3);
    if ((mode === 'fight') && (!beat || beat === 3)) noise(next, .09, 140, .3, 1, 'lowpass');
    next += s.b; step++;
  }
}
const run = (a, d, v = .16) => a.forEach((m, i) => chime(m, C.currentTime + .02 + i * d, v));
const S = {
  step: t => noise(t, .05, 500 + Math.random() * 300, .1, 1.5),
  jump: t => noise(t, .14, 500, .08, 1, 'bandpass', 1300),
  land: t => { noise(t, .12, 220, .35, .8, 'lowpass'); tone(90, t, .1, .15, 'sine', 50) },
  grab: t => noise(t, .07, 900, .16, 2),
  hurt: t => { tone(240, t, .25, .15, 'sawtooth', 110); noise(t, .12, 700, .2) },
  plate: t => { tone(170, t, .08, .22, 'square', 120); noise(t + .03, .1, 400, .2) },
  gate: t => { for (let i = 0; i < 6; i++) noise(t + i * .07, .06, 900 + i * 90, .14, 5) },
  clank: t => noise(t, .04, 1300, .07, 6),
  slab: t => { noise(t, .7, 300, .4, .7, 'lowpass', 90); for (let i = 0; i < 5; i++) noise(t + .1 + Math.random() * .5, .05, 1500, .1, 2) },
  rattle: t => { for (let i = 0; i < 5; i++) noise(t + i * .07, .04, 700, .15, 3) },
  spike: t => { noise(t, .12, 3200, .16, 6, 'bandpass', 6000); tone(900, t, .1, .05, 'triangle', 1800) },
  press: t => { tone(75, t, .3, .4, 'sine', 35); noise(t, .16, 260, .4, .7, 'lowpass') },
  draw: t => noise(t, .28, 2200, .12, 8, 'bandpass', 6500),
  swing: t => noise(t, .16, 800, .15, 1.5, 'bandpass', 2600),
  clash: t => [1870, 2790, 4130].forEach((f, i) => tone(f, t, .3 - i * .06, .08, 'triangle')),
  hit: t => { noise(t, .1, 500, .4, 1); tone(130, t, .16, .25, 'square', 60) },
  drink: t => [0, .12, .24].forEach((d, i) => tone(260 + i * 70, t + d, .09, .13, 'sine', 420 + i * 70)),
  heal: () => run([69, 72, 76, 81], .09),
  blade: () => run([62, 65, 69, 74, 71, 76], .13, .2),
  down: () => run([57, 62, 64, 69, 74], .11, .2),
  door: () => run([50, 57, 62, 64, 69], .16, .18),
  win: () => run([62, 67, 69, 74, 72, 76, 79, 81], .17, .22),
  parry: t => { tone(1480, t, .5, .2, 'triangle', 1430); tone(2960, t, .35, .1); tone(5230, t, .2, .06); noise(t, .08, 6200, .3, 2) },
  brk: t => { noise(t, .16, 900, .4, .8, 'lowpass', 200); tone(190, t, .2, .22, 'square', 70); noise(t, .12, 4200, .2, 3) },
  tell: t => tone(1900, t, .12, .05, 'triangle', 2300), warn: t => { tone(150, t, .5, .2, 'sawtooth', 210); tone(2400, t, .3, .06, 'triangle', 1800) },
  die: () => run([65, 62, 58, 53, 50], .22, .2)
};
export const sfx = n => { if (C && C.state === 'running') S[n](C.currentTime) };
export function wake() {
  if (!C) {
    C = new (window.AudioContext || webkitAudioContext)(); M = C.createGain(); M.gain.value = muted ? 0 : .8;
    const k = C.createDynamicsCompressor(); M.connect(k).connect(C.destination);
    N = C.createBuffer(1, C.sampleRate, C.sampleRate); const d = N.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    setInterval(tick, 80);
  }
  if (C.state !== 'running') C.resume();
}
export const hush = h => { if (C) h ? C.suspend() : C.resume() };
export const isMuted = () => muted;
export function toggleMute() { muted = !muted; try { localStorage.pop_mute = muted ? '1' : '0' } catch {} if (C) M.gain.value = muted ? 0 : .8; return muted }
