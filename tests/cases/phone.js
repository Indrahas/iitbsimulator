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
const on = (i) => document.getElementById(i).getClientRects().length > 0,
  bare = !on('mini') && !on('dockbar') && on('menub'); // the world first
C.quest.dash();
await new Promise((r) => setTimeout(r, 300));
const led = on('mini'), // a small map while there is a line to follow
  dash = wide();
C.quest.end();
C.setMode('walk');
// the fist comes up beside somebody and goes away again
const o = C.life.folk.list.find((o) => o.p && !o.prof && !o.f && o.g.visible),
  g = o.g.position;
C.P.place(g.x + 1.2, g.z, null, { x: g.x + 1.2, y: g.y, z: g.z, yaw: 0 });
await new Promise((r) => setTimeout(r, 500));
const fist = on('fist');
return { ok: !map.length && !walk.length && !dash.length && stick && bare && led && fist, map, walk, dash, stick, bare, led, fist };
