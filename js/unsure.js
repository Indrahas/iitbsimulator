// "Not verified" notes: every spot where no picture, video or plan was found. Switched on under (i), listed there by place.
import * as THREE from 'three';
import { UNSURE } from './kit.js';
import { blockAt } from './inside.js';
import { buildingAt } from './core.js';
const { hypot, ceil, abs } = Math,
  v = new THREE.Vector3(),
  T = [];
let on = false;
const seen = (c, q) => {
  const d = hypot(q.x - c.x, q.y - c.y, q.z - c.z),
    n = ceil(d / 1.5);
  for (let k = 1; k < n - 1; k++) {
    const t = k / n,
      x = c.x + (q.x - c.x) * t,
      z = c.z + (q.z - c.z) * t,
      y = c.y + (q.y - c.y) * t,
      b = buildingAt(x, z);
    if (b && !b.open ? b.top > y : blockAt(x, y, z)) return false;
  }
  return true;
};
export const count = () => UNSURE.length;
export function setup(go) {
  // the switch and the list in the About panel
  const box = document.getElementById('unsure'),
    list = document.getElementById('unlist'),
    sw = document.getElementById('unsw');
  if (!box || !UNSURE.length) return;
  box.hidden = false;
  document.getElementById('unn').textContent = UNSURE.length;
  const G = new Map();
  for (const q of UNSURE) (G.get(q.at) || G.set(q.at, []).get(q.at)).push(q);
  for (const [n, L] of [...G].sort((a, b) => a[0].localeCompare(b[0], 'en', { numeric: true }))) {
    const d = document.createElement('details'),
      s = document.createElement('summary'),
      u = document.createElement('ul');
    s.textContent = `${n} (${L.length})`;
    for (const q of L) {
      const l = document.createElement('li'),
        b = document.createElement('button');
      b.className = 'lnk';
      b.textContent = 'Show';
      b.onclick = () => {
        on = sw.checked = true;
        go(q);
      };
      l.append(q.text + ' ', b);
      u.append(l);
    }
    d.append(s, u);
    list.append(d);
  }
  sw.onchange = () => {
    on = sw.checked;
    if (!on) for (const t of T) t.b.hidden = true;
  };
}
export function draw(cam, walking) {
  if (!on) return;
  if (!T.length)
    for (const q of UNSURE) {
      const b = document.createElement('span');
      b.className = 'un';
      b.textContent = '? ' + q.text;
      b.hidden = true;
      document.getElementById('labels').append(b);
      T.push({ q, b });
    }
  const c = cam.position,
    far = walking ? 60 : 260,
    C = [];
  for (const t of T) {
    t.d = hypot(t.q.x - c.x, t.q.y - c.y, t.q.z - c.z);
    if (t.d < far) C.push(t);
    else t.b.hidden = true;
  }
  C.sort((a, b) => a.d - b.d);
  let n = 0;
  const B = [];
  for (const t of C) {
    v.set(t.q.x, t.q.y, t.q.z).project(cam);
    if (n >= 9 || v.z > 1 || abs(v.x) > 1 || abs(v.y) > 1 || (walking && !seen(c, t.q))) {
      t.b.hidden = true;
      continue;
    }
    t.b.hidden = false;
    t.w ??= t.b.offsetWidth;
    t.h ??= t.b.offsetHeight;
    const x = (v.x * 0.5 + 0.5) * innerWidth - t.w / 2;
    let y = (-v.y * 0.5 + 0.5) * innerHeight - t.h / 2;
    for (const q of B) if (abs(x + t.w / 2 - q[0]) < (t.w + q[2]) / 2 && abs(y + t.h / 2 - q[1]) < t.h + 2) y = q[1] + t.h / 2 + 3;
    B.push([x + t.w / 2, y + t.h / 2, t.w]);
    t.b.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`;
    n++;
  }
}
