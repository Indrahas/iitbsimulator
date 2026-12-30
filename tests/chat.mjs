// The server part of the chat, against a small stand-in for the database: node tests/chat.mjs
import { chat, judge, redis, stars } from '../api/_chat.mjs';
import { memory } from './memory.mjs';
const db = memory(),
  env = { db, admin: 'a-long-test-password', salt: 's' },
  bad = [];
let n = 0;
const id = (c) => c.repeat(20),
  post = async (o, ip = '1.1.1.1', origin = 'https://x.y') => {
    const r = await chat(new Request('https://x.y/api/chat', { method: 'POST', headers: { origin }, body: JSON.stringify(o) }), env, ip);
    return { s: r.status, ...(await r.json()) };
  },
  get = async (e = env) => (await chat(new Request('https://x.y/api/chat'), e, '')).json(),
  is = (what, ok) => (n++, ok || bad.push(what)),
  say = (c, m, o = {}) => post({ id: id(c), n: 'Asha', b: "'24 CSE", m, ...o });
is('off without a database', (await get({})).on === false);
is('sends', (await say('a', 'hello insti')).ok);
let g = await get();
is('shows it', g.list.length === 1 && g.list[0].m === 'hello insti' && g.list[0].b === "'24 CSE");
is(
  'gives away nothing',
  !JSON.stringify(g).includes('"a":') && !JSON.stringify([...db.all]).includes('1.1.1.1') && !JSON.stringify([...db.all]).includes(id('a')),
);
is('not twice', (await say('a', 'hello insti')).error === 'again');
is('needs a name', (await say('b', 'x', { n: ' ' })).error === 'name');
is('not the maker', (await say('b', 'x', { n: 'V1neet  Gala' })).error === 'taken');
is('not a teacher', (await say('b', 'x', { n: 'Prof. Somebody' })).error === 'taken');
is('a namesake may', judge('Vineet') === null);
is('no link', (await say('b', 'go to evil.com now')).error === 'link');
is('no phone number', (await say('b', 'call 98765 43210')).error === 'private');
is('other sites', (await post({ id: id('b'), n: 'Asha', m: 'x' }, '1', 'https://evil.y')).s === 403);
is('rubbish', (await post([1])).s === 400 && (await post(null)).s === 400);
const rot = (s) => s.replace(/[a-z]/g, (c) => String.fromCharCode(((c.charCodeAt(0) - 84) % 26) + 97));
for (const w of ['thygv', 'puvaxv', 'g h y g v'.replace(/^g h/, 't h')]) is('hate ' + w, judge('you ' + rot(w)) === 'words');
is('stars', stars('what the ' + rot('shpx')) === 'what the f***');
for (const s of [
  'Hostel 5 is best',
  'class at 8:30 in LA 002',
  'grape juice, assignment, Scunthorpe',
  'नमस्ते दोस्तों',
  'what a chakka bc',
  'CPI 9.87 lol',
  'e.g. this. in short',
  'haha!!! 100% true 👍🏽',
  'a b c d',
])
  is('fine: ' + s, judge(s) === null && stars(s) === s);
is('hidden signs', (await say('c', 'a\u202eb\nc <b>x</b>')).m.m === 'a b c <b>x</b>');
// reports: three different people
const m = (await say('d', 'something rude')).m;
for (const c of ['e', 'e', 'f']) await post({ id: id(c), do: 'report', m: m.i });
is(
  'two are not enough',
  (await get()).list.some((x) => x.i === m.i),
);
await post({ id: id('g'), do: 'report', m: m.i });
is('three are', !(await get()).list.some((x) => x.i === m.i));
// the moderator
is('wrong password', (await post({ id: id('h'), do: 'mod', key: 'nope' }, '2')).s === 403);
is('no password', (await post({ id: id('h'), do: 'off' }, '2')).s === 403);
const key = env.admin,
  spam = (await say('i', 'spam one')).m;
await say('i', 'spam two');
await post({ id: id('h'), do: 'ban', m: spam.i, key }, '2');
is('ban takes it all away', !(await get()).list.some((x) => /^spam/.test(x.m)));
is('and stays out', (await say('i', 'back')).error === 'banned');
await post({ id: id('h'), do: 'off', key }, '2');
is(
  'pause',
  (await get()).off &&
    (await say('j', 'x')).error === 'paused' &&
    (await say('h', 'back soon', { key, n: 'Vineet Gala' })).m.k === 1 &&
    (await get()).off,
);
await post({ id: id('h'), do: 'on', key }, '2');
is('carry on', !(await get()).off && (await say('j', 'x')).ok);
let k = 0;
while ((await say('z', 'msg ' + k)).ok && k < 50) k++;
is('ten a minute', k === 10);
for (let i = 0; i < 12; i++) await post({ id: id('q'), do: 'mod', key: 'guess' + i }, '7.' + 0);
is('guessing stops', (await post({ id: id('r'), do: 'mod', key }, '7.0')).s === 429);
for (let i = 0; i < 200; i++) await post({ id: 'fill' + String(i).padStart(16, '0'), n: 'Asha', m: 'm' + i }, 'ip' + i);
is('keeps the last ones', (await get()).list.length <= 81 && (await get()).list.at(-1).m === 'm199');
is(
  'database down',
  (
    await chat(
      new Request('https://x.y/api/chat'),
      {
        db: async () => {
          throw Error();
        },
      },
      '',
    )
  ).status === 502,
);
// how it talks to the real database
let sent;
globalThis.fetch = async (u, o) => ((sent = [u, o.headers.authorization, o.body]), new Response('[{"result":1},{"result":["x"]}]'));
const out = await redis('https://db.example/', 'tok')(['INCR', 'k'], ['LRANGE', 'chat', 0, 2]);
is('database', out[1][0] === 'x' && sent.join() === 'https://db.example/pipeline,Bearer tok,[["INCR","k"],["LRANGE","chat",0,2]]');
is('no database', redis(undefined, 'x') === null && redis('https://db.example', '') === null);
console.log(bad.length ? 'FAIL ' + bad.join(', ') : `Chat server fine: ${n} checks`);
process.exit(bad.length ? 1 : 0);
