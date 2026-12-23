import * as T from 'three';
import { mat, mesh, tex, flames, glow, GRAIN } from './world.js';
import { Actor, Mouse, Robed } from './actor.js';
import { sfx } from './audio.js';
const { sin, cos, PI, min, max, cbrt } = Math, V = (x, y, z) => new T.Vector3(x, y, z), ease = k => k * k * (3 - 2 * k), mix = (a, b, k) => a + (b - a) * min(1, max(0, k)), TOP = V(0, 1.55, -1.9);
export const scene = new T.Scene(), cam = new T.PerspectiveCamera(50, 1, .05, 400);
let A, glass, sky, lamps, ember, aura, hemi, sun, stars, dust, fires, list, n, t, dt, clock = 0, lit = 1;

// Tower room at the origin (window faces +z), palace far below
function build() {
  const put = (g, m, x = 0, y = 0, z = 0, p = scene) => { const o = mesh(g, m); o.position.set(x, y, z); p.add(o); return o }, C = T.CylinderGeometry, lathe = (a, k = 12) => new T.LatheGeometry(a.map(p => new T.Vector2(...p)), k), gold = mat(0xb98f35);
  const uv = (g, a, b) => { const u = g.attributes.uv; for (let i = 0; i < u.count; i++) u.setXY(i, u.getX(i) * a, u.getY(i) * b); return g }, wall = tex(0), stone = mat(0xffffff, { map: wall }), inner = mat(0xffffff, { map: wall, side: T.BackSide }), blue = mat(0x2b5f86, { side: 2 });
  const tube = (a, b, h, y, m, gap = 0) => put(uv(new C(a, b, h, 20, 1, true, gap, 2 * PI - gap * 2), a * 3, h / 2), m, 0, y + h / 2);
  tube(4.6, 4.6, 5, 0, inner, .32); tube(5, 5, 5, 0, stone, .3); tube(5, 6.4, 42, -42, stone); tube(5.7, 5, 1, -1, stone); tube(5.6, 5.6, .5, 0, mat(0x60758c, { side: 2 }), .3); tube(5.5, 5.1, .5, 4.7, gold);
  const s = new T.Shape([[-1.5, 0], [1.5, 0], [1.5, 5], [-1.5, 5]].map(p => new T.Vector2(...p))), h = new T.Path(); h.moveTo(-1, .5); h.lineTo(1, .5); h.lineTo(1, 2.2); h.quadraticCurveTo(1, 3.1, 0, 3.6); h.quadraticCurveTo(-1, 3.1, -1, 2.2); h.lineTo(-1, .5); s.holes.push(h);
  put(uv(new T.ExtrudeGeometry(s, { depth: .75, bevelEnabled: false }), .5, .5), stone, 0, 0, 4.3);
  const disc = (r, y, m, up = 1) => { const o = put(uv(new T.CircleGeometry(r, 24), r, r), m, 0, y); o.rotation.x = -PI / 2 * up; return o }; disc(4.7, 0, mat(0xffffff, { map: tex(1) })); disc(4.7, 5, mat(0x1a2738), -1); disc(2.3, .012, mat(0xb98f35)); disc(2.15, .02, mat(0x7a1626, { map: GRAIN.cloth }));
  put(lathe([[5.5, 0], [5.6, .4], [5, .7], [5.7, 2.4], [4.8, 5], [2.2, 7.4], [.5, 9], [0, 11.5]], 20), blue, 0, 5); put(new T.SphereGeometry(.45, 8, 6), gold, 0, 14.6);
  for (let i = 0; i < 8; i++) { const a = (i + .5) * PI / 4; put(new C(.17, .22, 5, 8), mat(0x6f8398), sin(a) * 4.35, 2.5, cos(a) * 4.35); put(new C(.32, .2, .3, 8), gold, sin(a) * 4.35, 4.6, cos(a) * 4.35) }
  // City
  let q = 5; const R = () => (q = q * 16807 % 2147483647) / 2147483647, N = 46, o = new T.Object3D(), inst = (g, m, c) => { const i = new T.InstancedMesh(g, m, c); i.frustumCulled = false; scene.add(i); return i }, unit = (g, m) => { const k = mesh(g, m); return inst(k.geometry, m, N) };
  const tw = unit(uv(new C(1, 1.1, 1, 10), 5, 6), stone), dm = unit(lathe([[1.15, 0], [1, .12], [1.2, .5], [.95, 1], [.3, 1.6], [0, 2.4]], 10), blue), win = inst(new T.PlaneGeometry(.5, .9), new T.MeshBasicMaterial({ color: 0xffb45a, side: 2 }), N * 3);
  for (let i = 0; i < N; i++) { const a = R() * 6.28, d = 11 + R() * 48, r = 1.4 + R() * 3, H = 8 + R() * 24, x = sin(a) * d, z = cos(a) * d; o.rotation.y = 0; o.position.set(x, H / 2 - 42, z); o.scale.set(r, H, r); o.updateMatrix(); tw.setMatrixAt(i, o.matrix); o.position.y = H - 42; o.scale.setScalar(r); o.updateMatrix(); dm.setMatrixAt(i, o.matrix); o.scale.setScalar(1);
    for (let j = 0; j < 3; j++) { const b = .7 + (j - 1) * .8; o.position.set(x + sin(b) * r * 1.06, H - 44 - j * 1.7, z + cos(b) * r * 1.06); o.rotation.y = b; o.updateMatrix(); win.setMatrixAt(i * 3 + j, o.matrix) } }
  const land = put(new T.CircleGeometry(200, 24), mat(0x24364c, { map: null }), 0, -42); land.rotation.x = -PI / 2;
  // Sky: night and dawn
  const grad = (...c) => { const k = document.createElement('canvas'); k.width = 1; k.height = 128; const g = k.getContext('2d'), l = g.createLinearGradient(0, 0, 0, 128); c.forEach((v, i) => l.addColorStop(i / (c.length - 1), v)); g.fillStyle = l; g.fillRect(0, 0, 1, 128); const x = new T.CanvasTexture(k); x.colorSpace = T.SRGBColorSpace; return x };
  sky = new T.Mesh(new T.SphereGeometry(300, 16, 24), new T.MeshBasicMaterial({ side: T.BackSide, fog: false, toneMapped: false })); sky.maps = [grad('#02040c', '#081028', '#1c2c55', '#0a1424', '#050a14'), grad('#27477c', '#6f86ad', '#ffb873', '#8c5a5a', '#3a2c3c')]; scene.add(sky);
  const sp = []; for (let i = 0; i < 320; i++) { const a = R() * 6.28, y = R() * .9 + .06, c = Math.sqrt(1 - y * y); sp.push(sin(a) * c * 280, y * 280, cos(a) * c * 280) }
  stars = new T.Group(); const sg = new T.BufferGeometry(); sg.setAttribute('position', new T.Float32BufferAttribute(sp, 3)); const moon = new T.Mesh(new T.CircleGeometry(15, 20), new T.MeshBasicMaterial({ color: 0xe8eefc, fog: false })); moon.position.set(-130, 95, -210); moon.lookAt(0, 0, 0); stars.add(new T.Points(sg, new T.PointsMaterial({ color: 0xdfe8ff, size: 2, sizeAttenuation: false, fog: false })), moon); scene.add(stars);
  // Lights
  scene.fog = new T.Fog(0, 45, 190); scene.add(hemi = new T.HemisphereLight(0xb8c9e2, 0x2a3850, 1), sun = new T.DirectionalLight(0xffffff, 1)); lamps = [-1, 1].map(s => { const l = new T.PointLight(0xffc890, 0, 13, 1.5); l.position.set(s * 2.9, 2.7, -2.3); scene.add(l); return l }); scene.add(ember = new T.PointLight(0xffa040, 0, 6, 1.5)); ember.position.set(0, 1.7, -1.2);
  fires = [-1, 1].map(s => { const x = s * 3.45, z = -2.75, f = new T.Sprite(flames[0]); put(new C(.13, .07, .2, 6), gold, x, 2.4, z); put(new C(.04, .04, 2.4, 6), mat(0x232c36), x, 1.2, z); f.position.set(x, 2.78, z); f.scale.set(.42, .7, 1); scene.add(f); return f });
  // Hourglass: sand cones scale from the neck and the base
  put(new C(.5, .6, .78, 8), mat(0x6f8398), 0, .39, -1.9); put(new C(.62, .62, .1, 8), gold, 0, .05, -1.9);
  glass = new T.Group(); scene.add(glass); for (const y of [-.72, .72]) put(new C(.46, .46, .08, 10), gold, 0, y, 0, glass); for (let i = 0; i < 4; i++) put(new C(.028, .028, 1.4, 6), gold, sin(i * PI / 2 + .8) * .41, 0, cos(i * PI / 2 + .8) * .41, glass);
  const bulb = new T.Mesh(lathe([[.3, -.68], [.35, -.5], [.3, -.28], [.03, -.03], [.03, .03], [.3, .28], [.35, .5], [.3, .68]], 14), new T.MeshStandardMaterial({ color: 0xbfe0ff, transparent: true, opacity: .2, roughness: 1, side: 2, depthWrite: false })), sand = mat(0xffb648, { emissive: 0xff8a14, emissiveIntensity: .5 });
  glass.top = put(lathe([[0, 0], [.27, .28], [.31, .46], [0, .5]]), sand, 0, .02, 0, glass); glass.low = put(lathe([[.3, 0], [.31, .1], [.16, .3], [0, .42]]), sand, 0, -.67, 0, glass); glass.run = put(new C(.012, .012, .66, 5), sand, 0, -.33, 0, glass); glass.add(bulb);
  scene.add(aura = new T.Sprite(new T.SpriteMaterial({ map: glow, color: 0xff9a40, blending: T.AdditiveBlending, depthWrite: false, fog: false }))); aura.position.copy(TOP);
  const dg = new T.BufferGeometry(); dg.setAttribute('position', new T.BufferAttribute(new Float32Array(240), 3)); scene.add(dust = new T.Points(dg, new T.PointsMaterial({ map: glow, color: 0xffb050, size: .16, transparent: true, depthWrite: false, blending: T.AdditiveBlending }))); dust.frustumCulled = false;
  A = { bad: new Robed('usurper'), heir: new Robed('heir'), hero: new Actor('hero'), g1: new Actor('guard'), g2: new Actor('guard'), mouse: new Mouse() }; for (const k in A) scene.add(A[k].g); A.hero.back.visible = false; A.hero.sw.visible = false;
}
const put = (k, x, z, yaw, pose = 'idle') => { const a = A[k]; a.g.visible = true; a.g.position.set(x, 0, z); a.g.rotation.y = yaw; a.v = 0; a.p = pose; a.pose(pose, 0, 9) };
const walk = (k, x0, z0, x1, z1, a, b) => { const o = A[k], q = (t - a) / (b - a), on = q > 0 && q < 1; o.g.position.set(mix(x0, x1, q), 0, mix(z0, z1, q)); o.v = on ? Math.hypot(x1 - x0, z1 - z0) / (b - a) : 0; if (on) o.g.rotation.y = Math.atan2(x1 - x0, z1 - z0) };
const fill = f => { glass.top.scale.setScalar(max(.001, cbrt(f))); glass.low.scale.setScalar(max(.001, cbrt(1 - f))); glass.run.visible = f > 0 && f < 1 };
const dawn = d => { sky.material.map = sky.maps[d]; sky.material.needsUpdate = true; stars.visible = !d; scene.fog.color.set(d ? 0xc98e72 : 0x0c1730); hemi.intensity = d ? 2 : 1.15; hemi.color.set(d ? 0xffe2c8 : 0xb8c9e2); sun.color.set(d ? 0xffc080 : 0x9db8ff); sun.intensity = d ? 2.6 : 1.1; sun.position.set(d ? 14 : -14, d ? 9 : 16, d ? 40 : 24) };
const at = s => t >= s && t - dt < s, P = (...a) => a.map(p => V(...p));

// Shot: [seconds, camera path, look path, captions {time: text}, each frame, on enter]
const S = {
  intro: () => [
    [10, P([46, 15, 64], [24, 10, 44], [6, 4.5, 24], [0, 2.1, 10], [0, 1.75, 3.3]), P([0, 0, 0], [0, 2, 0], [0, 1.3, -1]), { 1: 'The throne is stolen.', 5: 'The Heir is held in the tower.' }, 0, () => { put('bad', -1.05, -.5, PI / 2, 'proud'); put('heir', 1.1, -.5, -PI / 2, 'proud'); put('g1', -2.5, -2.6, .5); put('g2', 2.5, -2.6, -.5); glass.visible = false }],
    [3.4, P([.75, 1.6, .35], [.5, 1.66, .2]), P([-.95, 1.62, -.45]), { .3: '“Swear to me.”' }, () => { if (t > .3) A.bad.p = 'point' }],
    [2.6, P([-.35, 1.5, .85], [-.2, 1.5, .7]), P([1.05, 1.42, -.5]), { .5: '“Never.”' }],
    [5.4, P([.3, 1, 3.3], [0, 1.5, 2.3]), P([0, 1.35, -1.2]), { .3: '“Then you have one hour.”' }, () => { if (at(.4)) sfx('conjure'); A.bad.p = t < 4.4 ? 'raise' : 'proud'; A.heir.p = t > 1.4 ? 'clasp' : 'proud'; A.bad.g.rotation.y = mix(PI / 2, 2.4, t); A.heir.g.rotation.y = mix(-PI / 2, -2.4, t - 1.2); const k = ease(min(1, max(0, (t - .8) / 2.4))); glass.visible = k > 0; glass.scale.setScalar(max(.01, k)); glass.rotation.set(0, (1 - k) * 14, 0); glass.position.y = TOP.y + (1 - k) * 1.1; dust.k = t < 3.6 ? t / 3.6 : 0; if (at(3.2)) sfx('press') }, () => fill(1)],
    [4, P([1.1, 1.75, .1], [.5, 1.6, -.45]), P([0, 1.5, -1.9]), { .4: '60:00' }, () => { fill(1 - .012 * t); if (at(.2)) sfx('sand') }, () => { dust.k = 0; A.bad.g.visible = false; put('heir', 1.1, -1.4, -2.2, 'clasp') }],
    [4.2, P([-1.1, 1.75, -3.4], [-.95, 1.7, -3.2]), P([.5, 1.35, .8], [.45, 1.3, 1]), { .8: 'Someone must climb.' }, () => walk('heir', -.6, -.2, -.05, 2.8, .3, 3.2), () => { put('heir', -.6, -.2, 0, 'idle'); A.g1.g.visible = A.g2.g.visible = false }]],
  level: o => o.level === 3 ? [
    [4.4, P([.75, 1.6, .35], [.45, 1.66, .15]), P([-.95, 1.62, -.45]), { .5: '“He still climbs.”' }, 0, () => { put('bad', -1.05, -.5, .9, 'proud'); put('heir', 1.3, -1.6, -1.2, 'clasp') }],
    [4.4, P([.3, 1, 3.3], [0, 1.5, 2.3]), P([0, 1.35, -1.2]), { .5: '“Then let him meet himself.”' }, () => { A.bad.p = t > .4 && t < 3.6 ? 'raise' : 'proud'; if (at(.4)) sfx('conjure'); dust.k = t < 3.4 ? t / 3.4 : 0 }]] : o.level === 4 ? [
    [4.2, P([.75, 1.6, .35], [.45, 1.66, .15]), P([-.95, 1.62, -.45]), { .5: '“His shadow is free.”' }, 0, () => { put('bad', -1.05, -.5, .9, 'proud'); put('heir', 1.3, -1.6, -1.2, 'clasp') }],
    [4.2, P([1.7, 1.5, .5], [1.4, 1.5, .3]), P([0, 1.4, -1]), { .5: '“It is thirsty.”' }, () => { if (t > .4) A.bad.p = 'point' }]] : o.level === 7 ? [
    [4.6, P([-.9, .75, 1.6], [-.55, .6, 1.3]), P([.35, .55, -.1]), { .5: '“Find him, little one.”' }, () => { if (at(1.6)) sfx('squeak'); A.mouse.p = t > 1.2 ? 'sit' : 'idle' }, () => { put('heir', .7, -.4, -.9, 'kneel'); put('mouse', .1, .15, 2.4) }],
    [3.6, P([1.9, .45, 2.2], [1.5, .35, 2]), P([0, .1, .4], [-1.6, .1, 1.6]), { .5: o.left + ' left' }, () => { if (at(.7)) sfx('scurry'); walk('mouse', .1, .15, -2.8, 2.6, .7, 2.6) }, () => A.mouse.p = 'idle']] : o.level === 8 ? [
    [4.4, P([.75, 1.6, .35], [.45, 1.66, .15]), P([-.95, 1.62, -.45]), { .5: '“Every guard. Upstairs. Now.”' }, () => { if (t > .4) A.bad.p = 'point' }, () => { put('bad', -1.05, -.5, .9, 'proud'); put('heir', 1.3, -1.6, -1.2, 'clasp') }],
    [4, P([1.7, 1.5, .5], [1.3, 1.5, .1]), P([0, 1.45, -1.9]), { .5: '“And turn his world over.”' }, () => { if (at(.4)) sfx('conjure'); A.bad.p = t < 3 ? 'raise' : 'proud'; dust.k = t < 3 ? t / 3 : 0 }]] : o.level === 11 ? [
    [4.2, P([-.35, 1.5, .85], [-.2, 1.5, .7]), P([1.05, 1.42, -.5]), { .5: '“He is at the door.”' }, 0, () => { put('bad', -1.05, -.5, PI / 2, 'proud'); put('heir', 1.1, -.5, -PI / 2, 'proud') }],
    [4.6, P([.75, 1.6, .35], [.4, 1.66, .2]), P([-.95, 1.55, -.45]), { .5: '“Then I will end it myself.”', 3: o.left + ' left' }, () => { if (at(1.6)) { sfx('draw'); A.bad.sw.visible = true; A.bad.p = 'guard' } }]] : o.level % 2 ? [
    [4, P([-1.3, 1.6, -.1], [-.8, 1.65, -.35]), P([.25, 1.45, -1.9]), { .4: o.left + ' left' }, () => { if (at(.3)) sfx('sand') }, () => put('heir', 1, -2.1, -1.4, 'clasp')],
    [4.4, P([-1.1, 1.75, -3.4], [-.95, 1.7, -3.2]), P([.5, 1.35, .8], [.45, 1.3, 1]), { .6: '“Climb. I will hold.”' }, () => walk('heir', -.6, -.2, -.05, 2.8, .2, 3.1), () => put('heir', -.6, -.2, 0)]] : [
    [4, P([1.7, 1.5, .9], [1.3, 1.55, 1.2]), P([.2, 1.45, 3]), { .4: '“Footsteps, below.”' }, 0, () => put('heir', .1, 2.9, -.3, 'clasp')],
    [4, P([1.2, 1.7, -.2], [.6, 1.6, -.5]), P([0, 1.5, -1.9]), { .4: o.left + ' left' }, () => { if (at(.3)) sfx('sand') }]],
  win: () => [
    [4, P([.2, 1.5, 3.9], [.1, 1.5, 3]), P([0, 1.2, -.6]), { 1.6: '“You came.”' }, () => { walk('hero', -4, -.9, -.24, -.4, .2, 1.7); walk('heir', 1.9, -.5, .24, -.4, .7, 1.7); A.hero.p = A.heir.p = t > 1.55 ? 'hug' : 'idle'; if (t > 1.7) { A.hero.g.rotation.y = PI / 2; A.heir.g.rotation.y = -PI / 2 } }, () => { dawn(1); put('hero', -4, -.9, PI / 2); put('heir', 1.9, -.5, -PI / 2); glass.position.set(-1.5, .47, -2.5); glass.rotation.set(PI / 2, 0, 1); fill(.05); glass.run.visible = false }],
    [4.2, P([1.5, 1.7, 1.3], [.4, 1.65, 1.7], [-.9, 1.6, 1.3]), P([0, 1.35, -.4]), { .5: 'The hourglass is still.' }, 0, () => put('mouse', .75, .35, -1.9, 'sit')],
    [7, P([0, 1.8, 3.2], [0, 2, 9], [5, 5, 24], [20, 11, 46]), P([0, 1.3, -.4], [0, 1, 0]), { 2: 'The palace is free.' }]],
  lost: () => [
    [4, P([1, 1.6, -.3], [.55, 1.5, -.75]), P([0, 1.45, -1.9]), { .4: 'The last grain falls.' }, () => { fill(max(0, .02 * (1 - t / 2.8))); if (at(.2)) sfx('sand'); if (at(2.8)) sfx('press') }, () => put('heir', 1.1, -1.2, -2.2, 'clasp')],
    [4.4, P([-.3, 1.3, 2.7], [0, 1.6, 3.3]), P([.1, 1.1, -.9]), { .8: 'The hour is gone.' }, () => { A.heir.p = t > .5 ? 'kneel' : 'clasp'; walk('bad', -3.4, -1.6, -1, -1, .2, 2.6); A.bad.p = t > 2.6 ? 'proud' : 'idle'; lit = mix(1, .35, (t - 2.4) / 2) }, () => { put('bad', -3.4, -1.6, 1.3); put('heir', .9, -.9, -1.2, 'clasp') }],
    [4, P([5, 4, 20], [9, 5.5, 27]), P([0, 2, 0]), { .8: 'The tower goes dark.' }, () => { lit = max(0, .8 - t * .5) }]]
};
export const THEME = { intro: 'omen', level: 'heir', win: 'joy', lost: 'lost' };
export function start(name, o) {
  if (!A) build(); for (const k in A) A[k].g.visible = false; A.bad.sw.visible = false; dawn(0); lit = 1; dust.k = 0; glass.visible = true; glass.position.copy(TOP); glass.rotation.set(0, 0, 0); glass.scale.setScalar(1); fill(o.sand); list = S[name](o); n = -1; next(); dt = 0; frame();
}
function next() { const s = list[++n]; t = 0; if (!s) return; s.cam ??= [s[1], s[2]].map(p => p.length > 1 ? new T.CatmullRomCurve3(p) : { getPoint: () => p[0] }); s[5]?.() }
export const caption = () => { let c = ''; for (const k of Object.keys(list[n][3]).sort((a, b) => a - b)) if (t >= k) c = list[n][3][k]; return c };
export const fade = () => max(n ? 0 : 1 - t / .9, n === list.length - 1 ? 1 - (list[n][0] - t) / .8 : 0, 0);
// True when the scene is over
export function step(d) { dt = d; t += d; if (t >= list[n][0]) { if (n === list.length - 1) return true; next() } frame() }
function frame() {
  const s = list[n], k = ease(min(1, t / s[0])); clock += dt; s[4] && s[4]();
  cam.position.copy(s.cam[0].getPoint(k)); cam.lookAt(s.cam[1].getPoint(k));
  let i = 0; for (const j in A) { const a = A[j]; i++; if (!a.g.visible) continue; a.pose(a.p, a.v, dt, 6); a.tor.rotation.x += sin(clock * 1.7 + i * 2) * .018 }
  fires.forEach((f, i) => { f.material = flames[(clock * 9 + i * 2 | 0) % 4]; f.visible = lit > .1; lamps[i].intensity = 15 * lit * (.88 + .12 * sin(clock * 9 + i * 2) * sin(clock * 5.3 + i)) });
  const g = glass.visible && !glass.rotation.x ? glass.scale.x * lit : 0; ember.intensity = g * 5 + dust.k * 14; aura.material.opacity = min(.7, g * .22 + dust.k * .5); aura.scale.setScalar(2.4 + dust.k * 2); dust.visible = dust.k > 0;
  if (dust.k) { const p = dust.geometry.attributes.position; for (let i = 0; i < 80; i++) { const q = (dust.k * 2.2 + i / 80) % 1, r = (1 - q) * 2.1, a = i * 2.4 + q * 7; p.setXYZ(i, sin(a) * r, .3 + q * 1.5 + sin(i) * .4, TOP.z + cos(a) * r) } p.needsUpdate = true }
}
export const size = a => { cam.aspect = a; cam.fov = a < 1.5 ? min(82, 2 * Math.atan(.7 / a) * 180 / PI) : 50; cam.updateProjectionMatrix() };
