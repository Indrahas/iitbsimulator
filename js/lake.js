// Powai and Vihar up close: floating water hyacinth that parts around a swimmer, wakes, ripples and spray.
import * as THREE from 'three';
import { D, U, GL, lampLit, mobile, pixels, rng, X0, Z0, WX, WZ } from './core.js';
import { addFloor, solidAt, floorAt } from './inside.js';
const N = 14;
U.uTr = { value: Array.from({ length: N }, () => new THREE.Vector4(0, 0, 99, 0)) };
U.uTrK = { value: 0 }; // where a swimmer has been: x, z, seconds ago, strength
export const FB = `float fb(vec2 p){float a=.5,s=0.;for(int i=0;i<4;i++){s+=a*vn(p);p=p*2.03+7.1;a*=.5;}return s;}
uniform vec4 uTr[${N}];uniform float uTrK;`;
// how thick the weed is at p: above .37 it floats there
export const WEED = `float weedAt(vec2 p){vec2 mu=(p+4000.)/8000.;float nd=textureLod(uMask,mu+(vec2(vn(p*.09),vn(p*.09+9.))-.5)*9./8000.,0.).g;return nd+(fb(p*.09)-.5)*.34+(vn(p*1.1)-.5)*.10-smoothstep(.50,.66,fb(p*.013+3.))*.42;}
float parted(vec2 p){float o=0.;if(uTrK>.01&&distance(p,uTr[0].xy)<26.){float j=(vn(p*3.)-.5)*.5;for(int i=0;i<${N};i++){vec4 a=uTr[i];if(a.w>0.)o=max(o,a.w*(1.-smoothstep(.50,1.0+.30*min(a.z,1.5),distance(p,a.xy)+j))*(1.-smoothstep(5.,9.5,a.z)));}}return o;}
`;
// ripples in rg, froth in b
export const WAKE = `vec3 wake(vec2 p){vec3 o=vec3(0.);if(uTrK>.01&&distance(p,uTr[0].xy)<26.){for(int i=0;i<${N};i++){vec4 a=uTr[i];if(a.w<=0.)continue;vec2 d=p-a.xy;float r=length(d)+1e-3,q=r-.30-a.z*.85;o.xy+=d/r*cos(q*9.)*exp(-q*q*7.)*a.w*exp(-a.z*.6);o.z=max(o.z,a.w*(1.-smoothstep(.05,.62+a.z*.5,r))*exp(-a.z*1.5));}}return o;}
`;
// the same sum on this side, so the swimmer can feel the weed
const fract = (x) => x - Math.floor(x),
  h21 = (x, y) => {
    let a = fract(x * 0.1031),
      b = fract(y * 0.1031),
      c = a;
    const d = a * (b + 33.33) + b * (c + 33.33) + c * (a + 33.33);
    a += d;
    b += d;
    c += d;
    return fract((a + b) * c);
  },
  vn = (x, y) => {
    const i = Math.floor(x),
      j = Math.floor(y);
    let f = x - i,
      g = y - j;
    f = f * f * (3 - 2 * f);
    g = g * g * (3 - 2 * g);
    const m = (a, b, t) => a + (b - a) * t;
    return m(m(h21(i, j), h21(i + 1, j), f), m(h21(i, j + 1), h21(i + 1, j + 1), f), g);
  },
  fb = (x, y) => {
    let a = 0.5,
      s = 0;
    for (let i = 0; i < 4; i++) {
      s += a * vn(x, y);
      x = x * 2.03 + 7.1;
      y = y * 2.03 + 7.1;
      a *= 0.5;
    }
    return s;
  };
let MK = null;
const G = (x, z) => {
  x = Math.max(0, Math.min(798.99, (x + 4000) / 10 - 0.5));
  z = Math.max(0, Math.min(798.99, (z + 4000) / 10 - 0.5));
  const i = x | 0,
    j = z | 0,
    f = x - i,
    g = z - j,
    q = (a, b) => MK[(b * 800 + a) * 4 + 1] / 255;
  return (q(i, j) * (1 - f) + q(i + 1, j) * f) * (1 - g) + (q(i, j + 1) * (1 - f) + q(i + 1, j + 1) * f) * g;
};
export function weedy(x, z) {
  if (poolAt(x, z)) return 0;
  MK = MK || pixels(D.i_mask, 800, 800);
  const t = Math.max(0, Math.min(1, (fb(x * 0.013 + 3, z * 0.013 + 3) - 0.5) / 0.16)),
    h =
      G(x + (vn(x * 0.09, z * 0.09) - 0.5) * 9, z + (vn(x * 0.09 + 9, z * 0.09 + 9) - 0.5) * 9) +
      (fb(x * 0.09, z * 0.09) - 0.5) * 0.34 +
      (vn(x * 1.1, z * 1.1) - 0.5) * 0.1 -
      t * t * (3 - 2 * t) * 0.42;
  return Math.max(0, Math.min(1, (h - 0.34) / 0.08));
}
// ---- built swimming pools: real basins with walls, a sloping tiled floor and clear water. A place files its pool here before the world is made:
// {w: the entry of D.land.water, lvl, deck: heights above the sea, x,z,s,c: middle and turn, hu,hv: half width and length, d0,d1: depth at the -v and the +v end, lanes, ladders:[[u,v]]}
export const pools = [];
const loc = (q, x, z) => {
    const a = x - q.x,
      b = z - q.z;
    return [a * q.c - b * q.s, a * q.s + b * q.c];
  },
  glob = (q, u, v) => [q.x + u * q.c + v * q.s, q.z - u * q.s + v * q.c];
export function poolAt(x, z) {
  for (const q of pools) {
    if (Math.abs(x - q.x) > 60 || Math.abs(z - q.z) > 60) continue;
    const [u, v] = loc(q, x, z);
    if (Math.abs(u) < q.hu && Math.abs(v) < q.hv) return q;
  }
  return null;
}
const down = (P, q) => P.y < q.deck - 0.4; // below the edge: the wall of the basin holds you
// a pool may lie inside a closed wall (rings of map coordinates). Whoever stood outside when he left the ground, up a tree say, comes down outside as well
export const walls = [];
const walled = (x, z) =>
    walls.some((r) => {
      let q = false;
      for (let i = 0, j = r.length - 2; i < r.length; j = i, i += 2)
        if (r[i + 1] > z !== r[j + 1] > z && x < ((r[j] - r[i]) * (z - r[i + 1])) / (r[j + 1] - r[i + 1]) + r[i]) q = !q;
      return q;
    }),
  aloft = (P) => P.tree || (P.air && !P.air.hop);
// car: getting out of one. It does not fit through the gate, so it always stands outside, even when it leans into the wall
export function poolKeep(P, x, z, car) {
  if (!walls.length) return false;
  if (car) {
    P.byCar = true;
    P.inPool = false;
  } else if (!P.byCar && !aloft(P)) P.inPool = walled(P.x, P.z);
  return !P.inPool && walled(x, z);
}
// up a tree whose bough hangs over the wall: no jump, only the way down along the trunk
export function poolOver(P) {
  if (!P.tree || !poolKeep(P, P.x, P.z)) return null;
  const a = P.tree.p[0];
  return {
    t: 'Climb down, pool wall below',
    go: () => {
      let b = null;
      for (let r = 0.8; r < 4 && !b; r += 0.4)
        for (let k = 0; k < 16; k++) {
          const x = a.x + Math.sin(k * 0.3927) * r,
            z = a.z + Math.cos(k * 0.3927) * r;
          if (
            [0, 1, 2, 3, 4].every((i) => {
              const X = x + (i ? Math.sin(i * 1.571) * 0.4 : 0),
                Z = z + (i ? Math.cos(i * 1.571) * 0.4 : 0);
              return !walled(X, Z) && !solidAt(X, Z, floorAt(X, Z, P.y));
            })
          ) {
            b = [x, z];
            break;
          }
        }
      if (!b) return;
      P.fade(0.4);
      P.x = b[0];
      P.z = b[1];
      P.y = Math.min(P.y, floorAt(b[0], b[1], P.y) + 1.2);
      P.tree = null;
      P.air = { x: 0, y: 0, z: 0 };
    },
  };
}
// may somebody on foot go to x,z? true no, false yes, null: ask the others
export function poolShut(P, x, z) {
  if (!pools.length) return null;
  if (aloft(P) && poolKeep(P, x, z)) return true;
  if (P.on || P.tree) return null;
  const t = poolAt(x, z),
    h = poolAt(P.x, P.z);
  if (h && down(P, h)) return t !== h;
  return t && P.y < t.deck + 3 ? false : null;
}
// climb out at the edge or a ladder, jump in from the deck
export function poolOffer(P) {
  if (!pools.length) return null;
  poolKeep(P, P.x, P.z);
  const h = poolAt(P.x, P.z),
    fx = Math.sin(P.cy),
    fz = Math.cos(P.cy);
  if (h && down(P, h)) {
    const [u, v] = loc(h, P.x, P.z),
      free = (x, z) => {
        for (let i = 0; i < 9; i++) {
          const r = i ? 0.34 : 0,
            a = i * 0.785,
            X = x + Math.cos(a) * r,
            Z = z + Math.sin(a) * r;
          if (poolAt(X, Z) || solidAt(X, Z, h.deck + 0.05) || Math.abs(floorAt(X, Z, h.deck + 0.1) - h.deck) > 0.35) return false;
        }
        return !P.near(x, z, 0.33, h.deck);
      };
    let best = null;
    for (const [nu, nv, d] of [
      [1, 0, h.hu - u],
      [-1, 0, h.hu + u],
      [0, 1, h.hv - v],
      [0, -1, h.hv + v],
    ]) {
      if (d > 1.15) continue;
      const [ax, az] = glob(h, u + nu, v + nv),
        s = d - 0.6 * ((ax - P.x) * fx + (az - P.z) * fz);
      if (best && s > best.s) continue;
      for (const o of [0, 0.5, -0.5, 0.9, -0.9, 1.3, -1.3]) {
        const [x, z] = glob(h, nu ? nu * (h.hu + 0.85) : u + o, nv ? nv * (h.hv + 0.85) : v + o);
        if (free(x, z)) {
          best = { s, x, z, d };
          break;
        }
      }
    }
    if (!best) return null;
    const lad = h.ladders.some((l) => Math.hypot(l[0] - u, l[1] - v) < 1.5),
      { x, z, d } = best;
    return {
      t: lad ? 'Climb up the ladder' : 'Climb out of the pool',
      go: () => {
        const yaw = Math.atan2(x - P.x, z - P.z);
        P.fade(0.25);
        P.wet = false;
        P.sw = null;
        P.v = 0;
        P.cy = P.yaw = yaw;
        P.air = {
          hop: 1,
          u: 0,
          x0: P.x,
          y0: P.y,
          z0: P.z,
          x1: x,
          y1: floorAt(x, z, h.deck + 0.1),
          z1: z,
          D: d + 0.1,
          L: Math.hypot(x - P.x, z - P.z),
          top: h.deck + 0.06,
        };
      },
    };
  }
  for (const e of [0.7, 1.2, 1.7]) {
    const q = poolAt(P.x + fx * e, P.z + fz * e);
    if (q && Math.abs(P.y - q.deck) < 0.5 && !h)
      return {
        t: 'Jump into the pool',
        go: () => {
          P.v = 0;
          P.yaw = P.cy;
          P.fade(0.2);
          P.air = { x: fx * 2.7, y: 2.4, z: fz * 2.7 };
        },
      };
  }
  return null;
}
// looking steeply down while swimming puts your face under water
let dip = 0;
export function poolDip(P, dt) {
  const q = P.fp && P.wet && poolAt(P.x, P.z),
    on = q && P.cp > (dip < -0.3 ? 0.3 : 0.46);
  dip += ((on ? -0.72 : 0) - dip) * Math.min(1, dt * 4);
  return Math.abs(dip) < 0.005 ? 0 : dip;
}
function basin(scene, q) {
  const y1 = q.deck - 0.02,
    f = (v) => q.lvl - (q.d0 + ((q.d1 - q.d0) * (v / q.hv + 1)) / 2),
    P = [],
    Nn = [],
    I = [],
    quad = (a, n) => {
      const i = P.length / 3;
      for (const [u, y, v] of a) {
        const [x, z] = glob(q, u, v);
        P.push(x, y, z);
        Nn.push(n[0] * q.c + n[2] * q.s, n[1], -n[0] * q.s + n[2] * q.c);
      }
      const [p, r, s] = a,
        c = [
          (r[1] - p[1]) * (s[2] - p[2]) - (r[2] - p[2]) * (s[1] - p[1]),
          (r[2] - p[2]) * (s[0] - p[0]) - (r[0] - p[0]) * (s[2] - p[2]),
          (r[0] - p[0]) * (s[1] - p[1]) - (r[1] - p[1]) * (s[0] - p[0]),
        ];
      c[0] * n[0] + c[1] * n[1] + c[2] * n[2] > 0 ? I.push(i, i + 1, i + 2, i, i + 2, i + 3) : I.push(i, i + 2, i + 1, i, i + 3, i + 2);
    },
    U1 = q.hu,
    V1 = q.hv;
  quad(
    [
      [-U1, f(-V1), -V1],
      [U1, f(-V1), -V1],
      [U1, f(V1), V1],
      [-U1, f(V1), V1],
    ],
    [0, 1, 0],
  );
  for (const s of [1, -1]) {
    quad(
      [
        [s * U1, f(-V1), -V1],
        [s * U1, f(V1), V1],
        [s * U1, y1, V1],
        [s * U1, y1, -V1],
      ],
      [-s, 0, 0],
    );
    quad(
      [
        [-U1, f(s * V1), s * V1],
        [U1, f(s * V1), s * V1],
        [U1, y1, s * V1],
        [-U1, y1, s * V1],
      ],
      [0, 0, -s],
    );
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(Nn, 3));
  g.setIndex(I);
  const own = { uP: { value: new THREE.Vector4(q.x, q.z, q.s, q.c) }, uQ: { value: new THREE.Vector4(q.hu, q.hv, q.lanes || 0, q.lvl) } },
    m = new THREE.MeshStandardMaterial({ roughness: 0.42 });
  lampLit(
    m,
    (s) => {
      Object.assign(s.uniforms, own);
      s.fragmentShader =
        'uniform vec4 uP,uQ;uniform float uSunI;\n' +
        s.fragmentShader
          .replace(
            '#include <color_fragment>',
            `float uw=step(vWp.y,uQ.w),dep=max(uQ.w-vWp.y,0.);
    {vec2 a=vWp.xz-uP.xy;vec3 l=vec3(a.x*uP.w-a.y*uP.z,vWp.y,a.x*uP.z+a.y*uP.w),V=vWp-cameraPosition;float d=length(V);V/=d;
    // the picture of the floor wobbles with the ripples above it
    vec2 wob=(vec2(vn(vWp.xz*1.7+uTime*.7),vn(vWp.zx*1.7-uTime*.6))-.5)*.16*min(dep,1.)*uw*step(uQ.w,cameraPosition.y);l.xz+=wob;
    vec3 n=abs(normalize(cross(dFdx(vWp),dFdy(vWp))));vec2 t=n.y>.5?l.xz:abs(a.x*uP.w-a.y*uP.z)>uQ.x-.05?l.zy:l.xy;
    vec2 e=abs(fract(t/.20)-.5),w=fwidth(t/.20)+.001;float gr=1.-smoothstep(.42,.16,max(w.x,w.y))*(1.-smoothstep(.46-w.x,.46,e.x)*0.)*smoothstep(.455-max(w.x,w.y),.485,max(e.x,e.y))*.34;
    vec3 c=mix(vec3(.50,.74,.80),vec3(.58,.80,.85),h21(floor(t/.20)))*gr;
    if(uQ.z>.5){float k=l.x/2.5+uQ.z*.5,i=floor(k),u=(fract(k)-.5)*2.5,in_=step(0.,i)*step(i,uQ.z-1.),L=0.;
      if(n.y>.5){L=max(step(abs(u),.13)*step(abs(l.z),uQ.y-2.),step(abs(u),.5)*step(abs(abs(l.z)-uQ.y+2.),.13));}
      else if(n.z*uP.w>.7||n.z>.7){L=max(step(abs(u),.13)*step(vWp.y,uQ.w-.05),step(abs(u),.5)*step(abs(vWp.y-uQ.w+.45),.13));}
      c=mix(c,vec3(.025,.05,.13),L*in_*.93);}
    c=mix(c,vec3(.12,.42,.60),step(uQ.w-.10,vWp.y)*step(n.y,.5));
    // sunlight drawn into nets by the ripples
    vec2 p=vWp.xz+vWp.y*.6;float s1=1.-abs(2.*vn(p*1.35+vec2(uTime*.33,uTime*.21))-1.),s2=1.-abs(2.*vn(p*1.9-vec2(uTime*.27,uTime*.36)+5.)-1.),cs=pow(s1*s2,5.)*2.6+pow(s1,14.)*.55;c*=1.+uw*(cs-.22)*smoothstep(0.,.5,dep)*(1.-uNight)*min(1.,uSunI*.35)*(1.-smoothstep(45.,110.,d));
    // the way of the light through water
    float path=cameraPosition.y>uQ.w?dep/max(-V.y*.75+.35,.3):d;c=mix(c,vec3(.03,.30,.42),uw*(1.-exp(-path*.17)))*mix(vec3(1.),exp(-vec3(.34,.055,.025)*path),uw);
    diffuseColor.rgb=c;}`,
          )
          .replace('#include <roughnessmap_fragment>', 'float roughnessFactor=mix(.35,.95,uw);');
    },
    { solid: 1 },
  );
  const me = new THREE.Mesh(g, m);
  me.receiveShadow = true;
  scene.add(me);
  // the surface: only what it mirrors, everything else shows through
  const sm = new THREE.ShaderMaterial({
    fog: true,
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    blending: THREE.CustomBlending,
    blendSrc: THREE.OneFactor,
    blendDst: THREE.OneMinusSrcAlphaFactor,
    uniforms: {
      fogColor: { value: new THREE.Color() },
      fogDensity: { value: 0 },
      fogNear: { value: 1 },
      fogFar: { value: 2 },
      uH: { value: new THREE.Vector4(q.hu, q.hv, 0, 0) },
    },
    vertexShader: `attribute vec2 lp;varying vec3 w;varying vec2 l;
    #include <fog_pars_vertex>
    void main(){vec4 q=modelMatrix*vec4(position,1.);w=q.xyz;l=lp;vec4 mvPosition=viewMatrix*q;gl_Position=projectionMatrix*mvPosition;
    #include <fog_vertex>
    }`,
    fragmentShader: `varying vec3 w;varying vec2 l;uniform float uTime,uWet,uNight,uSunI,uCut;uniform vec3 uEye,uWho;uniform vec4 uH;uniform sampler2D uSky;
    #include <fog_pars_fragment>
    ${GL}
    ${FB}${WAKE}
    vec3 skyAt(vec3 d){return textureLod(uSky,vec2(atan(d.z,d.x)*.15915494+.5,asin(clamp(d.y,.01,1.))*.31830989+.5),1.).rgb;}
    void main(){vec3 V=cameraPosition-w;float d=length(V),t=uTime;V/=d;vec2 p=w.xz,q=p*.55+vec2(t*.16,t*.11),q2=p.yx*1.3+vec2(-t*.22,t*.17);float a=(1.+uWet)*mix(1.,.35,smoothstep(15.,120.,d));
    vec2 g=vec2(vn(q)-vn(q+vec2(.12,0.)),vn(q)-vn(q+vec2(0.,.12)))*.55+vec2(vn(q2)-vn(q2+vec2(0.,.12)),vn(q2)-vn(q2+vec2(.12,0.)))*.32;
    if(uWet>.5){vec2 c=floor(p*1.6),f=fract(p*1.6)-.5;float r=h21(c+floor(t*1.7+h21(c)*7.)),b=fract(t*1.7+h21(c)*7.);g+=normalize(f+.001)*sin(length(f)*34.-b*14.)*smoothstep(.45,.0,length(f))*step(.72,r)*(1.-b)*.10*(1.-smoothstep(8.,45.,d));}
    vec3 wk=wake(p);vec3 N=normalize(vec3(g.x*a+wk.x*.11,1.,g.y*a+wk.y*.11));float day=1.-uNight*.93;
    if(V.y<0.){float fr=smoothstep(.30,.78,1.-abs(dot(V,N)));vec3 c=mix(vec3(.55,.80,.86),vec3(.05,.34,.44),fr)*(uSunI*.18+.12)*day;gl_FragColor=vec4(c*mix(.28,.92,fr),mix(.28,.92,fr));return;}
    float fr=.03+.97*pow(1.-max(dot(V,N),0.),5.);vec3 R_=reflect(-V,N);R_.y=abs(R_.y);vec3 rf=skyAt(R_),H=normalize(V+uSun);
    float edge=1.-smoothstep(.0,.10,min(uH.x-abs(l.x),uH.y-abs(l.y)));
    float froth=wk.z*smoothstep(.40,.86,vn(p*31.+t*1.7)*.42+vn(p*67.-t*2.3)*.33+vn(p*11.+t)*.25+wk.z*.22);
    float al=clamp(fr+froth*.55+edge*.10,0.,1.);vec3 c=rf*fr+(vec3(.72,.82,.84)*(froth*.55+edge*.10))*(uSunI*.16+.10)*day+uSunC*uSunI*pow(max(dot(H,N),0.),700.)*3.*day;
    gl_FragColor=vec4(c/max(al,.001),al);
    #include <fog_fragment>
    gl_FragColor.rgb*=gl_FragColor.a;
    }`,
  });
  sm.onBeforeCompile = (s) => {
    const o = s.uniforms;
    Object.assign(o, U);
  };
  const sg = new THREE.BufferGeometry(),
    K = [
      [-U1, -V1],
      [U1, -V1],
      [U1, V1],
      [-U1, V1],
    ];
  sg.setAttribute(
    'position',
    new THREE.Float32BufferAttribute(
      K.flatMap(([u, v]) => {
        const [x, z] = glob(q, u, v);
        return [x, q.lvl, z];
      }),
      3,
    ),
  );
  sg.setAttribute('lp', new THREE.Float32BufferAttribute(K.flat(), 2));
  sg.setIndex([0, 2, 1, 0, 3, 2]);
  const sf = new THREE.Mesh(sg, sm);
  sf.layers.set(1);
  sf.renderOrder = 6;
  scene.add(sf);
  const y = f(-V1),
    k = f(V1) - y;
  addFloor({
    x: q.x,
    z: q.z,
    hw: U1,
    hl: V1,
    s: q.s,
    c: q.c,
    y,
    ...(Math.abs(k) > 0.01 ? { k, n: 200, run: 0.5, rise: k / ((2 * V1) / 0.5) } : {}),
  });
}
export function makeLake(scene) {
  for (const q of pools) basin(scene, q);
  const veil = pools.length ? document.createElement('div') : null;
  if (veil) {
    veil.style.cssText =
      'position:fixed;inset:0;pointer-events:none;display:none;background:radial-gradient(ellipse at 50% 35%,rgba(60,170,190,.22),rgba(4,60,84,.55))';
    const c = document.querySelector('canvas');
    c?.parentNode ? c.parentNode.insertBefore(veil, c.nextSibling) : document.body.prepend(veil);
  }
  let had = false;
  // a mask of both lakes, so nothing grows on the bank
  const c = document.createElement('canvas');
  c.width = c.height = 1024;
  const g = c.getContext('2d');
  g.fillStyle = '#000';
  g.fillRect(0, 0, 1024, 1024);
  g.fillStyle = '#fff';
  for (const w of D.land.water) {
    if (!/^(Powai|Vihar) Lake$/.test(w.n)) continue;
    g.beginPath();
    for (const r of w.r) {
      for (let i = 0; i < r.length; i += 2) g[i ? 'lineTo' : 'moveTo'](((r[i] - X0) / WX) * 1024, ((r[i + 1] - Z0) / WZ) * 1024);
      g.closePath();
    }
    g.fill('evenodd');
  }
  const lk = new THREE.CanvasTexture(c);
  lk.flipY = false;
  lk.generateMipmaps = false;
  lk.minFilter = THREE.LinearFilter;
  // one plant: a rosette of round leaves on bulbous stalks, and a spike of flowers that only some of them get
  const P = [],
    Nn = [],
    T = [],
    I = [],
    R = rng(9),
    v = (x, y, z, nx, ny, nz, a, b) => {
      P.push(x, y, z);
      Nn.push(nx, ny, nz);
      T.push(a, b);
      return P.length / 3 - 1;
    };
  for (let l = 0; l < 8; l++) {
    const a = l * 2.4 + R() * 0.5,
      e = 0.35 + l * 0.1 + R() * 0.12,
      L = 0.085 + R() * 0.05,
      ca = Math.cos(a),
      sa = Math.sin(a),
      bx = ca * L * Math.cos(e),
      bz = sa * L * Math.cos(e),
      by = L * Math.sin(e) * 1.25,
      w = 0.052 + R() * 0.018,
      q = 0.055 + R() * 0.02,
      t = [ca * Math.cos(e * 0.55), Math.sin(e * 0.55), sa * Math.cos(e * 0.55)],
      s = [-sa, 0, ca],
      n = [-ca * Math.sin(e * 0.55), Math.cos(e * 0.55), -sa * Math.sin(e * 0.55)];
    const k = [
      v(ca * 0.01 - s[0] * 0.009, -0.02, sa * 0.01 - s[2] * 0.009, ca, 0.4, sa, 0, 0.1),
      v(ca * 0.01 + s[0] * 0.009, -0.02, sa * 0.01 + s[2] * 0.009, ca, 0.4, sa, 0, 0.1),
      v(bx + s[0] * 0.008, by, bz + s[2] * 0.008, ca, 0.4, sa, 0, 0.55),
      v(bx - s[0] * 0.008, by, bz - s[2] * 0.008, ca, 0.4, sa, 0, 0.55),
    ];
    I.push(k[0], k[1], k[2], k[0], k[2], k[3]);
    const m = v(bx + t[0] * q * 0.8 - n[0] * 0.008, by + t[1] * q * 0.8 - n[1] * 0.008, bz + t[2] * q * 0.8 - n[2] * 0.008, ...n, 0, 0.95),
      o = [];
    for (let j = 0; j < 12; j++) {
      const f = (j / 11) * 6.283,
        u = Math.sin(f) * w,
        d = (1 - Math.cos(f)) * q;
      o.push(
        v(
          bx + t[0] * d + s[0] * u,
          by + t[1] * d,
          bz + t[2] * d + s[2] * u,
          n[0] + s[0] * Math.sin(f) * 0.35,
          n[1],
          n[2] + s[2] * Math.sin(f) * 0.35,
          0,
          0.62 + (0.3 * (1 - Math.cos(f))) / 2,
        ),
      );
    }
    for (let j = 0; j < 11; j++) I.push(m, o[j + 1], o[j]);
  }
  for (let l = 0; l < 9; l++) {
    const y = 0.15 + l * 0.013,
      a = l * 2.4,
      ca = Math.cos(a) * 0.032,
      sa = Math.sin(a) * 0.032,
      k = [
        v(-sa * 0.7, y, ca * 0.7, ca * 20, 0.6, sa * 20, 1, 0.6),
        v(sa * 0.7, y, -ca * 0.7, ca * 20, 0.6, sa * 20, 1, 0.6),
        v(ca * 1.2 + sa * 0.5, y + 0.03, sa * 1.2 - ca * 0.5, ca * 20, 0.6, sa * 20, 1, 1),
        v(ca * 1.2 - sa * 0.5, y + 0.03, sa * 1.2 + ca * 0.5, ca * 20, 0.6, sa * 20, 1, 1),
      ];
    I.push(k[0], k[1], k[2], k[0], k[2], k[3]);
  }
  const n = mobile ? 44 : 84,
    sz = mobile ? 0.42 : 0.3,
    q = new THREE.InstancedBufferGeometry();
  q.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
  q.setAttribute('normal', new THREE.Float32BufferAttribute(Nn, 3));
  q.setAttribute('aB', new THREE.Float32BufferAttribute(T, 2));
  q.setIndex(I);
  q.instanceCount = n * n;
  const lvl = { value: 0 },
    m = new THREE.MeshStandardMaterial({ side: THREE.DoubleSide, roughness: 0.66 });
  lampLit(
    m,
    (s) => {
      Object.assign(s.uniforms, { uLk: { value: lk }, uLvl: lvl });
      s.vertexShader =
        `attribute vec2 aB;varying vec3 vC;uniform vec3 uEye;uniform float uTime,uWet,uLvl;uniform sampler2D uMask,uLk;\n${GL.split('float ign')[0]}${FB}${WEED}
    float hs(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
    ` +
        s.vertexShader.replace(
          '#include <begin_vertex>',
          `float id=float(gl_InstanceID);vec2 c=floor(uEye.xz/${sz})+vec2(mod(id,${n}.),floor(id/${n}.))-${n / 2}.;float r1=hs(c),r2=hs(c+31.7),r3=hs(c*1.3+7.1);vec2 p=(c+vec2(r1,r2))*${sz};float R0=${((n * sz) / 2).toFixed(2)},dd=distance(p,uEye.xz);
      float k=smoothstep(.355,.42,weedAt(p)+(r3-.5)*.03)*step(.6,textureLod(uLk,(p-vec2(${X0}.,${Z0}.))/vec2(${WX}.,${WZ}.),0.).r)*(1.-smoothstep(R0*.70,R0*.98,dd+r3*1.5)),op=parted(p);
      vec2 aw=vec2(0.);if(op>.001){aw=normalize(p-uTr[0].xy+.001)*op*.35;}k*=1.-op*.97;
      float a=r1*6.283,sc=(1.05+1.15*r2)*k;vec3 q=position;q*=1.-step(.5,aB.x)*step(r3,.90);q.xz=mat2(cos(a),-sin(a),sin(a),cos(a))*q.xz;q*=sc;q.xz+=vec2(sin(uTime*1.1+p.x*.9+p.y*.4),cos(uTime*.9+p.y*.8))*.05*q.y*(1.+uWet);
      float bob=sin(uTime*1.3+p.x*.7+p.y*.5)*.008;vec3 transformed=vec3(p.x+aw.x,k>.02?uLvl+bob+.004:-9999.,p.y+aw.y)+q;
      {vec3 n0=normal;n0.xz=mat2(cos(a),-sin(a),sin(a),cos(a))*n0.xz;vNormal=normalize(normalMatrix*n0);}vec3 lf=mix(vec3(.052,.105,.020),vec3(.125,.195,.036),r2)*mix(.35,1.12,aB.y);lf=mix(lf,vec3(.24,.20,.06),step(.93,r1)*.6);vC=mix(lf,mix(vec3(.24,.15,.40),vec3(.42,.31,.60),aB.y),step(.5,aB.x));`,
        );
      s.fragmentShader =
        'varying vec3 vC;\n' +
        s.fragmentShader
          .replace('#include <color_fragment>', 'diffuseColor.rgb=vC;')
          .replace(
            '#include <normal_fragment_begin>',
            '#include <normal_fragment_begin>\nnormal=normalize(normalize(vNormal)+(viewMatrix*vec4(0.,.9,0.,0.)).xyz);',
          );
    },
    { solid: 1 },
  );
  const me = new THREE.Mesh(q, m);
  me.frustumCulled = false;
  me.receiveShadow = true;
  me.visible = false;
  me.renderOrder = 6;
  me.layers.set(1);
  scene.add(me);
  // ---- spray
  const C = mobile ? 60 : 140,
    sp = new Float32Array(C * 3).fill(-9999),
    vel = new Float32Array(C * 4),
    pg = new THREE.BufferGeometry();
  pg.setAttribute('position', new THREE.BufferAttribute(sp, 3));
  const dots = (() => {
    const c = document.createElement('canvas');
    c.width = c.height = 32;
    const g = c.getContext('2d'),
      r = g.createRadialGradient(16, 16, 1, 16, 16, 15);
    r.addColorStop(0, 'rgba(255,255,255,1)');
    r.addColorStop(0.5, 'rgba(255,255,255,.7)');
    r.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = r;
    g.fillRect(0, 0, 32, 32);
    return new THREE.CanvasTexture(c);
  })();
  const pts = new THREE.Points(
    pg,
    new THREE.PointsMaterial({ size: 0.055, map: dots, color: '#dfe9ea', transparent: true, opacity: 0.75, depthWrite: false }),
  );
  pts.frustumCulled = false;
  pts.visible = false;
  pts.renderOrder = 7;
  pts.layers.set(1);
  scene.add(pts);
  let nx = 0,
    live = 0;
  const T_ = U.uTr.value;
  let gone = 0,
    lx = 0,
    lz = 0;
  return {
    plants: me,
    spray(x, y, z, n, pw, vx = 0, vz = 0) {
      for (let i = 0; i < n; i++) {
        const k = nx++ % C,
          a = Math.random() * 6.283,
          r = Math.random();
        sp[k * 3] = x + Math.cos(a) * r * 0.12;
        sp[k * 3 + 1] = y + 0.02;
        sp[k * 3 + 2] = z + Math.sin(a) * r * 0.12;
        vel[k * 4] = vx + Math.cos(a) * r * pw * 0.55;
        vel[k * 4 + 1] = pw * (0.45 + Math.random() * 0.8);
        vel[k * 4 + 2] = vz + Math.sin(a) * r * pw * 0.55;
        vel[k * 4 + 3] = y;
      }
      live = 1.6;
      pts.material.color.setScalar(0.25 + 0.7 * (1 - U.uNight.value));
    },
    // called every frame; sw is null or where the swimmer is and how hard the water is being worked
    tick(dt, cam, sw) {
      if (veil) {
        const q = cam.position.y < 60 && poolAt(cam.position.x, cam.position.z),
          u = q && cam.position.y < q.lvl - 0.03 && cam.position.y > q.lvl - 4;
        if (u !== veil.on) {
          veil.on = u;
          veil.style.display = u ? 'block' : 'none';
        }
        if (sw && !had && poolAt(sw.x, sw.z)) this.spray(sw.x, q ? q.lvl : poolAt(sw.x, sw.z).lvl, sw.z, 26, 2.2);
        had = !!sw;
      }
      let w = null;
      if (cam.position.y < 130)
        for (const l of D.land.water)
          if (/^(Powai|Vihar) Lake$/.test(l.n)) {
            const b = l.bb,
              d = Math.hypot(
                Math.max(0, b[0] - cam.position.x, cam.position.x - b[2]),
                Math.max(0, b[1] - cam.position.z, cam.position.z - b[3]),
              );
            if (d < (n * sz) / 2 && cam.position.y - l.lvl < 16) w = l;
          }
      me.visible = !!w;
      if (w) lvl.value = w.lvl;
      if (U.uTrK.value || sw) {
        for (const a of T_) a.z += dt;
        gone += dt;
        if (sw) {
          const d = Math.hypot(sw.x - lx, sw.z - lz);
          if (d > 0.42 || gone > 0.7) {
            T_.unshift(T_.pop().set(sw.x, sw.z, 0, sw.k));
            lx = sw.x;
            lz = sw.z;
            gone = 0;
          } else {
            T_[0].x = sw.x;
            T_[0].y = sw.z;
          }
          U.uTrK.value = 1;
        } else if (T_[0].z > 10) U.uTrK.value = 0;
      }
      if (live > 0) {
        live -= dt;
        pts.visible = live > 0;
        for (let k = 0; k < C; k++) {
          if (sp[k * 3 + 1] < -900) continue;
          vel[k * 4 + 1] -= 9.8 * dt;
          for (let j = 0; j < 3; j++) sp[k * 3 + j] += vel[k * 4 + j] * dt;
          if (sp[k * 3 + 1] < vel[k * 4 + 3]) sp[k * 3 + 1] = -9999;
        }
        pg.attributes.position.needsUpdate = true;
      }
    },
  };
}
