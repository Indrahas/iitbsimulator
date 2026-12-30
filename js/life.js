// Path graph, campus traffic and wildlife: who goes where, who gives way to whom.
import * as THREE from 'three';
import { D, U, ground, rng, mobile, buildingAt, lakeAt } from './core.js';
import { gait, ride, phone, watch } from './motion.js';
import { scoot, over, party, dance } from './moves.js';
import { someone, rideOf, scooterOf, auto, tumtum, shelter, PHONE, mat } from './cast.js';
import { beast, WILD } from './beasts.js';
import { movers, each, gap, hit } from './solid.js';
import { prof, student, jogger, delivery, carry, chat } from './kinds.js';
import { floorAt } from './inside.js';
import { makeTraffic } from './cars.js';
// ---- routing. wide: half the road and the footpath on your left, for each stretch in each direction
const wide = new Map();
export function makeGraph() {
  const N = D.roads.nodes,
    A = new Map(),
    add = (a, b, l, k) => {
      (A.get(a) || A.set(a, []).get(a)).push([b, l, k]);
    };
  for (const w of D.roads.ways) {
    if (!w.c || (/^s1$/.test(w.name) && 0)) continue;
    for (let i = 0; i < w.n.length - 1; i++) {
      const a = w.n[i],
        b = w.n[i + 1],
        l = Math.hypot(N[a][0] - N[b][0], N[a][1] - N[b][1]),
        foot = w.w < 3.5,
        q = (D.roads.styles || {})[w.t];
      add(a, b, l, foot);
      add(b, a, l, foot);
      if (!foot) {
        const f = (s, no) => (q && q.p[s] && !no ? q.p[s] : 0);
        N[a].id = a;
        N[b].id = b;
        wide.set(a * 8192 + b, [w.w / 2, f(0, w.np?.[0])]);
        wide.set(b * 8192 + a, [w.w / 2, f(1, w.np?.[1])]);
      }
    }
  }
  // bridge small mapping gaps so every part of campus connects
  const comp = new Map();
  let id = 0;
  for (const s of A.keys()) {
    if (comp.has(s)) continue;
    const q = [s];
    comp.set(s, id);
    while (q.length) {
      const u = q.pop();
      for (const [v] of A.get(u))
        if (!comp.has(v)) {
          comp.set(v, id);
          q.push(v);
        }
    }
    id++;
  }
  const sz = Array(id).fill(0);
  for (const c of comp.values()) sz[c]++;
  const main = sz.indexOf(Math.max(...sz)),
    mainN = [...A.keys()].filter((n) => comp.get(n) === main);
  for (let c = 0; c < id; c++) {
    if (c === main) continue;
    let b = [1e9];
    for (const [n, k] of comp)
      if (k === c)
        for (const m of mainN) {
          const d = Math.hypot(N[n][0] - N[m][0], N[n][1] - N[m][1]);
          if (d < b[0]) b = [d, n, m];
        }
    if (b[0] < 45) {
      add(b[1], b[2], b[0], true);
      add(b[2], b[1], b[0], true);
      for (const [n, k] of comp) if (k === c) mainN.push(n);
    }
  }
  const ok = new Set(mainN);
  const near = (x, z, road) => {
    let b = 1e9,
      r = 0;
    for (const n of ok) {
      if (road && !A.get(n).some((e) => !e[2])) continue;
      const d = (N[n][0] - x) ** 2 + (N[n][1] - z) ** 2;
      if (d < b) {
        b = d;
        r = n;
      }
    }
    return r;
  };
  const route = (a, b, road, ok_, not) => {
    const dist = new Map([[a, 0]]),
      prev = new Map(),
      H = [[0, a]],
      push = (e) => {
        H.push(e);
        let i = H.length - 1;
        while (i) {
          const p = (i - 1) >> 1;
          if (H[p][0] <= H[i][0]) break;
          [H[p], H[i]] = [H[i], H[p]];
          i = p;
        }
      },
      pop = () => {
        const t = H[0],
          l = H.pop();
        if (H.length) {
          H[0] = l;
          let i = 0;
          for (;;) {
            let c = 2 * i + 1;
            if (c >= H.length) break;
            if (c + 1 < H.length && H[c + 1][0] < H[c][0]) c++;
            if (H[i][0] <= H[c][0]) break;
            [H[c], H[i]] = [H[i], H[c]];
            i = c;
          }
        }
        return t;
      };
    while (H.length) {
      const [d, u] = pop();
      if (u === b) break;
      if (d > dist.get(u)) continue;
      for (const [v, l, f] of A.get(u)) {
        if ((road && f) || (ok_ && (!ok_(u, v) || (u === a && v === not)))) continue;
        const q = d + l;
        if (q < (dist.get(v) ?? 1e9)) {
          dist.set(v, q);
          prev.set(v, u);
          push([q, v]);
        }
      }
    }
    if (!dist.has(b)) return null;
    const P = [b];
    while (P[0] !== a) P.unshift(prev.get(P[0]));
    return { P: P.map((n) => N[n]), ids: P, len: dist.get(b) };
  };
  return { near, route, A, nodes: mainN, N, size: mainN.length, parts: id };
}
export { WILD };
const { sin, cos, min, max, abs, hypot, atan2, sqrt } = Math;
// half width and half length of everyone on the move; people are circles
const SIZE = {
  bus: [1.02, 3.25],
  auto: [0.66, 1.3],
  cyc: [0.27, 0.88],
  sc: [0.34, 0.92],
  cow: [0.29, 1.05],
  dog: [0.13, 0.42],
  leopard: [0.15, 0.68],
  croc: [0.34, 1.5],
};
export function makeLife(scene, graph, spots, P) {
  const R = rng(21),
    agents = [],
    roadN = graph.nodes,
    TV = new THREE.Vector3();
  const body = (o, k) => {
      const q = SIZE[k];
      return { x: 0, z: 0, s: 0, c: 1, hw: q ? q[0] : 0, hl: q ? q[1] : 0, r: q ? 0 : 0.25, v: 0, o };
    },
    track = (m, g, v) => {
      const y = g.rotation.y,
        w = m.o.f?.low > 0.5;
      if (!!m.flat !== w) {
        m.flat = w;
        m.hl = w ? 0.58 : 0;
        m.hw = w ? 0.06 : 0;
        m.r = w ? 0.18 : 0.25;
      }
      m.x = g.position.x;
      m.y = g.position.y;
      m.z = g.position.z;
      m.s = sin(y);
      m.c = cos(y);
      m.v = v;
      if (w) {
        m.x -= m.s * 0.42;
        m.z -= m.c * 0.42;
      }
      movers.push(m);
    };
  class Agent {
    constructor(k, g, sp, road, o = {}) {
      Object.assign(this, {
        kind: k,
        sw: null,
        g,
        sp,
        road,
        s: 0,
        seg: 0,
        v: sp,
        off: 0,
        want: 0,
        hold: 0,
        stuck: 0,
        ghost: 0,
        side: o.side ?? 1.4,
        ...o,
      });
      this.m = body(this, k);
      this.big = k === 'bus' || k === 'auto';
      scene.add(g);
      this.path = null;
    }
    next() {
      let a = this.at ?? roadN[Math.floor(R() * roadN.length)];
      for (let t = 0; t < 9; t++) {
        const b = this.stops ? this.stops[(this.si = ((this.si ?? -1) + 1) % this.stops.length)] : roadN[Math.floor(R() * roadN.length)];
        if (b === a) continue;
        const r = graph.route(a, b, this.road);
        if (r && r.len > 120) {
          this.path = r.P;
          this.at = b;
          this.seg = 0;
          this.s = 0;
          return;
        }
        a = this.stops ? a : roadN[Math.floor(R() * roadN.length)];
      }
      this.path = null;
    }
    // looks ahead: people and cycles step aside in time, everything brakes for what is still in the way
    mind(dt) {
      const m = this.m,
        hw = m.hw || m.r,
        hl = m.hl || m.r,
        far = this.big ? 14 : this.p && !this.cyc && !this.sc ? 3.4 : 9;
      let lim = this.sp,
        want = 0,
        up = this.rush > 0 ? 6 : this.big ? 1.9 : 2.6,
        busy = false;
      this.ghost -= dt;
      for (const q of movers) {
        if (q === m) continue;
        const dx = q.x - m.x,
          dz = q.z - m.z;
        if (abs(dx) > 20 || abs(dz) > 20 || abs(q.y - m.y) > 1.7) continue;
        const you = q.o === P;
        if (!you && this.ghost > 0 && q.o.kind !== 'car') continue;
        const f = dx * m.s + dz * m.c,
          l = dx * m.c - dz * m.s,
          co = q.s * m.s + q.c * m.c,
          cs = q.hl ? abs(co) : 1,
          sn = q.hl ? sqrt(max(0, 1 - cs * cs)) : 0,
          ql = q.hl ? q.hl * cs + q.hw * sn : q.r,
          qw = q.hl ? q.hw * cs + q.hl * sn : q.r,
          g = f - hl - ql,
          w = abs(l) - hw - qw;
        if (f < 0 || g > far || w > 0.3) continue;
        if (!this.big || this.stuck > 2.2) {
          const d = (l > 0 ? -1 : 1) * (0.42 - w);
          if (abs(d) > abs(want)) want = d;
          busy = true;
        }
        if (w < 0.12 && !(q.o?.off !== undefined && !you && co < -0.3 && !this.big && g > 1)) {
          const a = max(0, co * q.v) + sqrt(2 * 3 * max(0, g - (this.big ? 1.1 : 0.35)));
          if (a < lim) lim = a;
        }
      }
      if (busy) {
        this.want = max(-2.4, min(2.4, this.off + want));
        this.hold = 0.9;
      } else if ((this.hold -= dt) < 0) this.want = 0;
      this.off += max(-1.7 * dt, min(1.7 * dt, this.want - this.off));
      this.v += max(-8 * dt, min(up * dt, lim - this.v));
      if (this.v < 0.25 && lim < 0.4) this.stuck += dt;
      else if (this.v > 1) this.stuck = 0;
      if (this.stuck > 7) {
        this.stuck = 0;
        this.ghost = 4;
      }
    }
    step(dt, close) {
      if (this.rush > 0 && (this.rush -= dt) <= 0) {
        this.sp = this.sp0;
        this.fear = null;
      }
      if (this.wait > 0) {
        this.wait -= dt;
        this.v = 0;
        if (this.gawk) {
          const p = this.g.position,
            q = atan2(this.gawk.x - p.x, this.gawk.z - p.z) - this.g.rotation.y;
          this.g.rotation.y += atan2(sin(q), cos(q)) * min(1, dt * 3.2);
          if (this.wait <= 0) this.gawk = null;
        }
        return 0;
      }
      if (!this.path) this.next();
      if (!this.path) {
        this.g.visible = false;
        this.wait = 5;
        return 0;
      }
      if (close) this.mind(dt);
      else {
        this.v = this.sp;
        this.off = 0;
      }
      const d = this.v * dt;
      this.s += d;
      for (;;) {
        const a = this.path[this.seg],
          b = this.path[this.seg + 1];
        if (!b) {
          this.path = null;
          this.wait = this.stops ? 4 : 0;
          return 0;
        }
        const l = hypot(b[0] - a[0], b[1] - a[1]) || 0.01;
        if (this.s > l) {
          this.s -= l;
          this.seg++;
          continue;
        }
        const t = this.s / l,
          ux = (b[0] - a[0]) / l,
          uz = (b[1] - a[1]) / l,
          q_ = wide.get(a.id * 8192 + b.id),
          to =
            this.kind === 'walk' && this.side > 0
              ? q_ && q_[0] > 2.2
                ? q_[1]
                  ? q_[0] + 0.4 + (this.side - 0.8) * max(0, q_[1] - 0.7)
                  : max(this.side, q_[0] - 0.55)
                : this.side
              : this.side * (q_ ? max(1, min(1.8, q_[0] / 2.5)) : 1);
        this.sw = this.sw === null || (this.seg === 0 && this.s < 0.3) ? to : this.sw + max(-d * 0.22, min(d * 0.22, to - this.sw));
        const sd = this.sw + this.off,
          k = min(1, dt * 5);
        let x = a[0] + (b[0] - a[0]) * t + uz * sd,
          z = a[1] + (b[1] - a[1]) * t - ux * sd;
        if (this.back) {
          const p = this.g.position;
          if (this.back === true) {
            this.back = 1;
            this.bx = p.x - x;
            this.bz = p.z - z;
          }
          const q = hypot(this.bx, this.bz),
            k = (this.shy = (this.shy || 0) - dt) > 0 ? 1 : max(0, 1 - ((0.7 + this.v * 0.28) * dt) / max(q, 0.01));
          this.bx *= k;
          this.bz *= k;
          x += this.bx;
          z += this.bz;
          if (q < 0.02) this.back = 0;
        } // eases back to the usual side of the road
        if (close && !this.big) {
          const r = this.m.r || 0.3;
          for (let i = 0; i < 2; i++)
            each(
              x,
              z,
              (q) => {
                const d = gap(q, x, z) - r;
                if (d < 0) {
                  x -= hit.x * d;
                  z -= hit.z * d;
                }
              },
              this.g.position.y,
            );
          for (const q of movers) {
            if (q === this.m || abs(q.x - x) > 5 || abs(q.z - z) > 5 || abs(q.y - this.m.y) > 1.7) continue;
            const d = gap(q, x, z) - r;
            if (d < 0) {
              x -= hit.x * d * 0.8;
              z -= hit.z * d * 0.8;
            }
          }
        }
        const T = TV.set(x, floorAt(x, z, this.g.position.y) + 0.01, z);
        this.g.position.distanceTo(T) > 25 ? this.g.position.copy(T) : this.g.position.lerp(T, min(1, dt * 7));
        let dy = atan2(ux, uz) + max(-0.35, min(0.35, (this.want - this.off) * 0.25)) * (this.v > 0.3 ? 1 : 0) - this.g.rotation.y;
        dy = atan2(sin(dy), cos(dy));
        if (this.v > 0.05) this.g.rotation.y += dy * k;
        const f = this.big ? 4 : 1.2,
          h1 = ground(x + ux * f, z + uz * f),
          h0 = ground(x - ux * f, z - uz * f);
        this.pitch = -atan2(h1 - h0, 2 * f);
        this.tilt && (this.g.children[0].rotation.x = this.pitch);
        return d;
      }
    }
  }
  const stops = ['Hostel 12', 'IIT Main Gate', 'Hostel 15', 'Central Library']
    .map((n) => spots(n))
    .filter(Boolean)
    .map((p) => graph.near(p.x, p.z, true));
  const buses = [0, 1, 2].map((i) => {
    const a = new Agent('bus', tumtum(R), 7.5, true, { stops: stops.slice(i).concat(stops.slice(0, i)), tilt: 1, side: 1.5 });
    a.at = a.stops[a.stops.length - 1];
    agents.push(a);
    return a;
  });
  for (let i = 0; i < (mobile ? 3 : 6); i++) agents.push(new Agent('auto', auto(R), 8, true, { tilt: 1 }));
  const mount = (p, c) => {
    const g = new THREE.Group(),
      q = new THREE.Group();
    q.add(p.g, c.g);
    g.add(q);
    return g;
  };
  for (let i = 0; i < (mobile ? 9 : 20); i++) {
    const color = ['#2d6f8f', '#a33a2f', '#2b2b2d', '#3f6b4a'][i % 4],
      p = someone(R, { cyc: 1, k: R() * 0.69 }),
      c = rideOf(color);
    agents.push(new Agent('cyc', mount(p, c), 4.2 + R() * 1.6, true, { p, c, color, cyc: 1, tilt: 1, ph: R() * 6 }));
  }
  for (let i = 0; i < (mobile ? 18 : 50); i++) {
    const w = 'bgbbgjbggb'[i % 10],
      p = w === 'p' || w === 'q' ? prof(R, w === 'q') : w === 'j' ? jogger(R, i % 20 > 10) : student(R, w === 'g');
    if (i % 6 === 1 && !p.o.parts.includes('Fdupatta') && 'bg'.includes(w)) {
      p.ph = new THREE.Mesh(PHONE, mat);
      p.ph.position.set(-0.02, 1.335, 0.335);
      p.ph.rotation.set(-0.62, 0.1, 0.05);
      p.ph.scale.setScalar(1 / p.g.scale.x);
      p.g.add(p.ph);
    }
    agents.push(
      new Agent('walk', p.g, w === 'j' ? 2.7 + R() * 0.5 : w === 'p' || w === 'q' ? 0.95 + R() * 0.25 : 1.15 + R() * 0.45, false, {
        p,
        role: w,
        side: 0.8 + R(),
        ph: R() * 6,
      }),
    );
  }
  {
    const R2 = rng(63);
    for (let i = 0; i < (mobile ? 4 : 9); i++) {
      const color = ['#8f1f1d', '#e9e6dc', '#24405f', '#2a2c2f', '#6f7478', '#1f5b52'][i % 6],
        p = i % 4 === 2 ? delivery(R2) : someone(R2, { cyc: 1, f: i % 3 === 1, k: R2() * 0.69 }),
        c = scooterOf(color);
      p.g.position.z = -0.19;
      scoot(p);
      agents.push(new Agent('sc', mount(p, c), 6.6 + R2() * 1.8, true, { p, c, color, sc: 1, tilt: 1, side: 1.3 }));
    }
  }
  agents.forEach((a) => {
    a.g.traverse((o) => o.layers.set(1));
    a.next();
    if (a.path) {
      a.seg = Math.floor(R() * (a.path.length - 1));
    }
  });
  // wildlife
  const hill = spots('Sameer Hill') || { x: -600, z: -700 },
    boat = spots('Boathouse') || { x: -286, z: 358 },
    beasts = [];
  for (const w of WILD) {
    if (w.hill) {
      w.x = hill.x + 16;
      w.z = hill.z + 9;
    }
    if (w.fly) {
      w.x = hill.x - 9;
      w.z = hill.z - 5;
    }
    if (w.lake) {
      let b = [1e9];
      for (let a = 0; a < 6.28; a += 0.12)
        for (let r = 4; r < 90; r += 3) {
          const x = boat.x + cos(a) * r,
            z = boat.z + sin(a) * r;
          if (lakeAt(x, z)?.n === 'Powai Lake' && r < b[0]) b = [r, x + cos(a) * 5, z + sin(a) * 5];
        }
      w.x = b[1] ?? boat.x;
      w.z = b[2] ?? boat.z;
      w.lakeY = lakeAt(w.x, w.z)?.lvl;
    }
    if (!w.lake) for (let r = 0; r < 40 && buildingAt(w.x, w.z); r++) w.x -= 2;
    w.g = [];
    w.a = [];
    for (let i = 0; i < (w.c || 1); i++) {
      const x = w.x + (w.fly ? 0 : i * 1.9),
        z = w.z + (w.fly ? 0 : (i % 2) * 2.1),
        q = beast(w.k, i, R, x, z, P, w),
        g = q.g,
        at = q.at || [x, z];
      g.position.set(at[0], ground(...at), at[1]);
      if (!q.roam) g.rotation.y = w.k === 'cow' ? 0.6 : R() * 6.28;
      g.traverse((o) => o.layers.set(1));
      scene.add(g);
      w.g.push(g);
      w.a.push(q);
      q.kind = w.k;
      q.n = i;
      if (!w.fly) {
        q.m = body(q, w.k);
        beasts.push(q);
      }
    }
  }
  let fr = 0,
    fy = 0;
  const floorA = (x, z) => floorAt(x, z, fy, true) + 0.01;
  const c3 = new THREE.Vector3(),
    me = body(P, 'cyc'),
    cars = makeTraffic(graph, P, mobile ? 2 : 5);
  return {
    P,
    buses,
    agents,
    beasts,
    cars,
    crew: null,
    folk: null,
    fight: null,
    nodes: graph.N,
    // one more animal, for the cheat codes. The caller gives it a tick; drop takes it away again
    call(k, x, z, i) {
      const w = WILD.find((w) => w.k === k),
        a = beast(k, i % 3, R, x, z, P, { x, z, lakeY: 0 }, true);
      a.g.traverse((o) => o.layers.set(1));
      a.g.position.set(x, ground(x, z), z);
      scene.add(a.g);
      a.settle = () => a.b.root.rotation.set(0, 0, 0);
      Object.assign(a, { kind: k, m: body(a, k), roam: 0, land: k === 'croc' });
      w.a.push(a);
      beasts.push(a);
      return a;
    },
    drop(a) {
      const w = WILD.find((w) => w.k === a.kind);
      scene.remove(a.g);
      w.a.splice(w.a.indexOf(a), 1);
      beasts.splice(beasts.indexOf(a), 1);
    },
    // a dog that sits or lies gets up before it carries you
    saddle(a) {
      if (!a.low) return a;
      const g = a.g,
        n = beast('dog', a.n, R, g.position.x, g.position.z, P, null, true);
      n.g.traverse((o) => o.layers.set(1));
      scene.remove(g);
      n.g.position.copy(g.position);
      n.g.rotation.y = g.rotation.y;
      const w = WILD.find((w) => w.k === 'dog');
      Object.assign(n, { kind: 'dog', n: a.n, m: a.m });
      n.m.o = n;
      w.a[w.a.indexOf(a)] = n;
      w.g[w.g.indexOf(g)] = n.g;
      beasts[beasts.indexOf(a)] = n;
      return n;
    },
    // the rider steps off, lets you have it and carries on walking
    borrow(a) {
      const m = a.c,
        g = a.g,
        y = g.rotation.y,
        p = a.p,
        x = g.position.x - cos(y) * 1.05,
        z = g.position.z + sin(y) * 1.05;
      scene.remove(g);
      scene.add(p.g);
      p.g.position.set(x, ground(x, z) + 0.17, z);
      p.g.rotation.set(0, y, 0);
      p.mo = null;
      Object.assign(a, {
        g: p.g,
        cyc: 0,
        sc: 0,
        c: null,
        tilt: 0,
        sp: 1.2 + R() * 0.3,
        v: 0,
        wait: 5,
        kind: 'walk',
        side: -0.4,
        sw: null,
        off: 0,
        want: 0,
        dd: 0,
        dT: 0,
      });
      a.m = body(a, 'walk');
      return m;
    },
    // a car that stopped for you: the driver gets out on the right and walks off
    oust(a) {
      const c = cars.take(a),
        R3 = rng(911 + agents.length),
        p = student(R3, R3() < 0.4),
        s = Math.sin(c.yaw),
        k = Math.cos(c.yaw),
        w = c.T.W / 2 + 0.6,
        x = c.x - k * w,
        z = c.z + s * w,
        q = new Agent('walk', p.g, 1.2 + R3() * 0.4, false, { p, role: 'b', side: 0.8 + R3(), ph: 0 });
      p.g.traverse((o) => o.layers.set(1));
      p.g.position.set(x, floorAt(x, z, c.y + 0.2) + 0.01, z);
      p.g.rotation.y = c.yaw;
      q.at = graph.near(x, z);
      q.wait = 4;
      q.next();
      q.wait = 4;
      agents.push(q);
      return c;
    },
    tick(dt, t, cam, mine, out) {
      fr++;
      movers.length = 0; // out: you are out there on foot or riding, so mind you
      if (out && !P.tree && !P.air) {
        const K = P.on?.K;
        me.r = K ? 0 : 0.28;
        me.hw = K ? K.hw || K.r + 0.05 : 0;
        me.hl = K ? K.hl || K.ends[0] + K.r : 0;
        const y = P.yaw;
        me.x = P.x;
        me.y = P.y;
        me.z = P.z;
        me.s = sin(y);
        me.c = cos(y);
        me.v = P.v;
        movers.push(me);
      }
      for (const a of agents) {
        a.D = a.g.position.distanceTo(cam.position);
        if (a.D < 260) track(a.m, a.g, a.v);
      }
      for (const a of beasts) if (!a.rid && a.g.visible) track(a.m, a.g, 0);
      cars.track(cam);
      // who is afraid of what: leopards and crocodiles, whether they roam or carry you
      const S = this.folk ? this.folk.scary : [];
      S.length = 0;
      for (const a of beasts)
        if (a.kind === 'leopard' || a.kind === 'croc') {
          const g = a.rid ? P : a.g.position;
          S.push({ x: g.x, y: g.y, z: g.z, k: a.kind });
        }
      for (const a of agents) {
        if (!a.p || a.f || a.D > 120 || a.rush > 0) continue;
        const g = a.g.position,
          s = S.find((s) => hypot(s.x - g.x, s.z - g.z) < (a.path && (a.cyc || a.sc) ? 9 : 13));
        if (!s) continue;
        if (a.cyc || a.sc) {
          a.sp0 ??= a.sp;
          a.sp = a.sp0 * 1.5;
          a.rush = 4;
        } else this.fight.run(a, s.x, s.z, 6);
        this.folk?.onScare?.(a, s.k);
      }
      if (this.folk && P.g.visible) for (const g of this.folk.games) if (S.some((s) => hypot(s.x - g.x, s.z - g.z) < 24)) g.shy = 3;
      this.crew?.track(track, body);
      this.folk?.track(track, body, cam);
      agents.forEach((a, i) => {
        if (party.on && a.p && !a.cyc && !a.sc && !a.f && !(a.rush > 0)) a.wait = max(a.wait || 0, 0.4);
        if (a === mine) a.wait = min(a.wait || 0, 6);
        const D_ = a.D,
          far = D_ > (a.stops || !a.p ? 1400 : 420);
        a.g.visible = !far;
        if (a.f) {
          a.p.lod(D_ > 17);
          if (a.p.um) a.p.um.visible = false;
          this.fight.tick(a, dt, t, D_);
          return;
        }
        const d = a.step(dt, D_ < 240);
        if (far) return;
        if (!a.p) {
          a.g.children[0].lod(D_ > 24 ? 1 : 0);
          return;
        }
        const p = a.p,
          far2 = D_ > 17;
        p.lod(far2);
        if (a.cyc) a.c.crank.g.visible = D_ < 70;
        a.dd = (a.dd || 0) + d;
        if (D_ > 55 && (fr + i) % (D_ > 140 ? 5 : 2)) {
          a.dT = (a.dT || 0) + dt;
          return;
        }
        const e = a.dd,
          dT = (a.dT || 0) + dt;
        a.dd = a.dT = 0;
        if (a.cyc) {
          if (e) {
            a.ph -= (e / 4.7) * 6.283;
            a.c.spin(e);
          }
          ride(p, a.ph);
          a.c.crank.set(a.ph);
          return;
        }
        if (a.sc) {
          if (D_ < 60) {
            a.dn = (a.dn || 0) + ((a.v < 0.4 ? 1 : 0) - (a.dn || 0)) * min(1, dT * 5);
            scoot(p, a.dn);
          }
          return;
        }
        const G_ = a.g.position;
        let y = 0.35 * sin(t * 0.31 + p.seed) * sin(t * 0.13 + p.seed * 3),
          n = 0;
        if (D_ < 8) {
          c3.copy(cam.position).sub(a.g.position);
          const q = atan2(c3.x, c3.z) - a.g.rotation.y,
            r = atan2(sin(q), cos(q));
          if (abs(r) < 1.5) {
            y = r;
            n = max(-0.3, min(0.3, (1.55 - c3.y) / hypot(c3.x, c3.z)));
          }
        }
        const q_ = a.gawk || a.fear;
        if (q_) {
          const q = atan2(q_.x - G_.x, q_.z - G_.z) - a.g.rotation.y,
            r = atan2(sin(q), cos(q));
          y = a.gawk ? r : sin(t * 1.7 + p.seed) > 0.35 ? r : 0;
          n = 0;
        }
        watch(p, y, n, dt);
        fy = G_.y;
        gait(p, G_.x, G_.y, G_.z, a.g.rotation.y, dT, t, { lock: D_ < 34, floor: D_ < 34 ? floorA : null });
        if (party.k > 0.01 && a.v < 0.2) dance(p);
        else if (shelter(p, U.uWet.value > 0.4 && !(a.rush > 0)));
        else if (p.ph) phone(p);
        else if (p.way && D_ < 70 && !(a.rush > 0)) carry(p);
        if (a.tk > 0.02 && !p.ph) over(p, min(1, a.tk), () => chat(p, t * 1.35));
      });
      for (const w of WILD)
        w.a.forEach((a) => {
          const g = a.g;
          if (a.rid) {
            a.lod?.(0);
            return;
          }
          const D_ = hypot(g.position.x - cam.position.x, g.position.z - cam.position.z);
          g.visible = D_ < 700;
          if (D_ > 260) return;
          a.lod?.(D_ > 30);
          if (a.roam) {
            a.hold = 0;
            const y = g.rotation.y,
              s = sin(y),
              c = cos(y);
            for (const q of movers)
              if (q.o !== a) {
                const dx = q.x - g.position.x,
                  dz = q.z - g.position.z,
                  f = dx * s + dz * c;
                if (f > 0 && f < 1.7 + (q.hl || 0) && abs(dx * c - dz * s) < 0.45 + (q.hw || q.r)) a.hold = 1;
              }
          }
          a.tick(t, dt);
        });
      cars.tick(dt, t, cam);
      this.crew?.tick(dt, t, cam, this.fight);
      this.folk?.tick(dt, t, cam, this.fight);
    },
  };
}
