// Street furniture and big infrastructure at their OpenStreetMap positions, plus parked cycles, cars and the campus wall.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { split } from './split.js';
import { D, ground, farGround, rng, lampLit, Geo, col, mobile, buildingAt, lakeAt, X0, X1, Z0, Z1 } from './core.js';
import { onRoad, resample, obb } from './world.js';
import { box, circle, drop, near as solidNear } from './solid.js';
import { scootGeo, cycleGeo } from './cast.js';
import { inPlace } from './inside.js';
import { opened } from './streets.js';
import { makeCars, dressUp, LOT } from './cars.js';
const mat = (o = {}) =>
  lampLit(
    new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.8, ...o }),
    (s) => {
      s.fragmentShader = s.fragmentShader.replace(
        '#include <color_fragment>',
        '#include <color_fragment>\ndiffuseColor.rgb*=.84+.24*vn(vWp.xz*1.7+vWp.y*2.);',
      );
      s.vertexShader = s.vertexShader.replace(
        '#include <color_vertex>',
        `#include <color_vertex>
#ifdef USE_INSTANCING_COLOR
if(min(color.r,min(color.g,color.b))<.985)vColor.xyz=color.xyz;
#endif`,
      );
    },
    { shadeK: '*.8' },
  ); // only white parts take the instance colour
export function makeProps(scene) {
  const P = D.props,
    R = rng(41),
    S = new Geo(),
    F = new Geo(),
    c = Object.fromEntries(
      Object.entries({
        steel: '#7d8486',
        dark: '#33383a',
        conc: '#a8a499',
        green: '#2f6b45',
        blue: '#1f5b96',
        wood: '#7a5233',
        white: '#dcd9cc',
        stone: '#80705c',
        rust: '#7a4a33',
        red: '#a5382a',
        yel: '#d6a31c',
      }).map(([k, v]) => [k, col(v)]),
    );
  // nearest road direction, so benches and shelters face the right way
  const RP = [];
  D.roads.ways.forEach((w) => {
    if (w.w < 3) return;
    const q = resample(w, 5);
    q.forEach((p, i) => {
      const a = q[Math.max(0, i - 1)],
        b = q[Math.min(q.length - 1, i + 1)];
      RP.push([p[0], p[1], Math.atan2(b[0] - a[0], b[1] - a[1]), w.w / 2]);
    });
  });
  const near = (x, z) => {
    let b = 1e9,
      r = null;
    for (const p of RP) {
      const d = (p[0] - x) ** 2 + (p[1] - z) ** 2;
      if (d < b) {
        b = d;
        r = p;
      }
    }
    return r;
  };
  const taken = (x, z) => inPlace(x, z) || opened(x, z),
    inr = (x, z) => {
      if (x < X0 + 10 || x > X1 - 10 || z < Z0 + 10 || z > Z1 - 10 || taken(x, z)) return false;
      const o = off(x, z, 1.1);
      return !taken(o.x, o.z);
    },
    off = (x, z, o) => {
      const r = near(x, z),
        dx = x - r[0],
        dz = z - r[1],
        s = Math.sign(dx * Math.cos(r[2]) - dz * Math.sin(r[2])) || 1,
        nx = Math.cos(r[2]) * s,
        nz = -Math.sin(r[2]) * s,
        d = dx * nx + dz * nz,
        k = Math.max(d, r[3] + o);
      return { x: r[0] + nx * k + (dx - nx * d), z: r[1] + nz * k + (dz - nz * d), a: Math.atan2(-nx, -nz) };
    };
  const B = (G, o, lx, y, lz, w, h, d, cl) => {
      const s = Math.sin(o.a),
        k = Math.cos(o.a);
      G.box(o.x + lx * k + lz * s, ground(o.x, o.z) + y, o.z - lx * s + lz * k, w, h, d, cl, o.a);
    },
    hard = (o, lx, lz, w, l) => {
      const s = Math.sin(o.a),
        k = Math.cos(o.a);
      box(o.x + lx * k + lz * s, o.z - lx * s + lz * k, w, l, o.a);
    };
  for (const p of P.bus) {
    if (!inr(...p)) continue;
    const o = off(p[0], p[1], 1.9);
    if (buildingAt(o.x, o.z)) continue;
    for (const x of [-1.7, 1.7]) B(S, o, x, -0.2, -0.6, 0.1, 2.7, 0.1, c.steel);
    B(S, o, 0, 2.42, -0.1, 4.2, 0.1, 1.9, c.blue);
    B(S, o, 0, 0.55, -0.66, 3.6, 1.5, 0.05, c.white);
    B(S, o, 0, 0.42, -0.35, 3, 0.07, 0.42, c.steel);
    B(S, o, 2.3, 0, 0.5, 0.07, 2.9, 0.07, c.steel);
    B(S, o, 2.3, 2.4, 0.5, 0.7, 0.5, 0.05, c.red);
    hard(o, 0, -0.45, 3.7, 0.6);
    hard(o, 2.3, 0.5, 0.1, 0.1);
  }
  for (const p of P.bench) {
    if (!inr(...p)) continue;
    const o = off(p[0], p[1], 1.1);
    if (solidNear(o.x, o.z, 1.2, ground(o.x, o.z) + 0.2)) continue;
    B(S, o, 0, 0.38, 0, 1.7, 0.07, 0.45, c.wood);
    B(S, o, 0, 0.5, -0.24, 1.7, 0.42, 0.06, c.wood);
    for (const x of [-0.7, 0.7]) B(S, o, x, -0.1, 0, 0.1, 0.5, 0.42, c.conc);
    hard(o, 0, -0.02, 1.7, 0.5);
  }
  for (const p of P.bin) {
    if (!inr(...p)) continue;
    const o = off(p[0], p[1], 0.7);
    B(S, o, -0.28, -0.05, 0, 0.42, 0.85, 0.42, c.green);
    B(S, o, 0.28, -0.05, 0, 0.42, 0.85, 0.42, c.blue);
    hard(o, 0, 0, 0.98, 0.42);
  }
  for (const p of P.water) {
    if (!inr(...p) || buildingAt(p[0], p[1])) continue;
    const o = off(p[0], p[1], 1);
    B(S, o, 0, -0.1, 0, 1.1, 1.35, 0.6, c.steel);
    B(S, o, 0, 1.25, 0.05, 1.4, 0.08, 0.9, c.white);
    hard(o, 0, 0, 1.1, 0.6);
  }
  for (const p of P.tank) {
    const y = farGround(...p),
      n = 8;
    for (let i = 0; i < n; i++) {
      const a = (i / n) * 6.283;
      S.box(p[0] + Math.cos(a) * 4.4, y - 1, p[1] + Math.sin(a) * 4.4, 0.5, 17, 0.5, c.conc);
      box(p[0] + Math.cos(a) * 4.4, p[1] + Math.sin(a) * 4.4, 0.5, 0.5, 0);
    }
    for (let i = 0; i < 14; i++) {
      const a = (i / 14) * 6.283;
      S.box(p[0] + Math.cos(a) * 5, y + 15.5, p[1] + Math.sin(a) * 5, 2.5, 5.2, 0.5, c.white, -a + Math.PI / 2);
    }
    S.box(p[0], y + 15.3, p[1], 10, 0.4, 10, c.conc).box(p[0], y + 20.5, p[1], 9, 0.5, 9, c.conc);
  }
  // sculptures: simple stand-ins on plinths
  for (const p of P.art) {
    if (!inr(p[0], p[1]) || /Boat/.test(p[2])) continue;
    const o = off(p[0], p[1], 1.6),
      y = ground(o.x, o.z);
    if (buildingAt(o.x, o.z)) continue;
    S.box(o.x, y - 0.2, o.z, 1.9, 0.75, 1.9, c.stone);
    box(o.x, o.z, 1.9, 1.9, 0);
    const br = col('#5a4a33');
    if (/Pencil/.test(p[2])) {
      S.box(o.x, y + 0.5, o.z, 0.45, 3.2, 0.45, c.yel)
        .box(o.x, y + 3.7, o.z, 0.28, 0.4, 0.28, c.wood)
        .box(o.x, y + 4.1, o.z, 0.1, 0.25, 0.1, c.dark);
    } else if (/Zero/.test(p[2])) {
      for (let i = 0; i < 16; i++) {
        const a = (i / 16) * 6.283;
        S.box(o.x + Math.cos(a) * 0.95, y + 1.9 + Math.sin(a) * 1.35 - 0.2, o.z, 0.36, 0.5, 0.36, c.red);
      }
    } else if (/Tree/.test(p[2])) {
      S.box(o.x, y + 0.5, o.z, 0.3, 2, 0.3, br);
      for (let i = 0; i < 9; i++)
        S.box(o.x + (R() - 0.5) * 1.7, y + 2 + R() * 1.5, o.z + (R() - 0.5) * 1.7, 0.5, 0.5, 0.5, i % 2 ? c.green : br, R());
    } else {
      S.box(o.x, y + 0.5, o.z, 0.62, 1.35, 0.46, br).box(o.x, y + 1.85, o.z, 0.42, 0.42, 0.38, br);
    }
  }
  // pylons and their cables
  const wires = [];
  for (const p of P.tower) {
    const y = farGround(...p),
      H = 30,
      w = (f) => 3.2 * (1 - f * 0.8),
      L = (a, b) => {
        const dx = b[0] - a[0],
          dy = b[1] - a[1],
          dz = b[2] - a[2];
        wires.push(...a, ...b);
      };
    S.box(p[0], y, p[1], 0.01, 0.01, 0.01, c.steel);
    for (const u of [-3.2, 3.2]) for (const v of [-3.2, 3.2]) box(p[0] + u, p[1] + v, 0.35, 0.35, 0);
    for (let k = 0; k < 6; k++) {
      const f = k / 6,
        g = (k + 1) / 6,
        a = w(f),
        b = w(g),
        y0 = y + H * f,
        y1 = y + H * g;
      for (const [sx, sz] of [
        [1, 1],
        [1, -1],
        [-1, -1],
        [-1, 1],
      ]) {
        bar(S, [p[0] + sx * a, y0, p[1] + sz * a], [p[0] + sx * b, y1, p[1] + sz * b], 0.2, c.steel);
        bar(S, [p[0] + sx * a, y0, p[1] + sz * a], [p[0] - sz * b * 1, y1, p[1] + sx * b], 0.1, c.steel);
      }
    }
    for (const h of [20, 24, 28]) bar(S, [p[0] - 5, y + h, p[1] + 3], [p[0] + 5, y + h, p[1] - 3], 0.24, c.steel);
  }
  for (const l of P.lines) {
    if (l.k !== 'power') continue;
    const q = l.p;
    for (let i = 0; i + 3 < q.length; i += 2) {
      const A = [q[i], farGround(q[i], q[i + 1]), q[i + 1]],
        E = [q[i + 2], farGround(q[i + 2], q[i + 3]), q[i + 3]];
      for (const h of [20, 24, 28])
        for (const s of [-4.6, 4.6]) {
          let pv = null;
          for (let k = 0; k <= 14; k++) {
            const t = k / 14,
              x = A[0] + (E[0] - A[0]) * t + s,
              z = A[2] + (E[2] - A[2]) * t - s * 0.6,
              y = A[1] + (E[1] - A[1]) * t + h - 28 * t * (1 - t);
            if (pv) wires.push(...pv, x, y, z);
            pv = [x, y, z];
          }
        }
    }
  }
  if (wires.length) {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(wires, 3));
    const l = new THREE.LineSegments(g, new THREE.LineBasicMaterial({ color: '#3a4042', transparent: true, opacity: 0.7 }));
    l.layers.set(1);
    scene.add(l);
  }
  // the Metro Line 6 and Line 4 viaducts, still being built, and the Tansa water mains
  const walk = (q, step) => {
    const o = [];
    for (let i = 0; i + 3 < q.length; i += 2) {
      const l = Math.hypot(q[i + 2] - q[i], q[i + 3] - q[i + 1]),
        k = Math.max(1, Math.round(l / step));
      for (let j = 0; j < k; j++) o.push([q[i] + ((q[i + 2] - q[i]) * j) / k, q[i + 1] + ((q[i + 3] - q[i + 1]) * j) / k]);
    }
    o.push([q[q.length - 2], q[q.length - 1]]);
    return o;
  };
  const metro = P.lines.filter((l) => l.k === 'metro'),
    used = {};
  for (const l of metro) {
    if (used[l.n]) continue;
    used[l.n] = 1;
    const q = walk(l.p, 14),
      h = q.map((p) => farGround(...p)),
      sm = h.map((_, i) => {
        let s = 0,
          n = 0;
        for (let k = -9; k < 10; k++)
          if (h[i + k] != null) {
            s += h[i + k];
            n++;
          }
        return s / n + 12.5;
      });
    for (let i = 0; i < q.length - 1; i++) {
      const a = q[i],
        b = q[i + 1],
        L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1,
        nx = -(b[1] - a[1]) / L,
        nz = (b[0] - a[0]) / L,
        pt = (p, y, o, u) => [p[0] + nx * o, y + u, p[1] + nz * o],
        A = sm[i],
        E = sm[i + 1],
        sec = [
          [-4.6, 1.9],
          [-4.6, 0.6],
          [-2.4, -1.3],
          [2.4, -1.3],
          [4.6, 0.6],
          [4.6, 1.9],
        ];
      for (let k = 0; k < 5; k++) {
        const s = sec[k],
          t = sec[k + 1],
          dx = t[0] - s[0],
          dy = t[1] - s[1],
          m = Math.hypot(dx, dy);
        F.face([pt(a, A, ...s), pt(b, E, ...s), pt(b, E, ...t), pt(a, A, ...t)], [(nx * dy) / m, -dx / m, (nz * dy) / m], c.conc);
      }
      F.face([pt(a, A, -4.6, 0.7), pt(b, E, -4.6, 0.7), pt(b, E, 4.6, 0.7), pt(a, A, 4.6, 0.7)], [0, 1, 0], c.conc);
      if (i % 2 === 0) {
        const an = Math.atan2(nx, nz),
          mid = (x, z) => onRoad(x, z, -1, 0.6),
          at =
            [0, 3, -3, 6, -6, 9, -9, 12, -12]
              .map((t) => [a[0] + ((b[0] - a[0]) / L) * t, a[1] + ((b[1] - a[1]) / L) * t])
              .find((q) => !mid(q[0], q[1])) || (onRoad(a[0], a[1], -1, -3.2) ? null : a);
        if (at) {
          box(at[0], at[1], 2.1, 2.1, an);
          F.box(at[0], h[i] - 1, at[1], 2.1, A - h[i] - 2, 2.1, c.conc, an).box(at[0], A - 2.9, at[1], 2.4, 1.7, 6, c.conc, an);
        }
      }
    }
  }
  const st = {};
  for (const s of P.station) {
    if (st[s[2]]) continue;
    st[s[2]] = 1;
    const l = metro.find((m) => m.n === 'Line 6'),
      q = walk(l.p, 14);
    let b = 0,
      d = 1e9;
    q.forEach((p, i) => {
      const e = Math.hypot(p[0] - s[0], p[1] - s[1]);
      if (e < d) {
        d = e;
        b = i;
      }
    });
    const a = q[Math.max(0, b - 2)],
      e = q[Math.min(q.length - 1, b + 2)],
      an = Math.atan2(e[0] - a[0], e[1] - a[1]),
      y = farGround(...q[b]);
    F.box(q[b][0], y + 6.2, q[b][1], 19, 4.2, 120, col('#b9b5a9'), an)
      .box(q[b][0], y + 12.2, q[b][1], 17, 1, 120, c.conc, an)
      .box(q[b][0], y + 19.3, q[b][1], 20, 0.5, 124, col('#7e97a8'), an);
    for (let k = -5; k <= 5; k++)
      for (const s2 of [-8, 8])
        (box(q[b][0] + Math.sin(an) * k * 11.5 + Math.cos(an) * s2, q[b][1] + Math.cos(an) * k * 11.5 - Math.sin(an) * s2, 0.8, 0.8, an),
          F.box(
            q[b][0] + Math.sin(an) * k * 11.5 + Math.cos(an) * s2,
            y - 1,
            q[b][1] + Math.cos(an) * k * 11.5 - Math.sin(an) * s2,
            0.8,
            20.4,
            0.8,
            c.conc,
            an,
          ));
  }
  for (const l of P.lines) {
    if (l.k !== 'pipe') continue;
    const q = walk(l.p, 12);
    for (let i = 0; i < q.length - 1; i++) {
      const a = q[i],
        b = q[i + 1],
        ya = farGround(...a) + 1.3,
        yb = farGround(...b) + 1.3;
      if (onRoadSafe((a[0] + b[0]) / 2, (a[1] + b[1]) / 2)) continue;
      const L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1,
        nx = -(b[1] - a[1]) / L,
        nz = (b[0] - a[0]) / L;
      for (let k = 0; k < 8; k++) {
        const t = (k / 8) * 6.283,
          u = ((k + 1) / 8) * 6.283,
          r = 1.05,
          p = (q, y, g) => [q[0] + nx * Math.cos(g) * r, y + Math.sin(g) * r, q[1] + nz * Math.cos(g) * r],
          m = (t + u) / 2;
        F.face(
          [p(a, ya, t), p(b, yb, t), p(b, yb, u), p(a, ya, u)],
          [nx * Math.cos(m), Math.sin(m), nz * Math.cos(m)],
          k % 2 ? col('#6f7f7c') : col('#7a8a86'),
        );
      }
      box((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, 2.1, L, Math.atan2(b[0] - a[0], b[1] - a[1]));
      if (i % 2 === 0) F.box(a[0], ya - 3, a[1], 2.6, 2.3, 0.7, c.conc, Math.atan2(nx, nz) + Math.PI / 2);
    }
  }
  const sm = new THREE.Mesh(S.build(), mat()),
    fm = new THREE.Mesh(F.build(), mat({ side: THREE.DoubleSide }));
  for (const m of [sm, fm]) {
    m.castShadow = m.receiveShadow = true;
    scene.add(m);
    split(scene, m, 700);
  }
  // parked cycles at the stands and hostels, cars and scooters in the lots
  const M = new THREE.Matrix4(),
    Q = new THREE.Quaternion(),
    Y = new THREE.Vector3(0, 1, 0),
    one = new THREE.Vector3(1, 1, 1),
    V = new THREE.Vector3();
  const cyc = [],
    cars = [],
    bikes = [],
    pal = ['#2d6f8f', '#a33a2f', '#2b2b2d', '#3c6a45', '#8c8f92', '#b8862c'].map(col),
    cp = ['#e9e8e4', '#dcdcda', '#8f9396', '#3a3d40', '#8c2a24', '#27466b', '#b9b2a2'].map(col),
    free = (x, z, r = 1) =>
      !buildingAt(x, z) &&
      !buildingAt(x + r, z) &&
      !buildingAt(x - r, z) &&
      !buildingAt(x, z + r) &&
      !buildingAt(x, z - r) &&
      !onRoad(x, z, -1, 0.6) &&
      !lakeAt(x, z) &&
      !taken(x, z) &&
      !taken(x + r, z) &&
      !taken(x - r, z) &&
      !taken(x, z + r) &&
      !taken(x, z - r);
  const TG = new Set();
  for (let i = 0; i < D.tree.length; i += 3) TG.add(((D.tree[i] / 20) | 0) * 4096 + ((D.tree[i + 1] / 20) | 0));
  const tree = (x, z, r) => {
    for (let i = -1; i < 2; i++)
      for (let j = -1; j < 2; j++) if (TG.has(((((x + i * r) * 10) / 20) | 0) * 4096 + ((((z + j * r) * 10) / 20) | 0))) return true;
    return false;
  };
  const rack = (x, z, a, n) => {
    for (let i = 0; i < n; i++) {
      const u = (i - n / 2) * 0.55,
        px = x + Math.sin(a) * u,
        pz = z + Math.cos(a) * u;
      if (R() < 0.85 && free(px, pz, 0.6)) cyc.push([px, pz, a + Math.PI / 2 + (R() - 0.5) * 0.25, pal[(R() * 6) | 0]]);
    }
  };
  for (const p of P.cycles) {
    if (!inr(p[0], p[1])) continue;
    const r = near(p[0], p[1]);
    rack(p[0], p[1], r[2], 14 + ((R() * 12) | 0));
  }
  for (const b of D.buildings) {
    if (!(b.c === 'hostel' || b.c === 'academic') || b.a < 350) continue;
    const r = near(b.x, b.z),
      o = obb(b.r[0]);
    for (let t = 0; t < 8; t++) {
      const a = Math.atan2(r[0] - b.x, r[1] - b.z) + (R() - 0.5) * 1.6,
        d = Math.max(o.w, o.h) * 0.55 + 2 + t,
        x = b.x + Math.sin(a) * d,
        z = b.z + Math.cos(a) * d;
      if (free(x, z, 1.5)) {
        rack(x, z, r[2], 8 + ((R() * 12) | 0));
        break;
      }
    }
  }
  for (const a of D.land.areas) {
    if (a.k !== 'parking') continue;
    const o = obb(a.r[0]),
      n = Math.floor(o.w / 2.7);
    for (const s of [-1, 1])
      for (let i = 0; i < n; i++) {
        if (R() < 0.35) continue;
        const u = (i + 0.5) * 2.7 - o.w / 2,
          v = s * (o.h / 2 - 2.6),
          x = o.x + u * Math.cos(o.a) - v * Math.sin(o.a),
          z = o.z + u * Math.sin(o.a) + v * Math.cos(o.a);
        if (free(x, z, 1.6)) cars.push([x, z, -o.a + (s > 0 ? 0 : Math.PI), cp[(R() * 7) | 0]]);
      }
  }
  // cars pulled in along campus roads, scooters by the buildings
  for (const w of D.roads.ways) {
    if (!w.c || w.w < 5 || w.w > 9 || w.br) continue;
    const q = resample(w, 6.5);
    for (let i = 1; i < q.length - 1; i++) {
      if (R() > 0.085) continue;
      const a = q[i - 1],
        b = q[i + 1],
        an = Math.atan2(b[0] - a[0], b[1] - a[1]),
        s = R() < 0.5 ? 1 : -1,
        o = w.w / 2 + 1.15,
        x = q[i][0] + Math.cos(an) * o * s,
        z = q[i][1] - Math.sin(an) * o * s;
      if (
        buildingAt(x, z) ||
        buildingAt(x + 2.4, z) ||
        buildingAt(x - 2.4, z) ||
        buildingAt(x, z + 2.4) ||
        buildingAt(x, z - 2.4) ||
        lakeAt(x, z) ||
        tree(x, z, 1.9) ||
        cars.some((c) => Math.hypot(c[0] - x, c[1] - z) < 5)
      )
        continue;
      const near_ = near(x, z);
      if (Math.abs(Math.hypot(near_[0] - x, near_[1] - z)) < near_[3] + 0.7) continue;
      cars.push([x, z, an + (R() < 0.5 ? Math.PI : 0), cp[(R() * 7) | 0]]);
    }
  }
  for (const b of D.buildings) {
    if (b.c === 'out' || b.a < 300 || R() < 0.4) continue;
    const o = obb(b.r[0]),
      side = R() < 0.5 ? 1 : -1,
      u0 = (R() - 0.5) * o.w * 0.8;
    for (let t = 0; t < 3 + R() * 4; t++) {
      const u = u0 + t * 0.95,
        v = side * (o.h / 2 + 1.6),
        x = o.x + u * Math.cos(o.a) - v * Math.sin(o.a),
        z = o.z + u * Math.sin(o.a) + v * Math.cos(o.a);
      if (free(x, z, 1.1) && !tree(x, z, 1)) bikes.push([x, z, -o.a + (side > 0 ? 0 : Math.PI) + (R() - 0.5) * 0.25, pal[(R() * 6) | 0]]);
    }
  }
  // nobody parks on a hillside: leave out places steeper than 9 degrees
  cars.splice(
    0,
    1e9,
    ...cars.filter((c) => {
      const s = Math.sin(c[2]),
        k = Math.cos(c[2]),
        g = (u, v) => ground(c[0] + u * k + v * s, c[1] - u * s + v * k);
      return Math.max(Math.abs(g(0.7, 0) - g(-0.7, 0)) / 1.4, Math.abs(g(0, 1.2) - g(0, -1.2)) / 2.4) < 0.158;
    }),
  );
  // which car stands where: mostly small hatchbacks, two old taxis, a few mini trucks, the ambulance at the hospital
  {
    const R2 = rng(97),
      H = D.buildings.find((b) => /hospital/i.test(b.n || '')),
      pick = (x, z) => {
        let b = 1e9,
          r = -1;
        cars.forEach((c, i) => {
          const d = Math.hypot(c[0] - x, c[1] - z);
          if (d < b) {
            b = d;
            r = i;
          }
        });
        return b < 90 ? r : -1;
      },
      sp = {};
    if (H) {
      const i = pick(H.x, H.z);
      if (i >= 0) sp[i] = 'ambu';
    }
    for (const [i, k] of [
      [0.13, 'taxi'],
      [0.62, 'taxi'],
      [0.31, 'truck'],
      [0.78, 'truck'],
    ]) {
      const j = (cars.length * i) | 0;
      sp[j] = sp[j] || k;
    }
    makeCars(
      scene,
      cars.map((c, i) => {
        const s = Math.sin(c[2]),
          k = Math.cos(c[2]),
          u = (R2() - 0.5) * 0.16,
          v = (R2() - 0.5) * 0.36;
        return { x: c[0] + u * k + v * s, z: c[1] - u * s + v * k, yaw: c[2] + (R2() - 0.5) * 0.05, ...dressUp(R2, sp[i]) };
      }),
    );
  }
  // parked cycles and scooters: a good model close by, a simple one further off. You can take one and leave it anywhere
  const FAR = (mobile ? 260 : 420) ** 2;
  const fleet = (k, near, far, a, o, w, l) => {
    const N = a.length + 60,
      C = mobile ? 20 : 64,
      mk = (g, n) => {
        const m = new THREE.InstancedMesh(g, mat(o), n);
        m.setColorAt(0, cp[0]);
        m.castShadow = m.receiveShadow = true;
        m.frustumCulled = false;
        m.layers.set(1);
        m.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
        scene.add(m);
        return m;
      },
      A = mk(near, C),
      Z = mk(far, N),
      L = [];
    const E_ = new THREE.Euler(0, 0, 0, 'YXZ'),
      lay = (q) =>
        M.compose(
          V.set(q.x, ground(q.x, q.z) + 0.03 + (q.roll ? Math.abs(Math.sin(q.roll)) * 0.16 : 0), q.z),
          q.roll ? Q.setFromEuler(E_.set(0, q.yaw, q.roll)) : Q.setFromAxisAngle(Y, q.yaw),
          one,
        ).clone();
    const add = (x, z, yaw, c) => {
      const q = { k, x, z, yaw, c };
      q.m = lay(q);
      q.F = F_;
      q.e = box(x, z, w, l, yaw, { it: q });
      L.push(q);
      F_.dirty = true;
      return q;
    };
    // move: a car pushed it. roll: how far it has toppled over
    const F_ = {
      L,
      dirty: true,
      add,
      take(q) {
        const i = L.indexOf(q);
        if (i >= 0) L.splice(i, 1);
        drop(q.e);
        q.gone = 1;
        F_.dirty = true;
      },
      move(q, x, z, yaw, roll) {
        drop(q.e);
        Object.assign(q, { x, z, yaw, roll });
        q.m = lay(q);
        q.e = box(x, z, w, l, yaw, { it: q });
        F_.dirty = true;
      },
      draw(cam) {
        let n = 0,
          f = 0;
        for (const q of L) {
          const d = (q.x - cam.x) ** 2 + (q.z - cam.z) ** 2,
            t = d < 900 && n < C ? A : Z;
          if (d > FAR) continue; // too small to see from there
          const i = t === A ? n++ : f++;
          if (i >= (t === A ? C : N)) continue;
          t.setMatrixAt(i, q.m);
          t.setColorAt(i, q.c);
        }
        A.count = n;
        Z.count = Math.min(f, N);
        for (const m of [A, Z]) {
          m.visible = m.count > 0;
          m.instanceMatrix.needsUpdate = m.instanceColor.needsUpdate = true;
        }
        F_.dirty = false;
      },
    };
    a.forEach((p, i) => (add(...p).id = k[0] + i)); // the same number on every computer
    return F_;
  };
  const parked = {
      cycle: fleet('cycle', cycleGeo(), bicycle(), cyc, { roughness: 0.5 }, 0.42, 1.7),
      scooter: fleet('scooter', scootGeo('#ffffff'), scooter(), bikes, { roughness: 0.36 }, 0.56, 1.75),
    },
    was = new THREE.Vector3(1e9, 0, 0);
  return {
    cycles: cyc.length,
    cars: cars.length,
    parked,
    lot: LOT,
    tick(cam) {
      LOT.tick(cam);
      if (parked.cycle.dirty || parked.scooter.dirty || was.distanceToSquared(cam) > 16) {
        was.copy(cam);
        parked.cycle.draw(cam);
        parked.scooter.draw(cam);
      }
    },
  };
  function onRoadSafe(x, z) {
    return x > X0 && x < X1 && z > Z0 && z < Z1 && onRoad(x, z, -1, 2);
  }
  function onRoadFar(x, z) {
    const r = near(x, z);
    return Math.hypot(r[0] - x, r[1] - z) > r[3] + 16;
  }
}
function bar(G, a, b, w, c) {
  const dx = b[0] - a[0],
    dy = b[1] - a[1],
    dz = b[2] - a[2],
    l = Math.hypot(dx, dy, dz) || 1,
    u = Math.abs(dy) / l < 0.95 ? [-dz, 0, dx] : [1, 0, 0],
    ul = Math.hypot(...u) || 1;
  u[0] /= ul;
  u[2] /= ul;
  const v = [(dy * u[2] - dz * u[1]) / l, (dz * u[0] - dx * u[2]) / l, (dx * u[1] - dy * u[0]) / l],
    h = w / 2,
    p = (q, s, t) => [q[0] + u[0] * s * h + v[0] * t * h, q[1] + u[1] * s * h + v[1] * t * h, q[2] + u[2] * s * h + v[2] * t * h];
  for (const [s, t, n] of [
    [[1, 1], [1, -1], u],
    [[-1, -1], [-1, 1], u.map((q) => -q)],
    [[1, 1], [-1, 1], v],
    [[1, -1], [-1, -1], v.map((q) => -q)],
  ])
    G.face([p(a, ...s), p(b, ...s), p(b, ...t), p(a, ...t)], n, c);
}
export { bar, bicycle };
// white parts take the instance colour, dark parts stay dark
function bicycle() {
  const G = new Geo(),
    w = col('#fff'),
    k = col('#1d1d1f'),
    m = col('#777');
  for (const z of [-0.52, 0.52])
    for (let i = 0; i < 14; i++) {
      const a = (i / 14) * 6.283,
        b = ((i + 1) / 14) * 6.283;
      bar(G, [0, 0.34 + Math.sin(a) * 0.32, z + Math.cos(a) * 0.32], [0, 0.34 + Math.sin(b) * 0.32, z + Math.cos(b) * 0.32], 0.04, k);
      if (i < 7)
        bar(G, [0, 0.34 + Math.sin(a) * 0.3, z + Math.cos(a) * 0.3], [0, 0.34 - Math.sin(a) * 0.3, z - Math.cos(a) * 0.3], 0.008, m);
    }
  for (const [a, b] of [
    [
      [-0.52, 0.34],
      [-0.18, 0.78],
    ],
    [
      [-0.52, 0.34],
      [0, 0.32],
    ],
    [
      [0, 0.32],
      [-0.18, 0.86],
    ],
    [
      [0, 0.32],
      [0.36, 0.8],
    ],
    [
      [-0.16, 0.76],
      [0.36, 0.84],
    ],
    [
      [0.52, 0.34],
      [0.36, 0.98],
    ],
  ])
    bar(G, [0, a[1], a[0]], [0, b[1], b[0]], 0.04, w);
  G.box(0, 0.86, -0.2, 0.15, 0.06, 0.26, k).box(0, 0.98, 0.34, 0.52, 0.03, 0.04, k).box(0, 0.72, 0.66, 0.3, 0.22, 0.24, m);
  return G.build();
}
function scooter() {
  const G = new Geo(),
    w = col('#fff'),
    k = col('#18191b'),
    m = col('#666');
  for (const z of [-0.58, 0.62])
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * 6.283,
        b = ((i + 1) / 10) * 6.283;
      bar(G, [0, 0.27 + Math.sin(a) * 0.22, z + Math.cos(a) * 0.22], [0, 0.27 + Math.sin(b) * 0.22, z + Math.cos(b) * 0.22], 0.12, k);
    }
  G.box(0, 0.34, -0.42, 0.34, 0.38, 0.72, w)
    .box(0, 0.72, -0.4, 0.3, 0.1, 0.76, k)
    .box(0, 0.26, 0.12, 0.32, 0.08, 0.42, k)
    .box(0, 0.3, 0.46, 0.36, 0.62, 0.1, w)
    .box(0, 0.92, 0.42, 0.62, 0.05, 0.06, k)
    .box(0, 0.86, 0.5, 0.22, 0.2, 0.12, m);
  return G.build();
}
