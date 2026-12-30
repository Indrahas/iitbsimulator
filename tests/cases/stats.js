// visitor numbers: silent anywhere but on the public address; there, each thing is reported once, and never more than its share
const C = campus,
  P = C.P,
  wait = (ms) => new Promise((r) => setTimeout(r, ms)),
  { stats } = await import('/js/stats.js'),
  bad = [];
C.tour?.end?.();
await wait(1500);
if (window.va || stats.sent.size || document.querySelector('script[src*="_vercel"]')) bad.push('counts on a copy');
const out = [];
let edit = null;
window.va = (k, v) => (k === 'beforeSend' ? (edit = v) : out.push(v.path));
history.replaceState(null, '', '?from=WA h5');
stats.start(true);
if (edit({ url: 'https://x.y/?utm_source=wa#hostel-5' }).url !== 'https://x.y/?utm_source=wa') bad.push('address');
const h = C.find('Convocation Hall');
C.setMode('walk', h, h);
C.code('maggu');
C.code('maggu');
C.code('nonsense');
C.code('gaumata');
await wait(500);
const a = C.codes.herds.cow.l[0];
P.mount('cow', { a: C.life.saddle(a), x: a.g.position.x, z: a.g.position.z, yaw: 0 });
await wait(1300);
C.setMode('cycle');
P.leave();
C.setMode('cycle');
await wait(1300);
C.setMode('map');
await wait(1300);
document.addEventListener('click', (e) => e.preventDefault());
document.querySelector('#by a').click();
for (const k of ['/from/wa-h5', '/cheat/maggu', '/cheat/gaumata', '/ride/cow', '/mode/map', '/click/linkedin'])
  if (!out.includes(k)) bad.push('no ' + k);
if (out.some((k) => /nonsense/.test(k))) bad.push('typed text');
for (let i = 0; i < 30; i++) stats.hit('x/' + i);
for (let i = 0; i < 30; i++) stats.place('Place ' + i);
if (out[0] !== '/') bad.push('the visit comes first');
if (out.length > 19 || new Set(out).size !== out.length) bad.push('too many');
return { ok: !bad.length, bad, out: out.join(' ') };
