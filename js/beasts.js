// Campus wildlife. beast() returns a model and what it does over time.
import * as THREE from 'three';
import { D, ground, lampLit, lakeAt } from './core.js';
import { animal } from './bodies.js';
import { prowl, ss, mix, clamp } from './motion.js';
import { near } from './solid.js';
import { lit, tint, fuse, ball, X9 } from './cast.js';
// ---- animals. each returns its model and what it does over time
function flutter() {
  // Phalanta phalantha: tawny wings, dark spots, wavy margins
  const c = document.createElement('canvas');
  c.width = c.height = 256;
  const g = c.getContext('2d'),
    wing = (p, q) => {
      g.beginPath();
      g.moveTo(...p[0]);
      for (const b of p.slice(1)) g.bezierCurveTo(...b);
      g.closePath();
      const r = g.createRadialGradient(10, 130, 10, 10, 130, 240);
      r.addColorStop?.(0, '#a8590f');
      r.addColorStop(0, '#b5610f');
      r.addColorStop(0.55, '#e08a22');
      r.addColorStop(1, '#d87a1a');
      g.fillStyle = r;
      g.fill();
      g.save();
      g.clip();
      g.strokeStyle = '#1d120a';
      g.lineWidth = 13;
      g.stroke();
      g.lineWidth = 1.3;
      g.globalAlpha = 0.55;
      for (const [a, b] of q) {
        g.beginPath();
        g.moveTo(8, 130);
        g.quadraticCurveTo((8 + a) / 2, (130 + b) / 2 - 6, a, b);
        g.stroke();
      }
      g.globalAlpha = 1;
      g.restore();
    };
  const F = [
      [250, 22],
      [252, 60],
      [242, 96],
      [222, 128],
      [190, 146],
    ],
    H = [
      [196, 170],
      [192, 205],
      [160, 236],
      [118, 246],
      [76, 240],
    ];
  wing(
    [
      [6, 126],
      [60, 60, 170, 6, 240, 12],
      [262, 24, 250, 96, 214, 140],
      [170, 158, 70, 146, 6, 130],
    ],
    F,
  );
  wing(
    [
      [6, 134],
      [70, 140, 170, 140, 204, 166],
      [212, 214, 150, 256, 100, 250],
      [50, 246, 12, 190, 6, 138],
    ],
    H,
  );
  g.fillStyle = '#1d120a';
  for (const [x, y, r] of [
    [70, 96, 5],
    [96, 78, 6],
    [120, 102, 5],
    [140, 66, 6],
    [160, 92, 6],
    [176, 60, 6],
    [196, 86, 6],
    [206, 56, 5],
    [150, 122, 5],
    [184, 118, 6],
    [118, 128, 4],
    [214, 104, 5],
    [70, 166, 5],
    [98, 176, 6],
    [128, 168, 5],
    [150, 186, 6],
    [172, 180, 5],
    [120, 204, 6],
    [146, 214, 6],
    [92, 208, 5],
    [170, 206, 5],
    [78, 190, 4],
    [112, 228, 5],
  ]) {
    g.beginPath();
    g.arc(x, y, r, 0, 7);
    g.fill();
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  const w = new THREE.PlaneGeometry(0.095, 0.12);
  w.rotateX(-X9);
  w.translate(0.0475, 0, 0);
  const v = w.clone();
  v.scale(-1, 1, 1);
  v.index.array.reverse();
  const wm = lampLit(new THREE.MeshStandardMaterial({ map: t, alphaTest: 0.5, side: THREE.DoubleSide, roughness: 0.75 })),
    bm = lit({ roughness: 0.9 }),
    B = [
      tint(ball(1), '#3a2413', 0, 0, 0.006, 0.0062, 0.0062, 0.013),
      tint(ball(1), '#5b3a1c', 0, -0.001, -0.024, 0.0046, 0.0046, 0.024),
      tint(ball(1), '#1d120a', 0, 0.001, 0.022, 0.005, 0.005, 0.005),
    ];
  for (const s of [-1, 1]) {
    const a = new THREE.CylinderGeometry(0.0006, 0.0006, 0.036, 5);
    a.rotateX(1.0);
    a.rotateY(s * 0.35);
    B.push(tint(a, '#1d120a', s * 0.007, 0.012, 0.038));
  }
  return (R, x, z) => {
    const G = new THREE.Group(),
      L = new THREE.Mesh(v, wm),
      Rr = new THREE.Mesh(w, wm);
    L.castShadow = Rr.castShadow = true;
    G.add(L, Rr, fuse(B, bm));
    const o = R() * 50,
      r = 1.2 + R() * 2.6,
      h = 0.7 + R() * 1.1,
      px = { x: 0, z: 0 };
    return {
      g: G,
      tick(t) {
        const T = t + o,
          rest = ss(0.72, 0.8, Math.sin(T * 0.23)),
          q = T * 0.55,
          X = x + Math.sin(q) * r + Math.sin(q * 2.7 + 1) * 0.6 + Math.sin(q * 6.1) * 0.12,
          Z = z + Math.cos(q * 0.83) * r + Math.sin(q * 2.1) * 0.7;
        const k = 1 - rest;
        if (k > 0.02) {
          px.x += (X - px.x) * (px.x ? 0.1 * k : 1);
          px.z += (Z - px.z) * (px.z ? 0.1 * k : 1);
          G.rotation.y = Math.atan2(X - px.x, Z - px.z);
        }
        const gl = ss(0.2, 0.7, Math.sin(T * 2.3 + Math.sin(T * 0.9) * 2)),
          fl = k * (gl * (0.35 + Math.sin(T * 46) * 0.85) + (1 - gl) * 0.38) + rest * (0.75 + 0.55 * Math.sin(T * 1.7));
        G.position.set(px.x, ground(px.x, px.z) + 0.03 + k * (h + Math.sin(T * 2.1) * 0.25 + gl * Math.sin(T * 46) * 0.012), px.z);
        L.rotation.z = -fl;
        Rr.rotation.z = fl;
        G.rotation.x = -0.25 * k;
      },
    };
  };
}
let FL = null;
// walks a loop with pauses; the centre is somewhere clear of walls, trunks and water
function rounds(a, cx, cz, r, v, o) {
  const st = { a: o.a0 || 0, ph: 0, k: 0, y: o.y0 };
  return (t, dt) => {
    const go = a.hold ? 0 : ss(-0.25, 0.05, Math.sin(t * o.beat + 1.2)),
      s = v * st.k * dt;
    st.k += (go - st.k) * Math.min(1, dt * 2.2);
    st.a += s / r;
    st.ph += (s / o.stride) * Math.PI * 2;
    const w = 1 + 0.22 * Math.sin(st.a * 3 + 1),
      x = cx + Math.cos(st.a) * r * w,
      z = cz + Math.sin(st.a) * r * w * 0.8,
      e = 0.02,
      w2 = 1 + 0.22 * Math.sin((st.a + e) * 3 + 1),
      hx = cx + Math.cos(st.a + e) * r * w2 - x,
      hz = cz + Math.sin(st.a + e) * r * w2 * 0.8 - z,
      y = (st.y = st.y == null ? Math.atan2(hx, hz) : st.y + wrap(Math.atan2(hx, hz) - st.y) * Math.min(1, dt * (0.4 + 5 * st.k))),
      f = 0.35 * o.len,
      h1 = ground(x + Math.sin(y) * f, z + Math.cos(y) * f),
      h0 = ground(x - Math.sin(y) * f, z - Math.cos(y) * f);
    a.g.position.set(x, (h1 + h0) / 2, z);
    a.g.rotation.set(-Math.atan2(h1 - h0, 2 * f), y, 0, 'YXZ');
    prowl(a, st.ph, st.k, o);
    a.idle(t, st.k);
  };
}
const wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a));
// set down somewhere new: find a loop that starts right here and is clear, or just stand
const ring = (P, cx, cz, r) => {
  for (let q = 0; q < 6.28; q += 0.35) {
    const w = 1 + 0.22 * Math.sin(q * 3 + 1),
      x = cx + Math.cos(q) * r * w,
      z = cz + Math.sin(q) * r * w * 0.8;
    if (!P.room(x, z, 0.5) || near(x, z, 0.4)) return false;
  }
  return true;
};
const roams = (a, P, R0, v, o) => {
  a.settle = (x, z, yaw) => {
    let b = null;
    for (const r of [R0, R0 * 0.7, R0 * 0.45]) {
      for (let q = 0; q < 6.28; q += 0.39) {
        const w = (e) => 1 + 0.22 * Math.sin(e * 3 + 1),
          X = (e) => Math.cos(e) * r * w(e),
          Z = (e) => Math.sin(e) * r * w(e) * 0.8,
          cx = x - X(q),
          cz = z - Z(q);
        if (!ring(P, cx, cz, r)) continue;
        const s = Math.abs(wrap(Math.atan2(X(q + 0.02) - X(q), Z(q + 0.02) - Z(q)) - yaw));
        if (!b || s < b.s) b = { s, cx, cz, r, q };
      }
      if (b) break;
    }
    a.tick = b
      ? rounds(a, b.cx, b.cz, b.r, v, { ...o, a0: b.q, y0: yaw })
      : (t) => {
          prowl(a, 0, 0, o);
          a.idle(t, 0);
        };
  };
};
const wag = (b, t, A, f, b0 = 0) => {
  b.t0.rotation.z = Math.sin(t * f) * A * 0.5;
  b.t0.rotation.y = b0 + Math.sin(t * f) * A;
  b.t1.rotation.y = Math.sin(t * f - 0.7) * A * 0.8;
  b.t2.rotation.y = Math.sin(t * f - 1.4) * A * 0.8;
};
const flick = (b, t, s) => {
  const q = (x) => Math.pow(Math.max(0, Math.sin(x)), 24) * Math.sin(x * 9);
  b.EL && ((b.EL.rotation.z = 0.35 * q(t * 0.9 + s)), (b.ER.rotation.z = -0.35 * q(t * 0.77 + s + 2)));
};
export function beast(k, i, R, x, z, P, w, up) {
  const spot = (r, far) => {
      const [X, Z] = clear(r, far);
      return [X, Z];
    },
    clear = (r, far) => {
      for (let d = 0; d < far; d += 1.5)
        for (let a = 0; a < 6.28; a += 0.5) {
          const X = x + Math.cos(a) * d,
            Z = z + Math.sin(a) * d;
          let ok = 1;
          for (let q = 0; q < 6.28 && ok; q += 0.35)
            for (const e of [0.6, 1.3])
              if (
                !P.room(X + Math.cos(q) * r * e, Z + Math.sin(q) * r * e, 0.6) ||
                P.near(X + Math.cos(q) * r * e, Z + Math.sin(q) * r * e, 0.45)
              ) {
                ok = 0;
                break;
              }
          if (ok) return [X, Z, r];
        }
      return r > 1.2 ? clear(r * 0.7, far) : [x, z, 0.8];
    };
  if (k === 'butterfly') return (FL || (FL = flutter()))(R, x, z);
  if (k === 'cow') {
    const a = animal('cow', ['cow', 'coweye', 'cowhorn'], { 20: '#d8cdbd', 24: '#120b07', 26: '#4a4038' }),
      b = a.b;
    prowl(a, 0, 0);
    return Object.assign(a, {
      at: spot(1.5, 24),
      tick(t) {
        a.idle(t, 0);
      },
      settle() {
        prowl(a, 0, 0);
        b.root.rotation.set(0, 0, 0);
      },
      idle(t, k) {
        const g = a.rid ? 0 : (1 - k) * ss(-0.1, 0.35, Math.sin(t * 0.1 + 0.6)),
          ch = Math.sin(t * 5.2) * (1 - g * 0.4),
          sw = Math.pow(Math.max(0, Math.sin(t * 0.55)), 3);
        b.chest.rotation.x = 0.1 * g;
        b.neck.rotation.set(1.02 * g + 0.03 * Math.sin(t * 0.6), 0.18 * Math.sin(t * 0.21) * (1 - g * 0.5), 0);
        b.head.rotation.set(-0.1 * g + 0.02 * ch, 0.16 * Math.sin(t * 0.21 + 0.5) * (1 - g) + 0.012 * ch, 0.022 * ch);
        b.root.rotation.z = 0.008 * Math.sin(t * 0.9);
        b.t0.rotation.z = 0.55 * sw * Math.sin(t * 2.6);
        b.t1.rotation.z = 0.5 * sw * Math.sin(t * 2.6 - 0.6) + 0.04 * Math.sin(t);
        b.t2.rotation.z = 0.5 * sw * Math.sin(t * 2.6 - 1.2);
        flick(b, t, 0);
      },
    });
  }
  if (k === 'dog') {
    const c = [
      ['#8a5a36', 1],
      ['#c79a66', 0],
      ['#b07a48', 0],
    ][i];
    if (up) i = 2;
    const q = ['sit', 'lie', 'stand'][i],
      a = animal(q, i === 1 ? ['doglie', 'dognoselie'] : ['dog' + q, 'dogeye' + q, 'dognose' + q], { 21: c, 24: '#22120a', 25: '#141011' }),
      b = a.b;
    if (i === 2) {
      const o = { trot: 1, swing: 0.5, fold: 1.0, stride: 0.88, beat: 0.33, len: 0.6 },
        [X, Z, r] = up ? [x, z, 1] : clear(4.6, 26);
      a.idle = (t, k) => {
        const sn = (1 - k) * ss(0, 0.5, Math.sin(t * 0.9));
        b.neck.rotation.set(0.85 * sn + 0.06 * k, 0.25 * Math.sin(t * 0.8) * (1 - k), 0);
        b.head.rotation.set(-0.2 * sn, 0.3 * Math.sin(t * 0.8 + 0.4) * (1 - k) * (1 - sn), 0);
        wag(b, t, 0.22 + 0.2 * (1 - k), 7);
        flick(b, t, 1);
      };
      roams(a, P, 4.6, 1.7, o);
      return Object.assign(a, { tick: rounds(a, X, Z, r, 1.7, o), roam: 1 });
    }
    return Object.assign(a, {
      at: spot(0.7, 9),
      low: 1,
      tick(t) {
        const br = Math.sin(t * (i ? 1.5 : 3.2));
        if (i) {
          b.chest.rotation.x = 0.01 * br;
          b.root.scale.set(1 + 0.018 * br, 1 + 0.022 * br, 1);
          b.t2.rotation.y = 0.12 * Math.pow(Math.max(0, Math.sin(t * 0.4)), 9) * Math.sin(t * 9);
          flick(b, t, 3);
        } else {
          const d = Math.atan2(P.x - a.g.position.x, P.z - a.g.position.z) - a.g.rotation.y,
            near = Math.hypot(P.x - a.g.position.x, P.z - a.g.position.z) < 9,
            y = near
              ? Math.max(-0.9, Math.min(0.9, Math.atan2(Math.sin(d), Math.cos(d))))
              : 0.55 * Math.sin(t * 0.37) + 0.25 * Math.sin(t * 0.9);
          a.yw = (a.yw || 0) + (y - (a.yw || 0)) * 0.05;
          b.chest.rotation.x = 0.006 * br;
          b.neck.rotation.set(0, a.yw * 0.4, 0);
          b.head.rotation.set(0.05 * Math.sin(t * 0.5), a.yw * 0.6, 0.1 * Math.sin(t * 0.23));
          wag(b, t, near ? 0.5 : 0.1, near ? 9 : 3);
          flick(b, t, 2);
        }
      },
    });
  }
  if (k === 'leopard') {
    const a = animal('leo', ['leo', 'leoeye', 'leonose'], { 22: '#c98d45', 24: ['#a8903c', 1], 25: '#6a3a32' }),
      [X, Z, r] = clear(5, 14),
      b = a.b,
      o = { swing: 0.4, fold: 0.8, stride: 1.02, beat: 0.16, len: 1 };
    a.idle = (t, k) => {
      b.neck.rotation.set(0.16 * k, 0.34 * Math.sin(t * 0.42) * (1 - k), 0);
      b.head.rotation.set(-0.12 * k, 0.42 * Math.sin(t * 0.42 + 0.5) * (1 - k) + 0.08 * Math.sin(t * 0.5), 0);
      b.t0.rotation.set(0.1 * Math.sin(t * 0.7), 0.2 * Math.sin(t * 0.9), 0);
      b.t1.rotation.set(0, 0.28 * Math.sin(t * 0.9 - 0.8), 0);
      b.t2.rotation.set(-0.25 + 0.25 * Math.sin(t * 0.8), 0.4 * Math.sin(t * 0.9 - 1.6), 0);
      flick(b, t, 4);
    };
    roams(a, P, 5, 0.72, o);
    return Object.assign(a, { tick: rounds(a, X, Z, r, 0.72, o), roam: 1 });
  }
  const a = animal('croc', ['croc', 'croceye'], { 23: '#5c5a3e', 24: ['#8a7a2c', 2] }),
    b = a.b,
    h = { x: w.x, z: w.z, y: R() * 6.28 },
    turn = (t) => (1 - ss(-0.25, 0.25, Math.cos(t * 0.11))) * Math.PI;
  return Object.assign(a, {
    settle(x, z, yaw) {
      const t = a.t || 0;
      h.y = yaw - turn(t);
      h.x = x - Math.sin(h.y) * Math.sin(t * 0.11) * 3;
      h.z = z - Math.cos(h.y) * Math.sin(t * 0.11) * 3;
    },
    tick(t) {
      a.t = t;
      const s = Math.sin(t * 0.11),
        mv = Math.abs(Math.cos(t * 0.11)),
        g = a.g,
        sk = ss(0.5, 0.95, Math.sin(t * 0.13 + 2));
      g.position.set(
        h.x + Math.sin(h.y) * s * 3,
        (w.lakeY ?? 0) + 0.012 - 0.075 * sk + Math.sin(t * 0.8) * 0.01,
        h.z + Math.cos(h.y) * s * 3,
      );
      g.rotation.y = h.y + turn(t);
      for (let i = 0; i < 3; i++) b['t' + i].rotation.y = Math.sin(t * 1.7 - i * 0.8) * (0.05 + 0.13 * mv);
      b.chest.rotation.y = 0.03 * Math.sin(t * 1.7 + 0.8);
      b.head.rotation.y = -0.04 * Math.sin(t * 1.7 + 0.8);
    },
  });
}
export const WILD = [
  { k: 'cow', n: 'Campus cow', t: 'Cows wander through campus with total right of way.', x: 246, z: -38 },
  { k: 'dog', n: 'Resident dogs', t: 'Every hostel has its regulars.', x: -262, z: -168, c: 3 },
  { k: 'leopard', n: 'Leopard', t: 'Sanjay Gandhi National Park is next door, and leopards do stray in now and then.', hill: 1 },
  { k: 'croc', n: 'Mugger crocodile', t: 'Muggers do get sighted around campus. This one lets you ride it.', lake: 1 },
  { k: 'butterfly', n: 'Common leopard butterfly', t: 'Photographed on Sameer Hill. The other leopard on campus.', fly: 1, c: 7 },
];

// carrying somebody: legs keep time with the speed, from an amble to a gallop. Returns how far the back has moved up or down
const LEG = {
  cow: { L: 0.95, w: 0.42, s: 0.6, run: 3.1, at: 2.3 },
  dog: { L: 0.44, w: 0.44, s: 0.7, run: 1.9, at: 3 },
  leopard: { L: 0.57, w: 0.46, s: 0.74, run: 3.6, at: 3.6 },
};
export function canter(a, k, v, dt, t, yaw, lean) {
  const b = a.b;
  if (k === 'croc') {
    const m = Math.min(1, v / 2.5);
    a.t = t;
    a.ph = (a.ph || 0) + dt * (1.7 + v * 1.5);
    for (let i = 0; i < 3; i++) b['t' + i].rotation.y = Math.sin(a.ph - i * 0.8) * (0.06 + 0.3 * m);
    b.root.rotation.set(0, 0.05 * m * Math.sin(a.ph + 0.9), 0);
    b.chest.rotation.y = 0.07 * m * Math.sin(a.ph + 1.2);
    b.head.rotation.set(-0.04, -0.08 * m * Math.sin(a.ph + 1.2) - lean * 0.6, 0);
    for (const [i, l] of ['FL', 'FR', 'BL', 'BR'].entries())
      b[l + '0'].rotation.y = (i & 1 ? 1 : -1) * (0.25 + 0.35 * m * Math.sin(a.ph * 1.2 + i * 2.2));
    return 0.012 * Math.sin(t * 1.7);
  }
  const g = LEG[k],
    q = ss(g.at, g.at * 1.9, v),
    st = mix((2 * g.w * g.L) / 0.64, g.run, q),
    T = (a.ph = (a.ph || 0) + ((v * dt) / st) * 6.2832);
  a.k = (a.k || 0) + ((v > 0.12 ? 1 : 0) - (a.k || 0)) * Math.min(1, dt * 6);
  prowl(a, T, a.k, { swing: mix(g.w * Math.min(1, 0.45 + v * 0.4), g.s, q), fold: mix(0.75, 1.15, q), trot: q });
  a.idle(t, a.k);
  b.root.rotation.x = 0.085 * q * Math.sin(T + 0.6);
  b.root.position.y += 0.05 * q * Math.abs(Math.sin(T)) * g.L;
  b.chest.rotation.x -= 0.07 * q * Math.sin(T + 0.6);
  b.neck.rotation.y -= lean * 0.5;
  b.neck.rotation.x += 0.05 * q * Math.sin(T);
  return b.root.position.y - a.J[0][1];
}
