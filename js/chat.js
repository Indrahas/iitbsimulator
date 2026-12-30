// The chat of the whole campus: a name, a batch or department if you like, and a line for everybody who has the site open.
// Its second tab is for your crew alone. That goes over the campus server (people.js) and is not kept anywhere.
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
export function makeChat({ opened, sent, say, rename }) {
  const RULE = $('chrule').textContent;
  let hint = $('chsay').placeholder;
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
    editing = false,
    tab = 0, // 0 everybody, 1 your crew
    line = null, // the campus server: null where there is none, otherwise whether it answers
    mates = false,
    unread = 0,
    waiting = '';
  const crewLog = [];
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
    if (m.live) void 0;
    else if (key) (tool('Remove', 'Remove', 'remove'), tool('Ban', 'Ban the sender of', 'ban'));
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
    const all_ = fresh + unread;
    $('chatb').querySelector('i').textContent = !box.hidden || !all_ ? '' : all_ > 9 ? '9+' : all_;
    [...$('chtabs').children].forEach((b, i) => {
      const n = i ? unread : fresh;
      b.lastChild.textContent = i === tab || !n ? '' : n > 9 ? '9+' : n;
    });
    if (box.hidden) return;
    if (tab) {
      const now = 'crew' + crewLog.length + ago(crewLog.at(-1)?.t || 0);
      if (now === drawn) return;
      const end = !drawn || log.scrollHeight - log.scrollTop - log.clientHeight < 60;
      drawn = now;
      log.replaceChildren(...crewLog.map((m) => (m.note ? el('p', 'note', m.note) : row({ ...m, live: true }))));
      if (end) log.scrollTop = 1e6;
      return;
    }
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
      hint = j.off && !key ? 'Paused for a bit' : 'Say something to everybody';
      if (!tab) $('chsay').placeholder = hint;
      draw();
      return true;
    } catch {
      return false;
    }
  };
  // which of the two you are in
  const turn = (n) => {
    tab = n;
    const crew = n === 1;
    [...$('chtabs').children].forEach((b, i) => b.setAttribute('aria-pressed', i === n));
    $('chtabs').hidden = line === null || !on; // both there, or nothing to choose
    $('chrule').textContent = crew ? 'Only your crew can read this. It is not kept.' : RULE;
    $('crbox').hidden = !crew;
    $('chform').hidden = log.hidden = crew && !mates;
    if (crew) $('chdown').hidden = true;
    $('chsay').placeholder = crew ? 'Say something to your crew' : hint;
    if (crew) unread = 0;
    note('');
    drawn = '';
    draw();
  };
  [...$('chtabs').children].forEach((b, i) => (b.onclick = () => turn(i)));
  // quick while the chat is open and people talk, slow otherwise, and not at all in a hidden tab
  const tick = async () => {
    clearTimeout(timer);
    if (document.hidden) return;
    const r = await get();
    if (r === null) return; // not set up here
    if (r && !on) {
      on = true;
      $('chatb').hidden = false;
      turn(tab);
    }
    if (!on) return;
    if (!box.hidden && !busy) $('chdown').hidden = r || tab === 1;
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
    if (!on && line === null) return;
    opened();
    box.hidden = false;
    drawn = '';
    calm = 0;
    editing = false;
    who();
    turn(!on || (mates && unread) ? 1 : tab);
    fit();
    tick();
    if (!mobile && !$('chform').hidden) ($('chwho').hidden ? $('chsay') : $('chname')).focus();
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
    if (n !== load(localStorage, 'campus-chat-name') || b !== load(localStorage, 'campus-chat-dept')) rename?.(n, b);
    if (tab) {
      save(localStorage, 'campus-chat-name', n);
      save(localStorage, 'campus-chat-dept', b);
      editing = false;
      who();
      note('');
      $('chsay').value = '';
      waiting = m;
      say(m);
      return;
    }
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
  const push = (m) => {
    crewLog.push({ t: Date.now(), ...m });
    if (crewLog.length > 80) crewLog.shift();
    if (!m.note && !m.mine && (box.hidden || !tab)) unread++;
    draw();
  };
  return {
    open,
    close,
    // ---- for along.js
    crew: (m, own) => {
      if (own) waiting = '';
      push({ n: m.n, m: m.m, mine: own });
    },
    note: (t) => push({ note: t }),
    crewed(v) {
      if (v === mates) return;
      mates = v;
      if (!v) crewLog.length = unread = 0;
      if (v || tab) turn(1); // a new crew is what you want to talk to
    },
    line(v) {
      line = v;
      $('chatb').hidden = false;
      turn(on ? tab : 1);
    },
    refused(why) {
      note(why === 'private' ? 'Leave out phone numbers and email addresses.' : WHY[why]);
      if (waiting && !$('chsay').value) $('chsay').value = waiting;
      waiting = '';
    },
    renamed(n, b) {
      $('chname').value = n;
      $('chdept').value = b;
      who();
    },
    tick,
    get on() {
      return !box.hidden;
    },
    get ready() {
      return on || line !== null;
    },
  };
}
