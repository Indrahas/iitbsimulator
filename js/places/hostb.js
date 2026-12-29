// Hostels 7, 8 and 21 as they stand since 2025 (one complex by the architects DCOOP: rooms on stilts round a court full of old trees),
// and the old Hostels 6 (Vikings) and 9 (Pluto) as last seen in pictures. Outlines of 7, 8 and 21 are measured on the published plans.
import { long, bikes, H0, along, cover } from './hostel.js';
const DEG = 180 / Math.PI,
  { hypot, atan2, sin, cos, round, abs, max, PI } = Math;
// ---- plan pixels: 1 px = 0.1107 m, turned by 21.4 degrees. PW, PE, PS: the same for three enlarged parts of the plan
const s_ = 0.110653,
  YAW = -21.364,
  MAP = (x, y) => [0.10305 * x - 0.040309 * y - 255.084, 0.040309 * x + 0.10305 * y - 105.303];
const PW = (a, b) => [a / 1.97 + 198, b / 1.97 + 59],
  PE = (a, b) => [a / 1.883 + 759, b / 1.883 + 59.3],
  PS = (a, b) => [a / 1.985 + 877, b / 1.985 + 698.6];
const part = (id, name, b, x0, y0, y, size, build) => {
  const [x, z] = MAP(x0, y0),
    P = (a, c) => [(a - x0) * s_, (c - y0) * s_];
  return {
    id,
    name,
    b,
    x,
    z,
    yaw: YAW,
    y,
    size,
    build(F) {
      build(F, P, { w: (a, b) => P(...PW(a, b)), e: (a, b) => P(...PE(a, b)), s: (a, b) => P(...PS(a, b)) });
    },
  };
};
const ring = (...p) => p.flatMap((q) => MAP(...q));
const WH = '#edeeea',
  CN = '#b3aa98',
  CD = '#9a9184',
  GL = '#26323a',
  STN = '#8f9391',
  FH = 2.9,
  FL = 0.5;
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
// one long side of a room tower. Walk it with the outside on your right. o.t: 'w' windows, 'b' blank, 'l' louvres (washrooms), 'g' open galleries; o.bo: breakouts [middle, width, first floor, floors, colour]; o.zn: stretches [from, to, 'l' or 'g'] of a window side
// (the glass runs on behind the panels: the engine draws no window on a wall shorter than 2.2 m)
// 'w': as in the photographs, pairs of tall slots 0.9 m wide and 0.45 m deep with a white fin between, white panels, a ledge every second floor
function face(F, p, q, y0, nf, o = {}) {
  const L = along(F, p, q),
    t = o.t || 'w',
    bo = o.bo || [],
    zn = o.zn || [],
    W = t === 'w',
    z = W ? -0.45 : 0,
    DK = '#4a4f51';
  for (let j = 0; j <= nf; j += 2)
    F.box(0, W ? -0.08 : 0.14, y0 + j * FH - (j ? 0.12 : 0.02), L + 0.5, 0.28, W ? 0.76 : 0.32, CN, { no: 'n' });
  const louv = (a, b) => {
      for (let f = 0; f < nf; f++)
        for (let i = 0; i < 4; i++)
          F.box((a + b) / 2, z + 0.12, y0 + f * FH + 0.7 + i * 0.5, b - a, 0.1, 0.24, '#8b8e8c', { k: 5, no: 'n' });
    },
    gal = (a, b) => {
      const m = (a + b) / 2,
        l = b - a;
      for (let f = 0; f < nf; f++) {
        const y = y0 + f * FH;
        plate(F, a + 0.2, b - 0.2, y + 1.0, y + 2.6, '#4b4d4c', z + 0.03);
        F.box(m, 0.3 + z / 2, y, l, 0.22, 0.6 - z, WH, { no: 'n' });
        F.box(m, 0.56, y + 1.02, l - 0.2, 0.06, 0.06, DK, { k: 5, no: 'n' });
        F.detail(() => {
          for (let i = 0; i < l / 0.5; i++) F.box(a + 0.3 + i * 0.5, 0.56, y + 0.2, 0.03, 0.84, 0.03, DK, { k: 5, no: 'ud' });
        });
      }
    };
  if (t === 'l') louv(-L / 2 + 0.7, L / 2 - 0.7);
  if (t === 'g') gal(-L / 2, L / 2);
  if (W) {
    const n = max(1, round(L / 4.75)),
      w = L / n,
      X = [];
    for (let i = 0; i < n; i++) for (const e of [-0.6, 0.6]) X.push(-L / 2 + (i + 0.5) * w + e);
    const cuts = (f) =>
      [
        ...zn.map((q) => [q[0] - L / 2, q[1] - L / 2]),
        ...bo.filter((b) => f >= b[2] && f < b[2] + b[3]).map((b) => [b[0] - b[1] / 2 - 0.2 - L / 2, b[0] + b[1] / 2 + 0.2 - L / 2]),
      ].sort((a, b) => a[0] - b[0]);
    const draw = (f, h, C) => {
      const y = y0 + f * FH;
      let a = -L / 2;
      for (const c of [...C, [L / 2, L / 2]]) {
        const b = c[0];
        if (b - a > 0.1) {
          const s = X.filter((x) => x - 0.45 > a + 0.12 && x + 0.45 < b - 0.12);
          let x0 = a;
          for (const x of [...s, b + 0.45]) {
            const x1 = x - 0.45;
            if (x1 - x0 > 0.02) F.box((x0 + x1) / 2, -0.225, y, x1 - x0, h * FH, 0.45, WH, { no: 'nud' });
            x0 = x + 0.45;
          }
          for (let i = 0; i < s.length; i++) {
            const two = s[i + 1] - s[i] < 1.3,
              A = s[i] - 0.45,
              B = (two ? s[i + 1] : s[i]) + 0.45,
              m = (A + B) / 2;
            if (two) i++;
            for (let j = 0; j < h; j++) {
              const g = y + j * FH;
              F.facade(m + 1.4, z + 0.03, m - 1.4, z + 0.03, g + 0.5, g + 2.25, {
                style: 'glass',
                c: CN,
                fh: 1.75,
                H: 1.75,
                seed: abs(sin(m * 12.9 + (f + j) * 78.2 + L) * 43758.5) % 1,
              });
              plate(F, A, B, g + 0.1, g + 0.5, '#8b979e', z + 0.04, 5);
              if (j || f % 2) F.box(m, -0.24, g - 0.12, B - A, 0.25, 0.38, WH, { no: 'new' });
              F.detail(() => {
                for (const x of two ? [A + 0.45, B - 0.45] : [m])
                  for (const e of [-0.2, 0.2])
                    F.quad(
                      [
                        [x + e - 0.22, g + 0.5, z + 0.09],
                        [x + e - 0.18, g + 0.5, z + 0.09],
                        [x + e + 0.22, g + 2.25, z + 0.09],
                        [x + e + 0.18, g + 2.25, z + 0.09],
                      ],
                      [0, 0, 1],
                      '#59636a',
                      5,
                      [
                        [0, 0],
                        [0.04, 0],
                        [0.04, 1.7],
                        [0, 1.7],
                      ],
                    );
              });
            }
          }
        }
        a = max(a, c[1]);
      }
    };
    for (let f = 0; f < nf; ) {
      const A = cuts(f),
        two = f % 2 === 0 && f + 1 < nf && '' + A === '' + cuts(f + 1);
      draw(f, two ? 2 : 1, A);
      f += two ? 2 : 1;
    }
    for (const [a, b, k] of zn) (k === 'l' ? louv : gal)(a - L / 2 + (k === 'l' ? 0.1 : 0), b - L / 2 - (k === 'l' ? 0.1 : 0));
  }
  // breakouts: four storeys of open terrace in a concrete frame, tiled inside
  const zc = (z + 0.9) / 2,
    zd = 0.9 - z;
  for (const [m, w, f0, n, c] of bo) {
    const x = m - L / 2,
      y = y0 + f0 * FH,
      H = n * FH;
    plate(F, x - w / 2, x + w / 2, y, y + H, c, z + 0.05, 1);
    for (const e of [-1, 1]) F.box(x + e * (w / 2 + 0.1), zc, y - 0.2, 0.24, H + 0.4, zd, CD, { k: 3, no: 'n' });
    F.box(x, zc, y + H - 0.05, w + 0.4, 0.25, zd, CD, { k: 3, no: 'n' });
    for (let i = 0; i < n; i++) {
      const yy = y + i * FH;
      F.box(x, zc, yy - 0.2, w, 0.24, zd - 0.04, CN, { k: 3, no: 'n' });
      F.box(x, 0.84, yy + 0.04, w, i % 2 ? 0.35 : 0.98, 0.1, WH, { no: 'n' });
      if (i % 2) F.box(x, 0.84, yy + 0.98, w, 0.05, 0.05, DK, { k: 5, no: 'n' });
      F.box(x + w * 0.12, z + 0.1, yy + 0.04, 1, 2.1, 0.05, '#5a5f60', { k: 5, no: 'nud' });
    }
  }
  F.off();
}
// the solid body of a tower stands back 0.45 m behind its window sides. Gives back that inner ring
function tower(F, R, y0, nf, sides) {
  const n = R.length,
    dl = (i) => {
      const s = sides[i];
      return s !== 0 && (!s || !s.t || s.t === 'w') ? 0.45 : 0;
    },
    ln = (i) => {
      const p = R[i],
        q = R[(i + 1) % n],
        du = q[0] - p[0],
        dv = q[1] - p[1],
        l = hypot(du, dv),
        d = dl(i);
      return [p[0] + (dv / l) * d, p[1] - (du / l) * d, du / l, dv / l];
    },
    I = R.map((_, i) => {
      const [a, b, c, d] = ln((i + n - 1) % n),
        [e, f, g, h] = ln(i),
        D = c * h - d * g;
      if (abs(D) < 1e-6) return [e, f];
      const k = ((e - a) * h - (f - b) * g) / D;
      return [a + c * k, b + d * k];
    });
  F.mass(I, y0, y0 + nf * FH, { style: 'plain', c: WH, fh: 900, roof: '#a9a59b', parapet: 1.1, under: CD });
  R.forEach((p, i) => {
    if (sides[i] !== 0) face(F, p, R[(i + 1) % n], y0, nf, sides[i] || {});
  });
  return I;
}
// closed ground-floor wall with small panes in a beige concrete grid
function grid(F, p, q, y0, y1, nx, ny, o = {}) {
  const L = along(F, p, q),
    a = o.a ?? 0.4,
    H = y1 - y0;
  plate(F, -L / 2 + a, L / 2 - a, y0, y1, o.glass || GL, 0.03, 5);
  for (let i = 0; i <= nx; i++) F.box(-L / 2 + a + ((L - 2 * a) * i) / nx, 0.1, y0, 0.12, H, 0.2, CN, { no: 'nud' });
  for (let j = 0; j <= ny; j++) F.box(0, 0.09, y0 + (H * j) / ny - 0.05, L - 2 * a + 0.12, 0.1, 0.18, CN, { no: 'n' });
  F.off();
}
// a tapering concrete blade that carries the rooms: 1.1 m at the foot, 1.9 m at the top
function blade(F, u, v, rot, y0, y1) {
  F.on(u, v, 0, rot);
  const a = 0.3,
    A = 0.36,
    b = 0.55,
    B = 0.98,
    H = y1 - y0,
    uv = (w) => [
      [0, 0],
      [w, 0],
      [w, H],
      [0, H],
    ],
    f = (p, q, P, Q) => [
      [p[0], y0, p[1]],
      [q[0], y0, q[1]],
      [Q[0], y1, Q[1]],
      [P[0], y1, P[1]],
    ];
  F.quad(f([-a, b], [a, b], [-A, B], [A, B]), [0, 0, 1], CD, 3, uv(0.6));
  F.quad(f([a, -b], [-a, -b], [A, -B], [-A, -B]), [0, 0, -1], CD, 3, uv(0.6));
  F.quad(f([a, b], [a, -b], [A, B], [A, -B]), [1, 0, 0], CD, 3, uv(1.6));
  F.quad(f([-a, -b], [-a, b], [-A, -B], [-A, B]), [-1, 0, 0], CD, 3, uv(1.6));
  F.box(0, 0, y0, 0.62, H, 1.2, CD, { solid: true, no: 'udnsew' });
  F.off();
}
// low glass: the kit's window glass does not stop feet, so each pane gets a thin body (doors stay open)
function glassWall(F, A, B, o) {
  F.windows(...A, ...B, o);
  const L = hypot(B[0] - A[0], B[1] - A[1]),
    n = max(1, round(L / o.bay)),
    b = L / n,
    w = b - o.gap,
    rot = atan2(B[0] - A[0], B[1] - A[1]) * DEG;
  for (let i = 0; i < n; i++) {
    const at = (i + 0.5) * b;
    if ((o.doors || []).some((d) => abs(d.at - at) < (d.w + w) / 2 + 0.05)) continue;
    F.box(A[0] + ((B[0] - A[0]) * at) / L, A[1] + ((B[1] - A[1]) * at) / L, o.y, 0.08, 2.2, w + 0.02, '#000', {
      rot,
      solid: true,
      no: 'udnsew',
    });
  }
}
const arc = (c, r, a0, a1, n) =>
  [...Array(n + 1).keys()].map((i) => {
    const a = (a0 + ((a1 - a0) * i) / n) / DEG;
    return [c[0] + r * cos(a), c[1] + r * sin(a)];
  });
// light plastic shell chair
const shell = (F, u, v, y, dir, c) => {
  const a = dir / DEG,
    s = sin(a),
    e = cos(a);
  F.box(u, v, y + 0.43, 0.42, 0.04, 0.42, c, { rot: dir, no: 'd' });
  F.box(u - s * 0.2, v - e * 0.2, y + 0.47, 0.4, 0.36, 0.03, c, { rot: dir, no: 'd' });
  F.box(u, v, y, 0.34, 0.43, 0.34, '#b9bcbb', { k: 5, rot: dir, no: 'udew' });
};
function pave(F, P, x0, y0, x1, y1, n, o = {}) {
  for (let i = 0; i < n; i++) {
    const a = i / n,
      b = (i + 1) / n,
      A = o.x ? P(x0 + (x1 - x0) * a, y0) : P(x0, y0 + (y1 - y0) * a),
      B = o.x ? P(x0 + (x1 - x0) * b, y1) : P(x1, y0 + (y1 - y0) * b);
    let y = -9;
    for (const u of [A[0], B[0]]) for (const v of [A[1], B[1]]) y = max(y, H0(F, u, v));
    F.slab(A[0], A[1], B[0], B[1], y + (o.up ?? 0.04), { t: 0.6, k: 'paver', c: '#a9a297', edge: '#8d877b', no: 'd' });
  }
}

// ==== the lounge of Hostels 7 and 8 on the first floor (plan of that floor, a photograph and a video): reached by the round stair in the court of Hostel 7
function lounge(F, P) {
  const LF = 3.15,
    H = 2.72,
    OL = '#a9a52f',
    K = '#25211f',
    o = { y: LF, h: H, t: 0.2, c: WH, frame: CN, bay: 1.1, gap: 0.14, sill: 0.85, head: 2.3, glass: true },
    B = (x, y, h0, w, h, d, c, q) => F.box(...P(x, y), LF + h0, w, h, d, c, q);
  F.deck(
    [
      [320, 123],
      [545, 123],
      [545, 232],
      [345, 232],
      [345, 191],
      [320, 191],
    ].map((q) => P(...q)),
    LF,
    { no: 'd', t: 0.16, k: 'stone', c: '#a2a39f', edge: CN },
  );
  glassWall(F, P(545, 124), P(320, 124), o);
  F.wall(...P(345, 230), ...P(385, 230), o);
  glassWall(F, P(385, 230), P(503, 230), o);
  F.wall(...P(503, 230), ...P(545, 230), { ...o, holes: [{ at: 1.33, w: 1.5, y0: 0, h: 2.25 }] });
  B(538, 222.5, 0, 1.55, H, 1.3, WH, { solid: true });
  F.sign('LOUNGE', ...P(515, 231.4), LF + 2.32, 1.5, 0.22, 'S', { bg: '#e8ebe2', fg: '#2b3a30' });
  // olive wall and ceiling with the television, wood cabinet, shut doors, the dark red band over the windows
  F.detail(() => {
    for (let i = 0; i < 4; i++) B(355.6 + i * 54.2, 177, H - 0.045, 6, 0.02, 11.4, '#d3d0c6', { k: 3, no: 'unsew' });
  });
  B(320.6, 157, 0, 0.05, H, 7.4, OL);
  B(333, 157, H - 0.03, 2.7, 0.02, 7.4, OL);
  B(321.8, 157, 1.2, 0.06, 0.8, 1.4, '#14181a', { k: 5 });
  B(348, 216, 0, 0.5, 1.9, 2.3, '#6b4a30', { k: 'wood', solid: true });
  B(544.4, 184, 0, 0.06, 2.2, 1.7, '#6b7072', { k: 5 });
  B(333, 190.4, 0, 1.0, 2.15, 0.06, '#6b7072', { k: 5 });
  B(432, 125.6, 2.38, 22, 0.26, 0.05, '#6b2025');
  for (const x of [384, 433, 479]) for (const y of [147, 216]) F.col(...P(x, y), LF, H, { w: 0.42, d: 1.15, c: CD, k: 3 });
  // pool, table football, table tennis
  {
    const [u, v] = P(464, 146);
    F.box(u, v, LF + 0.55, 2.5, 0.28, 1.42, '#1d1f20', { solid: true });
    F.box(u, v, LF + 0.83, 2.26, 0.012, 1.2, '#1f8a4c', { k: 'cloth' });
    F.detail(() => {
      for (const a of [-0.5, 0.5]) for (const b of [-0.95, 0.95]) F.box(u + b, v + a, LF, 0.16, 0.56, 0.16, '#1d1f20');
      for (const [a, b, c] of [
        [0.5, 0.1, '#f4f1e6'],
        [-0.6, -0.3, '#d9a21b'],
        [-0.2, 0.35, '#a8322a'],
        [-0.8, 0, '#1f3f8f'],
      ])
        F.box(u + a, v + b, LF + 0.842, 0.055, 0.055, 0.055, c);
    });
  }
  {
    const [u, v] = P(444, 146);
    F.box(u, v, LF + 0.72, 0.7, 0.22, 1.35, '#4a2b20', { k: 'wood', solid: true });
    F.detail(() => {
      F.box(u, v, LF + 0.93, 0.58, 0.012, 1.2, '#2f8a4a');
      for (const a of [-0.45, -0.15, 0.15, 0.45]) F.box(u, v + a, LF + 1.0, 1.15, 0.02, 0.02, '#c9cdcd', { k: 5 });
      for (const a of [-0.28, 0.28]) for (const b of [-0.55, 0.55]) F.box(u + a, v + b, LF, 0.07, 0.73, 0.07, '#4a2b20');
    });
  }
  {
    const [u, v] = P(520, 144);
    F.box(u, v, LF + 0.7, 2.74, 0.06, 1.52, '#24509a', { solid: true });
    F.box(u, v, LF + 0.76, 0.02, 0.15, 1.7, '#e9ecec', { no: 'd' });
    F.detail(() => {
      for (const a of [-0.9, 0.9]) for (const b of [-0.55, 0.55]) F.box(u + a, v + b, LF, 0.06, 0.7, 0.06, '#2b2f30', { k: 5 });
    });
  }
  // carrom and low round tables with blue and orange poufs
  [
    [352, 138],
    [373, 138],
    [399, 138],
    [421, 138],
    [462, 185],
    [486, 172],
  ].forEach(([a, b], i) => {
    const [u, v] = P(a, b);
    F.table(u, v, LF, 0.86, 0.86, { h: 0.62, c: i % 2 ? '#8a5a34' : K, cl: K });
    F.detail(() => {
      if (!(i % 2)) F.box(u, v, LF + 0.625, 0.72, 0.012, 0.72, '#e3c48e');
      for (const [x, z, c] of [
        [1, 0, '#2f55a4'],
        [-1, 0, '#d9602f'],
        [0, 1, '#2f55a4'],
        [0, -1, '#d9602f'],
      ])
        F.col(u + x * 0.78, v + z * 0.78, LF, 0.44, { round: true, w: 0.4, c, k: 'cloth' });
    });
  });
  const sofa = (x, y, d, w, c) => {
    const [u, v] = P(x, y),
      a = d / DEG;
    F.box(u, v, LF + 0.1, w, 0.34, 0.8, c, { k: 'cloth', rot: d, solid: true });
    F.detail(() => F.box(u - sin(a) * 0.34, v - cos(a) * 0.34, LF + 0.44, w, 0.4, 0.14, c, { k: 'cloth', rot: d }));
  };
  sofa(375, 166, 0, 2, '#bdbab2');
  sofa(410, 166, 0, 2, '#bdbab2');
  for (const x of [368, 382, 404, 418]) sofa(x, 187, 180, 0.8, '#c2572f');
  for (const x of [375, 411]) F.table(...P(x, 177), LF, 1.1, 0.6, { h: 0.4, c: '#8a6a48' });
  // long counter under the court windows
  {
    const [u, v] = P(430.5, 212);
    F.box(u, v, LF + 0.72, 8.3, 0.05, 0.6, '#efeee8', { solid: true });
    F.detail(() => {
      for (let i = 0; i < 5; i++) F.box(u - 4 + i * 2, v, LF, 0.06, 0.72, 0.5, '#c9cdcd', { k: 5 });
    });
    for (let i = 0; i < 8; i++) F.chair(u - 3.6 + i * 1.03, v - 0.62, LF, 0, { c: i % 3 ? '#3b3f42' : '#8d9398' });
  }
  for (const [a, b] of [
    [345, 150],
    [395, 150],
    [445, 165],
    [500, 150],
    [395, 200],
    [450, 200],
    [510, 205],
  ])
    F.tube(...P(a, b), LF + H - 0.15, 'E', { p: 1.1, r: 8, w: 1.6 });
  for (const [a, b] of [
    [362, 150],
    [410, 152],
    [455, 190],
    [505, 175],
  ])
    F.fan(...P(a, b), LF + H);
  F.detail(() => {
    B(435, 155, H - 0.32, 23, 0.08, 0.08, '#a8322a', { k: 5 });
    B(435, 205, H - 0.32, 19, 0.08, 0.08, '#a8322a', { k: 5 });
  });
  F.unsure('Furniture of this lounge moves: placed from the plan and two sets of pictures', ...P(500, 195), LF + 1.5);
  F.unsure('Washrooms and rooms behind the lounge doors: shut, not seen', ...P(538, 184), LF + 1.6);
  F.person(...P(474, 135), LF, 0, 'b', {
    hub: P(464, 146),
    say: ['Haarne wala chai pilayega. Main haar {raha|rahi} hoon. || The loser buys the tea. I am losing.'],
  });
  F.person(...P(457, 156), LF, 170, 'b', { hub: P(464, 146) });
  F.person(...P(436, 152), LF, 90, 'g', {
    say: ['Foosball mein GC hota toh medal pakka tha. || If there were a foosball GC, the medal would be ours.'],
  });
}

// ==== Hostel 8: the bar along the road, the arm over the foyer, the curved nose with the sign
const h8 = part('h8n', 'Hostel 8', 263, 760, 190, 43, 62, (F, P) => {
  const p = (...a) => a.map((q) => P(...q));
  // ground floor: meeting room, gym, washrooms, office, all shut. Above it the same, but for the lounge
  const g8 = [
      [548, 232],
      [548, 206],
      [665, 206],
      [665, 231],
      [762, 231],
      [785, 226],
      [800, 212],
      [805, 190],
      [803, 172],
      [795, 153],
      [778, 134],
      [759, 123],
    ],
    m8 = { style: 'plain', fh: 900, c: WH, roof: '#a9a59b', parapet: 0 };
  F.mass(p([255, 232], ...g8, [255, 123]), -1, 3.0, m8);
  F.mass(p([255, 232], [345, 232], [345, 191], [320, 191], [320, 123], [255, 123]), 3.0, 5.75, m8);
  F.mass(p([545, 232], ...g8, [545, 123]), 3.0, 5.75, m8);
  grid(F, P(660, 123), P(260, 123), 1.0, 2.6, 38, 2);
  grid(F, P(660, 123), P(547, 123), 3.5, 4.9, 11, 2);
  grid(F, P(318, 123), P(260, 123), 3.5, 4.9, 6, 2);
  grid(F, P(392, 232), P(545, 232), 1.1, 2.8, 14, 2);
  lounge(F, P);
  // round stair tower at the front
  F.mass(p([759, 160], [759, 123], ...arc([702, 122], 30, -40, -170, 6), [672, 142]), -1, 31.6, {
    style: 'plain',
    fh: 900,
    c: WH,
    roof: '#a9a59b',
    parapet: 0.5,
  });
  // eight storeys of rooms, and the lower arm with a roof terrace
  tower(F, p([255, 235], [820, 235], [820, 193], [1078, 193], [1078, 235], [1172, 235], [1240, 125], [255, 125]), 5.9, 8, [
    { bo: [[17.2, 5, 3, 4, '#59646b']] },
    { t: 'b' },
    { t: 'g' },
    { t: 'b' },
    { t: 'l' },
    { t: 'g' },
    {
      zn: [
        [0, 5.5, 'g'],
        [5.5, 17.7, 'l'],
      ],
      bo: [
        [22.5, 5, 0, 4, '#59646b'],
        [37, 5, 4, 4, '#59646b'],
        [71.8, 5, 0, 4, '#59646b'],
        [91.8, 5, 4, 4, '#59646b'],
      ],
    },
    { t: 'l' },
  ]);
  const arm = p([827, 347], [955, 282], [1081, 282], [1081, 235], [945, 240], [797, 290]);
  const ai = tower(F, arm, 5.9, 4, [{}, {}, { t: 'b' }, { t: 'g' }, { t: 'g' }, { t: 'b' }]);
  F.rail([...ai, ai[0]], 5.9 + 4 * FH + 1.1, { style: 'bars', h: 0.9, c: '#8b8478' });
  for (const [a, b, w, d] of [
    [300, 180, 8, 8],
    [1118, 214, 8, 4.5],
  ])
    F.box(...P(a, b), 29.1, w, 3.4, d, WH);
  F.unsure('Colour of the open terraces of Hostel 8: only grey ones were seen', ...P(1000, 120), 1.6);
  // foyer: grey stone floor under the building, steps down to the court
  F.deck(
    p(
      [806, 104],
      [1120, 104],
      [1120, 232],
      [1116, 262],
      [1116, 285],
      [1083, 305],
      [1054, 305],
      [1054, 287],
      [951, 287],
      [816, 353],
      [783, 261],
      [762, 261],
      [762, 225],
    ),
    FL,
    { no: 'd', t: 1.5, k: 'stone', c: STN, edge: CN },
  );
  for (const x of [818, 884, 949, 1014]) for (const y of [157, 195]) blade(F, ...P(x, y), 0, FL, 5.9);
  for (const x of [949, 1014, 1079]) blade(F, ...P(x, 258), 0, FL, 5.9);
  for (const [x, y] of [
    [927, 262],
    [869, 289],
    [812, 317],
  ])
    blade(F, ...P(x, y), 25, FL, 5.9);
  const m = P(883.5, 320),
    n = [0.4392, 0.8984];
  F.stair(m[0] + n[0] * 0.95, m[1] + n[1] * 0.95, 206.05, 13, 1.0, 0, FL, { c: STN, k: 'stone', rail: 'none' });
  {
    const a = P(1002, 287);
    F.stair(a[0], a[1] + 0.95, 'N', 10, 1.0, 0, FL, { c: STN, k: 'stone', rail: 'none' });
  }
  for (const [a, b] of [
    [850, 140],
    [980, 140],
    [850, 226],
    [980, 226],
    [900, 290],
  ])
    F.tube(...P(a, b), 5.8, 'E', { r: 9, p: 0.8 });
  // the curved wall with the round green sign and two plates
  F.on(...P(793.4, 219.8), 0, 43);
  {
    const lf = (P4, c, d) =>
      F.quad(
        P4.map(([a, b]) => [a, b, d]),
        [0, 0, 1],
        c,
        0,
        [
          [0, 0],
          [0.4, 0],
          [0.4, 0.5],
          [0, 0.5],
        ],
      );
    // a pointed green leaf with its stem and white strokes, the name on two bands, an upright plate, a slot window
    lf(
      [
        [-0.04, 3.02],
        [0.2, 3.16],
        [0.36, 3.5],
        [-0.3, 3.42],
      ],
      '#2f8a4a',
      0.08,
    );
    lf(
      [
        [-0.3, 3.42],
        [0.36, 3.5],
        [0.3, 3.8],
        [0.14, 4.06],
      ],
      '#2f8a4a',
      0.08,
    );
    lf(
      [
        [-0.09, 2.86],
        [-0.03, 2.86],
        [0.02, 3.1],
        [-0.04, 3.1],
      ],
      '#23692f',
      0.09,
    );
    lf(
      [
        [-0.04, 3.12],
        [0, 3.12],
        [0.17, 3.95],
        [0.13, 3.95],
      ],
      '#f2f4ee',
      0.1,
    );
    for (const [a, b, c, d] of [
      [0.03, 3.34, 0.27, 3.5],
      [0.07, 3.55, 0.27, 3.72],
      [0.02, 3.3, -0.2, 3.44],
      [0.06, 3.52, -0.12, 3.62],
    ])
      lf(
        [
          [a, b],
          [a, b - 0.03],
          [c, d - 0.03],
          [c, d],
        ],
        '#f2f4ee',
        0.1,
      );
  }
  F.sign('PROJECT', 0, 0.06, 2.6, 0.86, 0.19, 'S', { bg: '#e07a26', fg: '#fff8ec', board: false });
  F.sign('EVERGREEN', 0, 0.06, 2.36, 0.86, 0.19, 'S', { bg: WH, fg: '#2f8a4a', board: false });
  F.box(0, 0.05, 1.2, 0.45, 1.0, 0.04, '#f4f5f2');
  F.sign('IN GRATITUDE', 0, 0.075, 2.02, 0.4, 0.1, 'S', { bg: '#f4f5f2', fg: '#3a4a40', board: false });
  F.box(-1.15, 0.02, 2.5, 0.9, 0.25, 0.06, '#22282b', { k: 5 });
  F.off();
  F.unsure('The plate under the Project Evergreen sign lists donors: left empty here', ...P(822, 196), 1.7);
  F.unsure('Big orange and red letters by the road here: seen, the word not readable', ...P(700, 85), 1.4);
  // white stencils on two of the concrete legs
  F.sign('\u2197 H21 STUDY\n\u2191 CAFE', P(949, 157)[0], P(949, 157)[1] - 0.93, 1.75, 0.56, 0.36, 'N', {
    bg: CD,
    fg: '#f3f3ee',
    board: false,
  });
  F.sign('\u2191 CAFE', P(1014, 157)[0], P(1014, 157)[1] - 0.93, 1.75, 0.56, 0.2, 'N', { bg: CD, fg: '#f3f3ee', board: false });
  F.unsure('Rooms, corridors and terraces of Hostel 8: upper floors stay shut', ...P(790, 250), 1.7);
  F.unsure('Gym of Hostels 7 and 8: a door and some machines seen, room not built', ...P(470, 110), 1.7);
  F.entrance(...P(925, 104), 0, 8);
  F.arrive('Hostel 8', ...P(935, 62), 0.5, 190);
  // cycle stands along the road front
  for (const [a, b] of [
    [270, 75],
    [270, 98],
    [420, 75],
    [420, 98],
    [560, 75],
  ]) {
    const A = P(a, b),
      B = P(a + 120, b);
    bikes(F, A[0], A[1], B[0], B[1], (u, v) => max(0, H0(F, u, v)) + 0.05, 16);
  }
  F.person(...P(840, 215), FL, 60, 'b', {
    hub: P(850, 208),
    say: ['Neeche se hawa mast aati hai. AC ka kya kaam. || A great breeze comes through down here. Who needs an AC?'],
  });
  F.person(...P(862, 204), FL, 250, 'g', {
    hub: P(850, 208),
    say: ['Lift aa rahi hai kya, ya seedhi se chalein? || Is the lift coming, or shall we take the stairs?'],
  });
  F.person(...P(1000, 225), FL, 200, 'b', {
    say: ['Purane pedh sab bacha liye. Building unke beech mein bani. || They kept all the old trees. The building went up between them.'],
  });
});

// ==== the café on the corner, with garden bays of curved glass and a terrace on its roof
const cafe = part('h8cafe', 'Hostel 8', -1, 1190, 200, 43, 30, (F, P, Q) => {
  const e = Q.e,
    E = (...a) => a.map((q) => e(...q)),
    n1 = arc([985, 245], 53, -90, -270, 8),
    n2 = arc([856, 400], 60, 0, -180, 9),
    CL = 3.15,
    TP = 3.5;
  const edge = [[893, 105], [1022, 105], [1022, 192], ...n1, [1022, 298], [1022, 414], [916, 414], ...n2, [796, 428]];
  F.deck(E(...edge, [750, 428], [750, 320], [785, 320], [785, 247], [830, 247], [885, 165], [885, 105]), FL, {
    no: 'd',
    t: 1.5,
    k: 'stone',
    c: '#9a9c9a',
    edge: CN,
  });
  F.deck(
    E(...edge, [750, 428], [750, 370], [728, 370], [728, 320], [607, 320], [607, 247], [682, 247], [682, 172.7], [723, 172.7], [723, 105]),
    TP,
    { t: 0.35, k: 'stone', c: '#a7a59d', under: CD, edge: WH },
  );
  // glass in thin black frames, curved round two small gardens
  const black = '#25282a',
    G = (a, b, o = {}) =>
      glassWall(F, e(...a), e(...b), {
        y: FL,
        h: CL - FL,
        t: 0.12,
        c: black,
        frame: black,
        bay: 2.2,
        gap: 0.09,
        sill: 0.12,
        head: 2.35,
        glass: true,
        ...o,
      });
  for (let i = 0; i < edge.length - 1; i++) {
    const a = edge[i],
      b = edge[i + 1];
    if ((hypot(b[0] - a[0], b[1] - a[1]) * s_) / 1.883 > 0.25)
      G(a, b, i ? {} : { bay: 1.25, gap: 0.1, doors: [{ at: 1, w: 1.5, h: 2.2 }] });
  }
  F.wall(...e(796, 428), ...e(750, 428), { y: -0.6, h: TP + 0.6, t: 0.16, c: WH });
  F.wall(...e(750, 320), ...e(750, 428), { y: FL, h: CL - FL, t: 0.14, c: WH, holes: [{ at: (70 / 1.883) * s_, w: 1.6, y0: 0, h: 2.3 }] });
  // kitchen, store and the stair tower stay shut
  F.mass(E([682, 247], [830, 247], [885, 165], [885, 105], [723, 105], [723, 172.7], [682, 172.7]), -1, TP - 0.36, {
    style: 'plain',
    fh: 900,
    c: WH,
    parapet: 0,
  });
  F.mass(E([607, 320], [785, 320], [785, 247], [607, 247]), -1, CL, { style: 'plain', fh: 900, c: WH, parapet: 0 });
  F.mass(E([607, 319], [727, 319], [727, 248], [607, 248]), TP, 5.9, { style: 'plain', fh: 900, c: WH, parapet: 0 });
  // the counter: ribbed red-brown front, dark top, glass case for cakes, two screens over the open kitchen
  F.on(...e(857.5, 206), FL, 56.15);
  plate(F, -2.3, 2.3, 1.0, 2.0, '#2c3134', 0.03, 5);
  F.box(0, 0.05, 0.95, 4.7, 0.06, 0.12, '#aeb4b7', { k: 5, no: 'n' });
  F.box(0, 1.0, 0, 4.6, 1.02, 0.6, '#5b2c22', { solid: true });
  F.box(0, 1.0, 1.02, 4.7, 0.05, 0.7, '#23211f');
  F.detail(() => {
    for (let i = 0; i < 30; i++) F.box(-2.25 + i * 0.155, 1.32, 0.06, 0.07, 0.9, 0.04, '#6e382b', { no: 'nud' });
    F.box(1.55, 1.0, 1.07, 1.1, 0.45, 0.5, '#b9cdd2', { k: 5 });
    for (const [a, c] of [
      [1.25, '#8a4a2a'],
      [1.5, '#e8d9b0'],
      [1.75, '#5b2c22'],
    ])
      F.box(a, 1.0, 1.08, 0.16, 0.12, 0.3, c);
    for (const a of [-1, 0.4]) F.box(a, 0.1, 2.05, 1.2, 0.6, 0.05, '#14181a', { k: 5 });
    F.box(-1.5, 0.3, 1.02, 0.5, 0.35, 0.35, '#b9bfc1', { k: 5 });
  });
  F.off();
  F.unsure('Prices and food boards of the café: too small to read in the pictures', ...e(890, 230), 1.8);
  // name plates beside the road door, and a small round sign over the way in
  F.sign("9tea7 SHACK\nSPONSORED BY THE\nCLASS OF '97", ...e(856, 103.6), 1.35, 0.95, 0.62, 'N', { bg: '#c9a24a', fg: '#2b2418' });
  for (const [a, y, w] of [
    [873, 2.1, 0.34],
    [838, 1.25, 0.3],
  ])
    F.box(...e(a, 104), y, w, w * 0.7, 0.04, '#2b2d2f');
  F.sign('9TEA7', ...e(888, 96), 2.35, 0.62, 0.62, 'N', { bg: '#f3f3ee', fg: '#2b2d2f' });
  F.unsure('Second brand name beside 9tea7 at the café door: not readable', ...e(873, 92), 2);
  for (const q of [
    [1011, 115],
    [938, 116],
    [1011, 181],
    [918, 245],
    [1011, 310],
    [855, 328],
    [1011, 402],
    [925, 402],
    [785, 415],
  ])
    F.col(...e(...q), FL, CL - FL, { round: true, w: 0.42, c: CD, k: 3 });
  for (const [a, b] of [
    [957, 130],
    [996, 130],
    [957, 168],
    [996, 168],
    [918, 180],
    [907, 217],
    [885, 256],
    [854, 294],
    [891, 294],
    [928, 312],
    [925, 350],
    [966, 350],
    [1000, 337],
    [936, 388],
    [966, 388],
    [1000, 378],
  ]) {
    const [u, v] = e(a, b);
    F.table(u, v, FL, 0.95, 0.75, { c: '#f1f1ee', cl: '#6b7072' });
    F.detail(() => {
      for (const s of [-1, 1]) for (const q of [-0.24, 0.24]) shell(F, u + q, v + s * 0.62, FL, s > 0 ? 180 : 0, '#8f979b');
    });
  }
  for (const [a, b] of [
    [950, 150],
    [890, 240],
    [870, 305],
    [975, 330],
    [960, 395],
  ]) {
    F.tube(...e(a, b), CL, 'E', { p: 0.6 });
    F.fan(...e(a + 14, b + 12), CL);
  }
  F.detail(() => {
    F.box(...e(960, 350), CL - 0.3, 0.07, 0.07, 6, '#a8322a', { k: 5 });
    F.box(...e(955, 160), CL - 0.3, 0.07, 0.07, 6, '#a8322a', { k: 5 });
  });
  // stair to the terrace, open to the sky: north flight first, then back along the south side (plan, photograph of the grey stepped walls with a band rail on steel posts)
  {
    const a = e(742, 388),
      b = e(692, 417.5),
      y1 = FL + 1.5,
      sw = (p, q, ya, yb, n) => {
        for (let i = 0; i < n; i++) {
          const A = e(p[0] + ((q[0] - p[0]) * i) / n, p[1] + ((q[1] - p[1]) * i) / n),
            B = e(p[0] + ((q[0] - p[0]) * (i + 1)) / n, p[1] + ((q[1] - p[1]) * (i + 1)) / n),
            h = ya + ((yb - ya) * (i + 0.5)) / n,
            m = [(A[0] + B[0]) / 2, (A[1] + B[1]) / 2],
            L = hypot(B[0] - A[0], B[1] - A[1]),
            rot = atan2(B[0] - A[0], B[1] - A[1]) * DEG;
          F.box(...m, -0.8, 0.18, h + 1.15, L + 0.02, '#a4a9aa', { k: 3, rot, solid: true });
          F.box(...m, h + 0.82, 0.1, 0.2, L + 0.02, '#b9bcba', { k: 3, rot });
          F.box(...m, h + 0.35, 0.05, 0.5, 0.05, '#5a5f60', { k: 5, no: 'ud' });
          F.box(...m, h + 0.3, 0.08, 0.75, L, '#000', { rot, solid: true, no: 'udnsew' });
        }
      };
    F.slab(...e(690, 370), ...e(750, 428), FL, { no: 'd', t: 1.2, k: 'stone', c: '#9a9c9a' });
    F.slab(...e(672, 370), ...e(692.5, 428), y1, { t: 0.25, k: 'concrete', c: CN });
    F.stair(...a, 270, 1.75, a[0] - b[0], FL, y1, { c: CN, rail: 'none' });
    F.stair(...b, 90, 1.15, e(750, 0)[0] - b[0] + 0.12, y1, TP, { c: CN, rail: 'none', foot: 1.5 });
    sw([692, 428], [750, 428], y1, TP, 4);
    sw([672, 370], [672, 428], y1, y1, 2);
    sw([672, 370], [692, 370], y1, y1, 1);
    sw([692, 370], [728, 370], y1, FL + 0.9, 3);
    {
      const A = e(692, 406.5),
        B = e(744, 406.5);
      F.box((A[0] + B[0]) / 2, A[1], FL - 0.3, B[0] - A[0], 1.9, 0.1, CN, { k: 3, solid: true });
      F.rail([A, B], FL + 1.6, { h: 1.05, c: '#5a5f60' });
    }
  }
  F.rail(E(...edge, [752, 428]), TP, { style: 'bars', h: 1.05, c: '#6b6f70' });
  F.rail(E([750, 406], [750, 370], [728, 370]), TP, { h: 1.05, c: '#6b6f70' });
  F.rail(E([723, 105], [893, 105]), TP, { h: 1.05, c: '#6b6f70' });
  // wide stair from the foyer up to the terrace (plan and video): climbs along the road side, turns nothing, one landing
  const p = (...a) => a.map((t) => P(...t)),
    CW = (a, b, y, h) => F.wall(...P(...a), ...P(...b), { y, h, t: 0.2, c: '#b9b7ae', k: 3 });
  {
    const a = P(1067, 136.5),
      b = P(1097, 133.5),
      c = P(1119, 133.5),
      y1 = FL + 11 * 0.158,
      o = { c: CN, k: 'stone', rail: 'L', rc: '#6b6f70' };
    F.stair(...a, 90, 4.3, b[0] - a[0], FL, y1, o);
    F.slab(...P(1097, 117), ...P(1119, 152), y1, { t: y1 + 0.3, k: 'stone', c: CN });
    F.stair(...c, 90, 3.65, P(1143, 0)[0] - c[0] + 0.12, y1, TP, { ...o, foot: y1 - 0.2 });
    F.rail(p([1097, 117.5], [1119, 117.5]), y1, { h: 1.0, c: '#6b6f70' });
  }
  CW([1049, 167], [1070, 162.6], TP - 0.35, 1.4);
  CW([1070, 162.6], [1091, 158], FL, TP + 1.05 - FL);
  CW([1091, 158], [1119, 151.4], FL, TP + 1.05 - FL);
  CW([1119, 151.4], [1143, 151.4], FL, TP + 1.05 - FL);
  for (const q of [
    [1079, 138],
    [1126, 138],
    [1079, 167],
    [1126, 167],
  ])
    F.col(...P(...q), q[1] < 150 ? FL : TP, 5.9 - (q[1] < 150 ? FL : TP), { round: true, w: 0.55, c: CD, k: 3 });
  // the terrace runs on over the foyer; under it a shut room, a single door and a wide grey door with four leaves
  F.deck(p([1051, 166.5], [1091, 158], [1119, 151], [1121.4, 151], [1121.4, 191.4], [1081, 191.4], [1081, 229], [1051, 229]), TP, {
    t: 0.35,
    k: 'stone',
    c: '#a7a59d',
    under: CD,
    edge: WH,
  });
  F.mass(p([1069.5, 163], [1121, 151.5], [1121, 191], [1081.5, 191], [1081.5, 229], [1070, 229]), -1, TP - 0.36, {
    style: 'plain',
    fh: 900,
    c: WH,
    parapet: 0,
  });
  F.on(...P(1069.6, 210.5), 0, 270);
  for (let i = 0; i < 4; i++) {
    const x = -1.29 + i * 0.86;
    F.box(x, 0.05, FL, 0.82, 2.6, 0.06, '#7b8184', { k: 5 });
    for (const y of [1.5, 2.1]) F.box(x, 0.085, FL + y, 0.5, 0.4, 0.02, '#2c3336', { k: 5, no: 'n' });
  }
  F.off();
  F.on(...P(1069.6, 187), 0, 270);
  F.box(0, 0.05, FL, 0.95, 2.2, 0.06, '#8d9294', { k: 5 });
  F.off();
  F.on(...P(1069.6, 173), 0, 270);
  for (const y of [1.3, 2.0]) F.box(0, 0.05, FL + y, 1.6, 0.35, 0.05, GL, { k: 5 });
  F.off();
  // the painting is the parapet of that terrace: gears and a bicycle in gold, teal and black lines on white and yellow
  F.wall(...P(1051, 166.5), ...P(1051, 229), { y: TP - 0.6, h: 1.7, t: 0.18, c: '#f3efe2' });
  F.wall(...P(1051, 229), ...P(1081, 229), { y: TP - 0.6, h: 1.7, t: 0.18, c: '#f3efe2' });
  F.on(...P(1051, 197.7), TP - 0.6, 270);
  plate(F, -3.4, -1.1, 0, 1.7, '#ecc75a', 0.1);
  plate(F, 1.4, 3.4, 0, 1.7, '#ecc75a', 0.1);
  {
    const ln = (a, b, c, d, w, k) => {
        const l = hypot(c - a, d - b),
          x = ((-(d - b) / l) * w) / 2,
          y = (((c - a) / l) * w) / 2;
        F.quad(
          [
            [a - x, b - y, 0.115],
            [c - x, d - y, 0.115],
            [c + x, d + y, 0.115],
            [a + x, b + y, 0.115],
          ],
          [0, 0, 1],
          k,
          0,
          [
            [0, 0],
            [l, 0],
            [l, w],
            [0, w],
          ],
        );
      },
      rg = (x, y, R, c, w, t) => {
        const n = 14;
        for (let i = 0; i < n; i++) {
          const a = (i / n) * 2 * PI,
            b = ((i + 1) / n) * 2 * PI;
          ln(x + cos(a) * R, y + sin(a) * R, x + cos(b) * R, y + sin(b) * R, w, c);
          if (t) ln(x + cos(a) * R, y + sin(a) * R, x + cos(a) * (R + 0.09), y + sin(a) * (R + 0.09), 0.09, c);
        }
      };
    F.detail(() => {
      const T = '#1f7f86',
        Y = '#c79a24',
        N = '#22262a';
      rg(-2.5, 0.85, 0.55, T, 0.05, 1);
      rg(-2.5, 0.85, 0.2, T, 0.04);
      rg(-1.6, 0.5, 0.3, N, 0.04, 1);
      rg(2.5, 0.9, 0.6, N, 0.05, 1);
      rg(2.5, 0.9, 0.25, Y, 0.05);
      rg(1.75, 1.3, 0.22, T, 0.04, 1);
      rg(-0.45, 0.55, 0.36, N, 0.045);
      rg(0.75, 0.55, 0.36, N, 0.045);
      for (const [a, b, c, d] of [
        [-0.45, 0.55, -0.1, 1.05],
        [-0.1, 1.05, 0.55, 1.05],
        [0.55, 1.05, 0.15, 0.55],
        [0.15, 0.55, -0.1, 1.05],
        [0.15, 0.55, -0.45, 0.55],
        [0.75, 0.55, 0.5, 1.2],
        [0.5, 1.2, 0.7, 1.25],
        [-0.2, 1.15, 0.02, 1.15],
      ])
        ln(a, b, c, d, 0.045, T);
    });
  }
  F.off();
  F.unsure('Exact drawing of the painted parapet over the foyer: gears and a bicycle seen', ...P(1040, 200), 1.8);
  // small lift housing, and a door out of the stair block
  F.box(...P(1180, 135.5), TP, 1.75, 2.3, 1.9, WH, { solid: true });
  F.on(...P(1087, 190.6), TP, 180);
  F.box(0, 0.04, 0, 0.95, 2.1, 0.06, '#7b8184', { k: 5 });
  F.off();
  // terrace: slatted steel roof on round posts bent round both gardens, curved benches with backs, white tables with dark chairs
  for (const [c, r0, r1, a0, a1, n] of [
    [[985, 245], 70, 112, -96, -264, 20],
    [[856, 400], 76, 106, -12, -152, 18],
  ]) {
    const at = (a, r) => e(c[0] + r * cos(a / DEG), c[1] + r * sin(a / DEG)),
      yb = TP + 2.3,
      seg = (r, y, w, h, k, q) => {
        const m = 8;
        for (let i = 0; i < m; i++) {
          const A = at(a0 + ((a1 - a0) * i) / m, r),
            B = at(a0 + ((a1 - a0) * (i + 1)) / m, r);
          F.box((A[0] + B[0]) / 2, (A[1] + B[1]) / 2, y, w, h, hypot(B[0] - A[0], B[1] - A[1]) + 0.03, k, {
            rot: atan2(B[0] - A[0], B[1] - A[1]) * DEG,
            ...q,
          });
        }
      };
    for (const q of [r0 + 6, r1 - 8]) {
      seg(q, yb - 0.1, 0.07, 0.1, '#4a4f51', { k: 5 });
      for (let i = 0; i < 5; i++)
        F.col(...at(a0 + ((a1 - a0) * (i + 0.1)) / 4.2, q), TP, 2.22, { round: true, w: 0.11, c: '#4a4f51', k: 5 });
    }
    for (let i = 0; i <= n; i++) {
      const a = a0 + ((a1 - a0) * i) / n,
        A = at(a, r0),
        B = at(a, r1);
      F.box((A[0] + B[0]) / 2, (A[1] + B[1]) / 2, yb, 0.1, 0.07, hypot(B[0] - A[0], B[1] - A[1]), '#5a6063', {
        k: 5,
        rot: atan2(B[0] - A[0], B[1] - A[1]) * DEG,
      });
    }
    seg((c[0] > 900 ? 53 : 60) + 10, TP, 0.42, 0.44, CN, { k: 3, solid: true });
    seg((c[0] > 900 ? 53 : 60) + 6.5, TP + 0.44, 0.12, 0.42, CN, { k: 3 });
  }
  for (const [a, b] of [
    [1207, 189],
    [1207, 214],
    [1226, 172],
    [1267, 137],
    [1285, 137],
    [1267, 238],
    [1287, 240],
  ]) {
    const [u, v] = P(a, b);
    F.table(u, v, TP, 0.8, 0.8, { c: '#f1f1ee', cl: '#6b7072' });
    F.detail(() => {
      for (const [x, z, d] of [
        [0.62, 0, 270],
        [-0.62, 0, 90],
        [0, 0.62, 180],
        [0, -0.62, 0],
      ])
        shell(F, u + x, v + z, TP, d, '#33383b');
    });
  }
  F.unsure('Shape of the slatted roof on the café terrace: from one photo and a dashed line', ...e(900, 300), TP + 1.6);
  // the two gardens
  for (const c of [
    [985, 245],
    [856, 402],
  ]) {
    const [u, v] = e(...c);
    F.detail(() => {
      for (let i = 0; i < 7; i++) {
        const a = i * 0.9;
        F.plant(u + cos(a) * 1.7, v + sin(a) * 1.5, 0.1, { h: 0.9 + 0.2 * (i % 3), r: 0.45 });
      }
    });
  }
  F.person(...e(1000, 318), FL, 0, 'b', {
    seat: 0.45,
    hub: e(1000, 337),
    say: ['Ek chai, aur submission ho jayega. Pakka. || One tea, and the submission gets done. Promise.'],
  });
  F.person(...e(1000, 356), FL, 180, 'g', { seat: 0.45, hub: e(1000, 337) });
  F.person(...e(775, 345), FL, 90, 'b', {
    say: ['Upar terrace pe chalein? Seedhi andar se hai. || Shall we go up to the terrace? The stairs are inside.'],
  });
});

// ==== Hostel 7: lobby, inner court, the big dining hall, and three wings above
const h7 = part('h7n', 'Hostel 7', 262, 470, 490, 43, 62, (F, P, Q) => {
  const w = Q.w,
    E = (...a) => a.map((q) => w(...q)),
    HC = 5.35,
    PT = 5.9;
  const cur = [
    [395, 1435],
    [420, 1375],
    [433, 1320],
    [432, 1265],
    [420, 1222],
    [397, 1185],
    [360, 1148],
    [318, 1118],
  ];
  for (const K of [
    [
      [110, 600],
      [375, 600],
      [375, 345],
      [110, 345],
    ],
    [
      [150, 1105],
      [470, 1105],
      [470, 1055],
      [410, 1055],
      [410, 720],
      [470, 720],
      [470, 600],
      [110, 600],
      [110, 850],
      [150, 912],
    ],
    [
      [845, 835],
      [920, 835],
      [920, 600],
      [855, 600],
      [855, 648],
      [757, 648],
      [757, 600],
      [693, 600],
      [693, 712],
      [845, 712],
    ],
    [
      [452, 1622],
      [567, 1556],
      [530, 1500],
      [468, 1437],
      [395, 1435],
      [358, 1458],
    ],
    [
      [682, 1490],
      [812, 1452],
      [920, 1450],
      [920, 1352],
      [765, 1352],
      [640, 1430],
    ],
    [
      [693, 345],
      [757, 345],
      [757, 290],
      [693, 290],
    ],
    [
      [855, 345],
      [920, 345],
      [920, 290],
      [855, 290],
    ],
  ])
    F.mass(E(...K), -1.4, HC, { style: 'plain', fh: 900, c: WH, parapet: 0 });
  F.mass(E([110, 600], [375, 600], [375, 345], [110, 345]), HC, PT, { style: 'plain', fh: 900, c: WH, parapet: 0.9, roof: '#a9a59b' });
  // floors: hall in cream tile, lobby, inner court in stone
  F.deck(
    E(
      [470, 600],
      [693, 600],
      [693, 712],
      [845, 712],
      [845, 835],
      [912, 835],
      [912, 1352],
      [765, 1352],
      [640, 1430],
      [682, 1490],
      [567, 1556],
      [530, 1500],
      [468, 1437],
      ...cur,
      [318, 1105],
      [470, 1105],
      [470, 1055],
      [410, 1055],
      [410, 720],
      [470, 720],
    ),
    FL,
    { no: 'd', t: 1.8, k: 'tile', c: '#d9d2bf', edge: CN },
  );
  F.deck(E([695, 290], [890, 290], [890, 648], [695, 648]), FL, { no: 'd', t: 1.5, k: 'tile', c: '#b9b4a8' });
  F.deck(E([375, 340], [695, 340], [695, 600], [375, 600]), FL - 0.06, { no: 'd', t: 1.2, k: 'stone', c: '#a3a6a2' });
  // roof over hall, kitchen and lobby: a terrace with a rail, nobody gets up there
  F.deck(
    E(
      [110, 600],
      [693, 600],
      [693, 340],
      [920, 340],
      [920, 1450],
      [812, 1452],
      [682, 1490],
      [452, 1622],
      [358, 1458],
      ...cur,
      [310, 1105],
      [150, 1105],
      [150, 912],
      [110, 850],
    ),
    PT,
    { t: PT - HC, k: 'concrete', c: '#a7a59d', under: CD, edge: WH, walk: false },
  );
  F.rail(E([358, 1458], ...cur, [310, 1105], [150, 1105], [150, 912]), PT, { h: 1.05, c: '#8b8478' });
  F.rail(E([920, 1105], [920, 345]), PT, { h: 1.0, c: '#6b6f70' });
  F.rail(E([693, 345], [693, 600]), PT, { h: 1.0, c: '#6b6f70' });
  // glazing: small panes in beige concrete towards the garden, old brown wooden windows towards the verandah
  const Wn = (a, b, o = {}) =>
    glassWall(F, w(...a), w(...b), {
      y: FL,
      h: HC - FL,
      t: 0.22,
      c: CN,
      frame: CN,
      bay: 1.05,
      gap: 0.14,
      sill: 0.35,
      head: 2.3,
      glass: true,
      ...o,
    });
  cur.slice(0, -1).forEach((a, i) => {
    const b = cur[i + 1];
    Wn(a, b);
    const L = along(F, w(...b), w(...a));
    plate(F, -L / 2, L / 2, FL + 2.5, HC - 0.35, GL, 0.13, 5);
    for (let k = 0; k <= 3; k++) F.box(-L / 2 + (L * k) / 3, 0.2, FL - 0.6, 0.12, HC, 0.26, CN, { no: 'nud' });
    F.box(0, 0.18, FL + 3.45, L, 0.12, 0.22, CN, { no: 'n' });
    F.off();
  });
  Wn([470, 600], [693, 600], { bay: 1.6, gap: 0.2, head: 2.6 });
  Wn([682, 1490], [567, 1556], { bay: 1.2, gap: 0.3, head: 2.6 });
  const WD = '#6b3d22';
  glassWall(F, w(912, 835), w(912, 1352), {
    y: FL,
    h: HC - FL,
    t: 0.24,
    c: WD,
    k: 'wood',
    frame: WD,
    bay: 1.15,
    gap: 0.16,
    sill: 0.5,
    head: 2.5,
    glass: true,
    doors: [860, 985, 1160].map((y) => ({ at: ((y - 835) / 1.97) * s_, w: 1.5, h: 2.3 })),
  });
  F.detail(() => {
    for (let y = 845; y < 1350; y += 21) F.box(...w(907, y), FL + 2.75, 0.05, 1.25, 0.5, '#7a4a2b', { k: 'wood' });
  });
  for (const y of [930, 1050, 1225, 1345]) F.box(...w(903, y), FL, 1.6, HC - FL, 0.62, CD, { k: 3, solid: true });
  // hall: round columns, ribs, steel tables with red and grey chairs, serving counter
  for (const [a, b] of [
    [578, 833],
    [752, 833],
    [771, 833],
    [578, 964],
    [752, 964],
    [771, 964],
    [578, 1095],
    [752, 1095],
    [771, 1095],
    [432, 1225],
    [578, 1225],
    [752, 1225],
    [771, 1225],
    [708, 1283],
    [717, 1300],
    [595, 1348],
    [604, 1365],
    [481, 1413],
    [491, 1430],
  ])
    F.col(...w(a, b), FL, HC - FL, { round: true, w: 0.62, c: CD, k: 3 });
  for (const a of [468, 562]) F.box(...w(a, 765), FL, 0.42, HC - FL, 1.5, CD, { k: 3, solid: true });
  F.detail(() => {
    for (let y = 802; y < 1400; y += 65) F.box(...w(665, y), HC - 0.45, 25, 0.45, 0.26, CD, { k: 3, no: 'u' });
    for (let x = 500; x < 900; x += 87) F.box(...w(x, 1060), HC - 0.4, 0.24, 0.4, 29, CD, { k: 3, no: 'u' });
    F.box(...w(672, 1080), HC - 1.15, 0.62, 0.55, 28, '#c6cacb', { k: 5 });
    F.box(...w(610, 1080), HC - 0.75, 0.07, 0.07, 28, '#a8322a', { k: 5 });
  });
  let k = 0;
  const row = (a, b) => {
    const [u, v] = w(a, b),
      c = k++ % 5 < 3 ? '#c9302b' : '#9aa0a3';
    F.table(u, v, FL, 0.8, 2.4, { c: '#aeb4b7', k: 'metal', cl: '#c9cdcd' });
    F.detail(() => {
      for (const s of [-1, 1]) for (const q of [-0.75, 0, 0.75]) shell(F, u + s * 0.62, v + q, FL, s > 0 ? 270 : 90, c);
    });
  };
  for (const x of [541, 608, 650, 692, 723, 802, 846])
    for (const y of [866, 931, 997, 1062, 1127, 1192, 1258]) if (!(x === 723 && y > 1200) && !(x === 692)) row(x, y);
  for (const [x, y] of [
    [588, 640],
    [640, 640],
    [588, 697],
    [640, 697],
    [618, 768],
    [424, 1150],
    [470, 1150],
    [474, 1330],
    [541, 1330],
    [650, 1330],
  ])
    row(x, y);
  F.box(...w(446, 905), FL, 0.7, 0.9, 13, '#c3c9cb', { k: 5, solid: true });
  F.box(...w(446, 905), FL + 0.9, 0.8, 0.04, 13.1, '#d6dadb', { k: 5 });
  F.detail(() => {
    for (let i = 0; i < 9; i++) F.box(...w(446, 800 + i * 26), FL + 0.95, 0.5, 0.16, 0.9, '#a9b0b3', { k: 5 });
    for (let i = 0; i < 5; i++) F.box(...w(446, 820 + i * 45), FL + 1.5, 0.5, 0.03, 2.2, '#d6dadb', { k: 5 });
  });
  F.box(...w(440, 1107), FL + 1.9, 3.0, 1.5, 0.05, '#1f5a66');
  F.sign('This is a\nDINING hall', ...w(440, 1108.5), FL + 2.0, 2.4, 1.2, 'S', { bg: '#1f5a66', fg: '#f3f1e6', board: false });
  F.unsure('The rest of the words on the dining hall wall', ...w(440, 1125), 1.7);
  for (const x of [520, 640, 760, 870]) for (const y of [880, 1010, 1140, 1270]) F.tube(...w(x, y), HC - 0.6, 'S', { r: 7.5, p: 0.7 });
  for (const [x, y] of [
    [560, 660],
    [610, 1390],
    [640, 780],
  ])
    F.tube(...w(x, y), HC - 0.5, 'E', { r: 7 });
  for (const x of [560, 665, 790]) for (const y of [900, 1030, 1160, 1290]) F.fan(...w(x, y), HC - 0.5);
  // lobby of Hostels 7 and 8: two storeys high, glass on both sides, dark slatted desk, yellow and grey armchairs
  glassWall(F, w(695, 345), w(695, 600), {
    y: FL,
    h: HC - FL,
    t: 0.2,
    c: CN,
    frame: CN,
    bay: 1.3,
    gap: 0.16,
    sill: 0.3,
    head: 2.4,
    glass: true,
    doors: [{ at: 1.3, w: 1.4, h: 2.3 }],
  });
  glassWall(F, w(890, 345), w(890, 600), {
    y: FL,
    h: HC - FL,
    t: 0.2,
    c: CN,
    frame: CN,
    bay: 1.3,
    gap: 0.16,
    sill: 0.3,
    head: 2.4,
    glass: true,
    doors: [435, 500].map((y) => ({ at: ((y - 345) / 1.97) * s_, w: 1.5, h: 2.3 })),
  });
  for (const [x, s] of [
    [695, -1],
    [890, 1],
  ]) {
    F.on(...w(x, 472), 0, s * 90);
    const L = (255 / 1.97) * s_;
    plate(F, -L / 2 + 0.2, L / 2 - 0.2, FL + 2.75, HC - 0.3, '#8fa3ab', 0.12, 5);
    for (let i = 0; i <= 10; i++) F.box(-L / 2 + 0.2 + ((L - 0.4) * i) / 10, 0.16, FL + 2.6, 0.1, HC - FL - 2.7, 0.2, CN, { no: 'nud' });
    F.off();
    for (const y of [403, 467, 532]) F.box(...w(x - s * 14, y), FL, 0.8, HC - FL, 0.36, CD, { k: 3, solid: true });
  }
  F.box(...w(742, 432), FL, 0.75, 1.1, 2.4, '#2b2523', { k: 'wood', solid: true });
  F.detail(() => {
    for (let i = 0; i < 13; i++) F.box(...w(749.5, 412 + i * 3.4), FL + 0.05, 0.05, 1.0, 0.08, '#40342f', { k: 'wood' });
  });
  const sofa = (x, y, dir, c, W = 0.85) => {
    const [u, v] = w(x, y),
      a = dir / DEG;
    F.box(u, v, FL + 0.12, W, 0.33, 0.8, c, { k: 'cloth', rot: dir, solid: true });
    F.detail(() => {
      F.box(u - sin(a) * 0.34, v - cos(a) * 0.34, FL + 0.45, W, 0.42, 0.16, c, { k: 'cloth', rot: dir });
      for (const s of [-1, 1])
        F.box(u + s * cos(a) * (W / 2), v - s * sin(a) * (W / 2), FL + 0.1, 0.12, 0.52, 0.8, c, { k: 'cloth', rot: dir });
    });
  };
  sofa(715, 500, 90, '#dfa32a', 1.6);
  sofa(715, 562, 90, '#dfa32a', 1.6);
  sofa(740, 476, 0, '#8d9398');
  sofa(740, 531, 180, '#8d9398');
  sofa(740, 588, 180, '#8d9398');
  for (const y of [503, 560]) F.table(...w(740, y), FL, 0.6, 0.7, { h: 0.42, c: '#3a3532' });
  for (const [x, y] of [
    [790, 390],
    [790, 480],
    [790, 560],
    [805, 315],
  ])
    F.tube(...w(x, y), HC - 0.2, 'S', { r: 7.5, p: 0.8 });
  F.box(...w(806, 292), FL, 4.6, 2.3, 0.12, '#6b7072', { k: 5, solid: true });
  F.box(...w(806, 646), FL, 1.9, 2.2, 0.1, '#6b7072', { k: 5 });
  for (const [x, y, d] of [
    [725, 346.5, 0],
    [887, 346.5, 0],
    [725, 598.5, 180],
    [887, 598.5, 180],
  ]) {
    F.on(...w(x, y), 0, d);
    F.box(0, 0.04, FL, 1.3, 2.2, 0.05, '#b7bcbd', { k: 5 });
    F.box(0, 0.07, FL, 0.03, 2.2, 0.03, '#5a5f60', { k: 5 });
    F.off();
  }
  F.unsure('Lifts, office and upper floors of Hostel 7: doors stay shut', ...w(806, 330), 1.8);
  // inner court: garden bed, concrete stair up to a shut landing
  F.box(...w(425, 520), FL - 0.06, 4.2, 0.25, 7.4, '#6e4a34', { k: 'leaf' });
  F.detail(() => {
    for (let i = 0; i < 9; i++) F.plant(...w(395 + ((i * 37) % 75), 415 + ((i * 53) % 175)), FL + 0.1, { h: 0.9 + 0.3 * (i % 3), r: 0.5 });
  });
  // round concrete stair to the lounge (both plans, photograph): up beside a middle wall, round a half landing, back up to the double door
  {
    const d = [-0.646, 0.763],
      o = [0.763, 0.646],
      pt = (s, q) => P(518 + (d[0] * s + o[0] * q) / s_, 253 + (d[1] * s + o[1] * q) / s_),
      D = atan2(d[0], d[1]) * DEG,
      Lf = 3.3,
      W = 1.9,
      w0 = W / 2 + 0.15,
      R = W + 0.15,
      y0 = FL - 0.06,
      yl = y0 + 9 * 0.1506,
      yt = 3.15,
      c = '#a6a7a2',
      k = 'concrete',
      A = [...Array(9).keys()].map((i) => pt(Lf + R * sin((i / 8) * PI), R * cos((i / 8) * PI)));
    F.stair(...pt(0, w0), D, W, Lf, y0, yl, { c, k, rail: 'L' });
    F.stair(...pt(Lf, -w0), D + 180, W, Lf, yl, yt, { c, k, rail: 'L', foot: yl - y0 + 0.2 });
    F.deck(A, yl, { t: yl + 0.3, k, c, edge: c });
    for (let i = 0; i < 8; i++) F.wall(...A[i], ...A[i + 1], { y: -0.3, h: yl + 1.25, t: 0.18, c, k: 3 });
    F.box(...pt(Lf / 2 + 0.05, 0), -0.3, 0.28, yt + 1.2, Lf + 0.1, c, { k: 3, rot: D, solid: true });
    F.deck(
      [
        [500, 232],
        [537, 232],
        [537, 253],
        [518, 253],
        [502.8, 240.2],
        [500, 238],
      ].map((q) => P(...q)),
      yt,
      { t: 0.28, k, c, under: CD, edge: c },
    );
    F.rail(
      [
        [519, 253],
        [537, 253],
        [537, 232.5],
      ].map((q) => P(...q)),
      yt,
      { h: 1.05, c: '#5a5f60' },
    );
    F.rail(
      [
        [500, 232.5],
        [500, 238],
        [502.6, 240],
      ].map((q) => P(...q)),
      yt,
      { h: 1.05, c: '#5a5f60' },
    );
    F.box(...P(534, 250.5), 0, 0.3, yt - 0.28, 0.3, CD, { k: 3, solid: true });
    F.tube(...P(515, 240), yt - 0.32, 'E', { p: 0.5 });
  }
  // first-floor gallery over the east half of the lobby (plan of the first floor, video): bar rail, nobody gets up there
  F.deck(
    [
      [579, 229],
      [648, 229],
      [648, 358],
      [593, 358],
      [603, 260],
    ].map((q) => P(...q)),
    3.15,
    { t: 0.3, k: 'concrete', c: '#a3a6a2', under: '#d9d8d2', edge: WH, walk: false },
  );
  F.rail(
    [
      [579, 229.5],
      [603, 260],
      [593, 357.5],
    ].map((q) => P(...q)),
    3.15,
    { h: 1.05, c: '#6b6f70' },
  );
  for (const y of [395, 480, 565]) F.tube(...w(845, y), 2.8, 'S', { r: 6, p: 0.6 });
  // drinks machine, bins in four colours, a screen
  F.box(...w(874, 392), FL, 0.8, 1.85, 0.75, '#a32a26', { k: 5, solid: true });
  F.box(...w(866.7, 392), FL + 0.65, 0.03, 1.0, 0.6, '#2c3336', { k: 5 });
  ['#1f2123', '#2f7a4c', '#b3302a', '#2f55a4'].forEach((c, i) => F.box(...w(874, 556 + i * 9), FL, 0.42, 0.8, 0.42, c, { solid: true }));
  F.box(...w(806, 294.5), FL + 2.35, 1.3, 0.75, 0.06, '#14181a', { k: 5 });
  F.unsure('Where machine, bins and screens stand in the lobby: seen, places are a guess', ...w(850, 560), 1.7);
  // names between the two doors to the verandah
  F.on(...w(890, 467.5), 0, 90);
  for (const s of [-1, 1]) {
    F.box(s * 0.52, 0.14, FL + 0.75, 1.0, 1.55, 0.05, '#6b7072', { k: 5 });
    F.sign(s < 0 ? '\u2190 H7\nLADY OF\nTHE LAKE' : 'H8 \u2192\nWOODLANDS', s * 0.52, 0.17, FL + 0.8, 0.9, 1.4, 'S', {
      bg: '#f4f5f2',
      fg: s < 0 ? '#1f7f86' : '#e07a26',
      board: false,
    });
  }
  F.off();
  // verandah towards the big court, and the stepped seats at its end
  F.deck(E([890, 340], [985, 340], [985, 870], [1000, 960], [1043, 1088], [1043, 1228], [912, 1228], [912, 835], [890, 835]), FL, {
    no: 'd',
    t: 1.5,
    k: 'stone',
    c: STN,
    edge: CN,
  });
  F.deck(E([921, 350], [992, 350], [992, 870], [1008, 960], [1050, 1082], [1050, 1236], [921, 1236]), FL + 3.05, {
    t: 0.22,
    k: 'concrete',
    c: '#b9b3a5',
    under: CD,
    edge: CN,
    walk: false,
  });
  for (const [a, b] of [
    [985, 403],
    [985, 467],
    [985, 532],
    [985, 600],
    [985, 636],
    [985, 703],
    [985, 745],
    [985, 790],
    [985, 833],
    [983, 877],
    [988, 920],
    [994, 965],
    [1006, 1008],
    [1040, 1095],
    [1040, 1138],
    [1040, 1225],
    [925, 1225],
  ])
    F.box(...w(a, b), FL, 0.42, 3, 0.2, CD, { k: 3, solid: true });
  for (const y of [420, 560, 700, 850, 1000, 1150]) F.tube(...w(950, y), FL + 3, 'S', { p: 0.6 });
  for (const [a, b] of [
    [902, 385],
    [902, 560],
  ])
    F.bench(...w(a, b), FL, 1.8, 90, { c: CN });
  F.tiers(...w(978, 1254), 180, 6.5, 3, { run: 0.6, rise: 0.17, y: 0, c: CN, foot: 1 });
  F.unsure('Kitchen of the dining hall and the washrooms beside it: shut', ...w(480, 1000), 1.8);
  tower(
    F,
    [
      [432, 880],
      [602, 787],
      [662, 787],
      [662, 355],
      [255, 355],
      [255, 480],
      [275, 517],
      [333, 487],
      [333, 455],
      [563, 455],
      [563, 683],
      [378, 785],
    ].map((q) => P(...q)),
    PT,
    8,
    [
      {},
      { t: 'b' },
      {
        bo: [
          [3.4, 5, 0, 4, '#2f62b5'],
          [36, 5, 4, 4, '#2f62b5'],
        ],
      },
      {},
      { t: 'l' },
      { t: 'b' },
      { t: 'b' },
      { t: 'b' },
      {},
      { bo: [[3, 4.6, 2, 4, '#2f62b5']] },
      {},
      { t: 'l' },
    ],
  );
  for (const [a, b, x, y] of [
    [300, 400, 7, 7],
    [640, 440, 4.4, 7],
    [610, 760, 7, 5],
  ])
    F.box(...P(a, b), 29.1, x, 3.4, y, WH);
  F.arrive('Hostel 7', ...P(715, 480), 0.1, 270);
  F.person(...w(806, 420), FL, 270, 'b', {
    say: [
      'Lift ke liye line lagi hai, chaar floor toh chal hi lete hain. || There is a queue for the lift. Four floors, we can walk that.',
    ],
  });
  F.person(...w(660, 905), FL, 0, 'b', {
    say: ['@meal Aaj paneer hai kya? Line dekh ke lag raha hai. || Is it paneer today? From the queue it looks like it.'],
  });
  F.person(...w(470, 870), FL, 270, 'g', { say: ['@meal Bhaiya, thoda aur chawal. || A little more rice, please.'] });
  F.person(...w(950, 900), FL, 180, 'g', { say: ['Yeh raasta seedha Hostel 21 jaata hai. || This path goes straight to Hostel 21.'] });
});

// ==== covered path from the dining verandah to Hostel 21
const link = part('h7link', 'Hostel 7', -1, 900, 700, 43, 30, (F, P) => {
  const a = P(727, 671),
    b = P(827, 671),
    c = P(1080.5, 767),
    y1 = -1.05;
  F.slab(a[0] - 0.1, a[1] - 1.25, b[0] + 0.3, b[1] + 1.25, FL, { t: 0.9, k: 'stone', c: STN, edge: CN });
  const d = [c[0] - b[0], c[1] - b[1]],
    L = hypot(...d),
    dir = atan2(-d[0], -d[1]) * DEG,
    s = sin(dir / DEG),
    e = cos(dir / DEG);
  F.stair(c[0], c[1], dir, 2.5, L + 0.05, y1, FL, { rise: 0.03, k: 'stone', c: STN, rail: 'none' });
  const post = (u, v, y) => F.box(u, v, y, 0.1, 2.75, 0.1, '#5f6466', { k: 5, solid: true, no: 'ud' });
  for (let i = 0; i <= 3; i++) for (const q of [-1.17, 1.17]) post(a[0] + 1 + ((b[0] - a[0] - 1) * i) / 3, a[1] + q, FL);
  F.box((a[0] + b[0]) / 2, a[1], FL + 2.7, b[0] - a[0] + 1.2, 0.24, 3.1, CD, { k: 3 });
  for (let i = 1; i <= 8; i++) {
    const f = i / 8 - 0.02,
      y = FL + (y1 - FL) * f;
    for (const q of [-1.17, 1.17]) post(b[0] + d[0] * f + e * q, b[1] + d[1] * f - s * q, y - 0.05);
  }
  for (let i = 0; i < 8; i++) {
    const f = (i + 0.5) / 8;
    F.box(b[0] + d[0] * f, b[1] + d[1] * f, FL + (y1 - FL) * f + 2.68, 3.1, 0.24, L / 8 + 0.12, CD, { k: 3, rot: dir });
  }
  for (const f of [0.2, 0.6]) F.tube(b[0] + d[0] * f, b[1] + d[1] * f, FL + (y1 - FL) * f + 2.6, 'E', { p: 0.5 });
  F.person(b[0] + d[0] * 0.5, b[1] + d[1] * 0.5, FL + (y1 - FL) * 0.5, 300, 'g', {
    say: ['Baarish mein yahi ek raasta sookha rehta hai. || In the rain this is the only way that stays dry.'],
  });
});

// ==== Hostel 21, east of the court: wing on stilts, entrance lobby and study
const h21 = part('h21n', 'Hostel 21', 252, 1200, 780, 41.6, 62, (F, P, Q) => {
  const q = Q.s,
    E = (...a) => a.map((t) => q(...t)),
    fl = 0.35,
    CL = 3.25,
    p = (...a) => a.map((t) => P(...t));
  F.deck(p([1182, 425], [1205, 425], [1205, 440], [1301, 440], [1301, 846], [1182, 846]), fl, {
    no: 'd',
    t: 1.6,
    k: 'stone',
    c: STN,
    edge: CN,
  });
  F.deck(
    E(
      [395, 160],
      [415, 108],
      [517, 150],
      [497, 200],
      [507, 237],
      [530, 250],
      [553, 237],
      [567, 205],
      [606, 205],
      [606, 291],
      [212, 291],
      [212, 252],
      [360, 252],
    ),
    fl,
    { no: 'd', t: 1.6, k: 'stone', c: STN, edge: CN },
  );
  // stilts, the shut rooms between them, the closed floor above
  for (const y of [443, 508, 573, 638, 703]) blade(F, ...P(1218, y), 90, fl, 3.3);
  for (const x of [1218, 1288]) for (const y of [750, 798]) blade(F, ...P(x, y), 90, fl, 5.9);
  F.mass(p([1245, 530], [1300, 530], [1300, 443], [1245, 443]), -1, 3.3, { style: 'plain', fh: 900, c: WH, parapet: 0 });
  F.mass(p([1262, 640], [1300, 640], [1300, 572], [1262, 572]), -1, 3.3, { style: 'plain', fh: 900, c: WH, parapet: 0 });
  F.mass(p([1203, 702], [1302, 702], [1302, 442], [1203, 442]), 3.3, 5.9, { style: 'plain', fh: 900, c: WH, parapet: 0, under: CD });
  grid(F, P(1203, 520), P(1203, 700), 4.2, 5.0, 12, 1);
  grid(F, P(1302, 700), P(1302, 445), 4.2, 5.0, 16, 1);
  grid(F, P(1300, 528), P(1300, 447), 1.0, 2.6, 8, 2);
  for (const [a, b] of [
    [1230, 480],
    [1235, 600],
    [1250, 730],
    [1250, 800],
  ])
    F.tube(...P(a, b), b > 700 ? 5.8 : 3.25, 'S', { r: 8 });
  F.unsure('What the shut rooms between the stilts of Hostel 21 hold', ...P(1238, 520), 1.6);
  // closed blocks round the lounge: stair, lifts, office, washrooms
  const M = (...r) => F.mass(E(...r), -1, CL, { style: 'plain', fh: 900, c: WH, parapet: 0 });
  M([212, 365], [345, 365], [345, 291], [212, 291]);
  M([727, 470], [842, 470], [842, 290], [603, 290], [603, 352], [727, 352]);
  M([473, 612], [563, 612], [563, 645], [682, 645], [682, 420], [603, 420], [603, 440], [565, 440], [565, 495], [473, 495]);
  grid(F, q(842, 468), q(842, 295), 1.0, 2.6, 7, 2);
  F.deck(
    E(
      [212, 365],
      [360, 365],
      [372, 400],
      [398, 427],
      [435, 440],
      [473, 440],
      [473, 825],
      [212, 825],
      [212, 692],
      ...arc([235, 592], 100, 90, -90, 10),
      [212, 492],
    ),
    fl,
    { no: 'd', t: 1.6, k: 'tile', c: '#c9c4b6', edge: CN },
  );
  F.deck(
    E(
      [345, 291],
      [603, 291],
      [603, 352],
      [727, 352],
      [727, 420],
      [603, 420],
      [603, 440],
      [565, 440],
      [565, 495],
      [473, 495],
      [473, 440],
      [435, 440],
      [398, 427],
      [372, 400],
      [360, 365],
      [345, 365],
    ),
    fl,
    { no: 'd', t: 1.6, k: 'tile', c: '#c9c4b6', edge: CN },
  );
  // second podium floor and terrace above
  const up = E(
    [212, 291],
    [842, 291],
    [842, 470],
    [682, 470],
    [682, 645],
    [473, 645],
    [473, 825],
    [212, 825],
    [212, 692],
    ...arc([235, 592], 100, 90, -90, 8),
    [212, 492],
  );
  F.mass(up, CL, 5.58, { style: 'plain', fh: 900, c: WH, under: CD, parapet: 0 });
  F.deck(up, 5.88, { t: 0.32, k: 'concrete', c: '#a7a59d', walk: false, edge: CN });
  grid(F, q(603, 291), q(215, 291), 4.0, 5.1, 14, 1);
  grid(F, q(212, 825), q(473, 825), 4.0, 5.1, 10, 1);
  F.rail(E([212, 492], ...arc([235, 592], 100, -90, 90, 8), [212, 692], [212, 825], [473, 825], [473, 697]), 5.88, {
    h: 1.05,
    c: '#6b6f70',
  });
  const Wn = (a, b, o = {}) =>
      glassWall(F, q(...a), q(...b), {
        y: fl,
        h: CL - fl,
        t: 0.2,
        c: CN,
        frame: CN,
        bay: 1.05,
        gap: 0.18,
        sill: 0.85,
        head: 2.45,
        glass: true,
        ...o,
      }),
    ar = arc([235, 592], 100, -90, 90, 10);
  Wn([345, 291], [603, 291], { sill: 0.3, doors: [447, 502].map((x) => ({ at: ((x - 345) / 1.985) * s_, w: 1.5, h: 2.3 })) });
  Wn([212, 492], ar[0]);
  for (let i = 0; i < 10; i++) Wn(ar[i], ar[i + 1], { bay: 0.9 });
  Wn([212, 692], [212, 825], { bay: 1.6, gap: 0.5 });
  Wn([212, 825], [473, 825]);
  Wn([473, 825], [473, 612], { bay: 1.4, gap: 0.35, doors: [{ at: ((825 - 662) / 1.985) * s_, w: 1.3, h: 2.2 }] });
  F.wall(...q(212, 365), ...q(212, 492), { y: fl, h: CL - fl, t: 0.2, c: WH, holes: [{ at: (55 / 1.985) * s_, w: 1.4, y0: 0, h: 2.2 }] });
  // entrance lobby, only what the plan of the ground floor draws: curved glazed wall with a bench, sofa group, round table, long bench, lifts, reception desk
  const cw = [
    [345, 365],
    [360, 366],
    [366, 388],
    [380, 410],
    [402, 428],
    [435, 440],
  ];
  for (let i = 0; i < 5; i++)
    glassWall(F, q(...cw[i]), q(...cw[i + 1]), {
      y: fl,
      h: CL - fl,
      t: 0.14,
      c: '#dcdad2',
      frame: CN,
      bay: 1.2,
      gap: 0.1,
      sill: 0.9,
      head: 2.4,
      glass: true,
    });
  F.wall(...q(435, 440), ...q(473, 440), { y: fl, h: CL - fl, t: 0.14, c: '#e9e6da', holes: [{ at: 1.06, w: 1.3, y0: 0, h: 2.2 }] });
  F.wall(...q(682, 421), ...q(727, 421), { y: -0.6, h: CL + 0.6, t: 0.16, c: WH });
  F.box(...q(725, 386), fl, 0.05, 2.1, 1.1, '#6b7072', { k: 5 });
  for (const x of [625, 658, 691]) F.box(...q(x, 353.5), fl, 1.15, 2.15, 0.06, '#9aa0a3', { k: 5 });
  const GY = '#b9b7b0',
    st = (x, y, d, w) => {
      const [u, v] = P(x, y),
        a = d / DEG;
      F.box(u, v, fl + 0.1, w, 0.34, 0.8, GY, { k: 'cloth', rot: d, solid: true });
      F.detail(() => F.box(u - sin(a) * 0.33, v - cos(a) * 0.33, fl + 0.44, w, 0.38, 0.14, GY, { k: 'cloth', rot: d }));
    };
  st(1070, 852, 0, 2.0);
  st(1057.5, 865, 90, 0.85);
  st(1082.5, 865, 270, 0.85);
  F.table(...P(1070, 865), fl, 1.0, 0.6, { h: 0.42, c: '#cfcdc6' });
  {
    const [u, v] = P(1072, 887);
    F.col(u, v, fl, 0.74, { round: true, w: 0.8, c: '#dedcd5' });
    for (const s of [-1, 1]) F.col(u + s * 0.75, v, fl, 0.45, { round: true, w: 0.36, c: GY });
  }
  for (let i = 1; i < 4; i++) {
    const A = q(...cw[i]),
      B = q(...cw[i + 1]),
      l = hypot(B[0] - A[0], B[1] - A[1]),
      N = [(B[1] - A[1]) / l, -(B[0] - A[0]) / l];
    F.box((A[0] + B[0]) / 2 + N[0] * 0.35, (A[1] + B[1]) / 2 + N[1] * 0.35, fl, 0.42, 0.45, l * 0.92, GY, {
      rot: atan2(B[0] - A[0], B[1] - A[1]) * DEG,
      solid: true,
    });
  }
  F.box(...P(1176, 865), fl, 0.5, 0.45, 2.6, GY, { solid: true });
  F.box(...q(519, 470), fl, 3.5, 1.05, 0.6, '#d3d1c9', { solid: true });
  F.box(...q(487, 450), fl, 0.6, 1.05, 1.7, '#d3d1c9', { solid: true });
  for (const [a, b] of [
    [400, 330],
    [470, 330],
    [540, 330],
    [440, 390],
    [540, 410],
    [660, 385],
  ])
    F.tube(...q(a, b), CL - 0.25, 'E', { p: 0.7, w: 1.6 });
  F.col(...q(474, 317), fl, CL - fl, { w: 0.4, d: 1.3, c: CD, k: 3 });
  F.unsure('Entrance lobby of Hostel 21: from the architects plan only, no photo found', ...q(520, 425), 1.6);
  F.unsure('Lounge (first floor) and gym of Hostel 21: on the plan, no picture, shut', ...q(700, 405), 1.6);
  // study: teal wall, long white tables, counter along the windows, black mesh chairs
  F.box(...q(470.5, 550), fl, 0.05, CL - fl, 5.6, '#1f6d74');
  const T = (a, b, W, D, n) => {
    const [u, v] = q(a, b);
    F.table(u, v, fl, W, D, { c: '#f0efe9', cl: '#8d9290' });
    for (let i = 0; i < n; i++)
      for (const s of [-1, 1]) F.chair(u - W / 2 + ((i + 0.5) * W) / n, v + s * (D / 2 + 0.35), fl, s > 0 ? 180 : 0, { c: '#222528' });
  };
  for (const y of [502, 557, 612]) T(400, y, 2.2, 1.2, 3);
  T(400, 702, 2.9, 1.3, 4);
  T(400, 760, 2.9, 1.3, 4);
  T(300, 760, 2.9, 1.3, 4);
  F.box(...q(343, 814), fl + 0.72, 13.4, 0.05, 0.55, '#efeee8');
  F.box(...q(462, 770), fl + 0.72, 0.5, 0.05, 5, '#efeee8');
  for (let i = 0; i < 11; i++) F.chair(...q(236 + i * 21, 803), fl, 0, { c: '#222528' });
  for (let i = 0; i < 9; i++) {
    const a = (-78 + i * 19.5) / DEG;
    F.chair(...q(235 + 132 * cos(a), 592 + 132 * sin(a)), fl, 270 - a * DEG, { c: '#222528' });
  }
  F.detail(() => {
    for (let i = 0; i < 10; i++) {
      const a = (-81 + i * 18) / DEG;
      F.box(...q(235 + 113 * cos(a), 592 + 113 * sin(a)), fl + 0.72, 0.42, 0.05, 2.0, '#efeee8', { rot: -a * DEG });
    }
  });
  for (const [a, b] of [
    [343, 551],
    [453, 551],
    [343, 636],
    [453, 636],
    [233, 720],
    [343, 720],
    [453, 720],
    [233, 805],
    [343, 805],
    [453, 805],
  ])
    F.col(...q(a, b), fl, CL - fl, { round: true, w: 0.42, c: CD, k: 3 });
  F.box(...q(343, 452), fl, 0.45, CL - fl, 1.4, CD, { k: 3, solid: true });
  for (const [a, b] of [
    [300, 420],
    [400, 480],
    [400, 560],
    [400, 640],
    [400, 730],
    [290, 740],
    [330, 790],
  ])
    F.tube(...q(a, b), CL - 0.1, 'E', { r: 7, p: 0.8 });
  for (const [a, b] of [
    [420, 520],
    [420, 600],
    [350, 740],
  ])
    F.fan(...q(a, b), CL);
  F.detail(() => F.box(...q(425, 600), CL - 0.3, 0.09, 0.09, 14, '#a8322a', { k: 5 }));
  F.detail(() => {
    for (let i = 0; i < 8; i++) F.plant(...q(225 + ((i * 41) % 75), 540 + ((i * 29) % 110)), 0, { h: 0.9 + 0.3 * (i % 3), r: 0.5 });
  });
  // stilts under the west and south ends
  for (const y of [318, 452]) blade(F, ...q(83, y), 0, -0.4, 5.9);
  for (const x of [515, 655]) blade(F, ...q(x, 697), 90, -0.4, 5.9);
  tower(
    F,
    p([1118, 1050], [1222, 1050], [1222, 935], [1303, 935], [1303, 442], [1203, 442], [1203, 835], [922, 835], [922, 947], [1118, 947]),
    5.9,
    8,
    [
      { t: 'b' },
      {},
      { t: 'b' },
      {
        bo: [
          [7.7, 5, 1, 3, '#8e2a5a'],
          [15.5, 5, 4, 4, '#c98078'],
        ],
      },
      { t: 'l' },
      {
        bo: [
          [4, 4.6, 4, 4, '#c98078'],
          [31.5, 5, 0, 4, '#c98078'],
        ],
      },
      { bo: [[11.8, 4.6, 4, 4, '#b5485a']] },
      { t: 'b' },
      {},
      { t: 'b' },
    ],
  );
  for (const [a, b, x, y] of [
    [1280, 600, 4.2, 8],
    [1180, 860, 7, 4.6],
    [1200, 990, 4.2, 8],
  ])
    F.box(...P(a, b), 29.1, x, 3.4, y, WH);
  F.unsure('Rooms and terraces of Hostel 21: seen in a video, floors stay shut', ...P(1195, 720), 1.7);
  F.entrance(...q(475, 291), 180, 5);
  F.arrive('Hostel 21', ...P(1190, 640), fl, 190);
  F.person(...q(560, 378), fl, 200, 'b', {
    say: ['Lounge upar hai. Neeche sirf baith ke wait karo. || The lounge is upstairs. Down here you just sit and wait.'],
  });
  F.person(...q(440, 580), fl, 0, 'g', {
    say: ['Seat rakh lena, main paani leke {aata|aati} hoon. || Keep my seat, I will bring some water.'],
  });
  F.person(...P(1250, 770), fl, 270, 'g', {
    say: ['Naya hostel hai. Lift abhi tak sharma rahi hai. || It is a new hostel. The lift is still shy.'],
  });
});

// ==== the open ground between them
const yard = part('hcourt', 'Hostels 7, 8 and 21', -1, 900, 560, 42, 95, (F, P) => {
  pave(F, P, 200, 40, 1303, 104, 24, { x: 1, up: 0.06 });
  pave(F, P, 1306, 60, 1420, 1000, 26, { up: 0.05 });
  for (const [a, b, c] of [
    [1318, 460, 840],
    [1336, 470, 560],
    [1395, 470, 840],
  ]) {
    const A = P(a, b),
      B = P(a, c);
    bikes(F, A[0], A[1], B[0], B[1], (u, v) => H0(F, u, v) + 0.2, round((c - b) / 9), { turn: 8 });
  }
  // basketball court: grey concrete, white lines, two posts
  {
    const A = P(1011, 481),
      B = P(1139, 729),
      c = P(1075, 605);
    let y = -9;
    for (const u of [A[0], B[0]]) for (const v of [A[1], B[1], c[1]]) y = max(y, H0(F, u, v));
    y += 0.05;
    F.slab(...A, ...B, y, { t: 1.4, k: 'concrete', c: '#8f918e', edge: '#7d7f7c' });
    const W = B[0] - A[0],
      L = B[1] - A[1];
    F.on(...c, 0, 0);
    const ln = (u, v, w, d) => F.box(u, v, y, w, 0.012, d, '#e9e9e4', { no: 'dnsew' });
    for (const s of [-1, 1]) {
      ln(s * (W / 2 - 0.5), 0, 0.07, L - 1);
      ln(0, s * (L / 2 - 0.5), W - 1, 0.07);
      for (const e of [-1, 1]) ln(e * 2.45, s * (L / 2 - 3.4), 0.07, 5.8);
      ln(0, s * (L / 2 - 6.3), 4.9, 0.07);
      F.box(0, s * (L / 2 + 0.1), y - 0.5, 0.16, 3.9, 0.16, '#4a4f51', { k: 5, solid: true });
      F.box(0, s * (L / 2 - 0.5), y + 3.2, 0.12, 0.12, 1.3, '#4a4f51', { k: 5 });
      F.box(0, s * (L / 2 - 1.15), y + 2.85, 1.8, 1.05, 0.05, '#e9ecec');
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * 2 * PI;
        F.box(sin(a) * 0.23, s * (L / 2 - 1.45) + cos(a) * 0.23, y + 3.0, 0.19, 0.03, 0.03, '#d9602f', { k: 5, rot: a * DEG });
      }
    }
    ln(0, 0, W - 1, 0.07);
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * 2 * PI;
      F.box(sin(a) * 1.8, cos(a) * 1.8, y, 0.72, 0.012, 0.07, '#e9e9e4', { rot: a * DEG, no: 'dnsew' });
    }
    F.off();
    F.person(c[0] - 1, c[1] + 8, y, 0, 'b', { say: ['Ek banda kam hai. Khelega kya? || We are one short. Will you play?'] });
    F.person(c[0] + 1.6, c[1] + 9.5, y, 200, 'b');
  }
  {
    const A = P(688, 764),
      B = P(808, 820);
    let y = -9;
    for (const u of [A[0], B[0]]) for (const v of [A[1], B[1]]) y = max(y, H0(F, u, v));
    y += 0.04;
    F.slab(...A, ...B, y, { t: 1.2, k: 'concrete', c: '#9a9b97' });
    F.on(...P(748, 792), 0, 0);
    for (const s of [-1, 1]) {
      F.box(0, s * 2.9, y, 12.6, 0.012, 0.06, '#eeeeea', { no: 'dnsew' });
      F.box(s * 6.3, 0, y, 0.06, 0.012, 5.8, '#eeeeea', { no: 'dnsew' });
      F.box(0, s * 3.3, y, 0.08, 2.3, 0.08, '#dfe3e1', { k: 5, solid: true });
    }
    F.sheer([0, -3.3], [0, 3.3], y + 1.4, 0.85, '#e9ecec', 'mesh');
    F.off();
  }
  // low concrete seats that divide the court
  const kerb = (pts, h = 0.42) => {
    for (let i = 0; i < pts.length - 1; i++) {
      const a = P(...pts[i]),
        b = P(...pts[i + 1]),
        n = max(1, round(hypot(b[0] - a[0], b[1] - a[1]) / 5));
      for (let j = 0; j < n; j++) {
        const m = [a[0] + ((b[0] - a[0]) * (j + 0.5)) / n, a[1] + ((b[1] - a[1]) * (j + 0.5)) / n],
          L = hypot(b[0] - a[0], b[1] - a[1]) / n;
        F.box(m[0], m[1], H0(F, ...m) - 0.8, 0.4, h + 0.8, L + 0.02, CN, {
          k: 3,
          solid: true,
          rot: atan2(b[0] - a[0], b[1] - a[1]) * DEG,
          no: 'd',
        });
      }
    }
  };
  kerb([
    [832, 398],
    [884, 502],
  ]);
  kerb([
    [884, 502],
    [1040, 427],
  ]);
  {
    const A = P(832, 398),
      B = P(884, 502),
      n = 6,
      d = [(B[0] - A[0]) / hypot(B[0] - A[0], B[1] - A[1]), (B[1] - A[1]) / hypot(B[0] - A[0], B[1] - A[1])];
    for (let i = 0; i < n; i++) {
      const f = (i + 0.5) / n,
        m = [A[0] + (B[0] - A[0]) * f - d[1] * -0.22, A[1] + (B[1] - A[1]) * f - d[0] * 0.22];
      F.box(...m, H0(F, ...m) + 0.06, 0.03, 0.3, 0.5, '#c3c8ca', { k: 5, rot: atan2(d[0], d[1]) * DEG });
    }
  }
  F.unsure('Steel plates on this low wall name donors: left without text', ...P(850, 440), 1.2);
  // wall and planting towards Lake Side Road
  kerb(
    [
      [130, 45],
      [203, 722],
      [405, 892],
      [1004, 1130],
      [1150, 1186],
    ],
    1.0,
  );
  F.detail(() => {
    for (let i = 0; i < 34; i++) {
      const f = i / 34,
        m = P(440 + f * 550, 880 + f * 222);
      F.plant(...m, H0(F, ...m), { h: 1 + 0.3 * (i % 3), r: 0.6 });
    }
  });
  F.unsure('Garden wall along Lake Side Road: on the plan, height and stone not seen', ...P(700, 985), 1.4);
});

// ==== Hostel 6 "Vikings": three stepped wings. Last seen standing in December 2025
// Seen in a video of about 2024: stained grey-white frame, faded pink only on the end columns, ground floor closed with a low wall and green mesh
const PK = '#b8587c',
  V6 = {
    fr: '#d9d3c8',
    fr2: '#d9d3c8',
    pillar: '#c3909c',
    pn: '#ddd6cb',
    body: '#dcd5ca',
    inn: '#e9dcc4',
    top: '#cbc3b7',
    shade: '#c9beb4',
    ledge: '#cbc3b7',
    win: '#3f5f4a',
    cw: 0.28,
    door: '#6b4a30',
    g0: { c: '#d5cdbf', h: 0.9, mesh: '#3f7a52' },
    north: { gaps: [0] },
  };
// the one room seen in a video: cream walls, red floor, two beds, two desks, cupboards in the wall
function room6(F, m, y, u0, u1, r, b, H) {
  for (const e of [u0, u1]) F.wall(e, r, e, b, { y, h: H - 0.2, t: 0.12, c: '#f0e6d2' });
  F.slab(u0 + 0.06, r + 0.09, u1 - 0.06, b - 0.1, y + 0.012, { t: 0.01, k: 'tile', c: '#9a4a38' });
  F.tube(m, (r + b) / 2, y + H - 0.25, 'E', { r: 4.5 });
  F.fan(m, (r + b) / 2, y + H - 0.22);
  for (const s of [-1, 1]) {
    const x = m + s * (u1 - u0) * 0.31;
    F.box(x, b - 1.12, y + 0.12, 0.8, 0.32, 1.85, '#6b4a30', { k: 'wood', solid: true });
    F.detail(() => {
      F.box(x, b - 1.12, y + 0.44, 0.78, 0.1, 1.8, s > 0 ? '#8fa37c' : '#7f98b8', { k: 'cloth' });
      F.box(x, b - 0.45, y + 0.54, 0.55, 0.08, 0.34, '#eee9dc', { k: 'cloth' });
    });
  }
  // desk under the window between the beds, red-brown shelf on one wall, a dark niche in the other
  F.table(m, b - 0.42, y, 0.75, 0.5, { c: '#e9e4da' });
  F.box(m, b - 0.35, y + 0.75, 0.5, 0.32, 0.04, '#14181a', { k: 5 });
  F.detail(() => {
    F.box(u0 + 0.22, b - 1.6, y + 1.45, 0.28, 0.7, 0.6, '#7a3324', { k: 'wood' });
    F.box(u0 + 0.37, b - 1.6, y + 1.8, 0.02, 0.03, 0.56, '#e9dcc4');
    F.box(u1 - 0.08, b - 1.5, y + 1.35, 0.06, 0.5, 1.1, '#4a3a55');
  });
  F.table(u0 + 0.45, b - 2.6, y, 0.7, 0.5, { c: '#8a6a48' });
}
const h6a = long('h6a', 'Hostel 6', 258, [-626.2, -256.5], [-591.2, -347.1], 3.36, 8, 44.9, {
  ...V6,
  south: { open: { 0: [7] }, room: room6 },
  more(F, { h, half }) {
    F.unsure('Whether Hostel 6 still stands: last pictures are of December 2025', -h + 2, -half - 2, 1.7);
    F.unsure('Which door of Hostel 6 this seen room belongs to', -h / 2 - 1, -half - 1.2, 1.7);
    bikes(F, -h + 4, -half - 1.6, -h + 22, -half - 1.6, 0.02, 20);
    // the painted Viking: my own plain shapes, about 1 x 1.7 m in a thin red frame, lettering above
    F.on(-h - 0.02, 0.9, 0.35, 270);
    plate(F, -0.56, 0.56, 0.4, 2.1, '#a8322a', 0.05);
    plate(F, -0.52, 0.52, 0.44, 2.06, '#e3d9c6', 0.06);
    const T = (P, c, d = 0.075) =>
      F.quad(
        P.map(([x, y]) => [x, 0.4 + y, d]),
        [0, 0, 1],
        c,
        0,
        [
          [0, 0],
          [0.4, 0],
          [0.4, 0.4],
          [0, 0.4],
        ],
      );
    T(
      [
        [-0.3, 0.7],
        [0.3, 0.7],
        [0.34, 1.05],
        [-0.34, 1.05],
      ],
      '#dfae87',
    );
    for (const s of [1, -1]) {
      const m = (P) => (s > 0 ? P : P.map(([x, y]) => [-x, y]).reverse());
      T(
        m([
          [0, 0.1],
          [0.2, 0.3],
          [0.36, 0.72],
          [0, 0.72],
        ]),
        '#b5401f',
        0.08,
      );
      T(
        m([
          [0.2, 0.68],
          [0.36, 0.68],
          [0.36, 0.95],
          [0.27, 0.95],
        ]),
        '#b5401f',
        0.082,
      );
      T(
        m([
          [0, 1.05],
          [0.36, 1.05],
          [0.3, 1.3],
          [0, 1.42],
        ]),
        '#8d979d',
        0.08,
      );
      T(
        m([
          [0, 1.0],
          [0.38, 1.0],
          [0.38, 1.09],
          [0, 1.09],
        ]),
        '#5f686d',
        0.085,
      );
      T(
        m([
          [0.34, 1.08],
          [0.47, 1.14],
          [0.52, 1.32],
          [0.36, 1.2],
        ]),
        '#d9c08c',
        0.08,
      );
      T(
        m([
          [0.52, 1.32],
          [0.47, 1.14],
          [0.5, 1.3],
          [0.46, 1.56],
        ]),
        '#d9c08c',
        0.08,
      );
      T(
        m([
          [0.09, 0.86],
          [0.21, 0.88],
          [0.2, 0.93],
          [0.09, 0.92],
        ]),
        '#22262a',
        0.086,
      );
      T(
        m([
          [0.07, 0.95],
          [0.24, 0.97],
          [0.24, 1.0],
          [0.07, 0.985],
        ]),
        '#9a3a1c',
        0.088,
      );
      T(
        m([
          [0, 0.66],
          [0.16, 0.6],
          [0.2, 0.68],
          [0, 0.73],
        ]),
        '#9a3517',
        0.09,
      );
    }
    T(
      [
        [-0.05, 0.7],
        [0.05, 0.7],
        [0.035, 0.93],
        [-0.035, 0.93],
      ],
      '#cf9a72',
      0.092,
    );
    T(
      [
        [-0.04, 1.09],
        [0.04, 1.09],
        [0.03, 1.42],
        [-0.03, 1.42],
      ],
      '#5f686d',
      0.085,
    );
    F.sign('VIKINGS', 0, 0.06, 2.3, 1.9, 0.42, 'S', { bg: '#dcd5ca', fg: '#d99a2b', board: false });
    F.box(1.15, 0.12, -0.3, 0.1, 9.6, 0.1, '#8d8a83', { k: 5, no: 'ud' });
    F.off();
    F.unsure('On which wall of Hostel 6 the Viking badge really is', -h - 1.2, 2, 1.7);
    F.unsure('If all three wings have green mesh on the ground floor: seen on one court', -h / 2 + 6, -half - 1.4, 1.7);
    F.person(-h / 2 - 3, -half + 0.9, 0.35, 270, 'b', {
      say: ['Chalo ek photo. Phir pata nahi kab milega yeh corridor. || Come, one photo. Who knows when we will see this corridor again.'],
    });
  },
});
const h6b = long('h6b', 'Hostel 6', 259, [-647.6, -264.6], [-613, -352.15], 3.4, 6.2, 45.5, V6),
  h6c = long('h6c', 'Hostel 6', 260, [-673.65, -274.4], [-637.35, -357.7], 4.27, 6.5, 45.9, {
    ...V6,
    more(F) {
      F.mass(
        [
          [-661.2, -313.3],
          [-665, -306.8],
          [-692.4, -317.1],
          [-688.7, -325.4],
        ].map((t) => F.local(...t)),
        -1,
        10.4,
        { style: 'verandah', c: '#f0e2d4', fh: 3.3, roof: '#a49d8e', parapet: 0.3 },
      );
    },
  });
// map point beside the open passage in the middle of a two-half wing: v across it, du along it
const mid_ = (w, v, du = 0) => {
  const a = w.yaw / DEG,
    u = -w.L / w.n / 4 + du;
  return [w.x + u * cos(a) + v * sin(a), w.z - u * sin(a) + v * cos(a)];
};
const yard6 = {
  id: 'h6y',
  name: 'Hostel 6',
  b: 261,
  x: -584.6,
  z: -262,
  yaw: -19,
  y: 42.9,
  size: 75,
  build(F) {
    const l = (x, z) => F.local(x, z),
      R = [
        [-600.2, -271.8],
        [-605.1, -257.7],
        [-573.4, -246.7],
        [-564.6, -271.7],
        [-585, -278.7],
        [-588.8, -267.9],
      ].map((t) => l(...t));
    // office and mess: two storeys with a pink-red roof edge. Nothing inside was seen
    F.mass(R, -1.2, 6.9, { style: 'concrete', c: '#ecdccf', fh: 3.4, roof: '#a49d8e', parapet: 0.5 });
    R.forEach((a, i) => {
      const b = R[(i + 1) % 6],
        L = hypot(b[0] - a[0], b[1] - a[1]);
      F.box((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, 6.9, 0.5, 0.55, L + 0.5, PK, { rot: atan2(b[0] - a[0], b[1] - a[1]) * DEG });
    });
    F.mass(
      [
        [-589, -299],
        [-576, -294],
        [-580, -283],
        [-593, -288],
      ].map((t) => l(...t)),
      -1,
      4.2,
      { style: 'plain', c: '#ecdccf', roof: '#a49d8e', parapet: 0.4 },
    );
    F.unsure('Mess and office of Hostel 6: no picture from inside', ...l(-606.5, -261), 1.6);
    // entrance canopy with the board, facing the roundabout
    {
      const a = l(-604.6, -267.5),
        b = l(-602, -281);
      F.on(...a, 0, atan2(b[0] - a[0], b[1] - a[1]) * DEG);
      const y = H0(F, 0, 0);
      F.box(0, 0, y + 3.1, 6, 0.35, 3.4, '#ecdccf');
      F.box(0, 1.75, y + 3.1, 6, 0.5, 0.12, PK);
      F.sign('HOSTEL-6', 0, 1.84, y + 3.13, 2.6, 0.42, 'S', { bg: PK, fg: '#fff4ea', board: false });
      for (const s of [-2.7, 2.7]) F.box(s, 1.3, y - 0.4, 0.3, 3.6, 0.3, PK, { solid: true });
      F.off();
    }
    // roundabout with its blue mesh ring
    {
      const c = l(-601.8, -281.6);
      for (let i = 0; i < 14; i++) {
        const a = (i / 14) * 2 * PI,
          b = ((i + 1) / 14) * 2 * PI,
          r = 2.6,
          A = [c[0] + cos(a) * r, c[1] + sin(a) * r],
          B = [c[0] + cos(b) * r, c[1] + sin(b) * r],
          y = H0(F, ...A);
        F.sheer(A, B, y + 0.1, 1.0, '#2f6fb5', 'mesh', { solid: true });
        F.box(...A, y - 0.2, 0.07, 1.4, 0.07, '#2f6fb5', { k: 5 });
      }
      F.plant(...c, H0(F, ...c), { h: 2.2, r: 1.1 });
    }
    const o = { floor: '#a4564a', fk: 'tile', c: '#c08a96', w: 0.1, arch: true, roof: '#2a4477', side: 'mesh', gap: [1] },
      c1 = [mid_(h6a, 5.75, -10.8), mid_(h6a, 5.75, 0.1)],
      c2 = [mid_(h6a, -5.2), mid_(h6b, 4.6)],
      c3 = [mid_(h6b, -4.4), mid_(h6c, 4.8)];
    cover(F, ...c1, o);
    cover(F, ...c2, o);
    cover(F, ...c3, o);
    // end boards of the covered walks: cream arch with three round holes, and the list of rooms of the second wing as read in the video
    for (const [p, q, t] of [
      [c2[1], c2[0], 1],
      [...c1, 0],
      [c3[1], c3[0], 0],
    ]) {
      const a = l(...p),
        b = l(...q),
        L = hypot(b[0] - a[0], b[1] - a[1]);
      F.on(a[0] + ((b[0] - a[0]) / L) * 0.1, a[1] + ((b[1] - a[1]) / L) * 0.1, H0(F, ...a), atan2(b[0] - a[0], b[1] - a[1]) * DEG);
      for (const z of [1, -1])
        for (const s of [-1, 1])
          F.quad(
            [
              [0, 2.5, z * 0.03],
              [s * 1.4, 2.5, z * 0.03],
              [s * 0.75, 3.0, z * 0.03],
              [0, 3.2, z * 0.03],
            ],
            [0, 0, z],
            '#ece2cc',
            0,
            [
              [0, 0],
              [1.4, 0],
              [0.75, 0.5],
              [0, 0.7],
            ],
          );
      for (const x of [-0.55, 0, 0.55]) {
        F.box(x, 0.05, 2.72, 0.17, 0.17, 0.02, '#3a3f45', { no: 'n' });
      }
      if (t) {
        F.box(0, 0.08, 2.02, 1.9, 0.5, 0.04, '#17191a');
        F.sign(
          'SECOND WING\n45-56  GROUND FL.  29-44\n145-156  FIRST FL.  129-144\n245-256  SECOND FL.  229-244',
          0,
          0.105,
          2.0,
          1.8,
          0.46,
          'S',
          { bg: '#17191a', fg: '#f2f1ec', board: false },
        );
      }
      F.off();
    }
    F.unsure('Exact course of the covered paths between the wings', ...l(-622, -307.5), 1.5);
    // the big court: bare red earth that follows the ground, grass at its edge, two thin posts and a net
    {
      const c = l(-681, -296);
      F.on(...c, 0, -3);
      const [hx, hz] = [11, 6.6],
        g = (x, z) => H0(F, x, z) + 0.045;
      for (let i = 0; i < 8; i++)
        for (let j = 0; j < 5; j++) {
          if ((i === 0 || i === 7) && (j === 0 || j === 4)) continue;
          const x0 = -hx + (i * hx) / 4,
            x1 = x0 + hx / 4,
            z0 = -hz + (j * hz) / 2.5,
            z1 = z0 + hz / 2.5;
          F.quad(
            [
              [x0, g(x0, z0), z0],
              [x0, g(x0, z1), z1],
              [x1, g(x1, z1), z1],
              [x1, g(x1, z0), z0],
            ],
            [0, 1, 0],
            ['#96583a', '#9d6040', '#8f5538'][(i * 2 + j) % 3],
            3,
            [
              [x0, z0],
              [x0, z1],
              [x1, z1],
              [x1, z0],
            ],
          );
        }
      for (const s of [-1, 1]) F.box(0, s * 5.2, g(0, s * 5.2) - 0.3, 0.09, 2.8, 0.09, '#c9c8c0', { k: 5, solid: true });
      F.sheer([0, -5.2], [0, 5.2], g(0, 0) + 1.4, 0.95, '#d6d9d6', 'mesh');
      F.off();
      F.person(c[0] + 3, c[1] + 1, H0(F, c[0] + 3, c[1] + 1) + 0.04, 90, 'b', {
        say: ['Service meri hai. Net ke upar se, please. || It is my serve. Over the net, please.'],
      });
    }
    for (const [x, z, c] of [
      [-622, -283, '#c9302b'],
      [-624.5, -290, '#e0b62a'],
      [-642, -290, '#c9302b'],
    ]) {
      const m = l(x, z);
      F.bench(...m, H0(F, ...m), 1.8, 90, { c });
    }
    F.arrive('Hostel 6', ...l(-609, -262), H0(F, ...l(-609, -262)), 0);
  },
};

// ==== Hostel 9 "Pluto": three stepped wings, cream walls, sea-green roof edge, the mess with its lounge
// inner walls of the verandahs orange-yellow, parapets white (video of about 2025)
const SG = '#3f7f76',
  V9 = {
    fr: '#efe9da',
    fr2: '#efe9da',
    pn: '#f4f1ea',
    body: '#efe9da',
    inn: '#e9bd7c',
    top: SG,
    shade: '#e6d7a4',
    ledge: '#d9cfb8',
    cw: 0.3,
    door: '#5d6a5a',
  };
const h9a = long('h9a', 'Hostel 9', 264, [-533.65, -232.8], [-503, -323.6], 3.32, 7.4, 42.6, {
    ...V9,
    more(F, { h, half }) {
      F.unsure('Whether Hostel 9 still stands: a tender of June 2026 is for its removal', -h + 2, -half - 2, 1.7);
    },
  }),
  h9b = long('h9b', 'Hostel 9', 265, [-513.45, -227.2], [-482.8, -318], 3.32, 7.4, 42.6, V9),
  h9c = long('h9c', 'Hostel 9', 266, [-468.75, -213.4], [-438.1, -304.2], 3.32, 7.4, 43.2, {
    ...V9,
    more(F, { h, half }) {
      bikes(F, -h + 6, -half - 1.6, -h + 30, -half - 1.6, 0.02, 26);
      F.unsure('Rooms of Hostel 9: some seen in videos, not where they are, doors shut', -h + 20, -half - 2.4, 1.7);
      F.person(-h / 2, -half + 0.9, 0.35, 270, 'b', {
        say: ['Pluto planet nahi raha, hostel toh hai. || Pluto is no longer a planet, but it is still a hostel.'],
      });
    },
  });
const ball = (F, u, v, y, r, c) => {
  const n = 8;
  for (let i = 0; i < n; i++)
    for (let j = 0; j < 4; j++) {
      const f = (a, b) => {
          const p = (a / n) * 2 * PI,
            q = (b / 4) * PI;
          return [u + cos(p) * sin(q) * r, y - cos(q) * r, v + sin(p) * sin(q) * r];
        },
        P = [f(i, j), f(i + 1, j), f(i + 1, j + 1), f(i, j + 1)],
        a = ((i + 0.5) / n) * 2 * PI,
        b = ((j + 0.5) / 4) * PI;
      F.quad(P, [cos(a) * sin(b), -cos(b), sin(a) * sin(b)], c[j % c.length], 0, [
        [0, 0],
        [0.2, 0],
        [0.2, 0.2],
        [0, 0.2],
      ]);
    }
};
const mess9 = {
  id: 'h9m',
  name: 'Hostel 9',
  b: 267,
  x: -469.2,
  z: -277.5,
  yaw: -16.05,
  y: 42.75,
  size: 28,
  build(F) {
    const A = 11,
      Bv = 9.3,
      G = 0.3,
      H = 4.0,
      HL = 5.5,
      c = '#f3dfda',
      O = '#efe9da',
      x0 = 4.2,
      k = -4.6,
      rf = { t: 0.18, k: 'concrete', c: '#a49d8e', under: '#f6ece8', edge: SG, walk: false };
    F.slab(-A, -Bv, A, Bv, G, { t: 1.3, k: 'mosaic', c: '#b9ab98', edge: '#8d8474' });
    F.slab(-A - 0.4, -Bv - 0.4, A + 0.4, k, G + H + 0.18, rf);
    F.slab(-A - 0.4, k, x0, Bv + 0.4, G + H + 0.18, rf);
    F.slab(x0 - 0.1, k - 0.1, A + 0.4, Bv + 0.4, G + HL + 0.18, rf);
    F.box(-3.4, 2, G + H + 0.18, 10, 0.06, 8, '#2f6fb5', { k: 'sheet' });
    F.box(5, -7, G + H + 0.18, 1.6, 1.3, 1.6, '#23262a', { k: 'metal' });
    // kitchen behind a wall with yellow hatch and cream shutter, shut
    F.wall(-A, k, x0, k, { y: G, h: H, t: 0.2, c });
    F.wall(x0, k, A, k, { y: G, h: HL, t: 0.2, c });
    F.mass(
      [
        [-A, k - 0.1],
        [A, k - 0.1],
        [A, -Bv],
        [-A, -Bv],
      ],
      -0.8,
      G + H - 0.02,
      { style: 'plain', c: O, parapet: 0 },
    );
    for (const [u, w, q, e] of [
      [-5.4, 3.4, '#e0b62a', '#b8901c'],
      [-1.2, 3.2, '#e9e2cf', '#cfc7b2'],
    ]) {
      F.box(u, k + 0.14, G + 0.95, w, 1.45, 0.06, q, { k: 'metal' });
      F.detail(() => {
        for (let i = 0; i < 9; i++) F.box(u, k + 0.18, G + 1.0 + i * 0.155, w, 0.02, 0.03, e, { k: 5 });
      });
    }
    F.box(-3.4, k + 0.62, G, 8, 0.9, 0.75, '#c3c9cb', { k: 5, solid: true });
    F.detail(() => {
      for (let i = 0; i < 7; i++) F.col(-6.6 + i * 1.05, k + 0.62, G + 0.9, 0.26, { round: true, w: 0.42, c: '#aeb5b8', k: 5 });
    });
    F.unsure('Kitchen of Hostel 9: only its hatch and shutters were seen', 1.2, k + 1.3, 1.6);
    // outer walls, barred windows below, in the lounge a row of small blue ones under the ceiling
    const win = {
      y: G,
      h: H,
      t: 0.2,
      c,
      c1: O,
      c2: c,
      bay: 2.8,
      gap: 1.1,
      sill: 0.95,
      head: 2.3,
      glass: false,
      bars: true,
      frame: '#e6d7a4',
    };
    F.windows(-A, k, -A, Bv, { ...win, doors: [{ at: 4, w: 1.6, h: 2.2 }] });
    F.windows(A, Bv, A, k, { ...win, h: HL, frame: '#3f6fae', doors: [{ at: 5.5, w: 1.5, h: 2.2 }] });
    F.windows(-A, Bv, x0, Bv, { ...win, doors: [{ at: 7, w: 1.8, h: 2.2 }] });
    F.windows(x0, Bv, A, Bv, { ...win, h: HL, frame: '#3f6fae' });
    F.box(0, Bv - 0.02, -0.9, 2 * A, 1.18, 0.2, '#d9cfb8');
    for (const s of [-1, 1]) F.box(s * (A - 0.02), 2.3, -0.9, 0.2, 1.18, 14, '#d9cfb8');
    for (let i = 0; i < 4; i++) F.box(x0 + 0.95 + i * 1.65, Bv, G + 4.3, 1.0, 0.62, 0.25, '#3f6fae', { k: 5 });
    for (let i = 0; i < 7; i++) F.box(A, k + 1.4 + i * 1.95, G + 4.3, 0.25, 0.62, 1.0, '#3f6fae', { k: 5 });
    for (const [a, b, w, d] of [
      [-4, Bv + 0.45, 2.4, 0.9],
      [-A - 0.45, k + 4, 0.9, 2.2],
      [A + 0.45, Bv - 5.5, 0.9, 2.2],
    ])
      F.slab(a - w / 2, b - d / 2, a + w / 2, b + d / 2, 0.16, { t: 0.8, k: 'concrete', c: '#aaa392' });
    F.wall(x0, k, x0, Bv, {
      y: G,
      h: HL,
      t: 0.18,
      c,
      holes: [
        { at: 3.2, w: 2.2, y0: 0, h: 2.4 },
        { at: 9.6, w: 2.2, y0: 0, h: 2.4 },
      ],
    });
    // mess: two rows of square columns with beams, long steel tables, loose dark chairs, tall white menu board at the door
    for (const v of [-0.7, 4.7]) F.box((x0 - A) / 2, v, G + H - 0.45, x0 + A, 0.45, 0.3, '#f0dad4');
    for (const u of [-7.6, -0.75]) for (const v of [-0.7, 4.7]) F.box(u, v, G, 0.4, H, 0.4, '#f0dad4', { solid: true, no: 'ud' });
    for (const u of [-9.2, -6, -2.4, 0.9])
      for (const v of [1.6, 7]) {
        F.table(u, v, G, 0.8, 3.2, { c: '#b9bfc1', k: 'metal' });
        F.detail(() => {
          for (const s of [-1, 1])
            for (const q of [-1.2, -0.4, 0.4, 1.2])
              if ((u * 7 + q * 5 + v + s) % 4 > -3) shell(F, u + s * (0.64 + 0.05 * abs(q)), v + q, G, s > 0 ? 270 : 90, '#2f3235');
        });
      }
    F.box(-2.3, Bv - 0.15, G + 0.8, 1.0, 1.6, 0.05, '#f7f7f3');
    F.unsure('What the menu board of Hostel 9 said', -2.3, Bv - 1, 1.6);
    for (const u of [-8.4, -4.4, -0.4]) for (const v of [-2.4, 2, 6.6]) F.tube(u + 0.8, v, G + H - 0.03, 'E', { p: 0.7 });
    for (const u of [-6.8, -0.4]) for (const v of [1, 6.4]) F.fan(u, v, G + H);
    // lounge: dark red table football, blue table tennis, carrom, cabinet with cups, folded green boards, steel cupboards, television, black sofas, painted planets
    {
      const u = 8.7,
        v = 1.5,
        q = '#6b1f22';
      F.box(u, v, G + 0.72, 0.7, 0.22, 1.35, q, { k: 'wood', solid: true });
      F.detail(() => {
        F.box(u, v, G + 0.93, 0.58, 0.012, 1.2, '#2f8a4a');
        for (const a of [-0.45, -0.15, 0.15, 0.45]) F.box(u, v + a, G + 1.0, 1.15, 0.02, 0.02, '#c9cdcd', { k: 5 });
        for (const a of [-0.28, 0.28]) for (const b of [-0.55, 0.55]) F.box(u + a, v + b, G, 0.07, 0.73, 0.07, q);
      });
    }
    F.box(7.9, 6.3, G + 0.7, 2.74, 0.06, 1.52, '#24509a', { solid: true });
    F.box(7.9, 6.3, G + 0.76, 0.02, 0.15, 1.7, '#e9ecec', { no: 'd' });
    F.detail(() => {
      for (const a of [-0.9, 0.9]) for (const b of [-0.55, 0.55]) F.box(7.9 + a, 6.3 + b, G, 0.06, 0.7, 0.06, '#2b2f30', { k: 5 });
    });
    F.table(5.6, 2, G, 0.9, 0.9, { h: 0.62, c: '#25211f' });
    F.box(5.6, 2, G + 0.625, 0.74, 0.012, 0.74, '#e3c48e');
    F.box(7.6, k + 0.4, G, 2.2, 0.7, 0.5, '#6b4a30', { k: 'wood', solid: true });
    F.box(7.6, k + 0.35, G + 0.75, 1.4, 0.82, 0.08, '#14181a', { k: 5 });
    F.box(10.65, -1.6, G, 0.45, 1.9, 2.6, '#6f8396', { k: 'metal', solid: true });
    F.box(x0 + 0.16, -3.5, G + 1.1, 0.12, 1.2, 0.9, '#aeb4b7', { k: 5 });
    F.box(7.4, Bv - 0.36, G, 2.4, 1.9, 0.45, '#6b4a30', { k: 'wood', solid: true });
    F.box(7.4, Bv - 0.6, G + 0.75, 2.2, 1.05, 0.02, '#a9bcc2', { k: 5 });
    F.detail(() => {
      for (let i = 0; i < 8; i++)
        for (const y of [0.8, 1.3]) {
          F.box(6.5 + i * 0.26, Bv - 0.63, G + y, 0.08, 0.14 + 0.04 * (i % 3), 0.03, '#c9a13a', { k: 5 });
          F.box(6.5 + i * 0.26, Bv - 0.63, G + y + 0.16 + 0.04 * (i % 3), 0.15, 0.09, 0.03, '#d9b54a', { k: 5 });
        }
    });
    F.box(10.65, 8.1, G, 0.14, 1.5, 1.4, '#2f6b4a', { solid: true });
    for (const u of [6.7, 8.7])
      for (const v of [-2.0, -0.6]) {
        F.box(u, v, G + 0.1, 1.8, 0.34, 0.75, '#1f2123', { k: 'cloth', solid: true });
        F.detail(() => F.box(u, v + 0.32, G + 0.44, 1.8, 0.38, 0.14, '#1f2123', { k: 'cloth' }));
      }
    F.detail(() =>
      [
        [5.4, 0.4, 0.2, ['#c98a4a', '#e0b27a']],
        [6.6, 3.6, 0.26, ['#c2572f']],
        [7.8, -0.4, 0.34, ['#d9b98a', '#b98a5a']],
        [9.2, 3.4, 0.3, ['#d9c48a']],
        [6.2, 6.4, 0.24, ['#7fb6c9']],
        [9.6, 7.2, 0.24, ['#2f55a4']],
        [8.6, 5, 0.16, ['#8d9398']],
      ].forEach(([u, v, q, cc]) => {
        ball(F, u, v, G + 3.6, q, cc);
        F.box(u, v, G + 3.6 + q, 0.012, HL - 3.6 - q, 0.012, '#dadada', { no: 'ud' });
      }),
    );
    for (const v of [-1, 3.4, 7]) F.tube(7.6, v, G + 3.3, 'E', { p: 0.8 });
    F.fan(7.6, 4.4, G + HL - 1);
    F.unsure('How mess, lounge and kitchen lie in this block, and their size: a guess', x0 + 1, Bv - 1.4, 1.6);
    F.unsure('Study room, gym and shop of Hostel 9: seen, but not where they are', 12.6, 1, 1.6);
    F.entrance(-4, Bv, 0, 1.8);
    F.person(-3.06, 2.0, G, 90, 'b', {
      seat: 0.45,
      hub: [-2.4, 1.8],
      say: ['@meal Aaj ki sabzi pehchaan lo toh inaam. || There is a prize if you can tell what the vegetable is today.'],
    });
    F.person(-1.74, 1.2, G, 270, 'b', { seat: 0.45 });
    F.person(9.75, 1.5, G, 270, 'b', {
      say: ['Foosball ka GC hota toh hum champion hote. || If foosball had a GC, we would be the champions.'],
    });
  },
};
const yard9 = {
  id: 'h9y',
  name: 'Hostel 9',
  b: -1,
  x: -484.3,
  z: -203,
  yaw: 0,
  y: 43.6,
  size: 60,
  build(F) {
    const l = (x, z) => F.local(x, z),
      run = (a, b) => {
        const A = l(...a),
          B = l(...b),
          L = hypot(B[0] - A[0], B[1] - A[1]),
          n = max(1, round(L / 3)),
          d = atan2(B[0] - A[0], B[1] - A[1]) * DEG;
        for (let i = 0; i < n; i++) {
          const f = (i + 0.5) / n,
            m = [A[0] + (B[0] - A[0]) * f, A[1] + (B[1] - A[1]) * f],
            y = H0(F, ...m);
          F.on(...m, y, d);
          F.box(0, 0, -0.7, 0.2, 1.8, L / n + 0.02, '#efe6cd', { solid: true, no: 'd' });
          F.box(0, 0, 1.1, 0.32, 0.1, L / n + 0.02, '#b5402f', { k: 3 });
          F.box(0, L / n / 2, -0.7, 0.3, 1.78, 0.26, '#e6dabb', { no: 'ud' });
          F.off();
        }
      };
    // cream panel wall with a red coping, tall yellow gate leaves standing open, the dark board
    run([-447, -191.5], [-476.6, -201.6]);
    run([-482.6, -203.6], [-503.5, -210.6]);
    run([-510.5, -213], [-545, -222.6]);
    for (const [x, z, s] of [
      [-476.9, -201.8, 1],
      [-482.3, -203.4, -1],
    ]) {
      const m = l(x, z),
        y = H0(F, ...m);
      F.box(...m, y - 0.5, 0.45, 3, 0.45, '#efe6cd', { solid: true, rot: -18.6 });
      F.box(...m, y + 2.5, 0.6, 0.12, 0.6, '#b5402f', { rot: -18.6 });
      F.on(m[0] + (s > 0 ? 0.35 : -0.35), m[1] - 1.5, y + 0.1, s > 0 ? -10 : -28);
      F.box(0, 0, 0, 0.03, 2.1, 2.5, '#e0b62a', { k: 5, solid: true });
      for (let i = 0; i < 9; i++) F.box(0, -1.2 + i * 0.3, 0, 0.07, 2.1, 0.05, '#c79f1f', { k: 5, no: 'ud' });
      for (const h of [0.4, 1.3]) F.box(0, 0, h, 0.08, 0.07, 2.5, '#c79f1f', { k: 5 });
      F.off();
    }
    {
      const m = l(-487.2, -204.4),
        y = H0(F, ...m);
      F.on(...m, y, -18.6);
      for (const s of [-0.5, 0.5]) F.box(s, 0, -0.3, 0.08, 1.5, 0.08, '#2b2f30', { k: 5, solid: true });
      F.box(0, 0.03, 1.1, 1.1, 1.6, 0.06, '#1f2324', { k: 5, solid: true });
      F.sign('PLUTO', 0, 0.075, 2.42, 0.7, 0.2, 'S', { bg: '#1f2324', fg: '#f2f1ec', board: false });
      F.sign('9', 0, 0.075, 1.25, 0.62, 1.0, 'S', { bg: '#1f2324', fg: '#f2f1ec', board: false });
      F.detail(() => {
        for (const [t, R, q] of [
          [0.45, 0.52, 0.2],
          [-0.45, 0.52, 0.2],
        ])
          for (let i = 0; i < 16; i++) {
            const f = (j) => {
                const a = (j / 16) * 2 * PI,
                  x = cos(a) * R,
                  y = sin(a) * q;
                return [x * cos(t) - y * sin(t), 1.77 + x * sin(t) + y * cos(t)];
              },
              [a, b] = f(i),
              [c, d] = f(i + 1),
              l = hypot(c - a, d - b),
              nx = (-(d - b) / l) * 0.012,
              ny = ((c - a) / l) * 0.012;
            F.quad(
              [
                [a - nx, b - ny, 0.1],
                [c - nx, d - ny, 0.1],
                [c + nx, d + ny, 0.1],
                [a + nx, b + ny, 0.1],
              ],
              [0, 0, 1],
              '#dfe3e6',
              0,
              [
                [0, 0],
                [0.1, 0],
                [0.1, 0.02],
                [0, 0.02],
              ],
            );
          }
      });
      F.off();
    }
    {
      const m = l(-495, -207.8);
      F.on(...m, H0(F, ...m), -18.6);
      F.sign('9', 0, 0.17, 0.25, 0.8, 0.75, 'S', { bg: '#efe6cd', fg: '#b5402f', board: false });
      F.off();
    }
    const o = {
      floor: '#a59d8c',
      fk: 'stone',
      c: '#efe6cd',
      w: 0.34,
      roof: '#d9d4c8',
      under: '#f4f2ec',
      rk: 3,
      t: 0.2,
      side: 'wall',
      gap: [1],
    };
    cover(F, mid_(h9a, 5.1), mid_(h9b, -5.0), o);
    cover(F, mid_(h9b, 8.4), [-481.1, -281.4], o);
    cover(F, [-457.8, -270.2], mid_(h9c, -1.8, h9c.L / h9c.n / 2), { ...o, gap: [1] });
    F.unsure('Exact course of the corridor that joins the wings of Hostel 9', ...l(-507, -279.6), 1.5);
    F.arrive('Hostel 9', ...l(-478, -196.5), H0(F, ...l(-478, -196.5)), 190);
    F.person(...l(-483.8, -198.5), H0(F, ...l(-483.8, -198.5)), 0, 'guard', {
      say: ['Namaskar. Cycle andar stand pe lagaiye. || Hello. Park the cycle in the stand inside.'],
    });
  },
};

// strip 3.6 m wide kept free of trees and undergrowth: the covered walks
const lane = (a, b) => {
  const l = hypot(b[0] - a[0], b[1] - a[1]),
    x = ((b[1] - a[1]) / l) * 1.8,
    z = (-(b[0] - a[0]) / l) * 1.8;
  return [a[0] + x, a[1] + z, b[0] + x, b[1] + z, b[0] - x, b[1] - z, a[0] - x, a[1] - z];
};
export default {
  pads: [
    { b: 263, y: 43 },
    { b: 262, y: 43 },
    {
      ring: ring(
        [255, 130],
        [800, 130],
        [800, 235],
        [1100, 235],
        [1300, 120],
        [1300, 285],
        [1085, 300],
        [830, 350],
        [690, 350],
        [720, 690],
        [600, 800],
        [430, 870],
        [380, 790],
        [255, 612],
      ),
      y: 43,
    },
    { b: 273, y: 43 },
    { b: 274, y: 41.6 },
    { b: 325, y: 43 },
    { b: 252, y: 41.6 },
    { ring: ring([1185, 430], [1300, 430], [1300, 940], [1220, 1050], [985, 1110], [930, 940], [930, 850], [1185, 840]), y: 41.6 },
    { b: 258, y: 44.9 },
    { b: 259, y: 45.5 },
    { b: 260, y: 45.9 },
    { b: 261, y: 42.9 },
    { b: 329, y: 43.6 },
    { b: 264, y: 42.6 },
    { b: 265, y: 42.6 },
    { b: 266, y: 43.2 },
    { b: 267, y: 42.75 },
  ],
  looks: {},
  clear: [
    ring(
      [245, 40],
      [1310, 40],
      [1310, 300],
      [1090, 310],
      [960, 300],
      [830, 365],
      [700, 365],
      [735, 690],
      [660, 760],
      [600, 890],
      [430, 890],
      [370, 800],
      [245, 620],
    ),
    ring([1175, 430], [1420, 430], [1420, 960], [1230, 960], [1230, 1060], [975, 1120], [915, 960], [915, 830], [1175, 830]),
    ring([1000, 470], [1150, 470], [1150, 740], [1000, 740]),
    ring([1306, 50], [1420, 50], [1420, 430], [1306, 430]),
    lane(mid_(h9a, 5.1), mid_(h9b, -5)),
    lane(mid_(h9b, 4), mid_(h9b, 8.4)),
    lane(mid_(h9b, 8.4), [-481.1, -281.4]),
    lane([-457.8, -270.2], mid_(h9c, -1.8, 1.5)),
    lane(mid_(h6a, 5.75, -12), mid_(h6a, 5.75, 1)),
    lane(mid_(h6a, -5.2), mid_(h6b, 4.6)),
    lane(mid_(h6b, -4.4), mid_(h6c, 4.8)),
    [-486, -200, -473, -196, -474, -207, -484, -210],
    [-694, -299, -690, -309, -667, -300, -670, -284, -681, -282],
  ],
  cuts: [
    ring([190, -10], [1430, -10], [1430, 110], [190, 110]),
    ring([1000, 1000], [1430, 1000], [1430, 1130], [1000, 1130]),
    [-515, -205, -500, -200, -501, -215, -513, -220],
  ],
  parts: [h8, cafe, h7, link, h21, yard, h6a, h6b, h6c, yard6, h9a, h9b, h9c, mess9, yard9],
};
