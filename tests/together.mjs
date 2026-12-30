// Several browsers on one campus: node tests/together.mjs [crew|rides] [folder for pictures]
// Under a minute for each half. Two people meet, tag along, talk, fight, swap a cycle; the line drops and comes back; a friend comes with a link.
import path from 'node:path';
import { start } from '../campus/local.mjs';
import { open } from '../tools/browser.mjs';

const args = process.argv.slice(2),
  half = ['crew', 'rides'].find((h) => args.includes(h)),
  dir = args.find((a) => a !== half),
  s = await start({ port: +process.env.PORT || 0, ...(process.env.CAMPUS && { at: process.env.CAMPUS }) }), // CAMPUS: another server, wss://...
  bad = [],
  wait = (ms) => new Promise((r) => setTimeout(r, ms)),
  KIT = `
const C = campus, P = C.P, F = C.people, A = C.along, $ = (i) => document.getElementById(i), wait = (ms) => new Promise((r) => setTimeout(r, ms));
const until = async (f, ms = 6000) => { for (let i = 0; i < ms / 50; i++) { if (f()) return true; await wait(50); } return false; };
const key = (code, k = '') => (document.activeElement || document.body).dispatchEvent(new KeyboardEvent('keydown', { code, key: k, bubbles: true, cancelable: true }));
const other = (n) => [...F.all.values()].find((o) => !n || o.name === n);
const by = (o, dx, dz) => { P.x = o.x + dx; P.z = o.z + dz; P.y = P.floor(P.x, P.z); P.v = 0; };
`;
let n = 0;
const is = (what, ok) => {
  n++;
  if (!ok) bad.push(what);
};
const page = async (name, o = {}) => {
  const b = await open(s.url + (o.q || ''), {
    width: 1100,
    height: 700,
    before: `localStorage.setItem('campus-look','${o.look ?? 0}');${o.name ? `localStorage.setItem('campus-chat-name','${o.name}');` : ''}`,
    ...o,
  });
  return { ...b, name, do: (code) => b.run(KIT + code), pic: async (f) => dir && b.shot(path.join(dir, f + '.jpg')) };
};
let all = [];
try {
  const [a, b] = (all = await Promise.all([
    page('a', { look: 2, ...(half === 'rides' && { name: 'Rohan' }) }),
    page('b', { look: 11, name: 'Asha' }),
  ]));
  const enter = `A.shut(); C.tour?.end?.(); C.lens.walk = 1; C.setHour(10); if (C.mode !== 'walk') C.setMode('walk'); return until(() => F.on);`;
  is('both connect', (await Promise.all([a.do(enter), b.do(enter)])).every(Boolean));
  // face to face on open ground
  const spot = JSON.parse(await a.do(`P.place(P.x, P.z, null); return JSON.stringify([P.x, P.z])`));
  await b.do(`P.x = ${spot[0]}; P.z = ${spot[1]} + 1.7; P.y = P.floor(P.x, P.z); P.yaw = P.cy = Math.PI;`);
  is('a sees b', await a.do(`P.yaw = P.cy = 0; return until(() => other('Asha')?.p && other('Asha').g.visible)`));
  is(
    'in the right place',
    await a.do(
      `return until(() => { const g = other('Asha').g.position; return Math.abs(g.x - P.x) < 0.1 && Math.abs(g.z - P.z - 1.7) < 0.1; })`,
    ),
  );
  is('name over the head', await a.do(`return until(() => [...$('names').children].some((e) => !e.hidden && e.textContent === 'Asha'))`));
  await a.pic('1-meet');
  const crew = async () => {
    // tag along: no name yet, so the page asks for one
    is('offers to tag along', await a.do(`return until(() => C.offer?.t === 'Tag along with Asha')`));
    is('asks for a name', await a.do(`key('KeyE'); return !$('ask').hidden && !!$('ask').querySelector('input')`));
    await a.pic('2-name');
    await a.do(`const f = $('ask').querySelector('form'); f.querySelector('input').value = 'Rohan'; f.requestSubmit();`);
    is('b is asked', await b.do(`return until(() => A.asking && /Rohan wants to tag along/.test($('ask').textContent))`));
    await b.pic('3-ask');
    is('yes by key', await b.do(`key('Enter', 'Enter'); return until(() => F.me.crew)`));
    is('same crew', await a.do(`return until(() => F.me.crew && other('Asha').crew === F.me.crew)`));
    // crew chat
    is(
      'crew tab',
      await a.do(
        `C.chat.open(); $('chtabs').lastElementChild.click(); await wait(100); return !$('crbox').hidden && !$('chform').hidden && /Asha/.test($('crbox').textContent)`,
      ),
    );
    await a.do(`$('chsay').value = 'chalo H5'; $('chform').requestSubmit();`);
    is('badge', await b.do(`return until(() => $('chatb').querySelector('i').textContent === '1')`));
    is(
      'b reads it',
      await b.do(`C.chat.open(); await wait(100); return /Rohan/.test($('chlog').textContent) && /chalo H5/.test($('chlog').textContent)`),
    );
    is(
      'no numbers',
      await a.do(
        `$('chsay').value = 'call 9876543210'; $('chform').requestSubmit(); return until(() => /phone numbers/.test($('chnote').textContent) && $('chsay').value)`,
      ),
    );
    await a.pic('4-crew-chat');
    await a.do(`C.chat.close()`);
    await b.do(`C.chat.close()`);
    // following
    is('follows', await a.do(`A.follow(other('Asha')); return !!A.following`));
    const from = JSON.parse(
      await b.do(`P.look(); C.keys.add('KeyW'); await wait(4000); C.keys.delete('KeyW'); return JSON.stringify([P.x, P.z])`),
    );
    is('is there', await a.do(`return until(() => Math.hypot(P.x - ${from[0]}, P.z - ${from[1]}) < 3.6)`));
    is('own steps stop it', await a.do(`C.keys.add('KeyA'); await wait(200); C.keys.delete('KeyA'); return !A.following`));
    // the line drops: back within seconds, still together
    s.cut();
    is(
      'back in the crew',
      (
        await Promise.all(
          [a, b].map((q) => q.do(`await wait(300); return until(() => F.on && F.me.crew && other()?.crew === F.me.crew, 9000)`)),
        )
      ).every(Boolean),
    );
    await b.do(`$('others').click()`);
    is('alone', await b.do(`await wait(300); return !F.on && !F.all.size`));
    is('gone over there', await a.do(`return until(() => !F.all.size)`));
    // a friend on a phone comes with the link
    const code = await a.do(`F.send({ t: 'link' }); await until(() => F.me.crew); return F.me.crew`);
    const c = await page('c', { q: '?crew=' + code, phone: true, width: 390, height: 844, name: 'Meera', look: 12 });
    all.push(c);
    is(
      'friend lands next to you',
      await c.do(
        `A.shut(); C.tour?.end?.(); return (await until(() => F.me.crew === '${code}', 9000)) && (await until(() => { const o = other('Rohan'), w = o && F.where(o); return w && Math.hypot(w.x - P.x, w.z - P.z) < 12; }, 9000))`,
      ),
    );
    is('link gone from the address', await c.do(`return !location.search`));
    await wait(900);
    await c.pic('8-phone');
    await c.do(`C.chat.open(); await wait(300)`);
    await c.pic('9-phone-crew');
    await c.do(`C.chat.close(); C.menu(true); await wait(300); $('onl').scrollIntoView({ block: 'center' })`);
    await c.pic('10-phone-menu');
    await a.do(`C.setMode('map'); await wait(1800)`);
    await a.pic('11-map');
  };
  const rides = async () => {
    // rides: each of them drawn over there, with nothing broken
    for (const k of ['cycle', 'scooter', 'cow', 'dog', 'leopard']) {
      await b.do(
        /cycle|scooter/.test(k)
          ? `P.mount('${k}', { color: '#2f6f73' })`
          : `const a = C.life.call('${k}', P.x + 2, P.z, 0); P.mount('${k}', { a: C.life.saddle(a), x: P.x, z: P.z, yaw: P.yaw })`,
      );
      is('sees the ' + k, await a.do(`return until(() => other('Asha').r?.key.startsWith('${k}'))`));
      if (k === 'cow' || k === 'scooter') {
        await a.do(`const o = other('Asha'); P.place(o.g.position.x + 3, o.g.position.z + 1, o.g.position); await wait(900);`);
        await a.pic('5-' + k);
      }
      await b.do(`P.leave()`);
    }
    // the scooter b left is there for a as well
    is('left for all', await a.do(`return until(() => [...F.parked.values()].filter((q) => q.id[0] === 'n').length === 2)`));
    is('same cycles', (await a.do(`return C.props.parked.cycle.L.length`)) === (await b.do(`return C.props.parked.cycle.L.length`)));
    await b.do(`const q = C.props.parked.cycle.L[5]; window.took = q.id; P.onTake(q); C.props.parked.cycle.take(q);`);
    const took = await b.do(`return took`);
    is('taken for all', await a.do(`return until(() => !F.parked.has('${took}'))`));
    // punches
    await b.do(`P.place(${spot}, null); P.yaw = P.cy = Math.PI; await wait(200);`);
    const bp = JSON.parse(await b.do(`return JSON.stringify([P.x, P.z])`));
    await a.do(
      `P.x = ${bp[0]}; P.z = ${bp[1]} - 1; P.y = P.floor(P.x, P.z); P.yaw = P.cy = 0; P.v = 0; await wait(900); key('KeyF', 'f');`,
    );
    is('b feels it', await b.do(`return until(() => C.fight.Y.rt < 2 || P.ko, 2000)`));
    await a.pic('6-punch');
    is(
      'five floor',
      await a.do(
        `for (let i = 0; i < 14 && !other('Asha').ko; i++) { const o = other('Asha'); P.yaw = P.cy = Math.atan2(o.g.position.x - P.x, o.g.position.z - P.z); key('KeyF', 'f'); await wait(420); } return !!other('Asha').ko`,
      ),
    );
    is('b is down', await b.do(`return !!P.ko && /Rohan floored you/.test($('toast').textContent)`));
    await wait(700);
    await a.pic('7-floored');
    await b.pic('7-floored-b');
    is(
      'b gets up on both screens',
      (await Promise.all([a.do(`return until(() => !other('Asha').ko, 7000)`), b.do(`return until(() => !P.ko, 7000)`)])).every(Boolean),
    );
    is(
      'five seconds of peace',
      (await a.do(
        `const h = C.fight.hits; const o = other('Asha'); C.fight.swings; F.send({ t: 'hit', id: o.id, n: 0, dx: 1, dz: 0 }); return true`,
      )) && (await b.do(`const t = C.fight.Y.rt; await wait(500); return C.fight.Y.rt > t`)),
    );
  };
  if (half !== 'rides') await crew();
  if (half !== 'crew') await rides();
  for (const q of all) is(`no errors at ${q.name}: ${q.errors.slice(0, 2).join(' | ')}`, !q.errors.length);
} catch (e) {
  bad.push(e.stack);
} finally {
  await Promise.all(all.map((b) => b.close()));
  s.close();
}
for (const w of bad) console.log('WRONG ' + w);
console.log(bad.length ? `${bad.length} of ${n} wrong` : `Together fine: ${n} checks`);
process.exit(bad.length ? 1 : 0);
