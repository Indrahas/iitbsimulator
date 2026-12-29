// look around inside
const C = campus,
  P = C.P;
window.IN = await import('/js/inside.js');
window.cam_ =
  (p, t, fov = 66) =>
  () =>
    shot(p, t, fov, 2);
// put yourself somewhere, look somewhere, through your own eyes or from behind
window.be =
  (x, z, y, yaw, lens = 0, secs = 0.4) =>
  () => {
    if (C.mode !== 'walk') C.setMode('walk', { x: 228, z: 150 }, { x: 228, z: 200 });
    C.setLens(lens);
    P.place(x, z, null, { y, yaw });
    P.cp = lens ? 0.2 : 0.03;
    C.V.reset(4.2);
    run_(secs);
    for (let i = 0; i < 3; i++) {
      C.step(1 / 60);
      C.render();
    }
  };
// hold W along a heading for some seconds and report the path
window.hold = (yaw, secs, run) => {
  P.cy = yaw;
  P.free = performance.now() + 1e6;
  C.keys.clear();
  C.keys.add('KeyW');
  if (run) C.keys.add('ShiftLeft');
  const o = [];
  for (let i = 0; i < secs * 60; i++) {
    P.cy = yaw;
    C.step(1 / 60);
    if (i % 30 === 29) o.push([P.x, P.z, P.y].map((v) => +v.toFixed(2)));
  }
  C.keys.clear();
  P.free = 0;
  return o;
};
// walk up to somebody and start talking
window.meet = (a, lens = 1, r = 1.6) => {
  const T = C.talk;
  T.close();
  if (!a.g) {
    be(a.x + 6, a.z + 6, null, 0, 1, 1.5)();
    if (!a.g) return 'not here';
  }
  const g = a.g.position;
  let best = null;
  for (let k = 0; k < 24; k++) {
    const q = a.g.rotation.y + (k % 2 ? 1 : -1) * Math.ceil(k / 2) * 0.26,
      x = g.x + Math.sin(q) * r,
      z = g.z + Math.cos(q) * r;
    if (!IN.solidAt(x, z, g.y) && Math.abs(IN.floorAt(x, z, g.y + 0.3) - g.y) < 0.5) {
      best = [x, z, q];
      break;
    }
  }
  if (!best) return null;
  be(best[0], best[1], g.y, best[2] + Math.PI, lens)();
  const o = T.offer();
  if (o) o.go();
  for (let i = 0; i < 100; i++) C.step(1 / 60);
  C.render();
  return o && o.t;
};
window.pick_ = (f) => C.life.folk.all.find(f);
