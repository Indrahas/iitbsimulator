// Runs the map in a headless Chrome and tries it out: node tests/run.mjs [name ...]
// Two browsers at most, side by side. Cases are in tests/cases and end with a returned value, judged here.
import fs from 'node:fs';
import { ROOT, serve, open } from '../tools/browser.mjs';

const JUDGE = {
  load: (r) => (r = JSON.parse(r)) && !r.lost && !r.failed.length && r.people > 300,
  phone: (r) => r.ok,
  start: (r) => r.ok,
  speed: (r) => r.ok,
  sound: (r) => r.ok,
  fear: (r) => r.ok,
  missions: (r) => r.ok,
  buttons: (r) => r.ok,
  report: (r) => r.ok,
  codes: (r) => r.ok,
  timeline: (r) => r.ok,
  stats: (r) => r.ok,
  chat: (r) => r.ok,
  talk: (r) => (r = JSON.parse(r)) && r.prof?.length && r.folk?.length && r.walk?.length && !!r.after,
  tales: (r) =>
    (r = JSON.parse(r)) &&
    !r.bad.length &&
    r.paths.length === 3 &&
    r.live &&
    !r.liveAfterSlider &&
    r.liveAgain &&
    (r.clockOff < 0.1 || r.clockOff > 23.9),
  vehicles: (r) => (r = JSON.parse(r)) && r.tried > 150 && r.in === r.tried && r.out === r.tried,
  pool: (r) => (r = JSON.parse(r)) && r.wet && r.stillWet && r.swam > 5,
  'walk-som-well': (r) => !r.includes('STUCK'),
  'wander-som-well': (r) => r.split('\n').every((l) => / wall 0 cam 0 drop 0 nan 0 /.test(l)),
};
const names = process.argv.slice(2).length ? process.argv.slice(2) : Object.keys(JUDGE);
const unknown = names.filter((n) => !(n in JUDGE));
if (unknown.length) {
  console.log(`Unknown: ${unknown.join(', ')}. There are: ${Object.keys(JUDGE).join(', ')}`);
  process.exit(1);
}
const site = await serve();
const queue = [...names];
let failed = 0;
async function worker() {
  for (let n; (n = queue.shift()); ) {
    let page;
    const t = Date.now();
    try {
      page = await open(site.url, n === 'phone' ? { width: 375, height: 812, phone: true } : {});
      if (n !== 'phone') await page.run('window.requestAnimationFrame=()=>0');
      const r = await page.run(fs.readFileSync(`${ROOT}/tests/cases/${n}.js`, 'utf8'));
      const ok = JUDGE[n](r) && !page.errors.length;
      if (!ok) failed++;
      console.log(`${ok ? 'ok  ' : 'FAIL'} ${n} (${Math.round((Date.now() - t) / 1000)} s)`);
      if (!ok) console.log(typeof r === 'string' ? r : JSON.stringify(r, null, 1), page.errors.join('\n'));
    } catch (e) {
      failed++;
      console.log(`FAIL ${n}: ${e.message}`);
    } finally {
      await page?.close();
    }
  }
}
await Promise.all([worker(), worker()]);
site.close();
console.log(failed ? `${failed} failed` : 'All passed');
process.exit(failed ? 1 : 0);
