// Everything a body does here that is not walking: scooters, animal backs, trees, water, and showing off.
import * as THREE from 'three';
import { reach, leg, grip, dims, face, sit, ss, mix, clamp } from './motion.js';
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z),
  { sin, cos, min, max, abs, PI, floor, sqrt } = Math,
  TAU = PI * 2,
  S = ['L', 'R'],
  a1 = V(),
  a2 = V(),
  a3 = V(),
  a4 = V(),
  P = V(),
  P2 = V(),
  Q = new THREE.Quaternion();
const fr = (x) => x - floor(x),
  K_ = (p) => 1 / (p.g.scale.x || 1);
// where a shoulder is right now, and how the chest is turned
function shoulder(p, s) {
  const D = dims(p),
    d = D[s],
    b = p.b;
  P.copy(d.sh)
    .sub(D.chest)
    .applyQuaternion(b.chest.quaternion)
    .add(b.chest.position)
    .applyQuaternion(b.spine.quaternion)
    .add(b.spine.position)
    .applyQuaternion(b.hips.quaternion)
    .add(b.hips.position);
  Q.copy(b.hips.quaternion).multiply(b.spine.quaternion).multiply(b.chest.quaternion);
  return d;
}
// ---- scooter. down: 0 both feet on the board, 1 left foot on the road
export function scoot(p, down = 0, lean = 0.1) {
  sit(p, { seat: 0.795, floor: 0.325, foot: 0.37, open: 0.05, wheel: [0.262, 1.06, 0.47], lean });
  if (down > 0.01) {
    const K = K_(p),
      d = ss(0, 1, down);
    leg(p, 'L', mix(0.105, 0.3, d) * K, mix(0.42, 0.1, d) * K, mix(0.37, 0.16, d) * K, mix(0.05, 0.3, d), 0, 0);
  }
  for (const s of S) grip(p, s, 1.15, 1.35, 0.8);
}
// ---- on somebody's back. y: top of the back, w: ankles apart, dy and z: ankle height and how far ahead
export function astride(p, o) {
  const b = p.b,
    K = K_(p),
    l = o.lean || 0,
    r = o.roll || 0,
    h = (o.y + (o.bob || 0)) * K + 0.1;
  b.hips.rotation.set(l * 0.45, o.sway || 0, r);
  b.hips.position.set(0, h, 0);
  b.spine.rotation.set(l * 0.35 + 0.03, -(o.sway || 0) * 0.5, -r * 0.6);
  b.chest.rotation.set(l * 0.3, -(o.sway || 0) * 0.5, -r * 0.4);
  for (const [i, s] of S.entries()) {
    const k = i ? -1 : 1;
    leg(p, s, k * o.w * K, (o.dy + (o.bob || 0) * 0.6) * K, o.z * K, k * o.out, o.toe ?? 0.05, 0);
    if (o.wave && i) continue;
    a1.set(k * o.hold[0], o.hold[1] + (o.bob || 0), o.hold[2]).multiplyScalar(K);
    reach(p, s, a1, a2.set(k * 0.9, -0.55, -0.35), a3.set(-k * 0.25, -0.45, 1), a4.set(-k * 0.35, -1, -0.25));
    grip(p, s, 0.75, 0.95, 0.5);
  }
  if (o.wave) hail(p, 'R', o.t);
  face(p, 0, -l * 0.95);
}
// one arm up, hand waving
export function hail(p, s, t, big = 1, up = 1) {
  const k = s === 'L' ? 1 : -1,
    w = sin(t * 8.5) * 0.5 + sin(t * 4.2) * 0.12;
  shoulder(p, s);
  a1.set(k * (0.27 - 0.07 * up + 0.1 * w * big), 0.27 + 0.17 * up + 0.02 * w, 0.17 - 0.07 * up)
    .applyQuaternion(Q)
    .add(P);
  reach(
    p,
    s,
    a1,
    a2.set(k * 1, -0.35, 0.15).applyQuaternion(Q),
    a3.set(k * (0.1 + 0.55 * w) * big, 1, 0.06).applyQuaternion(Q),
    a4.set(-k * 0.1, -0.08, 1).applyQuaternion(Q),
  );
  grip(p, s, 0.06, 0.1, 0.05);
}
// ---- water. W: height of the surface in the swimmer's own space, k: 0 treading, 1 swimming, c: 1 front crawl, 0 breaststroke
const BR = [
    [0, 0.07, 0.6, 0.13],
    [0.3, 0.46, 0.36, 0.14],
    [0.48, 0.2, 0.02, 0.26],
    [0.6, 0.09, 0.1, 0.24],
    [0.8, 0.06, 0.6, 0.12],
    [1, 0.07, 0.6, 0.13],
  ],
  KICK = [
    [0, 0.05, 0.1, 0.03],
    [0.42, 0.1, 0.25, 0.05],
    [0.62, 0.95, 1.95, 0.42],
    [0.74, 0.55, 0.8, 0.62],
    [0.84, 0.02, 0.08, 0.12],
    [1, 0.05, 0.1, 0.03],
  ];
const keys = (T, u, i) => {
  let j = 0;
  while (j < T.length - 2 && u > T[j + 1][0]) j++;
  return mix(T[j][i], T[j + 1][i], ss(T[j][0], T[j + 1][0], u));
};
export function swim(p, o) {
  const b = p.b,
    K = K_(p),
    { k, c, ph, t } = o,
    W = o.W * K,
    u = fr(ph / TAU),
    br = 1 - c,
    lift = br * ss(0.3, 0.52, u) * (1 - ss(0.6, 0.82, u)),
    roll = -0.55 * c * k * sin(ph),
    pit = mix(0.1 + 0.03 * sin(t * 2.1), mix(1.32 - 0.2 * lift, 1.42, c), k);
  b.hips.rotation.set(pit, roll * 0.65, 0);
  b.hips.position.set(0, mix(W - 0.52 + 0.015 * sin(t * 2.9), W - mix(0.155 + 0.02 * lift, 0.115, c) + 0.012 * sin(ph * 2), k), -0.36 * k);
  b.spine.rotation.set(-0.05 * k - 0.09 * lift * k, roll * 0.15, 0);
  b.chest.rotation.set(-0.08 * k - 0.1 * lift * k, roll * 0.2, 0);
  for (const [i, s] of S.entries()) {
    const e = i ? -1 : 1,
      T = b['th' + s].rotation,
      Z = b['sh' + s].rotation,
      F = b['fo' + s].rotation;
    const fl = ph * 3 + i * PI,
      cx = 0.04 + 0.3 * sin(fl),
      cs = 0.14 + 0.24 * max(0, sin(fl - 1.1)),
      bx = -keys(KICK, u, 1),
      bs = keys(KICK, u, 2),
      bz = keys(KICK, u, 3),
      tx = -0.62 + 0.22 * sin(t * 4.4 + i * PI),
      ts = 0.85 + 0.45 * sin(t * 4.4 + i * PI + 1.3),
      tz = 0.34 + 0.1 * cos(t * 4.4 + i * PI);
    T.set(mix(tx, mix(bx, cx, c), k), mix(e * 0.25, mix(e * 0.35 * bz, 0, c), k), e * mix(tz, mix(bz, 0.03, c), k));
    Z.set(mix(ts, mix(bs, cs, c), k), 0, 0);
    const flex = br * ss(0.5, 0.62, u) * (1 - ss(0.7, 0.8, u));
    F.set(mix(0.35, 0.75 - 1.1 * flex, k), 0, 0);
    b['to' + s].rotation.set(0, 0, 0);
    // arms: where the hand is in the chest's own space (y ahead, z down)
    shoulder(p, s);
    const th = ph + i * PI,
      sn = sin(th),
      pull = max(0, sn),
      rec = max(0, -sn),
      r = 0.53 - 0.13 * pull - 0.14 * rec;
    P2.set(e * (0.02 + 0.05 * pull + 0.2 * rec), cos(th) * r + (rec ? 0.05 : 0), sn * (sn > 0 ? r : 0.27));
    a1.set(e * (keys(BR, u, 1) - 0.17), keys(BR, u, 2) - 0.03, keys(BR, u, 3))
      .lerp(P2, c)
      .applyQuaternion(Q)
      .add(P);
    a2.set(e * 1, mix(0.1, 0.1 + 0.35 * rec, c), mix(-0.45, 0.15 - 1.5 * rec, c)).applyQuaternion(Q);
    const q = t * 3.1 + i * 0.4;
    P2.set(e * (0.4 + 0.15 * sin(q)), W - 0.2 + 0.03 * cos(q * 2), 0.27 + 0.06 * cos(q));
    a1.lerp(P2, 1 - k);
    if (k < 1) a2.lerp(a3.set(e * 0.8, -0.8, -0.4), 1 - k);
    reach(p, s, a1, a2, null, null);
    b['ha' + s].quaternion.identity();
    grip(p, s, 0.1, 0.14, 0.18);
  }
  const bre = max(0, sin(ph * 0.5 - 0.4)) ** 3 * c * k;
  face(p, 0.75 * bre, -mix(0.05, mix(0.9 - 0.42 * lift, 0.62, c), k) * k);
}
// ---- trees. The trunk stands at z=D with radius r (metres), going up along y
export function climb(p, o) {
  const b = p.b,
    K = K_(p),
    r = o.r * K,
    D = o.D * K,
    u0 = o.ph / TAU,
    m = o.move;
  b.hips.position.set(0.012 * sin(o.ph), 0.8 + 0.018 * sin(o.ph * 2) * m, -0.03);
  b.hips.rotation.set(0.12, 0.06 * sin(o.ph), 0.05 * sin(o.ph));
  b.spine.rotation.set(0.05, -0.05 * sin(o.ph), -0.03 * sin(o.ph));
  b.chest.rotation.set(0.04, -0.06 * sin(o.ph), -0.04 * sin(o.ph));
  for (const [i, s] of S.entries()) {
    const e = i ? -1 : 1,
      go = (u, hi, lo) => (u < 0.5 ? [mix(hi, lo, u * 2), 0] : [mix(lo, hi, ss(0.5, 1, u)), sin((u - 0.5) * TAU) * 0.07]),
      [yh, oh] = go(fr(u0 + i * 0.5), 1.6, 1.3),
      [yf, of] = go(fr(u0 + i * 0.5 + 0.5), 0.46, 0.16),
      f = min(1.35, 0.25 / r),
      R = r + 0.04 + oh;
    a1.set(e * sin(f) * R, yh, D - cos(f) * R);
    reach(
      p,
      s,
      a1,
      a2.set(e * 1, -0.55, -0.15),
      a3.set(-e * cos(f) * (r < 0.2 ? -0.4 : 0.15) + e * 0.12, 0.95, sin(f) * 0.55 + 0.25),
      a4.set(-e * sin(f), -0.1, cos(f)),
    );
    grip(p, s, r < 0.2 ? 0.95 : 0.1, r < 0.2 ? 1.05 : 0.16, r < 0.2 ? 0.35 : 0.12);
    const g = min(1.1, 0.16 / r),
      R2 = r + 0.055 + of;
    leg(p, s, e * (sin(g) * R2 + 0.015), yf, D - cos(g) * R2 - 0.05, e * 0.95, 0.18, 0);
  }
  face(p, o.look || 0, -0.18);
}
// sitting on a branch with legs hanging. side: which hand rests on the branch, h: how much higher the branch is there
export function perch(p, t, side, h = 0) {
  const b = p.b,
    K = K_(p),
    y = 0.46 * K + 0.105;
  sit(p, { seat: 0.46, floor: 0.02, foot: 0.4, open: 0.07, lean: -0.06 });
  for (const [i, s] of S.entries()) {
    const q = 0.1 * sin(t * 1.7 + i * 1.9);
    leg(p, s, (i ? -1 : 1) * 0.115, 0.02 * K + 0.12 + abs(q) * 0.12, (0.4 + q) * K, (i ? -1 : 1) * 0.12, -0.28 + q, 0);
  }
  const e = side === 'L' ? 1 : -1;
  a1.set(e * 0.3, y - 0.05 + h * K, -0.06);
  reach(p, side, a1, a2.set(e * 0.5, 0.2, -1), a3.set(e * 0.75, -0.25, 0.5), a4.set(0, -1, 0));
  grip(p, side, 0.65, 0.8, 0.4);
  b.hips.rotation.z += e * 0.03;
  p.st && face(p, 0, -0.02);
}
// in the air
export function fall(p, t) {
  const b = p.b;
  b.hips.position.set(0, 0.93, 0);
  b.hips.rotation.set(0.1, 0, 0);
  b.spine.rotation.set(0.06, 0, 0);
  b.chest.rotation.set(0.02, 0, 0);
  for (const [i, s] of S.entries()) {
    const e = i ? -1 : 1,
      w = sin(t * 9 + i * 2) * 0.06;
    a1.set(e * 0.6, 1.52 + w, 0.1);
    reach(p, s, a1, a2.set(e * 0.2, -1, -0.4), a3.set(e * 1, 0.25, 0.2), a4.set(0, -1, 0.1));
    grip(p, s, 0.1, 0.15, 0.05);
    leg(p, s, e * 0.13, 0.26 + (i ? 0.06 : 0), i ? 0.14 : -0.06, e * 0.15, -0.35, 0);
  }
  face(p, 0, 0.1);
}
// a jump. v: 1 taking off, 0 at the top, -1 coming down. go: 0 on the spot, 1 at a run
export function spring(p, v, go) {
  const b = p.b,
    rise = ss(0.2, 1, v),
    drop = ss(0.1, 0.9, -v),
    tuck = 1 - max(rise * 0.75, drop * 0.7);
  b.hips.position.set(0, 0.93, 0);
  b.hips.rotation.set(0.08 + 0.14 * go + 0.06 * drop, 0, 0);
  b.spine.rotation.set(0.05 + 0.08 * tuck, 0, 0);
  b.chest.rotation.set(-0.04 * rise + 0.05 * tuck, 0, 0);
  for (const [i, s] of S.entries()) {
    const e = i ? -1 : 1,
      lead = i ? 1 : 1 - 1.35 * go; // on the run one knee drives up and the other leg trails
    b['th' + s].rotation.set(-0.95 * tuck * lead - 0.18 * drop, 0, e * 0.05);
    b['sh' + s].rotation.set(1.25 * tuck * (lead > 0 ? 1 : 0.55) + 0.3 * drop + 0.08, 0, 0);
    b['fo' + s].rotation.set(0.5 * rise + 0.25 * tuck - 0.12 * drop, 0, 0);
    b['to' + s].rotation.set(0, 0, 0);
    const swing = go * (i ? -1 : 1);
    a1.set(e * (0.3 + 0.12 * drop), 1.12 + 0.22 * rise + 0.14 * drop, 0.12 + 0.2 * swing * (1 - drop) + 0.1 * rise);
    reach(p, s, a1, a2.set(e * 0.55, -0.35, -0.8), a3.set(-e * 0.1, 0.45, 0.9), a4.set(-e, -0.2, 0));
    grip(p, s, 0.55, 0.7, 0.35);
  }
  face(p, 0, 0.1 * drop - 0.06 * rise);
}
// over a wall: hands on the top, knees up, push away. u: 0..1, W: height of the wall and D: distance to it in the person's own space
export function vault(p, u, W, D) {
  const b = p.b,
    K = K_(p),
    t = ss(0.12, 0.42, u) * (1 - ss(0.66, 0.96, u)),
    l = ss(0, 0.3, u) * (1 - ss(0.55, 0.95, u)),
    land = ss(0.86, 1, u),
    h = ss(0, 0.16, u) * (1 - ss(0.6, 0.8, u));
  b.hips.position.set(0, 0.93 - 0.1 * sin(PI * min(1, u * 5)) - 0.12 * land, 0);
  b.hips.rotation.set(0.1 + 0.62 * l + 0.18 * land, 0, 0);
  b.spine.rotation.set(0.06 + 0.18 * l, 0, 0);
  b.chest.rotation.set(0.04 + 0.1 * l, 0, 0);
  for (const [i, s] of S.entries()) {
    const e = i ? -1 : 1,
      q = t * (i ? 1 : 0.9);
    b['th' + s].rotation.set(-1.95 * q - 0.55 * land - 0.25 * l * (1 - t), 0, e * (0.06 + 0.1 * q));
    b['sh' + s].rotation.set(2.05 * q + 0.95 * land + 0.12, 0, 0);
    b['fo' + s].rotation.set(0.35 * t - 0.35 * land, 0, 0);
    b['to' + s].rotation.set(0, 0, 0);
    a1.set(e * 0.24, (W + 0.035) * K, D * K);
    P2.set(e * 0.34, 1.12, 0.24);
    a1.lerp(P2, 1 - h);
    reach(p, s, a1, a2.set(e * 0.9, 0.1, -0.7), a3.set(-e * 0.15 * h, -0.1, 1), a4.set(0, -1, 0.05));
    grip(p, s, mix(0.3, 0.08, h), mix(0.4, 0.12, h), 0.15);
  }
  face(p, 0, 0.12 - 0.45 * l);
}
// ---- showing off. Each of these runs on top of a standing body whose feet already know where they are
const B4 = new WeakMap();
export const forget = (p) => B4.delete(p); // it has other bones now
export function over(p, k, fn) {
  if (k <= 0.01) return;
  let o = B4.get(p);
  if (!o) B4.set(p, (o = { b: Object.values(p.b), q: Object.values(p.b).map(() => new THREE.Quaternion()), h: V() }));
  o.b.forEach((b, i) => o.q[i].copy(b.quaternion));
  o.h.copy(p.b.hips.position);
  fn();
  if (k < 1) {
    o.b.forEach((b, i) => b.quaternion.copy(o.q[i].slerp(b.quaternion, k)));
    p.b.hips.position.lerpVectors(o.h, p.b.hips.position, k);
  }
}
const feet = (p, lift) => {
  for (const [i, s] of S.entries()) {
    const f = p.mo.ft[i],
      c = f.c,
      l = lift ? lift[i] : 0;
    leg(p, s, c[0], c[1] + f.g + l * 0.055, c[2] + l * 0.02, c[3] + (i ? -1 : 1) * l * 0.25, c[4] - l * 0.55, l * 0.45);
  }
};
const hand = (p, s, x, y, z, px, py, pz, fx, fy, fz, nx, ny, nz) => {
  const e = s === 'L' ? 1 : -1;
  reach(p, s, a1.set(e * x, y, z), a2.set(e * px, py, pz), a3.set(e * fx, fy, fz), a4.set(e * nx, ny, nz));
};
// a contrapposto stand: weight on one leg, a hand on the hip
export function stand(p, t, side = 1, wave = 0) {
  const b = p.b,
    w = side * (1 + 0.12 * sin(t * 0.7)),
    s = side > 0 ? 'L' : 'R',
    o = side > 0 ? 'R' : 'L';
  b.hips.position.x += 0.045 * w;
  b.hips.position.y -= 0.012;
  b.hips.rotation.set(0.02, 0.1 * side, 0.085 * w);
  b.spine.rotation.set(0.0, -0.05 * side, -0.075 * w);
  b.chest.rotation.set(-0.02 + 0.01 * sin(t * 1.6), -0.08 * side, -0.045 * w);
  feet(p, side > 0 ? [0, 0.35] : [0.35, 0]);
  hand(p, s, 0.235, 1.035, 0.045, 1, 0.25, -0.55, -0.55, -0.35, 0.75, -0.95, -0.1, 0.1);
  grip(p, s, 0.35, 0.55, 0.2);
  if (wave) hail(p, o, t, 1, 0.12);
  else {
    hand(p, o, 0.27, 0.9, 0.09, 0.7, -0.3, -0.7, 0.12, -1, 0.1, -1, 0, 0.1);
    grip(p, o, 0.22, 0.3, 0.2);
  }
}
// the dance code: k eases in and out, t is the same for everybody, so the whole campus keeps the beat
export const party = { on: false, k: 0, t: 0 };
export const dance = (p) => over(p, party.k, () => groove(p, Math.abs(Math.round((p.seed || 0) * 7)) % 4, party.t));
// dance, one bar every 2.2 seconds. n picks the figure
export function groove(p, n, t) {
  const b = p.b,
    T = (t * TAU) / 1.1,
    q = T / 2,
    u = sin(q),
    v = sin(T),
    bo = 0.5 - 0.5 * cos(T);
  b.hips.position.x += 0.055 * u;
  b.hips.position.y -= 0.02 + 0.03 * bo;
  b.hips.rotation.set(0.03, 0.13 * sin(q + 0.5), 0.075 * u);
  b.spine.rotation.set(0.02, -0.06 * u, -0.06 * u);
  b.chest.rotation.set(-0.03 + 0.025 * v, -0.1 * sin(q + 0.5), -0.05 * u);
  feet(p, [max(0, -u) ** 1.5 * 0.85, max(0, u) ** 1.5 * 0.85]);
  for (const [i, s] of S.entries()) {
    const e = i ? -1 : 1,
      up = 0.5 + 0.5 * e * u;
    if (n === 0) {
      hand(
        p,
        s,
        0.26 + 0.1 * (1 - up),
        mix(1.18, 1.74, ss(0, 1, up)),
        0.18 + 0.08 * (1 - up),
        1,
        -0.5,
        -0.1,
        mix(0.35, -0.15, up),
        1,
        0.2,
        -0.2,
        0.1 * v,
        1,
      );
      grip(p, s, 0.1 + 0.25 * bo, 0.15 + 0.2 * bo, 0.3);
    } // arms rise one after the other
    else if (n === 1) {
      const w = 0.5 * sin(T * 2);
      hand(p, s, 0.2 + 0.05 * u * e, 1.66 + 0.03 * v, 0.16, 1, -0.45, 0.1, 0.25 * w, 1, 0.15, 0.1 + 0.6 * w, 0, 1);
      grip(p, s, 0.15, 0.2, 0.2);
    } // both hands up, wrists turning
    else if (n === 2) {
      const c = ss(0.55, 1, bo);
      hand(p, s, mix(0.24, 0.045, c), 1.3 + 0.06 * u, 0.3 + 0.02 * c, 1, -0.7, -0.2, -0.15, 0.9, 0.45, -1, 0, 0.1);
      grip(p, s, 0.08, 0.12, 0.1);
    } // claps
    else {
      const sd = e * u > 0 ? 1 : 0;
      hand(
        p,
        s,
        mix(0.12, 0.5, sd * abs(u)),
        mix(1.24, 1.4, sd * abs(u)),
        mix(0.27, 0.16, sd),
        1,
        -0.6,
        -0.3,
        mix(-0.8, 1, sd * abs(u)),
        0.35,
        0.4,
        0,
        0.35,
        1,
      );
      grip(p, s, 0.1, 0.18, 0.15);
    }
  } // sweeps from side to side
  const l = p.st || { y: 0, p: 0 };
  b.neck.rotation.set(l.p * 0.4 - 0.02, l.y * 0.4 + 0.05 * u, 0.05 * u);
  b.head.rotation.set(l.p * 0.6 - 0.03, l.y * 0.6 + 0.08 * u, 0.07 * u);
}
// hands over the head make a heart
export function heart(p, t) {
  const b = p.b;
  b.hips.position.x += 0.02 * sin(t * 2);
  b.hips.rotation.set(0.02, 0, 0.03 * sin(t * 2));
  b.spine.rotation.set(0, 0, -0.03 * sin(t * 2));
  b.chest.rotation.set(-0.05, 0, 0);
  feet(p);
  for (const s of S) {
    hand(p, s, 0.055, 1.345, 0.3, 1, -0.75, -0.1, -0.62, 0.8, 0.1, -0.35, -0.3, 0.9);
    grip(p, s, 0.55, 0.75, 0.15);
  }
}
