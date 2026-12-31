// Sound effects, built once from what makes them: things that ring, stone that grinds, breath and cloth. Several takes of each. Nobody screams
const SR = 32000, { sin, exp, PI, random, max, min, abs, floor } = Math, R = (a, b) => a + (b - a) * random(), buf = s => new Float32Array(s * SR | 0);
// Two-pole band, low and high passes, run in place
const band = (d, f, q, g = 1) => { let a = 0, b = 0; for (let i = 0; i < d.length; i++) { const fr = 2 * sin(PI * min(.24, (typeof f === 'function' ? f(i / d.length) : f) / SR)), h = d[i] - a - b / q; b += fr * h; a += fr * b; d[i] = b * g / q ** .5 } return d }, low = (d, f) => { let a = 0, b = 0; for (let i = 0; i < d.length; i++) { const k = 1 - exp(-2 * PI * (typeof f === 'function' ? f(i / d.length) : f) / SR); a += (d[i] - a) * k; b += (a - b) * k; d[i] = b } return d }, high = (d, f) => { let a = 0; const k = 1 - exp(-2 * PI * f / SR); for (let i = 0; i < d.length; i++) { a += (d[i] - a) * k; d[i] -= a } return d };
const hiss = (s, env) => { const d = buf(s); for (let i = 0; i < d.length; i++) d[i] = (random() * 2 - 1) * env(i / SR, i / d.length); return d }, mix = (o, d, at = 0, g = 1) => { const n = at * SR | 0; for (let i = 0; i < d.length && i + n < o.length; i++) o[i + n] += d[i] * g; return o }, hit = (a, k) => t => min(1, t / a) * exp(-t * k);
// Anything struck: partials that die at their own pace
const ring = (s, parts, bend = 0) => { const d = buf(s); for (const [f, a, k] of parts) { const p0 = random() * 6; let p = p0; for (let i = 0; i < d.length; i++) { const t = i / SR; p += 2 * PI * f * (1 + bend * exp(-t * 60)) / SR; d[i] += sin(p) * a * exp(-t * k) * min(1, t * 1500) } } return d };
const stone = (s, size, k) => { const o = ring(s, [[R(140, 190) / size, .8, 26 / size], [R(330, 460) / size, .5, 42 / size], [R(700, 1100) / size, .28, 70 / size], [R(1500, 2300) / size, .14, 110 / size]], .15); mix(o, band(hiss(s, hit(.0006, 90 / size)), 1900 / size, .8), 0, .9 * k); return o };
const steel = (s, f0, k, n = 9) => { const P = [1, 1.42, 2.09, 2.56, 3.39, 4.08, 5.21, 6.16, 7.65, 9.1], parts = []; for (let i = 0; i < n; i++) { const f = f0 * P[i] * R(.985, 1.015); parts.push([f, .34 / (1 + i * .42), k * (1 + i * .5)], [f * R(1.002, 1.006), .22 / (1 + i * .42), k * (1.1 + i * .5)]) } return ring(s, parts.filter(q => q[0] < SR * .45)) };
// Breath, never a voice: air through a throat, soft at both ends. f: how open the mouth is, from and to
const breath = (s, f0, f1, k = 1) => { const e = (t, u) => min(1, t / .025) * (1 - u) ** 1.6, n = hiss(s, e), o = band(n.slice(), u => f0 + (f1 - f0) * u, 1.6); mix(o, band(n, u => (f0 + (f1 - f0) * u) * 2.3, 2.2), 0, .35); for (let i = 0; i < o.length; i++) o[i] *= k; return low(o, 3400) };
const cloth = (s, k = 1) => low(band(hiss(s, (t, u) => sin(PI * u) ** 1.5 * k), u => 900 + 700 * sin(PI * u), .8), 1900);
const put = (s, ...l) => { const o = buf(s); for (const [d, at = 0, g = 1] of l) mix(o, d, at, g); return o };
// name: takes, loudness, how much of the hall answers, maker
export const CAST = {
  step: [7, .30, .08, () => put(.14, [low(hiss(.09, hit(.004, 60)), R(380, 520)), 0, 1.6], [band(hiss(.05, hit(.002, 110)), R(1200, 1800), 1), .003, .16], [band(hiss(.08, t => t * 30 * exp(-t * 60)), R(2200, 3000), .8), .025, .07])],
  jump: [3, .30, .08, () => put(.34, [cloth(.24), 0, .6], [low(hiss(.07, hit(.003, 65)), 480), 0, 1.0], [breath(.16, 700, 1000), .01, .25])],
  land: [3, .50, .14, () => put(.34, [low(hiss(.13, hit(.003, 34)), 380), 0, 2.0], [ring(.14, [[84, .5, 34]], .4)], [band(hiss(.09, hit(.002, 65)), 1300, .9), .003, .22], [cloth(.2), .03, .3])],
  oof: [3, .40, .12, () => put(.36, [breath(R(.20, .26), 900, 520), 0, 1], [cloth(.2), .02, .25])],
  hurt: [4, .50, .14, () => put(.4, [breath(R(.20, .28), R(1050, 1250), 600), 0, 1], [low(hiss(.08, hit(.002, 50)), 420), 0, .9])],
  rush: [2, .34, .20, () => put(1.0, [band(hiss(1.0, (t, u) => sin(PI * min(1, u * 1.1)) ** 1.5 * (.8 + .2 * sin(t * 23))), u => 380 + 520 * u, .9), 0, 1], [cloth(.9), 0, .3])],
  die: [2, .42, .22, () => put(1.1, [breath(.34, 1050, 620), 0, .9], [breath(.65, 560, 380), .34, .5])],
  groan: [2, .42, .22, () => put(1.1, [breath(.38, 820, 480), 0, .9], [breath(.6, 460, 320), .38, .5])],
  grab: [3, .38, .10, () => put(.22, [low(hiss(.06, hit(.002, 70)), 800), 0, 1.4], [band(hiss(.14, t => t * 30 * exp(-t * 34)), 1700, .9), .01, .22], [cloth(.18), .02, .3])],
  plate: [2, .48, .22, () => put(.6, [stone(.4, 1.5, .5), 0, .8], [low(hiss(.35, t => min(1, t * 20) * exp(-t * 9)), 500), .02, 1.2], [stone(.25, 1.1, .7), .13, .5])],
  gate: [2, .36, .28, () => { const o = buf(1.5); for (let i = 0; i < 11; i++) { mix(o, steel(.22, R(420, 620), 26, 6), .02 + i * .115 + R(0, .02), R(.25, .5)); mix(o, band(hiss(.05, hit(.001, 90)), R(1800, 3000), 1.4), .02 + i * .115, .6) } return mix(o, band(hiss(1.4, (t, u) => sin(PI * u) * (.7 + .3 * sin(t * 55))), 240, 1.2), 0, 1.0) }],
  clank: [4, .20, .22, () => put(.3, [steel(.28, R(480, 760), 24, 6), 0, .55], [band(hiss(.04, hit(.001, 110)), 2600, 1.2), 0, .5])],
  rattle: [2, .40, .16, () => { const o = buf(.65); for (let i = 0; i < 9; i++) mix(o, stone(.12, R(.7, 1.2), 1), i * .058 + R(0, .02), R(.12, .22) * (1 + i * .16)); return mix(o, band(hiss(.62, (t, u) => u * (.4 + random() * .6)), 620, .8), 0, .45) }],
  slab: [2, .50, .28, () => put(1.0, [low(hiss(.8, (t, u) => min(1, t * 14) * (1 - u) ** 1.6), u => 420 - 300 * u), 0, 2.6], [stone(.35, 1.9, .8), 0, .8], [band(hiss(.6, (t, u) => (1 - u) * (random() > .6 ? 1 : .15)), 900, .7), .02, .5])],
  crash: [3, .55, .32, () => { const o = buf(1.7); mix(o, low(hiss(.7, hit(.002, 9)), u => 380 - 260 * u), 0, 3.4); mix(o, ring(.6, [[48, 1.1, 8], [73, .7, 12]], .6), 0, .9); mix(o, stone(.4, 2.2, 1.2), 0, 1); for (let i = 0; i < 34; i++) { const t = R(0, 1) ** 2 * 1.25; mix(o, stone(.2, R(.35, 1.5), 1), .015 + t, R(.10, .42) * (1 - t * .6)) } return mix(o, high(hiss(1.5, t => min(1, t * 9) * exp(-t * 3.4)), 1800), .03, .10) }],
  bit: [6, .26, .20, () => stone(.22, R(.4, 1.0), 1)],
  press: [1, .48, .26, () => stone(.5, 2, .7)],
  spike: [2, .38, .22, () => put(.6, [steel(.35, 1250, 14, 5), .03, .25], [band(hiss(.16, (t, u) => sin(PI * u)), u => 1500 + 1900 * u, 1.3), 0, .9], [stone(.2, .8, .8), 0, .35])],
  pierce: [2, .55, .20, () => put(.5, [low(hiss(.14, hit(.002, 30)), 480), 0, 1.8], [cloth(.2), .01, .5], [steel(.4, 960, 12, 5), .01, .10])],
  thud: [4, .50, .16, () => put(.36, [low(hiss(.18, hit(.003, 26)), 340), 0, 2.2], [ring(.14, [[78, .5, 30]], .4), 0, .7], [cloth(.22), .02, .4])],
  draw: [2, .32, .22, () => put(.6, [band(hiss(.34, (t, u) => sin(PI * u) ** .8), u => 1900 + 1900 * u, 1.8), 0, .6], [steel(.4, 1180, 11, 5), .24, .22])],
  swing: [5, .34, .08, () => { const s = R(.20, .26), f = R(480, 680); return put(s + .05, [band(hiss(s, (t, u) => sin(PI * u ** .75) ** 2.4), u => f * (1 + 1.6 * sin(PI * u ** .75)), 1.1), 0, 1.5]) }],
  clash: [5, .42, .26, () => put(.9, [steel(.85, R(860, 1100), 8, 7), 0, .55], [steel(.4, R(1500, 1900), 14, 5), .004, .2], [band(hiss(.04, hit(.0006, 110)), 2600, .9), 0, .8], [ring(.08, [[230, .6, 55]], .2), 0, .6])],
  parry: [3, .50, .34, () => put(1.3, [steel(1.25, R(1180, 1300), 4.6, 7), 0, .6], [band(hiss(.2, (t, u) => (1 - u) ** 2), u => 2400 + 1600 * u, 1.6), .01, .3], [band(hiss(.04, hit(.0006, 100)), 2600, .9), 0, .8])],
  steel: [4, .24, .24, () => put(.5, [steel(.45, R(800, 1300), 13, 6), 0, .5], [stone(.12, .6, 1), 0, .5])],
  hit: [4, .55, .12, () => put(.3, [low(hiss(.12, hit(.0015, 36)), 620), 0, 2.0], [cloth(.14), .005, .5], [ring(.12, [[118, .6, 38]], .5), 0, .7])],
  brk: [2, .52, .24, () => put(.7, [steel(.55, 720, 11, 6), 0, .4], [low(hiss(.2, hit(.002, 24)), 420), 0, 1.8], [band(hiss(.1, hit(.001, 45)), 2200, 1), 0, .35])],
  tell: [2, .20, .22, () => put(.35, [steel(.3, 1500, 15, 3), 0, .4], [cloth(.2), 0, .4])],
  warn: [2, .40, .26, () => put(.7, [band(hiss(.5, (t, u) => sin(PI * u) ** 1.4), u => 500 + 900 * u, 1.4), 0, .9], [ring(.6, [[196, .5, 6], [294, .3, 7]]), 0, .5])],
  drink: [1, .40, .10, () => { const o = buf(1.1); for (let i = 0; i < 3; i++) { const b = ring(.14, [[R(230, 300), .7, 22], [R(480, 560), .3, 30]], -.5); mix(o, b, .1 + i * .31, .8); mix(o, low(hiss(.08, hit(.006, 50)), 800), .08 + i * .31, .8) } return o }]
};
export const FIRE = () => { const d = buf(6); let b = 0; for (let i = 0; i < d.length; i++) { b += ((random() * 2 - 1) - b) * .018; d[i] = b * 1.4 * (.75 + .25 * sin(i / SR * 5) * sin(i / SR * 3.1)) } for (let i = 0; i < 70; i++) mix(d, band(hiss(.02, hit(.0004, R(160, 420))), R(1200, 4800), 1.2), R(0, 5.9), R(.1, .75) ** 2); for (let i = 0; i < 1600; i++) { const k = i / 1600; d[i] = d[i] * k + d[d.length - 1600 + i] * (1 - k) } return d.slice(0, d.length - 1600) };
export const RATE = SR;
