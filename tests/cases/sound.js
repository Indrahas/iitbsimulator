// writes ten seconds of sound into memory at several places and measures it: quiet, never silent where it should be heard, no sudden peaks
window.requestAnimationFrame = () => 0;
const { makeSound } = await import('/js/sound.js');
const C = campus,
  P = C.P,
  out = {};
C.tour?.end?.();
const db = (v) => Math.round(200 * Math.log10(v + 1e-9)) / 10;
async function take(name, set, move) {
  set();
  for (let i = 0; i < 40; i++) C.step(1 / 30);
  const s = 10,
    c = new OfflineAudioContext(2, 24000 * s, 24000),
    S = makeSound({ P, cam: C.cam, now: () => ({ hour: name === 'night' ? 22 : 7, rain: name === 'rain' }), mode: () => C.mode, ctx: c });
  S.wake();
  for (let t = 0.128; t < s; t += 0.128)
    c.suspend(t).then(() => {
      move?.();
      for (let i = 0; i < 4; i++) {
        C.step(0.032);
        S.tick(0.032);
      }
      c.resume();
    });
  const b = await c.startRendering(),
    d = b.getChannelData(0);
  let p = 0,
    q = 0;
  for (let i = 24000 * 2; i < d.length; i++) {
    p = Math.max(p, Math.abs(d[i]));
    q += d[i] * d[i];
  }
  out[name] = {
    rms: db(Math.sqrt(q / (d.length - 48000))),
    peak: db(p),
    ...Object.fromEntries(Object.entries(S.mix).map(([k, v]) => [k, +v.toFixed(2)])),
  };
  if (window.keepSound) (window.takes = window.takes || {})[name] = Array.from(d, (v) => Math.round(v * 32767));
}
await take('morning', () => (C.setRain(false), C.setHour(7), C.setMode('walk')));
await take(
  'walk',
  () => {},
  () => C.keys.add('KeyW'),
);
C.keys.clear();
const w = C.D.land.water.find((w) => w.n === 'Powai Lake') || C.D.land.water.reduce((a, b) => (b.r[0].length > a.r[0].length ? b : a));
let shore = null;
for (let i = 0; i < w.r[0].length && !shore; i += 2) {
  const x = w.r[0][i],
    z = w.r[0][i + 1];
  if (x > -500 && z > 0 && z < 900) shore = { x, z };
}
await take('lake', () => C.setMode('walk', shore));
await take('night', () => C.setHour(22));
await take('rain', () => (C.setHour(7), C.setRain(true)));
C.setRain(false);
await take('drone', () => C.setMode('drone'));
const v = Object.values(out);
return { ok: v.every((o) => o.rms > -62 && o.rms < -26 && o.peak < -8 && Number.isFinite(o.rms)) && out.lake.lake > 0.1, shore, out };
