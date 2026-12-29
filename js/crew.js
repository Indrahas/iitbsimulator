// The Mood Indigo guest list: five grown-up film stars who turn up when you type the code, and stay until you type it again.
import * as THREE from 'three';
import { ground, lakeAt, mobile } from './core.js';
import { floorAt, solidAt } from './inside.js';
import { person } from './bodies.js';
import { gait, watch, ss } from './motion.js';
import { over, stand, groove, heart, hail } from './moves.js';
import { lit, tint, fuse } from './cast.js';
import { each, gap, hit, movers } from './solid.js';
const { sin, cos, min, max, abs, hypot, atan2, PI } = Math,
  wrap = (a) => atan2(sin(a), cos(a)),
  GOLD = '#d9a441',
  BUN = [1.612, -0.112, 0, 0.041];
const LOOK = [
  // skin, hair, clothes, extras
  { sk: '#a97c5c', hair: 'Hlong', tall: 0.985, saree: ['#a80f22', '#7d0a19'], bindi: 1, ear: 1, bangle: 1 },
  { sk: '#9c6e50', hair: 'Hlong', tall: 1.0, top: ['#101114', 0], jean: '#2f4766', shades: 1, ear: 1 },
  { sk: '#b28560', hair: 'Hlong', tall: 0.97, kurti: ['#c2185b', 6], legs: '#f1e3c4', dup: '#e6a21a', ear: 1, bangle: 1 },
  { sk: '#8f6447', hair: 'Hbun', tall: 0.995, saree: ['#0b6e5a', '#12463c'], bindi: 1, ear: 1, bangle: 1 },
  { sk: '#a47754', hair: 'Hbraid', tall: 0.975, top: ['#e9e4d8', 0], jean: '#22314a', shades: 1, ear: 1 },
];
// corners of the mouth out and up, cheeks lifted, and the paint follows because it is keyed to the resting face
function smile(g) {
  const p = g.attributes.position.clone(),
    r = g.attributes.aR,
    I = g.attributes.aI,
    k = I.normalized ? 255 : 1;
  for (let i = 0; i < p.count; i++) {
    if (Math.round(I.getX(i) * k) !== 1 || r.getZ(i) < 0.035) continue;
    const x = r.getX(i),
      y = r.getY(i);
    if (y < 1.51 || y > 1.6) continue;
    const s = x < 0 ? -1 : 1,
      a = abs(x),
      b = (u, v, w) => Math.exp(-((a - u) ** 2 + (y - v) ** 2) / (w * w)),
      c = b(0.0225, 1.5478, 0.0105),
      h = b(0.036, 1.566, 0.016),
      m = b(0, 1.5478, 0.012);
    p.setXYZ(
      i,
      p.getX(i) + s * (0.0042 * c + 0.0016 * h),
      p.getY(i) + 0.0052 * c + 0.0034 * h - 0.0006 * m,
      p.getZ(i) - 0.0022 * c + 0.003 * h,
    );
  }
  p.needsUpdate = true;
  g.setAttribute('position', p);
}
export function makeCrew(scene, P) {
  let L = null,
    on = false,
    T = 0,
    still = 0,
    bye = 0,
    ax = 0,
    az = 0,
    near = false;
  const shine = lit({ roughness: 0.28, metalness: 0.55 }, { noShade: 1 }),
    dark = lit({ roughness: 0.08, metalness: 0.2 }),
    stuck = new Set();
  function build() {
    return LOOK.map((o, i) => {
      const parts = ['Fface', 'Farm'],
        pal = { 1: [o.sk, 1 + 64 + (o.bindi ? 2 : 0)], 4: ['#15100d', 0] };
      if (o.saree) {
        parts.push('Fsaree', 'Fwaist', 'Fskirt', 'Fpallu', 'Ffeet', 'Fslip');
        pal[2] = [o.saree[1], 0];
        pal[3] = [o.saree[0], 6];
        pal[9] = [o.saree[0], 9];
        pal[5] = ['#8a6a1c', 2];
      } else if (o.kurti) {
        parts.push('Fkurti', 'Fleggings', 'Fdupatta', 'Ffeet', 'Fslip');
        pal[2] = o.kurti;
        pal[3] = [o.legs, 2];
        pal[9] = [o.dup, 8];
        pal[5] = ['#8a6a1c', 2];
      } else {
        parts.push('Fftop', 'Fjeans', 'Fsnk', 'Fsnksole');
        pal[2] = o.top;
        pal[3] = [o.jean, 0];
        pal[5] = ['#efece4', 0];
      }
      pal[6] = '#e8e4da';
      parts.push(o.hair);
      if (o.shades) {
        parts.push('specs');
        pal[10] = '#0d0e10';
      }
      for (const k of [2, 3, 9]) if (pal[k]) pal[k] = [].concat(pal[k]).concat(0, 1).slice(0, 2).concat(1);
      const p = person({ f: true, parts, pal, tall: o.tall }),
        J = (n) => p.J[Object.keys(p.b).indexOf(n)],
        bits = {};
      p.seed = i * 1.7 + 0.4;
      smile(p.m[0].geometry);
      // jewellery: small pieces, joined into one mesh for each bone and material
      const pin = (b, g, c, m, x, y, z, q) => {
          const j = J(b),
            n = b + (m === dark ? 1 : 0);
          q && g.applyQuaternion(q);
          (bits[n] = bits[n] || { b, m, l: [] }).l.push(tint(g, c, x - j[0], y - j[1], z - j[2]));
        },
        big = (g, a, b, c) => g.scale(a, b, c);
      if (o.ear)
        for (const s of [-1, 1]) {
          pin('head', new THREE.SphereGeometry(0.0068, 10, 8), GOLD, shine, s * 0.0785, 1.566, 0.002);
          if (o.bangle) pin('head', new THREE.ConeGeometry(0.0105, 0.02, 12), GOLD, shine, s * 0.0785, 1.549, 0.002);
        }
      if (o.shades)
        for (const s of [-1, 1])
          pin('head', big(new THREE.SphereGeometry(0.024, 18, 12), 1.08, 0.92, 0.3), '#07080a', dark, s * 0.0335, 1.6065, 0.0835);
      if (o.hair === 'Hbun')
        for (let k = 0; k < 20; k++) {
          const a = (k / 20) * 6.283;
          pin(
            'head',
            new THREE.IcosahedronGeometry(0.0088, 1),
            k % 5 === 4 ? '#e08a1e' : '#f4f1e6',
            shine,
            cos(a) * BUN[3],
            BUN[0] + sin(a) * BUN[3],
            BUN[1],
          );
        }
      if (o.bangle)
        for (const s of ['L', 'R']) {
          const a = J('fa' + s),
            h = J('ha' + s),
            q = new THREE.Quaternion().setFromUnitVectors(
              new THREE.Vector3(0, 0, 1),
              new THREE.Vector3(h[0] - a[0], h[1] - a[1], h[2] - a[2]).normalize(),
            );
          for (const k of [0.8, 0.845, 0.89])
            pin(
              'fa' + s,
              new THREE.TorusGeometry(0.0335, 0.0032, 6, 22),
              k === 0.845 && o.kurti ? '#b01226' : GOLD,
              shine,
              a[0] + (h[0] - a[0]) * k,
              a[1] + (h[1] - a[1]) * k,
              a[2] + (h[2] - a[2]) * k,
              q,
            );
        }
      for (const n in bits) p.b[bits[n].b].add(fuse(bits[n].l, bits[n].m));
      p.g.traverse((q) => q.layers.set(1));
      p.g.visible = false;
      scene.add(p.g);
      return { p, i, g: p.g, x: 0, z: 0, yaw: 0, v: 0, k: 0, act: '', ta: 0, arr: false };
    });
  }
  // petals for the entrance
  const N = mobile ? 90 : 220,
    pg = new THREE.PlaneGeometry(0.05, 0.04, 2, 1),
    PM = lit({ side: THREE.DoubleSide, vertexColors: false, roughness: 0.7 }, { noShade: 1 });
  {
    const a = pg.attributes.position;
    for (let i = 0; i < a.count; i++) a.setZ(i, abs(a.getX(i)) * 0.35);
  }
  pg.computeVertexNormals();
  let pet = null;
  const pd = [],
    m4 = new THREE.Matrix4(),
    q4 = new THREE.Quaternion(),
    e3 = new THREE.Euler(),
    v3 = new THREE.Vector3(),
    s3 = new THREE.Vector3();
  let fall = 0;
  const shower = () => {
    if (!pet) {
      pet = new THREE.InstancedMesh(pg, PM, N);
      pet.frustumCulled = false;
      pet.layers.set(1);
      scene.add(pet);
      const c = new THREE.Color();
      for (let i = 0; i < N; i++) {
        pet.setColorAt(i, c.set(['#d3203c', '#f0941a', '#f5c02e', '#f3e8e0', '#c2185b'][i % 5]));
        pd.push({});
      }
    }
    for (const d of pd) {
      const a = Math.random() * 6.283,
        r = Math.sqrt(Math.random()) * 6;
      Object.assign(d, {
        x: ax + cos(a) * r,
        z: az + sin(a) * r,
        y: 3 + Math.random() * 9,
        s: 0.7 + Math.random() * 0.6,
        p: Math.random() * 6.28,
        g: 0,
      });
    }
    fall = 16;
    pet.visible = true;
  };
  const clear = (x, z, r = 0.4, y) => {
    for (let a = 0; a < 6.28; a += 1.05) {
      const X = x + cos(a) * r,
        Z = z + sin(a) * r;
      if (solidAt(X, Z, y) || (lakeAt(X, Z) && lakeAt(X, Z).lvl - ground(X, Z) > 0.4)) return false;
    }
    return true;
  };
  const seen = (x, z) => {
    for (let t = 0.05; t < 1; t += 0.05) if (!clear(P.x + (x - P.x) * t, P.z + (z - P.z) * t, 0.35, P.y)) return false;
    return true;
  };
  const C = {
    get on() {
      return on;
    },
    get far() {
      return !near;
    },
    get list() {
      return L || [];
    },
    call() {
      if (on) {
        on = false;
        bye = 14;
        for (const w of L) w.act = 'bye';
        return false;
      }
      L = L || build();
      on = true;
      bye = 0;
      T = 0;
      still = 9;
      // where to meet: right here, or the nearest dry ground if you are in the lake
      ax = P.x;
      az = P.z;
      near = true;
      if (!clear(ax, az, 0.4, P.wet || P.tree ? undefined : P.y)) {
        near = false;
        for (let r = 2; r < 700 && !near; r += 3)
          for (let a = 0; a < 6.28; a += 0.2) {
            const x = P.x + cos(a) * r,
              z = P.z + sin(a) * r;
            if (!lakeAt(x, z) && clear(x, z, 2.5) && ground(x, z) < ground(P.x, P.z) + 30) {
              ax = x;
              az = z;
              r = 1e4;
              break;
            }
          }
      }
      for (const w of L) {
        let b = null;
        for (let q = 0; q < 40 && !b; q++) {
          const a = P.cy + (w.i - 2) * 0.17 + (q % 2 ? 1 : -1) * Math.ceil(q / 2) * 0.16,
            r = near ? 11.5 + (w.i % 2) * 1.3 - (q > 20 ? 5 : 0) : 2 + q * 0.12,
            x = ax + sin(a) * r,
            z = az + cos(a) * r;
          if (clear(x, z, 0.4, near ? P.y : undefined) && (!near || seen(x, z))) b = [x, z];
        }
        b = b || [ax + (w.i - 2) * 0.9, az + 1.6];
        Object.assign(w, {
          x: b[0],
          z: b[1],
          y: near ? P.y : null,
          yaw: atan2(P.x - b[0], P.z - b[1]),
          v: 0,
          k: 0,
          act: '',
          arr: false,
          ta: 0,
        });
        w.p.mo = null;
        w.g.visible = true;
      }
      shower();
      return true;
    },
    track(track, body) {
      if (!L) return;
      for (const w of L)
        if (w.g.visible) {
          w.m = w.m || body(w, 'girl');
          track(w.m, w.g, w.v);
        }
    },
    tick(dt, t, cam, fight) {
      if (fall > 0) {
        fall -= dt;
        for (let i = 0; i < N; i++) {
          const d = pd[i],
            y0 = ground(d.x, d.z) + 0.19;
          let y = y0 + d.y;
          if (d.y > 0) {
            d.y -= d.s * dt;
            d.p += dt * 2.6;
            d.x += sin(d.p) * dt * 0.5;
            d.z += cos(d.p * 0.8) * dt * 0.4;
            y = y0 + max(0, d.y);
          }
          const k = min(1, fall / 2.5);
          e3.set(d.y > 0 ? d.p * 1.3 : 0, d.p * (d.y > 0 ? 0.9 : 0.0) + i, d.y > 0 ? sin(d.p) * 0.9 : 0);
          m4.compose(v3.set(d.x, y, d.z), q4.setFromEuler(e3), s3.setScalar(k));
          pet.setMatrixAt(i, m4);
        }
        pet.instanceMatrix.needsUpdate = true;
        if (fall <= 0) pet.visible = false;
      }
      if (!L || (!on && bye <= 0)) return;
      T += dt;
      if (!on) {
        bye -= dt;
        if (bye <= 0) {
          for (const w of L) w.g.visible = false;
          return;
        }
      }
      still = P.v > 0.4 ? 0 : still + dt;
      const land = !P.wet && !P.on?.K.wet && !P.tree && !P.air && P.g.visible,
        cx = land ? P.x : ax,
        cz = land ? P.z : az;
      if (land) {
        ax = P.x;
        az = P.z;
        near = true;
      }
      const show = T > 5 && T % 34 < 15 && still > 1; // every so often they do a number together
      if ((still > 1 && still - dt <= 1) || C.face == null) C.face = P.cy;
      const f = near ? C.face : atan2(P.x - ax, P.z - az);
      for (const w of L) {
        if (w.f) {
          const g = w.g;
          w.p.lod(false);
          fight.tick(w, dt, t, g.position.distanceTo(cam.position));
          w.x = g.position.x;
          w.y = g.position.y;
          w.z = g.position.z;
          w.yaw = g.rotation.y;
          w.k = 0;
          w.act = '';
          w.ta = 0.6;
          if (w.f) continue;
        }
        const p = w.p,
          i = w.i,
          gather = still > 1 || !land;
        let a = gather ? f + (i - 2) * (show ? 0.31 : 0.38) : P.yaw + PI + (i - 2) * 0.5,
          r = gather ? (show ? 3.5 : 2.5 + (i % 2) * 0.35) : 1.7 + (i % 2) * 0.8;
        if (!near) {
          a = f + (i - 2) * 0.9;
          r = 0.2 + abs(i - 2) * 0.9;
        }
        if (!on) {
          a = w.i * 1.26;
          r = 60;
        }
        let tx = cx + sin(a) * r,
          tz = cz + cos(a) * r;
        const dx = tx - w.x,
          dz = tz - w.z,
          d = hypot(dx, dz);
        if (on && d > 65 && land) {
          const b = P.yaw + PI + (i - 2) * 0.3;
          for (const q of [16, 12, 8]) {
            const x = P.x + sin(b) * q,
              z = P.z + cos(b) * q;
            if (clear(x, z, 0.4, P.y)) {
              w.x = x;
              w.z = z;
              w.y = P.y;
              p.mo = null;
              break;
            }
          }
        }
        const go = d > (w.v > 0.1 ? 0.16 : 0.55),
          want = go ? (d > 9 ? 5.2 : d > 4 && !gather ? 3.4 : min(1.55, 0.55 + d * 0.7)) : 0;
        w.v += (want - w.v) * min(1, dt * (want > w.v ? 3 : 6));
        if (w.v < 0.05) w.v = 0;
        const pd_ = atan2(P.x - w.x, P.z - w.z),
          yt = go ? atan2(dx, dz) : pd_,
          dy = wrap(yt - w.yaw);
        w.yaw += dy * min(1, dt * (go ? 6 : 3.2));
        if (w.v > 0) {
          const s = w.v * dt;
          for (const q of [0, 0.5, -0.5, 1, -1, 1.5, -1.5]) {
            const x = w.x + sin(w.yaw + q) * s * cos(q),
              z = w.z + cos(w.yaw + q) * s * cos(q);
            if (clear(x, z, 0.3, w.y)) {
              w.x = x;
              w.z = z;
              break;
            }
          }
        }
        each(
          w.x,
          w.z,
          (q) => {
            const g = gap(q, w.x, w.z) - 0.25;
            if (g < 0) {
              w.x -= hit.x * g;
              w.z -= hit.z * g;
            }
          },
          w.y,
        );
        for (const q of movers) {
          if (q.o === w || abs(q.y - w.y) > 1.7 || abs(q.x - w.x) > 5 || abs(q.z - w.z) > 5) continue;
          const g = gap(q, w.x, w.z) - 0.27;
          if (g < 0) {
            w.x -= hit.x * g * 0.5;
            w.z -= hit.z * g * 0.5;
          }
        }
        const y = floorAt(w.x, w.z, w.y ?? undefined);
        w.y = w.y == null || abs(w.y - y) > 2 ? y : w.y + (y - w.y) * min(1, dt * 12);
        w.g.position.set(w.x, w.y, w.z);
        w.g.rotation.y = w.yaw;
        const D_ = w.g.position.distanceTo(cam.position);
        w.g.visible = D_ < 300;
        p.lod(D_ > 22);
        if (D_ > 120) continue;
        const r_ = wrap(pd_ - w.yaw);
        watch(p, abs(r_) < 2.2 ? r_ : 0, (1.55 - (P.g.position.y + 1.55 - w.y)) * 0.2, dt);
        gait(p, w.x, w.y, w.z, w.yaw, dt, t, { lock: D_ < 40, floor: D_ < 40 ? (x, z) => floorAt(x, z, w.y, true) : null });
        // what to do once there
        const here = !go && w.v < 0.2 && abs(dy) < 0.6;
        w.ta -= dt;
        if (here && !w.arr) {
          w.arr = true;
          w.act = 'wave';
          w.ta = 3.4 + i * 0.2;
        }
        if (on && here && w.ta <= 0) {
          w.act = show ? 'dance' : ['hip', 'wave', 'sway', 'heart', 'hip', 'clap', 'sway'][Math.floor(Math.random() * 7)];
          w.ta = show ? 0.2 : 3 + Math.random() * 3.5;
        }
        if (show && w.act !== 'dance' && w.arr && w.act !== 'wave') w.ta = min(w.ta, 0.3);
        const wv = !here && T < 6 && w.v > 0.3;
        w.k += (((here && w.act) || wv ? 1 : 0) - w.k) * min(1, dt * (here || wv ? 4.5 : 7));
        if (w.act !== w.was) {
          w.was = w.act;
          w.k = min(w.k, 0.25);
        }
        const A = here ? w.act : wv ? 'hello' : w.last;
        if (here || wv) w.last = A;
        over(p, w.k, () => {
          const s = LOOK[i].saree || i % 2 ? 1 : -1;
          if (A === 'wave' || A === 'bye') stand(p, t + i, s, 1);
          else if (A === 'hip') stand(p, t + i, s, 0);
          else if (A === 'dance') groove(p, [0, 1, 3, 2][Math.floor(T / 4.4) % 4], T);
          else if (A === 'sway') groove(p, (i + Math.floor(t / 7)) % 2 ? 0 : 3, T + i * 0.55);
          else if (A === 'clap') groove(p, 2, T);
          else if (A === 'heart') heart(p, t + i);
          else if (A === 'hello') hail(p, !LOOK[i].saree && i % 2 ? 'L' : 'R', t + i * 0.6, 1, 0.45);
        });
      }
    },
  };
  return C;
}
