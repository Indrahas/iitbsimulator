// Hostels 15 (Trident), 16 (Olympus), 17, 18, 19 and Tansa House.
// 15 and 16 are three Y-shaped towers each around a low mess block; 17, 18 and 19 are one plan, an "8" with two courts.
import { ground, D } from '../core.js';
import { addBlock, addFloor, addBody } from '../inside.js';
const { sin, cos, atan2, hypot, PI, abs, round, min, max } = Math,
  DEG = 180 / PI;
const G = (F, u, v) => {
  const [x, z] = F.uv(u, v);
  return ground(x, z) - F.y + 0.02;
};
const ccw = (r) => {
  let a = 0;
  for (let i = 0; i < r.length; i++) {
    const p = r[i],
      q = r[(i + 1) % r.length];
    a += p[0] * q[1] - q[0] * p[1];
  }
  return a < 0 ? [...r].reverse() : r;
};
const box4 = (a, b, c, d) => [
  [a, c],
  [b, c],
  [b, d],
  [a, d],
];
// ---- a wall seen from outside: walk from a to b with the outside on your left
const edge = (a, b) => {
  const L = hypot(b[0] - a[0], b[1] - a[1]),
    d = [(b[0] - a[0]) / L, (b[1] - a[1]) / L],
    n = [d[1], -d[0]];
  return {
    a,
    b,
    L,
    d,
    n,
    rot: atan2(d[0], d[1]) * DEG,
    face: atan2(n[0], n[1]) * DEG,
    at: (s, o = 0) => [a[0] + d[0] * s + n[0] * o, a[1] + d[1] * s + n[1] * o],
  };
};
function pl(F, e, s0, s1, y0, y1, off, c, k = 0) {
  const A = e.at(s0, off),
    B = e.at(s1, off);
  return F.quad(
    [
      [A[0], y0, A[1]],
      [B[0], y0, B[1]],
      [B[0], y1, B[1]],
      [A[0], y1, A[1]],
    ],
    [e.n[0], 0, e.n[1]],
    c,
    k,
    [
      [s0, y0],
      [s1, y0],
      [s1, y1],
      [s0, y1],
    ],
  );
}
function bx(F, e, s0, s1, y, h, d0, d1, c, o = {}) {
  const m = e.at((s0 + s1) / 2, (d0 + d1) / 2);
  return F.box(m[0], m[1], y, abs(d1 - d0), h, s1 - s0, c, { rot: e.rot, no: 'w', ...o });
}
const vol = (F, ring, y0, y1, holes) =>
  addBlock({ ring: F.ring(ring), holes: holes ? holes.map((h) => F.ring(h)) : null, y0: F.h(y0), y1: F.h(y1), vol: true });
const stop = (F, u, v, y, w, h, d, rot = 0) => F.box(u, v, y, w, h, d, '#fff', { rot, solid: true, block: true, no: 'udnsew' });
function strip(F, A, B, w, n, c, k = 5) {
  const d = [B[0] - A[0], B[1] - A[1], B[2] - A[2]],
    l = hypot(...d),
    p = [n[1] * d[2] - n[2] * d[1], n[2] * d[0] - n[0] * d[2], n[0] * d[1] - n[1] * d[0]].map((q) => ((q / l) * w) / 2);
  F.quad(
    [
      [A[0] - p[0], A[1] - p[1], A[2] - p[2]],
      [B[0] - p[0], B[1] - p[1], B[2] - p[2]],
      [B[0] + p[0], B[1] + p[1], B[2] + p[2]],
      [A[0] + p[0], A[1] + p[1], A[2] + p[2]],
    ],
    n,
    c,
    k,
    [
      [0, 0],
      [l, 0],
      [l, w],
      [0, w],
    ],
  );
}
function disc(F, u, v, y, dir, r, c, off = 0.03, k = 0) {
  const a = dir / DEG,
    s = sin(a),
    e = cos(a),
    g = 0.414,
    P = (p, q) => [u + e * p * r + s * off, y + q * r, v - s * p * r + e * off],
    Q = (l) =>
      F.quad(
        l.map((q) => P(...q)),
        [s, 0, e],
        c,
        k,
        l.map((q) => [q[0] * r, q[1] * r + 9]),
      );
  Q([
    [-1, -g],
    [1, -g],
    [1, g],
    [-1, g],
  ]);
  Q([
    [-1, g],
    [1, g],
    [g, 1],
    [-g, 1],
  ]);
  Q([
    [-g, -1],
    [g, -1],
    [1, -g],
    [-1, -g],
  ]);
}
function wheel(F, v, d) {
  const s = d > 0 ? 1 : -1,
    x = 0.02 * s;
  disc(F, 0, v, 0.33, 90 * s, 0.3, '#6a6a66', 0.02, 12);
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * 2 * PI,
      b = ((i + 1) / 6) * 2 * PI,
      P = (t, r) => [x + 0.005 * s, 0.33 + sin(t) * r, v + cos(t) * r];
    F.quad([P(a, 0.29), P(b, 0.29), P(b, 0.34), P(a, 0.34)], [s, 0, 0], '#1b1b1b', 0, [
      [0, 9],
      [0.2, 9],
      [0.2, 9.05],
      [0, 9.05],
    ]);
  }
}
function cycles(F, u0, v0, u1, v1, n, y0) {
  F.detail(() => {
    const a = atan2(u1 - u0, v1 - v0) * DEG;
    for (let i = 0; i < n; i++) {
      const f = (i + 0.5) / n,
        u = u0 + (u1 - u0) * f,
        v = v0 + (v1 - v0) * f,
        y = y0 ?? G(F, u, v),
        c = ['#1f3f6d', '#7a2020', '#2b2b2b', '#3c6b3a', '#8a8a86'][(i * 7) % 5];
      F.on(u, v, y, a + 90 + (((i * 37) % 9) - 4));
      for (const v of [-0.52, 0.52]) for (const d of [1, -1]) wheel(F, v, d);
      for (const d of [1, -1])
        for (const [a, b] of [
          [
            [0.72, -0.28],
            [0.74, 0.36],
          ],
          [
            [0.33, -0.05],
            [0.84, -0.3],
          ],
          [
            [0.33, -0.52],
            [0.33, -0.05],
          ],
          [
            [0.33, 0.52],
            [0.95, 0.4],
          ],
        ])
          strip(F, [0.03 * d, a[0], a[1]], [0.03 * d, b[0], b[1]], 0.045, [d, 0, 0], c);
      F.box(0, -0.28, 0.86, 0.12, 0.06, 0.24, '#222');
      F.box(0, 0.42, 0.98, 0.5, 0.03, 0.03, '#333', { k: 5 });
      F.off();
    }
  });
  const l = hypot(u1 - u0, v1 - v0);
  stop(F, (u0 + u1) / 2, (v0 + v1) / 2, (y0 ?? G(F, (u0 + u1) / 2, (v0 + v1) / 2)) - 0.1, 1.5, 1, l, atan2(u1 - u0, v1 - v0) * DEG);
}
// a slope you can push a trolley up: (u,v) middle of the low edge, dir the way up
function ramp(F, u, v, dir, w, L, y0, y1, o = {}) {
  const a = dir / DEG,
    s = sin(a),
    e = cos(a),
    P = (p, q) => [u + s * q + e * p, v + e * q - s * p],
    h = w / 2,
    A = P(-h, 0),
    B = P(h, 0),
    C = P(h, L),
    D = P(-h, L),
    r = y1 - y0,
    l = hypot(L, r),
    c = o.c || '#8d8a84',
    k = o.k ?? 3;
  F.quad(
    [
      [A[0], y0, A[1]],
      [B[0], y0, B[1]],
      [C[0], y1, C[1]],
      [D[0], y1, D[1]],
    ],
    [(-s * r) / l, L / l, (-e * r) / l],
    c,
    k,
    [
      [0, 0],
      [w, 0],
      [w, L],
      [0, L],
    ],
  );
  for (const [p, q, g] of [
    [A, D, -1],
    [B, C, 1],
  ])
    F.quad(
      [
        [p[0], y0 - 0.6, p[1]],
        [q[0], y0 - 0.6, q[1]],
        [q[0], y1, q[1]],
        [p[0], y0, p[1]],
      ],
      [e * g, 0, -s * g],
      c,
      k,
      [
        [0, 0],
        [L, 0],
        [L, r],
        [0, 0],
      ],
    );
  const [x, z] = F.uv(u + (s * L) / 2, v + (e * L) / 2),
    T = F.ang(dir),
    n = max(1, round(L / 0.12));
  addFloor({ x, z, hw: h, hl: L / 2, s: sin(T), c: cos(T), y: F.h(y0), k: r, n, run: L / n, rise: r / n });
  for (const g of o.rail || [-1, 1]) {
    const p = g * (h - 0.06),
      n = max(1, round(L / 1.4)),
      X = (q) => P(p, q);
    F.detail(() => {
      for (let i = 0; i <= n; i++) {
        const [a0, b0] = X((L * i) / n);
        F.box(a0, b0, y0 + (r * i) / n, 0.045, 0.95, 0.045, '#b4b7b8', { k: 5, rot: dir, no: 'du' });
      }
      for (const h_ of [0.93, 0.62, 0.32])
        for (const f of [1, -1]) {
          const a0 = X(0),
            b0 = X(L);
          strip(F, [a0[0], y0 + h_, a0[1]], [b0[0], y1 + h_, b0[1]], 0.045, [e * f, 0, -s * f], '#b4b7b8');
        }
    });
    const [X0, Z0] = F.uv(...X(L / 2));
    addBody(X0, Z0, 0.06, L, T, F.h(y0), F.h(y1 + 0.9), F.y);
  }
}
// a closed door leaf standing in front of a wall
function door(F, u, v, y, dir, o = {}) {
  const w = o.w || 0.95,
    h = o.h || 2.1,
    c = o.c || '#4b3426',
    a = dir / DEG,
    s = sin(a),
    e = cos(a),
    f = o.f || '#2d201a';
  F.box(u + s * 0.02, v + e * 0.02, y, w + 0.14, h + 0.07, 0.05, f, { k: 4, rot: dir, no: 'dn' });
  F.box(u + s * 0.045, v + e * 0.045, y + 0.01, w, h - 0.01, 0.05, c, { k: o.k ?? 4, rot: dir, no: 'dn' });
  F.detail(() => {
    const q = w > 1.3 ? [-1, 1] : [1];
    for (const g of q) {
      const m = w > 1.3 ? g * w * 0.14 : w * 0.36;
      F.box(u + s * 0.085 + e * m, v + e * 0.085 - s * m, y + 0.95, 0.03, 0.28, 0.03, '#b9bcbd', { k: 5, rot: dir });
    }
    if (o.eye !== false)
      for (const g of w > 1.3 ? [-1, 1] : [0]) {
        const m = g * w * 0.25;
        F.box(u + s * 0.075 + e * m, v + e * 0.075 - s * m, y + 1.35, 0.16, 0.42, 0.01, '#8fa3a8', { k: 5, rot: dir, no: 'n' });
      }
    if (w > 1.3) F.box(u + s * 0.075, v + e * 0.075, y + 0.05, 0.02, h - 0.1, 0.01, f, { rot: dir, no: 'n' });
  });
}
// glass wall between two points with frames; gap: [from,to] metres where it is open
function glaze(F, u0, v0, u1, v1, y, h, o = {}) {
  const L = hypot(u1 - u0, v1 - v0),
    du = (u1 - u0) / L,
    dv = (v1 - v0) / L,
    a = atan2(u1 - u0, v1 - v0) * DEG,
    c = o.c || '#3b3f42',
    gaps = [...(o.gaps || [])].sort((p, q) => p[0] - q[0]),
    P = (s) => [u0 + du * s, v0 + dv * s],
    bay = o.bay || 1.9,
    dh = o.dh || 2.4;
  let at = 0;
  const run = (s, t, y0, h0, feet) => {
    if (t - s < 0.05) return;
    const A = P(s),
      B = P(t);
    F.pane(...A, ...B, y0, h0, { thru: !feet });
    const n = max(1, round((t - s) / bay));
    for (let i = 0; i <= n; i++) {
      const q = P(s + ((t - s) * i) / n);
      F.box(q[0], q[1], y0, 0.07, h0, 0.07, c, { k: 5, rot: a, no: 'ud' });
    }
    const m = P((s + t) / 2),
      rows = max(1, round(h0 / 2.4));
    for (let i = 0; i <= rows; i++) F.box(m[0], m[1], y0 + ((h0 - 0.07) * i) / rows, 0.07, 0.07, t - s, c, { k: 5, rot: a, no: 'ns' });
  };
  for (const [p, q] of [...gaps, [L, L]]) {
    run(at, p, y, h, true);
    if (q > p && h > dh + 0.2) run(p, q, y + dh, h - dh, false);
    at = q;
  }
}
const shut = (F, ring, y0, y1) => vol(F, ring, y0, y1);
// a bus of drawn windows from ua to ub on the long front (v = V), alternately wide and narrow
function wins(F, V, ua, ub, y0, y1, fh, o) {
  const n = max(1, round((ub - ua) / (o.p || 3.7))),
    w = (ub - ua) / n;
  for (let i = 0; i < n; i++) {
    const s = (i + (o.ph || 0)) % 2 ? 'plain' : 'out';
    F.facade(ua + w * (i + 1), V, ua + w * i, V, y0, y1, { style: s, c: o.c, fh, H: CH, seed: CLEAN[i % 7] });
  }
}
function curtain(F, e, s0, s1, y0, y1, fh, o = {}) {
  pl(F, e, s0, s1, y0, y1, 0.05, o.c || '#3b5a76', 5);
  const n = max(2, round((s1 - s0) / 1.25));
  for (let i = 0; i <= n; i++)
    bx(F, e, s0 + ((s1 - s0) * i) / n - 0.035, s0 + ((s1 - s0) * i) / n + 0.035, y0, y1 - y0, 0.05, 0.14, o.m || '#2f3a44', {
      k: 5,
      no: 'wud',
    });
  for (let y = y0; y < y1 - 0.1; y += fh / 2) bx(F, e, s0, s1, y, 0.06, 0.05, 0.12, o.m || '#2f3a44', { k: 5, no: 'wns' });
}
function fins(F, e, s0, s1, y0, y1, o = {}) {
  pl(F, e, s0, s1, y0, y1, 0.03, o.b || '#4b4a48', 5);
  const n = round((s1 - s0) / (o.p || 0.42));
  for (let i = 0; i < n; i++) {
    const s = s0 + ((s1 - s0) * (i + 0.5)) / n;
    bx(F, e, s - 0.05, s + 0.05, y0, y1 - y0, 0.03, 0.42, o.c || '#a9a7a2', { k: 5, no: 'wud' });
  }
}
// ---- furniture seen in the pictures
const sofa = (F, u, v, y, dir, w, c) => {
  const a = dir / DEG,
    s = sin(a),
    e = cos(a);
  F.detail(() => {
    F.box(u, v, y + 0.08, w, 0.34, 0.8, c, { k: 10, rot: dir });
    F.box(u - s * 0.33, v - e * 0.33, y + 0.42, w, 0.4, 0.16, c, { k: 10, rot: dir });
    for (const g of [-1, 1])
      F.box(u + e * g * (w / 2 - 0.08), v - s * g * (w / 2 - 0.08), y + 0.42, 0.16, 0.2, 0.75, c, { k: 10, rot: dir });
  });
  stop(F, u, v, y, w, 0.8, 0.8, dir);
};
const low = (F, u, v, y, w, d, rot = 0) => F.table(u, v, y, w, d, { h: 0.42, c: '#2b2422', cl: '#201b1a', rot });
function mess(F, L, y, o) {
  for (const [u, v] of L) {
    F.table(u, v, y, o.w || 2.4, 0.75, { c: '#b9bdbf', k: 5, cl: '#8f9496' });
    F.detail(() => {
      const n = o.n || 3;
      for (let i = 0; i < n; i++)
        for (const g of [-1, 1]) {
          const x = u + ((i + 0.5) / n - 0.5) * (o.w || 2.4),
            z = v + g * 0.62,
            b = v + g * 0.83,
            c = o.c[(i + (g > 0 ? 1 : 0) + round(abs(u) + abs(v))) % o.c.length];
          F.quad(
            [
              [x - 0.21, y + 0.45, z - 0.21],
              [x + 0.21, y + 0.45, z - 0.21],
              [x + 0.21, y + 0.45, z + 0.21],
              [x - 0.21, y + 0.45, z + 0.21],
            ],
            [0, 1, 0],
            c,
            0,
            [
              [0, 0],
              [0.4, 0],
              [0.4, 0.4],
              [0, 0.4],
            ],
          );
          for (const s of [1, -1]) {
            F.quad(
              [
                [x - 0.21, y + 0.44, b],
                [x + 0.21, y + 0.44, b],
                [x + 0.19, y + 0.88, b + g * 0.04],
                [x - 0.19, y + 0.88, b + g * 0.04],
              ],
              [0, 0, s],
              c,
              0,
              [
                [0, 9],
                [0.4, 9],
                [0.4, 9.4],
                [0, 9.4],
              ],
            );
            F.quad(
              [
                [x + s * 0.19, y, z - 0.19],
                [x + s * 0.19, y, z + 0.19],
                [x + s * 0.19, y + 0.45, z + 0.19],
                [x + s * 0.19, y + 0.45, z - 0.19],
              ],
              [s, 0, 0],
              '#9a9d9e',
              12,
              [
                [0.04, 0.06],
                [0.22, 0.06],
                [0.22, 0.5],
                [0.04, 0.5],
              ],
            );
          }
        }
    });
  }
}
const line = (F, u, v, y, w, rot = 0) => {
  F.box(u, v, y, w, 0.86, 0.8, '#c4c8ca', { k: 5, rot, solid: true });
  F.detail(() => {
    F.box(u, v, y + 0.86, w - 0.1, 0.03, 0.6, '#8d9294', { k: 5, rot });
    F.box(u, v, y + 1.3, w - 0.1, 0.04, 0.4, '#cfd3d4', { k: 5, rot });
  });
};
function bed(F, u, v, y, dir, c, fr = '#7a5434') {
  F.on(u, v, y, dir);
  F.detail(() => {
    F.box(0, 0, 0.28, 0.92, 0.08, 1.95, fr, { k: fr === '#7a5434' ? 4 : 5 });
    F.box(0, 0, 0.36, 0.88, 0.12, 1.9, c, { k: 10 });
    F.box(0, -0.72, 0.48, 0.6, 0.1, 0.36, '#e6e2d6', { k: 10 });
    F.box(0, -0.99, 0, 0.92, 0.9, 0.05, fr, { k: fr === '#7a5434' ? 4 : 5 });
    F.box(0, 0.99, 0, 0.92, 0.5, 0.05, fr, { k: fr === '#7a5434' ? 4 : 5 });
  });
  stop(F, 0, 0, 0, 0.95, 0.5, 2);
  F.off();
}
const desk = (F, u, v, y, dir, c = '#c9b087') => {
  F.table(u, v, y, 1.15, 0.6, { c, cl: '#6d7174', rot: dir });
  F.on(u, v, y, dir);
  F.detail(() => F.box(0.36, 0, 0.08, 0.36, 0.6, 0.5, '#7d8386', { k: 5 }));
  F.off();
};
const steel = (F, u, v, y, dir, c = '#5a6064') => {
  F.box(u, v, y, 0.92, 1.95, 0.5, c, { k: 5, rot: dir, solid: true });
  F.on(u, v, y, dir);
  F.detail(() => {
    F.box(0, 0.255, 0.05, 0.015, 1.85, 0.01, '#25292b');
    F.box(0.07, 0.27, 1, 0.03, 0.16, 0.03, '#c5c8c9', { k: 5 });
  });
  F.off();
};
const net = (F, u, v, y, L, rot = 0, pc = '#3a4a78', fc = '#3a4a78') => {
  F.on(u, v, y, rot);
  for (const g of [-1, 1]) {
    F.box(0, (g * L) / 2, 0, 0.07, 1.6, 0.07, pc, { k: 5, solid: true });
    F.box(0, (g * L) / 2, 0, 0.5, 0.08, 0.5, fc);
  }
  F.detail(() => F.sheer([0, -L / 2], [0, L / 2], 0.8, 0.75, '#d9dad4', 'mesh'));
  F.off();
};
const pots = (F, L, y) => {
  for (const [u, v] of L) F.plant(u, v, y ?? G(F, u, v), { h: 1, r: 0.45 });
};
// the overhanging edge of a flat roof along points P (outside on the left), with round white lamps under it
// a round flat lamp under a ceiling
function downlight(F, u, v, y, r) {
  const p = (i) => [u + cos(((i + 0.5) * PI) / 6) * r, y, v + sin(((i + 0.5) * PI) / 6) * r];
  for (let i = 0; i < 5; i++)
    F.quad([p(i), p(i + 1), p(10 - i), p(11 - i)], [0, -1, 0], '#f6f4ec', 9, [
      [0, 0],
      [0.1, 0],
      [0.1, 0.1],
      [0, 0.1],
    ]);
}
function brow(F, P, d, y, t, c) {
  const E = [];
  for (let i = 0; i < P.length - 1; i++) E.push(edge(P[i], P[i + 1]));
  const O = P.map((p, i) => {
    const a = E[max(0, i - 1)].n,
      b = E[min(E.length - 1, i)].n,
      k = d / (1 + a[0] * b[0] + a[1] * b[1]);
    return [p[0] + (a[0] + b[0]) * k, p[1] + (a[1] + b[1]) * k];
  });
  F.deck([...P, ...O.reverse()], y, { t, c: '#aaa79d', k: 'concrete', edge: c, under: '#e9e5d8', walk: false });
  for (const e of E)
    if (e.L > 2) {
      const n = max(1, round(e.L / 2.6));
      F.detail(() => {
        for (let i = 0; i < n; i++) {
          const [u, v] = e.at((e.L * (i + 0.5)) / n, d * 0.55);
          downlight(F, u, v, y - t - 0.015, 0.24);
        }
      });
      const [u, v] = e.at(e.L / 2, d);
      F.glow(u, v, y - t - 0.3, 7, 0.6);
    }
  return E;
}
const guard = (F, u, v, y, dir, say) => F.person(u, v, y, dir, 'guard', say ? { say: [say] } : {});

// ==================================================================== Hostels 15 and 16: the towers
const G0 = 4.6,
  FH = 3.5,
  NF = 10,
  TH = G0 + FH * NF,
  WHITE = '#efece3',
  LEDGE = '#e2ddcf',
  DARK = '#2a2d2e';
function ledges(F, e, s, o) {
  for (let i = 0; i < NF; i++) {
    const y = G0 + FH * i,
      ref = i === 6;
    bx(F, e, s - 1.4, s + 1.4, y - 0.12, 0.5, 0, 0.85, LEDGE, { cb: '#b9b4a6' });
    if (ref) pl(F, e, s - 1.05, s + 1.05, y + 0.95, y + 2.5, 0.03, '#1c1e1f');
    else {
      pl(F, e, s - 1.05, s - 0.12, y + 1, y + 2.4, 0.03, DARK, 5);
      pl(F, e, s + 0.12, s + 1.05, y + 1, y + 2.4, 0.03, DARK, 5);
    }
  }
  bx(F, e, s - 1.4, s + 1.4, TH - 0.55, 0.3, 0, 0.85, LEDGE, { cb: '#b9b4a6' });
  F.detail(() => {
    for (let i = 0; i < 3; i++)
      if (i !== 6) {
        const y = G0 + FH * i;
        for (const q of [-0.58, 0.58]) pl(F, e, s + q - 0.46, s + q + 0.46, y + 1, y + 2.4, 0.1, '#8b8f8e', 12);
      }
  });
}
// ring: nine corners in the frame, first end wall at edge `first`; o: base colour, letters, the reflex corner with the door
function tower(F, ring, first, o) {
  const R0 = ring,
    n = 9,
    ends = [first, first + 3, first + 6].map((q) => q % 9),
    W = [];
  // walk the nine edges; at a reflex corner (between two long sides) a short core wall is put in
  const P = (i) => R0[((i % n) + n) % n],
    c = 2.6,
    cut = (p, q) => {
      const l = hypot(q[0] - p[0], q[1] - p[1]);
      return [p[0] + ((q[0] - p[0]) / l) * c, p[1] + ((q[1] - p[1]) / l) * c];
    };
  for (let i = 0; i < n; i++) {
    const isEnd = ends.includes(i),
      pre = ends.includes((i + 1) % n),
      post = ends.includes((i + n - 1) % n);
    let a = P(i),
      b = P(i + 1);
    if (!isEnd && pre) a = cut(P(i), P(i + 1));
    if (!isEnd && post) b = cut(P(i + 1), P(i));
    W.push({ t: isEnd ? 'end' : pre ? 'pre' : 'post', a, b });
    if (!isEnd && post) W.push({ t: 'core', a: b, b: cut(P(i + 1), P(i + 2)), v: (i + 1) % n });
  }
  const poly = W.map((w) => w.a);
  let ar = 0;
  for (let i = 0; i < poly.length; i++) {
    const p = poly[i],
      q = poly[(i + 1) % poly.length];
    ar += p[0] * q[1] - q[0] * p[1];
  }
  const flip = ar < 0;
  for (const w of W) {
    const e = flip ? edge(w.b, w.a) : edge(w.a, w.b),
      L = e.L,
      top = TH + 1.1,
      coreAt0 = flip ? w.t === 'post' : w.t === 'pre',
      S = (q) => (coreAt0 ? q : L - q);
    w.e = e;
    const open = o.open?.[w.v];
    if (w.t !== 'core' || !open) pl(F, e, 0, L, -2.5, G0, 0, o.base);
    if (w.t === 'end') {
      const m = L / 2,
        h = 1.15;
      pl(F, e, 0, m - h, G0, top, 0, WHITE);
      pl(F, e, m + h, L, G0, top, 0, WHITE);
      pl(F, e, m - h, m + h, TH - 1.5, top, 0, WHITE);
      pl(F, e, m - h, m + h, G0, TH - 1.5, -1.4, '#8f908b');
      for (const [s, g] of [
        [m - h, 1],
        [m + h, -1],
      ]) {
        const A = e.at(s, 0),
          B = e.at(s, -1.4);
        F.quad(
          [
            [A[0], G0, A[1]],
            [B[0], G0, B[1]],
            [B[0], TH - 1.5, B[1]],
            [A[0], TH - 1.5, A[1]],
          ],
          [e.d[0] * g, 0, e.d[1] * g],
          '#c9c6bc',
          0,
          [
            [0, G0],
            [1.4, G0],
            [1.4, TH],
            [0, TH],
          ],
        );
      }
      for (let i = 1; i < NF; i++) bx(F, e, m - h, m + h, G0 + FH * i - 0.2, 0.24, -1.4, -0.1, '#5d6162', { k: 5, no: 'wns' });
      pl(F, e, m - h, m + h, G0, TH - 1.5, -0.06, o.mesh || '#3a3f41', 12);
      for (const q of [m - h - 1.3, m + h + 1.3]) pl(F, e, q - 0.55, q + 0.55, G0 + FH * 6 + 1, G0 + FH * 6 + 2.2, 0.03, '#1c1e1f');
      ledges(F, e, 1.75, o);
      ledges(F, e, L - 1.75, o);
      for (const q of [m - 3.2, m + 3.2])
        (pl(F, e, q - 0.6, q + 0.6, 1.5, 2.7, 0.03, DARK, 5), bx(F, e, q - 0.8, q + 0.8, 2.85, 0.1, 0, 0.6, '#7d8488'));
    } else if (w.t === 'core') {
      pl(F, e, 0, L, G0, top, 0, WHITE);
      for (let i = 0; i < NF; i++) {
        const y = G0 + FH * i;
        pl(F, e, L / 2 - 1.15, L / 2 + 1.15, y + 1.5, y + 2.2, 0.03, '#56666c', 5);
        bx(F, e, L / 2 - 1.25, L / 2 + 1.25, y + 1.38, 0.1, 0, 0.1, '#c9c6bc');
      }
      if (!open) {
        const m = L / 2;
        pl(F, e, m - 0.95, m + 0.95, 0, 2.4, 0.03, '#23272a');
        const q = e.at(m, 0.09);
        F.box(q[0], q[1], 0.05, 0.05, 2.35, 1.9, '#5b6266', { k: 'bars', rot: e.rot, no: 'udns', solid: true });
      }
      const L_ = o.letters?.[w.v];
      if (L_) {
        const p = e.at(L / 2, 0.06);
        F.sign(L_, p[0], p[1], G0 + FH - 0.05, 1.35, 1.35, e.face, { bg: '#23408c', fg: '#f4f4ee', rim: '#e9e9e2' });
      }
      if (L_ || open) {
        bx(F, e, -0.6, L + 0.6, 3.55, 0.22, 0, 2.4, '#8e9496', { no: '' });
        F.detail(() => {
          for (const s of [0.4, L - 0.4]) {
            const A = e.at(s, 0),
              B = e.at(s, 2.2);
            for (const f of [1, -1]) strip(F, [A[0], 5.3, A[1]], [B[0], 3.8, B[1]], 0.05, [e.d[0] * f, 0, e.d[1] * f], '#5b6266');
          }
        });
      }
    } else {
      pl(F, e, 0, L, G0, top, 0, WHITE);
      for (let i = 0; i < NF; i++)
        for (let q = 0; q < 5; q++) {
          const s = S(0.7 + q * 0.72);
          pl(F, e, s - 0.13, s + 0.13, G0 + FH * i + 0.7, G0 + FH * i + 2.7, 0.03, DARK);
        }
      if (L > 7.2) ledges(F, e, S(6.1), o);
      if (L > 11) ledges(F, e, S(L - 1.75), o);
      if (L > 12.5) {
        const m = S((6.1 + L - 1.75) / 2),
          h = min(1.9, (L - 1.75 - 6.1) / 2 - 1.6);
        if (h > 0.6) {
          pl(F, e, m - h, m + h, G0 + FH * 6 + 1, G0 + FH * 6 + 2.3, 0.03, '#1c1e1f');
          if (o.sign) {
            const p = e.at(m, 0.05);
            F.sign(o.sign, p[0], p[1], G0 + FH * 6 + 0.35, 1.5, 0.42, e.face, { bg: '#23408c' });
          }
        }
      }
      for (const q of [3, 6.4, L - 2.2])
        if (q < L - 1) {
          const s = S(q);
          pl(F, e, s - 0.6, s + 0.6, 1.5, 2.7, 0.03, DARK, 5);
          bx(F, e, s - 0.8, s + 0.8, 2.85, 0.1, 0, 0.6, '#7d8488');
        }
    }
    F.wallTop(e.a, e.b, TH, 1.1, WHITE);
  }
  const Q = W.map((w) => w.a);
  F.deck(Q, TH, { t: 0.02, c: '#a9a79e', k: 'concrete', walk: false, no: 'd' });
  if (!o.hall) shut(F, Q, -1, TH + 1);
  else {
    vol(F, Q, G0 - 0.05, TH + 1);
    F.deck(Q, G0 - 0.02, { t: 0.02, walk: false, no: 'u', under: '#e9e4d6' });
  }
  // roof: lift room, tanks, solar panels on the arms (satellite)
  const cu = R0.reduce((s, p) => s + p[0], 0) / n,
    cv = R0.reduce((s, p) => s + p[1], 0) / n;
  F.box(cu, cv, TH, 6.4, 3.4, 6.4, WHITE, { no: 'd' });
  F.box(cu + 1, cv, TH + 3.4, 2.6, 1.6, 2.6, '#d9d5c9', { no: 'd' });
  for (const i of ends) {
    const a = P(i),
      b = P(i + 1),
      mx = (a[0] + b[0]) / 2,
      mz = (a[1] + b[1]) / 2,
      l = hypot(mx - cu, mz - cv),
      d = [(mx - cu) / l, (mz - cv) / l],
      r = atan2(d[0], d[1]) * DEG;
    for (const t of [l - 3, l - 6, l - 9]) {
      F.box(cu + d[0] * t, cv + d[1] * t, TH + 0.9, 9, 0.06, 1.9, '#1f2c4a', { k: 5, rot: r });
      F.box(cu + d[0] * t, cv + d[1] * t, TH, 8.4, 0.9, 0.08, '#777', { k: 5, rot: r, no: 'ud' });
    }
  }
  return W;
}
const at = (ring, X, Z) => ring.map(([x, z]) => [x - X, z - Z]);
const T241 = [
    [83.7, -551.5],
    [78.2, -536.1],
    [95.2, -531.7],
    [101.5, -518.4],
    [118.1, -526],
    [111.9, -537.4],
    [119.6, -554.1],
    [105.1, -560],
    [98.5, -545.9],
  ],
  T242 = [
    [151.4, -529.1],
    [140, -515.8],
    [126.1, -517.4],
    [122.7, -502.4],
    [137, -499.2],
    [147.5, -482.7],
    [162.8, -493.7],
    [152.9, -507.3],
    [162.9, -515.6],
  ],
  T243 = [
    [78.7, -495.1],
    [76.8, -477.7],
    [92.1, -479.8],
    [91.4, -466.3],
    [108.9, -469.5],
    [109.1, -485.2],
    [117.1, -495.7],
    [102.6, -506.6],
    [93.4, -495.5],
  ],
  T244 = [
    [1.7, -515.4],
    [9.2, -501.3],
    [5.1, -485.9],
    [18, -482.6],
    [21.8, -496.7],
    [37.8, -492.6],
    [41.4, -506.2],
    [27, -510],
    [19.2, -524.6],
  ],
  T245 = [
    [3.2, -571.5],
    [9.5, -555.7],
    [3, -542.5],
    [19.1, -534.7],
    [24.2, -545],
    [42.9, -548.8],
    [38.6, -564.7],
    [24.1, -560.4],
    [20.1, -575.7],
  ],
  T246 = [
    [-45.1, -541.4],
    [-34, -530.5],
    [-45.3, -520.1],
    [-34.5, -509.6],
    [-20.9, -521.7],
    [-7.2, -521.2],
    [-7.2, -538.4],
    [-22, -539.8],
    [-33, -553.2],
  ];
const TRI = '#9fb0c8',
  OLY = '#87919e',
  CREAM = '#efe2bd';
// letters clipped out of a hedge, five by seven
const FONT = {
  O: '01110100011000110001100011000101110',
  L: '10000100001000010000100001000011111',
  Y: '10001100010101000100001000010000100',
  M: '10001110111010110101100011000110001',
  P: '11110100011000111110100001000010000',
  U: '10001100011000110001100011000101110',
  S: '01111100001000001110000010000111110',
  H: '10001100011000111111100011000110001',
  '-': '00000000000000011111000000000000000',
  1: '00100011000010000100001000010001110',
  6: '01110100001000011110100011000101110',
};
function hedgeText(F, t, u, v, y, s, c) {
  const w = t.length * 6 * s;
  [...t].forEach((ch, i) => {
    const b = FONT[ch];
    for (let r = 0; r < 7; r++) {
      let q = 0;
      while (q < 5) {
        if (b[r * 5 + q] !== '1') {
          q++;
          continue;
        }
        let e = q;
        while (e < 5 && b[r * 5 + e] === '1') e++;
        F.box(u - w / 2 + (i * 6 + (q + e) / 2) * s, v + (r - 3) * s, y, (e - q) * s, 0.38, s, c, { k: 15, no: 'd' });
        q = e;
      }
    }
  });
}
function pickets(F, P, y, h = 1) {
  F.detail(() => {
    for (let i = 0; i < P.length - 1; i++) {
      const [a, b] = P[i],
        [c, d] = P[i + 1],
        L = hypot(c - a, d - b),
        n = round(L / 0.32),
        r = atan2(c - a, d - b) * DEG;
      for (let j = 0; j < n; j++) {
        const f = (j + 0.5) / n;
        F.box(a + (c - a) * f, b + (d - b) * f, y, 0.03, h, 0.07, j % 2 ? '#e9c63b' : '#f2f1ea', { rot: r, no: 'du' });
      }
      for (const q of [0.25, 0.75]) F.box((a + c) / 2, (b + d) / 2, y + h * q, 0.03, 0.05, L, '#f2f1ea', { rot: r });
    }
  });
  for (let i = 0; i < P.length - 1; i++) {
    const [a, b] = P[i],
      [c, d] = P[i + 1];
    stop(F, (a + c) / 2, (b + d) / 2, y - 0.4, 0.14, h + 0.4, hypot(c - a, d - b), atan2(c - a, d - b) * DEG);
  }
}
// a wall that follows the ground, in pieces; h above the ground on the near side
function along(F, P, h, t, c, o = {}) {
  for (let i = 0; i < P.length - 1; i++) {
    const [a, b] = P[i],
      [p, q] = P[i + 1],
      L = hypot(p - a, q - b),
      n = max(1, round(L / 4)),
      r = atan2(p - a, q - b) * DEG;
    for (let j = 0; j < n; j++) {
      const f = (j + 0.5) / n,
        u = a + (p - a) * f,
        v = b + (q - b) * f,
        g = G(F, u, v);
      F.box(u, v, g - 1, t, h + 1, L / n + 0.04, c, { k: o.k ?? 3, rot: r, solid: true, block: true, no: 'd' });
      if (o.fence) {
        F.detail(() =>
          F.sheer(
            [a + ((p - a) * j) / n, b + ((q - b) * j) / n],
            [a + ((p - a) * (j + 1)) / n, b + ((q - b) * (j + 1)) / n],
            g + h,
            o.fence,
            o.fc || '#7f8683',
            o.fk || 'mesh',
          ),
        );
        F.box(a + ((p - a) * j) / n, b + ((q - b) * j) / n, g + h, 0.08, o.fence + 0.05, 0.08, o.pc || o.fc || '#7f8683', {
          k: 5,
          no: 'd',
        });
      }
      if (o.fence || h > 0.9) stop(F, u, v, g, 0.12, h + (o.fence || 0), L / n + 0.04, r);
    }
  }
}
// paving laid on the ground as it runs
function pave(F, u0, v0, u1, v1, c, k = 'paver', up = 0.17, step = 2.5) {
  F.paved?.(min(u0, u1), min(v0, v1), max(u0, u1), max(v0, v1));
  const a = round((u1 - u0) / step),
    b = max(1, round((v1 - v0) / step));
  for (let i = 0; i < a; i++)
    for (let j = 0; j < b; j++) {
      const p = u0 + ((u1 - u0) * i) / a,
        q = u0 + ((u1 - u0) * (i + 1)) / a,
        m = v0 + ((v1 - v0) * j) / b,
        n = v0 + ((v1 - v0) * (j + 1)) / b,
        P = [
          [p, m],
          [q, m],
          [q, n],
          [p, n],
        ];
      F.quad(
        P.map(([u, v]) => [u, G(F, u, v) + up, v]),
        [0, 1, 0],
        c,
        k === 'paver' ? 13 : 3,
        P,
      );
    }
}
const bench = (F, u, v, y, dir, c) => {
  F.on(u, v, y, dir);
  F.detail(() => {
    for (const q of [-0.15, 0, 0.15]) F.box(0, q, 0.42, 1.6, 0.03, 0.11, c, { k: 4 });
    for (const q of [0.58, 0.74]) F.box(0, -0.24, q, 1.6, 0.11, 0.03, c, { k: 4 });
    for (const s of [-0.72, 0.72]) F.box(s, -0.03, 0, 0.06, 0.85, 0.46, '#1f2122', { k: 5 });
  });
  stop(F, 0, -0.03, 0, 1.6, 0.85, 0.5);
  F.off();
};

function h16a(F) {
  const R = at(T245, 21, -555);
  const DO = '#8a5f3c';
  tower(F, R, 2, { base: OLY, letters: { 7: 'A' }, open: { 7: 1 }, hall: true, sign: 'HOSTEL 16' });
  // ground floor: outer walls stop feet, the hall and the corridor run straight from the porch to the mess
  const c = ccw(R);
  for (let i = 0; i < 9; i++) {
    const a = c[i],
      b = c[(i + 1) % 9],
      e = edge(a, b),
      near = (p) => hypot(p[0] - 3.1, p[1] + 5.4) < 0.3;
    const s0 = near(a) ? 2.6 : 0,
      s1 = near(b) ? e.L - 2.6 : e.L,
      isMess = hypot((a[0] + b[0]) / 2 + 9.95, (a[1] + b[1]) / 2 - 16.4) < 1;
    const A = e.at(s0, -0.12),
      B = e.at(s1, -0.12);
    F.wall(...A, ...B, { y: -1, h: G0 + 1, t: 0.2, c: '#e9dfc0', c2: OLY, holes: isMess ? [{ at: e.L / 2, w: 2, y0: 1.5, h: 2.4 }] : [] });
  }
  F.on(4, -7, 0, -30.9);
  const y = 0.5,
    H = G0 - 0.55; // now +v runs into the building
  F.slab(-1.75, -1.2, 1.75, 0.1, y, { t: 1.4, c: '#3c3b3a', k: 'stone', edge: '#3c3b3a' });
  F.stair(0, -2.2, 0, 2.6, 1, 0.1, y, { c: '#3c3b3a', k: 'stone' });
  F.rail(
    [
      [-1.7, -1.2],
      [-1.7, 0.1],
    ],
    y,
    { style: 'pipe' },
  );
  F.rail(
    [
      [1.7, -1.2],
      [1.7, 0.1],
    ],
    y,
    { style: 'pipe' },
  );
  F.slab(-1.75, 0.1, 1.75, 1.7, y, { t: 1.4, c: '#77756f', k: 'stone' });
  F.slab(-3.2, 1.7, 3.2, 9.4, y, { t: 1.4, c: '#8b8983', k: 'stone' });
  F.slab(-1.45, 9.4, 1.45, 27.5, y, { t: 1.4, c: '#8b8983', k: 'stone' });
  const w = (a, b, p, q, h = []) => {
      F.wall(a, b, p, q, { y, h: H, c: CREAM, holes: h });
    },
    dado = (u, v0, v1, g) => {
      F.box(u + g * 0.115, (v0 + v1) / 2, y, 0.03, 1.05, v1 - v0, '#9a7049', { k: 4, no: 'd' });
      F.box(u + g * 0.12, (v0 + v1) / 2, y + 1.05, 0.035, 0.08, v1 - v0, '#23201d');
    };
  w(-1.8, 0.1, -1.8, 1.7);
  w(1.8, 0.1, 1.8, 1.7);
  w(-1.8, 1.7, -3.3, 1.7);
  w(1.8, 1.7, 3.3, 1.7);
  w(-3.3, 1.7, -3.3, 9.4);
  w(3.3, 1.7, 3.3, 9.4);
  w(-3.3, 9.4, -1.5, 9.4);
  w(1.5, 9.4, 3.3, 9.4);
  w(-1.5, 9.4, -1.5, 27.3);
  w(1.5, 9.4, 1.5, 27.3);
  for (const g of [-1, 1]) {
    dado(g * 3.3, 1.8, 9.3, -g);
    dado(g * 1.5, 9.6, 27.2, -g);
    for (const v of [12.5, 17, 21.5, 25.5]) door(F, g * 1.38, v, y, -90 * g, { c: DO });
  }
  door(F, -3.18, 5.2, y, 90, { w: 1.5, c: '#8c9194', k: 5, eye: false });
  door(F, 3.18, 4.2, y, -90, { c: DO });
  door(F, 3.18, 7.4, y, -90, { c: DO });
  F.unsure('lift, stairs and the rooms upstairs: seen in videos, but not where they are', -2.4, 5.2, y + 1.6);
  F.unsure('what is behind the doors of this corridor', 0, 18, y + 1.6);
  F.table(-1.9, 3, y, 1.3, 0.6, { c: '#8a6a48' });
  F.chair(-2.6, 3, y, 90, { c: '#3b3b3a' });
  guard(F, -2.7, 3.1, y, 60, 'Namaskar. Register mein naam likh dijiye. || Hello. Please write your name in the register.');
  for (const v of [3.5, 7.5, 12, 17, 22]) F.tube(0, v, y + H - 0.1, 90);
  F.arrive('Hostel 16 (Olympus)', 0, -5, 0.2, 0);
  F.off();
  F.on(4, -7, 0, -30.9);
  cycles(F, -7.5, -3.5, -3.2, -1.6, 9);
  F.box(6.4, -3.4, G(F, 6.4, -3.4), 1.8, 2.3, 1.8, '#e4dcc6', { solid: true, block: true });
  F.box(6.4, -3.4, G(F, 6.4, -3.4) + 2.3, 2.3, 0.12, 2.3, '#7f8683', { k: 5 });
  F.detail(() => F.box(6.4, -4.32, G(F, 6.4, -3.4) + 1, 1.4, 0.9, 0.04, '#5f7680', { k: 5 }));
  F.off();
  pave(F, 1, -25, 17, -5, '#5b5c5f', 'concrete');
  F.entrance(6, -10.4, 146, 3);
}
function h16pod(F) {
  const X = 8,
    Z = -529,
    y = 0.5,
    H = 4.1,
    P = (l) => at(l, X, Z);
  // the front (-17.6,-511.2) (-2.8,-503.5) (5.4,-508.2) is the map outline, trimmed where it would run into wings B and C
  const hall = P([
      [-6.9, -538.2],
      [3, -542.2],
      [19.1, -534.4],
      [20.6, -530],
      [19.2, -524.9],
      [1.7, -515.6],
      [5.4, -508.2],
      [-2.8, -503.5],
      [-17.6, -511.2],
      [-17.4, -521.4],
      [-6.9, -521.2],
    ]),
    BL = '#8b97a4';
  F.deck(hall, y, { t: 1.6, c: '#7f7f7b', k: 'stone' });
  F.deck(hall, H + 0.5, { t: 0.3, c: '#a9a79e', k: 'concrete', under: '#efe6cd', walk: false });
  const W = (i, o) => {
    const a = hall[i],
      b = hall[(i + 1) % 11];
    o?.win
      ? F.windows(...a, ...b, {
          y: y - 1.5,
          h: H + 1.5,
          c: CREAM,
          c2: BL,
          sill: o.s ?? 2.5,
          head: o.e ?? 4.3,
          w: o.w,
          gap: 0.7,
          bay: o.bay || 2.9,
          bars: true,
          frame: '#e4e4de',
        })
      : F.wall(...a, ...b, { y: y - 1.5, h: H + 1.5, c: CREAM, c2: BL, holes: o?.h || [] });
  };
  // hall is listed clockwise as seen on the map: outside is on the left
  W(0, { win: 1, w: 1.9 });
  {
    const a = hall[1],
      b = hall[2],
      L = hypot(b[0] - a[0], b[1] - a[1]);
    W(1, { h: [{ at: L / 2, w: 2, y0: 1.5, h: 2.4 }] });
  }
  W(2);
  W(3);
  W(4);
  W(5);
  for (const i of [6, 7, 8]) W(i, { win: 1, s: 2.1, e: 4.05, bay: 4.1 });
  W(9);
  W(10);
  const fr = brow(F, hall.slice(6, 10), 1.1, 4.35, 0.7, '#ece2c8');
  for (const e of fr) {
    const n = max(1, round(e.L / 4.1));
    for (let i = 0; i <= n; i++) bx(F, e, (e.L * i) / n - 0.22, (e.L * i) / n + 0.22, -1, 4.7, 0, 0.32, BL, { no: 'wud' });
    bx(F, e, 0, e.L, 0.95, 0.12, 0, 0.12, BL);
  }
  for (const e of fr.slice(0, 2)) {
    const p = e.at(0.6, 1.5),
      q = e.at(e.L - 0.6, 1.5),
      r = e.at(0.6, 2.15),
      s = e.at(e.L - 0.6, 2.15);
    F.hedge(...p, ...q, 0, { h: 1, w: 1 });
    F.box((r[0] + s[0]) / 2, (r[1] + s[1]) / 2, -0.2, 0.16, 0.42, e.L - 1.2, '#b9b3a6', { k: 3, rot: e.rot, solid: true });
    F.detail(() => {
      for (let i = 0; i < e.L - 1.5; i += 0.7) {
        const [u, v] = e.at(0.9 + i, 1.2 + ((i * 7) % 5) * 0.13);
        F.box(u, v, 0.95, 0.16, 0.12, 0.16, i % 1.4 < 0.7 ? '#d8456a' : '#e3c23a', { k: 15, no: 'd' });
      }
    });
  }
  // square columns; the yellow ones are on film (k7-cVQDwRdA 2:20)
  const cols = [
    [-9, -4],
    [-3, -8],
    [3, -6.5],
    [8, -3],
    [-9, 3],
    [-3, -1],
    [3, 0],
    [8, 2.6],
    [-3, 6],
    [3, 7],
    [-20, 12],
    [-13.4, 11.6],
    [-17.4, 17.6],
    [-10.4, 18.4],
  ];
  cols.forEach(([u, v], i) => F.col(u, v, y, H, { w: 0.6, c: i % 3 === 0 ? '#e2a02c' : '#efe3c6' }));
  for (const [a, b] of [
    [
      [-9, -4],
      [8, -3],
    ],
    [
      [-9, 3],
      [8, 2.6],
    ],
  ])
    F.box((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, y + H - 0.45, b[0] - a[0] + 3, 0.45, 0.35, CREAM);
  mess(
    F,
    [
      [-10.5, 0.5],
      [-6, -5.5],
      [-6, -2.6],
      [-6, 1],
      [-6, 4],
      [0, -4.2],
      [0, -1.6],
      [0, 2],
      [0, 4.8],
      [5.5, -1.2],
      [5.5, 1.2],
      [-16.6, 9.6],
      [-16.6, 14.6],
      [-21.4, 15],
      [-9.6, 15.2],
      [-10.6, 22],
    ],
    y,
    { c: ['#4a4f54'], w: 3 },
  );
  for (const [u, v] of [
    [-16, 10],
    [-16, 16],
    [-9.6, 20],
  ]) {
    F.tube(u, v, y + H - 0.1);
    F.fan(u + 1.5, v + 1, y + H);
  }
  F.unsure('how far the filmed mess reaches towards this front', -14, 20, 1.8);
  line(F, 9.6, -1.6, y, 3.6, 80);
  for (const [u, v] of [
    [-7, -4],
    [-7, 2],
    [0, -3],
    [0, 4],
    [6, 0],
  ]) {
    F.tube(u, v, y + H - 0.1);
    F.fan(u + 1.5, v + 1, y + H);
  }
  F.unsure('kitchen behind the counters', 10.6, -1.4, 1.8);
  // kitchen and stores: low blocks with ducts
  const low_ = (r, h, c) => {
    const R = ccw(P(r));
    F.mass(R, -2, h, { style: 'shed', c: c || '#e9e1cb', fh: h + 2, parapet: 0.3, roof: '#a5a39a' });
    return R;
  };
  const k1 = low_(
      [
        [19.3, -534.3],
        [24.4, -545],
        [36, -537.5],
        [36, -522],
        [27.6, -511],
        [19.4, -524.8],
        [20.8, -530],
      ],
      4.4,
    ),
    k2 = low_(
      [
        [-18, -551],
        [-8, -560],
        [9, -555],
        [2.9, -542.6],
        [-7.2, -538.6],
        [-18, -539.6],
      ],
      4.2,
    );
  F.box(29, -1, 4.7, 1.1, 1.1, 9, '#b4b9ba', { k: 5 });
  F.box(29, 3, 4.7, 1.1, 2.6, 1.1, '#b4b9ba', { k: 5 });
  F.box(-16, -22, 4.4, 1, 1, 7, '#b4b9ba', { k: 5 });
  F.box(18, 7, 4.5, 5, 0.08, 4, '#2f6fb4', { k: 17 });
  F.detail(() => {
    for (const [u, v] of [
      [28.12, 1],
      [28.12, 3.4],
    ])
      F.box(u, v, 1.6, 0.4, 0.7, 0.9, '#d9dbd8', { k: 5 });
  });
  F.person(-7, -1.9, y, 0, 'b', { seat: 1 });
  F.person(1.6, -2.4, y, 180, 'b', {});
  F.person(8.9, -0.6, y, -100, 'cook', {
    say: ['@11-23 Bolo, kya du? Roti garam hai. || Tell me, what shall I give you? The rotis are hot.'],
  });
}
function h16b(F) {
  tower(F, at(T246, -26, -531), 2, { base: OLY, letters: { 4: 'B', 7: 'B' }, sign: 'HOSTEL 16' });
  // the garden with the clipped name (seen from the roof): read from the road on its south
  const X = -26,
    Z = -531,
    g = (x, z) => [x - X, z - Z],
    K = [
      [-9.5, -500.5],
      [-10.5, -487.6],
      [-21.5, -487],
      [-27, -494],
      [-26.4, -503],
      [-19.5, -507.6],
    ].map((p) => g(...p)),
    y = G(F, ...g(-17, -497));
  F.deck(K, y + 0.25, { t: 0.3, c: '#7d9a4e', k: 'leaf', walk: false, edge: '#b9b2a4' });
  F.detail(() => {
    for (let i = 0; i < 44; i++) {
      const a = i * 2.4,
        r = 1.2 + 5.6 * (((i * 37) % 44) / 44),
        p = g(-18 + cos(a) * r * 1.05, -496.6 + sin(a) * r);
      F.box(p[0], p[1], y + 0.24, 0.2, 0.16, 0.2, ['#d8456a', '#e8d23c', '#f0eee6'][i % 3], { k: 15, no: 'd' });
    }
  });
  for (let i = 0; i < 6; i++) {
    const a = K[i],
      b = K[(i + 1) % 6],
      e = edge(a, b);
    F.box((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, y - 0.5, 0.4, 0.95, e.L + 0.3, '#b3aa9b', { k: 14, rot: e.rot, solid: true });
  }
  pickets(F, [...K, K[0]], y + 0.45, 0.95);
  F.detail(() => {
    hedgeText(F, 'OLYMPUS', g(-17.6, 0)[0], g(0, -502.2)[1], y + 0.25, 0.33, '#2c5a22');
    hedgeText(F, 'H-16', g(-17.6, 0)[0], g(0, -498.4)[1], y + 0.25, 0.42, '#2c5a22');
  });
  F.detail(() => {
    ['#a3272b', '#4f8a34', '#d8b92f', '#a3272b', '#4f8a34', '#d8b92f'].forEach((c, i) =>
      F.box(g(-17, 0)[0], g(0, -494.9 + i * 1.1)[1], y + 0.2, 12 - i * 0.5, 0.4, 0.5, c, { k: 15, no: 'd' }),
    );
  });
  pots(F, [g(-9, -486.4), g(-15, -486), g(-21.8, -485.8)]);
  cycles(F, ...g(-33.4, -508.2), ...g(-24.6, -516.2), 18);
  guard(F, ...g(-19.3, -517.6), G(F, ...g(-19.3, -517.6)), -30);
  F.person(...g(-12.6, -485.2), G(F, ...g(-12.6, -485.2)), 180, 'b', {});
  F.person(...g(-13.8, -485), G(F, ...g(-13.8, -485)), 160, 'b', {});
  pave(F, ...g(-34, -521), ...g(6, -486), '#5b5c5f', 'concrete');
  // the high wall on the outside of the ring road, with a fence on it
  along(
    F,
    [
      [45, -571],
      [43, -577],
      [36.5, -584.5],
      [25, -589.6],
      [15, -588.3],
      [7, -584.6],
      [-10, -576],
      [-24, -569.5],
      [-41, -561.5],
      [-52, -549],
      [-57, -536],
      [-57.5, -514],
    ].map((p) => g(...p)),
    3.4,
    0.35,
    '#bdb7aa',
    { fence: 1.2 },
  );
  F.detail(() => {
    for (const [x, z] of [
      [20, -585.6],
      [2, -579.6],
      [-14, -571],
      [-38, -559.4],
      [-54, -538],
      [-54.4, -517],
    ]) {
      const [u, v] = g(x, z);
      F.box(u, v, G(F, u, v), 0.5, 1.2, 0.4, '#c22a22', { k: 5, solid: true });
    }
  });
  F.unsure('how Wing B looks inside', ...g(-22.5, -522.5), 1.8);
}
function h16c(F) {
  tower(F, at(T244, 21, -503), 2, { base: OLY, letters: { 4: 'C', 1: 'C' }, sign: 'HOSTEL 16' });
  const y = G(F, 3.5, 26);
  guard(F, 4.6, 25, y, 0);
  cycles(F, -1.6, 9, -4.6, 18, 12);
  F.unsure('how Wing C looks inside', 0.8, 6.6, 1.8);
}

// ---- Hostel 15: the watchman stops visitors at every wing
const NOTE15 = 'Hostel 15: only residents may enter';
function h15a(F) {
  const X = 93,
    Z = -485;
  tower(F, at(T243, X, Z), 0, { base: TRI, letters: { 5: 'A', 2: 'A' }, sign: 'HOSTEL 15', mesh: '#4c6a8a' });
  const y = G(F, 19.6, 2);
  F.table(18.4, 2.6, y, 1.1, 0.6, { c: '#8a6a48' });
  guard(F, 18.6, 1.6, y, 60, 'Girls hostel hai. Visitors andar nahi jaa sakte. || This is a girls hostel. Visitors cannot go inside.');
  pots(F, [
    [17, -0.6],
    [19, -2.6],
  ]);
  cycles(F, 17.4, 15, 17.4, 7, 13);
  F.unsure(NOTE15 + '. Not modelled inside', 17.6, -0.4, 1.8);
}
function h15b(F) {
  tower(F, at(T241, 100, -540), 0, { base: TRI, letters: { 5: 'B', 2: 'B' }, sign: 'HOSTEL 15', mesh: '#4c6a8a' });
  const y = G(F, 14.6, 2);
  guard(F, 16, 1.5, y, 90, 'Aage residents only hai. Yahin se phone kar lijiye. || Residents only beyond here. Please phone from here.');
  cycles(F, -3.5, 10.5, -1.4, 17, 9);
  F.unsure('how Wing B looks inside: only residents may enter', 13, 2.4, 1.8);
}
function h15c(F) {
  tower(F, at(T242, 145, -506), 2, { base: TRI, letters: { 4: 'C', 1: 'C' }, sign: 'HOSTEL 15', mesh: '#4c6a8a' });
  const y = G(F, -7, 9.5);
  guard(F, -8.6, 10.6, y, -40, 'Namaskar. ID card dikhaiye. || Hello. Please show your ID card.');
  cycles(F, -4.4, 11.2, -0.2, 17.6, 10);
  F.unsure('how Wing C looks inside: only residents may enter', -6.6, 7.8, 1.8);
}
function h15pod(F) {
  const X = 112,
    Z = -510,
    P = (l) => at(l, X, Z),
    y = 0.3,
    H = 3.45,
    GREY = '#878d95';
  // map outline of the low block, trimmed where it would run into the wings; listed clockwise, outside on the left
  const hall = P([
    [101.7, -518.6],
    [118.2, -526],
    [126, -517.6],
    [122.6, -502.2],
    [130.2, -500.6],
    [129, -494],
    [114, -487],
    [113.4, -490.7],
    [117.3, -495.9],
    [103.6, -506.4],
  ]);
  F.deck(hall, y, { t: 1.6, c: '#83837f', k: 'stone' });
  F.deck(hall, 4.25, { t: 0.4, c: '#aaa79d', k: 'concrete', edge: '#d9d4c6', under: '#eee9dc', walk: false });
  for (let i = 0; i < 10; i++) {
    const a = hall[i],
      b = hall[(i + 1) % 10],
      w = [1, 4, 5, 6, 9].includes(i);
    w
      ? F.windows(...a, ...b, {
          y: y - 1.5,
          h: H + 1.6,
          c: '#efe9da',
          c2: GREY,
          sill: 2.1,
          head: 4.3,
          gap: 0.55,
          bay: 4.1,
          bars: true,
          frame: '#e9e9e4',
        })
      : F.wall(...a, ...b, { y: y - 1.5, h: H + 1.6, c: '#efe9da', c2: GREY });
  }
  const fr = brow(F, hall.slice(4, 8), 1.2, 4.3, 0.62, '#e2ddcf');
  for (const e of fr) {
    const n = max(1, round(e.L / 4.1));
    for (let i = 0; i <= n; i++) F.col(...e.at((e.L * i) / n, 0.12), -1, 4.7, { round: true, w: 0.72, c: '#6f757c' });
  }
  for (const [u, v] of [
    [-3, -8],
    [3, -8],
    [-5, -2],
    [1, -2],
    [7, -2],
    [-4, 4],
    [2, 4],
    [8, 4],
    [3, 10],
    [8, 13],
    [13, 14],
  ]) {
    F.col(u, v, y, H, { w: 0.55, c: '#f1eee6' });
    F.box(u, v, y, 0.6, 1.2, 0.6, '#8b9094', { no: 'du' });
  }
  mess(
    F,
    [
      [-1, -6],
      [-1, -4],
      [5, -5],
      [-2, 0],
      [-2, 2],
      [4, 0],
      [4, 2],
      [-1, 6],
      [-1, 8],
      [5, 7],
    ],
    y,
    { c: ['#2b2b2b'], w: 2.6 },
  );
  for (const [u, v] of [
    [0, -5],
    [0, 1],
    [0, 7],
    [6, -1],
    [8, 16],
  ]) {
    F.tube(u, v, y + H - 0.05);
    F.fan(u + 1.3, v + 1.3, y + H);
  }
  F.unsure('what stands in the front part of this block; kept shut', 9.5, 17, 2);
  // eight-sided lantern over the hall
  const R0 = 4.25,
    o8 = Array.from({ length: 8 }, (_, i) => [2 + cos(((i + 0.5) * PI) / 4) * 3.6, sin(((i + 0.5) * PI) / 4) * 3.6]);
  for (let i = 0; i < 8; i++) {
    const a = o8[i],
      b = o8[(i + 1) % 8],
      e = edge(a, b);
    F.box((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, R0, 0.15, 0.6, e.L, '#d9d4c6', { rot: e.rot, no: 'd' });
    const m = [(a[0] + b[0]) / 2 - 2, (a[1] + b[1]) / 2],
      l = hypot(...m);
    F.quad(
      [
        [a[0], R0 + 0.6, a[1]],
        [b[0], R0 + 0.6, b[1]],
        [2, R0 + 1.85, 0],
        [2, R0 + 1.85, 0],
      ],
      [(m[0] / l) * 0.33, 0.94, (m[1] / l) * 0.33],
      '#8f9a9c',
      5,
      [
        [0, 0],
        [3, 0],
        [1.5, 3],
        [1.5, 3],
      ],
    );
  }
  F.unsure('kitchen and the rest of the low block', -12, -1, 2);
  const r = ccw(
    P([
      [101.5, -518.8],
      [103.4, -506.6],
      [93.6, -496],
      [80, -509],
      [80, -519.5],
      [95, -531.4],
    ]),
  );
  F.mass(r, -2, 4.2, { style: 'shed', c: '#a7b4c6', fh: 6.2, parapet: 0.3, roof: '#a5a39a' });
  F.box(-20, -8, 4.4, 1, 1, 6, '#b4b9ba', { k: 5 });
  F.box(-24, 0, 4.4, 1, 2.4, 1, '#b4b9ba', { k: 5 });
  // paved yard along the front with yellow court lines, then the lawn with hedge and pipe fence
  const lawn = P([
    [123, -481.6],
    [133.5, -486.5],
    [138.5, -483],
    [140.8, -474.5],
    [123.5, -473.2],
  ]);
  F.deck(
    P([
      [109.4, -484.6],
      [114, -486.8],
      [129, -493.8],
      [130.4, -500.4],
      [136.6, -499],
      [147, -482.4],
      [142.6, -472.4],
      [122, -471],
      [109.2, -470],
    ]),
    0.17,
    { t: 0.03, c: '#a39c90', k: 'paver', walk: false, holes: [lawn] },
  );
  F.deck(lawn, 0.2, { t: 0.03, c: '#5e8a3a', k: 'leaf', walk: false, edge: '#b9b5aa' });
  const LP = [...lawn, lawn[0]];
  for (let i = 0; i < 5; i++) {
    const a = LP[i],
      b = LP[i + 1],
      e = edge(a, b);
    F.hedge(...e.at(0.5, 0.45), ...e.at(e.L - 0.5, 0.45), 0.17, { h: 0.65, w: 0.6 });
    F.box((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, 0, 0.25, 0.32, e.L, '#cfcbc0', { rot: e.rot, k: 3 });
  }
  F.rail(LP, 0.2, { style: 'pipe', h: 1.05, c: '#3c6b4e', pipes: [0.5] });
  F.detail(() => {
    for (const [u, v, c] of [
      [14, 34, '#d9a21f'],
      [18, 34.6, '#c2442a'],
      [22, 34.8, '#d9a21f'],
      [25.6, 33.4, '#c2442a'],
      [22, 27, '#d9a21f'],
      [25, 28.6, '#c2442a'],
    ])
      F.box(u, v, 0.2, 1.3, 0.9, 0.9, c, { k: 15 });
  });
  for (const [u, v] of [
    [15, 31.4],
    [19.5, 30.4],
    [24, 31],
  ])
    F.plant(u, v, 0.2, { pot: false, h: 1.1, r: 0.7, c: '#4d7a33' });
  bench(F, 29.9, 30, 0.17, 75, '#8a5a33');
  bench(F, 15.2, 25.1, 0.17, 205, '#2f66b0');
  bench(F, 30.6, 33.8, 0.17, 78, '#8a5a33');
  F.on(11.7, 24.1, 0, 25);
  F.detail(() => {
    const ln = (a, b, c, d) => {
      const l = hypot(c - a, d - b);
      F.box((a + c) / 2, (b + d) / 2, 0.17, a === c ? 0.08 : l, 0.014, a === c ? l : 0.08, '#e0c23a', { no: 'd' });
    };
    for (const v of [-3, 0, 3]) ln(-6.4, v, 6.4, v);
    for (const u of [-6.4, -2, 2, 6.4]) ln(u, -3, u, 3);
  });
  F.box(-7.2, -0.2, 0.1, 0.14, 3.2, 0.14, '#50565a', { k: 5, solid: true });
  F.box(-6.75, -0.2, 2.6, 0.05, 1.05, 1.7, '#e9e7de', { k: 4 });
  F.detail(() => F.box(-6.45, -0.2, 2.8, 0.5, 0.03, 0.45, '#d2541f', { k: 5 }));
  F.off();
  F.arrive('Hostel 15 (Trident)', 33, 44, 0.3, 195);
  F.person(4.4, 31, 0.17, 90, 'g', {});
  F.person(29.4, 27.4, 0.17, -90, 'g', { hub: [28, 27.4] });
  F.person(28, 27.6, 0.17, 90, 'g', { hub: [29.4, 27.4] });
}
// name board and slatted gate across the lane, as on film; the watchman's place is at the wings
function h15gate(F) {
  const y = G(F, 0, 0);
  F.on(0, 0, y, -140.2);
  const PO = '#86493e',
    WD = '#b48a4e',
    FR = '#29221d';
  for (const u of [2.95, -2.95, -5.3]) F.box(u, 0, -0.4, 0.3, 1.95, 0.3, PO, { k: 3, solid: true, no: 'd' });
  for (const q of [1, -1]) {
    const u = q * 2.82;
    stop(F, u, 1.6, -0.1, 0.12, 1.4, 2.8);
    for (const h of [0.12, 1.22]) F.box(u, 1.6, h, 0.07, 0.09, 2.8, FR, { k: 5 });
    for (const v of [0.24, 2.96]) F.box(u, v, 0.1, 0.07, 1.25, 0.07, FR, { k: 5 });
    F.detail(() => {
      for (let v = 0.38; v < 2.9; v += 0.15) F.box(u, v, 0.2, 0.03, 1.02, 0.09, WD, { k: 4, no: 'ud' });
    });
  }
  F.box(-4.12, 2, -0.4, 2, 0.56, 9, '#a9a49a', { k: 13, no: 'd' });
  for (const u of [-3.1, -5.16]) F.box(u, 2.4, -0.4, 0.12, 0.64, 8.4, '#d8d3c5', { k: 3, no: 'd' });
  addFloor(fl(F, -4.12, 2, 2, 9, 0.16));
  F.box(-7.4, 0, -0.5, 3.1, 1.4, 0.4, '#8e8b85', { k: 3, solid: true, no: 'd' });
  F.box(-7.4, 0, 0.9, 2.7, 1.95, 0.14, '#e6e6e2', { solid: true });
  F.box(-7.4, -0.075, 0.94, 2.62, 1.87, 0.02, '#3a4044');
  F.sign('TRIDENT', -7.4, -0.1, 1.42, 2.3, 0.5, 180, { bg: '#3a4044', fg: '#f2f1ec', board: false });
  F.sign('HOSTEL 15', -7.4, -0.1, 1.02, 2.62, 0.3, 180, { bg: '#f2f1ec', fg: '#33383b', board: false });
  for (const [u, v, c, h] of [
    [-6.1, -0.7, '#a3472f', 0.9],
    [-6.9, -0.9, '#b98a34', 0.7],
    [-8.6, -0.8, '#5f8a3a', 0.8],
    [-5.9, 1, '#7a2f35', 1.2],
    [-6.3, 2.6, '#5f8a3a', 1.1],
    [-6.2, 4.4, '#b98a34', 0.8],
    [-6.4, 6, '#5f8a3a', 1],
  ])
    F.plant(u, v, 0, { pot: false, h, r: 0.55, c });
  F.off();
  F.unsure('exact place of this gate and name board on the lane', -3, 1, 1.7);
}
const fl = (F, u, v, w, l, y) => {
  const [x, z] = F.uv(u, v),
    T = F.ang(0);
  return { x, z, hw: w / 2, hl: l / 2, s: sin(T), c: cos(T), y: F.h(y) };
};

// ==================================================================== Hostels 17, 18, 19: one plan, two courts
// frame: u along the long side (17 and 18: to the south, 19: to the east), +v out of the entrance front
// heights: lobby and dining hall .8, first floor 4.1, second floor and the court over the dining hall 7.4 (Hostel 19 on film: two storeys down from that court to the mess)
const ST = [-42, -36],
  LB = -25,
  SD = 3.7,
  GRAN = '#8b8984',
  STEEL = '#b4b7b8',
  CLEAN = [0.88, 0.82, 0.51, 0.93, 0.83, 0.48, 0.38],
  CH = 400; // stair hall, start of the lobby, depth of the flights behind the glass; CLEAN and CH keep the painted walls free of stains
// one storey of stairs: the inner flight climbs to the landing at u0, the outer one comes back along the glass
function flights(F, u0, u1, V, y, o = {}) {
  const m = y + 1.65,
    l = u1 - u0 - 2.5,
    s = { solid: !!o.solid, rail: 'both', rc: STEEL, c: GRAN, k: 'stone' };
  if (o.solid) stop(F, u0 + 0.63, V - SD / 2 - 0.05, y, 1.26, 1.25, SD - 0.2);
  F.stair(u1 - 1.25, V - 2.75, -90, 1.55, l, y, m, { ...s, foot: 0 });
  F.stair(u0 + 1.25, V - 1.1, 90, 1.55, l, m, y + 3.3, { ...s, foot: o.solid ? 1.65 : 0 });
  F.slab(u0, V - SD, u0 + 1.26, V - 0.2, m, {
    c: GRAN,
    k: 'stone',
    t: o.solid ? 1.65 : 0.2,
    under: '#ece9e0',
    edge: o.solid ? '#dcd8cc' : GRAN,
  });
  F.slab(u1 - 1.26, V - SD, u1, V - 0.2, y + 3.3, { c: GRAN, k: 'stone', t: 0.2, under: '#ece9e0', edge: GRAN });
  F.rail(
    [
      [u0, V - SD + 0.03],
      [u0 + 1.25, V - SD + 0.03],
    ],
    m,
    { style: 'pipe', c: STEEL },
  );
}
// the same stairs higher up, only drawn, as they show through the glass
function zig(F, u0, u1, V, y0, y1) {
  const A = u1 - 1.25,
    B = u0 + 1.25,
    c = '#eeebe2',
    band = (v, p, y, q, z) => {
      F.quad(
        [
          [p, y - 0.28, v],
          [q, z - 0.28, v],
          [q, z + 0.1, v],
          [p, y + 0.1, v],
        ],
        [0, 0, 1],
        c,
        0,
        [
          [p, y + 9],
          [q, z + 9],
          [q, z + 9.4],
          [p, y + 9.4],
        ],
      );
      F.quad(
        [
          [p, y - 0.28, v],
          [q, z - 0.28, v],
          [q, z - 0.28, v - 1.5],
          [p, y - 0.28, v - 1.5],
        ],
        [0, -1, 0],
        '#dedbd2',
        0,
        [
          [0, 0],
          [4, 0],
          [4, 1.5],
          [0, 1.5],
        ],
      );
      F.quad(
        [
          [p, y + 0.95, v],
          [q, z + 0.95, v],
          [q, z + 1.02, v],
          [p, y + 1.02, v],
        ],
        [0, 0, 1],
        STEEL,
        5,
        [
          [0, 0],
          [4, 0],
          [4, 0.06],
          [0, 0.06],
        ],
      );
    };
  for (let y = y0; y < y1 - 1; y += 3.3) {
    band(V - 1.98, A, y, B, y + 1.65);
    band(V - 0.36, B, y + 1.65, A, y + 3.3);
    F.box(u0 + 0.62, V - SD / 2 - 0.1, y + 1.45, 1.25, 0.2, SD - 0.2, c, { no: 'wn' });
    F.box(u1 - 0.62, V - SD / 2 - 0.1, y + 3.1, 1.25, 0.2, SD - 0.2, c, { no: 'en' });
  }
}
const shaft = (F, u0, u1, V, y0, y1, c) => {
  for (const [a, b, n] of [
    [
      [u0, V - SD],
      [u1, V - SD],
      [0, 0, 1],
    ],
    [
      [u0, V - SD],
      [u0, V],
      [1, 0, 0],
    ],
    [
      [u1, V],
      [u1, V - SD],
      [-1, 0, 0],
    ],
  ]) {
    const l = hypot(b[0] - a[0], b[1] - a[1]);
    F.quad(
      [
        [a[0], y0, a[1]],
        [b[0], y0, b[1]],
        [b[0], y1, b[1]],
        [a[0], y1, a[1]],
      ],
      n,
      c,
      0,
      [
        [0, 9],
        [l, 9],
        [l, 9 + y1 - y0],
        [0, 9 + y1 - y0],
      ],
    );
  }
};
// see-through strip with dark bars; feet are stopped up to yb
function strips(F, A, B, V, y0, y1, yb, m) {
  if (yb > y0) F.pane(A, V - 0.06, B, V - 0.06, y0, yb - y0);
  F.pane(A, V - 0.06, B, V - 0.06, max(y0, yb), y1 - max(y0, yb), { thru: true });
  const n = max(2, round((B - A) / 1.25));
  for (let i = 0; i <= n; i++) F.box(A + ((B - A) * i) / n, V - 0.03, y0, 0.07, y1 - y0, 0.12, m, { k: 5, no: 'ud' });
  for (let y = y0; y < y1 - 0.1; y += 1.65) F.box((A + B) / 2, V - 0.03, y, B - A, 0.06, 0.1, m, { k: 5, no: 'ew' });
}
// a wall with rows of glazed bays. rows: [sill above y0, height]
function bays(F, u0, v0, u1, v1, y0, y1, o) {
  const L = hypot(u1 - u0, v1 - v0),
    n = max(1, round(L / o.bay)),
    b = L / n,
    w = o.w || b - 1.3,
    du = (u1 - u0) / L,
    dv = (v1 - v0) / L,
    B = -3,
    H = [];
  for (let i = 0; i < n; i++) for (const [s, h] of o.rows) H.push({ at: (i + 0.5) * b, w, y0: y0 + s - B, h });
  F.wall(u0, v0, u1, v1, { y: B, h: y1 - B, c: o.c, c1: o.c1, c2: o.c2, t: 0.25, holes: H });
  for (const q of H)
    glaze(F, u0 + du * (q.at - w / 2), v0 + dv * (q.at - w / 2), u0 + du * (q.at + w / 2), v0 + dv * (q.at + w / 2), B + q.y0, q.h, {
      bay: o.gb || 1.25,
      c: o.frame,
    });
}
const slats = (F, e, s0, s1, y0, y1, off, c, p = 0.3) =>
  F.detail(() => {
    pl(F, e, s0, s1, y0, y1, off - 0.04, '#3a2c20');
    for (let s = s0 + p / 2; s < s1; s += p) pl(F, e, s - 0.06, s + 0.06, y0, y1, off, c, 4);
  });
// coloured frame round two storeys of windows
const obox = (F, e, S, y, h, w, cc) => {
  bx(F, e, S - w / 2, S - w / 2 + 0.18, y, h, 0, 0.4, cc);
  bx(F, e, S + w / 2 - 0.18, S + w / 2, y, h, 0, 0.4, cc);
  bx(F, e, S - w / 2, S + w / 2, y + h, 0.18, 0, 0.4, cc);
  bx(F, e, S - w / 2, S + w / 2, y - 0.18, 0.18, 0, 0.4, cc);
  pl(F, e, S - w / 2 + 0.18, S + w / 2 - 0.18, y, y + h, 0.03, '#2a3034', 5);
  bx(F, e, S - w / 2, S + w / 2, y + h / 2 - 0.4, 0.8, 0, 0.1, cc);
};
// a shut doorway onto a court, with two steps in front
function yard(F, e, s, y, o = {}) {
  const w = o.w || 1.6,
    r = 0.3,
    h = 2.15;
  if (o.yel) {
    pl(F, e, s - w / 2 - 0.1, s + w / 2 + 0.65, y, y + 5.9, 0.02, YEL);
    pl(F, e, s - w / 2, s + w / 2, y + 3.9, y + 5.3, 0.05, '#22282b', 5);
  }
  pl(F, e, s - w / 2, s + w / 2, y + r, y + r + h, 0.06, o.c || '#1d1b1a', 5);
  if (o.fr)
    for (const [a, b, p, q] of [
      [s - w / 2, s - w / 2 + 0.08, r, r + h],
      [s + w / 2 - 0.08, s + w / 2, r, r + h],
      [s - 0.05, s + 0.05, r, r + h],
      [s - w / 2, s + w / 2, r + h - 0.08, r + h],
      [s - w / 2, s + w / 2, r + 0.95, r + 1.05],
    ])
      pl(F, e, a, b, y + p, y + q, 0.08, '#eceae4', 5);
  bx(F, e, s - w / 2 - 0.15, s + w / 2 + 0.15, y, r, 0, 0.36, '#1a1a1b', { k: 2, solid: true });
  bx(F, e, s - w / 2 - 0.15, s + w / 2 + 0.15, y, 0.15, 0.36, 0.72, '#1a1a1b', { k: 2 });
}
// cable tray and red pipe under a corridor ceiling (Hostel 19 on film)
const tray = (F, u0, u1, v0, v1, y) =>
  F.detail(() => {
    F.box((u0 + u1) / 2, v0 + 0.32, y - 0.42, u1 - u0 - 0.3, 0.09, 0.3, '#23272a', { k: 5 });
    F.box((u0 + u1) / 2, v1 - 0.3, y - 0.32, u1 - u0 - 0.3, 0.08, 0.08, '#b3261e', { k: 5 });
  });
// a flat ceiling (n -1) or paving (n 1) made of whole rectangles: far fewer corners than a deck
const flat = (F, r, y, c, n = -1, k = 0) =>
  F.quad(
    r.map(([u, v]) => [u, y, v]),
    [0, n, 0],
    c,
    { concrete: 3, tile: 1, leaf: 15 }[k] ?? k,
    r.map((p) => [...p]),
  );
// a right-angled outline with openings, cut into whole rectangles
function rects(R, HS = []) {
  const inn = (P, u, v) => {
      let q = false;
      for (let i = 0, j = P.length - 1; i < P.length; j = i++)
        if (P[i][1] > v !== P[j][1] > v && u < ((P[j][0] - P[i][0]) * (v - P[i][1])) / (P[j][1] - P[i][1]) + P[i][0]) q = !q;
      return q;
    },
    ax = (i) => [...new Set([R, ...HS].flat().map((p) => p[i]))].sort((a, b) => a - b),
    X = ax(0),
    Y = ax(1),
    out = [];
  for (let j = 0; j < Y.length - 1; j++) {
    let s = null;
    for (let i = 0; i < X.length; i++) {
      const m =
        i < X.length - 1 &&
        ((u) => inn(R, u, (Y[j] + Y[j + 1]) / 2) && !HS.some((h) => inn(h, u, (Y[j] + Y[j + 1]) / 2)))((X[i] + X[i + 1]) / 2);
      if (m && s === null) s = X[i];
      if (!m && s !== null) {
        out.push(box4(s, X[i], Y[j], Y[j + 1]));
        s = null;
      }
    }
  }
  return out;
}
function eight(F, o) {
  const L0 = 0.8,
    L1 = 4.1,
    T = 7.4,
    fh = 3.3,
    H = T + fh * 8,
    T2 = T + fh,
    { U0, U1, n0, n1, W, V, w0, w1, cn, cs, cv, c, g, hx } = o,
    [a0, a1] = cn,
    [b0, b1] = cs,
    [c0, c1] = cv,
    IN = o.wall || '#eceae2',
    FL = o.floor || '#a39c90',
    D = { c: o.door || '#3d2a20' },
    cor = [15.3, 17.1],
    SV = V - SD,
    cc = o.cc || c,
    CE = o.ceil || '#efeee9',
    [d0, d1] = [10.5, 17],
    dx = 13.75;
  const R = [
      [U0, V],
      [U0, w1],
      [n0, w1],
      [n0, w0],
      [U0 + 1.5, w0],
      [U0 + 1.5, W],
      [U1, W],
      [U1, w0],
      [n1, w0],
      [n1, w1],
      [U1, w1],
      [U1, V],
    ],
    RC = ccw(R),
    hole = (a, b, d, e) => [
      [a, d],
      [a, e],
      [b, e],
      [b, d],
    ],
    HN = hole(a0, a1, c0, c1),
    HS = hole(b0, b1, c0, c1),
    mid = (p, q) => [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];
  const st = (i = 0, q) => ({ fh, c: q || c, H: CH, style: 'out', seed: CLEAN[i % 7] });
  // ---- the eight upper storeys
  for (let i = 0; i < 12; i++) {
    const a = RC[i],
      b = RC[(i + 1) % 12];
    if (abs(a[1] - V) < 0.01 && abs(b[1] - V) < 0.01) continue;
    F.facade(...a, ...b, T, H + 0.9, st(i));
    F.wallTop(a, b, H, 0.9, c);
  }
  for (const h of [HN, HS])
    for (let i = 0; i < 4; i++) {
      const a = h[i],
        b = h[(i + 1) % 4];
      if (h === HS && i === 1 && o.court) {
        F.facade(b0, c1, dx - 1.15, c1, T, H + 0.9, st(1, cc));
        F.facade(dx + 1.15, c1, b1, c1, T, H + 0.9, st(2, cc));
        F.facade(dx - 1.15, c1, dx + 1.15, c1, T2, H + 0.9, st(3, cc));
        pl(F, edge([dx - 1.15, c1], [dx + 1.15, c1]), 0, 2.3, T + 2.4, T2, 0, cc);
      } else F.facade(...a, ...b, T, H + 0.9, st(i + 2, cc));
      F.wallTop(a, b, H, 0.9, c);
    }
  for (const q of rects(R, [HN, HS])) flat(F, q, H, '#aaa79c', 1, 'concrete');
  flat(F, box4(U0, ST[0], w1, V - 0.05), T - 0.04 - 0.02, '#efece4');
  flat(F, box4(ST[1], a1 + 0.1, min(w1, c1), V - 0.05), T - 0.04 - 0.02, '#efece4');
  vol(F, R, T2, H + 0.9, [HN, HS]);
  F.wallTop([U1, V], [U0, V], H, 0.9, c);
  // ---- the front
  const f = edge([U1, V], [U0, V]),
    s = (u) => U1 - u;
  for (const q of o.front) {
    const [ua, ub, t, p = {}] = q,
      y0 = p.y0 ?? T,
      k = p.c || c,
      wn = (a, b, y) => wins(F, V, a, b, y, H + 0.9, fh, { c: k, ph: p.ph, p: p.p });
    if (t === 'win') {
      if (o.court && ua < d0 && ub > d1) {
        wn(ua, d0, y0);
        wn(d0, d1, T2);
        wn(d1, ub, y0);
      } else wn(ua, ub, y0);
    } else if (t === 'glass') {
      const m = p.m ?? 0.6,
        A = ua + m,
        B = ub - m;
      pl(F, f, s(ub), s(B), y0, H + 0.9, 0, k);
      pl(F, f, s(A), s(ua), y0, H + 0.9, 0, k);
      pl(F, f, s(B), s(A), H - 0.5, H + 0.9, 0, k);
      strips(F, A, B, V, y0, H - 0.5, p.live ? T2 : y0, p.g || '#34495c');
      if (p.live) {
        shaft(F, ST[0], ST[1], V, T2, H, '#dcd8cd');
        zig(F, ST[0] + 0.1, ST[1] - 0.1, V, T2, H);
      } else {
        shaft(F, A - 0.02, B + 0.02, V, y0, H, '#dcd8cd');
        F.box((A + B) / 2, V - SD / 2, y0 - 0.2, B - A, 0.2, SD, '#dcd8cd', { no: 'ewn' });
        zig(F, A, B, V, y0, H);
      }
    } else {
      pl(F, f, s(ub), s(ua), y0, H + 0.9, 0, k);
      fins(F, f, s(ub) + 0.2, s(ua) - 0.2, p.y0 ?? L0, H - 0.3, p);
      if (p.band) for (let y = L1; y < H - 1; y += fh) bx(F, f, s(ub) + 0.2, s(ua) - 0.2, y - 0.25, 0.55, 0.03, 0.14, p.band, { no: 'we' });
    }
    if (p.frame)
      for (const [a, b] of [
        [s(ub), s(ub) + 0.6],
        [s(ua) - 0.6, s(ua)],
      ])
        bx(F, f, a, b, p.y0 ?? L0, H + 1.4 - (p.y0 ?? L0), 0, 0.55, p.frame, { no: 'wd' });
  }
  for (const [u, k, q, w = 2.5] of o.boxes || []) obox(F, f, s(u), T + fh * k + 0.55, fh * 2 - 1.2, w, q);
  // ---- the two lower storeys that stay shut
  const low0 = -5.8,
    hs = g[0] < b0 ? g[1] : b0;
  for (let i = 0; i < 12; i++) {
    const a = RC[i],
      b = RC[(i + 1) % 12],
      m = mid(a, b);
    if (m[0] < n0 + 0.1 && m[1] > w1 - 0.1) continue;
    if (abs(m[1] - V) < 0.01) {
      F.facade(U1, V, hx, V, low0, T, st(1));
      F.facade(min(b0, g[0]), V, a1, V, low0, o.games ? L1 : T, st(2));
      pl(F, f, s(g[1]), s(g[0]), low0, L1, 0, o.gc || c);
      continue;
    }
    if (hx === n1 && abs(m[0] - n1) < 0.1 && m[1] > w0) continue;
    F.facade(...a, ...b, low0, T, st(i));
  }
  F.facade(...HN[0], ...HN[1], -2.5, T, st(0, cc));
  F.facade(...HN[3], ...HN[0], -2.5, T, st(1, cc));
  F.facade(a0, c1, LB, c1, -2.5, T, st(2, cc));
  F.facade(a1, c1, a1, c0, L1, T, st(3, cc));
  for (const [r, y0, y1] of [
    [box4(n0, a0, W, c1), -3, T],
    [box4(U0 + 1.5, n0 + 0.1, W, w0), -3, T],
    [box4(a0 - 0.1, U1, W, c0), -3, T],
    [box4(hx, U1, c0 - 0.1, V), -3, T],
    [box4(g[0], g[1], SV - 0.2, V), -3, T],
    [box4(n0, ST[0], c1, V), -3, L1 - 0.3],
    [box4(ST[1], LB, c1, cor[0] - 0.1), -3, T],
    [box4(ST[1], LB, cor[1] + 0.1, V), -3, T],
    [box4(ST[1], LB, cor[0] - 0.2, cor[1] + 0.2), L1, T],
    [box4(a1, b0, cor[1] + 0.2, V), -3, T],
    [box4(a1, b0, c0, V), L1, T],
    [box4(U0 + 1.5, U1, W, c0), T, T2],
    [box4(n0, a0, c0 - 0.1, c1), T, T2],
    [box4(a1, b0, c0 - 0.1, c1), T, T2],
    [box4(b1, n1, c0 - 0.1, c1), T, T2],
    [box4(U0, ST[0] - 0.1, c1, V), T, T2],
    ...(o.court
      ? [
          [box4(ST[1] + 0.1, d0 - 0.1, c1, cor[0] - 0.2), T, T2],
          [box4(ST[1] + 0.1, d0 - 0.1, cor[1] + 0.2, V), T, T2],
          [box4(d1 + 0.1, U1, c1, V), T, T2],
        ]
      : [[box4(ST[1] + 0.1, U1, c1, V), T, T2]]),
  ])
    vol(F, r, y0, y1);
  // ---- ground: stilts with cycles at the first corner
  const yG = (u, v) => min(0, G(F, u, v)) - 0.4;
  for (const u of [U0 + 0.5, U0 + 4.8, n0 - 0.4])
    for (const v of [w1 + 0.5, 16, V - 0.5]) {
      const q = yG(u, v);
      F.col(u, v, q, L1 - 0.3 - q, { w: 0.7, c: '#d8d0be' });
    }
  F.wall(n0, w1, n0, V, { y: -3, h: L1 + 2.7, c: c, t: 0.2 });
  F.wall(n0, V - 0.1, ST[0], V - 0.1, { y: -3, h: L1 + 3, c: IN, c1: c });
  cycles(F, U0 + 1.8, 12.6, U0 + 1.8, V - 1.4, 9);
  cycles(F, n0 - 2, 12.6, n0 - 2, V - 1.4, 8);
  // ---- ground floor you can walk: stair hall, corridor, lobby, passage, verandah, dining hall
  F.slab(ST[0], c1 + 0.03, b0, V - 0.03, L0, { t: 3.6, c: FL, k: o.fk || 'tile', edge: '#8d897f' });
  F.slab(a1, c0, b0, c1, L0, { t: 3.6, c: o.floor2 || FL, k: 'tile', edge: '#8d897f' });
  F.slab(b0, c0, hx, V - 0.05, L0, { t: 3.6, c: o.floor2 || FL, k: 'tile' });
  F.slab(ST[1], cor[0] - 0.2, LB, cor[1] + 0.2, L1 + 0.1, { t: 0.3, under: IN, walk: false });
  F.slab(a1 + 0.03, c0 + 0.03, b0, V - 0.04, L1 + 0.1, { t: 0.3, c: FL, under: IN, walk: false });
  const wl = (a, b, p, q, h, holes = [], e = {}) => F.wall(a, b, p, q, { y: L0, h: h || L1 - L0 - 0.2, c: IN, holes, ...e }),
    sa = ST[0] + 0.1,
    sb = ST[1] - 0.1;
  // stair hall, three storeys: the flights run along the glass
  wl(ST[0], c1, ST[0], V - 0.1, T2 - L0, [{ at: 16.2 - c1, w: 1.1, y0: L1 - L0 - 0.012, h: 2.16 }]);
  wl(ST[1], c1, ST[1], V - 0.1, T2 - L0, [
    { at: 16.2 - c1, w: 1.6, h: 2.3 },
    ...(o.court ? [{ at: 16.2 - c1, w: 1.6, y0: T - L0 - 0.012, h: 2.31 }] : []),
  ]);
  wl(ST[0], c1 + 0.1, ST[1], c1 + 0.1, T2 - L0);
  F.wall(ST[0], V - 0.12, ST[1], V - 0.12, { y: -1, h: L1 + 1, c: IN, c1: c, holes: [{ at: 5.2, w: 1.3, y0: L0 + 1, h: 2.3 }] });
  flights(F, sa, sb, V, L0, { solid: true });
  flights(F, sa, sb, V, L1);
  flights(F, sa, sb, V, T);
  for (const y of [L1, T]) {
    F.slab(sa, c1 + 0.1, sb, SV, y, { c: FL, t: 0.2, under: '#ece9e0' });
    F.rail(
      [
        [sa, SV - 0.04],
        [sb - 1.26, SV - 0.04],
      ],
      y,
      { style: 'pipe', c: STEEL },
    );
  }
  F.rail(
    [
      [sb - 1.3, SV],
      [sb - 1.3, V - 1.96],
    ],
    T,
    { style: 'pipe', c: STEEL },
  );
  flat(F, box4(ST[0], ST[1], c1, SV), T2 - 0.04 - 0.02, '#ece9e0');
  F.tube(-39, 14.4, L1 - 0.25);
  F.tube(-39, 14.4, T - 0.25);
  F.tube(-39, 14.4, T2 - 0.1);
  if (!o.court) door(F, ST[1] - 0.11, 16.2, T, -90, D);
  F.unsure('floors above the second: not modelled, the stairs are closed here', -38.6, V - 2.7, T + 1);
  // corridor to the lobby
  for (const q of [0, 1]) {
    const v = cor[q] + (q ? 0.1 : -0.1);
    wl(ST[1], v, LB, v);
    for (const u of [-33.4, -29.6, -26.5]) door(F, u, v + (q ? -0.11 : 0.11), L0, q ? 180 : 0, D);
  }
  for (const u of [-33, -28]) F.tube(u, 16.2, L1 - 0.25, 0);
  F.detail(() => F.box(-30.5, cor[0] + 0.25, L1 - 0.45, 11, 0.07, 0.07, '#b3261e', { k: 5 }));
  // lobby, two storeys high
  const uc = o.uc,
    LH = T - L0 - 0.06;
  wl(LB, c1, LB, V, LH, [{ at: 16.2 - c1, w: 1.8, h: 2.5 }]);
  wl(a1, c1, a1, V, LH, [{ at: o.pv - c1, w: 2.4, h: 2.6 }, ...(o.games ? [{ at: o.pv - c1, w: 2.4, y0: 4.3, h: 1.3 }] : [])]);
  const cw = { c: o.frame || '#565b5e', bay: 2.1 };
  glaze(F, LB + 0.1, V - 0.5, a1 - 0.1, V - 0.5, L0, LH, { ...cw, gaps: [[uc - 1.3 - LB - 0.1, uc + 1.3 - LB - 0.1]] });
  glaze(F, LB + 0.1, c1 + 0.1, a1 - 0.1, c1 + 0.1, L0, LH, { ...cw, gaps: [[o.ud - 0.9 - LB, o.ud + 0.9 - LB]] });
  F.slab(LB, V - 0.5, a1, V + 0.02, L0 + 0.001, { t: 3, c: '#2f3032', k: 'stone', edge: '#2f3032' });
  for (const u of [LB + 6.6, LB + 13.4]) for (const v of [c1 + 0.75, V - 1.1]) F.col(u, v, L0, LH, { w: 0.75, c: '#eceae4' });
  for (const [u, v] of [
    [-20, 16],
    [-14.6, 14],
    [-9, 16],
  ])
    F.tube(u, v, T - 0.2, 0, { r: 9 });
  // passage, verandah along the first court, glass wall of the dining hall
  wl(a1, cor[1] + 0.1, b0, cor[1] + 0.1);
  wl(b0, c1, b0, V - 0.1, 0, o.md ? [{ at: 14.2 - c1, w: 1.9, h: 2.5 }] : []);
  if (!o.md) door(F, b0 - 0.11, 14.4, L0, -90, D);
  const um = (a1 + b0) / 2;
  if (o.sq) {
    wl(a1, c0 + 0.1, b0, c0 + 0.1);
    F.box(um, c0 + 0.23, L0, 2.5, 2.5, 0.05, '#1b1d1e', { no: 'dn' });
    F.box(um, c0 + 0.3, L0, 2.4, 2.4, 0.05, '#b9bcbd', { k: 'bars', no: 'udew' });
  } else {
    wl(a1, c0 + 0.1, b0, c0 + 0.1);
    door(F, um, c0 + 0.21, L0, 0, { ...D, w: 1.6 });
  }
  const vr = o.vr || [[c0 + 0.2, c1 - 0.1]];
  for (const [p, q] of vr) {
    if (o.sq) {
      F.wall(a1 + 0.12, p, a1 + 0.12, q, { y: L0, h: 0.5, t: 0.16, c: '#e3d8bd' });
      F.rail(
        [
          [a1 + 0.12, p],
          [a1 + 0.12, q],
        ],
        L0 + 0.5,
        { style: 'pipe', h: 0.5, c: STEEL, pipes: [0.5] },
      );
    } else
      F.rail(
        [
          [a1 + 0.1, p],
          [a1 + 0.1, q],
        ],
        L0,
        { style: 'pipe', c: STEEL },
      );
  }
  for (let v = c0 + 1.2; v < c1; v += 4.3)
    F.col(a1 + 0.35, v, L0, L1 - L0 - 0.2, { w: o.sq ? 0.5 : 0.6, round: !o.sq, c: o.rc || '#ece7da' });
  const gv = 2.5;
  glaze(F, b0 - 0.05, c0 + 0.1, b0 - 0.05, c1, L0, L1 - L0 - 0.2, { ...cw, c: o.frame2 || cw.c, gaps: [[gv - c0 - 1, gv - c0 + 0.8]] });
  for (const v of [-7, -1, 5]) F.tube(um, v, L1 - 0.25, 90);
  // dining hall, two storeys high, under the court and the front wing
  const DH = T - L0 - 0.28,
    hi = o.hi || [];
  F.wall(b0, c0 + 0.1, b0, V - 0.1, {
    y: L1 - 0.2,
    h: T - L1 - 0.08,
    c: IN,
    holes: hi.filter((q) => q[4] !== 'pale').map(([v, w, y, h]) => ({ at: v - c0 - 0.1, w, y0: y + 0.2, h })),
  });
  for (const [v, w, y, h, k] of hi)
    if (k === 'pale') {
      F.box(b0, v, L1 + y, 0.26, h, w, o.pale || '#b8c6c4', { k: 5 });
      F.detail(() => F.box(b0, v, L1 + y, 0.3, h, 0.07, '#e9e8e2'));
    }
  wl(b0, c0 + 0.1, hx, c0 + 0.1, DH);
  const bw = { c: IN, frame: o.frame3 || cw.c, bay: 7, ...o.bw };
  if (hx === n1) {
    bays(F, n1 - 0.13, c0, n1 - 0.13, w1, L0, T - 0.2, { ...bw, c1: IN, c2: c, ...o.be });
    F.wall(n1 - 0.13, w1, n1 - 0.13, V - 0.1, { y: L0, h: DH, c: IN });
  } else wl(hx - 0.1, c0, hx - 0.1, V - 0.1, DH);
  for (const [p, q, e = {}] of o.hf) bays(F, p, V - 0.13, q, V - 0.13, L0, T, { ...bw, c2: IN, c1: e.wc || c, ...e });
  for (const [a, b, p, q] of [
    [g[0], SV - 0.3, g[0], V - 0.2],
    [g[1], SV - 0.3, g[1], V - 0.2],
    [g[0], SV - 0.2, g[1], SV - 0.2],
  ])
    wl(a, b, p, q, DH);
  flat(F, box4(b0, hx, c1, V - 0.1), T - 0.26 - 0.02, CE);
  if (hx > b1) flat(F, box4(b1, hx, c0, c1), T - 0.26 - 0.02, CE);
  const pil = [],
    core = (u, v, m) => u > g[0] - m && u < g[1] + m && v > SV - m - 0.2;
  for (let u = b0 + 5.2; u < hx - 2.4; u += 7.2)
    for (let j = 0; j < 4; j++) {
      const v = c0 + 4.4 + j * 7.3;
      if (!core(u, v, 1.4)) pil.push([u, v]);
    }
  F.detail(() => {
    for (const [u, v] of pil) {
      F.col(u, v, L0, DH, { w: 0.9, c: '#efede7' });
      F.box(u, v, L0, 0.94, 2.1, 0.94, o.pil || '#a5a6a4', { no: 'du' });
    }
  });
  const tb = [],
    du = o.du || 4.4;
  for (let u = b0 + 3.6; u < hx - 2; u += du)
    for (let v = c0 + 2.6; v < V - 1.6; v += 3.15)
      if (!core(u, v, 1.9) && !(v < c0 + 5 && u > hx - 13.5) && pil.every((p) => abs(p[0] - u) > 1.95 || abs(p[1] - v) > 1.45))
        tb.push([u, v]);
  mess(F, tb, L0, { c: o.chairs, w: 2.4 });
  F.seats_ = tb.length * 6;
  line(F, hx - 10, c0 + 1.2, L0, 5, 0);
  line(F, hx - 4.4, c0 + 1.2, L0, 5, 0);
  door(F, hx - 14.2, c0 + 0.21, L0, 0, { ...D, w: 1.6 });
  for (let u = b0 + 5; u < hx; u += 8.4)
    for (const v of [c0 + 4, c0 + 12, c0 + 20, c0 + 28]) if (!core(u, v, 1)) F.tube(u + 1.6, v, T - 0.55, 0, { r: 9, p: 0.8 });
  F.detail(() => {
    for (const v of [c0 + 8, c0 + 17, c0 + 25.5])
      F.box(
        (b0 + min(hx, g[0] > b0 && v > SV - 1 ? g[0] : hx)) / 2,
        v,
        T - 1.05,
        min(hx, g[0] > b0 && v > SV - 1 ? g[0] : hx) - b0 - 1.5,
        0.42,
        0.62,
        o.duct || '#aeb2b2',
        { k: 5 },
      );
    for (let u = b0 + 3; u < hx - 1; u += 6.1) F.box(u, (c0 + SV) / 2, T - 0.62, 0.08, 0.08, SV - c0 - 0.8, '#b3261e', { k: 5 });
    F.box((b0 + hx) / 2, c0 + 4.6, T - 0.7, hx - b0 - 1, 0.09, 0.09, '#b3261e', { k: 5 });
  });
  F.unsure('how far the dining hall reaches, and which walls besides the front have glass', hx - 1, c1 + 2, L0 + 1.7);
  F.unsure('kitchen behind the serving counters', hx - 7, c0 + 0.6, L0 + 1.7);
  F.unsure('what is behind the doors of this corridor', -30, 16.2, L0 + 1.7);
  // the court over the dining hall
  F.deck(HS, T + 0.02, { t: 0.3, no: 'ud', edge: '#cfcabd' });
  flat(F, HS, T + 0.02, o.up || '#a9a69c', 1, o.upk || 'concrete');
  flat(F, HS, T - 0.28, CE);
  // second floor: corridor over the lobby, a hall, and a double door onto the court
  if (o.court) {
    const y = T,
      h = fh - 0.08,
      wt = (a, b, p, q, holes = []) => F.wall(a, b, p, q, { y, h, c: IN, holes }),
      x = ST[1];
    F.slab(x - 0.1, cor[0] - 0.1, d0 + 0.1, cor[1] + 0.1, y, { t: 0.03, c: FL });
    F.slab(d0 - 0.1, c1 - 0.04, d1 + 0.1, V - 0.05, y, { t: 0.03, c: FL });
    wt(x, cor[0] - 0.1, d0, cor[0] - 0.1);
    wt(x, cor[1] + 0.1, d0, cor[1] + 0.1);
    wt(d0, c1 + 0.1, d0, V - 0.1, [{ at: 16.1 - c1, w: 1.8, h: 2.8 }]);
    wt(d1, c1 + 0.1, d1, V - 0.1);
    wt(d0, c1 + 0.17, d1, c1 + 0.17, [{ at: dx - d0, w: 2, h: 2.4 }]);
    F.windows(d0, V - 0.12, d1, V - 0.12, {
      y,
      h: fh,
      c: IN,
      c1: o.fc || c,
      bay: 3.25,
      w: 2.2,
      sill: 0.9,
      head: 2.35,
      bars: true,
      frame: '#5a4a38',
    });
    flat(F, box4(x, d1, c1, V - 0.05), T2 - 0.06 - 0.02, '#efece4');
    door(F, d1 - 0.11, 16.2, y, -90, D);
    for (let u = x + 2.2; u < d0 - 1; u += 3.35) {
      door(F, u, cor[0] + 0.01, y, 0, D);
      door(F, u + 0.9 < d0 - 0.6 ? u + 0.9 : u, cor[1] - 0.01, y, 180, D);
    }
    for (const q of [-1, 1]) {
      const v = c1 + 0.75;
      F.box(dx + q * 1.03, v, y + 0.02, 0.05, 2.34, 0.96, '#1f1916', { k: 4, no: 'd' });
      stop(F, dx + q * 1.03, v, y, 0.08, 2.3, 0.96);
    }
    tray(F, x + 0.1, d0 - 0.1, cor[0], cor[1], T2 - 0.08);
    for (let u = x + 4; u < d0; u += 8.6) F.tube(u, 16.2, T2 - 0.15, 0);
    F.tube(dx, 14, T2 - 0.15, 0, { r: 8 });
    F.unsure('rooms on this floor; only the corridor, this hall and the court were filmed', 7, 16.2, y + 1.6);
    F.detail(() => F.box(dx, c1 - 0.02, y + 0.0, 2.3, 0.035, 0.3, '#6f6d68'));
  }
  // ---- first floor at the corner: corridor with rooms, one of them open
  F.deck(
    [
      [U0 + 0.02, w1 + 0.02],
      [ST[0] + 0.1, w1 + 0.02],
      [ST[0] + 0.1, V - 0.02],
      [U0 + 0.02, V - 0.02],
    ],
    L1,
    { t: 0.34, c: FL, under: '#d8d2c4', edge: c },
  );
  const y = L1,
    h = T - L1 - 0.05,
    ww = (a, b, p, q, hh = [], e = {}) => F.wall(a, b, p, q, { y, h, c: IN, holes: hh, ...e }),
    x0 = U0 + 0.15,
    x1 = ST[0],
    pt = [x0, x0 + (x1 - x0) / 3, x0 + ((x1 - x0) * 2) / 3, x1];
  F.windows(U0, V - 0.12, x1, V - 0.12, {
    y,
    h: T - L1,
    c: IN,
    c1: c,
    bay: (x1 - U0) / 3,
    w: 1.6,
    sill: 1,
    head: 2.35,
    bars: true,
    frame: '#8d9294',
  });
  F.wall(U0 + 0.12, w1, U0 + 0.12, V, { y, h: T - L1, c: IN, c1: c, holes: [{ at: 16.2 - w1, w: 1.1, y0: 1, h: 1.3 }] });
  F.pane(U0 + 0.12, 15.6, U0 + 0.12, 16.8, y + 1, 1.3, { thru: true });
  F.wall(U0, w1 + 0.12, x1, w1 + 0.12, { y, h: T - L1, c: IN, c2: c });
  ww(x0, cor[0] - 0.1, x1, cor[0] - 0.1);
  const m = (pt[1] + pt[2]) / 2 + 1;
  ww(x0, cor[1] + 0.1, x1, cor[1] + 0.1, [{ at: m - x0, w: 0.95, h: 2.1 }]);
  for (const u of pt.slice(1, 3)) {
    ww(u, cor[1] + 0.1, u, V - 0.1);
  }
  for (let i = 0; i < 3; i++) {
    door(F, (pt[i] + pt[i + 1]) / 2, cor[0] + 0.01, y, 0, D);
    if (i !== 1) door(F, (pt[i] + pt[i + 1]) / 2 + 1, cor[1] - 0.01, y, 180, D);
  }
  tray(F, x0, x1 - 0.1, cor[0], cor[1], T - 0.08);
  F.tube(-47, 16.2, T - 0.15, 0);
  F.tube((pt[1] + pt[2]) / 2, 19.2, T - 0.15, 0);
  o.room(F, pt[1], pt[2], cor[1] + 0.2, V - 0.24, y);
  F.unsure('other rooms and the lift: filmed, not where they are', ST[1] - 1, 13, y + 1.6);
  // porch, steps and ramp; the canopy stands on one row of columns at the edge of the landing
  const P0 = V + 1.95,
    sw = o.sw || 5.6,
    K = o.can;
  F.slab(uc - 6.4, V, uc + 6.4, P0, L0, { t: 3, c: '#3b3b3c', k: 'stone', edge: '#2f3032' });
  F.stair(uc, P0 + 1.4, 180, sw, 1.4, 0.14, L0, { c: '#3b3b3c', k: 'stone', foot: 1 });
  const rs = o.rs || 1;
  F.rail(
    [
      [uc - rs * 6.35, V],
      [uc - rs * 6.35, P0],
      [uc - rs * 2.9, P0],
    ],
    L0,
    { style: 'pipe', c: STEEL },
  );
  F.rail(
    [
      [uc + rs * 2.9, P0],
      [uc + rs * 6.3, P0],
      [uc + rs * 6.3, V + 1.35],
    ],
    L0,
    { style: 'pipe', c: STEEL },
  );
  ramp(F, uc + rs * 13.4, V + 0.66, -90 * rs, 1.2, 7, 0.14, L0, { rail: [-1, 1] });
  F.box(uc, V + K.d / 2 - 0.2, K.y, K.w, K.t, K.d, K.c, { k: K.k || 5, cb: K.cb || '#c9cac8' });
  for (const q of [-1, 1])
    for (const x of [sw / 2 + 0.55, K.w / 2 - 0.7]) F.col(uc + q * x, V + 1.55, L0, K.y - L0, { w: 0.7, c: K.pc || '#dcdad4' });
  if (K.k !== 0)
    F.detail(() => {
      for (let i = 1; i < 4; i++) F.box(uc, V + (K.d * i) / 4 - 0.2, K.y - 0.012, K.w - 0.1, 0.012, 0.04, '#8d9091', { no: 'u' });
      for (let i = 1; i < 6; i++)
        F.box(uc - K.w / 2 + (K.w * i) / 6, V + K.d / 2 - 0.2, K.y - 0.012, 0.04, 0.012, K.d - 0.1, '#8d9091', { no: 'u' });
    });
  F.glow(uc, V + 3, K.y - 0.3, 11, 0.9);
  // side ramp to the stair hall under the concrete lip
  ramp(F, -49.6, V + 0.8, 90, 1.4, 8.4, 0.14, L0);
  F.slab(-41.2, V, -36, V + 1.5, L0, { t: 3, c: '#8d8a84', k: 'concrete' });
  F.rail(
    [
      [-41.2, V + 1.45],
      [-36.05, V + 1.45],
      [-36.05, V],
    ],
    L0,
    { style: 'pipe', c: STEEL },
  );
  F.box(-39, V + 0.95, L1 - 0.45, 8.4, 0.45, 1.9, o.lip || c, {});
  // way down into the court, soil and what stands on it
  const cy = 0.17;
  flat(
    F,
    HN.map(([u, v]) => [u + (u === a0 ? 0.05 : -0.05), v + (v === c0 ? 0.05 : -0.05)]),
    cy,
    o.soil || '#a08a6c',
    1,
    o.sk || 'concrete',
  );
  F.slab(o.ud - 1.2, c1 - 1.3, o.ud + 1.2, c1 + 0.06, L0 - 0.002, { t: 1.4, c: '#8d8a84', k: 'concrete' });
  F.stair(o.ud, c1 - 2.5, 0, 2.3, 1.2, cy, L0, { c: '#8d8a84', k: 'concrete', rail: 'both', rc: STEEL });
  ramp(F, o.ud - 8.2, c1 - 0.7, 90, 1.2, 7, cy, L0);
  // roof
  F.box(-39, 16, H, 6.4, 3.2, 9.6, c, { no: 'd' });
  F.box(0, -16, H, 8, 3.2, 8, c, { no: 'd' });
  for (let i = 0; i < 9; i++) {
    const u = -20 + i * 7.6;
    if (o.solar !== false) {
      F.box(u, 16.4, H + 1.2, 6.6, 0.06, 6.4, '#1f2c4a', { k: 5 });
      F.box(u, 16.4, H, 0.1, 1.2, 6, '#777', { k: 5, no: 'ud' });
    }
  }
  F.entrance(uc, V + 3.6, 0, 3);
  F.arrive(o.name, uc, V + K.d + 6, 0.3, 180);
  return { L0, L1, T, H, cy, HS, HN, cor };
}
const roomA =
  (o = {}) =>
  (F, u0, u1, v0, v1, y) => {
    bed(F, u0 + 0.62, v1 - 1.15, y, 180, o.sheet || '#3f5f94', o.bed);
    desk(F, u1 - 0.75, v1 - 0.45, y, 180, o.desk);
    F.chair(u1 - 0.75, v1 - 1.15, y, 0, { c: o.chair || '#2f3133' });
    steel(F, u0 + 0.62, v0 + 0.34, y, 0, o.steel);
    if (o.shelf) F.detail(() => F.box(u1 - 0.2, v0 + 2, y + 1.6, 0.24, 0.03, 1.1, '#8a6a48', { k: 4 }));
    F.fan((u0 + u1) / 2, (v0 + v1) / 2, y + 3.2);
  };
const YEL = '#e3b64c',
  ORG = '#cf5a2c',
  CR17 = '#dccaa3',
  CR18 = '#dfd2b6',
  CR19 = '#ede1ca';
// real trees, added to the campus list before the trees are drawn
function grove(F, key, L) {
  if (D.hostdTrees?.[key]) return;
  (D.hostdTrees ||= {})[key] = 1;
  const out = [...D.tree];
  for (const [u, v, h, k] of L) {
    const [x, z] = F.uv(u, v);
    out.push(round(x * 10), round(z * 10), round(h * 10) | (k << 9));
  }
  D.tree = new Int16Array(out);
}

function h17(F) {
  F.clean = true;
  const V = 21.2,
    uc = -17.5,
    q = eight(F, {
      name: 'Hostel 17',
      U0: -53.6,
      U1: 53.6,
      n0: -44.4,
      n1: 45.7,
      W: -21.7,
      V,
      w0: -11,
      w1: 10.9,
      cn: [-34, -4.5],
      cs: [5.8, 35.2],
      cv: [-11.4, 11.1],
      c: CR17,
      cc: '#e6dcc6',
      uc,
      ud: -10,
      pv: 14.2,
      g: [20, 26],
      hx: 35.2,
      md: true,
      sq: true,
      front: [
        [-53.6, -42.6, 'win'],
        [-42.6, -35.4, 'glass', { y0: 4.1, live: true }],
        [-35.4, -24.6, 'fins', { c: '#a49682', b: '#5a5147', band: '#b7a88c' }],
        [-24.6, 20, 'win'],
        [20, 26, 'glass', { y0: 4.1 }],
        [26, 53.6, 'win'],
      ],
      hf: [
        [5.8, 20],
        [26, 35.2],
      ],
      bw: { rows: [[0.6, 5.3]], w: 5 },
      hi: [
        [-8, 3.2, 1, 1.3, 'pale'],
        [-3.4, 3.2, 1, 1.3, 'pale'],
        [1.2, 3.2, 1, 1.3, 'pale'],
        [5.8, 3.2, 1, 1.3, 'pale'],
        [13.4, 3.2, 1, 1.3, 'pale'],
        [17.6, 3.2, 1, 1.3, 'pale'],
      ],
      chairs: ['#3fa9b8'],
      wall: '#ece9e0',
      floor: '#a89678',
      frame: '#d5d6d2',
      can: { w: 11, d: 8.2, y: 5.6, t: 0.6, c: '#bfc0bd' },
      room: roomA({ steel: '#4a4f52' }),
    }),
    { L0, T, cy } = q;
  // lobby as photographed: grey sofas, black low tables, plaque, counter, notice boards, vending machine
  sofa(F, -23.9, 18.6, L0, 90, 3, '#85898c');
  sofa(F, -22.4, 20, L0, 180, 2.2, '#85898c');
  low(F, -22.3, 18.3, L0, 1.2, 0.6, 90);
  sofa(F, -8, 12.6, L0, 0, 2.4, '#85898c');
  low(F, -8, 14, L0, 1.3, 0.6);
  F.box(-24.86, 13, L0 + 1.7, 0.03, 1, 1.4, '#aeb3b5', { k: 5 });
  F.detail(() => F.sign('HOSTEL 17', -24.83, 13, L0 + 2.45, 1.2, 0.16, 90, { bg: '#aeb3b5', fg: '#33393c', board: false }));
  F.box(-12.8, 17.6, L0, 2.6, 1.05, 0.7, '#8f9496', { solid: true });
  F.chair(-12.8, 16.7, L0, 0, { c: '#2f3133' });
  F.box(-5.1, 19.6, L0, 0.8, 1.9, 1, '#b3262a', { k: 5, solid: true });
  F.detail(() => {
    F.box(-5.52, 19.6, L0 + 0.5, 0.02, 1.2, 0.7, '#1a2024', { k: 5 });
    for (const v of [12.3, 17.2]) F.box(-4.63, v, L0 + 1.2, 0.04, 1.1, 1.5, '#2f7a63', { k: 18 });
    F.box(-20.6, 11.6, L0, 0.5, 1.4, 0.05, '#b4b7b8', { k: 5 });
  });
  net(F, -19, -1, cy, 6.4, 90);
  F.unsure('study room, TV room, gym and TT room: photographed, but not on which side', -1, 13.4, L0 + 1.8);
  F.unsure('the court over the mess: no picture; built like Hostel 19, and shut', 20, 0, T + 1);
  F.person(-22.6, 18.9, L0, 90, 'b', { seat: 1 });
  guard(F, -12.8, 16.5, L0, 0, 'Kisse milna hai? Register idhar hai. || Whom do you want to meet? The register is here.');
  F.person(1, 4, L0, -90, 'b', {
    hub: [1, 5.2],
    say: ['Final year mein room mil gaya, ab padhai bhi ho jaye. || Got a room for final year, now let some studying happen too.'],
  });
  F.person(1, 5.4, L0, 180, 'b', { hub: [1, 4] });
  pave(F, -70, V + 0.05, 50, 28.6, '#a8a196', 'paver', 0.24, 2);
  // gate at the north end: yellow posts, green bars, the slab with the name; rails and pots on the far side of the drive
  const yg = (u, v) => G(F, u, v),
    gu = -66,
    GRN = '#2e6b46',
    YL = '#dcae2e',
    post = (u, v, h = 2.3) => F.box(u, v, yg(u, v) - 0.5, 0.36, h + 0.5, 0.36, YL, { solid: true, no: 'd' }),
    bars = (a, b, p, r, h = 1.7) => {
      const n = max(1, round(hypot(p - a, r - b) / 3));
      for (let i = 0; i < n; i++) {
        const u0 = a + ((p - a) * i) / n,
          v0 = b + ((r - b) * i) / n,
          u1 = a + ((p - a) * (i + 1)) / n,
          v1 = b + ((r - b) * (i + 1)) / n,
          g = (yg(u0, v0) + yg(u1, v1)) / 2;
        F.box((u0 + u1) / 2, (v0 + v1) / 2, g - 0.8, 0.24, 1.1, hypot(u1 - u0, v1 - v0) + 0.03, '#cfc3a4', {
          k: 3,
          rot: atan2(u1 - u0, v1 - v0) * DEG,
          solid: true,
          no: 'd',
        });
        F.sheer([u0, v0], [u1, v1], g + 0.3, h, GRN, 'bars', { solid: true });
        F.box((u0 + u1) / 2, (v0 + v1) / 2, g + 0.3 + h, 0.06, 0.06, hypot(u1 - u0, v1 - v0), GRN, {
          k: 5,
          rot: atan2(u1 - u0, v1 - v0) * DEG,
        });
        post(u1, v1, 2.1);
      }
    };
  for (const v of [20.2, 28]) post(gu, v, 2.6);
  {
    const g = yg(gu, 24);
    F.sheer([gu - 0.1, 20.4], [gu - 3.6, 20.6], g + 0.15, 1.9, GRN, 'bars', { solid: true });
    F.sheer([gu - 0.1, 27.8], [gu - 3.6, 27.6], g + 0.15, 1.9, GRN, 'bars', { solid: true });
  }
  {
    const g = yg(gu, 17);
    F.box(gu + 1, 16.4, g + 2.7, 4.2, 0.55, 7.6, '#e8dcb8', {});
    for (const [u, v] of [
      [gu - 0.6, 13.2],
      [gu - 0.6, 19.6],
      [gu + 2.6, 13.2],
      [gu + 2.6, 19.6],
    ])
      F.col(u, v, g - 0.4, 3.1, { w: 0.4, c: YL });
    F.box(gu + 1.2, 15, g - 0.4, 2.4, 3, 2.6, '#e8dcb8', { solid: true, block: true });
    F.detail(() => F.box(gu - 0.02, 15, g + 1, 0.03, 1, 1.3, '#5f7680', { k: 5 }));
    F.sign('Hostel 17', gu - 1.12, 17, g + 2.74, 2.8, 0.46, -90, { bg: '#e8dcb8', fg: '#2a2a28', board: false });
    bars(gu, 19, gu, 13);
  }
  bars(gu, 13, gu, -24);
  bars(gu, 28.2, gu, 32);
  bars(gu, 32, 48, 32);
  guard(
    F,
    gu + 3.6,
    19.4,
    yg(gu + 3.6, 19.4),
    -60,
    'Namaskar. Cycle udhar stand pe lagaiye. || Hello. Please put the cycle on the stand over there.',
  );
  for (let u = -62; u < 46; u += 4.1) {
    const g0 = yg(u, 30.2),
      g1 = yg(u + 4.1, 30.2),
      r = '#8f3f30';
    F.detail(() => {
      for (const h of [0.32, 0.6, 0.88])
        for (const f of [1, -1])
          F.quad(
            [
              [u, g0 + h, 30.2 + f * 0.04],
              [u + 4.1, g1 + h, 30.2 + f * 0.04],
              [u + 4.1, g1 + h + 0.11, 30.2 + f * 0.04],
              [u, g0 + h + 0.11, 30.2 + f * 0.04],
            ],
            [0, 0, f],
            r,
            4,
            [
              [0, 0],
              [4.1, 0],
              [4.1, 0.11],
              [0, 0.11],
            ],
          );
      F.box(u, 30.2, g0 - 0.3, 0.13, 1.35, 0.13, r, { k: 4, no: 'd' });
    });
    stop(F, u + 2.05, 30.2, min(g0, g1) - 0.3, 4.1, 1.3, 0.16);
    if (round(u * 10) % 3) F.plant(u + 1.2, 29.5, yg(u + 1.2, 29.5), { h: 0.9, r: 0.4 });
  }
  F.unsure('fence on the east and south sides', 0, -26, 1.8);
  F.sign('छात्रावास 17\nHostel 17', -53.62, 17, 5, 4.4, 2, -90, { bg: '#d9c9a7', fg: '#2e2d2b', board: false });
}

function h18(F) {
  F.clean = true;
  const V = 21.1,
    uc = -16.5,
    a1 = -6.1,
    b0 = 4.2,
    c0 = -11.6,
    c1 = 10.4,
    q = eight(F, {
      name: 'Hostel 18',
      U0: -52.1,
      U1: 51.1,
      n0: -44.4,
      n1: 44.2,
      W: -21.1,
      V,
      w0: -12.5,
      w1: 10.6,
      cn: [-34.4, a1],
      cs: [b0, 33.9],
      cv: [c0, c1],
      c: CR18,
      cc: '#e4d9c0',
      uc,
      ud: -11,
      pv: 14,
      g: [19, 25],
      hx: 33.9,
      md: true,
      court: true,
      games: true,
      vr: [
        [c0 + 0.2, c0 + 1.55],
        [c0 + 4.6, c1 - 0.1],
      ],
      front: [
        [-52.1, -42.6, 'win'],
        [-42.6, -35.4, 'glass', { y0: 4.1, live: true, g: '#2f4a68' }],
        [-35.4, -24.6, 'fins', { c: '#a9aaa9', b: '#4d4f50', band: '#cfc8b6' }],
        [-24.6, 19, 'win', { ph: 1 }],
        [19, 25, 'glass', { y0: 4.1, g: '#2f4a68' }],
        [25, 51.1, 'win'],
      ],
      boxes: [
        [-20, 1, YEL],
        [-20, 5, ORG],
        [-9, 3, ORG],
        [-2, 0, YEL],
        [5, 5, YEL],
        [8, 2, ORG],
        [29, 4, YEL],
        [36.5, 1, ORG],
        [44, 5, ORG],
        [40, 3, YEL],
      ],
      hf: [
        [b0, 19],
        [25, 33.9],
      ],
      bw: { rows: [[0.5, 5.5]], w: 5 },
      hi: [[15.6, 8.6, 0.45, 2.5, 'open']],
      chairs: ['#c22a2a'],
      wall: '#f0efea',
      floor: '#aaa496',
      soil: '#6d7d42',
      sk: 'leaf',
      up: '#8f8b7c',
      frame: '#d5d6d2',
      can: { w: 12, d: 9.5, y: 5.4, t: 0.7, c: '#a9adaf', cb: '#c2c4c3' },
      room: roomA({ steel: '#6c7275' }),
    }),
    { L0, L1, T, cy, HS, HN } = q;
  F.box(uc, V + 9.5, 5.9, 12.4, 0.6, 0.9, '#a9adaf', { k: 5 });
  sofa(F, -23.8, 18.4, L0, 90, 2.6, '#26282a');
  sofa(F, -22.2, 19.9, L0, 180, 2, '#26282a');
  low(F, -22.4, 18.2, L0, 1.2, 0.6, 90);
  F.box(-6.22, 11.9, L0 + 1.5, 0.04, 1.2, 1.3, '#5a2f26', { k: 18 });
  F.box(-24.86, 13, L0 + 1.6, 0.03, 1, 1.5, '#b9bdbf', { k: 5 });
  F.detail(() => F.sign('HOSTEL 18', -24.83, 13, L0 + 2.35, 1.3, 0.16, 90, { bg: '#b9bdbf', fg: '#33393c', board: false }));
  F.box(-9.6, 17.8, L0, 2.4, 1.05, 0.7, '#e9e7e0', { solid: true });
  pots(
    F,
    [
      [-7.2, 19.6],
      [-7, 12],
      [-12.4, 11.8],
    ],
    L0,
  );
  // games level over the passage: a railed opening looks down into the dining hall, a window into the lobby
  {
    const y = L1 + 0.1,
      h = T - L1 - 0.2,
      um = (a1 + b0) / 2;
    F.wall(a1, c1 + 0.1, b0, c1 + 0.1, { y, h, c: '#f0efea' });
    F.windows(a1, V - 0.12, b0, V - 0.12, {
      y: L1,
      h: T - L1,
      c: '#f0efea',
      c1: CR18,
      bay: 3.4,
      w: 2.3,
      sill: 1,
      head: 2.6,
      frame: '#e6e5df',
    });
    flat(F, box4(a1, b0, c1, V - 0.05), T - 0.12, '#efeee9');
    F.rail(
      [
        [b0 - 0.12, 11.3],
        [b0 - 0.12, 19.9],
      ],
      y + 0.35,
      { style: 'pipe', h: 0.75, c: '#55585a' },
    );
    F.pane(a1, 12.8, a1, 15.2, L0 + 4.3, 1.3, { thru: true });
    F.detail(() => {
      F.box(um + 1.4, 14.2, y + 0.72, 1.5, 0.04, 2.7, '#23507f');
      F.box(um + 1.4, 14.2, y + 0.76, 1.6, 0.15, 0.02, '#e9e9e4');
      for (const [p, r] of [
        [0.6, 1.1],
        [-0.6, 1.1],
        [0.6, -1.1],
        [-0.6, -1.1],
      ])
        F.box(um + 1.4 + p, 14.2 + r, y, 0.06, 0.72, 0.06, '#2b2d2e', { k: 5 });
      F.box(um + 2, 18.6, y + 0.35, 0.75, 0.5, 1.4, '#17191a');
      F.box(um + 2, 18.6, y + 0.86, 0.6, 0.02, 1.2, '#3f8a4a');
      F.box(um, (c1 + V) / 2, T - 0.5, 0.08, 0.08, V - c1 - 0.6, '#b3261e', { k: 5 });
    });
    F.tube(um, 16, T - 0.2);
    F.unsure('stairs up to this games level: filmed, but not where they are', um, 13, y + 1.5);
  }
  // the court over the mess: badminton net, one doorway in each wall with a yellow panel beside it, orange frames higher up
  const C2 = [(b0 + 33.9) / 2, (c0 + c1) / 2];
  net(F, C2[0], C2[1], T + 0.02, 6.4, 0, '#e4e2da', YEL);
  const S_ = (i) => edge(HS[i], HS[(i + 1) % 4]);
  for (const [i, s] of [
    [0, 12],
    [2, 9],
    [3, 13],
  ])
    yard(F, S_(i), s, T + 0.02, { yel: true, fr: true });
  pl(F, S_(1), 13.75 - b0 - 1.15, 13.75 - b0 - 1.0, T, T + 2.45, 0.02, YEL);
  pl(F, S_(1), 13.75 - b0 + 1.0, 13.75 - b0 + 1.7, T, T + 5.9, 0.02, YEL);
  for (const [i, s, k, cc] of [
    [0, 6, 3, ORG],
    [1, 23, 3, ORG],
    [2, 15, 4, YEL],
    [3, 22, 3, ORG],
    [3, 6, 5, YEL],
  ])
    obox(F, S_(i), s, T + 3.3 * k + 0.55, 5.4, 2.4, cc);
  obox(F, edge(HN[3], HN[0]), 19, T + 0.55, 5.4, 2.4, YEL);
  obox(F, edge(HN[0], HN[1]), 7, T + 3.3 * 3 + 0.55, 5.4, 2.4, YEL);
  F.unsure('this court: north in OpenStreetMap, south by the films; the films are followed', 30, 8, T + 1.6);
  // steps and ramp from the passage down to the grass at the far end
  F.stair(a1 - 1.2, c0 + 2.35, 90, 1.5, 1.2, cy, L0, { c: '#8d8a84', k: 'concrete', rail: 'both', rc: STEEL });
  ramp(F, a1 - 7, c0 + 3.95, 90, 1.2, 7, cy, L0);
  F.sign('छात्रावास 18\nHostel 18', -52.12, 16.6, 4.7, 6.4, 2.4, -90, { bg: '#dcd2ba', fg: '#2e2d2b', board: false });
  guard(F, -9.6, 16.8, L0, 0, 'Entry kar dijiye, phir jaiye. || Please make an entry, then go ahead.');
  F.person(-21.8, 17.6, L0, -90, 'b', {});
  F.person(0, -3, L0, -90, 'b', { hub: [0, -1.8] });
  F.person(0, -1.6, L0, 180, 'b', {
    hub: [0, -3],
    say: ['Badminton court khaali hai kya? Racket toh hai, partner nahi. || Is the badminton court free? I have a racket, but no partner.'],
  });
  F.person(C2[0] + 3, C2[1] + 4, T + 0.02, 180, 'b', {});
  pave(F, -54, V + 0.05, 50, 30, '#a8a196', 'paver', 0.24, 2);
  // planting along the front, the drive and the rubble wall with green netting opposite
  for (const [a, b] of [
    [-35.2, -24.2],
    [4, 14],
  ]) {
    F.box((a + b) / 2, V + 1.1, -0.4, b - a, 0.75, 1.6, '#d9d6cd', { solid: true });
    F.box((a + b) / 2, V + 1.1, 0.35, b - a - 0.5, 0.55, 1.1, '#4d7a33', { k: 15, no: 'd' });
    F.detail(() => {
      for (let u = a + 1; u < b; u += 2.6) F.box(u, V + 1.2, 0.9, 0.8, 0.35, 0.7, '#6a9440', { k: 15, no: 'd' });
    });
  }
  along(
    F,
    [
      [-56, 38.5],
      [50, 38.5],
    ],
    0.9,
    0.5,
    '#7b7062',
    { k: 14, fence: 1.9, fc: '#2f8a5a', fk: 'mesh', pc: '#5b6266' },
  );
  pots(F, [
    [-30, V + 2.6],
    [-26, V + 2.6],
  ]);
}

function h19(F) {
  F.clean = true;
  const V = 21.5,
    uc = -10,
    b0 = 5.6,
    b1 = 35.7,
    c0 = -10.4,
    c1 = 11.5,
    q = eight(F, {
      name: 'Hostel 19',
      U0: -53.5,
      U1: 53.3,
      n0: -44.4,
      n1: 47.3,
      W: -21.3,
      V,
      w0: -9.7,
      w1: 11.9,
      cn: [-34.1, -4],
      cs: [b0, b1],
      cv: [c0, c1],
      c: CR19,
      cc: '#ece2cd',
      uc,
      ud: -14.5,
      pv: 15.6,
      g: [2.4, 9.4],
      hx: 47.3,
      court: true,
      fc: YEL,
      gc: YEL,
      du: 6.4,
      front: [
        [-53.5, -42.6, 'win'],
        [-42.6, -35.8, 'glass', { y0: 4.1, frame: YEL, m: 0.7, live: true, g: '#2f4d70' }],
        [-35.8, -24.8, 'fins', { y0: 0.8, c: '#7c5a3e', b: '#33291f', frame: YEL }],
        [-24.8, 2.4, 'win', { p: 3.4 }],
        [2.4, 9.4, 'glass', { y0: 4.1, frame: YEL, m: 0.7, g: '#2f4d70' }],
        [9.4, 20, 'win', { c: YEL }],
        [20, 53.3, 'win'],
      ],
      hf: [
        [
          9.4,
          20,
          {
            rows: [
              [0.9, 1.5],
              [4.1, 1.5],
            ],
            bay: 3.5,
            w: 2.3,
            wc: YEL,
            frame: '#e9e7df',
          },
        ],
        [20, 47.3, { rows: [[0.3, 2.4]], bay: 6.8, w: 5.6 }],
      ],
      bw: { rows: [[0.3, 2.4]], w: 5.2 },
      hi: [
        [-7, 1.5, 1, 1.3, 'pale'],
        [-3.2, 1.5, 1, 1.3, 'pale'],
        [0.6, 1.5, 1, 1.3, 'pale'],
        [4.4, 1.5, 1, 1.3, 'pale'],
        [8.2, 1.5, 1, 1.3, 'pale'],
      ],
      pale: '#dfe9ee',
      chairs: ['#ef9a1f', '#ef9a1f', '#e2cf2f', '#74bd3a'],
      wall: '#f0ead9',
      floor: '#aea799',
      floor2: '#969081',
      door: '#3d261b',
      frame: '#3a332c',
      frame2: '#8c6a42',
      frame3: '#5a4632',
      rc: '#e9e0cb',
      pil: '#a3a4a2',
      ceil: '#b4b2ab',
      duct: '#9fa4a5',
      soil: '#a58a66',
      up: '#c9c8c1',
      upk: 'tile',
      can: { w: 11.5, d: 9, y: 5.3, t: 1.3, c: '#ece0c4', cb: '#e2dac6', k: 0, pc: '#e8dcc2' },
      room: roomA({ steel: '#eeeeea', chair: '#e2b52c', sheet: '#c9ccce', bed: '#c9ccce' }),
    }),
    { L0, T, cy, HS } = q;
  F.sign('छात्रावास-19   HOSTEL-19', uc, V + 8.83, 5.42, 10.2, 1.05, 0, { bg: '#ece0c4', fg: '#23211f', board: false });
  F.sign('छात्रावास-19   HOSTEL-19', uc - 5.78, V + 4.3, 5.45, 8.2, 0.95, -90, { bg: '#ece0c4', fg: '#23211f', board: false });
  // second stair strip: yellow lip over a ramp and a shut door; yellow plinth; brown louvres in a yellow frame before the dining hall
  F.box(6.4, V + 0.9, 2.95, 8.6, 1.05, 1.8, YEL);
  F.slab(3, V, 8.6, V + 1.6, L0, { t: 3, c: '#8d8a84', k: 'concrete' });
  ramp(F, 15.8, V + 0.85, -90, 1.3, 7.2, 0.14, L0);
  F.rail(
    [
      [3.05, V],
      [3.05, V + 1.55],
      [8.55, V + 1.55],
    ],
    L0,
    { style: 'pipe', c: STEEL },
  );
  door(F, 5.6, V + 0.02, L0, 0, { w: 1.6, c: '#3d261b' });
  F.box(18.2, V + 0.2, -3, 3.6, 0.8 + 3, 0.4, YEL, { no: 'd' });
  {
    const f = edge([53.3, V], [-53.5, V]),
      s = (u) => 53.3 - u,
      A = s(47.3),
      B = s(20);
    for (let x = A + 0.8; x < B - 0.7; x += 0.4)
      bx(F, f, x - 0.05, x + 0.05, L0 + 0.1, T - L0 - 0.3, 0.1, 0.4, '#7c5a3e', { k: 4, no: 'wud' });
    for (const y of [L0 + 0.05, 4.1, T - 0.35]) bx(F, f, A, B, y, 0.12, 0.06, 0.12, '#4a3626', { k: 5, no: 'wns' });
    for (const [a, b, y, h] of [
      [A, A + 0.7, -3, T + 3.2],
      [B - 0.7, B, -3, T + 3.2],
      [A, B, T - 0.3, 0.5],
      [A, B, -3, 3.8],
    ])
      bx(F, f, a, b, y, h, 0, 0.5, YEL, { no: 'wd' });
  }
  slats(F, edge([20.2, V - 0.29], [47, V - 0.29]), 0, 26.8, L0 + 3, T - 0.35, 0.02, '#8a6544');
  slats(F, edge([47, c1 + 0.2], [47, c0 + 0.3]), 0, c1 - c0 - 0.1, L0 + 3, T - 0.35, 0.02, '#8a6544');
  // lobby: slatted wall, plaque, guard's table with orange chairs, black racks
  F.detail(() => {
    for (let v = 12; v < 15; v += 0.18) F.box(-24.8, v, L0, 0.08, LH19, 0.07, '#6d4a30', { k: 4, no: 'd' });
    for (let v = 17.4; v < 20.8; v += 0.18) F.box(-24.8, v, L0, 0.08, LH19, 0.07, '#6d4a30', { k: 4, no: 'd' });
  });
  F.box(-4.13, 13.3, L0 + 1.5, 0.03, 0.9, 1.2, '#b7bbbd', { k: 5 });
  F.detail(() => F.sign('HOSTEL - 19', -4.16, 13.3, L0 + 2.1, 1, 0.16, -90, { bg: '#b7bbbd', fg: '#2c3235', board: false }));
  F.box(-4.5, 18.6, L0, 0.7, 1.9, 0.7, '#1d1f21', { k: 5, solid: true });
  F.detail(() => {
    for (const v of [17.4, 19.7]) F.box(-4.2, v, L0 + 1.6, 0.12, 0.6, 0.9, '#1d1f21', { k: 5 });
  });
  F.table(-7.2, 19.2, L0, 1.5, 0.7, { c: '#8a6a48' });
  F.chair(-7.2, 20, L0, 180, { c: '#ef9a1f' });
  F.chair(-6, 19.4, L0, -90, { c: '#ef9a1f' });
  guard(
    F,
    -7.9,
    20.1,
    L0,
    180,
    'Naya hostel hai, rasta poochh lijiye. Sab poochhte hain. || It is a new hostel, do ask the way. Everybody asks.',
  );
  F.person(-1, 1, L0, -90, 'b', { hub: [-1, 2.4] });
  F.person(-1, 2.6, L0, 180, 'b', {
    hub: [-1, 1],
    say: ['Naye room ki khushboo abhi tak hai yaar. || The new-room smell is still there, man.'],
  });
  F.person(24, 2, T + 0.02, 0, 'b', {});
  // the court over the dining hall: light pavers with scattered dark ones, shut doorways with black steps
  F.detail(() => {
    const n = round((b1 - b0) / 0.6),
      m = round((c1 - c0) / 0.6),
      w = (b1 - b0) / n,
      d = (c1 - c0) / m;
    let r = 7;
    for (let i = 0; i < n; i++)
      for (let j = 0; j < m; j++) {
        r = (r * 16807) % 2147483647;
        if (r % 100 < ((i + j) % 2 ? 38 : 9)) {
          const u = b0 + i * w,
            v = c0 + j * d;
          F.quad(
            [
              [u, T + 0.026, v],
              [u + w, T + 0.026, v],
              [u + w, T + 0.026, v + d],
              [u, T + 0.026, v + d],
            ],
            [0, 1, 0],
            '#8b8a87',
            0,
            [
              [u, v],
              [u + w, v],
              [u + w, v + d],
              [u, v + d],
            ],
          );
        }
      }
  });
  for (const [i, s] of [
    [0, 8],
    [2, 13],
    [3, 11],
    [3, 23],
  ])
    yard(F, edge(HS[i], HS[(i + 1) % 4]), s, T + 0.02, { w: 1.9 });
  // forecourt: concrete, a kerbed island with trees and the flagpole, lamp posts, cycles, the yellow cabin
  for (const r of [box4(-46, 24, V + 0.02, V + 19), box4(-46, 18, V + 19, V + 31)]) flat(F, r, 0.165, '#b3aea3', 1, 'concrete');
  const kb = (a, b, p, r, i) =>
      F.box((a + p) / 2, (b + r) / 2, 0.05, 0.2, 0.32, hypot(p - a, r - b) + 0.02, i % 2 ? '#1f1f1f' : '#e2b52c', {
        rot: atan2(p - a, r - b) * DEG,
        no: 'd',
      }),
    kerb = (a, b, p, r) => {
      const n = round(hypot(p - a, r - b) / 0.8);
      for (let i = 0; i < n; i++)
        kb(a + ((p - a) * i) / n, b + ((r - b) * i) / n, a + ((p - a) * (i + 1)) / n, b + ((r - b) * (i + 1)) / n, i);
    };
  kerb(-45, V + 13, -24, V + 13);
  const I0 = [13, V + 14],
    isl = (t, k = 1) => [I0[0] + cos(t) * 10 * k, I0[1] + sin(t) * 5.2 * k * (1 - 0.18 * cos(t))],
    NI = 58;
  for (let i = 0; i < NI; i++) kb(...isl((i / NI) * 2 * PI), ...isl(((i + 1) / NI) * 2 * PI), i);
  F.deck(
    Array.from({ length: 20 }, (_, i) => isl((i / 20) * 2 * PI, 0.99)),
    0.26,
    { t: 0.06, c: '#8c7456', k: 'rock', walk: false, edge: '#8c7456' },
  );
  F.col(5.2, V + 13.8, 0.2, 0.32, { w: 2.2, round: true, c: '#eeece6' });
  F.box(5.2, V + 13.8, 0.5, 1.6, 0.02, 1.6, '#eeece6');
  F.col(5.2, V + 13.8, 0.5, 0.32, { w: 1.3, round: true, c: '#eeece6' });
  F.box(5.2, V + 13.8, 0.8, 0.95, 0.02, 0.95, '#eeece6');
  F.box(5.2, V + 13.8, 0.8, 0.08, 8.4, 0.08, '#e4e4e0', { k: 5 });
  pots(
    F,
    [
      [3.9, V + 12.6],
      [3.7, V + 15],
      [6.6, V + 15.3],
      [6.5, V + 12.4],
    ],
    0.26,
  );
  F.box(10.6, V + 9.9, 0.26, 1.1, 1.25, 0.5, '#c3261f', { k: 5, solid: true });
  F.box(12.4, V + 9.8, 0.26, 0.16, 0.9, 0.16, '#c3261f', { k: 5, solid: true });
  F.box(12.4, V + 9.8, 1.0, 0.5, 0.14, 0.16, '#c3261f', { k: 5 });
  grove(F, 'h19', [
    [9.5, V + 15.6, 8, 1],
    [14.5, V + 13.2, 9, 0],
    [19, V + 15.4, 7.5, 1],
    [17.4, V + 11.4, 6.4, 3],
    [27, V + 5, 10, 1],
    [35, V + 6.2, 11.5, 0],
    [43.5, V + 5.4, 10, 1],
    [8.2, V + 12.4, 1.2, 12],
    [20.8, V + 13.2, 1.3, 12],
  ]);
  for (const [u, v] of [
    [-30, V + 12.4],
    [-20, V + 3.4],
    [2, V + 8.4],
  ]) {
    F.box(u, v, 0, 0.14, 4.8, 0.14, '#2b3138', { k: 5, solid: true });
    F.box(u, v, 1, 0.17, 0.35, 0.17, YEL, { k: 5 });
    F.box(u, v + 0.3, 4.7, 0.25, 0.1, 0.7, '#2b3138', { k: 5 });
    F.glow(u, v + 0.4, 4.6, 8, 0.8);
  }
  cycles(F, -34, V + 2.2, -18.8, V + 2.2, 13, 0.17);
  cycles(F, 17.6, V + 3.2, 25.4, V + 3.2, 7, 0.17);
  F.box(-38, V + 16, 0, 5, 3, 4, '#e6c877', { solid: true, block: true, no: 'd' });
  F.box(-38, V + 16, 3, 5.8, 0.25, 4.8, '#efe6cf');
  door(F, -38, V + 13.99, 0.15, 180, { c: '#5b6266', k: 5, eye: false });
  F.box(-35.9, V + 13.98, 1.1, 1.1, 1, 0.04, '#5f7680', { k: 5 });
  F.unsure('which gate and road lead to the forecourt', -20, V + 17, 1.6);
  F.unsure('kitchen: filmed (stoves, hood, racks), but not where it lies; kept shut', 30, c0 + 0.6, L0 + 1.5);
}
const LH19 = 6.5;

// ==================================================================== Tansa House
function tansa(F) {
  const CO = '#cbc4b4',
    GR = '#3f8a63',
    e = edge([18.7, 6.1], [17.8, 17.6]),
    g0 = G(F, 21, 10); // end wall of the east block, outside on the left
  bx(F, e, -0.08, 6.6, g0 - 0.8, 20.6 - g0, 0, 0.16, CO, { k: 3, no: 'wd' });
  bx(F, e, 6.6, 7.35, g0 - 0.8, 20.6 - g0, 0, 0.34, '#7f4433', { k: 3, no: 'wd' });
  bx(F, e, 3.9, 6.3, g0, 1.9, 0.16, 0.17, '#b9b9b4', { k: 3, no: 'wd' });
  {
    const p = e.at(3.1, 0.24),
      k = { bg: '#17191b', fg: '#f1f0ea', board: false };
    F.box(...e.at(3.1, 0.2), g0 + 2.35, 0.06, 1.75, 3.5, '#17191b', { rot: e.rot });
    F.sign('तानसा हाउस', ...p, g0 + 3.42, 3.2, 0.58, e.face, k);
    F.sign('TANSA HOUSE', ...p, g0 + 2.8, 3.2, 0.56, e.face, k);
    F.sign('INDIAN INSTITUTE OF TECHNOLOGY', ...p, g0 + 2.44, 3.2, 0.26, e.face, k);
  }
  pl(F, e, 8, 10.6, g0, g0 + 2.5, 0.04, '#2c2822');
  for (const s of [7.75, 10.85]) bx(F, e, s - 0.2, s + 0.2, g0 - 0.5, 3.1, 0, 0.5, CO, { k: 3, no: 'wd' });
  bx(F, e, 7.55, 11.05, g0 + 2.6, 0.35, 0, 0.7, CO, { k: 3, no: 'w' });
  // kerbed island with ground cover and the flagpole
  const C = [25.4, 13.6],
    I = (t, k = 1) => [C[0] + cos(t) * 3.2 * k, C[1] + sin(t) * 4.9 * k],
    N = 26,
    y = G(F, ...C);
  for (let i = 0; i < N; i++) {
    const a = I((i / N) * 2 * PI),
      b = I(((i + 1) / N) * 2 * PI);
    F.box((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, y - 0.3, 0.24, 0.58, hypot(b[0] - a[0], b[1] - a[1]) + 0.05, '#c3bcac', {
      k: 3,
      rot: atan2(b[0] - a[0], b[1] - a[1]) * DEG,
      no: 'd',
      solid: true,
    });
  }
  F.deck(
    Array.from({ length: 16 }, (_, i) => I((i / 16) * 2 * PI, 0.97)),
    y + 0.27,
    { t: 0.1, c: '#5f8f38', k: 'leaf', walk: false },
  );
  for (const [u, v, h] of [
    [24, 10.6, 0.7],
    [26.6, 16.4, 0.9],
    [23.8, 16.6, 0.6],
    [27, 11.4, 0.5],
  ])
    F.plant(u, v, y + 0.2, { pot: false, h, r: 0.6 });
  F.col(25.2, 13, y + 0.2, 0.3, { w: 0.95, round: true, c: '#eeece6' });
  F.box(25.2, 13, y + 0.5, 0.62, 0.05, 0.62, '#eeece6');
  F.box(25.2, 13, y + 0.5, 0.07, 7, 0.07, '#e9e9e4', { k: 5 });
  // open cycle parking under the north side: shown as shaded bays with cycles in front
  const n = edge([0.1, 4.8], [18.7, 6.1]),
    B = 4.5;
  for (let i = 0; i < 3; i++) pl(F, n, 18.4 - B * (i + 1), 18.4 - B * i, g0 - 0.3, g0 + 2.55, 0.04, '#4a4336');
  for (let i = 0; i < 4; i++) bx(F, n, 18.15 - B * i, 18.6 - B * i, g0 - 0.6, 3.4, 0, 0.3, CO, { k: 3, no: 'wd' });
  bx(F, n, 4.9, 18.6, g0 + 2.5, 0.4, 0, 0.32, CO, { k: 3, no: 'w' });
  cycles(F, ...n.at(6.5, 0.95), ...n.at(16.6, 0.95), 10);
  // cage with a yellow sheet roof
  {
    const u = -3.7,
      v = 11,
      q = G(F, u, v);
    F.box(u, v, q + 2.35, 3, 0.06, 5.6, '#b99a35', { k: 17 });
    for (const a of [-1.3, 1.3])
      for (const b of [-2.6, 0, 2.6]) F.box(u + a, v + b, q - 0.2, 0.07, 2.6, 0.07, '#6f8f9a', { k: 5, solid: true });
    for (const [a, b, c, d] of [
      [-1.3, -2.6, -1.3, 2.6],
      [1.3, -2.6, 1.3, 2.6],
      [-1.3, -2.6, 1.3, -2.6],
      [-1.3, 2.6, 1.3, 2.6],
    ])
      F.sheer([u + a, v + b], [u + c, v + d], q, 2.3, '#8a9294', 'bars', { solid: true });
    cycles(F, u, v - 1.9, u, v + 1.9, 5);
    F.unsure('exact place of this cycle cage', u, v - 3.2, 1.6);
  }
  // the gate on the drive: rough grey piers with lamps, tall green leaves standing open, low walls with green fence, road sign
  F.on(40, 9, G(F, 40, 9), -100);
  const lamp = (u, v, h) => {
    for (const r of [0, 45]) F.box(u, v, h, 0.34, 0.24, 0.34, '#f5f3ea', { k: 'lamp', rot: r });
    F.box(u, v, h - 0.1, 0.12, 0.12, 0.12, '#55585a', { k: 5 });
    F.glow(u, v, h + 0.4, 8, 0.8);
  };
  for (const u of [2.75, -2.75, 5.3]) {
    F.box(u, 0, -0.6, 0.72, u > 5 ? 1.8 : 2.1, 0.72, '#8b857a', { k: 14, solid: true, no: 'd' });
    if (u > 0) lamp(u, 0, u > 5 ? 1.32 : 1.62);
  }
  for (const q of [-1, 1]) {
    F.sheer([q * 2.4, 0.2], [q * 2.3, 2.75], 0.12, 2.05, GR, 'bars', { solid: true });
    for (const v of [0.2, 1.5, 2.75]) F.box(q * 2.36, v, 0.05, 0.07, 2.2, 0.07, GR, { k: 5 });
    F.box(q * 2.35, 1.48, 2.14, 0.06, 0.06, 2.6, GR, { k: 5 });
    F.box(q * 2.35, 1.48, 1.05, 0.05, 0.06, 2.6, GR, { k: 5 });
  }
  F.off();
  const w = -100 / DEG,
    L_ = (u, v) => [40 + cos(w) * u + sin(w) * v, 9 - sin(w) * u + cos(w) * v];
  along(F, [L_(3.1, 0), L_(4.95, 0)], 0.7, 0.4, '#a39c8e', { fence: 0.75, fc: GR });
  along(F, [L_(5.7, 0), L_(12.4, 0.4)], 0.75, 0.4, '#a39c8e', { fence: 0.75, fc: GR });
  along(F, [L_(-3.1, 0), L_(-6, -1), L_(-13, -1.6)], 1, 0.5, '#8b8069', { k: 14, fence: 1.1, fc: GR });
  F.on(...L_(7.6, -1.3), G(F, ...L_(7.6, -1.3)), 80);
  for (const u of [-0.4, 0.4]) F.box(u, -0.05, -0.3, 0.07, 3.2, 0.07, '#8f9596', { k: 5, solid: true });
  F.box(0, 0, 1.05, 0.98, 1.85, 0.05, '#f2f1ec');
  F.detail(() => {
    F.box(0, 0.03, 2.2, 0.5, 0.42, 0.02, '#24479a');
    F.quad(
      [
        [-0.25, 2.2, 0.041],
        [0, 1.94, 0.041],
        [0.25, 2.2, 0.041],
        [0, 2.21, 0.041],
      ],
      [0, 0, 1],
      '#24479a',
      0,
      [
        [0, 9],
        [0.2, 9],
        [0.4, 9.2],
        [0.2, 9.2],
      ],
    );
    F.sign('TANSA\nHOUSE', 0, 0.03, 1.25, 0.86, 0.6, 0, { bg: '#f2f1ec', fg: '#c2282a', board: false });
  });
  F.off();
  F.unsure('exact place of the gate: film and Street View of 2013 differ by some metres', 38, 11.4, 1.7);
  F.unsure('rooms and stairs of Tansa House: seen on video, not where they are; shut', 20, 15.4, 1.8);
  F.arrive('Tansa House', 44, 9.6, 0.3, -100);
}
// ==================================================================== Manas, the married research scholars' building: outside only
function manas(F) {
  const P = at(
      [
        [564.3, -245.3],
        [564.1, -234.5],
        [554, -234.7],
        [554, -230.3],
        [556.1, -230.3],
        [556, -224.8],
        [552.2, -224.9],
        [552.1, -218.6],
        [561.2, -218.4],
        [561, -208.6],
        [566.1, -208.5],
        [566.1, -210.8],
        [571, -210.7],
        [570.9, -207.6],
        [576.9, -207.5],
        [577.1, -217.9],
        [588.5, -217.7],
        [588.6, -221.9],
        [584.3, -221.9],
        [584.4, -228.5],
        [589.1, -228.5],
        [589.2, -232.4],
        [581.6, -232.5],
        [581.7, -243.3],
        [577.1, -243.3],
        [577.1, -241.5],
        [570.8, -241.6],
        [570.8, -245.2],
      ],
      570,
      -226,
    ),
    R = ccw(P),
    y0 = 3.1,
    H = 34.1,
    PK = '#c9b2a2',
    OL = '#b3b588',
    WH = '#e9e5db';
  R.forEach((a, i) => {
    const b = R[(i + 1) % R.length],
      e = edge(a, b),
      L = e.L,
      m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2],
      tip = L < 7 && max(abs(m[0]), abs(m[1])) > 14.5,
      rec = L > 4 && L < 7 && !tip;
    F.facade(...a, ...b, y0, H + 1, { style: 'out', c: tip ? OL : PK, fh: 3.1, H: H - y0, seed: 0.38 + i * 0.031 });
    F.wallTop(a, b, H, 1, WH);
    if (L < 3) return;
    for (const s of [0, L - 0.34]) bx(F, e, s, s + 0.34, y0, H - y0, 0, 0.26, WH, { no: 'wud' });
    if (L > 8) pl(F, e, L * 0.5 - 0.75, L * 0.5 + 0.75, y0, H - 0.4, 0.05, '#dfe3d6', 11);
    if (rec) for (let y = y0 + 0.5; y < H - 2; y += 3.1) pl(F, e, L / 2 - 1, L / 2 + 1, y, y + 2.3, 0.04, '#262422');
    bx(F, e, 0, L, y0 - 0.3, 0.4, -0.1, 0.16, WH, { no: 'w' });
  });
  F.deck(R, y0, { t: 0.3, c: '#a9a79e', under: '#d8d1c2', walk: false });
  F.deck(R, H, { t: 0.02, c: '#aaa79c', k: 'concrete', walk: false, no: 'd' });
  vol(F, R, y0, H + 1);
  F.box(0, 0, H, 7, 3.4, 7, WH, { no: 'd' });
  // stilts; lifts and stairs in the middle stay shut
  const S = [];
  R.forEach((a, i) => {
    const b = R[(i + 1) % R.length],
      e = edge(a, b),
      k = max(1, round(e.L / 5.2));
    for (let j = 0; j < k; j++) {
      const p = e.at((e.L * j) / k + 0.4, -0.5);
      if (S.every((q) => hypot(q[0] - p[0], q[1] - p[1]) > 2.6)) S.push(p);
    }
  });
  for (const [u, v] of S) F.col(u, v, G(F, u, v) - 0.4, y0 - G(F, u, v) + 0.3, { w: 0.6, c: '#8d7f72' });
  F.box(0, 0, -0.5, 8.4, 3.5, 8, '#cbb8a6', { solid: true, block: true, no: 'd' });
  door(F, 0, 4.02, 0.05, 0, { w: 1.6, c: '#5b6266', k: 5 });
  F.box(-1.4, 17.2, 2.5, 5, 0.06, 3, '#3f6f9a', { k: 17 });
  for (const u of [-3.7, 0.9]) F.box(u, 18.5, -0.2, 0.08, 2.7, 0.08, '#5b6266', { k: 5, solid: true });
  cycles(F, -13.5, 2.4, -13.5, 6, 5);
  cycles(F, 9, 2.6, 14.6, 2.6, 7);
  F.unsure('which side is the filmed front with the blue awning', -1.4, 19, 1.7);
  F.unsure('lifts, stairs and flats: filmed at one door, no plan; shut', 0, 5.2, 1.7);
}
function annexe(F) {
  F.unsure('Staff Hostel Annexe: only its roof has a picture (satellite)', 0, 0, 1.6);
}

const yaw = (x0, z0, x1, z1) => atan2(-(z1 - z0), x1 - x0) * DEG;
export default {
  pads: [
    { b: 241, y: 51.4 },
    { b: 242, y: 50.5 },
    { b: 243, y: 50.5 },
    { b: 293, y: 50.6 },
    { ring: [109, -485, 117, -495, 123, -502, 137, -499, 147, -482, 143, -471, 122, -470, 109, -469], y: 50.5 },
    { b: 244, y: 51.7 },
    { b: 245, y: 53 },
    { b: 246, y: 53.3 },
    { b: 291, y: 53 },
    { ring: [-9, -500, -10, -487, -22, -486, -28, -494, -27, -503, -19, -508], y: 52.8 },
    { b: 98, y: 58.5 },
    { b: 247, y: 42.2, tight: true },
    { b: 327, y: 40, tight: true, shut: true },
    { b: 248, y: 42.9 },
    { b: 249, y: 44.6 },
    { ring: [-558, -334, -490, -353, -483, -330, -551, -311], y: 44.5, tight: true },
  ],
  looks: {
    327: { h: 3.2, col: '#e7dcc4', trim: '#cfc4ac', style: 9 },
    318: { h: 3.4, col: '#b9bcbb', trim: '#8d9294', style: 8 },
    270: { h: 3.2, col: '#e6dcc6', trim: '#b9a98c', style: 5, rcol: '#6a4a36' },
    271: { h: 14, col: '#ded6c4', trim: '#a9a08f', style: 0 },
    272: { h: 14, col: '#ded6c4', trim: '#a9a08f', style: 4 },
  },
  clear: [
    [-303, -293, -300, -276, -287, -275, -286, -290],
    [-284, -277, -275, -276, -272, -300, -281, -302],
    [549, -248, 592, -248, 592, -204, 549, -204],
    [20, -568, 40, -560, 40, -585, 26, -580],
    [-519, -69, -478, -58, -450, -160, -491, -173],
    [-535, -75, -519, -69, -491, -173, -507, -178],
    [-428, -331, -372, -320, -354, -421, -410, -432],
    [-573, -382, -468, -411, -458, -369, -483, -328, -552, -311, -561, -341],
    [-35, -509, -21, -522, -7, -522, 3, -515, 9, -501, 5, -486, -8, -485, -24, -485, -30, -494],
    [100, -528, 128, -528, 148, -482, 142, -471, 108, -469],
  ],
  cuts: [],
  parts: [
    { id: 'h15a', name: 'Hostel 15, Wing A', b: 243, x: 93, z: -485, y: 50.5, size: 28, build: h15a },
    { id: 'h15b', name: 'Hostel 15, Wing B', b: 241, x: 100, z: -540, y: 51.4, size: 28, build: h15b },
    { id: 'h15c', name: 'Hostel 15, Wing C', b: 242, x: 145, z: -506, y: 50.5, size: 28, build: h15c },
    { id: 'h15p', name: 'Hostel 15', b: 293, x: 112, z: -510, y: 50.6, size: 36, build: h15pod },
    { id: 'h15g', name: 'Hostel 15 gate', x: 160, z: -452.5, y: 51.4, size: 16, build: h15gate },
    { id: 'h16a', name: 'Hostel 16, Wing A', b: 245, x: 21, z: -555, y: 53, size: 28, build: h16a },
    { id: 'h16b', name: 'Hostel 16, Wing B', b: 246, x: -26, z: -531, y: 53.3, size: 40, build: h16b },
    { id: 'h16c', name: 'Hostel 16, Wing C', b: 244, x: 21, z: -503, y: 51.7, size: 28, build: h16c },
    { id: 'h16m', name: 'Hostel 16 mess', b: 291, x: 8, z: -529, y: 53, size: 28, build: h16pod },
    { id: 'h17', name: 'Hostel 17', b: 247, x: -484.9, z: -115.4, yaw: yaw(-491.4, -172.7, -519.4, -69.1), y: 42.2, size: 62, build: h17 },
    { id: 'h18', name: 'Hostel 18', b: 248, x: -383.9, z: -374.9, yaw: yaw(-395.3, -429.9, -413.6, -328.4), y: 42.9, size: 62, build: h18 },
    {
      id: 'h19',
      name: 'Hostel 19',
      b: 249,
      x: -514.95,
      z: -375.7,
      yaw: yaw(-560.8, -340.7, -457.9, -369.2),
      y: 44.6,
      size: 62,
      build: h19,
    },
    { id: 'tansa', name: 'Tansa House', b: 271, x: -318, z: -297, y: 47.9, size: 45, build: tansa },
    { id: 'manas', name: 'Manas (Married Research Scholars)', b: 98, x: 570, z: -226, y: 58.5, size: 30, build: manas },
    { id: 'annexe', name: 'Staff Hostel Annexe', b: 270, x: -58, z: 90, y: 42.5, size: 25, build: annexe },
  ],
};
