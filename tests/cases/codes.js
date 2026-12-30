// every cheat code, on and off again: typed on the keyboard, nothing else happens, nobody is left behind
const C = campus,
  P = C.P,
  out = {},
  bad = [];
window.requestAnimationFrame = () => 0;
C.tour?.end?.();
const go = (s) => {
    for (let i = 0; i < s * 60; i++) C.step(1 / 60);
  },
  key = (k) => {
    dispatchEvent(new KeyboardEvent('keydown', { key: k, code: 'Key' + k.toUpperCase() }));
    dispatchEvent(new KeyboardEvent('keyup', { key: k, code: 'Key' + k.toUpperCase() }));
  },
  type = (w) => [...w].forEach(key),
  away = (a) => Math.hypot(a.g.position.x - P.x, a.g.position.z - P.z);
const hall = C.find('Convocation Hall');
C.setMode('walk', hall, hall);
go(1);
const n0 = C.life.beasts.length,
  sound = C.sound.on,
  mode = C.mode;
for (const [w, k] of [
  ['gaumata', 'cow'],
  ['kutta', 'dog'],
  ['tendua', 'leopard'],
  ['magar', 'croc'],
]) {
  type(w);
  const h = C.codes.herds[k];
  const at = [P.x, P.z];
  go(8);
  if (Math.hypot(P.x - at[0], P.z - at[1]) > 1) bad.push(w + ' pushes you');
  const d = h ? h.l.map(away) : [];
  out[w] = d.map((v) => +v.toFixed(1));
  if (!d.length || d.some((v) => !(v < 14)) || h.l.some((a) => !Number.isFinite(a.g.position.y))) bad.push(w);
  if (k === 'cow') {
    P.mount('cow', { a: C.life.saddle(h.l[0]), x: h.l[0].g.position.x, z: h.l[0].g.position.z, yaw: 0 });
    C.setMode('cycle');
    go(1);
    if (!P.on) bad.push('ride');
    P.leave();
    go(1);
    C.setMode('walk', hall, hall);
  }
  type(w);
  go(6);
  if (Math.hypot(P.x - hall.x, P.z - hall.z) > 60) bad.push(w + ' moved you');
  if (C.life.beasts.length !== n0) bad.push(w + ' stays');
  go(2);
}
// moon: a long high jump, and down again
const high = () => {
  let m = 0;
  C.jump();
  for (let i = 0; i < 900 && P.up > 0; i++) {
    C.step(1 / 60);
    m = Math.max(m, P.up);
  }
  return m;
};
const low = high();
type('isro');
const moon = high();
type('isro');
if (!(moon > 5 && low < 1.5 && high() < 1.5)) bad.push('isro');
out.jump = [low, moon].map((v) => +v.toFixed(2));
// dance: people who stood still move, and stop afterwards. Real professors do not take part
const still = C.life.folk.all.filter((o) => o.p && o.g.visible && !o.prof && Math.hypot(o.g.position.x - P.x, o.g.position.z - P.z) < 50);
type('nacho');
go(3);
const sway = still.map((o) => {
  const a = o.p.b.hips.rotation.z;
  go(0.3);
  return Math.abs(o.p.b.hips.rotation.z - a);
});
out.dancing = `${sway.filter((v) => v > 0.004).length} of ${still.length}`;
if (!still.length || sway.filter((v) => v > 0.004).length < still.length * 0.6) bad.push('nacho');
type('nacho');
type('topper');
go(1);
const head = P.pp.b.head.scale.x,
  real = C.life.folk.all.some((o) => o.prof && o.p && o.p.b.head.scale.x > 1);
type('topper');
go(1);
if (!(head > 1.7 && P.pp.b.head.scale.x === 1) || real) bad.push('topper');
type('nitro');
if (!P.nitro) bad.push('nitro');
type('nitro');
type('moodi');
if (!C.crew.on) bad.push('moodi');
type('moodi');
// the list in the menu: all of them are there, a tap starts one and marks it, and nothing else was touched on the way
const but = document.querySelector('#cheats [data-c=isro]');
document.getElementById('menub').click();
but.click();
if (!P.moon || !document.getElementById('menu').hidden) bad.push('menu');
document.getElementById('menub').click();
if (but.getAttribute('aria-pressed') !== 'true' || document.querySelectorAll('#cheats [aria-pressed=true]').length !== 1) bad.push('mark');
but.click();
if (P.moon) bad.push('off');
if (C.sound.on !== sound) bad.push('sound changed');
if (C.mode !== mode) bad.push('mode changed');
if (C.report.on) bad.push('report opened');
return {
  ok: !bad.length && C.codes.all.join() === [...document.querySelectorAll('#cheats button')].map((b) => b.dataset.c).join(),
  bad,
  ...out,
};
