import * as THREE from 'three';
import { MapControls } from 'three/addons/controls/MapControls.js';
import { D, U, load, ground, farGround, buildingAt, slug, mobile, calm, Geo, col, X0, Z0, X1, Z1, WX, WZ } from './core.js';
import { makeWorld, ribbon, shadeAt, onRoad } from './world.js';
import { makeBuildings } from './buildings.js';
import { makeTrees, makeGrass } from './trees.js';
import { makeProps } from './props.js';
import { makePost } from './post.js';
import { makeViews, roofAt } from './views.js';
import { makeGraph, makeLife, WILD } from './life.js';
import { makePlayer } from './player.js';
import { circle } from './solid.js';
import { PLACES, ARRIVE, blockAt, inPlace, daylight } from './inside.js';
let sky_ = null;
import { tickPlaces } from './kit.js';
import * as doubt from './unsure.js';
import { prepare, raise, tickCells } from './places/index.js';
import { makeStreets } from './streets.js';
import { makeLake, poolAt } from './lake.js';
import { makeCrew } from './crew.js';
import { makeFight } from './fight.js';
import { makeFolk } from './folk.js';
import { makeProfs } from './profs.js';
import { makeTalk } from './talk.js';
const $ = (i) => document.getElementById(i),
  esc = (s) => String(s).replace(/[&<>"']/g, (c) => '&#' + c.charCodeAt(0) + ';');
const CAT = {
  hostel: ['Hostels', '#a8442a', 'Hostel'],
  academic: ['Academics', '#1c5a9c', 'Academic'],
  food: ['Food', '#b06a00', 'Food and tea'],
  sport: ['Sports', '#2c7a4b', 'Sports'],
  sight: ['Sights', '#7a3f7d', 'Sight'],
  bus: ['Tum-tum stops', '#33706f', 'Shuttle stop'],
  home: ['Residences', '#6d5f4d', 'Residence'],
  service: ['Services', '#4d5a63', 'Campus service'],
};
const KIND = {
  art: 'sight',
  view: 'sight',
  culture: 'sight',
  park: 'sight',
  gate: 'sight',
  food: 'food',
  bus: 'bus',
  library: 'academic',
  sport: 'sport',
  shop: 'service',
  service: 'service',
  bench: 'sight',
  guest: 'home',
};
const TOP = {
  'Nandan Nilekani Main Building': 99,
  'Lecture Hall Complex 1 & 2': 92,
  'Convocation Hall': 95,
  'Central Library': 94,
  'IIT Main Gate': 90,
  'New SAC (New Gymkhana)': 84,
  'Old SAC (Students’ Activity Centre)': 83,
  'Victor Menezes Convention Centre': 86,
  KReSIT: 85,
  'Sameer Hill': 88,
  'IIT Hospital': 80,
  'Open Air Theatre (OAT)': 70,
  'Powai Lake Viewpoint': 72,
  'ASPIRE Research Park': 78,
  'IDC School of Design': 66,
  'Shailesh J. Mehta School of Management': 74,
  'Gymkhana Indoor Courts': 60,
  'Kendriya Vidyalaya': 58,
};
const NOTE = {
  'Nandan Nilekani Main Building': 'The long white block at the head of the lawns. Named after alumnus Nandan Nilekani.',
  'Convocation Hall': 'दीक्षांत सभागृह. Look for the folded, zigzag canopy that runs around it.',
  'Central Library': 'Known by its patterned concrete screens, which keep the sun off the books.',
  'Lecture Hall Complex 1 & 2': 'Finish line of the 8:30 dash.',
  'Victor Menezes Convention Centre': 'Auditorium, seminar room and lecture halls under one roof.',
  'Sameer Hill': 'The classic view: the whole campus, Powai Lake and the Hiranandani skyline.',
  'Powai Lake': 'The campus runs along its northern and eastern shore. Watch for mugger crocodiles.',
  'Vihar Lake': 'On the edge of Sanjay Gandhi National Park, just past the northern boundary.',
  'IIT Main Gate': 'The way in from Adi Shankaracharya Marg.',
  KReSIT: 'The Kanwal Rekhi School of Information Technology building.',
  'Infinity Corridor': 'The covered walkway that stitches the departments together.',
};
const items = [];
let sel = null,
  mode = 'map',
  W,
  B,
  T,
  streets,
  life,
  graph,
  P,
  V,
  post,
  grass,
  props,
  lake,
  crew,
  fight,
  talk,
  boards,
  route = null,
  q = mobile ? 0 : 2,
  dash = null,
  drag = null;
const lens = { map: 0, walk: 0, cycle: 1, ride: 0 },
  D3 = { p: new THREE.Vector3(), yaw: 0, pitch: 0.3 }; // which of its two views each mode is in
const low = () => mode === 'walk' || mode === 'cycle' || mode === 'ride',
  foot = () => mode === 'walk' || mode === 'cycle';
const st = { hour: 8.5, rain: false };
function index() {
  const gr = new Map();
  for (const b of D.buildings) {
    b.gid = b.i;
    if (b.c === 'out' || !b.n || /^(Staff quarters|Faculty bungalow)/.test(b.n)) continue;
    const k = b.hn ? 'h' + b.hn : b.n.replace(/ [ABC] Wing$/, '');
    (gr.get(k) || gr.set(k, []).get(k)).push(b);
  }
  for (const [k, a] of gr) {
    let A = 0,
      x = 0,
      z = 0;
    a.forEach((b) => {
      A += b.a;
      x += b.x * b.a;
      z += b.z * b.a;
      b.gid = a[0].i;
    });
    x /= A;
    z /= A;
    const big = a.reduce((p, b) => (b.a > p.a ? b : p)),
      n = a[0].hn ? 'Hostel ' + a[0].hn : k,
      c = big.c === 'guest' ? 'home' : big.c;
    if (a.length === 1 || Math.hypot(big.x - x, big.z - z) > 120) {
      x = big.x;
      z = big.z;
    }
    const it = {
      n,
      c,
      x,
      z,
      h: Math.max(...a.map((b) => b.h)),
      b: big,
      all: a,
      gid: a[0].i,
      pr:
        TOP[n] ||
        (/^Hostel \d+$/.test(n)
          ? 76
          : c === 'hostel'
            ? 24
            : c === 'academic'
              ? 30 + Math.min(20, A / 200)
              : c === 'home'
                ? 18 + big.h / 6
                : 22),
    };
    items.push(it);
    a.forEach((b) => (b.it = it));
  }
  for (const p of D.places) {
    if (p.k === 'area' || p.k === 'temple') continue;
    const n = p.n;
    if (items.some((i) => i.n === n && Math.hypot(i.x - p.x, i.z - p.z) < 150)) continue;
    items.push({
      n,
      c: KIND[p.k] || 'service',
      k: p.k,
      x: p.x,
      z: p.z,
      pr: TOP[n] || { view: 60, culture: 40, art: 24, food: 20, sport: 26, bus: 10, gate: 50, park: 12, bench: 2 }[p.k] || 8,
    });
  }
  const cor = D.roads.ways.find((w) => /Infinit/.test(w.name) && w.n.length > 3) || D.roads.ways.find((w) => /Infinit/.test(w.name));
  if (cor) {
    const c = D.roads.nodes[cor.n[cor.n.length >> 1]];
    items.push({ n: 'Infinity Corridor', c: 'academic', x: c[0], z: c[1], pr: 68 });
  }
  items.push(
    { n: 'Powai Lake', c: 'sight', lake: 1, x: -560, z: 640, pr: 89 },
    { n: 'Vihar Lake', c: 'sight', lake: 1, x: -560, z: -1180, pr: 82 },
  );
  const used = {};
  for (const i of items) {
    let s = slug(i.n) || 'place';
    used[s] = (used[s] || 0) + 1;
    i.id = used[s] > 1 ? s + '-' + used[s] : s;
    i.y = i.b ? i.b.y + i.h + 1.5 : ground(i.x, i.z) + (i.lake ? 2 : i.k === 'bus' ? 4 : 5);
  }
}
const find = (n) => items.find((i) => i.n === n) || items.find((i) => i.n.includes(n));
let R, scene, cam, ctl;
function boot3d() {
  R = new THREE.WebGLRenderer({ canvas: $('view'), antialias: false, powerPreference: 'high-performance' });
  R.shadowMap.enabled = true;
  R.shadowMap.type = THREE.BasicShadowMap;
  R.shadowMap.autoUpdate = false;
  R.toneMapping = THREE.NoToneMapping;
  R.info.autoReset = false;
  post = makePost(R);
  scene = new THREE.Scene();
  cam = new THREE.PerspectiveCamera(42, 1, 4, 16000);
  cam.layers.enable(1);
  ctl = new MapControls(cam, $('view'));
  ctl.enableDamping = !calm;
  ctl.dampingFactor = 0.09;
  ctl.maxPolarAngle = 1.46;
  ctl.minDistance = 35;
  ctl.maxDistance = 3400;
  ctl.zoomToCursor = true;
  cam.position.set(-520, 1080, 2050);
  ctl.target.set(-60, 45, -40);
}
const FOV = () =>
  ({
    map: innerWidth < innerHeight ? 58 : 42,
    drone: 62,
    walk: lens.walk ? 58 : 68,
    cycle: lens.cycle ? 58 : 70,
    ride: lens.ride ? 56 : 72,
  })[mode];
let budget = mobile ? 1.1e6 : 2.5e6; // pixels drawn per frame, lowered on slow machines
const size = () => {
  const w = innerWidth,
    h = innerHeight;
  R.setPixelRatio(Math.min(devicePixelRatio, 1.5, Math.sqrt(budget / (w * h))));
  const k = R.getPixelRatio();
  R.setSize(w, h, false);
  post.resize(Math.round(w * k), Math.round(h * k));
  cam.aspect = w / h;
  cam.fov = FOV();
  cam.updateProjectionMatrix();
  W && (W.dirty = true);
};
// ---- camera flights
let fly = null;
function flyTo(t, p, ms = 1500) {
  if (calm || document.hidden) {
    ctl.target.copy(t);
    cam.position.copy(p);
    fly = null;
    return;
  }
  fly = { a: ctl.target.clone(), b: t, c: cam.position.clone(), d: p, t: 0, ms };
}
function focus(it) {
  if (lens.map) {
    const y = ground(it.x, it.z),
      t = new THREE.Vector3(it.x, y, it.z);
    return flyTo(t, new THREE.Vector3(t.x, y + (it.lake ? 1500 : Math.max(260, (it.h || 20) * 4)), t.z + 1));
  }
  const y = ground(it.x, it.z),
    r = it.lake ? 900 : it.b ? Math.max(150, Math.sqrt(it.all.reduce((s, b) => s + b.a, 0)) * 2.6 + it.h * 2.2) : 150,
    t = new THREE.Vector3(it.x, y + (it.h || 0) * 0.35, it.z),
    d = new THREE.Vector3().subVectors(cam.position, ctl.target);
  d.y = 0;
  d.normalize();
  const R_ = innerWidth > 640 ? r : r * 1.35;
  if (innerWidth <= 640) t.addScaledVector(d, r * 0.42); // keep it above the card on phones
  flyTo(t, new THREE.Vector3(t.x + d.x * R_ * 0.82, t.y + R_ * 0.66, t.z + d.z * R_ * 0.82));
}
// ---- selection
function select(it, b, quiet) {
  if (route && !dash && mode === 'map') clearRoute();
  sel = it || null;
  const gid = it?.gid ?? b?.gid ?? -1;
  U.uSel.value = gid;
  const o = it?.b || b;
  if (o) {
    const a = it?.all || [o];
    let r = 0;
    const x = it ? it.x : o.x,
      z = it ? it.z : o.z;
    for (const c of a) {
      const e = c.bb;
      r = Math.max(r, Math.hypot(e[0] - x, e[1] - z), Math.hypot(e[2] - x, e[3] - z));
    }
    U.uSelP.value.set(x, z, r * 0.8, U.uSelP.value.w);
    selW = 1;
  } else selW = 0;
  if (!it && !b) {
    $('card').hidden = true;
    $('card').innerHTML = '';
    if (location.hash)
      try {
        history.replaceState(null, '', location.pathname + location.search);
      } catch {}
    return;
  }
  card(
    it || {
      n:
        b.n ||
        { home: 'Residence', service: 'Campus building', academic: 'Academic building', hostel: 'Hostel building' }[b.c] ||
        'Building',
      c: b.c === 'guest' ? 'home' : b.c,
      x: b.x,
      z: b.z,
      b,
      all: [b],
      h: b.h,
      anon: 1,
    },
  );
  if (it && !quiet) {
    try {
      history.replaceState(null, '', '#' + it.id);
    } catch {}
  }
}
let selW = 0;
function card(it) {
  const c = CAT[it.c] || CAT.service,
    b = it.b,
    rows = [];
  if (b) {
    const s = {
      sat: 'measured from satellite, 2023',
      levels: 'from its floor count',
      est: 'estimated',
      photo: 'judged from photos',
      adj: 'satellite reading, trimmed to match photos',
    }[b.s];
    rows.push(['Height', `${Math.round(it.h)} m, ${s}`]);
    if (b.lv) rows.push(['Floors', `${b.lv} on OpenStreetMap`]);
    const A = it.all.reduce((s, q) => s + q.a, 0);
    rows.push(['Footprint', `${A.toLocaleString('en-IN')} m²${it.all.length > 1 ? ` in ${it.all.length} blocks` : ''}`]);
  }
  if (it.n === 'Sameer Hill' || it.k === 'view') rows.push(['Elevation', `${Math.round(ground(it.x, it.z))} m`]);
  if (graph && !it.lake) {
    const g = find('IIT Main Gate'),
      r = g && g !== it && graph.route(graph.near(g.x, g.z), graph.near(it.x, it.z));
    if (r) rows.push(['Main Gate', `${dist(r.len)}, ${mins(r.len)} min on foot`]);
  }
  $('card').style.setProperty('--c', c[1]);
  $('card').innerHTML =
    `<button class="x" aria-label="Close">×</button><p class="k">${c[2]}</p><h2>${esc(it.n)}</h2>${NOTE[it.n] ? `<p>${NOTE[it.n]}</p>` : ''}${rows.length ? `<dl>${rows.map((r) => `<dt>${r[0]}</dt><dd>${r[1]}</dd>`).join('')}</dl>` : ''}${it.lake ? '' : `<div class="row"><button class="btn go" data-a="go">Go there</button><button class="btn" data-a="dir">Directions</button></div>`}`;
  $('card').hidden = false;
  $('card').onclick = (e) => {
    const a = e.target.dataset.a;
    if (e.target.className === 'x') select(null);
    else if (a === 'go') {
      goTo(it);
    } else if (a === 'dir') dirs(it);
  };
}
function vantage(it) {
  // an open spot outside with a clear view of the building's front
  if (!it.b) {
    const d = it.k === 'gate' ? 26 : it.k === 'art' ? 5.5 : 0;
    if (d) {
      let b = -1e9,
        o = null;
      for (let q = 0.7; q < 1.4; q += 0.15)
        for (let a = 0; a < 6.28; a += 0.13) {
          const x = it.x + Math.cos(a) * d * q,
            z = it.z + Math.sin(a) * d * q;
          if (P.room(x, z, 1.2) < 11 || P.near(x, z, 1)) continue;
          let ob = 0;
          for (let t = 0.1; t < 1; t += 0.08) {
            const X = it.x + (x - it.x) * t,
              Z = it.z + (z - it.z) * t;
            if (buildingAt(X, Z)) ob += 9;
            if (P.near(X, Z, 0.5)) ob += 1;
          }
          const s =
            -ob * 6 +
            (Math.cos(a) * U.uSun.value.x + Math.sin(a) * U.uSun.value.z) * 4 -
            Math.abs(q - 1) * 6 +
            (d > 9 && onRoad(x, z, -1, -1) ? 9 : 0);
          if (s > b) {
            b = s;
            o = { x, z, to: it };
          }
        }
      if (o) return o;
    }
    const n = graph.N[graph.near(it.x, it.z)];
    return Math.hypot(n[0] - it.x, n[1] - it.z) < 75 ? { x: n[0], z: n[1] } : it;
  }
  const all = new Set(it.all),
    D_ = Math.max(16, Math.min(46, it.h * 1.15 + 11)),
    sx = U.uSun.value.x,
    sz = U.uSun.value.z;
  let best = -1e9,
    o = it;
  for (const b of it.all)
    for (let r = 12; r < 130; r += 6)
      for (let a = 0; a < 6.28; a += 0.2618) {
        const x = b.x + Math.cos(a) * r,
          z = b.z + Math.sin(a) * r;
        if (P.room(x, z, 1.7) < 11 || P.near(x, z, 1.5)) continue;
        let d = 1;
        for (; d < r; d += 1.5) {
          const h = buildingAt(x - Math.cos(a) * d, z - Math.sin(a) * d);
          if (h) {
            if (!all.has(h)) d = 1e9;
            break;
          }
        }
        if (d >= r && d < 1e8) d = r;
        const ob = [3, 6, 9, 13].reduce((q, t) => q + (P.near(x - Math.cos(a) * t, z - Math.sin(a) * t, 0.8) ? 12 / t : 0), 0),
          s = -Math.abs(d - D_) - ob * 3 - shadeAt(x, z) * 9 + (Math.cos(a) * sx + Math.sin(a) * sz) * 7 - r * 0.02 - (it.b === b ? 0 : 8);
        if (s > best) {
          best = s;
          o = { x, z, to: b };
        }
      }
  return o;
}
function goTo(it) {
  const v = vantage(it);
  setMode('walk', v, v.to || (it.b ? it : null));
}
const dist = (m) => (m < 950 ? Math.round(m / 10) * 10 + ' m' : (m / 1000).toFixed(1) + ' km'),
  mins = (m, k = 4.8) => Math.max(1, Math.round(m / ((k * 1000) / 60)));
// ---- directions
let rline = null;
function clearRoute() {
  if (rline) {
    scene.remove(rline);
    rline.geometry.dispose();
    rline = null;
  }
  route = null;
}
function draw(r) {
  clearRoute();
  route = r;
  const G = new Geo(['uv', 2]),
    pts = [];
  for (let i = 0; i < r.P.length - 1; i++) {
    const a = r.P[i],
      b = r.P[i + 1],
      l = Math.hypot(b[0] - a[0], b[1] - a[1]),
      k = Math.max(1, Math.ceil(l / 6));
    for (let j = 0; j < k; j++) pts.push([a[0] + ((b[0] - a[0]) * j) / k, a[1] + ((b[1] - a[1]) * j) / k]);
  }
  pts.push(r.P[r.P.length - 1]);
  if (pts.length < 2) return;
  ribbon(pts, mode === 'map' ? 7 : foot() && !lens[mode] ? 0.9 : 1.5, mode === 'map' ? 1.4 : 0.28, G, col('#fff'));
  rline = new THREE.Mesh(G.build(), routeMat);
  routeMat.depthTest = mode !== 'map';
  rline.renderOrder = 5;
  scene.add(rline);
}
const routeMat = (() => {
  const c = document.createElement('canvas');
  c.width = 64;
  c.height = 128;
  const g = c.getContext('2d');
  g.fillStyle = '#ff7a1a';
  g.fillRect(0, 0, 64, 128);
  g.strokeStyle = '#fff';
  g.lineWidth = 9;
  g.lineJoin = 'round';
  for (const y of [30, 94]) {
    g.beginPath();
    g.moveTo(14, y - 12);
    g.lineTo(32, y + 10);
    g.lineTo(50, y - 12);
    g.stroke();
  }
  const t = new THREE.CanvasTexture(c);
  t.wrapT = THREE.RepeatWrapping;
  t.colorSpace = THREE.SRGBColorSpace;
  t.flipY = false;
  t.repeat.y = 0.8;
  return new THREE.MeshBasicMaterial({
    map: t,
    transparent: true,
    opacity: 0.95,
    side: THREE.DoubleSide,
    depthWrite: false,
    fog: false,
    toneMapped: false,
  });
})();
function dirs(to) {
  $('card').style.setProperty('--c', '#1c5a9c');
  $('card').innerHTML =
    `<button class="x" aria-label="Close">×</button><h2>Directions</h2><form id="route"><label for="ra">From</label><input id="ra" list="all" autocomplete="off"><label for="rb">To</label><input id="rb" list="all" autocomplete="off"><datalist id="all">${items
      .filter((i) => !i.lake)
      .map((i) => `<option value="${esc(i.n)}">`)
      .join(
        '',
      )}</datalist><p id="rmsg"></p><div class="row"><button class="btn" type="button" id="swap">Swap</button><button class="btn go" type="button" id="rgo">Cycle it</button></div></form>`;
  $('card').hidden = false;
  const a = $('ra'),
    b = $('rb'),
    here = foot();
  a.value = here ? 'Where I am' : to.n === 'IIT Main Gate' ? 'Central Library' : 'IIT Main Gate';
  b.value = to.n;
  const look = (v) =>
    v === 'Where I am' ? { n: v, x: P.x, z: P.z } : v === to.n ? to : items.find((i) => i.n.toLowerCase() === v.trim().toLowerCase());
  const go = () => {
    const f = look(a.value),
      t = look(b.value);
    if (!f || !t) {
      $('rmsg').textContent = 'Pick both places from the list.';
      clearRoute();
      return;
    }
    const r = graph.route(graph.near(f.x, f.z), graph.near(t.x, t.z));
    if (!r || f === t || r.len < 5) {
      $('rmsg').textContent = f === t || r ? 'You are already there.' : 'No mapped path joins these two.';
      clearRoute();
      return;
    }
    draw(r);
    $('rmsg').innerHTML = `<strong>${dist(r.len)}</strong>, ${mins(r.len)} min on foot or ${mins(r.len, 14)} min by cycle`;
    if (mode === 'map') {
      let x0 = 1e9,
        x1 = -1e9,
        z0 = 1e9,
        z1 = -1e9;
      for (const p of r.P) {
        x0 = Math.min(x0, p[0]);
        x1 = Math.max(x1, p[0]);
        z0 = Math.min(z0, p[1]);
        z1 = Math.max(z1, p[1]);
      }
      const m = Math.max(x1 - x0, z1 - z0, 220),
        c = new THREE.Vector3((x0 + x1) / 2, ground((x0 + x1) / 2, (z0 + z1) / 2), (z0 + z1) / 2);
      flyTo(c, new THREE.Vector3(c.x, c.y + m * 1.35, c.z + m * 0.95));
    }
  };
  a.onchange = b.onchange = go;
  $('swap').onclick = () => {
    [a.value, b.value] = [b.value, a.value];
    go();
  };
  $('rgo').onclick = () => {
    const f = look(a.value),
      t = look(b.value);
    if (f && t) {
      const r = route;
      setMode('cycle', f, t);
      if (r) draw(r);
    }
  };
  $('route').onsubmit = (e) => {
    e.preventDefault();
    go();
  };
  $('card').onclick = (e) => {
    if (e.target.className === 'x') {
      clearRoute();
      select(null);
    }
  };
  go();
}
// ---- modes. Each has its own camera; most have two views, switched with V or the pair of buttons in the dock.
let bus = null,
  savedCam = null;
const LENS = {
  map: ['Tilted', 'From above'],
  walk: ['My eyes', 'Behind me'],
  cycle: ['My eyes', 'Behind me'],
  ride: ['My seat', 'Outside'],
};
const SAY = {
  map: [
    ['Map', 'The whole campus as a model. Drag to move, right-drag to turn, scroll to zoom.', 'One finger to move, two to turn and zoom.'],
    ['Map, from above', 'A flat plan with north up. Drag to move, scroll to zoom.', 'Drag to move, pinch to zoom.'],
  ],
  drone: [
    [
      'Drone',
      'Free flight. W A S D to fly, E and Q for up and down, drag to look, Shift for speed. It will not go through roofs or walls.',
      'Stick to fly, arrows for up and down, drag to look.',
    ],
  ],
  walk: [
    [
      'Walk, through your eyes',
      'Eye level, 1.6 m up. W A S D to move, drag or arrow keys to look, Shift to run, F to punch.',
      'Stick to walk, drag to look around.',
    ],
    [
      'Walk, from behind',
      'You can see yourself. The camera swings round walls, and steps into your eyes in tight spots.',
      'Stick to walk, drag to look around.',
    ],
  ],
  cycle: [
    [
      'Cycle, through your eyes',
      'You go where you look. W to pedal, A and D or drag to steer, Shift to sprint.',
      'Stick to pedal, drag to steer.',
    ],
    ['Cycle, from behind', 'W to pedal, A and D to steer, Shift to sprint. The camera swings round walls.', 'Stick to pedal and steer.'],
  ],
  ride: [
    ['Tum-tum, from your seat', 'Sit back, it does its round by itself. Drag to look out.', 'Drag to look out.'],
    ['Tum-tum, from outside', 'Follow the shuttle on its round. Drag to look, scroll to move closer.', 'Drag to look around.'],
  ],
};
const RIDE = {
  car: ['Car', 'W to go, S brakes and then reverses, A and D steer, Space is the hand brake, Shift for full throttle.'],
  scooter: ['Scooter', 'W is the throttle, S brakes, A and D or drag to steer, Shift for full speed.'],
  cow: ['Cow', 'W to amble, Shift to make it gallop, A and D or drag to steer.'],
  dog: ['Dog', 'W to go, Shift to run, A and D or drag to steer. Mind your feet.'],
  leopard: ['Leopard', 'W to go, Shift for the fastest legs on campus, A and D or drag to steer.'],
  croc: ['Crocodile', 'W to swim, Shift to go faster, A and D or drag to steer. It stays in the lake.'],
};
function dock() {
  for (const b of $('modes').children) {
    b.setAttribute('aria-pressed', b.dataset.m === mode);
    if (b.dataset.m === 'cycle') b.textContent = RIDE[P?.on?.k]?.[0] || 'Cycle';
  }
  const L = LENS[mode];
  $('lens').hidden = !L;
  if (L)
    [...$('lens').children].forEach((b, i) => {
      b.textContent = L[i];
      b.setAttribute('aria-pressed', i === lens[mode]);
    });
  document.body.classList.toggle('moving', mode !== 'map');
  $('mini').hidden = mode === 'map';
  $('stick').hidden = !(mobile && (foot() || mode === 'drone'));
  $('alt').hidden = !(mobile && mode === 'drone');
  $('fist').hidden = !(mobile && mode === 'walk');
}
function say() {
  const r = foot() && RIDE[P.on?.k];
  if (r) {
    toast(
      `<strong>${r[0]}</strong>${mobile ? 'Stick to go and steer. Push it to the edge for speed.' : r[1] + (P.on.k === 'car' ? ' E to get out.' : ' E to get off.')}`,
      5200,
    );
    return;
  }
  const a = SAY[mode][lens[mode] || 0];
  toast(`<strong>${a[0]}</strong>${a[mobile ? 2 : 1]}`, 5200);
}
function pose() {
  // near plane, avatar and head angle for the current mode and view
  if (mode === 'cycle') {
    if (!P.on) P.mount('cycle');
  } else if (P.on) P.leave();
  if (mode !== 'walk' && mode !== 'cycle') P.sw = null;
  const eyes = foot() && !lens[mode];
  cam.near = mode === 'map' ? 4 : mode === 'drone' ? 0.6 : mode === 'ride' && !lens.ride ? 0.12 : 0.2;
  cam.far = mode === 'map' ? 16000 : 11000;
  cam.updateProjectionMatrix();
  P.g.visible = foot();
  P.fp = eyes;
  P.dist = P.on ? P.on.K.zoom : 4.2;
  P.cp = mode === 'ride' ? (lens.ride ? 0.22 : 0.04) : eyes ? (mode === 'cycle' ? 0.1 : 0.03) - (P.tilt || 0) : 0.2;
  P.tilt = 0;
  V.reset(mode === 'ride' ? 10 : P.dist);
  U.uCut.value = 0;
  grass.visible = mode !== 'map';
  if (!foot()) {
    show(null);
    talk?.quiet();
  }
  cam.up.set(0, 1, 0);
}
function setLens(i) {
  if (!LENS[mode] || lens[mode] === i) return;
  lens[mode] = i;
  if (mode === 'map') {
    above(i);
  } else {
    V.from(550);
    pose();
  }
  dock();
  say();
}
function above(on) {
  const t = (fly?.b || ctl.target).clone(),
    d = Math.max(120, (fly?.d || cam.position).distanceTo(t));
  ctl.enableRotate = !on;
  ctl.maxPolarAngle = 1.46;
  flyTo(
    t,
    on ? new THREE.Vector3(t.x, t.y + Math.max(300, d), t.z + 1) : new THREE.Vector3(t.x - d * 0.3, t.y + d * 0.55, t.z + d * 0.75),
    900,
  );
}
function setMode(m, at, face) {
  if (m === 'cycle' && !at && foot() && (P.wet || P.tree || P.air)) {
    toast(
      P.wet ? '<strong>Not in the water</strong>Get out first, then cycle.' : '<strong>Not up here</strong>Climb down first, then cycle.',
    );
    return;
  }
  if (P.on && (at || m !== 'cycle')) P.leave();
  const was = mode,
    a = ctl.target;
  if (was === 'map' && m !== 'map') savedCam = [a.clone(), cam.position.clone()];
  if (dash && m !== 'cycle' && m !== 'walk') endDash();
  const from = was === 'ride' ? bus.g.position : was === 'drone' ? D3.p : was === 'map' ? a : P.g.position,
    yaw = was === 'map' ? Math.atan2(a.x - cam.position.x, a.z - cam.position.z) : was === 'drone' ? D3.yaw : P.cy;
  mode = m;
  fly = null;
  ctl.enabled = m === 'map';
  if (m !== was) V.from(was === 'map' ? 1500 : 900);
  const door = at && m === 'walk' && face !== null && ARRIVE.find((q) => q.name === at.n);
  if (door) {
    P.place(door.x, door.z, null, door);
  } else if (foot() && (at || !(was === 'walk' || was === 'cycle'))) {
    if (at) P.place(at.x, at.z, face === null ? null : face || at);
    else {
      const n = graph.N[graph.near(from.x, from.z, true)];
      P.cy = P.yaw = yaw;
      P.place(n[0], n[1]);
      P.look();
    }
    if (at && !(face && Math.hypot(face.x - P.x, face.z - P.z) < 220)) P.look();
    else if (at && lens[m] === 0) {
      const h = (face.top || P.y) - P.y - 1.6;
      P.tilt = h > 0 ? Math.min(0.32, Math.atan2(h * 0.45, Math.hypot(face.x - P.x, face.z - P.z)) * 0.8) : 0;
    }
  }
  if (m === 'ride') {
    bus = life.buses.reduce((b, c) => (c.g.position.distanceTo(from) < b.g.position.distanceTo(from) ? c : b));
    seat = 0;
    P.cy = bus.g.rotation.y;
    P.free = 0;
  }
  if (m === 'drone') {
    D3.yaw = yaw;
    D3.pitch = 0.32;
    if (was === 'map') {
      D3.p.copy(cam.position);
      const g = farGround(D3.p.x, D3.p.z),
        h = D3.p.y - g;
      if (h > 240) {
        D3.p.set(a.x - Math.sin(yaw) * 260, 0, a.z - Math.cos(yaw) * 260);
        D3.p.y = farGround(D3.p.x, D3.p.z) + 170;
      }
    } else D3.p.set(from.x - Math.sin(yaw) * 30, from.y + 36, from.z - Math.cos(yaw) * 30);
    D3.p.y = Math.max(D3.p.y, roofAt(D3.p.x, D3.p.z, 2) + 6);
  }
  if (m === 'map') {
    V.S.blend = null;
    if (!at && savedCam && Math.hypot(savedCam[0].x - from.x, savedCam[0].z - from.z) < 260) {
      ctl.target.copy(savedCam[0]);
      flyTo(savedCam[0], savedCam[1]);
    } else {
      const t = new THREE.Vector3(from.x, ground(from.x, from.z), from.z);
      ctl.target.copy(t);
      flyTo(
        t,
        lens.map
          ? new THREE.Vector3(t.x, t.y + 420, t.z + 1)
          : new THREE.Vector3(t.x - Math.sin(yaw) * 220, t.y + 190, t.z - Math.cos(yaw) * 220),
        1200,
      );
    }
  }
  pose();
  W.dirty = true;
  dock();
  if (m !== 'map') {
    selW = 0;
    U.uSel.value = -1;
    if (!at || innerWidth <= 640 || !face) $('card').hidden = true;
  }
  if (m !== 'map' || was !== 'map') say();
  if (route) draw(route);
  if (document.activeElement && document.activeElement !== document.body && m !== 'map') document.activeElement.blur();
}
let tt;
function toast(h, ms = 4200) {
  const t = $('toast');
  t.innerHTML = h;
  t.hidden = false;
  clearTimeout(tt);
  tt = setTimeout(() => (t.hidden = true), ms);
}
const clock = (h) => {
  const m = Math.round(h * 60) % 1440,
    H = Math.floor(m / 60);
  return `${H % 12 || 12}:${String(m % 60).padStart(2, '0')} ${H < 12 ? 'am' : 'pm'}`;
};
function setHour(h) {
  st.hour = D.hour = h;
  $('hour').value = h;
  $('clock').textContent = clock(h);
  W.setHour(h);
}
function setRain(v) {
  st.rain = W.rainOn = v;
  $('rain').setAttribute('aria-pressed', v);
  W.setHour(st.hour);
}
// ---- 8:30 dash
function startDash() {
  const hs = items.filter((i) => i.c === 'hostel' && /^Hostel \d+$/.test(i.n)),
    h = hs[Math.floor(Math.random() * hs.length)],
    l = find('Lecture Hall Complex 1 & 2');
  select(null);
  setHour(8.25);
  setMode('cycle', h, l);
  const a = graph.near(P.x, P.z),
    r = graph.route(a, graph.near(l.x, l.z));
  const s = graph.N[a];
  P.place(s[0], s[1]);
  const n = r.P.find((p) => Math.hypot(p[0] - P.x, p[1] - P.z) > 14) || r.P[r.P.length - 1];
  P.cy = P.yaw = Math.atan2(n[0] - P.x, n[1] - P.z);
  draw(r);
  dash = { t: r.len / 9.4 + 9, T: r.len / 9.4 + 9, l, h };
  $('hud').hidden = false;
  $('dash').textContent = 'Give up';
  toast(
    `<strong>You overslept in ${esc(h.n)}</strong>Attendance closes at 8:30. The lecture hall is ${dist(r.len)} away. Hold Shift to pedal harder.`,
    5200,
  );
}
function endDash(msg) {
  dash = null;
  $('hud').hidden = true;
  $('hud').classList.remove('late');
  $('dash').textContent = '8:30 dash';
  clearRoute();
  msg && toast(msg, 7000);
}
function tickDash(dt) {
  dash.t -= dt;
  const k = Math.max(0, dash.t / dash.T),
    s = Math.ceil(k * 600),
    m = 8 * 3600 + 30 * 60 - s;
  $('hud').innerHTML =
    `<b>8:${String(Math.floor(m / 60) % 60).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}</b>${Math.max(0, Math.round(Math.hypot(P.x - dash.l.x, P.z - dash.l.z) / 10) * 10)} m to the lecture hall`;
  $('hud').classList.toggle('late', dash.t < 12);
  if (Math.hypot(P.x - dash.l.x, P.z - dash.l.z) < 62)
    endDash(
      `<strong>Made it, ${Math.max(1, Math.round((s / 60) * 10) / 10)} campus minutes to spare</strong>Attendance marked. You may now fall asleep in the back row.`,
    );
  else if (dash.t <= 0) endDash('<strong>8:30. The door is shut.</strong>Go get a chai. Press 8:30 dash to try again.');
}
// ---- labels
const LB = [];
let filt = null;
function makeLabels() {
  for (const i of items) {
    const b = document.createElement('button');
    b.textContent = i.n
      .replace('Nandan Nilekani ', '')
      .replace('Tum-tum stop: ', '')
      .replace(/ \(.*\)$/, '')
      .replace('Bench: ', '')
      .replace(/^(.{27}).{3,}$/, '$1…');
    b.style.setProperty('--c', CAT[i.c][1]);
    b.className = i.lake ? 'lake' : i.pr > 83 ? 'big' : '';
    b.style.display = 'none';
    b.tabIndex = -1;
    b.onclick = () => {
      select(i);
      if (mode === 'map') focus(i);
    };
    $('labels').append(b);
    LB.push({ i, b, w: 0, on: false });
  }
}
const v = new THREE.Vector3();
function hidden(i, d) {
  const c = cam.position,
    n = Math.ceil(d / 3);
  for (let k = 1; k < n; k++) {
    const t = k / n,
      x = c.x + (i.x - c.x) * t,
      z = c.z + (i.z - c.z) * t,
      y = c.y + (i.y - c.y) * t,
      b = buildingAt(x, z);
    if (b && b.it !== i && (b.open ? blockAt(x, y, z) : b.top > y)) return true;
  }
  return false;
} // no labels through walls
function labels() {
  const w = innerWidth,
    h = innerHeight,
    C = [],
    max = mobile ? 13 : mode === 'map' ? 30 : 16,
    moving = low(),
    dr = mode === 'drone',
    cd = dr ? (cam.position.y - farGround(cam.position.x, cam.position.z)) * 2.4 + 90 : cam.position.distanceTo(ctl.target);
  for (const l of LB) {
    const i = l.i;
    l.sc = -1;
    if (filt && i.c !== filt && i !== sel) continue;
    if (!filt && (i.k === 'bench' || i.k === 'bus') && i !== sel && !moving) continue;
    const d = cam.position.distanceTo(v.set(i.x, i.y, i.z));
    if ((moving && d > (i.lake ? 0 : i.pr > 80 ? 420 : 150)) || (dr && d > 1500)) continue;
    if (moving && i.k === 'bench') continue;
    if (!moving && !filt && i !== sel && i.pr < 58 && cd > i.pr * 17 + 40) continue;
    v.project(cam);
    if (v.z > 1 || Math.abs(v.x) > 1.05 || Math.abs(v.y) > 1.05) continue;
    if (moving && hidden(i, d)) continue;
    l.x = (v.x * 0.5 + 0.5) * w;
    l.y = (-v.y * 0.5 + 0.5) * h;
    l.sc = (i === sel ? 1e4 : 0) + i.pr * (moving ? 2 : 14) - d * (moving ? 1 : 0.35);
    C.push(l);
  }
  C.sort((a, b) => b.sc - a.sc);
  const box = [];
  let n = 0;
  const show = new Set();
  for (const l of C) {
    if (n >= max) break;
    if (!l.w) {
      l.b.style.display = '';
      l.w = l.b.offsetWidth;
      l.h = l.b.offsetHeight;
    }
    const x = l.x - l.w / 2,
      y = l.y - l.h - 10;
    if (box.some((q) => x < q[0] + q[2] + 5 && x + l.w + 5 > q[0] && y < q[1] + q[3] + 4 && y + l.h + 4 > q[1])) continue;
    box.push([x, y, l.w, l.h]);
    show.add(l);
    n++;
    l.b.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`;
  }
  for (const l of LB) {
    const o = show.has(l);
    if (o !== l.on || l.b.style.display === (o ? 'none' : '')) {
      l.on = o;
      l.b.style.display = o ? '' : 'none';
    }
  }
}
// ---- search
function hits() {
  const s = $('q').value.trim().toLowerCase(),
    u = $('hits');
  if (!s && !filt) {
    u.hidden = true;
    return;
  }
  const alt = {
      mb: 'main building',
      lhc: 'lecture hall',
      sac: 'activity centre',
      som: 'mehta school',
      vmcc: 'victor menezes',
      oat: 'open air',
      cse: 'cse',
      ee: 'electrical',
      mech: 'mechanical',
      convo: 'convocation',
      lib: 'library',
      insti: '',
      tumtum: 'tum-tum',
    },
    m = s.match(/^h\s*-?(\d+)$/),
    k = m ? 'hostel ' + m[1] : (alt[s] ?? s);
  const r = items
    .filter((i) => (!filt || i.c === filt) && (!k || i.n.toLowerCase().includes(k)))
    .sort(
      (a, b) =>
        b.n.toLowerCase().startsWith(k) - a.n.toLowerCase().startsWith(k) ||
        (m ? (b.n.toLowerCase() === k) - (a.n.toLowerCase() === k) : 0) ||
        (filt === 'hostel' && !s ? a.n.localeCompare(b.n, 'en', { numeric: true }) : b.pr - a.pr),
    )
    .slice(0, 60);
  u.hidden = false;
  u.innerHTML = r.length
    ? r
        .map(
          (i) =>
            `<li><button data-id="${i.id}" style="--c:${CAT[i.c][1]}"><i></i><span>${esc(i.n)}</span><em>${CAT[i.c][2]}</em></button></li>`,
        )
        .join('')
    : '<li style="padding:8px 14px">Nothing by that name. Try a hostel number, like H12.</li>';
}
function pickItem(i) {
  $('q').value = '';
  if (innerWidth <= 640 || !filt) $('hits').hidden = true;
  $('q').blur();
  if (mode !== 'map') setMode('map', i);
  select(i);
  focus(i);
}
// ---- minimap
let mm = null;
function miniBase() {
  const c = document.createElement('canvas'),
    k = 0.5;
  c.width = WX * k;
  c.height = WZ * k;
  const g = c.getContext('2d'),
    p = (r) => {
      g.beginPath();
      for (const q of r) {
        for (let i = 0; i < q.length; i += 2) g[i ? 'lineTo' : 'moveTo']((q[i] - X0) * k, (q[i + 1] - Z0) * k);
        g.closePath();
      }
    };
  g.fillStyle = '#8fa766';
  g.fillRect(0, 0, c.width, c.height);
  g.fillStyle = '#4d8594';
  for (const w of D.land.water) {
    p(w.r);
    g.fill('evenodd');
  }
  for (const w of D.roads.ways) {
    g.strokeStyle = '#f3eedd';
    g.lineWidth = Math.max(1, w.w * k * 1.1);
    g.beginPath();
    w.n.forEach((n, i) => {
      const q = D.roads.nodes[n];
      g[i ? 'lineTo' : 'moveTo']((q[0] - X0) * k, (q[1] - Z0) * k);
    });
    g.stroke();
  }
  for (const b of D.buildings) {
    g.fillStyle = b.c === 'out' ? '#b9b39f' : (CAT[b.c] || CAT.home)[1];
    p(b.r);
    g.fill('evenodd');
  }
  mm = { c, k };
}
function mini() {
  const g = $('mini').getContext('2d'),
    s = 352,
    z = 0.95,
    p = mode === 'ride' ? bus.g.position : mode === 'drone' ? D3.p : P,
    hy = mode === 'drone' ? D3.yaw : P.cy,
    ay = mode === 'ride' ? bus.g.rotation.y : mode === 'drone' ? D3.yaw : P.yaw;
  g.save();
  g.clearRect(0, 0, s, s);
  g.beginPath();
  g.arc(s / 2, s / 2, s / 2, 0, 7);
  g.clip();
  g.fillStyle = '#8fa766';
  g.fillRect(0, 0, s, s);
  g.translate(s / 2, s / 2);
  g.rotate(hy + Math.PI);
  g.scale(z / mm.k, z / mm.k);
  g.translate(-(p.x - X0) * mm.k, -(p.z - Z0) * mm.k);
  g.drawImage(mm.c, 0, 0);
  if (route) {
    g.strokeStyle = '#ff7a1a';
    g.lineWidth = 3.4;
    g.lineJoin = 'round';
    g.beginPath();
    route.P.forEach((q, i) => g[i ? 'lineTo' : 'moveTo']((q[0] - X0) * mm.k, (q[1] - Z0) * mm.k));
    g.stroke();
  }
  g.restore();
  g.save();
  g.translate(s / 2, s / 2);
  g.rotate(hy - ay);
  g.fillStyle = '#fff';
  g.strokeStyle = '#a8301a';
  g.lineWidth = 5;
  g.beginPath();
  g.moveTo(0, -17);
  g.lineTo(12, 13);
  g.lineTo(0, 6);
  g.lineTo(-12, 13);
  g.closePath();
  g.fill();
  g.stroke();
  g.restore();
}
// ---- input
const keys = new Set(),
  stick = { x: 0, y: 0 };
let altK = 0,
  seat = 0,
  rideL = 9;
function inputs() {
  const cv = $('view'),
    ray = new THREE.Raycaster(),
    ndc = new THREE.Vector2();
  let dn = null,
    hv = 0;
  const hit = (e) => {
    ndc.set((e.clientX / innerWidth) * 2 - 1, 1 - (e.clientY / innerHeight) * 2);
    ray.setFromCamera(ndc, cam);
    const h = ray.intersectObjects([B.walls, B.roofs, ...PLACES.flatMap((p) => p.meshes)], false)[0];
    if (!h) return null;
    if (h.object.userData.b != null) return D.buildings[h.object.userData.b] || null;
    const a = h.object === B.walls ? h.object.geometry.attributes.aG.getW(h.face.a) : h.object.geometry.attributes.aId.getX(h.face.a);
    return a < 0 ? null : D.buildings[Math.round(a)];
  };
  cv.addEventListener('pointerdown', (e) => {
    dn = [e.clientX, e.clientY];
    fly = null;
    if (document.activeElement !== document.body) document.activeElement.blur();
    if (mode !== 'map') {
      drag = [e.clientX, e.clientY, e.pointerId];
      try {
        cv.setPointerCapture(e.pointerId);
      } catch {}
    }
  });
  cv.addEventListener('pointermove', (e) => {
    if (drag && e.pointerId === drag[2]) {
      const dx = e.clientX - drag[0],
        dy = e.clientY - drag[1],
        k = (cam.fov / 62) * (mobile ? 1.5 : 1);
      if (mode === 'drone') {
        D3.yaw -= dx * 0.0042 * k;
        D3.pitch = Math.max(-0.9, Math.min(1.5, D3.pitch + dy * 0.0036 * k));
      } else {
        const e = low() && !lens[mode];
        P.cy -= dx * (e ? 0.0042 * k : 0.0052);
        P.cp = Math.max(e ? -1.25 : -0.25, Math.min(e ? 1.3 : 1.15, P.cp + dy * (e ? 0.0036 * k : 0.004)));
      }
      drag[0] = e.clientX;
      drag[1] = e.clientY;
      P.free = performance.now();
    } else if (mode === 'map' && !e.buttons && e.pointerType === 'mouse' && performance.now() - hv > 70) {
      hv = performance.now();
      const b = hit(e);
      U.uHov.value = b ? b.gid : -1;
      cv.style.cursor = b ? 'pointer' : 'grab';
    }
  });
  const up = (e) => {
    if (dn && e.type === 'pointerup' && Math.hypot(e.clientX - dn[0], e.clientY - dn[1]) < 6 && e.button === 0) {
      const b = hit(e);
      if (b) select(b.it || null, b);
      else if (mode === 'map') select(null);
    }
    dn = null;
    drag = null;
  };
  cv.addEventListener('pointerup', up);
  cv.addEventListener('pointercancel', up);
  cv.addEventListener(
    'wheel',
    (e) => {
      if (mode === 'drone') V.S.v.y -= Math.max(-14, Math.min(14, e.deltaY * 0.12));
      else if (mode === 'ride') rideL = Math.max(5, Math.min(30, rideL * Math.exp(e.deltaY * 0.001)));
      else if (foot() && lens[mode]) P.dist = Math.max(2.4, Math.min(16, P.dist * Math.exp(e.deltaY * 0.001)));
      fly = null;
    },
    { passive: true },
  );
  const typing = () => /INPUT/.test(document.activeElement?.tagName) && document.activeElement.type !== 'range';
  addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      if (talk?.on) talk.close();
      else if (!$('about').hidden) $('about').hidden = true;
      else if (mode !== 'map') setMode('map');
      else select(null);
      return;
    }
    if (typing() || e.metaKey || e.ctrlKey) return;
    if (e.key === '/') {
      e.preventDefault();
      $('q').focus();
      return;
    }
    if (talk?.on && foot() && /^Digit[1-9]$/.test(e.code)) {
      talk.key(+e.code[5]);
      return;
    }
    if (e.key.length === 1) {
      typed = (typed + e.key.toLowerCase()).slice(-CODE.length);
      if (typed === CODE) {
        typed = '';
        cheat();
        return;
      }
    }
    if (foot() && !e.repeat && (e.code === 'KeyE' || (e.code === 'Space' && P.tree))) {
      e.preventDefault();
      act();
      return;
    }
    if (foot() && e.code === 'KeyF') {
      e.preventDefault();
      if (!e.repeat) swing();
      return;
    }
    if (e.code === 'KeyV' && !e.repeat) {
      if (LENS[mode]) setLens(1 - lens[mode]);
      return;
    }
    if (/^(Arrow|Key[WASDCEQ]|Shift|Space)/.test(e.code)) {
      if (/BUTTON|INPUT/.test(e.target.tagName) && /Space|Arrow/.test(e.code)) return;
      if (e.code === 'KeyC' && !e.repeat && (mode === 'walk' || mode === 'cycle')) setMode(mode === 'walk' ? 'cycle' : 'walk');
      keys.add(e.code);
      if (!/Shift/.test(e.code)) e.preventDefault();
    }
  });
  addEventListener('keyup', (e) => keys.delete(e.code));
  addEventListener('blur', () => keys.clear());
  const s = $('stick'),
    n = s.firstElementChild,
    mv = (e) => {
      const r = s.getBoundingClientRect();
      let x = (e.clientX - r.left - r.width / 2) / 46,
        y = (e.clientY - r.top - r.height / 2) / 46;
      const l = Math.hypot(x, y);
      if (l > 1) {
        x /= l;
        y /= l;
      }
      stick.x = x;
      stick.y = -y;
      stick.run = l > 1.5;
      n.style.transform = `translate(${x * 36}px,${y * 36}px)`;
    };
  s.onpointerdown = (e) => {
    s.setPointerCapture(e.pointerId);
    mv(e);
  };
  s.onpointermove = (e) => {
    if (s.hasPointerCapture(e.pointerId)) mv(e);
  };
  s.onpointerup = s.onpointercancel = () => {
    stick.x = stick.y = 0;
    stick.run = false;
    n.style.transform = '';
  };
  $('lens').onclick = (e) => {
    const i = [...$('lens').children].indexOf(e.target);
    if (i >= 0) setLens(i);
  };
  for (const b of $('alt').children) {
    b.onpointerdown = (e) => {
      b.setPointerCapture(e.pointerId);
      altK = +b.dataset.k;
    };
    b.onpointerup = b.onpointercancel = () => (altK = 0);
  }
  $('modes').onclick = (e) => {
    const m = e.target.dataset.m;
    if (m && m !== mode) setMode(m);
  };
  $('hour').oninput = (e) => setHour(+e.target.value);
  $('rain').onclick = () => setRain(!st.rain);
  $('dash').onclick = () => (dash ? (endDash(), setMode('map')) : startDash());
  $('info').onclick = () => {
    $('about').hidden = false;
    $('wild').textContent = `Spotted so far: ${
      WILD.filter((w) => w.seen)
        .map((w) => w.n.toLowerCase())
        .join(', ') || 'none'
    }.`;
    $('aboutx').focus();
  };
  $('aboutx').onclick = () => ($('about').hidden = true);
  $('act').onclick = act;
  $('fist').onpointerdown = (e) => {
    e.preventDefault();
    swing();
  };
  $('fist').onkeydown = (e) => {
    if (!e.repeat && /Enter|Space/.test(e.code)) {
      e.preventDefault();
      swing();
    }
  };
  $('q').oninput = () => {
    if ($('q').value.trim().toLowerCase() === CODE) {
      $('q').value = '';
      $('q').blur();
      $('hits').hidden = true;
      cheat();
    } else hits();
  };
  $('q').onfocus = hits;
  $('q').onkeydown = (e) => {
    if (e.key === 'Enter') {
      const b = $('hits').querySelector('button');
      b && b.click();
    }
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      $('hits').querySelector('button')?.focus();
    }
  };
  $('hits').onclick = (e) => {
    const b = e.target.closest('button');
    b && pickItem(items.find((i) => i.id === b.dataset.id));
  };
  $('cats').innerHTML = Object.entries(CAT)
    .map(([k, c]) => `<button data-c="${k}" aria-pressed="false" style="--c:${c[1]}">${c[0]}</button>`)
    .join('');
  $('cats').onclick = (e) => {
    const c = e.target.dataset.c;
    if (!c) return;
    filt = filt === c ? null : c;
    for (const b of $('cats').children) b.setAttribute('aria-pressed', b.dataset.c === filt);
    if (mode !== 'map') setMode('map');
    hits();
    if (innerWidth <= 640) $('hits').hidden = true;
  };
  $('mini').onclick = (e) => {
    if (!foot() || dash) return;
    const r = $('mini').getBoundingClientRect(),
      k = 352 / r.width / 0.95,
      x = (e.clientX - r.left - r.width / 2) * k,
      y = (e.clientY - r.top - r.height / 2) * k,
      a = -(P.cy + Math.PI),
      n = graph.N[graph.near(P.x + x * Math.cos(a) - y * Math.sin(a), P.z + x * Math.sin(a) + y * Math.cos(a))];
    V.from(700);
    if (P.on?.K.wet) {
      P.leave();
      sync();
    }
    P.place(n[0], n[1]);
    P.look();
    W.dirty = true;
  };
  addEventListener('resize', () => {
    size();
    render();
  });
  addEventListener('hashchange', fromHash);
}
function fromHash() {
  const i = items.find((i) => '#' + i.id === location.hash);
  if (i) {
    if (mode !== 'map') setMode('map', i);
    select(i, null, true);
    focus(i);
  }
  return !!i;
}
// ---- things to do: ride, climb, swim. What is in reach shows up as a button, E presses it
const CODE = 'moodi',
  told = new Set(),
  once = (k, h, ms = 5600) => {
    if (told.has(k)) return;
    told.add(k);
    toast(h, ms);
  };
let offer = null,
  offT = 0,
  typed = '';
function show(o) {
  const b = $('act');
  offer = o;
  b.hidden = !o;
  if (o && b.dataset.t !== o.t) {
    b.dataset.t = o.t;
    b.innerHTML = (mobile ? '' : '<kbd>E</kbd>') + esc(o.t);
  }
}
function reach(dt) {
  if ((offT -= dt) > 0) return;
  offT = 0.12;
  const tk = talk.offer(),
    of = talk.on ? null : P.offer(life);
  show(talk.on ? tk : tk && !(of && /^(Ride the|Get off|Get out|Jump)/.test(of.t)) ? tk : of);
  $('fist').hidden = !(mobile && mode === 'walk' && !P.wet && !P.tree);
  if (P.wet && poolAt(P.x, P.z))
    once(
      'pool',
      `<strong>You are in the pool</strong>${mobile ? 'Stick to swim, push it to the edge for front crawl.' : 'W to swim, Shift for front crawl.'} To get out, go to the edge or a ladder and press ${mobile ? 'the blue button' : 'E'}.`,
    );
  else if (P.wet)
    once(
      'swim',
      `<strong>You are in the lake</strong>${mobile ? 'Stick to swim, push it to the edge for front crawl.' : 'W to swim, Shift for front crawl.'} To get out, swim to the bank.`,
    );
  if (P.wet && P.weed > 0.6)
    once('weed', '<strong>Water hyacinth</strong>It floats, so you can push straight through. It closes again behind you.');
  if (P.tree?.sit)
    once(
      'sit',
      `<strong>Nice spot</strong>${mobile ? 'Drag to look around. Stick down to climb down.' : 'Drag to look around. S to climb down, E to jump.'}`,
    );
}
function sync() {
  const m = P.on ? 'cycle' : 'walk';
  if (m !== mode) mode = m;
  pose();
  dock();
  W.dirty = true;
} // keeps the dock in step with what you are on
function act() {
  if (!foot() || !offer) return;
  const o = offer,
    on = P.on;
  show(null);
  offT = 0.25;
  if (/^(Talk to|Bye,)/.test(o.t)) {
    o.go();
    return;
  }
  if (o.bus) {
    setMode('ride');
    return;
  }
  V.from(P.tree ? 250 : 480);
  o.go();
  if (P.on !== on) {
    sync();
    if (P.on) say();
  } else if (P.tree)
    once(
      'climb',
      `<strong>Up you go</strong>${mobile ? 'Stick up to climb, down to come back.' : 'W to climb, S to come back down, E to let go.'}`,
    );
}
function swing() {
  if (talk.on) talk.close();
  if (fight.punch()) return;
  const w = P.on ? 'Get off first' : P.wet ? 'Not in the water' : P.tree ? 'Not up here' : '';
  if (w && !P.ko) toast(`<strong>${w}</strong>You need both feet on the ground to throw a punch.`, 3200);
}
function cheat() {
  if (!foot()) {
    lens.walk = 1;
    select(null);
    setMode('walk');
  }
  const on = crew.call();
  toast(
    on
      ? `<strong>Mood Indigo guest list</strong>${crew.far ? 'They are waving at you from the shore.' : 'The star cast is here, and they asked for you.'}`
      : '<strong>That was fun</strong>They are off to the next show.',
    5200,
  );
}
// ---- loop
let last = performance.now(),
  t = 0,
  fr = 0,
  slow = 0,
  fast = 0,
  drops = 0,
  acc = 0,
  lodT = 0;
const pv = new THREE.Vector3(),
  fw = new THREE.Vector3(),
  kk = (...c) => (c.some((k) => keys.has(k)) ? 1 : 0);
let held = 0,
  idle = 1;
function aside(dt, go) {
  const o = V.S.off;
  if (!go) {
    idle += dt;
    if (idle > 0.15) held = o;
  } else {
    idle = 0;
    held = held * o <= 0 ? 0 : Math.sign(o) * Math.min(Math.abs(held), Math.abs(o));
  }
  return held;
}
function step(dt) {
  t += dt;
  U.uTime.value = t;
  U.uSelP.value.w += ((mode === 'map' ? selW : 0) - U.uSelP.value.w) * Math.min(1, dt * 5);
  const run = kk('ShiftLeft', 'ShiftRight') || stick.run,
    lr = kk('ArrowRight') - kk('ArrowLeft'),
    ud = kk('ArrowUp') - kk('ArrowDown');
  let cut = 0,
    ex = 1;
  life.tick(dt, t, cam, mode === 'ride' ? bus : null, foot());
  fight.fx(dt, cam);
  props.tick(cam.position);
  tickPlaces(cam.position);
  tickCells(cam.position);
  streets.tick(cam, mode === 'map');
  lake.tick(dt, cam, foot() ? P.sw : null);
  if (mode === 'map') {
    if (fly) {
      fly.t = Math.min(1, fly.t + (dt * 1000) / fly.ms);
      const e = fly.t < 0.5 ? 4 * fly.t ** 3 : 1 - (-2 * fly.t + 2) ** 3 / 2;
      ctl.target.lerpVectors(fly.a, fly.b, e);
      cam.position.lerpVectors(fly.c, fly.d, e);
      if (fly.t >= 1) fly = null;
    }
    const g = ctl.target,
      d = cam.position.distanceTo(g),
      ix = kk('KeyD') - kk('KeyA') + lr,
      iz = kk('KeyW') - kk('KeyS') + ud,
      tq = lens.map ? 0 : kk('KeyE') - kk('KeyQ');
    if (ix || iz) {
      fly = null;
      const a = lens.map ? Math.PI : Math.atan2(g.x - cam.position.x, g.z - cam.position.z),
        s = d * dt * (run ? 1.5 : 0.75),
        x = (Math.sin(a) * iz - Math.cos(a) * ix) * s,
        z = (Math.cos(a) * iz + Math.sin(a) * ix) * s;
      g.x += x;
      g.z += z;
      cam.position.x += x;
      cam.position.z += z;
    }
    if (tq) {
      fly = null;
      cam.position
        .sub(g)
        .applyAxisAngle(cam.up, tq * dt * 1.1)
        .add(g);
    }
    const cx = Math.max(X0 + 100, Math.min(X1 - 100, g.x)) - g.x,
      cz = Math.max(Z0 + 100, Math.min(Z1 - 100, g.z)) - g.z;
    g.x += cx;
    g.z += cz;
    cam.position.x += cx;
    cam.position.z += cz;
    if (!fly) g.y += (ground(g.x, g.z) + (sel?.h || 0) * 0.3 - g.y) * Math.min(1, dt * 4);
    ctl.update();
    const c = cam.position,
      lo = Math.max(farGround(c.x, c.z) + 12, roofAt(c.x, c.z, 2) + 5);
    if (c.y < lo) {
      c.y = lo;
      cam.lookAt(g);
    }
  } else if (mode === 'drone') {
    D3.yaw -= lr * dt * 1.3;
    V.drone(D3, dt, {
      x: kk('KeyD') - kk('KeyA') + stick.x,
      z: Math.max(-1, Math.min(1, kk('KeyW') - kk('KeyS') + ud + stick.y)),
      y: kk('KeyE', 'Space') - kk('KeyQ') + altK,
      run,
      turn: lr,
    });
  } else if (mode === 'ride') {
    const o = bus.g,
      a = o.rotation.y;
    seat += (performance.now() - P.free < 3500 || drag ? 0 : 1 - seat) * Math.min(1, dt);
    if (!drag && performance.now() - P.free > 3500) {
      P.cy += V.wrap(a + (lens.ride ? 0 : -0.16) - P.cy) * Math.min(1, dt * 1.3);
      if (!lens.ride) P.cp += (0.05 - P.cp) * Math.min(1, dt);
    } else if (bus.lastA != null) P.cy += V.wrap(a - bus.lastA);
    bus.lastA = a;
    o.updateMatrixWorld(true);
    if (lens.ride) {
      pv.set(o.position.x, o.position.y + 2, o.position.z);
      if (V.chase(pv, P.cy, P.cp, rideL, dt, 0.2)) cam.position.set(o.position.x, o.position.y + 3.2, o.position.z);
      else cut = 1;
    } else {
      o.children[0].localToWorld(pv.set(-0.46, 1.93, -0.02));
      V.eyes(pv.x, pv.y, pv.z, P.cy, P.cp, t * 9, bus.wait > 0 ? 0 : 0.35);
    }
  } else {
    const eyes = !lens[mode],
      car = P.on?.k === 'car',
      tn = eyes && !car ? kk('KeyA') - kk('KeyD') : 0,
      cyF = eyes && mode === 'cycle' && !car;
    P.hb = !!kk('Space');
    if (eyes && !car) {
      P.cy -= lr * dt * 1.9;
      if (cyF) P.cy += tn * dt * 1.5;
    }
    const ix = cyF ? 0 : kk('KeyD') - kk('KeyA') + (eyes && !car ? 0 : lr) + stick.x,
      iz = kk('KeyW') - kk('KeyS') + ud + stick.y;
    if (cyF && stick.x) P.cy -= stick.x * dt * 1.5;
    P.step(dt, ix, cyF ? Math.max(iz, -0.25) : iz, run, st.rain, P.cy + (eyes ? 0 : aside(dt, ix || iz)));
    if (P.out) {
      P.out = 0;
      V.from(480);
      sync();
    }
    reach(dt);
    talk.tick(dt);
    if (eyes && mode === 'walk' && P.v < 0.3 && !P.tree) P.yaw += V.wrap(P.cy - P.yaw) * Math.min(1, dt * 6);
    let inside = eyes;
    if (!eyes) {
      P.focus(pv);
      inside = V.chase(pv, P.cy + P.kick.y * 0.4, P.cp + P.kick.p * 0.5, P.dist, dt);
    }
    if (inside) {
      P.eye(pv);
      const K = P.kick,
        dn = P.ko ? (calm ? 0.25 : 0.95) * P.ko.low : 0;
      V.eyes(
        pv.x,
        pv.y,
        pv.z,
        P.cy + (eyes ? 0 : V.S.off) + K.y,
        (eyes ? P.cp : Math.min(P.cp, 0.25)) * (1 - (P.ko?.low || 0)) + K.p - dn,
        P.ph,
        P.amp || 0,
        (P.on?.m && !calm ? (P.lean || 0) * -0.35 * Math.min(1, P.v / 6) : 0) + K.r,
      );
    } else {
      cut = 1;
      P.focus(U.uWho.value);
      U.uWho.value.y -= 0.35;
    }
    P.hide((inside && !V.gliding) || cam.position.distanceTo(P.eye(fw)) < 1.3);
    if (dash) tickDash(dt);
    for (const w of WILD)
      if (!w.seen && w.g.some((g) => Math.hypot(P.x - g.position.x, P.z - g.position.z) < (w.lake ? 30 : 15))) {
        w.seen = 1;
        toast(`<strong>Spotted: ${w.n}</strong>${w.t} (${WILD.filter((q) => q.seen).length} of ${WILD.length})`, 6500);
      }
  }
  if (mode !== 'map') V.settle(dt, FOV());
  U.uCut.value += ((cut && !V.gliding ? 1 : 0) - U.uCut.value) * Math.min(1, dt * 6);
  if (mode === 'ride') {
    fw.copy(cam.position).sub(pv).normalize();
    U.uWho.value.copy(pv).addScaledVector(fw, Math.min(4.6, cam.position.distanceTo(pv) * 0.6));
  }
  U.uEye.value.copy(cam.position);
  U.uFog.value.x = W.fog * (mode === 'map' ? 0.5 : 1);
  U.uNear.value = mode === 'drone' ? 9 : lens[mode] && mode !== 'map' ? (P.tree && foot() ? 4.8 : 3.2) : 2;
  {
    const Q = foot() && P.tree,
      s = Q && Q.sit ? 1 : 0,
      p = U.uPeek.value;
    if (s) p.set(Math.sin(Q.yaw) * 0.985, -0.17, Math.cos(Q.yaw) * 0.985, Math.min(17 + (lens[mode] ? P.dist : 0), p.w + dt * 14));
    else p.w = Math.max(0, p.w - dt * 30);
  }
  if (mode !== 'map') {
    const c = cam.position,
      h = c.y - farGround(c.x, c.z);
    ex += shadeAt(c.x, c.z) * 1.6 * Math.max(0, 1 - h / 18) * (1 - U.uNight.value);
    if (inPlace(c.x, c.z) && mode !== 'drone') {
      sky_ = sky_ || daylight();
      const v = Math.max(0, 1 - sky_(c.x, c.y, c.z) * 1.5);
      ex = Math.min(2.2, ex * (1 + 0.55 * v * (1 - U.uNight.value)));
    }
  }
  step.ex = ex;
  W.tick(dt, cam);
  routeMat.map.offset.y = (-t * 0.9) % 1;
}
function render(first) {
  lodT++;
  cam.updateMatrixWorld();
  const tr = T.lod(cam, q),
    m = mode === 'map',
    c = m ? ctl.target : cam.position,
    d = m ? cam.position.distanceTo(ctl.target) : 0,
    h = m ? 0 : cam.position.y - farGround(c.x, c.z);
  cam.getWorldDirection(fw);
  const r = m ? Math.max(130, Math.min(1700, d * 0.85)) : Math.max(95, Math.min(700, 95 + h * 1.9));
  pv.copy(c);
  if (!m) pv.addScaledVector(fw, r * 0.38);
  R.info.reset();
  W.bakeSky(R, first);
  W.reflect(R, cam, q > 0);
  if (low() && !first && lodT % (q > 1 ? 2 : 4) === 0) W.dirty = true;
  if (W.shadow(pv, r) || first) R.shadowMap.needsUpdate = true;
  post.render(scene, cam, q, first ? 9 : 0.016, step.ex || 1);
  if (lodT % 2 === 0 || low()) {
    labels();
    doubt.draw(cam, mode !== 'map' && mode !== 'drone');
  }
  if (!m && lodT % 2) mini();
}
function loop(now) {
  requestAnimationFrame(loop);
  const raw = (now - last) / 1000;
  last = now;
  if (raw > 1) return;
  const dt = Math.min(0.05, raw);
  step(dt);
  render();
  acc += raw;
  if (++fr === 60) {
    const f = fr / acc;
    fr = acc = 0;
    if (document.hidden) slow = 0;
    else if (f < 27) {
      fast = 0;
      if (++slow > 1) {
        slow = 0;
        if (q > 0) {
          q--;
          drops++;
        } else if (budget > 7e5) {
          budget *= 0.75;
          size();
          render();
        }
      }
    } else {
      slow = 0;
      if (f > 56 && q < (mobile ? 0 : 2) && drops < 3 && ++fast > 3) {
        fast = 0;
        q++;
      }
    }
  }
}
async function start(prev) {
  try {
    boot3d();
    await load((f) => ($('bar').style.width = f * 70 + '%'));
    prepare();
    const nap = (m, p) => {
      $('bootmsg').textContent = m;
      $('bar').style.width = p + '%';
      return new Promise((r) => setTimeout(r, 20));
    };
    await nap('Pouring concrete and filling Powai Lake', 76);
    index();
    W = makeWorld(scene);
    await nap('Raising the hostels and a slice of Mumbai', 82);
    B = makeBuildings(scene);
    await nap('Opening the doors', 84);
    raise(scene);
    await nap('Parking the cycles', 86);
    streets = makeStreets(scene);
    props = makeProps(scene);
    await nap(`Planting ${mobile ? '55,000' : '108,000'} trees and shrubs`, 90);
    T = makeTrees(scene, R);
    grass = makeGrass(scene);
    await nap('Waking everyone up for the 8:30', 97);
    graph = makeGraph();
    for (const p of W.posts) circle(...p);
    lake = makeLake(scene);
    P = makePlayer(scene, { trees: T, parked: props.parked, lake });
    life = makeLife(scene, graph, find, P);
    crew = life.crew = makeCrew(scene, P);
    boards = makeProfs(scene, items);
    life.folk = makeFolk(scene, P, items, graph);
    life.folk.onSalute = () =>
      once('guard', '<strong>Watchman</strong>“Beta, ID card?” Never mind, he waved you through. Do not start a fight in front of him.');
    fight = P.fight = life.fight = makeFight(scene, P, life, props.parked);
    fight.onHit = (o) => {
      talk.hurt(o);
      once(
        'hit',
        `<strong>Dhishoom!</strong>${mobile ? 'Keep tapping' : 'Keep pressing F'} for a combo: three good ones floor anybody. Some people run, some hit back.`,
        6200,
      );
    };
    fight.onDown = () => once('down', '<strong>You have been floored</strong>Give it a moment, you will get up again.');
    V = makeViews(cam);
    talk = makeTalk({ P, cam, life, items, graph, draw, clearRoute, say: (h) => toast(h), now: () => st, box: $('talk'), boards });
    makeLabels();
    doubt.setup((q) => {
      $('about').hidden = true;
      const n = graph.N[graph.near(q.x, q.z)];
      setMode('walk', { x: n[0], z: n[1] }, { x: q.x, z: q.z });
    });
    miniBase();
    inputs();
    dock();
    size();
    st.rain = !!prev?.rain;
    W.rainOn = st.rain;
    $('rain').setAttribute('aria-pressed', st.rain);
    setHour(prev?.hour ?? 8.5);
    (prev?.seen || []).forEach((k) => {
      const w = WILD.find((w) => w.k === k);
      if (w) w.seen = 1;
    });
    if (prev?.cam) {
      cam.position.fromArray(prev.cam);
      ctl.target.fromArray(prev.tgt);
    } else if (!fromHash()) {
      const n = innerWidth < innerHeight;
      flyTo(new THREE.Vector3(-90, 45, 40), n ? new THREE.Vector3(-420, 1500, 1900) : new THREE.Vector3(-430, 700, 1330), 3200);
    }
    step(0.001);
    render(true);
    requestAnimationFrame((n) => {
      last = n;
      loop(n);
    });
    $('boot').style.opacity = 0;
    setTimeout(() => $('boot').remove(), 750);
    window.claude?.hot?.snapshot?.(() => ({
      hour: st.hour,
      rain: st.rain,
      cam: (mode === 'map' ? cam.position : savedCam?.[1] || cam.position).toArray(),
      tgt: (mode === 'map' ? ctl.target : savedCam?.[0] || ctl.target).toArray(),
      seen: WILD.filter((w) => w.seen).map((w) => w.k),
    }));
    if (/^try\d$/.test(window.name)) window.name = ''; // the page is up: forget the retries (see index.html)
    window.campus = {
      THREE,
      scene,
      cam,
      ctl,
      D,
      U,
      W,
      B,
      T,
      V,
      D3,
      lens,
      post,
      life,
      graph,
      props,
      lake,
      crew,
      fight,
      talk,
      act,
      cheat,
      items,
      get offer() {
        return offer;
      },
      find,
      select,
      focus,
      setMode,
      setLens,
      setHour,
      setRain,
      step,
      render,
      startDash,
      R,
      roofAt,
      keys,
      set q(v) {
        q = v;
      },
      get P() {
        return P;
      },
      get mode() {
        return mode;
      },
      get route() {
        return route;
      },
      get dash() {
        return dash;
      },
      get q() {
        return q;
      },
    };
  } catch (e) {
    console.error(e);
    $('bootmsg').textContent = /WebGL/i.test(e.message)
      ? 'This map needs WebGL, which this browser has switched off.'
      : 'The map did not load. Reload the page to try again. (' + e.message + ')';
  }
}
window.claude?.hot?.ready ? window.claude.hot.ready(start) : start(window.claude?.hot?.data);
