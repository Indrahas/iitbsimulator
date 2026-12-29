await (await import('/tests/helpers/ready.js')).ready();
await import('/tests/helpers/inside.js');
await import('/tests/helpers/walk.js');
await import('/tests/helpers/ride.js');
window.K_ = await import('/js/core.js');
const C = campus,
  P = C.P,
  G = await import('/js/solid.js'),
  L = C.props.lot,
  T0 = performance.now(),
  r = { tried: 0, offer: 0, in: 0, out: 0, bad: [], noOffer: [], eyeIn: 0, chaseIn: 0, chaseStat: 0, chaseN: 0, occl: 0 };
window.AUTO = null;
C.setMode('walk');
if (P.on) P.leave();
C.keys.clear();
const V = C.cam.position,
  inB = (x, y, z) => {
    const b = K_.buildingAt(x, z);
    return b && !b.open && y < C.roofAt(x, z, 0) - 0.05;
  };
for (const c of L.all.slice()) {
  if (performance.now() - T0 > 22000) break;
  r.tried++;
  const s = Math.sin(c.yaw),
    k = Math.cos(c.yaw);
  let got = false;
  for (const [u, v] of [
    [-c.T.W / 2 - 0.5, 0.2],
    [c.T.W / 2 + 0.5, 0.2],
    [0, c.T.L / 2 + 0.5],
    [0, -c.T.L / 2 - 0.5],
  ]) {
    const x = c.x + u * k + v * s,
      z = c.z - u * s + v * k;
    if (K_.buildingAt(x, z) || G.near(x, z, 0.3)) continue;
    const yaw = Math.atan2(c.x - x, c.z - z);
    P.place(0, 0, null, { yaw, y: c.y });
    P.x = x;
    P.z = z;
    P.yaw = P.cy = yaw;
    C.setLens(0);
    for (let i = 0; i < 8; i++) C.step(1 / 60);
    if (/^Drive this/.test(C.offer?.t || '')) {
      got = true;
      break;
    }
  }
  if (!got) {
    r.noOffer.push([c.k, c.x.toFixed(0), c.z.toFixed(0), C.offer?.t].join(' '));
    continue;
  }
  r.offer++;
  C.act();
  for (let i = 0; i < 6; i++) C.step(1 / 60);
  if (P.on?.k !== 'car') {
    r.bad.push('not in ' + c.k);
    continue;
  }
  r.in++;
  for (let i = 0; i < 90; i++) C.step(1 / 60);
  const D = P.on.d,
    e = V;
  {
    const q = Math.hypot(e.x - D.c.x, e.z - D.c.z);
    r.eyeFar = Math.max(r.eyeFar || 0, q);
  }
  if (inB(e.x, e.y, e.z)) {
    r.eyeIn++;
    const b = K_.buildingAt(e.x, e.z);
    r.bad.push(
      'eye in house ' +
        (b.n || b.i || '?') +
        ' ' +
        D.c.k +
        ' ' +
        D.c.x.toFixed(0) +
        ',' +
        D.c.z.toFixed(0) +
        ' eye ' +
        [e.x, e.y - D.c.y, e.z].map((q) => q.toFixed(1)),
    );
  }
  C.setLens(1);
  for (let i = 0; i < 60; i++) C.step(1 / 60);
  for (let i = 0; i < 30; i++) {
    C.step(1 / 60);
    r.chaseN++;
    if (inB(V.x, V.y, V.z)) {
      r.chaseIn++;
      if (i === 29) r.bad.push('chase cam in house ' + D.c.k + ' ' + D.c.x.toFixed(0) + ',' + D.c.z.toFixed(0));
    }
  }
  {
    let st = 0;
    G.each(V.x, V.z, (q) => {
      if (q.car === D.c) return;
      if (G.gap(q, V.x, V.z) < 0.02 && (q.y1 == null || q.y1 > V.y)) st = 1;
    });
    r.chaseStat += st;
  }
  if (!/Get out/.test(C.offer?.t || '')) r.bad.push('no exit offer ' + C.offer?.t);
  C.act();
  for (let i = 0; i < 6; i++) C.step(1 / 60);
  {
    let w = 0;
    while (P.on && w++ < 300) C.step(1 / 60);
    if (w > 1) r.bad.push('waited ' + w + ' v ' + D.B.v.toFixed(2) + ' ' + D.c.k + ' ' + D.c.x.toFixed(0) + ',' + D.c.z.toFixed(0));
  }
  if (P.on) {
    r.bad.push('still in');
    C.setMode('walk');
    continue;
  }
  r.out++;
  const b = K_.buildingAt(P.x, P.z);
  let ov = 0;
  G.each(P.x, P.z, (q) => {
    const g = G.gap(q, P.x, P.z);
    if (g < 0.2) ov = Math.max(ov, 0.2 - g);
  });
  if (b && !b.open) r.bad.push('out in house ' + D.c.k + ' ' + D.c.x.toFixed(0) + ',' + D.c.z.toFixed(0));
  if (ov > 0.05) r.bad.push('out in a thing ' + ov.toFixed(2) + ' ' + D.c.x.toFixed(0) + ',' + D.c.z.toFixed(0));
  if (Math.hypot(P.x - D.c.x, P.z - D.c.z) > 4)
    r.bad.push('out far ' + Math.hypot(P.x - D.c.x, P.z - D.c.z).toFixed(1) + ' ' + D.c.x.toFixed(0) + ',' + D.c.z.toFixed(0));
}
r.s = ((performance.now() - T0) / 1000).toFixed(1);
return JSON.stringify(r, null, 0);
