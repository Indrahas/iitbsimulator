// Edges of the roads: kerbs, footpaths, fences and the outer wall, after Street View (see tools/streets.py for the numbers).
// Everything follows the ground and stops at junctions, gates and buildings.
import * as THREE from 'three';
import { D, ground, Geo, col, lampLit, rng, buildingAt, lakeAt, inRing, X0, X1, Z0, Z1 } from './core.js';
import { onRoad, resample, SURF } from './world.js';
import { inPlace } from './inside.js';
import { box } from './solid.js';
const { hypot, max, min, round, floor, abs, sin, cos, PI, atan2 } = Math;
// ---- trees keep off the carriageway and the footpath, out of open buildings, and the royal palms line up behind the gate
let gaps = [];
export const opened = (x, z) => gaps.some((r) => inRing(r, x, z));
export function moveTrees(clear = [], cuts = []) {
  gaps = clear.concat(cuts);
  D.opened = opened;
  const T = D.tree,
    N = D.roads.nodes,
    S = D.roads.styles || {},
    C = new Map(),
    key = (x, z) => ((x / 20) | 0) * 4096 + ((z / 20) | 0),
    seg = [];
  for (const w of D.roads.ways) {
    if (!w.c || w.w < 3.5) continue;
    const q = S[w.t] || { p: [0, 0] };
    for (let i = 0; i < w.n.length - 1; i++) {
      const a = N[w.n[i]],
        b = N[w.n[i + 1]],
        l = hypot(b[0] - a[0], b[1] - a[1]);
      if (l < 0.1) continue;
      const s = { a, l, x: (b[0] - a[0]) / l, z: (b[1] - a[1]) / l, h: w.w / 2, p: q.p, w };
      seg.push(s);
      for (let k = 0; k <= l; k += 10) {
        const c = key(a[0] + s.x * k, a[1] + s.z * k);
        (C.get(c) || C.set(c, new Set()).get(c)).add(s);
      }
    }
  }
  const out = [],
    box_ = clear.map((r) => {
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
      return [a, b, c, d, r];
    });
  let moved = 0,
    gone = 0;
  const push = (x, z) => {
    for (let t = 0; t < 3; t++) {
      let hit = null,
        m = 0;
      for (let i = -1; i < 2; i++)
        for (let j = -1; j < 2; j++)
          for (const s of C.get((((x / 20) | 0) + i) * 4096 + ((z / 20) | 0) + j) || []) {
            const u = (x - s.a[0]) * s.x + (z - s.a[1]) * s.z;
            if (u < -0.5 || u > s.l + 0.5) continue;
            const v = (x - s.a[0]) * s.z - (z - s.a[1]) * s.x,
              sd = v >= 0 ? 0 : 1,
              need = s.h + (s.p[sd] ? s.p[sd] + 0.55 : 0.75);
            if (abs(v) < need && need - abs(v) > m) {
              m = need - abs(v);
              hit = [s, sd, v];
            }
          }
      if (!hit) return [x, z, t];
      const [s, sd] = hit,
        k = (m + 0.05) * (sd ? -1 : 1);
      x += s.z * k;
      z -= s.x * k;
    }
    return null;
  };
  const bend = (x, z) => {
    for (let i = -1; i < 2; i++)
      for (let j = -1; j < 2; j++)
        for (const s of C.get((((x / 20) | 0) + i) * 4096 + ((z / 20) | 0) + j) || []) {
          const r = s.h + 0.35;
          if (hypot(x - s.a[0], z - s.a[1]) < r || hypot(x - s.a[0] - s.x * s.l, z - s.a[1] - s.z * s.l) < r) return true;
        }
    return false;
  };
  const put = (x, z, v) => out.push(round(x * 10), round(z * 10), v);
  // palms first: a row on both sides from the gate up to the first bend
  const palms = [];
  for (const w of D.roads.ways)
    if (w.t === 'gate') {
      const P = resample(w, 6.6);
      for (let i = 1; i < P.length - 1; i++) {
        const a = P[i - 1],
          b = P[i + 1],
          l = hypot(b[0] - a[0], b[1] - a[1]),
          x = (b[0] - a[0]) / l,
          z = (b[1] - a[1]) / l;
        for (const sd of [1, -1]) {
          const o = w.w / 2 + 2.9,
            q = [P[i][0] + z * o * sd, P[i][1] - x * o * sd];
          if (!buildingAt(...q)) palms.push(q);
        }
      }
    }
  for (let i = 0; i < T.length; i += 3) {
    let x = T[i] / 10,
      z = T[i + 1] / 10;
    if (
      box_.some((b) => x > b[0] && x < b[2] && z > b[1] && z < b[3] && inRing(b[4], x, z)) ||
      buildingAt(x, z)?.open ||
      palms.some((p) => hypot(p[0] - x, p[1] - z) < 3.2)
    ) {
      gone++;
      continue;
    }
    const q = push(x, z);
    if (!q || bend(q[0], q[1]) || (q[2] && (buildingAt(q[0], q[1]) || lakeAt(q[0], q[1])))) {
      gone++;
      continue;
    }
    if (q[2]) moved++;
    put(q[0], q[1], T[i + 2]);
  }
  const R = rng(5);
  for (const p of palms) put(p[0], p[1], (100 + R() * 30) | 0 | (10 << 9));
  D.tree = new Int16Array(out);
  return (moveTrees.log = { moved, gone, palms: palms.length });
}
// ---- one material: smooth paint, masonry, rubble, planks, leaves and see-through mesh, told apart by a number on each corner
const mats = {};
function mat(lace) {
  if (mats[lace]) return mats[lace];
  return (mats[lace] = lampLit(
    new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.88, side: lace ? THREE.DoubleSide : THREE.FrontSide }),
    (s) => {
      s.vertexShader =
        'attribute vec3 aK;varying vec3 vK;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvK=aK;');
      s.fragmentShader =
        'varying vec3 vK;\n' +
        SURF +
        s.fragmentShader
          .replace(
            'void main() {',
            lace
              ? `float hd(vec2 p){return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715))));}
void main() {{float k=floor(vK.z+.5);vec2 g=k<10.5?vK.xy/vec2(.11,.11):k<11.5?vec2(vK.x+vK.y,vK.x-vK.y)/.085:vK.xy/vec2(.125,9.);vec2 f=abs(fract(g)-.5),w=fwidth(g);float th=k<11.5?.5-.10:.5-.09;float fade=smoothstep(.25,.9,max(w.x,k<11.5?w.y:0.));bool wire=f.x>th||(k<11.5&&f.y>th);if(fade>.001?hd(gl_FragCoord.xy)>mix(wire?1.:0.,.30,fade):!wire)discard;}`
              : 'void main() {',
          )
          .replace(
            '#include <color_fragment>',
            `#include <color_fragment>
  {float k=floor(vK.z+.5);vec2 q=vK.xy;float d=length(vWp-cameraPosition),nr=1.-smoothstep(20.,90.,d),n1=vn(q*.6+vWp.xz*.05),n2=vn(q*2.7);vec3 c=diffuseColor.rgb;
  if(k<.5)c*=.88+.2*n1;
  else if(k<1.5){c*=mix(vec3(1.),det(7.,q*.33),nr*.6)*(.86+.2*n1);float run=vn(vec2(q.x*2.2,q.y*.25));c=mix(c,c*vec3(.42,.38,.33),smoothstep(.45,.95,run*.6+n1*.3+.38*smoothstep(1.2,0.,q.y)));}
  else if(k<2.5){vec2 g=q/vec2(.52,.27);g.x+=h21(vec2(floor(g.y),1.));vec2 f=fract(g);float r=h21(floor(g));c*=(.62+.6*r)*mix(vec3(1.),det(4.,q*.8),nr);c*=1.-.55*nr*(1.-smoothstep(.0,.08,min(f.x,1.-f.x))*smoothstep(0.,.12,min(f.y,1.-f.y)));}
  else if(k<3.5){float y=fract(q.y/.33);c*=.80+.30*smoothstep(0.,.12,y)*smoothstep(1.,.86,y);c*=.90+.12*sin(q.y*95.)*nr;c*=.84+.24*n1;c=mix(c,c*vec3(.55,.50,.45),smoothstep(.62,.9,vn(vec2(q.x*1.7,q.y*.3))));}
  else if(k<4.5){float a=vn(q*13.),b=vn(q*5.+9.),e=vn(q*31.);c*=(.35+.75*a)*(.65+.6*b)*(.7+.6*e);}
  diffuseColor.rgb=c;}`,
          );
    },
    lace ? { noShade: 1 } : { solid: 1 },
  ));
}
// ---- pieces. A stretch goes from a to b: [x, ground, z], with its unit direction t and its left normal n
const E_ = (G, a, b, off, th, y0, y1, c, k, d0, o = {}) => {
  const [nx, nz] = a.n,
    p = (q, s, y) => [q[0] + nx * (off + (s * th) / 2), q[1] + y, q[2] + nz * (off + (s * th) / 2)],
    L = a.l,
    ya = o.lean || 0;
  const f = (s) => {
    const A = p(a, s, y0),
      B = p(b, s, y0),
      C = p(b, s, y1),
      Q = p(a, s, y1);
    if (ya) {
      C[0] += nx * ya;
      C[2] += nz * ya;
      Q[0] += nx * ya;
      Q[2] += nz * ya;
    }
    const i = [
      [A, d0, y0],
      [B, d0 + L, y0],
      [C, d0 + L, y1],
      [Q, d0, y1],
    ];
    return i;
  };
  const face = (P, n) => {
    const i = P.map(([q, u, v]) => G.v(...q, ...n, c, { aK: [u, v, k] })),
      [A, B, C] = P.map((q) => q[0]),
      ux = B[0] - A[0],
      uy = B[1] - A[1],
      uz = B[2] - A[2],
      vx = C[0] - A[0],
      vy = C[1] - A[1],
      vz = C[2] - A[2];
    (uy * vz - uz * vy) * n[0] + (uz * vx - ux * vz) * n[1] + (ux * vy - uy * vx) * n[2] > 0
      ? G.ix.push(i[0], i[1], i[2], i[0], i[2], i[3])
      : G.ix.push(i[0], i[2], i[1], i[0], i[3], i[2]);
  };
  if (o.sheet) {
    face(f(0), [nx, 0, nz]);
    return;
  }
  const l = f(1),
    r = f(-1);
  face(l, [nx, 0, nz]);
  face(r, [-nx, 0, -nz]);
  if (!o.notop) face([l[3], l[2], r[2], r[3]], [0, 1, 0]);
  if (y0 > 0.3) face([l[0], l[1], r[1], r[0]], [0, -1, 0]);
};
const post = (G, a, off, w, y0, y1, c, d = w) => {
  const [nx, nz] = a.n,
    x = a[0] + nx * off,
    z = a[2] + nz * off,
    i0 = G.count;
  Geo.prototype.box.call(G, x, a[1] + y0, z, w, y1 - y0, d, c, atan2(nx, nz));
  for (let i = i0; i < G.count; i++) G.x.aK.a.push(0, 0, 0);
};
const C = Object.fromEntries(
  Object.entries({
    sea: '#2f8f7a',
    sea2: '#46988a',
    conc: '#a39f92',
    white: '#e6e6de',
    sky: '#7fb4cc',
    rub: '#7c7468',
    steel: '#8b9294',
    cream: '#d9cdb4',
    plank: '#9a9790',
    pst: '#cfcbc0',
    cop: '#a9a79f',
    blue: '#2f4fa0',
    leaf: '#476f2c',
    moss: '#8e8b76',
    pipe: '#c9c9c2',
    pink: '#a8707a',
    pale: '#dcbcbc',
    old: '#a79c8c',
    creme: '#e2d8bf',
  }).map(([k, v]) => [k, col(v)]),
);
const KINDS = {
  // step: metres between posts. draw(solid mesh, lace mesh, a, b, index, metres so far, end of the run)
  mesh: {
    step: 2.4,
    h: 1.45,
    draw(S, L, a, b, i, d) {
      E_(S, a, b, 0, 0.24, -0.6, 0.25, C.conc, 1, d);
      E_(L, a, b, 0, 0, 0.27, 1.43, i % 5 === 2 ? C.sea2 : C.sea, 10, d, { sheet: 1 });
      E_(S, a, b, 0, 0.045, 1.4, 1.45, C.sea, 0, d);
      E_(S, a, b, 0, 0.04, 0.25, 0.3, C.sea, 0, d, { notop: 1 });
    },
    post(S, a) {
      post(S, a, 0, 0.055, 0.1, 1.45, C.sea);
    },
  },
  link: {
    step: 3,
    h: 3,
    draw(S, L, a, b, i, d) {
      E_(L, a, b, 0, 0, 0.05, 2.95, C.steel, 11, d, { sheet: 1 });
      E_(S, a, b, 0, 0.04, 2.93, 2.98, C.steel, 0, d);
    },
    post(S, a) {
      post(S, a, 0, 0.07, -0.3, 3, C.steel);
    },
  },
  xrail: {
    step: 1.5,
    h: 0.75,
    draw(S, L, a, b, i, d) {
      E_(S, a, b, 0, 0.045, 0.7, 0.75, C.white, 0, d);
      E_(S, a, b, 0, 0.04, 0.14, 0.18, C.white, 0, d);
      const m = (p, q, s) => {
        const [nx, nz] = a.n,
          A = [p[0], p[1] + (s ? 0.18 : 0.7), p[2]],
          B = [q[0], q[1] + (s ? 0.7 : 0.18), q[2]];
        const Q = { 0: A[0], 1: A[1], 2: A[2], n: a.n, l: a.l },
          R = { 0: B[0], 1: B[1], 2: B[2] };
        E_(S, Q, R, s ? 0.015 : -0.015, 0.02, -0.02, 0.02, C.white, 0, d, { notop: 1 });
      };
      m(a, b, 0);
      m(a, b, 1);
    },
    post(S, a) {
      post(S, a, 0, 0.07, -0.1, 0.72, C.white);
      post(S, a, 0, 0.085, 0.72, 0.8, C.sky);
    },
  },
  rubble: {
    step: 3,
    h: 1,
    draw(S, L, a, b, i, d) {
      E_(S, a, b, 0, 0.42, -0.8, 0.95, C.rub, 2, d);
      E_(S, a, b, 0, 0.05, 1.22, 1.27, C.pipe, 0, d);
    },
    post(S, a) {
      post(S, a, 0, 0.05, 0.9, 1.25, C.pipe);
    },
  },
  vrail: {
    step: 2.4,
    h: 0.8,
    draw(S, L, a, b, i, d) {
      E_(S, a, b, 0, 0.05, 0.75, 0.8, C.pale, 0, d);
      const m = (p, q, s) => {
        const A = { 0: p[0], 1: p[1] + (s ? 0.12 : 0.7), 2: p[2], n: a.n, l: a.l },
          R = { 0: q[0], 1: q[1] + (s ? 0.7 : 0.12), 2: q[2] };
        E_(S, A, R, s ? 0.015 : -0.015, 0.02, -0.02, 0.02, C.sea, 0, d, { notop: 1 });
      };
      m(a, b, 0);
      m(a, b, 1);
    },
    post(S, a) {
      post(S, a, 0, 0.13, -0.2, 0.82, C.pink);
    },
  },
  bar: {
    step: 2.4,
    h: 1.1,
    draw(S, L, a, b, i, d) {
      for (const y of [0.45, 0.95]) E_(S, a, b, 0, 0.05, y, y + 0.05, C.pipe, 0, d);
    },
    post(S, a) {
      post(S, a, 0, 0.16, -0.3, 1.1, C.old);
    },
  },
  panel: {
    step: 2.4,
    h: 1.15,
    draw(S, L, a, b, i, d) {
      E_(S, a, b, 0, 0.14, -0.7, 1.05, C.creme, 1, d);
      E_(S, a, b, 0, 0.22, 1.05, 1.14, C.sea2, 0, d);
    },
    post(S, a) {
      post(S, a, 0, 0.24, -0.4, 1.12, C.creme);
    },
  },
  hedge: {
    step: 2,
    h: 0.95,
    draw(S, L, a, b, i, d) {
      E_(S, a, b, 0, 0.7, -0.1, 0.9 + 0.08 * sin(i * 2.3), C.leaf, 4, d);
    },
    post() {},
  },
  plaster: {
    step: 3,
    h: 1.25,
    draw(S, L, a, b, i, d) {
      E_(S, a, b, 0, 0.2, -0.8, 1.2, C.moss, 1, d);
      E_(S, a, b, 0, 0.28, 1.2, 1.28, C.cop, 0, d);
    },
    post() {},
  },
  // the outer wall: stained masonry, ribbed concrete planks between posts, the top leaning out, a blue plaque on every fourth post
  outer: {
    step: 2.1,
    h: 3.7,
    draw(S, L, a, b, i, d, o) {
      E_(S, a, b, 0, 0.26, -1.2, 1.2, C.cream, 1, d);
      E_(S, a, b, 0, 0.07, 1.2, 3.45, C.plank, 3, d);
      E_(S, a, b, 0, 0.07, 3.45, 3.7, C.plank, 3, d, { lean: 0.15 * (o.out || 1) });
    },
    post(S, a, i, o) {
      post(S, a, 0, 0.16, -0.6, 3.5, C.pst, 0.2);
      if (i % 4 === 2) {
        const s = o.out || 1;
        post(S, a, 0.12 * s, 0.55, 2.62, 3.17, C.blue, 0.03);
        post(S, a, 0.14 * s, 0.22, 2.78, 3.01, C.white, 0.03);
      }
    },
  },
  chain: {
    step: 3,
    h: 2.3,
    draw(S, L, a, b, i, d) {
      E_(L, a, b, 0, 0, 0.05, 2, C.steel, 11, d, { sheet: 1 });
      for (const y of [2.08, 2.18, 2.28]) E_(S, a, b, 0, 0.014, y, y + 0.014, C.steel, 0, d, { notop: 1 });
    },
    post(S, a) {
      post(S, a, 0, 0.12, -0.5, 2.3, C.conc);
    },
  },
};
// ---- P: corner points; the line is cut into posts and panels and broken where something else passes
export function fence(put, P, kind, o = {}) {
  const K = KINDS[kind],
    pts = [];
  let d = 0;
  for (let i = 0; i < P.length - 1; i++) {
    const a = P[i],
      b = P[i + 1],
      l = hypot(b[0] - a[0], b[1] - a[1]);
    if (l < 0.05) continue;
    const k = max(1, round(l / K.step));
    for (let j = 0; j < k; j++) pts.push([a[0] + ((b[0] - a[0]) * j) / k, a[1] + ((b[1] - a[1]) * j) / k]);
  }
  pts.push(P[P.length - 1]);
  const Q = pts.map((p) => [p[0], ground(...p), p[1]]);
  let was = false,
    cnt = 0;
  for (let i = 0; i < Q.length - 1; i++) {
    const a = Q[i],
      b = Q[i + 1],
      l = hypot(b[0] - a[0], b[2] - a[2]);
    if (l < 0.05) continue;
    a.l = l;
    a.n = [(b[2] - a[2]) / l, -(b[0] - a[0]) / l];
    b.n = a.n;
    const x = (a[0] + b[0]) / 2,
      z = (a[2] + b[2]) / 2,
      ok =
        !(x < X0 + 12 || x > X1 - 12 || z < Z0 + 12 || z > Z1 - 12) &&
        !onRoad(x, z, o.own ?? -1, o.pad ?? 1.1) &&
        !buildingAt(x, z) &&
        !inPlace(x, z) &&
        !opened(x, z) &&
        !lakeAt(x, z) &&
        !(o.skip && o.skip(x, z)) &&
        (o.own == null || abs(near_(o.way, x, z) - o.want) < 1.2);
    if (ok) {
      const [S, L] = put(x, z);
      if (!was) K.post(S, a, cnt, o);
      K.draw(S, L, a, b, cnt, d, o);
      K.post(S, b, cnt + 1, o);
      box(x, z, kind === 'hedge' ? 0.7 : 0.3, l + 0.05, atan2(b[0] - a[0], b[2] - a[2]), { wall: 1, h: K.h });
      cnt++;
    }
    was = ok;
    d += l;
  }
  return cnt;
}
const near_ = (P, x, z) => {
  let m = 1e9;
  for (let i = 0; i < P.length - 1; i++) {
    const a = P[i],
      b = P[i + 1],
      ux = b[0] - a[0],
      uz = b[1] - a[1],
      l = ux * ux + uz * uz || 1,
      t = max(0, min(1, ((x - a[0]) * ux + (z - a[1]) * uz) / l));
    m = min(m, hypot(x - a[0] - ux * t, z - a[1] - uz * t));
  }
  return m;
};
// the way moved sideways by o metres, positive to the left
export function beside(P, o) {
  return P.map((p, i) => {
    const a = P[max(0, i - 1)],
      b = P[min(P.length - 1, i + 1)],
      l = hypot(b[0] - a[0], b[1] - a[1]) || 1;
    let k = 1;
    if (i && i < P.length - 1) {
      const c = P[i],
        ax = c[0] - a[0],
        az = c[1] - a[1],
        bx = b[0] - c[0],
        bz = b[1] - c[1],
        q = (ax * bx + az * bz) / (hypot(ax, az) * hypot(bx, bz) || 1);
      k = 1 / max(0.75, Math.sqrt((1 + max(-1, min(1, q))) / 2));
    }
    return [p[0] + ((b[1] - a[1]) / l) * o * k, p[1] - ((b[0] - a[0]) / l) * o * k];
  });
}
export function makeStreets(scene) {
  const cells = new Map(),
    put = (x, z) => {
      const k = floor((x - X0) / 240) * 64 + floor((z - Z0) / 240);
      let c = cells.get(k);
      if (!c) cells.set(k, (c = [new Geo(['aK', 3]), new Geo(['aK', 3])]));
      return c;
    },
    S = D.roads.styles || {},
    n = {};
  D.roads.ways.forEach((w, id) => {
    const q = S[w.t];
    if (!q) return;
    const P = resample(w, 6);
    q.f.forEach((g_, sd) => {
      if (g_)
        for (const f of typeof g_[0] === 'string' ? [g_] : g_) {
          const o = (w.w / 2 + f[1]) * (sd ? -1 : 1);
          n[f[0]] = (n[f[0]] || 0) + fence(put, beside(P, o), f[0], { own: id, way: P, want: abs(o), pad: 0.9 });
        }
    });
  });
  // the edge of the campus: the tall wall along the main road, wire on the hill side, only reeds at the lakes
  const big = [];
  for (const w of D.roads.ways) if (w.k === 'primary') big.push(...resample(w, 8));
  // the wall gives way to a road running beside it: inside of the main road and its service lanes, outside of a campus road. Roads that cross leave a gate
  const RS = [],
    bigAt = (x, z, r) => big.some((p) => hypot(p[0] - x, p[1] - z) < r);
  for (const w of D.roads.ways) {
    if (w.w < 3.4 || w.br || /path|steps|cycle|foot/.test(w.k)) continue;
    const N = D.roads.nodes;
    for (let i = 0; i < w.n.length - 1; i++) {
      const a = N[w.n[i]],
        b = N[w.n[i + 1]],
        l = hypot(b[0] - a[0], b[1] - a[1]);
      if (l > 0.5) RS.push({ x: a[0], z: a[1], l, tx: (b[0] - a[0]) / l, tz: (b[1] - a[1]) / l, h: w.w / 2, big: w.k === 'primary' });
    }
  }
  const slide = (x, z, tx, tz, ix, iz, S_) => {
    for (let t = 0; t < 5; t++) {
      let m = 0.05,
        hit = null;
      for (const s of S_) {
        const u = (x - s.x) * s.tx + (z - s.z) * s.tz;
        if (u < -1 || u > s.l + 1 || abs(s.tx * tx + s.tz * tz) < 0.8) continue;
        const v = (x - s.x) * s.tz - (z - s.z) * s.tx,
          inn = ix * s.tz - iz * s.tx > 0 ? 1 : -1,
          sd = s.big || bigAt(x, z, 17) ? inn : -inn,
          k = s.h + 0.9 - v * sd;
        if (k > m && abs(v) < s.h + 0.9) {
          m = k;
          hit = [s.tz * sd * k, -s.tx * sd * k];
        }
      }
      if (!hit) break;
      x += hit[0];
      z += hit[1];
    }
    return [x, z];
  };
  const lakes = D.land.water.filter((w) => !w.pool && w.r[0].length > 60),
    wet = (x, z) => {
      for (const w of lakes) for (let i = 0; i < w.r[0].length; i += 2) if (hypot(w.r[0][i] - x, w.r[0][i + 1] - z) < 45) return true;
      return false;
    },
    c0 = [-200, 200];
  for (const r of D.land.campus) {
    for (let i = 0; i < r.length; i += 2) {
      const j = (i + 2) % r.length,
        a = [r[i], r[i + 1]],
        b = [r[j], r[j + 1]],
        m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
      let g = 1e9,
        at = null;
      const L = hypot(b[0] - a[0], b[1] - a[1]),
        parts = max(1, round(L / 40));
      for (let k = 0; k < parts; k++) {
        const A = [a[0] + ((b[0] - a[0]) * k) / parts, a[1] + ((b[1] - a[1]) * k) / parts],
          B = [a[0] + ((b[0] - a[0]) * (k + 1)) / parts, a[1] + ((b[1] - a[1]) * (k + 1)) / parts],
          x = (A[0] + B[0]) / 2,
          z = (A[1] + B[1]) / 2;
        g = 1e9;
        for (const p of big) {
          const d = hypot(p[0] - x, p[1] - z);
          if (d < g) {
            g = d;
            at = p;
          }
        }
        const kind = g < 70 ? 'outer' : wet(x, z) ? null : 'chain';
        if (!kind) continue;
        const nx = B[1] - A[1],
          nz = -(B[0] - A[0]);
        if (kind === 'outer') {
          const l = hypot(nx, nz) || 1,
            tx = -nz / l,
            tz = nx / l,
            q = inRing(r, x + (nx / l) * 2, z + (nz / l) * 2) ? 1 : -1,
            ix = (nx / l) * q,
            iz = (nz / l) * q,
            S_ = RS.filter((s) => {
              const u = max(0, min(s.l, (x - s.x) * s.tx + (z - s.z) * s.tz));
              return hypot(s.x + s.tx * u - x, s.z + s.tz * u - z) < l / 2 + 16;
            }),
            P = [];
          for (let e = 0, m = max(1, round(l / 5)); e <= m; e++)
            P.push(slide(A[0] + ((B[0] - A[0]) * e) / m, A[1] + ((B[1] - A[1]) * e) / m, tx, tz, ix, iz, S_));
          n.outer =
            (n.outer || 0) +
            fence(put, P, 'outer', {
              out: (at[0] - x) * nx + (at[1] - z) * nz > 0 ? 1 : -1,
              pad: 0.35,
              skip: (x, z) =>
                S_.some((s) => {
                  if (abs(s.tx * tx + s.tz * tz) > 0.8) return false;
                  const u = (x - s.x) * s.tx + (z - s.z) * s.tz;
                  return u > -1 && u < s.l + 1 && abs((x - s.x) * s.tz - (z - s.z) * s.tx) < s.h + 2.6;
                }),
            });
          continue;
        }
        n[kind] = (n[kind] || 0) + fence(put, [A, B], kind, { out: (at[0] - x) * nx + (at[1] - z) * nz > 0 ? 1 : -1, pad: 3 });
      }
    }
  }
  const O = [];
  for (const [S_, L_] of cells.values()) {
    for (const [g, l] of [
      [S_, 0],
      [L_, 1],
    ]) {
      if (!g.count) continue;
      const m = new THREE.Mesh(g.build(), mat(l));
      m.geometry.computeBoundingSphere();
      m.receiveShadow = true;
      m.castShadow = !l;
      m.userData.lace = l;
      scene.add(m);
      O.push(m);
    }
  }
  makeStreets.log = { n, meshes: O.length, verts: O.reduce((s, m) => s + m.geometry.attributes.position.count, 0) };
  return {
    tick(cam, flat) {
      for (const m of O) {
        const s = m.geometry.boundingSphere,
          d = hypot(s.center.x - cam.position.x, s.center.y - cam.position.y, s.center.z - cam.position.z) - s.radius;
        m.visible = d < (m.userData.lace ? 260 : 1400) && !(flat && m.userData.lace);
      }
    },
  };
}
