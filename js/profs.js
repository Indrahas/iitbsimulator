// The real professors, as the official pages of the institute list them: a notice board beside the entrance of every department,
// and a few people outdoors near their department. Data only: name, title, research, courses, source. The figures are generic; the clothes and
// the faces come from the same generator as everybody else's and resemble nobody. Only people about whom an official page says "he" or "she" get one.
import * as THREE from 'three';
import { D, ground, buildingAt, lakeAt, lampLit, Geo, col, mobile } from './core.js';
import { onRoad } from './world.js';
import { box, near } from './solid.js';
import { SPOTS, ARRIVE, inPlace, floorAt, blockAt } from './inside.js';
const { sin, cos, abs, hypot, atan2, min, max, ceil, PI } = Math,
  W = 1.9,
  H = 1.24,
  FIGURES = 45,
  APART = 90;
export const placed = { boards: 0, figures: 0, left: [] }; // for tests: who found no board
export function makeProfs(scene, items) {
  const all = D.profs || [],
    boards = [],
    homes = new Map(),
    by = new Map();
  for (const p of all) {
    if (!by.has(p.dept)) {
      by.set(p.dept, []);
      homes.set(p.dept, new Set());
    }
    by.get(p.dept).push(p);
    if (p.building) homes.get(p.dept).add(p.building);
  }
  // a building the map has no name for is found by a place inside it; its way in is the wall that is nearest to a road
  const INSIDE = { 'IEOR Building': 'IEOR Library' },
    door = (b) => {
      const r = b.r[0],
        n = r.length / 2;
      let q = null,
        m = 1e9,
        A = 0;
      for (let i = 0; i < n; i++) {
        const j = (i + 1) % n;
        A += r[i * 2] * r[j * 2 + 1] - r[j * 2] * r[i * 2 + 1];
      }
      for (let i = 0; i < n; i++) {
        const j = (i + 1) % n,
          dx = r[j * 2] - r[i * 2],
          dz = r[j * 2 + 1] - r[i * 2 + 1],
          L = hypot(dx, dz);
        if (L < 4.5) continue;
        const s = A > 0 ? 1 : -1,
          nx = (dz / L) * s,
          nz = (-dx / L) * s,
          x = (r[i * 2] + r[j * 2]) / 2,
          z = (r[i * 2 + 1] + r[j * 2 + 1]) / 2;
        let d = 2;
        while (d < 60 && !onRoad(x + nx * d, z + nz * d, -1, 0.2) && !buildingAt(x + nx * d, z + nz * d)) d += 1;
        if (buildingAt(x + nx * d, z + nz * d)) d += 60;
        if (d < m) {
          m = d;
          q = { x, z, nx, nz, tx: dx / L, tz: dz / L, L };
        }
      }
      return q;
    };
  const at = (n) =>
      items.find((i) => i.n === n && i.b) ||
      (() => {
        const i = INSIDE[n] && items.find((i) => i.n === INSIDE[n]),
          b = i && buildingAt(i.x, i.z);
        return b ? { n, x: b.x, z: b.z, b: { a: b.a, door: b.door || door(b) }, all: [b] } : undefined;
      })(),
    level = (x, z) => (inPlace(x, z) ? floorAt(x, z, ground(x, z) + 0.5) : ground(x, z));
  // the way in: where the open buildings let you arrive, else the door in the wall. n points away from the building
  const entry = (i) => {
    const a = ARRIVE.find((q) => q.name === i.n),
      d = i.b.door || i.all.find((q) => q.door)?.door;
    if (a) {
      const s = sin(a.yaw),
        c = cos(a.yaw);
      return { x: a.x, z: a.z, nx: -s, nz: -c, tx: c, tz: -s, w: 1.6, N: [-0.6, 0.6, 1.8, -1.8, 3.2, 4.6] };
    }
    return (
      d && {
        x: d.x,
        z: d.z,
        nx: d.nx,
        nz: d.nz,
        tx: d.tx,
        tz: d.tz,
        w: min(d.L * 0.7, i.b.a > 900 ? 7 : 4.4) / 2 + 0.5,
        N: [1.1, 1.8, 2.7, 3.6, 4.8, 6.2],
      }
    );
  };
  const open = (x, z, r = 0.3) => {
    if (buildingAt(x, z) || near(x, z, r) || onRoad(x, z, -1, 0.2)) return false;
    const w = lakeAt(x, z),
      y = level(x, z);
    return !(w && w.lvl - y > -0.1) && !blockAt(x, y + 0.6, z) && !blockAt(x, y + 1.7, z);
  };
  // the board needs its own width free, and room for you to stand and read
  const fits = (x, z, nx, nz, k = 1) => {
    const tx = nz,
      tz = -nx,
      y = level(x, z);
    if (boards.some((b) => hypot(b.x - x, b.z - z) < 2.5)) return false;
    for (const u of [-1, -0.5, 0, 0.5, 1])
      if (!open(x + tx * u, z + tz * u, 0.12) || abs(level(x + tx * u, z + tz * u) - y) > 0.28 * k) return false;
    for (const n of [0.8, 1.6, 2.3])
      if (buildingAt(x + nx * n, z + nz * n) || near(x + nx * n, z + nz * n, 0.32) || abs(level(x + nx * n, z + nz * n) - y) > 0.55 * k)
        return false;
    return true;
  };
  for (const [dept, people] of by)
    for (const n of homes.get(dept)) {
      const i = at(n),
        e = i && entry(i);
      let q = null;
      if (e)
        for (const u of [1.3, 2.4, 3.6, 5, 6.6, 8.4, 10.6, 13])
          for (const s of [1, -1])
            for (const v of e.N) {
              if (q) break;
              const x = e.x + e.tx * (e.w + u) * s + e.nx * v,
                z = e.z + e.tz * (e.w + u) * s + e.nz * v;
              if (fits(x, z, e.nx, e.nz)) q = { x, z };
            }
      // a road right along the wall: close to the wall, further from the door
      if (e)
        for (const u of [1.3, 2.4, 3.6, 5, 6.6, 8.4, 10.6, 13, 16, 19])
          for (const s of [1, -1])
            for (const v of [0.8, 0.6]) {
              if (q) break;
              const x = e.x + e.tx * (e.w + u) * s + e.nx * v,
                z = e.z + e.tz * (e.w + u) * s + e.nz * v;
              if (fits(x, z, e.nx, e.nz)) q = { x, z };
            }
      // a steep or crowded entrance: the nearest free place around it, still facing away from the building and never in the way of the door
      if (e)
        for (let l = 2; l < 24 && !q; l += 0.8)
          for (let a = 0; a < 6.28 && !q; a += 0.35) {
            const x = e.x + e.nx * 2 + sin(a) * l,
              z = e.z + e.nz * 2 + cos(a) * l;
            if (abs((x - e.x) * e.tx + (z - e.z) * e.tz) < e.w + 1 && (x - e.x) * e.nx + (z - e.z) * e.nz < 9) continue;
            if (fits(x, z, e.nx, e.nz, 1.7)) q = { x, z };
          }
      if (q) boards.push({ ...q, y: level(q.x, q.z), nx: e.nx, nz: e.nz, yaw: atan2(e.nx, e.nz), dept, at: n, people });
      else placed.left.push([dept, n]);
    }
  for (const [dept, h] of homes) if (!h.size) placed.left.push([dept, 'no building known']);
  placed.boards = boards.length;
  if (boards.length) draw(scene, boards);
  // ---- people outdoors: near their own building, at most three within a stone's throw of each other
  const men = [];
  for (const p of all) {
    const w = p.pronoun === 'she' ? 'q' : p.pronoun === 'he' ? 'p' : '';
    if (!w || men.length >= FIGURES) continue;
    const i = p.building && at(p.building),
      e = i && entry(i);
    if (!e) continue;
    let q = null;
    for (let k = 0; k < 90 && !q; k++) {
      const a = men.length * 2.4 + k * 2.399,
        r = 5 + k * 0.24,
        x = e.x + e.nx * 6 + sin(a) * r,
        z = e.z + e.nz * 6 + cos(a) * r;
      if (
        inPlace(x, z) ||
        !open(x, z, 0.55) ||
        onRoad(x, z, -1, 0.6) ||
        abs(ground(x + 1, z) - ground(x - 1, z)) > 0.5 ||
        abs(ground(x, z + 1) - ground(x, z - 1)) > 0.5
      )
        continue;
      if (
        boards.some((b) => hypot(b.x - x, b.z - z) < 3.4) ||
        SPOTS.some((s) => hypot(s.x - x, s.z - z) < 3) ||
        men.some((m) => hypot(m.x - x, m.z - z) < 5)
      )
        continue;
      q = { x, z };
    }
    if (!q) continue;
    const L = men.filter((m) => hypot(m.x - q.x, m.z - q.z) < APART);
    if (L.length > 2 || L.some((m) => men.filter((o) => o !== m && hypot(m.x - o.x, m.z - o.z) < APART).length > 1)) continue;
    men.push(q);
    SPOTS.push({
      ...q,
      y: null,
      yaw: atan2(e.nx, e.nz) + ((men.length % 5) - 2) * 0.5,
      who: w,
      at: p.building,
      seat: 0,
      hub: null,
      prof: p,
    });
  }
  placed.figures = men.length;
  return boards;
}
// two posts, a panel and a sheet with the names. All boards are two meshes: wood and paper
function draw(scene, L) {
  const G = new Geo(),
    F = new Geo(['uv', 2]),
    wood = col('#6b4a30'),
    dark = col('#3a3f3e'),
    white = col('#ffffff'),
    K = mobile ? 0.5 : 1,
    cw = 416 * K,
    ch = 272 * K,
    C = 5,
    c = document.createElement('canvas');
  c.width = cw * C;
  c.height = ch * ceil(L.length / C);
  const g = c.getContext('2d'),
    tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  const paper = () => {
    L.forEach((b, k) => {
      const x = (k % C) * cw,
        y = ((k / C) | 0) * ch,
        fit = (s, w, z, f) => {
          do g.font = `${f} ${z}px Mukta,sans-serif`;
          while (g.measureText(s).width > w && (z -= 0.5 * K) > 7 * K);
        };
      g.fillStyle = '#f4f0e2';
      g.fillRect(x, y, cw, ch);
      g.fillStyle = '#1f4f3c';
      g.fillRect(x, y, cw, 62 * K);
      g.fillStyle = '#fff';
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      fit(b.dept, cw - 24 * K, 30 * K, 600);
      g.fillText(b.dept, x + cw / 2, y + 33 * K);
      g.fillStyle = '#2b3532';
      g.textAlign = 'left';
      const n = b.people.length,
        s = min(31 * K, (ch - 80 * K) / n);
      b.people.forEach((p, i) => {
        fit(p.name, cw - 44 * K, min(22 * K, s * 0.8), 500);
        g.fillText(p.name, x + 22 * K, y + 80 * K + s * (i + 0.5));
      });
    });
    tex.needsUpdate = true;
  };
  paper();
  document.fonts?.ready.then(paper);
  L.forEach((b, k) => {
    const s = sin(b.yaw),
      q = cos(b.yaw),
      P = (u, y, v) => [b.x + q * u + s * v, b.y + y, b.z - s * u + q * v];
    for (const u of [-W / 2 + 0.05, W / 2 - 0.05]) {
      const p = P(u, 0, -0.03);
      G.box(p[0], p[1] - 0.4, p[2], 0.08, 2.62, 0.08, dark, b.yaw);
    }
    G.box(b.x, b.y + 0.88, b.z, W + 0.1, H + 0.1, 0.05, wood, b.yaw);
    const u0 = ((k % C) * cw) / c.width,
      v1 = 1 - (((k / C) | 0) * ch) / c.height,
      u1 = u0 + cw / c.width,
      v0 = v1 - ch / c.height,
      N = [s, 0, q],
      i = [
        [-W / 2, 0, u0, v0],
        [W / 2, 0, u1, v0],
        [W / 2, H, u1, v1],
        [-W / 2, H, u0, v1],
      ].map(([u, y, a, d]) => F.v(...P(u, 0.93 + y, 0.03), ...N, white, { uv: [a, d] }));
    F.quad(...i);
    box(b.x, b.z, W + 0.1, 0.14, b.yaw);
  });
  const m = new THREE.Mesh(G.build(), lampLit(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.8 }))),
    f = new THREE.Mesh(
      F.build(),
      lampLit(new THREE.MeshStandardMaterial({ map: tex, roughness: 0.75 }), (s) => {
        s.fragmentShader = s.fragmentShader.replace('lamp()*uNight*2.6', '(lamp()*2.+.14)*uNight');
      }),
    );
  m.castShadow = m.receiveShadow = f.receiveShadow = true;
  scene.add(m, f);
}
