// walk a list of [x,z] points with the real controls and say where it gets stuck
const C = campus,
  P = C.P;
window.trek = (name, y0, pts, o = {}) => {
  C.setMode('walk', { x: 228, z: 150 }, { x: 228, z: 200 });
  C.setLens(0);
  P.place(pts[0][0], pts[0][1], null, { y: y0, yaw: 0 });
  C.keys.clear();
  for (let i = 0; i < 4; i++) C.step(1 / 60);
  C.keys.add('KeyW');
  if (o.run) C.keys.add('ShiftLeft');
  const ys = [+P.y.toFixed(1)];
  let t = 0,
    bad = null,
    wall = 0;
  for (let i = 1; i < pts.length && !bad; i++) {
    const [x, z] = pts[i];
    let best = 1e9,
      since = 0;
    for (;;) {
      const d = Math.hypot(x - P.x, z - P.z);
      if (d < (o.tol || 0.8)) break;
      P.cy = Math.atan2(x - P.x, z - P.z);
      P.yaw = P.cy;
      P.free = performance.now() + 1e6;
      C.step(1 / 60);
      t += 1 / 60;
      if (IN.blockAt(P.x, P.y + 1.1, P.z)) wall++;
      if (d < best - 0.05) {
        best = d;
        since = 0;
      } else if ((since += 1 / 60) > 3) {
        bad = [i, +P.x.toFixed(1), +P.y.toFixed(2), +P.z.toFixed(1), 'to', x, z];
        break;
      }
    }
    ys.push(+P.y.toFixed(1));
  }
  C.keys.clear();
  return { name, ok: !bad, bad, ys: ys.join(' '), s: +t.toFixed(0), wall };
};
window.go5 = (x, z, y, tx, tz, n) => {
  P.place(x, z, null, { y, yaw: 0 });
  C.keys.clear();
  C.keys.add('KeyW');
  const o = [];
  for (let i = 0; i < n; i++) {
    P.cy = P.yaw = Math.atan2(tx - P.x, tz - P.z);
    P.free = performance.now() + 1e6;
    C.step(1 / 60);
    if (i % 15 === 0) o.push([+P.x.toFixed(2), +P.y.toFixed(2), +P.z.toFixed(2), +P.v.toFixed(1)]);
  }
  C.keys.clear();
  return o;
};
// what holds the player here?
window.why = (r = 1) => {
  const o = { at: [+P.x.toFixed(2), +P.y.toFixed(2), +P.z.toFixed(2)], s: [], m: [], ring: [] };
  SO.each(P.x, P.z, (q) => {
    const d = SO.gap(q, P.x, P.z);
    if (d < r && (q.y0 == null || (q.y1 > P.y && q.y0 < P.y + 1.7)))
      o.s.push(
        d.toFixed(2) +
          ' ' +
          JSON.stringify(q, (k, v) => (k === 'it' || k === 'o' ? undefined : typeof v === 'number' ? +v.toFixed(2) : v)).slice(0, 150),
      );
  });
  for (const m of SO.movers)
    if (m.o !== P && Math.hypot(m.x - P.x, m.z - P.z) < r + 0.5) o.m.push([m.o.kind, +m.x.toFixed(1), +m.z.toFixed(1), m.y]);
  for (let i = 0; i < 10; i++) {
    const x = P.x + Math.cos(i * 0.6283) * 0.35,
      z = P.z + Math.sin(i * 0.6283) * 0.35;
    if (IN.solidAt(x, z, P.y) || Math.abs(IN.floorAt(x, z, P.y) - P.y) > 0.05)
      o.ring.push([+x.toFixed(2), +z.toFixed(2), IN.solidAt(x, z, P.y), +IN.floorAt(x, z, P.y).toFixed(2)]);
  }
  return o;
};
// punch people indoors and watch where they go
window.T6 = (n = 40, from = 0) => {
  const L = C.life.folk.all.filter((a) => a.lv != null),
    o = { pool: L.length, tried: 0, hit: 0, wall: 0, drop: 0, lost: 0, who: [] };
  const st = Math.max(1, (L.length / n) | 0);
  for (let i = from; i < L.length && o.tried < n; i += st) {
    const a = L[i],
      y = a.yaw,
      hx = a.x,
      hy = a.lv,
      hz = a.z;
    let ok = false;
    const g = { x: hx, z: hz };
    for (const k of [0, 0.7, -0.7, 1.6, -1.6, 3.1]) {
      const x = g.x + Math.sin(y + k) * 1.05,
        z = g.z + Math.cos(y + k) * 1.05;
      if (IN.solidAt(x, z, hy + 0.05) || Math.abs(IN.floorAt(x, z, hy + 0.05) - hy) > 0.3 || SO.near(x, z, 0.28, hy + 0.05)) continue;
      P.place(x, z, null, { y: hy + 0.05, yaw: y + k + Math.PI });
      P.cy = P.yaw = y + k + Math.PI;
      ok = true;
      break;
    }
    if (!ok) continue;
    P.ko = null;
    C.keys.clear();
    for (let j = 0; j < 60 && !(a.g && a.g.visible && j > 8); j++) C.step(1 / 60);
    if (!a.g || !a.g.visible) {
      o.lost++;
      continue;
    }
    o.tried++;
    const h0 = C.fight.hits;
    C.fight.punch();
    let bad = 0,
      far = 0;
    for (let j = 0; j < 60 * 9; j++) {
      C.step(1 / 60);
      const q = a.g.position;
      if (IN.blockAt(q.x, q.y + 1, q.z)) bad++;
      if (Math.abs(q.y - hy) > 0.6) far++;
    }
    if (C.fight.hits > h0) o.hit++;
    if (bad > 3) {
      o.wall++;
      o.who.push(['wall', a.n, g.x | 0, g.z | 0, bad]);
    }
    if (far) {
      o.drop++;
      o.who.push(['drop', a.n, g.x | 0, g.z | 0, far, +(a.g.position.y - hy).toFixed(1)]);
    }
    if (a.f) o.lost++;
  }
  return o;
};
window.ridetest = async (secs = 90) => {
  const bus = C.life.bus || C.bus;
  const { buildingAt } = await import('/js/core.js');
  C.setMode('ride');
  C.setLens(1);
  const o = { steps: 0, inside: 0, block: 0, nan: 0, ex: [], dist: 0 };
  let px = null;
  for (let i = 0; i < secs * 30; i++) {
    C.step(1 / 30);
    if (i < 60) continue;
    const c = C.cam.position;
    o.steps++;
    if (!isFinite(c.x + c.y + c.z)) {
      o.nan++;
      continue;
    }
    const b = buildingAt(c.x, c.z);
    if (b && !b.open && c.y < C.roofAt(c.x, c.z, 0) - 0.05) o.inside++;
    if (IN.blockAt(c.x, c.y, c.z)) {
      o.block++;
      if (o.ex.length < 5) o.ex.push([c.x.toFixed(1), c.y.toFixed(1), c.z.toFixed(1)]);
    }
    if (px) o.dist += Math.hypot(c.x - px[0], c.z - px[1]);
    px = [c.x, c.z];
  }
  o.dist |= 0;
  return o;
};
window.talkAt = async (x, z, y) => {
  C.setMode('walk', { x, z }, { x: x + 1, z });
  C.setLens(1);
  P.place(x, z, null, { y, yaw: 0.9 });
  for (let i = 0; i < 120; i++) C.step(1 / 60);
  const F = C.life.folk.list
    .filter((p) => p.lv != null && Math.abs(p.lv - y) < 0.6 && p.g.visible && !p.seat)
    .sort((p, q) => Math.hypot(p.x - x, p.z - z) - Math.hypot(q.x - x, q.z - z))[0];
  if (!F) return 0;
  const a = F.g.rotation.y;
  P.place(F.x + Math.sin(a) * 1.25, F.z + Math.cos(a) * 1.25, null, { y: F.lv + 0.05, yaw: a + 3.14 });
  P.cy = a + 3.14;
  for (let i = 0; i < 30; i++) C.step(1 / 60);
  const r = C.talk.reachable();
  if (r) C.talk.open(r);
  await new Promise((r) => setTimeout(r, 1200));
  return [F.n, !!r];
};
