// What happens when the campus server does not play along: node tests/alone.mjs [folder for pictures]
// Whatever it does, you can walk around, you are told once in plain words, and you are back with the others when it is.
import path from 'node:path';
import { start } from '../campus/local.mjs';
import { open } from '../tools/browser.mjs';

const dir = process.argv[2],
  bad = [];
let n = 0;
const is = (what, ok) => (n++, ok || bad.push(what)),
  KIT = `
const C = campus, P = C.P, F = C.people, A = C.along, $ = (i) => document.getElementById(i), wait = (ms) => new Promise((r) => setTimeout(r, ms));
const until = async (f, ms = 6000) => { for (let i = 0; i < ms / 50; i++) { if (f()) return true; await wait(50); } return false; };
const says = (r, ms) => until(() => r.test($('toast').textContent) && getComputedStyle($('toast')).visibility !== 'hidden', ms);
const walks = async () => { C.keys.clear(); C.setMode('walk'); await wait(300); const x = P.x, z = P.z; let d = 0; for (const k of ['KeyW', 'KeyS', 'KeyA', 'KeyD']) { C.keys.add(k); await wait(500); C.keys.delete(k); d = Math.max(d, Math.hypot(P.x - x, P.z - z)); } return d > 0.3; };
`;
const stage = async (name, o, f) => {
  const s = await start(o);
  if (o.ill) s.ill.how = o.ill;
  let b;
  try {
    b = await open(s.url, { width: 1000, height: 640, before: `localStorage.setItem('campus-tour','1');` });
    const run = (code) => b.run(KIT + code);
    await run(`C.tour?.end?.(); if (C.mode !== 'walk') C.setMode('walk');`);
    await f(
      (what, ok) => is(name + ': ' + what, ok),
      run,
      s,
      async (p) => dir && b.shot(path.join(dir, p + '.jpg')),
    );
    is(name + ': no page errors ' + (b.errors[0] || ''), !b.errors.length);
  } catch (e) {
    is(name + ' ' + e.stack, false);
  }
  await b?.close();
  s.close();
};
await Promise.all([
  stage('refused', { ill: 'refuse' }, async (is, run, s, pic) => {
    is('told', await run(`return until(() => F.why === 'down')`));
    is('in words', await run(`F.again(); return says(/Could not reach the live campus/, 9000)`));
    await pic('a-down');
    is('walks', await run(`return walks()`));
    is('menu', await run(`return /Not connected/.test($('onn').textContent)`));
    s.ill.how = '';
    is(
      'a button brings you in',
      await run(`[...$('crbox').querySelectorAll('button')].find((e) => e.textContent === 'Try again').click(); return until(() => F.on)`),
    );
    is('told that too', await run(`return says(/with the others now/)`));
    s.ill.how = 'refuse';
    s.cut();
    is('told again when it drops for longer', await run(`return says(/Could not reach/, 9000)`));
    s.ill.how = '';
    is('back by itself', await run(`return until(() => F.on, 15000)`));
  }),
  stage('silent', { ill: 'silent' }, async (is, run) => {
    is('walks meanwhile', await run(`return walks()`));
    is('told', await run(`return until(() => F.why === 'down', 26000)`));
  }),
  stage('used up', { most: 0.5 }, async (is, run, s, pic) => {
    is('told', await run(`return until(() => F.why === 'rest')`));
    is('says when', await run(`return says(/done for today.*opens again at \\d/i)`));
    await pic('a-rest');
    is('walks', await run(`return walks()`));
    is('does not keep asking', s.world.spent < 1.2);
  }),
  stage('a bug', {}, async (is, run) => {
    is('in', await run(`return until(() => F.on)`));
    await run(
      `window.err = console.error; console.error = () => {}; const g = F.all.values; F.all.values = () => { throw new Error('test'); }; await wait(1500); F.all.values = g;`,
    );
    is('told', await run(`return F.why === 'bug' && !F.on`));
    is('walks', await run(`console.error = window.err; return walks()`));
  }),
]);
for (const w of bad) console.log('WRONG ' + w);
console.log(bad.length ? `${bad.length} of ${n} wrong` : `Alone fine: ${n} checks`);
process.exit(bad.length ? 1 : 0);
