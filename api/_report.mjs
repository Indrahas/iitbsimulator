// Takes a report from js/report.js and passes it on to a private Discord channel. Nothing is stored here.
// Set REPORT_WEBHOOK to the address of a Discord channel webhook in the settings of the host. Without it the form offers GitHub only.
const KIND = { broken: 'Broken', place: 'Place looks wrong', slow: 'Runs badly', idea: 'Idea', remove: 'Take something out' };
const MAX = 1.6e6; // bytes of one report, picture included
const seen = new Map(); // reports per address in the last ten minutes, as far as this copy of the function remembers
const answer = (status, o) =>
  new Response(JSON.stringify(o), { status, headers: { 'content-type': 'application/json', 'cache-control': 'no-store' } });
const cut = (s, n) => (typeof s === 'string' ? s : '').slice(0, n);

export async function handle(req, hook, ip) {
  const on = /^https:\/\/(\w+\.)?discord(app)?\.com\/api\/webhooks\/\d+\/[\w-]+$/.test(hook || '');
  if (req.method === 'GET') return answer(200, { on });
  if (req.method !== 'POST') return answer(405, { error: 'method' });
  if (!on) return answer(503, { error: 'not set up' });
  const from = req.headers.get('origin') || '';
  if (from.replace(/^https?:\/\//, '') !== (req.headers.get('x-forwarded-host') || new URL(req.url).host))
    return answer(403, { error: 'origin' });
  if (+(req.headers.get('content-length') || 0) > MAX) return answer(413, { error: 'too big' });
  const now = Date.now(),
    mine = (seen.get(ip) || []).filter((t) => now - t < 6e5);
  if (mine.length >= 5) return answer(429, { error: 'slow down' });
  let b;
  try {
    const t = await req.text();
    if (t.length > MAX) return answer(413, { error: 'too big' });
    b = JSON.parse(t);
  } catch {
    return answer(400, { error: 'json' });
  }
  if (b?.web) return answer(200, { ok: true }); // a field people do not see: only robots fill it in
  const what = cut(b?.what, 3000).trim();
  if (!Object.hasOwn(KIND, b?.kind) || what.length < 5) return answer(400, { error: 'empty' });
  if (seen.size > 5000) seen.clear();
  seen.set(ip, [...mine, now]);
  const form = new FormData(),
    embed = { title: KIND[b.kind], description: what, fields: [], color: 0x1c5a9c };
  const who = cut(b.contact, 120).trim(),
    about = cut(b.about, 1000).replaceAll('```', "'''");
  if (who) embed.fields.push({ name: 'Contact', value: who });
  if (about) embed.fields.push({ name: 'Details', value: '```\n' + about + '\n```' });
  const m = /^data:image\/jpeg;base64,([A-Za-z0-9+/=]+)$/.exec(cut(b.shot, MAX));
  if (m) {
    const bytes = Uint8Array.from(atob(m[1]), (c) => c.charCodeAt(0));
    if (bytes[0] === 0xff && bytes[1] === 0xd8) {
      form.append('files[0]', new Blob([bytes], { type: 'image/jpeg' }), 'view.jpg');
      embed.image = { url: 'attachment://view.jpg' };
    }
  }
  form.append('payload_json', JSON.stringify({ embeds: [embed], allowed_mentions: { parse: [] } }));
  const r = await fetch(hook, { method: 'POST', body: form }).catch(() => null);
  return r?.ok ? answer(200, { ok: true }) : answer(502, { error: 'not delivered' });
}
