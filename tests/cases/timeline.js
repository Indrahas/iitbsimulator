// the timeline opens from the menu, names everybody, newest first, and closes with Esc and with the cross
const $ = (i) => document.getElementById(i),
  wait = (ms) => new Promise((r) => setTimeout(r, ms)),
  open = async () => {
    $('menub').click();
    $('past').click();
    await wait(600);
  };
campus.tour?.end?.();
$('menub').click();
// the maker is named at the bottom of About and nowhere else
const name = /vineet gala|linkedin/i,
  maker = !name.test($('menu').textContent) && name.test($('about').lastElementChild.textContent) && !$('by').querySelector('a');
dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', code: 'Escape' }));
await wait(400);
await open();
const shown = !$('story').hidden && $('menu').hidden && $('storyno').hidden,
  d = await (await fetch('data/timeline.json')).json(),
  dates = [...document.querySelectorAll('#updates time')].map((t) => t.dateTime),
  order = dates.length === d.updates.length && dates.every((t, i) => !i || t <= dates[i - 1]),
  named = [...document.querySelectorAll('#updates > li')].every((l, i) => !!l.querySelector('.when a') === !!d.updates[i].by?.length),
  people = $('makers').children.length === d.people.length,
  r = $('story').getBoundingClientRect(),
  fits = r.left >= 0 && r.right <= innerWidth && r.top >= 0 && r.bottom <= innerHeight && $('story').scrollWidth <= $('story').clientWidth;
dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', code: 'Escape' }));
const esc = $('story').hidden && $('menu').hidden;
await open();
$('storyx').click();
const o = {
  maker,
  quiet: !name.test($('story').textContent) && !$('story').querySelector('a[href*="linkedin"]'),
  shown,
  order,
  named,
  people,
  fits,
  esc,
  cross: $('story').hidden,
};
return { ok: Object.values(o).every(Boolean), ...o };
