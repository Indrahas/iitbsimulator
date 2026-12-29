// Who is who on campus: watchmen, professors, students, joggers, mess and garden workers, cleaners, visitors, delivery riders and children. Clothes, the things they wear and carry, and how they stand.
import * as THREE from 'three';
import { person as body } from './bodies.js';
import { someone, tint, fuse, lit, blk, ball, placeOf } from './cast.js';
export { placeOf };
import { reach, grip, dims, ss, mix } from './motion.js';
import { over } from './moves.js';
const { sin, cos, PI, abs, min, max, atan2, hypot } = Math,
  V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z),
  pick = (R, a) => a[Math.floor(R() * a.length)],
  a1 = V(),
  a2 = V(),
  a3 = V(),
  a4 = V();
let shine = null,
  two = null;
const metal = () => shine || (shine = lit({ roughness: 0.35, metalness: 0.5 }, { noShade: 1 })),
  cloth = () => two || (two = lit({ side: THREE.DoubleSide, roughness: 0.8 }));
// ---- reads the surface of a dressed body, so that belts, caps and ribbons lie on it instead of through it
const skin = (p) => {
  const g = p.m[0].geometry,
    A = g.attributes.position.array,
    n = A.length / 3;
  return {
    front(x, y, r = 0.017) {
      let z = -9;
      for (let i = 0; i < n; i++) if (abs(A[i * 3] - x) < r && abs(A[i * 3 + 1] - y) < r) z = max(z, A[i * 3 + 2]);
      return z;
    },
    top(r = 0.03) {
      let y = 0;
      for (let i = 0; i < n; i++) if (abs(A[i * 3]) < r) y = max(y, A[i * 3 + 1]);
      return y;
    },
    round(y, h = 0.02, lim = 0.25) {
      let x = 0,
        a = 9,
        b = -9;
      for (let i = 0; i < n; i++)
        if (abs(A[i * 3 + 1] - y) < h && abs(A[i * 3]) < lim) {
          x = max(x, abs(A[i * 3]));
          a = min(a, A[i * 3 + 2]);
          b = max(b, A[i * 3 + 2]);
        }
      return { x, c: (a + b) / 2, z: (b - a) / 2 };
    },
    belt(y, n_ = 36, h = 0.022, lim = 0.25) {
      const q = this.round(y, h, lim),
        o = [];
      for (let k = 0; k < n_; k++) o.push(0);
      for (let i = 0; i < n; i++)
        if (abs(A[i * 3 + 1] - y) < h && abs(A[i * 3]) < lim) {
          const x = A[i * 3],
            z = A[i * 3 + 2] - q.c,
            k = Math.round((atan2(x, z) / PI / 2 + 1) * n_) % n_;
          o[k] = max(o[k], hypot(x, z));
        }
      for (let k = 0; k < n_; k++) if (!o[k]) o[k] = (o[(k + 1) % n_] + o[(k + n_ - 1) % n_]) / 2 || q.x;
      return o.map((r, k) => {
        const a = (k / n_) * PI * 2,
          m = max(r, (o[(k + 1) % n_] + o[(k + n_ - 1) % n_]) / 2);
        return [sin(a) * (m + 0.004), q.c + cos(a) * (m + 0.004)];
      });
    },
  };
};
// collects small pieces and joins them into one mesh for each bone and material
function kit(p) {
  const N = Object.keys(p.b),
    L = {};
  return {
    add(b, g, c, m) {
      const j = p.J[N.indexOf(b)],
        k = b + (m === metal() ? 1 : 0);
      (L[k] = L[k] || { b, m, l: [] }).l.push(tint(g, c, -j[0], -j[1], -j[2]));
      return this;
    },
    done() {
      for (const k in L) {
        const m = fuse(L[k].l, L[k].m || cloth());
        p.b[L[k].b].add(m);
        (p.ex || (p.ex = [])).push(m);
      }
      return p;
    },
  };
}
const at = (g, x, y, z) => g.translate(x, y, z),
  strip = (P, Q) => {
    const a = [],
      n = P.length;
    for (let i = 0; i < n - 1; i++) for (const q of [P[i], Q[i], Q[i + 1], P[i], Q[i + 1], P[i + 1]]) a.push(...q);
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(a), 3));
    g.computeVertexNormals();
    return g;
  };
// an identity card on a ribbon
function lanyard(p, K, c) {
  const s = skin(p),
    yk = p.o.kid ? 0.92 : 1;
  for (const e of [-1, 1]) {
    const A = [],
      B = [];
    for (let i = 0; i <= 9; i++) {
      const t = i / 9,
        x = e * mix(0.062, 0.004, t),
        y = mix(1.405, 1.175, t);
      A.push([x - 0.0055, y, s.front(x, y) + 0.006]);
      B.push([x + 0.0055, y, s.front(x, y) + 0.006]);
    }
    K.add('chest', strip(A, B), c);
  }
  const z = max(s.front(0, 1.135), s.front(0, 1.1)) + 0.011;
  K.add('chest', at(blk(0.062, 0.088, 0.004), 0, 1.128, z), '#f2f0ea')
    .add('chest', at(blk(0.062, 0.02, 0.005), 0, 1.16, z), c)
    .add('chest', at(blk(0.024, 0.03, 0.0052), -0.012, 1.128, z), '#8a6a55');
}
// hats: a band that fits the head, a crown and a peak
function hat(p, K, c, o = {}) {
  const s = skin(p),
    y = o.y || 1.655,
    q = s.round(y, 0.02, 0.13),
    rx = q.x + 0.006,
    rz = q.z + 0.007,
    L = o.flat
      ? [
          [1, -0.012],
          [1.0, 0.034],
          [1.2, 0.06],
          [1.235, 0.071],
          [1.2, 0.08],
          [0.9, 0.086],
          [0, 0.088],
        ]
      : [
          [1.0, -0.014],
          [1.0, 0.02],
          [0.97, 0.052],
          [0.84, 0.08],
          [0.55, 0.098],
          [0, 0.105],
        ],
    g = new THREE.LatheGeometry(
      L.map((a) => new THREE.Vector2(...a)),
      30,
    );
  g.scale(rx, 1, rz);
  if (o.flat) g.applyMatrix4(new THREE.Matrix4().makeShear(0, 0, 0, 0, 0, 0).makeRotationX(-0.05));
  K.add('head', at(g, 0, y, q.c), c);
  const A = [],
    B = [],
    w = o.flat ? 1.18 : 1.02;
  for (let i = 0; i <= 16; i++) {
    const a = mix(-w, w, i / 16),
      k = cos(((a / w) * PI) / 2) ** 0.6,
      d = (o.flat ? 0.05 : 0.072) * k;
    A.push([sin(a) * rx, y - 0.004, q.c + cos(a) * rz]);
    B.push([sin(a) * (rx + d * 0.35), y - 0.004 - (o.flat ? 0.026 : 0.016) * k, q.c + cos(a) * rz + d]);
  }
  K.add('head', strip(A, B), o.peak || c);
  if (o.flat) {
    const T = new THREE.CylinderGeometry(1.012, 1.012, 0.022, 30, 1, true);
    T.scale(rx, 1, rz);
    K.add('head', at(T, 0, y + 0.006, q.c), '#0c0f16');
    K.add('head', at(ball(0.016).scale(1, 1.25, 0.35), 0, y + 0.04, q.c + rz * 1.075), '#d9a441', metal());
  }
}
function phones(p, K) {
  const s = skin(p),
    q = s.round(1.6, 0.02, 0.13),
    g = new THREE.TorusGeometry(1, 0.075, 8, 26, PI);
  g.scale(q.x + 0.01, 1.735 - 1.6 + 0.006, 0.11);
  K.add('head', at(g, 0, 1.6, q.c), '#17181b');
  for (const e of [-1, 1])
    K.add(
      'head',
      at(new THREE.CapsuleGeometry(0.026, 0.014, 4, 12).rotateZ(PI / 2), e * (q.x + 0.01), 1.592, q.c),
      e > 0 ? '#26282c' : '#26282c',
    );
}
const men = (R, pal, parts, o) => body({ f: false, parts, pal, tall: o.tall });
// ---- a watchman. At the gates camouflage with a blue and yellow patch, at the hostels khaki, elsewhere sometimes a pale blue shirt; belt, cap, whistle on a cord
const PATCH = (p, K, s, a, b) => {
  const N = Object.keys(p.b),
    S_ = V(...p.J[N.indexOf('ua' + s)]),
    E = V(...p.J[N.indexOf('fa' + s)]),
    u = E.clone().sub(S_).normalize(),
    e = s === 'L' ? 1 : -1,
    n = V(e, 0, 0)
      .addScaledVector(u, -e * u.x)
      .normalize(),
    t = V().crossVectors(u, n),
    g = p.m[0].geometry.attributes.position,
    c = S_.clone().addScaledVector(u, 0.085);
  let m = 0;
  const q = V();
  for (let i = 0; i < g.count; i++) {
    q.set(g.getX(i), g.getY(i), g.getZ(i)).sub(c);
    if (abs(q.dot(u)) < 0.03 && abs(q.dot(t)) < 0.025) m = max(m, q.dot(n));
  }
  const put = (w, h, d, o, k) => {
    const b = blk(w, h, 0.004).applyMatrix4(new THREE.Matrix4().makeBasis(t, u, n));
    b.translate(c.x + n.x * (m + d) + u.x * o, c.y + n.y * (m + d) + u.y * o, c.z + n.z * (m + d) + u.z * o);
    K.add('ua' + s, b, k);
  };
  put(0.05, 0.056, 0.001, 0, a);
  put(0.05, 0.017, 0.0025, -0.012, b);
};
export function guard(R, o = {}) {
  const camo = o.wear === 'camo',
    blue = o.wear === 'blue',
    sk = '#' + new THREE.Color(pick(R, ['#7d543c', '#8f6549', '#6c4a36', '#a37556'])).getHexString(),
    gr = R() < 0.3 ? 1 : 0,
    be = pick(R, [3, 3, 0, 1, 3]),
    top = camo ? ['#665a3c', 18, 1] : blue ? ['#9dbbd6', 3, 1] : ['#a08a5c', 3, 1],
    leg = camo ? ['#665a3c', 7, 1] : blue ? ['#1b2438', 1, 1] : ['#8d7c58', 1, 1],
    p = body({
      f: false,
      parts: ['Mface', 'Marm', 'Mformal', 'Mpyjama', 'Mlea', 'Mleasole', 'Hbuzz'],
      pal: { 1: [sk, be * 4 + gr * 16], 2: top, 3: leg, 4: ['#15100d', gr], 5: ['#17120f', 1], 6: '#12100e' },
      tall: 0.965 + R() * 0.06,
    }),
    K = kit(p),
    s = skin(p);
  p.seed = R() * 9;
  hat(p, K, camo ? '#4a4128' : blue ? '#1b2742' : '#2a2a26', camo ? { peak: '#3a3320' } : { flat: 1, peak: '#0d1018' });
  {
    const y = 1.005,
      b = s.belt(y),
      A = [],
      B = [];
    for (let i = 0; i <= b.length; i++) {
      const q = b[i % b.length];
      A.push([q[0], y - 0.019, q[1]]);
      B.push([q[0], y + 0.019, q[1]]);
    }
    K.add('hips', strip(A, B), '#120f0d').add('hips', at(blk(0.05, 0.036, 0.008), 0, y, b[0][1] + 0.004), '#c9a24a', metal());
  }
  if (camo) {
    PATCH(p, K, 'L', '#1f3f8a', '#e2b92f');
    PATCH(p, K, 'R', '#1f3f8a', '#e2b92f');
  }
  for (const e of [-1, 1]) {
    let y = 0;
    const g = p.m[0].geometry.attributes.position;
    for (let i = 0; i < g.count; i++)
      if (abs(abs(g.getX(i)) - 0.135) < 0.02 && g.getX(i) * e > 0 && abs(g.getZ(i) + 0.01) < 0.03) y = max(y, g.getY(i));
    K.add(
      'chest',
      at(blk(0.075, 0.007, 0.044).rotateZ(-e * 0.3), e * 0.135, y + 0.004, -0.008),
      camo ? '#3a3320' : blue ? '#1b2438' : '#7d6a42',
    );
  }
  const z = (x, y) => s.front(x, y) + 0.006;
  K.add('chest', at(blk(0.056, 0.016, 0.004), -0.078, 1.325, z(-0.078, 1.325)), '#17191f').add(
    'chest',
    at(ball(0.0165).scale(1, 1.15, 0.3), 0.078, 1.335, z(0.078, 1.335)),
    '#d9a441',
    metal(),
  );
  {
    const A = [],
      B = [];
    for (let i = 0; i <= 10; i++) {
      const t = i / 10,
        x = mix(0.15, 0.082, t),
        y = mix(1.4, 1.268, t) - 0.03 * sin(t * PI);
      A.push([x - 0.004, y, z(x, y)]);
      B.push([x + 0.004, y, z(x, y)]);
    }
    K.add('chest', strip(A, B), '#a3231c');
  }
  return K.done();
}
export const lathi = () => {
  const g = new THREE.CylinderGeometry(0.0135, 0.0165, 1.18, 9),
    m = fuse([tint(g, '#a9824c'), tint(new THREE.CylinderGeometry(0.0175, 0.0175, 0.05, 9), '#3a2a1a', 0, -0.57, 0)]);
  m.layers.set(1);
  return m;
};
// ---- professors. carry: hands clasped behind the back, a book under the arm, or nothing
export function prof(R, f, o = {}) {
  let p;
  if (f) {
    const w = R();
    p = someone(
      R,
      w < 0.35
        ? { f: 1, k: 0.95, gr: pick(R, [0, 1, 2]), hair: 'Hbun', bag: false, specs: R() < 0.8, ...o }
        : {
            f: 1,
            as: 'staff',
            k: 0.7,
            gr: pick(R, [0, 1, 2]),
            hair: pick(R, ['Hbun', 'Hbun', 'Hbraid']),
            bag: false,
            specs: R() < 0.8,
            ...o,
          },
    );
    if (!p.o.parts.includes('Fpallu') && R() < 0.5) {
      const K = kit(p);
      lanyard(p, K, '#1c5a9c');
      K.done();
    }
    p.way = R() < 0.5 ? 'book' : '';
  } else {
    const g = pick(R, [1, 2, 2, 3]);
    p = someone(R, {
      f: 0,
      as: 'staff',
      k: 0.9,
      gr: g,
      hair: pick(R, ['Hold', 'Hold', 'Hside']),
      be: pick(R, [0, 0, 3, 3, 2]),
      bag: false,
      specs: R() < 0.85,
      ...o,
    });
    const K = kit(p);
    if (R() < 0.35) lanyard(p, K, pick(R, ['#1c5a9c', '#a3231c', '#1f2937']));
    K.done();
    p.way = pick(R, ['behind', 'behind', 'book', '']);
  }
  if (p.way === 'book') {
    const m = fuse([
        tint(blk(0.036, 0.245, 0.18), pick(R, ['#7a2320', '#1f3f6b', '#2f5a3a']), 0, 0, 0),
        tint(blk(0.028, 0.232, 0.183), '#ece6d6', 0, 0, 0.003),
      ]),
      j = p.J[1];
    const q = skin(p).round(1.06, 0.03, 0.24);
    m.position.set(q.x + 0.03 - j[0], 1.055 - j[1], 0.03 - j[2]);
    m.rotation.set(0.1, 0, -0.05);
    p.b.spine.add(m);
    p.book = m;
    p.bx = q.x;
  }
  return p;
}
// caps are rare on campus, headphones are not
export function student(R, f, o = {}) {
  const q = R(),
    p = someone(R, { f: f ? 1 : 0, k: R() * 0.69, ...(q < 0.04 && !f ? { hair: 'Hbuzz' } : {}), ...o }),
    P = p.o.parts;
  if (q < 0.2 && !P.includes('Hbun')) {
    const K = kit(p);
    if (q < 0.04) hat(p, K, pick(R, ['#1f2937', '#17181b', '#2f4f3a', '#d8d2c4']));
    else if (q < 0.13) phones(p, K);
    else if (!P.includes('Fdupatta') && !/hood/.test(P.join())) lanyard(p, K, '#1c5a9c');
    K.done();
  }
  return p;
}
// graduation day: white kurta and pyjama (IIT Bombay gave up black robes in 2019) with the uttariya, a long stole, round the neck
export function graduate(R, f) {
  const p = someone(R, {
      f: f ? 1 : 0,
      k: R() * 0.69,
      bag: false,
      still: 1,
      wear: { top: f ? 'kurti' : 'kurta', paint: ['#f1eee4', 0], white: '#ebe7da' },
    }),
    K = kit(p),
    s = skin(p);
  for (const e of [-1, 1]) {
    const row = (y0, y1, c) => {
      const A = [],
        B = [];
      for (let i = 0; i <= 10; i++) {
        const y = mix(y0, y1, i / 10),
          x = e * mix(0.062, 0.1, ss(1.45, 1.2, y)),
          z = max(s.front(x - 0.03, y), s.front(x, y), s.front(x + 0.03, y)) + 0.009;
        A.push([x - 0.042, y, z - 0.003]);
        B.push([x + 0.042, y, z - 0.003]);
      }
      K.add('chest', strip(A, B), c);
    };
    row(1.44, 1.02, '#d99a2b');
    row(1.02, 0.975, '#8a1f2a');
  }
  K.done();
  return p;
}
export const jogger = (R, f) =>
  someone(
    R,
    f
      ? { f: 1, k: 0.3, run: 1, at: 'sport', bag: false, specs: false, hair: 'Hbun' }
      : { f: 0, k: 0.3, at: 'sport', bag: false, specs: false, run: 1 },
  );
// ---- people at work
let net = null;
function hairnet(p) {
  const q = skin(p).round(1.665, 0.02, 0.13),
    g = new THREE.SphereGeometry(1, 20, 8, 0, PI * 2, 0, PI * 0.54);
  g.scale(q.x + 0.011, 0.108, q.z + 0.011);
  g.rotateX(-0.1);
  g.deleteAttribute('uv');
  const m = new THREE.Mesh(tint(g, '#e4e9ea'), net || (net = lit({ transparent: true, opacity: 0.3, roughness: 0.6, depthWrite: false }))),
    j = p.J[4];
  m.position.set(-j[0], 1.648 - j[1], q.c - j[2]);
  p.b.head.add(m);
  (p.ex || (p.ex = [])).push(m);
}
// mess workers: pale yellow, pale blue or taupe, dark trousers, sandals and a hairnet. Each mess has its own colour
export function cook(R, n = '') {
  const h = [...n].reduce((a, c) => (a * 31 + c.charCodeAt(0)) | 0, 7),
    c = ['#d9cf8f', '#a9c3dc', '#8a7d6c'][abs(h) % 3],
    p = someone(R, {
      f: 0,
      as: 'staff',
      k: 0.9,
      gr: 0,
      be: pick(R, [0, 3, 1]),
      hair: 'Hbuzz',
      bag: false,
      specs: R() < 0.15,
      still: 1,
      wear: {
        top: c === '#8a7d6c' ? 'tee' : 'half',
        leg: 'form',
        feet: pick(R, ['slip', 'float']),
        paint: [c, c === '#8a7d6c' ? 0 : 7, 1],
      },
    });
  hairnet(p);
  p.job = 'cook';
  return p;
}
// housekeeping: navy waistcoat over pale blue sleeves (seen once, so approximate); gardeners: plain shirt, rolled-up trousers (approximate)
const broomGeo = (k) =>
  fuse([
    tint(new THREE.CylinderGeometry(0.011, 0.012, 1.15, 8), '#8a6a42', 0, 0.6, 0),
    tint(new THREE.CylinderGeometry(0.018, 0.075, 0.34, 10), k ? '#6d5a34' : '#b49a5c', 0, 0.17, 0, 1, 1, 0.45),
    tint(new THREE.CylinderGeometry(0.021, 0.021, 0.06, 8), '#7d2b2e', 0, 0.35, 0),
  ]);
const tool = (p, k) => {
  const m = broomGeo(k);
  m.layers.set(1);
  m.position.set(0.262, 0.02, 0.182);
  p.g.add(m);
  p.way = 'broom';
  return p;
};
export const cleaner = (R, f) =>
  tool(
    someone(
      R,
      f
        ? {
            f: 1,
            as: 'staff',
            k: 0.7,
            gr: 0,
            hair: 'Hbun',
            bag: false,
            specs: false,
            still: 1,
            wear: { top: 'half', leg: 'trk', feet: 'slip', paint: ['#2b3450', 19, 1], legpaint: ['#2b3450', 3] },
          }
        : {
            f: 0,
            as: 'staff',
            k: 0.9,
            gr: 0,
            be: 3,
            bag: false,
            specs: false,
            still: 1,
            wear: { top: 'half', leg: 'form', feet: 'float', paint: ['#2b3450', 19, 1] },
          },
    ),
    0,
  );
export function gardener(R) {
  const p = someone(R, {
      f: 0,
      as: 'staff',
      k: 0.9,
      gr: R() < 0.4 ? 1 : 0,
      be: 3,
      hair: 'Hbuzz',
      bag: false,
      specs: false,
      still: 1,
      wear: { top: 'half', leg: 'rol', feet: 'slip', paint: [pick(R, ['#8c8a5a', '#a08a5c', '#7f8f9c']), 7] },
    }),
    K = kit(p);
  hat(p, K, '#c9bfa4');
  K.done();
  return tool(p, 1);
}
// parents and guests: shirts and trousers, salwar suits and sarees
export const visitor = (R, f) =>
  someone(
    R,
    f
      ? {
          f: 1,
          as: R() < 0.3 ? 'saree' : 'staff',
          k: 0.7,
          gr: pick(R, [0, 1, 1]),
          hair: pick(R, ['Hbun', 'Hbraid']),
          bag: false,
          specs: R() < 0.3,
          wear: { top: 'kurti' },
        }
      : {
          f: 0,
          as: 'staff',
          k: 0.9,
          gr: pick(R, [0, 1, 2]),
          be: pick(R, [0, 3, 3, 2]),
          bag: false,
          specs: R() < 0.4,
          wear: { top: pick(R, ['half', 'half', 'polo', 'formal']) },
        },
  );
// food delivery: a plain coloured T-shirt and a plain box on the back
export function delivery(R) {
  const c = pick(R, ['#d8622a', '#c2352f', '#2f8a5a']),
    p = someone(R, {
      f: 0,
      k: 0.3,
      bag: false,
      specs: false,
      gr: 0,
      still: 1,
      wear: { top: 'tee', leg: 'jeans', feet: 'snk', paint: [c, 0, 1] },
    }),
    K = kit(p);
  K.add('chest', at(blk(0.4, 0.38, 0.3), 0, 1.235, -0.335), c)
    .add('chest', at(blk(0.405, 0.05, 0.305), 0, 1.375, -0.335), '#1d1e22')
    .add('chest', at(blk(0.3, 0.02, 0.1), 0, 1.43, -0.2), '#1d1e22');
  for (const e of [-1, 1]) {
    const s = skin(p),
      A = [],
      B = [];
    for (let i = 0; i <= 10; i++) {
      const t = i / 10,
        x = e * mix(0.095, 0.125, t),
        y = mix(1.44, 1.12, t);
      A.push([x - 0.017, y, s.front(x, y) + 0.005]);
      B.push([x + 0.017, y, s.front(x, y) + 0.005]);
    }
    K.add('chest', strip(A, B), '#1d1e22');
  }
  return K.done();
}
// ---- children, six to nine years old
export function child(R, f) {
  const sk = pick(R, ['#a37556', '#845c43', '#b78d6e', '#93694d']),
    uni = R() < 0.45,
    hair = f ? pick(R, ['Hlong', 'Hbun', 'Hbun']) : pick(R, ['Hside', 'Hbuzz', 'Hwavy']),
    pal = { 1: [sk, 128], 4: ['#15100d', 0], 5: [uni ? '#17181b' : pick(R, ['#d8d4c8', '#8a2a22', '#22364d']), uni ? 1 : 0], 6: '#e8e4da' },
    parts = ['Fface', 'Marm', 'Msnk', 'Msnksole', hair];
  if (f) {
    parts.push('Mkurta', 'Mpyjama');
    pal[2] = uni ? ['#8fb2d4', 1, 1] : [pick(R, ['#e8a317', '#d43f63', '#2f9a8c', '#8450b8']), pick(R, [0, 6, 0]), 1];
    pal[3] = [uni ? '#e9e6dc' : pick(R, ['#f1ead8', '#2b3350', '#e9e6dc']), 13, 1];
  } else {
    parts.push(uni ? 'Mshirt' : 'Mtee', 'Mshorts', 'Mshin');
    pal[2] = uni ? ['#8fb2d4', 1, 1] : [pick(R, ['#d8452e', '#2f7fc1', '#e9b21f', '#3c9a5f']), pick(R, [0, 1, 1]), 1];
    pal[3] = [uni ? '#1f2a44' : pick(R, ['#3a4a63', '#6b5d4a', '#2b2d33']), 14, 1];
  }
  const p = body({ f: false, kid: 1, parts, pal, tall: 0.69 + R() * 0.085 });
  p.seed = R() * 9;
  if (f) {
    const K = kit(p),
      c = uni ? '#a3231c' : pick(R, ['#e23b5a', '#f2c21f', '#ffffff']),
      q = skin(p).round(1.52, 0.03, 0.13);
    if (hair === 'Hbun')
      for (const e of [-1, 1]) {
        const y = 1.505,
          x = q.x * 0.8,
          z = q.c - q.z * 0.62;
        for (let i = 0; i < 5; i++)
          K.add(
            'head',
            at(ball(0.0235 - 0.0022 * i).scale(1, 1.12, 1), e * (x + 0.02 + 0.006 * i), y - 0.02 - 0.031 * i, z - 0.01),
            '#17110d',
          );
        K.add('head', at(new THREE.TorusGeometry(0.017, 0.0075, 6, 14).rotateX(PI / 2), e * (x + 0.016), y, z - 0.008), c);
        for (const w of [-1, 1])
          K.add(
            'head',
            at(
              ball(0.0165)
                .scale(1.25, 0.8, 0.45)
                .rotateZ(w * 0.5),
              e * (x + 0.026) + w * 0.019,
              y + 0.004,
              z - 0.018,
            ),
            c,
          );
      }
    else
      K.add(
        'head',
        at(new THREE.TorusGeometry(1, 0.045, 6, 26, PI).scale(q.x - 0.001, skin(p).top() - 1.517, 0.11), 0, 1.52, q.c + 0.004),
        c,
      );
    K.done();
  }
  return p;
}
// ---- how they hold themselves; each runs on top of a standing or walking body
export const put = (p, s, x, y, z, px, py, pz, fx, fy, fz, nx, ny, nz) => {
    const e = s === 'L' ? 1 : -1;
    reach(p, s, a1.set(e * x, y, z), a2.set(e * px, py, pz), a3.set(e * fx, fy, fz), a4.set(e * nx, ny, nz));
  },
  ARMS = (s) => ['ua', 'fa', 'ha', 'fg', 'fp', 'tb'].map((n) => n + s);
export function carry(p) {
  const f = p.o.f ? 1 : 0,
    h = p.b.hips.position.y - 0.93;
  if (p.way === 'behind') {
    put(p, 'L', 0.035, 0.955 + h, -0.175, 1, 0.05, -0.75, -0.75, -0.55, -0.1, 0.25, -0.15, -1);
    put(p, 'R', 0.075, 0.93 + h, -0.2, 1, 0.05, -0.75, -0.7, -0.5, 0.02, 0.2, -0.1, -1);
    grip(p, 'L', 0.55, 0.7, 0.4);
    grip(p, 'R', 0.75, 0.9, 0.5);
  } else if (p.way === 'broom') {
    put(p, 'L', 0.262, 1.02 + h * 0.5, 0.14, 0.75, -1, -0.45, 0.02, -0.05, 1, -1, 0, 0);
    grip(p, 'L', 1.02, 1.25, 0.75);
    put(p, 'R', 0.3, 0.86 + h * 0.5, 0.17, 0.75, -1, -0.45, -0.6, 0.05, 0.75, -0.6, 0, -0.7);
    grip(p, 'R', 0.9, 1.15, 0.7);
  } else if (p.way === 'book') {
    put(p, 'L', p.bx + 0.052, 0.965 + h, 0.085, 0.75, -0.35, -0.95, -0.1, -0.42, 0.75, -1, 0.25, 0);
    grip(p, 'L', 0.55, 0.45, 0.2);
  }
}
// at ease with a stick: left hand on it, right behind the back, free to salute
export function ease(p, t) {
  const h = p.b.hips.position.y - 0.93;
  put(p, 'L', 0.275, 1.045 + h * 0.5, 0.105, 0.75, -1, -0.45, 0.02, -0.05, 1, -1, 0, 0);
  grip(p, 'L', 1.02, 1.25, 0.75);
  put(p, 'R', 0.045, 0.96 + h, -0.165, 1, 0.05, -0.75, -0.75, -0.55, -0.1, 0.25, -0.15, -1);
  grip(p, 'R', 0.55, 0.7, 0.4);
}
export function salute(p) {
  if (!p.stick) {
    put(p, 'L', 0.235, 0.845, 0.03, 0.7, -0.2, -0.7, 0.04, -1, 0.06, -1, 0, 0.05);
    grip(p, 'L', 0.35, 0.5, 0.3);
  }
  put(p, 'R', 0.17, 1.625, 0.105, 1, 0.05, 0.1, -0.62, 0.55, 0.12, -0.1, -0.5, 1);
  grip(p, 'R', 0.02, 0.03, 0.05);
  p.b.chest.rotation.x -= 0.05;
}
// talking: one hand, then the other, never both at once
export function chat(p, t) {
  const q = t * 0.9 + p.seed * 5,
    k = ss(0.15, 0.6, sin(q)),
    s = sin(q * 0.5) > 0 ? 'R' : 'L',
    w = 0.03 * sin(t * 5 + p.seed);
  if (k < 0.01) return;
  over(p, k, () => {
    put(p, s, 0.2 + w, 1.1 + w, 0.27, 0.75, -1, -0.3, -0.12, 0.28, 0.95, -0.55, 0.75, 0.2);
    grip(p, s, 0.22, 0.35, 0.2);
  });
}
// both hands in front of the chest, clapping
export function clap(p, t) {
  const h = p.b.hips.position.y - 0.93,
    d = 0.03 + 0.09 * Math.abs(sin(t * 7.5 + p.seed));
  for (const s of ['L', 'R']) put(p, s, d, 1.2 + h, 0.3, 1, -0.7, -0.2, -0.15, 0.75, 0.6, -1, 0, 0.1);
  grip(p, 'L', 0.08, 0.12, 0.1);
  grip(p, 'R', 0.08, 0.12, 0.1);
}
export const crossed = (p, h = p.b.hips.position.y - 0.93) => {
  put(p, 'L', -0.075, 1.185 + h, 0.205, 0.85, -0.75, 0.25, -1, 0.1, 0.05, 0, 0.1, -1);
  put(p, 'R', -0.055, 1.15 + h, 0.235, 0.85, -0.75, 0.25, -1, 0.05, -0.05, 0, 0.1, -1);
  grip(p, 'L', 0.4, 0.6, 0.3);
  grip(p, 'R', 0.4, 0.6, 0.3);
};
export function chairGeo(c = '#a3231c') {
  const L = [],
    b = (x, y, z, w, h, d, rx = 0) => {
      const g = blk(w, h, d);
      rx && g.rotateX(rx);
      L.push(tint(g, c, x, y, z));
    };
  for (const x of [-0.21, 0.21]) for (const z of [-0.19, 0.2]) b(x, 0.21, z, 0.035, 0.42, 0.035);
  b(0, 0.425, 0.005, 0.46, 0.03, 0.43);
  for (const x of [-0.15, -0.05, 0.05, 0.15]) b(x, 0.665, -0.235, 0.055, 0.46, 0.018, -0.14);
  b(0, 0.885, -0.268, 0.44, 0.055, 0.024, -0.14);
  for (const x of [-0.225, 0.225]) {
    b(x, 0.655, -0.02, 0.042, 0.022, 0.4);
    b(x, 0.54, 0.165, 0.032, 0.24, 0.032);
    b(x, 0.655, -0.215, 0.034, 0.46, 0.03, -0.14);
  }
  return fuse(L);
}
