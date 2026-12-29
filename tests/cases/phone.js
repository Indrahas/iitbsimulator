// on a phone nothing may stick out sideways (the filter row slides on purpose), and walking must show the stick
const C = campus,
  wide = () =>
    [...document.querySelectorAll('body *')]
      .filter((e) => {
        const b = e.getBoundingClientRect(),
          s = getComputedStyle(e);
        return b.width && s.visibility !== 'hidden' && !e.closest('#labels,#cats,[hidden]') && (b.left < -2 || b.right > innerWidth + 2);
      })
      .map((e) => e.id || e.className || e.tagName);
const map = wide();
C.setMode('walk', { x: 228, z: 150 }, { x: 228, z: 200 });
await new Promise((r) => setTimeout(r, 1500));
const walk = wide(),
  stick = !document.getElementById('stick').hidden;
return { ok: !map.length && !walk.length && stick, map, walk, stick };
