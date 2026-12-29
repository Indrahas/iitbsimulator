// Sculpted people and animals: meshes, skeletons and the skin, hair, cloth and fur shader. Built by tools/sculpt.
import * as THREE from 'three';
import { D, col, lampLit, U } from './core.js';
export const BONES = [
  'hips',
  'spine',
  'chest',
  'neck',
  'head',
  'uaL',
  'faL',
  'haL',
  'uaR',
  'faR',
  'haR',
  'thL',
  'shL',
  'foL',
  'thR',
  'shR',
  'foR',
  'fgL',
  'fpL',
  'tbL',
  'fgR',
  'fpR',
  'tbR',
  'toL',
  'toR',
];
const PAR = [-1, 0, 1, 2, 3, 2, 5, 6, 2, 8, 9, 0, 11, 12, 0, 14, 15, 7, 17, 7, 10, 20, 10, 13, 16];
let S = null;
// undoes tools/shrink_bodies.py, in place
function unstep(b, V, T) {
  const u = new Uint8Array(b).slice(0, V * 9 + T * 6),
    zig = (at, n, i) => {
      const z = u[at + i] | (u[at + n + i] << 8);
      return (z >> 1) ^ -(z & 1);
    };
  for (let k = 0; k < 3; k++)
    for (let i = 0, s = 0; i < V; i++) {
      s += zig(k * V * 2, V, i);
      S.p[i * 3 + k] = s;
    }
  const at = V * 6;
  for (let i = 0, s = 0; i < T; i++) {
    s += zig(at, T, i);
    S.t[i * 3] = s;
    S.t[i * 3 + 1] = s + zig(at + T * 2, T, i);
    S.t[i * 3 + 2] = s + zig(at + T * 4, T, i);
  }
  const an = at + T * 6;
  for (let k = 0; k < 3; k++)
    for (let i = 0, s = 0; i < V; i++) {
      s += u[an + k * V + i];
      S.n[i * 3 + k] = s;
    }
}
function open_() {
  if (S) return S;
  const o = D.bodies,
    b = Uint8Array.from(atob(o.d), (c) => c.charCodeAt(0)).buffer,
    V = o.nv,
    T = o.nt;
  let p = 0;
  const cut = (K, n) => {
    const a = new K(b, p, n);
    p += n * K.BYTES_PER_ELEMENT;
    return a;
  };
  S = {
    parts: o.parts,
    rig: o.rig,
    p: cut(Int16Array, V * 3),
    t: cut(Uint16Array, T * 3),
    n: cut(Int8Array, V * 3),
    ao: cut(Uint8Array, V),
    e: (() => {
      const a = new Uint8Array(V).fill(255),
        h = o.ne ?? V;
      a.set(cut(Uint8Array, h), V - h);
      return a;
    })(),
    bi: cut(Uint8Array, V * 3),
    bw: cut(Uint8Array, V * 2),
    cache: new Map(),
  };
  delete o.d;
  if (o.steps) unstep(b, V, T);
  return S;
}
export const rig = (k) => open_().rig[k];
// joins parts into one mesh; shared between everyone who wears the same things
export function join(names, lod) {
  open_();
  const key = names + '|' + lod;
  let g = S.cache.get(key);
  if (g) return g;
  const L = names.map((m) => {
      const [n, i] = m.split('@'),
        q = S.parts[n];
      return [i ? { ...q, i: +i } : q, q.l[Math.min(lod, q.l.length - 1)]];
    }),
    nv = L.reduce((a, l) => a + l[1][1], 0),
    nt = L.reduce((a, l) => a + l[1][3], 0),
    P = new Float32Array(nv * 3),
    N = new Int8Array(nv * 4),
    I = new Uint8Array(nv * 4),
    BI = new Uint8Array(nv * 4),
    BW = new Uint8Array(nv * 4),
    X = new (nv > 65535 ? Uint32Array : Uint16Array)(nt * 3);
  let v = 0,
    t = 0;
  for (const [q, [v0, n, t0, m]] of L) {
    for (let i = 0; i < n; i++) {
      const s = v0 + i,
        d = v + i;
      for (let k = 0; k < 3; k++) {
        P[d * 3 + k] = S.p[s * 3 + k] / 1e4;
        N[d * 4 + k] = S.n[s * 3 + k];
        BI[d * 4 + k] = S.bi[s * 3 + k];
      }
      const a = S.bw[s * 2],
        b = S.bw[s * 2 + 1];
      BW[d * 4] = 255 - a - b;
      BW[d * 4 + 1] = a;
      BW[d * 4 + 2] = b;
      I[d * 4] = q.i;
      I[d * 4 + 1] = S.ao[s];
      I[d * 4 + 2] = S.e[s];
      I[d * 4 + 3] = S.n[s * 3 + 1] + 128;
    }
    for (let i = 0; i < m * 3; i++) X[t + i] = S.t[t0 * 3 + i] + v;
    v += n;
    t += m * 3;
  }
  g = new THREE.BufferGeometry();
  const pa = new THREE.BufferAttribute(P, 3);
  g.setAttribute('position', pa);
  g.setAttribute('aR', pa);
  g.setAttribute('normal', new THREE.BufferAttribute(N, 4, true));
  g.setAttribute('aI', new THREE.BufferAttribute(I, 4));
  g.setAttribute('skinIndex', new THREE.BufferAttribute(BI, 4));
  g.setAttribute('skinWeight', new THREE.BufferAttribute(BW, 4, true));
  g.setIndex(new THREE.BufferAttribute(X, 1));
  g.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, 0.9, 0), 1.5);
  S.cache.set(key, g);
  return g;
}
// one colour and one style number per material of this person
// a child is not a small grown-up: bigger head, short face, narrow shoulders, slim, shorter legs. Paint and prints follow because they are keyed to the resting shape (aR)
const st_ = (a, b, x) => {
  x = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return x * x * (3 - 2 * x);
};
export function small(p) {
  const [x, y] = p,
    z = y > 1.53 && p[2] < -0.096 ? -0.096 + (p[2] + 0.096) * 0.12 : p[2],
    a = Math.abs(x),
    s = x < 0 ? -1 : 1,
    h = st_(1.455, 1.52, y),
    l = 1 - st_(0.84, 1.0, y),
    t = 1 - l,
    nk = st_(1.41, 1.45, y) * (1 - h),
    G = 1.27,
    g = (q) => (q < 1.575 ? 1.575 - (1.575 - q) * 0.84 : q),
    Y = y < 0.9 ? y * 0.92 : y < 1.42 ? 0.828 + (y - 0.9) * 0.9 : y < 1.49 ? 1.296 + (y - 1.42) * 0.55 : 1.3345 + (g(y) - g(1.49)) * G,
    k = 0.735 * t + 0.86 * l;
  let X = a < 0.17 ? a * k : k * 0.17 + (a - 0.17) * 0.9,
    Z = z * 0.82;
  X *= 1 - 0.13 * nk;
  Z *= 1 - 0.1 * nk;
  const jaw = 1 - st_(1.5, 1.548, y),
    ck = Math.exp(-(((y - 1.56) / 0.02) ** 2)) * st_(0.02, 0.06, z),
    ns = Math.exp(-((x / 0.02) ** 2) - ((y - 1.578) / 0.02) ** 2) * st_(0.088, 0.112, z);
  const hx = a * (1.2 - 0.1 * jaw + 0.045 * ck),
    hz = (z - 0.01 * ns + 0.004 * ck * st_(0.02, 0.045, a)) * 1.16;
  return [s * (X * (1 - h) + hx * h), Y, Z * (1 - h) + hz * h];
}
const wee = new Map(),
  shrink = (g) => {
    let q = wee.get(g);
    if (!q) {
      q = new THREE.BufferGeometry();
      for (const k in g.attributes) q.setAttribute(k, g.attributes[k]);
      q.setIndex(g.index);
      const a = g.attributes.position,
        b = new Float32Array(a.count * 3);
      for (let i = 0; i < a.count; i++) b.set(small([a.getX(i), a.getY(i), a.getZ(i)]), i * 3);
      q.setAttribute('position', new THREE.BufferAttribute(b, 3));
      q.boundingSphere = g.boundingSphere;
      wee.set(g, q);
    }
    return q;
  };
export function dress(g, pal) {
  const o = new THREE.BufferGeometry();
  for (const k in g.attributes) o.setAttribute(k, g.attributes[k]);
  o.setIndex(g.index);
  o.boundingSphere = g.boundingSphere;
  const I = g.attributes.aI.array,
    n = I.length / 4,
    C = new Uint8Array(n * 4),
    Q = {};
  for (const k in pal) {
    const [c, s = 0, vivid] = [].concat(pal[k]),
      q = col(c);
    if ('2379'.includes(k) && !vivid) {
      const l = q.r * 0.3 + q.g * 0.6 + q.b * 0.1;
      for (const e of 'rgb') q[e] += (l - q[e]) * 0.34;
    }
    Q[k] = [Math.sqrt(q.r) * 255, Math.sqrt(q.g) * 255, Math.sqrt(q.b) * 255, s];
  }
  for (let i = 0; i < n; i++) C.set(Q[I[i * 4]] || [128, 128, 128, 0], i * 4);
  o.setAttribute('aC', new THREE.BufferAttribute(C, 4, true));
  return o;
}
// 32 invented prints, 4 across and 8 down. The first four are the old ones; then hostels, departments and plain words
function prints() {
  const c = document.createElement('canvas');
  c.width = c.height = 1024;
  const g = c.getContext('2d');
  g.fillStyle = '#000';
  g.fillRect(0, 0, 1024, 1024);
  g.fillStyle = g.strokeStyle = '#fff';
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  const B = '"Baloo 2",sans-serif',
    K = 'Mukta,sans-serif',
    at = (i) => [(i % 4) * 256 + 128, (i >> 2) * 128 + 64],
    w = (i, s, f, y = 0, x = 0) => {
      const [a, b] = at(i);
      g.font = f;
      g.fillText(s, a + x, b + y, 236);
    };
  w(0, 'IITB', '800 84px ' + B, -6);
  w(0, 'BOMBAY', '600 26px ' + K, 40);
  w(1, 'H5', '800 100px ' + B, -2);
  w(2, 'H13', '800 88px ' + B, -2);
  g.lineWidth = 7;
  g.beginPath();
  {
    const [a, b] = at(3);
    for (let x = -94; x < 96; x += 2) g.lineTo(a + x, b + Math.sin((x + 94) * 0.14) * 38 * Math.exp(-(((x - 1) / 55) ** 2)));
  }
  g.stroke();
  ['H1', 'H2', 'H3', 'H4', 'H6', 'H9', 'H10', 'H12', 'H14', 'H15', 'H16', 'H18'].forEach((t, k) => {
    const i = 4 + k;
    if (k % 3 === 0) {
      w(i, t, '800 104px ' + B, -2);
    } else if (k % 3 === 1) {
      w(i, 'HOSTEL', '700 34px ' + K, -40);
      w(i, t.slice(1), '800 86px ' + B, 18);
    } else {
      w(i, t, '800 70px ' + B, -14);
      const [a, b] = at(i);
      g.fillRect(a - 86, b + 28, 172, 5);
      w(i, 'POWAI', '600 26px ' + K, 48);
    }
  });
  [
    ['CSE'],
    ['MECH'],
    ['ELEC', 'ENGINEERING'],
    ['CIVIL', 'ENGINEERING'],
    ['CHEM', 'ENGINEERING'],
    ['AERO', 'SPACE'],
    ['META'],
    ['PHYSICS', 'DEPARTMENT'],
    ['MATHS'],
    ['DESIGN', 'SCHOOL'],
  ].forEach(([a, b], k) => {
    const i = 16 + k;
    w(i, a, `800 ${a.length > 5 ? 56 : 78}px ` + B, b ? -14 : -2);
    if (b) w(i, b, '600 27px ' + K, 40);
  });
  w(26, 'NO SLEEP', '800 46px ' + B, -20);
  w(26, 'till endsem', '500 34px ' + K, 28);
  w(27, '4 AM CHAI', '800 46px ' + B);
  w(28, 'BATCH', '600 32px ' + K, -38);
  w(28, "'28", '800 80px ' + B, 18);
  {
    const [a, b] = at(29);
    g.beginPath();
    g.moveTo(a - 104, b + 44);
    g.lineTo(a - 44, b - 30);
    g.lineTo(a - 8, b + 12);
    g.lineTo(a + 34, b - 48);
    g.lineTo(a + 104, b + 44);
    g.closePath();
    g.fill();
    g.beginPath();
    g.arc(a - 74, b - 36, 13, 0, 7);
    g.fill();
  }
  {
    const [a, b] = at(30);
    g.lineWidth = 9;
    for (const r of [16, 34, 52]) {
      g.beginPath();
      g.arc(a, b, r, 0, 7);
      g.stroke();
    }
  }
  {
    const [a, b] = at(31);
    g.font = '800 74px ' + B;
    for (let k = 0; k < 10; k++) g.fillText(k, a - 102.4 + (k % 5) * 51.2, b + (k < 5 ? -30 : 34), 46);
  } // digits for the backs of jerseys
  const t = new THREE.CanvasTexture(c);
  t.anisotropy = 4;
  return t;
}
let PT = null;
const N3 = `float h31(vec3 p){p=fract(p*.1031);p+=dot(p,p.zyx+31.32);return fract((p.x+p.y)*p.z);}
float n3(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);vec2 e=vec2(0.,1.);return mix(mix(mix(h31(i),h31(i+e.yxx),f.x),mix(h31(i+e.xyx),h31(i+e.yyx),f.x),f.y),mix(mix(h31(i+e.xxy),h31(i+e.yxy),f.x),mix(h31(i+e.xyy),h31(i+e.yyy),f.x),f.y),f.z);}
float f3(vec3 p){return n3(p)*.55+n3(p*2.1+3.)*.3+n3(p*4.3+7.)*.15;}
vec3 camo(vec3 p,vec3 g){vec3 q=vec3(p.x*13.,p.y*17.,p.z*13.);float a=n3(q)*.62+n3(q*2.1+9.)*.38,b=n3(q*1.15+31.)*.6+n3(q*2.4+17.)*.4,d=n3(q*1.6+57.)*.65+n3(q*3.1+3.)*.35;vec3 c=vec3(.40,.34,.22);c=mix(c,vec3(.20,.17,.085),smoothstep(.535,.55,a));c=mix(c,vec3(.085,.095,.045),smoothstep(.56,.575,b));c=mix(c,vec3(.055,.038,.024),smoothstep(.605,.62,d));return c*(.92+.12*n3(p*vec3(60.)));}
float band(float x,float w){float f=fwidth(x)+1e-5;return 1.-smoothstep(w,w+f,abs(x));}
varying vec3 vR;varying vec4 vC;varying vec3 vA;flat varying int vI;flat varying float vB;uniform sampler2D uPrint;
`;
const HUMAN = `{ vec3 p=vR,c=vC.rgb*vC.rgb;int st=int(vC.a*255.+.5);float near=1.-smoothstep(6.,26.,length(vViewPosition)),ax=abs(p.x),fine=1.-smoothstep(1.2,5.,length(vViewPosition));bR=.85;bH=0.;
  if(vI==1){ // skin
    bool fem=(st&1)>0,bindi=fem&&(st&2)>0,glam=fem&&(st&64)>0,kid=(st&128)>0;int be=(st>>2)&3;float gr=float((st>>4)&3)/3.;if(ax>.12&&p.y>1.1&&p.y<1.47&&dot(vec3(ax,p.y,p.z)-(fem?vec3(.152,1.392,-.012):vec3(.190,1.377,-.012)),vec3(.574,-.819,-.021))<(fem?.10:.155))discard;vec3 hc=mix(vec3(.012,.009,.007),vec3(.30,.29,.28),gr*.8);
    float m=f3(p*38.);c*=.90+.20*m;bR=.52+.10*m;bH=(n3(p*900.)*.00010+n3(p*vec3(420.))*.00012)*fine;
    if(p.y>1.38){vec3 red=c*vec3(1.22,.86,.80);float rz=0.;rz+=.8*exp(-dot((vec3(ax,p.y,p.z)-vec3(.043,1.583,.070))/vec3(.020,.016,.03),(vec3(ax,p.y,p.z)-vec3(.043,1.583,.070))/vec3(.020,.016,.03)));rz+=.9*exp(-dot((p-vec3(0.,1.578,.104))/.013,(p-vec3(0.,1.578,.104))/.013));rz+=.8*smoothstep(.074,.084,ax);c=mix(c,red,clamp(rz,0.,1.)*.75);
      float fr=smoothstep(.052,.066,p.z);vec2 e=vec2(ax-.0322,p.y-1.6088);
      float un=exp(-dot(vec2(e.x,e.y+.0125)/vec2(.017,.0075),vec2(e.x,e.y+.0125)/vec2(.017,.0075)));float so=exp(-dot(e/vec2(.021,.013),e/vec2(.021,.013)));c*=1.-fr*(.16*un+.26*so);
      // eyes
      float ex=e.x+(.0008),ey=e.y-e.x*.10,k=1.-ex*ex/(.0148*.0148),o=1.-vB,U=.0056*o*pow(max(k,0.),.75)-.0008*(1.-o)*2.,L=-.0042*pow(max(k,0.),.9)*(.35+.65*o)-.0012*(1.-o);float px=length(vec2(fwidth(p.x),fwidth(p.y)))*.6+1e-5;
      if(fem){U*=1.10;L*=1.06;}else if(kid){U*=1.24;L*=1.20;}else{U*=.90;L*=.90;}float eye=fr*step(0.,k)*smoothstep(-px,px,min(U-ey,ey-L));vec2 q=vec2(e.x-.0004,e.y+.0002);float r=length(q);vec3 ir=mix(vec3(.070,.032,.014),vec3(.022,.010,.006),smoothstep(.002,.0060,r)+.35*n3(vec3(atan(q.y,q.x)*7.,r*300.,1.)));ir=mix(vec3(.004),ir,smoothstep(.0021,.0025,r));
      vec3 ew=vec3(.60,.55,.50)*(1.-.45*smoothstep(.004,.015,abs(e.x)))*(1.-.55*smoothstep(U-.0030,U+.0002,ey));ew=mix(ew,vec3(.42,.17,.12),smoothstep(.0105,.0138,-e.x));vec3 ec=mix(ir,ew,smoothstep(.0056,.0063+px,r));ec+=vec3(1.4)*smoothstep(.0014+px,.0008,length(vec2(p.x-sign(p.x)*.0322-.0018,e.y-.0022)));
      c=mix(c,ec,eye);bR=mix(bR,.12,eye);bH*=1.-eye;
      float la=fr*step(-.08,k)*(1.-smoothstep(.0004,(glam?.0023:fem||kid?.0016:.0010)+px,abs(ey-U-.0004)))*.92+(fem?.55:.10)*fr*step(0.,k)*(1.-smoothstep(.0002,.0007+px,abs(ey-L)));c=mix(c,vec3(.010,.007,.006),clamp(la,0.,1.));c*=1.-fr*.32*step(-.1,k)*band(ey-U-.0042+.0008*k,.0004);
      // brows
      float bx=(ax-.0125)/.036,by=p.y-(fem?1.6262+.0065*sin(clamp(bx,0.,1.)*2.5)-.0022*bx:1.6250+.0040*sin(clamp(bx,0.,1.)*2.3)-.0010*bx),bw=(fem?.0021:kid?.0025:.0044)*smoothstep(-.10,.10,bx)*mix(1.15,fem?.35:.50,clamp(bx,0.,1.)),bm=fr*smoothstep(bw+.0012,bw-.0006,abs(by))*smoothstep(1.06,.98,bx)*smoothstep(-.07,.05,bx);bm*=.62+.55*n3(vec3((ax*.8+p.y*.7)*900.,p.y*160.,2.));c=mix(c,hc,clamp(bm*1.05,0.,.94));
      // lips
      float lw=fem?.0232:.0246,lx=ax/lw,lt=1.5480+(fem?.0094:.0060)*pow(max(1.-lx,0.),.62)-.0016*exp(-ax*ax/.00001),lb=1.5480-(fem?.0132:.0098)*pow(max(1.-lx*lx,0.),.62),lm=step(lx,1.)*step(.05,p.z)*smoothstep(-.0009-px,.0009,min(lt-p.y,p.y-lb));vec3 lc=fem?mix(c*vec3(.92,.52,.52),vec3(.26,.050,.055),.25):c*vec3(.84,.70,.68);if(glam)lc=mix(lc,vec3(.27,.026,.040),.62);lc*=.86+.2*n3(vec3(p.x*900.,p.y*120.,4.));c=mix(c,lc,lm);bR=mix(bR,glam?.32:.38,lm);if(glam){float q=ax/.0196,tw=max(1.-q*q,0.),yt=1.5478+.0014*tw,yb=1.5478-.0046*tw,tm=step(q,1.)*step(.05,p.z)*smoothstep(-.0004-px,.0004,min(yt-p.y,p.y-yb));c=mix(c,mix(vec3(.16,.05,.045),vec3(.80,.76,.69)*(1.-.10*band(fract(ax/.0068+.5)-.5,.05)*fine)*(.72+.28*smoothstep(yt,yt-.0018,p.y)),smoothstep(1.,.72,q)),tm);bR=mix(bR,.22,tm);}else c*=1.-.75*step(lx,1.02)*step(.05,p.z)*band(p.y-1.5478,.0006);
      c*=1.-.8*step(p.y,1.5735)*step(.080,p.z)*exp(-dot(vec2(ax-.0072,p.y-1.5688)/vec2(.0032,.0022),vec2(ax-.0072,p.y-1.5688)/vec2(.0032,.0022)));
      int hk=fem||kid?0:((st>>1)&1)+((st>>6)&1)*2;if(hk>0&&p.y>1.53){float z=p.z,fr=smoothstep(.040,.058,z),hs=n3(vec3(p.x*1300.,p.y*380.,z*1300.)),lo=n3(vec3(p.x*95.,1.,3.))-.5,H=1.590-.010*smoothstep(-.10,-.05,z)+.020*smoothstep(-.02,.015,z)+.038*clamp((z-.028)/.017,0.,1.)+.026*clamp((z-.045)/.015,0.,1.)+.009*clamp((z-.060)/.014,0.,1.);
        if(hk==3)H-=.008*fr;if(hk==2)H+=.052*clamp((z-.024)/.012,0.,1.);H+=fr*(.012*exp(-pow((ax-.047)/.011,2.))+.009*lo);
        float sb=smoothstep(.034,.023,z),sd=smoothstep(.000,.008,z)*sb,dp=mix(.008,mix(.046,be==1||be==2?.046:.034,smoothstep(-.03,.01,z)),sb),t=clamp(((p.y-H)/dp+1.)*(1.+.7*sd)+.22*(mix(.5,hs,fine)-.5),0.,1.);
        vec2 er=vec2(z+.008+.21*(p.y-1.598),p.y-1.598-.21*(z+.008))/vec2(.019,.031);float k=(1.-pow(1.-t,1.7))*(1.-smoothstep(.0775,.0800,ax)*(1.-smoothstep(.95,1.15,dot(er,er))));if(hk==2)k*=1.-smoothstep(.024,.038,z);
        c=mix(c,mix(vec3(.013,.010,.008),vec3(.30,.29,.28),gr*.75),k*mix(.94,.82+.27*hs,fine));bR=mix(bR,.78,k);bH+=k*hs*.0005*near;}
      // beard: 1 stubble, 2 full, 3 moustache
      if(!fem&&!kid){float n1=n3(vec3(p.x*160.,p.y*160.,p.z*160.))-.5,jl=mix(1.590,1.553,smoothstep(.025,.070,p.z))+.004*n1,ja=smoothstep(jl+.007,jl-.006,p.y)*smoothstep(1.488,1.512,p.y+.35*max(0.,.05-p.z))*smoothstep(.0,.014,p.z+.004);
        float mt=1.5712-.10*ax-9.*ax*ax+.0015*n1,mu=smoothstep(mt+.0016,mt-.0016,p.y)*step(1.547,p.y)*smoothstep(.034,.027,ax+.35*(1.560-p.y))*smoothstep(.0008,.0045,ax)*step(.055,p.z),cn=smoothstep(.020,.026,ax)*smoothstep(1.562,1.552,p.y)*step(.05,p.z);
        float b=max(ja*(be==3?.18:1.),max(mu,cn*(be==2?1.:0.)))*(1.-lm);b*=1.-(be==2?.45:.7)*exp(-pow((p.y-1.5355)/.0035,2.))*smoothstep(.004,.010,ax)*smoothstep(.024,.018,ax)*step(.06,p.z);
        float hn=n3(vec3(p.x*1500.,p.y*420.,p.z*1500.)),d=be==0?.07+.13*hn:be==1?.24+.32*hn:.62+.55*hn;c=mix(c,hc*1.3,clamp(b*d,0.,.94));bR=mix(bR,.75,b);bH+=b*hn*.0006*near*(be<2?.2:1.);}
      if(bindi)c=mix(c,vec3(.42,.012,.02),1.-smoothstep(.0030,.0036+px,length(p.xy-vec2(0.,1.6330))));
    }else if(p.y<.72){c*=mix(.86,1.,smoothstep(.10,.26,p.y));vec2 kn=vec2(ax-.0935,p.y-.484);float kf=step(.02,p.z);c*=1.-.13*kf*exp(-dot(kn/vec2(.024,.026),kn/vec2(.024,.026)))+.05*kf*exp(-pow((p.y-.44)/.012,2.));c*=1.+.07*exp(-pow((ax-.090)/.010,2.))*kf*step(p.y,.42);
      if(!fem&&!kid&&p.y>.12){float hy=fract(dot(vC.rgb,vec3(11.3,7.1,3.7))),al=atan(ax-.094,p.z+.004),n1=n3(vec3(al*34.,p.y*70.+al*9.,ax*160.)),n2=n3(vec3(al*78.,p.y*120.-al*14.,2.)),z=smoothstep(.12,.18,p.y)*smoothstep(.72,.60,p.y)*(1.-.75*kf*exp(-dot(kn/vec2(.03,.035),kn/vec2(.03,.035))));float s=smoothstep(.60,.76,n1)+.8*smoothstep(.64,.80,n2);c=mix(c,hc*1.6,clamp(s*(.08+.24*hy)*z*fine+(.03+.08*hy)*z,0.,.5));}}
  }else if(vI==2||vI==9){ // tops, dupatta
    bool men=vI==2&&st>=64;if(men)st-=64;float w=n3(p*1500.),am=ax-(men?.178:.160)-max(0.,1.33-p.y)*.27-.10*max(0.,p.y-1.33),sl=vI==2?step(0.,am):0.;vec3 gn=normalize(cross(dFdx(p),dFdy(p)));vec2 a=vec2(ax*.819+p.y*.574-.95,ax*.574-p.y*.819+1.);vec2 g=abs(gn.x)>.80?vec2(p.z,p.y):abs(gn.y)>.75?vec2(p.x,p.z):p.xy;if(sl>.5)g=abs(gn.z)>.62?a:vec2(p.z,a.y);
    bR=.92;bH=w*.00016*fine+f3(p*vec3(60.,34.,60.))*.0016*near;c*=.90+.18*f3(p*vec3(22.,9.,22.));vec3 lt=mix(c,vec3(.80,.78,.72),.72),dk=c*.32;if(vI==9&&st==23&&(ax>.135||p.z<.0))discard;if(vI==9&&st>=20&&p.y<.5){if(p.y>(st==20?.150:st==21?.215:.42))discard;c=vC.rgb*vC.rgb;c*=.86+.16*n3(p*700.)-.14*step(.5,fract(p.x*230.+p.z*160.))*fine;bR=.95;}if(vI==2)c*=1.-.30*near*band(am,.0009);
    if(st==1){float s=smoothstep(.45,.5+fwidth(g.y*22.),abs(fract(g.y*22.)-.5)*1.6);c=mix(c,lt,s);}
    if(st==2||st==5&&false){vec2 q=abs(fract(g*vec2(24.,24.))-.5),t=abs(fract(g*vec2(24.,24.)+.27)-.5);float f=fwidth(g.x*24.)+fwidth(g.y*24.);c=mix(c,dk,.55*(smoothstep(.30-f,.30+f,q.x)+smoothstep(.30-f,.30+f,q.y))*.8);c=mix(c,lt,.55*max(smoothstep(.45-f,.47+f,t.x),smoothstep(.45-f,.47+f,t.y))*(1.-smoothstep(.3,1.,f)));}
    vec2 u=vec2(p.x/.20+.5,(p.y-1.245)/.10+.5),ux=dFdx(u)*.5,uy=dFdy(u)*.5;if(st>=10&&st<14&&p.z>.02){if(u.x>0.&&u.x<1.&&u.y>0.&&u.y<1.){float t=textureGrad(uPrint,vec2(float(st-10),7.)*vec2(.25,.125)+u*vec2(.25,.125),ux*vec2(.5,.25),uy*vec2(.5,.25)).r*step(.03,min(min(u.x,1.-u.x),min(u.y,1.-u.y)));float l=dot(c,vec3(.3,.6,.1));c=mix(c,l>.22?vec3(.03,.04,.09):vec3(.82,.80,.74),t*.93);}}
    if(st>=24&&st<52){int k=st-20;float bk=step(p.z,-.03),big=step(.5,fract(float(k)*.37)),wd=bk>.5?.30:big>.5?.24:.095;vec2 v=bk>.5?vec2(.5-p.x/wd,(p.y-1.235)/(wd*.5)+.5):big>.5?vec2(p.x/wd+.5,(p.y-1.235)/(wd*.5)+.5):vec2((p.x-.078)/wd+.5,(p.y-1.300)/(wd*.5)+.5);vec2 vx=dFdx(v),vy=dFdy(v);
      if((bk<.5&&p.z>.02||bk>.5&&fract(float(k)*.61)>.30)&&v.x>0.&&v.x<1.&&v.y>0.&&v.y<1.&&sl<.5){float t=textureGrad(uPrint,(vec2(float(k%4),float(7-k/4))+v)*vec2(.25,.125),vx*vec2(.25,.125),vy*vec2(.25,.125)).r*step(.02,min(min(v.x,1.-v.x),min(v.y,1.-v.y)));float l=dot(c,vec3(.3,.6,.1));vec3 ink=l>.22?vec3(.03,.04,.09):fract(float(k)*.23)>.7?vec3(.72,.48,.10):vec3(.82,.80,.74);c=mix(c,ink,t*.92);}}
    if(st==15){float q=p.y-1.215-.0*ax;c=mix(c,lt,band(q,.022)*(1.-sl));c=mix(c,dk,band(q-.034,.007)*(1.-sl));}
    if(st==16){vec3 tr=dot(c,vec3(.3,.6,.1))>.3?vec3(.03,.05,.12):vec3(.80,.79,.74);float sd=band(p.z+.004,.017)*step(.115,ax)*step(p.y,1.33)*(1.-sl);c=mix(c,tr,sd);c=mix(c,tr,sl*band(p.z+.002+0.*p.y,.011));float bk=step(p.z,-.02),n=floor(fract(dot(vC.rgb,vec3(7.3,3.1,5.7)))*8.);vec2 v=bk>.5?vec2(.5-p.x/.34,(p.y-1.215)/.19+.5):vec2(p.x/.17+.5,(p.y-1.225)/.095+.5);float d0=mod(n*3.+1.,10.),d1=mod(n*7.+2.,10.);vec2 vx=dFdx(v),vy=dFdy(v);if(sl<.5&&abs(v.x-.5)<.5&&abs(v.y-.5)<.5){float e=step(.5,v.x),dg=e<.5?d0:d1;vec2 z=vec2(fract(v.x*2.),v.y),o=vec2(mod(dg,5.),dg<5.?1.:0.);float t=textureGrad(uPrint,vec2(.75,0.)+(o+z)*vec2(.05,.0625),vx*vec2(.1,.0625),vy*vec2(.1,.0625)).r;c=mix(c,tr,smoothstep(.25,.65,t)*step(.03,z.x)*step(z.x,.97)*.95);}bR=.72;bH*=.5;}
    if(st==17)c=mix(c,lt,sl*.95);
    if(st==19)c=mix(c,vec3(.27,.38,.50),sl);
    if(st==18){c=camo(p,sl>.5?p.zyx:p);}
    if(st==22){float cu=1.-smoothstep(.0,.004,abs(length(vec2(p.x,p.z-.004))-.078)-.012);c=mix(c,dk,cu*step(1.395,p.y)*step(ax,.10));}
    if(st==14||st==20){float cl=step(1.425-.10*max(p.z,0.),p.y)*step(ax,.105);c=mix(c,st==20?lt:c*.82,cl);float pl=step(.03,p.z)*step(1.275,p.y);c*=1.-.45*pl*band(ax-.0155,.0007)*near;c*=1.-.5*step(.03,p.z)*band(p.y-1.276,.0008)*step(ax,.0155)*near;float b=min(length(vec2(p.x,p.y-1.310)),length(vec2(p.x,p.y-1.355)));c=mix(c,lt,pl*(1.-smoothstep(.0040,.0048,b)));if(st==20){c=mix(c,lt,band(p.y-1.195,.013)*(1.-sl));c=mix(c,lt,band(p.y-1.158,.005)*(1.-sl));}c*=1.-.10*step(.5,fract(p.x*160.+p.y*160.))*fine;}
    if(st>=52&&st<55){float ed=.052+.050*smoothstep(1.36,1.0,p.y)+.006*n3(vec3(1.,p.y*9.,p.x>0.?3.:8.));if(vA.z>.0&&p.z>-.0&&ax<ed&&p.y>.80)discard;c*=1.-.35*band(ax-ed-.012,.0008)*step(.02,p.z)*near;if(st==53){vec2 q=abs(fract(g*17.)-.5),t=abs(fract(g*17.+.31)-.5);float f=fwidth(g.x*17.)+fwidth(g.y*17.);c=mix(c,dk,.5*(smoothstep(.26-f,.26+f,q.x)+smoothstep(.26-f,.26+f,q.y)));c=mix(c,lt,.6*max(smoothstep(.46-f,.48+f,t.x),smoothstep(.46-f,.48+f,t.y))*(1.-smoothstep(.3,1.,f)));}}
    if(st==55||st==56||st==62){float fr=step(.02,p.z)*(1.-sl);if(st!=62){float dr=max(band(ax-.026-.10*max(1.38-p.y,0.)*.25,.0024)*step(1.235,p.y)*step(p.y,1.385),0.)*step(.03,p.z);c=mix(c,lt,dr*.85);}else{bR=.36;bH*=.4;c*=1.-.3*band(p.y-1.19,.0009);}if(st!=55)c=mix(c,c*.35+.05,band(p.x,.0042)*fr);
      float rb=step(p.y,.928);c*=1.-.30*rb*step(.5,fract(atan(p.x,p.z)*46.))*near;c*=1.-.45*band(p.y-.928,.0012);c*=1.-.35*fr*band(p.y-1.103,.0011)*step(ax,.072)*near;}
    if(st==57||st==3&&false){float f=fwidth(p.x*70.);float q=abs(fract((abs(gn.x)>.80?p.z:sl>.5?a.y:p.x)*70.)-.5);c=mix(c,dot(c,vec3(.3,.6,.1))>.3?c*vec3(.45,.52,.72):lt,smoothstep(.36-f,.38+f,q)*.65*(1.-smoothstep(.4,1.2,f)));}
    if(st==58){vec2 q=abs(fract(g*13.)-.5),t=abs(fract(g*13.+.22)-.5);float f=fwidth(g.x*13.)+fwidth(g.y*13.);c=mix(c,dk,.55*(smoothstep(.25-f,.25+f,q.x)+smoothstep(.25-f,.25+f,q.y))*.85);c=mix(c,lt,.6*max(smoothstep(.465-f,.485+f,t.x),smoothstep(.465-f,.485+f,t.y))*(1.-smoothstep(.3,1.,f)));}
    if(st==59){vec3 q=p*vec3(1.,1.,.7)*34.;float v=n3(q)*.65+n3(q*2.3+5.)*.35;c=mix(c,lt,smoothstep(.60,.64,v)*.55);c=mix(c,dk,smoothstep(.38,.34,v)*.40);}
    if(st==60)c=mix(c,lt,smoothstep(1.17,1.19,p.y+.0*p.x)*(1.-sl)*.9);
    if(st>=57&&st<60||st>=52&&st<55){float pl=step(.03,p.z)*step(p.y,1.45);if(st>=57){c*=1.-.35*pl*band(ax-.0145,.0006)*near;float b=length(vec2(p.x,mod(p.y+.03,.085)-.0425));if(pl>0.&&p.y>.89)c=mix(c,vec3(.72,.70,.64),1.-smoothstep(.0044,.0052,b));}vec2 q=vec2(p.x-.078,p.y-1.258);float b=max(abs(q.x)-.050,abs(q.y)-.058);c*=1.-.32*band(b,.0007)*near*step(.05,p.z);}
    if(st==4||st==6){vec2 q=fract(g*vec2(st==4?26.:18.))-.5;float r=length(q*vec2(1.,.75)),f=fwidth(g.y*26.)*1.2;c=mix(c,st==4?lt:vec3(.55,.33,.06),(1.-smoothstep(.13,.15+f,r)+.7*(smoothstep(.24,.26,r)-smoothstep(.29,.31+f,r)))*(1.-smoothstep(.4,1.,f))*.85);if(p.y<.545||st==6&&p.y>1.17&&vI==2&&false)c=mix(c,vec3(.50,.30,.05),.8*step(.35,fract(p.y*70.)));}
    if(st==2||st==3||st==7||st==4&&p.y>1.2){float pl=step(.03,p.z)*step(p.y,1.45);c*=1.-.35*pl*band(ax-.0145,.0006)*near;float b=length(vec2(p.x,mod(p.y+.03,.085)-.0425));if(pl>0.&&p.y>(st==4?1.2:.84)){c=mix(c,lt*.9,1.-smoothstep(.0046,.0054,b));bH+=.0010*(1.-smoothstep(.0040,.0056,b));}}
    if((st==2||st==3||st==7)&&p.z>.06){vec2 q=vec2(p.x-.075,p.y-1.255);float b=max(abs(q.x)-.048,abs(q.y)-.055);c*=1.-.3*band(b,.0007)*near;}
    if(st==8||st==9){float bd=st==9?1.:0.;vec2 q=fract(p.xy*vec2(16.,16.)+vec2(0.,p.z*16.))-.5;c=mix(c,vec3(.62,.40,.09),(1.-smoothstep(.07,.10,length(q)))*.8);}
  }else if(vI==3){
    if((st==2&&p.y>.74||st==12&&p.y>.66||st==13&&p.y>.60)&&ax<.125)discard;if(st==12)st=0;if(st==13)st=2;if(st==14){if(p.y>.89)discard;st=1;} // under a kurta: never seen, only pokes through. 12: jeans
    float w=n3(p*vec3(1300.,260.,1300.));
    if(st==0){float th=exp(-pow((p.y-.66)/.13,2.))*smoothstep(.0,.07,p.z)+.8*exp(-pow((p.y-.47)/.05,2.))*smoothstep(.02,.06,p.z)+.35*smoothstep(-.03,-.10,p.z)*exp(-pow((p.y-.87)/.07,2.));c=mix(c,c*1.7+vec3(.035,.045,.06),clamp(th*(.55+.6*f3(p*24.)),0.,1.)*.62);c*=.80+.42*w*mix(.5,1.,fine)+.12*f3(p*30.)-.05;c*=1.+.35*(f3(p*vec3(60.,150.,60.))-.5)*smoothstep(.2,.07,p.y);
      float se=(band(p.z+.006,.0009)*step(.12,ax)*.4+band(p.y-.077,.0012))*near*near;c=mix(c,vec3(.42,.21,.05),se*.55);float pk=band(length(vec2(ax-.155,p.y-1.02))-.085,.0009)*step(.03,p.z)*step(.84,p.y);c=mix(c,vec3(.42,.21,.05),pk*.6*near);c*=1.-.5*step(.06,p.z)*band(p.x,.0012)*step(.86,p.y);bR=.9;bH=w*.00028*fine;}
    else if(st==6){vec2 q=fract(vec2(atan(p.x,p.z)*4.,p.y*14.))-.5;c*=.88+.2*f3(p*vec3(30.,6.,30.));c=mix(c,vec3(.62,.40,.09),(1.-smoothstep(.07,.10,length(q)))*.8);if(p.y<.12)c=mix(vec3(.55,.33,.07),c*.8,step(.6,fract(p.y*60.)));bR=.62;}
    else{c*=.90+.18*f3(p*vec3(30.,10.,30.));bH=w*.00014*fine;c*=1.-.25*step(.04,p.z)*band(ax-.093,.0012)*near*float(st==1);bR=.88;vec3 lt=mix(c,vec3(.80,.78,.72),.80);float sd=step(.115,ax)*step(-.05,p.z)*step(p.z,.05);
      if(st==3||st==5||st==9||st==10){float sl_=(p.y-.93)*.42+(ax-.155);c*=1.-.45*band(sl_,.0011)*step(.0,p.z)*step(.86,p.y)*step(p.y,1.)*near;if(st>8)c*=1.-.30*band(p.y-.5255,.0008)*near*step(p.y,.56);c*=1.-.35*step(.05,p.z)*band(p.x+.004,.0010)*step(.86,p.y)*near;c*=1.-.35*step(p.z,-.06)*band(p.y-.905,.0011)*band(ax-.082,.052)*near;c*=1.-.22*band(p.z+.004,.0008)*step(.13,ax)*near;}
      if(st==5&&p.y>.50){vec2 q=vec2(p.z+.004,p.y-.655);float b=max(abs(q.x)-.056,abs(q.y)-.070);if(ax>.115){c*=1.+.10*step(b,0.);c*=1.-.40*band(b,.0011)*near;c*=1.-.45*band(q.y-.040,.0011)*step(b,0.)*near;c=mix(c,vec3(.12),(1.-smoothstep(.0045,.0055,length(vec2(abs(q.x)-.036,q.y-.053))))*.8);}}
      if(st==4){c=mix(c,lt,sd*max(band(p.z+.010,.0052),band(p.z-.012,.0052)));bR=.72;}
      if(st==11){c=mix(c,lt,sd*band(p.z+.0,.0030)*.9);bR=.72;}
      if(st==4||st==11)c*=1.-.22*step(p.y,.099)*step(.5,fract(atan(ax-.0945,p.z+.014)*9.))*near;
      if(st==8){c=mix(c,lt,sd*smoothstep(.034,.030,abs(p.z)+(.72-p.y)*-.10));c=mix(c,lt,band(p.y-.612-.034*exp(-pow((ax-.185)/.03,2.)),.0032)*.8);bR=.66;}
      if(st==7)c=camo(p,p);
      if(st==10){vec2 g=abs(p.z)>.055?p.xy:p.zy;vec2 q=abs(fract(g*21.)-.5);float f=fwidth(g.x*21.)+fwidth(g.y*21.);c=mix(c,c*.35,.5*(smoothstep(.27-f,.27+f,q.x)+smoothstep(.27-f,.27+f,q.y)));c=mix(c,lt,.35*(1.-smoothstep(.03,.05+f,min(q.x,q.y)))*(1.-smoothstep(.3,1.,f)));}}
    bH+=f3(p*vec3(40.,70.,40.))*.0016*near;
  }else if(vI==4){ // hair: strands along the growth direction, feathered where it meets the skin
    float gr=float(st&3)/3.;vec3 h=p-vec3(.0,1.60,-.01);float al=atan(h.x,h.z),s1=n3(vec3(al*70.,p.y*14.+h.x*26.,h.z*46.)),s2=n3(vec3(al*240.,p.y*30.+h.x*60.,h.z*130.));if(p.y<1.5){s1=n3(vec3(p.x*330.,p.y*10.,p.z*200.));s2=n3(vec3(p.x*1100.,p.y*22.,p.z*640.));}
    float s3=n3(vec3(al*420.,p.y*60.,h.z*200.));if((st&8)>0){s1=.5+.5*sin(n3(p*52.)*44.);s2=n3(p*330.);s3=n3(p*420.);}if((st&4)>0&&n3(p*1500.)<.20*fine)discard;float ed=.20*s3+.16*s2-.02;if((st&16)>0){float fr=smoothstep(.040,.058,p.z);ed+=mix(.06+.16*s3,(st&32)>0?.10*s3:.30*(n3(vec3(p.x*95.,1.,3.))-.35)+.12*s3+.40*exp(-pow((ax-.047)/.011,2.)),fr);}if(vA.y<ed)discard;
    c=mix(c,vec3(.33,.32,.31),gr*smoothstep(.30,.80,s2+.25*(s3-.5)));c*=.62+.5*s1+.45*(s2-.5)*near;c+=vec3(.020,.015,.011)*smoothstep(.55,.9,s1)*near;bR=.58+.16*s2;bH=(s1*.0012+s2*.0004)*near;
  }else if(vI==5){c*=.88+.2*f3(p*60.);if(st<2){vec2 q=vec2(ax-.094-.012*0.,p.z);float la=step(.05,p.y)*step(.02,p.z)*step(p.z,.115)*step(abs(q.x-.012*smoothstep(.0,.1,p.z)),.021);c=mix(c,vec3(.80),la*(1.-smoothstep(.25,.35,abs(fract(p.z*62.)-.5)))*.9*float(st==0));c=mix(c,vec3(.75),float(st==0)*step(.1,p.z)*0.);bR=st==0?.75:.32;}else bR=.7;bH=n3(p*600.)*.0001*fine;
    float a7=.1219,fx=ax-.094,qx=fx*.9925-p.z*a7,qz=fx*a7+p.z*.9925;
    if(st==3){vec2 h=vec2(qx,qz-.112);vec2 g=vec2(h.x*62.+.5*mod(floor(h.y*62.),2.),h.y*62.);float d=length(fract(g)-.5),m=step(.030,p.y)*step(-.030,h.y)*step(h.y,.040)*step(abs(h.x),.034);c*=1.-.80*m*(1.-smoothstep(.20,.27,d))*near;c*=1.-.35*band(p.y-.0225,.0014)*near;c=mix(c,c*.7,step(p.y,.012));float rv=length(vec2(p.y-.047,qz-.018));c=mix(c,vec3(.55),(1.-smoothstep(.0060,.0070,rv))*step(.036,abs(qx)));bR=.55;}
    if(st==6){vec2 q=vec2(qx,qz);float la=step(.045,p.y)*step(.022,qz)*step(qz,.112)*step(abs(qx),.020),l=dot(c,vec3(.3,.6,.1));c=mix(c,l>.35?vec3(.30,.31,.33):vec3(.78),la*(1.-smoothstep(.22,.32,abs(fract(qz*62.)-.5)))*.85);c*=1.-.28*band(qz-.118-3.*qx*qx,.0010)*step(.022,p.y)*near;c*=1.-.25*band(qz+.030+.4*(p.y-.05),.0010)*near;c=mix(c,l>.35?c*.55:c*1.8+.03,step(.028,abs(qx))*band(p.y-.040-.35*(qz-.02),.0075)*step(-.03,qz)*step(qz,.075)*step(.5,fract(dot(vC.rgb,vec3(9.7,5.3,3.1))))*.8);bR=.75;}
    if(st==4){float so=step(p.y,.0225);c=mix(c,c*.72,so*step(p.y,.010));c*=1.-.35*band(p.y-.0215,.0010)*near;if(p.y>.030){float e=qz-.070;c=mix(c,vec3(.75,.73,.68),band(e,.0085)*step(.5,fract(dot(vC.rgb,vec3(9.7,5.3,3.1))))*.9);}bR=.50;}
    if(st==5){c=p.y<.0205?c*mix(.55,.9,step(.010,p.y)):c;float ed=0.;c*=.92+.16*step(.5,fract(p.x*300.+p.z*300.))*fine;bR=.8;}
    if(st==2&&p.y<.0215)c=mix(c,vec3(.62,.60,.55),step(.0085,p.y)*step(.5,fract(dot(vC.rgb,vec3(5.7,9.1,4.3)))));}
  else if(vI==6){c*=.8+.25*f3(p*80.);c*=1.-.5*step(p.y,.006);bR=.8;c*=1.-.25*step(.5,fract(p.z*160.))*step(p.y,.016)*near;}
  else if(vI==7){float w=n3(p*vec3(1100.));c*=.84+.22*f3(p*28.)+.10*w*fine;float z=band(p.y-1.335-.02*cos(p.x*16.),.0022)*step(p.z,-.19);z=max(z,band(p.y-1.168,.0016)*step(p.z,-.268)*step(ax,.085));c=mix(c,vec3(.03),z*.85);bR=.78;bH=w*.0002*fine;}
  else if(vI==10){bR=.22;}
  else if(vI==8){c*=.8+.25*n3(p*vec3(300.,900.,300.))*fine+.1;bR=.85;}
  diffuseColor.rgb=c;}`;
let HM = null;
export function bodyMat(paint = HUMAN, o = {}, k = {}) {
  PT = PT || { value: prints() };
  return lampLit(
    new THREE.MeshStandardMaterial({ roughness: 1, ...o }),
    (s) => {
      s.uniforms.uPrint = PT;
      s.vertexShader =
        `attribute vec3 aR;attribute vec4 aI,aC;varying vec3 vR;varying vec4 vC;varying vec3 vA;flat varying int vI;flat varying float vB;uniform float uTime;\n` +
        s.vertexShader.replace(
          '#include <begin_vertex>',
          '#include <begin_vertex>\nif(int(aI.x+.5)==9&&int(aC.a*255.+.5)==23)transformed-=normal*.0055;vR=aR;vC=aC;vA=aI.yzw/255.;vI=int(aI.x+.5);{float h=fract(dot(floor(aC.rgb*255.+.5),vec3(.137,.271,.419))),q=fract(uTime/(3.1+2.6*h)+h*7.);vB=smoothstep(0.,.018,q)*smoothstep(.055,.028,q);}',
        );
      const [fn, bd] = paint.includes('//main\n') ? paint.split('//main\n') : ['', paint];
      s.fragmentShader =
        N3 +
        fn +
        'float bR,bH;\n' +
        s.fragmentShader
          .replace('#include <map_fragment>', bd)
          .replace('#include <roughnessmap_fragment>', 'float roughnessFactor=bR;')
          .replace(
            '#include <normal_fragment_maps>',
            `{vec3 P_=-vViewPosition,sx=dFdx(P_),sy=dFdy(P_),r1=cross(sy,normal),r2=cross(normal,sx);float dt=dot(sx,r1),hx=dFdx(bH),hy=dFdy(bH);vec3 g=sign(dt)*(hx*r1+hy*r2);normal=normalize(abs(dt)*normal-g);}`,
          )
          .replace(
            '#include <aomap_fragment>',
            `#include <aomap_fragment>
      {float a=.22+.78*clamp(vA.x,0.,1.);vec3 t=vI==1?pow(vec3(a),vec3(.62,.95,1.05)):vec3(a);reflectedLight.indirectDiffuse*=t;reflectedLight.indirectSpecular*=a*a;reflectedLight.directDiffuse*=mix(vec3(1.),t,.45);reflectedLight.directSpecular*=a;}`,
          );
    },
    { shadeK: '*.7', ...k },
  );
}
export const humanMat = () => HM || (HM = bodyMat());
// ---- skeleton
const v = new THREE.Vector3();
export function skeleton(J, par) {
  const B = J.map((p, i) => {
    const b = new THREE.Bone(),
      q = par[i];
    b.position.set(...p);
    if (q >= 0) b.position.sub(v.set(...J[q]));
    b.userData.y = b.position.y;
    return b;
  });
  par.forEach((p, i) => p >= 0 && B[p].add(B[i]));
  return B;
}
const EYE = new THREE.Matrix4();
const LINE = { Hside: 1, Hpart: 1, Hcurl: 1, Hfringe: 1, Hbuzz: 1, Hold: 2, Hwavy: 3 };
export function person(o) {
  // o: f, parts, pal, tall
  if (!o.f && !o.kid && o.pal[1] && o.pal[4]) {
    const h = o.parts.find((n) => LINE[n]),
      k = LINE[h];
    if (k) {
      const [a, s = 0, x] = [].concat(o.pal[1]),
        [b, t = 0, y] = [].concat(o.pal[4]);
      o = { ...o, pal: { ...o.pal, 1: [a, s | ((k & 1) * 2) | ((k >> 1) * 64), x], 4: [b, t | 16 | (h === 'Hfringe' ? 32 : 0), y] } };
    }
  } // grown men: painted fade and sideburns
  if (!o.f && o.pal[2]) {
    const [c, s = 0] = [].concat(o.pal[2]);
    o = { ...o, pal: { ...o.pal, 2: [c, s + 64] } };
  } // tells the cloth where a man's shoulder seam sits
  const J = o.kid ? rig('M').map(small) : rig(o.f ? 'F' : 'M'),
    B = skeleton(J, PAR),
    g = new THREE.Group(),
    inv = J.map((p) => new THREE.Matrix4().makeTranslation(-p[0], -p[1], -p[2])),
    sk = new THREE.Skeleton(B, inv),
    m = [0, 1].map((l) => {
      const q = new THREE.SkinnedMesh(dress(o.kid ? shrink(join(o.parts, l)) : join(o.parts, l), o.pal), o.mat || humanMat());
      q.castShadow = q.receiveShadow = true;
      q.bind(sk, EYE);
      q.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, 0.9, 0), 1.4);
      g.add(q);
      return q;
    });
  g.add(B[0]);
  m[1].visible = false;
  const b = {};
  BONES.forEach((n, i) => (b[n] = B[i]));
  g.scale.setScalar(o.tall || 1);
  return {
    g,
    b,
    m,
    J,
    sk,
    o,
    lod(k) {
      m[0].visible = !k;
      m[1].visible = !!k;
    },
  };
}
// ---- animals
const COAT = `vec4 cell(vec2 p){vec2 i=floor(p),f=fract(p);float d=9.;vec2 b=vec2(0.);for(int x=-1;x<2;x++)for(int y=-1;y<2;y++){vec2 g=vec2(float(x),float(y)),o=vec2(h31(vec3(i+g,1.)),h31(vec3(i+g,2.)))*.62+.19,r=g+o-f;float q=dot(r,r);if(q<d){d=q;b=i+g;}}vec2 o=vec2(h31(vec3(b,1.)),h31(vec3(b,2.)))*.62+.19;return vec4(p-b-o,b);}
`;
const BEAST = `{ vec3 p=vR,c=vC.rgb*vC.rgb;int st=int(vC.a*255.+.5);float D_=length(vViewPosition),near=1.-smoothstep(8.,34.,D_),fine=1.-smoothstep(1.5,7.,D_),ax=abs(p.x),m=vA.y;bR=.78;bH=0.;
  if(vI==20){float f=n3(p*vec3(420.,150.,420.));c*=.90+.16*f3(p*vec3(9.,7.,9.))+.10*f*fine;vec3 dk=vec3(.050,.040,.034);c=mix(c,c*vec3(.46,.42,.40),clamp(m,0.,1.)*.75);c=mix(c,dk,smoothstep(.75,.97,m));c*=1.-.22*smoothstep(.55,.1,p.y);bR=mix(.80,.50,smoothstep(.85,1.,m));bH=f*.0006*fine+f3(p*vec3(26.,14.,26.))*.0030*near;}
  else if(vI==21){float f=n3(p*vec3(620.,260.,420.)),f2=f3(p*vec3(34.,20.,22.));c*=.78+.34*f2+.16*(f-.5)*fine;
    if(st==1){float w=smoothstep(.47,.50,n3(p*vec3(9.,7.,6.)+11.));c=mix(c,vec3(.62,.58,.52)*(.85+.2*f2),w);}
    c=mix(c,vec3(.70,.62,.50),.42*smoothstep(-.2,-.9,vA.z*2.-1.));c=mix(c,c*vec3(.30,.27,.26),m*(st==1?.55:.85));bR=.86;bH=(f*.0008*fine+f2*.0022*near);}
  else if(vI==22){float f=n3(p*vec3(560.,300.,300.));c*=.88+.18*f3(p*vec3(16.))+.12*(f-.5)*fine;c=mix(c,vec3(.74,.68,.57),clamp(m,0.,1.)*.92);vec3 ink=vec3(.022,.015,.011);float s=0.;vec3 h=p-vec3(0.,.742,.635);bool head=length(h)<.15&&p.z>.53;
    if(head){vec4 v=cell(vec2(atan(p.x,h.y+.05)*5.2,h.z*46.));s=(1.-smoothstep(.17,.25,length(v.xy)))*smoothstep(.060,.035,h.z)*step(-.03,h.y);float ear=smoothstep(.055,.064,h.y)*step(.03,ax);s=max(s,ear*(1.-smoothstep(.07,.078,h.y)*.9)*step(h.z,-.008));s=max(s,1.-smoothstep(.0135,.0175,length(vec3(ax-.0325,h.y-.0138,h.z-.059))));vec2 w=vec2(h.z*150.,h.y*150.);s=max(s,(1.-smoothstep(.25,.38,length(fract(w)-.5)))*step(.072,h.z)*step(h.y,-.018)*step(-.036,h.y)*step(.012,ax)*.8);}
    else{bool leg=p.y<.42&&p.z>-.52,tail=p.z<-.53;vec2 u=tail?vec2(atan(p.x,.02)*2.,(p.z+.55*max(p.y-.235,0.)*step(-1.,p.z))*17.):leg?vec2(p.z*27.+p.x*9.,p.y*27.):p.z>.30&&ax<.075&&p.y<.66?vec2(p.x*20.,p.y*20.):vec2(p.z*18.5,atan(p.x,p.y-.555)*2.55);vec4 v=cell(u);float r=length(v.xy*vec2(.86,1.)),a=atan(v.y,v.x),k=h31(vec3(v.zw,5.));
      if(leg||tail)s=1.-smoothstep(.26,.33,r+.08*sin(a*3.+k*9.));else{float brk=smoothstep(-.75,-.25,sin(a*(k>.5?3.:4.)+k*20.)+.35*n3(p*60.)),ring=smoothstep(.17,.21,r)*(1.-smoothstep(.33,.38,r+.05*sin(a*2.+k*7.)));s=ring*brk;float in_=1.-smoothstep(.20,.24,r);c=mix(c,c*vec3(.72,.60,.46),in_*.7*(1.-m));float spine=smoothstep(.13,.06,abs(atan(p.x,p.y-.555)));s=mix(s,max(s*.4,1.-smoothstep(.16,.22,r)),spine);}}
    c=mix(c,ink,clamp(s,0.,1.)*mix(1.,.80,m));bR=.70;bH=f*.0007*fine+f3(p*vec3(30.))*.0014*near;}
  else if(vI==23){float f=f3(p*vec3(18.,18.,12.));vec2 u=vec2(p.x*34.,p.z*26.);vec4 v=cell(u);float e=length(v.xy);c*=.62+.62*f;c=mix(c,vec3(.36,.34,.21),smoothstep(.03,-.10,p.y)*.7);c*=1.-.35*smoothstep(.55,.75,n3(vec3(p.x*7.,1.,p.z*9.)));bH=-smoothstep(.30,.62,e)*.0050*near+n3(p*220.)*.0004*fine;c*=1.-.35*smoothstep(.36,.62,e)*near;bR=p.y<.055?.28:.62;c*=p.y<.055?.72:1.;}
  else if(vI==24){c*=.75+.5*n3(p*900.);if(st==1){float d=dot(normalize(vec3(ax,p.yz)-vec3(.0325,.7558,.694)),vec3(.44,.05,.895));c=mix(c,vec3(.006),max(smoothstep(.86,.90,d),1.-smoothstep(.50,.62,d)));}if(st==2){vec3 d=normalize(vec3(ax,p.yz)-vec3(.0655,.0925,.915));c=mix(c,vec3(.006),1.-smoothstep(.10,.18,abs(d.z-.18)));}bR=.06;}
  else if(vI==25){c*=.7+.5*n3(p*900.);bR=.30;bH=n3(p*1100.)*.0002*fine;}
  else if(vI==26){c*=.65+.6*f3(p*vec3(40.,14.,40.));bR=.45;}
  diffuseColor.rgb=c;}`;
let BM = null;
export const beastMat = () => BM || (BM = bodyMat(COAT + '//main\n' + BEAST));
export function animal(k, parts, pal) {
  const r = rig(k),
    B = skeleton(r.J, r.P),
    g = new THREE.Group(),
    sk = new THREE.Skeleton(
      B,
      r.J.map((p) => new THREE.Matrix4().makeTranslation(-p[0], -p[1], -p[2])),
    ),
    m = [0, 1].map((l) => {
      const q = new THREE.SkinnedMesh(dress(join(parts, l), pal), beastMat());
      q.castShadow = q.receiveShadow = true;
      q.bind(sk, EYE);
      q.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, 0.6, 0), 2);
      g.add(q);
      return q;
    });
  g.add(B[0]);
  m[1].visible = false;
  const b = {};
  r.n.forEach((n, i) => (b[n] = B[i]));
  return {
    g,
    b,
    m,
    J: r.J,
    sk,
    lod(k) {
      m[0].visible = !k;
      m[1].visible = !!k;
    },
  };
}

// freezes posed people into one plain mesh, for passengers who only ever sit
export function bake(ps, lod) {
  const L = ps.map((p) => {
      p.g.updateMatrixWorld(true);
      p.sk.update();
      return p.m[lod].geometry;
    }),
    nv = L.reduce((a, g) => a + g.attributes.position.count, 0),
    ni = L.reduce((a, g) => a + g.index.count, 0),
    K = { aR: [Float32Array, 3], aI: [Uint8Array, 4], aC: [Uint8Array, 4] },
    o = new THREE.BufferGeometry(),
    P = new Float32Array(nv * 3),
    N = new Float32Array(nv * 3),
    X = new Uint32Array(ni),
    A = {};
  for (const k in K) A[k] = new K[k][0](nv * K[k][1]);
  let v = 0,
    t = 0;
  L.forEach((g, q) => {
    const M = ps[q].sk.boneMatrices,
      p = g.attributes.position.array,
      n = g.attributes.normal.array,
      bi = g.attributes.skinIndex.array,
      bw = g.attributes.skinWeight.array,
      c = g.attributes.position.count;
    for (const k in K) A[k].set(g.attributes[k].array, v * K[k][1]);
    for (let i = 0; i < c; i++) {
      let x = 0,
        y = 0,
        z = 0,
        a = 0,
        b = 0,
        d = 0;
      const px = p[i * 3],
        py = p[i * 3 + 1],
        pz = p[i * 3 + 2],
        nx = n[i * 4],
        ny = n[i * 4 + 1],
        nz = n[i * 4 + 2];
      for (let j = 0; j < 3; j++) {
        const w = bw[i * 4 + j] / 255;
        if (!w) continue;
        const m = bi[i * 4 + j] * 16;
        x += w * (M[m] * px + M[m + 4] * py + M[m + 8] * pz + M[m + 12]);
        y += w * (M[m + 1] * px + M[m + 5] * py + M[m + 9] * pz + M[m + 13]);
        z += w * (M[m + 2] * px + M[m + 6] * py + M[m + 10] * pz + M[m + 14]);
        a += w * (M[m] * nx + M[m + 4] * ny + M[m + 8] * nz);
        b += w * (M[m + 1] * nx + M[m + 5] * ny + M[m + 9] * nz);
        d += w * (M[m + 2] * nx + M[m + 6] * ny + M[m + 10] * nz);
      }
      const l = Math.hypot(a, b, d) || 1,
        e = (v + i) * 3;
      P[e] = x;
      P[e + 1] = y;
      P[e + 2] = z;
      N[e] = a / l;
      N[e + 1] = b / l;
      N[e + 2] = d / l;
    }
    const I = g.index.array;
    for (let i = 0; i < I.length; i++) X[t + i] = I[i] + v;
    v += c;
    t += I.length;
  });
  o.setAttribute('position', new THREE.BufferAttribute(P, 3));
  o.setAttribute('normal', new THREE.BufferAttribute(N, 3));
  for (const k in K) o.setAttribute(k, new THREE.BufferAttribute(A[k], K[k][1], k === 'aC'));
  o.setIndex(new THREE.BufferAttribute(X, 1));
  const m = new THREE.Mesh(o, humanMat());
  m.castShadow = m.receiveShadow = true;
  return m;
}
