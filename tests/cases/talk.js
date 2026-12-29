await (await import('/tests/helpers/ready.js')).ready();
await import('/tests/helpers/inside.js');
const o = {};
const C = campus;
C.setHour(10.5);
const box = document.getElementById('talk'),
  t = () => box.textContent.replace(/\s+/g, ' ').slice(0, 420);
const near = (a) => {
  const p = a.g ? a.g.position : a;
  C.setMode('walk', { x: (a.x ?? p.x) + 1.1, z: (a.z ?? p.z) + 0.6 }, { x: a.x ?? p.x, z: a.z ?? p.z });
  for (let i = 0; i < 70; i++) C.step(1 / 60);
};
const all = C.life.folk.all,
  pf = all.filter((a) => a.prof),
  st = all.filter((a) => !a.prof && a.g);
for (const [k, L] of [
  ['prof', pf],
  ['folk', st],
])
  for (const a of L.slice(0, 14)) {
    near(a);
    const f = C.talk.offer();
    if (!f) continue;
    f.go();
    for (let i = 0; i < 20; i++) C.step(1 / 60);
    o[k] = o[k] || [];
    o[k].push([f.t, t(), box.hidden]);
    C.talk.close();
    if (o[k].length >= 2) break;
  }
const w = C.life.agents.filter((a) => a.p && !a.cyc).slice(0, 40);
for (const a of w) {
  near(a);
  const f = C.talk.offer();
  if (!f) continue;
  f.go();
  for (let i = 0; i < 20; i++) C.step(1 / 60);
  (o.walk ??= []).push([f.t, t()]);
  const b = [...box.querySelectorAll('div .btn')][0];
  if (o.walk.length == 2 && b) {
    b.click();
    for (let i = 0; i < 20; i++) C.step(1 / 60);
    o.after = t();
    C.render();
    break;
  }
  C.talk.close();
}
document.querySelectorAll('body>*').forEach((e) => (e.style.visibility = ''));
return JSON.stringify(o, null, 1);
