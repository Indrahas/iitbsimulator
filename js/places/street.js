// Gates and hostels: Main Gate (2), Lake Side Gate (3), Market Gate (Hostels 10 to 14 are in hostc.js, which shares the helpers below),
// the marks of Hostels 2, 5, 6, 7, 8, 18, 21, the motto arch, a direction board and the guard hut.
import { ground } from '../core.js';
const { sin, cos, atan2, hypot, PI, abs, sqrt, round, min, max } = Math,
  DEG = 180 / PI;
// ---- helpers
const yawTo = (x0, z0, x1, z1) => atan2(-(z1 - z0), x1 - x0) * DEG; // u runs from the first map point to the second, +v is on its right
const face_ = (dx, dz) => atan2(dx, dz) * DEG; // direction that looks along (dx,dz)
const G = (F, u, v) => {
  const [x, z] = F.uv(u, v);
  return ground(x, z) - F.y + 0.02;
}; // real ground at a point, as a height in the frame
// a flat disc (eight sides) or oval on a wall facing dir
function disc(F, u, v, y, dir, r, c, off = 0.03, k = 0, ry = r) {
  const a = dir / DEG,
    s = sin(a),
    e = cos(a),
    g = 0.414,
    P = (p, q) => [u + e * p * r + s * off, y + q * ry, v - s * p * r + e * off],
    Q = (l) =>
      F.quad(
        l.map((q) => P(...q)),
        [s, 0, e],
        c,
        k,
        l.map((q) => [q[0] * r, q[1] * ry + 9]),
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
// a flat ribbon from A to B ([u,y,v]) on a surface with normal n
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
// a roof bent across u, running along v from v0 to v1. y: height of its lower edges, rise: how much higher the middle is
function vault(F, uc, w, v0, v1, y, rise, c, o = {}) {
  const n = o.n || 6,
    t = o.t || 0.22,
    X = (i) => uc - w / 2 + (w * i) / n,
    Y = (i) => y + rise * (1 - ((2 * i) / n - 1) ** 2),
    u_ = o.under || '#4f7f80';
  for (let i = 0; i < n; i++) {
    const a = X(i),
      b = X(i + 1),
      p = Y(i),
      q = Y(i + 1),
      l = hypot(b - a, q - p),
      N = [-(q - p) / l, (b - a) / l, 0],
      T = [
        [a, v0],
        [b, v0],
        [b, v1],
        [a, v1],
      ];
    F.quad(
      [
        [a, p, v0],
        [b, q, v0],
        [b, q, v1],
        [a, p, v1],
      ],
      N,
      c,
      o.k ?? 17,
      T,
    );
    F.quad(
      [
        [a, p - t, v0],
        [b, q - t, v0],
        [b, q - t, v1],
        [a, p - t, v1],
      ],
      [-N[0], -N[1], 0],
      u_,
      5,
      T,
    );
    for (const [v, s] of [
      [v0, v0 < v1 ? -1 : 1],
      [v1, v0 < v1 ? 1 : -1],
    ])
      F.quad(
        [
          [a, p - t, v],
          [b, q - t, v],
          [b, q, v],
          [a, p, v],
        ],
        [0, 0, s],
        c,
        5,
        T,
      );
  }
  for (const [u, s] of [
    [X(0), -1],
    [X(n), 1],
  ])
    F.quad(
      [
        [u, y - t, v0],
        [u, y - t, v1],
        [u, y, v1],
        [u, y, v0],
      ],
      [s, 0, 0],
      c,
      5,
      [
        [0, 0],
        [1, 0],
        [1, t],
        [0, t],
      ],
    );
}
const stop = (F, u, v, y, w, h, d, rot = 0) => F.box(u, v, y, w, h, d, '#fff', { rot, solid: true, block: true, no: 'udnsew' }); // feet and camera stop here; it is drawn by something else
const col4 = (F, L, y, h, o) => {
  for (const [u, v] of L) {
    const g = min(0, G(F, u, v) - y) - 0.4;
    F.col(u, v, y + g, h - g, o);
  }
};
// striped pole standing up: an open barrier
function barrier(F, u, v, L = 4.6) {
  const y = G(F, u, v);
  F.box(u, v, y - 0.2, 0.34, 1.3, 0.34, '#d8b21e', { solid: true });
  F.box(u, v, y + 1.1, 0.36, 0.12, 0.36, '#2b2b2b');
  for (let i = 0; i < 6; i++)
    F.box(u + 0.03 * i + 0.02, v, y + 1 + (L * i) / 6, 0.09, L / 6, 0.09, i % 2 ? '#e9e6dc' : '#b3261e', { k: 5, no: 'ud' });
}
function rick(F, u, v, dir, c = '#d8a91a') {
  const y = G(F, u, v);
  F.on(u, v, y, dir);
  F.detail(() => {
    F.box(0, -0.2, 0.32, 1.3, 0.55, 2.0, '#1d1f1e', { k: 5 });
    F.box(0, 1.0, 0.32, 0.9, 0.75, 0.5, c, { k: 5 });
    F.box(0, -1.12, 0.45, 1.3, 1.1, 0.1, c, { k: 5 });
    F.box(0, -0.25, 1.72, 1.34, 0.07, 2.1, c, { k: 10 });
    for (const s of [-1, 1]) {
      F.box(s * 0.62, 0.72, 0.85, 0.05, 0.9, 0.05, '#1d1f1e', { k: 5, no: 'ud' });
      F.box(s * 0.55, -0.75, 0.02, 0.12, 0.42, 0.42, '#161616');
      F.box(s * 0.64, -0.2, 0.86, 0.03, 0.12, 2, c, { k: 5 });
    }
    F.box(0, 1.1, 0.02, 0.12, 0.42, 0.42, '#161616');
    F.box(0, 0.98, 1.1, 1.15, 0.62, 0.04, '#7d8f92', { k: 5 });
    F.box(0, -0.7, 0.75, 1.15, 0.5, 0.12, '#5a2a22', { k: 10 });
  });
  stop(F, 0, 0, 0, 1.35, 1.7, 2.6);
  F.off();
}
function wheel(F, v, d) {
  const s = d > 0 ? 1 : -1,
    x = 0.02 * s;
  disc(F, 0, v, 0.33, 90 * s, 0.3, '#6a6a66', 0.02, 12);
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * 2 * PI,
      b = ((i + 1) / 8) * 2 * PI,
      P = (t, r) => [x + 0.005 * s, 0.33 + sin(t) * r, v + cos(t) * r];
    F.quad([P(a, 0.29), P(b, 0.29), P(b, 0.34), P(a, 0.34)], [s, 0, 0], '#1b1b1b', 0, [
      [0, 9],
      [0.2, 9],
      [0.2, 9.05],
      [0, 9.05],
    ]);
  }
}
function cycles(F, u0, v0, u1, v1, n, yy) {
  F.detail(() => {
    const a = atan2(u1 - u0, v1 - v0) * DEG;
    for (let i = 0; i < n; i++) {
      const f = (i + 0.5) / n,
        u = u0 + (u1 - u0) * f,
        v = v0 + (v1 - v0) * f,
        y = yy ?? G(F, u, v),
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
}
// two gate piers with a leaf standing open at each. The drive runs along v
function gate(F, w, o = {}) {
  const c = o.pier || '#8a8378',
    p = o.pw || 0.5,
    h = o.ph || 1.5;
  for (const s of [-1, 1]) {
    const u = s * (w / 2 + p / 2),
      y = G(F, u, 0);
    F.box(u, 0, y - 0.5, p, h + 0.5, p, c, { k: o.pk || 'rock', solid: true });
    F.box(u, 0, y + h, p + 0.12, 0.1, p + 0.12, o.cap || '#b9b2a4', { k: 3 });
    const L = w / 2 - 0.1,
      uu = s * (w / 2 + 0.02);
    if (o.leaf !== 0) {
      F.box(uu, -L / 2 - 0.1, y + 0.12, 0.05, 1.25, L, o.lc || '#2f8f7a', { k: o.lk || 'bars', no: 'ud' });
      F.box(uu, -L / 2 - 0.1, y + 1.35, 0.07, 0.07, L, o.lc || '#2f8f7a', { k: 5 });
      stop(F, uu, -L / 2 - 0.1, y, 0.1, 1.4, L);
    }
  }
}
function board(F, L, u, v, y, w, h, dir, o = {}) {
  const a = dir / DEG,
    s = sin(a),
    e = cos(a);
  if (o.plate !== false) F.box(u - s * 0.03, v - e * 0.03, y - 0.05, w + 0.1, h + 0.1, 0.05, o.rim || '#e6e6de', { rot: dir });
  F.box(u - s * 0.006, v - e * 0.006, y, w, h, 0.03, o.bg || '#1f3f8f', { rot: dir, no: 'n' });
  let t = y + h - (o.top || 0);
  for (const [text, q, k] of L) {
    t -= q;
    F.sign(text, u + s * 0.012, v + e * 0.012, t - 0.04 + q * 0.06, w * (k || 0.95), q * 0.88, dir, {
      bg: o.bg || '#1f3f8f',
      fg: o.fg,
      board: false,
    });
  }
}
// the outer wall between a gate and the place where the engine's wall starts again: a and b on the map, out = side of the road (+1 or -1)
function outer(F, a, b, out) {
  const [p, q] = F.local(...a),
    [r, t] = F.local(...b),
    L = hypot(r - p, t - q),
    n = max(1, round(L / 2.1)),
    l = L / n,
    A = atan2(-(t - q), r - p),
    rot = A * DEG,
    s = sin(A) * out,
    e = cos(A) * out;
  for (let i = 0; i <= n; i++) {
    const u = p + ((r - p) * i) / n,
      v = q + ((t - q) * i) / n,
      y = G(F, u, v);
    F.box(u, v, y - 0.6, 0.16, 4.1, 0.2, '#cfcbc0', { k: 3, rot });
    if (i % 4 === 2) {
      F.box(u + s * 0.13, v + e * 0.13, y + 2.62, 0.55, 0.55, 0.04, '#2f4fa0', { rot });
      F.box(u + s * 0.155, v + e * 0.155, y + 2.78, 0.22, 0.23, 0.03, '#f2f2ee', { rot });
    }
    if (i < n) {
      const U = u + (r - p) / n / 2,
        V = v + (t - q) / n / 2,
        g = G(F, U, V);
      F.box(U, V, g - 1.2, l, 2.4, 0.26, '#d9cdb4', { k: 3, rot });
      for (const f of [1, -1]) {
        const c = cos(A),
          d = sin(A),
          P = (t, y) => [U + t * c * f + d * 0.035 * f, y, V - t * d * f + c * 0.035 * f];
        F.quad([P(-l / 2, g + 1.2), P(l / 2, g + 1.2), P(l / 2, g + 3.45), P(-l / 2, g + 3.45)], [d * f, 0, c * f], '#a3a099', 17, [
          [0, 0],
          [0, l],
          [2.25, l],
          [2.25, 0],
        ]);
      }
      F.box(U + s * 0.08, V + e * 0.08, g + 3.45, l, 0.25, 0.1, '#a9a79f', { k: 3, rot });
      stop(F, U, V, g - 0.5, l + 0.05, 4.2, 0.3, rot);
    }
  }
}
// marks on a flat hostel wall whose foot line runs along u at v = 0, outside is +v
const plate = (F, u0, u1, y0, y1, c, off = 0.04, k = 0) =>
  F.quad(
    [
      [u0, y0, off],
      [u1, y0, off],
      [u1, y1, off],
      [u0, y1, off],
    ],
    [0, 0, 1],
    c,
    k,
    [
      [0, 9],
      [u1 - u0, 9],
      [u1 - u0, 9 + y1 - y0],
      [0, 9 + y1 - y0],
    ],
  );
const LOUV = '#8e8a88',
  RED = '#d9481f',
  YEL = '#edc624';
function h18(F, L, s0) {
  const H = 33.5,
    fh = 3.35,
    nb = 30,
    bw = L / nb,
    U = (i) => -L / 2 + i * bw;
  plate(F, -L / 2 + 1, L / 2 - 1, 0.6, 3.1, '#26343c', 0.06, 5);
  for (let i = 0; i <= nb; i += 2) F.box(U(i), 0.12, -0.5, 0.55, 3.8, 0.5, '#eee3d3', { no: 'ud' });
  F.box(0, 0.25, 3.2, L, 0.35, 0.7, '#efe4d4');
  for (const [i, q, c] of [
    [23, 7, RED],
    [25, 6, YEL],
    [20, 4, RED],
    [22, 2, YEL],
    [17, 7, YEL],
    [17, 1, RED],
    [25, 1, RED],
    [10, 7, RED],
    [8, 6, YEL],
    [6, 4, RED],
    [10, 2, YEL],
    [4, 7, YEL],
    [4, 2, RED],
  ]) {
    const u = U(s0 ? nb - 1 - i : i) + bw / 2,
      y = q * fh + 0.35;
    plate(F, u - 1.1, u + 1.1, y, y + 5.9, c, 0.05);
    plate(F, u - 0.2, u + 1.0, y + 0.9, y + 2.3, '#2a3033', 0.08, 5);
    plate(F, u - 0.2, u + 1.0, y + 4.0, y + 5.4, '#2a3033', 0.08, 5);
    for (const s of [-1, 1]) F.box(u + s * 1.18, 0.2, y - 0.1, 0.14, 6.1, 0.42, s < 0 ? c : '#f0e3d2');
    F.box(u, 0.2, y + 5.9, 2.5, 0.14, 0.42, '#f0e3d2');
  }
  plate(F, U(13) - 0.2, U(14) + 0.4, 3.6, H - 0.6, '#7fa3bd', 0.09, 5);
  for (let q = 1; q < 10; q++) strip(F, [U(13) - 0.2, q * fh + 0.2, 0.12], [U(14) + 0.4, q * fh + 0.2, 0.12], 0.1, [0, 0, 1], '#dfe5e6');
  for (const e of [-0.2, 1.75, 3.8]) strip(F, [U(13) + e, 3.6, 0.12], [U(13) + e, H - 0.6, 0.12], 0.1, [0, 0, 1], '#dfe5e6');
  for (const s of [-1, 1]) {
    const u = s * (L / 2 - 4.6);
    plate(F, u - 4.4, u + 4.4, 3.6, H - 0.4, '#c9c2b8', 0.05);
    for (let q = 1; q < 10; q++) F.box(u, 0.3, q * fh + 0.1, 8.8, 0.3, 0.6, '#efe4d4');
    for (let i = 0; i < 13; i++) F.box(u - 4.3 + i * 0.717, 0.72, 3.7, 0.11, H - 4, 0.26, LOUV, { k: 5, no: 'udn' });
  }
}
// ---- people's lines
const say = {
  guard: [
    'ID dikhaiye. Visitor hain toh counter pe entry kijiye. || Valid ID, please. Visitors make an entry at the counter.',
    'Scooter wale bhaiya, helmet! || You on the scooter, helmet!',
    '@7-22 Tum-tum paanch minute mein aayegi. Hamesha paanch minute. || Tum-tum comes in five minutes. It is always five minutes.',
    'Raat gyarah ke baad sab card dikhate hain. Sab matlab sab. || After eleven at night everybody shows a card. Everybody.',
  ],
  rick: [
    'Bol raha hai Hiranandani meter se. Meter se! Powai mein! Gale lagane ka mann kiya. || He says Hiranandani by meter only. By meter! In Powai! I nearly hugged him.',
    'Kanjurmarg station, teen log, ek rickshaw. Physics allow karti hai. || Kanjurmarg station, three of us, one rickshaw. Physics allows it.',
    'Baarish mein metro tak paidal koi nahi jaata. Jaldi aa jana. || In the rains nobody wants to walk to the metro. Get here early.',
  ],
  stu: [
    '@8.2-9 Nau baje quiz hai aur main abhi gate pe hoon. || I have a quiz at nine and I am still at the gate.',
    'Maine bola gate pe milte hain. Woh boli, kaunsa gate? || Meet you at the gate, I said. Which gate, she said.',
    'Rangeen pairon wale palm dikhe, matlab ghar aa gaye. || The palms with the painted feet, that is when you know you are back.',
  ],
};
// ---- frames
const MG = { x: 347, z: 847.3, yaw: 26.2 },
  EAST18 = yawTo(-372.4, -319.8, -354.1, -421.1),
  WEST18 = yawTo(-395.3, -429.9, -413.6, -328.4);
export default {
  pads: [{ ring: [334, 849, 357, 838, 359, 845, 339, 858], y: 51.4 }],
  clear: [
    [326, 836, 366, 828, 371, 866, 341, 872],
    [347, 899.5, 349.6, 896.6, 354, 898.5, 349, 903.5],
    [374, 876, 380, 868, 383, 871, 377, 879],
    [236.5, 521, 244, 521, 244, 533, 236.5, 533],
    [333, 848, 357, 836, 362, 850, 350, 866, 336, 870, 324, 858],
    [-195, 1012, -173, 1012, -173, 1034, -195, 1034],
    [640, 528, 664, 528, 664, 552, 640, 552],
    [424, 18, 436, 18, 437, 50, 425, 50],
    [-622, -248, -610, -248, -610, -238, -622, -238],
    [-53, -323, -41, -323, -41, -314, -53, -314],
    [-47, -362, -35, -362, -35, -348, -47, -348],
    [-862, -182, -828, -182, -828, -152, -862, -152],
  ],
  looks: {
    231: { col: '#e8e0ce', trim: '#cdd8d3', style: 3 },
    232: { col: '#c9dde4', trim: '#f0f0ea', style: 9 },
    241: { col: '#e6ddcb', trim: '#9a7b62', style: 4 },
    242: { col: '#e6ddcb', trim: '#9a7b62', style: 4 },
    243: { col: '#e6ddcb', trim: '#9a7b62', style: 4 },
    244: { col: '#e6ddcb', trim: '#9a7b62', style: 4 },
    245: { col: '#e6ddcb', trim: '#9a7b62', style: 4 },
    246: { col: '#e6ddcb', trim: '#9a7b62', style: 4 },
    247: { col: '#eee3cd', trim: '#d9ccb4', style: 0 },
    248: { h: 33.5, col: '#f0e3d2', trim: '#efe4d4', plinth: '#8e8a88', style: 0 },
    249: { h: 33, col: '#e8ddc8', trim: '#d6c8b0', style: 0 },
    254: { h: 33, col: '#e9dfcc', trim: '#d8ccb6', style: 0 },
    250: { col: '#e6e3d6', trim: '#cdd8d3', style: 3 },
    251: { h: 4, col: '#bcd3cd', trim: '#9fb0b4', style: 9 },
    294: { h: 5, col: '#c3d2cd', trim: '#e6e6de', style: 9 },
    253: { col: '#e8e0ce', trim: '#cdd8d3', style: 3 },
    252: { h: 21, col: '#e9e6de', trim: '#d5d2ca', style: 0 },
    262: { h: 30, col: '#e9e6de', trim: '#d5d2ca', style: 0 },
    263: { h: 27, col: '#e9e6de', trim: '#d5d2ca', style: 0 },
    273: { h: 5, col: '#e9e6de', trim: '#d5d2ca', style: 9 },
    274: { h: 5, col: '#e9e6de', trim: '#d5d2ca', style: 9 },
    // Hostel 5 A (255) and Reading Room 1 (103) are open and live in another file
    256: { h: 10.5, col: '#f1e6c4', trim: '#b5683c', plinth: '#8a4a2c', style: 1 },
    257: { h: 10.5, col: '#f1e6c4', trim: '#b5683c', plinth: '#8a4a2c', style: 1 },
    104: { h: 4.5, col: '#f1e6c4', trim: '#b5683c', style: 9 },
    258: { h: 10.5, col: '#eadfd2', trim: '#c8325a', style: 3 },
    259: { h: 10.5, col: '#eadfd2', trim: '#c8325a', style: 3 },
    260: { h: 10.5, col: '#eadfd2', trim: '#c8325a', style: 3 },
    261: { col: '#eadfd2', trim: '#c8325a', style: 9 },
    264: { col: '#efe9da', trim: '#3f7f76', style: 0 },
    265: { col: '#efe9da', trim: '#3f7f76', style: 0 },
    266: { col: '#efe9da', trim: '#3f7f76', style: 0 },
    267: { col: '#efe9da', trim: '#3f7f76', style: 9 },
    271: { h: 13.5, col: '#e4dccb', trim: '#b9ad98', style: 4 },
    272: { h: 13.5, col: '#e4dccb', trim: '#b9ad98', style: 4 },
  },
  parts: [
    // ==== Main Gate, number 2: one flat roof over both directions, 40 m inside the wall
    {
      id: 'gate2',
      name: 'Main Gate',
      x: MG.x,
      z: MG.z,
      yaw: MG.yaw,
      y: 51.4,
      size: 50,
      build(F) {
        F.deck(
          [
            [-12.4, -3.6],
            [12.3, -3.6],
            [11.5, 2.4],
            [-12.2, 4.6],
          ],
          5.5,
          { t: 0.5, k: 'metal', c: '#6f7a78', edge: '#5f6a68', under: '#d9d6cc', walk: false },
        );
        F.box(0, -3.62, 5.0, 24.6, 0.62, 0.1, '#7d8886', { k: 5 });
        // columns: west of the lane in, on the island, east of the lane out
        col4(
          F,
          [
            [-11.9, -2.7],
            [-11.9, 2.9],
            [-4.6, -2.7],
            [-4.6, 2.7],
            [9.2, -2.7],
            [9.2, 1.7],
          ],
          0,
          5.02,
          { w: 0.36, c: '#c9c5ba', k: 'concrete' },
        );
        for (const u of [-8.3, 5.2]) {
          F.tube(u, 0, 4.98, 'E', { r: 9, p: 1 });
          F.box(u, -3.7, 4.3, 2.6, 0.5, 0.06, '#23479a');
        }
        F.tube(-1.2, 0, 4.98, 'E');
        F.sign('अन्दर  IN', -8.3, 2.9, 4.15, 3.2, 0.7, 'S', { bg: '#23479a' });
        F.sign('बाहर  OUT', 5.2, -3.5, 4.15, 3.2, 0.7, 'N', { bg: '#23479a' });
        F.sign('IIT BOMBAY\nभारतीय प्रौद्योगिकी संस्थान मुंबई', -1.4, 2.62, 4.05, 4.4, 0.8, 'S', { bg: '#e9e4d6', fg: '#23479a' });
        // the island between the lanes: kerb, booth with glass on three sides
        F.slab(-4.95, -3.4, 1.6, 3.4, 0.24, { t: 0.6, k: 'paver', c: '#a79f92', edge: '#cba23a' });
        F.wall(-2.9, -1.5, -2.9, 1.3, { y: 0.24, h: 1, t: 0.1, c: '#e8e2d2' });
        F.wall(-0.5, 1.3, -0.5, -1.5, { y: 0.24, h: 1, t: 0.1, c: '#e8e2d2' });
        F.wall(-2.9, 1.3, -0.5, 1.3, { y: 0.24, h: 1, t: 0.1, c: '#e8e2d2' });
        for (const [p, q] of [
          [-2.9, -1.5],
          [-2.9, 1.3],
          [-0.5, 1.3],
          [-0.5, -1.5],
        ])
          F.box(p, q, 0.24, 0.09, 2.5, 0.09, '#5a6a72', { k: 5 });
        F.pane(-2.9, -1.5, -2.9, 1.3, 1.24, 1.4);
        F.pane(-0.5, 1.3, -0.5, -1.5, 1.24, 1.4);
        F.pane(-2.9, 1.3, -0.5, 1.3, 1.24, 1.4);
        F.box(-1.7, -0.1, 2.7, 2.9, 0.12, 3.3, '#23479a', { k: 5 });
        F.table(-1.7, 0.7, 0.24, 1.8, 0.55);
        F.chair(-1.7, 0.05, 0.24, 'S');
        barrier(F, -4.72, -1.9);
        barrier(F, 1.9, 2.0);
        // people on foot: a metal detector on the west side, then the counter
        const g = G(F, -13, 0);
        F.box(-13.55, 0.4, g, 0.16, 2.3, 0.5, '#d9dcdc', { k: 5, solid: true });
        F.box(-12.35, 0.4, g, 0.16, 2.3, 0.5, '#d9dcdc', { k: 5, solid: true });
        F.box(-12.95, 0.4, g + 2.2, 1.36, 0.22, 0.5, '#3a4146', { k: 5 });
        F.sign('PEDESTRIANS / पैदल', -12.95, 0.68, g + 2.45, 1.7, 0.32, 'S', { bg: '#23479a' });
        F.table(-14.3, -2.6, G(F, -14.3, -2.6), 0.6, 1.5, { c: '#7a6a55' });
        // Security Office
        const R = [
            [325.3, 857],
            [332.3, 853],
            [339.3, 865],
            [332.3, 869],
          ].map((p) => F.local(...p)),
          y0 = min(...R.map((p) => G(F, ...p)));
        F.mass(R, y0 - 0.6, y0 + 3.7, { style: 'plain', c: '#e9dfc8', fh: 3.6, roof: '#b9a68c', parapet: 0.4 });
        {
          const a = R[1],
            b = R[2],
            d = face_(b[1] - a[1], -(b[0] - a[0])),
            M = (f, o = 0) => [a[0] + (b[0] - a[0]) * f + sin(d / DEG) * o, a[1] + (b[1] - a[1]) * f + cos(d / DEG) * o];
          F.sign('SECURITY OFFICE\nसुरक्षा कार्यालय', ...M(0.35, 0.06), y0 + 2.7, 4.2, 0.8, d, { bg: '#23479a' });
          F.box(...M(0.35, 0.05), y0 - 0.3, 1.2, 2.5, 0.12, '#6b4a30', { k: 'wood', rot: d });
          F.box(...M(0.72, 0.05), y0 + 1, 2.2, 1.2, 0.1, '#33424a', { k: 5, rot: d });
          F.box(...M(0.5, 0.7), y0 + 2.55, 9, 0.12, 1.4, '#c9bda6', { rot: d });
        }
        F.person(-1.7, 0.05, 0.24, 'S', 'guard', { say: say.guard });
        F.person(-14.3, 1.5, G(F, -14.3, 1.5), 100, 'guard', {
          say: [
            'Bag table pe rakhiye. Laptop theek hai, nikaalne ki zaroorat nahi. || Bag on the table, please. Laptop is fine, no need to take it out.',
            '@8-20 Conference? Kaunsa department? Yahan professor ka naam likhiye. || Conference? Which department? Write the name of the professor here.',
          ],
        });
        F.person(-14.4, 7.6, G(F, -14.4, 7.6), 'N', 'g', { hub: [-14.4, 8.4], say: [say.stu[1]] });
        F.person(-14.3, 9.2, G(F, -14.3, 9.2), 'S', 'b', { hub: [-14.4, 8.4], say: [say.stu[0], say.stu[2]] });
        F.arrive('IIT Main Gate', -3, 18, G(F, -3, 18), 'N');
      },
    },
    // ==== at the kerb of the main road: the blue pylon, the IN board and the older name board
    {
      id: 'pylon',
      name: 'Main Gate',
      x: 349.8,
      z: 898.4,
      yaw: 42.2,
      y: 48.2,
      size: 30,
      build(F) {
        F.y = ground(F.x, F.z);
        F.box(0, 0, -0.6, 1.3, 0.95, 0.8, '#dedbd2', { k: 3, solid: true });
        F.box(0, 0, 0.3, 0.95, 4, 0.32, '#23479a', { k: 5, solid: true, block: true });
        disc(F, 0, 0.17, 3.75, 0, 0.3, '#f2f1ea', 0.01);
        disc(F, 0, 0.17, 3.75, 0, 0.2, '#23479a', 0.02);
        for (const [t, y, h] of [
          ['भारतीय प्रौद्योगिकी\nसंस्थान मुंबई', 2.86, 0.44],
          ['भारतीय तंत्रज्ञान\nसंस्था मुंबई', 2.4, 0.44],
          ['INDIAN INSTITUTE OF\nTECHNOLOGY BOMBAY', 1.96, 0.42],
        ])
          F.sign(t, 0, 0.18, y, 0.86, h, 'S', { bg: '#23479a', board: false });
        F.sign('2', 0, 0.18, 0.75, 0.7, 1.0, 'S', { bg: '#f4f3ee', fg: '#23479a', board: false });
        F.box(-2.2, 0, -0.6, 1.9, 1.1, 0.5, '#e8e6de', { k: 3, solid: true });
        F.sign('अन्दर\nIN', -2.2, 0.1, 0.52, 1.4, 1.15, 'S', { bg: '#23479a' });
        F.person(-4.4, 0.8, G(F, -4.4, 0.8), 'S', 'b', {
          say: [
            'Board pe 2 likha hai, matlab yeh Gate 2 hai. Phir bhi sab Main Gate bolte hain. || The pylon says 2, so this is Gate 2. Everybody still says Main Gate.',
          ],
        });
      },
    },
    {
      id: 'board0',
      name: 'Main Gate',
      x: 377.4,
      z: 873.1,
      yaw: 48.6,
      y: 48.6,
      size: 30,
      build(F) {
        F.y = ground(F.x, F.z);
        for (const s of [-1, 1]) F.box(s * 1.5, 0, -0.6, 0.14, 2.0, 0.14, '#6b7074', { k: 5, solid: true });
        board(
          F,
          [
            ['भारतीय प्रौद्योगिकी संस्थान मुंबई', 0.72],
            ['INDIAN INSTITUTE OF TECHNOLOGY, BOMBAY', 0.52],
          ],
          0,
          0.08,
          1.0,
          4,
          1.75,
          0,
          { bg: '#24519b', top: 0.22 },
        );
      },
    },
    // ==== Lake Side Gate, number 3
    {
      id: 'gate3',
      name: 'Lake Side Gate',
      x: -183.6,
      z: 1027,
      yaw: 0,
      y: 40.1,
      size: 40,
      build(F) {
        F.y = ground(F.x, F.z) + 0.02;
        const C1 = '#8f8878';
        col4(
          F,
          [
            [-3.42, 0],
            [3.42, 0],
            [-7.6, 0],
            [7.6, 0],
          ],
          0,
          4.62,
          { w: 0.5, c: C1, k: 'concrete' },
        );
        F.box(0, 0, 4.6, 17.2, 0.9, 0.55, C1, { k: 'concrete', block: true, cb: '#4a463e' });
        F.box(0, 0, 5.5, 17.4, 0.08, 0.7, '#4a463e', { k: 3 });
        // the thinner roof further in, over the watchman's cabin
        F.slab(-8.4, -9, -0.9, -3, 5.25, { t: 0.25, k: 'concrete', c: '#b9b6ab', edge: '#c9c6bc', under: '#d9d6cc', walk: false });
        F.slab(-0.9, -9, 3.6, -3, 5.25, { t: 0.25, k: 'concrete', c: '#b9b6ab', edge: '#c9c6bc', under: '#d9d6cc', walk: false });
        col4(
          F,
          [
            [-8.1, -3.4],
            [-8.1, -8.6],
            [3.42, -3.4],
            [3.42, -8.6],
          ],
          0,
          5,
          { w: 0.3, c: '#cfccc2', k: 'concrete' },
        );
        const g = G(F, -6.4, -6);
        F.slab(-7.9, -7.5, -4.9, -4.5, g + 0.16, { t: 0.7, k: 'tile' });
        F.wall(-7.9, -4.5, -7.9, -7.5, { y: g + 0.16, h: 2.6, t: 0.12, c: '#eadfc6' });
        F.wall(-7.9, -7.5, -4.9, -7.5, { y: g + 0.16, h: 2.6, t: 0.12, c: '#eadfc6', holes: [{ at: 0.9, w: 1.1, h: 2.2 }] });
        F.wall(-4.9, -7.5, -4.9, -4.5, { y: g + 0.16, h: 2.6, t: 0.12, c: '#eadfc6', holes: [{ at: 1.5, w: 1.9, y0: 1, h: 1.1 }] });
        F.wall(-4.9, -4.5, -7.9, -4.5, { y: g + 0.16, h: 2.6, t: 0.12, c: '#eadfc6', holes: [{ at: 1.5, w: 1.9, y0: 1, h: 1.1 }] });
        F.slab(-8.1, -7.7, -4.7, -4.3, g + 2.9, { t: 0.14, k: 'concrete', c: '#b9b6ab', walk: false });
        F.tube(-6.4, -6, g + 2.7, 'E');
        F.table(-5.4, -6, g + 0.16, 0.5, 1.6);
        F.chair(-6.1, -6, g + 0.16, 'E');
        F.box(-7, -7.5, g + 0.18, 1.1, 2.18, 0.05, '#3f5f6a', { k: 'sheet' });
        stop(F, -6.4, -6, g - 0.2, 3.1, 3.1, 3.1);
        // two steel leaves folded back, barrier up, boards
        for (const s of [-1, 1]) {
          const u = s * 3.62,
            y = G(F, u, -1.9);
          F.box(u, -1.75, y + 0.1, 0.06, 1.6, 2.9, '#3f4446', { k: 'bars', no: 'ud' });
          F.box(u, -1.75, y + 1.66, 0.08, 0.08, 2.95, '#3f4446', { k: 5 });
          stop(F, u, -1.75, y, 0.1, 1.7, 2.9);
        }
        barrier(F, 3.75, -4.4, 4.4);
        F.sign('3', -5.4, 0.75, G(F, -5.4, 0.8) + 0.25, 1.1, 1.5, 'S', { bg: '#a9cbe0', fg: '#ffffff', rim: '#8fb3c8' });
        board(
          F,
          [
            ['LAKE SIDE GATE', 0.5],
            ['ID cards to be shown at the gate\nSpeed limit 20 km/h', 0.7],
          ],
          5.5,
          0.32,
          1.7,
          2.4,
          1.3,
          0,
          { bg: '#23479a', top: 0.05 },
        );
        for (const q of [4.6, 6.4]) F.box(q, 0.24, G(F, q, 0.24) - 0.3, 0.07, 2.2, 0.07, '#8b9294', { k: 5 });
        F.tube(0, -6, 4.95, 'E', { r: 8 });
        F.tube(-5.4, 0.4, 4.55, 'E');
        F.person(-4.1, -3.6, G(F, -4.1, -3.6), 60, 'guard', {
          say: [
            'Lake side pe shaanti hai. Shaam ko sab ghoomne nikalte hain. || Lake side is quiet. Evening time everybody goes for a walk.',
            'Magar? Lake madhe, ho. Gate var, nahi. || Crocodile? In the lake, yes. At the gate, no.',
            say.guard[3],
          ],
        });
        F.person(5.4, 1.6, G(F, 5.4, 1.6), 'S', 'g', {
          hub: [5.4, 2.5],
          say: ['@9-22 Hum Hiranandani jaa rahe hain, paidal. Coffee peene. || We are walking to the Hiranandani side. Coffee.'],
        });
        F.person(5.6, 3.3, G(F, 5.6, 3.3), 'N', 'b', {
          hub: [5.4, 2.5],
          say: [
            '@14-18.5 Pehle Lakeside Road se sunset, phir dinner. Bas yahi plan hai. || Sunset from Lakeside Road, then dinner. That is the plan.',
          ],
        });
        outer(F, [-192.2, 1026.2], [-216, 1022.4], 1);
        outer(F, [-175, 1027.4], [-156.2, 1029.5], -1);
        F.arrive('Lake Side Gate', 0, -15, G(F, 0, -15), 'S');
      },
    },
    // ==== Market Gate, also called YP Gate: a plain white frame
    {
      id: 'gateY',
      name: 'Market Gate',
      x: 654.6,
      z: 539.8,
      yaw: 50,
      y: 51.9,
      size: 40,
      build(F) {
        F.y = ground(F.x, F.z) + 0.02;
        const W = '#d8d6cc';
        col4(
          F,
          [
            [4.35, 0],
            [-4.35, 0],
            [-10.8, 0],
          ],
          0,
          4.72,
          { w: 0.45, c: W, k: 'concrete' },
        );
        F.box(-3.2, 0, 4.7, 18.2, 0.7, 0.5, W, { k: 'concrete', block: true, cb: '#a8a498' });
        F.box(-7.6, 0.1, G(F, -7.6, 0) + 0.1, 2.2, 1.6, 0.06, '#2f6f64', { k: 'bars', solid: true });
        for (const s of [-1, 1]) {
          const u = s * 4.6,
            y = G(F, u, -2.2);
          F.box(u, -2.2, y + 0.1, 0.06, 1.7, 3.6, '#5a6a66', { k: 'bars', no: 'ud' });
          stop(F, u, -2.2, y, 0.1, 1.8, 3.6);
        }
        F.sign('MARKET GATE', -7.6, 0.32, 3.2, 3, 0.5, 'S', { bg: '#e9e6da', fg: '#23479a' });
        F.tube(0, 0, 4.65, 'E', { r: 8 });
        barrier(F, -4.9, -3.4, 4.2);
        F.person(-5.6, -1.6, G(F, -5.6, -1.6), -30, 'guard', {
          say: [
            '@6-22 Market us taraf hai. Gaadiyon ka gate band hone se pehle aa jaiye. || Market is that side. Come back before the gate closes for cars.',
            'Gate ek, naam do. YP Gate, Market Gate. Confuse mat hoiye. || Same gate, two names. YP Gate, Market Gate. No confusion.',
          ],
        });
        outer(F, [658.4, 535.4], [661.6, 528], 1);
        outer(F, [646.6, 549.3], [644.6, 552], -1);
        F.arrive('Market Gate', -1, -13, G(F, -1, -13), 'S');
      },
    },
    {
      id: 'ricks',
      name: 'Market Gate',
      x: 636.4,
      z: 528.8,
      yaw: 0,
      y: 52,
      size: 20,
      build(F) {
        F.y = ground(F.x, F.z);
        rick(F, -2.6, 1.2, 80);
        rick(F, -0.2, -2.4, 95);
        rick(F, 1.6, 1.6, 70);
        F.person(-0.6, 2.9, G(F, -0.6, 2.9), 'S', 'g', { hub: [-0.2, 3.8], say: say.rick });
        F.person(0.5, 4.6, G(F, 0.5, 4.6), 200, 'b', {
          hub: [-0.2, 3.8],
          say: ['Bhaiya, Phoenix? Powai Plaza? Kitna loge? || Phoenix mall? Powai Plaza? How much?'],
        });
      },
    },
    // ==== Hostel 12: two of its blocks and the fan with the bridge
    // ==== Hostel 5: rubble piers and rusty leaves on Tansa Road, between blocks A and B
    // ==== Hostel 6: the VIKINGS board, a stone pier with a lamp, a long drive
    {
      id: 'h6',
      name: 'Hostel 6',
      x: -615.7,
      z: -241,
      yaw: -13.45,
      y: 43.8,
      size: 25,
      build(F) {
        F.y = ground(F.x, F.z);
        gate(F, 5.8, { pier: '#8c867c', pw: 0.65, ph: 1.6, lc: '#d9a21b', lk: 'sheet' });
        for (const s of [-1, 1]) {
          const u = s * 3.23,
            y = G(F, u, 0);
          F.box(u, 0, y + 1.7, 0.08, 0.35, 0.08, '#6b7074', { k: 5 });
          F.box(u, 0, y + 2.05, 0.5, 0.16, 0.5, '#e9dfcc', { k: 9 });
          F.box(u, 0, y + 2.21, 0.28, 0.14, 0.28, '#cfc4b2');
        }
        const g = G(F, -5.4, 2);
        for (const s of [-0.55, 0.55]) F.box(-5.4 + s, 1.94, g - 0.4, 0.06, 1.3, 0.06, '#8b9294', { k: 5 });
        F.box(-5.4, 1.96, g + 1.08, 1.58, 0.84, 0.05, '#2b2b2b');
        F.box(-5.4, 1.98, g + 1.12, 1.5, 0.76, 0.05, '#f2f1ec');
        F.sign('VIKINGS', -5.4, 2, g + 1.14, 1.46, 0.4, 'S', { bg: '#f2f1ec', fg: '#1b1b1b', board: false });
        F.sign('Hostel - 6', -5.4, 2, g + 0.8, 1.5, 0.3, 'S', { bg: '#1b1b1b', rim: '#2b2b2b' });
        for (const [a, b, w] of [
          [-0.02, 0.1, 0.13],
          [0.08, -0.02, 0.09],
          [-0.12, -0.02, 0.07],
        ])
          strip(F, [-5.4 + a, g + 1.5, 2.02], [-5.4 + b, g + (w > 0.1 ? 1.87 : 1.72), 2.02], w, [0, 0, 1], '#b8232f', 0);
        F.person(-3.9, 2.6, G(F, -3.9, 2.6), 20, 'b', {
          say: [
            'Board pe VIKINGS likha hai, aur haan, hum chillate bhi hain. || VIKINGS on the board, and yes, we do shout it.',
            'Yeh raasta tabhi lamba lagta hai jab mess ke liye late ho. || The drive looks long only when you are late for the mess.',
          ],
        });
      },
    },
    // ==== Hostel 2: sea-green gate with a post box, and the little white H-2 pediment on blue columns
    // ==== Hostels 7, 8 and 21 (2025): plain white, one strong colour each in the stairs. The colours are a guess from the drawings
    // ==== the arch with the motto, where the Infinite Corridor crosses the road
    {
      id: 'arch',
      name: 'Motto arch',
      x: 429.8,
      z: 34,
      yaw: -87.4,
      y: 57.85,
      size: 40,
      build(F) {
        F.y = ground(F.x, F.z);
        const C = '#737a6c',
          S = '#c9bba8',
          A = 13.5,
          O = 6.95,
          a = 11.9,
          I = 5.45,
          D = 3.2,
          R = 0.55,
          N = 22,
          o = (u) => O * (1 - (u / A) ** 2),
          i_ = (u) => I * (1 - (u / a) ** 2),
          g = 0.6;
        for (let k = 0; k < N; k++) {
          const p = -A + (2 * A * k) / N,
            q = p + (2 * A) / N,
            pi = max(-g, abs(p) >= a ? -g : i_(p)),
            qi = max(-g, abs(q) >= a ? -g : i_(q)),
            po = max(-g, o(p)),
            qo = max(-g, o(q)),
            low = max(pi, qi) < 2.75,
            l = hypot(q - p, qo - po),
            no = [-(qo - po) / l, (q - p) / l, 0],
            m = hypot(q - p, qi - pi) || 1,
            ni = [(qi - pi) / m, -(q - p) / m, 0],
            T = [
              [p, 0],
              [q, 0],
              [q, 1],
              [p, 1],
            ];
          for (const s of [1, -1]) {
            F.quad(
              [
                [p, pi, s * D],
                [q, qi, s * D],
                [q, qo, s * D],
                [p, po, s * D],
              ],
              [0, 0, s],
              C,
              3,
              [
                [p, pi + 9],
                [q, qi + 9],
                [q, qo + 9],
                [p, po + 9],
              ],
            );
            if (low)
              F.quad(
                [
                  [p, pi, s * (D - R)],
                  [q, qi, s * (D - R)],
                  [q, qo, s * (D - R)],
                  [p, po, s * (D - R)],
                ],
                [0, 0, -s],
                C,
                3,
                [
                  [p, pi + 9],
                  [q, qi + 9],
                  [q, qo + 9],
                  [p, po + 9],
                ],
              );
          }
          for (const [v0, v1] of low
            ? [
                [-D, -D + R],
                [D - R, D],
              ]
            : [[-D, D]]) {
            F.quad(
              [
                [p, po, v0],
                [q, qo, v0],
                [q, qo, v1],
                [p, po, v1],
              ],
              no,
              C,
              3,
              [
                [p, v0],
                [q, v0],
                [q, v1],
                [p, v1],
              ],
            );
            F.quad(
              [
                [p, pi, v0],
                [q, qi, v0],
                [q, qi, v1],
                [p, pi, v1],
              ],
              ni,
              S,
              0,
              [
                [p, v0],
                [q, v0],
                [q, v1],
                [p, v1],
              ],
            );
            if (low && min(pi, qi) < 2.6) stop(F, (p + q) / 2, (v0 + v1) / 2, min(pi, qi), abs(q - p), max(po, qo) - min(pi, qi), R);
          }
          if (!low && k % 2)
            F.detail(() => {
              for (const v of [-1.6, 1.6])
                F.box((p + q) / 2, v, (pi + qi) / 2 - 0.09, 0.24, 0.12, 0.24, '#4a4a46', { k: 5, cb: '#f2e8c8' });
            });
        }
        for (const s of [-1, 1]) {
          F.box(s * 8.9, 0, 2.95, 0.35, 0.45, 2 * D - 1, C, { k: 3 });
          for (const f of [-1, 1]) F.box(s * 12.6, f * (D - R / 2), -0.5, 2.4, 0.75, 0.95, '#6d7063', { k: 3, solid: true });
        }
        F.sign('ज्ञानम् परमम् ध्येयम्', 0, D + 0.01, 5.6, 6.6, 0.9, 'S', { bg: '#5d6358', fg: '#f0d48c', board: false });
        F.sign('ज्ञानम् परमम् ध्येयम्', 0, -D - 0.01, 5.6, 6.6, 0.9, 'N', { bg: '#5d6358', fg: '#f0d48c', board: false });
        F.sign('← Main Building\n← मुख्य भवन', 9.0, 0, 3.0, 2.4, 0.42, 'E', { bg: '#1f3f8f' });
        F.glow(0, 0, 4.8, 9, 0.7);
        for (const s of [-5, 5]) F.glow(s, 0, 3.6, 6, 0.6);
        cycles(F, -10.5, 4.8, -13.5, 8.5, 6);
        cycles(F, 10.6, 5, 14, 8, 6);
        F.person(-8.6, 5.2, G(F, -8.6, 5.2), 20, 'g', {
          hub: [-8, 6],
          say: [
            'Gyanam paramam dhyeyam: gyaan sabse bada lakshya hai. Attendance doosra. || Gyanam paramam dhyeyam: knowledge is the highest goal. Attendance is second.',
          ],
        });
        F.person(-7.3, 6.9, G(F, -7.3, 6.9), 215, 'b', {
          hub: [-8, 6],
          say: [
            'Convocation ki har photo mein yeh arch hota hai. Har ek mein. || Every convocation photo on this campus has this arch in it. Every single one.',
          ],
        });
        F.arrive('Pencil', -3, 16, G(F, -3, 16), 'N');
      },
    },
    // ==== blue direction board at the first bend, guard hut at the Main Building junction
    {
      id: 'dirs',
      name: 'Direction board',
      x: 239.7,
      z: 525.6,
      yaw: 0,
      y: 47.6,
      size: 12,
      build(F) {
        F.y = ground(F.x, F.z);
        F.on(0, 0, 0, 62);
        for (const s of [-0.45, 0.45]) F.box(s, -0.06, -0.4, 0.07, 2.4, 0.07, '#8b9294', { k: 5, solid: true });
        board(
          F,
          [
            ['मुख्य भवन  Main Building  ↑\nग्रंथालय  Central Library  ↑', 0.56],
            ['दीक्षांत सभागृह  Convocation Hall  ↑\nछात्रावास  Hostels  ↑', 0.56],
            ['झील द्वार  Lake Side Gate  ←\nअतिथि गृह  Guest House  →', 0.56],
          ],
          0,
          0,
          0.45,
          1.75,
          1.7,
          0,
        );
        F.off();
      },
    },
    {
      id: 'hut',
      name: 'Guard hut',
      x: 225.2,
      z: 65,
      yaw: -24,
      y: 56.3,
      size: 14,
      build(F) {
        F.y = ground(F.x, F.z);
        const W = '#eadfc6';
        F.slab(-1.5, -1.5, 1.5, 1.5, 0.24, { t: 0.9, k: 'tile', edge: '#8d877b' });
        for (const [a, b, c, d] of [
          [-1.5, 1.5, -1.5, -1.5],
          [1.5, -1.5, 1.5, 1.5],
          [1.5, 1.5, -1.5, 1.5],
        ])
          F.wall(a, b, c, d, { y: 0.24, h: 1, t: 0.14, c: W });
        F.wall(-1.5, -1.5, 1.5, -1.5, { y: 0.24, h: 1, t: 0.14, c: W, holes: [{ at: 1.5, w: 1.2, h: 1 }] });
        for (const p of [-1.4, 1.4]) for (const q of [-1.4, 1.4]) F.col(p, q, -0.4, 3.1, { w: 0.22, c: W });
        for (const [a, b] of [
          [0, 1],
          [1, 2],
          [2, 3],
          [3, 0],
        ]) {
          const K = [
              [-2.1, -2.1],
              [2.1, -2.1],
              [2.1, 2.1],
              [-2.1, 2.1],
            ],
            p = K[a],
            q = K[b],
            m = [(p[0] + q[0]) / 4.2, (p[1] + q[1]) / 4.2];
          F.quad(
            [
              [p[0], 2.65, p[1]],
              [q[0], 2.65, q[1]],
              [0, 4.1, 0],
              [0, 4.1, 0],
            ],
            [m[0] * 0.57, 0.82, m[1] * 0.57],
            '#8d9091',
            17,
            [
              [0, 0],
              [4.2, 0],
              [2.1, 2.6],
              [2.1, 2.6],
            ],
          );
        }
        F.box(0, 0, 2.55, 4.2, 0.12, 4.2, '#d8d3c6', { no: 'u' });
        F.tube(0, 0, 2.5, 'E');
        F.table(0, 0.9, 0.24, 1.4, 0.45);
        F.chair(0, 0.2, 0.24, 'S');
        F.person(0, 0.2, 0.24, 'S', 'guard', {
          say: [
            'Lake aur hostel seedha, Main Building right. || Straight for the lake and the hostels, right for the Main Building.',
            'Mod pe parking nahi. Do minute ke liye bhi nahi. || No parking on the bend. Not even for two minutes.',
          ],
        });
      },
    },
  ],
};
function pairs(r) {
  const o = [];
  for (let i = 0; i < r.length; i += 2) o.push([r[i], r[i + 1]]);
  return o;
}
function circle(r, n) {
  const o = [];
  for (let i = 0; i < n; i++) o.push([cos((i / n) * 2 * PI) * r, sin((i / n) * 2 * PI) * r]);
  return o;
}
// a cone: plaster below, steel and glass above, a green tip. r at the foot, H to the tip, o.glass: where the glass starts (0..1). Door at angle 0 (+u)
function cone(F, cu, cv, y0, r, H, o) {
  const n = o.n,
    W = '#e4dfd2',
    yg = H * o.glass,
    yc = H * 0.87,
    rad = (y) => r * (1 - y / H),
    t = 0.28,
    sl = r / H,
    pt = (i, y, q = 0) => {
      const a = ((i - n / 2) / n) * 2 * PI,
        R = max(0.02, rad(y) - q);
      return [cu + cos(a) * R, y0 + y, cv + sin(a) * R];
    },
    door = (i) => o.door && (i === n / 2 || i === n / 2 - 1);
  const ringq = (i, ya, yb, q, c, k, s) => {
      const m = ((i + 0.5 - n / 2) / n) * 2 * PI,
        l = hypot(1, sl);
      F.quad([pt(i, ya, q), pt(i + 1, ya, q), pt(i + 1, yb, q), pt(i, yb, q)], [(cos(m) / l) * s, (sl / l) * s, (sin(m) / l) * s], c, k, [
        [i * 1.9, ya + 1],
        [i * 1.9 + 1.9, ya + 1],
        [i * 1.9 + 1.9, yb + 1],
        [i * 1.9, yb + 1],
      ]);
    },
    tiers = o.small ? 4 : 5,
    hh = (yc - yg) / tiers;
  for (let i = 0; i < n; i++) {
    const m = ((i + 0.5 - n / 2) / n) * 2 * PI,
      e = ((i - n / 2) / n) * 2 * PI,
      lo = door(i) ? 3.35 : -0.7;
    ringq(i, lo, yg, 0, W, 3, 1);
    if (o.door) ringq(i, lo, yg, t, '#e9e3d4', 0, -1);
    for (const s of [1, -1]) ringq(i, yc, H, s > 0 ? -0.04 : 0.06, o.small ? '#9fb3ad' : '#2fae86', 5, s);
    if (i % 2 === 0) {
      for (const s of [1, -1])
        strip(F, pt(i, yg, -0.04 * s), pt(i, yc, -0.04 * s), o.small ? 0.05 : 0.09, [cos(e) * s, sl * s, sin(e) * s], '#dfe4de');
      for (let j = 0; j < tiers; j++) {
        const y = yg + (j + 0.5) * hh,
          a = pt(i, y),
          b = pt(i + 2, y);
        F.pane(a[0], a[2], b[0], b[2], y0 + y - hh / 2, hh, { thru: true });
      }
    }
    for (let j = 0; j <= tiers; j++) {
      const y = yg + j * hh;
      for (const s of [1, -1])
        strip(
          F,
          pt(i, y, -0.05 * s),
          pt(i + 1, y, -0.05 * s),
          j ? 0.06 : o.small ? 0.16 : 0.32,
          [cos(m) * s, sl * s, sin(m) * s],
          j ? '#dfe4de' : '#2f8f8a',
        );
    }
    // what stops feet and camera, in rings that follow the slope
    if (o.door)
      for (const [ya, yb] of [
        [0, 1],
        [1, 2.4],
        [2.4, 5],
        [5, 8.5],
      ]) {
        if (door(i) && ya < 2.4) continue;
        const w = ya < 2.4 ? 0.4 : 0.62,
          R = rad((ya + yb) / 2) - w / 2 + 0.1;
        stop(F, cu + cos(m) * R, cv + sin(m) * R, y0 + ya - (ya ? 0 : 0.5), w, yb - ya + (ya ? 0 : 0.5), (2 * PI * R) / n + 0.1, -m * DEG);
      }
  }
  // the thickness of the shell round the doorway
  if (o.door) {
    for (const [i, s] of [
      [n / 2 - 1, 1],
      [n / 2 + 1, -1],
    ]) {
      const e = ((i - n / 2) / n) * 2 * PI;
      F.quad([pt(i, -0.3, 0), pt(i, -0.3, t), pt(i, 3.35, t), pt(i, 3.35, 0)], [-sin(e) * s, 0, cos(e) * s], W, 0, [
        [0, 9],
        [t, 9],
        [t, 12.6],
        [0, 12.6],
      ]);
    }
    for (const i of [n / 2 - 1, n / 2])
      F.quad([pt(i, 3.35, 0), pt(i + 1, 3.35, 0), pt(i + 1, 3.35, t), pt(i, 3.35, t)], [0, -1, 0], W, 0, [
        [0, 0],
        [1.6, 0],
        [1.6, t],
        [0, t],
      ]);
  }
  if (!o.door) for (const q of [0, 45]) stop(F, cu, cv, y0 - 0.5, r * 1.6, 3.2, r * 1.6, q);
  // oval portholes near the ground
  if (o.door)
    for (const d of [52, -52, 118, -118, 180]) {
      const a = d / DEG,
        y = 1.75,
        R = rad(y),
        c = cos(a),
        s = sin(a),
        l = hypot(1, sl);
      for (const [rr, cc, k, off] of [
        [1.02, '#f2efe6', 0, 0.06],
        [0.82, '#2c4046', 5, 0.1],
      ]) {
        const e = [-s, 0, c],
          up = [(-c * sl) / l, 1 / l, (-s * sl) / l],
          nn = [c / l, sl / l, s / l],
          g = 0.414,
          P = (p, w) =>
            [0, 1, 2].map((j) => [cu + c * R, y0 + y, cv + s * R][j] + e[j] * p * rr * 0.8 + up[j] * w * rr * 1.1 + nn[j] * off);
        for (const L of [
          [
            [-1, -g],
            [1, -g],
            [1, g],
            [-1, g],
          ],
          [
            [-1, g],
            [1, g],
            [g, 1],
            [-g, 1],
          ],
          [
            [-g, -1],
            [g, -1],
            [1, -g],
            [-1, -g],
          ],
        ])
          F.quad(
            L.map((h) => P(...h)),
            nn,
            cc,
            k,
            L.map((h) => [h[0], h[1] + 9]),
          );
      }
    }
}
export { G, disc, strip, vault, stop, cycles, gate, board, pairs, circle, cone, yawTo, face_ };
