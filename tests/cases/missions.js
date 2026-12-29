// both missions, by both doors: follow the orange line on foot and on the cow to the sheet in LA 002 and press the button
const C = campus,
  P = C.P,
  Q = C.quest,
  out = [];
window.requestAnimationFrame = () => 0;
const text = () => document.getElementById('hud').textContent,
  steps = (n) => {
    for (let i = 0; i < n; i++) C.step(1 / 60);
  };
const follow = (w, run) => {
  const said = [];
  let stuck = 0,
    t = 0;
  C.keys.clear();
  C.keys.add('KeyW');
  if (run) C.keys.add('ShiftLeft');
  for (let k = 0; k < w.at.length && stuck < 240 && t < 9000; ) {
    const p = w.at[Math.min(k + 3, w.at.length - 1)],
      d = Math.hypot(p[0] - P.x, p[2] - P.z);
    if (d < 0.9 || (k > w.at.length - 8 && d < 1.6)) {
      k++;
      stuck = 0;
      continue;
    }
    P.cy = Math.atan2(p[0] - P.x, p[2] - P.z);
    P.free = performance.now() + 1e6;
    C.step(1 / 60);
    stuck++;
    t++;
    const s = text().replace(/[\d:]+/g, '#');
    if (said.at(-1) !== s) said.push(s);
  }
  C.keys.clear();
  P.free = 0;
  steps(20);
  return { t: +(t / 60).toFixed(0), stuck: stuck >= 240 && [P.x, P.y, P.z].map((v) => +v.toFixed(1)), said };
};
for (const [i, w] of Q.WAYS.entries())
  for (const k of ['dash', 'cow']) {
    Q[k]();
    const on = Q.on?.k,
      left = Q.on.t,
      far = text();
    if (k === 'dash') {
      steps(5);
      P.leave();
      C.setMode('walk', { x: w.at[0][0], z: w.at[0][2] }, null);
      P.place(w.at[0][0], w.at[0][2], null, { y: w.at[0][1], yaw: 0 });
    } else {
      const a = C.life.beasts.find((b) => b.kind === 'cow');
      if (!P.on) P.mount('cow', { a: C.life.saddle(a), x: w.at[0][0], z: w.at[0][2], yaw: 0 });
      P.x = w.at[0][0];
      P.z = w.at[0][2];
      P.y = w.at[0][1];
      if (C.mode !== 'cycle') C.setMode('cycle');
    }
    // the mission picks the nearer door by itself; the test wants each of them
    Object.assign(Q.way(), w);
    const r = follow(w, k === 'dash'),
      o = C.offer?.t;
    document.getElementById('act').click();
    steps(5);
    out.push({
      way: i,
      k,
      on,
      far,
      left: +left.toFixed(0),
      ...r,
      offer: o,
      over: !Q.on,
      says: document.getElementById('toast').textContent.slice(0, 60),
    });
    if (P.on) P.leave();
    if (k === 'cow') out.at(-1).cow = [P.x, P.y, P.z].map((v) => +v.toFixed(1));
  }
// too late: the clock runs out
Q.dash();
Q.on.t = 0.02;
steps(5);
const late = !Q.on && /8:30/.test(document.getElementById('toast').textContent);
return { ok: late && out.every((r) => !r.stuck && r.over && /^Mark/.test(r.offer || '') && /resent/.test(r.says)), late, out };
