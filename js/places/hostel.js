// Hostel 5 (Penthouse): three long wings of open verandahs, two study rooms in the courts, the wall and the gates.
// Also holds the builder for these old three-storey wings, used by Hostels 6 and 9 in hostb.js.
// Sources: photo of May 2024 (frame, panels, gable, gate), videos of 2022 and Dec 2023 (gate, drive, courts, stair, backs), alumni report of 2022 (study rooms).
import { ground as GR } from '../core.js';
export const H0 = (F, u, v) => {
  const [x, z] = F.uv(u, v);
  return GR(x, z) - F.y;
}; // real ground as a height in the frame
const DEG = 180 / Math.PI,
  { hypot, atan2, sin, cos, asin, round, floor, abs, PI } = Math;
// ---- a bicycle, small and cheap, drawn only when you are close
export function bike(F, u, v, y, dir, c = '#1f3f6d') {
  F.on(u, v, y, dir);
  for (const m of [-0.52, 0.52])
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * 2 * PI,
        b = ((i + 1) / 8) * 2 * PI,
        r = 0.33,
        q = 0.27,
        P = [
          [0, 0.34 + cos(a) * r, m + sin(a) * r],
          [0, 0.34 + cos(b) * r, m + sin(b) * r],
          [0, 0.34 + cos(b) * q, m + sin(b) * q],
          [0, 0.34 + cos(a) * q, m + sin(a) * q],
        ];
      for (const s of [1, -1])
        F.quad(P, [s, 0, 0], '#1c1c1c', 0, [
          [0, 0],
          [0.1, 0],
          [0.1, 0.1],
          [0, 0.1],
        ]);
    }
  F.box(0, 0.02, 0.66, 0.04, 0.05, 0.7, c, { k: 5, no: 'ns' });
  F.box(0, -0.28, 0.34, 0.04, 0.5, 0.05, c, { k: 5, no: 'ud' });
  F.box(0, 0.42, 0.34, 0.04, 0.66, 0.05, c, { k: 5, no: 'ud' });
  F.box(0, 0.42, 1, 0.5, 0.03, 0.03, '#333', { k: 5 });
  F.box(0, -0.3, 0.86, 0.13, 0.06, 0.24, '#222');
  F.off();
}
export function bikes(F, u0, v0, u1, v1, y, n, o = {}) {
  F.detail(() => {
    const a = atan2(u1 - u0, v1 - v0) * DEG;
    for (let i = 0; i < n; i++) {
      if ((i * 7 + n) % 6 === 5) continue;
      const f = (i + 0.5) / n;
      bike(
        F,
        u0 + (u1 - u0) * f,
        v0 + (v1 - v0) * f,
        typeof y === 'function' ? y(u0 + (u1 - u0) * f, v0 + (v1 - v0) * f) : y,
        a + 90 + (((i * 37) % 11) - 5) + (o.turn || 0),
        ['#1f3f6d', '#7a2020', '#2b2b2b', '#3c6b3a', '#8a8a86', '#c2571f'][(i * 7) % 6],
      );
    }
  });
}
// walk along p-q with the outside on your right: afterwards +u runs along it, +v looks out
export const along = (F, p, q, y = 0) => {
  const du = q[0] - p[0],
    dv = q[1] - p[1];
  F.on((p[0] + q[0]) / 2, (p[1] + q[1]) / 2, y, atan2(-dv, du) * DEG);
  return hypot(du, dv);
};
// ---- posts and a roof that join wing to wing. a, b: map points. o.arch: bent sheet roof, o.side: 'wall' or 'mesh' along both sides, o.gap: segments left open to cross
export function cover(F, a, b, o) {
  const A = F.local(...a),
    B = F.local(...b),
    L = hypot(B[0] - A[0], B[1] - A[1]),
    n = Math.max(2, round(L / 3)),
    d = atan2(B[0] - A[0], B[1] - A[1]) * DEG,
    q = L / n,
    e = q / 2 + 0.03,
    rf = o.roof || '#8d9498';
  for (let i = 0; i < n; i++) {
    const f = (i + 0.5) / n,
      m = [A[0] + (B[0] - A[0]) * f, A[1] + (B[1] - A[1]) * f],
      y = H0(F, ...m);
    F.on(...m, y, d);
    if (o.arch) {
      const P = [-1.35, -0.75, 0, 0.75, 1.35].map((x) => [x, 2.55 + 0.62 * (1 - (x / 1.35) ** 2)]);
      for (let j = 0; j < 4; j++) {
        const [x0, y0] = P[j],
          [x1, y1] = P[j + 1],
          l = hypot(x1 - x0, y1 - y0),
          N = [-(y1 - y0) / l, (x1 - x0) / l, 0],
          uv = [
            [0, 0],
            [0, 2 * e],
            [l, 2 * e],
            [l, 0],
          ];
        F.quad(
          [
            [x0, y0, -e],
            [x0, y0, e],
            [x1, y1, e],
            [x1, y1, -e],
          ],
          N,
          rf,
          17,
          uv,
        );
        F.quad(
          [
            [x0, y0 - 0.02, -e],
            [x0, y0 - 0.02, e],
            [x1, y1 - 0.02, e],
            [x1, y1 - 0.02, -e],
          ],
          N.map((t) => -t),
          rf,
          17,
          uv,
        );
      }
    } else F.box(0, 0, 2.75, 2.7, o.t || 0.09, q + 0.05, rf, { k: o.rk ?? 5, cb: o.under });
    F.box(0, 0, -0.4, 1.9, 0.46, q + 0.02, o.floor, { k: o.fk, no: 'd' });
    for (const s of [-1, 1]) {
      const x = s * 1.12;
      if (o.round) F.col(x, 0, -0.3, 3.06, { round: true, w: o.w, c: o.c });
      else F.box(x, 0, -0.3, o.w, 3.0, o.w, o.c, { solid: true, no: 'ud' });
      if (o.side && !(o.gap || []).includes(i)) {
        if (o.side === 'wall') F.box(x, 0, -0.3, 0.14, 1.02, q + 0.02, o.c, { solid: true, no: 'd' });
        else {
          F.sheer([x, -q / 2], [x, q / 2], 0.05, 1.0, '#6d7a72', 'mesh', { solid: true });
          F.box(x, 0, 1.02, 0.05, 0.05, q, o.c, { k: 5 });
        }
      }
    }
    F.off();
  }
}
// ---- one straight wing. u runs along it, the verandah is on -v, the rooms' windows on +v
// st: stair bays, thru: bays open on every floor (the link to the next half), openEnd: side where the verandah runs on, open: {floor:[bays]} rooms you can enter, pass: open passages on the ground floor, ends: [[side, v0, v1]] openings in the gable on every floor
export function wing(F, o) {
  const {
    L,
    n,
    st = [],
    pass = [],
    thru = [],
    openEnd = 0,
    open = {},
    ends = [],
    fr = '#b5683c',
    fr2 = fr,
    pn = '#f1e6c4',
    body = '#efe6cf',
    inn = '#ece3cd',
    top = fr,
    shade = fr,
    win = '#1d2730',
    ledge = '#b9b09d',
    door = '#5b3d2b',
    endc = [],
    gaps = [],
    g0,
    back,
    tanks = [],
    H = 3.3,
    G = 0.35,
    f0 = -3.42,
    r = -1.5,
    b = 3.32,
    cap = 0.24,
    tag,
    lounge,
  } = o;
  const U0 = -L / 2,
    B = L / n,
    u = (k) => U0 + k * B,
    mid = (k) => U0 + (k + 0.5) * B,
    fy = (f) => G + f * H,
    bays = [...Array(n).keys()],
    cw = o.cw || 0.32;
  F.slab(U0, f0, -U0, b + 0.1, G, { t: 1.3, k: 'stone', c: '#a59d8c', edge: '#8d8474', no: 'd' });
  F.slab(U0, f0 - 0.6, -U0, f0, 0.18, { t: 0.8, k: 'concrete', c: '#aaa392', no: 'ds' });
  for (const k of pass) F.slab(u(k), b + 0.1, u(k + 1), b + 0.7, 0.18, { t: 0.8, k: 'concrete', c: '#aaa392' });
  // upper floors: the verandah strip, then the rooms, with a gap over each stair
  for (const f of [1, 2]) {
    const q = { t: 0.2, k: 'tile', c: '#b9b2a0', under: '#e6e0d0' };
    F.slab(U0, f0, -U0, r + 0.2, fy(f), q);
    let x = U0;
    for (const k of [...st].sort((a, b) => a - b)) {
      F.slab(x, r + 0.2, u(k) + 0.1, b, fy(f), { ...q, no: 'n' });
      x = u(k + 1) - 0.1;
    }
    F.slab(x, r + 0.2, -U0, b, fy(f), { ...q, no: 'n' });
  }
  F.slab(U0 - 0.25, f0 - 0.45, -U0 + 0.25, b + 0.45, fy(3), {
    t: 0.2,
    k: 'concrete',
    c: '#a49d8e',
    under: '#e6e0d0',
    edge: top,
    walk: false,
  });
  for (const v of [f0 - 0.36, b + 0.36]) F.box(0, v, fy(3) - 0.12, L + 0.5, 0.62, 0.18, top);
  for (const s of [-1, 1]) F.box(s * (L / 2 + 0.17), (f0 + b) / 2, fy(3) - 0.12, 0.18, 0.62, b - f0 + 0.9, top);
  // the frame towards the court: deep columns, a bar under each ceiling, solid panels, the slab edge standing out
  for (let k = 0; k <= n; k++) {
    const x = k === 0 ? U0 + cw / 2 : k === n ? -U0 - cw / 2 : u(k);
    const E = k === 0 ? endc[0] : k === n ? endc[1] : 0;
    F.box(x, f0 + 0.2, -0.7, cw, fy(2) + 0.7, 0.44, E || fr, { solid: true, no: 'ud' });
    F.box(x, f0 + 0.2, fy(2), cw, H - 0.2, 0.44, E || fr2, { no: 'ud' });
  }
  // ground floor: a solid parapet between the columns, open at stairs, passages and the bays in gaps
  if (g0)
    for (const k of bays)
      if (!st.includes(k) && !pass.includes(k) && !thru.includes(k) && !gaps.includes(k)) {
        F.box(mid(k), f0 + 0.2, G - 0.05, B - cw + 0.02, g0.h + 0.05, 0.14, g0.c, { solid: true, no: 'dew' });
        if (g0.mesh) {
          F.sheer([u(k) + cw / 2, f0 + 0.2], [u(k + 1) - cw / 2, f0 + 0.2], G + g0.h, 2.42 - g0.h, g0.mesh, 'mesh');
          F.box(mid(k), f0 + 0.2, G + g0.h, B - cw, 2.42 - g0.h, 0.08, '#000', { solid: true, no: 'udnsew' });
          F.box(mid(k), f0 + 0.2, G + g0.h, 0.06, 2.42 - g0.h, 0.06, g0.mesh, { k: 5, no: 'ud' });
        }
      }
  for (const [tu, w, c] of tanks)
    (F.col(tu, 0.6, fy(3), w * 1.1, { round: true, w, c }), F.box(tu, 0.6, fy(3) + w * 1.1, w * 0.5, 0.12, w * 0.5, c));
  for (let f = 0; f < 3; f++) {
    const c = f < 2 ? fr : fr2;
    F.box(0, f0 + 0.16, fy(f) + 2.42, L, 0.17, 0.26, c);
    F.box(0, f0 - 0.08, fy(f + 1) - 0.2, L, 0.2, 0.3, f < 2 ? ledge : top, { no: 's' });
    if (f)
      F.rail(
        [
          [U0, f0 + 0.16],
          [-U0, f0 + 0.16],
        ],
        fy(f),
        { style: 'wall', h: 1.0, c: pn },
      );
  }
  for (const f of [1, 2])
    for (const s of [-1, 1])
      if (openEnd !== s)
        F.rail(
          [
            [s * (L / 2 - 0.1), f0],
            [s * (L / 2 - 0.1), r],
          ],
          fy(f),
          { style: 'wall', h: 1.0, c: pn },
        );
  for (let f = 0; f < 3; f++) {
    const y = fy(f),
      h = H - 0.2,
      ho = [],
      hb = [],
      op = open[f] || [],
      skip = (k) => st.includes(k) || thru.includes(k) || (!f && pass.includes(k));
    for (const k of bays) if (skip(k)) ho.push({ at: (k + 0.5) * B, w: B - 0.24, y0: 0, h: 2.75 });
    for (const k of f ? thru : pass) hb.push({ at: (k + 0.5) * B, w: f ? 1.5 : B - 0.6, y0: f ? 0.9 : 0, h: f ? 1.3 : 2.7 });
    for (const k of op) {
      ho.push({ at: k * B + 0.95, w: 1.05, y0: 0, h: 2.15 });
      hb.push({ at: (k + 0.5) * B, w: 1.5, y0: 0.9, h: 1.3 });
    }
    F.wall(U0, r, -U0, r, { y, h, t: 0.18, c: inn, holes: ho });
    F.wall(U0, b, -U0, b, {
      y: f ? y : -0.8,
      h: f ? H : H + 0.8 + G,
      t: 0.2,
      c: body,
      holes: f ? hb : hb.map((q) => ({ ...q, y0: q.y0 + G + 0.8 })),
    });
    for (const s of [-1, 1]) {
      const e = ends.filter((e) => e[0] === s && e[1] >= r).map((e) => ({ at: (e[1] + e[2]) / 2 - r, w: e[2] - e[1], y0: 0, h: 2.4 }));
      F.wall(s * (L / 2 - 0.1), r, s * (L / 2 - 0.1), b, {
        y: f || e.length ? y : -0.8,
        h: f || e.length ? H : H + 0.8 + G,
        t: 0.2,
        c: body,
        holes: e,
      });
    }
    for (const k of bays) {
      const m = mid(k),
        bk = !back || st.includes(k) ? '' : k >= n - 2 ? 's' : k >= n - 4 ? 'c' : k % 2 ? 'p' : 'r';
      // back wall of Hostel 5: deep bays with shuttered windows between panels with two tiny windows, washrooms between orange ribs and a plain block at one end
      if (bk && (!skip(k) || f)) {
        const y0 = f ? y : -0.7,
          z = b + 0.1;
        if (bk === 'r') F.box(m, z + 0.13, y + 2.34, B * 0.7, 0.06, 0.26, pn, { no: 'n' });
        if (bk === 'p') {
          F.box(m, z + 0.16, y0, B * 0.74, y + H - y0, 0.34, body, { no: 'nud' });
          for (const s of [-0.5, 0.5]) F.box(m + s, z + 0.33, y + 1.55, 0.36, 0.5, 0.03, win, { no: 'udnew' });
        }
        if (bk === 'c') {
          F.box(m, z, y + 1.45, 1.9, 0.8, 0.04, win, { no: 'udnew' });
          for (const j of k === n - 4 ? [k, k + 1] : [k + 1]) F.box(u(j), z + 0.2, y0, 0.3, y + H - y0, 0.5, top, { no: 'nud' });
        }
        if (bk === 's') for (const s of [-0.7, 0.7]) F.box(m + s, z, y + 1.3, 0.6, 0.75, 0.04, win, { no: 'udnew' });
      }
      if (!bk && (!skip(k) || f)) {
        F.box(m, b + 0.32, y + 2.32, B * 0.62, 0.1, 0.46, shade, { no: 'new' });
      }
      if (!skip(k) && !op.includes(k) && (!bk || bk === 'r'))
        F.box(m, b + 0.09, y + 0.9, 1.5, 1.3, 0.05, bk ? '#4a3324' : win, { k: 'metal', no: 'udnew' });
      if (st.includes(k)) F.sheer([m - 1.1, b + 0.12], [m + 1.1, b + 0.12], y + 0.9, 1.5, '#cbbd9c', 'jaali', {});
      if (op.includes(k) || (f && thru.includes(k))) F.sheer([m - 0.75, b], [m + 0.75, b], y + 0.9, 1.3, '#4a4d4c', 'bars');
      if (skip(k) || op.includes(k)) continue;
      const w = u(k);
      F.box(w + 0.95, r - 0.1, y, 0.95, 2.1, 0.04, door, { k: 'wood', no: 'udsew' });
      if (B > 2.9) F.box(w + 2.2, r - 0.1, y + 0.95, 0.95, 1.2, 0.03, '#39464d', { k: 'metal', no: 'udsew' });
      F.detail(() => {
        F.box(w + 1.32, r - 0.13, y + 1.02, 0.04, 0.12, 0.03, '#a8925a', { k: 'metal' });
        if (B > 2.9)
          for (const [p, q, a, c] of [
            [2.2, 0.95, 0.05, 1.2],
            [2.2, 2.13, 1.05, 0.05],
            [2.2, 0.92, 1.05, 0.05],
          ])
            F.box(w + p, r - 0.12, y + q, a, c, 0.03, pn);
        if (bk && bk !== 'r') return;
        F.box(m, b + 0.13, y + 0.9, 0.05, 1.3, 0.04, pn);
        F.box(m, b + 0.13, y + 1.55, 1.5, 0.05, 0.04, pn);
        for (const s of [-1, 1]) F.box(m + s * 0.75, b + 0.13, y + 0.9, 0.07, 1.3, 0.05, pn);
      });
    }
    // stairs: two flights round a landing
    if (f < 2)
      for (const k of st) {
        const m = mid(k),
          w = B / 2 - 0.18;
        F.stair(m - w / 2 - 0.04, r + 0.2, 'S', w, (2.9 * (b - r)) / 4.82, y, y + H / 2, {
          c: '#a8a08e',
          rail: 'L',
          rc: back ? pn : '#5a5f60',
        });
        const v1 = r + 0.2 + (2.9 * (b - r)) / 4.82;
        F.slab(u(k) + 0.1, v1 - 0.02, u(k + 1) - 0.1, b - 0.1, y + H / 2, { t: 0.2, c: '#a8a08e', under: '#ddd6c4' });
        F.stair(m + w / 2 + 0.04, v1, 'N', w, (2.92 * (b - r)) / 4.82, y + H / 2, y + H, {
          c: '#a8a08e',
          rail: 'L',
          rc: back ? pn : '#5a5f60',
        });
        // Hostel 5: solid cream balustrades, a rough white stone pier taller than the roof beside the stair, iron cages next to it
        if (back) {
          const q = (x, p, a, c, b_) => {
              for (const s of [1, -1])
                F.quad(
                  [
                    [x + s * 0.03, a, p],
                    [x + s * 0.03, b_, c],
                    [x + s * 0.03, b_ + 0.92, c],
                    [x + s * 0.03, a + 0.92, p],
                  ],
                  [s, 0, 0],
                  pn,
                  0,
                  [
                    [0, 0],
                    [2.9, 0],
                    [2.9, 0.9],
                    [0, 0.9],
                  ],
                );
            },
            z0 = r + 0.2;
          q(m - 0.1, z0, y, v1, y + H / 2);
          q(m + 0.1, z0, y + H, v1, y + H / 2);
        }
      }
    if (back)
      for (const k of st) {
        if (!f) F.box(u(k + 1), f0 - 0.1, -0.7, 0.9, fy(3) + 2, 0.95, '#e4ddcb', { k: 'rock', solid: true });
        else F.sheer([u(k + 1) + 0.5, f0 + 0.1], [u(k + 2) - cw / 2, f0 + 0.1], y + 1, 1.42, '#23262a', 'bars');
      }
    for (const k of st) {
      for (const e of [0, 1])
        if ((k + e) * B > 0.2 && (k + e) * B < L - 0.2)
          F.wall(u(k + e), r, u(k + e), b, { y, h: H, t: 0.18, c: back ? '#8f8374' : inn, k: back ? 'rock' : 0 });
      if (f === 2)
        F.rail(
          [
            [u(k) + 0.1, r + 0.14],
            [mid(k) - 0.05, r + 0.14],
          ],
          y,
          { style: 'pipe', c: '#6a4a38' },
        );
    }
    for (const k of f ? thru : pass) {
      for (const e of [0, 1])
        if (!thru.includes(k) || ((k + e) * B > 0.2 && (k + e) * B < L - 0.2)) F.wall(u(k + e), r, u(k + e), b, { y, h, t: 0.18, c: inn });
      F.tube(mid(k), 1, y + 3.05, 'S');
    }
    for (let k = 1; k < n; k += 5) F.tube(mid(k), (f0 + r) / 2, y + h - 0.03, 'E', { p: 0.6 });
    // washing on the line, as in every picture of these verandahs
    F.detail(() => {
      for (const k of bays) {
        if ((k * 5 + f * 3) % 4 || (skip(k) && !f)) continue;
        F.box(mid(k), f0 + 0.6, y + 2.1, B - 0.4, 0.012, 0.012, '#dadada');
        ['#c8b8d8', '#e9e6df', '#5a7fae', '#d7a24a', '#a33f3f'].forEach((c, i) => {
          if ((i + k + f) % 4)
            F.box(u(k) + 0.55 + i * 0.48, f0 + 0.6, y + 2.11 - 0.62 - (i % 2) * 0.15, 0.4, 0.62 + (i % 2) * 0.15, 0.025, c, {
              k: 'cloth',
              no: 'ud',
            });
        });
      }
    });
    op.forEach((k) => o.room && o.room(F, mid(k), y, u(k), u(k + 1), r, b, H));
  }
  if (o.wash) F.unsure('Which doors are rooms, washrooms or stores along this wing', mid(2), f0 - 0.5, 1.5);
  for (const k of st.slice(0, 1)) F.unsure('Where the stairs really are in this wing: no plan found', mid(k), f0 - 0.6, 1.6);
}
// ---- Hostel 6 and 9 wings are two straight halves set off sideways by 3 to 4 m. p0, p1: middle of the south and north ends on the map
export function long(id, name, b, p0, p1, off, D, y, o) {
  const dx = p1[0] - p0[0],
    dz = p1[1] - p0[1],
    d = hypot(dx, dz),
    a = atan2(-dz, dx) + asin(off / d),
    L = Math.sqrt(d * d - off * off),
    h = L / 2,
    n = round(h / 3.05),
    x = p0[0] + h * cos(a),
    z = p0[1] - h * sin(a),
    B = h / n,
    half = D / 2;
  return {
    id,
    name,
    b,
    x,
    z,
    yaw: a * DEG,
    y,
    size: 54,
    L,
    n,
    build(F) {
      const q = { L: h, n, f0: -half, r: -half + 1.85, b: half - 0.1, wash: 1, ...o };
      F.on(-h / 2, 0, 0, 0);
      wing(F, {
        ...q,
        endc: [o.pillar],
        st: [3],
        pass: [n - 1],
        thru: [n - 1],
        ends: [[1, off - half + 0.42, off - half + 1.78]],
        ...o.south,
      });
      F.on(h / 2, off, 0, 0);
      wing(F, { ...q, endc: [0, o.pillar], st: [n - 4], wash: 0, openEnd: -1, ...o.north });
      F.off();
      o.more && o.more(F, { h, B, n, half, off });
    },
  };
}

// ==== Hostel 5
const max0 = (y) => Math.max(0, y);
const X = -355.95,
  Z = -180.7,
  YAW = -20.85,
  Y = 45.9,
  A = YAW / DEG,
  C = cos(A),
  S = sin(A),
  FR = '#b5683c',
  CR = '#f1e6c4',
  IN = ['#dfe8e2', '#e9e2cf'];
const W = (...p) => {
  const o = [];
  for (let i = 0; i < p.length; i += 2) o.push(X + p[i] * C + p[i + 1] * S, Z - p[i] * S + p[i + 1] * C);
  return o;
};
const BLK = '#1f2123',
  H5 = {
    L: 87,
    n: 29,
    st: [9, 24],
    pass: [14],
    fr: FR,
    fr2: CR,
    pn: CR,
    body: CR,
    top: FR,
    shade: FR,
    back: 1,
    g0: { c: FR, h: 0.9 },
    tanks: [
      [38, 1.2, BLK],
      [36.2, 1.2, BLK],
      [-37, 1.2, BLK],
      [-4, 2, '#8f9498'],
    ],
  };
const wa = {
  id: 'h5a',
  name: 'Hostel 5',
  b: 255,
  x: X,
  z: Z,
  yaw: YAW,
  y: Y,
  size: 46,
  build(F) {
    wing(F, { ...H5, wash: 1 });
    F.unsure('Rooms and lounge of Hostel 5: no picture found, doors stay shut', -30, -4.4, 1.6);
    F.unsure('Where the mess and the night canteen of Hostel 5 are', 16, -6, 1.6);
    bikes(F, 30, -5.6, 42, -5.6, 0.02, 20);
    bikes(F, 8, -5.6, 18, -5.6, 0.02, 16);
    F.unsure('Whether stone pier, parapets and back wall look the same on all three wings', -10, -4.8, 1.6);
    // the covered walk from the stair to the study room: dark sheet on round cream posts
    cover(F, F.uv(-14.6, -5.15), F.uv(-7.5, -5.3), { roof: '#3b4043', floor: '#a59d8c', fk: 'stone', c: CR, w: 0.2, round: true });
    F.unsure('Exact course of the covered walk to the study room', -11, -6.6, 1.5);
    F.person(-3, -2.7, 0.35 + 3.3, 'N', 'b', {
      say: ['Yahan se dikh jaata hai kaun lab se late aa raha hai. || From here you can see who is coming late from the lab.'],
    });
    F.person(-1.6, -2.6, 0.35 + 3.3, 'W', 'b', {
      hub: [-2.4, -2.6],
      say: ['@monsoon/rain Kapde sookh gaye kya? Baarish aa rahi hai yaar. || Are the clothes dry? The rain is coming.'],
    });
    F.person(21, -5.2, 0, 'N', 'b', {
      say: ['Meri cycle kaunsi hai? Teen neeli hain yahan. || Which one is my cycle? There are three blue ones here.'],
    });
  },
};
const wb = {
  id: 'h5b',
  name: 'Hostel 5',
  b: 256,
  x: -348.2,
  z: -203.7,
  yaw: YAW,
  y: 46.2,
  size: 46,
  build(F) {
    wing(F, { ...H5 });
    bikes(F, 20, -5.6, 38, -5.6, 0.02, 28);
    F.person(12, -2.6, 0.35, 'N', 'b', {
      say: ['Endsem ke baad ghar. Tab tak library aur Maggi. || Home after the endsems. Until then, the library and Maggi.'],
    });
  },
};
const wc = {
  id: 'h5c',
  name: 'Hostel 5',
  b: 257,
  x: -340.4,
  z: -226.2,
  yaw: YAW,
  y: 46.6,
  size: 46,
  build(F) {
    wing(F, { ...H5, gaps: [27, 28] });
    bikes(F, 12, -5.6, 38, -5.6, 0.02, 38);
    F.person(30, -7, 0, 'E', 'b', {
      say: [
        'Gate se andar aao, seedha chalo, wing apne aap mil jayegi. || Come in at the gate, walk straight on, and you will find the wing.',
      ],
    });
    // the gate is at the mouth of the north drive (photo 2024, video 2022): door for the watchman, arrival, waiting people
    F.entrance(56.6, -18.1, 94.5, 7);
    F.arrive('Hostel 5', 52.6, -17.3, H0(F, 52.6, -17.3) + 0.05, 258);
    // reddish paving beside the drive, two shop boards on the end of the wing, a drinks fridge, potted plants, a green bin
    for (let i = 0; i < 11; i++)
      for (let j = 0; j < 5; j++) {
        const u = 40 + i * 1.4,
          v = -15.9 + j * 2.35;
        let y = -9;
        for (const a of [u, u + 1.4]) for (const b of [v, v + 2.35]) y = Math.max(y, H0(F, a, b));
        F.slab(u, v, u + 1.41, v + 2.36, Math.max(y, -0.6) + 0.03, { t: 0.5, k: 'paver', c: '#a98a7c', edge: '#7d6a5e', no: 'd' });
      }
    F.box(41.6, -3.95, 0.18, 0.95, 1.95, 0.6, '#1d2f63', { k: 5, solid: true });
    F.box(41.6, -4.26, 0.4, 0.8, 1.35, 0.03, '#a9c3cc', { k: 5 });
    F.detail(() => {
      for (let i = 0; i < 4; i++)
        for (let j = 0; j < 5; j++)
          F.box(
            41.28 + j * 0.16,
            -4.29,
            0.46 + i * 0.32,
            0.08,
            0.2,
            0.02,
            ['#c9302b', '#e0b62a', '#2f8a4a', '#d9602f', '#e9ecec'][(i * 2 + j) % 5],
          );
    });
    F.sign('PREMIUM OFFICE\nSTATIONERY', 43.72, -3.0, 3.0, 2.1, 0.8, 'E', { bg: '#17191a', fg: '#f2f1ec' });
    F.sign('BHARAT\nENTERPRISES', 43.72, -3.0, 2.0, 1.6, 0.75, 'E', { bg: '#f6f6f1', fg: '#24407a' });
    F.unsure('Shops at the Hostel 5 gate: boards seen, the inside not', 43.4, -4.8, 1.7);
    for (const [u, v] of [
      [34, -8.4],
      [38.5, -8],
      [42.5, -13.6],
      [47, -14.2],
      [51.5, -13.8],
      [46, -5],
    ])
      F.plant(u, v, H0(F, u, v) + 0.05, { h: 1.1, r: 0.5 });
    F.box(53.6, -14.6, H0(F, 53.6, -14.6), 0.6, 1.05, 0.65, '#2f6b3a', { k: 5, solid: true });
    F.person(49.4, -11.9, H0(F, 49.4, -11.9) + 0.06, 50, 'b', {
      hub: [49.9, -11.4],
      say: ['Teen lambi wing, sab orange. Kho gaye toh khambe gino. || Three long wings, all orange. If you are lost, count the pillars.'],
    });
    F.person(50.5, -10.9, H0(F, 50.5, -10.9) + 0.06, 230, 'b', {
      hub: [49.9, -11.4],
      say: ['Canteen khuli hai kya? Bun maska bol de na. || Is the canteen open? Order me a bun with butter, please.'],
    });
    // low green mesh fence between the drive and the garden on its north side
    for (let i = 0; i < 13; i++) {
      const p = [53.2 - i * 3, -21.6 + i * 0.22],
        q = [50.2 - i * 3, -21.38 + i * 0.22],
        y = H0(F, ...p),
        y1 = H0(F, ...q),
        m = (y + y1) / 2;
      F.sheer(p, q, m + 0.05, 0.9, '#2f7a4c', 'mesh', { solid: true });
      F.box(...p, y - 0.3, 0.08, 1.35, 0.08, '#2f7a4c', { k: 5 });
      F.box((p[0] + q[0]) / 2, (p[1] + q[1]) / 2, m + 0.93, 0.05, 0.05, 3, '#2f7a4c', { k: 5, rot: atan2(q[0] - p[0], q[1] - p[1]) * DEG });
    }
  },
};
// ---- the two air-conditioned study rooms of 2022. Seen inside: white, glossy cream tiles, yellow and light-wood cubicles, black mesh chairs, a red mural
function study(F, P, G, o) {
  F.deck(P, G, { t: 1, k: 'tile', c: '#e8dfc8', edge: '#8d8474', no: 'd' });
  F.deck(
    P.map(([a, b]) => [a + (a - o.m[0]) * 0.05, b + (b - o.m[1]) * 0.05]),
    3.75,
    { t: 0.22, k: 'concrete', c: '#a8a294', under: '#f4f3ee', edge: '#ded5bf', walk: false },
  );
  P.forEach((a, i) => {
    const b = P[(i + 1) % P.length],
      L = hypot(b[0] - a[0], b[1] - a[1]);
    if (L < 1.2) return F.wall(...a, ...b, { y: -0.6, h: 4.2, t: 0.18, c: '#f4f3ee' });
    F.wall(...a, ...b, { y: -0.6, h: G + 0.6, t: 0.2, c: '#ded5bf' });
    F.windows(a[0], a[1], b[0], b[1], {
      y: G,
      h: 3.2,
      t: 0.2,
      c: '#f1ede2',
      c1: '#f6f5f1',
      c2: '#f1ede2',
      frame: '#5b3a24',
      bay: 2.4,
      gap: 0.8,
      sill: 1.35,
      head: 2.45,
      glass: true,
      doors: i === o.door ? [{ at: L / 2, w: 1.2, h: 2.2 }] : [],
    });
    // outside: orange-brown hoods over brown windows, a small roof and a pale door leaf at the entrance
    const n = Math.max(1, round(L / 2.4)),
      l = along(F, b, a);
    for (let j = 0; j < n; j++) {
      const x = ((j + 0.5) * L) / n - L / 2;
      if (i === o.door && abs(x) < 1.5) continue;
      const q = (z, w) =>
        [
          [x - 1, 2.86, 0.62],
          [x + 1, 2.86, 0.62],
          [x + 1, 3.22, 0.1],
          [x - 1, 3.22, 0.1],
        ].map((p) => [p[0], p[1] - w, p[2]]);
      F.quad(q(0, 0), [0, 0.82, 0.57], '#b06a3c', 17, [
        [0, 0],
        [2, 0],
        [2, 0.6],
        [0, 0.6],
      ]);
      F.quad(q(0, 0.03), [0, -0.82, -0.57], '#8d5632', 0, [
        [0, 0],
        [2, 0],
        [2, 0.6],
        [0, 0.6],
      ]);
    }
    if (i === o.door) {
      F.box(0, 0.75, 2.95, 2.2, 0.12, 1.5, '#e6e0d0');
      F.box(1.15, 0.14, G, 0.95, 2.1, 0.05, '#ece6d8', { no: 'n' });
      F.box(1.25, 0.17, G + 1.2, 0.22, 0.6, 0.02, '#39464d', { no: 'n' });
    }
    F.off();
  });
  for (const [u, v, dir, n] of o.desks) {
    F.on(u, v, G, dir);
    for (let i = 0; i < n; i++) {
      const x = (i - (n - 1) / 2) * 1.0;
      F.table(x, 0.3, 0, 1, 0.58, { c: '#f0ede4', cl: '#e9e6df' });
      F.chair(x, 0.9, 0, 180, { c: '#23262a' });
      F.detail(() => {
        F.box(x, 0, 0.75, 0.94, 0.5, 0.03, '#f2c230');
        F.box(x, 0, 0.1, 0.94, 0.62, 0.03, '#d9b98a', { k: 'wood' });
        for (const s of i ? [1] : [-1, 1]) F.box(x + s * 0.5, 0.28, 0.75, 0.03, 0.5, 0.55, '#f4f3ee');
      });
    }
    F.box(0, 0, 0, n, 1.25, 0.05, '#f4f3ee', { solid: true, no: 'udnsew' });
    F.off();
  }
  F.col(...o.col, G, 3.2, { round: true, w: 0.42, c: '#f4f3ee' });
  for (const [u, v] of o.tubes) {
    F.tube(u, v, G + 3.16, 'E');
    F.detail(() => {
      F.box(u + 1.1, v + 0.6, G + 3.12, 0.85, 0.05, 0.85, '#fafafa');
      F.box(u + 1.1, v + 0.6, G + 3.11, 0.5, 0.02, 0.5, '#c9ced0');
    });
  }
  F.slab(...o.step, 0.18, { t: 0.8, k: 'concrete', c: '#aaa392' });
}
const PR = [
  [-13.1, -12.4],
  [-6.8, -18],
  [-2.5, -17.9],
  [-2.8, -6.7],
  [-7, -6],
];
const read1 = {
  id: 'h5rr',
  name: 'Reading Room 1',
  b: 103,
  x: X,
  z: Z,
  yaw: YAW,
  y: Y,
  size: 12,
  build(F) {
    study(F, PR, 0.35, {
      m: [-6.4, -12.2],
      door: 3,
      step: [-6.4, -6.3, -3.4, -5.0],
      desks: [
        [-3.25, -13.2, -90, 5],
        [-5.9, -11.2, 180, 3],
        [-5.9, -11.1, 0, 3],
        [-5, -17.2, 0, 3],
      ],
      col: [-8.9, -10.6],
      tubes: [
        [-6, -9],
        [-6.5, -13.6],
      ],
    });
    // the mural: orange-red wall with lettering, seen in the report
    F.on(-9.96, -15.2, 0.35, 48.4);
    F.box(0, 0.14, 0.5, 3.4, 2.0, 0.03, '#d5472a');
    F.sign('FOLLOW your DREAM\nTHEY KNOW the way', 0, 0.17, 1.15, 3, 1, 'S', { bg: '#d5472a', fg: '#fff4dc', board: false });
    F.off();
    F.arrive('Reading Room 1', -4.9, -4.4, 0, 'N');
    F.person(-4.15, -13.2, 0.35, 90, 'b', { seat: 0.45, say: ['Shh. Kal paper hai. || Shh. There is an exam tomorrow.'] });
    F.person(-6.9, -10.2, 0.35, 0, 'b', { seat: 0.45 });
  },
};
const Q0 = [-350.3, -216.4],
  read2 = {
    id: 'h5rr2',
    name: 'Reading Room 2',
    b: 104,
    x: Q0[0],
    z: Q0[1],
    yaw: YAW,
    y: 46.2,
    size: 11,
    build(F) {
      const P = [
        [-347.5, -210],
        [-343.8, -220.6],
        [-348.3, -222.3],
        [-355.7, -218.6],
        [-351.7, -210.6],
      ].map((p) => F.local(...p));
      study(F, P, 0.35, {
        m: [0, 0],
        door: 0,
        step: [4.6, -2.4, 6.2, 0.6],
        desks: [
          [1.0, -1, -90, 4],
          [-1.4, -1.6, 90, 3],
        ],
        col: [2.6, 3.2],
        tubes: [
          [0, -3],
          [0, 1.6],
        ],
      });
    },
  };
// ---- the wall along Tansa Road, 11.6 m in from it, and the gate at the north drive: rubble piers, two ochre lattice leaves, a gap for people on foot, an upright board
const wall5 = {
  id: 'h5w',
  name: 'Hostel 5',
  x: -294.6,
  z: -177.4,
  yaw: 73.7,
  y: 47.3,
  size: 55,
  build(F) {
    const BR = '#8d5b45',
      GN = '#2f7a4c';
    const run = (a, b, v, h, c, k, cp = FR) => {
      const n = Math.max(1, round(abs(b - a) / 6));
      for (let i = 0; i < n; i++) {
        const p = a + ((b - a) * i) / n,
          q = a + ((b - a) * (i + 1)) / n,
          y = H0(F, (p + q) / 2, v);
        F.box((p + q) / 2, v, y - 0.9, abs(q - p) + 0.02, h + 0.9, 0.24, c, { k, solid: true, no: 'd' });
        F.box((p + q) / 2, v, y + h, abs(q - p) + 0.02, 0.09, 0.34, cp, { no: 'd' });
      }
    };
    run(-40, 33, 0, 1.5, CR);
    run(33, 44.3, 0, 1.35, '#ddd5c3', 'rock', BR);
    for (const [u, w, h, c, k] of [
      [44.7, 0.8, 1.4, '#ddd5c3', 'rock'],
      [51, 0.8, 1.4, '#c9c0ae', 'rock'],
      [52.7, 0.6, 1.4, '#d9824e', 0],
    ]) {
      const y = H0(F, u, 0);
      F.box(u, 0, y - 0.5, w, h + 0.5, w, c, { k, solid: true });
      F.box(u, 0, y + h, w + 0.14, 0.1, w + 0.14, BR, { k: 'brick' });
      if (w > 0.7) {
        F.col(u, 0, y + h + 0.1, 0.34, { round: true, w: 0.32, c: '#f6f2e4', k: 'lamp' });
        F.glow(u, 0, y + h + 0.4, 6, 0.5);
      }
    }
    for (const u of [45.2, 50.5]) {
      const y = H0(F, u, -1.4);
      F.sheer([u, -0.3], [u, -2.5], y + 0.12, 1.1, '#a5702f', 'mesh', { solid: true });
      for (const [v, l, h, d] of [
        [-1.4, 0.1, 0.07, 2.2],
        [-1.4, 1.18, 0.07, 2.2],
        [-0.3, 0.1, 1.15, 0.07],
        [-2.5, 0.1, 1.15, 0.07],
      ])
        F.box(u, v, y + l, 0.07, h, d, '#a5702f', { k: 5 });
    }
    // board in the colours of a sunset, on a post at the end of a low wall
    {
      const y = H0(F, 53.7, 1.4);
      F.box(53.2, 1.1, y - 0.6, 0.45, 1.15, 2.4, '#a39a89', { k: 'rock', solid: true, rot: 22 });
      F.box(53.2, 1.1, y + 0.55, 0.55, 0.08, 2.5, BR, { k: 'brick', rot: 22 });
      F.on(53.9, 2.1, y, 12);
      F.box(0, 0, -0.3, 0.09, 1.5, 0.09, '#2b2b2b', { k: 5, solid: true });
      F.box(0, 0, 1.1, 1.0, 1.75, 0.06, '#c8662c');
      F.box(0, 0.035, 1.12, 0.94, 0.6, 0.01, '#8f3a22', { no: 'n' });
      F.sign('HOSTEL\n5', 0, 0.045, 1.85, 0.92, 0.92, 'S', { bg: '#e09a35', fg: '#3a1a0e', board: false });
      F.off();
    }
    // green mesh fence along the road beyond the gate
    for (let i = 0; i < 4; i++) {
      const a = 53.2 + i * 2.3,
        y = H0(F, a + 1.15, 0.2);
      F.box(a + 1.15, 0.2, y - 0.6, 2.32, 0.75, 0.3, '#a8a196', { k: 3, solid: true, no: 'd' });
      F.sheer([a, 0.2], [a + 2.3, 0.2], y + 0.15, 0.95, GN, 'mesh', { solid: true });
      F.box(a + 1.15, 0.2, y + 1.08, 2.3, 0.05, 0.05, GN, { k: 5 });
      F.box(a, 0.2, y, 0.08, 1.2, 0.08, GN, { k: 5 });
    }
    F.unsure('The old opening in this wall is closed: pictures show only the gate at the drive', 0, 2.4, 1.6);
    F.unsure('Exact width of the Hostel 5 gate and what the board shows below its name', 47.8, 3, 1.6);
  },
};
// map ring from points in the frame of a wing whose middle is x, z
const WR = (x, z, ...p) => {
  const o = [];
  for (let i = 0; i < p.length; i += 2) o.push(x + p[i] * C + p[i + 1] * S, z - p[i] * S + p[i + 1] * C);
  return o;
};
export default {
  pads: [
    { b: 255, y: Y },
    { b: 103, y: Y },
    { b: 256, y: 46.2 },
    { b: 104, y: 46.2 },
    { b: 257, y: 46.6 },
  ],
  clear: [
    W(-45, -9.5, 45, -9.5, 45, 5.2, -45, 5.2),
    W(-15, -19, 0, -19, 0, -3, -15, -3),
    WR(-340.4, -226.2, 39, -21.5, 59, -21.5, 59, -2.5, 39, -2.5),
    WR(-340.4, -226.2, 52, -28, 62, -28, 62, -14, 52, -14),
  ],
  cuts: [[-278, -215, -262, -211, -265, -231, -284, -231]],
  parts: [wa, wb, wc, read1, read2, wall5],
};
