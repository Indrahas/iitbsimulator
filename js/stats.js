// Visitor numbers, through Vercel Web Analytics: no cookies, and nothing that says who somebody is.
// The free plan counts pages only, so what people do is reported as a page: /ride/leopard, /cheat/maggu.
// Each of them once per visit and at most MOST in a visit, because the free plan stops at 50,000 a month.
import { slug } from './core.js';
const HOME = 'iitbsimulator.vercel.app', // copies, forks and your own computer count nothing
  MOST = 14,
  PLACES = 4,
  OFF = 'campus-uncounted',
  seen = new Set();
let places = 0,
  on = location.hostname === HOME;
try {
  // open the site once with ?nocount and this browser is left out for good, with ?count it is back
  const q = new URLSearchParams(location.search);
  if (q.has('nocount')) localStorage.setItem(OFF, '1');
  if (q.has('count')) localStorage.removeItem(OFF);
  if (localStorage.getItem(OFF)) on = false;
} catch {}
export const stats = {
  sent: seen, // for the tests
  start(force) {
    on ||= force;
    if (!on) return;
    window.va ||= (...a) => (window.vaq ||= []).push(a);
    // the part after # says which building is open: not needed
    window.va('beforeSend', (e) => ({ ...e, url: e.url.split('#')[0] }));
    window.va('pageview', { path: '/' }); // the visit itself: the first one carries where it came from
    // a link such as ?from=wa-h5 tells which group or post sent somebody
    const from = slug(new URLSearchParams(location.search).get('from') || '').slice(0, 24);
    if (from) this.hit('from/' + from, true);
    if (force) return;
    const s = document.createElement('script');
    s.src = '/_vercel/insights/script.js';
    s.dataset.disableAutoTrack = '1'; // or it would count the visit after the rest, under the wrong page
    s.defer = true;
    document.head.append(s);
  },
  // key: always sent, also when the visit has used up its share
  hit(path, key) {
    if (!on || seen.has(path) || (!key && seen.size >= MOST)) return;
    seen.add(path);
    window.va('pageview', { path: '/' + path });
  },
  place(name) {
    const p = name && 'place/' + slug(name);
    if (!on || !p || seen.has(p) || places >= PLACES) return;
    places++;
    this.hit(p);
  },
  // looks once a second at what is going on, which costs the drawing nothing
  watch(look) {
    let t = 0,
      in_ = 0,
      was = '',
      mode = '';
    setInterval(() => {
      if (!on || document.hidden) return;
      t++;
      for (const m of [1, 5, 15]) if (t === m * 60) this.hit(`stay/${m}-min`, true);
      const s = look();
      if (mode && s.mode !== mode) this.hit('mode/' + s.mode);
      mode = s.mode;
      for (const k of s.doing) k && this.hit(k);
      // five seconds inside a building is a visit, walking through is not
      in_ = s.at && s.at === was ? in_ + 1 : 0;
      was = s.at;
      if (in_ === 5) this.place(s.at);
    }, 1000);
  },
};
