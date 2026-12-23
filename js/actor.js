import * as T from 'three';
import { blade, mat as base, mesh, GRAIN } from './world.js';
const mat = (color, o) => base(color, { map: GRAIN.cloth, ...o });
// pose: lean, twist, hipY, L arm(fwd,out,elbow), R arm, L thigh, knee, R thigh, knee, head
const P = {
  idle: [.02,0,0, .05,.12,.15, .05,.12,.15, 0,.03,0,.03, 0], crouch: [.75,0,-.38, .5,.2,.7, .4,.2,.7, 1.35,1.9,.7,1.8, -.5],
  up: [.1,0,0, 1.1,.5,.3, .7,.6,.4, .9,1.1,.1,.5, 0], leap: [.28,0,0, 1.3,.3,.3, -.7,.4,.5, 1.25,.35,-.85,.35, -.1], fall: [.1,0,0, 1.7,.7,.4, 1.6,.8,.4, .5,.7,.15,.5, .2],
  hang: [0,0,0, 3.05,.08,.1, 3.05,-.02,.1, .1,.15,.02,.25, -.3], climb: [.7,0,-.1, 1.5,.35,.5, 1.3,.35,.6, 1.4,1.7,.2,.6, -.3],
  guard: [.12,-.35,-.08, .25,.5,.9, .85,.1,.75, .5,.45,-.3,.35, 0], wind: [-.05,-.8,-.08, .6,.5,.8, 2.5,.35,1.2, .35,.4,-.35,.4, 0], slash: [.35,.65,-.16, -.3,.5,.6, 1.25,-.3,.1, .95,.7,-.65,.2, -.1],
  parry: [-.05,-.2,-.08, .5,.4,1.1, 1.5,-.25,1.2, .3,.4,-.35,.4, 0], hurt: [-.35,.3,-.06, .7,.7,.5, .5,.8,.4, .35,.5,-.25,.3, .3], dead: [.2,.2,-.72, .6,1,.3, .3,1.2,.2, 1.5,.5,1.2,.9, .4], take: [.8,.2,-.25, .1,.3,.4, 1.4,0,.1, .9,1.2,.1,.7, -.1]
};
const limb = (r, l, m, p, x, y, z) => { const j = new T.Group(), c = mesh(new T.CapsuleGeometry(r, l - r, 2, 7), m); c.position.y = -l / 2; j.add(c); j.position.set(x, y, z); p.add(j); return j };
const put = (p, geo, m, x, y, z, rx = 0, ry = 0, rz = 0) => { const o = mesh(geo, m); o.position.set(x, y, z); o.rotation.set(rx, ry, rz); p.add(o); return o };
const lathe = (a, n = 8) => new T.LatheGeometry(a.map(p => new T.Vector2(...p)), n);
export class Actor {
  constructor(kind) {
    const w = this.kind = kind, W = w === 'guard', g = this.g = new T.Group(), hip = this.hip = new T.Group(), tor = this.tor = new T.Group(), hd = this.hd = new T.Group();
    g.add(hip); hip.add(tor); tor.add(hd); hd.position.y = .56;
    const gold = mat(0xb98f35, { map: GRAIN.stone }), red = mat(0xb3182a), coat = W ? red : mat(0xd08a2a), dark = mat(W ? 0x5e1220 : 0x2a2a38), skin = mat(W ? 0xa8704a : 0xb9784f, { map: null }), boot = mat(W ? 0x33222a : 0x2b2024), ink = mat(0x1d1a24), white = mat(0xe9e4d8);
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
      put(hip, new C(.24, .34, .34, 10, 1, true), mat(0xb3182a, { side: 2 }), 0, -.12, 0).scale.z = .85; put(hip, new T.TorusGeometry(.235, .035, 4, 10), gold, 0, .05, 0, Math.PI / 2).scale.y = .85;
      // Ruby flares before a cut
      this.core = mat(0xff3040, { emissive: 0xff1a1a, emissiveIntensity: 1 }); put(tor, new T.OctahedronGeometry(.055), this.core, 0, .34, .29); put(hd, new T.OctahedronGeometry(.035), this.core, 0, .27, .16);
      put(hd, S(.12), skin, 0, .12, 0).scale.y = 1.15; put(hd, S(.095), ink, 0, .04, .045); put(hd, new T.TorusGeometry(.125, .05, 5, 10), coat, 0, .22, 0, Math.PI / 2); put(hd, S(.13, 0, 6.3, 0, 1.57), gold, 0, .23, 0); put(hd, new C(.004, .025, .16, 8), gold, 0, .42, 0);
      for (const s of [1, -1]) { put(hd, S(.015), ink, s * .045, .135, .112); put(tor, S(.12), gold, s * .3, .47, 0).scale.y = .8 } g.scale.setScalar(1.12);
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
