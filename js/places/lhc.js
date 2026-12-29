// The lecture halls: LHC 1 (crescent on the west road), the atrium with the food court, LHC 2 (foyer and the blue halls),
// the Shiru Café deck over the Infinite Corridor, and LHC 3 (wavy balconies under a round skylight).
// Everything is drawn in ONE frame: origin on the corridor at the crossing, u east, v south, turned 2.8 degrees.
// Heights are above Y = 55.3 m. The first floor is one level from end to end: 5.6 (60.9 above the sea).
const O = [439.5, 272.5],
  TURN = 2.8,
  A = (TURN * Math.PI) / 180,
  CA = Math.cos(A),
  SA = Math.sin(A),
  Y = 55.3;
const G1 = 0.7,
  GL = 1.6,
  G2 = 1.4,
  F1 = 5.6,
  F2 = 9.8,
  F3 = 14,
  RF = 18.2,
  TOP = 19.1,
  SL = 0.26; // ground of LHC 1, its raised lobby, corridor level, floors, roof, parapet, slab
const map = (u, v) => [O[0] + u * CA + v * SA, O[1] - u * SA + v * CA],
  ring = (r) => r.flatMap((p) => map(...p));
const part = (id, name, b, u, v, size, f) => {
  const [x, z] = map(u, v);
  return {
    id,
    name,
    b,
    x,
    z,
    yaw: TURN,
    y: Y,
    size,
    build(F) {
      F.x = O[0];
      F.z = O[1];
      f(F);
      F.x = x;
      F.z = z;
    },
  };
};
const { sin, cos, PI, max, round, hypot, atan2 } = Math;
// colours, read off photos
const SLATE = '#98957f',
  DARK = '#7d7d6b',
  GREEN = '#3D5650',
  YEL = '#E3B95B',
  WHITE = '#ece9e0',
  CREAM = '#e2d3ae',
  WOOD = '#cfa368',
  PINK = '#E0A68C',
  MAROON = '#9B3A3A',
  TEAL = '#3E6A85',
  BLUE = '#2F62C9',
  STEEL = '#E0B03A',
  NAVY = '#1d3f70',
  MINT = '#b2dcc6',
  GOLD = '#ecbd63',
  SALMON = '#D9615A',
  BRONZE = '#4b3a2a',
  KOTA = '#BFB07E',
  RED = '#B5302E',
  LEMON = '#E8C22F',
  BLACK = '#23262a',
  VENEER = '#8a5a35',
  COFFEE = '#3a2016';
const NAME1 = 'Lecture Hall Complex 1 & 2',
  NAME3 = 'Lecture Hall Complex 3',
  CAFE = 'Shiru Café';
// ---- helpers
// closed inside: blocks feet and camera and has a roof, but no walls of its own
const vol = (F, r, y0, y1, o = {}) => F.mass(r, y0, y1, { skip: r.map((_, i) => i), parapet: 0, ...o });
// a chain of solid walls. Keep the inside on your right. out: colour outside, inn: colour inside
const walls = (F, P, y, h, out, inn = WHITE, o = {}) => {
  for (let i = 0; i < P.length - 1; i++) F.wall(...P[i], ...P[i + 1], { y, h, t: 0.3, c: out, c1: inn, c2: out, ...o });
};
// outer faces with our drawn windows, outside on your left
const skin = (F, P, y0, y1, o) => {
  for (let i = 0; i < P.length - 1; i++) {
    F.facade(...P[i], ...P[i + 1], y0, y1, o);
    if (o.cope) F.wallTop(P[i], P[i + 1], RF, TOP - RF, o.c);
  }
};
// small dark square windows on the left side of the line a-b: heights ys, places us in metres from a
const punch = (F, a, b, us, ys, s = 0.62, o = {}) => {
  const L = hypot(b[0] - a[0], b[1] - a[1]),
    d = [(b[0] - a[0]) / L, (b[1] - a[1]) / L],
    n = [d[1], -d[0]],
    r = (atan2(-d[1], d[0]) * 180) / PI,
    e = o.off ?? 0.16,
    w = o.w || s,
    h = o.h || s;
  for (const y of ys)
    for (const q of us) {
      const u = a[0] + d[0] * q + n[0] * e,
        v = a[1] + d[1] * q + n[1] * e;
      F.box(u, v, y, w, h, 0.03, o.c || '#20262c', { k: 'metal', rot: r, no: 'ud' });
      if (o.frame)
        F.detail(() => {
          for (const k of o.bars || [0])
            F.box(u + d[0] * k * w, v + d[1] * k * w, y, 0.05, h, 0.07, o.frame, { k: 'metal', rot: r, no: 'ud' });
          F.box(u, v, y + h * 0.66, w, 0.05, 0.07, o.frame, { k: 'metal', rot: r });
        });
    }
};
// a closed door with its frame and plate, on a wall face at (u,v), facing dir (degrees)
const door = (F, u, v, y, dir, label, o = {}) => {
  const a = (dir * PI) / 180,
    s = sin(a),
    c = cos(a),
    w = o.w || 1.1,
    f = o.f || '#54473a';
  F.box(u + s * 0.03, v + c * 0.03, y, w + 0.24, 2.32, 0.05, f, { rot: dir, no: 'd' });
  F.detail(() => {
    F.box(u + s * 0.07, v + c * 0.07, y + 0.02, w, 2.1, 0.05, o.c || VENEER, { k: 'wood', rot: dir, no: 'd' });
    F.box(u + s * 0.11 + c * (w / 2 - 0.12), v + c * 0.11 - s * (w / 2 - 0.12), y + 1, 0.03, 0.2, 0.04, '#c9c9c4', {
      k: 'metal',
      rot: dir,
    });
    if (w > 1.3) F.box(u + s * 0.1, v + c * 0.1, y + 0.02, 0.03, 2.1, 0.02, '#3b2a1c', { rot: dir });
  });
  if (label) F.sign(label, u + s * 0.05, v + c * 0.05, y + 2.45, 0.92, 0.28, dir, { bg: '#3c4246', fg: '#f4f3ee' });
};
// a notch of colour in a wall with a black stone bench in it
const niche = (F, u, v, y, dir, w, c) => {
  const a = (dir * PI) / 180,
    s = sin(a),
    e = cos(a);
  F.box(u + s * 0.02, v + e * 0.02, y, w, 2.7, 0.05, c, { rot: dir, no: 'd' });
  F.bench(u + s * 0.32, v + e * 0.32, y, w - 0.3, dir, { c: '#2b2e30' });
};
// sloping solid balustrade beside a flight: from (u0,v0,y0) to (u1,v1,y1), h high
const balus = (F, u0, v0, y0, u1, v1, y1, h = 0.92, c = WHITE, t = 0.12, band) => {
  const L = hypot(u1 - u0, v1 - v0),
    n = [(v1 - v0) / L, -(u1 - u0) / L],
    T = [
      [0, y0],
      [L, y1],
      [L, y1 + h],
      [0, y0 + h],
    ];
  for (const s of [1, -1]) {
    const a = (n[0] * s * t) / 2,
      b = (n[1] * s * t) / 2;
    F.quad(
      [
        [u0 + a, y0 - 0.25, v0 + b],
        [u1 + a, y1 - 0.25, v1 + b],
        [u1 + a, y1 + h, v1 + b],
        [u0 + a, y0 + h, v0 + b],
      ],
      [n[0] * s, 0, n[1] * s],
      c,
      0,
      T,
    );
    if (band)
      F.quad(
        [
          [u0 + a * 1.2, y0 + h * 0.35, v0 + b * 1.2],
          [u1 + a * 1.2, y1 + h * 0.35, v1 + b * 1.2],
          [u1 + a * 1.2, y1 + h * 0.7, v1 + b * 1.2],
          [u0 + a * 1.2, y0 + h * 0.7, v0 + b * 1.2],
        ],
        [n[0] * s, 0, n[1] * s],
        band,
        0,
        T,
      );
  }
  const m = max(1, round(L / 0.8));
  for (let i = 0; i < m; i++) {
    const p = i / m,
      q = (i + 1) / m,
      a = y0 + (y1 - y0) * q - 0.2,
      b = y0 + (y1 - y0) * p + h - 0.04;
    F.wall(u0 + (u1 - u0) * p, v0 + (v1 - v0) * p, u0 + (u1 - u0) * q, v0 + (v1 - v0) * q, { y: a, h: b - a, t: t * 0.6, c, no: 'udsn' });
  }
  F.quad(
    [
      [u0 + (n[0] * t) / 2, y0 + h, v0 + (n[1] * t) / 2],
      [u1 + (n[0] * t) / 2, y1 + h, v1 + (n[1] * t) / 2],
      [u1 - (n[0] * t) / 2, y1 + h, v1 - (n[1] * t) / 2],
      [u0 - (n[0] * t) / 2, y0 + h, v0 - (n[1] * t) / 2],
    ],
    [0, 1, 0],
    '#2f3234',
    5,
    T,
  );
};
// the closed triangle under a flight that climbs along u, white, with hidden walls so that nobody walks into it
const cheek = (F, u0, u1, v, y0, y1, c = WHITE) => {
  for (const s of [1, -1])
    F.quad(
      [
        [u0, y0, v + s * 0.05],
        [u1, y0, v + s * 0.05],
        [u1, y1 - 0.2, v + s * 0.05],
        [u0, y0 + 0.01, v + s * 0.05],
      ],
      [0, 0, s],
      c,
      0,
      [
        [0, y0],
        [u1 - u0, y0],
        [u1 - u0, y1],
        [0, y0],
      ],
    );
  for (let i = 1; i < 8; i++) {
    const a = u0 + ((u1 - u0) * i) / 8,
      b = u0 + ((u1 - u0) * (i + 1)) / 8;
    F.wall(a, v, b, v, { y: y0, h: ((y1 - y0) * i) / 8 - 0.25, t: 0.08, c, no: 'udsn' });
  }
  F.wall(u1, v, u1, v - 2.6, { y: y0, h: y1 - y0 - 0.3, t: 0.1, c });
};
// a coping that sticks out over a wall, outside on your left
const eave = (F, P, c, y = TOP, d = 0.8) => {
  for (let i = 0; i < P.length - 1; i++) {
    const [a, b] = [P[i], P[i + 1]],
      L = hypot(b[0] - a[0], b[1] - a[1]),
      n = [(b[1] - a[1]) / L, -(b[0] - a[0]) / L];
    F.box((a[0] + b[0]) / 2 + n[0] * (d / 2 - 0.2), (a[1] + b[1]) / 2 + n[1] * (d / 2 - 0.2), y, d, 0.28, L + 0.5, c, {
      rot: (atan2(b[0] - a[0], b[1] - a[1]) * 180) / PI,
    });
  }
};
// curved ceiling bands over a bowl, with rows of small lamps. rs: [[r from, r to, height]..]
const bands = (F, o, rs, lamp) => {
  const D = (o.dir * PI) / 180,
    H = ((o.wide || o.half) * PI) / 180,
    P = (r, t) => [o.cu + r * sin(D + t), o.cv + r * cos(D + t)],
    arc = (r) => Array.from({ length: 9 }, (_, i) => P(r, -H + (2 * H * i) / 8));
  for (const [a, b, y] of rs) {
    F.deck([...arc(a), ...arc(b).reverse()], y + 0.16, { t: 0.16, c: '#e9e8e2', under: '#f7f6f1', edge: '#fbf6e6', walk: false });
    if (lamp)
      F.detail(() => {
        for (const r of [a + (b - a) * 0.3, a + (b - a) * 0.75]) {
          const n = max(3, round((2 * H * r) / 1.7));
          for (let i = 0; i < n; i++) {
            const [u, v] = P(r, -H + (2 * H * (i + 0.5)) / n);
            F.box(u, v, y - 0.012, 0.2, 0.014, 0.2, '#fff6df', { k: 'lamp' });
          }
        }
      });
  }
};
// a line of glass with metal posts and cross bars, from y0 to y1
const glassWall = (F, P, y0, y1, o = {}) => {
  for (let i = 0; i < P.length - 1; i++) {
    const [a, b] = [P[i], P[i + 1]],
      L = hypot(b[0] - a[0], b[1] - a[1]),
      n = max(1, round(L / (o.bay || 1.5))),
      r = (atan2(b[0] - a[0], b[1] - a[1]) * 180) / PI,
      w = o.w || 0.09,
      c = o.c || BRONZE;
    F.pane(...a, ...b, y0, y1 - y0, { thru: o.thru });
    for (let j = i ? 1 : 0; j <= n; j++)
      F.box(a[0] + ((b[0] - a[0]) * j) / n, a[1] + ((b[1] - a[1]) * j) / n, y0, w, y1 - y0, w, c, { k: 'metal', rot: r, no: 'ud' });
    for (let y = y0 + (o.first || 0); y < y1 + 0.01; y += o.lift || 2.1)
      F.box((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, y - w / 2, w * 0.8, w, L, c, { k: 'metal', rot: r, no: 'ns' });
  }
};
// cut a ring down to what lies inside a convex ring
const clip = (R, C) => {
  let s = 0;
  C.forEach((p, i) => {
    const q = C[(i + 1) % C.length];
    s += p[0] * q[1] - q[0] * p[1];
  });
  const g = s > 0 ? 1 : -1;
  for (let i = 0; i < C.length; i++) {
    const a = C[i],
      b = C[(i + 1) % C.length],
      d = (p) => g * ((b[0] - a[0]) * (p[1] - a[1]) - (b[1] - a[1]) * (p[0] - a[0])),
      o = [];
    for (let j = 0; j < R.length; j++) {
      const p = R[j],
        q = R[(j + 1) % R.length],
        x = d(p),
        y = d(q);
      if (x >= 0) o.push(p);
      if (x * y < 0) {
        const k = x / (x - y);
        o.push([p[0] + (q[0] - p[0]) * k, p[1] + (q[1] - p[1]) * k]);
      }
    }
    R = o;
  }
  return R;
};
// curved rows of cream desks and seats on posts. (cu,cv) centre of the arcs, dir: the way the rows climb. The first row stands on the floor.
// The front panel of a desk hangs on the edge towards the stage, two thirds of a metre before the seat: knees stay clear of it.
// blocks: [[from,to]..] in degrees, or at(i,r): the same in radians, aisles already left free
const bowl = (F, o) => {
  const { cu, cv, dir, r0, rise, rows, half, y } = o,
    run = o.run || 1,
    D = (dir * PI) / 180,
    H = (half * PI) / 180,
    P = (r, t) => [cu + r * sin(D + t), cv + r * cos(D + t)],
    N = o.N || 8,
    arc = (r, h = H) => Array.from({ length: N + 1 }, (_, i) => P(r, -h + (2 * h * i) / N)),
    out = [],
    dk = o.desk || '#eadcba',
    fr = o.front || '#dccba2',
    TG = ['#b5302e', '#2f62a9', '#e0b22e', '#3f8a4c'],
    hid = { solid: true, no: 'udnsew' };
  F.detail(() => {
    for (let i = 0; i < rows; i++) {
      const Y = y + i * rise,
        r = r0 + i * run,
        B = o.at
          ? o.at(i, r)
          : o.blocks.map(([p, q]) => [
              (p * PI) / 180 + (p > -half + 0.1 ? 0.7 : i ? 0.2 : 1.1) / r,
              (q * PI) / 180 - (q < half - 0.1 ? 0.7 : i ? 0.2 : 1.1) / r,
            ]);
      if (i) {
        let R = [...arc(r), ...arc((i === rows - 1 && o.back) || r + run).reverse()];
        if (o.clip) R = clip(R, o.clip);
        F.deck(R, Y, { t: o.t ? o.t(Y, r) : 0.32, k: o.k || 'mosaic', c: o.c, edge: o.riser || o.c, no: 'd' });
        if (o.side)
          for (const s of [-1, 1])
            F.wall(...P(r, H * s), ...P(r + run, H * s), {
              y: o.base ? o.base(r) : y - 0.1,
              h: Y + 0.9 - (o.base ? o.base(r) : y - 0.1),
              t: 0.12,
              c: o.side,
              k: o.sk || 0,
              no: 'd',
            }); // cheeks of the stand
        if (o.edge)
          F.detail(() => {
            const a = o.clip ? B[0][0] : -H,
              b = o.clip ? B[B.length - 1][1] : H,
              n = 6;
            for (let j = 0; j < n; j++) {
              const p = a + ((b - a) * j) / n,
                q = a + ((b - a) * (j + 1)) / n,
                [A, C, E, G] = [P(r + 0.005, p), P(r + 0.005, q), P(r + 0.055, q), P(r + 0.055, p)];
              F.quad(
                [
                  [A[0], Y + 0.012, A[1]],
                  [C[0], Y + 0.012, C[1]],
                  [E[0], Y + 0.012, E[1]],
                  [G[0], Y + 0.012, G[1]],
                ],
                [0, 1, 0],
                o.edge,
                5,
                [A, C, E, G],
              );
            }
          });
      }
      for (const d of o.mid || []) {
        const t = (d * PI) / 180,
          h = 0.68 / r,
          a = r + run - 0.36,
          b = r + run;
        F.detail(() =>
          F.deck([P(a, t - h), P(a, t + h), P(b, t + h), P(b, t - h)], Y + rise / 2, {
            t: rise / 2 + 0.01,
            k: o.k || 'mosaic',
            c: o.c,
            edge: o.riser || o.c,
            no: 'd',
          }),
        );
      } // half steps in the aisles
      B.forEach(([t0, t1], bi) => {
        if ((t1 - t0) * r < 0.55) return;
        const rs = r + 0.74,
          rd = r + 0.27,
          n = max(1, round((rs * (t1 - t0)) / 3)),
          dt = (t1 - t0) / n;
        for (let j = 0; j < n; j++) {
          const t = t0 + (j + 0.5) * dt,
            g = dir + (t * 180) / PI,
            G = (g * PI) / 180,
            c = cos(G),
            s = sin(G),
            w = 2 * rs * sin(dt / 2),
            wd = 2 * rd * sin(dt / 2),
            [u, v] = P(rs, t),
            [a, b] = P(rd, t),
            [e, f] = P(r + 0.05, t),
            q = max(1, Math.floor(w / (o.pitch || 0.6)));
          F.box(...P(r + 0.5, t), Y, w, 0.86, 0.92, dk, { ...hid, rot: g });
          F.detail(() => {
            F.box(a, b, Y + 0.72, wd, 0.035, 0.44, dk, { rot: g, no: 'd' });
            F.box(e, f, Y + 0.04, wd, 0.68, 0.03, fr, { rot: g, no: 'udew' });
            F.box(...P(r + 0.06, t), Y + 0.755, wd, 0.03, 0.05, '#d8c08c', { rot: g, no: 'dew' });
            F.box(...P(rd, t), Y, 0.07, 0.7, 0.3, '#33363a', { rot: g, no: 'ud' });
            F.box(u, v, Y, w * 0.94, 0.07, 0.06, '#3a3d42', { k: 'metal', rot: g, no: 'dew' });
            for (let k = 0; k < q; k++) {
              const p = ((k - (q - 1) / 2) * w) / q,
                U = u + p * c,
                V = v - p * s,
                W = (w / q) * 0.84;
              F.box(U, V, Y + 0.39, W, 0.08, 0.42, o.seat, { k: 'cloth', rot: g, no: 'd' });
              F.box(U + s * 0.2, V + c * 0.2, Y + 0.47, W, 0.44, 0.06, o.seat, { k: 'cloth', rot: g, no: 'dew' });
              if (o.post) F.box(U, V, Y + 0.05, 0.06, 0.34, 0.06, '#3a3d42', { k: 'metal', rot: g, no: 'udsn' });
              if (o.tags !== false) {
                const pt = ((k - (q - 1) / 2) * wd) / q,
                  T = (x, h) => [e + (pt + x) * c - s * 0.019, Y + h, f - (pt + x) * s - c * 0.019];
                F.quad([T(-0.05, 0.6), T(0.05, 0.6), T(0.05, 0.68), T(-0.05, 0.68)], [-s, 0, -c], TG[(bi + i) % 4], 0, [
                  [0, 0],
                  [0.1, 0],
                  [0.1, 0.1],
                  [0, 0.1],
                ]);
              }
              out.push({ u: U, v: V, y: Y, dir: g + 180, row: i });
            }
          });
        }
        for (const t of [t0, t1]) {
          const g = dir + (t * 180) / PI;
          F.detail(() => F.box(...P(rd, t), Y, 0.035, 0.735, 0.45, fr, { rot: g, no: 'ud' }));
        }
      });
    }
  });
  return { out, arc, P };
};
// the teaching end of a hall in its own frame (use F.on): u to the right as the class sees it, v towards the class. Board under a lit wooden pelmet, wf: share of the white part, flip -1: white on the left; screens [[u,width,height of the lower edge]..]; cream desk and lectern
const board = (F, w, y, o = {}) => {
  const wd = o.wood || '#c08f58';
  F.box(0, 0.05, y + 0.78, w + 0.3, 1.5, 0.05, '#d9cba6', { k: 'wood', no: 'd' });
  const wf = o.wf || 0.5,
    fl = o.flip || 1;
  F.box((-fl * w * wf) / 2, 0.09, y + 0.88, w * (1 - wf), 1.28, 0.04, '#1f4a38', { k: 'board', no: 'd' });
  F.box((fl * w * (1 - wf)) / 2, 0.09, y + 0.88, w * wf, 1.28, 0.04, '#f2f3f0', { no: 'd' });
  F.box(0, 0.2, y + 0.74, w + 0.3, 0.05, 0.26, wd, { k: 'wood' });
  F.box(0, 0.26, y + 2.42, w + 0.5, 0.34, 0.5, wd, { k: 'wood', kb: 'wood', cb: wd });
  F.box(0, 0.3, y + 2.385, w, 0.03, 0.1, '#fff0cf', { k: 'lamp' });
  F.glow(0, 1.1, y + 2.4, 4.5, 0.7);
  for (const [p, sw, h, r] of o.screens || []) {
    const a = ((r || 0) * PI) / 180,
      z = (o.sv || {})[p] || 0;
    F.box(p + sin(a) * 0.1, z + cos(a) * 0.1, y + h, sw, sw * 0.62, 0.03, '#f5f5f1', { rot: r || 0 });
    F.box(p + sin(a) * 0.12, z + cos(a) * 0.12, y + h + sw * 0.62, sw + 0.25, 0.2, 0.2, wd, { k: 'wood', rot: r || 0 });
  }
  if (o.desk !== undefined) {
    const s = o.desk < 0 ? -1 : 1,
      v = o.dv || 1.75;
    F.box(o.desk, v, y, 1.9, 0.8, 0.7, '#dfcda4', { k: 'wood', solid: true, ct: '#eadcba', no: 'd' });
    F.box(o.desk + s * 1.3, v + 0.05, y, 0.62, 1.16, 0.5, '#d8c496', { k: 'wood', solid: true, no: 'd' });
    F.detail(() => {
      F.box(o.desk - 0.3, v, y + 0.8, 0.5, 0.34, 0.05, '#22262a');
      F.box(o.desk + 0.4, v + 0.1, y + 0.8, 0.4, 0.02, 0.16, '#2b2e30');
    });
  }
};
// a doorway in dark green marble, seen from outside: open:false draws the shut veneer door as well
const gate = (F, u, v, y, dir, w, label, o = {}) => {
  const a = (dir * PI) / 180,
    s = sin(a),
    c = cos(a),
    at = (p, q) => [u + c * p + s * q, v - s * p + c * q],
    m = o.c || '#2f5046',
    d = o.d ?? 0.17,
    k = { k: 'mosaic', rot: dir, no: 'd' };
  for (const q of [-1, 1]) F.box(...at(q * (w / 2 + 0.24), d), y, 0.46, 2.86, 0.07, m, k);
  F.box(...at(0, d), y + 2.32, w, 0.54, 0.07, m, { ...k, no: '' });
  F.sign(label, ...at(o.p ?? 0, d + 0.06), y + 2.42, o.sw || 0.95, 0.28, dir, { bg: '#3c4246', fg: '#f4f3ee' });
  if (o.open === false) door(F, ...at(0, d - 0.1), y, dir, '', { w });
  else
    for (const q of w > 1.45 ? [-1, 1] : [1]) {
      const L = w > 1.45 ? w / 2 : w - 0.1;
      F.detail(() => F.box(...at(q * (w / 2 - 0.03), -L / 2 - 0.12), y + 0.02, 0.05, 2.22, L, VENEER, { k: 'wood', rot: dir, no: 'd' }));
    }
};
// a glass leaf in a dark brown metal frame, standing at (u,v) and facing dir. frost: milky glass with a small clear disc
const leaf = (F, u, v, y, dir, w, frost) => {
  const a = (dir * PI) / 180,
    s = sin(a),
    c = cos(a),
    at = (p, q = 0) => [u + c * p + s * q, v - s * p + c * q],
    f = '#4a3526',
    k = { k: 'metal', rot: dir };
  F.box(...at(0), y + 0.05, w - 0.1, 2.0, 0.03, frost ? '#d9dfdc' : '#23282b', { k: 'metal', rot: dir, no: 'ud' });
  for (const p of [-1, 1]) F.box(...at(p * (w / 2 - 0.05)), y + 0.02, 0.1, 2.1, 0.055, f, { ...k, no: 'd' });
  for (const h of [0.02, 0.72, 2.02]) F.box(...at(0), y + h, w - 0.18, 0.1, 0.055, f, k);
  F.detail(() => {
    if (frost) F.box(...at(0), y + 1.42, 0.12, 0.12, 0.036, '#8fa6a8', { rot: dir });
    F.box(...at(w / 2 - 0.13, 0.05), y + 0.95, 0.03, 0.3, 0.03, '#c9c9c4', k);
  });
};
// round downlights in a ceiling at y
const spots = (F, L, y, r = 6.5, p = 0.65) => {
  for (const [u, v] of L) {
    F.detail(() => F.box(u, v, y - 0.02, 0.24, 0.022, 0.24, '#fff6df', { k: 'lamp' }));
    F.glow(u, v, y, r, p);
  }
};
const lights = (F, us, vs, y, dir = 'E', o) => {
  for (const u of us) for (const v of vs) F.tube(u, v, y, dir, o);
};
const span = (a, b, n) => Array.from({ length: n }, (_, i) => a + (b - a) * (n > 1 ? i / (n - 1) : 0.5));

// ================================================================= LHC 1: the crescent on the west road
const lhc1 = (F) => {
  const bay = [
      [-99.5, -0.4],
      [-101.3, 0.2],
      [-102.4, 1.9],
      [-102.7, 4.5],
      [-102.3, 7.2],
    ],
    sun = { style: 'concrete', c: '#e4c27a', fh: 4.2, cope: true },
    wC = '#e8c987';
  // --- ground: porch, lobby, spine, hall
  F.deck(
    [
      [-102.7, -9.2],
      [-99.5, -9.2],
      [-99.5, -0.4],
      [-101.3, 0.2],
      [-102.4, 1.9],
      [-102.7, 1.9],
    ],
    GL,
    { k: 'stone', c: GREEN, edge: GREEN, t: 2.6 },
  );
  F.stair(-105.88, -3.65, 'E', 11, 3.19, -0.15, GL, { k: 'stone', c: GREEN, foot: 0.8, rise: 0.16, rail: 'both', rc: '#8f9496' });
  F.deck(
    [
      [-99.5, -12.2],
      [-88, -12.2],
      [-88, 7.2],
      [-102.3, 7.2],
      [-102.7, 4.5],
      [-102.4, 1.9],
      [-101.3, 0.2],
      [-99.5, -0.4],
    ],
    GL,
    { k: 'stone', c: GREEN, edge: GREEN, t: 2.6 },
  );
  F.detail(() => {
    for (let i = 0; i < 22; i++)
      F.box(-98.4 + ((i * 37) % 101) / 10, -8.6 + ((i * 53) % 149) / 10, GL - 0.05, 0.5 + (i % 4) * 0.35, 0.053, 0.018, '#b9c9c0', {
        rot: (i * 71) % 180,
        no: 'dnsew',
      });
  }); // white veins
  F.stair(-86.29, -1.14, 'W', 16.3, 1.72, G1, GL, { k: 'stone', c: GREEN, rise: 0.15, rail: 'both', rc: '#b9bdbf' }); // six broad steps down to the corridor
  for (const [a, b, c, d] of [
    [-88, -31.2, -84.5, 29.4],
    [-84.5, -7.1, -69.9, 0.98],
    [-84.5, -14.5, -79, -7.1],
  ])
    F.slab(a, b, c, d, G1, { c: SLATE, t: 1.7 });
  // --- upper floors: gallery along the lobby, spine, hall, lift lobby
  for (const f of [F1, F2, F3]) {
    const c = f === F1 ? SLATE : '#93917f';
    F.slab(-88, -31.2, -84.5, 29.4, f, { c, edge: '#E8CF8A' });
    F.slab(-84.5, -7.1, -69.9, 0.9, f, { c, edge: WHITE });
    F.slab(-84.5, -14.5, -79, -7.1, f, { c });
    const [a, b] = f === F1 ? [-1.17, 16.5] : [-2.5, 19.2];
    F.rail(
      [
        [-87.9, a - b / 2],
        [-87.9, a + b / 2],
      ],
      f,
      { style: 'wall', c: '#E8CF8A', h: 1.1 },
    );
    F.box(-87.9, a, f - SL - 0.5, 0.2, 0.5, b, '#E8CF8A', { block: true });
    F.detail(() => F.box(-87.9, a, f + 1.2, 0.05, 0.05, b, '#2f3234', { k: 'metal' }));
    F.detail(() => {
      for (let i = 0; i < 9; i++) F.box(-87.9, a - b / 2 + 0.2 + (i * (b - 0.4)) / 8, f + 1.1, 0.04, 0.12, 0.04, '#2f3234', { k: 'metal' });
    });
  }
  F.slab(-88, -31.2, -69.9, 0.9, RF, { walk: false, k: 'concrete', c: '#b9b3a4' });
  F.slab(-88, 0.9, -84.5, 29.4, RF, { walk: false, k: 'concrete', c: '#b9b3a4' });
  F.deck(
    [
      [-102.6, -9.2],
      [-99.5, -9.2],
      [-99.5, -12.2],
      [-88, -12.2],
      [-88, 7.2],
      [-102.7, 7.2],
    ],
    RF,
    { walk: false, k: 'concrete', c: '#b9b3a4' },
  );
  // --- rooms nobody enters
  vol(
    F,
    [
      [-102.2, -9.2],
      [-99, -24.4],
      [-92.1, -31.1],
      [-88, -31.2],
      [-88, -12.2],
      [-99.5, -12.2],
      [-99.5, -9.2],
    ],
    -1,
    RF,
    { roof: '#b9b3a4' },
  );
  vol(
    F,
    [
      [-84.5, -31.2],
      [-69.9, -31.2],
      [-69.9, -14.5],
      [-84.5, -14.5],
    ],
    -1,
    RF,
    { roof: '#b9b3a4' },
  );
  vol(
    F,
    [
      [-79, -14.5],
      [-69.9, -14.5],
      [-69.9, -7.1],
      [-79, -7.1],
    ],
    -1,
    F1 - SL,
  );
  vol(
    F,
    [
      [-79, -14.5],
      [-69.9, -14.5],
      [-69.9, -7.1],
      [-79, -7.1],
    ],
    F2 - SL,
    RF - 0.05,
  );
  vol(
    F,
    [
      [-84.5, 0.9],
      [-77.5, 0.9],
      [-77.5, 29.6],
      [-84.5, 29.4],
    ],
    -1,
    RF,
    { roof: '#b9b3a4' },
  );
  const SW = [
    [-102.7, 7.2],
    [-88, 7.2],
    [-88, 29.4],
    [-92.7, 27.3],
    [-97.5, 22.9],
    [-101.1, 17.5],
    [-102.7, 12.2],
  ];
  vol(F, SW, -1, F1 - SL);
  vol(F, SW, F2 - SL, RF, { roof: '#b9b3a4' });
  vol(
    F,
    [
      [-97.2, 23.2],
      [-88, 23.2],
      [-88, 29.4],
      [-92.7, 27.3],
    ],
    F1 - SL,
    F2 - SL,
  );
  // --- outside
  skin(
    F,
    [
      [-102.2, -9.2],
      [-99, -24.4],
      [-92.1, -31.1],
      [-88, -31.2],
    ],
    -1,
    TOP,
    sun,
  );
  skin(
    F,
    [
      [-84.5, -31.2],
      [-69.8, -31.3],
    ],
    -1,
    TOP,
    sun,
  );
  skin(
    F,
    [
      [-77.5, 0.9],
      [-77.5, 29.6],
      [-84.5, 29.4],
    ],
    -1,
    TOP,
    sun,
  );
  const arc = [
    [-88, 29.4],
    [-92.7, 27.3],
    [-97.5, 22.9],
    [-101.1, 17.5],
    [-102.7, 12.2],
    [-102.7, 7.2],
  ];
  skin(F, arc, -1, F1 - 0.2, { ...sun, cope: false });
  skin(F, arc, F2 - 0.2, TOP, sun);
  skin(F, arc.slice(0, 3), F1 - 0.2, F2 - 0.2, { ...sun, cope: false });
  F.wall(-102.6, -9.2, -99.5, -9.2, { y: -1, h: TOP + 1, c: YEL });
  F.wall(-99.5, -12.2, -99.5, -9.1, { y: -1, h: TOP + 1, c: YEL }); // yellow cheek of the porch
  F.wall(-102.65, -9.3, -102.65, 7.2, { y: RF - 1.3, h: 2.2, c: wC, t: 0.24 });
  F.box(-101.1, -3.9, RF - 1.3, 3.1, 0.06, 10.6, WHITE);
  // glass front, four storeys, with the door in it and two bright blue strips
  glassWall(
    F,
    [
      [-99.5, -9.1],
      [-99.5, -6.3],
    ],
    GL,
    RF - 1.3,
    { bay: 1.4 },
  );
  glassWall(
    F,
    [
      [-99.5, -6.3],
      [-99.5, -3.3],
    ],
    GL + 2.7,
    RF - 1.3,
    { bay: 1.5, first: 0 },
  );
  glassWall(
    F,
    [
      [-99.5, -3.3],
      [-99.5, -0.4],
    ],
    GL,
    RF - 1.3,
    { bay: 1.45 },
  );
  glassWall(F, bay, GL, RF - 1.3, { bay: 1.5 });
  for (const v of [-9.0, -6.4, -3.2, -0.45]) F.box(-99.58, v, GL, 0.12, RF - 1.3 - GL, 0.22, BLUE, { k: 'metal', no: 'ud' });
  for (const v of [-6.3, -3.3]) F.pane(-99.5, v, -98.1, v + (v < -5 ? 0.25 : -0.25), GL, 2.6, { thru: true });
  F.sign('LECTURE HALL\nCOMPLEX 1 & 2', -99.66, -4.8, GL + 2.95, 2.8, 0.95, 'W', { bg: '#1c4f8c' });
  // --- the marble stair on the north wall, white balustrade
  F.wall(-99.5, -12.2, -88, -12.2, { y: -1, h: RF + 1, c: YEL });
  F.wall(-102.6, 7.2, -88, 7.2, { y: -1, h: RF + 1, c: YEL, c1: WHITE });
  {
    const c = '#4d6a66',
      o = { k: 'stone', c, rise: 0.2 },
      v = -9.38,
      ST = [
        [-95.9, GL, -92.6, 3.6],
        [-92.6, 3.6, -91.3, 3.6],
        [-91.3, 3.6, -88, F1],
      ],
      mar = '#2f5a4c';
    F.stair(-95.9, -10.72, 'E', 2.6, 3.31, GL, 3.6, o);
    F.slab(-92.6, -12.05, -91.29, -9.42, 3.6, { k: 'stone', c, edge: c });
    F.stair(-91.3, -10.72, 'E', 2.6, 3.31, 3.6, F1, { ...o, solid: false });
    // balustrade: yellow to the lobby, pale to the stair, green marble cap, dark pipe rail that runs flat over the landing
    const bar = (a, b, w, h, e, k) => {
      const [p, q, r, s] = e,
        n = hypot(1, (s - q) / (r - p)),
        T = [
          [p, 0],
          [r, 0],
          [r, w],
          [p, w],
        ];
      F.quad(
        [
          [p, q + b, v - w / 2],
          [r, s + b, v - w / 2],
          [r, s + b, v + w / 2],
          [p, q + b, v + w / 2],
        ],
        [-(s - q) / (r - p) / n, 1 / n, 0],
        h,
        k,
        T,
      );
      for (const z of [1, -1])
        F.quad(
          [
            [p, q + a, v + (z * w) / 2],
            [r, s + a, v + (z * w) / 2],
            [r, s + b, v + (z * w) / 2],
            [p, q + b, v + (z * w) / 2],
          ],
          [0, 0, z],
          h,
          k,
          T,
        );
    };
    for (const e of ST) {
      const [p, q, r, s] = e;
      F.quad(
        [
          [p, GL, v + 0.06],
          [r, GL, v + 0.06],
          [r, s + 0.72, v + 0.06],
          [p, q + 0.72, v + 0.06],
        ],
        [0, 0, 1],
        YEL,
        0,
        [
          [p, GL],
          [r, GL],
          [r, s],
          [p, q],
        ],
      );
      F.quad(
        [
          [p, q - 0.25, v - 0.06],
          [r, s - 0.25, v - 0.06],
          [r, s + 0.72, v - 0.06],
          [p, q + 0.72, v - 0.06],
        ],
        [0, 0, -1],
        '#e9e4d6',
        0,
        [
          [p, q],
          [r, s],
          [r, s + 1],
          [p, q + 1],
        ],
      );
      bar(0.72, 0.78, 0.2, mar, e, 'mosaic');
      const n = max(1, round((r - p) / 0.83));
      for (let i = 0; i < n; i++) {
        const a = p + ((r - p) * i) / n,
          b = p + ((r - p) * (i + 1)) / n,
          y = q + ((s - q) * i) / n;
        F.wall(a, v, b, v, { y: GL, h: y + 0.72 - GL, t: 0.1, c: YEL, no: 'udnsew' });
      }
      F.detail(() => {
        bar(1.02, 1.08, 0.06, '#2f3234', e, 'metal');
        for (const f of [0.08, 0.92])
          F.box(p + (r - p) * f, v, q + (s - q) * f + 0.78, 0.045, 0.26, 0.045, '#2f3234', { k: 'metal', no: 'ud' });
      });
    }
    F.box(-96.02, v, GL, 0.24, 0.95, 0.26, mar, { k: 'mosaic', solid: true });
    F.wall(-88.04, -12.2, -88.04, v, { y: G1, h: F1 - SL - G1, t: 0.1, c: WHITE });
  }
  // --- the black spiral in the bowed bay and the blue footbridge at the second floor
  F.detail(() => {
    for (let i = 0; i < 72; i++) {
      const a = (i * 24 * PI) / 180,
        y = GL + (i + 1) * 0.172;
      F.box(-99.4 + sin(a) * 0.72, 3.6 + cos(a) * 0.72, y - 0.04, 0.5, 0.04, 1.15, BLACK, { k: 'metal', rot: i * 24 });
      if (i % 2) F.box(-99.4 + sin(a) * 1.3, 3.6 + cos(a) * 1.3, y, 0.03, 0.95, 0.03, BLACK, { k: 'metal', rot: i * 24, no: 'ud' });
    }
  });
  F.col(-99.4, 3.6, GL, F3 - GL + 1, { w: 0.18, c: BLACK, k: 'metal' });
  for (const [a, b] of [
    [-1.5, -1.5],
    [1.5, -1.5],
    [-1.5, 1.5],
    [1.5, 1.5],
  ])
    F.col(-99.4 + a, 3.6 + b, GL, F3 - GL + 1, { w: 0.12, c: BLACK, k: 'metal' });
  F.rail(
    [
      [-100.9, 2.1],
      [-97.9, 2.1],
      [-97.9, 5.1],
      [-100.9, 5.1],
      [-100.9, 2.1],
    ],
    GL,
    { style: 'pipe', c: BLACK },
  );
  F.box(-96.7, -2.5, F2 - 0.5, 1.2, 0.5, 19.2, NAVY, { k: 'metal' });
  F.rail(
    [
      [-97.25, -12.1],
      [-97.25, 7.1],
    ],
    F2,
    { c: NAVY },
  );
  F.rail(
    [
      [-96.15, -12.1],
      [-96.15, 7.1],
    ],
    F2,
    { c: NAVY },
  );
  for (const u of [-76.6, -73.4]) F.box(u, -6.96, G1 + 1, 2.3, 1.4, 0.06, '#7a1f24', { k: 'cloth' }); // two maroon notice boards by the corridor
  // --- walls of spine and hall, all floors
  F.wall(-88, -31.2, -88, -12.2, { y: -1, h: RF + 1, c: WHITE });
  F.wall(-84.5, -31.2, -84.5, -14.5, { y: -1, h: RF + 1, c: WHITE });
  F.wall(-84.5, 0.9, -84.5, 29.4, { y: -1, h: RF + 1, c: WHITE });
  F.wall(-84.5, 0.9, -77.5, 0.9, { y: -1, h: RF + 1, c: WHITE });
  F.wall(-88, 7.2, -88, 29.4, { y: -1, h: F1 + 1, c: WHITE });
  F.wall(-88, 7.2, -88, 29.4, { y: F1, h: F2 - F1, c: WHITE, holes: [{ at: 2.0, w: 1.5, h: 2.45 }] });
  F.wall(-88, 7.2, -88, 29.4, { y: F2, h: RF - F2, c: WHITE });
  for (const f of [G1, F1, F2, F3]) {
    const h = f === G1 ? F1 - G1 : 4.2,
      o = { h, bay: 3.5, gap: 1.1, sill: 1, head: 2.8, c: wC, c1: WHITE, frame: BLACK };
    if (f !== G1) F.windows(-88, -31.2, -84.5, -31.2, { ...o, y: f });
    else F.windows(-88, -31.2, -84.5, -31.2, { ...o, y: -1, h: F1 + 1, sill: 2.7, head: 4.5 });
    if (f === G1)
      F.windows(-84.5, 29.4, -88, 29.4, { ...o, y: -1, h: F1 + 1, sill: 2.7, head: 4.5, doors: [{ at: 1.75, w: 1.7, y0: 1.68, h: 2.35 }] });
    else F.windows(-84.5, 29.4, -88, 29.4, { ...o, y: f });
    const d = f === G1 ? [{ at: 7.6, w: 1.6, h: 2.4, y0: 1.68 }] : [];
    F.windows(-69.9, 0.9, -77.5, 0.9, {
      ...o,
      y: f === G1 ? -1 : f,
      h: f === G1 ? F1 + 1 : h,
      bay: 2.5,
      sill: f === G1 ? 2.6 : 0.9,
      head: f === G1 ? 4.4 : 2.8,
      doors: f === G1 ? [{ at: 1.6, w: 1.6, y0: 1.68, h: 2.35 }] : [],
    });
  }
  F.stair(-86.25, 31.05, 'N', 2.4, 1.6, -0.15, G1, { k: 'stone', c: '#8c8f82', foot: 0.6 });
  F.stair(-71.5, 2.35, 'N', 2.0, 1.36, 0.05, G1, { k: 'stone', c: '#8c8f82', foot: 0.6 });
  F.slab(-72.4, 0.9, -70.6, 1.0, G1 - 0.004, { c: SLATE, t: 1.5 });
  F.slab(-87.2, 29.3, -85.3, 29.46, G1 - 0.004, { c: SLATE, t: 1.5 });
  // hall to lift lobby and LT rooms
  for (const f of [G1, F1, F2, F3])
    F.wall(-79, -7.1, -69.9, -7.1, {
      y: f === G1 ? -1 : f,
      h: f === G1 ? F1 + 1 : 4.2,
      c: WHITE,
      holes: f === F1 ? [{ at: 1.4, w: 1.2, h: 2.2 }] : [],
    });
  F.wall(-79, -14.5, -79, -7.1, { y: -1, h: RF + 1, c: WHITE });
  F.wall(-84.5, -14.5, -79, -14.5, { y: -1, h: RF + 1, c: WHITE });
  F.wall(-79, -14.5, -69.9, -14.5, { y: F1, h: F2 - F1, c: WHITE });
  F.wall(-69.9, -7.1, -69.9, 0.9, { y: F2 - 0.4, h: TOP - F2 + 0.4, c: WHITE });
  F.wall(-69.9, -31, -69.9, -14.5, { y: -1, h: TOP + 1, c: WHITE });
  for (const [y, h] of [
    [-1, F1 + 1],
    [F2, TOP - F2],
  ])
    F.wall(-69.9, -14.5, -69.9, -7.1, { y, h, c: WHITE });
  F.windows(-69.9, -14.5, -69.9, -7.1, { y: F1, h: F2 - F1, bay: 2.45, w: 1.9, sill: 1, head: 2.5, c: WHITE, frame: BLACK });
  // the white wall with black windows that you see from the atrium
  punch(F, [-69.9, -31], [-69.9, -14.5], [2.6, 7.2, 11.8], [2.2, F1 + 1, F2 + 1, F3 + 1, 16.9], 0, {
    off: 0.12,
    w: 3.2,
    h: 1.35,
    frame: '#dcd9cf',
    bars: [-0.25, 0, 0.25],
  });
  punch(F, [-69.9, -14.5], [-69.9, -7.1], [1.3, 3.7, 6.1], [2.2, F2 + 1, F3 + 1], 0, { off: 0.12, w: 1.9, h: 1.35, frame: '#dcd9cf' });
  // lifts in green marble
  for (const f of [G1, F1]) {
    F.box(-81.75, -14.36, f, 5.3, 3.2, 0.06, '#2f5a4c', { k: 'mosaic', no: 'd' });
    for (const u of [-83.1, -80.4]) {
      F.box(u, -14.3, f, 1.3, 2.35, 0.06, '#22352f', { no: 'd' });
      F.box(u, -14.26, f, 1.1, 2.15, 0.05, '#b9bdbf', { k: 'metal', no: 'd' });
      F.detail(() => F.box(u, -14.23, f, 0.02, 2.15, 0.03, '#6d7173'));
    }
    gate(F, -87.85, -17, f, 90, 1.5, f === G1 ? 'LC 002' : 'LC 102', { open: false, d: 0.06 });
    for (const [u, v, r] of [
      [-84.6, -19, 270],
      [-84.6, -27, 270],
      [-84.6, 6, 270],
      [-84.6, 14.5, 270],
      [-84.6, 25, 270],
    ])
      door(F, u, v, f, r, '');
  }
  gate(F, -88, 9.2, F1, 90, 1.5, 'LC 101', { d: 0.18 });
  gate(F, -87.85, 9.2, G1, 90, 1.5, 'LC 001', { open: false, d: 0.06 });
  F.sign('LT 101', -76.2, -7.0, F1 + 1.6, 0.92, 0.28, 'S', { bg: '#3c4246', fg: '#f4f3ee' });
  F.sign('LC 101 & LC 102\nLT 101 to LT 103\nLift   Toilets', -84.2, -3.2, F1 + 2.75, 1.7, 0.8, 'E', { bg: '#3c4246', fg: '#f4f3ee' });
  F.sign('तल मंज़िल\nGround Floor', -87.3, -3.2, F1 - SL - 1.2, 1.3, 0.6, 'W', { bg: '#3c4246', fg: '#f4f3ee' });
  // colour notches with benches
  for (const [v, c] of [
    [10.2, RED],
    [19.6, LEMON],
  ])
    niche(F, -84.6, v, F1, 270, 2.6, c);
  niche(F, -84.6, 3.0, G1, 270, 2.6, '#58B98C');
  F.box(-84.72, 3, G1 + 0.45, 0.2, 0.45, 2.6, BLACK, { k: 'mosaic', no: 'd' });
  niche(F, -87.9, -22.5, F1, 90, 2.6, LEMON);
  niche(F, -74, 0.8, F1, 180, 2.6, RED);
  F.box(-86.25, -2, F1 + 3.0, 0.02, 0.02, 0.02, WHITE);
  // light away from the windows
  for (const f of [G1, F1]) {
    const c = (f === G1 ? F1 : F2) - SL;
    lights(F, [-86.25], [-26, -20, -14.5, -8, -2, 4, 10, 16, 22, 27], c, 'S');
    lights(F, [-81, -76, -72], [-3.2], c, 'E');
    F.tube(-81.8, -10.5, c);
  }
  for (const f of [F2, F3]) lights(F, [-86.25], [-16, -3, 10, 22], f + 4.2 - SL, 'S', { r: 8 });
  // --- LC 101: 150 seats, first floor. The stage is on the lobby side; nine low tiers in three blocks climb away from it, big shallow steps along the wall
  const LC = [
      [-102.7, 7.2],
      [-88, 7.2],
      [-88, 23.2],
      [-97.2, 23.2],
      [-97.5, 22.9],
      [-101.1, 17.5],
      [-102.7, 12.2],
    ],
    cW = '#b9905a',
    fr = '#8a4a2c',
    yl = F2 - SL;
  F.deck(LC, F1, { c: '#6f7a72' });
  for (const [a, b] of [
    [
      [-97.5, 22.9],
      [-101.1, 17.5],
    ],
    [
      [-101.1, 17.5],
      [-102.7, 12.2],
    ],
    [
      [-102.7, 12.2],
      [-102.7, 7.2],
    ],
  ])
    F.windows(...a, ...b, { y: F1, h: F2 - F1, bay: 2.5, sill: 1.5, head: 2.9, c: wC, c1: '#f1efe8', frame: BLACK });
  F.wall(-88, 23.2, -97.4, 23.2, { y: F1, h: F2 - F1, c: '#f1efe8' });
  F.box(-88.14, 16.6, F1 + 1.9, 0.05, 1.9, 12.4, cW, { k: 'wood', no: 'ud' });
  F.box(-94.2, 23.06, F1 + 2.1, 2.6, 1.7, 0.05, cW, { k: 'wood', no: 'ud' });
  for (const u of [-96.2, -91.6]) {
    F.box(u, 23.06, F1 + 1.95, 1.3, 1.6, 0.04, '#a9c3cc', { k: 'metal', no: 'd' });
    F.detail(() => {
      for (const q of [-0.66, 0, 0.66]) F.box(u + q, 23.02, F1 + 1.95, 0.06, 1.6, 0.05, '#2b5d86', { k: 'metal' });
      for (const h of [0, 0.5, 1.02, 1.56]) F.box(u, 23.02, F1 + 1.95 + h, 1.36, 0.05, 0.05, '#2b5d86', { k: 'metal' });
    });
  }
  F.box(-95.6, 7.4, F1, 13.2, yl - F1, 0.08, fr, { k: 'wood', no: 'ud' });
  F.deck(
    [
      [-101.6, 7.42],
      [-90.6, 7.42],
      [-90.6, 9.4],
      [-91.4, 10],
      [-100.6, 10],
      [-101.6, 9.2],
    ],
    F1 + 0.3,
    { k: 'wood', c: '#8a4f33', edge: '#6b3823', t: 0.31 },
  );
  F.on(-95.6, 7.46, 0, 0);
  board(F, 4.6, F1 + 0.3, {
    flip: -1,
    desk: 2.5,
    dv: 1.6,
    wood: '#a8683c',
    screens: [
      [-3.75, 2.1, 1.35],
      [3.75, 2.1, 1.35],
    ],
  });
  F.box(-4.2, 0.95, F1 + 0.3, 1.2, 1.75, 0.1, '#17191c', { no: 'd', solid: true });
  F.off(); // big black display on a stand
  F.box(-88.35, 11.6, F1 + 2.55, 0.35, 0.55, 0.75, '#d5d3ca');
  F.box(-88.16, 12.6, F1 + 2.7, 0.06, 0.2, 0.55, '#0e2a18');
  F.detail(() => F.box(-88.2, 12.6, F1 + 2.74, 0.03, 0.12, 0.46, '#4cff7a', { k: 'lamp' })); // monitor and green clock
  {
    const uW = (v) => (v < 12.2 ? -102.55 : v < 17.5 ? -102.7 + (v - 12.2) * 0.302 : -101.1 + (v - 17.5) * 0.667),
      q = bowl(F, {
        cu: -94.6,
        cv: -6,
        dir: 0,
        r0: 17.8,
        rise: 0.105,
        rows: 9,
        half: 27,
        y: F1,
        c: '#6f7a72',
        k: 'tile',
        riser: '#565f59',
        edge: '#2f3432',
        seat: '#22283a',
        clip: LC,
        back: 32,
        pitch: 0.6,
        at: (i, r) => [
          [(uW(-6 + r * 0.95) + 94.6 + 0.6) / r, -4 / r],
          [-2.6 / r, 1.2 / r],
          [2.6 / r, 5.0 / r],
        ],
      });
    q.out.forEach((s, i) => {
      if ([4, 22, 47, 71].includes(i)) F.person(s.u, s.v, s.y, s.dir, i % 2 ? 'b' : 'g', { seat: 0.45 });
    });
  }
  // coffered white ceiling: beams with strip lights, fans in the coffers
  for (const v of [11.2, 14.4, 17.6, 20.8]) {
    F.box(-95.2, v, yl - 0.18, 14.1, 0.18, 0.4, '#f4f3ee', { no: 'u' });
    lights(
      F,
      [-99.3, -95, -90.8].filter((u) => u > -99 || v < 17),
      [v],
      yl - 0.18,
      'E',
      { r: 6 },
    );
  }
  for (const u of [-97.4, -92.8]) F.box(u, 16, yl - 0.17, 0.4, 0.17, 14, '#f4f3ee', { no: 'u' });
  for (const u of [-95.1, -90.5]) for (const v of [12.8, 16, 19.2]) F.fan(u, v, yl);
  spots(
    F,
    [
      [-99, 8.8],
      [-95.4, 8.8],
      [-91.8, 8.8],
    ],
    yl,
    5.5,
  );
  F.unsure('LC 101 is built like LC 202 and LC 002, which are filmed; same type on the room list', -94, 21.9, F1 + 2.3);
  F.unsure('LC 001, 002, 102 and the other LT rooms: doors shut, places partly inferred', -86.2, -17, F1 + 1.5);
  F.unsure('Toilets of LHC 1 are on the signs; their insides are not known', -83, -11, F1 + 1.5);
  // --- LT 101: single desks on black frames, brown plywood chairs with a slot in the back (as filmed in LT 103), in pairs; windows to the atrium
  F.slab(-79, -14.5, -69.9, -7.1, F1, { c: '#ece6d6' });
  F.on(-74.2, -14.4, 0, 0);
  board(F, 4.4, F1, { desk: 3, dv: 1.2, wood: '#c8a878', screens: [] });
  F.off();
  for (let i = 0; i < 4; i++)
    for (let k = 0; k < 4; k++) {
      if (i === 3 && !k) continue;
      const v = -11.2 + i * 1.0,
        u = -77.05 + k * 1.95;
      for (const q of [-0.31, 0.31]) {
        F.table(u + q, v - 0.5, F1, 0.58, 0.42, { c: '#DCCB9E', cl: '#17181a', h: 0.76 });
        F.chair(u + q, v + 0.08, F1, 180, { c: '#A8683A', k: 'wood', cl: '#17181a', solid: true });
        F.detail(() => F.box(u + q, v + 0.297, F1 + 0.76, 0.13, 0.05, 0.012, '#2b2320', { no: 'ud' }));
      }
    }
  lights(F, [-76.5, -72], [-12.4, -9], F2 - SL, 'E');
  for (const u of [-77, -72]) F.fan(u, -10.7, F2 - SL);
  F.box(-78.86, -10.8, F1 + 2.7, 0.24, 0.3, 1, '#f4f4f0', { no: 'w' });
  for (const q of [-1, 1]) F.box(-77.6 + q * 0.73, -7.0, F1, 0.22, 2.6, 0.24, '#26362f', { k: 'mosaic', no: 'd' });
  F.box(-77.6, -7.0, F1 + 2.45, 1.24, 0.15, 0.24, '#26362f', { k: 'mosaic' });
  leaf(F, -77.05, -7.72, F1, 90, 1.1, true); // green-black stone round the doorway, the frosted leaf stands open
  F.unsure('LT 101 is furnished like LT 103 and LT 203, which are filmed; its place here is inferred', -78, -8, F1 + 1.5);
  // the round drum on the roof
  F.mass(
    Array.from({ length: 14 }, (_, i) => [-87.6 + sin((i / 14) * 2 * PI) * 4.8, -0.2 + cos((i / 14) * 2 * PI) * 4.8]),
    RF + 0.02,
    RF + 1.6,
    { style: 'plain', parapet: 0, c: '#d9cba6', roof: '#cbbf9f' },
  );
  // --- people
  F.person(-92, -5.5, GL, 250, 'b', {
    say: [
      '@8.5-17.5 Phir se late. Attendance toh gayi. || Late again. There goes my attendance.',
      'Upar se seedha jao, Shiru cross karo, LHC 3 aa jayega. Baarish mein bhi sookhe. || Go straight on upstairs, past Shiru, and you are in LHC 3. You stay dry even in the rain.',
    ],
  });
  F.person(-90.8, -3.0, GL, 40, 'g', {
    hub: [-90.3, -2.3],
    say: [
      'LC 101 first floor pe hai. Main toh har baar ghoom {jaata|jaati} hoon. || LC 101 is on the first floor. I go in circles every time.',
    ],
  });
  F.person(-89.8, -1.7, GL, 220, 'b', {
    hub: [-90.3, -2.3],
    say: ['@8-18 Hostel se bhaag ke {aaya|aayi}, aur class cancel. || I ran all the way from the hostel, and the class is cancelled.'],
  });
  F.person(-94.9, 8.7, F1 + 0.3, 0, 'p', {
    say: [
      'Haan, boliye. Koi doubt? || Yes, tell me. Any question?',
      'Doubt nahi hai? Theek hai, toh main {poochhta|poochhti} hoon. || No questions? All right, then I will ask some.',
    ],
  });
  F.unsure('Levels counted from steps in films. Films show 5 or 6 steps to the road, here 11', -97.5, -8.6, GL + 1.5);
  F.entrance(-104.5, -3.65, 'W', 11);
  F.arrive(NAME1, -108.4, -4.2, 0, 'E');
};

// ================================================================= atrium with the food court, bridge, tree court
const atrium = (F) => {
  const E = -42.27;
  F.slab(-69.9, -30.8, E, -4.9, G1, { k: 'stone', c: KOTA, t: 1.7 });
  F.slab(-69.9, -4.9, -54, 0.98, G1, { c: SLATE, t: 1.7 });
  F.detail(() => {
    for (let i = 1; i < 7; i++) F.box(-69.9 + i * 3.95, -17.8, G1 - 0.05, 0.07, 0.062, 25.6, '#5a5688', { no: 'd' });
    for (let i = 1; i < 7; i++) F.box(-56, -30.8 + i * 3.9, G1 - 0.05, 27.4, 0.064, 0.07, '#5a5688', { no: 'd' });
  });
  F.stair(-54, -1.96, 'E', 5.88, 11.73, G1, G2, { rise: 0.035, k: 'tile', c: SLATE, foot: 1.6 }); // the long ramp up to LHC 2
  F.wall(-54, -4.95, E, -4.95, { y: G1 - 0.1, h: 1.65, t: 0.16, c: WHITE });
  F.rail(
    [
      [-65.4, -4.9],
      [-60.5, -4.9],
    ],
    G1,
    { c: BLACK },
  );
  // orange wall of the passage, windows above it
  for (const [a, b] of [[-60.4, E]]) F.wall(a, 0.9, b, 0.9, { y: -1, h: 10.4, c: CREAM, c2: '#D98A45' });
  F.wall(-69.9, 0.9, -60.4, 0.9, { y: -1, h: F1 + 1, c: CREAM, c2: '#D98A45', holes: [{ at: 4.5, w: 2.4, y0: 1.68, h: 2.35 }] });
  F.windows(-69.9, 0.9, -60.4, 0.9, { y: F1, h: 3.8, bay: 3.1, gap: 1, sill: 0.9, head: 2.7, c: CREAM, c2: WHITE, frame: BLACK });
  F.stair(-65.4, 2.35, 'N', 2.6, 1.36, 0.05, G1, { k: 'stone', c: '#8c8f82', foot: 0.6 });
  F.slab(-66.7, 0.9, -64.1, 1.0, G1 - 0.004, { c: SLATE, t: 1.5 });
  // --- first floor: the bridge along the atrium
  F.slab(-69.9, -4.9, E, -1.4, F1, { c: SLATE, t: 0.3, edge: WHITE });
  F.slab(-69.9, -7, -66.2, -4.9, F1, { c: SLATE, t: 0.3, edge: WHITE });
  F.rail(
    [
      [-67.35, -6.92],
      [-66.28, -6.92],
      [-66.28, -4.82],
      [E, -4.82],
    ],
    F1,
    { style: 'pipe', c: BLACK, pipes: [0.18, 0.36, 0.54, 0.72] },
  );
  F.rail(
    [
      [-69.8, -1.48],
      [E, -1.48],
    ],
    F1,
    { style: 'pipe', c: BLACK, pipes: [0.18, 0.36, 0.54, 0.72] },
  );
  F.cols(
    [
      [-65.9, -4.6],
      [-60, -4.6],
      [-54.3, -4.6],
      [-48.3, -4.6],
      [-65.9, -1.7],
      [-60, -1.7],
      [-54.3, -1.7],
      [-48.3, -1.7],
    ],
    G1,
    F1 - 0.3 - G1,
    { w: 0.4, c: WHITE },
  );
  F.box(-56, -5.02, F1 - 0.3, 27.2, 0.5, 0.1, LEMON); // yellow band under the rail
  F.slab(-69.9, -5, E, 1, 9.55, { walk: false, k: 'concrete', c: '#b9b3a4' });
  F.box(-56, 0.92, 9.5, 27.8, 0.5, 0.25, CREAM);
  lights(F, [-67, -61.5, -56, -50.5, -45], [-0.4], F1 - 0.05, 'E');
  lights(F, [-67, -61.5, -56, -50.5, -45], [-3.1], 9.28, 'E');
  // the stair from the food court to the bridge: white box with yellow bands
  F.stair(-68.6, -15.6, 'S', 2.3, 8.6, G1, F1, { solid: false, k: 'mosaic', c: '#c9c5ba', rise: 0.175 });
  balus(F, -67.4, -15.6, G1, -67.4, -7, F1, 0.95, WHITE, 0.14, LEMON);
  for (const f of [F2, F3]) {
    F.box(-69.1, -10, f - 0.3, 1.5, 1.25, 5.4, WHITE);
    F.box(-68.33, -10, f + 0.1, 0.05, 0.45, 5.4, LEMON);
  } // the boxes of the closed stair above
  // --- upper south wall, north glass wall in blue steel
  F.windows(-69.9, -5, E, -5, { y: 9.5, h: 4.5, bay: 4.6, gap: 1.4, sill: 1, head: 3.4, c: WHITE, frame: STEEL });
  F.windows(-69.9, -5, E, -5, { y: 14, h: TOP - 14, bay: 4.6, gap: 1.4, sill: 0.9, head: 3.2, c: WHITE, frame: STEEL });
  const n = 12;
  for (let i = 0; i <= n; i++)
    F.box(-69.75 + i * 2.285, -30.75, i === 5 || i === 6 || i === 7 ? G1 : G1, 0.22, 17.4, 0.3, STEEL, {
      k: 'metal',
      no: 'ud',
      solid: true,
    });
  for (let j = 0; j <= 8; j++)
    F.box(-56, -30.75, G1 + j * 2.1 + (j ? 0.5 : 0) - (j ? 0 : 0.05), 27.4, j === 1 ? 0.3 : 0.18, 0.26, STEEL, {
      k: 'metal',
      no: j ? '' : 'u',
      ...(j ? {} : { h: 0.05 }),
    });
  F.pane(-69.8, -30.75, -58.35, -30.75, G1, 17.2);
  F.pane(-53.75, -30.75, -42.3, -30.75, G1, 17.2);
  F.pane(-58.35, -30.75, -56.04, -30.75, G1, 17.2);
  F.pane(-56.04, -30.75, -53.75, -30.75, G1 + 2.6, 14.6, { thru: true });
  F.stair(-54.9, -31.55, 'S', 2.3, 0.72, 0.3, G1, { k: 'stone', c: '#8c8f82', foot: 0.8 });
  // --- roof: two sheets with a gap of daylight along the ridge
  for (const [a, b, ya, yb] of [
    [-31.2, -19.6, 18.3, 19.5],
    [-4.8, -16.4, 18.3, 19.5],
  ]) {
    const s = a < b ? 1 : -1;
    F.quad(
      [
        [-70.2, ya, a],
        [-42, ya, a],
        [-42, yb, b],
        [-70.2, yb, b],
      ],
      [0, 1, -0.1 * s],
      '#9fabb0',
      17,
      [
        [0, 0],
        [28, 0],
        [28, 12],
        [0, 12],
      ],
    );
    F.quad(
      [
        [-70.2, ya - 0.06, a],
        [-42, ya - 0.06, a],
        [-42, yb - 0.06, b],
        [-70.2, yb - 0.06, b],
      ],
      [0, -1, 0.1 * s],
      '#d5d8d8',
      17,
      [
        [0, 0],
        [28, 0],
        [28, 12],
        [0, 12],
      ],
    );
  }
  for (let i = 0; i < 7; i++) {
    const u = -68.2 + i * 4.05;
    F.box(u, -18, 18.1, 0.16, 0.3, 26, '#e4e4df', { k: 'metal' });
    F.box(u, -18, 18.4, 0.12, 1.1, 0.12, '#e4e4df', { k: 'metal', no: 'ud' });
  }
  for (const v of [-19.4, -18, -16.6]) F.box(-56, v, 19.42, 28, 0.08, 0.08, '#e4e4df', { k: 'metal' });
  // --- food court: four dark wood kiosks along the east wall
  for (const [a, b] of [
    [-60.4, -58.4],
    [-55.9, -54.1],
  ])
    glassWall(
      F,
      [
        [a, -4.98],
        [b, -4.98],
      ],
      G1,
      F1 - 0.34,
      { bay: 1, c: BLACK, lift: 2.5 },
    );
  F.pane(-58.4, -4.98, -55.9, -4.98, G1 + 2.5, F1 - 0.34 - G1 - 2.5, { thru: true });
  F.box(-57.15, -4.98, G1 + 2.44, 2.5, 0.1, 0.1, BLACK, { k: 'metal' }); // glass front of the food court
  F.sign('व्याख्यान गृह फूड कोर्ट\nLecture Hall Food Court', -57.2, -4.82, G1 + 2.62, 3.6, 0.92, 'S', { bg: '#17181a', fg: '#ffffff' });
  F.wall(-53.9, -5.14, -46.6, -5.14, { y: G1, h: 2.7, t: 0.16, c: '#E0B03A' });
  F.box(-49.6, -5.5, G1 + 0.78, 3.4, 0.1, 0.6, '#b9bbb6', { k: 'mosaic' });
  F.box(-49.6, -5.42, G1, 3.3, 0.78, 0.4, '#3a3d40', { k: 'stone', solid: true, no: 'ud' });
  F.box(-49.6, -5.25, G1 + 1.25, 3.2, 0.95, 0.03, '#cfdadd', { k: 'metal', no: 'd' });
  F.detail(() => {
    for (const u of [-50.6, -49.6, -48.6]) {
      F.box(u, -5.52, G1 + 0.885, 0.42, 0.02, 0.32, '#f4f4f0');
      F.box(u, -5.32, G1 + 0.88, 0.03, 0.2, 0.03, '#c9c9c4', { k: 'metal' });
    }
  }); // wash basins and mirror
  F.box(-52.4, -5.55, G1, 0.8, 1.35, 0.6, '#b9c0c4', { k: 'metal', solid: true, no: 'd' });
  F.box(-46.95, -5.6, G1, 0.5, 0.95, 0.5, '#3f8a4c', { solid: true, no: 'd' });
  F.box(-69.72, -23.4, G1, 0.08, 1.15, 14.4, '#6b4028', { k: 'wood', no: 'd' });
  ['The Chaat Stop', 'Campus Brews', 'Asian Bistro', 'Desi Tadka'].forEach((t, i) => {
    const v = -27.4 + i * 4.9,
      c = '#50251c';
    F.box(-44.1, v - 2.4, G1, 3.4, 3.4, 0.12, c, { k: 'wood', solid: true, block: true, no: 'd' });
    if (i === 3) F.box(-44.1, v + 2.4, G1, 3.4, 3.4, 0.12, c, { k: 'wood', solid: true, block: true, no: 'd' });
    F.box(-45.7, v, G1, 0.5, 1.08, 4.68, c, { k: 'wood', solid: true, ct: '#dcd6c8', kt: 'mosaic', no: 'd' });
    F.box(-45.72, v, G1 + 2.45, 0.3, 0.95, 4.68, c, { k: 'wood', block: true });
    F.box(-44.1, v, G1 + 3.4, 3.45, 0.08, 4.9, '#2c1a12');
    F.sign(t, -45.88, v, G1 + 2.62, 3, 0.55, 'W', { bg: '#201b18', fg: '#ffffff' });
    F.box(-42.6, v, G1, 0.3, 2.4, 4.6, '#e9e4d6', { no: 'd' });
    F.detail(() => {
      for (const y of [1.5, 1.95]) F.box(-42.85, v, G1 + y, 0.3, 0.04, 3.8, '#c9c9c4', { k: 'metal' });
      for (let k = 0; k < 8; k++)
        F.box(-42.85, v - 1.6 + k * 0.46, G1 + (k % 2 ? 1.99 : 1.54), 0.16, 0.2, 0.2, ['#c0392b', '#e0a52c', '#4c8a3f', '#d8d4c8'][k % 4]);
      F.box(-45.65, v + 1.5, G1 + 1.1, 0.35, 0.3, 0.5, '#c9c9c4', { k: 'metal' });
      F.box(-45.7, v - 1.2, G1 + 1.1, 0.3, 0.42, 0.9, '#b7c7c9', { k: 'metal' });
    });
    F.glow(-44.4, v, G1 + 2.6, 5, 1.1);
    F.box(-44.1, v, G1 + 3.3, 1.2, 0.05, 0.12, '#fff3d8', { k: 'lamp' });
  });
  F.person(-44.7, -27.2, G1, 'W', 'cook', {
    say: ['Bolo, kya du? Sev puri, dahi puri? || Tell me, what will you have? Sev puri, dahi puri?'],
  });
  F.person(-44.7, -12.6, G1, 'W', 'cook', { say: ['Do minute. Garam garam de {raha|rahi} hoon. || Two minutes. It is coming hot.'] });
  const T = [];
  for (const u of [-62.4, -58.4, -53.4, -49.4]) for (const v of [-26.5, -21.3, -16.1, -10.9]) T.push([u, v]);
  T.splice(11, 1);
  T.splice(4, 1);
  T.forEach(([u, v], i) => {
    F.table(u, v, G1, 1, 1, { c: '#e9dfc6' });
    for (let k = 0; k < 4; k++)
      F.chair(u + [0, 0.78, 0, -0.78][k], v + [0.78, 0, -0.78, 0][k], G1, [180, 270, 0, 90][k], {
        c: (k + i) % 2 ? '#8cc63f' : '#c4232b',
        cl: (k + i) % 2 ? '#7ab032' : '#a81c24',
      });
  });
  F.person(-53.4, -20.5, G1, 180, 'g', {
    seat: 0.45,
    hub: [-53.4, -21.3],
    say: ['Main toh bas coffee ke liye {aaya tha|aayi thi}. Teen ghante pehle. || I only came for a coffee. Three hours ago.'],
  });
  F.person(-54.2, -21.3, G1, 90, 'b', {
    seat: 0.45,
    hub: [-53.4, -21.3],
    say: [
      '@8.5-12 8:30 ki class, 9 baje breakfast. Isko optimisation kehte hain. || An 8:30 class and breakfast at nine. That is called optimisation.',
    ],
  });
  F.person(-62.4, -15.3, G1, 180, 'b', {
    seat: 0.45,
    say: [
      'Lunch Desi Tadka, shaam ko Chaat Stop. Iska bhi timetable hai. || Lunch at Desi Tadka, Chaat Stop in the evening. I have a timetable for this too.',
    ],
  });
  // low timber planters with seats round them
  for (const v of [-27, -21]) {
    F.box(-67.2, v, G1, 2.2, 0.42, 2.2, '#b9813f', { k: 'wood', solid: true, no: 'd' });
    F.box(-67.2, v, G1 + 0.42, 1.4, 0.3, 1.4, '#8f5f2c', { k: 'wood', no: 'd', ct: '#4a3a28' });
    F.plant(-67.2, v, G1 + 0.6, { pot: false, h: 1.3, r: 0.6 });
  }
  for (const u of [-63.5, -56, -48.5]) for (const v of [-24, -14]) F.glow(u, v, 9.5, 9, 0.35);
  // --- the court with the big tree, open to the south road
  F.deck(
    [
      [-77.4, 1.0],
      [-60.5, 1.0],
      [-60.5, 29.6],
      [-77.4, 29.6],
    ],
    0.05,
    {
      k: 'paver',
      c: '#a39a88',
      t: 0.6,
      holes: [Array.from({ length: 12 }, (_, i) => [-70.1 + sin((i / 6) * PI) * 3, 12.1 + cos((i / 6) * PI) * 3])],
    },
  );
  const R = Array.from({ length: 12 }, (_, i) => [-70.1 + sin((i / 6) * PI) * 3.2, 12.1 + cos((i / 6) * PI) * 3.2]);
  for (let i = 0; i < 12; i++) {
    const a = R[i],
      b = R[(i + 1) % 12];
    F.box((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, -0.4, hypot(b[0] - a[0], b[1] - a[1]) + 0.1, 0.92, 0.45, '#a65a3c', {
      k: 'brick',
      rot: (i + 0.5) * 30,
      solid: true,
      no: 'd',
      ct: '#b9b1a2',
      kt: 'mosaic',
    });
  }
  F.person(-70.1, 8.95, 0.05, 'N', 'b', {
    seat: 0.45,
    say: ['Is ped ne TA se zyada tutorial sune hain. || This tree has heard more tutorials than the TA.'],
  });
  // the lower strip beside it
  F.mass(
    [
      [-60.4, 1.05],
      [-45.4, 1.05],
      [-45.4, 25.2],
      [-60.4, 25.2],
    ],
    -1,
    9,
    { style: 'concrete', c: CREAM, fh: 4.2, skip: [0] },
  );
  F.person(-57.5, -4.3, F1, 'N', 'b', {
    say: ['Yahan se dikh jaata hai kaunsi line chhoti hai. || From here you can see which queue is short.'],
  });
};

// ================================================================= LHC 2: foyer three storeys high, blue halls
// ================================================================= the blue halls LH 101 (north) and LH 102 (south): 240 seats each, one type, mirrored about v = -1.1
const lhHall = (m) => (F) => {
  const M = (u, w) => [u, -1.1 + m * w],
    MM = (P) => P.map((p) => M(...p)),
    E = -42.2,
    B = '#1F3F8F',
    yc = F1 + 6.4,
    dn = m < 0 ? 180 : 0,
    fl = '#3f7088',
    wd = '#c39358',
    CR = '#d8cfb8',
    HR = MM([
      [E, 26.6],
      [-31.3, 28.3],
      [-19, 25.5],
      [-14.5, 22.6],
      [-14.5, 10],
      [E, 10],
    ]),
    bt = F1 + 1.8,
    sx = m < 0 ? -1 : 1;
  vol(F, HR, -1, F1 - SL);
  vol(F, HR, yc, RF, { roof: '#b9b3a4', under: '#f3f2ec' });
  F.deck(HR, F1, { c: fl, k: 'mosaic' });
  F.wall(...M(-14.5, 10), ...M(-14.5, 22.7), { y: F1, h: yc - F1, c: B });
  if (m > 0) {
    walls(
      F,
      MM([
        [-14.5, 22.5],
        [-19.4, 25.6],
      ]),
      F1,
      yc - F1,
      B,
      B,
      { t: 0.12 },
    );
    vol(
      F,
      [
        [-14.4, 13.24],
        [-8.9, 13.24],
        [-8.9, 14.1],
        [-11.1, 14.1],
        [-10.9, 20.3],
        [-14.4, 22.3],
      ],
      -1,
      RF,
      { roof: '#b9b3a4' },
    );
    vol(
      F,
      [
        [-14.5, 21.7],
        [-10.9, 20.3],
        [-19.5, 25.1],
        [-19.2, 24.5],
      ],
      -1,
      RF - 0.02,
    );
  }
  // tan front wall with its two corner doors, boards, vents, low dark stage
  F.box(...M(-28.3, 10.14), F1 + 2.35, 27.2, yc - F1 - 2.4, 0.06, wd, { k: 'wood', no: 'ud' });
  for (const [a, b] of [
    [-42, -39.8],
    [-38.2, -21.7],
    [-20.1, -14.7],
  ])
    F.box(...M((a + b) / 2, 10.14), F1, b - a, 2.36, 0.06, wd, { k: 'wood', no: 'ud' });
  F.on(...M(-28.8, 10.18), 0, dn);
  F.deck(
    [
      [-8.9, 0.02],
      [6.3, 0.02],
      [6, 2.4],
      [3.4, 3.4],
      [-5, 3.4],
      [-8.3, 2.4],
    ].map(([a, b]) => [a * sx, b]),
    F1 + 0.35,
    { k: 'wood', c: '#4d3328', edge: '#3a261c', t: 0.36 },
  );
  board(F, 5.6, F1 + 0.35, {
    flip: -1,
    wf: 0.3,
    desk: 3.6,
    dv: 1.6,
    wood: '#c89a60',
    screens: [
      [-5.0, 2.7, 2.7],
      [5.0, 2.7, 2.7],
    ],
  });
  for (const q of [-7.6, 7.2]) if (q * sx < 6) F.box(q, 0.06, F1 + 0.7, 1.5, 1.0, 0.05, '#f0efe9', { k: 'jaali', no: 'd' });
  F.box(-3.5, 0.05, F1 + 3.0, 0.5, 0.18, 0.05, '#0e2a18');
  F.detail(() => F.box(-3.5, 0.08, F1 + 3.03, 0.42, 0.12, 0.03, '#4cff7a', { k: 'lamp' }));
  F.off();
  F.box(...M(-28.3, 12.2), yc - 1.0, 27.3, 0.1, 4.1, '#8a5230', { k: 'wood', kb: 'wood', cb: '#a3683c' });
  F.box(...M(-28.3, 14.22), yc - 1.0, 27.3, 0.5, 0.1, '#f3f1ea');
  const [cu, cv] = M(-28.4, 6.5),
    q = bowl(F, {
      cu,
      cv,
      dir: dn,
      r0: 8.8,
      rise: 0.2,
      rows: 9,
      half: 45,
      y: F1,
      c: fl,
      riser: '#356078',
      edge: '#b9bcb8',
      seat: '#24345f',
      side: CR,
      blocks: [
        [-45, -23],
        [-23, 23],
        [23, 45],
      ],
      pitch: 0.61,
      post: 1,
    });
  const a9 = span(-45, 45, 9).map((t) => [-28.4 + 17.8 * sin((t * PI) / 180), 6.5 + 17.8 * cos((t * PI) / 180)]);
  F.deck(MM([...a9, [-14.6, a9[8][1]], [-14.6, 22.5], [-19.05, 25.4], [-31.3, 28.2], [E + 0.1, 26.5], [E + 0.1, a9[0][1]]]), bt, {
    c: fl,
    k: 'mosaic',
    t: 0.3,
    edge: CR,
    no: 'd',
  });
  for (const [a, b] of [
    [[E, a9[0][1]], a9[0]],
    [a9[8], [-14.5, a9[8][1]]],
  ])
    F.wall(...M(...a), ...M(...b), { y: F1, h: bt - F1 + 1, t: 0.12, c: CR });
  // side walls: grey dado with a wood cap, two panels of ten thin slats, one round column each side
  for (const u of [E + 0.15, -14.63]) {
    F.box(...M(u, 14.6), F1, 0.05, 1, 8.9, '#9a9c98', { no: 'ud' });
    F.box(...M(u, 14.6), F1 + 1, 0.09, 0.07, 8.9, wd, { k: 'wood' });
    F.detail(() => {
      for (const w of [13, 17.4])
        for (let i = 0; i < 10; i++) F.box(...M(u, w), F1 + 2.3 + i * 0.3, 0.05, 0.05, 3.7, wd, { k: 'wood', no: 'd' });
    });
  }
  F.cols(
    MM([
      [-40, 15.4],
      [-16.8, 15.4],
    ]),
    F1,
    yc - F1,
    { w: 0.7, c: '#e9dfc2', round: true },
  );
  // hanging twin tubes and white ceiling panels
  for (const w of [24.9, 20.4, 15.9])
    lights(F, w > 22 ? [-34, -28.3, -22] : [-38, -31.5, -25, -18.5], [M(0, w)[1]], yc - 1.45, 'E', { w: 1.6, r: 7.5, p: 0.9 });
  F.detail(() => {
    for (const w of [24.9, 20.4, 15.9])
      for (const u of w > 22 ? [-34, -28.3, -22] : [-38, -31.5, -25, -18.5])
        for (const e of [-0.6, 0.6]) F.box(...M(u + e, w), yc - 1.45, 0.02, 1, 0.02, '#8f9496', { k: 'metal', no: 'ud' });
  });
  F.detail(() =>
    bands(F, { cu, cv, dir: dn, half: 45, wide: 40 }, [
      [8, 10.6, yc - 0.95],
      [11, 13.8, yc - 0.8],
      [14.2, 17, yc - 0.95],
      [17.4, 20, yc - 0.7],
    ]),
  );
  // back: veneer doors at the heads of the aisles, a window with a beige blind
  for (const [u, w, r] of m < 0
    ? [
        [-36.6, 27.93, -11.4],
        [-25, 27.18, 15.6],
      ]
    : [
        [-34, 28.15, -177],
        [-25.6, 28.3, -180],
      ])
    door(F, ...M(u, w - 0.08), bt, r, '', { c: '#c98f4d', w: 1.2 });
  {
    const [u, w, r] = m < 0 ? [-30.2, 28.4, 15.6] : [-30, 28.24, 180];
    F.box(...M(u, w - 0.12), bt + 1, 1.9, 1.5, 0.06, '#d9cba6', { k: 'sheet', rot: r });
  }
  if (m < 0) {
    F.on(...M(-28.8, 10.18), 0, dn);
    F.person(1.8, 1.25, F1 + 0.35, 0, 'q', {
      say: ['@8-18 Aaj derive karenge. Yaad quiz mein karna. || Today we derive it. You can remember it in the quiz.'],
    });
    F.off();
  }
  q.out.forEach((s, i) => {
    if ((m < 0 ? [14, 52, 101, 150, 188] : [33, 120]).includes(i)) F.person(s.u, s.v, s.y, s.dir, i % 2 ? 'b' : 'g', { seat: 0.45 });
  });
  F.unsure(
    m < 0
      ? 'LH 101, 102, 301, 302 are listed as one type; not every picture has its number'
      : 'LH 102 built as the mirror image of LH 101, by the room list (240 seats each)',
    ...M(-28.4, 24.6),
    bt + 1.4,
  );
};

const lhc2 = (F) => {
  const E = -42.2,
    N = -11.1,
    S = 8.9,
    LAND = [3.5, 7.7, 11.9],
    bowS = (k, n = 8) =>
      Array.from({ length: n + 1 }, (_, i) => {
        const s = -PI / 2 + (i * PI) / n;
        return [-8.9 + cos(s) * (1.42 + k), 11.1 + sin(s) * (1.9 + k)];
      }); // LAND: half landings of the south stair, in the bow beside the front
  // --- ground: lobby towards the corridor, two stairs, green passage west
  F.slab(E - 0.04, -5, -20, 0.94, G2, { c: DARK, t: 2.4 });
  F.slab(-20, N, -8.9, S, G2, { c: DARK, t: 2.4 });
  for (const [a, b, y, h, c] of [
    [1, 0, G2, 1.4, '#3f9a72'],
    [1, 0, G2 + 1.4, 2.6, WHITE],
  ]) {
    F.wall(E, -5, -20, -5, { y, h, c });
    F.wall(E, 0.94, -20, 0.94, { y, h, c });
  }
  F.wall(-20, N, -20, -4.9, { y: G2, h: 4, c: WHITE });
  F.wall(-20, 0.84, -20, S, { y: G2, h: 4, c: WHITE });
  F.wall(-20, N, -8.9, N, { y: G2 - 2.4, h: F1 - G2 + 2.4, c: WHITE });
  F.wall(-20, S, -8.9, S, { y: G2 - 2.4, h: F1 - G2 + 2.4, c: WHITE, holes: [{ at: 8.35, w: 5.1, y0: 2.4, h: 3.6 }] });
  F.box(-31, 0.83, G2 + 2.3, 2.2, 0.5, 0.05, '#b3202a');
  F.sign('22 KV SUB STATION', -31, 0.8, G2 + 2.32, 2.1, 0.42, 'N', { bg: '#b3202a' });
  door(F, -31, 0.84, G2, 180, '', { w: 1.6, c: '#c9c9c4' });
  F.sign('Chiller Room', -34.5, -2, F1 - 0.95, 1.3, 0.32, 'E', { bg: '#3c4246', fg: '#f4f3ee' });
  F.sign('Parking Area', -27.5, -2, F1 - 0.95, 1.3, 0.32, 'E', { bg: '#3c4246', fg: '#f4f3ee' });
  F.detail(() => {
    for (const [v, r, c] of [
      [-4.4, 0.22, '#8f9496'],
      [-4.0, 0.14, '#8f9496'],
      [0.3, 0.18, '#a33b30'],
    ])
      F.box(-31, v, F1 - 0.62, 22, r, r, c, { k: 'metal' });
  });
  lights(F, [-39.5, -34.5, -29.5, -24.5], [-2], F1 - SL, 'E');
  lights(F, [-16, -11.5], [-5, -1, 3], F1 - SL, 'S');
  {
    const v = -9.84,
      w = v + 1.27;
    F.stair(-12, v, 'W', 2.36, 7.4, G2, F1, { k: 'mosaic', c: '#b9bab2' });
    F.wall(-19.4, w, -12, w, { y: G2, h: F1 - G2, t: 0.2, c: WHITE });
    F.rail(
      [
        [-19.3, w],
        [-11.85, w],
        [-11.85, N + 0.1],
      ],
      F1,
      { style: 'pipe', c: '#1f2c48', pipes: [0.2, 0.4, 0.6, 0.8] },
    );
  }
  // --- first floor: foyer
  F.deck(
    [
      [E - 0.04, N],
      [-8.9, N],
      [-8.9, S],
      [E - 0.04, S],
    ],
    F1,
    {
      c: '#767a69',
      holes: [
        [
          [-19.4, -11],
          [-11.9, -11],
          [-11.9, -8.6],
          [-19.4, -8.6],
        ],
      ],
    },
  );
  // two rows of round columns, wood below and white above, up to the ring of the third floor
  const cu = [-38, -31, -24, -17.2],
    ring3 = [
      [-38, -5.2],
      [-17.2, -5.2],
      [-17.2, 2.9],
      [-38, 2.9],
    ];
  for (const u of cu)
    for (const v of [-5.2, 2.9]) {
      F.col(u, v, F1, F3 - SL - F1, { w: 0.8, c: WHITE, round: true });
      F.col(u, v, F1, 3, { w: 0.88, c: WOOD, k: 'wood', round: true });
    }
  // dark green marble between the columns with cream lines, slate chequers around
  F.box(-27.6, -1.15, F1 - 0.05, 22, 0.062, 9.3, '#33483f', { k: 'mosaic', no: 'd' });
  F.detail(() => {
    for (const u of cu) F.box(u, -1.15, F1 - 0.05, 0.14, 0.074, 9.3, '#d8cfb4', { no: 'd' });
    for (const v of [-5.2, 2.9, -1.15]) F.box(-27.6, v, F1 - 0.05, 22, 0.078, 0.14, '#d8cfb4', { no: 'd' });
    for (let i = 0; i < 20; i++)
      for (const v of [-10.4, -8.6, -7.1, 4.9, 6.4, 8.2]) {
        const u = -41 + i * 1.2 + (v < -9 || v === 6.4 || v === -7.1 ? 0.6 : 0);
        if (u > -19.8) continue;
        F.box(u, v, F1 - 0.05, 0.6, 0.06, 0.6, '#c4c0ae', { no: 'dnsew', kt: 'tile' });
      }
  });
  const two = [
    { at: 3.2, w: 1.5, h: 2.45 },
    { at: 21.3, w: 1.5, h: 2.45 },
  ];
  F.wall(E, N, -8.9, N, { y: F1, h: RF - F1 + 0.6, c: WHITE, holes: two });
  F.wall(E, S, -8.9, S, {
    y: F1,
    h: RF - F1 + 0.6,
    c: WHITE,
    holes: [...two, { at: 30.55, w: 5.1, h: 3.9 }, { at: 28.62, w: 1.1, y0: F3 - F1, h: 2.45 }],
  });
  gate(F, -39, N, F1, 0, 1.5, 'LH 101');
  gate(F, -39, S, F1, 180, 1.5, 'LH 102');
  F.sign('Class of 93 Lecture Hall', -36.7, S - 0.12, F1 + 1.7, 1.5, 0.3, 180, { bg: '#b08a3c', fg: '#1e1a12' });
  F.box(-35.6, S - 0.13, F1 + 1.5, 0.9, 0.62, 0.04, '#c9b48a', { no: 'd' });
  for (const s of [0, 1]) {
    const v = s ? S - 0.16 : N + 0.16,
      r = s ? 180 : 0;
    F.box(-40.7, v, F1, 0.8, 2.3, 0.06, '#6b4028', { k: 'sheet', no: 'd' });
    F.box(-30.95, v, F1, 0.6, 3.0, 0.12, WHITE, { no: 'd' });
    for (const u of [-33, -28.9]) {
      niche(F, u, v, F1, r, 3.4, s ? LEMON : RED);
      F.box(u, v + (s ? -0.45 : 0.45), F1, 3.6, 0.12, 0.7, '#e4e1d8', { no: 'd' });
    }
    for (const u of [-37.7, -30.95, -26.6])
      F.detail(() => F.box(u, v + (s ? -0.06 : 0.06), F1 + 2.2, 0.16, 0.34, 0.12, '#fff3d8', { k: 'lamp' }));
    door(F, -38.8, v, F3, r, s ? 'LH 302' : 'LH 301', { w: 1.5 });
  }
  F.unsure('LH 301 and LH 302: same type as LH 101 on the room list, insides not found, not built', -38.8, -9.5, F3 + 1.4);
  F.unsure('Red plate reads SCHOOL, 22 KV SUB STATION; its first word is not clear', -31, 0.6, G2 + 1.5);
  F.unsure('Toilets of LHC 2: a plate Gents Toilet is seen by the stairs, the inside is not', -12.5, -10.6, F1 + 1.5);
  // third floor as filmed: green panels in the long walls, a strip of small windows under the vault
  for (const v of [N + 0.13, S - 0.13]) {
    for (const u of [-33, -29]) F.box(u, v, F3 + 0.6, 3.1, 1.9, 0.05, '#2f9c7c', { no: 'd' });
    for (let i = 0; i < 8; i++) F.box(-40 + i * 3.2, v, RF - 0.75, 1.5, 0.45, 0.04, '#dbe7ea', { no: 'd' });
  }
  // just inside the café doors: a low curved seat wall, two white columns rise from it on green plinths
  {
    const q = (t) => 0.065 * t * t,
      A = span(-2.45, 2.45, 9);
    F.deck(
      [...A.map((t) => [-12.55 - q(t), -0.5 + t]), [-13.5, 2.3], ...A.map((t) => [-13.65 - q(t), -0.5 - t]), [-13.5, -3.3]],
      F1 + 0.45,
      { t: 0.45, k: 'mosaic', c: '#27352f', edge: '#f1eee6', walk: false },
    );
    F.box(-13.25, -0.5, F1, 1.5, 0.6, 5.5, WHITE, { solid: true, no: 'udnsew' });
    for (const v of [-1.95, 0.95]) {
      F.col(-13.2, v, F1 + 0.45, 0.5, { w: 0.98, c: '#24463a', k: 'mosaic', round: true });
      F.col(-13.2, v, F1 + 0.95, F2 - SL - F1 - 0.95, { w: 0.8, c: WHITE, round: true });
    }
  }
  // the south stair: two flights round a landing that lies in the bow of glass blocks, open to the foyer, up to the third floor
  {
    const c = '#b9bab2',
      P = '#1f2c48',
      W0 = -14.3,
      E0 = -13,
      E1 = -9.6,
      V = 13.12,
      X = { k: 'mosaic', c, rise: 0.175, rail: 'L', rc: P },
      pr = { style: 'pipe', c: P, pipes: [0.2, 0.4, 0.6, 0.8] };
    F.slab(W0, S - 0.12, -8.9, V, G2, { c: DARK, t: 2.4 });
    F.wall(W0, S, W0, V, { y: -1, h: RF + 1, t: 0.16, c: WHITE });
    F.wall(W0, V, -8.9, V, { y: -1, h: RF + 1, t: 0.16, c: WHITE });
    F.slab(W0 - 0.2, S, -8.9, V + 0.1, RF, { walk: false, k: 'concrete', c: '#b9b3a4' });
    F.deck(bowS(0), RF, { walk: false, k: 'concrete', c: '#b9b3a4' });
    F.detail(() => {
      for (const y of [F1, F2, F3]) F.slab(W0, S - 0.12, E0 + 0.01, V, y, { c: '#767a69', edge: WHITE });
      for (const y of LAND) {
        F.deck([[E1 - 0.01, S + 0.1], [-8.9, S + 0.1], ...bowS(0), [-8.9, V - 0.05], [E1 - 0.01, V - 0.05]], y, {
          k: 'stone',
          c: GREEN,
          edge: WHITE,
        });
        F.stair(E0, 12.08, 'E', 1.9, 3.41, y - 2.1, y, { ...X, solid: y < 4 });
        F.stair(E1, 10.02, 'W', 1.9, 3.41, y, y + 2.1, { ...X, solid: false });
        F.glow(-9.2, 11.1, y + 2.6, 6, 0.8);
      }
    });
    F.rail(
      [
        [E0, S + 0.06],
        [-9.1, S + 0.06],
      ],
      F1,
      pr,
    );
    F.rail(
      [
        [E0, 11.12],
        [E0, V - 0.1],
      ],
      F3,
      pr,
    );
    F.rail(
      [
        [E0, S + 0.06],
        [E0, S + 0.07],
      ],
      F3,
      pr,
    );
    // a small room beside the terrace joins it to the third floor
    F.wall(-15.4, 6.7, -12.4, 6.7, { y: F2, h: RF + 0.9 - F2, t: 0.2, c1: WHITE, c2: PINK, c: PINK });
    F.wall(-12.4, 6.6, -12.4, S, { y: F2, h: RF + 0.9 - F2, t: 0.2, c1: WHITE, c2: PINK, c: PINK });
    vol(
      F,
      [
        [-15.3, 6.7],
        [-12.4, 6.7],
        [-12.4, S],
        [-15.3, S],
      ],
      F2 + 0.01,
      F3 - SL,
    );
    F.slab(-15.5, 6.7, -12.4, S + 0.12, F3, { c: '#93917f' });
    F.slab(-15.4, 6.7, -12.4, S, RF, { walk: false, k: 'concrete', c: '#b9b3a4' });
    F.glow(-13.9, 7.8, RF - 0.6, 4, 0.7);
    F.unsure('South stair is filmed above the first floor; its ends on ground and third are guesses', -13.7, 10.6, F3 + 1.5);
    F.unsure('Gallery on the second floor is filmed; the way to it from the stair is not known', -13.7, 9.2, F2 + 1.5);
    F.unsure('North stair and its round tower: not filmed, one straight flight assumed', -11.7, -9.8, G2 + 1.5);
  }

  // mint panels that frame the way to the café, balcony over the west end, high windows, vault
  for (const [a, b] of [
    [-8.6, -5.1],
    [2.9, 6.4],
  ])
    F.wall(-15.4, a, -15.4, b, { y: F1, h: F2 - F1 - SL, c: MINT, t: 0.3 });
  F.slab(E, N, -37.6, S, F2, { c: '#93917f', edge: WHITE });
  F.rail(
    [
      [-37.68, N + 0.1],
      [-37.68, S - 0.1],
    ],
    F2,
    { style: 'pipe', c: BLACK, pipes: [0.2, 0.4, 0.6, 0.8] },
  );
  F.slab(-15.4, N, -8.9, S, F2, { walk: false, k: 'concrete', c: '#b9b3a4', edge: CREAM });
  F.windows(-15.4, N, -15.4, S, { y: F2, h: 4.2, bay: 3.3, gap: 1, sill: 1.4, head: 3.6, c: WHITE, c2: PINK, frame: BLACK });
  F.windows(-15.4, N, -15.4, S, {
    y: F3,
    h: RF - F3,
    bay: 3.3,
    gap: 1,
    sill: 0.8,
    head: 3.4,
    c: WHITE,
    c2: PINK,
    frame: BLACK,
    doors: [{ at: 18.9, w: 1.6, y0: 0, h: 2.45 }],
  });
  const K = 10,
    arc = (i) => {
      const t = (i / K) * 2 - 1;
      return [RF + 1.6 * (1 - t * t), N + ((S - N) * i) / K];
    };
  for (let i = 0; i < K; i++) {
    const [a, p] = arc(i),
      [b, q] = arc(i + 1),
      s = (a - b) / (q - p);
    F.quad(
      [
        [E - 0.3, a + 0.2, p],
        [-15.1, a + 0.2, p],
        [-15.1, b + 0.2, q],
        [E - 0.3, b + 0.2, q],
      ],
      [0, 1, s],
      '#ddd0ae',
      3,
      [
        [0, p],
        [27, p],
        [27, q],
        [0, q],
      ],
    );
    F.quad(
      [
        [E, a, p],
        [-15.4, a, p],
        [-15.4, b, q],
        [E, b, q],
      ],
      [0, -1, -s],
      '#f2f0e9',
      0,
      [
        [0, p],
        [27, p],
        [27, q],
        [0, q],
      ],
    );
    for (const u of [E, -15.4]) F.box(u, (p + q) / 2, RF, 0.2, max(a, b) - RF + 0.18, q - p, PINK);
    for (let k = 0; k < 7; k++)
      F.quad(
        [
          [-41 + k * 4, a + 0.42, p],
          [-40.7 + k * 4, a + 0.42, p],
          [-40.7 + k * 4, b + 0.42, q],
          [-41 + k * 4, b + 0.42, q],
        ],
        [0, 1, s],
        '#c9b98f',
        3,
        [
          [0, p],
          [0.3, p],
          [0.3, q],
          [0, q],
        ],
      );
  }
  F.deck(
    [
      [E, N],
      [-15.4, N],
      [-15.4, S],
      [E, S],
    ],
    F3,
    { c: '#93917f', edge: WHITE, holes: [ring3] },
  );
  F.rail([...ring3, ring3[0]], F3, { style: 'wall', c: WHITE, h: 0.8 });
  F.detail(() => F.rail([...ring3, ring3[0]], F3 + 0.8, { style: 'pipe', pipes: [], h: 0.28, c: BLACK }));
  lights(F, [-40], [-8, -1, 6], F2 - SL, 'S');
  lights(F, [-12.2], [-3.5, 2], F2 - SL, 'S');
  for (const u of cu) for (const v of [-1]) F.glow(u, v, F1 + 4.5, 9, 0.5);
  F.glow(-13, -9.8, F2 - 0.5, 6, 0.8);
  F.glow(-13, 7.6, F2 - 0.5, 6, 0.8);
  // towards the atrium and the bridge
  F.wall(E, -28, E, N, { y: -1, h: TOP + 1, c1: WHITE, c2: '#1F3F8F', t: 0.24 });
  F.wall(E, N, E, S, {
    y: -1,
    h: RF + 1,
    c: WHITE,
    t: 0.24,
    holes: [
      { at: 9.07, w: 5.7, y0: G2 + 0.9, h: 4.0 },
      { at: 7.95, w: 3.5, y0: F1 + 0.9, h: 3.3 },
    ],
  });
  F.wall(E, S, E, 25.6, { y: -1, h: TOP + 1, c1: CREAM, c2: '#1F3F8F', t: 0.24 });
  F.sign('LHC 3   >', E + 0.14, -0.2, F1 + 2.2, 1.5, 0.34, 'E', { bg: '#3c4246', fg: '#f4f3ee' });
  // the towers and rooms towards the corridor
  vol(
    F,
    [
      [-14.5, -23.9],
      [-11.1, -21.4],
      [-11, -14.9],
      [-8.9, -14.8],
      [-8.9, N],
      [-14.5, N],
    ],
    -1,
    RF,
    { roof: '#b9b3a4' },
  );
  // --- outside: pink towers with small square windows, maroon and blue strips, round stairs with glass blocks
  const B = '#1F3F8F',
    T = TOP + 1,
    w6 = [1.6, 4.4, 7.2, 10, 12.8, 15.6];
  walls(
    F,
    [
      [E, -28],
      [-31.3, -30.2],
      [-18.4, -26.6],
    ],
    -1,
    T,
    CREAM,
    B,
  );
  walls(
    F,
    [
      [-18.4, -26.6],
      [-14.5, -23.9],
    ],
    -1,
    T,
    TEAL,
    B,
  );
  walls(
    F,
    [
      [-14.5, -23.9],
      [-11.1, -21.4],
      [-11, -14.9],
    ],
    -1,
    T,
    PINK,
  );
  walls(
    F,
    [
      [-11, -14.9],
      [-8.9, -14.8],
    ],
    -1,
    T,
    MAROON,
  );
  punch(F, [E, -28], [-31.3, -30.2], [2, 4.3, 6.6, 8.9], [2, F1 + 1.4, F3 + 1], 0, { w: 1.3, h: 1.1, off: 0.17 });
  punch(F, [-31.3, -30.2], [-18.4, -26.6], [1.8, 4.2, 6.6, 9, 11.4], [2, F1 + 1.4, F3 + 1], 0, { w: 1.3, h: 1.1, off: 0.17 });
  punch(F, [-14.5, -23.9], [-11.1, -21.4], [2.1], [1.6, 4, 6.4, 8.8, 11.2, 13.6, 16]);
  punch(F, [-11.1, -21.4], [-11, -14.9], [1.3, 3.2, 5.1], w6);
  walls(
    F,
    [
      [-8.6, 14.1],
      [-11.1, 14.1],
    ],
    -1,
    T,
    MAROON,
  );
  walls(
    F,
    [
      [-11.1, 14.1],
      [-10.9, 20.3],
      [-19.5, 25.2],
    ],
    -1,
    T,
    PINK,
  );
  walls(
    F,
    [
      [-19.5, 25.2],
      [-24.6, 27.4],
      [-36.6, 27.3],
      [E, 25.7],
    ],
    -1,
    T,
    CREAM,
    B,
  );
  punch(F, [-11.1, 14.1], [-10.9, 20.3], [1.1, 3.1, 5.1], w6);
  punch(F, [-10.9, 20.3], [-19.5, 25.2], [1.2, 4.4, 6.4, 8.4], w6);
  punch(F, [-24.6, 27.4], [-36.6, 27.3], [2, 4.7, 7.4, 10], [2, F1 + 1.4, F3 + 1], 0, { w: 1.3, h: 1.1, off: 0.17 });
  for (const q of [0, 1]) {
    const a = q ? S : -14.8,
      b = q ? 14.1 : N,
      m = -13.35,
      D = (i, k) =>
        q ? bowS(k)[i] : [-8.9 + cos(-PI / 2 + (i * PI) / 8) * (1.35 + k), m + sin(-PI / 2 + (i * PI) / 8) * (1.35 + k) * 1.15];
    F.wall(-8.9, a, -8.9, b, {
      y: -1,
      h: T,
      t: 0.3,
      c: TEAL,
      c1: WHITE,
      c2: TEAL,
      holes: q ? LAND.map((y) => ({ at: 11.1 - a, w: 3.3, y0: y + 1, h: 3.2 })) : [],
    });
    for (let i = 0; i < 8; i++) {
      F.wall(...D(i, 0), ...D(i + 1, 0), { y: -1, h: T + 0.4, c: CREAM, c1: WHITE, c2: CREAM, t: 0.14 });
      if (i > 1 - q && i < 6 + q)
        for (const y of q ? LAND.map((y) => y + 0.95) : [1.8, 6, 10.2, 14.4])
          for (const k of q ? [0.08, -0.08] : [0.08]) {
            const [p, r] = [D(i, k), D(i + 1, k)];
            F.box((p[0] + r[0]) / 2, (p[1] + r[1]) / 2, y, q ? 0.7 : 0.62, q ? 2.2 : 2.5, 0.05, k < 0 ? '#cfdedd' : '#7f97a0', {
              k: 'jaali',
              rot: (atan2(-(r[1] - p[1]), r[0] - p[0]) * 180) / PI + (k < 0 ? 180 : 0),
              no: 'ud',
            });
          }
    }
  }
  const nC = [
      [E, -28],
      [-31.3, -30.2],
      [-18.4, -26.6],
    ],
    sC = [
      [-19.5, 25.2],
      [-24.6, 27.4],
      [-36.6, 27.3],
      [E, 25.7],
    ];
  for (const P of [nC, sC]) {
    for (const y of [F1 - 0.5, F2 + 1.6, F3 + 2.6]) eave(F, P, '#d3bd8c', y, 0.75);
    eave(F, P, '#d9a733');
  }
  eave(
    F,
    [
      [-14.5, -23.9],
      [-11.1, -21.4],
      [-11, -14.9],
    ],
    '#d9a733',
  );
  eave(
    F,
    [
      [-11.1, 14.1],
      [-10.9, 20.3],
      [-19.5, 25.2],
    ],
    '#d9a733',
  );
  // front over the door: low storey under a terrace
  F.wall(-8.9, N, -8.9, -5.6, { y: -1, h: F2 + 2, c1: WHITE, c: CREAM, c2: SALMON });
  F.wall(-8.9, 4.6, -8.9, S, { y: -1, h: F2 + 2, c1: WHITE, c: CREAM, c2: SALMON });
  F.wall(-8.9, -5.6, -8.9, 4.6, { y: F1 + 3.1, h: F2 + 1 - F1 - 3.1, c1: WHITE, c: WHITE, c2: TEAL });
  F.wall(-8.9, -5.6, -8.9, 4.6, { y: G2 + 3, h: F1 - G2 - 3, c: WHITE, c2: '#b5492f' });
  F.sign('Lecture Hall Complex - L 2', -8.78, -0.5, G2 + 3.08, 4.6, 0.62, 'E', { bg: '#5c6468', fg: '#ffffff' });
  F.wall(-8.9, -5.6, -8.9, -3.6, { y: F1, h: 3.1, t: 0.26, c: WHITE, c2: '#C4502E' });
  F.wall(-8.9, 2.6, -8.9, 4.6, { y: F1, h: 3.1, t: 0.26, c: WHITE, c2: '#3E7F92' }); // beside the café doors: orange-red north, blue south
  for (const [y, h, p, q] of [
    [G2, 3, -5.6, 4.6],
    [F1, 3.1, -3.6, 2.6],
  ]) {
    glassWall(
      F,
      [
        [-8.9, p],
        [-8.9, -2.7],
      ],
      y,
      y + h,
      { bay: 1.45, lift: h / 2 },
    );
    glassWall(
      F,
      [
        [-8.9, 1.7],
        [-8.9, q],
      ],
      y,
      y + h,
      { bay: 1.45, lift: h / 2 },
    );
    F.pane(-8.9, -2.7, -8.9, 1.7, y + 2.45, h - 2.45, { thru: true });
    F.box(-8.9, -0.5, y + 2.4, 0.1, 0.1, 4.4, BRONZE, { k: 'metal' });
    F.pane(-8.9, -2.7, -10.2, -3, y, 2.35, { thru: true });
    F.pane(-8.9, 1.7, -10.2, 2, y, 2.35, { thru: true });
  }
  // --- people
  F.person(-34.9, -3.4, F1, 300, 'g', {
    hub: [-35.5, -3.0],
    say: ['LH 101 yeh raha. Saamne se ghusoge toh sab dekhenge. || Here is LH 101. If you go in at the front, everybody will look.'],
  });
  F.person(-36.2, -2.7, F1, 120, 'b', {
    hub: [-35.5, -3.0],
    say: ['Seedha jao toh Shiru, uske aage LHC 3. || Straight on is Shiru, and after that LHC 3.'],
  });
  F.person(-13.5, -2.6, G2, 120, 'guard', { say: ['Namaskar. ID card dikhaiye. || Hello. Your ID card, please.'] });
};

// ================================================================= the deck over the corridor: Shiru Café
const shiru = (F) => {
  const W = -8.88,
    E = 8.68,
    N = -5.6,
    S = 4.6,
    ty = F1 - SL;
  // pale stone on both sides of the corridor, level with it (56.7 above the sea), and planters
  for (const [a, b] of [
    [W, -4],
    [4, E],
  ]) {
    F.slab(a, -8, b, 7, G2, { k: 'stone', c: '#b5b1a4', t: 2.2, edge: '#8c877a' });
    F.detail(() => {
      for (const v of [-5.4, 4.4]) F.box((a + b) / 2, v, G2 - 0.05, b - a - 0.1, 0.062, 0.3, '#6f6c64', { no: 'd', k: 'stone' });
      F.box((a + b) / 2, -0.5, G2 - 0.05, b - a - 0.1, 0.066, 0.32, '#D9A733', { no: 'd' });
    });
  }
  F.stair(-6.5, -8.72, 'S', 3.6, 0.72, G2 - 0.75, G2, { k: 'stone', c: '#a5a196', foot: 0.8, rise: 0.19 });
  F.stair(-6.5, 7.72, 'N', 3.6, 0.72, G2 - 0.75, G2, { k: 'stone', c: '#a5a196', foot: 0.8, rise: 0.19 });
  F.stair(6.4, -8.72, 'S', 3.6, 0.72, G2 - 0.75, G2, { k: 'stone', c: '#a5a196', foot: 0.8, rise: 0.19 });
  F.stair(6.4, 7.72, 'N', 3.6, 0.72, G2 - 0.75, G2, { k: 'stone', c: '#a5a196', foot: 0.8, rise: 0.19 });
  // deck, ribs, columns
  F.slab(W, N, E, S, F1, { c: '#8E8F80', edge: '#e6dfcd', under: '#e9e6dc' });
  for (let i = 0; i < 10; i++) F.box(-7.3 + i * 1.62, (N + S) / 2, ty - 0.4, 0.25, 0.4, S - N - 0.1, '#e4e0d4', { no: 'u' });
  for (const v of [N + 0.12, S - 0.12]) F.box((W + E) / 2, v, ty - 0.42, E - W - 0.1, 0.44, 0.26, '#e9e6dc');
  for (const u of [-7.2, 6.9])
    for (const v of [-4.9, 3.9]) {
      F.col(u, v, G2, ty - G2, { w: 0.9, c: '#7A4A44', k: 'mosaic', round: true });
    }
  lights(F, [-6.4, -1.6, 1.6, 6.4], [-3.2, 2.2], ty - 0.02, 'S', { r: 7.5 });
  F.detail(() => F.box(0, -2.2, ty - 0.3, 15, 0.09, 0.09, '#8f9496', { k: 'metal' }));
  // low red walls with a stone top, leaning posts, cloth roof on arched trusses
  for (const v of [N + 0.1, S - 0.1]) {
    F.wall(W + 0.1, v, E - 0.1, v, { y: F1, h: 0.78, t: 0.2, c: SALMON });
    F.box((W + E) / 2, v, F1 + 0.78, E - W - 0.2, 0.06, 0.34, '#cfcabd', { k: 'stone' });
    F.rail(
      [
        [W + 0.1, v],
        [E - 0.1, v],
      ],
      F1 + 0.8,
      { h: 0.3, style: 'pipe', pipes: [], c: '#3f3a36' },
    );
  }
  const top = (v) => F1 + 2.95 + 1.25 * (1 - Math.pow((v - (N + S) / 2) / ((S - N) / 2 + 0.5), 2)),
    V = span(N - 0.4, S + 0.4, 9);
  for (let i = 0; i < 8; i++)
    for (const s of [1, -1]) {
      const a = V[i],
        b = V[i + 1],
        g = (top(a) - top(b)) / (b - a);
      F.quad(
        [
          [W + 0.05, top(a) + s * 0.015, a],
          [E - 0.05, top(a) + s * 0.015, a],
          [E - 0.05, top(b) + s * 0.015, b],
          [W + 0.05, top(b) + s * 0.015, b],
        ],
        [0, s, g * s],
        '#eadfc4',
        10,
        [
          [0, a],
          [17, a],
          [17, b],
          [0, b],
        ],
      );
    }
  for (let k = 0; k < 6; k++) {
    const u = -7.9 + k * 3.15;
    F.detail(() => {
      for (let i = 0; i < 8; i++) {
        const a = V[i],
          b = V[i + 1],
          l = hypot(b - a, top(b) - top(a));
        F.quad(
          [
            [u, top(a) - 0.05, a],
            [u, top(b) - 0.05, b],
            [u, top(b) - 0.2, b],
            [u, top(a) - 0.2, a],
          ],
          [1, 0, 0],
          '#5b4a3c',
          5,
          [
            [0, 0],
            [l, 0],
            [l, 0.1],
            [0, 0.1],
          ],
        );
        F.quad(
          [
            [u, top(a) - 0.05, a],
            [u, top(b) - 0.05, b],
            [u, top(b) - 0.2, b],
            [u, top(a) - 0.2, a],
          ],
          [-1, 0, 0],
          '#5b4a3c',
          5,
          [
            [0, 0],
            [l, 0],
            [l, 0.1],
            [0, 0.1],
          ],
        );
      }
      F.box(u, (N + S) / 2, F1 + 2.9, 0.06, 0.08, S - N, '#5b4a3c', { k: 'metal' });
    });
    for (const v of [N + 0.1, S - 0.1]) F.box(u, v, F1 + 0.8, 0.09, 2.15, 0.09, '#d9cfb6', { k: 'metal', no: 'ud' });
  }
  // the café: a curved timber drum on the south side, shutters and counter along its west half
  const c = '#B9783F',
    D = [
      [-5.2, 4.35],
      [-5.2, 3.3],
      [-4.9, 2.45],
      [-4.1, 1.6],
      [-2.9, 1.0],
      [-1.5, 0.68],
      [0, 0.6],
      [1.6, 0.72],
      [3.2, 1.2],
      [4.3, 2.15],
      [4.7, 3.2],
      [4.7, 4.35],
    ],
    br = '#5b3a26';
  for (let i = 0; i < D.length - 1; i++) {
    const [a, b] = [D[i], D[i + 1]],
      l = hypot(b[0] - a[0], b[1] - a[1]),
      r = (atan2(-(b[1] - a[1]), b[0] - a[0]) * 180) / PI,
      n = [(b[1] - a[1]) / l, -(b[0] - a[0]) / l],
      at = (k, e) => [
        (a[0] + b[0]) / 2 + n[0] * k + ((b[0] - a[0]) / l) * (e || 0),
        (a[1] + b[1]) / 2 + n[1] * k + ((b[1] - a[1]) / l) * (e || 0),
      ],
      box = (k, y, w, h, d, c, o) => F.box(...at(k), F1 + y, w, h, d, c, { rot: r, ...o });
    if (i && i < 5) {
      F.wall(...a, ...b, { y: F1, h: 1.02, t: 0.3, c: '#5f5046' });
      box(0.17, 0.7, l + 0.05, 0.34, 0.05, '#f2f0ea');
      F.detail(() => {
        for (let j = 0; j < 5; j++) box(0.16, 0.08 + j * 0.125, l + 0.03, 0.06, 0.03, '#e6e3da', { no: 'ud' });
      });
      box(0, 1.02, l + 0.08, 0.05, 0.5, '#f2f0ea');
      box(0, 1.8, l, 0.6, 0.08, '#e3dfd2', { k: 'sheet' });
      F.wall(...a, ...b, { y: F1 + 2.25, h: 0.7, t: 0.12, c: COFFEE });
      F.box(...b, F1 + 1.02, 0.16, 1.4, 0.16, br, { k: 'wood', rot: r, no: 'ud', solid: true });
      if (i === 1) F.box(...a, F1 + 1.02, 0.16, 1.4, 0.16, br, { k: 'wood', rot: r, no: 'ud', solid: true });
    } else {
      F.wall(...a, ...b, {
        y: F1,
        h: 2.95,
        t: 0.12,
        c,
        k: 'wood',
        holes: i === 5 || i === 6 ? [{ at: 0.8, w: 1.1, y0: 1.1, h: 0.95 }] : [],
      });
      if (i === 5 || i === 6) F.pane(...a, ...b, F1 + 1.1, 0.95, { thru: true });
    }
    if (i) box(0.1, 2.36, l + 0.06, 0.6, 0.1, COFFEE);
    if (i && i < 10) box(0.32, 0, l + 0.24, 0.13, 0.4, '#9a6a44', { k: 'wood', no: 'd' });
  } // timber kerb round the foot
  door(F, -5.27, 3.83, F1, 270, '', { w: 0.85, c: br, f: '#3a2a20' });
  F.deck(D, F1 + 2.97, { t: 0.05, walk: false, c: '#6d4a2c', k: 'wood' });
  F.sign('SHIRU STARTUP CAFE', 0.3, 0.42, F1 + 2.44, 3.6, 0.42, 'N', { bg: COFFEE, fg: '#fbf6ea' });
  F.sign('SHIRU STARTUP CAFE', -3.68, 1.08, F1 + 2.42, 2.3, 0.4, 206.6, { bg: COFFEE, fg: '#fbf6ea' });
  F.detail(() => {
    F.box(-2.2, 3.9, F1, 4, 2.1, 0.5, br, { k: 'wood', no: 'd' });
    for (let k = 0; k < 10; k++)
      F.box(-3.8 + k * 0.27, 3.62, F1 + 1.2 + (k % 2) * 0.42, 0.1, 0.2, 0.1, ['#c0392b', '#f0ead8', '#3f7e92'][k % 3]);
    F.box(-3.4, 1.6, F1 + 1.07, 0.5, 0.36, 0.32, '#c9c9c4', { k: 'metal', rot: 26 });
  });
  F.glow(-2.6, 2.6, F1 + 2.7, 5, 1.2);
  F.box(-2.4, 2.9, F1 + 2.85, 1.2, 0.05, 0.1, '#fff3d8', { k: 'lamp' });
  F.person(-3.3, 2.3, F1, 207, 'cook', { say: ['Bolo, chai ya coffee? || Tell me, tea or coffee?'] });
  // tables on the north side
  for (let k = 0; k < 5; k++) {
    const u = -6.6 + k * 3.1;
    F.table(u, -4.2, F1, 0.9, 0.9, { c: '#2a2c2e', k: 'metal' });
    for (const [a, b, r] of k % 2
      ? [
          [-0.8, 0, 90],
          [0.8, 0, 270],
        ]
      : [
          [-0.8, 0, 90],
          [0.8, 0, 270],
          [0, 0.8, 180],
        ])
      F.chair(u + a, -4.2 + b, F1, r, { c: '#1f2123', cl: '#1f2123' });
  }
  F.detail(() => {
    for (let i = 0; i < 8; i++) F.box(W + 0.25, -1.6 + (i > 3 ? 2.4 : 0), F1, 0.01, 0.01, 0.01, SALMON);
  });
  for (const u of [-5, 0, 5]) F.glow(u, -2.5, F1 + 2.8, 7, 0.6);
  F.person(-4.3, -4.2, F1, 270, 'g', {
    seat: 0.45,
    hub: [-3.5, -4.2],
    say: ['Start-up hai apna. Abhi tak naam hai aur yeh table hai. || We have a start-up. So far there is a name and this table.'],
  });
  F.person(-0.4 - 2.3, -4.2, F1, 270, 'b', {
    seat: 0.45,
    hub: [-3.5, -4.2],
    say: ['Paanch minute baitho, aadha batch neeche se nikal jaata hai. || Sit here for five minutes and half the batch goes past below.'],
  });
  F.arrive(CAFE, -7.3, -1.4, F1, 'E');
};

// ================================================================= LHC 3
// Two mirrored halves about the line v = -.5: a place is written (u, w), w metres from that line; m = 1 south, -1 north.
// The big halls LA x01 (north) and LA x02 (south) are fans: their stages sit in the two cut corners at the east, their curved back walls make the foyer a wedge.
const G3_ = G2,
  MX = (m) => (u, w) => [u, -0.5 + m * w],
  TA = (m) => (a) => (m > 0 ? a : 180 - a),
  AX = 52,
  AW = 31,
  AD = 221,
  RB = 27.3,
  RG = 22.6,
  yC = F2 - 0.4;
const AP = (r, t) => [AX + r * sin(((AD + t) * PI) / 180), AW + r * cos(((AD + t) * PI) / 180)],
  fan = (r, a = 31, b = -31, n = 10) => span(a, b, n + 1).map((t) => AP(r, t));
const halfR = (r) => [
  [20, 16.2],
  [20, 30.5],
  [24.3, 30.5],
  ...(r === RB ? fan(RB) : [AP(RB, 31), ...fan(RG)]),
  ...(r === RB ? [] : [[51.8, AP(RG, -31)[1]]]),
];
const WM = AP(RB, -31)[1],
  U0 = 24.6; // half width of the middle strip to the east window, and where it starts
const plan3 = (r, west) => {
  const h = [...halfR(r), ...(r === RB ? [] : [[51.8, WM]]), [U0, WM]];
  return [...h.map((p) => MX(1)(...p)), ...h.map((p) => MX(-1)(...p)).reverse(), ...west];
}; // west: the ends that close the ring, north to south
const floor3 = (F, r, west, y, o) => {
  F.deck(plan3(r, west), y, o);
  F.slab(U0, -0.5 - WM, 51.8, -0.5 + WM, y, { ...o, no: 'nsew' + (o.no || '') });
};
// a wall between two such places. r, l: colours on the right and left hand in the southern half
const WW = (F, m, a, b, y, h, r, l, o = {}) =>
  F.wall(...MX(m)(...a), ...MX(m)(...b), { y, h, t: 0.3, c: l, c1: m > 0 ? r : l, c2: m > 0 ? l : r, ...o });
const ov = (a, b) => {
  const l = hypot(b[0] - a[0], b[1] - a[1]);
  return [b[0] + ((b[0] - a[0]) / l) * 0.012, b[1] + ((b[1] - a[1]) / l) * 0.012];
}; // walls of a curve overlap a little at their joints
const soff = (r) => 2.8 + (r - RG) * 0.2255; // underside of a stand above its floor
const lhc3 = (F) => {
  const W = 8.7,
    E = 51.8,
    cy = -0.6,
    cx = 19,
    slate = '#a4a89c',
    WG = '#f0ede4',
    H = [1, -1];
  const front3 = [
      [9.4, -16.7],
      [8.7, -5.6],
      [8.7, 4.6],
      [9.4, 15.7],
    ],
    V = [
      [9.15, 2.4],
      [20.6, 2.4],
      [22.4, 3.2],
      [23.4, 4.8],
      [23.7, 7.5],
      [23.2, 11],
      [21.6, 14.4],
      [19.8, 15.9],
      [9.75, 15.9],
      [9.1, 5.2],
    ];
  // the lift block and the stair stand on this line: d along it, n away from the corridor
  const L0 = [28.2, 9.4],
    L1 = [36.2, 4.9],
    d = [0.871, -0.49],
    n = [0.49, 0.871],
    on = (p, q) => [L0[0] + d[0] * p + n[0] * q, L0[1] + d[1] * p + n[1] * q],
    s = MX(1),
    sD = 119.4,
    hole = [on(0.6, 0.04), on(8.1, 0.04), on(8.1, 2.38), on(0.6, 2.38)].map((p) => s(...p));
  // --- floors
  floor3(F, RG, front3, G2, { c: slate, t: 2.4, no: 'd' });
  floor3(F, RB, front3, F1, { c: slate, holes: [V.map((p) => MX(1)(...p)), V.map((p) => MX(-1)(...p)), hole], edge: WHITE });
  F.detail(() => {
    const R = [
      [24.6, -2],
      [27.2, 1.4],
      [30.6, -1.4],
      [33.4, 2.2],
      [38, -2.4],
      [41.6, 0.8],
      [44.8, -1.2],
      [48.6, 1.8],
      [13, -1.8],
      [16.6, 0.6],
    ];
    for (const [u, v] of R) for (const f of [G2, F1]) F.box(u, v, f - 0.05, 0.6, 0.062, 0.6, '#b9bbb0', { no: 'dnsew', kt: 'tile' });
  }); // some paler slates
  const wave = (p, q, e) => span(-16.7, 15.7, 19).map((v) => [p + q * sin((v / 4) * 1.35 + e), v]),
    w2 = wave(20.6, 2.1, 0.6),
    w3 = wave(22.6, 2.3, 2.2);
  floor3(F, RG, w2, F2, { c: slate, holes: [hole], edge: WHITE });
  floor3(F, RB, w3, F3, { c: slate, holes: [hole], edge: WHITE });
  for (const m of [-1])
    F.deck(
      [AP(RB, -31), [E, AP(RB, -31)[1]], [E, AP(RG, -31)[1]], AP(RG, -31)].map((p) => MX(m)(...p)),
      F3,
      { c: slate, walk: false },
    );
  const cap = (P, y) =>
    F.detail(() => {
      for (let i = 0; i < P.length - 1; i++) {
        const [a, b] = [P[i], P[i + 1]];
        F.box((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, y + 0.98, 0.06, 0.06, hypot(b[0] - a[0], b[1] - a[1]) + 0.05, '#33373a', {
          k: 'metal',
          rot: (atan2(b[0] - a[0], b[1] - a[1]) * 180) / PI,
          no: 'd',
        });
      }
    });
  const par = (P, y) => {
    F.rail(P, y, { style: 'wall', c: WHITE, h: 0.9 });
    cap(P, y);
  };
  for (const m of H)
    par(
      V.slice(0, 8).map((p) => MX(m)(...p)),
      F1,
    );
  for (const [w, f] of [
    [w2, F2],
    [w3, F3],
  ])
    par(
      [[20, -16.6], ...w, [20, 15.6]].filter((p, i, a) => !i || hypot(p[0] - a[i - 1][0], p[1] - a[i - 1][1]) > 0.3),
      f,
    );
  // --- roof with the round skylight
  const C = (r, k = 16) => Array.from({ length: k }, (_, i) => [cx + sin((i / k) * 2 * PI) * r, cy + cos((i / k) * 2 * PI) * r]);
  floor3(F, RB, front3, RF, { walk: false, k: 'concrete', c: '#cfc09a', under: '#a9acaa', holes: [C(5.3)] });
  const c5 = C(5.35);
  for (let i = 0; i < 16; i++) F.wall(...c5[i], ...c5[(i + 1) % 16], { y: RF, h: 0.55, t: 0.24, c: '#e9e6dc' });
  const dome = (r) => RF + 0.55 + 1.3 * (1 - (r * r) / 28);
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * 2 * PI;
    for (const [p, q] of [
      [0.4, 2],
      [2, 3.7],
      [3.7, 5.3],
    ])
      for (const z of [1, -1])
        F.quad(
          [
            [cx + sin(a) * p, dome(p) + 0.04, cy + cos(a) * p],
            [cx + sin(a) * q, dome(q) + 0.04, cy + cos(a) * q],
            [cx + sin(a) * q, dome(q) - 0.06, cy + cos(a) * q],
            [cx + sin(a) * p, dome(p) - 0.06, cy + cos(a) * p],
          ],
          [cos(a) * z, 0, -sin(a) * z],
          '#4b4a42',
          5,
          [
            [0, 0],
            [1, 0],
            [1, 0.1],
            [0, 0.1],
          ],
        );
  }
  for (const r of [0.45, 2, 3.7]) {
    const p = C(r);
    for (let i = 0; i < 16; i++) {
      const a = p[i],
        b = p[(i + 1) % 16];
      F.box((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, dome(r) - 0.05, hypot(b[0] - a[0], b[1] - a[1]), 0.1, 0.09, '#4b4a42', {
        k: 'metal',
        rot: (i + 0.5) * 22.5,
      });
    }
  }
  F.box(cx, cy, dome(0) - 0.08, 0.8, 0.12, 0.8, '#b98a3a', { k: 'metal' });
  // --- west front: glass between two brown columns, tall walls with odd black windows on both sides, maroon band with the name
  const od = [
    [2, 1.1, 4.3, 1.9],
    [5.3, 0.9, 3.4, 2.6],
    [8.7, 1.4, 4.7, 1.4],
    [3.3, 1.4, 8.9, 1.6],
    [7.3, 1, 8.1, 2.6],
    [9.7, 0.8, 10.4, 1.6],
    [2.1, 1, 13, 2],
    [6, 1.5, 13.7, 1.5],
    [9.2, 1, 12.8, 2.4],
  ].map(([at, w, y0, h]) => ({ at, w, y0, h }));
  for (const m of H) {
    const a = [8.7, 5.1],
      b = [9.4, 16.2],
      l = hypot(0.7, 11.1);
    WW(F, m, a, b, -1, TOP + 1, SALMON, WG, { holes: od });
    for (const q of od) {
      const A = [a[0] + (0.7 * (q.at - q.w / 2)) / l, a[1] + (11.1 * (q.at - q.w / 2)) / l],
        B = [a[0] + (0.7 * (q.at + q.w / 2)) / l, a[1] + (11.1 * (q.at + q.w / 2)) / l],
        M = MX(m),
        [x, z] = M((A[0] + B[0]) / 2, (A[1] + B[1]) / 2);
      F.pane(...M(...A), ...M(...B), q.y0 - 1, q.h, { thru: true });
      F.detail(() => {
        for (const e of [0, q.h - 0.1]) F.box(x, z, q.y0 - 1 + e, 0.36, 0.1, q.w, BLACK, { k: 'metal' });
        for (const e of [A, B]) F.box(...M(...e), q.y0 - 1, 0.36, q.h, 0.1, BLACK, { k: 'metal', no: 'ud' });
      });
    }
    // a bed of bare gravel behind a low dark kerb at the foot of that wall
    const M = MX(m),
      R = [
        [9.05, 7],
        [11.7, 7],
        [11.9, 14.8],
        [9.5, 14.8],
      ];
    F.deck(
      R.map((p) => M(...p)),
      G2 + 0.09,
      { k: 'concrete', c: '#8f877b', t: 0.09, edge: '#8f877b' },
    );
    for (let i = 0; i < 3; i++) {
      const [p, q] = [R[i], R[i + 1]],
        l = hypot(q[0] - p[0], q[1] - p[1]);
      F.box(...M((p[0] + q[0]) / 2, (p[1] + q[1]) / 2), G2, 0.2, 0.16, l + 0.2, '#26362f', {
        k: 'mosaic',
        no: 'd',
        rot: (atan2(q[0] - p[0], m * (q[1] - p[1])) * 180) / PI,
      });
    }
    if (m > 0) {
      for (const w of [7.9, 9.0, 10.1]) F.box(...M(10.1, w), G2, 0.06, 2.1, 0.06, BLACK, { k: 'metal', no: 'd' });
      for (const w of [8.45, 9.55]) F.box(...M(10.1, w), G2 + 0.95, 0.06, 1.1, 1.0, '#7a1f24', { k: 'cloth' });
    }
  } // the twin notice board on its posts
  F.wall(W, -5.6, W, 4.6, { y: G2 + 2.95, h: F1 - G2 - 2.95, c: WHITE, c1: '#931224', t: 0.3 });
  F.windows(W, -5.6, W, 4.6, {
    y: F1 + 3.1,
    h: RF - F1 - 3.1 + 0.9,
    bay: 3.3,
    gap: 1.2,
    sill: 1.6,
    head: 6.6,
    c: WHITE,
    c1: CREAM,
    t: 0.3,
    frame: BLACK,
  });
  F.sign('SEENDRIPU KRISHNA MURTHY\nLECTURE HALL COMPLEX - LHC-03', W - 0.17, -0.5, G2 + 3.02, 7.4, 0.98, 'W', {
    bg: '#931224',
    fg: '#ffffff',
  });
  for (const [y, h] of [
    [G2, 2.95],
    [F1, 3.1],
  ]) {
    glassWall(
      F,
      [
        [W, -5.6],
        [W, -2.7],
      ],
      y,
      y + h,
      { bay: 1.45, lift: h / 2 },
    );
    glassWall(
      F,
      [
        [W, 2.1],
        [W, 4.6],
      ],
      y,
      y + h,
      { bay: 1.25, lift: h / 2 },
    );
    F.pane(W, -2.7, W, 2.1, y + 2.45, h - 2.45, { thru: true });
    F.box(W, -0.3, y + 2.4, 0.1, 0.1, 4.8, BRONZE, { k: 'metal' });
    F.pane(W, -2.7, W + 1.3, -3, y, 2.35, { thru: true });
    F.pane(W, 2.1, W + 1.3, 2.4, y, 2.35, { thru: true });
  }
  // --- east end: tall window with a door to the path behind
  for (const [a, b] of [
    [-9.35, -4.5],
    [3.4, 8.35],
  ])
    F.wall(E, a, E, b, { y: -1, h: TOP + 1, c: WG, c2: CREAM, t: 0.3 });
  glassWall(
    F,
    [
      [E, -4.5],
      [E, -1.8],
    ],
    G2,
    RF,
    { bay: 1.35, c: BLACK },
  );
  glassWall(
    F,
    [
      [E, 0.8],
      [E, 3.4],
    ],
    G2,
    RF,
    { bay: 1.3, c: BLACK },
  );
  glassWall(
    F,
    [
      [E, -1.8],
      [E, 0.8],
    ],
    G2 + 2.5,
    RF,
    { bay: 1.3, c: BLACK },
  );
  F.wall(E, -4.5, E, 3.4, { y: RF, h: 0.9, c: CREAM, t: 0.3 });
  F.stair(E + 1.75, -0.5, 'W', 4.2, 1.78, 0.55, G2, { k: 'stone', c: '#8c8f82', foot: 0.9, rail: 'both', rc: '#8f9496' });
  // --- both halves: walls of the foyer, mint on the ground and second floor, warm yellow on the first
  const lev = [
      [G2, F1 - SL - G2, MINT],
      [F1, F2 - SL - F1, GOLD],
      [F2, F3 - SL - F2, MINT],
      [F3, RF - F3 - 0.03, GOLD],
    ],
    X = { style: 'concrete', c: CREAM, fh: 4.2, cope: true };
  for (const m of H) {
    const M = MX(m),
      A = TA(m),
      B = [AP(RB, 31), AP(RB, -31), AP(RG, -31)],
      sk = (P, o) => {
        const Q = P.map((p) => M(...p));
        skin(F, m > 0 ? Q : Q.reverse(), -1, TOP, o);
      };
    WW(F, m, [9.4, 16.2], [20, 16.2], G2 - 2.4, RF - G2 + 2.4, WG, WG);
    WW(
      F,
      m,
      [20, 16.2],
      [20, 30.5],
      G2 - 2.4,
      RF - G2 + 2.4,
      WG,
      WG,
      m > 0 ? { holes: [G2, F1, F2].map((y) => ({ at: 10.55, w: 2.5, y0: y + 1, h: 2.75 })) } : {},
    );
    for (const r of m > 0
      ? [
          [
            [9.4, 16.2],
            [20, 16.2],
            [20, 25.2],
            [9.9, 25.2],
          ],
          [
            [9.9, 25.2],
            [13.8, 25.2],
            [13.8, 30.3],
            [12.2, 30.2],
            [10, 27.6],
          ],
          [
            [13.8, 28.3],
            [20, 28.3],
            [20, 30.7],
            [13.8, 30.3],
          ],
        ]
      : [
          [
            [9.4, 16.2],
            [20, 16.2],
            [20, 30.7],
            [12.2, 30.2],
            [10, 27.6],
          ],
        ])
      vol(
        F,
        r.map((p) => M(...p)),
        -1,
        RF,
        { roof: '#cfc09a' },
      );
    if (m > 0)
      F.detail(() => {
        // the second stair, seen through its opening on the second floor: yellow walls, dark pipe rail. Its run is a guess
        const q = [
          [20, 25.27],
          [13.87, 25.27],
          [13.87, 28.23],
          [20, 28.23],
        ].map((p) => M(...p));
        for (let i = 0; i < 3; i++) F.wall(...q[i], ...q[i + 1], { y: -1, h: F3 - SL + 1, t: 0.14, c: GOLD });
        vol(
          F,
          [
            [13.8, 25.2],
            [20, 25.2],
            [20, 28.3],
            [13.8, 28.3],
          ].map((p) => M(...p)),
          F3 - SL,
          RF,
          { roof: '#cfc09a', under: '#eceae2' },
        );
        F.slab(13.9, M(0, 25.3)[1], 20.05, M(0, 28.2)[1], G2, { c: slate, t: 2.4 });
        for (const y of [F1, F2]) F.slab(18.69, M(0, 25.3)[1], 20.05, M(0, 28.2)[1], y, { c: slate, edge: WHITE });
        for (const y of [G2, F1]) {
          const o = { k: 'mosaic', c: '#a9aaa2', rise: 0.175, rail: 'L', rc: '#1f2c48', solid: false };
          F.stair(...M(18.7, 26.02), 'W', 1.42, 3.41, y, y + 2.1, { ...o, solid: y === G2 });
          F.slab(13.9, M(0, 25.3)[1], 15.31, M(0, 28.2)[1], y + 2.1, { c: slate, edge: WHITE });
          F.stair(...M(15.3, 27.48), 'E', 1.42, 3.41, y + 2.1, y + 4.2, o);
          F.glow(...M(16.6, 26.75), y + 3.8, 5, 0.7);
        }
        F.rail([M(18.72, 25.4), M(18.72, 26.76)], F2, { style: 'pipe', c: '#1f2c48', pipes: [0.2, 0.4, 0.6, 0.8] });
        F.glow(...M(17.5, 26.75), F3 - 0.8, 5, 0.6);
      });
    for (const [y, h, c] of lev) {
      WW(F, m, [24.3, 30.5], [B[0][0] + 0.055, B[0][1] - 0.25], y - 0.2, h + 0.2, WG, c);
      const fn = y === G2 || y === F2,
        P = fn ? fan(RG, 32, -31) : fan(RB),
        hh = fn ? soff(RG) + 0.05 : h;
      F.detail(() => {
        for (let i = 0; i < 10; i++)
          WW(
            F,
            m,
            ov(P[i + 1], P[i]),
            ov(P[i], P[i + 1]),
            y - 0.2,
            hh + 0.2,
            '#c39a68',
            c,
            (y === F1 || (y === F3 && m > 0)) && (i === 2 || i === 7)
              ? { holes: [{ at: RB * sin((3.1 * PI) / 180), w: 1.3, y0: 0.17, h: 2.45 }] }
              : {},
          );
      });
      const e = fn ? B[2] : B[1];
      WW(
        F,
        m,
        e,
        [E - 0.15, e[1]],
        y - 0.2,
        h + 0.2,
        '#c39a68',
        c,
        y === G2 || (y === F2 && m > 0) ? { holes: [{ at: 1.75, w: 1.6, y0: 0.17, h: 2.45 }] } : {},
      );
      const [p, q] = [M(20, 30.55), M(24.3, 30.55)];
      if (y === G2) {
        // ground: a real door to the lawn in the north, shut glass in the south
        const cc = { c: CREAM, c1: m > 0 ? CREAM : c, c2: m > 0 ? c : CREAM },
          Q =
            m < 0
              ? [
                  [0.15, 1.2],
                  [3.1, 4.15],
                ]
              : [
                  [0.15, 2.1],
                  [2.2, 4.15],
                ],
          v = p[1];
        F.wall(...p, ...q, {
          y: -1,
          h: F1 + 1,
          t: 0.3,
          ...cc,
          holes: [
            ...Q.map(([a, b]) => ({ at: (a + b) / 2, w: b - a, y0: 2.5, h: 2.7 })),
            ...(m < 0 ? [{ at: 2.15, w: 1.8, y0: 2.4, h: 2.8 }] : []),
          ],
        });
        for (const [a, b] of Q) {
          F.pane(20 + a, v, 20 + b, v, G2, 2.8);
          for (const e of [a + 0.04, b - 0.04]) F.box(20 + e, v, G2 + 0.1, 0.08, 2.7, 0.1, BLACK, { k: 'metal', no: 'ud' });
          for (const h of [0.1, 1.9, 2.72]) F.box(20 + (a + b) / 2, v, G2 + h, b - a, 0.08, 0.1, BLACK, { k: 'metal' });
        }
        if (m < 0) {
          F.pane(21.25, v, 23.05, v, G2 + 2.45, 0.35, { thru: true });
          F.box(22.15, v, G2 + 2.4, 1.8, 0.08, 0.1, BLACK, { k: 'metal' });
          for (const e of [21.29, 23.01]) {
            F.pane(e, v, e, v - 0.86, G2, 2.38, { thru: true });
            for (const z of [-0.08, -0.86]) F.box(e, v + z, G2, 0.06, 2.38, 0.06, BLACK, { k: 'metal', no: 'd' });
            for (const h of [0, 0.95, 2.32]) F.box(e, v - 0.47, G2 + h, 0.05, 0.06, 0.8, BLACK, { k: 'metal' });
          }
          F.stair(22.15, v + 0.07 - 1.25, 'S', 3.0, 1.25, 0.8, G2, { k: 'stone', c: '#a4a89c', foot: 0.9 });
        }
      } else
        F.windows(...p, ...q, {
          y: y === G2 ? -1 : y,
          h: y === G2 ? F1 + 1 : y === F3 ? TOP - F3 : 4.2,
          bay: 2.1,
          gap: 0.4,
          sill: y === G2 ? 2.5 : 0.9,
          head: y === G2 ? 5.2 : 3,
          c: CREAM,
          c1: m > 0 ? CREAM : c,
          c2: m > 0 ? c : CREAM,
          t: 0.3,
          frame: BLACK,
        });
      if (fn) {
        const p0 = M(26.0, 22.31),
          p1 = M(30.95, 24.36),
          z = [
            [0, y],
            [5.2, y],
            [5.2, y + 4],
            [0, y + 4],
          ];
        F.quad(
          [
            [p0[0], y, p0[1]],
            [p1[0], y, p1[1]],
            [p1[0], y + soff(RG) + 0.1, p1[1]],
            [p0[0], y + soff(RB) + 0.1, p0[1]],
          ],
          [0.383, 0, -0.924 * m],
          c,
          0,
          z,
        );
      } // the side of the hall under its stand
      if (fn)
        F.detail(() => {
          const k = 8,
            R = [RG - 0.1, (RG + RB) / 2, RB];
          for (let j = 0; j < k; j++)
            for (let i = 0; i < 2; i++) {
              const t0 = -31 + (62 * j) / k,
                t1 = -31 + (62 * (j + 1)) / k,
                q = [
                  [R[i], t0],
                  [R[i], t1],
                  [R[i + 1], t1],
                  [R[i + 1], t0],
                ].map(([r, t]) => {
                  const [a, b] = M(...AP(r, t));
                  return [a, y + soff(r), b];
                }),
                g = ((AD + (t0 + t1) / 2) * PI) / 180;
              F.quad(
                q,
                [0.22 * sin(g), -0.975, 0.22 * cos(g) * m],
                '#eceae2',
                0,
                q.map((z) => [z[0], z[2]]),
              );
            } // the raked underside of the stand
          for (const t of [12, -12]) {
            const c0 = M(...AP(25.1, t));
            F.col(...c0, y, 0.45, { w: 1.75, c: '#f1eee6', round: true });
            F.deck(
              Array.from({ length: 12 }, (_, i) => [c0[0] + cos((i * PI) / 6) * 0.875, c0[1] + sin((i * PI) / 6) * 0.875]),
              y + 0.45,
              { t: 0.02, c: '#f1eee6', k: 0, walk: false, no: 'd' },
            );
            F.col(...c0, y + 0.45, 0.5, { w: 0.95, c: '#24463a', k: 'mosaic', round: true });
            F.col(...c0, y + 0.95, soff(25.1) - 0.85, { w: 0.7, c: WOOD, k: 'wood', round: true });
          }
          spots(
            F,
            [-20, 0, 20].map((t) => M(...AP(25, t))),
            y + soff(25) - 0.02,
            6,
          );
        });
    }
    // columns: honey wood to the ceiling on the ground and second floor, white above 3 m on the first and third, a round plinth where they stand at the voids
    F.detail(() => {
      for (const p of [
        [26, 3.65],
        [36, 3.65],
        [25.6, 11.4],
      ]) {
        const c0 = M(...p);
        for (const f of [G2, F1, F2]) {
          if (f === F1) F.col(...c0, f, 4.2 - SL, { w: 0.8, c: WHITE, round: true });
          F.col(...c0, f, f === F1 ? 3 : 4.2 - SL, { w: 0.9, c: WOOD, k: 'wood', round: true });
        }
        F.col(...c0, F3, 4.2, { w: 0.8, c: WHITE, round: true });
        F.col(...c0, F3, 3, { w: 0.9, c: WOOD, k: 'wood', round: true });
        if (p[0] < 30) {
          F.col(...c0, F1, 0.5, { w: 1.5, c: '#26282b', k: 'mosaic', round: true });
          F.deck(
            Array.from({ length: 12 }, (_, i) => [c0[0] + cos((i * PI) / 6) * 0.75, c0[1] + sin((i * PI) / 6) * 0.75]),
            F1 + 0.5,
            { t: 0.02, c: '#26282b', k: 'mosaic', walk: false, no: 'd' },
          );
        }
      }
    });
    // the block between the two upper doors: lifts in green marble (north), dark blue wall behind the stair (south)
    const q0 = m > 0 ? on(0.6, 2.42) : L0,
      q1 = m > 0 ? on(9.2, 2.42) : L1,
      K = [AP(RB, -8), AP(RB, 0), AP(RB, 8)];
    vol(
      F,
      [q0, q1, ...(m < 0 ? [on(9.2, 2.42)] : []), ...K, ...(m < 0 ? [on(0.6, 2.42)] : [])].map((p) => M(...p)),
      -1,
      RF,
    );
    F.detail(() => {
      for (const [y, h, c] of lev) {
        WW(F, m, q0, q1, y, h, m > 0 ? '#16325A' : c, m > 0 ? '#16325A' : c, { t: 0.12 });
        WW(F, m, q1, K[0], y, h, c, c, { t: 0.12 });
        WW(F, m, K[2], q0, y, h, ...(y === G2 ? ['#9A6248', '#9A6248', { t: 0.12, k: 'stone' }] : [c, c, { t: 0.12 }]));
        if (c === MINT) for (let i = 0; i < 2; i++) WW(F, m, K[i], K[i + 1], y, min_(h, soff(RB) + 0.02), c, c, { t: 0.12 });
      }
    });
    // outside
    sk(
      [
        [43.7, 29.9],
        [24.3, 30.75],
        [20, 30.75],
      ],
      X,
    );
    sk(
      [
        [20, 30.75],
        [12.2, 30.2],
        [10, 27.6],
      ],
      { ...X, style: 'plain', c: PINK },
    );
    sk(
      [
        [10, 27.6],
        [9.4, 16.2],
      ],
      { ...X, style: 'plain', c: SALMON },
    );
    for (const [a, b, us] of [
      [
        [20, 30.75],
        [12.2, 30.2],
        [1.3, 3.8, 6.3],
      ],
      [
        [10, 27.6],
        [9.4, 16.2],
        [1.6, 3.8, 6],
      ],
    ]) {
      const p = M(...a),
        q = M(...b),
        l = hypot(a[0] - b[0], a[1] - b[1]);
      punch(F, ...(m > 0 ? [p, q] : [q, p]), m > 0 ? us : us.map((x) => l - x), [1.8, 4.6, 7.4, 10.2, 13, 15.8], 0.62, { off: 0.03 });
    }
    F.box(...M(9.35, 17.6), -1, 0.35, TOP + 1.2, 1.1, BLUE, { no: 'd' });
    // doors to the halls: upper ones at the head of the two aisles, the lower one beside the stand
    const nm = m > 0 ? '2' : '1';
    for (const t of [15.5, -15.5]) gate(F, ...M(...AP(RB * cos((3.1 * PI) / 180), t)), F1, A(AD + t), 1.3, 'LA 00' + nm, { c: '#3F5F62' });
    gate(F, ...M(B[2][0] + 1.75, B[2][1]), G2, A(180), 1.6, 'LA 00' + nm);
    gate(F, ...M(B[2][0] + 1.75, B[2][1]), F2, A(180), 1.6, 'LA 20' + nm, { open: m > 0 });
    for (const t of [15.5, -15.5])
      gate(F, ...M(...AP(RB * cos((3.1 * PI) / 180), t)), F3, A(AD + t), 1.3, 'LA 20' + nm, {
        c: '#3F5F62',
        open: m > 0,
        d: m > 0 ? 0.17 : 0.2,
      });
    for (const f of [G2, F1, F2]) {
      door(F, ...M(20.16, m < 0 ? 19.4 : 24.2), f, 90, '', m < 0 ? { w: 1.0 } : { w: 0.85, c: '#2a2521', f: '#3a332c' });
      if (m < 0) F.box(...M(20.5, 22.4), f, 0.45, 1.3, 1.1, '#b9c0c4', { k: 'metal', solid: true, no: 'd' });
      else {
        F.box(...M(20.19, 22.4), f + 0.1, 0.05, 2.2, 1.3, '#4b3a30', { k: 'sheet', no: 'd' });
        F.box(...M(20.23, 22.4), f + 2.4, 0.03, 0.24, 0.8, '#b3202a', { no: 'd' });
      }
    }
    // light
    const P1 = [
      [24.6, 1.2],
      [29.5, 2],
      [33, 1.4],
      [39, 2],
      [43, 1.6],
      [47.6, 1.8],
      [24.8, 9.5],
      [24.5, 17.5],
      [22.2, 22],
      [22.2, 27.5],
    ];
    for (const f of [G2, F1, F2, F3])
      spots(
        F,
        P1.map((p) => M(...p)),
        f + 4.2 - SL,
        7,
        0.6,
      );
    spots(
      F,
      [
        [12, 2],
        [17, 2],
      ].map((p) => M(...p)),
      F1 - SL,
      6,
    );
    spots(
      F,
      [AP(29, 20), AP(29.6, -18), AP(29.4, 27)].map((p) => M(...p)),
      F2 - SL,
      6,
    );
  }
  // --- lifts, north
  {
    const M = MX(-1),
      r = 180 - (180 + 29.4);
    for (const f of [G2, F1, F2]) {
      const c = M(...on(4.6, -0.09));
      F.box(...c, f, 9.0, 3.0, 0.08, '#2f5a4c', { k: 'mosaic', rot: r, no: 'd' });
      [2.6, 6.4].forEach((p, i) => {
        F.box(...M(...on(p, -0.15)), f, 1.4, 2.4, 0.05, '#1f3d33', { rot: r, no: 'd' });
        F.box(...M(...on(p, -0.19)), f, 1.1, 2.15, 0.05, '#c3c7c9', { k: 'metal', rot: r, no: 'd' });
        F.detail(() => {
          F.box(...M(...on(p, -0.22)), f, 0.02, 2.15, 0.02, '#6d7173', { rot: r, no: 'ud' });
          F.box(...M(...on(p + 1, -0.16)), f + 1.1, 0.12, 0.2, 0.03, '#c9c9c4', { k: 'metal', rot: r });
        });
        F.sign(String(i + 1), ...M(...on(p, -0.15)), f + 2.45, 0.3, 0.34, r, { bg: '#2f5a4c', fg: '#d9b45a', board: false });
      });
    }
  }
  // --- the blue steel stair with slate treads, south, ground to third floor
  for (const [a, b] of [
    [G2, F1],
    [F1, F2],
    [F2, F3],
  ])
    F.stair(...s(...on(0.6, 1.2)), sD, 2.3, 7.5, a, b, { solid: false, rail: 'L', k: 'stone', c: '#5b6a78', rc: '#16325A' });
  for (const f of [F1, F2, F3]) {
    F.rail(
      [on(8.1, 0), on(0.6, 0), ...(f === F3 ? [on(0.6, 2.36)] : [])].map((p) => s(...p)),
      f,
      { style: 'wall', c: '#1d3f70', h: 0.95 },
    );
    F.box(...s(...on(4.4, -0.02)), f - 0.46, 7.4, 0.2, 0.1, '#16325A', { k: 'metal', rot: sD - 90 });
  }
  F.rail(
    [on(0.7, 0), on(4.2, 0)].map((p) => s(...p)),
    G2,
    { c: '#16325A' },
  );
  // --- signs and shut doors that were read or seen
  F.sign('ENTRY TO LA 002\nFROM FIRST FLOOR', 51.2, AP(RG, -31)[1] - 0.67, G2 + 1.3, 0.6, 0.42, 'N', { bg: '#ffffff', fg: '#1a1a1a' });
  F.sign('LA 201  LA 202\nDrinking Water\nLift   Staircase\nWash Room', 23.9, 0.2, F1 + 2.75, 1.7, 0.9, 'W', {
    bg: '#3c4246',
    fg: '#f4f3ee',
  });
  F.detail(() => {
    for (const v of [-0.4, 0.8]) F.box(23.95, v, F1 + 3.68, 0.03, 0.28, 0.03, BLACK);
  });
  for (const [v, t] of [
    [-1.35, 'एल ए 001\nएल ए 002\nपेय जल\nलिफ्ट\nसीढ़ियाँ\nप्रसाधन कक्ष'],
    [0.35, '<  LA 001\nLA 002  >\nDrinking Water\nLift\nStaircase\nWash Room'],
  ]) {
    F.sign(t, 24.2, v, F1 - SL - 1.35, 1.15, 1.15, 'W', { bg: '#1f2224', fg: '#f4f3ee' });
    F.detail(() => {
      for (const q of [-0.4, 0.4]) F.box(24.24, v + q, F1 - SL - 0.22, 0.03, 0.24, 0.03, BLACK);
    });
  }
  // second floor, south: Biometric Help Cell Office, a glazed leaf between a narrow and a wide window; three dark windows in the wall opposite
  {
    const win = (m, t, w) => {
      const M = MX(m),
        r = TA(m)(AD + t),
        c = M(...AP(RG + 0.17, t));
      F.box(...c, F2 + 1, w + 0.14, 1.44, 0.05, '#4a3526', { k: 'metal', rot: r });
      F.box(...M(...AP(RG + 0.2, t)), F2 + 1.07, w, 1.3, 0.03, '#1d2327', { k: 'metal', rot: r, no: 'ud' });
      if (w > 1) F.detail(() => F.box(...M(...AP(RG + 0.215, t)), F2 + 1.07, 0.06, 1.3, 0.03, '#4a3526', { k: 'metal', rot: r, no: 'ud' }));
    };
    const M = MX(1),
      t = -18.5,
      r = TA(1)(AD + t),
      c = M(...AP(RG + 0.2, t));
    F.box(...M(...AP(RG + 0.16, t)), F2, 1.24, 2.3, 0.05, '#26362f', { k: 'mosaic', rot: r, no: 'd' });
    leaf(F, ...c, F2, r, 1.0);
    F.sign('Biometric Help Cell Office', ...M(...AP(RG + 0.19, t)), F2 + 2.36, 1.05, 0.3, r, { bg: '#23262a', fg: '#f0ead8' });
    win(1, t - 3.2, 0.6);
    win(1, t + 4.1, 1.5);
    for (const q of [-25, -21.5, -18]) win(-1, q, 0.9);
  }
  // --- not known
  F.unsure('LA 201 is taken as the mirror image of LA 202; its inside was not found, doors shut', 49.8, -7, F2 + 1.5);
  F.unsure('Second staircase: its opening is filmed on the second floor; the run behind it is a guess', 20.3, 26.2, F2 + 1.5);
  F.unsure('Rooms and toilets in the two west blocks: insides not known', 20.3, -19.8, G2 + 1.5);
  F.unsure('Third floor: seen from below only, yellow walls and stair; hall doors are inferred', 26, -3, F3 + 1.3);
  F.unsure('South glass end on the ground was not seen, drawn shut', 22.2, 29.6, G2 + 1.5);
  F.unsure('A metal rail lies behind the west kerb in a film: ramp or loose ladder, not built', 11.9, -10, G2 + 1.2);
  F.unsure('Exact place of columns, lifts and stair measured from film frames, about 2 m', 31, 5, F1 + 1.5);
  // --- people
  F.person(24.9, -2.6, F1, 250, 'b', {
    hub: [24.3, -1.9],
    say: [
      'LA 201 ek floor upar hai. Woh neeli seedhi le lo. || LA 201 is one floor up. Take that blue stair.',
      'LA 002 mein yahin se ghusna hai, first floor se. Neeche paper laga hai. || You enter LA 002 from here, from the first floor. There is a paper about it downstairs.',
    ],
  });
  F.person(23.7, -1.2, F1, 70, 'g', {
    hub: [24.3, -1.9],
    say: ['Main LA 002 dhoondh {raha tha|rahi thi}, LA 001 mein baith {gaya|gayi}. || I was looking for LA 002 and sat down in LA 001.'],
  });
  F.person(47.6, 3.6, G2, 'S', 'g', {
    say: [
      'Paper pe likha hai: LA 002, entry first floor se. Chalo, upar. || The paper says: LA 002, entry from the first floor. Up we go.',
    ],
  });
  F.person(16, -0.4, G2, 90, 'b', {
    say: ['Upar dekho. Gol skylight, sabse achhi jagah hai yeh. || Look up. A round skylight, this is the best spot.'],
  });
  F.entrance(E + 1.9, -0.5, 'E', 3);
  F.arrive(NAME3, 4.6, 2.6, G2, 'E');
};
const min_ = Math.min;

// ================================================================= the LA halls: about 350 seats, low door beside the stand, two high doors at the heads of the aisles
const laHall = (m, up) => (F) => {
  // up: the hall on the second floor, the same 8.4 m higher
  const dy = up ? 8.4 : 0,
    G = G2 + dy,
    P1 = F1 + dy,
    yc = yC + dy,
    M = MX(m),
    A = TA(m),
    MM = (P) => P.map((p) => M(...p)),
    E = 51.65,
    wd = '#c39a68',
    fl = '#9A4B38',
    lip = '#8e8f8c',
    e0 = AP(RB, -31),
    e1 = AP(RG, -31),
    sW = AP(RB, 31),
    seat = '#232a44',
    nm = (up ? 'LA 20' : 'LA 00') + (m > 0 ? 2 : 1);
  F.deck(MM([...fan(RG), [E, e1[1]], [E, 21.7], [43.5, 29.8], [30.5, 24.4]]), G, { k: 'mosaic', c: fl, t: up ? 0.28 : 2.4 });
  const ringG = MM([...fan(RG), [E, e1[1]], [E, 21.7], [43.5, 29.8], sW]),
    ringB = MM([...fan(RB), [E, e0[1]], [E, e1[1]], ...fan(RG).reverse()]),
    ro = { roof: '#cfc09a', under: '#f3f2ec' };
  vol(F, ringG, yc, !up && m > 0 ? F2 - 0.29 : RF - 0.02, ro);
  if (up) vol(F, ringB, RF - SL, RF - 0.02, ro);
  else if (m < 0) vol(F, ringB, F3 + 0.02, RF - 0.02, ro);
  WW(F, m, sW, [43.5, 29.8], G, yc - G, wd, wd, { k: 'wood' });
  if (!up) {
    vol(F, MM([sW, [43.6, 29.85], [24.3, 30.7]]), -1, RF - 0.03, { roof: '#cfc09a' });
    WW(F, m, [51.8, 8.85], [51.8, 21.8], -1, TOP + 1, wd, CREAM, { k: 'wood' });
    {
      const P = MM([
        [51.8, 21.8],
        [43.7, 29.9],
      ]);
      skin(F, m > 0 ? P : P.reverse(), -1, TOP, { style: 'concrete', c: CREAM, fh: 4.2, cope: true });
    }
    {
      const a = M(51.8, 8.85),
        b = M(51.8, 21.8),
        q = [2, 4.6, 7.2, 9.8];
      for (const y of [2.4, 6.6, 10.8, 15])
        for (const x of q) F.box(51.97, m > 0 ? a[1] + x : a[1] - x, y, 0.03, 1.3, 1.4, '#20262c', { k: 'metal', no: 'ud' });
    }
    WW(F, m, [51.65, 21.65], [43.55, 29.75], -1, RF + 0.8, CREAM, CREAM, { t: 0.1, no: 'ud' });
    WW(F, m, [43.6, 29.75], [24.3, 30.5], -1, RF + 0.8, CREAM, CREAM, { t: 0.1, no: 'ud' });
  } // behind the drawn outer face, so that no sun leaks in
  // side windows with their blinds down, a low and a high row
  for (const w of [10.6, 13.2, 15.8, 18.4])
    for (const [y, h] of [
      [G + 0.9, 1.3],
      [G + 4.6, 1.9],
    ]) {
      const [u, v] = M(51.62, w);
      F.box(u, v, y, 0.05, h, 1.9, '#e0d6bd', { k: 'sheet', no: 'd' });
      F.detail(() => F.box(u - 0.02, v, y - 0.06, 0.08, 0.06, 2, '#8a8c88', { k: 'metal' }));
    }
  // back wall pilasters, joints
  for (const t of [-28, -21.7, -9.3, -3.1, 3.1, 9.3, 21.7, 28])
    F.box(...M(...AP(RB - 0.27, t)), P1, 0.5, yc - P1, 0.14, '#b58a57', { k: 'wood', rot: A(AD + t), no: 'ud' });
  // the canted front wall and the stage, drawn from the middle of the cut corner: u to the right of the class, v towards it
  F.on(...M(47.75, 25.85), 0, A(225));
  const f = [
    [-5.95, 0.4],
    [-5, 1.35],
    [-2.6, 0.5],
    [2.6, 0.5],
    [5, 1.35],
    [5.95, 0.4],
  ];
  for (let i = 0; i < 5; i++) F.wall(...f[i], ...f[i + 1], { y: G, h: yc - G, t: 0.2, c: wd, k: 'wood' });
  vol(F, [...f, [5.9, 0.1], [-5.9, 0.1]], up ? G - 0.2 : -1, yc);
  F.deck(
    [
      [-4.7, 1.35],
      [-2.6, 0.6],
      [2.6, 0.6],
      [4.7, 1.35],
      [4.2, 1.95],
      [2.7, 2.6],
      [0, 3],
      [-2.7, 2.6],
      [-4.2, 1.95],
    ],
    G + 0.3,
    { k: 'wood', c: '#6b4630', edge: '#4a2e1d', t: 0.31 },
  );
  F.on(...M(47.75 - 0.707 * 0.6, 25.85 - 0.707 * 0.6), 0, A(225));
  board(F, 5, G + 0.3, {
    flip: -1,
    wf: 0.27,
    desk: 0.9,
    dv: 1.25,
    wood: '#b98a55',
    screens: [
      [0, 3.4, 3.2],
      [-3.8, 2.1, 3.0, 19.5],
      [3.8, 2.1, 3.0, -19.5],
    ],
    sv: { '-3.8': 0.33, 3.8: 0.33 },
  });
  door(F, -3.75 * m, 0.47, G + 0.3, 19.5 * m, '', { w: 1 });
  F.box(3.75 * m, 0.47, G + 0.8, 1.7, 1.7, 0.05, '#ecebe5', { k: 'jaali', rot: -19.5 * m, no: 'd' });
  if (!up) F.box(-1.3, 0.2, G + 3.15, 1.5, 0.9, 0.08, '#15181b');
  if (!up) F.box(1.3, 0.2, G + 3.15, 1.5, 0.9, 0.08, '#15181b'); // the two black displays of 2026
  F.box(2.9, 0.8, G + 0.3, 0.5, 1.5, 0.36, '#2a2d31', { k: 'metal', solid: true, no: 'd' });
  F.off();
  // the stand
  const [cu, cv] = M(AX, AW),
    q = bowl(F, {
      cu,
      cv,
      dir: A(AD),
      r0: 11,
      rise: 0.3,
      rows: 14,
      half: 31,
      y: G,
      c: fl,
      riser: '#8a4231',
      edge: lip,
      seat,
      side: wd,
      sk: 'wood',
      blocks: [
        [-31, -15.5],
        [-15.5, 15.5],
        [15.5, 31],
      ],
      mid: [-15.5, 15.5],
      pitch: 0.62,
      N: 10,
      base: (r) => (r > 21.5 ? G + soff(r + 1) + 0.01 : G - 0.1),
      t: (Y, r) => (r > 21.5 ? max(0.3, Y - G - soff(r + 1) - 0.02) : 0.34),
    });
  F.deck(MM([...fan(25), e1, [E, e1[1]], [E, e0[1] + 0.02], ...fan(RB).reverse()]), P1, {
    k: 'mosaic',
    c: fl,
    t: 0.28,
    edge: '#8a4231',
    under: '#eceae2',
  });
  WW(F, m, e1, [E, e1[1]], P1, 1, wd, wd, { t: 0.14, k: 'wood' });
  WW(F, m, AP(25, -31), e1, P1, 1, wd, wd, { t: 0.12, k: 'wood' });
  WW(F, m, AP(25, 31), sW, P1, 1, wd, wd, { t: 0.12, k: 'wood' });
  WW(F, m, e0, [E, e0[1]], P1 + 4.2 - SL - 0.02, 0.22, wd, WHITE);
  for (const s of [-1, 1]) {
    const a = ((AD + 31 * s) * PI) / 180,
      o = [cos(a) * s * 0.075, -sin(a) * s * 0.075],
      p = [RG - 0.6, RB].map((r) => {
        const [x, w] = AP(r, 31 * s);
        return M(x + o[0], w + o[1]);
      }),
      h = [soff(RG - 0.6), soff(RB)].map((q) => G + q - 0.02);
    F.quad(
      [
        [p[0][0], h[0], p[0][1]],
        [p[1][0], h[1], p[1][1]],
        [p[1][0], h[1] + 0.34, p[1][1]],
        [p[0][0], h[0] + 0.34, p[0][1]],
      ],
      [cos(a) * s, 0, -sin(a) * s * m],
      s > 0 ? MINT : wd,
      s > 0 ? 0 : 4,
      [
        [0, 0],
        [5, 0],
        [5, 0.34],
        [0, 0.34],
      ],
    );
  } // trim along the side of the stand
  for (const t of [-26, -23.5, -6, -3.5, 3.5, 6, 23.5, 26]) F.chair(...M(...AP(26.6, t)), P1, A(AD + t) + 180, { c: '#7d3a2c' }); // loose chairs along the back wall
  // three projectors on one pole, ceiling in curved steps with lamps
  const pj = M(...AP(16.5, 0));
  F.detail(() => {
    F.box(...pj, yc - 2.9, 0.07, 2.9, 0.07, '#c9c9c4', { k: 'metal', no: 'ud' });
    for (const [a, b] of [
      [0, 0],
      [-0.5, 20],
      [0.5, -20],
    ])
      F.box(pj[0] + a * cos((A(AD) * PI) / 180), pj[1] - a * sin((A(AD) * PI) / 180), yc - 3.05, 0.42, 0.16, 0.36, '#e6e6e2', {
        rot: A(AD) + b,
      });
  });
  F.detail(() =>
    bands(
      F,
      { cu, cv, dir: A(AD), half: 31, wide: 30 },
      [
        [8.2, 12.4, yc - 1.05],
        [12.7, 16.2, yc - 0.85],
        [16.5, 19.6, yc - 0.65],
        [19.9, 22.8, yc - 0.45],
        [23.1, 26.6, yc - 0.12],
      ],
      true,
    ),
  );
  for (const [r, t] of [
    [7.5, 0],
    [10, -16],
    [10, 16],
    [14, -20],
    [14, 0],
    [14, 20],
    [18.5, -22],
    [18.5, -8],
    [18.5, 8],
    [18.5, 22],
    [22.5, -24],
    [22.5, -8],
    [22.5, 8],
    [22.5, 24],
    [26, -15],
    [26, 0],
    [26, 15],
  ])
    F.glow(...M(...AP(r, t)), r > 24 ? F2 + dy - 0.4 : yc - 1, 8.5, 0.85);
  // people
  if (m > 0) {
    F.on(...M(47.75 - 0.707 * 0.6, 25.85 - 0.707 * 0.6), 0, A(225));
    F.person(-1.15, 1.1, G + 0.3, 0, up ? 'q' : 'p', {
      say: up
        ? ['Lights dim kar dun? Slide dikh rahi hai? || Shall I dim the lights? Can you see the slide?']
        : [
            'Dekhiye, pehli row khaali hai. Aage aa jaiye. || Look, the first row is empty. Please come to the front.',
            'Doubt hai? Haan, boliye. || A question? Yes, tell me.',
          ],
    });
    F.off();
  }
  q.out.forEach((s, i) => {
    if ((up ? [61, 133, 205] : m > 0 ? [37, 82, 120, 171, 214, 262] : [55, 140, 231]).includes(i))
      F.person(s.u, s.v, s.y, s.dir, i % 2 ? 'b' : 'g', { seat: 0.45 });
  });
  if (m > 0 && !up)
    F.unsure('LA 002 is built after LA 202, which is filmed; no film shows LA 002 by its plate', ...M(...AP(26, 0)), P1 + 1.5);
  if (!up && m > 0) F.unsure('Attendance sheet: by row 3 as an IITB student told us, its look is made up', ...M(51.4, 17.1), G + 2.3);
  if (!up) F.unsure('Place of the hall in the building measured from film and roof picture, about 2 m', ...M(48, 18), G + 1.6);
};

// for js/missions.js: the attendance sheet on the side wall of LA 002 beside row 3, and the ways to it from the two west gates.
// The sheet itself is made up. up: how far from the sheet the stair, the upper door and the aisle still are
export const LA002 = (() => {
  const M = (u, w) => map(...MX(1)(u, w)),
    st = (p, q) => M(28.2 + 0.871 * p + 0.49 * q, 9.4 - 0.49 * p + 0.871 * q), // along the blue stair
    A = (r, t) => M(...AP(r, t)),
    foot = [],
    // foyer, stair, along the back wall, door, down the aisle, round the end of the stand
    tail = [st(-1, 1.25), st(8.4, 1.25), A(29, -15.5), A(26, -15.5), A(10.4, -15.5), A(10.1, -26), M(50.75, 19.4), M(50.6, 17.2)],
    len = (P) => P.reduce((s, p, i) => (i ? s + hypot(p[0] - P[i - 1][0], p[1] - P[i - 1][1]) : 0), 0),
    s = M(51.58, 17.1);
  foot.push(
    [
      [434.7, 247.8],
      [437.1, 262.8],
      [447.3, 271.5],
      [450.3, 271.5],
    ],
    [
      [438, 306.3],
      [438, 281.1],
      [448.2, 271.5],
      [450.3, 271.5],
    ],
  );
  return {
    sheet: { x: s[0], z: s[1], y: Y + G2, yaw: ((TURN - 90) * PI) / 180 },
    ways: foot.map((f) => [...f, ...tail]),
    up: { stair: len(tail) - 0.5, door: len(tail.slice(1)), aisle: len(tail.slice(3)) },
  };
})();

export default {
  pads: [
    { b: 40, y: Y, tight: true },
    { b: 41, y: 55.8, tight: true },
    { ring: [427, 266, 433, 266, 433, 284, 427, 284], y: 56.35, tight: true },
    { ring: [447, 266, 453, 266, 453, 284, 447, 284], y: 56.35, tight: true },
  ], // under the doors at the crossing: the footpath there arrives on the paving, not below it
  parts: [
    part('lhc1', NAME1, 40, -87, -1, 36, lhc1),
    part('lhcA', NAME1, 40, -56, -4, 34, atrium),
    part('lhcB', NAME1, 40, -26, -1, 30, lhc2),
    part('lh101', NAME1, 40, -28.4, -19.5, 19, lhHall(-1)),
    part('lh102', NAME1, 40, -28.4, 17.3, 19, lhHall(1)),
    part('shiru', CAFE, -1, 0, -0.5, 14, shiru),
    part('lhc3', NAME3, 41, 29, -1, 34, lhc3),
    part('la002', NAME3, 41, 40.5, 17.5, 18, laHall(1)),
    part('la202', NAME3, 41, 40.5, 17.5, 18, laHall(1, 1)),
    part('la001', NAME3, 41, 40.5, -18.5, 18, laHall(-1)),
  ],
  // roadside fences open here: west steps, north door, south doors and the tree court
  cuts: [
    ring([
      [-113, -9.5],
      [-105, -9.5],
      [-105, 2.2],
      [-113, 2.2],
    ]),
    ring([
      [-59, -36],
      [-51, -36],
      [-51, -30.9],
      [-59, -30.9],
    ]),
    ring([
      [-88.5, 30],
      [-84, 30],
      [-84, 37],
      [-88.5, 37],
    ]),
    ring([
      [-77, 29.7],
      [-61, 29.7],
      [-61, 37],
      [-77, 37],
    ]),
  ],
  // no trees here: west steps, north doors, the paved crossing, east steps, south doors. The tree court keeps only its one big tree
  clear: [
    ring([
      [-109, -10],
      [-102.5, -10],
      [-102.5, 3],
      [-109, 3],
    ]),
    ring([
      [-60, -33.5],
      [-51, -33.5],
      [-51, -30.5],
      [-60, -30.5],
    ]),
    ring([
      [-10.5, -10.5],
      [9.5, -10.5],
      [9.5, 9.5],
      [-10.5, 9.5],
    ]),
    ring([
      [51.8, -3],
      [55.5, -3],
      [55.5, 2],
      [51.8, 2],
    ]),
    ring([
      [-88.5, 29.4],
      [-84, 29.4],
      [-84, 33],
      [-88.5, 33],
    ]),
    ring([
      [-77.4, 1],
      [-60.5, 1],
      [-60.5, 8.4],
      [-77.4, 8.4],
    ]),
    ring([
      [-77.4, 15.8],
      [-60.5, 15.8],
      [-60.5, 30],
      [-77.4, 30],
    ]),
    ring([
      [-45, 8.9],
      [-8, 8.9],
      [-8, 23],
      [-19, 30],
      [-45, 30],
    ]),
    ring([
      [-105, 7],
      [-88, 7],
      [-88, 31.5],
      [-95, 31],
      [-101, 25],
      [-105, 16],
    ]),
  ],
};
