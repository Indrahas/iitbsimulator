// The school of management and what hangs together with it: the Well, the bridge, the small square, Cafe '92 with its roof, the Shack.
// All numbers are map metres (x east, z south) and heights above the sea, so they can be read off the map directly.
// Levels: LOW 54.5 forecourt, G 55.15 school floor, MID 57.8 auditorium ground, LINK 61.0 first floor, bridge, square; ROOFY 59.3 auditorium foyer, deck, cafe roof.
// Cafe, deck and the block with the yellow stair are written DROP = 1.7 m higher than they stand (YARD 57.35 is 55.65, cafe floor 57.55 is 55.85, LINK there is 59.3).
// Rounds 2 and 3: checked against pictures and video. What nobody photographed is closed and marked with F.unsure.
import { D, ground } from '../core.js';
const { sin, cos, PI, abs, hypot, max, min, round, sqrt } = Math;
const DROP = 1.7,
  YARD = 57.35,
  ROOFY = 59.3,
  LOW = 54.5,
  G = 55.15,
  HALF = 58.1,
  MID = 57.8,
  LINK = 61,
  L2 = 64.6,
  L3 = 68.2,
  ROOF = 71.8,
  TOP = 72.7;
const WH = '#efebe4',
  YL = '#ddc92e',
  YI = '#d59a1c',
  DG = '#3c4522',
  GR = '#7e9430',
  PW = '#efe6d8',
  GL = '#23272a',
  ST = '#38393a',
  BR = '#4a2a20',
  PIPE = '#5d7186',
  INK = '#26282a',
  KOTA = '#a8a488',
  STEEL = '#b9bec0';
const NONE = 'udnsew';
// ---- helpers. map(F,cx,cz,Y): from now on coordinates are map metres and sea heights
const map =
  (F, cx, cz, Y) =>
  (x = 0, z = 0, y = 0, dir = 0) =>
    F.on(x - cx, z - cz, y - Y, dir);
// a straight piece along x or z, y0 to y1, t thick
const bar = (F, x0, z0, x1, z1, y0, y1, t, c, o = {}) =>
  abs(x1 - x0) > abs(z1 - z0)
    ? F.box((x0 + x1) / 2, z0, y0, abs(x1 - x0), y1 - y0, t, c, o)
    : F.box(x0, (z0 + z1) / 2, y0, t, y1 - y0, abs(z1 - z0), c, o);
// a wall whose openings are given by their map coordinate c instead of the distance from its start
const wall = (F, x0, z0, x1, z1, y0, y1, o = {}) =>
  F.wall(x0, z0, x1, z1, {
    ...o,
    y: y0,
    h: y1 - y0,
    holes: (o.holes || []).map((h) => ({
      ...h,
      at: abs(h.c - (abs(x1 - x0) > abs(z1 - z0) ? x0 : z0)),
      y0: h.y0 !== undefined ? h.y0 - y0 : 0,
    })),
  });
const solid = (F, x, z, y0, y1, w, d) => F.box(x, z, y0, w, y1 - y0, d, WH, { no: NONE, solid: true, block: true });
// an upright drum or part of one, seen from outside
function drum(F, x, z, r, y0, y1, c, a0 = 0, a1 = 2 * PI, n = 28, k = 0) {
  for (let i = 0; i < n; i++) {
    const a = a0 + ((a1 - a0) * i) / n,
      b = a0 + ((a1 - a0) * (i + 1)) / n,
      m = (a + b) / 2;
    F.quad(
      [
        [x + cos(a) * r, y0, z + sin(a) * r],
        [x + cos(b) * r, y0, z + sin(b) * r],
        [x + cos(b) * r, y1, z + sin(b) * r],
        [x + cos(a) * r, y1, z + sin(a) * r],
      ],
      [cos(m), 0, sin(m)],
      c,
      k,
      [
        [a * r, y0],
        [b * r, y0],
        [b * r, y1],
        [a * r, y1],
      ],
    );
  }
}
// a flat disc on a wall. nx,nz: the way it faces
function disc(F, x, y, z, r, nx, nz, c, k = 0, n = 20) {
  const p = (a) => [x + nz * cos(a) * r, y + sin(a) * r, z - nx * cos(a) * r];
  for (let i = 0; i < n / 2; i++) {
    const a = -PI / 2 + (PI * i) / (n / 2),
      b = -PI / 2 + (PI * (i + 1)) / (n / 2),
      q = [p(a), p(b), p(PI - b), p(PI - a)];
    F.quad(
      q,
      [nx, 0, nz],
      c,
      k,
      q.map((e) => [e[0] + e[2], e[1]]),
    );
  }
}
// a wall with a big round hole. ax 'x': the wall runs along x at z=w; 'z': along z at x=w
function holeWall(F, ax, p0, p1, w, t, y0, y1, cp, cy, r, c) {
  const X = ax === 'x',
    P = (p, y, q) => (X ? [p, y, q] : [q, y, p]),
    N = (s) => (X ? [0, 0, s] : [s, 0, 0]),
    n = 18;
  const flat = (a, b) =>
    b - a > 0.02 && (X ? F.wall(a, w, b, w, { y: y0, h: y1 - y0, t, c }) : F.wall(w, a, w, b, { y: y0, h: y1 - y0, t, c }));
  flat(p0, cp - r);
  flat(cp + r, p1);
  for (let i = 0; i < n; i++) {
    const a = (PI * i) / n,
      b = (PI * (i + 1)) / n,
      pa = cp - r * cos(a),
      pb = cp - r * cos(b),
      ha = r * sin(a),
      hb = r * sin(b),
      m = (a + b) / 2;
    for (const s of [1, -1]) {
      const q = w + (s * t) / 2;
      for (const [u, v, e, f] of [
        [y0, y0, cy - hb, cy - ha],
        [cy + ha, cy + hb, y1, y1],
      ])
        F.quad([P(pa, u, q), P(pb, v, q), P(pb, e, q), P(pa, f, q)], N(s), c, 0, [
          [pa, u],
          [pb, v],
          [pb, e],
          [pa, f],
        ]);
    }
    for (const s of [1, -1]) {
      const nn = X ? [cos(m), -s * sin(m), 0] : [0, -s * sin(m), cos(m)];
      F.quad(
        [P(pa, cy + s * ha, w - t / 2), P(pb, cy + s * hb, w - t / 2), P(pb, cy + s * hb, w + t / 2), P(pa, cy + s * ha, w + t / 2)],
        nn,
        c,
        0,
        [
          [0, pa],
          [0, pb],
          [t, pb],
          [t, pa],
        ],
      );
    }
    const h = max(ha, hb),
      mp = (pa + pb) / 2,
      d = pb - pa;
    for (const [u, v] of [
      [y0, cy - h],
      [cy + h, y1],
    ])
      if (v - u > 0.05)
        X ? F.box(mp, w, u, d, v - u, t, c, { no: NONE, block: true }) : F.box(w, mp, u, t, v - u, d, c, { no: NONE, block: true });
  }
  X
    ? F.box(cp, w, y0, 2 * r, max(0.7, cy - r - y0), t, c, { no: NONE, solid: true })
    : F.box(w, cp, y0, t, max(0.7, cy - r - y0), 2 * r, c, { no: NONE, solid: true });
}
// a curved sheet roof, its axis along z ('z') or along x ('x')
function vault(F, ax, a0, a1, b0, b1, ye, rise, c, cu, n = 8, k = 'sheet') {
  const K = k === 'sheet' ? 17 : 0,
    P = (a, y, b) => (ax === 'z' ? [a, y, b] : [b, y, a]);
  for (let i = 0; i < n; i++) {
    const f = i / n,
      g = (i + 1) / n,
      xa = a0 + (a1 - a0) * f,
      xb = a0 + (a1 - a0) * g,
      ya = ye + rise * sin(PI * f),
      yb = ye + rise * sin(PI * g),
      l = hypot(xb - xa, yb - ya),
      nx = -(yb - ya) / l,
      ny = (xb - xa) / l;
    for (const s of [1, -1]) {
      const d = s > 0 ? 0.02 : -0.02,
        N = ax === 'z' ? [nx * s, ny * s, 0] : [0, ny * s, nx * s];
      F.quad([P(xa, ya + d, b0), P(xb, yb + d, b0), P(xb, yb + d, b1), P(xa, ya + d, b1)], N, s > 0 ? c : cu, K, [
        [xa, b0],
        [xb, b0],
        [xb, b1],
        [xa, b1],
      ]);
    }
  }
}
// a thin straight bar between any two points
function strut(F, a, b, w, c) {
  const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]],
    l = hypot(d[0], d[2]) || 1,
    s = [((-d[2] / l) * w) / 2, 0, ((d[0] / l) * w) / 2],
    v = [0, w / 2, 0];
  for (const [o, n] of [
    [s, [0, 1, 0]],
    [v, [(s[0] * 2) / w, 0, (s[2] * 2) / w]],
  ])
    for (const e of [1, -1])
      F.quad(
        [
          [a[0] - o[0], a[1] - o[1], a[2] - o[2]],
          [b[0] - o[0], b[1] - o[1], b[2] - o[2]],
          [b[0] + o[0], b[1] + o[1], b[2] + o[2]],
          [a[0] + o[0], a[1] + o[1], a[2] + o[2]],
        ],
        n.map((q) => q * e),
        c,
        5,
        [
          [0, 0],
          [1, 0],
          [1, w],
          [0, w],
        ],
      );
}
// the school's outside above the first floor: white bands, thin dark window strips, coloured piers. (nx,nz) points out
function strips(F, x0, z0, x1, z1, nx, nz, o = {}) {
  const X = abs(x1 - x0) > abs(z1 - z0),
    L = X ? abs(x1 - x0) : abs(z1 - z0),
    t = 0.25,
    off = (d) => [x0 + nx * d, z0 + nz * d, x1 + nx * d, z1 + nz * d],
    rows = o.rows || [
      [66, 67.3],
      [69.6, 70.9],
    ],
    e = [o.y0 ?? L2, ...rows.flat(), o.y1 ?? TOP];
  for (let i = 0; i < e.length; i += 2) bar(F, x0, z0, x1, z1, e[i], e[i + 1], t, o.c || WH);
  for (const [a, b] of rows) {
    bar(F, ...off(-0.15), a - 0.02, b + 0.02, 0.06, GL, { k: 'metal', no: 'ud' });
    const n = max(1, round(L / (o.bay || 2.3)));
    for (let i = 0; i <= n; i++) {
      const f = (i / n) * (L - 0.4) + 0.2,
        x = X ? Math.min(x0, x1) + f : x0,
        z = X ? z0 : Math.min(z0, z1) + f;
      F.box(x - nx * 0.03, z - nz * 0.03, a, X ? 0.4 : 0.16, b - a, X ? 0.16 : 0.4, o.pier || YI, { no: 'ud' });
    }
    F.detail(() => {
      const m = round(L / 1.15);
      for (let i = 0; i < m; i++) {
        const f = ((i + 0.5) / m) * L,
          x = X ? Math.min(x0, x1) + f : x0,
          z = X ? z0 : Math.min(z0, z1) + f;
        F.box(x - nx * 0.1, z - nz * 0.1, a, 0.05, b - a, 0.05, '#111315', { k: 5, no: 'ud' });
      }
    });
  }
}
const ac = (F, x, z, y, nx, nz) =>
  F.detail(() => {
    F.box(x + nx * 0.3, z + nz * 0.3, y, nx ? 0.34 : 0.82, 0.56, nx ? 0.82 : 0.34, '#e9e9e4');
    disc(F, x + nx * 0.485, y + 0.28, z + nz * 0.485, 0.22, nx, nz, '#5b6062', 5, 12);
  });
// a white lamp post with a cone
const post = (F, x, z, y, h = 3.1) => {
  F.box(x, z, y, 0.09, h, 0.09, '#e8e8e4', { k: 5, solid: true });
  drum(F, x, z, 0.2, y + h - 0.22, y + h + 0.02, '#fff4dc', 0, 2 * PI, 10, 9);
  F.glow(x, z, y + h - 0.2, 9, 1);
};
// a black dome lamp on a wire
const lamp = (F, x, z, y, o = {}) => {
  F.detail(() => {
    F.box(x, z, y, 0.02, o.l || 0.6, 0.02, '#222', { k: 5, no: 'ud' });
    const n = 10,
      r0 = 0.27,
      r1 = 0.07,
      y0 = y - 0.2;
    for (let i = 0; i < n; i++) {
      const a = (i / n) * 2 * PI,
        b = ((i + 1) / n) * 2 * PI,
        m = (a + b) / 2;
      F.quad(
        [
          [x + cos(a) * r0, y0, z + sin(a) * r0],
          [x + cos(b) * r0, y0, z + sin(b) * r0],
          [x + cos(b) * r1, y, z + sin(b) * r1],
          [x + cos(a) * r1, y, z + sin(a) * r1],
        ],
        [cos(m) * 0.7, 0.6, sin(m) * 0.7],
        '#1d1e20',
        5,
        [
          [0, 0],
          [0.1, 0],
          [0.1, 0.2],
          [0, 0.2],
        ],
      );
    }
    F.box(x, z, y0 - 0.01, 0.36, 0.03, 0.36, '#ffe2ae', { k: 'lamp', rot: 22 });
  });
  F.glow(x, z, y - 0.2, o.r || 4.5, o.p || 0.6);
};
// long leaves from one root; pot: a clay pot under them
function tuft(F, x, z, y, o = {}) {
  F.detail(() => {
    const h = o.h || 0.9,
      r = o.r || 0.45,
      n = o.n || 9,
      w = o.w || 0.075,
      c = o.c || '#4d7a33';
    let b = y;
    if (o.pot) {
      F.box(x, z, y, 0.42, 0.36, 0.42, o.pot === true ? '#a5563a' : o.pot, { solid: true });
      b = y + 0.34;
    }
    for (let i = 0; i < n; i++) {
      const a = i * 2.4 + x * 3 + z * 5,
        q = 0.35 + (0.65 * ((i * 5) % n)) / n,
        R = r * q,
        H = h * (1.05 - 0.4 * q),
        e = cos(a),
        f = sin(a),
        P = (d, t, k) => [x + e * d - f * k, b + t, z + f * d + e * k],
        seg = (A, B) => {
          for (const s of [1, -1])
            F.quad(
              [P(A[0], A[1], -A[2]), P(A[0], A[1], A[2]), P(B[0], B[1], B[2]), P(B[0], B[1], -B[2])],
              [-e * 0.5 * s, 0.8 * s, -f * 0.5 * s],
              i % 3 ? c : o.c2 || c,
              0,
              [
                [0, 0],
                [0.1, 0],
                [0.1, 0.3],
                [0, 0.3],
              ],
            );
        };
      if (o.two) {
        seg([0, 0, w * 0.3], [R * 0.45, H * 0.8, w * 0.6]);
        seg([R * 0.45, H * 0.8, w * 0.6], [R, H * 0.9 - q * 0.12, 0.012]);
      } else seg([0, 0, w * 0.35], [R, H, w * 0.35]);
    }
  });
}

// ================================================================================================ the school
const som = {
  id: 'som',
  name: 'Shailesh J. Mehta School of Management',
  b: 62,
  x: 283,
  z: 173,
  y: LOW,
  size: 27,
  build(F) {
    const m = map(F, 283, 173, LOW);
    m();
    const W = 266.5,
      E = 299,
      N = 155,
      S = 190.4,
      A0 = 275,
      A1 = 288,
      B0 = 173.4,
      B1 = 182.2; // outline, atrium
    // ---------------- forecourt: red pavers, planters, square concrete planters by the road
    F.slab(247, 160.5, 266.4, 189.2, 54.7, { t: 0.3, k: 'paver', c: '#a2604f', edge: '#cfc8b8' });
    F.slab(262.3, 167.8, 266.4, 182.2, 54.712, { t: 0.1, k: 'tile', c: '#8f8a83', edge: '#8f8a83' });
    const bed = (x0, z0, x1, z1, y, h = 0.6) => {
      bar(F, x0, (z0 + z1) / 2, x1, (z0 + z1) / 2, y, y + h, z1 - z0, '#e8e4da', { solid: true, ct: '#5d4634' });
      F.detail(() => {
        const a = x1 - x0,
          b = z1 - z0,
          n = max(1, round(a / 0.62)),
          q = max(1, round(b / 0.62));
        for (let i = 0; i < n; i++)
          for (let j = 0; j < q; j++)
            tuft(F, x0 + ((i + 0.5) * a) / n, z0 + ((j + 0.5) * b) / q, y + h, {
              h: 0.8 + 0.2 * ((i * 3 + j) % 3),
              r: 0.5,
              n: 10,
              w: 0.17,
              c: (i + j) % 4 ? '#8a1f3c' : '#a83a55',
              c2: '#4d2230',
            });
      });
    };
    bed(264.6, 182.6, 266.2, 185.6, 54.7);
    bed(264.6, 188, 266.2, 189.4, 54.7);
    bed(264.6, 156.4, 266.2, 160.2, 54.4, 0.75);
    {
      const r = [];
      for (let i = 0; i < 16; i++) r.push([260.6 + cos((i / 8) * PI) * 2.4, 176.6 + sin((i / 8) * PI) * 1.5]);
      const q = r.map(([a, b]) => [260.6 + (a - 260.6) * 0.86, 176.6 + (b - 176.6) * 0.8]);
      F.deck(r, 54.95, { t: 0.3, k: 'paint', c: WH, edge: WH });
      F.deck(q, 55, { t: 0.1, k: 'leaf', c: '#4c6b36', walk: false });
      F.box(260.6, 176.6, 54.7, 3.4, 0.55, 2, WH, { no: NONE, solid: true });
      F.detail(() => {
        for (let i = 0; i < 14; i++)
          tuft(F, 260.6 + cos(i * 2.4) * 1.6 * sqrt(i / 14), 176.6 + sin(i * 2.4) * 0.95 * sqrt(i / 14), 55, {
            h: 0.38,
            r: 0.42,
            n: 8,
            w: 0.16,
            c: '#4f7038',
            c2: '#6b8a4a',
          });
      });
    }
    // open to the road: square concrete planters with ferns on the pavers, cordylines in a low wall bed by the building
    for (const [x, z] of [
      [250.4, 163.4],
      [250.4, 171.6],
      [250.4, 180.2],
      [250.4, 187],
    ]) {
      bar(F, x - 1, z, x + 1, z, 54.5, 55.42, 2, '#9c8f7b', { solid: true, ct: '#4d3f30', k: 'concrete' });
      F.detail(() => {
        for (let i = 0; i < 9; i++)
          tuft(F, x - 0.6 + (i % 3) * 0.6, z - 0.6 + ((i / 3) | 0) * 0.6, 55.4, {
            h: 0.62,
            r: 0.62,
            n: 11,
            w: 0.1,
            c: i % 2 ? '#4f7a36' : '#5f8a40',
          });
      });
    }
    F.unsure('Green mesh fence on the road side: in older pictures, not in the newest video, so left out', 248, 176, 56.8);
    post(F, 263.4, 186.6, 54.7, 3.6);
    post(F, 263.4, 162.4, 54.7, 3.6);
    post(F, 249.4, 176, 54.7, 3.6);
    // guard cabin
    F.on(257.6 - 283, 191.4 - 173, 0.2, 0);
    F.wall(-1, -1, 1, -1, { h: 2.3, t: 0.1, c: '#e6dca6', holes: [{ at: 1, w: 1.2, y0: 1, h: 0.9 }] });
    F.wall(-1, 1, 1, 1, { h: 2.3, t: 0.1, c: '#e6dca6' });
    F.wall(-1, -1, -1, 1, { h: 2.3, t: 0.1, c: '#e6dca6', holes: [{ at: 1, w: 1.1, y0: 1, h: 0.9 }] });
    F.wall(1, -1, 1, 1, { h: 2.3, t: 0.1, c: '#e6dca6', holes: [{ at: 1, w: 0.8, y0: 0, h: 2 }] });
    for (const [a, b, c, d, n] of [
      [-1.3, -1.3, 1.3, -1.3, [0, 0.7, -0.7]],
      [1.3, -1.3, 1.3, 1.3, [0.7, 0.7, 0]],
      [1.3, 1.3, -1.3, 1.3, [0, 0.7, 0.7]],
      [-1.3, 1.3, -1.3, -1.3, [-0.7, 0.7, 0]],
    ])
      F.quad(
        [
          [a, 2.3, b],
          [c, 2.3, d],
          [0, 3.1, 0],
          [0, 3.1, 0],
        ],
        n,
        '#c9b45e',
        0,
        [
          [0, 0],
          [2.6, 0],
          [1.3, 1],
          [1.3, 1],
        ],
      );
    F.slab(-1.3, -1.3, 1.3, 1.3, 2.31, { t: 0.02, walk: false });
    m();
    // ---------------- ground floor
    F.slab(266.3, 167.2, 299.2, B1 + 0.1, G, { t: 0.9, k: 'tile', c: '#d6bcae', edge: ST });
    F.slab(266.3, 165.3, 272.5, 167.2, G, { t: 0.9, k: 'tile', c: '#d6bcae', edge: ST });
    F.slab(281, N - 0.1, 295.4, 167.2, G, { t: 0.9, k: 'stone', c: KOTA, edge: KOTA }); // the Well hall: grey kota
    const R = F.R;
    for (const [x, z] of [
      [284.6, 159.5],
      [291.8, 159.5],
      [288.2, 164],
    ])
      F.glow(x, z, 58.6, 14, 2.4);
    F.detail(() => {
      const q = (x, z, w, c, k) =>
        F.quad(
          [
            [x, G + 0.012, z],
            [x + w, G + 0.012, z],
            [x + w, G + 0.012, z + w],
            [x, G + 0.012, z + w],
          ],
          [0, 1, 0],
          c,
          k,
          [
            [0, 0],
            [w, 0],
            [w, w],
            [0, w],
          ],
        );
      for (let i = 0; i < 54; i++)
        for (let j = 0; j < 14; j++) {
          const x = 266.5 + i * 0.6,
            z = 173.4 + j * 0.6,
            r = R();
          if (z + 0.6 > 181.9 || x > 298.6 || (x > 288 && z < 175.4)) continue;
          if ((i + j) % 2 === 0) q(x + 0.004, z + 0.004, 0.592, i % 2 ^ (r < 0.12) ? '#eceae2' : '#a9b7be', 0);
        }
      for (let i = 0; i < 70; i++)
        q(281.1 + ((R() * 23) | 0) * 0.6, 155.4 + ((R() * 19) | 0) * 0.6, 0.59, R() < 0.45 ? '#8a877a' : '#bdb9a6', 2);
    });
    bar(F, 266.6, 182.05, 299, 182.05, G, G + 0.02, 0.3, '#a5563a'); // rust-red strip along the south wall
    // steps and ramp to the forecourt, steps out to the east
    F.stair(265.25, 174.35, 'E', 12.1, 1.05, 54.7, G, { k: 'stone', c: ST, rise: 0.15 });
    F.stair(260.7, 181.2, 'E', 1.5, 5.6, 54.7, G, { k: 'concrete', c: '#a9a49a', rise: 0.03 });
    F.rail(
      [
        [260.7, 180.45],
        [266.3, 180.45],
      ],
      54.95,
      { style: 'pipe', c: STEEL, h: 0.9 },
    );
    F.rail(
      [
        [260.7, 181.95],
        [266.3, 181.95],
      ],
      54.95,
      { style: 'pipe', c: STEEL, h: 0.9 },
    );
    F.stair(300.25, 178.85, 'W', 6.3, 1.05, 54.7, G, { k: 'stone', c: ST, rise: 0.15 });
    F.slab(300.2, 175.2, 303.4, 184.4, 54.7, { t: 0.5, k: 'paver', c: '#9b8f82' });
    // west front, ground: dark glass bay, yellow drum, green recess, open bay with black glass at the back
    // the north-west corner: five metres of glass in black steel on two sides, the grey stone hall behind it
    F.pane(W, N, W, 160.1, 54.4, 5.8);
    F.pane(W + 0.1, N, 271.9, N, 54.4, 5.8);
    F.detail(() => {
      for (let i = 0; i <= 4; i++) F.box(W, N + 0.1 + i * 1.22, 54.2, 0.09, 6, 0.09, '#101214', { k: 5 });
      for (let i = 0; i <= 4; i++) F.box(W + 0.1 + i * 1.33, N, 54.2, 0.09, 6, 0.09, '#101214', { k: 5 });
      for (const y of [54.4, 55.1, 56.1, 57.55, 58.95, 59.35, 60.1]) {
        const h = y > 58 && y < 59 ? 0.16 : 0.08;
        bar(F, W, N, W, 160, y, y + h, 0.09, '#101214', { k: 5 });
        bar(F, W, N, 271.9, N, y, y + h, 0.09, '#101214', { k: 5 });
      }
    });
    F.box(271.95, N + 0.05, 53.6, 0.3, 6.9, 0.3, '#101214', { k: 5, solid: true });
    drum(F, 268.62, 162.1, 2.1, 53.6, ROOF, YL);
    solid(F, 268.7, 162.1, 53.6, ROOF, 3.4, 3.4);
    solid(F, 267, 162.1, 53.6, ROOF, 0.8, 2);
    wall(F, 268.62, 164, 268.62, 165.4, 53.6, 60.65, { c: DG, holes: [{ c: 164.72, w: 1.12, y0: G, h: 2.45 }] });
    wall(F, 268.5, 165.3, 274.1, 165.3, 53.6, 60.65, { c1: DG, c2: PW });
    F.stair(267.62, 164.74, 'E', 1.15, 0.92, 54.7, G, { k: 'stone', c: ST, rise: 0.15 });
    // hall behind the glass corner: grey stone, black rails, some steps down on the left [seen]
    F.deck(
      [
        [W + 0.25, 155.12],
        [274, 155.12],
        [274, 165.35],
        [268.55, 165.35],
        [268.55, 164],
        [W + 0.25, 164],
      ],
      G,
      {
        t: 0.9,
        k: 'stone',
        c: KOTA,
        edge: KOTA,
        holes: [
          [
            [266.95, 156.9],
            [270.4, 156.9],
            [270.4, 159.8],
            [266.95, 159.8],
          ],
        ],
      },
    );
    F.slab(266.9, 156.85, 270.45, 159.85, 54.7, { t: 0.4, k: 'stone', c: KOTA });
    F.stair(269.5, 158.35, 'E', 2.88, 0.9, 54.7, G, { k: 'stone', c: '#8f8b80', rise: 0.15 });
    F.rail(
      [
        [266.9, 156.85],
        [270.4, 156.85],
      ],
      G,
      { style: 'pipe', c: INK, h: 1, pipes: [0.5] },
    );
    F.rail(
      [
        [270.45, 159.8],
        [270.45, 159.2],
      ],
      G,
      { style: 'pipe', c: INK, h: 1, pipes: [0.5] },
    );
    F.unsure('These steps go down from the hall; how far and to what was not seen', 268, 158.4, 56.8);
    wall(F, W + 0.2, 159.95, 268.7, 159.95, 54.2, 60.65, { c: PW, t: 0.2 });
    wall(F, 272.15, 155.1, 272.15, 165.3, 53.6, 60.65, { c1: '#efe9dc', c2: '#efe9dc', t: 0.2 });
    F.box(271.98, 157.4, G, 0.16, 5.5, 0.26, '#101214', { k: 5 });
    F.detail(() => {
      for (const y of [0.45, 0.95]) bar(F, 271.95, 158.6, 271.95, 163.2, G + y, G + y + 0.05, 0.05, INK, { k: 5 });
      for (const y of [0.45, 0.95]) for (const z of [158.6, 163.2]) F.box(271.98, z, G + y - 0.05, 0.15, 0.15, 0.15, '#15181a');
    });
    F.tube(270.9, 162, 60.6, 'S', { p: 0.8 });
    F.detail(() => {
      F.box(267.55, 164.05, 54.75, 1, 2.1, 0.1, '#14171a', { k: 5, rot: -32 });
      F.sign('SJMSOM', 268.5, 164.75, 56.6, 1, 0.28, 'W', { bg: '#f3f1ea', fg: '#222' });
    });
    bar(F, 272.9, 165.3, 272.9, 172.7, G, 60.65, 0.1, '#121416', { k: 'metal', solid: true, block: true });
    F.pane(272.5, 165.4, 272.5, 172.6, G, 5.4);
    F.detail(() => {
      for (let i = 0; i <= 5; i++) F.box(272.5, 165.4 + i * 1.44, G, 0.08, 5.5, 0.08, '#0f1112', { k: 5 });
      for (const y of [57.4, 59.4]) bar(F, 272.5, 165.4, 272.5, 172.6, y, y + 0.07, 0.08, '#0f1112', { k: 5 });
    });
    F.sign('कार्यकारी शिक्षा परिसर\nEXECUTIVE EDUCATION COMPLEX', 272.42, 169, 57.55, 4.6, 0.95, 'W', {
      bg: '#15181a',
      fg: '#f1efe8',
      board: false,
    });
    F.pane(266.9, 165.5, 266.9, 170.1, G, 2.2);
    F.detail(() => {
      for (const z of [165.5, 167, 168.6, 170.1]) F.box(266.9, z, G, 0.06, 2.25, 0.06, STEEL, { k: 5 });
    });
    // yellow column and the wall with the round hole
    F.box(266.75, 172.9, 53.6, 0.66, 6.7, 0.66, YL, { solid: true, block: true });
    holeWall(F, 'x', 267.05, A0, 172.9, 0.6, G - 0.6, 60.65, 269.95, 58.35, 2.2, YI);
    // the passage: south wall with lamps, window strip, two glass doors, portholes
    wall(F, W, B1 + 0.1, E, B1 + 0.1, 53.6, LINK, { c1: PW, c2: WH, t: 0.25 });
    F.detail(() => {
      for (const x of [268.5, 271.5, 274.4, 279, 283.4, 290, 294]) F.box(x, 182.08, 58.55, 0.26, 0.26, 0.24, '#141414');
      for (const x of [277.4, 279.8, 282.2]) {
        F.box(x, 182.09, 57.3, 2, 1.3, 0.04, GL, { k: 5 });
        F.box(x + 1.2, 182.08, 57.3, 0.4, 1.3, 0.07, YI);
      }
      for (const x of [284.9, 286.4]) {
        F.box(x, 182.08, G, 1.36, 2.5, 0.05, '#1c2124', { k: 5 });
        F.box(x, 182.04, G + 1.05, 0.05, 0.3, 0.05, STEEL, { k: 5 });
      }
    });
    for (const y of [59.3, 63, 66.6, 70.2]) disc(F, 287.4, y, y < 61 ? 182.165 : 182.065, 0.36, 0, -1, '#15181a', 5);
    // north side of the atrium: a white wall two metres high with the notice board, a raised open floor behind it, and beside it the main stair,
    // which goes up north through the green portal [school tour film 14 s, film of 2016 at 88, 430, 675 s, photo of the passage]
    const RS = (HALF - G) / 17,
      x0 = 278.1,
      x1 = 280.85,
      RF = 57.1,
      DK = '#7d776b';
    wall(F, A0, 173.2, 278.1, 173.2, 53.6, 57.2, { c1: PW, c2: WH, t: 0.25 });
    bar(F, A0, 173.2, 277.9, 173.2, 57.2, 57.26, 0.36, '#b5672e', { k: 'wood' });
    wall(F, 281, 173.2, A1, 173.2, 53.6, 60.65, { c1: PW, c2: WH, t: 0.25 });
    F.detail(() => F.box(276.4, 173.38, G + 1, 1.3, 1.05, 0.06, '#111')); // the black notice board; its text was never readable
    F.slab(273, 165.4, 277.9, 173.1, RF, { t: 0.3, k: 'stone', c: KOTA, edge: PW });
    F.rail(
      [
        [A0, 173],
        [277.85, 173],
      ],
      57.2,
      { style: 'pipe', c: INK, h: 1 },
    );
    wall(F, 274.1, 165.3, 278, 165.3, RF - 0.4, 60.65, { c: '#77716a', t: 0.2 });
    F.box(276.5, 169.4, RF, 0.5, 60.65 - RF, 0.5, WH, { solid: true, block: true, no: 'ud' });
    for (const z of [167.4, 169.4, 171.4]) bar(F, 273, z, 277.9, z, 60.2, 60.66, 0.24, '#e4ded6', { no: 'u' });
    bar(F, 275.2, 165.4, 275.2, 173.1, 60.21, 60.66, 0.24, '#e4ded6', { no: 'u' });
    F.tube(274.6, 170.4, 60.6, 'S', { p: 0.8 });
    F.unsure('Raised floor: seen from below only; its depth and the way onto it are not known', 276, 172.4, RF + 1.6);
    // the green portal: side with the round opening, jamb down to the floor, header with the name; plain white walls on both sides of the flight
    wall(F, 278, 162.9, 278, 170.4, G - 0.4, 60.65, { c: PW, t: 0.2 });
    wall(F, 278, 170.4, 278, 173.2, G - 0.4, RF, { c: PW, t: 0.2 });
    holeWall(F, 'z', 170.4, 173.3, 278, 0.2, RF, 60.3, 171.6, 58.1, 0.96, GR);
    bar(F, 277.89, 173.36, 278.11, 173.36, G, 60.3, 0.28, GR, { solid: true });
    bar(F, 277.89, 173.4, 281.12, 173.4, 59.35, 60.3, 0.32, GR, { cb: GR, block: true });
    F.slab(277.9, 170.3, 281, 173.3, 60.3, { t: 0.12, k: 'paint', c: GR, under: '#d9d3c6', edge: GR, walk: false });
    F.sign('औद्योगिक अनुसंधान एवं परामर्श केंद्र\nINDUSTRIAL RESEARCH & CONSULTANCY CENTRE', 279.5, 173.57, 59.56, 3, 0.58, 'S', {
      bg: GR,
      fg: '#20260f',
      board: false,
    });
    wall(F, 281, 167.1, 281, 173.1, 53.6, 60.65, { c: PW, t: 0.3 });
    // seventeen dark risers: the lowest four stand out before the wall and wrap round both corners
    for (let k = 1; k < 5; k++) {
      const e = (4 - k) * 0.3;
      F.slab(k < 4 ? 277.95 - e : x0, 173.1, 281.12 + e, 173.5 + e, G + k * RS, { t: RS + 0.01, k: 'stone', c: DK, edge: '#625d53' });
    }
    F.stair((x0 + x1) / 2, 173.2, 'N', x1 - x0, 3.9, G + 4 * RS, HALF, { k: 'stone', c: DK, rise: RS, foot: 0.7 });
    // half way up, then on to the first floor
    F.slab(x0 - 0.05, 168, x1 + 0.1, 169.32, HALF, { t: 0.25, k: 'stone', c: '#8d887c' });
    F.stair((x0 + x1) / 2, 168.05, 'N', x1 - x0, 5.1, HALF, LINK, { k: 'stone', c: DK, rise: (LINK - HALF) / 17, solid: false });
    F.unsure('Upper half of this stair, from the landing on, is not on film: built plain', 279.5, 167.6, HALF + 1.7);
    // coffered ceiling of the porch
    for (let i = 0; i <= 5; i++) bar(F, W + 0.35 + i * 1.62, 165.5, W + 0.35 + i * 1.62, B1, 60.2, 60.66, 0.2, '#e4ded6', { no: 'u' });
    for (let j = 0; j <= 10; j++) {
      const z = 165.9 + j * 1.6;
      if (abs(z - 172.9) > 0.4) bar(F, W + 0.2, z, A0, z, 60.21, 60.66, 0.2, '#e4ded6', { no: 'u' });
    }
    bar(F, A0, B0 - 0.2, A0, B1, 59.9, 61.02, 0.3, WH);
    for (const [x, z] of [
      [269.2, 175.3],
      [269.2, 180],
      [273, 177.6],
      [269.4, 169.2],
    ]) {
      F.detail(() => F.box(x, z, 60.45, 0.3, 0.1, 0.3, '#fff4dc', { k: 'lamp' }));
      F.glow(x, z, 59.8, 7, 0.7);
    }
    // way out east under the galleries; the short link north to the glazed door of the Well hall
    wall(F, A1, 175.3, E, 175.3, G - 0.5, 57.9, { c1: PW, c2: PW, t: 0.2, holes: [{ c: 293.9, w: 2.1, y0: G, h: 2.5 }] });
    wall(F, A1, 173.2, A1, 175.3, G - 0.5, 57.9, { c: PW, t: 0.2 });
    wall(F, 292.75, 167.25, 292.75, 175.3, G - 0.5, 57.9, { c: PW, t: 0.16 });
    wall(F, 295.05, 167.25, 295.05, 175.3, G - 0.5, 57.9, { c: PW, t: 0.16 });
    F.slab(292.8, 167.1, 295, 174.2, G + 0.3, { t: 0.4, k: 'tile', c: '#d6bcae', edge: KOTA });
    F.slab(292.8, 174.2, 295, 174.6, G + 0.15, { t: 0.3, k: 'tile', c: '#d6bcae', edge: KOTA });
    F.tube(293.9, 170.5, 57.8, 'S', { p: 0.8 });
    F.unsure('Way between the hall door and the school passage: course guessed, only the door was seen', 293.9, 171, 57.1);
    F.detail(() => {
      for (const x of [290.5, 293.5]) F.box(x, 175.42, G + 1.1, 2, 1.1, 0.04, GL, { k: 5 });
    });
    for (const x of [291, 296]) F.tube(x, 178.8, 57.84, 'E');
    F.box(281.8, 178.9, G, 0.62, 1.12, 0.46, '#8b5b36', { k: 'wood', solid: true }); // the lectern that always stands about
    // ---------------- the Well hall
    wall(F, 281, N - 0.2, 281, 167.1, 53.6, 60.65, { c: '#e7e0d2', t: 0.3 });
    wall(F, 295.4, N - 0.2, 295.4, 167.1, 53.6, 60.65, { c: '#e7e0d2', t: 0.3 });
    // back wall: yellow band between two fins, high windows, two low steps, a glazed door in the south-east corner [three videos, one photo]
    wall(F, 281, 167.15, E, 167.15, 53.6, 60.65, {
      c1: '#f3ecdc',
      c2: '#efe9dc',
      t: 0.25,
      holes: [{ c: 293.9, w: 2.1, y0: G + 0.3, h: 2.5 }],
    });
    F.slab(281.1, 165.95, 295.3, 167.05, G + 0.3, { t: 0.4, k: 'stone', c: '#97948a', edge: '#8d897d' });
    F.slab(281.1, 165.5, 295.3, 165.95, G + 0.15, { t: 0.3, k: 'stone', c: '#97948a', edge: '#8d897d' });
    F.box(288.2, 167, G + 0.3, 1.05, 5.2, 0.06, YI, { no: 'd' });
    for (const s of [-1, 1]) F.box(288.2 + s * 0.68, 166.92, G + 0.3, 0.3, 5.2, 0.26, '#f0eadf', { no: 'd' });
    F.detail(() => {
      for (const [a, b, c] of [
        [281.6, 287.2, GL],
        [289.2, 295, '#7a4326'],
      ]) {
        F.box((a + b) / 2, 166.99, 59.25, b - a, 0.85, 0.05, c, { k: 5 });
        for (let i = 0; i <= 6; i++) F.box(a + ((b - a) * i) / 6, 166.96, 59.25, 0.07, 0.85, 0.05, '#3a2a22', { k: 5 });
        for (const y of [59.22, 59.64, 60.06]) F.box((a + b) / 2, 166.95, y, b - a, 0.06, 0.05, '#3a2a22', { k: 5 });
      }
    });
    for (const x of [282.6, 283.9, 285.2]) ac(F, x, 167.05, 58.45, 0, -1);
    F.detail(() => {
      for (const x of [292.88, 293.55, 294.25, 294.92]) F.box(x, 167.1, G + 0.3, 0.07, 2.5, 0.1, '#15181a', { k: 5 });
      for (const y of [2.05, 2.45]) F.box(293.9, 167.1, G + 0.3 + y, 2.1, 0.06, 0.1, '#15181a', { k: 5 });
    });
    F.pane(292.9, 167.12, 293.55, 167.12, G + 0.3, 2.05);
    // east side: louvred window near the corner, black wall lamps on the pilasters. South-west corner: a dark opening, shut here
    F.detail(() => {
      F.box(295.22, 164.6, 56.7, 0.06, 1.3, 1.7, '#23282a');
      for (let j = 0; j < 7; j++) F.box(295.17, 164.6, 56.75 + j * 0.18, 0.05, 0.03, 1.7, '#6a5a4c', { k: 5 });
    });
    for (const z of [158.9, 162.9]) for (const x of [281.3, 295.1]) F.box(x, z, G, 0.3, 5.5, 0.45, '#efe9dc', { solid: true, no: 'd' });
    F.detail(() => {
      for (const z of [158.9, 162.9]) F.box(294.88, z, 58.1, 0.22, 0.3, 0.24, '#15181a');
    });
    F.box(281.2, 164.4, G, 0.08, 2.5, 1.9, '#1b1e20', { k: 'metal' });
    F.unsure('Dark opening in this corner: seen, but not where it leads. Shut', 281.6, 164.4, 57.1);
    // piers and beam on the open north side
    for (const x of [281.1, 288.2, 295.3]) {
      const w = x === 288.2 ? 0.24 : 0.2;
      F.box(x, N + 0.1, 54.2, 0.7, 5.7, 0.36, YI, { solid: true, block: true, no: 'd' });
      for (const s of [-1, 1]) F.box(x + s * 0.46, N + 0.05, 54.2, w, 5.7, 0.7, '#efeadf', { no: 'd', solid: true });
    }
    bar(F, 281, N, 295.4, N, 59.85, LINK, 0.5, WH, { block: true });
    for (const z of [158.9, 162.9]) bar(F, 281.1, z, 295.3, z, 60.1, 60.66, 0.35, '#ebe4d6', { no: 'u' });
    for (const x of [284.6, 291.8]) for (const z of [157, 161, 165]) F.tube(x, z, 60.62, 'E');
    // ---------------- closed parts of the ground floor, seen from outside
    wall(F, 271.95, N, 281, N, 53.4, LINK, { c: WH, t: 0.25 });
    wall(F, 295.4, N, E, N, 53.4, LINK, { c: WH, t: 0.25 });
    wall(F, W, S, E, S, 53.4, LINK, { c: WH, t: 0.25 });
    wall(F, E, N, E, 167.2, 53.4, LINK, { c: WH, t: 0.25 });
    wall(F, E, 167.2, E, 175.4, 53.4, LINK, { c: WH, t: 0.25, holes: [{ c: 170.2, w: 4.6, y0: 58.9, h: 1.72 }] });
    wall(F, E, 182.2, E, S, 53.4, LINK, { c: WH, t: 0.25 });
    wall(F, E, 175.4, E, 182.2, 57.86, LINK, { c: WH, t: 0.25, holes: [{ c: 178.8, w: 5.8, y0: 59, h: 1.3 }] });
    F.pane(E, 167.9, E, 172.5, 58.9, 1.72, { thru: true });
    F.pane(E, 175.9, E, 181.7, 59, 1.3, { thru: true });
    F.detail(() => {
      for (let z = 168; z < 172.6; z += 1.12) F.box(E, z, 58.9, 0.06, 1.72, 0.06, '#222', { k: 5 });
      for (let z = 175.9; z < 181.8; z += 1.16) F.box(E, z, 59, 0.06, 1.3, 0.06, '#222', { k: 5 });
    });
    const low = (x0, z0, x1, z1, nx, nz) =>
      strips(F, x0 + nx * 0.03, z0 + nz * 0.03, x1 + nx * 0.03, z1 + nz * 0.03, nx, nz, {
        rows: [[57.6, 58.8]],
        y0: 57.4,
        y1: 59,
        pier: WH,
      });
    low(W + 1, S, E - 1, S, 0, 1);
    low(E, N + 1, E, 166, 1, 0);
    low(E, 183.4, E, S - 0.6, 1, 0);
    low(272.2, N, 280, N, 0, -1);
    // blank west wall in the south with groups of four louvred windows and a small side door
    wall(F, W, B1, W, S, 53.6, TOP, { c: WH, t: 0.25, holes: [{ c: 186.9, w: 1.4, h: 3.3 }] });
    wall(F, 267.6, 186, 267.6, 187.8, 54, 57.2, { c: '#5a4636', k: 'wood', t: 0.1 });
    wall(F, W, 186.15, 267.6, 186.15, 54, 57.2, { c: WH, t: 0.1 });
    wall(F, W, 187.65, 267.6, 187.65, 54, 57.2, { c: WH, t: 0.1 });
    F.slab(W - 0.2, 186.1, 267.7, 187.7, 54.72, { t: 0.4, k: 'stone', c: '#8c877c' });
    F.slab(W, 186.1, 267.7, 187.7, 57.2, { t: 0.1, walk: false });
    F.detail(() => {
      for (const y of [58.4, 62.4, 66.4])
        for (let i = 0; i < 4; i++) {
          F.box(W - 0.13, 184.6 + i * 0.86, y, 0.05, 0.95, 0.56, '#1c1f21');
          for (let j = 0; j < 5; j++) F.box(W - 0.17, 184.6 + i * 0.86, y + 0.1 + j * 0.18, 0.05, 0.03, 0.54, '#4a4f52', { k: 5 });
        }
      for (const z of [182.7, 183.1]) F.box(W - 0.18, z, 54.5, 0.1, 17.6, 0.1, '#d8d5cc');
    });
    // ---------------- first floor, open over the upper half of the main stair
    F.deck(
      [
        [W, N],
        [E, N],
        [E, S],
        [W, S],
      ],
      LINK,
      {
        t: 0.35,
        k: 'tile',
        c: '#bfb29a',
        edge: WH,
        under: '#e4ded5',
        holes: [
          [
            [A0, B0],
            [A1, B0],
            [A1, B1],
            [A0, B1],
          ],
          [
            [278.05, 162.98],
            [280.9, 162.98],
            [280.9, 169.2],
            [278.05, 169.2],
          ],
        ],
      },
    );
    // gallery over the way out east, seen from the passage only
    F.deck(
      [
        [A1, 173.15],
        [E - 0.05, 173.15],
        [E - 0.05, B1],
        [A1, B1],
      ],
      HALF,
      { t: 0.25, k: 'tile', c: '#bfb29a', edge: WH, under: '#e9e4da', walk: false },
    );
    bar(F, A1, 173.2, A1, B1, 57.4, 58.25, 0.16, WH);
    F.rail(
      [
        [A1, 173.2],
        [A1, B1 - 0.1],
      ],
      58.2,
      { style: 'pipe', c: INK, h: 1 },
    );
    bar(F, 292.2, 173.2, 292.2, B1, HALF, 60.65, 0.12, PW);
    // ---------------- first floor: the end of the bridge and the landing, everything else is shut
    wall(F, 277.25, 155.1, 277.25, 162.8, LINK, L2 - 0.1, { c: PW, t: 0.2 });
    wall(F, 277.15, 162.88, 278.1, 162.88, LINK, L2 - 0.1, { c: PW, t: 0.2 });
    wall(F, 278, 162.8, 278, 169.3, LINK - 0.4, L2 - 0.1, { c: PW, t: 0.2 });
    wall(F, 280.95, 155.1, 280.95, 169.3, LINK - 0.4, L2 - 0.1, { c: PW, t: 0.2 });
    wall(F, 277.9, 169.3, 281.05, 169.3, LINK - 0.4, L2 - 0.1, { c: PW, t: 0.2 });
    F.detail(() => {
      F.box(277.38, 160, LINK, 0.06, 2.2, 1.7, '#5a4030', { k: 'wood' });
      F.box(277.42, 160, LINK, 0.05, 2.2, 0.04, '#2a1c14');
      F.box(280.83, 160, LINK, 0.06, 2.2, 1, '#5a4030', { k: 'wood' });
    });
    F.tube(279.1, 158, 64.2, 'S', { p: 0.95 });
    F.tube(279.4, 163.6, 64.2, 'S', { p: 0.95 });
    F.tube(279.4, 167.8, 64.2, 'S', { p: 0.95 });
    F.unsure('Library, classrooms, offices are up here; no picture tells where, so doors stay shut', 278.2, 160, LINK + 1.6);
    // outside at this height: white bands and window strips like the floors above, the drum showing in the gap
    const st = (x0, z0, x1, z1, nx, nz, p, o = {}) =>
      strips(F, x0, z0, x1, z1, nx, nz, { rows: [[62.4, 63.7]], y0: 60.2, y1: L2, pier: p, ...o });
    st(W, N, W, 160, -1, 0, YI);
    st(W, 164.2, W, B1, -1, 0, YI);
    wall(F, W, 160, W, 164.2, 60.2, 62.4, { c: WH, t: 0.25 });
    wall(F, W, 160, W, 164.2, 63.7, L2, { c: WH, t: 0.25 });
    F.box(266.52, 162.1, 64.9, 0.1, 0.4, 0.4, '#17191b');
    F.box(266.5, 162.1, 62.8, 0.1, 0.4, 0.4, '#17191b');
    st(W, N, 276.9, N, 0, -1, WH);
    st(280.7, N, E, N, 0, -1, WH);
    wall(F, 276.9, N, 280.7, N, 63.6, L2, { c: WH, t: 0.25 });
    st(E, N, E, S, 1, 0, WH);
    st(W, S, E, S, 0, 1, WH);
    wall(F, W, B1, W, S, 60.2, L2, { c: WH, t: 0.2 });
    st(A0, B0, A1, B0, 0, 1, YI, { rows: [[62, 63.5]], y0: 60.6 });
    st(A0, B1, A1, B1, 0, -1, YI, { rows: [[62, 63.5]], y0: 60.6 });
    for (const x of [A0, A1]) {
      bar(F, x, B0, x, B1, 60.1, 61.15, 0.16, WH);
      F.rail(
        [
          [x, B0 + 0.1],
          [x, B1 - 0.1],
        ],
        61.1,
        { style: 'pipe', c: INK, h: 1 },
      );
    }
    wall(F, 272.4, B0, 272.4, B1, LINK, L2, { c: PW });
    wall(F, 291.3, B0, 291.3, B1, LINK, L2, { c: PW });
    F.deck(
      [
        [W, N],
        [E, N],
        [E, S],
        [W, S],
      ],
      L2,
      {
        t: 0.36,
        walk: false,
        edge: WH,
        under: '#ece8de',
        c: '#c9c2b2',
        holes: [
          [
            [A0, B0],
            [A1, B0],
            [A1, B1],
            [A0, B1],
          ],
        ],
      },
    );
    // ---------------- lettering, people, arrival
    F.sign('शैलेश जे मेहता प्रबंधन विद्यालय\nShailesh J. Mehta School of Management', 266.34, 177, 60.98, 8.7, 1.32, 'W', {
      bg: '#dedad2',
      fg: BR,
      board: false,
    });
    F.detail(() => {
      disc(F, 266.35, 61.62, 171.6, 0.5, -1, 0, BR, 5, 24);
      disc(F, 266.33, 61.62, 171.6, 0.41, -1, 0, WH, 0, 24);
      disc(F, 266.31, 61.62, 171.6, 0.27, -1, 0, BR, 5, 18);
    });
    F.person(270.2, 178.8, G, 60, 'g', {
      hub: [270.7, 179],
      say: [
        'Seedha jao toh atrium, peeche Well hai. Hawa yahan free hai. || Straight on is the atrium, and the Well is behind it. The breeze is free here.',
      ],
    });
    F.person(271.2, 179.3, G, 240, 'b', {
      hub: [270.7, 179],
      say: [
        '@place Placement season hai. Tie ek hi hai, woh bhi udhaar ki. || It is placement season. I have one tie, and that is borrowed.',
      ],
    });
    F.person(284.4, 158.6, G, 20, 'b', {
      hub: [284.7, 159.2],
      say: [
        'Avenues ka flash mob yahin hota hai. Main sirf taali {bajata|bajati} hoon. || The Avenues flash mob happens here. I only clap.',
      ],
    });
    F.person(285.2, 159.9, G, 210, 'g', { hub: [284.7, 159.2] });
    F.entrance(266.3, 177.6, 'W', 7);
    F.arrive('Shailesh J. Mehta School of Management', 252.6, 176.5, 54.7, 'E');
    F.arrive('SOM Library', 279.1, 157, LINK, 'S');
  },
};

// ================================================================================================ the school's upper floors, roof light, roof: seen, not entered
const upper = {
  id: 'som-up',
  name: 'SOM upper floors',
  b: -1,
  x: 283,
  z: 173,
  y: LOW,
  size: 27,
  build(F) {
    const m = map(F, 283, 173, LOW),
      W = 266.5,
      E = 299,
      N = 155,
      S = 190.4,
      A0 = 275,
      A1 = 288,
      B0 = 173.4,
      B1 = 182.2;
    m();
    // ---------------- above: floors you only see
    const up = { skip: [0, 1, 2, 3], c: WH, roof: '#a9a49a' };
    F.mass(
      [
        [W, N],
        [E, N],
        [E, B0],
        [W, B0],
      ],
      L2,
      ROOF,
      up,
    );
    F.mass(
      [
        [W, B1],
        [E, B1],
        [E, S],
        [W, S],
      ],
      L2,
      ROOF,
      up,
    );
    F.mass(
      [
        [W, B0],
        [A0, B0],
        [A0, B1],
        [W, B1],
      ],
      L2,
      ROOF,
      up,
    );
    F.mass(
      [
        [291.3, B0],
        [E, B0],
        [E, B1],
        [291.3, B1],
      ],
      L2,
      ROOF,
      up,
    );
    strips(F, W, N, W, 160, -1, 0, { pier: YL });
    strips(F, W, 164.2, W, B1, -1, 0, { pier: YL });
    for (const [a, b] of [
      [L2, 66],
      [67.3, 69.6],
      [70.9, TOP],
    ])
      bar(F, W, 160, W, 164.2, a, b, 0.25, WH);
    strips(F, W, N, E, N, 0, -1, { pier: WH });
    strips(F, E, N, E, S, 1, 0, { pier: WH });
    strips(F, W, S, E, S, 0, 1, { pier: WH });
    for (const z of [160.05, 164.15]) for (const y of [62.4, 66, 69.6]) F.box(267.4, z, y, 1.7, 1.3, 0.12, YI, { no: 'ud' });
    for (const z of [168.9, 172.6, 175.4, 177.9]) ac(F, W - 0.1, z, 62.42, -1, 0);
    for (const z of [170.4, 174.2, 179.4]) ac(F, W - 0.1, z, 66.02, -1, 0);
    F.detail(() => {
      for (const y of [63.72, 67.32])
        for (let i = 0; i < 9; i++) {
          const a = 164.6 + i * 1.94,
            d = 0.62 + 0.12 * (i % 3),
            q = y - 0.22 - 0.1 * ((i * 7) % 4),
            c = ['#b5a68c', '#8d7a62', '#c9bda6'][i % 3];
          for (const s of [1, -1])
            F.quad(
              [
                [266.36, y + 0.02, a],
                [266.36, y + 0.02, a + 1.9],
                [266.36 - d, q, a + 1.9 - (i % 2) * 0.2],
                [266.36 - d, q, a],
              ],
              [-0.3 * s, 0.9 * s, 0],
              c,
              10,
              [
                [0, 0],
                [1.9, 0],
                [1.9, 0.7],
                [0, 0.7],
              ],
            );
          strut(F, [266.36, y - 0.75, a], [266.36 - d, q, a], 0.03, '#e9e9e4');
        }
    });
    strips(F, A0, B0, A1, B0, 0, 1, {});
    strips(F, A0, B1, A1, B1, 0, -1, {});
    strips(F, A0, B0, A0, B1, 1, 0, {});
    F.slab(A1, B0, 291.4, B1, L3, { t: 0.3, walk: false, edge: WH, under: '#ece8de' });
    F.slab(A1, B0, 291.4, B1, ROOF, { t: 0.3, walk: false, edge: WH, under: '#ece8de' });
    for (const [y, g] of [
      [L2, 1],
      [L3, 0],
    ]) {
      bar(F, A1, B0, A1, B1, y - 0.9, y + 0.15, 0.16, WH);
      F.rail(
        [
          [A1, B0],
          [A1, B1],
        ],
        y + 0.1,
        { style: 'pipe', c: INK, h: 1 },
      );
      bar(F, 291.35, B0, 291.35, B1, y, y + 3.3, 0.1, g ? GL : PW, { k: g ? 'metal' : 0 });
      if (g) for (let i = 0; i < 6; i++) F.box(291.28, B0 + 0.5 + i * 1.6, y, 0.12, 3.3, 0.3, YI);
      else
        F.detail(() => {
          for (const z of [175, 177.4, 179.8]) F.box(291.27, z, y + 0.9, 0.06, 1.3, 1.5, GL, { k: 5 });
        });
    }
    // roof light: twelve glass pyramids on a white grid, seen from below as sky
    {
      const cx = (i) => 276.62 + i * 3.25,
        cz = (j) => 174.86 + j * 2.94,
        h = 0.95,
        holes = [];
      for (let i = 0; i < 4; i++)
        for (let j = 0; j < 3; j++)
          holes.push([
            [cx(i) - h, cz(j) - h],
            [cx(i) + h, cz(j) - h],
            [cx(i) + h, cz(j) + h],
            [cx(i) - h, cz(j) + h],
          ]);
      F.deck(
        [
          [A0, B0],
          [A1, B0],
          [A1, B1],
          [A0, B1],
        ],
        ROOF + 0.3,
        { t: 0.5, walk: false, holes, k: 'paint', c: WH, edge: WH, under: WH },
      );
      F.detail(() => {
        for (let i = 0; i < 4; i++)
          for (let j = 0; j < 3; j++) {
            const x = cx(i),
              z = cz(j),
              y = ROOF + 0.32,
              a = [x, y + 0.75, z];
            for (const [p, q] of [
              [1, 1],
              [1, -1],
              [-1, 1],
              [-1, -1],
              [1, 0],
              [-1, 0],
              [0, 1],
              [0, -1],
            ])
              strut(F, [x + p * h, y, z + q * h], a, 0.07, '#3b4043');
            for (const s of [-1, 1]) {
              bar(F, x - h, z + s * h, x + h, z + s * h, y, y + 0.07, 0.07, '#3b4043', { k: 5 });
              bar(F, x + s * h, z - h, x + s * h, z + h, y, y + 0.07, 0.07, '#3b4043', { k: 5 });
            }
          }
      });
      for (let i = 0; i < 13; i++)
        for (const [z, s] of [
          [B0, 1],
          [B1, -1],
        ])
          F.box(A0 + 0.5 + i, z + s * 0.15, 71, 0.9, 0.7, 0.06, i % 2 ? YI : DG);
      for (let j = 0; j < 8; j++)
        for (const [x, s] of [
          [A0, 1],
          [A1, -1],
        ])
          F.box(x + s * 0.15, B0 + 0.6 + j * 1.06, 71, 0.06, 0.7, 0.96, j % 2 ? DG : YI);
    }
    F.slab(289.4, 156.4, 297.8, 181, TOP + 0.35, { t: 0.1, k: 'sheet', c: '#8f9699', edge: '#8f9699', walk: false });
    F.slab(272, 183.4, 297.8, 189.2, TOP + 0.5, { t: 0.1, k: 'sheet', c: '#8f9699', edge: '#8f9699', walk: false });
    for (const [x, z] of [
      [290, 157],
      [297, 157],
      [290, 169],
      [297, 169],
      [290, 180],
      [297, 180],
      [273, 184],
      [285, 184],
      [297, 184],
      [273, 188.6],
      [285, 188.6],
      [297, 188.6],
    ])
      F.box(x, z, ROOF, 0.12, 1.35, 0.12, '#7d868a', { k: 5, no: 'ud' });
    F.box(271, 158, ROOF, 4, 2.8, 4, YL);
    for (const z of [164, 167, 170]) F.box(269, z, ROOF, 1.5, 1.7, 1.5, '#22262a');
    // ---------------- the block at the north-east corner, right beside the step roofs, and its open yellow stair [video of the east road, satellite]
  },
};
const block = {
  id: 'som-ne',
  name: 'SOM',
  b: -1,
  x: 303,
  z: 148,
  y: YARD - DROP,
  size: 14,
  build(F) {
    const m = map(F, 303, 148, YARD);
    m();
    const X0 = 299.4,
      X1 = 306.6,
      Z0 = 142,
      Z1 = 155.1,
      P = YL,
      R4 = ROOF;
    F.mass(
      [
        [X0, Z0],
        [X1, Z0],
        [X1, Z1],
        [X0, Z1],
      ],
      53.4,
      R4,
      { style: 'plain', c: WH, roof: '#a9a49a', parapet: 0.9 },
    );
    const rw = [
        [58.6, 59.9],
        [62.2, 63.5],
        [65.8, 67.1],
        [69.4, 70.7],
      ],
      so = (a, b, c, d, nx, nz, p, o = {}) =>
        strips(F, a + nx * 0.13, b + nz * 0.13, c + nx * 0.13, d + nz * 0.13, nx, nz, {
          rows: rw,
          y0: 56.6,
          y1: TOP,
          pier: p,
          bay: 2,
          ...o,
        });
    so(X1, 149.4, X1, 152.5, 1, 0, P);
    bar(F, X1 + 0.12, 152.5, X1 + 0.12, Z1, 56.6, TOP, 0.26, WH);
    F.detail(() => {
      for (const [a] of rw) for (const z of [150.2, 151.7]) F.box(X1 + 0.27, z, a - 1.1, 0.05, 1.05, 1.3, P);
    }); // yellow panels under each pair of windows
    // blank part with the glass door, shut, a blue board over it, a small hooded window above
    F.box(X1 + 0.27, 153.9, YARD, 0.06, 2.25, 1.3, '#2a3236', { k: 5 });
    F.detail(() => {
      for (const z of [153.27, 153.9, 154.53]) F.box(X1 + 0.31, z, YARD, 0.05, 2.25, 0.06, '#c9ced0', { k: 5 });
      F.box(X1 + 0.3, 153.9, YARD + 2.5, 0.06, 0.36, 1.7, '#1f55a5');
      F.box(X1 + 0.27, 153.9, 62.3, 0.06, 0.9, 0.8, GL, { k: 5 });
      F.box(X1 + 0.45, 153.9, 63.25, 0.5, 0.08, 1.1, WH);
      F.box(X1 + 0.28, 153.9, 64, 0.05, 0.4, 0.7, '#1f55a5');
    });
    F.unsure('Glass door with a blue board: seen, the lettering not readable, the inside unknown', 307.2, 153.9, YARD + 1.5);
    so(X0 + 0.4, Z0, X1 - 0.4, Z0, 0, -1, WH);
    for (const y of [62, 65.6, 69.2]) for (const z of [153.2]) ac(F, X1 + 0.28, z, y - 1.05, 1, 0);
    for (const z of [144.5, 147, 149.5, 152]) F.box(X0 - 0.15, z, 60.6, 0.3, 11.6, 0.35, '#e8d9d4', { no: 'd' });
    const SL = '#cfc3ab',
      za = 143.9,
      zb = 147.5,
      o = { k: 'concrete', c: SL, solid: false, rail: 'both', rc: '#8f979b', rise: 0.165 },
      fl = (y0, y1) => {
        const h = (y0 + y1) / 2;
        F.stair(308.92, za, 'S', 1.4, zb - za + 0.03, y0, h, o);
        F.slab(306.7, zb, 309.65, 149.05, h, { t: 0.22, k: 'concrete', c: SL, edge: '#e4dcc8', under: '#d9d0bb' });
        F.stair(307.38, zb, 'N', 1.26, zb - za + 0.03, h, y1, o);
        F.slab(306.7, 142.2, 309.65, za, y1, { t: 0.22, k: 'concrete', c: SL, edge: '#e4dcc8', under: '#d9d0bb' });
        F.rail(
          [
            [309.6, zb + 0.02],
            [309.6, 149],
            [306.75, 149],
          ],
          h,
          { style: 'pipe', c: '#8f979b', h: 1 },
        );
        F.rail(
          [
            [306.75, 142.25],
            [309.6, 142.25],
            [309.6, za - 0.02],
          ],
          y1,
          { style: 'pipe', c: '#8f979b', h: 1 },
        );
        F.box(306.77, 143, y1, 0.08, 2.15, 1.05, '#6b5a48', { k: 'wood' });
        F.unsure('Stair landing: the door into the school is shut, nothing behind it was seen', 307.5, 143, y1 + 1.5);
      };
    {
      const h = (YARD + LINK) / 2;
      F.box(308.18, 148.3, YARD - 0.5, 2.9, h - YARD + 0.29, 1.5, WH, { solid: true, block: true });
      F.box(307.4, 145.75, YARD - 0.5, 1.36, h - YARD + 0.25, 3.6, WH, { solid: true, block: true });
      F.box(309.56, 146.6, YARD - 0.3, 0.12, 1.45, 1.9, WH, { solid: true, block: true });
      F.box(308.92, 146.9, YARD - 0.3, 1.3, 1.35, 1.3, WH, { solid: true, block: true });
    }
    fl(YARD, LINK);
    fl(LINK, L2);
    fl(L2, L3);
    F.rail(
      [
        [308.25, za + 0.04],
        [309.6, za + 0.04],
      ],
      L3,
      { style: 'pipe', c: '#8f979b', h: 1 },
    );
    bar(F, 308.12, za - 0.05, 308.12, zb + 0.02, 56, ROOF + 0.4, 0.18, P, { solid: true, block: true }); // the yellow wall between the outer and the inner flights
    F.unsure('Is this landing joined to the cafe roof? They are level, but no picture shows a link', 308.1, 142.5, LINK + 2.4);
  },
};

// ================================================================================================ the Well, bridge, small square
const well = {
  id: 'well',
  name: 'SOM Well',
  b: -1,
  x: 283,
  z: 138,
  y: LOW,
  size: 24,
  build(F) {
    const m = map(F, 283, 138, LOW);
    m();
    const X0 = 281,
      X1 = 296.45,
      T = 147.8,
      B = 155.05,
      n = 16,
      run = (B - T) / n,
      rise = (MID - G) / n,
      buff = '#a48c6d';
    // ---------------- sixteen broad stone steps from the hall up to the auditorium ground
    F.stair((X0 + X1) / 2, B, 'N', X1 - X0, run * 8, G, G + rise * 8, { k: 'stone', c: buff, rise: rise, foot: 1.4 });
    F.stair((X0 + X1) / 2, B - run * 8, 'N', X1 - X0, run * 8 + 0.03, G + rise * 8, MID, { k: 'stone', c: buff, rise: rise, foot: 2.8 });
    F.detail(() => {
      for (let i = 0; i < n; i++)
        F.box((X0 + X1) / 2, B - i * run - 0.03, G + (i + 1) * rise - 0.025, X1 - X0 - 0.1, 0.03, 0.09, i < 8 ? '#d9d2c3' : '#8a745a');
    });
    // terrace on top, the open way under the bridge beside the steps
    wall(F, 280.9, 139.5, 299.3, 139.5, 54, MID - 0.05, { c: '#8d8272', k: 'rock', t: 0.2 });
    wall(F, 280.9, 136.8, 297.1, 136.8, 54, MID - 0.05, { c: '#8d8272', k: 'rock', t: 0.2 });
    F.slab(277, 139.4, 299.45, T, MID, { t: 0.45, k: 'stone', c: '#9a948a', edge: '#b9b0a0' });
    F.slab(277, T, 280.85, 154.85, MID, { t: 0.45, k: 'stone', c: '#9a948a', edge: '#cfc9bd' });
    F.slab(277, 133.7, 280.8, 139.4, MID, { t: 0.45, k: 'stone', c: '#9a948a', edge: '#b9b0a0' });
    // paved walk from the top of the Well, its way up to the auditorium's deck, and the way down along the cafe [courses: map of footways]
    F.slab(280.8, 134.1, 299.9, 136.9, MID, { t: 0.6, k: 'paver', c: '#8f8a80', edge: '#b9b0a0' });
    F.slab(296, 123.4, 299.25, 134.1, MID, { t: 0.6, k: 'paver', c: '#8f8a80', edge: '#b9b0a0' });
    F.slab(299.25, 128, 302.4, 129.7, MID, { t: 0.6, k: 'paver', c: '#8f8a80', edge: '#b9b0a0' });
    bar(F, 302.36, 128, 302.36, 129.7, 54, MID - 0.05, 0.1, '#8d8272', { k: 'rock', solid: true, block: true });
    F.slab(289.4, 119.6, 296, 134.1, 57.5, { t: 2.6, k: 'concrete', c: '#8a7a60', edge: '#8d8272' });
    F.slab(296, 119.6, 299.25, 123.4, 57.5, { t: 0.6, k: 'concrete', c: '#8a7a60', edge: '#8d8272' });
    F.stair(296.62, 125, 'E', 1.8, 2.7, MID, ROOFY, { k: 'stone', c: '#9a948a', rise: 0.167, foot: 1, rail: 'both', rc: PIPE });
    F.unsure('The map draws a paved way up here; how it climbs to the deck was not seen', 297.4, 125, MID + 1.7);
    F.stair(301.2, 139.8, 'N', 2.3, 10.15, YARD - DROP, MID, { k: 'paver', c: '#8f8a80', rise: 0.154, foot: 1.2 });
    F.unsure('Way down beside the cafe: its line is from the map, its broad steps are a guess', 301.2, 134, 58.2);
    wall(F, 299.97, 129.7, 299.97, 137, 54, MID + 0.35, { c: '#e4dfd2', t: 0.2 });
    wall(F, 297.1, 136.95, 300, 136.95, 54, MID + 0.35, { c: '#e4dfd2', t: 0.2 });
    wall(F, 277.1, 139.4, 277.1, 154.8, 53, MID - 0.05, { c: '#8d8272', k: 'rock', t: 0.3 });
    wall(F, 280.92, T - 0.1, 280.92, 154.85, 53, MID + 0.12, { c: '#e9e4d8', t: 0.2 });
    wall(F, 277, 154.75, 281, 154.75, 53, MID - 0.05, { c: '#e9e4d8', t: 0.2 });
    wall(F, 296.75, T, 296.75, 154.85, 53, 58.3, { c: '#8d8272', k: 'rock', t: 0.6 });
    wall(F, 297, T - 0.1, 299.4, T - 0.1, 53, MID - 0.05, { c: '#8d8272', k: 'rock', t: 0.3 });
    wall(F, 299.4, 139.4, 299.4, 142.1, 55, MID - 0.05, { c: '#8d8272', k: 'rock', t: 0.3 });
    const pr = (P, y, o) => F.rail(P, y, { style: 'pipe', c: PIPE, pipes: [0.3, 0.6], ...o });
    pr(
      [
        [280.92, T + 0.1],
        [280.92, 154.7],
        [277.1, 154.7],
        [277.1, 140.2],
      ],
      MID + 0.1,
      { h: 0.95 },
    );
    pr(
      [
        [297, T - 0.1],
        [299.3, T - 0.1],
      ],
      MID,
      {},
    );
    pr(
      [
        [299.4, 139.5],
        [299.4, 142],
      ],
      MID,
      {},
    );

    F.bench(285.1, 142.9, MID, 2.4, 'S', { c: '#b7aea0' });
    F.bench(291.6, 142.9, MID, 2.4, 'S', { c: '#b7aea0' });
    // lamp posts with white cones, the round sign of the auditorium in a red grid
    for (const [x, z] of [
      [282.6, 146.9],
      [293.6, 146.9],
    ])
      post(F, x, z, MID);
    F.box(298.35, 144, MID, 1.5, 0.1, 0.1, '#b3261e');
    for (let i = 0; i <= 6; i++) F.box(297.6 + i * 0.25, 144, MID, 0.05, 1.7, 0.05, '#b3261e', { k: 5 });
    for (let j = 1; j <= 6; j++) F.box(298.35, 144, MID + j * 0.28, 1.6, 0.05, 0.05, '#b3261e', { k: 5 });
    disc(F, 298.35, 58.9, 144.06, 0.55, 0, 1, '#f4f4f0', 0, 24);
    disc(F, 298.35, 58.9, 144.08, 0.5, 0, 1, '#1e3a8a', 0, 24);
    F.sign('पी. सी. सक्सेना\nप्रेक्षागृह\nP. C. Saxena\nAuditorium', 298.35, 144.09, 58.6, 0.66, 0.56, 'S', {
      bg: '#1e3a8a',
      fg: '#fff',
      board: false,
    });
    solid(F, 298.35, 144, MID, 59.4, 1.6, 0.15);
    // two curved sheet roofs over the steps
    for (const [a, b] of [
      [281.2, 288.1],
      [288.5, 296.8],
    ]) {
      vault(F, 'z', a, b, 140, 154.8, 63.1, 1.35, '#9aa0a3', '#c9ccca');
      for (const z of [140.3, 144, 147.7, 151.4])
        F.detail(() => {
          for (let i = 0; i < 8; i++) {
            const f = i / 8,
              g = (i + 1) / 8;
            strut(F, [a + (b - a) * f, 63.05 + 1.35 * sin(PI * f), z], [a + (b - a) * g, 63.05 + 1.35 * sin(PI * g), z], 0.08, '#6f777b');
          }
          bar(F, a, z, b, z, 63.02, 63.1, 0.07, '#6f777b', { k: 5 });
        });
    }
    for (const x of [281.2, 288.3, 296.75]) {
      for (const z of x === 288.3 ? [140.6, 147.6] : [140.6, 147.6, 151.4])
        F.box(x, z, MID - 0.6, 0.16, 5.9, 0.16, '#7d868a', { k: 5, solid: true });
      bar(F, x, 140, x, 154.8, 62.95, 63.13, 0.16, '#7d868a', { k: 5 });
    }
    // ---------------- the bridge: white side beams, cream tube railing, curved blue roof
    F.slab(277, 133.7, 280.6, 155.02, LINK, { t: 0.3, k: 'tile', c: '#a39b8b', edge: WH, under: '#d8d4ca' });
    for (const x of [277.05, 280.55]) {
      bar(F, x, 133.7, x, 154.86, 59.8, 61.08, 0.24, WH, { block: true });
      for (const z of [139.9, 145.7, 151.4]) F.box(x, z, 54, 0.42, 5.85, 0.42, '#e6e1d6', { solid: true, block: true, no: 'd' });
      F.rail(
        [
          [x, 133.8],
          [x, 154.9],
        ],
        61.05,
        { style: 'pipe', c: '#ece5cf', pipes: [0.2, 0.42, 0.64, 0.84], h: 1.02, post: 1.5 },
      );
      for (let z = 134.4; z < 155; z += 2.9) F.box(x, z, 61, 0.08, 2.45, 0.08, '#ece5cf', { k: 5, no: 'd' });
      bar(F, x, 134.1, x, 154.8, 63.35, 63.45, 0.09, '#ece5cf', { k: 5 });
    }
    vault(F, 'z', 276.75, 280.85, 134, 154.8, 63.42, 0.95, '#4f93b5', '#8fc7e0', 8);
    F.detail(() => {
      for (let z = 134.4; z < 155; z += 2.9)
        for (let i = 0; i < 8; i++) {
          const f = i / 8,
            g = (i + 1) / 8;
          strut(F, [276.75 + 4.1 * f, 63.36 + 0.95 * sin(PI * f), z], [276.75 + 4.1 * g, 63.36 + 0.95 * sin(PI * g), z], 0.07, '#ece5cf');
        }
    });
    for (const z of [136, 142, 149]) F.tube(278.8, z, 63.95, 'S', { r: 7 });
    F.detail(() => {
      for (let i = 0; i < 9; i++)
        F.box(280.75, 134.5 + i * 0.55, 60.1 + (i % 3) * 0.3, 0.22, 1.5 - (i % 4) * 0.2, 0.6, '#4f7a36', { k: 'leaf' });
    }); // creeper on the north end
    // ---------------- the small square at the north end, placed again from the air: open below, terrace above, link to the Main Building
    F.slab(265.4, 123.3, 280.9, 133.85, MID + 0.01, { t: 0.5, k: 'stone', c: '#8b8f8b', edge: '#b9b0a0' });
    F.deck(
      [
        [267.9, 123.5],
        [280.8, 123.5],
        [280.8, 133.8],
        [267.9, 133.8],
      ],
      LINK,
      { t: 0.35, k: 'tile', c: '#ad9b7c', edge: WH, under: '#e3ded3' },
    );
    for (const [a, b, c, d] of [
      [267.9, 133.75, 277, 133.75],
      [280.75, 123.5, 280.75, 133.8],
      [271.2, 123.55, 280.8, 123.55],
      [267.95, 123.5, 267.95, 133.8],
    ])
      bar(F, a, b, c, d, 60.2, 61.05, 0.24, WH);
    for (const x of [268.4, 275.6, 280.3])
      for (const z of [124.1, 133.2]) F.box(x, z, 56.6, 0.42, 4.05, 0.42, '#e6e1d6', { solid: true, block: true, no: 'd' });
    for (const z of [124.1, 133.2]) bar(F, 268, z, 280.7, z, 60.3, 60.66, 0.3, '#e6e1d6', { no: 'u' });
    const tr = (P) => F.rail(P, 61.02, { style: 'pipe', c: '#ece5cf', pipes: [0.2, 0.42, 0.64, 0.84], post: 1.5 });
    tr([
      [271.1, 123.6],
      [280.7, 123.6],
      [280.7, 133.7],
    ]);
    tr([
      [277, 133.7],
      [268, 133.7],
      [268, 123.5],
    ]);
    F.tube(272, 128.5, 60.6, 'E');
    F.tube(277.6, 128.5, 60.6, 'E');
    F.unsure('Seen from the air only: what stands on this square, and if steps lead down from it', 274.5, 128.5, LINK + 1.5);
    F.slab(261.5, 120.8, 262.1, 123.2, LINK - 0.015, { t: 0.25, k: 'tile', c: '#ad9b7c', edge: WH }); // tongue under the annex door, whose wall stands a little askew
    F.slab(262, 120.5, 271, 123.55, LINK, { t: 0.3, k: 'tile', c: '#ad9b7c', edge: WH, under: '#d8d4ca' });
    for (const [a, b, c, d] of [
      [262, 120.55, 271, 120.55],
      [262, 123.5, 267.9, 123.5],
      [270.95, 120.5, 270.95, 123.5],
    ]) {
      bar(F, a, b, c, d, 60.3, 61.06, 0.2, WH, { block: true });
      tr([
        [a, b],
        [c, d],
      ]);
    }
    for (const x of [264.7, 270.7])
      for (const z of [120.75, 123.2]) F.box(x, z, 55, 0.36, 5.4, 0.36, '#e6e1d6', { solid: true, block: true, no: 'd' });
    // low blue-grey roof east of the square, on dark steel posts [roof: satellite 2026; posts and creepers: photo from the Well]
    {
      const X0 = 281.5,
        X1 = 288.8,
        Z0 = 126.3,
        Z1 = 139.4,
        px = [282, 288.4],
        pz = [126.8, 133, 138.9];
      F.slab(X0, Z0, X1, Z1, 60.42, { t: 0.12, k: 'sheet', c: '#8495a6', edge: '#dcdcd6', under: '#5b6468', walk: false });
      for (const x of px) for (const z of pz) F.box(x, z, 56.8, 0.16, 3.55, 0.16, '#33393c', { k: 5, solid: true });
      for (const x of px) bar(F, x, Z0 + 0.2, x, Z1 - 0.2, 60.14, 60.3, 0.14, '#33393c', { k: 5 });
      for (const z of pz) bar(F, X0 + 0.2, z, X1 - 0.2, z, 60.12, 60.28, 0.14, '#33393c', { k: 5 });
      F.detail(() => {
        for (let i = 0; i < 9; i++)
          F.box(282.2 + (i % 5) * 1.5, 139.1, 57.6 + ((i * 7) % 5) * 0.45, 1.1, 1 + (i % 3) * 0.4, 0.35, i % 2 ? '#4f7a36' : '#5f8a40', {
            k: 'leaf',
          });
      });
      F.slab(280.9, 126.2, 289, 134.1, MID, { t: 0.6, k: 'paver', c: '#8f8a80', edge: '#b9b0a0' });
    }
    F.unsure('This newer roof is only known from the air: what it is for and what stands under it', 285.4, 130, MID + 1.6);
    for (const x of [284.7, 292.1]) for (const z of [143, 149.5]) F.tube(x, z, 63.02, 'E', { r: 9, p: 1 });
    // ---------------- people on the steps and on the bridge
    const sit = (x, i, who, o = {}) =>
      F.person(x, B - (i - 1) * run + 0.08, G + (i - 2) * rise, o.dir || 'S', who, { seat: rise * 2, ...o });
    sit(285.2, 6, 'g', {
      hub: [285.6, 152.9],
      say: ['Sab isko Well bolte hain. Paani aaj tak nahi dikha. || Everybody calls it the Well. Nobody has seen water in it yet.'],
    });
    sit(286, 6, 'b', { hub: [285.6, 152.9] });
    sit(292.2, 9, 'b', {
      say: [
        'Main yahan padhne {aata|aati} hoon. Abhi tak sirf pedh padhe hain. || I come here to study. So far I have only studied the trees.',
      ],
    });
    sit(290.6, 4, 'g', {
      say: [
        'Batch photo inhi steps pe hoti hai. Sab aa jaate hain, bas aankhein band. || The batch photo is taken on these steps. Everybody gets in, only with closed eyes.',
      ],
    });
    F.person(278.6, 140.5, LINK, 200, 'b', {
      hub: [278.9, 139.9],
      say: [
        'SOM se Main Building, upar hi upar. Baarish mein joote bach jaate hain. || From SOM to the Main Building, all on the upper floor. Keeps my shoes dry in the rain.',
      ],
    });
    F.person(279.2, 139.3, LINK, 20, 'g', { hub: [278.9, 139.9] });
    F.arrive('Bench: SOM Well', 285.4, 144.6, MID, 'S');
  },
};

// ================================================================================================ Cafe '92
// a floor of triangles in three colours
const tri3 = (F, x0, z0, x1, z1, y, s, c) =>
  F.detail(() => {
    const n = Math.floor((x1 - x0) / s + 0.01),
      m = Math.floor((z1 - z0) / s + 0.01);
    for (let i = 0; i < n; i++)
      for (let j = 0; j < m; j++) {
        const x = x0 + i * s,
          z = z0 + j * s,
          a = c[(i + j) % 3],
          b = c[(i + 2 * j + 1) % 3],
          f = (i + j) % 2;
        if (f) {
          F.quad(
            [
              [x, y, z],
              [x + s, y, z],
              [x + s, y, z + s],
              [x + s, y, z + s],
            ],
            [0, 1, 0],
            a,
            0,
            [
              [0, 0],
              [s, 0],
              [s, s],
              [s, s],
            ],
          );
          F.quad(
            [
              [x, y, z],
              [x + s, y, z + s],
              [x, y, z + s],
              [x, y, z + s],
            ],
            [0, 1, 0],
            b,
            0,
            [
              [0, 0],
              [s, s],
              [0, s],
              [0, s],
            ],
          );
        } else {
          F.quad(
            [
              [x, y, z],
              [x + s, y, z],
              [x, y, z + s],
              [x, y, z + s],
            ],
            [0, 1, 0],
            a,
            0,
            [
              [0, 0],
              [s, 0],
              [0, s],
              [0, s],
            ],
          );
          F.quad(
            [
              [x + s, y, z],
              [x + s, y, z + s],
              [x, y, z + s],
              [x, y, z + s],
            ],
            [0, 1, 0],
            b,
            0,
            [
              [s, 0],
              [s, s],
              [0, s],
              [0, s],
            ],
          );
        }
      }
  });
// a real tree of the map (trees.js draws them later from this list): h metres tall, species number from species.js
const grow = (x, z, h, k) => {
    const T = new Int16Array(D.tree.length + 3);
    T.set(D.tree);
    T.set([round(x * 10), round(z * 10), round(h * 10) | (k << 9)], D.tree.length);
    D.tree = T;
  },
  KBIG = 3,
  FT = 0.47; // FT: painted foot of the old tree by the cafe
// a cycle on its stand, pointing along z
const cycle = (F, x, z, y, c) =>
  F.detail(() => {
    for (const s of [-0.52, 0.52]) {
      const p = (a) => [x, y + 0.33 + 0.31 * sin(a), z + s + 0.31 * cos(a)];
      for (let i = 0; i < 8; i++) {
        const a = p((i * PI) / 4),
          b = p(((i + 1) * PI) / 4);
        strut(F, a, b, 0.045, '#1c1d1e');
      }
    }
    const P = [
      [x, y + 0.33, z - 0.52],
      [x, y + 0.78, z - 0.28],
      [x, y + 0.8, z + 0.34],
      [x, y + 0.33, z + 0.52],
      [x, y + 0.33, z - 0.02],
    ];
    for (const [a, b] of [
      [0, 1],
      [1, 2],
      [2, 3],
      [2, 4],
      [1, 4],
      [0, 4],
    ])
      strut(F, P[a], P[b], 0.05, c);
    F.box(x, z - 0.3, y + 0.84, 0.14, 0.06, 0.26, '#1c1d1e');
    F.box(x, z + 0.34, y + 0.98, 0.5, 0.04, 0.04, '#8f979b', { k: 5 });
    F.box(x, z + 0.58, y + 0.62, 0.3, 0.2, 0.24, '#6b7276', { k: 'mesh' });
  });
const cafe = {
  id: 'cafe92',
  name: "Cafe '92",
  b: -1,
  x: 308,
  z: 133,
  y: YARD - DROP,
  size: 17,
  build(F) {
    const m = map(F, 308, 133, YARD);
    m();
    const ry = (x, z) => ground(x, z) + DROP; // road and earth in the raised heights of this part
    const W = 303.3,
      E = 312.7,
      N = 128.4,
      S = 137.4,
      C = 57.55,
      Y = YARD,
      BR_ = '#8a5f50',
      BI = '#a5603c',
      BK = '#17191b',
      FA = '#b9c2bb',
      TRI = ['#bb7f58', '#dcc296', '#857361'];
    // ---------------- ground: plain pale concrete with joints, up to the road; a low grey platform with a black edge before the door
    const CC = { k: 'concrete', c: '#c9bca6', edge: '#a59b89' },
      ye = ry(320.6, 141);
    F.slab(299.97, 137.3, 315, 149.6, Y, { t: 2.2, ...CC });
    F.slab(306.7, 149.6, 315, 158.4, Y, { t: 2.2, ...CC });
    F.slab(E + 0.1, 126.95, 315, 137.3, Y, { t: 2.2, ...CC });
    for (const [a, b] of [
      [133.4, 137.6],
      [137.6, 150],
      [150, 158.4],
    ]) {
      const e = ry(321.2, (a + b) / 2) + 0.12;
      F.stair(315, (a + b) / 2, 'E', b - a, 6.2, Y, max(e, Y + 0.03), { ...CC, rise: 0.03, foot: 1.4 });
    }
    F.detail(() => {
      for (let x = 301.8; x < 315; x += 1.8)
        bar(F, x, 138.4, x, x < 306.7 ? 142 : x > 309.7 ? 158.3 : 142.2, Y - 0.004, Y + 0.004, 0.025, '#8d8372', { no: 'd' });
      for (let z = 140.2; z < 158; z += 1.8) bar(F, z < 142 ? 300 : 309.8, z, 315, z, Y - 0.004, Y + 0.004, 0.025, '#8d8372', { no: 'd' });
    });
    F.slab(W - 0.1, N - 0.1, E + 0.1, S + 0.1, C, { t: 1.8, k: 'tile', c: '#c9b193', edge: '#6f6a64' });
    F.slab(304.9, S, E + 0.1, 139.3, C, { t: 1.8, k: 'concrete', c: '#c6c8c6', edge: '#1d1e20' });
    // ---------------- brick walls with black windows: door to the south, long window side to the east
    const br = { k: 'brick', c1: BI, c2: BR_, t: 0.24 },
      H = 60.74,
      Q = 58.45,
      U_ = 60.7;
    wall(F, E, S, W, S, C, H, {
      ...br,
      holes: [
        { c: 311.6, w: 2, y0: Q, h: 2.25 },
        { c: 309.35, w: 1.4, h: 3.15 },
        { c: 307.6, w: 1.4, y0: Q, h: 2.25 },
        { c: 305.6, w: 0.6, y0: Q, h: 2.25 },
      ],
    });
    wall(F, E, N, E, S, C, H, { ...br, holes: [{ c: 132.9, w: 8.7, y0: Q, h: 2.25 }] });
    wall(F, W, N, E, N, C, H, {
      ...br,
      holes: [
        { c: 306.75, w: 1.2, h: 2.6 },
        { c: 311.05, w: 3, y0: Q, h: 2.25 },
      ],
    });
    wall(F, W, N, W, S, C, H, { c1: '#e6e2da', c2: '#aeb4b6', t: 0.24 });
    F.box(304.1, S + 0.14, C - 0.5, 1.6, 3.7, 0.08, '#ecebe4', { k: 'concrete', solid: true });
    F.detail(() => F.sign('TAKE AWAY', 304.2, S + 0.2, 59.3, 0.8, 0.22, 'S', { bg: BK, fg: '#fff' }));
    const fr = (x0, z0, x1, z1, y0, y1, n) => {
      F.pane(x0, z0, x1, z1, y0, y1 - y0, { thru: true });
      F.detail(() => {
        for (let i = 0; i <= n; i++) F.box(x0 + ((x1 - x0) * i) / n, z0 + ((z1 - z0) * i) / n, y0, 0.07, y1 - y0, 0.07, BK, { k: 5 });
        for (const y of [y0, 59.75, y1 - 0.07]) bar(F, x0, z0, x1, z1, y, y + 0.07, 0.08, BK, { k: 5 });
      });
    };
    fr(312.6, S, 310.6, S, Q, U_, 2);
    fr(308.3, S, 306.9, S, Q, U_, 2);
    fr(305.9, S, 305.3, S, Q, U_, 1);
    fr(E, 128.55, E, 137.25, Q, U_, 6);
    fr(309.55, N, 312.55, N, Q, U_, 3);
    F.detail(() => {
      for (const x of [308.66, 310.04]) F.box(x, S, C, 0.08, 2.75, 0.1, BK, { k: 5 });
      F.box(309.35, S, 60.02, 1.4, 0.08, 0.1, BK, { k: 5 });
      F.box(309.35, S - 0.2, 60.4, 1.3, 0.26, 0.26, '#dcdedc');
      for (const x of [306.17, 307.33]) F.box(x, N, C, 0.08, 2.6, 0.1, BK, { k: 5 });
    });
    F.box(310.06, 137.95, C, 0.05, 2.2, 1, BK, { k: 5, no: 'ew' });
    F.pane(310.06, 137.48, 310.06, 138.4, C, 2.2);
    F.box(305.55, 128.2, C, 1, 2.2, 0.05, BK, { k: 5, no: 'ns' });
    F.pane(305.1, 128.2, 306, 128.2, C, 2.2); // the door leaves, open
    F.box(E + 0.08, S + 0.08, C - 1, 0.4, 4.25, 0.4, '#4f5a62', { k: 5 });
    F.box(E + 0.08, N - 0.08, C - 1, 0.4, 4.25, 0.4, '#4f5a62', { k: 5 });
    // yellow posters in the road windows, a blue blind, menu poster, banner and cooling unit by the door [film 495 to 503 s]
    F.detail(() => {
      for (const z of [130, 133, 136.4])
        F.sign('WE DELIVER\nNOW', E + 0.13, z, Q + 0.45, 0.85, 1.1, 'E', { bg: '#e3bd1e', fg: '#2a2422', board: false });
      F.box(E + 0.14, 134.7, Q + 0.5, 0.03, 1.6, 1.3, '#3f6f9e');
      F.box(306.55, S + 0.15, C + 1.05, 0.6, 0.95, 0.04, '#f2f1ec');
      F.box(310.6, S + 0.15, Q + 1.6, 1.6, 0.5, 0.04, '#e3bd1e');
      F.box(309.35, S + 0.35, C + 3.25, 0.85, 0.3, 0.3, '#e9e9e4');
    });
    // ---------------- the room: triangle floor, stone bench under the windows, black spindle chairs, counter to the west
    tri3(F, 306.2, 128.55, 312.6, 137.3, C + 0.012, 0.5, TRI);
    bar(F, 312.3, 128.9, 312.3, 136.6, C, C + 0.45, 0.5, '#77726a', { k: 'stone', solid: true });
    bar(F, 309.4, 128.8, 312.05, 128.8, C, C + 0.45, 0.5, '#77726a', { k: 'stone', solid: true });
    [
      [311.35, 130.5],
      [311.35, 132.6],
      [311.35, 134.7],
      [308.7, 130.7],
      [308.7, 132.8],
      [308.2, 135.2],
    ].forEach(([x, z], i) => {
      F.table(x, z, C, 0.8, 0.8, { c: i === 5 ? '#8f3f36' : '#b27a45', cl: '#c9ccce' });
      F.chair(x - 0.68, z, C, 'E', { c: BK });
      if (i > 2) {
        F.chair(x + 0.68, z, C, 'W', { c: BK });
        F.chair(x, z - 0.7, C, 'S', { c: BK });
      }
    });
    F.pane(306.34, 133.5, 306.34, 135.6, C + 0.26, 1.1);
    F.box(306.02, 134.55, C, 0.62, 0.26, 2.1, '#d8ceb6', { solid: true });
    bar(F, 305.9, 129.9, 305.9, 133.45, C, C + 1.02, 0.6, '#d8ceb6', { solid: true, ce: '#cfc3a6' });
    bar(F, 305.9, 129.85, 305.9, 133.48, C + 1.02, C + 1.08, 0.74, '#26272a', { k: 'tile' });
    bar(F, 303.4, 135.55, 305.6, 135.55, C, C + 2.2, 0.1, '#e6e2da', { solid: true, block: true });
    bar(F, 303.4, 129.95, 305.6, 129.95, C, C + 2.2, 0.1, '#aeb4b6', { solid: true, block: true });
    F.detail(() => {
      const q = 0.23,
        pet = (y, z, m) =>
          F.quad(
            [
              [306.213, y + 0.015, z + m * 0.015],
              [306.213, y + q * 0.4, z + m * q * 0.6],
              [306.213, y + q - 0.015, z + m * (q - 0.015)],
              [306.213, y + q * 0.6, z + m * q * 0.4],
            ],
            [1, 0, 0],
            '#6f6a5e',
            0,
            [
              [0, 0],
              [0.1, 0],
              [0.1, 0.1],
              [0, 0.1],
            ],
          );
      for (let i = 0; i < 15; i++)
        for (let j = 0; j < 4; j++) {
          const z = 129.98 + i * q,
            y = C + 0.05 + j * q;
          pet(y, z, 1);
          pet(y, z + q, -1);
        }
      // glass cake case with three lit shelves at the south end
      for (const z of [133.5, 134.55, 135.6]) F.box(306.32, z, C + 0.25, 0.05, 1.12, 0.04, '#c9d2d2', { k: 5 });
      for (const y of [0.27, 0.62, 0.98, 1.34])
        F.box(306.02, 134.55, C + y, 0.62, 0.03, 2.1, y > 1.3 ? '#aeb9ba' : '#ffe6ae', { k: y > 1.3 ? 5 : 'lamp' });
      for (let i = 0; i < 14; i++)
        F.box(
          305.9 + (i % 2) * 0.2,
          133.7 + (i % 7) * 0.28,
          C + 0.3 + (i % 3) * 0.355,
          0.13,
          0.09,
          0.16,
          ['#b9702c', '#e0b36a', '#6a3a22'][i % 3],
        );
      // white globes, television, menu board with the headings that can be read
      for (const z of [130.4, 131.45, 132.5, 133.9, 134.6, 135.3]) {
        F.box(306.5, z, 60, 0.02, 0.6, 0.02, '#dcdcd8', { k: 5, no: 'ud' });
        for (const [y, w, h] of [
          [0, 0.16, 0.23],
          [0.045, 0.235, 0.14],
        ])
          F.col(306.5, z, 59.72 + y, h, { round: 1, w, c: '#fff3dc', k: 'lamp' });
      }
      F.box(306.1, 133.2, 59.45, 0.08, 0.62, 1.05, '#0d0e10', { k: 5 });
      [
        ['Fruit Juices', 136.6],
        ['Milkshakes', 135.95],
        ['Sandwiches', 135.25],
        ['Biryanis', 134.6],
        ['Chaat', 134.05],
        ['Indian Mini Meals', 132.75],
        ['Bakery Items', 132.05],
        ['Mexican', 131.5],
        ['Italian', 131.05],
        ['Chinese', 130.65],
        ['Egg Items', 130.28],
        ['Desserts', 129.93],
      ].forEach(([s, z], i) => F.sign(s, 305.98, z, 60.42, i === 5 ? 0.78 : 0.4, 0.1, 'E', { bg: '#c8455a', fg: '#fff', board: false }));
      for (let i = 0; i < 26; i++) F.box(305.97, 129.95 + i * 0.27, 60.24 - (i % 3) * 0.05, 0.012, 0.012, 0.16, '#d9d9d4');
      disc(F, 305.98, 60.42, 133.42, 0.3, 1, 0, '#f4f2ec', 0, 20);
      F.sign("cafe\n'92", 305.995, 133.42, 60.27, 0.4, 0.32, 'E', { bg: '#f4f2ec', fg: '#3a2a2a', board: false });
      F.box(303.55, 132.7, C, 0.1, 3.1, 5.4, '#9fb0bd');
      F.box(304, 132.3, C + 1.75, 0.8, 0.5, 3.6, '#b9bec0', { k: 'metal' });
      F.box(303.95, 132.3, C, 0.75, 0.9, 3.6, '#b4b9bb', { k: 'metal' });
      F.box(305.95, 132.75, C + 1.08, 0.12, 1.6, 0.12, '#8f9699', { k: 5 });
      F.box(303.62, 131.2, 59.4, 0.06, 0.6, 1, '#111');
    });
    bar(F, 305.9, 129.75, 305.9, 137.2, 60.05, 60.72, 0.12, BK);
    F.unsure('Kitchen: only its front with the steel hood is seen over the counter', 304.4, 133, 59.2);
    for (const z of [130.4, 133, 135.6]) bar(F, W + 0.2, z, E - 0.2, z, 60.4, 60.7, 0.14, '#8f9699', { k: 5, no: 'u' });
    for (const [x, z] of [
      [308.6, 131.7],
      [311, 134],
    ])
      F.fan(x, z, 60.65);
    for (const [x, z] of [
      [308.4, 134],
      [310.9, 131.6],
      [310.6, 135.9],
      [308.2, 129.7],
    ])
      lamp(F, x, z, 60.1, { r: 5, p: 0.8 });
    // ---------------- the roof you sit on. It goes on north as a wide open deck, one level with the auditorium foyer
    const dk = { t: 0.26, k: 'tile', c: '#a39b92', edge: FA, under: '#a9afb0', kb: 'sheet' };
    F.deck(
      [
        [299.3, 119.46],
        [309.1, 119.46],
        [309.1, 127.8],
        [313.6, 127.8],
        [313.6, 138.5],
        [302.7, 138.5],
        [302.7, 127.8],
        [299.3, 127.8],
      ],
      LINK,
      dk,
    );
    tri3(F, 303.3, 128.4, 313, 137.9, LINK + 0.012, 0.95, ['#8d97a3', '#d8cfbf', '#b08a6e']);
    grow(297.9, 120.6, 20, 11); // the tree that grows up right outside the foyer railing
    F.unsure('Wide deck, railing and gate are on film; the east edge may be 1 to 2 m off', 307.6, 125.5, LINK + 1.6);
    // the blue-grey gate, one leaf open
    F.detail(() => {
      for (const x of [299.45, 301.1, 302.75]) {
        F.box(x, 122.6, LINK, 0.08, 1.7, 0.08, PIPE, { k: 5 });
      }
      bar(F, 301.1, 122.6, 302.75, 122.6, LINK + 1.6, LINK + 1.68, 0.06, PIPE, { k: 5 });
    });
    F.sheer([301.1, 122.6], [302.75, 122.6], LINK + 0.08, 1.55, PIPE, 'bars', { solid: true });
    F.sheer([299.45, 122.6], [299.5, 124.2], LINK + 0.08, 1.55, PIPE, 'bars', { solid: true });
    // the open space under the deck at cafe level: paved, black posts, strip lights, a glass door in the back wall; low cream walls lead in from the road [film 493 to 496 s]
    const uy = C - 0.02,
      re = ry(320.4, 125.2) + 0.12;
    F.slab(299.4, 119.5, 309.2, N - 0.1, uy, { t: 1.8, k: 'paver', c: '#6d6a66', edge: '#4c4d4f' });
    F.slab(309.2, N - 1.55, 315, N - 0.1, uy, { t: 1.8, ...CC });
    bar(F, 299.42, 119.5, 299.42, 127.95, 55.4, 60.74, 0.2, '#8f8d88', { solid: true, block: true });
    bar(F, 299.4, 128.02, 303.25, 128.02, 55.4, 60.7, 0.14, '#8f8d88', { solid: true, block: true });
    for (const x of [300.4, 304.7, 308.9])
      for (const z of [119.56, 123.7, 127.3]) F.box(x, z, uy, 0.16, 60.74 - uy, 0.16, '#1b1d1f', { k: 5, solid: true, no: 'ud' });
    for (const z of [119.56, 123.7, 127.3]) bar(F, 299.5, z, 309.1, z, 60.54, 60.74, 0.14, '#1b1d1f', { k: 5, no: 'u' });
    for (const x of [302.5, 306.8]) for (const z of [121.9, 125.5]) F.tube(x, z, 60.72, 'E', { r: 6, p: 0.8 });
    F.box(299.56, 122.4, uy, 0.06, 2.3, 1.7, '#2a3236', { k: 5 });
    F.detail(() => {
      for (const z of [121.55, 122.4, 123.25]) F.box(299.6, z, uy, 0.05, 2.3, 0.06, '#15181a', { k: 5 });
    });
    F.unsure('Glass door under the deck: seen from the road, not what is behind it', 300.2, 122.4, uy + 1.6);
    F.stair(309.15, 125.2, 'E', 3.3, 320.6 - 309.15, uy, max(re, uy + 0.05), { k: 'paver', c: '#8a8782', rise: 0.03, foot: 1.6 });
    const CW = '#ead9a0',
      CP = '#3f4144',
      low = (x0, z0, x1, z1, y, h, t = 0.3) => {
        bar(F, x0, z0, x1, z1, y - 1.6, y + h, t, CW, { solid: true });
        abs(x1 - x0) > abs(z1 - z0)
          ? F.box((x0 + x1) / 2, z0, y + h, abs(x1 - x0) + 0.06, 0.07, t + 0.08, CP, { k: 'stone' })
          : F.box(x0, (z0 + z1) / 2, y + h, t + 0.08, 0.07, abs(z1 - z0) + 0.06, CP, { k: 'stone' });
      };
    low(309.2, 123.35, 318.4, 123.35, uy + 0.05, 0.55);
    low(315, 127.02, 318.4, 127.02, uy + 0.05, 0.55);
    F.box(318.5, 123.35, uy - 0.6, 0.38, 1.9, 0.38, '#c9c4b8', { k: 'concrete', solid: true });
    bar(F, 315.9, 123.66, 318.2, 123.66, uy + 0.12, uy + 1.75, 0.06, '#7d8489', { k: 5, solid: true });
    F.detail(() => {
      for (const x of [315.95, 317.05, 318.15]) F.box(x, 123.71, uy + 0.12, 0.07, 1.63, 0.05, '#6a7176', { k: 5 });
    });
    bar(F, 309.4, 119.62, 309.4, 123.2, 55, uy + 0.5, 0.3, '#a2978a', { k: 'rock', solid: true });
    F.slab(309.5, 119.7, 319, 123.2, uy + 0.35, { t: 2, k: 'concrete', c: '#8a7a60', edge: '#a2978a' });
    for (const [x, z, h] of [
      [311.4, 121.4, 11],
      [314.6, 120.9, 13],
      [317.6, 121.8, 9],
    ])
      grow(x, z, h, KBIG);
    // dull grey fascia with the name, once in Latin letters over the door, once in Hindi on the road side
    bar(F, 302.7, 138.55, 313.7, 138.55, 60.6, 61.42, 0.14, FA);
    bar(F, 313.65, 127.75, 313.65, 138.6, 60.6, 61.42, 0.14, FA);
    bar(F, 309.1, 127.75, 313.7, 127.75, 60.6, 61.42, 0.14, FA);
    bar(F, 302.65, 127.8, 302.65, 138.6, 60.6, 61.42, 0.14, FA);
    bar(F, 309.16, 119.5, 309.16, 127.7, 60.6, 61.24, 0.12, FA);
    bar(F, 299.24, 119.6, 299.24, 127.86, 60.6, 61.24, 0.12, FA);
    bar(F, 299.2, 127.86, 302.6, 127.86, 60.6, 61.24, 0.12, FA);
    F.detail(() => {
      for (let x = 304; x < 313.6; x += 1.5) F.box(x, 138.63, 60.6, 0.03, 0.82, 0.02, '#8d958f');
      for (let z = 129; z < 138.5; z += 1.5) F.box(313.73, z, 60.6, 0.02, 0.82, 0.03, '#8d958f');
    });
    F.slab(W, S, 313.6, 138.5, 60.72, { t: 0.04, k: 'paint', under: '#efeeea', walk: false });
    F.slab(E, 127.8, 313.6, S, 60.72, { t: 0.04, k: 'paint', under: '#efeeea', walk: false });
    F.slab(W, 127.8, E, N, 60.72, { t: 0.04, k: 'paint', under: '#efeeea', walk: false });
    F.sign('Cafe 92', 310.4, 138.63, 60.68, 2.6, 0.62, 'S', { bg: '#cbcbc8', fg: '#2a2422', board: false });
    disc(F, 312.75, 61.01, 138.65, 0.4, 0, 1, '#f6f4ee', 0, 24);
    F.sign("'92", 312.75, 138.67, 60.78, 0.55, 0.4, 'S', { bg: '#f6f4ee', fg: '#222', board: false });
    F.sign('कैफे ९२', 313.73, 136.1, 60.72, 1.7, 0.52, 'E', { bg: '#cbcbc8', fg: '#2a2422', board: false });
    disc(F, 313.76, 61.01, 134.7, 0.4, 1, 0, '#f6f4ee', 0, 24);
    F.detail(() => {
      F.sign('PLEASE\nDO NOT\nFEED THE\nDOGS', 312.72, S + 0.17, 58.0, 0.42, 0.62, 'S', { bg: '#b3261e', fg: '#fff' });
      F.sign('terrace seating', 311.6, S + 0.16, 58.12, 0.9, 0.16, 'S', { bg: '#8a5f50', fg: '#fff', board: false });
    });
    // dark kerb, steel railing with small balls on the bars, black lanterns
    const kb = (a, b, c, d) => bar(F, a, b, c, d, LINK, LINK + 0.24, 0.34, '#3f4144', { k: 'stone', solid: true });
    kb(313.4, 128, 313.4, 138.3);
    kb(302.9, 138.3, 313.4, 138.3);
    kb(309.2, 128, 313.4, 128);
    const sr = (P) => F.rail(P, LINK + 0.1, { style: 'bars', c: STEEL, h: 1.02 });
    sr([
      [309, 122.6],
      [309, 127.88],
      [313.45, 127.88],
      [313.45, 138.38],
      [302.78, 138.38],
      [302.78, 127.72],
      [299.36, 127.72],
      [299.36, 126.02],
    ]);
    sr([
      [299.36, 123.98],
      [299.36, 119.6],
    ]);
    bar(F, 302.75, 122.6, 303.35, 122.6, LINK, LINK + 1.6, 0.06, PIPE, { k: 5, solid: true });
    F.detail(() => {
      for (let i = 0; i < 34; i++)
        F.box(303 + i * 0.3, 138.38, LINK + 0.4 + (0.6 * ((i * 7) % 10)) / 10, 0.07, 0.07, 0.07, '#d8dcde', { k: 5 });
      for (let i = 0; i < 17; i++)
        F.box(309, 122.8 + i * 0.3, LINK + 0.4 + (0.6 * ((i * 7) % 10)) / 10, 0.07, 0.07, 0.07, '#d8dcde', { k: 5 });
      for (let i = 0; i < 34; i++)
        F.box(313.45, 128.2 + i * 0.3, LINK + 0.4 + (0.6 * ((i * 7) % 10)) / 10, 0.07, 0.07, 0.07, '#d8dcde', { k: 5 });
      for (const [x, z] of [
        [313.3, 128.15],
        [313.3, 133.2],
        [313.3, 138.15],
        [308, 138.2],
        [303, 138.15],
      ]) {
        F.box(x, z, LINK + 0.2, 0.08, 1.7, 0.08, '#15181a', { k: 5 });
        F.box(x, z, LINK + 1.9, 0.2, 0.3, 0.2, '#f3e6c4', { k: 'lamp' });
        F.box(x, z, LINK + 2.2, 0.27, 0.08, 0.27, '#15181a', { k: 5 });
      }
    });
    // cream ceiling on white posts [2026], dome lamps, bare bulbs, tables
    F.slab(302.9, 127.9, 313.1, 137.9, 64, { t: 0.08, k: 'sheet', c: '#c9c4b6', under: '#efe6d2', edge: WH, walk: false });
    for (const x of [303.5, 308.2, 312.9])
      for (const z of [128.5, 133.1, 137.7])
        F.box(...(z > 128.5 ? [x, z] : x < 304 ? [303, 128.05] : x < 309 ? [309.3, 128.05] : [x, z]), LINK, 0.09, 2.95, 0.09, '#f1f0ec', {
          k: 5,
          solid: true,
        }); // the posts of the north row stand at the edge, out of the way
    for (const z of [128.5, 133.1, 137.7]) bar(F, 303.3, z, 313.1, z, 63.78, 63.92, 0.08, '#f1f0ec', { k: 5 });
    for (const x of [303.5, 312.9]) bar(F, x, 128.4, x, 137.8, 63.78, 63.92, 0.08, '#f1f0ec', { k: 5 });
    [
      [305.2, 130.4],
      [308.4, 130.6],
      [311.4, 130.3],
      [305, 133.9],
      [308.5, 134.4],
      [311.5, 134],
      [306.6, 136.6],
      [310.3, 136.7],
    ].forEach(([x, z], i) => {
      F.table(x, z, LINK, 0.8, 0.8, { c: i % 3 ? '#b98a52' : '#a8a49a', cl: '#b9bec0' });
      for (const [a, b, d] of i % 2
        ? [
            [0, -0.72, 'S'],
            [0, 0.72, 'N'],
          ]
        : [
            [-0.72, 0, 'E'],
            [0.72, 0, 'W'],
          ])
        F.chair(x + a, z + b, LINK, d, { c: BK });
      if (i < 6) lamp(F, x, z, 63.3, { r: 5, p: 0.8 });
    });
    F.detail(() => {
      for (let i = 0; i < 18; i++)
        F.box(303.8 + i * 0.52, 132.4, 63.55 - 0.12 * sin(((i % 6) / 6) * PI), 0.07, 0.1, 0.07, '#ffe7b0', { k: 'lamp' });
    });
    // ---------------- toward the road: cream planter with slim trees at the corner, feeder box on its plinth, second planter
    const pl = (x0, z0, x1, z1, h) => {
      const y = max(ry(x0, z0), ry(x1, z1), Y);
      low(x0 + 0.15, z0, x0 + 0.15, z1, y, h);
      low(x1 - 0.15, z0, x1 - 0.15, z1, y, h);
      low(x0, z0, x1, z0, y, h);
      low(x0, z1, x1, z1, y, h);
      F.slab(x0 + 0.1, z0 + 0.1, x1 - 0.1, z1 - 0.1, y + h - 0.08, { t: 0.6, k: 'concrete', c: '#6a543f' });
      return y + h - 0.09;
    };
    {
      const y = pl(315.5, 127.3, 317.9, 131.4, 0.7);
      grow(316.6, 128.1, 5, 7);
      grow(316.85, 128.3, 4.4, 7); // low clipped shrubs and one slim tree with two stems: the cafe is in full view from the road [film 492 to 496 s]
      F.hedge(316.7, 129, 316.7, 131.1, y, { h: 0.45, w: 1.5 });
      F.hedge(315.95, 127.65, 315.95, 128.9, y, { h: 0.4, w: 0.5 });
      F.detail(() => {
        for (const [x, z] of [
          [317.35, 127.8],
          [317.4, 128.6],
          [316.6, 127.75],
        ])
          tuft(F, x, z, y, { h: 0.45, r: 0.4, n: 9, w: 0.12, c: '#4f7a36', c2: '#6b8a4a' });
      });
    }
    // the big old tree at the south-east corner in its bed of bare earth, foot white with a red ring; the white above it comes from trees.js, which paints roadside trunks [film 492 to 504 s; K_AvdkOmDyI 0 to 12 s]
    {
      const x = 317,
        z = 135,
        y = max(Y, ry(x - 1.2, z), ry(x + 1.2, z), ry(x, z)),
        q = [];
      for (let i = 0; i < 14; i++) {
        const a = (i * PI) / 7,
          k = 1 + 0.09 * sin(i * 2.6);
        q.push([x + cos(a) * 1.25 * k, z + sin(a) * 1.5 * k]);
      }
      F.deck(q, y + 0.12, { t: 0.5, k: 'concrete', c: '#7d6348', edge: '#6b543d' });
      F.deck(
        q.map(([a, b]) => [x + (a - x) * 0.62, z + (b - z) * 0.62]),
        y + 0.22,
        { t: 0.14, k: 'concrete', c: '#745a41', edge: '#6b543d' },
      );
      const f = (r0, r1, a, b, c) => {
        for (let i = 0; i < 16; i++) {
          const g = (i * PI) / 8,
            h = g + PI / 8,
            m = (g + h) / 2;
          F.quad(
            [
              [x + cos(g) * r0, y + a, z + sin(g) * r0],
              [x + cos(h) * r0, y + a, z + sin(h) * r0],
              [x + cos(h) * r1, y + b, z + sin(h) * r1],
              [x + cos(g) * r1, y + b, z + sin(g) * r1],
            ],
            [cos(m), 0.1, sin(m)],
            c,
            3,
            [
              [g, a],
              [h, a],
              [h, b],
              [g, b],
            ],
          );
        }
      };
      f(FT, FT - 0.03, 0.15, 0.46, '#d9d5c8');
      f(FT - 0.03, FT - 0.05, 0.46, 0.62, '#8f2f22');
      f(FT - 0.05, FT - 0.19, 0.62, 0.68, '#d9d5c8');
      grow(x, z, 12, 0);
    }
    F.box(316.6, 132.6, Y - 0.6, 1.3, 1.1, 0.9, '#e9e6dd', { solid: true });
    F.box(316.6, 132.6, Y + 0.5, 1.1, 1.35, 0.65, '#8f979b', { k: 'metal', solid: true, block: true });
    post(F, 318.4, 132.7, ry(318.4, 132.7));
    // ---------------- the yard: a very thick old tree in a round bed by the door, one broad cream sheet roof, sheds at the far end, blue rail above them [film 498 to 503 s]
    drum(F, 303.5, 141, 0.95, Y - 0.2, Y + 0.32, '#a9a398', 0, 2 * PI, 16, 3);
    {
      const q = [];
      for (let i = 0; i < 16; i++) q.push([303.5 + cos((i * PI) / 8) * 0.94, 141 + sin((i * PI) / 8) * 0.94]);
      F.deck(q, Y + 0.32, { t: 0.1, k: 'concrete', c: '#5d4634', walk: false });
    }
    solid(F, 303.5, 141, Y, Y + 3, 1.3, 1.3);
    for (let i = 0; i < 4; i++)
      drum(
        F,
        303.5 + i * 0.04,
        141 - i * 0.03,
        [0.72, 0.6, 0.56, 0.54][i],
        Y + 0.3 + [0, 0.5, 1.8, 3.2][i],
        Y + 0.3 + [0.5, 1.8, 3.2, 5.4][i],
        '#5a4a3a',
        0,
        2 * PI,
        12,
        15,
      );
    grow(303.55, 140.95, 16, KBIG);
    grow(303, 141.4, 14, KBIG);
    // it meets the cafe at the top of the pale fascia, so that the name is free to see; the part at the back is .4 lower [film 499 to 503 s]
    {
      const a = 138.72,
        yF = Y + 3.95,
        yB = Y + 3.55,
        rs = 0.6,
        b1 = 142.02,
        b2 = 143.62,
        arch = (x0, x1, z0, z1, b, e) => {
          const n = 8;
          for (let i = 0; i < n; i++) {
            const p = a + ((b - a) * i) / n,
              q = a + ((b - a) * (i + 1)) / n;
            if (q <= z0 + 0.01 || p >= z1 - 0.01) continue;
            const yp = e + rs * sin((PI * i) / n),
              yq = e + rs * sin((PI * (i + 1)) / n),
              l = hypot(q - p, yq - yp),
              nn = [0, (q - p) / l, -(yq - yp) / l];
            for (const s of [1, -1])
              F.quad(
                [
                  [x0, yp + s * 0.02, p],
                  [x1, yp + s * 0.02, p],
                  [x1, yq + s * 0.02, q],
                  [x0, yq + s * 0.02, q],
                ],
                nn.map((e) => e * s),
                s > 0 ? '#efe9dc' : '#cfc9ba',
                s > 0 ? 17 : 0,
                [
                  [p, x0],
                  [p, x1],
                  [q, x1],
                  [q, x0],
                ],
              );
          }
        },
        rib = (x, b, e) => {
          for (let i = 0; i < 8; i++)
            strut(
              F,
              [x, e - 0.05 + rs * sin((PI * i) / 8), a + ((b - a) * i) / 8],
              [x, e - 0.05 + rs * sin((PI * (i + 1)) / 8), a + ((b - a) * (i + 1)) / 8],
              0.07,
              '#e6dfca',
            );
        };
      arch(300, 302.35, a, b1, b1, yB);
      arch(302.35, 304.5, a, 139.9, b1, yB);
      arch(304.5, 309, a, b1, b1, yB);
      arch(309, 309.8, a, b1, b1, yF);
      arch(309.8, 315.5, a, b2, b2, yF);
      F.detail(() => {
        for (const x of [300.05, 301.6, 304.55, 306.2, 307.8, 308.95]) rib(x, b1, yB);
        for (const x of [309.05, 309.75]) rib(x, b1, yF);
        for (const x of [309.9, 311.4, 313, 314.6, 315.45]) rib(x, b2, yF);
      });
      for (const [x0, x1, z, e] of [
        [300, 309, a, yB],
        [300, 309, b1, yB],
        [309, 309.8, b1, yF],
        [309.8, 315.5, b2, yF],
        [309, 315.5, a, yF],
        [304.5, 309, (a + b1) / 2, yB + rs],
        [309, 309.8, (a + b1) / 2, yF + rs],
        [309.8, 315.5, (a + b2) / 2, yF + rs],
      ])
        bar(F, x0, z, x1, z, e - 0.1, e - 0.02, 0.08, '#e6dfca', { k: 5 });
      for (const [x, z, e] of [
        [302.7, b1 - 0.08, yB],
        [306.3, b1 - 0.08, yB],
        [309.95, b2, yF],
        [312.7, b2, yF],
        [315.4, b2, yF],
        [315.4, a + 0.05, yF],
      ])
        F.box(x, z, Y, 0.1, e - Y - 0.05, 0.1, '#efe9dc', { k: 5, solid: true });
      for (const [x, z, e] of [
        [301.4, 140.4, yB],
        [306, 140.4, yB],
        [308.6, 140.4, yB],
        [312.4, 141.1, yF],
      ]) {
        F.detail(() => F.col(x, z, e + 0.12, 0.3, { round: 1, w: 0.32, c: '#fff3dc', k: 'lamp' }));
        F.glow(x, z, e, 6.5, 0.9);
      }
    }
    // shed front with two windows on the wall below the terrace
    F.box(300.12, 141, Y, 0.3, 2.1, 1.9, '#9aa1a4', { k: 'metal', solid: true, block: true });
    F.detail(() => {
      for (const z of [140.55, 141.45]) F.box(300.29, z, Y + 0.95, 0.04, 0.8, 0.7, GL, { k: 5 });
    });
    F.unsure('Grey sheds with windows are seen at this end of the yard, not what is in them', 300.8, 141, Y + 1.6);
    for (let i = 0; i < 5; i++) cycle(F, 312.3 + i * 0.6, 148.2, Y, ['#8a2f2a', '#26476b', '#3c3f41', '#3f6b45', '#7a6a2c'][i]);
    bar(F, 310.1, 144.2, 310.1, 149, Y - 0.2, Y + 0.18, 0.5, '#ead9a0', { solid: true, ct: '#5d4634' });
    // ---------------- people
    F.person(305.2 - 0.72, 130.4, LINK, 'E', 'g', {
      seat: 0.45,
      say: [
        'Upar baitho, hawa hai. Neeche baitho, AC hai. Life mein yahi choice hai. || Upstairs you get the breeze, downstairs the AC. That is the choice you have in life.',
      ],
    });
    F.person(305.2 + 0.72, 130.4, LINK, 'W', 'b', {
      seat: 0.45,
      say: ['@17-21 Das minute ke liye aaye the. Shaam ho gayi. || We came for ten minutes. Now it is evening.'],
    });
    F.person(311.5, 134.72, LINK, 'N', 'p', {
      seat: 0.45,
      say: ['Haan, boliye. Doubt hai ya coffee? || Yes, tell me. Is it a question, or coffee?'],
    });
    F.person(307.1, 132.4, C, 'W', 'b', {
      say: ['Bhaiya, ek cold coffee. Aur ek aur cold coffee. || One cold coffee, please. And one more cold coffee.'],
    });
    F.person(304.9, 132, C, 'E', 'cook', {
      say: ['Bolo, kya du? Do minute mein {deta|deti} hoon. || Tell me, what will you have? You get it in two minutes.'],
    });
    F.person(308.7 + 0.68, 130.7, C, 'W', 'g', { seat: 0.45 });
    F.arrive("Cafe '92", 312.4, 145.2, Y, 200);
  },
};

// ================================================================================================ along the concrete road east of the auditorium: low cream planters with dark coping, clipped hedges, rows of cycles [film 488 to 510 s]
const road = {
  id: 'som-road',
  name: 'P. C. Saxena Auditorium',
  b: -1,
  x: 321,
  z: 125,
  y: 55.7,
  size: 45,
  build(F) {
    const m = map(F, 321, 125, 55.7);
    m();
    const seg = (x, z0, z1) => {
      for (let z = z0; z < z1 - 0.5; z += 5) {
        const e = min(z1, z + 5),
          y = min(ground(x - 0.4, z), ground(x - 0.4, e), ground(x + 0.4, z), ground(x + 0.4, e)),
          t = max(ground(x, z), ground(x, e)) + 0.55;
        bar(F, x, z, x, e, y - 0.5, t, 0.9, '#ead9a0', { solid: true });
        F.box(x, (z + e) / 2, t, 0.98, 0.07, e - z, '#3f4144', { k: 'stone' });
        F.hedge(x, z + 0.15, x, e - 0.15, t + 0.05, { h: 0.38, w: 0.62 });
      }
    };
    seg(317.4, 92, 117.5);
    seg(325.6, 92, 137);
    const cy = ['#8a2f2a', '#26476b', '#3c3f41', '#3f6b45', '#7a6a2c', '#53565a'];
    for (let i = 0; i < 24; i++) {
      const w = i < 12,
        x = w ? 319.1 : 328.2,
        z = 151.5 + (i % 12) * 0.68;
      m(x, z, 0, 90);
      cycle(F, 0, 0, ground(x, z) + 0.03, cy[(i * 5) % 6]);
    }
    m();
    F.unsure('Cycles stand in long rows on both sides from here on; only the first dozen are set', 319, 156, 57.3);
  },
};

// ================================================================================================ the Shack
// inside: round raw-concrete columns, concrete ceiling, glass, white tables, grey shell chairs, long lit counter [photo]. Its outside was never found in a picture
const shack = {
  id: 'shack',
  name: 'Chaayos @ Shack',
  b: -1,
  x: 262,
  z: 130,
  y: 56.7,
  size: 10,
  build(F) {
    const m = map(F, 262, 130, 56.7);
    m();
    const W = 257.5,
      E = 265.6,
      N = 125.5,
      S = 130.9,
      C = 57.3,
      T = 60.6,
      CO = '#a19c93',
      BK = '#1d1f20';
    F.slab(W - 0.2, N - 0.2, E + 0.2, S + 0.1, C, { t: 1.7, k: 'tile', c: '#8e8b85', edge: '#8a857b' });
    F.slab(W - 0.2, S + 0.1, 267.2, 134.6, C - 0.02, { t: 1.4, k: 'paver', c: '#8f8a80', edge: '#8a857b' });
    F.stair(262.6, 135.55, 'N', 4, 0.98, 56.86, C - 0.02, { k: 'paver', c: '#8f8a80', rise: 0.14, foot: 0.8 });
    for (const x of [W + 0.2, 261.5, E - 0.2])
      for (const z of [N + 0.2, S - 0.1]) F.col(x, z, C, T - C, { w: 0.42, round: true, c: CO, k: 'concrete' });
    F.slab(W - 0.9, N - 0.7, E + 0.7, S + 1, T + 0.28, {
      t: 0.3,
      k: 'concrete',
      c: '#9a958c',
      edge: '#8f8a82',
      under: '#b3aea5',
      walk: false,
    });
    wall(F, W, N, E, N, 55.5, T, { c1: '#e9e4da', c2: CO, k: 'paint' });
    wall(F, W, N, W, S, 55.5, T, { c1: CO, c2: '#e9e4da' });
    const gl = (x0, z0, x1, z1, n) => {
      F.pane(x0, z0, x1, z1, C, T - C);
      F.detail(() => {
        for (let i = 0; i <= n; i++) F.box(x0 + ((x1 - x0) * i) / n, z0 + ((z1 - z0) * i) / n, C, 0.07, T - C, 0.07, BK, { k: 5 });
        for (const y of [C, 59.7]) bar(F, x0, z0, x1, z1, y, y + 0.07, 0.07, BK, { k: 5 });
      });
    };
    gl(W + 0.3, S - 0.1, 262.6, S - 0.1, 4);
    gl(264.2, S - 0.1, E - 0.3, S - 0.1, 1);
    gl(E, N + 0.3, E, S - 0.3, 3);
    bar(F, 262.6, S - 0.1, 264.2, S - 0.1, 59.6, T, 0.08, BK, { k: 5 });
    F.sign('Chaayos @ Shack', 262.6, S + 1.03, T + 0.02, 3.2, 0.5, 'S', { bg: '#5a7a3c', fg: '#fff' });
    bar(F, 258.6, 126.9, 263.4, 126.9, C, C + 1, 0.6, '#4c5a45', { solid: true, k: 'wood' });
    bar(F, 258.5, 126.9, 263.5, 126.9, C + 1, C + 1.06, 0.72, '#e4dfd4', { k: 'mosaic' });
    F.detail(() => F.box(260.8, 126.9, C + 1.06, 2, 0.45, 0.5, '#fff1cf', { k: 'lamp' }));
    F.box(263.95, 126.2, C, 1, 1, 0.1, '#4c5a45', { solid: true });
    F.box(258.1, 126.4, C, 1, 1, 0.1, '#4c5a45', { solid: true });
    for (const [x, z] of [
      [259.2, 129.4],
      [261.6, 129.4],
      [264.6, 127.6],
    ]) {
      F.table(x, z, C, 0.75, 0.75, { c: '#eeeae1', k: 'paint' });
      F.chair(x - 0.68, z, C, 'E', { c: '#8f9698' });
      F.chair(x + 0.68, z, C, 'W', { c: '#8f9698' });
    }
    for (const [x, z] of [
      [259.6, 133],
      [265.2, 133],
    ]) {
      F.table(x, z, C - 0.02, 0.8, 0.8, { c: '#eeeae1', k: 'paint' });
      F.chair(x - 0.7, z, C - 0.02, 'E', { c: '#8f9698' });
      F.chair(x + 0.7, z, C - 0.02, 'W', { c: '#8f9698' });
    }
    F.detail(() => {
      bar(F, W + 0.3, 128.1, E - 0.3, 128.1, 60.2, 60.26, 0.06, '#a32a22', { k: 5 });
    });
    for (const [x, z] of [
      [259.2, 129.2],
      [261.6, 129.2],
      [264.6, 128],
    ])
      lamp(F, x, z, 59.7, { l: 0.85 });
    for (const x of [260, 263]) F.tube(x, 126.6, T - 0.05, 'E');
    F.fan(262.9, 128.6, T - 0.02);
    F.unsure('The Shack from outside: no picture found. Place and seats are from the map, rest plain', 262.5, 133.4, 59.2);
    F.person(258.9, 133, C - 0.02, 'E', 'b', {
      seat: 0.45,
      say: ['Naam badal gaya, chai ki aadat nahi badli. || The name has changed, the tea habit has not.'],
    });
    F.person(260.3, 133, C - 0.02, 'W', 'g', { seat: 0.45 });
    F.person(260.2, 126.2, C, 'S', 'cook', { say: ['Adrak chai? Do minute. Accha, paanch. || Ginger tea? Two minutes. Well, five.'] });
    F.arrive('Chaayos @ Shack', 268.4, 137.2, 57.3, 236);
  },
};

export default {
  pads: [
    { b: 62, y: LOW },
    { ring: [246, 157, 263, 157, 263, 193, 246, 193], y: LOW, tight: true }, // forecourt
    { ring: [266, 116, 294, 116, 294, 144, 266, 144], y: 57.55, tight: true }, // auditorium ground, down to the top of the Well
    { ring: [296, 126, 314, 126, 314, 154, 306, 154, 306, 144, 296, 144], y: 55.3, tight: true }, // cafe and its yard, under our own paving
    // the road beside them comes down to the cafe's level, then runs on level past the school
    ...[
      [300, 120, 55.3],
      [310, 120, 55.3],
      [320, 120, 56.5],
      [330, 120, 56.8],
      [320, 130, 55.8],
      [330, 130, 56],
      [320, 140, 55.6],
      [330, 140, 55.8],
      [320, 150, 55.55],
      [330, 150, 55.8],
      [310, 160, 55.45],
      [320, 160, 55.55],
      [330, 160, 55.85],
      [320, 170, 55.55],
      [330, 170, 56],
      [320, 180, 55.5],
      [330, 180, 56],
    ].map(([x, z, y]) => ({ ring: [x - 1, z - 1, x + 1, z - 1, x + 1, z + 1, x - 1, z + 1], y, tight: true })),
    { ring: [256, 126, 264, 126, 264, 134, 256, 134], y: 56.7, tight: true },
  ], // the Shack
  // no trees here: bridge and way under it, small square and link, walk and ramp, cafe with deck and yard, yellow stair, Shack
  clear: [
    [252, 166, 266, 166, 266, 187, 252, 187],
    [276, 130, 281.8, 130, 281.8, 155, 276, 155],
    [261.5, 119, 285, 119, 285, 128.3, 281.8, 128.3, 276, 130, 261.5, 129.2],
    [281, 120.5, 293, 120.5, 293, 140, 281, 140],
    [283, 140, 299.6, 140, 299.6, 148, 283, 148],
    [289, 112, 315, 112, 320, 119, 320, 160, 306.5, 160, 306.5, 151, 298, 151, 298, 138, 289, 138],
    [257, 125, 267.4, 125, 267.4, 136, 257, 136],
    [266, 154, 274, 154, 274, 166, 266, 166],
  ],
  parts: [som, upper, block, well, cafe, road, shack],
};
