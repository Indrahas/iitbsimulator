// Draws the small campus plan of the loading screen from the map data and puts it into index.html: node tools/bootmap.mjs
// Run it after roads, buildings or lakes have changed. Each line is a kind (r road, p path, b building, w water) and its corners in
// steps of 3 m, the first from the origin and every other from the one before. Roads and buildings are sorted by distance from the main gate.
import fs from 'node:fs';
import { ROOT } from './browser.mjs';
const read = (f) => JSON.parse(fs.readFileSync(`${ROOT}/data/${f}.json`, 'utf8'));
const S = 3,
  GATE = [353, 888],
  BOX = [-1250, -1150, 1150, 1250];
const inside = ([x, z]) => x > BOX[0] && x < BOX[2] && z > BOX[1] && z < BOX[3];
const thin = (P, tol) => {
  // Douglas-Peucker
  if (P.length < 3) return P;
  const [a, b] = [P[0], P.at(-1)],
    l = Math.hypot(b[0] - a[0], b[1] - a[1]);
  let k = 0,
    m = 0;
  P.forEach((p, i) => {
    const d = l ? Math.abs((b[0] - a[0]) * (p[1] - a[1]) - (b[1] - a[1]) * (p[0] - a[0])) / l : Math.hypot(p[0] - a[0], p[1] - a[1]);
    if (d > m) [m, k] = [d, i];
  });
  return m < tol ? [a, b] : [...thin(P.slice(0, k + 1), tol).slice(0, -1), ...thin(P.slice(k), tol)];
};
const pairs = (r) => Array.from({ length: r.length / 2 }, (_, i) => [r[i * 2], r[i * 2 + 1]]);
const pack = (k, P) => {
  let x = 0,
    z = 0;
  return (
    k +
    P.map((p) => {
      const a = Math.round(p[0] / S),
        b = Math.round(p[1] / S),
        s = `${a - x},${b - z}`;
      [x, z] = [a, b];
      return s;
    }).join(' ')
  );
};
const far = (P) => Math.min(...P.map((p) => Math.hypot(p[0] - GATE[0], p[1] - GATE[1])));
// the lakes end where the detailed map does: carry them on past the edge of the screen
const on = ([x, z]) => [x < -1860 ? -5000 : x > 1380 ? 5000 : x, z < -1560 ? -4000 : z > 1600 ? 4000 : z];
const { nodes, ways } = read('roads');
const roads = ways
  .map((w) => {
    let P = w.n.map((i) => nodes[i]).filter(inside);
    if (P.length < 2 || (!w.c && !/^(primary|secondary)$/.test(w.k))) return null;
    if (Math.hypot(P[0][0] - GATE[0], P[0][1] - GATE[1]) > Math.hypot(P.at(-1)[0] - GATE[0], P.at(-1)[1] - GATE[1])) P = P.reverse();
    return [far(P), pack(w.w >= 5 ? 'r' : 'p', thin(P, 3))];
  })
  .filter(Boolean);
const houses = read('buildings')
  .filter((b) => b.c !== 'out' && b.a > 160 && inside([b.x, b.z]))
  .map((b) => {
    const P = pairs(b.r[0]);
    return [far(P), pack('b', thin([...P, P[0]], 3.5).slice(0, -1))];
  });
const water = read('land')
  .water.filter((w) => !w.pool && w.r[0].length > 20)
  .map((w) => pack('w', thin(pairs(w.r[0]).map(on), 5)));
const near = (a, b) => a[0] - b[0];
const text = [...water, ...roads.sort(near).map((r) => r[1]), ...houses.sort(near).map((r) => r[1])].join('\n');
const file = `${ROOT}/index.html`,
  html = fs.readFileSync(file, 'utf8'),
  spot = /(<script type="text\/plain" id="bootplan">)[\s\S]*?(<\/script>)/;
if (!spot.test(html)) throw Error('index.html has no place for the plan');
fs.writeFileSync(
  file,
  html.replace(spot, (_, a, b) => `${a}\n${text}\n    ${b}`),
);
console.log(`${roads.length} roads, ${houses.length} buildings, ${water.length} lakes, ${text.length} characters`);
