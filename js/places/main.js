// Nandan Nilekani Main Building and P. C. Saxena Auditorium (LT PCSA), with the covered corridor between them.
// Heights above the sea: forecourt and porch 57.3 to 57.5, east lawn 57.55, lobby and corridors 57.8 (MID), foyer 59.3 (FOY), first floor and bridge 61.0 to 61.2.
import { ground } from '../core.js';
const { sin, cos, tan, sqrt, PI, min, max, abs, round, hypot } = Math,
  RAD = PI / 180;
const CREAM = '#eee2d0',
  LIGHT = '#ddcdb0',
  BUFF = '#cdb48d',
  EDGE = '#d9cbb2',
  KOTA = '#8b8f88',
  WALL = '#e3dabd',
  BLACK = '#1d1d1e',
  RUST = '#8c5240',
  FL = '#2f3135',
  BROWN = '#a88c66',
  PIPE = '#5f7f93',
  WINE = '#a8405f'; // FL: the polished black floor of the Main Building
// ---- small helpers on top of the kit
const slabBox = (F, u0, u1, v0, v1, y0, y1, c, o) => F.box((u0 + u1) / 2, (v0 + v1) / 2, y0, u1 - u0, y1 - y0, v1 - v0, c, o);
const rect = (u0, u1, v0, v1) => [
  [u0, v0],
  [u1, v0],
  [u1, v1],
  [u0, v1],
];
const ghost = (F, u, v, y, w, h, d, rot = 0) => F.box(u, v, y, w, h, d, '#000', { rot, solid: true, no: 'udnsew' }); // feet stop here; always inside something you can see
function face(F, P, c, k, mid) {
  // four corners [u,y,v], turned away from the point mid
  const a = P[0],
    b = P[1],
    d = P[3],
    X = [b[0] - a[0], b[1] - a[1], b[2] - a[2]],
    Y = [d[0] - a[0], d[1] - a[1], d[2] - a[2]];
  let n = [X[1] * Y[2] - X[2] * Y[1], X[2] * Y[0] - X[0] * Y[2], X[0] * Y[1] - X[1] * Y[0]];
  const l = hypot(...n) || 1;
  n = n.map((q) => q / l);
  const m = [0, 1, 2].map((i) => (P[0][i] + P[1][i] + P[2][i] + P[3][i]) / 4 - mid[i]);
  if (m[0] * n[0] + m[1] * n[1] + m[2] * n[2] < 0) n = n.map((q) => -q);
  const w = hypot(...X),
    h = hypot(...Y);
  F.quad(P, n, c, k, [
    [0, a[1]],
    [w, a[1]],
    [w, a[1] + h],
    [0, a[1] + h],
  ]);
}
function hexa(F, B, T, c, k = 0) {
  const mid = [0, 1, 2].map((i) => [...B, ...T].reduce((s, p) => s + p[i], 0) / 8);
  face(F, B, c, k, mid);
  face(F, T, c, k, mid);
  for (let i = 0; i < 4; i++) {
    const j = (i + 1) % 4;
    face(F, [B[i], B[j], T[j], T[i]], c, k, mid);
  }
}
// a thin slanting blade that runs along v, drawn from both sides
function blade(F, u, v0, v1, y, w, c, lean = 0.7) {
  const a = (w / 2) * cos(lean),
    b = (w / 2) * sin(lean),
    P = [
      [u - a, y + b, v0],
      [u - a, y + b, v1],
      [u + a, y - b, v1],
      [u + a, y - b, v0],
    ],
    t = [
      [0, 1],
      [v1 - v0, 1],
      [v1 - v0, 1 + w],
      [0, 1 + w],
    ];
  F.quad(P, [sin(lean), cos(lean), 0], c, 0, t);
  F.quad(P, [-sin(lean), -cos(lean), 0], c, 0, t);
}
// a thin rod between two points
function rod(F, A, B, c, w = 0.05) {
  for (const n of [
    [0, 0, 1],
    [1, 0, 0],
  ]) {
    const d = n[2] ? [w / 2, 0, 0] : [0, 0, w / 2],
      P = [A.map((q, i) => q - d[i]), A.map((q, i) => q + d[i]), B.map((q, i) => q + d[i]), B.map((q, i) => q - d[i])];
    F.quad(P, n, c, 5, [
      [0, 1],
      [w, 1],
      [w, 2],
      [0, 2],
    ]);
    F.quad(
      P,
      n.map((q) => -q),
      c,
      5,
      [
        [0, 1],
        [w, 1],
        [w, 2],
        [0, 2],
      ],
    );
  }
}
// a wave in relief on a wall that faces -v: everything between the heights lo(u) and hi(u)
function relief(F, u0, u1, v, lo, hi, c, k = 0, th = 0.07, n = 36) {
  for (let i = 0; i < n; i++) {
    const a = u0 + ((u1 - u0) * i) / n,
      b = u0 + ((u1 - u0) * (i + 1)) / n,
      la = lo(a),
      lb = lo(b),
      ha = max(la, hi(a)),
      hb = max(lb, hi(b));
    if (ha - la < 0.01 && hb - lb < 0.01) continue;
    const w = v - th;
    F.quad(
      [
        [a, la, w],
        [b, lb, w],
        [b, hb, w],
        [a, ha, w],
      ],
      [0, 0, -1],
      c,
      k,
      [
        [a, la + 1],
        [b, lb + 1],
        [b, hb + 1],
        [a, ha + 1],
      ],
    );
    F.quad(
      [
        [a, ha, w],
        [b, hb, w],
        [b, hb, v],
        [a, ha, v],
      ],
      [0, 1, 0],
      c,
      k,
      [
        [a, 1],
        [b, 1],
        [b, 1 + th],
        [a, 1 + th],
      ],
    );
  }
}
// a round light box that faces dir (degrees)
function disc(F, u, v, y, r, dir, text) {
  const a = dir * RAD,
    s = sin(a),
    e = cos(a),
    n = 20,
    at = (q, p, o) => [u + e * p + s * o, y + q, v - s * p + e * o];
  const ring = (r0, r1, o, c) => {
    for (let i = 0; i < n; i++) {
      const A = (i / n) * 2 * PI,
        B = ((i + 1) / n) * 2 * PI,
        P = [
          [A, r0],
          [B, r0],
          [B, r1],
          [A, r1],
        ].map(([w, q]) => at(sin(w) * q, cos(w) * q, o));
      F.quad(P, [s, 0, e], c, 0, [
        [0, 1],
        [0.2, 1],
        [0.2, 1.2],
        [0, 1.2],
      ]);
    }
  };
  ring(0, r, 0.1, '#1e3a8a');
  ring(r * 0.9, r * 0.96, 0.112, '#f4f4ee');
  ring(r * 0.5, r * 0.56, 0.112, '#cfd8ee');
  for (let i = 0; i < n; i++) {
    const A = (i / n) * 2 * PI,
      B = ((i + 1) / n) * 2 * PI;
    F.quad(
      [
        at(sin(A) * r, cos(A) * r, -0.02),
        at(sin(B) * r, cos(B) * r, -0.02),
        at(sin(B) * r, cos(B) * r, 0.1),
        at(sin(A) * r, cos(A) * r, 0.1),
      ],
      [e * cos((A + B) / 2), sin((A + B) / 2), -s * cos((A + B) / 2)],
      '#e8e8e4',
      5,
      [
        [0, 1],
        [0.2, 1],
        [0.2, 1.1],
        [0, 1.1],
      ],
    );
  }
  F.sign(text, u + s * 0.115, v + e * 0.115, y - r * 0.36, r * 1.36, r * 0.64, dir, { bg: '#1e3a8a', fg: '#ffffff', board: false });
}

// ============================================================ Main Building
// frame: v runs south along the west face from the north-west corner (0 to 108.9), u east across the bar (0 to 14.5)
const RISE = 1.2,
  N0 = 3.3,
  VA = 21.6,
  VB = 54.6,
  VE = 108.9,
  BN = 3.05,
  BV = 5.5,
  BS = (VE - VB) / 16; // stone tower, six bays, six shells, sixteen bays
const MID = 1.7,
  L1 = 5.1,
  L2 = 8.4,
  L3 = 11.7,
  L4 = 15,
  EAVE = 18.1,
  ROOM = 11.65,
  EAST = 14.35,
  LINKV = 82.74;
const lay = (F, f) => {
  const x = F.x,
    z = F.z;
  F.x = 231.2;
  F.z = 6.6;
  f();
  F.x = x;
  F.z = z;
}; // the frame's origin is the corner, the part's centre is the middle
const COLS = [0.25];
for (let i = 0; i < 6; i++) COLS.push(N0 + BN * i);
for (let i = 0; i < 12; i++) COLS.push(VA + (BV / 2) * i);
for (let i = 0; i < 16; i++) COLS.push(VB + BS * i);
COLS.push(VE - 0.25);
const EC = COLS.filter((v) => abs(v - LINKV) > 1.8)
  .concat(LINKV - 1.95, LINKV + 1.95)
  .sort((a, b) => a - b);
const OPEN = [
    [N0, N0 + BN],
    [35.4, 38.1],
    [LINKV - 1.9, LINKV + 1.9],
    [VB + BS * 14, VB + BS * 15],
  ],
  isOpen = (v) => OPEN.some((q) => v > q[0] && v < q[1]);

// cream blocks standing on end with gaps between, every second row shifted by half a block [film of October 2026]
function blocks(F, u, a, b, y, h, stop) {
  const n = round((b - a) / 0.36),
    w = (b - a) / n;
  for (let q = 0; q < n; q++) {
    const s = a + q * w,
      e = s + w,
      o = (q % 2) * 0.15 + 0.02;
    for (const d of [-0.07, 0.07])
      F.quad(
        [
          [u + d, y, s],
          [u + d, y, e],
          [u + d, y + h, e],
          [u + d, y + h, s],
        ],
        [d > 0 ? 1 : -1, 0, 0],
        '#e9e2d3',
        11,
        [
          [0, o],
          [0.3, o],
          [0.3, o + h / 3],
          [0, o + h / 3],
        ],
      );
  }
  if (stop) ghost(F, u, (a + b) / 2, y, 0.16, h, b - a);
}
function outside(F) {
  // ---- closed volumes: dark glass to the west, open galleries to the east, my panels and fins go in front
  const G = (u0, u1, v0, v1, y0, y1, style, o) =>
    F.mass(rect(u0, u1, v0, v1), y0, y1, { style, parapet: 0, fh: 3.3, c: '#d8ccb6', roof: '#a39c8e', ...o });
  G(0.35, ROOM, 0, VA, 4.85, L4, 'glass');
  G(0.35, ROOM, VA, 32.6, 4.85, EAVE, 'glass');
  G(0.35, ROOM, 32.6, 38.15, 8.1, EAVE, 'glass');
  G(0.35, ROOM, 38.15, VB, 4.85, EAVE, 'glass');
  G(0.35, ROOM, VB, VE, 4.85, L4, 'glass');
  G(ROOM, 13.9, 0, VA, 8.1, L4, 'verandah');
  G(ROOM, 13.9, VA, VB, 8.1, EAVE, 'verandah');
  G(ROOM, 13.9, VB, VE, 8.1, L4, 'verandah');
  G(8.6, ROOM - 0.1, N0, VA, -1, 4.8, 'plain');
  G(0.35, ROOM - 0.1, VA, 27, -1, 4.8, 'plain');
  G(0.35, ROOM - 0.1, VB, VE, -1, 4.8, 'concrete', { c: '#d6c6a8' });
  // ---- west face. rows of windows under three thin blades, rough panels between
  const row = (v0, v1, L, top) => {
    slabBox(F, -0.36, 0.3, v0, v1, L + 2.2, L + 2.26, CREAM);
    slabBox(F, -0.36, 0.3, v0, v1, L + 2.43, L + 2.49, CREAM);
    slabBox(F, -0.36, 0.3, v0, v1, L + 2.66, L + 2.72, CREAM);
    if (top)
      (slabBox(F, -0.02, 0.4, v0, v1, L + 2.78, top - 0.75, BUFF, { k: 'concrete' }),
        slabBox(F, -0.06, 0.45, v0, v1, top - 0.75, top, LIGHT));
    else {
      slabBox(F, -0.02, 0.4, v0, v1, L + 2.78, L + 3.2, BUFF, { k: 'concrete' });
      slabBox(F, -0.05, 0.4, v0, v1, L + 3.2, L + 3.72, LIGHT);
      slabBox(F, -0.02, 0.4, v0, v1, L + 3.72, L + 4.3, BUFF, { k: 'concrete' });
    }
  };
  const foot = (v0, v1) => {
    slabBox(F, -0.1, 0.4, v0, v1, 4.05, 4.6, LIGHT, { block: true });
    slabBox(F, -0.02, 0.4, v0, v1, 4.6, L1 + 1, BUFF, { k: 'concrete' });
  };
  const fin = (v, y0, y1, big) =>
    slabBox(
      F,
      big ? -0.66 : -0.44,
      0.38,
      v - (big ? 0.19 : 0.07),
      v + (big ? 0.19 : 0.07),
      y0,
      y1,
      CREAM,
      big ? { solid: true, block: true } : { no: '' },
    );
  for (const [v0, n, b] of [
    [N0, 6, BN],
    [VB, 16, BS],
  ]) {
    const v1 = v0 + n * b;
    foot(v0, v1);
    row(v0, v1, L1);
    row(v0, v1, L2);
    row(v0, v1, L3, 15.8);
    for (let i = 0; i <= n; i++) {
      if (!((v0 === N0 && i === 0) || i === (v0 === N0 ? n : 0))) fin(v0 + i * b, -1, 16.4, 1);
      if (i < n) for (const q of [1, 2]) fin(v0 + (i + q / 3) * b, 4.75, 15.35);
    }
  }
  // the first shell bay: the same with five windows and one storey more
  foot(VA, VA + BV);
  for (const L of [L1, L2, L3]) row(VA, VA + BV, L);
  row(VA, VA + BV, L4, 18.6);
  for (let q = 1; q < 5; q++) fin(VA + (q * BV) / 5, 4.75, 17.7);
  for (let i = 0; i <= 6; i++) fin(VA + i * BV, -1, EAVE + 0.05, 1);
  // egg-crate sunshades: five columns of deep boxes, every second one shifted
  for (const i of [1, 3, 4, 5]) {
    const v0 = VA + i * BV,
      w = BV / 5;
    foot(v0, v0 + BV);
    for (const L of [L1, L2, L3]) slabBox(F, -0.02, 0.4, v0, v0 + BV, L + 2.55, L + 4.1, BUFF, { k: 'concrete' });
    slabBox(F, -0.04, 0.4, v0, v0 + BV, 17.45, EAVE, LIGHT);
    for (let q = 1; q < 5; q++) slabBox(F, -0.72, 0.3, v0 + q * w - 0.06, v0 + q * w + 0.06, 4.6, 17.75, CREAM);
    for (let q = 0; q < 5; q++)
      for (let y = 4.75 + (q % 2) * 0.55; y < 17.6; y += 1.1)
        slabBox(F, -0.72, 0.2, v0 + q * w + 0.06, v0 + (q + 1) * w - 0.06, y, y + 0.09, CREAM, { no: 'ns' });
  }
  // the glazed box in front of the main stair, seven tall fins
  {
    const a = VA + 2 * BV + 0.3,
      b = VA + 3 * BV - 0.3;
    G(-1.05, 0.4, a, b, 8.1, 16.6, 'glass', { fh: 3.3 });
    slabBox(F, -1.15, 0.4, a - 0.05, b + 0.05, 16.6, 16.8, CREAM);
    slabBox(F, -0.05, 0.4, a - 0.3, b + 0.3, 16.7, EAVE, '#f1ece2');
    for (let i = 0; i < 7; i++) slabBox(F, -1.75, -1.02, a + ((b - a) * i) / 6 - 0.1, a + ((b - a) * i) / 6 + 0.1, -1, 16.95, CREAM);
    F.pane(-1.02, a, -1.02, b, 3.42, 4.7);
    F.pane(-1.02, a, 0, a, 3.42, 4.7);
    F.pane(0, b, -1.02, b, 3.42, 4.7);
    for (const y of [5.05, 6.7, 8.05]) slabBox(F, -1.06, -0.98, a, b, y - 0.04, y + 0.04, '#e6dfd0');
    for (const v of [a, b]) for (const u of [-1, -0.5, -0.05]) slabBox(F, u - 0.03, u + 0.03, v - 0.03, v + 0.03, 3.4, 8.1, '#e6dfd0');
  }
  // ground storey under the shells: white grids of panes
  const grid = (v0, v1, y0, y1, see) => {
    slabBox(F, 0.02, 0.4, v0, v1, -1, y0, LIGHT, { solid: true, block: true });
    slabBox(F, 0.02, 0.4, v0, v1, y1, 4.1, LIGHT);
    see ? F.pane(0.3, v0, 0.3, v1, y0, y1 - y0, { thru: true }) : slabBox(F, 0.2, 0.4, v0, v1, y0, y1, '#20272a', { k: 'metal' });
    const n = round((v1 - v0) / 0.6),
      m = round((y1 - y0) / 0.62);
    for (let i = 0; i <= n; i++)
      slabBox(F, 0.08, 0.2, v0 + ((v1 - v0) * i) / n - 0.03, v0 + ((v1 - v0) * i) / n + 0.03, y0, y1, '#f0ebe0', { no: 'ude' });
    for (let j = 0; j <= m; j++)
      slabBox(F, 0.09, 0.2, v0, v1, y0 + ((y1 - y0) * j) / m - 0.03, y0 + ((y1 - y0) * j) / m + 0.03, '#f0ebe0', { no: 'ns' });
  };
  grid(VA + 0.2, 26.95, 2.1, 3.9);
  grid(38.2, 43.45, 2.3, 3.95, 1);
  // ---- shell vaults over everything, sticking out on both sides
  const RISE = 1.2,
    H = BV / 2,
    R = (H * H + RISE * RISE) / (2 * RISE),
    arc = (s) => EAVE + sqrt(R * R - s * s) - (R - RISE),
    T = 0.16,
    O = 1.45;
  for (let i = 0; i < 6; i++) {
    const v0 = VA + i * BV,
      n = 10;
    for (let q = 0; q < n; q++) {
      const s0 = -H + (BV * q) / n,
        s1 = -H + (BV * (q + 1)) / n,
        a = v0 + H + s0,
        b = v0 + H + s1,
        ya = arc(s0),
        yb = arc(s1),
        m = (s0 + s1) / 2 / R,
        nn = [0, sqrt(1 - m * m), m],
        t = [
          [0, a],
          [17, a],
          [17, b],
          [0, b],
        ],
        U0 = -O,
        U1 = EAST + 0.15 + O;
      F.quad(
        [
          [U0, ya + T, a],
          [U1, ya + T, a],
          [U1, yb + T, b],
          [U0, yb + T, b],
        ],
        nn,
        '#bfb59f',
        3,
        t,
      );
      for (const [p, r] of [
        [U0, 0.4],
        [13.9, U1],
      ])
        F.quad(
          [
            [p, ya, a],
            [r, ya, a],
            [r, yb, b],
            [p, yb, b],
          ],
          nn.map((x) => -x),
          '#f0e4cc',
          0,
          t,
        );
      for (const [u, d] of [
        [U0, -1],
        [U1, 1],
      ])
        F.quad(
          [
            [u, ya, a],
            [u, yb, b],
            [u, yb + T, b],
            [u, ya + T, a],
          ],
          [d, 0, 0],
          '#a4977f',
          3,
          [
            [a, 1],
            [b, 1],
            [b, 1.2],
            [a, 1.2],
          ],
        );
      for (const [u, d] of [
        [0.02, -1],
        [14.3, 1],
      ])
        F.quad(
          [
            [u, EAVE - 0.02, a],
            [u, EAVE - 0.02, b],
            [u, yb, b],
            [u, ya, a],
          ],
          [d, 0, 0],
          '#e9dcc4',
          0,
          [
            [a, 1],
            [b, 1],
            [b, 2],
            [a, 2],
          ],
        );
    }
  }
  for (let i = 0; i <= 6; i++)
    for (const [u0, u1] of [
      [-1.3, 0.1],
      [14.3, 15.7],
    ])
      slabBox(F, u0, u1, VA + i * BV - 0.13, VA + i * BV + 0.13, EAVE - 0.32, EAVE + 0.12, CREAM); // brackets and gutters
  for (const v of [VA, VB]) {
    slabBox(F, 0, 14.35, v - 0.1, v + 0.1, L4, EAVE + 0.1, '#e2d6bf', { k: 'concrete' });
    for (const [u0, u1] of [
      [-1.35, 0],
      [14.35, 15.7],
    ])
      slabBox(F, u0, u1, v - 0.11, v + 0.11, L4 + 0.4, EAVE + 0.1, CREAM);
  }
  F.detail(() => {
    for (const i of [0, 1, 3, 4, 5])
      for (let q = 0; q < 5; q++)
        slabBox(F, -0.08, 0.1, VA + i * BV + (q + 0.2) * 1.1, VA + i * BV + (q + 0.8) * 1.1, 17.62, 17.74, '#5a5145', { no: 'udns' });
  });
  // ---- blank stone end wall and tower at the north-west corner
  slabBox(F, -0.12, 5, 0.3, N0, -1, 17.5, '#c9b291', { k: 'rock', solid: true, block: true });
  slabBox(F, 5, 9.95, -0.05, 0.3, -1, 15.9, '#c9b291', { k: 'rock', solid: true, block: true });
  slabBox(F, -0.12, 5, -0.05, 0.3, -1, 17.5, '#c9b291', { k: 'rock', solid: true, block: true });
  for (const v of [0.06, N0 - 0.1]) slabBox(F, -0.4, 0.2, v - 0.2, v + 0.2, -1, 17.8, CREAM, { solid: true });
  for (const y of [1.2, L1 - 0.2, L2 - 0.2, L3 - 0.2, L4 - 0.2, 17.3]) slabBox(F, -0.19, 5.05, -0.12, N0 + 0.02, y, y + 0.32, CREAM);
  // south end
  slabBox(F, -0.05, 14.1, VE, VE + 0.12, 8.1, 15.8, '#d8c9ab', { k: 'concrete' });
  slabBox(F, -0.05, 6.9, VE, VE + 0.12, -1, 8.1, '#d8c9ab', { k: 'concrete', solid: true, block: true });
  // ---- east face: columns, floor bands, parapets with black tops and slanting blades
  for (const v of EC) {
    const y1 = v > VA - 0.1 && v < VB + 0.1 ? EAVE : 15.8;
    slabBox(F, 14.1, 14.55, v - 0.22, v + 0.22, -1, y1, CREAM, { solid: true, block: true });
  }
  for (const [a, b, rows] of [
    [0, VA, [L1, L2, L3, L4]],
    [VA, VB, [L1, L2, L3, L4, EAVE]],
    [VB, VE, [L1, L2, L3, L4]],
  ])
    for (const L of rows) slabBox(F, 13.85, 14.45, a, b, L - 0.42, L + 0.02, LIGHT);
  slabBox(F, 13.85, 14.3, 0, VA, L4, 15.8, LIGHT);
  slabBox(F, 13.85, 14.3, VB, VE, L4, 15.8, LIGHT);
  for (let i = 0; i < EC.length - 1; i++) {
    const a = EC[i] + 0.22,
      b = EC[i + 1] - 0.22,
      m = (a + b) / 2,
      vault = m > VA && m < VB;
    if (!isOpen(m)) {
      F.wall(EAST, a, EAST, b, { y: MID, h: 0.9, t: 0.2, c: '#e4dccb', k: 'concrete' });
      slabBox(F, 14.2, 14.5, a, b, MID + 0.9, MID + 0.95, BLACK);
      for (let q = 0; q < 5; q++) blade(F, EAST, a, b, MID + 1.55 + q * 0.28, 0.3, BROWN);
    } else for (let q = 0; q < 2; q++) blade(F, EAST, a, b, L1 - 0.62 - q * 0.24, 0.3, BROWN);
    if (!vault) {
      F.wall(EAST, a, EAST, b, { y: L1, h: 0.9, t: 0.2, c: '#e4dccb', k: 'concrete' });
      slabBox(F, 14.2, 14.5, a, b, L1 + 0.9, L1 + 0.95, BLACK);
      for (let q = 0; q < 4; q++) blade(F, EAST, a, b, L1 + 1.75 + q * 0.28, 0.3, BROWN);
      for (const L of [L2, L3]) {
        slabBox(F, 14.0, 14.4, a, b, L, L + 0.95, '#e4dccb', { k: 'concrete', no: 'dns' });
        for (let q = 0; q < 4; q++) blade(F, 14.25, a, b, L + 1.6 + q * 0.28, 0.3, BROWN);
      }
    } else
      for (const L of [L1, L2, L3, L4]) {
        // block screens, all cream
        blocks(F, EAST, a, b, L, 2.9, L === L1);
      }
  }
  // ---- roofs: sheds with red and white sheets, a light-blue strip, tanks, a mast
  for (let i = 0; i < 14; i++) {
    const a = 62 + i * 2.7;
    hexa(
      F,
      [
        [2.4, 17.1, a],
        [2.4, 17.1, a + 2.7],
        [8.6, 17.9, a + 2.7],
        [8.6, 17.9, a],
      ],
      [
        [2.4, 17.16, a],
        [2.4, 17.16, a + 2.7],
        [8.6, 17.96, a + 2.7],
        [8.6, 17.96, a],
      ],
      i % 3 === 1 ? '#a5594a' : '#cfccc3',
      17,
    );
    if (i % 2 === 0)
      for (const [u, h] of [
        [2.6, 2.1],
        [8.4, 2.85],
      ])
        slabBox(F, u - 0.05, u + 0.05, a, a + 0.1, L4, L4 + h, '#6b6f70', { k: 'metal', no: 'ud' });
  }
  slabBox(F, 10.4, 13.6, 60, 103, 15.9, 16.0, '#8fb9cf', { k: 'sheet' });
  for (const v of [10, 15]) slabBox(F, 4, 6.4, v, v + 2.6, L4, 16.9, '#2e3133');
  slabBox(F, 7, 7.08, 44, 44.08, EAVE, 23.5, '#c9ccc9', { k: 'metal' });
}

function wing(F) {
  // the old west wing and the link to it, seen only from outside
  F.mass(rect(-37, 29, -24.2, -11.9), -1.5, 14.6, { style: 'flats', c: '#e2d8c4', fh: 3.3, parapet: 0.8 });
  F.mass(rect(9.95, 15.1, -11.9, -0.06), -1, 14.2, { style: 'plain', c: '#e6dcc8', fh: 3.3, parapet: 0.6 });
  for (const y of [2.2, 5.5, 8.8, 12.1]) slabBox(F, -23, 9.6, -11.95, -10.9, y, y + 0.16, CREAM);
  for (let i = 0; i < 8; i++) slabBox(F, -23 + i * 4.6, -22.7 + i * 4.6, -11.95, -11.1, -1, 15.2, CREAM);
  for (let k = 0; k < 4; k++)
    for (let q = 0; q < 3; q++) {
      const y = 1.1 + k * 3.3,
        v = -9.6 + q * 3,
        P = [
          [9.9, y, v],
          [9.9, y, v + 1.3],
          [9.9, y + 2.5, v + 1.3],
          [9.9, y + 2.5, v],
        ];
      F.quad(
        P,
        [-1, 0, 0],
        '#9a5a3f',
        17,
        [
          [y, v],
          [y, v + 1.3],
          [y + 2.5, v + 1.3],
          [y + 2.5, v],
        ].map(([a, b]) => [a, b]),
      );
    }
  for (const [u, v, h] of [
    [-2, -16, 5],
    [2, -15, 6.5],
    [5, -18, 4.5],
    [8, -14, 5.5],
  ]) {
    slabBox(F, u - 0.04, u + 0.04, v - 0.04, v + 0.04, 14.6, 14.6 + h, '#cfd2d0', { k: 'metal' });
    slabBox(F, u - 0.5, u + 0.5, v - 0.1, v + 0.1, 14.6 + h * 0.6, 15.5 + h * 0.6, '#e9ebe8');
  }
}

function porch(F) {
  // the winged canopy on slanting legs, and the ground in front. Drawn RISE higher: the forecourt is level with the lobby
  const gy = (x, z) => ground(x, z) - F.y - RISE;
  F.on(0, 0, RISE);
  // black walk four metres wide to the door, a plain strip under the legs on both sides, lawn and clipped hedge before the stair bay [film of October 2026, 315 to 321 s; yg37BDfh8cI 4 to 10 s]
  F.slab(-7.6, 27.4, 0.1, 31.35, 0.2, { t: 0.9, k: 'tile', c: FL, edge: '#8f8a80' });
  F.slab(-1.3, 31.35, 0.1, 32.7, 0.2, { t: 0.9, k: 'tile', c: FL, edge: '#8f8a80' });
  F.slab(-1.3, 26.4, 0.1, 27.4, 0.2, { t: 0.9, k: 'tile', c: FL, edge: '#8f8a80' });
  for (const [v0, v1] of [
    [26.4, 27.4],
    [31.35, 32.7],
  ])
    F.slab(-7.6, v0, -1.3, v1, 0.19, { t: 0.9, k: 'concrete', c: '#b9b1a0', edge: '#8f8a80' });
  F.slab(-11, 26.4, -7.6, 32.7, 0.13, { t: 1.2, k: 'concrete', c: '#b7ab98' });
  F.slab(-7.6, 32.7, -0.05, 39.2, 0.12, { t: 0.9, k: 'leaf', c: '#6f9a45', edge: '#8f8a80' });
  F.hedge(-2.75, 33.2, -2.75, 38.6, 0.12, { h: 0.85, w: 0.9, c: '#4f7a30' });
  // two slabs, one above the other: the upper one larger with both ends tipped up, the lower one between the legs with the name on its front
  const a = 26.2,
    b = 32.4,
    c = 29.3,
    V1 = 27.12,
    V2 = 31.6;
  for (const e of [a, b]) {
    hexa(
      F,
      [
        [-7.4, 3.72, c],
        [-0.62, 3.72, c],
        [-0.62, 3.98, e],
        [-7.4, 3.98, e],
      ],
      [
        [-7.4, 4.1, c],
        [-0.62, 4.1, c],
        [-0.62, 4.3, e],
        [-7.4, 4.3, e],
      ],
      RUST,
      3,
    );
    F.quad(
      [
        [-7.36, 3.71, c],
        [-0.66, 3.71, c],
        [-0.66, 3.965, e],
        [-7.36, 3.965, e],
      ],
      [0, -1, 0],
      '#efe5d2',
      0,
      [
        [0, 0],
        [6.7, 0],
        [6.7, 3.1],
        [0, 3.1],
      ],
    );
    F.box(-4.01, (c + e) / 2, 3.76, 6.7, 0.4, 3.1, RUST, { no: 'udnsew', block: true });
  }
  slabBox(F, -6.85, -0.7, V1 + 0.2, V2 - 0.2, 3.08, 3.34, '#efe5d2', { ct: '#8d8170', block: true });
  slabBox(F, -6.9, -6.62, V1 - 0.02, V2 + 0.02, 2.9, 3.58, '#d9bf7c');
  F.sign('नंदन निलेकणी मुख्य इमारत\nNANDAN NILEKANI MAIN BUILDING', -6.94, (V1 + V2) / 2, 2.9, 4.4, 0.64, 'W', {
    bg: '#17407e',
    rim: '#e8e4d8',
  });
  // the legs: two arms rising from one foot, along the walk
  for (const v of [V1, V2]) {
    for (const s of [-1, 1]) {
      hexa(
        F,
        [
          [-3.9, 0.1, v - 0.2],
          [-3.9 + s * 0.42, 0.1, v - 0.2],
          [-3.9 + s * 0.42, 0.1, v + 0.2],
          [-3.9, 0.1, v + 0.2],
        ],
        [
          [-3.9 + s * 1.72, 3.8, v - 0.2],
          [-3.9 + s * 2.3, 3.8, v - 0.2],
          [-3.9 + s * 2.3, 3.8, v + 0.2],
          [-3.9 + s * 1.72, 3.8, v + 0.2],
        ],
        '#cdbd9f',
        3,
      );
      for (let q = 0; q < 4; q++)
        F.box(-3.9 + s * (0.42 + q * 0.47), v, 0.2 + q * 0.9, 0.55, 0.9, 0.36, '#000', { no: 'udnsew', block: true });
    }
    ghost(F, -3.9, v, 0.1, 1.5, 0.9, 0.42);
    ghost(F, -3.9, v, 1, 2.75, 1, 0.42);
  }
  for (const v of [28.4, 30.3]) F.tube(-3.8, v, 3.07, 'E', { r: 6 });
  F.entrance(-0.1, 30.5, 'W', 2.8);
  F.detail(() => {
    for (const [u, v] of [
      [-1.7, 26.85],
      [-1.7, 32.1],
    ])
      F.plant(u, v, 0.19, { h: 1.1 });
    for (const [u, v] of [
      [-6.9, 26.85],
      [-6.9, 32.1],
      [-5.6, 32.1],
    ])
      F.plant(u, v, 0.19, { h: 0.7, c: '#9b2340', r: 0.4 });
  });
  // round tree, hedge along the far side of the road, white cone lamps
  const [tu, tv] = [-9.5, 23.2];
  slabBox(F, tu - 0.09, tu + 0.09, tv - 0.09, tv + 0.09, -0.2, 2, '#6d5740', { k: 'wood', solid: true });
  for (let j = 0; j < 4; j++)
    for (let i = 0; i < 10; i++) {
      const P = (q, r) => {
        const e = [0.02, 0.24, 0.42, 0.6, 0.985][q] * PI,
          A = (r / 10) * 2 * PI,
          w = (r % 2 ? 1.85 : 1.65) * (q === 4 ? 0.05 : 1);
        return [tu + cos(A) * sin(e) * w, 2.65 + (q < 3 ? 1.25 : 0.75) * cos(e), tv + sin(A) * sin(e) * w];
      };
      face(F, [P(j, i), P(j, i + 1), P(j + 1, i + 1), P(j + 1, i)], '#5c8f38', 15, [tu, 2.6, tv]);
    }
  for (const [x0, z0, x1, z1] of [
    [224.2, 16, 218.6, 35],
    [217, 40.5, 212.4, 56],
  ]) {
    const A = F.local(x0, z0),
      B = F.local(x1, z1);
    F.hedge(...A, ...B, min(gy(x0, z0), gy(x1, z1)) - 0.15, { h: 1.15, w: 0.75, c: '#587a38' });
  }
  for (const [x, z] of [
    [222.6, 20.5],
    [217.6, 37.6],
    [212, 58.5],
  ]) {
    const [u, v] = F.local(x, z);
    const g = gy(x, z) + 0.4;
    slabBox(F, u - 0.05, u + 0.05, v - 0.05, v + 0.05, g - 1, g + 3.4, '#dcdcd4', { solid: true });
    hexa(
      F,
      [
        [u - 0.12, g + 3.35, v - 0.12],
        [u + 0.12, g + 3.35, v - 0.12],
        [u + 0.12, g + 3.35, v + 0.12],
        [u - 0.12, g + 3.35, v + 0.12],
      ],
      [
        [u - 0.34, g + 3.75, v - 0.34],
        [u + 0.34, g + 3.75, v - 0.34],
        [u + 0.34, g + 3.75, v + 0.34],
        [u - 0.34, g + 3.75, v + 0.34],
      ],
      '#f2f0e8',
    );
  }
  // open parking under the north part
  F.slab(-0.1, N0, 8.6, VA, 0.2, { t: 1.2, k: 'paver', c: '#8f8a80' });
  for (const [u, v, c] of [
    [3, 7.2, '#e4e4e0'],
    [3, 10.4, '#31518f'],
    [3.2, 16.8, '#dfe1de'],
  ]) {
    slabBox(F, u - 2.1, u + 2.1, v - 0.85, v + 0.85, 0.5, 1.15, c, { k: 'metal', solid: true, block: true });
    slabBox(F, u - 1.5, u + 2, v - 0.78, v + 0.78, 1.15, 2.0, '#1d2426', { k: 'metal' });
    slabBox(F, u - 1.45, u + 2.02, v - 0.8, v + 0.8, 2.0, 2.08, c, { k: 'metal' });
    for (const p of [-1.3, 1.3]) slabBox(F, u + p - 0.3, u + p + 0.3, v - 0.88, v + 0.88, 0.2, 0.8, '#161616');
  }
  F.sign('PARKING', -0.68, N0 + BN * 3, 2.4, 1.1, 0.4, 'W');
  F.tube(4.5, 12, 3.5, 0, { r: 8 });
  F.off();
}

// what stands in the lobby, all from the film of October 2026 (kU84BBXbVLA 314 to 342 s) and yg37BDfh8cI 9 to 25 s
// the broad hall south of the stair: black floor with rows of white dashes, tall windows to the west, open to the corridor, the wood wall at its south end [film 339 to 344 s]
function gratitude(F) {
  const W_ = '#f1f0ec',
    WD = '#7b5535',
    v1 = VB - 0.12,
    q = (u0, u1, y0, y1, v, c, k = 0) =>
      F.quad(
        [
          [u0, y0, v],
          [u1, y0, v],
          [u1, y1, v],
          [u0, y1, v],
        ],
        [0, 0, -1],
        c,
        k,
        [
          [u0, y0],
          [u1, y0],
          [u1, y1],
          [u0, y1],
        ],
      );
  F.slab(0.1, 38.15, ROOM - 0.1, VB, MID, { t: 2.7, k: 'tile', c: FL });
  F.detail(() => {
    for (let i = 0; i < 9; i++)
      for (let u = 0.95 + (i % 2) * 0.62; u < 11; u += 1.25) {
        const v = 39.5 + i * 1.55;
        F.quad(
          [
            [u, MID + 0.012, v],
            [u + 0.6, MID + 0.012, v],
            [u + 0.6, MID + 0.012, v + 0.09],
            [u, MID + 0.012, v + 0.09],
          ],
          [0, 1, 0],
          '#e9e9e4',
          0,
          [
            [0, 0],
            [0.6, 0],
            [0.6, 0.09],
            [0, 0.09],
          ],
        );
      }
  });
  F.windows(0.12, VB, 0.12, 43.4, {
    y: -1,
    h: 5.8,
    t: 0.24,
    c1: WALL,
    c2: LIGHT,
    bay: 2.75,
    w: 2.0,
    sill: 3.15,
    head: 5.05,
    frame: '#f0ebe0',
  });
  F.wall(0.2, VB - 0.06, ROOM, VB - 0.06, { y: MID, h: 3.1, t: 0.12, c: W_ });
  for (const v of [43.6, 49.1]) {
    slabBox(F, ROOM - 0.36, ROOM + 0.3, v - 0.33, v + 0.33, MID, 4.8, '#c3b79f', { k: 'concrete', solid: true, block: true });
    slabBox(F, ROOM - 0.39, ROOM + 0.33, v - 0.36, v + 0.36, MID, MID + 0.5, BLACK, { k: 'tile', no: 'd' });
    slabBox(F, 0.3, ROOM - 0.36, v - 0.15, v + 0.15, 4.42, 4.8, '#d6ccb0');
  }
  slabBox(F, ROOM - 0.5, ROOM + 0.06, 37.9, 38.3, MID, 4.8, '#c3b79f', { k: 'concrete', solid: true, block: true });
  slabBox(F, ROOM - 0.12, ROOM + 0.12, 38.1, VB, 4.45, 4.8, '#d6ccb0');
  slabBox(F, 3.5, 9.7, v1 - 0.22, v1, MID, MID + 2.95, WD, { k: 'wood', solid: true, block: true });
  F.sign('WALL OF GRATITUDE', 6.6, v1 - 0.23, MID + 2.45, 3.3, 0.32, 'N', { bg: '#553820', fg: '#f4efe2', board: false });
  for (const [u, w, h] of [
    [8.75, 0.55, 0.62],
    [5.6, 1.3, 0.95],
  ])
    slabBox(F, u - w, u + w, v1 - 0.27, v1 - 0.22, MID + 1.38, MID + 1.38 + h, '#0f1114', { k: 'metal' });
  F.detail(() => {
    for (let i = 0; i < 24; i++)
      for (const y of [0.72, 0.92, 1.12]) q(3.82 + i * 0.235, 3.98 + i * 0.235, MID + y, MID + y + 0.11, v1 - 0.235, '#cdb67c');
    for (let i = 0; i < 8; i++) F.plant(3.9 + i * 0.77, v1 - 0.62, MID, { h: 0.6 + 0.15 * (i % 2), r: 0.24 });
    F.box(10.55, v1 - 0.08, MID + 2.05, 0.16, 0.3, 0.16, '#17191b');
    F.box(10.55, v1 - 0.17, MID + 2.1, 0.1, 0.18, 0.03, '#ffe9c4', { k: 'lamp' });
  });
  F.glow(10.55, v1 - 0.6, MID + 2.2, 4, 0.5);
  F.box(2.1, 52.7, MID + 0.5, 1.1, 1.3, 0.05, '#dcd6c8', { rot: -35, solid: true });
  F.detail(() => {
    for (const s of [-1, 1]) F.box(2.1 + s * 0.4, 52.7 + s * 0.28, MID, 0.05, 0.55, 0.3, '#8f9699', { k: 5, rot: -35 });
  });
  for (const v of [41, 46.4, 51.4]) for (const u of [3.4, 8.6]) F.tube(u, v, 4.75, 'E', { r: 6.5 });
  F.unsure('This hall is on film for 4 s: its depth and the places of the pillars are estimated', 8.2, 41.4, MID + 1.6);
  F.unsure('Donor board: seen, its text was not readable, so it is left blank', 2.6, 52, MID + 1.6);
}
function lobby(F) {
  const W_ = '#f1f0ec',
    BZ = '#5a3a24',
    CU = '#b5673a';
  // white panel before the lifts, a round golden plate in place of the emblem, five pots
  slabBox(F, 5, 7.2, 29, 31.4, MID - 0.1, 4.8, W_, { solid: true, block: true });
  for (let i = 0; i < 12; i++) {
    const p = (q) => [4.96, MID + 2.3 + 0.45 * sin(q), 30.2 + 0.45 * cos(q)],
      a = -PI / 2 + (PI * i) / 12,
      b = a + PI / 12;
    F.quad([p(a), p(b), p(PI - b), p(PI - a)], [-1, 0, 0], '#c79a3a', 5, [
      [0, 0],
      [1, 0],
      [1, 1],
      [0, 1],
    ]);
  }
  F.glow(4.2, 30.2, MID + 2.9, 3.5, 0.8);
  F.detail(() => {
    for (let i = 0; i < 5; i++)
      F.plant(4.66, 29.2 + i * 0.5, MID, { h: [1.05, 0.75, 0.95, 0.75, 1.05][i], r: 0.3, c: i % 4 ? '#4f7a36' : '#6b4a55' });
  });
  slabBox(F, 5.1, 7.1, 31.4, 31.43, MID, MID + 2.5, '#17181a', { k: 'tile' });
  for (const u of [5.6, 6.6]) {
    slabBox(F, u - 0.4, u + 0.4, 31.42, 31.46, MID, MID + 2.1, '#aeb3b4', { k: 'metal' });
    slabBox(F, u - 0.008, u + 0.008, 31.45, 31.47, MID, MID + 2.1, '#4a4d4e');
  }
  F.detail(() => {
    for (const u of [5.6, 7.6]) slabBox(F, u - 0.8, u + 0.8, 27.13, 27.18, MID + 0.8, MID + 1.9, '#46564f');
  }); // photo boards in the passage, plain
  // glass room: copper-domed shrine on a dark foot, wall of plants, wooden floor
  const a = 8.3,
    b = 11.5,
    c = 31.95,
    d = 34.45,
    y = MID + 0.06;
  F.slab(a, c, b, d, y, { t: 0.2, k: 'wood', c: '#a9733f' });
  F.pane(a, c, a, d, y, 2.7);
  F.pane(a, d, b, d, y, 2.7);
  F.pane(a, c, b, c, y, 2.7);
  slabBox(F, a - 0.05, b, c - 0.05, d + 0.05, y + 2.7, 4.82, W_);
  for (const [u, v] of [
    [a, c],
    [a, d],
    [a + 1.5, d],
  ])
    slabBox(F, u - 0.03, u + 0.03, v - 0.03, v + 0.03, y, y + 2.7, '#33383a', { k: 'metal' });
  slabBox(F, b - 0.3, b - 0.02, c + 0.05, d - 0.05, y, y + 2.65, '#4f7a36', { k: 'leaf' });
  slabBox(F, b - 0.02, b + 0.06, c - 0.05, d + 0.05, MID, 4.82, W_, { solid: true, block: true });
  slabBox(F, 7.55, 8.15, 34.5, 35, MID, 4.82, W_, { solid: true, block: true }); // white pier beside it
  hexa(
    F,
    [
      [9.2, y, 32.7],
      [10.3, y, 32.7],
      [10.3, y, 33.7],
      [9.2, y, 33.7],
    ],
    [
      [9.35, y + 0.95, 32.85],
      [10.15, y + 0.95, 32.85],
      [10.15, y + 0.95, 33.55],
      [9.35, y + 0.95, 33.55],
    ],
    '#4a4038',
    5,
  );
  for (const u of [9.4, 10.1])
    for (const v of [32.9, 33.5]) slabBox(F, u - 0.04, u + 0.04, v - 0.04, v + 0.04, y + 0.95, y + 1.6, '#8a5a30', { k: 'wood' });
  F.box(9.75, 33.2, y + 1.6, 1, 0.07, 0.9, '#8a5a30', { k: 'wood' });
  for (const [r, h, q] of [
    [0.42, 0.12, 0],
    [0.4, 0.14, 0.12],
    [0.31, 0.12, 0.26],
    [0.17, 0.1, 0.38],
    [0.05, 0.24, 0.48],
  ])
    F.col(9.75, 33.2, y + 1.67 + q, h, { round: 1, w: 2 * r, c: CU, k: 'metal' });
  F.box(9.75, 33.2, y + 0.95, 0.22, 0.42, 0.2, '#c9a03a', { k: 5 });
  F.glow(9.75, 33.2, y + 2.4, 3.6, 0.9);
  // seated bronze figure, kept plain, behind rope posts
  slabBox(F, 4.75, 5.95, 35.6, 37.4, MID, MID + 0.35, '#1b1b1d', { k: 'tile', solid: true });
  const B = (u, v, h, w, t, e) => F.box(u, v, MID + 0.35 + h, w, t, e, BZ, { k: 5 });
  F.detail(() => {
    B(5.35, 36.75, 0, 0.62, 0.45, 0.55);
    B(5.35, 37.02, 0.45, 0.62, 0.6, 0.1);
    const Y = MID + 0.35,
      V3 = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]],
      X = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]],
      nn = (a) => {
        const l = Math.hypot(...a) || 1;
        return a.map((q) => q / l);
      };
    // rounded limb through a list of [u,height,v,radius]; every piece is a closed ring of ten faces
    const limb = (P, w = 1, n = 10) => {
      const R = P.map((p, i) => {
        const d = nn(V3(P[Math.min(i + 1, P.length - 1)], P[Math.max(i - 1, 0)])),
          a = nn(X(d, Math.abs(d[1]) > 0.8 ? [0, 0, 1] : [0, 1, 0])),
          b = X(d, a);
        return Array.from({ length: n }, (_, k) => {
          const t = (k / n) * 6.2832,
            c = Math.cos(t) * p[3] * w,
            s = Math.sin(t) * p[3];
          return [p[0] + a[0] * c + b[0] * s, Y + p[1] + a[1] * c + b[1] * s, p[2] + a[2] * c + b[2] * s];
        });
      });
      for (let i = 0; i < P.length - 1; i++) {
        const m = [(P[i][0] + P[i + 1][0]) / 2, Y + (P[i][1] + P[i + 1][1]) / 2, (P[i][2] + P[i + 1][2]) / 2];
        for (let k = 0; k < n; k++) {
          const j = (k + 1) % n;
          face(F, [R[i][k], R[i][j], R[i + 1][j], R[i + 1][k]], BZ, 5, m);
        }
      }
    };
    limb(
      [
        [5.35, 0.44, 36.8, 0.17],
        [5.35, 0.55, 36.8, 0.18],
        [5.35, 0.75, 36.79, 0.185],
        [5.35, 0.92, 36.77, 0.2],
        [5.35, 1, 36.77, 0.17],
        [5.35, 1.05, 36.76, 0.07],
        [5.35, 1.12, 36.74, 0.055],
      ],
      1.25,
    );
    limb(
      [
        [5.35, 1.09, 36.74, 0.04],
        [5.35, 1.12, 36.73, 0.075],
        [5.35, 1.18, 36.72, 0.098],
        [5.35, 1.25, 36.72, 0.104],
        [5.35, 1.31, 36.73, 0.09],
        [5.35, 1.36, 36.74, 0.055],
        [5.35, 1.375, 36.74, 0.004],
      ],
      0.9,
    );
    for (const s of [-1, 1]) {
      limb([
        [5.35 + s * 0.12, 0.52, 36.8, 0.1],
        [5.35 + s * 0.14, 0.53, 36.5, 0.098],
        [5.35 + s * 0.15, 0.51, 36.26, 0.085],
        [5.35 + s * 0.15, 0.47, 36.2, 0.075],
      ]);
      limb([
        [5.35 + s * 0.15, 0.52, 36.24, 0.07],
        [5.35 + s * 0.15, 0.3, 36.21, 0.075],
        [5.35 + s * 0.15, 0.07, 36.22, 0.055],
      ]);
      limb([
        [5.35 + s * 0.15, 0.04, 36.28, 0.045],
        [5.35 + s * 0.155, 0.035, 36.1, 0.04],
        [5.35 + s * 0.155, 0.03, 36.03, 0.02],
      ]);
      limb([
        [5.35 + s * 0.2, 0.96, 36.78, 0.07],
        [5.35 + s * 0.27, 0.82, 36.76, 0.062],
        [5.35 + s * 0.29, 0.64, 36.7, 0.055],
      ]);
      limb([
        [5.35 + s * 0.29, 0.65, 36.72, 0.055],
        [5.35 + s * 0.25, 0.63, 36.5, 0.045],
        [5.35 + s * 0.19, 0.63, 36.36, 0.035],
        [5.35 + s * 0.17, 0.62, 36.29, 0.02],
      ]);
    }
    for (const [u, v] of [
      [4.65, 35.25],
      [6.15, 35.25],
      [6.15, 37.5],
    ]) {
      F.box(u, v, MID, 0.05, 0.95, 0.05, '#c9ccce', { k: 5 });
      F.box(u, v, MID, 0.28, 0.03, 0.28, '#c9ccce', { k: 5 });
    }
    F.box(5.4, 35.25, MID + 0.76, 1.5, 0.035, 0.035, '#26282a', { k: 10 });
    F.box(6.15, 36.37, MID + 0.76, 0.035, 0.035, 2.25, '#26282a', { k: 10 });
  });
  ghost(F, 5.45, 36.4, MID, 1.5, 1, 2.4);
  // bright blue pool between rubble walls under the upper flight, white columns standing in it, glass toward the statue
  F.slab(1.2, 35.42, 4.4, 38.03, MID - 0.2, { t: 0.3, k: 'water', c: '#2f9fe0' });
  slabBox(F, 4.4, 4.56, 35.42, 38.03, MID - 0.6, MID + 0.12, W_, { solid: true });
  F.pane(4.48, 35.42, 4.48, 38, MID + 0.12, 2.1);
  slabBox(F, 1.2, 1.27, 35.4, 38.03, MID - 0.5, 3.12, '#9a8f80', { k: 'rock' });
  slabBox(F, 1.2, 4.5, 37.95, 38.04, MID - 0.5, 5.9, '#9a8f80', { k: 'rock', block: true });
  for (const [u, h] of [
    [2.2, 1.75],
    [3.5, 2.4],
  ])
    slabBox(F, u - 0.13, u + 0.13, 37.2, 37.46, MID - 0.2, MID + h, W_);
  F.glow(2.8, 36.7, 3, 4.2, 1.3);
  // white dashes let into the floor, two stripes where the lobby meets the corridor
  F.detail(() => {
    const w = (u, v, l, t) => F.box(u, v, MID + 0.001, l, 0.012, t, '#e9e9e4', { no: 'd' });
    for (let u = 7.8; u < 14; u += 1.25) w(u, 28.1, 0.6, 0.08);
    for (let u = 6.9; u < 14; u += 1.25) w(u, 35.6, 0.6, 0.08);
    for (const v of [27.25, 38.0]) w(12.95, v, 2.4, 0.12);
  });
  F.unsure('Lobby: every piece is on film, the distances between them are estimated', 7.6, 30.2, MID + 1.6);
  F.unsure('Is the lobby open to the floor above here? A net is seen overhead, the edge is not', 4.2, 28.2, MID + 2.4);
}
// dark flight with light edges, a broad wooden band on both sides
function flight(F, u, v, s, w, L, y0, y1) {
  const n = 10,
    W = [[-w / 2 + 0.04], [w / 2 - 0.04]];
  F.detail(() => {
    for (let i = 0; i < n; i++)
      F.box(u + s * ((i * L) / n + 0.02), v, y0 + ((i + 1) * (y1 - y0)) / n - 0.004, 0.045, 0.012, w - 0.14, '#c9a63a', { no: 'd' });
  });
  for (const [q] of W)
    for (const e of [-1, 1]) {
      const V = v + q + e * 0.03,
        P = [
          [u, y0 + 0.5, V],
          [u + s * L, y1 + 0.5, V],
          [u + s * L, y1 + 0.75, V],
          [u, y0 + 0.75, V],
        ];
      F.quad(P, [0, 0, e], '#8a4526', 4, [
        [0, 0],
        [L, 0],
        [L, 0.25],
        [0, 0.25],
      ]);
    }
}
// the garden exit: level concrete path between two low white walls with stone tops, a wide pale apron beyond
function exit(F) {
  for (const v of [35.32, 38.14]) {
    slabBox(F, 14.6, 19.6, v - 0.125, v + 0.125, 0.6, MID + 0.66, '#eeeae0', { solid: true });
    slabBox(F, 14.56, 19.64, v - 0.16, v + 0.16, MID + 0.66, MID + 0.72, '#b3aa9a', { k: 'stone' });
  }
  F.slab(14.5, 35.44, 19.7, 38.02, MID - 0.02, { t: 1, k: 'concrete', c: '#b7ab98' });
  F.slab(19.7, 32.6, 27, 41, 1.62, { t: 0.8, k: 'concrete', c: '#b7ab98' });
}
function inside(F) {
  // ---- floors. MID: the whole east corridor, the upper lobby, the office. First floor over everything with the stair's void
  F.slab(ROOM - 0.1, 0, 14.5, VE, MID, { t: 2.7, k: 'tile', c: FL, edge: '#c8bda6' });
  F.stair(-0.02, 29.86, 'E', 5.6, 4.54, MID - 0.28, MID, { rise: 0.03, foot: 2.4, k: 'tile', c: FL });
  F.slab(4.5, 27, ROOM - 0.1, 38.15, MID, { t: 2.7, k: 'tile', c: FL });
  F.deck(
    [
      [0.1, 0.3],
      [14.45, 0.3],
      [14.45, VE],
      [0.1, VE],
      [0.1, 38.05],
      [4.5, 38.05],
      [4.5, 32.72],
      [0.1, 32.72],
    ],
    L1,
    { t: 0.3, k: 'tile', c: FL, under: '#e4dccb' },
  );
  // ---- lobby: one level black floor from the porch, main stair in the glazed bay
  lobby(F);
  gratitude(F);
  exit(F);
  const st = { k: 'tile', c: '#2a2b2d', rail: 'both', rc: '#8494a3' };
  F.stair(4.5, 34.04, 'W', 2.66, 3.3, MID, 3.4, { foot: 2.7, ...st });
  flight(F, 4.5, 34.04, -1, 2.66, 3.3, MID, 3.4);
  F.slab(-1.05, 32.72, 1.2, 38.05, 3.4, { t: 4.4, k: 'tile', c: FL, edge: LIGHT });
  ghost(F, 0.08, 35.38, -1, 2.25, 4.3, 5.3);
  F.wall(1.2, 32.67, 4.52, 32.67, { y: -0.9, h: 2.59, t: 0.1, c: WALL });
  F.stair(1.2, 36.7, 'E', 2.66, 3.3, 3.4, L1, { solid: false, ...st });
  flight(F, 1.2, 36.7, 1, 2.66, 3.3, 3.4, L1);
  F.rail(
    [
      [4.5, 32.8],
      [4.5, 35.32],
    ],
    L1,
    { style: 'pipe', c: '#c6c9c8' },
  );
  // lobby walls. West: door and a grid of panes
  F.wall(0.12, 27, 0.12, 32.65, { y: -1, h: 5.8, t: 0.24, c1: LIGHT, c2: WALL, holes: [{ at: 2.83, w: 5.3, y0: MID + 0.72, h: 2.6 }] });
  F.pane(0.12, 27.2, 0.12, 29.05, MID - 0.28, 2.6);
  F.pane(0.12, 31.95, 0.12, 32.46, MID - 0.28, 2.6);
  for (const v of [27.2, 28.15, 29.05, 31.95, 32.46])
    slabBox(F, 0.06, 0.18, v - 0.03, v + 0.03, MID - 0.28, MID + 2.32, '#33383a', { k: 'metal' });
  slabBox(F, 0.05, 0.19, 27.2, 32.46, MID + 2.1, MID + 2.18, '#33383a', { k: 'metal' }); // glass front, open in the middle
  F.wall(0.2, 27.07, ROOM, 27.07, { y: -1, h: 5.8, t: 0.12, c: WALL });
  F.wall(0.1, 38.1, ROOM, 38.1, { y: -1, h: 9.1, t: 0.12, c: WALL, holes: [{ at: 8.75, w: 5.5, y0: MID + 0.96, h: 2.79 }] });
  F.wall(0.1, 32.66, ROOM, 32.66, { y: 4.8, h: 3.3, t: 0.12, c: WALL });
  slabBox(F, ROOM - 0.1, ROOM + 0.1, 27.07, 38.1, 4.45, 4.8, '#d6ccb0');
  slabBox(F, ROOM - 0.1, ROOM + 0.1, 32.66, 38.1, 7.75, 8.1, '#d6ccb0');
  F.tube(3, 30, 4.75, 'E', { r: 7 });
  F.tube(9.8, 30.5, 4.75, 0, { r: 7 });
  F.tube(9.5, 35.4, 4.75, 0, { r: 6 });
  F.tube(8, 35.4, 8.05, 0, { r: 7.5 });
  F.fan(8.5, 35, 8.1);
  // first floor by the stair: two lifts in black stone, a glass cabinet with its lettering [film 381 to 391 s]
  slabBox(F, 5.0, 7.4, 32.72, 32.75, L1, L1 + 2.6, '#17181a', { k: 'tile' });
  for (const u of [5.65, 6.75]) {
    slabBox(F, u - 0.42, u + 0.42, 32.74, 32.78, L1, L1 + 2.1, '#aeb3b4', { k: 'metal' });
    slabBox(F, u - 0.008, u + 0.008, 32.77, 32.79, L1, L1 + 2.1, '#4a4d4e');
  }
  slabBox(F, 7.4, 11, 37.72, 38.03, L1, L1 + 2.2, '#6b4a30', { k: 'wood', solid: true });
  slabBox(F, 7.5, 10.9, 37.69, 37.72, L1 + 0.5, L1 + 2.1, '#8fa3a6', { k: 'metal' });
  F.sign('WALL OF ACHIEVEMENTS', 9.2, 37.7, L1 + 2.26, 2.6, 0.24, 'N', { bg: '#e3dabd', fg: '#2a2422', board: false });
  F.unsure('This cabinet is on film; that it hangs on this very wall is a guess', 9.2, 37.4, L1 + 1.5);
  // ---- corridor walls with doors, signs, the black stone band
  const doors = [];
  for (let v = 5; v < 26; v += 6.4) doors.push(v);
  doors.push(40.8);
  for (let v = 58; v < 107; v += 6.8) doors.push(v);
  const strip = (y, h) => {
    for (const [a, b] of y === MID
      ? [[0.3, 27.07]]
      : [
          [0.3, 32.66],
          [38.1, VB],
        ])
      F.wall(ROOM, a, ROOM, b, { y, h, t: 0.12, c: WALL });
    F.wall(ROOM, VB, ROOM, VE, { y, h, t: 0.12, c: WALL });
  };
  strip(MID, 3.1);
  strip(L1, 3.0);
  for (const [a, b] of [
    [0.3, 27],
    [VB, VE],
  ])
    slabBox(F, ROOM + 0.05, ROOM + 0.09, a, b, MID, MID + 0.5, BLACK, { k: 'tile', no: 'dw' });
  for (const L of [MID, L1])
    doors.forEach((v, i) => {
      if (L === MID && v > 38 && v < VB) return;
      slabBox(F, ROOM + 0.05, ROOM + 0.12, v - 0.6, v + 0.6, L, L + 2.35, '#4c3524', { k: 'wood' });
      slabBox(F, ROOM + 0.1, ROOM + 0.14, v - 0.5, v + 0.5, L + 0.05, L + 2.1, i % 3 ? '#6b8794' : '#7a5a3c', { k: 'wood' });
      F.detail(() => {
        F.box(ROOM + 0.17, v + 0.38, L + 1, 0.05, 0.12, 0.04, '#d6d2c4', { k: 5 });
      });
      if (i % 2 === 0) {
        slabBox(F, ROOM + 0.05, ROOM + 0.1, v + 2.2, v + 4, L + 1.3, L + 2.2, '#22292c', { k: 'metal' });
        F.detail(() => {
          for (let q = 0; q < 4; q++)
            slabBox(F, ROOM + 0.09, ROOM + 0.13, v + 2.2 + q * 0.6 - 0.02, v + 2.2 + q * 0.6 + 0.02, L + 1.3, L + 2.2, '#e4ddca');
        });
      }
    });
  F.detail(() => {
    for (let i = 0; i < 5; i++) {
      const v = 62.5 + i * 0.34;
      F.box(ROOM + 0.2, v, MID + 0.55, 0.16, 0.5, 0.16, '#c22a1e', { k: 5 });
      F.box(ROOM + 0.2, v, MID + 1.05, 0.06, 0.1, 0.06, '#1a1a1a');
    }
    for (const [a, b] of [
      [1, 26.9],
      [VB + 0.1, 108],
    ])
      for (const q of [0, 0.07, 0.13])
        F.box(ROOM + 0.1, (a + b) / 2, L1 - 0.62 - q, 0.05, 0.05, b - a, q === 0.07 ? '#3b3b3c' : '#8e8a80', { k: 5 });
  });
  for (const v of EC) {
    if (v > 1 && v < 108)
      for (const L of [L1, L2]) slabBox(F, ROOM + 0.06, 14.2, v - 0.13, v + 0.13, L - 0.62, L - 0.3, '#d9d0b8', { no: 'uew' });
  }
  for (let v = 4; v < 108; v += 7.4) {
    F.tube(13, v, L1 - 0.32, 0);
    F.tube(13, v + 1.5, L2 - 0.32, 0);
  }
  for (const L of [MID, L1]) {
    F.wall(ROOM, 0.36, 14.3, 0.36, { y: L, h: 3, t: 0.1, c: WALL });
    F.box(13, 0.44, L, 1.1, 2.15, 0.06, '#5a4632', { k: 'wood' });
  }
  F.wall(ROOM, VE - 0.08, 14.4, VE - 0.08, { y: MID, h: 3.1, t: 0.14, c: WALL });
  F.box(13, VE - 0.19, MID, 1.1, 2.15, 0.06, '#5a4632', { k: 'wood' });
  for (const [v, L] of [
    [24, MID],
    [72.4, MID],
    [92, MID],
    [45, L1],
    [90, L1],
  ])
    F.bench(ROOM + 0.42, v, L, 1.8, 'E', { c: '#3a3a3c' });
  F.detail(() => {
    for (const v of [39.4, 80.4, 85.1]) F.plant(14, v, MID, { h: 0.9 });
    F.box(12, 106.5, MID, 0.4, 0.7, 0.4, '#2f62b0', { k: 5, solid: true });
  });
  // ---- rooms behind the west windows: shut
  F.unsure('Offices behind these doors: no picture of the insides, so they stay shut', ROOM + 0.4, 58, MID + 1.5);
  // ---- people
  F.person(-6.3, 28.1, 0.2 + RISE, 200, 'g', {
    hub: [-6, 28.7],
    say: ['MB ke porch pe milte hain, bola tha. Main toh yahin hoon. || We said we would meet at the MB porch. Well, I am here.'],
  });
  F.person(-5.7, 29.3, 0.2 + RISE, 20, 'b', {
    hub: [-6, 28.7],
    say: [
      'Teen signature, do office, ek form. Bas graduate hone hi {wala|wali} hoon. || Three signatures, two offices, one form. I am just about to graduate.',
    ],
  });
  F.person(12.9, 30.2, MID, 'E', 'p', { say: ['Haan, boliye. Office dhoondh rahe hain? || Yes, tell me. Are you looking for an office?'] });
  F.person(12.8, 65.6, MID, 140, 'b', {
    hub: [13.2, 66.1],
    say: [
      'May mein bhi yeh corridor thanda rehta hai. AC se better hai yaar. || This corridor stays cool even in May. It is better than an AC.',
    ],
  });
  F.person(13.5, 66.8, MID, 320, 'g', {
    hub: [13.2, 66.1],
    say: [
      'Jaldi aa jaun toh khambe {ginta|ginti} hoon. Aaj phir gin liye. || When I am early I count the pillars. I have counted them again today.',
    ],
  });
  F.person(ROOM + 0.42, 90, L1, 'E', 'g', {
    seat: 0.45,
    say: [
      'Baarish mein yahin se SOM nikal {jaata|jaati} hoon. Joote sookhe rehte hain. || In the rain I go through here to SOM. My shoes stay dry.',
    ],
  });
}

function annex(F) {
  // four storeys at the south end; its first floor is a passage out to the link deck at 61.0
  const Y = 4.9,
    u0 = 6.9,
    u1 = 21.9,
    v0 = VE + 0.12,
    v1 = 122,
    C = '#e0d4bb',
    M = (r, a, b, o) => F.mass(rect(...r), a, b, { style: 'flats', c: C, fh: 3.3, parapet: 0, ...o });
  M([u0, u1, v0, v1], -1.6, Y - 0.3, { style: 'concrete' });
  F.deck(rect(u0, u1, VE, v1), Y, { t: 0.3, k: 'mosaic', c: '#b3ac9c', under: '#e4dccb' });
  M([u0, ROOM - 0.06, v0, v1], Y, 8.0);
  M([14.55, u1, v0, 115.85], Y, 8.0);
  M([ROOM - 0.06, u1, 118.95, v1], Y, 8.0);
  M([u0, u1, v0, v1], 8.0, 14.7, { parapet: 0.8 });
  F.wall(ROOM, v0, ROOM, 118.9, { y: Y, h: 3.1, t: 0.12, c: WALL });
  F.wall(14.5, 115.85, 14.5, VE, { y: Y, h: 3.1, t: 0.12, c: WALL });
  F.wall(14.5, 115.9, u1, 115.9, { y: Y, h: 3.1, t: 0.12, c: WALL });
  F.wall(ROOM, 118.9, u1, 118.9, { y: Y, h: 3.1, t: 0.12, c: WALL });
  F.wall(u1 - 0.1, 115.9, u1 - 0.1, 118.9, { y: Y, h: 3.1, t: 0.22, c1: WALL, c2: C, holes: [{ at: 1.48, w: 2, h: 2.35 }] });
  for (const v of [116.38, 118.38])
    slabBox(F, u1 - 1.1, u1 - 0.2, v - (v < 117 ? 0.05 : -0.01), v + (v < 117 ? 0 : 0.06), Y, Y + 2.3, '#5d7f8f', {
      k: 'wood',
      solid: true,
    });

  for (const [u, v] of [
    [13, 112],
    [13, 117.4],
    [18.5, 117.4],
  ])
    F.tube(u, v, 7.98, 0);
  F.unsure('Inside of the annexe: only that you can walk through to the bridge is known', 13, 117.4, Y + 1.6);
  slabBox(F, u1 - 0.02, u1 + 1, 115.6, 119.2, Y + 3.0, Y + 3.12, CREAM); // a small sunshade over the door
  // stair tower with slits
  slabBox(F, 17.6, u1 + 0.35, v0 - 0.02, 113.4, -1.6, 16.4, '#d8c9ab', { k: 'concrete', solid: true, block: true });
  for (let k = 0; k < 5; k++)
    for (const v of [110.2, 111.2, 112.2]) slabBox(F, u1 + 0.3, u1 + 0.37, v - 0.12, v + 0.12, 0.8 + k * 3.1, 2.9 + k * 3.1, '#23282a');
  slabBox(F, 17.4, u1 + 0.55, v0 - 0.1, 113.6, 16.4, 16.6, CREAM);
  // balconies: south and west, slabs with solid fronts
  for (const y of [0.6, Y, 8.2, 11.5]) {
    slabBox(F, u0, u1, v1, v1 + 1.3, y - 0.18, y, CREAM);
    slabBox(F, u0, u1, v1 + 1.2, v1 + 1.3, y, y + 0.85, '#e9dfcb');
    slabBox(F, u0 - 1.2, u0, 112, v1 + 1.3, y - 0.18, y, CREAM);
    slabBox(F, u0 - 1.2, u0 - 1.1, 112, v1 + 1.3, y, y + 0.85, '#e9dfcb');
  }
  for (const u of [u0 - 1.1, 10.6, 14.4, 18.2, u1 - 0.1])
    slabBox(F, u - 0.13, u + 0.13, v1 + 1, v1 + 1.32, -1.6, 15.5, CREAM, { solid: true });
  slabBox(F, u0 - 1.25, u1 + 0.1, v1 - 0.1, v1 + 1.4, 14.7, 14.85, CREAM);
}

// ============================================================ corridor from the Main Building to the auditorium
// frame: u runs along our footpath, v across it; the auditorium's north wall is at v 3.54
// covered walk going south from the auditorium's corridor to the way under the bridge square [film 429 to 438 s; its line from the air]
function walk(F) {
  const Y = 0.25,
    L = 31.5;
  F.slab(-1.75, 0.6, 1.75, 35.3, Y, { t: 1.1, k: 'tile', c: '#3b3e40', edge: '#8f8c82' });
  roof_(F, (s, q) => [s, q], 0.7, L, Y);
  for (let v = 2.2; v < L; v += 2.5) for (const s of [-1.5, 1.5]) pillar(F, s, v, Y, s < 0 ? 90 : -90);
  for (let v = 4.6; v < L; v += 6) F.glow(0, v, Y + 2.6, 6, 0.6);
  F.unsure('This walk is on film; its exact line under the trees is taken from the air', 0, 14, Y + 1.7);
}
const pillar = (F, u, v, Y, dir) => {
  F.box(u, v, Y - 0.35, 0.35, 3.27, 0.35, '#b39d8e', { k: 'concrete', solid: true, block: true, no: 'd' });
  const a = dir * RAD;
  F.detail(() => F.col(u + sin(a) * 0.26, v + cos(a) * 0.26, Y + 2.3, 0.32, { round: 1, w: 0.17, c: '#17191b', k: 5 }));
};
// flat pale ceiling, thin white edge, slightly curved white top. m turns (across, along) into the frame's u,v
function roof_(F, m, a, b, Y) {
  const n = 8,
    h = 1.95,
    rise = 0.5,
    R = (h * h + rise * rise) / (2 * rise),
    arc = (s) => Y + 3.06 + sqrt(R * R - s * s) - (R - rise),
    q3 = (s, y, t) => {
      const [u, v] = m(s, t);
      return [u, y, v];
    },
    w0 = m(0, 0),
    w1 = m(1, 0),
    ax = [w1[0] - w0[0], w1[1] - w0[1]];
  for (let q = 0; q < n; q++) {
    const s = -h + (2 * h * q) / n,
      e = s + (2 * h) / n,
      k = (s + e) / 2 / R;
    F.quad(
      [q3(s, arc(s), a), q3(e, arc(e), a), q3(e, arc(e), b), q3(s, arc(s), b)],
      [ax[0] * k, sqrt(1 - k * k), ax[1] * k],
      '#e6e8e6',
      0,
      [
        [s, a],
        [e, a],
        [e, b],
        [s, b],
      ],
    );
    for (const t of [a, b])
      face(F, [q3(s, Y + 3.06, t), q3(e, Y + 3.06, t), q3(e, arc(e), t), q3(s, arc(s), t)], '#eceeec', 0, q3(0, Y + 3.1, (a + b) / 2));
  }
  const p = m(-h, a),
    r = m(h, b);
  F.slab(min(p[0], r[0]), min(p[1], r[1]), max(p[0], r[0]), max(p[1], r[1]), Y + 3.06, {
    t: 0.15,
    k: 'paint',
    c: '#eceeec',
    edge: '#eceeec',
    under: '#c9ccc6',
    walk: false,
  });
}
function corridor(F) {
  const Y = 0.25,
    H = 3.4,
    W0 = 3.8,
    W1 = 26.1,
    posts = '#aeb6ba';
  F.slab(-28.02, -1.75, W0, 1.75, Y, { t: 1.1, k: 'tile', c: '#3b3e40', edge: '#8f8c82' });
  F.slab(W0, -1.75, W1, 3.54, Y, { t: 1.1, k: 'stone', c: '#7d817c', edge: '#8f8c82' });
  // the narrow part: square stone-faced columns close together, flat pale ceiling, thin white slightly curved top
  roof_(F, (s, q) => [q, s], -27.9, W0 - 0.16, Y);
  for (let u = -27; u < W0 - 1; u += 2.5)
    for (const v of [-1.5, 1.5]) {
      if (v > 0 && ((u > -14.6 && u < -10.8) || (u > -10.4 && u < -5.4))) continue;
      pillar(F, u, v, Y, v < 0 ? 0 : 180);
    }
  for (let u = -24; u < W0; u += 6) F.glow(u, 0, Y + 2.6, 6, 0.6);
  // columns, beam ends, metal ceiling, blue hood along the north side and round both ends
  for (let i = 0; i < 7; i++) {
    const u = 5 + i * 3.2;
    F.col(u, -1.4, -0.6, H + 0.2, { w: 0.4, c: '#c2ac94' });
    slabBox(F, u - 0.16, u + 0.16, -2.35, -1.1, Y + 2.8, Y + 3.14, '#b8a289');
  }
  F.col(W1 - 0.25, 3.2, -0.6, H + 0.2, { w: 0.4, c: '#c2ac94' });
  F.col(4.05, 3.2, -0.6, H + 0.2, { w: 0.4, c: '#c2ac94' });
  F.slab(W0, -1.75, W1, 3.5, Y + 3.15, { t: 0.22, k: 'metal', under: '#c6cacc', kb: 1, edge: '#b8a289', walk: false });
  F.slab(W0 - 0.1, -2.0, W1 + 0.2, 3.5, 5.0, { t: 0.1, k: 'sheet', c: '#3d86b6', walk: false });
  F.wall(W0 - 0.15, -2.02, W1 + 0.25, -2.02, { y: 3.36, h: 1.72, t: 0.06, c: '#2f88c2', k: 'sheet', solid: false });
  F.wall(W1 + 0.22, -2.02, W1 + 0.22, 3.5, { y: 3.36, h: 1.72, t: 0.06, c: '#2f88c2', k: 'sheet', solid: false });
  F.wall(W0 - 0.12, -2.02, W0 - 0.12, 3.5, { y: 3.36, h: 1.72, t: 0.06, c: '#2f88c2', k: 'sheet', solid: false });
  for (const u of [5.0, 24.2]) disc(F, u, -2.44, 3.0, 0.5, 180, 'पी. सी. सक्सेना प्रेक्षागृह\nP. C. Saxena Auditorium');
  // the relief wall: cream ground, one long low arc with a mauve edge and sage inside, dark green hanging from above, a pink mound with a grey-blue heart, a square window [film 446 to 458 s]
  const V = 3.53,
    arc_ = (c, r, h) => (u) => h * sqrt(max(0, 1 - ((u - c) / r) ** 2)),
    top_ = (f) => (u) => Y + min(2.88, f(u)),
    mound = (c, r, h, col, d, n = 26) => {
      const a = max(9.62, c - r),
        b = min(20.6, c + r),
        a1 = max(9.62, c - r - 0.09);
      relief(F, a1, min(20.6, b + 0.09), V - 0.02, () => Y, top_(arc_(c, r + 0.09, h + 0.08)), '#b79cab', 0, d - 0.02, n);
      relief(F, a, b, V - 0.02, () => Y, top_(arc_(c, r, h)), col, 0, d, n);
    };
  relief(
    F,
    9.62,
    20.6,
    V,
    () => Y,
    () => Y + 2.88,
    '#f3ead2',
    0,
    0.02,
    2,
  );
  relief(
    F,
    9.9,
    14.9,
    V - 0.02,
    (u) => Y + 2.88 - arc_(12.4, 2.5, 0.72)(u),
    () => Y + 2.88,
    '#5d7c68',
    0,
    0.05,
    24,
  );
  relief(
    F,
    16.9,
    20.6,
    V - 0.02,
    (u) => Y + 2.88 - arc_(19.4, 2.5, 0.8)(u),
    () => Y + 2.88,
    '#5d7c68',
    0,
    0.05,
    20,
  );
  mound(12.2, 3.9, 2.1, '#87a194', 0.05, 40);
  mound(14.35, 1.3, 0.82, '#f0e0e9', 0.08);
  mound(14.55, 0.6, 0.4, '#93a5a8', 0.11, 14);
  mound(18.9, 1.75, 1.75, '#87a194', 0.05);
  mound(17.6, 0.8, 0.6, '#f0e0e9', 0.08, 16);
  for (const [u, w, y, h] of [
    [14.15, 0.78, 1, 0.78],
    [19, 0.5, 0.85, 0.6],
  ]) {
    slabBox(F, u - w / 2 - 0.05, u + w / 2 + 0.05, V - 0.15, V - 0.02, Y + y - 0.05, Y + y + h + 0.05, '#2b2c2b');
    slabBox(F, u - w / 2, u + w / 2, V - 0.16, V - 0.1, Y + y, Y + y + h, '#7d8f8c', { k: 'metal' });
  }
  slabBox(F, 20.6, 22.62, V - 0.03, V, Y, Y + 2.88, '#ece8e4');
  slabBox(F, 20.72, 21.5, V - 0.07, V - 0.03, Y, Y + 2.2, '#17181a');
  F.sign('पी. सी. सक्सेना प्रेक्षागृह\nP. C. Saxena Auditorium', 22.08, V - 0.04, Y + 1.85, 0.98, 0.32, 'N', {
    bg: '#c2beb9',
    fg: '#161616',
    board: false,
  });
  for (const u of [22.64, 23.27, 23.9]) slabBox(F, u - 0.03, u + 0.03, V - 0.08, V + 0.02, Y, Y + 2.45, '#15171a', { k: 'metal' });
  slabBox(F, 22.62, 23.92, V - 0.08, V + 0.02, Y + 2.38, Y + 2.46, '#15171a', { k: 'metal' });
  slabBox(F, 23.92, 24.3, V - 0.03, V, Y, Y + 2.88, '#ece8e4');
  F.detail(() => {
    for (const u of [23.17, 23.37]) slabBox(F, u - 0.02, u + 0.02, V - 0.13, V - 0.09, Y + 0.55, Y + 1.65, '#d5d8d8', { k: 5 });
  });
  // the west end, a mirror of the east one: black door, narrow window, white wall with the letters, glass door with long handles
  slabBox(F, 7.57, 9.62, V - 0.03, V, Y, Y + 2.88, '#ece8e4');
  slabBox(F, 8.78, 9.56, V - 0.07, V - 0.03, Y, Y + 2.2, '#17181a');
  slabBox(F, 8.5, 8.68, V - 0.05, V - 0.02, Y + 0.35, Y + 2.2, '#23282b', { k: 'metal' });
  F.sign('पी. सी. सक्सेना प्रेक्षागृह\nP. C. Saxena Auditorium', 8.03, V - 0.04, Y + 1.85, 0.84, 0.3, 'N', {
    bg: '#c2beb9',
    fg: '#161616',
    board: false,
  });
  for (const u of [6.3, 6.94, 7.57]) slabBox(F, u - 0.03, u + 0.03, V - 0.08, V + 0.02, Y, Y + 2.45, '#15171a', { k: 'metal' });
  slabBox(F, 6.28, 7.6, V - 0.08, V + 0.02, Y + 2.38, Y + 2.46, '#15171a', { k: 'metal' });
  slabBox(F, 5.85, 6.28, V - 0.03, V, Y, Y + 2.88, '#ece8e4');
  F.pane(6.33, V - 0.03, 7.54, V - 0.03, Y, 2.36);
  F.detail(() => {
    slabBox(F, 6.34, 7.53, V - 0.045, V - 0.035, Y + 0.35, Y + 1.45, '#c6d2ce', { no: 'udew' });
    for (const u of [6.84, 7.04]) slabBox(F, u - 0.02, u + 0.02, V - 0.13, V - 0.09, Y + 0.55, Y + 1.65, '#d5d8d8', { k: 5 });
  });
  F.unsure('This west glass door is seen shut; the way in is by the east one', 6.9, 2.9, Y + 1.6);

  F.detail(() => {
    const B = [
      [25.9, 1.1],
      [25, 0.45],
      [23.8, -0.1],
      [22.2, -0.5],
      [20, -0.75],
      [17, -0.85],
      [6, -0.85],
    ];
    for (let i = 0; i < 6; i++) {
      const [a, b] = B[i],
        [c, d] = B[i + 1];
      F.quad(
        [
          [a, Y + 0.012, b],
          [a, Y + 0.012, b - 0.55],
          [c, Y + 0.012, d - 0.55],
          [c, Y + 0.012, d],
        ],
        [0, 1, 0],
        '#a9aaa4',
        2,
        [
          [a, b],
          [a, b - 0.55],
          [c, d - 0.55],
          [c, d],
        ],
      );
    }
  }); // lighter curved band in the dark floor
  F.detail(() => {
    for (const u of [16.6, 20.3]) F.plant(u, V - 0.5, Y, { h: 1.1, r: 0.5 });
    F.box(W1 + 1, 2.6, -0.1, 0.55, 0.95, 0.55, '#3f6b45', { solid: true });
    for (const y of [2.0, 2.75]) F.box(W1 + 0.42, 2.9, y, 0.34, 0.6, 0.86, '#e4e4df');
  }); // plants, the green bin and two outdoor units round the east end
  for (let u = 6.5; u < 26; u += 5.2) F.tube(u, 0.8, Y + 2.92, 'E', { r: 7 });
  // slab benches on brick feet on the lawn
  for (const [x, z] of [
    [270, 82],
    [282, 81],
    [295, 80],
  ]) {
    const [u, v] = F.local(x, z);
    F.bench(u, v, 0.05, 2, 'N', { c: '#a7a296', cl: '#8a5a44', d: 0.8 });
  }
  F.entrance(23.28, 3.2, 'N', 1.4);
  F.person(16.4, 1.6, Y, 200, 'g', {
    hub: [16.1, 1],
    say: [
      'Do ghante rehearsal, chaar minute stage pe. Phir bhi macha denge. || Two hours of rehearsal, four minutes on stage. We will bring the house down anyway.',
    ],
  });
  F.person(15.6, 0.4, Y, 30, 'b', {
    hub: [16.1, 1],
    say: [
      'Yeh deewar pe kya bana hai? Chaar saal se soch {raha|rahi} hoon. || What is that on the wall? I have been wondering for four years.',
    ],
  });
}

// ============================================================ the auditorium
// frame: u = x - 295.3, v = z - 100 (south), ground 57.55
const S = 0.25,
  TH = 13 * RAD,
  RT = [-9.1, -10.4],
  RP = 0.95,
  ROWS = 11,
  FOY = 1.75,
  LIFT = (FOY - 0.25) / 11,
  F0 = -1.6,
  AI = 3.75,
  GAP = 0.68,
  REAR = FOY,
  STG = S + 0.96;
const hw = (v) => 8.95 + (v + 10.4) * 0.232; // inside face of the side walls
const knee = (i) => {
  const u = AI + i * RP * tan(TH / 2),
    v = F0 + i * RP,
    d = (hw(v) - u) / (cos(TH) + 0.232 * sin(TH));
  return { u, v, d };
}; // where a row bends, and how far it is to the wall
function chairs(F, u, v, y, dir, n, c = WINE) {
  // one straight row of folding seats: wine cloth in black shells
  const p = 0.55,
    a = dir * RAD,
    s = sin(a),
    e = cos(a),
    w = n * p;
  F.detail(() => {
    for (let i = 0; i < n; i++) {
      const q = (i - (n - 1) / 2) * p,
        U = u + q * e,
        V = v - q * s;
      F.box(U, V, y + 0.36, 0.46, 0.1, 0.42, c, { k: 'cloth', rot: dir, cb: '#161417', no: 'n' });
      F.box(U - s * 0.22, V - e * 0.22, y + 0.36, 0.47, 0.6, 0.09, '#33373c', { rot: dir, cs: c, no: 'd' });
    }
    for (let i = 0; i <= n; i++) {
      const q = (i - n / 2) * p,
        U = u + q * e,
        V = v - q * s;
      F.box(U - s * 0.04, V - e * 0.04, y + 0.56, 0.05, 0.05, 0.36, '#1b181b', { rot: dir, no: 'dn' });
    }
    for (const q of [-n / 2, n / 2]) {
      const U = u + q * p * e,
        V = v - q * p * s;
      F.box(U, V, y, 0.045, 0.56, 0.4, '#5b2350', { rot: dir, no: 'du' });
      F.box(U, V, y + 0.3, 0.06, 0.12, 0.1, '#d8a72c', { rot: dir, no: 'ud' });
    }
  });
  ghost(F, u - s * 0.1, v - e * 0.1, y, w, 0.95, 0.42, dir);
}
function hall(F) {
  const NW = RT,
    NE = [9.1, -11.5],
    SE = [14.3, 12],
    SW = [-14.3, 12],
    OUT = '#b9a88f',
    DARK = '#4e5154',
    INK = '#1d1d20',
    top = 7.45;
  F.deck([NW, NE, SE, SW], S, { t: 1.3, k: 'tile', c: '#b9b2a6', walk: true });
  // ---- outer walls. North: doors to the corridor beside the stage. South: two doors to the foyer and the booth window
  const nx = NE[0] - NW[0],
    nl = hypot(nx, NE[1] - NW[1]);
  F.wall(...NW, ...NE, {
    y: -1,
    h: top + 1,
    t: 0.3,
    c: OUT,
    c1: '#e8e4da',
    c2: OUT,
    holes: [
      { at: (0.95 * nl) / nx, w: 1.25, y0: 1 + S, h: 2.2 },
      { at: nl - (0.95 * nl) / nx, w: 1.25, y0: 1 + S, h: 2.2 },
    ],
  });
  F.wall(...NW, ...SW, { y: -1, h: top + 1, t: 0.3, c1: '#e6e4de', c2: DARK });
  F.wall(...NE, ...SE, { y: -1, h: top + 1, t: 0.3, c1: DARK, c2: '#e6e4de' });
  F.wall(...SW, ...SE, {
    y: -1,
    h: top + 1.9,
    t: 0.24,
    c1: '#a8977f',
    c2: DARK,
    holes: [
      { at: 14.3 - 7.4, w: 1.7, y0: 1 + FOY, h: 2.25 },
      { at: 14.3 + 7.4, w: 1.7, y0: 1 + FOY, h: 2.25 },
      { at: 14.3, w: 1.7, y0: 1 + FOY + 1.05, h: 1.35 },
    ],
  });
  // roof: black ceiling, low sheet roof
  F.deck([NW, NE, SE, SW], 7.3, { t: 0.12, k: 'concrete', under: '#1c1c20', walk: false });
  const e = 0.5,
    r_ = '#747c8a';
  {
    const a = [-9.1 - e, 7.42, -10.4 - e],
      b = [0, 8.35, -10.9 - e],
      c = [0, 8.35, 12.4],
      d = [-14.3 - e, 7.42, 12.4],
      a2 = [9.1 + e, 7.42, -11.45 - e],
      d2 = [14.3 + e, 7.42, 12.4];
    for (const [P, s] of [
      [[a, b, c, d], -1],
      [[a2, b, c, d2], 1],
    ]) {
      const l = 0.11;
      F.quad(P, [s * l, 0.99, 0], r_, 17, [
        [-11, 0],
        [-11, 9],
        [12, 14],
        [12, 0],
      ]);
      F.quad(
        P.map((p) => [p[0], p[1] - 0.06, p[2]]),
        [-s * l, -0.99, 0],
        '#6d7277',
        0,
        [
          [0, 1],
          [9, 1],
          [14, 2],
          [0, 2],
        ],
      );
    }
    F.quad([a, a2, b, b], [0, 0, -1], '#8b8f92', 17, [
      [0, 1],
      [17, 1],
      [9, 2],
      [9, 2],
    ]);
    F.quad([d, d2, c, c], [0, 0, 1], '#8b8f92', 17, [
      [0, 1],
      [28, 1],
      [14, 2],
      [14, 2],
    ]);
  }
  // ---- stage: 13.8 wide, bowed toward the seats, steps at both ends
  const arc = [];
  for (let i = 0; i <= 12; i++) {
    const u = -5.45 + (10.9 * i) / 12;
    arc.push([u, -3.9 - 1.05 * (u / 5.45) ** 2]);
  }
  F.deck([[-6.9, -10.5], [6.9, -11.3], [6.9, -5.6], [5.45, -5.6], ...[...arc].reverse(), [-5.45, -5.6], [-6.9, -5.6]], STG, {
    t: 0.96,
    k: 'wood',
    c: '#b8702e',
    edge: '#1a1a1b',
  });
  for (let i = 0; i < 12; i++) {
    const [a, b] = [arc[i], arc[i + 1]],
      r = Math.atan2(b[0] - a[0], b[1] - a[1]) / RAD,
      l = hypot(b[0] - a[0], b[1] - a[1]),
      u = (a[0] + b[0]) / 2,
      v = (a[1] + b[1]) / 2;
    F.box(u, v + 0.05, S, 0.12, 1.06, l + 0.03, '#1d1d1f', { rot: r, solid: true, block: true });
    F.detail(() => {
      F.box(u, v + 0.115, S + 0.25, 0.03, 0.42, l * 0.7, '#303033', { rot: r, k: 'sheet' });
    });
  }
  for (const m of [1, -1]) {
    F.stair(m * 6.17, -4, 'N', 1.42, 1.6, S, STG, { k: 'wood', c: '#8a4d1c' });
    F.wall(m * 6.98, m > 0 ? -11.2 : -10.45, m * 6.98, -6.6, { y: S, h: 7, t: 0.16, c: INK, [m > 0 ? 'c2' : 'c1']: '#cfcac0' });
    F.wall(m * 6.9, -6.55, m * 9.9, -6.55, {
      y: S,
      h: 7,
      t: 0.16,
      c: '#26272a',
      [m > 0 ? 'c2' : 'c1']: '#cfcac0',
      holes: [{ at: 1.2, w: 1.35, h: 2.2 }],
    });
    for (const s of [-1, 1]) F.box(m * 8.1 + s * 0.72, -6.2, S, 0.05, 2.15, 0.62, '#111113', { k: 5, solid: true });
    slabBox(F, m * 8.1 - 0.75, m * 8.1 + 0.75, -6.68, -6.42, S + 2.2, S + 2.32, '#0e0e10');
    F.sign('EXIT', m * 8.1, -6.46, S + 2.4, 0.5, 0.2, 'S', { bg: '#0d5b2c', board: false });
    slabBox(F, m > 0 ? 7.05 : -9.2, m > 0 ? 9.2 : -7.05, m > 0 ? -11.3 : -10.4, -6.6, S + 3.1, S + 3.2, '#d9d6cc', { block: true });
    F.tube(m * 8, -8.6, S + 3.08, 0, { r: 5, p: 1.1 });
    if (m > 0)
      for (const s of [-1, 1]) {
        F.pane(m * 8.15 + s * 0.66, m > 0 ? -12.1 : -11.2, m * 8.15 + s * 0.66, m > 0 ? -11.5 : -10.6, S + 0.05, 2.1);
        slabBox(
          F,
          m * 8.15 + s * 0.66 - 0.03,
          m * 8.15 + s * 0.66 + 0.03,
          m > 0 ? -12.12 : -11.22,
          m > 0 ? -12.06 : -11.16,
          S,
          S + 2.2,
          '#2b2d2f',
          { k: 'metal' },
        );
        for (const y of [S + 0.02, S + 2.14])
          slabBox(
            F,
            m * 8.15 + s * 0.66 - 0.025,
            m * 8.15 + s * 0.66 + 0.025,
            m > 0 ? -12.1 : -11.2,
            m > 0 ? -11.6 : -10.7,
            y,
            y + 0.06,
            '#2b2d2f',
            { k: 'metal' },
          );
      }
  }
  // black back wall with two lit openings
  F.wall(-6.9, -9.75, 6.9, -9.75, {
    y: STG,
    h: 6,
    t: 0.12,
    c1: INK,
    c2: '#e9e6dc',
    holes: [
      { at: 1.6, w: 1.05, h: 2.25 },
      { at: 12.2, w: 1.05, h: 2.25 },
    ],
  });
  for (const u of [-5.3, 5.3]) {
    F.glow(u, -10.2, STG + 2, 1.8, 1.1);
    F.detail(() => F.box(u, -10.15, STG + 2.4, 0.4, 0.05, 0.2, '#fff3d8', { k: 'lamp' }));
  }
  F.box(0.6, -6.3, STG, 2.4, 0.84, 0.9, '#b98a4c', { k: 'wood', solid: true, block: true });
  F.box(0.6, -6.3, STG + 0.84, 2.5, 0.06, 1, '#151516');
  F.box(-4.4, -6.0, STG, 0.7, 1.12, 0.5, '#8d3f2a', { k: 'wood', solid: true, block: true });
  F.sign('LT PCSA', -4.4, -5.76, STG + 0.4, 0.6, 0.3, 'S', { bg: '#3a3f94', board: false });
  F.detail(() => {
    F.box(-4.4, -6.1, STG + 1.12, 0.02, 0.3, 0.02, '#222');
    for (const u of [-2.4, 2, 4]) F.box(u, -4.35, STG, 0.3, 0.16, 0.22, '#161616');
  });
  // ---- three seat blocks: rows run straight, then bend 14 degrees at each aisle
  const mat = { k: 'mosaic', c: '#a39c90' };
  for (let i = 0; i < ROWS; i++) {
    const K = knee(i),
      y = S + (i + 1) * LIFT,
      h = K.u - GAP;
    F.tiers(0, K.v, 'S', 2 * h, 1, { run: RP, rise: y - S, y: S, ...mat });
    chairs(F, 0, K.v + 0.5, y, 180, Math.floor((2 * h - 0.1) / 0.55));
    for (const m of [1, -1]) {
      const a = m * TH,
        D = K.d + 0.12 - GAP,
        c = GAP + D / 2,
        r = [cos(a) * m, -sin(a) * m]; // along the row, away from the aisle
      F.tiers(m * K.u + r[0] * c, K.v + r[1] * c, (m * TH) / RAD, D, 1, { run: RP, rise: y - S, y: S, ...mat });
      const n = Math.floor((K.d - GAP - 1.05) / 0.55),
        w = n * 0.55,
        q = GAP + 0.06 + w / 2;
      chairs(F, m * K.u + r[0] * q + sin(a) * 0.5, K.v + r[1] * q + cos(a) * 0.5, y, 180 + (m * TH) / RAD, n);
    }
  }
  for (const m of [1, -1])
    F.stair(m * AI, F0, m * 7, 2 * GAP + 0.3, (ROWS * RP) / cos(TH / 2) + 0.02, S - 0.01, REAR - 0.01, {
      rise: 0.1,
      k: 'mosaic',
      c: '#b5aea2',
    });
  {
    const K = knee(ROWS),
      x = K.u + K.d * cos(TH) + 0.1,
      z = K.v - K.d * sin(TH);
    F.deck(
      [
        [K.u, K.v],
        [x, z],
        [14.3, 12],
        [-14.3, 12],
        [-x, z],
        [-K.u, K.v],
      ],
      REAR,
      { t: REAR - S + 0.1, k: 'tile', c: '#a8a196' },
    );
  }
  F.detail(() => {
    for (let i = 0; i < ROWS; i += 2)
      for (const m of [1, -1]) {
        const K = knee(i);
        F.box(m * (K.u - GAP + 0.0), K.v + 0.03, S + i * LIFT + 0.08, 0.05, 0.05, 0.05, '#ffd98a', { k: 'lamp' });
      }
  });
  // projection booth between the back doors
  F.wall(-2.7, 10.2, 2.7, 10.2, { y: REAR, h: 5.5, t: 0.12, c: '#5a2a38', holes: [{ at: 2.7, w: 1.4, y0: 1.35, h: 0.8 }] });
  for (const m of [1, -1]) {
    F.wall(m * 2.7, 10.2, m * 2.7, 11.9, { y: REAR, h: 5.5, t: 0.12, c: '#5a2a38' });
    F.sign('EXIT', m * 7.4, 11.86, FOY + 2.4, 0.5, 0.2, 'N', { bg: '#0d5b2c', board: false });
    for (const s of [-1, 1]) F.box(m * 7.4 + s * 0.9, 12.5, FOY, 0.05, 2.2, 0.72, '#16181b', { k: 5, solid: true });
  }
  F.pane(-0.7, 10.2, 0.7, 10.2, REAR + 1.35, 0.8);
  F.pane(-0.85, 12, 0.85, 12, FOY + 1.05, 1.35);
  F.glow(0, 11, REAR + 2.4, 2.4, 0.8);
  F.detail(() => F.box(0, 10.6, REAR + 1.1, 0.5, 0.25, 0.5, '#2b2d30', { k: 5 }));
  // ---- side walls: grey and wine panels in turn, a dark-blue ribbon on each wine one, lit niches, speakers
  for (const m of [1, -1])
    for (let i = 0; i < 6; i++) {
      const P = (v) => [m * (hw(v) - 0.05), v],
        v0 = -6.2 + i * 3,
        A = P(v0 + 0.05),
        B = P(v0 + 2.6),
        mu = (A[0] + B[0]) / 2,
        mv = (A[1] + B[1]) / 2,
        rot = (m * TH) / RAD,
        W = (i + (m > 0 ? 1 : 0)) % 2;
      F.box(mu, mv, S + 0.3, 0.07, 5.9, 2.62, W ? '#6b2f3f' : '#6e7173', { rot, k: 'cloth' });
      F.detail(() => {
        if (W)
          for (let j = 0; j < 14; j++) {
            const y = S + 0.5 + j * 0.4,
              o = (k) => 0.42 * sin(k * 0.55),
              pt = (s, yy) => [mu - m * 0.06 + sin(m * TH) * s, yy, mv + cos(TH) * s],
              w = (k) => 0.16 + 0.09 * sin(k * 0.4 + 1);
            F.quad(
              [pt(o(j) - w(j), y), pt(o(j) + w(j), y), pt(o(j + 1) + w(j + 1), y + 0.4), pt(o(j + 1) - w(j + 1), y + 0.4)],
              [-m * cos(TH), 0, sin(TH)],
              '#1c2350',
              0,
              [
                [0, 1],
                [0.3, 1],
                [0.3, 1.4],
                [0, 1.4],
              ],
            );
          }
        const [nu, nv] = P(v0 + 2.8);
        F.box(nu, nv, S + 2.4, 0.06, 2.3, 0.2, '#ffe9bd', { rot, k: 'lamp' });
        if (i % 2) F.box(mu - m * 0.3, mv + 1.1, S + 4.6, 0.35, 0.5, 0.35, '#0f0f11', { rot: rot + m * 20 });
      });
    }
  // ceiling: curved off-white sheets with black gaps, two dark ducts, round lamps
  for (let r = 0; r < 5; r++) {
    const v = -3.4 + r * 3.15,
      W = ((hw(v) - 1) * 2) / 3;
    for (let k = -1; k <= 1; k++) {
      const cu = k * W,
        w = W * 0.88,
        n = 5,
        yy = 6.2 + (r % 2) * 0.16 - abs(k) * 0.12,
        arc = (s) => yy + 0.34 * ((2 * s) / w) ** 2;
      for (let j = 0; j < n; j++) {
        const a = -w / 2 + (w * j) / n,
          b = -w / 2 + (w * (j + 1)) / n,
          sl = (0.34 * 8 * (a + b)) / 2 / (w * w);
        F.quad(
          [
            [cu + a, arc(a), v],
            [cu + b, arc(b), v],
            [cu + b, arc(b), v + 2.65],
            [cu + a, arc(a), v + 2.65],
          ],
          [sl, -1, 0].map((x) => x / hypot(1, sl)),
          '#e8e2d4',
          0,
          [
            [a, 1],
            [b, 1],
            [b, 3.6],
            [a, 3.6],
          ],
        );
      }
      F.detail(() => {
        for (const s of [-0.25, 0.25]) F.box(cu + w * s, v + 1.3, arc(w * s) - 0.05, 0.2, 0.04, 0.2, '#fff6df', { k: 'lamp' });
      });
      F.glow(cu, v + 1.3, 4.9, 8, 0.85);
    }
  }
  for (const m of [1, -1])
    for (let i = 0; i < 5; i++) {
      const v = -4 + i * 3.2,
        u = m * (2.6 + i * 0.55);
      F.box(u, v + 1.6, 6.45, 0.6, 0.5, 3.35, '#141416', { rot: m * 9.5 });
    }
  for (const u of [-4.6, 0, 4.6]) F.glow(u, -7, STG + 4, 7.5, 0.9);
  F.glow(0, -2.6, S + 4.4, 7, 0.7);
  F.detail(() => {
    F.box(0, -1, 5.75, 0.4, 0.18, 0.45, '#d9d9d6');
    F.box(0, -1, 5.9, 0.05, 0.9, 0.05, '#555');
    for (const u of [-4.5, -2.2, 0, 2.2, 4.5]) F.box(u, -7.4, STG + 4.7, 0.22, 0.05, 0.22, '#fff6df', { k: 'lamp' });
  });
  F.person(-4.4, -6.55, STG, 'S', 'p', {
    say: [
      'Peeche awaaz aa rahi hai? Nahi? Aage aa jaiye, aage hamesha jagah hoti hai. || Can you hear me at the back? No? Come to the front, there is always room.',
    ],
  });
  F.person(...[1.6, F0 + 2 * RP + 0.5], S + 3 * LIFT, 'N', 'b', {
    seat: 0.42,
    say: ['AC ke liye {aaya tha|aayi thi}. Talk bhi theek hi nikli. || I came for the AC. The talk turned out all right too.'],
  });
}
// the auditorium's west side: white wall with tall narrow windows, blue band, ramp along the wall, ten pale steps up to the foyer [film of October 2026, 431 to 438 s]
function west(F) {
  const L = hypot(5.2, 22.4),
    dx = -5.2 / L,
    dz = 22.4 / L,
    at = (s, o) => [RT[0] + dx * s - dz * o, RT[1] + dz * s + dx * o],
    R = -13.07,
    bx = (s, o, y, w, h, d, c, k = {}) => F.box(...at(s, o), y, w, h, d, c, { rot: R, ...k }),
    r0 = 6.9,
    r1 = 22.15,
    yr = (s) => 0.06 + (FOY - 0.06) * min(1, max(0, (s - r0) / (r1 - r0)));
  for (let s = 8.6; s < 21; s += 3) {
    const y = yr(s) + 0.25;
    bx(s, 0.16, y - 0.06, 0.06, 2.02, 0.68, '#2b2f33', { k: 5 });
    bx(s, 0.18, y, 0.06, 1.9, 0.54, '#596064', { k: 'metal' });
    F.detail(() => bx(s + 0.1, 0.3, y + 2.25, 0.28, 0.4, 0.28, '#f2f1ec'));
  }
  for (let s = 1.1; s < 23; s += 3) bx(s, 0.28, -1, 0.3, 7.3, 0.34, '#f0eee7');
  bx(L / 2, 0.2, 6.25, 0.1, 1.2, L, '#2f88c2', { k: 'sheet' });
  const mid = 17;
  F.stair(...at(r0, 0.7), R, 1.1, mid - r0, 0.06, yr(mid), { rise: 0.03, foot: 0.8, k: 'concrete', c: '#c9c4b8', rail: 'R', rc: PIPE });
  F.stair(...at(mid, 0.7), R, 1.1, r1 - mid + 0.05, yr(mid), FOY, { rise: 0.03, foot: 2.2, k: 'concrete', c: '#c9c4b8' });
  F.stair(-16.6, 8, 'S', 4, 3.02, 0, FOY, { k: 'stone', c: '#d9ccb2', rise: 0.175, foot: 1 });
  // the foyer's west end: open landing on a base of white rough stone with a grey band
  F.deck(rect(-20.3, -14.3, 11, 19.5), FOY, { t: 0.5, k: 'tile', c: '#55585a', edge: '#b9bab6' });
  slabBox(F, -20.24, -14.2, 11.06, 19.44, -3, FOY - 0.5, '#dcd9d0', { k: 'rock', solid: true, block: true });
  slabBox(F, -14.3, 14.66, 12.12, 19.42, -3, FOY - 0.3, '#dcd9d0', { k: 'rock', block: true });
  for (let i = 0; i < 5; i++) ghost(F, -14.3 + 5.792 * (i + 0.5), 15.77, -3, 5.792, FOY + 2.7, 7.3);
  // two leaves of a blue pipe gate, standing open
  for (const [u, v, p, q] of [
    [-14.62, 11.15, -14.72, 12],
    [-18.62, 11.15, -18.85, 12.3],
  ]) {
    F.sheer([u, v], [p, q], FOY + 0.08, 1.25, PIPE, 'bars', { solid: true });
    F.detail(() => {
      for (const [a, b] of [
        [u, v],
        [p, q],
      ])
        F.box(a, b, FOY + 0.03, 0.07, 1.36, 0.07, PIPE, { k: 5 });
      for (const y of [0.06, 1.32]) rod(F, [u, FOY + y, v], [p, FOY + y, q], PIPE, 0.06);
    });
  }
  // brown paving round the corner, low clipped hedge, white lamp, green bin on wheels
  F.slab(-26.4, 6.2, -14.8, 8.02, 0.2, { t: 0.5, k: 'paver', c: '#a89a86' });
  F.slab(-25.2, 8.02, -20.32, 23.4, 0.19, { t: 0.5, k: 'paver', c: '#8d6f5c' });
  F.hedge(-24.4, 5.75, -15.8, 5.75, 0, { h: 0.4, w: 0.5 });
  F.hedge(-20, 10.6, -18.9, 10.6, 0, { h: 0.35, w: 0.5 });
  slabBox(F, -19.55, -19.45, 9.75, 9.85, 0, 3.5, '#e8e8e4', { solid: true });
  hexa(
    F,
    [
      [-19.6, 3.4, 9.7],
      [-19.4, 3.4, 9.7],
      [-19.4, 3.4, 9.9],
      [-19.6, 3.4, 9.9],
    ],
    [
      [-19.78, 3.68, 9.52],
      [-19.22, 3.68, 9.52],
      [-19.22, 3.68, 10.08],
      [-19.78, 3.68, 10.08],
    ],
    '#f2f0e8',
  );
  F.glow(-19.5, 9.8, 3.3, 8, 0.8);
  F.box(-20.85, 13.4, 0.28, 0.72, 0.95, 1.1, '#3f6b45', { solid: true });
  F.box(-20.85, 13.4, 1.23, 0.8, 0.1, 1.2, '#365c3c');
  F.detail(() => {
    for (const v of [12.95, 13.85]) F.box(-20.85, v, 0.19, 0.5, 0.12, 0.1, '#1c1d1e');
  });
  F.unsure('Steps, gate and stone base are on film; their exact place on the plan is estimated', -16.6, 10.6, FOY + 1.4);
}
function east(F) {
  // the road side, the west side mirrored: ramp with a pipe rail along the wall up to the foyer, narrow windows, blue sheet band; white cooling units beside it [film 490 to 492 s]
  const L = hypot(5.2, 22.4),
    dx = 5.2 / L,
    dz = 22.4 / L,
    at = (s, o) => [-RT[0] + dx * s + dz * o, RT[1] + dz * s - dx * o],
    R = 13.07,
    bx = (s, o, y, w, h, d, c, k = {}) => F.box(...at(s, o), y, w, h, d, c, { rot: R, ...k }),
    r0 = 6.9,
    r1 = 22.15,
    yr = (s) => 0.06 + (FOY - 0.06) * min(1, max(0, (s - r0) / (r1 - r0)));
  for (let s = 8.6; s < 21; s += 3) {
    const y = yr(s) + 0.25;
    bx(s, 0.16, y - 0.06, 0.06, 2.02, 0.68, '#2b2f33', { k: 5 });
    bx(s, 0.18, y, 0.06, 1.9, 0.54, '#596064', { k: 'metal' });
    F.detail(() => bx(s + 0.1, 0.3, y + 2.25, 0.28, 0.4, 0.28, '#f2f1ec'));
  }
  bx(L / 2, 0.2, 6.25, 0.1, 1.2, L, '#2f88c2', { k: 'sheet' });
  const mid = 17;
  F.stair(...at(r0, 0.75), R, 1.2, mid - r0, 0.06, yr(mid), { rise: 0.03, foot: 0.8, k: 'concrete', c: '#bdbab0', rail: 'L', rc: PIPE });
  F.stair(...at(mid, 0.75), R, 1.2, r1 - mid + 0.05, yr(mid), FOY, {
    rise: 0.03,
    foot: 2.2,
    k: 'concrete',
    c: '#bdbab0',
    rail: 'L',
    rc: PIPE,
  });
  // landing, and the way through the low wall up to the stone platform of the foyer
  F.deck(
    [
      [14.3, 10.9],
      [16.5, 10.9],
      [16.5, 13.55],
      [14.7, 13.55],
      [14.7, 12.13],
      [14.05, 12.13],
    ],
    FOY,
    { t: 0.4, k: 'tile', c: '#55585a', edge: '#b9bab6' },
  );
  slabBox(F, 14.45, 16.44, 10.98, 12.1, -3, FOY - 0.4, '#dcd9d0', { k: 'rock', solid: true, block: true });
  slabBox(F, 14.7, 16.44, 12.1, 13.5, -3, FOY - 0.4, '#dcd9d0', { k: 'rock', solid: true, block: true });
  F.rail(
    [
      [16.42, 11.15],
      [16.42, 13.46],
      [14.75, 13.46],
    ],
    FOY,
    { style: 'pipe', c: PIPE, h: 1 },
  );
  F.slab(14.6, 12.13, 14.95, 13.42, FOY + 0.22, { t: 0.22, k: 'stone', c: '#4a4d50', edge: '#2a2b2d' });
  slabBox(F, 15, 18.9, 18.6, 20.4, -3, -0.15, '#b9b6ac', { k: 'concrete', solid: true, block: true });
  for (let i = 0; i < 3; i++) {
    const u = 15.7 + i * 1.25;
    slabBox(F, u - 0.58, u + 0.58, 18.95, 20.05, -0.15, 1.75, '#eceeec', { solid: true, block: true });
    F.detail(() => {
      for (const v of [18.93, 20.07]) slabBox(F, u - 0.44, u + 0.44, v - 0.01, v + 0.01, 0.55, 1.6, '#5a6064', { k: 'metal', no: 'ud' });
      for (let q = 1; q < 5; q++) slabBox(F, u - 0.46, u + 0.46, 18.905, 18.925, 0.55 + q * 0.21, 0.58 + q * 0.21, '#eceeec', { no: 'ew' });
    });
  }
  F.unsure('East ramp and white cooling units are on film; the top end is estimated', 15.6, 12.3, FOY + 1.4);
}
function foyer(F) {
  // open terrace at the back doors, 1.7 m above the lawn, under a steel space frame
  const U0 = -14.3,
    U1 = 14.7,
    V0 = 11.87,
    V1 = 19.5,
    C = '#2b3036',
    yb = FOY + 3.6,
    yt = FOY + 4.55;
  F.deck(rect(U0, U1, V0, V1), FOY, { t: 0.3, k: 'tile', c: '#55585a', edge: '#b9bab6' });
  const posts = [-14.05, -10.1, -5.3, -0.6, 3.9];
  for (const u of posts) {
    F.col(u, 19.74, FOY - 0.5, yb - FOY + 0.5, { w: 0.46, d: 0.7, c: '#d9ccb6' });
  }
  // one rail from the head of the west steps round to the opening toward the deck
  const Z = 19.4;
  for (const P of [
    [
      [-18.6, 11.1],
      [-20.22, 11.1],
      [-20.22, Z],
      [5.6, Z],
    ],
  ]) {
    F.rail(P, FOY + 0.1, { style: 'pipe', c: PIPE, h: 1 });
    for (let i = 0; i < P.length - 1; i++) {
      const [a, b] = [P[i], P[i + 1]];
      slabBox(F, min(a[0], b[0]) - 0.08, max(a[0], b[0]) + 0.08, min(a[1], b[1]) - 0.08, max(a[1], b[1]) + 0.08, FOY, FOY + 0.12, BLACK);
    }
  }
  // raised stone platform at the east end
  F.slab(13.82, 19.45, 14.7, 20.05, FOY, { t: 0.3, k: 'tile', c: '#55585a', edge: '#b9bab6' });
  slabBox(F, 13.82, 14.66, 19.4, 22.4, -3, FOY - 0.3, '#dcd9d0', { k: 'rock', solid: true, block: true });
  F.slab(11.4, 12.13, 14.6, 20, FOY + 0.44, { t: 0.44, k: 'stone', c: '#3f4245', edge: '#2a2b2d' });
  F.slab(11, 12.13, 11.4, 20, FOY + 0.22, { t: 0.22, k: 'stone', c: '#4a4d50', edge: '#2a2b2d' });
  slabBox(F, 11.45, 12.2, 16.2, 17.1, FOY + 0.44, FOY + 0.88, '#2f3133', { k: 'stone', solid: true });
  F.wall(14.62, 13.5, 14.62, 20, { y: FOY - 0.3, h: 1.15, t: 0.16, c: '#d9ccb6' });
  F.rail(
    [
      [14.62, 13.6],
      [14.62, 19.9],
    ],
    FOY + 0.85,
    { style: 'bars', c: PIPE, h: 0.75 },
  );
  // the beige room at the south-east corner: door and dark window toward the foyer, two small windows to the south. Shut
  F.box(11.3, 21.25, FOY - 0.02, 6.6, 2.92, 2.4, '#d3c6ad', { solid: true, block: true, cn: '#8d8471' });
  slabBox(F, 9.6, 10.5, 20, 20.06, FOY, FOY + 2.12, '#2b3036', { k: 'metal' });
  slabBox(F, 8.25, 9.45, 20, 20.05, FOY + 0.87, FOY + 1.95, '#15191c', { k: 'metal' });
  for (const u of [11.1, 13.1]) slabBox(F, u - 0.32, u + 0.32, 22.44, 22.5, FOY + 0.95, FOY + 2.1, '#3a332b');
  F.unsure('Small room beside the foyer: door, window and walls are seen, the inside is not', 9.9, 19.6, FOY + 1.6);
  // space frame and sheet roof
  F.slab(U0 - 0.4, 12.1, U1 + 0.4, 20.2, yt + 0.1, { t: 0.07, k: 'sheet', c: '#8e959b', under: '#6d757b', kb: 'sheet', walk: false });
  F.wall(U0 - 0.4, 20.2, U1 + 0.4, 20.2, { y: yb - 0.05, h: 1.2, t: 0.05, c: '#2f88c2', k: 'sheet', solid: false });
  F.slab(7.8, 20.1, U1 + 0.4, 22.7, yt + 0.1, { t: 0.07, k: 'sheet', c: '#8e959b', walk: false });
  F.wall(7.8, 22.7, U1 + 0.4, 22.7, { y: yb - 0.05, h: 1.2, t: 0.05, c: '#2f88c2', k: 'sheet', solid: false });
  for (const u of [-1, 12]) F.box(u, u > 7 ? 22.8 : 20.3, yb + 0.2, 1, 0.45, 0.2, '#eef0ee');
  F.detail(() => {
    const nu = 18,
      nv = 4,
      du = (U1 - U0 - 0.4) / nu,
      dv = (19.6 - 12.4) / nv,
      A = (i, j) => [U0 + 0.2 + i * du, yb, 12.4 + j * dv],
      B = (i, j) => [U0 + 0.2 + (i + 0.5) * du, yt, 12.4 + (j + 0.5) * dv];
    for (let j = 0; j <= nv; j++) F.box((U0 + U1) / 2, 12.4 + j * dv, yb - 0.03, U1 - U0, 0.06, 0.06, C, { k: 5 });
    for (let i = 0; i <= nu; i++) F.box(U0 + 0.2 + i * du, 16, yb - 0.03, 0.06, 0.06, 7.3, C, { k: 5 });
    for (let j = 0; j < nv; j++) F.box((U0 + U1) / 2, 12.4 + (j + 0.5) * dv, yt - 0.03, U1 - U0 - 1, 0.06, 0.06, C, { k: 5 });
    for (let i = 0; i < nu; i++)
      for (let j = 0; j < nv; j++)
        for (const [p, q] of [
          [0, 0],
          [1, 0],
          [0, 1],
          [1, 1],
        ])
          rod(F, A(i + p, j + q), B(i, j), C, 0.045);
  });
  // low closed strip between hall and foyer: the wall with the name and a small window, beige door panel to the west, box with a dark door to the east [both venue pictures]
  const SC = '#a8977f',
    SH = 2.8,
    w = (a, b, c, d, o = {}) => F.wall(a, b, c, d, { y: FOY, h: SH, t: 0.2, c: SC, ...o });
  w(-13.4, 14.2, 6.4, 14.2);
  w(-13.4, 13.75, -13.4, 14.3);
  w(-15.4, 12.05, -14.2, 12.05);
  w(-15.4, 13.85, -13.4, 13.85, { c: '#b8aa92', holes: [{ at: 0.8, w: 1.1, h: 2.15 }] });
  w(-15.4, 12, -15.4, 13.95);
  w(-6.2, 12.05, -6.2, 14.2);
  F.slab(-15.5, 12.05, 6.3, 14.3, FOY + SH + 0.1, { t: 0.12, k: 'concrete', c: '#8f8776', under: '#cfc6b4', walk: false });
  w(6.4, 12.05, 6.4, 15.7, { holes: [{ at: 2.85, w: 0.92, h: 2.15 }] });
  w(6.3, 15.7, 9.6, 15.7);
  w(9.5, 12.05, 9.5, 15.7);
  F.slab(6.3, 12.05, 9.6, 15.8, FOY + SH + 0.1, { t: 0.12, k: 'concrete', c: '#8f8776', under: '#cfc6b4', walk: false });
  slabBox(F, 6.52, 7.4, 15.44, 15.5, FOY, FOY + 2.12, '#23272c', { k: 'metal', solid: true });
  slabBox(F, 9.36, 9.4, 12.2, 15.6, FOY, FOY + 2.7, '#22262b');
  slabBox(F, -15.22, -15.16, 12.9, 13.74, FOY, FOY + 2.12, '#a99b83', { solid: true });
  F.tube(-12, 13, FOY + 2.7, 'E');
  F.tube(8, 14, FOY + 2.7, 'E');
  F.unsure('Way from the foyer doors into the hall: both doors are seen, the course behind is guessed', 5.8, 14.9, FOY + 1.6);
  F.unsure('Closed rooms behind this wall: the small window is seen, the inside is not', -9, 14.7, FOY + 1.6);
  F.sign('पी. सी. सक्सेना प्रेक्षागृह\nP. C. Saxena Auditorium', -10.6, 14.32, FOY + 2.1, 2.7, 0.76, 'S', {
    bg: '#85765f',
    fg: '#1d1512',
    board: false,
  });
  slabBox(F, -11.16, -9.84, 14.28, 14.34, FOY + 0.6, FOY + 2.02, '#b3a48c');
  slabBox(F, -11.02, -9.98, 14.33, 14.36, FOY + 0.75, FOY + 1.88, '#66777a', { k: 'metal' });
  for (const u of [-11, -3.5, 4, 10.5]) F.tube(u, 15.5, yb - 0.05, 'E', { r: 7.5 });
  F.detail(() => {
    for (const [u, v] of [
      [-13.2, 14.45],
      [-13.7, 14.05],
      [3.2, 14.45],
      [4.3, 14.45],
    ])
      F.box(u, v, FOY + 2.4, 0.3, 0.36, 0.26, '#111');
    for (const [u, v] of [
      [-19.7, 18.9],
      [7.2, 19.2],
    ])
      F.box(u, v, FOY, 0.42, 0.75, 0.42, '#2f7fc4', { k: 5, solid: true });
  });

  F.person(1.2, 16.4, FOY, 250, 'q', {
    hub: [0.6, 16.6],
    say: ['Pehle chai, phir questions. Seminar ka yahi niyam hai. || Tea first, then questions. That is the rule of every seminar.'],
  });
  F.person(0, 16.9, FOY, 70, 'b', {
    hub: [0.6, 16.6],
    say: ['Ek doubt tha. Samosa khate hi clear ho gaya. || I had a question. One samosa, and it was clear.'],
  });
  F.person(-8, 18.6, FOY, 'S', 'g', {
    say: [
      'Yahan se seedha Cafe 92 ki chhat pe nikal jao. Coffee wahin milegi. || Walk straight across to the roof of Cafe 92. That is where the coffee is.',
    ],
  });
}

// ============================================================ the file
const P0 = { x: 242.3, z: 61, yaw: 4.32, y: 56.1 },
  pin = (x, z, y) => ({ ring: [x - 1, z - 1, x + 1, z - 1, x + 1, z + 1, x - 1, z + 1], y, tight: true });
const LOW = 56.12,
  HIGH = 57.55;
export default {
  pads: [
    // the lawn slopes from west to east under the bar: low on the porch side, level with the corridor on the garden side
    { b: 50, ring: [238, -3, 242, -3, 242, 113, 238, 113], y: LOW, tight: true },
    { ring: [228, 18, 232, 18, 232, 62, 228, 62], y: LOW, tight: true },
    { ring: [248, -3, 262, -3, 262, 113, 248, 113], y: HIGH, tight: true },
    { b: 54, ring: [262, 78, 312, 78, 312, 113, 262, 113], y: HIGH, tight: true },
    pin(320, 80, 58.8),
    pin(320, 90, 58.4),
    pin(320, 100, 57.9),
    pin(320, 110, 57.2),
    pin(330, 110, 57.6),
    pin(320, 70, 58.9),
    // the forecourt west of the bar: level with the lobby, then gently down to the road and the south end
    { ring: [228, -2, 242, -2, 242, 62, 228, 62], y: 57.3, tight: true },
    ...[
      [70, 57.1],
      [80, 56.9],
      [90, 56.6],
      [100, 56.35],
    ].flatMap(([z, y]) => [pin(230, z, y), pin(240, z, y)]),
    ...[
      [0, 56],
      [10, 56.3],
      [20, 56.7],
      [30, 56.7],
      [40, 56.7],
      [50, 56.7],
      [60, 56.5],
      [70, 56.3],
    ].map(([z, y]) => pin(220, z, y)),
  ],
  looks: {},
  clear: [
    [225, 33, 237, 32, 238.5, 49, 226.5, 50], // porch
    [250.5, 85.5, 307.5, 82, 308, 90.5, 250.8, 91.5], // covered corridor
    [184, 37, 231.5, 12, 236, 54, 187, 62], // lawn and road before the porch: the picture everybody knows
    [284.5, 87.5, 306, 86.5, 312.5, 112, 278.5, 113], // around the hall
    [288, 76, 311, 74.5, 311, 84, 288, 85.5], // lawn in front of the blue hood
    [273.5, 105, 312.5, 105, 312.5, 111, 314.6, 118, 314.6, 121, 273.5, 121], // foyer, its west steps, east ramp
    [305.5, 94, 308.5, 94, 312.5, 111, 309, 111],
    [264.6, 86, 269.8, 86, 269.8, 124, 264.6, 124], // covered walk to the south
    [250, 42, 276, 40, 277, 50, 250, 51], // garden exit
    [244.5, 112, 264, 111.5, 264.5, 129.5, 245.5, 130.5], // south annex
    [246, -2, 256, -3, 263, 113, 255, 114],
  ], // garden side of the corridor
  parts: [
    {
      id: 'mainbuilding',
      name: 'Nandan Nilekani Main Building',
      b: 50,
      ...P0,
      size: 62,
      build(F) {
        lay(F, () => {
          outside(F);
          wing(F);
          porch(F);
          annex(F);
          F.arrive('Nandan Nilekani Main Building', -44, 40, -2.5, 87);
        });
      },
    },
    {
      id: 'mainbuilding-in',
      name: 'Nandan Nilekani Main Building',
      b: 50,
      ...P0,
      size: 62,
      build(F) {
        lay(F, () => inside(F));
      },
    },
    { id: 'pcsa-corridor', name: 'P. C. Saxena Auditorium', b: 54, x: 280, z: 86.303, yaw: 3.468, y: HIGH, size: 32, build: corridor },
    { id: 'pcsa-walk', name: 'P. C. Saxena Auditorium', b: -1, x: 267.2, z: 88, yaw: 0, y: HIGH, size: 22, build: walk },
    {
      id: 'pcsa',
      name: 'P. C. Saxena Auditorium',
      b: 54,
      x: 295.3,
      z: 100,
      yaw: 0,
      y: HIGH,
      size: 20,
      build(F) {
        hall(F);
        west(F);
        east(F);
        foyer(F);
        F.arrive('P. C. Saxena Auditorium', 8, -24.5, 0.5, -22);
      },
    },
  ],
};
