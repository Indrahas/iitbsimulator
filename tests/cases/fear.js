// the crocodile swims off in open water; people run from it and from the leopard, not from a dog, and come back afterwards
const C = campus,
  P = C.P,
  out = {};
window.requestAnimationFrame = () => 0;
C.setHour(10);
const go = (n, f) => {
    for (let i = 0; i < n; i++) {
      f?.();
      C.step(1 / 60);
    }
  },
  ride = (k, x, z, yaw) => {
    const a = C.life.beasts.find((b) => b.kind === k);
    P.mount(k, { a: C.life.saddle(a), x: x ?? a.g.position.x, z: z ?? a.g.position.z, yaw });
    if (C.mode !== 'cycle') C.setMode('cycle');
  };
C.setMode('walk', { x: -286, z: 358 }, { x: -286, z: 400 });
go(20);
ride('croc', null, null, 0);
const c = [P.x, P.z];
C.keys.add('KeyW');
go(420, () => {
  P.free = performance.now() + 1e6;
  P.cy = 0;
});
C.keys.clear();
out.swam = Math.hypot(P.x - c[0], P.z - c[1]);
P.leave();
const G = C.life.folk.all.filter((o) => !o.act && !o.law && !o.prof && !o.g_ && o.hub && o.lv == null);
for (const [k, g] of [
  ['leopard', G[0]],
  ['dog', G[6]],
]) {
  C.setMode('walk', { x: g.x + 22, z: g.z }, { x: g.x, z: g.z });
  go(40);
  ride(k, g.x + 6, g.z, -Math.PI / 2);
  const d0 = Math.hypot(g.g.position.x - P.x, g.g.position.z - P.z);
  go(240);
  out[k] = Math.hypot(g.g.position.x - P.x, g.g.position.z - P.z) - d0;
  P.leave();
  const a = C.life.beasts.find((b) => b.kind === k);
  C.setMode('walk', { x: g.x + 30, z: g.z }, { x: g.x, z: g.z });
  if (!a.rid) a.g.position.x += 400;
  if (k === 'leopard') {
    go(900); // people far from you stand still, so wait here
    out.back = Math.hypot(g.g.position.x - g.home.x, g.g.position.z - g.home.z);
  }
}
out.ok = out.swam > 12 && out.leopard > 3 && Math.abs(out.dog) < 1.5 && out.back < 1;
return out;
