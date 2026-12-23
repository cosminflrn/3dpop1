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
// Original themes: [midi, eighths]; 7/8 title, 6/8 ambience, 5/8 duel; pad: cutscenes
const T = {
  title: { b: .2, n: [62,3,69,1,67,1,65,2, 64,3,60,2,57,2, 62,2,65,1,69,2,71,2, 69,5,0,2, 74,3,72,1,69,1,67,2, 71,3,67,2,64,2, 65,2,64,1,62,2,60,2, 62,5,0,2], l: [38,38,36,36,34,34,41,38,43,43,36,36,34,33,38,38], bar: 7 },
  play: { amb: 1, b: .3, n: [62,6,0,6,69,4,67,2,0,6, 60,6,0,6,64,4,65,2,0,12, 57,6,62,6,0,12], l: [38,0,0,0,36,0,0,0,34,0,0,0], bar: 6, q: .4 },
  halls: { amb: 1, b: .28, n: [57,4,60,2, 63,3,62,3, 57,6, 0,6, 65,3,63,3, 60,4,58,2, 57,6, 0,6], l: [33,0,39,0,34,0,33,0], bar: 6, q: .4 },
  deep: { amb: 1, b: .32, n: [50,5,51,2, 57,7, 0,7, 56,4,53,3, 50,7, 0,14], l: [26,0,0,31,0,27,0], bar: 7, q: .45, drum: 1 },
  high: { amb: 1, b: .24, n: [69,2,71,1,76,3, 74,3,71,3, 0,6, 67,2,69,1,74,3, 71,6, 0,6], l: [33,40,31,0,35,0], bar: 6, q: .4 },
  thief: { amb: 1, b: .26, n: [64,1,0,1,65,1,0,3, 64,2,60,1,59,3, 0,6, 57,1,0,1,59,1,0,3, 60,2,59,1,56,3, 0,6], l: [33,0,32,0,33,0,29,28], bar: 6, q: .4 },
  spire: { amb: 1, b: .22, n: [62,1,67,1,69,1,74,4, 72,1,69,1,67,5, 0,7, 64,1,69,1,71,1,76,4, 74,3,71,4, 0,7], l: [31,38,36,0,33,40,38,0], bar: 7, q: .4 },
  odd: { amb: 1, b: .3, n: [63,3,69,3, 68,2,62,4, 0,6, 75,1,0,2,74,3, 68,4,69,2, 63,6, 0,6], l: [27,0,33,0,26,0,32], bar: 6, q: .4, pad: 1 },
  watch: { amb: 1, b: .22, n: [57,1,0,1,57,1,64,2,63,1, 0,6, 60,1,0,1,60,1,65,3, 0,6, 69,2,68,1,64,3, 63,2,60,1,57,3, 0,6], l: [33,33,29,0,28,28,32,0], bar: 6, q: .4, drum: 1 },
  last: { b: .27, n: [62,4,69,4, 68,6,0,2, 65,4,70,4, 69,6,0,2, 74,3,72,1,69,4, 66,4,63,4, 62,8, 0,8], l: [26,33,34,33,31,27,26,0], bar: 8, q: .45, pad: 1 },
  final: { b: .125, n: [62,1,62,1,69,2,68,1, 62,1,62,1,70,2,69,1, 62,1,65,1,74,2,72,1, 70,2,68,1,66,2, 74,2,73,1,69,2, 70,1,68,1,65,2,63,1], l: [26,26,34,34,31,31,33,33], bar: 5, q: .75 },
  dusk: { b: .27, n: [81,1,0,3,80,1,0,3, 76,2,0,6, 69,1,0,3,68,1,0,3, 64,2,0,6], l: [33,32,33,29], bar: 8, q: .4, pad: 1 },
  fight: { b: .13, n: [62,2,62,1,65,2, 62,2,68,1,67,2, 62,2,62,1,70,2, 68,2,67,1,65,2], l: [38,38,38,36,34,34,36,37], bar: 5, q: .7 },
  omen: { b: .25, n: [62,4,63,2,62,2, 57,8, 65,4,63,2,61,2, 62,8, 69,4,70,2,69,2, 66,4,63,4, 62,2,61,2,58,2,61,2, 62,8], l: [38,38,34,33,43,39,33,38], bar: 8, q: .8, pad: 1, drum: 1 },
  heir: { b: .24, n: [74,2,72,1,69,3, 70,2,69,1,65,3, 67,2,69,1,70,2,72,1, 69,6, 77,2,74,1,72,3, 70,2,67,1,69,3], l: [38,34,31,33,41,43], bar: 6, q: .6, pad: 1 },
  joy: { b: .19, n: [66,2,69,1,74,3, 73,2,74,1,76,3, 78,2,76,1,74,2,71,1, 69,6, 71,2,74,1,79,3, 78,2,76,1,73,2,76,1, 74,6, 0,6], l: [38,45,43,45,43,45,38,38], bar: 6, pad: 1 },
  lost: { b: .3, n: [65,4,64,4, 62,8, 60,4,58,4, 57,8, 58,4,55,4, 50,8], l: [38,34,36,33,31,38], bar: 8, q: .7, pad: 1, drum: 1 }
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
    if (b && (!beat || (!s.amb && !s.pad && beat === 3))) bass(b + (beat ? 7 : 0), next, .14 * q);
    if (mode === 'title' && beat % 2 === 1) noise(next, .03, 5200, .025, 3);
    if ((mode === 'fight' || mode === 'final') && (!beat || beat === 3)) noise(next, .09, 140, .3, 1, 'lowpass');
    if (s.pad && b && !beat) for (const i of [12, 19, 24]) tone(hz(b + i), next, s.bar * s.b * .7, .035, 'triangle', 0, s.bar * s.b * .4);
    if (s.drum && !beat) noise(next, .4, 95, .4, 1, 'lowpass');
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
  sand: t => noise(t, 2.6, 5200, .035, .8),
  conjure: t => { noise(t, 2.6, 300, .14, 3, 'bandpass', 3800); tone(73, t, 2.7, .22, 'sawtooth', 147, .3); run([50, 57, 61, 62, 66, 69, 73, 74, 81], .3, .1) },
  hit: t => { noise(t, .1, 500, .4, 1); tone(130, t, .16, .25, 'square', 60) },
  drink: t => [0, .12, .24].forEach((d, i) => tone(260 + i * 70, t + d, .09, .13, 'sine', 420 + i * 70)),
  heal: () => run([69, 72, 76, 81], .09), bad: () => run([63, 62, 57, 51], .12),
  blade: () => run([62, 65, 69, 74, 71, 76], .13, .2), down: () => run([57, 62, 64, 69, 74], .11, .2),
  door: () => run([50, 57, 62, 64, 69], .16, .18), win: () => run([62, 67, 69, 74, 72, 76, 79, 81], .17, .22),
  life: () => run([62, 66, 69, 74, 78, 81, 86], .1, .2),
  bones: t => { for (let i = 0; i < 11; i++) noise(t + i * .05 + Math.random() * .05, .035, 900 + Math.random() * 1600, .2, 9) },
  rise: t => { for (let i = 0; i < 12; i++) noise(t + i * .08, .04, 700 + i * 170, .16, 9); tone(55, t, 1.1, .2, 'sawtooth', 110, .3) },
  feather: () => run([74, 78, 81, 85, 88, 93], .07, .1),
  clang: t => { [310, 742, 1190, 2050].forEach((f, i) => tone(f, t, .5 - i * .09, .1, 'triangle')); noise(t, .06, 2400, .2, 3) },
  scurry: t => { for (let i = 0; i < 9; i++) noise(t + i * .055, .02, 2600 + Math.random() * 900, .07, 5) },
  squeak: t => [0, .13].forEach(d => tone(2300, t + d, .08, .06, 'sine', 3300)),
  phase: t => tone(660, t, .18, .05, 'sine', 330),
  // Shadow sting: impact, dissonant saw stab, glass rain, falling howl
  shadow: t => {
    noise(t, .9, 120, .6, .7, 'lowpass', 40); tone(110, t, 1.6, .35, 'sine', 28); [38, 44, 49, 56, 62, 68].forEach((m, i) => { tone(hz(m) * 1.004, t, 2.6, .055, 'sawtooth', hz(m - 1), .01 + i * .012); tone(hz(m) * .996, t, 2.6, .055, 'sawtooth', hz(m - 1), .01 + i * .012) });
    for (let i = 0; i < 16; i++) tone(2200 + Math.random() * 4200, t + Math.random() * .7, .16, .035, 'triangle'); noise(t, .5, 6500, .22, 2); noise(t + .15, 2.2, 2600, .12, 5, 'bandpass', 180); [86, 80, 74, 68].forEach((m, i) => chime(m, t + .5 + i * .22, .13))
  },
  turn: t => { tone(180, t, .9, .16, 'triangle', 720); tone(720, t + .1, .9, .12, 'sine', 180); noise(t, .8, 500, .1, 4, 'bandpass', 2600); run([63, 69, 75, 81], .12, .1) },
  merge: t => { tone(55, t, 2.4, .3, 'sine', 110, .2); noise(t, 1.2, 400, .2, 1, 'bandpass', 5200); run([50, 57, 62, 66, 69, 74, 78, 81, 86], .1, .18) },
  tile: () => run([74 + (Math.random() * 3 | 0) * 4, 86], .05, .12),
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
