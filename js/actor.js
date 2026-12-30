import * as T from 'three';
import { K, LOW, U, mat, mesh, bev, glow } from './mat.js';
import { blade } from './world.js';
import { rig, sculpt, lump, E, C, mir } from './body.js';
import { Cloth, Ragdoll } from './phys.js';
const { sin, cos, exp, min, max, abs, PI } = Math, V = (x, y, z) => new T.Vector3(x, y, z);
// pose: lean, twist, hipY, L arm(fwd,out,elbow), R arm, L thigh, knee, R thigh, knee, head
const P = {
  idle: [.03,.04,0, .02,.1,.32, .1,.12,.36, .07,.12,-.05,.1, .02], crouch: [.75,0,-.38, .5,.2,.7, .4,.2,.7, 1.35,1.9,.7,1.8, -.5],
  ready: [.4,0,0, -.7,.18,.3, -.7,.18,.3, .75,1.15,.6,1.05, -.2],
  up: [.1,0,0, 1.1,.5,.3, .7,.6,.4, .9,1.1,.1,.5, 0], leap: [.28,0,0, 1.3,.3,.3, -.7,.4,.5, 1.25,.35,-.85,.35, -.1], fall: [.1,0,0, 1.7,.7,.4, 1.6,.8,.4, .5,.7,.15,.5, .2],
  hang: [0,0,0, 2.75,.1,.55, 2.8,.06,.5, .1,.15,.02,.25, -.3], climb: [.7,0,-.1, 1.5,.35,.5, 1.3,.35,.6, 1.4,1.7,.2,.6, -.3],
  guard: [.12,-.35,-.08, .25,.5,.9, .85,.1,.75, .5,.45,-.3,.35, 0], wind: [-.05,-.8,-.08, .6,.5,.8, 2.5,.35,1.2, .35,.4,-.35,.4, 0], slash: [.35,.65,-.16, -.3,.5,.6, 1.25,-.3,.1, .95,.7,-.65,.2, -.1],
  parry: [-.05,-.2,-.08, .5,.4,1.1, 1.5,-.25,1.2, .3,.4,-.35,.4, 0], hurt: [-.35,.3,-.06, .7,.7,.5, .5,.8,.4, .35,.5,-.25,.3, .3], dead: [.2,.2,-.72, .6,1,.3, .3,1.2,.2, 1.5,.5,1.2,.9, .4], take: [.8,.2,-.25, .1,.3,.4, 1.4,0,.1, .9,1.2,.1,.7, -.1],
  spent: [.8,.45,-.2, .5,.5,.6, 1.1,-.1,.1, .8,.8,-.5,.4, .3], drink: [-.12,0,0, .1,.2,.3, 1.15,-.3,2.05, 0,.03,0,.03, -.3], shove: [.4,0,-.08, 1.6,-.05,.05, 1.6,-.05,.05, .8,.5,-.6,.2, -.1],
  heap: [1.5,.4,-.8, 1.5,1.3,.2, .3,1.5,.5, 1.5,.1,1.35,.4, .7],
  proud: [-.05,.05,0, .0,.22,.35, .05,.2,.4, 0,.03,0,.03, -.08], point: [.1,.3,0, .1,.3,.4, 1.5,.05,.08, 0,.03,0,.03, .05], raise: [-.12,0,0, 2.3,.6,.35, 2.3,.6,.35, 0,.03,0,.03, -.2],
  clasp: [.06,0,0, .55,-.32,1.75, .5,-.34,1.85, 0,.03,0,.03, .14], kneel: [.35,0,-.42, .7,-.3,1.6, .7,-.3,1.6, 1.4,1.75,.12,1.7, .45], hug: [.1,0,0, 1.3,.12,.55, 1.05,.12,.75, 0,.03,0,.03, .12]
};
const AIR = new Set(['up', 'leap', 'fall', 'hang', 'climb', 'dead', 'heap']), put = (p, geo, m, x, y, z, rx = 0, ry = 0, rz = 0) => { const o = mesh(geo, m); o.position.set(x, y, z); o.rotation.set(rx, ry, rz); p.add(o); return o };
// Where the viewer stands: strands thin out with distance
export const EYE = V(0, 0, 0), EP = V(0, 0, 0);
let SKIN = null; const skin = () => SKIN ||= Object.assign(mat(0xffffff, { vk: 1, side: 2, shadowSide: 1 }), { keep: true });
export class Actor {
  constructor(kind, look = 0) {
    this.kind = kind; const g = this.g = new T.Group(), d = sculpt(kind, look), bones = rig(this, d.sh, d.hx), W = kind === 'guard' || kind === 'captain' || kind === 'heavy', { hip, ch, hd } = this;
    const m = this.body = new T.SkinnedMesh(d.g, skin()); m.castShadow = m.receiveShadow = true; m.bind(new T.Skeleton(bones, d.inv), new T.Matrix4()); m.boundingSphere = new T.Sphere(V(0, .9, 0), 1.5); g.add(m); this.cloth = []; if (d.hair) { const h = this.fuzz = new T.SkinnedMesh(d.hair.clone(), skin()); h.geometry.userData = { n: d.hair.userData.n }; h.receiveShadow = true; h.bind(m.skeleton, new T.Matrix4()); h.boundingSphere = m.boundingSphere; g.add(h) }
    const ball = (b, x, y, z, r) => { const s = V(0, 0, 0); return () => [b.localToWorld(s.set(x, y, z)), r * g.scale.x] }, trunk = r => { const B = [ball(ch, 0, .16, 0, r), ball(ch, 0, .02, 0, r), ball(this.tor, 0, .06, 0, r * .98), ball(hip, 0, -.08, 0, r * 1.02), ball(hip, 0, -.25, 0, r * 1.04), ball(this.lt, 0, -.3, 0, .13), ball(this.rt, 0, -.3, 0, .13), ball(this.ls, 0, -.12, 0, .11), ball(this.rs, 0, -.12, 0, .11)]; return () => B.map(f => f()) };
    const cape = (c, len, wd, r, y, z, trim, fl) => { const col = new T.Color(c), t = new T.Color(trim), k = new Cloth(10, 12, wd, len, { flare: fl, wind: 1.4, balls: trunk(r), mat: mat(0xffffff, { vertexColors: true, rest: 1, k: K.cloth, side: 2 }), paint: (u, v) => v > .93 ? t : col, pin: (u, o) => { const a = (u - .5) * 2.5; return ch.localToWorld(o.set(sin(a) * wd * .5, y - abs(u - .5) * .07, z * cos(a))) } }); g.add(k.mesh); this.cloth.push(k) };
    if (kind === 'heir' || kind === 'usurper') { if (kind === 'usurper') { cape(0x0c0814, 1.22, .42, .2, .2, -.17, 0xb08030, 2.1); this.core = mat(0x9a40ff, { k: K.metal, r: .1, e: 1.6 }); put(ch, new T.OctahedronGeometry(.032), this.core, 0, .13, .165); put(hd, new T.OctahedronGeometry(.017), this.core, 0, .238, .096); g.scale.setScalar(1.09) } else { put(hd, new T.OctahedronGeometry(.013), mat(0x30c8a8, { k: K.metal, r: .1, e: .8 }), 0, .238, .084); g.scale.setScalar(.97) } }
    else if (kind === 'skel') { this.core = mat(0x30ffc0, { e: 3 }); for (const s of [1, -1]) put(hd, new T.SphereGeometry(.0065, 10, 8), this.core, s * .0275, .159, .064).castShadow = false; g.scale.setScalar(1.08) }
    else if (W) { // Ruby flares before a cut
      this.core = mat(0xff2030, { k: K.metal, r: .1, e: 1 }); put(ch, new T.OctahedronGeometry(.03), this.core, 0, .12, kind === 'heavy' ? .185 : .172); if (kind !== 'heavy') put(hd, new T.OctahedronGeometry(.016), this.core, 0, .24, .104); g.scale.setScalar((kind === 'captain' ? 1.09 : 1.05) * d.tall); if (kind === 'captain') { cape(d.cape, .98, .4, .195, .19, -.17, d.trim, 1.7); const q = put(hd, new T.CapsuleGeometry(.02, .2, 4, 12), mat(0xe8dcc0, { k: K.hair, s: .6 }), 0, .46, -.06, -.5); q.scale.set(1.5, 1, 2) } if (kind === 'heavy') g.scale.set(1.32, 1.24, 1.32) }
    else { this.back = blade(); this.back.position.set(.17, .3, -.15); this.back.rotation.set(-.08, 0, 2.45); this.back.scale.setScalar(.9); ch.add(this.back); { const lt = mat(0x6e4a2e, { k: K.skin, s: .7, r: .45 }), br = mat(0xc99a45, { k: K.metal, m: 1, r: .4 }); put(this.back, bev(.078, .78, .024, .01), lt, 0, .47, 0); put(this.back, bev(.084, .06, .03, .01), br, 0, .1, 0); put(this.back, bev(.07, .09, .029, .012), br, 0, .85, 0) } for (const [x, l] of [[.085, .5], [.12, .4]]) { const k = new Cloth(2, 8, .055, l, { flare: 1.3, wind: .8, balls: (() => { const B = [ball(this.lt, 0, -.12, .0, .118), ball(this.lt, 0, -.22, 0, .128), ball(this.lt, 0, -.36, 0, .13), ball(this.ls, 0, -.08, 0, .132), ball(this.rt, 0, -.1, 0, .125)]; return () => B.map(f => f()) })(), mat: mat(0xffffff, { vertexColors: true, rest: 1, k: K.cloth, side: 2 }), paint: (u, v) => new T.Color(v > .9 ? 0xb98a3a : 0xf0ebdf), pin: (u, o) => hip.localToWorld(o.set(x + (u - .5) * .05, .025, .138 - (u - .5) * .02 - (x - .085) * .5)) }); g.add(k.mesh); this.cloth.push(k) } }
    if (kind !== 'heir') { const sc = W || kind === 'skel' || kind === 'usurper'; this.sw = blade(sc, sc ? .92 : .82); this.sw.position.set(.012, -.335, .0); this.sw.rotation.x = 2.05; if (sc) for (const o of this.sw.children) o.rotation.y -= PI / 2; this.rf.add(this.sw) } else this.sw = new T.Group();
    this.cur = P.idle.slice(); this.ph = this.w = this.sp = this.t = this.lx = this.lz = 0; this.hy = .9; this.gaze = this.gz = 0; this.stride = 0;
  }
  copy(a) { this.cur = a.cur.slice(); for (const k of ['ph', 'w', 'sp', 'hy', 't']) this[k] = a[k] }
  // Pitch-black double with a violet edge
  shade() {
    const m = mat(0x050409, { k: K.cloth, rim: [.35, .1, 1, 1.5] }), b = mat(0x020204, { vk: 1, rim: [.3, .08, 1, 1.4] }); this.g.traverse(o => { if (o.isMesh && o !== this.body && o !== this.fuzz) o.material = o.geometry.attributes.rest ? mat(0x050409, { k: K.cloth, rest: 1, side: 2, rim: [.35, .1, 1, 1.5] }) : m }); this.body.material = b; if (this.fuzz) this.fuzz.material = b;
    for (const s of [1, -1]) { const e = new T.Mesh(new T.SphereGeometry(.0085, 10, 8), new T.MeshBasicMaterial({ color: new T.Color(4, 2, 9), fog: false })); e.position.set(s * .0315, .163, .0775); e.scale.x = 1.5; this.hd.add(e) }
    const h = new T.Sprite(new T.SpriteMaterial({ map: glow, color: 0x5a22d8, blending: T.AdditiveBlending, depthWrite: false, fog: false, opacity: .3 })); h.position.y = 1; h.scale.set(2.2, 3, 1); this.g.add(h); return this;
  }
  fall(hit = V(0, 0, 0), run = V(0, 0, 0)) { this.rag = new Ragdoll(this, hit, run) }
  rise() { this.rag = null; this.hy = .9; for (const n of ['hip', 'tor', 'ch', 'hd', 'la', 'lf', 'lh', 'ra', 'rf', 'rh', 'lt', 'ls', 'lo', 'rt', 'rs', 'ro']) this[n].rotation.set(0, 0, 0); this.hip.position.set(0, .9, 0); for (const k of this.cloth) k.live = false }
  // s: pose name, v: ground speed, fast: blend rate. Stride length follows speed, hips ride on the straighter leg
  pose(s, v, dt, fast = 12) {
    if (this.rag) { this.rag.step(dt); this.rag.apply(); return this.drape(dt) } const q = P[s] || P.idle, c = this.cur, E = k => 1 - exp(-k * dt), e = E(fast); this.t += dt; for (let i = 0; i < 14; i++) c[i] += (q[i] - c[i]) * e;
    const low = s === 'crouch', duel = s === 'guard' || s === 'wind', go = (s === 'idle' || low || duel) && v > .15; this.w += ((go ? min(1, v / 1.1) : 0) - this.w) * E(11); this.sp += ((go ? v : 0) - this.sp) * E(9); this.ph += dt * 2 * PI * (go ? v : 0) / (.95 + .39 * v);
    const w = this.w, k = max(0, min(1, (this.sp - 1.2) / 3.8)), a = this.ph, S = sin(a), C = cos(a), A = low || duel ? .3 : .4 + .42 * k, br = sin(this.t * 1.7), leg = p => { const f = sin(p), g = max(0, cos(p + .35)); return [A * f + .16 * k, (low ? .2 : .1) + .12 * k + (.75 + .95 * k) * g ** 1.4 * (low || duel ? .45 : 1) + .22 * k * max(0, sin(p - .4)) ** 6, (.5 + .35 * k) * max(0, sin(p + PI + .55)) ** 3 - .28 * max(0, sin(p + .25)) ** 4] }, [t1, k1, f1] = leg(a), [t2, k2, f2] = leg(a + PI), side = duel ? this.stride : 0, cs = cos(side), sn = sin(side);
    const L = [c[9] * (1 - w * (low || duel ? .25 : 1)) + t1 * w * cs, c[10] * (1 - w * (low || duel ? .3 : 1)) + k1 * w], R = [c[11] * (1 - w * (low || duel ? .25 : 1)) + t2 * w * cs, c[12] * (1 - w * (low || duel ? .3 : 1)) + k2 * w], arm = low || duel ? .1 : .38 + .5 * k, air = AIR.has(s);
    const reach = ([t, n]) => .42 * cos(t) + .41 * cos(t - n), want = air ? .9 + c[2] : max(reach(L), reach(R)) + .072 + w * k * .05 * abs(sin(a - .5)); this.hy += (want - this.hy) * E(air ? 12 : 26); this.hip.position.set(w * .018 * S * -1, this.hy, 0);
    this.lx += ((this.ax || 0) - this.lx) * E(7); this.lz += ((this.az || 0) - this.lz) * E(7); this.gz += (this.gaze - this.gz) * E(6);
    this.hip.rotation.set(max(-.22, min(.22, this.lz * .016)), -.13 * S * w * (.4 + k), max(-.2, min(.2, -this.lx * .016)) + .035 * C * w); const lean = c[0] + (.07 + .13 * k) * w * (low || duel ? 0 : 1); this.tor.rotation.set(lean * .5, c[1] * .45 + .12 * S * w, 0); this.ch.rotation.set(lean * .5 + br * .012, c[1] * .55 + .16 * S * w, 0);
    this.la.rotation.set(-c[3] + S * arm * w, 0, c[4] + .06 * w + br * .008); this.lf.rotation.x = -c[5] - w * (low || duel ? 0 : .35 + .85 * k - .25 * S * k); this.ra.rotation.set(-c[6] - S * arm * w * (duel ? .3 : 1), 0, -c[7] - .06 * w - br * .008); this.rf.rotation.x = -c[8] - w * (low || duel ? 0 : .35 + .85 * k + .25 * S * k); this.lh.rotation.set(0, 0, 0);
    this.lt.rotation.set(-L[0], 0, .035 + (duel ? .1 : 0) + t1 * w * sn); this.ls.rotation.x = L[1]; this.rt.rotation.set(-R[0], 0, -.035 - (duel ? .1 : 0) + t2 * w * sn); this.rs.rotation.x = R[1]; const toe = air ? .5 : 0; this.lo.rotation.x = (air ? 0 : L[0] - L[1] - this.hip.rotation.x) + f1 * w + toe; this.ro.rotation.x = (air ? 0 : R[0] - R[1] - this.hip.rotation.x) + f2 * w + toe;
    this.hd.rotation.set(c[13] - lean * .75, this.gz - (c[1] + .15 * S * w) * .7, 0); this.drape(dt);
  }
  drape(dt) { if (!this.g.visible) return; const h = this.fuzz; if (h) { const k = max(0, min(1, 1.25 / EYE.distanceTo(h.getWorldPosition(EP).setY(EP.y + 1.5)) - .12)); h.visible = k > .02 && !U.uPx.value; h.geometry.setDrawRange(0, (h.geometry.userData.n * k / 18 | 0) * 18) } if (dt <= 0) return; if (this.cloth.length) { this.g.updateMatrixWorld(true); for (const k of this.cloth) k.step(dt > .5 ? 1 / 60 : dt) } }
}
// White mouse: v runs, 'sit' rears up. tor lets cutscenes sway it like the rest
export class Mouse {
  constructor() {
    const g = this.g = new T.Group(), b = this.tor = new T.Group(), S = r => new T.SphereGeometry(r, 26, 18), fur = mat(0xf2efe8, { k: K.hair, s: 1.6, r: .75 }), pink = mat(0xe0b4a8, { k: K.skin, s: 2 }), ink = mat(0x050406, { k: K.floor, r: .08 }); g.add(b); b.position.set(0, .07, -.08); this.t = 0;
    const F = (n, len) => [{ n, len, w: .00035, lift: .0022, curl: .5, c: 0xdcd6cc, c2: 0xffffff, dir: (x, y, z) => [x * 3, -.45, -1] }], P = 'hip', fl = (g, p, o) => { const m = mesh(g, skin()); (o || b).add(m); return m };
    fl(lump([E(P, 0, .012, .03, .046, .045, .07, .05), E(P, 0, .022, -.055, .06, .056, .066, .05), ...mir([E(P, .038, -.004, -.062, .026, .034, .038, .03)]), E(P, 0, .03, .1, .036, .034, .04, .04)], { h: .0052, c: 0xece6dc, fur: F(LOW ? 1500 : 7000, .019) })); const h = this.hd = new T.Group(); h.position.set(0, .06, .13); b.add(h);
    fl(lump([E(P, 0, .012, .004, .037, .035, .042, .03), C(P, 0, .008, .03, 0, .0, .079, .026, .0085, .03), ...mir([E(P, .018, .002, .042, .014, .013, .018, .02)])], { h: .0038, c: 0xece6dc, fur: F(LOW ? 800 : 3600, .009), paint: (c, x, y, z) => { if (z > .076) c.set(0xd98a90) } }), 0, h); put(h, S(.0072), pink, 0, .0015, .0865);
    for (const s of [1, -1]) { const e = put(h, new T.SphereGeometry(.03, 24, 16).scale(1, 1.12, .2), pink, s * .034, .052, -.012, -.15, s * .55, s * -.35); e.scale.setScalar(1); put(h, S(.0092), ink, s * .0265, .019, .036); for (let i = 0; i < 7; i++) { const w = put(h, new T.CylinderGeometry(.0002, .0005, .055, 4).translate(0, .0275, 0), fur, s * .008, -.001 + (i % 3) * .002, .074, .35 - (i % 4) * .22, 0, s * (-1.25 - (i % 3) * .2)); w.castShadow = false } }
    this.feet = [[1, 1], [-1, 1], [1, -1], [-1, -1]].map(([x, z]) => put(b, new T.CapsuleGeometry(.0062, .022, 4, 10).rotateX(.5), pink, x * (z > 0 ? .024 : .04), -.047, z > 0 ? .11 : -.05)); this.tail = []; let p = b; for (let i = 0; i < 5; i++) { const j = new T.Group(); j.position.set(0, i ? 0 : .01, i ? -.062 : -.12); p.add(j); put(j, new T.CylinderGeometry(.011 - i * .0017, .009 - i * .0015, .068, 12), pink, 0, 0, -.032, Math.PI / 2); this.tail.push(j); p = j }
    g.scale.setScalar(1.5); g.traverse(o => { if (o.isMesh) o.frustumCulled = false });
  }
  pose(s, v, dt) {
    const t = this.t += dt, run = v > .1, up = s === 'sit' ? 1 : 0, r = this.up = (this.up || 0) + (up - (this.up || 0)) * Math.min(1, dt * 9), q = t * 26;
    this.tor.rotation.set(-r * .95 + (run ? Math.sin(q) * .1 : 0), 0, 0); this.tor.position.y = .07 + r * .012 + (run ? Math.abs(Math.sin(q)) * .025 : 0); this.hd.rotation.set(r * .8 + Math.sin(t * 13) * .03, Math.sin(t * 1.7) * .25 * r, 0);
    this.feet.forEach((f, i) => f.position.z = (i < 2 ? .11 : -.06) + (run ? Math.sin(q + (i % 3 ? 3.1 : 0)) * .035 : 0)); this.tail.forEach((j, i) => { j.rotation.y = Math.sin(t * (run ? 14 : 2.5) - i * .8) * .22; j.rotation.x = i ? .1 : r * .9 });
  }
}
// Robed cast for cutscenes and the finale: same bones under long cloth
export const Robed = Actor;
