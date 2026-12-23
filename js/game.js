import * as T from 'three';
import { build, at, cell, glow } from './world.js';
import { Actor } from './actor.js';
import * as A from './audio.js';
import * as Cine from './cine.js';
const $ = s => document.querySelector(s), { sin, cos, abs, min, max, hypot, atan2, PI, random: rnd } = Math, sfx = A.sfx;
const clamp = (v, a, b) => max(a, min(b, v)), wrap = a => atan2(sin(a), cos(a)), V = (x, y, z) => new T.Vector3(x, y, z);
const touch = matchMedia('(pointer:coarse)').matches || 'ontouchstart' in window;
const R = new T.WebGLRenderer({ canvas: $('#c'), antialias: !touch, powerPreference: 'high-performance' }), scene = new T.Scene(), cam = new T.PerspectiveCamera(62, 1, .05, 70);
R.toneMapping = T.ACESFilmicToneMapping; R.toneMappingExposure = 1.35; scene.background = new T.Color(0); scene.fog = new T.Fog(0, 8, 34);
scene.add(new T.HemisphereLight(0xb8c9e2, 0x2a3850, 1.7));
const lights = [0, 1, 2, 3].map(() => { const l = new T.PointLight(0xffdcb8, 0, 9, 1.6); scene.add(l); return l }), own = new T.PointLight(0xe4ecff, 2.6, 7, 1.6); scene.add(own);
const W = build(scene), G = W.gates, hero = new Actor('hero'), foe = new Actor('guard'); scene.add(hero.g, foe.g);
const blob = () => { const m = new T.Mesh(new T.PlaneGeometry(1.1, 1.1), new T.MeshBasicMaterial({ map: glow, color: 0, transparent: true, opacity: .6, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4 })); m.rotation.x = -PI / 2; scene.add(m); return m }, sh = blob(), fsh = blob();
const arc = new T.Mesh(new T.RingGeometry(.75, 1.25, 24, 1, -.2, 2.2), new T.MeshBasicMaterial({ color: 0xffd9a0, transparent: true, opacity: 0, side: 2, depthWrite: false, blending: T.AdditiveBlending })); scene.add(arc);
const NP = 90, pp = new Float32Array(NP * 3), pv = [], pg = new T.BufferGeometry(); pg.setAttribute('position', new T.BufferAttribute(pp, 3)); for (let i = 0; i < NP; i++) { pv.push({ x: 0, y: 0, z: 0, l: 0 }); pp[i * 3 + 1] = -50 }
const pts = new T.Points(pg, new T.PointsMaterial({ map: glow, color: 0xff9a50, size: .13, transparent: true, depthWrite: false, blending: T.AdditiveBlending })); pts.frustumCulled = false; scene.add(pts); let pi = 0;
const burst = (x, y, z, n, s = 2) => { while (n--) { const i = pi = (pi + 1) % NP; pp.set([x, y, z], i * 3); pv[i] = { x: (rnd() - .5) * s, y: rnd() * s, z: (rnd() - .5) * s, l: .5 + rnd() * .5, g: 5 } } };

const LAST = 2, REACH = 2.45, HANG = 1.85, r = .3, FULL = 3600, SHAKE = .35, HOLD = .12;
const H = { p: V(3, 4, 5), v: V(0, 0, 0) }, E = { p: V(at(20), 4, at(4)) };
let state = 'title', level = 1, after = null, cutT = 0, time = FULL, cy = PI / 2, cp = .28, cd = 4, spent = 0, cpt = [2, 2, PI / 2], shake = 0, grabs = 0, pausedAt = 0, hintT = 0, hintKey = '', lamT = 0, uiHp = '', drag = 0;
const I = { x: 0, y: 0, step: false, crouch: false }, keys = {}, tap = {}, press = k => tap[k] = .16;
const hint = (k, a, b, d = 3.5) => { if (k === hintKey && hintT > 0) return; hintKey = k; hintT = d; $('#hint').textContent = touch && b ? b : a; $('#hint').classList.add('on') };

function reset(full) {
  if (full) { time = FULL; cpt = [2, 2, PI / 2]; H.sword = false; E.dead = false; for (const k in G) G[k].up = false; for (const i of W.items) i.got = false; for (const g of Object.values(G)) g.o = 0 }
  const [x, z, a] = cpt; H.p.set(at(x), cell(at(x), at(z))[0], at(z)); H.v.set(0, 0, 0);
  Object.assign(H, { st: 'run', t: 0, hp: 3, yaw: a, armed: false, slash: 0, parry: 0, stun: 0, inv: 0, top: H.p.y, calm: 0, foot: 0, take: 0, pose: 'idle' }); cy = a; cp = .28;
  for (const i of W.items) if (i.k === 'heal') i.got = false;
  for (const s of W.slabs) { s.t = -1; s.v = 0; s.s.on = true; s.m.visible = true; s.m.position.set(s.x, s.y - .15, s.z); s.m.rotation.set(0, 0, 0) }
  G.run.up = false; Object.assign(E, { hp: 3, st: 'idle', t: 0, yaw: PI, cool: 1, v: 0 }); E.p.set(at(20), 4, at(4)); foe.g.visible = !E.dead;
}
function menu(title, msg, go, again) { $('#menu').hidden = false; $('#menu h1').textContent = title; $('#msg').textContent = msg; $('#go').textContent = go; $('#again').hidden = !again; $('#pause').hidden = true; $('#touch').hidden = true; document.exitPointerLock?.(); $('#keys').hidden = !(state === 'title' || state === 'pause') }
// Cutscene, then done(). Preview: #level, #win, #lost
function cut(name, done) {
  A.wake(); state = 'cut'; after = done; cutT = 0; for (const k of ['#menu', '#hud', '#touch', '#pause']) $(k).hidden = true; $('#cut').hidden = false; $('#cap').textContent = ''; A.music(Cine.THEME[name]); Cine.start(name, { level, left: clock(), sand: name === 'intro' ? 1 : time / FULL });
}
const endCut = () => { const f = after; if (!f) return; after = null; $('#cut').hidden = true; f() }, skip = () => { if (state === 'cut' && cutT > .6) endCut() };
const full = () => { if (touch) document.documentElement.requestFullscreen?.({ navigationUI: 'hide' }).then(() => screen.orientation?.lock?.('landscape')).catch(() => { }); else lock() };
const begin = () => { if (state === 'title') { const q = location.hash.slice(1); full(); cut(Cine.THEME[q] ? q : 'intro', play) } else play() };
function play() {
  A.wake(); if (state !== 'pause') { if (state === 'title' || state === 'cut' || state === 'win' || time <= 0) reset(true); else reset() }
  state = 'play'; $('#menu').hidden = true; $('#hud').hidden = $('#pause').hidden = false; $('#touch').hidden = !touch; Object.keys(tap).forEach(k => tap[k] = 0); A.music('play');
  if (!document.fullscreenElement || !touch) full();
}
const lock = () => { try { $('#c').requestPointerLock()?.catch?.(() => { }) } catch { } };
const pause = () => { if (state === 'play') { state = 'pause'; pausedAt = performance.now(); menu('Paused', clock() + ' left', 'Resume', true) } };
const clock = () => `${time / 60 | 0}:${String(time % 60 | 0).padStart(2, '0')}`;
function die(why) { if (H.st === 'dead') return; H.hp = 0; H.st = 'dead'; H.t = 0; H.why = why; sfx('hit'); sfx('die'); A.music('') }
function hurt(n, why, push) { if (H.inv > 0 || H.st === 'dead') return; H.hp -= n; H.inv = .9; H.stun = .35; $('#flash').style.opacity = .75; shake = .25; if (push) { H.v.x = push.x; H.v.z = push.z } burst(H.p.x, H.p.y + 1.1, H.p.z, 8); H.hp <= 0 ? die(why) : sfx('hurt') }

const dirs = yaw => { const a = sin(yaw), b = cos(yaw), X = [Math.sign(a), 0], Z = [0, Math.sign(b)], o = abs(a) > abs(b) ? [X, Z] : [Z, X]; return min(abs(a), abs(b)) > .4 ? o : [o[0]] };
// Find a grabbable lip ahead: cell edges are the only ledges
function lip(lo, hi, far = .75) {
  for (const [dx, dz] of dirs(H.yaw)) {
    const e = dx ? (dx > 0 ? Math.floor(H.p.x / 2) * 2 + 2 : Math.floor(H.p.x / 2) * 2) : (dz > 0 ? Math.floor(H.p.z / 2) * 2 + 2 : Math.floor(H.p.z / 2) * 2), d = abs(e - (dx ? H.p.x : H.p.z)); if (d > far) continue;
    const px = dx ? e + dx * .35 : H.p.x, pz = dz ? e + dz * .35 : H.p.z, y = W.ground(px, H.p.y + hi, pz, .1); if (y < H.p.y + lo || W.hit(px, y + .02, pz, .25, 1.7)) continue;
    const x = dx ? e - dx * .34 : H.p.x, z = dz ? e - dz * .34 : H.p.z; if (W.hit(x, max(y - HANG, W.ground(x, H.p.y + .1, z, .2)), z, .28, 1.5)) continue;
    return { x, z, y, dx, dz, px: dx ? e + dx * .4 : H.p.x, pz: dz ? e + dz * .4 : H.p.z };
  }
}
// free: stick released since the grab, so a held key never drops the hero
const hang = l => { H.st = 'hang'; H.t = 0; H.l = l; H.free = false; H.edge = false; H.armed = false; if (grabs++ < 3) hint('hg', 'W: climb. S: drop', 'Stick up: climb. Down: drop', 2); H.p.set(l.x, l.y - HANG, l.z); H.v.set(0, 0, 0); H.yaw = atan2(l.dx, l.dz); H.top = l.y - HANG; sfx('grab') };
const climb = l => { H.l = l; H.st = 'climb'; H.t = 0; H.from = H.p.clone(); H.yaw = atan2(l.dx, l.dz); H.v.set(0, 0, 0); sfx('grab') };
function hangDown() {
  for (const [dx, dz] of dirs(H.yaw)) {
    const e = dx ? (dx > 0 ? Math.floor(H.p.x / 2) * 2 + 2 : Math.floor(H.p.x / 2) * 2) : (dz > 0 ? Math.floor(H.p.z / 2) * 2 + 2 : Math.floor(H.p.z / 2) * 2), c = dx ? H.p.x : H.p.z, near = abs(e - c) < 1.1 ? e : null; if (near === null) continue;
    const x = dx ? e + dx * .34 : H.p.x, z = dz ? e + dz * .34 : H.p.z, y = H.p.y; if (W.ground(x, y + .1, z, .28) > y - 1.7 || W.hit(x, y - HANG, z, .28, 1.7)) continue;
    H.v.set(0, 0, 0); hang({ x, z, y, dx: -dx, dz: -dz, px: dx ? e - dx * .4 : H.p.x, pz: dz ? e - dz * .4 : H.p.z }); H.edge = true; return true;
  }
}
function slide(p, dx, dz, h, safe) {
  const ok = (x, z) => { let y = p.y; if (W.hit(x, y, z, r, h)) { const g = W.ground(x, y + .36, z, r); if (g <= y || W.hit(x, g, z, r, h)) return false; p.y = g } return !(safe && W.ground(x, y + .3, z, .06) < y - .5) };
  if (dx) { if (ok(p.x + dx, p.z)) p.x += dx; else H.v.x = 0 } if (dz) { if (ok(p.x, p.z + dz)) p.z += dz; else H.v.z = 0 }
}
const foeNear = () => !E.dead && E.st !== 'idle' && abs(E.p.y - H.p.y) < 1 && hypot(E.p.x - H.p.x, E.p.z - H.p.z) < 9;

function stepHero(dt) {
  const p = H.p, v = H.v; H.t += dt; H.inv -= dt; H.slash -= dt; H.parry -= dt; H.stun -= dt; H.take -= dt; const used = k => tap[k] > 0 && (tap[k] = 0, true);
  if (H.st === 'dead') { v.y -= 18 * dt; const g = W.ground(p.x, p.y + .1, p.z, .2); p.y = max(g, p.y + v.y * dt); if (H.t > 1.7) { state = 'over'; menu('You fell', H.why, 'Try again') } return H.pose = 'dead' }
  if (H.st === 'climb') { const k = min(1, H.t / .62), l = H.l, a = min(1, k * 1.6), b = max(0, k * 2 - 1); p.set(H.from.x + (l.px - H.from.x) * b, H.from.y + (l.y - H.from.y) * a, H.from.z + (l.pz - H.from.z) * b); H.pose = 'climb'; if (k === 1) { H.st = 'run'; H.top = p.y } return }
  let mx = I.x, mz = I.y; const mag = min(1, hypot(mx, mz)), f = [sin(cy), cos(cy)], wx = f[0] * mz - f[1] * mx, wz = f[1] * mz + f[0] * mx;
  if (H.st === 'hang') {
    H.pose = 'hang'; const l = H.l; if (abs(I.y) < .3) H.free = true; if (W.ground(l.px, l.y + .1, l.pz, .1) < l.y - .1) { H.st = 'air'; return }
    tap.jump = 0; if (I.y > .5 && H.t > .3 && (H.free || !H.edge)) { if (!W.hit(l.px, l.y + .02, l.pz, .25, 1.7)) climb(l) } else if (I.y < -.5 && H.free) { H.st = 'air'; H.t = 0; H.nograb = .5; H.top = p.y } return;
  }
  const low = I.crouch || W.hit(p.x, p.y + .02, p.z, r - .02, 1.65), h = low ? 1 : 1.7, near = foeNear(), duel = H.armed && near, d = V(E.p.x - p.x, 0, E.p.z - p.z);
  if (H.st === 'run') {
    let sp = low ? 1.6 : I.step ? 1.3 : duel ? 2.5 : 5; if (H.stun > 0 || H.take > 0) sp = 0; else if (H.slash > 0) sp *= .3;
    const k = 1 - Math.exp(-(H.stun > 0 ? 5 : 13) * dt); v.x += (wx * sp - v.x) * k; v.z += (wz * sp - v.z) * k;
    if (duel) H.yaw += wrap(atan2(d.x, d.z) - H.yaw) * min(1, dt * 14); else if (mag > .1 && sp) H.yaw += wrap(atan2(wx, wz) - H.yaw) * min(1, dt * 13);
    if (I.crouch && mag > .1 && W.ground(p.x + wx * .35, p.y + .1, p.z + wz * .35, .06) < p.y - 1.7 && hangDown()) return;
    slide(p, v.x * dt, v.z * dt, h, I.step && !duel); const g = W.ground(p.x, p.y + .36, p.z, r - .06), vh = hypot(v.x, v.z);
    if (g < p.y - .4) { H.st = 'air'; H.t = 0; H.top = p.y; H.leap = 0; v.y = 0 } else p.y = g;
    H.foot += vh * dt; if (H.foot > (low ? 1 : 1.45)) { H.foot = 0; if (!I.step && !low) sfx('step') }
    H.pose = H.take > 0 ? 'take' : H.stun > 0 ? 'hurt' : H.slash > .33 ? 'wind' : H.slash > 0 ? 'slash' : H.parry > 0 ? 'parry' : low ? 'crouch' : duel ? 'guard' : 'idle';
    if (H.stun <= 0 && H.take <= 0 && H.st === 'run') {
      if (used('jump') && !low) {
        if (duel) { const s = mag > .1 ? 1 : 0, a = s ? atan2(wx, wz) : H.yaw + PI; v.set(sin(a) * 4.5, 3.6, cos(a) * 4.5) } else if (vh > 3.2) { v.set(sin(H.yaw) * 7, 6.2, cos(H.yaw) * 7) } else if (mag > .1) { v.set(sin(H.yaw) * 4, 5, cos(H.yaw) * 4) } else v.set(0, 6, 0);
        H.leap = duel ? 0 : vh > 3.2 ? 2 : 1; H.st = 'air'; H.t = 0; H.top = p.y; H.nograb = .12; sfx('jump');
      } else if (used('use')) {
        const it = W.items.find(i => !i.got && hypot(i.x - p.x, i.z - p.z) < 1.35 && abs(i.y - p.y) < .5); if (it) grabItem(it);
      } else if (used('sheath')) { if (H.armed) { H.armed = false; sfx('draw') } } else if (tap.sword > 0 && H.slash < .06) { tap.sword = 0; if (H.sword) { if (!H.armed) { H.armed = true; H.calm = 0; sfx('draw') } else { H.slash = .5; H.struck = false; H.parry = 0 } } else hint('nos', 'No blade yet') } else if (used('parry') && H.armed && H.slash <= 0 && H.parry < -.1) H.parry = .38;
    }
    if (H.slash > 0 && H.slash < .32 && !H.struck) { H.struck = true; sfx('swing'); arc.position.set(p.x, p.y + 1.1, p.z); arc.rotation.set(-PI / 2, 0, H.yaw - PI / 2 - 1); arc.material.opacity = .7; if (near && d.length() < 2.35) strikeFoe(d) }
    H.calm = near ? 0 : H.calm + dt; if (H.armed && H.calm > 5) { H.armed = false; sfx('draw') }
  } else {
    H.nograb -= dt; v.y -= 18 * dt; const c = 1 - Math.exp(-2.2 * dt); if (mag > .1) { v.x += (wx * 5 - v.x) * c; v.z += (wz * 5 - v.z) * c } slide(p, v.x * dt, v.z * dt, 1.55); let ny = p.y + v.y * dt; H.top = max(H.top, p.y);
    if (v.y > 0 && W.hit(p.x, ny, p.z, r - .02, 1.7)) { v.y = 0; ny = p.y } const g = W.ground(p.x, p.y + .05, p.z, r - .06); H.pose = H.leap === 2 && H.t < .55 ? 'leap' : v.y > 0 ? 'up' : 'fall';
    if (ny <= g && v.y <= 0) { const fall = H.top - g; p.y = g; v.y = 0; H.st = 'run'; H.foot = 0; sfx('land'); if (cell(p.x, p.z)?.[2] && g <= cell(p.x, p.z)[0] + .01) { die('Mind the spikes.'); shake = .3 } else if (fall > 8) die('Too far to fall.'); else if (fall > 5) hurt(1, 'Too far to fall.'); else if (fall > 2.6) { H.take = .22; shake = .1 } }
    else { p.y = ny; if (H.nograb <= 0 && !I.crouch && !(H.armed && near) && v.y < 3.5) { const l = lip(1.25, v.y > 0 ? 2.1 : REACH - .3, .85); if (l && (mag < .1 || wx * l.dx + wz * l.dz > .1)) hang(l) } }
  }
  if (near) { const L = d.length(); if (L < 1.05 && L > .01) slide(p, -d.x / L * (1.05 - L), -d.z / L * (1.05 - L), h) }
}
function grabItem(i) {
  i.got = true; H.take = .7; H.v.set(0, 0, 0);
  if (i.k === 'sword') { H.sword = true; H.armed = true; H.calm = 0; sfx('blade'); hint('sw', 'Blade found. LMB: slash, RMB: parry', 'Blade found. Sword + Parry', 5); burst(i.x, i.y + 1.2, i.z, 24) } else { sfx('drink'); if (i.k === 'heal') { H.hp = min(3, H.hp + 1); setTimeout(() => sfx('heal'), 350); hint('h', 'Strength returns') } else { setTimeout(() => sfx('bad'), 350); hint('b', 'Bitter!'); H.inv = 0; hurt(1, 'Bitter draught.') } }
}
function strikeFoe(d) {
  if (E.st === 'guard' && rnd() < .38) { sfx('clash'); burst(H.p.x + d.x / 2, H.p.y + 1.2, H.p.z + d.z / 2, 10, 3); E.st = 'block'; E.t = 0; return }
  E.hp--; E.st = 'stagger'; E.t = 0; E.push = 2.6; sfx('hit'); burst(E.p.x, E.p.y + 1.3, E.p.z, 16, 3.5); shake = .12;
  if (E.hp <= 0) { E.dead = true; E.st = 'dead'; G.ward.up = true; sfx('down'); setTimeout(() => sfx('gate'), 500); hint('w', 'Gate open'); A.music('play') }
}
function stepFoe(dt) {
  E.t += dt; const p = E.p, dx = H.p.x - p.x, dz = H.p.z - p.z, L = hypot(dx, dz), inside = H.p.y > 3.5 && H.p.x > 35.5 && H.p.z > 3.5 && H.p.z < 18.5, go = s => { p.x = clamp(p.x + dx / L * s * dt, 36.6, 45.4); p.z = clamp(p.z + dz / L * s * dt, 4.6, 17.4); E.v = abs(s) }; E.v = 0; let pose = 'idle';
  if (E.dead) { pose = 'dead'; if (E.t > 3) foe.g.visible = false; else if (E.t > 1.6) p.y -= dt * .6 } else {
    if (E.st !== 'idle' && E.st !== 'dead') E.yaw += wrap(atan2(dx, dz) - E.yaw) * min(1, dt * 8); if (H.st === 'dead' || !inside) { if (E.st !== 'idle') { E.st = 'idle'; A.music(H.st === 'dead' ? '' : 'play') } }
    else if (E.st === 'idle') { E.st = 'guard'; E.t = 0; E.cool = 1.1; sfx('clash'); A.music('fight'); H.sword ? hint('f', 'Guard! LMB: slash, RMB: parry', 'Guard! Slash or parry') : hint('n', 'No blade. Look past the west pit.', '', 5) }
    pose = E.st === 'idle' ? 'idle' : 'guard';
    if (E.st === 'guard') { E.cool -= dt; if (L > 2) go(2.1); else if (L < 1.5) go(-1.6); if (L < 2.3 && E.cool <= 0) { E.st = 'wind'; E.t = 0 } } else if (E.st === 'wind') { pose = 'wind'; if (L > 1.7) go(1.4); if (E.t > .52) { E.st = 'cut'; E.t = 0; E.done = false; sfx('swing') } }
    else if (E.st === 'cut') { pose = 'slash'; if (!E.done && E.t > .1) { E.done = true; if (L < 2.35 && abs(H.p.y - p.y) < 1) { if (H.parry > 0 && H.armed) { sfx('clash'); burst((H.p.x + p.x) / 2, p.y + 1.3, (H.p.z + p.z) / 2, 14, 3); E.st = 'stagger'; E.t = -.45; E.push = 1; H.parry = 0; shake = .08 } else hurt(1, 'Cut down by a guard.', { x: dx / L * 6, z: dz / L * 6 }) } } if (E.st === 'cut' && E.t > .45) { E.st = 'guard'; E.cool = .7 + rnd() } }
    else if (E.st === 'block') { pose = 'parry'; if (E.t > .3) { E.st = rnd() < .5 ? 'wind' : 'guard'; E.t = 0; E.cool = .5 } } else if (E.st === 'stagger') { pose = 'hurt'; if (E.push > 0) { go(-E.push); E.push -= dt * 8 } if (E.t > .45) { E.st = 'guard'; E.cool = .35 + rnd() * .6 } }
  }
  foe.g.position.copy(p); foe.g.rotation.y = E.yaw; foe.core.emissiveIntensity = E.dead ? max(0, 1 - E.t) : E.st === 'wind' ? 7 : 1; foe.pose(pose, E.v, dt, E.st === 'cut' ? 26 : 11);
}
function stepWorld(dt) {
  const p = H.p, on = (o, y) => abs(p.x - o.x) < 1 && abs(p.z - o.z) < 1 && abs(p.y - y) < .12, grounded = H.st === 'run';
  for (const s of W.slabs) { if (s.t < 0 && grounded && on(s, s.y)) { s.t = 0; sfx('rattle') } if (s.t >= 0) { s.t += dt; if (s.t < SHAKE) s.m.rotation.set((rnd() - .5) * .04, 0, (rnd() - .5) * .04); else { if (s.s.on && s.t > SHAKE + HOLD) { s.s.on = false; sfx('slab') } if (s.m.visible) { s.v += 16 * dt; s.m.position.y -= s.v * dt; const f = cell(s.x, s.z)[0]; if (s.m.position.y < f + .1) { s.m.visible = false; burst(s.x, f + .3, s.z, 14, 4); shake = max(shake, .15) } } } } }
  for (const q of W.plates) { const d = grounded && on(q, q.y) && hypot(p.x - q.x, p.z - q.z) < .85; if (d && !q.on) { sfx('plate'); const g = G[q.id]; if (!g.up) sfx(q.id === 'door' ? 'door' : 'gate'); g.up = true; if (q.id === 'door') hint('d', 'Exit open') } if (d && q.id === 'run') G.run.t = 3; q.on = d; q.m.position.y += ((d ? q.y - .03 : q.y + .03) - q.m.position.y) * min(1, dt * 18) }
  for (const k in G) { const g = G[k]; if (k === 'run' && g.up) { g.t -= dt; if (g.t <= 0) g.up = false } const u = abs(p.x - g.x) < 1.2 && abs(p.z - g.z) < .6 && abs(p.y - g.f) < 1.5, o = g.o; g.o = clamp(g.o + (g.up ? 2.2 : u ? 0 : -.32) * dt, 0, .97); if (!g.up && g.o > 0 && (o * 9 | 0) !== (g.o * 9 | 0)) sfx('clank'); g.g.position.y = g.f + g.o * 3.2; g.s.y0 = g.f + g.o * 3.2 }
  for (const t of W.traps) { const d = max(abs(p.x - t.x), abs(p.z - t.z)); t.t -= dt; if (t.t <= 0 && d < 2.1 && abs(p.y - t.y) < 2) { t.t = 2.7; t.bit = false } const up = t.t > .9 && t.t < 2.35; if (up && t.e < .1) sfx('spike'); t.e += ((up ? 1 : 0) - t.e) * min(1, dt * (up ? 30 : 7)); t.g.position.y = t.y - 1.05 + t.e; if (t.e > .5 && !t.bit && d < 1.05 && p.y < t.y + .8 && p.y > t.y - .5 && (hypot(H.v.x, H.v.z) > 2 || H.st === 'air')) { t.bit = true; hurt(1, 'Mind the spikes.') } }
  for (const q of W.presses) { q.ph = (q.ph + dt) % 2.3; const c = q.ph, o = q.y; q.y = c < 1.3 ? 3 : c < 1.42 ? 3 - (c - 1.3) / .12 * 2.95 : c < 1.75 ? .05 : min(3, .05 + (c - 1.75) / .5 * 2.95); q.s.y0 = q.y; q.s.y1 = q.y + 2.2; q.m.position.set(q.x + (c > .95 && c < 1.3 ? (rnd() - .5) * .04 : 0), q.y + 1.1, q.z); const d = hypot(p.x - q.x, p.z - q.z); if (o > .05 && q.y === .05 && d < 14) { sfx('press'); if (d < 6) { shake = max(shake, .1); burst(q.x, .2, q.z, 6) } } if (q.y < o && p.y < 1 && abs(p.x - q.x) < 1.15 && abs(p.z - q.z) < 1.15 && q.y < (I.crouch ? 1 : 1.6)) die('Flattened.') }
  for (const i of W.items) { i.g.visible = !(i.got && i.k !== 'sword'); const s = i.g.getObjectByName('spin'); if (s) { s.visible = !i.got; s.rotation.y += dt * 1.4 } if (!i.got && grounded && hypot(i.x - p.x, i.z - p.z) < 1.35 && abs(i.y - p.y) < .5) hint('i' + i.k, i.k === 'sword' ? 'E: take blade' : 'E: drink?', i.k === 'sword' ? 'Use: take blade' : 'Use: drink?', 1) }
  const X = p.x / 2 | 0, Z = p.z / 2 | 0, z = (a, b, c, d) => grounded && X >= a && X <= c && Z >= b && Z <= d;
  if (z(1, 1, 3, 3) && spent < 6) hint('1', 'WASD: run. Mouse: look. Space: jump', 'Left: run. Right: look', 5); if (z(4, 4, 4, 4)) hint('2', 'Hold Shift: step past spikes', 'Hold Use: step past spikes'); if (z(7, 7, 8, 7)) hint('3', 'Presses. Time it.'); if (z(2, 8, 2, 9) && !H.sword) hint('4', 'Run + Space: leap', 'Run + Jump: leap'); if (z(15, 8, 15, 8)) hint('5', 'Gate is closing. Run south!'); if (z(13, 14, 16, 16)) hint('6', 'Space: jump, grab. W: climb', 'Jump: grab. Stick up: climb'); if (z(10, 1, 12, 3) && G.door.o < .1) hint('7', 'The last plate is west.');
  if (z(1, 13, 3, 15) && H.sword) cpt = [2, 14, PI]; if (z(2, 6, 7, 9) && cpt[0] === 2 && cpt[1] === 2) cpt = [5, 8, PI / 2]; if (z(13, 14, 16, 16)) cpt = [14, 15, PI / 2]; if (z(10, 1, 13, 3)) cpt = [12, 2, -PI / 2];
  if (z(11, 0, 11, 0) && p.z < 1.7) { sfx('win'); const end = level >= LAST; cut(end ? 'win' : 'level', () => { state = 'win'; A.music(''); menu(end ? 'Reunited' : `Level ${level} clear`, clock() + ' left', 'Play again') }) }
}
function camera(dt) {
  if (H.armed && foeNear() && drag <= 0) cy += wrap(atan2(E.p.x - H.p.x, E.p.z - H.p.z) + .35 - cy) * min(1, dt * 3); if (H.st === 'hang' && drag <= 0) cy += wrap(H.yaw + .4 - cy) * min(1, dt * 5); drag -= dt;
  const t = V(H.p.x, H.p.y + (H.st === 'hang' ? 1.7 : H.st === 'dead' ? .9 : 1.5), H.p.z), far = cam.aspect < 1 ? 5 : 4.2, D = V(-sin(cy) * cos(cp), sin(cp), -cos(cy) * cos(cp)); let d = .3;
  while (d < far && !W.hit(t.x + D.x * d, t.y + D.y * d - .18, t.z + D.z * d, .2, .36)) d += .1; d = max(.3, d - .1); cd = d < cd ? d : cd + (d - cd) * min(1, dt * 5);
  camera.t = camera.t && camera.t.distanceTo(t) < 4 ? camera.t.lerp(t, min(1, dt * 18)) : t.clone(); cam.position.copy(camera.t).addScaledVector(D, cd); shake = max(0, shake - dt); cam.position.y += (rnd() - .5) * shake * .3; cam.lookAt(camera.t); hero.g.visible = cd > .75;
}
function tick(dt) {
  if (state === 'cut') { cutT += dt; if (Cine.step(dt)) return endCut(); const c = Cine.caption(); if ($('#cap').textContent !== c) $('#cap').textContent = c; $('#cut').style.background = `rgba(0,0,0,${Cine.fade()})`; return }
  if (state === 'play') {
    time -= dt; spent += dt; for (const k in tap) tap[k] -= dt; stepHero(dt); if (state === 'play') { stepWorld(dt); if (time <= 0) { time = 0; H.why = 'The hourglass ran out.'; cut('lost', () => { state = 'over'; A.music(''); menu('Time out', H.why, 'Start over') }) } }
    if (state === 'cut') return; stepFoe(dt); hintT -= dt; if (hintT <= 0) $('#hint').classList.remove('on');
  }
  if (state === 'title') { const t = performance.now() / 9000; H.p.set(at(4) + 1, 0, at(8)); H.yaw = .6; cy = t % (2 * PI); cp = .18; H.pose = 'idle' }
  if (state !== 'pause') { hero.g.position.copy(H.p); hero.g.rotation.y = H.yaw; hero.pose(H.pose, H.st === 'run' && state === 'play' ? hypot(H.v.x, H.v.z) : H.st === 'air' ? 4 : 0, dt, H.pose === 'slash' ? 28 : H.pose === 'parry' ? 24 : 13); hero.sw.visible = !!H.armed; hero.back.visible = !!H.sword && !H.armed }
  camera(dt); arc.material.opacity = max(0, arc.material.opacity - dt * 4);
  if ((lamT -= dt) < 0) { lamT = .25; for (const l of W.lamps) l.b.visible = l.p.distanceTo(cam.position) > 1; W.lamps.sort((a, b) => a.p.distanceToSquared(H.p) - b.p.distanceToSquared(H.p)) }
  const n = performance.now() / 1000; for (const l of W.lamps) { l.b.material = W.flames[(n * 9 + l.i * 1.7 | 0) % 4]; l.s.material.opacity = .36 + .08 * sin(n * 11 + l.i * 2) * sin(n * 6.1 + l.i) } lights.forEach((l, i) => { const L = W.lamps[i]; l.position.copy(L.p); l.intensity = clamp(16 - L.p.distanceTo(H.p), 0, 9) * 1.7 * (.86 + .14 * sin(n * 9 + L.i * 2) * sin(n * 5.3 + L.i)) }); own.position.set(H.p.x + sin(H.yaw) * .5, H.p.y + 1.4, H.p.z + cos(H.yaw) * .5);
  for (const [s, q] of [[sh, H.p], [fsh, E.p]]) { let g = W.ground(q.x, q.y + .1, q.z, .1); for (const t of W.plates) if (abs(t.y - g) < .05 && abs(q.x - t.x) < 1.15 && abs(q.z - t.z) < 1.15) g = max(g, t.m.position.y + .06); s.position.set(q.x, g + .02, q.z); s.material.opacity = clamp(.65 - (q.y - g) * .15, 0, .65) } fsh.visible = foe.g.visible;
  if (rnd() < dt * 9) { const i = pi = (pi + 1) % NP; pp.set([H.p.x + rnd() * 10 - 5, H.p.y + rnd() * 2, H.p.z + rnd() * 10 - 5], i * 3); pv[i] = { x: rnd() * .3 - .15, y: .3, z: rnd() * .3 - .15, l: 4, g: 0 } }
  for (let i = 0; i < NP; i++) { const q = pv[i]; if ((q.l -= dt) <= 0) { pp[i * 3 + 1] = -50; continue } q.y -= (q.g || 0) * dt; pp[i * 3] += q.x * dt; pp[i * 3 + 1] += q.y * dt; pp[i * 3 + 2] += q.z * dt } pg.attributes.position.needsUpdate = true;
  const f = $('#flash').style; if (+f.opacity > 0) f.opacity = max(0, f.opacity - dt * 2); const u = [H.hp, E.hp, foeNear() && state === 'play', time | 0].join(); if (u !== uiHp) { uiHp = u; const b = n => [0, 1, 2].map(i => `<i class="${i < n ? '' : 'x'}"></i>`).join(''); $('#hp').innerHTML = b(H.hp); $('#ehp').innerHTML = foeNear() ? b(E.hp) : ''; $('#time').textContent = clock() }
}
// Input
const KEY = { Space: 'jump', KeyE: 'use', KeyR: 'sheath' }, axes = () => { if (touch && !Object.values(keys).some(Boolean)) return; const k = (a, b) => (keys[a] || keys[b]) ? 1 : 0; let x = k('KeyD', 'ArrowRight') - k('KeyA', 'ArrowLeft'), y = k('KeyW', 'ArrowUp') - k('KeyS', 'ArrowDown'), m = hypot(x, y) || 1; I.x = x / m; I.y = y / m; I.step = !!(keys.ShiftLeft || keys.ShiftRight); I.crouch = !!keys.KeyC };
addEventListener('keydown', e => { if (e.ctrlKey || e.metaKey || e.altKey) return; if (state === 'cut') { if (/Space|Enter|Escape/.test(e.code)) { e.preventDefault(); if (!e.repeat) skip() } else if (e.code === 'KeyM' && !e.repeat) mute(); return } if (/Space|Arrow/.test(e.code) && e.target.tagName !== 'BUTTON') e.preventDefault(); if (e.repeat) return; keys[e.code] = true; if (state === 'play' && KEY[e.code]) press(KEY[e.code]); if (e.code === 'KeyM') mute(); if (e.code === 'Escape') { if (state === 'play') pause(); else if (state === 'pause' && performance.now() - pausedAt > 250) play() } if (e.code === 'Enter' && state !== 'play' && state !== 'pause' && e.target.tagName !== 'BUTTON') begin(); axes() });
addEventListener('keyup', e => { keys[e.code] = false; axes(); if (!Object.values(keys).some(Boolean)) I.x = I.y = 0 });
const calm = () => { for (const k in keys) keys[k] = false; I.x = I.y = 0; I.step = I.crouch = false }; addEventListener('blur', calm);
document.addEventListener('visibilitychange', () => { A.hush(document.hidden); if (document.hidden) { calm(); pause() } });
let locked = false; document.addEventListener('pointerlockchange', () => { const l = !!document.pointerLockElement; if (locked && !l) state === 'cut' ? skip() : pause(); locked = l });
const look = (x, y, s) => { cy = wrap(cy - x * s); cp = clamp(cp + y * s, -.45, 1.25); drag = 1.2 };
addEventListener('mousemove', e => { if (state === 'play' && !touch) look(clamp(e.movementX, -150, 150), clamp(e.movementY, -150, 150), .0026) });
$('#c').addEventListener('mousedown', e => { if (state === 'cut' && !touch) return skip(); if (state !== 'play' || touch) return; if (!locked) lock(); if (e.button === 0 || e.button === 2) press(e.button === 2 ? 'parry' : 'sword') });
const st = $('#stick'), nub = $('#stick i'); let sid = null, lid = null, sx, sy, lx, ly;
const stickTo = (x, y) => { let dx = x - sx, dy = y - sy, m = hypot(dx, dy), k = m > 48 ? 48 / m : 1; nub.style.transform = `translate(${dx * k}px,${dy * k}px)`; m = min(1, m / 48); const q = m < .18 ? 0 : 1 / 48 * k; I.x = dx * q; I.y = -dy * q };
$('#c').addEventListener('pointerdown', e => { if (e.pointerType === 'mouse' || state !== 'play') return; e.target.setPointerCapture(e.pointerId); if (e.clientX < innerWidth * .45 && sid === null) { sid = e.pointerId; sx = clamp(e.clientX, 62, innerWidth); sy = clamp(e.clientY, 62, innerHeight - 62); st.style.cssText = `left:${sx - 60}px;top:${sy - 60}px;bottom:auto`; stickTo(e.clientX, e.clientY) } else if (lid === null) { lid = e.pointerId; lx = e.clientX; ly = e.clientY } });
$('#c').addEventListener('pointermove', e => { if (e.pointerId === sid) stickTo(e.clientX, e.clientY); else if (e.pointerId === lid) { look(e.clientX - lx, e.clientY - ly, .0062); lx = e.clientX; ly = e.clientY } });
const up = e => { if (e.pointerId === sid) { sid = null; I.x = I.y = 0; nub.style.transform = ''; st.style.cssText = '' } if (e.pointerId === lid) lid = null }; for (const n of ['pointerup', 'pointercancel']) $('#c').addEventListener(n, up);
for (const b of document.querySelectorAll('[data-b]')) {
  const k = b.dataset.b; let t = 0, hold;
  b.addEventListener('pointerdown', e => { e.preventDefault(); b.setPointerCapture(e.pointerId); b.classList.add('on'); t = performance.now(); if (k === 'use') I.step = true; else if (k === 'crouch') I.crouch = true; else press(k); if (k === 'sword') hold = setTimeout(() => H.armed && press('sheath'), 600) });
  for (const n of ['pointerup', 'pointercancel']) b.addEventListener(n, () => { b.classList.remove('on'); clearTimeout(hold); if (k === 'use') { I.step = false; if (n === 'pointerup' && performance.now() - t < 260) press('use') } if (k === 'crouch') I.crouch = false });
}
for (const n of ['contextmenu', 'gesturestart', 'selectstart', 'dblclick']) document.addEventListener(n, e => e.preventDefault()); document.addEventListener('touchmove', e => e.preventDefault(), { passive: false });
const mute = () => { A.wake(); $('#mute').classList.toggle('off', A.toggleMute()) }; $('#mute').classList.toggle('off', A.isMuted()); $('#mute').onclick = e => { mute(); e.currentTarget.blur() }; $('#pause').onclick = pause; $('#go').onclick = begin; $('#skip').onclick = skip; $('#again').onclick = () => { state = 'title'; play() };
$('#keys').innerHTML = (touch ? [['Left', 'Run'], ['Right', 'Look'], ['Jump', 'Jump, grab. Hanging: stick up climbs, down drops'], ['Use', 'Take, drink. Hold: step'], ['Sword', 'Draw, slash. Hold: sheathe'], ['Duck', 'Crouch. At an edge: hang']] : [['WASD', 'Run'], ['Mouse', 'Look'], ['Space', 'Jump, grab ledge'], ['W / S', 'Hanging: climb / drop'], ['E', 'Take, drink'], ['Shift', 'Careful step'], ['C', 'Crouch. At an edge: hang'], ['LMB', 'Draw, slash'], ['RMB', 'Parry'], ['R', 'Sheathe'], ['Esc', 'Pause'], ['M', 'Mute']]).map(([a, b]) => `<dt>${a}</dt><dd>${b}</dd>`).join('');
const size = () => { const w = innerWidth, h = innerHeight; R.setPixelRatio(min(devicePixelRatio, touch ? 1.4 : 2)); R.setSize(w, h, false); cam.aspect = w / h; cam.fov = w < h ? 74 : 60; cam.updateProjectionMatrix(); Cine.size(w / h) }; addEventListener('resize', size); size();
reset(true); A.music('title'); addEventListener('pointerdown', () => A.wake(), { once: true }); let last = performance.now(), acc = 0;
R.setAnimationLoop(n => { acc += min(.1, (n - last) / 1000); last = n; while (acc >= 1 / 60) { tick(1 / 60); acc -= 1 / 60 } state === 'cut' ? R.render(Cine.scene, Cine.cam) : R.render(scene, cam) });
