// The Infinite Corridor (round 2: only what pictures, videos or the map show), its side walks and the octagon with the pool;
// Electrical, the raised link with the open ground below it, Girish Gaitonde, the Seminar Hall, Metallurgy, Civil with
// the café on its roof, Mechanical, Humanities / Aerospace annex and the shed at the east end.
// What nobody could show us is shut and carries an F.unsure note.
import { ground } from '../core.js';
import { addFloor, addBlock, addBody } from '../inside.js';
import { KIND } from '../kit.js';
const { min, max, abs, hypot, round, atan2, sin, cos, PI } = Math,
  DEG = 180 / PI,
  ANG = { S: 0, E: 90, N: 180, W: 270 };
// ---- colours
// the floor: small bricks 20 x 10 cm in running bond, long side across the corridor. The kit's glossy kind 'glazed' if it is there, else its stone bond at a smaller scale
const GB = KIND.glazed !== undefined,
  BK = GB ? KIND.glazed : 2,
  BX = GB ? 1 : 4.5,
  BY = GB ? 1 : 6;
const PAVE = GB ? '#b97254' : '#bb7a60',
  YEL = '#d9b04c',
  GREY = '#7b8276',
  PALE = '#a3a69b',
  CREAM = '#e9e0d0',
  EDGE = '#a9a498',
  STEEL = '#b4b9ba',
  BLUE = '#1f4fa3',
  WALL = '#ece6d8',
  DARK = '#2a3033',
  WEATHER = '#8d9084';
// ground levels (metres above the sea): Electrical, Gaitonde, Seminar Hall, Metallurgy, Civil, Mechanical, Humanities; DECK = floor under the café deck; OCT = floor of the octagon
const EEY = 59.3,
  GGY = 58.4,
  SEY = 57.7,
  MEY = 56.8,
  CVY = 59.7,
  MCY = 56.95,
  HSY = 56,
  DECK = 56.7,
  OCT = 56.62,
  CVF = 0.5;
// =====================================================================================================
// 1. THE CORRIDOR. A line on the map cut into bays of about 3.65 m. s = metres along the line, v = metres to the right of it.
// roof: 'pyr' a low pyramid over every bay (north-south part), 'vault' one long shallow barrel (east-west part), 'flat'
// open: [from,to,side,{plain,len,wd,c}] rails leave a gap there, with a little ramp to the path unless plain (len long, wd wide, middle at c). L left, R right, B both.
// zone: [from,to,kind] where it is not the usual roofed bay: void (road), plain (paving only), bare (paving and rails), deck, fold, none
// free: [from,to] stretches without rails and without the yellow strip. lin: the floor runs straight between its two fixed ends
function line(P, o = {}) {
  const C = [0];
  for (let i = 1; i < P.length; i++) C.push(C[i - 1] + hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]));
  const T = C.at(-1),
    hw = o.hw || 2.5,
    open = o.open || [],
    zone = o.zone || [],
    free = o.free || [];
  const at = (s) => {
    let i = 0;
    while (i < P.length - 2 && s > C[i + 1]) i++;
    const l = C[i + 1] - C[i],
      f = (s - C[i]) / l,
      dx = (P[i + 1][0] - P[i][0]) / l,
      dz = (P[i + 1][1] - P[i][1]) / l;
    return [P[i][0] + dx * f * l, P[i][1] + dz * f * l, dx, dz];
  };
  const M = [
      ...new Set([0, T, ...open.flatMap((q) => [q[0], q[1]]), ...zone.flatMap((q) => [q[0], q[1]])].map((v) => +min(v, T).toFixed(2))),
    ].sort((a, b) => a - b),
    st = [];
  M.forEach((a, i) => {
    const b = M[i + 1];
    if (b === undefined) {
      st.push(a);
      return;
    }
    const n = max(1, round((b - a) / (o.pitch || 3.65)));
    for (let k = 0; k < n; k++) st.push(a + ((b - a) * k) / n);
  });
  const bay = st.slice(0, -1).map((a, i) => {
    const m = (a + st[i + 1]) / 2,
      has = (c) => open.some((q) => q[0] < m && q[1] > m && (q[2] === c || q[2] === 'B'));
    return {
      kind: zone.find((q) => q[0] < m && q[1] > m)?.[2] || 'roof',
      L: has('L'),
      R: has('R'),
      free: free.some((q) => q[0] < m && q[1] > m),
    };
  });
  const side = (s, v) => {
      const [x, z, dx, dz] = at(s);
      return [x - dz * v, z + dx * v];
    },
    high = (s) => max(...[-1, -0.5, 0, 0.5, 1].map((q) => ground(...side(max(0, min(T, s)), q * hw))));
  const near = (s) => {
    let b = 0;
    st.forEach((q, i) => {
      if (abs(q - s) < abs(st[b] - s)) b = i;
    });
    return b;
  };
  // floor height at every column line: a hand above the ground, smoothed, down to the road at its edges
  let H = null;
  const h = () => {
    if (H) return H;
    H = st.map((s) => high(s) + 0.32);
    for (let i = 0; i < bay.length; i++)
      for (const f of [0.25, 0.5, 0.75]) {
        const m = high(st[i] + (st[i + 1] - st[i]) * f) + 0.21,
          a = H[i] * (1 - f) + H[i + 1] * f;
        if (m > a) {
          H[i] += m - a;
          H[i + 1] += m - a;
        }
      }
    for (let k = 0; k < 3; k++) for (let i = 1; i < H.length - 1; i++) H[i] = max(H[i], (H[i - 1] + H[i + 1]) / 2);
    for (const [a, b, y] of o.flat || [])
      st.forEach((s, i) => {
        if (s >= a && s <= b) H[i] = y;
      });
    for (const s of o.low || []) {
      const i = near(s);
      H[i] = high(st[i]) + 0.18;
    }
    for (const [s, f] of o.fix || []) H[near(s)] = f();
    if (o.lin) {
      const a = H[0],
        b = H.at(-1);
      H = H.map((y, i) => (i && i < H.length - 1 ? max(a + ((b - a) * st[i]) / T, high(st[i]) + 0.2) : y));
    }
    return H;
  };
  const hAt = (s) => {
    const q = h();
    let i = 0;
    while (i < st.length - 2 && s > st[i + 1]) i++;
    const f = max(0, min(1, (s - st[i]) / (st[i + 1] - st[i])));
    return q[i] * (1 - f) + q[i + 1] * f;
  };
  const ring = (a, b, w) => {
    const S = [a, ...C.filter((c) => c > a + 1 && c < b - 1), min(b, T)];
    return [...S.flatMap((s) => side(s, -w)), ...S.reverse().flatMap((s) => side(s, w))];
  };
  return { T, hw, st, bay, open, at, side, h, hAt, near, ring, roof: o.roof || 'pyr', col: o.col || GREY };
}
const SPAN = (s, w = 3.65) => [s - w / 2, s + w / 2];
// east-west part: from the west end, through the octagon, over the corner, to Hillside Road. L is north, R is south.
// Rails and the yellow strip only as far as the octagon; from there on trees stand right at its edges
const OX = 275,
  OS = 27.03 + (OX - 215.3) * 1.0009,
  OR = 7;
const MAIN = line(
  [
    [188.3, -43.3],
    [215.3, -44.5],
    [303, -48.3],
    [343, -50.1],
    [347.4, -50.3],
    [425.3, -53.7],
    [455.9, -55.4],
    [527.8, -58.3],
    [571.2, -60.2],
  ],
  {
    roof: 'vault',
    col: PALE,
    open: [
      [...SPAN(27), 'L'],
      [69, 76.2, 'L', { wd: 6, c: 72, len: 2.5 }],
      [72.6, 76.2, 'R', { len: 5 }],
      [112.5, 117.1, 'R', { plain: 1 }],
      [153, 157.1, 'L', { plain: 1 }],
      [...SPAN(230.5), 'L', { plain: 1 }],
      [157.1, 161.2, 'R', { plain: 1 }],
      [234.7, 239.7, 'R', { plain: 1 }],
      [...SPAN(267.9), 'L', { plain: 1 }],
    ],
    zone: [
      [0, 10.9, 'bare'],
      [OS - OR, OS + OR, 'none'],
      [377.6, 379.4, 'plain'],
      [379.4, 400, 'void'],
    ],
    free: [[OS, 400]],
    low: [0, 379.4],
    flat: [[OS - OR - 0.1, OS + OR + 0.1, OCT]],
  },
);
// north-south part: from the corner to the Physics end. L is east, R is west. Between z 21 and 47 stands the motto arch (another builder): paving only.
// Under the café deck (z 266..278) there is no roof, and the floor is level with the lecture halls from z 262 to 282
const LONG = line(
  [
    [425.3, -53.7],
    [427.3, -17.1],
    [429.3, 26.9],
    [429.4, 28.9],
    [429.7, 36.7],
    [430.9, 61.1],
    [431.5, 75],
    [431.9, 83],
    [433.3, 115],
    [434.5, 141.4],
    [435.3, 158.8],
    [436.7, 188.4],
    [437.1, 197.7],
    [438.2, 221.6],
    [439, 238.9],
    [440.6, 273.6],
    [442.3, 309.5],
    [444.5, 358.5],
  ],
  {
    open: [
      [...SPAN(37.4), 'R', { plain: 1 }],
      [...SPAN(114.9), 'R', { plain: 1 }],
      [...SPAN(128.8), 'L'],
      [...SPAN(136.8), 'R'],
      [...SPAN(168.9), 'L'],
      [...SPAN(195.3), 'B', { plain: 1 }],
      [...SPAN(212.7), 'R'],
      [...SPAN(235.4), 'R', { plain: 1 }],
      [...SPAN(242.4), 'L'],
      [...SPAN(251.7), 'R'],
      [267.2, 270.8, 'L', { plain: 1 }],
      [...SPAN(275.6), 'R', { plain: 1 }],
      [...SPAN(292.9), 'L'],
      [316.6, 335.4, 'B', { plain: 1 }],
      [...SPAN(363.6), 'L'],
    ],
    zone: [
      [0, 2.5, 'none'],
      [74.2, 77.4, 'plain'],
      [77.4, 94.7, 'void'],
      [94.7, 101.4, 'plain'],
      [320.2, 331.8, 'deck'],
      [395.6, 406.4, 'fold'],
      [406.4, 408.6, 'bare'],
      [408.6, 420, 'void'],
    ],
    low: [77.4, 94.7, 408.6],
    flat: [[316, 336.1, DECK]],
    fix: [[2.5, () => MAIN.hAt(237.2)]],
  },
);
// roofed side walks to Mechanical, Civil, Electrical and Metallurgy; an open paved one to the Seminar Hall
const walk = (s, end, y, o = {}) =>
  line([LONG.side(s, 2.5), end], {
    hw: 1.85,
    lin: true,
    fix: [
      [0, () => LONG.hAt(s)],
      [99, () => y],
    ],
    ...o,
  });
const MCW = walk(37.4, [399.75, -15.5], MCY + 0.25),
  CVW = walk(114.9, [408.55, 62.1], CVY + CVF),
  EEW = walk(195.3, [411.15, 142.2], EEY + 0.25, { roof: 'flat', hw: 2 }),
  MEW = walk(275.6, [415.75, 222.35], MEY + 0.25);
const SEW = line([LONG.side(235.4, 2.5), [431.5, 181.35]], {
  hw: 1.3,
  pitch: 3,
  zone: [[0, 99, 'plain']],
  fix: [
    [0, () => LONG.hAt(235.4)],
    [99, () => SEY + 0.2],
  ],
});
// draws bays i0..i1 of a line inside the frame F
const VAULT = (v) => 3.28 - 0.42 * v * v,
  VS = [-1, -0.55, 0, 0.55, 1]; // the long barrel: height of the ceiling over the floor; v from -1 to 1
function draw(F, ln, i0, i1) {
  const h = ln.h(),
    w = ln.hw,
    Y = F.y,
    st = ln.st,
    cv = w - 0.4,
    small = w < 2,
    tiny = w < 1.5,
    RK = ln.roof,
    CL = ln.col,
    last = st.length - 1,
    roofy = (k) => k === 'roof';
  const pt = (s, v, y) => {
      const a = F.local(...ln.side(s, v));
      return [a[0], y, a[1]];
    },
    at = (i, v) => F.local(...ln.side(st[i], v));
  // a strip along bay i between two points of the cross-section, (v0,y0) and (v1,y1) over the floor
  const strip = (i, v0, y0, v1, y1, n, c, k, fs = 1, fv = 1) => {
    const a = at(i, v0),
      b = at(i + 1, v0),
      d = at(i + 1, v1),
      e = at(i, v1),
      p = h[i] - Y,
      q = h[i + 1] - Y,
      l = hypot(v1 - v0, y1 - y0),
      t0 = abs(y1 - y0) < 0.01 ? v0 : 0;
    F.quad(
      [
        [a[0], p + y0, a[1]],
        [b[0], q + y0, b[1]],
        [d[0], q + y1, d[1]],
        [e[0], p + y1, e[1]],
      ],
      n,
      c,
      k,
      [
        [t0 * fv, st[i] * fs],
        [t0 * fv, st[i + 1] * fs],
        [(t0 + l) * fv, st[i + 1] * fs],
        [(t0 + l) * fv, st[i] * fs],
      ],
    );
  };
  // the open end of the barrel or of the flat roof
  const cap = (i, d) => {
    const V = RK === 'vault' ? [-w - 0.55, ...VS.map((v) => v * cv), w + 0.55] : [-w - 0.2, w + 0.2],
      B = (v) => (RK === 'flat' || abs(v) > cv ? 2.86 : VAULT(v / cv)),
      T = (v) => (RK === 'flat' ? 3.08 : 3.62 - (0.55 * abs(v)) / (w + 0.55)),
      y = h[i] - Y;
    for (let j = 0; j < V.length - 1; j++) {
      const a = V[j],
        b = V[j + 1],
        p = at(i, a),
        q = at(i, b);
      F.quad(
        [
          [p[0], y + B(a), p[1]],
          [q[0], y + B(b), q[1]],
          [q[0], y + T(b), q[1]],
          [p[0], y + T(a), p[1]],
        ],
        [d, 0, 0],
        CREAM,
        3,
        [
          [a, 0],
          [b, 0],
          [b, 0.4],
          [a, 0.4],
        ],
      );
    }
  };
  // what the camera must not cross: the roof over a bay, in short pieces where the floor climbs
  const lid = (i, w, a, b) => {
    const n = min(8, max(1, Math.ceil(abs(h[i + 1] - h[i]) / 0.12)));
    for (let j = 0; j < n; j++) {
      const f = (j + 0.5) / n,
        [x, z, dx, dz] = ln.at(st[i] + (st[i + 1] - st[i]) * f),
        y = h[i] + (h[i + 1] - h[i]) * f;
      addBlock({ x, z, hw: w, hl: (st[i + 1] - st[i]) / n / 2, s: dx, c: dz, y0: y + a, y1: y + b });
    }
  };
  for (let i = i0; i < i1; i++) {
    const b = ln.bay[i],
      k = b.kind;
    if (k === 'void' || k === 'none') continue;
    const [x0, z0, dx, dz] = ln.at(st[i]),
      [x1, z1] = ln.at(st[i + 1]),
      L = st[i + 1] - st[i],
      rise = h[i + 1] - h[i],
      up = rise >= 0 ? 1 : -1,
      X = (x0 + x1) / 2,
      Z = (z0 + z1) / 2,
      steep = abs(rise) / L > 0.09 && w > 2.4 && !b.free,
      p = h[i] - Y,
      q = h[i + 1] - Y,
      mid = (p + q) / 2;
    // floor: glossy brick pavers, a yellow strip for blind walkers, pale concrete edges. Where the hill is steep, broad steps
    const E = { x: X, z: Z, hw: w + 0.02, hl: L / 2 + 0.03, s: dx * up, c: dz * up, y: min(h[i], h[i + 1]) };
    if (abs(rise) > 0.004) {
      const n = steep ? max(1, round(abs(rise) / 0.15)) : 40;
      Object.assign(E, { k: abs(rise), n, run: L / n, rise: abs(rise) / n });
    }
    addFloor(E);
    if (steep) {
      const n = E.n,
        r = abs(rise) / n,
        P = (f, v) => {
          const a = at(i, v),
            c = at(i + 1, v);
          return [a[0] + (c[0] - a[0]) * f, a[1] + (c[1] - a[1]) * f];
        };
      for (let j = 0; j < n; j++) {
        const f0 = up > 0 ? j / n : 1 - (j + 1) / n,
          f1 = f0 + 1 / n,
          y = min(p, q) + (j + 1) * r,
          A = P(f0, -w),
          B = P(f1, -w),
          C = P(f1, w),
          D = P(f0, w),
          fr = up > 0 ? [A, D] : [B, C];
        F.quad(
          [
            [A[0], y, A[1]],
            [B[0], y, B[1]],
            [C[0], y, C[1]],
            [D[0], y, D[1]],
          ],
          [0, 1, 0],
          PAVE,
          BK,
          [
            [0, ((j * L) / n) * BY],
            [0, (((j + 1) * L) / n) * BY],
            [w * 2 * BX, (((j + 1) * L) / n) * BY],
            [w * 2 * BX, ((j * L) / n) * BY],
          ],
        );
        const a = P(f0, -0.15),
          b_ = P(f1, -0.15),
          c_ = P(f1, 0.15),
          d_ = P(f0, 0.15);
        F.quad(
          [
            [a[0], y + 0.012, a[1]],
            [b_[0], y + 0.012, b_[1]],
            [c_[0], y + 0.012, c_[1]],
            [d_[0], y + 0.012, d_[1]],
          ],
          [0, 1, 0],
          YEL,
          1,
          [
            [0, 0],
            [0, 2],
            [0.9, 2],
            [0.9, 0],
          ],
        );
        F.quad(
          [
            [fr[0][0], y - r, fr[0][1]],
            [fr[1][0], y - r, fr[1][1]],
            [fr[1][0], y, fr[1][1]],
            [fr[0][0], y, fr[0][1]],
          ],
          [-up, 0, 0],
          EDGE,
          3,
          [
            [0, 0],
            [2 * w, 0],
            [2 * w, r],
            [0, r],
          ],
        );
      }
      for (const s of [-1, 1]) {
        strip(i, s * w, 0.17, s * w, -1.3, [0, 0, s], EDGE, 3);
        strip(i, s * (w - 0.18), 0.17, s * w, 0.17, [0, 1, 0], EDGE, 3);
        strip(i, s * (w - 0.18), 0.17, s * (w - 0.18), -0.2, [0, 0, -s], EDGE, 3);
      }
    } else {
      strip(i, -w, 0, w, 0, [0, 1, 0], tiny ? '#a8a294' : PAVE, tiny ? 1 : BK, tiny ? 1 : BY, tiny ? 1 : BX);
      if (!tiny && !b.free) strip(i, -0.15, 0.012, 0.15, 0.012, [0, 1, 0], YEL, 1, 3, 3);
      for (const s of [-1, 1]) strip(i, s * w, 0, s * w, -1.3, [0, 0, s], EDGE, 3);
      if (!tiny)
        F.detail(() => {
          for (const s of [-1, 1]) strip(i, s * w, 0.008, s * (w - 0.2), 0.008, [0, 1, 0], EDGE, 3);
        });
    }
    if (k === 'roof') {
      // the two long beams on the columns
      for (const s of [-1, 1]) {
        strip(i, s * (cv + 0.15), 2.52, s * (cv + 0.15), 2.9, [0, 0, s], CL, 3);
        strip(i, s * (cv - 0.15), 2.52, s * (cv - 0.15), 2.9, [0, 0, -s], CL, 3);
        strip(i, s * (cv - 0.15), 2.52, s * (cv + 0.15), 2.52, [0, -1, 0], CL, 0);
      }
      if (RK === 'pyr') {
        // a low pyramid: four cream faces inside, weathered grey ones outside, peak over the middle of the bay
        const m = (st[i] + st[i + 1]) / 2,
          rw = cv + 0.13,
          tri = (a, b, c, n, col, kk) =>
            F.quad([a, b, c, c], n, col, kk, [
              [0, 0],
              [L, 0],
              [L / 2, 2],
              [L / 2, 2],
            ]);
        for (const [wi, yb, ya, d, col, kk] of [
          [cv - 0.1, 2.86, 3.62, -1, CREAM, 0],
          [rw, 2.9, 3.95, 1, WEATHER, 3],
        ]) {
          const A = pt(st[i], -wi, p + yb),
            B = pt(st[i], wi, p + yb),
            C = pt(st[i + 1], wi, q + yb),
            D = pt(st[i + 1], -wi, q + yb),
            O = pt(m, 0, mid + ya),
            r = (ya - yb) / (L / 2),
            t = (ya - yb) / wi;
          tri(A, B, O, [-r * d, d, 0], col, kk);
          tri(C, D, O, [r * d, d, 0], col, kk);
          tri(B, C, O, [0, d, t * d], col, kk);
          tri(D, A, O, [0, d, -t * d], col, kk);
        }
        lid(i, w, 3.05, 3.5);
      } else if (RK === 'vault') {
        for (let j = 0; j < 4; j++)
          strip(i, VS[j] * cv, VAULT(VS[j]), VS[j + 1] * cv, VAULT(VS[j + 1]), [0, -1, -(VS[j] + VS[j + 1]) * 0.17], CREAM, 0);
        for (const s of [-1, 1]) {
          const e = w + 0.55;
          strip(i, s * (cv + 0.15), 2.9, s * e, 2.9, [0, -1, 0], CREAM, 0);
          strip(i, s * e, 2.9, s * e, 3.07, [0, 0, s], CREAM, 3);
          strip(i, s * e, 3.07, 0, 3.62, [0, 1, s * 0.18], '#a39f94', 3);
        }
        lid(i, w + 0.5, 2.98, 3.4);
      } else {
        const e = w + 0.2;
        strip(i, -e, 2.88, e, 2.88, [0, -1, 0], CREAM, 0);
        strip(i, -e, 3.08, e, 3.08, [0, 1, 0], '#c4b7a0', 3);
        for (const s of [-1, 1]) strip(i, s * e, 2.88, s * e, 3.08, [0, 0, s], '#cbbda4', 3);
        lid(i, w + 0.2, 2.9, 3.08);
      }
      if (i % 2 === 0) {
        const a = F.local(...ln.side(RK === 'pyr' ? st[i] + 0.02 : (st[i] + st[i + 1]) / 2, 0));
        F.tube(a[0], a[1], RK === 'pyr' ? p + 2.49 : mid + (RK === 'vault' ? 3.25 : 2.87), 'E', { r: 7.5, p: 0.55 });
      }
    }
    if (k === 'fold') {
      // the south end: folded bays that open like paper cones towards the road
      const m = (st[i] + st[i + 1]) / 2,
        W = 3.2,
        N = 2.6,
        Q = (s, v) => F.local(...ln.side(s, v)),
        y = mid,
        lo = 2.75;
      for (const [e, d] of [
        [st[i], -1],
        [st[i + 1], 1],
      ])
        for (const s of [-1, 1]) {
          const V = [
            [Q(e, 0), lo],
            [Q(e, s * N), lo],
            [Q(m, s * W), 4.2],
            [Q(m, 0), 3.35],
          ];
          for (const [g, n] of [
            [0, -1],
            [0.14, 1],
          ])
            F.quad(
              V.map(([a, t]) => [a[0], y + t + g, a[1]]),
              [d * 0.35 * n, n * 0.9, 0],
              n < 0 ? CREAM : WEATHER,
              n < 0 ? 0 : 3,
              V.map(([a]) => a),
            );
          F.quad(
            [
              [V[1], 0],
              [V[2], 0],
              [V[2], 0.3],
              [V[1], 0.3],
            ].map(([[a, t], g]) => [a[0], y + t + g - 0.08, a[1]]),
            [0, 0, s],
            GREY,
            3,
            [
              [0, 0],
              [2, 0],
              [2, 0.3],
              [0, 0.3],
            ],
          );
        }
      const a = Q(m, 0);
      F.tube(a[0], a[1], y + 3.3, 'E', { r: 7 });
      addBlock({ x: X, z: Z, hw: 3, hl: L / 2, s: dx, c: dz, y0: h[i] + 3.1, y1: h[i] + 3.7 });
    }
    // rails: three steel tubes with one post in the middle of the bay
    if (k !== 'deck' && k !== 'plain' && !b.free)
      for (const s of [-1, 1]) {
        if (s < 0 ? b.L : b.R) continue;
        const v = s * (w - 0.27),
          [X_, Z_] = ln.side((st[i] + st[i + 1]) / 2, v);
        addBody(X_, Z_, 0.1, L, atan2(dx, dz), min(h[i], h[i + 1]), max(h[i], h[i + 1]) + 0.98, Y);
        F.detail(() => {
          for (const y of [0.32, 0.62, 0.92]) {
            strip(i, v - 0.025, y + 0.05, v + 0.025, y + 0.05, [0, 1, 0], STEEL, 5);
            for (const e of [-1, 1]) strip(i, v + e * 0.025, y, v + e * 0.025, y + 0.05, [0, 0, e], STEEL, 5);
          }
          const a = F.local(X_, Z_);
          F.box(a[0], a[1], mid, 0.05, 0.95, 0.05, STEEL, { k: 5, no: 'ud' });
        });
      }
  }
  // columns, cross beams (north-south part and its walks) and the ends of the roof
  for (let i = i0; i <= (i1 === last ? last : i1 - 1); i++) {
    const a = ln.bay[i - 1]?.kind,
      b = ln.bay[i]?.kind,
      y = h[i] - Y;
    if (![a, b].some((k) => k === 'roof' || k === 'fold')) continue;
    if (!(ln.hw < 2.4 && (i === 0 || i === last)) && !(ln === LONG && st[i] < 3))
      for (const s of [-1, 1]) {
        const [u, v] = at(i, s * cv);
        F.box(u, v, y - 0.05, small ? 0.34 : 0.42, 2.6, 0.3, CL, { k: 3, solid: true, block: true, no: 'ud' });
      }
    if (RK !== 'pyr') {
      if (roofy(a) !== roofy(b)) cap(i, roofy(b) ? -1 : 1);
    } else {
      const c = cv - 0.15;
      for (const d of [-1, 1]) {
        const A = pt(st[i] + d * 0.13, -c, y + 2.5),
          B = pt(st[i] + d * 0.13, c, y + 2.5);
        F.quad([A, B, [B[0], y + 2.88, B[2]], [A[0], y + 2.88, A[2]]], [d, 0, 0], CREAM, 0, [
          [0, 0],
          [2 * c, 0],
          [2 * c, 0.4],
          [0, 0.4],
        ]);
      }
      const A = pt(st[i] - 0.13, -c, y + 2.5),
        B = pt(st[i] - 0.13, c, y + 2.5),
        C = pt(st[i] + 0.13, c, y + 2.5),
        D = pt(st[i] + 0.13, -c, y + 2.5);
      F.quad([A, B, C, D], [0, -1, 0], CREAM, 0, [
        [0, 0],
        [2 * c, 0],
        [2 * c, 0.3],
        [0, 0.3],
      ]);
    }
  }
  // little ramps where a footpath joins
  for (const [a, b, sd, q = {}] of ln.open) {
    const s = q.c || (a + b) / 2;
    if (s < st[i0] || s >= st[i1] || q.plain) continue;
    for (const e of sd === 'B' ? [-1, 1] : [sd === 'L' ? -1 : 1]) wedge(F, ln, s, e, q.len || 1.6, q.wd || b - a - 0.7);
  }
}
// a sloping slab from the edge of the corridor down to the path, or to a given height
function wedge(F, ln, s, e, len, wd, yb) {
  const y0 = ln.hAt(s),
    w = ln.hw,
    [ax, az] = ln.side(s, e * w),
    [bx, bz] = ln.side(s, e * (w + len)),
    [, , dx, dz] = ln.at(s),
    y1 = yb ?? min(y0, max(...[-0.5, 0, 0.5].map((q) => ground(bx + dx * wd * q, bz + dz * wd * q))) + 0.17),
    r = y0 - y1;
  const P = (x, z, q) => F.local(x + ((dx * wd) / 2) * q, z + ((dz * wd) / 2) * q),
    A = P(ax, az, -1),
    B = P(ax, az, 1),
    C = P(bx, bz, 1),
    D = P(bx, bz, -1),
    Y = F.y,
    ux = (ax - bx) / len,
    uz = (az - bz) / len,
    up = r >= 0 ? 1 : -1;
  F.quad(
    [
      [A[0], y0 - Y, A[1]],
      [B[0], y0 - Y, B[1]],
      [C[0], y1 - Y, C[1]],
      [D[0], y1 - Y, D[1]],
    ],
    [0, 1, 0],
    EDGE,
    3,
    [
      [0, 0],
      [wd, 0],
      [wd, len],
      [0, len],
    ],
  );
  for (const [p, q, n] of [
    [A, D, -1],
    [B, C, 1],
  ])
    F.quad(
      [
        [p[0], y0 - Y - 1.2, p[1]],
        [q[0], y1 - Y - 1.2, q[1]],
        [q[0], y1 - Y, q[1]],
        [p[0], y0 - Y, p[1]],
      ],
      [n, 0, 0],
      EDGE,
      3,
      [
        [0, 0],
        [len, 0],
        [len, 1.2],
        [0, 1.2],
      ],
    );
  F.quad(
    [
      [D[0], y1 - Y - 1, D[1]],
      [C[0], y1 - Y - 1, C[1]],
      [C[0], y1 - Y, C[1]],
      [D[0], y1 - Y, D[1]],
    ],
    [0, 0, e],
    EDGE,
    3,
    [
      [0, 0],
      [wd, 0],
      [wd, 1],
      [0, 1],
    ],
  );
  const E = { x: (ax + bx) / 2, z: (az + bz) / 2, hw: wd / 2, hl: len / 2 + 0.03, s: ux * up, c: uz * up, y: min(y0, y1) };
  if (abs(r) > 0.004) Object.assign(E, { k: abs(r), n: 30, run: len / 30, rise: abs(r) / 30 });
  addFloor(E);
}
// paving beside the corridor under the café deck, out to the stone aprons of the lecture halls (x 435.5 and 443.5)
function apron(F) {
  const e = (z, v) => LONG.side(320.2 + (z - 266.2) * 1.001, v),
    o = { k: 'paver', c: '#a98f7a', t: 1.2, edge: EDGE, no: 'd' };
  F.deck(
    [[435.5, 264.5], e(264.5, 2.49), e(272, 2.49), e(279.5, 2.49), [435.5, 279.5]].map((p) => F.local(...p)),
    DECK - F.y,
    o,
  );
  F.deck(
    [e(264.5, -2.49), [443.5, 264.5], [443.5, 279.5], e(279.5, -2.49), e(272, -2.49)].map((p) => F.local(...p)),
    DECK - F.y,
    o,
  );
  // yellow strips cross in the middle
  F.detail(() => {
    const [a, b] = [
        [435.6, 272],
        [443.4, 272],
      ].map((p) => F.local(...p)),
      y = DECK - F.y + 0.016;
    F.quad(
      [
        [a[0] - 0.15, y, a[1]],
        [a[0] + 0.15, y, a[1]],
        [b[0] + 0.15, y, b[1]],
        [b[0] - 0.15, y, b[1]],
      ],
      [0, 1, 0],
      YEL,
      1,
      [
        [0, 0],
        [0.9, 0],
        [0.9, 24],
        [0, 24],
      ],
    );
  });
}
// the yellow strip turns off to a side walk
const turn = (F, s) =>
  F.detail(() => {
    const y = LONG.hAt(s) - F.y + 0.018,
      [a, b] = [LONG.side(s, 0.1), LONG.side(s, 2.6)].map((p) => F.local(...p));
    F.quad(
      [
        [a[0] - 0.15, y, a[1]],
        [a[0] + 0.15, y, a[1]],
        [b[0] + 0.15, y, b[1]],
        [b[0] - 0.15, y, b[1]],
      ],
      [0, 1, 0],
      YEL,
      1,
      [
        [0, 0],
        [0.9, 0],
        [0.9, 7],
        [0, 7],
      ],
    );
  });
// a light walk under a bent sheet roof on steel posts, along a footpath: posts and roof only
function arcade(F, A, B, o = {}) {
  const L = hypot(B[0] - A[0], B[1] - A[1]),
    n = round(L / 3),
    dx = (B[0] - A[0]) / L,
    dz = (B[1] - A[1]) / L,
    w = 1.35,
    y = (i) => (o.y ? o.y(i / n) : ground(A[0] + (dx * L * i) / n, A[1] + (dz * L * i) / n) + 0.16) - F.y,
    p = (i, v) => F.local(A[0] + (dx * L * i) / n - dz * v, A[1] + (dz * L * i) / n + dx * v),
    V = [-1, -0.6, 0, 0.6, 1],
    R = (v) => 3.15 - 0.6 * v * v,
    e = w + 0.3;
  for (let i = 0; i <= n; i++)
    for (const s of [-1, 1]) {
      const a = p(i, s * w);
      F.box(a[0], a[1], y(i) - 0.4, 0.1, 2.95, 0.1, o.post, { k: 5, no: 'ud', solid: true });
    }
  for (let i = 0; i < n; i++)
    for (let j = 0; j < 4; j++) {
      const a = p(i, V[j] * e),
        b = p(i + 1, V[j] * e),
        c = p(i + 1, V[j + 1] * e),
        d = p(i, V[j + 1] * e),
        m = (V[j] + V[j + 1]) * 0.5,
        q = (g) => [
          [a[0], y(i) + R(V[j]) + g, a[1]],
          [b[0], y(i + 1) + R(V[j]) + g, b[1]],
          [c[0], y(i + 1) + R(V[j + 1]) + g, c[1]],
          [d[0], y(i) + R(V[j + 1]) + g, d[1]],
        ],
        u = [
          [V[j] * e, 0],
          [V[j] * e, 3],
          [V[j + 1] * e, 3],
          [V[j + 1] * e, 0],
        ];
      F.quad(q(0.03), [0, 1, m], o.roof, 17, u);
      F.quad(q(0), [0, -1, -m], o.under || o.roof, 17, u);
    }
}
// ---- blue signs under the cross beams. One plate per name; the arrow is its own little plate, so names are shared. Hindi only where it was read on the plate
const NAMES = {
  phy: 'भौतिकी\nPhysics',
  che: 'रासायनिक अभियांत्रिकी\nChemical Engineering',
  chy: 'रसायन विज्ञान\nChemistry',
  bio: 'जैवविज्ञान एवं जैवअभियांत्रिकी\nBiosciences & Bioengineering',
  l2: 'व्याख्यान कक्ष संकुल - एल 2\nLecture Hall Complex - L 2',
  l3: 'व्याख्यान कक्ष संकुल - एल 3\nLecture Hall Complex - L 3',
  mems: 'धातुकर्म अभियांत्रिकी एवं पदार्थ विज्ञान\nMetallurgical Engineering & Materials Science',
  aero: 'Aerospace Engineering (Annex)',
  ee: 'विद्युत अभियांत्रिकी\nElectrical Engineering',
  eea: 'विद्युत अभियांत्रिकी (एनेक्स)\nElectrical Engineering (Annex)',
  esc: 'Earth Sciences',
  vm: 'विक्टर मेनेज़ेस कन्वेंशन सेंटर\nVictor Menezes Convention Centre',
  civ: 'सिविल अभियांत्रिकी\nCivil Engineering',
  mech: 'यांत्रिकी अभियांत्रिकी\nMechanical Engineering',
  main: 'Main Building',
  design: 'School of Design',
  lib: 'Central Library',
  can: 'Staff Canteen',
  saif: 'SAIF\nSophisticated Analytical Instrument Facility',
  math: 'गणित\nMathematics',
  dean: 'Dean\n(Educational Outreach)',
  csre: 'संसाधन अभियांत्रिकी अध्ययन केंद्र\nCentre of Studies in\nResources Engineering (CSRE)',
  sysc: 'Systems and Control Engineering\n(SysCon)',
  cdeep: 'Centre for Distance Engineering\nEducation Program (CDEEP)',
  ctara: 'CTARA',
  adcps: 'Ashank Desai Centre\nfor Policy Studies',
  tink: "Tinkerers' Laboratory",
};
// [line, s, name on the right hand (west, south), name on the left hand (east, north)]; two names: two plates, one under the other
const SIGNS = [
  [LONG, 383.6, null, 'chy'],
  [LONG, 380, 'phy', 'che'],
  [LONG, 361.8, null, 'bio'],
  [LONG, 331.8, 'l2', 'l3'],
  [LONG, 320.2, 'l2', 'l3'],
  [LONG, 277.4, 'mems', null],
  [LONG, 263.5, 'mems', 'aero'],
  [LONG, 240.6, null, 'esc'],
  [LONG, 197.1, 'ee', 'eea'],
  [LONG, 167.1, null, 'csre'],
  [LONG, 141.5, null, 'vm'],
  [LONG, 113.1, 'civ', null],
  [LONG, 70.5, 'main', 'design'],
  [LONG, 35.6, 'mech', null],
  [MAIN, 14.5, 'can', null],
  [MAIN, 34, 'main', 'lib'],
  [MAIN, 76.2, null, 'sysc'],
  [MAIN, 69, null, 'saif'],
  [MAIN, 112.5, null, ['math', 'dean']],
  [MAIN, 117.1, null, 'cdeep'],
  [MAIN, 136.5, null, ['ctara', 'adcps']],
  [MAIN, 197.5, null, 'tink'],
];
function signs(F, ln, i0, i1) {
  for (const [l, s0, W, E] of SIGNS) {
    if (l !== ln || s0 < ln.st[i0] || s0 >= ln.st[i1]) continue;
    const s = ln.st[ln.near(s0)],
      y = ln.hAt(s) - F.y + 2.12;
    for (const [e, K] of [
      [1, W],
      [-1, E],
    ])
      [K || []].flat().forEach((k, j, Q) => {
        const [u, v] = F.local(...ln.side(s, e * 1.06)),
          h = Q.length > 1 ? 0.28 : 0.33,
          yy = y + (Q.length > 1 ? 0.05 - j * 0.33 : 0);
        for (const d of [1, -1]) {
          const o = 0.05 * d,
            a = d > 0 ? 'E' : 'W';
          F.sign(NAMES[k], u + o, v - e * 0.13, yy, 1.35, h, a, { bg: BLUE, rim: '#e8e8e4' });
          F.sign(e > 0 === d > 0 ? '←' : '→', u + o, v + e * 0.7, yy, 0.26, h, a, { bg: BLUE, rim: '#e8e8e4' });
        }
      });
  }
}
// people who walk here
const FOLK = [
  [
    LONG,
    24,
    0.9,
    'W',
    'b',
    [
      '@14-14.5 Bhai, lab do baje thi. Abhi do baj gaye. Chalte chalte baat karo. || The lab was at two. It is past two now. Talk while we walk.',
    ],
  ],
  [LONG, 69, -1.1, 'E', 'guard'],
  [
    LONG,
    151,
    0.5,
    120,
    'g',
    ['Naam infinite hai, par meri attendance toh finite hi rahi. || The name is infinite, but my attendance stayed finite.'],
  ],
  [
    LONG,
    223.6,
    -0.6,
    30,
    'p',
    ['Baarish mein answer sheets lekar main isi raaste se {jaata|jaati} hoon. || In the rain I take this way with the answer sheets.'],
  ],
  [
    LONG,
    285,
    0.8,
    'E',
    'b',
    [
      'Thesis ke teen chapter isi corridor mein soche. Likha ek bhi nahi. || I thought up three chapters of my thesis in this corridor. I have not written one.',
    ],
  ],
  [
    MAIN,
    150,
    -0.9,
    60,
    'g',
    ['Main lamba raasta {leta|leti} hoon. Is taraf bheed kam hai. || I take the long way. There are fewer people on this side.'],
  ],
];
function life(F, ln, i0, i1) {
  for (const [l, s, v, d, w, say] of FOLK)
    if (l === ln && s >= ln.st[i0] && s < ln.st[i1]) {
      const [a, b] = F.local(...ln.side(s, v));
      F.person(a, b, ln.hAt(s) - F.y, d, w, say ? { say } : {});
    }
}
// cut the lines into parts of about 58 m, each with its own frame. ys: frame heights
const PARTS = [];
function cut(ln, id, name, ys, extra) {
  const n = ys.length;
  let i0 = 0;
  ys.forEach((y, k) => {
    const i1 = k === n - 1 ? ln.st.length - 1 : ln.near((ln.T * (k + 1)) / n),
      a = i0,
      s0 = ln.st[a],
      s1 = ln.st[i1],
      [x, z, dx, dz] = ln.at((s0 + s1) / 2);
    PARTS.push({
      id: id + (k + 1),
      name,
      b: -1,
      x,
      z,
      yaw: atan2(-dz, dx) * DEG,
      y,
      size: max(12, (s1 - s0) / 2 + 4),
      build(F) {
        draw(F, ln, a, i1);
        signs(F, ln, a, i1);
        if (ln.hw > 2.4) life(F, ln, a, i1);
        extra?.(F, (s) => s >= s0 && s < s1);
      },
    });
    i0 = i1;
  });
}
const note = (F, ln, s, v, t, y = 1.7) => {
  const [a, b] = F.local(...ln.side(s, v));
  F.unsure(t, a, b, ln.hAt(s) - F.y + y);
};
// north walks off the east-west part: to Mathematics, and the one at the corner
const MTW = line([MAIN.side(114.8, -2.5), [302.25, -66.35]], { hw: 1.2, zone: [[0, 99, 'plain']], fix: [[0, () => MAIN.hAt(114.8)]] }),
  NOW = line([MAIN.side(230.5, -2.5), [418.2, -72]], { hw: 1.2, zone: [[0, 99, 'plain']], fix: [[0, () => MAIN.hAt(230.5)]] }),
  TNW = line([MAIN.side(182, -2.5), [369.6, -62.1]], { hw: 1.2, zone: [[0, 99, 'plain']], fix: [[0, () => MAIN.hAt(182)]] });
// what stands at the two openings west of the octagon: a drain grating to the library road, the black canteen sign on its pillar
function openings(F) {
  const y = MAIN.hAt(72) - F.y;
  // from the foot of the ramp on: concrete laid on the slope, down to the asphalt of the library road (its end is at z -53.5)
  {
    const X = [257.2, 259.2, 261.2, 263.2],
      ZZ = [-51.2, -52.6, -54],
      g = (x, z) => max(ground(x, z), ground(x - 0.5, z), ground(x + 0.5, z)) + 0.15;
    for (let i = 0; i < 3; i++)
      for (let j = 0; j < 2; j++) {
        const [a, b, c, d] = [X[i], X[i + 1], ZZ[j], ZZ[j + 1]],
          P = [
            [a, c],
            [b, c],
            [b, d],
            [a, d],
          ].map(([x, z]) => [...F.local(x, z), g(x, z)]),
          n = (P[0][2] + P[1][2]) / 2,
          m = (P[2][2] + P[3][2]) / 2,
          k = abs(n - m);
        F.quad(
          P.map((p) => [p[0], p[2] - F.y, p[1]]),
          [0, 1, 0],
          EDGE,
          3,
          [
            [a, c],
            [b, c],
            [b, d],
            [a, d],
          ],
        );
        const e = { x: (a + b) / 2, z: (c + d) / 2, hw: 1.02, hl: 0.72, s: 0, c: n >= m ? 1 : -1, y: min(n, m) };
        if (k > 0.004) Object.assign(e, { k, n: 10, run: 0.14, rise: k / 10 });
        addFloor(e);
      }
    const p = F.local(257.2, -54),
      q = F.local(263.2, -51.2);
    F.paved?.(...p, ...q);
  }
  F.detail(() => {
    const P = [
      [69.2, -2.46],
      [74.3, -2.46],
      [74.3, -2.12],
      [69.2, -2.12],
    ].map((p) => F.local(...MAIN.side(...p)));
    F.quad(
      P.map((p) => [p[0], y + 0.014, p[1]]),
      [0, 1, 0],
      '#3c3f40',
      12,
      [
        [0, 0.1],
        [5.1, 0.1],
        [5.1, 0.9],
        [0, 0.9],
      ],
    );
  });
  const [u, v] = F.local(...MAIN.side(72.6, 1.93));
  F.sign('I.I.T. CANTEEN\nउपहार गृह\n→', u, v, y + 1.45, 0.4, 0.34, 'N', { bg: '#15171a', rim: '#d8d8d2' });
  note(F, MAIN, 74.4, 3.2, 'Way to the canteen: the sign and this gap were seen (place good to 3 m), the path beyond was not');
}
cut(MAIN, 'corr-n', 'Infinite Corridor', [54.5, 56.3, 56.3, 56.3, 57, 57.5, 56.6], (F, has) => {
  if (has(72)) openings(F);
  if (has(60)) {
    const p = MAIN.side(74, 0),
      [u, v] = F.local(...p);
    F.arrive('Infinite Corridor', u, v, MAIN.hAt(74) - F.y, 'E');
  }
  if (has(290)) note(F, MAIN, 300, 0, 'East of the corner no close picture was found: roof and floor continue the pattern');
});
cut(LONG, 'corr-s', 'Infinite Corridor', [57.8, 57.8, 58.2, 57.5, 57.2, 56.5, 56], (F, has) => {
  if (has(326)) apron(F);
  for (const s of [37.4, 114.9, 195.3, 275.6]) if (has(s)) turn(F, s);
  if (has(269)) {
    wedge(F, LONG, 269, -1, 3, 2.6, HSY + 0.25);
    const y = LONG.hAt(269) - F.y,
      e = (v) => F.local(...LONG.side(269, -2.45 - v));
    for (const v of [1.5]) {
      const [u, w] = e(v);
      F.slab(u - 2.1, w - 1.55, u + 2.1, w + 1.5, y + 3.06, {
        t: 0.18,
        walk: false,
        k: 'concrete',
        c: '#c4b7a0',
        edge: '#cbbda4',
        under: CREAM,
      });
      F.tube(u, w, y + 2.88, 'S', { r: 7 });
    }
  } // the glass door of the Humanities building, under a bit of roof
  if (has(195.3)) {
    const y = LONG.hAt(195.3) - 0.1;
    wedge(F, LONG, 195.3, -1, 2.85, 2.4, y);
    const [u, v] = F.local(440.2, 141.2);
    gdoor(F, u, v + 0.06, y - F.y, 'S', 1.9, 2.35);
    F.unsure('Annex of Electrical: the sign was seen, the look of its door and its inside were not', u, v + 1, y - F.y + 1.8);
  }
  if (has(168.9)) arcade(F, [437.2, 113.9], [452, 112.3], { post: '#3f7a55', roof: '#8fa39a' });
  if (has(242.4)) arcade(F, [440.6, 188.3], [462, 187.7], { post: '#d9cfb4', roof: '#a9aba4' });
  if (has(299)) {
    const [u, v] = F.local(...LONG.side(299, 0));
    F.arrive('Infinity Corridor', u, v, LONG.hAt(299) - F.y, 'E');
  }
});
cut(MCW, 'walk-mc', 'Mechanical Engineering', [57.4]);
cut(CVW, 'walk-cv', 'Department of Civil engineering', [59]);
cut(EEW, 'walk-ee', 'Electrical Engineering', [58.4]);
cut(MEW, 'walk-me', 'Metallurgical Engineering', [56.8]);
cut(SEW, 'walk-se', 'Seminar Hall', [57.8]);
for (const [ln, id, y] of [
  [MTW, 'walk-mt', 55.6],
  [NOW, 'walk-no', 57],
  [TNW, 'walk-tn', 56.3],
])
  cut(ln, id, 'Infinite Corridor', [y], (F) => {
    const a = ln.at(0.4),
      b = ln.at(ln.T - 0.1);
    arcade(F, a, b, {
      y: (f) => ln.hAt(0.4 + f * (ln.T - 0.5)),
      post: id === 'walk-mt' ? '#e4dcc4' : '#3f7a55',
      roof: '#5f8f6c',
      under: '#8fb596',
    });
    if (id === 'walk-mt') mathDoor(F);
    else
      note(
        F,
        ln,
        ln.T - 1,
        0,
        id === 'walk-tn'
          ? 'Third walk to the north: its green posts and roof were seen here, its length and its end were not'
          : 'This roofed walk was seen from the corridor only; how far it runs is not known',
      );
    if (id === 'walk-no') kiosk(F);
  });
// the end of the Mathematics walk: green gables with three round holes, a blue board over the passage door, small blue plates, palms in red pots. The door stays shut
function mathDoor(F) {
  const T = MTW.T,
    p = (s, v) => F.local(...MTW.side(s, v)),
    y = (s) => MTW.hAt(s) - F.y,
    w = 1.65,
    G = '#2d6a4b';
  for (const s of [0.5, T - 0.7]) {
    const V = [-1, -0.6, 0, 0.6, 1],
      R = (v) => 3.13 - 0.6 * v * v,
      b = y(s);
    for (const [d, o] of [
      [-1, -0.02],
      [1, 0.02],
    ]) {
      for (let i = 0; i < 4; i++) {
        const A = p(s + o, V[i] * w),
          B = p(s + o, V[i + 1] * w);
        F.quad(
          [
            [A[0], b + 2.68, A[1]],
            [B[0], b + 2.68, B[1]],
            [B[0], b + max(2.68, R(V[i + 1])), B[1]],
            [A[0], b + max(2.68, R(V[i])), A[1]],
          ],
          [d, 0, 0],
          G,
          0,
          [
            [0, 1],
            [1, 1],
            [1, 2],
            [0, 2],
          ],
        );
      }
      F.detail(() => {
        for (const [v, r, h] of [
          [-0.55, 0.08, 2.86],
          [0, 0.11, 2.9],
          [0.55, 0.08, 2.86],
        ])
          for (let i = 0; i < 4; i++) {
            const q = (k) => {
              const a = (k * 45 + 22.5) / DEG,
                c = p(s + o * 1.5, v + cos(a) * r);
              return [c[0], b + h + sin(a) * r, c[1]];
            };
            F.quad([q(i), q(i + 1), q(i + 4), q(i + 5)], [d, 0, 0], '#e8efe6', 0, [
              [0, 9],
              [1, 9],
              [1, 10],
              [0, 10],
            ]);
          }
      });
    }
  }
  // white wall around the door, as deep as a hand is long, in front of the wall of the building
  const e = T + 0.42,
    f = y(T),
    W = 2.3;
  for (const s of [-1, 1]) {
    const [u, v] = p(e, (s * (W + 1.1)) / 2);
    F.box(u, v, f - 0.6, 0.7, 3.5, W - 1.1, '#e9e7df', { solid: true, block: true, no: 'd' });
  }
  {
    const [u, v] = p(e, 0);
    F.box(u, v, f + 2.15, 0.7, 0.75, 2.2, '#e9e7df', { block: true });
    F.box(u - 0.36, v, f + 2.17, 0.04, 0.48, 2.3, BLUE, { k: 5 });
    F.sign('गणित विभाग\nMathematics Department', u - 0.39, v, f + 2.18, 2.2, 0.42, 'W', { bg: BLUE, rim: '#e8e8e4', board: false });
    F.slab(u - 0.45, v - 1.1, u + 0.35, v + 1.1, f, { k: 'tile', c: '#c9c6bb', t: 0.5 });
  }
  const [du, dv] = p(e - 0.22, 0);
  gdoor(F, du, dv, f, 'W', 2.15, 2.13, { c: '#aeb4b0', f: '#7d8482' });
  {
    const [x, z] = F.uv(du + 0.05, dv);
    addBody(x, z, 0.1, 2.2, F.ang(), F.h(f), F.h(f + 2.2), F.y);
  }
  F.detail(() => {
    for (const s of [-1, 1]) {
      const [u, v] = p(T + 0.05, s * 1.6);
      F.box(u, v, f + 1.75, 0.03, 0.26, 0.55, BLUE, { k: 5 });
    }
  });
  F.tube(...p(1.1, 0), y(1) + 2.95, 'S', { r: 7 });
  F.tube(...p(T - 0.4, 0), f + 2.95, 'S', { r: 7 });
  for (const s of [2.6, 5.4, T - 1.5])
    for (const v of [-1.95, 1.95]) {
      const [u, q] = p(s, v),
        [x, z] = F.uv(u, q);
      palm(F, u, q, ground(x, z) + 0.02 - F.y, 1.25, 0.95);
    }
  const [nu, nv] = p(T - 0.3, 0.5);
  F.unsure('Behind this door a white passage with a pale floor was seen from outside only, so it stays shut', nu, nv, f + 1.6);
}
// a cream kiosk on the east side of the corner walk: brown door and barred window towards the walk, a thick flat eave
function kiosk(F) {
  const [u, v] = F.local(422.5, -60.75),
    y = ground(422, -60) - F.y + 0.1,
    h = 2.8;
  F.box(u, v, y - 0.8, 4.5, h + 0.8, 4, '#e6d9b2', { k: 3, solid: true, block: true, no: 'd' });
  F.box(u, v, y + h - 0.12, 5, 0.3, 4.5, '#d9d3c2', { k: 3 });
  const w = v - 2;
  F.detail(() => {
    F.box(u + 1.3, w - 0.02, y + 0.05, 0.95, 2.1, 0.05, '#6a4326', { k: 4 });
    F.box(u + 1.3, w - 0.03, y + 2.15, 1.05, 0.07, 0.06, '#4d3019', { k: 4 });
    F.box(u - 0.9, w - 0.02, y + 0.95, 1.5, 1.25, 0.05, '#2a3033', { k: 5 });
    F.box(u - 0.9, w - 0.04, y + 0.9, 1.6, 0.06, 0.1, '#cfc4a0');
  });
  F.sheer([u - 1.65, w - 0.07], [u - 0.15, w - 0.07], y + 0.95, 1.25, '#8b8f8e', 12);
  F.unsure('A small cream kiosk was seen here; what it is for and its inside were not', u + 1.3, w - 0.7, y + 1.6);
}
// where along MAIN a map x lies, east of the corner
const SX = (x) => 267.85 + (x - 455.9) * 1.0008;
// =====================================================================================================
// 2. PIECES that the buildings share
const FACE = { N: 0, E: 1, S: 2, W: 3 },
  BLANK = { style: 'plain', fh: 99 };
// a closed block between two u and two v. skip: letters of the sides that are not drawn
function block(F, u0, u1, v0, v1, y0, y1, o = {}) {
  F.mass(
    [
      [u0, v0],
      [u1, v0],
      [u1, v1],
      [u0, v1],
    ],
    y0,
    y1,
    { parapet: 0, ...o, skip: [...(o.skip || '')].map((c) => FACE[c]) },
  );
}
const skirt = (F, r, y = -1.3, c = '#8d877b') =>
  r.forEach((a, i) => F.facade(...a, ...r[(i + 1) % r.length], y, 0.02, { style: 'plain', c, fh: 9, H: 9 }));
// a flat upright sheet in front of a wall; walking from the first point to the second, outside is on the left
function panel(F, u0, v0, u1, v1, y0, y1, c, k = 0, off = 0.03) {
  const L = hypot(u1 - u0, v1 - v0),
    n = [(v1 - v0) / L, 0, -(u1 - u0) / L],
    a = n[0] * off,
    b = n[2] * off;
  F.quad(
    [
      [u0 + a, y0, v0 + b],
      [u1 + a, y0, v1 + b],
      [u1 + a, y1, v1 + b],
      [u0 + a, y1, v0 + b],
    ],
    n,
    c,
    k,
    [
      [0, y0],
      [L, y0],
      [L, y1],
      [0, y1],
    ],
  );
}
// dark glass in a frame on a wall, m panes wide
function glaze(F, u0, v0, u1, v1, y0, y1, o = {}) {
  F.detail(() => {
    const L = hypot(u1 - u0, v1 - v0),
      m = o.m || max(1, round(L / 0.9)),
      f = o.f || '#4b4f50',
      g = 0.045,
      at = (q) => [u0 + (u1 - u0) * q, v0 + (v1 - v0) * q];
    panel(F, u0, v0, u1, v1, y0, y1, o.c || DARK, 5, 0.02);
    for (let i = 0; i <= m; i++) {
      const a = at(max(0, i / m - g / 2 / L)),
        b = at(min(1, i / m + g / 2 / L));
      panel(F, ...a, ...b, y0, y1, f, 5, 0.045);
    }
    for (const y of [y0, y1 - g, ...(o.bars || [])]) panel(F, u0, v0, u1, v1, y, y + g, f, 5, 0.04);
  });
}
// a glass double door that stays shut
function gdoor(F, u, v, y, dir, w, h, o = {}) {
  const a = ANG[dir] / DEG,
    s = sin(a),
    c = cos(a),
    P = (q) => [u + c * q + s * 0.03, v - s * q + c * 0.03];
  glaze(F, ...P(w / 2), ...P(-w / 2), y, y + h, { m: 2, bars: [y + h * 0.82], ...o });
  F.detail(() => {
    for (const q of [-0.1, 0.1]) F.box(u + c * q + s * 0.12, v - s * q + c * 0.12, y + 0.85, 0.03, 0.5, 0.03, '#c9c9c4', { k: 5 });
  });
}
// a hidden face above a ceiling: without it the sun creeps in along the tops of the walls
const dark = (F, u0, v0, u1, v1, y) =>
  F.detail(() =>
    F.quad(
      [
        [u0, y, v0],
        [u1, y, v0],
        [u1, y, v1],
        [u0, y, v1],
      ],
      [0, -1, 0],
      '#cccccc',
      0,
      [
        [0, 0],
        [1, 0],
        [1, 1],
        [0, 1],
      ],
    ),
  );
// steps from the ground up to a door at (u,v). dir = the way you climb. slope: a ramp instead, that many metres long per metre
function steps(F, u, v, dir, w, top, slope) {
  const a = ANG[dir] / DEG,
    s = sin(a),
    c = cos(a);
  let L = 0.6,
    g = 0;
  for (let k = 0; k < 4; k++) {
    const [x, z] = F.uv(u - s * L, v - c * L);
    g = ground(x, z) + 0.16 - F.y;
    L = max(0.6, (top - g) * (slope || 2));
  }
  if (top - g > 0.1)
    F.stair(u - s * L, v - c * L, dir, w, L + 0.03, g, top, {
      foot: 0.8,
      k: slope ? 'concrete' : 'stone',
      c: '#a39d8e',
      ...(slope ? { rise: 0.03 } : {}),
    });
}
// slanted spandrels under every row of windows, leaning out to a ledge, on the side s (-1 north, 1 south); ys: floors
function saw(F, u0, u1, v, s, ys, h, d, c) {
  for (const y of ys) {
    const a = v + s * 0.02,
      b = v + s * d;
    F.quad(
      [
        [u0, y, a],
        [u1, y, a],
        [u1, y + h, b],
        [u0, y + h, b],
      ],
      [0, -0.45, s],
      c,
      3,
      [
        [u0, 0],
        [u1, 0],
        [u1, h],
        [u0, h],
      ],
    );
    F.quad(
      [
        [u0, y + h, a],
        [u1, y + h, a],
        [u1, y + h, b],
        [u0, y + h, b],
      ],
      [0, 1, 0],
      c,
      3,
      [
        [u0, 0],
        [u1, 0],
        [u1, d],
        [u0, d],
      ],
    );
    for (const u of [u0, u1])
      F.quad(
        [
          [u, y, a],
          [u, y + h, b],
          [u, y + h, a],
          [u, y + h, a],
        ],
        [u === u0 ? -1 : 1, 0, 0],
        c,
        3,
        [
          [0, 0],
          [d, h],
          [0, h],
          [0, h],
        ],
      );
  }
}
// outdoor units of air conditioners, some of them, on ledges and brackets
function acs(F, u0, u1, v, s, ys, p = 0.4) {
  F.detail(() => {
    for (const y of ys)
      for (let u = u0 + 1.2; u < u1 - 1; u += 3) {
        if (F.R() > p) continue;
        const q = u + F.R() * 0.9;
        F.box(q, v + s * 0.2, y, 0.85, 0.56, 0.34, '#e4e3dc', { no: s > 0 ? 'n' : 's' });
        F.quad(
          [
            [q - 0.36, y + 0.06, v + s * 0.385],
            [q + 0.12, y + 0.06, v + s * 0.385],
            [q + 0.12, y + 0.5, v + s * 0.385],
            [q - 0.36, y + 0.5, v + s * 0.385],
          ],
          [0, 0, s],
          '#5b605f',
          12,
          [
            [0, 0.1],
            [0.5, 0.1],
            [0.5, 0.5],
            [0, 0.5],
          ],
        );
      }
  });
}
// rows of solar panels on a roof, tilted to the south
function solar(F, u0, u1, v0, v1, y, n) {
  for (let i = 0; i < n; i++) {
    const a = v0 + ((v1 - v0) * (i + 0.1)) / n,
      b = v0 + ((v1 - v0) * (i + 0.86)) / n,
      P = [
        [u0, y + 1.1, a],
        [u1, y + 1.1, a],
        [u1, y + 0.45, b],
        [u0, y + 0.45, b],
      ],
      t = [
        [u0, 0],
        [u1, 0],
        [u1, 2],
        [u0, 2],
      ];
    F.quad(P, [0, 0.95, 0.3], '#2c3a52', 5, t);
    F.quad(P, [0, -0.95, -0.3], '#8e9294', 5, t);
  }
}
// a screen of open blocks, shifted against each other; some open into the row below, which gives Ls and Zs. both: seen from both sides
function screen(F, u0, v0, u1, v1, y0, y1, c = '#f1eee6', both = false, off = 0) {
  const L = hypot(u1 - u0, v1 - v0),
    N = [(v1 - v0) / L, -(u1 - u0) / L],
    R = F.R,
    n = max(1, round((y1 - y0) / 0.42)),
    h = (y1 - y0) / n,
    m = max(1, round(L / 1.5)),
    J = [...Array(n + 1)].map((_, j) => [...Array(m)].map(() => j > 0 && j < n && R() < 0.3)),
    at = (q) => [u0 + (u1 - u0) * q + N[0] * off, v0 + (v1 - v0) * q + N[1] * off];
  for (let j = 0; j < n; j++)
    for (let i = 0; i < m; i++) {
      const k = R() < 0.5 ? 3 : 2,
        o = j % 2 ? 0.5 : 0,
        x0 = o * 0.3,
        x1 = (o + k) * 0.3,
        t0 = (J[j][i] ? 0.171 : 0.01) * 0.3,
        t1 = (J[j + 1][i] ? 0.829 : 0.99) * 0.3,
        a = at(i / m),
        b = at((i + 1) / m),
        y = y0 + j * h;
      for (const s of both ? [1, -1] : [1])
        F.quad(
          [
            [a[0], y, a[1]],
            [b[0], y, b[1]],
            [b[0], y + h, b[1]],
            [a[0], y + h, a[1]],
          ],
          [s * N[0], 0, s * N[1]],
          c,
          11,
          [
            [x0, t0],
            [x1, t0],
            [x1, t1],
            [x0, t1],
          ],
        );
    }
}
// feet stop at this upright sheet, the eye does not
function stop(F, u0, v0, u1, v1, y0, y1) {
  const [a, b] = F.uv(u0, v0),
    [c, d] = F.uv(u1, v1);
  addBody((a + c) / 2, (b + d) / 2, 0.2, hypot(c - a, d - b), atan2(c - a, d - b), F.h(y0), F.h(y1), F.y + 1e3);
}
// a thin straight bar between two points in the air (steel frames), seen from the sides
function bar(F, A, B, w, c) {
  const du = B[0] - A[0],
    dv = B[2] - A[2],
    L = hypot(du, dv) || 1,
    n = [dv / L, 0, -du / L];
  for (const s of [1, -1]) {
    const o = (s * w) / 2;
    F.quad(
      [
        [A[0] + n[0] * o, A[1] - w / 2, A[2] + n[2] * o],
        [B[0] + n[0] * o, B[1] - w / 2, B[2] + n[2] * o],
        [B[0] + n[0] * o, B[1] + w / 2, B[2] + n[2] * o],
        [A[0] + n[0] * o, A[1] + w / 2, A[2] + n[2] * o],
      ],
      [n[0] * s, 0, n[2] * s],
      c,
      5,
      [
        [0, 0],
        [1, 0],
        [1, 0.1],
        [0, 0.1],
      ],
    );
  }
}
// a bicycle: wheels, frame, seat, handle bar. n of them side by side from (u0,v0) to (u1,v1), each one standing across that line. hoop: a steel hoop between every two
function cycles(F, u0, v0, u1, v1, n, o = {}) {
  const a = atan2(u1 - u0, v1 - v0) * DEG,
    G = (u, v) => o.y ?? ground(...F.uv(u, v)) + (o.lift || 0.02) - F.y,
    L = hypot(u1 - u0, v1 - v0);
  F.detail(() => {
    for (let i = 0; i < n; i++) {
      const f = (i + 0.5) / n,
        u = u0 + (u1 - u0) * f,
        v = v0 + (v1 - v0) * f,
        y = G(u, v),
        c = ['#1f3f6d', '#7a2020', '#2b2b2b', '#3c6b3a', '#8a8a86', '#25303c'][(i * 7 + (i >> 2)) % 6];
      F.on(u, v, y, a + 90 + (((i * 37) % 11) - 5));
      const S = (A, B, w, d, cc, k = 5) => {
        const e = [B[0] - A[0], B[1] - A[1]],
          l = hypot(...e) || 1,
          p = [((-e[1] / l) * w) / 2, ((e[0] / l) * w) / 2];
        F.quad(
          [
            [d * 0.02, A[1] - p[1], A[0] - p[0]],
            [d * 0.02, B[1] - p[1], B[0] - p[0]],
            [d * 0.02, B[1] + p[1], B[0] + p[0]],
            [d * 0.02, A[1] + p[1], A[0] + p[0]],
          ],
          [d, 0, 0],
          cc,
          k,
          [
            [0, 9],
            [l, 9],
            [l, 9 + w],
            [0, 9 + w],
          ],
        );
      };
      for (const d of [1, -1]) {
        for (const w of [-0.52, 0.52]) {
          for (let j = 0; j < 7; j++) {
            const p = (j / 7) * 2 * PI,
              q = ((j + 1) / 7) * 2 * PI;
            S([w + cos(p) * 0.31, 0.33 + sin(p) * 0.31], [w + cos(q) * 0.31, 0.33 + sin(q) * 0.31], 0.06, d, '#1b1b1b', 0);
          }
          S([w - 0.3, 0.33], [w + 0.3, 0.33], 0.015, d, '#83837c');
          S([w, 0.03], [w, 0.63], 0.015, d, '#83837c');
        }
        for (const [A, B] of [
          [
            [-0.28, 0.72],
            [0.36, 0.74],
          ],
          [
            [-0.05, 0.33],
            [0.36, 0.74],
          ],
          [
            [-0.05, 0.33],
            [-0.3, 0.84],
          ],
          [
            [-0.52, 0.33],
            [-0.05, 0.33],
          ],
          [
            [0.52, 0.33],
            [0.4, 0.95],
          ],
        ])
          S(A, B, 0.045, d, c);
      }
      F.box(0, -0.28, 0.86, 0.12, 0.06, 0.24, '#222', { no: 'dns' });
      F.box(0, 0.42, 0.98, 0.5, 0.03, 0.03, '#333', { k: 5, no: 'dew' });
      F.off();
    }
    if (o.hoop)
      for (let i = 0; i <= n; i += 2) {
        const u = u0 + ((u1 - u0) * i) / n,
          v = v0 + ((v1 - v0) * i) / n,
          y = G(u, v);
        F.on(u, v, y, a + 90);
        for (const s of [-0.36, 0.36]) F.box(0, s, 0, 0.05, 0.78, 0.05, STEEL, { k: 5, no: 'ud' });
        F.box(0, 0, 0.75, 0.05, 0.05, 0.77, STEEL, { k: 5 });
        F.off();
      }
  });
  // feet stop at the row
  const m = max(1, round(L / 3));
  for (let i = 0; i < m; i++) {
    const f = (i + 0.5) / m,
      u = u0 + (u1 - u0) * f,
      v = v0 + (v1 - v0) * f,
      [x, z] = F.uv(u, v),
      y = G(u, v) + F.y;
    addBody(x, z, 1.5, L / m, F.ang(a), y - 0.4, y + 0.95, F.y + 1e3);
  }
}
// a small tree: a trunk and a crown of four round bunches of leaves
function tree(F, u, v, y, h, r, c = '#4a6e30') {
  F.box(u, v, y - 0.3, 0.2, h * 0.6 + 0.3, 0.2, '#6b5a45', { k: 4, solid: true, no: 'ud' });
  for (const [a, b, q, s] of [
    [0, 0, 0.5, 1],
    [0.5, 0.35, 0.42, 0.72],
    [-0.5, 0.25, 0.46, 0.7],
    [0.1, -0.55, 0.44, 0.74],
  ]) {
    const R = r * s * 0.8,
      H = h * (1 - q) * (0.75 + 0.25 * s);
    turned_(
      F,
      u + a * r * 0.8,
      v + b * r * 0.8,
      [
        [0.12, 0],
        [0.72, 0.16],
        [1, 0.45],
        [0.78, 0.78],
        [0.08, 1],
      ].map(([p, t]) => [p * R, y + h * q + t * H]),
      8,
      c,
      15,
    );
  }
}
// a palm in a pot: thin leaves that rise and bend over
function palm(F, u, v, y, h, r, o = {}) {
  F.detail(() => {
    const b = y + (o.pot === false ? 0 : 0.34);
    if (o.pot !== false)
      turned_(
        F,
        u,
        v,
        [
          [0.17, y],
          [0.25, y + 0.34],
          [0.2, y + 0.32],
        ],
        8,
        o.pot || '#a5563a',
        0,
      );
    for (let i = 0; i < 11; i++) {
      const a = (i * 137.5 + 20) / DEG,
        k = 0.8 + (0.2 * ((i * 7) % 5)) / 4,
        p = i % 3 === 0 ? 0.45 : 1,
        T = [
          [0.03, 0, 0.03],
          [0.3 * p, 0.62, 0.1],
          [0.68 * p, 0.98, 0.13],
          [1.02 * p, 0.86 - 0.18 * p, 0.015],
        ].map(([q, t, w]) => [q * r * k, b + t * h * k, w]),
        sx = cos(a),
        sz = sin(a);
      for (let j = 0; j < 3; j++) {
        const [r0, y0, w0] = T[j],
          [r1, y1, w1] = T[j + 1],
          P = [
            [u + sx * r0 - sz * w0, y0, v + sz * r0 + sx * w0],
            [u + sx * r1 - sz * w1, y1, v + sz * r1 + sx * w1],
            [u + sx * r1 + sz * w1, y1, v + sz * r1 - sx * w1],
            [u + sx * r0 + sz * w0, y0, v + sz * r0 - sx * w0],
          ],
          n = [-sx * (y1 - y0), r1 - r0 + 0.05, -sz * (y1 - y0)],
          l = hypot(...n);
        for (const d of [1, -1])
          F.quad(
            P,
            n.map((q) => (q / l) * d),
            i % 2 ? '#55803a' : '#476f31',
            15,
            [
              [i, j],
              [i, j + 0.6],
              [i + 0.2, j + 0.6],
              [i + 0.2, j],
            ],
          );
      }
    }
  });
  if (o.pot !== false) {
    const [x, z] = F.uv(u, v);
    addBody(x, z, 0.42, 0.42, 0, F.h(y), F.h(y + 0.5), F.y);
  }
}
// something round that widens or narrows: rings [radius, height], n sides
function turned_(F, u, v, R, n, c, k, both) {
  for (let i = 0; i < n; i++) {
    const a = (i / n) * 2 * PI,
      b = ((i + 1) / n) * 2 * PI,
      m = (a + b) / 2;
    for (let j = 0; j < R.length - 1; j++) {
      const [r0, y0] = R[j],
        [r1, y1] = R[j + 1],
        l = hypot(r1 - r0, y1 - y0) || 1,
        w = (2 * PI * max(r0, r1, 0.2)) / n,
        P = [
          [u + cos(a) * r0, y0, v + sin(a) * r0],
          [u + cos(b) * r0, y0, v + sin(b) * r0],
          [u + cos(b) * r1, y1, v + sin(b) * r1],
          [u + cos(a) * r1, y1, v + sin(a) * r1],
        ];
      for (const s of both ? [1, -1] : [1])
        F.quad(P, [((cos(m) * (y1 - y0)) / l) * s, (-(r1 - r0) / l) * s, ((sin(m) * (y1 - y0)) / l) * s], c, k, [
          [i * w, y0],
          [i * w + w, y0],
          [i * w + w, y0 + l],
          [i * w, y0 + l],
        ]);
    }
  }
}
// a straight passage along u from u0 to u1 between v=A and v=B with a lowered ceiling and round lamps. sides: openings [u,w] in the south wall
function passage(F, u0, u1, A, B, fl, h, o = {}) {
  F.slab(u0, A, u1, B, fl, { k: o.k || 'tile', c: o.floor, t: 0.5 });
  F.wall(u0, A - 0.1, u1, A - 0.1, { y: fl, h, t: 0.2, c: o.c || WALL });
  F.wall(u0, B + 0.1, u1, B + 0.1, {
    y: fl,
    h,
    t: 0.2,
    c: o.c || WALL,
    holes: (o.gs || []).map(([a, w]) => ({ at: a - u0, w, y0: 0, h: 2.55 })),
  });
  F.slab(u0, A - 0.2, u1, B + 0.2, fl + h + 0.14, { t: 0.14, walk: false, under: '#dcd9d0' });
  for (let u = u0 + 2; u < u1 - 0.5; u += 4.4) F.tube(u, (A + B) / 2, fl + h + 0.01, 'S', { w: 0.26, r: 7, p: 1.25, c: '#fbf8ec' });
}
const floorBand = (F, u0, u1, v0, v1, y, c) =>
  F.quad(
    [
      [u0, y, v0],
      [u1, y, v0],
      [u1, y, v1],
      [u0, y, v1],
    ],
    [0, 1, 0],
    c,
    1,
    [
      [u0, v0],
      [u1, v0],
      [u1, v1],
      [u0, v1],
    ],
  );
// =====================================================================================================
// 3. THE TWO SISTERS, Civil and Mechanical: glass door from the roofed walk, lobby with a stair on the north side behind the
// pierced screen, and a corridor through the whole length to the glass door in the west end.
// q: L W half length and width, vc middle of the corridor, LV floor heights with the roof last, terrace: the roof can be walked on
function sister(F, q) {
  const { L, W, vc, LV, c, cross, terrace, accent, js } = q,
    A = vc - 1.5,
    B = vc + 1.5,
    fl = LV[0],
    n = LV.length - 1,
    top = LV[n],
    U0 = L - 7.2,
    VB = vc - 2.5,
    Lf = q.Lf || 3.4,
    VM = VB - Lf,
    VN = VM - 1.75,
    VS = vc + 4.5,
    roofY = top - 0.26,
    g1 = LV[1] - 0.28,
    fh = (top - LV[1]) / (n - 1),
    o = { style: 'concrete', c, fh, roof: '#a39e92' },
    st = q.stair,
    IW = '#efeade';
  skirt(F, [
    [-L, -W],
    [L, -W],
    [L, W],
    [-L, W],
  ]);
  // everything nobody showed us: closed volumes north and south of the corridor and above it
  if (q.nd)
    F.mass(
      [
        [-L, -W],
        [q.nd - 1.2, -W],
        [q.nd - 1.2, -W + 0.8],
        [q.nd + 1.2, -W + 0.8],
        [q.nd + 1.2, -W],
        [U0 - 0.2, -W],
        [U0 - 0.2, A - 0.2],
        [-L, A - 0.2],
      ],
      0,
      g1,
      { ...o, parapet: 0 },
    );
  else block(F, -L, U0 - 0.2, -W, A - 0.2, 0, g1, { ...o, skip: 'SE' });
  if (cross) {
    block(F, -L, cross - 1.6, B + 0.2, W, 0, g1, { ...o, skip: 'NE' });
    block(F, cross + 1.6, U0 - 0.2, B + 0.2, W, 0, g1, { ...o, skip: 'NEW' });
  } else block(F, -L, U0 - 0.2, B + 0.2, W, 0, g1, { ...o, skip: 'NE' });
  block(F, -L, U0 - 0.2, -W, W, g1, roofY, { ...o, skip: 'E', parapet: 0 });
  block(F, U0 - 0.2, L, -W, VN - 0.2, 0, roofY, { ...o, skip: 'SW' });
  block(F, U0 - 0.2, L, VS + 0.2, W, 0, roofY, { ...o, skip: 'NW' });
  // lobby: floor, walls
  F.slab(U0, VN, L, VS, fl, { k: 'stone', c: q.lfloor, t: 0.6 });
  F.slab(U0 - 0.2, A, U0, B, fl, { k: 'tile', c: q.lfloor, t: 0.5, no: 'ew' });
  F.wall(U0 - 0.1, VN - 0.2, U0 - 0.1, VS + 0.2, {
    y: fl,
    h: top - fl - 0.02,
    t: 0.2,
    c: IW,
    holes: [{ at: vc - VN + 0.2, w: 3, y0: 0, h: 2.7 }],
  });
  F.wall(U0, VN - 0.1, L, VN - 0.1, { y: fl, h: top - fl - 0.02, t: 0.2, c: IW });
  F.wall(U0, VS + 0.1, L, VS + 0.1, { y: fl, h: top - fl - 0.02, t: 0.2, c: IW });
  panel(F, U0, VN, U0, A - 0.35, fl, q.plaster ? LV[1] - 0.3 : top - 0.3, accent, q.ak || 0, 0.012);
  if (q.plaster) {
    panel(F, U0, VN, U0, VB + 0.3, LV[1], top - 0.3, q.plaster, 3, 0.012);
    panel(F, U0 + 4.2, VN, U0, VN, fl, top - 0.3, q.plaster, 3, 0.012);
  }
  // pale risers and a stepped black skirting on the wall side
  const trim = (u, v, s, y0, y1, wall) => {
    if (!q.riser) return;
    const n = max(1, round((y1 - y0) / 0.16)),
      run = Lf / n,
      r = (y1 - y0) / n;
    F.detail(() => {
      for (let i = 0; i < n; i++) {
        const z = v + s * (i * run - 0.006),
          y = y0 + i * r;
        F.quad(
          [
            [u - 0.875, y, z],
            [u + 0.875, y, z],
            [u + 0.875, y + r - 0.02, z],
            [u - 0.875, y + r - 0.02, z],
          ],
          [0, 0, -s],
          q.riser,
          0,
          [
            [0, 1],
            [1.75, 1],
            [1.75, 1.2],
            [0, 1.2],
          ],
        );
        if (wall) F.box(U0 + 0.065, v + s * (i + 0.5) * run, y + r - 0.12, 0.13, 0.27, run, '#1d1d1f', { k: 8, no: 'dnw' });
      }
    });
  };
  // two flights a floor: up along the coloured wall, back towards the corridor. White solid balustrades with a dark rail
  const bal = (u, va, vb, ya, yb) => {
      for (const s of [1, -1])
        F.quad(
          [
            [u + s * 0.05, ya - 0.22, va],
            [u + s * 0.05, yb - 0.22, vb],
            [u + s * 0.05, yb + 0.8, vb],
            [u + s * 0.05, ya + 0.8, va],
          ],
          [s, 0, 0],
          '#f3f0e8',
          0,
          [
            [0, 0.6],
            [Lf, 0.6],
            [Lf, 1.6],
            [0, 1.6],
          ],
        );
      F.quad(
        [
          [u - 0.06, ya + 0.8, va],
          [u + 0.06, ya + 0.8, va],
          [u + 0.06, yb + 0.8, vb],
          [u - 0.06, yb + 0.8, vb],
        ],
        [0, 1, 0],
        '#2b2b2b',
        5,
        [
          [0, 0],
          [1, 0],
          [1, 1],
          [0, 1],
        ],
      );
    },
    rw = { style: 'wall', h: 0.92, c: '#f3f0e8', t: 0.1 };
  for (let k = 0; k < (terrace ? n : n - 1); k++) {
    const y0 = LV[k],
      y1 = LV[k + 1],
      m = (y0 + y1) / 2;
    F.stair(U0 + 1, VB, 'N', 1.75, Lf, y0, m, { solid: !k, rail: 'R', rc: '#2b2b2b', k: 'stone', c: st });
    F.slab(U0, VN, U0 + 4, VM, m, { t: 0.2, k: 'stone', c: st, under: IW });
    F.stair(U0 + 3, VM, 'S', 1.75, Lf, m, y1, { solid: false, rail: 'both', rc: '#2b2b2b', k: 'stone', c: st });
    trim(U0 + 1, VB, -1, y0, m, 1);
    trim(U0 + 3, VM, 1, m, y1);
    bal(U0 + 1.815, VB, VM, y0, m);
    bal(U0 + 2.185, VM, VB, m, y1);
    bal(U0 + 3.815, VM, VB, m, y1);
    F.rail(
      [
        [U0 + 3.95, VN],
        [U0 + 3.95, VM + 0.1],
      ],
      m,
      rw,
    );
    if (!k) {
      F.box(U0 + 2.95, (VN + VM) / 2, fl, 2, m - 0.22 - fl, VM - VN, IW, { solid: true, block: true, no: 'dn' });
      F.box(U0 + 1, (VN + VM) / 2, fl, 1.9, m - 0.22 - fl, VM - VN, IW, { solid: true, block: true, no: 'dnew' });
      F.box(U0 + 3, VM + 0.8, fl, 1.7, m - 0.3 - fl, 1.6, IW, { solid: true, block: true, no: 'dn' });
    }
    // the landing in front of the closed upper floor
    if (k + 1 < n) {
      F.slab(U0, VB, L - 0.2, VS, y1, { k: 'stone', c: q.lfloor, under: '#eceae2' });
      gdoor(F, U0 + 0.0, vc, y1, 'E', 2.2, 2.5);
      F.unsure(q.upper, U0 + 1, vc, y1 + 1.6);
      F.tube(U0 + 4.5, vc, (LV[k + 2] ?? top) - 0.28, 'S', { w: 0.26, r: 8, p: 1.2 });
    }
    F.rail(
      [
        [U0 + 3.9, VB],
        [L - 0.2, VB],
      ],
      y1,
      rw,
    );
    if (k + 1 === n || (!terrace && k === n - 2))
      F.rail(
        [
          [U0 + 0.02, VB],
          [U0 + 1.98, VB],
        ],
        y1,
        rw,
      );
  }
  F.tube(U0 + 3.6, vc, g1 + 0.02, 'S', { w: 0.26, r: 8.5, p: 1.4 });
  F.tube(U0 + 3.6, VS - 1.2, g1 + 0.02, 'S', { w: 0.26, r: 7, p: 1 });
  if (!terrace) F.slab(U0 - 0.2, VN - 0.2, L, VS + 0.2, top, { walk: false, k: 'concrete', c: o.roof, under: '#eceae2' });
  // east face of the lobby: door under the roofed walk, screens on the stair side (and on the other side where js)
  const w0 = { y: fl - 0.6, t: 0.2, c },
    H = top - fl + 0.6,
    d0 = vc - 1.35,
    d1 = vc + 1.35;
  for (const [a, b] of [
    [VN - 0.2, VN],
    [VB - 0.12, VB + 0.12],
    [d0 - 0.3, d0],
    [d1, d1 + 0.3],
    [VS, VS + 0.2],
  ])
    F.wall(L - 0.1, a, L - 0.1, b, { ...w0, h: H });
  const fill = (a, b, k, how) => {
    const y0 = k ? LV[k] - 0.32 : fl - 0.6,
      y1 = k ? LV[k] + 0.2 : fl + 0.45,
      yt = k + 1 === n ? top : LV[k + 1] - 0.32;
    if (!how) {
      F.wall(L - 0.1, a, L - 0.1, b, { ...w0, y: y0, h: yt - y0 });
      return;
    }
    F.wall(L - 0.1, a, L - 0.1, b, { ...w0, y: y0, h: y1 - y0 });
    if (how === 'j') {
      screen(F, L - 0.06, a, L - 0.06, b, y1, yt, q.jc, true);
      stop(F, L - 0.1, a, L - 0.1, b, y1, yt);
    } else F.windows(L - 0.1, a, L - 0.1, b, { ...w0, y: y1, h: yt - y1, bay: 2.8, w: 1.6, sill: 0.8, head: 2.2 });
  };
  for (let k = 0; k < n; k++) {
    fill(VN, VB - 0.12, k, 'j');
    fill(VB + 0.12, d0 - 0.3, k);
    fill(d1 + 0.3, VS, k, js ? 'j' : k && 'w');
    if (k) fill(d0, d1, k, 'w');
  }
  F.wall(L - 0.1, d0, L - 0.1, d1, { ...w0, y: fl + 2.6, h: LV[1] - 0.32 - fl - 2.6 });
  // the strips beside the lobby: more of the same screen, blind, or a plain wall
  for (const [a, b, j] of [
    [-W + 0.25, VN - 0.2, true],
    [VS + 0.2, W - 0.25, js],
  ]) {
    panel(F, L, a, L, b, 0, top + 0.8, c, 0, 0.05);
    if (j)
      for (let k = 0; k < n; k++) {
        const y0 = k ? LV[k] + 0.2 : fl + 0.45,
          y1 = k + 1 === n ? top - 0.35 : LV[k + 1] - 0.32;
        panel(F, L, a, L, b, y0, y1, '#26241f', 0, 0.07);
        screen(F, L, a, L, b, y0, y1, q.jc, false, 0.13);
      }
  }
  // one glass leaf fixed, the other one open inwards
  F.pane(L - 0.1, vc + 0.12, L - 0.1, d1, fl, 2.6);
  F.pane(L - 0.2, d0 + 0.06, L - 1.3, d0 + 0.06, fl, 2.45);
  F.detail(() => {
    for (const [u, v] of [
      [L - 0.1, vc + 0.12],
      [L - 0.1, d1 - 0.04],
      [L - 0.1, d0 + 0.04],
      [L - 1.28, d0 + 0.06],
    ])
      F.box(u, v, fl, 0.06, 2.55, 0.06, '#33383a', { k: 5 });
    F.box(L - 0.1, vc, fl + 2.52, 0.08, 0.08, 2.7, '#33383a', { k: 5 });
    F.box(L - 1, d0 + 0.14, fl + 0.8, 0.04, 0.7, 0.04, '#c9c9c4', { k: 5 });
    F.box(L - 0.18, vc + 0.3, fl + 0.8, 0.04, 0.7, 0.04, '#c9c9c4', { k: 5 });
  });
  // a wide screen on a panel over the way into the corridor
  F.detail(() => {
    F.box(U0 + 0.05, vc, fl + 2.76, 0.1, min(0.82, g1 - fl - 2.8), 3.5, q.wood, { k: 4 });
    F.box(U0 + 0.13, vc, fl + 2.86, 0.06, 0.56, 2.5, '#14181d', { k: 5 });
    F.box(U0 + 0.06, B + 0.55, fl + 1, 0.12, 0.5, 0.16, '#b3231d', { k: 5 });
  });
  // the long corridor and the glass door in the west end
  passage(F, -L, U0 - 0.2, A, B, fl, 2.75, { floor: q.floor, c: q.cc, gs: cross ? [[cross, 3]] : [] });
  F.wall(-L + 0.1, A - 0.2, -L + 0.1, B + 0.2, {
    y: fl - 0.5,
    h: g1 - fl + 0.5,
    t: 0.2,
    c,
    holes: [{ at: 1.7, w: 2.1, y0: 0.5, h: 2.45 }],
  });
  F.pane(-L + 0.2, vc - 1, -L + 1.15, vc - 1, fl, 2.4);
  F.pane(-L + 0.2, vc + 1, -L + 1.15, vc + 1, fl, 2.4);
  F.detail(() => {
    for (const s of [-1, 1]) for (const u of [-L + 0.2, -L + 1.13]) F.box(u, vc + s, fl, 0.05, 2.42, 0.05, '#33383a', { k: 5 });
    F.box(-L + 0.1, vc, fl + 2.42, 0.22, 0.06, 2.1, '#33383a', { k: 5 });
  });
  steps(F, -L, vc, 'E', 2.6, fl);
  dark(F, -L + 0.05, -W + 0.05, U0 - 0.25, W - 0.05, g1 + 0.5);
  return { A, B, U0, VB, VM, VN, VS, fl, g1, top, fh, Lf };
}
// =====================================================================================================
const RP = [...PARTS];
// ---- the octagon with the pool, where the east-west part widens under a green sheet roof
RP.push({
  id: 'octagon',
  name: 'Infinite Corridor',
  b: -1,
  x: OX,
  z: -47.09,
  yaw: 2.48,
  y: OCT,
  size: 12,
  build(F) {
    const q = (k) => (22.5 + 45 * k) / DEG,
      P = (k, r) => [(r * cos(q(k))) / cos(PI / 8), (r * sin(q(k))) / cos(PI / 8)],
      ring = (r) => [...Array(8)].map((_, k) => P(k, r)),
      IRON = '#e4dcc4',
      R0 = OR + 0.75,
      R1 = 1.7,
      E0 = 2.95,
      E1 = 4.55;
    F.deck(ring(OR), 0, { t: 1.7, edge: EDGE, no: 'du' });
    for (let k = 0; k < 8; k++) {
      const a = P(k, OR - 0.25),
        b = P(k + 1, OR - 0.25),
        L = hypot(b[0] - a[0], b[1] - a[1]),
        at = (f, r = OR - 0.25) => {
          const c = P(k, r),
            d = P(k + 1, r);
          return [c[0] + (d[0] - c[0]) * f, c[1] + (d[1] - c[1]) * f];
        },
        m = (q(k) + q(k + 1)) / 2,
        open = k === 7 || k === 3; // sides 7 and 3 look east and west: the corridor
      {
        const Q = [P(k, 1.9), P(k + 1, 1.9), P(k + 1, OR), P(k, OR)];
        F.quad(
          Q.map((p) => [p[0], 0, p[1]]),
          [0, 1, 0],
          PAVE,
          BK,
          Q.map((p) => [p[1] * BX, p[0] * BY]),
        );
      }
      F.col(a[0], a[1], -0.05, E0 + 0.05, { w: 0.16, c: IRON, k: 5, rot: -m * DEG });
      // arched bracket between the posts: a curved bar with lattice above it
      F.detail(() => {
        const N = 8,
          y = (f) => 2.12 + 0.62 * sin(PI * f);
        for (let i = 0; i < N; i++) {
          const c = at(i / N),
            d = at((i + 1) / N),
            n = [cos(m), sin(m)];
          bar(F, [c[0], y(i / N), c[1]], [d[0], y((i + 1) / N), d[1]], 0.07, IRON);
          for (const s of [1, -1])
            F.quad(
              [
                [c[0], y(i / N), c[1]],
                [d[0], y((i + 1) / N), d[1]],
                [d[0], E0, d[1]],
                [c[0], E0, c[1]],
              ],
              [n[0] * s, 0, n[1] * s],
              IRON,
              12,
              [
                [0, y(i / N)],
                [L / N, y((i + 1) / N)],
                [L / N, E0],
                [0, E0],
              ],
            );
        }
      });
      // roof: green sheets between cream ribs, a raised lantern in the middle
      const A = P(k, R0),
        B = P(k + 1, R0),
        C = P(k + 1, R1),
        D = P(k, R1),
        n = [cos(m) * 0.28, 1, sin(m) * 0.28],
        t = [
          [0, 0],
          [L, 0],
          [L * 0.6, 6],
          [L * 0.4, 6],
        ];
      F.quad(
        [
          [A[0], E0 - 0.1, A[1]],
          [B[0], E0 - 0.1, B[1]],
          [C[0], E1, C[1]],
          [D[0], E1, D[1]],
        ],
        n,
        '#4f8a68',
        17,
        t,
      );
      F.quad(
        [
          [A[0], E0 - 0.14, A[1]],
          [B[0], E0 - 0.14, B[1]],
          [C[0], E1 - 0.04, C[1]],
          [D[0], E1 - 0.04, D[1]],
        ],
        n.map((v) => -v),
        '#79b592',
        17,
        t,
      );
      bar(F, [A[0], E0 - 0.18, A[1]], [D[0], E1 - 0.08, D[1]], 0.09, IRON);
      bar(F, [a[0], E0, a[1]], [b[0], E0, b[1]], 0.1, IRON);
      const e = P(k, R1 - 0.1),
        f = P(k + 1, R1 - 0.1);
      F.sheer([e[0], e[1]], [f[0], f[1]], E1 - 0.05, 0.5, IRON, 12);
      const G = [0, 0],
        c0 = P(k, R1 + 0.35),
        c1 = P(k + 1, R1 + 0.35);
      for (const s of [1, -1])
        F.quad(
          [
            [c0[0], E1 + 0.4, c0[1]],
            [c1[0], E1 + 0.4, c1[1]],
            [G[0], E1 + 1.05, G[1]],
            [G[0], E1 + 1.05, G[1]],
          ],
          [cos(m) * 0.4 * s, s, sin(m) * 0.4 * s],
          s > 0 ? '#4f8a68' : '#79b592',
          17,
          [
            [0, 0],
            [1.6, 0],
            [0.8, 2],
            [0.8, 2],
          ],
        );
      // low white seat walls with dark stone tops between the posts, open towards the garden in the middle of the two southern sides
      if (!open) {
        const z =
          k === 0 || k === 2
            ? [
                [0.06, 0.34],
                [0.66, 0.94],
              ]
            : [[0.06, 0.94]];
        for (const [f0, f1] of z) {
          const c = at((f0 + f1) / 2, OR - 0.5),
            l = (f1 - f0) * L * 0.93;
          F.box(c[0], c[1], 0, l, 0.42, 0.36, '#e9e5dc', { k: 6, rot: 90 - m * DEG, solid: true, no: 'du' });
          F.box(c[0], c[1], 0.42, l + 0.06, 0.05, 0.44, '#3a3b3d', { k: 2, rot: 90 - m * DEG });
        }
      }
      // the pool
      const g = P(k, 2.05),
        h = P(k + 1, 2.05);
      F.wall(g[0], g[1], h[0], h[1], { y: 0, h: 0.48, t: 0.24, c: '#e9e5dc', k: 6 });
      const c = [(g[0] + h[0]) / 2, (g[1] + h[1]) / 2];
      F.box(c[0], c[1], 0.48, hypot(h[0] - g[0], h[1] - g[1]) + 0.22, 0.06, 0.42, '#3a3b3d', { k: 2, rot: 90 - m * DEG });
    }
    F.deck(ring(1.95), 0.12, { t: 0.01, k: 'stone', c: '#c4beb0', walk: false, no: 'd' });
    F.deck(
      ring(1.35).map(([a, b]) => [a + 0.25, b - 0.2]),
      0.13,
      { t: 0.01, k: 'water', c: '#a9ada4', walk: false, no: 'd' },
    );
    // three trees of dark wire mesh: a thick foot, a thin trunk, a crown that opens like a funnel under the roof
    F.detail(() => {
      for (const [u, v, h] of [
        [-0.8, -0.5, 1],
        [0.85, -0.25, 0.93],
        [-0.05, 0.9, 1.05],
      ])
        turned_(
          F,
          u,
          v,
          [
            [0.52, 0.13],
            [0.4, 0.55],
            [0.24, 0.95],
            [0.25, 1.6],
            [0.5, 2.15],
            [0.95, 2.6],
            [1.32, 2.86],
          ].map(([r, y]) => [r, 0.12 + (y - 0.12) * h]),
          8,
          '#3d4042',
          19,
          true,
        );
    });
    addBlock({ ring: F.ring(ring(OR + 0.5)), y0: F.h(E0 + 0.05), y1: F.h(E0 + 0.4) });
    for (const a of [45, 135, 225, 315]) F.glow(3.6 * cos(a / DEG), 3.6 * sin(a / DEG), 2.7, 7, 0.5);
    F.person(-3.2, -4.9, 0, 'S', 'q', {});
    F.person(2.6, -4.6, 0, 40, 'b', {
      say: ['Yahan baith kar assignment banate hain. Matlab baith jaate hain. || We sit here and do assignments. I mean, we sit here.'],
    });
    F.unsure('The octagon: its look is from videos, its exact place along the corridor is good to about 8 m', 0, -3.2, 1.8);
  },
});
// ---- Electrical Engineering: closed long block; the raised link; the open ground below it
RP.push({
  id: 'elec',
  name: 'Department of Electrical engineering',
  b: 20,
  x: 372.5,
  z: 143.75,
  yaw: 2.3,
  y: EEY,
  size: 42,
  build(F) {
    const L = 38.58,
      W = 10.92,
      fh = 3.7,
      n = 4,
      H = n * fh,
      c = '#ddd3ba',
      o = { style: 'concrete', c, fh, roof: '#a39e92' },
      fl = 0.25,
      JC = '#cdb789',
      ys = [0, 1, 2, 3].map((i) => i * fh);
    skirt(F, [
      [-L, -W],
      [L, -W],
      [L, W],
      [-L, W],
    ]);
    block(F, -L, -15.6, -W, W, 3.3, H, { ...o, parapet: 0.8, skip: 'E' });
    F.mass(
      [
        [-L, -W],
        [-15.6, -W],
        [-15.6, W],
        [-L, W],
        [-L, 1.1],
        [-L + 0.8, 1.1],
        [-L + 0.8, -1.5],
        [-L, -1.5],
      ],
      0,
      3.3,
      { ...o, fh: 3.7, parapet: 0 },
    );
    block(F, -15.6, -7.5, -W, W, 0, H - 0.05, { ...o, roof: '#6f6c66', skip: 'EW' });
    block(F, -7.5, L, -W, W, 3.3, H, { ...o, parapet: 0.8, skip: 'W' });
    F.mass(
      [
        [-7.5, -W],
        [L, -W],
        [L, -1.7],
        [L - 9.1, -1.7],
        [L - 9.1, 1.7],
        [L, 1.7],
        [L, W],
        [-7.5, W],
      ],
      0,
      3.3,
      { ...o, fh: 3.7, parapet: 0, skip: [2, 3, 4] },
    );
    // long sides: slanted spandrels with a ledge under every window band, air conditioners below them
    for (const s of [-1, 1]) {
      saw(F, -L, L - 2.6, s * W, s, ys.slice(1), fh * 0.34, 0.62, c);
      acs(
        F,
        -L,
        L - 3,
        s * W,
        s,
        ys.slice(1).map((y) => y - 0.95),
        0.5,
      );
    }
    // the last bay of the south side is an open frame on every storey: upright pipes behind yellow-edged beams
    panel(F, L - 0.1, W, L - 2.6, W, 0.1, H - 0.3, '#2b2a25', 0, 0.03);
    for (let i = 0; i <= n; i++)
      F.box(L - 1.3, W + 0.22, i ? i * fh - 0.42 : -1.2, 2.75, i ? 0.42 : 1.4, 0.44, '#d6cba9', {
        k: 3,
        cs: i ? '#d9b04c' : '#cfc4a4',
        no: 'n',
      });
    for (const u of [L - 2.6, L - 0.1]) F.box(u, W + 0.2, 0, 0.26, H, 0.4, '#d6cba9', { k: 3, no: 'dn' });
    F.detail(() => {
      for (let k = 0; k < 8; k++)
        F.box(
          L - 2.3 + k * 0.28,
          W + 0.12 + (k % 3) * 0.06,
          0.1,
          k % 3 ? 0.1 : 0.16,
          H - 0.4,
          0.12,
          ['#d8d3c4', '#b9b3a2', '#8f8a7c'][k % 3],
          { k: 5, no: 'udn' },
        );
      for (let i = 0; i < n; i++) F.box(L - 1.3, W + 0.3, i * fh + 1.3 + (i % 2) * 0.7, 2.3, 0.09, 0.09, '#a59f8f', { k: 5, no: 'n' });
    });
    // east end, south half: two bays of brick screens on both sides of a plain stained wall; the second floor is open there above a low screen
    panel(F, L, -W, L, -1.7, -0.2, 3.3, '#e3dcc8', 3, 0.05);
    panel(F, L, 1.7, L, W, -0.2, 3.3, '#e3dcc8', 3, 0.05);
    panel(F, L, -W, L, W, 3.3, H + 0.8, '#e3dcc8', 3, 0.05);
    for (const y of ys.slice(1)) F.box(L + 0.1, 0, y - 0.26, 0.12, 0.34, 2 * W, '#d8b75f', { k: 3, no: 'w' });
    for (const [a, b] of [
      [3, 5.3],
      [8.5, 10.7],
    ]) {
      for (let i = 0; i < n; i++) {
        const y0 = i * fh + 0.35,
          y1 = (i + 1) * fh - 0.36,
          half = i === 1;
        panel(F, L, a, L, b, y0, y1, '#25251f', 0, 0.07);
        screen(F, L, a, L, b, y0, half ? y0 + 1.1 : y1, JC, false, 0.14);
      }
      for (const v of [a - 0.12, b + 0.12]) F.box(L + 0.12, v, 0, 0.22, H, 0.24, '#d6c9a4', { k: 3, no: 'dw' });
    }
    // the east door: clear glass with a frosted band, and the first lobby behind it as one sees it from outside: glossy black floor, white walls, a mat, windows at the end, one in a yellow frame
    F.slab(L - 9.1, -1.7, L - 0.12, 1.7, fl, { k: 'tile', c: '#1b1c1f', t: 1.2 });
    F.slab(L - 0.12, -1.7, L + 0.6, 1.7, fl, { k: 'stone', c: '#8f8b80', t: 1.2 });
    for (const s of [-1, 1]) F.wall(L - 9.1, s * 1.6, L - 0.1, s * 1.6, { y: fl, h: 3.05, t: 0.2, c: '#eef0f0' });
    F.wall(L - 9, -1.5, L - 9, 1.5, { y: fl, h: 3.05, t: 0.2, c: '#eef0f0' });
    F.wall(L - 0.1, -1.7, L - 0.1, 1.7, { y: fl, h: 3.05, t: 0.2, c: '#ebe8df', holes: [{ at: 1.7, w: 2.3, y0: 0, h: 2.3 }] });
    F.pane(L - 0.1, -1.15, L - 0.1, 1.15, fl, 2.3);
    for (let i = 0; i < 5; i++) F.pane(L - 0.08 + i * 0.006, -1.15, L - 0.08 + i * 0.006, 1.15, fl + 0.88, 0.66, { thru: true });
    F.detail(() => {
      const x = L - 0.06;
      for (const v of [-1.13, 0, 1.13]) F.box(x, v, fl, 0.05, 2.3, v ? 0.05 : 0.025, '#8f9698', { k: 5 });
      F.box(x, 0, fl + 2.26, 0.05, 0.05, 2.3, '#8f9698', { k: 5 });
      for (const v of [-0.12, 0.12]) F.box(x + 0.06, v, fl + 0.75, 0.03, 0.75, 0.03, '#d5d8d8', { k: 5 });
      for (const v of [-0.35, 0.2]) F.box(x + 0.03, v, fl + 1.36, 0.01, 0.13, 0.1, '#c5332b');
      const e = L - 8.88;
      F.box(e, -0.1, fl + 1.3, 0.05, 1.65, 2.7, '#23282b', { k: 5 });
      for (const [v, w, f] of [
        [1.05, 0.2, '#d9b13a'],
        [0.52, 0.62, '#d9b13a'],
        [-0.28, 0.66, '#33393c'],
        [-1.03, 0.62, '#33393c'],
      ]) {
        F.box(e + 0.03, v, fl + 1.36, 0.03, 1.53, w + 0.06, f, { k: 5 });
        F.box(e + 0.05, v, fl + 1.44, 0.02, 1.37, w - 0.16, '#cfd8d8', { k: 9 });
      }
      F.box(L - 3.6, -0.1, fl, 1.9, 0.025, 1.3, '#2a2c2e', { k: 10, no: 'd' });
      F.box(L + 0.28, 0, fl, 0.6, 0.03, 2.5, '#2f7a4d', { k: 10, no: 'd' });
      F.quad(
        [
          [L + 0.62, fl + 0.02, -1.7],
          [L + 0.86, fl + 0.02, -1.7],
          [L + 0.86, fl + 0.02, 1.7],
          [L + 0.62, fl + 0.02, 1.7],
        ],
        [0, 1, 0],
        '#3c3f40',
        12,
        [
          [0, 0.1],
          [0, 0.9],
          [3.4, 0.9],
          [3.4, 0.1],
        ],
      );
      F.box(L + 0.02, 0, 2.98, 0.05, 0.09, 0.1, '#4a4d4e');
    });
    F.rail(
      [
        [L + 0.7, 1.78],
        [L + 1.5, 1.78],
      ],
      fl,
      { style: 'pipe', c: STEEL, h: 1.15, pipes: [0.2, 0.45, 0.7] },
    );
    F.tube(L - 2.4, 0, 3.28, 'S', { r: 7, p: 1 });
    F.tube(L - 6.6, 0, 3.28, 'S', { r: 7, p: 1 });
    gdoor(F, -L + 0.8, -0.2, fl, 'W', 2, 2.4);
    steps(F, -L, -0.2, 'E', 2.4, fl);
    F.slab(-L - 0.6, -1.5, -L + 0.8, 1.1, fl, { k: 'stone', c: '#8f8b80', t: 1.2 });
    const D = F.local(365.1, 155.2);
    gdoor(F, D[0], W, 0.2, 'S', 1.8, 2.3);
    // roof: four rows of panels and the head of the stair
    for (const [a, b] of [
      [-37, -17],
      [-6, 23],
    ]) {
      solar(F, a, b, -9.6, -2, H + 0.1, 3);
      solar(F, a, b, 2, 9.6, H + 0.1, 3);
    }
    solar(F, 35.2, 37.8, -9, 9, H + 0.1, 6);
    block(F, 25.5, 34.5, -8.5, 1.5, H, H + 2.7, { ...BLANK, c, roof: '#aaa598' });
    block(F, -13.4, -9.8, 0.2, 3.2, H, H + 0.5, { ...BLANK, c: '#5b5954', roof: '#3b3a37' });
    F.unsure('Only this first lobby was filmed, through the glass; what follows behind it was not seen', L + 1, 0.4, 2);
    F.unsure('A photo shows the Experiential Learning Lab (3rd floor); the way there is not known', L + 1, -1, 2.5);
    F.unsure('North half of this end wall is hidden behind trees in every picture', L + 0.6, -7, 4);
    F.unsure('West door: seen on the map only', -L - 0.6, -0.2, 2.2);
    // the raised link: second floor only, open air below
    F.mass(
      [
        [-11.05, W + 0.02],
        [-5.34, W + 0.02],
        [-5.31, 27.46],
        [-10.91, 27.43],
      ],
      2 * fh,
      11,
      { style: 'concrete', c: '#d8cdb6', fh: 3.6, roof: '#bfb298', parapet: 0.35, skip: [0, 2] },
    );
    F.detail(() => {
      for (let v = 12.4; v < 27; v += 2.9) F.box(-8.18, v, 2 * fh - 0.32, 5.6, 0.34, 0.28, '#d9d1c0', { no: 'u' });
    });
    for (const v of [15.3, 21.1]) F.tube(-8.2, v, 2 * fh - 0.32, 'E', { r: 8, p: 0.8 });
    F.unsure('The link hangs at second floor height (map); how it is held up and the paving below: not seen', -8.2, 19, 2.4);
    const say = (u, v, d, w, t) =>
      F.person(u, v, -0.0 + ground(...F.uv(u, v)) + 0.16 - EEY, d, w, { hub: [-7.6, 17.6], ...(t ? { say: [t] } : {}) });
    say(
      -8.5,
      17.2,
      70,
      'b',
      'Yahan hawa achhi aati hai. Lab mein toh sirf solder ki smell. || There is a good breeze here. In the lab there is only the smell of solder.',
    );
    say(
      -6.8,
      18.1,
      250,
      'g',
      'Main do minute ke liye {aaya tha|aayi thi}. Ek ghanta ho gaya. || I came for two minutes. That was an hour ago.',
    );
    F.person(L + 8, -0.6, ground(...F.uv(L + 8, -0.6)) + 0.5 - EEY, 'W', 'p');
    F.entrance(L, 0, 'E', 3);
    const [u, v] = F.local(419, 142);
    F.arrive('Department of Electrical engineering', u, v, EEW.hAt(8) - EEY, 'W');
  },
});
// ---- Girish Gaitonde: five storeys, white, an orange part and a dark glass strip at the north-east corner, a slot of sky on the north side. Closed: nobody could show the inside
RP.push({
  id: 'gaitonde',
  name: 'Girish Gaitonde Building',
  b: 33,
  x: 375,
  z: 184,
  yaw: 3.33,
  y: GGY,
  size: 22,
  build(F) {
    const G = (x, z) => F.local(x, z),
      fh = 4.15,
      H = 5 * fh,
      c = '#ebe8df',
      N = -13.1,
      E = 15.89,
      o = { style: 'concrete', c, fh },
      REST = [
        [391.1, 196.2],
        [376.6, 197.2],
        [376.4, 194.3],
        [371.3, 194.1],
        [371.2, 197.1],
        [357.9, 195.1],
      ].map((p) => G(...p)),
      R = [[-13.36, N], [-1.3, N], [-1.3, -5], [2, -5], [2, N], [E, N], ...REST];
    skirt(F, R);
    F.mass(R, 0, H, { ...o, roof: '#b3ada0', parapet: 0.8 });
    // north-east corner: orange wall with a grid of joints to the north and, for about 7 m, to the east; then a dark glass strip, then white
    {
      const OG = '#d9a068',
        j = 0.42,
        T = (l, h) => [
          [0, 0],
          [l * j, 0],
          [l * j, h * j],
          [0, h * j],
        ];
      F.quad(
        [
          [5.2, 0, N - 0.07],
          [E + 0.07, 0, N - 0.07],
          [E + 0.07, H + 0.8, N - 0.07],
          [5.2, H + 0.8, N - 0.07],
        ],
        [0, 0, -1],
        OG,
        1,
        T(E - 5.13, H + 0.8),
      );
      F.quad(
        [
          [E + 0.07, 0, N - 0.07],
          [E + 0.07, 0, N + 7],
          [E + 0.07, H + 0.8, N + 7],
          [E + 0.07, H + 0.8, N - 0.07],
        ],
        [1, 0, 0],
        OG,
        1,
        T(7.07, H + 0.8),
      );
    }
    glaze(F, E, N + 7.05, E, N + 9.4, 1, H - 0.4, { m: 2, f: '#3c4042', bars: [1, 2, 3, 4].map((i) => i * fh) });
    for (const [a, b] of [[-13, -2]])
      acs(
        F,
        a,
        b,
        N,
        -1,
        [1, 2, 3, 4].map((i) => i * fh + 0.55),
        0.35,
      );
    // the notch on the south side with the door
    const [su, sv] = G(373.85, 194.2);
    gdoor(F, su, sv, 0.24, 'S', 2.6, 2.7);
    {
      const p = [
        [371.3, 194.1],
        [376.4, 194.3],
        [376.6, 197.2],
        [371.2, 197.1],
      ].map((q) => G(...q));
      F.deck(p, 0.24, { k: 'stone', c: '#96978a', t: 1.3, edge: '#9a9588', no: 'd' });
      F.deck(p, 3.2, { k: 'concrete', c: '#c9c4b8', t: 0.2, walk: false });
    }
    const [nu] = G(366.2, 171.4);
    gdoor(F, nu, N, 0.2, 'N', 2, 2.4);
    solar(F, -12, -2.4, -3.5, 10, H + 0.1, 6);
    solar(F, 3, 14.5, -11.5, 9.5, H + 0.1, 9);
    F.unsure('Class room EEG 401 (4th floor) has a photo on the EE page; its place and the way up are not known', su, sv + 1.6, 2.1);
    F.unsure('The EE canteen is on the second floor (map listing). The way up and the room were not seen', nu, N - 1, 2.2);
    F.unsure('Orange toward the corridor: seen between trees, how wide it is (about 7 m) is an estimate', E + 0.8, N + 4, 4);
    F.entrance(su, sv + 3, 'S', 4);
    F.person(su + 1.4, sv + 4, ground(...F.uv(su + 1.4, sv + 4)) + 0.16 - GGY, 20, 'g');
    const [u, v] = G(374, 204);
    F.arrive('Girish Gaitonde Building', u, v, ground(374, 204) + 0.16 - GGY, 'N');
  },
});
// ---- the power house in front of it: a low cream building, a curved concrete canopy over a dark green double door; bicycle hoops on the yard
RP.push({
  id: 'eeyard',
  name: 'Electrical Engineering',
  b: -1,
  x: 397.2,
  z: 171.75,
  yaw: 2.3,
  y: 58.4,
  size: 18,
  build(F) {
    const y = ground(397.2, 170.6) + 0.16 - F.y;
    gdoor(F, 0, -0.1, y, 'N', 2.4, 2.5, { c: '#1f3b33', f: '#27493f' });
    const r = [...Array(9)].map((_, i) => {
      const a = PI + (i * PI) / 8;
      return [3.1 * cos(a), 2.3 * sin(a)];
    });
    F.deck([...r, [3.1, 0.3], [-3.1, 0.3]], y + 3.1, {
      k: 'concrete',
      c: '#b8ac92',
      t: 0.42,
      edge: '#d8c8a6',
      under: '#d9d2c2',
      walk: false,
    });
    F.tube(0, -1, y + 2.66, 'E', { r: 7 });
    // the taller house of blue corrugated sheet between this one and the Seminar Hall
    {
      const [u, v] = F.local(407.4, 182.3),
        b = ground(407.4, 182.3) - F.y;
      F.box(u, v, b - 1, 4.4, 7.7, 10.6, '#3d6fb0', { k: 17, solid: true, block: true, no: 'd', ct: '#8d9498', kt: 17 });
      F.box(u, v, b + 6.7, 4.7, 0.14, 10.9, '#7f878b', { k: 17 });
      F.unsure('A house of blue sheet stands about here (good to 5 m); what it is was not seen', u - 3.2, v - 2, b + 1.7);
    }
    F.unsure('Name of this low building is from the map; which side its green door faces is a best guess', 0, -2, 2.3);
  },
});
// ---- the yard between Electrical, Gaitonde and the corridor: small grey-brown blocks with light cross lines, rows of bicycles in steel hoops, a planted island, a red cabinet
RP.push({
  id: 'yard',
  name: 'Electrical Engineering',
  b: -1,
  x: 418,
  z: 160,
  yaw: 0,
  y: 58.4,
  size: 21,
  build(F) {
    const G = (u, v) => ground(...F.uv(u, v)) - F.y,
      NU = 10,
      NV = 6,
      U = (i) => -14 + i * 2.86,
      V = (j) => -10 + (j * 10) / 3,
      Y = [...Array(NU + 1)].map((_, i) =>
        [...Array(NV + 1)].map(
          (_, j) =>
            max(
              ...[
                [0, 0],
                [0.8, 0],
                [-0.8, 0],
                [0, 0.8],
                [0, -0.8],
              ].map(([a, b]) => G(U(i) + a, V(j) + b)),
            ) + 0.13,
        ),
      ),
      at = (u, v) => {
        const i = max(0, min(NU - 1, Math.floor((u + 14) / 2.86))),
          j = max(0, min(NV - 1, Math.floor((v + 10) * 0.3))),
          f = (u - U(i)) / 2.86,
          g = (v - V(j)) * 0.3;
        return (Y[i][j] * (1 - f) + Y[i + 1][j] * f) * (1 - g) + (Y[i][j + 1] * (1 - f) + Y[i + 1][j + 1] * f) * g;
      };
    for (let i = 0; i < NU; i++)
      for (let j = 0; j < NV; j++) {
        if (!j && i < 3) continue;
        const a = U(i),
          b = U(i + 1),
          c = V(j),
          d = V(j + 1),
          q = [Y[i][j], Y[i + 1][j], Y[i + 1][j + 1], Y[i][j + 1]],
          T = [
            [c * BX, a * BY],
            [c * BX, b * BY],
            [d * BX, b * BY],
            [d * BX, a * BY],
          ];
        F.quad(
          [
            [a, q[0], c],
            [b, q[1], c],
            [b, q[2], d],
            [a, q[3], d],
          ],
          [0, 1, 0],
          '#93877a',
          BK,
          T,
        );
        F.quad(
          [
            [a - 0.1, q[0] + 0.012, c],
            [a + 0.1, q[0] + 0.012, c],
            [a + 0.1, q[3] + 0.012, d],
            [a - 0.1, q[3] + 0.012, d],
          ],
          [0, 1, 0],
          '#cdbb84',
          BK,
          [
            [c * BX, 0],
            [c * BX, 0.2 * BY],
            [d * BX, 0.2 * BY],
            [d * BX, 0],
          ],
        );
        const p = (q[0] + q[3]) / 2,
          r = (q[1] + q[2]) / 2,
          [x, z] = F.uv((a + b) / 2, (c + d) / 2),
          k = abs(r - p),
          e = { x, z, hw: (d - c) / 2 + 0.02, hl: (b - a) / 2 + 0.02, s: r >= p ? 1 : -1, c: 0, y: F.h(min(p, r)) };
        if (k > 0.004) Object.assign(e, { k, n: 12, run: (b - a) / 12, rise: k / 12 });
        addFloor(e);
      }
    F.paved?.(-14, -6.7, 14.6, 10);
    F.paved?.(-5.4, -10, 14.6, -6.7);
    // about 35 bicycles: north and south of the way to the hollow part, and a few along the corridor
    for (const [a, b, c, d, n] of [
      [-3.6, -7.2, 11, -7.2, 13],
      [-13, 7.8, 8.4, 7.8, 17],
      [13.2, -9.4, 13.2, -4, 5],
    ])
      cycles(F, a, b, c, d, n, { hoop: 1, lift: 0.12 });
    // planted island at the mouth of the gap: kerb, clipped hedge, a tree
    const bed = (u, v, w, d, y, h, t) => {
      for (const s of [-1, 1]) {
        F.box(u + s * (w / 2 - 0.1), v, y - 0.5, 0.2, 0.72, d, '#bdb8ab', { k: 3, solid: true, no: 'd' });
        F.box(u, v + s * (d / 2 - 0.1), y - 0.5, w - 0.4, 0.72, 0.2, '#bdb8ab', { k: 3, solid: true, no: 'dew' });
        F.box(u + s * (w / 2 - 0.5), v, y, 0.5, h, d - 0.5, '#4a7433', { k: 'leaf', no: 'd', solid: true });
        F.box(u, v + s * (d / 2 - 0.5), y, w - 1.5, h, 0.5, '#4a7433', { k: 'leaf', no: 'dew', solid: true });
      }
      F.quad(
        [
          [u - w / 2, y + 0.12, v - d / 2],
          [u + w / 2, y + 0.12, v - d / 2],
          [u + w / 2, y + 0.12, v + d / 2],
          [u - w / 2, y + 0.12, v + d / 2],
        ],
        [0, 1, 0],
        '#6b5a45',
        3,
        [
          [0, 0],
          [w, 0],
          [w, d],
          [0, d],
        ],
      );
      tree(F, u, v, y, t, t * 0.42);
    };
    bed(-18, -3.2, 7, 3.6, G(-18, -3.2), 0.85, 5.2);
    bed(10.4, 3.4, 2.5, 2.4, at(10.4, 3.4), 0.6, 3.6);
    // the red cabinet beside the corridor and the grey clad box west of it
    {
      const y = at(13.4, 5);
      F.box(13.5, 5, y - 0.2, 0.8, 2, 1.2, '#7d433a', { k: 5, solid: true, block: true, no: 'd' });
      F.detail(() => {
        F.box(13.09, 5, y + 0.12, 0.02, 1.55, 0.02, '#5b1a15');
        for (const s of [-0.12, 0.12]) F.box(13.08, 5 + s, y + 0.85, 0.03, 0.16, 0.03, '#d5d5d0', { k: 5 });
      });
      const g = at(11, 5.7);
      F.box(11, 5.7, g - 0.2, 1.15, 1.5, 0.9, '#a3a6a4', { k: 17, solid: true, block: true, no: 'd' });
    }
    // lamp posts with round heads, a low steel rail along the north edge
    for (const [u, v] of [
      [-6.4, 2.7],
      [4.6, -3.9],
      [-13.2, 3.6],
    ]) {
      const y = at(u, v);
      F.box(u, v, y - 0.1, 0.1, 3.3, 0.1, '#5d6364', { k: 5, solid: true, no: 'ud' });
      F.detail(() => {
        turned_(
          F,
          u,
          v,
          [
            [0.1, y + 3.1],
            [0.2, y + 3.18],
            [0.2, y + 3.34],
          ],
          8,
          '#f4efdc',
          9,
        );
        turned_(
          F,
          u,
          v,
          [
            [0.36, y + 3.32],
            [0.28, y + 3.46],
            [0.02, y + 3.54],
          ],
          8,
          '#4f5556',
          5,
        );
      });
      F.glow(u, v, y + 3.1, 8, 0.6);
    }
    for (let i = 0; i < 5; i++) {
      const a = -4.6 + i * 3.2;
      F.rail(
        [
          [a, -9.75],
          [a + 3, -9.75],
        ],
        at(a + 1.5, -9.75) - 0.05,
        { style: 'pipe', c: STEEL, h: 0.55, pipes: [0.5], post: 1.5 },
      );
    }
    F.unsure('Paving, bicycles, beds, lamps and the red cabinet were seen; their places are good to about 3 m', 2, 1.2, 1.7);
    F.person(5.2, 1.2, at(5.2, 1.2), 'E', 'b', { say: ['Cycle kahan lagayi thi? Har shaam yahi khoj chalti hai.'] });
  },
});
// ---- the one-storey Seminar Hall close beside the corridor
RP.push({
  id: 'seminar',
  name: 'Seminar Hall',
  b: -1,
  x: 420.5,
  z: 181.5,
  yaw: 2.3,
  y: SEY,
  size: 13,
  build(F) {
    const L = 9.6,
      W = 5.9,
      h = 3.9,
      c = '#e4dac6',
      BR = '#7d5b45';
    skirt(
      F,
      [
        [-L, -W],
        [L, -W],
        [L, W],
        [-L, W],
      ],
      -1.6,
    );
    block(F, -L, L, -W, W, 0, h, { ...BLANK, c });
    F.slab(-L - 0.5, -W - 0.6, L + 0.5, W + 0.6, h + 0.42, {
      k: 'concrete',
      c: '#8f918c',
      edge: BR,
      t: 0.42,
      walk: false,
      under: '#d9d2c2',
    });
    // fluted panels on the long side to the yard, a wire cage with four outdoor units on it
    panel(F, -L, -W, L, -W, 0.1, h, '#e7dfca', 17, 0.03);
    F.detail(() => {
      const v = -W - 0.9,
        a = -3.6,
        b = 3.2;
      for (let i = 0; i < 4; i++) F.box(a + 0.9 + i * 1.65, -W - 0.42, 1.1, 0.95, 0.66, 0.4, '#e4e3dc', { no: 's' });
      F.sheer([a, v], [b, v], 0.85, 1.35, '#4b4f50', 12);
      for (const u of [a, b]) F.sheer([u, v], [u, -W], 0.85, 1.35, '#4b4f50', 12);
      F.box((a + b) / 2, -W - 0.45, 0.8, b - a, 0.06, 0.9, '#6d7274', { k: 5 });
      for (const s of [1, -1])
        F.quad(
          [
            [a - 0.1, 2.62, -W],
            [b + 0.1, 2.62, -W],
            [b + 0.1, 2.3, v - 0.15],
            [a - 0.1, 2.3, v - 0.15],
          ],
          [0, s, -0.3 * s],
          '#9aa0a0',
          17,
          [
            [a, 0],
            [b, 0],
            [b, 1],
            [a, 1],
          ],
        );
    });
    // east side: a low platform and a flat canopy, the blue double door toward its north end
    const D = -2.6,
      y = 0.2;
    F.slab(L, -4.1, L + 1.35, 1.8, y, { k: 'stone', c: '#a39d8e', t: 1.6 });
    F.slab(L, -4.1, L + 1.4, 1.5, 2.95, { k: 'concrete', c: '#b8ad98', edge: '#c9c2b0', t: 0.18, walk: false });
    F.detail(() => {
      F.box(L + 0.03, D, y, 0.06, 2.15, 1.5, '#4a4f50', { k: 5 });
      for (const s of [-0.36, 0.36]) F.box(L + 0.07, D + s, y + 0.02, 0.05, 2.08, 0.7, '#2f62a8', { k: 4 });
      F.box(L + 0.11, D + 0.2, y + 1.1, 0.02, 0.6, 0.14, '#cfd8da', { k: 5 });
      for (const u of [-6, -1, 4]) {
        const v = W;
        F.box(u, v + 0.3, 1.1, 0.9, 0.6, 0.4, '#e4e3dc', { no: 'd' });
        for (const q of [-0.6, 0.6])
          F.quad(
            [
              [u + q, 0.95, v],
              [u + q, 0.95, v + 0.62],
              [u + q, 1.95, v + 0.62],
              [u + q, 1.95, v],
            ],
            [Math.sign(q), 0, 0],
            '#4b4f50',
            12,
            [
              [0, 0.1],
              [0.6, 0.1],
              [0.6, 0.9],
              [0, 0.9],
            ],
          );
        F.quad(
          [
            [u - 0.6, 0.95, v + 0.62],
            [u + 0.6, 0.95, v + 0.62],
            [u + 0.6, 1.95, v + 0.62],
            [u - 0.6, 1.95, v + 0.62],
          ],
          [0, 0, 1],
          '#4b4f50',
          12,
          [
            [0, 0.1],
            [1.2, 0.1],
            [1.2, 0.9],
            [0, 0.9],
          ],
        );
      }
    });
    F.tube(L + 0.7, D + 0.6, 2.76, 'S', { r: 7 });
    F.unsure('Inside of the Seminar Hall: no picture was found. The blue door was seen, its exact place not', L + 1.1, D, 2);
    F.person(L + 0.75, 0.6, y, 'E', 'b', {
      say: [
        'Talk ke baad samosa milta hai, aisa suna hai. Main toh talk ke liye {aaya|aayi} hoon. || I hear there are samosas after the talk. I came for the talk, of course.',
      ],
    });
  },
});
// ---- Metallurgy: white brick and royal blue bands; a passage end to end; a stair behind the pierced screen at the corridor end
RP.push({
  id: 'metal',
  name: 'Metallurgical Engineering & Materials Science',
  b: 47,
  x: 376.2,
  z: 224.15,
  yaw: 2.77,
  y: MEY,
  size: 42,
  build(F) {
    const L = 39.2,
      W = 11.7,
      fh = 3.6,
      n = 4,
      H = n * fh,
      a = -1.6,
      b = 1.4,
      E = L - 4.6,
      bl = '#27509c',
      V1 = 8.2,
      o = { style: 'concrete', c: '#dcd8cc', fh, roof: '#a39e92' },
      fl = 0.25,
      ST = '#e9e3d6',
      WB = '#efece3';
    skirt(F, [
      [-L, -W],
      [L, -W],
      [L, W],
      [-L, W],
    ]);
    block(F, -L, L, -W, a - 0.2, 0, fh, { ...o, skip: 'S' });
    block(F, -L, E, b + 0.2, W, 0, fh, { ...o, skip: 'NE' });
    block(F, E, L, V1, W, 0, fh, { ...o, skip: 'NW' });
    F.mass(
      [
        [-L, -W],
        [L, -W],
        [L, b + 0.2],
        [E, b + 0.2],
        [E, V1],
        [L, V1],
        [L, W],
        [-L, W],
      ],
      fh,
      H,
      { ...o, parapet: 0.6, skip: [2, 3, 4] },
    );
    block(F, E, L, b + 0.2, V1, 3 * fh, H - 0.02, { ...o, skip: 'NSW' });
    passage(F, -L, E, a, b, fl, 2.8, { floor: '#cfc9b9', c: '#ebe5d3' });
    F.slab(E, a, L, b, fl, { k: 'tile', c: '#cfc9b9', t: 0.5 });
    F.wall(E, a - 0.1, L, a - 0.1, { y: fl, h: fh - fl, t: 0.2, c: WALL });
    dark(F, -L + 0.05, -W + 0.05, E - 0.05, W - 0.05, fh + 0.8);
    dark(F, E - 0.05, -W + 0.05, L - 0.05, b + 0.15, fh + 0.8);
    // dark patterned bands across the floor, a band of windows on the south side: what shows through the west door
    F.detail(() => {
      for (let u = -L + 1.6; u < L - 1; u += 2.4) {
        floorBand(F, u, u + 0.5, a + 0.35, b - 0.35, fl + 0.012, '#4d4a45');
        floorBand(F, u + 0.85, u + 1.45, -0.4, 0.2, fl + 0.012, '#77726a');
      }
    });
    for (let u = -L + 1.4; u < E - 3; u += 4.4) glaze(F, u, b, u + 3.4, b, fl + 1.15, fl + 2.45, { m: 4, f: '#5d6163' });
    // west end: bricks between blue bands, four storeys, smooth white top floor under the edge of a curved sheet roof
    for (const [p, q] of [
      [-W, -2.3],
      [2.1, W],
    ]) {
      for (let i = 0; i < n; i++)
        panel(F, -L, q, -L, p, i ? i * fh + 0.05 : -0.4, i < 3 ? (i + 1) * fh - 0.62 : H + 0.6, WB, i < 3 ? 6 : 0, 0.05);
      for (let i = 1; i < n; i++) F.box(-L - 0.06, (p + q) / 2, i * fh - 0.62, 0.14, 0.67, q - p, bl, { no: 'e' });
    }
    for (const v of [-W + 0.25, -2.35, 2.15, W - 0.25]) F.box(-L - 0.09, v, -0.6, 0.2, H + 1.2, 0.5, bl, { no: 'ed' });
    panel(F, -L, 1.9, -L, -2.1, 2.9, H + 0.6, WB, 0, 0.05);
    for (let i = 1; i < n; i++) {
      const y = i * fh + 0.7;
      glaze(F, -L - 0.05, 1.8, -L - 0.05, -2, y, y + 1.25, { m: 4, f: '#8b8e8c' });
      F.box(-L - 0.22, -0.1, y + 1.3, 0.5, 0.1, 4, '#6c6a64', { no: 'e' });
      F.box(-L - 0.15, -0.1, y - 0.95, 0.34, 0.12, 4, '#6c6a64', { no: 'e' });
    }
    F.detail(() => {
      for (const v of [-0.9, 0.4]) F.box(-L - 0.32, v, 2 * fh + 0.75, 0.34, 0.56, 0.85, '#e4e3dc');
    });
    F.box(-L - 0.35, -0.1, 2.86, 0.8, 0.1, 3.9, '#5d5a52', { no: 'e' });
    F.sign(NAMES.mems, -L - 0.08, -0.1, 3.35, 3.6, 0.62, 'W', { bg: BLUE, rim: '#e8e8e4' });
    F.wall(-L + 0.1, a - 0.2, -L + 0.1, b + 0.2, { y: 0, h: fh, t: 0.2, c: WB, holes: [{ at: 1.7, w: 2.4, y0: fl, h: 2.55 }] });
    F.pane(-L + 0.2, -1.25, -L + 1.3, -1.25, fl, 2.5);
    F.pane(-L + 0.2, 1.05, -L + 1.3, 1.05, fl, 2.5);
    F.slab(-L - 1.5, -1.7, -L, 1.5, fl, { k: 'cloth', c: '#2f8f52', edge: '#8f8b80', t: 1.4 });
    {
      const [x, z] = F.uv(-L - 6.9, -0.1);
      steps(F, -L - 1.5, -0.1, 'E', 3, fl, (fl + F.y - ground(x, z) - 0.16) * 6 > 5.4 ? 0 : 6);
    }
    /* a ramp; plain steps where it would reach into the road */ F.slab(-L - 0.9, -W - 0.8, -L + 23.5, W + 0.8, H + 0.78, {
      k: 'sheet',
      c: '#8f9490',
      edge: '#6f7370',
      t: 0.14,
      walk: false,
      under: '#a8aaa4',
    });
    solar(F, -13, L - 2, -9.5, -1, H + 0.1, 3);
    solar(F, -13, L - 2, 1, 9.5, H + 0.1, 3);
    F.detail(() => {
      const C = (v, y0, w, h) => F.box(-L - 0.22, v, y0, 0.22, h, w, '#4c7a35', { k: 'leaf', no: 'e' });
      C(3.1, 0.1, 1.5, 3);
      C(3.4, 3, 1.9, 2.2);
      C(3.2, 5, 1.1, 1);
    });
    F.hedge(-L - 1.5, -W + 1, -L - 1.5, -3, -1.1, { h: 1.9, w: 0.9 });
    F.hedge(-L - 1.5, 3, -L - 1.5, W - 1, -1.1, { h: 1.9, w: 0.9 });
    // bicycles along the road on both sides of the door, a low pipe fence between them and the shrubs
    for (const [a, b] of [
      [-W + 0.4, -2.7],
      [2.5, W - 0.2],
    ]) {
      cycles(F, -L - 3.5, a, -L - 3.5, b, 11);
      const m = (a + b) / 2;
      for (const [p, q] of [
        [a, m],
        [m, b],
      ]) {
        const [x, z] = F.uv(-L - 2.35, (p + q) / 2);
        F.rail(
          [
            [-L - 2.35, p],
            [-L - 2.35, q],
          ],
          ground(x, z) - F.y,
          { style: 'pipe', c: STEEL, h: 0.8, pipes: [0.5] },
        );
      }
    }
    // stair hall at the corridor end: two flights a floor, up to the second floor
    F.slab(E, b, L, V1, fl - 0.005, { k: 'stone', c: '#8f8b80', t: 0.5 });
    F.wall(E - 0.1, b, E - 0.1, V1, { y: fl, h: 3 * fh - fl, t: 0.2, c: ST });
    F.wall(E, V1 - 0.1, L, V1 - 0.1, { y: fl, h: 3 * fh - fl, t: 0.2, c: ST });
    F.wall(E, b + 0.1, L, b + 0.1, { y: fh, h: 2 * fh, t: 0.2, c: ST });
    for (let i = 0; i < 2; i++) {
      const y0 = i ? i * fh + 0.1 : fl,
        y1 = (i + 1) * fh + 0.1,
        m = (y0 + y1) / 2,
        ld = { t: 0.2, k: 'mosaic', c: '#b9b1a2' };
      F.stair(E + 1.05, 3.4, 'S', 1.7, 3.06, y0, m, { solid: false, rail: 'L' });
      F.slab(E + 0.02, 6.43, L - 0.1, V1 - 0.2, m, ld);
      F.stair(L - 1.15, 6.46, 'N', 1.7, 3.06, m, y1, { solid: false, rail: 'L' });
      F.slab(E + 0.02, b + 0.2, L - 0.1, 3.43, y1, ld);
      F.rail(
        [
          [E + 1.95, 3.43],
          [L - 2.05, 3.43],
        ],
        y1,
      );
      F.rail(
        [
          [E + 1.95, 6.43],
          [L - 2.05, 6.43],
        ],
        m,
      );
      if (i)
        F.rail(
          [
            [E + 0.05, 3.43],
            [E + 1.95, 3.43],
          ],
          y1,
        );
      gdoor(F, E, 2.4, y1, 'E', 1.4, 2.2);
      F.tube(L - 2.3, 2.4, y1 + fh - 0.35, 'E');
      F.tube(L - 2.3, 7.2, m + fh - 0.4, 'E');
    }
    F.box((E + L) / 2, 7.2, fl, 4.4, 1.45, 1.55, ST, { solid: true, block: true, no: 'd' });
    F.box(L - 1.15, 5.5, fl, 1.7, 1.4, 1.9, ST, { solid: true, block: true, no: 'd' });
    for (const [v0, v1] of [
      [b + 0.1, W],
      [-W, a - 0.1],
    ]) {
      for (let i = 0; i <= n; i++)
        F.box(L + 0.12, (v0 + v1) / 2, i ? i * fh - 0.35 : -1.2, 0.34, i ? 0.9 : 1.65, v1 - v0, bl, { no: i ? '' : 'd' });
      for (let i = 0; i < n; i++)
        screen(F, L + 0.12, v0, L + 0.12, v1, i ? i * fh + 0.55 : 0.45, (i + 1) * fh - 0.35, '#f1eee6', v0 > 0 && i < 3);
      stop(F, L + 0.12, v0, L + 0.12, v1, -1, H);
      const [x, z] = F.uv(L + 0.12, (v0 + v1) / 2);
      addBlock({ x, z, hw: 0.12, hl: (v1 - v0) / 2, s: sin(F.ang()), c: cos(F.ang()), y0: F.y, y1: F.y + 0.45 });
    }
    F.box(L + 0.12, (a + b) / 2, 3.05, 0.34, H - 3.05, b - a + 0.2, bl, { no: 'd' });
    for (let i = 1; i < n; i++) panel(F, L + 0.29, a, L + 0.29, b, i * fh + 0.55, (i + 1) * fh - 0.35, WB, 0, 0.01);
    F.unsure('Doors and rooms along this passage: only the view through the west door was seen', -8, -0.1, 1.7);
    F.unsure('The stair is seen through the screen; how its flights turn is a best guess. Upper floors not seen', E + 1.6, 2.5, fh + 1.7);
    F.person(E + 0.7, 2.5, 2 * fh + 0.1, 'E', 'g', {
      say: [
        'Jaali se poora corridor dikhta hai, aur neeche se koi mujhe nahi dekh sakta. || Through the screen I see the whole corridor, and from below nobody can see me.',
      ],
    });
    F.person(-L + 7, -0.6, fl, 'W', 'p', {
      say: [
        'Dekhiye, corridor seedha hai. Phase diagram utna seedha nahi hota. || Look, the corridor is straight. A phase diagram is not that straight.',
      ],
    });
    F.entrance(L, -0.1, 'E', 3);
    F.arrive('Metallurgical Engineering & Materials Science', L + 9, -0.1, MEW.hAt(MEW.T - 9) - MEY, 'W');
  },
});
// ---- Civil: three storeys, the café on the roof
RP.push({
  id: 'civil',
  name: 'Department of Civil engineering',
  b: 19,
  x: 368.4,
  z: 64,
  yaw: 2.956,
  y: CVY,
  size: 44,
  build(F) {
    const L = 39.75,
      W = 11.9,
      vc = 0.3,
      c = '#ddd6c0',
      X = -11.1,
      LV = [CVF, 4.5, 8.3, 12.1],
      WR = '#efece4',
      J = '#8d7a68';
    const q = sister(F, {
        L,
        W,
        vc,
        LV,
        c,
        cross: X,
        terrace: true,
        accent: '#a8362e',
        ak: 3,
        plaster: '#dfb497',
        riser: '#cbc8bf',
        jc: '#efe9e0',
        stair: '#3e3d3b',
        lfloor: '#26282a',
        floor: '#8a8074',
        cc: '#ece4c8',
        wood: '#a5744c',
        upper: 'Upper floors: grey corridors and rooms were seen in a video, their places were not',
      }),
      { A, B, U0, VB, VN, VS, fl, top } = q;
    // black granite lobby with thin white stripes, brown corridor with white cross bands; deep dark windows on the north side, dark glazed doors on the south side
    F.detail(() => {
      for (const u of [1.2, 2.1, 3, 3.9, 4.8, 5.7]) floorBand(F, U0 + u, U0 + u + 0.09, A - 0.9, VS - 0.4, fl + 0.012, '#d9d8d2');
      for (let u = -L + 2.4, i = 0; u < U0 - 1; u += 2.2, i++)
        floorBand(F, u, u + 0.4, i % 2 ? A + 0.1 : A + 1, i % 2 ? B - 1 : B - 0.1, fl + 0.012, '#e4e0d4');
    });
    for (let u = -L + 3; u < U0 - 3; u += 4.6)
      for (const d of [0, 0.95]) glaze(F, u + d + 0.6, A, u + d, A, fl + 0.55, fl + 2.4, { m: 1, f: '#3a3d3e' });
    for (let u = -L + 2.2; u < U0 - 3; u += 4.4)
      if (abs(u + 1.4 - X) > 3.2) glaze(F, u, B, u + 2.8, B, fl + 0.04, fl + 2.6, { m: 3, f: '#26292a', bars: [fl + 2.05] });
    F.sign('CIVIL\nENGINEERING', L - 0.04, vc + 0.72, fl + 1.55, 1.1, 0.5, 'E', { bg: '#d5dbd8', fg: '#2d6fb5', board: false });
    F.sign('DEPARTMENT OF CIVIL ENGINEERING', U0 + 0.17, vc, fl + 3.05, 2.2, 0.22, 'E', { bg: '#14181d', fg: '#e8ecef', board: false });
    F.unsure('Seminar Hall, Department Office, Photogrammetry & Remote Sensing Lab: seen, but not where', -20, vc, fl + 1.5);
    // west end: rough white brick between cream bands, a smooth cream top, two pierced panels over the glass door
    for (const [p, r] of [
      [-W, -1.5],
      [2.1, W],
    ]) {
      panel(F, -L, r, -L, p, 0, 3.55, WR, 14, 0.05);
      panel(F, -L, r, -L, p, 4.1, 7.7, WR, 14, 0.05);
      for (const y of [3.55, 7.7]) F.box(-L - 0.06, (p + r) / 2, y, 0.12, 0.55, r - p, '#e6dfc6', { k: 3, no: 'e' });
      panel(F, -L, r, -L, p, 8.25, top + 0.95, '#e9e4cc', 0, 0.05);
    }
    panel(F, -L, 2.1, -L, -1.5, 3.2, top + 0.95, '#e6dfc6', 0, 0.05);
    for (const [y0, y1] of [
      [4.7, 7.5],
      [8.7, 11.2],
    ]) {
      F.box(-L - 0.3, vc, y0 - 0.14, 0.6, 0.14, 3.1, '#6a5a4c', { no: 'e' });
      F.box(-L - 0.3, vc, y1, 0.6, 0.14, 3.1, '#6a5a4c', { no: 'e' });
      panel(F, -L, 1.75, -L, -1.15, y0, y1, '#2b2622', 0, 0.08);
      screen(F, -L, 1.75, -L, -1.15, y0, y1, J, false, 0.5);
    }
    F.sign('सिविल अभियांत्रिकी\nCivil Engineering', -L - 0.09, -4, 3.42, 3, 0.72, 'W', { bg: '#e6dfc6', fg: '#3a3a38', board: false });
    F.slab(-L - 0.8, vc - 1.5, -L, vc + 1.5, 3.0, { t: 0.14, walk: false, k: 'concrete', c: '#cfc7b0' });
    for (const v of [-8.5, -5, 4.5, 8]) F.plant(-L - 1.3, v, 0, { pot: false, h: 1.1, r: 0.8, c: v % 2 ? '#5d8a34' : '#4d7a33' });
    // north side: tall fins that rise over the roof, slanted soffits, air conditioners. South side: ledges and air conditioners
    for (let u = -L + 1; u < L; u += 3.3) F.box(u, -W - 0.38, 3.7, 0.24, top + 1.5 - 3.7, 0.76, '#dcd3b8', { k: 3, no: 's' });
    saw(F, -L, L, -W, -1, [4.3, 8.1], 1.25, 0.6, c);
    acs(F, -L, L, -W, -1, [3.5, 7.3], 0.4);
    saw(F, -L, X - 3.4, W, 1, [4.3, 8.1], 1.25, 0.55, c);
    saw(F, X + 3.4, L, W, 1, [4.3, 8.1], 1.25, 0.55, c);
    acs(F, X + 4, L, W, 1, [3.3, 7.1], 0.45);
    // south door: a big frame two storeys high, a small portal with the blue board in front of the door, dark passage to the corridor
    for (const s of [-1, 1]) F.box(X + s * 3.25, W + 0.5, -0.8, 0.5, 9.2, 1, '#d8cfb8', { k: 3, solid: true, block: true, no: 'd' });
    F.box(X, W + 0.5, 3.35, 6.2, 1, 1, '#ded6c0', { k: 3, no: 'ew' });
    F.box(X, W + 0.5, 7.4, 6.2, 1, 1, '#ded6c0', { k: 3, no: 'ew' });
    panel(F, X + 3, W, X - 3, W, 4.35, 7.4, '#8f8a7d', 3, 0.03);
    glaze(F, X + 2.6, W + 0.02, X - 2.6, W + 0.02, 4.5, 5.4, { m: 5 });
    panel(F, X + 3, W, X + 1.55, W, -0.3, 3.4, '#a39c8c', 3, 0.03);
    panel(F, X - 1.55, W, X - 3, W, -0.3, 3.4, '#a39c8c', 3, 0.03);
    F.slab(X - 1.6, B, X + 1.6, W, fl, { k: 'stone', c: '#4c4b49', t: 0.6 });
    for (const s of [-1, 1]) F.wall(X + s * 1.55, B + 0.2, X + s * 1.55, W, { y: fl, h: 3.3, t: 0.1, c: '#e4dcc4' });
    F.slab(X - 1.6, B + 0.2, X + 1.6, W, 3.8, { t: 0.15, walk: false, under: '#d9d4c6' });
    F.tube(X, B + 3, 3.63, 'E', { r: 8, p: 1.2 });
    F.wall(X - 1.6, W - 0.1, X + 1.6, W - 0.1, { y: fl, h: 3.3, t: 0.2, c: '#cfc7b2', holes: [{ at: 1.6, w: 2.1, y0: 0, h: 2.4 }] });
    F.sign('सिविल अभियांत्रिकी विभाग\nCIVIL ENGINEERING DEPARTMENT', X, W + 0.02, fl + 2.46, 2.1, 0.46, 'S', {
      bg: '#e2dac4',
      fg: '#2e2d2a',
      board: false,
    });
    F.slab(X - 1.9, W, X + 1.9, W + 1.9, fl, { k: 'stone', c: '#77736a', t: 1.3 });
    steps(F, X, W + 1.9, 'N', 3.6, fl);
    for (const s of [-1, 1]) {
      F.box(X + s * 1.7, W + 1.75, fl, 0.32, 2.45, 0.32, '#cfc6b0', { k: 3, solid: true, no: 'd' });
      F.plant(X + s * 2.35, W + 1.4, 0.16, { h: 0.9, r: 0.45, pot: '#a5563a' });
    }
    F.box(X, W + 0.95, fl + 2.45, 3.9, 0.5, 1.95, '#c9c0aa', { k: 3 });
    F.sign('सिविल अभियांत्रिकी विभाग\nCIVIL ENGINEERING DEPARTMENT', X, W + 1.98, fl + 2.47, 3.7, 0.44, 'S', {
      bg: '#2f5fc0',
      fg: '#dfe7f5',
    });
    // the steel lift on the south side of the lobby, in a dark granite wall, a wooden window at its left; it comes out on the roof right above. Its doors stay shut
    const LU = L - 4.7,
      lift = (y) =>
        F.detail(() => {
          const v = VS;
          F.box(LU, v - 0.1, y, 1.34, 2.25, 0.06, '#8d9294', { k: 5, no: 's' });
          F.box(LU, v - 0.14, y + 0.02, 1.06, 2.1, 0.03, '#bcc1c3', { k: 5, no: 's' });
          F.box(LU, v - 0.16, y + 0.02, 0.02, 2.1, 0.01, '#3a3d3f', { no: 's' });
          F.box(LU - 0.98, v - 0.1, y + 1.05, 0.13, 0.34, 0.04, '#d5d8d8', { k: 5, no: 's' });
          F.box(LU - 0.98, v - 0.09, y + 1.5, 0.21, 0.3, 0.02, '#f2efe4', { no: 's' });
        });
    F.detail(() => {
      F.box(LU, VS - 0.04, fl, 3.5, 3, 0.08, '#2b2c30', { k: 8, no: 's' });
      F.box(LU + 2.45, VS - 0.05, fl + 0.9, 1.1, 1.35, 0.1, '#7a4b2c', { k: 4, no: 's' });
      F.box(LU + 2.45, VS - 0.11, fl + 1, 0.86, 1.15, 0.02, '#3a4246', { k: 5, no: 's' });
    });
    lift(fl);
    F.unsure('Lift: steel door in dark granite seen in two films; that it stands here is likely, not proven', LU, VS - 0.7, fl + 1.7);
    // ---- the roof: a terrace with a parapet, the head of the stair, solar frames, and the café under white steel trusses
    const o = { k: 'concrete', c: '#b1aa9b', t: 0.26, no: 'd', edge: c };
    F.deck(
      [
        [-L, -W],
        [L, -W],
        [L, VN - 0.2],
        [U0 - 0.2, VN - 0.2],
        [U0 - 0.2, VS + 0.2],
        [L, VS + 0.2],
        [L, W],
        [-L, W],
      ],
      top,
      o,
    );
    F.slab(U0 - 0.2, VB, L, VS + 0.2, top, { k: 'concrete', c: '#b1aa9b', under: '#eceae2', edge: '#eceae2' });
    const pw = { y: top - 0.02, h: 1.1, t: 0.2, c: '#e2dbc6' };
    for (const [a, b, d, e] of [
      [-L, -W + 0.1, L, -W + 0.1],
      [L - 0.1, -W, L - 0.1, W],
      [L, W - 0.1, -L, W - 0.1],
      [-L + 0.1, W, -L + 0.1, -W],
    ])
      F.wall(a, b, d, e, pw);
    // the head of the stair and of the lift: one hall under the sheet roof, a glass double door to the west that stands open
    const Y = top,
      RH = 3.1,
      hw = { y: Y, h: RH - 0.13, t: 0.2, c: '#ddd6c2' },
      S0 = 26.6;
    F.wall(U0 - 0.1, VN - 0.2, U0 - 0.1, VS + 0.2, { ...hw, holes: [{ at: vc - VN + 0.2, w: 1.9, y0: 0, h: 2.3 }] });
    F.wall(U0, VN - 0.1, L, VN - 0.1, hw);
    F.wall(L - 0.12, VN - 0.2, L - 0.12, VS + 0.2, { ...hw, y: Y + 1.08, h: RH - 1.21 });
    F.wall(U0, VS + 0.1, L, VS + 0.1, hw);
    F.tube(U0 + 4, VB + 1.6, Y + RH - 0.2, 'S', { r: 7 });
    F.tube(U0 + 2, VS - 1.4, Y + RH - 0.2, 'E', { r: 6 });
    for (const e of [-1, 1]) {
      const v = vc + e * 0.93;
      F.pane(U0 - 0.2, v, U0 - 1.12, v, Y + 0.02, 2.2);
      F.detail(() => {
        for (const u of [U0 - 0.2, U0 - 1.1]) F.box(u, v, Y, 0.05, 2.25, 0.05, '#9ea4a6', { k: 5 });
        for (const y of [0, 1, 2.2]) F.box(U0 - 0.65, v, Y + y, 0.9, 0.05, 0.05, '#9ea4a6', { k: 5 });
      });
    }
    F.detail(() => F.box(U0 - 0.1, vc, Y + 2.25, 0.22, 0.06, 1.9, '#9ea4a6', { k: 5 }));
    lift(Y);
    F.detail(() => {
      for (const u of [LU + 2.6, LU - 1.85]) {
        F.box(u, VS - 0.03, Y, 1, 2.15, 0.06, '#8a5a36', { k: 4, no: 'ds' });
        F.box(u + 0.36, VS - 0.08, Y + 1, 0.04, 0.14, 0.05, '#c9c9c4', { k: 5 });
      }
    });
    block(F, LU - 1.4, LU + 1.4, VS + 0.2, VS + 2.2, Y, Y + 3.9, { ...BLANK, c: '#ddd6c2', roof: '#9a9c98' });
    F.unsure('The film shows a short passage with doors between lift and glass door; its plan is a guess', U0 + 2.6, 2.6, Y + 1.7);
    F.unsure('Videos show only the lift up here; that this stair goes on to the roof is a best guess', U0 + 3, VB + 0.6, Y + 1.8);
    // the sheet roof over the east end, with solar panels on it
    F.slab(S0, -W - 0.2, L + 0.3, 7.1, Y + RH, {
      t: 0.12,
      walk: false,
      k: 'sheet',
      c: '#9a9c98',
      under: '#dcddd6',
      kb: 17,
      edge: '#6f7370',
    });
    for (const [u, v] of [
      [S0 + 0.3, -11.4],
      [S0 + 0.3, -3.7],
      [S0 + 0.3, 3.7],
      [S0 + 0.3, 6.8],
      [U0 - 0.3, -11.4],
      [L - 0.5, -11.4],
    ])
      F.col(u, v, Y, RH - 0.12, { w: 0.14, c: '#efeee8', k: 5 });
    solar(F, S0 + 0.8, L - 0.4, -11.4, 3.6, Y + RH, 5);
    solar(F, -L + 1, -17.5, -10.5, 10.5, Y + 0.3, 5);
    // ---- the café: a sheet roof with a blue edge over the full width of the house, on white steel posts and trusses
    const C0 = -11.4,
      C1 = 15.6,
      Z0 = -W,
      Z1 = W,
      EH = 3.3,
      WS = '#efeee8',
      PU = [-11, -5.8, -0.6, 4.6, 9.8, 15.1],
      PV = [-11.3, -3.8, 3.8, 11.3];
    F.quad(
      [
        [C0, Y + 0.012, Z0 + 0.2],
        [C1, Y + 0.012, Z0 + 0.2],
        [C1, Y + 0.012, Z1 - 0.2],
        [C0, Y + 0.012, Z1 - 0.2],
      ],
      [0, 1, 0],
      '#8f918d',
      1,
      [
        [C0, Z0],
        [C1, Z0],
        [C1, Z1],
        [C0, Z1],
      ],
    );
    for (const u of PU) {
      for (const v of PV) F.col(u, v, Y, EH, { w: 0.16, c: WS, k: 5 });
      F.detail(() => {
        for (let i = 0; i < 3; i++) {
          const a = PV[i],
            b = PV[i + 1],
            N = 4;
          bar(F, [u, Y + EH - 0.35, a], [u, Y + EH - 0.35, b], 0.07, WS);
          bar(F, [u, Y + EH + 0.05, a], [u, Y + EH + 0.05, b], 0.07, WS);
          for (let j = 0; j < N; j++) {
            const p = a + ((b - a) * j) / N,
              r = a + ((b - a) * (j + 1)) / N;
            bar(F, [u, Y + EH - (j % 2 ? 0 : 0.35), p], [u, Y + EH - (j % 2 ? 0.35 : 0), r], 0.045, WS);
          }
        }
      });
    }
    F.detail(() => {
      for (const v of PV)
        for (let i = 0; i < 5; i++) {
          const a = PU[i],
            b = PU[i + 1];
          bar(F, [a, Y + EH - 0.3, v], [b, Y + EH - 0.3, v], 0.06, WS);
          bar(F, [a, Y + EH + 0.05, v], [b, Y + EH + 0.05, v], 0.06, WS);
          for (let j = 0; j < 4; j++)
            bar(
              F,
              [a + ((b - a) * j) / 4, Y + EH - (j % 2 ? 0 : 0.3), v],
              [a + ((b - a) * (j + 1)) / 4, Y + EH - (j % 2 ? 0.3 : 0), v],
              0.04,
              WS,
            );
        }
    });
    {
      const h = Y + EH + 0.12,
        r = 0.75,
        e = W + 0.3,
        c0 = C0 - 0.3,
        c1 = C1 + 0.3,
        at = (v) => h + r * (1 - abs(v) / e);
      for (const s of [-1, 1]) {
        const t = [
            [c0, 0],
            [c1, 0],
            [c1, 12],
            [c0, 12],
          ],
          P = (g) => [
            [c0, h + g, s * e],
            [c1, h + g, s * e],
            [c1, h + r + g, 0],
            [c0, h + r + g, 0],
          ];
        F.quad(P(0.05), [0, 1, s * 0.06], '#a9aeae', 17, t);
        F.quad(P(0), [0, -1, -s * 0.06], '#c6c9c4', 17, t);
        F.box((c0 + c1) / 2, s * (e + 0.02), h - 0.14, c1 - c0, 0.26, 0.06, '#2f62b8', { k: 5 });
        for (const u of [c0, c1]) bar(F, [u, h + 0.02, s * e], [u, h + r + 0.02, 0], 0.24, '#2f62b8');
        for (const [a, b] of [
          [c0 + 1, 2],
          [3, c1 - 1],
        ])
          for (let i = 0; i < 4; i++) {
            const v0 = s * (1.2 + i * 2.6),
              v1 = s * (3.5 + i * 2.6);
            F.quad(
              [
                [a, at(v0) + 0.16, v0],
                [b, at(v0) + 0.16, v0],
                [b, at(v1) + 0.16, v1],
                [a, at(v1) + 0.16, v1],
              ],
              [0, 1, s * 0.06],
              '#2c3a52',
              5,
              [
                [a, 0],
                [b, 0],
                [b, 2.3],
                [a, 2.3],
              ],
            );
          }
      }
      const [x, z] = F.uv((c0 + c1) / 2, 0),
        a = F.ang();
      addBlock({ x, z, hw: (c1 - c0) / 2, hl: e, s: sin(a), c: cos(a), y0: F.h(h + 0.1), y1: F.h(h + 0.8) });
    }
    // white block planters on both sides of the way in, white tables beside a strip of green, counter and menu boards on the left
    for (const u of PU.slice(1, -1))
      for (const v of PV.slice(1, -1)) {
        F.box(u, v, Y, 1.1, 0.62, 1.1, '#f1efe9', { k: 6, solid: true, no: 'd' });
        F.box(u, v, Y + 0.62, 1.16, 0.26, 1.16, '#8a5f3c', { k: 4 });
        F.plant(u, v + Math.sign(v) * 0.33, Y + 0.86, { pot: false, h: 0.6, r: 0.42 });
      }
    F.hedge(C0 + 0.8, -11, C1 - 0.8, -11, Y, { h: 1.35, w: 0.45, c: '#4a7a34' });
    for (const [u, v] of [
      [-8.4, -7.6],
      [-3.2, -7.6],
      [2, -7.6],
      [7.2, -7.6],
      [12.4, -7.6],
      [-8.4, 7.4],
      [-3.2, 7.4],
      [-8.4, 0],
    ]) {
      F.table(u, v, Y, 1.5, 0.8, { c: '#f4f3ee', k: 0, cl: '#c9cbc8' });
      for (const a of [-0.4, 0.4]) for (const s of [-1, 1]) F.chair(u + a, v + s * 0.68, Y, s > 0 ? 'N' : 'S', { c: '#5a5f62' });
    }
    F.wall(3.6, 11.05, 14.6, 11.05, { y: Y, h: 3.2, t: 0.16, c: '#54595b' });
    F.box(9.2, 8.7, Y, 8.4, 1.02, 0.7, '#b59f8a', { k: 6, ct: '#f0eee8', kt: 2, solid: true, no: 'd' });
    F.detail(() => {
      F.box(6.4, 8.7, Y + 1.02, 1.6, 0.5, 0.6, '#bcd0d2', { k: 5, no: 'd' });
      F.box(6, 10.55, Y, 2.4, 0.9, 0.6, '#a8acac', { k: 5, no: 'd' });
      F.box(12.6, 10.55, Y, 0.9, 1.8, 0.6, '#a8acac', { k: 5, no: 'd' });
      for (const u of [7.8, 9.4, 11]) F.box(u, 10.94, Y + 1.75, 1.3, 0.85, 0.04, '#1f2326', { k: 18, no: 's' });
    });
    for (const u of [-8.4, -3.2, 2, 7.2, 12.4]) {
      for (const v of [-7.6, 7.4]) F.tube(u, v, Y + EH - 0.4, 'E', { r: 8, p: 1 });
      F.detail(() => {
        F.box(u, 0, Y + 2.62, 0.03, 0.5, 0.03, '#2b2b2b', { no: 'ud' });
        F.box(u, 0, Y + 2.44, 0.26, 0.18, 0.26, '#ffe2a8', { k: 9 });
      });
      F.glow(u, 0, Y + 2.4, 5, 0.5);
    }
    F.unsure('Roof, planters, lamps and counter were seen; where counter and tables stand is a best guess', 5.5, 5.6, Y + 1.8);
    F.box(C1 + 0.33, 0, Y + 2.5, 0.05, 0.62, 3.3, '#2b2d2c', { k: 5 });
    F.sign('CIVIL CAFE', C1 + 0.42, 0, Y + 2.52, 3.1, 0.5, 'E', { bg: '#cfe5d8', fg: '#141414', rim: '#cfe5d8' });
    // ---- between the two roofs: a walk under a white steel pergola with a cream cloth on it, an open painted court on either side
    const Q0 = C1 + 0.5,
      Q1 = S0 - 0.1,
      TV = [-1, -0.5, 0, 0.5, 1],
      TR = (v) => 3.15 + 0.45 * (1 - v * v);
    F.quad(
      [
        [C1, Y + 0.012, -3.3],
        [S0, Y + 0.012, -3.3],
        [S0, Y + 0.012, 3.3],
        [C1, Y + 0.012, 3.3],
      ],
      [0, 1, 0],
      '#857a70',
      1,
      [
        [0, 0],
        [11, 0],
        [11, 6.6],
        [0, 6.6],
      ],
    );
    for (let u = C1 + 0.75; u < U0 - 1.6; u += 1.05)
      F.quad(
        [
          [u - 0.36, Y + 0.022, -0.85],
          [u + 0.36, Y + 0.022, -0.85],
          [u + 0.36, Y + 0.022, 0.85],
          [u - 0.36, Y + 0.022, 0.85],
        ],
        [0, 1, 0],
        '#dedbd2',
        2,
        [
          [0.1, 0.05],
          [0.8, 0.05],
          [0.8, 0.55],
          [0.1, 0.55],
        ],
      );
    for (let i = 0; i < 6; i++) {
      const u = Q0 + 0.2 + (i * (Q1 - Q0 - 0.4)) / 5;
      for (const s of [-1, 1]) {
        F.box(u, s * 2.9, Y, 0.6, 0.9, 0.6, '#f1efe9', { solid: true, no: 'd' });
        F.box(u, s * 2.9, Y + 0.9, 0.7, 0.09, 0.7, '#54341f', { k: 4 });
        F.box(u, s * 2.9, Y + 0.99, 0.11, 2.2, 0.11, WS, { k: 5, solid: true, no: 'ud' });
      }
      F.detail(() => {
        bar(F, [u, Y + 3.1, -2.9], [u, Y + 3.1, 2.9], 0.07, WS);
        for (let j = 0; j < 4; j++) {
          bar(F, [u, Y + TR(TV[j]) - 0.05, TV[j] * 3], [u, Y + TR(TV[j + 1]) - 0.05, TV[j + 1] * 3], 0.06, WS);
          bar(F, [u, Y + 3.1, TV[j] * 2.9 + (j % 2 ? 0 : 0.0)], [u, Y + TR(TV[j + 1]) - 0.05, TV[j + 1] * 3], 0.035, WS);
        }
      });
    }
    for (let j = 0; j < 4; j++) {
      const a = TV[j] * 3.1,
        b = TV[j + 1] * 3.1,
        m = (TV[j] + TV[j + 1]) * 0.15,
        t = [
          [Q0, a],
          [Q1, a],
          [Q1, b],
          [Q0, b],
        ],
        P = (g) => [
          [Q0, Y + TR(TV[j]) + g, a],
          [Q1, Y + TR(TV[j]) + g, a],
          [Q1, Y + TR(TV[j + 1]) + g, b],
          [Q0, Y + TR(TV[j + 1]) + g, b],
        ];
      F.quad(P(0.03), [0, 1, m], '#e6d9ba', 10, t);
      F.quad(P(0), [0, -1, -m], '#f0e6cd', 10, t);
    }
    {
      const [x, z] = F.uv((Q0 + Q1) / 2, 0),
        a = F.ang();
      addBlock({ x, z, hw: (Q1 - Q0) / 2, hl: 3.1, s: sin(a), c: cos(a), y0: F.h(Y + 3.18), y1: F.h(Y + 3.6) });
    }
    const RD = '#7d3835',
      GN = '#4b704a',
      PG = '#b3b0a8',
      blob = (u, v, a, b, p, c, y) =>
        F.deck(
          [...Array(14)].map((_, i) => {
            const t = (i / 14) * 2 * PI,
              r = 1 + 0.22 * sin(2 * t + p) + 0.1 * cos(3 * t - p);
            return [max(C1 + 0.1, min(S0 - 0.1, u + cos(t) * a * r)), v + max(-4.1, min(4.1, sin(t) * b * r))];
          }),
          Y + y,
          { t: 0.005, k: 'paint', c, walk: false, no: 'd' },
        );
    for (const s of [-1, 1]) {
      F.quad(
        [
          [C1, Y + 0.01, s * 3.3],
          [S0, Y + 0.01, s * 3.3],
          [S0, Y + 0.01, s * 11.7],
          [C1, Y + 0.01, s * 11.7],
        ],
        [0, 1, 0],
        s < 0 ? RD : '#a9a69e',
        3,
        [
          [0, 0],
          [11, 0],
          [11, 8.4],
          [0, 8.4],
        ],
      );
      if (s < 0) {
        blob(18, -6.4, 3, 2.6, 0.4, PG, 0.016);
        blob(23.6, -8.6, 3.4, 2.5, 2, GN, 0.02);
        blob(24.6, -5, 1.7, 1.3, 3.6, PG, 0.024);
      } else {
        blob(18.4, 8.6, 3.4, 2.7, 1.2, RD, 0.016);
        blob(23.4, 6.4, 3.2, 2.4, 2.9, GN, 0.02);
        blob(17.6, 5.2, 1.7, 1.2, 0.2, PG, 0.024);
      }
    }
    F.hedge(C1 + 0.5, -11.35, S0 - 0.4, -11.35, Y, { h: 2, w: 0.4, c: '#4b7d35' });
    for (const [u, v, c, g] of [
      [17.6, 4.9, '#a5563a', 1],
      [21.2, 5.3, '#5d7f5a', 0],
      [25, 4.8, '#a5563a', 1],
      [18.4, -5, '#5d7f5a', 0],
      [22.2, -5.2, '#a5563a', 1],
      [25.6, -4.7, '#5d7f5a', 0],
    ]) {
      F.detail(() => {
        turned_(
          F,
          u,
          v,
          [
            [0.26, Y],
            [0.46, Y + 0.22],
            [0.58, Y + 0.52],
            [0.5, Y + 0.52],
            [0.44, Y + 0.42],
          ],
          8,
          c,
          3,
        );
        palm(F, u, v, Y + 0.42, g ? 1.9 : 1.2, g ? 1.35 : 0.8, { pot: false });
      });
      const [x, z] = F.uv(u, v);
      addBody(x, z, 0.95, 0.95, 0, F.h(Y), F.h(Y + 0.6), F.y);
    }
    F.detail(() => {
      for (const [u, v] of [
        [16.4, -4.2],
        [20.3, -4.1],
        [24.1, -4.2],
        [19.5, 4.2],
        [23.2, 4.1],
      ]) {
        F.box(u, v, Y, 0.15, 0.75, 0.15, '#7d8284', { k: 5, no: 'd' });
        F.box(u, v, Y + 0.75, 0.15, 0.12, 0.15, '#fff0c8', { k: 9 });
        F.box(u, v, Y + 0.87, 0.19, 0.03, 0.19, '#5d6264', { k: 5 });
      }
      for (const u of [17, 19.1, 21.2]) {
        F.box(u, 11.2, Y + 0.12, 0.9, 0.75, 0.36, '#e8e8e2', { k: 0 });
        F.quad(
          [
            [u - 0.36, Y + 0.2, 11.01],
            [u + 0.12, Y + 0.2, 11.01],
            [u + 0.12, Y + 0.78, 11.01],
            [u - 0.36, Y + 0.78, 11.01],
          ],
          [0, 0, -1],
          '#5b605f',
          12,
          [
            [0, 0.1],
            [0.5, 0.1],
            [0.5, 0.6],
            [0, 0.6],
          ],
        );
      }
    });
    // the weather mast
    F.box(25.4, -10.3, Y, 0.1, 7, 0.1, '#1c1d1f', { k: 5, solid: true, no: 'd' });
    F.sheer([25.2, -10.2], [25.2, -9.85], Y, 5.4, '#1c1d1f', 12);
    for (const [y, w] of [
      [4.6, 1.1],
      [5.9, 1.5],
      [6.8, 0.8],
    ])
      F.box(25.4, -10.3, Y + y, w, 0.05, 0.05, '#1c1d1f', { k: 5 });
    F.unsure('Painted floor, green wall, bowls, mast: seen in the film; on which side each stands is a guess', 21, 5.8, Y + 1.6);
    F.person(9.6, 9.9, Y, 'N', 'cook');
    F.person(9.2, 7.6, Y, 'S', 'g', {
      say: [
        'Chai ke saath view free hai. Isliye main roof tak {aaya|aayi}. || The view is free with the tea. That is why I came up to the roof.',
      ],
    });
    F.person(2.4, -6.92, Y, 'N', 'b', {
      seat: 0.45,
      say: [
        'Group project ki meeting hai. Matlab sab coffee pi rahe hain. || It is a group project meeting. I mean, everybody is drinking coffee.',
      ],
    });
    F.person(1.6, -8.28, Y, 'S', 'q', { seat: 0.45 });
    F.person(U0 + 4.6, 2.6, fl, 'W', 'p');
    F.arrive('Civil Café', 13.6, -0.4, Y, 'W');
    F.entrance(L, vc, 'E', 3);
    F.arrive('Department of Civil engineering', L + 9, vc - 0.3, CVW.hAt(CVW.T - 9.2) - CVY, 'W');
  },
});
// ---- Mechanical: the sister house, a little lower, with a green and yellow lobby
RP.push({
  id: 'mech',
  name: 'Mechanical Engineering',
  b: 45,
  x: 361.2,
  z: -13.25,
  yaw: 3.29,
  y: MCY,
  size: 42,
  build(F) {
    const L = 38.3,
      W = 10.77,
      vc = 0,
      c = '#d9d1bd',
      LV = [0.25, 4.1, 7.3, 10.4];
    const { A, B, U0, VN, VS, fl, top } = sister(F, {
      L,
      W,
      vc,
      LV,
      Lf: 3.4,
      c,
      accent: '#d8b768',
      ak: 3,
      js: true,
      nd: -11.6,
      jc: '#efece4',
      stair: '#8d8c88',
      lfloor: '#d3cec2',
      floor: '#cbc6ba',
      cc: '#efece4',
      wood: '#7a4b2c',
      upper: 'Upper floors of Mechanical: no picture was found, so this door stays shut',
    });
    // pale floor with a dark border and dark squares down the middle, from the lobby through the corridor
    F.detail(() => {
      const D = '#5a5049';
      for (const v of [A - 0.35, B - 0.1]) floorBand(F, U0, L - 0.2, v, v + 0.42, fl + 0.012, D);
      for (let u = U0 + 0.9; u < L - 1; u += 1.5) floorBand(F, u, u + 0.7, -0.35, 0.35, fl + 0.014, D);
      for (const v of [A, B - 0.34]) floorBand(F, -L + 0.2, U0 - 0.2, v, v + 0.34, fl + 0.012, D);
      for (let u = -L + 2; u < U0 - 1; u += 2.2) floorBand(F, u, u + 0.75, -0.35, 0.35, fl + 0.012, D);
    });
    // window bands over white dados on both sides, wooden frames across the corridor
    for (let u = -L + 1.2; u < U0 - 5; u += 6.2) {
      glaze(F, u + 5.4, A, u, A, fl + 1.05, fl + 2.5, { m: 5, f: '#3b3e3f', c: '#59666a' });
      glaze(F, u, B, u + 5.4, B, fl + 1.05, fl + 2.5, { m: 5, f: '#3b3e3f', c: '#59666a' });
      F.detail(() => {
        for (const v of [A + 0.06, B - 0.06]) F.box(u - 0.4, v, fl, 0.3, 2.75, 0.12, '#b5753f', { k: 4, no: 'd' });
        F.box(u - 0.4, 0, fl + 2.6, 0.3, 0.16, 3, '#b5753f', { k: 4 });
      });
    }
    // south wall of the lobby: green above, white below, a dark display; yellow bin and the maroon board on wheels by the stair
    panel(F, U0, VS, L - 0.2, VS, fl + 1.25, 3.4, '#7d9a57', 0, 0.012);
    F.detail(() => {
      F.box(U0 + 3, VS - 0.06, fl + 1.6, 1.5, 0.85, 0.06, '#15181b', { k: 5 });
      F.box(U0 + 0.35, A - 0.45, fl, 0.42, 0.75, 0.42, '#e0b21c', { no: 'd' });
      const u = U0 + 5.6,
        v = A - 0.55;
      F.box(u, v, fl + 0.75, 1.8, 1.25, 0.05, '#7b1f2d', { k: 10 });
      for (const q of [-0.93, 0.93]) {
        F.box(u + q, v, fl + 0.1, 0.05, 1.95, 0.05, '#9a9d9e', { k: 5 });
        F.box(u + q, v, fl + 0.06, 0.05, 0.05, 0.6, '#9a9d9e', { k: 5 });
      }
      for (let i = 0; i < 7; i++)
        for (const s of [-1, 1]) {
          const x = u - 0.7 + (i % 4) * 0.44,
            y = fl + (i < 4 ? 1.45 : 0.9),
            z = v + s * 0.03;
          F.quad(
            [
              [x - 0.13, y, z],
              [x + 0.13, y, z],
              [x + 0.13, y + 0.36, z],
              [x - 0.13, y + 0.36, z],
            ],
            [0, 0, s],
            ['#f4f1e6', '#e6e2d2', '#f3d9c4'][i % 3],
            0,
            [
              [0, 0],
              [1, 0],
              [1, 1],
              [0, 1],
            ],
          );
        }
    });
    stop(F, U0 + 4.7, A - 0.55, U0 + 6.5, A - 0.55, fl, fl + 1.9);
    F.sign('यांत्रिकी अभियांत्रिकी विभाग\nMECHANICAL ENGINEERING DEPARTMENT', L + 0.03, vc, fl + 2.64, 3, 0.46, 'E', {
      bg: '#dfe4e1',
      fg: '#2d5fae',
      board: false,
    });
    F.sign('Department of Mechanical Engineering', U0 + 0.17, vc, fl + 3.1, 2.2, 0.2, 'E', { bg: '#14181d', fg: '#e8ecef', board: false });
    F.unsure('Rooms along this corridor were seen only as window bands from outside', -14, 0, fl + 1.5);
    // west end: white brick, creepers, a middle strip of windows over the door. Long sides: ledges and air conditioners. North door shut
    for (const [p, r] of [
      [-W, -1.9],
      [1.9, W],
    ])
      panel(F, -L, r, -L, p, 0, top + 0.0, '#ece9e0', 6, 0.05);
    panel(F, -L, 1.9, -L, -1.9, 3, top, '#e2dccb', 3, 0.05);
    for (const y of [4.8, 8]) {
      glaze(F, -L - 0.05, 1.6, -L - 0.05, -1.6, y, y + 1.35, { m: 4 });
      F.box(-L - 0.2, 0, y - 0.16, 0.4, 0.12, 3.6, '#a39c8c', { no: 'e' });
    }
    F.detail(() => {
      F.box(-L - 0.3, 0.7, 3.75, 0.34, 0.56, 0.85, '#e4e3dc');
      for (const [v, w, h] of [
        [-7, 2.2, 6.5],
        [-4.6, 1.5, 4.2],
        [6, 2.6, 7.6],
        [9, 1.4, 5],
      ])
        F.box(-L - 0.16, v, 0, 0.2, h, w, '#4c7a35', { k: 'leaf', no: 'e' });
    });
    F.sign(NAMES.mech, -L - 0.09, 0, 3.02, 2.6, 0.5, 'W', { bg: BLUE, rim: '#e8e8e4' });
    saw(F, -L, L, -W, -1, [3.8, 7.1], 1.1, 0.5, c);
    saw(F, -L, L, W, 1, [3.8, 7.1], 1.1, 0.5, c);
    acs(F, -L, L, W, 1, [2.8, 6.1], 0.4);
    acs(F, -L, L, -W, -1, [2.8, 6.1], 0.4);
    solar(F, -L + 2, U0 - 3, -9.5, -1, top + 0.1, 3);
    solar(F, -L + 2, U0 - 3, 1, 9.5, top + 0.1, 3);
    gdoor(F, -11.6, -W + 0.8, fl, 'N', 1.8, 2.3);
    F.slab(-12.8, -W, -10.4, -W + 0.8, fl, { k: 'stone', c: '#8f8b80', t: 1.2 });
    steps(F, -11.6, -W, 'S', 2.2, fl);
    F.unsure('North door: seen on the map only', -11.6, -W - 1, 2);
    F.person(U0 + 4.6, 2.9, fl, 'W', 'b', {
      say: [
        '@8-18 Workshop ka job phir se chhota kat gaya. Naya piece lene ja {raha|rahi} hoon. || I cut my workshop piece too short again. I am going to get a new one.',
      ],
    });
    F.person(-9, 0.6, fl, 'E', 'g');
    F.entrance(L, vc, 'E', 3);
    F.arrive('Mechanical Engineering', L + 9, -0.2, MCW.hAt(MCW.T - 9.2) - MCY, 'W');
  },
});
// ---- N1 Bay at the east end: a concrete frame under construction. From above: dark red bays on both sides of an open middle in the southern half, a raw grey frame and broken slabs in the northern half.
// The corridor runs through it; fences keep the walk apart from the site
RP.push({
  id: 'shop',
  name: 'N1 Bay (under construction)',
  b: 68,
  x: 544.4,
  z: -60,
  yaw: 0,
  y: 56.75,
  size: 55,
  build(F) {
    const wx = (z) => 533.9 + ((z + 10.8) * 6.8) / 103.7,
      ex = (z) => 560.8 + ((z + 12.2) * 5.1) / 103.7,
      cz = (x, v) => MAIN.side(SX(x), v)[1],
      P = (f, z) => [wx(z) + (ex(z) - wx(z)) * f - F.x, z - F.z],
      GY = '#aaa69b',
      RD = '#7c3630',
      LV = [4.6, 8.45, 12.3, 16.15, 20];
    // a flat slab between two lines across the house (z0 north, z1 south) and two shares of its width
    const plate = (z0, z1, f0, f1, y, c, edge) => {
      const r = [P(f0, z0), P(f1, z0), P(f1, z1), P(f0, z1)],
        t = 0.28,
        T = r.map((p) => [p[0], p[1]]),
        at = (q) => r.map((p) => [p[0], q, p[1]]);
      F.quad(at(y), [0, 1, 0], c, 3, T);
      F.quad(at(y - t), [0, -1, 0], '#b7b3a8', 3, T);
      r.forEach((a, i) => {
        const b = r[(i + 1) % 4],
          l = hypot(b[0] - a[0], b[1] - a[1]),
          n = [(b[1] - a[1]) / l, 0, -(b[0] - a[0]) / l];
        F.quad(
          [
            [a[0], y - t - 0.22, a[1]],
            [b[0], y - t - 0.22, b[1]],
            [b[0], y + 0.05, b[1]],
            [a[0], y + 0.05, a[1]],
          ],
          n,
          edge,
          3,
          [
            [0, 0],
            [l, 0],
            [l, 0.5],
            [0, 0.5],
          ],
        );
      });
      addBlock({ ring: F.ring(r), y0: F.h(y - t), y1: F.h(y) });
    };
    const S = [-12.8, -19.7, -26.6, -33.5, -40.4, -47.3, -54, -63.6, -69.8],
      N = [-69.8, -77, -84.4, -91.8, -99.2, -106.6, -113.8],
      col = (f, z, h) => {
        const [u, v] = P(f, z);
        F.box(u, v, -0.3, 0.6, h + 0.3, 0.6, GY, { k: 3, solid: true, block: true, no: 'd' });
      };
    // southern half: five floors, the middle strip open to the sky
    for (const z of S) for (const f of [0.02, 0.455, 0.645, 0.98]) col(f, z, 20.9);
    LV.forEach((y, i) => {
      for (const [a, b] of [
        [0, 0.475],
        [0.625, 1],
      ])
        plate(-70.2, -12.4, a, b, y, i > 3 ? GY : '#a39f94', RD);
    });
    for (let i = 0; i < 8; i++)
      for (const [a, b] of [
        [0.025, 0.45],
        [0.65, 0.975],
      ]) {
        const z0 = S[i + 1] + 0.45,
          z1 = S[i] - 0.45,
          q = [P(a, z0), P(b, z0), P(b, z1), P(a, z1)];
        F.quad(
          q.map((p) => [p[0], 20.03, p[1]]),
          [0, 1, 0],
          i % 3 === 1 ? '#96483a' : RD,
          17,
          q.map((p) => [p[1], p[0]]),
        );
      }
    // beams across the open middle hold the two halves together
    for (const z of S)
      for (const y of LV) {
        const [a, v] = P(0.475, z),
          [b] = P(0.625, z);
        F.box((a + b) / 2, v, y - 0.5, b - a, 0.5, 0.35, GY, { k: 3, no: 'ew' });
      }
    // northern half: raw frame on the west side, broken slabs and rubble on the east side
    for (const z of N.slice(1)) for (const f of [0.02, 0.455]) col(f, z, 13.4);
    for (const y of LV.slice(0, 3)) plate(-114.1, -70.6, 0, 0.475, y, '#9d998e', GY);
    F.detail(() => {
      for (let i = 0; i < 26; i++) {
        const [u, v] = P(0.56 + F.R() * 0.4, -76 - F.R() * 36),
          w = 0.8 + F.R() * 2.2;
        F.box(u, v, -0.2, w, 0.35 + F.R() * 0.7, 0.6 + F.R() * 1.6, ['#a29e94', '#8f8b82', '#b1ada2'][i % 3], {
          k: 3,
          rot: F.R() * 180,
          no: 'd',
        });
      }
    });
    for (const [f, z, w, d, h] of [
      [0.7, -82, 5, 4, 0.7],
      [0.85, -95, 4, 6, 1],
      [0.68, -106, 5, 5, 0.8],
    ]) {
      const [u, v] = P(f, z);
      F.quad(
        [
          [u - w / 2, 0, v - d / 2],
          [u + w / 2, 0.2, v - d / 2],
          [u + w / 2, h + 0.5, v + d / 2],
          [u - w / 2, h, v + d / 2],
        ],
        [0, 1, -0.2],
        '#a8a499',
        3,
        [
          [0, 0],
          [w, 0],
          [w, d],
          [0, d],
        ],
      );
      F.box(u, v + d / 2 + 0.1, -0.2, w, h + 0.3, 0.3, '#8f8b82', { k: 3, no: 'd' });
    }
    // bare earth, and a fence of blue sheet round the site and along the corridor
    const A = (x) => cz(x, -3.02) - F.z,
      B = (x) => cz(x, 3.02) - F.z,
      xw = wx(-58.3) - F.x,
      xe = ex(-59.6) - F.x,
      nw = P(0, -114.5),
      ne = P(1, -115.9),
      sw = P(0, -10.8),
      se = P(1, -12.2),
      aw = [xw, A(531)],
      ae = [xe, A(558.6)],
      bw = [xw, B(531)],
      be_ = [xe, B(558.6)];
    for (const r of [
      [nw, ne, ae, aw],
      [bw, be_, se, sw],
    ])
      F.quad(
        r.map((p) => [p[0], 0.05, p[1]]),
        [0, 1, 0],
        '#a08e74',
        3,
        r,
      );
    F.paved?.(-15, -54, 13, A(531) - 0.3);
    F.paved?.(-13, B(531) + 0.5, 15, 48);
    for (const [a, b] of [
      [nw, ne],
      [ne, ae],
      [ae, aw],
      [aw, nw],
      [bw, be_],
      [be_, se],
      [se, sw],
      [sw, bw],
    ])
      F.wall(...a, ...b, { y: -0.2, h: 2.6, t: 0.05, c: '#2f66ab', k: 17 });
    F.unsure(
      'N1 Bay is being built. Floors, columns and height (about 20 m, from its shadow) are estimates',
      xw + 4,
      cz(535, 0) - F.z,
      2.2,
    );
    F.unsure('How the corridor passes this site today was not seen; the blue fence beside it is a guess', xe - 6, cz(552, 0) - F.z, 2.2);
  },
});
// ---- Humanities and the Aerospace annex: closed; a dark glass door straight off the corridor
RP.push({
  id: 'hss',
  name: 'Aerospace Engineering (Annex) + HSS',
  b: 6,
  x: 484.2,
  z: 220.85,
  yaw: 3.05,
  y: HSY,
  size: 43,
  build(F) {
    const L = 40.4,
      W = 11,
      fh = 3.5,
      H = 10.5,
      c = '#e6dfcd',
      o = { style: 'concrete', c, fh, roof: '#a39e92' },
      fl = 0.25,
      D = -8,
      WH = '#eeebe2';
    skirt(F, [
      [-L, -W],
      [L, -W],
      [L, W],
      [-L, W],
    ]);
    block(F, -L, L, -W, W, 0, H, { ...o, parapet: 0.9 });
    // west end: smooth white wall with small dark windows under ledges
    panel(F, -L, W, -L, -W, -0.3, H + 0.9, WH, 0, 0.05);
    for (let i = 0; i < 3; i++)
      for (const v of [-8.2, -3.4, 0.2, 3.8, 7.4]) {
        if (!i && v < -5) continue;
        const y = i * fh + 1.15;
        glaze(F, -L - 0.05, v + 0.6, -L - 0.05, v - 0.6, y, y + 1.25, { m: 2, f: '#3a3a38' });
        F.box(-L - 0.2, v, y + 1.32, 0.36, 0.09, 1.6, '#d8d3c6', { no: 'e' });
      }
    gdoor(F, -L - 0.06, D, fl, 'W', 3.4, 2.5, { m: 4, f: '#22262a', c: '#171c1f' });
    F.box(-L - 0.2, D, fl + 2.55, 0.3, 0.35, 3.8, '#dcd7ca', { no: 'e' });
    F.slab(-L - 0.5, D - 2, -L, D + 2, fl, { k: 'tile', c: PAVE, t: 1 });
    solar(F, -L + 2, 16, -9.6, -1, H + 0.1, 3);
    solar(F, -L + 2, 16, 1, 9.6, H + 0.1, 3);
    F.slab(17.5, -W - 0.4, 34, W + 0.4, H + 1.5, { k: 'sheet', c: '#9aa0a0', edge: '#7b8080', under: '#b5b8b5', t: 0.12, walk: false });
    for (const u of [18, 25.7, 33.5]) for (const v of [-W + 0.2, W - 0.2]) F.box(u, v, H, 0.14, 1.4, 0.14, '#8a8f8f', { k: 5, no: 'ud' });
    saw(F, -L, L, -W, -1, [fh, 2 * fh], 1.1, 0.45, c);
    saw(F, -L, L, W, 1, [fh, 2 * fh], 1.1, 0.45, c);
    F.unsure('What lies behind this glass door was not seen, so it stays shut', -L - 0.7, D + 0.6, 1.8);
    F.unsure('Inside of Humanities and the Aerospace annex: only a computer room was seen, not where it is', -L - 0.7, D - 1.6, 2.3);
    F.unsure('East end and long sides: seen from above only', L, 0, 3);
    F.person(-L - 1.5, D + 2.6, LONG.hAt(271) - HSY - 0.25, 'W', 'q');
    F.entrance(-L, D, 'W', 3);
    const [u, v] = F.local(...LONG.side(262, 0));
    F.arrive('Aerospace Engineering (Annex) + HSS', u, v, LONG.hAt(262) - HSY, 120);
  },
});
// =====================================================================================================
const box4 = (x0, z0, x1, z1) => [x0, z0, x1, z0, x1, z1, x0, z1],
  oct = [...Array(8)].flatMap((_, k) => {
    const a = (20 + 45 * k) / DEG,
      r = 9.2;
    return [OX + r * cos(a), -47.09 + r * sin(a)];
  });
export default {
  corridor: true,
  pads: [
    { b: 20, y: EEY, tight: true },
    { ring: [335, 127, 404, 127, 404, 162, 335, 162], y: EEY, tight: true },
    { b: 71, y: 58.9, tight: true },
    { b: 33, y: GGY, tight: true },
    { ring: [355, 169, 394, 167, 394, 193, 355, 193], y: GGY, tight: true },
    { ring: [410.2, 174.8, 431.4, 174.8, 431.4, 188.4, 410.2, 188.4], y: SEY, tight: true },
    { b: 47, y: MEY, tight: true },
    { ring: [338, 208, 414, 206, 416, 236, 338, 238], y: MEY, tight: true },
    { b: 19, y: CVY, tight: true },
    { b: 45, y: MCY, tight: true },
    { b: 6, y: HSY, tight: true },
    { b: 68, y: 56.75, tight: true },
    { ring: [246, -53, 264, -53, 264, -46, 246, -46], y: 56.3, tight: true },
  ], // the last one: the way from the octagon to the library road starts level with the corridor
  looks: {
    20: { yl: EEY },
    33: { yl: GGY },
    47: { yl: MEY },
    19: { yl: CVY },
    45: { yl: MCY },
    6: { yl: HSY },
    26: { h: 11, col: '#e2dccd', trim: '#b9b2a2', style: 3 },
    282: { h: 4.6, col: '#e6ddc6', trim: '#d8d0ba', style: 9 },
    18: { col: '#bdb19a', trim: '#a69a84', style: 3 },
    68: { n: 'N1 Bay (under construction)', h: 20 },
  },
  // no trees and no fences inside these rings: the corridor, its side walks, the octagon, the hollow part, the Seminar Hall, the doors
  clear: [
    MAIN.ring(0, 379, 3.3),
    LONG.ring(0, 408.6, 3.3),
    EEW.ring(0, 99, 2.8),
    MEW.ring(0, 99, 2.6),
    MCW.ring(0, 99, 2.6),
    CVW.ring(0, 99, 2.6),
    SEW.ring(0, 99, 2),
    MTW.ring(0, 99, 2.2),
    NOW.ring(0, 99, 2.2),
    TNW.ring(0, 99, 2.2),
    oct,
    [355, 155.6, 376, 154.8, 376, 170.6, 355, 171.6],
    [404.5, 173.5, 433, 173.5, 433, 189, 404.5, 189],
    box4(404, 150, 433, 171),
    box4(395.5, 154, 404.5, 159.4),
    box4(256.5, -53, 264.4, -47),
    box4(259, -45, 265.5, -38),
    box4(419.5, -64, 425.5, -58),
    box4(300, -68.5, 305, -64),
    box4(331.5, 212, 337.5, 238),
    [370.5, 196, 377.5, 196, 377.5, 205, 370.5, 205],
    box4(392.5, 162.5, 402, 172),
    box4(436, 111, 453, 116),
    box4(439, 185.5, 463, 190.2),
    box4(352, 76.5, 363.5, 83),
    box4(326, 63, 330, 69.5),
    box4(318.5, -14, 324, -7),
  ],
  parts: RP,
};
