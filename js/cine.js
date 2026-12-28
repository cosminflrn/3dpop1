import * as T from 'three';
import { K, mat, mesh, bev, flame, glow, U, LOW } from './mat.js';
import { Actor, Mouse, Robed, EYE } from './actor.js';
import { sfx } from './audio.js';
const { sin, cos, PI, min, max, cbrt } = Math, V = (x, y, z) => new T.Vector3(x, y, z), ease = k => k * k * (3 - 2 * k), mix = (a, b, k) => a + (b - a) * min(1, max(0, k)), TOP = V(0, 1.55, -1.9);
export const scene = new T.Scene(), cam = new T.PerspectiveCamera(50, 1, .05, 400);
let A, glass, sky, lamps, ember, aura, hemi, sun, stars, dust, fires, list, n, t, dt, clock = 0, lit = 1;

// Tower room at the origin (window faces +z), palace far below
function build() {
  const put = (g, m, x = 0, y = 0, z = 0, p = scene) => { const o = mesh(g, m); o.position.set(x, y, z); p.add(o); return o }, C = (a, b, h, n = 24, ...o) => new T.CylinderGeometry(a, b, h, n, ...o), lathe = (a, k = 28) => new T.LatheGeometry(a.map(p => new T.Vector2(...p)), k), gold = mat(0xd9a548, { k: K.metal, m: 1, r: .36 }), pale = 0xe8d9bf;
  const wall = mat(0xd8c6aa, { k: K.wall, side: 2 }), tile = mat(pale, { k: K.tile, side: 2 }), stuc = mat(0xf0e0c6, { k: K.stucco, side: 2 }), stone = mat(0xd9c9b0, { side: 2 }), blue = mat(0x1f5f8c, { k: K.tile, r: .4, side: 2 });
  const tube = (a, b, h, y, m, gap = 0) => { const o = put(C(a, b, h, 72, 1, true, gap, 2 * PI - gap * 2), m, 0, y + h / 2); o.castShadow = a > 5; return o };
  tube(4.6, 4.6, 1.2, 0, tile, .32); tube(4.6, 4.6, 2.5, 1.2, wall, .32); tube(4.6, 4.6, 1.3, 3.7, stuc, .32); for (const [y, h, r] of [[0, .3, 4.5], [1.18, .08, 4.52], [3.66, .09, 4.52], [4.8, .22, 4.42]]) { tube(r, r, h, y, stone, .33); const t = put(new T.RingGeometry(r, 4.62, 72, 1, PI * 1.5 + .33, 2 * PI - .66), stone, 0, y + h); t.rotation.x = -PI / 2; if (y > 3) { const u = t.clone(); u.position.y = y; scene.add(u) } } tube(5, 5, 5, 0, wall, .3); tube(5, 6.4, 42, -42, wall); tube(5.7, 5, 1, -1, stone); tube(5.6, 5.6, .5, 0, stone, .3); tube(5.5, 5.1, .5, 4.7, stuc);
  const arch = (q, r, s, y) => { const R = r * 1.5, a = Math.acos((R - r) / R); q.moveTo(-r, y); q.lineTo(r, y); q.lineTo(r, s); q.absarc(r - R, s, R, 0, a); q.absarc(R - r, s, R, PI - a, PI); q.lineTo(-r, y); return q }, s = new T.Shape([[-1.5, 0], [1.5, 0], [1.5, 5], [-1.5, 5]].map(p => new T.Vector2(...p))); s.holes.push(arch(new T.Path(), 1, 2.2, .5)); put(new T.ExtrudeGeometry(s, { depth: .75, bevelEnabled: false, curveSegments: 18 }), wall, 0, 0, 4.3);
  const f = arch(new T.Shape(), 1.2, 2.2, .42); f.holes.push(arch(new T.Path(), 1, 2.2, .5)); for (const z of [4.24, 5.02]) put(new T.ExtrudeGeometry(f, { depth: .08, bevelSize: .02, bevelThickness: .02, bevelSegments: 1, curveSegments: 18 }), stuc, 0, 0, z); put(bev(2.3, .1, 1.1, .03), stone, 0, .47, 4.66);
  const disc = (r, y, m, up = 1) => { const o = put(new T.CircleGeometry(r, 64), m, 0, y); o.rotation.x = -PI / 2 * up; return o }; disc(4.7, 0, mat(0xd8c8b2, { k: K.floor })); disc(4.7, 5, mat(0xa8845c, { k: K.stucco }), -1); disc(2.3, .012, mat(0xb98f45, { k: K.cloth })); { const o = disc(2.15, .02, mat(0xffffff, { k: K.rug, s: .66 })); o.geometry.translate(2.273, 2.273, 0); o.position.set(-2.273, .02, 2.273) }
  put(lathe([[5.5, 0], [5.6, .4], [5, .7], [5.7, 2.4], [5.5, 3.6], [4.8, 5], [3.6, 6.3], [2.2, 7.4], [1.1, 8.3], [.5, 9], [0, 11.5]], 56), blue, 0, 5); put(new T.SphereGeometry(.45, 24, 16), gold, 0, 14.6);
  for (let i = 0; i < 8; i++) { const a = (i + .5) * PI / 4, x = sin(a) * 4.35, z = cos(a) * 4.35; put(C(.15, .175, 4.5, 24), mat(0xd2bfa2, { r: .32 }), x, 2.5, z); put(lathe([[.3, 0], [.3, .12], [.27, .16], [.29, .2], [.2, .28], [.175, .36]]), stone, x, 0, z); put(lathe([[.15, 0], [.17, .03], [.17, .07], [.24, .2], [.34, .3], [.34, .38]]), stuc, x, 4.62, z); put(new T.TorusGeometry(.16, .022, 10, 28).rotateX(PI / 2), gold, x, 4.6, z) }
  // City
  let q = 5; const R = () => (q = q * 16807 % 2147483647) / 2147483647, N = 46, o = new T.Object3D(), inst = (g, m, c) => { const i = new T.InstancedMesh(g, m, c); i.frustumCulled = false; i.receiveShadow = true; scene.add(i); return i }, unit = (g, m) => inst(g, m, N);
  const tw = unit(C(1, 1.1, 1, 28), mat(0xcdb898, { k: K.wall, s: 12 })), dm = unit(lathe([[1.15, 0], [1, .12], [1.2, .5], [.95, 1], [.3, 1.6], [0, 2.4]], 28), mat(0x1f5f8c, { k: K.tile, s: 8 })), win = inst(new T.PlaneGeometry(.5, .9), new T.MeshBasicMaterial({ color: new T.Color(3.2, 1.5, .5), side: 2 }), N * 3);
  for (let i = 0; i < N; i++) { const a = R() * 6.28, d = 11 + R() * 48, r = 1.4 + R() * 3, H = 8 + R() * 24, x = sin(a) * d, z = cos(a) * d; o.rotation.y = 0; o.position.set(x, H / 2 - 42, z); o.scale.set(r, H, r); o.updateMatrix(); tw.setMatrixAt(i, o.matrix); o.position.y = H - 42; o.scale.setScalar(r); o.updateMatrix(); dm.setMatrixAt(i, o.matrix); o.scale.setScalar(1);
    for (let j = 0; j < 3; j++) { const b = .7 + (j - 1) * .8; o.position.set(x + sin(b) * r * 1.06, H - 44 - j * 1.7, z + cos(b) * r * 1.06); o.rotation.y = b; o.updateMatrix(); win.setMatrixAt(i * 3 + j, o.matrix) } }
  const land = put(new T.CircleGeometry(200, 24), mat(0x3a3a3c, { s: .1 }), 0, -42); land.rotation.x = -PI / 2;
  // Sky: night and dawn
  const grad = (...c) => { const k = document.createElement('canvas'); k.width = 1; k.height = 128; const g = k.getContext('2d'), l = g.createLinearGradient(0, 0, 0, 128); c.forEach((v, i) => l.addColorStop(i / (c.length - 1), v)); g.fillStyle = l; g.fillRect(0, 0, 1, 128); const x = new T.CanvasTexture(k); x.colorSpace = T.SRGBColorSpace; return x };
  sky = new T.Mesh(new T.SphereGeometry(300, 32, 32), new T.MeshBasicMaterial({ color: new T.Color(1.5, 1.5, 1.5), side: T.BackSide, fog: false })); sky.maps = [grad('#02040c', '#081028', '#1c2c55', '#0a1424', '#050a14'), grad('#27477c', '#6f86ad', '#ffb873', '#8c5a5a', '#3a2c3c')]; scene.add(sky);
  const sp = []; for (let i = 0; i < 700; i++) { const a = R() * 6.28, y = R() * .9 + .06, c = Math.sqrt(1 - y * y); sp.push(sin(a) * c * 280, y * 280, cos(a) * c * 280) }
  stars = new T.Group(); const sg = new T.BufferGeometry(); sg.setAttribute('position', new T.Float32BufferAttribute(sp, 3)); const moon = new T.Mesh(new T.CircleGeometry(9, 48), new T.MeshBasicMaterial({ color: new T.Color(2.6, 2.7, 2.9), fog: false })); moon.position.set(-130, 95, -210); moon.lookAt(0, 0, 0); stars.add(new T.Points(sg, new T.PointsMaterial({ color: 0xaebce0, size: 1.6, sizeAttenuation: false, fog: false })), moon); scene.add(stars);
  // Lights
  scene.fog = new T.Fog(0, 45, 190); scene.add(hemi = new T.HemisphereLight(0xb8c9e2, 0x2a3850, 1), sun = new T.DirectionalLight(0xffffff, 1)); lamps = [-1, 1].map(s => { const l = new T.PointLight(0xff9a4c, 0, 14, 2); l.position.set(s * 3.2, 2.72, -2.55); if (s < 0 || !LOW) { l.castShadow = true; l.shadow.mapSize.setScalar(LOW ? 512 : 1024); l.shadow.bias = -.004; l.shadow.normalBias = .03; l.shadow.radius = 2.4; l.shadow.camera.near = .1; l.shadow.camera.far = 14 } scene.add(l); return l }); Object.assign(sun.shadow.camera, { left: -7, right: 7, top: 7, bottom: -7, near: 1, far: 70 }); sun.castShadow = true; sun.shadow.mapSize.setScalar(LOW ? 1024 : 2048); sun.shadow.bias = -.0008; sun.shadow.normalBias = .04; scene.add(ember = new T.PointLight(0xffa040, 0, 6, 2)); ember.position.set(0, 1.7, -1.2); const key = new T.PointLight(0xffdcc0, 9, 9, 2), rim = new T.PointLight(0x9db4e8, 7, 9, 2); key.position.set(.9, 2.5, 2.6); rim.position.set(-2.6, 2.6, 1.6); scene.add(key, rim);
  fires = [-1, 1].map(s => { const x = s * 3.45, z = -2.75, f = flame(), iron = mat(0x5a5650, { k: K.metal, m: 1, r: .6 }); put(lathe([[0, 0], [.03, 0], [.05, .06], [.14, .16], [.17, .24], [.15, .24], [.1, .18]]), gold, x, 2.3, z); put(C(.024, .028, 2.4, 14), iron, x, 1.2, z); put(lathe([[.24, 0], [.23, .04], [.1, .08], [.04, .16], [.03, .2]]), iron, x, 0, z); f.position.set(x, 2.46, z); f.scale.set(.42, .66, 1); scene.add(f); return f });
  // Hourglass: sand cones scale from the neck and the base
  put(lathe([[.6, 0], [.6, .1], [.55, .14], [.5, .2], [.44, .3], [.43, .55], [.5, .66], [.55, .7], [.55, .78], [0, .78]], 40), stuc, 0, 0, -1.9);
  glass = new T.Group(); scene.add(glass); for (const y of [-.72, .72]) put(lathe([[0, -.04], [.44, -.04], [.47, -.02], [.44, 0], [.47, .02], [.44, .04], [0, .04]], 40), gold, 0, y, 0, glass); for (let i = 0; i < 4; i++) put(lathe([[.02, -.7], [.03, -.62], [.017, -.5], [.017, -.1], [.032, 0], [.017, .1], [.017, .5], [.03, .62], [.02, .7]], 14), gold, sin(i * PI / 2 + .8) * .41, 0, cos(i * PI / 2 + .8) * .41, glass);
  const bulb = new T.Mesh(lathe([[.24, -.69], [.32, -.62], [.35, -.48], [.31, -.28], [.16, -.12], [.035, -.03], [.03, 0], [.035, .03], [.16, .12], [.31, .28], [.35, .48], [.32, .62], [.24, .69]], 40), new T.MeshStandardMaterial({ color: 0xcfe4f0, transparent: true, opacity: .16, roughness: .03, side: 2, depthWrite: false, envMap: gold.envMap, envMapIntensity: 1.4 })), sand = mat(0xffb040, { s: 5, e: .7 });
  glass.top = put(lathe([[0, 0], [.03, .02], [.27, .26], [.32, .44], [.31, .5], [0, .47]]), sand, 0, .02, 0, glass); glass.low = put(lathe([[0, 0], [.31, .01], [.32, .1], [.17, .3], [0, .42]]), sand, 0, -.67, 0, glass); glass.run = put(C(.009, .012, .66, 8), sand, 0, -.33, 0, glass); glass.add(bulb);
  scene.add(aura = new T.Sprite(new T.SpriteMaterial({ map: glow, color: 0xff9a40, blending: T.AdditiveBlending, depthWrite: false, fog: false }))); aura.position.copy(TOP);
  const dg = new T.BufferGeometry(); dg.setAttribute('position', new T.BufferAttribute(new Float32Array(240), 3)); scene.add(dust = new T.Points(dg, new T.PointsMaterial({ map: glow, color: 0xffb050, size: .16, transparent: true, depthWrite: false, blending: T.AdditiveBlending }))); dust.frustumCulled = false;
  A = { bad: new Robed('usurper'), heir: new Robed('heir'), hero: new Actor('hero'), g1: new Actor('guard'), g2: new Actor('guard', 1), mouse: new Mouse() }; for (const k in A) scene.add(A[k].g); A.hero.back.visible = false; A.hero.sw.visible = false;
}
const put = (k, x, z, yaw, pose = 'idle') => { const a = A[k]; a.g.visible = true; a.g.position.set(x, 0, z); a.g.rotation.y = yaw; a.v = 0; a.p = pose; a.pose(pose, 0, 9) };
const walk = (k, x0, z0, x1, z1, a, b) => { const o = A[k], q = (t - a) / (b - a), on = q > 0 && q < 1; o.g.position.set(mix(x0, x1, q), 0, mix(z0, z1, q)); o.v = on ? Math.hypot(x1 - x0, z1 - z0) / (b - a) : 0; if (on) o.g.rotation.y = Math.atan2(x1 - x0, z1 - z0) };
const fill = f => { glass.top.scale.setScalar(max(.001, cbrt(f))); glass.low.scale.setScalar(max(.001, cbrt(1 - f))); glass.run.visible = f > 0 && f < 1 };
const dawn = d => { sky.material.map = sky.maps[d]; sky.material.needsUpdate = true; stars.visible = !d; scene.fog.color.set(d ? 0xc98e72 : 0x0c1730); hemi.intensity = d ? 1.5 : .75; hemi.color.set(d ? 0xffd8b8 : 0x8fa6d8); hemi.groundColor.set(d ? 0x5a4a44 : 0x3a2c22); sun.color.set(d ? 0xffc080 : 0x9db8ff); sun.intensity = d ? 6.5 : 1.8; sun.position.set(d ? 9 : -14, d ? 13 : 16, d ? 34 : 24) };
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
export const warm = () => { if (!A) build() };
export function start(name, o) {
  warm(); for (const k in A) A[k].g.visible = false; A.bad.sw.visible = false; dawn(0); lit = 1; dust.k = 0; glass.visible = true; glass.position.copy(TOP); glass.rotation.set(0, 0, 0); glass.scale.setScalar(1); fill(o.sand); list = S[name](o); n = -1; next(); dt = 0; frame();
}
function next() { const s = list[++n]; t = 0; if (!s) return; s.cam ??= [s[1], s[2]].map(p => p.length > 1 ? new T.CatmullRomCurve3(p) : { getPoint: () => p[0] }); s[5]?.() }
export const caption = () => { let c = ''; for (const k of Object.keys(list[n][3]).sort((a, b) => a - b)) if (t >= k) c = list[n][3][k]; return c };
export const fade = () => max(n ? 0 : 1 - t / .9, n === list.length - 1 ? 1 - (list[n][0] - t) / .8 : 0, 0);
// True when the scene is over
export function step(d) { dt = d; t += d; if (t >= list[n][0]) { if (n === list.length - 1) return true; next() } frame() }
function frame() {
  const s = list[n], k = ease(min(1, t / s[0])); clock += dt; s[4] && s[4]();
  cam.position.copy(s.cam[0].getPoint(k)); cam.lookAt(s.cam[1].getPoint(k)); EYE.copy(cam.position);
  let i = 0; for (const j in A) { const a = A[j]; i++; if (!a.g.visible) continue; a.pose(a.p, a.v, dt, 6); a.tor.rotation.x += sin(clock * 1.7 + i * 2) * .018 }
  fires.forEach((f, i) => { f.visible = lit > .1; lamps[i].intensity = 15 * lit * (.88 + .12 * sin(clock * 9 + i * 2) * sin(clock * 5.3 + i)) });
  const g = glass.visible && !glass.rotation.x ? glass.scale.x * lit : 0; ember.intensity = g * 5 + dust.k * 14; aura.material.opacity = min(.4, g * .07 + dust.k * .3); aura.scale.setScalar(2.4 + dust.k * 2); dust.visible = dust.k > 0;
  if (dust.k) { const p = dust.geometry.attributes.position; for (let i = 0; i < 80; i++) { const q = (dust.k * 2.2 + i / 80) % 1, r = (1 - q) * 2.1, a = i * 2.4 + q * 7; p.setXYZ(i, sin(a) * r, .3 + q * 1.5 + sin(i) * .4, TOP.z + cos(a) * r) } p.needsUpdate = true }
}
export const size = a => { cam.aspect = a; cam.fov = a < 1.5 ? min(82, 2 * Math.atan(.7 / a) * 180 / PI) : 50; cam.updateProjectionMatrix() };
export const lights = () => [...lamps, ember], focus = () => cam.position.distanceTo(list[n].cam[1].getPoint(ease(min(1, t / list[n][0]))));
