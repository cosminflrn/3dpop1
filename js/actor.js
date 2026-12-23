import * as T from 'three';
import { blade, glow, mat as base, mesh, GRAIN } from './world.js';
const mat = (color, o) => base(color, { map: GRAIN.cloth, ...o });
// pose: lean, twist, hipY, L arm(fwd,out,elbow), R arm, L thigh, knee, R thigh, knee, head
const P = {
  idle: [.02,0,0, .05,.12,.15, .05,.12,.15, 0,.03,0,.03, 0], crouch: [.75,0,-.38, .5,.2,.7, .4,.2,.7, 1.35,1.9,.7,1.8, -.5],
  up: [.1,0,0, 1.1,.5,.3, .7,.6,.4, .9,1.1,.1,.5, 0], leap: [.28,0,0, 1.3,.3,.3, -.7,.4,.5, 1.25,.35,-.85,.35, -.1], fall: [.1,0,0, 1.7,.7,.4, 1.6,.8,.4, .5,.7,.15,.5, .2],
  hang: [0,0,0, 3.05,.08,.1, 3.05,-.02,.1, .1,.15,.02,.25, -.3], climb: [.7,0,-.1, 1.5,.35,.5, 1.3,.35,.6, 1.4,1.7,.2,.6, -.3],
  guard: [.12,-.35,-.08, .25,.5,.9, .85,.1,.75, .5,.45,-.3,.35, 0], wind: [-.05,-.8,-.08, .6,.5,.8, 2.5,.35,1.2, .35,.4,-.35,.4, 0], slash: [.35,.65,-.16, -.3,.5,.6, 1.25,-.3,.1, .95,.7,-.65,.2, -.1],
  parry: [-.05,-.2,-.08, .5,.4,1.1, 1.5,-.25,1.2, .3,.4,-.35,.4, 0], hurt: [-.35,.3,-.06, .7,.7,.5, .5,.8,.4, .35,.5,-.25,.3, .3], dead: [.2,.2,-.72, .6,1,.3, .3,1.2,.2, 1.5,.5,1.2,.9, .4], take: [.8,.2,-.25, .1,.3,.4, 1.4,0,.1, .9,1.2,.1,.7, -.1],
  spent: [.8,.45,-.2, .5,.5,.6, 1.1,-.1,.1, .8,.8,-.5,.4, .3], drink: [-.12,0,0, .1,.2,.3, 1.15,-.3,2.05, 0,.03,0,.03, -.3], shove: [.4,0,-.08, 1.6,-.05,.05, 1.6,-.05,.05, .8,.5,-.6,.2, -.1],
  heap: [1.5,.4,-.8, 1.5,1.3,.2, .3,1.5,.5, 1.5,.1,1.35,.4, .7],
  proud: [-.05,0,0, .05,.28,.25, .05,.28,.25, 0,.03,0,.03, -.08], point: [.1,.3,0, .1,.3,.4, 1.5,.05,.08, 0,.03,0,.03, .05], raise: [-.12,0,0, 2.3,.6,.35, 2.3,.6,.35, 0,.03,0,.03, -.2],
  clasp: [.06,0,0, .6,-.3,1.75, .6,-.3,1.75, 0,.03,0,.03, .14], kneel: [.35,0,-.42, .7,-.3,1.6, .7,-.3,1.6, 0,0,0,0, .45], hug: [.1,0,0, 1.3,.12,.55, 1.05,.12,.75, 0,.03,0,.03, .12]
};
const limb = (r, l, m, p, x, y, z) => { const j = new T.Group(), c = mesh(new T.CapsuleGeometry(r, l - r, 2, 7), m); c.position.y = -l / 2; j.add(c); j.position.set(x, y, z); p.add(j); return j };
const put = (p, geo, m, x, y, z, rx = 0, ry = 0, rz = 0) => { const o = mesh(geo, m); o.position.set(x, y, z); o.rotation.set(rx, ry, rz); p.add(o); return o };
const lathe = (a, n = 8) => new T.LatheGeometry(a.map(p => new T.Vector2(...p)), n);
export class Actor {
  constructor(kind) {
    const w = this.kind = kind, X = w === 'captain', Y = w === 'heavy', W = w === 'guard' || X || Y, g = this.g = new T.Group(), hip = this.hip = new T.Group(), tor = this.tor = new T.Group(), hd = this.hd = new T.Group();
    g.add(hip); hip.add(tor); tor.add(hd); hd.position.y = .56;
    if (kind === 'heir' || kind === 'usurper') { const j = (p, x, y) => { const o = new T.Group(); o.position.set(x, y, 0); p.add(o); return o }; this.la = j(tor, .2, .45); this.lf = j(this.la, 0, -.28); this.ra = j(tor, -.2, .45); this.rf = j(this.ra, 0, -.28); this.lt = j(hip, 0, 0); this.ls = j(hip, 0, 0); this.rt = j(hip, 0, 0); this.rs = j(hip, 0, 0); this.cur = P.idle.slice(); this.ph = this.t = 0; return }
    if (kind === 'skel') return this.bones();
    const gold = mat(X ? 0xaebccb : Y ? 0x6d7783 : 0xb98f35, { map: GRAIN.stone }), red = mat(X ? 0x1f6f78 : Y ? 0x3c4048 : 0xb3182a), coat = W ? red : mat(0xd08a2a), dark = mat(X ? 0x14323c : Y ? 0x282b33 : W ? 0x5e1220 : 0x2a2a38), skin = mat(W ? 0xa8704a : 0xb9784f, { map: null }), boot = mat(W ? 0x33222a : 0x2b2024), ink = mat(0x1d1a24), white = mat(0xe9e4d8);
    const B = T.BoxGeometry, S = (r, ...o) => new T.SphereGeometry(r, 8, 6, ...o), C = T.CylinderGeometry, sx = W ? .3 : .2, k = W ? 1.3 : 1, arm = W ? coat : skin;
    this.la = limb(W ? .091 : .052, .3, arm, tor, sx, .45, 0); this.lf = limb(W ? .058 : .043, .28, W ? gold : skin, this.la, 0, -.28, 0);
    this.ra = limb(W ? .091 : .052, .3, arm, tor, -sx, .45, 0); this.rf = limb(W ? .058 : .043, .28, W ? gold : skin, this.ra, 0, -.28, 0);
    if (W) { this.lt = limb(.13, .43, dark, hip, .13, 0, 0); this.ls = limb(.114, .36, dark, this.lt, 0, -.4, 0); this.rt = limb(.13, .43, dark, hip, -.13, 0, 0); this.rs = limb(.114, .36, dark, this.rt, 0, -.4, 0) }
    else {
      // Loose trousers: each leg is one rigid volume per bone, gathered into the boot
      const leg = (a, p, x, y) => { const j = new T.Group(); put(j, lathe(a), white, 0, 0, 0); j.position.set(x, y, 0); p.add(j); return j }, up = [[0, -.47], [.09, -.45], [.116, -.34], [.105, -.12], [.085, .02], [0, .06]], lo = [[.05, -.3], [.088, -.25], [.114, -.13], [.108, 0], [.07, .07], [0, .09]];
      this.lt = leg(up, hip, .09, 0); this.ls = leg(lo, this.lt, 0, -.4); this.rt = leg(up, hip, -.09, 0); this.rs = leg(lo, this.rt, 0, -.4);
      for (const f of [this.lf, this.rf]) { put(f, new C(.05, .046, .12, 6), dark, 0, -.17, 0); put(f, new B(.055, .09, .07), skin, 0, -.3, 0) }
    }
    for (const s of [this.ls, this.rs]) { put(s, new C(W ? .065 : .064, W ? .072 : .054, W ? .12 : .2, 7), W ? gold : boot, 0, W ? -.38 : -.36, 0); put(s, new B(.105 * k, .08, .24 * k), boot, 0, -.44, .05) }
    if (W) {
      put(tor, new T.LatheGeometry([[.2, -.05], [.27, .1], [.31, .32], [.22, .5], [.1, .57]].map(a => new T.Vector2(...a)), 9), coat, 0, 0, 0).scale.z = .85; put(tor, new T.LatheGeometry([[.29, .2], [.33, .34], [.25, .5], [.12, .57]].map(a => new T.Vector2(...a)), 9), gold, 0, 0, 0).scale.z = .86;
      put(hip, new C(.24, .34, .34, 10, 1, true), mat(X ? 0x1f6f78 : Y ? 0x6a3a12 : 0xb3182a, { side: 2 }), 0, -.12, 0).scale.z = .85; put(hip, new T.TorusGeometry(.235, .035, 4, 10), gold, 0, .05, 0, Math.PI / 2).scale.y = .85;
      // Ruby flares before a cut
      this.core = mat(0xff3040, { emissive: 0xff1a1a, emissiveIntensity: 1 }); put(tor, new T.OctahedronGeometry(.055), this.core, 0, .34, .29); put(hd, new T.OctahedronGeometry(.035), this.core, 0, .27, .16);
      put(hd, S(.12), skin, 0, .12, 0).scale.y = 1.15; put(hd, S(.095), ink, 0, .04, .045); put(hd, new T.TorusGeometry(.125, .05, 5, 10), coat, 0, .22, 0, Math.PI / 2); put(hd, S(.13, 0, 6.3, 0, 1.57), gold, 0, .23, 0); put(hd, new C(.004, .025, .16, 8), gold, 0, .42, 0);
      for (const s of [1, -1]) { put(hd, S(.015), ink, s * .045, .135, .112); put(tor, S(.12), gold, s * .3, .47, 0).scale.y = .8 } g.scale.setScalar(X ? 1.17 : 1.12);
      if (X) { put(hd, new C(0, .05, .34, 6), mat(0xe8a020), 0, .5, -.05, -.5); put(tor, new C(.26, .4, .95, 9, 1, true, 1.9, 2 * Math.PI - 3.8), mat(0x14323c, { side: 2 }), 0, .05, -.06) }
      // Plate armour: closed helm, breastplate, great pauldrons, shin guards
      if (Y) {
        const iron = mat(0x59636f, { map: GRAIN.stone }), rim = mat(0xa87a30, { map: GRAIN.stone }); g.scale.set(1.5, 1.36, 1.5);
        put(hd, new C(.15, .165, .3, 8), iron, 0, .13, 0); put(hd, S(.152, 0, 6.3, 0, 1.57), iron, 0, .28, 0); put(hd, new B(.2, .022, .03), ink, 0, .16, .148); put(hd, new B(.03, .26, .03), rim, 0, .11, .155); put(hd, new T.TorusGeometry(.155, .018, 4, 10), rim, 0, .27, 0, Math.PI / 2); this.core.emissiveIntensity = 1;
        put(tor, lathe([[.27, -.04], [.33, .14], [.36, .32], [.26, .5], [.13, .57]], 9), iron, 0, 0, 0).scale.z = .86; put(tor, new C(.3, .32, .07, 9), rim, 0, .01, 0).scale.z = .86; put(tor, new T.OctahedronGeometry(.075), this.core, 0, .32, .32);
        for (const s of [1, -1]) { const q = put(tor, S(.19, 0, 6.3, 0, 1.7), iron, s * .35, .44, 0, 0, 0, s * -.35); q.scale.y = .85; put(tor, new T.TorusGeometry(.185, .02, 4, 10), rim, s * .355, .435, 0, Math.PI / 2, s * .35); put(hip, new B(.17, .3, .05), iron, s * .13, -.14, .26, -.15) }
        for (const s of [this.ls, this.rs]) put(s, new C(.1, .085, .3, 7), iron, 0, -.22, .01); for (const f of [this.lf, this.rf]) put(f, new C(.085, .07, .2, 7), iron, 0, -.16, 0);
      }
    } else {
      put(hip, lathe([[0, -.1], [.1, -.08], [.15, 0], [.14, .06]]), white, 0, 0, 0).scale.z = .8; put(tor, new C(.142, .152, .1, 8), red, 0, .035, 0).scale.z = .82; put(tor, new B(.07, .08, .05), red, .09, .035, .1, 0, .5, .3);
      put(tor, new C(.165, .122, .48, 8), skin, 0, .27, 0).scale.z = .62; put(tor, new C(.048, .056, .12, 6), skin, 0, .53, 0);
      for (const s of [1, -1]) { put(tor, new B(.085, .07, .03), skin, s * .046, .4, .09); for (let i = 0; i < 3; i++) put(tor, new B(.042, .04, .02), skin, s * .025, .15 + i * .058, .078 + i * .003) }
      // Open vest rides the torso and ends above the hips
      put(tor, new C(.19, .152, .36, 9, 1, true, .55, 2 * Math.PI - 1.1), mat(0xd08a2a, { side: 2 }), 0, .32, 0).scale.z = .7;
      for (const s of [1, -1]) { put(tor, new B(.022, .37, .02), red, s * .089, .32, .102, .06, 0, s * -.05); put(tor, new B(.12, .035, .17), coat, s * .125, .495, 0, 0, 0, s * -.25) }
      const hair = mat(0x2a1c1e); put(hd, S(.108), skin, 0, .12, 0).scale.set(.94, 1.2, 1); put(hd, new B(.11, .06, .09), hair, 0, .032, .038); put(hd, new B(.05, .014, .02), skin, 0, .052, .083); put(hd, new B(.024, .045, .035), skin, 0, .108, .108);
      put(hd, S(.122, 0, 6.3, 0, 1.7), hair, 0, .145, -.018, -.42); put(hd, new B(.17, .13, .07), hair, 0, .09, -.075);
      for (const s of [1, -1]) { put(hd, new B(.032, .018, .012), white, s * .04, .135, .096, 0, s * .3); put(hd, new B(.013, .018, .014), ink, s * .038, .135, .099); put(hd, new B(.044, .012, .02), hair, s * .041, .158, .096, 0, s * .3, s * .12) }
      this.back = blade(); this.back.position.set(.21, .55, -.17); this.back.rotation.set(0, 0, 2.3); this.back.scale.setScalar(.85); tor.add(this.back);
    }
    this.sw = blade(W, W ? .95 : .8); this.sw.position.set(0, -.3, .02); this.sw.rotation.x = 2.15; if (W) this.sw.children[0].rotation.y = -Math.PI / 2; this.rf.add(this.sw);
    this.cur = P.idle.slice(); this.ph = 0; this.t = 0; g.traverse(o => { if (o.isMesh) o.frustumCulled = false });
  }
  // Bone warrior: bronze cap, one pauldron, torn sash
  bones() {
    const { g, hip, tor, hd } = this, C = T.CylinderGeometry, B = T.BoxGeometry, bone = mat(0xd8cfae, { map: GRAIN.stone }), ink = mat(0x0c0a10), bronze = mat(0x8a5a2c, { map: GRAIN.stone }), rag = mat(0x4a2440, { side: 2 });
    const arm = s => { const a = limb(.032, .3, bone, tor, s * .21, .45, 0), f = limb(.027, .28, bone, a, 0, -.28, 0); put(f, new B(.05, .09, .06), bone, 0, -.3, 0); put(a, new T.SphereGeometry(.05, 6, 5), bone, 0, 0, 0); return [a, f] }, leg = s => { const t = limb(.04, .43, bone, hip, s * .1, 0, 0), l = limb(.034, .4, bone, t, 0, -.4, 0); put(l, new T.SphereGeometry(.052, 6, 5), bone, 0, 0, 0); put(l, new B(.08, .06, .22), bone, 0, -.45, .05); return [t, l] };
    [this.la, this.lf] = arm(1); [this.ra, this.rf] = arm(-1); [this.lt, this.ls] = leg(1); [this.rt, this.rs] = leg(-1);
    put(tor, new C(.032, .04, .55, 6), bone, 0, .25, -.03); for (let i = 0; i < 4; i++) put(tor, new T.TorusGeometry(.15 - Math.abs(i - 2) * .018, .017, 4, 10), bone, 0, .22 + i * .075, .01, Math.PI / 2 + .15).scale.y = .72; put(tor, new B(.05, .28, .02), bone, 0, .33, .115); put(tor, new B(.36, .035, .05), bone, 0, .47, 0);
    put(hip, new B(.24, .1, .13), bone, 0, .02, 0); put(hip, new C(.15, .21, .32, 7, 1, true, .5, 4.6), rag, 0, -.13, 0); put(hip, new C(.15, .15, .06, 8), bronze, 0, .06, 0).scale.z = .8;
    put(hd, new T.SphereGeometry(.115, 8, 6), bone, 0, .15, 0).scale.set(.95, 1.05, 1.1); put(hd, new B(.11, .07, .09), bone, 0, .045, .045); put(hd, new B(.09, .014, .02), ink, 0, .062, .09); put(hd, new B(.025, .03, .02), ink, 0, .1, .118);
    this.core = mat(0x30ffc0, { emissive: 0x20ffb0, emissiveIntensity: 1 }); for (const s of [1, -1]) { put(hd, new B(.05, .045, .03), ink, s * .045, .15, .103); put(hd, new B(.02, .02, .012), this.core, s * .045, .15, .12) }
    put(hd, new T.SphereGeometry(.13, 8, 5, 0, 6.3, 0, 1.35), bronze, 0, .17, -.01); put(hd, new B(.02, .1, .24), bronze, 0, .31, -.02); put(tor, new T.SphereGeometry(.1, 7, 5, 0, 6.3, 0, 1.6), bronze, .22, .47, 0);
    this.sw = blade(1, .95); this.sw.position.set(0, -.3, .02); this.sw.rotation.x = 2.15; this.sw.children[0].rotation.y = -Math.PI / 2; this.rf.add(this.sw); this.cur = P.idle.slice(); this.ph = this.t = 0; g.scale.setScalar(1.1); g.traverse(o => { if (o.isMesh) o.frustumCulled = false });
  }
  // Pitch-black double with violet eyes
  shade() {
    const m = new T.MeshStandardMaterial({ color: 0x07060d, emissive: 0x1a0a38, emissiveIntensity: .7, flatShading: true, roughness: 1 }); this.g.traverse(o => { if (o.isMesh) { o.material = m } });
    for (const s of [1, -1]) { const e = new T.Mesh(new T.BoxGeometry(.036, .016, .02), new T.MeshBasicMaterial({ color: 0xc890ff, fog: false, toneMapped: false })); e.position.set(s * .04, .135, .102); e.frustumCulled = false; this.hd.add(e) }
    const h = new T.Sprite(new T.SpriteMaterial({ map: glow, color: 0x7030ff, blending: T.AdditiveBlending, depthWrite: false, fog: false, opacity: .75 })); h.position.y = 1; h.scale.set(2.6, 3.4, 1); this.g.add(h); return this;
  }
  // s: pose name, v: ground speed, fast: blend rate
  pose(s, v, dt, fast = 12) {
    this.t += dt; let q = P[s] || P.idle;
    if ((s === 'idle' || s === 'crouch' || s === 'guard') && v > .15) {
      this.ph += dt * (3.2 + v * 1.75); q = q.slice(); const a = Math.sin(this.ph), b = Math.cos(this.ph), k = Math.min(1, v / 5), A = s === 'idle' ? .35 + .6 * k : .35;
      q[9] += a * A; q[11] -= a * A; q[10] += Math.max(0, b) * (.5 + k); q[12] += Math.max(0, -b) * (.5 + k); if (s === 'idle') { q[0] += .22 * k; q[1] = a * .16; q[3] -= a * A * .9; q[6] += a * A * .9; q[5] += .9 * k; q[8] += .9 * k; q[2] += Math.abs(b) * .05 * k }
    } else if (s === 'idle') { q = q.slice(); q[0] += Math.sin(this.t * 1.8) * .02; q[3] += Math.sin(this.t * 1.8) * .03 }
    const c = this.cur, e = 1 - Math.exp(-fast * dt); for (let i = 0; i < 14; i++) c[i] += (q[i] - c[i]) * e;
    this.hip.position.y = .9 + c[2]; this.tor.rotation.set(c[0], c[1], 0); this.la.rotation.set(-c[3], 0, c[4]); this.lf.rotation.x = -c[5]; this.ra.rotation.set(-c[6], 0, -c[7]); this.rf.rotation.x = -c[8];
    this.lt.rotation.x = -c[9]; this.ls.rotation.x = c[10]; this.rt.rotation.x = -c[11]; this.rs.rotation.x = c[12]; this.hd.rotation.x = c[13] - c[0] * .5;
  }
}
// White mouse: v runs, 'sit' rears up. tor lets cutscenes sway it like the rest
export class Mouse {
  constructor() {
    const g = this.g = new T.Group(), b = this.tor = new T.Group(), S = r => new T.SphereGeometry(r, 9, 7), fur = mat(0xffffff, { emissive: 0xb8c4d8, emissiveIntensity: .28 }), pink = mat(0xe79aa4, { emissive: 0x804048, emissiveIntensity: .3 }), ink = mat(0x14101a); g.add(b); b.position.set(0, .07, -.08); this.t = 0;
    put(b, S(.085), fur, 0, .02, .02).scale.set(.85, .85, 1.45); put(b, S(.075), fur, 0, .035, -.05).scale.set(1.05, 1, 1.1); const h = this.hd = new T.Group(); h.position.set(0, .06, .13); b.add(h);
    put(h, S(.055), fur, 0, .01, .02).scale.set(.95, .95, 1.3); put(h, S(.013), pink, 0, .005, .095); for (const s of [1, -1]) { put(h, new T.CylinderGeometry(.036, .036, .012, 9), fur, s * .042, .062, -.015, Math.PI / 2 - .2, 0, s * -.4); put(h, new T.CylinderGeometry(.024, .024, .014, 9), pink, s * .042, .062, -.011, Math.PI / 2 - .2, 0, s * -.4); put(h, S(.011), ink, s * .036, .022, .055) }
    this.feet = [[1, 1], [-1, 1], [1, -1], [-1, -1]].map(([x, z]) => put(b, new T.BoxGeometry(.026, .05, .045), pink, x * .05, -.045, z > 0 ? .11 : -.06)); this.tail = []; let p = b; for (let i = 0; i < 5; i++) { const j = new T.Group(); j.position.set(0, i ? 0 : .01, i ? -.062 : -.12); p.add(j); put(j, new T.CylinderGeometry(.011 - i * .0017, .009 - i * .0015, .068, 5), pink, 0, 0, -.032, Math.PI / 2); this.tail.push(j); p = j }
    g.scale.setScalar(1.5); g.traverse(o => { if (o.isMesh) o.frustumCulled = false });
  }
  pose(s, v, dt) {
    const t = this.t += dt, run = v > .1, up = s === 'sit' ? 1 : 0, r = this.up = (this.up || 0) + (up - (this.up || 0)) * Math.min(1, dt * 9), q = t * 26;
    this.tor.rotation.set(-r * .95 + (run ? Math.sin(q) * .1 : 0), 0, 0); this.tor.position.y = .07 + r * .05 + (run ? Math.abs(Math.sin(q)) * .025 : 0); this.hd.rotation.set(r * .8 + Math.sin(t * 13) * .03, Math.sin(t * 1.7) * .25 * r, 0);
    this.feet.forEach((f, i) => f.position.z = (i < 2 ? .11 : -.06) + (run ? Math.sin(q + (i % 3 ? 3.1 : 0)) * .035 : 0)); this.tail.forEach((j, i) => { j.rotation.y = Math.sin(t * (run ? 14 : 2.5) - i * .8) * .22; j.rotation.x = i ? .1 : r * .9 });
  }
}
// Robed cast for cutscenes: same rig, skirt instead of legs
export class Robed extends Actor {
  constructor(kind) {
    super(kind); const bad = kind === 'usurper', { hip, tor, hd } = this, C = T.CylinderGeometry, B = T.BoxGeometry, S = (r, ...o) => new T.SphereGeometry(r, 8, 6, ...o);
    const robe = mat(bad ? 0x3a2560 : 0xa8456b), over = mat(bad ? 0x1c1430 : 0xeadfce, { side: 2 }), gold = mat(0xc79a3a, { map: GRAIN.stone }), skin = mat(bad ? 0x9c7358 : 0xb9805a, { map: null }), hair = mat(bad ? 0x8d8a90 : 0x35201c), ink = mat(0x1d1a24), white = mat(0xe9e4d8), gem = mat(bad ? 0x9a40ff : 0x40c8b0, { emissive: bad ? 0x7a20ff : 0x20a890, emissiveIntensity: .7 });
    this.skirt = put(hip, lathe(bad ? [[.36, -.88], [.3, -.5], [.2, -.1], [.17, .08]] : [[.38, -.88], [.27, -.5], [.17, -.1], [.13, .08]], 12), robe, 0, 0, 0); put(this.skirt, new C(bad ? .36 : .375, bad ? .368 : .388, .06, 12, 1, true), gold, 0, -.85, 0);
    put(tor, new C(bad ? .2 : .155, bad ? .17 : .12, .5, 9), robe, 0, .26, 0).scale.z = .7; put(tor, new C(bad ? .185 : .135, bad ? .185 : .135, .07, 9), gold, 0, .04, 0).scale.z = .8; put(tor, new C(.045, .055, .12, 6), skin, 0, .54, 0);
    for (const [a, f, x] of [[this.la, this.lf, 1], [this.ra, this.rf, -1]]) { a.position.x = x * (bad ? .23 : .17); put(a, new C(.065, .06, .3, 7), robe, 0, -.14, 0); put(a, S(.075), robe, 0, 0, 0); put(f, new C(.055, bad ? .12 : .09, .24, 7, 1, true), over, 0, -.13, 0); put(f, S(.042), skin, 0, -.29, 0) }
    put(hd, S(.108), skin, 0, .12, 0).scale.set(.92, 1.2, 1); put(hd, new B(.022, .045, .035), skin, 0, .108, .108); for (const s of [1, -1]) { put(hd, new B(.032, .018, .012), white, s * .04, .135, .096, 0, s * .3); put(hd, new B(.013, .018, .014), ink, s * .038, .135, .099); put(hd, new B(.044, .012, .02), bad ? ink : hair, s * .041, .16, .096, 0, s * .3, s * (bad ? .35 : .1)) }
    if (bad) {
      put(tor, new C(.3, .15, .24, 10, 1, true, 1.15, 2 * Math.PI - 2.3), over, 0, .57, -.04); put(tor, new C(.24, .42, 1.25, 10, 1, true, 1.7, 2 * Math.PI - 3.4), over, 0, -.1, -.03); for (const s of [1, -1]) { put(tor, new C(.05, .15, .12, 6), gold, s * .24, .5, 0, 0, 0, s * -.5); put(tor, new B(.03, .44, .02), gold, s * .06, .27, .125, .06) }
      put(hd, new C(.085, .02, .2, 6), hair, 0, -.02, .05, -.15); put(hd, S(.115, 0, 6.3, 0, 1.6), hair, 0, .14, -.02, -.4); put(hd, new C(.14, .118, .08, 9, 1, true), mat(0xc79a3a, { map: GRAIN.stone, side: 2 }), 0, .235, 0); for (let i = 0; i < 7; i++) put(hd, new C(0, .026, i ? .1 : .17, 4), gold, Math.sin(i * .898) * .13, i ? .32 : .35, Math.cos(i * .898) * .13); put(hd, new T.OctahedronGeometry(.028), gem, 0, .24, .135); put(tor, new T.OctahedronGeometry(.045), gem, 0, .43, .15); this.g.scale.setScalar(1.13);
      this.core = gem; this.sw = blade(1, 1.02); this.sw.position.set(0, -.3, .02); this.sw.rotation.x = 2.15; this.sw.children[0].rotation.y = -Math.PI / 2; this.sw.visible = false; this.rf.add(this.sw);
    } else {
      put(tor, new C(.175, .15, .16, 9, 1, true), over, 0, .43, 0).scale.z = .72; put(hip, new B(.13, .66, .02), over, 0, -.4, .23, -.17); put(hd, S(.124, 0, 6.3, 0, 1.75), hair, 0, .145, -.02, -.45); put(hd, new B(.17, .2, .08), hair, 0, .06, -.085);
      for (let i = 0; i < 4; i++) put(tor, S(.055 - i * .005), i === 3 ? gold : hair, 0, .5 - i * .085, -.135 - i * .008); put(hd, new T.TorusGeometry(.116, .012, 4, 12), gold, 0, .19, 0, Math.PI / 2 - .12); put(hd, new T.OctahedronGeometry(.024), gem, 0, .2, .122); this.g.scale.setScalar(.96);
    }
    this.g.traverse(o => { if (o.isMesh) o.frustumCulled = false });
  }
  pose(...a) { super.pose(...a); const k = this.hip.position.y / .9; this.skirt.scale.set(1.5 - k * .5, k, 1.5 - k * .5) }
}
