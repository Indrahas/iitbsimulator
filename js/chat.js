// The chat of the whole campus: a name, a batch or department if you like, and a line for everybody who has the site open.
// api/_chat.mjs keeps the messages. Where it has no database, the button never shows.
import { mobile } from './core.js';
const $ = (i) => document.getElementById(i),
  WHY = {
    name: 'Put your name in first.',
    taken: 'That name is not available. Pick another.',
    link: 'No links here, please.',
    private: 'Leave out phone numbers and email addresses. Everybody can read this.',
    words: 'That word is not okay here.',
    again: 'You just said that.',
    slow: 'Too fast. Wait a minute.',
    banned: 'You cannot post here for now.',
    paused: 'The chat is paused for a bit.',
    key: 'Wrong password.',
  };
const load = (s, k) => {
    try {
      return s.getItem(k) || '';
    } catch {
      return '';
    }
  },
  save = (s, k, v) => {
    try {
      s.setItem(k, v);
    } catch {
      // private window: it lasts as long as the page
    }
  };
const ago = (t) => {
  const m = (Date.now() - t) / 60000;
  return m < 1 ? 'now' : m < 60 ? `${m | 0} min` : m < 1440 ? `${(m / 60) | 0} h` : `${(m / 1440) | 0} d`;
};
export function makeChat({ opened, sent }) {
  const box = $('chat'),
    log = $('chlog'),
    note = (t) => ($('chnote').textContent = t),
    el = (tag, cls, text) => {
      const e = document.createElement(tag);
      if (cls) e.className = cls;
      if (text) e.textContent = text; // always as text: what people type never becomes part of the page
      return e;
    };
  let id = load(localStorage, 'campus-chat-id'),
    key = load(sessionStorage, 'campus-chat-key'),
    list = [],
    mine = [], // sent a moment ago and perhaps not in the list yet
    gone = new Set(),
    last = +load(localStorage, 'campus-chat-seen'),
    timer = 0,
    calm = 0,
    drawn = '',
    busy = false,
    on = false,
    editing = false;
  if (!/^[\w-]{16,40}$/.test(id)) {
    id = [...crypto.getRandomValues(new Uint8Array(12))].map((b) => b.toString(16).padStart(2, '0')).join('');
    save(localStorage, 'campus-chat-id', id);
  }
  $('chname').value = load(localStorage, 'campus-chat-name');
  $('chdept').value = load(localStorage, 'campus-chat-dept');
  const call = async (o) => {
    try {
      const r = await fetch('/api/chat', {
          method: 'POST',
          headers: { 'content-type': 'application/json' },
          body: JSON.stringify({ id, ...(key && { key }), ...o }),
        }),
        j = await r.json();
      if (j.error === 'key' && key) save(sessionStorage, 'campus-chat-key', (key = ''));
      return j;
    } catch {
      return { error: 'net' };
    }
  };
  const act = async (m, what) => {
    const r = await call({ do: what, m: m.i });
    if (r.error) return note(WHY[r.error] || 'That did not work. Try again.');
    for (const x of what === 'ban' ? list.filter((x) => x.n === m.n && x.b === m.b) : [m]) gone.add(x.i);
    note(what === 'report' ? 'Reported, and hidden for you.' : 'Done.');
    draw();
  };
  const row = (m) => {
    const d = el('div', 'm'),
      h = el('div', 'h');
    h.append(el('b', '', m.n));
    if (m.k) h.append(el('i', '', 'maker'));
    if (m.b) h.append(el('span', '', m.b));
    h.append(el('time', '', ago(m.t)));
    const tool = (t, label, what) => {
      const b = el('button', '', t);
      b.setAttribute('aria-label', `${label} the message of ${m.n}`);
      b.title = label;
      b.onclick = () => act(m, what);
      h.append(b);
    };
    if (key) (tool('Remove', 'Remove', 'remove'), tool('Ban', 'Ban the sender of', 'ban'));
    else if (!m.k && !m.own) tool('Report', 'Report', 'report');
    d.append(h, el('p', '', m.m));
    return d;
  };
  const all = () => [...list, ...mine.filter((m) => !list.some((x) => x.i === m.i))].filter((m) => !gone.has(m.i));
  const draw = () => {
    const l = all(),
      own = load(localStorage, 'campus-chat-own').split(' '),
      fresh = l.filter((m) => m.t > last && !own.includes(m.i)).length;
    for (const m of l) m.own = own.includes(m.i);
    $('chatb').querySelector('i').textContent = !box.hidden || !fresh ? '' : fresh > 9 ? '9+' : fresh;
    if (box.hidden) return;
    if (l.length) save(localStorage, 'campus-chat-seen', (last = Math.max(last, l.at(-1).t)));
    const now = l.map((m) => m.i + ago(m.t)).join() + !!key;
    if (now === drawn) return;
    const end = !drawn || log.scrollHeight - log.scrollTop - log.clientHeight < 60;
    drawn = now;
    log.replaceChildren(...(l.length ? l.map(row) : [el('p', 'none', 'Nobody has said anything yet. Go first.')]));
    if (end) log.scrollTop = 1e6;
  };
  const get = async () => {
    try {
      const r = await fetch('/api/chat'),
        j = r.ok && (await r.json());
      if (!j) return false;
      if (j.on !== true) return null;
      calm = j.list.at(-1)?.i === list.at(-1)?.i ? calm + 1 : 0;
      list = j.list;
      mine = mine.filter((m) => Date.now() - m.t < 2e4);
      $('chsay').placeholder = j.off && !key ? 'Paused for a bit' : 'Say something to everybody';
      draw();
      return true;
    } catch {
      return false;
    }
  };
  // quick while the chat is open and people talk, slow otherwise, and not at all in a hidden tab
  const tick = async () => {
    clearTimeout(timer);
    if (document.hidden) return;
    const r = await get();
    if (r === null) return; // not set up here
    if (r && !on) {
      on = true;
      $('chatb').hidden = false;
    }
    if (!on) return;
    if (!box.hidden && !busy) $('chdown').hidden = r;
    clearTimeout(timer);
    timer = setTimeout(tick, box.hidden ? 60000 : calm > 20 ? 15000 : 6000);
  };
  const who = () => {
    const known = $('chname').value.trim().length > 1 && !editing;
    $('chwho').hidden = known;
    $('chas').hidden = !known;
    $('chas').querySelector('span').textContent = [$('chname').value.trim(), $('chdept').value.trim()].filter(Boolean).join(' · ');
  };
  // above the keyboard of a phone
  const fit = () => {
    const v = window.visualViewport;
    if (!mobile || !v || box.hidden) return;
    box.style.top = v.offsetTop + 8 + 'px';
    box.style.height = Math.min(v.height - 16, 520) + 'px';
    log.scrollTop = 1e6;
  };
  window.visualViewport?.addEventListener('resize', fit);
  window.visualViewport?.addEventListener('scroll', () => !box.hidden && mobile && (box.style.top = visualViewport.offsetTop + 8 + 'px'));
  document.addEventListener('visibilitychange', () => on && !document.hidden && tick());
  const close = () => {
    if (box.contains(document.activeElement)) document.activeElement.blur(); // or the keys stay with the box
    box.hidden = true;
    note('');
    draw();
  };
  const open = () => {
    if (!on) return;
    opened();
    box.hidden = false;
    drawn = '';
    calm = 0;
    editing = false;
    who();
    draw();
    fit();
    tick();
    if (!mobile) ($('chwho').hidden ? $('chsay') : $('chname')).focus();
  };
  $('chatb').onclick = () => (box.hidden ? open() : close());
  $('chatx').onclick = close;
  $('chedit').onclick = () => {
    editing = true;
    who();
    $('chname').focus();
  };
  $('chform').onsubmit = async (e) => {
    e.preventDefault();
    const m = $('chsay').value.trim(),
      n = $('chname').value.trim(),
      b = $('chdept').value.trim();
    if (busy) return;
    if (m[0] === '/') {
      // for the moderator: /mod password, /pause, /resume, /out. Nothing that starts with a slash is ever posted
      $('chsay').value = '';
      const [, c, rest] = /^\/(\w*)\s*(.*)$/.exec(m) || [];
      if (c === 'out') key = '';
      else if (c === 'mod') key = rest;
      else if (!key || !/^(pause|resume)$/.test(c)) return note('Messages cannot start with a slash.');
      const r = c === 'out' ? {} : await call({ do: { mod: 'mod', pause: 'off', resume: 'on' }[c] });
      if (r.error) key = '';
      save(sessionStorage, 'campus-chat-key', key);
      note(r.error ? WHY[r.error] || 'That did not work.' : c === 'mod' ? 'You are the moderator in this tab.' : 'Done.');
      return draw();
    }
    if (n.length < 2) {
      note(WHY.name);
      return $('chname').focus();
    }
    if (!m) return $('chsay').focus();
    busy = $('chsend').disabled = true;
    const r = await call({ n, b, m });
    busy = $('chsend').disabled = false;
    if (!r.ok) {
      if (/name|taken/.test(r.error)) ((editing = true), who());
      return note(WHY[r.error] || 'Not sent. Try again in a moment.');
    }
    note('');
    $('chsay').value = '';
    save(localStorage, 'campus-chat-name', n);
    save(localStorage, 'campus-chat-dept', b);
    save(localStorage, 'campus-chat-own', [...load(localStorage, 'campus-chat-own').split(' '), r.m.i].slice(-40).join(' '));
    editing = false;
    who();
    mine.push(r.m);
    calm = 0;
    drawn = '';
    draw();
    sent();
  };
  setTimeout(tick, 2500); // after the map has settled
  return {
    open,
    close,
    tick,
    get on() {
      return !box.hidden;
    },
    get ready() {
      return on;
    },
  };
}
