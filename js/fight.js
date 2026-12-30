// Fights. You throw the punches, and the people you hit decide what to do about it: reel, go down, get up, run away or hit back.
import * as THREE from 'three';
import { ground, buildingAt, lakeAt, calm } from './core.js';
import { gait, watch, phone, ss, mix, clamp } from './motion.js';
import { over } from './moves.js';
import { shuffle, fists, reel, floored, squat, flat, REACH, LAND, FALL, UP } from './fists.js';
import { onRoad } from './world.js';
import { each, gap, hit, movers } from './solid.js';
import { solidAt, floorAt, inPlace } from './inside.js';
const { sin, cos, min, max, abs, hypot, atan2, PI, exp, random } = Math,
  wrap = (a) => atan2(sin(a), cos(a)),
  V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const HURT = [1, 1.15, 1.15, 3, 3],
  PUSH = [1.3, 1.7, 1.5, 2.9, 3.4],
  SWING = 0.46,
  REEL = 0.62,
  YOU = 5; // damage, shove in m/s, seconds for one punch, seconds of reeling, how much you can take
const COMBO = [0, 1, 3, 0, 1, 2];
const free = (x, z, y) => {
    if (solidAt(x, z, y)) return false;
    const w = lakeAt(x, z);
    return !w || w.lvl - ground(x, z) < 0.35;
  },
  clear = (x, z, y, r = 0.34) => {
    for (let a = 0; a < 6.28; a += 1.05) if (!free(x + cos(a) * r, z + sin(a) * r, y)) return false;
    return free(x, z, y);
  };
const gnd = (o, x, z, foot) => (inPlace(x, z) ? floorAt(x, z, o.g.position.y, foot) : ground(x, z) + (o.lift ?? 0.17));
export function makeFight(scene, P, life, parked) {
  const T = V(),
    pp = P.pp,
    Y = {
      n: -1,
      u: 0,
      o: null,
      c: 0,
      since: 9,
      gd: 0,
      k: 0,
      run: 0,
      rn: 0,
      rt: 9,
      rk: 0,
      vx: 0,
      vz: 0,
      hp: YOU,
      heal: 0,
      next: false,
      stop: 0,
      near: null,
    };
  let time = 0;
  // ---- comic words and stars
  const WORDS = ['DHISHOOM!', 'DHISHUM!', 'PHATAAK!', 'DHADAAM!', 'DHAAD!', 'BHAAD!'],
    INK = ['#ffd21f', '#ff7a1a', '#ffffff', '#ff4a2a', '#ffd21f', '#59d0ff'];
  let pops = null;
  const live = [];
  function card(i) {
    const c = document.createElement('canvas');
    c.width = 512;
    c.height = 320;
    const g = c.getContext('2d'),
      n = 17;
    g.translate(256, 160);
    g.rotate(-0.1);
    const burst = (a, b, o) => {
      g.beginPath();
      for (let k = 0; k < n * 2; k++) {
        const q = (k / n) * PI,
          r = k % 2 ? o : 1 + 0.1 * sin(k * 2.7 + i);
        g[k ? 'lineTo' : 'moveTo'](cos(q) * a * r, sin(q) * b * r);
      }
      g.closePath();
    };
    burst(228, 140, 0.74);
    g.fillStyle = '#16110c';
    g.fill();
    burst(214, 128, 0.74);
    g.fillStyle = INK[i];
    g.fill();
    let z = 92;
    g.font = `800 ${z}px "Baloo 2",Impact,sans-serif`;
    while (g.measureText(WORDS[i]).width > 318) g.font = `800 ${--z}px "Baloo 2",Impact,sans-serif`;
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.lineJoin = 'round';
    g.lineWidth = 16;
    g.strokeStyle = '#16110c';
    g.strokeText(WORDS[i], 0, 8);
    g.fillStyle = INK[i] === '#ffffff' ? '#ff3b20' : '#fffdf4';
    g.fillText(WORDS[i], 0, 8);
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    return new THREE.SpriteMaterial({ map: t, transparent: true, depthTest: false, depthWrite: false, fog: false, toneMapped: false });
  }
  function pop(x, y, z, big) {
    if (!pops) {
      pops = WORDS.map((_, i) => {
        const s = new THREE.Sprite(card(i));
        s.layers.set(1);
        s.visible = false;
        s.renderOrder = 50;
        scene.add(s);
        return s;
      });
    }
    const idle = pops.map((s, i) => i).filter((i) => !pops[i].visible && (i === 3) === !!big);
    const i = idle.length ? idle[(random() * idle.length) | 0] : big ? 3 : 0,
      s = pops[i];
    s.visible = true;
    s.position.set(x, y, z);
    const e = live.find((e) => e.s === s) || live[live.push({ s }) - 1];
    e.t = 0;
    e.y = y;
    e.b = big ? 1.2 : 0.8;
    for (const q of live) if (q !== e) q.t = max(q.t, 0.6);
  }
  const star = (() => {
    const s = new THREE.Shape();
    for (let k = 0; k < 10; k++) {
      const a = (k / 10) * PI * 2 + PI / 2,
        r = k % 2 ? 0.026 : 0.058;
      s[k ? 'lineTo' : 'moveTo'](cos(a) * r, sin(a) * r);
    }
    s.closePath();
    return s;
  })();
  let stars = null,
    sn = 0;
  const m4 = new THREE.Matrix4(),
    sq = new THREE.Quaternion(),
    se = new THREE.Euler(),
    s3 = V();
  function ring(p, k) {
    if (!stars) {
      stars = new THREE.InstancedMesh(
        new THREE.ShapeGeometry(star).scale(1.35, 1.35, 1),
        new THREE.MeshBasicMaterial({ color: '#ffc81e', side: THREE.DoubleSide, fog: false }),
        30,
      );
      stars.frustumCulled = false;
      stars.layers.set(1);
      scene.add(stars);
    }
    if (sn > 25) return;
    p.b.head.getWorldPosition(T);
    for (let i = 0; i < 5; i++) {
      const a = time * 4.2 + i * 1.2566;
      m4.compose(
        s3.set(T.x + cos(a) * 0.24, T.y + 0.22 + 0.03 * sin(a * 2 + time * 3), T.z + sin(a) * 0.24),
        sq.setFromEuler(se.set(0, -a + time * 2, 0)),
        V(k, k, k),
      );
      stars.setMatrixAt(sn++, m4);
    }
  }
  // ---- everyone else. o is an agent or a guest: {g: group, p: body}
  const cut = (o, st, ms = 0.13) => {
      const f = o.f;
      f.b.forEach((b, i) => f.q[i].copy(b.quaternion));
      f.h.copy(o.p.b.hips.position);
      f.fd = f.FD = ms;
      f.st = st;
      f.T = 0;
    },
    melt = (o, dt) => {
      const f = o.f;
      if (f.fd <= 0) return;
      f.fd -= dt;
      const k = ss(0, 1, 1 - f.fd / f.FD);
      f.b.forEach((b, i) => b.quaternion.copy(f.q[i].slerp(b.quaternion, k)));
      o.p.b.hips.position.lerpVectors(f.h, o.p.b.hips.position, k);
    };
  const take = (o) => {
    if (o.f) return o.f;
    const b = Object.values(o.p.b);
    o.f = {
      b,
      q: b.map(() => new THREE.Quaternion()),
      h: V(),
      fd: 0,
      st: '',
      T: 0,
      t0: 0,
      hp: 3,
      downs: 0,
      v: 0,
      cd: 0,
      low: 0,
      dx: 0,
      dz: 0,
      sink: 0,
      yaw: o.g.rotation.y,
      brave: (o.path === undefined && (!o.home || o.law || random() < 0.6)) || random() < 0.55,
      bag: !!o.p.o.parts.includes('pack'),
    };
    if (o.p.ph) {
      o.p.ph.visible = false;
      o.p.ph = null;
    }
    o.gawk = null;
    o.g.rotation.order = 'YXZ';
    ring_.add(o);
    return o.f;
  };
  const ring_ = new Set(),
    drop = (o) => {
      ring_.delete(o);
      o.f = null;
      o.g.rotation.x = 0;
    }; // back to their own life
  function shove(o, dx, dz, thru) {
    const g = o.g.position;
    let x = g.x + dx,
      z = g.z + dz;
    const out = (q, k) => {
      const d = gap(q, x, z) - 0.26;
      if (d < 0) {
        x -= hit.x * d * k;
        z -= hit.z * d * k;
      }
    };
    if (!thru) each(x, z, (q) => out(q, 1), g.y);
    for (const q of movers)
      if (q.o !== o && !(abs(q.y - g.y) > 1.7) && !(thru && q.o === P) && abs(q.x - x) < 5 && abs(q.z - z) < 5) out(q, 0.6);
    const y = g.y;
    if (clear(x, z, y) || (!clear(g.x, g.z, y) && free(x, z, y))) {
      g.x = x;
      g.z = z;
    } else if (clear(x, g.z, y)) g.x = x;
    else if (clear(g.x, z, y)) g.z = z;
  }
  // the place on their route where they left it
  const spot = (o) => {
    if (o.home) return [o.home.x, o.home.z, 0, 1];
    const a = o.path?.[o.seg],
      b = o.path?.[o.seg + 1];
    if (!a || !b) return null;
    const l = hypot(b[0] - a[0], b[1] - a[1]) || 0.01,
      t = min(1, o.s / l),
      sd = o.side + o.off;
    return [
      a[0] + (b[0] - a[0]) * t + ((b[1] - a[1]) / l) * sd,
      a[1] + (b[1] - a[1]) * t - ((b[0] - a[0]) / l) * sd,
      (b[0] - a[0]) / l,
      (b[1] - a[1]) / l,
    ];
  };
  function turnBack(o) {
    const q = o.path,
      i = o.seg,
      l = hypot(q[i + 1][0] - q[i][0], q[i + 1][1] - q[i][1]);
    if (i < 1 && o.s < 8) return;
    o.path = q.slice(0, i + 2).reverse();
    o.seg = 0;
    o.s = max(0, l - o.s);
    const n = graphN().indexOf(q[0]);
    if (n >= 0) o.at = n;
  }
  const graphN = () => life.nodes;
  function run(o, x, z, s = 7) {
    if (o.home && o.f) {
      cut(o, 'back', 0.3);
      return;
    }
    if (o.path === undefined || o.cyc || o.sc) return drop(o);
    const g = o.g.position,
      q = spot(o);
    if (q && (g.x - x) * q[2] + (g.z - z) * q[3] < 0) turnBack(o);
    o.f && drop(o);
    o.sp0 ??= o.sp;
    o.sp = 4.7 + random() * 0.9;
    o.rush = s;
    o.back = true;
    o.wait = 0;
    o.fear = { x, z };
    o.v = max(o.v, 2);
  }
  function resume(o) {
    const q = spot(o);
    drop(o);
    o.wait = 0;
    o.v = 0;
    if (q) o.back = true;
  }
  const out = () => !P.g.visible || P.on || P.tree || P.air || P.wet || P.ko;
  function next(o) {
    const f = o.f,
      g = o.g.position,
      d = hypot(P.x - g.x, P.z - g.z);
    if (o.path === undefined ? f.downs > (o.law ? 2 : 1) : !f.brave || f.downs > 1) {
      run(o, P.x, P.z);
      return;
    }
    if (out() || d > 14) {
      cut(o, 'back', 0.3);
      return;
    }
    cut(o, 'square', 0.16);
    f.cd = 0.35 + random() * 0.5;
    f.t0 = 0;
  }
  // x, z: which way the punch was going
  function F_hit(o, n, x, z) {
    if (o.prof) return false;
    const g = o.g.position;
    let thru = 0;
    if (o.cyc || o.sc) {
      const k = o.cyc ? 'cycle' : 'scooter',
        y = o.g.rotation.y,
        X = g.x,
        Z = g.z,
        s = x * cos(y) - z * sin(y) > 0 ? 1 : -1;
      life.borrow(o);
      parked[k].add(X, Z, y, new THREE.Color(o.color));
      x = cos(y) * s;
      z = -sin(y) * s;
      o.g.position.set(X + x * 0.38, ground(X, Z) + 0.17, Z + z * 0.38);
      o.g.rotation.y = y;
      thru = 1;
    }
    const f = take(o),
      big = n > 2 || thru || (f.hp -= HURT[n]) <= 0;
    f.thru = thru;
    f.dx = x;
    f.dz = z;
    f.v = big ? (thru ? 2.3 : PUSH[n > 2 ? n : 1] * 1.05) : PUSH[n];
    f.n = n;
    f.yaw = atan2(-x, -z);
    if (big) {
      f.downs++;
      f.hp = 3;
      f.L = 1.1 + random() * 1.1;
      f.landed = false;
      cut(o, 'fall', 0.1);
    } else cut(o, 'reel', 0.05);
    for (const a of life.agents) {
      if (a === o || a.f || !a.p || a.cyc || a.sc || !a.path || a.rush > 0) continue;
      const p = a.g.position,
        d = hypot(p.x - g.x, p.z - g.z);
      if (d > 13) continue;
      if (d < 7 && !a.gawk && random() < 0.16) run(a, g.x, g.z, 4 + random() * 2);
      else {
        a.gawk = o.g.position;
        a.wait = max(a.wait || 0, 2.6 + random() * 2.6);
      }
    }
    life.folk?.alarm(o, g.x, g.z);
    if (o.book || p_(o)) letGo(o);
    return big;
  }
  const p_ = (o) => o.p.book || o.p.way,
    letGo = (o) => {
      const p = o.p;
      if (p.book) p.book.visible = false;
      p.way = '';
    }; // whatever they carried is gone
  // somebody in uniform saw it and is coming over
  const summon = (o) => {
    if (o.f) return;
    take(o);
    o.f.brave = true;
    o.f.cd = 0.8;
    cut(o, 'square', 0.25);
  };
  const chin = (o, k = 1) => {
    const g = o.g;
    return V(g.position.x, g.position.y + 1.56 * k * g.scale.x, g.position.z);
  };
  function tick(o, dt, t, D) {
    const f = o.f,
      p = o.p,
      g = o.g.position;
    f.T += dt;
    const dx = P.x - g.x,
      dz = P.z - g.z,
      d = hypot(dx, dz) || 0.01,
      to = atan2(dx, dz);
    let yw = f.yaw,
      tk = 8,
      flo = 0;
    const lift = o.lift ?? 0.17,
      away = abs(P.y - g.y) > 1.8,
      fl = (x, z) => gnd(o, x, z, true),
      base = (st) => shuffle(p, g.x, g.y, g.z, o.g.rotation.y, dt, { floor: fl, st });
    if (D > 150 || !f.st) {
      resume(o);
      return;
    }
    const S = f.st;
    if (S === 'reel') {
      f.v *= exp(-dt * 4.2);
      shove(o, f.dx * f.v * dt, f.dz * f.v * dt);
      tk = 11;
    } else if (S === 'fall') {
      f.v *= exp(-dt * (f.T < FALL ? 1.1 : 8));
      if (f.v > 0.05) shove(o, f.dx * f.v * dt, f.dz * f.v * dt, f.thru);
      tk = f.T < FALL ? 13 : 0;
    } else if (S === 'square' || S === 'swing') {
      yw = to;
      tk = 7;
      f.t0 += dt;
      f.cd -= dt;
      let v = 0;
      if (S === 'square') {
        if (out() || away || d > (o.law ? 36 : 9) || f.t0 > (o.law ? 24 : 13)) {
          cut(o, 'back', 0.3);
          return tick(o, 0, t, D);
        }
        let turn = true;
        for (const q of ring_) if (q !== o && (q.f.st === 'square' || q.f.st === 'swing') && q.f.d < d) turn = false;
        const w = turn ? 0.98 : 1.95;
        f.d = d;
        v = d > w + 1.3 ? (o.law && d > 4 ? 4.6 : 3.1) : d > w ? 1.25 : d < w - 0.32 ? -0.9 : 0;
        if (turn && d < 1.1 && f.cd < 0 && abs(wrap(to - o.g.rotation.y)) < 0.5 && Y.rt > 0.25) {
          f.n = [0, 1, 1, 2, 0, 3][(random() * 6) | 0];
          f.done = false;
          cut(o, 'swing', 0.05);
        }
      } else {
        v = clamp((d - REACH[f.n]) * 7, -1.5, 2.4) * (f.T < SWING * LAND ? 1 : 0);
        if (!f.done && f.T >= SWING * LAND) {
          f.done = true;
          if (d < 1.16 && !away && !out() && abs(wrap(to - o.g.rotation.y)) < 0.7) hurt(f.n, dx / d, dz / d);
        }
        if (f.T >= SWING) {
          cut(o, 'square', 0.1);
          f.cd = random() < 0.32 ? 0.04 : 0.55 + random() * 0.95;
          f.t0 += 0.5;
        }
      }
      f.v += (v - f.v) * min(1, dt * 9);
      if (abs(f.v) > 0.03) shove(o, sin(to) * f.v * dt, cos(to) * f.v * dt);
    } else if (S === 'back') {
      const q = spot(o),
        bx = q ? q[0] - g.x : 0,
        bz = q ? q[1] - g.z : 0,
        l = hypot(bx, bz);
      if (!q || l < 0.75 || f.T > 14 || f.slow > 1.6) {
        resume(o);
        o.p.mo && (o.v = min(1.2, f.v));
        return;
      }
      yw = atan2(bx, bz) + (f.dodge || 0);
      tk = 4.5;
      f.v += ((f.T < 0.5 ? 0 : 1.55) - f.v) * min(1, dt * 4);
      const x0 = g.x,
        z0 = g.z,
        y = o.g.rotation.y;
      if (f.v > 0.02) shove(o, sin(y) * f.v * dt, cos(y) * f.v * dt);
      const m = hypot(g.x - x0, g.z - z0);
      if (dt > 0 && f.v > 0.6 && m < f.v * dt * 0.45) {
        f.slow = (f.slow || 0) + dt;
        f.dodge = (f.dodge || 0) + dt * 2.2;
      } else f.dodge = (f.dodge || 0) * exp(-dt * 1.2);
    }
    {
      const y = wrap(yw - o.g.rotation.y);
      o.g.rotation.y += tk ? y * min(1, dt * tk) : 0;
    }
    if (S === 'fall') {
      flo = flat(f.T, f.L);
      const s = sin(o.g.rotation.y),
        c = cos(o.g.rotation.y),
        lawn = inPlace(g.x, g.z) || onRoad(g.x - s * 0.5, g.z - c * 0.5, -1, 0.3) ? 0 : max(0, lift - 0.04);
      f.sink += (lawn - f.sink) * min(1, dt * 5);
      o.g.rotation.x = inPlace(g.x, g.z)
        ? 0
        : -atan2(ground(g.x + s * 0.4, g.z + c * 0.4) - ground(g.x - s * 1.1, g.z - c * 1.1), 1.5) * flo;
    } else {
      o.g.rotation.x = 0;
      f.sink = 0;
    }
    f.low = flo;
    const gy = gnd(o, g.x, g.z) - f.sink * flo;
    g.y += (gy - g.y) * min(1, dt * 12);
    o.v = S === 'back' ? f.v : 0;
    if (S === 'reel') {
      base(0.7);
      reel(p, { u: min(1, f.T / REEL), n: f.n });
      melt(o, dt);
      if (f.T >= REEL) next(o);
    } else if (S === 'fall') {
      const up = UP(f.L);
      if (f.T < up) floored(p, f.T, f.L, t, f.bag);
      else {
        if (!f.landed) {
          f.landed = true;
          p.mo = null;
        }
        base(0.5);
        over(p, 1 - ss(0, 0.55, f.T - up), () => squat(p));
      }
      melt(o, dt);
      if (f.T > FALL + 0.15 && f.T < up - 0.5) ring(p, min(1, (f.T - FALL - 0.15) * 4) * min(1, (up - 0.5 - f.T) * 3));
      if (f.T > up + 0.55) next(o);
    } else if (S === 'back') {
      watch(p, wrap(to - o.g.rotation.y) * (sin(t * 1.1 + p.seed) > 0.55 && d < 16 ? 1 : 0), 0, dt);
      gait(p, g.x, g.y, g.z, o.g.rotation.y, dt, t, { floor: fl });
      melt(o, dt);
    } else {
      const go = f.v > 1.7;
      if (go) {
        watch(p, 0, 0, dt);
        gait(p, g.x, g.y, g.z, o.g.rotation.y, dt, t, { floor: fl });
      } else base(1);
      if (go !== f.go) {
        f.go = go;
        if (f.fd <= 0) {
          f.fd = f.FD = 0.14;
        }
      }
      const K = p.g.scale.x,
        on = S === 'swing',
        a = wrap(to - o.g.rotation.y);
      T.set((sin(a) * d) / K, (P.y + 1.555 - g.y) / K, (cos(a) * (d - 0.09)) / K);
      over(p, min(1, f.T * 7 + (on ? 1 : f.up || 0)), () =>
        fists(p, { n: on ? f.n : -1, u: on ? min(1, f.T / SWING) : 0, t, run: go ? 1 : 0, T }),
      );
      f.up = 1;
      melt(o, dt);
    }
  }
  // ---- you
  const face = () => (P.fp && P.v < 0.6 ? P.cy : P.yaw);
  const up = (o) => !o.f || o.f.st !== 'fall'; // nobody hits someone who is down
  // children are in none of these lists: nobody lays a hand on them
  function aim(run) {
    let b = null,
      s = 9;
    const y = face(),
      R_ = run ? 2.5 : 1.95,
      see = (o, g) => {
        if (!o.p || o.prof || !up(o) || !o.g.visible || abs(g.y - P.y) > 1.5) return;
        const d = hypot(g.x - P.x, g.z - P.z);
        if (d > R_ + (o.cyc || o.sc ? 0.35 : 0)) return;
        const a = abs(wrap(atan2(g.x - P.x, g.z - P.z) - y));
        if (a > (d < 1.1 ? 1.5 : 1.05)) return;
        const q = d + a * 0.7;
        if (q < s) {
          s = q;
          b = o;
        }
      };
    for (const a of life.agents) see(a, a.g.position);
    for (const w of life.crew?.list || []) see(w, w.g.position);
    for (const w of life.folk?.list || []) see(w, w.g.position);
    for (const w of life.people?.list || []) see(w, w.g.position);
    return b;
  }
  // is there anybody a punch could reach in a step or two? (the fist button on a phone shows only then)
  const close = () => {
    for (const L of [life.agents, life.crew?.list || [], life.folk?.list || [], life.people?.list || []])
      for (const o of L) {
        const g = o.g.position;
        if (o.p && !o.prof && up(o) && o.g.visible && abs(g.x - P.x) < 3.5 && abs(g.z - P.z) < 3.5 && abs(g.y - P.y) < 1.5) return true;
      }
    return false;
  };
  const can = () => P.g.visible && !P.on && !P.wet && !P.tree && !P.air && !P.ko;
  function punch() {
    if (!can()) return false;
    if (Y.rt < 0.22) return true;
    if (Y.n >= 0 && Y.u < 0.6) {
      Y.next = true;
      return true;
    }
    const run = P.v > 3.4;
    if (Y.since > 1.2) Y.c = 0;
    Y.n = run ? 4 : COMBO[Y.c++ % 6];
    Y.u = 0;
    Y.late = 0;
    Y.done = false;
    Y.next = false;
    Y.since = 0;
    Y.gd = 1.9;
    Y.o = aim(run);
    Y.near = Y.o;
    F.swings++;
    P.fade(0.07);
    return true;
  }
  // down: another player hit you, and the campus server has done the counting
  function hurt(n, x, z, down) {
    if (P.ko) return;
    const big = down ?? (Y.hp -= n > 2 ? 1.7 : 1) <= 0;
    Y.n = -1;
    Y.next = false;
    Y.rn = n;
    Y.rt = 0;
    Y.gd = 2.4;
    Y.heal = 0;
    Y.vx = x * PUSH[n];
    Y.vz = z * PUSH[n];
    P.fade(0.05);
    const s = calm ? 0.25 : 1;
    P.kick.p -= 0.16 * s * (n === 3 ? 2 : 1);
    P.kick.y += (n === 2 ? -0.16 : n === 1 ? 0.1 : 0.03) * s;
    P.kick.r += (n === 2 ? 0.12 : -0.05) * s;
    const y = P.y + 1.62;
    pop(P.x - x * 0.3 + cos(P.cy) * 0.35, y + 0.12, P.z - z * 0.3 - sin(P.cy) * 0.35, big);
    if (big) {
      Y.hp = YOU;
      P.v = 0;
      P.ko = { T: 0, L: 1.15, yaw: atan2(-x, -z), x, z, v: 2.7 };
      F.onDown?.();
    }
  }
  function land() {
    const o = Y.o;
    if (!o || !up(o)) return;
    const g = o.g.position,
      dx = g.x - P.x,
      dz = g.z - P.z,
      d = hypot(dx, dz) || 0.01;
    if (d > (Y.n === 4 ? 1.35 : 1.18) + (o.cyc || o.sc ? 0.45 : 0) || abs(wrap(atan2(dx, dz) - P.yaw)) > 0.8) return;
    const c = chin(o),
      big = o.online ? life.people.hit(o, Y.n, dx / d, dz / d) : F_hit(o, Y.n, dx / d, dz / d);
    Y.stop = big ? 0.075 : 0.045;
    F.hits++;
    const s = calm ? 0.2 : 1;
    P.kick.p += (big ? 0.035 : 0.018) * s;
    P.kick.r += (Y.n === 1 || Y.n === 3 ? 0.022 : -0.022) * s;
    pop(c.x + cos(P.cy) * 0.12, c.y + 0.3, c.z - sin(P.cy) * 0.12, big);
    F.onHit?.(o, big);
  }
  // before you move: what the fight does to your feet. Returns how much of your own steering is left
  function before(dt) {
    time += dt;
    Y.since += dt;
    Y.rt += dt;
    Y.gd -= dt;
    if ((Y.heal += dt) > 4 && Y.hp < YOU) Y.hp = min(YOU, Y.hp + dt * 0.6);
    for (const k in P.kick) P.kick[k] *= exp(-dt * 7);
    if (Y.rt < REEL) {
      const k = exp(-dt * 4.5);
      Y.vx *= k;
      Y.vz *= k;
      P.nudge(Y.vx * dt, Y.vz * dt);
    }
    if (Y.n < 0 || !can()) {
      if (!can()) Y.n = -1;
      return Y.rt < 0.4 ? 0.15 : 1;
    }
    const run = Y.n === 4,
      o = Y.o;
    let left = run ? 1 : 0.12,
      wait = false;
    if (o && up(o)) {
      const g = o.g.position,
        dx = g.x - P.x,
        dz = g.z - P.z,
        d = hypot(dx, dz) || 0.01,
        to = atan2(dx, dz);
      if (d < 3) {
        P.yaw += wrap(to - P.yaw) * min(1, dt * 17);
        if (P.fp && Y.u < 0.5 && performance.now() - P.free > 250) P.cy += wrap(to - P.cy) * min(1, dt * 6);
        const w = REACH[Y.n] + (o.cyc || o.sc ? 0.3 : 0);
        if (Y.u < LAND && !Y.done) {
          const v = clamp((d - w) * 17, -1.4, run ? 6 : 5.2) * dt;
          if (abs(v) > 0.0005) P.nudge((dx / d) * v, (dz / d) * v);
          wait = Y.u > 0.29 && d > w + 0.14 && (Y.late += dt) < 0.16;
        }
        if (run && d < 1.1) {
          left = 0.1;
          P.v *= 1 - min(1, dt * 7);
        }
      }
    }
    if (Y.stop > 0) Y.stop -= dt;
    else if (!wait) Y.u += dt / SWING; // the fist waits a moment for the feet to get there
    if (!Y.done && Y.u >= LAND) {
      Y.done = true;
      land();
    }
    if (Y.next && Y.u >= 0.6) {
      Y.n = -1;
      punch();
    } else if (Y.u >= 1) Y.n = -1;
    return left;
  }
  // on top of your walking pose
  function pose(dt) {
    const on = Y.n >= 0,
      want = on || (Y.gd > 0 && !(P.v > 2.3)) ? 1 : 0;
    Y.k += (want - Y.k) * min(1, dt * (on ? 26 : want ? 12 : 5));
    if (Y.k < 0.01) Y.k = 0;
    const K = pp.g.scale.x;
    let a = 0,
      d = 0.9,
      y = 1.555;
    const o = Y.o || Y.near;
    if (o?.g && hypot(o.g.position.x - P.x, o.g.position.z - P.z) < 2.2) {
      const g = o.g.position;
      a = clamp(wrap(atan2(g.x - P.x, g.z - P.z) - P.yaw), -0.6, 0.6);
      d = clamp(hypot(g.x - P.x, g.z - P.z), 0.5, 1);
      y = g.y - P.y + 1.565 * o.g.scale.x;
    }
    T.set((sin(a) * d) / K, y / K, (cos(a) * (d - 0.09)) / K);
    if (Y.k > 0) over(pp, Y.k, () => fists(pp, { n: Y.n, u: min(1, Y.u), t: P.t, run: Y.legs ? 0 : 1, T, up: P.fp ? 1 : 0 }));
    if (Y.rt < REEL) reel(pp, { u: Y.rt / REEL, n: Y.rn });
  }
  // knocked flat: everything waits until you are back on your feet
  function ko(dt) {
    const q = P.ko,
      up_ = UP(q.L);
    q.T += dt;
    q.v *= exp(-dt * (q.T < FALL ? 1.1 : 8));
    if (q.v > 0.05) P.nudge(q.x * q.v * dt, q.z * q.v * dt);
    P.yaw += q.T < FALL ? wrap(q.yaw - P.yaw) * min(1, dt * 13) : 0;
    const lo = (q.low = flat(q.T, q.L)),
      s = sin(P.yaw),
      c = cos(P.yaw);
    q.sink =
      (q.sink || 0) + ((inPlace(P.x, P.z) || onRoad(P.x - s * 0.5, P.z - c * 0.5, -1, 0.3) ? 0 : 0.13) - (q.sink || 0)) * min(1, dt * 5);
    P.y += (P.floor(P.x, P.z) - q.sink * lo - P.y) * min(1, dt * 12);
    P.g.position.set(P.x, P.y, P.z);
    P.g.rotation.set(
      (inPlace(P.x, P.z) ? 0 : -1) * atan2(ground(P.x + s * 0.4, P.z + c * 0.4) - ground(P.x - s * 1.1, P.z - c * 1.1), 1.5) * lo,
      P.yaw,
      0,
    );
    if (q.T < up_) floored(pp, q.T, q.L, P.t, !0);
    else {
      if (!q.up) {
        q.up = 1;
        pp.mo = null;
      }
      shuffle(pp, P.x, P.y, P.z, P.yaw, dt, { floor: P.floor, st: 0.5 });
      over(pp, 1 - ss(0, 0.55, q.T - up_), () => squat(pp));
    }
    if (q.T > FALL + 0.15 && q.T < up_ - 0.5 && !P.fp) ring(pp, min(1, (q.T - FALL - 0.15) * 4) * min(1, (up_ - 0.5 - q.T) * 3));
    if (q.T > up_ + 0.55) {
      P.ko = null;
      P.g.rotation.x = 0;
      Y.gd = 1.2;
      Y.rt = 9;
      P.fade(0.25);
    }
  }
  const F = {
    hits: 0,
    swings: 0,
    ring,
    punch,
    summon,
    hit: F_hit,
    tick,
    run,
    before,
    pose,
    ko,
    hurt,
    Y,
    close,
    get busy() {
      return Y.k > 0 || Y.gd > 0 || Y.rt < REEL;
    },
    // the words fly up, the stars go round
    fx(dt, cam) {
      for (const e of live)
        if (e.s.visible) {
          e.t += dt;
          const k = e.t < 0.1 ? ss(-0.03, 0.1, e.t) * 1.18 : mix(1.18, 1, ss(0.1, 0.18, e.t)),
            d = cam.position.distanceTo(e.s.position),
            w = e.b * k * clamp(d / 3.2, 0.36, 3);
          e.s.scale.set(w, w * 0.625, 1);
          e.s.position.y = e.y + 0.25 * e.t;
          e.s.material.opacity = 1 - ss(0.55, 0.85, e.t);
          if (e.t > 0.85) e.s.visible = false;
        }
      if (stars) {
        stars.count = sn;
        stars.visible = sn > 0;
        if (sn) stars.instanceMatrix.needsUpdate = true;
      }
      sn = 0;
    },
  };
  return F;
}
