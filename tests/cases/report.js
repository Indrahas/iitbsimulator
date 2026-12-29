// the report form: takes a picture of the view, says where you are, and goes to GitHub or, where it is set up, straight to the makers
const C = campus,
  $ = (i) => document.getElementById(i),
  wait = (ms) => new Promise((r) => setTimeout(r, ms)),
  real = window.fetch,
  opened = [];
let on = false,
  sent = null,
  status = 200;
window.fetch = async (u, o) => {
  if (u !== '/api/report') return real(u, o);
  if (o?.method !== 'POST') return new Response(JSON.stringify({ on }));
  sent = JSON.parse(o.body);
  return new Response('{}', { status });
};
HTMLAnchorElement.prototype.click = function () {
  opened.push(this.href);
};
// while the repository is private: the text is copied and the picture saved
let copied = '';
Object.defineProperty(navigator, 'clipboard', {
  configurable: true,
  value: { writeText: async (t) => (copied = t), write: async () => {} },
});
C.report.github = false;
C.report.open();
$('rwhat').value = 'A wall is missing';
$('rgit').click();
await wait(400);
const shared = /broken: A wall is missing[^]*Near: /.test(copied) && /^data:image/.test(opened[0]) && /copied/.test($('rnote').textContent);
C.report.close();
$('rwhat').value = '';
opened.length = 0;
C.report.github = true;
dispatchEvent(new KeyboardEvent('keydown', { code: 'KeyB', key: 'b' }));
await wait(300);
const img = $('rimg');
await img.decode();
const c = document.createElement('canvas');
c.width = c.height = 24;
const g = c.getContext('2d', { willReadFrequently: true });
g.drawImage(img, 0, 0, 24, 24);
const d = g.getImageData(0, 0, 24, 24).data,
  shades = new Set();
for (let i = 0; i < d.length; i += 4) shades.add((d[i] >> 4) * 256 + (d[i + 1] >> 4) * 16 + (d[i + 2] >> 4));
const facts = $('rabout').textContent,
  open = C.report.on && shades.size > 12 && /Near: .+\nDoing: walk/.test(facts) && $('rsend').hidden;
$('rgit').click();
const empty = !opened.length && /few words/.test($('rnote').textContent);
// typing in the box must not move you or fire shortcuts
$('rwhat').focus();
const m = C.mode;
$('rwhat').dispatchEvent(new KeyboardEvent('keydown', { code: 'Digit5', key: '5', bubbles: true }));
const quiet = C.mode === m;
$('rwhat').value = 'The gate & wall overlap\nsecond line';
$('rgit').click();
await wait(1300);
const q = new URL(opened[0] || 'x:y').searchParams,
  github =
    q.get('template') === 'bug.yml' &&
    q.get('title') === 'The gate & wall overlap' &&
    /Near: /.test(q.get('details')) &&
    opened[0].length < 7000;
dispatchEvent(new KeyboardEvent('keydown', { code: 'Escape', key: 'Escape' }));
const shut = !C.report.on;
on = true;
C.report.open();
await wait(300);
$('rkind').value = 'place';
status = 502;
$('rsend').click();
await wait(300);
const kept = C.report.on && $('rwhat').value.length > 5 && /could not be sent/.test($('rnote').textContent);
status = 200;
$('rsend').click();
await wait(300);
const direct = !C.report.on && sent?.kind === 'place' && sent.shot.startsWith('data:image/jpeg') && sent.shot.length < 1.2e6;
return {
  ok: shared && open && empty && quiet && github && shut && kept && direct,
  open,
  shared,
  empty,
  quiet,
  github,
  shut,
  kept,
  direct,
  shades: shades.size,
  size: sent?.shot.length,
  facts,
};
