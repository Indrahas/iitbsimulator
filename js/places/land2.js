// Landmarks: KReSIT, VMCC, and what makes the other buildings recognisable.
import { D } from '../core.js';
import { addBlock } from '../inside.js';
const { sin, cos, tan, atan2, hypot, PI, max, min, round, floor } = Math,
  T30 = tan(PI / 6);
// ---------------------------------------------------------------- helpers
const area = (r) =>
    r.reduce((s, p, i) => {
      const q = r[(i + 1) % r.length];
      return s + p[0] * q[1] - q[0] * p[1];
    }, 0),
  out = (r) => (area(r) > 0 ? r : [...r].reverse());
const oval = (u, v, a, b = a, n = 24, o = 0) =>
  Array.from({ length: n }, (_, i) => [u + a * cos(((i + o) / n) * 2 * PI), v + b * sin(((i + o) / n) * 2 * PI)]);
// a bare stretch of wall, outside on your left
const bare = (F, a, b, y0, y1, c, k = 0) => {
  const L = hypot(b[0] - a[0], b[1] - a[1]);
  if (L > 0.02)
    F.quad(
      [
        [a[0], y0, a[1]],
        [b[0], y0, b[1]],
        [b[0], y1, b[1]],
        [a[0], y1, a[1]],
      ],
      [(b[1] - a[1]) / L, 0, -(b[0] - a[0]) / L],
      c,
      k,
      [
        [0, y0],
        [L, y0],
        [L, y1],
        [0, y1],
      ],
    );
};
// work on one wall: u along it from its middle, v outwards
const along = (F, a, b, f, y = 0) => {
  const L = hypot(b[0] - a[0], b[1] - a[1]);
  F.on((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, y, (atan2(b[1] - a[1], -(b[0] - a[0])) * 180) / PI);
  f(L);
  F.off();
};
// a closed volume like F.mass, with voids and a colour or style per wall: edge(a,b) returns {c,style,skip}
function bulk(F, ring, y0, y1, o = {}) {
  const R = out(ring),
    H = (o.holes || []).map((h) => (area(h) < 0 ? h : [...h].reverse())),
    pa = o.flat ? 0 : (o.parapet ?? 0.9),
    c = o.c || '#e6e1d3';
  for (const [r, hole] of [[R, 0], ...H.map((h) => [h, 1])])
    for (let i = 0; i < r.length; i++) {
      const a = r[i],
        b = r[(i + 1) % r.length],
        e = { c, style: o.style, ...o.edge?.(a, b, hole) };
      if (e.skip) continue;
      e.style
        ? F.facade(...a, ...b, y0, y1 + (hole ? 0 : pa), { style: e.style, c: e.c, fh: o.fh || 4, H: y1 - y0, seed: o.seed })
        : bare(F, a, b, y0, y1 + (hole ? 0 : pa), e.c, o.k ?? 18);
      if (pa && !hole) F.wallTop(a, b, y1, pa, o.top || e.c);
      if (o.ledge && !hole)
        along(F, a, b, (L) => {
          for (let y = y0; y < y1 - 1; y += o.fh || 4) F.box(0, 0.24, y + (o.fh || 4) * 0.86, L + 0.3, 0.1, 0.5, o.ledge, { no: 'n' });
        });
    }
  if (!o.flat) F.deck(R, y1, { t: 0.02, holes: H, c: o.roof || '#a7a194', k: 'concrete', walk: false, no: 'd', edge: c });
  if (y0 > 0.6 && o.under !== false) F.deck(R, y0 + 0.02, { t: 0.02, holes: H, walk: false, no: 'u', under: o.under || '#efece4' });
  addBlock({ ring: F.ring(R), holes: H.map((h) => F.ring(h)), y0: F.h(y0), y1: F.h(y1 + pa), vol: true });
}
function ball(F, u, v, y, r, c, k = 'metal', n = 14, m = 8, sy = 1) {
  const K = { metal: 5, stone: 3, leaf: 15, mosaic: 8 }[k],
    p = (i, j) => {
      const a = ((-80 + (170 * i) / m) * PI) / 180,
        b = (j / n) * 2 * PI;
      return [u + r * cos(a) * cos(b), y + r * sy * sin(a), v + r * cos(a) * sin(b)];
    };
  for (let i = 0; i < m; i++)
    for (let j = 0; j < n; j++) {
      const a = ((-80 + (170 * (i + 0.5)) / m) * PI) / 180,
        b = ((j + 0.5) / n) * 2 * PI,
        s = (r * 2 * PI) / n;
      F.quad([p(i, j), p(i, j + 1), p(i + 1, j + 1), p(i + 1, j)], [cos(a) * cos(b), sin(a), cos(a) * sin(b)], c, K, [
        [j * s, i * s],
        [j * s + s, i * s],
        [j * s + s, i * s + s],
        [j * s, i * s + s],
      ]);
    }
}
const line = (F, u0, v0, u1, v1, y, c = '#efece0', w = 0.08) =>
  F.box((u0 + u1) / 2, (v0 + v1) / 2, y, Math.abs(u1 - u0) + w, 0.008, Math.abs(v1 - v0) + w, c, { no: 'nsewd' });
const court = (F, u0, v0, u1, v1, y, c) => {
  line(F, u0, v0, u1, v0, y, c);
  line(F, u0, v1, u1, v1, y, c);
  line(F, u0, v0, u0, v1, y, c);
  line(F, u1, v0, u1, v1, y, c);
  line(F, (u0 + u1) / 2, v0, (u0 + u1) / 2, v1, y, c);
};

// ---------------------------------------------------------------- KReSIT (Kanwal Rekhi Building): tall hall under the dark glass octagon, round terracotta wall of the F. C. Kohli Auditorium, porch in the south-west
// Seen: photos on iitb.ac.in (Kohli hall, glass entrance), films vO5PQup0P-0 (7:20 to 9:05), QasnE4po8vw, OKL-q1-gjdc (hall), Street View (porch, south-east side); places of octagon, fan roof, dome and porch from the satellite view (about 2 m exact).
function kresit(F) {
  const W = '#e6dcc3',
    S = '#cdbd98',
    FT = '#9a4a3c',
    BR = '#6b4c38',
    I = '#f0e8d8',
    TC = '#c4906f',
    ST = '#565c5f',
    GL = '#23292d',
    g = 0.8,
    y1 = 4.6,
    y2 = 8.45,
    y3 = 12.3,
    Y = 20,
    RT = 10.8,
    OC = [4.5, 4.7],
    CC = [-15, 7.2],
    rad = PI / 180;
  // the south-east wing and the porch are turned by 46 degrees: s runs to the south-east, w to the south-west
  const Q = (s, w) => [0.6943 * s - 0.7197 * w, 0.7197 * s + 0.6943 * w],
    cp = (a, r = 10) => [CC[0] + r * cos(a * rad), CC[1] + r * sin(a * rad)],
    carc = (a, b, n, r) => Array.from({ length: n + 1 }, (_, i) => cp(a + ((b - a) * i) / n, r)),
    A0 = -28.3,
    A1 = 90;
  const O = oval(...OC, 7.9, 7.9, 8, 0.5),
    HALL = [
      [20.95, -0.9],
      [20.95, -6.7],
      [-6.25, -6.7],
      [-6.25, 2.46],
      ...carc(A0, A1, 14),
      Q(2.1, 22.6),
      Q(8.6, 22.6),
      Q(8.6, 17.6),
      Q(18.4, 17.6),
      Q(18.4, -4),
      [15.66, 4.75],
      [20.95, 4.75],
    ];
  // --- closed wings, four storeys: north, and south-east round the corner. Cream plaster outside, warm cream towards the hall
  const inn = { c: I, style: null },
    b = { under: false, c: W, style: 'concrete', fh: 4.05, ledge: S, top: S, parapet: 0.9 };
  const NW = [
      [-24.9, -20.5],
      [21.1, -20.5],
      [21.05, -6.7],
      [-6.25, -6.7],
      [-6.25, -1.35],
      [-26, -1.35],
    ],
    SE = [[15.66, 4.8], [21, 4.8], [20.9, 9.9], [25.9, 15.1], [-0.1, 40.2], Q(8.6, 28), Q(8.6, 17.6), Q(18.4, 17.6), Q(18.4, -4)];
  bulk(F, NW, -1, Y, { ...b, ledge: null, edge: (p, q) => (p[1] > -7 && q[1] > -7 && p[0] > -7 && q[0] > -7 ? inn : {}) });
  const at = (p, s, w) => {
      const q = Q(s, w);
      return hypot(p[0] - q[0], p[1] - q[1]) < 0.05;
    },
    IN = (p) => at(p, 8.6, 17.6) || at(p, 18.4, 17.6) || at(p, 18.4, -4) || p[0] === 15.66;
  bulk(F, SE, -1, Y, {
    ...b,
    ledge: null,
    edge: (p, q) => (IN(p) && IN(q) ? inn : p[1] > 15 && q[1] > 15 && p[0] + q[0] > 20 ? { style: null } : {}),
  });
  for (const [p, q] of [
    [
      [-24.9, -20.5],
      [21.1, -20.5],
    ],
    [[-0.1, 40.2], Q(8.6, 28)],
  ])
    along(F, p, q, (L) => {
      for (const y of [2.6, 6.65, 10.7, 14.75]) F.box(0, 0.24, y + 0.4, L + 0.3, 0.1, 0.5, S, { no: 'n' });
    });
  // pillars with red-brown feet, tall dark glazed bays between them on the south-east side
  for (const [p, q, gl] of [
    [[25.9, 15.1], [-0.1, 40.2], 1],
    [[20.9, 9.9], [25.9, 15.1], 0],
    [[21, 4.8], [20.9, 9.9], 0],
    [[21.1, -20.5], [21.05, -6.7], 0],
  ])
    along(F, p, q, (L) => {
      const n = max(1, round(L / 4.5)),
        P = L / n;
      for (let i = 0; i <= n; i++) {
        const u = (i / n - 0.5) * L;
        F.box(u, 0.22, -1, 0.62, Y + 1.6, 0.46, W, { no: 'nd' });
        F.box(u, 0.24, -1, 0.7, 2.6, 0.52, FT, { no: 'nd' });
      }
      if (gl)
        for (let i = 0; i < n; i++) {
          const u = ((i + 0.5) / n - 0.5) * L,
            w = P - 1.5;
          F.quad(
            [
              [u - w / 2, 2, 0.03],
              [u + w / 2, 2, 0.03],
              [u + w / 2, 17.6, 0.03],
              [u - w / 2, 17.6, 0.03],
            ],
            [0, 0, 1],
            GL,
            5,
            [
              [0, 0],
              [w, 0],
              [w, 15],
              [0, 15],
            ],
          );
          F.detail(() => {
            for (const x of [-w / 2, 0, w / 2]) F.box(u + x, 0.06, 2, 0.08, 15.6, 0.08, BR, { no: 'nud' });
            for (let y = 2; y < 17.7; y += 2.6) F.box(u, 0.06, y, w, 0.08, 0.08, BR, { no: 'new' });
          });
        }
    });
  // the roof over the hall, and above it the lantern: dark glass, cream steel with round holes, brown louvres
  F.deck(HALL, Y, { t: 0.3, walk: false, holes: [O], c: '#a7a194', k: 'concrete', edge: W, under: '#efe6d2' });
  const O2 = oval(...OC, 8.1, 8.1, 8, 0.5);
  for (let i = 0; i < 8; i++) {
    const a = O2[i],
      b = O2[(i + 1) % 8];
    F.facade(...a, ...b, Y, Y + 3.3, { style: 'glass', c: '#4a5560', fh: 3.3, H: 3.3 });
    F.quad(
      [
        [a[0], Y + 3.3, a[1]],
        [b[0], Y + 3.3, b[1]],
        [OC[0], Y + 4.9, OC[1]],
        [OC[0], Y + 4.9, OC[1]],
      ],
      [((a[0] + b[0]) / 2 - OC[0]) / 13, 0.85, ((a[1] + b[1]) / 2 - OC[1]) / 13],
      '#5b6871',
      17,
      [
        [0, 0],
        [5, 0],
        [2.5, 7],
        [2.5, 7],
      ],
    );
    along(F, a, b, (L) => {
      F.box(0, 0.1, Y + 3.2, L + 0.5, 0.18, 0.5, S);
      F.box(0, -0.45, Y - 0.9, L - 0.2, 1.5, 0.12, BR, { k: 'jaali', no: 'ud' });
    });
    const q = ((i + 0.5) / 8) * 2 * PI + PI / 8;
    F.box(OC[0] + 3.8 * cos(q), OC[1] + 3.8 * sin(q), Y + 2.75, 7.4, 0.34, 0.12, '#e8d9a0', { k: 5, rot: (-q * 180) / PI });
  }
  F.deck(O2, Y + 3.28, { t: 0.03, walk: false, no: 'u', under: '#2f3a42' });
  F.deck(oval(...OC, 2.2, 2.2, 8, 0.5), Y + 2.7, { t: 0.2, walk: false, c: '#e8d9a0', under: '#e8d9a0', edge: '#e8d9a0' });
  for (const v of [-3.6, 13.6]) F.box(4.5, v, Y - 1.05, v < 0 ? 22 : 14, 0.7, 0.16, '#e8d9a0', { k: 5 });
  for (const w of [12.5, 17]) (F.on(...Q(11, w), 0, 43.9) || 0, F.box(0, 0, Y - 1.05, 0.16, 0.7, 14.5, '#e8d9a0', { k: 5 }), F.off());
  for (let i = 0; i < 7; i++) {
    const u = -22 + i * 4;
    F.box(u, -13, Y + 2.6, 0.14, 0.14, 10.4, '#f3f2ee');
    for (const v of [-18, -8]) F.box(u, v, Y, 0.14, 2.7, 0.14, '#f3f2ee', { no: 'd' });
  }
  for (const v of [-18, -13, -8]) F.box(-10, v, Y + 2.74, 24.2, 0.12, 0.14, '#f3f2ee');
  {
    const n = 14;
    for (let j = 0; j < 4; j++)
      for (let i = 0; i < n; i++) {
        const p = (i, j) => {
            const a = (i / n) * 2 * PI,
              b = ((j / 4) * PI) / 2;
            return [0.4 + 3.6 * cos(b) * cos(a), Y + 2.2 * sin(b), 20.1 + 3.6 * cos(b) * sin(a)];
          },
          a = ((i + 0.5) / n) * 2 * PI,
          b = (((j + 0.5) / 4) * PI) / 2;
        F.quad([p(i, j), p(i + 1, j), p(i + 1, j + 1), p(i, j + 1)], [cos(b) * cos(a), sin(b), cos(b) * sin(a)], '#3b444a', 5, [
          [0, 0],
          [1, 0],
          [1, 1],
          [0, 1],
        ]);
      }
  }
  // --- the hall: polished grey-green stone, a lower oval with a beige floor for the bronze globes
  F.deck(HALL, g, { k: 'tile', c: '#94957f', t: 1.8, no: 'd', edge: '#a59a86', holes: [oval(...OC, 4.4, 3.3, 24)] });
  F.deck(oval(...OC, 4.45, 3.35, 24), 0.35, { k: 'mosaic', c: '#cdbb98', t: 1.3, no: 'd' });
  [
    [3.5, 5.2, 0.85, '#7a4f2c'],
    [5.8, 4, 0.65, '#6b4526'],
    [5.6, 5.9, 0.45, '#8a5c34'],
  ].forEach(([u, v, r, c]) => {
    F.col(u, v, 0.35, 0.22, { w: r * 1.3, round: true, c: '#5a5046', k: 'stone' });
    ball(F, u, v, 0.54 + r * 0.96, r, c, 'metal', 16, 9);
  });
  // round orange-yellow columns with dark feet and round seats
  for (const [u, v] of [[-2.6, -0.6], [-2.5, 10.3], [11.6, -1.6], [11.6, 10.6], Q(6.6, 20.6)]) {
    F.col(u, v, g, Y - g - 0.3, { w: 0.78, round: true, c: '#d9962f' });
    F.col(u, v, g, 1.0, { w: 0.92, round: true, c: '#2f4037', k: 'mosaic' });
    F.col(u, v, g, 0.44, { w: 1.9, round: true, c: '#b8894a', k: 'stone' });
  }
  // dark windows in brown frames on four storeys of the hall walls
  const wins = (ys, bay, skip) => (L) => {
    const n = floor(L / bay);
    for (const y of ys)
      for (let i = 0; i < n; i++) {
        const u = (i - (n - 1) / 2) * bay;
        if (skip?.(u, y)) continue;
        const R = (a, b, c, d, z, h, k) =>
          F.quad(
            [
              [u + a, y + c, z],
              [u + b, y + c, z],
              [u + b, y + d, z],
              [u + a, y + d, z],
            ],
            [0, 0, 1],
            h,
            k,
            [
              [0, 0],
              [b - a, 0],
              [b - a, d - c],
              [0, d - c],
            ],
          );
        R(-1.12, 1.12, 0.88, 2.62, 0.02, BR, 0);
        for (const q of [-0.7, 0, 0.7]) R(q - 0.31, q + 0.31, 0.95, 2.55, 0.035, GL, 5);
      }
  };
  along(F, Q(18.4, 17.6), Q(18.4, -4), wins([g, y1, y2, y3, 15.9], 3.1));
  along(F, [20.95, -6.7], [-6.25, -6.7], wins([y1, y2, y3, 15.9], 3.4));
  along(F, Q(8.6, 22.6), Q(8.6, 17.6), wins([y1, y2, y3], 2.6));
  along(F, Q(8.6, 17.6), Q(18.4, 17.6), wins([y2, y3, 15.9], 3.1));
  // --- round terracotta wall, about ten metres high, poster boards at its foot; cream wall with dark windows above it
  {
    const P = carc(A0, A1, 14),
      dr = { 1: 1, 6: 1 };
    for (let i = 0; i < 14; i++) {
      const L = hypot(P[i + 1][0] - P[i][0], P[i + 1][1] - P[i][1]);
      F.wall(...P[i], ...P[i + 1], {
        y: g - 0.8,
        h: RT - g + 0.8,
        t: 0.3,
        k: 3,
        c: TC,
        c1: '#f3f1ea',
        c2: TC,
        holes: dr[i] ? [{ at: L / 2, w: 1.35, y0: 0, h: 3.2 }] : [],
      });
      F.wall(...P[i], ...P[i + 1], { y: RT, h: Y - RT, t: 0.3, c: I, c1: W, c2: I });
    }
    for (const a of [-3.5, 13.5, 40, 55.8]) {
      const [u, v] = cp(a, 10.17);
      F.box(u, v, g + 0.95, 0.05, 1.3, 1.7, '#d9d4c6', { k: 'board', rot: -a, no: 'w' });
    }
    F.wall(-6.25, -1.4, -6.25, 2.5, { y: g - 0.8, h: Y - g + 0.8, t: 0.24, c: I });
    const [u, v] = cp(5, 10.18);
    F.box(u, v, y1, 0.12, 2.3, 1.35, '#6b432a', { k: 'wood', rot: -5, no: 'd' });
    F.detail(() => {
      for (const s of [-0.72, 0.72])
        F.box(u - s * sin(5 * rad), v + s * cos(5 * rad), y1, 0.16, 2.4, 0.1, '#4a2c1d', { k: 'wood', rot: -5 });
    });
    const m = cp(5, 11.2);
    F.unsure('KReSIT: a second hall with black seats behind this door was filmed; it stays shut', ...m, y1 + 1.7);
  }
  // --- first floor: gallery in the north, truss bridge along the round wall, platform with sofas at the south-west glass, curved stair. All one round walk
  const fl = { t: 0.3, k: 'tile', c: '#94957f', edge: ST, under: '#d9d4c8' },
    rl = (P, y, o) => F.rail(P, y, { style: 'bars', h: 1.05, c: '#3f4548', ...o }),
    truss = (P, y) => {
      for (let i = 0; i < P.length - 1; i++) {
        const a = P[i],
          b = P[i + 1],
          L = hypot(b[0] - a[0], b[1] - a[1]);
        along(F, a, b, () => {
          F.box(0, 0, y - 0.95, L, 0.12, 0.12, ST, { k: 5 });
          for (const s of [-1, 1])
            (F.quad(
              [
                [(-L / 2) * s, y - 0.9, 0.02],
                [(-L / 2) * s + 0.12 * s, y - 0.9, 0.02],
                [0.06 * s, y - 0.3, 0.02],
                [-0.06 * s, y - 0.3, 0.02],
              ],
              [0, 0, 1],
              ST,
              5,
              [
                [0, 0],
                [0.1, 0],
                [0.1, 1],
                [0, 1],
              ],
            ),
              F.quad(
                [
                  [(-L / 2) * s, y - 0.9, -0.02],
                  [(-L / 2) * s + 0.12 * s, y - 0.9, -0.02],
                  [0.06 * s, y - 0.3, -0.02],
                  [-0.06 * s, y - 0.3, -0.02],
                ],
                [0, 0, -1],
                ST,
                5,
                [
                  [0, 0],
                  [0.1, 0],
                  [0.1, 1],
                  [0, 1],
                ],
              ));
        });
      }
    };
  const PLT = [
      ...carc(58, 88.6, 4, 10.16),
      Q(2.3, 22.5),
      Q(8.55, 22.5),
      Q(8.55, 17.55),
      Q(14.2, 17.55),
      Q(14.2, 15.2),
      Q(8, 15.2),
      cp(58, 11.95),
    ],
    br = [...carc(A0 + 1.5, 58, 9, 10.16), ...carc(58, -19.8, 9, 11.95)];
  F.slab(-6.1, -6.65, 20.85, -4.3, y1, fl);
  F.deck([[-6.1, -4.32], [-4.0, -4.32], cp(-19.8, 11.95), cp(A0 + 1.5, 10.16)], y1 - 0.01, fl);
  F.deck(br, y1, fl);
  F.deck(PLT, y1 - 0.012, fl);
  for (const y of [y2, y3]) F.slab(-6.1, -6.65, 20.85, -4.3, y, { ...fl, walk: false });
  F.deck(br, y2, { ...fl, walk: false });
  for (const y of [y1, y2, y3]) {
    const e = y === y1;
    rl(
      e
        ? [
            [-4, -4.35],
            [8.6, -4.35],
          ]
        : [
            [-6.1, -4.35],
            [20.8, -4.35],
          ],
      y,
    );
    if (e)
      rl(
        [
          [11.75, -4.35],
          [20.8, -4.35],
        ],
        y,
      );
  }
  for (const y of [y1, y2]) {
    rl(carc(-19.8, 58, 9, 11.9), y);
    truss(carc(-19.8, 58, 9, 11.9), y);
  }
  rl([[-4.05, -4.3], cp(-19.8, 11.9)], y1);
  truss([[-4.05, -4.3], cp(-19.8, 11.9)], y1);
  rl(carc(A0 + 3, 58, 8, 10.3), y2);
  rl([cp(58, 11.9), Q(8, 15.25), Q(11.75, 15.25)], y1);
  truss([Q(8, 15.25), cp(58, 11.9)], y1);
  // straight stair just north of the glass front, up to the gallery
  F.stair(18.9, -3.3, 'W', 1.8, 7.15, g, y1, { k: 'stone', c: '#a9aaa2', rail: 'both', rc: '#3f4548' });
  F.slab(8.6, -4.32, 11.78, -2.4, y1 - 0.012, fl);
  rl(
    [
      [8.65, -4.3],
      [8.65, -2.45],
      [11.7, -2.45],
    ],
    y1,
  );
  // black sofas and a door to the terrace at the south-west glass
  const so = (p, d) => {
    F.on(...p, y1, d);
    F.box(0, 0.04, 0.08, 1.7, 0.34, 0.7, '#1d1e20', { k: 'cloth', solid: true, no: 'd' });
    F.box(0, -0.3, 0.08, 1.7, 0.7, 0.18, '#1d1e20', { k: 'cloth', no: 'd' });
    for (const s of [-1, 1]) F.box(s * 0.8, 0.03, 0.08, 0.16, 0.5, 0.74, '#1d1e20', { k: 'cloth', no: 'd' });
    F.off();
  };
  so(Q(7.95, 20.8), 226);
  so(Q(7.95, 18.8), 226);
  // white curved stair with dark rails under the small dome: ground to first floor open, the flights above closed off
  {
    const c = [0.4, 20.1],
      r0 = 1.5,
      r1 = 3.4,
      f0 = 210,
      n = 24,
      da = 270 / n,
      pt = (a, r) => [c[0] + r * cos(a * rad), c[1] + r * sin(a * rad)],
      WH = '#f3f0e8';
    F.col(...c, g, Y - g - 0.3, { w: 0.5, round: true, c: WH });
    [
      [g, y1],
      [y1, y2],
      [y2, y3],
    ].forEach(([a, b], k) => {
      const n = k ? 12 : 24,
        da = 270 / n,
        h = (b - a) / n;
      for (let i = 0; i < n; i++) {
        const y = a + (i + 1) * h,
          p = f0 + i * da,
          q = p + da + 0.4;
        F.deck([pt(p, r0), pt(p, r1), pt(q, r1), pt(q, r0)], y, {
          t: !k && i < 13 ? y - g : k ? 0.4 : 0.26,
          k: 'stone',
          c: '#b9b8b0',
          edge: WH,
          under: WH,
          walk: !k,
        });
        for (const r of [r0, r1]) {
          const A = pt(p, r),
            B = pt(p + da, r),
            lo = !k && i < 13 ? g : y - h - 0.3,
            s = r === r0 ? -1 : 1,
            m = (p + da / 2) * rad,
            q4 = (e, z) => {
              const D = r + e;
              return F.quad(
                [
                  [...[pt(p, D)[0]], lo + (lo > g ? 0 : 0), pt(p, D)[1]],
                  [pt(p + da, D)[0], lo + (lo > g ? h : 0), pt(p + da, D)[1]],
                  [pt(p + da, D)[0], y + 0.95, pt(p + da, D)[1]],
                  [pt(p, D)[0], y - h + 0.95, pt(p, D)[1]],
                ],
                [cos(m) * z, 0, sin(m) * z],
                WH,
                0,
                [
                  [0, 0],
                  [1, 0],
                  [1, 1],
                  [0, 1],
                ],
              );
            };
          if (r === r1 || i % 2 === 0 || 1) {
            q4(0.05, 1);
            q4(-0.05, -1);
          }
          if (r === r1)
            F.detail(() => {
              const a = pt(p, r - 0.05),
                b = pt(p, r + 0.05),
                c = pt(p + da, r + 0.05),
                d = pt(p + da, r - 0.05),
                e = y - h + 0.98;
              for (const [H, z] of [
                [0.07, 1],
                [0, -1],
              ])
                F.quad(
                  [
                    [a[0], e + H, a[1]],
                    [b[0], e + H, b[1]],
                    [c[0], e + h + H, c[1]],
                    [d[0], e + h + H, d[1]],
                  ],
                  [0, z, 0],
                  '#3b2a20',
                  5,
                  [
                    [0, 0],
                    [0.1, 0],
                    [0.1, 1],
                    [0, 1],
                  ],
                );
              for (const [u, v, z] of [
                [b, c, 1],
                [a, d, -1],
              ])
                F.quad(
                  [
                    [u[0], e, u[1]],
                    [v[0], e + h, v[1]],
                    [v[0], e + h + 0.07, v[1]],
                    [u[0], e + 0.07, u[1]],
                  ],
                  [cos(m) * z, 0, sin(m) * z],
                  '#3b2a20',
                  5,
                  [
                    [0, 0],
                    [1, 0],
                    [1, 0.1],
                    [0, 0.1],
                  ],
                );
            });
          if (!k)
            F.box((A[0] + B[0]) / 2, (A[1] + B[1]) / 2, lo, 0.1, y + 1 - lo, hypot(B[0] - A[0], B[1] - A[1]), '#fff', {
              rot: -(p + da / 2),
              solid: true,
              no: 'udnsew',
            });
        }
      }
      // landing
      F.deck(
        [...Array.from({ length: 7 }, (_, i) => pt(120 + i * 15, r1)), ...Array.from({ length: 7 }, (_, i) => pt(210 - i * 15, r0))],
        b,
        { t: 0.26, k: 'stone', c: '#b9b8b0', edge: WH, under: WH, walk: !k },
      );
      const pr = (a, e, r) => {
        for (let q = a; q < e; q += 15) F.wall(...pt(q, r), ...pt(min(e, q + 15), r), { y: b, h: 0.98, t: 0.1, c: WH });
      };
      pr(120, 210, r0);
      pr(120, k ? 210 : 142, r1);
    });
    F.rail([pt(211, r0), pt(211, r1)], y1, { style: 'pipe', h: 1.05, c: '#3b2a20' });
    F.unsure('KReSIT: the curved stair was filmed; its place under the small dome is inferred', ...pt(196, 3.7), g + 1.6);
    F.unsure('KReSIT: labs, offices and the CSE library upstairs stay shut', ...pt(205, 2.5), y1 + 1.7);
  }
  // --- south-west glass wall: brown frames, doors to the porch, terrace above, half-round balcony (Street View)
  {
    const a = 2.1,
      b = 8.6,
      w = 22.6,
      d = 5.6,
      T = 16.4;
    F.on(...Q(d, w), 0, -46.05);
    const u0 = a - d,
      u1 = b - d;
    F.wall(u0, 0, u1, 0, { y: T, h: Y - T, t: 0.24, c: I });
    F.pane(u0, 0, -1.1, 0, g, T - g);
    F.pane(1.1, 0, u1, 0, g, T - g);
    F.pane(-1.1, 0, 1.1, 0, g + 2.5, T - g - 2.5);
    for (const u of [u0 + 0.08, -2.3, -1.1, 1.1, 2.05, u1 - 0.08]) F.box(u, 0, g, 0.12, T - g, 0.16, BR, { k: 5, no: 'ud' });
    for (const y of [2.5, 3.6, 6.2, 7.5, 10, 11.4, 14, 15.5]) F.box((u0 + u1) / 2, 0, g + y, b - a, 0.12, 0.16, BR, { k: 5, no: 'ew' });
    F.slab(u0, 0.12, u1, 3.0, y1, { t: 0.24, walk: false, c: '#bdb6a8', edge: W, under: '#efe9da' });
    F.rail(
      [
        [u0 + 0.05, 0.2],
        [u0 + 0.05, 2.95],
        [u1 - 0.05, 2.95],
        [u1 - 0.05, 0.2],
      ],
      y1,
      { style: 'pipe', h: 1, c: '#7b8184' },
    );
    const B = [];
    for (let i = 0; i <= 10; i++) B.push([-0.25 + 2.7 * cos((i / 10) * PI), 0.1 + 2.4 * sin((i / 10) * PI)]);
    F.deck(B, y2, { t: 0.22, walk: false, c: '#bdb6a8', edge: W, under: W });
    F.off();
    for (let i = 0; i < 10; i++) {
      const q = (p) => {
        const an = -46.05 * rad,
          [u, v] = p,
          o = Q(d, w);
        return [o[0] + u * cos(an) + v * sin(an), o[1] - u * sin(an) + v * cos(an)];
      };
      along(F, q(B[i]), q(B[i + 1]), (L) => F.box(0, 0, y2, L + 0.04, 0.95, 0.12, W));
    }
  }
  // porch strip along the south-west edge: stone floor, five steps at its west end, low ridged roof on posts, green mesh on a stone wall
  const CH = [[-25.75, 9.5], Q(-2.1, 25.4)];
  F.deck(
    [[-24.9, 10.6], Q(-2.1, 25.4), ...carc(118, 90, 4, 10.1), Q(2.1, 22.6), Q(8.6, 22.6), Q(8.6, 28.6), Q(-9.4, 28.6), Q(-9.4, 25.5)],
    g,
    { k: 'stone', c: '#b9a88f', t: 1.9, no: 'd', edge: '#8f8374' },
  );
  F.stair(...Q(-10.9, 27.05), 43.95, 2.9, 1.52, 0.1, g, { k: 'stone', c: '#8f8a80', foot: 0.6 });
  {
    const s0 = -8.4,
      s1 = 5.1,
      wa = 25.75,
      wb = 28.75,
      P = (s, w, y) => {
        const q = Q(s, w);
        return [q[0], y, q[1]];
      },
      m = (wa + wb) / 2,
      up = (A, B, ya, yb, n) => {
        for (const z of [1, -1])
          F.quad(
            [
              P(s0, A, ya + (z > 0 ? 0.1 : 0)),
              P(s1, A, ya + (z > 0 ? 0.1 : 0)),
              P(s1, B, yb + (z > 0 ? 0.1 : 0)),
              P(s0, B, yb + (z > 0 ? 0.1 : 0)),
            ],
            [n * -0.72 * 0.3 * z, 0.95 * z, n * 0.69 * 0.3 * z],
            z > 0 ? '#a8553a' : '#efe9da',
            z > 0 ? 17 : 0,
            [
              [0, 0],
              [13.5, 0],
              [13.5, 1.6],
              [0, 1.6],
            ],
          );
      };
    up(wa, m, 3.6, 4.15, -1);
    up(m, wb, 4.15, 3.6, 1);
    for (const w of [wa, wb]) {
      const a = Q(s0, w),
        b = Q(s1, w);
      along(F, w === wa ? a : b, w === wa ? b : a, (L) => F.box(0, 0, 3.5, L, 0.2, 0.1, W));
    }
    addBlock({ ring: F.ring([Q(s0, wa), Q(s1, wa), Q(s1, wb), Q(s0, wb)]), y0: F.h(3.6), y1: F.h(4) });
    for (const s of [-8, -3.7, 0.6, 4.8]) F.col(...Q(s, 28.25), g, 2.8, { w: 0.32, round: true, c: W });
    for (const s of [-6, 0]) F.tube(...Q(s, 27.2), 3.5, 'E', { p: 0.5 });
  }
  {
    const fence = (a, b) => {
      F.wall(...a, ...b, { y: -1.1, h: 2.3, t: 0.3, k: 'rock', c: '#a08f78' });
      F.sheer(a, b, 1.2, 1.3, '#3b7a49', 'mesh', { solid: true });
      const L = hypot(b[0] - a[0], b[1] - a[1]),
        n = max(1, round(L / 2.4));
      for (let i = 0; i <= n; i++)
        F.box(a[0] + ((b[0] - a[0]) * i) / n, a[1] + ((b[1] - a[1]) * i) / n, 1.2, 0.06, 1.35, 0.06, '#2f6440', { no: 'd' });
    };
    fence(Q(-9.3, 28.75), Q(8.6, 28.75));
  }
  // --- east front: tall glass wall in brown frames between slanting walls with dark glazing, blue name board, wide granite steps
  const EV = 1.7;
  F.wall(20.95, -6.7, 20.95, -0.9, {
    y: -1,
    h: Y + 1.9,
    t: 0.24,
    c: W,
    c1: W,
    c2: W,
    holes: [
      [g, 3],
      [5.4, 2.4],
      [9.3, 2.4],
      [13.1, 2.4],
    ].map(([y, h]) => ({ at: 2.9, w: 3.4, y0: y + 1.6, h: h - 0.5 })),
  });
  for (const [y, h] of [
    [g + 0.6, 2.5],
    [6, 1.9],
    [9.9, 1.9],
    [13.7, 1.9],
  ])
    F.box(20.95, -3.8, y, 0.08, h, 3.4, GL, { k: 5, no: 'ud' });
  F.box(21, EV, 13.2, 0.3, Y + 0.9 - 13.2, 5.22, W);
  F.wall(20.95, 4.3, 20.95, 4.85, { y: -1, h: Y + 1.9, t: 0.24, c: W });
  F.wall(20.95, -0.9, 20.95, 4.3, { y: -1, h: g + 1, t: 0.22, c: W });
  F.pane(20.95, EV - 2.6, 20.95, EV - 1.1, g, 12.4);
  F.pane(20.95, EV + 1.1, 20.95, EV + 2.6, g, 12.4);
  F.pane(20.95, EV - 1.1, 20.95, EV + 1.1, g + 2.4, 10);
  for (const v of [-2.56, -1.1, 0, 1.1, 2.56]) F.box(20.95, EV + v, v ? g : g + 2.4, 0.16, v ? 12.4 : 10, 0.12, BR, { k: 5, no: 'ud' });
  for (const y of [2.4, 4.3, 7, 7.9, 10.4, 12.3]) F.box(20.95, EV, g + y, 0.16, 0.12, 5.2, BR, { k: 5, no: 'ns' });
  for (const [v, s] of [
    [EV - 2.8, -1],
    [EV + 2.8, 1],
  ]) {
    F.box(22, v + s * 0.55, -1, 2.3, 13.6, 0.3, W, { k: 'concrete', rot: s * 24, solid: true, block: true, no: 'd' });
    F.box(22.05, v + s * 0.38, 2.6, 1.7, 9.4, 0.06, '#1d2327', { k: 5, rot: s * 24 });
  }
  F.sign(
    'संगणक विज्ञान एवं अभियांत्रिकी विभाग\nकंवल रेखी भवन\nDEPARTMENT OF COMPUTER SCIENCE AND ENGINEERING\nKANWAL REKHI BUILDING'.replace(
      /\\\n/g,
      '\n',
    ),
    21.12,
    EV,
    g + 2.55,
    3.6,
    1.05,
    'E',
    { bg: '#2746b0' },
  );
  F.stair(23.55, EV, 'W', 4.1, 2.5, 0.12, g, { k: 'mosaic', c: '#a39c95', foot: 0.6, rise: 0.14 });
  // ---- F. C. Kohli Auditorium behind the round wall: brown seats with yellow wood arms in curved rows, one middle aisle, low curved platform, white panels, an octagon in the ceiling
  {
    const V = 7.2,
      AC_ = (r, q) => [-3.6 - r * cos((q * PI) / 180), V + r * sin((q * PI) / 180)],
      ar = (r, a, b, n = 10) => Array.from({ length: n + 1 }, (_, i) => AC_(r, a + ((b - a) * i) / n)),
      R0 = 9.4,
      dr = 1.0,
      N = 11,
      FR = (i) => R0 - 0.55 + i * dr,
      LV = (i) => g + 0.2 * i,
      YW = '#d6a23e',
      BN = '#5b3d2f',
      CP = '#6b5a55',
      WP = '#f3f1ea',
      DW = '#5b3422';
    // free room of the hall: north wall, round wall in the south-east, slanting wall to the porch, outer wall in the west
    const ok = (u, v) => v > -1.0 && u > -25.6 && -0.7197 * u + 0.6943 * v < 25.1 && (v < 12 || u < -19 || hypot(u + 15, v - V) < 9.7),
      lim = (r, s) => {
        let q = 0;
        while (q < 75 && ok(...AC_(r, s * (q + 0.5)))) q += 0.5;
        return q;
      },
      E = [-1, 1].map((s) => Array.from({ length: N + 2 }, (_, i) => (i ? lim(FR(i), s) : 0))),
      EL = (i, s) => min(E[s < 0 ? 0 : 1][i] + 0.8, 80);
    const FLOOR = [[-8.35, -1.3], [-26, -1.3], [-25.75, 9.5], Q(-2.1, 25.4), ...carc(118, 48, 8, 9.9)],
      w0 = { y: -1, h: RT + 1, t: 0.3 };
    F.deck(FLOOR, g, { k: 'cloth', c: '#8b8178', t: 1.8, no: 'd' });
    F.deck([[-8.35, -1.3], [-6.3, -1.3], [-6.3, 2.5], ...carc(-28, 48, 8, 9.9)], g + 0.01, { k: 'tile', c: '#9a958c', t: 1.8, no: 'd' });
    for (let i = 1; i <= N; i++) {
      const a = FR(i),
        b = i < N ? FR(i + 1) + 0.02 : a + 2.6,
        j = min(i + 1, N);
      const outr = i < N ? ar(b, EL(j, 1), -EL(j, -1)) : [Q(-11.35, 25.2), [-25.85, 9.2], [-25.85, -1.2]];
      F.deck([...ar(a, -EL(i, -1), EL(i, 1)), ...outr], LV(i), { t: 0.7, k: 'cloth', c: CP, edge: '#3f3330', no: 'd' });
    }
    F.wall(-26, -1.35, -25.8, 9.6, { ...w0, c1: W, c2: WP, holes: [{ at: 7.2, w: 3.2, y0: 5.4, h: 1.6 }] });
    F.pane(-25.9, 4.25, -25.85, 7.45, 4.4, 1.6, { thru: true });
    F.wall(-25.85, 9.45, ...Q(-2.1, 25.4), { ...w0, c1: W, c2: WP });
    {
      const P = carc(118, 90, 4);
      for (let i = 0; i < 4; i++) F.wall(...P[i], ...P[i + 1], { ...w0, k: 3, c: TC, c1: TC, c2: '#f3f1ea' });
    }
    F.box(-17.2, -1.28, g, 17.4, RT - g, 0.1, WP, { no: 'ndu' });
    F.detail(() => {
      for (let i = 0; i < N; i++) {
        const r = R0 + i * dr,
          y = LV(i),
          k = 57.3 / r;
        for (const s of [-1, 1]) {
          const e = min(lim(r - 0.5, s), lim(r + 0.45, s)) - 1.2 * k,
            a = 0.62 * k,
            L = (e - a) / k,
            n = floor(L / 0.56);
          if (n < 1) continue;
          const w = min((e - a) / n, 0.6 * k);
          for (let j = 0; j <= n; j++) {
            const q = s * (a + j * w),
              [u, v] = AC_(r, q);
            F.box(u, v, y, 0.09, 0.62, 0.42, YW, { k: 'wood', rot: 90 + q, no: 'd' });
          }
          for (let j = 0; j < n; j++) {
            const q = s * (a + (j + 0.5) * w),
              [u, v] = AC_(r, q),
              [u1, v1] = AC_(r + 0.24, q);
            F.box(u, v, y + 0.36, 0.48, 0.12, 0.44, BN, { k: 'cloth', rot: 90 + q, no: 'dn' });
            F.box(u1, v1, y + 0.36, 0.48, 0.58, 0.1, BN, { k: 'cloth', rot: 90 + q, no: 'd' });
          }
          F.kohli = (F.kohli || 0) + n;
          const E1 = a + n * w,
            m = max(1, round(n / 4));
          for (let j = 0; j < m; j++) {
            const q = s * (a + ((E1 - a) * (j + 0.5)) / m),
              [u, v] = AC_(r + 0.08, q);
            F.box(u, v, y, (n * w) / k / m, 0.94, 0.56, '#fff', { rot: 90 + q, solid: true, no: 'udnsew' });
          }
        }
      }
    });
    // yellow front with three white boards and a brown door at each end; long desk on the platform; two tiers of orange curtains with a clock between them on the left
    F.wall(-8.3, -1.35, -8.3, 14.75, {
      y: g,
      h: RT - g,
      t: 0.18,
      c: WP,
      c1: WP,
      c2: '#efe9dc',
      holes: [-5.1, 5.1].map((d) => ({ at: V + d + 1.35, w: 1.15, h: 2.3 })),
    });
    for (const [a, b] of [[-4.45, 4.45]]) F.box(-8.41, V, g, 0.06, 2.75, b - a, YW, { k: 'wood', no: 'de' });
    for (const s of [-1, 1]) {
      F.box(-8.41, V + s * 6.1, g, 0.06, 2.75, 0.7, YW, { k: 'wood', no: 'de' });
      F.box(-8.41, V + s * 5.1, g + 2.3, 0.06, 0.45, 1.3, YW, { k: 'wood', no: 'de' });
      for (const e of [-0.62, 0.62]) F.box(-8.3, V + s * 5.1 + e, g, 0.28, 2.36, 0.09, DW, { k: 'wood', no: 'd' });
      F.box(-7.75, V + s * 5.74, g, 1.05, 2.25, 0.05, DW, { k: 'wood', solid: true, no: 'd' });
    }
    for (const v of [V - 2.9, V, V + 2.9]) F.box(-8.47, v, g + 1.2, 0.05, 1.2, 2.1, '#f7f8f6', { no: 'e' });
    for (const [r, q, h] of [
      [7.75, 32.5, 0.15],
      [7.4, 32.5, 0.3],
    ])
      F.deck([...ar(r, -q, q, 8), [-8.42, V + r * sin(q * rad)], [-8.42, V - r * sin(q * rad)]], g + h, {
        t: h,
        k: 'cloth',
        c: '#8d2f33',
        edge: '#5b1f22',
        no: 'd',
      });
    F.box(-10.3, V, g + 0.3, 0.75, 0.98, 5.2, YW, { k: 'wood', solid: true, no: 'd' });
    F.box(-10.2, V + 3.35, g + 0.3, 0.6, 1.2, 0.6, YW, { k: 'wood', solid: true, no: 'd' });
    F.chair(-9.3, V + 0.6, g + 0.3, 'W', { c: '#6d1f2c' });
    F.detail(() => {
      for (let i = 0; i < 4; i++) {
        if (i === 0) continue;
        F.box(-11.2 - i * 3.9, -1.2, 3.4, 3.3, 3.9, 0.08, '#faf9f5', { no: 'n' });
        for (let j = -2; j <= 2; j++) F.box(-11.2 - i * 3.9 + j * 0.66, -1.14, 3.4, 0.03, 3.9, 0.02, '#c9b48a', { no: 'ud' });
      }
    });
    for (const y of [2.7, 5.4]) F.box(-11.6, -1.1, y, 3.4, 2.1, 0.14, '#c8511f', { k: 'cloth', no: 'n' });
    F.box(-11.6, -1.14, 4.88, 0.44, 0.44, 0.06, '#f7f7f4');
    F.box(-11.6, -1.1, 4.94, 0.32, 0.32, 0.04, '#23262a');
    for (const u of [-14, -20.5]) F.col(u, -0.95, g, y2 - g, { w: 0.6, c: WP });
    const oc = oval(-16, V, 4.6, 4.6, 8, 0.5);
    F.deck(FLOOR, 7.7, { t: 0.12, no: 'u', walk: false, under: '#f4f2ec', holes: [oc], edge: '#f8f6f0' });
    F.deck(oval(-16, V, 4.9, 4.9, 8, 0.5), 8.4, { t: 0.03, no: 'u', walk: false, under: '#faf8f2' });
    for (let i = 0; i < 8; i++) F.wall(...oc[i], ...oc[(i + 1) % 8], { y: 7.6, h: 0.85, t: 0.1, c: '#f6f4ee' });
    F.detail(() => {
      for (let i = 0; i < 8; i++) {
        const a = oc[i],
          b = oc[(i + 1) % 8];
        F.box(
          ((a[0] + b[0]) / 2) * 0.985 - 16 * 0.015,
          ((a[1] + b[1]) / 2) * 0.985 + V * 0.015,
          7.8,
          hypot(b[0] - a[0], b[1] - a[1]) * 0.8,
          0.06,
          0.12,
          '#fff6e0',
          { k: 'lamp', rot: (atan2(-(b[1] - a[1]), b[0] - a[0]) * 180) / PI },
        );
      }
    });
    F.deck([[-8.35, -1.3], [-6.3, -1.3], [-6.3, 2.5], ...carc(-28, 48, 8, 9.9)], 4.4, { t: 0.1, no: 'u', walk: false, under: '#efece4' });
    // fan roof: ribs from the middle of the round wall outwards
    const RF = [[-6.3, -1.35], [-26, -1.35], [-25.75, 9.5], Q(-2.1, 25.4), ...carc(118, -28, 12)];
    F.deck(RF, RT, { t: 0.3, walk: false, k: 'concrete', c: '#b5ae9f', edge: W, no: 'd' });
    for (let q = -26; q <= 26; q += 6.5) {
      const m = AC_(13.6, q);
      F.box(...m, RT, 17, 0.5, 0.35, '#cfc7b6', { rot: q + 0, no: 'd' });
    }
    for (const u of [-11, -16, -21]) for (const v of [V - 5, V, V + 5]) if (ok(u, v)) F.glow(u, v, u < -20 ? 6.4 : 5.6, 8.5, 1.15);
    for (const v of [0.6, V, 12.6]) F.tube(-7.2, v, 4.28, 'S', { w: 0.3, p: 0.6, r: 5 });
    F.unsure('F. C. Kohli Auditorium: photos are clear, its place in KReSIT is inferred from the roof', -6.9, 3.6, g + 1.6);
  }
  for (const u of [-3, 2, 7, 12, 17]) F.tube(u, -5.5, y1 - 0.32, 'E', { p: 1, r: 8 });
  for (const [u, v, y] of [
    [-3, 3, 8],
    [4.5, 4.7, 5],
    [4.5, 4.7, 12],
    [12, 1.7, 7],
    [17.5, 1.7, 5],
    [6, 13, 7],
    [-4, 13, 5],
    [-4, 13, 13],
    [-8, 19, 7],
    [1, 13, 14],
  ])
    F.glow(u, v, y, 11, 0.75);
  for (const u of [3, 12]) F.tube(u, -5.5, y2 - 0.32, 'E', { p: 0.7 });
  F.tube(...Q(5, 20.2), y1 - 0.34, 'E', { p: 0.8 });
  // --- notes and people
  F.unsure('Badlu canteen: only on the map, no picture found, so it stays shut', -26.6, 8.3, 1.6);
  F.unsure('KReSIT: wood drum with palms was filmed, place unknown, not built', 13.4, 8.2, g + 1.6);
  F.unsure('KReSIT: the glass wall in the south-west was filmed; width and exact place are inferred', ...Q(3.6, 21.6), g + 1.6);
  F.person(9.4, -0.7, g, 'W', 'b', {
    say: [
      'Aaj Thursday hai? Main Tuesday ko CS lab mein ek bug theek karne gaya tha. || Is it Thursday? I went into the CS lab on Tuesday to fix one bug.',
      'Pichhle commit ke baad se suraj nahi dekha. Abhi bhi peela hai? || I have not seen the sun since the last commit. Is it still yellow?',
      'Meri machine pe chalta hai. Machine teesri manzil pe hai, neeche nahi la sakta. || It works on my machine. My machine is on the third floor and I may not carry it down.',
    ],
  });
  F.person(2.3, 0.4, g, 20, 'g', {
    say: [
      'Sab globes pe milte hain. Matlab kya hai, kisi ko nahi pata. || Everybody meets at the globes. Nobody knows what they stand for.',
      'Meri theory: bada wala project hai, chhota wala bacha hua time. || My theory: the big one is the project, the small one is the time left.',
    ],
  });
  F.entrance(21.2, EV, 'E', 3.2);
  F.arrive('KReSIT', 27.4, EV, 0.2, 'W');
  F.arrive('KReSIT Globes', -0.1, 0.1, g, 40);
  F.arrive('Badlu Canteen, KReSIT', -29.4, 8.6, 0.16, 'E');
}

// ---------------------------------------------------------------- Victor Menezes Convention Centre
// Built from the architect's floor plans (a student's case study shows them) and the photos on iitb.ac.in. The plan is turned: its left is our NORTH, its foot our WEST.
// Levels as printed: ground 101.10, first 105.60, terrace 110.40, second 110.70. u east, v south; the oval hall stands on the east side.
function hood(F, u, y, w = 1.5, h = 2.8, c = '#8b97a4', glass = true) {
  if (glass)
    F.quad(
      [
        [u - w / 2, y, 0.03],
        [u + w / 2, y, 0.03],
        [u + w / 2, y + h, 0.03],
        [u - w / 2, y + h, 0.03],
      ],
      [0, 0, 1],
      '#27323a',
      5,
      [
        [0, 0],
        [w, 0],
        [w, h],
        [0, h],
      ],
    );
  for (const s of [-1, 0, 1]) if (glass || s) F.box(u + (s * w) / 2, 0.33, y + 0.1, 0.07, h - 0.1, 0.62, c, { k: 'metal', no: 'nuds' });
  F.box(u, 0.4, y + h, w + 0.16, 0.09, 0.8, c, { k: 'metal', no: 'new' });
  F.detail(() => {
    F.box(u, 0.8, y + h - 0.22, w + 0.16, 0.24, 0.07, c, { k: 'metal', no: 'd' });
    if (glass) for (const q of [0.3, 0.62]) F.box(u, 0.28, y + h * q, w, 0.06, 0.5, c, { k: 'metal', no: 'new' });
  });
}
const rct = (a, b, c, d) => [
    [a, b],
    [c, b],
    [c, d],
    [a, d],
  ],
  flat = (F, ring, y, c, k = 'tile', o = {}) => F.deck(ring, y, { t: 0.012, k, c, walk: false, no: 'd', ...o });
// glass in a wall opening, with its frame: stops you
const lite = (F, a, b, y, h, nu = 2, nv = 2, c = '#f1efe8') => {
  F.pane(...a, ...b, y, h);
  const L = hypot(b[0] - a[0], b[1] - a[1]),
    rot = (atan2(b[0] - a[0], b[1] - a[1]) * 180) / PI;
  F.detail(() => {
    for (let i = 0; i <= nu; i++)
      F.box(a[0] + ((b[0] - a[0]) * i) / nu, a[1] + ((b[1] - a[1]) * i) / nu, y, 0.09, h, 0.07, c, { rot, no: 'ud' });
    for (let j = 0; j <= nv; j++)
      F.box((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, y + ((h - 0.07) * j) / nv, 0.09, 0.07, L, c, { rot, no: 'ns' });
  });
};
const sofa = (F, u, v, y, dir, w = 1.7, c = '#ece5d2') => {
  F.on(u, v, y, dir);
  F.box(0, 0.05, 0.08, w, 0.34, 0.72, c, { k: 'cloth', no: 'd', solid: true });
  F.box(0, -0.32, 0.08, w, 0.72, 0.2, c, { k: 'cloth', no: 'd' });
  for (const s of [-1, 1]) F.box(s * (w / 2 - 0.09), 0.03, 0.08, 0.18, 0.52, 0.78, c, { k: 'cloth', no: 'd' });
  F.off();
};
const OV = (t, d = 0) => {
  const r = (t * PI) / 180;
  return [10.3 - (11.9 + d) * cos(r), 7.1 + (18.4 + d) * sin(r)];
}; // the oval: 0 = west (foyer), -90 = north, 90 = south, 180 = behind the stage
const AR = (r, q, c = 35) => {
    const a = (q * PI) / 180;
    return [c - r * cos(a), 7.1 + r * sin(a)];
  },
  arcs = (r, a, b, n = 8, c = 35) => Array.from({ length: n + 1 }, (_, i) => AR(r, a + ((b - a) * i) / n, c)); // seat rows: circles round a point in front of the stage
const inHall = (u, v, m = 0.2) =>
    ((u - 10.3) / (11.9 - m)) ** 2 + ((v - 7.1) / (18.4 - m)) ** 2 < 1 && u + Math.abs(v - 7.1) < 29.35 - m * 1.41,
  edgeQ = (r) => {
    let q = 0;
    while (q < 80 && inHall(...AR(r, q + 0.25))) q += 0.25;
    return q;
  };
const HR = (i) => (i < 6 ? 21.15 + 1.21 * i : 28.9 + 1.2 * (i - 6)),
  HF = (i) => (i > 10 ? 34.3 : HR(i) - 0.6),
  HL = (i) => (i < 6 ? 0.3 + 0.25 * i : i > 10 ? 4.8 : 2.1 + 0.55 * (i - 6)); // row lines, front edges, levels: 6 rows, cross aisle, 5 rows, platform at first-floor level

function vmccHall(F) {
  // the 389-seat auditorium
  const WD = '#cfa46a',
    WD2 = '#b98a52',
    RD = '#8e3026',
    CP = '#6f6154',
    g = 0.3,
    e = (i) => edgeQ(HF(i)),
    st = (a, b, ea, eb, y, o = {}) =>
      F.deck([...arcs(a, -ea, ea, 14), ...arcs(b, eb, -eb, 14)], y, { t: 0.6, k: 'cloth', c: CP, edge: '#4a3f36', no: 'd', ...o });
  F.deck([...arcs(HF(1), -e(1), e(1), 14), [20.7, 15.75], [20.7, -1.55]], g, { t: 1.2, k: 'cloth', c: CP, no: 'd' });
  for (let i = 1; i < 11; i++) st(HF(i), HF(i + 1) + 0.02, e(i), e(i + 1), HL(i));
  {
    const q = edgeQ(34.3),
      P = AR(34.3, q),
      t = (atan2((P[1] - 7.1) / 18.4, -(P[0] - 10.3) / 11.9) * 180) / PI;
    F.deck([...arcs(34.3, -q, q, 14), ...Array.from({ length: 15 }, (_, i) => OV(t - (2 * t * i) / 14, 0.12))], 4.8, {
      t: 0.6,
      k: 'cloth',
      c: CP,
      edge: '#4a3f36',
    });
  }
  // half steps in the four aisles
  for (let i = 1; i < 12; i++) {
    const d = HL(i) - HL(i - 1),
      n = d > 0.3 ? 2 : 1,
      r = HF(i),
      E = edgeQ(r - 0.5) - 0.4;
    for (const s of [-1, 1])
      for (const [m, w] of [
        [11.3, ((i < 7 ? 0.62 : 1.0) / r) * 57.3],
        [E - (0.5 / r) * 57.3, (0.48 / r) * 57.3],
        ...(i > 6 && i < 11 && s > 0 ? [[0, (0.5 / r) * 57.3]] : []),
      ])
        for (let j = 0; j < n; j++) {
          const b = r - 0.28 * (n - 1 - j),
            a = b - 0.29;
          F.deck([...arcs(a, s * (m - w), s * (m + w), 1), ...arcs(b, s * (m + w), s * (m - w), 1)], HL(i - 1) + (d * (j + 1)) / (n + 1), {
            t: (d * (j + 1)) / (n + 1) + 0.01,
            k: 'cloth',
            c: '#7d6e60',
            edge: '#c9b48a',
            no: 'd',
          });
        }
  }
  // seats: blue cushions in dark red-brown wood
  const B = '#2f74b3',
    SH = '#5e2a1c';
  let count = 0;
  F.detail(() => {
    for (let i = 0; i < 11; i++) {
      const r = HR(i),
        y = HL(i),
        E = Math.min(edgeQ(r + 0.4), edgeQ(r - 0.4)),
        k = 57.3 / r;
      const g2 = i < 6 ? 0.66 : 1.05,
        mid = i > 5 && i < 10;
      for (const [a, b, s] of [
        [-E + 1.0 * k, -11.3 - g2 * k, 1],
        ...(mid
          ? [
              [-0.55 * k - 3.3 * k, -0.55 * k, 0],
              [0.55 * k, 0.55 * k + 3.3 * k, 0],
            ]
          : [[-11.3 + g2 * k, 11.3 - g2 * k, 0]]),
        [11.3 + g2 * k, E - 1.0 * k, 1],
      ]) {
        if (!i && s) continue;
        const n = mid && !s ? 5 : floor((b - a) / k / 0.655);
        if (n < 2) continue;
        count += n;
        const w = (b - a) / n;
        for (let j = 0; j < n; j++) {
          const q = a + (j + 0.5) * w,
            [u, v] = AR(r, q),
            [u1, v1] = AR(r + 0.25, q),
            rot = 90 + q;
          F.box(u, v, y + 0.36, 0.5, 0.11, 0.44, B, { k: 'cloth', rot, no: 'dn' });
          F.box(u1, v1, y + 0.4, 0.52, 0.62, 0.09, B, { k: 'cloth', rot, no: 'd', cn: SH, cu: SH });
          F.box(u, v, y, 0.5, 0.36, 0.34, SH, { k: 'wood', rot, no: 'udn' });
        }
        const m = max(1, round(n / 5));
        for (let j = 0; j < m; j++) {
          const q = a + ((b - a) * (j + 0.5)) / m,
            [u, v] = AR(r + 0.1, q);
          F.box(u, v, y, (b - a) / k / m, 0.95, 0.56, '#fff', { rot: 90 + q, solid: true, no: 'udnsew' });
        }
      }
    }
  });
  F.seatsCount = count;
  // low wall with a brass rail in front of the upper rows
  {
    const r = 28.27,
      E = edgeQ(r),
      k = 57.3 / r;
    for (const [a, b, n] of [
      [-E + 1 * k, -11.3 - 1.05 * k, 3],
      [-11.3 + 1.05 * k, -0.6 * k, 3],
      [0.6 * k, 11.3 - 1.05 * k, 3],
      [11.3 + 1.05 * k, E - 1 * k, 3],
    ]) {
      const P = arcs(r, a, b, n);
      for (let j = 0; j < n; j++) F.wall(...P[j], ...P[j + 1], { y: 1.55, h: 1.0, t: 0.1, c: WD, k: 'wood' });
      F.rail(P, 2.55, { style: 'pipe', h: 0.38, c: '#c9a24a' });
    }
  }
  for (let i = 6; i < 11; i++)
    for (const s of [-1, 1]) {
      const a = HF(i),
        b = HF(i + 1),
        q = 11.3 - (1.0 * 57.3) / a,
        q1 = 11.3 - (1.0 * 57.3) / b;
      F.wall(...AR(a, s * q), ...AR(b, s * q1), { y: HL(i) - 0.1, h: 1.02, t: 0.1, c: '#dcb35f', k: 'wood' });
    }
  // walls: light wood panels, slanting towards the stage; red panels round the back
  const w = { y: g, h: 9, t: 0.2, k: 'wood', c: WD, c1: WD, c2: '#ece8df' };
  F.wall(20.7, -1.45, 11.5, -10.65, { ...w, c1: '#ece8df', c2: WD, holes: [{ at: 3.04, w: 1.6, h: 2.3 }] });
  F.wall(20.7, 15.65, 11.5, 24.85, w);
  F.wall(20.75, -1.6, 20.75, 15.8, w);
  F.box(18.4, 17.8, g, 0.06, 2.3, 1.6, '#4b2a1c', { k: 'wood', rot: -45, no: 'd' });
  for (let t = -56; t < 56; t += 8) {
    const a = OV(t, -0.24),
      b = OV(t + 7.7, -0.24),
      m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2],
      L = hypot(b[0] - a[0], b[1] - a[1]),
      rot = (atan2(b[0] - a[0], b[1] - a[1]) * 180) / PI,
      door = Math.abs(Math.abs(t + 3.85) - 24.4) < 6.5;
    F.box(...m, door ? 7.5 : 6.0, 0.06, door ? 1.6 : 3.1, L, RD, { k: 'cloth', rot, no: 'w' });
  }
  // slatted wood on the slanting walls, red panels with speakers at both ends of the stage wall
  F.detail(() => {
    for (const s of [-1, 1])
      for (let q = 5.2; q < 11.6; q += 0.32)
        F.box(20.7 - q * 0.7071 - 0.1, 7.1 + s * (8.55 + q * 0.7071) - s * 0.1, 1.2, 0.09, 5.6, 0.07, '#8f5f35', {
          k: 'wood',
          rot: s * 45,
          no: 'd',
        });
  });
  for (const v of [-0.35, 14.55]) {
    F.box(20.58, v, 1.05, 0.1, 5.4, 1.75, RD, { k: 'cloth', no: 'ed' });
    F.box(20.4, v, 4.2, 0.3, 1.15, 0.36, '#17181a', { k: 'cloth' });
  }
  // projection room at the back in slate-blue panels, over the doors' level
  F.box(-0.2, 7.2, 4.8, 1.7, 4.4, 7.2, '#3d4756', { solid: true, block: true, no: 'd' });
  F.detail(() => {
    for (let i = 0; i <= 6; i++) F.box(0.66, 3.6 + i * 1.2, 4.8, 0.02, 4.4, 0.05, '#2b333e', { no: 'wud' });
  });
  F.box(0.68, 7.2, 6.3, 0.05, 0.9, 3.4, '#15181b', { k: 5, no: 'w' });
  // stage with lectern, long table, three boards
  F.deck([...arcs(15.3, -33.5, 33.5, 12, 31.7), [20.66, 15.5], [20.66, -1.3]], 1.05, {
    t: 0.85,
    k: 'wood',
    c: WD2,
    edge: '#8a5a34',
    no: 'd',
  });
  for (const s of [-1, 1])
    F.slab(16.9, 7.1 + s * 6.5 - 0.7, 18.1, 7.1 + s * 6.5 + 0.7, 0.68, { t: 0.5, k: 'wood', c: WD2, edge: '#8a5a34' });
  for (const [v, c] of [
    [3.1, '#eef0ee'],
    [7.1, '#2f6350'],
    [11.1, '#eef0ee'],
  ]) {
    F.box(20.6, v, 2.0, 0.06, 1.7, 3.3, '#8a5a34', { k: 'wood', no: 'e' });
    F.box(20.56, v, 2.08, 0.04, 1.54, 3.14, c, { k: c > '#d' ? 0 : 'board', no: 'e' });
  }
  F.table(18.9, 7.1, 1.05, 0.75, 3.4, { h: 0.76, block: true, c: '#c99a58', cl: '#b98a52' });
  for (const v of [6, 7.1, 8.2]) F.chair(19.7, v, 1.05, 'W', { c: '#1f2226' });
  F.box(18.2, 12.2, 1.05, 0.6, 1.15, 0.6, '#6b351f', { k: 'wood', solid: true, no: 'd' });
  // white ceiling with curved light coves
  for (const r of [17.5, 20.6, 23.7, 26.8, 29.9]) {
    const E = min(26, edgeQ(r) - 4),
      P = arcs(r, -E, E, 12),
      Q = arcs(r + 0.34, -E, E, 12);
    F.detail(() => {
      for (let j = 0; j < 12; j++)
        F.quad(
          [P[j], P[j + 1], Q[j + 1], Q[j]].map((p) => [p[0], 9.22, p[1]]),
          [0, -1, 0],
          '#fff1d6',
          9,
          [
            [0, 0],
            [1, 0],
            [1, 1],
            [0, 1],
          ],
        );
    });
  }
  for (const r of [17.5, 23, 28.5, 33])
    for (const q of [-22, -7, 7, 22]) if (q * q < edgeQ(r) ** 2) F.glow(...AR(r, q), r > 27 ? 8.2 : 6.2, 9.5, 1.0);
  for (const v of [2, 7, 12]) F.glow(18.6, v, 4.4, 7, 0.95);
}

function seminar(F, m, w, g) {
  // one of the rooms for 70: board at the foyer end, two doors beside it, windows behind
  const D_ = 11.7;
  F.on(UCx - 0.1, m, g, 270);
  const h = w / 2;
  flat(F, rct(-h, 0, h, D_), 0.014, '#2d3757', 'cloth');
  F.deck(rct(-h, 0, h, D_), 3.62, { t: 0.03, no: 'u', walk: false, under: '#f1f0ec' });
  F.box(0, 0.05, 0, 5.2, 3.6, 0.06, '#efece5', { no: 'nd' });
  F.box(0, 0.1, 0.95, 4.3, 1.75, 0.05, '#c9ccca', { k: 5, no: 'n' });
  F.box(0, 0.13, 1.03, 4.1, 1.58, 0.04, '#1f6054', { k: 'board', no: 'n' });
  F.box(0, 0.16, 1.8, 4.1, 0.05, 0.04, '#c9ccca', { k: 5, no: 'n' });
  F.box(-0.1, 1.9, 0, 2.4, 0.95, 0.75, '#efede8', { solid: true, no: 'd' });
  F.detail(() => {
    F.box(-0.1, 1.62, 0.95, 2.4, 0.18, 0.12, '#f6f5f1', { no: 'd' });
    F.chair(-0.1, 1.0, 0, 'S', { c: '#1f2226' });
  });
  for (const s of [-1, 1]) {
    F.box(s * (h - 0.04), D_ / 2, 0, 0.05, 1, D_ - 0.1, '#e8e5de', { no: 'ud' });
    F.box(s * (h - 0.045), D_ / 2, 1, 0.06, 2.6, D_ - 0.1, '#dcc8a4', { k: 'wood', no: 'ud' });
    for (const q of [2.6, 6, 9.4]) F.box(s * (h - 0.08), q, 0, 0.1, 3.6, 0.75, '#f1efea', { k: 'sheet', no: 'ud' });
  }
  F.box(0, D_ - 0.05, 0.9, 2.3, 2.5, 0.08, '#3f5f92', { k: 'cloth', no: 's' });
  F.detail(() => {
    for (let r = 0; r < 9; r++) {
      const q = 3.7 + r * 0.9;
      for (const [p, b] of [
        [-1.62, 2],
        [1.62, 2],
        [-4.02, 0.95],
        [4.02, 0.95],
      ]) {
        F.box(p, q, 0.72, b, 0.045, 0.4, '#eadfbe', { k: 'wood', no: 'd' });
        F.box(p, q - 0.21, 0.3, b, 0.5, 0.035, '#33363b', { k: 5, no: 'ud' });
        F.box(p, q + 0.42, 0.4, b, 0.06, 0.36, '#2f3237', { k: 5, no: 'dn' });
        for (const x of [-1, 1]) F.box(p + x * (b / 2 - 0.06), q + 0.1, 0, 0.05, 0.72, 0.4, '#26282c', { no: 'ud' });
      }
    }
    for (const [p, b] of [
      [-1.62, 2],
      [1.62, 2],
      [-4.02, 0.95],
      [4.02, 0.95],
    ])
      F.box(p, 11.35, 0.42, b, 0.5, 0.05, '#33363b', { k: 5, no: 'd' });
  });
  for (const [p, b] of [
    [-1.62, 2],
    [1.62, 2],
    [-4.02, 0.95],
    [4.02, 0.95],
  ])
    F.box(p, 7.55, 0, b, 0.8, 8.1, '#fff', { solid: true, no: 'udnsew' });
  for (const p of [-2.3, 2.3]) for (const q of [2, 5.2, 8.4, 11]) F.tube(p, q, 3.6, 'E', { w: 0.6, p: 0.8, r: 6 });
  F.off();
}
const UCx = -15.2;

const VL = [],
  KL = [],
  RM = [
    [-28.75, -19.25],
    [-19.15, -9.85],
    [-9.75, -0.95],
    [9.85, 19.15],
    [19.25, 28.95],
  ],
  lit = (F, k, A = VL) => {
    F.lamps = A;
    const f = F.finish;
    F.finish = function () {
      f.call(this);
      for (const m of [this.shell, this.small])
        if (m) {
          const a = m.geometry.attributes.aL;
          for (let i = 0; i < a.count; i++) a.setX(i, min(1, max(a.getX(i), a.getY(i) * k)));
        }
      return this;
    };
    return F;
  };
function vmcc(F) {
  const W = '#ebe1d6',
    PK = '#e6e6e2',
    I = '#f4f1ea',
    MB = '#cfccc6',
    SAL = '#d3926c',
    DK = '#3b241a',
    FIN = '#7a3b29',
    g = 0.3,
    F1 = 4.8,
    TE = 9.6,
    H = 26,
    UW = -27.2,
    VN = -28.9,
    VS = 29.1,
    UC = UCx,
    R = F.R,
    ow = { t: 0.3, k: 'board', c: W };
  const T = [-120, -106, -92, -80, -68, -57, -46, -37, -28.2, -20.6, -13, -6.5, 0, 6.5, 13, 20.6, 28.2, 37, 46.5],
    south = [
      [2, 20.4],
      [-8.5, 15.3],
      [-9.7, 17.2],
      [-9.7, VS - 0.1],
      [UC - 0.1, VS - 0.1],
    ];
  const FO = [[UC - 0.1, VN + 0.1], [16.8, VN + 0.1], [16.8, -8.3], ...T.map((t) => OV(t)), ...south],
    UP = [[UC - 0.1, VN + 0.1], [-0.7, VN + 0.1], [-0.7, -19.1], [16.8, -19.1], [16.8, -8.3], ...T.map((t) => OV(t)), ...south];
  // --- floors and ceilings of the open part
  F.deck(FO, g, { k: 'tile', c: MB, t: 1.3, no: 'd' });
  F.slab(UW, 3.9, UC - 0.1, 9.7, g, { k: 'tile', c: MB, t: 1.3, no: 'd' });
  F.slab(UW + 0.25, VN, UC - 0.1, -0.9, g, { k: 'cloth', c: '#2d3757', t: 1.3, no: 'd' });
  F.slab(UW, 9.7, UC - 0.1, VS, g, { k: 'cloth', c: '#2d3757', t: 1.3, no: 'd' });
  F.deck(UP, F1, { k: 'tile', c: MB, t: 0.38, under: '#f3f1ec', edge: '#f6f4ee', holes: [rct(-9.3, -27.7, -0.95, -19.4)] });
  F.deck(FO, TE, { t: 0.3, no: 'u', walk: false, under: '#f6f4ee' });
  F.slab(UW, 3.9, UC - 0.1, 9.7, TE, { t: 0.3, walk: false, no: 'u', under: '#f6f4ee' });
  F.rail(
    [
      [UC - 0.02, 3.95],
      [UC - 0.02, 9.7],
    ],
    F1,
    { style: 'glass', c: '#c9cdce' },
  );
  F.deck([[11.5, -10.75], ...[-98, -113, -125, -140, -152].map((t) => OV(t)), [20.8, -1.4]], g, { k: 'tile', c: MB, t: 1.2, no: 'd' });
  F.deck([[11.5, -10.75], ...[-98, -113, -125, -140, -152].map((t) => OV(t)), [20.8, -1.4]], 4.1, {
    t: 0.2,
    walk: false,
    under: '#f3f1ec',
  });
  // --- outer walls of the two open floors
  const win = [];
  for (const [a, b] of RM) for (const s of [-1, 1]) win.push((a + b) / 2 + s * 2.75);
  F.wall(UW, VS, UW, VN, {
    ...ow,
    y: -1,
    h: 5.5,
    c1: I,
    c2: W,
    holes: [...win.map((v) => ({ at: VS - v, w: 1.7, y0: 2.2, h: 2 })), { at: VS - 6.8, w: 4.7, y0: 1.3, h: 4.2 }],
  });
  for (const [p, q] of [
    [9.75, 9.15],
    [4.45, 3.85],
  ])
    F.wall(UW, p, UW, q, { ...ow, y: 4.5, h: TE - 4.5, c1: I, c2: W });
  F.wall(UW, 9.15, UW, 4.45, { ...ow, y: TE - 0.75, h: 0.75, c1: I, c2: W });
  lite(F, [UW, 9.15], [UW, 4.45], 4.5, TE - 5.25, 4, 3, '#8b97a4');
  F.pane(UW, 9.15, UW, 4.45, 2.85, 1.65, { thru: true });
  for (const [p, q] of [
    [9.15, 7.75],
    [5.85, 4.45],
  ])
    lite(F, [UW, p], [UW, q], g, 2.55, 1, 2, '#8b97a4');
  F.box(UW, 6.8, 2.8, 0.1, 0.09, 4.7, '#8b97a4', { k: 5 });
  for (const v of [-5.35, -14.5, -24, 14.5, 24.1]) F.box(UW + 0.24, v, g, 0.3, 3.8, 3.4, '#fff', { block: true, no: 'udnsew' });
  // its left wall: brown-red slats with white gaps, the name, two glass floor boards, a crest desk (crest left out) on a white block
  for (let i = 0; i < 6; i++)
    for (const u of [-26.75 + i * 0.36, -17.5 + i * 0.36]) F.box(u, 3.99, g, 0.17, TE - 0.32 - g, 0.14, FIN, { k: 'wood', no: 'dun' });
  for (const v of [4.12, 4.42, 9.18, 9.48]) F.box(UC - 0.24, v, g, 0.22, TE - 0.32 - g, 0.14, FIN, { k: 'wood', no: 'du' });
  F.sign('VICTOR MENEZES\nCONVENTION CENTRE', -21.1, 3.94, 6.5, 4.8, 1.15, 'S', { bg: '#f4f1ea', fg: '#22222a', board: false });
  for (const u of [-22.4, -19.8]) F.box(u, 3.95, 3.3, 1.5, 2.7, 0.05, '#e3ead9', { k: 5, no: 'n' });
  F.box(-21.1, 4.75, g, 2.3, 0.42, 0.95, '#f3f2ee', { solid: true, no: 'd' });
  F.box(-21.1, 4.75, g + 0.42, 2.0, 0.72, 0.7, '#9a5c33', { k: 'wood', solid: true, no: 'd' });
  for (const u of [-24.5, -20.5, -17]) F.glow(u, 6.8, 7.6, 8, 0.8);
  for (const v of win) lite(F, [UW, v + 0.85], [UW, v - 0.85], 1.2, 2, 2, 2);
  along(F, [UW, VN], [UW, VS], () => {
    for (const v of win) hood(F, -(v - (VN + VS) / 2), 1.2, 1.9, 2.15, '#8b97a4', false);
  });
  F.wall(UW - 0.02, VN, 17.05, VN, {
    ...ow,
    y: -1,
    h: 11,
    c1: I,
    c2: W,
    holes: [
      { at: 15, w: 2.4, y0: 2.2, h: 2.2 },
      { at: 15, w: 2.4, y0: 6.7, h: 2.4 },
      { at: 22, w: 3.4, y0: 4.2, h: 4.8 },
      ...[28.6, 31.6, 39.9, 42.9].flatMap((at) => [
        { at, w: 1.2, y0: 2.7, h: 1.5 },
        { at, w: 1.2, y0: 7.3, h: 1.5 },
      ]),
    ],
  });
  for (const at of [28.6, 31.6, 39.9, 42.9])
    for (const y of [1.7, 6.3]) lite(F, [UW - 0.02 + at - 0.6, VN], [UW - 0.02 + at + 0.6, VN], y, 1.5, 1, 2);
  for (const [u, y, w, h, a, b] of [
    [-12.2, 1.2, 2.4, 2.2, 2, 2],
    [-12.2, 5.7, 2.4, 2.4, 2, 2],
    [-5.2, 3.2, 3.4, 4.8, 3, 4],
  ])
    lite(F, [u - w / 2, VN], [u + w / 2, VN], y, h, a, b);
  F.wall(16.9, VN, 16.9, -8.3, {
    ...ow,
    y: -1,
    h: 11,
    c1: I,
    c2: W,
    holes: [
      { at: 6.4, w: 3, y0: 1.3, h: 3.1 },
      { at: 6.4, w: 3, y0: 4.8, h: 4.4 },
      { at: 12.6, w: 4.6, y0: 1.7, h: 2.6 },
      { at: 12.6, w: 4.6, y0: 6.6, h: 2.6 },
    ],
  });
  lite(F, [16.9, -24], [16.9, -21], 3.8, 4.4, 3, 3, '#2c2f31');
  F.box(16.9, -16.3, 0.7, 0.06, 2.6, 4.6, '#dfe6e4', { k: 5, solid: true, cn: '#1f2022' });
  F.detail(() => {
    for (let i = 0; i < 4; i++) F.box(16.84, -18.6 + i * 1.533, 0.7, 0.09, 2.6, 0.07, '#1f2022', { no: 'ud' });
    for (let j = 0; j < 4; j++) F.box(16.84, -16.3, 0.7 + j * 0.85, 0.09, 0.07, 4.6, '#1f2022', { no: 'ns' });
  });
  lite(F, [16.9, -18.6], [16.9, -14], 5.6, 2.6, 4, 2);
  for (const v of [-23.95, -21.05]) F.box(16.9, v, g, 0.12, 3.1, 0.12, '#2c2f31', { k: 5 });
  for (const v of [-23.2, -21.8]) F.box(17.5, v - 0.0 + (v < -22 ? -0.75 : 0.75), g, 1.2, 2.9, 0.05, '#8fa5a2', { k: 5, no: 'd' });
  F.wall(UC, VS, -9.7, VS, {
    ...ow,
    y: -1,
    h: 11,
    c1: W,
    c2: I,
    holes: [
      { at: 2.75, w: 2.6, y0: 2.2, h: 2.2 },
      { at: 2.75, w: 2.6, y0: 6.7, h: 2.4 },
    ],
  });
  lite(F, [-13.75, VS], [-11.15, VS], 1.2, 2.2, 2, 2);
  lite(F, [-13.75, VS], [-11.15, VS], 5.7, 2.4, 2, 2);
  // --- closed volumes: five more rooms on the first floor, lifts and toilets, stair core, everything above
  const bl = { flat: true, c: W };
  for (const [p, q] of [
    [VN, 3.85],
    [9.75, VS],
  ])
    bulk(
      F,
      [
        [UW, p],
        [UC, p],
        [UC, q],
        [UW, q],
      ],
      4.5,
      TE,
      { ...bl, edge: (a, b) => ((a[0] === UC && b[0] === UC) || (a[1] === b[1] && a[1] > 0 && a[1] < 20) ? { c: I } : {}) },
    );
  bulk(
    F,
    [
      [UW, -0.9],
      [UC, -0.9],
      [UC, 3.85],
      [UW, 3.85],
    ],
    -1,
    4.5,
    { ...bl, edge: (a, b) => (a[0] === UW && b[0] === UW ? { skip: true } : { c: I }) },
  );
  bulk(
    F,
    [
      [2, 20.4],
      [2, VS],
      [-9.7, VS],
      [-9.7, 17.2],
      [-8.5, 15.3],
    ],
    -1,
    TE,
    { ...bl, edge: (a, b) => ((a[1] === VS && b[1] === VS) || (a[0] === 2 && b[0] === 2) ? {} : { c: I }) },
  );
  const body = out([
    [UW, VN],
    [17.05, VN],
    [17.05, -8.9],
    [4.7, -8.9],
    ...[-57, -46, -37, -28.2, -20.6, -13, -6.5, 0, 6.5, 13, 20.6, 28.2, 37, 46.5].map((t) => OV(t, 0.05)),
    [2.2, 20.4],
    [2.2, VS],
    [UW, VS],
  ]);
  bulk(F, body, TE, H, { under: false, c: W, top: '#efe9dd', roof: '#b3ada1' });
  F.mass(rct(-20, -6, -9, 8), H, H + 2.8, { style: 'plain', c: W, parapet: 0.2, roof: '#a7a194' });
  bulk(
    F,
    [
      [-19.5, VS],
      [-9.6, VS],
      [-9.6, 31.3],
      [-19.5, 31.3],
    ],
    -1,
    H - 1.2,
    bl,
  );
  body.forEach((a, i) => {
    const b = body[(i + 1) % body.length],
      L0 = hypot(b[0] - a[0], b[1] - a[1]);
    if (L0 < 8) return;
    const long = L0 > 30;
    along(F, a, b, (L) => {
      for (let y = 2.25; y < H; y += 2.25)
        if (long || y > TE)
          F.quad(
            [
              [-L / 2, y, 0.012],
              [L / 2, y, 0.012],
              [L / 2, y + 0.05, 0.012],
              [-L / 2, y + 0.05, 0.012],
            ],
            [0, 0, 1],
            '#c3b8aa',
            0,
            [
              [0, 1],
              [L, 1],
              [L, 1.05],
              [0, 1.05],
            ],
          );
      const p = 3.7,
        n = floor((L - 1.2) / p);
      for (let q = 0; q < 4; q++)
        for (let j = 0; j < n; j++) {
          const u = (j - (n - 1) / 2) * p,
            y = [10.6, 15.1, 20.2, 23.4][q];
          if (q === 3 || R() < 0.16) continue;
          hood(F, u, y, 2.7, 3);
        }
      if (Math.abs(a[0] - UW) < 0.1 && Math.abs(b[0] - UW) < 0.1) for (const v of win) hood(F, -v + (VN + VS) / 2, 5.7, 1.9, 2.4);
    });
  });
  // --- the oval: hall below, terrace on top
  const TT = [-180, -166, -152, -136, ...T, 57, 68, 80, 92, 106, 120, 136, 152, 166, 180];
  for (let i = 0; i < TT.length - 1; i++) {
    const a = OV(TT[i]),
      b = OV(TT[i + 1]),
      L = hypot(b[0] - a[0], b[1] - a[1]),
      m = (TT[i] + TT[i + 1]) / 2,
      fo = m > -122 && m < 47,
      holes =
        Math.abs(m + 113) < 1
          ? [{ at: L / 2, w: 1.8, y0: 1.3, h: 2.5 }]
          : Math.abs(Math.abs(m) - 24.4) < 1
            ? [{ at: L / 2, w: 1.7, y0: 5.8, h: 2.4 }]
            : [];
    F.wall(...a, ...b, {
      y: -1,
      h: TE + 2.0 - (fo && m > -60 ? 2 : 0),
      t: 0.3,
      k: 'paint',
      c: W,
      c1: fo ? I : W,
      c2: Math.abs(m) < 67 ? '#cfa46a' : '#ece8df',
      holes,
    });
    if (holes.length && m > -100) {
      const c = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2],
        rot = (atan2(b[0] - a[0], b[1] - a[1]) * 180) / PI;
      for (const s of [-1, 1])
        F.box(c[0] + ((b[0] - a[0]) / L) * s * 0.95, c[1] + ((b[1] - a[1]) / L) * s * 0.95, F1, 0.42, 2.5, 0.18, DK, {
          k: 'wood',
          rot,
          no: 'd',
        });
      F.box(...c, F1 + 2.4, 0.42, 0.16, 2.1, DK, { k: 'wood', rot });
    }
  }
  F.deck(
    Array.from({ length: 36 }, (_, i) => OV(i * 10)),
    TE,
    { t: 0.32, k: 'tile', c: '#cbbfa9', under: '#f7f5ef' },
  );
  bulk(
    F,
    [
      [-1.4, 1.6],
      [1.2, 1.3],
      [2.6, 2.6],
      [2.9, 6.2],
      [2.6, 9.8],
      [1.2, 11.1],
      [-1.4, 10.8],
    ],
    TE,
    18.5,
    { c: '#efe6da', under: false },
  );
  // --- entrance hall, two floors high: shut wall to the stair, balcony with glass rail, plain white walls
  const hi = { y: g, h: TE - 0.3 - g, t: 0.2, c: I };
  F.wall(-0.8, VN + 0.1, -0.8, -19.1, hi);
  F.box(-0.68, -21.2, g, 0.06, 2.4, 1.2, DK, { k: 'wood', no: 'wd' });
  F.rail(
    [
      [-0.6, -19.05],
      [7.2, -19.05],
    ],
    F1,
    { style: 'glass', c: '#c9cdce' },
  );
  F.wall(7.3, -19.1, 16.8, -19.1, { ...hi, y: F1, h: TE - 0.3 - F1 });
  F.sign('VICTOR MENEZES\nCONVENTION CENTRE', 8.5, VN + 0.2, 6.2, 4.4, 1.05, 'S', { bg: '#f4f1ea', fg: '#22222a', board: false });
  for (const u of [7.3, 9.7]) F.box(u, VN + 0.2, 3.3, 1.5, 2.6, 0.05, '#e3ead9', { k: 5, no: 'n' });
  F.box(8.5, -26.5, g, 3.2, 1.08, 0.7, '#a8673a', { k: 'wood', solid: true, block: true, no: 'd', ct: '#c98f4e' });
  F.box(8.5, -25.95, g, 3.4, 0.72, 0.42, '#f3f2ee', { solid: true, no: 'd' });
  F.chair(7.9, -27.5, g, 'S', { c: '#1f2226' });
  F.chair(9.2, -27.5, g, 'S', { c: '#1f2226' });
  // --- VIP lounge: frosted glass in black frames, cream sofas on a brown carpet
  F.wall(7.3, -13.4, 17, -13.4, {
    y: g,
    h: 4.1,
    t: 0.16,
    c: '#f6f5f1',
    holes: [1.9, 4.85, 7.8].map((at) => ({ at, w: 2.4, y0: 1.4, h: 1.45 })),
  });
  for (const u of [9.2, 12.15, 15.1]) {
    F.box(u, -13.4, g + 1.4, 2.4, 1.45, 0.05, '#dbe3df', { k: 5, no: 'udew' });
    F.detail(() => {
      for (const q of [-1.2, 0, 1.2]) F.box(u + q, -13.4, g + 1.4, 0.07, 1.45, 0.1, '#1f2022', { no: 'ud' });
    });
  }
  F.wall(17, -13.4, OV(-124)[0], OV(-124)[1], { y: -1, h: 11, t: 0.3, c: W, c1: I, c2: W });
  {
    const fr = (a, b, p, q) => {
      const o = p === q,
        L = o ? q && Math.abs(b - a) : 0,
        m = (a + b) / 2,
        B = '#1f2022',
        n = max(1, round(L / 1.45));
      F.box(m, p, g + 0.1, L, 3.2, 0.06, '#d5deda', { k: 5, solid: true, block: true, no: 'ud' });
      F.detail(() => {
        for (let i = 0; i <= n; i++) F.box(a + ((b - a) * i) / n, p, g, 0.08, 3.3, 0.11, B, { no: 'ud' });
        for (const y of [0, 1.2, 2.35, 3.24]) F.box(m, p, g + y, L, 0.08, 0.11, B, { no: 'ew' });
      });
    };
    fr(7.4, 16.8, -19.1, -19.1);
    F.box(12.1, -19.1, g + 3.3, 9.6, 0.8, 0.14, '#f4f1ea', { block: true });
    F.on(7.3, -15.6, 0, 90);
    fr(-2.12, -0.68, 0, 0);
    fr(0.68, 3.45, 0, 0);
    F.box(0.66, 0, g + 3.3, 5.6, 0.8, 0.14, '#f4f1ea', { block: true });
    F.box(0, 0, g + 2.5, 1.36, 0.8, 0.12, DK, { k: 'wood' });
    for (const s of [-1, 1]) F.box(s * 0.66, 0, g, 0.1, 2.5, 0.18, DK, { k: 'wood', no: 'd' });
    F.box(0.6, 0.62, g, 0.06, 2.42, 1.16, '#4a2c1d', { k: 'wood', solid: true, no: 'd' });
    F.box(0.6, 0.62, g + 0.45, 0.075, 1.6, 0.14, '#cfd9d6', { k: 5, no: 'ud' });
    F.off();
  }
  F.sign('विशिष्ट व्यक्ति विश्रांतिका\nVIP LOUNGE', 7.22, -15.6, g + 2.65, 1.3, 0.5, 'W', { bg: '#22201f', fg: '#f2ead8', board: false });
  flat(F, rct(9.6, -18.3, 16.2, -14.4), g + 0.014, '#5d5048', 'cloth');
  for (const [u, v, d] of [
    [15.9, -17.6, 'W'],
    [15.9, -15.4, 'W'],
    [13.6, -14.1, 'N'],
    [11.4, -14.1, 'N'],
    [8.4, -17.9, 'E'],
  ])
    sofa(F, u, v, g, d);
  for (const u of [11.2, 12.5, 13.8]) F.table(u, -16.2, g, 1.2, 0.62, { h: 0.4, c: '#2f1f18', cl: '#1c1c1c' });
  for (const u of [9.6, 12.6, 15.4]) F.tube(u, -16.2, 4.38, 'E', { w: 0.7, p: 0.6 });
  // --- seminar rooms on the west side
  RM.forEach(([a, b], i) => {
    const m = (a + b) / 2,
      h = (b - a) / 2;
    F.wall(UC, a - 0.05, UC, b + 0.05, {
      y: g,
      h: 4.15,
      t: 0.2,
      c1: I,
      c2: I,
      holes: [-1, 1].map((s) => ({ at: h + 0.05 + s * 3.6, w: 1.2, h: 2.35 })),
    });
    for (const s of [-1, 1]) {
      const v = m + s * 3.6;
      F.box(UC + 0.14, v + s * 0.86, g, 0.1, 3, 0.42, SAL, { no: 'wd' });
      F.box(UC + 0.13, v, g + 2.36, 0.1, 0.64, 1.3, SAL, { no: 'w' });
      for (const o of [-0.58, 0.58]) F.box(UC, v + o, g, 0.26, 2.36, 0.08, DK, { k: 'wood', no: 'ud' });
      F.box(UC - 0.62, v - s * 0.6, g, 1.05, 2.25, 0.05, DK, { k: 'wood', no: 'd' });
      F.box(UC + 0.12, v, F1, 0.08, 2.4, 1.25, DK, { k: 'wood', no: 'wd' });
      F.box(UC + 0.12, v + s * 0.86, F1, 0.1, 3, 0.42, SAL, { no: 'wd' });
    }
  });
  for (const v of [-19.2, -9.8, -0.9, 9.8, 19.2]) F.wall(UW + 0.1, v, UC, v, { y: g, h: 4.2, t: 0.12, c: v > 9 && v < 10 ? I : '#e9e6df' });
  F.wall(UW + 0.1, 3.85, UC, 3.85, { y: g, h: 4.15, t: 0.12, c: I });
  // --- stair to the first floor, glass rails, long polished slabs
  F.box(1.3, 19.7, g, 1.0, 9.2, 1.0, W, { rot: 45, solid: true, no: 'udnsew' }); // fills the sharp corner between oval and south wall
  F.stair(-9.3, -21.35, 'E', 3.4, 5.4, g, 2.55, { k: 'stone', c: '#cfc9c0', rail: 'both', rc: '#b9c4c4' });
  F.slab(-4.0, -27.7, -0.9, -19.45, 2.55, { t: 0.3, k: 'tile', c: MB, under: '#f3f1ec' });
  F.stair(-3.95, -25.85, 'W', 3.4, 5.4, 2.55, F1, { k: 'stone', c: '#cfc9c0', rail: 'both', rc: '#b9c4c4' });
  F.wall(-3.95, -19.5, -0.9, -19.5, { y: g, h: 2.0, t: 0.12, c: I });
  F.rail(
    [
      [-3.9, -19.5],
      [-0.9, -19.5],
    ],
    2.55,
    { style: 'glass', c: '#c9cdce' },
  );
  F.rail(
    [
      [-9.35, -23.75],
      [-9.35, -19.35],
      [-0.95, -19.35],
    ],
    F1,
    { style: 'glass', c: '#c9cdce' },
  );
  F.wall(-9.3, -27.75, -0.9, -27.75, { y: g, h: 4.4, t: 0.1, c: I });
  // --- curved white stair with glass rails that follows the oval, from the first floor up; it goes on to floor 2, which is shut
  {
    const A = [3.2, -12.9],
      B = [-0.9, -8],
      C_ = [-4.3, -1.9],
      n = 28,
      sh = (TE - 0.3 - F1) / n,
      go = 14,
      at = (f, d) => {
        const e = 1 - f,
          p = [0, 1].map((i) => e * e * A[i] + 2 * e * f * B[i] + f * f * C_[i]),
          q = [0, 1].map((i) => 2 * e * (B[i] - A[i]) + 2 * f * (C_[i] - B[i])),
          l = hypot(...q);
        return [p[0] - (q[1] / l) * d, p[1] + (q[0] / l) * d];
      };
    for (let i = 0; i < n; i++) {
      const y = F1 + (i + 1) * sh,
        a = i / n,
        b = (i + 1) / n + 0.004;
      F.deck([at(a, -0.72), at(b, -0.72), at(b, 0.72), at(a, 0.72)], y, {
        t: i < 8 ? y - F1 : 0.3,
        k: 'stone',
        c: '#d9d5cd',
        edge: '#f4f2ec',
        under: '#f3f1ec',
        walk: i < go,
      });
    }
    for (const s of [-0.7, 0.7])
      for (let i = 0; i < n; i += 2) {
        const p = at(i / n, s),
          q = at((i + 2) / n, s),
          y = F1 + i * sh + 0.1,
          L = hypot(q[0] - p[0], q[1] - p[1]),
          N = [(q[1] - p[1]) / L, 0, -(q[0] - p[0]) / L];
        if (y > TE - 1.4) continue;
        F.pane(...p, ...q, y, 1.02);
        F.detail(() => {
          for (const e of [1, -1])
            F.quad(
              [
                [p[0], y + 1, p[1]],
                [q[0], y + 1 + 2 * sh, q[1]],
                [q[0], y + 1.06 + 2 * sh, q[1]],
                [p[0], y + 1.06, p[1]],
              ],
              N.map((k) => k * e),
              '#c9cdce',
              5,
              [
                [0, 0],
                [L, 0],
                [L, 0.1],
                [0, 0.1],
              ],
            );
          F.box(...p, y - 0.1, 0.05, 1.1, 0.05, '#c9cdce', { k: 5, no: 'du' });
        });
      }
    F.rail([at(go / n - 0.01, -0.7), at(go / n - 0.01, 0.7)], F1 + go * sh, { style: 'glass', c: '#c9cdce' });
    const m = at(go / n + 0.05, 0);
    F.unsure('VMCC: the curved stair goes on to floor 2, which stays shut: no inside picture', m[0], m[1], F1 + go * sh + 1.3);
  }
  // --- white square columns with a marble foot, coffered ceilings
  const C = [];
  for (const v of [-19.1, -9.8, -0.9, 3.9, 10.3, 19.2]) C.push([-11.9, v]);
  C.push([-1.2, -13.4], [-1.4, -9.2]);
  for (const [u, v] of C) {
    F.col(u, v, g, 9.1, { w: 0.62, c: '#f6f5f1' });
    for (const y of [g, F1]) F.box(u, v, y, 0.68, 1.15, 0.68, '#d9d7d1', { k: 'mosaic', no: 'ud' });
  }
  for (const [y, vs] of [
    [F1 - 0.38, 1],
    [TE - 0.3, 1],
  ]) {
    for (const v of [-19.1, -9.8, -0.9, 3.9, 10.3]) F.box(-8.7, v, y - 0.32, 13, 0.32, 0.42, '#f6f4ee', { no: 'u' });
    F.box(-11.9, -0.2, y - 0.32, 0.42, 0.32, 39, '#f6f4ee', { no: 'u' });
    F.box(-5.4, -3, y - 0.32, 0.42, 0.32, 33, '#f6f4ee', { no: 'u' });
  }
  for (const y of [F1 - 0.38, TE - 0.3])
    for (const v of [-14.4, -5.4, 1.5, 7, 14.6, 24])
      for (const u of v > 20 ? [-12.6] : v > 13 ? [-13.4, -10] : [-13.6, -8.6, -3.6]) F.tube(u, v, y, 'S', { w: 0.5, p: 0.9, r: 8 });
  for (const v of [6.8]) for (const u of [-25, -21, -17.5]) F.tube(u, v, 4.2, 'E', { p: 0.7 });
  for (const u of [4, 9.5, 14]) F.tube(u, -11.9 + (u > 12 ? 0.8 : 0), F1 - 0.38, 'E', { p: 0.6 });
  F.tube(17.2, -6.3, 3.9, 'E', { p: 0.6 });
  for (const u of [3, 8, 13.5])
    for (const v of [-26, -22]) {
      F.glow(u, v, 3.8, 8, 0.7);
      F.glow(u, v, 8.2, 8, 0.7);
    }
  F.tube(-12.5, -24, F1 - 0.38, 'S', { p: 0.7 });
  F.tube(-12.5, -24, TE - 0.3, 'S', { p: 0.7 });
  for (const u of [3.5, 9, 14]) F.tube(u, -14.5, TE - 0.3, 'E', { p: 0.7 });
  F.glow(-5, -23.5, 8.6, 8, 0.8);
  // --- three turned lifts, their doors shut, and steel seats in the foyer
  for (let i = 0; i < 3; i++) {
    const f = ((i + 0.5) / 3) * 0.9 + 0.05,
      u = 2 - 10.5 * f,
      v = 20.4 - 5.1 * f;
    for (const y of [g, F1]) F.box(u - 0.05, v - 0.1, y, 1.15, 2.2, 0.12, '#c6cacb', { k: 5, rot: -25.9, no: 'd' });
  }
  for (const [u, v, d] of [
    [-3.2, -6.5, 'W'],
    [-14.3, -5.3, 'E'],
    [-14.3, 14.5, 'E'],
  ]) {
    F.seats(u, v, g, d, 1.9, { c: '#8f979b', k: 5, pitch: 0.62 });
    if (u < -9) F.seats(u, v, F1, d, 1.9, { c: '#8f979b', k: 5, pitch: 0.62 });
  }
  // --- gate wall in the north, garden court with trees and lawn, flat canopies on round white posts
  const gw = { y: -0.6, h: 3.9, t: 0.3, k: 'board', c: PK };
  F.wall(17.05, VN, 21.6, VN, { ...gw, holes: [{ at: 1.6, w: 2.2, y0: 1.4, h: 2 }] });
  F.wall(25.4, VN, 30.8, VN, { ...gw, holes: [{ at: 4.2, w: 1.2, y0: 1.4, h: 1.8 }] });
  F.sheer([29, VN], [30.2, VN], 0.8, 1.8, '#f3f3ef', 'jaali', { solid: true });
  F.box(29.6, VN, 0.8, 0.08, 1.8, 0.2, PK);
  for (const y of [1.37, 1.97]) F.box(29.6, VN, y, 1.2, 0.08, 0.2, PK);
  F.wall(30.8, VN, 30.8, VS, gw);
  F.wall(30.8, VS, 2.2, VS, gw);
  F.sheer([17.55, VN], [19.75, VN], 0.8, 2, '#f3eee6', 'jaali', { solid: true });
  F.box(18.65, VN, 1.75, 2.2, 0.1, 0.2, PK);
  F.box(18.65, VN, 0.8, 0.1, 2, 0.2, PK);
  for (const [a, b] of [
    [17.05, 21.6],
    [25.4, 30.8],
  ])
    F.box((a + b) / 2, VN, 3.3, b - a + 0.1, 0.12, 0.46, '#f3f3f0');
  F.sign('VICTOR MENEZES\nCONVENTION CENTRE\nINDIAN INSTITUTE OF TECHNOLOGY, BOMBAY', 27.15, VN - 0.17, 1.1, 3.2, 1.1, 'N', {
    bg: '#e6e6e2',
    fg: '#23232c',
    board: false,
  });
  F.sign('विक्टर मेनेज़ेस\nसम्मेलन केन्द्र', 20.7, VN - 0.17, 1.25, 1.6, 0.95, 'N', { bg: '#e6e6e2', fg: '#23232c', board: false });
  F.box(30.52, VN - 0.2, 0.75, 0.35, 0.45, 0.14, '#b5352a');
  F.deck(
    [
      [17.05, VN + 0.15],
      [30.65, VN + 0.15],
      [30.65, VS - 0.15],
      [2.2, VS - 0.15],
      [2.2, 20.4],
      ...[47, 57, 68, 80, 92, 106, 120, 136, 152, 166, 180, 194, 208, 224, 236].map((t) => OV(t, 0.14)),
      [17.05, -8.3],
    ],
    0.26,
    { k: 'paver', c: '#b9aa98', t: 0.9, no: 'd' },
  );
  F.deck(rct(17.05, -25.6, 26.6, -19.6), 0.3, { k: 'tile', c: '#d6d2ca', t: 0.3, no: 'd' });
  F.deck(rct(21.6, -31.2, 25.4, -25.6), 0.3, { k: 'tile', c: '#d6d2ca', t: 0.9, no: 'd' });
  F.deck(rct(24, -18.5, 30, 2), 0.29, { t: 0.04, k: 'leaf', c: '#6a9a45', walk: false, no: 'd' });
  F.deck(rct(20.6, -32, 26.2, -25.2), 3.75, { t: 0.3, walk: false, c: '#d8d1c4', edge: '#f4efe6', under: '#f7f5ef' });
  F.deck(rct(17, -26.6, 25, -19.4), 4.15, { t: 0.3, walk: false, c: '#d8d1c4', edge: '#f4efe6', under: '#f7f5ef' });
  F.cols(
    [
      [21.2, -31.5],
      [25.7, -31.5],
      [25.7, -25.6],
    ],
    0.2,
    3.3,
    { w: 0.32, round: true, c: '#f6f3ea' },
  );
  F.cols(
    [
      [18, -20],
      [24.4, -20],
      [21.4, -26.2],
    ],
    0.2,
    3.7,
    { w: 0.32, round: true, c: '#f6f3ea' },
  );
  for (const [u, v, y] of [
    [23.4, -29, 3.43],
    [19.5, -23, 3.83],
    [22.8, -22, 3.83],
  ])
    F.tube(u, v, y, 'E', { w: 0.3 });
  const tree = (u, v, h) => {
    F.col(u, v, -0.2, h * 0.62, { w: 0.55, round: true, c: '#4e4238', k: 'concrete' });
    F.col(u + 0.3, v, h * 0.58, h * 0.42, { w: 0.36, round: true, c: '#4e4238', k: 'concrete' });
    for (const [a, b] of [
      [30, 2],
      [150, 1.8],
      [270, 2.1],
    ]) {
      const s = (a * PI) / 180;
      ball(F, u + sin(s) * b, v + cos(s) * b, h, 2.2, '#4c7430', 'leaf', 9, 5, 0.55);
    }
    ball(F, u, v, h * 1.14, 2.3, '#557f35', 'leaf', 9, 5, 0.6);
    F.deck(oval(u, v, 1.2, 1.2, 10), 0.36, { t: 0.3, k: 'leaf', c: '#5c7a3c', edge: '#9a9186', walk: false });
  };
  for (const [u, v, h] of [
    [27.8, -26, 9.5],
    [20.4, -17, 9],
    [27, 8, 9.5],
  ])
    tree(u, v, h);
  tree(14.4, -31.5, 9.5);
  F.deck(oval(14.4, -31.5, 1.55, 1.55, 16), 0.62, { t: 1.2, k: 'stone', c: '#6b5a44', edge: '#b3aa9c', walk: false });
  F.deck(oval(14.4, -31.5, 1.3, 1.3, 12), 0.7, { t: 0.1, k: 'leaf', c: '#5c7a3c', walk: false, no: 'd' });
  F.box(14.4, -31.5, -0.2, 2.5, 1, 2.5, '#fff', { solid: true, no: 'udnsew' });
  F.hedge(17.6, -18.6, 17.6, -9.4, 0.26, { h: 0.55, w: 0.7 });
  F.deck(rct(-31, 1.8, UW - 0.1, 11.8), 0.24, { k: 'stone', c: '#b3aa9c', t: 0.9, no: 'd' });
  F.deck(rct(-30.4, 3.6, UW - 0.1, 10), 3.6, { t: 0.24, walk: false, c: '#d8d1c4', edge: '#f4efe6', under: '#f7f5ef' });
  F.cols(
    [
      [-30, 4],
      [-30, 9.6],
    ],
    -0.6,
    4,
    { w: 0.3, round: true, c: '#f6f3ea' },
  );
  // --- notes and people
  F.unsure('VMCC: lecture halls on floors 2 and 3 and the board room on 4 stay shut', -11.9, -24.5, F1 + 1.6);
  F.unsure('VMCC: words on the two glass floor boards were not readable', -19.8, 5.9, 2);
  F.unsure('VMCC: the wood reception desk was seen, its exact place was not', 8.5, -25, 1.7);
  F.unsure('VMCC: toilets, lifts and the rooms under the seats stay shut', -6, 12.6, 1.7);
  F.unsure('VMCC: a garden cafeteria is on the plan, no picture found, so not built', 27, -6, 1.7);
  F.unsure('VMCC: five more seminar rooms on this floor, like those below', -14, -5, F1 + 1.6);
  F.person(8.5, -27.5, g, 'S', 'g', {
    seat: 0.45,
    say: [
      '@8-11 Good morning! Badge, tote bag, aur ek pen jo lagbhag chalta hai. || Good morning! Badge, tote bag, and one pen that almost works.',
      'List mein naam nahi hai, par chehra registered lagta hai. || Your name is not on the list, but your face looks registered.',
    ],
  });
  F.person(-7.2, -2.4, g, 60, 'b', {
    hub: [-6.6, -2],
    say: [
      'Badge pe SPEAKER likha hai. Meri slides kuch aur bolti hain. || The badge says SPEAKER. My slides say otherwise.',
      'Talk achhi thi. Samose usse bhi achhe the. || The talk was good. The samosas were better.',
    ],
  });
  F.person(-6, -1.6, g, 240, 'q', {
    hub: [-6.6, -2],
    say: [
      'Sawaal ek line mein poochhiye. Do, agar pehli "thank you" hai. || Ask your question in one sentence. Two if the first is "thank you".',
    ],
  });
  F.person(18.0, 9.3, 1.05, 'W', 'p');
  F.entrance(23.5, VN, 'N', 3.6);
  F.arrive('Victor Menezes Convention Centre', 23.5, -35, 0.0, 'S');
}

// ---------------------------------------------------------------- closed buildings: extra parts on the ordinary boxes
// ring of building b in the frame of its part (origin = its middle, yaw 0), walking with the outside on the left
const shape = (b) => {
  const B = D.buildings[b],
    r = B.r[0],
    q = [];
  for (let i = 0; i < r.length; i += 2) q.push([r[i] - B.x, r[i + 1] - B.z]);
  return out(q);
};
const walls = (R) =>
  R.map((a, i) => {
    const b = R[(i + 1) % R.length],
      L = hypot(b[0] - a[0], b[1] - a[1]);
    return { a, b, L, n: [(b[1] - a[1]) / L, -(b[0] - a[0]) / L] };
  });
const facing = (R, x, z) =>
  walls(R)
    .filter((w) => w.n[0] * x + w.n[1] * z > 0.75)
    .sort((p, q) => q.L - p.L)[0];
const extra = (b, id, build, size) => ({
  id,
  name: id,
  b: -1,
  yaw: 0,
  size: size || 40,
  get x() {
    return D.buildings[b].x;
  },
  get z() {
    return D.buildings[b].z;
  },
  get y() {
    const B = D.buildings[b];
    return min(B.yl, B.y) - 0.2;
  },
  build(F) {
    build(F, shape(b), D.buildings[b]);
  },
});
const panels = (F, R, H, o) => {
  // rows of solar panels, or beams, on a flat roof inside a box u0..u1, v0..v1 of the frame
  for (let v = o.v0; v <= o.v1; v += o.dv || 2.6)
    F.quad(
      [
        [o.u0, H + 0.35, v + 0.8],
        [o.u1, H + 0.35, v + 0.8],
        [o.u1, H + 1.05, v - 0.7],
        [o.u0, H + 1.05, v - 0.7],
      ],
      [0, 0.9, 0.42],
      '#16233f',
      5,
      [
        [0, 0],
        [1, 0],
        [1, 1],
        [0, 1],
      ],
    );
};
const EXTRA = [
  // Gulmohar: round glass drum on one red column with white ribs, roofed terrace
  extra(
    72,
    'Gulmohar tower',
    (F, R) => {
      const w = facing(R, 1, 0),
        H = 18;
      along(F, w.a, w.b, (L) => {
        const cv = 2.2,
          r = 4.6,
          C = oval(0, cv, r, r, 24),
          RED = '#8e1f1a',
          PK = '#e8ddd3';
        F.deck(oval(0, cv, r + 0.35, r + 0.35, 24), 5.2, { t: 0.5, walk: false, c: PK, edge: PK, under: RED });
        for (let y = 5.2; y < H + 3; y += 3.6) {
          const hi = min(y + 3.6, H + 3.4);
          for (let i = 0; i < 24; i++) {
            const a = C[i],
              b = C[(i + 1) % 24];
            if ((a[1] + b[1]) / 2 < -0.4) continue;
            bare(F, a, b, y, y + 0.95, PK);
            bare(F, a, b, y + 0.95, hi - 0.35, '#33424a', 5);
            if (i % 2 === 0) F.box(a[0], a[1], y + 0.95, 0.09, hi - y - 1.3, 0.09, '#1d1f20', { no: 'ud' });
            if (i % 2 === 0)
              F.box((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, y + 2.3, 1.2, 0.07, 0.05, '#1d1f20', {
                rot: (atan2(a[0] + b[0], a[1] + b[1] - 2 * cv) * 180) / PI,
                no: 'ud',
              });
          }
          F.deck(oval(0, cv, r + 0.22, r + 0.22, 24), hi, { t: 0.35, walk: false, c: '#b9b1a4', edge: PK, under: PK });
        }
        F.col(0, cv + 1.1, -0.4, 5.2, { w: 0.75, round: true, c: RED });
        for (const a of [-72, -36, 0, 36, 72]) {
          // ribs like an umbrella
          const q = (a * PI) / 180,
            e = [sin(q), cos(q)],
            n = [cos(q), -sin(q)],
            o = [0, cv + 1.1],
            l = 1.1 * -cos(q) + Math.sqrt((r + 0.2) ** 2 - (1.1 * sin(q)) ** 2),
            P = (d, y, s) => [o[0] + e[0] * d + n[0] * s * 0.17, y, o[1] + e[1] * d + n[1] * s * 0.17],
            K = '#f1ece4';
          for (const s of [1, -1])
            F.quad([P(0.2, 2.9, s), P(l, 4.45, s), P(l, 4.72, s), P(0.2, 4.72, s)], [n[0] * s, 0, n[1] * s], K, 0, [
              [0, 1],
              [4, 2],
              [4, 3],
              [0, 3],
            ]);
          F.quad([P(0.2, 2.9, -1), P(0.2, 2.9, 1), P(l, 4.45, 1), P(l, 4.45, -1)], [e[0] * 0.35, -0.93, e[1] * 0.35], K, 0, [
            [0, 1],
            [0.34, 1],
            [0.34, 4],
            [0, 4],
          ]);
        }
        F.sign('गुलमोहर\nGulmohar', 3.6, 0.72, 3.5, 2, 0.9, 'S', { bg: '#e9de9c', fg: '#222', board: false });
        F.sign('G  Alumni Centre\n1  Canara Bank\n2  Cafeteria\n3  Banquet Hall\n4  Placement Office', -3.4, 0.75, 3.1, 2.4, 1.6, 'S', {
          bg: '#1f55b0',
        });
        for (const s of [-1, 1]) F.box(s * 3.3, 0.62, 0.2, 3.2, 2.6, 0.1, '#d59a96', { no: 'dn' });
      });
      const q = R.map((p) => [p[0] * 0.985, p[1] * 0.985]);
      F.deck(q, H + 3.5, { t: 0.28, walk: false, k: 'sheet', c: '#8c8f8e', edge: '#5a4a40', under: '#6a5a4e' });
      walls(q).forEach((w) => {
        const n = max(1, round(w.L / 4.6));
        for (let i = 0; i < n; i++)
          F.box(w.a[0] + ((w.b[0] - w.a[0]) * i) / n, w.a[1] + ((w.b[1] - w.a[1]) * i) / n, H, 0.35, 3.3, 0.35, '#cfc6b4', { no: 'ud' });
      });
    },
    24,
  ),
  // Desai Sethi School: close ribs on the three upper floors, slots below, stone foot, one open corner
  extra(
    23,
    'Desai Sethi School',
    (F, R, B) => {
      const C = '#cfc5b8',
        H = B.h;
      walls(R).forEach((w, i) =>
        along(F, w.a, w.b, (L) => {
          const n = round(L / 1.25);
          for (let j = 0; j <= n; j++) F.box((j / n - 0.5) * (L - 0.2), 0.36, H - 11.2, 0.2, 12, 0.72, C, { no: 'n' });
          for (const y of [H - 11.4, H - 7.4, H - 3.8, H + 0.85]) F.box(0, 0.3, y, L + 0.7, 0.28, 0.62, '#d8cfc3', { no: 'n' });
          for (let y = H - 11.1; y < H - 1; y += 3.7)
            F.quad(
              [
                [-L / 2, y + 0.9, 0.1],
                [L / 2, y + 0.9, 0.1],
                [L / 2, y + 3.2, 0.1],
                [-L / 2, y + 3.2, 0.1],
              ],
              [0, 0, 1],
              '#39454b',
              5,
              [
                [0, 0],
                [L, 0],
                [L, 2],
                [0, 2],
              ],
            );
          for (let j = 0; j < L / 2.6; j++)
            for (const y of [5.6, 9.6, 13.2])
              if (F.R() < 0.62) {
                const u = (F.R() - 0.5) * (L - 1.6);
                F.box(u, 0.03, y, 0.62, 2.5, 0.06, '#2f373b', { no: 'dn' });
                F.box(u + 0.4, 0.12, y, 0.1, 2.6, 0.24, '#ddd4c8', { no: 'dn' });
              }
          F.box(0, 0.1, -0.4, L + 0.2, 4.4, 0.2, '#9a948c', { k: 'rock', no: 'nd' });
        }),
      );
      const s = facing(R, -1, 0);
      along(F, s.a, s.b, (L) => {
        F.box(L / 2 - 5, 0.5, 4.6, 9.6, 7.2, 1.02, '#1d2326', { no: 'dn' });
        for (const u of [-9.4, -5, -0.6]) F.box(L / 2 + u, 0.95, 4.6, 0.4, 7.2, 0.4, C, { no: 'du' });
        F.sign('DESAI SETHI SCHOOL OF\nENTREPRENEURSHIP', -L / 2 + 6, 0.24, 1.6, 5, 1.2, 'S', { bg: '#1b7fb8' });
      });
    },
    36,
  ),
  // IDC: two bands of white boxes with vertical blades, towards the round lawn and the road
  extra(
    37,
    'IDC blades',
    (F, R, B) => {
      const W = '#f4f4f0',
        W1 = walls(R).filter((w) => w.L > 18 && (w.n[1] > 0.8 || w.n[0] > 0.8));
      for (const w of W1)
        along(F, w.a, w.b, (L) => {
          for (const y of [4.6, 8.9]) {
            F.box(0, 0.62, y - 0.1, L - 1, 0.12, 1.24, W, { no: 'n' });
            F.box(0, 0.62, y + 2.35, L - 1, 0.12, 1.24, W, { no: 'n' });
            const n = floor((L - 1) / 0.62);
            for (let j = 0; j <= n; j++)
              F.box((j / n - 0.5) * (L - 1.1), j % 4 ? 0.86 : 0.62, y, j % 4 ? 0.05 : 0.12, 2.36, j % 4 ? 0.7 : 1.24, W, { no: 'nud' });
          }
        });
      const p = facing(R, 1, 0);
      along(F, p.a, p.b, () => {
        F.sign('IDC School of Design', 0, 0.72, 3.55, 5, 0.5, 'S', { bg: '#f4f4f0', fg: '#22312a', board: false });
      });
    },
    40,
  ),
  // Civil: blank cream end wall with one tall slot of block screens
  extra(
    19,
    'Civil end wall',
    (F, R, B) => {
      const w = facing(R, -1, 0),
        C = '#efe6c8',
        H = B.h + 1;
      along(F, w.a, w.b, (L) => {
        const s = 1.5;
        for (const [u0, u1] of [
          [-L / 2 - 0.1, s - 1.1],
          [s + 1.1, L / 2 + 0.1],
        ]) {
          F.box((u0 + u1) / 2, 0.36, -0.5, u1 - u0, H + 0.5, 0.72, C, { k: 'concrete', no: 'nd' });
          for (const y of [4.6, 9.2]) F.box((u0 + u1) / 2, 0.735, y, u1 - u0, 0.12, 0.02, '#b08a72', { no: 'nd' });
        }
        F.box(s, 0.2, -0.5, 2.2, H + 0.3, 0.4, '#5a5348', { no: 'nd' });
        for (const y of [3.4, 8, 12.4]) F.box(s, 0.5, y, 2.2, 0.5, 0.5, C, { no: 'n' });
        F.sheer([s - 1.1, 0.56], [s + 1.1, 0.56], 3.9, 4.1, '#d9c79c', 'jaali');
        F.sheer([s - 1.1, 0.56], [s + 1.1, 0.56], 8.5, 3.9, '#d9c79c', 'jaali');
        F.box(0, 0.4, H, L + 0.5, 0.16, 0.9, '#d8c9a2');
        F.sign('सिविल अभियांत्रिकी विभाग    CIVIL ENGINEERING DEPARTMENT', -L / 4 + 0.2, 0.74, 4.0, 9, 0.42, 'S', {
          bg: '#efe6c8',
          fg: '#27408b',
          board: false,
        });
      });
    },
    50,
  ),
  // Mechanical and Physics: white sun-breakers, solar roofs
  ...[45, 22].map((b) =>
    extra(
      b,
      b === 45 ? 'Mechanical' : 'Physics',
      (F, R, B) => {
        for (const w of walls(R).filter((w) => w.L > 40))
          along(F, w.a, w.b, (L) => {
            const n = round(L / 3);
            for (let j = 0; j <= n; j++) F.box((j / n - 0.5) * L, 0.5, 3.4, 0.14, B.h - 3.2, 0.95, '#f3f0e6', { no: 'n' });
          });
        const e = walls(R).filter((w) => w.L > 40)[0],
          a = (atan2(-(e.b[1] - e.a[1]), e.b[0] - e.a[0]) * 180) / PI;
        F.on(0, 0, 0, a);
        panels(F, R, B.h, { u0: -e.L / 2 + 5, u1: e.L / 2 - 9, v0: -7, v1: 7 });
        F.off();
      },
      50,
    ),
  ),
  // Hospital: porch, red cross
  extra(
    283,
    'IIT Hospital',
    (F, R) => {
      const w = facing(R, 0, -1);
      along(F, w.a, w.b, (L) => {
        F.box(0, 2.2, 3.2, 7, 0.28, 4.4, '#f4f1e8');
        for (const u of [-3.1, 3.1]) F.col(u, 4, -0.4, 3.6, { w: 0.36, c: '#f4f1e8' });
        F.box(0, 4.42, 3.6, 1.5, 1.5, 0.08, '#f7f5ef');
        F.box(0, 4.47, 4.15, 1.2, 0.38, 0.06, '#c8202a');
        F.box(0, 4.47, 3.74, 0.38, 1.2, 0.06, '#c8202a');
        F.sign('IIT HOSPITAL', 0, 0.66, 5.4, 5.4, 0.8, 'S', { bg: '#f7f5ef', fg: '#c8202a' });
      });
    },
    50,
  ),
  // Kendriya Vidyalaya: pink-red bands and a board
  extra(
    285,
    'Kendriya Vidyalaya',
    (F, R, B) => {
      for (const w of walls(R).filter((w) => w.L > 9))
        along(F, w.a, w.b, (L) => {
          for (let y = 3.4; y < B.h; y += 3.65) F.box(0, 0.34, y, L + 0.2, 0.55, 0.62, '#c2564b', { no: 'n' });
        });
      const w = facing(R, 0, 1);
      along(F, w.a, w.b, () => F.sign('केन्द्रीय विद्यालय  IIT POWAI\nKENDRIYA VIDYALAYA', 0, 0.72, 7.4, 9, 1.6, 'S', { bg: '#c2564b' }));
    },
    45,
  ),
  // Van Vihar: terracotta edges on both wings
  extra(
    75,
    'Van Vihar',
    (F, R, B) => {
      for (const w of walls(R)) along(F, w.a, w.b, (L) => F.box(0, 0.35, B.h + 0.7, L + 1, 0.34, 1.1, '#b5603a', { no: 'n' }));
    },
    35,
  ),
];

// ---------------------------------------------------------------- colours and heights of the boxes
const LOOKS = {
  23: { col: '#cfc5b8', trim: '#d8cfc3', plinth: '#9a948c', style: 9 },
  37: { col: '#f0f0ec', trim: '#e2e2dc', plinth: '#2f5a41', style: 3 },
  72: { h: 18, col: '#e9de9c', trim: '#e8ddd3', style: 0, a: 89 },
  19: { col: '#efe6c8', trim: '#d8c9a2', style: 3 },
  45: { h: 11, col: '#e9dfc4', trim: '#f3f0e6', style: 3 },
  22: { h: 11.5, col: '#e9dfc4', trim: '#f3f0e6', style: 3 },
  18: { col: '#e6dcc4', trim: '#cdbf9f', style: 3 },
  8: { col: '#e7dfd0', trim: '#a9a9a5', style: 3 },
  21: { h: 27, col: '#eceae4', trim: '#c9cdcd', style: 3 },
  5: { h: 8, col: '#e9dfc4', trim: '#d3c5a1', style: 9 },
  283: { h: 7.5, col: '#ede3cc', trim: '#cdb88f', style: 3 },
  74: { col: '#eeece6', trim: '#9a9d9e', style: 4 },
  75: { col: '#f0e8dc', trim: '#b5603a', style: 4 },
  73: { col: '#b9b3a8', trim: '#eceae2', style: 3 },
  285: { h: 11, col: '#ede0c4', trim: '#c2564b', style: 3 },
  278: { h: 5, col: '#efe6cc', trim: '#4f7fae', style: 0 },
  // same family of cream department blocks (guess)
  6: { col: '#e8ddc2', trim: '#c9b994', style: 3 },
  11: { col: '#e9e0cc', trim: '#c7bda6', style: 3 },
  25: { col: '#e6dabf', trim: '#bfa984', style: 3 },
  28: { col: '#e9e2d0', trim: '#c2bcab', style: 3 },
  47: { col: '#e8dcc0', trim: '#cbb88f', style: 3 },
  44: { col: '#eae1cb', trim: '#cbbd9c', style: 3 },
  52: { col: '#e9dfc6', trim: '#c9ba97', style: 3 },
  2: { col: '#eeece6', trim: '#b9bfc2', style: 3 },
  3: { col: '#eeece6', trim: '#b9bfc2', style: 3 },
  16: { col: '#dfe3e2', trim: '#8d9aa2', style: 6 },
  48: { col: '#e9e9e5', trim: '#7f8a90', style: 6 },
  57: { col: '#e6e2d8', trim: '#7c8890', style: 6 },
};
['#e5dac3', '#e8dcc2', '#e2d6bf', '#e9dfcb'].forEach((c, k) => {
  for (let i = 108 + k; i <= 215; i += 4) LOOKS[i] = { col: c, trim: '#cbbb9b' };
});

export default {
  pads: [
    { b: 39, y: 53.9 },
    { b: 67, y: 59.2, tight: true },
    { ring: [448, 43.6, 502, 39.6, 502.6, 47, 448.6, 51], y: 59.2, tight: true },
  ],
  looks: LOOKS,
  // props of the map that now stand inside floors: benches at KReSIT
  clear: [
    [272, 279, 328, 279, 328, 342, 272, 342],
    [483, 30, 506, 28, 507, 50, 484, 52],
    [441, 40, 446, 40, 450, 110, 443, 110],
  ],
  cuts: [[483, 24, 506, 22, 507, 50, 484, 52]],
  parts: [
    {
      id: 'kresit',
      name: 'KReSIT',
      b: 39,
      x: 300,
      z: 300,
      yaw: 2.744,
      y: 53.9,
      size: 44,
      build(F) {
        kresit(lit(F, 0.6, KL));
      },
    },
    {
      id: 'vmcc-hall',
      name: 'Victor Menezes Convention Centre',
      b: 67,
      x: 472.5,
      z: 77,
      yaw: 4.2,
      y: 59.2,
      size: 48,
      build(F) {
        vmccHall(lit(F, 0.6));
      },
    },
    {
      id: 'vmcc-rooms',
      name: 'Victor Menezes Convention Centre',
      b: 67,
      x: 472.5,
      z: 77,
      yaw: 4.2,
      y: 59.2,
      size: 48,
      build(F) {
        lit(F, 0.55);
        for (const [a, b] of RM) seminar(F, (a + b) / 2, b - a - 0.1, 0.3);
      },
    },
    {
      id: 'vmcc',
      name: 'Victor Menezes Convention Centre',
      b: 67,
      x: 472.5,
      z: 77,
      yaw: 4.2,
      y: 59.2,
      size: 48,
      build(F) {
        vmcc(lit(F, 0.55));
      },
    },
    ...EXTRA,
  ],
};
