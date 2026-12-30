// "Timeline" in the menu: what changed, when, and who did it. All of it comes from data/timeline.json, newest first.
// A change is a text, or {text, by} when somebody other than the names under the title did it. `by` holds GitHub names;
// without it, it was the maker of the map.
const $ = (i) => document.getElementById(i),
  el = (tag, text, cls) => {
    const e = document.createElement(tag);
    if (text) e.textContent = text;
    if (cls) e.className = cls;
    return e;
  },
  who = (n, text = '@' + n) => {
    const a = el('a', text);
    a.href = 'https://github.com/' + encodeURIComponent(n);
    a.target = '_blank';
    a.rel = 'noopener';
    return a;
  },
  all = (l) => l.flatMap((n, i) => (i ? [', ', who(n)] : [who(n)])),
  // noon keeps the day the same in every time zone
  day = (d) => new Date(d + 'T12:00:00').toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' }),
  authors = (u) => new Set([...(u.by || []), ...u.changes.flatMap((c) => c.by || [])]);
let ready = null;
function fill({ people, updates }) {
  $('makers').replaceChildren(
    ...people.map((p) => {
      const li = el('li'),
        n = updates.filter((u) => p.github && authors(u).has(p.github)).length,
        b = el('b');
      b.append(p.github ? who(p.github, p.name) : p.name);
      if (p.linkedin) {
        const a = el('a', 'LinkedIn');
        a.href = 'https://www.linkedin.com/in/' + encodeURIComponent(p.linkedin);
        a.target = '_blank';
        a.rel = 'noopener';
        b.append(' · ', a);
      }
      li.append(b, el('span', p.made.join(', ') + (n ? ` · ${n} update${n > 1 ? 's' : ''}` : '')));
      return li;
    }),
  );
  $('updates').replaceChildren(
    ...updates.map((u) => {
      const li = el('li'),
        p = el('p', '', 'when'),
        time = el('time', day(u.date)),
        ul = el('ul');
      time.dateTime = u.date;
      p.append(time, ...(u.by?.length ? [' · ', ...all(u.by)] : []));
      for (const c of u.changes) {
        const q = el('li', c.text || c);
        if (c.by) q.append(' ', ...all(c.by));
        ul.append(q);
      }
      li.append(el('h3', u.title), p, ul);
      return li;
    }),
  );
}
export const timeline = {
  get on() {
    return !$('story').hidden;
  },
  close() {
    $('story').hidden = true;
  },
  async open() {
    $('story').hidden = false;
    $('story').scrollTop = 0;
    $('storyx').focus();
    try {
      await (ready ||= fetch('data/timeline.json')
        .then((r) => (r.ok ? r.json() : Promise.reject(r.status)))
        .then(fill));
      $('storyno').hidden = true;
    } catch {
      ready = null; // the next time it is opened it tries again
      $('storyno').hidden = false;
    }
  },
};
