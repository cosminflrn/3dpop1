import * as T from 'three';
import { build, free, at, cell, glow } from './world.js';
import { init, mat, fire, U, K } from './mat.js';
import { Post } from './post.js';
import { G as GR, place, Bodies, Cloth } from './phys.js';
import { LEVELS } from './levels.js';
import { Actor, Mouse, Robed, EYE } from './actor.js';
import * as A from './audio.js';
import * as Cine from './cine.js';
const $ = s => document.querySelector(s), { sin, cos, abs, min, max, hypot, atan2, PI, random: rnd } = Math, sfx = A.sfx;
const clamp = (v, a, b) => max(a, min(b, v)), wrap = a => atan2(sin(a), cos(a)), V = (x, y, z) => new T.Vector3(x, y, z);
const touch = matchMedia('(pointer:coarse)').matches || 'ontouchstart' in window;
const R = new T.WebGLRenderer({ canvas: $('#c'), antialias: false, powerPreference: 'high-performance' }), scene = new T.Scene(), cam = new T.PerspectiveCamera(62, 1, .05, 80);
R.shadowMap.enabled = true; R.shadowMap.type = T.PCFShadowMap; init(R, touch); const post = new Post(R, touch); scene.background = new T.Color(0); scene.fog = new T.Fog(0, 8, 34);
// The nearest torches are real lights; the first ones throw shadows, the probes carry the rest
const CAST = touch ? 1 : 2, lights = [0, 1, 2, 3].map(i => { const l = new T.PointLight(0xffdcb8, 0, 17, 2); l.k = 0; if (i < CAST) { l.castShadow = true; l.shadow.mapSize.setScalar(touch ? 512 : 1024); l.shadow.bias = -.004; l.shadow.normalBias = .03; l.shadow.radius = 2.2; l.shadow.autoUpdate = false; l.shadow.camera.near = .12; l.shadow.camera.far = 17 } scene.add(l); return l }), own = new T.PointLight(0xffeedd, 3.2, 10, 2); scene.add(own);
const moon = new T.DirectionalLight(0x9db8ff, 1.5); moon.castShadow = true; moon.shadow.autoUpdate = false; moon.shadow.mapSize.setScalar(touch ? 1024 : 2048); Object.assign(moon.shadow.camera, { left: -15, right: 15, top: 15, bottom: -15, near: 1, far: 70 }); moon.shadow.bias = -.0006; moon.shadow.normalBias = .04; moon.shadow.radius = 2; scene.add(moon, moon.target);
// Stacked halls are seen from the side; V or the eye button turns to the shoulder view. key: cool light on the cut face
const key = new T.DirectionalLight(0xd4e4ff, 0); key.position.set(5, 9, 12); scene.add(key); let wide = true, vx = 0, vy = 0, vj = false, vd = false; const flat = () => wide && !!L.side && state !== 'title' && state !== 'cut';
const view = () => { if (state !== 'play' || !L.side) return; wide = !wide; cy = H.yaw; cp = .28; camera.t = null; vj = vd = true; hint('v', wide ? 'Side view' : 'Shoulder view', '', 1.5) };
const hero = new Actor('hero'), shade = new Actor('hero').shade(), mouse = new Mouse(); scene.add(hero.g, shade.g, mouse.g); const phys = new Bodies(scene); let W, G, L, foes = [], E = null;
const blob = () => { const m = new T.Mesh(new T.PlaneGeometry(1.1, 1.1), new T.MeshBasicMaterial({ map: glow, color: 0, transparent: true, opacity: .4, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4 })); m.rotation.x = -PI / 2; scene.add(m); return m }, sh = blob();
// Steel leaves a brief streak through the air
const NT = 12, tg = new T.BufferGeometry(), tp = new Float32Array(NT * 6), tc = new Float32Array(NT * 6), trail = []; tg.setAttribute('position', new T.BufferAttribute(tp, 3)); tg.setAttribute('color', new T.BufferAttribute(tc, 3)); tg.setIndex(Array.from({ length: NT - 1 }, (_, i) => [i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2]).flat()); const streak = new T.Mesh(tg, new T.MeshBasicMaterial({ vertexColors: true, transparent: true, side: 2, depthWrite: false, blending: T.AdditiveBlending, fog: false })); streak.frustumCulled = false; scene.add(streak);
function stepTrail(dt) { const a = H.slash > 0 && H.slash < .36 ? hero : foes.find(e => e.st === 'cut' && e.t < .25 && e.p.distanceTo(H.p) < 8)?.a; for (const q of trail) q.t -= dt * 6; while (trail.length && trail[0].t <= 0) trail.shift(); if (a) { a.sw.updateWorldMatrix(true, false); trail.push({ t: 1, a: a.sw.localToWorld(V(0, a.sw.tip * .55, 0)), b: a.sw.localToWorld(V(0, a.sw.tip + .04, 0)) }); if (trail.length > NT) trail.shift() } streak.visible = trail.length > 1; if (streak.visible) { for (let i = 0; i < NT; i++) { const q = trail[min(i, trail.length - 1)], k = max(0, q.t) ** 2 * .1; tp.set([...q.a.toArray(), ...q.b.toArray()], i * 6); tc.set([0, 0, 0, k, k * .95, k * .85], i * 6) } tg.attributes.position.needsUpdate = tg.attributes.color.needsUpdate = true } }
const NP = 240, ps = new Float32Array(NP).fill(1), pp = new Float32Array(NP * 3), pc = new Float32Array(NP * 3), pv = [], pg = new T.BufferGeometry(); pg.setAttribute('position', new T.BufferAttribute(pp, 3)); pg.setAttribute('color', new T.BufferAttribute(pc, 3)); pg.setAttribute('aS', new T.BufferAttribute(ps, 1)); for (let i = 0; i < NP; i++) { pv.push({ x: 0, y: 0, z: 0, l: 0 }); pp[i * 3 + 1] = -50 }
const pts = new T.Points(pg, new T.PointsMaterial({ map: glow, vertexColors: true, size: .045, transparent: true, depthWrite: false, blending: T.AdditiveBlending })); pts.material.onBeforeCompile = q => { q.vertexShader = q.vertexShader.replace('uniform float size;', 'uniform float size; attribute float aS;').replace('gl_PointSize = size;', 'gl_PointSize = size * aS;') }; pts.frustumCulled = false; scene.add(pts); let pi = 0;
// Dust motes: a box of them drifts around the hero and wraps
const ND = touch ? 90 : 150, dp = new Float32Array(ND * 3).map((_, i) => rnd() * (i % 3 === 1 ? 5 : 14)), dg = new T.BufferGeometry(); dg.setAttribute('position', new T.BufferAttribute(dp, 3)); const motes = new T.Points(dg, new T.PointsMaterial({ map: glow, color: 0xffdcae, size: .02, opacity: .5, transparent: true, depthWrite: false, blending: T.AdditiveBlending })); motes.frustumCulled = false; scene.add(motes);
const halo = new T.Sprite(new T.SpriteMaterial({ map: glow, color: 0xe8dcff, blending: T.AdditiveBlending, depthWrite: false, fog: false, opacity: 0 })); scene.add(halo);
const EMBER = [1, .32, .08], BLUE = [.35, .5, 1], VIOLET = [.45, .12, 1], BONE = [.8, .7, .45], DOWN = [.6, .75, .9], GOLD = [1, .7, .15], PINK = [1, .25, .7], DUST = [.1, .085, .065];
const burst = (x, y, z, n, s = 2, c = EMBER) => { while (n--) { const i = pi = (pi + 1) % NP; pp.set([x, y, z], i * 3); const d = c === DUST, q = d ? 1 : 2 + rnd() * 7; pc.set(c.map(v => v * q), i * 3); ps[i] = d ? 9 + rnd() * 9 : .6 + rnd() * .8; pv[i] = d ? { x: (rnd() - .5) * s, y: rnd() * s * .3, z: (rnd() - .5) * s, l: .7 + rnd() * .8, g: -.2, d: 1 } : { x: (rnd() - .5) * s * 1.6, y: rnd() * s * 1.3, z: (rnd() - .5) * s * 1.6, l: .5 + rnd() * .7, g: GR } } };

const LAST = LEVELS.length, REACH = 2.45, HANG = 1.85, r = .3, FULL = 3600, SHAKE = .35, HOLD = .12,
  // True gravity. Launch speeds are set so a leap covers the same ground as the levels were built for
  RUN = 5, LEAP = [5.17, 4.58], HOP = [2.95, 3.69], UP = 4.43, DASH = [3.32, 2.66], AIR = 3.69;
const H = { p: V(3, 4, 5), v: V(0, 0, 0) }, LIVE = new Set(['guard', 'wind', 'cut', 'block', 'stagger', 'open']), FLOAT = 16;
// push: knock-back speed. The skeleton takes no wounds, only distance. open: seconds a plated guard is spent after a cut, his only weak moment
const SKILL = { guard: { hp: 3, block: .38, wind: .52, cool: .7, sp: 2.1, combo: 0, push: 2.6 }, captain: { hp: 4, block: .5, wind: .42, cool: .5, sp: 2.5, combo: .35, push: 2.2 }, skel: { hp: 3, block: .25, wind: .56, cool: .6, sp: 2.2, combo: .15, push: 4.8 }, heavy: { hp: 4, block: 1, wind: .9, cool: .8, sp: 1.7, combo: 0, push: 1.2, dmg: 2, open: 1.1 }, shade: { hp: 3, block: .3, wind: .5, cool: .7, sp: 2.4, combo: .2, push: 2.4 }, king: { hp: 9, block: .4, wind: .42, cool: .5, sp: 2.7, combo: .5, push: 2 } };
let state = 'title', level = 1, after = null, cutT = 0, time = FULL, cy = PI / 2, cp = .28, cd = 4, spent = 0, cpt = [2, 2, PI / 2], save = { time: FULL, max: 3, sword: false }, hold = 0, slow = 0, shake = 0, grabs = 0, pausedAt = 0, hintT = 0, hintKey = '', lamT = 0, uiHp = '', drag = 0, roll180 = 0, dip = 0, kick = 0, fov = 60, lookX = 0, lookY = 0, film = null, tale = {};
const I = { x: 0, y: 0, step: false, crouch: false }, keys = {}, tap = {}, press = k => tap[k] = .16;
const hint = (k, a, b, d = 3.5) => { if (k === hintKey && hintT > 0) return; hintKey = k; hintT = d; $('#hint').textContent = touch && b ? b : a; $('#hint').classList.add('on') };
// Progress: at = level to continue, top = highest reached, runs = clock and lives at each level start
let mem = { at: 1, top: 1, runs: {} }; try { mem = { ...mem, ...JSON.parse(localStorage.pop_save || '{}') } } catch { }
const store = () => { try { localStorage.pop_save = JSON.stringify(mem) } catch { } }, keep = () => { mem.at = level; mem.top = max(mem.top, level); mem.runs[level] = save; store() }, buzz = ms => { if (touch) try { navigator.vibrate?.(ms) } catch { } };

// Swap the level in; save is what Restart returns to
function load(n) {
  if (W) { for (const b of phys.b) if (b.mesh?.userData.shed) b.mesh.removeFromParent(); W.probes.free(); free(W.root); for (const e of foes) { free(e.a.g); free(e.sh) } }
  level = n; L = LEVELS[n - 1]; W = build(scene, L); G = W.gates; const [c, a, b] = L.fog || [0, 8, 34]; scene.fog.color.set(c); scene.background.set(c); scene.fog.near = a; scene.fog.far = b; place(W); moon.visible = !!L.tower; key.intensity = L.side ? 2.7 : 0; fire.uniforms.k.value = L.side ? .4 : 1; $('#view').hidden = !L.side; W.cloths = W.banners.map(b => { const col = new T.Color(L.banner), gold = new T.Color(0xc08a34), c = new Cloth(8, 14, .74, 2.3, { wind: .45, mat: mat(0xffffff, { vertexColors: true, rest: 1, k: K.cloth, side: 2 }), dir: { x: -b.dx, z: -b.dz }, wall: { x: b.x + b.dx * .3, z: b.z + b.dz * .3 }, balls: () => hypot(H.p.x - b.x, H.p.z - b.z) < 2 ? [[V(H.p.x, H.p.y + 1.4, H.p.z), .34], [V(H.p.x, H.p.y + .8, H.p.z), .34]] : [], paint: (u, v) => { const r = hypot((u - .5) * .74, (v - .42) * 2.3); return u < .07 || u > .93 || v < .03 || v > .96 || abs(r - .2) < .035 || r < .07 ? gold : col }, pin: (u, o) => o.set(b.x + b.dz * (u - .5) * .74, b.y - .02, b.z - b.dx * (u - .5) * .74) }); W.root.add(c.mesh); c.at = V(b.x, b.y - 1, b.z); return c });
  foes = L.foes.map(([kind, x, z, yaw, area, gate, low, y], i) => { const a = kind === 'shade' ? new Actor('hero').shade() : kind === 'king' ? new Robed('usurper') : new Actor(kind, i); if (kind === 'shade') a.back.visible = false; scene.add(a.g); return { kind, s: SKILL[kind], a, sh: blob(), home: [at(x), cell(at(x), at(z), y)[0], at(z), yaw], area0: area, area, gate, low, p: V(0, 0, 0) } }); E = foes[0]; for (const l of lights) { l.L = null; l.k = 0 } reset(true);
}
// In-level scene: { d seconds, cam(t) => [eye, look], step(t, dt), cap {time: text}, fade(t), end() }. end() also runs on skip
const roll = f => { film = { t: 0, cap: {}, ...f }; H.v.set(0, 0, 0); $('#hud').hidden = $('#touch').hidden = $('#pause').hidden = true; $('#cut').hidden = false; $('#cut').style.background = ''; $('#cap').textContent = '' };
const wrapUp = () => { const f = film; film = null; f.end(); $('#cut').hidden = true; $('#cut').style.background = ''; $('#hud').hidden = $('#pause').hidden = false; $('#touch').hidden = !touch; I.x = I.y = 0; for (const k in tap) tap[k] = 0; camera.t = null };
function stepFilm(dt) { const f = film; f.t += dt; f.dt = dt; f.step(f.t, dt); let c = ''; for (const k of Object.keys(f.cap).sort((a, b) => a - b)) if (f.t >= k) c = f.cap[k]; if ($('#cap').textContent !== c) $('#cap').textContent = c; $('#cut').style.background = `rgba(0,0,0,${f.fade ? clamp(f.fade(f.t), 0, 1) : 0})`; if (f.t >= f.d) wrapUp() }
const once = s => film.t >= s && film.t - film.dt < s;
const fresh = (n = 1) => { save = n > 1 && mem.runs[n] || { time: FULL, max: 3 + (n - 1 >> 1), sword: n > 1 }; load(n); keep() }, song = () => A.music(W.mirror?.broke ? 'dusk' : L.song), lull = () => foes.some(f => !f.dead && LIVE.has(f.st)) || song();
function reset(all) {
  hero.rise(); strew(); trail.length = 0;  hold = slow = 0; if (film) { film = null; $('#cut').hidden = true } tale = all ? {} : { theft: tale.theft, free: tale.free, faced: tale.faced, whole: tale.whole, met: tale.met, won: tale.won, lit: 99 }; roll180 = kick = dip = 0; halo.material.opacity = 0; for (const b of W.bridge) b.k = 0; mouse.g.visible = !!tale.free; shade.g.scale.x = 1; const m = W.mirror;
  if (all) { time = save.time; cpt = L.start; H.max = save.max; H.sword = save.sword; spent = 0; for (const e of foes) { e.dead = e.down = false; e.area = e.area0 } for (const g of Object.values(G)) { g.up = false; g.o = 0 } for (const i of W.items) i.got = i.k === 'sword' && H.sword; if (m) { m.broke = m.seen = false; m.glass.visible = m.sheen.visible = true } }
  const [x, z, a, y] = cpt; H.p.set(at(x), cell(at(x), at(z), y)[0], at(z)); H.v.set(0, 0, 0);
  Object.assign(H, { st: 'run', t: 0, hp: H.max, yaw: a, armed: false, slash: 0, parry: 0, stun: 0, inv: 0, top: H.p.y, calm: 0, foot: 0, take: 0, feather: 0, flip: false, coy: 0, pose: 'idle' }); cy = a; cp = .28; H.exit = false; camera.t = null;
  if (L.drop && cpt === L.start) { H.p.y += L.drop; H.st = 'air'; H.leap = 0; H.nograb = 9; H.top = H.p.y }
  for (const i of W.items) if (i.k !== 'life' && i.k !== 'sword' && i.k !== 'bad') i.got = false;
  for (const s of W.slabs) { s.t = -1; s.v = 0; s.s.on = true; s.m.visible = true; s.m.position.set(s.x, s.y - .15, s.z); s.m.rotation.set(0, 0, 0) }
  for (const g of Object.values(G)) if (g.timed) g.up = false; if (L.shut && cpt === L.start) { G[L.shut].o = .97; G[L.shut].slam = true; G[L.shut].up = false } if (m) { m.t = 9; m.s.on = !m.broke; for (const { b } of m.bits) b.visible = false } shade.g.visible = false;
  for (const e of foes) { Object.assign(e, { hp: e.s.hp, st: e.dead ? 'dead' : e.kind === 'skel' ? 'heap' : 'idle', t: 0, cool: 1, v: 0, push: 0 }); if (!e.down) { e.p.set(...e.home); e.yaw = e.home[3] } if (!e.dead) { e.a.rise(); e.a.sw.visible = true } e.a.g.visible = !e.dead || !!e.a.rag }
}
function menu(title, msg, go, again) { $('#menu').hidden = false; $('#menu h1').textContent = title; $('#msg').textContent = msg; $('#go').textContent = go; $('#again').hidden = !again; $('#pause').hidden = true; $('#touch').hidden = true; document.exitPointerLock?.(); $('#keys').hidden = !(state === 'title' || state === 'pause'); $('#home').hidden = state === 'title'; shelf() }
// Title: continue, new game, level shelf
const shelf = () => { const on = state === 'title', c = on && mem.at > 1; $('#new').hidden = !c; if (on) $('#go').textContent = c ? 'Continue: level ' + mem.at : 'Start'; $('#shelf').hidden = !on; if (on) for (const b of $('#shelf').children) { const n = +b.textContent; b.disabled = n > mem.top; b.className = n === mem.at ? 'on' : '' } };
const home = () => { state = 'title'; save = { time: FULL, max: 3, sword: false }; load(1); A.music('title'); $('#hud').hidden = true; $('#hint').classList.remove('on'); hintT = 0; menu('3DPoP1', INTRO, 'Start') }, pick = n => { if (state !== 'title') return; full(); n > 1 ? (fresh(n), play()) : (fresh(1), cut('intro', play)) };
// Cutscene, then done(). Preview: #level, #win, #lost. Start at a level: #2 to #12
function cut(name, done) {
  A.wake(); state = 'cut'; after = done; cutT = 0; for (const k of ['#menu', '#hud', '#touch', '#pause']) $(k).hidden = true; $('#cut').hidden = false; $('#cap').textContent = ''; A.music(Cine.THEME[name]); Cine.start(name, { level, left: clock(), sand: name === 'intro' ? 1 : time / FULL });
}
const endCut = () => { const f = after; if (!f) return; after = null; $('#cut').hidden = true; f() }, skip = () => { if (film) { if (state === 'play' && film.t > 1) wrapUp() } else if (state === 'cut' && cutT > .6) endCut() };
const full = () => { if (touch) document.documentElement.requestFullscreen?.({ navigationUI: 'hide' }).then(() => screen.orientation?.lock?.('landscape')).catch(() => { }); else lock() };
const begin = () => { if (state === 'title') { const q = location.hash.slice(1); full(); if (q > 1 && q <= LAST) { fresh(+q); play() } else if (Cine.THEME[q]) cut(q, play); else pick(mem.at) } else play() };
function play() {
  A.wake(); if (state === 'win' || time <= 0) fresh(); else if (state === 'title' || state === 'cut') reset(true); else if (state === 'over') reset();
  state = 'play'; $('#menu').hidden = true; $('#hud').hidden = $('#pause').hidden = !!film; $('#touch').hidden = !touch || !!film; Object.keys(tap).forEach(k => tap[k] = 0); song();
  if (!document.fullscreenElement || !touch) full();
}
const lock = () => { try { $('#c').requestPointerLock()?.catch?.(() => { }) } catch { } };
const pause = () => { if (state === 'play') { state = 'pause'; pausedAt = performance.now(); menu('Paused', clock() + ' left', 'Resume', true) } };
const INTRO = $('#msg').textContent, clock = () => `${time / 60 | 0}:${String(time % 60 | 0).padStart(2, '0')}`;
function die(why) { if (H.st === 'dead') return; H.hp = 0; H.st = 'dead'; H.t = 0; H.why = why; hero.fall(H.blow || V(0, 0, 0), H.v); H.blow = null; if (H.armed) { shed(hero); H.armed = false } sfx('hit'); sfx('die'); A.music('') }
function hurt(n, why, push) { if (H.inv > 0 || H.st === 'dead') return; H.hp -= n; H.inv = .9; H.stun = .35; buzz(60); $('#flash').style.opacity = .75; shake = .25; if (push) { H.v.x = push.x; H.v.z = push.z; H.blow = V(push.x * .5, .8, push.z * .5) } else H.blow = null; burst(H.p.x, H.p.y + 1.1, H.p.z, 8); H.hp <= 0 ? die(why) : sfx('hurt') }

// Loose things: urns stand until shoved, thrown or cut; dropped swords clatter
const shed = a => { a.sw.updateWorldMatrix(true, false); const m = a.sw.clone(), l = a.sw.tip / 2, off = V(0, -l, 0), q = a.sw.getWorldQuaternion(new T.Quaternion()), p = a.sw.localToWorld(V(0, l, 0)); m.visible = true; m.userData.shed = 1; W.root.add(m); phys.add({ mesh: m, half: [.07, l + .1, .02], m: 1.2, off, p, q, v: V(rnd() - .5, 1.2, rnd() - .5).multiplyScalar(1.3), w: V(rnd() - .5, rnd() - .5, rnd() - .5).multiplyScalar(9), e: .35, on: k => k > 1.6 && sfx('clank') }); a.sw.visible = false };
const shatter = b => { if (!b.mesh.visible) return; b.mesh.visible = false; phys.drop(b); phys.chips(b.p.x, b.p.y - .2, b.p.z, touch ? 9 : 18, .2, b.mesh.material.color, 2.2, .2, .28); burst(b.p.x, b.p.y - .2, b.p.z, 6, 1.6, DUST); sfx('bones') };
const smash = (p, yaw) => { for (const b of [...phys.b]) { const dx = b.p.x - p.x, dz = b.p.z - p.z, d = hypot(dx, dz); if (d > 1.7 || abs(b.p.y - p.y - .8) > 1.2 || dx * sin(yaw) + dz * cos(yaw) < d * .3) continue; if (b.urn) shatter(b); else { b.v.add(V(dx, .6, dz).multiplyScalar(1.6 / (d + .3))); b.w.add(V(rnd() - .5, rnd() - .5, rnd() - .5).multiplyScalar(8)); b.z = 0 } } };
const strew = () => { for (const b of phys.b) if (b.mesh?.userData.shed) b.mesh.removeFromParent(); phys.clear(); for (const u of W.urns) { u.m.visible = true; const y = W.ground(u.x, u.y + .2, u.z, .02); if (y < -50) { u.m.visible = false; continue } const b = phys.add({ urn: 1, mesh: u.m, half: [.2, .4, .2], m: 9, off: V(0, -.4, 0), p: V(u.x, y + .4, u.z), e: .15, f: .6, z: 1, on: (k, b) => k > 2.7 && shatter(b) }); phys.draw(b) } };
const dirs = yaw => { const a = sin(yaw), b = cos(yaw), X = [Math.sign(a), 0], Z = [0, Math.sign(b)], o = abs(a) > abs(b) ? [X, Z] : [Z, X]; return min(abs(a), abs(b)) > .4 ? o : [o[0]] };
// Find a grabbable lip ahead: cell edges are the only ledges
function lip(lo, hi, far = .75) {
  for (const [dx, dz] of dirs(H.yaw)) {
    const e = dx ? (dx > 0 ? Math.floor(H.p.x / 2) * 2 + 2 : Math.floor(H.p.x / 2) * 2) : (dz > 0 ? Math.floor(H.p.z / 2) * 2 + 2 : Math.floor(H.p.z / 2) * 2), d = abs(e - (dx ? H.p.x : H.p.z)); if (d > far) continue;
    const px = dx ? e + dx * .35 : H.p.x, pz = dz ? e + dz * .35 : H.p.z, y = W.ground(px, H.p.y + hi, pz, .1); if (y < H.p.y + lo || W.hit(px, y + .02, pz, .25, 1.7)) continue;
    const x = dx ? e - dx * .34 : H.p.x, z = dz ? e - dz * .34 : H.p.z; if (W.hit(x, max(y - HANG, W.ground(x, H.p.y + .1, z, .2)), z, .28, 1.5) || L.side && W.hit(x, y - .5, z, .28, 1)) continue;
    return { x, z, y, dx, dz, px: dx ? e + dx * .4 : H.p.x, pz: dz ? e + dz * .4 : H.p.z };
  }
}
// Stacked halls: a standing jump at an edge, facing out, swings up to the floor overhead
function swing() {
  const dx = Math.sign(sin(H.yaw)), e = Math.floor(H.p.x / 2) * 2 + (dx > 0 ? 2 : 0), x = e + dx * .34, px = e - dx * .4, z = H.p.z, y = W.ground(px, H.p.y + 2.1, z, .1);
  if (abs(sin(H.yaw)) > .7 && abs(e - H.p.x) < 1 && y > H.p.y + 1.25 && !W.hit(px, y + .02, z, .25, 1.7) && !W.hit(x, y - HANG, z, .28, HANG + .4)) return { x, z, y, dx: -dx, dz: 0, px, pz: z };
}
// free: stick released since the grab, so a held key never drops the hero
const hang = l => { H.st = 'hang'; H.t = 0; H.l = l; H.free = false; H.edge = false; H.armed = false; if (grabs++ < 3) hint('hg', 'W: climb. S: drop', 'Stick up: climb. Down: drop', 2); H.p.set(l.x, l.y - HANG, l.z); H.v.set(0, 0, 0); H.yaw = atan2(l.dx, l.dz); H.top = l.y - HANG; sfx('grab') };
const climb = l => { H.l = l; H.st = 'climb'; H.t = 0; H.from = H.p.clone(); H.yaw = atan2(l.dx, l.dz); H.v.set(0, 0, 0); sfx('grab') };
function hangDown(ways = dirs(H.yaw)) {
  for (const [dx, dz] of ways) {
    const e = dx ? (dx > 0 ? Math.floor(H.p.x / 2) * 2 + 2 : Math.floor(H.p.x / 2) * 2) : (dz > 0 ? Math.floor(H.p.z / 2) * 2 + 2 : Math.floor(H.p.z / 2) * 2), c = dx ? H.p.x : H.p.z, near = abs(e - c) < 1.1 ? e : null; if (near === null) continue;
    const x = dx ? e + dx * .34 : H.p.x, z = dz ? e + dz * .34 : H.p.z, y = H.p.y; if (W.ground(x, y + .1, z, .28) > y - 1.7 || W.hit(x, y - HANG, z, .28, 1.7)) continue;
    H.v.set(0, 0, 0); hang({ x, z, y, dx: -dx, dz: -dz, px: dx ? e - dx * .4 : H.p.x, pz: dz ? e - dz * .4 : H.p.z }); H.edge = true; return true;
  }
}
function slide(p, dx, dz, h, safe) {
  const ok = (x, z) => { let y = p.y; if (W.hit(x, y, z, r, h)) { const g = W.ground(x, y + .36, z, r); if (g <= y || W.hit(x, g, z, r, h)) return false; p.y = g } return !(safe && W.ground(x, y + .3, z, .06) < y - .5) };
  if (dx) { if (ok(p.x + dx, p.z)) p.x += dx; else H.v.x = 0 } if (dz) { if (ok(p.x, p.z + dz)) p.z += dz; else H.v.z = 0 }
}
const foeNear = () => !E.dead && LIVE.has(E.st) && abs(E.p.y - H.p.y) < 1 && hypot(E.p.x - H.p.x, E.p.z - H.p.z) < 9;

function stepHero(dt) {
  const p = H.p, v = H.v; H.t += dt; H.inv -= dt; H.slash -= dt; H.parry -= dt; H.stun -= dt; H.take -= dt; const fe = H.feather > 0; if (fe && (H.feather -= dt) <= 0) { sfx('phase'); for (const i of W.items) if (i.k === 'feather') i.got = false } const used = k => tap[k] > 0 && (tap[k] = 0, true);
  if (H.st === 'dead') { const q = hero.rag?.p.pel; if (q) p.set(q.x, q.y - .12, q.z); if (H.t > 2.2) { state = 'over'; menu('You fell', H.why, 'Try again') } return H.pose = 'dead' }
  if (H.st === 'climb') { const k = min(1, H.t / .62), l = H.l, a = min(1, k * 1.6), b = max(0, k * 2 - 1); p.set(H.from.x + (l.px - H.from.x) * b, H.from.y + (l.y - H.from.y) * a, H.from.z + (l.pz - H.from.z) * b); H.pose = 'climb'; if (k === 1) { H.st = 'run'; H.top = p.y } return }
  let mx = hold > 0 ? 0 : H.flip ? -I.x : I.x, mz = hold > 0 ? 0 : I.y; const sv = flat(), duck = I.crouch || sv && I.y < -.5 && abs(I.x) < .5 && H.st === 'run'; if (sv) { // Side view: left, right; up jumps, or walks out through the open door
    const w = I.y > .55, u = w && abs(I.x) < .5, dr = G.door, go = touch ? u : w; if (H.st === 'run' && dr.o > .8 && abs(p.x - dr.x) < 1.1 && abs(p.y - dr.f) < .3) { if (u) H.exit = true; else hint('ex', 'W: leave', 'Stick up: leave', 1) } if (abs(I.x) > .5) H.exit = false; if (go && !vj && !H.exit && H.st === 'run') press('jump'); vj = go; mz = H.exit ? 1 : 0
  } if (sv && H.exit) mx = clamp((G.door.x - p.x) * 2, -1, 1); else if (sv && abs(mx) > .3) mx = Math.sign(mx);
  const mag = min(1, hypot(mx, mz)), f = [sin(cy), cos(cy)], wx = f[0] * mz - f[1] * mx, wz = f[1] * mz + f[0] * mx;
  if (H.st === 'hang') {
    H.pose = 'hang'; const l = H.l; if (abs(I.y) < .3) H.free = true; if (W.ground(l.px, l.y + .1, l.pz, .1) < l.y - .1) { H.st = 'air'; return }
    tap.jump = 0; if (I.y > .5 && H.t > .3 && (H.free || !H.edge)) { if (!W.hit(l.px, l.y + .02, l.pz, .25, 1.7)) climb(l) } else if (I.y < -.5 && H.free) { H.st = 'air'; H.t = 0; H.nograb = .68; H.top = p.y } return;
  }
  const low = duck || W.hit(p.x, p.y + .02, p.z, r - .02, 1.65), h = low ? 1 : 1.7, near = foeNear(), duel = H.armed && near, d = V(E.p.x - p.x, 0, E.p.z - p.z);
  if (H.st === 'run') {
    let sp = low ? 1.6 : I.step ? 1.3 : duel ? 2.5 : RUN; if (H.stun > 0 || H.take > 0) sp = 0; else if (H.slash > 0) sp *= .3;
    const k = 1 - Math.exp(-(H.stun > 0 ? 5 : mag > .1 ? 9.5 : 12) * dt), ox = v.x, oz = v.z; v.x += (wx * sp - v.x) * k; v.z += (wz * sp - v.z) * k; { const a = (v.x - ox) / dt, b = (v.z - oz) / dt, S = sin(H.yaw), C = cos(H.yaw); hero.az = a * S + b * C; hero.ax = a * C - b * S; hero.stride = atan2(v.x * C - v.z * S, v.x * S + v.z * C) }
    if (duel) H.yaw += wrap(atan2(d.x, d.z) - H.yaw) * min(1, dt * 14); else if (mag > .1 && sp) H.yaw += wrap(atan2(wx, wz) - H.yaw) * min(1, dt * 13);
    if (sv && !H.exit) { slide(p, 0, (4 - p.z) * min(1, dt * 8), h); if (duck && !vd && !duel) { vd = true; const s = Math.sign(sin(H.yaw)) || 1; if (hangDown([[s, 0], [-s, 0]])) return } } if (!duck) vd = false;
    if (I.crouch && mag > .1 && W.ground(p.x + wx * .35, p.y + .1, p.z + wz * .35, .06) < p.y - 1.7 && hangDown()) return;
    slide(p, v.x * dt, v.z * dt, h, I.step && !duel); const g = W.ground(p.x, p.y + .36, p.z, r - .06), vh = hypot(v.x, v.z);
    if (g < p.y - .4) { H.st = 'air'; H.t = 0; H.top = p.y; H.leap = 0; H.coy = vh > 3.2 && !duel ? .1 : 0; v.y = 0 } else p.y = g;
    H.foot += vh * dt; if (H.foot > (low ? 1 : 1.45)) { H.foot = 0; if (!I.step && !low) sfx('step') }
    H.pose = H.take > 0 ? 'take' : H.stun > 0 ? 'hurt' : H.slash > .33 ? 'wind' : H.slash > 0 ? 'slash' : H.parry > 0 ? 'parry' : low ? 'crouch' : duel ? 'guard' : 'idle';
    if (H.stun <= 0 && H.take <= 0 && hold <= 0 && H.st === 'run') {
      if (used('jump') && !low) {
        if (duel) { const s = mag > .1 ? 1 : 0, a = s ? atan2(wx, wz) : H.yaw + PI; v.set(sin(a) * DASH[0], DASH[1], cos(a) * DASH[0]) } else if (vh > 3.2) { v.set(sin(H.yaw) * LEAP[0], LEAP[1], cos(H.yaw) * LEAP[0]) } else if (mag > .1) { v.set(sin(H.yaw) * HOP[0], HOP[1], cos(H.yaw) * HOP[0]) } else v.set(0, UP, 0);
        H.leap = duel ? 0 : vh > 3.2 ? 2 : 1; H.st = 'air'; H.t = 0; H.top = p.y; H.nograb = .16; sfx('jump');
      } else if (used('use')) {
        const it = W.items.find(i => ready(i) && hypot(i.x - p.x, i.z - p.z) < 1.35 && abs(i.y - p.y) < .5); if (it) grabItem(it);
      } else if (used('sheath')) { if (H.armed) { H.armed = false; sfx('draw') } } else if (tap.sword > 0 && H.slash < .06) { tap.sword = 0; if (H.sword) { if (!H.armed) { H.armed = true; H.calm = 0; sfx('draw') } else { H.slash = .5; H.struck = false; H.parry = 0 } } else hint('nos', 'No blade yet') } else if (used('parry') && H.armed && H.slash <= 0 && H.parry < -.1) H.parry = .38;
    }
    if (H.slash > 0 && H.slash < .32 && !H.struck) { H.struck = true; sfx('swing'); smash(p, H.yaw); if (near && d.length() < 2.35) strikeFoe(d) }
    H.calm = near ? 0 : H.calm + dt; if (H.armed && H.calm > 5) { H.armed = false; sfx('draw') }
  } else {
    H.nograb -= dt; if (H.coy > 0 && (H.coy -= dt, used('jump'))) { H.coy = 0; H.leap = 2; H.t = 0; H.top = p.y; H.nograb = .16; v.set(sin(H.yaw) * LEAP[0], LEAP[1], cos(H.yaw) * LEAP[0]); sfx('jump') } v.y -= (fe ? 6 : GR) * dt; if (fe) { v.y = max(v.y, -1.7); H.top = p.y; if (rnd() < dt * 26) burst(p.x, p.y + rnd() * 1.6, p.z, 1, .9, DOWN) } const c = 1 - Math.exp(-1.62 * dt); if (mag > .1) { v.x += (wx * AIR - v.x) * c; v.z += (wz * AIR - v.z) * c } slide(p, v.x * dt, v.z * dt, 1.55); let ny = p.y + v.y * dt; H.top = max(H.top, p.y);
    if (v.y > 0) for (const s of W.slabs) if (s.t < 0 && on2(s) && p.y + 2 > s.y - .3 && p.y < s.y) { s.t = 0; sfx('rattle') } if (v.y > 0 && W.hit(p.x, ny, p.z, r - .02, 1.7)) { v.y = 0; ny = p.y } const g = W.ground(p.x, p.y + .05, p.z, r - .06); H.pose = H.leap === 2 && H.t < .75 ? 'leap' : v.y > 0 ? 'up' : 'fall';
    if (ny <= g && v.y <= 0) { const fall = H.top - g; p.y = g; v.y = 0; H.st = 'run'; H.foot = 0; sfx('land'); dip = min(.28, .05 + fall * .05); if (fall > 1) { burst(p.x, g + .08, p.z, 8, 2, DUST); buzz(12) } if (cell(p.x, p.z, p.y)?.[2] && g <= cell(p.x, p.z, p.y)[0] + .01) { die('Mind the spikes.'); shake = .3 } else if (fall > 8) die('Too far to fall.'); else if (fall > 5) hurt(1, 'Too far to fall.'); else if (fall > 2.6) { H.take = .22; shake = .1 } }
    else { p.y = ny; if (H.nograb <= 0 && !I.crouch && !(H.armed && near) && v.y < 2.58) { const l = lip(1.25, v.y > 0 ? 2.1 : REACH - .3, .85) || L.side && mag < .1 && hypot(v.x, v.z) < .6 && swing(); if (l && (mag < .1 || wx * l.dx + wz * l.dz > .1)) hang(l) } }
  }
  if (near) { const L = d.length(); if (L < 1.05 && L > .01) slide(p, -d.x / L * (1.05 - L), -d.z / L * (1.05 - L), h) }
  // Stacked halls: nobody slips past a living guard
  if (L.side) for (const e of foes) { const x = p.x - e.p.x; if (!e.dead && abs(p.y - e.p.y) < 2 && abs(x) < .95) slide(p, Math.sign(x || 1) * (.95 - abs(x)), 0, h) }
}
const on2 = s => abs(H.p.x - s.x) < 1 && abs(H.p.z - s.z) < s.d;
const ready = i => !i.got && (i.k !== 'cure' || H.flip) && (i.k !== 'flip' || !H.flip);
function grabItem(i) {
  i.got = true; H.take = .7; H.v.set(0, 0, 0);
  if (i.k === 'sword') { H.sword = true; H.armed = true; H.calm = 0; sfx('blade'); hint('sw', 'Blade found. LMB: slash, RMB: parry', 'Blade found. Sword + Parry', 5); burst(i.x, i.y + 1.2, i.z, 24) } else if (i.k === 'life') { H.max++; H.hp = H.max; sfx('drink'); setTimeout(() => sfx('life'), 350); hint('l', 'One more life'); burst(i.x, i.y + 1, i.z, 30, 3, GOLD) } else if (i.k === 'feather') { H.feather = FLOAT + .7; sfx('drink'); setTimeout(() => sfx('feather'), 350); hint('fe', 'Light as a feather'); burst(i.x, i.y + 1, i.z, 30, 3, DOWN) } else if (i.k === 'flip' || i.k === 'cure') { H.flip = i.k === 'flip'; sfx('drink'); setTimeout(() => sfx('turn'), 300); for (const o of W.items) if (o.k === (H.flip ? 'cure' : 'flip')) o.got = false; H.flip ? hint('fl', 'The world turns over', '', 4) : hint('cu', 'Upright again'); burst(i.x, i.y + 1, i.z, 40, 3.5, H.flip ? PINK : BLUE) } else { sfx('drink'); if (i.k === 'heal') { H.hp = min(H.max, H.hp + 1); setTimeout(() => sfx('heal'), 350); hint('h', 'Strength returns') } else { setTimeout(() => sfx('bad'), 350); hint('b', 'Bitter!'); H.inv = 0; hurt(1, 'Bitter draught.') } }
}
function strikeFoe(d) {
  const plate = E.kind === 'heavy'; if (plate && (E.st === 'guard' || E.st === 'wind' || E.st === 'block' || E.st === 'cut')) { sfx('clang'); burst(H.p.x + d.x / 2, H.p.y + 1.3, H.p.z + d.z / 2, 14, 3.5); if (E.st === 'guard') { E.st = 'block'; E.t = 0 } return hint('hv', 'Steel skids off. Parry, or slip his blow, then strike!', '', 4) }
  if (E.kind === 'shade' && E.st !== 'block') { E.st = 'stagger'; E.t = 0; E.push = 2; sfx('hit'); sfx('phase'); burst(E.p.x, E.p.y + 1.2, E.p.z, 24, 3.5, VIOLET); H.inv = 0; hurt(1, 'You cut yourself down.'); return hint('se', 'His wounds are yours. R: sheathe your blade', 'His wounds are yours. Hold Sword: sheathe', 5) }
  if (E.st === 'guard' && (E.wary || rnd() < E.s.block)) { E.wary = false; sfx('clash'); burst(H.p.x + d.x / 2, H.p.y + 1.2, H.p.z + d.z / 2, 10, 3); E.st = 'block'; E.t = 0; return }
  const bone = E.kind === 'skel'; if (!bone) E.hp--; E.t = plate ? E.st === 'stagger' ? E.t : 0 : 0; E.st = 'stagger'; E.push = E.s.push; E.wary = E.kind === 'king'; sfx(bone ? 'bones' : 'hit'); burst(E.p.x, E.p.y + 1.3, E.p.z, 16, 3.5, bone ? BONE : EMBER); shake = .12; if (bone && !E.down) hint('sk', 'Steel cannot kill it. Drive it into the pit!', '', 5);
  if (E.hp <= 0) {
    E.dead = true; E.st = 'dead'; sfx('down'); if (E.kind !== 'king') { const l = d.length() || 1; E.a.fall(V(d.x / l * 3.4, 1, d.z / l * 3.4), V(0, 0, 0)); shed(E.a) } if (E.kind === 'king') return finale(E); const left = foes.filter(f => f.gate === E.gate && !f.dead).length;
    if (left && E.gate) hint('w' + left, left + ' left', '', 2); else if (E.gate) { G[E.gate].up = true; setTimeout(() => sfx('gate'), 500); hint('w', E.gate === 'door' ? 'Exit open' : 'Gate open') } lull();
  } else if (E.kind === 'king' && (E.hp === 6 || E.hp === 3)) { E.st = 'blink'; E.t = 0; sfx('phase'); burst(E.p.x, E.p.y + 1, E.p.z, 50, 4, VIOLET); hint('bk', 'Gone. Behind you!', '', 2) }
}
function stepFoe(E, dt) {
  E.t += dt; const p = E.p, S = E.s, [ax, az, bx, bz] = E.area, x0 = ax * 2, x1 = bx * 2 + 2, z0 = az * 2, z1 = bz * 2 + 2, dx = H.p.x - p.x, dz = H.p.z - p.z, D = hypot(dx, dz) || .01, y = E.down ? p.y : E.home[1], inside = H.p.y > y - .5 && H.p.y < y + (L.side ? 2 : 3.5) && H.p.x > x0 - .5 && H.p.x < x1 + .5 && H.p.z > z0 - .5 && H.p.z < z1 + .5;
  // Shared rooms: one blade strikes at a time, the rest hold off and circle
  const mates = E.dead ? [] : foes.filter(f => f !== E && !f.dead && LIVE.has(f.st) && f.p.distanceTo(p) < 9), busy = mates.some(f => f.st === 'wind' || f.st === 'cut');
  // Feet stay in the area; a blow can carry the skeleton out of it
  const go = (s, free) => { const x = p.x + dx / D * s * dt, z = p.z + dz / D * s * dt; E.v = abs(s); E.sd = s < 0 ? PI : 0; if (free) { if (!W.hit(x, p.y + .05, z, .3, 1.6)) { p.x = x; p.z = z } } else step(x - p.x, z - p.z) }, step = (a, b) => { const x = clamp(p.x + a, min(x0 + .6, p.x), max(x1 - .6, p.x)), z = clamp(p.z + b, min(z0 + .6, p.z), max(z1 - .6, p.z)), no = (x, z) => W.pillars.length && W.hit(x, p.y + .4, z, .3, 1.2); if (!no(x, p.z)) p.x = x; if (!no(p.x, z)) p.z = z }; E.v = 0; E.sd = 0; let pose = 'idle';
  if (E.dead) { pose = 'dead'; if (E.a.rag) { const q = E.a.rag.p.pel; p.set(q.x, q.y - .12, q.z) } else E.a.g.visible = false }
  else if (E.st === 'heap') { pose = 'heap'; if (inside && H.st !== 'dead' || E.down) { if (E.t > (E.down ? 2.4 : .5)) { E.st = 'rise'; E.t = 0; sfx('rise'); if (E.down && H.p.y > p.y + 2) hint('ri', 'It mends itself below.') } } else E.t = 0 }
  else if (E.st === 'rise') { if (rnd() < dt * 20) burst(p.x, p.y + .2, p.z, 1, 2, [.1, 1, .6]); if (E.t > 1.1) { E.st = 'idle'; E.t = 0 } }
  else if (E.st === 'drop') { pose = 'fall'; E.vy -= GR * dt; p.x += E.vx * dt; p.z += E.vz * dt; E.vx *= .95; E.vz *= .95; const g = W.ground(p.x, p.y + .1, p.z, .05); if ((p.y += E.vy * dt) <= g) { p.y = g; E.st = 'heap'; E.t = 0; E.down = true; E.area = E.low; sfx('land'); sfx('bones'); burst(p.x, g + .5, p.z, 40, 5, BONE); shake = .25; if (!G[E.gate].up) { G[E.gate].up = true; setTimeout(() => sfx('gate'), 500); hint('w', 'Gate open. Leap across!') } song() } }
  else if (E.st === 'blink') { E.a.g.visible = false; if (E.t > .75) { const a = H.yaw + PI; for (let i = 0; i < 8; i++) { const b = a + (i + 1 >> 1) * (i % 2 ? .8 : -.8), x = H.p.x + sin(b) * 2, z = H.p.z + cos(b) * 2; if (x > x0 + .6 && x < x1 - .6 && z > z0 + .6 && z < z1 - .6 && !W.hit(x, p.y + .4, z, .35, 1.2)) { p.set(x, p.y, z); break } } E.yaw = atan2(H.p.x - p.x, H.p.z - p.z); E.a.g.visible = true; E.st = 'wind'; E.t = -.3; sfx('conjure'); burst(p.x, p.y + 1, p.z, 50, 4, VIOLET) } }
  // The Shadow only fights a drawn blade. Sheathe and touch him to be whole
  else if (E.kind === 'shade' && inside && !H.armed && H.st !== 'dead') { if (E.st !== 'calm') { if (E.st !== 'idle') sfx('draw'); E.st = 'calm'; song() } E.yaw += wrap(atan2(dx, dz) - E.yaw) * min(1, dt * 6); if (D < 5) hint('wk', 'Walk into him.'); if (D < 1 && H.st === 'run') return merge(E) }
  else {
    if (E.st === 'calm') { E.st = 'guard'; E.cool = 1; sfx('draw'); A.music('fight') } if (E.st !== 'idle' && E.st !== 'dead') E.yaw += wrap(atan2(dx, dz) - E.yaw) * min(1, dt * (E.st === 'open' ? 1 : S.open ? 5 : 8)); if (H.st === 'dead' || !inside) { if (E.st !== 'idle') { E.st = 'idle'; H.st === 'dead' ? A.music('') : lull() } }
    else if (E.st === 'idle') { E.st = 'guard'; E.t = 0; E.cool = 1.1; sfx('clash'); A.music(E.kind === 'king' ? 'final' : 'fight'); H.sword ? hint('f', ...{ guard: ['Guard! LMB: slash, RMB: parry', 'Guard! Slash or parry'], captain: ['A captain. Quick, twice. Parry!'], skel: ['Bones that walk.'], heavy: ['Plate armour. Parry, or make him miss.'], shade: ['Your own blade.'], king: ['The Usurper. Parry, then strike!'] }[E.kind]) : hint('n', 'No blade. It lies far west.', '', 5) }
    pose = E.st === 'idle' ? 'idle' : 'guard';
    if (E.st === 'guard') { E.cool -= dt; const far = busy || mates.length && E.cool > 1.1 ? 2.9 : 2; if (D > far) go(S.sp); else if (D < far - .5) go(-1.6); if (D < 4) for (const f of mates) { const a = p.x - f.p.x, b = p.z - f.p.z, m = hypot(a, b) || .1; if (m < 2.6) { const k = Math.sign(a * dz - b * dx) || 1; step(dz / D * k * 1.7 * dt, -dx / D * k * 1.7 * dt); E.v = max(E.v, 1.7); E.sd = 1.57 * k } } if (busy) E.cool = max(E.cool, .12); if (D < 2.3 && E.cool <= 0) { E.st = 'wind'; E.t = 0 } } else if (E.st === 'wind') { pose = 'wind'; if (D > 1.7) go(1.4); if (E.t > S.wind) { E.st = 'cut'; E.t = 0; E.done = false; sfx('swing') } }
    else if (E.st === 'cut') { pose = 'slash'; if (!E.done && E.t > .1) { E.done = true; if (D < 2.35 && abs(H.p.y - p.y) < 1) { if (H.parry > 0 && H.armed) { sfx('clash'); burst((H.p.x + p.x) / 2, p.y + 1.3, (H.p.z + p.z) / 2, 14, 3); E.st = 'stagger'; E.t = -.45; E.push = 1; H.parry = 0; shake = .08; buzz(25) } else hurt(S.dmg || 1, E.kind === 'skel' ? 'Cut down by old bones.' : 'Cut down by a guard.', { x: dx / D * 6, z: dz / D * 6 }) } } if (E.st === 'cut' && E.t > .45) { if (S.open) { E.st = 'open'; E.t = 0 } else if (rnd() < S.combo) { E.st = 'wind'; E.t = .12 } else { E.st = 'guard'; E.cool = S.cool + rnd() } } }
    else if (E.st === 'open') { pose = 'spent'; if (E.t > S.open) { E.st = 'guard'; E.cool = S.cool } }
    else if (E.st === 'block') { pose = 'parry'; if (E.t > .3) { E.st = rnd() < (E.kind === 'captain' ? .7 : .5) ? 'wind' : 'guard'; E.t = 0; E.cool = .5 } } else if (E.st === 'stagger') { pose = 'hurt'; if (E.push > 0) { go(-E.push, E.kind === 'skel'); E.push -= dt * 8; if (E.kind === 'skel' && !E.down && W.ground(p.x, p.y + .1, p.z, .05) < p.y - .5) { E.st = 'drop'; E.vy = 1.5; E.vx = -dx / D * 3; E.vz = -dz / D * 3 } } if (E.t > .45) { E.st = 'guard'; E.cool = .35 + rnd() * .6 } }
  }
  for (const f of mates) { const a = p.x - f.p.x, b = p.z - f.p.z, m = hypot(a, b); if (m < 1 && m > .01) step(a / m * dt * 2, b / m * dt * 2) } if (E.kind === 'king' && !E.dead) p.y = max(0, W.ground(p.x, p.y + .4, p.z, .1));
  const foe = E.a; foe.g.position.copy(p); foe.g.rotation.y = E.yaw; if (E.kind === 'shade') { foe.g.visible = !!tale.faced && (!E.dead || !!foe.rag); foe.sw.visible = E.st !== 'calm' } if (E.kind === 'king') { foe.sw.visible = !!tale.met; if (pose === 'idle') pose = 'proud' } if (foe.core) foe.core.emissiveIntensity = E.dead ? max(0, 1 - E.t) : E.st === 'wind' ? 14 : E.st === 'open' ? 0 : .6; foe.stride = E.sd; if (E.a.g.visible) foe.pose(pose, E.v, dt, E.st === 'cut' ? 26 : E.st === 'rise' ? 3 : 11);
}
// Mirror: the reflection runs with the hero, then splits off when he leaps through
const reflect = m => { shade.g.position.set(2 * m.x - H.p.x, H.p.y, H.p.z); shade.g.rotation.y = -H.yaw; shade.g.scale.x = -1; shade.copy(hero); shade.pose(H.pose, 0, 0); shade.w = hero.w; shade.sw.visible = hero.sw.visible; shade.back.visible = hero.back.visible };
const smoke = () => { const p = shade.g.position; burst(p.x, p.y + 1, p.z, 30, 2.5, VIOLET) };
function stepShade(dt) {
  const m = W.mirror; if (!m) return; const p = H.p, g = shade.g; m.t += dt;
  if (!m.broke) {
    m.s.on = !(H.st === 'air' && H.leap === 2); g.visible = p.x < m.x && m.x - p.x < 14 && abs(p.z - m.z) < 3 && H.st !== 'dead'; reflect(m); m.sheen.material.opacity = .3 + .1 * sin(m.t * 3);
    if (!m.s.on && abs(p.z - m.z) < 1 && p.x > m.x - .5 && p.x < m.x + 1) {
      Object.assign(m, { broke: true, t: 0, cy, vy: H.v.y, fled: false }); m.glass.visible = m.sheen.visible = false; hold = 1.9; slow = 1; shake = .4; H.v.set(4.8, H.v.y, 0); H.yaw = PI / 2; A.music(''); sfx('shadow'); g.position.set(m.x, p.y, p.z); g.scale.x = 1; g.rotation.y = -PI / 2;
      for (const o of m.bits) { o.b.visible = true; o.b.position.set(0, .3 + rnd() * 2.6, rnd() * 1.6 - .8); o.b.rotation.set(rnd() * 6, rnd() * 6, 0); o.v = V(rnd() * 7 - 3, rnd() * 4, rnd() * 3 - 1.5) } burst(m.x, p.y + 1.2, p.z, 60, 6, BLUE); burst(m.x, p.y + 1.2, p.z, 30, 4, VIOLET);
    }
    return;
  }
  if (m.t < 2) for (const o of m.bits) { const q = o.b.position; o.v.y -= GR * dt; q.addScaledVector(o.v, dt); if (q.y < .03) { q.y = .03; o.v.set(0, 0, 0) } else { o.b.rotation.x += dt * 9; o.b.rotation.y += dt * 7 } if (m.t > 1.9) o.b.visible = false }
  if (!m.fled) { m.vy -= GR * dt; g.position.x -= 4.43 * dt; g.position.y = max(m.y, g.position.y + m.vy * dt); g.visible = true; shade.pose(g.position.y > m.y ? 'leap' : 'idle', 5.5, dt); if (rnd() < dt * 40) burst(g.position.x, g.position.y + rnd() * 1.6, g.position.z, 1, .8, VIOLET); if (m.t > 1.5) { m.fled = true; smoke(); g.visible = false } return }
  if (hold <= 0) song();
  // Twin hall: across the chasm it copies every step
  const [a, b, c, d] = L.twin, X = p.x / 2, Z = p.z / 2, on = X > a && X < c + 1 && Z > b && Z < d + 1 && H.st !== 'dead' && !(G.d1.up && G.d2.up); if (on) reflect(m); if (on !== g.visible) { g.visible = on; smoke(); sfx('phase') }
}
// Scenes inside levels: theft (5), ambush (6), mouse (8)
const lerp = (a, b, k) => a + (b - a) * clamp(k, 0, 1), soft = k => (k = clamp(k, 0, 1), k * k * (3 - 2 * k)), ghost = (x, y, z, yaw) => { const g = shade.g; g.position.set(x, y, z); g.rotation.y = yaw; g.visible = true; shade.sw.visible = shade.back.visible = false; smoke() };
function theft() {
  const q = L.theft, i = W.items[q.item], g = shade.g, [ax, az] = q.from.map(at), a = atan2(i.x - ax, i.z - az), D = hypot(i.x - ax, i.z - az) - .75, bx = ax + sin(a) * D, bz = az + cos(a) * D, hand = V(0, 0, 0); H.pose = 'idle'; A.music('');
  roll({ d: 6.4, cap: { 1: 'Your shadow.', 3.4: 'It drinks your life.' },
    cam: t => { const k = soft(t / 3), z = soft((t - 3) / 1.4); return [V(lerp(lerp(i.x + 4.2, i.x + 3, k), i.x + 1.9, z), i.y + lerp(1.9, 1.55, k), lerp(lerp(i.z + 3.6, i.z + 2.6, k), i.z + 1.3, z)), V(lerp(i.x, bx, k), i.y + lerp(.6, 1.15, k) + z * .2, lerp(i.z, bz, k))] },
    step: (t, dt) => {
      if (once(.9)) { ghost(ax, i.y, az, a); sfx('shadow') } if (t < .9) return; const w = (t - 1.2) / 1.5, on = w > 0 && w < 1; g.position.x = lerp(ax, bx, w); g.position.z = lerp(az, bz, w); if (t > 4.9) g.rotation.y += wrap(atan2(H.p.x - bx, H.p.z - bz) - g.rotation.y) * min(1, dt * 7);
      shade.pose(on || t < 1.2 ? 'idle' : t < 3.1 ? 'take' : t < 4.8 ? 'drink' : 'proud', on ? D / 1.5 : 0, dt, 9);
      if (t > 3 && t < 4.7) { g.updateMatrixWorld(true); shade.rf.localToWorld(hand.set(0, -.36, .05)); i.g.position.lerp(hand, min(1, dt * 16)); i.g.position.y -= .1 * min(1, dt * 16); i.g.scale.setScalar(.42); i.g.rotation.x = lerp(0, -.9, (t - 3.4) / .5) } if (once(3.5) || once(4.1)) sfx('drink');
      if (once(4.7)) { i.got = true; sfx('bad'); burst(g.position.x, i.y + 1.6, g.position.z, 40, 3.5, VIOLET) } if (once(5.8)) { smoke(); sfx('phase'); g.visible = false }
    }, end: () => { i.got = true; i.g.position.set(i.x, i.y, i.z); i.g.scale.setScalar(1); i.g.rotation.x = 0; g.visible = false; cy = atan2(i.x - H.p.x, i.z - H.p.z); cp = .28; song() } });
}
function ambush() {
  const [x0, z0, x1, z1] = L.ambush.pit, near = z1 * 2 + 2, far = z0 * 2, g = shade.g, p = H.p, y = G.ward.f, leapt = p.y > y - 1, sx = p.x, sy = p.y, sz = p.z, gx = clamp(p.x, x0 * 2 + 1.2, x1 * 2 + .8), side = gx > x0 + x1 + 1 ? -1 : 1, bx = g.position.x, bz = g.position.z, hit = leapt ? .55 : 0; let vy = leapt ? 2.4 : -5; H.st = 'knock'; H.feather = 0; A.music(''); if (!g.visible) ghost(gx, y, far - 1, 0);
  roll({ d: 3.6, fade: t => (t - 2.7) / .8, cap: leapt ? { .7: 'Pushed by your own shadow.' } : {},
    cam: t => { const k = soft((t - .95) / .7), e = p.y + .9; return [V(lerp(gx + side * 3.1, gx + side * .8, k), lerp(y + 2, y + 3.1, k), lerp(far + 2.6, far - .9, k)), V(lerp(gx, p.x, k), lerp(y + 1.1, e, k), lerp(far + .5, p.z, k))] },
    step: (t, dt) => {
      if (t < hit) { const k = soft(t / hit); p.set(lerp(sx, gx, k), lerp(sy, y + .15, k) + sin(k * PI) * .5, lerp(sz, far + 1, k)); H.yaw = PI; H.pose = 'leap'; g.position.x = lerp(bx, gx, k); g.position.z = lerp(bz, far - .3, k); g.rotation.y = 0; shade.pose(k < .75 ? 'idle' : 'shove', k < .75 ? 5 : 0, dt, 22); return }
      if (leapt && once(hit)) { sfx('shadow'); sfx('hit'); shake = .4; slow = .45; burst(gx, y + 1.2, far + .3, 50, 5, VIOLET) }
      vy -= GR * dt; p.y += vy * dt; p.z = min(near - .5, p.z + (leapt ? 3.4 : 0) * dt); H.pose = t < hit + .4 ? 'hurt' : 'fall'; H.yaw = PI; shade.pose(t < hit + .5 ? 'shove' : 'proud', 0, dt, 12); if (once(hit + .7)) sfx('die');
    }, end: () => { save = { time, max: H.max, sword: H.sword }; load(level + 1); keep(); H.p.y += 7; H.v.y = -7; H.st = 'air'; H.top = H.p.y; H.inv = 2; cp = .5; song() } });
}
function rescue() {
  const [x0, z0, x1, z1] = L.mouse, q = W.plates.find(q => q.mouse), b = G.back, k = G.lock, g = mouse.g, hx = H.p.x, hz = clamp(H.p.z, z0 * 2 + 1.5, z1 * 2 + 1), s = hx > b.x ? -1 : 1, P = [V(b.x, 0, b.z + 3), V(b.x, 0, b.z - .6), V(hx + s * 1, 0, hz + .7), V(hx + s * .9, 0, hz - .5), V(k.x + .2, 0, k.z + 1.6), V(k.x + .2, 0, k.z - 1), V(q.x, 0, q.z)], c = new T.CatmullRomCurve3(P, false, 'centripetal'), u = V(0, 0, 0);
  // Run, stop at the hero's feet, squeak, run on
  const go = t => t < 2.2 ? c.getPoint(soft(t / 2.2) * .5, u) : c.getPoint(.5 + soft((t - 3.5) / 2.3) * .5, u), at0 = P[3]; H.pose = 'idle'; A.music('heir'); $('#hint').classList.remove('on');
  const place = t => { const v = go(t), o = g.position, dx = v.x - o.x, dz = v.z - o.z, m = hypot(dx, dz); o.set(v.x, b.f + (hypot(v.x - q.x, v.z - q.z) < .7 ? .09 : 0), v.z); return [dx, dz, m] }; place(0); g.visible = true; g.rotation.y = PI;
  roll({ d: 8.4, cap: { .6: 'Small feet.', 2.7: 'A friend.', 6.3: 'Exit open' },
    cam: t => { const o = g.position; if (t < 2.2) return [V(lerp(b.x - s * 1.5, hx - s * .6, t / 2.2), .55, lerp(b.z - 3, max(hz - 2, z0 * 2 + .6), t / 2.2)), V(o.x, .25, o.z)]; if (t < 3.6) return [V(at0.x + s * 1.05, .45, at0.z + .75), V(at0.x - s * .2, .33, at0.z)]; if (t < 4.5) return [V(k.x - 1.1, .9, k.z + 3.4), V(o.x, .3, o.z)]; const j = soft((t - 6.6) / 1.5); return [V(lerp(k.x - .5, k.x + 2.2, j), lerp(1.1, .6, j), lerp(k.z - 4.6, k.z - 3.4, j)), V(lerp(o.x - .8, o.x, j), lerp(.5, .28, j), lerp(o.z + .5, o.z, j))] },
    step: (t, dt) => {
      const [dx, dz, m] = place(t), v = m / dt; if (v > .3) g.rotation.y += wrap(atan2(dx, dz) - g.rotation.y) * min(1, dt * 14); else if (t > 2.2 && t < 3.6) g.rotation.y += wrap(atan2(hx - g.position.x, hz - .3 - g.position.z) - g.rotation.y) * min(1, dt * 8); else if (t > 6) g.rotation.y += wrap(.5 - g.rotation.y) * min(1, dt * 6);
      mouse.pose(v > .3 ? 'run' : 'sit', v, dt); H.yaw += wrap(atan2(g.position.x - hx, g.position.z - H.p.z) - H.yaw) * min(1, dt * 5); if (once(.3) || once(1.2) || once(3.7) || once(4.6)) sfx('scurry'); if (once(2.6) || once(6.8)) sfx('squeak'); if (once(6.1)) sfx('door');
    }, end: () => { tale.free = true; g.visible = true; g.position.set(q.x, b.f + .09, q.z); g.rotation.y = .5; k.up = G.door.up = true; cy = PI; cp = .28; hint('d', 'Exit open'); song() } });
}
// Finale scenes (12): face the Shadow, become one, meet the Usurper, his fall
const near2 = (a, b, k) => V(lerp(a.x, b.x, k), lerp(a.y, b.y, k), lerp(a.z, b.z, k));
function confront(e) {
  const p = H.p, q = e.p, g = e.a.g, a = atan2(p.x - q.x, p.z - q.z); H.yaw = a + PI; H.pose = 'idle'; A.music(''); q.set(...e.home); g.position.copy(q); g.rotation.y = a; e.yaw = a; e.a.sw.visible = false;
  roll({ d: 5.4, cap: { 1.2: 'Your shadow.', 3.2: 'It draws. So do you.' }, cam: t => { const k = soft(t / 2.6), s = V(cos(a), 0, -sin(a)); return t < 2.8 ? [near2(p, q, .35 + k * .3).addScaledVector(s, 1.7 - k * .5).setY(q.y + 1.5), V(q.x, q.y + 1.2, q.z)] : [near2(p, q, .5).addScaledVector(s, 4.4 - soft((t - 2.8) / 2.4)).setY(q.y + 1.5), near2(p, q, .5).setY(q.y + 1.05)] },
    step: (t, dt) => { if (once(.6)) { tale.faced = true; g.visible = true; burst(q.x, q.y + 1, q.z, 50, 3, VIOLET); sfx('shadow') } if (once(3.2)) { H.armed = e.a.sw.visible = true; sfx('draw') } H.pose = t > 3.2 ? 'guard' : 'idle'; e.a.pose(t > 3.2 ? 'guard' : 'proud', 0, dt) },
    end: () => { tale.faced = true; H.armed = true; H.calm = 0; cy = a + PI; cp = .28; e.st = 'idle' } });
}
function merge(e) {
  const g = e.a.g, a = H.p.clone(), b = e.p.clone(), m = near2(a, b, .5), [bx, z0] = L.bridge, edge = z0 * 2 + 2, yaw = atan2(b.x - a.x, b.z - a.z), [x0, , x1, z1] = L.shade; let lit = -1; A.music(''); sfx('merge'); tale.lit = 0; $('#hint').classList.remove('on');
  roll({ d: 8.6, cap: { 1.5: 'Whole again.', 4.4: 'A path of light.' }, cam: t => { if (t > 3.8) { const k = soft((t - 3.8) / 4.4); return [V(at(bx) + 2.6 - k * 1.8, m.y + 2.9 - k, edge + 3.4 - k * 1.2), V(at(bx), m.y - .2 * k, edge - 1 - k * 11)] } const w = yaw + 1.5 + t * .3; return [V(clamp(m.x + sin(w) * 3.1, x0 * 2 + .5, x1 * 2 + 1.5), m.y + 1.6, clamp(m.z + cos(w) * 3.1, edge + .4, z1 * 2 + 1.5)), V(m.x, m.y + 1.15, m.z)] },
    step: (t, dt) => {
      const k = min(1, t / 1.3); H.p.set(lerp(a.x, m.x, k), a.y, lerp(a.z, m.z, k)); H.yaw = yaw; g.position.set(lerp(b.x, m.x, k), b.y, lerp(b.z, m.z, k)); g.rotation.y = yaw + PI; e.a.pose(k < 1 ? 'idle' : 'hug', k < 1 ? 1.2 : 0, dt); H.v.set(0, 0, k < 1 ? 1.2 : 0); H.pose = t < 1.3 ? 'idle' : t < 2 ? 'clasp' : t < 3.4 ? 'raise' : 'idle';
      halo.position.set(m.x, m.y + 1.1, m.z); halo.material.opacity = t < 1.1 ? 0 : max(0, 1 - (t - 1.5) / 1.6) * min(1, (t - 1.1) * 4); halo.scale.setScalar(2 + max(0, t - 1.1) * 4);
      if (once(1.35)) { g.visible = false; e.dead = true; shake = .3; burst(m.x, m.y + 1.1, m.z, 70, 6, VIOLET); burst(m.x, m.y + 1.1, m.z, 40, 4, DOWN); buzz(80) } if (t > 4.2) { tale.whole = true; tale.lit = (t - 4.2) / .42; if ((tale.lit | 0) > lit && (lit = tale.lit | 0) < W.bridge.length) sfx('tile') }
    }, end: () => { e.dead = true; e.st = 'dead'; e.t = 9; g.visible = false; halo.material.opacity = 0; tale.whole = true; tale.lit = 99; H.p.copy(m); H.v.set(0, 0, 0); H.top = m.y; H.hp = H.max; cpt = L.whole; cy = PI; cp = .3; hint('br', 'Cross the light.'); song() } });
}
function meet(e) {
  const q = e.p, p = H.p, g = e.a.g; p.z = min(p.z, L.king[3] * 2 - .5); const a = atan2(p.x - q.x, p.z - q.z); g.position.copy(q); g.rotation.y = e.yaw = a; H.yaw = a + PI; H.pose = 'idle'; A.music('omen'); e.a.sw.visible = false;
  roll({ d: 6.6, cap: { .6: '“One hour. And you spend it on me.”', 3.8: '“Come, then.”' }, cam: t => { const s = V(cos(a), 0, -sin(a)), k = soft(t / 3.2), j = soft((t - 3.4) / 3); return t < 3.4 ? [V(q.x + sin(a) * (3.4 - k * 1.6), q.y + 1.1 + k * .4, q.z + cos(a) * (3.4 - k * 1.6)).addScaledVector(s, .9), V(q.x, q.y + 1.55, q.z)] : [V(q.x - sin(a) * 1.9, q.y + 2.1, q.z - cos(a) * 1.9).addScaledVector(s, 1.5 - j * .5), near2(q, p, .6).setY(1)] },
    step: (t, dt) => { if (once(3.5)) { e.a.sw.visible = true; sfx('draw') } if (once(4.6)) { H.armed = true; sfx('draw') } H.pose = t > 4.6 ? 'guard' : 'idle'; e.a.pose(t > 3.5 ? 'guard' : t > 1.4 && t < 3 ? 'point' : 'proud', 0, dt, 7) },
    end: () => { tale.met = true; H.armed = true; H.calm = 0; cy = a + PI; cp = .28; e.st = 'idle' } });
}
function finale(e) {
  const q = e.p.clone(), dx = G.door.x, [x0, z0, x1, z1] = e.area, f = G.door.f, w0 = e.yaw + .7, door = G.door; tale.won = true; slow = .8; A.music(''); H.pose = 'spent';
  roll({ d: 7.4, cap: { 1: 'The Usurper falls.', 4.4: 'The tower is open.' }, cam: t => { if (t > 3.8) { const k = soft((t - 3.8) / 3.2); return [V(dx + 2.9 - k * .6, f + 2, 6.4 - k * 1.3), V(dx, f + 1.5, 1.6)] } const w = w0 + t * .22; return [V(clamp(q.x + sin(w) * 3, x0 * 2 + .5, x1 * 2 + 1.5), q.y + 1.5, clamp(q.z + cos(w) * 3, z0 * 2 + .5, z1 * 2 + 1.5)), V(q.x, q.y + .7, q.z)] },
    step: (t, dt) => { e.a.g.visible = t < 3.8; e.a.pose(t < .35 ? 'hurt' : 'dead', 0, dt, 6); e.a.core.emissiveIntensity = max(0, 1 - t); H.pose = t < 1.2 ? 'spent' : 'proud'; if (once(2.6)) { burst(q.x, q.y + .5, q.z, 60, 4, VIOLET); sfx('phase') } if (once(4)) { door.up = true; sfx('door') } },
    end: () => { e.a.g.visible = false; e.t = 9; door.up = true; H.armed = false; cy = atan2(dx - H.p.x, 2 - H.p.z); cp = .28; hint('d', 'Exit open'); A.music('heir') } });
}
function stepTale(dt) {
  const p = H.p, X = p.x / 2, Z = p.z / 2, z = ([a, b, c, d]) => X > a && X < c + 1 && Z > b && Z < d + 1, run = H.st === 'run', g = shade.g; if (H.st === 'dead') return;
  if (L.theft && !tale.theft && G[L.theft.gate].up && run) { tale.theft = true; return theft() }
  if (L.shade && run) { const e = foes.find(f => f.kind === 'shade'); if (!tale.faced && z(L.shade)) return confront(e) } if (L.king && !tale.met && run && z(L.king)) return meet(foes.find(f => f.kind === 'king'));
  const a = L.ambush; if (a) {
    if (!tale.seen && z(a.see) && run) { tale.seen = true; ghost(at(a.at[0]), G.ward.f, at(a.at[1]), 0); sfx('phase'); A.music('dusk') } if (tale.seen && g.visible) { g.rotation.y = atan2(p.x - g.position.x, p.z - g.position.z); shade.pose('proud', 0, dt) }
    if (H.st === 'air' && z(a.pit) && (p.z < a.pit[3] * 2 + .6 || p.y < G.ward.f - 2.4)) return ambush();
  }
  if (L.mouse) { if (tale.free) mouse.pose('sit', 0, dt); else if (!tale.shut && z(L.mouse) && run) { tale.shut = true; tale.t = 0; G.back.up = false; G.back.slam = true; sfx('gate'); A.music('') } if (tale.shut && !tale.free) { if (tale.t < .7 && tale.t + dt >= .7) { sfx('press'); shake = .2; hint('lk', 'Locked in.') } tale.t += dt; if (tale.t > 6 && run) rescue() } }
}
function stepWorld(dt) {
  hold -= dt;
  const p = H.p, on = (o, y) => abs(p.x - o.x) < 1 && abs(p.z - o.z) < 1 && abs(p.y - y) < .12, grounded = H.st === 'run';
  for (const s of W.slabs) { if (s.t < 0 && grounded && on2(s) && abs(p.y - s.y) < .12) { s.t = 0; sfx('rattle') } if (s.t >= 0) { s.t += dt; if (s.t < SHAKE) s.m.rotation.set((rnd() - .5) * .04, 0, (rnd() - .5) * .04); else { if (s.s.on && s.t > SHAKE + HOLD) { s.s.on = false; sfx('slab') } if (s.m.visible) { s.v += GR * dt; s.m.position.y -= s.v * dt; s.m.rotation.x += sin(s.x) * s.v * .12 * dt; s.m.rotation.z += cos(s.z * 3) * s.v * .12 * dt; const f = cell(s.x, s.z, s.y - .5)[0]; if (s.m.position.y < f + .1) { s.m.visible = false; burst(s.x, f + .3, s.z, 16, 3, DUST); phys.chips(s.x, f + .3, s.z, touch ? 12 : 26, .36, L.side ? 0x7c98c0 : 0xa89880, 3.4, .8); shake = max(shake, .15) } } } } }
  for (const q of W.pulses) { q.ph = (q.ph + dt) % 4.8; const c = q.ph, was = q.s.on; q.s.on = c < 3.4; if (was !== q.s.on && hypot(p.x - q.x, p.z - q.z) < 14) sfx('phase'); q.k += ((q.s.on ? 1 : 0) - q.k) * min(1, dt * 16); q.m.visible = q.k > .03; q.m.scale.setScalar(max(.01, q.k)); q.m.material.emissiveIntensity = c > 2.5 && c < 3.4 ? (c * 8 | 0) % 2 * 2.2 : .7 }
  for (const q of W.ghosts) { const on = !!H.flip !== q.up; if (on !== q.s.on) q.s.on = on; q.k += ((on ? 1 : 0) - q.k) * min(1, dt * 6); q.m.material.opacity = .1 + .85 * q.k; q.m.material.emissiveIntensity = .5 + .2 * sin(time * 3 + q.x + q.z) }
  if (W.bridge.length) { if (tale.lit < 99) tale.lit += film ? 0 : dt * 4; W.bridge.forEach((b, i) => { b.s.on = !!tale.whole && !film; const d = hypot(p.x - b.x, p.z - b.z), to = tale.whole && i <= tale.lit ? film || d < 5 ? 1 : .5 : 0; b.k += (to - b.k) * min(1, dt * 7); b.m.visible = b.k > .02; b.m.scale.setScalar(.6 + .4 * min(1, b.k * 2)); b.m.material.opacity = b.k * .85; b.h.material.opacity = b.k * .4 * (.85 + .15 * sin(time * 5 + i)) }) }
  for (const q of W.plates) { const w = q.twin ? shade.g.position : q.mouse ? mouse.g.position : p, d = grounded && (!q.twin || shade.g.visible && W.mirror.fled) && (!q.mouse || mouse.g.visible) && abs(w.y - q.y) < .12 && (L.side ? abs(w.x - q.x) < .75 : hypot(w.x - q.x, w.z - q.z) < .85), g = G[q.up]; if (d && !q.on) { sfx('plate'); if (g && !g.up) { sfx(q.up === 'door' ? 'door' : 'gate'); if (q.twin) burst(w.x, w.y + .2, w.z, 24, 3, VIOLET) } if (g) g.up = true, g.slam = false; if (q.also) G[q.also].up = true, G[q.also].slam = false; if (q.down) { G[q.down].up = false; if (L.side && G[q.down].o > 0) G[q.down].slam = true, sfx('gate') } if (q.up === 'door') hint('d', 'Exit open') } if (d && q.t) for (const k of [q.up, q.also]) if (k) G[k].t = q.t * 1.15; q.on = d; q.m.position.y += ((d ? q.y - .03 : q.y + .03) - q.m.position.y) * min(1, dt * 18) }
  for (const k in G) { const g = G[k]; if (g.timed && g.up) { g.t -= dt; if (g.t <= 0) g.up = false } const u = abs(p.x - g.x) < max(.6, g.w[0] / 2 + .2) && abs(p.z - g.z) < max(.6, g.w[1] / 2 + .2) && abs(p.y - g.f) < 1.5, o = g.o; g.o = clamp(g.o + (g.up ? 2.2 : u ? 0 : g.slam ? -4 : -.32) * dt, 0, .97); if (!g.up && g.o > 0 && (o * 9 | 0) !== (g.o * 9 | 0)) sfx('clank'); g.g.position.y = g.s.y0 = g.f + g.o * g.h; if (g.low) g.g.scale.y = g.h / 3.2 * (1 - g.o) }
  for (const t of W.traps) { const d = max(abs(p.x - t.x), abs(p.z - t.z)); t.t -= dt; if (t.t <= 0 && d < 2.1 && abs(p.y - t.y) < 2) { t.t = 2.7; t.bit = false } const up = t.t > .9 && t.t < 2.35; if (up && t.e < .1) sfx('spike'); t.e += ((up ? 1 : 0) - t.e) * min(1, dt * (up ? 30 : 7)); t.g.scale.y = max(.02, t.e); if (t.e > .5 && !t.bit && d < 1.05 && p.y < t.y + (L.side ? .35 : .8) && p.y > t.y - .5 && (hypot(H.v.x, H.v.z) > 2 || H.st === 'air' && (!L.side || H.v.y < -2))) { t.bit = true; L.side ? die('Mind the spikes.') : hurt(1, 'Mind the spikes.') } }
  for (const q of W.presses) { q.ph = (q.ph + dt) % 2.3; const c = q.ph, o = q.y; q.y = c < 1.3 ? 3 : c < 1.42 ? 3 - (c - 1.3) / .12 * 2.95 : c < 1.75 ? .05 : min(3, .05 + (c - 1.75) / .5 * 2.95); q.s.y0 = q.y; q.s.y1 = q.y + 2.2; q.m.position.set(q.x + (c > .95 && c < 1.3 ? (rnd() - .5) * .04 : 0), q.y + 1.1, q.z); const d = hypot(p.x - q.x, p.z - q.z); if (o > .05 && q.y === .05 && d < 14) { sfx('press'); if (d < 6) { shake = max(shake, .1); burst(q.x, .2, q.z, 6) } } if (q.y < o && p.y < 1 && abs(p.x - q.x) < 1.15 && abs(p.z - q.z) < 1.15 && q.y < (I.crouch ? 1 : 1.6)) die('Flattened.') }
  for (const i of W.items) { i.g.visible = !(i.got && i.k !== 'sword'); const s = i.g.getObjectByName('spin'); if (s) { s.visible = !i.got; if (!s.userData.still) s.rotation.y += dt * 1.4 } if (ready(i) && grounded && hypot(i.x - p.x, i.z - p.z) < 1.35 && abs(i.y - p.y) < .5) { const w = i.k === 'sword' ? 'take blade' : i.k === 'life' ? 'drink. A new life' : i.k === 'feather' ? 'drink. Fall slow' : i.k === 'flip' ? 'drink? It swirls' : i.k === 'cure' ? 'drink. Antidote' : 'drink?'; hint('i' + i.k, 'E: ' + w, 'Use: ' + w, 1) } }
  const X = p.x / 2 | 0, Z = p.z / 2 | 0, z = (a, b, c, d, y = p.y) => grounded && X >= a && X <= c && Z >= b && Z <= d && abs(p.y - y) < 1;
  const q = { H, G, W, tale, spent, split: W.mirror?.broke, flat: flat(), first: cpt === L.start }; for (const [a, b, c, d, t, u, ok, y] of L.hints) if (z(a, b, c, d, y) && (!ok || ok(q))) hint(t, t, u);
  for (const [a, b, c, d, to, ok, y] of L.cps) if (z(a, b, c, d, y) && (!ok || ok(q))) cpt = to;
  if (z(L.door, 0, L.door, 0) && p.z < 1.7) {
    sfx('win'); if (level >= LAST) mem.at = 1, store(), cut('win', () => { state = 'win'; A.music(''); menu('Reunited', clock() + ' left', 'Play again') });
    else { save = { time, max: H.max, sword: H.sword }; cut('level', play); load(level + 1); keep() }
  }
}
const look3 = V(0, 0, 0);
// Off to the right and a little above, so gates, floors and wall ends show their depth. The floor line holds still through a jump
function sideCam(dt) {
  const p = H.p, first = !camera.t, ax = abs(H.v.x) > 1 && !H.armed ? Math.sign(H.v.x) * 1.6 : 0, d = max(4.2, 4.6 / cam.aspect) / Math.tan(cam.fov * PI / 360); if (first) { vx = p.x; vy = p.y }
  vx += (p.x + ax - vx) * min(1, dt * 2.2); if (H.st !== 'air' || p.y < vy || first) vy += (p.y - vy) * min(1, dt * (H.st === 'air' ? 7 : 3.5)); shake = max(0, shake - dt);
  camera.t = look3.set(vx, vy + 1.5, 5).clone(); cam.position.set(vx + d * .2, vy + 1.5 + d * .13 + (rnd() - .5) * shake * .3, 5 + d * .97); cam.lookAt(camera.t); hero.g.visible = true;
}
function camera(dt) {
  const sv = flat() && !film; if (sv) { cy = PI; cp = .1; lookX = lookY = 0 }
  { const k = min(1, dt * 26), s = H.flip ? -1 : 1; cy = wrap(cy - lookX * k * s); cp = clamp(cp + lookY * k * s, -.45, 1.25); lookX *= 1 - k; lookY *= 1 - k; roll180 += clamp((H.flip ? 1 : 0) - roll180, -dt * 1.1, dt * 1.1); dip = max(0, dip - dt * dip * 9); const f = state !== 'play' || film ? 0 : H.st === 'air' && H.leap === 2 ? 5 : H.st === 'run' && !H.armed ? hypot(H.v.x, H.v.z) * .5 : 0; kick += (f - kick) * min(1, dt * 5); const fv = sv ? 32 : fov + kick; if (abs(cam.fov - fv) > .02) { cam.fov = fv; cam.updateProjectionMatrix() } W.stars?.position.copy(cam.position) }
  if (film) { const [a, b] = film.cam(film.t); shake = max(0, shake - dt); cam.position.copy(a); cam.position.y += (rnd() - .5) * shake * .3; cam.lookAt(b); look3.copy(b); hero.g.visible = true; camera.t = null; return }
  if (sv) return sideCam(dt);
  const m = W.mirror; if (hold > 0 && m?.broke) { cy += wrap((hold > .5 ? m.cy + 2.7 : m.cy) - cy) * min(1, dt * (hold > .5 ? 7 : 9)); drag = 0 }
  if (H.armed && foeNear() && drag <= 0) cy += wrap(atan2(E.p.x - H.p.x, E.p.z - H.p.z) + .35 - cy) * min(1, dt * 3); if (H.st === 'hang' && drag <= 0) cy += wrap(H.yaw + .4 - cy) * min(1, dt * 5); drag -= dt;
  // Touch: the view drifts in behind a running hero, so one thumb is enough
  if (touch && state === 'play' && drag <= 0 && lid === null && H.st === 'run' && !I.step && !(H.armed && foeNear()) && I.y > -.3 && hypot(I.x, I.y) > .5) cy += clamp(wrap(H.yaw - cy), -.8, .8) * min(1, dt * 1.6);
  const t = V(H.p.x, H.p.y + (H.st === 'hang' ? 1.7 : H.st === 'dead' ? .5 : 1.5) - dip, H.p.z), far = cam.aspect < 1 ? 5 : 4.2, D = V(-sin(cy) * cos(cp), sin(cp), -cos(cy) * cos(cp)); let d = .3;
  while (d < far && !W.hit(t.x + D.x * d, t.y + D.y * d - .18, t.z + D.z * d, .2, .36)) d += .1; d = max(.3, d - .1); cd = d < cd ? d : cd + (d - cd) * min(1, dt * 5);
  camera.t = camera.t && camera.t.distanceTo(t) < 4 ? camera.t.lerp(t, min(1, dt * 18)) : t.clone(); cam.position.copy(camera.t).addScaledVector(D, cd); shake = max(0, shake - dt); cam.position.y += (rnd() - .5) * shake * .3; cam.lookAt(camera.t); if (roll180 > 0) cam.rotateZ(soft(roll180) * PI); hero.g.visible = cd > .75; look3.copy(camera.t);
}
function tick(dt) {
  if (slow > 0 && state === 'play') { slow -= dt; dt *= .3 }
  if (state === 'cut') { cutT += dt; if (Cine.step(dt)) return endCut(); const c = Cine.caption(); if ($('#cap').textContent !== c) $('#cap').textContent = c; $('#cut').style.background = `rgba(0,0,0,${Cine.fade()})`; return }
  if (state === 'play') {
    if (film) stepFilm(dt); else { if (!tale.won) time -= dt; spent += dt; for (const k in tap) tap[k] -= dt; stepHero(dt); if (state === 'play') stepTale(dt) } if (state === 'play') { stepWorld(dt); if (time <= 0) { time = 0; H.why = 'The hourglass ran out.'; cut('lost', () => { state = 'over'; A.music(''); menu('Time out', H.why, 'Start over') }) } }
    if (state === 'cut') return; if (!film) for (const e of foes) stepFoe(e, dt); { const n = foeNear(); if (!(n && H.slash > 0)) for (const e of foes) if (!e.dead && (!n || LIVE.has(e.st)) && (E.dead || e.p.distanceTo(H.p) < E.p.distanceTo(H.p) - (n ? .7 : 0))) E = e } hintT -= dt; if (hintT <= 0) $('#hint').classList.remove('on');
  }
  if (state === 'title') { const t = performance.now() / 9000; const [x, z, a, y] = L.title; H.p.set(at(x), y, at(z)); H.yaw = a + .5; cy = a + PI + sin(t) * .7; cp = .1; H.pose = 'idle' }
  if (state !== 'pause') { hero.g.position.copy(H.p); hero.g.rotation.y = H.yaw; if (H.st !== 'run') hero.ax = hero.az = 0; if (H.pose !== 'guard') hero.stride = 0; hero.gaze = foeNear() ? clamp(wrap(atan2(E.p.x - H.p.x, E.p.z - H.p.z) - H.yaw), -.9, .9) : state === 'play' && !film ? clamp(wrap(cy - H.yaw), -1.1, 1.1) * .45 : 0; hero.pose(H.pose, H.st === 'run' && state === 'play' ? hypot(H.v.x, H.v.z) : H.st === 'air' ? 4 : 0, dt, H.pose === 'slash' ? 28 : H.pose === 'parry' ? 24 : 13); hero.sw.visible = !!H.armed; hero.back.visible = !!H.sword && !H.armed; if (state === 'play') stepShade(dt) }
  camera(dt); EYE.copy(cam.position); if (state === 'play' || state === 'over') { if (H.st !== 'dead') phys.shove(H.p, H.v); for (const e of foes) if (!e.dead && e.v > .2) phys.shove(e.p, V(sin(e.yaw) * e.v, 0, cos(e.yaw) * e.v)); phys.step(dt); if (state === 'over') { hero.pose('dead', 0, dt); for (const e of foes) if (e.a.rag) e.a.pose('dead', 0, dt) } } for (const c of W.cloths) if (c.at.distanceTo(cam.position) < 16) c.step(dt); stepTrail(dt);
  if ((lamT -= dt) < 0) { lamT = .25; for (const l of W.lamps) l.b.visible = l.p.distanceTo(cam.position) > .5; W.lamps.sort((a, b) => a.p.distanceToSquared(H.p) - b.p.distanceToSquared(H.p)) }
  const n = performance.now() / 1000; U.uT.value = n % 3600; for (const l of W.lamps) { const q = n + l.i * 7.3, f = l.f = clamp(.9 + .09 * sin(q * 9.1) * sin(q * 5.3) + .06 * sin(q * 23.7) * sin(q * 3.1) - max(0, sin(q * .83) * sin(q * 1.37) - .82) * 2.4, .4, 1.1); l.s.material.opacity = .2 * f; l.b.scale.set(.4 + .06 * f, .5 + .24 * f, 1) }
  // Nearest two torches own the shadow lights, the next two the plain ones; each fades out before it moves on
  const close = W.lamps.slice(0, 4), first = close.slice(0, CAST); lights.forEach((l, i) => { const set = i < CAST ? first : close.slice(CAST), c = l.L; if (!set.includes(c)) { if ((l.k = c ? max(0, l.k - dt * 3.5) : 0) === 0) l.L = set.find(q => !lights.some(o => o.L === q)) } else l.k = min(1, l.k + dt * 3.5); const q = l.L; if (!q) return l.intensity = 0; l.position.copy(q.p); l.intensity = l.k * clamp((19 - q.p.distanceTo(H.p)) / 8, 0, 1) * 19 * q.f; l.color.setRGB(1, .66 + .05 * q.f, .4 + .07 * q.f) }); if (moon.visible) { moon.target.position.set(Math.round(H.p.x), H.p.y, Math.round(H.p.z)); moon.position.copy(moon.target.position).add(V(20, 44, -34).multiplyScalar(.62)) } own.position.set(H.p.x - sin(cy) * 1.9, H.p.y + 2.5, H.p.z - cos(cy) * 1.9);
  for (const [s, q] of [[sh, H.p], ...foes.map(e => [e.sh, e.p])]) { let g = W.ground(q.x, q.y + .1, q.z, .1); for (const t of W.plates) if (abs(t.y - g) < .05 && abs(q.x - t.x) < 1.15 && abs(q.z - t.z) < 1.15) g = max(g, t.m.position.y + .06); s.position.set(q.x, g + .02, q.z); s.material.opacity = clamp(.42 - (q.y - g) * .15, 0, .42) } for (const e of foes) e.sh.visible = e.a.g.visible && !e.a.rag; sh.visible = !hero.rag;
  if (rnd() < dt * 9) { const i = pi = (pi + 1) % NP; ps[i] = .5; pp.set([H.p.x + rnd() * 10 - 5, H.p.y + rnd() * 2, H.p.z + rnd() * 10 - 5], i * 3); pc.set(EMBER, i * 3); pv[i] = { x: rnd() * .3 - .15, y: .3, z: rnd() * .3 - .15, l: 4, g: 0 } }
  for (let i = 0; i < NP; i++) { const q = pv[i]; if ((q.l -= dt) <= 0) { pp[i * 3 + 1] = -50; continue } q.y -= (q.g || 0) * dt; pp[i * 3] += q.x * dt; pp[i * 3 + 1] += q.y * dt; pp[i * 3 + 2] += q.z * dt; if (q.d) { q.x *= .96; q.z *= .96; for (let c = 0; c < 3; c++) pc[i * 3 + c] *= .965 } else if (q.g > 1) { for (let c = 0; c < 3; c++) pc[i * 3 + c] *= .97; if (q.y < 0) { const g = W.ground(pp[i * 3], pp[i * 3 + 1] + .2, pp[i * 3 + 2], .01) + .015; if (pp[i * 3 + 1] < g) { pp[i * 3 + 1] = g; q.y *= -.42; q.x *= .6; q.z *= .6 } } } } for (let i = 0; i < ND; i++) { const j = i * 3, w = i * 1.7; dp[j] += sin(n * .4 + w) * .12 * dt; dp[j + 1] += (.03 + sin(n * .6 + w) * .06) * dt; dp[j + 2] += cos(n * .33 + w) * .12 * dt; for (const [a, c, s] of [[0, H.p.x - 7, 14], [1, H.p.y - .5, 5], [2, H.p.z - 7, 14]]) dp[j + a] = c + (((dp[j + a] - c) % s) + s) % s } dg.attributes.position.needsUpdate = true; pg.attributes.position.needsUpdate = pg.attributes.color.needsUpdate = pg.attributes.aS.needsUpdate = true;
  const bf = $('#buff'); bf.hidden = !(H.feather > 0); bf.style.transform = `scaleX(${clamp(H.feather / FLOAT, 0, 1)})`; const f = $('#flash').style; if (+f.opacity > 0) f.opacity = max(0, f.opacity - dt * 2); const u = [H.hp, H.max, E.hp, E.kind, foeNear() && state === 'play', time | 0].join(); if (u !== uiHp) { uiHp = u; const b = (n, m) => Array.from({ length: m }, (_, i) => `<i class="${i < n ? '' : 'x'}"></i>`).join(''); $('#hp').innerHTML = b(H.hp, H.max); $('#ehp').className = E.kind; $('#ehp').innerHTML = foeNear() ? b(E.hp, E.s.hp) : ''; $('#time').textContent = clock() }
}
// Input
const KEY = { Space: 'jump', KeyE: 'use', KeyR: 'sheath' }, axes = () => { if (touch && !Object.values(keys).some(Boolean)) return; const k = (a, b) => (keys[a] || keys[b]) ? 1 : 0; let x = k('KeyD', 'ArrowRight') - k('KeyA', 'ArrowLeft'), y = k('KeyW', 'ArrowUp') - k('KeyS', 'ArrowDown'), m = hypot(x, y) || 1; I.x = x / m; I.y = y / m; I.step = !!(keys.ShiftLeft || keys.ShiftRight); I.crouch = !!keys.KeyC };
addEventListener('keydown', e => { if (e.ctrlKey || e.metaKey || e.altKey) return; if (state === 'cut' || film && state === 'play') { if (/Space|Enter|Escape/.test(e.code)) { e.preventDefault(); if (!e.repeat) skip() } else if (e.code === 'KeyM' && !e.repeat) mute(); return } if (/Space|Arrow/.test(e.code) && e.target.tagName !== 'BUTTON') e.preventDefault(); if (e.repeat) return; keys[e.code] = true; if (state === 'play' && KEY[e.code]) press(KEY[e.code]); if (e.code === 'KeyV') view(); if (e.code === 'KeyM') mute(); if (e.code === 'Escape') { if (state === 'play') pause(); else if (state === 'pause' && performance.now() - pausedAt > 250) play() } if (e.code === 'Enter' && state !== 'play' && state !== 'pause' && e.target.tagName !== 'BUTTON') begin(); axes() });
addEventListener('keyup', e => { keys[e.code] = false; axes(); if (!Object.values(keys).some(Boolean)) I.x = I.y = 0 });
const calm = () => { for (const k in keys) keys[k] = false; I.x = I.y = 0; I.step = I.crouch = false }; addEventListener('blur', calm);
document.addEventListener('visibilitychange', () => { A.hush(document.hidden); if (document.hidden) { calm(); pause() } });
let locked = false; document.addEventListener('pointerlockchange', () => { const l = !!document.pointerLockElement; if (locked && !l) state === 'cut' ? skip() : pause(); locked = l });
const look = (x, y, s) => { lookX += x * s; lookY += y * s; drag = 1.2 };
addEventListener('mousemove', e => { if (state === 'play' && !touch) look(clamp(e.movementX, -150, 150), clamp(e.movementY, -150, 150), .0026) });
$('#c').addEventListener('mousedown', e => { if ((state === 'cut' || film && state === 'play') && !touch) return skip(); if (state !== 'play' || touch) return; if (!locked) lock(); if (e.button === 0 || e.button === 2) press(e.button === 2 ? 'parry' : 'sword') });
const st = $('#stick'), nub = $('#stick i'); let sid = null, lid = null, sx, sy, lx, ly;
// Floating stick: follows a thumb that slides past the rim, eases in past the dead zone
const stickTo = (x, y) => { let dx = x - sx, dy = y - sy, m = hypot(dx, dy) || 1; if (m > 72) { const k = 1 - 72 / m; sx += dx * k; sy += dy * k; dx = x - sx; dy = y - sy; m = 72; st.style.left = sx - 60 + 'px'; st.style.top = sy - 60 + 'px' } const k = m > 48 ? 48 / m : 1, a = clamp((min(m, 48) / 48 - .16) / .7, 0, 1); nub.style.transform = `translate(${dx * k}px,${dy * k}px)`; I.x = dx / m * a; I.y = -dy / m * a };
$('#c').addEventListener('pointerdown', e => { if (e.pointerType === 'mouse' || state !== 'play') return; e.target.setPointerCapture(e.pointerId); if (e.clientX < innerWidth * .45 && sid === null) { sid = e.pointerId; sx = clamp(e.clientX, 62, innerWidth); sy = clamp(e.clientY, 62, innerHeight - 62); st.style.cssText = `left:${sx - 60}px;top:${sy - 60}px;bottom:auto`; stickTo(e.clientX, e.clientY) } else if (lid === null) { lid = e.pointerId; lx = e.clientX; ly = e.clientY } });
$('#c').addEventListener('pointermove', e => { if (e.pointerId === sid) stickTo(e.clientX, e.clientY); else if (e.pointerId === lid) { look(e.clientX - lx, e.clientY - ly, .0062); lx = e.clientX; ly = e.clientY } });
const up = e => { if (e.pointerId === sid) { sid = null; I.x = I.y = 0; nub.style.transform = ''; st.style.cssText = '' } if (e.pointerId === lid) lid = null }; for (const n of ['pointerup', 'pointercancel']) $('#c').addEventListener(n, up);
for (const b of document.querySelectorAll('[data-b]')) {
  const k = b.dataset.b; let t = 0, hold;
  b.addEventListener('pointerdown', e => { e.preventDefault(); b.setPointerCapture(e.pointerId); b.classList.add('on'); buzz(8); t = performance.now(); if (k === 'use') I.step = true; else if (k === 'crouch') I.crouch = true; else press(k); if (k === 'sword') hold = setTimeout(() => H.armed && press('sheath'), 600) });
  for (const n of ['pointerup', 'pointercancel']) b.addEventListener(n, () => { b.classList.remove('on'); clearTimeout(hold); if (k === 'use') { I.step = false; if (n === 'pointerup' && performance.now() - t < 260) press('use') } if (k === 'crouch') I.crouch = false });
}
for (const n of ['contextmenu', 'gesturestart', 'selectstart', 'dblclick']) document.addEventListener(n, e => e.preventDefault()); document.addEventListener('touchmove', e => e.preventDefault(), { passive: false });
const mute = () => { A.wake(); $('#mute').classList.toggle('off', A.toggleMute()) }; $('#mute').classList.toggle('off', A.isMuted()); $('#mute').onclick = e => { mute(); e.currentTarget.blur() }; $('#pause').onclick = pause; $('#view').onclick = e => { view(); e.currentTarget.blur() }; $('#go').onclick = begin; $('#new').onclick = () => pick(1); $('#home').onclick = home; $('#shelf').innerHTML = LEVELS.map((_, i) => `<button>${i + 1}</button>`).join(''); $('#shelf').onclick = e => { if (e.target.tagName === 'BUTTON') pick(+e.target.textContent) }; $('#skip').onclick = skip; $('#again').onclick = () => { state = 'title'; play() }; shelf();
$('#keys').innerHTML = (touch ? [['Left', 'Run'], ['Right', 'Look'], ['Jump', 'Jump, grab. Hanging: stick up climbs, down drops'], ['Use', 'Take, drink. Hold: step'], ['Sword', 'Draw, slash. Hold: sheathe'], ['Duck', 'Crouch. At an edge: hang']] : [['WASD', 'Run'], ['Mouse', 'Look'], ['Space', 'Jump, grab ledge'], ['W / S', 'Hanging: climb / drop'], ['E', 'Take, drink'], ['Shift', 'Careful step'], ['C', 'Crouch. At an edge: hang'], ['LMB', 'Draw, slash'], ['RMB', 'Parry'], ['R', 'Sheathe'], ['Esc', 'Pause'], ['V', 'Level 1: side / shoulder view'], ['M', 'Mute']]).map(([a, b]) => `<dt>${a}</dt><dd>${b}</dd>`).join('');
const size = () => { const w = innerWidth, h = innerHeight; const pr = min(devicePixelRatio, touch ? 1.5 : 2); R.setPixelRatio(pr); R.setSize(w, h, false); post.size(w, h, pr); cam.aspect = w / h; cam.fov = fov = w < h ? 74 : 60; cam.updateProjectionMatrix(); Cine.size(w / h) }; addEventListener('resize', size); size();
load(1); A.music('title'); setTimeout(() => state === 'title' && Cine.warm(), 1500); addEventListener('pointerdown', () => A.wake(), { once: true }); let last = performance.now(), acc = 0;
let ev = 1, nf = 0; const frame = () => { nf++; lights.forEach((l, i) => { if (l.castShadow) l.shadow.needsUpdate = touch ? nf % 3 === 0 : (nf + i) % 2 === 0 }); moon.shadow.needsUpdate = nf % 2 === 1; if (state === 'cut') { U.pK.value = 0; post.draw(Cine.scene, Cine.cam, { lights: Cine.lights(), haze: .0007, dof: Cine.focus() < 14 ? .5 : 0, foc: Cine.focus(), expo: 1.15 }) } else { U.pK.value = 1; let l = 0; for (const q of lights) l += q.intensity / (q.position.distanceToSquared(cam.position) + 3); ev += (clamp(1.45 / (1 + .13 * l), .6, 1.4) - ev) * .04; post.draw(scene, cam, { lights, dof: film ? .5 : 0, foc: cam.position.distanceTo(look3), haze: flat() ? .0012 : .002, expo: flat() ? 1.15 : ev }) } };
R.setAnimationLoop(n => { const ms = n - last; acc += min(.1, ms / 1000); last = n; while (acc >= 1 / 60) { tick(1 / 60); acc -= 1 / 60 } post.tune(ms); frame() });
