// The Computing Complex (new CSE building), the Gymkhana indoor courts, and honest notes on departments whose insides nobody could place.
import { D } from '../core.js';
import { addBlock } from '../inside.js';
const { sin, cos, atan2, hypot, PI, max, min, round, floor } = Math;
const oval = (u, v, a, b = a, n = 24, o = 0) =>
    Array.from({ length: n }, (_, i) => [u + a * cos(((i + o) / n) * 2 * PI), v + b * sin(((i + o) / n) * 2 * PI)]),
  rct = (a, b, c, d) => [
    [a, b],
    [c, b],
    [c, d],
    [a, d],
  ];
const area = (r) =>
    r.reduce((s, p, i) => {
      const q = r[(i + 1) % r.length];
      return s + p[0] * q[1] - q[0] * p[1];
    }, 0),
  out = (r) => (area(r) > 0 ? r : [...r].reverse());
const along = (F, a, b, f, y = 0) => {
  const L = hypot(b[0] - a[0], b[1] - a[1]);
  F.on((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, y, (atan2(b[1] - a[1], -(b[0] - a[0])) * 180) / PI);
  f(L);
  F.off();
};
// a closed volume with plain faces in one surface kind, parapet and roof; f(L,i) decorates a wall (u along it, v outwards)
function solid(F, ring, y0, y1, o = {}) {
  const R = out(ring),
    c = o.c || '#eceeed',
    pa = o.parapet ?? 0.9,
    k = o.k ?? 1;
  R.forEach((a, i) => {
    const b = R[(i + 1) % R.length],
      L = hypot(b[0] - a[0], b[1] - a[1]);
    if (L < 0.05) return;
    F.quad(
      [
        [a[0], y0, a[1]],
        [b[0], y0, b[1]],
        [b[0], y1 + pa, b[1]],
        [a[0], y1 + pa, a[1]],
      ],
      [(b[1] - a[1]) / L, 0, -(b[0] - a[0]) / L],
      c,
      k,
      (o.big ? [4, 2] : [1, 1]).reduce(
        (q, s, j) => q.map((p) => ((p[j] /= s), p)),
        [
          [0, y0],
          [L, y0],
          [L, y1 + pa],
          [0, y1 + pa],
        ],
      ),
    );
    if (pa) F.wallTop(a, b, y1, pa, o.top || '#f7f7f4');
    if (o.f) along(F, a, b, (L) => o.f(L, i));
  });
  F.deck(R, y1, { t: 0.02, c: o.roof || '#b9b4a8', k: 'concrete', walk: false, no: 'd' });
  if (y0 > 0.6) F.deck(R, y0 + 0.02, { t: 0.02, walk: false, no: 'u', under: o.under || '#d9d8d3' });
  addBlock({ ring: F.ring(R), holes: [], y0: F.h(y0), y1: F.h(y1 + pa), vol: true });
}

// ================= Computing Complex. It faces EAST, on to the straight road with the lecture halls. Outside and lobby from films NXvdoZGgfww (12:35 to 14:50, 1:02 to 1:32),
// vO5PQup0P-0 (0:47 to 1:07, 3:20 to 4:25) and QasnE4po8vw (0:50 to 2:40); outline, towers, drums and terraces from the satellite view (about 1 to 2 m exact). u east, v south
const spread = [1, 0, 2, 0, 0, 1, 1, 0, 2, 1, 0, 0, 2, 0, 1, 0, 1, 2, 0]; // fixed uneven list: 0 no window, 1 small square, 2 lying slot
const slots =
  (F, y0, y1, o = 0) =>
  (L) => {
    const n = floor((L - 0.6) / 2.4);
    let q = o;
    for (let y = y0 + 1.1; y < y1 - 0.7; y += 1.8)
      for (let j = 0; j < n; j++) {
        const k = spread[q++ % 19];
        if (!k) continue;
        const w = k > 1 ? 1.8 : 0.52,
          u = (j - (n - 1) / 2) * 2.4 + (k > 1 ? 0 : ((q % 3) - 1) * 0.6),
          h = 0.52;
        F.quad(
          [
            [u - w / 2, y, 0.03],
            [u + w / 2, y, 0.03],
            [u + w / 2, y + h, 0.03],
            [u - w / 2, y + h, 0.03],
          ],
          [0, 0, 1],
          '#262c30',
          5,
          [
            [0, 0],
            [w, 0],
            [w, h],
            [0, h],
          ],
        );
        F.detail(() => F.box(u, 0.08, y + h, w + 0.12, 0.06, 0.14, '#f8f8f6', { no: 'n' }));
      }
  };
// steel hand rail along u, sloping from (u0,y0) to (u1,y1), with an unseen stop
function hrail(F, u0, y0, u1, y1, v) {
  const n = max(1, round(Math.abs(u1 - u0) / 1.4)),
    c = '#b9bfc1';
  F.detail(() => {
    for (const [p, h] of [
      [0.88, 0.06],
      [0.5, 0.035],
    ]) {
      for (const s of [1, -1])
        F.quad(
          [
            [u0, y0 + p, v + s * 0.025],
            [u1, y1 + p, v + s * 0.025],
            [u1, y1 + p + h, v + s * 0.025],
            [u0, y0 + p + h, v + s * 0.025],
          ],
          [0, 0, s],
          c,
          5,
          [
            [0, 0],
            [2, 0],
            [2, h],
            [0, h],
          ],
        );
      F.quad(
        [
          [u0, y0 + p + h, v - 0.025],
          [u1, y1 + p + h, v - 0.025],
          [u1, y1 + p + h, v + 0.025],
          [u0, y0 + p + h, v + 0.025],
        ],
        [0, 1, 0],
        c,
        5,
        [
          [0, 0],
          [2, 0],
          [2, h],
          [0, h],
        ],
      );
    }
    for (let i = 0; i <= n; i++) F.box(u0 + ((u1 - u0) * i) / n, v, y0 + ((y1 - y0) * i) / n, 0.045, 0.92, 0.045, c, { k: 5, no: 'du' });
  });
  for (let i = 0; i < n; i++) {
    const a = y0 + ((y1 - y0) * i) / n,
      b = y0 + ((y1 - y0) * (i + 1)) / n;
    F.box(u0 + ((u1 - u0) * (i + 0.5)) / n, v, min(a, b) - 0.1, Math.abs(u1 - u0) / n, max(a, b) - min(a, b) + 1, 0.06, '#fff', {
      solid: true,
      no: 'udnsew',
    });
  }
}
function complex(F) {
  const T = '#eceeee',
    DK = '#262c30',
    CN = '#a9a59b',
    BL = '#121416',
    H = 21,
    M = 13.8,
    P0 = 2.4,
    G0 = 6.8,
    CL = 7,
    W0 = -18.5,
    E = 7.4,
    vN = -8.7,
    vS = 7.8,
    b0 = { c: T, parapet: 0, big: 1 };
  // --- volumes round the open lobby and its stair well
  solid(F, rct(W0, -25, E, vN), -1, M, b0);
  solid(F, rct(W0, vS, E, 27.5), -1, M, b0);
  solid(F, rct(W0, vN, -14.3, vS), -1, M, b0);
  solid(F, rct(-14.3, vN, -6, -4.4), -1, M, b0);
  solid(F, rct(-14.3, 4.4, -6, vS), -1, M, b0);
  solid(F, rct(-6, vN, E, vS), CL, M, { ...b0, under: '#e9e9e5' });
  // two glazed top storeys, set back, round the stair well
  const top = { ...b0, c: '#dfe3e3' };
  solid(F, rct(-14.5, -18.8, 5.8, -4.4), M, H, top);
  solid(F, rct(-14.5, 4.4, 5.8, 18.8), M, H, top);
  solid(F, rct(-6, -4.4, 5.8, 4.4), M, H, top);
  F.wall(-14.4, -4.4, -14.4, 4.4, { y: M, h: H - M, c: T });
  F.deck(rct(-14.5, -4.4, -6, 4.4), H, { t: 0.25, walk: false, c: '#b9b4a8', edge: T, under: '#f2f3f0' });
  for (const [a, b] of [
    [
      [-14.5, -18.8],
      [5.8, -18.8],
    ],
    [
      [5.8, -18.8],
      [5.8, 18.8],
    ],
    [
      [5.8, 18.8],
      [-14.5, 18.8],
    ],
    [
      [-14.5, 18.8],
      [-14.5, -18.8],
    ],
  ])
    along(F, a, b, (L) => {
      for (const y of [M + 0.5, M + 4.1])
        F.quad(
          [
            [-L / 2 + 0.3, y, 0.05],
            [L / 2 - 0.3, y, 0.05],
            [L / 2 - 0.3, y + 2.6, 0.05],
            [-L / 2 + 0.3, y + 2.6, 0.05],
          ],
          [0, 0, 1],
          DK,
          5,
          [
            [0, 0],
            [L, 0],
            [L, 2],
            [0, 2],
          ],
        );
      F.box(0, 0.2, H, L + 0.5, 0.5, 0.5, T);
      const n = round(L / 2.4);
      for (let i = 0; i <= n; i++) F.box((i / n - 0.5) * (L - 0.5), 0.1, M, 0.12, H - M, 0.16, '#f4f5f3', { no: 'nud' });
    });
  for (let v = -17.2; v <= 17.3; v += 1.72) F.box(-10.2, v, H + 0.05, 7.6, 0.34, 0.5, '#f3f4f1', { no: 'd' });
  // the outer faces: large lying white panels with a scatter of small deep windows
  along(F, [W0, -25], [E, -25], (L) => slots(F, 8, M, 3)(L - 3));
  along(F, [E, 27.5], [W0, 27.5], slots(F, 1.6, M, 5));
  along(F, [W0, 27.5], [W0, -25], slots(F, 10.2, M, 9));
  along(F, [E, vN], [E, vS], slots(F, CL + 0.2, 10, 1));
  const P = (a, h = 0.9) => F.rail(a, M, { style: 'wall', h, t: 0.2, c: '#f4f5f3' });
  P([
    [E - 0.1, -24.9],
    [W0 + 0.1, -24.9],
    [W0 + 0.1, 27.4],
    [12.7, 27.4],
    [12.7, 21.9],
  ]);
  P([
    [E - 0.1, -24.9],
    [E - 0.1, -20.2],
  ]);
  P([
    [E - 0.1, vN],
    [E - 0.1, -5.4],
  ]);
  P([
    [E - 0.1, 7.1],
    [E - 0.1, vS],
  ]);
  // two full-height towers with a cut corner each
  for (const [R, o] of [
    [
      [
        [E, -20.2],
        [15.2, -20.2],
        [17.8, -17.6],
        [17.8, vN],
        [E, vN],
      ],
      0,
    ],
    [
      [
        [E, vS],
        [17.9, vS],
        [17.9, 19.2],
        [15.3, 21.8],
        [E, 21.8],
      ],
      7,
    ],
  ])
    solid(F, R, -1, H + 0.6, {
      c: T,
      parapet: 0.7,
      big: 1,
      f: (L, i) => {
        if (L > 3) slots(F, 1.8, H, o + i * 4)(L);
      },
    });
  // --- very wide white steps from the road up to the landing, low side walls, steel rails, mesh canopy on round concrete columns
  F.deck(
    [
      [17.5, -27],
      [22, -27],
      [23.3, -8],
      [23.5, 10],
      [23.8, 27.4],
      [17.5, 27.4],
    ],
    0.19,
    { t: 0.7, k: 'paver', c: '#c7a79c', edge: '#a89a92' },
  );
  F.paved?.(17.5, -27, 23.6, 27.4);
  F.stair(18.15, -0.45, 'W', 16.5, 4.95, 0.19, P0, { k: 'stone', c: '#eceeea', rise: 0.16, foot: 1.2 });
  F.slab(E, vN, 13.24, vS, P0, { t: 3.3, k: 'stone', c: '#e2e3df', edge: '#e2e3df' });
  for (const v of [vN - 0.12, vS + 0.12]) F.box(18.9, v, -0.6, 2.2, 1.65, 0.34, T, { k: 1, solid: true, no: 'd' });
  for (const v of [-8.35, -3.3, -2.8, 1.9, 2.4, 7.45]) hrail(F, 18.1, 0.19, 13.2, P0, v);
  for (const v of [-8.46, -3.05, 2.15, 7.56]) {
    F.col(18.75, v, -0.3, 7.1, { w: 0.52, round: true, c: CN, k: 'concrete' });
    F.col(13.0, v, P0, 4.45, { w: 0.52, round: true, c: CN, k: 'concrete' });
  }
  F.deck(rct(12.7, vN + 0.05, 19.1, vS - 0.05), 6.98, {
    t: 0.13,
    k: 'mesh',
    c: '#8d9294',
    under: '#8d9294',
    edge: '#7f8587',
    walk: false,
    kb: 'mesh',
  });
  for (const v of [-8.46, -3.05, 2.15, 7.56]) F.box(15.9, v, 6.66, 6.3, 0.2, 0.12, '#8d9294', { k: 5 });
  // curved balcony between the towers on one round column, ribs under it
  {
    const cv = 0.85,
      a = 6.35,
      d = 7.4,
      A = [];
    for (let i = 0; i <= 16; i++) A.push([E + d * sin((i / 16) * PI), cv - a * cos((i / 16) * PI)]);
    F.col(12, cv, P0, 7.6, { w: 0.85, round: true, c: CN, k: 'concrete' });
    for (const y of [10.4, M + 0.02]) {
      F.deck(A, y, { t: 0.32, walk: false, c: '#d5d4cf', edge: T, under: '#dcdcd8' });
      for (let i = 0; i < 16; i++)
        along(F, A[i], A[i + 1], (L) => {
          F.box(0, -0.06, y, L + 0.06, 1.05, 0.16, T, { k: 1, no: 'd' });
          if (i % 2) F.box(0, 0.035, y + 0.45, L * 0.62, 0.24, 0.02, '#6f7577', { no: 'n' });
        });
    }
    for (let v = -4.9; v < 6.8; v += 0.78) {
      const w = d * Math.sqrt(max(0, 1 - ((v - cv) / a) ** 2)) - 0.15;
      if (w > 0.4) F.box(E + w / 2, v, 9.8, w, 0.3, 0.16, '#e6e7e3', { no: 'uw' });
    }
    F.quad(
      [
        [E + 0.06, 10.5, cv - 5.6],
        [E + 0.06, 10.5, cv + 5.6],
        [E + 0.06, 13.1, cv + 5.6],
        [E + 0.06, 13.1, cv - 5.6],
      ],
      [1, 0, 0],
      DK,
      5,
      [
        [0, 0],
        [11, 0],
        [11, 2.6],
        [0, 2.6],
      ],
    );
  }
  // --- dark glass front in three bays with the open door in the middle one
  {
    const D = -1.4;
    for (const [a, b] of [
      [vN, D - 1.05],
      [D + 1.05, vS],
    ])
      F.pane(E - 0.1, a, E - 0.1, b, P0, CL - P0);
    F.pane(E - 0.1, D - 1.05, E - 0.1, D + 1.05, P0 + 2.5, CL - P0 - 2.5, { thru: true });
    for (const v of [-8.55, -3.35, 1.95, 7.65]) F.box(E - 0.1, v, P0, 0.34, CL - P0, 0.3, '#d9dad6', { no: 'ud' });
    F.detail(() => {
      for (let i = 1; i < 11; i++) {
        const v = vN + i * 1.5;
        if (Math.abs(v - D) > 1.1) F.box(E - 0.1, v, P0, 0.08, CL - P0, 0.07, BL, { k: 5, no: 'ud' });
      }
      for (const v of [D - 1.05, D + 1.05]) F.box(E - 0.1, v, P0, 0.1, CL - P0, 0.09, BL, { k: 5, no: 'ud' });
      for (const y of [P0 + 2.5, CL - 0.1]) F.box(E - 0.1, -0.45, y, 0.08, 0.09, 16.4, BL, { k: 5, no: 'ns' });
      for (const [a, b] of [
        [vN, D - 1.05],
        [D + 1.05, vS],
      ])
        F.box(E - 0.1, (a + b) / 2, P0, 0.08, 0.1, b - a, BL, { k: 5, no: 'nsd' });
    });
  }
  // --- lobby: polished grey-green stone, glass rooms with black frames on both sides, black armchairs, name board, counter
  const FL = { t: 3.3, k: 'tile', c: '#b7b7a3' };
  F.slab(-6, vN, E, vS, P0, FL);
  F.slab(-14.3, -4.4, -5.98, 4.4, P0, FL);
  for (const [v0, v1] of [
    [vN, -5.1],
    [4.3, vS],
  ]) {
    const g = v0 < 0 ? v1 : v0;
    F.pane(0.7, g, E - 0.2, g, P0, 3.3);
    F.pane(0.7, v0, 0.7, v1, P0, 3.3);
    F.box((E + 0.5) / 2, g, P0 + 3.3, E - 0.7, CL - P0 - 3.3, 0.12, '#e9e9e5', { block: true });
    F.box(0.7, (v0 + v1) / 2, P0 + 3.3, 0.12, CL - P0 - 3.3, v1 - v0, '#e9e9e5', { block: true });
    F.detail(() => {
      for (let i = 0; i <= 5; i++) F.box(0.7 + i * 1.3, g, P0, 0.07, 3.3, 0.09, BL, { k: 5, no: 'ud' });
      for (let i = 0; i <= 2; i++) F.box(0.7, v0 + ((v1 - v0) * i) / 2, P0, 0.09, 3.3, 0.07, BL, { k: 5, no: 'ud' });
      for (const y of [0, 2.2, 3.22]) F.box(3.95, g, P0 + y, 6.5, 0.08, 0.09, BL, { k: 5, no: 'ew' });
    });
  }
  for (const [u, v, w] of [
    [2, -3.7, 1],
    [2, 2.9, 0],
    [-4.7, -3.7, 0],
    [-4.7, 3.7, 1],
  ]) {
    F.col(u, v, P0, CL - P0, { w: 0.66, round: true, c: '#b5b1a7', k: 'concrete' });
    if (w)
      F.detail(() => {
        for (let i = 0; i < 12; i++) {
          const a = ((i + 0.5) / 12) * 2 * PI;
          F.box(u + 0.325 * cos(a), v + 0.325 * sin(a), P0 + 0.5, 0.02, 2, 0.178, i % 3 ? '#e8762c' : '#f5f3ee', {
            rot: (-a * 180) / PI,
            no: 'w',
          });
        }
        for (const t of [0, 180])
          F.sign('1\n0\n1\n1\n0\n1', u, v + (t ? -0.35 : 0.35), P0 + 0.8, 0.2, 1.2, t, { bg: '#e8762c', board: false });
      });
  }
  const arm = (u, v, d) => {
    F.on(u, v, P0, d);
    const c = '#1d1e20',
      k = { k: 'cloth' };
    F.detail(() => {
      F.box(0, 0.03, 0.1, 0.6, 0.3, 0.62, c, k);
      F.box(0, -0.3, 0.1, 0.82, 0.72, 0.16, c, k);
      for (const s of [-1, 1]) F.box(s * 0.36, 0.04, 0.1, 0.13, 0.48, 0.66, c, k);
    });
    F.box(0, 0, 0, 0.84, 0.8, 0.8, c, { solid: true, no: 'udnsew' });
    F.off();
  };
  for (const u of [3.6, 4.7, 5.8]) {
    arm(u, -4.45, 'S');
    arm(u, 3.65, 'N');
  }
  F.sign('कंप्यूटिंग कॉम्प्लेक्स\nCOMPUTING COMPLEX', -3.6, vN + 0.06, P0 + 2, 2.7, 0.86, 'S', { bg: '#17191b' });
  F.detail(() => {
    for (const u of [-4.5, -3.6, -2.7]) F.box(u, vN + 0.04, P0 + 1.05, 0.8, 0.78, 0.03, '#22262a', { no: 'n' });
  });
  F.box(-0.6, vN + 0.05, P0, 1.05, 2.15, 0.08, '#6b432a', { k: 'wood', no: 'nd' });
  F.box(-5.55, -7.9, P0, 0.42, 0.7, 0.42, '#e2b81f', { solid: true, no: 'd' });
  F.box(-3.4, 6.9, P0, 2.6, 1.05, 0.6, '#dcdcd6', { solid: true, no: 'd', ct: '#8d8f8c' });
  for (const u of [-4, -0.4, 3.2, 6.2]) for (const v of [-2, 2]) F.tube(u, v, CL - 0.03, 'E', { p: 1.3 });
  for (const v of [-6.9, 6.1]) F.tube(3.8, v, CL - 0.03, 'E', { p: 0.9 });
  // one long straight stair between solid white parapets with grey stone tops, up to a gallery; coffered concrete under the roof light far above
  {
    const u0 = -3.4,
      L = 8,
      u1 = u0 - L,
      h = G0 - P0,
      y = (f, d) => P0 + h * f + d,
      U = (f) => u0 - L * f;
    F.stair(u0, 0, 'W', 2.6, L, P0, G0, { k: 'stone', c: '#a9ada8' });
    for (const s of [-1, 1]) {
      const v = s * 1.39,
        q = (e, n, lo) =>
          F.quad(
            [
              [u0, lo ? P0 : y(0, -0.05), v + e],
              [u1, lo ? P0 : y(1, -0.05), v + e],
              [u1, y(1, 1), v + e],
              [u0, y(0, 1), v + e],
            ],
            [0, 0, n],
            '#f3f4f1',
            0,
            [
              [0, 0],
              [L, 0],
              [L, 2],
              [0, 1],
            ],
          );
      q(0.09, 1, s > 0);
      q(-0.09, -1, s < 0);
      F.quad(
        [
          [u0, y(0, 1), v - 0.13],
          [u1, y(1, 1), v - 0.13],
          [u1, y(1, 1), v + 0.13],
          [u0, y(0, 1), v + 0.13],
        ],
        [0.4, 0.9, 0],
        '#7f8583',
        5,
        [
          [0, 0],
          [L, 0],
          [L, 0.3],
          [0, 0.3],
        ],
      );
      F.box(u0, v, P0, 0.04, 1, 0.18, '#f3f4f1', { no: 'dw' });
      for (let i = 0; i < 8; i++)
        F.box(U((i + 0.5) / 8), v, y(i / 8, -0.3), L / 8, h / 8 + 1.3, 0.17, '#fff', { solid: true, no: 'udnsew' });
    }
    F.slab(-14.3, -4.4, u1 + 0.04, 4.4, G0, { t: 0.35, k: 'tile', c: '#b7b7a3', edge: T });
    for (const s of [-1, 1])
      F.rail(
        [
          [u1, s * 1.3],
          [u1, s * 4.4],
        ],
        G0,
        { style: 'wall', h: 1.02, t: 0.16, c: '#f3f4f1' },
      );
    for (const v of [-2.6, 2.6]) F.box(-14.22, v, G0, 0.1, 2.2, 1.1, '#6b432a', { k: 'wood', no: 'wd' });
    for (const y of [10.4, M + 0.02, 17.6])
      for (const s of [-1, 1]) {
        F.slab(-14.3, s * 4.4, -6, s * 3.75, y, { t: 0.3, walk: false, c: '#d9dad6', edge: '#eceeea', under: '#e6e6e2' });
        F.box(-10.15, s * 3.8, y, 8.3, 1, 0.12, '#f3f4f1');
        F.quad(
          [
            [-13.9, y + 0.05, s * 4.37],
            [-6.4, y + 0.05, s * 4.37],
            [-6.4, y + 2.5, s * 4.37],
            [-13.9, y + 2.5, s * 4.37],
          ],
          [0, 0, -s],
          '#4b5254',
          0,
          [
            [0, 0],
            [7, 0],
            [7, 2],
            [0, 2],
          ],
        );
      }
    for (let i = 0; i <= 4; i++) {
      F.box(-14.3 + i * 2.075, 0, H - 1.15, 0.22, 0.9, 8.8, '#b5b2a8', { k: 'concrete', no: 'u' });
      F.box(-10.15, -4.4 + i * 2.2, H - 1.15, 8.3, 0.9, 0.22, '#b5b2a8', { k: 'concrete', no: 'u' });
    }
    F.box(-10.15, 0, H - 0.3, 5, 0.03, 4.2, '#f6f8f6', { k: 'lamp', no: 'u' });
    for (const y of [5.8, 10, 14.5, 19]) F.glow(-9.8, 0, y, 10, 1.2);
    F.tube(-12.9, -2.8, G0 - 0.38, 'N', { p: 0.6 });
    F.tube(-12.9, 2.8, G0 - 0.38, 'N', { p: 0.6 });
  }
  // --- half-round stair drums of glass brick on both roof terraces, red-brown beams over the west terrace
  for (const [u, s] of [
    [-2.7, 1],
    [-3.2, -1],
  ]) {
    const R = [];
    for (let i = 0; i <= 12; i++) R.push([u + 3.6 * cos((i / 12) * PI), s * (18.8 + 3.6 * sin((i / 12) * PI))]);
    solid(F, R, M, H - 1.6, { c: '#cfd9d8', parapet: 0.3, k: 5 });
  }
  for (let v = -23.6; v <= 20; v += 1.95) F.box(-16.5, v, M + 3.1, 4.6, 0.34, 0.2, '#8a4b33', { k: 5 });
  for (const u of [-18.2, -14.75]) {
    F.box(u, -1.8, M + 2.9, 0.2, 0.24, 44.4, '#8a4b33', { k: 5 });
    if (u < -15) for (let v = -23.6; v < 21; v += 6.3) F.box(u, v, M, 0.24, 2.95, 0.24, '#f4f4f1', { no: 'ud' });
  }
  // --- terraces in zigzag stepping down to the west, round tiled drum in the south-west
  const zig = (u, d, v0, v1) => {
      const Q = [[-18.4, v0]],
        n = round((v1 - v0) / 5.1),
        s = (v1 - v0) / n;
      for (let k = 0; k < n; k++) Q.push([u, v0 + k * s], [u + d, v0 + (k + 0.5) * s]);
      Q.push([u, v1], [-18.4, v1]);
      return Q;
    },
    sl = (y) => (L) => {
      if (L > 2.6 && L < 5)
        F.quad(
          [
            [-0.95, y, 0.03],
            [0.95, y, 0.03],
            [0.95, y + 0.62, 0.03],
            [-0.95, y + 0.62, 0.03],
          ],
          [0, 0, 1],
          DK,
          5,
          [
            [0, 0],
            [2, 0],
            [2, 0.6],
            [0, 0.6],
          ],
        );
    };
  solid(F, zig(-23.6, 2.5, -22, 26), -1, 10.2, { c: T, parapet: 0.6, big: 1, f: sl(8.4) });
  solid(F, zig(-29.6, 2.8, -14, 23), -1, 6.6, { c: T, parapet: 0.6, big: 1, f: sl(4.8) });
  solid(F, zig(-37.8, 2.8, -8.8, 3.4), -1, 3.2, { c: T, parapet: 0.5, big: 1, f: sl(1.3) });
  solid(F, oval(-33.4, 23.3, 6.2, 6.2, 24), -1, 10.4, { c: '#dfe1de', parapet: 0.7, roof: '#d4cdbf' });
  // --- north side: tall round tower, red ramp and five grey steps to a dark glass side door, tiled half dome under the trees
  solid(F, oval(-5.65, -27.6, 4, 4, 20), -1, 20, {
    c: T,
    parapet: 1.3,
    roof: '#5b5f60',
    f: (L, i) => {
      if (i % 4 === 2) for (let y = 2.6; y < 19; y += 2.3) F.box(0, 0.0, y, 0.5, 0.55, 0.06, DK, { k: 5, no: 'n' });
    },
  });
  F.sign('CSE', -8.9, -31.1, 1.5, 0.5, 0.4, 235, { bg: '#1f55a5' });
  {
    const y = 0.95,
      R = '#8e2f2a';
    F.stair(-26.5, -26.4, 'E', 2.3, 12.3, 0.12, y, { rise: 0.045, k: 'rock', c: R, foot: 0.9 });
    F.slab(-14.24, -27.55, -9.9, -25, y, { t: 1.6, k: 'rock', c: R, edge: '#8b8a86' });
    F.stair(-12.1, -28.95, 'S', 2.2, 1.44, 0.15, y, { k: 'stone', c: '#a3a39e', foot: 0.8 });
    hrail(F, -26.5, 0.12, -14.2, y, -27.45);
    hrail(F, -14.2, y, -13.25, y, -27.45);
    hrail(F, -10.95, y, -9.95, y, -27.45);
    F.box(-12.1, -25.04, y, 2.1, 2.5, 0.1, DK, { k: 5, no: 'sd' });
    F.detail(() => {
      for (const u of [-13.15, -12.1, -11.05]) F.box(u, -25.1, y, 0.07, 2.5, 0.1, BL, { no: 'ud' });
      F.box(-12.1, -25.1, y + 2.5, 2.2, 0.08, 0.12, BL);
    });
    F.quad(
      [
        [-24.6, -0.3, -25.05],
        [-19, -0.3, -25.05],
        [-19, 3, -25.05],
        [-24.6, 1.1, -25.05],
      ],
      [0, 0, -1],
      CN,
      3,
      [
        [0, 0],
        [5.6, 0],
        [5.6, 3.3],
        [0, 1.4],
      ],
    );
    F.quad(
      [
        [-24.6, 1.1, -25.05],
        [-19, 3, -25.05],
        [-19, 3, -22.1],
        [-24.6, 1.1, -22.1],
      ],
      [-0.32, 0.95, 0],
      CN,
      3,
      [
        [0, 0],
        [5.9, 0],
        [5.9, 3],
        [0, 3],
      ],
    );
    F.quad(
      [
        [-24.6, -0.3, -22.1],
        [-24.6, -0.3, -25.05],
        [-24.6, 1.1, -25.05],
        [-24.6, 1.1, -22.1],
      ],
      [-1, 0, 0],
      CN,
      3,
      [
        [0, 0],
        [3, 0],
        [3, 1.4],
        [0, 1.4],
      ],
    );
    F.box(-21.8, -23.5, -0.3, 5.6, 2.4, 2.9, CN, { solid: true, block: true, no: 'udnsew' });
  }
  {
    const u = -36,
      v = -15.9,
      r = 4.5,
      h = 4.3,
      n = 16,
      m = 6;
    for (let j = 0; j < m; j++)
      for (let i = 0; i < n; i++) {
        const p = (i, j) => {
            const a = (i / n) * 2 * PI,
              b = ((j / m) * PI) / 2;
            return [u + r * cos(b) * cos(a), h * sin(b) - 0.1, v + r * cos(b) * sin(a)];
          },
          a = ((i + 0.5) / n) * 2 * PI,
          b = (((j + 0.5) / m) * PI) / 2;
        F.quad([p(i, j), p(i + 1, j), p(i + 1, j + 1), p(i, j + 1)], [cos(b) * cos(a), sin(b), cos(b) * sin(a)], '#8f9492', 1, [
          [i * 1.2, j * 1.2],
          [i * 1.2 + 1.2, j * 1.2],
          [i * 1.2 + 1.2, j * 1.2 + 1.2],
          [i * 1.2, j * 1.2 + 1.2],
        ]);
      }
    for (const [q, y] of [
      [4.45, 1.6],
      [3.7, 3],
    ])
      addBlock({ ring: F.ring(oval(u, v, q, q, 12)), holes: [], y0: F.h(-1), y1: F.h(y), vol: true });
  }
  solid(F, oval(-29.8, -23.4, 1.3, 1.3, 10), -0.4, 0.55, { c: '#b3aea2', parapet: 0, k: 3, roof: '#5b4a38' });
  F.col(-29.8, -23.4, 0.5, 2.6, { w: 0.24, round: true, c: '#6d5844' });
  F.plant(-29.8, -23.4, 2.4, { h: 3, r: 1.8, pot: false });
  // --- south-east corner by the road: upper floors on round columns, concrete wall with a glazed band and a steel rail, red box and pipes at the foot of the tower
  solid(F, rct(E, 21.8, 12.8, 27.5), 4.4, M, { ...b0, under: '#d5d4cf' });
  along(F, [12.8, 21.8], [12.8, 27.5], slots(F, 4.6, M, 2));
  along(F, [12.8, 27.5], [E, 27.5], slots(F, 4.6, M, 8));
  solid(F, rct(E, 21.8, 10.6, 27.2), -1, 4.4, { c: CN, parapet: 0, k: 3 });
  for (const [a, b] of [
    [
      [10.6, 21.8],
      [10.6, 27.2],
    ],
    [
      [10.6, 27.2],
      [E, 27.2],
    ],
  ])
    along(F, a, b, (L) =>
      F.quad(
        [
          [-L / 2 + 0.2, 1.9, 0.04],
          [L / 2 - 0.2, 1.9, 0.04],
          [L / 2 - 0.2, 3.7, 0.04],
          [-L / 2 + 0.2, 3.7, 0.04],
        ],
        [0, 0, 1],
        DK,
        5,
        [
          [0, 0],
          [L, 0],
          [L, 2],
          [0, 2],
        ],
      ),
    );
  for (const v of [22.6, 26.9]) F.col(12.3, v, -0.5, 4.9, { w: 0.55, round: true, c: CN, k: 'concrete' });
  F.wall(16.9, 21.9, 16.9, 27.4, { y: -0.6, h: 1.5, t: 0.24, c: CN, k: 'concrete' });
  F.rail(
    [
      [16.9, 21.9],
      [16.9, 27.4],
    ],
    0.9,
    { style: 'pipe', h: 0.8, c: '#b9bfc1' },
  );
  F.box(18.12, 15.6, 0.9, 0.36, 1, 0.8, '#6e1f22', { solid: true });
  F.detail(() => {
    for (const v of [17, 17.3, 17.6]) F.box(18.02, v, 0.19, 0.09, 3.4, 0.09, '#9aa1a3', { k: 5, no: 'd' });
    F.box(18.02, 17.3, 1.1, 0.1, 0.09, 1.4, '#9aa1a3', { k: 5 });
  });
  // bridge with mesh sides to KReSIT
  F.slab(4.9, 27.4, 7.3, 34.75, 8.3, { t: 0.3, walk: false, c: '#9a9f9e', edge: '#cfd2d0', under: '#d8d8d4' });
  F.slab(4.8, 27.4, 7.4, 34.75, 11.2, { t: 0.16, walk: false, c: '#9aa0a0', edge: '#cfd2d0', under: '#e2e2de' });
  for (const u of [4.95, 7.25]) {
    F.sheer([u, 27.5], [u, 34.7], 8.3, 2.75, '#7f8a8c', 'mesh');
    for (const v of [27.6, 31.1, 34.6]) F.box(u, v, 8.3, 0.1, 2.75, 0.1, '#8c979a', { k: 5, no: 'ud' });
  }
  F.unsure('Computing Complex: lobby and stair were filmed, their place behind this front is inferred', 4.6, -1.4, P0 + 1.6);
  F.unsure('Computing Complex: rooms, labs and library were filmed, places unknown: shut', -13.6, 0, G0 + 1.6);
  F.unsure('Side ramp, round tower and half dome were filmed; their exact places are inferred', -16, -28.6, 1.6);
  F.unsure('Computing Complex: red steps by a tiled wall were filmed, place unknown, not built', -24, -27.9, 1.6);
  F.unsure('Computing Complex: heights of terraces, drum and dome are estimates from above', 21.5, -14, 1.7);
  F.person(11.2, 4.6, P0, 'N', 'b', { hub: [11.6, 4.1] });
  F.person(12, 3.7, P0, 250, 'g', { hub: [11.6, 4.1] });
  F.entrance(18.3, -0.45, 'E', 4);
  F.arrive('CSE New Building', 22.8, -0.6, 0.19, 'W');
}

// ================= Gymkhana indoor courts: three long barrel halls side by side, a shorter one for kho-kho and a long low shed with turf in the west. Film HnOHFpASnmY, 1:39 to 4:29; roofs and widths from the satellite view
const E0 = 6.4;
function barrel(F, u0, u1, v0, v1, eave, rise) {
  const n = 10,
    w = u1 - u0,
    m = (u0 + u1) / 2,
    P = (j) => {
      const t = (j / n) * PI;
      return [m - (cos(t) * w) / 2, eave + sin(t) * rise];
    },
    dv = (v1 - v0) / round((v1 - v0) / 5.6);
  const strip = (j, a, b, c, k, d, s) => {
    const [p, yp] = P(j),
      [q, yq] = P(j + 1),
      t = ((j + 0.5) / n) * PI,
      l = hypot(q - p, yq - yp);
    F.quad(
      [
        [p, yp + d, a],
        [q, yq + d, a],
        [q, yq + d, b],
        [p, yp + d, b],
      ],
      [((-cos(t) * rise) / w) * 2 * s, sin(t) * s, 0],
      c,
      k,
      [
        [0, 0],
        [0, l],
        [b - a, l],
        [b - a, 0],
      ],
    );
  };
  for (let j = 0; j < n; j++) {
    const [a, ya] = P(j),
      [b, yb] = P(j + 1);
    strip(j, v0, v1, '#8f8a84', 17, 0.06, 1);
    strip(j, v0, v1, '#b9bab6', 17, 0, -1);
    if (j && j < n - 1)
      for (let v = v0 + dv / 2; v < v1; v += dv) {
        strip(j, v - 0.6, v + 0.6, '#6fa9a6', 5, 0.08, 1);
        strip(j, v - 0.6, v + 0.6, '#9fd0cb', 9, -0.03, -1);
      } // teal-tinted clear strips run up the curve, across the hall
    for (const [v, s] of [
      [v0, -1],
      [v1, 1],
    ])
      for (const q of [0, -0.12])
        F.quad(
          [
            [a, eave, v + q * s],
            [b, eave, v + q * s],
            [b, yb, v + q * s],
            [a, ya, v + q * s],
          ],
          [0, 0, q ? -s : s],
          '#d9d5c6',
          17,
          [
            [a, 0],
            [b, 0],
            [b, yb - eave],
            [a, ya - eave],
          ],
        );
  }
  F.detail(() => {
    for (let v = v0 + dv; v < v1 - 1; v += dv * 2)
      for (let j = 0; j < n; j++) {
        const [a, ya] = P(j),
          [b, yb] = P(j + 1);
        for (const s of [1, -1])
          F.quad(
            [
              [a, ya - 0.05, v],
              [b, yb - 0.05, v],
              [b, yb - 0.75, v],
              [a, ya - 0.75, v],
            ],
            [0, 0, s],
            '#c9cecd',
            12,
            [
              [0, 0],
              [2, 0],
              [2, 0.7],
              [0, 0.7],
            ],
          );
      }
  });
  for (let v = v0 + 4; v < v1; v += 8) for (const q of [0.25, 0.75]) F.glow(u0 + w * q, v, eave, 11, 0.55);
}
const ln = (F, a, b, c, d, y, col = '#f2efe6', w = 0.07) =>
    F.box((a + c) / 2, (b + d) / 2, y, Math.abs(c - a) + w, 0.008, Math.abs(d - b) + w, col, { no: 'nsewd' }),
  frame = (F, a, b, c, d, y, col) => {
    ln(F, a, b, c, b, y, col);
    ln(F, a, d, c, d, y, col);
    ln(F, a, b, a, d, y, col);
    ln(F, c, b, c, d, y, col);
  };
// a stout concrete column with a curved bracket on both sides
const post = (F, u, v, g, h, c) => {
  F.col(u, v, g, h, { w: 0.8, c, k: 'concrete' });
  for (const s of [-1, 1])
    for (const [e, d] of [
      [0.55, 1.5],
      [0.95, 0.75],
      [1.4, 0.3],
    ])
      F.box(u + s * (0.4 + e / 2), v, g + h - d, e, d, 0.5, c, { k: 'concrete', no: s > 0 ? 'w' : 'e' });
};
function courts(F) {
  const g = 0.3,
    N = -54,
    CR = '#e4dcc6',
    CO = '#a7a297',
    U = [-43.2, -16.5, 9.7, 43.1],
    wo = { y: -1, h: E0 + 1, t: 0.24, c: CR, k: 'sheet' },
    FR = '#8e9698';
  F.slab(U[0] - 0.3, N - 0.3, U[3] + 0.3, 0.3, g, { t: 1.3, k: 'concrete', c: '#9d9a92' });
  // outer walls: low window bands, pale sheet above; one wide door per hall in the south
  for (let i = 0; i < 3; i++) {
    const m = (U[i] + U[i + 1]) / 2;
    barrel(F, U[i], U[i + 1], N, 0, E0, 4.6);
    F.windows(U[i], 0, U[i + 1], 0, {
      ...wo,
      bay: 6.4,
      gap: 1,
      sill: 2.2,
      head: 4.2,
      frame: FR,
      doors: [{ at: m - U[i], w: 3.4, h: 3.8 }],
    });
    F.windows(U[i + 1], N, U[i], N, { ...wo, bay: 6.4, gap: 1, sill: 2.2, head: 4.2, frame: FR });
    F.box(m, 1.6, 3.3, 5, 0.14, 2.6, '#8f8a84', { k: 17 });
  }
  F.windows(U[0], N, U[0], 0, { ...wo, bay: 7.7, gap: 1.4, sill: 3.6, head: 6.7, frame: FR });
  F.windows(U[3], 0, U[3], N, { ...wo, bay: 7.7, gap: 1.4, sill: 3.6, head: 6.7, frame: FR });
  // concrete columns with curved brackets between the halls: free between the two basketball bays, a net towards volleyball
  for (const i of [1, 2]) {
    for (const v of i === 1 ? [-0.5, -8.9, -17.4, -25.9, -34.4, N + 0.5] : [-0.5, -8.9, -17.4, -25.9, -34.4, -43.9, N + 0.5])
      post(F, U[i], v, g, E0 - g, CO);
    F.box(U[i], N / 2, E0 - 0.35, 0.7, 0.6, -N, CO, { k: 'concrete' });
  }
  F.sheer([U[2], -7], [U[2], N + 7], g, E0 - g - 0.5, '#3f5a4c', 'mesh', { solid: true });
  // two bays share one green floor: basketball with pink keys and blue hoop stands; at the north end blue mats with a red border and a padded wall
  F.box((U[0] + U[2]) / 2, N / 2, g, U[2] - U[0] - 1.6, 0.02, -N - 1.2, '#6aa583', { k: 0, no: 'd' });
  for (const m of [-30, -3.4]) {
    const v0 = -34.5,
      v1 = -6.5,
      c = (v0 + v1) / 2;
    frame(F, m - 7.5, v0, m + 7.5, v1, g + 0.03);
    ln(F, m - 7.5, c, m + 7.5, c, g + 0.036);
    F.deck(oval(m, c, 1.8, 1.8, 20), g + 0.03, { t: 0.012, walk: false, no: 'd', k: 0, c: '#c9476b' });
    for (const s of [-1, 1]) {
      const e = c + s * 14;
      F.box(m, e - s * 2.9, g + 0.02, 4.9, 0.012, 5.8, '#c9476b', { no: 'd' });
      frame(F, m - 2.45, min(e, e - s * 5.8), m + 2.45, max(e, e - s * 5.8), g + 0.036);
      F.detail(() => {
        for (let k = 0; k < 14; k++) {
          const a = ((k + 0.5) / 14) * PI;
          F.box(m + 6.75 * cos(a), e - s * (1.6 + 6.75 * sin(a)), g + 0.03, 0.07, 0.008, 1.5, '#f2efe6', {
            rot: s * (90 - ((k + 0.5) / 14) * 180) + 90,
            no: 'nsewd',
          });
        }
      });
      F.box(m, e + s * 1.7, g, 1.5, 1.1, 2, '#2145b0', { k: 'cloth', solid: true, no: 'd' });
      F.box(m, e + s * 0.9, g + 1, 0.24, 2.5, 0.24, '#eef0f1', { k: 5 });
      F.box(m, e + s * 0.2, g + 3.3, 0.2, 0.2, 1.7, '#eef0f1', { k: 5 });
      F.box(m, e - s * 0.7, g + 2.9, 1.8, 1.05, 0.05, '#eef4f5', { k: 5 });
      F.box(m, e - s * 1.0, g + 3.05, 0.45, 0.04, 0.45, '#e0561f', { k: 5 });
    }
  }
  {
    const m = U[1],
      v = -46.6;
    F.box(m, v, g + 0.02, 14, 0.05, 12, '#c8433d', { k: 'cloth', no: 'd' });
    F.box(m, v + 0.2, g + 0.045, 11.8, 0.05, 9.6, '#2a62c4', { k: 'cloth', no: 'd' });
    F.slab(m - 7, v - 6, m + 7, v + 6, g + 0.06, { t: 0.03, k: 'cloth', c: '#2a62c4', no: 'udnsew' });
    for (let i = 0; i < 13; i++)
      F.box(m - 8.1 + i * 1.35, N + 0.42, g, 1.3, 1.25, 0.28, '#c8433d', {
        k: 'cloth',
        solid: true,
        no: 'dn',
        cs: i % 4 === 1 || i % 7 === 3 ? '#2a4fae' : '#c8433d',
        ct: '#a83a35',
      });
  }
  // the widest bay: terracotta volleyball courts on teal, referee chair beside the net
  {
    const m = (U[2] + U[3]) / 2;
    F.box(m, N / 2, g, U[3] - U[2] - 1.6, 0.02, -N - 1.2, '#56a89c', { k: 0, no: 'd' });
    for (const v of [-14.5, -39.5]) {
      F.box(m, v, g + 0.02, 18, 0.012, 9, '#c8694c', { no: 'd' });
      frame(F, m - 9, v - 4.5, m + 9, v + 4.5, g + 0.036);
      for (const q of [-3, 0, 3]) ln(F, m + q, v - 4.5, m + q, v + 4.5, g + 0.036);
      for (const s of [-5.3, 5.3]) F.box(m, v + s, g, 0.1, 2.5, 0.1, '#3a66b8', { k: 5, solid: true });
      F.sheer([m, v - 5.2], [m, v + 5.2], g + 1.45, 1, '#22282b', 'mesh', { solid: true });
      F.box(m, v, g + 2.42, 0.05, 0.07, 10.4, '#f4f4f0');
      F.detail(() => {
        for (const x of [-0.35, 0.35]) for (const z of [0, 0.7]) F.box(m + x, v + 6 + z, g, 0.05, 1.6, 0.05, '#2f5fa8', { k: 5 });
        F.box(m, v + 6.35, g + 1.6, 0.8, 0.06, 0.8, '#2f5fa8', { k: 5 });
        for (const y of [0.4, 0.8, 1.2]) F.box(m, v + 6, g + y, 0.7, 0.04, 0.05, '#2f5fa8', { k: 5 });
      });
      F.box(m, v + 6.35, g, 0.8, 1.6, 0.8, '#fff', { solid: true, no: 'udnsew' });
    }
  }
  // kho-kho hall: teal floor with white lines, low mesh fence in front, low windows towards the turf
  const a = -112.4,
    b = -72.2,
    v0 = -60.6,
    v1 = -41.2,
    K0 = b,
    K1 = U[0] - 0.3,
    KN = -58,
    KS = -21.8;
  F.slab(K0 - 0.1, KN - 0.3, K1, KS + 0.3, g, { t: 1.3, k: 'concrete', c: '#9d9a92' });
  barrel(F, K0, K1, KN, KS, E0, 4.2);
  F.windows(K1, KN, K0, KN, { ...wo, bay: 6.4, gap: 1, sill: 2.2, head: 4.2, frame: FR });
  F.windows(K0, KS, K1, KS, { ...wo, bay: 6.4, gap: 1, sill: 2.2, head: 4.2, frame: FR, doors: [{ at: 2, w: 2, h: 3.4 }] });
  F.box(K0 + 2, KS + 1.2, 2.9, 3, 0.12, 2, '#8f8a84', { k: 17 });
  F.wall(K1 - 0.05, KS, K1 - 0.05, KN, { ...wo, c: '#8d8b84' });
  for (const v of [-30, -48]) F.box(K1 - 0.22, v, g, 0.08, 2.2, 1.1, '#26292b', { no: 'e' });
  F.windows(K0, KN, K0, v1, { ...wo, bay: 3.6, gap: 0.7, sill: 2.1, head: 4.4, frame: FR, doors: [{ at: v1 - KN - 1.6, w: 1.9, h: 3.6 }] });
  F.windows(K0, v1, K0, KS, { ...wo, bay: 6.4, gap: 1, sill: 2.2, head: 4.2, frame: FR });
  for (const v of [-57, -49.6, -44.2]) F.box(K0 + 0.35, v, g, 0.5, E0 - g, 0.7, CO, { k: 'concrete', solid: true, block: true });
  F.box((K0 + K1) / 2 + 1.1, (KN + KS) / 2, g, K1 - K0 - 3, 0.02, KS - KN - 1.2, '#2b8a8c', { k: 0, no: 'd' });
  {
    const m = (K0 + K1) / 2 + 1.4,
      c = (KN + KS) / 2 - 1,
      y = g + 0.03;
    frame(F, m - 8, c - 13.5, m + 8, c + 13.5, y);
    for (const q of [-0.15, 0.15]) ln(F, m + q, c - 13.5, m + q, c + 13.5, y);
    for (let i = 0; i < 8; i++) for (const q of [-0.17, 0.17]) ln(F, m - 8, c - 9.1 + i * 2.6 + q, m + 8, c - 9.1 + i * 2.6 + q, y + 0.002);
    for (const s of [-1, 1]) {
      ln(F, m - 8, c + s * 11.4, m + 8, c + s * 11.4, y);
      F.box(m, c + s * 11.4, g, 0.12, 1.25, 0.12, '#e8e6dc', { solid: true });
    }
    for (const [p, q] of [
      [
        [K0 + 3.2, KS - 0.2],
        [K0 + 3.2, v1 - 0.6],
      ],
      [
        [K0 + 3.2, v1 - 0.6],
        [K0 + 3.2, -50],
      ],
    ]) {
      F.sheer(p, q, g, 0.95, '#7d8784', 'mesh', { solid: true });
      const L = q[1] - p[1],
        n = round(Math.abs(L) / 2.4);
      for (let i = 0; i <= n; i++) F.box(p[0], p[1] + (L * i) / n, g, 0.12, 1.02, 0.12, '#6f7a78', { k: 5, no: 'd' });
    }
  }
  // turf hall in the long low shed: pillars and low windows on both sides, hockey goals, cricket nets at the far end; mesh gate from the kho-kho hall
  {
    const h = 5,
      m = (v0 + v1) / 2;
    F.slab(a - 0.3, v0 - 0.3, b - 0.1, v1 + 0.3, g, { t: 1.3, k: 'concrete', c: '#9d9a92' });
    const w = { y: -1, h: h + 1, t: 0.24, c: CR, k: 'sheet' };
    F.windows(a, v1, b, v1, { ...w, bay: 5.03, gap: 1.1, sill: 2.1, head: 4.4, frame: FR });
    F.windows(b, v0, a, v0, { ...w, bay: 5.03, gap: 1.1, sill: 2.1, head: 4.4, frame: FR });
    F.wall(a, v0, a, v1, w);
    F.wall(b, v0, b, KN, w);
    for (let i = 1; i < 8; i++)
      for (const [v, s] of [
        [v0, 1],
        [v1, -1],
      ]) {
        F.box(a + i * 5.03, v + s * 0.4, g, 0.8, h - g, 0.55, CO, { k: 'concrete', solid: true, block: true, no: 'd' });
        F.box(a + i * 5.03, v + s * 1, h - 0.9, 0.5, 0.9, 0.9, CO, { k: 'concrete' });
      }
    F.on((a + b) / 2, m, 0, 'E');
    barrel(F, -(v1 - v0) / 2, (v1 - v0) / 2, -(b - a) / 2, (b - a) / 2, h, 3.2);
    F.off();
    F.box((a + b) / 2, m, g, b - a - 0.5, 0.03, v1 - v0 - 1.4, '#9dbb62', { k: 'leaf', no: 'd' });
    for (const s of [-1, 1])
      F.sheer([b - 0.05, v1 - 1.6 - 0.02 + s * 0.93], [b - 0.05, v1 - 1.6 - 0.02 + s * 0.95], g, 3.4, '#3c4244', 'mesh');
    F.on(b - 0.1, v1 - 2.6, 0, -60);
    F.sheer([0, 0], [0, 1.8], g, 2.4, '#5d6668', 'mesh', { solid: true });
    for (const q of [0, 1.8]) F.box(0, q, g, 0.08, 2.45, 0.08, '#3c4244', { k: 5 });
    F.box(0, 0.9, g + 2.4, 0.08, 0.08, 1.8, '#3c4244', { k: 5 });
    F.off();
    const NT = '#2f7d4d';
    for (let k = 0; k <= 3; k++) F.sheer([a + 1.6, m - 5.4 + k * 3.6], [a + 20, m - 5.4 + k * 3.6], g, 3.6, NT, 'mesh', { solid: true });
    F.sheer([a + 1.6, m - 5.4], [a + 1.6, m + 5.4], g, 3.6, NT, 'mesh', { solid: true });
    for (let k = 0; k < 3; k++)
      F.detail(() => {
        for (const q of [-0.11, 0, 0.11]) F.box(a + 3.6, m - 3.6 + k * 3.6 + q, g, 0.035, 0.71, 0.035, '#e8d8a8');
      });
    for (const [u, v] of [
      [a + 0.7, m - 6.5],
      [a + 0.7, m + 6.5],
      [a + 24, v0 + 1.15],
    ])
      F.box(u, v, g, u < a + 1 ? 0.5 : 4, 1, u < a + 1 ? 3.4 : 0.5, '#2a4fae', { k: 'cloth', solid: true, no: 'd' });
    for (const [u, s] of [
      [b - 3.4, 1],
      [a + 23, -1],
    ]) {
      const v = m;
      F.box(u, v, g + 2.05, 0.08, 0.08, 3.2, '#f2f2ee');
      for (const e of [-1.6, 1.6]) F.box(u, v + e, g, 0.08, 2.1, 0.08, '#f2f2ee', { solid: true });
      F.sheer([u + s * 1, v - 1.6], [u + s * 1, v + 1.6], g, 2, '#e8e8e4', 'mesh', { solid: true });
      for (const e of [-1.6, 1.6]) F.sheer([u, v + e], [u + s * 1, v + e], g, 2, '#e8e8e4', 'mesh', { solid: true });
    }
    for (let i = 0; i < 7; i++) for (const q of [-4, 4]) F.tube(a + 4 + i * 5.4, m + q, h + 1.1, 'E', { p: 0.5 });
  }
  F.unsure('Indoor courts: that volleyball is in the wide east bay and not in a west one is inferred', U[2] + 4, -2.4, 1.8);
  F.unsure('Kho-kho and turf halls: the mesh gate was filmed, the outer door is a guess', K0 + 1.6, KS + 0.9, 1.8);
  F.person(U[1] + 8, -22, g, 20, 'b');
  F.person(U[1] + 11, -24, g, 250, 'g');
  F.person(U[2] + 10, -12, g, 'E', 'g');
  F.entrance((U[1] + U[2]) / 2, 0, 'S', 3.4);
  F.arrive('Gymkhana Indoor Courts', (U[1] + U[2]) / 2, 9, 0, 'N');
}

// ================= departments whose doors stay shut: what is missing, said where you stand in front of them
const note = (b, x, z, t) => ({
  id: 'note-' + b,
  b: -1,
  x,
  z,
  yaw: 0,
  size: 6,
  get name() {
    return D.buildings[b].n || 'Department';
  },
  get y() {
    return D.buildings[b].y;
  },
  build(F) {
    t.forEach((q, i) => F.unsure(q, i * 1.4, 0, 1.6));
  },
});
const NOTES = [
  note(18, 495, 341, ['Chemistry: labs seen in the department film, no plan, so doors stay shut']),
  note(18, 556, 378, ['Chemical Engineering: labs seen in close-up only, doors stay shut']),
  note(22, 381, 345, ['Physics: no inside picture was found, doors stay shut']),
  note(44, 312, -92, ['Mathematics: class with wood benches and green boards seen, place unknown: shut']),
  note(8, 518, 250.5, ['Biosciences: only instruments seen in films, doors stay shut']),
  note(37, 452, 8, ['IDC: green doors, studios and workshop filmed, no plan, so doors stay shut']),
  note(25, 496, 193.5, ['Earth Sciences: rock museum with glass cases and labs seen, place unknown: shut']),
  note(21, 582, 331, [
    'Energy Science: a solar lab was seen for seconds, doors stay shut',
    'Energy Science: colour and floor count of the outside are only estimated',
  ]),
  note(28, 561, 111.5, ['Environmental Science: film shows a white atrium, unclear if in this building: shut']),
  note(5, 564.6, 251.5, ['Aerospace: yard, white stairwell and labs filmed, no plan, so doors stay shut']),
];
NOTES.forEach((n, i) => (n.id += '-' + i));
// ================= two closed departments with their real fronts
// Aerospace: two storeys, full-height concrete piers, deep dark windows, blue-grey drain pipes, folded porch over five grey steps, ramp on the right (Street View, July 2016). u to the south, v out to the west
function aero(F) {
  const H = 8.2,
    U0 = -75.6,
    U1 = 36.8,
    n = 28,
    p = (U1 - U0) / n,
    CN = '#c3baa6',
    DK = '#23282b',
    ST = '#b3b8ba';
  for (let i = 0; i <= n; i++) {
    const u = U0 + i * p;
    if (Math.abs(u) < 2.6) continue;
    F.box(u, 0.3, -1, 0.5, H + 1, 0.6, CN, { k: 'concrete', no: 'nd' });
    if (i % 2) F.detail(() => F.box(u + 0.36, 0.12, -0.2, 0.13, H - 0.4, 0.13, '#8296a6', { k: 5, no: 'nd' }));
  }
  for (const y of [-0.6, 3.85]) F.box((U0 + U1) / 2, 0.12, y, U1 - U0, 0.3, 0.24, '#d3c5a1', { no: 'nd' });
  for (let i = 0; i < n; i++) {
    const u = U0 + (i + 0.5) * p;
    if (Math.abs(u) < 3.4) continue;
    for (const y of [1.55, 4.95]) {
      F.quad(
        [
          [u - 1.3, y, 0.03],
          [u + 1.3, y, 0.03],
          [u + 1.3, y + 1.25, 0.03],
          [u - 1.3, y + 1.25, 0.03],
        ],
        [0, 0, 1],
        DK,
        5,
        [
          [0, 0],
          [2.6, 0],
          [2.6, 1.2],
          [0, 1.2],
        ],
      );
      F.box(u, 0.24, y + 1.25, 2.9, 0.09, 0.5, '#d9cfb4', { no: 'n' });
      F.detail(() =>
        F.quad(
          [
            [u - 1.3, y, 0.09],
            [u + 1.3, y, 0.09],
            [u + 1.3, y + 1.25, 0.09],
            [u - 1.3, y + 1.25, 0.09],
          ],
          [0, 0, 1],
          '#6a6f70',
          12,
          [
            [0, 0],
            [2.6, 0],
            [2.6, 1.25],
            [0, 1.25],
          ],
        ),
      );
    }
  }
  // five grey steps between low sloping walls, landing, shut door, ramp with a steel rail on the right
  const y = 1.02;
  F.slab(-2.3, 0.02, 2.3, 1.9, y, { t: 1.9, k: 'stone', c: '#8f8f8b', edge: '#85857f' });
  F.stair(0, 3.55, 'N', 3.8, 1.68, 0.17, y, { k: 'stone', c: '#8f8f8b', foot: 0.7, rise: 0.17 });
  for (const s of [-1, 1]) {
    const u = s * 2.1,
      q = (e, z) =>
        F.quad(
          [
            [u + e, -0.6, 1.9],
            [u + e, -0.6, 3.9],
            [u + e, 0.55, 3.9],
            [u + e, 1.45, 1.9],
          ],
          [z, 0, 0],
          CN,
          3,
          [
            [0, 0],
            [2, 0],
            [2, 1.1],
            [0, 2],
          ],
        );
    q(0.16, 1);
    q(-0.16, -1);
    F.quad(
      [
        [u - 0.16, 1.45, 1.9],
        [u + 0.16, 1.45, 1.9],
        [u + 0.16, 0.55, 3.9],
        [u - 0.16, 0.55, 3.9],
      ],
      [0, 0.9, 0.4],
      CN,
      3,
      [
        [0, 0],
        [0.3, 0],
        [0.3, 2.2],
        [0, 2.2],
      ],
    );
    F.box(u, 3.9, -0.6, 0.32, 1.15, 0.02, CN, { k: 'concrete', no: 'nd' });
    F.box(u, 2.9, -0.6, 0.32, 1.7, 2, '#fff', { solid: true, no: 'udnsew' });
  }
  F.stair(9.6, 0.95, 'W', 1.5, 7.3, 0.1, y, { rise: 0.045, k: 'concrete', c: '#a5a29a', foot: 0.8 });
  F.detail(() => {
    for (const e of [0.5, 0.9])
      for (const s of [1, -1])
        F.quad(
          [
            [9.5, 0.1 + e, 1.72 + s * 0.02],
            [2.3, y + e, 1.72 + s * 0.02],
            [2.3, y + e + 0.05, 1.72 + s * 0.02],
            [9.5, 0.15 + e, 1.72 + s * 0.02],
          ],
          [0, 0, s],
          ST,
          5,
          [
            [0, 0],
            [7, 0],
            [7, 0.05],
            [0, 0.05],
          ],
        );
    for (let i = 0; i <= 5; i++) F.box(9.5 - i * 1.44, 1.72, 0.1 + i * 0.184, 0.05, 0.93, 0.05, ST, { k: 5, no: 'd' });
  });
  F.box(5.9, 1.72, -0.2, 7.2, 2, 0.06, '#fff', { solid: true, no: 'udnsew' });
  F.box(0, 0.06, y, 2.4, 2.5, 0.1, '#1f2426', { k: 5, no: 'nd' });
  F.detail(() => {
    for (const u of [-1.2, 0, 1.2]) F.box(u, 0.13, y, 0.08, 2.5, 0.06, '#8a8f90', { k: 5, no: 'nd' });
  });
  // porch: a folded sheet of concrete on two pillars, yellow with black edges, the name in front
  for (const u of [-2.75, 2.75]) F.box(u, 3.1, -0.7, 0.42, 5, 0.42, CN, { k: 'concrete', solid: true, no: 'd' });
  {
    const P = [
        [-4.1, 4.25],
        [-2.2, 5.35],
        [0, 4.55],
        [2.2, 5.35],
        [4.1, 4.25],
      ],
      v0 = 0.1,
      v1 = 4.1;
    for (let i = 0; i < 4; i++) {
      const [a, ya] = P[i],
        [b, yb] = P[i + 1],
        L = Math.hypot(b - a, yb - ya),
        N = [-(yb - ya) / L, (b - a) / L, 0],
        Q = (d, s, c, k) =>
          F.quad(
            [
              [a, ya + d, v0],
              [b, yb + d, v0],
              [b, yb + d, v1],
              [a, ya + d, v1],
            ],
            [N[0] * s, N[1] * s, 0],
            c,
            k,
            [
              [0, 0],
              [L, 0],
              [L, 4],
              [0, 4],
            ],
          );
      Q(0.18, 1, '#d8b347', 0);
      Q(0, -1, '#e6ddc8', 0);
      F.quad(
        [
          [a, ya - 0.12, v1],
          [b, yb - 0.12, v1],
          [b, yb + 0.24, v1],
          [a, ya + 0.24, v1],
        ],
        [0, 0, 1],
        i % 2 ? '#1f2122' : '#e0b63e',
        0,
        [
          [0, 0],
          [L, 0],
          [L, 0.3],
          [0, 0.3],
        ],
      );
      F.quad(
        [
          [a, ya - 0.12, v1 - 0.02],
          [b, yb - 0.12, v1 - 0.02],
          [b, yb + 0.24, v1 - 0.02],
          [a, ya + 0.24, v1 - 0.02],
        ],
        [0, 0, -1],
        '#1f2122',
        0,
        [
          [0, 0],
          [L, 0],
          [L, 0.3],
          [0, 0.3],
        ],
      );
    }
    for (const s of [-1, 1])
      F.quad(
        [
          [s * 4.1, 4.1, v0],
          [s * 4.1, 4.1, v1],
          [s * 4.1, 4.45, v1],
          [s * 4.1, 4.45, v0],
        ],
        [s, 0, 0],
        '#1f2122',
        0,
        [
          [0, 0],
          [4, 0],
          [4, 0.3],
          [0, 0.3],
        ],
      );
    addBlock({
      ring: F.ring([
        [-4.1, v0],
        [4.1, v0],
        [4.1, v1],
        [-4.1, v1],
      ]),
      y0: F.h(4.2),
      y1: F.h(5.4),
    });
  }
  F.box(0, 3.3, 3.72, 5.1, 0.62, 0.08, '#1f2122');
  F.sign('AEROSPACE ENGINEERING', 0, 3.36, 3.76, 4.7, 0.46, 'S', { bg: '#e0b63e', fg: '#1c1c1c', board: false });
  F.deck(
    [
      [-8, 3.9],
      [10.4, 3.9],
      [10.4, 1.75],
      [2.4, 1.75],
      [2.4, 3.7],
      [-2.4, 3.7],
      [-2.4, 0.7],
      [-8, 0.7],
    ],
    0.14,
    { t: 0.7, k: 'paver', c: '#a79b8c', edge: '#8f867a' },
  );
  F.unsure('Aerospace: the front was seen; that it is this end of the long west side is inferred', -3.4, 4.6, 1.6);
}
// Biosciences: white upright ribs between dark windows on the long cream walls (Street View, July 2016)
function bsbe(F) {
  const r = D.buildings[8].r[0],
    q = [];
  for (let i = 0; i < r.length; i += 2) q.push([r[i] - F.x, r[i + 1] - F.z]);
  const R = out(q),
    H = D.buildings[8].h;
  R.forEach((a, i) => {
    const b = R[(i + 1) % R.length];
    if (hypot(b[0] - a[0], b[1] - a[1]) < 9) return;
    along(F, a, b, (L) => {
      const n = round(L / 3);
      for (let j = 0; j <= n; j++) F.box((j / n - 0.5) * (L - 0.3), 0.3, 3.2, 0.2, H - 3.4, 0.6, '#f4f3ee', { no: 'nd' });
    });
  });
  F.unsure('Biosciences: steps at the entrance were seen, their side is unknown, not built', 0, -22.5, 1.6);
}
NOTES.push(
  { id: 'aero', name: 'Aerospace Engineering', b: -1, x: 571.1, z: 247, yaw: -87.97, y: 54.4, size: 80, build: aero },
  {
    id: 'bsbe',
    name: 'Biosciences & Bioengineering',
    b: -1,
    yaw: 0,
    size: 36,
    get x() {
      return D.buildings[8].x;
    },
    get z() {
      return D.buildings[8].z;
    },
    get y() {
      return D.buildings[8].y;
    },
    build: bsbe,
  },
);

export default {
  pads: [
    { b: 10, y: 54.2, tight: true },
    { b: 342, y: 44.6 },
  ],
  looks: {},
  clear: [
    [258, 224, 284, 212.8, 325.5, 208.5, 327, 274, 262, 277],
    [-244, -308, -196, -306, -196, -302, -79, -299, -79, -222, -172, -226, -172, -256, -200, -257, -200, -274, -242, -275],
  ],
  cuts: [[320, 222, 331, 222, 331, 266, 320, 266]],
  parts: [
    { id: 'cc', name: 'CSE New Building', b: 10, x: 303.2, z: 244.2, yaw: 2.6, y: 54.2, size: 42, build: complex },
    { id: 'courts', name: 'Gymkhana Indoor Courts', b: 342, x: -126.7, z: -236.6, yaw: -2.4, y: 44.6, size: 95, build: courts },
    ...NOTES,
  ],
};
