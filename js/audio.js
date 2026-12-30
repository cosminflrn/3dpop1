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
// The players: a plucked lute, a reed flute, hand drums, low strings, all in one stone hall. Mode: D with a flat second and a sharp third
let hall, bus, lay = {}; const plucks = new Map(), pan = (o, x) => { const p = C.createStereoPanner(); p.pan.value = x; o.connect(p); return p };
const room = () => { hall = C.createConvolver(); const n = C.sampleRate * 2.6 | 0, b = C.createBuffer(2, n, C.sampleRate); for (let c = 0; c < 2; c++) { const d = b.getChannelData(c); let l = 0; for (let i = 0; i < n; i++) { const t = i / C.sampleRate, k = Math.min(1, .12 + t * .5); l += (Math.random() * 2 - 1 - l) * (1 - k * .8); d[i] = l * Math.exp(-t * 2.3) * (t < .02 ? t / .02 : 1) } } hall.buffer = b; const w = C.createGain(); w.gain.value = .55; hall.connect(w).connect(M); bus = C.createGain(); bus.connect(M); for (const k of ['title', 'play', 'fight']) { const g = lay[k] = C.createGain(); g.gain.value = 0; g.connect(bus); const s = C.createGain(); s.gain.value = .5; g.connect(s).connect(hall) } };
// A string: noise going round a short loop, dulled a little every turn
const string = m => { if (plucks.has(m)) return plucks.get(m); const f = hz(m), sr = C.sampleRate, n = sr * 1.7 | 0, b = C.createBuffer(1, n, sr), d = b.getChannelData(0), L = sr / f - .39, N_ = Math.floor(L), fr = L - N_, q = new Float32Array(N_ + 1); let l = 0; for (let i = 0; i <= N_; i++) { l += (Math.random() * 2 - 1 - l) * .55; q[i] = l } for (let i = 0; i <= N_; i++) q[i] -= q[(i + (N_ * .18 | 0)) % (N_ + 1)] * .6; let p = 0, z = 0; for (let i = 0; i < n; i++) { const a = q[p], c = q[(p + 1) % (N_ + 1)], v = c * (1 - fr) + a * fr; z += (v - z) * .72; q[p] = z * (.9965 - f * 2.2e-6); d[i] = v * Math.min(1, (n - i) / 3000); p = (p + 1) % (N_ + 1) } plucks.set(m, b); return b };
const pluck = (to, m, t, v = .3, x = 0) => { const s = C.createBufferSource(), g = C.createGain(), f = C.createBiquadFilter(); s.buffer = string(m); s.playbackRate.value = 1 + (Math.random() - .5) * .002; f.type = 'peaking'; f.frequency.value = 420; f.gain.value = 5; f.Q.value = .8; g.gain.value = v; s.connect(f).connect(g); pan(g, x).connect(to); s.start(t) };
const flute = (to, m, t, d, v, from) => { const o = C.createOscillator(), o2 = C.createOscillator(), g = C.createGain(), h = C.createGain(), lf = C.createOscillator(), lg = C.createGain(), n = C.createBufferSource(), nb = C.createBiquadFilter(), ng = C.createGain(), f = hz(m); o.type = 'triangle'; o2.type = 'sine'; for (const q of [o, o2]) { const r = q === o ? 1 : 2; q.frequency.setValueAtTime(hz(from || m) * r, t); q.frequency.exponentialRampToValueAtTime(f * r, t + .07) } h.gain.value = .16; lf.frequency.value = 5.1; lg.gain.setValueAtTime(0, t); lg.gain.linearRampToValueAtTime(f * .009, t + Math.min(d, .7)); lf.connect(lg); lg.connect(o.frequency); lg.connect(o2.frequency); g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(v, t + .07); g.gain.setValueAtTime(v * .85, t + d * .8); g.gain.linearRampToValueAtTime(.0001, t + d + .12); n.buffer = N; n.loop = true; nb.type = 'bandpass'; nb.frequency.value = f * 2; nb.Q.value = 2.5; ng.gain.value = .22; o.connect(g); o2.connect(h).connect(g); n.connect(nb).connect(ng).connect(g); pan(g, .18).connect(to); for (const q of [o, o2, lf, n]) { q.start(t); q.stop(t + d + .2) } };
const strings = (to, ms, t, d, v, cut = 700, a = .5) => { const f = C.createBiquadFilter(), g = C.createGain(); f.type = 'lowpass'; f.frequency.setValueAtTime(cut * .6, t); f.frequency.linearRampToValueAtTime(cut, t + d * .5); f.Q.value = .6; g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(v, t + a); g.gain.setValueAtTime(v, t + d - .05); g.gain.linearRampToValueAtTime(.0001, t + d + a); f.connect(g).connect(to); for (const m of ms) for (const c of [-7, 6]) { const o = C.createOscillator(); o.type = 'sawtooth'; o.frequency.value = hz(m); o.detune.value = c; o.connect(f); o.start(t); o.stop(t + d + a + .1) } };
const hit = (to, k, t, v) => { const n = (f, q, d, g_, ty = 'bandpass') => { const s = C.createBufferSource(), b = C.createBiquadFilter(), g = C.createGain(); s.buffer = N; b.type = ty; b.frequency.value = f; b.Q.value = q; env(g, t, g_ * v, d, .002); s.connect(b).connect(g).connect(to); s.start(t, Math.random()); s.stop(t + d + .1) }; if (k === 'D') { const o = C.createOscillator(), g = C.createGain(); o.frequency.setValueAtTime(150, t); o.frequency.exponentialRampToValueAtTime(62, t + .09); env(g, t, v, .34, .003); o.connect(g).connect(to); o.start(t); o.stop(t + .5); n(320, 1, .05, .5) } else if (k === 'T') { n(1500, 1.6, .06, .8); n(4200, 1, .03, .35) } else if (k === 'k') n(2300, 2.4, .035, .5); else if (k === 'j') n(7600, .8, .09, .22, 'highpass') };
// The score. Phrases: note, sixteenths. Bars are sixteen long
const PH = [[69,6,70,2,69,2,67,2,66,4, 67,4,66,2,63,2,62,8], [74,6,72,2,70,4,69,4, 70,2,69,2,67,4,66,8], [62,2,63,2,66,4,67,2,69,6, 70,2,72,2,70,2,69,2,69,8], [78,4,75,2,74,6,72,4, 75,2,74,2,72,2,70,2,69,8], [67,2,66,2,63,2,66,2,63,4,62,4, 62,16]], CH = { I: [38, 45, 50, 54], II: [39, 46, 51, 55], IV: [43, 50, 55, 58], VII: [36, 43, 48, 51] };
const SONG = {
  title: { bpm: 88, gain: 1.35, prog: ['I', 'I', 'II', 'I', 'IV', 'I', 'VII', 'I'], tune: [2, 0, 3, 4], drum: 'D..kT..kD.D.T.kj', arp: [0, 2, 1, 2, 3, 2, 1, 2], pad: .030, every: 1 },
  play: { bpm: 74, gain: 1.15, prog: ['I', 'I', 'II', 'I', 'IV', 'VII', 'II', 'I'], tune: [0, -1, 1, -1, 2, -1, 4, -1, 3, -1, -1, -1], drum: 'D.....k...T....k', arp: [0, -1, 2, -1, 1, 3, -1, 2], pad: .026, every: 1 },
  fight: { bpm: 126, gain: .72, prog: ['I', 'I', 'II', 'I', 'I', 'VII', 'II', 'I'], tune: [-1, -1, 2, 1, -1, 3, 0, 4], drum: 'D.kDT.kkD.DkT.Tk', arp: [0, 0, 1, 0, 2, 1, 0, 1], pad: .020, run: [38, 38, 50, 38, 39, 38, 50, 38, 42, 38, 50, 38, 39, 38, 36, 37] }
};
const play16 = (s, g, n, t, d) => { const bar = n >> 4, i = n & 15, c = CH[s.prog[bar % s.prog.length]], h = (Math.random() - .5) * .012, k = s.drum[i]; if (k !== '.') hit(g, k, t + Math.max(0, h * .6), (k === 'D' ? .5 : .24) * (s.run ? 1.15 : .75) * (.85 + Math.random() * .3)); if (s.run && i % 4 === 2) hit(g, 'j', t, .5); if (i === 0) { strings(g, s.run ? [c[0], c[1]] : [c[0], c[1], c[2]], t, d * 15.5, s.pad, s.run ? 900 : 620, s.run ? .06 : .7); if (bar % 4 === 3 && s.run) for (const q of [0, 2, 3]) hit(g, 'D', t + d * (12 + q), .3) }
  if (i % 2 === 0) { const a = s.arp[i / 2]; if (a >= 0 && !(s === SONG.play && bar % 8 > 5 && i > 8)) pluck(g, c[a] + (s.run ? 0 : 12), t + Math.max(0, h), (i % 8 ? .17 : .25) * (.8 + Math.random() * .3), -.25) } if (s.run) { const r = s.run[i]; pluck(g, r + (c[0] - 38), t, i % 4 ? .20 : .32, .1); if (i % 4 === 0) strings(g, [r + (c[0] - 38)], t, d * 1.2, .05, 1300, .02) }
  if (i === 0 && bar % 2 === 0) { const p = PH[s.tune[(bar / 2) % s.tune.length]]; if (p) { let q = t, last = 0; for (let j = 0; j < p.length; j += 2) { const L = p[j + 1] * d; if (s === SONG.title) { pluck(g, p[j], q, .34, .05); flute(g, p[j] + 12, q, L * .92, .030, last) } else if (s.run) { pluck(g, p[j] + 12, q, .26, .2); strings(g, [p[j]], q, L * .8, .030, 1500, .03) } else flute(g, p[j], q, L * .95, .050, last); last = p[j] + (s === SONG.title ? 12 : 0); q += L } } } };
export function music(m) { if (m === mode) return; mode = m; if (!C) return; const t = C.currentTime; for (const k in lay) { const g = lay[k].gain; g.cancelScheduledValues(t); g.setTargetAtTime(k === m ? SONG[k].gain : 0, t, k === m ? .25 : .5) } step = 0; next = t + .12 }
function tick() { const s = SONG[mode]; if (!C || C.state !== 'running' || !s) return; const d = 15 / s.bpm; if (next < C.currentTime) next = C.currentTime + .05; while (next < C.currentTime + .35) { play16(s, lay[mode], step, next, d); next += d; step++ } }
const run = (a, d, v = .4) => a.forEach((m, i) => { pluck(hall, m, C.currentTime + .02 + i * d, v * .9); pluck(M, m, C.currentTime + .02 + i * d, v) });
const S = {
  step: t => { noise(t, .045, 420 + Math.random() * 260, .13, 1.2); noise(t + .012, .03, 2100 + Math.random() * 700, .035, 1) },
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
  clash: t => { const k = .94 + Math.random() * .12; [1130, 1870, 2790, 4130, 5670].forEach((f, i) => tone(f * k, t, .42 - i * .06, .06, 'triangle')); noise(t, .05, 5200, .3, 1) },
  hit: t => { noise(t, .1, 500, .4, 1); tone(130, t, .16, .25, 'square', 60) },
  drink: t => [0, .12, .24].forEach((d, i) => tone(260 + i * 70, t + d, .09, .13, 'sine', 420 + i * 70)),
  heal: () => run([69, 70, 74, 78], .09),
  blade: () => run([50, 57, 62, 66, 69, 74], .12, .5),
  down: () => run([50, 54, 57, 62, 66], .11, .5),
  door: () => run([50, 57, 62, 63, 66], .16, .45),
  win: () => run([62, 66, 69, 74, 75, 74, 78, 81], .17, .5),
  parry: t => { tone(1480, t, .5, .2, 'triangle', 1430); tone(2960, t, .35, .1); tone(5230, t, .2, .06); noise(t, .08, 6200, .3, 2) },
  brk: t => { noise(t, .16, 900, .4, .8, 'lowpass', 200); tone(190, t, .2, .22, 'square', 70); noise(t, .12, 4200, .2, 3) },
  tell: t => tone(1900, t, .12, .05, 'triangle', 2300), warn: t => { tone(150, t, .5, .2, 'sawtooth', 210); tone(2400, t, .3, .06, 'triangle', 1800) },
  die: () => run([63, 62, 58, 51, 50], .22, .5)
};
export const sfx = n => { if (C && C.state === 'running') S[n](C.currentTime) };
export function wake() {
  if (!C) {
    C = new (window.AudioContext || webkitAudioContext)(); M = C.createGain(); M.gain.value = muted ? 0 : .8;
    const k = C.createDynamicsCompressor(); M.connect(k).connect(C.destination);
    N = C.createBuffer(1, C.sampleRate, C.sampleRate); const d = N.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    room(); const m = mode; mode = ''; music(m); setInterval(tick, 80);
  }
  if (C.state !== 'running') C.resume();
}
export const hush = h => { if (C) h ? C.suspend() : C.resume() };
export const isMuted = () => muted;
export function toggleMute() { muted = !muted; try { localStorage.pop_mute = muted ? '1' : '0' } catch {} if (C) M.gain.value = muted ? 0 : .8; return muted }
