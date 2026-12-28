import * as T from 'three';
import { K, mat, LOW } from './mat.js';
import { rock } from './world.js';
// SI units throughout: metres, kilograms, seconds
export const G = 9.81; const V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z), { abs, min, max, hypot, random: rnd } = Math;
let W = null; export const place = w => { W = w };
const solid = (x, y, z) => !!W && W.hit(x, y, z, .01, .01), floor = (x, y, z) => W ? W.ground(x, y, z, .01) : 0;
// Verlet point against floors and walls; f: friction kept per contact
const settle = (p, o, r, f) => { if (solid(p.x, o.y, o.z)) p.x = o.x; if (solid(p.x, o.y, p.z)) p.z = o.z; const g = floor(p.x, max(p.y, o.y) + .3, p.z) + r; if (p.y < g) { p.y = g; if (o.y < g - .3) o.y = g; o.x += (p.x - o.x) * f; o.z += (p.z - o.z) * f; o.y = p.y } };

// Ragdoll: joints as points, bones as rods, knees and elbows as hinges
const J = { pel: 'hip', nk: 'hd', hd: ['hd', .2], ls: 'la', le: 'lf', lh: ['lh', -.08], rs: 'ra', re: 'rf', rh: ['rh', -.08], lp: 'lt', lk: 'ls', lf: 'lo', rp: 'rt', rk: 'rs', rf: 'ro' }, RODS = [['pel', 'lp'], ['pel', 'rp'], ['lp', 'rp'], ['pel', 'nk'], ['nk', 'ls'], ['nk', 'rs'], ['ls', 'rs'], ['pel', 'ls', .7], ['pel', 'rs', .7], ['lp', 'ls', .25], ['rp', 'rs', .25], ['lp', 'nk', .5], ['rp', 'nk', .5], ['nk', 'hd'], ['hd', 'ls', .15], ['hd', 'rs', .15], ['ls', 'le'], ['le', 'lh'], ['rs', 're'], ['re', 'rh'], ['lp', 'lk'], ['lk', 'lf'], ['rp', 'rk'], ['rk', 'rf']], APART = [['ls', 'lh', .26], ['rs', 'rh', .26], ['lp', 'lf', .36], ['rp', 'rf', .36], ['lk', 'rk', .17], ['lf', 'rf', .14], ['lh', 'pel', .2], ['rh', 'pel', .2], ['hd', 'pel', .55], ['lk', 'nk', .42], ['rk', 'nk', .42]], RAD = { pel: .11, nk: .09, hd: .1, ls: .07, rs: .07, lp: .09, rp: .09 }, a = V(), b = V(), c = V(), qa = new T.Quaternion(), qb = new T.Quaternion(), qc = new T.Quaternion(), mm = new T.Matrix4(), DN = V(0, -1, 0);
export class Ragdoll {
  // hit: velocity of the killing blow; run: velocity the body already had
  constructor(A, hit, run) { this.A = A; this.t = 0; this.p = {}; this.o = {}; A.g.updateMatrixWorld(true); for (const k in J) { const [n, y] = [].concat(J[k]), p = this.p[k] = A[n].localToWorld(V(0, y || 0, 0)), h = max(0, (p.y - A.g.position.y) / 1.5), j = () => (rnd() - .5) * .5; this.o[k] = p.clone().addScaledVector(run, -1 / 120).addScaledVector(hit, -h * h / 120).add(V(j(), j() * .3, j()).multiplyScalar(1 / 120)) } this.d = RODS.map(([i, j]) => this.p[i].distanceTo(this.p[j])); this.s = A.g.scale.x }
  step(dt) {
    if (this.t > 6) return; this.t += dt; const { p, o, s } = this, n = 2, h = dt / n, damp = .996, fr = Object.keys(p);
    for (let q = 0; q < n; q++) {
      for (const k of fr) { const P = p[k], O = o[k]; a.copy(P); P.x += (P.x - O.x) * damp; P.y += (P.y - O.y) * damp - G * h * h; P.z += (P.z - O.z) * damp; O.copy(a) }
      for (let i = 0; i < 7; i++) {
        RODS.forEach(([i, j, k = 1], n) => { const A = p[i], B = p[j]; a.subVectors(B, A); const l = a.length() || 1e-6; a.multiplyScalar((l - this.d[n]) / l * .5 * k); A.add(a); B.sub(a) }); for (const [i, j, m] of APART) { const A = p[i], B = p[j]; a.subVectors(B, A); const l = a.length() || 1e-6; if (l < m * s) { a.multiplyScalar((l - m * s) / l * .5); A.add(a); B.sub(a) } }
        a.subVectors(p.lp, p.rp); b.subVectors(p.nk, p.pel); c.crossVectors(a, b).normalize(); for (const [A, K, B, S] of [['lp', 'lk', 'lf', 1], ['rp', 'rk', 'rf', 1], ['ls', 'le', 'lh', -1], ['rs', 're', 'rh', -1]]) { a.addVectors(p[A], p[B]).multiplyScalar(-.5).add(p[K]); const d = a.dot(c) * S; if (d < 0) { p[K].addScaledVector(c, -d * S * .5); p[A].addScaledVector(c, d * S * .25); p[B].addScaledVector(c, d * S * .25) } }
        for (const k of fr) settle(p[k], o[k], (RAD[k] || .045) * s, .32)
      }
    }
  }
  apply() {
    const { A, p } = this, world = (n, q) => { A[n].parent.getWorldQuaternion(qc); A[n].quaternion.copy(qc.invert().multiply(q)); A[n].updateWorldMatrix(false, false) }, frame = (r, u, q) => { a.copy(r).normalize(); c.crossVectors(a, u).normalize(); b.crossVectors(c, a); return q.setFromRotationMatrix(mm.makeBasis(a, b, c)) }, R = V().subVectors(p.lp, p.rp), S = V().subVectors(p.ls, p.rs), U = V().subVectors(p.nk, p.pel);
    A.g.updateWorldMatrix(true, false); A.hip.position.copy(A.g.worldToLocal(a.copy(p.pel))); frame(R, U, qa); world('hip', qa); frame(S, U, qb); world('tor', qa.slerp(qb, .5)); world('ch', qb); const aim = (n, from, to) => { A[n].parent.getWorldQuaternion(qa); a.copy(DN).applyQuaternion(qa); b.subVectors(p[to], p[from]).normalize(); world(n, qb.setFromUnitVectors(a, b).multiply(qa)) };
    A.ch.getWorldQuaternion(qa); a.set(0, 1, 0).applyQuaternion(qa); b.subVectors(p.hd, p.nk).normalize(); world('hd', qb.setFromUnitVectors(a, b).multiply(qa)); aim('la', 'ls', 'le'); aim('lf', 'le', 'lh'); aim('ra', 'rs', 're'); aim('rf', 're', 'rh'); aim('lt', 'lp', 'lk'); aim('ls', 'lk', 'lf'); aim('rt', 'rp', 'rk'); aim('rs', 'rk', 'rf'); for (const n of ['lo', 'ro']) A[n].rotation.set(.35, 0, 0); for (const n of ['lh', 'rh']) A[n].rotation.set(0, 0, 0);
  }
}

// Cloth: pinned top row, stretch and shear rods, air drag, pushed out by spheres
export class Cloth {
  // pin(i / nx) and balls() answer in world space; mesh.parent may move
  constructor(nx, ny, w, h, o) {
    Object.assign(this, { nx, ny, h, w, flare: 1, wind: .35, ...o }); const n = (nx + 1) * (ny + 1), g = new T.BufferGeometry(), r = [], ix = []; this.n = n; this.P = Array.from({ length: n }, () => V()); this.O = Array.from({ length: n }, () => V());
    for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) { r.push((i / nx - .5) * w * (1 + (this.flare - 1) * j / ny), -j / ny * h, 0); if (i < nx && j < ny) { const a = i + j * (nx + 1), b = a + nx + 1; ix.push(a, b, a + 1, a + 1, b, b + 1) } } this.rest = r; g.setAttribute('position', new T.Float32BufferAttribute(r.slice(), 3)); g.setAttribute('rest', new T.Float32BufferAttribute(r, 3)); g.setAttribute('color', new T.Float32BufferAttribute(new Float32Array(n * 3).fill(1), 3)); g.setIndex(ix); g.computeVertexNormals(); this.rods = []; const id = (i, j) => i + j * (nx + 1), add = (a, b, k) => this.rods.push([a, b, hypot(r[a * 3] - r[b * 3], r[a * 3 + 1] - r[b * 3 + 1]), k]);
    for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) { if (j) add(id(i, j - 1), id(i, j), 1); if (i && j) add(id(i - 1, j), id(i, j), .8); if (i && j) { add(id(i - 1, j - 1), id(i, j), .3); add(id(i, j - 1), id(i - 1, j), .3) } if (j > 1) add(id(i, j - 2), id(i, j), .15) }
    if (o.paint) for (let i = 0; i < n; i++) { const c = o.paint(r[i * 3] / w + .5, -r[i * 3 + 1] / h); g.attributes.color.setXYZ(i, c.r, c.g, c.b) } this.mesh = new T.Mesh(g, o.mat); this.mesh.castShadow = this.mesh.receiveShadow = true; this.mesh.frustumCulled = false; this.t = rnd() * 99; this.live = false;
  }
  reset() { for (let i = 0; i < this.n; i++) { const j = i / (this.nx + 1) | 0; this.pin((i % (this.nx + 1)) / this.nx, this.P[i]); this.P[i].y -= j / this.ny * this.h; this.O[i].copy(this.P[i]) } this.live = true }
  step(dt) {
    const { P, O, nx, n } = this; dt = min(dt, 1 / 40); if (!this.live) this.reset(); this.pin(.5, a); if (a.distanceTo(b.copy(P[nx >> 1])) > .9) this.reset(); this.t += dt; const wd = this.wind, t = this.t, B = this.balls?.() || [];
    for (let i = 0; i <= nx; i++) { this.pin(i / nx, P[i]); O[i].copy(P[i]) } for (let i = nx + 1; i < n; i++) { const p = P[i], o = O[i], f = wd * (Math.sin(t * 1.3 + p.x * 2 + p.y) * .6 + Math.sin(t * 2.9 + p.z * 3 + i * .3) * .4); a.copy(p); p.x += (p.x - o.x) * .975 + (this.dir ? this.dir.x * f : f * .5) * dt * dt * 2; p.y += (p.y - o.y) * .985 - G * dt * dt; p.z += (p.z - o.z) * .975 + (this.dir ? this.dir.z * f : f * .5) * dt * dt * 2; o.copy(a) }
    for (let q = 0; q < 6; q++) { for (const [i, j, l, k] of this.rods) { const A = P[i], C = P[j]; a.subVectors(C, A); const d = a.length() || 1e-6; a.multiplyScalar((d - l) / d * k); if (i <= nx) { if (j > nx) C.sub(a) } else { A.addScaledVector(a, .5); C.addScaledVector(a, -.5) } } for (const [s, r] of B) for (let i = nx + 1; i < n; i++) { a.subVectors(P[i], s); const d = a.length(); if (d < r) P[i].addScaledVector(a, (r - d) / (d || 1e-6)) } if (this.wall) for (let i = nx + 1; i < n; i++) { const d = (P[i].x - this.wall.x) * this.dir.x + (P[i].z - this.wall.z) * this.dir.z; if (d < .03) { P[i].x += this.dir.x * (.03 - d); P[i].z += this.dir.z * (.03 - d) } } }
    if (!this.wall) for (let i = nx + 1; i < n; i++) { const g = floor(P[i].x, P[i].y + .5, P[i].z) + .015; if (P[i].y < g && P[i].y > g - .5) { P[i].y = g; O[i].lerp(P[i], .5) } }
    const m = this.mesh, p = m.geometry.attributes.position; m.parent.updateWorldMatrix(true, false); mm.copy(m.parent.matrixWorld).invert(); for (let i = 0; i < n; i++) { a.copy(P[i]).applyMatrix4(mm); p.setXYZ(i, a.x, a.y, a.z) } p.needsUpdate = true; m.geometry.computeVertexNormals();
  }
}

// Rigid boxes: impulses at the corners, Coulomb friction, sleep
const cr = V(), rr = V(), vc = V(), nn = V(), tt = V(), jj = V(), XX = [V(1, 0, 0), V(0, 0, 1)];
export class Bodies {
  constructor(scene) { this.scene = scene; this.b = []; this.cap = LOW ? 60 : 140; const m = this.rocks = new T.InstancedMesh(rock, mat(0xffffff, { k: K.grain, s: 2 }), this.cap); m.instanceColor = new T.InstancedBufferAttribute(new Float32Array(this.cap * 3).fill(1), 3); m.castShadow = m.receiveShadow = true; m.frustumCulled = false; m.count = this.cap; mm.makeScale(0, 0, 0); for (let i = 0; i < this.cap; i++) m.setMatrixAt(i, mm); this.at = 0; this.slot = []; scene.add(m) }
  clear() { this.b = []; mm.makeScale(0, 0, 0); for (let i = 0; i < this.cap; i++) this.rocks.setMatrixAt(i, mm); this.rocks.instanceMatrix.needsUpdate = true; this.slot = [] }
  // half [x, y, z], mass m, offset of the mesh origin in body space
  add(o) { const [x, y, z] = o.half, m = o.m || 1, b = { p: V(), q: new T.Quaternion(), v: V(), w: V(), e: .28, f: .55, off: V(), z: 0, ...o, im: 1 / m, ii: V(3 / (m * (y * y + z * z)), 3 / (m * (x * x + z * z)), 3 / (m * (x * x + y * y))) }; this.b.push(b); return b }
  drop(b) { const i = this.b.indexOf(b); if (i >= 0) this.b.splice(i, 1) }
  chips(x, y, z, n, s, color, v = 2.5, spread = .5, thin = 1) { const c = new T.Color(color); while (n--) { const i = this.at = (this.at + 1) % this.cap; if (this.slot[i]) this.drop(this.slot[i]); const k = s * (.35 + rnd() * .9), h = [k * (.8 + rnd() * .6), k * (.5 + rnd() * .4) * thin, k * (.7 + rnd() * .5)]; this.rocks.instanceColor.setXYZ(i, ...c.clone().multiplyScalar(.8 + rnd() * .4).toArray()); this.slot[i] = this.add({ i, sc: V(...h).multiplyScalar(1.15), half: h.map(q => q * .42), m: max(.02, h[0] * h[1] * h[2] * 2400), p: V(x + (rnd() - .5) * spread * 2, y + rnd() * .15, z + (rnd() - .5) * spread * 2), v: V((rnd() - .5) * v, rnd() * v * .9, (rnd() - .5) * v), w: V(rnd() - .5, rnd() - .5, rnd() - .5).multiplyScalar(16) }) } this.rocks.instanceColor.needsUpdate = true }
  kick(b, P, r, I) { b.v.addScaledVector(I, b.im); jj.crossVectors(r, I).applyQuaternion(qa.copy(b.q).invert()).multiply(b.ii).applyQuaternion(b.q); b.w.add(jj); b.z = 0 }
  hit(b, n, depth) { vc.crossVectors(b.w, rr).add(b.v); const vn = vc.dot(n); if (depth > 0) b.p.addScaledVector(n, depth * .55); if (vn >= 0) return 0; cr.crossVectors(rr, n).applyQuaternion(qa.copy(b.q).invert()).multiply(b.ii).applyQuaternion(b.q).cross(rr); const k = b.im + max(0, cr.dot(n)), j = -(1 + (vn < -.6 ? b.e : 0)) * vn / k; tt.copy(vc).addScaledVector(n, -vn); const s = tt.length(); jj.copy(n).multiplyScalar(j); if (s > 1e-4) jj.addScaledVector(tt, -min(b.f * j, s / k) / s); this.kick(b, null, rr, V().copy(jj)); return -vn }
  step(dt) {
    let dirty = false; for (const b of [...this.b]) { if (b.z > .6) continue; let slam = 0, touch = false; for (let s = 0; s < 2; s++) { const h = dt / 2; b.v.y -= G * h; b.v.multiplyScalar(.9992); b.w.multiplyScalar(touch ? .985 : .998); b.w.clampLength(0, 30); b.p.addScaledVector(b.v, h); qb.set(b.w.x * h / 2, b.w.y * h / 2, b.w.z * h / 2, 0).multiply(b.q); b.q.set(b.q.x + qb.x, b.q.y + qb.y, b.q.z + qb.z, b.q.w + qb.w).normalize();
      for (let i = 0; i < 8; i++) { rr.set(i & 1 ? b.half[0] : -b.half[0], i & 2 ? b.half[1] : -b.half[1], i & 4 ? b.half[2] : -b.half[2]).applyQuaternion(b.q); const x = b.p.x + rr.x, y = b.p.y + rr.y, z = b.p.z + rr.z, g = floor(x, max(y, b.p.y) + .12, z); if (y < g + .001 && g > -50) { touch = true; slam = max(slam, this.hit(b, nn.set(0, 1, 0), min(.12, g - y))) } else if (solid(x, y + .02, z)) { const ax = !solid(b.p.x, y + .02, z) ? 0 : !solid(x, y + .02, b.p.z) ? 1 : -1; if (ax >= 0) { nn.copy(XX[ax]).multiplyScalar(Math.sign(ax ? b.p.z - z : b.p.x - x) || 1); slam = max(slam, this.hit(b, nn, .012)) } } } }
      const e = b.v.lengthSq() + b.w.lengthSq() * .02; b.z = touch && e < .03 ? b.z + dt : 0; if (b.life !== undefined && (b.life -= dt) < 0) this.drop(b); if (slam > 1.2) b.on?.(slam, b); this.draw(b); dirty = true } if (dirty) this.rocks.instanceMatrix.needsUpdate = true;
  }
  draw(b) { if (b.mesh) { b.mesh.quaternion.copy(b.q); b.mesh.position.copy(b.off).applyQuaternion(b.q).add(b.p) } else { mm.compose(b.p, b.q, b.sc); this.rocks.setMatrixAt(b.i, mm) } }
  // A walker shoulders loose things aside; v is his velocity
  shove(P, v, r = .3) { for (const b of this.b) { const dx = b.p.x - P.x, dz = b.p.z - P.z, d = hypot(dx, dz), R = r + max(b.half[0], b.half[2]); if (d > R || b.p.y < P.y - .1 || b.p.y > P.y + 1.7) continue; const nx = dx / (d || 1), nz = dz / (d || 1), sp = v.x * nx + v.z * nz - (b.v.x * nx + b.v.z * nz); if (sp > .1) { rr.set(0, min(b.half[1] * .7, .5), 0); this.kick(b, null, rr, V(nx, .05, nz).multiplyScalar(min(sp * .9 / b.im, sp * 24))) } if (d < R - .05) { b.p.x += nx * (R - d) * .15; b.p.z += nz * (R - d) * .15; b.z = 0 } } }
}
