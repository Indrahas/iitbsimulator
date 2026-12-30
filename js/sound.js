// Quiet sound, all of it worked out here: no recordings. Air in the trees, birds by day, crickets by night, water, rain, far traffic,
// your steps, wheels and strokes. It starts with the first click or key, as browsers want it, and stops while the page is hidden.
import { D, U, farGround, lakeAt } from './core.js';
import { shadeAt } from './world.js';
import { inPlace, daylight } from './inside.js';
import { poolAt } from './lake.js';
const { min, max, sin, exp, hypot, random, PI, floor } = Math,
  clamp = (v) => max(0, min(1, v)),
  KEEP = 'iitb-sound',
  LOUD = 0.55;
// ctx: only for tests, which write the sound into memory instead of playing it
export function makeSound({ P, cam, now, mode, ctx = null }) {
  let on = true,
    G = null, // the running mixer, once there is one
    day = null,
    look = 0,
    bird = 2,
    horn = 20,
    frog = 4,
    foot = 0,
    was = { wet: false, up: 0 },
    stroke = 0,
    A = { tree: 0, lake: 0, road: 0, inn: 0, high: 0 };
  try {
    on = localStorage.getItem(KEEP) !== '0';
  } catch {}
  // the main roads, for the hum of traffic
  const road = D.roads.ways.filter((w) => /^(primary|secondary)$/.test(w.k)).flatMap((w) => w.n.map((i) => D.roads.nodes[i]));

  // ---- building blocks
  const buffer = (c, s, f) => {
    const n = floor(s * c.sampleRate),
      b = c.createBuffer(1, n, c.sampleRate);
    f(b.getChannelData(0), n, c.sampleRate);
    return b;
  };
  // the end of a loop runs into its beginning, so that you hear no seam
  const seam = (d, n, k) => {
    for (let i = 0; i < k; i++) {
      const t = i / k;
      d[i] = d[i] * Math.sqrt(t) + d[n - k + i] * Math.sqrt(1 - t);
    }
  };
  const pink = (d, n) => {
    let a = 0,
      b = 0,
      e = 0;
    for (let i = 0; i < n; i++) {
      const w = random() * 2 - 1;
      a = 0.997 * a + w * 0.03;
      b = 0.96 * b + w * 0.09;
      e = 0.6 * e + w * 0.2;
      d[i] = (a + b + e + w * 0.06) * 0.9;
    }
  };
  function build() {
    const c = ctx || new (window.AudioContext || window.webkitAudioContext)({ latencyHint: 'playback' });
    try {
      if (navigator.audioSession) navigator.audioSession.type = 'ambient'; // your own music goes on
    } catch {}
    const gain = (v, to) => {
        const g = c.createGain();
        g.gain.value = v;
        g.connect(to);
        return g;
      },
      filter = (type, f, q, to) => {
        const b = c.createBiquadFilter();
        b.type = type;
        b.frequency.value = f;
        b.Q.value = q;
        b.connect(to);
        return b;
      },
      loop = (b, to, rate = 1) => {
        const s = c.createBufferSource();
        s.buffer = b;
        s.loop = true;
        s.playbackRate.value = rate;
        s.connect(to);
        s.start(0, random() * b.duration);
        return s;
      };
    const lid = c.createDynamicsCompressor(); // nothing ever jumps out
    lid.threshold.value = -20;
    lid.ratio.value = 8;
    lid.attack.value = 0.004;
    lid.connect(c.destination);
    const master = gain(0, lid),
      wall = filter('lowpass', 18000, 0.3, master), // what comes from outside is dull when you are indoors
      out = gain(1, wall),
      room = c.createConvolver();
    room.buffer = buffer(c, 1.1, (d, n) => {
      for (let i = 0; i < n; i++) d[i] = (random() * 2 - 1) * exp((-i / n) * 6) * 0.5;
    });
    const far = gain(0.5, room);
    room.connect(out);
    const N = buffer(c, 9, (d, n, r) => {
      pink(d, n);
      seam(d, n, r >> 1);
    });
    // small waves on a bank: swells of soft noise with a few drops in them
    const lap = buffer(c, 11, (d, n, r) => {
      pink(d, n);
      const w = [];
      for (let t = 0; t < 11; t += 0.9 + random() * 1.1) w.push([t, 0.35 + random() * 0.45, 0.4 + random() * 0.6]);
      for (let i = 0; i < n; i++) {
        const t = i / r;
        let e = 0.12;
        for (const [a, l, h] of w) {
          const x = (t - a) / l;
          if (x > 0 && x < 4) e += h * x * exp(1 - x * 1.6);
        }
        d[i] *= e;
      }
      for (let k = 0; k < 16; k++) {
        const a = floor(random() * (n - r * 0.2)),
          f = 500 + random() * 700;
        for (let i = 0; i < r * 0.07; i++) {
          const t = i / r;
          d[a + i] += sin(2 * PI * (f + t * 5200) * t) * exp(-t * 60) * 0.07 * min(1, t * 400);
        }
      }
      seam(d, n, r >> 1);
    });
    const wet = buffer(c, 7, (d, n, r) => {
      pink(d, n);
      for (let i = 0; i < n; i++) d[i] = d[i] * 0.7 + (random() * 2 - 1) * 0.1;
      for (let k = 0; k < 700; k++) {
        const a = floor(random() * (n - 900)),
          h = random() ** 3 * 0.4;
        for (let i = 0; i < 500; i++) d[a + i] += (random() * 2 - 1) * h * exp(-i / 60);
      }
      seam(d, n, r >> 1);
    });
    // field crickets: bursts of three or four pulses, with pauses
    const cricket = buffer(c, 6, (d, n, r) => {
      for (let t = 0.05; t < 5.6; ) {
        const k = 3 + (random() < 0.4);
        for (let p = 0; p < k; p++) {
          const a = floor((t + p * 0.034) * r),
            l = floor(0.022 * r);
          for (let i = 0; i < l; i++) d[a + i] = sin((2 * PI * 4300 * i) / r) * sin((PI * i) / l) ** 1.5;
        }
        t += random() < 0.08 ? 0.9 + random() * 0.6 : 0.3 + random() * 0.03;
      }
    });
    const side = (v, to) => {
      const s = c.createStereoPanner?.();
      if (!s) return to;
      s.pan.value = v;
      s.connect(to);
      return s;
    };
    const L = {
      air: gain(0, out),
      road: gain(0, out),
      lake: gain(0, out),
      rain: gain(0, out),
      night: gain(0, out),
      fan: gain(0, master),
      roll: gain(0, master),
      motor: gain(0, master),
    };
    const airF = filter('lowpass', 620, 0.4, L.air);
    loop(N, filter('highpass', 220, 0.3, airF), 0.8);
    loop(N, filter('lowpass', 210, 0.5, L.road), 0.5);
    loop(lap, filter('lowpass', 1500, 0.3, L.lake));
    loop(wet, L.rain);
    loop(cricket, side(-0.6, L.night));
    loop(cricket, side(0.55, gain(0.6, L.night)), 0.93);
    loop(N, filter('bandpass', 260, 0.8, L.fan), 0.6);
    const rollF = filter('bandpass', 500, 0.5, L.roll);
    loop(N, rollF);
    const m1 = c.createOscillator(),
      mF = filter('lowpass', 260, 0.8, L.motor);
    m1.type = 'sawtooth';
    m1.frequency.value = 50;
    m1.connect(mF);
    m1.start();
    return { c, master, wall, out, far, N, L, airF, rollF, m1, mF, gain, filter, side };
  }

  // ---- single sounds
  // one note of a bird: f = pitches it glides through
  const note = (to, t, f, l, v, kind = 'sine') => {
    const { c } = G,
      o = c.createOscillator(),
      g = c.createGain();
    o.type = kind;
    o.frequency.setValueAtTime(f[0], t);
    f.slice(1).forEach((q, i) => o.frequency.exponentialRampToValueAtTime(q, t + (l * (i + 1)) / (f.length - 1)));
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(v, t + l * 0.22);
    g.gain.setValueAtTime(v, t + l * 0.5);
    g.gain.linearRampToValueAtTime(0, t + l);
    o.connect(g).connect(to);
    o.start(t);
    o.stop(t + l + 0.02);
  };
  const r = (a, b) => a + random() * (b - a);
  const BIRDS = {
    bulbul(to, t) {
      const b = r(1900, 2300);
      for (let i = 0, n = 3 + floor(random() * 3); i < n; i++) {
        const a = b * r(0.85, 1.25);
        note(to, t, [a, a * r(1.1, 1.3), a * r(0.85, 1)], r(0.09, 0.15), 1);
        t += r(0.13, 0.2);
      }
    },
    robin(to, t) {
      // oriental magpie-robin: a slow whistled line
      for (let i = 0, n = 4 + floor(random() * 3); i < n; i++) {
        const a = r(2100, 3600),
          l = r(0.12, 0.3);
        note(to, t, [a, a * r(0.8, 1.2)], l, 0.8);
        t += l + r(0.03, 0.1);
      }
    },
    barbet(to, t) {
      // coppersmith barbet: tuk, tuk, tuk
      const f = r(640, 720),
        s = r(0.42, 0.52);
      for (let i = 0, n = 6 + floor(random() * 8); i < n; i++) note(to, t + i * s, [f * 1.03, f], 0.09, 1.1);
    },
    tailor(to, t) {
      const f = r(3300, 3800);
      for (let i = 0, n = 3 + floor(random() * 3); i < n; i++) {
        note(to, t, [f, f * 1.18], 0.06, 0.5);
        note(to, t + 0.075, [f * 1.1, f * 0.86], 0.07, 0.5);
        t += 0.24;
      }
    },
    sparrow(to, t) {
      for (let i = 0, n = 2 + floor(random() * 4); i < n; i++) {
        const a = r(3100, 4100);
        note(to, t, [a * 1.15, a, a * 1.08], 0.07, 0.55);
        t += r(0.2, 0.5);
      }
    },
    koel(to, t) {
      let f = r(780, 860);
      for (let i = 0, n = 3 + floor(random() * 3); i < n; i++) {
        note(to, t, [f, f * 1.12], 0.2, 0.7);
        note(to, t + 0.24, [f * 1.25, f * 1.65, f * 1.5], 0.42, 1);
        f *= 1.055;
        t += 1.15;
      }
    },
    crow(to, t) {
      const { c, filter } = G,
        b = filter('bandpass', 1350, 1.4, to);
      for (let i = 0, n = 1 + floor(random() * 3); i < n; i++) {
        const l = r(0.24, 0.32),
          f = r(470, 540);
        note(b, t, [f * 0.92, f, f * 0.8], l, 0.8, 'sawtooth');
        note(b, t, [f * 1.07, f * 1.19, f * 0.9], l, 0.5, 'sawtooth');
        t += l + r(0.16, 0.3);
      }
      setTimeout(() => b.disconnect(), 6000);
    },
  };
  function sing(name, v) {
    const near = random(),
      g = G.gain(v * (0.35 + 0.65 * near), G.side(r(-0.8, 0.8), G.out)),
      s = G.gain(1.1 - near * 0.7, G.far); // further off: more echo
    g.connect(s);
    BIRDS[name](g, G.c.currentTime + 0.05);
    setTimeout(() => (g.disconnect(), s.disconnect()), 14000);
  }
  // a short breath of noise: steps, splashes, blows
  function puff(type, f, q, l, v, rise = 0.004) {
    const { c, N, master, filter } = G,
      s = c.createBufferSource(),
      g = c.createGain(),
      t = c.currentTime + 0.005,
      b = filter(type, f, q, g);
    s.buffer = N;
    s.connect(b);
    g.connect(master);
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(v, t + rise);
    g.gain.exponentialRampToValueAtTime(0.0001, t + l);
    s.start(t, random() * 7);
    s.stop(t + l + 0.02);
    s.onended = () => g.disconnect();
  }
  function thud(f, l, v) {
    const { c, master } = G,
      g = G.gain(0, master),
      o = c.createOscillator(),
      t = c.currentTime + 0.005;
    o.frequency.setValueAtTime(f, t);
    o.frequency.exponentialRampToValueAtTime(f * 0.5, t + l);
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(v, t + 0.006);
    g.gain.exponentialRampToValueAtTime(0.0001, t + l);
    o.connect(g);
    o.start(t);
    o.stop(t + l + 0.02);
    o.onended = () => g.disconnect();
  }

  // ---- what is around you, looked at twice a second
  function around() {
    const m = mode(),
      own = m === 'walk' || m === 'cycle',
      x = own ? P.x : cam.position.x,
      z = own ? P.z : cam.position.z,
      y = own ? P.y + 1.5 : cam.position.y,
      h = max(0, y - farGround(x, z));
    A.high = m === 'map' ? 1 : clamp((h - 12) / 120);
    A.tree = clamp(shadeAt(x, z) * 1.4 + 0.25);
    A.lake = 0;
    for (const [d, v] of [
      [0, 1],
      [6, 0.8],
      [15, 0.45],
      [32, 0.18],
    ])
      for (let k = 0; k < 8 && A.lake < v; k++) {
        const a = (k * PI) / 4;
        if (lakeAt(x + sin(a) * d, z + Math.cos(a) * d) || (d < 10 && poolAt(x + sin(a) * d, z + Math.cos(a) * d))) A.lake = v;
      }
    let q = 1e9;
    for (const [a, b] of road) q = min(q, hypot(a - x, b - z));
    A.road = exp(-q / 110);
    A.inn = 0;
    if (h < 40 && inPlace(x, z)) {
      day = day || daylight();
      A.inn = clamp(1 - day(x, y, z) * 2.2);
    }
  }
  const ease = (p, v, s = 0.6) => p.setTargetAtTime(v, G.c.currentTime, s);
  function tick(dt) {
    if (!on || !G || (!ctx && G.c.state !== 'running')) return;
    const st = now(),
      m = mode(),
      night = U.uNight.value,
      own = m === 'walk' || m === 'cycle',
      { L } = G;
    if ((look -= dt) <= 0) {
      look = 0.5;
      around();
      const low = 1 - A.high,
        open = 1 - 0.65 * A.inn,
        map = m === 'map' ? 0.35 : 1,
        t = G.c.currentTime,
        gust = 0.75 + 0.35 * sin(t * 0.23) + 0.2 * sin(t * 0.61 + 1);
      ease(L.air.gain, (0.05 + 0.07 * A.tree * low + 0.09 * A.high) * gust * open * map, 1.2);
      ease(G.airF.frequency, 420 + 420 * A.tree * low + 160 * gust, 1.2);
      ease(L.road.gain, 0.42 * A.road * (1 - 0.6 * night) * (1 - 0.8 * A.high) * open);
      ease(L.lake.gain, 0.17 * A.lake * clamp(1 - A.high * 4) * open);
      ease(L.rain.gain, st.rain ? 0.12 * open * map : 0);
      ease(L.night.gain, 0.011 * night * low * low * (0.4 + 0.6 * A.tree) * (st.rain ? 0.4 : 1) * open);
      ease(L.fan.gain, 0.05 * A.inn);
      ease(G.wall.frequency, 18000 * (1 - A.inn) ** 2 + 1100, 0.3);
      const k = P.on?.k,
        rides = own && P.on;
      ease(L.roll.gain, rides && k !== 'cow' && k !== 'croc' ? 0.12 * clamp(P.v / 14) : m === 'ride' ? 0.05 : 0, 0.25);
      ease(G.rollF.frequency, 350 + (P.v || 0) * 35, 0.25);
    }
    // the engine follows the speed at once; the campus shuttle is electric, hence the soft hum
    const k = own ? P.on?.k : '',
      eng = k === 'scooter' || k === 'car';
    ease(L.motor.gain, eng ? 0.03 + 0.03 * clamp(P.v / 12) : m === 'ride' ? 0.012 : 0, 0.15);
    if (eng) {
      const v = Math.abs(P.v);
      ease(G.m1.frequency, k === 'car' ? 34 + (v % 9) * 4 + v : 52 + v * 5, 0.12);
      ease(G.mF.frequency, 180 + v * 22, 0.12);
    } else if (m === 'ride') {
      ease(G.m1.frequency, 120, 0.3);
      ease(G.mF.frequency, 200, 0.3);
    }
    // birds: most at dawn, few at noon, none in the dark, in heavy rain or high up
    if ((bird -= dt) <= 0) {
      const h = st.hour,
        dawn = exp(-((h - 6.8) ** 2) / 2.5),
        dusk = exp(-((h - 18) ** 2) / 1.2),
        much = (0.3 + dawn * 0.9 + dusk * 0.5) * (0.35 + 0.65 * A.tree) * (1 - night) * (st.rain ? 0.2 : 1) * (1 - A.high);
      bird = r(0.5, 1.5) * min(30, 3.2 / max(0.08, much));
      if (much > 0.06 && A.inn < 0.7) {
        const mo = new Date(Date.now() + 198e5).getUTCMonth(), // koels call from March to August
          bag = ['bulbul', 'bulbul', 'sparrow', 'tailor', 'barbet', 'crow', dawn > 0.3 ? 'robin' : 'sparrow'];
        if (mo > 1 && mo < 8) bag.push('koel', 'koel');
        const b = bag[floor(random() * bag.length)];
        sing(b, { crow: 0.05, barbet: 0.05, koel: 0.045, tailor: 0.026 }[b] || 0.04);
      }
    }
    // somebody far away on the main road needs to be heard
    if ((horn -= dt) <= 0) {
      horn = r(14, 45);
      if (A.road > 0.12 && A.inn < 0.5 && A.high < 0.5) {
        const g = G.gain(0.035 * A.road, G.side(r(-0.7, 0.7), G.far)),
          f = r(370, 460),
          t = G.c.currentTime + 0.05;
        for (let i = 0; i < 1 + (random() < 0.5); i++) {
          note(g, t + i * 0.3, [f, f], 0.2, 0.5, 'triangle');
          note(g, t + i * 0.3, [f * 1.25, f * 1.25], 0.2, 0.5, 'triangle');
        }
        setTimeout(() => g.disconnect(), 4000);
      }
    }
    // frogs, when it rains by the water
    if ((frog -= dt) <= 0) {
      frog = r(1.2, 5);
      if (st.rain && A.lake > 0.15 && A.high < 0.1) {
        const g = G.gain(0.03, G.side(r(-0.8, 0.8), G.out)),
          f = r(330, 520);
        for (let i = 0; i < 7; i++) note(g, G.c.currentTime + 0.05 + i * 0.035, [f, f * 1.1], 0.03, 1, 'triangle');
        setTimeout(() => g.disconnect(), 2000);
      }
    }
    if (!own) return;
    // your own steps, strokes and landings
    if (P.wet !== was.wet) {
      if (P.wet) puff('lowpass', 1300, 0.3, 0.7, 0.32, 0.02);
      was.wet = P.wet;
    }
    if (P.wet) {
      if ((stroke -= dt * clamp(P.v)) <= 0) {
        stroke = 0.85;
        puff('bandpass', r(600, 900), 0.6, 0.45, 0.13, 0.08);
      }
    } else if (!P.on && !P.tree && !P.ko) {
      const n = floor((P.ph - PI / 2) / PI + 0.01) & 1; // half a stride each
      if (n !== foot && P.v > 0.4 && !P.up) {
        const run = P.v > 3.2,
          hard = inPlace(P.x, P.z);
        puff('lowpass', hard ? r(900, 1200) : r(520, 760), 0.5, run ? 0.09 : 0.11, (run ? 0.13 : 0.075) * (st.rain && !A.inn ? 1.4 : 1));
      }
      foot = n;
      if (was.up > 0.05 && !P.up) puff('lowpass', 480, 0.5, 0.16, 0.22);
    }
    was.up = P.up;
  }

  // ---- on and off
  function wake() {
    if (!on || (!ctx && document.hidden)) return;
    try {
      G = G || build();
      if (!ctx && G.c.state !== 'running') G.c.resume();
      ease(G.master.gain, LOUD, 0.8);
    } catch {
      on = false; // no sound on this device
    }
  }
  if (!ctx) {
    for (const e of ['pointerup', 'keydown', 'touchend'])
      addEventListener(e, () => G?.c.state !== 'running' && wake(), { capture: true, passive: true });
    document.addEventListener('visibilitychange', () => (document.hidden ? G?.c.suspend() : wake()));
  }
  return {
    tick,
    wake,
    get on() {
      return on;
    },
    get mix() {
      return A;
    },
    get ctx() {
      return G?.c;
    },
    sing: (b, v = 0.05) => G && sing(b, v),
    birds: Object.keys(BIRDS),
    // one of the eight strokes in a bar of the dance code: a low drum, a high one, a shaker
    beat(n) {
      if (!on || G?.c.state !== 'running') return;
      const k = n & 7;
      if (k === 0 || k === 3 || k === 4) thud(98, 0.2, k ? 0.12 : 0.17);
      if (k === 2 || k === 6 || k === 7) thud(330, 0.07, 0.06);
      puff('highpass', 6200, 0.5, 0.04, k & 1 ? 0.012 : 0.022);
    },
    hit(big) {
      if (!on || G?.c.state !== 'running') return;
      thud(big ? 130 : 165, 0.13, big ? 0.3 : 0.2);
      puff('bandpass', 900, 0.6, 0.06, 0.16);
    },
    set(v) {
      on = v;
      try {
        localStorage.setItem(KEEP, v ? '1' : '0');
      } catch {}
      if (v) wake();
      else if (G) {
        ease(G.master.gain, 0, 0.08);
        setTimeout(() => on || G.c.suspend(), 500);
      }
    },
  };
}
