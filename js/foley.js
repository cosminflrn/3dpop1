// Sound effects, short, dry and close, built once from what makes them: things that ring, stone that grinds, cloth. Several takes of each. No voices, hardly any echo
const SR = 32000, { sin, exp, PI, random, max, min, abs, floor } = Math, R = (a, b) => a + (b - a) * random(), buf = s => new Float32Array(s * SR | 0);
// Two-pole band, low and high passes, run in place
const band = (d, f, q, g = 1) => { let a = 0, b = 0; for (let i = 0; i < d.length; i++) { const fr = 2 * sin(PI * min(.24, (typeof f === 'function' ? f(i / d.length) : f) / SR)), h = d[i] - a - b / q; b += fr * h; a += fr * b; d[i] = b * g / q ** .5 } return d }, low = (d, f) => { let a = 0, b = 0; for (let i = 0; i < d.length; i++) { const k = 1 - exp(-2 * PI * (typeof f === 'function' ? f(i / d.length) : f) / SR); a += (d[i] - a) * k; b += (a - b) * k; d[i] = b } return d }, high = (d, f) => { let a = 0; const k = 1 - exp(-2 * PI * f / SR); for (let i = 0; i < d.length; i++) { a += (d[i] - a) * k; d[i] -= a } return d };
const hiss = (s, env) => { const d = buf(s); for (let i = 0; i < d.length; i++) d[i] = (random() * 2 - 1) * env(i / SR, i / d.length); return d }, mix = (o, d, at = 0, g = 1) => { const n = at * SR | 0; for (let i = 0; i < d.length && i + n < o.length; i++) o[i + n] += d[i] * g; return o }, hit = (a, k) => t => min(1, t / a) * exp(-t * k);
// Anything struck: partials that die at their own pace
const ring = (s, parts, bend = 0) => { const d = buf(s); for (const [f, a, k] of parts) { const p0 = random() * 6; let p = p0; for (let i = 0; i < d.length; i++) { const t = i / SR; p += 2 * PI * f * (1 + bend * exp(-t * 60)) / SR; d[i] += sin(p) * a * exp(-t * k) * min(1, t * 1500) } } return d };
const stone = (s, size, k) => { const o = ring(s, [[R(140, 190) / size, .8, 26 / size], [R(330, 460) / size, .5, 42 / size], [R(700, 1100) / size, .28, 70 / size], [R(1500, 2300) / size, .14, 110 / size]], .15); mix(o, band(hiss(s, hit(.0006, 90 / size)), 1900 / size, .8), 0, .9 * k); return o };
const steel = (s, f0, k, n = 9) => { const P = [1, 1.42, 2.09, 2.56, 3.39, 4.08, 5.21, 6.16, 7.65, 9.1], parts = []; for (let i = 0; i < n; i++) { const f = f0 * P[i] * R(.985, 1.015); parts.push([f, .34 / (1 + i * .42), k * (1 + i * .5)], [f * R(1.002, 1.006), .22 / (1 + i * .42), k * (1.1 + i * .5)]) } return ring(s, parts.filter(q => q[0] < SR * .45)) };
const cloth = (s, k = 1) => low(band(hiss(s, (t, u) => sin(PI * u) ** 1.5 * k), u => 900 + 700 * sin(PI * u), .8), 1900);
const put = (s, ...l) => { const o = buf(s); for (const [d, at = 0, g = 1] of l) mix(o, d, at, g); return o };
// name: takes, loudness, how much of the hall answers, maker
export const CAST = {
  step: [7, .32, 0, () => low(put(.15, [band(hiss(.13, hit(.0015, 36)), R(820, 1080), 1.8), 0, 1], [low(hiss(.10, hit(.003, 45)), 420), 0, .9]), 1500)],
  jump: [3, .22, 0, () => put(.2, [cloth(.16), 0, .7], [low(hiss(.06, hit(.003, 65)), 520), 0, 1.0])],
  land: [3, .62, 0, () => put(.42, [low(hiss(.40, t => min(1, t / .006) * exp(-t * 7.5) * (.65 + .35 * sin(t * 170))), u => 340 - 170 * u), 0, 2.6], [ring(.2, [[92, .5, 22], [157, .4, 26]], .3), 0, .7], [band(hiss(.05, hit(.001, 90)), 950, 1), 0, .35])],
  hurt: [4, .50, 0, () => put(.24, [ring(.18, [[128, .9, 26]], .6), 0, .9], [low(hiss(.08, hit(.002, 50)), 520), 0, 1.0])],
  rush: [2, .22, .06, () => put(1.0, [band(hiss(1.0, (t, u) => sin(PI * min(1, u * 1.1)) ** 1.5 * (.8 + .2 * sin(t * 23))), u => 380 + 520 * u, .9), 0, 1], [cloth(.9), 0, .3])],
  die: [2, .55, 0, () => put(.5, [ring(.3, [[104, 1, 14]], .5), 0, .9], [low(hiss(.22, hit(.003, 20)), 400), .02, 1.4])],
  groan: [2, .50, 0, () => put(.45, [ring(.26, [[118, 1, 16]], .5), 0, .9], [low(hiss(.2, hit(.003, 22)), 420), .02, 1.3])],
  grab: [3, .46, 0, () => put(.18, [ring(.17, [[190, 1, 24], [380, .25, 36]], .75), 0, .9], [low(hiss(.05, hit(.0015, 80)), 900), 0, .9])],
  bump: [3, .58, 0, () => put(.2, [ring(.18, [[178, 1, 21], [352, .3, 34]], .8), 0, 1], [low(hiss(.07, hit(.0015, 60)), 700), 0, .9])],
  plate: [2, .48, .066, () => put(.6, [stone(.4, 1.5, .5), 0, .8], [low(hiss(.35, t => min(1, t * 20) * exp(-t * 9)), 500), .02, 1.2], [stone(.25, 1.1, .7), .13, .5])],
  gate: [2, .36, .084, () => { const o = buf(1.5); for (let i = 0; i < 11; i++) { mix(o, steel(.22, R(420, 620), 26, 6), .02 + i * .115 + R(0, .02), R(.25, .5)); mix(o, band(hiss(.05, hit(.001, 90)), R(1800, 3000), 1.4), .02 + i * .115, .6) } return mix(o, band(hiss(1.4, (t, u) => sin(PI * u) * (.7 + .3 * sin(t * 55))), 240, 1.2), 0, 1.0) }],
  clank: [4, .20, .066, () => put(.3, [steel(.28, R(480, 760), 24, 6), 0, .55], [band(hiss(.04, hit(.001, 110)), 2600, 1.2), 0, .5])],
  rattle: [3, .42, 0, () => { const o = buf(.30); for (let i = 0; i < 6; i++) { const a = i * R(.034, .046); mix(o, band(hiss(.03, hit(.0006, 150)), R(1350, 1800), 2.2), a, R(.6, 1)); mix(o, ring(.05, [[R(700, 900), .3, 90]]), a, .5) } return o }],
  slab: [2, .50, .084, () => put(1.0, [low(hiss(.8, (t, u) => min(1, t * 14) * (1 - u) ** 1.6), u => 420 - 300 * u), 0, 2.6], [stone(.35, 1.9, .8), 0, .8], [band(hiss(.6, (t, u) => (1 - u) * (random() > .6 ? 1 : .15)), 900, .7), .02, .5])],
  crash: [3, .62, .015, () => { const o = buf(.75); mix(o, low(hiss(.4, hit(.002, 15)), u => 520 - 300 * u), 0, 2.2); mix(o, band(hiss(.57, t => min(1, t / .002) * exp(-t * 9) * (random() > .35 ? 1 : .3)), 1200, .6), 0, 1.3); mix(o, stone(.3, 1.8, 1.1), 0, .9); for (let i = 0; i < 16; i++) mix(o, stone(.10, R(.4, .9), 1), .02 + R(0, 1) ** 1.6 * .5, R(.12, .35)); return o }],
  bit: [6, .26, .06, () => stone(.22, R(.4, 1.0), 1)],
  press: [1, .48, .078, () => stone(.5, 2, .7)],
  spike: [2, .38, .066, () => put(.6, [steel(.35, 1250, 14, 5), .03, .25], [band(hiss(.16, (t, u) => sin(PI * u)), u => 1500 + 1900 * u, 1.3), 0, .9], [stone(.2, .8, .8), 0, .35])],
  pierce: [2, .55, .06, () => put(.5, [low(hiss(.14, hit(.002, 30)), 480), 0, 1.8], [cloth(.2), .01, .5], [steel(.4, 960, 12, 5), .01, .10])],
  thud: [4, .55, 0, () => put(.4, [low(hiss(.34, hit(.004, 13)), 300), 0, 2.3], [ring(.16, [[88, .6, 26]], .4), 0, .7])],
  draw: [2, .32, .066, () => put(.6, [band(hiss(.34, (t, u) => sin(PI * u) ** .8), u => 1900 + 1900 * u, 1.8), 0, .6], [steel(.4, 1180, 11, 5), .24, .22])],
  swing: [5, .34, .024, () => { const s = R(.20, .26), f = R(480, 680); return put(s + .05, [band(hiss(s, (t, u) => sin(PI * u ** .75) ** 2.4), u => f * (1 + 1.6 * sin(PI * u ** .75)), 1.1), 0, 1.5]) }],
  clash: [5, .42, .078, () => put(.9, [steel(.85, R(860, 1100), 8, 7), 0, .55], [steel(.4, R(1500, 1900), 14, 5), .004, .2], [band(hiss(.04, hit(.0006, 110)), 2600, .9), 0, .8], [ring(.08, [[230, .6, 55]], .2), 0, .6])],
  parry: [3, .50, .102, () => put(1.3, [steel(1.25, R(1180, 1300), 4.6, 7), 0, .6], [band(hiss(.2, (t, u) => (1 - u) ** 2), u => 2400 + 1600 * u, 1.6), .01, .3], [band(hiss(.04, hit(.0006, 100)), 2600, .9), 0, .8])],
  steel: [4, .24, .072, () => put(.5, [steel(.45, R(800, 1300), 13, 6), 0, .5], [stone(.12, .6, 1), 0, .5])],
  hit: [4, .55, .036, () => put(.3, [low(hiss(.12, hit(.0015, 36)), 620), 0, 2.0], [cloth(.14), .005, .5], [ring(.12, [[118, .6, 38]], .5), 0, .7])],
  tell: [2, .20, .066, () => put(.35, [steel(.3, 1500, 15, 3), 0, .4], [cloth(.2), 0, .4])],
  drink: [1, .40, .03, () => { const o = buf(1.1); for (let i = 0; i < 3; i++) { const b = ring(.14, [[R(230, 300), .7, 22], [R(480, 560), .3, 30]], -.5); mix(o, b, .1 + i * .31, .8); mix(o, low(hiss(.08, hit(.006, 50)), 800), .08 + i * .31, .8) } return o }]
};
export const FIRE = () => { const d = buf(6); let b = 0; for (let i = 0; i < d.length; i++) { b += ((random() * 2 - 1) - b) * .018; d[i] = b * 1.4 * (.75 + .25 * sin(i / SR * 5) * sin(i / SR * 3.1)) } for (let i = 0; i < 70; i++) mix(d, band(hiss(.02, hit(.0004, R(160, 420))), R(1200, 4800), 1.2), R(0, 5.9), R(.1, .75) ** 2); for (let i = 0; i < 1600; i++) { const k = i / 1600; d[i] = d[i] * k + d[d.length - 1600 + i] * (1 - k) } return d.slice(0, d.length - 1600) };
export const RATE = SR;
