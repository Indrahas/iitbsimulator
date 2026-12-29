// Hostels 12, 13 and 14 with their shared mess, and the women's hostels 10 and 11 (outside, compound and gate only).
// Where a room or a wall has no picture behind it there is a closed door and an `unsure` note.
import { ground } from '../core.js';
import { G, disc, strip, vault, stop, cycles, pairs, circle, cone, face_ } from './street.js';
const { sin, cos, atan2, hypot, PI, abs, round, min, max } = Math,
  DEG = 180 / PI;
const ST_ = '#5f7f92',
  ST2 = '#2f4a5c',
  PALE = '#c9c9bf',
  GLZ = '#6d7c80',
  RAILC = '#8a3b2c',
  MINT = '#b3dad3',
  WHT = '#e9eae4',
  PNK = '#e6d9d2',
  IN = '#c4e0ea',
  DOOR = '#8797a1',
  DFR = '#1f5a4c';
// ---- the ten blocks: h = middle of the head's foot (the end that looks at the cone), f = far end, w = width, all on the map; y = ground
const T = {
  '12a': { h: [-871.5, -226.2], f: [-936.3, -265], w: 12.7, y: 39.9, c: MINT },
  '12b': { h: [-855, -248.5], f: [-907, -299], w: 12.4, y: 39.9, c: PNK },
  '12c': { h: [-826.2, -249.4], f: [-850.1, -316.8], w: 11.7, y: 39.9, c: MINT },
  '12d': { h: [-797.3, -254.7], f: [-799.2, -327.7], w: 12, y: 41.75, c: MINT },
  '13a': { h: [-857, -179.4], f: [-896.8, -115.4], w: 13.4, y: 39.35, c: MINT },
  '13b': { h: [-841.5, -146.9], f: [-888.4, -81.8], w: 12.4, y: 39.35, c: WHT },
  '13c': { h: [-815, -129.2], f: [-845.1, -57.2], w: 12.2, y: 39.35, c: MINT },
  '14a': { h: [-776, -167.9], f: [-720, -113.8], w: 10.7, y: 41.8, c: MINT },
  '14b': { h: [-763, -189.6], f: [-693.3, -157.6], w: 12.4, y: 42.9, c: WHT },
  '14c': { h: [-761.2, -214.6], f: [-685.5, -209.1], w: 10.9, y: 44.2, c: MINT },
};
// the point d metres behind a head and t metres off its middle line
const at = (k, d, t) => {
  const { h, f } = T[k],
    l = hypot(f[0] - h[0], f[1] - h[1]),
    a = (f[0] - h[0]) / l,
    b = (f[1] - h[1]) / l;
  return [h[0] + a * d - b * t, h[1] + b * d + a * t];
};
const FH = 3.35,
  U0 = 14.5,
  FL = 14.9,
  U1 = 21.2; // storey, underside, floor and roof of the sky halls above the ground of Hostel 13
// the white blade beside the stair core: upright at the back, leaning out towards the head, higher than the roof. y0..y1 = the piece that is drawn
function blade(F, e, a, h, y0, y1) {
  const X = e * (a + 0.66),
    I = e * (a - 0.02),
    b = -24,
    H = h + 7,
    f = (y) => -18.8 + (5.5 * max(0, y)) / H,
    T = (v0, v1, y, z) => [
      [v0, y + 1],
      [v1, y + 1],
      [v1, z + 1],
      [v0, z + 1],
    ];
  F.quad(
    [
      [X, y0, b],
      [X, y0, f(y0)],
      [X, y1, f(y1)],
      [X, y1, b],
    ],
    [e, 0, 0],
    WHT,
    0,
    T(b, -16, y0, y1),
  );
  F.quad(
    [
      [I, y0, f(y0)],
      [X, y0, f(y0)],
      [X, y1, f(y1)],
      [I, y1, f(y1)],
    ],
    [0, -0.16, 0.98],
    WHT,
    0,
    T(0, 0.7, y0, y1),
  );
  F.quad(
    [
      [I, y0, b],
      [X, y0, b],
      [X, y1, b],
      [I, y1, b],
    ],
    [0, 0, -1],
    WHT,
    0,
    T(0, 0.7, y0, y1),
  );
  F.quad(
    [
      [I, y1, b],
      [X, y1, b],
      [X, y1, f(y1)],
      [I, y1, f(y1)],
    ],
    [0, 1, 0],
    WHT,
    0,
    [
      [0, 0],
      [0.7, 0],
      [0.7, 9],
      [0, 9],
    ],
  );
  if (y0 > 1)
    F.quad(
      [
        [I, y0, b],
        [X, y0, b],
        [X, y0, f(y0)],
        [I, y0, f(y0)],
      ],
      [0, -1, 0],
      WHT,
      0,
      [
        [0, 0],
        [0.7, 0],
        [0.7, 9],
        [0, 9],
      ],
    );
  if (y1 > h) {
    const z = max(y0, h - 0.4);
    F.quad(
      [
        [I, z, b],
        [I, z, f(z)],
        [I, y1, f(y1)],
        [I, y1, b],
      ],
      [-e, 0, 0],
      WHT,
      0,
      T(b, -14, z, y1),
    );
  }
  if (y0 < 3) F.box(e * (a + 0.33), -21.4, y0, 0.66, y1 - y0, 5.2, WHT, { solid: true, no: 'udnsew' });
  for (let y = 3.6; y < h + 5.5; y += FH) {
    if (y < y0 + 0.6 || y > y1 - 0.6) continue;
    disc(F, X, -22, y, e * 90, 0.62, '#f2f3ee', 0.01);
    disc(F, X, -22, y, e * 90, 0.5, '#26343a', 0.03, 5);
  }
  F.detail(() => {
    for (let y = 8.5; y < h + 4; y += FH * 2) {
      if (y < y0 + 0.6 || y > y1 - 1.6) continue;
      const v = f(y) - 1.1;
      F.quad(
        [
          [X + 0.02 * e, y, v - 0.12],
          [X + 0.02 * e, y, v + 0.12],
          [X + 0.02 * e, y + 1, v + 0.27],
          [X + 0.02 * e, y + 1, v + 0.03],
        ],
        [e, 0, 0],
        '#26343a',
        5,
        [
          [0, 0],
          [0.2, 0],
          [0.2, 1],
          [0, 1],
        ],
      );
    }
  });
}
// one block, five steps: head, stair and lift core, middle, terrace part, far end. Local v = out of the head, u = across.
// o: h height, letter, box (glazed box on the head), side (+1/-1: glazed box on that side), hall:[[side,d0,d1],..] = the sky hall runs through the head,
// core: +1/-1 = a stair you can climb, its hall door on that side
function blk(F, k, o = {}) {
  const q = T[k],
    w = q.w,
    a = w / 2,
    h = o.h || 27,
    L = hypot(q.f[0] - q.h[0], q.f[1] - q.h[1]),
    c = q.c,
    [pu, pv] = F.local(...q.h);
  F.on(pu, pv, q.y - F.y, face_(q.h[0] - q.f[0], q.h[1] - q.f[1]));
  const M = (u0, u1, v0, v1, y0, y1, c, skip = [], par = 0, roof = '#9a978c') =>
    F.mass(
      [
        [min(u0, u1), v0],
        [max(u0, u1), v0],
        [max(u0, u1), v1],
        [min(u0, u1), v1],
      ],
      y0,
      y1,
      { style: 'out', fh: FH, parapet: par, roof, c, skip: skip.map((e) => (u0 > u1 && e % 2 ? 4 - e : e)) },
    ); // skip: 0 back, 1 side u1, 2 front, 3 side u0
  const A = -14.5,
    B = -23.5,
    C = -41,
    D = -53,
    hB = h + 1.2,
    hC = h - FH,
    hD = h - 2 * FH,
    hE = h - 5 * FH,
    y1 = 2.85,
    y2 = 6.2,
    s = o.core || 0,
    S = -s;
  // head
  if (s) {
    for (const e of [-1, 1]) M(e * 1.2, e * a, A, 0, -0.5, y1, c, [2, 3]);
    M(-a, a, A, 0, y1, h, c, [2]);
    F.slab(-1.2, A, 1.2, 0.9, 0.2, { t: 0.7, k: 'mosaic', c: '#c9c4b6' });
    for (const e of [-1, 1]) F.wall(e * 1.2, A, e * 1.2, 0, { y: -0.5, h: 3.35, t: 0.14, c: IN });
    F.tube(0, -4, y1 - 0.02, 'E');
    F.tube(0, -11, y1 - 0.02, 'E');
  } else if (o.hall) {
    M(-a, a, A, 0, -0.5, U0, c, [2]);
    M(-a, a, A, 0, U1, h, c, [2]);
  } else M(-a, a, A, 0, -0.5, h, c, [2]);
  // core
  if (!s) M(-a, a, B, A, -0.5, hB, WHT, o.hall ? [2] : []);
  else {
    const W = 1.9,
      V1 = -19.3,
      V2 = -21.6; // stair shaft: |u|<W, v from A to V2. Hall door from the half landing at the back, on side s
    M(s * W, s * a, B, A, -0.5, U0, WHT, [3]);
    M(s * W, s * a, V1, A, U0, 17.6, WHT, [0, 3]);
    M(s * W, s * a, B, V2, U0, 17.6, WHT, [2, 3]);
    M(s * W, s * a, B, A, 17.6, hB, WHT, [3]);
    M(S * W, S * a, B, A, -0.5, y1, WHT, [3]);
    M(S * 4.1, S * a, B, A, y1, y2, WHT, [3]);
    M(S * W, S * a, B, A, y2, hB, WHT, [3]);
    M(-W, W, B, V2, -0.5, y1, WHT, [1, 2, 3]);
    M(-W, W, B, V2, y2, hB, WHT, [1, 2, 3]);
    M(-W, W, V2, A, 21, hB, WHT, [0, 1, 2, 3]);
    shaft(F, s, W, A, V1, V2, a);
  }
  // middle, with one typical floor you can visit
  if (!s) M(-a, a, C, B, -0.5, hC, WHT);
  else {
    M(-a, a, C, B, -0.5, y1, WHT);
    M(-a, a, C, B, y2, hC, WHT);
    M(s * 1.3, s * a, C, B, y1, y2, WHT, [3]);
    const r0 = -31.2,
      r1 = -28;
    M(S * 1.3, S * a, r1, B, y1, y2, WHT, [0, 3]);
    M(S * 1.3, S * a, C, r0, y1, y2, WHT, [2, 3]);
    typical(F, s, a, B, C, V_(r0), V_(r1));
  }
  M(-a, a, D, C, -0.5, hD, WHT, [], 0, '#b9b4ac');
  M(-a, a, -L, D, -0.5, hE, WHT);
  // terrace: broken-tile floor, parapet and pipe rail
  F.quad(
    [
      [-a + 0.3, hD + 0.04, D + 0.3],
      [a - 0.3, hD + 0.04, D + 0.3],
      [a - 0.3, hD + 0.04, C - 0.1],
      [-a + 0.3, hD + 0.04, C - 0.1],
    ],
    [0, 1, 0],
    '#b7c3c8',
    8,
    [
      [0, 0],
      [w, 0],
      [w, 11],
      [0, 11],
    ],
  );
  F.detail(() => {
    const n = round((w - 0.6) / 1.3),
      d = (w - 0.6) / n;
    for (let i = 0; i < n; i++)
      for (let j = 0; j < 9; j++) {
        const u = -a + 0.3 + i * d,
          v = D + 0.3 + j * 1.29;
        F.quad(
          [
            [u, hD + 0.06, v],
            [u + d - 0.05, hD + 0.06, v],
            [u + d - 0.05, hD + 0.06, v + 1.24],
            [u, hD + 0.06, v + 1.24],
          ],
          [0, 1, 0],
          ['#5f86a6', '#b9694a', '#e6e4da'][(i * 2 + j * j + i * j) % 3],
          8,
          [
            [u, v],
            [u + d, v],
            [u + d, v + 1.2],
            [u, v + 1.2],
          ],
        );
      }
  });
  for (const [p, r, m, n] of [
    [-a, C, -a, D],
    [-a, D, a, D],
    [a, D, a, C],
  ]) {
    F.wall(p, r, m, n, { y: hD, h: 0.95, t: 0.2, c: WHT, k: 3 });
    F.rail(
      [
        [p, r],
        [m, n],
      ],
      hD + 0.95,
      { style: 'pipe', c: RAILC, h: 0.42, pipes: [] },
    );
  }
  // head front: a wall bowed outwards under a bent roof, portholes, a round balcony, a white tapering panel with the block's letter
  const Wd = w + 2.8,
    rise = 2.5,
    yv = h + 0.55 - rise * (1 - (w / Wd) ** 2),
    top = (x) => yv + rise * (1 - ((2 * x) / Wd) ** 2) - 0.2,
    E_ = [
      [-a, 0],
      [-a * 0.5, 0.85],
      [0, 1.15],
      [a * 0.5, 0.85],
      [a, 0],
    ],
    yd = 3.1,
    H_ = o.hall
      ? [
          [-0.6, U0],
          [U1, 99],
        ]
      : [[-0.6, 99]];
  for (let i = 0; i < 4; i++) {
    const [p, r] = E_[i],
      [m, t] = E_[i + 1],
      l = hypot(m - p, t - r),
      mid = i === 1 || i === 2;
    for (const [z0, z1] of H_) {
      const b = max(z0, mid ? yd : -0.6),
        e = (x) => min(z1, top(x));
      F.quad(
        [
          [p, b, r],
          [m, b, t],
          [m, e(m), t],
          [p, e(p), r],
        ],
        [-(t - r) / l, 0, (m - p) / l],
        c,
        0,
        [
          [0, 1 + b],
          [l, 1 + b],
          [l, e(m) + 1.6],
          [0, e(p) + 1.6],
        ],
      );
    }
  }
  for (const e of [-1, 1])
    F.quad(
      [
        [e * a, h - 0.1, 0],
        [e * a, h - 0.1, A],
        [e * a, top(a), A],
        [e * a, top(a), 0],
      ],
      [e, 0, 0],
      c,
      0,
      [
        [0, h],
        [14, h],
        [14, h + 1],
        [0, h + 1],
      ],
    );
  vault(F, 0, Wd, 2.4, A + 1, yv, rise, '#4d7f86');
  // the porch below: door in the middle
  F.quad(
    [
      [-a * 0.5, yd, 0],
      [a * 0.5, yd, 0],
      [a * 0.5, yd, 1.15],
      [-a * 0.5, yd, 1.15],
    ],
    [0, -1, 0],
    '#dfe2da',
    0,
    [
      [0, 0],
      [w / 2, 0],
      [w / 2, 1],
      [0, 1],
    ],
  );
  F.quad(
    [
      [-a * 0.5, yd, 0.85],
      [0, yd, 1.15],
      [0, yd + 0.02, 1.15],
      [-a * 0.5, yd + 0.02, 0.85],
    ],
    [0, 0, 1],
    c,
    0,
    [
      [0, 9],
      [3, 9],
      [3, 9.1],
      [0, 9.1],
    ],
  );
  for (const e of [-1, 1]) {
    F.quad(
      [
        [e * a * 0.5, -0.6, 0],
        [e * a * 0.5, -0.6, 0.85],
        [e * a * 0.5, yd, 0.85],
        [e * a * 0.5, yd, 0],
      ],
      [-e, 0, 0],
      c,
      0,
      [
        [0, 1],
        [0.85, 1],
        [0.85, 4.6],
        [0, 4.6],
      ],
    );
    stop(F, e * a * 0.75, 0.35, -0.5, a * 0.5, 3.6, 0.7);
  }
  F.wall(-a * 0.5, 0, a * 0.5, 0, { y: -0.5, h: yd + 0.5, t: 0.2, c: WHT, holes: [{ at: a * 0.5, w: 1.7, y0: 0, h: s ? 2.75 : 2.6 }] });
  if (!s) {
    F.box(0, -0.05, -0.3, 1.7, 2.45, 0.08, '#7d4a3a', { k: 'wood', solid: true, block: true });
    F.detail(() => F.box(0, 0.0, -0.2, 0.05, 2.2, 0.05, '#4f2f26'));
  } else
    F.detail(() => {
      for (const e of [-1, 1]) F.box(e * 0.86, 0.9, 0.2, 0.06, 2.1, 1.0, '#7d4a3a', { k: 'wood' });
    });
  const port = (y) => {
    disc(F, 0, 1.15, y, 0, 0.76, '#f2f3ee', 0.09);
    disc(F, 0, 1.15, y, 0, 0.58, '#26343a', 0.12, 5);
  };
  for (let i = 0; i < 5; i++) if (!(o.box && i === 3)) port(4.9 + i * FH);
  // blue tin awning, half-round step and pots at the door
  for (const q of [1, -1])
    F.quad(
      [
        [-1.3, 3.05 - (q < 0 ? 0.04 : 0), 1.1],
        [1.3, 3.05 - (q < 0 ? 0.04 : 0), 1.1],
        [1.3, 2.72 - (q < 0 ? 0.04 : 0), 2.3],
        [-1.3, 2.72 - (q < 0 ? 0.04 : 0), 2.3],
      ],
      [0, 0.96 * q, 0.26 * q],
      q > 0 ? '#2f6fa0' : '#c3d0d8',
      17,
      [
        [0, 0],
        [0, 2.6],
        [1.2, 2.6],
        [1.2, 0],
      ],
    );
  {
    const S_ = o.step || 0.16;
    F.deck(
      Array.from({ length: 9 }, (_, i) => [cos((i / 8) * PI) * 1.9, 0.9 + sin((i / 8) * PI) * 1.5]),
      S_,
      { t: 0.6, k: 'mosaic', c: '#c9c4b6' },
    );
    for (const e of [-1, 1]) F.plant(e * 1.45, 1.5, S_, { h: 0.7, r: 0.3 });
  }
  if (!o.box) {
    const yb = 5.2 + 5 * FH - 1.5;
    port(yb + 3.6);
    F.quad(
      [
        [-0.6, 3.6, 1.21],
        [0.6, 3.6, 1.21],
        [1.45, yb + 0.2, 1.21],
        [-1.45, yb + 0.2, 1.21],
      ],
      [0, 0, 1],
      '#f2f3ee',
      0,
      [
        [0, 9],
        [1.3, 9],
        [2.1, 9 + yb - 6],
        [-0.8, 9 + yb - 6],
      ],
    );
    if (o.letter) F.sign(o.letter, 0, 1.25, 6.2, 0.72, 0.86, 0, { board: false, bg: '#f2f3ee', fg: '#2f4a5c' });
    if (o.plate) {
      F.box(0, 3.3, yb - 0.75, 2.1, 1.25, 0.08, '#15181a');
      F.sign(o.plate, 0, 3.36, yb - 0.65, 1.0, 0.95, 0, { board: false, bg: '#15181a', fg: '#f4f4ee' });
    }
    for (let i = 0; i < 5; i++) {
      const p = (i / 5 - 0.5) * PI,
        r = ((i + 1) / 5 - 0.5) * PI,
        P = (t, e, yy) => [sin(t) * e, yy, 1.1 + cos(t) * e],
        m = (p + r) / 2;
      F.quad([P(p, 1.75, yb - 0.5), P(r, 1.75, yb - 0.5), P(r, 2.1, yb + 1), P(p, 2.1, yb + 1)], [sin(m), -0.2, cos(m)], WHT, 0, [
        [0, 1],
        [1, 1],
        [1, 2.5],
        [0, 2.5],
      ]);
      F.quad(
        [P(p, 0.1, yb - 1), P(r, 0.1, yb - 1), P(r, 1.75, yb - 0.5), P(p, 1.75, yb - 0.5)],
        [sin(m) * 0.3, -1, cos(m) * 0.3],
        '#cfd6cd',
        0,
        [
          [0, 1],
          [1, 1],
          [1, 2],
          [0, 2],
        ],
      );
    }
  }
  // both long sides: white blades that stand above the roof, portholes, loggias with red-brown rails, thin eaves, balcony shells at the bottom
  const free = (e, v0, v1) => !(o.gap || []).some(([g, d0, d1]) => g === e && -v0 > d0 - 1 && -v1 < d1 + 1);
  for (const e of [-1, 1]) {
    if (free(e, -24, -13.5) && !(s && e === s)) blade(F, e, a, h, -1, h + 7);
    else {
      blade(F, e, a, h, -1, U0 - 0.05);
      blade(F, e, a, h, U1 + 0.6, h + 7);
    }
    for (const [vb, yb] of [
      [-6.5, FH + 0.2],
      [-28, FH * 4 + 0.2],
      [-34, FH + 0.2],
    ]) {
      if (!free(e, vb + 2.5, vb - 2.5) && yb > 8) continue;
      const X = e * (a + 0.04);
      F.quad(
        [
          [X, yb, vb - 2.4],
          [X, yb, vb + 2.4],
          [X, yb + 5.7, vb + 2.4],
          [X, yb + 5.7, vb - 2.4],
        ],
        [e, 0, 0],
        '#8f9b98',
        0,
        [
          [0, 9],
          [4.8, 9],
          [4.8, 14.7],
          [0, 14.7],
        ],
      );
      F.quad(
        [
          [X + 0.01 * e, yb + 3.6, vb - 2.4],
          [X + 0.01 * e, yb + 3.6, vb + 2.4],
          [X + 0.01 * e, yb + 5.7, vb + 2.4],
          [X + 0.01 * e, yb + 5.7, vb - 2.4],
        ],
        [e, 0, 0],
        '#4b5759',
        0,
        [
          [0, 9],
          [4.8, 9],
          [4.8, 11],
          [0, 11],
        ],
      );
      F.quad(
        [
          [X + 0.03 * e, yb + 0.1, vb - 1.4],
          [X + 0.03 * e, yb + 0.1, vb + 1.2],
          [X + 0.03 * e, yb + 2.4, vb + 1.2],
          [X + 0.03 * e, yb + 2.4, vb - 1.4],
        ],
        [e, 0, 0],
        '#2f3a3a',
        5,
        [
          [0, 9],
          [2, 9],
          [2, 11],
          [0, 11],
        ],
      );
      for (const g of [-1, 1]) F.box(e * (a + 0.42), vb + g * 2.52, yb, 0.84, 5.8, 0.2, WHT);
      F.box(e * (a + 0.42), vb, yb + 5.7, 0.84, 0.22, 5.24, WHT);
      F.box(e * (a + 0.45), vb, yb - 0.25, 0.95, 0.25, 5.2, WHT);
      F.detail(() => {
        for (const g of [0.55, 1.0]) F.box(e * (a + 0.88), vb, yb + g, 0.05, 0.05, 5.2, RAILC, { k: 5 });
        for (let i = 0; i < 6; i++) F.box(e * (a + 0.88), vb - 2.5 + i, yb, 0.05, 1.05, 0.05, RAILC, { k: 5, no: 'ud' });
        F.quad(
          [
            [e * (a + 0.86), yb + 2.9, vb - 2.4],
            [e * (a + 0.86), yb + 2.9, vb + 0.2],
            [e * (a + 0.1), yb + 3.5, vb + 0.2],
            [e * (a + 0.1), yb + 3.5, vb - 2.4],
          ],
          [e * 0.6, 0.8, 0],
          '#2f7d70',
          17,
          [
            [0, 0],
            [2.6, 0],
            [2.6, 1],
            [0, 1],
          ],
        );
      });
    }
    for (let i = 0; i < 5; i++) for (const g of [2, 4]) disc(F, e * a, C - g, 3.6 + i * FH, e * 90, 0.5, '#26343a', 0.04, 5);
    F.box(e * (a + 0.3), (B + C) / 2, hC, 1.3, 0.16, B - C, '#7f9a8c', { k: 5 });
    F.box(e * (a + 0.3), -(L - D) / 2 - 0, hE, 1.3, 0.16, 0.1, '#7f9a8c', { k: 5 });
    F.detail(() => {
      for (let i = 0; i < 6; i++) {
        const g = B - 1.2 - i * 3.1;
        F.box(e * (a + 0.24), g, -0.5, 0.5, 9.9, 0.5, WHT, { no: 'd', solid: true });
        if (i % 2 === 0)
          for (const t of [0, 1])
            F.quad(
              [
                [e * (a + 0.12 + 0.5 * t), 2.2 + 0.8 * t, g - 2.7],
                [e * (a + 0.12 + 0.5 * t), 2.2 + 0.8 * t, g - 0.4],
                [e * (a + 0.62 - 0.1 * t), 3 + 0.8 * t, g - 0.4],
                [e * (a + 0.62 - 0.1 * t), 3 + 0.8 * t, g - 2.7],
              ],
              [e, -0.4 * (1 - t), 0],
              '#7fae8a',
              5,
              [
                [0, 0],
                [2.4, 0],
                [2.4, 1],
                [0, 1],
              ],
            );
        else
          F.quad(
            [
              [e * (a + 0.05), 2.75, g - 2.4],
              [e * (a + 0.05), 2.75, g - 0.7],
              [e * (a + 0.75), 2.2, g - 0.7],
              [e * (a + 0.75), 2.2, g - 2.4],
            ],
            [e * 0.6, 0.8, 0],
            '#2f7d5c',
            17,
            [
              [0, 0],
              [1.7, 0],
              [1.7, 0.8],
              [0, 0.8],
            ],
          );
      }
    });
  }
  F.box(0, -19.2, hB, w - 0.1, 4.3, 8, WHT, { no: 'd' });
  // the far end wall leans outwards to both sides and has a porthole in its upper corner
  {
    const v = -L - 0.3,
      g = 1.0,
      t = hE + 1.1,
      P = (z) => [
        [-a, -0.6, z],
        [a, -0.6, z],
        [a + g, t, z],
        [-a - g, t, z],
      ],
      T_ = [
        [0, 0],
        [w, 0],
        [w + g, t],
        [-g, t],
      ];
    F.quad(P(v), [0, 0, -1], WHT, 0, T_);
    F.quad(P(-L), [0, 0, 1], WHT, 0, T_);
    for (const e of [-1, 1]) {
      F.quad(
        [
          [e * a, -0.6, v],
          [e * a, -0.6, -L],
          [e * (a + g), t, -L],
          [e * (a + g), t, v],
        ],
        [e, -0.09, 0],
        WHT,
        0,
        [
          [0, 1],
          [0.3, 1],
          [0.3, t],
          [0, t],
        ],
      );
      disc(F, e * (a - 0.5), v, t - 1.3, 180, 0.6, '#f2f3ee', 0.02);
      disc(F, e * (a - 0.5), v, t - 1.3, 180, 0.48, '#26343a', 0.05, 5);
    }
    F.quad(
      [
        [-a - g, t, v],
        [a + g, t, v],
        [a + g, t, -L],
        [-a - g, t, -L],
      ],
      [0, 1, 0],
      WHT,
      0,
      [
        [0, 0],
        [w, 0],
        [w, 0.3],
        [0, 0.3],
      ],
    );
  }
  if (o.hall) hallHead(F, o, a, A);
  if (o.box === 1) glazed(F, 0, 2.5, U0 + (o.dy || 0), 8.6, 6.4, 3.8, 0);
  if (o.side) glazed(F, o.side * (a + 1.6), -(o.sd || 9.5), U0 + (o.dy || 0), 8.6, 6.4, 3.4, o.side * 90);
  F.off();
}
const V_ = (v) => v;
// the stair shaft of a core: four storeys of two flights and a half one up to the sky hall
function shaft(F, s, W, A, V1, V2, a) {
  const S = -s,
    f = -16.4,
    b = -19.9,
    LV = [0.2, 3.3, 6.65, 10, 13.35],
    cc = '#c9c4b6',
    tr = { k: 'mosaic', c: cc, solid: false, rail: 'R', rc: '#8a3b2c' };
  for (let i = 0; i < 5; i++) {
    const y = LV[i],
      n = i < 4 ? LV[i + 1] : 16.45,
      m = (y + n) / 2;
    F.slab(-W, f, W, A - 0.1, y, { t: i ? 0.22 : 0.7, k: 'mosaic', c: cc });
    F.slab(-W, V2, W, b, m, { t: 0.22, k: 'mosaic', c: cc });
    F.stair(-0.96, f, 180, 1.76, 3.5, y, m, tr);
    if (i < 4) F.stair(0.96, b, 0, 1.76, 3.5, m, n, tr);
    F.tube(0, A - 0.4, y + 2.75, 'E', { r: 7, w: 0.9 });
  }
  F.rail(
    [
      [0, b],
      [W, b],
    ],
    FL,
    { style: 'pipe', c: RAILC },
  );
  const top = 21,
    o = { y: -0.5, h: top + 0.5, t: 0.16, c: IN };
  F.wall(s * W, A, s * W, V2, { ...o, holes: [{ at: 5.95, w: 1.5, y0: FL + 0.5, h: 2.3 }] });
  F.wall(S * W, A, S * W, V2, { ...o, holes: [{ at: 1.0, w: 1.4, y0: 3.8, h: 2.2 }] });
  F.wall(-W, V2, W, V2, o);
  F.wall(-W, A, W, A, { ...o, holes: [{ at: W, w: 2.2, y0: 0, h: 3.2 }] });
  F.detail(() => {
    for (const i of [2, 3, 4]) door(F, S * (W - 0.1), A - 1.0, LV[i], s * 90);
  });
  // the short way out to the hall
  F.slab(s * (W - 0.1), V2, s * (a + 0.35), V1, FL, { t: 0.35, k: 'stone', c: '#a9aca8' });
  F.wall(s * W, V1, s * a, V1, { y: FL - 0.2, h: 3.0, t: 0.14, c: IN });
  F.wall(s * W, V2, s * a, V2, { y: FL - 0.2, h: 3.0, t: 0.14, c: IN });
  F.tube(s * 4.2, (V1 + V2) / 2, 17.4, 'N');
  F.unsure('Stair of the block: only that there is a core here is seen, not its steps', 0, A - 1, 1.6);
  F.unsure('Floors behind these doors: no picture of this storey', 0, A - 1, 8.2);
}
// a closed room door: blue-grey leaf in a green frame, small window, bolt
function door(F, u, v, y, dir) {
  const a = dir / DEG,
    p = sin(a),
    q = cos(a);
  F.box(u + p * 0.02, v + q * 0.02, y, 1.06, 2.12, 0.07, DFR, { k: 5, rot: dir });
  F.box(u + p * 0.05, v + q * 0.05, y + 0.02, 0.92, 2.03, 0.06, DOOR, { k: 5, rot: dir });
  F.box(u + p * 0.09, v + q * 0.09, y + 1.5, 0.26, 0.22, 0.02, '#2d3a40', { k: 5, rot: dir });
  F.box(u + p * 0.1 + q * 0.3, v + q * 0.1 - p * 0.3, y + 1.0, 0.22, 0.05, 0.03, '#b9a25a', { k: 5, rot: dir });
}
// first floor: lobby beside the stair, corridor between two rows of doors, one room to look into
function typical(F, s, a, B, C, r0, r1) {
  const S = -s,
    A = -14.5,
    y = 3.3,
    E = C + 0.5,
    o = { y: 2.85, h: 3.35, t: 0.14, c: IN },
    fl = { t: 0.4, k: 'mosaic', c: '#cfc9ba' };
  const R = (u0, v0, u1, v1, c) => F.slab(u0, v0, u1, v1, y, { ...fl, ...(c || {}) });
  R(S * 1.9, B, S * 4.1, A);
  R(-1.9, B, 1.9, -21.6);
  R(-1.3, E, 1.3, B);
  F.wall(S * 4.1, A, S * 4.1, B, o);
  F.wall(S * 1.9, A, S * 4.1, A, o);
  F.wall(s * 1.9, -21.6, s * 1.9, B, o);
  F.wall(s * 1.9, B, s * 1.3, B, o);
  F.wall(S * 4.1, B, S * 1.3, B, o);
  F.wall(s * 1.3, B, s * 1.3, E, o);
  F.wall(-1.3, E, 1.3, E, { ...o, holes: [{ at: 1.3, w: 1.3, y0: 1.35, h: 1.3 }] });
  F.pane(-0.65, E, 0.65, E, 4.2, 1.3, { thru: true });
  for (const q of [1, -1])
    for (const [p, r] of [
      [1, 1],
      [1, -1],
      [-1, 1],
      [-1, -1],
    ])
      F.quad(
        [
          [p * 0.65, 4.85 + r * 0.65, E + q * 0.075],
          [p * 0.27, 4.85 + r * 0.65, E + q * 0.075],
          [p * 0.46, 4.85 + r * 0.46, E + q * 0.075],
          [p * 0.65, 4.85 + r * 0.27, E + q * 0.075],
        ],
        [0, 0, q],
        IN,
        0,
        [
          [0, 0],
          [0.4, 0],
          [0.2, 0.2],
          [0, 0.4],
        ],
      );
  F.detail(() => {
    F.sheer([-0.62, E + 0.03], [0.62, E + 0.03], 4.22, 1.26, '#7d8a90', 'mesh');
    for (let v = B - 2.4; v > E + 1; v -= 3.2) F.box(0, v, 5.82, 2.5, 0.38, 0.24, IN);
    F.box(S * 4.0, A - 5.4, y, 0.08, 2.3, 1.5, '#9a7a45', { k: 5 });
    F.box(S * 3.96, A - 5.4, y + 0.04, 0.08, 2.1, 1.15, '#74868f', { k: 5 });
    F.box(S * 3.91, A - 5.4, y + 0.04, 0.02, 2.1, 0.03, '#3d484e', { k: 5, no: 'd' });
  });
  F.unsure('Lift door as filmed on another floor; its place in this lobby is a guess', S * 3.4, A - 5.4, y + 1.5);
  const at_ = B - (r0 + r1) / 2 - 0.55;
  F.wall(S * 1.3, B, S * 1.3, E, { ...o, holes: [{ at: at_, w: 0.95, y0: 0.45, h: 2.1 }] });
  F.detail(() => {
    for (let v = B - 1.6; v > E + 0.8; v -= 3.2) {
      door(F, s * 1.22, v, y, S * 90);
      if (abs(v - (r0 + r1) / 2) > 2) door(F, S * 1.22, v, y, s * 90);
    }
  });
  for (const v of [B - 4, B - 10.4, B - 15.2]) F.tube(0, v, 6.1, 'N');
  F.tube(S * 3, A - 3, 6.1, 'N');
  // the room: cream walls, white desk, steel rack, bed below the window, loft with shoes under the shelf
  const ru0 = S * 1.38,
    ru1 = S * (a - 0.05),
    cr = '#efe6cf',
    w = { y: 2.85, h: 3.35, t: 0.12, c: cr };
  R(S * 1.25, r0, ru1, r1, { k: 'tile', c: '#e3ded2' });
  F.wall(ru0, r0, ru1, r0, w);
  F.wall(ru0, r1, ru1, r1, w);
  const m = (r0 + r1) / 2,
    wu = S * (a - 0.12);
  F.wall(wu, r0, wu, r1, { ...w, t: 0.2, c1: S > 0 ? cr : WHT, c2: S > 0 ? WHT : cr, holes: [{ at: 1.6, w: 1.5, y0: 1.35, h: 1.35 }] });
  F.pane(wu, m - 0.75, wu, m + 0.75, 4.2, 1.35, { thru: true });
  F.detail(() => {
    F.box(S * (a - 1.25), m + 0.55, y, 1.95, 0.42, 0.92, '#6b4f38', { k: 'wood', solid: true });
    F.box(S * (a - 1.25), m + 0.55, y + 0.42, 1.92, 0.14, 0.9, '#2f4f86', { k: 'cloth' });
    F.box(S * (a - 0.5), m + 0.55, y + 0.55, 0.4, 0.1, 0.6, '#e9eef2', { k: 'cloth' });
    F.table(S * 3.4, r0 + 0.42, y, 1.5, 0.62, { c: '#ece8de', k: 'paint' });
    F.chair(S * 3.4, r0 + 1.05, y, 180, { c: '#2f2f2f' });
    F.box(S * 3.3, r1 - 0.35, y, 1.2, 1.95, 0.45, '#4e5a66', { k: 5, solid: true });
    F.box(S * 4.55, r0 + 0.25, y, 0.62, 2.0, 0.36, '#4a5660', { k: 5, solid: true });
    for (const g of [0.35, 0.8, 1.25])
      F.box(S * 4.55, r0 + 0.45, y + g, 0.56, 0.16, 0.1, ['#c9504a', '#e2c24f', '#4f8fb5'][round(g * 2) % 3]);
  });
  F.fan(S * 3.4, m, 6.15);
  F.tube(S * 3.4, r1 - 0.15, 5.6, 'E');
  F.unsure('Room as in two video tours of 2021; which floor and room it is, unknown', S * 3, m, y + 1.5);
  F.unsure('Other rooms on this floor: closed, not seen', 0, E + 3, y + 1.5);
}
// the sky hall inside the head of a middle block
function hallHead(F, o, a, A) {
  const w = { y: U0, h: U1 - U0, t: 0.2, c: '#e8e3d2' };
  for (const e of [-1, 1]) {
    const g = o.hall.find((q) => q[0] === e);
    F.wall(e * a, A, e * a, 0, {
      ...w,
      c1: e > 0 ? '#a4a8aa' : WHT,
      c2: e > 0 ? WHT : '#c22f2a',
      holes: g ? [{ at: -A - (g[1] + min(g[2], -A - 0.1)) / 2, w: min(g[2], -A - 0.1) - g[1], y0: 0, h: 6.2 }] : [],
    });
  }
  F.wall(-a, -0.3, a, -0.3, { ...w, c1: '#9ccb3b', c2: '#9ccb3b', holes: [{ at: a, w: 6, y0: 1.35, h: 3 }] });
  F.pane(-3, -0.3, 3, -0.3, U0 + 1.35, 3, { thru: true });
  bay(F, 4.3, 4.3);
  F.wall(-a, A, a, A, { ...w, c1: '#d9d6c8', c2: '#d9d6c8' });
  F.slab(-a, A, a, -0.3, FL, { t: 0.38, k: 'stone', c: '#a9aca8' });
}
// the same box as a room: floor, sill, glass and braces on three sides
function bay(F, a, d) {
  F.slab(-a, -0.4, a, d, FL, { t: 0.45, k: 'stone', c: '#a9aca8', edge: ST_, under: ST2 });
  F.slab(-a - 0.2, -0.4, a + 0.2, d + 0.2, U1 + 0.15, { t: 0.35, k: 'metal', c: ST_, edge: ST_, under: '#5c6468', walk: false });
  for (const [p, q, n] of [
    [
      [-a, 0.2],
      [-a, d],
      [-1, 0, 0],
    ],
    [
      [-a, d],
      [a, d],
      [0, 0, 1],
    ],
    [
      [a, d],
      [a, 0.2],
      [1, 0, 0],
    ],
  ]) {
    const L = hypot(q[0] - p[0], q[1] - p[1]);
    F.wall(...p, ...q, { y: U0 + 0.1, h: 1.25, t: 0.12, c: '#8d8782', k: 5 });
    F.pane(...p, ...q, FL + 0.95, U1 - FL - 1.1);
    const k = max(1, round(L / 2.9)),
      P = (f, y, g) => [p[0] + (q[0] - p[0]) * f + n[0] * g, y, p[1] + (q[1] - p[1]) * f + n[2] * g];
    for (const g of [0.08, -0.08])
      (g < 0 ? (f) => F.detail(f) : (f) => f())(() => {
        const N = n.map((e) => e * Math.sign(g));
        for (let i = 0; i <= k; i++) strip(F, P(i / k, U0, g), P(i / k, U1, g), 0.2, N, ST_);
        strip(F, P(0, U0 + 2.6, g), P(1, U0 + 2.6, g), 0.14, N, ST_);
        for (let i = 0; i < k; i++) {
          strip(F, P(i / k, U0 + 0.4, g), P((i + 1) / k, U1, g), 0.12, N, PALE);
          strip(F, P(i / k, U1, g), P((i + 1) / k, U0 + 0.4, g), 0.12, N, PALE);
        }
      });
  }
}
// a glazed steel box, braced, with a bent roof, on a block's side
function glazed(F, u, v, y, w, h, d, dir) {
  const a = dir / DEG,
    s = sin(a),
    e = cos(a),
    T_ = (p, q) => [u + p * e + q * s, v - p * s + q * e];
  F.box(u, v, y, w, h, d, GLZ, { k: 5, rot: dir, no: 'u', cb: ST2, kb: 5 });
  F.box(u, v, y - 0.3, w + 0.5, 0.35, d + 0.5, ST_, { k: 5, rot: dir });
  F.box(u, v, y + h - 0.1, w + 0.7, 0.3, d + 0.7, ST_, { k: 5, rot: dir });
  const N = [s, 0, e],
    P = (p, yy) => {
      const [x, z] = T_(p, d / 2 + 0.05);
      return [x, yy, z];
    };
  for (const p of [-w / 2, -w / 6, w / 6, w / 2]) strip(F, P(p, y), P(p, y + h), 0.24, N, ST_);
  strip(F, P(-w / 2, y + 2.6), P(w / 2, y + 2.6), 0.16, N, ST_);
  for (const p of [-w / 3, w / 3]) {
    strip(F, P(p - w / 6, y), P(p + w / 6, y + h), 0.15, N, PALE);
    strip(F, P(p - w / 6, y + h), P(p + w / 6, y), 0.15, N, PALE);
  }
  F.box(u, v, y + h + 0.2, w * 0.7, 0.5, d + 0.5, ST_, { k: 5, rot: dir });
}
// a sky hall between two blocks: 10 to 12 m wide, two storeys high, on a ribbed underside. A, B: [block, d0, d1, side]; y = underside. o.open: glass and a floor you can stand on
function sky(F, A, B, y, o = {}) {
  const p = (q, d) => F.local(...at(q[0], d, (q[3] * T[q[0]].w) / 2)),
    R = [p(A, A[1]), p(B, B[1]), p(B, B[2]), p(A, A[2])],
    H = U1 - U0,
    cu = R.reduce((s, q) => s + q[0], 0) / 4,
    cv = R.reduce((s, q) => s + q[1], 0) / 4,
    mix = (a, b, f) => [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f];
  F.deck(R, y + 0.4, { t: 0.4, k: 'stone', c: '#a9aca8', edge: ST2, under: ST2, walk: !!o.open });
  F.deck(R, y + H + 0.3, { t: 0.3, k: 'metal', c: ST_, edge: ST_, under: '#5c6468', walk: false });
  const r1 = [mix(R[0], R[3], 0.25), mix(R[1], R[2], 0.25)],
    r2 = [mix(R[0], R[3], 0.75), mix(R[1], R[2], 0.75)],
    up = (P, h) => [P[0], y + H + h, P[1]];
  for (const [a, b, ha, hb] of [
    [[R[0], R[1]], r1, 0.3, 0.95],
    [r1, r2, 0.95, 0.95],
    [r2, [R[3], R[2]], 0.95, 0.3],
  ])
    F.quad([up(a[0], ha), up(a[1], ha), up(b[1], hb), up(b[0], hb)], [0, 1, 0], ST_, 17, [
      [0, 0],
      [0, 20],
      [3, 20],
      [3, 0],
    ]);
  for (const [a, b] of [
    [R[0], R[1]],
    [R[3], R[2]],
  ]) {
    const L = hypot(b[0] - a[0], b[1] - a[1]),
      du = (b[0] - a[0]) / L,
      dv = (b[1] - a[1]) / L;
    let nu = dv,
      nv = -du;
    if ((a[0] + b[0] - 2 * cu) * nu + (a[1] + b[1] - 2 * cv) * nv < 0) {
      nu = -nu;
      nv = -nv;
    }
    const N = [nu, 0, nv],
      n = max(3, round(L / 3)),
      X = (f, yy, q = 0.05) => [a[0] + du * L * f + nu * q, yy, a[1] + dv * L * f + nv * q];
    if (o.open) {
      F.wall(a[0], a[1], b[0], b[1], { y, h: 0.95, t: 0.14, c: '#8d8782', k: 5 });
      F.pane(a[0], a[1], b[0], b[1], y + 0.95, H - 0.95);
      if (o.skin)
        for (const g of [0.02, -0.02])
          F.quad(
            [X(0, y + 0.95, g), X(1, y + 0.95, g), X(1, y + H, g), X(0, y + H, g)],
            N.map((q) => q * Math.sign(g)),
            '#c9d3cf',
            1,
            [
              [0, 0],
              [L, 0],
              [L, H - 0.95],
              [0, H - 0.95],
            ],
          );
    } else
      F.quad([X(0, y + 0.3, 0), X(1, y + 0.3, 0), X(1, y + H, 0), X(0, y + H, 0)], N, GLZ, 5, [
        [0, 0],
        [L, 0],
        [L, H],
        [0, H],
      ]);
    for (const g of o.open ? [0.06, -0.06] : [0.06])
      (g < 0 ? (f) => F.detail(f) : (f) => f())(() => {
        const M = N.map((q) => q * Math.sign(g));
        for (const [e, w, c] of [
          [0.2, 0.42, ST_],
          [2.7, 0.14, PALE],
          [H - 0.15, 0.36, ST_],
        ])
          strip(F, X(0, y + e, g), X(1, y + e, g), w, M, c);
        for (let i = 0; i <= n; i++) strip(F, X(i / n, y, g), X(i / n, y + H, g), 0.18, M, '#8f8b84');
        for (let i = 0; i < n; i++)
          if (i % 3 !== 1) {
            strip(F, X(i / n, y + 0.4, g * 1.2), X((i + 1) / n, y + H, g * 1.2), 0.12, M, PALE);
            strip(F, X(i / n, y + H, g * 1.2), X((i + 1) / n, y + 0.4, g * 1.2), 0.12, M, PALE);
          }
        F.detail(() => {
          for (const e of [1.5, 2.1, 3.4, 4.1, 4.8, 5.5]) strip(F, X(0, y + e, g), X(1, y + e, g), 0.04, M, '#8a8780');
          for (let i = 1; i < L / 0.9; i++) strip(F, X((i * 0.9) / L, y + 0.95, g), X((i * 0.9) / L, y + H, g), 0.035, M, '#8a8780');
        });
      });
    F.detail(() => {
      const m = [(a[0] + b[0]) / 2 + nu * 0.7, (a[1] + b[1]) / 2 + nv * 0.7],
        r = atan2(du, dv) * DEG;
      F.box(m[0], m[1], y + 0.3, 0.5, 0.08, L, ST_, { k: 5, rot: r });
      for (const e of [0.8, 1.3]) F.box(m[0] + nu * 0.2, m[1] + nv * 0.2, y + e, 0.05, 0.05, L, RAILC, { k: 5, rot: r });
      if (o.skin) {
        const DB = '#3d4858';
        for (const e of [1, 2.45, 3.9, 5.35, H - 0.1]) strip(F, X(0, y + e, -0.08), X(1, y + e, -0.08), 0.12, [-nu, 0, -nv], DB);
        for (let i = 0; i <= L / 1.5; i++)
          strip(F, X((i * 1.5) / L, y + 0.9, -0.08), X((i * 1.5) / L, y + H, -0.08), 0.1, [-nu, 0, -nv], DB);
      } else if (o.open) {
        const C = ['#b9b56a', '#9cc3c9', '#8a6547', '#b9b4bd'],
          k = round(L / 0.36);
        for (const [y0, y1] of [
          [0.5, 3.2],
          [3.3, 5.9],
        ]) {
          for (let i = 0; i < k; i++) {
            const w = i % 2 ? 0.55 : -0.55,
              g = [-nu + du * w, 0, -nv + dv * w],
              l = hypot(...g),
              d = [-0.22, -0.3];
            F.quad(
              [
                X(i / k, y + y0, d[i % 2]),
                X((i + 1) / k, y + y0, d[1 - (i % 2)]),
                X((i + 1) / k, y + y1, d[1 - (i % 2)]),
                X(i / k, y + y1, d[i % 2]),
              ],
              g.map((e) => e / l),
              C[(i * 5 + (i >> 2)) % 4],
              10,
              [
                [0, 0],
                [0.36, 0],
                [0.36, 2.7],
                [0, 2.7],
              ],
            );
          }
          F.quad([X(0, y + y0, -0.2), X(1, y + y0, -0.2), X(1, y + y1, -0.2), X(0, y + y1, -0.2)], N, '#aaa58c', 10, [
            [0, 0],
            [L, 0],
            [L, 2.7],
            [0, 2.7],
          ]);
        }
        for (let i = 0; i < 4; i++) {
          const f = (i + 0.6) / 4.2,
            e = 0.35 / L,
            P = (p, yy) => X(f + p * e, yy, -0.36),
            R_ = (y0, y1, c) =>
              F.quad([P(-1, y0), P(1, y0), P(1, y1), P(-1, y1)], [-nu, 0, -nv], c, 0, [
                [0, 0],
                [0.7, 0],
                [0.7, 1.8],
                [0, 1.8],
              ]);
          R_(y + 1.5, y + 3.3, '#23262a');
          F.quad(
            [
              X(f - 0.7 * e, y + 1.65, -0.37),
              X(f + 0.7 * e, y + 1.65, -0.37),
              X(f + 0.7 * e, y + 1.85, -0.37),
              X(f - 0.7 * e, y + 1.85, -0.37),
            ],
            [-nu, 0, -nv],
            '#eceae2',
            0,
            [
              [0, 0],
              [0.5, 0],
              [0.5, 0.2],
              [0, 0.2],
            ],
          );
        }
      }
    });
  }
  // ribs below, steel trusses above
  const r = round(hypot(R[1][0] - R[0][0], R[1][1] - R[0][1]) / 2.2);
  F.detail(() => {
    for (let i = 1; i < r; i++) {
      const a = mix(R[0], R[1], i / r),
        b = mix(R[3], R[2], i / r),
        l = hypot(b[0] - a[0], b[1] - a[1]),
        g = atan2(b[0] - a[0], b[1] - a[1]) * DEG,
        c = mix(a, b, 0.5);
      F.box(c[0], c[1], y - 0.34, 0.14, 0.36, l - 1, ST_, { k: 5, rot: g });
      if (o.open && i % 2) {
        for (const e of [0, 0.75]) F.box(c[0], c[1], y + H - 0.95 + e, 0.09, 0.09, l, '#26292b', { k: 5, rot: g });
        for (let j = 0; j < 8; j++) {
          const p = mix(a, b, j / 8),
            q = mix(a, b, (j + 1) / 8),
            k = j % 2;
          for (const e of [1, -1])
            strip(
              F,
              [p[0], y + H - (k ? 0.2 : 0.9), p[1]],
              [q[0], y + H - (k ? 0.9 : 0.2), q[1]],
              0.06,
              [((b[1] - a[1]) / l) * e, 0, (-(b[0] - a[0]) / l) * e],
              '#26292b',
            );
        }
      }
    }
  });
  if (o.open)
    for (let i = 1; i < 4; i++)
      for (const f of [0.3, 0.7]) {
        const q = mix(mix(R[0], R[1], i / 4), mix(R[3], R[2], i / 4), f);
        F.tube(q[0], q[1], y + 4.9, atan2(R[1][0] - R[0][0], R[1][1] - R[0][1]) * DEG, { r: 8 });
        if (i === 2) F.fan(q[0], q[1], y + 5);
      }
  return {
    R,
    dir: atan2(R[1][0] - R[0][0], R[1][1] - R[0][1]) * DEG,
    m: [cu, cv],
    p: (f, g) => mix(mix(R[0], R[1], f), mix(R[3], R[2], f), g),
  };
}
// low white kerb wall with a red pipe rail on it, along map points
const kerb = (F, P, y) => {
  const L = P.map((p) => F.local(...p));
  for (let i = 0; i < L.length - 1; i++) F.wall(...L[i], ...L[i + 1], { y: y - 0.7, h: 1.15, t: 0.24, c: '#e6e0d2', k: 3 });
  F.rail(L, y + 0.45, { style: 'pipe', c: '#a8402f', h: 0.95 });
};
// what holds a raised floor: a wall from its edge down into the ground, along map points. top in the frame
const skirt = (F, P, top, c = '#cfc7b6', k = 'concrete', t = 0.3) => {
  for (let i = 0; i < P.length - 1; i++) {
    const [x0, z0] = P[i],
      [x1, z1] = P[i + 1],
      n = max(1, Math.ceil(hypot(x1 - x0, z1 - z0) / 3.2));
    for (let j = 0; j < n; j++) {
      const q = (f) => [x0 + (x1 - x0) * f, z0 + (z1 - z0) * f],
        a = F.local(...q(j / n)),
        b = F.local(...q((j + 1) / n)),
        g = min(G(F, ...a), G(F, ...b), G(F, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2)) - 0.5;
      if (top - g > 0.55) F.wall(...a, ...b, { y: g, h: top - g - 0.02, t, c, k });
    }
  }
};
// a slope between two map points for feet and wheels, low walls with a red rail on both sides
const ramp = (F, a, b, ya, yb, w) => {
  const [u0, v0] = F.local(...a),
    [u1, v1] = F.local(...b),
    L = hypot(u1 - u0, v1 - v0);
  F.on(u0, v0, 0, face_(u1 - u0, v1 - v0));
  F.detail(() => F.stair(0, L, 180, w, L, yb, ya, { k: 'paver', c: '#c9bfae', rise: 0.05, foot: yb + 0.6 }));
  F.off();
  const dx = (b[0] - a[0]) / L,
    dz = (b[1] - a[1]) / L,
    W = w / 2 + 0.12;
  for (const s of [1, -1])
    for (let i = 0; i < 4; i++) {
      const q = (f) => [a[0] + dx * L * f + dz * W * s, a[1] + dz * L * f - dx * W * s];
      kerb(F, [q(i / 4), q((i + 1) / 4)], ya + ((yb - ya) * (i + 0.3)) / 4);
    }
};
// light bicycles for long rows: cheaper than those at the road
const bikes = (F, a, b, n, y) => {
  const [u0, v0] = F.local(...a),
    [u1, v1] = F.local(...b),
    r = atan2(u1 - u0, v1 - v0) * DEG;
  F.detail(() => {
    for (let i = 0; i < n; i++) {
      const f = (i + 0.5) / n,
        c = ['#1f3f6d', '#7a2020', '#2b2b2b', '#3c6b3a', '#8a8a86'][(i * 7) % 5];
      F.on(u0 + (u1 - u0) * f, v0 + (v1 - v0) * f, y, r + 90 + (((i * 37) % 13) - 6));
      for (const v of [-0.52, 0.52])
        for (const d of [1, -1]) {
          disc(F, 0, v, 0.34, 90 * d, 0.29, '#77777a', 0.012, 12);
          for (let k = 0; k < 8; k++) {
            const a = (k / 8) * 2 * PI,
              b = ((k + 1) / 8) * 2 * PI,
              P = (t, r) => [0.018 * d, 0.34 + sin(t) * r, v + cos(t) * r];
            F.quad([P(a, 0.28), P(b, 0.28), P(b, 0.345), P(a, 0.345)], [d, 0, 0], '#1b1b1b', 0, [
              [0, 9],
              [0.2, 9],
              [0.2, 9.05],
              [0, 9.05],
            ]);
          }
        }
      for (const d of [1, -1])
        for (const [p, q] of [
          [
            [0.72, -0.3],
            [0.76, 0.38],
          ],
          [
            [0.33, -0.05],
            [0.76, 0.38],
          ],
          [
            [0.33, 0.52],
            [0.98, 0.4],
          ],
          [
            [0.33, -0.05],
            [0.86, -0.3],
          ],
        ])
          strip(F, [0.03 * d, ...p], [0.03 * d, ...q], 0.05, [d, 0, 0], c);
      F.box(0, -0.3, 0.84, 0.13, 0.07, 0.24, '#222', { no: 'd' });
      F.box(0, 0.4, 0.98, 0.5, 0.03, 0.04, '#333', { k: 5, no: 'd' });
      F.off();
    }
  });
};
// a bent dark roof on posts for cycles, middle (u,v), long side along dir
const shed = (F, u, v, y, dir, w, L) => {
  F.on(u, v, y, dir);
  vault(F, 0, w, -L / 2, L / 2, 2.35, 0.75, '#2b3338', { n: 6, t: 0.07, under: '#3a444a' });
  const n = max(2, round(L / 3.2));
  for (let i = 0; i <= n; i++)
    for (const e of [-1, 1])
      F.box(e * (w / 2 - 0.12), -L / 2 + 0.1 + ((L - 0.2) * i) / n, -0.3, 0.08, 2.7, 0.08, '#4a5358', { k: 5, solid: true, no: 'ud' });
  F.off();
};
// a small reception house: middle p, front along dir, w x d, floor y0; its door is shut
const box_ = (F, p, dir, w, d, y0, h = 2.95) => {
  F.on(...p, y0, dir);
  F.box(0, 0, -1, w, h + 1, d, '#eadbc3', { solid: true, block: true, no: 'd' });
  for (const y of [0.35, 1.05, 1.75])
    for (const [u, v, W, D] of [
      [0, d / 2, w, 0.05],
      [0, -d / 2, w, 0.05],
      [w / 2, 0, 0.05, d],
      [-w / 2, 0, 0.05, d],
    ])
      F.box(u, v, y, W + 0.05, 0.3, D + 0.05, '#a9c4d4', { no: 'ud' });
  for (const [u, v, W, D] of [
    [0, d / 2, w - 0.5, 0.05],
    [0, -d / 2, w - 0.5, 0.05],
    [w / 2, 0, 0.05, d - 0.5],
    [-w / 2, 0, 0.05, d - 0.5],
  ])
    F.box(u, v, h - 0.55, W + 0.03, 0.45, D + 0.03, '#39444a', { k: 5, no: 'ud' });
  F.box(0, 0, h, w + 1.3, 0.24, d + 1.3, '#d9d6cb', { k: 3, ct: '#c9c7bd', block: true });
  F.box(0, d / 2 + 0.03, 0, 1.7, 2.2, 0.1, '#23292d', { k: 5 });
  F.slab(-1.3, d / 2, 1.3, d / 2 + 1.2, 0.1, { t: 0.7, k: 'mosaic', c: '#c9c4b6' });
  F.off();
};
// a covered walk between two map points: slab or shallow steps, blue posts, bent blue roof
function walk(F, a, b, ya, yb, w = 2.6) {
  const [u0, v0] = F.local(...a),
    [u1, v1] = F.local(...b),
    L = hypot(u1 - u0, v1 - v0),
    dir = face_(u1 - u0, v1 - v0);
  F.on(u0, v0, 0, dir);
  if (abs(yb - ya) < 0.1) F.slab(-w / 2, 0, w / 2, L, ya, { t: 0.5, k: 'paver', c: '#b9ab98' });
  else if (yb > ya) F.stair(0, 0, 0, w, L, ya, yb, { k: 'paver', c: '#b9ab98', foot: 0.6 });
  else F.stair(0, L, 180, w, L, yb, ya, { k: 'paver', c: '#b9ab98', foot: 0.6 });
  const n = max(1, round(L / 3.4)),
    y = (f) => ya + (yb - ya) * f + 2.55,
    W = w / 2 + 0.45;
  for (let i = 0; i <= n; i++)
    for (const e of [-1, 1])
      F.box(e * (w / 2 + 0.12), min(L - 0.1, max(0.1, (L * i) / n)), y(i / n) - 3.2, 0.09, 3.25, 0.09, '#3f78a8', {
        k: 5,
        solid: true,
        no: 'ud',
      });
  for (const [p, q, hp, hq] of [
    [-W, 0, 0, 0.38],
    [0, W, 0.38, 0],
  ])
    for (const e of [1, -1])
      F.quad(
        [
          [p, y(0) + hp - (e < 0 ? 0.05 : 0), 0],
          [q, y(0) + hq - (e < 0 ? 0.05 : 0), 0],
          [q, y(1) + hq - (e < 0 ? 0.05 : 0), L],
          [p, y(1) + hp - (e < 0 ? 0.05 : 0), L],
        ],
        [(hp - hq) * 0.6 * e, e, 0],
        e > 0 ? '#3f78a8' : '#c7d3da',
        17,
        [
          [0, 0],
          [0, 1.6],
          [L, 1.6],
          [L, 0],
        ],
      );
  for (const e of [-1, 1]) strip(F, [e * W, y(0), 0], [e * W, y(1), L], 0.16, [e, 0, 0], '#2f5f8c');
  F.off();
}
// green wire-mesh fence with spikes on a low stone base, along map points
function mesh(F, P, o = {}) {
  const h = o.h || 1.8,
    c = o.c || '#2f8a70',
    b = o.b ?? 0.35;
  for (let i = 0; i < P.length - 1; i++) {
    const [x0, z0] = P[i],
      [x1, z1] = P[i + 1],
      L = hypot(x1 - x0, z1 - z0),
      n = max(1, round(L / 3));
    for (let j = 0; j < n; j++) {
      const a = F.local(x0 + ((x1 - x0) * j) / n, z0 + ((z1 - z0) * j) / n),
        d = F.local(x0 + ((x1 - x0) * (j + 1)) / n, z0 + ((z1 - z0) * (j + 1)) / n),
        g0 = G(F, ...a),
        g1 = G(F, ...d),
        g = min(g0, g1),
        t = max(g0, g1) + b,
        l = L / n,
        r = atan2(d[0] - a[0], d[1] - a[1]) * DEG,
        m = [(a[0] + d[0]) / 2, (a[1] + d[1]) / 2];
      F.box(m[0], m[1], g - 0.4, 0.3, t - g + 0.4, l + 0.02, o.bc || '#8d857a', { k: o.bk || 'rock', rot: r, solid: true, no: 'd' });
      F.sheer(a, d, t, h - b, c, 'mesh', { solid: true });
      F.detail(() => {
        F.box(a[0], a[1], t - 0.1, 0.06, h - b + 0.2, 0.06, c, { k: 5, no: 'd' });
        F.box(m[0], m[1], t + h - b - 0.04, 0.045, 0.045, l, c, { k: 5, rot: r, no: 'sn' });
        if (o.spikes !== false) F.sheer(a, d, t + h - b, 0.13, c, 12);
      });
    }
  }
}
const bands = (F, R, ys, h, c, y0 = 0) => {
  for (let i = 0; i < R.length; i++) {
    const a = F.local(...R[i]),
      b = F.local(...R[(i + 1) % R.length]),
      L = hypot(b[0] - a[0], b[1] - a[1]);
    if (L < 0.6) continue;
    const m = R.reduce((s, q) => [s[0] + q[0] / R.length, s[1] + q[1] / R.length], [0, 0]);
    for (const y of ys)
      F.box((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, y + y0, 0.14, h, L + 0.14, c, { rot: atan2(b[0] - a[0], b[1] - a[1]) * DEG });
  }
};
// ---- the plaza and the mess below it
const CY = 41.45,
  CX = -827.6,
  CZ = -216.3;
const PLAZA = [
  -787, -257, -775, -257, -775.4, -245.5, -774.2, -239.5, -773.9, -230.6, -778.8, -229, -783.5, -219.3, -786, -211, -786.7, -208.6, -773.3,
  -192.8, -775.6, -189.4, -792.8, -203.5, -797.7, -202.3, -802, -201.4, -810, -203.4, -818.7, -205.7, -826, -204.6, -833, -203.4, -837,
  -199.4, -844, -197.7, -846.6, -195.6, -848.37, -190.81, -846.92, -189.53, -847.38, -188.21, -848.41, -186.61, -849.81, -185.32, -851.68,
  -184.38, -853.75, -184, -855.39, -184.13, -855.08, -185.75, -856.39, -186.18, -858, -187.3, -859.12, -188.91, -859.63, -190.81, -856.5,
  -200.6, -850, -208, -846, -216, -841, -229, -837.5, -232.4, -822.7, -231.6, -806.8, -234, -795.4, -238, -789.8, -244.3,
];
// the ground net under and around the plaza, [z, first x, heights every 10 m]: out of the way of the mess hall, a little below the paving, the field of Hostel 13 a storey lower
const NET = [
    [-290, -790, [43.0, 43.1, 43.3, 43.7, 44.2]],
    [-280, -790, [42.3, 42.4, 42.6, 43.2, 43.9]],
    [-270, -800, [42.0, 41.8, 41.7, 41.8, 42.6, 43.5, 44.3]],
    [-260, -800, [41.7, 41.4, 41.2, 41.3, 42.5, 43.5]],
    [-250, -800, [41.55, 41.3, 41.2, 41.6, 42.8]],
    [-240, -830, [41.45, 41.45, 41.45, 41.45, 41.2, 41.25, 41.5]],
    [-230, -850, [41.3, 41.35, 41.35, 41.35, 41.35, 41.35, 41.2, 41.2, 41.5]],
    [-220, -850, [41.2, 41.3, 30, 30, 30, 30, 41.2, 41.4, 42.6]],
    [-210, -850, [41.0, 41.1, 30, 30, 30, 30, 41.2, 41.4, 42.6]],
    [-200, -850, [41.0, 40.7, 37, 36.6, 36.6, 36.4, 41.2, 41.2, 41.65]],
    [-190, -860, [39.5, 39.3, 39.3, 37.6, 37.3, 37.3, 37.3, 39.4, 41.2, 41.6]],
    [-180, -850, [39.3, 39.2, 37.4, 37.3, 37.3, 37.3, 38.6, 41.0, 41.8]],
    [-170, -840, [38.8, 37.3, 37.3, 37.3, 37.3, 38.6]],
    [-160, -830, [37.3, 37.3, 37.3, 37.3, 38.6]],
    [-150, -830, [37.3, 37.3, 37.3, 37.5, 38.6]],
    [-140, -830, [37.6, 37.3, 37.3, 37.6, 38.8]],
    [-130, -800, [37.8, 39.0]],
    [-120, -800, [38.0, 39.2]],
    [-110, -800, [38.8, 39.6]],
  ],
  N10 = [
    [410, 270, [51.6, 51.8, 52.2, 52.8, 53.3, 53.9]],
    ...[420, 430, 440, 450, 460, 470, 480, 490, 500, 510, 520, 530, 540].map((z) => [z, 260, [50.95, 51, 51, 51, 51, 51, 51]]),
  ],
  PIT = [...NET, ...N10].flatMap(([z, x, h]) =>
    h.map((y, i) => ({ ring: [x + 10 * i - 1, z - 1, x + 10 * i + 1, z - 1, x + 10 * i + 1, z + 1, x + 10 * i - 1, z + 1], y, tight: 1 })),
  );
const arc = (r, a0, a1, n) => {
  const o = [];
  for (let i = 0; i <= n; i++) {
    const a = (a0 + ((a1 - a0) * i) / n) / DEG;
    o.push([cos(a) * r, sin(a) * r]);
  }
  return o;
};
const MF = -4.2; // floor of the mess below the plaza
// outline of the hall: inside the edge of the plaza, the south wall runs along it
const HALL = [
  [-7.4, -3.5],
  [-3, -9],
  [29.5, -9],
  [29.5, 9.5],
  [25.6, 14.4],
  [17.6, 12.5],
  [8.9, 10.2],
  [1.6, 11.3],
  [-2, 9.5],
  [-7.4, 4],
];
function mess(F) {
  const cr = '#ece4cf',
    V0 = -9;
  // gallery round an open well, inside the cone
  F.deck(circle(7.03, 36), 0.2, {
    t: 0.45,
    k: 'mosaic',
    c: '#b9a48f',
    under: '#efece2',
    edge: '#cfc6b2',
    holes: [circle(4.2, 24), [...arc(4.98, 37, 90, 8), ...arc(6.95, 90, 37, 8)]],
  });
  F.rail(arc(4.3, 0, 360, 24), 0.2, { style: 'pipe', c: '#6a4a35' });
  F.rail(arc(4.9, 37, 90, 6), 0.2, { style: 'pipe', c: '#6a4a35' });
  F.rail([arc(4.9, 90, 90, 1)[0], arc(6.95, 90, 90, 1)[0]], 0.2, { style: 'pipe', c: '#6a4a35' });
  // the curved concrete stair along the wall
  const N = 8,
    al = 77 / N,
    dy = (0.2 - MF) / N,
    g = dy * 0.08;
  for (let i = 0; i < N; i++) {
    const m = (37 + (i + 0.5) * al) / DEG,
      s = sin(m),
      c = cos(m),
      L = 1.16;
    F.stair(c * 5.95 - (s * L) / 2, s * 5.95 + (c * L) / 2, atan2(s, -c) * DEG, 1.8, L, 0.2 - dy * (i + 1) - g, 0.2 - dy * i + g * 0.4, {
      k: 'concrete',
      c: '#b3aea2',
      solid: false,
      rail: 'L',
      rc: '#6a4a35',
    });
  }
  const W = arc(7.0, 24, 122, 9);
  for (let i = 0; i < 9; i++) F.wall(...W[i], ...W[i + 1], { y: MF, h: 3.95, t: 0.16, c: cr });
  for (let i = 0; i < 8; i++) {
    const a = ((i + 0.5) / 8) * 2 * PI,
      r = 4.58;
    F.col(cos(a) * r, sin(a) * r, MF, 4.0, { w: 0.36, c: '#f0eee6', rot: -a * DEG });
  }
  // the hall: orange tiles with cream strips, blue-grey, light blue and maroon fields
  F.deck(HALL, MF, { t: 0.3, k: 'tile', c: '#cf9466', under: '#8a8478' });
  const fl = (r, c, y = 0.012) => F.deck(r, MF + y, { t: 0, k: 'tile', c, walk: false, no: 'd' }),
    rect = (a, b, c, d) => [
      [a, b],
      [c, b],
      [c, d],
      [a, d],
    ];
  fl(circle(4.25, 16), '#8f9aa3', 0.02);
  fl(circle(4.75, 16), '#e6d8b8', 0.01);
  fl(rect(9, -6.4, 15, -2.4), '#9fbdd0');
  fl(rect(17, -6.4, 23, -2.4), '#8c4a44');
  fl(rect(25, -6.4, 28.6, -2.4), '#9fbdd0');
  fl(rect(9, 3, 15, 8.6), '#8f9aa3');
  fl(rect(17, 3, 23, 8.6), '#9fbdd0');
  fl(rect(25, 3, 28.6, 8.6), '#8c4a44');
  for (const v of [-0.4, 1.2]) fl(rect(8, v, 29.2, v + 0.3), '#e6d8b8', 0.01);
  const w = { y: MF - 0.1, h: 4.0, t: 0.2, c: cr };
  for (const i of [0, 1, 2, 3, 7, 8, 9]) F.wall(...HALL[i], ...HALL[(i + 1) % 10], w);
  for (const i of [4, 5, 6])
    F.windows(...HALL[i], ...HALL[i + 1], { ...w, c1: cr, c2: '#eceae2', bay: 2.9, sill: 1.1, head: 2.9, frame: '#f0efe9' });
  // columns in yellow and orange-red, tube lights, fans
  for (let i = 0; i < 3; i++)
    for (const v of [-2.0, 4.8]) {
      const u = 10.4 + i * 6.6;
      F.col(u, v, MF, 3.82, { w: 0.5, round: true, c: (i + (v > 0 ? 1 : 0)) % 2 ? '#d8552f' : '#e9b832' });
    }
  for (let i = 0; i < 5; i++)
    for (const v of [-4.6, 1.4, 7.2]) {
      F.tube(9 + i * 4.7, v, -0.42, 'E', { r: 7.5, p: 0.9 });
      if (v > 0) F.fan(11.4 + i * 4.1, v + 0.4, -0.4);
    }
  for (const a of [60, 180, 300]) F.tube(cos(a / DEG) * 5.9, sin(a / DEG) * 5.9, -0.3, a, { r: 7 });
  F.tube(-3, -6.6, -0.42, 'E');
  // steel counters with glass guards and red edges, vessels and trays; behind them a closed wall
  F.detail(() => {
    for (let i = 0; i < 5; i++) {
      const u = 10.4 + i * 4.0;
      F.box(u, -7.1, MF, 3.6, 0.86, 0.8, '#b4babb', { k: 5, solid: true });
      F.box(u, -6.78, MF + 1.28, 3.6, 0.08, 0.05, '#c63a2c', { k: 5 });
      for (const e of [-1.7, 1.7]) F.box(u + e, -6.78, MF + 0.86, 0.04, 0.46, 0.04, '#8b9192', { k: 5 });
      F.pane(u - 1.7, -6.78, u + 1.7, -6.78, MF + 0.9, 0.4, { thru: true });
      for (let j = 0; j < 4; j++)
        F.box(u - 1.3 + j * 0.86, -7.15, MF + 0.86, 0.62, 0.14 + 0.1 * (j % 2), 0.46, j % 2 ? '#cfd4d4' : '#a9b0b1', { k: 5 });
    }
    for (const [u, v] of [
      [28.9, -5.6],
      [28.9, -4.7],
    ])
      F.box(u, v, MF, 0.6, 1.25, 0.6, '#c3c9ca', { k: 5, solid: true });
    F.table(6.6, -6.2, MF, 1.5, 0.6, { c: '#b9bfc0', k: 5 });
    F.box(6.6, -6.2, MF + 0.75, 0.5, 0.12, 0.35, '#2f5f8c');
    F.box(9.6, -8.86, MF + 1.1, 1.7, 1.1, 0.05, '#f2f3ef', { k: 18 });
    F.box(-0.9, -8.86, MF + 1.0, 2.6, 1.2, 0.05, '#7c2a33', { k: 'cloth' });
  });
  // long steel tables; blue chairs on one half, green ones on the other
  for (let i = 0; i < 6; i++)
    for (const v of [0.3, 3.3, 6.4]) {
      const u = 10.6 + i * 3.3;
      F.table(u, v, MF, 2.1, 0.72, { c: '#c3c9ca', k: 5, cl: '#7d8384' });
      for (const e of [-1, 1])
        for (const p of [-0.55, 0.55]) stool(F, u + p, v + e * 0.66, MF, e > 0 ? 180 : 0, i < 3 ? '#2f62b5' : '#3f9a57');
    }
  F.box(29.36, -2.4, MF, 0.08, 2.1, 1.2, '#6b4a35', { k: 4 });
  // one bay of green chairs stands inside a dark pipe rail
  for (const R of [
    [
      [18.4, 4.4],
      [18.4, 1.9],
      [28.7, 1.9],
      [28.7, 7.9],
      [18.4, 7.9],
      [18.4, 5.7],
    ],
  ])
    F.rail(R, MF, { style: 'pipe', c: '#3a3f42', h: 1.0 });
  F.unsure('Rail round one bay as filmed; which bay, and if its floor is a step lower, unknown', 18.4, 5, MF + 1.3);
  // the lower yard along the south side, windows and air conditioners
  F.deck(
    [
      [-6, 12.6],
      [-2, 9.7],
      [1.6, 11.4],
      [8.9, 10.3],
      [17.6, 12.6],
      [25.6, 14.5],
      [29.4, 9.8],
      [31.5, 12],
      [29.5, 17.6],
      [-6, 17.6],
    ],
    MF - 0.05,
    { t: 1.6, k: 'concrete', c: '#a9a397' },
  );
  F.detail(() => {
    for (const [u, v] of [
      [4.6, 11.15],
      [13.8, 11.9],
      [22.2, 13.95],
    ])
      F.box(u, v, MF + 3.05, 0.85, 0.6, 0.34, '#e4e6e2', { k: 5, rot: v > 11.5 ? -14 : 8 });
  });
  F.unsure('Mess hall: pictures show it, its outline, size and the places of the counters are a guess', 14, 2, MF + 1.6);
  F.unsure('Kitchen and stores behind this wall: not seen', 14, -8.6, MF + 1.6);
  F.unsure('Door to the yard and to the hostels from down here: not seen', 28.6, -2.4, MF + 1.6);
}
// a light plastic chair: seat, back, two side frames
function stool(F, u, v, y, dir, c) {
  const a = dir / DEG,
    s = sin(a),
    e = cos(a);
  F.detail(() => {
    F.box(u, v, y + 0.4, 0.42, 0.05, 0.42, c, { rot: dir, cb: c });
    F.box(u - s * 0.2, v - e * 0.2, y + 0.45, 0.42, 0.4, 0.04, c, { rot: dir, no: 'd' });
    for (const p of [-1, 1])
      for (const q of [-1, 1])
        F.box(u + e * p * 0.18 + s * q * 0.17, v - s * p * 0.18 + e * q * 0.17, y, 0.035, 0.4, 0.035, c, { rot: dir, no: 'ud' });
  });
}
// a wall lining on the outside of a block's long side, inside a sky hall
const lining = (F, k, d0, d1, s, c, hole) => {
  const a = T[k].w / 2 + 0.1,
    p = F.local(...at(k, d0, s * a)),
    q = F.local(...at(k, d1, s * a));
  F.wall(...p, ...q, {
    y: U0 + 0.1,
    h: U1 - U0 - 0.2,
    t: 0.12,
    c,
    holes: hole != null ? [{ at: hole - d0, w: 1.5, y0: FL - U0 - 0.1, h: 2.3 }] : [],
  });
};
// cream wall with pale blue stripes
const striped = (F, a, b, y, h, c = '#eadbc3') => {
  const [u0, v0] = F.local(...a),
    [u1, v1] = F.local(...b),
    L = hypot(u1 - u0, v1 - v0),
    n = [-(v1 - v0) / L, 0, (u1 - u0) / L];
  F.wall(u0, v0, u1, v1, { y: y - 0.6, h: h + 0.6, t: 0.24, c });
  for (let i = 0; i < 4; i++)
    for (const s of [1, -1])
      strip(
        F,
        [u0 + n[0] * 0.13 * s, y + 0.35 + (i * h) / 4, v0 + n[2] * 0.13 * s],
        [u1 + n[0] * 0.13 * s, y + 0.35 + (i * h) / 4, v1 + n[2] * 0.13 * s],
        0.24,
        n.map((q) => q * s),
        '#a9c4d4',
        0,
      );
};
// a pair of bar gates standing open or shut between two map points
const leaves = (F, a, b, c, h, shut, k = 'bars', yy) => {
  const [u0, v0] = F.local(...a),
    [u1, v1] = F.local(...b),
    L = hypot(u1 - u0, v1 - v0),
    du = (u1 - u0) / L,
    dv = (v1 - v0) / L,
    y = yy ?? min(G(F, u0, v0), G(F, u1, v1)) + 0.1;
  for (const [p, q, s] of [
    [u0, v0, 1],
    [u1, v1, -1],
  ]) {
    const e = shut ? [p + du * s * (L / 2 - 0.03), q + dv * s * (L / 2 - 0.03)] : [p + dv * L * 0.48, q - du * L * 0.48];
    F.sheer([p, q], e, y, h, c, k, { solid: true });
    const m = [(p + e[0]) / 2, (q + e[1]) / 2],
      r = atan2(e[0] - p, e[1] - q) * DEG,
      l = hypot(e[0] - p, e[1] - q);
    for (const t of [0, h * 0.5, h - 0.06]) F.box(m[0], m[1], y + t, 0.05, 0.06, l, c, { k: 5, rot: r });
    F.box(p, q, y - 0.4, 0.14, h + 0.6, 0.14, c, { k: 5, solid: true });
  }
};
const N13 = [
    ['13a', 9.2, 21.9, -1],
    ['13b', 3.3, 15.2, 1],
    ['13b', 5.9, 18.4, -1],
    ['13c', 5.3, 18.8, 1],
  ],
  N12 = [
    ['12a', 1.9, 16.4, 1],
    ['12b', 0.5, 13.9, -1],
    ['12b', 0.3, 13.1, 1],
    ['12c', 2, 14.4, -1],
  ],
  gap = (q) => [q[3], q[1], q[2]];
// what stands on the ground at Hostel 13: gatehouse on the plaza, garden steps and ramp, the paved yard behind its curved wall, courts, field
const YARD = [
  -855.5, -184.5, -849, -184.8, -846.6, -187.6, -841.4, -183.9, -837.2, -177.2, -830, -168, -826, -160, -825.8, -150, -825.8, -140.5,
  -815.5, -139.8, -808.6, -136.3, -804.4, -131.5, -803.7, -124.6, -805, -116, -808.6, -108, -816.9, -108.4, -809.4, -126.8, -820.6, -131.6,
  -825.6, -119.6, -844.1, -132.7, -836.5, -143.3, -846.5, -150.5, -851.3, -175.9, -862.7, -182.9, -860, -186.3,
];
function ground13(F) {
  const m = (x, z) => F.local(x, z),
    g = (x, z) => G(F, ...m(x, z)),
    C0 = [-854, -191.3],
    pa = (r, d) => [C0[0] + cos(d / DEG) * r, C0[1] + sin(d / DEG) * r],
    P = 2.2,
    Y = 0.2;
  // gatehouse: one curved wall with a framed opening on the left, a drum in front of it on the right, a round roof on columns
  {
    for (const L of [
      [5, 18, 32, 46, 60],
      [100, 115, 130, 145, 160, 175],
    ])
      for (let i = 0; i < L.length - 1; i++) striped(F, pa(5.4, L[i]), pa(5.4, L[i + 1]), P, 4.0);
    const a = m(...pa(5.4, 60)),
      b = m(...pa(5.4, 100));
    F.wall(...a, ...b, { y: P + 2.75, h: 1.25, t: 0.26, c: '#eadbc3' });
    for (const q of [a, b]) F.box(...q, P - 0.5, 0.36, 4.5, 0.36, '#efe9dc', { solid: true, rot: -10 });
    F.wall(...a, ...b, { y: P + 2.6, h: 0.2, t: 0.36, c: '#efe9dc' });
    leaves(F, pa(5.25, 98), pa(5.25, 62), '#7a3a2c', 2.2, false, 'bars', P + 0.05);
    F.detail(() => {
      for (const d of [49, 108]) {
        const q = m(...pa(5.22, d));
        F.box(...q, P + 1.15, 1.35, 1.05, 0.05, '#1f2427', { k: 'board', rot: -90 - d + 180 });
      }
    });
    const [u, v] = m(...pa(3.5, 143));
    for (let i = 0; i < 5; i++) F.col(u, v, P + i * 0.64, 0.64, { w: 4.6, round: true, c: i % 2 ? '#eadbc3' : '#a9c4d4' });
    F.deck(
      circle(2.5, 16).map(([p, q]) => [p + u, q + v]),
      P + 3.36,
      { t: 0.18, k: 'concrete', c: '#e9e2d2', edge: '#efe9dc', walk: false },
    );
    const d = face_(0.62, -0.78),
      s = sin(d / DEG),
      e = cos(d / DEG);
    F.box(u + s * 2.05, v + e * 2.05, P + 1.0, 1.3, 1.25, 0.5, '#2b3338', { k: 5, rot: d });
    for (const q of [0, 1.25]) F.box(u + s * 2.1, v + e * 2.1, P + 0.95 + q, 1.5, 0.08, 0.56, '#efe9dc', { rot: d });
    F.sign('H13', u + s * 2.33, v + e * 2.33, P + 2.4, 1.15, 0.55, d, { board: false, bg: '#cbbda6', fg: '#1d2022' });
    // roof: brown corrugated edge, dark brown underside with beams, pale blue columns
    const [p, q] = m(...C0);
    F.deck(
      circle(5.15, 24).map(([a, b]) => [a + p, b + q]),
      P + 4.45,
      { t: 0.34, k: 'sheet', c: '#8d7c6b', edge: '#7a5740', under: '#5e4c40', walk: false },
    );
    F.detail(() => {
      for (const o of [-3, -1, 1, 3])
        F.box(p + o, q, P + 3.95, 0.14, 0.17, 2 * hypot(5, 0) * cos(Math.asin(abs(o) / 5.15)), '#4a3a30', { k: 'wood', no: 'u' });
    });
    for (const a of [-20, -88, -124, -160]) {
      const c = m(...pa(4.75, a));
      F.col(...c, P - 0.3, 4.45, { w: 0.24, round: true, c: '#a9c4d4', k: 5 });
    }
    F.tube(p + 1, q - 1, P + 3.9, 'E');
    F.glow(p, q, P + 3.4, 7, 0.6);
    F.person(...m(-851.2, -189.4), P, 30, 'guard', {
      say: [
        'Namaskar. Register mein naam likh dijiye. || Hello. Please write your name in the register.',
        'Aho, helmet andar tak pehen ke aa gaye? || Hey, you walked all the way in with your helmet on?',
        'Raat ko kutte bhi mujhe salaam karte hain. || At night even the dogs salute me.',
      ],
    });
    skirt(
      F,
      [
        pa(5.65, 5),
        pa(7.3, 14),
        pa(7.3, 25),
        pa(7.3, 40),
        pa(7.3, 55),
        pa(7.3, 71.5),
        pa(7.3, 88),
        pa(7.3, 101),
        pa(5.65, 101),
        pa(5.65, 115),
        pa(5.65, 135),
        pa(5.65, 155),
        pa(5.65, 175),
      ],
      P - 0.04,
      '#e6e0d2',
    );
    kerb(F, [pa(5.45, 4), pa(7.2, 14)], P);
    kerb(F, [pa(7.2, 42), pa(7.15, 58)], P);
    kerb(F, [pa(7.15, 96), pa(7.2, 101), pa(5.5, 101)], P);
    bikes(F, [-846.8, -197], [-849.6, -194.6], 5, P);
    F.unsure('Fence between this gatehouse and block A in the west: not seen', ...m(-861, -186.5), 1.6);
  }
  // garden steps: two lanes with a row of pots between them, white stepped side walls, on the east a rail and the ramp behind it
  {
    const L = 4.5,
      n = 13,
      r = 2 / n;
    F.on(...m(...pa(6.95, 77)), 0, face_(cos(77 / DEG), sin(77 / DEG)));
    F.stair(0, L, 180, 3.8, L, Y, P, { k: 'paver', c: '#c9bfae', foot: 0.6, rise: 0.155 });
    const top = (v) => Y + (Math.floor((L - v) / (L / n)) + 1) * r;
    for (let i = 0; i < 5; i++) {
      const y = top(i * 0.9 + 0.02) + 0.3;
      for (const e of [-1, 1]) F.box(e * 2.02, 0.45 + i * 0.9, -0.3, 0.26, y + 0.3, 0.91, '#efede6', { solid: true, no: 'd' });
      F.rail(
        [
          [2.02, i * 0.9],
          [2.02, (i + 1) * 0.9],
        ],
        y,
        { style: 'pipe', c: '#a8402f', h: 0.7, pipes: [0.5] },
      );
      F.plant(0, 0.55 + i * 0.86, top(0.55 + i * 0.86), { h: 0.6 + 0.15 * (i % 3), r: 0.28 });
    }
    F.off();
    const A = pa(7.0, 28),
      B = [-842.2, -183],
      C = [-838.2, -176.6];
    ramp(F, A, B, P, 1.2, 2);
    ramp(F, B, C, 1.2, Y, 2);
    F.deck(
      circle(1.2, 8).map(([a, b]) => {
        const q = m(...B);
        return [q[0] + a, q[1] + b];
      }),
      1.2,
      { t: 1.5, k: 'paver', c: '#c9bfae', edge: '#e6e0d2' },
    );
    F.unsure('Steps and ramp as in a video; which of them starts right at the gate is not certain', ...m(-849.5, -183.2), 1.9);
  }
  // the yard: beige slabs from the three heads out to a curved wall with a red rail, stone below it down to the field
  F.deck(
    pairs(YARD).map((p) => m(...p)),
    Y,
    { t: 0.5, k: 'paver', c: '#cfc1a6', edge: '#b5a88f', no: 'd' },
  );
  {
    const W = pairs(YARD).slice(3, 16),
      W0 = [W[0][0] + 0.25, W[0][1] + 0.2];
    for (let i = 1; i < W.length; i++) W[i - 1] = i === 1 ? W0 : W[i - 1];
    skirt(F, W, Y - 0.03, '#9a9184', 'rock', 0.4);
    const L = W.slice(1).map((p) => m(...p)),
      N = [];
    for (let i = 0; i < L.length - 1; i++) {
      const n = max(1, round(hypot(L[i + 1][0] - L[i][0], L[i + 1][1] - L[i][1]) / 3.4));
      for (let j = 0; j < n; j++) N.push([L[i][0] + ((L[i + 1][0] - L[i][0]) * j) / n, L[i][1] + ((L[i + 1][1] - L[i][1]) * j) / n]);
    }
    N.push(L[L.length - 1]);
    for (let i = 0; i < N.length - 1; i++) F.wall(...N[i], ...N[i + 1], { y: Y - 0.05, h: 0.8, t: 0.24, c: '#e9e6dc', k: 3 });
    F.rail(N, Y + 0.75, { style: 'pipe', c: '#a8402f', h: 0.42, pipes: [], post: 1.7 });
  }
  // round planter with a tree, benches, pots, cycles
  {
    const [u, v] = m(-839.5, -157);
    F.col(u, v, Y, 0.7, { w: 3, round: true, c: '#dcd5c5' });
    F.deck(
      circle(1.3, 12).map(([a, b]) => [a + u, b + v]),
      Y + 0.71,
      { t: 0, k: 0, c: '#6b5440', walk: false, no: 'd' },
    );
    F.box(u, v, Y + 0.6, 0.2, 2.3, 0.2, '#6b5238', { k: 'wood' });
    F.plant(u, v, Y + 1.7, { h: 3, r: 1.7, pot: false });
    F.plant(u + 0.2, v - 0.1, Y + 0.6, { h: 0.8, r: 0.9, pot: false, c: '#5d7f3a' });
    F.bench(...m(-843.6, -163.5), Y, 1.8, 100, { c: '#e6dfcc' });
    for (const [x, z] of [
      [-852.6, -177.6],
      [-847.6, -151.4],
      [-835.6, -144.6],
      [-822, -132.8],
    ])
      F.plant(...m(x, z), Y, { h: 0.8, r: 0.35 });
  }
  bikes(F, [-852.4, -165.5], [-848, -153.6], 14, Y);
  // covered walks past the heads of A and B, blue posts and a bent blue roof
  walk(F, [-848.4, -174], [-845, -159.4], Y + 0.03, Y + 0.03, 2.4);
  walk(F, [-844.8, -158.6], [-837.4, -148.4], Y + 0.03, Y + 0.03, 2.4);
  F.unsure('Covered walk: seen by the court and heads; its course and the part to block C are not', ...m(-845.5, -160), 1.8);
  const pl = (u0, v0, u1, v1, c, k = 0, h = Y + 0.015) =>
      F.quad(
        [
          [u0, h, v0],
          [u1, h, v0],
          [u1, h, v1],
          [u0, h, v1],
        ],
        [0, 1, 0],
        c,
        k,
        [
          [u0, v0],
          [u1, v0],
          [u1, v1],
          [u0, v1],
        ],
      ),
    ln = (a, b, w = 0.07, h = Y + 0.035) => strip(F, [a[0], h, a[1]], [b[0], h, b[1]], w, [0, 1, 0], '#f0f0ea', 0);
  // half basketball court between the heads of B and C, its ring by the yard wall
  F.on(...m(-834.1, -129.9), 0, face_(-0.593, 0.805));
  pl(-7, -12, 7, -1, '#4a4d50');
  pl(-2.45, -12, 2.45, -6.2, '#2f5f9c', 0, Y + 0.025);
  F.detail(() => {
    for (const [a, b] of [
      [
        [-7, -12],
        [7, -12],
      ],
      [
        [-7, -1],
        [7, -1],
      ],
      [
        [-7, -12],
        [-7, -1],
      ],
      [
        [7, -12],
        [7, -1],
      ],
      [
        [-2.45, -6.2],
        [2.45, -6.2],
      ],
      [
        [-2.45, -12],
        [-2.45, -6.2],
      ],
      [
        [2.45, -12],
        [2.45, -6.2],
      ],
    ])
      ln(a, b);
    const Q = arc(6.6, 0, 180, 14).map(([a, b]) => [a, b - 10.6]);
    for (let i = 0; i < 14; i++) ln(Q[i], Q[i + 1]);
  });
  F.box(0, -12.7, -0.1, 0.2, 3.2, 0.2, '#2f5f9c', { k: 5, solid: true });
  F.box(0, -12.2, 3.0, 0.14, 0.14, 1.1, '#2f5f9c', { k: 5 });
  F.box(0, -11.65, 2.85, 1.8, 1.05, 0.05, '#e9ecec');
  F.detail(() => {
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * 2 * PI,
        b = ((i + 1) / 8) * 2 * PI;
      strip(F, [cos(a) * 0.23, 3.05, -11.35 + sin(a) * 0.23], [cos(b) * 0.23, 3.05, -11.35 + sin(b) * 0.23], 0.03, [0, 1, 0], '#d8552f');
    }
  });
  F.person(1.2, -8.4, Y, 160, 'b', {
    say: [
      'Bhai, ek aur player chahiye. Shoes optional. || Bro, we need one more player. Shoes optional.',
      "GC mein hostel ki izzat ka sawaal hai. Carrom hi sahi. || The hostel's honour is at stake in the GC. Even if it is only carrom.",
    ],
  });
  F.unsure('Courts: read from angles in videos, about 5 m either way', 0, -6, 1.7);
  F.off();
  // blue badminton court beside the curved wall
  F.on(...m(-831.9, -162), 0, face_(0.447, 0.894));
  pl(-3.5, -6.1, 3.5, 6.1, '#2f6fae');
  F.detail(() => {
    for (const [a, b] of [
      [
        [-3.05, -5.5],
        [3.05, -5.5],
      ],
      [
        [-3.05, 5.5],
        [3.05, 5.5],
      ],
      [
        [-3.05, -5.5],
        [-3.05, 5.5],
      ],
      [
        [3.05, -5.5],
        [3.05, 5.5],
      ],
      [
        [0, -5.5],
        [0, -2],
      ],
      [
        [0, 2],
        [0, 5.5],
      ],
      [
        [-3.05, -2],
        [3.05, -2],
      ],
      [
        [-3.05, 2],
        [3.05, 2],
      ],
    ])
      ln(a, b, 0.05);
  });
  for (const e of [-1, 1]) F.box(e * 3.2, 0, Y - 0.05, 0.06, 1.6, 0.06, '#5a5f60', { k: 5, solid: true });
  F.sheer([-3.2, 0], [3.2, 0], Y + 0.78, 0.76, '#dcdcd2', 'mesh', { solid: true });
  F.bench(-4.6, 0.6, Y, 2.4, 90, { c: '#e6dfcc' });
  F.off();
  // lawn with a volleyball net between blocks A and B
  {
    const a = m(-877.5, -133.5),
      b = m(-869, -128.6);
    for (const p of [a, b]) F.box(...p, -0.4, 0.08, 2.95, 0.08, '#5a5f60', { k: 5, solid: true });
    F.sheer(a, b, 1.55, 0.95, '#dcdcd2', 'mesh');
  }
  // the field, a storey below the plaza: a closed shed and a round garden with beds like a fan
  {
    const y = g(-808.8, -187),
      r = face_(-0.2, 1);
    F.box(...m(-808.8, -187), y - 0.5, 10, 3.3, 6.5, '#d3cdbf', { rot: r, solid: true, block: true });
    F.box(...m(-808.8, -187), y + 2.8, 10.8, 0.22, 7.3, '#8f9290', { k: 17, rot: r });
    F.unsure('Shed: only its roof is seen', ...m(-808.8, -182.8), y + 1.6);
  }
  {
    const [u, v] = m(-804, -155),
      y = g(-804, -155),
      C = circle(5.3, 20);
    for (let i = 0; i < 20; i++) {
      const a = C[i],
        b = C[(i + 1) % 20];
      F.wall(u + a[0], v + a[1], u + b[0], v + b[1], { y: y - 0.3, h: 0.55, t: 0.18, c: '#dcd5c5', no: 'd' });
    }
    for (let i = 0; i < 7; i++) {
      const a = (130 + i * 16.7) / DEG;
      for (const [p, q] of [
        [6.4, 10.6],
        [10.7, 14.8],
      ]) {
        const U = u + (cos(a) * (p + q)) / 2,
          V = v + (sin(a) * (p + q)) / 2;
        F.hedge(u + cos(a) * p, v + sin(a) * p, u + cos(a) * q, v + sin(a) * q, G(F, U, V) - 0.25, {
          w: 0.9,
          h: 0.6,
          c: i % 2 ? '#4a7a34' : '#5d7f3a',
        });
      }
    }
    F.plant(u, v, y, { h: 2, r: 1, pot: false });
    F.unsure('Field about 2 m below the yard, judged from videos; building work and pits here in 2026', ...m(-815, -162), y + 1.6);
  }
}
// ==== the women's hostels: outside, compound wall and gate. Visitors stop at the gate, as in real life
const women = [
  {
    id: 'h10',
    name: 'Hostel 10',
    b: -1,
    x: 291,
    z: 480,
    yaw: 0,
    y: 51.1,
    size: 75,
    build(F) {
      const m = (x, z) => F.local(x, z),
        W = '#d2ccbd',
        GR = '#b9b5aa',
        R0 = 26.4;
      // towers that stand above the wings and the middle one at the north end, one wide window to a floor
      for (const [x, z, w, d] of [
        [273, 452, 9, 5],
        [273, 479, 9, 5],
        [271, 506, 9, 5],
        [312, 452, 9, 5],
        [311, 479, 9, 5],
        [310, 506, 9, 5],
      ])
        F.box(...m(x, z), R0 - 3, w, 6, d, W, { no: 'd' });
      F.box(...m(293.5, 428.6), R0 - 2, 11, 7, 11, W, { no: 'd' });
      {
        const [u, v] = m(293.5, 422.9);
        F.box(u, v, -2, 8.6, R0 + 7, 1.2, W, { no: 'd' });
        for (let i = 0; i < 8; i++) {
          const y = 4.6 + i * 3.1;
          F.quad(
            [
              [u - 3.2, y, v - 0.62],
              [u + 3.2, y, v - 0.62],
              [u + 3.2, y + 1.8, v - 0.62],
              [u - 3.2, y + 1.8, v - 0.62],
            ],
            [0, 0, -1],
            '#39474c',
            5,
            [
              [0, 0],
              [6.4, 0],
              [6.4, 1.8],
              [0, 1.8],
            ],
          );
        }
      }
      // red roof piece on the short south wing, solar heaters in the north
      {
        const [u, v] = m(297, 532.8);
        F.box(u, v, R0 - 0.5, 13.4, 1.9, 4.6, '#e4d9b8', { no: 'd' });
        for (const e of [-1, 1])
          F.quad(
            [
              [u - 7, R0 + 3.2, v],
              [u + 7, R0 + 3.2, v],
              [u + 7, R0 + 1.2, v + e * 3],
              [u - 7, R0 + 1.2, v + e * 3],
            ],
            [0, 0.83, e * 0.55],
            '#a2412f',
            17,
            [
              [0, 0],
              [0, 14],
              [3.6, 14],
              [3.6, 0],
            ],
          );
      }
      for (let i = 0; i < 9; i++) {
        const [u, v] = m(271.5, 430 + i * 1.7);
        F.quad(
          [
            [u - 3, R0 + 0.9, v + 0.6],
            [u + 3, R0 + 0.9, v + 0.6],
            [u + 3, R0 + 1.9, v - 0.5],
            [u - 3, R0 + 1.9, v - 0.5],
          ],
          [0, 0.74, 0.67],
          '#26343f',
          5,
          [
            [0, 0],
            [6, 0],
            [6, 1.5],
            [0, 1.5],
          ],
        );
      }
      // the court: low grey block with a deck on it in the north, lawn with coloured benches, a low roof in the south
      F.mass([m(279.8, 446), m(308.5, 446), m(307.6, 480), m(278, 480)], -0.6, 4.1, { style: 'plain', c: GR, parapet: 0, roof: '#a9a69c' });
      F.rail([m(278.4, 479.6), m(307.3, 479.6)], 4.1, { style: 'pipe', pipes: [0.14, 0.28, 0.42, 0.56, 0.7, 0.84], h: 1.2, c: '#b9bfc1' });
      F.detail(() => {
        for (let i = 0; i < 7; i++) {
          const [u, v] = m(281 + i * 4.1, 480.06);
          F.quad(
            [
              [u - 1.2, 0.1, v],
              [u + 1.2, 0.1, v],
              [u + 1.2, 2.6, v],
              [u - 1.2, 2.6, v],
            ],
            [0, 0, 1],
            i % 2 ? '#d9ccb0' : '#2b3a40',
            5,
            [
              [0, 0],
              [2.4, 0],
              [2.4, 2.5],
              [0, 2.5],
            ],
          );
        }
        for (let i = 0; i < 5; i++) {
          const [u, v] = m(287 + i * 3, 466);
          F.box(u, v, 4.1, 0.16, 2.7, 0.16, '#4b4f52', { k: 5 });
          F.box(u, v + 6, 4.1, 0.16, 2.7, 0.16, '#4b4f52', { k: 5 });
          F.box(u, v + 3, 6.8, 0.12, 0.2, 8, '#4b4f52', { k: 5 });
        }
      });
      F.deck([m(278.6, 480.6), m(307, 480.6), m(306.2, 505), m(277.2, 505)], 0.14, {
        t: 0.5,
        k: 'leaf',
        c: '#7f9a4a',
        walk: false,
        edge: '#6f7f45',
      });
      for (let i = 0; i < 6; i++) F.bench(...m(281 + i * 4.6, 503.4), 0.14, 1.8, 180, { c: i % 2 ? '#d8762f' : '#e2bc3a', k: 'paint' });
      // low grey building across the south end of the lawn; the mess was filmed, but not where it is
      F.mass([m(276.7, 505.6), m(306.3, 505.6), m(305.6, 529.6), m(275.6, 529.6)], -0.8, 3.3, {
        style: 'plain',
        c: GR,
        parapet: 0,
        roof: '#a9a69c',
      });
      F.detail(() => {
        const S = (x, w, y, h, c, k = 5) => {
          const [u, v] = m(x, 505.52);
          F.quad(
            [
              [u - w / 2, y, v],
              [u + w / 2, y, v],
              [u + w / 2, y + h, v],
              [u - w / 2, y + h, v],
            ],
            [0, 0, -1],
            c,
            k,
            [
              [0, 0],
              [w, 0],
              [w, h],
              [0, h],
            ],
          );
        };
        for (const x of [281.5, 285.5, 302]) S(x, 1.7, 1.0, 1.1, '#26343a');
        S(294, 3.2, 0.1, 2.4, '#e9e7df', 0);
        {
          const [u, v] = m(294, 505.45);
          F.box(u, v, 0.1, 2.7, 2.15, 0.08, '#2b3338', { k: 5 });
        }
      });
      F.unsure('Mess of Hostel 10: filmed, its place in the building is unknown, so nothing is open', ...m(294, 504.4), 1.7);
      // walk below a deck on the east side of the lawn, one stair up to it
      F.slab(...m(303.3, 480), ...m(306.9, 505.6), 4.1, { t: 0.45, k: 'stone', c: '#b4b0a6', edge: '#c4c1b7', under: '#c9c6bc' });
      for (let i = 0; i < 8; i++) F.col(...m(303.6, 481.4 + i * 3.3), -0.4, 4.1, { w: 0.38, c: '#c4c1b7' });
      F.slab(...m(303.3, 480), ...m(306.7, 505.6), 0.16, { t: 0.5, k: 'tile', c: '#b5b0a4' });
      F.rail([m(303.4, 482.6), m(303.4, 505.4)], 4.1, { style: 'pipe', pipes: [0.14, 0.28, 0.42, 0.56, 0.7, 0.84], h: 1.2, c: '#b9bfc1' });
      F.stair(...m(296.8, 480.9), 90, 1.5, 6.4, 0.14, 4.1, { solid: false, k: 'concrete', c: '#b9b5aa', rail: 'both', rc: '#b9bfc1' });
      // the southern third is another colour: peach walls with brown-grey fields, pink loggias, hoods, grey sheet roofs that stand out
      {
        const PE = '#e6c7a6',
          BR = '#b79c86',
          PI_ = '#d98a78',
          f = (p, q, out, o = {}) => {
            const a = m(...p),
              b = m(...q),
              L = hypot(b[0] - a[0], b[1] - a[1]),
              du = (b[0] - a[0]) / L,
              dv = (b[1] - a[1]) / L,
              X = (s, y, g) => [a[0] + du * s + out[0] * g, y, a[1] + dv * s + out[1] * g],
              R_ = (s0, s1, y0, y1, g, c, k = 0) =>
                F.quad([X(s0, y0, g), X(s1, y0, g), X(s1, y1, g), X(s0, y1, g)], [out[0], 0, out[1]], c, k, [
                  [s0, y0 + 1],
                  [s1, y0 + 1],
                  [s1, y1 + 1],
                  [s0, y1 + 1],
                ]),
              r = atan2(b[0] - a[0], b[1] - a[1]) * DEG,
              n = max(1, round(L / 3.3)),
              w = L / n;
            R_(0, L, -1.4, R0 + 0.1, 0.1, o.c || PE);
            if (o.blank) {
              for (let y = 4.4; y < R0 - 1; y += 3.1) R_(0, L, y, y + 0.06, 0.12, '#cdb89f');
              return;
            }
            for (let i = 0; i < n; i++) {
              const s = (i + 0.5) * w,
                lg = i % 3 === 1;
              if (i % 3 === 2) R_(s - w / 2, s + w / 2, -1.4, R0 + 0.1, 0.11, BR);
              for (let k = 0; k < 8; k++) {
                const y = 1.3 + k * 3.1;
                if (lg) {
                  R_(s - 1.2, s + 1.2, y - 0.9, y + 0.25, 0.14, PI_);
                  R_(s - 1.2, s + 1.2, y + 0.25, y + 1.7, 0.13, '#3a4246', 5);
                } else {
                  R_(s - 0.55, s + 0.55, y, y + 1.3, 0.13, '#2f3a40', 5);
                  const q = X(s, y + 1.42, 0.38);
                  F.box(q[0], q[2], q[1], 0.5, 0.09, 1.4, '#c3bcae', { rot: r });
                }
              }
            }
          };
        f([266.22, 503], [265, 535], [-1, -0.04]);
        f([265, 535], [313.7, 536.8], [-0.04, 1]);
        f([313.7, 536.8], [315, 503], [1, 0.04]);
        f([276.6, 503], [275.4, 529.6], [1, 0.04]);
        f([304.2, 503.2], [303.2, 528], [-1, -0.04]);
        f([306.7, 503.2], [304.2, 503.2], [0, -1], { c: BR, blank: 1 });
        F.box(...m(305.1, 516), 3.3, 2.6, R0 - 3.2, 25, PE, { no: 'dew' });
        for (const [x, z, w, d] of [
          [270.9, 519, 12.6, 33],
          [308.8, 519.5, 12.6, 34],
          [289.5, 533.4, 50, 8.2],
        ])
          F.box(...m(x, z), R0 + 0.35, w, 0.16, d, '#c9b79f', { ct: '#8f9492', kt: 17, cb: '#d9c9b2' });
        F.unsure('Peach part of Hostel 10: split and depth read from two video frames', ...m(290, 503.6), 1.7);
      }
      // the yellow court face on the short south side: two plain yellow fields, open corridors with white parapets between them
      {
        const z = 529.35,
          S = (x0, x1, y0, y1, c, g = 0, k = 0) => {
            const [u0, v] = m(x0, z - g),
              [u1] = m(x1, z);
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
          },
          YE = '#cf9a2c';
        S(275.8, 283.9, 3.2, R0 + 0.1, YE, 0.12);
        S(296.9, 303.6, 3.2, R0 + 0.1, YE, 0.12);
        for (const y of [9.6, 15.8, 22])
          for (const [a, b] of [
            [275.8, 283.9],
            [296.9, 303.6],
          ])
            S(a, b, y, y + 0.06, '#e9d9a8', 0.14);
        S(283.9, 296.9, 3.2, R0 + 0.1, '#d8d0bf', 0.02);
        for (let i = 0; i < 7; i++) {
          const y = 4.3 + i * 3.1;
          S(284, 296.8, y + 1, y + 2.85, '#3b3f40', 0.05, 5);
          const [u, v] = m(290.4, z - 0.35);
          F.box(u, v, y, 12.9, 1.0, 0.16, '#f1ede2');
          F.box(u, v + 0.2, y - 0.2, 12.9, 0.2, 0.6, '#e6e1d4');
        }
        for (let i = 0; i <= 8; i++) F.box(...m(284.1 + i * 1.6, z - 0.5), 3.3, 0.13, R0 - 3.4, 0.16, YE, { no: 'd' });
      }
      // entrance canopy and paved drive along one long side
      {
        const X = (z) => 269.3 - (z - 422.9) * 0.0384,
          z0 = 462,
          [u, v] = m(X(z0) - 1.6, z0),
          y = 0.0;
        F.box(u, v, y + 3.0, 3.2, 0.9, 6.2, '#b3aea3', { k: 3 });
        F.box(...m(X(z0) - 0.08, z0), y, 0.2, 2.4, 2.2, '#3a3f42', { k: 5 });
        F.slab(u - 1.2, v - 2, u + 1.6, v + 2, 0.14, { t: 0.6, k: 'mosaic', c: '#b5b0a4' });
        F.stair(u - 0.2, v + 7.2, 180, 1.6, 5.2, -0.05, 0.14, { rise: 0.04, foot: 0.5, k: 'paint', c: '#3f6f8f' });
        F.rail(
          [
            [u - 1.1, v + 7],
            [u - 1.1, v + 2.1],
          ],
          0.05,
          { style: 'pipe', c: '#b9bfc1' },
        );
        for (let i = 0; i < 6; i++) F.plant(u - 1.7, v + 2.3 + i * 0.8, -0.05, { h: 1, r: 0.4, c: i % 2 ? '#8a3b45' : '#4d7a33' });
        const n = 26;
        for (let i = 0; i < n; i++) {
          const a = 420 + (i * 117) / n,
            b = 420 + ((i + 1) * 117) / n,
            c = [
              [X(a) - 7.2, a],
              [X(a) - 0.4, a],
              [X(b) - 0.4, b],
              [X(b) - 7.2, b],
            ].map((p) => m(...p));
          F.quad(
            c.map((p) => [p[0], G(F, ...p) + 0.05, p[1]]),
            [0, 1, 0],
            '#a9a59b',
            13,
            c,
          );
        }
        for (let i = 0; i < 4; i++)
          F.paved?.(...m(X(420 + i * 29.2) - 7.3, 420 + i * 29.2), ...m(X(449 + i * 29.2) - 0.3, 449.4 + i * 29.2));
        F.unsure('Entrance canopy and drive as filmed; if on the west or the east side is not shown', u - 3, v, 1.7);
      }
      // compound: green mesh on a stone foot all round; gate in the north
      mesh(
        F,
        [
          [288.2, 414.6],
          [256, 414.6],
        ],
        {},
      );
      mesh(
        F,
        [
          [294, 414.6],
          [338.5, 414.6],
          [338.5, 543.5],
          [256, 543.5],
        ],
        {},
      );
      mesh(
        F,
        [
          [256, 543.5],
          [256, 414.6],
        ],
        {},
      );
      leaves(F, [288.2, 414.6], [294, 414.6], '#5a5f60', 2.0, true);
      for (const x of [287.9, 294.3]) {
        const p = m(x, 414.6);
        F.box(...p, G(F, ...p) - 0.5, 0.55, 2.9, 0.55, '#cfc7b6', { solid: true, k: 3 });
      }
      {
        const [u, v] = m(291.1, 412.4),
          y = G(F, u, v);
        F.slab(u - 2.8, v + 2.6, u + 2.8, v + 9.6, G(F, u, v + 6) + 0.1, { t: 0.5, k: 'concrete', c: '#8d8a84' });
        F.person(u + 4.2, v + 0.2, G(F, u + 4.2, v + 0.2), 0, 'guard', {
          say: [
            "Namaskar. Yeh ladkiyon ka hostel hai, visitors yahin tak. || Hello. This is a women's hostel, visitors only up to here.",
            'Kisi se milna hai? Phone karke gate pe bula lijiye. || Meeting someone? Please phone and call them to the gate.',
            'Andar jaana mana hai, saheb. || Going inside is not allowed, sir.',
          ],
        });
        F.unsure('Hostel 10: which side the real gate is on was not seen, this place is a guess', u, v, y + 1.7);
        F.unsure('Only the outside, the lawn and the deck are known; rooms stay closed', u, v + 10, y + 1.7);
      }
      F.person(...m(283.5, 411.6), G(F, ...m(283.5, 411.6)), 100, 'g', {
        hub: m(284.3, 411.4),
        say: [
          'Main bas tum-tum ka wait kar rahi hoon. || I am only waiting for the tum-tum.',
          '8:30 ki class hai, aur 8:25 baj rahe hain. || Class is at 8:30 and it is 8:25.',
        ],
      });
      F.person(...m(285.1, 411.3), G(F, ...m(285.1, 411.3)), 280, 'g', {
        hub: m(284.3, 411.4),
        say: ['Didi ne notes diye hain, matlab course aadha ho gaya. || A senior gave me her notes, so the course is half done.'],
      });
      F.unsure('East and south fence and back entrance of Hostel 10: not seen', ...m(337, 500), 1.6);
      F.unsure('Fence on the west side: red sheets of an old picture left out, probably a building site', ...m(258, 470), 1.6);
    },
  },
  {
    id: 'h11',
    name: 'Hostel 11',
    b: -1,
    x: -107,
    z: -21.75,
    yaw: face_(0.323, -0.945),
    y: 43.4,
    size: 60,
    build(F) {
      const m = (x, z) => F.local(x, z),
        MR = '#7c2630',
        CR = '#efe6d0';
      // the north end: blank cream wall with one stack of openings, a flat porch with a maroon edge
      const g = G(F, 0, 3),
        K = -2.5;
      F.box(0, 0.03, g - 0.6, 12.75, 18.6, 0.2, CR, { no: 'd' });
      for (let i = 0; i < 4; i++) {
        const y = g + 3.75 + i * 3.05;
        F.box(K, 0.14, y, 1.7, 1.05, 0.12, '#b0402f');
        F.box(K, 0.12, y + 1.05, 1.5, 1.55, 0.1, '#28343a', { k: 5 });
        F.box(K, 0.22, y + 2.62, 2.0, 0.12, 0.42, CR);
      }
      for (const e of [-0.98, 0.98]) F.box(K + e, 0.22, g + 3.5, 0.2, 12.6, 0.4, '#e6e2d6');
      F.box(3.6, 0.16, g + 3.32, 1.0, 2.15, 0.1, '#8c2f33', { k: 'wood' });
      F.slab(-5, 0, 5, 5, g + 0.22, { t: 0.7, k: 'mosaic', c: '#b5a695', edge: '#8f8375' });
      F.slab(-5.3, 0, 5.3, 5.6, g + 3.3, { t: 0.42, k: 'concrete', c: '#b9b2a4', edge: '#6e2f2a', under: '#f0ece0', walk: false });
      F.rail(
        [
          [-5.1, 0.2],
          [-5.1, 5.4],
          [5.1, 5.4],
          [5.1, 0.2],
        ],
        g + 3.3,
        { style: 'pipe', c: '#b9bfc1', h: 0.9 },
      );
      for (const u of [-4.6, 4.6]) F.col(u, 4.9, g + 0.2, 2.7, { w: 0.45, c: u < 0 ? MR : CR });
      F.box(0, 0.1, g + 0.22, 2.6, 2.3, 0.1, '#4a3a30', { k: 'wood', solid: true });
      F.tube(0, 3, g + 2.86, 'E');
      // the drive, its drain grating and two green mesh leaves, shut
      const a = m(-109.3, -38),
        b = m(-104.3, -36.6),
        c = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
      {
        const Q = (p, q, r, t) => {
          const y = (e) => G(F, ...e) + 0.17;
          F.quad(
            [
              [p[0], y(p), p[1]],
              [q[0], y(q), q[1]],
              [r[0], y(r), r[1]],
              [t[0], y(t), t[1]],
            ],
            [0, 1, 0],
            '#62615f',
            3,
            [
              [0, 0],
              [4.8, 0],
              [4.8, 10],
              [0, 10],
            ],
          );
          F.paved?.(min(p[0], q[0], r[0], t[0]), min(p[1], q[1], r[1], t[1]), max(p[0], q[0], r[0], t[0]), max(p[1], q[1], r[1], t[1]));
        };
        Q([-2.4, 5], [2.4, 5], a, b);
        Q(b, a, m(-107.2, -44.6), m(-102.2, -42.6));
      }
      F.detail(() => F.box(c[0], c[1] + 0.8, G(F, ...c) + 0.18, 5, 0.03, 0.4, '#2a2c2d', { k: 5 }));
      leaves(F, [-109.3, -38], [-104.3, -36.6], '#2f8a70', 2.0, true, 'mesh');
      mesh(F, [
        [-104.2, -36.6],
        [-93, -34],
        [-60, -18.6],
        [-48.2, -12.6],
      ]);
      mesh(F, [
        [-109.4, -38],
        [-112.6, -36.6],
        [-113, -29.4],
        [-131, -29.4],
      ]);
      mesh(F, [
        [-109.4, -38],
        [-112.4, -43.4],
        [-120.8, -44.2],
      ]);
      mesh(F, [
        [-123.6, -44.4],
        [-128.3, -44.6],
        [-128.9, -37.6],
      ]);
      F.unsure('Fence before the Public Health Office as in a video; its opening was not seen', ...m(-122.2, -45.4), 1.6);
      mesh(F, [
        [-131, -29.4],
        [-136, -18],
        [-134.4, 0],
        [-139.4, 22],
        [-146, 50],
        [-146, 64],
        [-132, 70],
        [-110, 68],
        [-96, 63],
        [-81.5, 60],
        [-66.2, 30.6],
      ]);
      // name board, lamp posts, planter
      {
        const [u, v] = m(-101.4, -39.4),
          y = G(F, u, v),
          d = -6;
        F.box(u, v, y - 0.3, 4.2, 0.75, 0.7, '#a89d8c', { k: 'rock', rot: d, solid: true });
        F.box(u, v - 0.05, y + 0.4, 3.6, 1.75, 0.12, MR, { rot: d });
        F.sign('Athena', u, v + 0.1, y + 1.35, 2.4, 0.62, d, { board: false, bg: MR, fg: '#e8c33a' });
        F.sign('HOSTEL-11\nIIT BOMBAY', u, v + 0.1, y + 0.5, 2.6, 0.75, d, { board: false, bg: MR, fg: '#f5f3ea' });
        for (const e of [-2.5, 2.5]) {
          F.box(u + e, v, y - 0.2, 0.1, 2.9, 0.1, '#1f2224', { k: 5, solid: true });
          F.box(u + e, v, y + 2.7, 0.3, 0.34, 0.3, '#f1ead2', { k: 'lamp' });
        }
        F.glow(u, v + 1, y + 2.6, 6, 0.5);
        for (let i = 0; i < 5; i++) F.plant(u - 1.6 + i * 0.8, v + 0.55, y + 0.1, { h: 0.55, r: 0.35, pot: false });
      }
      // lawn east of the drive: flagpole, coloured swing seats, cream benches, creeper arches
      {
        const p = (x, z) => {
            const q = m(x, z);
            return [...q, G(F, ...q)];
          },
          [u, v, y] = p(-95, -26);
        F.box(u, v, y - 0.2, 1.1, 0.5, 1.1, '#f0eee6', { solid: true });
        F.box(u, v, y + 0.3, 0.08, 7, 0.08, '#e6e6e0', { k: 5 });
        for (const [x, z, c] of [
          [-88, -22, '#c9402f'],
          [-84, -20, '#2f6fae'],
          [-80, -18, '#e2bc3a'],
        ]) {
          const [u, v, y] = p(x, z);
          for (const e of [-0.8, 0.8]) F.box(u + e, v, y - 0.2, 0.07, 2.3, 0.07, '#4a4f52', { k: 5, solid: true });
          F.box(u, v, y + 2.05, 1.75, 0.07, 0.07, '#4a4f52', { k: 5 });
          F.detail(() => {
            F.box(u, v, y + 0.42, 1.2, 0.06, 0.45, c);
            F.box(u, v - 0.2, y + 0.46, 1.2, 0.45, 0.05, c);
            for (const e of [-0.55, 0.55]) F.box(u + e, v, y + 0.46, 0.02, 1.6, 0.02, '#6a6f70', { k: 5 });
          });
        }
        for (const [x, z] of [
          [-92, -20.5],
          [-76, -17.5],
        ]) {
          const [u, v, y] = p(x, z);
          F.bench(u, v, y, 1.7, 0, { c: '#ece3cc' });
        }
        for (const [x, z] of [
          [-97.5, -30.5],
          [-90, -28],
        ]) {
          const [u, v, y] = p(x, z);
          for (const e of [-1, 1]) F.box(u + e, v, y - 0.2, 0.35, 2.3, 0.35, '#c9a52f', { k: 'leaf', solid: true });
          F.box(u, v, y + 2.05, 2.4, 0.45, 0.5, '#d0ab2c', { k: 'leaf' });
        }
      }
      // maroon and red-brown bands of the two annexes
      bands(
        F,
        [
          [-100, -12],
          [-79, -5],
          [-89, 24],
          [-110, 17],
        ],
        [3.7],
        0.5,
        MR,
      );
      // the eastern one: upper storey brick red with white window surrounds, cream below
      {
        const R = [
            [-80.5, 14.1],
            [-84, 23.1],
            [-64.7, 30.4],
            [-47.8, -12],
            [-57.5, -15.7],
            [-62.1, -3.6],
            [-70.3, 18.1],
          ],
          yb = G(F, ...m(-66, 8));
        for (let i = 0; i < R.length; i++) {
          const p = m(...R[i]),
            q = m(...R[(i + 1) % R.length]),
            L = hypot(q[0] - p[0], q[1] - p[1]),
            r = atan2(q[0] - p[0], q[1] - p[1]) * DEG,
            c = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2],
            o = m(-66, 8),
            n0 = [(q[1] - p[1]) / L, -(q[0] - p[0]) / L],
            s = (c[0] - o[0]) * n0[0] + (c[1] - o[1]) * n0[1] > 0 ? 1 : -1,
            N = n0.map((e) => e * s);
          F.box(c[0], c[1], yb + 6.9, 0.16, 3.75, L + 0.16, '#a8443a', { rot: r, no: 'd' });
          F.box(c[0] + N[0] * 0.06, c[1] + N[1] * 0.06, yb + 3.6, 0.2, 0.3, L + 0.2, '#a8443a', { rot: r });
          const k = Math.floor(L / 3.3);
          for (let j = 0; j < k; j++) {
            const f = (j + 0.5) / k,
              u = p[0] + (q[0] - p[0]) * f + N[0] * 0.1,
              v = p[1] + (q[1] - p[1]) * f + N[1] * 0.1;
            F.box(u, v, yb + 7.75, 0.12, 1.75, 1.9, '#efece2', { rot: r });
            F.box(u + N[0] * 0.05, v + N[1] * 0.05, yb + 7.95, 0.08, 1.35, 1.5, '#2f3a40', { k: 5, rot: r });
          }
        }
      }
      // three slim conifers, two palms and a strip of shrubs behind the fence
      for (const [x, z, h] of [
        [-112.6, -30.6, 9.6],
        [-115.6, -28.4, 8.4],
        [-108.4, -31.6, 8.2],
      ]) {
        const [u, v] = m(x, z),
          y = G(F, u, v);
        F.box(u, v, y - 0.2, 0.2, 1.6, 0.2, '#5b4636', { k: 'wood', solid: true, no: 'd' });
        for (let t = 0; t < 5; t++) {
          const r = 1.5 - 0.25 * t,
            b = y + 0.9 + t * h * 0.165,
            H = h * 0.27;
          for (let i = 0; i < 7; i++) {
            const a = (i / 7) * 2 * PI,
              c = ((i + 1) / 7) * 2 * PI,
              e = (a + c) / 2;
            F.quad(
              [
                [u + cos(a) * r, b, v + sin(a) * r],
                [u + cos(c) * r, b, v + sin(c) * r],
                [u + cos(c) * 0.06, b + H, v + sin(c) * 0.06],
                [u + cos(a) * 0.06, b + H, v + sin(a) * 0.06],
              ],
              [cos(e) * 0.85, 0.5, sin(e) * 0.85],
              t % 2 ? '#3d5f3f' : '#466a45',
              15,
              [
                [0, 0],
                [1.3, 0],
                [0.7, H],
                [0.6, H],
              ],
            );
          }
        }
      }
      for (const [x, z] of [
        [-119.5, -27],
        [-123.6, -26.4],
      ]) {
        const [u, v] = m(x, z),
          y = G(F, u, v);
        F.col(u, v, y - 0.2, 4.0, { w: 0.26, round: true, c: '#8a7a66' });
        F.detail(() => {
          for (let i = 0; i < 9; i++) {
            const a = (i / 9) * 2 * PI,
              c = cos(a),
              s = sin(a),
              P = (d, h, w) => [
                [u + c * d - s * w, y + h, v + s * d + c * w],
                [u + c * d + s * w, y + h, v + s * d - c * w],
              ];
            for (const [d0, h0, d1, h1] of [
              [0, 3.75, 1.1, 4.5],
              [1.1, 4.5, 2.3, 3.7],
            ])
              for (const q of [1, -1])
                F.quad([P(d0, h0, 0.3)[0], P(d0, h0, 0.3)[1], P(d1, h1, 0.24)[1], P(d1, h1, 0.24)[0]], [0, q, 0], '#4f7a3a', 15, [
                  [0, 0],
                  [0.6, 0],
                  [0.6, 1.3],
                  [0, 1.3],
                ]);
          }
        });
      }
      for (const [x0, z0, x1, z1] of [
        [-103.2, -35.2, -94, -32.6],
        [-93.4, -32.4, -84, -28.2],
        [-113.4, -34.8, -111, -36],
        [-130, -28, -114.4, -28],
      ]) {
        const a = m(x0, z0),
          b = m(x1, z1),
          n = max(1, round(hypot(b[0] - a[0], b[1] - a[1]) / 3));
        for (let i = 0; i < n; i++) {
          const q = (f) => [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f],
            c = q((i + 0.5) / n);
          F.hedge(...q(i / n), ...q((i + 1) / n), G(F, ...c) - 0.15, { w: 0.8, h: 0.9 + 0.12 * (i % 2), c: i % 2 ? '#3f6b2b' : '#54803a' });
        }
      }
      // a small shelter with a bent metal roof and two bins beside the drive
      {
        const [u, v] = m(-95.4, -38.6),
          y = G(F, u, v);
        F.on(u, v, y, -6);
        vault(F, 0, 2, -2, 2, 2.25, 0.4, '#9aa3a6', { n: 5, t: 0.06, under: '#b9c0c2' });
        for (const a of [-0.9, 0.9])
          for (const b of [-1.9, 1.9]) F.box(a, b, -0.3, 0.08, 2.6, 0.08, '#4a4f52', { k: 5, solid: true, no: 'ud' });
        F.off();
        for (const [x, z, c] of [
          [-98.5, -39.2, '#2f7a52'],
          [-98.3, -38.4, '#2f5f9c'],
        ]) {
          const [u, v] = m(x, z);
          F.box(u, v, G(F, u, v) - 0.05, 0.55, 1.0, 0.55, c, { solid: true });
        }
        F.unsure('Shelter, bins and planting by this drive: seen in a video, places are approximate', u + 2, v, y + 1.7);
      }
      // Public Health Office beside the gate: small white house with a dark round awning, outside the hostel's fence
      {
        const q = m(-122.4, -34.2),
          y = G(F, ...q),
          o = m(-122.4, -40),
          d = face_(o[0] - q[0], o[1] - q[1]);
        F.on(q[0], q[1], y, d);
        F.box(0, 0, -0.5, 14, 4.0, 7, '#eceee8', { solid: true, block: true, no: 'd' });
        F.box(0, 0, 3.5, 14.8, 0.22, 7.8, '#b9bdb8', { k: 3 });
        F.box(0, 3.56, 0.1, 1.7, 2.3, 0.08, '#5a4334', { k: 'wood', solid: true });
        for (const e of [-4.4, 4.4])
          F.quad(
            [
              [e - 1.3, 1.1, 3.53],
              [e + 1.3, 1.1, 3.53],
              [e + 1.3, 2.4, 3.53],
              [e - 1.3, 2.4, 3.53],
            ],
            [0, 0, 1],
            '#42535a',
            5,
            [
              [0, 0],
              [2.6, 0],
              [2.6, 1.3],
              [0, 1.3],
            ],
          );
        vault(F, 0, 3.2, 6.6, 3.5, 2.7, 0.7, '#23303a', { n: 6, t: 0.08, under: '#2b3a44' });
        for (const e of [-1.5, 1.5]) F.box(e, 6.4, -0.4, 0.07, 3.1, 0.07, '#4a4f52', { k: 5, solid: true });
        F.sign('PUBLIC HEALTH OFFICE', 0, 6.68, 2.62, 2.5, 0.5, 0, { bg: '#20304a' });
        F.slab(-1.4, 3.5, 1.4, 12.5, 0.12, { t: 0.5, k: 'concrete', c: '#a59f94' });
        F.unsure('Public Health Office: as in Street View of 2013, inside not seen', 0, 7, 1.6);
        F.off();
      }
      {
        const u = c[0] + 3.6,
          v = c[1] + 1.6;
        F.person(u, v, G(F, u, v), 0, 'guard', {
          say: [
            "Namaskar. Yeh ladkiyon ka hostel hai, aap yahin tak aa sakte hain. || Hello. This is a women's hostel, you may come up to here.",
            'Milna hai toh phone kijiye, woh gate pe aa jayengi. || If you want to meet someone, please phone, she will come to the gate.',
            'Aho, gate ke saamne cycle mat lagaiye. || Hey, please do not park your cycle in front of the gate.',
          ],
        });
        F.unsure(
          'Hostel 11 behind this gate: residents only. Rooms were filmed, their places are unknown',
          c[0],
          c[1] + 2,
          G(F, ...c) + 1.7,
        );
      }
      {
        const [u, v] = m(-98, -42.6);
        F.person(u, v, G(F, u, v), 20, 'g', {
          say: [
            'Tum-tum abhi nikli. Agli wali bhi abhi nikli hogi. || The tum-tum just left. The next one has probably just left too.',
            'Yaar, umbrella room mein, baarish yahan. Classic. || Mate, umbrella in the room, rain out here. Classic.',
          ],
        });
      }
      F.unsure('West, south and east fence of Hostel 11: not seen, same mesh continued', ...m(-139, 22), 1.5);
    },
  },
];
export default {
  // the ground under the hostels; the last points make room for the mess
  pads: [
    { b: 235, y: 39.9 },
    { b: 236, y: 41.75 },
    { b: 237, y: 39.35 },
    { b: 238, y: 41.8 },
    { b: 239, y: 42.9 },
    { b: 240, y: 44.2 },
    { b: 311, y: 39.9 },
    { b: 268, y: CY },
    ...PIT,
  ],
  clear: [
    PLAZA,
    YARD,
    [-792.8, -203.5, -775.6, -189.4, -778.3, -186.1, -795.5, -200.2],
    [-836, -206, -795, -206, -795, -197, -836, -197],
    [-862, -242, -836, -242, -836, -222, -862, -222],
    [-859, -194, -845, -196, -836, -174, -812, -174, -808, -146, -815, -128, -838, -142, -852, -160],
    [-812, -190, -799, -190, -799, -179, -812, -179],
    [-818, -160, -795, -160, -795, -144, -818, -144],
    [-131, -47, -90, -42, -46, -20, -46, -10, -95, -24, -131, -24],
    [279, 436, 306, 436, 305, 530, 276, 530],
    [284, 408, 300, 408, 300, 424, 284, 424],
    [258, 419, 270, 419, 266, 538, 256.5, 538],
  ],
  cuts: [
    [-112, -52, -43, -23, -43, -8, -60, -14, -112, -34],
    [-124.6, -53, -120.4, -52, -120.4, -42, -124.6, -42],
    [250.5, 411, 258.5, 411, 258.5, 546, 250.5, 546],
  ],
  looks: {
    233: { h: 26.6, y: 51, yl: 51, col: '#d2ccbd', trim: '#c6c1b4', plinth: '#a9a59a', style: 0 },
    234: { h: 17.6, col: '#e8dfc9', trim: '#a8473a', style: 0 },
    299: { h: 4.4, col: '#ece3cc', trim: '#7c2f35', style: 9 },
    301: { h: 10.4, col: '#ece3cc', trim: '#8f3f34', style: 0 },
  },
  parts: [
    // ==== Hostel 12: blocks A, B and C fan out from the cone, D stands apart
    {
      id: 'h12',
      name: 'Hostel 12',
      b: 235,
      x: -862,
      z: -262,
      yaw: 0,
      y: 39.9,
      size: 85,
      build(F) {
        blk(F, '12a', { letter: 'A', side: -1, gap: [gap(N12[0])] });
        blk(F, '12b', { letter: 'B', box: 1, gap: [gap(N12[1]), gap(N12[2])] });
        blk(F, '12c', { letter: 'C', side: 1, gap: [gap(N12[3])] });
        sky(F, N12[0], N12[1], U0);
        sky(F, N12[2], N12[3], U0);
        F.entrance(...F.local(-855, -246), 0, 5);
        const p = F.local(...at('12b', -3, 0));
        F.unsure('Hostel 12 inside: no picture with a sure place, so the doors stay shut', ...p, 1.7);
        F.unsure('H12 store and print shop are on the map here, not seen', ...F.local(-868, -243), 1.7);
        cycles(F, ...F.local(-838, -251), ...F.local(-846, -248), 8);
      },
    },
    {
      id: 'h12d',
      name: 'Hostel 12 D',
      b: 236,
      x: -798.2,
      z: -291,
      yaw: 0,
      y: 41.75,
      size: 55,
      build(F) {
        const m = (x, z) => F.local(x, z);
        blk(F, '12d', { letter: 'D' });
        F.entrance(...m(-798.8, -247), 0, 4);
        // its reception: cream with pale blue bands, a strip of openings below a flat roof that stands out
        box_(F, m(-798.8, -250.5), 0, 6.6, 5.8, 0.0);
        F.unsure('Reception of block D as in a video and the satellite picture; inside not seen', ...m(-798.8, -246.4), 1.7);
        walk(F, [-802.4, -252.6], [-811, -252], 0.15, 0.15, 3.4);
        walk(F, [-811, -252], [-822.8, -249.2], 0.15, -1.6, 3.4);
        F.unsure('New blocks 12 E and 14 D, begun in 2025, are not built here', ...m(-790, -262), 1.7);
      },
    },
    // the reception of Hostel 12: an oval roof between the plaza and the blocks, with a covered walk to each of them
    {
      id: 'h12r',
      name: 'Hostel 12',
      b: 311,
      x: -849,
      z: -233,
      yaw: 0,
      y: CY,
      size: 26,
      build(F) {
        const E_ = (a, b, n = 28) => circle(1, n).map(([x, z]) => [x * a, z * b]),
          B = '#3f78a8';
        F.deck(E_(8, 6.5), 0.1, { t: 2.2, k: 'paver', c: '#b9806e', edge: '#b8b0a0' });
        F.deck(E_(8.3, 6.8), 4.3, { t: 0.32, k: 'metal', c: '#cfd6d8', edge: B, under: '#f1f2ee', walk: false });
        for (let i = 0; i < 8; i++) {
          const a = ((i + 0.5) / 8) * 2 * PI;
          F.col(cos(a) * 7.3, sin(a) * 5.8, 0.1, 3.9, { w: 0.24, round: true, c: B, k: 5 });
        }
        for (const [a, b] of [
          [
            [-1.2, -6],
            [-1.2, -1.7],
          ],
          [
            [-1.2, 1.7],
            [-1.2, 6],
          ],
        ])
          striped(F, F.uv(...a), F.uv(...b), 0.1, 2.6);
        F.detail(() => {
          for (const s of [-1, 1]) {
            F.sheer([-1.2, s * 1.7], [-2.7, s * 2.5], 0.12, 2.2, '#2f5f8c', 'bars', { solid: true });
            F.box(-1.95, s * 2.1, 2.28, 0.05, 0.06, 1.7, '#2f5f8c', { k: 5, rot: atan2(-1.5, s * 0.8) * DEG });
          }
          F.box(-1.04, -3.6, 1.2, 0.05, 1.1, 1.7, '#20262a', { k: 'board' });
          F.box(-1.04, 3.6, 1.2, 0.05, 1.1, 1.7, '#20262a', { k: 'board' });
          F.box(-1.04, -4.9, 2.1, 0.05, 0.34, 0.34, '#f4f4ee');
        });
        F.tube(2, -3, 3.95, 'E');
        F.tube(2, 3, 3.95, 'E');
        F.tube(-4, 0, 3.95, 'N');
        const lo = -1.3;
        walk(F, [-856.2, -232.2], [-869.6, -227.4], 0.1, lo);
        walk(F, [-852.7, -237.9], [-854.9, -246.9], 0.1, lo);
        walk(F, [-843, -235.8], [-827, -247.6], 0.1, lo);
        F.person(-0.2, 2.6, 0.1, 90, 'guard', {
          say: [
            'Namaskar. ID card dikhaiye... haan theek hai. || Hello. Show me your ID card... yes, all right.',
            'Mess? Cone ke andar, seedhi se neeche. || The mess? Inside the cone, down the stairs.',
            'Cycle yahan nahi, side mein lagaiye. || Not here with the cycle, please park it at the side.',
          ],
        });
        F.person(3.4, -1.2, 0.1, 60, 'b', {
          hub: [4, 0],
          say: [
            'Bhai, mess mein aaj kya hai? Pehle tu dekh ke aa. || Bro, what is in the mess today? You go and look first.',
            "Lift ruk gayi thi. Cardio ho gaya aaj ka. || The lift had stopped. That was today's cardio.",
          ],
        });
        F.person(4.6, 1.0, 0.1, 240, 'b', {
          hub: [4, 0],
          say: ['H12 se lecture hall: ek lecture jitna door. || From H12 to the lecture hall: as far as a lecture is long.'],
        });
      },
    },
    // ==== Hostel 13: block A, the gym hall over the lawn, block B with the lobby, the lounge hall, block C
    {
      id: 'h13',
      name: 'Hostel 13',
      b: 237,
      x: -855,
      z: -125,
      yaw: 0,
      y: 39.35,
      size: 85,
      build(F) {
        blk(F, '13a', { letter: 'A', core: -1, step: 0.26, gap: [gap(N13[0])] });
        blk(F, '13b', {
          letter: 'B',
          box: 2,
          step: 0.26,
          hall: [
            [1, 3.3, 15.2],
            [-1, 5.9, 18.4],
          ],
          gap: [gap(N13[1]), gap(N13[2])],
        });
        blk(F, '13c', { letter: 'C', step: 0.26, plate: '13', gap: [gap(N13[3])] });
        F.entrance(...F.local(...at('13a', -1.5, 0)), face_(39.8, -64), 4);
        const y = FL,
          q = (u0, v0, u1, v1, c, k = 1, h = 0.012) =>
            F.quad(
              [
                [u0, y + h, v0],
                [u1, y + h, v0],
                [u1, y + h, v1],
                [u0, y + h, v1],
              ],
              [0, 1, 0],
              c,
              k,
              [
                [u0, v0],
                [u1, v0],
                [u1, v1],
                [u0, v1],
              ],
            );
        const a = sky(F, N13[0], N13[1], U0, { open: 1, skin: 'block' }),
          b = sky(F, N13[2], N13[3], U0, { open: 1 });
        lining(F, '13a', 9.2, 21.9, -1, '#e8c23f', 20.45);
        lining(F, '13c', 5.3, 18.8, 1, '#b5332c');
        // ---- lobby in the head of block B: blue crest wall, chess floor, round desk, lime panels
        {
          const { h, f } = T['13b'],
            [u, v] = F.local(...h),
            BL = '#2f4a9a',
            LM = '#9ccb3b';
          F.on(u, v, 0, face_(h[0] - f[0], h[1] - f[1]));
          q(-6.1, -14.3, 6.1, -0.5, '#9b9fa1');
          F.detail(() => {
            for (const [p, r] of [
              [-5.2, -2],
              [-3.6, -5.2],
              [4.4, -3.6],
              [5.2, -8.4],
              [-4.8, -10],
              [3.6, -12],
              [-2, -1.3],
              [2.4, -1.3],
            ])
              q(p - 0.3, r - 0.3, p + 0.3, r + 0.3, '#d9822f', 1, 0.02);
          });
          q(-3, -12.6, 3, -8.2, '#eef0ee', 1, 0.018);
          q(-1.6, -6.6, 1.6, -3.4, '#8a8c8c', 1, 0.022);
          F.detail(() => {
            for (let i = 0; i < 8; i++)
              for (let j = 0; j < 8; j++)
                q(-1.6 + i * 0.4, -6.6 + j * 0.4, -1.2 + i * 0.4, -6.2 + j * 0.4, (i + j) % 2 ? '#f2f2ee' : '#17191b', 1, 0.026);
          });
          const cw = (i) => {
              const d = (-43 + (i * 86) / 10) / DEG;
              return [sin(d) * 6.2, -7.2 - cos(d) * 6.2];
            },
            H = (i) => 2.35 + 0.85 * sin(((i + 0.5) / 10) * PI);
          for (let i = 0; i < 10; i++) {
            F.wall(...cw(i), ...cw(i + 1), { y, h: H(i), t: 0.16, c: BL });
            const m = [(cw(i)[0] + cw(i + 1)[0]) / 2, (cw(i)[1] + cw(i + 1)[1]) / 2];
            F.box(m[0], m[1], y + H(i), 0.22, 0.07, 1.0, '#dfe6ea', { rot: atan2(cw(i + 1)[0] - cw(i)[0], cw(i + 1)[1] - cw(i)[1]) * DEG });
          }
          F.detail(() => {
            const v = -13.28,
              S = (p, r, c) =>
                F.quad(
                  [
                    [-p, y + r[0], v],
                    [p, y + r[0], v],
                    [p, y + r[1], v],
                    [-p, y + r[1], v],
                  ],
                  [0, 0, 1],
                  c,
                  0,
                  [
                    [0, 0],
                    [1, 0],
                    [1, 1],
                    [0, 1],
                  ],
                );
            S(0.5, [1.25, 2.15], '#e08a2e');
            F.quad(
              [
                [-0.02, y + 0.85, v],
                [0.02, y + 0.85, v],
                [0.5, y + 1.25, v],
                [-0.5, y + 1.25, v],
              ],
              [0, 0, 1],
              '#e08a2e',
              0,
              [
                [0, 0],
                [1, 0],
                [1, 1],
                [0, 1],
              ],
            );
            F.box(0, v + 0.01, y + 1.3, 0.62, 0.62, 0.015, '#f4f2ea');
          });
          F.sign('HOUSE OF TITANS', 0, -13.22, y + 2.28, 2.5, 0.3, 0, { board: false, bg: BL, fg: '#f4f4ee' });
          F.sign('HOSTEL XIII', 0, -13.22, y + 0.42, 1.7, 0.28, 0, { board: false, bg: BL, fg: '#f4f4ee' });
          // lime panels in blue frames above, beside and on the front wall with its window
          F.detail(() => {
            for (let i = 0; i < 5; i++) {
              F.box(-4.8 + i * 2.4, -14.36, y + 3.5, 2.4, 2.5, 0.05, BL);
              F.box(-4.8 + i * 2.4, -14.32, y + 3.6, 2.2, 2.3, 0.05, LM);
            }
            for (const e of [-1, 1]) {
              F.box(e * 4.55, -0.44, y, 3.2, 6.2, 0.04, LM);
              F.box(e * 3.6, -0.48, y, 0.5, 6.2, 0.05, BL);
            }
            F.box(0, -0.44, y + 3.9, 6.0, 2.3, 0.04, LM);
            F.box(0, -0.44, y, 6.0, 0.92, 0.04, LM);
          });
          // round white desk on a brown foot
          F.col(0, -10.4, y, 0.12, { w: 2.7, round: true, c: '#6b4a34' });
          F.col(0, -10.4, y + 0.12, 0.93, { w: 2.9, round: true, c: '#f1f1ec' });
          F.deck(
            circle(1.52, 16).map(([a, b]) => [a, b - 10.4]),
            y + 1.1,
            { t: 0.05, k: 0, c: '#f6f6f2', edge: '#d8d8d2', walk: false },
          );
          F.box(-4.2, -1.15, y, 2.1, 0.42, 0.85, '#b3262c', { k: 'cloth', solid: true });
          F.detail(() => F.box(-4.2, -0.82, y + 0.4, 2.1, 0.45, 0.2, '#a11f26', { k: 'cloth' }));
          F.table(-4.2, -2.5, y, 1.1, 0.6, { c: '#a9c4c0', k: 5, h: 0.45 });
          for (const [p, r] of [
            [3.9, -1.9],
            [4.0, -4.4],
          ]) {
            F.table(p, r, y, 0.9, 0.9, { c: '#c9a46a', k: 'wood', h: 0.72 });
            F.detail(() => F.box(p, r, y + 0.72, 0.76, 0.02, 0.76, '#e2c48c', { k: 'wood' }));
          }
          for (const [p, r] of [
            [-3, -3.5],
            [3, -3.5],
            [-3, -9.5],
            [3, -9.5],
          ])
            F.tube(p, r, y + 5.4, 'E', { r: 7 });
          F.person(3.9, -3.1, y, 180, 'b', {
            hub: [3.95, -3.2],
            say: [
              'Haarne wala mess ki line mein lagega. || The loser stands in the mess queue.',
              'Queen meri thi, tune haath hilaya! || The queen was mine, you jogged my hand!',
            ],
          });
          F.unsure('Lobby as filmed; its place in the head of block B is concluded from the lounge view', 0, -7.6, y + 1.9);
          F.off();
        }
        // ---- lounge hall from B to C: benches, low platforms, television wall, table tennis, pool
        F.on(...b.m, 0, b.dir);
        q(-6.3, 1.2, 6.2, 7.3, '#a63a30');
        q(-6.6, 7.5, 6.3, 10.2, '#8296a3');
        for (const v of [-8.7, -7.3, -5.9, -4.5])
          for (const u of [-2.35, 0.35]) F.bench(u, v, y, 2.4, 0, { c: '#4c352a', cl: '#2a2422', k: 'wood' });
        for (const u of [-2.4, 0.5]) {
          F.box(u, -1.9, y + 0.24, 2.5, 0.1, 2.1, '#7a5a40', { k: 'wood' });
          for (const e of [-1, 1]) F.box(u + e * 1.1, -1.9, y, 0.09, 0.24, 1.9, '#1c1e20', { k: 5, no: 'ud' });
          stop(F, u, -1.9, y, 2.5, 0.34, 2.1);
          if (u < 0) F.box(u, -1.9, y + 0.34, 2.3, 0.12, 1.95, '#3a62a0', { k: 'cloth' });
        }
        F.box(-1, 0.9, y, 4.2, 2.5, 0.24, '#ecebe4', { solid: true, block: true });
        F.box(-1, 0.9, y + 2.5, 4.3, 0.14, 0.3, '#c22f2a');
        F.detail(() => {
          F.box(-1, 0.75, y + 0.85, 2.1, 1.3, 0.08, '#4a342a', { k: 'wood' });
          F.box(-1, 0.69, y + 0.98, 1.6, 0.95, 0.05, '#101416', { k: 5 });
          for (const e of [-1.75, -1.55, 1.55, 1.75]) F.box(-1 + e, 0.77, y + 0.6, 0.07, 1.5, 0.02, '#8a8f92');
        });
        for (const t of [-4.3, -0.6, 3.1]) {
          F.table(t, 4.4, y, 1.5, 2.72, { c: '#2b5c9c', k: 'paint', h: 0.76 });
          F.detail(() => F.box(t, 4.4, y + 0.76, 1.7, 0.15, 0.02, '#e8e8e4', { k: 'mesh' }));
        }
        F.wall(-6.6, 7.4, 3.6, 7.4, { y: FL - 0.05, h: 3.2, t: 0.16, c: '#eceae2' });
        F.detail(() => {
          for (const [u, w, c] of [
            [-5.8, 0.5, '#c9402f'],
            [-5.1, 0.35, '#e2bc3a'],
            [-4.6, 0.35, '#2f6fae'],
            [2.9, 0.5, '#3f9a57'],
            [2.3, 0.35, '#e2bc3a'],
          ])
            F.box(u, 7.3, y + 0.1, w, 2.9, 0.03, c);
          for (const u of [-2.6, -0.9, 0.8]) F.box(u, 7.3, y + 0.5, 1.1, 1.9, 0.03, '#2a2d31');
        });
        F.table(-3, 9.2, y, 2.5, 1.4, { c: '#2f7a45', k: 'cloth', h: 0.82, cl: '#4a3324' });
        F.box(1.9, 9.1, y + 0.55, 1.4, 0.32, 0.75, '#6b4a30', { k: 'wood', solid: true });
        F.detail(() => {
          for (const e of [-0.5, -0.17, 0.17, 0.5]) F.box(1.9 + e, 9.1, y + 0.92, 0.03, 0.03, 1.3, '#c9cdcf', { k: 5 });
          F.box(1.9, 9.1, y, 1.2, 0.55, 0.6, '#3a3a3a', { k: 5, no: 'ud' });
        });
        F.person(-2.2, -4.45, y, 0, 'b', {
          seat: 0.45,
          say: [
            'Match chal raha hai, thoda side ho ja yaar. || The match is on, move a little, mate.',
            'Room mein net nahi aa raha. Isliye yahin baitha hoon. Pakka. || No internet in my room. That is why I sit here. Promise.',
          ],
        });
        F.person(0.9, -7.25, y, 0, 'b', {
          seat: 0.45,
          say: ['Kal quiz hai, aur main T20 dekh raha hoon. || There is a quiz tomorrow and I am watching T20.'],
        });
        F.person(-4.3, 2.5, y, 0, 'b', {
          hub: [-4.3, 4.4],
          say: ['Edge laga tha! Sabne dekha. || It touched the edge! Everybody saw it.'],
        });
        F.person(-4.3, 6.3, y, 180, 'b', {
          hub: [-4.3, 4.4],
          say: ['Ek game aur, phir pakka padhai. || One more game, then I really will study.'],
        });
        F.unsure('Lounge as filmed 2021 to 2023: which hall it is, is read from the view out of its window', -1, -3.2, y + 1.9);
        F.unsure('Pool, foosball and red wall as filmed; that they stand at this end is a guess', -1, 8.3, y + 1.6);
        F.unsure('Way on into block C from here: not seen, wall closed', 3, 9.6, y + 1.6);
        F.off();
        // ---- hall from A to B: the way from the stair of A, the gym, a closed striped room, the passage along the glass blocks to the lobby
        {
          const p = (f, g) => a.p(f, g),
            W = (A, B, o) => F.wall(...p(...A), ...p(...B), { y: FL - 0.05, h: 3.3, t: 0.16, ...o }),
            LG = '#a9cf52',
            YE = '#e8c23f',
            DB = '#3d4356',
            Q = (A, B, C, D, c, k = 1) => {
              const n = [p(...A), p(...B), p(...C), p(...D)];
              F.deck(n, y + 0.012, { t: 0, c, k, walk: false, no: 'd' });
            };
          Q([0, 0.8], [0.43, 0.8], [0.43, 1], [0, 1], '#a9adaf');
          // gym: lime outside, yellow inside with an orange band
          const L = hypot(p(0.43, 0.8)[0] - p(0.43, 0)[0], p(0.43, 0.8)[1] - p(0.43, 0)[1]);
          W([0.43, 0], [0.43, 0.8], {
            h: U1 - FL - 0.1,
            c1: YE,
            c2: LG,
            c: LG,
            holes: [
              { at: L * 0.6, w: 1.1, y0: 0.05, h: 2.1 },
              ...[-1.25, -0.75].flatMap((e) => [1.35, 1.95].map((z) => ({ at: L * 0.6 + e * 1.3, w: 0.4, y0: z, h: 0.4 }))),
            ],
          });
          W([0.43, 0.8], [0.02, 0.8], { h: U1 - FL - 0.1, c1: YE, c2: LG, c: LG });
          {
            const d = p(0.43, 0.48),
              A0 = p(0.43, 0),
              r = atan2(p(0.43, 0.8)[0] - A0[0], p(0.43, 0.8)[1] - A0[1]) * DEG;
            F.on(...d, 0, r - 90);
            F.box(0, 0, y, 1.2, 2.16, 0.24, '#2f62a8', { k: 5, no: 'd' });
            F.box(0, 0, y + 0.02, 1.0, 2.05, 0.28, DB, { k: 5, solid: true, block: true, no: 'd' });
            F.sign('GYM', 0, 0.17, y + 2.3, 0.8, 0.32, 0, { bg: '#2f62a8' });
            F.sign('GYM', 0, -0.17, y + 2.3, 0.8, 0.32, 180, { bg: '#2f62a8' });
            F.off();
          }
          F.detail(() => {
            const e = p(0.41, 0.02),
              g = p(0.41, 0.78);
            strip(F, [e[0], y + 1.2, e[1]], [g[0], y + 1.2, g[1]], 0.35, [-sin(a.dir / DEG), 0, -cos(a.dir / DEG)], '#df7f2f', 0);
            for (const [f, g, r] of [
              [0.15, 0.25, 90],
              [0.15, 0.5, 90],
              [0.28, 0.25, 90],
            ]) {
              const [u, v] = p(f, g);
              F.box(u, v, y + 0.38, 0.32, 0.1, 1.25, '#26282b', { k: 'cloth', rot: a.dir + r });
              F.box(u, v, y, 0.1, 0.38, 1.0, '#8b9192', { k: 5, rot: a.dir + r, solid: true });
            }
            const [u, v] = p(0.3, 0.7);
            F.box(u, v, y, 0.5, 0.95, 2.0, '#4a4f52', { k: 5, solid: true, rot: a.dir });
            for (let i = 0; i < 5; i++)
              for (const h of [0.35, 0.8])
                F.box(
                  u + sin(a.dir / DEG) * (-0.7 + i * 0.36),
                  v + cos(a.dir / DEG) * (-0.7 + i * 0.36),
                  y + h,
                  0.36,
                  0.16,
                  0.16,
                  '#1d1f21',
                  { k: 5, rot: a.dir },
                );
          });
          F.unsure('Gym as filmed, seen through its windows; the door stays shut', ...p(0.46, 0.48), y + 1.7);
          // the closed room: orange end towards the gym, red and white stripes along the passage, grey end with a red edge towards the lobby
          W([0.53, 0.2], [0.53, 1], { h: 2.9, c: '#e08a3c' });
          W([0.93, 1], [0.93, 0.2], { h: 2.9, c: '#a4a8aa' });
          W([0.53, 0.2], [0.93, 0.2], { h: 2.9, c: '#f1efe9' });
          F.deck([p(0.53, 0.2), p(0.93, 0.2), p(0.93, 1), p(0.53, 1)], y + 2.95, {
            t: 0.1,
            k: 0,
            c: '#c9c9c4',
            walk: false,
            edge: '#b5332c',
          });
          {
            const A0 = p(0.53, 0.2),
              B0 = p(0.93, 0.2),
              l = hypot(B0[0] - A0[0], B0[1] - A0[1]),
              r = atan2(B0[0] - A0[0], B0[1] - A0[1]) * DEG;
            F.on(...A0, 0, r);
            const X = 0.1;
            F.detail(() => {
              for (const s of [1, -1])
                for (let i = 0; i < Math.floor(l / 1); i++)
                  F.quad(
                    [
                      [s * X, y, 0.1 + i],
                      [s * X, y, 0.6 + i],
                      [s * X, y + 2.84, 0.6 + i],
                      [s * X, y + 2.84, 0.1 + i],
                    ],
                    [s, 0, 0],
                    '#d8323a',
                    0,
                    [
                      [0, 0],
                      [0.5, 0],
                      [0.5, 2.8],
                      [0, 2.8],
                    ],
                  );
              for (const s of [1, -1]) {
                F.box(s * 0.11, l * 0.5, y, 0.05, 2.2, 1.7, '#2f62a8', { k: 5 });
                F.box(s * 0.14, l * 0.5, y + 0.05, 0.03, 2.1, 0.03, '#1d2f4a', { k: 5 });
                for (const w of [l * 0.2, l * 0.8]) {
                  F.box(s * 0.12, w, y + 1.1, 0.04, 1.0, 1.1, '#23282c', { k: 5 });
                  for (let i = 0; i < 5; i++) F.box(s * 0.15, w - 0.44 + i * 0.22, y + 1.1, 0.02, 1.0, 0.02, '#8b9192', { k: 5 });
                }
              }
            });
            F.unsure('Striped room: door paper reads aerobics, dance, yoga; inside not shown, kept shut', 0.9, l * 0.5, y + 1.7);
            F.off();
          }
          for (const [f, g] of [
            [0.2, 0.4],
            [0.48, 0.5],
            [0.6, 0.1],
            [0.85, 0.1],
            [0.2, 0.9],
          ])
            F.tube(...p(f, g), y + (g === 0.4 || g === 0.5 ? 4.6 : 3.6), a.dir + 90, { r: 7 });
          F.unsure('Gym, striped room and passage as filmed; the side of the glass blocks is a guess', ...p(0.7, 0.1), y + 1.7);
        }
      },
    },
    { id: 'h13y', name: 'Hostel 13', b: -1, x: -835, z: -165, yaw: 0, y: 39.35, size: 50, build: ground13 },
    // ==== Hostel 14: three separate blocks, open ground between them, a reception and roofs along the heads
    {
      id: 'h14a',
      name: 'Hostel 14 A',
      b: 238,
      x: -748,
      z: -140.8,
      yaw: 0,
      y: 41.8,
      size: 50,
      build(F) {
        blk(F, '14a', { letter: 'A' });
        F.entrance(...F.local(...at('14a', -1.5, 0)), face_(-56, -54), 4);
      },
    },
    {
      id: 'h14b',
      name: 'Hostel 14 B',
      b: 239,
      x: -728,
      z: -173.6,
      yaw: 0,
      y: 42.9,
      size: 60,
      build(F) {
        const m = (x, z) => F.local(x, z),
          g = (x, z) => G(F, ...m(x, z));
        blk(F, '14b', { letter: 'B', h: 26 });
        box_(F, m(-764.2, -208.2), -90, 8.8, 4.0, g(-766.6, -208.2) + 0.12);
        F.unsure('Reception: roof from the satellite of 2026, walls after Hostel 12, inside not seen', ...m(-768, -208.6), 2.2);
        // dark slanted roof before the head of B, light roofs on to C and A
        {
          const d = face_(-0.909, -0.417),
            [u, v] = m(-767, -191.4),
            y = min(g(-765, -186), g(-769, -196)) + 0.1;
          F.on(u, v, y, d);
          for (const q of [1, -1])
            F.quad(
              [
                [-6.4, 3.25 - (q < 0 ? 0.07 : 0), -2],
                [6.4, 3.25 - (q < 0 ? 0.07 : 0), -2],
                [6.4, 2.65 - (q < 0 ? 0.07 : 0), 2.2],
                [-6.4, 2.65 - (q < 0 ? 0.07 : 0), 2.2],
              ],
              [0, 0.99 * q, 0.14 * q],
              q > 0 ? '#2f363b' : '#59636a',
              17,
              [
                [0, 0],
                [0, 12.8],
                [4.2, 12.8],
                [4.2, 0],
              ],
            );
          for (let i = 0; i < 5; i++) F.box(-6.1 + i * 3.05, 2.0, -0.8, 0.1, 3.45, 0.1, '#4a5358', { k: 5, solid: true, no: 'ud' });
          F.off();
        }
        walk(F, [-767.6, -203.4], [-768.6, -197], g(-767.6, -203.4) + 0.2, g(-768.6, -197) + 0.2, 2.2);
        walk(F, [-769.6, -185.4], [-776, -174], g(-769.6, -185.4) + 0.2, g(-776, -174) + 0.25, 2.2);
        F.unsure('Roofs along the heads as in the satellite picture of 2026; posts and heights are a guess', ...m(-771, -186), 2.2);
        F.unsure('Hostel 14 inside and its courts: no picture found, doors stay shut', ...F.local(...at('14b', -3, 0)), 1.7);
      },
    },
    {
      id: 'h14c',
      name: 'Hostel 14 C',
      b: 240,
      x: -723.4,
      z: -211.8,
      yaw: 0,
      y: 44.2,
      size: 50,
      build(F) {
        blk(F, '14c', { letter: 'C', h: 25.6 });
      },
    },
    // ==== the plaza, the cone and the mess of all three hostels
    {
      id: 'cone',
      name: 'Hostel Mess',
      b: 268,
      x: CX,
      z: CZ,
      yaw: 0,
      y: CY,
      size: 50,
      build(F) {
        const m = (x, z) => F.local(x, z);
        F.deck(
          pairs(PLAZA).map((p) => m(...p)),
          0.1,
          { t: 0.5, k: 'paver', c: '#b9806e', edge: '#cfc7b6', under: '#efece2', holes: [circle(6.97, 36)] },
        );
        for (let i = 0; i < 7; i++) {
          const u = 12 + i * 3.6,
            z0 = -13 + i * 0.2,
            z1 = 10;
          F.quad(
            [
              [u - 0.16, 0.115, z1],
              [u + 0.16, 0.115, z1],
              [u + 0.16, 0.115, z0],
              [u - 0.16, 0.115, z0],
            ],
            [0, 1, 0],
            '#d5bd85',
            18,
            [
              [0, 0],
              [0.3, 0],
              [0.3, 20],
              [0, 20],
            ],
          );
        }
        cone(F, 0, 0, 0, 7.3, 14.6, { n: 24, glass: 0.585, door: 1 });
        mess(F);
        for (let i = 0; i < 7; i++) F.box(-9.4 + i * 7, 0.6, -12.4, 7, 7.6, 28, '#777', { solid: true, no: 'udnsew' });
        F.arrive('Hostel Mess', 14.5, -3, 0.1, 275);
        F.arrive('Conical Sculpture, H14', 21, -6, 0.1, 280);
        // porch and the tilted blue roof hung from a mast
        const W = '#e4dfd2',
          D = 10.4;
        F.slab(5.8, -1.9, D, 1.9, 0.21, { t: 0.4, k: 'mosaic', c: '#b9a48f' });
        for (const s of [-1, 1]) {
          for (const [v, n] of [
            [2.5, 1],
            [2.2, -1],
          ])
            F.quad(
              [
                [7.15, -0.3, s * v],
                [D, -0.3, s * v],
                [D, 3.9, s * v],
                [5.2, 3.9, s * v],
              ],
              [0, 0, s * n],
              W,
              0,
              [
                [0, 0],
                [3.2, 0],
                [3.2, 4.2],
                [-1.9, 4.2],
              ],
            );
          stop(F, (7 + D) / 2, s * 2.35, -0.3, D - 7, 4.2, 0.3);
        }
        F.wall(D, -2.2, D, 2.2, { y: -0.3, h: 4.2, t: 0.3, c: W, holes: [{ at: 2.2, w: 3.7, h: 3.3 }] });
        F.slab(5.45, -2.5, D + 0.15, 2.5, 4.05, { t: 0.25, k: 'concrete', c: '#cfc9bb', edge: W, walk: false });
        const A = [8.6, 4.35],
          B = [23.7, 8.1],
          l = hypot(B[0] - A[0], B[1] - A[1]),
          n = [-(B[1] - A[1]) / l, (B[0] - A[0]) / l, 0],
          e = 3.5,
          E2 = 1.5;
        F.quad(
          [
            [A[0], A[1] + 0.3, -e],
            [B[0], B[1] + 0.3, -E2],
            [B[0], B[1] + 0.3, E2],
            [A[0], A[1] + 0.3, e],
          ],
          n,
          '#1c6f92',
          17,
          [
            [0, 0],
            [l, 0],
            [l, 7],
            [0, 7],
          ],
        );
        F.quad(
          [
            [A[0], A[1] + 0.16, -e],
            [B[0], B[1] + 0.16, -E2],
            [B[0], B[1] + 0.16, E2],
            [A[0], A[1] + 0.16, e],
          ],
          n.map((q) => -q),
          '#2b5f78',
          17,
          [
            [0, 0],
            [0, l],
            [7, l],
            [7, 0],
          ],
        );
        for (const [v, q] of [
          [-e, -E2],
          [0, 0],
          [e, E2],
        ])
          for (const s of [1, -1])
            F.quad(
              [
                [A[0], A[1] - 0.02, v + s * 0.06],
                [B[0], B[1] - 0.35, q + s * 0.06],
                [B[0], B[1] + 0.3, q + s * 0.06],
                [A[0], A[1] + 0.3, v + s * 0.06],
              ],
              [0, 0, s],
              '#117c9e',
              5,
              [
                [0, 0],
                [l, 0],
                [l, 0.5],
                [0, 0.5],
              ],
            );
        F.box(B[0], 0, B[1] - 0.35, 0.14, 0.66, 2 * E2 + 0.12, '#117c9e', { k: 5 });
        F.box(A[0], 0, A[1] - 0.02, 0.14, 0.34, 2 * e + 0.12, '#117c9e', { k: 5 });
        F.box(25.2, 0, -0.1, 1.3, 0.45, 1.3, '#dedbd2', { k: 3, solid: true });
        F.col(25.2, 0, 0.3, 9.6, { w: 0.38, round: true, c: '#117c9e', k: 5 });
        for (const s of [-1, 1]) {
          strip(F, [25.2, 9.8, 0], [13, 6.0, s * 2.8], 0.05, [0, 0.3, s], '#d9dcdc');
          strip(F, [25.2, 9.8, 0], [13, 6.0, s * 2.8], 0.05, [0, -0.3, -s], '#d9dcdc');
        }
        F.box(27.4, 2.6, -0.1, 0.8, 0.4, 0.8, '#efeee8', { k: 3, solid: true });
        F.box(27.4, 2.6, 0.3, 0.09, 7, 0.09, '#efeee8', { k: 5 });
        // the small cone of Hostel 13 on the west side
        cone(F, ...m(-839.5, -201.4), 0, 2.3, 7, { n: 12, glass: 0.42, small: 1 });
        // white kerb with a red pipe rail: north side, the bay in the east, the south edge above the lower yard, the west lobe
        kerb(
          F,
          [
            [-834, -232.2],
            [-822.7, -231.6],
            [-806.8, -234],
            [-795.4, -238],
            [-789.8, -244.3],
            [-787.4, -255],
            [-787.3, -259.5],
          ],
          0.1,
        );
        kerb(
          F,
          [
            [-774.8, -259.5],
            [-774.9, -255],
            [-775.2, -245.5],
            [-774, -239.5],
            [-773.7, -230.6],
            [-778.6, -228.8],
            [-783.3, -219.2],
            [-785.8, -211],
            [-786.4, -208.9],
          ],
          0.1,
        );
        kerb(
          F,
          [
            [-778.1, -186.2],
            [-795.4, -200.4],
            [-792.9, -203.6],
            [-797.7, -202.5],
            [-802, -201.6],
            [-810, -203.6],
            [-818.7, -205.9],
            [-826, -204.8],
            [-832.8, -203.6],
            [-836.9, -199.6],
            [-844, -197.9],
            [-846.7, -195.7],
            [-848.3, -190.9],
          ],
          0.1,
        );
        kerb(
          F,
          [
            [-859.4, -190.9],
            [-856.3, -200.5],
            [-849.8, -208.4],
            [-846, -216],
            [-842.6, -225],
          ],
          0.1,
        );
        // walls that hold the paving where the ground lies lower
        skirt(
          F,
          [
            [-846.6, -195.5],
            [-844, -197.7],
            [-837, -199.4],
            [-833, -203.4],
            [-826, -204.7],
          ],
          0.06,
        );
        skirt(
          F,
          [
            [-802, -201.7],
            [-797.7, -202.4],
            [-792.8, -203.4],
          ],
          0.06,
        );
        skirt(
          F,
          [
            [-859.6, -190.8],
            [-856.5, -200.5],
            [-850, -208],
          ],
          0.06,
        );
        bikes(F, [-847.6, -209], [-844.6, -215.6], 4, 0.1);
        bikes(F, [-831, -206.2], [-823, -207], 6, 0.1);
        // planted triangle beside the cone: its edge stops feet and camera as far as the leaves reach
        F.box(...m(-838, -222.5), 0.1, 5, 0.35, 3.2, '#dcd5c5', { rot: 35, no: 'd' });
        stop(F, ...m(-838, -222.5), -0.2, 5.1, 1.65, 3.3, 35);
        F.on(...m(-838, -222.5), 0.4, 35);
        for (const [a, b, w] of [
          [-1.5, 0.2, 1.6],
          [0.1, -0.3, 1.5],
          [1.5, 0.4, 1.5],
        ])
          F.box(a, b, 0, w, 0.7 + 0.1 * (a > 0), 2.0, '#4a7a34', { k: 'leaf', no: 'd' });
        F.off();
        F.glow(0, 0, 6, 9, 0.8);
        F.unsure('Planting and kerb openings on the plaza: placed after one satellite picture', ...m(-812, -229), 1.6);
        F.person(13.8, 1.0, 0.1, 250, 'b', {
          hub: [13, 0.4],
          say: [
            'Teen hostel, ek mess, ek cone. Yahan koi kho nahi sakta. || Three hostels, one mess, one cone. Nobody can get lost here.',
            'Sunday lunch, phir terrace pe jhapki. Bas yahi plan hai. || Sunday lunch, then a nap on the terrace. That is the whole plan.',
          ],
        });
        F.person(12.2, -0.3, 0.1, 70, 'b', {
          hub: [13, 0.4],
          say: ['Freshie year mein mujhe laga tha cone chimney hai. || In my first year I thought the cone was a chimney.'],
        });
        F.person(6.6, -6.95, MF, 180, 'cook', {
          say: [
            'Plate idhar se uthao, line mein aao. || Take a plate from here and join the line.',
            'Do minute, garam roti aa rahi hai. || Two minutes, hot rotis are coming.',
          ],
        });
        F.person(14.4, 0.97, MF, 180, 'b', {
          seat: 0.45,
          hub: [14.4, 0.3],
          say: [
            'Mess mein aaj kya hai? ...Rehne de, canteen chalte hain. || What is in the mess today? ...Leave it, let us go to the canteen.',
          ],
        });
        F.person(14.4, -0.4, MF, 0, 'g', {
          seat: 0.45,
          hub: [14.4, 0.3],
          say: ['Dal theek hai yaar. Bas dhoondhni padti hai. || The dal is fine, mate. You just have to search for it.'],
        });
      },
    },
    // ==== the east side of the plaza: road mouth with posts, cycle rows and shelters, the paved way to Hostel 14
    {
      id: 'plaza',
      name: 'Hostel Mess',
      b: -1,
      x: -795,
      z: -225,
      yaw: 0,
      y: CY,
      size: 55,
      build(F) {
        const m = (x, z) => F.local(x, z);
        F.stair(...m(-781, -261.4), 0, 11.6, 4.5, -0.24, 0.1, { rise: 0.028, foot: 0.6, k: 'concrete', c: '#a7a298' });
        for (let i = 0; i < 8; i++) F.box(...m(-786.4 + i * 1.53, -256.2), 0.05, 0.11, 0.92, 0.11, '#d9d6cc', { k: 5, solid: true });
        bikes(F, [-824, -230.3], [-807, -232.7], 31, 0.1);
        bikes(F, [-805.4, -232.9], [-796.6, -236.2], 17, 0.1);
        bikes(F, [-794.6, -237.2], [-790.6, -241.8], 12, 0.1);
        shed(F, ...m(-776.2, -234.6), 0.1, 2, 3.9, 8.4);
        bikes(F, [-776.4, -238.4], [-776.1, -230.8], 11, 0.1);
        {
          const [u, v] = m(-780.2, -228.6);
          F.box(u, v, 0.1, 0.75, 1.0, 0.6, '#2f7a52', { k: 5, solid: true });
          F.box(u, v, 0.3, 0.6, 0.62, 0.64, '#c9ccc6', { k: 5, no: 'ud' });
        }
        // long dark cycle shelter beside the paved way, on its own strip above the field
        F.deck([m(-792.8, -203.5), m(-775.6, -189.4), m(-778.3, -186.1), m(-795.5, -200.2)], 0.09, { t: 0.5, k: 'concrete', c: '#a7a298' });
        skirt(
          F,
          [
            [-792.8, -203.5],
            [-795.5, -200.2],
            [-778.3, -186.1],
            [-775.6, -189.4],
          ],
          0.05,
        );
        shed(F, ...m(-785.6, -194.8), 0.1, face_(17.2, 14.1), 3.6, 20.5);
        bikes(F, [-793.6, -201.4], [-777.6, -188.3], 18, 0.1);
        F.unsure('Long cycle shelter as in a panorama of 2017; not clear in the satellite picture of 2026', ...m(-787, -197), 1.7);
        F.unsure('Cycle shelter, posts and bin at this entrance: seen in videos, sizes estimated', ...m(-780, -240), 1.7);
      },
    },
    ...women,
  ],
};
