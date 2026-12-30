import * as T from 'three';
const { PI, acos, max, min } = Math, clamp1 = x => max(-1, min(1, x)), angle = (a, b) => acos(clamp1(a.dot(b) / (a.length() * b.length() || 1))), Qa = new T.Quaternion(), Qb = new T.Quaternion();
// Two bones reach for a point. bend: knees 1, elbows -1. end: a bone, or a point on the second
const A = Array.from({ length: 8 }, () => new T.Vector3()), P1 = new T.Quaternion(), P2 = new T.Quaternion();
export function limb(up, lo, end, t, bend) {
  const a = up.getWorldPosition(A[0]), b = lo.getWorldPosition(A[1]), c = end.isVector3 ? A[2].copy(end).applyMatrix4(lo.matrixWorld) : end.getWorldPosition(A[2]), lab = a.distanceTo(b), lcb = b.distanceTo(c), lat = max(.12, min(lab + lcb - .0008, a.distanceTo(t))); up.getWorldQuaternion(P1); lo.getWorldQuaternion(P2);
  const ac = A[3].subVectors(c, a), ab = A[4].subVectors(b, a), ba = A[5].subVectors(a, b), bc = A[6].subVectors(c, b), axis = A[7].set(1, 0, 0).applyQuaternion(P2).multiplyScalar(bend), k0 = PI - angle(ba, bc), k1 = PI - acos(clamp1((lab * lab + lcb * lcb - lat * lat) / (2 * lab * lcb)));
  // open or close the joint, then swing the whole limb on to the target
  lo.quaternion.premultiply(Qa.setFromAxisAngle(ab.copy(axis).applyQuaternion(Qb.copy(P1).invert()), k1 - k0)); up.updateMatrixWorld(true); const c2 = end.isVector3 ? ac.copy(end).applyMatrix4(lo.matrixWorld) : end.getWorldPosition(ac); c2.sub(a); ba.subVectors(t, a); Qa.setFromUnitVectors(c2.normalize(), ba.normalize()); up.quaternion.copy(up.parent.getWorldQuaternion(Qb).invert().multiply(Qa).multiply(P1)); up.updateMatrixWorld(true);
}
