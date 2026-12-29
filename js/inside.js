// Buildings you can walk into. Everything in the open world stands on the ground; here there are floors above floors.
// This file answers three questions for whoever moves: what floor is under me, is my way blocked at this height, and
// does this wall hide the camera. kit.js draws the walls, floors, stairs and furniture and registers them here.
import { D, ground, buildingAt, inRing } from './core.js';
import { box } from './solid.js';
const { abs, floor, min, max, hypot, sin, cos, round } = Math,
  C = 2,
  key = (x, z) => (floor(x / C) + 2000) * 8192 + floor(z / C) + 2000;
const FG = new Map(),
  BG = new Map(); // floors and blocks, by 2 m cell
export const PLACES = [],
  SPOTS = [],
  ARRIVE = [];
function put(G, e, pad) {
  // files a turned box or a polygon under every cell it touches
  let a, b, c, d;
  if (e.ring) {
    a = c = e.ring[0];
    b = d = e.ring[1];
    for (let i = 0; i < e.ring.length; i += 2) {
      a = min(a, e.ring[i]);
      c = max(c, e.ring[i]);
      b = min(b, e.ring[i + 1]);
      d = max(d, e.ring[i + 1]);
    }
  } else {
    const p = abs(e.hw * e.c) + abs(e.hl * e.s),
      q = abs(e.hw * e.s) + abs(e.hl * e.c);
    a = e.x - p;
    c = e.x + p;
    b = e.z - q;
    d = e.z + q;
  }
  for (let i = floor((a - pad) / C); i <= floor((c + pad) / C); i++)
    for (let j = floor((b - pad) / C); j <= floor((d + pad) / C); j++) {
      const k = (i + 2000) * 8192 + j + 2000,
        L = G.get(k);
      L ? L.push(e) : G.set(k, [e]);
    }
  return e;
}
const holds = (e, x, z, p = 0) => {
  if (e.ring) {
    if (!inRing(e.ring, x, z)) return false;
    if (e.holes) for (const h of e.holes) if (inRing(h, x, z)) return false;
    return true;
  }
  const dx = x - e.x,
    dz = z - e.z;
  return abs(dx * e.c - dz * e.s) <= e.hw + p && abs(dx * e.s + dz * e.c) <= e.hl + p;
};
// ---- filed by the kit. y are heights above the sea, like everywhere else
export const addFloor = (e) => put(FG, e, 0),
  addBlock = (e) => put(BG, e, 0.1);
// a thing bodies bump into, cut into short pieces so that the 8 m grid of solid.js always finds it
export function addBody(x, z, w, l, a, y0, y1, base) {
  const n = max(1, Math.ceil(l / 6)),
    s = sin(a),
    c = cos(a),
    up = y0 > base + 1.7;
  for (let i = 0; i < n; i++) {
    const v = ((i + 0.5) / n - 0.5) * l;
    box(x + v * s, z + v * c, w, l / n, a, { y0, y1, up });
  }
}
// ---- questions
export function floorAt(x, z, y, foot) {
  // highest thing you can stand on that is at most one big step above y
  let f = ground(x, z) + 0.16;
  const L = FG.get(key(x, z));
  if (!L) return f;
  const lim = (y ?? f) + 0.62;
  let pit = null;
  for (const e of L) {
    if (!holds(e, x, z)) continue;
    let h = e.y;
    if (e.k) {
      const v = (x - e.x) * e.s + (z - e.z) * e.c + e.hl;
      h = foot ? e.y + min(e.n, floor(v / e.run) + 1) * e.rise : e.y + min(1, v / (2 * e.hl) + 0.04) * e.k;
    }
    if (e.pit && h < f && (y ?? f) < f - 0.3) pit = max(pit ?? -1e9, h);
    if (h <= lim && h > f) f = h;
  }
  return pit ?? f;
}
export function lowFloors(step, f) {
  for (const [k, L] of FG) {
    const i = floor(k / 8192) - 2000,
      j = (k % 8192) - 2000;
    for (let x = ceil_((i * C) / step) * step; x < (i + 1) * C; x += step)
      for (let z = ceil_((j * C) / step) * step; z < (j + 1) * C; z += step) {
        const g = ground(x, z);
        for (const e of L) {
          if (e.pit) continue;
          const h = e.y + (e.k ? e.k * 0.5 : 0);
          if (h > g - 0.06 && h < g + 0.42 && holds(e, x, z)) {
            f(x, z);
            break;
          }
        }
      }
  }
}
const ceil_ = Math.ceil;
export const PAVED = []; // paving laid straight on uneven ground, as rings of [x,z]
export const inPlace = (x, z) => FG.has(key(x, z));
export function blockAt(x, y, z) {
  const L = BG.get(key(x, z));
  if (L) for (const e of L) if (y > e.y0 - 0.03 && y < e.y1 + 0.03 && holds(e, x, z)) return true;
  return false;
}
export function solidAt(x, z, y) {
  // may feet at height y go here? y null: only what is solid from top to bottom counts
  const b = buildingAt(x, z);
  if (b && !b.open) return true;
  if (y == null) return !!b;
  const L = BG.get(key(x, z));
  if (L) for (const e of L) if (e.vol && y + 1.6 > e.y0 && y + 0.6 < e.y1 && holds(e, x, z)) return true;
  return floorAt(x, z, y) < y - 0.95;
}
export const sightAt = (x, y, z) => {
  const b = buildingAt(x, z);
  return (b && !b.open && b.top > y - 0.25) || blockAt(x, y, z);
};
// ---- level the ground under a place, so that floors and lawn meet at the door
export function level(pads) {
  const X0 = -1880,
    Z0 = -1580,
    S = 10,
    { H, NX } = D,
    W = new Map();
  for (const p of pads) {
    const r = p.ring || D.buildings[p.b].r[0];
    let a = 1e9,
      b = 1e9,
      c = -1e9,
      d = -1e9;
    for (let i = 0; i < r.length; i += 2) {
      a = min(a, r[i]);
      c = max(c, r[i]);
      b = min(b, r[i + 1]);
      d = max(d, r[i + 1]);
    }
    if (p.tight) {
      for (let i = floor((a - X0) / S); i <= (c - X0) / S + 1; i++)
        for (let j = floor((b - Z0) / S); j <= (d - Z0) / S + 1; j++) if (inRing(r, X0 + i * S, Z0 + j * S)) W.set(j * NX + i, p.y);
      continue;
    }
    for (let x = a; x <= c + 1.9; x += 2)
      for (let z = b; z <= d + 1.9; z += 2) {
        if (!inRing(r, x, z) && !inRing(r, x - 1, z - 1) && !inRing(r, x + 1, z + 1)) continue;
        const i = floor((x - X0) / S),
          j = floor((z - Z0) / S);
        for (const [u, v] of [
          [0, 0],
          [1, 0],
          [0, 1],
          [1, 1],
        ])
          W.set((j + v) * NX + i + u, p.y);
      }
  }
  const soft = new Map();
  for (const [k, y] of W)
    for (let u = -1; u <= 1; u++)
      for (let v = -1; v <= 1; v++) {
        const q = k + v * NX + u;
        if (W.has(q)) continue;
        const s = soft.get(q) || [0, 0];
        s[0] += y;
        s[1]++;
        soft.set(q, s);
      }
  for (const [k, y] of W) H[k] = y;
  for (const [k, [a, n]] of soft) H[k] = H[k] * 0.5 + (a / n) * 0.5;
}
// ---- daylight: how much open sky a point sees through doors, windows and gaps. Kept on a coarse grid of cells.
// data/light.json holds the finished cells for the whole campus (bakeLight writes it), whatever is missing is worked out on the spot
const Q = [2, 1.5, 2],
  R = [];
for (const [e, n, w] of [
  [1.45, 1, 1],
  [0.95, 6, 1],
  [0.45, 8, 0.75],
  [0.1, 8, 0.42],
])
  for (let i = 0; i < n; i++) {
    const a = ((i + 0.5 * (e < 0.9 ? 1 : 0)) / n) * 6.2832;
    R.push([cos(a) * cos(e), sin(e), sin(a) * cos(e), w]);
  }
const T = R.reduce((s, r) => s + r[3], 0),
  lit = new Map(),
  cell = (i, j, k) => ((i + 512) * 1024 + k + 512) * 128 + j;
function sky(i, j, k) {
  const x = (i + 0.5) * Q[0],
    y = (j + 0.5) * Q[1],
    z = (k + 0.5) * Q[2];
  if (blockAt(x, y, z) || y < ground(x, z)) return -1;
  let v = 0;
  for (const r of R) {
    let t = 0.35,
      ok = true;
    for (; t < 15; t += 0.32)
      if (blockAt(x + r[0] * t, y + r[1] * t, z + r[2] * t)) {
        ok = false;
        break;
      }
    if (ok) v += r[3];
    else if (t > 5) v += r[3] * 0.1;
  }
  return v / T;
}
export const lightStats = { baked: 0, missed: 0 };
export function daylight() {
  if (!lit.size && D.light?.n) {
    const b = atob(D.light.d);
    let id = 0,
      p = 0;
    for (let q = 0; q < D.light.n; q++) {
      let v = 0,
        s = 0,
        c;
      do {
        c = b.charCodeAt(p++);
        v += (c & 127) * 2 ** s;
        s += 7;
      } while (c > 127);
      id += v;
      c = b.charCodeAt(p++);
      lit.set(id, c === 255 ? -1 : c / 254);
    }
    lightStats.baked = lit.size;
  }
  const at = (i, j, k) => {
    const id = cell(i, j, k),
      m = lit.get(id);
    if (m !== undefined) return m;
    lightStats.missed++;
    const v = sky(i, j, k);
    lit.set(id, v);
    return v;
  };
  // the eight cells round the last point: the next corner of a wall is mostly among the same ones
  const box = new Float64Array(8);
  let bi = NaN,
    bj = 0,
    bk = 0,
    have = 0;
  return (x, y, z) => {
    const a = x / Q[0] - 0.5,
      b = y / Q[1] - 0.5,
      c = z / Q[2] - 0.5,
      i = floor(a),
      j = floor(b),
      k = floor(c),
      u = a - i,
      v = b - j,
      w = c - k;
    if (i !== bi || j !== bj || k !== bk) {
      bi = i;
      bj = j;
      bk = k;
      have = 0;
    }
    let s = 0,
      n = 0;
    for (let p = 0; p < 8; p++) {
      const q = (p & 1 ? u : 1 - u) * (p & 2 ? v : 1 - v) * (p & 4 ? w : 1 - w);
      if (q < 0.02) continue;
      if (!(have & (1 << p))) {
        box[p] = at(i + (p & 1), j + ((p >> 1) & 1), k + (p >> 2));
        have |= 1 << p;
      }
      const l = box[p];
      if (l >= 0) {
        s += l * q;
        n += q;
      }
    }
    return n ? s / n : 0;
  };
}
// all cells once more with everything standing, packed: steps between cell numbers, then the value
export function bakeLight() {
  const ids = [...lit.keys()].sort((a, b) => a - b),
    o = [];
  let was = 0;
  for (const id of ids) {
    const j = id % 128,
      r = (id - j) / 128,
      k = (r % 1024) - 512,
      i = (r - (k + 512)) / 1024 - 512,
      v = sky(i, j, k);
    let d = id - was;
    was = id;
    while (d > 127) {
      o.push((d % 128) + 128);
      d = floor(d / 128);
    }
    o.push(d);
    o.push(v < 0 ? 255 : round(v * 254));
  }
  let t = '';
  for (const c of o) t += String.fromCharCode(c);
  return JSON.stringify({ n: ids.length, d: btoa(t) });
}
