// Grows one model per species: trunk, limbs, twigs and leaf cards, in metres.
import * as THREE from 'three';
import { rng } from './core.js';
import { CELL } from './leaves.js';
// Order matches the species ids in data/trees.json. H height, R crown radius, tint multiplies the leaf texture.
export const SP = [
  {
    n: 'Rain tree',
    H: 14,
    R: 7.4,
    env: 'umb',
    fork: 0.2,
    lobes: 17,
    lr: 2.5,
    flat: 0.62,
    per: 9,
    size: 2.5,
    cell: 'feather',
    trunk: 0.42,
    limbs: 6,
    tint: [0.86, 0.98, 0.78],
  },
  {
    n: 'Mango',
    H: 9.5,
    R: 4.1,
    env: 'dome',
    fork: 0.2,
    lobes: 15,
    lr: 1.55,
    flat: 0.85,
    per: 8,
    size: 1.55,
    cell: 'mango',
    trunk: 0.28,
    limbs: 5,
    tint: [0.8, 0.94, 0.8],
  },
  { n: 'Asopalav', H: 10, R: 1.25, env: 'column', cell: 'droop', trunk: 0.13, size: 1.5, tint: [0.86, 1, 0.82] },
  {
    n: 'Copperpod',
    H: 10.5,
    R: 3.9,
    env: 'dome',
    cy: 0.68,
    ry: 0.27,
    fork: 0.3,
    lobes: 14,
    lr: 1.55,
    flat: 0.7,
    per: 8,
    size: 1.9,
    cell: 'feather',
    bloom: 'yellow',
    bk: 0.26,
    trunk: 0.24,
    limbs: 5,
    tint: [0.86, 0.98, 0.74],
  },
  {
    n: 'Gulmohar',
    H: 8.5,
    R: 5.2,
    env: 'umb',
    fork: 0.24,
    lobes: 14,
    lr: 1.8,
    flat: 0.45,
    per: 8,
    size: 1.95,
    cell: 'feather',
    bloom: 'red',
    bk: 0.32,
    trunk: 0.25,
    limbs: 5,
    tint: [0.98, 1.08, 0.76],
  },
  {
    n: 'Teak',
    H: 11.5,
    R: 2.7,
    env: 'dome',
    cy: 0.62,
    ry: 0.36,
    fork: 0.3,
    lobes: 13,
    lr: 1.15,
    flat: 0.8,
    per: 7,
    size: 1.7,
    cell: 'teak',
    trunk: 0.18,
    limbs: 5,
    tint: [1, 1, 0.86],
    bark: [1.15, 1.1, 1],
  },
  {
    n: 'Native scrub',
    H: 5.4,
    R: 2.3,
    env: 'dome',
    cy: 0.6,
    ry: 0.38,
    fork: 0.1,
    lobes: 11,
    lr: 0.95,
    flat: 0.85,
    per: 8,
    size: 1.05,
    cell: 'small',
    trunk: 0.1,
    limbs: 5,
    tint: [0.96, 1, 0.82],
  },
  {
    n: 'Eucalyptus, suru',
    H: 16,
    R: 2.7,
    env: 'tall',
    fork: 0.42,
    lobes: 13,
    lr: 1.35,
    flat: 1.05,
    per: 7,
    size: 1.8,
    cell: 'wisp',
    trunk: 0.2,
    limbs: 5,
    tint: [0.92, 1, 0.92],
    bark: [1.9, 1.8, 1.65],
  },
  { n: 'Coconut', H: 12.5, R: 4.1, palm: 'coco', trunk: 0.16, tint: [1, 1.02, 0.8] },
  { n: 'Toddy palm', H: 12.5, R: 2.2, palm: 'fan', trunk: 0.21, tint: [0.88, 0.95, 0.84] },
  { n: 'Bottle palm', H: 9.5, R: 3.1, palm: 'royal', trunk: 0.25, tint: [0.96, 1.05, 0.8] },
  {
    n: 'Silk cotton, African tulip',
    H: 15.5,
    R: 4.1,
    env: 'tall',
    fork: 0.3,
    lobes: 14,
    lr: 1.65,
    flat: 0.75,
    per: 8,
    size: 1.75,
    cell: 'mango',
    bloom: 'orange',
    bk: 0.1,
    trunk: 0.34,
    limbs: 6,
    tint: [1.02, 1.1, 0.86],
  },
  {
    n: 'Shrub',
    H: 1.5,
    R: 1.1,
    env: 'dome',
    cy: 0.5,
    ry: 0.45,
    fork: 0.05,
    lobes: 6,
    lr: 0.55,
    flat: 0.9,
    per: 6,
    size: 0.7,
    cell: 'small',
    trunk: 0.03,
    limbs: 4,
    tint: [1, 1.08, 0.82],
  },
  {
    n: 'Rain tree',
    H: 14,
    R: 7,
    env: 'umb',
    fork: 0.27,
    lobes: 15,
    lr: 2.6,
    flat: 0.66,
    per: 9,
    size: 2.5,
    cell: 'feather',
    trunk: 0.46,
    limbs: 5,
    seed: 50,
    tint: [0.8, 0.95, 0.76],
  },
  {
    n: 'Mango',
    H: 9.5,
    R: 3.9,
    env: 'dome',
    fork: 0.24,
    lobes: 13,
    lr: 1.6,
    flat: 0.9,
    per: 8,
    size: 1.6,
    cell: 'mango',
    trunk: 0.26,
    limbs: 4,
    seed: 60,
    tint: [0.9, 1, 0.76],
  },
  {
    n: 'Bougainvillea',
    H: 1.7,
    R: 1.2,
    env: 'dome',
    cy: 0.52,
    ry: 0.46,
    fork: 0.05,
    lobes: 6,
    lr: 0.55,
    flat: 0.9,
    per: 6,
    size: 0.72,
    cell: 'small',
    bloom: 'pink',
    bk: 0.6,
    trunk: 0.03,
    limbs: 4,
    seed: 70,
    tint: [1, 1.05, 0.82],
  },
];
const V = (x, y, z) => new THREE.Vector3(x, y, z);
// ways up: the trunk, then one limb. Each point is x, y, z and the thickness there
const CLIMB = {
  0: 'rain tree',
  13: 'rain tree',
  1: 'mango tree',
  14: 'mango tree',
  3: 'copperpod',
  4: 'gulmohar',
  11: 'silk cotton tree',
  8: 'coconut palm',
  9: 'toddy palm',
};
export function grow(i, lod) {
  const ways = [];
  const s = SP[i],
    R = rng((s.seed || i * 31) + 7),
    p = [],
    n = [],
    uv = [],
    t = [],
    ix = [],
    H = s.H,
    bark = s.bark || [1, 1, 1],
    lo = lod > 0;
  const vert = (a, b, u, v, leaf, ao, ph) => {
    p.push(a.x, a.y, a.z);
    n.push(b.x, b.y, b.z);
    uv.push(u, v);
    t.push(leaf, ao, ph);
    return p.length / 3 - 1;
  };
  const tube = (P, r, sd, ao = 1) => {
    let prev = -1,
      L = 0;
    P.forEach((c, k) => {
      const d = (P[k + 1] || c)
          .clone()
          .sub(P[k - 1] || c)
          .normalize(),
        a = Math.abs(d.y) < 0.9 ? V(0, 1, 0) : V(1, 0, 0),
        u = a.cross(d).normalize(),
        w = d.clone().cross(u);
      if (k) L += c.distanceTo(P[k - 1]);
      const f = p.length / 3;
      for (let q = 0; q <= sd; q++) {
        const g = (q / sd) * 6.2832,
          m = u.clone().multiplyScalar(Math.cos(g)).addScaledVector(w, Math.sin(g));
        vert(c.clone().addScaledVector(m, r[k]), m, (q / sd) * Math.max(1, Math.round(r[k] * 6)), L * 0.45, 0, ao * (k ? 1 : 0.75), 0);
      }
      if (prev >= 0) for (let q = 0; q < sd; q++) ix.push(prev + q, f + q, prev + q + 1, prev + q + 1, f + q, f + q + 1);
      prev = f;
    });
  };
  const curve = (a, b, up, k) => {
    const o = [],
      m = a
        .clone()
        .lerp(b, 0.5)
        .add(V(0, up, 0));
    for (let j = 0; j <= k; j++) {
      const f = j / k,
        g = 1 - f;
      o.push(
        a
          .clone()
          .multiplyScalar(g * g)
          .addScaledVector(m, 2 * f * g)
          .addScaledVector(b, f * f),
      );
    }
    return o;
  };
  const C = V(0, H * (s.cy || 0.62), 0),
    card = (c, nn, up, w, h, cell, ao, ph, cen = C) => {
      const k = CELL[cell],
        cx = (k % 4) / 4,
        cy = ((k / 4) | 0) / 3,
        x = up.clone().cross(nn).normalize(),
        y = nn.clone().cross(x).normalize(),
        q = [];
      for (const [a, b] of [
        [-1, 1],
        [1, 1],
        [1, -1],
        [-1, -1],
      ]) {
        const e = c
            .clone()
            .addScaledVector(x, (a * w) / 2)
            .addScaledVector(y, (b * h) / 2),
          o = e.clone().sub(cen);
        o.y = o.y * 1.2 + H * 0.05;
        o.normalize()
          .addScaledVector(nn, 0.25 * Math.sign(o.dot(nn) || 1))
          .add(V(0, 0.22, 0))
          .normalize();
        q.push(vert(e, o, cx + (a * 0.488 + 0.5) / 4, cy + (0.5 - b * 0.488) / 3, 1, ao, ph + a * 0.3));
      }
      ix.push(q[0], q[3], q[1], q[1], q[3], q[2]);
    };
  const rnd = () => V(R() * 2 - 1, R() * 2 - 1, R() * 2 - 1).normalize();
  if (s.palm) {
    const top = V(
        (R() - 0.5) * (s.palm === 'coco' ? 2.2 : 0.3),
        H * (s.palm === 'coco' ? 0.86 : 0.84),
        (R() - 0.5) * (s.palm === 'coco' ? 1.6 : 0.3),
      ),
      k = lo ? 3 : 7,
      P = curve(V(0, -0.3, 0), top, 0, k);
    for (const q of P) q.x -= 0;
    const pr = {
      coco: (f) => 1.5 - 0.75 * Math.min(1, f * 6) + 0.02 - 0.18 * f,
      fan: (f) => 1.25 - 0.3 * f,
      royal: (f) => 0.85 + 0.45 * Math.sin(Math.min(1, f * 1.35) * 3.14) - 0.35 * f,
    }[s.palm];
    if (s.palm === 'coco')
      P.forEach((q, j) => {
        const f = j / k;
        q.x += Math.sin(f * 2.2) * 0.5;
        q.z += Math.sin(f * 1.7) * 0.3;
      });
    const tp = P[k].clone();
    tube(
      P,
      P.map((_, j) => s.trunk * pr(j / k)),
      lo ? 5 : 9,
    );
    if (CLIMB[i]) ways.push({ n: P.length, p: P.map((q, j) => [q.x, q.y, q.z, s.trunk * pr(j / k)]) });
    if (s.palm === 'royal')
      tube(
        [tp, tp.clone().add(V(0, 0.75, 0)), tp.clone().add(V(0, 1.3, 0))],
        [s.trunk * 0.62, s.trunk * 0.55, s.trunk * 0.2],
        lo ? 4 : 8,
        -1,
      );
    if (s.palm === 'royal') tp.y += 1.2; // green crownshaft
    const cc = V(tp.x, tp.y - 0.6, tp.z);
    if (s.palm === 'fan') {
      const m = lo ? 16 : 36;
      for (let j = 0; j < m; j++) {
        const a = j * 2.4,
          e = 1.35 - 2.1 * (j / m),
          d = V(Math.cos(a) * Math.cos(e), Math.sin(e), Math.sin(a) * Math.cos(e)),
          c = tp.clone().addScaledVector(d, 1.05),
          nn = V(-d.x * d.y, 1 - d.y * d.y + 0.15, -d.z * d.y)
            .normalize()
            .addScaledVector(rnd(), 0.3)
            .normalize();
        card(c, nn, d, lo ? 2.3 : 1.75, lo ? 2.1 : 1.75, 'fan', 0.55 + (0.45 * Math.max(0, e + 0.6)) / 1.9, a, cc);
      }
    } else {
      const m = lo ? 12 : s.palm === 'royal' ? 15 : 22,
        seg = lo ? 3 : 5;
      for (let j = 0; j < m; j++) {
        const a = j * 2.4 + R() * 0.3,
          f = j / m,
          e = s.palm === 'royal' ? 1.15 - 1.15 * f : 1.3 - 1.75 * f,
          L = s.R * (0.95 + R() * 0.15) * (f > 0.85 ? 0.85 : 1.1),
          dir = V(Math.cos(a), 0, Math.sin(a)),
          side = V(-Math.sin(a), 0, Math.cos(a));
        let c = tp.clone(),
          el = e,
          pv = null;
        const wd = L * 0.23;
        for (let q = 0; q <= seg; q++) {
          const u = q / seg,
            w = wd * Math.pow(Math.sin(Math.min(1, u * 0.9 + 0.12) * 3.0), 0.6),
            dn = V(0, -w * (0.55 + 0.25 * u), 0),
            up = dir
              .clone()
              .multiplyScalar(-Math.sin(el))
              .add(V(0, Math.cos(el), 0)),
            cu = (u * 0.97 + 0.01) / 4,
            row = 2 / 3,
            v3 = (x) => row + x / 3,
            ao = 0.62 + 0.38 * Math.max(0, 1 - f * 1.1) + u * 0.12,
            r = [
              vert(
                c.clone().addScaledVector(side, -w).add(dn),
                up.clone().addScaledVector(side, -0.6).normalize(),
                cu,
                v3(0.06),
                1,
                ao,
                a + u,
              ),
              vert(c, up, cu, v3(0.5), 1, ao * 0.85, a + u),
              vert(
                c.clone().addScaledVector(side, w).add(dn),
                up.clone().addScaledVector(side, 0.6).normalize(),
                cu,
                v3(0.94),
                1,
                ao,
                a + u,
              ),
            ];
          if (pv) {
            ix.push(pv[0], r[0], pv[1], pv[1], r[0], r[1], pv[1], r[1], pv[2], pv[2], r[1], r[2]);
          }
          pv = r;
          c = c
            .clone()
            .addScaledVector(dir, (Math.cos(el) * L) / seg)
            .add(V(0, (Math.sin(el) * L) / seg, 0));
          el -= ((s.palm === 'royal' ? 1.9 : 1.65) / seg) * (0.6 + u * 0.7);
        }
      }
      if (s.palm === 'coco' && !lo)
        for (let j = 0; j < 6; j++) {
          const a = j * 1.05,
            c = tp.clone().add(V(Math.cos(a) * 0.28, -0.25, Math.sin(a) * 0.28));
          tube([c, c.clone().add(V(0, -0.15, 0)), c.clone().add(V(0, -0.3, 0))], [0.05, 0.13, 0.04], 5, -0.8);
        }
    }
  } else if (s.env === 'column') {
    tube([V(0, -0.3, 0), V(0, H * 0.5, 0), V(0, H * 0.97, 0)], [s.trunk * 1.2, s.trunk * 0.8, 0.03], lo ? 4 : 7);
    const m = lo ? 34 : 96;
    for (let j = 0; j < m; j++) {
      const f = Math.pow((j + 0.5) / m, 0.85),
        y = H * (0.1 + 0.87 * f),
        a = j * 2.4 + R() * 0.4,
        r = s.R * (1.05 - 0.86 * Math.pow(f, 1.5)) * (0.5 + R() * 0.42),
        d = V(Math.cos(a), 0, Math.sin(a)),
        c = V(d.x * r, y, d.z * r),
        nn = d
          .clone()
          .add(V(0, 0.32, 0))
          .addScaledVector(rnd(), 0.35)
          .normalize(),
        z = s.size * (lo ? 1.65 : 1) * (1 - 0.42 * f);
      card(c, nn, V(0, 1, 0), z, z * 1.35, 'droop', 0.55 + 0.45 * Math.min(1, (r / s.R) * 1.1) * (0.75 + 0.25 * f), a);
    }
  } else {
    // lobes of foliage sit on the crown's envelope, limbs reach for the lobes, twigs for the leaves
    const nl = lo ? Math.round(s.lobes * 0.75) : s.lobes,
      L = [],
      ry = H * (s.ry || 0.33);
    for (let j = 0; j < nl; j++) {
      const f = (j + 0.5) / nl,
        a = j * 2.39996 + R() * 0.5;
      let c;
      if (s.env === 'umb') {
        const r = Math.sqrt(f) * (s.R - s.lr * 0.55);
        c = V(Math.cos(a) * r, H - s.lr * s.flat - H * 0.27 * Math.pow(r / s.R, 2.2) - R() * H * 0.07, Math.sin(a) * r);
      } else if (s.env === 'tall') {
        const y = 0.42 + 0.52 * f,
          r = s.R * (1.05 - 0.55 * f) * (0.35 + 0.6 * R());
        c = V(Math.cos(a) * r, H * y, Math.sin(a) * r);
      } else {
        const y = 1 - f * 1.72,
          r = Math.sqrt(Math.max(0, 1 - y * y));
        c = V(Math.cos(a) * r * (s.R - s.lr * 0.6), C.y + y * (ry - s.lr * 0.45), Math.sin(a) * r * (s.R - s.lr * 0.6));
      }
      L.push(c);
    }
    const fk = V((R() - 0.5) * 0.3 * s.trunk * 6, H * s.fork, (R() - 0.5) * 0.3 * s.trunk * 6),
      sd = lo ? 5 : 9;
    const TP = [V(0, -0.35, 0), V(0, 0.25, 0), fk.clone().multiplyScalar(0.55), fk],
      TR = [s.trunk * 1.55, s.trunk * 1.12, s.trunk * 0.95, s.trunk * 0.88];
    tube(TP, TR, sd);
    const G = Array.from({ length: s.limbs }, () => []);
    L.forEach((c) => {
      const a = (Math.atan2(c.z, c.x) + 6.2832) % 6.2832;
      G[Math.floor((a / 6.2832) * s.limbs) % s.limbs].push(c);
    });
    for (const g of G) {
      if (!g.length) continue;
      const m = g.reduce((a, b) => a.add(b), V(0, 0, 0)).multiplyScalar(1 / g.length),
        e = fk.clone().lerp(m, 0.62);
      e.y = Math.min(e.y, m.y - s.lr * 0.3);
      const cu = curve(fk.clone().add(V(0, -0.12, 0)), e, s.env === 'umb' ? -H * 0.035 : H * 0.03, lo ? 2 : 4);
      tube(
        cu,
        cu.map((_, j) => s.trunk * (0.62 - (0.34 * j) / (cu.length - 1))),
        lo ? 3 : 6,
      );
      if (CLIMB[i])
        ways.push({
          n: TP.length,
          p: TP.map((q, j) => [q.x, q.y, q.z, TR[j]]).concat(
            cu.slice(1).map((q, j) => [q.x, q.y, q.z, s.trunk * (0.62 - (0.34 * (j + 1)) / (cu.length - 1))]),
          ),
        });
      if (!lo || s.trunk > 0.2)
        for (const c of g) {
          const b = curve(e.clone().lerp(cu[1], 0.1), c, -0.05 * H, lo ? 1 : 3);
          tube(
            b,
            b.map((_, j) => s.trunk * (0.26 - (0.19 * j) / (b.length - 1))),
            lo ? 3 : 5,
          );
        }
    }
    const per = lo ? 4 : s.per;
    L.forEach((c, j) => {
      for (let q = 0; q < per; q++) {
        let d = rnd();
        if (d.y < -0.25 && R() < 0.6) d.y *= -1;
        const rr = s.lr * (0.45 + R() * 0.5),
          e = c.clone().add(V(d.x * rr, d.y * rr * s.flat, d.z * rr)),
          b = s.bloom && d.y > -0.1 && R() < s.bk * 1.5;
        const top = Math.min(1, Math.max(0, (e.y - (C.y - ry)) / (2 * ry))),
          hr = Math.hypot(e.x, e.z) / s.R,
          ao = Math.min(1, 0.34 + 0.34 * (d.y * 0.5 + 0.5) + 0.22 * top + 0.26 * hr * hr);
        if (!lo && q % 2 === 0 && s.lr > 1.2) tube([c, c.clone().lerp(e, 0.8)], [s.trunk * 0.07, 0.008], 3, 0.8);
        for (let z = 0; z < (lo ? 2 : 3); z++) {
          const o = e.clone().sub(C).normalize(),
            nn = (s.env === 'umb' ? V(0, 1, 0) : o)
              .clone()
              .multiplyScalar(z ? 0.35 : 0.9)
              .addScaledVector(rnd(), 0.85)
              .normalize(),
            sz = s.size * (lo ? 1.5 : 1) * (0.8 + R() * 0.4);
          card(
            e.clone().addScaledVector(rnd(), s.lr * 0.18),
            nn,
            s.cell === 'wisp' ? V(R() * 0.4, 1, R() * 0.4).normalize() : rnd(),
            sz,
            sz,
            b ? s.bloom : s.cell,
            ao,
            j + q,
          );
        }
      }
    });
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(n, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setAttribute('aT', new THREE.Float32BufferAttribute(t, 3));
  g.setIndex(ix);
  let r = 0;
  const c = V(0, H / 2, 0),
    v = V(0, 0, 0);
  for (let k = 0; k < p.length; k += 3) r = Math.max(r, v.set(p[k], p[k + 1], p[k + 2]).distanceTo(c));
  g.userData = { r, cy: H / 2, tris: ix.length / 3, bark, ways, name: CLIMB[i], palm: !!s.palm };
  return g;
}
