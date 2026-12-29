// Talking to people. Stand near somebody and press E: they stop, turn to you and answer. Tap a question or type your own.
// The lines are written in voices.js, in the Hindi of the campus with the English beside it ("Meaning" shows it). Where this page
// may ask Claude (as a claude.ai artifact), Claude plays the person for whatever you type; everywhere else the same box is answered
// from the script. Directions are always the map's own. A real professor (a.prof) only shows facts from the official pages.
import { Vector3 } from 'three';
import { rng, mobile } from './core.js';
import { sightAt } from './inside.js';
import {
  DO,
  ENG,
  MIX,
  ASK,
  STUDENT,
  PASS,
  CHATTER,
  CORRIDOR,
  LORE,
  SM,
  GO,
  HOME,
  HOMES,
  BOYS,
  GIRLS,
  KIDS,
  GUARDS,
  GUARDSF,
  COOKS,
  COOKSF,
  DEPTS,
  HOSTELS,
  YEARS,
} from './voices.js';
import { TALES } from './tales.js';
const { hypot, atan2, abs, min, max, floor, PI, random } = Math,
  wrap = (a) => atan2(Math.sin(a), Math.cos(a)),
  any = (a) => a[(random() * a.length) | 0],
  V = new Vector3(),
  esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
// what people call places, and what is written on the map
const ALIAS = {
  'main building': 'main building',
  mb: 'main building',
  admin: 'main building',
  lhc: 'lecture hall complex 1',
  lh: 'lecture hall complex 1',
  'lecture hall': 'lecture hall complex 1',
  lch: 'lecture hall complex 1',
  lc: 'lecture hall complex 3',
  lt: 'saxena',
  ltpcsa: 'saxena',
  pcsa: 'saxena',
  'lt pcsa': 'saxena',
  sac: 'new sac',
  'old sac': 'old sac',
  som: 'mehta school',
  vmcc: 'victor menezes',
  oat: 'open air theatre',
  cse: 'kresit',
  cs: 'kresit',
  ee: 'electrical engineering',
  elec: 'electrical engineering',
  gg: 'gaitonde',
  mech: 'mechanical',
  aero: 'aerospace',
  mems: 'metallurgical',
  meta: 'metallurgical',
  convo: 'convocation',
  convocation: 'convocation',
  lib: 'central library',
  liby: 'central library',
  library: 'central library',
  pustakalay: 'central library',
  gulmohar: 'gulmohar',
  gulu: 'gulmohar',
  shack: 'chaayos',
  "cafe '92": "cafe '92",
  'cafe 92': "cafe '92",
  cafe: "cafe '92",
  amul: 'amul parlour',
  badlu: 'badlu',
  aroma: 'aroma',
  aromas: 'aroma',
  'staff canteen': 'staff canteen',
  'main gate': 'iit main gate',
  gate: 'iit main gate',
  'lake gate': 'lake side gate',
  'lake side gate': 'lake side gate',
  'market gate': 'market gate',
  yp: 'market gate',
  'yp gate': 'market gate',
  'y point': 'market gate',
  market: 'market gate',
  puncture: 'market gate',
  'cycle repair': 'market gate',
  lake: 'powai lake viewpoint',
  'powai lake': 'powai lake viewpoint',
  jheel: 'powai lake viewpoint',
  talab: 'powai lake viewpoint',
  talav: 'powai lake viewpoint',
  hospital: 'iit hospital',
  aspataal: 'iit hospital',
  aspatal: 'iit hospital',
  haspatal: 'iit hospital',
  doctor: 'iit hospital',
  dawai: 'medical & general',
  medical: 'medical & general',
  chemist: 'medical & general',
  bank: 'state bank',
  sbi: 'state bank',
  atm: 'state bank',
  'post office': 'post office',
  haircut: 'saloon',
  salon: 'saloon',
  barber: 'saloon',
  nai: 'saloon',
  print: 'print shop',
  printout: 'print shop',
  xerox: 'print shop',
  sameer: 'sameer hill',
  'sameer hill': 'sameer hill',
  pahadi: 'sameer hill',
  gymkhana: 'gymkhana cricket',
  maidan: 'gymkhana cricket',
  ground: 'gymkhana cricket',
  cricket: 'gymkhana cricket',
  football: 'football',
  pool: 'new swimming pool',
  'swimming pool': 'new swimming pool',
  swimming: 'new swimming pool',
  tennis: 'tennis',
  basketball: 'basketball',
  hockey: 'hockey',
  gym: 'indoor courts',
  idc: 'idc school',
  'som well': 'som well',
  well: 'som well',
  corridor: 'infinity corridor',
  'infinite corridor': 'infinity corridor',
  'infinity corridor': 'infinity corridor',
  tansa: 'tansa',
  boathouse: 'boathouse',
  'boat house': 'boathouse',
  temple: 'temple',
  mandir: 'temple',
  school: 'campus school',
  kv: 'kendriya',
  buggy: 'tum-tum stop',
  'tum tum': 'tum-tum stop',
  'tum-tum': 'tum-tum stop',
  tumtum: 'tum-tum stop',
  shuttle: 'tum-tum stop',
  bus: 'tum-tum stop',
  'bus stop': 'tum-tum stop',
  aspire: 'aspire',
};
const NEAREST = /tum-tum stop|print shop|saloon|medical|state bank/;
// what is typed: Devanagari becomes the spelling everybody uses on the phone, then the same rules read both languages
const DEV = {
  मैं: 'main',
  में: 'mein',
  हम: 'hum',
  कहाँ: 'kahan',
  कहां: 'kahan',
  कहा: 'kahan',
  किधर: 'kidhar',
  कैसे: 'kaise',
  कैसी: 'kaisi',
  कैसा: 'kaisa',
  जाऊँ: 'jau',
  जाऊं: 'jau',
  जाना: 'jana',
  जाए: 'jaye',
  जाएं: 'jaye',
  पहुँचूँ: 'pahunchu',
  हूँ: 'hoon',
  हूं: 'hoon',
  है: 'hai',
  हैं: 'hain',
  हो: 'ho',
  खाना: 'khana',
  खाने: 'khane',
  भूख: 'bhook',
  लगी: 'lagi',
  मिलेगा: 'milega',
  मिलेगी: 'milegi',
  चाय: 'chai',
  रास्ता: 'raasta',
  बताओ: 'batao',
  नाम: 'naam',
  क्या: 'kya',
  तुम्हारा: 'tumhara',
  तुम: 'tum',
  आप: 'aap',
  यह: 'yeh',
  ये: 'yeh',
  का: 'ka',
  की: 'ki',
  के: 'ke',
  को: 'ko',
  से: 'se',
  लाइब्रेरी: 'library',
  हॉस्टल: 'hostel',
  गेट: 'gate',
  झील: 'jheel',
  मंदिर: 'mandir',
  अस्पताल: 'aspataal',
  नमस्ते: 'namaste',
  नमस्कार: 'namaskar',
  धन्यवाद: 'dhanyavaad',
  शुक्रिया: 'shukriya',
  माफ़: 'maaf',
  माफ: 'maaf',
  बारिश: 'baarish',
  कब: 'kab',
  कौन: 'kaun',
  क्यों: 'kyun',
  नहीं: 'nahi',
  हाँ: 'haan',
  मुझे: 'mujhe',
  कुठे: 'kuthe',
  आहे: 'aahe',
  मला: 'mala',
  जेवण: 'jevan',
  मराठी: 'marathi',
  अटेंडेंस: 'attendance',
  मेस: 'mess',
  कैंटीन: 'canteen',
  कितने: 'kitne',
  बजे: 'baje',
  मी: 'mi',
  घर: 'ghar',
};
const norm = (q) =>
  q
    .toLowerCase()
    .replace(/[’‘]/g, "'")
    .replace(/[\u0900-\u0963\u0966-\u097f]+/g, (w) => DEV[w] || w)
    .replace(/[?!.,;"()।]|:(?!\d)/g, ' ')
    .replace(/\bkaha+n?\b/g, 'kahan')
    .replace(/\bkhaa?naa?\b/g, 'khana')
    .replace(/\bh[ue]\b(?=\s*$)/g, 'hoon')
    .replace(/\s+/g, ' ')
    .trim();
const EN =
    /\b(the|is|are|am|was|where|what|how|when|who|why|which|do|does|you|your|my|i|can|could|please|tell|there|here|this|that|have|any|want|good|any|of|for|with|about)\b/g,
  HI =
    /\b(hai|hain|kya|kahan|kidhar|kaise|kaisa|kaisi|mein|main|ka|ki|ke|ko|ho|hoon|nahi|bhai|yaar|batao|bata|jana|jau|milega|milegi|lagi|raha|rahi|tum|tumhara|tumhari|aap|kuthe|aahe|mala|kab|kaun|kitne|kitna|se|bhook|mujhe|wala|kar|karo|chalo|naam|aur|ek|koi|kuch)\b/g;
const isEn = (q) => (q.match(EN) || []).length > (q.match(HI) || []).length;
const WAY =
    /\b(way to|how (do|can|to|should) ?(i|we)? ?(get|reach|go)|get to|go to|where('?s| is| are| can i find)|directions?|route|take me|reach|kidhar|kahan|kaise (ja\w*|pah?un?ch\w*|poh?a?un?ch\w*)|jaa?na (hai|h|he|tha|chahta|chahti)|jaycha|le (chalo|chal)|ra+sta|kuthe|pah?un?ch\w*|dhoon?dh\w*)\b/,
  NOTWAY =
    /kahan? (se|rah|reh|ke ho|ki ho)\b|where (are|do) you|do you (live|stay)|where am i|\b(main|mai|hum) (abhi )?(kahan|kidhar)|(kahan|kidhar) (hoon|hain hum|ho\b)|\b(tumhar\w*|aapka|aapke|aapki|tera|teri|your|ghar|home)\b|mi kuthe/,
  EAT =
    /^(bhoo?kh?|bhookh|khana|khane|hungry|food|eat|eating|canteens?|mess|chai|chaha|tea|coffee|maggi|nashta|breakfast|lunch|dinner|snacks?|jevan|samosa|samose|vada|pav|poha|idli|peena|peene|paani|pani|water|pyaas|cutting|juice)$/,
  WANT =
    /\b(bhoo?kh?|hungry|thirsty|pyaas|milega|milegi|milta|milti|chahiye|want|starving|khana hai|khane ko|khana khana|peena|peeni|pina|eat|lagi)\b/,
  STOP = new Set(
    'kidhar kahan kahaan kaha hai h hain he jana jaana jaa jaane ka ki ke ko raasta rasta bata batao bataiye do dijiye mujhe mereko humein tak pe par le chal chalo chaliye bhai bhaiya yaar please plz the a an to is are where wheres whats way kuthe aahe ahe mala jaycha jaychay pahunchu pahunche pahunch paunchu pahunchna main mai me mein se yahan milega milegi milta hoga padega kis taraf side how can should i we get reach go going you tell show take directions direction route of nearest closest sabse paas wala wali kaise jau jaau jaye jaaye jaun kya sir madam didi dada and aur hoon hu want find dhoondh dhundh raha rahi rahe my for number no abhi ab toh koi lagi khana'.split(
      ' ',
    ),
  );
const words = (q) =>
  q
    .replace(/\b(main) (gate|building)\b/g, '$1_$2')
    .replace(/lake side gate/g, 'lake_side_gate')
    .split(' ')
    .filter((w) => w && !STOP.has(w))
    .join(' ')
    .replace(/_/g, ' ');
const cut = (l) => {
    const i = l.search(/ \|\|? /);
    return i < 0 ? [l, ''] : [l.slice(0, i), l.slice(l.indexOf(' ', i + 1) + 1)];
  },
  cap = (s) => s.replace(/^(["“]?)([a-z])/, (q, a, b) => a + b.toUpperCase());
const sex = (s, f, g) => s.replace(/\{([^|{}]*)\|([^|{}]*)\}/g, f ? '$2' : '$1').replace(/\[([^|[\]]*)\|([^|[\]]*)\]/g, g ? '$2' : '$1');
export function makeTalk({ P, cam, life, items, graph, draw, clearRoute, say, now, box, boards = [] }) {
  const $ = (i) => box.querySelector(i),
    near = (x, z, f) => {
      let b = null,
        d = 1e9;
      for (const i of items)
        if (f(i)) {
          const q = hypot(i.x - x, i.z - z);
          if (q < d) {
            d = q;
            b = i;
          }
        }
      return b && { i: b, d };
    };
  let o = null,
    me = null,
    log = [],
    asked = new Set(),
    text = '',
    gloss = '',
    shown = 0,
    busy = null,
    mode = '',
    goal = null,
    ask = null,
    tried = false,
    t = 0,
    lift = 0,
    swing = 0,
    side = 1,
    mean = false,
    auto = false,
    season = null,
    node = null; // where you are in what somebody is telling you (tales.js)
  const used = [];
  try {
    mean = localStorage.getItem('campus-meaning') === '1';
  } catch {}
  const nice = (n) =>
      n
        .replace(/^(Bench|Tum-tum stop): /, '')
        .replace('Nandan Nilekani ', '')
        .replace(/ \(.*\)$/, ''),
    metres = (l) => (l < 950 ? Math.round(l / 10) * 10 + ' m' : (l / 1000).toFixed(1) + ' km');
  const sir = () => /^(p|guard|visitor)$/.test(me.role),
    pupil = (m) => m.role === 'b' || m.role === 'g';
  // ---- who is this? Everybody keeps the same name and story for as long as you play
  const sheet = (p, b) => ({ role: 'real', f: 0, name: p.name, sub: [p.title, p.dept].filter(Boolean).join(', '), p, b, v: DO.p });
  function who(a) {
    if (a.board) return (a.bio ||= { role: 'board', name: a.board.dept, sub: 'Faculty', b: a.board, v: DO.p });
    if (a.bio && (!a.prof || a.bio.role === 'real')) return a.bio;
    if (a.prof) return (a.bio = sheet(a.prof));
    const s = ((a.p.seed || 1) * 7919 + (a.i || 0) * 31) | 0,
      R = rng(s),
      f = a.p.o.f,
      q = (l) => l[(R() * l.length) | 0],
      kid = !!a.g_,
      star = life.crew?.list.includes(a);
    let role = kid ? 'k' : star ? 'star' : a.law ? 'guard' : a.job ? 'staff' : a.who || a.role || (f ? 'g' : 'b');
    if (role === 'q') role = 'p';
    if (role === 'v' || role === 'w') role = 'visitor';
    const m = { role, f, n: a.n, dept: q(DEPTS), town: q(HOMES) },
      v = (m.v = DO[role] || DO.s),
      stud = /^[bgj]$/.test(role),
      tag = a.say && /^@(?:\S*,)?(te|ta|ml|bn|as|mr)[, ]/.exec(a.say[0])?.[1];
    if (stud) {
      // first-years and research scholars live apart, some speak another language at home; friends in one group share it
      const y = [0, 0, 1, 1, 1, 2, 2, 2, 3, 3, 4, 5, 5][(R() * 13) | 0],
        inn = +(/Hostel (\d+)/.exec(a.n || '')?.[1] || 0),
        fits = inn && (f ? [10, 11, 16] : [1, 2, 3, 4, 5, 6, 7, 8, 9, 12, 13, 14, 15, 16, 17, 18]).includes(inn);
      m.y = fits ? (/^1[56]$/.test(inn) ? 0 : /^1[234]$/.test(inn) ? 4 + (R() < 0.5) : y || 1) : y;
      m.year = YEARS[m.y];
      m.hostel = fits ? inn : q(HOSTELS[(f ? 'g' : 'b') + (m.y === 0 ? '0' : m.y > 3 ? 'p' : '')]);
      const u = a.hub ? rng(floor(a.hub[0] * 13 + a.hub[1] * 7) * 31 + 7) : R,
        l = u(),
        w = u();
      m.home =
        tag ||
        (a.say
          ? ''
          : l < 0.16
            ? w < 0.36
              ? 'te'
              : w < 0.62
                ? 'ta'
                : w < 0.79
                  ? 'ml'
                  : w < 0.93 || a.hub
                    ? 'bn'
                    : 'as'
            : l < 0.26
              ? 'mr'
              : '');
      const H = HOME[m.home];
      if (H) {
        m.name = q(f ? H.g : H.b);
        m.town = q(H.at);
        m.en = m.home === 'te';
      }
    } // only Telugu speakers answer in English; the others speak the campus Hindi with a word of their own
    m.name ||= kid
      ? q(KIDS)
      : role === 'guard'
        ? q(f ? GUARDSF : GUARDS)
        : role === 'cook' || role === 'driver'
          ? q(f ? COOKSF : COOKS)
          : q(f ? GIRLS : BOYS);
    if (role === 'p') {
      m.name = 'A professor';
      m.sub = m.dept;
      m.en = !a.say && R() < v.en;
    } else if (star) {
      m.name = ['Tara', 'Kiara', 'Naina', 'Aisha', 'Roohi'][a.i % 5];
      m.sub = v.label;
    } else if (pupil(m)) m.sub = `${m.dept}, ${m.year}, H${m.hostel}`;
    else m.sub = v.label + (role === 'j' ? ', ' + m.dept : /guard|cook/.test(role) && a.n ? ', ' + nice(a.n) : '');
    m.topics = (v.topics || [])
      .map((k) => [k === 'where' ? -1 : R(), k])
      .sort((a, b) => a[0] - b[0])
      .map((e) => e[1]);
    // what this person has going on: up to three tales that fit, on different topics
    const K = [role, 'y' + m.y, f ? 'f' : 'm', m.home || 'hi', m.dept];
    m.tales = {};
    for (const e of TALES.filter((e) => e.fits(K))
      .map((e) => [R(), e])
      .sort((a, b) => a[0] - b[0])
      .slice(0, 9))
      if (!m.tales[e[1].on] && Object.keys(m.tales).length < 3) m.tales[e[1].on] = e[1];
    m.told = {};
    return (a.bio = m);
  }
  const ctx = () => {
    const n = near(P.x, P.z, (i) => i.b || /food|culture|sport|view|gate/.test(i.k || '') || /Corridor/.test(i.n)),
      fd = near(P.x, P.z, (i) => i.c === 'food'),
      h = now().hour,
      name = n && n.d < 75 ? n.i.n : '',
      bench = near(P.x, P.z, (i) => /SOM Well/.test(i.n)),
      pl = bench && bench.d < 14 ? 'the SOM Well' : name;
    return {
      place: pl ? nice(pl) : '',
      lore: pl ? (LORE.find((l) => l[0].test(pl)) || [])[1] : null,
      hour: h,
      rain: now().rain,
      food: fd && { n: nice(fd.i.n), d: fd.d, i: fd.i },
      meet: o?.met || 0,
      hurt: o?.hurts || 0,
      me,
    };
  };
  // ---- which lines fit this moment: the hour, the rain, the week of the year, the place and the person
  const weeks = () => {
    if (season) return season;
    const d = new Date(),
      n = (d.getMonth() + 1) * 100 + d.getDate(),
      r = [],
      w = (a, b, k) => {
        if (a < b ? n >= a && n <= b : n >= a || n <= b) r.push(k);
      };
    w(1115, 220, 'winter');
    w(610, 930, 'monsoon');
    w(101, 510, 'spring');
    w(201, 405, 'paf');
    if (!d.getDay()) r.push('sun');
    if (n >= 720 && n <= 831) r.push('fresh');
    if (n >= 720 && n <= 915) r.push('intern');
    if ((n >= 910 && n <= 925) || (n >= 220 && n <= 305)) r.push('mid');
    if ((n >= 1108 && n <= 1128) || (n >= 415 && n <= 505)) r.push('end');
    if (n >= 1201 && n <= 1215) r.push('place');
    if (n >= 1215 && n <= 1218) r.push('fest');
    return r;
  };
  const KINDS = [
    ['lib', /Library/],
    ['lhc', /Lecture Hall/],
    ['sac', /SAC|Activity Centre|Open Air/],
    ['pool', /Swimming/],
    ['hostel', /Hostel|Tansa/],
    ['lake', /Lake|Boat/],
    ['mb', /Main Building/],
    ['convo', /Convocation/],
    ['gate', /Gate/],
    ['dept', /Engineering|Department|KReSIT|Physics|Chemistry|Mathematics|Bio|CSE/],
  ];
  function tags(m, place) {
    const { hour: h, rain } = now(),
      T = [...weeks()];
    if (h >= 8 && h < 9.5) T.push('h8');
    if (h >= 12 && h < 14.5) T.push('noon');
    if (h >= 17 && h < 20.5) T.push('eve');
    if (h >= 23 || h < 4.5) T.push('late');
    if ((h >= 7.5 && h < 10) || (h >= 12 && h < 14.5) || (h >= 19.5 && h < 22)) T.push('meal');
    T.push(rain ? 'rain' : 'dry');
    for (const [k, r] of KINDS) if (r.test(place || '') || (m?.n && r.test(m.n))) T.push(k);
    if (m) {
      if (m.y === 0) T.push('y0');
      if (m.y === 3) T.push('y3');
      if (m.y === 5) T.push('y5');
      if (m.home === 'mr') T.push('mr');
    }
    return T;
  }
  // a condition before a row or over a group: "8-11", "22-7", "dry,hostel" (all of them), "place/spring" (either), "!fest" (not)
  const COND = /^@(\S+) /,
    one = (c, T, h) => {
      const r = /^([\d.]+)-([\d.]+)$/.exec(c);
      if (r) {
        const a = +r[1],
          b = +r[2];
        return a < b ? h >= a && h < b : h >= a || h < b;
      }
      return c[0] === '!' ? !T.includes(c.slice(1)) : T.includes(c);
    },
    fits = (k, T, h) => k.split(',').every((c) => c.split('/').some((q) => one(q, T, h)));
  const head = (l) => (typeof l === 'string' ? l : l[0]),
    ok = (l, T, h) => {
      const q = COND.exec(head(l));
      return !q || fits(q[1], T, h);
    },
    bare = (l) => (typeof l === 'string' ? l.replace(COND, '') : COND.test(l[0]) ? [l[0].replace(COND, ''), ...l.slice(1)] : l),
    suits = (l, m) => ok(l, tags(m, ctx().place), now().hour);
  function pick(set, m, place) {
    if (Array.isArray(set)) set = { all: set };
    const h = now().hour,
      T = tags(m, place),
      g = (l) => ok(l, T, h),
      c = Object.keys(set)
        .filter((k) => !/^(all|te|ta|ml|bn|as|visit)$/.test(k) && fits(k, T, h))
        .flatMap((k) => (k === 'rain' ? [...set[k], ...set[k]] : set[k]))
        .filter(g),
      a = (set.all || []).filter(g),
      L = c.length && (random() < 0.55 || !a.length) ? c : a.length ? a : set.all || c,
      f = L.filter((l) => !used.includes(l)),
      l = any(f.length ? f : L);
    used.push(l);
    if (used.length > 90) used.shift();
    return bare(l);
  }
  // the lines a place gave its people ("@8-11 ...", "@ta,8-10 ..."): one that fits now, or nothing
  const said = (a, m) => {
    const T = tags(m, ctx().place),
      h = now().hour,
      L = (a.say || [])
        .map((l) => l.replace(/^@(te|ta|ml|bn|as|mr)([, ])/, (q, k, s) => (s === ',' ? '@' : '')))
        .filter((l) => ok(l, T, h));
    if (!L.length) return null;
    const f = L.filter((l) => !used.includes(l)),
      l = any(f.length ? f : L);
    used.push(l);
    return line(bare(l), m, { raw: 1 });
  };
  // a row of voices.js becomes what m says to you: {t: the line, g: what it means}. raw: said exactly as written
  function line(l, m, x = {}) {
    let [a, b] = cut(l.replace(COND, ''));
    const H = HOME[m.home] || {},
      W = { name: m.name, dept: m.dept, year: m.year, hostel: m.hostel, town: m.town, lang: H.l, mdish: H.mean?.dish, ...H, ...x };
    if (b.startsWith('%='))
      b = b
        .match(/%=\w+/g)
        .map((k) => {
          k = k.slice(2);
          return H.mean?.[k] ? `${H[k].replace(/[?!.]$/, '')}: ${H.mean[k]}` : '';
        })
        .filter(Boolean)
        .join(', ');
    else if (m.en && b && !x.raw) {
      a = b;
      b = '';
    }
    const f = (s) => cap(sex(s, m.f, x.to).replace(/%(\w+)/g, (q, k) => W[k] ?? q));
    return { t: f(a), g: f(b) };
  }
  // ---- directions
  function seek(q, strict) {
    q = norm(q);
    const h = q.match(/\b(?:h|hostel)\s*-?\s*(?:number|no)?\s*(\d+)\b/),
      w = words(q);
    if (!h && !w) return null;
    const k = h ? 'hostel ' + h[1] : ALIAS[w] || ALIAS[w.replace(/\b(building|department|dept|jheel|centre|center)\b/g, '').trim()] || w,
      low = (i) => i.n.toLowerCase();
    let L = items.filter((i) =>
      h ? low(i) === k : strict && k === w ? low(i) === k || low(i).replace(/^iit |^the /, '') === k : low(i).includes(k),
    );
    if (L.length)
      return L.sort(NEAREST.test(k) ? (a, b) => hypot(a.x - P.x, a.z - P.z) - hypot(b.x - P.x, b.z - P.z) : (a, b) => b.pr - a.pr)[0];
    if (strict || h) return null;
    const W = k.split(' ').filter((x) => x.length > 2);
    for (const n of [3, 2])
      for (let i = 0; i + n <= W.length; i++) {
        const a = ALIAS[W.slice(i, i + n).join(' ')];
        if (a) return items.find((i) => low(i).includes(a));
      }
    let b = null,
      s = 0;
    const X = W.filter((x) => x.length > 3);
    for (const i of items) {
      const n = low(i),
        c = X.filter((x) => n.includes(x)).length;
      if (c > s || (c === s && c && i.pr > (b?.pr || 0))) {
        s = c;
        b = i;
      }
    }
    if (s && s >= X.length * 0.6) return b;
    for (const x of W) if (ALIAS[x]) return items.find((i) => low(i).includes(ALIAS[x])) || null;
    return null;
  }
  const told = (L, x = {}) => {
      let l = pick(L, me, ctx().place);
      const mr = l.startsWith('~mr '),
        [a, b] = cut(l.replace('~mr ', '')),
        f = (s, g) =>
          cap(
            s
              .replace(/\$(\w)/g, (q, k) => (k === 's' ? GO.side[g][x.s] : (x[k] ?? q)))
              .replace(/([.?!] )([a-z])/g, (q, a, b) => a + b.toUpperCase()),
          ),
        en = f(b, 'en');
      return me.en ? { t: en, g: '' } : { t: f(a, mr ? 'mr' : 'hi'), g: en };
    },
    plus = (a, b) => ({ t: a.t + ' ' + b.t, g: [a.g, b.g].filter(Boolean).join(' ') });
  function guide(i) {
    node = null;
    const r = graph.route(graph.near(P.x, P.z), graph.near(i.x, i.z)),
      n = nice(i.n);
    mode = '';
    if (!r || r.len < 25) {
      speak(told(GO.here, { n }));
      return;
    }
    draw(r);
    goal = i;
    let q = r.P[1] || r.P[0];
    for (const p of r.P)
      if (hypot(p[0] - P.x, p[1] - P.z) > 18) {
        q = p;
        break;
      }
    const a = wrap(atan2(q[0] - P.x, q[1] - P.z) - P.cy),
      s = abs(a) < 0.6 ? 0 : abs(a) > 2.4 ? 3 : a > 0 ? 1 : 2,
      m = max(1, Math.round(r.len / 78));
    o && ((o.point = atan2(q[0] - P.x, q[1] - P.z)), (o.pt = 3));
    const d = told(GO[me.role === 'guard' ? 'guard' : me.role === 'p' ? 'prof' : 'hi'], { n, d: metres(r.len), m, s });
    speak(r.len > 1300 ? plus(d, told(GO.far)) : d);
  }
  // ---- a real professor: the facts as they are on the official page, nothing else
  const SEE = 'Please see the official page.',
    SELECT = 'Some of the professors of this department, from the official pages. Tap a name.',
    list = (h, l) => {
      if (!l?.length) return SEE;
      let s = h + ': ';
      const sep = h === 'Courses' ? '; ' : ', ';
      for (let i = 0; i < l.length; i++) {
        if (i && s.length + l[i].length > 240) return s + ' and more on the official page.';
        s += (i ? sep : '') + l[i];
      }
      return s + '.';
    };
  const card = (q) => {
    const p = me.p;
    return /research|area|\bwork|kaam|field|interest|special/.test(q)
      ? list('Research', p.areas)
      : /course|teach|padha|class|subject/.test(q)
        ? list('Courses', p.courses)
        : /dep(t|artment)|branch|office/.test(q) && p.dept
          ? `Department: ${p.dept}.`
          : /name|naam|\bwho\b|kaun|title|^(hi|hello|hey|namaste)\b/.test(q)
            ? `${p.name}. ${me.sub}.`
            : SEE;
  };
  const whole = (p) =>
    [p.areas?.length ? list('Research', p.areas) : '', p.courses?.length ? list('Courses', p.courses) : ''].filter(Boolean).join('\n') ||
    SEE;
  const page = () => {
    const p = me.p,
      u = String(p.source || p.url || '');
    return /^https?:\/\//.test(u) ? u : '';
  };
  // ---- the panel
  const gl = document.createElement('p');
  gl.className = 'gl';
  $('p').after(gl);
  function speak(s) {
    if (typeof s === 'string') s = { t: s, g: '' };
    text = s.t;
    gloss = s.g || '';
    shown = mobile ? text.length : 0;
    log.push({ role: 'assistant', content: text });
    show();
  }
  const pool = () => {
    if (me.role === 'real')
      return [
        ['areas', 'Research', 'areas'],
        ['courses', 'Courses', 'courses'],
        ['dept', 'Department', 'dept'],
      ]
        .filter(([k, , f]) => me.p[f]?.length && !asked.has(k))
        .map(([id, q]) => ({ id, q }));
    const c = ctx(),
      T = tags(me, c.place),
      hot = {
        rain: ['rain'],
        late: ['sleep', 'eat'],
        noon: ['mess'],
        h8: ['attend'],
        place: ['intern'],
        intern: ['intern'],
        end: ['klass'],
        mid: ['klass'],
      },
      H = T.flatMap((k) => hot[k] || []),
      L = me.topics.filter((k) => !asked.has(k) && (k !== 'where' || (c.lore && log.length < 4))),
      n = (((o.met || 1) - 1) * 3) % max(1, L.length),
      r = L.includes('where') ? ['where'] : [];
    const tale = Object.keys(me.tales || {}).find((k) => !me.told[k] && !asked.has(k)),
      h = L.find((k) => H.includes(k) && !r.includes(k));
    if (tale) r.push(tale);
    if (h && asked.size % 2 === 0 && !r.includes(h)) r.push(h);
    for (let i = 0; i < L.length && r.length < 3; i++) {
      const k = L[(i + n) % L.length];
      if (!r.includes(k)) r.push(k);
    }
    return (r.length ? r : me.topics.slice(0, 3)).map((k) => me.v.ask?.[k] || ASK[k]);
  };
  function show() {
    box.hidden = false;
    const real = me.role === 'real',
      list_ = me.role === 'board';
    $('b').textContent = me.name;
    $('small').textContent = me.sub || '';
    const u = $('div');
    u.innerHTML = '';
    const c = list_
      ? me.b.people.map((p) => [
          p.name,
          '',
          () => {
            const b = me.b;
            me = sheet(p, b);
            speak(whole(p));
          },
        ])
      : me.b
        ? [
            [
              'Back to the list',
              '',
              () => {
                me = who(o);
                speak(SELECT);
              },
            ],
          ]
        : mode === 'way'
          ? [
              ...new Set([
                ctx().food?.i,
                ...['Central Library', 'Nandan Nilekani Main Building', 'IIT Main Gate', 'Lecture Hall Complex 1 & 2', 'KReSIT'].map((n) =>
                  items.find((i) => i.n === n),
                ),
              ]),
            ]
              .filter((i) => i && hypot(i.x - P.x, i.z - P.z) > 70)
              .slice(0, 3)
              .map((i) => [
                nice(i.n),
                '',
                () => {
                  log.push({ role: 'user', content: i.n });
                  guide(i);
                },
              ])
          : node
            ? [
                ...node.r.map((r) => [...cut(fill(r.q)), () => step(r)]),
                [
                  'Kuch aur poochhna tha',
                  'I wanted to ask something else',
                  () => {
                    node = null;
                    show();
                  },
                ],
              ]
            : pool().map((q) => {
                const [a, b] = cut(sex(q.q, P.f, me.f));
                return [a, b, () => put(q, a)];
              });
    c.forEach(([l, g, f], i) => {
      const b = document.createElement('button');
      b.className = 'btn';
      if (!mobile) {
        const k = document.createElement('kbd');
        k.textContent = i + 1;
        b.append(k);
      }
      b.append(l);
      if (mean && g) {
        const e = document.createElement('i');
        e.textContent = g;
        b.append(e);
      }
      b.onclick = () => {
        if (!busy) f();
      };
      u.append(b);
    });
    $('form').style.display = me.b ? 'none' : '';
    $('input').placeholder = real
      ? 'Ask about research or courses'
      : mode === 'way'
        ? 'Jagah ka naam, jaise H12 ya SAC'
        : me.role === 'k'
          ? 'Hi bolo'
          : ask && me.role !== 'p'
            ? `${me.name.split(' ')[0]} se kuch bhi poochho`
            : 'Kuch bhi likho, Hindi ya English';
    foot();
    paint();
  }
  // under the line: what it means, or, for a real professor, where the facts come from
  function foot() {
    gl.textContent = '';
    if (me.role === 'board') {
      gl.hidden = true;
      return;
    }
    if (me.role === 'real') {
      gl.append(
        me.b
          ? 'Facts from the IITB site. '
          : 'Real professor. Facts from the IITB site, words are not theirs. The figure is not a likeness. ',
      );
      const u = page();
      if (u) {
        const a = document.createElement('a');
        a.href = u;
        a.target = '_blank';
        a.rel = 'noopener noreferrer';
        a.textContent = /(^|\.)iitb\.ac\.in$/.test(new URL(u).hostname) ? 'Official page' : new URL(u).hostname;
        gl.append(a);
      }
      gl.hidden = false;
      return;
    }
    gl.hidden = !gloss;
    if (!gloss) return;
    const b = document.createElement('button');
    b.type = 'button';
    b.textContent = 'Meaning';
    b.setAttribute('aria-pressed', mean);
    b.title = 'Show every line in English too';
    b.onclick = () => {
      setMean(!mean);
      auto = false;
      show();
    };
    gl.append(b);
    if (mean || auto) {
      const s = document.createElement('span');
      s.lang = 'en';
      s.textContent = gloss;
      gl.append(s);
    }
  }
  const setMean = (v) => {
    mean = v;
    try {
      localStorage.setItem('campus-meaning', v ? '1' : '0');
    } catch {}
  };
  const paint = () => {
    $('p').textContent = busy && !text ? '…' : text.slice(0, shown | 0);
  };
  // ---- answers from the script
  const own = (m) => pupil(m) && /^(ta|ml|bn|as)$/.test(m.home),
    lines = (k) => (me.en && pupil(me) && ENG[k]) || (own(me) && random() < 0.6 && MIX[k]) || me.v[k] || STUDENT[k],
    from = (set, x) => line(pick(set, me, ctx().place), me, x);
  // one line of a tale; its replies become the buttons
  function tell(e, k) {
    const n = e.N[k];
    node = n.r.length ? { e, r: n.r } : null;
    me.told[e.on] = { e, k, t };
    return line(n.t, me);
  }
  const step = (r) => {
    log.push({ role: 'user', content: cut(fill(r.q))[0] });
    speak(tell(node.e, r.to));
  };
  const fill = (q) => sex(q, P.f, me.f).replace(/%dept/g, me.dept);
  // typed while somebody is telling you something: "phir?" goes on, and words from one of the replies choose it
  const follow = (q) => {
    if (!node) return null;
    if (/^(haan?|yes|yeah|ok(ay)?|accha|achha|hmm+|phir|then|and|aur|kyun?|why|how|kaise|really|sach)( kya| so)?$/.test(q))
      return node.r[0];
    const w = q.split(' ').filter((x) => x.length > 3 && !STOP.has(x)),
      s = node.r.map((r) => w.filter((x) => norm(fill(r.q)).split(/[ |]+/).includes(x)).length),
      b = max(...s);
    return b && b >= w.length / 2 ? node.r[s.indexOf(b)] : null;
  };
  function reply(id, q = '') {
    const first = !asked.has(id);
    asked.add(id);
    node = null;
    if (me.tales?.[id] && !me.told[id]) return tell(me.tales[id], '1');
    const c = ctx(),
      A = me.v.a || {};
    if (id === 'where') return from(c.lore || (c.place ? GO.lost : GO.mid), { place: c.place });
    if (id === 'eat') {
      if (!c.food) return line(any(GO.mess), me);
      const x = { food: c.food.n, m: metres(c.food.d) };
      if (c.food.d < 30) return line(any(GO.near), me, x);
      if (c.food.d > 40) {
        const r = graph.route(graph.near(P.x, P.z), graph.near(c.food.i.x, c.food.i.z));
        if (r) {
          draw(r);
          goal = c.food.i;
        }
      }
      return from((me.en && pupil(me) && ENG.a.eat) || A.eat || STUDENT.a.eat, x);
    }
    if (id === 'way') {
      mode = 'way';
      return line(any(sir() ? GO.wayp : GO.way), me);
    }
    if (id === 'study' && STUDENT.a[me.dept] && random() < 0.65) return from(STUDENT.a[me.dept]);
    const set =
      me.en && pupil(me) && ENG.a[id] && random() < 0.65
        ? ENG.a[id]
        : own(me) && MIX.a[id] && random() < 0.5
          ? MIX.a[id]
          : A[id] || STUDENT.a[id] || lines('other');
    // what something is comes first; a word you typed (bandar, leopard ...) finds the line about it
    if (first && /^(paf|gc|moodi|cycle)$/.test(id) && set.all) return line(set.all.find((l) => suits(l, me)) || set.all[0], me);
    const w = q.split(' ').filter((x) => x.length > 4 && !STOP.has(x)),
      hit = w.length && set.all?.filter((l) => suits(l, me) && w.some((x) => l.toLowerCase().includes(x)));
    return hit?.length ? from(hit) : from(set);
  }
  function put(q, l) {
    auto = false;
    log.push({ role: 'user', content: l });
    if (me.role === 'real') {
      asked.add(q.id);
      speak(card(q.id === 'areas' ? 'research' : q.id === 'courses' ? 'course' : 'dept'));
      return;
    }
    mode = '';
    speak(reply(q.id));
    if (q.id === 'way') $('input').focus({ preventScroll: true });
  }
  const clock = () => {
    const h = now().hour,
      H = floor(h),
      x = `${H % 12 || 12}:${String(floor((h % 1) * 60)).padStart(2, '0')}`,
      early = h > 7.9 && h < 8.6;
    return line(
      `${H < 5 ? 'Raat' : H < 12 ? 'Subah' : H < 17 ? 'Dopahar' : H < 20 ? 'Shaam' : 'Raat'} ke ${x} ho rahe hain.${early ? ' 8:30 ki class hai kya?' : H < 5 ? '' : ''} | It is ${x} ${H < 12 ? 'in the morning' : H < 17 ? 'in the afternoon' : H < 20 ? 'in the evening' : 'at night'}.${early ? ' Do you have an 8:30?' : H < 5 ? '' : ''}`,
      me,
    );
  };
  // ragging, a dark mood and hurtful names are never a joke and never go to the model
  const FIRST = [
    [
      /suicid|kill my ?self|end my life|want to die|mar ja(u|oon|un|na)\b|marna chaht|jeena nahi|jeene ka (man|mann) nahi|self.?harm/,
      'crisis',
    ],
    [/ragging|bully/, 'rag'],
    [/toilet|washroom|bathroom|\bloo\b|restroom|susu/, 'loo'],
    [/\bgul?ti?\b|\bgultis?\b|\bmallus?\b|\bchinki\b|\bbongs?\b|\bmadrasis?\b/, 'nick'],
    [
      /(speak|talk|answer|reply|bolo|in) (in )?(only )?english|english (please|plz|mein|me\b)|(hindi|hinglish) (nahi|nhi|nahin|samajh nahi) ?(aa?ti|aa?ta|samajh)?|(don'?t|do not|cannot|can'?t) (know|speak|understand) hindi|no hindi|translate/,
      'gloss',
    ],
  ];
  const SMALL = [
    [/your name|who are you|\bnaam\b|kaun ho|\bnaav\b/, () => (me.role === 'p' ? SM.nameprof : SM.name)],
    [
      /how are you|kaise ho|kaisi ho|kaise hain aap|kya haal|^(aur |sab )?kais[aei] (hai|ho|chal)|how.?s it going|wass?up|kasa aahes|kashi aahes|kya scene|sab (theek|badhiya)/,
      'how',
    ],
    [/thank|thanks|shukriya|dhanya?va+d|\bthx\b/, 'thanks'],
    [
      /\bsorry\b|\bmaaf\b/,
      () => {
        const h = o.hurts;
        o.hurts = 0;
        return h ? SM.sorry1 : SM.sorry0;
      },
    ],
    [/\b(what|kya).*\btime\b(?! ?pass)|\btime kya|o.?clock|kitne baje|\bkiti vajle/, clock],
    [/\bjoke|chutkul|funny|hasa(o|do)/, 'joke'],
    [/love you|pyaar|shaadi|marry|date me|girlfriend|boyfriend|\bcute\b|single ho|sexy/, 'love'],
    [/stupid|idiot|shut up|hate you|\bfool\b|ugly|pagal|bewakoof|bewkoof|gadh[ae]|chup (kar|raho|be)|kamin|saal[ae]\b/, 'rude'],
    [/are you (real|human|an? (ai|bot|robot))|chatgpt|claude|\bai ho\b|robot ho|asli ho|insaan ho/, 'ai'],
    [/marathi/, 'marathi'],
    [
      /depress|akela|akeli|lonely|\bsad\b|\bupset\b|udaas|rona aa|homesick|(ghar|mummy|home) ki yaad|stress|anxious|tension ho|pareshaan/,
      'low',
    ],
    [/wi.?fi|password|internet/, 'wifi'],
    [/kya kar rah[ei]|what are you doing|busy ho|kya chal raha/, 'busy'],
    [/weather|mausam|baarish|barish|\brain|\bhot\b|garmi|humid|monsoon|paus\b/, () => (now().rain ? SM.wet : SM.dry), 1],
    [
      /^(hi+|hey+|hello+|namaste|namaskar|yo|sup|vanakkam|namaskaram|nomoshkar|oye|arre|suno|suniye|excuse me|good (morning|evening|afternoon))\b/,
      () => lines('greet'),
      1,
    ],
    [
      /\b(bye|see you|alvida|chalta hoon|chalti hoon|tata|good night|chalo phir|phir milte)\b/,
      () => {
        setTimeout(close, 2200);
        return lines('bye');
      },
      1,
    ],
    [/^(haan?|yes|yeah|ok(ay)?|theek hai|accha|achha|hmm+|sahi)$/, 'yes', 1],
    [/^(nahi|no|nope|nah)$/, 'no', 1],
  ];
  const ORDER = [
    'where',
    'mess',
    'intern',
    'paf',
    'gc',
    'moodi',
    'lingo',
    'attend',
    'tumtum',
    'cycle',
    'sleep',
    'home',
    'hostel',
    'study',
    'animal',
    'secret',
    'tip',
    'fun',
    'prof',
    'plan',
    'rain',
    'klass',
    'eat',
  ];
  const small = (q, late) => {
    const s = SMALL.find((e) => !!e[2] === late && e[0].test(q));
    if (!s) return null;
    const v = typeof s[1] === 'function' ? s[1]() : SM[s[1]];
    return v.t !== undefined ? v : from(v);
  };
  const topic = (q) => {
    const w = /(?:matlab|meaning)[^a-z]*(?:of|kya)?\s+([a-z]+)$|\b([a-z]+)["']? (?:ka )?(?:matlab|mean)/.exec(q),
      k = w && (w[1] || w[2]);
    if (k) {
      const l = STUDENT.a.lingo.all.find((l) => new RegExp('^"' + esc(k) + '\\b', 'i').test(l));
      if (l) return line(l, me);
    }
    const mine = me.v.ask || {};
    for (const id in mine) if (id !== 'way' && mine[id].k.test(q)) return reply(id, q);
    for (const id of ORDER)
      if ((pupil(me) || me.role === 'j' || me.v.topics.includes(id) || id === 'where' || id === 'eat') && ASK[id].k.test(q))
        return reply(id, q);
    return null;
  };
  const script = (q) => small(q, false) || topic(q) || small(q, true) || from(lines('other'));
  // what you type: places are looked up on the map, the rest is answered in character
  async function typed(q) {
    q = q.trim().slice(0, 300);
    if (!q || busy || !o) return;
    const n = norm(q);
    auto = isEn(n);
    log.push({ role: 'user', content: q });
    if (me.role === 'real') {
      speak(card(n));
      return;
    }
    const s = FIRST.find((e) => e[0].test(n));
    if (s) {
      if (s[1] === 'gloss') setMean(true);
      else node = null;
      mode = '';
      speak(from(SM[s[1]]));
      return;
    }
    const on = follow(n);
    if (on) {
      log.pop();
      step(on);
      return;
    }
    const w = (WAY.test(n) || mode === 'way') && !NOTWAY.test(n),
      k = words(n),
      dish = n.split(' ').some((x) => EAT.test(x)),
      only = dish && k.split(' ').every((x) => !x || EAT.test(x) || WANT.test(x));
    if (only && (w || WANT.test(n))) {
      mode = '';
      speak(reply(me.role === 'cook' ? 'good' : 'eat'));
      return;
    }
    const i =
      (w && !only && seek(n)) ||
      (n.length < 26 && !/^(well|school|market|ground|print|bus|cricket|football|gym|meta|admin)$/.test(n) && seek(n, true));
    if (i) {
      guide(i);
      return;
    }
    if ((w && !ask) || mode === 'way') {
      const a = small(n, false) || topic(n);
      if (a && !WAY.test(n)) {
        mode = '';
        speak(a);
        return;
      }
      mode = 'way';
      speak(line(any(sir() ? (k ? GO.nonep : GO.wayp) : k ? GO.none : GO.way), me));
      return;
    }
    if (ASK.where.k.test(n)) {
      speak(reply('where'));
      return;
    }
    if (!ask || me.role === 'k') {
      speak(script(n));
      return;
    }
    const c = ctx(),
      b = (busy = new AbortController()),
      him = o,
      H = HOME[me.home];
    text = '';
    gloss = '';
    shown = 0;
    show();
    const bg =
      `You play one character in a walking game set on the IIT Bombay campus ("insti") in Powai, Mumbai. You are ${me.name}, ${me.f ? 'a woman' : 'a man'} (${me.sub}). ${me.role === 'guard' ? 'A calm, kind campus watchman who says "aap" and "ji" and drops in a little Marathi.' : me.role === 'p' ? 'A thoughtful, fair, invented professor who says "aap".' : me.role === 'cook' ? 'A friendly, busy canteen worker.' : me.role === 'star' ? 'A cheerful performer visiting for the Mood Indigo festival.' : 'An ordinary, friendly student.'} Right now: near ${c.place || 'the middle of campus'}, ${floor(c.hour)}:00 hours${c.rain ? ', monsoon rain' : ''}. ${c.lore ? 'About this place: ' + c.lore.map((l) => cut(l)[1]).join(' ') : ''} ${c.food ? `Nearest food: ${c.food.n}, ${metres(c.food.d)}.` : ''} ${him.hurts ? `The visitor punched you ${him.hurts} time(s) earlier in the game; you are still a little annoyed.` : ''} You have met them ${him.met} time(s).
How you talk: ${me.en ? (H ? `your home language is ${H.l}; you answer in warm, natural, simple English with now and then a ${H.l} word such as "${H.ok}" or "${H.good}". Your language is never the joke.` : 'you answer in plain, courteous English.') : `the Hinglish people really speak on this campus, in Roman letters, never Devanagari: everyday Hindi grammar with the usual English words left in it, "yaar", "matlab", and a little insti slang where it fits (junta, arbit, enthu, lukkha, fundae, scope, tut, wing, freshie, thirdie). Use the ${me.f ? 'feminine' : 'masculine'} verb forms for yourself; you do not know whether the visitor is a man or a woman, so say things that fit both.${me.home === 'mr' ? ' You are Marathi and slip in a short Marathi phrase now and then.' : H ? ` At home you speak ${H.l}; a short ${H.l} word such as "${H.ok}" slips in now and then. Your language is never the joke.` : ''} Also when the visitor writes in English you answer in this Hinglish; only if they say that they do not follow Hindi, use simple English.`} If they write in Marathi, Tamil, Telugu, Bengali or another Indian language, answer in that language, in the letters they used.
Reply to the visitor's last message in character, one to three short sentences, under 40 words, no lists, no emoji, no stage directions. If the reply is not in English, add one more line that starts with "EN: " and gives its meaning in simple English. Never name real people. Do not invent official facts, dates, rules or phone numbers; if unsure, say that you do not know. Sound like a real person in the middle of an ordinary day: plain words, concrete details, no punchlines, no wise sayings, not eager to be funny. Now and then ask something back. Keep it clean and kind: no swear words, nothing about caste, religion or region, and never a nickname for people from a state or language, also not if the visitor uses one; turn flirting or abuse aside calmly. If they sound truly low, drop the jokes, be kind, and point them to friends, family or the campus Student Wellness Centre. For directions tell them to type for example "H12 kidhar hai" so that the map can draw the route. ${
        Object.values(me.tales || {}).length
          ? 'What is going on in your life, share it when it fits: ' +
            Object.values(me.tales)
              .map((e) => cut(line(e.N[1].t, { ...me, en: false }).g)[0])
              .join(' ') +
            ' '
          : ''
      }If they sincerely ask whether you are an AI, say you are a character in this map voiced by Claude.\n\nConversation so far:\n` +
      log
        .slice(-9)
        .map((l) => (l.role === 'user' ? 'Visitor: ' : me.name + ': ') + l.content)
        .join('\n');
    const half = (s) => {
        const [a, g = ''] = String(s || '').split(/\s*\n?\s*\bEN:\s*/);
        return {
          t: a
            .replace(/\n+\s*E?N?$/, '')
            .trim()
            .slice(0, 420),
          g: g.trim().slice(0, 420),
        };
      },
      T = setTimeout(() => b.abort(), 16000);
    try {
      const r = await ask(bg, {
        signal: b.signal,
        cache: false,
        onText: (e) => {
          if (busy === b && o === him && !/^Thinking/.test(e.text)) {
            text = half(e.text).t;
            shown = text.length;
            paint();
          }
        },
      });
      if (busy !== b || o !== him) return;
      busy = null;
      const h = half(r.text);
      speak(h.t ? h : script(n));
      shown = text.length;
      paint();
    } catch (e) {
      if (busy === b) busy = null;
      if (e?.code === 'not_granted') ask = null;
      if (o === him) speak(script(n));
    } finally {
      clearTimeout(T);
    }
  }
  // ---- the notice boards of the departments: read from the front, like a person you walk up to
  const signs = boards.map((b) => ({ board: b, i: 0, g: { visible: true, position: { x: b.x, y: b.y, z: b.z } } }));
  const nearest = () => {
    const a = reachable(),
      d = a ? hypot(a.g.position.x - P.x, a.g.position.z - P.z) : 9;
    if (P.on || P.wet || P.tree || P.air || P.ko || P.fight?.busy || !P.g.visible) return a;
    for (const s of signs) {
      const b = s.board,
        x = P.x - b.x,
        z = P.z - b.z,
        q = hypot(x, z);
      if (q > 2.7 || q > d || x * b.nx + z * b.nz < 0.2 || abs(b.y - P.y) > 1.3) continue;
      if (abs(wrap(atan2(-x, -z) - (P.fp || P.v < 0.5 ? P.cy : P.yaw))) < 1.2) return s;
    }
    return a;
  };
  // ---- start and stop
  const reachable = () => {
    if (P.on || P.wet || P.tree || P.air || P.ko || P.fight?.busy || !P.g.visible) return null;
    let b = null,
      s = 1e9;
    const f = P.fp || P.v < 0.5 ? P.cy : P.yaw,
      see = (a) => {
        if (!a.p || a.f || a.cyc || a.sc || a.rush > 0 || !a.g.visible) return;
        const g = a.g.position,
          d = hypot(g.x - P.x, g.z - P.z);
        if (d > 2.5 || abs(g.y - P.y) > 1.2) return;
        const q = abs(wrap(atan2(g.x - P.x, g.z - P.z) - f));
        if (q > 1.15) return;
        const e = d + q * 0.8;
        if (e < s) {
          s = e;
          b = a;
        }
      };
    for (const a of life.agents) see(a);
    for (const a of life.folk?.list || []) see(a);
    for (const a of life.folk?.kids || []) see(a);
    for (const a of life.crew?.list || []) see(a);
    return b;
  };
  // a tale you heard to its end a while ago has moved on since
  const later = () => Object.values(me.told || {}).find((h) => h.k !== '~' && h.e.N['~'] && !h.e.N[h.k].r.length && t - h.t > 150)?.e;
  function open(a) {
    o = a;
    me = who(a);
    log = [];
    asked = new Set();
    node = null;
    mode = '';
    busy = null;
    auto = false;
    a.met = (a.met || 0) + 1;
    a.wave = 0;
    if (!tried) {
      tried = true;
      window.claude?.use?.('sample').then(
        (f) => {
          ask = f || null;
          if (o && f) show();
        },
        () => {},
      );
    }
    {
      const g = a.g.position,
        q = atan2(g.x - P.x, g.z - P.z),
        s = wrap(P.cy - q);
      side = abs(s) > 0.12 ? Math.sign(s) : random() < 0.5 ? 1 : -1;
      swing = 0.9;
    }
    speak(
      me.role === 'board'
        ? SELECT
        : me.role === 'real'
          ? `${me.name}. ${me.sub}.`
          : a.hurts
            ? from(lines('hurt'))
            : a.met > 1 && later()
              ? tell(later(), '~')
              : a.met > 1 && random() < 0.7
                ? from(lines('again'))
                : (a.say && random() < 0.75 && said(a, me)) || from(lines('greet')),
    );
  }
  function close(quiet) {
    if (!o) return;
    const a = o;
    o = null;
    busy?.abort();
    busy = null;
    box.hidden = true;
    a.tk = 0;
    if (a.path !== undefined && !a.f) {
      a.wait = min(a.wait || 0, 0.5);
      a.gawk = null;
    }
    if (a.stare) a.stare.t = 0.4;
    if (box.contains(document.activeElement)) document.activeElement.blur();
  }
  $('.x').onclick = () => close();
  $('form').onsubmit = (e) => {
    e.preventDefault();
    const i = $('input'),
      q = i.value;
    i.value = '';
    typed(q);
  };
  // ---- bubbles: what people mutter when you pass, and what friends tell each other
  const bub = [0, 1].map(() => {
    const d = document.createElement('div');
    d.className = 'says';
    d.hidden = true;
    box.parentNode.insertBefore(d, box);
    return { d, a: null, t: 0 };
  });
  let quiet = 4,
    scene = null;
  const pop = (a, s, ms) => {
    const b = bub.find((b) => !b.a || b.a === a) || bub[0];
    b.a = a;
    b.t = ms + (mean && s.g ? 1.2 : 0);
    b.d.textContent = s.t;
    if (mean && s.g) {
      const e = document.createElement('small');
      e.lang = 'en';
      e.textContent = s.g;
      b.d.append(e);
    }
  };
  const clearTo = (a, b) => {
    for (let k = 1; k < 9; k++) {
      const t = k / 9;
      if (sightAt(a.x + (b.x - a.x) * t, a.y + (b.y - a.y) * t, a.z + (b.z - a.z) * t)) return false;
    }
    return true;
  };
  // friends talk in turns; a professor among them turns it into a talk between teacher and students. Real professors are left in peace
  function gossip(l) {
    const M = l.map(who);
    if (M.some((m) => m.role === 'real')) return null;
    if (M.every((m) => m.role === 'visitor'))
      return {
        l,
        i: 0,
        t: 0.2,
        s: pick(CHATTER.visit, null).map((r, i) => ({ a: l[i % l.length], ...line(r, M[i % l.length], { to: M[(i + 1) % l.length].f }) })),
      };
    const p = M.findIndex((m) => m.role === 'p'),
      pl = ctx().place;
    if (p >= 0) {
      const s = l.filter((a, i) => i !== p && M[i].role !== 'p');
      return s.length
        ? {
            l: [...s, l[p]],
            i: 0,
            t: 0.2,
            s: pick(CORRIDOR.all, null).map((r, i) => {
              const mine = r[0] === 'p',
                a = mine ? l[p] : s[(i >> 1) % s.length];
              return { a, ...line(r.slice(2), { ...who(a), en: false }, { to: mine ? 0 : M[p].f }) };
            }),
          }
        : null;
    }
    const h = M.every((m) => m.home === M[0].home) ? M[0].home : '',
      own = CHATTER[h],
      mix = own && random() < (h === 'mr' ? 0.5 : 0.75),
      L = pick(mix ? own : CHATTER, mix ? null : M[0], pl);
    return {
      l,
      i: 0,
      t: 0.2,
      s: L.map((r, i) => ({ a: l[i % l.length], ...line(r, M[i % l.length], { to: M[(i + 1) % l.length].f, raw: mix }) })),
    };
  }
  function mutter(dt) {
    quiet -= dt;
    if (scene) {
      scene.t -= dt;
      if (o || scene.l.some((a) => a.f || !a.g.visible || hypot(a.g.position.x - P.x, a.g.position.z - P.z) > 8.5)) scene = null;
      else if (scene.t < 0) {
        if (scene.i >= scene.s.length) scene = null;
        else {
          const s = scene.s[scene.i++],
            n = s.t.length * 0.045 + (mean && s.g ? 1.2 : 0);
          pop(s.a, s, 1.5 + s.t.length * 0.045);
          scene.t = 1.7 + n;
        }
      }
      if (!scene) quiet = 9 + random() * 8;
      return;
    }
    if (quiet > 0 || o) return;
    quiet = 0.6;
    const F = life.folk?.list || [],
      f = P.cy,
      inView = (a) => {
        const g = a.g.position,
          d = hypot(g.x - P.x, g.z - P.z);
        return d < 6.5 && abs(g.y - P.y) < 1.5 && abs(wrap(atan2(g.x - P.x, g.z - P.z) - f)) < 1 ? d : 0;
      };
    const h = F.find((a) => a.hub && a.p && !a.f && a.g.visible && inView(a));
    if (h) {
      const l = F.filter((a) => a.hub === h.hub || (a.hub && hypot(a.hub[0] - h.hub[0], a.hub[1] - h.hub[1]) < 0.2))
        .filter((a) => a.p)
        .sort((a, b) => a.turn - b.turn);
      if (l.length > 1 && (scene = gossip(l))) return;
    }
    for (const a of random() < 0.5 ? life.agents : F) {
      if (!a.p || a.f || a.cyc || a.sc || a.prof || !a.g.visible || a.said > t) continue;
      const d = inView(a);
      if (!d || d > 4.5) continue;
      a.said = t + 60;
      const m = who(a),
        s =
          (a.say && random() < 0.6 && said(a, m)) ||
          line(pick(m.en && pupil(m) ? PASS.en : own(m) && random() < 0.3 ? MIX.pass : PASS[m.role] || PASS.s, m, ctx().place), m);
      pop(a, s, 2.8);
      quiet = 7 + random() * 9;
      return;
    }
  }
  const T = {
    get on() {
      return !!o;
    },
    get who() {
      return o;
    },
    get goal() {
      return goal;
    },
    reachable,
    open,
    close,
    typed,
    who,
    seek,
    guide,
    // for tests: the state of the panel, the pools, and a week of the year to play (['end'], ['place'] ...)
    get boards() {
      return boards;
    },
    get text() {
      return text;
    },
    get gloss() {
      return gloss;
    },
    get mean() {
      return mean;
    },
    set mean(v) {
      setMean(v);
      if (o) show();
    },
    set season(v) {
      season = v;
    },
    gossip,
    line,
    pick,
    script: (q) => script(norm(q)),
    reply,
    TALES,
    pop,
    offer() {
      if (o)
        return { t: me.role === 'real' ? 'Close' : `Bye, ${me.role === 'p' ? 'Professor' : me.name.split(' ')[0]}`, go: () => close() };
      const a = nearest();
      if (!a) return null;
      const m = who(a);
      if (a.board) return { t: 'Read the faculty board', go: () => open(a), d: hypot(a.board.x - P.x, a.board.z - P.z) };
      return {
        t:
          m.role === 'real'
            ? `About ${m.name}`
            : `Talk to ${m.role === 'driver' ? 'the driver' : m.role === 'visitor' ? 'the visitor' : m.role === 'p' ? 'the professor' : m.role === 'guard' ? 'the watchman' : a.met ? m.name.split(' ')[0] : m.role === 'k' ? (m.f ? 'her' : 'him') : m.role === 'j' ? 'the runner' : m.role === 'star' ? m.name : 'this student'}`,
        go: () => open(a),
        d: hypot(a.g.position.x - P.x, a.g.position.z - P.z),
      };
    },
    key(n) {
      const b = box.querySelectorAll('div button')[n - 1];
      if (o && b) {
        b.click();
        return true;
      }
      return false;
    },
    hurt(a) {
      a.hurts = (a.hurts || 0) + 1;
      if (o === a) close();
    },
    tick(dt) {
      t += dt;
      // the picture slides up a little so that both of you stand above the panel
      const up = o ? 1 : 0;
      if (lift !== up) {
        lift += (up - lift) * min(1, dt * 6);
        if (abs(lift - up) < 0.004) lift = up;
        const w = innerWidth,
          h = innerHeight;
        lift ? cam.setViewOffset(w, h, 0, h * lift * (mobile ? 0.17 : 0.13), w, h) : cam.clearViewOffset();
      } else if (lift && cam.view && (cam.view.fullWidth !== innerWidth || cam.view.fullHeight !== innerHeight)) lift = 0.99;
      if (goal && hypot(goal.x - P.x, goal.z - P.z) < (goal.b ? Math.sqrt(goal.b.a) * 0.6 + 14 : 14)) {
        say(`<strong>Pahunch gaye!</strong>${nice(goal.n)}. You are here.`);
        goal = null;
        clearRoute();
      }
      if (o) {
        const g = o.g.position,
          d = hypot(g.x - P.x, g.z - P.z);
        if (d > 4.4 || o.f || P.on || P.wet || P.tree || P.ko || !P.g.visible || P.fight?.busy) close();
        else {
          if (o.path !== undefined) {
            o.wait = max(o.wait || 0, 0.5);
            o.gawk = P;
          } else if (!o.g_) o.stare = { x: P.x, z: P.z, t: 0.6 };
          const talking = shown < text.length || busy;
          o.tk = (o.tk || 0) + ((talking ? 1 : 0.12) - (o.tk || 0)) * min(1, dt * 4);
          if (shown < text.length && !busy) {
            shown = min(text.length, shown + dt * 52);
            paint();
          }
          if (swing > 0 && P.v < 0.4) {
            swing -= dt;
            const q = atan2(g.x - P.x, g.z - P.z) + (P.fp ? 0 : 0.62 * side);
            P.cy += wrap(q - P.cy) * min(1, dt * 6);
            P.free = performance.now() + 1500;
          }
          if (P.v < 0.2 && !P.fp) {
            const y = wrap(atan2(g.x - P.x, g.z - P.z) - P.yaw);
            P.yaw += y * min(1, dt * 5);
          }
        }
      }
      mutter(dt);
      for (const b of bub) {
        if (!b.a) continue;
        b.t -= dt;
        const a = b.a,
          g = a.g.position;
        V.set(g.x, g.y + 1.86 * (a.p?.g.scale.x || 1), g.z);
        const s = clearTo(cam.position, V);
        V.project(cam);
        if (b.t < 0 || a.f || o || V.z > 1 || abs(V.x) > 1.05 || abs(V.y) > 1 || !s) {
          b.d.hidden = true;
          if (b.t < 0 || a.f || o) b.a = null;
          continue;
        }
        b.d.hidden = false;
        b.d.style.transform = `translate(-50%,-100%) translate(${((V.x * 0.5 + 0.5) * innerWidth).toFixed(1)}px,${((-V.y * 0.5 + 0.5) * innerHeight).toFixed(1)}px)`;
      }
    },
    tags: (p) => tags(me || null, p ?? ctx().place),
    said,
    quiet() {
      for (const b of bub) {
        b.a = null;
        b.d.hidden = true;
      }
      scene = null;
      close();
    },
    drop() {
      goal = null;
    },
  };
  return T;
}
