// Central Library (15) and Convocation Hall (17), both to walk into.
// Library frame: u east, v south, origin at its north-west wing corner. Hall frame: u from the stage back to the foyer, v to the right of that (south-east).
import { D } from '../core.js';
const { sin, cos, tan, hypot, atan2, PI, max, min, abs, round } = Math,
  RAD = PI / 180;
const LY = 50.8,
  CY = 49.1,
  G = 0.3,
  F1 = 4.2,
  F2 = 7.6; // library levels: ground, first, underside of the closed floors
const LO = { x: 193.6, z: -112.1, yaw: 3.3 },
  CO = { x: 111.5, z: 157.5, yaw: 32 };
const at = (o, u, v) => {
    const a = o.yaw * RAD;
    return [o.x + u * cos(a) + v * sin(a), o.z - u * sin(a) + v * cos(a)];
  },
  ringOf = (o, r) => r.flatMap((p) => at(o, ...p));
const rect = (a, b, c, d) => [
  [a, b],
  [c, b],
  [c, d],
  [a, d],
];
const WHITE = '#EFEEEA',
  CREAM = '#D9D6C4',
  METAL = '#B9BDBE',
  GLASS = '#8FA08C',
  DARK = '#46505F',
  STRIP = '#6E6661',
  GRAN = '#C6A985';

// ================= small helpers
// All parts of one building share their lamps (the shell is built last, so its ceilings are lit too). By day a lamp counts as k parts of open sky.
const LAMPS = { lib: [], convo: [] };
function share(F, id, k) {
  F.lamps = LAMPS[id];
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
}
// a flat face from 4 points [u,y,v], turned to look towards hint
function face(F, P, hint, c, k = 0) {
  const a = P[1].map((q, i) => q - P[0][i]),
    b = (P[3].every((q, i) => q === P[0][i]) ? P[2] : P[3]).map((q, i) => q - P[0][i]);
  let n = [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const l = hypot(...n) || 1,
    s = n[0] * hint[0] + n[1] * hint[1] + n[2] * hint[2] < 0 ? -1 : 1;
  n = n.map((q) => (q / l) * s);
  const w = hypot(...a),
    h = hypot(...b);
  F.quad(P, n, c, k, [
    [0, 0],
    [w, 0],
    [w, h],
    [0, h],
  ]);
}
// a thin bar between two points
function beam(F, A, B, w, c, k = 5) {
  const d = [B[0] - A[0], B[1] - A[1], B[2] - A[2]],
    l = hypot(...d),
    f = d.map((q) => q / l),
    r = abs(f[1]) > 0.95 ? [1, 0, 0] : [f[2], 0, -f[0]],
    m = hypot(...r),
    p = r.map((q) => ((q / m) * w) / 2),
    q = [f[1] * p[2] - f[2] * p[1], f[2] * p[0] - f[0] * p[2], f[0] * p[1] - f[1] * p[0]],
    E = [
      [1, 1],
      [1, -1],
      [-1, -1],
      [-1, 1],
    ].map(([a, b]) => p.map((v, i) => v * a + q[i] * b));
  for (let i = 0; i < 4; i++) {
    const a = E[i],
      b = E[(i + 1) % 4],
      o = a.map((v, j) => v + b[j]);
    face(F, [A.map((v, j) => v + a[j]), B.map((v, j) => v + a[j]), B.map((v, j) => v + b[j]), A.map((v, j) => v + b[j])], o, c, k);
  }
}
// something round: profile [[radius, height above y], ...] from the bottom up; sx, sz squash it
function lathe(F, u, v, y, prof, c, k = 0, n = 12, o = {}) {
  const X = o.sx || 1,
    Z = o.sz || 1,
    a0 = o.a0 || 0;
  for (let j = 0; j < prof.length - 1; j++) {
    const [r0, h0] = prof[j],
      [r1, h1] = prof[j + 1];
    for (let i = 0; i < n; i++) {
      const a = ((i + a0) / n) * 2 * PI,
        b = ((i + 1 + a0) / n) * 2 * PI,
        m = (a + b) / 2,
        P = (r, h, t) => [u + cos(t) * r * X, y + h, v + sin(t) * r * Z];
      face(
        F,
        [P(r0, h0, a), P(r0, h0, b), P(r1, h1, b), P(r1, h1, a)].map((p) => p),
        [cos(m) * (h1 >= h0 ? 1 : -1) * (h1 === h0 ? 0 : 1), h1 === h0 ? (r1 < r0 ? 1 : -1) : r0 - r1, sin(m) * (h1 === h0 ? 0 : 1)],
        c,
        k,
      );
    }
  }
}
const ghost = (F, u, v, y, w, h, d, o = {}) => F.box(u, v, y, w, h, d, '#fff', { no: 'udnsew', ...o }); // stops feet or light without drawing (the drawn shape is there already)
// glass wall that stops you, with frames; doors: [{at,w}] stay open
function glaze(F, u0, v0, u1, v1, y, h, o = {}) {
  const L = hypot(u1 - u0, v1 - v0),
    du = (u1 - u0) / L,
    dv = (v1 - v0) / L,
    c = o.c || CREAM,
    D_ = (o.doors || []).map((d) => [d.at - d.w / 2, d.at + d.w / 2]).sort((a, b) => a[0] - b[0]),
    dh = o.dh || 2.3,
    a = atan2(du, dv) / RAD,
    p = (s, q = 0) => [u0 + du * s, v0 + dv * s];
  const seg = (s, e, yb, hh, stop) => {
    if (e - s < 0.1) return;
    F.pane(...p(s), ...p(e), yb, hh, { thru: !stop });
    const n = max(1, round((e - s) / (o.bay || 1.5)));
    for (let i = 0; i <= n; i++) {
      const q = p(s + ((e - s) * i) / n);
      F.box(q[0], q[1], yb, 0.13, hh, 0.11, c, { rot: a, no: 'ud' });
    }
    for (const r of [0.02, ...(o.bars || [0.62, 2.15]), h - 0.06])
      if (y + r >= yb - 0.01 && y + r < yb + hh) F.box(...p((s + e) / 2), y + r, 0.11, 0.09, e - s, c, { rot: a, no: 'ns' });
  };
  F.detail(() => {
    let s = 0;
    for (const [b, e] of D_) {
      seg(s, b, y, h, true);
      seg(b, e, y + dh, h - dh, false);
      s = e;
    }
    seg(s, L, y, h, true);
  });
}
// ceiling ring that glows round a column
function halo(F, u, v, y, r0 = 0.46, r1 = 0.8, c = '#FFC76A') {
  F.detail(() => {
    for (let i = 0; i < 14; i++) {
      const a = (i / 14) * 2 * PI,
        b = ((i + 1) / 14) * 2 * PI;
      face(
        F,
        [
          [u + cos(a) * r0, y, v + sin(a) * r0],
          [u + cos(b) * r0, y, v + sin(b) * r0],
          [u + cos(b) * r1, y + 0.03, v + sin(b) * r1],
          [u + cos(a) * r1, y + 0.03, v + sin(a) * r1],
        ],
        [0, -1, 0],
        c,
        9,
      );
    }
  });
  F.glow(u, v, y - 0.1, 5.5, 0.7);
}
// cream reading-room chair: high back, black arms, one foot
function seat(F, u, v, y, dir, c = '#E3D6B4') {
  F.detail(() => {
    F.on(u, v, y, dir);
    F.box(0, 0, 0.38, 0.5, 0.09, 0.46, c, { k: 'cloth', no: 'd' });
    F.box(0, -0.23, 0.5, 0.46, 0.62, 0.08, c, { k: 'cloth', no: 'd' });
    for (const q of [-0.27, 0.27]) F.box(q, -0.02, 0.62, 0.05, 0.05, 0.32, '#1d1d1f', { no: 'dn' });
    F.box(0, 0, 0.04, 0.07, 0.34, 0.07, '#2a2a2c', { no: 'ud' });
    F.box(0, 0, 0, 0.5, 0.05, 0.5, '#2a2a2c', { no: 'd' });
    F.off();
  });
}
// white oval table with seats round it; full 0..1 says how many places have a chair
function oval(F, u, v, y, w, d, n, rot = 0, sc) {
  F.detail(() => {
    F.on(u, v, y, rot);
    lathe(
      F,
      0,
      0,
      0.7,
      [
        [0.98, 0],
        [1, 0.02],
        [1, 0.05],
        [0.001, 0.05],
      ],
      '#F4F5F1',
      5,
      14,
      { sx: w / 2, sz: d / 2 },
    );
    for (const s of w > 2 ? [-1, 1] : [0]) {
      F.box(s * w * 0.28, 0, 0, 0.08, 0.7, 0.08, '#e8e8e4', { k: 5, no: 'ud' });
      F.box(s * w * 0.28, 0, 0, 0.6, 0.04, 0.6, '#e8e8e4', { k: 5, no: 'd' });
    }
    F.off();
  });
  ghost(F, u, v, y, w * 0.86, 0.76, d * 0.86, { solid: true, rot });
  const c = cos(rot * RAD),
    s = sin(rot * RAD);
  for (let i = 0; i < n; i++) {
    let a, b, q;
    if (w > 2) {
      const m = n >> 1,
        j = i % m,
        sd = i < m ? 1 : -1;
      a = ((j - (m - 1) / 2) * w * 0.86) / m;
      b = sd * (d / 2 + 0.42 - abs(a) * 0.1);
      q = sd > 0 ? 180 : 0;
    } else {
      const t = ((i + 0.5) / n) * 360;
      a = sin(t * RAD) * (w / 2 + 0.42);
      b = cos(t * RAD) * (w / 2 + 0.42);
      q = t + 180;
    }
    seat(F, u + a * c + b * s, v - a * s + b * c, y, q + rot, sc);
  }
}
const plate = (F, ring, y, c, k = 'tile') => F.deck(ring, y, { t: 0.012, k, c, walk: false, no: 'd' }); // inlay on a floor
const skin = (F, u0, v0, u1, v1, y, c, m) => {
  const q = (u, v) => (m ? [(u * 0.6) / m, (v * 0.6) / m] : [0.1 + ((u - u0) * 0.4) / (u1 - u0), 0.1 + ((v - v0) * 0.4) / (v1 - v0)]);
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
    [q(u0, v0), q(u1, v0), q(u1, v1), q(u0, v1)],
  );
};
const tub = (F, u, v, y, h = 1, c) => F.plant(u, v, y, { h, r: 0.38, c, pot: '#9d5234' });

// ================= Central Library, outside
// The long faces of the wings: grilled windows below, a box of fins with two rows of pierced strips, a ring of glass, struts under the eave.
// The frame is turned so that v points out of the wall. open: rooms behind have real walls, so draw only what stands in front
function wing(F, u, v, dir, L, o = {}) {
  const n = round(L / 3.35),
    b = L / n,
    X = (i) => -L / 2 + i * b,
    E = 1.1;
  F.on(u, v, 0, dir);
  if (!o.open)
    for (let i = 0; i < n; i++) {
      const x = X(i + 0.5);
      if (i % 5 === 3) {
        F.box(x, 0.03, 0, 2.4, 2.7, 0.08, '#8E9AA3', { k: 'sheet', no: 'nd' });
        continue;
      }
      F.box(x, 0.02, 1.2, 2.24, 1.54, 0.06, '#2f3a3a', { k: 5, no: 'n' });
      F.detail(() => {
        for (const q of [-1.12, 0, 1.12]) F.box(x + q, 0.05, 1.2, 0.08, 1.54, 0.08, CREAM, { no: 'nud' });
        for (const q of [1.18, 1.95, 2.7]) F.box(x, 0.05, q, 2.3, 0.07, 0.08, CREAM, { no: 'n' });
      });
    }
  F.detail(() => {
    for (let i = 0; i < n; i++) {
      const x = X(i + 0.5);
      if (!o.open && i % 5 === 3) continue;
      F.sheer([x - 1.2, 0.36], [x + 1.2, 0.36], 1.05, 1.8, '#7a5a48', 'bars');
      for (const q of [-1.2, 1.2]) F.sheer([x + q, 0.02], [x + q, 0.36], 1.05, 1.8, '#7a5a48', 'bars');
    }
    F.box(0, 0.22, 3.42, L - 0.6, 0.22, 0.24, '#9aa0a0', { k: 5, no: 'n' });
  });
  // the box of fins
  face(
    F,
    [
      [-L / 2, 3.72, 0],
      [L / 2, 3.72, 0],
      [L / 2, 4.28, E],
      [-L / 2, 4.28, E],
    ],
    [0, -1, 0.5],
    '#E4E3DE',
  );
  F.box(0, E / 2, 4.28, L, 0.24, E, WHITE, { no: 'n' });
  F.box(0, 0.26, 7.2, L, 0.26, 0.52, WHITE, { no: 'n' });
  F.box(0, E / 2, 10.5, L, 0.22, E, WHITE, { no: 'n' });
  for (let i = 0; i <= 2 * n; i++) F.box(X(i / 2), E / 2, 4.5, 0.13, 6.02, E, WHITE, { no: 'nud' });
  for (let i = 0; i < 2 * n; i++) {
    const x = X(i / 2 + 0.25);
    for (const y of o.open ? [7.68] : [4.6, 7.68]) F.box(x, 0.03, y, 0.6, 2.55, 0.07, STRIP, { k: 'sheet', no: 'n' });
    if (o.open) F.sheer([x - 0.3, 0.1], [x + 0.3, 0.1], 4.55, 2.5, STRIP, 'mesh');
  }
  band(F, n, b, L);
  F.off();
}
// the ring of glass under the eave, with its struts, in a turned frame
function band(F, n, b, L, sx = 1.75) {
  for (let i = 0; i < n; i++) {
    const x = -L / 2 + (i + 0.5) * b;
    F.box(x, 0.03, 10.95, b - 0.7, 2.05, 0.07, GLASS, { k: 5, no: 'n' });
    for (const q of [-0.5, 0, 0.5]) F.box(x + q * (b - 0.7), 0.06, 10.95, 0.08, 2.05, 0.08, CREAM, { no: 'nud' });
    for (const y of [10.92, 11.6, 12.96]) F.box(x, 0.06, y, b - 0.62, 0.08, 0.09, CREAM, { no: 'n' });
  }
  if (sx) for (let i = 0; i <= n; i++) beam(F, [-L / 2 + i * b, 12.75, 0.03], [-L / 2 + i * b, 13.93, sx], 0.07, '#C9CCCB');
}
// white square grid with dark windows, for the walls round the court
function grid(F, u, v, dir, L, rows, o = {}) {
  const n = max(1, round(L / 3.3)),
    b = L / n,
    y0 = rows[0],
    y1 = rows.at(-1);
  F.on(u, v, 0, dir);
  for (let i = 0; i <= n; i++) F.box(-L / 2 + i * b, 0.28, y0, 0.26, y1 - y0, 0.56, WHITE, { no: 'nud' });
  for (const y of rows) F.box(0, 0.28, y - 0.13, L, 0.26, 0.56, WHITE, { no: 'n' });
  if (!o.bare)
    for (let j = 0; j < rows.length - 1; j++)
      for (let i = 0; i < n; i++) {
        const x = -L / 2 + (i + 0.5) * b,
          h = rows[j + 1] - rows[j];
        F.box(x, 0.03, rows[j] + 0.75, b - 0.7, h - 1.15, 0.06, DARK, { k: 5, no: 'n' });
        for (const q of [-0.5, 0, 0.5]) F.box(x + q * (b - 0.7), 0.06, rows[j] + 0.72, 0.07, h - 1.1, 0.07, CREAM, { no: 'nud' });
        F.box(x, 0.06, rows[j] + 0.75 + (h - 1.15) * 0.45, b - 0.7, 0.06, 0.07, CREAM, { no: 'n' });
      }
  if (o.band) band(F, n, b, L, 1.1);
  F.detail(() => {
    for (const x of [-L / 2 + 0.35, L / 2 - 0.35]) F.box(x, 0.66, y0, 0.12, 13.4 - y0, 0.12, '#7F8D9C', { k: 5, no: 'ud' });
  });
  F.off();
}
// a low pitched metal roof. along 'u' or 'v'; a0..a1 its length, b0..b1 its width with the overhangs
function gable(F, along, a0, a1, b0, b1, yE = 13.9, yR = 15.2) {
  const m = (b0 + b1) / 2,
    P = (a, y, b) => (along === 'u' ? [a, y, b] : [b, y, a]);
  for (const [e, h] of [
    [b0, -1],
    [b1, 1],
  ]) {
    const q = [P(a0, yE, e), P(a1, yE, e), P(a1, yR, m), P(a0, yR, m)];
    face(
      F,
      q.map((p) => [p[0], p[1] + 0.09, p[2]]),
      [0, 1, 0],
      METAL,
      17,
    );
    face(F, q, [0, -1, 0], '#A9AEAF', 17);
    face(
      F,
      [P(a0, yE - 0.06, e), P(a1, yE - 0.06, e), P(a1, yE + 0.13, e), P(a0, yE + 0.13, e)],
      along === 'u' ? [0, 0, h] : [h, 0, 0],
      '#9FA4A5',
      5,
    );
  }
  for (const [a, h] of [
    [a0, -1],
    [a1, 1],
  ]) {
    const i = a - h * 0.62;
    face(F, [P(i, yE, b0), P(i, yE, b1), P(i, yR, m), P(i, yR, m)], along === 'u' ? [h, 0, 0] : [0, 0, h], WHITE);
    for (const e of [b0, b1])
      face(
        F,
        [P(a, yE - 0.04, e), P(a, yR - 0.04, m), P(a, yR + 0.11, m), P(a, yE + 0.11, e)],
        along === 'u' ? [h, 0, 0] : [0, 0, h],
        '#9FA4A5',
        5,
      );
  }
}
const solar = (F, u0, u1, v, y) => {
  for (let u = u0; u < u1 - 1; u += 2.1) {
    face(
      F,
      [
        [u, y + 0.25, v + 0.9],
        [u + 2, y + 0.25, v + 0.9],
        [u + 2, y + 0.85, v - 0.9],
        [u, y + 0.85, v - 0.9],
      ],
      [0, 1, 0],
      '#1c2a48',
      5,
    );
    face(
      F,
      [
        [u, y + 0.24, v + 0.9],
        [u + 2, y + 0.24, v + 0.9],
        [u + 2, y + 0.84, v - 0.9],
        [u, y + 0.84, v - 0.9],
      ],
      [0, -1, 0],
      '#777',
      5,
    );
  }
};

function libraryShell(F) {
  const M = { style: 'plain', c: WHITE, parapet: 0, roof: '#a9aaa5' };
  // --- closed volumes
  F.mass(rect(9.3, -9.9, 49.4, 4), -1, 14.05, M); // north wing
  F.mass(
    [
      [49.4, 0],
      [57.4, 0],
      [57.4, 26],
      [43, 26],
      [43, 4],
      [49.4, 4],
    ],
    -1,
    14.05,
    M,
  ); // east wing
  F.mass(rect(0.35, 0, 16, 4.2), -1, 14.05, M); // north end of the west wing
  F.mass(rect(0.35, 4.2, 15.7, 13), -1, F1 - 0.3, M); // service rooms under the glass-table room
  F.mass(rect(0, 4.2, 16, 39), F2, 14.05, { ...M, under: '#FFFCF4' }); // closed floors over the reading rooms
  F.mass(rect(16, 21, 40, 39), F2, 14, { ...M, under: '#FFFCF4', parapet: 0.5 });
  F.mass(rect(40, 21, 43, 26), -1, 14, { ...M, parapet: 0.5 });
  F.mass(rect(40, 26, 49.4, 39), 4.62, 14, { ...M, parapet: 0.5 });
  F.mass(rect(9.4, 39, 36, 50.3), F1 - 0.26, 15, { ...M, under: '#EDEBE2', parapet: 0.5 });
  F.mass(rect(36, 39, 49.4, 50.3), -1, 11, { ...M, parapet: 0.4 });
  // --- roofs
  gable(F, 'u', 8.6, 50.1, -11.7, 5.2);
  gable(F, 'v', -0.7, 39.7, -1.8, 17.2);
  gable(F, 'v', -0.7, 26.7, 41.8, 59.2);
  for (const v of [25, 33]) {
    solar(F, 18, 39, v, 14.05);
  }
  solar(F, 41, 48.5, 33, 14.05);
  for (const v of [42.5, 47]) solar(F, 11, 35, v, 15.05);
  F.mass(rect(5.6, -5, 9.3, 0), -1, 16.7, { ...M, parapet: 0.3 });
  F.mass(rect(49.4, -5, 53.2, 0), -1, 16.7, { ...M, parapet: 0.3 }); // stair towers in the notches
  for (const u of [7.4, 51.3]) F.box(u, -5.02, 2, 1.5, 13, 0.08, '#d9d7cf', { k: 'jaali', no: 's' });
  // --- long faces
  wing(F, 29.35, -9.9, 'N', 40.1);
  wing(F, 57.4, 13, 'E', 26);
  wing(F, 0, 19.5, 'W', 39, { open: true });
  // --- north ends of the west and east wing, and short ends
  F.on(4.6, 0, 0, 'N');
  band(F, 2, 2.4, 5.2, 0);
  F.off();
  F.on(9.3, -7.4, 0, 'W');
  band(F, 1, 3.6, 3.6, 0);
  F.off();
  F.on(49.4, -7.4, 0, 'E');
  band(F, 1, 3.6, 3.6, 0);
  F.off();
  F.on(4.7, 39, 0, 'S');
  band(F, 3, 3, 9, 1.2);
  for (const y of [4.9, 8.1]) for (const x of [-2.6, 0, 2.6]) F.box(x, 0.03, y, 1.8, 1.5, 0.06, DARK, { k: 5, no: 'n' });
  F.off();
  // --- court side
  grid(F, 29.5, 4, 'S', 27, [0, 3.9, 7.3, 10.7], { band: true });
  grid(F, 43, 12.5, 'W', 17, [0, 3.9, 7.3, 10.7], { band: true });
  grid(F, 16, 12.6, 'E', 16.8, [7.6, 10.7], { band: true });
  grid(F, 28, 21, 'N', 24, [7.6, 10.7, 13.7]);
  grid(F, 49.4, 32.5, 'E', 13, [5, 8, 11, 13.8]);
  // --- the scales on the south wall: per bay and floor a slab turned 15 degrees, a grille box and a small dark window under it
  for (let i = 0; i < 12; i++) {
    const u = 9.4 + ((i + 0.5) * 26.6) / 12;
    for (let j = 0; j < 4; j++) {
      const y = 3.75 + j * 2.9,
        s = j % 2 ? 0.18 : -0.18;
      F.box(u - 0.72 + s, 50.62, y, 0.16, 2.45, 1.0, '#F4F3EF', { rot: 15, no: '' });
      F.box(u + 0.16 + s, 50.6, y + 1.25, 1.15, 0.85, 0.62, WHITE, { no: 'n' });
      F.box(u + 0.16 + s, 50.93, y + 1.33, 0.98, 0.68, 0.05, '#7b5f50', { k: 'bars', no: 'n' });
      F.box(u + 0.16 + s, 50.34, y + 0.3, 0.95, 0.72, 0.07, '#23282c', { k: 5, no: 'n' });
    }
  }
  F.box(9.32, 44.65, 0, 0.14, 15.4, 11.3, '#C9CDCE', { k: 'sheet', no: 'de' }); // ribbed metal on the west side of the stacks
  for (const y of [2.2, 5.2, 8.2]) {
    F.box(42.7, 50.32, y, 12.2, 1.0, 0.08, '#4a5350', { k: 5, no: 'n' });
    for (let i = 0; i <= 6; i++) F.box(36.7 + i * 2, 50.36, y, 0.1, 1, 0.08, CREAM, { no: 'nud' });
  }
  F.detail(() => {
    for (const u of [38, 39.6, 41.2, 46]) F.box(u, 50.7, 0.05, 0.95, 0.75, 0.4, '#dcdcd6', { solid: true, no: 'n' });
  });
  // --- rubble wall and block screen where the canopy meets the east wing
  F.box(53.4, 26.12, -1, 8.1, 9.4, 0.28, '#E9E9E5', { k: 'rock', no: 'nd' });
  for (const y of [8.9, 11]) F.box(53.4, 26.05, y, 7, 1.8, 0.12, '#5d6468', { no: 'n' });
  for (const y of [8.9, 11]) F.sheer([49.9, 26.24], [56.9, 26.24], y, 1.8, '#F4F3EF', 'jaali');
  // --- entrance canopy on square posts, and the raised floor under it
  F.deck(
    [
      [39.9, 26.1],
      [56.6, 26.1],
      [56.6, 43.5],
      [49.5, 43.5],
      [49.5, 39.05],
      [39.9, 39.05],
    ],
    4.6,
    { t: 1.4, k: 'concrete', c: '#d6d5cf', edge: '#F3F2EE', under: '#F6F5F0', walk: false },
  );
  F.deck(
    [
      [53, 26.1],
      [57, 26.1],
      [57, 43.9],
      [49.5, 43.9],
      [49.5, 39.05],
      [53, 39.05],
    ],
    G,
    { t: 1.3, k: 'paver', c: '#c4a88f', edge: '#b8b2a6' },
  );
  F.cols(
    [
      [53.2, 39.1],
      [56.55, 43.45],
      [49.8, 43.45],
      [56.55, 35.4],
      [53.2, 26.4],
    ],
    G,
    2.9,
    { w: 0.4, c: '#F2F1ED' },
  );
  F.rail(
    [
      [56.85, 33.4],
      [56.85, 43.75],
      [52.6, 43.75],
    ],
    G,
    { style: 'pipe', h: 0.95, c: '#A9ADAE' },
  );
  F.rail(
    [
      [50.6, 43.75],
      [49.6, 43.75],
    ],
    G,
    { style: 'pipe', h: 0.95, c: '#A9ADAE' },
  );
  F.rail(
    [
      [56.85, 26.3],
      [56.85, 29],
    ],
    G,
    { style: 'pipe', h: 0.95, c: '#A9ADAE' },
  );
  F.sign('केंद्रीय पुस्तकालय, भा. प्रौ. सं. मुंबई\nCENTRAL LIBRARY, IIT BOMBAY', 56.62, 35.6, 3.42, 7.6, 1.0, 'E', {
    bg: '#f3f2ee',
    fg: '#1E4E9C',
    board: false,
  });
  // a large head of the Buddha on a white square plinth among pots, in front of the glass
  F.box(55, 38.6, G, 0.86, 1.05, 0.86, '#F4F3EF', { solid: true, no: 'd' });
  const BU = '#8A4A3A';
  F.detail(() => {
    const y = G + 1.05;
    lathe(
      F,
      55,
      38.6,
      y,
      [
        [0.2, 0],
        [0.17, 0.1],
        [0.16, 0.18],
      ],
      BU,
      0,
      14,
    );
    lathe(
      F,
      55,
      38.6,
      y + 0.14,
      [
        [0.09, 0],
        [0.2, 0.07],
        [0.255, 0.2],
        [0.27, 0.36],
        [0.255, 0.5],
        [0.2, 0.62],
        [0.12, 0.68],
        [0.001, 0.7],
      ],
      BU,
      0,
      16,
      { sx: 1, sz: 0.86 },
    );
    lathe(
      F,
      54.97,
      38.6,
      y + 0.8,
      [
        [0.13, 0],
        [0.14, 0.07],
        [0.1, 0.15],
        [0.001, 0.18],
      ],
      '#6f3a2e',
      0,
      12,
    );
    lathe(
      F,
      54.93,
      38.6,
      y + 0.46,
      [
        [0.272, 0],
        [0.28, 0.12],
        [0.23, 0.26],
        [0.12, 0.35],
      ],
      '#6f3a2e',
      0,
      16,
      { sx: 1, sz: 0.9 },
    );
    F.box(55.27, 38.6, y + 0.36, 0.09, 0.15, 0.07, BU, { no: 'dw' });
    for (const s of [-1, 1]) {
      F.box(55.02, 38.6 + s * 0.245, y + 0.24, 0.1, 0.34, 0.05, BU, { no: '' });
      F.box(55.235, 38.6 + s * 0.095, y + 0.48, 0.05, 0.018, 0.1, '#4d251c', { no: 'w' });
    }
    F.box(55.25, 38.6, y + 0.28, 0.05, 0.03, 0.13, '#6a2f25', { no: 'w' });
  });
  for (const [v, h] of [
    [35.9, 0.9],
    [36.7, 1.2],
    [37.5, 0.8],
    [39.7, 0.9],
    [40.5, 1.3],
    [41.3, 0.8],
    [42.1, 1.0],
  ])
    tub(F, 55.3 + (v % 1) * 0.5, v, G, h);
  // --- court: paved lower level, rubble wall, broad steps, upper garden
  F.slab(26, 4, 43, 21, 0.2, { k: 'paver', c: '#C9BCA6', t: 1.2 });
  F.box(21, 12.5, -0.6, 10, 2.7, 17, '#E6E6E2', { k: 'rock', solid: true, block: true, no: 'dwnsu' });
  F.slab(16.05, 4, 26, 21, 2.2, { k: 'paver', c: '#BFB199', t: 0.1, edge: '#B49C80' });
  F.stair(30, 7.75, 'W', 7, 4, 0.2, 2.2, { k: 'stone', c: '#B49C80' });
  F.box(28, 11.4, 0.0, 4.1, 2.9, 0.3, '#E6E6E2', { k: 'rock', solid: true, block: true, no: 'd' });
  F.wall(25.9, 11.3, 25.9, 21, { y: 2.2, h: 0.95, t: 0.3, k: 'rock', c: '#E9E9E5', no: 'd' });
  F.detail(() => {
    F.box(23, 17.5, 2.2, 4.6, 0.05, 5.2, '#5f8a3c', { k: 'leaf', no: 'd' });
    F.box(20.6, 8, 2.2, 5.4, 0.05, 5.4, '#648f40', { k: 'leaf', no: 'd' });
  });
  F.hedge(18.2, 5, 25, 5, 2.2, { h: 0.7, w: 0.5 });
  lathe(
    F,
    29,
    17.2,
    0.2,
    [
      [1.5, 0],
      [1.55, 0.7],
      [1.35, 0.7],
    ],
    '#F1F0EC',
    0,
    20,
  );
  lathe(
    F,
    29,
    17.2,
    0.8,
    [
      [1.36, 0],
      [0.001, 0.01],
    ],
    '#5b4533',
    15,
    20,
  );
  ghost(F, 29, 17.2, 0.2, 2.5, 0.7, 2.5, { solid: true });
  for (const [u, v] of [
    [27.2, 13.2],
    [27.2, 15],
    [38.5, 5],
    [36.5, 5],
    [42.3, 9],
  ])
    tub(F, u, v, 0.2, 1.1);
  F.box(38.5, 8.6, 0.2, 2.6, 0.4, 2.6, '#E6E6E2', { k: 'rock', solid: true, no: 'd' });
  F.box(38.5, 8.6, 0.6, 2.3, 0.03, 2.3, '#5b4533', { k: 'leaf', no: 'd' });
  F.bench(33.6, 5, 0.2, 2.4, 'S');
  F.bench(34, 20.1, 0.2, 2.4, 'N');
  F.stair(19.65, 15.9, 'W', 1.8, 3.55, 2.2, F1, { k: 'stone', c: '#B49C80', rail: 'both' });
  F.box(33, 4.4, 0.2, 0.9, 1.35, 0.5, '#c3c9ca', { k: 5, solid: true, no: 'dn' });
  F.box(33, 4.7, 0.95, 0.5, 0.06, 0.2, '#8b9294', { k: 5 });
  // the Central Library Cafeteria: yellow and black stripes, orange inside, turf and umbrellas in front (seen 2024 and 2026; its corner of the court is inferred)
  F.box(41.4, 17.2, 0.2, 0.7, 1.05, 4.2, '#F2C318', { solid: true, ct: '#2b2b2b', no: 'd' });
  F.box(42.75, 17.2, 0.2, 0.2, 2.9, 4.6, '#E0762B', { no: 'de' });
  F.box(41.5, 17.2, 3.0, 2.9, 0.16, 4.8, '#F2C318', {});
  F.box(40.08, 17.2, 2.35, 0.08, 0.68, 4.8, '#F2C318', { no: 'e' });
  F.detail(() => {
    for (let i = 0; i < 8; i++) {
      F.box(40.03, 15.05 + i * 0.6, 2.35, 0.03, 0.2, 0.3, '#1c1c1c', { no: 'e' });
      F.box(41.03, 15.4 + i * 0.52, 0.25, 0.03, 0.95, 0.24, '#1c1c1c', { no: 'e' });
    }
  });
  F.sign('Cafeteria\nCentral Library Cafeteria', 40.02, 17.2, 2.58, 3, 0.42, 'W', { bg: '#F2C318', fg: '#1c1c1c', board: false });
  for (const v of [14.95, 19.45]) F.col(40.2, v, 0.2, 2.3, { w: 0.1, c: '#2b2b2b' });
  F.glow(41.5, 17.2, 2.4, 5, 0.8);
  F.box(37.2, 14.7, 0.2, 5, 0.025, 6.4, '#4f8f3c', { k: 'leaf', no: 'd' });
  for (const [u, v] of [
    [37.9, 16.6],
    [36.1, 13.2],
  ]) {
    F.detail(() => {
      lathe(
        F,
        u,
        v,
        0.92,
        [
          [0.46, 0],
          [0.48, 0.04],
          [0.001, 0.04],
        ],
        '#efece2',
        5,
        12,
      );
      lathe(
        F,
        u,
        v,
        2.25,
        [
          [1.25, 0],
          [0.001, 0.5],
        ],
        '#E9B21B',
        10,
        8,
      );
      lathe(
        F,
        u,
        v,
        2.24,
        [
          [1.25, 0],
          [0.001, 0.49],
        ],
        '#c79612',
        10,
        8,
      );
    });
    F.box(u, v, 0.2, 0.06, 2.5, 0.06, '#444', { k: 5, solid: true, no: 'ud' });
    for (const a of [45, 165, 285]) F.chair(u + sin(a * RAD) * 0.78, v + cos(a * RAD) * 0.78, 0.2, a + 180, { c: '#2c2c2e' });
  }
  F.unsure('Library cafeteria: seen in films, its exact corner of the court is a guess', 39.4, 17.2, 1.7);
}
// ================= Central Library, ground floor
function libraryGround(F) {
  // floors
  F.slab(0, 13, 16, 39, G, { t: 1.3, k: 'tile', c: '#6b675c' });
  F.slab(16, 21, 40, 39, G, { t: 1.3, k: 'mosaic', c: '#d9d2c3' });
  F.slab(40, 26.05, 53.05, 39.05, G, { t: 1.3, k: 'mosaic', c: '#d9d2c3' });
  skin(F, 16.1, 21.1, 40, 38.9, G + 0.008, '#d9d2c3', 1.5);
  skin(F, 40, 26.25, 53, 38.9, G + 0.008, '#d9d2c3', 1.5);
  F.slab(9.4, 39, 36, 50.4, G, { t: 1.3, k: 'tile', c: '#D8C6A0' });
  const w = { y: -1, h: 4.95, c: WHITE },
    IN = { y: G, h: F1 - 0.26 - G, c: '#F6F0E0' };
  // outer walls
  F.windows(0, 39, 0, 0, { ...w, bay: 3.25, w: 2.2, sill: 2.25, head: 3.75, frame: CREAM, doors: [{ at: 9, w: 1.5, h: 2.35, y0: 1.3 }] });
  F.wall(0, 39, 9.4, 39, w);
  F.windows(9.4, 50.3, 36, 50.3, {
    ...w,
    bay: 2.217,
    w: 1.1,
    sill: 1.75,
    head: 4.15,
    frame: '#7b5f50',
    bars: true,
    doors: [{ at: 8.3, w: 1.9, h: 2.75, y0: 1.3 }],
  });
  F.wall(9.5, 39, 9.5, 50.3, w);
  F.wall(35.9, 39, 35.9, 50.3, IN);
  F.wall(0.4, 13.1, 16, 13.1, IN);
  F.wall(16, 13, 16, 39, { ...IN, t: 0.22, holes: [{ at: 17, w: 1.8, h: 2.35 }] });
  F.wall(9.4, 39, 40, 39, { ...IN, t: 0.22, holes: [{ at: 20.6, w: 1.9, h: 2.35 }] });
  F.wall(16, 21, 26, 21, { ...w, y: 0, h: 3.94 });
  F.windows(26, 21, 40, 21, {
    ...w,
    y: 0,
    h: 3.94,
    bay: 3.3,
    w: 2.5,
    sill: 1.2,
    head: 2.9,
    frame: CREAM,
    doors: [{ at: 3.5, w: 1.8, h: 2.35, y0: 0.3 }],
  });
  // hall and lobby, with the gate line between them
  F.wall(40, 21, 40, 28, IN);
  F.wall(40, 36.9, 40, 39, IN);
  F.wall(40, 28, 40, 36.9, { y: 3, h: F1 - 0.26 - 3, c: '#F3F1EA' });
  F.wall(40.1, 26.2, 53, 26.2, { y: G, h: 2.95, c: '#F3F1EA', t: 0.12 });
  F.wall(40.1, 38.93, 49.5, 38.93, { y: G, h: 2.95, c: '#F3F1EA', t: 0.12 });
  glaze(F, 53, 26.3, 53, 39, G, 2.9, { doors: [{ at: 4.9, w: 2.2 }], bars: [0.62, 1.5, 2.15] });
  glaze(F, 53, 39, 49.5, 39, G, 2.9, { bars: [0.62, 1.5, 2.15] });
  // inner glass door from the lobby; white counter, framed portraits, teal sofas, glass cupboards and a white cell shelf in the hall behind it (route as filmed in 2024)
  glaze(F, 40, 30.1, 40, 36.85, G, 2.68, { bars: [0.62, 2.15], c: '#8e9698' });
  glaze(F, 40, 30.1, 35, 30.1, G, 2.9, { bars: [0.62, 2.15], c: '#8e9698' });
  glaze(F, 35, 23.62, 35, 30.1, G, 2.9, { doors: [{ at: 4, w: 2 }], bars: [0.62, 2.15], c: '#8e9698' });
  F.box(35, 26.85, G + 2.9, 0.12, F1 - 0.26 - G - 2.9, 6.5, '#F3F1EA', { block: true });
  F.box(37.5, 30.1, G + 2.9, 5, F1 - 0.26 - G - 2.9, 0.12, '#F3F1EA', { block: true });
  // roll-up posters under the stair, a framed portrait beside it (their words and faces left out)
  F.detail(() => {
    for (const [u, c, d] of [
      [37.05, '#b9622b', '#3a1f16'],
      [36.2, '#1c1d20', '#30343a'],
      [35.45, '#26364e', '#7f8b99'],
    ]) {
      F.box(u, 23.72, G, 0.72, 1.95, 0.04, c, { no: 'n' });
      F.box(u, 23.745, G + 0.25, 0.56, 0.7, 0.01, d, { no: 'nd' });
      F.box(u, 23.74, G, 0.78, 0.06, 0.2, '#b9bdbe', { k: 5 });
    }
    F.box(39.86, 25, G + 1.35, 0.04, 1.0, 0.76, '#3a2a20', { no: 'e' });
    F.box(39.83, 25, G + 1.43, 0.02, 0.84, 0.6, '#cfc8b8', { no: 'e' });
  });
  F.box(36.4, 34.7, G, 0.75, 1.06, 4.6, '#F5F4F0', { solid: true, ct: '#FBFAF7', no: 'd' });
  F.box(35.2, 37.15, G, 3.1, 1.06, 0.7, '#F5F4F0', { solid: true, ct: '#FBFAF7', no: 'd' });
  F.detail(() => {
    for (const v of [33.6, 35.6]) {
      F.box(36.3, v, G + 1.1, 0.05, 0.32, 0.5, '#1b1e20', { k: 5 });
      F.box(36.2, v, G + 1.06, 0.2, 0.04, 0.2, '#1b1e20');
    }
    for (let i = 0; i < 7; i++) {
      F.box(26.4 + i * 1.05, 38.86, G + 1.75, 0.72, 0.95, 0.04, '#3a2a20', { no: 'n' === '' ? '' : 's' });
      F.box(26.4 + i * 1.05, 38.83, G + 1.82, 0.58, 0.8, 0.02, '#cfc8b8', { no: 's' });
    }
  });
  F.chair(35.1, 34.2, G, 'E', { c: '#2f3a46' });
  for (const [u, v, d] of [
    [31.2, 37.9, 180],
    [29, 37.9, 180],
  ]) {
    F.on(u, v, G, d);
    F.box(0, 0.05, 0, 1.9, 0.42, 0.8, '#5d8a90', { k: 'cloth', solid: true, no: 'd' });
    F.box(0, -0.32, 0, 1.9, 0.78, 0.2, '#5d8a90', { k: 'cloth', no: 'd' });
    for (const s of [-1, 1]) F.box(s * 0.86, 0.03, 0, 0.18, 0.58, 0.82, '#5d8a90', { k: 'cloth', no: 'd' });
    F.off();
  }
  for (const u of [22.6, 24]) {
    F.box(u, 38.62, G, 1.3, 0.5, 0.42, '#e9e8e3', { solid: true, no: 'd' });
    F.pane(u - 0.63, 38.42, u + 0.63, 38.42, G + 0.5, 1.5, { thru: true });
    F.box(u, 38.62, G + 2, 1.3, 0.06, 0.42, '#e9e8e3');
    F.detail(() => {
      for (const y of [0.95, 1.45]) F.box(u, 38.64, G + y, 1.24, 0.025, 0.34, '#dfe6e4');
      for (const q of [-0.64, 0, 0.64]) F.box(u + q, 38.42, G + 0.5, 0.035, 1.5, 0.035, '#b9bdbe', { k: 5, no: 'ud' });
    });
    F.box(u, 38.62, G + 0.5, 1.3, 1.5, 0.4, '#fff', { solid: true, no: 'udnsew' });
  }
  F.box(18.6, 38.55, G, 4.2, 2.0, 0.36, '#FBFAF7', { solid: true, no: 'dn' });
  F.detail(() => {
    const C = ['#b23a2e', '#2f5b8c', '#d8a13a', '#3c7a52', '#6a3f7d'];
    for (let i = 0; i < 8; i++)
      for (let j = 0; j < 4; j++) {
        F.box(16.78 + i * 0.52, 38.36, G + 0.12 + j * 0.47, 0.44, 0.38, 0.02, '#c9c6bd', { no: 's' });
        if ((i * 3 + j * 5) % 4)
          F.box(16.74 + i * 0.52, 38.34, G + 0.13 + j * 0.47, 0.26, 0.28, 0.03, C[(i * 2 + j) % 5], { k: 'books', no: 's' });
      }
  });
  for (const [u, v, c] of [
    [20.6, 26.6, '#3a74b8'],
    [21.5, 26.1, '#E3B21B'],
    [21.6, 27.2, '#8d9498'],
    [20.7, 27.7, '#3a74b8'],
    [25.4, 34.9, '#E3B21B'],
    [26.3, 35.3, '#8d9498'],
  ]) {
    F.box(u, v, G, 0.42, 0.44, 0.42, c, { k: 'cloth', solid: true, no: 'd' });
  }
  // lobby: grey bag racks on one side, a desk with a screen on the other
  F.box(45.5, 26.52, G, 5.2, 1.9, 0.4, '#9aa1a5', { k: 5, solid: true, no: 'dn' });
  F.detail(() => {
    for (let i = 0; i < 10; i++)
      for (let j = 0; j < 4; j++) F.box(43.16 + i * 0.52, 26.73, G + 0.08 + j * 0.45, 0.46, 0.38, 0.02, '#33383b', { no: 'n' });
    for (const [i, j, c] of [
      [1, 2, '#27466b'],
      [3, 1, '#8c2f2a'],
      [4, 3, '#2b2b2b'],
      [7, 2, '#3d6a4c'],
      [8, 0, '#5a4b7a'],
    ])
      F.box(43.16 + i * 0.52, 26.75, G + 0.1 + j * 0.45, 0.32, 0.3, 0.03, c, { k: 'cloth', no: 'n' });
  });
  F.table(47.6, 37.9, G, 1.8, 0.7, { h: 0.78, block: true, c: '#8a6a48' });
  F.box(47.6, 38.85, G + 1.55, 1.25, 0.72, 0.05, '#15181b', { k: 5, no: 's' });
  F.chair(47.6, 38.5, G, 'N', { c: '#2f3a46' });
  tub(F, 52.3, 38.3, G, 1.4);
  tub(F, 52.3, 27, G, 1.2);
  // granite stair up to daylight, along the court wall
  F.stair(38.6, 22.35, 'W', 2.3, 6.9, G, F1, { k: 'mosaic', c: GRAN, rail: 'both', rc: '#a9adae' });
  for (const [u, v] of [
    [22, 27],
    [28, 27],
    [34, 28],
    [22, 33.5],
    [28, 33.5],
    [34, 33.5],
  ]) {
    F.col(u, v, G, F1 - 0.26 - G, { w: 0.62, round: true, c: '#F7F6F1' });
    halo(F, u, v, F1 - 0.29, 0.42, 0.78, '#4f8fe0');
  } // white round columns with blue rings of light
  // catalogue machines with red egg chairs on the court side
  for (const u of [19.6, 21.6, 23.6]) {
    F.table(u, 21.55, G, 1.2, 0.6, { c: '#efeee8', k: 0 });
    F.detail(() => {
      F.box(u, 21.42, G + 0.76, 0.5, 0.34, 0.05, '#16191b', { k: 5 });
      F.box(u, 21.46, G + 0.79, 0.44, 0.27, 0.02, '#9fd0e6', { k: 'lamp', no: 'n' });
      F.box(u, 21.72, G + 0.76, 0.4, 0.02, 0.14, '#2a2c2e');
      lathe(
        F,
        u,
        22.45,
        G,
        [
          [0.2, 0],
          [0.05, 0.05],
          [0.05, 0.34],
          [0.3, 0.42],
          [0.4, 0.62],
          [0.36, 0.95],
          [0.22, 1.16],
        ],
        '#C23127',
        0,
        10,
      );
    });
    ghost(F, u, 22.45, G, 0.6, 1.1, 0.6, { solid: true });
  }
  for (const v of [25.2, 28.4, 31.6]) oval(F, 18.6, v, G, 2.4, 1.1, 6, 90, '#3a6fae');
  for (const u of [19, 25, 31, 37]) for (const v of [25.6, 30.2, 35.8]) F.tube(u, v, F1 - 0.28, 'E');
  for (const [u, v] of [
    [43, 29],
    [43, 35],
    [47, 32],
    [51, 29],
    [51, 36],
    [55, 32],
    [55, 40],
  ])
    F.tube(u, v, 3.18, 'S', { p: 0.6 });
  tub(F, 39.4, 27.2, G, 1.2);
  tub(F, 16.7, 38.2, G, 1.4);
  tub(F, 16.7, 21.7, G, 1.3);
  // book stacks: two blocks of rows with 1.2 m aisles, a cross aisle between them
  const R = [10.6, 12.26, 13.92, 15.58, 20.2, 21.86, 23.52, 25.18, 26.84, 28.5, 30.16, 31.82, 33.48];
  R.forEach((u, i) => {
    for (const [v, n] of [
      [42.1, 0],
      [47.4, 1],
    ]) {
      if (!n && (i === 9 || i === 10)) continue;
      F.shelf(u, v, G, 'E', 3.5, { h: 2.1, d: 0.46, c: '#ECEAE3' });
      F.detail(() => {
        for (const q of [-1, 1]) {
          F.box(u, v + q * 1.785, G, 0.47, 2.13, 0.02, '#F4F2EB', { no: q > 0 ? 'nd' : 'sd' });
          F.box(u, v + q * 1.8, G + 1.45, 0.3, 0.16, 0.02, '#D8567A', { no: q > 0 ? 'n' : 's' });
        }
        for (let j = 0; j < 6; j++)
          for (const q of [-1, 1]) F.box(u + q * 0.235, v, G + 0.05 + j * 0.345, 0.012, 0.035, 3.4, '#E38BA0', { no: 'udns' });
      });
    }
  });
  F.table(29.4, 41.6, G, 1.5, 0.8, { c: '#efeee8', k: 0 });
  seat(F, 29.4, 42.5, G, 'N');
  for (const u of [12, 18, 23, 28, 33]) for (const v of [44.75]) F.tube(u, v, F1 - 0.3, 'E', { r: 7.5, p: 0.95 });
  for (const u of [13, 18, 24.4, 29.4, 34.6]) for (const v of [40.2, 49.4]) F.tube(u, v, F1 - 0.3, 'E', { r: 5, p: 0.6 });
  // study hall in the west wing as filmed in 2026: a row of cream cubicles along the windows, brown tables with grey mesh chairs, round columns, stacks on the other side
  const GR = '#8b9196',
    mesh_ = (u, v, d) => F.chair(u, v, G, d, { c: GR, cl: '#b9bdbf' });
  for (let i = 0; i < 22; i++) {
    const v = 14.3 + i * 1.0 + (i > 13 ? 2.9 : 0);
    if (v > 38.4) break;
    F.detail(() => {
      F.box(0.92, v, G + 0.72, 0.62, 0.04, 0.94, '#efe6c6', { cb: '#efe6c6' });
      F.box(0.6, v, G + 0.5, 0.04, 0.8, 0.96, '#efe6c6');
      for (const s of [-1, 1])
        if (s < 0 || i === 13 || v > 37.4) F.box(0.95, v + s * 0.49, G + 0.5, 0.72, 0.8, 0.035, '#efe6c6', { cu: '#7a4a34' });
      F.box(1.22, v, G, 0.04, 0.72, 0.04, '#2b2d2f', { k: 5, no: 'ud' });
      mesh_(1.62, v, 'W');
    });
    F.box(0.95, v, G, 0.72, 1.25, 1, '#fff', { solid: true, no: 'udnsew' });
  }
  for (const v of [16, 19.1, 22.2, 25.3, 33.4, 36.4]) {
    F.table(5.7, v, G, 1.25, 2.2, { c: '#6d4630', cl: '#5b3826' });
    F.detail(() => {
      for (const s of [-1, 1]) for (const q of [-0.55, 0.55]) mesh_(5.7 + s * 0.98, v + q, s > 0 ? 'W' : 'E');
    });
  }
  for (const v of [14.9, 16.5, 18.1, 19.7, 21.3, 22.9, 24.5, 26.1, 27.7, 32.4, 34, 35.6, 37.2])
    F.shelf(12.2, v, G, 'S', 5.4, { h: 2.1, d: 0.46, c: '#3d3f42' });
  for (const u of [1.3, 5.7, 9.4]) for (const v of [16.4, 20.6, 24.8, 29.7, 34.6]) F.tube(u, v, F1 - 0.28, u < 2 ? 'S' : 'E', { p: 0.8 });
  for (const v of [20, 30, 36]) F.tube(12.2, v, F1 - 0.28, 'S', { p: 0.6 });
  F.cols(
    [
      [8.2, 16],
      [8.2, 22.4],
      [8.2, 28],
      [8.2, 34],
    ],
    G,
    F1 - 0.26 - G,
    { w: 0.62, round: true, c: '#F3F2EC' },
  );
  F.unsure('Library study hall: filmed in 2026; that it is this west wing is inferred', 7.2, 29.8, 1.8);
  F.unsure('Library: old stacks and periodicals were filmed, their place in the plan is unknown', 30, 40.4, 1.8);
}
// ================= Central Library, first floor: reading hall and glass-table room
function libraryUpper(F) {
  const y = F1,
    H = F2 - F1,
    wh = { y, h: H, c: '#F8F0DC' };
  F.deck(
    [
      [0, 4.1],
      [16.1, 4.1],
      [16.1, 21],
      [40.1, 21],
      [40.1, 39.1],
      [0, 39.1],
    ],
    y,
    { holes: [rect(31.7, 21.12, 38.7, 23.6)], c: '#E4CB95', k: 'tile', under: '#FFFCF4' },
  );
  F.rail(
    [
      [31.75, 23.65],
      [38.75, 23.65],
      [38.75, 21.2],
    ],
    y,
    { style: 'pipe', c: '#a9adae' },
  );
  // walls: narrow windows behind the fins on the west, big ones to the court
  F.windows(0, 39, 0, 0, { ...wh, y: F1 - 0.3, h: H + 0.3, bay: 1.625, w: 0.55, sill: 0.65, head: 3.15, frame: CREAM });
  F.windows(0, 39, 16, 39, { ...wh, bay: 3.2, w: 2.2, sill: 2.1, head: 2.85, frame: CREAM, glass: true });
  F.wall(16, 39, 40, 39, { ...wh, t: 0.16 });
  F.wall(40, 39, 40, 21, wh);
  F.wall(0.3, 4.25, 16, 4.25, { ...wh, t: 0.12 });
  F.windows(16, 4.2, 16, 21, {
    ...wh,
    y: F1 - 0.3,
    h: H + 0.3,
    c: WHITE,
    bay: 3.36,
    w: 2.6,
    sill: 1.2,
    head: 3.0,
    frame: CREAM,
    doors: [{ at: 11.7, w: 1.5, h: 2.35, y0: 0.3 }],
  });
  F.windows(16, 21, 40, 21, { ...wh, y: F1 - 0.3, h: H + 0.3, c: WHITE, bay: 3.43, w: 2.7, sill: 1.2, head: 3.0, frame: CREAM });
  grid(F, 16, 12.6, 'E', 16.8, [4, 7.55], { bare: true });
  grid(F, 28, 21, 'N', 24, [4, 7.55], { bare: true });
  glaze(F, 16, 21.1, 16, 38.9, y, H - 0.02, { doors: [{ at: 5.6, w: 1.5 }], bars: [0.95, 2.15], bay: 1.9, c: '#F7F6F0' });
  F.slab(0.16, 21.75, 16.05, 38.94, y + 0.34, { t: 0.33, k: 'tile', c: '#E4CB95', edge: '#d9d2c3', no: 'd' });
  F.slab(0.16, 21.42, 15.92, 21.78, y + 0.17, { t: 0.16, k: 'tile', c: '#efe9da', edge: '#d9d2c3', no: 'd' });
  F.slab(16.04, 25.6, 17.35, 27.8, y + 0.34, { t: 0.33, k: 'tile', c: '#efe9da', edge: '#d9d2c3', no: 'd' });
  F.slab(17.34, 25.6, 17.7, 27.8, y + 0.17, { t: 0.16, k: 'tile', c: '#efe9da', edge: '#d9d2c3', no: 'd' });
  for (const v of [25.65, 27.75])
    F.rail(
      [
        [16.15, v],
        [17.35, v],
      ],
      y + 0.34,
      { style: 'pipe', c: '#a9adae' },
    );
  F.unsure('Library: this door, landing and steps were filmed; how the levels join is inferred', 18.3, 28.6, y + 1.6);
  // white beams that break the ceiling into bays along the court windows
  for (let u = 18.4; u < 39; u += 2.4) F.box(u, 24.2, F2 - 0.42, 0.3, 0.42, 5.6, '#FBF9F2', { no: 'u' });
  F.box(28, 27.1, F2 - 0.42, 24, 0.42, 0.3, '#FBF9F2', { no: 'u' });
  // round columns in glowing rings
  const C = [[19.5, 32.6], [24.5, 32.6], [29.5, 32.6], [34.5, 32.6], ...[17.5, 22.5, 27.5, 32.5, 37].map((v) => [8, v])];
  for (const [u, v] of C) {
    F.col(u, v, y, H, { w: 0.9, round: true, c: '#FBF8EE' });
    halo(F, u, v, F2 - 0.03);
  }
  // the curved white shelf: three tiers of open cells sweeping between the walk and the seats, orange-tan floor behind it
  const cu = 27,
    cv = 40.6,
    r = 12,
    Z = [];
  for (let a = -56; a <= 56; a += 4) Z.push([cu + sin(a * RAD) * (r - 0.3), cv - cos(a * RAD) * (r - 0.3)]);
  plate(F, [...Z, [36.4, 38.9], [17.6, 38.9]], y + 0.014, '#B9763F');
  const st = 3.1;
  for (let a = -55; a < 55; a += st) {
    if (abs(a + st / 2) < 4.2) continue;
    const m = (a + st / 2) * RAD,
      u = cu + sin(m) * r,
      v = cv - cos(m) * r,
      L = 2 * (r + 0.2) * tan((st / 2) * RAD) + 0.004,
      q = -(a + st / 2);
    ghost(F, u, v, y, L, 1.25, 0.4, { rot: q, solid: true, block: true });
    F.detail(() => {
      F.on(u, v, y, q);
      for (const h of [0.04, 0.44, 0.84, 1.21]) F.box(0, 0, h, L, 0.04, 0.4, '#FCFBF7', { no: h > 0.05 ? '' : 'd' });
      F.box(-L / 2, 0, 0, 0.035, 1.24, 0.4, '#FCFBF7', { no: 'ud' });
      const i = round(a * 3.3),
        K = ['#8c2f2a', '#27466b', '#3d6a4c', '#b98b3a', '#5a4b7a'];
      if (((i % 3) + 3) % 3)
        F.box(-0.02, -0.02, 0.08 + 0.4 * (((i % 2) + 2) % 2), L * 0.62, 0.27, 0.22, K[((i % 5) + 5) % 5], { k: 'books', no: 'd' });
      if (((i % 4) + 4) % 4 === 1) F.box(0.05, 0.02, 0.88, L * 0.5, 0.24, 0.2, K[((i % 4) + 5) % 5], { k: 'books', no: 'd' });
      F.off();
    });
  }
  for (const a of [-55, -4.6, 4.6, 55]) {
    const m = a * RAD;
    F.box(cu + sin(m) * r, cv - cos(m) * r, y, 0.05, 1.27, 0.44, '#FCFBF7', { rot: -a, no: 'd' });
  }
  // seats inside the curve, shelves on the back wall
  for (const [u, v] of [
    [22, 35.6],
    [27, 35.3],
    [32, 35.6],
  ])
    oval(F, u, v, y, 1.5, 1.5, 5);
  for (const u of [18.3, 22.2, 26.1, 30, 33.9, 37.8]) F.shelf(u, 38.62, y, 'N', 3.6, { h: 2.1, d: 0.4, c: '#ECEAE3' });
  // west wing: oval tables, eight cream chairs each
  for (const u of [4.1, 12])
    for (const v of [16.2, 20.2, 24.8, 29.8, 35.2])
      if (!(u > 10 && (v < 17 || (v > 24 && v < 31)))) oval(F, u, v, y + (v > 21 ? 0.34 : 0), 3, 1.3, 8);
  oval(F, 12, 25, y + 0.34, 1.4, 1.4, 4);
  oval(F, 12.2, 30.4, y + 0.34, 1.4, 1.4, 4);
  for (const [u, d] of [
    [20, 20],
    [21.3, -10],
    [35.6, 10],
  ])
    seat(F, u, 25, y, d);
  tub(F, 16.7, 21.7, y, 1.3);
  tub(F, 39.4, 24.6, y, 1.4);
  tub(F, 39.4, 38, y, 1.2);
  // glass-table room at the north end, behind a glass partition with cream frames
  glaze(F, 0.15, 13.6, 15.9, 13.6, y, H - 0.02, { doors: [{ at: 8, w: 1.5 }], bars: [0.95, 2.15], bay: 1.9 });
  for (const u of [4, 11.6]) {
    F.table(u, 8.9, y, 1.25, 6.4, { h: 0.74, block: false, c: '#F4F5F1', k: 5, cl: '#d9d9d5' });
    for (let i = 0; i < 6; i++) for (const s of [-1, 1]) seat(F, u + s * 1.05, 6.3 + i * 1.04, y, s < 0 ? 90 : 270);
  }
  F.detail(() => {
    for (let i = 0; i < 9; i++) F.box(0.3, 4.9 + i, y + 0.9, 0.03, 2.1, 0.94, '#F7F6F0', { k: 'sheet', no: 'w' });
  });
  // light
  for (const u of [4, 12])
    for (const v of [6.7, 10.8, 16.2, 20.2, 24.8, 29.8, 35.2]) F.tube(u, v, F2 - 0.03, 'S', { w: 0.5, c: '#fff3d8', p: 0.55 });
  for (const u of [18, 22.5, 27, 31.5, 36])
    for (const v of [25, 29.4, 36.4]) F.tube(u, v, F2 - 0.03, 'E', { w: 0.4, c: '#fff3d8', p: 0.55, r: 6 });
}
function libraryPeople(F) {
  F.person(35.1, 34.2, G, 'E', 'q', {
    say: [
      'Return ya renew? Fine chhota hai, mera dukh bada hai. || Return or renew? The fine is small. My disappointment is large.',
      'Yeh kitaab aapse umar mein badi hai. Pyaar se pakadiye. || This book is older than you. Please be gentle with it.',
      'Aap dheere bol rahe hain, phir bhi mujhe sunai deta hai. Yahi meri superpower hai. || If you are whispering, I can still hear you. That is my superpower.',
    ],
  });
  F.person(31.0, 46.2, G, 250, 'p', {
    say: [
      '1994 se yeh journal dhoondh raha hoon. Shayad meri hi desk pe pada hai. || I have been looking for this journal since 1994. It is probably on my own desk.',
      'Sabse achhi kitaab hamesha uske bagal mein hoti hai jo aap dhoondh rahe the. || The best book is always the one shelved next to the one you wanted.',
    ],
  });
  F.person(5.7 + 0.98, 25.3 + 0.55, G, 270, 'b', {
    seat: 0.45,
    say: [
      'Chaubees ghante khula hall hai bhai. Quiz 2 ke baad se suraj nahi dekha. || A hall that is open day and night. I have not seen the sun since quiz two.',
      '@end Endsem khatam ho jaye toh utha dena. || Wake me up when the endsems end.',
    ],
  });
  F.person(31.6, 13.8, 0.2, 90, 'b', {
    hub: [32.3, 13.8],
    say: [
      'Shh. Arre nahi, hum court mein hain. Yahan bol sakte hain! || Shh. Actually, no, we are in the court. We can talk here!',
      'Pehle chai, phir thermo. Yahi second law hai. || Tea first, thermodynamics after. That is the second law.',
    ],
  });
  F.person(33, 13.8, 0.2, 270, 'g', {
    hub: [32.3, 13.8],
    say: [
      'Yeh bolta hai assignment shuru karte hain. Ek hafte se bol raha hai. || He says we should start the assignment. He has said that for a week.',
      'Reading hall ka best raasta upar wala garden gate hai. Sabko mat batana. || The upper garden gate is the best way to the reading hall. Do not tell everyone.',
    ],
  });
  F.person(23.4, 26.9, F1, 150, 'b', {
    say: [
      'Excuse me, yeh seat khaali hai? Aur woh? Aur woh bhi nahi? || Excuse me, is that seat free? And that one? Not that one either?',
      'Endsem se pehle saat baje seat dhoondhte hain. Aath baje sirf zameen bachti hai. || Before endsems you hunt for a seat at seven. By eight only the floor is left.',
      'Kisi ne Monday ko us chair pe bottle rakhi thi. Bottle abhi bhi wahin padh rahi hai. || Somebody put a bottle on that chair on Monday. The bottle is still there, studying.',
    ],
  });
  F.person(4.1 + 0.65, 16.2 + 1.03, F1, 180, 'g', {
    seat: 0.45,
    say: [
      'Shhh.',
      'Saans leni hai toh dheere lo, please. || If you must breathe, please breathe quietly.',
      'Ek hi line gyarah baar padh li. Abhi bhi converge nahi ho rahi. || I have read the same line eleven times. It still does not converge.',
    ],
  });
}
function planting() {
  // three big trees in the court: our building opened its footprint, so the map's own trees are gone there
  if (D.libTrees) return;
  D.libTrees = 1;
  const out = [...D.tree];
  for (const [u, v, h, k] of [
    [29, 17.2, 9.5, 3],
    [21.3, 8.6, 8.4, 1],
    [38.5, 8.6, 10, 3],
    [23.6, 18.6, 1.6, 15],
    [22.2, 16.4, 1.5, 12],
    [19.2, 10.2, 1.4, 12],
    [24.8, 13, 1.7, 15],
  ]) {
    const [x, z] = at(LO, u, v);
    out.push(round(x * 10), round(z * 10), round(h * 10) | (k << 9));
  }
  D.tree = new Int16Array(out);
}

// ================= Convocation Hall
const T0 = 0.5,
  W = (s) => 13.6 + 0.2414 * (s - 2),
  AC = 6 * RAD,
  BE = '#D6C29B',
  INB = '#C9AB82',
  COAL = '#35322F',
  BLK = '#2f2f34',
  RED = '#C62F2A',
  CURT = '#B5161B',
  H0 = 0.3,
  ST = 1.4,
  FY = 0.6,
  TOP = 3.2,
  A0 = 42,
  RUN = 0.95,
  FLAT = 8,
  A1 = A0 + FLAT * RUN + 1.5,
  ROWS = 17,
  A2 = A1 + ROWS * RUN,
  A3 = 70,
  Q = -20;
const arcS = (t) => 60 + 4 * (1 - ((t - T0) / 28.5) ** 2);
// where a straight-sided row at distance a from the centre runs: corner points from the left wall to the right wall
function chord(a, pad = 0.15) {
  const r = a / cos(AC),
    P = [-12, 0, 12].map((d) => [Q + r * cos(d * RAD), T0 + r * sin(d * RAD)]),
    e = [-1, 1].map((g) => {
      const [s, t] = P[g < 0 ? 0 : 2],
        t1 = abs(t - T0),
        k = (13.6 + pad + 0.2414 * (s - 2) - t1) / (cos(18 * RAD) + 0.2414 * sin(18 * RAD));
      return [s - sin(18 * RAD) * k, T0 + g * (t1 + cos(18 * RAD) * k)];
    });
  return [e[0], ...P, e[1]];
}
const strip = (a, b) => [...chord(a), ...chord(b).reverse()],
  rowY = (j) => H0 + ((TOP - H0) * j) / ROWS;
const hallLight = (F) => {
  for (let s = 20; s <= 50; s += 5.4)
    for (let t = -24; t <= 25; t += 6) {
      if (abs(t - T0) > W(s) - 1) continue;
      const a = hypot(s - Q, t - T0),
        f = a < A1 ? H0 : min(TOP, H0 + (((a - A1) / RUN) * (TOP - H0)) / ROWS);
      F.glow(s, t, f + 4.2, 7.5, 0.5);
      F.glow(s, t, 7.35, 7, 0.55);
    }
};
const BAY = 3.7,
  bayMid = (i) => 16 - BAY * (i - 0.5),
  HD = [10.45, 3.05, -8.05, -15.45]; // foyer bays counted from the south-east end; doors into the hall

function hallShell(F) {
  // floor of the hall, rake, cross aisle at the back
  F.deck([[15, T0 - W(15) - 0.1], [15, T0 + W(15) + 0.1], ...chord(A1 + 0.1).reverse()], H0, { t: 1.3, k: 'cloth', c: '#4E463F' });
  for (let j = 1; j <= ROWS; j++)
    F.deck(strip(A1 + (j - 1) * RUN, A1 + j * RUN + 0.03), rowY(j), { t: 0.5, k: 'cloth', c: '#4E463F', edge: '#3b352f', no: 'd' });
  F.deck(strip(A2, A3 + 0.2), TOP - 0.004, { t: 0.5, k: 'cloth', c: '#4E463F', edge: '#3b352f' });
  // outer side walls step out like saw teeth, seven times
  const X = (k) => 2 + (k * 58) / 7,
    O = (k) => W(X(k + 1)) + 0.35;
  for (const g of [-1, 1]) {
    for (let k = 0; k < 7; k++) {
      const t = T0 + g * O(k),
        door = k === 2;
      F.wall(X(k), t, X(k + 1), t, {
        y: -1,
        h: 10.3,
        t: 0.3,
        c: BE,
        k: 'concrete',
        holes: door ? [{ at: 25.6 - X(2), w: 1.7, y0: 1.3, h: 2.4 }] : [],
      });
      if (k < 6) F.wall(X(k + 1), t, X(k + 1), T0 + g * O(k + 1), { y: -1, h: 10.3, t: 0.3, c: BE, k: 'concrete' });
    }
    F.wall(X(7), T0 + g * O(6), arcS(T0 + g * O(6)), T0 + g * (O(6) - 0.1), { y: -1, h: 10.3, t: 0.3, c: BE, k: 'concrete' });
    // side door: a short way through, threshold and hood
    const a = T0 + g * W(25.6),
      b = T0 + g * (O(2) + 0.9);
    F.slab(24.6, min(a, b) - 0.1, 26.6, max(a, b) + 0.1, H0, { t: 1.2, k: 'concrete', c: '#9c9485' });
    for (const s of [24.66, 26.54]) F.wall(s, a, s, T0 + g * O(2), { y: H0, h: 2.7, t: 0.14, c: COAL });
    F.slab(24.6, min(a, b), 26.6, max(a, b) + 0.0, H0 + 2.72, { t: 0.14, walk: false, c: BE, edge: BE });
  }
  F.wall(2, T0 - O(0), 2, T0 + O(0), { y: -1, h: 10.3, t: 0.3, c: BE, k: 'concrete' });
  F.mass(rect(-6, -12, 1.85, 14), -1, 5, { style: 'plain', c: BE, parapet: 0.3, roof: '#a59c8b' });
  F.box(-6.06, 0, 0.1, 0.08, 2.2, 2, '#6b5a48', { k: 'metal', no: 'e' });
  F.box(-6.05, 6, 2.6, 0.08, 0.9, 4, '#4a4a46', { no: 'e' });
  // curved wall behind the foyer: down to the ground beside it, on posts above it
  const P = [-28.1, -24.5, -21, -17, -13, -9, -5, -1, 3, 7, 11.5, 16, 22.5, 29.1];
  for (let i = 0; i < P.length - 1; i++) {
    const a = P[i],
      b = P[i + 1],
      on = a >= -21 && b <= 16;
    F.wall(arcS(a), a, arcS(b), b, { y: on ? 3.35 : -1, h: on ? 5.95 : 10.3, t: 0.3, c: BE, k: 'concrete' });
  }
  // roof: pale lip all round, shallow curved bands falling between seven ribs
  const out = (g, t) => T0 + t * (W(g) + 2.9),
    RG = (q, t) => {
      const s = 1 + q * (60.9 + 4 * (1 - t * t) - 1);
      return [s, 9.6 + 1.9 * sin(PI * q) ** 0.8 * (1 - 0.85 * t * t), out(s, t)];
    },
    N = 8,
    K = 8,
    lip = [];
  for (let i = 0; i <= N; i++) lip.push(RG(0, (i / N) * 2 - 1));
  for (let j = 1; j < K; j++) lip.push(RG(j / K, 1));
  for (let i = N; i >= 0; i--) lip.push(RG(1, (i / N) * 2 - 1));
  for (let j = K - 1; j > 0; j--) lip.push(RG(j / K, -1));
  F.deck(
    lip.map((p) => [p[0], p[2]]),
    9.62,
    { t: 0.5, no: 'u', walk: false, edge: '#DDCFAE', under: '#A8987A' },
  );
  for (let j = 0; j < K; j++)
    for (let i = 0; i < N; i++) {
      const a = (i / N) * 2 - 1,
        b = ((i + 1) / N) * 2 - 1,
        d = j < K - 1 ? 0.32 : 0;
      const A = RG(j / K, a),
        B = RG(j / K, b),
        C = RG((j + 1) / K, b),
        E = RG((j + 1) / K, a);
      C[1] = max(9.63, C[1] - d);
      E[1] = max(9.63, E[1] - d);
      face(F, [A, B, C, E], [0, 1, 0], (i + j) % 2 ? '#C3B494' : '#BCAD8D', 3);
      if (j) {
        A[1] += 0.05;
        B[1] += 0.05;
        beam(F, A, B, 0.42, '#DDCFAE', 3);
      }
    }
  // stage house
  F.deck(
    [
      [2.1, T0 - W(2.1) - 0.1],
      [2.1, T0 + W(2.1) + 0.1],
      [17.1, T0 + W(17.1) + 0.1],
      [17.1, T0 - W(17.1) - 0.1],
    ],
    ST,
    { t: 0.3, k: 'wood', c: '#7E3F24', edge: '#141416' },
  );
  F.wall(17, T0 - W(17), 17, T0 + W(17), { y: H0, h: ST - H0 - 0.02, t: 0.14, c: '#1b1b1d' });
  for (const g of [-1, 1]) {
    F.wall(2.1, T0 + g * (W(2) - 0.05), 17.2, T0 + g * (W(17.2) - 0.05), { y: ST, h: 6.7, t: 0.16, c: BLK });
    F.wall(17, T0 + g * 10, 17, T0 + g * (W(17) + 0.1), { y: H0, h: 8.2, t: 0.3, c: BLK });
    F.wall(17, T0 + g * (W(17) - 0.05), 52, T0 + g * (W(52) - 0.05), {
      y: H0,
      h: 8.3,
      t: 0.16,
      c: INB,
      holes: [{ at: 8.6 * 1.0288, w: 1.7, h: 2.4 }],
    });
    F.stair(19.15, T0 + g * 8.6, 'W', 2.2, 2.05, H0, ST, { rise: 0.157, k: 'wood', c: '#5b3322', rail: 'both', rc: '#b9bcbc' });
  }
  F.wall(2.35, T0 - W(2), 2.35, T0 + W(2), { y: ST, h: 6.7, t: 0.14, c: BLK });
  F.box(2.47, T0, ST, 0.06, 6.4, 15, INB, { no: 'dw' });
  F.box(2.54, T0 - 0.8, ST + 1.5, 0.07, 2.8, 5.5, '#F4F4F0', { no: 'w' });
  F.wall(17, T0 - 10, 17, T0 + 10, { y: 6.3, h: 2.2, t: 0.3, c: '#3a3a3d' });
  F.box(10, T0, 8.05, 15, 0.1, 36, '#151517', { no: 'uew', cb: '#151517' });
  ghost(F, 34, T0, 8.75, 38, 0.3, 46, { block: true });
  // folded charcoal ceiling: big triangles, up and down in turn
  const ns = 8,
    nt = 8,
    V = (i, j) => {
      const s = 17 + (i * 35.4) / ns,
        q = (j / nt) * 2 - 1;
      return [s, 7.55 + ((i + j) % 2 ? 0.55 : -0.45) + i * 0.03, T0 + q * (W(s) + 0.05)];
    };
  for (let i = 0; i < ns; i++)
    for (let j = 0; j < nt; j++) {
      const a = V(i, j),
        b = V(i + 1, j),
        c = V(i + 1, j + 1),
        d = V(i, j + 1),
        k = (i + j) % 2;
      const t = (p, q, r, c_) => face(F, [p, q, r, r], [0, -1, 0], c_);
      k ? (t(a, b, d, '#5d595a'), t(b, c, d, '#454245')) : (t(a, b, c, '#4c494b'), t(a, c, d, '#625e5f'));
    }
  // back wall with its four doors, and the ways down to the foyer behind it
  const B = chord(A3, 0.05);
  for (let i = 0; i < 4; i++) {
    const [a, b] = [B[i], B[i + 1]],
      L = hypot(b[0] - a[0], b[1] - a[1]);
    F.wall(...a, ...b, {
      y: TOP,
      h: 5.6,
      t: 0.2,
      c: INB,
      holes: HD.filter((t) => t > a[1] && t < b[1]).map((t) => ({ at: ((t - a[1]) / (b[1] - a[1])) * L, w: 2, h: 2.4 })),
    });
  }
  for (const t of HD) {
    let sw = 0;
    for (let i = 0; i < 4; i++)
      if (t > B[i][1] && t < B[i + 1][1]) sw = B[i][0] + ((B[i + 1][0] - B[i][0]) * (t - B[i][1])) / (B[i + 1][1] - B[i][1]);
    F.slab(sw - 0.12, t - 1.4, 52, t + 1.4, TOP - 0.012, { t: 0.4, k: 'cloth', c: '#4E463F' });
    F.stair(56.6, t, 'W', 2.6, 4.6, FY, TOP - 0.012, { k: 'mosaic', c: '#a89b86', rail: 'both', rc: '#b9bcbc' });
    for (const g of [-1, 1]) F.wall(sw - 0.3, t + g * 1.42, 60, t + g * 1.42, { y: 0, h: 6.3, t: 0.16, c: '#D9CDB2' });
    F.slab(sw - 0.1, t - 1.45, 60.1, t + 1.45, 6.3, { t: 0.2, walk: false, under: '#EFEBE0' });
    F.tube(54, t, 6.0, 'S', { r: 7, p: 0.8 });
    F.tube(58.2, t, 5, 'S', { r: 6, p: 0.8 });
  }
}
function foyer(F) {
  F.slab(56.5, -21.1, 69.3, 16.1, FY, { t: 1.7, k: 0, c: '#8f8a72', edge: '#B9A988' });
  skin(F, 57, -20.9, 68.9, 15.9, FY + 0.008, '#8f8a72', 0);
  // inner wall in tall stripes, double doors
  const holes = HD.map((t) => ({ at: t + 21, w: 2, h: 2.4 }));
  F.wall(60, -21, 60, 16, { y: FY, h: 2.95, t: 0.24, c: '#C3CDD0', holes });
  F.box(60.13, -2.5, FY, 0.03, 0.12, 37, '#7A2420', { no: 'dw' });
  for (let i = 1; i <= 10; i++) {
    const m = bayMid(i),
      d = HD.some((t) => abs(t - m) < 0.1);
    F.box(60.14, m + 1.5, FY, 0.04, 2.9, 0.55, '#7A2420', { no: 'dw' });
    F.box(60.14, m - 1.42, FY, 0.04, 2.9, 0.72, '#E0B52E', { no: 'dw' });
    if (!d && i % 3) {
      F.box(60.14, m, FY, 0.05, 2.3, 1.7, '#17181a', { no: 'dw' });
      F.detail(() => {
        for (const g of [-0.12, 0.12]) F.box(60.2, m + g, FY + 0.7, 0.04, 0.9, 0.04, '#c9cccc', { k: 5 });
      });
    }
    if (d) for (const g of [-1, 1]) F.box(60.75, m + g * 1.03, FY, 1.2, 2.35, 0.06, '#17181a', { k: 5, no: 'd' });
  }
  // lower ceiling up to the posts, its edge stepping like a saw, maroon line
  for (let i = 1; i <= 10; i++) {
    const m = bayMid(i),
      s = arcS(m) + 0.35;
    F.slab(59.8, m - BAY / 2, s, m + BAY / 2, 3.72, { t: 0.2, walk: false, c: '#EDEAE0', under: '#F3F0E6', edge: '#F3F0E6' });
    F.box(s + 0.03, m, 3.5, 0.05, 0.1, BAY, '#7A1F1C', { no: 'w' });
    F.tube(62, m, 3.5, 'S', { r: 6, p: 0.7 });
    const t = 16 - BAY * i;
    if (i < 10) F.col(arcS(t) + 0.05, t, FY, 2.95, { w: 0.45, c: '#F6F4EC' });
  }
  // ten folded plates. The ridge of each runs from the hall to the front
  for (let i = 1; i <= 10; i++) {
    const m = bayMid(i);
    for (const g of [-1, 1]) {
      const t = m + (g * BAY) / 2,
        s0 = min(arcS(t), arcS(m)) - 0.1,
        E = 70.35,
        V = 3.72,
        R = 5.6;
      face(
        F,
        [
          [s0, V + 0.18, t],
          [E, V + 0.18, t],
          [E, R + 0.18, m],
          [s0, R + 0.18, m],
        ],
        [0, 1, 0],
        '#B7A888',
        3,
      );
      face(
        F,
        [
          [s0, V, t],
          [69, V, t],
          [69, R, m],
          [s0, R, m],
        ],
        [0, -1, 0],
        '#F2EFE6',
      );
      face(
        F,
        [
          [69, V, t],
          [E, V, t],
          [E, R, m],
          [69, R, m],
        ],
        [0, -1, 0],
        '#8F7C5B',
        3,
      );
      face(
        F,
        [
          [E, V - 0.02, t],
          [E, V + 0.24, t],
          [E, R + 0.24, m],
          [E, R - 0.02, m],
        ],
        [1, 0, 0],
        '#DCCFAE',
      );
      for (const [q, h] of [
        [0.25, 0.75],
        [0.75, 0.25],
      ])
        ghost(F, (s0 + E) / 2, m + ((g * BAY) / 2) * (1 - q), V + (R - V) * q, E - s0, 0.16, BAY / 4 + 0.05, { block: true });
    }
    face(
      F,
      [
        [69.05, V0, m - BAY / 2],
        [69.05, V0, m + BAY / 2],
        [69.05, 5.58, m],
        [69.05, 5.58, m],
      ],
      [1, 0, 0],
      BE,
      3,
    );
    face(
      F,
      [
        [68.9, V0, m - BAY / 2],
        [68.9, V0, m + BAY / 2],
        [68.9, 5.58, m],
        [68.9, 5.58, m],
      ],
      [-1, 0, 0],
      '#F2EFE6',
    );
    F.fan(65.6, m, 5.5);
    F.detail(() => {
      for (const g of [-1, 1])
        for (const s of [64.8, 66.2, 67.6])
          for (const q of [0.28, 0.66])
            face(
              F,
              [
                [s - 0.5, 3.71 + 1.88 * (q - 0.13), m + ((g * BAY) / 2) * (1.13 - q)],
                [s + 0.5, 3.71 + 1.88 * (q - 0.13), m + ((g * BAY) / 2) * (1.13 - q)],
                [s + 0.5, 3.71 + 1.88 * (q + 0.13), m + ((g * BAY) / 2) * (0.87 - q)],
                [s - 0.5, 3.71 + 1.88 * (q + 0.13), m + ((g * BAY) / 2) * (0.87 - q)],
              ],
              [0, -1, 0],
              '#dedbd0',
              19,
            );
    });
  }
  // front: door in bays 2, 6, 10; tall green glass in 4 and 8; a clerestory over the others
  for (let i = 1; i <= 10; i++) {
    const m = bayMid(i),
      a = m - BAY / 2,
      b = m + BAY / 2,
      door = i % 4 === 2,
      gl = i === 4 || i === 8,
      cl = { at: BAY / 2, w: 3.1, y0: 2.36, h: 0.7 };
    F.wall(69, a, 69, b, {
      y: FY,
      h: V0 - FY,
      t: 0.24,
      c1: '#8B8F8E',
      c2: BE,
      holes: gl ? [{ at: BAY / 2, w: 3.1, y0: 0.35, h: 2.71 }] : door ? [cl, { at: BAY / 2, w: 2.6, y0: 0, h: 2.28 }] : [cl],
    });
    F.box(69.14, a, -1, 0.36, V0 + 1.05, 0.36, BE, { k: 'concrete', no: 'd' });
    F.box(68.8, a, FY, 0.2, V0 - FY, 0.3, '#F2EFE6', { no: 'd' });
    if (gl) {
      F.box(69.02, m, FY + 0.35, 0.06, 2.71, 3.1, '#8FBFA8', { k: 5, solid: true });
      F.bench(68.35, m, FY, 2.8, 'W', { c: '#7A2420', k: 'cloth' });
    } else {
      F.pane(69, m - 1.55, 69, m + 1.55, FY + 2.36, 0.7, { thru: true });
      F.detail(() => {
        for (const q of [-1.55, -0.52, 0.52, 1.55]) F.box(69, m + q, FY + 2.36, 0.09, 0.7, 0.07, '#3a3a38', { no: 'ud' });
      });
    }
    if (door) {
      F.stair(70.3, m, 'W', 3.2, 1.05, 0.16, FY, { rise: 0.15, k: 'concrete', c: '#BDB09A', foot: 1 });
      for (const g of [-1, 1]) {
        F.box(69.75, m + g * 1.72, -1, 1.1, 1.75, 0.24, '#CFC2A2', { k: 'concrete', solid: true, no: 'd' });
        F.box(69.62, m + g * 1.33, FY, 1.2, 2.24, 0.05, '#141517', { k: 5, no: 'd' });
        F.detail(() => {
          F.box(69.62, m + g * 1.3, FY + 0.35, 0.95, 1.7, 0.02, '#8FBFA8', { k: 5 });
          F.box(69.62, m + g * 1.28, FY + 1.1, 0.95, 0.05, 0.03, '#141517');
          F.box(69.5, m + g * 1.28, FY + 0.35, 0.05, 1.7, 0.03, '#141517');
        });
      }
      F.slab(70.35, m - 1.25, 81, m + 1.25, 0.13, { t: 0.5, k: 'paver', c: '#B98A6A', edge: '#a59a86', walk: false });
    } else
      for (const q of [-1.1, 0.2, 1.2]) F.plant(69.75, m + q, 0.05, { h: 0.75, r: 0.45, pot: false, c: q > 1 ? '#7c9a3a' : '#4d7a33' });
  }
  F.box(69.14, 16, -1, 0.36, V0 + 1.05, 0.36, BE, { k: 'concrete', no: 'd' });
  // ends. North-west: glass door. South-east: hose box, low rubble wall in front of the hall
  F.wall(arcS(16) - 0.1, 16, 69, 16, { y: -1, h: 4.75, t: 0.24, c: BE, c2: '#F2EFE6' });
  F.wall(60, 16, arcS(16), 16, { y: FY, h: 3, t: 0.24, c: '#F2EFE6' });
  F.wall(60, -21, arcS(-21), -21, { y: FY, h: 3, t: 0.24, c: '#F2EFE6' });
  F.wall(arcS(-21) - 0.1, -21, 69, -21, { y: -1, h: 4.75, t: 0.24, c: BE, c1: '#F2EFE6', holes: [{ at: 4.2, w: 2.2, y0: 1.6, h: 2.4 }] });
  F.stair(65.7, -22.2, 'S', 2.6, 1.05, 0.16, FY, { rise: 0.15, k: 'concrete', c: '#BDB09A', foot: 1 });
  F.box(67.6, 16.22, 1.5, 0.8, 0.9, 0.24, '#B5352A', { no: 'n' });
  F.box(63.4, 22.75, -1, 6.6, 3.5, 13.1, '#A8926C', { k: 'rock', solid: true, block: true, no: 'd', ct: '#CDBB95', kt: 3 });
  F.box(63.4, 22.75, 2.5, 6.9, 0.14, 13.4, '#D3C4A2', { k: 'concrete' });
  F.box(66.72, 19, 0.5, 0.06, 1.2, 1.1, '#2f3230', { k: 'sheet', no: 'w' });
  F.wall(arcS(29) - 0.2, 29.0, 66.7, 29.2, { y: -1, h: 3.5, c: '#A8926C', k: 'rock' });
  F.detail(() =>
    lathe(
      F,
      64,
      -17,
      6.1,
      [
        [0.05, -0.5],
        [0.06, 0],
        [0.55, 0.12],
        [0.75, 0.3],
      ],
      '#eeeeea',
      0,
      12,
    ),
  );
  F.hedge(71, 13.2, 71, 16, 0.05, { h: 0.6 });
  F.unsure('Convocation Hall: two green rooms lie behind the stage, no picture, so shut', 6, 2, 3);
}
const V0 = 3.72;
function hallDetail(F) {
  hallLight(F);
  // side walls: charcoal to breast height with a red line that climbs with the rake, beige pleats above
  for (const g of [-1, 1]) {
    const dir = atan2(1, g * 0.2414) / RAD;
    for (let i = 0; i < 9; i++) {
      const s = 19 + i * 3.7,
        m = s + 1.75,
        t = T0 + g * (W(m) - 0.17),
        a = hypot(m - Q, W(m)),
        f = max(H0, min(TOP, H0 + ((((a / cos(AC)) * 0.985 - A1) / RUN) * (TOP - H0)) / ROWS)),
        door = abs(m - 25.6) < 2.2,
        rot = atan2(1, g * 0.2414) / RAD;
      if (!door) {
        F.box(m, t, H0, 0.1, f - H0 + 1.35, 3.74, COAL, { rot, no: 'd' });
        F.box(m, t, f + 1.35, 0.14, 0.09, 3.74, '#B0302A', { rot });
      }
      F.box(m, t - g * 0.06, door ? 3.3 : f + 1.6, 0.16, 7.0 - (door ? 3.3 : f + 1.6), 3.3, i % 2 ? '#C9AB82' : '#BE9F76', {
        rot: rot + (i % 2 ? 5 : -5),
      });
      if (i % 3 === 1)
        F.detail(() => {
          F.box(m, t - g * 0.34, 5.2, 0.4, 0.6, 0.5, '#1a1a1c', { rot });
          F.box(m, t - g * 0.2, f + 1.9, 0.1, 0.7, 0.9, '#e9e7df', { rot });
        });
    }
  }
  // charcoal foot and red line on the back wall, control box hanging at the back right
  const B = chord(A3, 0.05);
  for (let i = 0; i < 4; i++) {
    const [a, b] = [B[i], B[i + 1]],
      L = hypot(b[0] - a[0], b[1] - a[1]),
      D_ = HD.filter((t) => t > a[1] && t < b[1])
        .map((t) => ((t - a[1]) / (b[1] - a[1])) * L)
        .sort((p, q) => p - q);
    let s = 0;
    for (const e of [...D_, null]) {
      const q = e === null ? L : e - 1.05,
        m = (s + q) / 2,
        rot = atan2(b[0] - a[0], b[1] - a[1]) / RAD,
        u = a[0] + ((b[0] - a[0]) * m) / L,
        v = a[1] + ((b[1] - a[1]) * m) / L;
      if (q - s > 0.2) {
        F.box(u - 0.13, v, TOP, 0.1, 1.3, q - s, COAL, { rot, no: 'd' });
        F.box(u - 0.14, v, TOP + 1.3, 0.13, 0.09, q - s, '#B0302A', { rot });
      }
      s = e + 1.05;
    }
  }
  F.on(Q + 68.6 * cos(13 * RAD), T0 + 68.6 * sin(13 * RAD), 0, atan2(-cos(12 * RAD), -sin(12 * RAD)) / RAD);
  F.box(0, -0.2, 6.0, 9, 1.5, 2, '#C9AB82', {});
  F.box(0, 0.82, 6.45, 7.6, 0.75, 0.06, '#101214', { k: 5, no: 'n' });
  for (const x of [-3, 0, 3]) F.box(x, 0.86, 6.45, 0.08, 0.75, 0.05, '#C9AB82', { no: 'n' });
  F.off();
  // red curtains: tied at the waist, scalloped valance under the lip
  const drape = (s, t, w, y0, y1) =>
    F.detail(() => {
      const n = 9,
        lv = [0, 0.14, 0.3, 0.34, 0.4, 0.62, 1],
        wd = [0.52, 0.46, 0.28, 0.22, 0.3, 0.7, 1];
      for (let j = 0; j < lv.length - 1; j++)
        for (let i = 0; i < n; i++) {
          const X = (k, q) => t + (k / n - 0.5) * w * wd[lv.indexOf(q)],
            U = (k) => s + (k % 2 ? 0.16 : 0),
            yy = (q) => y0 + (y1 - y0) * q,
            a = lv[j],
            b = lv[j + 1],
            P = [
              [U(i), yy(a), X(i, a)],
              [U(i + 1), yy(a), X(i + 1, a)],
              [U(i + 1), yy(b), X(i + 1, b)],
              [U(i), yy(b), X(i, b)],
            ];
          face(F, P, [1, 0, 0], CURT, 10);
          face(
            F,
            P.map((p) => [p[0] - 0.02, p[1], p[2]]),
            [-1, 0, 0],
            '#7d1013',
            10,
          );
        }
      F.box(s + 0.08, t, y0 + (y1 - y0) * 0.345, 0.3, 0.12, w * 0.32, '#8a1115', { k: 'cloth' });
    });
  for (const g of [-1, 1]) {
    drape(16.4, T0 + g * 8.5, 3.6, ST, 6.7);
    drape(13.0, T0 + g * 9.3, 3.0, ST, 8.0);
    drape(9.6, T0 + g * 9.7, 2.8, ST, 8.0);
    drape(6.2, T0 + g * 10, 2.8, ST, 8.0);
  }
  F.detail(() => {
    for (let i = 0; i < 15; i++) {
      const c = T0 - 10 + ((i + 0.5) * 20) / 15;
      for (let k = 0; k < 6; k++) {
        const a = (k / 6) * 2 - 1,
          b = ((k + 1) / 6) * 2 - 1,
          d = (x) => 6.35 - 0.18 - 0.62 * (1 - x * x),
          w = 20 / 30;
        face(
          F,
          [
            [17.24, d(a), c + a * w],
            [17.24, d(b), c + b * w],
            [17.24 + (k % 2 ? 0.05 : 0), 6.62, c + b * w],
            [17.24 + (k % 2 ? 0 : 0.05), 6.62, c + a * w],
          ],
          [1, 0, 0],
          i % 2 ? CURT : '#A81418',
          10,
        );
      }
    }
    F.box(17.28, T0, 6.6, 0.4, 0.3, 20.6, '#4a4a4e', { k: 5 });
  });
  // lectern, monitors, mic, a keyboard for the rehearsal
  F.box(13.6, T0 - 5.2, ST, 0.55, 1.12, 0.62, '#9a5a2c', { k: 'wood', solid: true, no: 'd' });
  F.detail(() => {
    face(
      F,
      [
        [13.3, ST + 1.24, T0 - 5.55],
        [13.3, ST + 1.24, T0 - 4.85],
        [13.95, ST + 1.12, T0 - 4.85],
        [13.95, ST + 1.12, T0 - 5.55],
      ],
      [0, 1, 0],
      '#6f3d1c',
      4,
    );
    beam(F, [13.5, ST + 1.2, T0 - 5.2], [13.35, ST + 1.55, T0 - 5.2], 0.03, '#222');
    for (const t of [-7, 7]) F.box(16.4, T0 + t, ST, 0.5, 0.38, 0.7, '#18181a', { rot: t > 0 ? 20 : -20 });
    for (const t of [-2.2, 1.8]) {
      beam(F, [14.6, ST, T0 + t], [14.6, ST + 1.5, T0 + t], 0.03, '#222');
      F.box(14.6, T0 + t, ST, 0.35, 0.03, 0.35, '#222');
      F.box(14.66, T0 + t, ST + 1.48, 0.12, 0.07, 0.06, '#333');
    }
  });
  F.unsure(
    'Graduation: white kurta and stole are reported in the press since 2019. The colour of the stole, the table and the flowers are guesses',
    9,
    T0 + 6,
    ST + 1.7,
  );
  // graduation day: a long table with a cloth, chairs behind it, flowers along the edge of the stage
  F.box(6.75, T0, ST, 0.7, 0.76, 8.6, '#7a1f24', { k: 'cloth', solid: true, no: 'd' });
  F.box(6.75, T0, ST + 0.76, 0.78, 0.025, 8.7, '#efe9da', { k: 'cloth' });
  for (const t of [-3, -1.5, 0, 1.5, 3]) {
    F.box(5.35, T0 + t, ST + 0.38, 0.46, 0.07, 0.48, '#3a2416', { k: 'wood' });
    F.box(5.1, T0 + t, ST + 0.45, 0.06, 0.62, 0.48, RED, { k: 'cloth', no: 'd' });
    F.detail(() => {
      for (const [a, b] of [
        [-0.2, -0.2],
        [-0.2, 0.2],
        [0.2, -0.2],
        [0.2, 0.2],
      ])
        F.box(5.35 + a, T0 + t + b, ST, 0.04, 0.38, 0.04, '#3a2416', { no: 'ud' });
    });
  }
  F.detail(() => {
    // marigolds and roses in strings, low enough to see over
    for (let i = 0; i < 96; i++)
      F.box(
        16.72 + (i % 2) * 0.1,
        T0 - 9.5 + i * 0.2,
        ST,
        0.13,
        0.1 + (i % 3) * 0.02,
        0.13,
        ['#e8962a', '#f2b430', '#e07a1f', '#b3262a'][(i >> 2) % 4],
        {
          no: 'd',
          rot: i * 37,
        },
      );
  });
  F.sign('IIT\nBOMBAY', 13.89, T0 - 5.2, ST + 0.5, 0.42, 0.38, 'E', { bg: '#9a5a2c', fg: '#fbfaf3', board: false });
  for (const g of [-1, 1]) F.sign('IIT BOMBAY', 17.17, T0 + g * 13.2, 3.1, 2.4, 0.5, 'E', { bg: BLK, fg: '#eeeeea', board: false });
  // hall lights, ducts, wall fans
  F.detail(() => {
    for (let s = 20; s <= 48; s += 5.4)
      for (let t = -22; t <= 23; t += 5.5)
        if (abs(t - T0) < W(s) - 1.5) {
          lathe(
            F,
            s,
            t,
            6.55,
            [
              [0.2, 0],
              [0.17, 0.18],
              [0.05, 0.3],
            ],
            '#d9d0bd',
            5,
            8,
          );
          F.box(s, t, 6.85, 0.025, 0.8, 0.025, '#1c1c1e', { k: 5, no: 'ud' });
          F.box(s, t, 6.53, 0.26, 0.03, 0.26, '#ffe9bf', { k: 'lamp', no: 'u' });
        }
  });
  for (const t of [-9, 10]) F.box(36, T0 + t, 7.05, 29, 0.36, 0.36, '#a8977a', { k: 5, no: 'u' });
  for (const s of [5, 9, 13]) for (const t of [-8, 0, 8]) F.glow(s, T0 + t, ST + 4, 8, 1);
  for (const t of [-5, 0, 5]) F.glow(12, T0 + t, ST + 3, 7, 0.9);
  for (const t of [-6, 0, 6]) F.box(15.6, T0 + t, 7.3, 0.3, 0.3, 1.6, '#222', { k: 5, cb: '#ffe2b0' });
}
// 1,518 red seats: 25 rows in four blocks, each block turned so that it looks at the stage
function chairs(F, side) {
  F.detail(() => {
    for (let r = 0; r < FLAT + ROWS; r++) {
      const flat = r < FLAT,
        a = flat ? A0 + r * RUN : A1 + (r - FLAT) * RUN,
        y = flat ? H0 : rowY(r - FLAT + 1),
        am = a + 0.52;
      for (const b of side < 0 ? [-18, -6] : [6, 18]) {
        const f = b * RAD,
          ax = [cos(f), sin(f)],
          pe = [-sin(f), cos(f)],
          h = am * tan(AC),
          lo = -h + 0.62;
        let e0, e1;
        if (abs(b) < 10) {
          e0 = -h + 0.62;
          e1 = h - 0.62;
        } else {
          const g = side,
            cxs = Q + am * ax[0],
            cxt = am * ax[1] * g,
            k = (W(cxs) - cxt) / (cos(18 * RAD) + 0.2414 * sin(18 * RAD));
          e0 = -h + 0.62;
          e1 = k - 1.35;
          if (g < 0) [e0, e1] = [-e1, -e0];
        }
        const L = e1 - e0,
          n = Math.floor(L / 0.57),
          w = L / n,
          rot = atan2(-ax[0], -ax[1]) / RAD,
          m = (e0 + e1) / 2;
        for (let i = 0; i < n; i++) {
          const o = m + (i - (n - 1) / 2) * w,
            s = Q + am * ax[0] + pe[0] * o,
            t = T0 + am * ax[1] + pe[1] * o;
          F.box(s - ax[0] * 0.03, t - ax[1] * 0.03, y + 0.36, w * 0.86, 0.09, 0.42, RED, { k: 'cloth', rot, no: 'dnew' });
          F.box(s + ax[0] * 0.21, t + ax[1] * 0.21, y + 0.34, w * 0.84, 0.6, 0.07, RED, { k: 'cloth', rot, cn: '#1C1C1E', no: 'd' });
          F.box(s + ax[0] * 0.249, t + ax[1] * 0.249, y + 0.8, 0.1, 0.035, 0.01, '#E8C832', { rot, no: 'udsew' });
        }
        const s = Q + am * ax[0] + pe[0] * m,
          t = T0 + am * ax[1] + pe[1] * m;
        F.box(s + ax[0] * 0.05, t + ax[1] * 0.05, y, L * 0.98, 0.34, 0.06, '#1b1b1d', { rot, no: 'ud' });
        ghost(F, s + ax[0] * 0.06, t + ax[1] * 0.06, y, L, 0.9, 0.46, { rot, solid: true });
        for (const o of [e0 + 0.03, e1 - 0.03]) {
          const s = Q + am * ax[0] + pe[0] * o,
            t = T0 + am * ax[1] + pe[1] * o;
          F.box(s, t, y, 0.06, 0.62, 0.48, '#26262a', { rot, no: 'd', ct: '#8a5a34' });
        }
      }
    }
  });
}
// for js/scenes.js: places in the hall. s runs from the back of the stage to the audience, t across
export const hall = {
  mid: T0,
  stage: ST,
  y: (h) => CY + h,
  at: (s, t) => at(CO, s, t),
  // row r, block b (-6 or 6 degrees off the middle), c seats from the middle of the block: s, t and the height of its floor
  seat(r, b, c) {
    const flat = r < FLAT,
      am = (flat ? A0 + r * RUN : A1 + (r - FLAT) * RUN) + 0.52,
      f = b * RAD,
      n = Math.floor((2 * (am * tan(AC) - 0.62)) / 0.57),
      w = (2 * (am * tan(AC) - 0.62)) / n,
      o = (Math.round(c + (n - 1) / 2) - (n - 1) / 2) * w;
    return [Q + am * cos(f) - sin(f) * o, T0 + am * sin(f) + cos(f) * o, flat ? H0 : rowY(r - FLAT + 1)];
  },
};
function hallPeople(F) {
  F.person(65.4, -5, FY, 60, 'b', {
    say: [
      'Convocation ke din: safed kurta, uttariya, mummy-papa, aath sau photo. Paani saath laana. || Convocation day: white kurta, stole, parents, eight hundred photographs. Bring water.',
      'Teen bade darwaze saamne hain. Seats laal hain, poori chaudah sau. Ek guest lecture mein gini thi. || The three big doors are at the front. The seats are red, all fourteen hundred. I counted during a guest lecture.',
    ],
  });
  F.person(64.5, 12.8, FY, 80, 'g', {
    say: [
      'Orientation bhi yahin hota hai. Pehla batchmate yahin milega, aur pehli neend bhi. || Institute orientation happens here too. You will meet your first batchmate and your first nap.',
    ],
  });
}
const nil = () => {};
export default {
  pads: [
    { b: 15, y: LY },
    { b: 17, y: CY },
    { ring: ringOf(CO, rect(62, -23, 79, 18)), y: CY },
  ],
  looks: { 15: { h: 14 }, 17: { h: 9.6 } },
  clear: [
    ringOf(LO, rect(16, 4, 43, 21)),
    ringOf(LO, rect(48, 25, 62, 47)),
    ringOf(CO, rect(58, -26, 83, 20)),
    ringOf(CO, [
      [-9, -15],
      [2, -19],
      [60, -33],
      [66, -33],
      [66, 34],
      [60, 34],
      [2, 20],
      [-9, 17],
    ]),
    ringOf(LO, rect(-3, -1, 2, 41)),
    [155, 66, 175, 73, 171, 79, 152, 72],
  ],
  cuts: [[156, 60, 174, 67, 171, 74, 153, 67]], // the mesh fence opens in front of the name slab

  parts: [
    // inside first, shell last: see share()
    {
      id: 'lib-g',
      name: 'Central Library',
      b: 15,
      ...LO,
      y: LY,
      size: 45,
      build(F) {
        share(F, 'lib', 0.55);
        planting();
        libraryGround(F);
        libraryPeople(F);
      },
    },
    {
      id: 'lib-1',
      name: 'Central Library',
      b: 15,
      ...LO,
      y: LY,
      size: 45,
      build(F) {
        libraryUpper(share(F, 'lib', 0.55));
      },
    },
    {
      id: 'lib',
      name: 'Central Library',
      b: 15,
      ...LO,
      y: LY,
      size: 45,
      build(F) {
        libraryShell(share(F, 'lib', 0.55));
        F.entrance(53.1, 31.2, 'E', 2.6);
        F.arrive('Central Library', 61.5, 36, 0, 'W');
      },
    },
    {
      id: 'convo-in',
      name: 'Convocation Hall',
      b: 17,
      ...CO,
      y: CY,
      size: 50,
      build(F) {
        hallDetail(share(F, 'convo', 0.5));
        hallPeople(F);
      },
    },
    {
      id: 'convo-l',
      name: 'Convocation Hall',
      b: 17,
      ...CO,
      y: CY,
      size: 50,
      build(F) {
        chairs(share(F, 'convo', 0.5), -1);
      },
    },
    {
      id: 'convo-r',
      name: 'Convocation Hall',
      b: 17,
      ...CO,
      y: CY,
      size: 50,
      build(F) {
        chairs(share(F, 'convo', 0.5), 1);
      },
    },
    {
      id: 'convo',
      name: 'Convocation Hall',
      b: 17,
      ...CO,
      y: CY,
      size: 50,
      build(F) {
        share(F, 'convo', 0.5);
        foyer(F);
        hallShell(F);
        F.entrance(69.2, bayMid(6), 'E', 3);
        F.arrive('Convocation Hall', 84, -3.5, 0, 'W');
      },
    },
    // the long name slab at the mouth of the drive
    {
      id: 'convo-sign',
      name: 'Convocation Hall',
      b: -1,
      x: 164,
      z: 71.6,
      yaw: 161,
      y: 52.05,
      size: 12,
      build(F) {
        F.box(0, 0, -1.6, 7.4, 3.6, 0.42, '#DDD5C6', { k: 'concrete', solid: true, block: true, no: 'd' });
        F.box(0, 0.2, 0.16, 7.0, 1.62, 0.1, '#8FA3A0', { k: 'stone', no: 'n' });
        F.sign('दीक्षांत सभागृह\nCONVOCATION HALL', 0, 0.3, 0.3, 5.2, 1.3, 'S', { bg: '#8FA3A0', fg: '#C9A24A', board: false });
        F.hedge(-3.6, 0.8, 3.6, 0.8, -0.95, { h: 0.85, w: 0.6 });
      },
    },
  ],
};
