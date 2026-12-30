// the campus chat, with the real server part and a stand-in for the database, both inside the page
const C = campus,
  $ = (i) => document.getElementById(i),
  wait = (ms) => new Promise((r) => setTimeout(r, ms)),
  { chat } = await import('/api/_chat.mjs'),
  { memory } = await import('/tests/memory.mjs'),
  env = { db: null, admin: 'a-long-test-password', salt: 's' },
  real = window.fetch,
  bad = [],
  is = (what, ok) => ok || bad.push(what),
  ask = (o, ip = '1') =>
    chat(
      { method: o ? 'POST' : 'GET', url: location.origin, headers: new Map([['origin', location.origin]]), text: async () => o },
      env,
      ip,
    );
window.fetch = (u, o) => (u === '/api/chat' ? ask(o?.body) : real(u, o));
C.tour?.end?.();
await C.chat.tick();
is('stays away without a database', $('chatb').hidden && !C.chat.ready);
env.db = memory();
const say = (n, m, c = 'z') => ask(JSON.stringify({ id: c.repeat(20), n, m }), c);
await say('Rohan', 'anyone at H5?');
await C.chat.tick();
is('shows with one', !$('chatb').hidden && $('chatb').querySelector('i').textContent === '1');
const key = (k, code) =>
  (document.activeElement || document.body).dispatchEvent(new KeyboardEvent('keydown', { key: k, code, bubbles: true, cancelable: true }));
key('y', 'KeyY');
is('Y opens it', C.chat.on && document.activeElement === $('chname'));
is('badge gone', !$('chatb').querySelector('i').textContent);
const mode = C.mode;
for (const [k, c] of [
  ['5', 'Digit5'],
  ['w', 'KeyW'],
  ['b', 'KeyB'],
])
  key(k, c);
is('typing moves nothing', C.mode === mode && !C.report.on);
const send = async (m) => {
  $('chsay').value = m;
  $('chform').requestSubmit();
  await wait(120);
};
await send('hello');
is('asks for a name', /name/.test($('chnote').textContent) && !/hello/.test($('chlog').textContent));
$('chname').value = 'Asha';
$('chdept').value = "'24 CSE";
await send('<img src=x onerror=window.hacked=1> hi');
is('posts', /<img src=x/.test($('chlog').textContent) && !$('chlog').querySelector('img') && !window.hacked && !$('chsay').value);
is('knows you', $('chwho').hidden && /Asha · '24 CSE/.test($('chas').textContent));
await send('see bit.ly/x');
is('says why not', /links/.test($('chnote').textContent) && $('chsay').value);
await C.chat.tick();
is('once in the list', $('chlog').querySelectorAll('.m').length === 2);
is('only others can be reported', $('chlog').querySelectorAll('.m button').length === 1);
$('chlog').querySelector('button').click();
await wait(120);
is('a report hides it for you', !/Rohan/.test($('chlog').textContent) && [...env.db.all.get('chat')].some((x) => /Rohan/.test(x)));
await say('Spam', 'one', 'q');
await say('Spam', 'two', 'q');
await send('/mod wrong');
is('wrong password', /Wrong/.test($('chnote').textContent));
await send('/mod a-long-test-password');
await C.chat.tick();
is('moderator', /moderator/.test($('chnote').textContent) && !/a-long/.test(JSON.stringify([...env.db.all])));
[...$('chlog').querySelectorAll('.m')]
  .find((m) => /Spam/.test(m.textContent))
  .querySelectorAll('button')[1]
  .click();
await wait(150);
is('ban', !/Spam/.test($('chlog').textContent) && !env.db.all.get('chat').some((x) => /Spam/.test(x)));
await send('/pause');
is('pause', (await (await say('Rohan', 'x', 'p')).json()).error === 'paused');
await send('/resume');
is('resume', (await (await say('Rohan', 'x', 'p')).json()).ok);
await send('/out');
key('Escape', 'Escape');
is('Esc shuts it', !C.chat.on && $('menu').hidden && !$('chatb').hidden);
return { ok: !bad.length, bad, seen: $('chlog').textContent };
