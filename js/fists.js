// Bodies in a fight: footwork, punches, taking one on the chin, going down and getting up again.
import * as THREE from 'three';
import { motion, dims, leg, reach, grip, face, ss, mix, clamp } from './motion.js';
import { over } from './moves.js';
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z),
  { sin, cos, min, max, abs, PI, hypot, atan2, acos } = Math,
  S = ['L', 'R'],
  wrap = (a) => atan2(sin(a), cos(a)),
  a1 = V(),
  a2 = V(),
  a3 = V(),
  a4 = V(),
  P = V(),
  M = V(),
  G = V(),
  W = V(),
  H = V(),
  Dn = V(),
  Q = new THREE.Quaternion();
// where a shoulder is, and how the chest is turned
function shoulder(p, s) {
  const D = dims(p),
    b = p.b;
  P.copy(D[s].sh)
    .sub(D.chest)
    .applyQuaternion(b.chest.quaternion)
    .add(b.chest.position)
    .applyQuaternion(b.spine.quaternion)
    .add(b.spine.position)
    .applyQuaternion(b.hips.quaternion)
    .add(b.hips.position);
  Q.copy(b.hips.quaternion).multiply(b.spine.quaternion).multiply(b.chest.quaternion);
  return P;
}
const mid = (p) => {
  M.copy(shoulder(p, 'L'));
  M.add(shoulder(p, 'R')).multiplyScalar(0.5);
};
const put = (p, s, x, y, z, px, py, pz, fx, fy, fz, nx, ny, nz) => {
  const e = s === 'L' ? 1 : -1;
  reach(p, s, a1.set(e * x, y, z), a2.set(e * px, py, pz), a3.set(e * fx, fy, fz), a4.set(e * nx, ny, nz));
};
const own = (p, s, x, y, z, px, py, pz, fx, fy, fz, nx, ny, nz) => {
  const e = s === 'L' ? 1 : -1;
  reach(
    p,
    s,
    a1
      .set(e * x, y, z)
      .applyQuaternion(Q)
      .add(M),
    a2.set(e * px, py, pz).applyQuaternion(Q),
    a3.set(e * fx, fy, fz).applyQuaternion(Q),
    a4.set(e * nx, ny, nz).applyQuaternion(Q),
  );
}; // the same, measured from between the shoulders and turning with the chest
const FIST = (p, s) => grip(p, s, 1.22, 1.38, 0.9);
// legs on the ground, with one heel lifted and turned out as the hips drive through
const plant = (p, i0 = -1, l = 0, tw = 0) => {
  for (const [i, s] of S.entries()) {
    const f = p.mo.ft[i],
      c = f.c,
      k = i === i0 ? l : 0;
    leg(p, s, c[0], c[1] + f.g + k * 0.05, c[2] + k * 0.02, c[3] + k * tw, c[4] - k * 0.5, k * 0.42);
  }
};
// ---- footwork for standing one's ground, in any direction: planted feet, and one quick step at a time to get back under the body. st 1: left foot forward
export function shuffle(p, x, y, z, yaw, dt, o = {}) {
  const m = motion(p),
    d = dims(p),
    K = d.K,
    b = p.b,
    cy = cos(yaw),
    sy = sin(yaw),
    st = o.st ?? 1,
    ma = p.o && !p.o.f ? 1 : 0,
    fresh = m.x === null || hypot(x - m.x, z - m.z) > 1.5;
  const local = (f) => {
      const a = (f.X - x) / K,
        c = (f.Z - z) / K;
      return [a * cy - c * sy, a * sy + c * cy];
    },
    world = (f, lx, lz) => {
      f.X = x + (lx * cy + lz * sy) * K;
      f.Z = z + (-lx * sy + lz * cy) * K;
    };
  let vx = 0,
    vz = 0;
  if (!fresh && dt > 0) {
    const a = (x - m.x) / dt / K,
      c = (z - m.z) / dt / K;
    vx = clamp(a * cy - c * sy, -2.5, 2.5);
    vz = clamp(a * sy + c * cy, -2.5, 2.5);
  }
  if (!m.sh) {
    m.sh = 1;
    for (const f of m.ft)
      if (!f.on) {
        world(f, f.c[0], f.c[2]);
        f.Y = yaw + f.c[3];
        f.t = 0;
        f.up = f.c[1];
      }
  }
  const to = m.ft.map((f, i) => {
      const e = i ? -1 : 1,
        tx = e * mix(0.1, 0.158, ma) + vx * 0.11,
        tz = (e * mix(0.15, 0.185, ma) - 0.01) * st + vz * 0.11,
        ty = st ? (i ? -0.66 : 0.02) : e * 0.16;
      if (fresh) {
        world(f, tx, tz);
        f.Y = yaw + ty;
        f.on = true;
      }
      const l = local(f);
      f.q = f.on ? hypot(l[0] - tx, l[1] - tz) + abs(wrap(f.Y - yaw - ty)) * 0.22 : 0;
      return [tx, tz, ty, l];
    }),
    [A, C] = m.ft;
  if (A.on && C.on) {
    const w = A.q > C.q ? A : C;
    if (w.q > 0.11) {
      w.on = false;
      w.t = 0;
      w.up = d.ank;
    }
  }
  for (const [i, f] of m.ft.entries()) {
    const c = f.c,
      [tx, tz, ty, l] = to[i],
      a = wrap(f.Y - yaw);
    if (f.on) {
      c[0] = l[0];
      c[1] = d.ank;
      c[2] = l[1];
      c[3] = a;
      c[4] = 0;
    } else {
      f.t = min(1, f.t + dt / 0.18);
      const h = ss(0, 1, f.t),
        r = sin(f.t * PI);
      c[0] = mix(l[0], tx, h);
      c[1] = d.ank + (f.up - d.ank) * (1 - h) + 0.045 * r;
      c[2] = mix(l[1], tz, h);
      c[3] = a + wrap(ty - a) * h;
      c[4] = -0.22 * r;
      if (f.t >= 1) {
        world(f, tx, tz);
        f.Y = yaw + ty;
        f.on = true;
      }
    }
    const r = hypot(c[0], c[2]);
    if (r > 0.52) {
      c[0] *= 0.52 / r;
      c[2] *= 0.52 / r;
    }
    f.n = null;
    f.g = 0;
    if (o.floor) {
      const X = x + (c[0] * cy + c[2] * sy) * K,
        Z = z + (-c[0] * sy + c[2] * cy) * K;
      f.g = clamp((o.floor(X, Z) - y) / K, -0.22, 0.22);
    }
  }
  m.x = x;
  m.z = z;
  m.yaw = yaw;
  m.v = 0;
  m.ac = 0;
  m.k = 0;
  m.go = false;
  m.still = 0;
  m.hk = 0;
  m.bk = 0;
  let h = 0.88 - (o.low ?? mix(0.045, 0.066, ma)) * st;
  const LL = (d.L1 + d.L2) * 0.992;
  for (const [i, f] of m.ft.entries())
    h = min(h, f.c[1] + f.g + Math.sqrt(max(0.04, LL * LL - (f.c[2] - d.hip.z) ** 2 - (f.c[0] - (i ? -0.09 : 0.09)) ** 2)));
  b.hips.position.set(0, max(h, 0.6) - d.thY, d.hip.z + (A.c[2] + C.c[2]) * 0.25);
  b.hips.rotation.set(0.04 * st, -0.13 * st, 0);
  b.spine.rotation.set(0.03, -0.07 * st, 0);
  b.chest.rotation.set(0.02, -0.08 * st, 0);
  plant(p);
  for (const s of S) {
    put(p, s, 0.27, 0.9, 0.09, 0.7, -0.3, -0.7, 0.12, -1, 0.1, -1, 0, 0.1);
    grip(p, s, 0.3, 0.45, 0.3);
  }
  face(p, 0.2 * st, 0);
  p.held = 0;
}
// ---- punches. n: 0 left jab, 1 right cross, 2 left hook, 3 right uppercut, 4 a right thrown on the run, -1 only the guard. u: 0..1, lands at .35
// T: the chin to hit, in the person's own space. run: the legs are busy running
export const REACH = [0.8, 0.78, 0.66, 0.62, 0.86],
  LAND = 0.35;
const TW = [
    [0.06, -0.34],
    [-0.24, 0.98],
    [0.34, -0.78],
    [-0.26, 0.84],
    [-0.42, 1.05],
  ],
  LEAN = [
    [0.02, 0.07],
    [0.04, 0.17],
    [0.05, 0.04],
    [0.2, -0.1],
    [0.02, 0.26],
  ],
  DIP = [
    [0, 0.01],
    [0.01, 0.03],
    [0.03, 0.01],
    [0.12, -0.03],
    [0, 0.02],
  ];
export function fists(p, o) {
  const b = p.b,
    { n = -1, t = 0, run = 0, T } = o,
    u = o.u || 0,
    on = n >= 0,
    R = n === 1 || n > 2,
    s = R ? 'R' : 'L',
    e = R ? -1 : 1,
    w = on ? ss(0, 0.13, u) * (1 - ss(0.14, 0.3, u)) : 0,
    x = on ? ss(0.15, 0.34, u) * (1 - ss(0.46, 0.98, u)) : 0,
    q = on ? 0 : 1;
  const tw = mix(-0.3, -0.1, run) + (on ? TW[n][0] * w + TW[n][1] * x : 0),
    ln = 0.1 + (on ? LEAN[n][0] * w + LEAN[n][1] * x : 0) - 0.02 * run,
    H0 = b.hips;
  if (run) {
    H0.rotation.y += tw * 0.12;
    b.spine.rotation.y += tw * 0.42;
    b.chest.rotation.y += tw * 0.46;
    b.chest.rotation.x += ln * 0.5;
  } else {
    H0.position.y -= (on ? DIP[n][0] * w + DIP[n][1] * x : 0) + q * (0.007 + 0.007 * sin(t * 6.3));
    H0.position.x += q * 0.01 * sin(t * 3.15);
    H0.position.z += 0.05 * x;
    H0.rotation.set(ln * 0.42, tw * 0.46, 0);
    b.spine.rotation.set(ln * 0.32, tw * 0.25, 0);
    b.chest.rotation.set(ln * 0.3, tw * 0.29, on && n === 2 ? -0.1 * x : 0);
    on && n !== 0 ? plant(p, R ? 1 : 0, x, R ? 0.62 : -0.62) : plant(p);
  }
  mid(p);
  const c = o.up || 0; // up: fists a little higher, for when you look over them yourself
  for (const [i, h] of S.entries()) {
    const k = i ? -1 : 1,
      hit = on && h === s;
    G.set(
      M.x * 0.6 + k * (i ? 0.082 : 0.105) + k * 0.02 * c,
      M.y + 0.015 + 0.045 * c + q * 0.008 * sin(t * 6.3 + i),
      M.z + (i ? 0.205 : 0.285) + 0.1 * c,
    );
    a2.set(k * 0.34, -1, -0.08);
    a3.set(-k * 0.14, 0.92, 0.4);
    a4.set(-k * 0.86, -0.04, -0.44);
    if (hit) {
      shoulder(p, h);
      if (n === 2) {
        const g = ss(0.03, 0.22, u) * (1 - ss(0.52, 0.98, u)),
          r = ss(0.15, 0.42, u);
        W.set(T.x + k * mix(0.36, -0.09, r), T.y - 0.015, mix(M.z + 0.17, T.z - 0.03, sin((min(1, r * 1.25) * PI) / 2)));
        G.lerp(W, g);
        a2.lerp(H.set(k, 0.16, -0.3), g);
        a3.lerp(H.set(-k, 0.06, mix(0.85, -0.12, r)), g);
        a4.lerp(H.set(0, -0.3, -1), g);
      } else if (n === 3) {
        const g = ss(0.01, 0.15, u) * (1 - ss(0.54, 0.98, u)),
          r = ss(0.15, 0.4, u);
        W.set(
          mix(k * 0.17, T.x + k * 0.01, r),
          mix(M.y - 0.4, T.y - 0.07 + 0.05 * ss(0.35, 0.46, u), r),
          mix(M.z + 0.16, T.z - 0.05, ss(0, 0.8, r)),
        );
        G.lerp(W, g);
        a2.lerp(H.set(k * 0.42, -1, -0.45), g);
        a3.lerp(H.set(0, 1, mix(0.8, 0.12, r)), g);
        a4.lerp(H.set(0, 0.25, -1), g);
      } else {
        Dn.set(T.x, T.y, T.z).sub(P).normalize();
        const f = n === 0 ? 0 : 0.07 * w;
        G.x += k * f;
        G.z -= f * 1.6;
        W.copy(T).addScaledVector(Dn, -0.075);
        if (n === 4) W.y += 0.05 * sin(PI * x);
        G.lerp(W, x);
        if (n === 4) {
          G.y += 0.1 * w;
          G.x += k * 0.08 * w;
        }
        const g = ss(0.1, 0.8, x);
        a2.lerp(H.set(k * 0.8, n === 4 ? 0.1 : -0.62, 0), x);
        a3.lerp(Dn, g);
        a4.lerp(H.set(-k * 0.22, -1, 0.1), g);
      }
    }
    reach(p, h, a1.copy(G), a2, a3, a4);
    FIST(p, h);
  }
  p.st && ((p.st.y *= 0.8), (p.st.p *= 0.8));
  face(p, clamp(-tw * 0.92, -0.85, 0.85), -ln * 0.8 + 0.07);
  p.held = 1;
}
// ---- taking one: u 0..1, n the punch that landed, s how hard
const BACK = [0.42, 0.58, 0.14, 0.95, 0.8],
  SIDE = [0.1, -0.42, 0.95, 0.05, -0.25];
export function reel(p, { u, n, s = 1 }) {
  const b = p.b,
    a = ss(0, 0.09, u) * (1 - ss(0.2, 0.72, u)),
    c = ss(0.02, 0.2, u) * (1 - ss(0.42, 1, u)),
    k = BACK[n] * s,
    y = SIDE[n] * s,
    j = ss(0.34, 0.58, u) * (1 - ss(0.9, 1, u));
  b.hips.position.y -= 0.055 * c;
  b.hips.position.z -= 0.045 * c;
  b.hips.rotation.set(-0.12 * c * k + 0.05, y * 0.22 * c, -y * 0.08 * c);
  b.spine.rotation.set(-0.26 * c * k + 0.1 * j, y * 0.28 * c, -y * 0.08 * c);
  b.chest.rotation.set(-0.3 * c * k + 0.1 * j, y * 0.3 * c, -y * 0.1 * c);
  plant(p);
  mid(p);
  for (const [i, h] of S.entries()) {
    const w = i ? -1 : 1;
    own(p, h, mix(0.27, 0.38, c), mix(-0.3, -0.1, c), mix(0.16, 0.34, c), 0.9, -0.8, -0.4, 0.35, -0.25 + 0.55 * c, 1, -0.3, -1, 0.1);
    if (i && j > 0.01) {
      const q = ['ua', 'fa', 'ha'].map((z) => b[z + h].quaternion.clone());
      own(p, h, 0.055, 0.1, 0.165, 0.75, -1, 0.1, -0.35, 0.92, -0.12, -0.35, 0.05, -1);
      ['ua', 'fa', 'ha'].forEach((z, m) => b[z + h].quaternion.copy(q[m].slerp(b[z + h].quaternion, j)));
    }
    grip(p, h, mix(0.45, 0.15, c), mix(0.6, 0.2, c), 0.3);
  }
  b.neck.rotation.set(-0.42 * a * k + 0.1 * j, y * 0.42 * a, -y * 0.2 * a);
  b.head.rotation.set(-0.5 * a * k + 0.12 * j, y * 0.52 * a + 0.12 * j, -y * 0.24 * a);
  p.held = 1;
}
// ---- on the floor. The person's own origin ends up between the feet, so getting up needs no sliding about
function bend(p, s, y, z, foot, out = 0.1) {
  const D = dims(p),
    d = D[s],
    b = p.b,
    h = b.hips,
    hx = h.rotation.x;
  P.copy(d.hipj).applyQuaternion(h.quaternion).add(h.position);
  const dy = y - P.y,
    dz = z - P.z,
    r = clamp(hypot(dy, dz), 0.16, (D.L1 + D.L2) * 0.997),
    f = atan2(dz, -dy) + acos(clamp((D.L1 ** 2 + r * r - D.L2 ** 2) / (2 * D.L1 * r), -1, 1)),
    k = PI - acos(clamp((D.L1 ** 2 + D.L2 ** 2 - r * r) / (2 * D.L1 * D.L2), -1, 1));
  b['th' + s].rotation.set(-f - hx, 0, d.k * out);
  b['sh' + s].rotation.set(k, 0, 0);
  b['fo' + s].rotation.set(foot + f - k, 0, -d.k * out * 0.6);
  b['to' + s].rotation.set(0, 0, 0);
}
const spineTo = (b, h, s, c) => {
  b.hips.rotation.set(h, 0, 0);
  b.spine.rotation.set(s, 0, 0);
  b.chest.rotation.set(c, 0, 0);
};
function lie(p, t, bag) {
  const b = p.b,
    r = bag ? 0.2 : 0,
    br = 0.012 * sin(t * 3.1);
  b.hips.position.set(0, 0.128, -0.5);
  spineTo(b, -PI / 2 + r * 0.55, r * 0.35 + br, r * 0.25 - br);
  bend(p, 'L', 0.115, 0.33, -0.95, 0.16);
  bend(p, 'R', 0.085, -0.02, -0.06, 0.14);
  const y = 0.095 + r * 0.25;
  put(p, 'L', 0.62, y, -0.98, 0.6, -0.7, -0.5, 0.85, 0.0, 0.25, -0.15, 1, 0);
  put(p, 'R', 0.52, y, -1.42, 1, -0.6, 0.2, 0.45, 0.02, -0.85, -0.15, 1, 0.1);
  for (const s of S) grip(p, s, 0.38, 0.55, 0.3);
  b.neck.rotation.set(r * 0.4 - 0.02, 0.22, 0);
  b.head.rotation.set(r * 0.3, 0.34 + 0.06 * sin(t * 1.9), 0.05);
}
function prop(p, t, bag) {
  const b = p.b;
  b.hips.position.set(0, 0.118, -0.5);
  spineTo(b, -0.5, 0.24, 0.26);
  bend(p, 'L', 0.1, 0.1, 0, 0.14);
  bend(p, 'R', 0.1, 0.02, 0, 0.16);
  mid(p);
  put(p, 'L', 0.31, 0.075, -0.8, 0.55, 0.25, -1, 0.55, -0.12, -0.7, 0, -1, -0.1);
  grip(p, 'L', 0.05, 0.1, 0.1);
  own(p, 'R', 0.075, 0.13, 0.165, 0.8, -1, 0.1, -0.3, 0.95, -0.1, -0.35, 0.05, -1);
  grip(p, 'R', 0.35, 0.5, 0.3);
  const w = 0.22 * sin(t * 7.5) * max(0, sin(t * 1.6 + 1));
  b.neck.rotation.set(0.12, w * 0.4, 0);
  b.head.rotation.set(0.16, w * 0.6, 0.05);
}
export function squat(p) {
  const b = p.b;
  b.hips.position.set(0, 0.5, -0.24);
  spineTo(b, 0.62, 0.3, 0.22);
  bend(p, 'L', 0.08, 0.145, 0, 0.13);
  bend(p, 'R', 0.15, -0.165, 0.85, 0.12);
  b.toR.rotation.set(-0.85, 0, 0);
  put(p, 'L', 0.15, 0.585, 0.215, 0.9, 0.2, -0.6, -0.25, -0.55, 0.8, -0.1, -0.8, -0.5);
  put(p, 'R', 0.165, 0.52, 0.1, 0.9, 0.2, -0.6, -0.2, -0.6, 0.75, -0.1, -0.8, -0.5);
  for (const s of S) grip(p, s, 0.45, 0.6, 0.3);
  b.neck.rotation.set(-0.3, 0, 0);
  b.head.rotation.set(-0.42, 0, 0);
}
function topple(p, u, q = 1) {
  const b = p.b,
    r = ss(0.0, 0.95, u),
    up = sin(PI * clamp(u * 1.15, 0, 1));
  b.hips.position.set(0, mix(0.9, 0.128, ss(0.1, 0.93, u) ** 1.2) + 0.05 * up * q, -0.5 * ss(0, 0.9, u));
  spineTo(b, (-PI / 2) * r, -0.1 * up, -0.06 * up);
  for (const [i, s] of S.entries()) {
    const k = i ? -1 : 1,
      v = ss(0.12, 0.62, u);
    b['th' + s].rotation.set(-(i ? 0.95 : 0.7) * v, 0, k * 0.12 * v);
    b['sh' + s].rotation.set((i ? 1.0 : 0.62) * v, 0, 0);
    b['fo' + s].rotation.set(0.25 * v, 0, 0);
    b['to' + s].rotation.set(0, 0, 0);
  }
  mid(p);
  for (const [i, s] of S.entries()) {
    own(p, s, 0.36 + 0.1 * u, mix(-0.16, 0.12, r), mix(0.38, 0.26, r) + (i ? 0.05 : 0), 0.9, -0.6, -0.3, 0.45, 0.45, 1, -0.2, -0.8, 0.5);
    grip(p, s, 0.1, 0.16, 0.1);
  }
  b.neck.rotation.set(mix(-0.3, 0.3, ss(0.1, 0.6, u)), 0, 0);
  b.head.rotation.set(mix(-0.34, 0.26, ss(0.1, 0.6, u)), 0, 0);
}
// T seconds since the punch, L seconds spent lying there. Before UP(L) the whole body is posed here, after it squat() melts into a stance
export const FALL = 0.6,
  UP = (L) => FALL + L + 1.95;
export function floored(p, T, L, t, bag) {
  const a = T - FALL,
    c = a - L;
  if (a < 0) {
    topple(p, T / FALL);
    return;
  }
  if (a < 0.3) {
    topple(p, 1);
    over(p, ss(0, 1, a / 0.3), () => lie(p, t, bag));
    p.b.hips.position.y += 0.035 * sin(PI * min(1, a / 0.2));
  } else if (c < 0) lie(p, t, bag);
  else if (c < 0.7) {
    lie(p, t, bag);
    over(p, ss(0, 0.7, c), () => prop(p, t, bag));
  } else if (c < 1.25) prop(p, t, bag);
  else {
    prop(p, t, bag);
    over(p, ss(1.25, 1.9, c), () => squat(p));
    p.b.hips.position.y += 0.06 * sin(PI * clamp((c - 1.25) / 0.65, 0, 1));
  }
  p.held = 1;
}
// how flat somebody is lying: 0 upright, 1 on the floor
export const flat = (T, L) => ss(0.1, 0.85, T / FALL) * (1 - ss(0.1, 0.7, T - FALL - L) * 0.45 - ss(1.25, 1.9, T - FALL - L) * 0.55);
