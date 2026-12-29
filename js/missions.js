// The two missions that end at the attendance sheet in LA 002: the 8:30 dash, and getting the campus cow marked present.
// The way in is the real one: a paper by the shut lower door says "Entry to LA 002 from first floor", so it goes up the blue stair and down the aisle to row 3.
import * as THREE from 'three';
import { mobile } from './core.js';
import { floorAt, inPlace } from './inside.js';
import { WILD } from './life.js';
import { LA002 } from './places/lhc.js';
const { hypot, max, min, round, floor, ceil, random, sin, atan2 } = Math;
const HALL = 'Lecture Hall Complex 3',
  STAIR = LA002.up, // the length of the walk indoors at which the stair, the upper door and the aisle begin
  key = (t) => (mobile ? 'tap the blue button' : `press ${t}`);

export function makeMissions({
  scene,
  P,
  life,
  graph,
  find,
  items,
  draw,
  clearRoute,
  routeMat,
  toast,
  talk,
  setMode,
  setHour,
  hud,
  changed,
  dist,
  esc,
}) {
  const S = LA002.sheet;
  // ---- the sheet: a board on the side wall beside row 3
  const paper = document.createElement('canvas'),
    g = paper.getContext('2d'),
    tex = new THREE.CanvasTexture(paper);
  paper.width = 384;
  paper.height = 560;
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  const NAMES = ['Aarav', 'Sneha', 'Rohit', 'Meera', 'Kabir', 'Rohit again', 'Ananya'],
    signed = [];
  function write() {
    g.fillStyle = '#fbfaf3';
    g.fillRect(0, 0, 384, 560);
    g.fillStyle = '#1c2a4a';
    g.textBaseline = 'middle';
    g.font = '800 40px "Baloo 2",sans-serif';
    g.fillText('ATTENDANCE', 22, 40);
    g.font = '600 22px Mukta,sans-serif';
    g.fillText('LA 002, 8:30 am. No proxy!', 24, 78);
    const rows = [...NAMES.map((n) => [n]), ...signed.slice(-2)];
    while (rows.length < 9) rows.push(['']);
    rows.forEach((r, i) => {
      const y = 124 + i * 47;
      g.fillStyle = r[1] ? '#ffe9a8' : i % 2 ? '#fbfaf3' : '#f1efe4';
      g.fillRect(16, y - 23, 352, 46);
      g.strokeStyle = '#b9b6a8';
      g.lineWidth = 2;
      g.strokeRect(16, y - 23, 352, 47);
      g.beginPath();
      g.moveTo(210, y - 23);
      g.lineTo(210, y + 24);
      g.stroke();
      g.fillStyle = '#1c2a4a';
      g.font = '600 25px Mukta,sans-serif';
      g.fillText(r[0], 26, y + 2);
      if (!r[0]) return;
      g.strokeStyle = g.fillStyle = r[1] ? '#b3202a' : '#24479c';
      if (r[1] === 'hoof') {
        // she signs in her own way
        for (const e of [-1, 1]) {
          g.beginPath();
          g.ellipse(288 + e * 9, y, 7, 16, e * 0.22, 0, 7);
          g.fill();
        }
        return;
      }
      g.lineWidth = 3;
      g.beginPath();
      const q = /Rohit/.test(r[0]) ? 2 : i; // the same hand twice
      for (let k = 0; k <= 44; k++)
        g[k ? 'lineTo' : 'moveTo'](232 + k * 2.4, y + sin(k * (0.55 + (q % 4) * 0.13) + q) * (11 - k * 0.17) * (k % 7 < 5 ? 1 : 0.4));
      g.stroke();
    });
    tex.needsUpdate = true;
  }
  document.fonts?.ready.then(write);
  write();
  const board = new THREE.Group(),
    wood = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.88, 0.03), new THREE.MeshBasicMaterial({ color: '#5b3a22' })),
    page = new THREE.Mesh(new THREE.PlaneGeometry(0.54, 0.7875), new THREE.MeshBasicMaterial({ map: tex, color: '#d8d6ce' }));
  page.position.z = 0.018;
  board.add(wood, page);
  board.position.set(S.x, S.y + 1.42, S.z);
  board.rotation.y = S.yaw;
  board.traverse((o) => o.layers.set(1));
  scene.add(board);
  // ---- the arrow that bobs over the thing you are looking for; seen through walls
  const pin = (() => {
    const c = document.createElement('canvas');
    c.width = c.height = 128;
    const k = c.getContext('2d');
    k.lineJoin = 'round';
    k.lineWidth = 12;
    k.strokeStyle = '#fff';
    k.fillStyle = '#ff7a1a';
    k.beginPath();
    for (const [x, y] of [
      [64, 118],
      [16, 62],
      [44, 62],
      [44, 12],
      [84, 12],
      [84, 62],
      [112, 62],
    ])
      k.lineTo(x, y);
    k.closePath();
    k.stroke();
    k.fill();
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    const s = new THREE.Sprite(
      new THREE.SpriteMaterial({ map: t, depthTest: false, depthWrite: false, fog: false, toneMapped: false, transparent: true }),
    );
    s.layers.set(1);
    s.renderOrder = 40;
    s.visible = false;
    scene.add(s);
    return s;
  })();
  // ---- the way in, laid on floors and stairs
  let line = null,
    way = null;
  const lay = (W) => {
    const at = [];
    let y = floorAt(W[0][0], W[0][1]),
      L = 0;
    for (let i = 0; i < W.length - 1; i++) {
      const [a, b] = [W[i], W[i + 1]],
        l = hypot(b[0] - a[0], b[1] - a[1]),
        n = max(1, ceil(l / 0.25));
      for (let k = i ? 1 : 0; k <= n; k++) {
        const x = a[0] + ((b[0] - a[0]) * k) / n,
          z = a[1] + ((b[1] - a[1]) * k) / n;
        y = floorAt(x, z, y);
        at.push([x, y, z, L + (l * k) / n]);
      }
      L += l;
    }
    return { at, L };
  };
  const WAYS = LA002.ways.map((W) => ({ ...lay(W), node: graph.near(W[0][0], W[0][1]) }));
  function lineOf(w) {
    const pos = [],
      uv = [],
      ix = [],
      A = w.at;
    A.forEach((p, i) => {
      const a = A[max(0, i - 1)],
        b = A[min(A.length - 1, i + 1)],
        l = hypot(b[0] - a[0], b[2] - a[2]) || 1,
        tx = (b[0] - a[0]) / l,
        tz = (b[2] - a[2]) / l,
        y = max(p[1], a[1], b[1]) + 0.05;
      for (const s of [-0.24, 0.24]) {
        pos.push(p[0] - tz * s, y, p[2] + tx * s);
        uv.push(s > 0 ? 1 : 0, p[3] / 2.4);
      }
      if (i) ix.push(i * 2 - 2, i * 2 - 1, i * 2, i * 2 - 1, i * 2 + 1, i * 2);
    });
    const G = new THREE.BufferGeometry();
    G.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    G.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
    G.setIndex(ix);
    const m = new THREE.Mesh(G, routeMat);
    m.renderOrder = 5;
    scene.add(m);
    return m;
  }
  const wipe = () => {
    if (line) {
      scene.remove(line);
      line.geometry.dispose();
      line = null;
    }
    pin.visible = false;
  };
  // from here to the class: roads to the nearer door, then the way in
  function guide() {
    // the cow's lawn lies behind the railing of the covered walk: go along the grass to where it opens
    const gap =
        hypot(P.x - lawn.x, P.z - lawn.z) < 25
          ? [
              [P.x, P.z],
              [262, -38],
              [302, -39],
            ]
          : null,
      a = gap ? graph.near(303, -48) : graph.near(P.x, P.z);
    let b = null;
    for (const w of WAYS) {
      const r = graph.route(a, w.node);
      if (r && (!b || r.len + w.L < b.r.len + b.w.L)) b = { r, w };
    }
    way = b.w;
    if (gap) {
      b.r.P.unshift(...gap);
      b.r.len += 65;
    }
    draw(b.r);
    wipe();
    line = lineOf(way);
    return b.r;
  }
  // how far along the way in you are, or null while you are still outside
  function along() {
    let b = 1e9,
      r = null;
    for (const p of way.at) {
      const d = hypot(p[0] - P.x, p[2] - P.z) + Math.abs(p[1] - P.y) * 2;
      if (d < b) {
        b = d;
        r = p[3];
      }
    }
    return b < (inPlace(P.x, P.z) ? 16 : 5) ? r : null;
  }
  const say = (on, off) => {
    // the next thing to do, and how far it is
    const k = along();
    if (k == null) return [round((hypot(P.x - way.at[0][0], P.z - way.at[0][2]) + way.L) / 10) * 10, off];
    const l = way.L - k;
    return [
      round(l),
      l > STAIR.stair
        ? on
        : l > STAIR.door
          ? 'Up the blue stairs'
          : l > STAIR.aisle
            ? 'In at the upper door'
            : l > 3
              ? 'Down to row 3, the sheet is on the side wall'
              : `Sheet on the wall: ${key('E')}`,
    ];
  };
  const near = () => hypot(P.x - S.x, P.z - S.z) < 2.3 && Math.abs(P.y - S.y) < 1;
  const cow = () => life.beasts.find((b) => b.kind === 'cow'),
    riding = () => P.on?.a && P.on.a === cow(),
    lawn = cow().g.position.clone(),
    // left standing in a class she would block the way to the sheet, so she walks home before the next go
    home = () => {
      const c = cow(),
        p = c.g.position;
      if (riding() || !inPlace(p.x, p.z)) return;
      p.copy(lawn);
      c.settle(lawn.x, lawn.z, 0.6);
    };
  // a teacher or student close by says something
  const voice = (t, en, who, r = 16) => {
    let b = null,
      m = r;
    for (const o of [...life.folk.all, ...life.agents]) {
      if (!o.p || !o.g.visible || o.g_ || o.f || o.prof || o.cyc || o.sc || (who && o.who !== who)) continue;
      const d = hypot(o.g.position.x - P.x, o.g.position.z - P.z);
      if (d < m && Math.abs(o.g.position.y - P.y) < 3) {
        m = d;
        b = o;
      }
    }
    if (b) talk().pop(b, { t, g: en }, 3.4);
    return !!b;
  };
  const GOSSIP = [
    ['Yeh bhi credit le rahi hai kya?', 'Is she taking this course for credit too?'],
    ['Meri attendance se zyada iski hogi.', 'She must have better attendance than I do.'],
    ['Side do yaar, class ke liye late ho rahi hai!', 'Make way, she is late for class!'],
    ['Notes mil jaayenge kya isse?', 'Do you think she would share her notes?'],
    ['LHC mein pehle bhi aa chuki hai. Senior hai.', 'She has been in the lecture hall before. She is a senior.'],
  ];
  let q = null,
    chat = 0,
    last = -1;
  const M = {
    get on() {
      return q;
    },
    way: () => way,
    sheet: S,
    WAYS,
    dash() {
      M.end();
      const hs = items.filter((i) => i.c === 'hostel' && /^Hostel \d+$/.test(i.n)),
        h = hs[floor(random() * hs.length)];
      setHour(8.25);
      setMode('cycle', h, find(HALL));
      home();
      const s = graph.N[graph.near(P.x, P.z)];
      P.place(s[0], s[1]);
      const r = guide(),
        n = r.P.find((p) => hypot(p[0] - P.x, p[1] - P.z) > 14) || r.P[r.P.length - 1];
      P.cy = P.yaw = atan2(n[0] - P.x, n[1] - P.z);
      const T = r.len / 9.4 + 9 + way.L / 2.4 + 8; // cycling, then a run with time to look about
      q = { k: 'dash', t: T, T };
      hud.hidden = false;
      changed();
      toast(
        `<strong>You overslept in ${esc(h.n)}</strong>Your class is in LA 002, ${dist(r.len + way.L)} away. Follow the orange line and sign the sheet by row 3 before 8:30. ${mobile ? 'Push the stick to the edge' : 'Hold Shift'} to go faster.`,
        7000,
      );
    },
    cow() {
      M.end();
      const c = cow();
      home();
      if (!riding()) {
        const p = c.g.position;
        setMode('walk', { x: p.x + 6, z: p.z + 5 }, { x: p.x, z: p.z });
      }
      guide();
      q = { k: 'cow', t: 0, T: 0 };
      chat = 5;
      WILD.find((w) => w.k === 'cow').seen = 1; // the briefing comes instead of the "Spotted" note
      hud.hidden = false;
      changed();
      toast(
        `<strong>Proxy for Gau Mata</strong>She has one lecture left and nobody to sign for her. Ride her to LA 002, up the stairs and all, and get her marked present. She is under the orange arrow.`,
        8000,
      );
    },
    end(msg) {
      if (!q) return;
      q = null;
      hud.hidden = true;
      hud.classList.remove('late');
      wipe();
      clearRoute();
      changed();
      if (msg) toast(msg, 8000);
    },
    // what the blue button says at the sheet
    offer() {
      if (!q || !near()) return null;
      if (q.k === 'dash') return P.on ? null : { t: 'Mark attendance', quiet: 1, go: M.sign };
      return riding() ? { t: 'Mark Gau Mata present', quiet: 1, go: M.sign } : null;
    },
    sign() {
      if (!q || !near()) return;
      if (q.k === 'dash') {
        const m = max(1, round(((q.t / q.T) * 600) / 6) / 10);
        signed.push(['You', 'pen']);
        write();
        M.end(
          `<strong>Present! ${m} campus minute${m === 1 ? '' : 's'} to spare</strong>Attendance marked in LA 002. You may now fall asleep in the back row.`,
        );
        voice('Aa gaye? Baith jaiye. Aage ki row khaali hai.', 'You made it? Sit down. The front row is free.', 'p', 22);
      } else {
        signed.push(['Gau Mata', 'hoof']);
        write();
        M.end(
          '<strong>Gau Mata: present</strong>Signed with her own hoof, so it is not even a proxy. She now has better attendance than the back row.',
        );
        voice(
          'Roll number? ... Theek hai, present. Lekin assignment khud karna.',
          'Roll number? ... Fine, present. But do the assignment yourself.',
          'p',
          22,
        );
      }
    },
    tick(dt) {
      if (!q) return;
      const c = q.k === 'cow' && !riding() ? cow().g.position : null,
        on = !P.on || riding();
      let [d, to] = say('Follow the orange line inside', 'to LA 002');
      if (q.k === 'dash') {
        q.t -= dt;
        const s = ceil(max(0, q.t / q.T) * 600),
          m = 8 * 3600 + 1800 - s;
        if (!on && d < way.L + 25) to = `Leave the ${P.on.k} here: ${key('E')}`;
        hud.innerHTML = `<b>8:${String(floor(m / 60) % 60).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}</b>${/^to /.test(to) ? `${d} m ${to}` : to}`;
        hud.classList.toggle('late', q.t < 12);
        if (q.t <= 0) return M.end('<strong>8:30. The sheet has gone round.</strong>Go get a chai. The menu has another try.');
      } else {
        const far = c ? hypot(c.x - P.x, c.z - P.z) : 0;
        hud.innerHTML = `<b class="s">Gau Mata</b>${c ? (far < 4 ? `Get on: ${key('E')}` : `${round(far)} m to the cow, under the arrow`) : /^to /.test(to) ? `${d} m ${to}` : to}`;
        if (riding() && (chat -= dt) < 0) {
          const i = (last + 1 + floor(random() * (GOSSIP.length - 1))) % GOSSIP.length;
          chat = voice(...GOSSIP[i], null, 11) ? ((last = i), 8) : 0.7;
        }
      }
      // the arrow: over the cow until you ride her, then over the sheet once you are close
      const w = c || (d < way.L + 40 ? S : null);
      pin.visible = !!w;
      if (w) {
        const D = hypot(w.x - P.x, w.z - P.z),
          k = min(3, 0.42 + D * 0.028);
        q.b = (q.b || 0) + dt;
        pin.scale.set(k, k, 1);
        pin.position.set(w.x, w.y + (c ? 1.95 : 2.05) + k * 0.5 + 0.08 * sin(q.b * 4), w.z);
      }
    },
  };
  return M;
}
