// the page opens on your own feet and you can walk off at once; Space jumps; the menu opens and closes
const C = campus,
  P = C.P,
  mode = C.mode,
  tour = C.tour.on;
window.requestAnimationFrame = () => 0;
const go = (n) => {
  for (let i = 0; i < n; i++) C.step(1 / 60);
};
const x = P.x,
  z = P.z,
  y = P.y;
C.keys.add('KeyW');
go(60);
C.keys.clear();
const walked = Math.hypot(P.x - x, P.z - z);
go(40);
C.jump();
let up = 0;
for (let i = 0; i < 60; i++) {
  C.step(1 / 60);
  up = Math.max(up, P.up);
}
const landed = P.up === 0 && Math.abs(P.y - y) < 3;
C.menu(true);
const open = !document.getElementById('menu').hidden;
C.menu(false);
const shut = document.getElementById('menu').hidden;
return {
  ok: mode === 'walk' && tour && walked > 0.8 && up > 0.5 && up < 1.5 && landed && open && shut,
  mode,
  tour,
  walked,
  up,
  landed,
  open,
  shut,
};
