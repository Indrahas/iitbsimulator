// The gymkhana corner: swimming pool with its wall and gate, badminton hall, open-air theatre, old SAC, and the sports grounds.
// Drawn from the satellite picture, Street View and photo spheres (2013 to 2018) and the IITB Sports films.
import { D, ground } from '../core.js';
import { addBlock } from '../inside.js';
import { pools, walls } from '../lake.js';
const { sin, cos, atan2, hypot, PI, max, min, round, floor, sqrt } = Math,
  DEG = 180 / PI;
const YP = 45.3,
  YS = 44.7,
  YT = 3.3; // pool deck and hall floor, old SAC yard (above the sea), roof terrace above the yard
const RUST = '#8f3b2c',
  WHITE = '#e9e6dc';
// ---------------------------------------------------------------- frames in map coordinates
const frame = (x, z, yaw) => {
  const s = sin(yaw / DEG),
    c = cos(yaw / DEG);
  return {
    x,
    z,
    yaw,
    s,
    c,
    to: (u, v) => [x + u * c + v * s, z - u * s + v * c],
    ring: (r) => r.flatMap(([u, v]) => [x + u * c + v * s, z - u * s + v * c]),
  };
};
const FP = frame(-0.9, -259.45, -4.96),
  FH = frame(...FP.to(-47.6, 0), -4.96),
  FS = frame(96, -195, -16.4);
const area = (r) =>
    r.reduce((s, p, i) => {
      const q = r[(i + 1) % r.length];
      return s + p[0] * q[1] - q[0] * p[1];
    }, 0),
  out = (r) => (area(r) > 0 ? r : [...r].reverse());
const lerp = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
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
// a closed volume you can walk on top of
function block(F, ring, y0, y1, c, o = {}) {
  const R = out(ring);
  R.forEach((a, i) => bare(F, a, R[(i + 1) % R.length], y0, y1, c, o.kw ?? 3));
  F.deck(R, y1, { t: 0.02, k: o.k || 'concrete', c: o.top || '#a59c8d', no: 'd', edge: c });
  addBlock({ ring: F.ring(R), y0: F.h(y0), y1: F.h(y1), vol: true });
}
const line = (F, u0, v0, u1, v1, y, c = '#efece0', w = 0.06) =>
  F.box((u0 + u1) / 2, (v0 + v1) / 2, y, Math.abs(u1 - u0) + w, 0.006, Math.abs(v1 - v0) + w, c, { no: 'nsewd' });
const frameLines = (F, u0, v0, u1, v1, y, c, w) => {
  line(F, u0, v0, u1, v0, y, c, w);
  line(F, u0, v1, u1, v1, y, c, w);
  line(F, u0, v0, u0, v1, y, c, w);
  line(F, u1, v0, u1, v1, y, c, w);
};
// red two-bar pipe rail on a low kerb, as on the walkway round the theatre
const redRail = (F, P, y) => {
  for (let i = 0; i < P.length - 1; i++) {
    const [a, b] = [P[i], P[i + 1]],
      L = hypot(b[0] - a[0], b[1] - a[1]);
    F.box((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, y, 0.22, 0.22, L, '#a29a8c', {
      k: 'concrete',
      rot: atan2(b[0] - a[0], b[1] - a[1]) * DEG,
      no: 'd',
    });
  }
  F.rail(P, y + 0.2, { h: 0.95, style: 'pipe', c: RUST, pipes: [0.5], post: 2.4 });
};
// plastered panel wall with darker piers; holes and heights as in F.wall
function panelWall(F, a, b, y, h, o = {}) {
  const L = hypot(b[0] - a[0], b[1] - a[1]),
    r = atan2(b[0] - a[0], b[1] - a[1]) * DEG,
    n = max(1, round(L / 2.4)),
    H = o.holes || [];
  F.wall(...a, ...b, { y, h, t: 0.16, k: 'concrete', c: o.c || '#b7aa9a', holes: H });
  for (let i = 0; i <= n; i++) {
    const t = (i / n) * L;
    if (H.some((q) => Math.abs(q.at - t) < q.w / 2 + 0.05)) continue;
    F.box(...lerp(a, b, i / n), y, 0.28, h + 0.06, 0.28, '#5d5048', { k: 'concrete', rot: r, no: 'd' });
  }
  F.detail(() => {
    for (let i = 0; i < n; i++) {
      const t = ((i + 0.5) / n) * L;
      if (H.some((q) => Math.abs(q.at - t) < q.w / 2 + 1.2)) continue;
      for (const e of [0.45, 1, 1.55]) F.box(...lerp(a, b, (i + 0.5) / n), y + h - 2.1 + e, 0.18, 0.03, 1.5, '#8f8273', { rot: r });
    }
  });
}
// tall pole with a cluster of lamps
const mast = (F, u, v, y, h, turn = 0, n = 6) => {
  F.col(u, v, y - 0.5, h + 0.5, { w: 0.24, round: true, c: '#8d9294', k: 'metal' });
  F.box(u, v, y + h - 0.5, 2.4, 0.12, 0.12, '#7b8082', { k: 5, rot: turn });
  F.box(u, v, y + h + 0.3, 2.4, 0.12, 0.12, '#7b8082', { k: 5, rot: turn });
  const a = turn / DEG;
  for (let i = 0; i < n; i++) {
    const p = ((i % 3) - 1) * 0.95,
      q = i < 3 ? 0 : 0.8;
    F.box(u + p * cos(a) + 0.2 * sin(a), v - p * sin(a) + 0.2 * cos(a), y + h - 0.75 + q, 0.5, 0.42, 0.26, '#fff3d8', {
      k: 'lamp',
      rot: turn,
    });
  }
};
// square lattice mast
const lattice = (F, u, v, y, h, w = 0.7) => {
  for (const [p, q] of [
    [1, 1],
    [1, -1],
    [-1, 1],
    [-1, -1],
  ])
    F.box(u + (p * w) / 2, v + (q * w) / 2, y, 0.08, h, 0.08, '#4c4f4c', { k: 5, no: 'd' });
  F.detail(() => {
    for (let e = 0.9; e < h; e += 0.9)
      for (const q of [1, -1]) {
        F.box(u, v + (q * w) / 2, y + e, w, 0.05, 0.05, '#4c4f4c', { k: 5 });
        F.box(u + (q * w) / 2, v, y + e, 0.05, 0.05, w, '#4c4f4c', { k: 5 });
      }
  });
  F.col(u, v, y, h, { w: w * 0.8, c: '#4c4f4c', k: 'bars' });
};

// ================================================================ the swimming pool
const HU = 12.5,
  HV = 25,
  BABY = [17, 28.2, -23.6, -8.7],
  LVL = YP - 0.12,
  DEEP = 2,
  SHAL = 1.1,
  BD = 0.75;
const ENC = [
  [-25, -32],
  [31.2, -32],
  [31.1, -10.3],
  [28.8, -2.5],
  [24.9, 8.3],
  [21.8, 21.3],
  [17.6, 27.5],
  [16, 35.2],
  [9.15, 42.6],
  [9.15, 50],
  [-9.8, 50],
  [-13.3, 32.7],
  [-25, 25.3],
];
const MAIN = [
    [-HU, -HV],
    [HU, -HV],
    [HU, HV],
    [-HU, HV],
  ],
  KIDS = [
    [BABY[0], BABY[2]],
    [BABY[1], BABY[2]],
    [BABY[1], BABY[3]],
    [BABY[0], BABY[3]],
  ];
function own() {
  // take the two flat pictures of pools over: exact outline, water level, depth
  walls.push(FP.ring(ENC));
  // the map calls the old building by the new one's name and puts the bank into the yard
  for (let i = D.places.length; i--; ) {
    const p = D.places[i];
    if ((p.n === 'Old SAC' || p.n === 'New SAC') && hypot(p.x, p.z) < 240) D.places.splice(i, 1);
    else if (p.n === 'State Bank of India' && p.z < 0) [p.x, p.z] = FS.to(32.6, -57.8);
  }
  for (const a of D.land.areas)
    if (a.s === 'basketball' && a.r[0][1] > -90 && a.r[0][1] < -40 && a.r[0][0] > -70 && a.r[0][0] < -10) a.col = '#b3a792'; // pale concrete courts
  for (const w of D.land.water) {
    const r = w.r[0];
    if (!w.pool || r[0] < -20 || r[0] > 30 || r[1] < -290 || r[1] > -230) continue;
    const kid = r[0] > 14;
    w.own = true;
    w.bb = null;
    w.lvl = LVL;
    w.deck = YP;
    w.r = [FP.ring(kid ? KIDS : MAIN)];
    const cu = kid ? (BABY[0] + BABY[1]) / 2 : 0,
      cv = kid ? (BABY[2] + BABY[3]) / 2 : 0,
      [x, z] = FP.to(cu, cv);
    pools.push({
      w,
      lvl: LVL,
      deck: YP,
      x,
      z,
      s: FP.s,
      c: FP.c,
      hu: kid ? (BABY[1] - BABY[0]) / 2 : HU,
      hv: kid ? (BABY[3] - BABY[2]) / 2 : HV,
      d0: kid ? BD : DEEP,
      d1: kid ? BD : SHAL,
      lanes: kid ? 0 : 8,
      ladders: kid
        ? []
        : [
            [-HU, -19],
            [-HU, 19],
            [HU, -19],
            [HU, 19],
          ],
    });
  }
}
function pool(F) {
  const TAN = '#c2a983';
  F.deck(ENC, 0, { k: 'paver', c: TAN, t: 0.5, holes: [MAIN, KIDS], edge: '#9b8a72', under: '#8d8272' });
  // the ground under the deck is solid, all round the two basins: a car that leans on the wall must not end up under the paving
  for (const r of [
    [
      [-25, -32],
      [31.2, -32],
      [31.15, -25.4],
      [-25, -25.4],
    ],
    [
      [-25, -25.4],
      [-12.9, -25.4],
      [-12.9, 25.4],
      [-25, 25.3],
    ],
    [
      [12.9, -25.4],
      [16.6, -25.4],
      [16.6, 25.4],
      [12.9, 25.4],
    ],
    [
      [28.6, -25.4],
      [31.15, -25.4],
      [31.1, -8.3],
      [28.6, -8.3],
    ],
    [
      [16.6, -25.4],
      [28.6, -25.4],
      [28.6, -24],
      [16.6, -24],
    ],
    [
      [16.6, -8.3],
      [30.5, -8.3],
      [28.8, -2.5],
      [24.9, 8.3],
      [21.8, 21.3],
      [19, 25.4],
      [16.6, 25.4],
    ],
    [
      [-25, 25.3],
      [19, 25.4],
      [17.6, 27.5],
      [16, 35.2],
      [9.15, 42.6],
      [9.15, 50],
      [-9.8, 50],
      [-13.3, 32.7],
    ],
  ])
    addBlock({ ring: F.ring(r), y0: F.h(-8), y1: F.h(-0.42), vol: true });
  // pale lattice in the paving, planted earth along the east side
  F.detail(() => {
    for (let v = -29; v <= 22; v += 6.4)
      for (const s of [45, -45]) F.box(-18.8, v, 0.002, 0.16, 0.004, 6.6, '#d9cbb0', { rot: s, no: 'nsewd' });
    for (let u = -8; u <= 26; u += 6.4)
      for (const s of [45, -45]) F.box(u, -28.6, 0.002, 0.16, 0.004, 5.4, '#d9cbb0', { rot: s, no: 'nsewd' });
  });
  F.deck(
    [
      [15.6, -6],
      [28.2, -6],
      [27.6, -2.4],
      [23.9, 8.1],
      [20.9, 21.1],
      [16.8, 27],
      [15.6, 27],
    ],
    0.03,
    { k: 0, c: '#7d6a4e', t: 0.03, no: 'd' },
  );
  // coping round both basins
  const cope = ([a, b, c, d], w) => {
    for (const [u, v, l, m] of [
      [(a + b) / 2, c - w / 2, b - a + 2 * w, w],
      [(a + b) / 2, d + w / 2, b - a + 2 * w, w],
      [a - w / 2, (c + d) / 2, w, d - c],
      [b + w / 2, (c + d) / 2, w, d - c],
    ])
      F.slab(u - l / 2, v - m / 2, u + l / 2, v + m / 2, 0.02, { t: 0.3, k: 'tile', c: '#cfd6d3', edge: '#7fb9c9', no: 'd' });
  };
  cope([-HU, HU, -HV, HV], 0.42);
  cope(BABY, 0.35);
  // starting blocks, lane 1 on the west side
  for (let i = 0; i < 8; i++) {
    const u = (i - 3.5) * 2.5;
    for (const s of [1, -1]) {
      const v = s * (HV + 0.72);
      F.box(u, v, 0.02, 0.42, 0.46, 0.5, '#d9cfb4', { k: 'concrete', solid: true, no: 'd' });
      F.box(u, v - s * 0.06, 0.48, 0.58, 0.09, 0.72, '#7fb0bd', { ct: '#d8c9a5', kt: 'tile' });
      F.detail(() => {
        F.box(u, v - s * 0.36, 0.34, 0.62, 0.04, 0.04, '#b9bfc0', { k: 5 });
        F.sign(String(i + 1), u, v + s * 0.255, 0.08, 0.26, 0.3, s > 0 ? 'S' : 'N', { bg: '#d9cfb4', fg: '#2b2b2b', board: false });
      });
    }
  }
  // ladders
  for (const v of [-19, 19])
    for (const s of [1, -1])
      F.detail(() => {
        for (const q of [-0.24, 0.24]) {
          F.box(s * (HU + 0.5), v + q, 0, 0.045, 0.85, 0.045, '#c9d0d2', { k: 5 });
          F.box(s * (HU - 0.12), v + q, -1.25, 0.045, 2.1, 0.045, '#c9d0d2', { k: 5 });
          F.box(s * (HU + 0.19), v + q, 0.82, 0.66, 0.045, 0.045, '#c9d0d2', { k: 5 });
        }
        for (const e of [-1.1, -0.78, -0.46]) F.box(s * (HU - 0.12), v, e, 0.1, 0.03, 0.46, '#c9d0d2', { k: 5 });
      });
  // one lane rope along the west side, two floating water polo goals
  F.detail(() => {
    for (let i = 0; i < 150; i++)
      F.box(-10, -24.6 + i * 0.33, LVL - YP - 0.05, 0.11, 0.1, 0.2, i % 6 < 3 ? '#e9e6da' : i % 12 < 6 ? '#e0a92e' : '#3f7fb0', {
        no: 'd',
      });
    for (const [u, v, d] of [
      [-5.5, 21.5, 1],
      [5.5, -21.5, -1],
    ]) {
      for (const s of [-1.5, 1.5]) {
        F.box(u + s, v, LVL - YP - 0.1, 0.08, 1, 0.08, '#eeece4', { k: 5 });
        F.box(u + s, v + d * 0.55, LVL - YP - 0.08, 0.1, 0.12, 1.1, '#d2743a');
      }
      F.box(u, v, LVL - YP + 0.86, 3.08, 0.08, 0.08, '#eeece4', { k: 5 });
      F.sheer([u - 1.5, v + d], [u + 1.5, v + d], LVL - YP, 0.75, '#dfe3e2', 'mesh');
      F.box(u, v + d * 1.05, LVL - YP - 0.08, 3, 0.12, 0.1, '#d2743a');
    }
  });
  // lifeguard's high chair with a lifebuoy
  {
    const u = -17.5,
      v = 17;
    F.box(u, v, 0, 0.9, 1.7, 0.9, '#b9bfc0', { k: 'bars', solid: true, no: 'ud' });
    F.detail(() => {
      F.box(u, v, 1.68, 0.8, 0.06, 0.8, '#c9cfd0', { k: 5 });
      F.box(u - 0.38, v, 1.72, 0.05, 0.7, 0.8, '#c9cfd0', { k: 5 });
      for (const q of [-0.4, 0.4]) F.box(u, v + q, 1.95, 0.8, 0.05, 0.05, '#c9cfd0', { k: 5 });
      for (let i = 0; i < 12; i++) {
        const a = (i / 12) * 2 * PI;
        F.box(u + 0.49, v + cos(a) * 0.25, 1.0 + sin(a) * 0.25, 0.07, 0.13, 0.13, i % 3 ? '#d8532f' : '#eeece4');
      }
    });
  }
  // enclosing wall: plaster panels between dark piers. The green gate in the south-east is the way in
  const y = -1.6,
    h = 3.7;
  for (let i = 0; i < 7; i++) panelWall(F, ENC[i], ENC[i + 1], y, h);
  {
    const a = ENC[7],
      b = ENC[8],
      w = 3,
      L = hypot(b[0] - a[0], b[1] - a[1]),
      at = L - 1.9,
      r = atan2(b[0] - a[0], b[1] - a[1]) * DEG,
      d = [(b[0] - a[0]) / L, (b[1] - a[1]) / L],
      o = [d[1], -d[0]],
      Q = (t, q) => [a[0] + d[0] * t + o[0] * q, a[1] + d[1] * t + o[1] * q],
      turn = atan2(-o[1], o[0]) * DEG,
      face = atan2(o[0], o[1]) * DEG;
    // right against the corner of the changing block; both leaves stand open to the outside
    panelWall(F, a, b, y, h, { holes: [{ at, w, y0: 1.6, h: 4 }] });
    for (const s of [1, -1]) {
      const t = at + s * (w / 2 + 0.12);
      F.box(...Q(t, 0), -1.6, 0.34, 3.95, 0.34, '#5d5048', { k: 'concrete', rot: r, solid: true, block: true, no: 'd' });
      const q = Q(t - s * 0.02, 0.92);
      F.box(...q, -0.34, 1.45, 2.1, 0.05, '#2f6b56', { k: 'sheet', rot: turn, solid: true });
      F.detail(() => {
        for (const e of [-0.1, 1.5]) F.box(...Q(t - s * 0.07, 0.92), e, 1.45, 0.06, 0.05, '#24523f', { k: 5, rot: turn });
      });
    }
    const R = (q0, q1) => [Q(at - 1.66, q0), Q(at + 1.66, q0), Q(at + 1.66, q1), Q(at - 1.66, q1)];
    F.deck(R(-0.1, 0.9), -0.15, { k: 'concrete', c: '#a59c8d', t: 1.4 });
    F.deck(R(0.88, 1.7), -0.3, { k: 'concrete', c: '#a59c8d', t: 1.3 });
    F.deck(
      [
        [16.3, 35.9],
        [24.6, 36.6],
        [24.4, 41.6],
        [18.4, 48.2],
        [9.35, 48.4],
        [9.35, 42.9],
      ],
      -0.43,
      { k: 'concrete', c: '#8a6a57', t: 1.5, no: 'd' },
    );
    // timings, as printed on the Gymkhana's page; the register and the glass board for the cards just inside
    F.sign(
      'SWIMMING POOL TIMINGS\nMORNING  7:15-8:00  8:00-8:45\n8:50-9:30  9:30-10:15\nEVENING  6:15-7:00  7:05-7:50\n7:55-8:30  8:30-9:00\nLADIES  6:30-7:15 AM  5:20-6:15 PM\nCAMPUS KIDS  4:00-5:15 PM\nMEMBERSHIP CARD REQUIRED',
      ...Q(at - 3.3, 0.16),
      0.25,
      2.3,
      1.5,
      face,
      { bg: '#efece2', fg: '#1f2d3a', rim: '#5c4a3a' },
    );
    F.box(9.42, 35.3, 0.02, 0.62, 0.72, 1.3, '#8b6a48', { k: 'wood', solid: true });
    F.detail(() => {
      F.box(9.42, 35.1, 0.74, 0.3, 0.035, 0.44, '#f0eee6', { ct: '#e8e4d6' });
      F.box(9.44, 35.55, 0.74, 0.03, 0.03, 0.16, '#2b4a6d');
    });
    F.box(9.05, 37.7, 0.95, 0.07, 1, 1.5, '#6b5038', { k: 'wood' });
    F.detail(() => {
      for (let i = 0; i < 15; i++)
        F.box(9.1, 37.14 + (i % 5) * 0.28, 1.09 + floor(i / 5) * 0.28, 0.01, 0.17, 0.12, i % 4 ? '#dfe6ea' : '#c9d9e8');
    });
    F.sheer([9.12, 38.4], [9.12, 37], 0.98, 0.94, '#cfe0e6', 16);
    F.unsure('Times are from the Gymkhana page. Where board and register stand is our guess', ...Q(at - 3.3, 0.5), 1.9);
    // a second green gate that stands alone in the yard, and the narrow frame with a small pitched top behind it
    for (const [u, h] of [
      [20.2, 2.2],
      [21.55, 2.2],
    ])
      F.box(u, 40, -0.6, 0.1, h + 0.2, 0.1, '#24523f', { k: 5, solid: true });
    F.box(20.24, 40.68, -0.33, 0.05, 1.9, 1.25, '#2f6b56', { k: 'sheet', solid: true });
    F.box(20.3, 40.68, 0.5, 0.04, 0.06, 1.25, '#24523f', { k: 5 });
    for (const u of [21.2, 22.5]) F.box(u, 37.6, -0.6, 0.16, 2.35, 0.8, '#8f8a7e', { k: 'concrete', solid: true, no: 'd' });
    for (const s of [1, -1])
      for (const e of [1, -1])
        F.quad(
          [
            [21.85 + s * 0.9, 1.66, 37.1],
            [21.85 + s * 0.9, 1.66, 38.1],
            [21.85, 2.12, 38.1],
            [21.85, 2.12, 37.1],
          ],
          [s * 0.45 * e, 0.9 * e, 0],
          e > 0 ? '#8f8a7e' : '#5e5a52',
          3,
          [
            [0, 0],
            [1, 0],
            [1, 1],
            [0, 1],
          ],
        );
    F.unsure('What the lone green gate and the narrow frame closed off: seen open in 2018', 20.9, 39.4, 1.8);
  }
  panelWall(F, ENC[0], [-25, -25.2], y, h);
  panelWall(F, [9.06, 41.9], ENC[9], -2.6, 4.7);
  panelWall(F, ENC[9], ENC[10], -4.4, 6.5);
  panelWall(F, ENC[10], ENC[11], -3.4, 5.5);
  panelWall(F, ENC[11], ENC[12], -3, 5.1);
  F.detail(() => {
    for (const [a, b] of [
      [ENC[0], ENC[1]],
      [ENC[1], ENC[2]],
      [ENC[2], ENC[3]],
    ])
      for (const e of [2.3, 2.5])
        F.box((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, e, 0.02, 0.02, hypot(b[0] - a[0], b[1] - a[1]), '#7d7f7c', {
          k: 5,
          rot: atan2(b[0] - a[0], b[1] - a[1]) * DEG,
        });
  });
  // changing block at the south end: cream-pink ground floor, wide roof slab, raised block on top. Nobody showed us the inside
  {
    const B = [
      [-8.5, 33],
      [9, 33],
      [9, 42],
      [-8.5, 42],
    ];
    block(F, B, -1.6, 3, '#d8b9a2', { top: '#8d8272', kw: 0 });
    F.slab(-10, 31.8, 9.6, 43.2, 3.5, { t: 0.5, k: 'concrete', c: '#8d8272', edge: '#7c5f4d', under: '#cdbfae', walk: false });
    block(
      F,
      [
        [-6, 34.5],
        [7, 34.5],
        [7, 40.5],
        [-6, 40.5],
      ],
      3.5,
      4.9,
      '#8e7a68',
    );
    for (const u of [-6.6, -4.4, -0.8, 1.4, 5, 7.2]) {
      F.box(u, 32.97, 1.05, 1.7, 1, 0.06, '#2f3a40', { k: 'metal', no: 'd' });
      F.box(u, 32.95, 2.18, 1.6, 0.28, 0.05, '#2b6da3');
      F.detail(() => {
        for (const q of [-0.42, 0, 0.42]) F.box(u + q, 32.92, 1.05, 0.05, 1, 0.05, '#dcd6c8', { k: 5 });
        F.box(u, 32.92, 1.5, 1.7, 0.05, 0.05, '#dcd6c8', { k: 5 });
      });
    }
    F.box(-8.54, 37.5, 0, 0.06, 2.2, 1.1, '#5b4a3c', { k: 'wood' });
    for (const u of [-4, 3]) F.box(u, 42.04, 0, 1.2, 2.2, 0.06, '#5b4a3c', { k: 'wood' });
    F.unsure('Changing rooms at the pool: no picture of the inside, so the doors stay shut', -9.6, 37.5, 1.6);
  }
  for (const u of [-19.6, -16.6]) F.box(u, -31.88, 1.35, 1.5, 0.42, 0.05, '#2b6da3');
  mast(F, 14.5, -29.6, 0, 14, 0);
  mast(F, -21.6, 24.2, 0, 14, 120);
  F.unsure('Depth of the pool: no source, built 1.1 m at the south end to 2 m at the north end', 0, HV + 1.8, 1.4);
  F.person(-15.2, -8, 0, 'E', 'b', {
    say: [
      '@6-21 Subah ka paani itna thanda hota hai ki neend khud bhaag jaati hai. || In the morning the water is so cold that sleep runs away by itself.',
      'Lane mein seedha tairna hai. Main har baar rope se mil ke {aata|aati} hoon. || You have to swim straight in your lane. I visit the rope every time.',
    ],
  });
  F.person(-15.6, 13, 0, 'E', 'g', {
    say: [
      'Main bas float {karta|karti} hoon. Usme main champion hoon. || I only float. At that I am a champion.',
      'Water polo dekhne mein easy lagta hai. Bas dekhne mein. || Water polo looks easy. It only looks it.',
    ],
  });
  F.arrive('Swimming Pool', -18.5, 24, 0, 170);
  F.arrive('Baby Swimming Pool, IIT Bombay', 15, -15, 0, 'E');
}

// ================================================================ the badminton hall (floor of the hall = pool deck)
function hall(F) {
  const E = 22.6,
    V = 25.3,
    e0 = 7,
    rise = 5.3,
    G = '#2b7d5b',
    OUT = '#c9c3b6',
    n = 16,
    W = -E,
    arch = (u) => e0 + rise * (1 - (u / (E + 1)) ** 2);
  // roof: one barrel, blue-grey sheet, eaves over the pool stand and the west side
  for (let i = 0; i < n; i++) {
    const a = -E - 1 + ((2 * E + 2) * i) / n,
      b = -E - 1 + ((2 * E + 2) * (i + 1)) / n,
      ya = arch(a),
      yb = arch(b),
      l = hypot(b - a, yb - ya),
      nx = -(yb - ya) / l,
      ny = (b - a) / l,
      B = (q) => V + 1 + 1.6 * (1 - (q / (E + 1)) ** 2);
    for (const s of [1, -1]) {
      const Q = [
        [a, ya, -B(a)],
        [b, yb, -B(b)],
        [b, yb, B(b)],
        [a, ya, B(a)],
      ].map((p) => [p[0], p[1] + (s > 0 ? 0.12 : 0), p[2]]);
      F.quad(
        Q,
        [nx * s, ny * s, 0],
        s > 0 ? (i < 2 || i > n - 3 ? '#9dbbd6' : i % 4 === 1 ? '#8fa9c2' : '#7593b3') : '#2a2e30',
        s > 0 ? 17 : 5,
        [
          [-V, 0],
          [-V, l],
          [V, l],
          [V, 0],
        ].map(([p, q]) => [p, q + i * l]),
      );
    }
    addBlock({
      ring: F.ring([
        [a, -V - 1],
        [b, -V - 1],
        [b, V + 1],
        [a, V + 1],
      ]),
      y0: F.h(min(ya, yb)),
      y1: F.h(max(ya, yb) + 0.14),
    });
    for (const s of [1, -1]) {
      const v = s * V;
      for (const t of [1, -1])
        F.quad(
          [
            [a, e0, v + t * 0.1],
            [b, e0, v + t * 0.1],
            [b, max(yb, e0), v + t * 0.1],
            [a, max(ya, e0), v + t * 0.1],
          ],
          [0, 0, t],
          t * s > 0 ? '#b9bcb8' : G,
          t * s > 0 ? 17 : 0,
          [
            [a, 0],
            [b, 0],
            [b, yb - e0],
            [a, ya - e0],
          ],
        );
    }
  }
  // floor and seven courts
  F.slab(W, -V, E - 4, V, 0, { k: 'metal', c: '#2f9d66', t: 1.5, no: 'd' });
  F.slab(E - 4, -V, E, V, 0, { k: 'paver', c: '#c2a983', t: 1.5, no: 'd' });
  F.detail(() => {
    const Y = '#f2f1ea';
    for (const [cu, cv] of [
      [-9, -15.6],
      [-1, -15.6],
      [7, -15.6],
      [-9, 0],
      [-1, 0],
      [7, 0],
      [7, 15.6],
    ]) {
      const a = cu - 3.05,
        b = cu + 3.05,
        c = cv - 6.7,
        d = cv + 6.7;
      frameLines(F, a, c, b, d, 0.002, Y, 0.05);
      line(F, a + 0.46, c, a + 0.46, d, 0.002, Y, 0.05);
      line(F, b - 0.46, c, b - 0.46, d, 0.002, Y, 0.05);
      for (const s of [1, -1]) {
        line(F, a, cv + s * 1.98, b, cv + s * 1.98, 0.002, Y, 0.05);
        line(F, a, cv + s * 5.94, b, cv + s * 5.94, 0.002, Y, 0.05);
        line(F, cu, cv + s * 1.98, cu, cv + s * 6.7, 0.002, Y, 0.05);
        F.box(cu + s * 3.05, cv, 0, 0.06, 1.55, 0.06, '#2d4f8c', { k: 5, solid: true });
        F.box(cu + s * 3.25, cv, 0, 0.4, 0.18, 0.3, '#2d4f8c');
      }
      F.sheer([a, cv], [b, cv], 0.8, 0.72, '#d9d6cb', 'mesh', { solid: true });
      F.box(cu, cv, 1.5, 6.1, 0.05, 0.03, Y);
    }
  });
  // stands on both long sides behind a green parapet with a pipe on top, brick-red steps
  const rows = (s, u0) => {
    const q = V - 2.6;
    for (const v of [-1, 1]) {
      F.wall(u0, v * 0.8, u0, v * q, { y: 0, h: 1.1, t: 0.14, c: G });
      F.rail(
        [
          [u0, v * 0.8],
          [u0, v * q],
        ],
        1.1,
        { h: 0.62, style: 'pipe', c: '#b98a5a', pipes: [0.52], post: 2.4 },
      );
    }
    F.tiers(u0 + s * 1.2, 0, s > 0 ? 'E' : 'W', 2 * V - 0.4, 6, { run: s > 0 ? 0.86 : 1, rise: 0.5, c: '#a34a36', k: 'concrete' });
  };
  rows(1, 11.9);
  rows(-1, -15.4);
  F.sign('UNTIL VICTORY ALWAYS', 15.66, 7, 1.52, 10.5, 0.4, 270, { bg: '#a34a36', fg: '#e9e6dc', board: false });
  F.detail(() => {
    const Q = ['#c98aa0', '#d8c46a', '#7fb0c4', '#e3dfd2'];
    for (let i = 1; i < 10; i++) {
      F.box(W + 0.2, -V + 5 * i + 0.3, 5, 0.03, 1.25, 0.5, Q[i % 4]);
      F.box(E - 3.84, -V + 5 * i + 0.3, 4.7, 0.03, 1.25, 0.5, Q[(i + 2) % 4]);
    }
  });
  // the north end: a dark recess like a stage under a rounded green mass, pillars, a grey shutter on the right
  {
    const v = -V + 0.14,
      P = [];
    for (let i = 0; i <= 8; i++) {
      const t = (i - 4) / 4;
      P.push([-1.7 + t * 8.6, v + 0.1 + 1.9 * sqrt(max(0, 1 - t * t * 0.82))]);
    }
    F.deck([[-10.3, v], ...P, [6.9, v]], 5.7, { t: 1.7, k: 0, c: '#2b7d5b', edge: '#2f8a64', under: '#1c3a2e', walk: false });
    F.box(-1.7, v, 0, 16.4, 4, 0.1, '#1b2321');
    F.box(4.3, v + 0.08, 0.5, 3.6, 2.9, 0.06, '#9aa0a0', { k: 'sheet' });
    for (const u of [-10.3, -6, 2, 6.9]) F.box(u, v + 0.45, 0, 0.6, 7.6, 0.6, '#2f8a64', { solid: true, no: 'd' });
  }
  F.unsure('Which end of the hall has the stage: the film does not say, built in the north', -1.7, -V + 3, 1.7);
  F.unsure('Seven courts is official, how they are laid out is not shown anywhere', -3, 14, 1.5);
  // walls. Upper wall with ribbon openings behind dark mesh; below, on the pool side, the spectators' recess
  const rib = (y0) => Array.from({ length: 10 }, (_, i) => ({ at: 2.8 + i * 5, w: 3.7, y0, h: 1.2 }));
  F.wall(W, -V, W, V, { y: -1.5, h: e0 + 1.5, t: 0.3, c1: OUT, c2: G, k: 'concrete', holes: rib(6.6) });
  F.wall(E - 4, -V, E - 4, V, { y: 0, h: 4.6, t: 0.25, c1: G, c2: '#b3aa9c' });
  F.wall(E - 3.6, -V, E - 3.6, V, { y: 4.6, h: e0 - 4.6, t: 0.2, c1: G, c2: '#9a9285', holes: rib(0.7) });
  for (const u of [E - 3.55, W - 0.02]) F.sheer([u, -V], [u, V], 5.1, 1.4, '#33383a', 'mesh');
  F.slab(E - 4, -V, E + 0.4, V, 4.6, { t: 0.3, k: 'concrete', c: '#a59c8d', edge: '#e4e1d8', under: '#b3aa9c', walk: false });
  F.box(E + 0.32, 0, 3.75, 0.16, 1.25, 2 * V, '#e4e1d8', { k: 'concrete' });
  for (let i = 0; i < 10; i++) {
    const v = -V + 0.6 + (i * (2 * V - 1.2)) / 9;
    F.col(E - 0.2, v, 0, 4.4, { w: 0.42, c: '#8d8272', k: 'concrete' });
    F.box(E - 0.2, v, 4.6, 0.4, e0 - 4.4, 0.4, '#8d8272', { k: 'concrete', no: 'd' });
  }
  // the pool stand: four broad steps with white risers, rust-brown rail in front
  for (let i = 0; i < 4; i++)
    F.slab(E - 3.9, -V + 2.4, E - 0.7 - i * 0.8, V - 2.4, 0.35 * (i + 1), {
      t: 0.35,
      k: 'concrete',
      c: '#a59c8d',
      edge: '#eeece4',
      no: 'd',
    });
  for (const v of [-1, 1])
    F.rail(
      [
        [E - 0.55, v * 2.2],
        [E - 0.55, v * (V - 3)],
      ],
      0,
      { style: 'pipe', c: '#7a4634', pipes: [0.5] },
    );
  F.detail(() => {
    for (let i = 0; i < 9; i++) F.box(E - 1.6, -20 + i * 5, 4.22, 0.9, 0.05, 0.12, '#f4f1e4', { k: 'lamp' });
  });
  for (let i = 0; i < 5; i++) F.glow(E - 1.6, -20 + i * 10, 4.3, 7, 0.5);
  for (let v = -20; v <= 20; v += 8) for (const u of [-11, -2, 7]) F.tube(u, v, 8.4, 'E', { r: 15, p: 1.7 });
  // ends: a rounded porch block in front of each end wall
  const arc = (s, u0, u1) => {
      const P = [];
      for (let i = 0; i <= 8; i++) {
        const u = u0 + ((u1 - u0) * i) / 8;
        P.push([u, s * (V + 9 * sqrt(max(0, 1 - (u / 15.4) ** 2)))]);
      }
      return P;
    },
    tidy = (Q) => Q.filter((p, i) => !i || hypot(p[0] - Q[i - 1][0], p[1] - Q[i - 1][1]) > 0.05);
  F.wall(W, V, E, V, { y: -1.5, h: e0 + 1.5, t: 0.24, c1: OUT, c2: G, k: 'concrete', holes: [{ at: E, w: 3, y0: 1.5, h: 2.6 }] });
  F.wall(W, -V, E, -V, { y: -1.5, h: e0 + 1.5, t: 0.24, c1: G, c2: OUT, k: 'concrete' });
  for (const [a, b] of [
    [-15.2, -1.9],
    [1.9, 15.2],
  ])
    F.mass(tidy([[a, V], ...arc(1, a, b), [b, V]]), -1.5, 5.6, { style: 'concrete', c: '#aba69b', fh: 3.4, parapet: 0.4, roof: '#97918a' });
  F.slab(-1.95, V - 0.1, 1.95, V + 9.2, 0, { k: 'stone', c: '#a59c8d', t: 1.5 });
  F.deck([[-1.95, V], [1.95, V], ...arc(1, -1.95, 1.95).reverse()], 5.6, {
    t: 2.4,
    k: 'concrete',
    c: '#97918a',
    edge: '#aba69b',
    under: '#d6d2c8',
    walk: false,
  });
  F.tube(0, V + 4, 3.18, 'E');
  F.mass(tidy([[-15.2, -V], ...arc(-1, -15.2, 15.2), [15.2, -V]]), -1.5, 5.6, {
    style: 'concrete',
    c: '#aba69b',
    fh: 3.4,
    parapet: 0.4,
    roof: '#97918a',
  });
  F.box(0, -V - 9.02, -0.2, 2.6, 2.6, 0.12, '#6f5a48', { k: 'sheet' });
  F.unsure('Rooms in the rounded ends of the hall: no picture, only the way through is built', 1.4, V + 4, 1.6);
  // forecourt and the long steps down to the ground
  F.deck([[-23, V - 0.1], ...arc(1, -15.2, 15.2), [21, V - 0.1], [21, 40], [-23, 40]], -0.02, {
    k: 'paver',
    c: '#bfae93',
    t: 1.2,
    no: 'd',
    edge: '#a59c8d',
  });
  const S = -9,
    [x, z] = F.uv(S, 49.4),
    y0 = ground(x, z) + 0.16 - YP;
  F.stair(S, 49.4, 'N', 13, 9.4, y0, -0.02, { k: 'stone', c: '#b9b1a2', foot: 1.2 });
  for (const s of [-1, 1]) F.wall(S + s * 6.7, 40, S + s * 6.7, 49.4, { y: y0 - 1, h: -y0 + 1.3, t: 0.3, k: 'concrete', c: '#a59c8d' });
  for (const [a, b] of [
    [-23, S - 6.6],
    [S + 6.6, 21],
  ]) {
    block(
      F,
      [
        [a, 39.6],
        [b, 39.6],
        [b, 40],
        [a, 40],
      ],
      -6,
      0,
      '#a59c8d',
    );
    redRail(
      F,
      [
        [a, 39.8],
        [b, 39.8],
      ],
      0,
    );
  }
  redRail(
    F,
    [
      [21, 39.8],
      [21, 27],
    ],
    0,
  );
  block(
    F,
    [
      [20.7, V + 1],
      [21.1, V + 1],
      [21.1, 40],
      [20.7, 40],
    ],
    -3,
    -0.01,
    '#a59c8d',
  );
  F.person(-4.6, 3.4, 0, 'S', 'b', {
    say: [
      '@8-23 Court slot ke liye subah se bhaag {raha|rahi} hoon. Warm-up toh wahin ho gaya. || I have been running after a court slot since morning. That was my warm-up.',
    ],
  });
  F.person(-7.4, 4.2, 0, 'E', 'g', {
    say: [
      'Smash accha hai mera. Bas shuttle wahan nahi hoti. || My smash is good. Only the shuttle is never there.',
      'Doubles khelna hai? Partner abhi raaste mein hai. || Want to play doubles? My partner is still on the way.',
    ],
  });
  F.arrive('Indoor Badminton Court', 0, V - 2.4, 0, 'N');
  F.arrive('Gymkhana Stairs', S, 37.6, 0, 'S');
}

// ================================================================ old SAC and the open-air theatre, one frame (u along the volleyball courts)
const A = [-69.3, -3.3],
  B = [-70.5, 14.4],
  C = [-61.4, 26.2],
  Dd = [-37.1, 29.5],
  Ee = [-37, 4.7],
  Ff = [-43.1, -2.4],
  N0 = [-62.9, -3.3],
  oN0 = [-61.2, -17],
  oNE = [-36.7, -18.5],
  oE = [-21.7, -2.8],
  oS = [-20.6, 23.4],
  Dt = [-37.1, 24];
const SQ = [
  [-73, 19.4],
  [-59.1, 36.5],
  [-71.7, 47],
  [-85.5, 29.9],
];
function theatre(F) {
  const N = 9,
    g = 0.2,
    t1 = 0.84,
    G1 = '#b3a88f',
    G2 = '#bfb499';
  // the flat floor
  F.deck([A, B, C, Dd, Ee, Ff, N0, [-62.9, -19], [-69.6, -19]], g, { k: 'stone', c: '#a2978a', t: 1, no: 'd' });
  // three wedges of stone steps; the outer strip on top is the walkway
  for (const [a, b, c, d, n] of [
    [N0, Ff, oNE, oN0, 6],
    [Ff, Ee, oE, oNE, N],
    [Ee, Dt, oS, oE, N],
  ]) {
    const top = (k) => g + ((YT - g) * (k + 1)) / (n + 1);
    for (let k = 0; k < n; k++) {
      const p = (k / n) * t1,
        q = ((k + 1) / n) * t1;
      F.deck([lerp(a, d, p), lerp(b, c, p), lerp(b, c, q + 0.004), lerp(a, d, q + 0.004)], top(k), {
        k: 'stone',
        c: k % 2 ? G1 : G2,
        edge: '#978c76',
        t: top(k) + 0.6,
        no: 'd',
      });
    }
    F.deck([lerp(a, d, t1), lerp(b, c, t1), c, d], YT, { k: 'concrete', c: '#b0a591', t: YT + 0.6, edge: '#9c917d', no: 'd' });
  }
  // low walls where the steps end
  for (const [a, b, s] of [
    [N0, oN0, 6],
    [Dt, oS, N],
  ])
    for (let k = 0; k < s; k++) {
      const p = lerp(a, b, (k / s) * t1),
        q = lerp(a, b, ((k + 1) / s) * t1),
        y = g + ((YT - g) * (k + 1)) / (s + 1);
      F.box((p[0] + q[0]) / 2, (p[1] + q[1]) / 2, -0.6, 0.24, y + 1.5, hypot(q[0] - p[0], q[1] - p[1]) + 0.02, WHITE, {
        k: 'concrete',
        rot: atan2(q[0] - p[0], q[1] - p[1]) * DEG,
        solid: true,
        block: true,
        no: 'd',
      });
    }
  redRail(F, [lerp(N0, oN0, t1), oN0], YT);
  // outside walls with painted boards along the foot, parapet on top
  const P = ['#c8553d', '#3b6f8c', '#d9a441', '#4f7f5a', '#e4ded0', '#7a4a7c'];
  const wall = (a, b, m) => {
    const L = hypot(b[0] - a[0], b[1] - a[1]),
      r = atan2(b[0] - a[0], b[1] - a[1]) * DEG;
    F.wall(...a, ...b, { y: -1, h: YT + 1.95, t: 0.24, k: 'concrete', c: '#a89e8c' });
    for (let i = 0, n = round(L / 2.2); i < n; i++)
      F.box(...lerp(a, b, (i + 0.5) / n), 0.3, 0.3, 1.5, L / n - 0.04, P[(i * 5 + m) % 6], { rot: r });
  };
  wall(oN0, oNE, 1);
  wall(oNE, oE, 3);
  wall(oE, [-20.7, 21.6], 2);
  // the small white cabin on the north-east steps, open towards the stage
  {
    const r = -47,
      y = 1.7;
    F.on(-31.7, -9.6, y, r);
    for (const e of [-2, 2]) F.wall(e, -2, e, 2, { y: 0, h: 3.9, t: 0.2, c: WHITE });
    F.wall(-2, -2, 2, -2, { y: 0, h: 3.9, t: 0.2, c: WHITE });
    F.wall(-2, 2, 2, 2, { y: 0, h: 3.9, t: 0.2, c: WHITE, holes: [{ at: 2, w: 2.7, y0: 2, h: 1.4 }] });
    F.box(0, 2.13, 0.5, 3.6, 1.3, 0.06, '#3f9a58');
    F.box(0, 0, 1.7, 3.8, 0.1, 3.8, '#8d8272');
    F.box(0, 0, 3.9, 4.4, 0.16, 4.4, '#a2553f', { k: 'sheet' });
    F.off();
  }
  // steel frame over the stage side: lattice columns and trusses, open to the sky
  {
    const d = [(C[0] - B[0]) / 14.9, (C[1] - B[1]) / 14.9],
      n = [d[1], -d[0]],
      T = (p, q) => [B[0] + d[0] * p + n[0] * q, B[1] + d[1] * p + n[1] * q],
      H = 5.6;
    for (const p of [1.2, 7.4, 13.6]) for (const q of [1.1, 8.6]) lattice(F, ...T(p, q), g, H, 0.5);
    const bar = (a, b, y, w = 0.1) =>
      F.box((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, y, w, w, hypot(b[0] - a[0], b[1] - a[1]), '#45484a', {
        k: 5,
        rot: atan2(b[0] - a[0], b[1] - a[1]) * DEG,
      });
    for (const y of [H + 0.2, H + 0.95]) {
      for (const q of [1.1, 8.6]) bar(T(0.6, q), T(14.2, q), y);
      for (const p of [1.2, 7.4, 13.6]) bar(T(p, 0.6), T(p, 9.1), y);
    }
    F.detail(() => {
      for (const q of [1.1, 8.6]) for (let p = 1.2; p < 13.6; p += 1.24) F.box(...T(p, q), H + 0.2, 0.06, 0.85, 0.06, '#45484a', { k: 5 });
      for (const p of [3.3, 5.4, 9.5, 11.6]) bar(T(p, 1.1), T(p, 8.6), H + 0.95, 0.06);
    });
  }
  for (const [u, v] of [
    [-38.4, 14],
    [-47.2, 1.6],
    [-38.6, 26.6],
  ]) {
    lattice(F, u, v, g, 11.5);
    for (const p of [-0.5, 0.5]) F.box(u + p, v, g + 10.4, 0.5, 0.45, 0.3, '#fff3d8', { k: 'lamp' });
    F.glow(u, v, 6, 9, 0.6);
  }
  // the raised walkway on the west and south side, one storey up, with the red pipe rail
  const wk = [
    [-73.4, -17],
    [-69.8, -17],
    A,
    B,
    C,
    Dd,
    [-37.1, 33],
    [-59.6, 31.5],
    [-62.6, 31.2],
    SQ[0],
    [-82, 20.7],
    [-83.9, 10.6],
    [-73.3, 8.4],
  ];
  block(F, wk, -3.2, YT, '#c9c2b2', { top: '#aba08f' });
  block(
    F,
    [
      [-76.2, -40],
      [-73, -40],
      [-69.8, -17],
      [-73.4, -17],
    ],
    -1.4,
    YT,
    '#b7aa9a',
    { top: '#aba08f' },
  );
  const [rx, rz] = F.uv(-78, -53.4),
    ry = ground(rx, rz) + 0.16 - YS;
  F.stair(-77.9, -53.4, 14, 3.1, 13.8, ry, YT, { rise: 0.05, k: 'concrete', c: '#aba08f', foot: 1 });
  redRail(
    F,
    [
      [-69.95, -17],
      [-69.45, -3.3],
      [-70.65, 14.3],
      [-61.6, 26],
      [-37.1, 29.3],
    ],
    YT,
  );
  redRail(
    F,
    [
      [-73.2, -17],
      [-73.1, 8.2],
      [-83.7, 10.7],
      [-81.9, 20.5],
    ],
    YT,
  );
  redRail(
    F,
    [
      [-76.05, -39.6],
      [-73.25, -17],
    ],
    YT,
  );
  redRail(
    F,
    [
      [-73.1, -39.6],
      [-69.95, -17],
    ],
    YT,
  );
  redRail(
    F,
    [
      [-62.4, 31.4],
      [-59.6, 31.6],
      [-37.1, 33.1],
    ],
    YT,
  );
  F.unsure('How the raised walkway meets the lane in the north: seen only from one spot', -75.6, -47, 2.4);
  // link over the passage to the volleyball yard
  F.slab(-37.2, 24.4, -20.2, 33, YT, { k: 'concrete', c: '#aba08f', t: 0.3, under: '#cfc8b8', edge: WHITE });
  for (const u of [-33, -28.5, -24]) for (const v of [24.7, 32.6]) F.col(u, v, -0.5, YT + 0.2, { w: 0.4, c: '#c9c2b2', k: 'concrete' });
  F.wall(-37.1, 33, -20.3, 33, { y: -1.5, h: 1.5 + YT, t: 0.24, k: 'concrete', c: '#c9c2b2' });
  redRail(
    F,
    [
      [-37.1, 32.9],
      [-20.4, 32.9],
    ],
    YT,
  );
  F.slab(-23.3, 23.1, -20.2, 24.5, YT, { k: 'concrete', c: '#aba08f', t: 0.3, under: '#cfc8b8', edge: WHITE });
  redRail(
    F,
    [
      [-37, 24.55],
      [-23.2, 24.55],
      [-23.2, 23.75],
    ],
    YT,
  );
  F.deck(
    [
      [-37.1, 24.1],
      [-20.6, 23.4],
      [-20.6, 33],
      [-37.1, 33],
    ],
    0.19,
    { k: 'paver', c: '#a6573f', t: 0.8, no: 'd' },
  );
  F.tube(-29, 28, YT - 0.32, 'E');
  // squash courts: tall, white, blank, small blue windows and a round picture towards the walkway
  {
    block(F, SQ, -6, 7.2, '#e8e6de', { kw: 0, top: '#9b9a94' });
    SQ.forEach((p, i) => {
      const e = SQ[(i + 1) % 4];
      F.wall(...p, ...e, { y: 7.2, h: 0.6, t: 0.2, c: '#e8e6de' });
    });
    const a = SQ[0],
      b = SQ[1],
      L = 22,
      r = atan2(b[0] - a[0], b[1] - a[1]) * DEG,
      o = [0.78 * 0.06, -0.63 * 0.06];
    for (let i = 0; i < 5; i++) {
      const p = lerp(a, b, (4 + i * 1.5) / L);
      F.box(p[0] + o[0], p[1] + o[1], YT + 2.1, 0.06, 0.62, 0.8, '#3c78b4', { rot: r });
    }
    {
      const p = lerp(a, b, 14 / L);
      for (let i = 0; i < 9; i++) {
        const e = (i - 4) / 4.6,
          w = 1.9 * sqrt(1 - e * e);
        F.box(p[0] + o[0], p[1] + o[1], YT + 1.75 + e * 0.95, 0.05, 0.22, w, i % 2 ? '#d9a441' : '#3b6f8c', { rot: r });
      }
    }
    const c = SQ[3],
      d = SQ[2],
      q = atan2(d[0] - c[0], d[1] - c[1]) * DEG;
    for (let i = 0; i < 6; i++) {
      const p = lerp(c, d, (2.2 + i * 3.5) / 22);
      F.box(p[0] - 0.05, p[1] + 0.04, -3, 0.1, 9.4, 0.9, '#7f7d77', { rot: q });
    }
    F.unsure('Old squash courts: no picture inside. Today squash is played in the New SAC', -70.6, 22.8, YT + 1.5);
  }
  F.person(-47, 6.4, g, -120, 'b', {
    hub: [-47.6, 6.8],
    say: [
      'PAF ki practice hai, raat teen baje tak. Kal ki class bhagwan bharose. || PAF practice, till three at night. Only luck can save my class tomorrow.',
      'Script ready hai. Bas ending, beech ka hissa aur shuruaat baaki hai. || The script is ready. Only the ending, the middle and the beginning are missing.',
    ],
  });
  F.person(-48.2, 7.2, g, 60, 'g', {
    hub: [-47.6, 6.8],
    say: ['Set hum khud banate hain. Cardboard aur jugaad se. || We build the sets ourselves. With cardboard and clever fixes.'],
  });
  F.arrive('Open Air Theatre (OAT)', -52, 12, g, 40);
}

function sac(F) {
  const PAV = '#a6573f',
    GR = WHITE;
  // red paving with pale lines, from the north down between theatre and yard
  F.deck(
    [
      [-41, -22.6],
      [-36.7, -18.6],
      [-21.6, -2.9],
      [-20.7, 23.4],
      [13.9, 21.6],
      [13.9, -17],
      [-23, -17],
      [-19.9, -49],
      [-22.6, -60],
      [-35.4, -57],
    ],
    0.18,
    { k: 'paver', c: PAV, t: 0.8, no: 'd', edge: '#7f4a3a' },
  );
  F.detail(() => {
    for (let v = -54; v <= -20; v += 4.6) F.box(-28.8, v, 0.182, 12.4, 0.005, 0.12, '#d8c3ae', { no: 'nsewd' });
    for (const u of [-34, -29.4, -24.8]) F.box(u, -37, 0.184, 0.12, 0.005, 36, '#d8c3ae', { no: 'nsewd' });
  });
  // the volleyball yard: red earth, two courts
  F.deck(
    [
      [-18.4, -14.6],
      [11.6, -14.6],
      [11.6, 19.4],
      [-18.4, 19.4],
    ],
    0.2,
    { k: 'concrete', c: '#a8553a', t: 0.02, no: 'd' },
  );
  for (const v0 of [-9.2, 8.6]) {
    const Y = '#e2cdb8';
    frameLines(F, -13.2, v0, 4.8, v0 + 9, 0.204, Y, 0.08);
    line(F, -4.2, v0, -4.2, v0 + 9, 0.204, Y, 0.08);
    for (const s of [-3, 3]) line(F, -4.2 + s, v0, -4.2 + s, v0 + 9, 0.204, Y, 0.08);
    for (const v of [v0 - 0.7, v0 + 9.7]) F.col(-4.2, v, 0, 2.6, { w: 0.1, c: '#6f7477', k: 'metal' });
    F.sheer([-4.2, v0 - 0.7], [-4.2, v0 + 9.7], 1.45, 1, '#d9d6cb', 'mesh', { solid: true });
    F.box(-4.2, v0 + 4.5, 2.42, 0.03, 0.06, 10.4, '#f0ede2');
  }
  for (const [u, v] of [
    [-19.4, -15.6],
    [-19.4, 3],
    [12.4, -15.4],
    [12.4, 3],
    [12.4, 19.8],
  ])
    mast(F, u, v, 0.1, 11.5, 90, 4);
  // the terrace round the south and east side: one storey up, white fascia, thin dark posts, shut rooms behind a verandah
  const room = (r) => block(F, r, -1.2, YT - 0.3, '#d9d3c4');
  room([
    [-20.2, 24.4],
    [25, 24.4],
    [25, 33],
    [-20.2, 33],
  ]);
  room([
    [16.6, -16],
    [25, -16],
    [25, 24.3],
    [16.6, 24.3],
  ]);
  room([
    [13.6, -21.8],
    [25, -21.8],
    [25, -16.1],
    [13.6, -16.1],
  ]);
  F.deck(
    [
      [-20.2, 21.8],
      [14.2, 21.8],
      [14.2, -16],
      [13.6, -16],
      [13.6, -21.8],
      [25, -21.8],
      [25, 33],
      [-20.2, 33],
    ],
    YT,
    { k: 'concrete', c: '#aba08f', t: 0.3, edge: WHITE, under: '#d9d4c8' },
  );
  F.box(-3, 21.75, YT - 0.75, 34.4, 1.1, 0.12, WHITE, { k: 'concrete' });
  F.box(14.15, 2.9, YT - 0.75, 0.12, 1.1, 37.8, WHITE, { k: 'concrete' });
  for (let u = -18; u < 14; u += 4) F.col(u, 22.1, 0, YT - 0.3, { w: 0.22, c: '#3f4a52', k: 'metal' });
  for (let v = -14; v < 21; v += 4) F.col(14.5, v, 0, YT - 0.3, { w: 0.22, c: '#3f4a52', k: 'metal' });
  F.deck(
    [
      [-20.2, 21.6],
      [13.9, 21.6],
      [13.9, -16],
      [16.6, -16],
      [16.6, 24.4],
      [-20.2, 24.4],
    ],
    0.24,
    { k: 'stone', c: '#96543f', t: 0.8, no: 'd' },
  );
  const door = (u, v, d, t) => {
    F.on(u, v, 0, d);
    F.box(0, 0.04, 0.24, 1.4, 2.2, 0.08, '#6b5a48', { k: 'wood' });
    if (t) F.sign(t, 0, 0.1, 2.5, 2.3, 0.4, 'S', { bg: '#2b4a6d' });
    F.box(2.4, 0.03, 1.3, 1.5, 1, 0.06, '#38434a', { k: 'metal' });
    F.off();
  };
  door(-15.5, 24.36, 180, 'WEIGHTLIFTING');
  door(-6.5, 24.36, 180, 'NSS IITB');
  door(3, 24.36, 180, 'TECHFEST');
  door(16.56, 14, 270, 'MOOD INDIGO');
  door(16.56, 5, 270);
  door(16.56, -4, 270);
  door(16.56, -11, 270, 'E-CELL');
  F.unsure('Student offices and the weightlifting room: names from the map, no picture inside', -1, 23.4, 1.6);
  for (const [u, v] of [
    [-14, 23.2],
    [-4, 23.2],
    [6, 23.2],
    [15.4, 16],
    [15.4, 4],
    [15.4, -8],
  ])
    F.tube(u, v, YT - 0.32, 'E');
  redRail(
    F,
    [
      [-20.2, 21.95],
      [14.35, 21.95],
      [14.35, -15.9],
      [13.75, -15.9],
      [13.75, -21.5],
    ],
    YT,
  );
  redRail(
    F,
    [
      [24.85, 24.3],
      [24.85, 32.85],
      [-20.4, 32.85],
    ],
    YT,
  );
  redRail(
    F,
    [
      [24.85, -21.5],
      [24.85, 24.3],
    ],
    YT + 0.8,
  );
  // east side: a strip along the yard, two broad steps with white risers, then the wider platform
  for (const [u, v, h] of [
    [16.7, 24.2, 0.4],
    [17.8, 23.1, 0.8],
  ])
    F.deck(
      [
        [u, -21.65],
        [25, -21.65],
        [25, v],
        [u, v],
      ],
      YT + h,
      { k: 'concrete', c: '#8c8378', t: h, edge: '#eeece4', no: 'd' },
    );
  F.box(24.72, 1, YT + 0.8, 0.12, 0.2, 45, '#eeece4', { k: 'concrete', no: 'd' });
  F.wall(13.7, -21.78, 25, -21.78, { y: YT - 0.3, h: 3.6, t: 0.24, k: 'concrete', c: '#eeece4' });
  F.sheer([13.7, -21.78], [25, -21.78], YT + 3.3, 0.9, '#5a4336', 'mesh');
  for (let i = 0; i <= 6; i++) F.box(13.7 + (i * 11.3) / 6, -21.78, YT + 3.3, 0.07, 0.94, 0.07, '#5a4336', { k: 5 });
  F.box(19.35, -21.78, YT + 4.2, 11.3, 0.05, 0.05, '#5a4336', { k: 5 });
  // the white open-fronted block on the terrace, a big painting on its west side
  {
    const u0 = -14,
      u1 = -2,
      v0 = 27,
      v1 = 31,
      c = '#eceae3';
    F.wall(u0, v1, u1, v1, { y: YT, h: 2.8, c });
    for (const u of [u0, -8.6, -3.4, u1]) F.wall(u, v0, u, v1, { y: YT, h: 2.8, c });
    F.slab(u0 - 0.2, v0 - 0.3, u1 + 0.2, v1 + 0.2, YT + 3, { t: 0.22, c: '#b9b3a6', k: 'concrete', edge: c, walk: false });
    F.box((u0 + u1) / 2, v0 - 0.05, YT + 2.35, 12, 0.45, 0.2, c);
    const Q = ['#d9573f', '#2f86a6', '#e2a93b', '#6b3f86', '#3f8f62'];
    for (let i = 0; i < 12; i++)
      F.box(u0 - 0.13, v0 + 0.5 + (i % 4) * 0.95, YT + 0.35 + floor(i / 4) * 0.72, 0.04, 0.66, 0.9, Q[(i * 3) % 5]);
  }
  // sheet-roofed lean-to between the two yards
  for (let u = -16; u <= 0; u += 4)
    for (const v of [-22.2, -17.6]) F.col(u, v, 0, v < -20 ? 3.2 : 2.7, { w: 0.12, c: '#5c6266', k: 'metal' });
  {
    const Q = (o) => [
        [-16.7, 3.35 - o, -22.7],
        [0.6, 3.35 - o, -22.7],
        [0.6, 2.75 - o, -17.3],
        [-16.7, 2.75 - o, -17.3],
      ],
      T = [
        [0, 0],
        [17, 0],
        [17, 5],
        [0, 5],
      ];
    F.quad(Q(0), [0, 1, 0.1], '#8b969b', 17, T);
    F.quad(Q(0.02), [0, -1, -0.1], '#6f787c', 17, T);
  }
  F.wall(-16.6, -20, 0.4, -20, { y: 0, h: 2.6, t: 0.12, c: '#dcd8cc' });
  F.box(-16, -17.2, 0.2, 1.2, 1.2, 0.3, '#2f78b5', { solid: true });
  for (const [a, b] of [
    [-23, -16.6],
    [0.5, 8.6],
    [11.2, 13.7],
  ])
    F.wall(a, -17.1, b, -17.1, { y: -0.4, h: 4.1, c: GR, k: 'concrete' });
  F.box(9.9, -17.1, 2.7, 2.8, 1, 0.22, GR);
  F.wall(-16.6, -17.1, -16.6, -20, { y: 0, h: 2.6, t: 0.12, c: GR });
  F.wall(0.4, -20, 0.4, -17.1, { y: 0, h: 2.6, t: 0.12, c: GR });
  // the second yard: worn asphalt and red paving behind a painted wall
  F.deck(
    [
      [-22.4, -21],
      [-22.4, -17.2],
      [13.6, -17.2],
      [13.6, -21.8],
      [15, -53],
      [-9.9, -53],
      [-9.9, -49],
      [-19.9, -49],
    ],
    0.165,
    { k: 'paver', c: '#86817a', t: 0.7, no: 'd' },
  );
  F.deck(
    [
      [-22, -24],
      [-12.5, -24],
      [-10.6, -48.8],
      [-19.6, -48.8],
    ],
    0.175,
    { k: 'paver', c: PAV, t: 0.01, no: 'd' },
  );
  F.deck(
    [
      [-17, -32],
      [-13.5, -32],
      [-13, -26],
      [-17, -26],
    ],
    0.185,
    { k: 'paver', c: '#7b766f', t: 0.01, no: 'd' },
  );
  F.wall(-22.9, -17.1, -19.8, -49, { y: -0.6, h: 3.9, t: 0.24, k: 'concrete', c: '#e4e0d4' });
  {
    const Q = ['#c8553d', '#3b6f8c', '#d9a441', '#4f7f5a', '#6a4a7c'];
    for (let i = 0; i < 12; i++) {
      const p = lerp([-22.9, -17.1], [-19.8, -49], (i + 0.7) / 12.4);
      F.box(p[0] - 0.14, p[1], 0.7, 0.03, 1.5, 2.2, Q[(i * 3) % 5], { rot: -5.5 });
    }
  }
  F.wall(-9.9, -53, 15, -53, { y: -0.6, h: 3.2, k: 'concrete', c: GR });
  F.wall(15, -53, 13.7, -21.8, { y: -0.6, h: 3.2, k: 'concrete', c: GR });
  F.mass(
    [
      [-21, -56],
      [-9.8, -56],
      [-9.8, -49],
      [-20, -49],
    ],
    -1,
    5.4,
    { style: 'plain', c: '#a29b8c', parapet: 0.5, fh: 3.2 },
  );
  F.mass(
    [
      [-37.2, -50.5],
      [-32.4, -50.5],
      [-32.4, -41],
      [-37.2, -41],
    ],
    -1,
    2.8,
    { style: 'plain', c: '#e6e3da', parapet: 0.4, fh: 3 },
  );
  F.unsure('Buildings north of the second yard: seen from the air only', -15, -48.4, 2);
  F.bench(-23.6, -30, 0.18, 2.4, 'W');
  F.bench(-24.2, -24, 0.18, 2.4, 'W');
  F.person(-8, 2, 0.2, 'E', 'b', {
    say: [
      'Service daal, net ke upar se. Haan, upar se. || Serve, over the net. Yes, over it.',
      'Mitti laal hai, joote laal hain, mera chehra bhi. || The clay is red, the shoes are red, and so is my face.',
    ],
  });
  F.person(-1, 4, 0.2, 'W', 'b');
  F.person(-26.6, -14, 0.18, 140, 'g', {
    say: [
      'Old SAC, New SAC... main hamesha galat wale mein pahunch {jaata|jaati} hoon. || Old SAC, New SAC... I always end up in the wrong one.',
    ],
  });
  F.entrance(-29, -56, 180, 9);
  F.arrive('Old SAC (Students’ Activity Centre)', -28.5, -28, 0.18, 0);
  F.arrive('Volleyball Court', -16.6, -12, 0.2, 60);
  F.arrive('Multi-sport Court', -17, 17.8, 0.2, 120);
}

// a thin paved patch that follows the ground; four corners in map coordinates
const patch = (F, Q, c, L, g, k = 'concrete') => {
  const n = 5,
    at = (s, t) => {
      const a = lerp(Q[0], Q[1], s),
        b = lerp(Q[3], Q[2], s),
        p = lerp(a, b, t);
      return [p, L(...p)];
    };
  for (let i = 0; i < n; i++)
    for (let j = 0; j < n; j++) {
      const V = [
          [i, j],
          [i, j + 1],
          [i + 1, j + 1],
          [i + 1, j],
        ].map(([a, b]) => {
          const [p, l] = at(a / n, b / n);
          return [l[0], g(...p) + 0.035, l[1]];
        }),
        A = (V[1][0] - V[0][0]) * (V[2][2] - V[0][2]) - (V[1][2] - V[0][2]) * (V[2][0] - V[0][0]);
      F.quad(
        A < 0 ? V : [V[0], V[3], V[2], V[1]],
        [0, 1, 0],
        c,
        k === 'concrete' ? 3 : 13,
        V.map((q) => [q[0], q[2]]),
      );
    }
};
// ================================================================ fences of the grounds: green sheet round the hockey ground, stone and mesh along Main Gate Road
const NF = [
    [-262.1, -120.6],
    [-91, -50.2],
    [-37, -25.7],
    [66, 14.2],
  ],
  GL = '#2c7a5c',
  along = (P, step, f) => {
    for (let i = 0; i < P.length - 1; i++) {
      const a = P[i],
        b = P[i + 1],
        l = hypot(b[0] - a[0], b[1] - a[1]),
        n = max(1, round(l / step));
      for (let k = 0; k < n; k++) f(lerp(a, b, k / n), lerp(a, b, (k + 1) / n), l / n);
    }
  };
function fences(F) {
  const g = (x, z) => ground(x, z) + 0.03 - F.y,
    L = (x, z) => F.local(x, z),
    post = (p, h, w, c) => F.box(...L(...p), g(...p) - 0.4, w, h + 0.4, w, c, { k: 5, no: 'd' }),
    turn = (a, b) => {
      const p = L(...a),
        q = L(...b);
      return atan2(q[0] - p[0], q[1] - p[1]) * DEG;
    };
  // hockey ground: from the end of the white wall along the north side and down the whole east side to the road fence
  const N = [12.4, -133.9],
    C = [70.3, -114.9],
    M = lerp(C, [32.4, 1.2], 0.28),
    Z = [32.4, 1.2],
    sheet = (h, c) => (a, b) => {
      const y = min(g(...a), g(...b));
      F.wall(...L(...a), ...L(...b), { y: y - 0.35, h: h + 0.35, t: 0.05, c, k: 'sheet' });
      post(a, h + 0.15, 0.09, '#24523f');
    };
  along([N, C], 3.4, sheet(2.8, GL));
  along([C, M], 3.4, sheet(2.4, GL));
  along([M, Z], 3.4, (a, b) => {
    const y = min(g(...a), g(...b)),
      p = L(...a),
      q = L(...b);
    F.wall(...p, ...q, { y: y - 0.5, h: 0.75, t: 0.16, c: '#d6d2c4', k: 'concrete', no: 'd' });
    F.sheer(p, q, y + 0.25, 2.05, GL, 'mesh', { solid: true });
    F.box((p[0] + q[0]) / 2, (p[1] + q[1]) / 2, y + 2.28, 0.05, 0.05, hypot(q[0] - p[0], q[1] - p[1]), '#24523f', {
      k: 5,
      rot: turn(a, b),
    });
    post(a, 2.35, 0.08, '#24523f');
  });
  post(Z, 2.35, 0.08, '#24523f');
  // the low white wall that runs beside the fence on its north side
  {
    const n = [0.312, -0.95],
      P = [
        [0.5, 3.2],
        [1, 1.1],
      ].map(([t, o]) => {
        const p = lerp(N, C, t);
        return [p[0] + n[0] * o, p[1] + n[1] * o];
      }),
      q = lerp(N, C, 0.53);
    along([[q[0] - 0.2, q[1] - 0.6], P[0], P[1]], 4, (a, b) => {
      const y = min(g(...a), g(...b));
      F.wall(...L(...a), ...L(...b), { y: y - 0.5, h: 1.4, t: 0.2, c: WHITE, k: 'concrete' });
    });
  }
  {
    const p = lerp(C, Z, 0.93),
      q = L(...p);
    F.unsure('Hockey ground fence: its south end and its own gate were never in view', ...q, g(...p) + 1.6);
  }
  // Main Gate Road: dark stone wall with green mesh on top; the side gate of the New SAC in it
  const d = [0.925, 0.38],
    o = [0.38, -0.925],
    G = [-93, -51.05],
    at = (t, q) => [G[0] + d[0] * t + o[0] * q, G[1] + d[1] * t + o[1] * q],
    stone = (a, b) => {
      const y = min(g(...a), g(...b)),
        p = L(...a),
        q = L(...b),
        r = turn(a, b);
      F.wall(...p, ...q, { y: y - 0.5, h: 1.35, t: 0.34, c: '#5f584a', k: 'rock' });
      F.sheer(p, q, y + 0.85, 1.5, '#4f8067', 'mesh', { solid: true });
      F.box((p[0] + q[0]) / 2, (p[1] + q[1]) / 2, y + 2.33, 0.045, 0.045, hypot(q[0] - p[0], q[1] - p[1]), '#4f8067', { k: 5, rot: r });
      post(a, 2.4, 0.07, '#3f6b55');
    };
  along([NF[0], at(-2.1, 0)], 5.6, stone);
  along([at(2.1, 0), [-90.6, -50.05], NF[2], NF[3]], 5.6, stone);
  for (const s of [-1, 1]) {
    const p = at(s * 2.1, 0),
      y = g(...p);
    F.box(...L(...p), y - 0.5, 0.3, 3.1, 0.3, '#8b8576', { k: 'concrete', rot: turn(NF[0], NF[1]), solid: true, no: 'd' });
    const a = at(s * 1.92, 0.1),
      b = at(s * 1.98, 2),
      A = L(...a),
      B = L(...b),
      yy = min(g(...a), g(...b)),
      r = turn(a, b);
    F.sheer(A, B, yy + 0.12, 1.9, '#3f8f72', 'bars', { solid: true });
    for (const e of [0.1, 1, 1.98]) F.box((A[0] + B[0]) / 2, (A[1] + B[1]) / 2, yy + e, 0.05, 0.06, 1.9, '#3f8f72', { k: 5, rot: r });
    for (const q of [A, B]) F.box(...q, yy + 0.05, 0.06, 2, 0.06, '#3f8f72', { k: 5 });
  }
  patch(F, [at(-2, -3), at(2, -3), at(2, 7), at(-2, 7)], '#57585b', L, g);
  patch(F, [at(2, -3), at(9, -3), at(9, -0.5), at(2, -0.5)], '#8f5a48', L, g, 'paver');
  F.unsure(
    'Side gate of the New SAC: seen in 2013 only and shut then, here it stands open',
    ...L(...at(1.6, 0.4)),
    g(...at(1.6, 0.4)) + 1.9,
  );
  // the corner at Lakeside Road: the wall turns, then a wide blue-grey gate
  {
    const a = NF[0],
      b = [-261.4, -127.4],
      c = [-265, -132.1];
    along([a, b], 3.6, stone);
    const y = min(g(...b), g(...c)),
      p = L(...b),
      q = L(...c),
      r = turn(b, c),
      l = hypot(q[0] - p[0], q[1] - p[1]);
    F.sheer(p, q, y + 0.1, 2.1, '#5f7f8c', 'bars', { solid: true });
    for (const e of [0.1, 1.1, 2.15]) F.box((p[0] + q[0]) / 2, (p[1] + q[1]) / 2, y + e, 0.06, 0.07, l, '#5f7f8c', { k: 5, rot: r });
    for (const e of [p, q]) F.box(...e, y - 0.5, 0.3, 3, 0.3, '#7d776a', { k: 'concrete', rot: r, no: 'd', solid: true });
    F.unsure('West edge of the grounds beyond this gate: no picture, so no fence is built there', ...q, y + 1.9);
  }
}
// ================================================================ Student Activity Centre-3: outside only, on top of the ordinary box
function sac3(F) {
  const H = 28.8,
    L = (x, z) => F.local(x, z),
    a = [91.1, -146.1],
    b = [82.4, -121.9],
    n = [0.94, 0.34];
  for (let i = 0; i < 7; i++) {
    const p = lerp(a, b, 0.3 + i * 0.105);
    F.box(...L(p[0] + n[0] * 2.6, p[1] + n[1] * 2.6), H, 1.7, 1.5, 1.7, i % 3 ? '#d5d7d4' : '#8f9698', { rot: -20 });
  }
  F.box(...L(97, -139.6), H, 7, 2.9, 6, '#e4e2da', { k: 'concrete', rot: -20 });
  F.unsure('SAC-3: front, height and windows are estimated from the air. Inside not built', ...L(80.6, -120), 2.2);
}
// ================================================================ the bank under its long blue sign, and the way in from Swimming Pool Road
const FB = frame(...FS.to(34, -58), FS.yaw);
function bank(F) {
  const q = (u, v) => [u - 34, v + 58],
    g = (u, v) => {
      const [x, z] = F.uv(...q(u, v));
      return ground(x, z) + 0.03 - F.y;
    },
    CR = '#ded2b8',
    FL = 1.5,
    GRN = '#9fc7ad';
  F.mass(
    [
      [7.5, -64],
      [23.5, -65],
      [25, -54.2],
      [8.6, -53.4],
    ].map((p) => q(...p)),
    -1.5,
    4.75,
    { style: 'plain', c: '#dedacd', parapet: 0.4, fh: 3.6 },
  );
  F.on(...q(24.3, -59.6), 0, 97.9);
  F.box(0, 0.62, 3.85, 11.8, 1.1, 1.5, '#2323c8', { kb: 0, cb: '#cfcdc4' });
  F.sign('STATE BANK OF INDIA', -2.6, 1.385, 4.28, 5, 0.46, 0, { bg: '#2323c8', fg: '#f2f2f4', board: false });
  F.sign('I. I. T. POWAI BRANCH', 2.9, 1.385, 4.05, 4.6, 0.4, 0, { bg: '#2323c8', fg: '#f2f2f4', board: false });
  for (const u of [-5.1, -0.25, 5.1]) F.col(u, 0.1, FL, 3.85, { w: 0.4, c: '#8d8b84', k: 'concrete' });
  F.box(-2.65, 0.05, FL, 4, 2.45, 0.05, '#20272a');
  F.box(-2.65, 0.08, FL + 1.95, 4, 0.5, 0.06, '#8a8a3c', { k: 'sheet' });
  F.box(2.4, 0.08, FL, 4, 2.45, 0.06, '#8a8a3c', { k: 'sheet' });
  F.slab(-5.45, 0, 5.45, 2.3, FL, { t: 3, k: 'tile', c: '#c9a887', edge: CR, no: 'd' });
  F.stair(-2.65, 7.5, 'N', 4, 5.2, 1.12, FL, { rise: 0.06, k: 'tile', c: '#c9a887', foot: 2.6 });
  F.wall(-4.95, 0.2, -4.95, 7.5, { y: -1.5, h: 4, t: 0.3, c: CR, k: 'concrete' });
  F.box(-0.35, 4.9, -1.5, 0.6, 3.7, 5.2, CR, { k: 'concrete', solid: true, block: true, ct: '#4d6b33', kt: 'leaf', no: 'd' });
  F.rail(
    [
      [0.1, 2.22],
      [5.36, 2.22],
      [5.36, 1.75],
    ],
    FL,
    { h: 1, style: 'pipe', c: '#d9b13a', pipes: [0.5] },
  );
  F.rail(
    [
      [5.36, 0.35],
      [5.36, 0.1],
    ],
    FL,
    { h: 1, style: 'pipe', c: '#d9b13a', pipes: [0.5] },
  );
  F.stair(8.3, 1.05, 'W', 1.3, 2.85, 0, FL, { k: 'concrete', c: '#a59c8d', foot: 0.6, rail: 'both', rc: '#26292b' });
  F.unsure('Bank inside: not seen. Which side of this block it faces is a guess', -2.65, 2.6, FL + 1.7);
  F.off();
  // paved way down from the footpath, pale green rail on its north side and on along the footpath
  const top = g(50.8, -58.9) + 0.1,
    a = [31.9, -58],
    b = [50.8, -58.9],
    l = hypot(b[0] - a[0], b[1] - a[1]);
  F.stair(...q(...a), atan2(b[0] - a[0], b[1] - a[1]) * DEG, 3.6, l, 1.1, top, {
    rise: 0.07,
    k: 'paver',
    c: '#a89c8a',
    foot: 1.5,
    rail: 'L',
    rc: GRN,
  });
  F.deck(
    [
      [30.2, -60],
      [32, -59.9],
      [32, -56],
      [29.8, -56],
    ].map((p) => q(...p)),
    1.12,
    { k: 'paver', c: '#a89c8a', t: 2, no: 'd' },
  );
  for (let v = -61; v > -73; v -= 2) {
    const u = (e) => 50.9 + (e + 61) * 0.06;
    F.rail([q(u(v), v), q(u(v - 2), v - 2)], min(g(u(v), v), g(u(v - 2), v - 2)), { h: 0.95, style: 'pipe', c: GRN, pipes: [0.5] });
  }
  // broad steps between low stone stubs, a white gatehouse open to both sides, plain steps down behind it
  const r = g(51.3, -52.6) + 0.1,
    t = r + 0.8,
    e = g(40.5, -52.6),
    L = ((t - e) / 0.16) * 0.3;
  F.stair(...q(51.2, -52.6), 'W', 3.5, 1.7, r, t, { rise: 0.16, k: 'stone', c: '#8a8072', foot: 1 });
  for (const s of [-1, 1])
    F.box(...q(50.4, -52.6 + s * 2.05), r - 1, 1.9, 1.95, 0.5, '#7d7263', { k: 'rock', solid: true, block: true, no: 'd' });
  F.deck(
    [
      [43.2, -55],
      [49.6, -55],
      [49.6, -50.2],
      [43.2, -50.2],
    ].map((p) => q(...p)),
    t,
    { k: 'stone', c: '#8d8577', t: 3.2, no: 'd', edge: '#7d7263' },
  );
  for (const s of [-1, 1]) F.wall(...q(44.6, -52.6 + s * 2), ...q(47.8, -52.6 + s * 2), { y: t, h: 2.75, t: 0.2, c: '#efede6' });
  F.slab(...q(44.3, -54.9), ...q(48.2, -50.3), t + 2.95, { t: 0.22, k: 'concrete', c: '#d9d5ca', edge: '#efede6', walk: false });
  for (const u of [44.7, 47.7]) F.box(...q(u, -52.6), t + 2.4, 0.18, 0.4, 4.2, '#efede6');
  F.stair(...q(43.2 - L, -52.6), 'E', 2.4, L, e, t, { k: 'concrete', c: '#a59c8d', foot: 1 });
  for (const s of [-1, 1])
    F.rail([q(43.3, -52.6 + s * 1.3), q(43.3, -52.6 + s * 2.35)], t, { h: 0.95, style: 'pipe', c: GRN, pipes: [0.5] });
  F.unsure('Road entrance with the white gatehouse: seen in Dec 2016, may be gone today', ...q(48.9, -51.2), t + 1.7);
  F.unsure('What lies behind the gatehouse was hidden by trees: plain steps built', ...q(42.6, -51.8), t + 1.4);
}
// ================================================================ out on the grounds: hoops, masts, low wall, road wall with the two brown gates
function grounds(F) {
  const g = (x, z) => ground(x, z) + 0.03 - F.y,
    L = (x, z) => F.local(x, z);
  for (const [x, z, a, b] of [
    [-45.3, -82.5, -55.2, -50.1],
    [-55.2, -50.1, -45.3, -82.5],
    [-34.9, -44, -25, -76.4],
    [-25, -76.4, -34.9, -44],
  ]) {
    const l = hypot(a - x, b - z),
      dx = (a - x) / l,
      dz = (b - z) / l,
      p = (t) => L(x + dx * t, z + dz * t),
      y = g(x, z),
      r = atan2(dx, dz) * DEG;
    F.col(...p(-0.9), y - 0.4, 3.4, { w: 0.2, c: '#d9cba6', k: 'metal' });
    F.box(...p(-0.2), y + 2.95, 0.14, 0.14, 1.7, '#d9cba6', { k: 5, rot: r });
    F.box(...p(0.7), y + 2.75, 1.8, 1.08, 0.06, '#dfe2e0', { rot: r });
    F.detail(() => {
      F.box(...p(0.735), y + 2.95, 0.6, 0.45, 0.02, '#8f3b2c', { rot: r });
      F.box(...p(0.735), y + 2.99, 0.52, 0.37, 0.03, '#dfe2e0', { rot: r });
      for (const q of [0.77, 1.2]) F.box(...p(q), y + 3.03, 0.46, 0.03, 0.03, '#c4502c', { k: 5, rot: r });
      for (const s of [-1, 1]) {
        const w = p(0.98);
        F.box(w[0] + cos(r / DEG) * 0.22 * s, w[1] - sin(r / DEG) * 0.22 * s, y + 3.03, 0.03, 0.03, 0.45, '#c4502c', { k: 5, rot: r });
      }
    });
  }
  for (const [x, z, t] of [
    [-57.5, -88, 20],
    [-69, -51, 70],
    [-11.5, -74.5, -60],
    [-22, -37.5, 200],
    [15.5, -137, 120],
    [74.5, -115.5, 60],
  ])
    mast(F, ...L(x, z), g(x, z), 15, t);
  // white low wall between the hockey ground and the cricket side, with one gap to walk through at the court's north end
  {
    const a = [12.4, -133.9],
      b = [-21, -35.4],
      n = 20,
      T = (t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
    for (let i = 0; i < n; i++) {
      if (i === 11) continue;
      const p = T(i / n),
        q = T((i + 1) / n),
        y = min(g(...p), g(...q));
      F.wall(...L(...p), ...L(...q), { y: y - 0.5, h: 1.5, t: 0.24, c: WHITE, k: 'concrete' });
    }
  }
  // blue steel benches near the New SAC
  for (let i = 0; i < 3; i++) {
    const X = -62 - i * 4.6,
      Z = -93 - i * 1.8,
      [u, v] = L(X, Z),
      y = g(X, Z);
    for (let k = 0; k < 3; k++) {
      const p = [u + k * 0.27, v - k * 0.7];
      F.box(...p, y + 0.42 + k * 0.42, 4.2, 0.06, 0.34, '#3f6f97', { k: 5, rot: -21, solid: !k });
      for (const s of [-1.9, 0, 1.9])
        F.box(p[0] + s * cos(21 / DEG), p[1] + s * sin(21 / DEG), y - 0.2, 0.06, 0.62 + k * 0.42, 0.06, '#355d80', { k: 5 });
    }
  }
  // wall along Hostel Road north of the pool, two shut gates with a panel between them (June 2013)
  {
    const rz = (x) => -307.3 + (x + 47.1) * 0.0576 + 7.5,
      B = -27,
      run = (s, e, gate) => {
        const p = [B + s, rz(B + s)],
          q = [B + e, rz(B + e)],
          y = g((p[0] + q[0]) / 2, (p[1] + q[1]) / 2),
          a = L(...p),
          b = L(...q);
        if (!gate) return panelWall(F, a, b, y - 1.2, 3.3);
        const r = atan2(b[0] - a[0], b[1] - a[1]) * DEG,
          m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
        F.box(...m, y - 0.6, 0.08, 2.4, e - s, '#6e3f2c', { k: 'sheet', rot: r, solid: true, block: true });
        F.detail(() => {
          for (let i = 0; i < 7; i++) F.box(...lerp(a, b, (i + 0.5) / 7), y - 0.5, 0.14, 2.2, 0.05, '#54301f', { k: 5, rot: r });
        });
        return [...m, y];
      };
    for (let i = 0; i < 20; i++) if (i < 7 || i > 9) run(i * 3.3, i * 3.3 + 3.3);
    run(23.1, 25.1);
    run(26.7, 29.4);
    run(31, 33);
    const m = run(25.1, 26.7, 1);
    run(29.4, 31, 1);
    F.unsure('What lies behind the two road gates: only seen shut, from the road in 2013', m[0], m[1] - 1, m[2] + 1.6);
    patch(
      F,
      [
        [B + 23.4, rz(B + 23.4) - 4.6],
        [B + 33.4, rz(B + 33.4) - 4.6],
        [B + 31.6, rz(B + 31.6) - 0.2],
        [B + 24.6, rz(B + 24.6) - 0.2],
      ],
      '#55565a',
      L,
      g,
    );
  }
}
// ================================================================ New SAC: the ordinary box stays shut, its real front goes on top
function newsac(F) {
  const L = 63.6,
    H = 14.6,
    CR = '#e8dfc6'; // u from the west corner to the east corner, outside is -v
  for (let i = 0; i <= 20; i++) F.box((i * L) / 20, -0.3, -1, 0.5, H + 1, 0.7, CR, { no: 'd' });
  for (const y of [3.5, 7.2, 10.9, H - 0.2]) F.box(L / 2, -0.42, y, L + 0.4, 0.45, 0.95, CR);
  const P = (a, b, y, h, c) => {
    F.box(((a + b) / 2) * L, -0.92, y, (b - a) * L, h, 0.1, c, { k: 'metal' });
    F.detail(() => {
      for (let t = a * L + 1.6; t < b * L; t += 1.6) F.box(t, -0.99, y, 0.06, h, 0.06, '#9fb3b0', { k: 5 });
      for (let e = y + 1.2; e < y + h; e += 1.2) F.box(((a + b) / 2) * L, -0.99, e, (b - a) * L, 0.05, 0.05, '#9fb3b0', { k: 5 });
    });
  };
  P(0.56, 0.99, 3.9, 7.1, '#24474c');
  P(0.42, 0.54, 0.4, 10.6, '#2c6a5e');
  const Q = ['#e2553f', '#2f9fc0', '#f0b13a', '#6a4fa0', '#4fae62', '#e7e3d6'];
  for (let i = 0; i < 22; i++) F.box((0.57 + i * 0.019) * L, -0.74, 0.3 + (i % 3) * 0.25, 1.24, 2.4 - (i % 2) * 0.5, 0.08, Q[(i * 5) % 6]);
  // barrel roof
  const W = 23.6,
    n = 10,
    arch = (t) => H + 0.6 + 3.4 * (1 - (2 * t - 1) ** 2);
  for (let i = 0; i < n; i++) {
    const a = i / n,
      b = (i + 1) / n,
      l = hypot(W / n, arch(b) - arch(a));
    F.quad(
      [
        [-1, arch(a), a * W - 0.6],
        [L + 1, arch(a), a * W - 0.6],
        [L + 1, arch(b), b * W - 0.6],
        [-1, arch(b), b * W - 0.6],
      ],
      [0, W / n / l, -(arch(b) - arch(a)) / l],
      i < 5 && i > 1 ? '#5d7390' : '#8a97a6',
      17,
      [
        [0, i * l],
        [L, i * l],
        [L, i * l + l],
        [0, i * l + l],
      ],
    );
    for (const u of [-1, L + 1])
      F.quad(
        [
          [u, H, a * W - 0.6],
          [u, H, b * W - 0.6],
          [u, arch(b), b * W - 0.6],
          [u, arch(a), a * W - 0.6],
        ],
        [u > 0 ? 1 : -1, 0, 0],
        '#d8d2c2',
        0,
        [
          [0, 0],
          [1, 0],
          [1, 1],
          [0, 1],
        ],
      );
  }
  // blue sheet shed at the west end
  for (const u of [-7.4, -1.6]) for (const v of [-1.4, 4]) F.col(u, v, -1, 3.8, { w: 0.12, c: '#5c6266', k: 'metal' });
  F.box(-4.5, 1.3, 2.8, 6.6, 0.1, 6.2, '#2f6fb5', { k: 'sheet' });
  F.unsure('New SAC: 3 squash courts, gym, yoga; staff recreation on floor 4. No plan, not built', L * 0.48, -3, 1.6);
  const [x, z] = F.uv(L * 0.55, -16);
  F.arrive('New SAC (New Gymkhana)', L * 0.55, -16, ground(x, z) + 0.16 - F.y, 'S');
}

// ---------------------------------------------------------------- levels, trees, order
const pt = (x, z, y) => ({ ring: [x - 1, z - 1, x + 1, z - 1, x + 1, z + 1, x - 1, z + 1], y, tight: true }),
  PADS = [
    { b: 343, y: YS },
    {
      ring: FS.ring([
        [-69, -3],
        [-37, -3],
        [-37, 29],
        [-61, 26],
        [-70, 14],
      ]),
      y: YS,
    },
  ];
for (const x of [-70, -60, -50, -40, -30]) for (const z of [-290, -280, -270, -260, -250, -240]) PADS.push(pt(x, z, 45));
for (const x of [-60, -50, -40, -30]) PADS.push(pt(x, -230, 44.6));
for (const x of [-20, -10, 0, 10])
  for (const z of [-290, -280, -270, -260, -250, -240, -230]) PADS.push(pt(x, z, x === 10 && z === -230 ? 44.5 : 42.6));
for (const [x, z, y] of [
  [20, -290, 42.6],
  [20, -280, 42.6],
  [20, -270, 42.6],
  [20, -260, 44],
  [20, -250, 44.4],
  [20, -240, 44.6],
  [20, -230, 44.7],
  [30, -290, 44.5],
  [30, -280, 44.2],
  [30, -270, 44.2],
  [30, -260, 44.9],
  [30, -250, 44.8],
  [40, -290, 47.3],
  [40, -280, 46.4],
  [40, -270, 45.9],
  [10, -220, 44.7],
  [10, -210, 44.5],
  [20, -220, 44.7],
  [20, -210, 44.6],
  [70, -240, YS],
  [80, -240, YS],
  [70, -250, YS],
  [80, -250, YS],
  [90, -250, YS],
  [80, -260, 45],
  [150, -230, 47.8],
])
  PADS.push(pt(x, z, y));
const N1 = [-135.3, -104.4],
  N2 = [-75.9, -81.6];
export default {
  get pads() {
    own();
    return PADS;
  },
  looks: {
    343: { n: 'Old SAC (Students’ Activity Centre)' },
    297: { n: 'Student Activity Centre-3', h: 28.8, col: '#d9d7cf', rcol: '#eae8e1', style: 0 },
    295: { n: 'New SAC (New Gymkhana)', h: 14.6, col: '#e8dfc6', trim: '#d3c9ae', plinth: '#a59c8d', rcol: '#8a97a6', style: 3 },
  },
  clear: [
    FP.ring([
      [9.2, 42.8],
      [16.2, 35.4],
      [25, 36.6],
      [25, 42],
      [18.6, 49],
      [9.2, 49],
    ]),
    FP.ring([
      [-25, -32],
      [31, -32],
      [31, -9],
      [16, -6],
      [16, 34],
      [9.2, 42.6],
      [9.2, 50],
      [-9.8, 50],
      [-25, 26],
    ]),
    FS.ring([
      [24.5, -66],
      [34, -65],
      [34, -53.6],
      [25, -53.6],
    ]),
    FS.ring([
      [30, -61],
      [51.5, -61.4],
      [51.5, -56.4],
      [30, -55.6],
    ]),
    FS.ring([
      [36.5, -55.2],
      [51.6, -55.2],
      [51.6, -50],
      [36.5, -50],
    ]),
    FH.ring([
      [-25, -36],
      [24, -36],
      [24, 41],
      [-1, 42],
      [-1, 50],
      [-17, 50],
      [-17, 42],
      [-25, 41],
    ]),
    FS.ring([
      [-71, -19],
      [-37, -20],
      [-37, 34],
      [-60, 32],
      [-72, 20],
    ]),
    FS.ring([
      [-37, -57],
      [-20, -57],
      [14, -53],
      [14, 34],
      [-37, 34],
    ]),
    FS.ring([
      [-77, -54],
      [-73, -54],
      [-69, -17],
      [-69, 10],
      [-73, 20],
      [-84, 21],
      [-84, 9],
      [-74, 8],
      [-74, -17],
    ]),
    FS.ring([
      [13, -22],
      [26, -22],
      [26, 34],
      [13, 34],
    ]),
    FS.ring(SQ),
  ],
  cuts: [
    [-30, -302, 42, -298, 42, -290, -30, -294],
    ...[0, 1, 2].map((i) => {
      const a = NF[i],
        b = NF[i + 1],
        l = hypot(b[0] - a[0], b[1] - a[1]),
        x = ((b[1] - a[1]) / l) * 1.6,
        z = (-(b[0] - a[0]) / l) * 1.6,
        s = ((b[0] - a[0]) / l) * 2,
        t = ((b[1] - a[1]) / l) * 2;
      return [a[0] + x - s, a[1] + z - t, b[0] + x + s, b[1] + z + t, b[0] - x + s, b[1] - z + t, a[0] - x - s, a[1] - z - t];
    }),
  ],
  parts: [
    { id: 'pool', name: 'Swimming Pool', b: -1, x: FP.x, z: FP.z, yaw: FP.yaw, y: YP, size: 42, build: pool },
    { id: 'badminton', name: 'Indoor Badminton Court', b: -1, x: FH.x, z: FH.z, yaw: FH.yaw, y: YP, size: 42, build: hall },
    { id: 'oat', name: 'Open Air Theatre', b: 343, x: FS.x, z: FS.z, yaw: FS.yaw, y: YS, size: 75, build: theatre },
    { id: 'sac', name: "Students' Activity Centre", b: 343, x: FS.x, z: FS.z, yaw: FS.yaw, y: YS, size: 55, build: sac },
    { id: 'grounds', name: 'Gymkhana grounds', b: -1, x: -10, z: -150, yaw: 0, y: 40, size: 130, build: grounds },
    { id: 'gymfence', name: 'Gymkhana fences', b: -1, x: -95, z: -55, yaw: 0, y: 42, size: 185, build: fences },
    { id: 'sac3', name: 'Student Activity Centre-3', b: -1, x: 97, z: -128, yaw: 0, y: 46.8, size: 45, build: sac3 },
    { id: 'bank', name: 'Bank and road entrance', b: -1, x: FB.x, z: FB.z, yaw: FB.yaw, y: YS, size: 45, build: bank },
    {
      id: 'newsac',
      name: 'New SAC',
      b: -1,
      x: N1[0],
      z: N1[1],
      yaw: atan2(-(N2[1] - N1[1]), N2[0] - N1[0]) * DEG,
      y: 41.6,
      size: 60,
      build: newsac,
    },
  ],
};
