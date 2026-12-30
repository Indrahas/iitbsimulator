// The chat of the whole campus. One list of messages, the newest first, in a Redis database (Upstash, from the Storage page of Vercel).
// Without a database the chat button stays away. CHAT_ADMIN is the moderator's password: in the chat, type /mod and the password.
const KEEP = 80, // messages
  WEEK = 604800, // seconds
  LONG = 240,
  MOD = 12; // the shortest password that is accepted
const answer = (status, o, cache = 'no-store') =>
  new Response(JSON.stringify(o), { status, headers: { 'content-type': 'application/json', 'cache-control': cache } });

// a pipeline of commands to Upstash. Gives the results in order
export const redis = (url, token) =>
  /^https:\/\//.test(url || '') && token
    ? async (...cmds) => {
        const r = await fetch(url.replace(/\/$/, '') + '/pipeline', {
          method: 'POST',
          headers: { authorization: 'Bearer ' + token },
          body: JSON.stringify(cmds),
          signal: AbortSignal.timeout(5000),
        });
        if (!r.ok) throw Error('database ' + r.status);
        return (await r.json()).map((x) => {
          if (x.error) throw Error('database');
          return x.result;
        });
      }
    : null;

// ---- what may be said. The words are turned by 13 letters, so that nobody has to read them here
const turn = (s) => s.replace(/[a-z]/g, (c) => String.fromCharCode(((c.charCodeAt(0) - 84) % 26) + 97)),
  words = (s) => new Set(turn(s).split(' ')),
  // hate: the message is refused
  HATE = words(
    'avttre avttref avttn avttnf sntt sntttbg sntf sntttbgf snttbg snttbgf genaal uvwen xngvn xnghn xnghr puvaxv puvaxl puvaxf punzne ounatv ohunatv thygv thygvf ergneq ergneqf encr encrq encvfg xlf cnxv cnxvf',
  ),
  // swearing: the message goes through with stars
  SWEAR = words(
    'shpx shpxre shpxvat shpxrq zbgureshpxre ovgpu ovgpurf phag phagf juber fyhg qvpx chffl znqnepubq oruapubq orurapubq oufqx oubfqvxr oubfnqvxr puhgvln puhgvln puhgvlr punaq ybqn ybqr ynhqn ynhqr ynjqn ynjqr enaqv tnaq tnaqh wungh wunng',
  );
const LEET = { 0: 'o', 1: 'i', 3: 'e', 4: 'a', 5: 's', 7: 't', '@': 'a', $: 's', '!': 'i' };
// one word as the lists have it: no accents, no digits for letters, no stretched letters
const bare = (w) =>
  w
    .normalize('NFKD')
    .toLowerCase()
    .replace(/[013457@$!]/g, (c) => LEET[c])
    .replace(/[^a-z]/g, '');
const short = (w) => w.replace(/(.)\1+/g, '$1'),
  has = (set, w) => {
    const b = bare(w);
    if (!b) return false;
    if (set.has(b)) return true;
    for (const x of set) if (/(.)\1\1/.test(b) && short(x) === short(b)) return true;
    return false;
  };
export const clean = (s, n) =>
  (typeof s === 'string' ? s : '')
    .normalize('NFC')
    .replace(/[\p{Cc}\p{Cf}\p{Co}\p{Zl}\p{Zp}]/gu, (c) => (c === '\u200d' || c === '\u200c' ? c : ' ')) // hidden signs, but not those inside emoji and Hindi
    .replace(/(\p{Mn}{3})\p{Mn}+/gu, '$1') // letters piled up with marks
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, n);
export function judge(s) {
  const l = s.split(' '),
    // s p a c e d letters count as one word
    joined = s.replace(/(?<=^|\s)(\S)\s(?=\S(\s|$))/g, '$1').split(' ');
  if ([...l, ...joined].some((w) => has(HATE, w) || w.split(/[^\p{L}\p{N}@$!]+/u).some((x) => has(HATE, x)))) return 'words';
  if (/https?:|www\.|\b[a-z0-9-]+\.(com|in|net|org|io|app|me|co|xyz|gg|ly|link|site|online|dev|ru|info|shop|top)\b/i.test(s)) return 'link';
  if (/[\w.+-]+@[\w-]+\.\w/.test(s) || /(\d[\s-]?){9,}\d/.test(s)) return 'private';
  return null;
}
export const stars = (s) =>
  s
    .split(' ')
    .map((w) => (has(SWEAR, w) ? w[0] + '*'.repeat(Math.max(2, Math.min(8, w.length - 1))) : w))
    .join(' ');
const NOT_YOU = /^(admin|administrator|moderator|mod|maker|official|iitb|iitbombay|director|vineetgala)$/,
  PROF = /^\s*prof(essor)?\b/i; // nobody speaks for a teacher

// may somebody go by this name? Gives the reason if not
export const named = (n, mod) =>
  n.length < 2 || !/\p{L}/u.test(n) ? 'name' : !mod && (NOT_YOU.test(bare(n)) || PROF.test(n)) ? 'taken' : judge(n);
export async function chat(req, { db, admin, salt = '' }, ip) {
  const get = req.method === 'GET';
  if (!get && req.method !== 'POST') return answer(405, { error: 'method' });
  if (!db) return get ? answer(200, { on: false }, 'max-age=0, s-maxage=60') : answer(503, { error: 'off' });
  const hash = async (s) =>
    [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(salt + '|' + s)))]
      .slice(0, 9)
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');
  const list = async () => {
      const [l] = await db(['LRANGE', 'chat', 0, KEEP]);
      return l.map((s) => ({ s, ...JSON.parse(s) }));
    },
    show = (l) => {
      const old = Date.now() - WEEK * 1000;
      return l
        .filter((m) => m.i !== 'off' && m.t > old)
        .map(({ i, t, n, b, m, k }) => ({ i, t, n, b, m, ...(k && { k }) }))
        .reverse();
    };
  try {
    if (get) {
      const l = await list();
      // everybody gets the same answer, and the network of the host keeps it for five seconds: a full campus costs no more than one visitor
      return answer(200, { on: true, off: l[0]?.i === 'off', list: show(l) }, 'max-age=0, s-maxage=5');
    }
    const from = req.headers.get('origin') || '';
    if (from.replace(/^https?:\/\//, '') !== (req.headers.get('x-forwarded-host') || new URL(req.url).host))
      return answer(403, { error: 'origin' });
    const raw = await req.text();
    if (raw.length > 4000) return answer(413, { error: 'long' });
    let q;
    try {
      q = JSON.parse(raw);
    } catch {
      return answer(400, { error: 'json' });
    }
    if (!q || typeof q !== 'object' || !/^[\w-]{16,40}$/.test(q.id)) return answer(400, { error: 'json' });
    const net = await hash('ip ' + ip),
      me = await hash('id ' + q.id);
    // a whole hostel can share one address, so the address has a wide limit and the browser a narrow one
    const [a, , c, , banned] = await db(
      ['INCR', 'chat:net:' + net],
      ['EXPIRE', 'chat:net:' + net, 60, 'NX'],
      ['INCR', 'chat:id:' + me],
      ['EXPIRE', 'chat:id:' + me, 60, 'NX'],
      ['EXISTS', 'chat:ban:' + me],
    );
    if (a > 60 || c > 10) return answer(429, { error: 'slow' });
    let mod = false;
    if (q.key) {
      // wrong passwords: ten in an hour from one address
      const w = 'chat:key:' + net,
        [n] = await db(['GET', w]);
      if (+n >= 10) return answer(429, { error: 'slow' });
      mod = (admin || '').length >= MOD && (await hash('k ' + q.key)) === (await hash('k ' + admin));
      if (!mod) {
        await db(['INCR', w], ['EXPIRE', w, 3600, 'NX']);
        return answer(403, { error: 'key' });
      }
    }
    if (q.do === 'mod') return mod ? answer(200, { ok: true }) : answer(403, { error: 'key' });
    if (q.do === 'report') {
      const m = (await list()).find((m) => m.i === q.m);
      if (!m || m.k) return answer(200, { ok: true });
      const k = 'chat:rep:' + m.i,
        [n] = await db(['INCR', 'chat:reps:' + net], ['EXPIRE', 'chat:reps:' + net, 3600, 'NX']);
      if (n > 12) return answer(429, { error: 'slow' });
      const [, , r] = await db(['SADD', k, me], ['EXPIRE', k, WEEK], ['SCARD', k]);
      if (r >= 3) await db(['LREM', 'chat', 0, m.s]); // three people: it goes
      return answer(200, { ok: true });
    }
    if (q.do) {
      if (!mod) return answer(403, { error: 'key' });
      const l = await list(),
        m = l.find((m) => m.i === q.m);
      if (q.do === 'remove' && m) await db(['LREM', 'chat', 0, m.s]);
      else if (q.do === 'ban' && m) {
        await db(['SET', 'chat:ban:' + m.a, 1, 'EX', WEEK]);
        const all = l.filter((x) => x.a === m.a);
        await db(...all.map((x) => ['LREM', 'chat', 0, x.s]));
      } else if (q.do === 'off' && l[0]?.i !== 'off') await db(['LPUSH', 'chat', '{"i":"off"}']);
      else if (q.do === 'on') await db(['LREM', 'chat', 0, '{"i":"off"}']);
      return answer(200, { ok: true });
    }
    if (banned) return answer(403, { error: 'banned' });
    const n = clean(q.n, 24),
      b = clean(q.b, 20),
      m = clean(q.m, LONG);
    const odd = named(n, mod);
    if (odd) return answer(400, { error: odd });
    if (!m) return answer(400, { error: 'empty' });
    const no = judge(b) || (mod ? null : judge(m));
    if (no) return answer(400, { error: no });
    const l = await list();
    if (l[0]?.i === 'off' && !mod) return answer(503, { error: 'paused' });
    if (l.slice(0, 6).some((x) => x.a === me && x.m === stars(m))) return answer(400, { error: 'again' });
    const t = Date.now(),
      x = {
        i: t.toString(36) + Math.random().toString(36).slice(2, 6),
        t,
        n: stars(n),
        b: stars(b),
        m: stars(m),
        a: me,
        ...(mod && { k: 1 }),
      };
    const paused = l[0]?.i === 'off';
    await db(
      ...(paused ? [['LREM', 'chat', 0, '{"i":"off"}']] : []),
      ['LPUSH', 'chat', JSON.stringify(x)],
      ...(paused ? [['LPUSH', 'chat', '{"i":"off"}']] : []),
      ['LTRIM', 'chat', 0, Math.min(KEEP, l.filter((o) => !(o.t <= t - WEEK * 1000)).length)], // what is older than a week goes for good
      ['EXPIRE', 'chat', WEEK],
    );
    return answer(200, { ok: true, m: show([x])[0] });
  } catch {
    return answer(502, { error: 'down' }, get ? 'max-age=0, s-maxage=15' : 'no-store');
  }
}
