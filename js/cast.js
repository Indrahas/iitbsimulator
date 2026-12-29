// The cast: people and how they dress, bicycles, scooters, autos and tum-tums. Every model faces +z.
import * as THREE from 'three';
import { mergeGeometries, toCreasedNormals } from 'three/addons/utils/BufferGeometryUtils.js';
import { col, lampLit, U, D } from './core.js';
import { person as body, bake, dress, join } from './bodies.js';
import { sit, umbrella, BIKE } from './motion.js';
// ---- models
const lit = (o = {}, k = {}) =>
    lampLit(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.85, ...o }), null, { shadeK: '*.7', ...k }),
  mat = lit(),
  glassM = new THREE.MeshStandardMaterial({
    color: '#9fb4b0',
    roughness: 0.05,
    transparent: true,
    opacity: 0.16,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
const mesh = (g, m = mat) => {
  const q = new THREE.Mesh(g.build(), m);
  q.castShadow = q.receiveShadow = true;
  return q;
};
const tint = (g, c, x = 0, y = 0, z = 0, sx = 1, sy = 1, sz = 1, rx = 0, rz = 0) => {
  g = g.index ? g.toNonIndexed() : g;
  g.deleteAttribute('uv');
  g.scale(sx, sy, sz);
  rx && g.rotateX(rx);
  rz && g.rotateZ(rz);
  g.translate(x, y, z);
  const k = col(c),
    n = g.attributes.position.count,
    a = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) a.set([k.r, k.g, k.b], i * 3);
  g.setAttribute('color', new THREE.BufferAttribute(a, 3));
  return g;
};
const fuse = (l, mt = mat) => {
    const m = new THREE.Mesh(mergeGeometries(l), mt);
    m.castShadow = m.receiveShadow = true;
    return m;
  },
  cap = (r, l) => new THREE.CapsuleGeometry(r, l, 4, 10),
  ball = (r) => new THREE.SphereGeometry(r, 14, 10),
  blk = (w, h, d) => new THREE.BoxGeometry(w, h, d),
  X9 = Math.PI / 2;
// ---- people. What they wear follows what students, staff and visitors wear in videos filmed on campus
const SKIN = ['#a37556', '#845c43', '#b78d6e', '#6c4a36', '#93694d', '#c39a7a'],
  BAG = ['#1d1f23', '#26303d', '#1d1f23', '#3a3a3c', '#374b3f', '#7a2f2a', '#4b5560'],
  SARI = ['#1f5b52', '#7a2f55', '#b5662a', '#2f4f86'],
  HAIR = '#15100d';
const BLK = ['#17181b', '#1d1e22', '#22242a'],
  NVY = ['#1d2a44', '#24365a', '#182238'],
  GRY = ['#8b8f94', '#6b7076', '#a9adb1'],
  WHT = ['#e6e3da', '#dcd9d0', '#efece4'],
  MIX = [
    ...BLK,
    ...BLK,
    ...BLK,
    ...WHT,
    ...WHT,
    ...GRY,
    ...NVY,
    '#2f5f9a',
    '#7d2b2e',
    '#5e1f2a',
    '#4a5a3c',
    '#6d7a55',
    '#c7b394',
    '#8f7355',
    '#8fb4cc',
    '#c9a6a0',
    '#b9a5c9',
    '#c79a2e',
    '#2f6f73',
    '#b5503a',
  ];
const pick = (R, a) => a[Math.floor(R() * a.length)],
  vary = (R, c) => '#' + new THREE.Color(c).offsetHSL((R() - 0.5) * 0.012, (R() - 0.5) * 0.06, (R() - 0.5) * 0.045).getHexString();
// one of the names, by its weight
const by = (R, w) => {
  let t = 0;
  for (const k in w) t += w[k];
  t *= typeof R === 'number' ? R : R();
  for (const k in w) if ((t -= w[k]) < 0) return k;
  return Object.keys(w)[0];
};
// shares in per cent by place, men first, then women
const WEAR = {
  hostel: [
    {
      top: { tee: 36, loose: 30, jersey: 8, polo: 7, half: 13, open: 2, kurta: 1, hood: 3 },
      leg: { cot: 48, spo: 17, trk: 14, bag: 8, cargo: 3, jeans: 10 },
      feet: { slip: 26, slide: 34, clog: 13, float: 8, snk: 19 },
      bag: 0.15,
    },
    {
      top: { tee: 52, ftop: 12, half: 10, kurti: 20, hood: 6 },
      leg: { cot: 28, trk: 34, bag: 25, jeans: 13 },
      feet: { slip: 22, slide: 28, float: 24, clog: 8, snk: 18 },
      bag: 0.15,
    },
  ],
  dept: [
    {
      top: { tee: 38, loose: 20, jersey: 2, polo: 13, half: 21, open: 4, kurta: 1, hood: 1 },
      leg: { cot: 16, spo: 3, trk: 21, bag: 22, cargo: 8, jeans: 30 },
      feet: { slip: 20, slide: 18, clog: 14, float: 17, snk: 31 },
      bag: 0.8,
    },
    {
      top: { tee: 36, ftop: 14, half: 18, kurti: 30, hood: 2 },
      leg: { cot: 6, trk: 16, bag: 46, jeans: 32 },
      feet: { slip: 18, slide: 14, float: 32, clog: 8, snk: 28 },
      bag: 0.72,
    },
  ],
  sport: [
    { top: { tee: 34, loose: 16, jersey: 46, polo: 4 }, leg: { spo: 62, cot: 14, trk: 24 }, feet: { snk: 100 }, bag: 0.06 },
    { top: { tee: 88, ftop: 12 }, leg: { trk: 62, cot: 38 }, feet: { snk: 100 }, bag: 0.06 },
  ],
};
WEAR.mix = [0, 1].map((i) => {
  const m = (a, b, w) => {
      const o = {};
      for (const k of new Set([...Object.keys(a), ...Object.keys(b)])) o[k] = (a[k] || 0) * w + (b[k] || 0) * (1 - w);
      return o;
    },
    [a, b] = [WEAR.hostel[i], WEAR.dept[i]];
  return { top: m(a.top, b.top, 0.45), leg: m(a.leg, b.leg, 0.45), feet: m(a.feet, b.feet, 0.45), bag: 0.52 };
});
WEAR.mix[0].leg = { cot: 37, spo: 13, trk: 16, bag: 12, cargo: 5, jeans: 17 }; // men on the roads by day: half of them in shorts, two thirds after five, see LATE
const LATE = 0.65,
  SHORT = { cot: 74, spo: 26 };
// people are dressed in even steps through the table, so that a small crowd has the right shares too. Whoever is made again (by the same seed) keeps his step
const STEP = {},
  KEPT = new Map(),
  step = (k, f, sd) => {
    const q = k + f + '|' + sd;
    let u = KEPT.get(q);
    if (u === undefined) {
      u = STEP[k + f] = ((STEP[k + f] ?? (f ? 0.55 : 0.12)) + 0.618034) % 1;
      KEPT.set(q, u);
    }
    return u;
  };
export const placeOf = (n) =>
  /Main Building/.test(n || '')
    ? 'dept'
    : /Hostel|Tansa|Nandan|Canteen|Mess|Staff/.test(n || '')
      ? 'hostel'
      : /Gymkhana|Ground|Pool|Court|Stadium|Sports/.test(n || '')
        ? 'sport'
        : /SAC|Activity Cent|Caf|Shack|Open Air/.test(n || '')
          ? 'mix'
          : 'dept';
// tops: part and paint. Prints 24-51 are invented words and numbers, see prints() in bodies.js
const PRINT = (R, at) =>
  at === 'dept' && R() < 0.5
    ? 36 + Math.floor(R() * 10)
    : R() < 0.45
      ? 24 + Math.floor(R() * 12)
      : R() < 0.6
        ? 46 + Math.floor(R() * 6)
        : pick(R, [10, 11, 12, 13, 21]);
function topOf(R, f, k, at) {
  const t = f
    ? { tee: 'Ftee', ftop: 'Fftop', half: 'Fhalf', hood: 'Fhood', kurti: 'Fkurti' }
    : { tee: 'Mtee', loose: 'Mloose', jersey: 'Mloose', polo: 'Mhalf', half: 'Mhalf', open: 'Mhalf', kurta: 'Mkurta', hood: 'Mhood' };
  let c = vary(R, pick(R, MIX)),
    s = 0;
  if (k === 'tee' || k === 'loose' || k === 'ftop') s = R() < 0.4 ? 0 : R() < 0.62 ? PRINT(R, at) : pick(R, [1, 15, 15, 17, 22, 60]);
  else if (k === 'jersey') {
    c = pick(R, ['#1f3f8a', '#8a1f2a', '#17181b', '#e6e3da', '#1f6b4a', '#c98a1f', '#7fb2d8', '#5a1f3a']);
    s = 16;
  } else if (k === 'polo') {
    c = vary(R, pick(R, [...NVY, ...BLK, '#5e1f2a', '#2f5f9a', '#4a5a3c', '#dcd9d0', '#8b8f94', '#3f7a86']));
    s = pick(R, [14, 14, 20]);
  } else if (k === 'half') {
    c = vary(
      R,
      pick(
        R,
        f
          ? ['#8fa9c9', '#e6e3da', '#b9c7b4', '#c9a6a0', '#3b4a66', '#7d2b2e', '#cdb98f']
          : ['#8fa9c9', '#e6e3da', '#5f7fa8', '#7d2b2e', '#4a5a3c', '#cdb98f', '#2b3350', '#6b7076', '#b98a72', '#22242a'],
      ),
    );
    s = pick(R, [2, 2, 58, 58, 57, 7, 3, 59]);
  } else if (k === 'open') {
    c = vary(R, pick(R, ['#5f7fa8', '#7d2b2e', '#4a5a3c', '#cdb98f', '#8b8f94']));
    s = pick(R, [52, 53, 53]);
  } else if (k === 'hood') {
    c = vary(R, pick(R, [...BLK, ...BLK, ...GRY, ...NVY, '#5e1f2a', '#4a5a3c', '#c7b394']));
    s = pick(R, [55, 55, 56]);
  } else if (k === 'kurta') {
    c = pick(R, ['#3f6f9f', '#e3ddcf', '#a8683a', '#567d4d']);
    s = 3;
  } else if (k === 'kurti') {
    c = pick(R, ['#7a2f55', '#b5453a', '#2f6f73', '#c99a3a', '#3f4f86', '#567d4d', '#d9a9a0', '#e3ddcf', '#2b3350', '#8fb4cc']);
    s = pick(R, [4, 4, 6, 3, 0]);
  }
  return [t[k], c, s];
}
// bottoms: part, paint, bare legs or not
function legOf(R, f, k) {
  const g = f ? 'F' : 'M',
    dk = [...BLK, ...BLK, ...BLK, ...NVY, ...GRY];
  switch (k) {
    case 'cot':
      return [
        g + 'cot',
        vary(R, pick(R, [...BLK, ...BLK, ...NVY, ...GRY, '#b7a383', '#a08a66', '#5d6348', '#3f4a5c'])),
        pick(R, [9, 9, 9, 5, 10]),
        1,
      ];
    case 'spo':
      return ['Mspo', vary(R, pick(R, [...BLK, ...BLK, ...NVY, '#5a5f66', '#1f3f8a', '#7d2b2e'])), pick(R, [8, 8, 11]), 1];
    case 'trk':
      return [g + 'trk', vary(R, pick(R, dk)), pick(R, [4, 4, 11, 11, 3]), 0];
    case 'bag':
      return [
        g + 'bag',
        ...pick(R, [
          [vary(R, pick(R, BLK)), 3],
          [vary(R, pick(R, BLK)), 3],
          ['#a5a8aa', 3],
          ['#c9c1ae', 3],
          ['#8f8672', 3],
          ['#6f8fb2', 0],
          ['#46658c', 0],
          ['#8fa9c4', 0],
        ]),
        0,
      ];
    case 'cargo':
      return ['Mbag', vary(R, pick(R, ['#5d6348', '#a08a66', '#4a3a30', '#6b7076', '#22242a', '#5e3a34'])), 5, 0];
    default:
      return [g + 'jeans', pick(R, ['#34506f', '#2a3d5a', '#47678c', '#7f9bb5', '#1c1d21', '#4c535c', '#2b2d33', '#3d5a7a']), 0, 0];
  }
}
const FOOT = { slip: ['slip'], slide: ['slide'], clog: ['clog'], float: ['float'], snk: ['snk'], lea: ['lea'] };
function feetOf(R, f, k, bare) {
  const g = f ? 'F' : 'M',
    p = [],
    c = {};
  if (k === 'snk') {
    p.push(g + 'snk', g + 'snksole');
    c[5] = [pick(R, ['#dedbd2', '#e6e4dc', '#2a2c30', '#55606a', '#c9c2b2', '#1d1f23', '#8a8f94']), 6];
    c[6] = '#dedace';
    if (bare) {
      p.push('sock');
      c[9] = [pick(R, ['#e4e2da', '#e4e2da', '#1d1e22', '#8b8f94']), R() < 0.6 ? 20 : 21, 1];
    }
  } else if (k === 'lea') {
    p.push('Mlea', 'Mleasole');
    c[5] = [pick(R, ['#2a1a12', '#17120f', '#3a2416']), 1];
    c[6] = '#1a1512';
  } else {
    p.push(g + 'feet', k === 'slip' ? g + 'slip' : FOOT[k][0]);
    c[5] =
      k === 'slip'
        ? [pick(R, ['#22364d', '#1d1f23', '#4a3020', '#2f5f9a', '#6b1f24']), 2]
        : k === 'slide'
          ? [pick(R, ['#1b1c1f', '#1b1c1f', '#22304a', '#e2dfd6', '#6b7076', '#4a5a3c']), 4]
          : k === 'clog'
            ? [pick(R, ['#1b1c1f', '#24365a', '#6b7076', '#8fae3a', '#e2dfd6', '#4a5a3c', '#c7b394', '#b5503a']), 3, 1]
            : [pick(R, ['#2a2420', '#1b1c1f', '#4a3626', '#3a3f36']), 5];
  }
  return [p, c];
}
// neighbours should not look alike: the last few outfits are remembered and not repeated
const RECENT = [],
  TRIES = new Map(),
  fresh = (R, make, id) => {
    const n = TRIES.get(id);
    let q;
    for (let i = 0; i < 5; i++) {
      q = make();
      if (n !== undefined) {
        if (i === n) break;
        continue;
      }
      const k = q.key;
      if (i === 4 || !RECENT.includes(k)) {
        TRIES.set(id, i);
        RECENT.push(k);
        if (RECENT.length > 9) RECENT.shift();
        break;
      }
    }
    return q;
  }; // the same person made again gets the same clothes
const ALL = []; // everyone who changes with the weather and the hour
// dresses one more person. at: hostel, dept, sport or mix. as: student (default), staff, elder. cyc: something you can pedal in. wear:{top,leg,feet} fixes a choice
function someone(R0, o = {}) {
  let sd = Math.floor(R0() * 2147483646) + 1;
  const sd0 = sd;
  const R = () => (sd = (sd * 48271) % 2147483647) / 2147483647;
  R();
  const f = (o.f ?? R() < 0.38) ? 1 : 0,
    k = o.k ?? R() * 0.69,
    sk = vary(R, pick(R, SKIN)),
    as = o.as || (k >= 0.82 ? (f && k >= 0.88 ? 'saree' : 'staff') : 'student'),
    gr = o.gr ?? (as !== 'student' && k > 0.93 ? 1 : 0),
    be = f ? 0 : (o.be ?? pick(R, [0, 1, 1, 1, 2, 2, 3])),
    W = (WEAR[o.at] || WEAR.mix)[f],
    bag = o.bag ?? (as === 'student' && !o.run && R() < W.bag);
  const road = !f && as === 'student' && !o.wear && !o.run && (o.at || 'mix') === 'mix',
    u = as === 'student' && !o.run && !o.wear ? step(o.at || 'road', f, sd0) : R(),
    late = road && u < LATE;
  const skin = [sk, f + be * 4 + gr * 16],
    base = [f ? 'Fface' : 'Mface', f ? 'Farm' : 'Marm'],
    specs = !o.plain && (o.specs ?? R() < 0.36) ? pick(R, ['#15161a', '#15161a', '#4a2f1f', '#8c8f92']) : null,
    bagc = pick(R, BAG);
  let hair;
  const fit = (mode) =>
    fresh(
      R,
      () => {
        const parts = [],
          p = { 1: [...skin], 4: [HAIR, gr] };
        let top, leg, feet, key;
        if (as === 'saree') {
          const c = pick(R, SARI);
          parts.push('Fsaree', 'Fwaist', 'Fskirt', 'Fpallu');
          p[2] = [pick(R, ['#7a2320', '#2b2320', '#a8782a']), 0];
          p[3] = [c, 6];
          p[9] = [c, 9];
          p[1][1] |= 2;
          const [a, b] = feetOf(R, 1, 'slip', 0);
          parts.push(...a);
          Object.assign(p, b);
          return { parts, pal: p, key: c };
        }
        top =
          o.wear?.top ||
          (as === 'staff'
            ? by(R, f ? { kurti: 82, half: 18 } : { formal: 42, half: 42, polo: 14, kurta: 2 })
            : o.run
              ? by(R, WEAR.sport[f].top)
              : by(R, W.top));
        if (o.cyc && (top === 'kurti' || top === 'kurta')) top = 'tee';
        if (mode === 'night' && ['tee', 'loose', 'jersey', 'half', 'ftop'].includes(top)) top = 'hood';
        if (bag && (top === 'loose' || top === 'hood')) top = 'tee';
        if (o.wear?.long) top = 'formal';
        leg =
          o.wear?.leg ||
          (mode === 'eve' || (mode === 'night' && late && u >= 0.5)
            ? by(R, SHORT)
            : as === 'staff'
              ? by(R, f ? { trk: 60, bag: 40 } : { form: 74, jeans: 26 })
              : o.run
                ? by(R, WEAR.sport[f].leg)
                : by(u, W.leg));
        feet =
          o.wear?.feet ||
          (mode === 'eve'
            ? by(R, WEAR.hostel[0].feet)
            : as === 'staff'
              ? by(R, f ? { slip: 55, float: 45 } : { lea: 46, float: 22, slip: 12, snk: 20 })
              : o.run
                ? 'snk'
                : by(R, W.feet));
        if (top === 'formal') {
          parts.push('Mformal');
          p[2] = [pick(R, ['#c9d6e2', '#e6e3da', '#b9c7b4', '#d8c9b4', '#8fa9c9', '#a9b4c4']), pick(R, [3, 57, 57, 2, 3])];
        } else {
          const [a, c, s] = topOf(R, f, top, o.at);
          parts.push(a);
          p[2] = [c, as === 'staff' && top === 'half' ? pick(R, [2, 57, 7, 3, 58, 59]) : s];
          if (top === 'open') {
            parts.push('Mtee@9');
            p[9] = [pick(R, ['#e6e3da', '#e6e3da', '#1d1e22', '#8b8f94']), 23, 1];
            if (feet === 'snk') feet = 'float';
          }
        }
        if (o.wear?.paint) p[2] = o.wear.paint;
        key = p[2].join() + top;
        if (top === 'kurti') {
          parts.push(R() < 0.62 ? 'Fleggings' : R() < 0.5 ? 'Ftrk' : 'Fjeans');
          const l = parts[parts.length - 1];
          p[3] =
            l === 'Fjeans'
              ? [pick(R, ['#34506f', '#2a3d5a', '#1c1d21']), 12]
              : [pick(R, ['#d9c9a8', '#26282c', '#7a2320', '#e3ddcf', '#1d2a44']), 2];
          if (o.wear?.white) {
            parts[parts.length - 1] = 'Fleggings';
            p[3] = [o.wear.white, 2];
          } else if (!bag && R() < 0.42) {
            parts.push('Fdupatta');
            p[9] = [pick(R, ['#d7a13a', '#e3ddcf', '#c9785a', '#2f6f73', '#c9a6a0']), 8];
          }
          if (feet === 'slide' || feet === 'clog') feet = 'float';
        } else if (top === 'kurta') {
          parts.push(o.wear?.white ? 'Mpyjama' : 'Mjeans');
          p[3] = o.wear?.white ? [o.wear.white, 1] : [pick(R, ['#34506f', '#2a3d5a']), 12];
        } else if (leg === 'form') {
          parts.push('Mpyjama');
          p[3] = [pick(R, ['#3a3b40', '#2b3350', '#6b5d4a', '#4a4d52', '#8a8069']), 1];
        } else {
          if (mode === 'rain' && leg !== 'trk' && leg !== 'cot' && leg !== 'spo' && !f && R() < 0.6) leg = 'rol';
          let [a, c, s, b] = leg === 'rol' ? ['Mrol', pick(R, ['#34506f', '#2a3d5a', '#1c1d21', '#6b7076']), 0, 1] : legOf(R, f, leg);
          if (o.wear?.legpaint) [c, s] = o.wear.legpaint;
          parts.push(a);
          p[3] = [c, s];
          if (b) {
            parts.push(f ? 'Fleg' : a === 'Mrol' ? 'Mlow' : 'Mleg');
            if (feet === 'snk' || feet === 'lea') {
              const [u, v] = feetOf(R, f, 'snk', 1);
              parts.push(...u);
              Object.assign(p, v);
              feet = '';
            }
          }
          key += leg + c;
        }
        if (mode === 'rain' && feet === 'snk' && R() < 0.65) feet = R() < 0.5 ? 'float' : 'slip';
        if (feet) {
          const [a, b] = feetOf(R, f, feet, 0);
          parts.push(...a);
          Object.assign(p, b);
          if (o.wear?.feetpaint) p[5] = o.wear.feetpaint;
        }
        if (mode === 'rain' && fit.coat) {
          const i = parts.findIndex((n) => /^[MF](tee|loose|half|ftop|shirt)$/.test(n));
          if (i >= 0) {
            parts[i] = f ? 'Fhood' : 'Mhood';
            p[2] = [pick(R, ['#17181b', '#1d2a44', '#4a5a3c', '#7d2b2e']), 62];
          }
        }
        return { parts, pal: p, key };
      },
      sd0 + mode + (o.at || ''),
    );
  fit.coat = !bag && R() < 0.1;
  const day = fit('day');
  if (!f)
    hair =
      o.hair ||
      (gr
        ? 'Hold'
        : pick(
            R,
            as === 'student'
              ? ['Hpart', 'Hcurl', 'Hfringe', 'Hpart', 'Hcurl', 'Hfringe', 'Hwavy', 'Hside', 'Hbuzz']
              : ['Hside', 'Hpart', 'Hwavy', 'Hpart', 'Hbuzz'],
          ));
  else if (day.parts.includes('Fpallu')) hair = 'Hbun';
  else
    hair =
      o.hair && (o.run || as !== 'student')
        ? o.hair
        : day.parts.includes('Fhood')
          ? 'Hbun'
          : bag
            ? pick(R, ['Hbun', 'Hbraid', 'Hbraid'])
            : pick(R, ['Hlong', 'Hlong', 'Hbraid', 'Hbun']);
  const full = (q) => {
    const parts = [...base, ...q.parts, hair],
      pal = { ...q.pal };
    if (bag && !q.parts.includes('Fpallu') && !q.parts.includes('Fdupatta')) {
      parts.push('pack', f ? 'strap' : 'Mstrap');
      pal[7] = bagc;
      pal[8] = '#1f2226';
    }
    if (specs) {
      parts.push('specs');
      pal[10] = specs;
    }
    if (hair === 'Hcurl') pal[4] = [HAIR, gr + 8];
    return { parts, pal };
  };
  const h = body({ f, ...full(day), mat: o.mat, tall: o.tall || (f ? 0.905 : 0.955) + R() * 0.075 });
  h.seed = R() * 9;
  h.coat = fit.coat;
  if (as === 'student' && !o.mat && !o.still) {
    const S = { day: { g: h.m.map((m) => m.geometry), parts: h.o.parts } },
      cold = R() < 0.2 && hair !== 'Hlong' && !bag && !o.run,
      damp = R() < 0.75,
      eve = late && !day.parts.includes('Mcot') && !day.parts.includes('Mspo');
    let now = 'day';
    h.wear = (mode, after5) => {
      if ((mode === 'night' && !cold) || (mode === 'rain' && !damp)) mode = 'day';
      if (mode === 'day' && after5 && eve) mode = 'eve';
      if (mode === now) return;
      now = mode;
      if (!S[mode]) {
        const q = full(fit(mode));
        if (!f) q.pal[2] = [q.pal[2][0], (q.pal[2][1] || 0) + 64, q.pal[2][2]];
        S[mode] = { g: [0, 1].map((l) => dress(join(q.parts, l), q.pal)), parts: q.parts };
      }
      h.m.forEach((m, i) => (m.geometry = S[mode].g[i]));
      h.o.parts = S[mode].parts;
    };
    ALL.push(h);
  }
  return h;
}
// once a frame: one more person changes when it starts to rain or gets dark
let turn = 0;
export function wardrobe() {
  if (!ALL.length) return;
  const m = U.uWet.value > 0.4 ? 'rain' : U.uNight.value > 0.55 ? 'night' : 'day',
    a = D.hour >= 17 || D.hour < 4;
  for (let i = 0; i < 2; i++) ALL[(turn = (turn + 1) % ALL.length)].wear(m, a);
}
// ---- an umbrella: eight ribs, a shaft and a crook, held in the left hand
const BR = {};
export function brolly(c = '#1c5a9c') {
  const g =
      BR[c] ||
      (BR[c] = (() => {
        const L = [],
          n = 8,
          P = [],
          r = 0.56,
          h = 0.2,
          rim = (i, q) => {
            const a = ((i + q) / n) * 6.2832,
              k = r * (1 - 0.09 * Math.sin(q * Math.PI));
            return [Math.sin(a) * k, 2.1 + 0.018 * Math.sin(q * Math.PI), Math.cos(a) * k];
          };
        for (let i = 0; i < n; i++)
          for (let u = 0; u < 4; u++)
            for (let v = 0; v < 4; v++) {
              const pt = (a, b) => {
                  const t = a / 4,
                    e = rim(i, b / 4),
                    y = h * (1 - t * t * 0.86 - t * 0.14) - 0.012 * Math.sin((b / 4) * Math.PI) * t;
                  return [e[0] * t, 2.1 + y + (e[1] - 2.1) * t, e[2] * t];
                },
                a = pt(u, v),
                b = pt(u + 1, v),
                d = pt(u + 1, v + 1),
                e = pt(u, v + 1);
              P.push(...a, ...b, ...d, ...a, ...d, ...e);
            }
        const q = new THREE.BufferGeometry();
        q.setAttribute('position', new THREE.BufferAttribute(new Float32Array(P), 3));
        q.computeVertexNormals();
        L.push(hue(q, c));
        const cy = (a, b, y, l, k) => {
          const m = new THREE.CylinderGeometry(a, b, l, 8);
          m.deleteAttribute('uv');
          m.translate(0, y, 0);
          L.push(hue(m, k));
        };
        cy(0.006, 0.006, 1.72, 1.26, '#9a9ea2');
        cy(0.013, 0.015, 1.125, 0.15, '#17181b');
        cy(0.004, 0.007, 2.325, 0.05, '#17181b');
        for (let i = 0; i < n; i++) {
          const e = rim(i, 0),
            m = new THREE.CylinderGeometry(0.0022, 0.0022, 0.36, 4);
          m.deleteAttribute('uv');
          m.rotateX(X9);
          m.rotateX(-0.36);
          m.translate(0, 2.0, 0.17);
          m.rotateY((i / n) * 6.2832);
          L.push(hue(m, '#8c9094'));
        }
        return mergeGeometries(L);
      })()),
    m = new THREE.Mesh(g, brolly.m || (brolly.m = lit({ side: THREE.DoubleSide, roughness: 0.6 })));
  m.castShadow = true;
  m.position.set(0.35, 0, 0.2);
  m.rotation.z = 0.1;
  m.visible = false;
  return m;
}
const BROLLY = ['#17181b', '#17181b', '#1d2a44', '#7d2b2e', '#1c5a9c', '#2f6f73', '#c2476a', '#e2c04a', '#4a5a3c'];
// who carries one: about half. Call it with true when it rains on them
export function shelter(p, wet) {
  if (!wet) {
    if (p.um) {
      p.um.visible = false;
      if (p.ph) p.ph.visible = true;
    }
    return false;
  }
  if (p.um === undefined) {
    p.um = p.coat || (p.seed * 7.3) % 1 > 0.62 ? null : brolly(BROLLY[Math.floor(p.seed * 53) % BROLLY.length]);
    if (p.um) {
      p.um.layers.set(1);
      p.um.scale.setScalar(1 / p.g.scale.x);
      p.g.add(p.um);
    }
  }
  if (!p.um) return false;
  p.um.visible = true;
  if (p.ph) p.ph.visible = false;
  umbrella(p);
  return true;
}
// auto drivers in khaki, tum-tum drivers in a pale shirt (approximate)
const DRIVER = (c) => ({
  as: 'staff',
  k: 0.9,
  gr: 0,
  be: 3,
  still: 1,
  wear: { top: 'half', leg: 'form', feet: 'slip', paint: [c, 7, 1], legpaint: 0 },
});
const seated = (R, o) => {
    const p = someone(R, { bag: false, ...o });
    sit(p, o);
    p.g.position.set(o.x, o.y, o.z);
    return p;
  },
  crowd = (g, ps) => {
    const m = [0, 1].map((l) => bake(ps, l));
    m[1].visible = false;
    g.add(...m);
    return (k) => {
      m[0].visible = !k;
      m[1].visible = !!k;
    };
  };
// pedals: they turn under the rider's feet
function cranks() {
  const st = new THREE.MeshStandardMaterial({ color: '#7f8385', roughness: 0.35, metalness: 0.6 }),
    dk = new THREE.MeshStandardMaterial({ color: '#17181a', roughness: 0.7 }),
    g = new THREE.Group(),
    r = new THREE.Mesh(new THREE.TorusGeometry(0.085, 0.007, 6, 22), st),
    P = [];
  r.rotation.y = X9;
  r.position.x = -0.045;
  g.add(r);
  for (const s of [1, -1]) {
    const a = new THREE.Mesh(new THREE.BoxGeometry(0.014, BIKE.crank, 0.022), st),
      q = new THREE.Mesh(new THREE.BoxGeometry(0.085, 0.018, 0.062), dk);
    a.position.set(s * 0.062, (-s * BIKE.crank) / 2, 0);
    q.position.set(s * BIKE.pedal, -s * BIKE.crank, 0);
    q.castShadow = true;
    g.add(a, q);
    P.push(q);
  }
  g.position.set(0, BIKE.hub[0], BIKE.hub[1]);
  return {
    g,
    set(a) {
      g.rotation.x = -a;
      for (const q of P) q.rotation.x = a;
    },
  };
}
const BK = {};
function rideOf(c, mt = mat) {
  const o =
    BK[c] ||
    (BK[c] = (() => {
      const q = cycle(c),
        W = [[], []],
        F = [];
      q.g.updateMatrixWorld(true);
      q.g.remove(q.crank.g);
      const wh = q.wheels;
      q.g.traverse((m) => {
        if (!m.isMesh) return;
        let w = -1;
        for (let p = m; p; p = p.parent) if (wh.includes(p)) w = wh.indexOf(p);
        const k = tint(m.geometry.clone(), '#' + m.material.color.getHexString());
        k.applyMatrix4(m.matrixWorld);
        if (w >= 0) k.translate(0, -0.34, -wh[w].position.z);
        (w < 0 ? F : W[w]).push(k);
      });
      return { f: mergeGeometries(F), w: mergeGeometries(W[0]) };
    })());
  const g = new THREE.Group(),
    mk = (e, z) => {
      const m = new THREE.Mesh(e, mt);
      m.castShadow = m.receiveShadow = true;
      if (z) m.position.set(0, 0.34, z);
      g.add(m);
      return m;
    },
    k = cranks();
  mk(o.f);
  const wh = [-0.52, 0.52].map((z) => mk(o.w, z));
  g.add(k.g);
  return {
    g,
    crank: k,
    spin(d) {
      for (const w of wh) w.rotation.x += d / 0.34;
    },
  };
}
function cycle(c) {
  const g = new THREE.Group(),
    dark = new THREE.MeshStandardMaterial({ color: '#1a1a1c', roughness: 0.7 }),
    st = new THREE.MeshStandardMaterial({ color: '#8c9092', roughness: 0.35, metalness: 0.6 }),
    pt = new THREE.MeshStandardMaterial({ color: c, roughness: 0.35 }),
    wh = [-0.52, 0.52].map((z) => {
      const w = new THREE.Group(),
        t = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.024, 8, 30), dark),
        o = new THREE.Group();
      t.castShadow = true;
      w.add(t);
      for (let i = 0; i < 9; i++) {
        const s = new THREE.Mesh(blk(0.006, 0.62, 0.006), st);
        s.rotation.z = (i * Math.PI) / 9;
        w.add(s);
      }
      w.rotation.y = X9;
      o.position.set(0, 0.34, z);
      o.add(w);
      g.add(o);
      return o;
    });
  const bar = (z1, y1, z2, y2, w = 0.017, m = pt) => {
    const l = Math.hypot(z2 - z1, y2 - y1),
      q = new THREE.Mesh(new THREE.CylinderGeometry(w, w, l, 8), m);
    q.position.set(0, (y1 + y2) / 2, (z1 + z2) / 2);
    q.rotation.x = X9 - Math.atan2(y2 - y1, z2 - z1);
    q.castShadow = true;
    g.add(q);
  };
  bar(-0.52, 0.34, -0.18, 0.78);
  bar(-0.52, 0.34, 0, 0.32);
  bar(0, 0.32, -0.19, 0.86, 0.02);
  bar(0, 0.32, 0.36, 0.8, 0.02);
  bar(-0.16, 0.76, 0.36, 0.84, 0.02);
  bar(0.52, 0.34, 0.36, 1.0, 0.02);
  const h = (x, y, z, a, b, d, m) => {
    const q = new THREE.Mesh(blk(a, b, d), m);
    q.position.set(x, y, z);
    q.castShadow = true;
    g.add(q);
  };
  h(0, 0.89, -0.2, 0.14, 0.05, 0.25, dark);
  h(0, 1.0, 0.36, 0.48, 0.026, 0.026, st);
  for (const s of [-1, 1]) {
    h(s * 0.25, 1.0, 0.3, 0.034, 0.034, 0.13, dark);
    h(s * 0.17, 0.985, 0.4, 0.09, 0.012, 0.03, st);
  }
  h(0.05, 1.03, 0.36, 0.05, 0.04, 0.05, st);
  for (const [x, z] of [
    [-0.15, 0.62],
    [0.15, 0.62],
  ])
    h(x, 0.82, z, 0.012, 0.2, 0.24, st);
  h(0, 0.73, 0.62, 0.3, 0.012, 0.24, st);
  h(0, 0.82, 0.74, 0.3, 0.2, 0.012, st);
  h(0, 0.82, 0.5, 0.3, 0.2, 0.012, st);
  const ck = cranks();
  g.add(ck.g);
  return {
    g,
    crank: ck,
    wheels: wh,
    spin(d) {
      for (const w of wh) w.rotation.x += d / 0.33;
    },
  };
}
function auto(R) {
  const g = new THREE.Group(),
    y = '#dba616',
    k = '#1b1c1d',
    s = '#34393b',
    L = [];
  const b = (c, x, h, z, w, t, d) => L.push(tint(blk(w, t, d), c, x, h + t / 2, z));
  b(k, 0, 0.34, -0.4, 1.28, 0.5, 1.6);
  b(k, 0, 0.3, 0.5, 1.1, 0.12, 0.9);
  L.push(tint(cap(0.32, 0.5), k, 0, 0.62, 1.0, 1, 1.1, 0.62, 0, X9));
  b(s, 0, 0.92, 1.02, 0.9, 0.06, 0.07);
  b(y, 0, 0.86, -1.18, 1.26, 0.64, 0.07);
  b(y, -0.62, 0.55, -0.85, 0.05, 0.95, 0.7);
  b(y, 0.62, 0.55, -0.85, 0.05, 0.95, 0.7);
  {
    const arc = (w, h, n = 22) =>
        Array.from({ length: n + 1 }, (_, i) => {
          const a = (Math.PI * i) / n,
            c = Math.cos(a),
            q = Math.sin(a);
          return new THREE.Vector2(w * Math.sign(c) * Math.abs(c) ** 0.62, h * q ** 0.62);
        }),
      hood = new THREE.Shape([...arc(0.655, 0.46), ...arc(0.62, 0.425).reverse()]),
      end = new THREE.Shape(arc(0.64, 0.445)),
      ex = (s, d) => new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: false });
    L.push(tint(ex(hood, 2.14), y, 0, 1.42, -1.2), tint(ex(end, 0.04), y, 0, 1.42, -1.2), tint(ex(hood, 0.05), k, 0, 1.415, 0.93));
  }
  b(s, 0, 0.72, -0.62, 1.1, 0.14, 0.5);
  b(s, 0, 0.86, -0.88, 1.1, 0.5, 0.1);
  b(s, 0, 0.7, 0.25, 0.6, 0.12, 0.3);
  for (const x of [-0.55, 0.55]) L.push(tint(cap(0.018, 0.72), k, x, 1.12, 0.94, 1, 1, 1, -0.16));
  L.push(tint(cap(0.02, 0.5), s, 0, 1.0, 0.72, 1, 1, 1, 0, X9), tint(ball(0.09), '#f6eec8', 0, 0.78, 1.26, 1, 1, 0.5));
  for (const [x, z] of [
    [-0.56, -0.72],
    [0.56, -0.72],
    [0, 1.05],
  ])
    L.push(tint(new THREE.CylinderGeometry(0.23, 0.23, 0.13, 16), k, x, 0.23, z, 1, 1, 1, 0, X9));
  const m = fuse(L),
    w = new THREE.Mesh(new THREE.PlaneGeometry(1.06, 0.62), glassM);
  w.position.set(0, 1.2, 0.96);
  w.rotation.x = -0.16;
  m.add(w);
  g.add(m);
  m.lod = crowd(m, [
    seated(R, {
      f: false,
      ...DRIVER('#8c7a55'),
      x: 0,
      y: 0.42,
      z: 0.2,
      seat: 0.4,
      foot: 0.4,
      wheel: [0.21, 0.6, 0.455],
      lean: 0.02,
      open: 0.12,
    }),
  ]);
  return g;
}
function tumtum(R) {
  const w = '#eceae0',
    gr = '#2f7d4c',
    k = '#1b1e1f',
    s = '#3f474a',
    L = [],
    b = (c, x, h, z, a, t, d) => L.push(tint(blk(a, t, d), c, x, h + t / 2, z)),
    g = new THREE.Group();
  b(w, 0, 0.36, 0, 2, 0.22, 6.4);
  b(gr, 0, 0.56, 0, 2.03, 0.1, 6.42);
  for (const x of [-0.98, 0.98]) {
    b(w, x, 0.58, -1.3, 0.05, 0.34, 3.8);
    b(w, x, 0.58, 2.3, 0.05, 0.34, 1.6);
    for (const z of [-3.05, -1.45, 0.6, 1.55, 2.95]) b(gr, x, 0.6, z, 0.055, 1.78, 0.055);
    b(s, x, 1.34, -1.3, 0.03, 0.03, 3.5);
  }
  b(w, 0, 2.36, 0, 2.12, 0.1, 6.7);
  b(s, 0, 2.45, -0.4, 1.5, 0.07, 3.6);
  b(w, 0, 0.5, 3.12, 1.98, 0.62, 0.12);
  b(gr, 0, 1.08, 3.12, 1.98, 0.06, 0.14);
  b(w, 0, 2.18, 3.1, 1.98, 0.2, 0.08);
  b(k, 0, 1.08, 2.86, 1.8, 0.16, 0.4);
  L.push(tint(new THREE.TorusGeometry(0.19, 0.02, 8, 24), k, 0.45, 1.36, 2.66, 1, 1, 1, -0.9));
  b(w, 0, 0.5, -3.17, 1.98, 0.95, 0.08);
  b(s, 0, 1.5, -3.17, 1.98, 0.8, 0.04);
  b('#f2d24a', 0, 0.52, -3.23, 0.6, 0.16, 0.03);
  for (const x of [-0.72, 0.72]) {
    b('#b3281a', x, 0.8, -3.23, 0.26, 0.14, 0.04);
    L.push(tint(ball(0.13), '#f7f0d2', x, 0.86, 3.17, 1, 1, 0.4));
  }
  for (const z of [-2.35, -1.2, -0.05, 1.2, 2.35]) {
    b(s, z > 2 ? 0.45 : 0, 0.98, z, z > 2 ? 0.7 : 1.75, 0.12, 0.46);
    b(s, z > 2 ? 0.45 : 0, 1.1, z - 0.24, z > 2 ? 0.7 : 1.75, 0.46, 0.07);
    b(k, z > 2 ? 0.45 : 0, 0.58, z, z > 2 ? 0.5 : 1.4, 0.4, 0.36);
  }
  for (const z of [-2.1, 2.1])
    for (const x of [-0.88, 0.88])
      L.push(
        tint(new THREE.CylinderGeometry(0.33, 0.33, 0.2, 20), k, x, 0.33, z, 1, 1, 1, 0, X9),
        tint(new THREE.CylinderGeometry(0.17, 0.17, 0.215, 14), '#9aa0a2', x, 0.33, z, 1, 1, 1, 0, X9),
      );
  const m = fuse(L),
    q = new THREE.Mesh(new THREE.PlaneGeometry(1.9, 1.02), glassM);
  q.position.set(0, 1.67, 3.1);
  m.add(q);
  g.add(m);
  m.lod = crowd(
    m,
    [
      [0.46, 1.15],
      [0.46, -0.1],
      [-0.46, -1.25],
      [0.4, -2.4],
      [-0.4, 1.15],
    ]
      .map(([x, z], i) =>
        seated(R, {
          x,
          y: 0.58,
          z,
          seat: 0.52,
          foot: 0.4,
          turn: (R() - 0.5) * 0.16,
          look: (R() - 0.5) * 1.3,
          nod: i === 2 ? 0.4 : (R() - 0.3) * 0.15,
          k: R() * 0.69,
          still: 1,
        }),
      )
      .concat(
        seated(R, {
          f: false,
          ...DRIVER('#b4c6d6'),
          x: 0.45,
          y: 0.58,
          z: 2.27,
          seat: 0.52,
          foot: 0.36,
          wheel: [0.165, 0.83, 0.36],
          lean: -0.02,
        }),
      ),
  );
  return g;
}
const PHONE = tint(new THREE.BoxGeometry(0.072, 0.15, 0.009), '#101114');

// ---- a gearless scooter, the kind parked outside every department
function scootGeo(c, stand = 1) {
  const L = [],
    k = '#17181a',
    st = '#8d9295',
    V = (a) => new THREE.Vector3(...a),
    b = (c, x, y, z, w, h, d, rx = 0) => {
      const g = blk(w, h, d);
      rx && g.rotateX(rx);
      g.translate(x, y, z);
      L.push(tint(g, c));
    },
    el = (c, r, x, y, z, sx, sy, sz) => L.push(tint(ball(r), c, x, y, z, sx, sy, sz)),
    rod = (c, A, B, r, n = 8) => {
      const a = V(A),
        e = V(B),
        d = e.clone().sub(a),
        g = new THREE.CylinderGeometry(r, r, d.length(), n);
      g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()));
      g.translate((A[0] + B[0]) / 2, (A[1] + B[1]) / 2, (A[2] + B[2]) / 2);
      L.push(tint(g, c));
    };
  for (const z of [-0.6, 0.64]) {
    const t = new THREE.TorusGeometry(0.178, 0.05, 9, 24),
      h = new THREE.CylinderGeometry(0.135, 0.135, 0.066, 20),
      q = new THREE.CylinderGeometry(0.05, 0.05, 0.13, 12);
    t.rotateY(X9);
    h.rotateZ(X9);
    q.rotateZ(X9);
    for (const [g, c] of [
      [t, k],
      [h, st],
      [q, '#3a3d40'],
    ]) {
      g.translate(0, 0.228, z);
      L.push(tint(g, c));
    }
  }
  L.push(
    slab(
      [
        [-0.9, 0.58],
        [-0.93, 0.69],
        [-0.86, 0.765],
        [-0.2, 0.735],
        [-0.09, 0.66],
        [-0.1, 0.36],
        [-0.3, 0.3],
        [-0.44, 0.43],
        [-0.8, 0.48],
      ],
      0.34,
      c,
      0.075,
      3,
    ),
    slab(
      [
        [-0.16, 0.27],
        [-0.16, 0.325],
        [0.34, 0.325],
        [0.4, 0.3],
        [0.36, 0.27],
      ],
      0.35,
      k,
      0.02,
    ),
    slab(
      [
        [0.34, 0.3],
        [0.3, 0.6],
        [0.31, 0.9],
        [0.35, 0.97],
        [0.42, 0.95],
        [0.47, 0.78],
        [0.5, 0.52],
        [0.46, 0.32],
      ],
      0.4,
      c,
      0.06,
      3,
    ),
    slab(
      [
        [0.42, 0.45],
        [0.5, 0.505],
        [0.66, 0.51],
        [0.82, 0.43],
        [0.91, 0.3],
        [0.85, 0.32],
        [0.76, 0.42],
        [0.62, 0.462],
        [0.5, 0.44],
      ],
      0.15,
      c,
      0.035,
      3,
    ),
    slab(
      [
        [0.26, 0.98],
        [0.25, 1.04],
        [0.33, 1.09],
        [0.42, 1.06],
        [0.46, 0.99],
        [0.4, 0.93],
      ],
      0.24,
      c,
      0.06,
      3,
    ),
    slab(
      [
        [-0.84, 0.755],
        [-0.86, 0.8],
        [-0.76, 0.828],
        [-0.46, 0.815],
        [-0.3, 0.79],
        [-0.1, 0.785],
        [-0.06, 0.755],
        [-0.12, 0.735],
      ],
      0.27,
      k,
      0.055,
      3,
    ),
  );
  b('#2a2c2e', 0, 0.25, -0.4, 0.19, 0.17, 0.4);
  el('#23262a', 0.078, 0, 1.0, 0.462, 1.22, 0.84, 0.62);
  el('#f4efd8', 0.068, 0, 1.0, 0.482, 1.2, 0.8, 0.62);
  rod(st, [-0.31, 1.045, 0.27], [0.31, 1.045, 0.27], 0.012);
  for (const s of [-1, 1]) {
    rod(k, [s * 0.2, 1.045, 0.27], [s * 0.325, 1.045, 0.265], 0.019);
    rod(st, [s * 0.17, 1.04, 0.31], [s * 0.3, 1.035, 0.315], 0.006, 6);
    rod(st, [s * 0.055, 0.23, 0.64], [s * 0.045, 0.56, 0.49], 0.018);
    rod(st, [s * 0.2, 1.05, 0.28], [s * 0.27, 1.2, 0.25], 0.006, 6);
    el(k, 0.055, s * 0.28, 1.225, 0.245, 1.25, 0.85, 0.3);
    el('#b9c4c8', 0.048, s * 0.28, 1.225, 0.232, 1.2, 0.8, 0.12);
    rod(st, [s * 0.125, 0.76, -0.78], [s * 0.1, 0.835, -0.92], 0.01, 6);
    el('#e08420', 0.03, s * 0.125, 0.77, 0.505, 1.25, 0.75, 0.6);
    el('#d9771a', 0.024, s * 0.12, 0.665, -0.925, 1.2, 0.8, 0.6);
  }
  rod(st, [-0.1, 0.835, -0.92], [0.1, 0.835, -0.92], 0.01, 6);
  b('#a3190f', 0, 0.66, -0.922, 0.17, 0.065, 0.03);
  b('#e9e7dc', 0, 0.49, -0.895, 0.2, 0.11, 0.012, 0.22);
  b(k, 0, 0.38, -0.85, 0.15, 0.2, 0.02, 0.28);
  rod('#5c6164', [-0.15, 0.23, -0.3], [-0.175, 0.35, -0.86], 0.043, 12);
  if (stand) rod(k, [0.07, 0.2, -0.12], [0.17, 0.015, -0.05], 0.009, 6);
  return mergeGeometries(L);
}
const SG = {};
function scooterOf(c, mt = mat) {
  const m = new THREE.Mesh(SG[c] || (SG[c] = scootGeo(c, 0)), mt);
  m.castShadow = m.receiveShadow = true;
  const g = new THREE.Group();
  g.add(m);
  return { g, spin() {} };
}
// a whole cycle as one piece, for the racks
function cycleGeo() {
  const q = cycle('#ffffff'),
    L = [];
  q.g.updateMatrixWorld(true);
  q.g.traverse((m) => {
    if (!m.isMesh) return;
    const k = tint(m.geometry.clone(), '#' + m.material.color.getHexString());
    k.applyMatrix4(m.matrixWorld);
    L.push(k);
  });
  return mergeGeometries(L);
}
export const hue = (g, c) => {
  g = g.index ? g.toNonIndexed() : g;
  g.deleteAttribute('uv');
  const k = col(c),
    n = g.attributes.position.count,
    a = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) a.set([k.r, k.g, k.b], i * 3);
  g.setAttribute('color', new THREE.BufferAttribute(a, 3));
  return g;
};
export function slab(p, w, c, b = 0.05, round = 0) {
  let P = p.map((q) => new THREE.Vector2(...q));
  if (round) {
    const C = new THREE.CatmullRomCurve3(
      P.map((q) => new THREE.Vector3(q.x, q.y, 0)),
      true,
      'catmullrom',
      0.32,
    );
    P = C.getPoints(p.length * round)
      .slice(0, -1)
      .map((q) => new THREE.Vector2(q.x, q.y));
  }
  const s = new THREE.Shape(P);
  let g = new THREE.ExtrudeGeometry(s, {
    depth: w - 2 * b,
    bevelEnabled: true,
    bevelThickness: b,
    bevelSize: b * 0.8,
    bevelSegments: round ? 4 : 2,
    steps: 1,
  });
  if (round) g = toCreasedNormals(g, 0.8);
  g.translate(0, 0, -(w - 2 * b) / 2);
  g.rotateY(-Math.PI / 2);
  return hue(g, c);
}
export { lit, mat, mesh, tint, fuse, cap, ball, blk, X9, someone, seated, rideOf, scooterOf, scootGeo, cycleGeo, auto, tumtum, PHONE };
