// what people tell you (js/tales.js): every link leads somewhere, and one tale is followed to its end and picked up again later
// the helpers set their own hour, so look at the clock first
while (!window.campus) await new Promise((r) => setTimeout(r, 100));
const live = campus.live,
  hour = campus.D.hour;
await (await import('/tests/helpers/ready.js')).ready();
const C = campus,
  T = C.talk,
  o = { bad: [], paths: [] };
o.live = live;
const ist = new Date(Date.now() + 5.5 * 36e5),
  want = ist.getUTCHours() + ist.getUTCMinutes() / 60;
o.clockOff = +Math.abs(hour - want).toFixed(2);
C.setHour(10.5);
o.liveAfterSlider = C.live;
document.getElementById('now').click();
o.liveAgain = C.live;
C.setHour(10.5);
for (const e of T.TALES) {
  const seen = new Set(['1', '~']);
  for (const k in e.N) for (const r of e.N[k].r) e.N[r.to] ? seen.add(r.to) : o.bad.push([e.id, k, r.to]);
  for (const k in e.N) {
    if (!seen.has(k)) o.bad.push([e.id, 'unreached', k]);
    const [a, b] = e.N[k].t.split(' | ');
    if (!b || a.length > 190) o.bad.push([e.id, k, a.length]);
  }
}
const box = document.getElementById('talk'),
  btns = () => [...box.querySelectorAll('div .btn')],
  P = C.life.agents.filter((a) => a.p && !a.cyc && !a.sc),
  tales = {};
let n = 0,
  none = 0;
for (const a of P) {
  const m = T.who(a),
    k = Object.keys(m.tales || {});
  k.length ? n++ : none++;
  for (const i of k) tales[m.tales[i].id] = (tales[m.tales[i].id] || 0) + 1;
}
o.people = [n, none];
o.used = Object.keys(tales).length;
for (const a of P.filter((a) => Object.values(T.who(a).tales).some((e) => e.N['~'])).slice(0, 3)) {
  C.setMode('walk', { x: a.g.position.x + 1.1, z: a.g.position.z + 0.6 }, a.g.position);
  for (let i = 0; i < 30; i++) C.step(1 / 60);
  const path = [];
  T.open(a);
  const m = T.who(a),
    e = Object.values(m.tales).find((e) => e.N['~']);
  path.push(
    m.sub,
    T.text,
    btns()
      .map((b) => b.textContent)
      .join(' / '),
  );
  m.told = {};
  const say = T.reply(e.on);
  path.push(say.t);
  T.typed('phir?');
  for (let i = 0; i < 8; i++) {
    path.push(T.text);
    const b = btns();
    if (!/poochhna tha/.test(b[b.length - 1]?.textContent)) break;
    path.push('> ' + b[0].textContent);
    b[0].click();
  }
  T.close();
  for (const h of Object.values(m.told)) h.t = -1e6;
  T.open(a);
  path.push('LATER ' + T.text);
  if (!/^LATER/.test(path.at(-1)) || m.told[e.on]?.k !== '~') o.bad.push([e.id, 'no later']);
  o.paths.push(path);
  T.close();
}
return JSON.stringify(o, null, 1);
