// Solid things: a grid of everything that stands still and a list of everything that moves.
// Shapes are circles (trunks, posts, people) or boxes turned by yaw (cars, benches, walls, tum-tums).
const G = new Map(),
  C = 8,
  { abs, max, sign, floor, hypot, sin, cos } = Math,
  key = (i, j) => (i + 400) * 4096 + j + 400,
  cell = (x, z) => key(floor(x / C), floor(z / C));
const put = (e) => {
  const k = cell(e.x, e.z),
    a = G.get(k);
  a ? a.push(e) : G.set(k, [e]);
  return e;
};
export const circle = (x, z, r, i = -1) => put({ x, z, r, hl: 0, i });
export const box = (x, z, w, l, a, o) => put({ x, z, r: 0, hw: w / 2, hl: l / 2, s: sin(a), c: cos(a), i: -1, ...o }); // l runs along the yaw
export const drop = (e) => {
  const a = G.get(cell(e.x, e.z)),
    i = a ? a.indexOf(e) : -1;
  if (i >= 0) a.splice(i, 1);
};
export const movers = []; // refilled every frame: {x,z,s,c,hw,hl,r,v,o}
// things indoors carry the heights y0 and y1 they fill. Say how high your feet are, or get only what stands at ground level
const off = (e, y) => e.y1 !== undefined && (y === undefined ? e.up : y + 1.6 < e.y0 || y + 0.45 > e.y1);
export function each(x, z, f, y) {
  const a = floor(x / C),
    b = floor(z / C);
  for (let i = a - 1; i <= a + 1; i++)
    for (let j = b - 1; j <= b + 1; j++) {
      const L = G.get(key(i, j));
      if (L) for (const e of L) if (!off(e, y)) f(e);
    }
}
// distance from a point to the outline of e, negative inside. hit is the way out
export const hit = { x: 0, z: 0 };
export function gap(e, x, z) {
  const dx = x - e.x,
    dz = z - e.z;
  if (!e.hl) {
    const d = hypot(dx, dz) || 1e-4;
    hit.x = dx / d;
    hit.z = dz / d;
    return d - e.r;
  }
  const u = dx * e.c - dz * e.s,
    v = dx * e.s + dz * e.c,
    p = abs(u) - e.hw,
    q = abs(v) - e.hl;
  let a = 0,
    b = 0,
    d;
  if (p > 0 || q > 0) {
    a = max(p, 0);
    b = max(q, 0);
    d = hypot(a, b);
    a *= sign(u) / d;
    b *= sign(v) / d;
  } else if (p > q) {
    d = p;
    a = sign(u) || 1;
  } else {
    d = q;
    b = sign(v) || 1;
  }
  hit.x = a * e.c + b * e.s;
  hit.z = -a * e.s + b * e.c;
  return d - e.r;
}
export function near(x, z, d, y) {
  const a = floor(x / C),
    b = floor(z / C);
  for (let i = a - 1; i <= a + 1; i++)
    for (let j = b - 1; j <= b + 1; j++) {
      const L = G.get(key(i, j));
      if (L) for (const e of L) if (!off(e, y) && gap(e, x, z) < d) return true;
    }
  return false;
}
