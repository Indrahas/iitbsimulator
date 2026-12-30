// How bodies move: walking, running, cycling, sitting and standing for people; ambling, trotting and idling for animals.
import * as THREE from 'three';
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z),
  Q = () => new THREE.Quaternion(),
  TAU = Math.PI * 2,
  R = Math.PI / 180,
  { sin, cos, exp, min, max, abs, acos, atan2, hypot } = Math,
  clamp = (x, a, b) => min(b, max(a, x)),
  mix = (a, b, t) => a + (b - a) * t,
  ss = (a, b, x) => {
    const t = clamp((x - a) / (b - a), 0, 1);
    return t * t * (3 - 2 * t);
  };
const S = ['L', 'R'],
  q1 = Q(),
  q2 = Q(),
  q3 = Q(),
  v1 = V(),
  v2 = V(),
  v3 = V(),
  v4 = V(),
  v5 = V(),
  v6 = V(),
  UP = V(0, 1, 0),
  RIGHT = V(1, 0, 0);
// ---- joints. Every limb is aimed by two directions (where it points, which way it hinges), so nothing twists by accident
const m1 = new THREE.Matrix4(),
  aim = (q, a, b) => q.setFromRotationMatrix(m1.makeBasis(a, b, v6.crossVectors(a, b))),
  flat = (o, a) => o.addScaledVector(a, -o.dot(a)).normalize();
const geo = new WeakMap();
function dims(p) {
  let d = geo.get(p);
  if (d) return d;
  const N = Object.keys(p.b),
    j = (n) => V(...p.J[N.indexOf(n)]),
    X = V(1, 0, 0);
  d = {
    hip: j('hips'),
    spine: j('spine'),
    chest: j('chest'),
    thY: j('thL').y - j('hips').y,
    L1: j('thL').distanceTo(j('shL')),
    L2: j('shL').distanceTo(j('foL')),
    ank: j('foL').y,
    toe: j('toL').z - j('foL').z,
    K: p.g.scale.x || 1,
  };
  for (const s of S) {
    const S_ = j('ua' + s),
      E = j('fa' + s),
      W = j('ha' + s),
      F = j('fg' + s),
      T = j('tb' + s),
      H = j('th' + s),
      k = j('sh' + s),
      A = j('fo' + s),
      rest = (a, b) => aim(Q(), a, b).invert(),
      a1 = E.clone().sub(S_).normalize(),
      a2 = W.clone().sub(E).normalize(),
      el = a1
        .clone()
        .cross(V(0, 0, 1))
        .normalize(),
      n = flat(V(s === 'L' ? -1 : 1, -0.45, -0.25), a2),
      e2 = flat(el.clone(), a2),
      t1 = k.clone().sub(H).normalize(),
      t2 = A.clone().sub(k).normalize(),
      sd = n.clone().cross(a2);
    if (sd.z < 0) sd.negate();
    const mk = (x, y, z) => V().addScaledVector(a2, x).addScaledVector(sd, y).addScaledVector(n, z).normalize(),
      tb0 = mk(0.072, 0.025, 0.022),
      tb1 = mk(0.62, -0.55, 0.48);
    d[s] = {
      k: s === 'L' ? 1 : -1,
      sh: S_,
      l1: E.distanceTo(S_),
      l2: W.distanceTo(E),
      a1,
      a2,
      el,
      curl: a2.clone().cross(n).normalize(),
      palm: n,
      th0: tb0,
      th1: tb1,
      ru: rest(a1, el),
      rf: rest(a2, e2),
      rh: rest(a2, n),
      hipj: H.sub(j('hips')),
      rt: rest(t1, flat(X.clone(), t1)),
      rs: rest(t2, flat(X.clone(), t2)),
    };
  }
  geo.set(p, d);
  return d;
}
// fingers: how far the knuckles, the middle joints and the thumb close
function grip(p, s, k, m, t = 0.3) {
  const d = dims(p)[s],
    b = p.b;
  b['fg' + s].quaternion.setFromAxisAngle(d.curl, k);
  b['fp' + s].quaternion.setFromAxisAngle(d.curl, m);
  b['tb' + s].quaternion.identity().slerp(q4.setFromUnitVectors(d.th0, d.th1), t);
}
const u1 = V(),
  u2 = V(),
  u3 = V(),
  u4 = V(),
  u5 = V(),
  g1 = V(),
  g2 = V(),
  g3 = V(),
  g4 = V(),
  q4 = Q(),
  q5 = Q(),
  q6 = Q(),
  q7 = Q();
// an arm in the chest's own space. out: away from the ribs, fwd: swing at the shoulder, e: elbow, inw: how far the forearm turns across, pf: palm turned to face back, wr: wrist
function arm(p, s, out, fwd, e, inw, pf, wr) {
  const D_ = dims(p)[s],
    b = p.b,
    k = D_.k,
    c = cos(out),
    A = b['ua' + s],
    B = b['fa' + s],
    C = b['ha' + s];
  u1.set(k * sin(out), -c * cos(fwd), c * sin(fwd));
  flat(u2.set(-k * inw, sin(fwd), cos(fwd)), u1);
  u3.crossVectors(u1, u2);
  aim(q4, u1, u3).multiply(D_.ru);
  u4.copy(u1).multiplyScalar(cos(e)).addScaledVector(u2, sin(e));
  aim(q5, u4, u3).multiply(D_.rf);
  flat(u5.set(-k * cos(pf), -0.08, -sin(pf)), u4);
  u1.copy(u4).multiplyScalar(cos(wr)).addScaledVector(u5, sin(wr));
  flat(u5, u1);
  aim(q6, u1, u5).multiply(D_.rh);
  A.quaternion.copy(q4);
  B.quaternion.copy(q4.invert()).multiply(q5);
  C.quaternion.copy(q5.invert()).multiply(q6);
  const a = D_.a2,
    q = C.quaternion;
  let w = 2 * atan2(q.x * a.x + q.y * a.y + q.z * a.z, q.w);
  if (w > Math.PI) w -= TAU;
  if (w < -Math.PI) w += TAU;
  w *= 0.5;
  B.quaternion.multiply(q7.setFromAxisAngle(a, w));
  C.quaternion.premultiply(q7.invert());
} // the forearm takes half of the turn, as bones do
// puts a hand on a target given in the person's own space (metres before scaling)
function reach(p, s, T, pole, grip_, palm) {
  const D_ = dims(p),
    d = D_[s],
    b = p.b;
  v1.copy(d.sh)
    .sub(D_.chest)
    .applyQuaternion(b.chest.quaternion)
    .add(b.chest.position)
    .applyQuaternion(b.spine.quaternion)
    .add(b.spine.position)
    .applyQuaternion(b.hips.quaternion)
    .add(b.hips.position);
  q1.copy(b.hips.quaternion).multiply(b.spine.quaternion).multiply(b.chest.quaternion);
  const a = d.l1,
    c = d.l2;
  v2.copy(T).sub(v1);
  const D = clamp(v2.length(), 0.05, (a + c) * 0.995);
  v2.normalize();
  const x = (a * a + D * D - c * c) / (2 * D),
    h = Math.sqrt(max(0, a * a - x * x));
  v3.copy(pole).addScaledVector(v2, -pole.dot(v2)).normalize();
  v4.copy(v2).multiplyScalar(x).addScaledVector(v3, h);
  q2.setFromUnitVectors(d.a1, v5.copy(v4).normalize());
  b['ua' + s].quaternion.copy(q1).invert().multiply(q2);
  q3.setFromUnitVectors(d.a2, v5.copy(v2).multiplyScalar(D).sub(v4).normalize());
  b['fa' + s].quaternion.copy(q2).invert().multiply(q3);
  if (palm) {
    aim(q1, v5.copy(grip_).normalize(), flat(v4.copy(palm), v5)).multiply(d.rh);
    b['ha' + s].quaternion.copy(q3).invert().multiply(q1);
    const a = d.a2,
      q = b['ha' + s].quaternion;
    let w = 2 * atan2(q.x * a.x + q.y * a.y + q.z * a.z, q.w);
    w = wrap(w) * 0.5;
    b['fa' + s].quaternion.multiply(q7.setFromAxisAngle(a, w));
    q.premultiply(q7.invert());
  } else if (grip_) {
    q1.setFromUnitVectors(d.a2, v5.copy(grip_).normalize());
    b['ha' + s].quaternion.copy(q3).invert().multiply(q1);
  } else b['ha' + s].quaternion.identity();
}
// a leg from the hip to an ankle at (x,y,z). foot: yaw, pitch (toes up positive), and how far the toes bend back
function leg(p, s, x, y, z, yaw, pitch, toe) {
  const D_ = dims(p),
    d = D_[s],
    b = p.b,
    H = b.hips;
  v1.copy(d.hipj).applyQuaternion(H.quaternion).add(H.position);
  v2.set(x, y, z).sub(v1);
  const D = clamp(v2.length(), 0.1, (D_.L1 + D_.L2) * 0.9985);
  v2.normalize();
  v3.set(sin(yaw * 0.8) + d.k * 0.02, 0, cos(yaw * 0.8));
  v4.crossVectors(v3, v2).normalize();
  v3.crossVectors(v2, v4);
  const c = clamp((D_.L1 * D_.L1 + D * D - D_.L2 * D_.L2) / (2 * D_.L1 * D), -1, 1),
    a = acos(c);
  v5.copy(v2).multiplyScalar(c).addScaledVector(v3, sin(a));
  aim(q1, v5, v4).multiply(d.rt);
  v1.copy(v2).multiplyScalar(D).addScaledVector(v5, -D_.L1).normalize();
  aim(q2, v1, v4).multiply(d.rs);
  b['th' + s].quaternion.copy(H.quaternion).invert().multiply(q1);
  b['sh' + s].quaternion.copy(q1).invert().multiply(q2);
  q3.setFromAxisAngle(UP, yaw).multiply(q4.setFromAxisAngle(RIGHT, -pitch));
  b['fo' + s].quaternion.copy(q2).invert().multiply(q3);
  b['to' + s].quaternion.setFromAxisAngle(RIGHT, -toe);
}
// bends one leg so the ankle lands on (y,z); foot = pitch of the sole, toes down positive
function stepTo(p, s, y, z, foot, out = 0) {
  const b = p.b,
    D_ = dims(p),
    d = D_[s];
  leg(p, s, d.hipj.x + b.hips.position.x + d.k * (sin(out) * 0.75 + 0.003), y, z, d.k * 0.05, -foot, 0);
}
function look(p, yaw, pitch, dt) {
  const a = p.st || (p.st = { y: 0, p: 0 }),
    k = min(1, dt * 3.5);
  a.y += (clamp(yaw, -1.15, 1.15) - a.y) * k;
  a.p += (clamp(pitch, -0.4, 0.45) - a.p) * k;
}
const face = (p, cy, cp) => {
  const a = p.st || { y: 0, p: 0 },
    b = p.b;
  b.neck.rotation.set(cp * 0.4 + a.p * 0.4, cy * 0.5 + a.y * 0.4, 0);
  b.head.rotation.set(cp * 0.6 + a.p * 0.6, cy * 0.5 + a.y * 0.6, 0);
};
export const watch = look;
// ---- walking and running. The feet lead: a foot lands, stays exactly where it landed while the body passes over it, rolls onto the ball, pushes off and swings through.
// Hips, knees and trunk follow from that. w = place in the stride, 0 when the foot lands; everything is for a 1.72 m person and scales with height.
const HEEL = -0.05,
  D2 = R,
  X = [],
  TH = [],
  HT = [],
  W_ = [];
const stride = (v) => {
  const q = ss(2.15, 3.1, v),
    w = min(v, 2.3);
  return {
    q,
    L: mix(0.72 + 0.46 * w, v / (1.36 + 0.05 * v), q),
    D: mix(0.655 - 0.03 * w, max(0.215, 0.48 - 0.0435 * v), q),
    F: mix(0.42, 0.41, q),
    j: ss(2.6, 6, v),
  };
};
const roll = (x, q) =>
  x < 0.15
    ? mix(20, 6, q) * D2 * (1 - ss(0, 1, x / 0.15))
    : x > mix(0.54, 0.38, q)
      ? -mix(64, 72, q) * D2 * Math.pow((x - mix(0.54, 0.38, q)) / (1 - mix(0.54, 0.38, q)), mix(1.65, 1.35, q))
      : 0;
const pivot = (d, a) => {
  const z = a > 0 ? HEEL : d.toe,
    c = cos(a),
    s = sin(a);
  return [z - z * c - d.ank * s, -z * s + d.ank * c];
}; // ankle over a foot rolling on its heel or its ball
// swing keys: time, ankle ahead of the hip, ankle height, pitch. walk / jog / full run
const KEY = [
    [0.22, 0.45, 0.7, 0.88],
    [0.15, 0.34, 0.52, 0.7, 0.86],
  ],
  WALK = [
    [-0.27, 0.195, -60],
    [0.0, 0.14, -20],
    [0.245, 0.108, 8],
    [0.35, 0.118, 20],
  ],
  JOG = [
    [-0.42, 0.255, -78],
    [-0.32, 0.335, -72],
    [-0.03, 0.285, -38],
    [0.225, 0.185, -6],
    [0.335, 0.135, 8],
  ],
  RUN = [
    [-0.47, 0.34, -88],
    [-0.34, 0.47, -96],
    [0.04, 0.4, -58],
    [0.325, 0.3, -18],
    [0.405, 0.19, 3],
  ];
const out3 = [0, 0, 0];
function swing(d, y, g) {
  // smooth curve through the keys that leaves and meets the ground at the speed of the ground
  const run = g.q > 0.5,
    T = run ? KEY[1] : KEY[0],
    n = T.length + 2,
    e = 0.01,
    Z = g.D * g.L,
    at0 = (w) => {
      const x = w / g.D,
        a = roll(x, g.q),
        [dz, h] = pivot(d, a);
      return [Z * g.F - w * g.L + dz, h, a / D2];
    },
    a0 = at0(g.D),
    b0 = at0(g.D * (1 - e)),
    a1 = at0(0),
    b1 = at0(g.D * e),
    de = (g.D * e) / (1 - g.D),
    sc = run ? 1 : Z / 0.9;
  const kx = (i) => (i === 0 ? 0 : i === n - 1 ? 1 : T[i - 1]),
    kv = (i, c) => (i === 0 ? a0[c] : i === n - 1 ? a1[c] : run ? mix(JOG[i - 1][c], RUN[i - 1][c], g.j) : WALK[i - 1][c] * (c ? 1 : sc));
  let i = 0;
  while (i < n - 2 && y > kx(i + 1)) i++;
  const x0 = kx(i),
    x1 = kx(i + 1),
    h = x1 - x0,
    t = (y - x0) / h;
  for (let c = 0; c < 3; c++) {
    const p0 = kv(i, c),
      p1 = kv(i + 1, c),
      tan = (j) =>
        j === 0
          ? ((a0[c] - b0[c]) / de) * (c === 2 ? 0.35 : 0.95)
          : j === n - 1
            ? ((b1[c] - a1[c]) / de) * (c === 0 ? 0.8 : c === 1 ? 0.5 : 0)
            : (kv(j + 1, c) - kv(j - 1, c)) / (kx(j + 1) - kx(j - 1)),
      m0 = tan(i) * h,
      m1_ = tan(i + 1) * h,
      t2 = t * t,
      t3 = t2 * t;
    out3[c] = (2 * t3 - 3 * t2 + 1) * p0 + (t3 - 2 * t2 + t) * m0 + (3 * t2 - 2 * t3) * p1 + (t3 - t2) * m1_;
  }
  return out3;
}
const foot = () => ({ on: false, X: 0, Z: 0, Y: 0, o: [0, 0, 0, 0, 0], n: null, r: 0, t: 1, f: [0, 0, 0, 0, 0], c: [0, 0, 0, 0, 0] }); // c: ankle x, height, z, yaw, pitch now
const wrap = (a) => Math.atan2(sin(a), cos(a));
export function motion(p) {
  return (
    p.mo ||
    (p.mo = {
      u: ((p.seed || 0) / TAU) % 1,
      v: 0,
      k: 0,
      x: null,
      z: 0,
      yaw: 0,
      ac: 0,
      bk: 0,
      still: 0,
      go: false,
      ft: [foot(), foot()],
      a: 0.9 + 0.2 * (((p.seed || 0) * 7.3) % 1),
      w: ((p.seed || 0) * 3.1) % 1,
    })
  );
}
// moves a person who is now at (x,y,z) facing yaw. o.lock: pin the feet to the ground; o.floor(x,z): height of the ground there
export function gait(p, x, y, z, yaw, dt, t, o = {}) {
  const b = p.b,
    d = dims(p),
    K = d.K,
    m = motion(p),
    M = p.o && !p.o.f ? 1 : 0;
  let go = m.x === null ? 0 : hypot(x - m.x, z - m.z);
  const fresh = m.x === null || go > Math.max(1.5, dt * 14);
  if (fresh) {
    go = 0;
    for (const f of m.ft) {
      f.on = false;
      f.t = 1;
      f.o.fill(0);
    }
  }
  if (m.sh) {
    m.sh = 0;
    for (const f of m.ft)
      if (!f.on) {
        f.t = 0;
        for (let i = 0; i < 5; i++) f.f[i] = f.c[i];
      }
  } // coming out of a fighting stance
  const v0 = m.v;
  if (dt > 0) {
    m.v += (min(9, go / dt / K) - m.v) * min(1, dt * 16);
    m.ac += (clamp((m.v - v0) / dt, -14, 14) - m.ac) * min(1, dt * 7);
  }
  const dy = fresh ? 0 : wrap(yaw - m.yaw);
  if (dt > 0) m.bk += (clamp((dy / dt) * m.v * 0.035, -0.17, 0.17) - m.bk) * min(1, dt * 6);
  m.x = x;
  m.z = z;
  m.yaw = yaw;
  const g = stride(max(m.v, 0.3)),
    q = g.q,
    moving = m.v > (m.go ? 0.16 : 0.24),
    lock = o.lock !== false,
    cy = cos(yaw),
    sy = sin(yaw),
    Z = g.D * g.L,
    first = moving && !m.go,
    sx = mix(0.08, 0.112, M),
    wx = mix(mix(0.05, 0.07, M), mix(0.035, 0.05, M), q),
    ty = mix(mix(0.07, 0.15, M), mix(0.08, 0.18, M) * 0.6, q);
  const local = (f) => {
      const a = (f.X - x) / K,
        c = (f.Z - z) / K;
      return [a * cy - c * sy, a * sy + c * cy];
    },
    world = (f, lx, lz) => {
      f.X = x + (lx * cy + lz * sy) * K;
      f.Z = z + (-lx * sy + lz * cy) * K;
    };
  if (first) {
    const a = m.ft[0],
      c = m.ft[1],
      i = a.on !== c.on ? (a.on ? 1 : 0) : a.c[2] < c.c[2] - 0.02 ? 0 : c.c[2] < a.c[2] - 0.02 ? 1 : m.w > 0.5 ? 1 : 0;
    if (m.k < 0.4) m.u = g.D + 0.015 - i * 0.5;
    m.go = true;
    for (const f of m.ft) f.n = f.on || fresh ? null : 1;
  }
  if (!moving && m.go) {
    m.go = false;
    m.still = 0;
    for (const f of m.ft)
      if (!f.on) {
        f.t = 0;
        for (let i = 0; i < 5; i++) f.f[i] = f.c[i];
      }
  }
  if (moving) {
    m.u += go / K / g.L;
    m.still = 0;
  } else m.still += dt;
  m.u -= Math.floor(m.u);
  m.k += ((moving ? 1 : 0) - m.k) * min(1, dt * (moving ? 9 : 6.5));
  const k = m.k,
    idle = 1 - k;
  for (const [i, s] of S.entries()) {
    const f = m.ft[i],
      e = i ? -1 : 1,
      c = f.c;
    if (moving) {
      let w = m.u + i * 0.5;
      w -= Math.floor(w);
      if (w < g.D) {
        const a = roll(w / g.D, q),
          [pz, ph] = pivot(d, a),
          nz_ = Z * g.F - w * g.L;
        if (!f.on || !lock) {
          f.on = true;
          f.Y = yaw + e * ty;
          const start = f.n;
          f.n = null;
          f.r = lock && !fresh ? c[4] - a : 0;
          start && lock ? world(f, c[0], c[2] - pivot(d, c[4])[0]) : world(f, e * wx, nz_);
          if (start) f.Y = yaw + c[3];
        }
        let [lx, lz] = local(f);
        const ex = lx - e * wx,
          ez = lz - nz_,
          r = hypot(ex, ez),
          lim = mix(0.11, 0.15, q);
        if (r > lim) {
          lx -= ex * (1 - lim / r);
          lz -= ez * (1 - lim / r);
          world(f, lx, lz);
        }
        c[3] = wrap(f.Y - yaw);
        if (abs(c[3]) > 0.9) {
          c[3] = 0.9 * Math.sign(c[3]);
          f.Y = yaw + c[3];
        }
        if (first) f.r = c[4] - a;
        f.r *= Math.exp(-dt * 22);
        const a_ = a + f.r,
          P_ = pivot(d, a_);
        c[4] = a_;
        c[0] = lx + sin(c[3]) * P_[0];
        c[2] = lz + cos(c[3]) * P_[0];
        c[1] = P_[1];
      } else {
        const y_ = (w - g.D) / (1 - g.D),
          n = swing(d, y_, g),
          nx = e * mix(wx, wx + 0.012, sin(y_ * Math.PI)),
          na = n[2] * D2,
          r = 1 - ss(0, 1, y_),
          r2 = 1 - ss(0, 0.55, y_);
        if (f.on || f.n) {
          const a = max(r, 0.25),
            h = max(r2, 0.25);
          f.on = false;
          f.n = null;
          f.o[0] = (c[0] - nx) / a;
          f.o[1] = (c[1] - n[1]) / h;
          f.o[2] = (c[2] - go / K - n[0]) / a;
          f.o[3] = (c[3] - e * ty) / a;
          f.o[4] = (c[4] - na) / h;
        }
        if (!lock) f.o.fill(0);
        c[0] = nx + f.o[0] * r;
        c[1] = max(n[1] + f.o[1] * r2, d.ank * 0.9);
        c[2] = n[0] + f.o[2] * r;
        c[3] = e * ty + f.o[3] * r;
        c[4] = na + f.o[4] * r2;
      }
    } else {
      const rx = e * sx + 0.0,
        rz = e * (m.w > 0.5 ? 0.035 : -0.035),
        ry = e * mix(0.08, 0.17, M),
        other = m.ft[1 - i];
      if (!lock || fresh) {
        c[0] = rx;
        c[1] = d.ank;
        c[2] = rz;
        c[3] = ry;
        c[4] = 0;
        f.on = false;
        f.t = 1;
        if (lock) {
          world(f, rx, rz);
          f.Y = yaw + ry;
          f.on = true;
        }
      } else {
        if (f.on) {
          const [lx, lz] = local(f),
            a = wrap(f.Y - yaw),
            off = hypot(lx - rx, lz - rz);
          c[4] *= Math.exp(-dt * 13);
          const P_ = pivot(d, c[4]);
          c[3] = a;
          c[0] = lx + sin(a) * P_[0];
          c[2] = lz + cos(a) * P_[0];
          c[1] = P_[1];
          if (other.on && (off > 0.085 || abs(wrap(a - ry)) > 0.42)) {
            const [ox, oz] = local(other),
              oo = hypot(ox + rx, oz - -rz);
            if (off >= oo - 0.001 || m.still > 0.6) {
              f.on = false;
              f.t = 0;
              for (let j = 0; j < 5; j++) f.f[j] = c[j];
            }
          }
        }
        if (!f.on) {
          f.t = min(1, f.t + dt / 0.3);
          const h = ss(0, 1, f.t),
            l = sin(f.t * Math.PI);
          c[0] = mix(f.f[0], rx, h);
          c[1] = mix(f.f[1], d.ank, h) + 0.045 * l;
          c[2] = mix(f.f[2], rz, h);
          c[3] = f.f[3] + wrap(ry - f.f[3]) * h;
          c[4] = mix(f.f[4], 0, ss(0, 0.8, f.t)) - 0.12 * l;
          if (f.t >= 1) {
            world(f, rx, rz);
            f.Y = yaw + ry;
            f.on = true;
          }
        }
      }
    }
    f.g = 0;
    if (o.floor) {
      const wx_ = x + (c[0] * cy + c[2] * sy) * K,
        wz_ = z + (-c[0] * sy + c[2] * cy) * K;
      f.g = clamp((o.floor(wx_, wz_) - y) / K, -0.22, 0.22);
    }
  }
  // trunk
  const ph = m.u * TAU,
    co = cos(ph),
    si = sin(ph),
    br = sin(t * 1.55 + m.w * 6),
    sd = p.seed || 0,
    A = mix(mix(0.085, 0.06, M), 0.1, q) * k,
    Bc = mix(mix(0.075, 0.105, M), mix(0.17, 0.23, M), q) * k * min(1.15, 0.55 + 0.3 * m.v),
    rl = mix(mix(0.042, 0.02, M), 0.045, q) * k;
  const sp = mix(0.02, mix(0.055 + 0.012 * m.v, 0.1 + 0.018 * m.v, q), k),
    lean = sp + clamp(m.ac * 0.012, -0.1, 0.12),
    c2 = cos(2 * (ph - (q > 0.5 ? (TAU * g.D) / 2 : 0.22)));
  // hip joints: over a straight leg in the middle of a walking step, lowest while both feet are down; the other way round in a run
  const zf = Z * g.F + pivot(d, roll(0, q))[0],
    hf = pivot(d, roll(0, q))[1],
    zb = Z * g.F - Z + pivot(d, roll(1, q))[0],
    hb = pivot(d, roll(1, q))[1],
    LL = d.L1 + d.L2,
    lo = min(hf + Math.sqrt(max(0.2, LL * LL * 0.988 - zf * zf)), hb + Math.sqrt(max(0.2, LL * LL * 0.955 - zb * zb)), 0.873),
    hw = mix(lo, 0.879, 0.5 - 0.5 * c2),
    hr = mix(0.82, 0.812, g.j) - mix(0.03, 0.036, g.j) * c2;
  let H = mix(mix(hw, hr, q), 0.88 + 0.0018 * br, 1 - k * k);
  const H0 = H,
    hx = (mix(0.02, 0.008, q) + 0.006 * (1 - M)) * sin(ph - 0.25) * k + m.bk * 0.62 + 0.016 * sin(t * 0.27 + sd) * idle;
  for (const f of m.ft) {
    const c = f.c,
      w = (m.u + (f === m.ft[1] ? 0.5 : 0)) % 1,
      y_ = (w - g.D) / (1 - g.D),
      a = f.on || !moving ? 1 : max(1 - ss(0, 0.45, y_), ss(0.6, 1, y_)),
      r = LL * 0.9955,
      e = f === m.ft[0] ? 1 : -1,
      h = c[1] + f.g + Math.sqrt(max(0.04, r * r - (c[2] - d.hip.z) ** 2 - (c[0] - e * 0.09 - hx) ** 2));
    if (h < H) H = mix(H, h, a);
  }
  H = max(H, moving ? H0 - 0.035 + min(0, m.ft[0].g, m.ft[1].g) : 0.6);
  b.hips.position.set(hx, H - d.thY, d.hip.z - 0.012 * idle + clamp(m.ac * 0.004, -0.03, 0.03));
  b.hips.rotation.set(lean * 0.4, -A * co, rl * si - m.bk * 0.55);
  b.spine.rotation.set(lean * 0.34 + 0.006 * br * idle, (A + Bc) * 0.45 * co, -rl * 0.7 * si - m.bk * 0.25);
  b.chest.rotation.set(lean * 0.26 - 0.016 * M - 0.012 * br * idle, (A + Bc) * 0.55 * co, -rl * 0.35 * si - m.bk * 0.15);
  for (const [i, s] of S.entries()) {
    const c = m.ft[i].c,
      f = m.ft[i],
      w = (m.u + i * 0.5) % 1,
      push = f.on && moving ? 1 : moving ? 1 - ss(0, 0.35, (w - g.D) / (1 - g.D)) : 1;
    leg(p, s, c[0], c[1] + f.g, c[2], c[3], c[4], clamp(-c[4], 0, 1.0) * push * 0.92);
  }
  // arms: heavy from the shoulder, elbows trailing a little behind, wrists straight
  const jog = g.j;
  for (const [i, s] of S.entries()) {
    const e = i ? -1 : 1,
      sw = -e * cos(ph - mix(0.18, 0.05, q)),
      el = -e * cos(ph - mix(0.62, 0.28, q)),
      var_ = i ? 1.04 : 0.97,
      fw =
        mix(-0.05 + sw * clamp(0.08 + 0.135 * m.v, 0, 0.36) * m.a * var_, mix(-0.36, -0.3, jog) + sw * mix(0.46, 0.72, jog), q) * k +
        mix(-0.035, 0.0, k),
      ee = mix(0.29 + (0.07 + 0.045 * m.v) * el * var_, mix(1.52, 1.62, jog) + mix(0.1, 0.22, jog) * el, q) * k + 0.24 * idle,
      ou = mix(mix(mix(0.1, 0.165, M), mix(0.13, 0.21, M), q), mix(0.09, 0.15, M), idle),
      inw = mix(mix(0.12, 0.16, M) + 0.05 * max(0, sw), mix(0.2, 0.09, M) - 0.05 * sw, q) * k + 0.14 * idle;
    arm(p, s, ou + 0.012 * br * idle, fw, ee, inw, mix(mix(0.35, 0.62, M), mix(0.1, 0.05, M), q * k), mix(0.1, -0.06, q * k));
    const c = mix(mix(0.16, mix(0.36, 0.84, k), M) + 0.05 * sw * k, 1.12, q * k);
    grip(p, s, c, mix(c * 1.35, 1.42, q * k), mix(mix(0.12, mix(0.35, 0.85, k), M), 1, q * k));
  }
  // standing about with a bag: after a while both hands go up to the straps
  const hook = !moving && m.still > 4.5 && o.straps ? 1 : 0;
  m.hk = (m.hk || 0) + (hook - (m.hk || 0)) * min(1, dt * (hook ? 2.6 : 7));
  if (m.hk > 0.01)
    for (const [i, s] of S.entries()) {
      const e = i ? -1 : 1,
        B_ = ['ua', 'fa', 'ha', 'fg', 'fp', 'tb'].map((n) => b[n + s]),
        was = B_.map((x) => x.quaternion.clone());
      g1.set(e * 0.148, 1.165, 0.148);
      g2.set(e * 0.28, -1, -0.4);
      reach(p, s, g1, g2, g3.set(-e * 0.26, 1, -0.1), g4.set(-e * 0.55, 0, -0.85));
      grip(p, s, 1.05, 1.35, 0.55);
      const h = ss(0, 1, m.hk);
      B_.forEach((x, j) => x.quaternion.copy(was[j].slerp(x.quaternion, h)));
    }
  face(p, -Bc * co * 0.92, -lean * 0.86 + 0.016 * M);
  p.held = 0;
  return m;
}
export function phone(p) {
  const b = p.b;
  g1.set(-0.045, 1.235, 0.285);
  g2.set(-0.55, -1, -0.35);
  reach(p, 'R', g1, g2, g3.set(0.45, 0.62, 0.62));
  grip(p, 'R', 0.55, 0.75, 0.5);
  const a = p.st;
  b.neck.rotation.x += 0.16;
  b.head.rotation.x += 0.24 * (1 - min(1, abs(a?.y || 0) * 2));
}
export function umbrella(p) {
  g1.set(0.235, 1.17, 0.2);
  g2.set(0.8, -1, -0.4);
  reach(p, 'L', g1, g2, g3.set(-0.1, 0.75, 0.65));
  grip(p, 'L', 1.05, 1.35, 0.7);
}
// on a bicycle. saddle, bars and pedals are where the bicycle model has them
export const BIKE = { hub: [0.32, 0], crank: 0.168, pedal: 0.105 };
export function ride(p, ph, o = {}) {
  const b = p.b,
    d = dims(p),
    K = 1 / (p.g.scale.x || 1),
    y0 = o.y || 0,
    lean = o.lean ?? 0.4;
  b.hips.rotation.set(lean * 0.62, 0.02 * sin(ph), 0.018 * sin(ph));
  b.hips.position.set(0.01 * sin(ph), (1.025 - y0) * K, -0.235 * K);
  b.spine.rotation.set(lean * 0.42, 0, -0.012 * sin(ph));
  b.chest.rotation.set(lean * 0.4, 0, 0);
  for (const [i, s] of S.entries()) {
    const a = ph + i * Math.PI,
      py = BIKE.hub[0] - BIKE.crank * cos(a),
      pz = BIKE.hub[1] + BIKE.crank * sin(a),
      f = 0.15 - 0.2 * sin(a);
    stepTo(p, s, (py + 0.115 * cos(f) + 0.1 * sin(f) - y0) * K, (pz - 0.112 * cos(f) + 0.1 * sin(f)) * K, f, -0.004);
  }
  if (o.arms !== 0 || !p.held) {
    for (const [i, s] of S.entries()) {
      const k = i ? -1 : 1;
      g1.set(k * 0.245 * K, (1.055 - y0) * K, 0.235 * K);
      g2.set(k * 0.75, -0.75, -0.2);
      reach(p, s, g1, g2, g3.set(k * 0.1, -0.18, 1));
      grip(p, s, 0.95, 1.25, 0.65);
    }
    p.held = 1;
  }
  face(p, 0, -lean * 1.3);
}
// seated: seat = height of the cushion, floor = height under the feet; hands on laps or on a wheel
// somebody new in the same place: measure again
export const measure = (p) => (geo.delete(p), gd.delete(p));
export function sit(p, o = {}) {
  const b = p.b,
    K = 1 / (p.g.scale.x || 1),
    l = o.lean ?? -0.1,
    h = (o.seat ?? 0.48) * K + 0.105;
  b.hips.rotation.set(l, o.turn || 0, 0);
  b.hips.position.set(0, h, 0);
  b.spine.rotation.set(0.05, 0, 0);
  b.chest.rotation.set(0.06, (o.turn || 0) * 0.6, 0);
  for (const [i, s] of S.entries())
    stepTo(p, s, (o.floor || 0) * K + 0.095, (o.foot ?? 0.44) * K + (i ? 0.03 : 0), 0.02, o.open ?? (p.o && !p.o.f ? 0.16 : 0.05));
  for (const [i, s] of S.entries()) {
    const k = i ? -1 : 1;
    if (o.wheel) {
      g1.set(k * o.wheel[0], o.wheel[1], o.wheel[2]).multiplyScalar(K);
      g2.set(k * 0.8, -1, -0.1);
      reach(p, s, g1, g2, g3.set(-k * 0.2, 0.25, 1));
      grip(p, s, 1.0, 1.3, 0.6);
    } else {
      g1.set(k * 0.085, h + 0.105, 0.3);
      g2.set(k * 0.9, -0.5, -0.6);
      reach(p, s, g1, g2, g3.set(-k * 0.35, -0.3, 1));
      grip(p, s, 0.22, 0.34, 0.15);
    }
  }
  p.st = { y: o.look || 0, p: o.nod || 0 };
  face(p, 0, -l - 0.08);
}
// ---- animals on four legs
const legs = ['BL', 'FL', 'BR', 'FR'],
  gd = new WeakMap();
function quad(a) {
  let d = gd.get(a);
  if (d) return d;
  const N = Object.keys(a.b),
    j = (n) => V(...a.J[N.indexOf(n)]);
  d = { root: j('root'), chest: j('chest') };
  for (const l of legs)
    if (a.b[l + '0']) {
      const p = [0, 1, 2, 3].map((i) => j(l + i)),
        o = j(l[0] === 'F' ? 'chest' : 'root');
      d[l] = { o: p[0].clone().sub(j('root')), s: [1, 2, 3].map((i) => p[i].clone().sub(p[i - 1])), h: p[3].y };
    }
  gd.set(a, d);
  return d;
}
// trot 0 = walk, 1 = trot; A = how far a leg swings, F = how much it folds when lifted
export function prowl(a, ph, k, o = {}) {
  const b = a.b,
    d = quad(a),
    u = ph / TAU,
    tr = o.trot || 0,
    Am = (o.swing ?? 0.36) * k,
    Fo = (o.fold ?? 0.75) * k,
    off = { BL: 0, FL: mix(0.25, 0.5, tr), BR: 0.5, FR: mix(0.75, 0, tr) },
    duty = mix(0.64, 0.5, tr);
  let low = 9;
  for (const l of legs) {
    let w = u + off[l];
    w -= Math.floor(w);
    const st = w < duty,
      x = st ? w / duty : (w - duty) / (1 - duty),
      A = Am * (st ? 1 - 2 * x : -cos(x * Math.PI)),
      f = st ? 0 : Fo * Math.pow(sin(x * Math.PI), 1.3),
      fr = l[0] === 'F',
      r = fr ? [-A * 0.9, -f * 0.85, f * 1.55] : [-A, f * 0.75, -f * 1.0];
    r[0] += fr ? f * 0.2 : -f * 0.3;
    const z = r[0] + r[1] + r[2],
      pw = st ? -z * 0.92 + ss(0.75, 1, x) * 0.35 * k : -z * 0.4 + f * 0.55;
    r.push(pw);
    r.forEach((e, i) => (b[l + i].rotation.x = e));
    let y = d[l].o.y,
      c = 0;
    for (let i = 0; i < 3; i++) {
      c += r[i];
      const s = d[l].s[i];
      y += s.y * cos(c) - s.z * sin(c);
    }
    low = min(low, y - d[l].h);
  }
  b.root.position.y = -low + (tr ? 0.012 * k * (1 - cos(ph * 2)) : 0);
  b.root.rotation.set(0.012 * sin(ph * 2) * k, 0.035 * sin(ph) * k * (1 - tr), 0.03 * sin(ph) * k * (1 - tr * 0.6));
  b.chest.rotation.set(0, -0.06 * sin(ph) * k * (1 - tr), -0.045 * sin(ph) * k * (1 - tr * 0.6));
}
export { clamp, ss, mix, reach, leg, grip, dims, face, stepTo };
