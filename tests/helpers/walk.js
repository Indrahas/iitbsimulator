// walk about inside a place at random and look for trouble. Every step is checked against walls, drops and the camera
const C = campus,
  P = C.P,
  { blockAt, solidAt, floorAt, sightAt } = IN;
window.prowl = (x, z, y, secs, o = {}) => {
  C.setMode('walk', { x: 228, z: 150 }, { x: 228, z: 200 });
  C.setLens(o.lens ?? 1);
  P.place(x, z, null, { y, yaw: 0 });
  C.V.reset(4.2);
  const R = o.R || Math.random,
    V = C.cam.position,
    r = { steps: 0, inWall: 0, camIn: 0, drop: 0, nan: 0, levels: {}, far: 0, where: [] },
    lim = o.r || 45;
  C.keys.clear();
  C.keys.add('KeyW');
  let yaw = R() * 6.28,
    ly = P.y,
    turn = 0,
    sx = P.x,
    sz = P.z,
    st = 0;
  const seen = new Set();
  for (let i = 0; i < secs * 60; i++) {
    if ((turn -= 1 / 60) < 0) {
      turn = 0.4 + R() * 2.2;
      yaw += (R() - 0.5) * (P.v < 0.4 ? 6 : 2.2);
      if (Math.hypot(P.x - x, P.z - z) > lim) yaw = Math.atan2(x - P.x, z - P.z) + (R() - 0.5) * 0.6;
      R() < 0.4 ? C.keys.add('ShiftLeft') : C.keys.delete('ShiftLeft');
    }
    P.cy = yaw;
    P.free = performance.now() + 1e6;
    C.step(1 / 60);
    r.steps++;
    if (!isFinite(P.x + P.y + P.z + V.x + V.y + V.z)) {
      r.nan++;
      break;
    }
    const h = Math.round((P.y - y) / 1) * 1;
    r.levels[h] = (r.levels[h] || 0) + 1;
    seen.add(Math.floor(P.x / 2) + ',' + Math.floor(P.z / 2) + ',' + Math.round(P.y / 3));
    if (blockAt(P.x, P.y + 1.1, P.z)) {
      r.inWall++;
      r.where.length < 6 && r.where.push(['wall', +P.x.toFixed(1), +P.y.toFixed(1), +P.z.toFixed(1)]);
    }
    if (ly - P.y > 0.3) {
      r.drop++;
      r.where.length < 6 && r.where.push(['drop', +P.x.toFixed(1), +P.y.toFixed(1), +P.z.toFixed(1), +(ly - P.y).toFixed(2)]);
    }
    ly = P.y;
    if (sightAt(V.x, V.y, V.z)) {
      r.camIn++;
      r.where.length < 6 && r.where.push(['cam', +V.x.toFixed(1), +V.y.toFixed(1), +V.z.toFixed(1)]);
    }
  }
  C.keys.clear();
  P.free = 0;
  r.cells = seen.size;
  return r;
};
// which of the map's paths run into something solid here?
window.paths = (x, z, r) => {
  const N = campus.D.roads.nodes,
    bad = [];
  for (const w of campus.D.roads.ways) {
    if (!w.c) continue;
    for (let i = 0; i < w.n.length - 1; i++) {
      const a = N[w.n[i]],
        b = N[w.n[i + 1]],
        l = Math.hypot(b[0] - a[0], b[1] - a[1]),
        n = Math.ceil(l / 0.5);
      let y = null;
      for (let k = 0; k <= n; k++) {
        const X = a[0] + ((b[0] - a[0]) * k) / n,
          Z = a[1] + ((b[1] - a[1]) * k) / n;
        if (Math.hypot(X - x, Z - z) > r) continue;
        y = floorAt(X, Z, y ?? undefined);
        if (IN.PLACES.some((p) => p.b >= 0 && campus.D.buildings[p.b] === K_.buildingAt(X, Z)) || IN.inPlace(X, Z))
          if (blockAt(X, y + 1, Z) || solidAt(X, Z, y)) bad.push([w.name || w.k, +X.toFixed(1), +Z.toFixed(1)]);
      }
    }
  }
  return bad.filter((q, i) => i % 6 === 0).slice(0, 20);
};
