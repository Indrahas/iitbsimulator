// Cameras. First person sits at eye height and never leaves your body. The chase camera is a boom that is cast against
// walls and hills every frame: it swings aside first, shortens second, and drops into your eyes when there is no room at all.
import * as THREE from 'three';
import { D, ground, farGround, buildingAt, calm, X0, X1, Z0, Z1 } from './core.js';
import { sightAt } from './inside.js';
let CG = null;
const ck = (i, j) => (i + 200) * 1000 + j + 200,
  CC = 60;
function cityGrid() {
  CG = new Map();
  const B = D.cityB,
    v = new DataView(B.buffer),
    n = B.length / 8;
  for (let i = 0; i < n; i++) {
    const o = i * 8,
      x = v.getInt16(o, true) / 5,
      z = v.getInt16(o + 2, true) / 5,
      w = B[o + 4] / 4,
      l = B[o + 5] / 4,
      a = (B[o + 6] / 255) * Math.PI,
      r = Math.hypot(w, l),
      e = [x, z, w, l, Math.cos(a), Math.sin(a), farGround(x, z) + B[o + 7] / 2];
    for (let p = Math.floor((x - r) / CC); p <= Math.floor((x + r) / CC); p++)
      for (let q = Math.floor((z - r) / CC); q <= Math.floor((z + r) / CC); q++) {
        const k = ck(p, q);
        (CG.get(k) || CG.set(k, []).get(k)).push(e);
      }
  }
}
export function roofAt(x, z, pad = 0) {
  // top of whatever building stands here, or a very low number
  CG || cityGrid();
  let t = -1e9,
    b = buildingAt(x, z);
  if (b) t = b.top;
  if (pad && !b)
    for (let a = 0; a < 6.2; a += 0.785) {
      b = buildingAt(x + Math.cos(a) * pad, z + Math.sin(a) * pad);
      if (b) t = Math.max(t, b.top);
    }
  for (const c of CG.get(ck(Math.floor(x / CC), Math.floor(z / CC))) || []) {
    const dx = x - c[0],
      dz = z - c[1];
    if (Math.abs(dx * c[4] + dz * c[5]) < c[2] + pad && Math.abs(dz * c[4] - dx * c[5]) < c[3] + pad) t = Math.max(t, c[6]);
  }
  return t;
}
const O = [
  [0, 0],
  [0.38, 0],
  [-0.38, 0],
  [0, 0.38],
  [0, -0.38],
];
export function boom(p, yaw, pitch, max) {
  // how long can the arm be in this direction?
  const c = Math.cos(pitch),
    dx = -Math.sin(yaw) * c,
    dz = -Math.cos(yaw) * c,
    dy = Math.sin(pitch);
  for (let t = 0.4; t <= max; t += 0.3) {
    const x = p.x + dx * t,
      y = p.y + dy * t,
      z = p.z + dz * t;
    if (y < ground(x, z) + 0.3) return Math.max(0, t - 0.3);
    for (const [a, b] of O) if (sightAt(x + a, y, z + b)) return Math.max(0, t - 0.35);
  }
  return max;
}
const ease = (a, b, k) => a + (b - a) * Math.min(1, k),
  wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a));
export function makeViews(cam) {
  const S = { off: 0, up: 0, L: 6, tight: false, bob: 0, roll: 0, v: new THREE.Vector3(), blend: null },
    f = new THREE.Vector3(),
    e = new THREE.Euler(0, 0, 0, 'YXZ');
  const look = (yaw, pitch, roll = 0) => {
    e.set(-pitch, yaw + Math.PI, roll);
    cam.quaternion.setFromEuler(e);
  };
  return {
    S,
    reset(L) {
      S.off = S.up = 0;
      S.L = L;
      S.tight = false;
      S.v.set(0, 0, 0);
      S.roll = 0;
    },
    // returns true when it had to fall back to first person
    chase(p, yaw, pitch, dist, dt, h = 0.35) {
      const L0 = boom(p, yaw, pitch, dist);
      let to = 0,
        ut = 0;
      if (L0 < dist * 0.86) {
        let best = L0 + 0.35 - Math.abs(S.off) * 0.5;
        for (const o of [0.28, -0.28, 0.55, -0.55, 0.85, -0.85, 1.2, -1.2, 0])
          for (const u of [0, 0.3, 0.62]) {
            if ((!o && !u) || pitch + u > 1.25) continue;
            const s =
              boom(p, yaw + o, pitch + u, dist) -
              (Math.abs(o) * 0.3 + u * 0.38 + Math.abs(o - S.off) * 0.12 + Math.abs(u - S.up) * 0.1) * dist;
            if (s > best) {
              best = s;
              to = o;
              ut = u;
            }
          }
      }
      S.off = ease(S.off, to, dt * (to ? 5 : 2.2));
      S.up = ease(S.up, ut, dt * (ut ? 5 : 2.2));
      const L = boom(p, yaw + S.off, pitch + S.up, dist);
      S.L = L < S.L ? L : ease(S.L, L, dt * 2.6);
      S.tight = S.tight ? S.L < 2.6 : S.L < 1.7;
      if (S.tight) return true;
      const y = yaw + S.off,
        q = pitch + S.up,
        c = Math.cos(q),
        dx = -Math.sin(y) * c,
        dz = -Math.cos(y) * c;
      cam.position.set(p.x + dx * S.L, p.y + Math.sin(q) * S.L, p.z + dz * S.L);
      for (let i = 0; i < 12 && S.L > 0.3 && sightAt(cam.position.x, cam.position.y, cam.position.z); i++) {
        S.L = Math.max(0.3, S.L - 0.35);
        cam.position.set(p.x + dx * S.L, p.y + Math.sin(q) * S.L, p.z + dz * S.L);
      }
      cam.position.y = Math.max(cam.position.y, ground(cam.position.x, cam.position.z) + 0.3);
      cam.up.set(0, 1, 0);
      cam.lookAt(p.x - dx * 3, p.y + h - Math.sin(q) * 2.2, p.z - dz * 3);
      return false;
    },
    eyes(x, y, z, yaw, pitch, step = 0, amp = 0, roll = 0) {
      S.bob = ease(S.bob, calm ? 0 : amp, 0.12);
      cam.position.set(
        x + Math.cos(yaw) * Math.sin(step) * 0.018 * S.bob,
        y + Math.abs(Math.cos(step)) * 0.035 * S.bob,
        z - Math.sin(yaw) * Math.sin(step) * 0.018 * S.bob,
      );
      look(yaw, pitch, roll);
    },
    drone(D3, dt, k) {
      // k: side, ahead, up, fast
      const p = D3.p,
        fl = Math.max(farGround(p.x, p.z), roofAt(p.x, p.z)),
        agl = p.y - fl,
        sp = Math.min(80, 9 + Math.max(0, agl) * 0.5) * (k.run ? 2.5 : 1),
        fx = Math.sin(D3.yaw),
        fz = Math.cos(D3.yaw);
      f.set((fx * k.z - fz * k.x) * sp, k.y * Math.min(45, 7 + agl * 0.45) * (k.run ? 1.8 : 1), (fz * k.z + fx * k.x) * sp);
      S.v.lerp(f, Math.min(1, dt * (f.lengthSq() > S.v.lengthSq() ? 2.4 : 3.4)));
      const hit = (x, z) => p.y < roofAt(x, z, 1.6) + 1.2;
      let nx = p.x + S.v.x * dt,
        nz = p.z + S.v.z * dt;
      if (hit(nx, nz) && !hit(p.x, p.z)) {
        if (!hit(nx, p.z)) {
          nz = p.z;
          S.v.z *= 0.5;
        } else if (!hit(p.x, nz)) {
          nx = p.x;
          S.v.x *= 0.5;
        } else {
          nx = p.x;
          nz = p.z;
          S.v.x *= 0.2;
          S.v.z *= 0.2;
        }
      }
      p.x = THREE.MathUtils.clamp(nx, -3500, 3500);
      p.z = THREE.MathUtils.clamp(nz, -3500, 3500);
      p.y = Math.min(900, p.y + S.v.y * dt);
      const lo = Math.max(farGround(p.x, p.z) + 1.8, roofAt(p.x, p.z, 1.6) + 1.6);
      if (p.y < lo) {
        p.y = Math.max(ease(p.y, lo, dt * 9), Math.max(farGround(p.x, p.z), roofAt(p.x, p.z)) + 0.7);
        S.v.y = Math.max(0, S.v.y);
      }
      S.roll = ease(S.roll, calm ? 0 : -k.x * 0.09 - (k.turn || 0) * 0.1, dt * 2.5);
      cam.position.copy(p);
      look(D3.yaw, D3.pitch, S.roll);
    },
    // glide from the previous camera to the new one, coming down on it from above so it does not cut through roofs
    from(ms) {
      S.blend = calm || document.hidden ? null : { p: cam.position.clone(), q: cam.quaternion.clone(), f: cam.fov, t: 0, ms };
    },
    settle(dt, fov) {
      const b = S.blend;
      let F = fov;
      if (b) {
        b.t = Math.min(1, b.t + (dt * 1000) / b.ms);
        const t = b.t,
          e = t * t * (3 - 2 * t),
          h = b.p.y - cam.position.y > 25 ? 1 - (1 - e) ** 3 : e,
          vy = b.p.y - cam.position.y > 25 ? e * e : e;
        f.copy(cam.position);
        cam.position.set(b.p.x + (f.x - b.p.x) * h, b.p.y + (f.y - b.p.y) * vy, b.p.z + (f.z - b.p.z) * h);
        const q = cam.quaternion.clone();
        cam.quaternion.copy(b.q).slerp(q, e);
        F = b.f + (fov - b.f) * e;
        if (t >= 1) S.blend = null;
      }
      if (Math.abs(cam.fov - F) > 0.01) {
        cam.fov = F;
        cam.updateProjectionMatrix();
      }
    },
    get gliding() {
      return !!S.blend;
    },
    ease,
    wrap,
  };
}
