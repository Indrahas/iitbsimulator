// The cheat codes: typed anywhere on a keyboard or in the search box of the map, or tapped in the menu. The same word again ends it.
// To add one, give it a line in LIST and one in makeCodes with what it does; start it with a letter that is no shortcut (M is put right again).
import { ground, lakeAt, mobile } from './core.js';
import { party } from './moves.js';
import { canter } from './beasts.js';
import { near } from './solid.js';
const { sin, cos, min, max, abs, hypot, atan2 } = Math,
  wrap = (a) => atan2(sin(a), cos(a)),
  // what the menu says about them
  LIST = {
    gaumata: 'Cow herd',
    kutta: 'Dog pack',
    tendua: 'Leopard',
    magar: 'Crocodiles',
    nacho: 'All dance',
    topper: 'Big heads',
    isro: 'Moon jump',
    nitro: 'Go faster',
    moodi: 'Star cast',
  };
export function makeCodes({ P, life, toast, foot, walk, crew, sound }) {
  const herds = {};
  let beat = -1;
  const free = (x, z, r = 0.5) => P.room(x, z, r) && !near(x, z, 0.4) && !(lakeAt(x, z)?.lvl - ground(x, z) > 0.3);
  // an animal that keeps to its place beside you: walks when you walk, runs when you run, goes round what is in the way
  const follow = (h, i, o) => {
    let v = 0,
      T = 0,
      lost = 0,
      side = 1;
    // never into you: that would push you along
    const shy = (x, z, q) => {
      const d = hypot(x - P.x, z - P.z);
      return d > o.len * 0.75 + 0.75 || d > hypot(q.x - P.x, q.z - P.z);
    };
    const turn = (i / o.n) * 6.283 + 0.5;
    return function (t, dt) {
      const g = this.g,
        q = g.position,
        out = h.bye > 0 ? 60 : o.r + (i % 3) * o.gap,
        me = h.bye > 0 ? (h.at ||= { x: P.x, z: P.z }) : P, // on the way home they no longer mind where you are
        x = me.x + sin(turn) * out,
        z = me.z + cos(turn) * out,
        d = hypot(x - q.x, z - q.z);
      T += dt;
      const go = d > (v > 0.1 ? 0.5 : 1.6) && T > i * 0.12;
      let want = go ? min(o.v, max(0.7, d * 0.9)) : 0,
        yaw = go ? atan2(x - q.x, z - q.z) : g.rotation.y;
      if (go) {
        let ok = false;
        for (const a of [0, 0.5, 1, 1.5, 2.1])
          for (const s of a ? [side, -side] : [1]) {
            const X = q.x + sin(yaw + a * s) * 0.9,
              Z = q.z + cos(yaw + a * s) * 0.9;
            if (ok || !free(X, Z) || !shy(X, Z, q)) continue;
            yaw += a * s;
            if (a) side = s;
            ok = true;
          }
        if (!ok) want = 0;
        lost = ok && d < 9 + o.r ? 0 : lost + dt;
      }
      // left behind a wall or a lake: catch up out of sight
      if (lost > 3 && !h.bye) {
        lost = 0;
        const s = place(o.r + 6, turn);
        if (s) q.set(s[0], ground(...s), s[1]);
      }
      v += (want - v) * min(1, dt * 3);
      const dy = wrap(yaw - g.rotation.y);
      if (v > 0.05) g.rotation.y += dy * min(1, dt * 4);
      const y = g.rotation.y,
        step = v * dt * max(0.15, cos(dy)),
        nx = q.x + sin(y) * step,
        nz = q.z + cos(y) * step;
      if ((free(nx, nz, 0.3) || !free(q.x, q.z, 0.3)) && shy(nx, nz, q)) {
        q.x = nx;
        q.z = nz;
      } else v *= 0.5;
      const f = 0.35 * o.len,
        a = ground(q.x + sin(y) * f, q.z + cos(y) * f),
        b = ground(q.x - sin(y) * f, q.z - cos(y) * f);
      q.y = (a + b) / 2 + (o.up || 0);
      g.rotation.set(-atan2(a - b, 2 * f), y, 0, 'YXZ');
      canter(this, this.kind, v, dt, t, y, 0);
    };
  };
  // a clear spot about r metres away, in front of you if there is one
  const place = (r, a0) => {
    for (const k of [1, 0.75, 1.3, 1.7, 0.5])
      for (let q = 0; q < 16; q++) {
        const a = a0 + (q % 2 ? 1 : -1) * Math.ceil(q / 2) * 0.4,
          x = P.x + sin(a) * r * k,
          z = P.z + cos(a) * r * k;
        if (free(x, z)) return [x, z];
      }
    return null;
  };
  const end = (k) => {
    const h = herds[k];
    delete herds[k];
    for (const a of h.l) {
      if (a.rid) P.leave();
      life.drop(a);
    }
  };
  const herd = (k, o, hi, bye) => () => {
    if (herds[k] && !herds[k].bye) {
      herds[k].bye = 5;
      return bye;
    }
    if (herds[k]) end(k);
    if (P.wet || P.tree || P.y - ground(P.x, P.z) > 1.2) return ['Not enough room here', 'Try it outside, on the ground.'];
    const h = (herds[k] = { l: [], bye: 0 });
    for (let i = 0; i < o.n; i++) {
      const s = place(o.from + (i % 3) * 1.4, P.cy + (i - (o.n - 1) / 2) * 0.35);
      if (!s) continue;
      const a = life.call(k, s[0], s[1], i);
      a.tick = follow(h, i, o);
      a.g.rotation.y = atan2(P.x - s[0], P.z - s[1]);
      h.l.push(a);
    }
    if (h.l.length) return hi;
    delete herds[k];
    return ['Not enough room here', 'Try it in the open.'];
  };
  const flip = (set, hi, bye) => {
    let on = false;
    return () => (set((on = !on)), on ? hi : bye);
  };
  const few = (n) => (mobile ? Math.ceil(n * 0.6) : n),
    CODES = {
      gaumata: herd(
        'cow',
        { n: few(6), r: 3.6, gap: 1.5, v: 5, from: 8, len: 1 },
        ['The herd is here', 'They go where you go. You can ride any of them.'],
        ['The herd moves on', ''],
      ),
      kutta: herd(
        'dog',
        { n: few(7), r: 1.9, gap: 0.8, v: 8, from: 6, len: 0.6 },
        ['You have a pack now', 'They follow you everywhere.'],
        ['The pack goes home', ''],
      ),
      tendua: herd(
        'leopard',
        { n: 1, r: 2.4, gap: 0, v: 9, from: 7, len: 1 },
        ['A leopard walks with you', 'Everybody else will want to leave.'],
        ['The leopard goes back to the hill', ''],
      ),
      magar: herd(
        'croc',
        { n: few(3), r: 3.4, gap: 1.2, v: 2.2, from: 7, len: 1.6, up: 0.13 },
        ['The crocodiles are out of the lake', 'They are slow on land, and people still run.'],
        ['Back to the lake', ''],
      ),
      nacho: flip(
        (v) => {
          party.on = v;
          beat = -1;
        },
        ['Everybody dances', 'Stand still and you dance too.'],
        ['The song is over', ''],
      ),
      topper: flip((v) => (big = v), ['Everybody is a topper', 'It shows.'], ['Back to normal', '']),
      isro: flip((v) => (P.moon = v), ['Moon gravity', 'Jump.'], ['Back on Earth', '']),
      nitro: flip((v) => (P.nitro = v), ['Nitro', 'Everything you ride is almost twice as fast.'], ['Normal speed', '']),
      moodi: () =>
        crew.call()
          ? [
              'Mood Indigo guest list',
              crew.far ? 'They are waving at you from the shore.' : 'The star cast is here, and they asked for you.',
            ]
          : ['That was fun', 'They are off to the next show.'],
    };
  const out = (k) => () => !!herds[k] && !herds[k].bye,
    ON = {
      gaumata: out('cow'),
      kutta: out('dog'),
      tendua: out('leopard'),
      magar: out('croc'),
      nacho: () => party.on,
      topper: () => big,
      isro: () => !!P.moon,
      nitro: () => !!P.nitro,
      moodi: () => crew.on,
    };
  let big = false,
    size = 1;
  const heads = (k) => {
    const set = (p) => p?.b?.head?.scale.setScalar(k);
    for (const a of life.agents) set(a.p);
    for (const o of life.folk.all) if (!o.prof) set(o.p);
    set(P.pp);
  };
  return {
    all: Object.keys(CODES),
    herds,
    list: Object.entries(LIST),
    on: (c) => ON[c](),
    // is this the beginning of a code? Then its letters are not shortcuts
    begins: (s) => Object.keys(CODES).some((c) => c.startsWith(s)),
    run(s) {
      const c = s.trim().toLowerCase();
      if (!Object.hasOwn(CODES, c)) return false;
      if (!foot()) walk();
      const [h, x] = CODES[c]();
      toast(`<strong>${h}</strong>${x}`, 5200);
      return true;
    },
    tick(dt) {
      for (const k in herds) {
        const h = herds[k];
        if (h.bye && (h.bye -= dt) <= 0) end(k);
      }
      party.k = max(0, min(1, party.k + (party.on ? dt : -dt) * 1.6));
      if (party.k) {
        party.t += dt;
        const n = Math.floor(party.t / 0.275);
        if (party.on && n !== beat) sound()?.beat((beat = n));
      }
      if (big || size > 1) {
        size = max(1, min(1.9, size + (big ? dt : -dt) * 1.8));
        heads(size);
      }
    },
  };
}
