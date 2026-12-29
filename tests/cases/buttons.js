// the see-through buttons on a computer: there by default, they switch modes and views, stay clear of the blue button, and H hides them for good
const C = campus,
  $ = (i) => document.getElementById(i),
  seen = (i) => $(i).getClientRects().length > 0,
  key = (code, key) => dispatchEvent(new KeyboardEvent('keydown', { code, key })),
  wait = (ms) => new Promise((r) => setTimeout(r, ms)),
  text = () => $('barkeys').textContent,
  // does the blue button lie on any of them?
  clash = () => {
    const a = $('act').getBoundingClientRect();
    if (!a.width) return false;
    return [...document.querySelectorAll('#barmodes button, #barkeys > *')].some((e) => {
      const b = e.getBoundingClientRect();
      return b.right > a.left && b.left < a.right && b.bottom > a.top && b.top < a.bottom;
    });
  };
const start = seen('barmodes') && !seen('barshow') && /ShiftRun/.test(text()) && /VMy eyes/.test(text());
document.querySelector('#barmodes [data-m=cycle]').click();
await wait(500);
const cycle = C.mode === 'cycle' && /Steer/.test(text()) && !/Punch/.test(text()) && !clash();
document.querySelector('#barkeys [data-h=view]').click();
await wait(300);
const view = /VBehind me/.test(text());
document.querySelector('#barmodes [data-m=map]').click();
await wait(500);
const a = $('menub').getBoundingClientRect(),
  b = $('side').getBoundingClientRect(),
  map = C.mode === 'map' && /DragMove/.test(text()) && a.right < b.left && !clash();
document.querySelector('#barmodes [data-m=walk]').click();
await wait(300);
key('KeyH', 'h');
const hidden = !seen('barmodes') && !seen('barkeys') && seen('barshow') && localStorage.getItem('iitb-campus-bar') === '0';
$('barshow').click();
const back = seen('barmodes') && localStorage.getItem('iitb-campus-bar') === '1';
return { ok: start && cycle && view && map && hidden && back, start, cycle, view, map, hidden, back, text: text() };
