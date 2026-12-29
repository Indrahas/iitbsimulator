await (await import('/tests/helpers/ready.js')).ready();
await import('/tests/helpers/inside.js');
await import('/tests/helpers/walk.js');
const C = campus,
  P = C.P,
  LK = await import('/js/lake.js'),
  o = {};
const IN = await import('/js/inside.js'),
  K = await import('/js/kit.js');
o.light = IN.lightStats;
o.lost = K.lettering.lost;
o.unsure = K.UNSURE.length;
C.setMode('walk', { x: 16, z: -216 }, { x: 10, z: -225 });
C.setLens(1);
const q = LK.pools[0];
const at = (u, v) => [q.x + u * q.c + v * q.s, q.z - u * q.s + v * q.c];
const [x, z] = at(1.2, 5);
P.place(x, z, null, { y: q.lvl - 1.42, yaw: 0 });
for (let i = 0; i < 60; i++) C.step(1 / 60);
o.wet = P.wet;
const a = [P.x, P.z];
C.keys.add('KeyW');
for (let i = 0; i < 360; i++) C.step(1 / 60);
C.keys.clear();
o.swam = +Math.hypot(P.x - a[0], P.z - a[1]).toFixed(1);
o.stillWet = P.wet;
document.querySelectorAll('body>*').forEach((e) => (e.style.visibility = ''));
C.render();
return JSON.stringify(o);
