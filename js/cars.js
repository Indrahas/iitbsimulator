// Cars: how they are built, how they drive, and who drives them. Everything faces +z, metres, y up from the road, +x is the left side.
import * as THREE from 'three';
import { D, U, ground, rng, lampLit, col, mobile, buildingAt, lakeAt, X0, X1, Z0, Z1 } from './core.js';
import { sit, reach, grip } from './motion.js';
import { box, drop, each, gap, hit, near, movers } from './solid.js';
import { floorAt, solidAt, inPlace } from './inside.js';
import { resample, onRoad } from './world.js';
const { sin, cos, tan, min, max, abs, hypot, atan2, asin, atan, sqrt, PI, floor, ceil, sign, exp, round } = Math,
  pow = Math.pow;
const clamp = (x, a, b) => (x < a ? a : x > b ? b : x),
  mix = (a, b, t) => a + (b - a) * t,
  ss = (a, b, x) => {
    x = clamp((x - a) / (b - a), 0, 1);
    return x * x * (3 - 2 * x);
  },
  wrap = (a) => atan2(sin(a), cos(a)),
  V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
// a smooth curve through points [x,y] that never overshoots
const crv = (p) => {
  p = p.slice().sort((a, b) => a[0] - b[0]);
  const n = p.length,
    d = [],
    m = [];
  for (let i = 0; i < n - 1; i++) d.push((p[i + 1][1] - p[i][1]) / (p[i + 1][0] - p[i][0] || 1e-6));
  for (let i = 0; i < n; i++)
    m.push(
      i === 0
        ? d[0]
        : i === n - 1
          ? d[n - 2]
          : d[i - 1] * d[i] <= 0
            ? 0
            : (3 * (p[i][0] - p[i - 1][0] + p[i + 1][0] - p[i][0])) /
              ((2 * (p[i + 1][0] - p[i][0]) + p[i][0] - p[i - 1][0]) / d[i - 1] +
                (p[i + 1][0] - p[i][0] + 2 * (p[i][0] - p[i - 1][0])) / d[i]),
    );
  return (x) => {
    if (x <= p[0][0]) return p[0][1];
    if (x >= p[n - 1][0]) return p[n - 1][1];
    let i = 0;
    while (x > p[i + 1][0]) i++;
    const h = p[i + 1][0] - p[i][0],
      t = (x - p[i][0]) / h,
      t2 = t * t,
      t3 = t2 * t;
    return (2 * t3 - 3 * t2 + 1) * p[i][1] + (t3 - 2 * t2 + t) * h * m[i] + (3 * t2 - 2 * t3) * p[i + 1][1] + (t3 - t2) * h * m[i + 1];
  };
};
// ---- what a corner is made of
const TRIM = 0,
  PAINT = 1,
  GLASS = 2,
  CHROME = 3,
  HEAD = 4,
  TAIL = 5,
  AMBER = 6,
  PLAIN = 7,
  RIM = 8,
  BEACON = 9,
  COAT = 10,
  LINING = 11,
  DIAL = 12,
  DIGITS = 13;
const C = {
  blk: col('#131416'),
  rub: col('#0c0c0d'),
  dark: col('#1d1f21'),
  gr: col('#2b2e30'),
  w: col('#ffffff'),
  chr: col('#c9cdd0'),
  lens: col('#6d757a'),
  red: col('#8e0c0a'),
  amb: col('#c96a12'),
  sil: col('#b9bdc0'),
  steel: col('#70767a'),
  plate: col('#e9e8e0'),
  yel: col('#e3b218'),
  ink: col('#121212'),
  line: col('#0b0c0d'),
  beige: col('#b3a58c'),
  lin: col('#a7a49b'),
  dash: col('#383b40'),
  seat: col('#4b4640'),
  refl: col('#7a0a08'),
  wht: col('#eceae4'),
  floor: col('#2a2826'),
  blue: col('#1440c0'),
};
class Soup {
  // triangles with a colour and a class at every corner, all smoothed at the end
  constructor() {
    this.p = [];
    this.c = [];
    this.m = [];
  }
  tri(a, b, c, k, m) {
    this.p.push(...a, ...b, ...c);
    for (let i = 0; i < 3; i++) {
      this.c.push(k.r, k.g, k.b);
      this.m.push(m);
    }
  }
  // four corners seen from outside; o: a point that lies behind the face
  quad(a, b, c, d, k, m, o) {
    const f = (a, b, c) => {
      const ux = b[0] - a[0],
        uy = b[1] - a[1],
        uz = b[2] - a[2],
        vx = c[0] - a[0],
        vy = c[1] - a[1],
        vz = c[2] - a[2],
        nx = uy * vz - uz * vy,
        ny = uz * vx - ux * vz,
        nz = ux * vy - uy * vx;
      if (nx * nx + ny * ny + nz * nz < 1e-14) return;
      if (o) {
        const g = (a[0] + b[0] + c[0]) / 3 - o[0],
          h = (a[1] + b[1] + c[1]) / 3 - o[1],
          i = (a[2] + b[2] + c[2]) / 3 - o[2];
        if (nx * g + ny * h + nz * i < 0) return this.tri(a, c, b, k, m);
      }
      this.tri(a, b, c, k, m);
    };
    f(a, b, c);
    f(a, c, d);
  }
  box(x, y, z, w, h, d, k, m, rx = 0, ry = 0, rz = 0) {
    const e = new THREE.Euler(rx, ry, rz),
      v = V(),
      q = (i, j, l) => {
        v.set((i * w) / 2, (j * h) / 2, (l * d) / 2).applyEuler(e);
        return [x + v.x, y + v.y, z + v.z];
      },
      o = [x, y, z];
    for (const [a, b, c, f] of [
      [q(1, -1, -1), q(1, 1, -1), q(1, 1, 1), q(1, -1, 1)],
      [q(-1, -1, -1), q(-1, 1, -1), q(-1, 1, 1), q(-1, -1, 1)],
      [q(-1, 1, -1), q(1, 1, -1), q(1, 1, 1), q(-1, 1, 1)],
      [q(-1, -1, -1), q(1, -1, -1), q(1, -1, 1), q(-1, -1, 1)],
      [q(-1, -1, 1), q(1, -1, 1), q(1, 1, 1), q(-1, 1, 1)],
      [q(-1, -1, -1), q(1, -1, -1), q(1, 1, -1), q(-1, 1, -1)],
    ])
      this.quad(a, b, c, f, k, m, o);
    return this;
  }
  geo(g, k, m) {
    g = g.index ? g.toNonIndexed() : g;
    const p = g.attributes.position.array;
    for (let i = 0; i < p.length; i += 9)
      this.tri([p[i], p[i + 1], p[i + 2]], [p[i + 3], p[i + 4], p[i + 5]], [p[i + 6], p[i + 7], p[i + 8]], k, m);
    return this;
  }
  get tris() {
    return this.p.length / 9;
  }
  build(crease = 0.8) {
    const n = this.p.length / 3,
      P = this.p,
      F = new Float32Array(n),
      H = new Map(),
      N = new Float32Array(n * 3),
      id = new Int32Array(n),
      L = [];
    for (let i = 0; i < n; i++) {
      const k = ((round(P[i * 3] * 5e3) + 32768) * 65536 + round(P[i * 3 + 1] * 5e3) + 32768) * 65536 + round(P[i * 3 + 2] * 5e3) + 32768;
      let j = H.get(k);
      if (j === undefined) {
        j = L.length;
        L.push([]);
        H.set(k, j);
      }
      id[i] = j;
      L[j].push(floor(i / 3));
    }
    for (let t = 0; t < n / 3; t++) {
      const i = t * 9,
        ux = P[i + 3] - P[i],
        uy = P[i + 4] - P[i + 1],
        uz = P[i + 5] - P[i + 2],
        vx = P[i + 6] - P[i],
        vy = P[i + 7] - P[i + 1],
        vz = P[i + 8] - P[i + 2],
        x = uy * vz - uz * vy,
        y = uz * vx - ux * vz,
        z = ux * vy - uy * vx,
        l = hypot(x, y, z) || 1e-12;
      F[t * 3] = x / l;
      F[t * 3 + 1] = y / l;
      F[t * 3 + 2] = z / l;
      N[t] = l;
    }
    const A = N.slice(0, n / 3),
      k = cos(crease),
      out = new Map(),
      pos = [],
      nor = [],
      cl = [],
      ma = [],
      ix = [];
    for (let i = 0; i < n; i++) {
      const t = floor(i / 3) * 3;
      let x = 0,
        y = 0,
        z = 0;
      for (const q of L[id[i]]) {
        const a = F[q * 3],
          b = F[q * 3 + 1],
          c = F[q * 3 + 2];
        if (a * F[t] + b * F[t + 1] + c * F[t + 2] > k) {
          const w = A[q] + 1e-9;
          x += a * w;
          y += b * w;
          z += c * w;
        }
      }
      const l = hypot(x, y, z) || 1;
      x /= l;
      y /= l;
      z /= l;
      const key =
        id[i] +
        '|' +
        round(x * 60) +
        ',' +
        round(y * 60) +
        ',' +
        round(z * 60) +
        '|' +
        this.m[i] +
        '|' +
        round(this.c[i * 3] * 255) +
        ',' +
        round(this.c[i * 3 + 1] * 255) +
        ',' +
        round(this.c[i * 3 + 2] * 255);
      let j = out.get(key);
      if (j === undefined) {
        j = pos.length / 3;
        out.set(key, j);
        pos.push(P[i * 3], P[i * 3 + 1], P[i * 3 + 2]);
        nor.push(x, y, z);
        cl.push(this.c[i * 3], this.c[i * 3 + 1], this.c[i * 3 + 2]);
        ma.push(this.m[i]);
      }
      ix.push(j);
    }
    const g = new THREE.BufferGeometry(),
      f = (a, s) => new THREE.Float32BufferAttribute(a, s);
    g.setAttribute('position', f(pos, 3));
    g.setAttribute('normal', f(nor, 3));
    g.setAttribute('color', f(cl, 3));
    g.setAttribute('aM', f(ma, 1));
    g.setIndex(ix);
    return g;
  }
}
// ---- the types. L W H: size, wb: wheelbase, tr: track, fo: nose to front axle, R tw: tyre, ra: arch, top: shoulder line along z,
// df ds dr: how far nose, flank and tail lie inside the outline at each height, gh: the glass house (z of the glass at bottom and top)
const side = (b, o) => [
  [0.14, 0.1],
  [0.22, 0.045],
  [0.34, 0.012],
  [0.5, 0],
  [0.62, 0.004],
  [o, 0.01],
  [o + 0.03, 0.022],
  [b, 0.05],
  [b + 0.12, 0.075],
];
export const TYPES = {
  mini: {
    L: 3.53,
    W: 1.49,
    H: 1.52,
    wb: 2.38,
    tr: 1.3,
    fo: 0.7,
    R: 0.281,
    tw: 0.155,
    ra: 0.335,
    wheel: 'cover',
    m: 840,
    kw: 49,
    nm: 89,
    cd: 0.66,
    top: [
      [-1.765, 0.95],
      [-1.0, 0.965],
      [0, 0.935],
      [0.9, 0.915],
      [1.35, 0.86],
      [1.765, 0.73],
    ],
    crown: 0.05,
    cf: 0.46,
    cr: 0.32,
    mf: 3.2,
    mr: 4.5,
    gc: [0.2, 0.17, 0.22],
    df: [
      [0.16, 0.1],
      [0.24, 0.03],
      [0.38, 0],
      [0.52, 0.008],
      [0.64, 0.045],
      [0.74, 0.1],
    ],
    ds: side(0.94, 0.74),
    dr: [
      [0.2, 0.08],
      [0.3, 0.01],
      [0.44, 0],
      [0.54, 0.012],
      [0.6, 0.055],
      [0.8, 0.075],
      [0.96, 0.125],
    ],
    gh: {
      zf: 1.04,
      tf: 0.36,
      rt: -1.36,
      rb: -1.6,
      bf: [0.2, 0.09],
      br: [0.08, 0.05],
      xt: 0.5,
      drop: 0.07,
      roof: [
        [0.36, 1.425],
        [-0.1, 1.505],
        [-0.6, 1.512],
        [-1.36, 1.42],
      ],
      win: [
        [-0.2, -0.2],
        [-0.32, -0.31],
        [-0.98, -0.9],
      ],
    },
    doorF: 0.62,
    doorB: -0.26,
    doorR: -1.02,
  },
  tall: {
    L: 3.655,
    W: 1.62,
    H: 1.675,
    wb: 2.435,
    tr: 1.42,
    fo: 0.72,
    R: 0.289,
    tw: 0.16,
    ra: 0.345,
    wheel: 'cover',
    m: 900,
    kw: 49,
    nm: 89,
    cd: 0.75,
    top: [
      [-1.83, 1.02],
      [-1.0, 1.03],
      [0, 1.005],
      [0.95, 1.0],
      [1.4, 0.965],
      [1.83, 0.85],
    ],
    crown: 0.055,
    cf: 0.36,
    cr: 0.26,
    mf: 4.2,
    mr: 6,
    gc: [0.2, 0.17, 0.23],
    df: [
      [0.16, 0.1],
      [0.24, 0.03],
      [0.4, 0],
      [0.56, 0.004],
      [0.7, 0.03],
      [0.86, 0.085],
    ],
    ds: side(1.01, 0.8),
    dr: [
      [0.2, 0.07],
      [0.3, 0.01],
      [0.46, 0],
      [0.56, 0.012],
      [0.62, 0.04],
      [0.85, 0.055],
      [1.03, 0.075],
    ],
    gh: {
      zf: 1.16,
      tf: 0.5,
      rt: -1.58,
      rb: -1.7,
      bf: [0.2, 0.1],
      br: [0.05, 0.04],
      xt: 0.6,
      drop: 0.055,
      roof: [
        [0.5, 1.585],
        [0, 1.66],
        [-0.7, 1.672],
        [-1.58, 1.6],
      ],
      win: [
        [-0.18, -0.18],
        [-0.29, -0.29],
        [-0.94, -0.9],
        [-1.06, -1.02],
        [-1.44, -1.38],
      ],
    },
    doorF: 0.66,
    doorB: -0.24,
    doorR: -1.03,
    upLamp: 1,
  },
  hatch: {
    L: 3.86,
    W: 1.735,
    H: 1.52,
    wb: 2.45,
    tr: 1.51,
    fo: 0.8,
    R: 0.31,
    tw: 0.17,
    ra: 0.368,
    wheel: 'alloy',
    sb: 0.1,
    m: 960,
    kw: 60,
    nm: 112,
    cd: 0.68,
    top: [
      [-1.93, 1.0],
      [-1.25, 1.02],
      [0, 0.97],
      [0.85, 0.95],
      [1.4, 0.895],
      [1.93, 0.755],
    ],
    crown: 0.06,
    cf: 0.54,
    cr: 0.42,
    mf: 3.0,
    mr: 3.6,
    gc: [0.19, 0.165, 0.23],
    df: [
      [0.15, 0.11],
      [0.23, 0.035],
      [0.36, 0],
      [0.52, 0.006],
      [0.64, 0.04],
      [0.76, 0.12],
    ],
    ds: [
      [0.14, 0.11],
      [0.22, 0.05],
      [0.34, 0.016],
      [0.5, 0.004],
      [0.62, 0],
      [0.78, 0.004],
      [0.82, 0.02],
      [0.97, 0.055],
      [1.1, 0.08],
    ],
    dr: [
      [0.2, 0.09],
      [0.3, 0.015],
      [0.44, 0],
      [0.55, 0.01],
      [0.62, 0.055],
      [0.82, 0.085],
      [1.02, 0.14],
    ],
    gh: {
      zf: 1.0,
      tf: 0.26,
      rt: -1.4,
      rb: -1.73,
      bf: [0.23, 0.11],
      br: [0.11, 0.07],
      xt: 0.55,
      drop: 0.08,
      roof: [
        [0.26, 1.42],
        [-0.2, 1.505],
        [-0.55, 1.512],
        [-1.4, 1.405],
      ],
      win: [
        [-0.24, -0.25],
        [-0.38, -0.37],
        [-1.08, -0.94],
      ],
      black: 1,
    },
    doorF: 0.68,
    doorB: -0.31,
    doorR: -1.08,
  },
  sedan: {
    L: 3.995,
    W: 1.735,
    H: 1.515,
    wb: 2.45,
    tr: 1.51,
    fo: 0.8,
    R: 0.31,
    tw: 0.17,
    ra: 0.366,
    wheel: 'alloy',
    sb: 0.07,
    m: 980,
    kw: 60,
    nm: 112,
    cd: 0.62,
    top: [
      [-1.998, 0.97],
      [-1.55, 1.015],
      [-1.0, 1.01],
      [0, 0.965],
      [0.92, 0.945],
      [1.45, 0.885],
      [1.998, 0.75],
    ],
    crown: 0.055,
    cf: 0.54,
    cr: 0.44,
    mf: 3.0,
    mr: 3.4,
    gc: [0.19, 0.165, 0.24],
    df: [
      [0.15, 0.11],
      [0.23, 0.035],
      [0.36, 0],
      [0.52, 0.006],
      [0.64, 0.04],
      [0.76, 0.12],
    ],
    ds: [
      [0.14, 0.11],
      [0.22, 0.05],
      [0.34, 0.016],
      [0.5, 0.004],
      [0.62, 0],
      [0.77, 0.004],
      [0.81, 0.02],
      [0.96, 0.055],
      [1.1, 0.08],
    ],
    dr: [
      [0.2, 0.08],
      [0.3, 0.015],
      [0.44, 0],
      [0.56, 0.01],
      [0.63, 0.04],
      [0.8, 0.05],
      [0.95, 0.08],
      [1.0, 0.1],
    ],
    gh: {
      zf: 1.06,
      tf: 0.33,
      rt: -1.02,
      rb: -1.56,
      bf: [0.23, 0.11],
      br: [0.16, 0.09],
      xt: 0.545,
      drop: 0.08,
      roof: [
        [0.33, 1.41],
        [-0.15, 1.5],
        [-0.5, 1.505],
        [-1.02, 1.42],
      ],
      win: [
        [-0.2, -0.21],
        [-0.33, -0.32],
        [-1.02, -0.8],
      ],
    },
    doorF: 0.74,
    doorB: -0.26,
    doorR: -1.0,
    boot: 1,
  },
  suv: {
    L: 3.995,
    W: 1.79,
    H: 1.685,
    wb: 2.5,
    tr: 1.54,
    fo: 0.83,
    R: 0.332,
    tw: 0.205,
    ra: 0.4,
    wheel: 'alloy',
    m: 1160,
    kw: 76,
    nm: 137,
    cd: 0.86,
    top: [
      [-1.998, 1.09],
      [-1.2, 1.105],
      [0, 1.075],
      [0.95, 1.07],
      [1.45, 1.045],
      [1.998, 0.94],
    ],
    crown: 0.05,
    cf: 0.4,
    cr: 0.32,
    mf: 4.0,
    mr: 5,
    gc: [0.24, 0.21, 0.28],
    df: [
      [0.18, 0.11],
      [0.27, 0.04],
      [0.42, 0],
      [0.6, 0.004],
      [0.78, 0.02],
      [0.95, 0.075],
    ],
    ds: [
      [0.18, 0.09],
      [0.26, 0.035],
      [0.4, 0.01],
      [0.56, 0.0],
      [0.72, 0],
      [0.9, 0.006],
      [0.94, 0.024],
      [1.07, 0.05],
      [1.2, 0.075],
    ],
    dr: [
      [0.24, 0.08],
      [0.34, 0.015],
      [0.5, 0],
      [0.62, 0.01],
      [0.7, 0.05],
      [0.92, 0.065],
      [1.1, 0.1],
    ],
    gh: {
      zf: 1.12,
      tf: 0.44,
      rt: -1.6,
      rb: -1.8,
      bf: [0.21, 0.11],
      br: [0.08, 0.05],
      xt: 0.615,
      drop: 0.06,
      roof: [
        [0.44, 1.56],
        [0, 1.635],
        [-0.6, 1.65],
        [-1.6, 1.565],
      ],
      win: [
        [-0.2, -0.2],
        [-0.33, -0.32],
        [-1.02, -0.94],
        [-1.16, -1.07],
        [-1.5, -1.36],
      ],
      black: 1,
    },
    doorF: 0.7,
    doorB: -0.27,
    doorR: -1.06,
    clad: 0.44,
    rails: 1,
  },
  suvL: {
    L: 4.33,
    W: 1.79,
    H: 1.635,
    wb: 2.61,
    tr: 1.56,
    fo: 0.87,
    R: 0.338,
    tw: 0.215,
    ra: 0.405,
    wheel: 'alloy2',
    m: 1290,
    kw: 85,
    nm: 144,
    cd: 0.84,
    top: [
      [-2.165, 1.045],
      [-1.4, 1.075],
      [0, 1.03],
      [1.0, 1.02],
      [1.55, 0.985],
      [2.165, 0.87],
    ],
    crown: 0.055,
    cf: 0.46,
    cr: 0.38,
    mf: 3.4,
    mr: 4,
    gc: [0.23, 0.2, 0.28],
    df: [
      [0.18, 0.12],
      [0.27, 0.04],
      [0.42, 0],
      [0.6, 0.004],
      [0.76, 0.025],
      [0.9, 0.095],
    ],
    ds: [
      [0.18, 0.1],
      [0.26, 0.04],
      [0.4, 0.012],
      [0.56, 0.002],
      [0.7, 0],
      [0.84, 0.006],
      [0.88, 0.026],
      [1.03, 0.055],
      [1.2, 0.08],
    ],
    dr: [
      [0.24, 0.08],
      [0.34, 0.015],
      [0.5, 0],
      [0.64, 0.01],
      [0.72, 0.05],
      [0.9, 0.07],
      [1.08, 0.12],
    ],
    gh: {
      zf: 1.22,
      tf: 0.44,
      rt: -1.62,
      rb: -1.95,
      bf: [0.23, 0.11],
      br: [0.1, 0.06],
      xt: 0.59,
      drop: 0.07,
      roof: [
        [0.44, 1.505],
        [-0.05, 1.595],
        [-0.6, 1.605],
        [-1.62, 1.49],
      ],
      win: [
        [-0.18, -0.18],
        [-0.31, -0.3],
        [-1.06, -0.96],
        [-1.17, -1.06],
        [-1.58, -1.36],
      ],
    },
    doorF: 0.76,
    doorB: -0.25,
    doorR: -1.12,
    clad: 0.42,
    rails: 1,
  },
  van: {
    L: 3.675,
    W: 1.475,
    H: 1.825,
    wb: 2.35,
    tr: 1.285,
    fo: 0.66,
    R: 0.275,
    tw: 0.155,
    ra: 0.335,
    wheel: 'steel',
    m: 1010,
    kw: 59,
    nm: 104,
    cd: 0.95,
    rwd: 1,
    top: [
      [-1.84, 1.0],
      [0, 1.0],
      [1.22, 0.995],
      [1.5, 0.95],
      [1.84, 0.825],
    ],
    crown: 0.03,
    cf: 0.24,
    cr: 0.14,
    mf: 4.6,
    mr: 8,
    gc: [0.24, 0.22, 0.26],
    df: [
      [0.18, 0.05],
      [0.27, 0.01],
      [0.4, 0],
      [0.64, 0.004],
      [0.76, 0.018],
      [0.86, 0.05],
    ],
    ds: [
      [0.18, 0.05],
      [0.26, 0.02],
      [0.4, 0.006],
      [0.6, 0],
      [0.86, 0.003],
      [0.9, 0.012],
      [1.0, 0.022],
      [1.2, 0.03],
    ],
    dr: [
      [0.24, 0.05],
      [0.34, 0.004],
      [0.48, 0],
      [0.56, 0.006],
      [0.62, 0.03],
      [0.9, 0.035],
      [1.0, 0.04],
    ],
    gh: {
      zf: 1.47,
      tf: 0.88,
      rt: -1.74,
      rb: -1.78,
      bf: [0.12, 0.07],
      br: [0.03, 0.03],
      xt: 0.605,
      drop: 0.05,
      rc: 0.07,
      frame: 1,
      roof: [
        [0.88, 1.74],
        [0.4, 1.805],
        [-0.8, 1.815],
        [-1.74, 1.765],
      ],
      win: [
        [0.34, 0.34],
        [0.18, 0.18],
        [-0.64, -0.64],
        [-0.8, -0.8],
        [-1.6, -1.57],
      ],
    },
    doorF: 1.18,
    doorB: 0.25,
    doorR: -0.72,
    slide: 1,
  },
  taxi: {
    L: 3.93,
    W: 1.46,
    H: 1.468,
    wb: 2.34,
    tr: 1.23,
    fo: 0.7,
    R: 0.3,
    tw: 0.145,
    ra: 0.335,
    wheel: 'dome',
    m: 975,
    kw: 30,
    nm: 71,
    cd: 0.86,
    rwd: 1,
    top: [
      [-1.965, 0.9],
      [-1.5, 0.905],
      [-0.6, 0.9],
      [0.75, 0.89],
      [1.4, 0.87],
      [1.965, 0.8],
    ],
    crown: 0.045,
    cf: 0.24,
    cr: 0.16,
    mf: 5,
    mr: 7,
    gc: [0.24, 0.2, 0.26],
    df: [
      [0.2, 0.09],
      [0.3, 0.05],
      [0.45, 0.04],
      [0.7, 0.045],
      [0.8, 0.07],
      [0.9, 0.12],
    ],
    ds: [
      [0.18, 0.06],
      [0.26, 0.03],
      [0.4, 0.012],
      [0.56, 0.004],
      [0.7, 0],
      [0.74, 0.01],
      [0.9, 0.028],
      [1.0, 0.04],
    ],
    dr: [
      [0.24, 0.08],
      [0.34, 0.05],
      [0.55, 0.04],
      [0.72, 0.045],
      [0.9, 0.06],
      [1.0, 0.09],
    ],
    gh: {
      zf: 0.8,
      tf: 0.42,
      rt: -0.8,
      rb: -1.14,
      bf: [0.12, 0.08],
      br: [0.1, 0.07],
      xt: 0.52,
      drop: 0.06,
      rc: 0.08,
      roof: [
        [0.42, 1.375],
        [0.1, 1.44],
        [-0.3, 1.45],
        [-0.8, 1.385],
      ],
      win: [
        [-0.17, -0.17],
        [-0.24, -0.24],
        [-0.92, -0.7],
      ],
    },
    doorF: 0.66,
    doorB: -0.2,
    doorR: -0.9,
    boot: 1,
    roofC: '#d9a514',
  },
  truck: {
    L: 3.8,
    W: 1.5,
    H: 1.85,
    wb: 2.1,
    tr: 1.3,
    fo: 0.68,
    R: 0.27,
    tw: 0.145,
    ra: 0.33,
    wheel: 'steel',
    m: 1020,
    kw: 26,
    nm: 55,
    cd: 1.15,
    rwd: 1,
    zr: 0.46,
    top: [
      [0.46, 1.0],
      [1.35, 1.0],
      [1.65, 0.98],
      [1.9, 0.93],
    ],
    crown: 0.02,
    cf: 0.26,
    cr: 0.06,
    mf: 4.6,
    mr: 10,
    gc: [0.26, 0.26, 0.3],
    df: [
      [0.2, 0.06],
      [0.28, 0.015],
      [0.42, 0],
      [0.62, 0.004],
      [0.8, 0.02],
      [0.95, 0.06],
    ],
    ds: [
      [0.18, 0.04],
      [0.26, 0.015],
      [0.4, 0.004],
      [0.6, 0],
      [0.86, 0.004],
      [1.0, 0.02],
      [1.2, 0.03],
    ],
    dr: [
      [0.24, 0.01],
      [1.1, 0.01],
    ],
    gh: {
      zf: 1.72,
      tf: 1.26,
      rt: 0.52,
      rb: 0.5,
      bf: [0.12, 0.08],
      br: [0.01, 0.01],
      xt: 0.6,
      drop: 0.05,
      rc: 0.07,
      roof: [
        [1.26, 1.765],
        [1.0, 1.82],
        [0.8, 1.825],
        [0.52, 1.8],
      ],
      win: [[0.74, 0.74]],
    },
    doorF: 1.55,
    doorB: 0.66,
    noRear: 1,
  },
};
// how each one drives. tc: turning radius in metres as published, bk: braking in g, vm: governed top speed in m/s, hb: how freely the rear wheels slide under the hand brake, hv: the speed in m/s below which they grip again (both are guesses)
for (const [k, tc, bk, hb, hv, vm] of [
  ['mini', 4.5, 0.94, 0.95, 4],
  ['tall', 4.7, 0.95, 0.9, 5.5],
  ['hatch', 4.8, 1, 1, 2.5],
  ['sedan', 4.8, 1, 0.95, 3.2],
  ['suv', 5.2, 0.98, 0.88, 6],
  ['suvL', 5.3, 0.98, 0.85, 6.6],
  ['van', 4.5, 0.66, 0.8, 8.6],
  ['taxi', 5.2, 0.47, 0.8, 7.6],
  ['truck', 4.3, 0.6, 0.75, 9.6, 18.7],
])
  Object.assign(TYPES[k], { tc, bk, hb, hv, vm });
TYPES.truck.fin = 5.4;
TYPES.ambu = { ...TYPES.van, ambu: 1 };
for (const k in TYPES) TYPES[k].k = k;
// ---- the shell. lo: the simple one for far away, cab: open windows and something to see behind them
const GLYPH = {
  M: '0006 0634 3466 6660',
  H: '0006 6066 0363',
  B: '0006 0646 4643 0343 4340 0040',
  A: '0036 3660 1353',
  U: '0600 0060 6066',
  L: '0600 0060',
  N: '0006 0660 6066',
  C: '6606 0600 0060',
  E: '6606 0600 0060 0343',
  T: '0666 3630',
  X: '0066 0660',
  0: '0006 0666 6660 6000',
  1: '3036 3615',
  2: '0666 6663 6303 0300 0060',
  3: '0666 6660 6000 0363',
  4: '0603 0363 6660',
  5: '6606 0603 0363 6360 6000',
  6: '6606 0600 0060 6063 6303',
  7: '0666 6620',
  8: '0006 0666 6660 6000 0363',
  9: '6303 0306 0666 6660 6000',
};
export function build(T, { lo = 0, cab = 0 } = {}) {
  const S = new Soup(),
    hw = T.W / 2,
    zn = T.L / 2,
    zt = T.zr != null ? T.zr : -T.L / 2,
    zf = T.L / 2 - T.fo,
    zr = zf - T.wb,
    G = T.gh,
    top = crv(T.top),
    df = crv(T.df),
    ds = crv(T.ds),
    dr = crv(T.dr),
    gc = crv([
      [zt, T.gc[2]],
      [(zf + zr) / 2, T.gc[1]],
      [zn, T.gc[0]],
    ]),
    rf = 0.045,
    CO = [0, 0.55, (zn + zt) / 2];
  // outline seen from above, from the middle of the nose round the left flank to the middle of the tail
  const O = [];
  {
    const cf = T.cf,
      cr = T.cr,
      mf = T.mf,
      mr = T.mr,
      N = 60,
      tp = (z) => 1 - 0.03 * ss(zf - 0.1, zn, z) - 0.045 * ss(zr + 0.3, -zn, z);
    for (let i = 0; i <= N; i++) {
      const q = ((i / N) * PI) / 2;
      O.push([hw * pow(sin(q), 2 / mf), zn - cf * (1 - pow(cos(q), 2 / 2.15))]);
    }
    for (let i = 1; i < 40; i++) O.push([hw, zn - cf + ((zt + cr - zn + cf) * i) / 40]);
    for (let i = N; i >= 0; i--) {
      const q = ((i / N) * PI) / 2;
      O.push([hw * pow(sin(q), 2 / mr), zt + cr * (1 - pow(cos(q), 2 / 2.3))]);
    }
    for (const o of O) o[0] *= tp(o[1]);
  }
  const Lk = [0];
  for (let i = 1; i < O.length; i++) Lk.push(Lk[i - 1] + hypot(O[i][0] - O[i - 1][0], O[i][1] - O[i - 1][1]));
  const len = Lk[Lk.length - 1];
  const at = (a) => {
    a = clamp(a, 0, len);
    let i = 1,
      j = Lk.length - 1;
    while (i < j) {
      const m = (i + j) >> 1;
      Lk[m] < a ? (i = m + 1) : (j = m);
    }
    const t = (a - Lk[i - 1]) / (Lk[i] - Lk[i - 1] || 1),
      p = (q) => O[clamp(q, 0, O.length - 1)],
      A = p(i - 2),
      B = p(i - 1),
      C_ = p(i),
      E = p(i + 1),
      n = (P, Q) => {
        const x = Q[0] - P[0],
          z = Q[1] - P[1],
          l = hypot(x, z) || 1;
        return [-z / l, x / l];
      },
      u = n(A, C_),
      v = n(B, E);
    let nx = mix(u[0], v[0], t),
      nz = mix(u[1], v[1], t);
    if (a < 0.02) {
      nx = 0;
      nz = 1;
    }
    if (a > len - 0.02) {
      nx = 0;
      nz = -1;
    }
    const l = hypot(nx, nz) || 1;
    return { x: mix(B[0], C_[0], t), z: mix(B[1], C_[1], t), nx: nx / l, nz: nz / l };
  };
  const aZ = (z) => {
    let i = 1;
    while (i < O.length - 1 && O[i][1] > z) i++;
    const t = clamp((O[i - 1][1] - z) / (O[i - 1][1] - O[i][1] || 1), 0, 1);
    return mix(Lk[i - 1], Lk[i], t);
  };
  const dep = (o, y) => {
    const f = max(0, o.nz) ** 2,
      r = max(0, -o.nz) ** 2;
    return f * df(y) + r * dr(y) + (1 - f - r) * ds(y);
  };
  const W = (a, y, off = 0, s = 1) => {
      const o = at(a),
        d = dep(o, y) - off;
      return [s * (o.x - o.nx * d), y, o.z - o.nz * d];
    },
    ysh = (a) => top(at(a).z);
  const arch = (z) => {
    for (const c of [zf, zr]) {
      const d = z - c;
      if (abs(d) < T.ra) return T.R + sqrt(T.ra * T.ra - d * d);
    }
    return 0;
  };
  // stations along the outline: more where it bends and round the wheels
  const st = [];
  {
    const nf = lo ? 2 : 5,
      A0 = aZ(zn - T.cf * 0.55),
      A1 = aZ(zn - T.cf),
      B1 = aZ(zt + T.cr),
      e = 0.004,
      na = lo ? 4 : 12;
    const run = (a, b, n) => {
        for (let i = 0; i < n; i++) st.push(mix(a, b, i / n));
      },
      ar = (c, z0) => {
        for (let i = 0; i <= na; i++) {
          const q = (i / na) * PI,
            z = c + T.ra * cos(q) * (1 - (i === 0 || i === na ? e : 0));
          if (z < z0) st.push(aZ(z));
        }
      };
    const F0 = aZ(zf + T.ra),
      F1 = aZ(zf - T.ra),
      R0 = aZ(zr + T.ra),
      R1 = aZ(zr - T.ra);
    run(0, A0 * 0.72, nf);
    const c0 = min(A1, F0);
    run(A0 * 0.72, c0, lo ? 3 : 9);
    if (A1 < F0) run(A1, F0, lo ? 1 : 2);
    st.push(F0);
    ar(zf, 1e9);
    st.push(F1);
    if (T.zr == null) {
      run(F1 + 0.01, R0, lo ? 1 : 6);
      st.push(R0);
      ar(zr, 1e9);
      st.push(R1);
      const c1 = max(B1, R1);
      if (B1 > R1) run(R1 + 0.01, B1, lo ? 1 : 2);
      run(c1 + 0.01, len - (len - c1) * 0.42, lo ? 3 : 8);
      run(len - (len - c1) * 0.42, len, nf);
      st.push(len);
    } else {
      run(F1 + 0.01, len, 4);
      st.push(len);
    }
    st.sort((a, b) => a - b);
    for (let i = st.length - 1; i > 0; i--) if (st[i] - st[i - 1] < 0.0015) st.splice(i, 1);
  }
  const low = lo ? [0.42] : [0.24, 0.32, 0.4, 0.5, 0.6],
    hi = lo ? [0.6] : [0.2, 0.45, 0.7, 0.88],
    fil = lo ? [1] : [0, 0.35, 0.7, 1],
    CL = T.clad || 0;
  if (CL && !lo) {
    low.push(CL, CL + 0.012);
    low.sort((a, b) => a - b);
  }
  const lipY = 0.62,
    ringTop = [],
    rows = st.map((a) => {
      const o = at(a),
        z = o.z,
        yt = top(z - o.nz * (dep(o, top(z)) + rf)),
        y0 = max(arch(z), gc(z)),
        r = [];
      const add = (y, e = 0) => r.push([o.x - o.nx * (dep(o, y) + e), y, o.z - o.nz * (dep(o, y) + e)]),
        yy = (y) => max(y, y0),
        m = yt - rf,
        b = min(lipY, m - 0.05);
      add(y0);
      for (const y of low) add(yy(min(y, b)));
      for (const h of hi) add(yy(mix(b, m, h)));
      for (const f of fil) {
        const q = (f * PI) / 2;
        add(yy(yt - rf + rf * sin(q)), rf * (1 - cos(q)));
      }
      ringTop.push(r[r.length - 1]);
      return r;
    });
  const mir = (f) => {
      f(1);
      f(-1);
    },
    X = (p, s) => [p[0] * s, p[1], p[2]];
  mir((s) => {
    for (let i = 0; i < rows.length - 1; i++)
      for (let j = 0; j < rows[i].length - 1; j++) {
        const a = rows[i][j],
          b = rows[i + 1][j],
          c = rows[i + 1][j + 1],
          d = rows[i][j + 1],
          cl = CL && max(a[1], b[1], c[1], d[1]) <= CL + 0.013 && !lo;
        S.quad(X(a, s), X(b, s), X(c, s), X(d, s), cl ? C.gr : C.w, cl ? TRIM : PAINT, CO);
      }
  });
  // ---- bonnet, shoulders and boot lid
  const xTop = (z) => {
      let i = 1;
      while (i < ringTop.length - 1 && ringTop[i][2] > z) i++;
      const a = ringTop[i - 1],
        b = ringTop[i];
      return mix(a[0], b[0], clamp((a[2] - z) / (a[2] - b[2] || 1), 0, 1));
    },
    zN = ringTop[0][2],
    zT = ringTop[ringTop.length - 1][2];
  const crw = (z) => T.crown * ss(0, 0.55, zN - z) * ss(0, 0.35, z - zT),
    yl = (z, u) => top(z) + crw(z) * (1 - u * u),
    lid = (z, u, off = 0) => [xTop(z) * u, yl(z, u) + off, z];
  const xb0 = xTop((G.zf + G.rb) / 2) - 0.008,
    rc = G.rc ?? 0.1,
    xa = xb0 - rc,
    inner = (z) =>
      min(
        1,
        z >= G.zf
          ? 0
          : z > G.zf - G.bf[0]
            ? (xa * sqrt((G.zf - z) / G.bf[0])) / max(0.05, xTop(z))
            : z <= G.rb
              ? 0
              : z < G.rb + G.br[0]
                ? (xa * sqrt((z - G.rb) / G.br[0])) / max(0.05, xTop(z))
                : 1,
      );
  mir((s) => {
    const K = lo ? 2 : 4,
      ln = (p) => {
        const z = p[2],
          u0 = max(0, inner(z) - 0.025),
          r = [];
        for (let k = 0; k <= K; k++) {
          const u = mix(1, u0, k / K);
          r.push([p[0] * u * s, k ? yl(z, u) : p[1], z]);
        }
        return r;
      };
    let was = null;
    for (const p of ringTop) {
      const z = p[2];
      if (z < G.zf - G.bf[0] - 0.3 && z > G.rb + G.br[0] + 0.25) {
        was = null;
        continue;
      }
      const l = ln(p);
      if (was) for (let k = 0; k < K; k++) S.quad(was[k], l[k], l[k + 1], was[k + 1], C.w, PAINT, [0, -3, z]);
      was = l;
    }
  });
  // ---- the glass house
  const yr = crv(G.roof),
    xt = G.xt,
    yRoof = (z, u) => yr(z) - G.drop * pow(abs(u), 3.6);
  const nF = lo ? 2 : 5,
    nR = lo ? 2 : 4,
    nC = lo ? 1 : 3,
    plan = (l) => {
      // l 0: on the shoulder, 1: at the roof
      const x = l ? xt : xb0,
        c = l ? rc * 0.8 : rc,
        xi = x - c,
        zf_ = l ? G.tf : G.zf,
        zb_ = l ? G.rt : G.rb,
        bf = G.bf[l],
        br = G.br[l],
        p = [],
        k = [];
      for (let i = 0; i <= nF; i++) {
        const u = i / nF;
        p.push([xi * u, zf_ - bf * u * u]);
        k.push('F');
      }
      const arc = (z0, z1, rev) => {
        for (let i = 1; i <= nC; i++) {
          const q = ((i / nC) * PI) / 2;
          const e = rev ? PI / 2 - q : q;
          p.push([xi + c * sin(e), rev ? z1 + ((z0 - z1) * (1 - cos(e))) / 1 : mix(z0, z1, 1 - cos(e))]);
        }
      };
      const z1 = zf_ - bf - c * 1.1,
        z2 = zb_ + br + c * 0.9;
      arc(zf_ - bf, z1);
      for (let i = 1; i <= nC; i++) k.push(i === 1 && nC > 1 ? 'F' : 'A');
      const cut = [...G.win.map((w) => w[l]), z2];
      let z = z1;
      cut.forEach((e, i) => {
        const n = i % 2 === 0 && !lo ? 3 : 1;
        for (let j = 1; j <= n; j++) {
          p.push([x, mix(z, e, j / n)]);
          k.push(i % 2 === 0 ? 'S' + i : i === cut.length - 1 ? 'Z' : 'B');
        }
        z = e;
      });
      for (let i = 1; i <= nC; i++) {
        const q = (PI / 2) * (1 - i / nC);
        p.push([xi + c * sin(q), mix(zb_ + br, z2, 1 - cos(q))]);
        k.push('Z');
      }
      for (let i = 1; i <= nR; i++) {
        const u = 1 - i / nR;
        p.push([xi * u, zb_ + br * u * u]);
        k.push('R');
      }
      return { p, k };
    };
  const B0 = plan(0),
    T1 = plan(1),
    lv = lo ? [0, 0.9, 1] : G.frame ? [0, 0.03, 0.32, 0.61, 0.9, 1] : [0, 0.045, 0.34, 0.64, 0.93, 1],
    gx = (i) => {
      const b = B0.p[i],
        t = T1.p[i];
      return [
        [b[0], yl(b[1], min(1, b[0] / max(0.05, xTop(b[1])))) - 0.012, b[1]],
        [t[0], yRoof(t[1], t[0] / xt), t[1]],
      ];
    };
  const gp = (i, l, off = 0) => {
    const [b, t] = gx(i),
      n = B0.p.length,
      p = B0.p[max(0, i - 1)],
      q = B0.p[min(n - 1, i + 1)];
    let nx = -(q[1] - p[1]),
      nz = q[0] - p[0];
    if (i === 0) {
      nx = 0;
      nz = 1;
    }
    if (i === n - 1) {
      nx = 0;
      nz = -1;
    }
    const h = hypot(nx, nz) || 1,
      w = 0.028 * 4 * l * (1 - l) + off,
      r = [mix(b[0], t[0], l) + (nx / h) * w, mix(b[1], t[1], l) + max(0, nz / h) * w * 0.8, mix(b[2], t[2], l) + (nz / h) * w];
    return r;
  };
  const n = B0.p.length,
    GO = [0, 0.9, (G.tf + G.rt) / 2],
    pane = [],
    glassy = (k) => k === 'F' || (k === 'R' && !T.noRear) || k[0] === 'S';
  mir((s) => {
    for (let i = 0; i < n - 1; i++) {
      const k = B0.k[i + 1];
      for (let j = 0; j < lv.length - 1; j++) {
        const a = gp(i, lv[j]),
          b = gp(i + 1, lv[j]),
          c = gp(i + 1, lv[j + 1]),
          d = gp(i, lv[j + 1]),
          g = glassy(k),
          edge = j === 0 || j === lv.length - 2,
          f = [X(a, s), X(b, s), X(c, s), X(d, s)];
        if (g && !(edge && !lo) && !(lo && j === lv.length - 2)) {
          if (cab) pane.push(f);
          else S.quad(...f, C.blk, GLASS, GO);
          continue;
        }
        const bl = G.frame ? g && j === 0 && !lo : g || k === 'B' || (k === 'Z' && G.black && lv[j] > 0.5),
          /* frame: windows sit in the painted body */ cl = bl ? C.blk : C.w,
          m = bl ? (k === 'B' || k === 'Z' ? COAT : TRIM) : T.roofC && !g ? COAT : PAINT,
          q = T.roofC && !bl ? col(T.roofC) : cl;
        S.quad(...f, q, m, GO);
        if (cab) {
          const e = k === 'A' ? 0.02 : 0.035,
            h = [gp(i, lv[j], -e), gp(i + 1, lv[j], -e), gp(i + 1, lv[j + 1], -e), gp(i, lv[j + 1], -e)].map((p) => X(p, s));
          S.quad(...h, g ? C.dark : C.lin, g ? TRIM : LINING, [h[0][0] * 3, h[0][1], h[0][2] + (h[0][2] - GO[2]) * 3]);
        }
      }
    }
  });
  // roof
  {
    const U_ = lo ? [1, 0.5, 0] : [1, 0.965, 0.89, 0.72, 0.4, 0],
      rc_ = T.roofC ? col(T.roofC) : C.w,
      rm = T.roofC ? COAT : PAINT;
    mir((s) => {
      for (let i = 0; i < n - 1; i++) {
        const a = T1.p[i],
          b = T1.p[i + 1];
        for (let k = 0; k < U_.length - 1; k++) {
          const q = (p, u, e = 0) => [p[0] * u * s, yRoof(p[1], (p[0] * u) / xt) - e, p[1]];
          S.quad(q(a, U_[k]), q(b, U_[k]), q(b, U_[k + 1]), q(a, U_[k + 1]), rc_, rm, [0, -2, a[1]]);
          if (cab)
            S.quad(q(a, U_[k], 0.045), q(b, U_[k], 0.045), q(b, U_[k + 1], 0.045), q(a, U_[k + 1], 0.045), C.lin, LINING, [0, 9, a[1]]);
        }
      }
    });
  }
  // ---- underneath: wells round the wheels and a flat floor
  mir((s) => {
    for (const c of T.zr != null ? [zf] : [zf, zr]) {
      const N = lo ? 5 : 12,
        xo = at(aZ(c)).x - 0.045,
        xi = hw - T.tw - (lo ? 0.14 : 0.17),
        q = (i, x) => {
          const t = (PI * i) / N;
          return [x * s, max(T.R + T.ra * sin(t), i === 0 || i === N ? gc(c) : 0), c + T.ra * cos(t)];
        };
      for (let i = 0; i < N; i++) {
        S.quad(q(i, xo), q(i + 1, xo), q(i + 1, xi), q(i, xi), C.rub, TRIM, [xo * s, T.R + 2, c]);
        S.quad(q(i, xi), q(i + 1, xi), [xi * s, T.R * 0.6, c], [xi * s, T.R * 0.6, c], C.rub, TRIM, [0, T.R, c]);
      }
    }
  });
  if (T.zr == null) {
    const y = 0.21,
      x = hw - T.tw - 0.17;
    S.box(0, y + 0.05, (zf + zr) / 2, x * 2, 0.1, T.L - 0.36, C.rub, TRIM);
    S.box(0, y + 0.05, (zf + zr) / 2, T.W - 0.16, 0.1, T.wb - T.ra * 2 - 0.02, C.rub, TRIM);
  } else S.box(0, 0.34, zf - 0.2, (hw - T.tw - 0.17) * 2, 0.2, 1.1, C.rub, TRIM);
  // ================= details: everything below sits a few millimetres proud of the shell
  const E = lo ? 0.012 : 0.0045;
  const patch = (a0, a1, n, lo_, hi_, k, m, o = {}) => {
    const f = Array.isArray(lo_) ? lo_ : [lo_],
      g = Array.isArray(hi_) ? hi_ : [hi_],
      F = crv(
        f.length > 1
          ? f.map((v, i) => [i / (f.length - 1), v])
          : [
              [0, f[0]],
              [1, f[0]],
            ],
      ),
      H = crv(
        g.length > 1
          ? g.map((v, i) => [i / (g.length - 1), v])
          : [
              [0, g[0]],
              [1, g[0]],
            ],
      ),
      off = (o.off ?? 0) + E,
      r = lo ? 1 : (o.r ?? 2),
      N = lo ? max(1, ceil(n / 4)) : n,
      sd = o.side ? [o.side] : [1, -1],
      p = (i, j) => {
        const t = i / N,
          y = mix(F(t), H(t), j / r);
        return W(mix(a0, a1, t), y, off + (o.bul || 0) * sin(PI * t) * sin((PI * j) / r));
      };
    for (const s of sd)
      for (let i = 0; i < N; i++)
        for (let j = 0; j < r; j++) {
          const c = W(mix(a0, a1, (i + 0.5) / N), mix(F((i + 0.5) / N), H((i + 0.5) / N), 0.5), -0.3);
          S.quad(X(p(i, j), s), X(p(i + 1, j), s), X(p(i + 1, j + 1), s), X(p(i, j + 1), s), k, m, X(c, s));
        }
    if (o.rim && !lo)
      for (const s of sd)
        for (let i = 0; i < N; i++)
          for (const j of [0, r]) {
            const a = p(i, j),
              b = p(i + 1, j),
              t0 = mix(a0, a1, i / N),
              t1 = mix(a0, a1, (i + 1) / N);
            S.quad(X(a, s), X(b, s), X(W(t1, b[1], 0), s), X(W(t0, a[1], 0), s), k, m);
          }
  };
  const line = (q, w = 0.007, k = C.line, m = TRIM, o = {}) => {
    if (lo && !o.lo) return;
    const sd = o.side ? [o.side] : [1, -1],
      P = [];
    for (let i = 0; i < q.length - 1; i++) {
      const [a, b] = [q[i], q[i + 1]],
        l = hypot(b[0] - a[0], b[1] - a[1]),
        n = max(1, ceil(l / (o.st || 0.065)));
      for (let j = 0; j < n; j++) P.push([mix(a[0], b[0], j / n), mix(a[1], b[1], j / n)]);
    }
    P.push(q[q.length - 1]);
    const e = (o.off || 0) + 0.0036;
    const N = P.map((p, i) => {
      const a = P[max(0, i - 1)],
        b = P[min(P.length - 1, i + 1)],
        x = b[0] - a[0],
        y = b[1] - a[1],
        l = hypot(x, y) || 1;
      return [((-y / l) * w) / 2, ((x / l) * w) / 2];
    });
    for (const s of sd)
      for (let i = 0; i < P.length - 1; i++) {
        const f = (j, g) => X(W(P[j][0] + N[j][0] * g, P[j][1] + N[j][1] * g, e), s),
          c = X(W(P[i][0], P[i][1], -0.4), s);
        S.quad(f(i, 1), f(i + 1, 1), f(i + 1, -1), f(i, -1), k, m, c);
      }
  };
  const disc = (a, y, r, k, m, o = {}) => {
    const N = lo ? 6 : o.n || 14,
      sd = o.side ? [o.side] : [1, -1],
      c = at(a),
      off = (o.off || 0) + E,
      tx = -c.nz,
      tz = c.nx,
      b = W(a, y, off);
    for (const s of sd)
      for (let i = 0; i < N; i++) {
        const p = (j, d = 0, q = 1) => {
            const t = (j / N) * 2 * PI;
            return X([b[0] + tx * cos(t) * r * q + c.nx * d, b[1] + sin(t) * r * q, b[2] + tz * cos(t) * r * q + c.nz * d], s);
          },
          z = X([b[0] - c.nx, b[1], b[2] - c.nz], s),
          h = o.dome || 0;
        S.quad(p(i, 0), p(i + 1, 0), p(i + 1, h * 0.75, 0.6), p(i, h * 0.75, 0.6), k, m, z);
        S.quad(p(i, h * 0.75, 0.6), p(i + 1, h * 0.75, 0.6), p(0, h, 0), p(0, h, 0), k, m, z);
        if (o.deep) S.quad(p(i, 0), p(i + 1, 0), p(i + 1, -o.deep), p(i, -o.deep), k, m, b);
      }
  };
  const knob = (a, y, l, h, d, k, m, o = {}) => {
    const c = at(a),
      b = W(a, y, d / 2 + (o.off || 0)),
      sd = o.side ? [o.side] : [1, -1];
    for (const s of sd) S.box(b[0] * s, b[1], b[2], l, h, d, k, m, 0, atan2(c.nx * s, c.nz));
  };
  const text = (a, y, h, str, k, o = {}) => {
    if (lo) return;
    const w = h * 0.52,
      g = h * 0.26,
      n = str.length,
      tot = n * (w + g) - g,
      back = at(a).nz < 0 ? -1 : 1,
      q = [];
    [...str].forEach((ch, i) => {
      for (const t of (GLYPH[ch] || '').split(' '))
        if (t) {
          const f = (u, v) => [back * (-tot / 2 + i * (w + g) + (u / 6) * w), y + (v / 6 - 0.5) * h];
          q.push([f(+t[0], +t[1]), f(+t[2], +t[3])]);
        }
    });
    const c = at(a),
      e = (o.off || 0) + E,
      b = o.z != null ? [0, y, o.z] : W(a, y, e),
      tilt = o.z != null ? 0 : (W(a, y + 0.03, e)[2] - W(a, y - 0.03, e)[2]) / 0.06;
    for (const [p, r] of q) {
      const dx = r[0] - p[0],
        dy = r[1] - p[1],
        l = hypot(dx, dy) || 1,
        nx = (-dy / l) * (o.w || h * 0.09),
        ny = (dx / l) * (o.w || h * 0.09),
        f = (P, s) => {
          const X_ = P[0] + nx * s,
            Y = P[1] + ny * s;
          return [X_, Y, b[2] + (Y - y) * tilt + (o.flat ? 0 : 0)];
        };
      S.quad(f(p, 1), f(r, 1), f(r, -1), f(p, -1), k, PLAIN, [b[0], b[1], b[2] - back]);
    }
  };
  const plate = (a, y, o = {}) => {
    const back = at(a).nz < 0 ? -1 : 1,
      b = o.z != null ? [0, y, o.z] : W(a, y, E + 0.012);
    if (o.off) b[2] += o.off;
    const yel = o.yel;
    S.box(0, y, b[2], 0.5, o.h || 0.115, 0.012, yel ? C.yel : C.plate, PLAIN);
    if (lo) return;
    const h = 0.05,
      zq = b[2] + back * 0.0085,
      pt = h * 0.78,
      x0 = -(12 * pt - h * 0.26) / 2 + 8 * pt - h * 0.13,
      x1 = x0 + 4 * pt;
    text(a, y, h, 'MH03 AB     ', C.ink, { z: zq, w: 0.0042 });
    // the last four digits differ from car to car: one patch the shader writes them on. Its colours say where on the patch a point lies, and whether the plate is yellow
    const n0 = S.c.length,
      p0 = S.p.length;
    S.quad([x0 * back, y - 0.03, zq], [x1 * back, y - 0.03, zq], [x1 * back, y + 0.03, zq], [x0 * back, y + 0.03, zq], C.w, DIGITS, [
      0,
      y,
      zq - back,
    ]);
    for (let i = 0; i < 6; i++) {
      S.c[n0 + i * 3] = (S.p[p0 + i * 3] * back - x0) / (x1 - x0);
      S.c[n0 + i * 3 + 1] = (S.p[p0 + i * 3 + 1] - y + 0.03) / 0.06;
      S.c[n0 + i * 3 + 2] = yel ? 1 : 0;
    }
  };
  // ---- wheel arches, door gaps, handles
  const lipW = T.clad ? 0.075 : 0.022;
  mir((s) => {
    if (lo) return;
    for (const c of T.zr != null ? [zf] : [zf, zr]) {
      const N = 14,
        q0 = asin(clamp((gc(c) + 0.01 - T.R) / T.ra, -1, 1)),
        p = (i, r, o) => {
          const t = mix(q0, PI - q0, i / N),
            z = c + (T.ra + r) * cos(t),
            y = T.R + (T.ra + r) * sin(t);
          return X(W(aZ(z), min(y, top(z) - 0.05), o), s);
        },
        k = T.clad ? C.gr : C.w,
        m = T.clad ? TRIM : PAINT;
      for (let i = 0; i < N; i++) {
        const o = [hw * s - 0.6 * s, T.R, c];
        S.quad(p(i, 0, 0.012), p(i + 1, 0, 0.012), p(i + 1, lipW * 0.7, 0.01), p(i, lipW * 0.7, 0.01), k, m, o);
        S.quad(p(i, lipW * 0.7, 0.01), p(i + 1, lipW * 0.7, 0.01), p(i + 1, lipW, 0.001), p(i, lipW, 0.001), k, m, o);
        S.quad(p(i, 0, 0.012), p(i + 1, 0, 0.012), p(i + 1, 0, -0.05), p(i, 0, -0.05), k, m);
      }
    }
  });
  const sill = (gc(0) + (T.clad || gc(0) + 0.06)) / 2 + (T.clad ? 0.12 : 0.05),
    gapR = T.ra + (T.clad ? 0.085 : 0.045),
    down = (z, y0, c, dir) => {
      const q = [[aZ(z), y0]],
        d = z - c;
      if (abs(d) < gapR) {
        const y = T.R + sqrt(gapR * gapR - d * d);
        q.push([aZ(z), y]);
        const t0 = atan2(y - T.R, d),
          t1 = dir > 0 ? asin(clamp((sill - T.R) / gapR, -1, 1)) : PI - asin(clamp((sill - T.R) / gapR, -1, 1));
        for (let i = 1; i <= 8; i++) {
          const t = mix(t0, t1, i / 8);
          q.push([aZ(c + gapR * cos(t)), T.R + gapR * sin(t)]);
        }
      } else q.push([aZ(z), sill]);
      return q;
    };
  const yb = (z) => top(z) - 0.02;
  {
    const F = down(T.doorF, yb(T.doorF), zf, -1),
      eF = F[F.length - 1];
    line(F);
    line([
      [aZ(T.doorB), yb(T.doorB)],
      [aZ(T.doorB), sill],
    ]);
    if (T.doorR) {
      const R = down(T.doorR, yb(T.doorR), zr, 1);
      line(R);
      line([eF, R[R.length - 1]]);
    } else line([eF, [aZ(T.doorB), sill]]);
    const hy = yb(T.doorB) - (T.k === 'taxi' ? 0.16 : 0.15);
    for (const z of [T.doorB + 0.13, ...(T.doorR && !T.slide ? [T.doorR + 0.16] : T.slide ? [T.doorB - 0.14] : [])]) {
      patch(aZ(z + 0.055), aZ(z - 0.055), 3, hy - 0.028, hy + 0.03, C.dark, TRIM, { r: 1 });
      knob(
        aZ(z),
        hy + 0.008,
        0.19,
        0.026,
        0.036,
        T.k === 'taxi' ? C.chr : T.k === 'van' || T.k === 'truck' || T.k === 'mini' || T.ambu ? C.dark : C.w,
        T.k === 'taxi' ? CHROME : T.k === 'van' || T.k === 'truck' || T.k === 'mini' || T.ambu ? TRIM : PAINT,
      );
    }
    if (T.zr == null)
      line(
        [
          [aZ(zr + 0.05), yb(zr) - 0.08],
          [aZ(zr - 0.09), yb(zr) - 0.08],
          [aZ(zr - 0.09), yb(zr) - 0.23],
          [aZ(zr + 0.05), yb(zr) - 0.23],
          [aZ(zr + 0.05), yb(zr) - 0.08],
        ],
        0.005,
        C.line,
        TRIM,
        { side: 1 },
      );
  }
  if (T.slide && !T.ambu)
    line(
      [
        [aZ(-0.74), 0.845],
        [aZ(-1.7), 0.845],
      ],
      0.034,
      C.dark,
      TRIM,
      { off: 0.004 },
    );
  // ---- mirrors, wipers, aerial
  {
    const zm = mix(G.zf - G.bf[0] - rc * 1.1, G.tf, 0.13),
      ym = top(zm) + 0.075,
      xm = xb0 + 0.115,
      big = T.W > 1.7 ? 1 : 0.88;
    mir((s) => {
      if (lo) {
        S.box(xm * s, ym, zm, 0.17 * big, 0.12, 0.09, C.w, PAINT);
        return;
      }
      const g = new THREE.SphereGeometry(1, 12, 8),
        gp_ = g.attributes.position;
      for (let i = 0; i < gp_.count; i++) {
        const f = (v) => sign(v) * pow(abs(v), 0.62);
        gp_.setXYZ(i, f(gp_.getX(i)), f(gp_.getY(i)), gp_.getZ(i));
      }
      g.scale(0.092 * big, 0.06 * big, 0.066);
      g.translate(xm * s, ym, zm + 0.012);
      S.geo(g, T.k === 'taxi' ? C.chr : C.w, T.k === 'taxi' ? CHROME : PAINT);
      S.box(xm * s, ym, zm - 0.036, 0.165 * big, 0.095 * big, 0.03, C.blk, TRIM);
      S.box(xm * s, ym, zm - 0.053, 0.145 * big, 0.08 * big, 0.006, C.chr, CHROME);
      S.box((xb0 + 0.02) * s, ym - 0.045, zm + 0.01, 0.1, 0.03, 0.05, C.blk, TRIM);
    });
  }
  if (!lo) {
    const wy = (u, l) => {
        const i = u * nF,
          i0 = min(nF - 1, floor(i)),
          a = gp(i0, l, 0.012),
          b = gp(i0 + 1, l, 0.012),
          t = i - i0;
        return [mix(a[0], b[0], t), mix(a[1], b[1], t), mix(a[2], b[2], t)];
      },
      rod = (p, q, r, k, m) => {
        const a = V(...p),
          b = V(...q),
          d = b.clone().sub(a),
          g = new THREE.CylinderGeometry(r, r, d.length(), 5);
        g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), d.normalize()));
        g.translate((p[0] + q[0]) / 2, (p[1] + q[1]) / 2, (p[2] + q[2]) / 2);
        S.geo(g, k, m);
      };
    const X1_ = (p) => [-p[0], p[1], p[2]];
    rod(X1_(wy(0.05, 0.03)), X1_(wy(0.92, 0.1)), 0.007, C.blk, TRIM);
    rod(wy(0.1, 0.03), wy(0.72, 0.09), 0.007, C.blk, TRIM);
    if (T.k === 'taxi' || T.k === 'van' || T.ambu)
      rod([-xb0 + 0.05, top(G.zf - 0.3) + 0.02, G.zf - 0.18], [-xb0 + 0.02, top(G.zf - 0.3) + 0.62, G.zf - 0.44], 0.003, C.chr, CHROME);
    else if (T.zr == null) {
      const z = G.rt + 0.12;
      S.box(0, yRoof(z, 0) + 0.022, z, 0.03, 0.05, 0.12, C.blk, COAT, -0.35);
    }
    if (T.rails)
      mir((s) => {
        const z0 = G.tf - 0.18,
          z1 = G.rt + 0.1;
        for (let i = 0; i < 8; i++) {
          const a = mix(z0, z1, i / 8),
            b = mix(z0, z1, (i + 1) / 8),
            u = 0.9;
          S.box(
            xt * u * s,
            (yRoof(a, u) + yRoof(b, u)) / 2 + 0.036,
            (a + b) / 2,
            0.026,
            0.02,
            hypot(b - a, yRoof(a, u) - yRoof(b, u)) + 0.004,
            T.k === 'suv' ? C.blk : C.sil,
            T.k === 'suv' ? TRIM : RIM,
            -atan2(yRoof(a, u) - yRoof(b, u), a - b),
          );
        }
        for (const z of [z0, (z0 + z1) / 2, z1]) S.box(xt * 0.9 * s, yRoof(z, 0.9) + 0.01, z, 0.026, 0.05, 0.09, C.blk, TRIM);
      });
  }
  // bonnet and boot gaps
  const seam = (P, w = 0.006) => {
    if (lo) return;
    mir((s) => {
      for (let i = 0; i < P.length - 1; i++) {
        const a = P[i],
          b = P[i + 1],
          n = max(1, ceil(abs(a[0] - b[0]) / 0.1)),
          dz = b[0] - a[0],
          l = 1;
        for (let j = 0; j < n; j++) {
          const z0 = mix(a[0], b[0], j / n),
            z1 = mix(a[0], b[0], (j + 1) / n),
            u0 = mix(a[1], b[1], j / n),
            u1 = mix(a[1], b[1], (j + 1) / n),
            f = (z, u, g) => {
              const p = lid(z, u, 0.0035);
              return [(p[0] + (g * w) / 2) * s, p[1], p[2]];
            };
          if (abs(z1 - z0) < 0.01) {
            const p = lid(z0, u0, 0.0035),
              q = lid(z1, u1, 0.0035);
            S.quad(
              [p[0] * s, p[1], p[2] - w / 2],
              [q[0] * s, q[1], q[2] - w / 2],
              [q[0] * s, q[1], q[2] + w / 2],
              [p[0] * s, p[1], p[2] + w / 2],
              C.line,
              TRIM,
              [0, -3, z0],
            );
          } else S.quad(f(z0, u0, 1), f(z1, u1, 1), f(z1, u1, -1), f(z0, u0, -1), C.line, TRIM, [0, -3, z0]);
        }
      }
    });
  };
  if (T.zr == null && !T.slide) {
    seam([
      [G.zf - G.bf[0] * 0.8, 0.93],
      [zN - 0.3, 0.9],
      [zN - 0.12, 0.8],
    ]);
    if (T.boot)
      seam([
        [G.rb - 0.03, 0.86],
        [zT + 0.05, 0.86],
      ]);
  }
  T.face?.(0);
  dress(T, {
    S,
    lo,
    W,
    at,
    aZ,
    len,
    top,
    patch,
    line,
    disc,
    knob,
    text,
    plate,
    lid,
    yl,
    xTop,
    mir,
    X,
    E,
    zf,
    zr,
    zn,
    zt,
    hw,
    gc,
    G,
    gp,
    yRoof,
    xt,
    n,
    B0,
    CO,
    rf,
  });
  return { S, pane, at, aZ, W, lid, top, xTop, yl, gp, B0, T1, yRoof, xb0, nF, zf, zr, xt, zN };
}
// ---- faces and tails: lamps, grilles, bumpers, plates. a: metres round the outline from the middle of the nose, r: from the middle of the tail
const FACE = {
  mini: {
    lamp: [0.4, 0.98, [0.585, 0.565, 0.6, 0.7], [0.665, 0.7, 0.735, 0.755]],
    eyes: [
      [0.56, 0.632, 0.043],
      [0.7, 0.655, 0.036],
    ],
    amb: [0.86, 0.7, 0.026],
    gr: [0.36, 0.635, 0.665, 2, 1],
    mouth: [0.5, 0.3, 0.5, 5, [0.62]],
    plate: 0.4,
    fog: [0.62, 0.345, 0.032],
    rl: [0.4, 0.78, [0.7, 0.7, 0.72], [0.905, 0.915, 0.9]],
    rev: 0.8,
    plateR: 0.63,
    hatch: [0.56, 0.545],
    strip: [0.52, 0.25, 0.3],
    refl: [0.56, 0.4],
  },
  tall: {
    lamp: [0.42, 0.84, [0.64, 0.63, 0.655, 0.7], [0.83, 0.845, 0.855, 0.86]],
    eyes: [
      [0.54, 0.745, 0.056],
      [0.67, 0.755, 0.04],
    ],
    amb: [0.76, 0.76, 0.03],
    gr: [0.4, 0.665, 0.8, 3, 1],
    mouth: [0.56, 0.27, 0.42, 4, [0.66]],
    plate: 0.47,
    fog: null,
    rl: [0.6, 0.815, [0.7, 0.7, 0.72], [1.0, 1.0, 0.99]],
    rev: 0.78,
    plateR: 0.8,
    garnish: 0.905,
    hatch: [0.565, 0.56],
    strip: null,
    refl: [0.6, 0.36],
  },
  hatch: {
    lamp: [0.5, 1.16, [0.585, 0.575, 0.615, 0.735], [0.685, 0.735, 0.782, 0.8]],
    eyes: [
      [0.64, 0.655, 0.046],
      [0.8, 0.68, 0.036],
    ],
    drl: [
      [0.56, 0.6],
      [0.72, 0.592],
      [0.92, 0.64],
    ],
    amb: [1.02, 0.735, 0.022],
    gr: [0.48, 0.4, 0.665, 7, 0, [0.62, 0.8]],
    mouth: [0.52, 0.24, 0.335, 2],
    plate: 0.43,
    fog: [0.74, 0.35, 0.036],
    rl: [0.47, 1.02, [0.735, 0.705, 0.725, 0.79], [0.935, 0.955, 0.955, 0.915]],
    rev: 0.8,
    plateR: 0.525,
    hatch: [0.6, 0.6],
    strip: [0.58, 0.29, 0.4],
    refl: [0.7, 0.44],
    spoil: 1,
  },
  sedan: {
    lamp: [0.5, 1.16, [0.585, 0.575, 0.615, 0.735], [0.68, 0.728, 0.775, 0.79]],
    eyes: [
      [0.64, 0.652, 0.044],
      [0.8, 0.675, 0.036],
    ],
    drl: [
      [0.56, 0.6],
      [0.72, 0.592],
      [0.92, 0.64],
    ],
    amb: [1.02, 0.728, 0.022],
    gr: [0.49, 0.42, 0.665, 7, 0, [0.6, 0.84]],
    mouth: [0.56, 0.24, 0.34, 2],
    plate: 0.43,
    fog: [0.76, 0.35, 0.034],
    rl: [0.4, 1.04, [0.755, 0.715, 0.735, 0.82], [0.875, 0.9, 0.925, 0.915]],
    rev: 0.8,
    plateR: 0.7,
    garnish: 0.845,
    hatch: [0.62, 0.62],
    strip: [0.52, 0.28, 0.34],
    refl: [0.64, 0.44],
  },
  suv: {
    lamp: [0.46, 0.98, [0.8, 0.785, 0.79, 0.81], [0.875, 0.9, 0.92, 0.925]],
    eyes: [
      [0.58, 0.845, 0.04],
      [0.7, 0.852, 0.034],
    ],
    drl: [
      [0.5, 0.8],
      [0.7, 0.797],
      [0.9, 0.81],
    ],
    amb: [0.9, 0.87, 0.022],
    gr: [0.46, 0.715, 0.875, 4, 1],
    mouth: [0.62, 0.4, 0.6, 3],
    plate: 0.62,
    fog: [0.74, 0.5, 0.04],
    skid: [0.44, 0.3, 0.38],
    rl: [0.42, 0.93, [0.9, 0.89, 0.9, 0.91], [1.015, 1.02, 1.025, 1.01]],
    rev: 0.62,
    plateR: 0.76,
    garnish: 0.92,
    hatch: [0.64, 0.62],
    strip: [0.66, 0.31, 0.5],
    refl: [0.7, 0.545],
    skidR: [0.4, 0.33, 0.42],
  },
  suvL: {
    lamp: [0.6, 1.06, [0.6, 0.585, 0.6, 0.64], [0.735, 0.75, 0.76, 0.755]],
    eyes: [
      [0.71, 0.68, 0.04],
      [0.83, 0.684, 0.036],
    ],
    drl: [
      [0.5, 0.8],
      [0.72, 0.815],
      [1.02, 0.85],
    ],
    amb: [0.98, 0.7, 0.022],
    gr: [0.52, 0.46, 0.8, 8, 1, [0.7, 0.95]],
    mouth: [0.5, 0.27, 0.37, 2],
    plate: 0.55,
    fog: null,
    skid: [0.56, 0.3, 0.36],
    rl: [0.46, 1.06, [0.84, 0.83, 0.85, 0.88], [0.985, 0.985, 0.985, 0.97]],
    rev: 0.66,
    plateR: 0.74,
    garnish: 0.9,
    hatch: [0.68, 0.64],
    strip: [0.7, 0.31, 0.48],
    refl: [0.76, 0.55],
    skidR: [0.46, 0.33, 0.4],
  },
  van: {
    lamp: [0.39, 0.75, [0.645, 0.64, 0.645, 0.66], [0.785, 0.8, 0.815, 0.815]],
    eyes: [[0.53, 0.722, 0.06]],
    amb: [0.69, 0.735, 0.028],
    gr: [0.375, 0.655, 0.775, 3, 1],
    bump: [0.238, 0.625],
    slot: [0.36, 0.36, 0.43],
    plate: 0.43,
    plateO: 0.034,
    fog: null,
    rl: [0.6, 0.77, [0.6, 0.6], [0.97, 0.97]],
    rev: 0.78,
    plateR: 0.7,
    hatch: [0.57, 0.575],
    bumpR: [0.232, 0.555],
    bar2: 0.8,
    refl: null,
  },
  taxi: {
    round: [[0.55, 0.7, 0.088]],
    amb: [0.55, 0.545, 0.034],
    gr: [0.42, 0.6, 0.765, 9, 1],
    plate: 0.33,
    bar: [0.98, 0.445],
    rl: [0.6, 0.735, [0.64, 0.64], [0.8, 0.8]],
    rev: null,
    plateR: 0.6,
    hatch: [0.56, 0.56],
    barR: [0.98, 0.465],
    refl: null,
  },
  truck: {
    round: null,
    lamp: [0.46, 0.7, [0.66, 0.655, 0.66], [0.8, 0.81, 0.81]],
    eyes: [[0.575, 0.73, 0.058]],
    amb: [0.68, 0.73, 0.028],
    gr: [0.38, 0.72, 0.79, 2, 0],
    mouth: [0.44, 0.36, 0.46, 3],
    plate: 0.55,
    fog: null,
    line: 0.62,
  },
};
FACE.ambu = FACE.van;
function dress(T, K) {
  const { S, lo, W, at, aZ, len, top, patch, line, disc, knob, text, plate, lid, mir, X, E, zf, zr, zn, zt, hw, gc, G, gp, yRoof, xt } = K,
    F = FACE[T.k],
    r = (x) => len - x;
  // nose
  const g = F.gr;
  if (g) {
    const [w, y0, y1, n, ch, tap] = g,
      lo_ = tap ? [y0, y0 + 0.004, y0 + 0.03, mix(y0, y1, tap[0])] : [y0, y0, y0 + 0.006],
      hi = tap ? [y1, y1, y1 - 0.004, mix(y0, y1, tap[1])] : [y1, y1, y1 - 0.004];
    patch(0, w, 8, lo_, hi, C.rub, TRIM, { r: lo ? 1 : 3 });
    if (!lo) {
      const L = crv(lo_.map((v, i) => [(i / (lo_.length - 1)) * w, v])),
        H = crv(hi.map((v, i) => [(i / (hi.length - 1)) * w, v]));
      for (let i = 0; i < n; i++) {
        const t = (i + 0.5) / n,
          y = (a) => mix(L(a), H(a), t),
          q = [];
        for (let j = 0; j <= 6; j++) q.push([(w * 0.985 * j) / 6, y((w * 0.985 * j) / 6)]);
        line(q, T.k === 'taxi' || T.slide ? 0.007 : min(0.014, ((y1 - y0) / n) * 0.42), ch ? C.sil : C.gr, ch ? RIM : TRIM, { off: 0.006 });
      }
      const e = [];
      for (let j = 0; j <= 6; j++) e.push([(w * j) / 6, H((w * j) / 6)]);
      for (let j = 6; j >= 0; j--) e.push([(w * j) / 6, L((w * j) / 6)]);
      line(e, 0.013, ch ? C.chr : C.blk, ch ? CHROME : COAT, { off: 0.007 });
      if (T.k !== 'taxi' && T.k !== 'truck' && T.k !== 'van') {
        const y = (y0 + y1) / 2;
        disc(0, T.k === 'mini' ? y1 - 0.012 : y + (tap ? 0.05 : 0), 0.04, C.chr, CHROME, { off: 0.012, dome: 0.008, side: 1, n: 16 });
      }
    }
  }
  if (F.mouth) {
    const [w, y0, y1, n] = F.mouth;
    patch(0, w, 8, [y0, y0, y0 + 0.01, mix(y0, y1, 0.4)], [y1, y1, y1 - 0.004, mix(y0, y1, 0.7)], C.rub, TRIM, { r: lo ? 1 : 2 });
    if (!lo)
      for (let i = 1; i < n; i++) {
        const y = mix(y0, y1, i / n);
        line(
          [
            [0, y],
            [w * 0.88, y],
          ],
          0.01,
          C.gr,
          TRIM,
          { off: 0.004 },
        );
      }
  }
  if (F.lamp) {
    const [a0, a1, l, h] = F.lamp;
    patch(a0, a1, 12, l, h, C.lens, HEAD, { bul: 0.012, rim: 1 });
    if (!lo) {
      const q = [],
        L = crv(l.map((v, i) => [mix(a0, a1, i / (l.length - 1)), v])),
        H = crv(h.map((v, i) => [mix(a0, a1, i / (h.length - 1)), v]));
      for (let j = 0; j <= 10; j++) q.push([mix(a0, a1, j / 10), H(mix(a0, a1, j / 10))]);
      for (let j = 10; j >= 0; j--) q.push([mix(a0, a1, j / 10), L(mix(a0, a1, j / 10))]);
      q.push(q[0]);
      line(q, 0.012, C.blk, COAT, { off: 0.004 });
      for (const [a, y, R] of F.eyes || []) {
        disc(a, y, R * 1.26, C.sil, CHROME, { off: 0.017, dome: 0.003 });
        disc(a, y, R, C.w, HEAD, { off: 0.021, dome: 0.012 });
      }
      if (F.drl) line(F.drl, 0.012, C.w, HEAD, { off: 0.016 });
    }
  }
  if (F.round)
    for (const [a, y, R] of F.round) {
      disc(a, y, R * 1.2, C.chr, CHROME, { off: 0.012, dome: 0.006, n: 18 });
      disc(a, y, R, C.w, HEAD, { off: 0.02, dome: 0.026, n: 18 });
    }
  if (F.amb && !lo) disc(F.amb[0], F.amb[1], F.amb[2], C.amb, AMBER, { off: 0.017, dome: 0.006 });
  if (F.fog && !lo) {
    const [a, y, R] = F.fog;
    patch(a - 0.1, a + 0.11, 6, [y - 0.05, y - 0.055, y - 0.02], [y + 0.03, y + 0.06, y + 0.07], C.rub, TRIM);
    disc(a, y, R * 1.2, C.chr, CHROME, { off: 0.005 });
    disc(a, y, R, C.w, HEAD, { off: 0.007, dome: 0.006 });
  }
  if (F.skid && !lo)
    patch(0, F.skid[0], 6, [F.skid[1], F.skid[1], F.skid[1] + 0.03], [F.skid[2], F.skid[2], F.skid[2] - 0.005], C.sil, RIM, {
      off: 0.012,
      rim: 1,
    });
  if (!lo && F.gr) {
    const y = F.gr[2] + 0.022,
      yt = top(zn) - 0.05,
      a = F.lamp ? F.lamp[0] - 0.01 : 0.4;
    line(
      [
        [0, min(y, yt)],
        [a * 0.8, min(y, yt)],
        [a, min(F.lamp ? F.lamp[3][0] + 0.014 : y, yt)],
      ],
      0.006,
    );
  }
  if (F.line && !lo)
    line(
      [
        [0, F.line],
        [aZ(zf + T.ra + 0.03), F.line],
      ],
      0.012,
      C.gr,
    );
  // bumpers of unpainted plastic that stand proud of the body and reach round to the wheel arches
  const bumper = (y0, y1, a0, a1) =>
    patch(a0, a1, lo ? 6 : 16, [y0, y0, y0 + 0.01], [y1, y1, y1 - 0.01], C.dark, TRIM, { off: 0.03, r: lo ? 1 : 3, rim: 1 });
  if (F.bump) {
    bumper(...F.bump, 0, aZ(zf + T.ra + 0.015));
    if (!lo) {
      const [w, a, b] = F.slot;
      patch(0, w, 6, a, b, C.rub, TRIM, { off: 0.034, r: 1 });
      patch(0.505, 0.615, 4, 0.375, 0.475, C.rub, TRIM, { off: 0.034, r: 1 });
      disc(aZ(T.doorF + 0.13), 0.8, 0.02, C.amb, AMBER, { off: 0.004, dome: 0.006 });
    }
  }
  if (F.bumpR) bumper(...F.bumpR, r(0), aZ(zr - T.ra - 0.015));
  if (F.bar2 && !lo) patch(r(0), r(0.27), 4, F.bar2 - 0.016, F.bar2 + 0.016, C.dark, TRIM, { off: 0.004, r: 1 });
  if (!lo) plate(0, F.plate, { yel: T.k === 'taxi' || T.k === 'truck', off: T.k === 'taxi' ? 0.075 : F.plateO || 0 });
  // bumper bars of the old saloon
  const bar = (y, w, back) => {
    const n = lo ? 4 : 12,
      R = lo ? 0.05 : 0.055,
      k = lo ? 4 : 7,
      z0 = back ? -1 : 1;
    mir((s) => {
      for (let i = 0; i < n; i++) {
        const q = (i, j) => {
            const a = back ? r((w * i) / n) : (w * i) / n,
              t = (j / k) * 2 * PI,
              c = at(a),
              b = W(a, y, 0.045);
            return X([b[0] + c.nx * cos(t) * R * 0.5, b[1] + sin(t) * R, b[2] + c.nz * cos(t) * R * 0.5], s);
          },
          c = X(W(back ? r((w * (i + 0.5)) / n) : (w * (i + 0.5)) / n, y, 0.045), s);
        for (let j = 0; j < k; j++) S.quad(q(i, j), q(i + 1, j), q(i + 1, j + 1), q(i, j + 1), C.chr, CHROME, c);
      }
      if (!lo) S.box(0.3 * s, y, W(back ? r(0.3) : 0.3, y, 0.085)[2], 0.045, 0.15, 0.05, C.chr, CHROME);
    });
  };
  if (F.bar) {
    bar(F.bar[1], F.bar[0], 0);
    bar(F.barR[1], F.barR[0], 1);
    if (!lo) {
      for (const y of [0.8, 0.36])
        line(
          [
            [aZ(zn - 0.22), y === 0.36 ? 0.33 : 0.735],
            [aZ(y === 0.36 ? zf - T.ra : zt + 0.2), y === 0.36 ? 0.33 : 0.735],
          ].map((p) => p),
          y === 0.36 ? 0.01 : 0.012,
          C.chr,
          CHROME,
          { off: 0.004 },
        );
    }
  }
  if (T.k === 'truck') return bed(T, K);
  // tail
  if (F.rl) {
    const [a0, a1, l, h] = F.rl;
    patch(r(a0), r(a1), 10, l, h, C.red, TAIL, { bul: 0.012, rim: 1 });
    if (!lo) {
      const m = (a0 + a1) / 2,
        y = (l[0] + h[0]) / 2,
        d = h[0] - l[0];
      if (F.rev != null) {
        if (d > a1 - a0) {
          patch(r(a0 + 0.02), r(a1 - 0.05), 4, l[0] + d * 0.1, l[0] + d * 0.24, C.w, HEAD, { off: 0.013 });
          patch(r(a0 + 0.02), r(a1 - 0.05), 4, l[0] + d * 0.26, l[0] + d * 0.42, C.amb, AMBER, { off: 0.013 });
        } else {
          patch(r(a0 + 0.03), r(a0 + 0.15), 3, l[0] + d * 0.16, l[0] + d * 0.42, C.w, HEAD, { off: 0.013 });
          patch(r(a0 + 0.16), r(a0 + 0.3), 3, l[0] + d * 0.16, l[0] + d * 0.42, C.amb, AMBER, { off: 0.013 });
        }
      } else disc(r(m), l[0] + 0.04, 0.03, C.amb, AMBER, { off: 0.014, dome: 0.01 });
      const q = [],
        L = crv(l.map((v, i) => [mix(a0, a1, i / (l.length - 1)), v])),
        H = crv(h.map((v, i) => [mix(a0, a1, i / (h.length - 1)), v]));
      for (let j = 0; j <= 8; j++) q.push([r(mix(a0, a1, j / 8)), H(mix(a0, a1, j / 8))]);
      for (let j = 8; j >= 0; j--) q.push([r(mix(a0, a1, j / 8)), L(mix(a0, a1, j / 8))]);
      q.push(q[0]);
      line(q, 0.01, C.blk, COAT, { off: 0.003 });
    }
  }
  if (F.hatch && !lo) {
    const [x, y] = F.hatch,
      yt = T.boot ? top(at(r(0.3)).z) - 0.05 : top(zt) - 0.03;
    line(
      [
        [r(0), y],
        [r(x - 0.06), y],
        [r(x - 0.01), y + 0.03],
        [r(x), y + 0.08],
        [r(x + (T.boot ? 0.02 : -0.03)), yt],
      ],
      0.007,
    );
    if (T.k === 'van' || T.ambu);
    else if (!F.garnish) patch(r(0), r(0.16), 3, F.plateR + 0.085, F.plateR + 0.115, C.dark, TRIM, { r: 1 });
  }
  if (F.garnish && !lo)
    patch(r(0), r(T.k === 'tall' ? 0.26 : 0.4), 5, F.garnish - 0.018, F.garnish + 0.018, C.chr, CHROME, { off: 0.006, rim: 1 });
  if (F.strip)
    patch(r(0), r(F.strip[0]), 6, [F.strip[1], F.strip[1], F.strip[1] + 0.02], [F.strip[2], F.strip[2], F.strip[2] - 0.02], C.gr, TRIM, {
      off: 0.003,
    });
  if (F.skidR && !lo) patch(r(0), r(F.skidR[0]), 5, F.skidR[1], F.skidR[2], C.sil, RIM, { off: 0.012, rim: 1 });
  if (F.refl && !lo) patch(r(F.refl[0] + 0.07), r(F.refl[0] - 0.07), 3, F.refl[1] - 0.018, F.refl[1] + 0.018, C.refl, TAIL, { off: 0.007 });
  if (!lo) plate(r(0), F.plateR, { yel: T.k === 'taxi', h: 0.115 });
  if (!lo && F.spoil) {
    const z = G.rt;
    for (let i = 0; i < 8; i++) {
      const f = (u) => u * xt * 0.92,
        p = (u, b) => {
          const q = [f(u), yRoof(z, u * 0.92) + 0.004, z - 0.0];
          return b ? [q[0], q[1] - 0.012, z - 0.16 + 0.04 * u * u] : q;
        },
        a = p(-1 + i / 4, 0),
        b = p(-1 + (i + 1) / 4, 0),
        c = p(-1 + (i + 1) / 4, 1),
        d = p(-1 + i / 4, 1),
        dn = (q) => [q[0], q[1] - 0.03, q[2] + 0.01];
      S.quad(a, b, c, d, C.w, PAINT, [0, 1, z]);
      S.quad(d, c, dn(c), dn(d), C.w, PAINT, [0, c[1], z + 1]);
      S.quad(dn(d), dn(c), [b[0], b[1] - 0.07, b[2]], [a[0], a[1] - 0.07, a[2]], C.blk, TRIM, [0, 3, z]);
    }
    S.box(0, yRoof(z, 0) - 0.022, z - 0.158, 0.2, 0.014, 0.012, C.red, TAIL);
  }
  if (!lo && T.zr == null) {
    const x = hw * 0.5;
    S.geo(new THREE.CylinderGeometry(0.022, 0.022, 0.1, 8).rotateX(PI / 2).translate(x, gc(zt) - 0.02, zt + 0.1), C.steel, RIM);
  }
  // side mouldings
  if (!lo && T.k === 'mini')
    line(
      [
        [aZ(zf - T.ra - 0.08), 0.56],
        [aZ(zr + T.ra + 0.08), 0.56],
      ],
      0.035,
      C.gr,
      TRIM,
      { off: 0.004 },
    );
  if (T.ambu) {
    const y = [0.66, 0.76];
    patch(aZ(zf - 0.4), r(0.62), lo ? 6 : 26, y[0], y[1], col('#b01216'), COAT, { r: 1 });
    const z = G.tf - 0.3,
      h = yRoof(z, 0);
    S.box(0, h + 0.02, z, 0.95, 0.03, 0.2, C.dark, TRIM);
    for (const s of [-1, 1]) S.box(0.27 * s, h + 0.085, z, 0.4, 0.1, 0.17, s > 0 ? col('#b01216') : C.blue, BEACON);
    S.box(0, h + 0.08, z, 0.13, 0.09, 0.16, C.wht, PLAIN);
    if (!lo)
      for (const s of [1, -1]) {
        const c = aZ(-1.22);
        let i = 0;
        const str = 'AMBULANCE',
          h_ = 0.115,
          w = h_ * 0.52,
          g_ = h_ * 0.26;
        for (const ch of str) {
          for (const t of (GLYPH[ch] || '').split(' '))
            if (t) {
              const f = (u, v) => [c + (s > 0 ? 1 : -1) * ((i - 4) * (w + g_) + (u / 6) * w - w / 2), 0.905 + (v / 6 - 0.5) * h_];
              const A = f(+t[0], +t[1]),
                B = f(+t[2], +t[3]);
              line([A, B], 0.015, col('#b01216'), PLAIN, { side: s });
            }
          i++;
        }
      }
  }
}
// the little lorry: an open load bed behind the cab
function bed(T, K) {
  const { S, lo, X, mir, hw } = K,
    z0 = 0.4,
    z1 = -1.9,
    y = 0.66,
    h = 0.36,
    m = (z0 + z1) / 2,
    l = z0 - z1,
    o = [0, 0.8, m];
  S.box(0, 0.44, -0.35, 0.62, 0.1, 2.6, C.dark, TRIM);
  S.box(0, y, m, T.W, 0.07, l, C.gr, TRIM);
  for (const s of [1, -1]) {
    S.box((hw - 0.02) * s, y + h / 2 + 0.02, m, 0.035, h, l, C.w, PAINT);
    if (!lo) {
      S.box(hw * s, y + h + 0.02, m, 0.05, 0.035, l + 0.02, C.w, PAINT);
      for (let i = 0; i <= 6; i++) S.box((hw + 0.004) * s, y + h / 2 + 0.02, mix(z0 - 0.03, z1 + 0.03, i / 6), 0.03, h, 0.05, C.w, PAINT);
      S.box((hw - 0.1) * s, 0.5, -0.62, 0.02, 0.12, 0.62, C.dark, TRIM);
    }
  }
  for (const z of [z0 - 0.01, z1 + 0.01]) S.box(0, y + h / 2 + 0.02, z, T.W - 0.03, h, 0.035, C.w, PAINT);
  if (lo) {
    S.box(0, 0.62, z1 - 0.0, T.W * 0.95, 0.1, 0.03, C.red, TAIL);
    return;
  }
  for (const s of [1, -1]) {
    for (const x of [0.4, 0.67]) S.box(x * s, y + 1.0, z0 - 0.02, 0.03, 0.34, 0.03, C.w, PAINT);
    S.box(0.62 * s, 0.56, z1 - 0.01, 0.2, 0.1, 0.03, C.red, TAIL);
    S.box(0.44 * s, 0.56, z1 - 0.01, 0.1, 0.1, 0.03, C.amb, AMBER);
    S.box(0.34 * s, 0.56, z1 - 0.01, 0.07, 0.1, 0.03, C.w, HEAD);
    S.box((hw - 0.08) * s, 0.3, z1 + 0.35, 0.16, 0.3, 0.012, C.rub, TRIM);
  }
  S.box(0, y + 1.02, z0 - 0.02, 1.36, 0.03, 0.03, C.w, PAINT);
  S.box(0, y + 1.18, z0 - 0.02, 1.36, 0.03, 0.03, C.w, PAINT);
  K.plate(K.len, 0.52, { yel: 1, z: z1 - 0.02 });
  for (let i = 0; i < 5; i++) {
    const z = mix(z0 - 0.25, z1 + 0.6, i / 4);
  }
}
// ---- wheels: radius 1, width 1, the outside looks to +x
const WG = {};
export function wheelGeo(kind, lo) {
  const id = kind + (lo ? 1 : 0);
  if (WG[id]) return WG[id];
  const S = new Soup(),
    N = lo ? 12 : 26,
    ring = (P, k, m, ref) => {
      for (let i = 0; i < N; i++)
        for (let j = 0; j < P.length - 1; j++) {
          const f = (i, q) => {
              const t = (i / N) * 2 * PI;
              return [q[1], sin(t) * q[0], cos(t) * q[0]];
            },
            t = ((i + 0.5) / N) * 2 * PI,
            r = (P[j][0] + P[j + 1][0]) / 2,
            x = (P[j][1] + P[j + 1][1]) / 2,
            o = ref ? ref(P[j], P[j + 1], t) : [0, sin(t) * r * 0.7, cos(t) * r * 0.7];
          S.quad(f(i, P[j]), f(i + 1, P[j]), f(i + 1, P[j + 1]), f(i, P[j + 1]), k, m, o);
        }
    };
  const rr = kind === 'alloy2' ? 0.7 : kind === 'alloy' ? 0.67 : 0.62;
  if (lo) {
    ring(
      [
        [rr, 0.46],
        [0.95, 0.47],
        [1, 0.36],
        [1, -0.4],
        [0.9, -0.5],
      ],
      C.rub,
      TRIM,
    );
    const f = (i, x, r) => {
      const t = (i / N) * 2 * PI;
      return [x, sin(t) * r, cos(t) * r];
    };
    for (let i = 0; i < N; i++)
      S.quad([0.4, 0, 0], f(i, 0.42, rr), f(i + 1, 0.42, rr), f(i + 1, 0.42, rr), kind === 'steel' ? C.steel : C.sil, RIM, [-1, 0, 0]);
    return (WG[id] = S.build(0.6));
  }
  ring(
    [
      [rr, 0.44],
      [rr + 0.05, 0.5],
      [0.86, 0.52],
      [0.955, 0.46],
      [1, 0.36],
      [1, -0.4],
      [0.95, -0.48],
      [0.8, -0.5],
    ],
    C.rub,
    TRIM,
  );
  const face = (x, r0, r1, k, m, n = N) => {
    for (let i = 0; i < n; i++) {
      const f = (j, r) => {
        const t = (j / n) * 2 * PI;
        return [x, sin(t) * r, cos(t) * r];
      };
      S.quad(f(i, r0), f(i, r1), f(i + 1, r1), f(i + 1, r0), k, m, [-9, 0, 0]);
    }
  };
  const inn = (a, b, t) => [(a[1] + b[1]) / 2, sin(t) * 2, cos(t) * 2]; // seen from the axle
  if (kind === 'cover') {
    ring(
      [
        [rr, 0.44],
        [rr - 0.02, 0.41],
      ],
      C.sil,
      RIM,
      (a, b, t) => [-3, 0, 0],
    );
    ring(
      [
        [rr - 0.02, 0.41],
        [0.5, 0.46],
        [0.3, 0.5],
        [0.16, 0.5],
      ],
      C.sil,
      RIM,
      () => [-9, 0, 0],
    );
    face(0.5, 0, 0.16, C.sil, RIM);
    for (let i = 0; i < 9; i++) {
      const t = (i / 9) * 2 * PI,
        q = (r, d) => [0.0, sin(t + d) * r, cos(t + d) * r],
        x = (r) => (r > 0.5 ? 0.445 : mix(0.505, 0.465, (r - 0.3) / 0.2) + 0.004),
        p = (r, d) => {
          const v = q(r, d);
          v[0] = x(r) + 0.004;
          return v;
        };
      S.quad(p(0.27, -0.07), p(0.55, -0.1), p(0.55, 0.1), p(0.27, 0.07), C.dark, TRIM, [-9, 0, 0]);
    }
  } else if (kind === 'steel' || kind === 'dome') {
    const k = kind === 'dome' ? C.sil : C.sil;
    ring(
      [
        [rr, 0.44],
        [rr - 0.05, 0.4],
        [0.5, 0.18],
        [0.4, 0.16],
        [0.3, 0.26],
        [0.18, 0.3],
      ],
      k,
      RIM,
      () => [-9, 0, 0],
    );
    face(0.3, 0, 0.18, k, RIM);
    for (let i = 0; i < 8; i++) {
      const t = (i / 8) * 2 * PI;
      disc_(S, [0.215, sin(t) * 0.44, cos(t) * 0.44], 0.048, C.rub, TRIM);
    }
    if (kind === 'dome') {
      ring(
        [
          [0.36, 0.24],
          [0.3, 0.36],
          [0.18, 0.44],
          [0, 0.46],
        ],
        C.chr,
        CHROME,
        () => [-1, 0, 0],
      );
    } else
      for (let i = 0; i < 4; i++) {
        const t = (i / 4) * 2 * PI + 0.4;
        disc_(S, [0.31, sin(t) * 0.12, cos(t) * 0.12], 0.025, C.dark, TRIM);
      }
  } else {
    ring(
      [
        [rr, 0.44],
        [rr - 0.03, 0.4],
        [rr - 0.05, -0.3],
      ],
      C.steel,
      RIM,
      inn,
    );
    face(-0.28, 0.1, rr - 0.05, C.blk, TRIM);
    face(-0.1, 0.08, 0.42, C.steel, RIM);
    const n = kind === 'alloy2' ? 5 : 5,
      dbl = kind === 'alloy2';
    const spoke = (t0, t1, w0, w1) => {
      const f = (r, t, w, x) => {
          const y = sin(t) * r + cos(t) * w,
            z = cos(t) * r - sin(t) * w;
          return [x, y, z];
        },
        r0 = 0.1,
        r1 = rr - 0.02,
        a = f(r0, t0, -w0, 0.38),
        b = f(r0, t0, w0, 0.38),
        c = f(r1, t1, w1, 0.42),
        d = f(r1, t1, -w1, 0.42),
        dn = (p) => [p[0] - 0.16, p[1], p[2]];
      S.quad(a, b, c, d, C.sil, RIM, [-9, 0, 0]);
      const m = [0.2, (a[1] + c[1]) / 2, (a[2] + c[2]) / 2];
      S.quad(b, c, dn(c), dn(b), dbl ? C.blk : C.sil, dbl ? TRIM : RIM, m);
      S.quad(a, d, dn(d), dn(a), dbl ? C.blk : C.sil, dbl ? TRIM : RIM, m);
    };
    for (let i = 0; i < n; i++) {
      const t = (i / n) * 2 * PI;
      if (dbl) {
        spoke(t - 0.1, t - 0.24, 0.045, 0.055);
        spoke(t + 0.1, t + 0.24, 0.045, 0.055);
      } else {
        spoke(t - 0.06, t - 0.17, 0.05, 0.05);
        spoke(t + 0.06, t + 0.17, 0.05, 0.05);
      }
    }
    face(0.4, 0, 0.14, C.sil, RIM, 14);
    face(0.41, 0, 0.07, C.dark, TRIM, 10);
  }
  return (WG[id] = S.build(0.6));
}
const disc_ = (S, c, r, k, m) => {
  for (let i = 0; i < 8; i++) {
    const f = (j) => {
      const t = (j / 8) * 2 * PI;
      return [c[0], c[1] + sin(t) * r, c[2] + cos(t) * r];
    };
    S.quad(c, f(i), f(i + 1), f(i + 1), k, m, [c[0] - 1, c[1], c[2]]);
  }
};
// ---- one material for everything on a car. Lacquer, glass with seats behind it, lamps that light up, road dust
const v3 = (c) => `vec3(${c.r.toFixed(4)},${c.g.toFixed(4)},${c.b.toFixed(4)})`;
function carMat(o = {}) {
  const own = o.own,
    near_ = !!o.near,
    m = new THREE[near_ ? 'MeshPhysicalMaterial' : 'MeshStandardMaterial']({
      vertexColors: true,
      roughness: 0.6,
      ...(near_ ? { clearcoat: 1, clearcoatRoughness: 0.035 } : {}),
      ...(own ? { side: THREE.DoubleSide } : {}),
    }),
    u = (m.userData.u = {
      uS: { value: new THREE.Vector4() },
      uI: { value: new THREE.Vector4(1, 1.5, 0, 0.7) },
      uPaint: { value: new THREE.Color('#fff') },
      uDim: { value: 1 },
      uHz: U.uHor,
    });
  lampLit(
    m,
    (s) => {
      Object.assign(s.uniforms, u);
      s.vertexShader =
        `attribute float aM;varying float vK;varying vec3 vLp;flat varying vec4 vCl;flat varying vec4 vSt;flat varying vec4 vIn;uniform vec3 uPaint;
#ifdef USE_INSTANCING
attribute vec4 aS;attribute vec4 aI;
#else
uniform vec4 uS;uniform vec4 uI;
#endif
` +
        s.vertexShader.replace(
          '#include <color_vertex>',
          `#include <color_vertex>
vK=aM;vLp=position;bool pnt=abs(aM-1.)<.5;
#ifdef USE_INSTANCING
vSt=aS;vIn=aI;vCl.xyz=(cameraPosition-instanceMatrix[3].xyz)*mat3(instanceMatrix);
if(!pnt)vColor.xyz=color.xyz;
#else
vSt=uS;vIn=uI;vCl.xyz=(cameraPosition-modelMatrix[3].xyz)*mat3(modelMatrix);if(pnt)vColor.xyz*=uPaint;
#endif
vCl.w=floor((vSt.z+4.)*.125);vSt.z-=vCl.w*8.; // the plate number travels with the indicator`,
        );
      s.fragmentShader =
        `varying float vK;varying vec3 vLp;flat varying vec4 vCl;flat varying vec4 vSt;flat varying vec4 vIn;uniform vec3 uHz;uniform float uDim;float kR,kM,kC;vec3 kE;
#define IS(n) (abs(vK-float(n))<.5)
#define PLW ${v3(C.plate)}
#define PLY ${v3(C.yel)}
#define PLK ${v3(C.ink)}
// one figure of a number plate as strokes, in the same 6 by 6 squares as the letters. Bits: top, right up, right down, bottom, left down, left up, middle
float sg(vec2 p,vec2 a,vec2 b){b-=a;p-=a;return length(p-b*clamp(dot(p,b)/dot(b,b),0.,1.));}
float fig(vec2 p,int d){if(d==1)return min(sg(p,vec2(3.,0.),vec2(3.,6.)),sg(p,vec2(3.,6.),vec2(1.,5.)));if(d==7)return min(sg(p,vec2(0.,6.),vec2(6.)),sg(p,vec2(6.),vec2(2.,0.)));int m=d==0?63:d==2?91:d==3?79:d==4?102:d==5?109:d==6?125:d==8?127:111;float r=9.;
  if((m&1)>0)r=min(r,sg(p,vec2(0.,6.),vec2(6.)));if((m&2)>0)r=min(r,sg(p,vec2(6.),vec2(6.,3.)));if((m&4)>0)r=min(r,sg(p,vec2(6.,3.),vec2(6.,0.)));if((m&8)>0)r=min(r,sg(p,vec2(0.),vec2(6.,0.)));if((m&16)>0)r=min(r,sg(p,vec2(0.),vec2(0.,3.)));if((m&32)>0)r=min(r,sg(p,vec2(0.,3.),vec2(0.,6.)));if((m&64)>0)r=min(r,sg(p,vec2(0.,3.),vec2(6.,3.)));return r;}
// what you see through a side window: seats, wheel and driver as simple shapes in the car's own space. vIn: belt line, roof, front seat, half width
vec3 cabin(vec3 o,vec3 d,out float thru){float bl=vIn.x,rf=vIn.y,zs=vIn.z,hw=vIn.w,t=1e3;vec3 c=vec3(.012);thru=0.;
  vec3 iv=1./(d+vec3(1e-5)),lo=vec3(-hw,.35,zs-1.35),hi=vec3(hw,rf-.03,zs+1.15),a=max((lo-o)*iv,(hi-o)*iv);float te=min(a.x,min(a.y,a.z));vec3 e=o+d*te;if(e.y>bl+.03&&e.y<rf-.10)thru=1.;c=e.y>rf-.08?vec3(.045,.043,.04):vec3(.012);
  for(int i=0;i<2;i++){float z=zs-float(i)*.86-.0,q=(z-o.z)*iv.z;if(q>0.&&q<te&&q<t){vec3 p=o+d*q;float ax=abs(p.x),s=i==0?abs(ax-.36):0.;
    bool back=i==0?(s<.235&&p.y<bl+.06-s*s*.8):(ax<hw-.12&&p.y<bl-.02);bool head=length(max(abs(vec2(ax-.36,p.y-(bl+(i==0?.155:.09))))-vec2(.065,.03),0.))<.045||abs(abs(ax-.36)-.035)<.006&&p.y<bl+.12;if(back||head){t=q;thru=0.;c=vec3(.040,.036,.031)*(i==0?1.2:.8);}}}
  if(vSt.w>5.){vec3 h=o-vec3(-.36,bl+.13,zs+.13);float b=dot(h,d),k=b*b-dot(h,h)+.0115;if(k>0.&&-b<t&&-b>0.){t=-b-sqrt(k);thru=0.;c=h.y+d.y*t>.035?vec3(.012,.010,.009):vec3(.16,.095,.06);}
    h=(o-vec3(-.36,bl-.18,zs+.10))*vec3(1.,.75,1.35);vec3 g=d*vec3(1.,.75,1.35);float A=dot(g,g);b=dot(h,g)/A;k=b*b-(dot(h,h)-.045)/A;if(k>0.&&-b-sqrt(k)<t&&-b>0.){t=-b-sqrt(k);thru=0.;c=vec3(.20,.22,.25);}}
  {float q=(zs+.60-o.z)*iv.z;if(q>0.&&q<t){vec3 p=o+d*q;if(p.y<bl-.03){c=vec3(.016);thru=0.;t=q;}float r=length((p-vec3(-.36,bl-.02,0.)).xy);if(abs(r-.175)<.014){c=vec3(.02);thru=0.;}}}
  return c;}
` +
        s.fragmentShader
          .replace(
            '#include <color_fragment>',
            `#include <color_fragment>
{kR=.55;kM=0.;kC=0.;kE=vec3(0.);float dust=vIn.x<.1?.13:smoothstep(.50,.14,vLp.y)*(.35+.65*vn(vWp.xz*3.+vLp.zy*5.))*.7;
 if(IS(1)){kC=1.;float me=fract(vSt.w);kR=mix(.42,.34,me);kM=me*.75;dust*=.5;}
 else if(IS(10)){kC=1.;kR=.4;}
 else if(IS(2)){kR=.05;kC=0.;diffuseColor.rgb=vec3(.010,.012,.013);dust=0.;
  ${near_ ? `float th;vec3 o=vLp,d=normalize(vLp-vCl.xyz);vec3 c=cabin(o,d,th);diffuseColor.rgb=c*.85;kE+=uHz*th*.26*(1.-uNight*.6);` : 'kE+=uHz*.085;'}}
 else if(IS(3)){kM=.95;kR=.14;dust*=.4;}
 else if(IS(4)){bool eye=dot(diffuseColor.rgb,vec3(1.))>2.2;kC=1.;kR=eye?.12:.2;kM=eye?.55:.8;if(!eye)diffuseColor.rgb*=.55+.45*smoothstep(-.6,.9,sin(vLp.y*150.));else diffuseColor.rgb*=.86;kE+=vec3(1.,.93,.80)*vSt.x*(eye?9.:.9)+(eye?.05:0.);dust*=.4;}
 else if(IS(5)){kR=.22;kC=1.;diffuseColor.rgb*=.75+.5*vn(vLp.xy*70.);kE+=vec3(1.,.035,.015)*(vSt.x*.55+max(0.,vSt.y)*3.2)+diffuseColor.rgb*.10;dust*=.4;}
 else if(IS(6)){kR=.14;float bl=step(.5,fract(uTime*1.45)),s=vSt.z*vLp.x>.0?1.:0.;kE+=vec3(1.,.42,.03)*4.*bl*(abs(vSt.z)>1.5?1.:abs(vSt.z)>.5?s:0.);dust*=.4;}
 else if(IS(8)){kM=.55;kR=.34;}
 else if(IS(9)){kR=.12;kE+=diffuseColor.rgb*(.25+uNight*(1.2+1.2*sin(uTime*9.+vLp.x*8.)));}
 else if(IS(7)){kR=.5;}
 else if(IS(13)){kR=.5;vec2 q=diffuseColor.rg;vec3 bg=diffuseColor.b>.5?PLY:PLW;float c=q.x*4.,i=min(3.,floor(c));vec2 p=vec2((c-i-.1667)*9.,(q.y*.060-.005)*120.);int n=int(vCl.w+.5),d=i<.5?n/1000:i<1.5?n/100:i<2.5?n/10:n;float w=fwidth(p.y)*.7+.02;diffuseColor.rgb=mix(PLK,bg,smoothstep(.504-w,.504+w,fig(p,d%10)));}
 else if(IS(11)){kR=.9;dust=0.;}
 else if(IS(12)){kR=.4;kE+=diffuseColor.rgb*(.35+1.1*uNight);dust=0.;}
 else{kR=.62;}
 diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.20,.155,.11),dust*.42*(1.-uWet*.75));kR=mix(kR,.8,dust*.4*(1.-uWet));kC*=1.-dust*.4;}`,
          )
          .replace('#include <roughnessmap_fragment>', 'float roughnessFactor=kR;')
          .replace('#include <metalnessmap_fragment>', 'float metalnessFactor=kM;')
          .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance+=kE*uDim;')
          .replace(
            '#include <lights_physical_fragment>',
            '#include <lights_physical_fragment>\n#ifdef USE_CLEARCOAT\nmaterial.clearcoat=kC;\n#endif',
          );
    },
    { shadeK: '*.75', ...(own ? { solid: 1 } : {}) },
  );
  const id = 'car' + (near_ ? 1 : 0) + (own ? 1 : 0);
  m.customProgramCacheKey = () => id;
  return m;
}
export { carMat, Soup, C as CK };
// ---- the inside, for the car you sit in. Right-hand drive: the driver is at -x
// where things are, per type: ey eye height, zs back of the front seats, wy wz wheel centre
export const SEAT = (T) => {
  const b = T.gh.win[0][0],
    up = T.H - 1.52,
    v = T.k === 'van' || T.k === 'ambu' || T.k === 'truck',
    zs = T.k === 'truck' ? 0.8 : v ? 0.34 : b + 0.03 - (T.sb || 0),
    belt = crv(T.top)(zs + 0.4),
    ey = min(T.H - 0.27, belt + (v ? 0.36 : 0.265)),
    wt = v ? 0.72 : 0.42;
  return {
    zs,
    belt,
    ey,
    ez: zs + 0.17,
    ex: -0.36,
    wx: -0.36,
    wy: ey - (v ? 0.4 : 0.335),
    wz: zs + 0.17 + (v ? 0.47 : 0.5),
    wt,
    seat: ey - 0.8,
    v,
  };
};
function cabin(T, K) {
  const { S, at, aZ, W, top, gp, xb0, xt, yRoof, B0, zf, zr, pane } = K,
    A = SEAT(T),
    G = T.gh,
    b = A.belt,
    zs = A.zs,
    xs = xb0 - 0.055,
    zb = T.zr != null ? 0.56 : G.rb + 0.1,
    wsz = G.zf - G.bf[0] - 0.05,
    O_ = [0, 0.8, (zs + zb) / 2 + 0.3],
    dk = C.dash,
    hw_ = T.W / 2,
    ln = LINING,
    md = C.lin;
  const Q = (a, b, c, d, k, m, o) => S.quad(a, b, c, d, k, m, o),
    fl = T.R * 0.5 + (T.clad ? 0.16 : 0.12);
  // floor, bulkhead, back wall
  {
    const xw = hw_ - 0.085,
      z0 = max(zb, zr + T.ra * 0.7),
      z1 = zf - T.ra * 0.7;
    Q([-xs, fl, zb], [xs, fl, zb], [xs, fl, G.zf - 0.1], [-xs, fl, G.zf - 0.1], C.floor, ln, [0, -5, 0]);
    Q([-xw, fl - 0.004, z0], [xw, fl - 0.004, z0], [xw, fl - 0.004, z1], [-xw, fl - 0.004, z1], C.floor, ln, [0, -5, 0]);
  }
  Q([-xs, fl, G.zf - 0.12], [xs, fl, G.zf - 0.12], [xs, b - 0.05, G.zf - 0.12], [-xs, b - 0.05, G.zf - 0.12], C.blk, ln, [0, 0.5, 9]);
  if (T.zr != null) {
    Q([-xs, fl, zb], [xs, fl, zb], [xs, b, zb], [-xs, b, zb], md, ln, [0, 0.5, -9]);
  }
  // door panels: a dark upper part, cloth in the middle, arm rest and pull
  for (const s of [1, -1]) {
    const z0 = G.zf - 0.14,
      z1 = zb + 0.02,
      n = 14,
      p = (i, y, o) => {
        const z = mix(z0, z1, i / n),
          w = W(aZ(z), min(y, top(z) - 0.05), -o);
        return [w[0] * s, y, w[2]];
      },
      bt = (i) => top(mix(z0, z1, i / n)) - 0.004;
    for (let i = 0; i < n; i++) {
      const L = [
        [fl, 0.075],
        [b - 0.42, 0.07],
        [b - 0.36, 0.06],
        [b - 0.14, 0.06],
        [b - 0.05, 0.055],
      ];
      for (let j = 0; j < L.length - 1; j++)
        Q(
          p(i, L[j][0], L[j][1]),
          p(i + 1, L[j][0], L[j][1]),
          p(i + 1, L[j + 1][0], L[j + 1][1]),
          p(i, L[j + 1][0], L[j + 1][1]),
          j === 2 ? C.seat : dk,
          ln,
          [3 * s, b - 0.2, mix(z0, z1, (i + 0.5) / n)],
        );
      const q = (i, o) => {
        const z = mix(z0, z1, i / n);
        return [(xb0 - 0.012 - o) * s, bt(i), z];
      };
      Q(p(i, b - 0.05, 0.055), p(i + 1, b - 0.05, 0.055), q(i + 1, 0), q(i, 0), dk, ln, [3 * s, b - 0.3, mix(z0, z1, (i + 0.5) / n)]);
    }
    const d = [[zs + 0.42, zs - 0.0]];
    if (T.doorR) d.push([zs - 0.42, zs - 0.8]);
    for (const [a, c] of d) {
      const z = (a + c) / 2,
        x = (xs - 0.045) * s;
      S.box(x, b - 0.255, z, 0.07, 0.05, a - c, dk, ln);
      S.box(x - 0.01 * s, b - 0.13, z + 0.12, 0.02, 0.026, 0.11, C.chr, CHROME);
      S.box((xs - 0.02) * s, b - 0.4, z, 0.035, 0.13, a - c - 0.05, C.blk, ln);
    }
  }
  // dashboard: a rounded shelf right across, instrument hood, vents, middle stack, glove box
  {
    const zd = A.wz + 0.2,
      ty = b - 0.012,
      P = [
        [wsz + 0.12, ty - 0.03],
        [zd + 0.1, ty],
        [zd + 0.03, ty - 0.006],
        [zd - 0.01, ty - 0.03],
        [zd - 0.005, ty - 0.1],
        [zd + 0.03, ty - 0.17],
        [zd + 0.02, ty - 0.24],
        [zd + 0.09, ty - 0.36],
      ],
      nx = 10;
    for (let i = 0; i < nx; i++)
      for (let j = 0; j < P.length - 1; j++) {
        const f = (i, j) => {
          const x = mix(-xs - 0.03, xs + 0.03, i / nx),
            c = (x / xs) ** 2 * 0.05;
          return [x, P[j][1] - (j < 3 ? 0.012 * (x / xs) ** 2 : 0), P[j][0] - c * (j > 1 ? 1 : 0)];
        };
        Q(f(i, j), f(i + 1, j), f(i + 1, j + 1), f(i, j + 1), j === 4 ? C.gr : dk, ln, [mix(-xs, xs, (i + 0.5) / nx), ty - 0.2, zd + 0.3]);
      }
    const xd = A.wx,
      hz = zd - 0.012;
    for (let i = 0; i < 10; i++) {
      const f = (i, z, e) => {
        const t = (PI * i) / 10;
        return [xd + cos(t) * (0.175 - e), ty - 0.055 + sin(t) * (0.092 - e * 0.6), z];
      };
      Q(f(i, hz - 0.055, 0), f(i + 1, hz - 0.055, 0), f(i + 1, hz + 0.12, 0.01), f(i, hz + 0.12, 0.01), dk, ln, [xd, ty - 0.06, hz]);
      Q(f(i, hz - 0.055, 0.012), f(i + 1, hz - 0.055, 0.012), f(i + 1, hz, 0.02), f(i, hz, 0.02), C.blk, ln);
      Q(f(i, hz - 0.055, 0), f(i + 1, hz - 0.055, 0), f(i + 1, hz - 0.055, 0.012), f(i, hz - 0.055, 0.012), dk, ln, [xd, ty, 9]);
    }
    S.box(xd, ty - 0.045, hz + 0.004, 0.34, 0.15, 0.004, C.blk, ln);
    // dials: ring, ticks
    const di = (x, y, r, n, red) => {
      for (let i = 0; i < 24; i++) {
        const f = (j, q) => {
          const t = (j / 24) * 2 * PI;
          return [x + cos(t) * q, y + sin(t) * q, hz - 0.0015];
        };
        Q(f(i, r), f(i + 1, r), f(i + 1, r * 0.955), f(i, r * 0.955), C.sil, DIAL, [x, y, 9]);
      }
      for (let i = 0; i <= n; i++) {
        const t = -0.75 * PI - -1.5 * PI * (1 - i / n) - 0,
          a = PI / 2 - (-0.75 * PI + (1.5 * PI * i) / n),
          u = cos(a),
          v = sin(a),
          w = i % 2 ? 0.001 : 0.0018,
          f = (q, g) => [x - u * q - v * g * -1, y + v * q + u * g * 1, hz - 0.002];
        Q(f(r * 0.72, -w), f(r * 0.72, w), f(r * 0.92, w), f(r * 0.92, -w), i >= red ? C.refl : C.wht, DIAL, [x, y, 9]);
      }
    };
    di(xd + 0.078, ty - 0.035, 0.06, 14, 99);
    di(xd - 0.078, ty - 0.035, 0.06, 14, 12);
    S.box(xd, ty - 0.052, hz - 0.001, 0.038, 0.03, 0.002, col('#8fb6c8'), DIAL);
    for (const x of [-0.02, 0.12])
      for (let i = 0; i < 4; i++) S.box(x - 0.0, ty - 0.055 - i * 0.013, zd - 0.008, 0.115, 0.004, 0.012, i % 2 ? C.gr : C.blk, ln);
    for (const s of [1, -1]) {
      const x = (xs - 0.09) * s;
      for (let i = 0; i < 4; i++) S.box(x, ty - 0.055 - i * 0.013, zd - 0.05, 0.12, 0.004, 0.012, C.blk, ln);
    }
    S.box(0.05, ty - 0.165, zd + 0.012, 0.25, 0.1, 0.03, C.blk, ln);
    S.box(0.05, ty - 0.165, zd - 0.004, 0.2, 0.075, 0.004, col('#0d1620'), DIAL);
    for (const x of [-0.05, 0.05, 0.15])
      S.geo(new THREE.CylinderGeometry(0.018, 0.018, 0.025, 10).rotateX(PI / 2).translate(x, ty - 0.265, zd + 0.03), C.gr, ln);
    Q(
      [0.24, ty - 0.2, zd - 0.032],
      [xs - 0.1, ty - 0.2, zd - 0.062],
      [xs - 0.1, ty - 0.202, zd - 0.062],
      [0.24, ty - 0.202, zd - 0.032],
      C.blk,
      ln,
    );
    // middle console, gear lever, hand brake
    if (!A.v) {
      S.box(-0.0, fl + 0.11, zs + 0.32, 0.19, 0.22, 0.8, dk, ln);
      S.box(0, fl + 0.27, zs + 0.56, 0.022, 0.16, 0.022, C.chr, CHROME, -0.12);
      const g = new THREE.SphereGeometry(0.026, 10, 8);
      g.scale(1, 1.15, 1);
      g.translate(0, fl + 0.36, zs + 0.545);
      S.geo(g, C.blk, COAT);
      S.box(-0.05, fl + 0.26, zs + 0.2, 0.026, 0.028, 0.24, C.blk, ln, -0.22);
    } else {
      S.box(0, fl + 0.1, zs + 0.4, 0.16, 0.16, 0.6, dk, ln);
      S.box(0, fl + 0.26, zs + 0.6, 0.02, 0.24, 0.02, C.chr, CHROME, -0.2);
      const g = new THREE.SphereGeometry(0.026, 10, 8);
      g.translate(0, fl + 0.38, zs + 0.575);
      S.geo(g, C.blk, COAT);
    }
    S.box(A.wx - 0.0, A.wy - 0.02, (A.wz + zd) / 2 + 0.03, 0.09, 0.08, 0.18, dk, ln);
    S.box(A.wx + 0.13, A.wy + 0.02, A.wz + 0.045, 0.15, 0.016, 0.014, C.blk, ln, 0, 0, 0.2);
    S.box(A.wx - 0.13, A.wy + 0.02, A.wz + 0.045, 0.15, 0.016, 0.014, C.blk, ln, 0, 0, -0.2);
    for (const [x, w] of [
      [-0.24, 0.07],
      [-0.36, 0.07],
      [-0.47, 0.05],
    ])
      S.box(x, fl + 0.13, zd + 0.1, w, 0.08, 0.02, C.blk, ln, 0.5);
  }
  // seats
  const seat = (x, z, w) => {
    const sh = A.seat,
      R = (cx, cy, cz, w, h, d, k, rx) => {
        const g = new THREE.SphereGeometry(1, 12, 8),
          p = g.attributes.position;
        for (let i = 0; i < p.count; i++) {
          const f = (v) => sign(v) * pow(abs(v), 0.42);
          p.setXYZ(i, (f(p.getX(i)) * w) / 2, (f(p.getY(i)) * h) / 2, (f(p.getZ(i)) * d) / 2);
        }
        g.rotateX(rx);
        g.translate(cx, cy, cz);
        S.geo(g, k, ln);
      };
    R(x, sh - 0.05, z + 0.27, w, 0.15, 0.52, C.seat, -0.1);
    R(x, sh + 0.24, z - 0.05, w, 0.62, 0.13, C.seat, -0.22);
    if (w < 0.7) {
      for (const s of [1, -1]) {
        R(x + s * (w / 2 - 0.03), sh + 0.22, z - 0.01, 0.07, 0.46, 0.13, C.dash, -0.22);
      }
      R(x, sh + 0.63, z - 0.14, 0.25, 0.15, 0.09, C.seat, -0.14);
    } else for (const s of [1, -1]) R(x + s * w * 0.27, sh + 0.6, z - 0.13, 0.24, 0.12, 0.08, C.seat, -0.14);
  };
  seat(A.ex, zs, 0.49);
  seat(-A.ex, zs, 0.49);
  if (T.zr == null && !T.ambu) seat(0, zs - 0.84, min(1.26, xs * 2 - 0.1));
  if (T.k === 'van') 0;
  // looking glass, sun visors, roof handle, lamp
  const zh = G.tf - 0.06,
    yh = yRoof(zh, 0);
  S.box(0, yh - 0.105, zh + 0.045, 0.23, 0.062, 0.02, C.blk, ln, -0.1);
  S.box(0, yh - 0.105, zh + 0.033, 0.215, 0.05, 0.004, C.chr, CHROME, -0.1);
  S.box(0, yh - 0.06, zh + 0.06, 0.02, 0.05, 0.02, C.blk, ln);
  for (const s of [1, -1]) S.box(0.36 * s, yh - 0.052, zh - 0.05, 0.36, 0.014, 0.13, md, ln, 0.12);
  S.box(0, yh - 0.045, zs + 0.1, 0.12, 0.012, 0.08, C.wht, ln);
  S.box(-A.ex + 0.0, yh - 0.055, zs - 0.3, 0.01, 0.01, 0.01, md, ln);
  return A;
}
let WHL;
const wheelMesh = () => {
  if (WHL) return WHL;
  const S = new Soup(),
    g = new THREE.TorusGeometry(0.182, 0.0135, 8, 36);
  S.geo(g, C.dash, LINING);
  const c = new THREE.SphereGeometry(1, 12, 8),
    p = c.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const f = (v) => sign(v) * pow(abs(v), 0.6);
    p.setXYZ(i, f(p.getX(i)) * 0.062, f(p.getY(i)) * 0.05, p.getZ(i) * 0.026);
  }
  c.translate(0, -0.008, 0.012);
  S.geo(c, C.dash, LINING);
  S.box(0.115, -0.005, 0.012, 0.125, 0.03, 0.012, C.gr, LINING);
  S.box(-0.115, -0.005, 0.012, 0.125, 0.03, 0.012, C.gr, LINING);
  S.box(0, -0.105, 0.012, 0.034, 0.13, 0.012, C.gr, LINING);
  S.geo(new THREE.CylinderGeometry(0.017, 0.017, 0.004, 14).rotateX(PI / 2).translate(0, -0.006, -0.0155), C.chr, CHROME);
  return (WHL = S.build(0.7));
};
const paneM = () => {
  const m = new THREE.MeshStandardMaterial({
    color: '#5a686a',
    roughness: 0.05,
    metalness: 0.1,
    transparent: true,
    opacity: 0.3,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
  return lampLit(m, null, { solid: 1 });
};
const CABS = {};
// everything that is drawn only once: the car you drive (or are about to)
export function cabOf(T) {
  if (CABS[T.k]) return CABS[T.k];
  const K = build(T, { cab: 1 }),
    g = new THREE.Group(),
    body = new THREE.Group(),
    m = carMat({ own: 1, near: 1 }),
    mw = carMat({ near: 1 }),
    mr = paneM(),
    A = cabin(T, K),
    sh = new THREE.Mesh(K.S.build(), m),
    gl = new Soup(),
    q = [];
  mw.userData.u.uI.value.set(0, 1, 0, 0.7);
  m.userData.u.uI.value.set(1, 1.5, 0, 0.7);
  for (const p of K.pane) gl.quad(...p, C.w, TRIM, [0, 0.9, A.zs - 0.3]);
  const pn = new THREE.Mesh(gl.build(), mr);
  pn.renderOrder = 3;
  body.add(sh, pn);
  g.add(body);
  const wg = wheelGeo(T.wheel);
  for (const [s, z] of [
    [1, K.zf],
    [-1, K.zf],
    [1, K.zr],
    [-1, K.zr],
  ]) {
    const o = new THREE.Group(),
      w = new THREE.Mesh(wg, mw);
    w.scale.set(T.tw, T.R, T.R);
    if (s < 0) w.rotation.y = PI;
    const sp = new THREE.Group();
    sp.add(w);
    o.add(sp);
    o.position.set((s * T.tr) / 2, T.R, z);
    o.rotation.order = 'YXZ';
    g.add(o);
    q.push({ o, sp, s });
  }
  const st = new THREE.Group(),
    sw = new THREE.Mesh(wheelMesh(), m);
  st.position.set(A.wx, A.wy, A.wz);
  st.rotation.x = A.wt;
  st.add(sw);
  body.add(st);
  const nd = (x) => {
    const S = new Soup();
    S.box(0, 0.021, 0, 0.0035, 0.052, 0.002, col('#e0391c'), DIAL);
    S.geo(new THREE.CylinderGeometry(0.007, 0.007, 0.004, 10).rotateX(PI / 2), C.blk, LINING);
    const o = new THREE.Mesh(S.build(), m);
    o.position.set(x, A.belt - 0.047, A.wz + 0.2 - 0.0175);
    body.add(o);
    return o;
  };
  const n1 = nd(A.wx + 0.078),
    n2 = nd(A.wx - 0.078);
  g.traverse((o) => {
    if (o.isMesh) {
      o.castShadow = o !== pn && o !== n1 && o !== n2;
      o.receiveShadow = true;
      o.frustumCulled = false;
    }
  });
  return (CABS[T.k] = { T, g, body, sh, pn, m, mw, mr, q, st, sw, n1, n2, A, K, u: [m.userData.u, mw.userData.u] });
}
// ================= what the wheels stand on: roads, kerbs, footpaths, speed breakers and floors
const ST_ = () => D.roads.styles || {},
  SG = new Map(),
  SC = 8,
  sk = (i, j) => (i + 400) * 4096 + j + 400;
let ready = 0;
export const HUMPS = [];
const HH = 0.075,
  HW = 1.0,
  KH = 0.08; // speed breakers: height, half length. Kerb stones: how far a wheel climbs over the tarmac
function streetsIndex() {
  ready = 1;
  const N = D.roads.nodes;
  D.roads.ways.forEach((w, id) => {
    if (w.w < 2.4 || (w.br && 0)) return;
    const q = ST_()[w.t],
      big = !!(q ? q.m : w.w > 7),
      svc = w.w <= 4 && w.k !== 'service',
      k = w.k === 'steps' ? 3 : w.k === 'path' ? 4 : w.s === 'c' ? 5 : w.s === 'p' && w.w > 3 ? 6 : svc ? 0 : big ? 2 : 1;
    if (k === 3) return;
    const lift = k === 0 || k === 4 || (w.w <= 4 && k === 5) ? 0.09 : k === 2 ? 0.17 : 0.13,
      plain = w.c && w.w >= 5 && !w.br && !q,
      hump = w.c && !w.br && (k === 1 || k === 2) && w.w < 10.5 && ((q && q.m) || w.w > 5.2);
    let al = 0;
    for (let i = 0; i < w.n.length - 1; i++) {
      const a = N[w.n[i]],
        b = N[w.n[i + 1]],
        l = hypot(b[0] - a[0], b[1] - a[1]);
      if (l < 0.01) continue;
      const ux = (b[0] - a[0]) / l,
        uz = (b[1] - a[1]) / l,
        kb = q ? q.k : [0, 0],
        e = {
          id,
          x: a[0],
          z: a[1],
          ux,
          uz,
          l,
          h: w.w / 2,
          lift,
          al,
          hump,
          k0: q ? !!kb[0] : plain,
          k1: q ? !!kb[1] : plain,
          p0: q && !w.np?.[0] ? q.p[0] || 0 : 0,
          p1: q && !w.np?.[1] ? q.p[1] || 0 : 0,
        },
        r = w.w / 2 + max(e.p0, e.p1) + 0.6;
      if (hump)
        for (let n = 0; n < 40; n++) {
          const c = 64 + 190 * n - al;
          if (c < 0) continue;
          if (c > l) break;
          HUMPS.push({ x: a[0] + ux * c, z: a[1] + uz * c, ux, uz, h: w.w / 2, lift });
        }
      for (let p = floor((min(a[0], b[0]) - r) / SC); p <= floor((max(a[0], b[0]) + r) / SC); p++)
        for (let o = floor((min(a[1], b[1]) - r) / SC); o <= floor((max(a[1], b[1]) + r) / SC); o++) {
          const K = sk(p, o),
            L = SG.get(K);
          L ? L.push(e) : SG.set(K, [e]);
        }
      al += l;
    }
  });
}
export const road = { on: 0, k: 0 }; // what surf() found: 1 tarmac, 0 grass and earth
// kv 0..1: how much of the kerb stone a wheel feels (they are drawn level with the tarmac, so a car standing on one is not lifted)
export function surf(x, z, y, kv = 0) {
  if (PH.flat) {
    road.on = PH.flat > 0 ? 1 : 0;
    return 0;
  }
  if (!ready) streetsIndex();
  const g = ground(x, z);
  let on = 0,
    kb = 0,
    ft = 0,
    hp = 0,
    o1 = 9,
    k1 = 0;
  const L = SG.get(sk(floor(x / SC), floor(z / SC)));
  if (L)
    for (const e of L) {
      const dx = x - e.x,
        dz = z - e.z,
        t = dx * e.ux + dz * e.uz,
        s = dx * -e.uz + dz * e.ux,
        a = abs(s);
      if (t < -e.h - 0.4 || t > e.l + e.h + 0.4) continue;
      const c = t < 0 ? -t : t > e.l ? t - e.l : 0,
        d = c ? hypot(a, c) : a,
        o = d - e.h,
        k = !c && (s > 0 ? e.k1 : e.k0);
      if (o < o1) {
        o1 = o;
        k1 = k;
      }
      if (o < 0) {
        on = max(on, e.lift);
        if (e.hump) {
          const m = ((((e.al + t + 31) % 190) + 190) % 190) - 95;
          if (abs(m) < HW) hp = max(hp, (HH * (1 + cos((m / HW) * PI))) / 2);
        }
      } else if (!c) {
        const p = s > 0 ? e.p1 : e.p0;
        if (k && o < 0.35) kb = max(kb, o < 0.2 ? 0.15 : 0.15 - (0.13 * (o - 0.2)) / 0.15);
        if (p && o < 0.2 + p) ft = 0.17;
        if (!k && !p && o < 0.25) kb = max(kb, e.lift * (1 - o / 0.25));
      }
    }
  road.on = on || ft ? 1 : 0;
  let h = g + (on ? on + hp : max(kb, ft, 0.02));
  if (kv && k1 && o1 > -0.15 && o1 < 0.35) h += KH * kv * (o1 < 0 ? 1 + o1 / 0.15 : o1 < 0.2 ? 1 : (0.35 - o1) / 0.15);
  if (inPlace(x, z)) {
    const f = floorAt(x, z, y ?? h);
    if (f > g + 0.17 && f > h) {
      h = f;
      road.on = 1;
    } else if (f < g) h = f;
  }
  return h;
}
// ================= walls: houses, lakes, steps, the edge of the map
const EPS = 0.05;
const lakeStop = (x, z) => {
  const w = lakeAt(x, z);
  return w && w.lvl - ground(x, z) - 0.16 > 0.3 ? w : null;
};
// a floor is a wall only where it really steps up or down: measured from the ground next to it on the car's side, not from under the middle of the car
const step_ = (x, z, cx, cz, y) => {
  const dx = cx - x,
    dz = cz - z,
    l = hypot(dx, dz) || 1,
    r = min(l, 1.2),
    n = ceil(r / 0.24);
  let h = floorAt(x + (dx / l) * r, z + (dz / l) * r, y);
  for (let i = n - 1; i >= 0; i--) {
    const q = (r * i) / n / l,
      f = floorAt(x + dx * q, z + dz * q, h);
    if (f > h + 0.24 || f < h - 0.45) return true;
    h = f;
  }
  return false;
};
export const shutAt = (x, z, y, cx, cz) => {
  if (x < X0 + 15 || x > X1 - 15 || z < Z0 + 15 || z > Z1 - 15) return true;
  const b = buildingAt(x, z);
  if (b && (!b.open || !surfRoad(x, z))) return true;
  if (lakeStop(x, z)) return true;
  if (inPlace(x, z)) {
    if (solidAt(x, z, y)) return true;
    const f = floorAt(x, z, y);
    if (cx == null ? f > y + 0.24 || f < y - 0.45 : abs(f - y) > 0.1 && step_(x, z, cx, cz, y)) return true;
  }
  return false;
};
const surfRoad = (x, z) => {
  if (!ready) streetsIndex();
  const L = SG.get(sk(floor(x / SC), floor(z / SC)));
  if (L)
    for (const e of L) {
      const t = (x - e.x) * e.ux + (z - e.z) * e.uz;
      if (e.h >= 1.7 && t > -1 && t < e.l + 1 && abs((x - e.x) * -e.uz + (z - e.z) * e.ux) < e.h) return true;
    }
  return false;
};
// which way out of a wall, and how deep
const wo = { x: 0, z: 0, d: 0 };
function ringOut(r, x, z) {
  let b = 1e9;
  for (let i = 0, j = r.length - 2; i < r.length; j = i, i += 2) {
    const ax = r[j],
      az = r[j + 1],
      ex = r[i] - ax,
      ez = r[i + 1] - az,
      l = ex * ex + ez * ez;
    if (!l) continue;
    const t = clamp(((x - ax) * ex + (z - az) * ez) / l, 0, 1),
      px = ax + ex * t,
      pz = az + ez * t,
      d = hypot(px - x, pz - z);
    if (d < b) {
      b = d;
      const s = sqrt(l);
      let nx = ez / s,
        nz = -ex / s;
      if ((px - x) * nx + (pz - z) * nz < 0) {
        nx = -nx;
        nz = -nz;
      }
      wo.x = nx;
      wo.z = nz;
      wo.d = d;
    }
  }
  return b < 1e9;
}
function wayOut(x, z, y, cx, cz) {
  const b = buildingAt(x, z);
  if (b && ringOut(b.r[0], x, z) && wo.d < 1.6) return true;
  const w = lakeStop(x, z);
  if (w && ringOut(w.r[0], x, z) && wo.d < 1.6) return true;
  let nx = 0,
    nz = 0;
  for (let i = 0; i < 12; i++) {
    const a = (i * PI) / 6;
    for (const r of [0.2, 0.5]) {
      if (!shutAt(x + cos(a) * r, z + sin(a) * r, y, cx, cz)) {
        nx += cos(a);
        nz += sin(a);
      }
    }
  }
  let l = hypot(nx, nz);
  if (l < 0.3) {
    nx = cx - x;
    nz = cz - z;
    l = hypot(nx, nz) || 1;
  }
  nx /= l;
  nz /= l;
  let d = 0.05;
  while (d < 1.2 && shutAt(x + nx * d, z + nz * d, y, cx, cz)) d += 0.05;
  wo.x = nx;
  wo.z = nz;
  wo.d = d;
  return true;
}
// ================= the solver
const G9 = 9.81;
export const PH = { H: 1 / 240, mu: 0.85, muY: 0.755, wet: 0.68, grass: 0.62, flat: 0 };
const GEAR = [3.45, 1.95, 1.31, 0.95, 0.75],
  FIN = 4.15;
export class Body {
  constructor(T, x, z, yaw, y) {
    this.T = T;
    const m = T.m + 75,
      wb = T.wb,
      zf = T.L / 2 - T.fo,
      zc = zf - wb * (T.rwd ? 0.47 : 0.42);
    Object.assign(this, {
      x,
      z,
      yaw,
      u: 0,
      w: 0,
      r: 0,
      m,
      I: ((m * (T.L * T.L + T.W * T.W)) / 12) * 1.05,
      zc,
      a: zf - zc,
      b: wb - (zf - zc),
      hc: T.H * 0.355,
      st: 0,
      thr: 0,
      brk: 0,
      gear: 0,
      sh: 0,
      rpm: 900,
      Y: 0,
      vy: 0,
      th: 0,
      dth: 0,
      ph: 0,
      dph: 0,
      ax: 0,
      ay: 0,
      acc: 0,
      slip: [0, 0],
      hit: 0,
      bump: 0,
      still: 1,
      rev: 0,
    });
    this.hw = T.W / 2 + 0.015;
    this.hl = T.L / 2;
    const t = T.tr / 2;
    this.wx = [t, -t, t, -t];
    this.wz = [this.a, this.a, -this.b, -this.b];
    this.N = [0, 0, 0, 0];
    this.h = [0, 0, 0, 0];
    this.om = [0, 0, 0, 0];
    this.pw = [0, 0, 0, 0];
    this.gr = [1, 1, 1, 1];
    const Nf = (m * G9 * this.b) / wb / 2,
      Nr = (m * G9 * this.a) / wb / 2;
    this.N0 = [Nf, Nf, Nr, Nr];
    const w = 2 * PI * 1.45;
    this.k = [(Nf / G9) * w * w, (Nf / G9) * w * w, (Nr / G9) * w * w, (Nr / G9) * w * w];
    this.c = this.k.map((k, i) => 2 * 0.38 * sqrt((k * this.N0[i]) / G9));
    this.Iy = m * (T.L * 0.27) ** 2;
    this.Ix = m * (T.W * 0.33) ** 2;
    this.arb = m * 9;
    // lock: what the front wheels can turn for the type's own turning circle, kerb to kerb (tc: radius)
    {
      const R = (T.tc || 4.8) - T.tw / 2 - 0.06;
      this.lock = atan(wb / (sqrt(R * R - wb * wb) - T.tr / 2));
    }
    this.rest(y);
  }
  // stand on the ground as it is, with no movement left
  rest(y) {
    const s = sin(this.yaw),
      c = cos(this.yaw);
    for (let i = 0; i < 4; i++) {
      const [x, z] = this.at(this.wx[i], this.wz[i], s, c);
      this.h[i] = surf(x, z, y);
      this.N[i] = this.N0[i];
    }
    this.fit();
    this.Y = this.yg;
    this.th = this.thg;
    this.ph = this.phg;
    this.vy = this.dth = this.dph = this.u = this.w = this.r = 0;
    this.still = 1;
  }
  fit() {
    const h = this.h,
      wb = this.a + this.b,
      f = (h[0] + h[1]) / 2,
      r = (h[2] + h[3]) / 2;
    this.thg = -(f - r) / wb;
    this.phg = (h[0] + h[2] - (h[1] + h[3])) / 2 / this.T.tr;
    this.yg = r + ((f - r) * this.b) / wb;
  } // height, pitch and roll of the ground under the middle of gravity
  at(lx, lz, s = sin(this.yaw), c = cos(this.yaw)) {
    return [this.x + lx * c + lz * s, this.z - lx * s + lz * c];
  }
  get v() {
    return hypot(this.u, this.w);
  }
  // one fixed step. q: thr 0..1, brk 0..1, hb hand brake, st -1..1 (left +), rev
  sub(dt, q, wet) {
    const T = this.T,
      s = sin(this.yaw),
      c = cos(this.yaw),
      m = this.m,
      V_ = hypot(this.u, this.w),
      g_ = wet ? PH.wet : 1,
      tm = max(PH.mu, T.bk),
      bg = min(T.bk, tm * g_),
      lk = q.hb ? (q.hb > 1 ? 1 : T.hb * ss(T.hv - 1.5, T.hv + 1, V_)) : 0,
      hf = q.hb > 1 ? 1 : max(0.5, lk); // hand brake: the rear wheels lock while the car is fast, below hv they roll again

    // pedals and wheel take a moment, as feet and hands do
    this.thr += clamp(q.thr - this.thr, -dt * 7, dt * 4.5);
    this.brk += clamp(q.brk - this.brk, -dt * 9, dt * 7.5);
    const cap = min(this.lock, atan((T.wb * (PH.muY * g_ * 0.98 * G9)) / max(1, V_ * V_)) + 0.045 + 0.02 * min(1, V_ / 12)),
      tgt = q.free != null ? clamp(q.free, -this.lock, this.lock) : q.st * cap,
      sr = (abs(tgt) < abs(this.st) ? 2.6 : 1.25) * mix(1, 0.62, min(1, V_ / 18));
    this.st += clamp(tgt - this.st, -sr * dt, sr * dt);
    // wheels meet the ground; a tyre rolls up a step, it does not jump it
    const kv = ss(0.2, 1.1, V_);
    let bmp = 0,
      rough = 0;
    for (let i = 0; i < 4; i++) {
      const px = this.x + this.wx[i] * c + this.wz[i] * s,
        pz = this.z - this.wx[i] * s + this.wz[i] * c,
        h = surf(px, pz, this.h[i] + 0.02, kv);
      this.gr[i] = road.on;
      const lim = (0.75 * V_ + 0.25) * dt,
        d = clamp(h - this.h[i], -max(lim, 2.2 * dt), lim);
      this.h[i] += d;
      this.dh = this.dh || [0, 0, 0, 0];
      this.dh[i] = d / dt;
      if (d > 0 && V_ > 0.5) {
        const sl = d / (V_ * dt);
        if (sl > 0.22) bmp += this.N[i] * (sl - 0.22) * 0.55;
      }
      if (!road.on) rough += 0.25;
    }
    // springs, dampers, anti-roll bar
    let F = 0,
      Mt = 0,
      Mp = 0;
    const N = this.N;
    for (let i = 0; i < 4; i++) {
      const yb = this.Y - this.th * this.wz[i] + this.ph * this.wx[i],
        vb = this.vy - this.dth * this.wz[i] + this.dph * this.wx[i],
        x = this.h[i] - yb;
      let n = this.N0[i] + this.k[i] * x + clamp(this.c[i] * (this.dh[i] - vb), -1.1 * this.N0[i], 1.1 * this.N0[i]);
      if (x > 0.075) n += (x - 0.075) * this.k[i] * (this.dh[i] > vb ? 5 : 1);
      N[i] = clamp(n, 0, m * G9 * 1.1);
      F += N[i];
      Mt -= N[i] * this.wz[i];
      Mp += N[i] * this.wx[i];
    }
    // slope from the ground under the wheels
    this.fit();
    const gx = m * G9 * sin(clamp(this.thg, -0.5, 0.5)),
      gy = -m * G9 * sin(clamp(this.phg, -0.5, 0.5));
    // engine and gearbox
    const wr = abs(this.u) / T.R,
      R_ = q.rev,
      FN = T.fin || FIN;
    let Fe = 0;
    this.sh = max(0, this.sh - dt);
    {
      let g = this.gear;
      const nm = T.nm,
        pw = T.kw * 1000,
        rp = (k) => (wr * GEAR[k] * FN * 60) / (2 * PI);
      if (this.sh <= 0 && !R_) {
        if (rp(g) > (q.run ? 5900 : 3600 + 1600 * this.thr) && g < 4) {
          g++;
          this.sh = 0.32;
        } else if (g > 0 && rp(g - 1) < (q.run && this.thr > 0.5 ? 4300 : 1700 + 1100 * this.thr)) {
          g--;
          this.sh = 0.12;
        }
      }
      if (R_) g = 0;
      this.gear = g;
      const n = max(900, rp(g)),
        tq = min(
          nm * (n < 1500 ? 0.8 + (0.1 * (n - 900)) / 600 : n < 3800 ? 0.9 + (0.1 * (n - 1500)) / 2300 : 1 - (0.12 * (n - 3800)) / 2200),
          pw / ((n * PI) / 30),
        );
      this.rpm += (max(850, R_ || V_ < 2 ? max(n, 900 + this.thr * 1600) : n) - this.rpm) * min(1, dt * 9);
      const lim = n > 6300 ? 0 : T.vm ? clamp((T.vm - V_) / 0.8, 0, 1) : 1;
      Fe = this.sh > 0.02 && this.thr > 0 && !R_ ? 0.18 : 1;
      Fe *= (lim * tq * this.thr * GEAR[g] * FN * 0.87) / T.R / (1 + 0.045 * GEAR[g] * 1.1);
      if (R_) Fe = -min(Fe, m * 2.2) * (V_ < 5 ? 1 : 0);
      if (this.thr < 0.03 && V_ > 1.5) Fe = ((-sign(this.u) * (14 + n * 0.012) * GEAR[g] * FN * 0.35) / T.R) * (T.kw / 60);
    }
    if (q.acc != null) {
      const full = min(((T.nm * GEAR[this.gear] * FN * 0.9) / T.R) * 0.95, (T.kw * 900) / max(2, V_));
      Fe = q.acc > 0 ? min(full, m * q.acc + m * G9 * 0.013 - m * G9 * sin(clamp(this.thg, -0.5, 0.5))) : 0;
      if (Fe < 0) Fe = 0;
      this.brk = q.acc < 0 ? min(1, -q.acc / (bg * G9)) : 0;
      this.thr = q.acc > 0 ? 0.5 : 0;
    }
    const drag = 0.5 * 1.2 * T.cd * this.u * abs(this.u),
      rr = m * G9 * (0.013 + 0.05 * rough + (wet ? 0.004 : 0));
    // tyres: long forces as asked for, side forces from slip, both inside one circle of grip
    let Fx = 0,
      Fy = 0,
      Mz = 0,
      use = [0, 0];
    const cs = cos(this.st),
      sn = sin(this.st),
      hb = (q.hb && !0) || 0,
      Nf = N[0] + N[1],
      Nr = N[2] + N[3],
      Nt = Nf + Nr || 1;
    for (let i = 0; i < 4; i++) {
      const fr = i < 2,
        mu = (this.gr[i] ? 1 : PH.grass) * g_,
        n = N[i],
        vx = this.u - this.r * this.wx[i],
        vy = this.w + this.r * this.wz[i];
      const vl = fr ? vx * cs + vy * sn : vx,
        vt = fr ? -vx * sn + vy * cs : vy,
        mx = tm * mu * n * (1.06 - (0.06 * n) / this.N0[i]),
        my = PH.muY * mu * n * (1.1 - (0.1 * n) / this.N0[i]) * (fr ? 1 : 1.05);
      let fx = 0;
      const drv = T.rwd ? !fr : fr;
      if (drv) {
        const D2 = Fe * mix(0.5, n / ((fr ? Nf : Nr) + 1), 0.8);
        fx += T.rwd
          ? clamp(D2 * (this.esc ? 0.2 : 1), -mx, mx * (1 - min(0.55, abs(this.st) * 5) * ss(3, 7, V_)))
          : D2 * (this.esc ? 0.6 : 1);
      } // a wheel in the air gets no more than it can use
      if (this.brk > 0) {
        const sh = n / Nt;
        fx -=
          sign(vl) *
          min(1, abs(vl) * 4) *
          this.brk *
          bg *
          m *
          G9 *
          mix(sh, fr ? this.b / T.wb / 2 + 0.09 : this.a / T.wb / 2 - 0.09, 0.25) *
          1.02;
      }
      let lock = 0;
      if (q.hb && !fr) {
        fx = -sign(vl) * min(1, abs(vl) * 3) * mx * 0.97 * hf;
        lock = lk;
      }
      const cl = clamp(fx, -mx * 0.985, mx * 0.985);
      use[fr ? 0 : 1] = max(use[fr ? 0 : 1], abs(fx) / (mx + 1));
      this.slip[fr ? 0 : 1] = lock && abs(vl) > 0.4 ? lock : max(0, abs(fx) / (mx + 1) - 1);
      fx = cl;
      const al = atan2(vt, max(abs(vl), 1.6)),
        sat = sin(1.42 * atan(9.6 * al)),
        k = sqrt(max(0.03, 1 - (fx / (mx + 1)) ** 2));
      let fy = -my * sat * k * (1 - 0.38 * lock);
      if (lock && V_ > 1) {
        const L = hypot(vl, vt) || 1;
        fy = mix(fy, (-my * 0.92 * vt) / L, lock);
        fx = mix(fx, (-mx * 0.92 * vl) / L, lock);
      }
      const X = fr ? fx * cs - fy * sn : fx,
        Y = fr ? fx * sn + fy * cs : fy;
      Fx += X;
      Fy += Y;
      Mz += Y * this.wz[i] - X * this.wx[i];
      const om = lock > 0.6 ? 0 : (vl / T.R) * (1 + (drv && this.thr > 0.1 ? min(1.2, this.slip[fr ? 0 : 1] * 0.8) : 0));
      this.om[i] += (om - this.om[i]) * min(1, dt * 30);
      this.pw[i] = (this.pw[i] + this.om[i] * dt) % (2 * PI * 100);
    }
    this.fx = Fx;
    const res = min(1, V_ * 3);
    Fx += -sign(this.u) * rr * min(1, abs(this.u) * 3) - drag - bmp * sign(this.u) + gx;
    Fy += gy - sign(this.w) * rr * min(1, abs(this.w) * 3) * 0.5;
    const ax = Fx / m,
      ay = Fy / m;
    this.u += (ax + this.w * this.r) * dt;
    this.w += (ay - this.u * this.r) * dt;
    this.r += (Mz / this.I) * dt;
    if (lk < 0.3 && V_ > 5) {
      const lm = (PH.muY * g_ * G9 * 1.04) / V_,
        rf = clamp((this.u * tan(this.st)) / (T.wb * (1 + (V_ * V_) / 420)), -lm, lm),
        e = this.r - rf;
      if (abs(e) > 0.1) {
        this.r -= (e - sign(e) * 0.1) * min(1, dt * 7);
        this.esc = 1;
      } else this.esc = 0;
      const sl = atan2(this.w, abs(this.u));
      if (abs(sl) > 0.14) this.w -= (abs(sl) - 0.14) * sign(sl) * V_ * min(1, dt * 5);
    } else this.esc = 0;
    // slowly rolling wheels do not slip: go over to plain geometry
    const k = 1 - ss(1.2, 3.8, hypot(this.u, this.w));
    if (k > 0 && !(lk > 0.3 && V_ > 1.5)) {
      const rk = (this.u * tan(this.st)) / T.wb,
        wk = rk * this.b,
        e = min(1, dt * 14) * k;
      this.r += (rk - this.r) * e;
      this.w += (wk - this.w) * e;
    }
    // and a standing car stands: brakes, hand brake or simply nobody on the pedals
    if (hypot(this.u, this.w) < 0.22 && abs(this.r) < 0.25 && q.thr < 0.05) {
      const e = min(1, dt * 18);
      this.u -= this.u * e;
      this.w -= this.w * e;
      this.r -= this.r * e;
      if (hypot(this.u, this.w) < 0.01) {
        this.u = this.w = this.r = 0;
      }
      this.still = 1;
    } else this.still = 0;
    this.x += (this.w * c + this.u * s) * dt;
    this.z += (-this.w * s + this.u * c) * dt;
    this.yaw += this.r * dt;
    this.ax += (Fx / m - gx / m - this.ax) * min(1, dt * 20);
    this.ay += ((Fy - gy) / m - this.ay) * min(1, dt * 20);
    // the body on its springs: squat, dive, lean and bounce
    this.vy += ((F - m * G9) / m) * dt;
    this.dth += ((Mt - (Fx - gx + drag) * this.hc) / this.Iy) * dt;
    this.dph += ((Mp + (Fy - gy) * this.hc - this.arb * (this.ph - this.phg) * G9) / this.Ix) * dt;
    this.Y += this.vy * dt;
    this.th += this.dth * dt;
    this.ph += this.dph * dt;
    const lo = this.yg - 0.16,
      hi = this.yg + 0.3;
    if (this.Y < lo) {
      this.Y = lo;
      this.vy = max(0, this.vy);
    }
    if (this.Y > hi) {
      this.Y = hi;
      this.vy = min(0, this.vy);
    }
    this.th = clamp(this.th, this.thg - 0.16, this.thg + 0.16);
    this.ph = clamp(this.ph, this.phg - 0.16, this.phg + 0.16);
  }
  step(dt, q, wet, walls) {
    this.acc = min(0.1, this.acc + dt);
    let n = 0;
    const fast = this.v > 9 ? 2 : 4;
    this.hit = max(0, this.hit - dt * 4);
    while (this.acc >= PH.H) {
      this.acc -= PH.H;
      this.sub(PH.H, q, wet);
      if (++n % fast === 0 && walls) walls(this);
    }
    if (walls) walls(this);
    return n;
  }
  // a push at a point: n is the way out for this car, im the other side's mass and spin
  poke(px, pz, nx, nz, d, o, e = 0.22, mu = 0.3) {
    const s = sin(this.yaw),
      c = cos(this.yaw),
      gx = this.x,
      gz = this.z,
      rx = px - gx,
      rz = pz - gz;
    let vx = this.w * c + this.u * s + this.r * rz,
      vz = -this.w * s + this.u * c - this.r * rx;
    const cr = (x, z, a, b) => a * z - b * x,
      rn = cr(rx, rz, nx, nz);
    let ox = 0,
      oz = 0,
      im = 0,
      qx = 0,
      qz = 0,
      on = 0;
    if (o) {
      qx = px - o.x;
      qz = pz - o.z;
      if (o.m) {
        const S = sin(o.yaw),
          C = cos(o.yaw);
        ox = o.w * C + o.u * S + o.r * qz;
        oz = -o.w * S + o.u * C - o.r * qx;
        on = cr(qx, qz, nx, nz);
        im = 1 / o.m + (on * on) / o.I;
      } else {
        ox = o.vx || 0;
        oz = o.vz || 0;
      }
      vx -= ox;
      vz -= oz;
    }
    const wa = o && o.m ? o.m / (o.m + this.m) : 1;
    this.x += nx * d * wa;
    this.z += nz * d * wa;
    if (o && o.m) {
      o.x -= nx * d * (1 - wa);
      o.z -= nz * d * (1 - wa);
    }
    const vn = vx * nx + vz * nz;
    if (vn >= 0) return 0;
    const K = 1 / this.m + (rn * rn) / this.I + im,
      j = (-(1 + (vn < -1 ? e : 0)) * vn) / K,
      tx = -nz,
      tz = nx,
      vt = vx * tx + vz * tz,
      rt = cr(rx, rz, tx, tz),
      ot = o && o.m ? cr(qx, qz, tx, tz) : 0,
      Kt = 1 / this.m + (rt * rt) / this.I + (o && o.m ? 1 / o.m + (ot * ot) / o.I : 0),
      jt = clamp(-vt / Kt, -mu * j, mu * j);
    this.push(nx * j + tx * jt, nz * j + tz * jt, rx, rz);
    if (o && o.m && o.push) o.push(-nx * j - tx * jt, -nz * j - tz * jt, qx, qz);
    const J = j / this.m;
    if (J > 0.35) {
      this.hit = max(this.hit, min(1, J / 5));
      this.jolt = [nx, nz, J];
    }
    return J;
  }
  push(jx, jz, rx, rz) {
    const s = sin(this.yaw),
      c = cos(this.yaw);
    this.w += (jx * c - jz * s) / this.m;
    this.u += (jx * s + jz * c) / this.m;
    this.r += (jx * rz - jz * rx) / this.I;
    this.still = 0;
  }
  // the outline is centred on the car, the centre of gravity is not
  get cx() {
    return this.x - sin(this.yaw) * this.zc;
  }
  get cz() {
    return this.z - cos(this.yaw) * this.zc;
  }
  box() {
    return { x: this.cx, z: this.cz, hw: this.hw, hl: this.hl, s: sin(this.yaw), c: cos(this.yaw), r: 0 };
  }
}
// two turned boxes: how deep, which way out for A, and where they touch
export const sat = { x: 0, z: 0, d: 0, px: 0, pz: 0 };
export function boxes(A, B, pad = 0) {
  const dx = A.x - B.x,
    dz = A.z - B.z;
  if (dx * dx + dz * dz > (hypot(A.hw, A.hl) + hypot(B.hw, B.hl) + pad) ** 2) return false;
  let best = 1e9,
    bx = 0,
    bz = 0;
  const ax = [
      [A.c, -A.s],
      [A.s, A.c],
      [B.c, -B.s],
      [B.s, B.c],
    ],
    ex = (E, x, z) => abs(E.c * x - E.s * z) * E.hw + abs(E.s * x + E.c * z) * E.hl;
  for (const [x, z] of ax) {
    const d = dx * x + dz * z,
      o = ex(A, x, z) + ex(B, x, z) + pad - abs(d);
    if (o <= 0) return false;
    if (o < best - 1e-6) {
      best = o;
      const s = d < 0 ? -1 : 1;
      bx = x * s;
      bz = z * s;
    }
  }
  sat.x = bx;
  sat.z = bz;
  sat.d = best;
  let n = 0,
    px = 0,
    pz = 0;
  const cn = (P, Q) => {
    for (const [i, j] of [
      [1, 1],
      [1, -1],
      [-1, 1],
      [-1, -1],
    ]) {
      const x = P.x + i * P.hw * P.c + j * P.hl * P.s,
        z = P.z - i * P.hw * P.s + j * P.hl * P.c,
        u = x - Q.x,
        v = z - Q.z;
      if (abs(u * Q.c - v * Q.s) <= Q.hw + 0.03 && abs(u * Q.s + v * Q.c) <= Q.hl + 0.03) {
        px += x;
        pz += z;
        n++;
      }
    }
  };
  cn(A, B);
  cn(B, A);
  if (n) {
    sat.px = px / n;
    sat.pz = pz / n;
  } else {
    sat.px = (A.x + B.x) / 2;
    sat.pz = (A.z + B.z) / 2;
  }
  return true;
}
const RIM_ = [
  [1, 1],
  [0.5, 1],
  [0, 1],
  [-0.5, 1],
  [-1, 1],
  [-1, 0.6],
  [-1, 0.2],
  [-1, -0.2],
  [-1, -0.6],
  [-1, -1],
  [-0.5, -1],
  [0, -1],
  [0.5, -1],
  [1, -1],
  [1, -0.6],
  [1, -0.2],
  [1, 0.2],
  [1, 0.6],
];
// ================= all cars on campus: parked in the lots, pushed about, driving
const Y1 = V(0, 1, 0),
  NAME = {
    mini: 'small hatchback',
    tall: 'tall hatchback',
    hatch: 'hatchback',
    sedan: 'sedan',
    suv: 'compact SUV',
    suvL: 'SUV',
    van: 'van',
    taxi: 'old taxi',
    truck: 'mini truck',
    ambu: 'ambulance',
  };
for (const k in TYPES) TYPES[k].name = NAME[k];
// white and silver rule Indian car parks. The number behind each colour is how often it turns up, m: metallic
const PAINTS = [
    ['#eceae4', 36, 0],
    ['#f1efea', 8, 0.3],
    ['#b4b8ba', 15, 0.9],
    ['#8a8f93', 8, 0.9],
    ['#4c5054', 8, 0.8],
    ['#17181a', 5, 0.4],
    ['#8a1b17', 7, 0.3],
    ['#5e1a20', 2, 0.8],
    ['#1f3f63', 5, 0.6],
    ['#31618c', 2, 0.7],
    ['#8d8371', 3, 0.9],
    ['#6b4a35', 1, 0.8],
    ['#c2551f', 1, 0.5],
  ],
  MIX = [
    ['tall', 21],
    ['hatch', 21],
    ['mini', 18],
    ['sedan', 14],
    ['suv', 12],
    ['suvL', 7],
    ['van', 5],
  ];
const pickW = (R, a) => {
  let t = 0;
  for (const x of a) t += x[1];
  t *= R();
  for (const x of a) if ((t -= x[1]) <= 0) return x;
  return a[0];
};
let made = 0; // cars made so far: 3571 has no factor in common with 9000, so no number comes twice
const plateNo = () => 8 * (1000 + ((made++ * 3571 + 617) % 9000));
export function dressUp(R, k) {
  k = k || pickW(R, MIX)[0];
  const p = pickW(R, PAINTS);
  return {
    k,
    no: plateNo(),
    T: TYPES[k],
    col: col(k === 'taxi' ? '#0f1012' : k === 'ambu' ? '#f0eeea' : k === 'truck' ? (R() < 0.6 ? '#eceae4' : '#b98a1c') : p[0]),
    me: k === 'taxi' || k === 'ambu' || k === 'truck' ? 0 : p[2] * 0.98,
  };
}
// geometry shared by everybody who shows a type
const GEO = {};
const plainG = (g) => {
  const q = new THREE.BufferGeometry();
  for (const k of ['position', 'normal', 'color', 'aM']) q.setAttribute(k, g.attributes[k]);
  q.setIndex(g.index);
  return q;
};
function weld(list) {
  const p = [],
    n = [],
    c = [],
    m = [],
    ix = [];
  let o = 0;
  const v = V(),
    N = new THREE.Matrix3();
  for (const [g, M] of list) {
    N.getNormalMatrix(M);
    const A = g.attributes,
      k = A.position.count;
    for (let i = 0; i < k; i++) {
      v.fromBufferAttribute(A.position, i).applyMatrix4(M);
      p.push(v.x, v.y, v.z);
      v.fromBufferAttribute(A.normal, i).applyMatrix3(N).normalize();
      n.push(v.x, v.y, v.z);
      c.push(A.color.getX(i), A.color.getY(i), A.color.getZ(i));
      m.push(A.aM.getX(i));
    }
    for (let i = 0; i < g.index.count; i++) ix.push(g.index.getX(i) + o);
    o += k;
  }
  const g = new THREE.BufferGeometry(),
    f = (a, s) => new THREE.Float32BufferAttribute(a, s);
  g.setAttribute('position', f(p, 3));
  g.setAttribute('normal', f(n, 3));
  g.setAttribute('color', f(c, 3));
  g.setAttribute('aM', f(m, 1));
  g.setIndex(ix);
  return g;
}
const wheelsAt = (T, zf, zr) =>
  [
    [1, zf],
    [-1, zf],
    [1, zr],
    [-1, zr],
  ].map(([s, z]) =>
    new THREE.Matrix4().compose(V((s * T.tr) / 2, T.R, z), new THREE.Quaternion().setFromAxisAngle(Y1, s > 0 ? 0 : PI), V(T.tw, T.R, T.R)),
  );
function geo(k) {
  if (GEO[k]) return GEO[k];
  const T = TYPES[k],
    a = build(T),
    b = build(T, { lo: 1 }),
    W = wheelsAt(T, a.zf, a.zr),
    wl = wheelGeo(T.wheel, 1),
    A = SEAT(T);
  return (GEO[k] = {
    near: a.S.build(),
    far: weld([[b.S.build(), new THREE.Matrix4()], ...W.map((m) => [wl, m])]),
    W,
    zf: a.zf,
    zr: a.zr,
    aI: [A.belt, T.H, A.zs - 0.02, a.xb0],
  });
}
let NEARM, FARM;
const mats = () => {
  NEARM = NEARM || carMat({ near: 1 });
  FARM = FARM || carMat({});
};
// one instanced pool
class Pool {
  constructor(scene, g, mat, n, aI) {
    const q = plainG(g);
    this.n = n;
    this.S = new THREE.InstancedBufferAttribute(new Float32Array(n * 4), 4);
    this.S.setUsage(THREE.DynamicDrawUsage);
    const I = new THREE.InstancedBufferAttribute(new Float32Array(n * 4), 4);
    for (let i = 0; i < n; i++) I.setXYZW(i, ...aI);
    q.setAttribute('aS', this.S);
    q.setAttribute('aI', I);
    const m = (this.m = new THREE.InstancedMesh(q, mat, n));
    m.setColorAt(0, C.w);
    m.castShadow = m.receiveShadow = true;
    m.frustumCulled = false;
    m.layers.set(1);
    m.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    scene.add(m);
    this.i = 0;
  }
  put(M, c, a, b, d, e) {
    if (this.i >= this.n) return;
    const i = this.i++;
    this.m.setMatrixAt(i, M);
    this.m.setColorAt(i, c);
    this.S.setXYZW(i, a, b, d, e);
  }
  end() {
    const m = this.m;
    m.count = this.i;
    m.visible = this.i > 0;
    if (this.i) {
      m.instanceMatrix.needsUpdate = m.instanceColor.needsUpdate = this.S.needsUpdate = true;
    }
    this.i = 0;
  }
}
// a car drawn on its own: driving, or being pushed
class Shape {
  constructor(scene, c) {
    mats();
    const T = c.T,
      G = geo(c.k),
      g = (this.g = new THREE.Group()),
      b = (this.b = new THREE.Group());
    this.c = c;
    this.mb = carMat({ near: 1 });
    this.mf = carMat({});
    this.mw = carMat({ near: 1 });
    for (const m of [this.mb, this.mf]) {
      m.userData.u.uI.value.set(...G.aI);
      m.userData.u.uPaint.value.copy(c.col);
    }
    this.mw.userData.u.uI.value.set(0, 1, 0, 0.7);
    const mk = (ge, m) => {
      const q = new THREE.Mesh(ge, m);
      q.castShadow = q.receiveShadow = true;
      q.layers.set(1);
      return q;
    };
    G.pn = G.pn || plainG(G.near);
    G.pf = G.pf || plainG(G.far);
    this.near = mk(G.pn, this.mb);
    this.far = mk(G.pf, this.mf);
    b.add(this.near, this.far);
    b.rotation.order = 'YXZ';
    g.add(b);
    this.q = [
      [1, G.zf],
      [-1, G.zf],
      [1, G.zr],
      [-1, G.zr],
    ].map(([s, z]) => {
      const o = new THREE.Group(),
        sp = new THREE.Group(),
        w = mk(wheelGeo(T.wheel), this.mw);
      w.scale.set(T.tw, T.R, T.R);
      if (s < 0) w.rotation.y = PI;
      sp.add(w);
      o.add(sp);
      o.rotation.order = 'YXZ';
      o.position.set((s * T.tr) / 2, T.R, z);
      g.add(o);
      return { o, sp };
    });
    scene.add(g);
  }
  lod(k) {
    this.near.visible = !k;
    this.far.visible = !!k;
    for (const w of this.q) w.o.visible = !k;
  }
  pose(B, L) {
    seatOn(this, B);
    const S = this.mb.userData.u.uS.value;
    S.set(L.lamp || 0, L.brk || 0, (L.ind || 0) + (this.c.no || 0), (L.drv ? 10 : 0) + this.c.me);
    this.mf.userData.u.uS.value.copy(S);
  }
  gone() {
    this.g.parent?.remove(this.g);
    for (const m of [this.mb, this.mf, this.mw]) m.dispose();
  }
}
// somebody else's car, wherever they say it is
export class Guest {
  constructor(k, hex) {
    this.c = { k, T: TYPES[k], col: new THREE.Color(hex), me: 0.9, x: 0, z: 0, yaw: 0, y: 0 };
    this.B = LOT.ghost(this.c);
    this.S = new Shape(LOT.scene, this.c);
    this.g = this.S.g;
  }
  put(x, y, z, yaw, v, dt, D) {
    const B = this.B,
      w = wrap(yaw - B.yaw);
    B.yaw = yaw;
    B.x = x + sin(yaw) * B.zc;
    B.z = z + cos(yaw) * B.zc;
    B.rest(y);
    B.st += (clamp(abs(v) > 1 && dt ? (w / dt / v) * 2.6 : 0, -0.5, 0.5) - B.st) * min(1, dt * 6);
    this.pw = (this.pw || 0) + (v * dt) / this.c.T.R;
    B.pw.fill(this.pw);
    this.S.lod(D > (mobile ? 16 : 34));
    this.S.pose(B, { lamp: U.uNight.value > 0.25 ? 1 : 0, brk: v < this.v - 0.02 ? 1 : 0, drv: 1 });
    this.v = v;
  }
}
// puts a model (Shape or cab) where the solver says: wheels on the ground, body on its springs
function seatOn(o, B) {
  const s = sin(B.yaw),
    c = cos(B.yaw),
    g = o.g,
    zc = B.zc;
  g.position.set(B.cx, B.yg, B.cz);
  g.rotation.set(0, B.yaw, 0);
  const b = o.body || o.b,
    Yc = B.Y - B.yg;
  b.rotation.set(B.th, 0, B.ph);
  b.position.set(0, Yc + B.th * zc, zc - zc * 1);
  for (let i = 0; i < 4; i++) {
    const q = o.q[i],
      lx = B.wx[i],
      yb = B.Y - B.th * B.wz[i] + B.ph * lx,
      h = clamp(B.h[i], yb - 0.1, yb + 0.1) - B.yg;
    q.o.position.y = h + B.T.R;
    q.o.rotation.y = i < 2 ? B.st : 0;
    q.o.rotation.z = B.phg * 0.6;
    q.sp.rotation.x = B.pw[i];
  }
}
export let LOT = null;
export function makeCars(scene, list) {
  mats();
  const all = [],
    pools = {},
    wp = {},
    NR = mobile ? 15 : 30,
    CAP = mobile ? 8 : 26,
    was = V(1e9, 0, 0),
    M4 = new THREE.Matrix4(),
    Q = new THREE.Quaternion(),
    E = new THREE.Euler(0, 0, 0, 'YXZ'),
    one = V(1, 1, 1),
    W4 = new THREE.Matrix4(),
    loose = [],
    fell = [],
    driving = [];
  const pool = (k) => {
    if (pools[k]) return pools[k];
    const G = geo(k),
      T = TYPES[k];
    wp[T.wheel] = wp[T.wheel] || new Pool(scene, wheelGeo(T.wheel), NEARM, CAP * 4 * 2, [0, 1, 0, 0.7]);
    return (pools[k] = { n: new Pool(scene, G.near, NEARM, CAP, G.aI), f: new Pool(scene, G.far, FARM, 120, G.aI), w: wp[T.wheel], G });
  };
  const L = {
    scene,
    all,
    loose,
    fell,
    driving,
    dirty: true,
    busy: 0,
    // parks a car: finds how it stands on the ground, files it with the solid things
    add(c, h) {
      const B = L.ghost(c);
      if (h) B.h = h.slice();
      B.fit();
      c.y = B.yg;
      c.th = B.thg;
      c.ph = B.phg;
      c.h = B.h.slice();
      c.M = M4.compose(V(c.x, B.yg + B.thg * B.zc, c.z), Q.setFromEuler(E.set(B.thg, c.yaw, B.phg)), one).clone();
      c.e = box(c.x, c.z, c.T.W + 0.02, c.T.L, c.yaw, { car: c });
      all.push(c);
      L.dirty = true;
      return c;
    },
    take(c) {
      const i = all.indexOf(c);
      if (i >= 0) all.splice(i, 1);
      if (c.e) drop(c.e);
      c.e = null;
      L.dirty = true;
      return c;
    },
    // a solver body standing where the car stands
    ghost(c) {
      const T = c.T,
        B = new Body(T, c.x, c.z, c.yaw, c.y);
      B.x += sin(c.yaw) * B.zc;
      B.z += cos(c.yaw) * B.zc;
      B.rest(c.y);
      return B;
    },
    back(c, B) {
      c.x = B.cx;
      c.z = B.cz;
      c.yaw = wrap(B.yaw);
      c.y = B.yg;
      return L.add(c, B.h);
    },
    // hit hard enough, a parked car starts to move
    wake(c) {
      const o = loose.find((o) => o.c === c);
      if (o) return o.B;
      if (loose.length > 7) return null;
      const B = L.ghost(c);
      L.take(c);
      loose.push({ c, B, S: new Shape(scene, c), t: 0 });
      return B;
    },
    knock(q, vx, vz, f) {
      let o = fell.find((o) => o.q === q);
      if (!o) {
        if (fell.length > 14) return null;
        o = { q, f: f || q.F, vx: 0, vz: 0, w: 0, t: 0, rl: q.roll || 0, to: q.roll ? sign(q.roll) * 1.4 : 0 };
        fell.push(o);
      }
      if (!o.to) {
        const c = cos(q.yaw),
          s = sin(q.yaw);
        o.to = (vx * c - vz * s > 0 ? -1 : 1) * 1.4;
      }
      o.vx = vx;
      o.vz = vz;
      o.w = clamp((vx * sin(q.yaw) + vz * cos(q.yaw)) * 0.4, -2, 2);
      o.t = 0;
      return o;
    },
    pool,
    geo,
    draw(cam) {
      was.copy(cam);
      L.dirty = false;
      for (const c of all) {
        const p = pool(c.k),
          d = (c.x - cam.x) ** 2 + (c.z - cam.z) ** 2 + (c.y - cam.y) ** 2;
        if (d > 2e5 && cam.y - c.y < 45) continue;
        /* two pixels high */ if (d < NR * NR && p.n.i < p.n.n) {
          p.n.put(c.M, c.col, 0, 0, c.no || 0, c.me);
          for (let i = 0; i < 4; i++) {
            W4.multiplyMatrices(c.M, p.G.W[i]);
            p.w.put(W4, C.w, 0, 0, 0, 0);
          }
        } else p.f.put(c.M, c.col, 0, 0, 0, c.me);
      }
      for (const k in pools) {
        pools[k].n.end();
        pools[k].f.end();
      }
      for (const k in wp) wp[k].end();
    },
    // once, when every wall and rack stands: a car that would stand in something moves over a little, or is left out
    tidy() {
      L.tidied = true;
      const ok = (c, x, z, road) => {
          const T = c.T,
            A = { x, z, hw: T.W / 2 + 0.05, hl: T.L / 2 + 0.05, s: sin(c.yaw), c: cos(c.yaw) },
            g = ground(x, z) + 0.16;
          let bad = false;
          each(
            x,
            z,
            (e) => {
              if (!bad && e !== c.e && (e.hl ? boxes(A, e) : gap(A, e.x, e.z) < e.r)) bad = true;
            },
            g,
          );
          if (bad) return false;
          for (const i of [-1, 0, 1])
            for (const j of [-1, 0, 1]) {
              const X = x + i * A.hw * A.c + j * A.hl * A.s,
                Z = z - i * A.hw * A.s + j * A.hl * A.c;
              if (shutAt(X, Z, g, x, z) || (!road && surfRoad(X, Z)) || abs(surf(X, Z, g) - surf(x, z, g)) > 0.4) return false;
            }
          return true;
        },
        K = [];
      for (let u = -3.6; u < 3.7; u += 0.3) for (let v = -4.8; v < 4.9; v += 0.3) K.push([u, v, hypot(u, v)]);
      K.sort((a, b) => a[2] - b[2]);
      for (const c of all.slice()) {
        const A = c.e,
          g = ground(c.x, c.z) + 0.16;
        let bad = false;
        each(
          c.x,
          c.z,
          (e) => {
            if (e !== A && (e.hl ? boxes(A, e) : gap(A, e.x, e.z) < e.r)) bad = true;
          },
          g,
        );
        if (!bad && max(abs(c.th), abs(c.ph)) < 0.17) continue;
        /* or half on a step */ const s = sin(c.yaw),
          k = cos(c.yaw);
        let on = false;
        for (const i of [-1, 1]) if (surfRoad(c.x + i * A.hw * k, c.z - i * A.hw * s)) on = true;
        const q = K.find(([u, v]) => ok(c, c.x + u * k + v * s, c.z - u * s + v * k, on));
        L.take(c);
        if (q) {
          const x = c.x + q[0] * k + q[1] * s,
            z = c.z - q[0] * s + q[1] * k;
          c.x = x;
          c.z = z;
          c.y = undefined;
          L.add(c);
        }
      }
    },
    tick(cam) {
      if (!L.tidied) L.tidy();
      if (L.dirty || was.distanceToSquared(cam) > 6) L.draw(cam);
    },
    // pushed cars and toppled two-wheelers slide to a stop and stay where they are
    slide(dt, cam) {
      for (let i = loose.length - 1; i >= 0; i--) {
        const o = loose[i],
          B = o.B;
        B.step(dt, { thr: 0, brk: 0.12, hb: 2, st: 0 }, U.uWet.value > 0.3, (b) => walls(b, o.c));
        o.S.lod(hypot(B.x - cam.x, B.z - cam.z) > 40);
        o.S.pose(B, {});
        if (B.v < 0.04 && abs(B.r) < 0.04 && abs(B.vy) < 0.03 && abs(B.dth) < 0.03 && abs(B.dph) < 0.03) o.t += dt;
        else o.t = 0;
        if (o.t > 0.35) {
          loose.splice(i, 1);
          o.S.gone();
          L.back(o.c, B);
        }
      }
      for (let i = fell.length - 1; i >= 0; i--) {
        const o = fell[i],
          q = o.q;
        if (q.gone) {
          fell.splice(i, 1);
          continue;
        }
        o.t += dt;
        const v = hypot(o.vx, o.vz),
          k = max(0, 1 - (6.5 * dt) / max(v, 0.01));
        o.vx *= k;
        o.vz *= k;
        o.w *= k;
        o.rl += clamp(o.to - o.rl, -dt * 5.5, dt * 5.5);
        let x = q.x + o.vx * dt,
          z = q.z + o.vz * dt;
        if (shutAt(x, z, ground(x, z) + 0.1)) {
          x = q.x;
          z = q.z;
          o.vx = o.vz = 0;
        }
        o.f.move(q, x, z, q.yaw + o.w * dt, o.rl);
        if (v < 0.03 && abs(o.to - o.rl) < 0.01) fell.splice(i, 1);
      }
    },
  };
  LOT = L;
  for (const c of list) L.add(c);
  humps(scene);
  return L;
}
// speed breakers: the stripes were painted on a flat road, now there is something under them
function humps(scene) {
  if (!HUMPS.length) return;
  const S = { p: [], n: [], c: [], i: [] },
    ye = col('#a87c22'),
    bk = col('#1b1b1c');
  for (const q of HUMPS) {
    const N = 8,
      m = max(4, round((q.h * 2) / 0.45)),
      nx = -q.uz,
      nz = q.ux;
    for (let k = 0; k < m; k++) {
      const a0 = -q.h + 0.12 + ((2 * q.h - 0.24) * k) / m,
        a1 = -q.h + 0.12 + ((2 * q.h - 0.24) * (k + 1)) / m,
        K = floor((a0 + a1) / 2 / 0.45 + 99) % 2 ? ye : bk;
      const f = S.p.length / 3;
      for (let i = 0; i <= N; i++) {
        const t = ((i / N) * 2 - 1) * HW,
          h = q.lift + 0.012 + (HH * (1 + cos((t / HW) * PI))) / 2,
          sl = (((-HH * PI) / HW) * sin((t / HW) * PI)) / 2;
        for (const a of [a0, a1]) {
          const x = q.x + q.ux * t + nx * a,
            z = q.z + q.uz * t + nz * a;
          S.p.push(x, ground(x, z) + h, z);
          const l = hypot(sl, 1);
          S.n.push((-sl * q.ux) / l, 1 / l, (-sl * q.uz) / l);
          S.c.push(K.r, K.g, K.b);
        }
      }
      for (let i = 0; i < N; i++) {
        const e = f + i * 2;
        S.i.push(e, e + 1, e + 2, e + 1, e + 3, e + 2);
      }
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(S.p, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(S.n, 3));
  g.setAttribute('color', new THREE.Float32BufferAttribute(S.c, 3));
  g.setIndex(S.i);
  const m = new THREE.Mesh(
    g,
    lampLit(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.85, side: THREE.DoubleSide }), null, { solid: 1 }),
  );
  m.receiveShadow = true;
  m.layers.set(1);
  scene.add(m);
}
// ================= what a moving car runs into. self: its own entry
const soft = (o) => !o.k || (o.k !== 'car' && o.kind !== 'bus' && o.kind !== 'auto' && o.kind !== 'car');
export const isSoft = (q) => {
  const o = q.o;
  if (!o) return false;
  if (o.P_) return o.on?.k !== 'car';
  return o.kind !== 'bus' && o.kind !== 'auto' && o.kind !== 'car';
};
const DC = { yaw: 0, x: 0, z: 0, u: 0, w: 0, r: 0, vx: 0, vz: 0, m: 0 };
export function walls(B, self) {
  let n = 0;
  const s = sin(B.yaw),
    c = cos(B.yaw),
    y = B.yg;
  for (const [i, j] of RIM_) {
    const x = B.cx + i * B.hw * c + j * B.hl * s,
      z = B.cz - i * B.hw * s + j * B.hl * c;
    if (shutAt(x, z, y, B.cx, B.cz) && wayOut(x, z, y, B.cx, B.cz)) {
      B.poke(x, z, wo.x, wo.z, min(wo.d, 0.5), null);
      n++;
    }
  }
  const A = B.box();
  each(
    B.cx,
    B.cz,
    (e) => {
      if (e.car === self && self) return;
      if (!e.hl) {
        const d = gap(A, e.x, e.z) - e.r;
        if (d < 0) {
          const nx = -hit.x,
            nz = -hit.z;
          B.poke(e.x + nx * e.r, e.z + nz * e.r, nx, nz, min(-d, 0.5), null, 0.18, 0.25);
          A.x = B.cx;
          A.z = B.cz;
          n++;
        }
        return;
      }
      if (!boxes(A, e)) return;
      const nx = sat.x,
        nz = sat.z,
        d = min(sat.d, 0.5),
        px = sat.px,
        pz = sat.pz;
      if (e.it && e.it.F) {
        const q = e.it,
          rx = px - B.x,
          rz = pz - B.z,
          vx = B.w * c + B.u * s + B.r * rz,
          vz = -B.w * s + B.u * c - B.r * rx,
          vn = -(vx * nx + vz * nz),
          X = q.x - nx * (d + 0.01),
          Z = q.z - nz * (d + 0.01);
        if (!shutAt(X, Z, y, B.cx, B.cz) && !near2(X, Z, e)) {
          if (LOT.knock(q, vx * 0.9 - nx * 0.4, vz * 0.9 - nz * 0.4)) {
            q.F.move(q, X, Z, q.yaw, q.roll || 0);
            const k = q.k === 'cycle' ? 16 : 105;
            if (vn > 0.2) {
              B.push(nx * k * vn, nz * k * vn, rx, rz);
              B.hit = max(B.hit, min(0.6, vn / 8));
            }
            n++;
            return;
          }
        }
        B.poke(px, pz, nx, nz, d, null);
        n++;
      } else if (e.car) {
        const v = B.v;
        const o = v > 0.35 ? LOT.wake(e.car) : null;
        B.poke(px, pz, nx, nz, d, o);
        n++;
      } else B.poke(px, pz, nx, nz, d, null);
      A.x = B.cx;
      A.z = B.cz;
      A.s = sin(B.yaw);
      A.c = cos(B.yaw);
    },
    y,
  );
  for (const q of LOT.driving)
    if (q.B !== B && abs(q.B.x - B.x) < 7 && abs(q.B.z - B.z) < 7 && boxes(A, q.B.box())) {
      q.B.awake = 1;
      B.poke(sat.px, sat.pz, sat.x, sat.z, sat.d, q.B);
      q.struck?.();
      n++;
    }
  for (const o of LOT.loose)
    if (o.B !== B && abs(o.B.x - B.x) < 7 && abs(o.B.z - B.z) < 7 && boxes(A, o.B.box())) {
      B.poke(sat.px, sat.pz, sat.x, sat.z, sat.d, o.B);
      n++;
    }
  for (const q of movers) {
    if (!q.hl || q.o === B.owner || isSoft(q) || q.o.kind === 'car' || q.o.P_) continue;
    if (abs(q.x - B.x) > 9 || abs(q.z - B.z) > 9 || abs(q.y - y) > 1.7 || !boxes(A, q)) continue;
    DC.x = q.x;
    DC.z = q.z;
    DC.vx = q.s * q.v;
    DC.vz = q.c * q.v;
    B.poke(sat.px, sat.pz, sat.x, sat.z, min(sat.d, 0.4), DC);
    n++;
  }
  return n;
}
const near2 = (x, z, me) => {
  let h = false;
  each(x, z, (e) => {
    if (e === me || h || e.it) return;
    if (gap(e, x, z) < 0.32) h = true;
  });
  return h;
};
// people and animals: how far ahead along the curve the car is on. Everything else about them is in clear()
export function curveTo(B, q, k, dir) {
  const s = sin(B.yaw),
    c = cos(B.yaw),
    dx = q.x - (B.x - s * B.b),
    dz = q.z - (B.z - c * B.b),
    lx = dx * c - dz * s,
    lf = dx * s + dz * c;
  let lat, g;
  if (abs(k) < 0.004) {
    lat = lx;
    g = lf;
  } else {
    const R = 1 / abs(k),
      X = lx * sign(k),
      r = hypot(R - X, lf);
    lat = (R - r) * sign(k);
    g = atan2(lf, R - X) * R;
    if ((dir < 0 && lf > 0 && g > 0) || (dir > 0 && g < -R * 1.2)) g = lf;
  }
  const co = q.s * s + q.c * c,
    cs = q.hl ? abs(co) : 1,
    sn = q.hl ? sqrt(max(0, 1 - cs * cs)) : 0,
    ql = q.hl ? q.hl * cs + q.hw * sn : q.r,
    qw = q.hl ? q.hw * cs + q.hl * sn : q.r;
  const fo = B.T.L / 2 - (B.zc - B.b) - 0,
    ro = B.T.L / 2 + (B.zc - B.b);
  return {
    g: dir > 0 ? g - ql - (B.T.L - (B.T.L / 2 + (B.zc - B.b))) : -g - ql - ro,
    w: abs(lat) - qw - B.hw,
    lat,
    co,
    vl: q.v * (q.s * c - q.c * s),
  };
}
// nobody is ever run over: returns the speed that is still safe, and makes people step out of the way
export function clear(B, dt, wet, me, push = 1) {
  const dir = B.u < -0.05 ? -1 : 1,
    v = abs(B.u),
    k = tan(B.st) / B.T.wb,
    a = min(wet ? 4.6 : 6.6, B.T.bk * 7.6);
  let lim = 1e9,
    who = null;
  for (const q of movers) {
    if (q.o === me || !isSoft(q)) continue;
    if (abs(q.x - B.x) > 34 || abs(q.z - B.z) > 34 || abs(q.y - B.yg) > 2.2) continue;
    const f = curveTo(B, q, k, dir);
    if (f.g < -B.T.L) continue;
    const t = max(0, f.g) / max(1, v),
      ls = f.lat + f.vl * min(t, 1.6),
      cross = f.lat * ls < 0 ? 0 : min(abs(f.lat), abs(ls)),
      w = min(f.w, cross - (abs(f.lat) - f.w));
    if (f.g > -0.35 && f.g < 30 && w < 0.42) {
      const l = sqrt(2 * a * max(0, f.g - 0.75 - (q.hl || 0) * 0.1));
      if (l < lim) {
        lim = l;
        who = q;
      }
    }
    if (push && f.w < 0.3 && f.g > -B.T.L && f.g < max(1.6, v * 1.15) && v > 0.8) aside(q, B, f, dt, v);
  }
  return { lim, who };
}
// a quick step away from the car, towards the side they are on already
function aside(q, B, f, dt, v) {
  const o = q.o,
    g = o.g && o.g.position;
  if (!g || o.P_ || (o.seat && o.k === 1)) return;
  const s = sin(B.yaw),
    c = cos(B.yaw),
    d = f.lat >= 0 ? 1 : -1,
    sp = (2.2 + min(2.4, v * 0.25)) * dt;
  for (const e of [d, -d]) {
    const dx = c * e * sp,
      dz = -s * e * sp,
      x = g.x + dx + c * e * 0.3,
      z = g.z + dz - s * e * 0.3;
    if (solidAt(x, z, g.y) || near(x, z, 0.2)) continue;
    shift(o, dx, dz);
    q.x += dx;
    q.z += dz;
    return;
  }
}
function shift(o, dx, dz) {
  const g = o.g.position;
  if ('rs' in o || (o.path === undefined && !o.tick && o.x == null)) {
    g.x += dx;
    g.z += dz;
  } else if (o.path !== undefined) {
    if (!o.back || o.back === true) {
      o.back = 1;
      o.bx = 0;
      o.bz = 0;
    }
    o.shy = 1.6;
    o.bx += dx;
    o.bz += dz;
    g.x += dx;
    g.z += dz;
  } else if (o.tick) {
    g.x += dx;
    g.z += dz;
    if (o.roam && o.settle) {
      o.away = (o.away || 0) + hypot(dx, dz);
      if (o.away > 0.4) {
        o.away = 0;
        o.settle(g.x, g.z, o.g.rotation.y);
      }
    }
  } else {
    o.x += dx;
    o.z += dz;
    g.x += dx;
    g.z += dz;
  }
}
// the last line of defence: whoever still touches the outline is moved off it and the car loses its speed towards them
export function spare(B, me) {
  const A = B.box();
  A.hw += 0.1;
  A.hl += 0.16;
  for (const q of movers) {
    if (q.o === me || !isSoft(q) || (q.o.P_ && 0)) continue;
    if (abs(q.x - B.x) > 6 || abs(q.z - B.z) > 6 || abs(q.y - B.yg) > 1.8) continue;
    let d, nx, nz;
    if (q.hl) {
      if (!boxes(A, q)) continue;
      d = sat.d;
      nx = -sat.x;
      nz = -sat.z;
    } else {
      d = -(gap(A, q.x, q.z) - q.r);
      if (d <= 0) continue;
      nx = hit.x;
      nz = hit.z;
    }
    const s = sin(B.yaw),
      c = cos(B.yaw),
      rx = q.x - B.x,
      rz = q.z - B.z,
      vx = B.w * c + B.u * s + B.r * rz,
      vz = -B.w * s + B.u * c - B.r * rx,
      vn = vx * nx + vz * nz;
    if (vn > 0.3) {
      const k = vn - 0.3;
      const ux = nx * c - nz * s,
        uf = nx * s + nz * c;
      B.w -= ux * k;
      B.u -= uf * k;
      B.r *= 0.5;
    }
    if (!q.o.P_ && q.o.g) {
      const m = min(d + 0.01, 0.35);
      shift(q.o, nx * m, nz * m);
      q.x += nx * m;
      q.z += nz * m;
    } else if (q.o.P_) q.o.nudge?.(nx * (d + 0.01), nz * (d + 0.01));
  }
}
// ================= cars that drive themselves: keep left, slow for bends, humps and people, wait at narrow places
const DS = 1; // one route point every metre
export function makeTraffic(graph, P, n) {
  const R = rng(77),
    L = LOT,
    list = [],
    ban = new Set(),
    wet = () => U.uWet.value > 0.3;
  let frame = 0;
  const half = new Map();
  for (const w of D.roads.ways)
    if (w.c)
      for (let i = 0; i < w.n.length - 1; i++) {
        const a = w.n[i],
          b = w.n[i + 1];
        half.set(a * 8192 + b, w.w / 2);
        half.set(b * 8192 + a, w.w / 2);
      }
  const ok = (a, b) => (half.get(a * 8192 + b) || 0) >= 2.45 && !ban.has(a * 8192 + b),
    nodes = graph.nodes.filter((n) => {
      let k = 0;
      for (const [b] of graph.A.get(n) || []) if (ok(n, b)) k++;
      return k > 1;
    });
  const free = (x, z, yaw, T, pad = 0.1, me) => {
    const A = { x, z, hw: T.W / 2 + pad, hl: T.L / 2 + 0.1, s: sin(yaw), c: cos(yaw) };
    let bad = false;
    each(
      x,
      z,
      (e) => {
        if (bad || (e.car && e.car === me)) return;
        if (e.hl ? boxes(A, e) : gap(A, e.x, e.z) < e.r) bad = true;
      },
      ground(x, z) + 0.16,
    );
    if (bad) return false;
    for (const [i, j] of [
      [1, 1],
      [-1, 1],
      [1, 0],
      [-1, 0],
      [1, -1],
      [-1, -1],
    ])
      if (shutAt(x + i * A.hw * A.c + j * A.hl * A.s, z - i * A.hw * A.s + j * A.hl * A.c, ground(x, z) + 0.15, x, z)) return false;
    return true;
  };
  // turns a chain of road nodes into a line to drive along: rounded corners, left lane, clear of trees and posts
  function lay(N, T) {
    const p = [],
      h = [],
      id = [];
    for (let i = 0; i < N.length - 1; i++) {
      const a = graph.N[N[i]],
        b = graph.N[N[i + 1]],
        l = hypot(b[0] - a[0], b[1] - a[1]),
        m = max(1, round(l / DS)),
        w = half.get(N[i] * 8192 + N[i + 1]) || 2.6;
      for (let j = 0; j < m; j++) {
        p.push([mix(a[0], b[0], j / m), mix(a[1], b[1], j / m)]);
        h.push(w);
        id.push(i);
      }
    }
    const e = graph.N[N[N.length - 1]];
    p.push([e[0], e[1]]);
    h.push(h[h.length - 1]);
    id.push(N.length - 2);
    const n = p.length;
    if (n < 30) return null;
    const box_ = (A, k) =>
      A.map((_, i) => {
        let s = 0,
          q = 0,
          c = 0;
        const w = min(k, i, n - 1 - i);
        for (let j = -w; j <= w; j++) {
          const o = A[i + j];
          if (o.length) {
            s += o[0];
            q += o[1];
          } else s += o;
          c++;
        }
        return A[i].length ? [s / c, q / c] : s / c;
      });
    const c = box_(box_(p, 5), 2),
      dir = c.map((_, i) => {
        const a = c[max(0, i - 1)],
          b = c[min(n - 1, i + 1)];
        return atan2(b[0] - a[0], b[1] - a[1]);
      }),
      cv = dir.map((_, i) => wrap(dir[min(n - 1, i + 2)] - dir[max(0, i - 2)]) / (4 * DS)),
      K = box_(cv, 2);
    let o = h.map((w, i) => min(w - T.W / 2 - 0.45, max(1.25, w * 0.5)) - min(0.75, max(0, K[i]) * 6));
    o = box_(o, 4);
    const at = (i, q) => [c[i][0] + cos(dir[i]) * q, c[i][1] - sin(dir[i]) * q],
      sh = new Array(n).fill(0);
    for (let i = 1; i < n - 1; i++) {
      const t = (q) => {
        const a = at(i, q);
        return free(a[0], a[1], dir[i], T);
      };
      if (t(o[i])) continue;
      let f = null;
      for (let d = 0.25; d <= o[i] + 1.3; d += 0.25)
        if (t(o[i] - d)) {
          f = -d;
          break;
        }
      if (f == null)
        for (const d of [0.25, 0.5])
          if (t(o[i] + d)) {
            f = d;
            break;
          }
      if (f == null) return { bad: id[i] };
      sh[i] = f;
    }
    const wide = sh.map((_, i) => {
        let b = 0;
        for (let j = -5; j <= 5; j++) {
          const v = sh[i + j] || 0;
          if (abs(v) > abs(b)) b = v;
        }
        return b;
      }),
      S = box_(wide, 4),
      pts = c.map((_, i) => at(i, o[i] + S[i]));
    for (let i = 1; i < n - 1; i++) if (!free(pts[i][0], pts[i][1], dir[i], T, 0.02)) return { bad: id[i] };
    const V_ = pts.map((q, i) => {
      const a = pts[max(0, i - 2)],
        b = pts[min(n - 1, i + 2)],
        d1 = atan2(q[0] - a[0], q[1] - a[1]),
        d2 = atan2(b[0] - q[0], b[1] - q[1]),
        k = abs(wrap(d2 - d1)) / max(1, hypot(b[0] - a[0], b[1] - a[1]) / 2);
      const X = cos(dir[i]),
        Z = sin(dir[i]),
        out = (sign(K[i]) * (ground(q[0] + X, q[1] - Z) - ground(q[0] - X, q[1] + Z))) / 2;
      /* a bend that leans outwards is taken slowly */ return min(
        h[i] > 3.6 ? 8.6 : 7,
        sqrt(max(0.35, 1.9 - 6 * max(0, out)) / max(0.02, k)),
        abs(S[i]) > 0.6 ? 3.6 : 99,
      );
    });
    for (const u of HUMPS)
      for (let i = 0; i < n; i++)
        if (hypot(pts[i][0] - u.x, pts[i][1] - u.z) < u.h + 0.3 && abs((pts[i][0] - u.x) * u.ux + (pts[i][1] - u.z) * u.uz) < 1.6)
          V_[i] = min(V_[i], 2.6);
    for (let i = n - 2; i >= 0; i--) V_[i] = min(V_[i], sqrt(V_[i + 1] ** 2 + 2 * 1.5 * DS));
    return { pts, dir, V: V_, K, o, h, tight: S.map((s, i) => abs(s) > 0.6 || h[i] < 2.6), n };
  }
  function plan(a, o) {
    for (let t = 0; t < 14; t++) {
      const from = o?.end ?? nodes[floor(R() * nodes.length)],
        to = nodes[floor(R() * nodes.length)];
      if (from === to) continue;
      const r = graph.route(from, to, true, ok, o?.end != null ? o.prev : undefined);
      if (!r || r.len < (o ? 60 : 150) || r.len > 1800) continue;
      const N = r.ids;
      if (o && N[1] === o.prev) continue;
      const q = lay(o ? [o.prev, ...N] : N, a.c.T);
      if (!q) continue;
      if (q.bad != null) {
        const M = o ? [o.prev, ...N] : N;
        ban.add(M[q.bad] * 8192 + M[q.bad + 1]);
        continue;
      }
      q.end = N[N.length - 1];
      q.prev = N[N.length - 2];
      return q;
    }
    return null;
  }
  class Car {
    constructor(c) {
      this.kind = 'car';
      this.c = c;
      this.v = 0;
      this.i = 0;
      this.f = 0;
      this.hold = 0;
      this.near = false;
      this.m = { x: 0, y: 0, z: 0, s: 0, c: 1, hw: c.T.W / 2, hl: c.T.L / 2, r: 0, v: 0, o: this };
      this.S = new Shape(L.scene, c);
      this.S.g.visible = false;
      this.g = this.S.g;
      this.B = L.ghost(Object.assign(c, { x: 0, z: 0, yaw: 0 }));
      this.B.owner = this;
      this.ind = 0;
      this.seed = R();
      this.out = 0;
    }
    // somewhere on a fresh route, out of sight of whoever is looking
    spawn(cam) {
      for (let t = 0; t < 6; t++) {
        const q = plan(this);
        if (!q) continue;
        for (let k = 0; k < 8; k++) {
          const i = floor(R() * (q.n - 12)),
            p = q.pts[i],
            d = cam ? hypot(p[0] - cam.x, p[1] - cam.z) : 999;
          if (
            d < 90 ||
            movers.some((m) => m.o !== this && abs(m.x - p[0]) < 9 && abs(m.z - p[1]) < 9) ||
            list.some((a) => a !== this && a.q && hypot(a.B.x - p[0], a.B.z - p[1]) < 14)
          )
            continue;
          this.q = q;
          this.i = i;
          this.f = 0;
          this.set();
          this.stuck = 0;
          return true;
        }
      }
      return false;
    }
    set() {
      const q = this.q,
        i = this.i,
        a = q.pts[i],
        b = q.pts[min(q.n - 1, i + 1)],
        B = this.B,
        x = mix(a[0], b[0], this.f),
        z = mix(a[1], b[1], this.f);
      B.yaw = q.dir[i];
      B.x = x + sin(B.yaw) * B.zc;
      B.z = z + cos(B.yaw) * B.zc;
      B.yg = ground(x, z) + 0.15;
    }
    // far away: along the line like on rails
    rail(dt) {
      const q = this.q;
      this.v = min(q.V[this.i], this.v + dt * 2);
      this.f += (this.v * dt) / DS;
      while (this.f >= 1) {
        this.f--;
        this.i++;
      }
      if (this.i >= q.n - 8) return this.next();
      this.set();
    }
    next() {
      const q = plan(this, this.q);
      if (!q) {
        this.q = null;
        return;
      }
      const B = this.B;
      let b = 1e9;
      for (let i = 0; i < min(q.n, 60); i++) {
        const d = hypot(q.pts[i][0] - B.cx, q.pts[i][1] - B.cz);
        if (d < b) {
          b = d;
          this.i = i;
        }
      }
      this.f = 0;
      this.q = q;
      if (b > 6 && !this.near) this.set();
    }
    struck() {
      this.dazed = 2.2;
    }
    drive(dt, t) {
      const q = this.q,
        B = this.B,
        T = this.c.T,
        s = sin(B.yaw),
        c = cos(B.yaw),
        v = B.u;
      let b = 1e9,
        bi = this.i;
      for (let j = max(0, this.i - 2); j < min(q.n, this.i + 9); j++) {
        const d = (q.pts[j][0] - B.cx) ** 2 + (q.pts[j][1] - B.cz) ** 2;
        if (d < b) {
          b = d;
          bi = j;
        }
      }
      this.i = bi;
      if (bi >= q.n - 9 && bi > 0) {
        this.next();
        if (!this.q) return;
      }
      const Q = this.q,
        i = this.i,
        rx = B.x - s * B.b,
        rz = B.z - c * B.b,
        Ld = clamp(2.7 + 0.4 * abs(v), 3.2, 7);
      let j = i;
      while (j < Q.n - 1 && hypot(Q.pts[j][0] - rx, Q.pts[j][1] - rz) < Ld) j++;
      const sw = (this.sw =
          (this.sw || 0) + clamp((this.to || 0) - (this.sw || 0), -dt * min(1.3, 0.25 + abs(v) * 0.3), dt * min(1.3, 0.25 + abs(v) * 0.3))),
        pt = (j, S) => [Q.pts[j][0] + cos(Q.dir[j]) * S, Q.pts[j][1] - sin(Q.dir[j]) * S],
        tp = pt(j, sw),
        al = wrap(atan2(tp[0] - rx, tp[1] - rz) - B.yaw),
        st = atan((2 * T.wb * sin(clamp(al, -1.3, 1.3))) / Ld),
        off = abs(sqrt(b) - abs(sw));
      let lim = Q.V[i],
        why = 0,
        hard = 0;
      const front = T.L / 2,
        put = (g, vv, a, k) => {
          const l = max(0, vv) + sqrt(2 * a * max(0, g));
          if (l < lim) {
            lim = l;
            why = k;
          }
        };
      // whoever is on the line ahead, now or by the time the car gets there
      const far = min(Q.n - 1, i + 26),
        look = (S, put) => {
          for (const m of movers) {
            if (m.o === this || abs(m.x - B.x) > 30 || abs(m.z - B.z) > 30 || abs(m.y - B.yg) > 1.8) continue;
            const sf = isSoft(m),
              co = m.s * s + m.c * c,
              pad = T.W / 2 + (sf ? (m.o.P_ ? 0.75 : 0.55) : 0.28),
              vx = m.s * m.v,
              vz = m.c * m.v,
              mine = m.o.kind === 'car' && m.o.seed < this.seed;
            for (let j = i + 1; j <= far; j++) {
              const p = pt(j, mix(sw, S, min(1, (j - i) / 7))),
                g = (j - i) * DS - front;
              const tm = max(0, g) / max(2, v),
                D0 = hypot(m.x - p[0], m.z - p[1]);
              if (D0 > 12 + m.v * 3) continue;
              let hit_ = gap(m, p[0], p[1]) < pad;
              const moving = m.v > 0.5 && co < 0.75 && !mine && tm < 3.2;
              if (!hit_ && moving) {
                const X = m.x,
                  Z = m.z;
                m.x += vx * tm;
                m.z += vz * tm;
                hit_ = gap(m, p[0], p[1]) < pad + 0.15;
                m.x = X;
                m.z = Z;
              }
              if (hit_) {
                if (co < -0.5 && !sf && (m.v > 0.4 || m.o.P_)) put(g / 2 - 2.2, 0, 2.4, 2);
                else put(g - (sf ? 1.5 : 1.35), max(0, co) * m.v * (co > 0.7 ? 1 : 0), sf ? 3.2 : 2.5, sf ? 3 : 1);
                break;
              }
            }
          }
        };
      look(sw, put);
      // something slow on the left? Pull out to the right as long as nobody comes the other way
      if ((frame + floor(this.seed * 7)) % 6 === 0) {
        const L_ = (S) => {
          let l = Q.V[i];
          look(S, (g, vv, a) => {
            l = min(l, max(0, vv) + sqrt(2 * a * max(0, g)));
          });
          for (let j = i + 2; j < min(Q.n, i + 16); j += 2) {
            const p = pt(j, S);
            if (S && !free(p[0], p[1], Q.dir[j], T, 0.05)) {
              l = min(l, sqrt(5 * max(0, (j - i) * DS - front - 1)));
              break;
            }
          }
          return l;
        };
        let bS = 0,
          bl = L_(0);
        if (bl < Q.V[i] * 0.75 && !Q.tight[i]) {
          const mx = min(2.6, Q.o[i] + Q.h[i] - T.W / 2 - 0.45);
          for (const S of [-0.5, -1, -1.5, -2, -2.6]) {
            if (-S > mx) break;
            const l = L_(S);
            if (l > bl + 0.8) {
              bl = l;
              bS = S;
              if (l > Q.V[i] * 0.85) break;
            }
          }
        }
        if (bS === 0 && this.to && L_(0) < Q.V[i] * 0.75 && bl <= L_(this.to) + 0.8) bS = this.to;
        this.to = bS;
      }
      // one at a time through narrow places
      let nt = 0;
      for (let j = i + 2; j < min(Q.n, i + 16); j++)
        if (Q.tight[j]) {
          nt = j;
          break;
        }
      if (nt && !Q.tight[i]) {
        let e = nt;
        while (e < Q.n - 1 && Q.tight[e] && e < nt + 40) e++;
        const A = Q.pts[nt],
          E = Q.pts[e];
        for (const m of movers) {
          if (m.o === this || !m.hl || (isSoft(m) && m.hl < 0.8)) continue;
          const co = m.s * sin(Q.dir[nt]) + m.c * cos(Q.dir[nt]);
          if (co > -0.3 || m.v < 0.3) continue;
          const d = hypot(m.x - (A[0] + E[0]) / 2, m.z - (A[1] + E[1]) / 2);
          if (d < ((e - nt) * DS) / 2 + 13) {
            put((nt - i) * DS - front - 2.5, 0, 2.4, 4);
            break;
          }
        }
      }
      // things that stand in the way since the route was laid
      if ((frame + floor(this.seed * 10)) % 8 === 0) {
        this.wall = 0;
        const u = (v * v) / 5 + 5;
        for (let j = i + 2; j < min(Q.n, i + 3 + u); j++) {
          const p = pt(j, sw);
          if (!free(p[0], p[1], Q.dir[j], T, -0.02)) {
            this.wall = j;
            break;
          }
        }
      }
      if (this.wall > i) put((this.wall - i) * DS - front - 1.0, 0, 2.5, 5);
      const cl = clear(B, dt, wet(), null, 1);
      if (cl.lim < lim) {
        lim = cl.lim;
        why = 3;
      }
      if (off > 1.1) lim = min(lim, 3);
      if (this.dazed > 0) {
        this.dazed -= dt;
        lim = 0;
      }
      let a = lim > v ? min(1.7, (lim - v) * 1.6) : max(-min(7.5, T.bk * 8.3), (lim - v) * (why ? 4.5 : 2));
      if (lim < 0.25 && v < 0.3) a = -3;
      if (abs(v) < 0.15 && lim < 0.4 && why !== 3) this.stuck = (this.stuck || 0) + dt;
      else if (abs(v) > 1) this.stuck = 0;
      this.why = why;
      let kk = 0;
      for (let j = i + 3; j < min(Q.n, i + 16); j++) if (abs(Q.K[j]) > abs(kk)) kk = Q.K[j];
      this.ind = abs(kk) > 0.07 ? sign(kk) : max(0, abs(this.ind) - dt * 0.9) * sign(this.ind);
      B.step(dt, { thr: a > 0 ? 1 : 0, brk: a < 0 ? -a / 8.8 : 0, acc: a, hb: 0, st: 0, free: st, run: 0, rev: 0 }, wet(), (b) =>
        walls(b, this.c),
      );
      spare(B, null);
      this.v = max(0, B.u);
      this.bl = a < -0.6 || (abs(v) < 0.1 && lim < 0.3);
    }
    tick(dt, t, cam) {
      if (!this.q) {
        this.g.visible = false;
        if ((this.out -= dt) < 0) {
          this.out = 2 + R() * 3;
          this.spawn(cam.position);
        }
        return;
      }
      const B = this.B,
        d = hypot(B.x - cam.position.x, B.z - cam.position.z),
        nr = this.near ? d < 240 : d < 200;
      if (nr && !this.near) {
        this.set();
        B.rest(B.yg);
        B.u = this.v;
        B.still = 0;
      }
      this.near = nr;
      if (nr) this.drive(dt, t);
      else this.rail(dt);
      if (!this.q) return;
      if ((this.stuck > 8 && d > 60) || (this.stuck > 45 && d > 26)) {
        this.q = null;
        this.out = 1;
        this.near = false;
        this.stuck = 0;
        return;
      }
      const S = this.S;
      S.g.visible = d < 1500;
      if (!S.g.visible) return;
      S.lod(d > (mobile ? 16 : 34));
      if (!nr) (B.rest(B.yg), (B.u = this.v));
      S.pose(B, { lamp: U.uNight.value > 0.25 ? 1 : 0, brk: this.bl ? 1 : 0, ind: this.ind, drv: 1 });
    }
  }
  // vans and an ambulance now and then, otherwise the usual mix
  for (let i = 0; i < n; i++) {
    const a = new Car(dressUp(R, ['tall', 'sedan', 'ambu', 'suv', 'hatch', 'mini', 'suvL'][i % 7]));
    list.push(a);
    a.spawn(null);
  }
  return {
    list,
    ban,
    lay,
    plan,
    free,
    Car,
    track(cam) {
      L.driving.length = 0;
      if (P.on?.k === 'car') L.driving.push(P.on.d);
      for (const a of list) {
        if (!a.q || (!a.g.visible && a.near === false)) continue;
        const B = a.B,
          m = a.m;
        a.D = hypot(B.x - cam.position.x, B.z - cam.position.z);
        if (a.D > 260) continue;
        m.x = B.cx;
        m.y = B.yg;
        m.z = B.cz;
        m.s = sin(B.yaw);
        m.c = cos(B.yaw);
        m.v = max(0, B.u);
        movers.push(m);
        if (a.near) L.driving.push(a);
      }
    },
    tick(dt, t, cam) {
      frame++;
      for (const a of list) a.tick(dt, t, cam);
      L.slide(dt, cam.position);
      // the lamps of the nearest car light the road
      if (P.on?.k !== 'car' && U.uBeamK) {
        let b = null,
          D_ = 70;
        if (U.uNight.value > 0.25)
          for (const a of list)
            if (a.near && a.g.visible) {
              const d = hypot(a.B.x - cam.position.x, a.B.z - cam.position.z);
              if (d < D_) {
                D_ = d;
                b = a;
              }
            }
        if (b) beam(b.B, min(1, (70 - D_) / 20));
        else U.uBeamK.value = 0;
      }
    },
    // you take it over: the car leaves the traffic
    take(a) {
      list.splice(list.indexOf(a), 1);
      const B = a.B,
        c = a.c;
      c.x = B.cx;
      c.z = B.cz;
      c.yaw = B.yaw;
      c.y = B.yg;
      a.S.gone();
      const n = new Car(dressUp(R));
      list.push(n);
      return c;
    },
  };
}
// ================= you at the wheel
const beam = (B, k) => {
  if (!U.uBeam) return;
  const s = sin(B.yaw),
    c = cos(B.yaw),
    f = B.T.L / 2 - 0.1;
  U.uBeam.value.set(B.cx + s * f, B.cz + c * f, s, c);
  U.uBeamK.value = k;
};
const e1 = V(),
  h1 = V(),
  h2 = V(),
  h3 = V();
export class Drive {
  constructor(c, P) {
    const L = LOT;
    this.c = c;
    this.P = P;
    if (c.e) L.take(c);
    const B = (this.B = L.ghost(c));
    B.owner = P;
    const o = (this.o = cabOf(c.T)),
      T = c.T;
    o.u[0].uPaint.value.copy(c.col);
    o.g.visible = true;
    o.g.traverse((q) => q.layers.set(1));
    o.body.rotation.order = 'YXZ';
    L.scene.add(o.g);
    this.A = o.A;
    this.fl = T.R * 0.5 + (T.clad ? 0.16 : 0.12);
    this.K = {
      hw: T.W / 2,
      hl: T.L / 2,
      r: T.W / 2,
      ends: [0],
      room: T.L / 2,
      off: T.W / 2 + 0.5,
      eye: T.H - 0.05,
      zoom: T.H > 1.7 ? 7 : 6.4,
      ahead: 0,
      car: 1,
    };
    this.stop = 0;
    this.dir = 1;
    this.wait = 0;
    this.q = { thr: 0, brk: 0, hb: 0, st: 0, rev: 0, run: 0 };
    this.lb = 0;
    this.near = true;
  }
  seat(pp) {
    this.o.body.add(pp.g);
    pp.g.position.set(this.A.ex, 0, this.A.zs + 0.1);
    pp.g.rotation.set(0, 0, 0);
    this.pp = pp;
  }
  // ix right, iz ahead
  tick(dt, ix, iz, run, wet, hb) {
    const B = this.B,
      P = this.P,
      q = this.q,
      u = B.u,
      y0 = B.yaw;
    if (this.stop) {
      iz = 0;
      ix = 0;
    }
    q.st = clamp(-ix, -1, 1);
    q.run = run ? 1 : 0;
    q.hb = hb ? 1 : 0;
    q.thr = q.brk = 0;
    if (iz > 0.08) {
      if (u < -0.5) q.brk = iz;
      else {
        q.rev = 0;
        const top = wet ? 9 : 11.5;
        q.thr = run ? iz : iz * 0.6 * clamp((top - u) / 2.2, 0, 1);
      }
      this.wait = 0.22;
    } else if (iz < -0.08) {
      if (u > 0.45) {
        q.brk = -iz;
        this.wait = 0.22;
      } else if ((this.wait -= dt) <= 0) {
        q.rev = 1;
        q.thr = -iz * 0.55;
      } else q.brk = 0.5;
    }
    if (this.stop) q.brk = 0.85;
    if (hb) q.thr *= 0.4;
    // the car looks out for people by itself
    const g = clear(B, dt, wet, P, 1);
    this.lim = g.lim;
    if (abs(u) > g.lim - 0.02 && g.lim < 1e8 && (q.rev ? u <= 0 : u >= 0 || q.thr > 0)) {
      if (abs(u) > g.lim) {
        q.brk = max(q.brk, clamp((abs(u) - g.lim) * 3 + 0.55, 0, 1));
        q.guard = 1;
      }
      q.thr = 0;
      q.hb = q.hb && g.lim > 3 ? 1 : 0;
    } else q.guard = 0;
    B.step(dt, q, wet, (b) => walls(b, this.c));
    spare(B, P);
    if (this.stop && B.v < 0.35) this.stop = 2;
    this.show(dt);
    const d = wrap(B.yaw - y0);
    P.x = B.cx;
    P.z = B.cz;
    P.y = B.yg;
    P.yaw = B.yaw;
    P.v = B.v;
    P.cy += d;
    if (performance.now() - P.free > 1300) {
      const lead = B.u > 1.5 ? clamp(B.st * 0.3, -0.22, 0.22) * (P.fp ? 1 : 0.4) : 0;
      const e = wrap(B.yaw + lead - P.cy);
      if (B.v > 1 || (P.fp && abs(e) < 0.5)) P.cy += e * min(1, dt * (P.fp ? 3.2 : 2.2));
    }
    const j = B.jolt;
    if (j) {
      this.sh = min(1, (this.sh || 0) + j[2] * 0.1);
      B.jolt = null;
    }
    this.sh = max(0, (this.sh || 0) - dt * 3.2);
    this.t = (this.t || 0) + dt;
    const s = this.sh * this.sh,
      k = P.kick;
    k.p = B.th * 0.9 + s * 0.05 * sin(this.t * 47);
    k.r = -B.ph * 0.8 + s * 0.03 * sin(this.t * 39);
    k.y = s * 0.03 * sin(this.t * 31);
  }
  show(dt) {
    const B = this.B,
      o = this.o,
      A = this.A,
      c = this.c,
      q = this.q;
    seatOn(o, B);
    const turn = (B.st / B.lock) * 7.6;
    o.sw.rotation.z = -turn;
    const kmh = abs(B.u) * 3.6;
    o.n1.rotation.z = 0.75 * PI - 1.5 * PI * min(1, kmh / 140);
    o.n2.rotation.z = 0.75 * PI - 1.5 * PI * min(1, B.rpm / 7000);
    const nt = U.uNight.value > 0.25 ? 1 : 0;
    this.lb = q.brk > 0.04 || q.hb ? 1 : 0;
    o.u[0].uS.value.set(nt, this.lb, q.rev && B.u < -0.1 ? 2 : abs(B.st) > 0.16 && B.v < 9 ? sign(B.st) : 0, c.me);
    o.u[0].uS.value.z += c.no || 0;
    beam(B, nt * (0.9 + 0.1 * this.lb));
    if (this.pp) {
      const p = this.pp;
      sit(p, {
        seat: A.seat + 0.02,
        floor: this.fl + 0.02,
        foot: 0.6,
        wheel: [0.16, A.wy, A.wz - A.zs - 0.1],
        lean: -0.24,
        open: 0.1,
        look: clamp(B.st * 0.5, -0.4, 0.4),
        nod: 0,
      });
      const K = 1 / (p.g.scale.x || 1),
        r = clamp(-turn * 0.55, -1.05, 1.05),
        ct = cos(A.wt),
        st = sin(A.wt);
      for (const [i, s] of ['L', 'R'].entries()) {
        const a = (i ? PI - 0.42 : 0.42) + r * 1,
          x = cos(a) * 0.18,
          y = sin(a) * 0.18;
        h1.set(x, A.wy + y * ct, A.wz + y * st - 0.012 - A.zs - 0.1).multiplyScalar(K);
        h2.set((i ? -1 : 1) * 0.8, -1, -0.15);
        reach(p, s, h1, h2, h3.set(i ? 0.35 : -0.35, 0.45, 0.9));
        grip(p, s, 1.15, 1.45, 0.7);
      }
    }
  }
  inside(v) {
    this.o.pn.visible = !v;
  }
  eye(o) {
    const b = this.o.body,
      A = this.A;
    b.updateWorldMatrix(true, false);
    return b.localToWorld(o.set(A.ex, A.ey, A.ez));
  }
  end() {
    const L = LOT,
      o = this.o,
      B = this.B;
    o.g.parent?.remove(o.g);
    o.body.remove(this.pp?.g);
    const k = this.P.kick;
    k.p = k.y = k.r = 0;
    B.u = B.w = B.r = 0;
    if (U.uBeamK) U.uBeamK.value = 0;
    return L.back(this.c, B);
  }
}
