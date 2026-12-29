// Extruded footprints with procedural facades. One mesh for campus, one for the neighbourhood.
import * as THREE from 'three';
import { split } from './split.js';
import { D, U, GL, ground, farGround, rng, lampLit, Geo, col, mobile, buildingAt, pixels } from './core.js';
import { obb, resample, SURF, onRoad } from './world.js';
import { box as solid } from './solid.js';
// style ids used by the shader
const ST = { out: 0, verandah: 1, tower: 2, concrete: 3, flats: 4, bungalow: 5, glass: 6, jali: 7, shed: 8, plain: 9 };
const OLD = new Set([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11]);
function look(b, R) {
  const n = b.n || '',
    pick = (a) => a[Math.floor(R() * a.length)];
  if (b.c === 'out')
    return [
      b.h > 24 ? ST.flats : ST.out,
      pick(
        b.h > 24
          ? ['#d9d2c4', '#cfc4b2', '#d8cfc6', '#c9bfae', '#dcd6cc']
          : ['#c8bda8', '#bfb39d', '#c9b8a0', '#b8b2a4', '#cbbfae', '#a9b3b8'],
      ),
    ];
  if (/Main Building/.test(n)) return [ST.concrete, '#ebe8de'];
  if (/^Central Library/.test(n)) return [ST.jali, '#e3e6e6'];
  if (/Convocation/.test(n)) return [ST.plain, '#ecd9c6'];
  if (/Mehta School/.test(n)) return [ST.flats, '#e8b765'];
  if (/Victor Menezes|Rahul Bajaj|ASPIRE|Desai Sethi|Nanoelec/.test(n)) return [ST.glass, pick(['#dfe3e2', '#e6e2d8'])];
  if (/KReSIT/.test(n)) return [ST.concrete, '#d8a27c'];
  if (b.c === 'hostel')
    return OLD.has(b.hn) && b.h < 16
      ? [ST.verandah, pick(['#efe2c4', '#ecdcc0', '#f0e6d0'])]
      : [ST.tower, pick(['#eeece6', '#e9e8e4', '#f1eee6'])];
  if (b.c === 'academic')
    return /Lab|Shed|Bay|Workshop|Facility|Substation/i.test(n) && b.h < 13
      ? [ST.shed, pick(['#d9cfb8', '#d3cbb9', '#cfd2c8'])]
      : [ST.concrete, pick(['#e6e1d3', '#dedbd0', '#e9dfc9', '#d9ddd9', '#ead9ba'])];
  if (b.t === 'bungalow') return [ST.bungalow, pick(['#efe6d2', '#eadcc4', '#f0ead9'])];
  if (b.c === 'home') return [ST.flats, pick(['#ece3d0', '#e7d8c0', '#e9cfb4', '#dfe0d6', '#f0e7d6'])];
  if (b.c === 'guest') return [ST.flats, '#efe3cc'];
  return [b.h < 8 ? ST.plain : ST.concrete, pick(['#e2dac8', '#dcd5c6', '#e4d6bd'])];
}
const area2 = (r) => {
  let a = 0;
  for (let i = 0, j = r.length - 2; i < r.length; j = i, i += 2) a += r[j] * r[i + 1] - r[i] * r[j + 1];
  return a;
};
// drawn windows for the kit (see kit.js): the same walls, any height, any place
export const facade = {
  geo: () => new Geo(['aF', 4], ['aG', 4]),
  mat: null,
  wall(G, x1, z1, x2, z2, y0, y1, o) {
    const dx = x2 - x1,
      dz = z2 - z1,
      L = Math.hypot(dx, dz),
      nx = dz / L,
      nz = -dx / L,
      k = G.count,
      up = o.up ?? (y0 > D.buildings[o.b]?.yl + 1.8 ? o.fh : 0),
      g = D.buildings[o.b]?.gid ?? -9;
    for (const [x, z, u] of [
      [x1, z1, 0],
      [x2, z2, L],
    ])
      for (const y of [y0, y1])
        G.v(x, y, z, nx, 0, nz, o.c, {
          aF: [u, y - y0 + up, o.fh, L],
          aG: [o.H + up, L < 2.2 ? 9 : (ST[o.style] ?? 3), o.clean ? -1 - o.seed : o.seed, g],
        });
    G.ix.push(k, k + 1, k + 2, k + 2, k + 1, k + 3);
  },
  mesh(scene, G) {
    const m = new THREE.Mesh(G.build(), this.mat);
    m.castShadow = m.receiveShadow = true;
    scene.add(m);
    return m;
  },
};
const rev = (r) => {
  const o = [];
  for (let i = r.length - 2; i >= 0; i -= 2) o.push(r[i], r[i + 1]);
  return o;
};
// Procedural walls. Openings are traced a little way into the wall, so windows and verandahs have real depth.
const WALL = `uniform float uSel,uHov;varying vec4 vF,vG;varying vec3 vNw;vec3 facadeGlow;float wRough,wGlass;vec2 pdir;
float bx(vec2 a,vec2 b,vec2 f,vec2 w){vec2 s=smoothstep(a-w,a+w,f)*(1.-smoothstep(b-w,b+w,f));return s.x*s.y;}
`;
const FACADE = `
  float u=vF.x,v=vF.y,fh=vF.z,L=vF.w,H=vG.x,st=vG.y,cn=vG.z<-.5?1.:0.,sd=cn>.5?-1.-vG.z:vG.z;vec3 wall=diffuseColor.rgb;float lit=0.;facadeGlow=vec3(0.);
  vec3 Nw=normalize(vNw),Vw=normalize(cameraPosition-vWp),Tw=normalize(cross(Nw,vec3(0.,1.,0.)));if(dot(Vw,Nw)<0.){Nw=-Nw;}
  float cs=max(dot(Vw,Nw),.08);pdir=vec2(-dot(Vw,Tw),-Vw.y)/cs;float cd=length(cameraPosition-vWp),nr=1.-smoothstep(40.,190.,cd);
  float bw0=st<.5?3.4:st<1.5?3.6:st<2.5?3.1:st<3.5?3.:st<4.5?4.2:st<5.5?4.6:st<6.5?1.8:st<7.5?.8:st<8.5?5.:6.;
  float nb=max(1.,floor(L/bw0+.3)),bw=L/nb;vec2 q=vec2(u/bw,v/fh),c=floor(q),f=q-c,sc=vec2(bw,fh);
  vec2 w=vec2(length(vec2(dFdx(u),dFdy(u)))/bw,length(vec2(dFdx(v),dFdy(v)))/fh);float far=smoothstep(.35,1.1,max(w.x,w.y));
  float r1=h21(c+sd*17.3),r2=h21(c*1.7+sd*5.1+3.),body=step(v,H-.01)*step(.0,v);
  vec3 det_=mix(vec3(1.),det(7.,vec2(u,v)*.21),nr)*mix(vec3(1.),det(7.,vec2(u,v)*.043),.6);det_=mix(det_,vec3(1.),cn*.78);wall*=det_;
  vec3 glassC=mix(vec3(.018,.024,.027),vec3(.30,.27,.22)*(.35+.4*r1),step(r2,.24)*.6);float win=0.,avg=.28,open_=0.;vec3 inC=vec3(0.);
  #define P2(d) (f+pdir*(d)/sc)
  #define REC(A,B,d) {open_=bx(A,B,f,w);vec2 g=P2(d);float bk=bx(A,B,g,w+.004);win=open_*bk;float mu=min(abs(g.x-(A.x+B.x)*.5)*bw,1e3);float fr=1.-smoothstep(.02,.03+w.x*bw,min(mu,min(min(g.x-A.x,B.x-g.x)*bw,min(g.y-A.y,B.y-g.y)*fh)));inC=mix(wall*mix(.42,.95,step(g.y,A.y)),vec3(.32,.31,.29),0.);wall=mix(wall,inC,open_*(1.-bk)*(1.-far));wall=mix(wall,vec3(.26,.25,.235),open_*bk*fr*(1.-far));win*=1.-fr*.95*(1.-far);}
  if(st<.5){REC(vec2(.24,.3),vec2(.76,.74),.13)avg=.22;}
  else if(st<1.5){ // open verandah behind terracotta columns and a parapet
    vec3 tc=vec3(.40,.145,.07)*det_;float op=bx(vec2(.055,.37),vec2(.945,.90),f,w);wall=mix(wall,tc,max(smoothstep(.0,.03,f.y)*(1.-smoothstep(.10,.13,f.y)),1.-smoothstep(.045,.07,min(f.x,1.-f.x)))*.92);wall*=1.-.35*bx(vec2(.1,.16),vec2(.9,.33),f,w)*step(.5,fract(f.y*17.))*(1.-smoothstep(.2,.5,w.y*17.));
    vec2 g=P2(1.6);float c2=floor(q.x+pdir.x*1.6/bw),r3=h21(vec2(c2,c.y)+sd*7.7),gx=fract(g.x);vec3 bk=vec3(.50,.44,.33)*.62;float door=bx(vec2(.16,.0),vec2(.40,.70),vec2(gx,g.y),w),wn=bx(vec2(.54,.32),vec2(.86,.70),vec2(gx,g.y),w);bk=mix(bk,vec3(.13,.055,.03),door);bk=mix(bk,mix(vec3(.02,.025,.03),vec3(.2,.17,.13),step(r3,.3)),wn);
    if(g.y>.95){bk=vec3(.40,.36,.30)*.55;}if(g.y<.03){bk=vec3(.24,.18,.14)*.8;}float dep=clamp(1.-abs(pdir.y)*.05,.5,1.);bk*=.62*dep*(.6+.5*smoothstep(1.,.3,g.y));float cloth=step(.62,r1)*bx(vec2(.12+.3*r2,.40),vec2(.34+.3*r2,.62),f,w);bk=mix(bk,mix(vec3(.5,.12,.08),vec3(.12,.22,.42),r2)*.8,cloth);
    wall=mix(wall,bk,op*(1.-far));wall=mix(wall,mix(wall,vec3(.17,.115,.08),.5),far);lit=op*step(.45,r3)*(.25+.75*max(door*.4,wn));avg=.0;win=0.;}
  else if(st<2.5){float pn=bx(vec2(.14,.08),vec2(.86,.98),f,w)*step(r2,.13);vec3 pc=r1<.36?vec3(.58,.055,.03):r1<.7?vec3(.80,.46,.02):vec3(.70,.18,.03);wall=mix(wall,pc*det_,pn*(1.-far*.6));REC(vec2(.27,.3),vec2(.73,.78),.24)avg=.24;}
  else if(st<3.5){float k=step(f.y,.62);REC(vec2(.02,.34),vec2(.98,.84),.38)float mm=min(fract(f.x*2.),1.-fract(f.x*2.));wall=mix(wall,vec3(.42,.41,.38),win*(1.-smoothstep(.03,.05+w.x*2.,mm))*.0);avg=.40;}
  else if(st<4.5){REC(vec2(.1,.34),vec2(.42,.76),.16)float w1=win,b=bx(vec2(.53,.05),vec2(.95,.9),f,w);vec2 g=P2(1.3);vec3 bk=wall*.40;float dr=bx(vec2(.58,.0),vec2(.88,.72),g,w);bk=mix(bk,vec3(.03,.035,.04),dr*.9);if(g.x<.53||g.x>.95)bk=wall*.5;if(g.y>.95)bk=wall*.36;if(g.y<.02)bk=vec3(.16,.13,.11);float rail=step(f.y,.36)*max(step(.80,f.y/.36),step(.55,fract(f.x*bw*7.))*(1.-smoothstep(.3,.7,w.x*bw*7.))+.35*smoothstep(.3,.7,w.x*bw*7.));bk=mix(bk,vec3(.13,.12,.11),rail*.85);wall=mix(wall,bk,b*(1.-far));wall*=mix(1.,.84,far*.7);win=w1*(1.-b);lit=b*step(.36,f.y)*step(.5,r2)*.7;avg=.2;}
  else if(st<5.5){float fr2=bx(vec2(.27,.3),vec2(.73,.76),f,w);wall=mix(wall,vec3(.24,.10,.05),fr2*(1.-far)*.9);REC(vec2(.3,.34),vec2(.7,.72),.14)avg=.15;}
  else if(st<6.5){float m=min(f.x,1.-f.x);win=smoothstep(.03,.03+w.x,m)*smoothstep(.16,.16+w.y,f.y);wall=mix(wall,vec3(.55,.56,.56),.4);glassC=vec3(.022,.05,.06)*(.7+.6*r2);avg=.78;}
  else if(st<7.5){float bay=fract(u/9.),jl=step(.13,bay)*step(bay,.87)*step(.12,fract(v/(fh*2.)));vec2 js=vec2(.8,.55),j0=vec2(u,v)/js;j0.x+=floor(j0.y)*.5;vec2 j=fract(j0),jp=j+pdir*.24/js;float jw=max(w.x*bw/.8,w.y*fh/.55);vec2 jb=vec2(jw)*.6+.01;float hole=bx(vec2(.17,.2),vec2(.83,.8),j,jb),thr=bx(vec2(.17,.2),vec2(.83,.8),jp,jb);float fa=smoothstep(.3,1.,jw);wall=mix(wall,mix(mix(wall*.55,vec3(.035,.04,.04),thr),wall*.62,fa),mix(hole,.55,fa)*jl);lit=hole*jl*.55;avg=0.;win=0.;}
  else if(st<8.5){REC(vec2(.12,.5),vec2(.88,.86),.14)wall*=1.-.22*step(v,1.1);wall*=1.-.12*(1.-far)*step(.5,fract(u*3.2))*(1.-smoothstep(.2,.6,w.x*bw*3.2));avg=.25;}
  else{REC(vec2(.4,.35),vec2(.6,.75),.12)avg=.08;}
  win=mix(win,avg,far)*body;
  // weathering: black algae running down from parapets, red soil splashed up from the ground
  float g1=vn(vec2(u*1.5+sd*9.,v*.07)),g3=vn(vec2(u*5.+sd*3.,v*.16)),g2=vn(vec2(u*.17,v*.21)+sd*31.),old=(st>5.5&&st<6.5?.25:st<2.5&&st>1.5?.6:1.)*(.5+.5*h21(vec2(sd,sd*3.)));
  float stain=smoothstep(.42,.9,g1*.62+g3*.38)*(.18+.82*smoothstep(H*.25,H,v))*old;wall*=mix(vec3(1.),vec3(.40,.41,.37),stain*.62*(1.-cn*.85));wall*=1.-.14*g2*(1.-cn*.7);
  wall=mix(wall,vec3(.23,.125,.075),(1.-smoothstep(.05,.95,v+.35*g3))*.42*(1.-cn*.7));wall*=mix(mix(.66,.86,cn),1.,smoothstep(0.,1.6,v));
  diffuseColor.rgb=mix(wall,glassC,win);wGlass=win;wRough=mix(.93,.09,win*(1.-far*.35));
  float occ=step(1.-.46*(st<.5?.8:st<2.5?1.25:st>2.5&&st<3.5?.55:1.),r1);occ=mix(occ,.4,far);
  vec3 lc=r2<.6?vec3(1.,.74,.42):r2<.85?vec3(.80,.92,1.):vec3(1.,.58,.24);
  facadeGlow=lc*(win*occ*(.55+.60*r1)*mix(1.,.45,step(r2,.24))+lit*(st>6.5&&st<7.5?.5:1.)*body*.55*(.5+dot(wall,vec3(1.))))*uNight*(.5+.6*smoothstep(.1,.95,f.y));
  float me=abs(vG.w-uSel)<.5?1.:abs(vG.w-uHov)<.5?.45:0.;
  facadeGlow+=vec3(1.,.42,.12)*me*(.13+.06*sin(uTime*3.4));diffuseColor.rgb=mix(diffuseColor.rgb,vec3(1.,.55,.22),me*.24);`;
const std = (o = {}) => new THREE.MeshStandardMaterial({ roughness: 0.92, ...o }),
  ROUGH = (s) => s.fragmentShader.replace('#include <roughnessmap_fragment>', 'float roughnessFactor=wRough;');
function facadeMat() {
  return lampLit(
    std({ vertexColors: true, side: THREE.DoubleSide }),
    (s) => {
      s.vertexShader =
        'attribute vec4 aF,aG;varying vec4 vF,vG;varying vec3 vNw;\n' +
        s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvF=aF;vG=aG;vNw=normal;');
      s.fragmentShader = s.fragmentShader
        .replace('void main() {', SURF + WALL + 'void main() {')
        .replace('#include <color_fragment>', '#include <color_fragment>\n{' + FACADE + '}')
        .replace('lamp()*uNight*2.6;', 'lamp()*uNight*2.*exp(-max(vF.y,0.)*.16)+facadeGlow;');
      s.fragmentShader = ROUGH(s);
    },
    { shadeK: '*exp(-max(vF.y,0.)*.13)' },
  );
}
function roofMat() {
  return lampLit(
    std({ vertexColors: true, side: THREE.DoubleSide }),
    (s) => {
      s.vertexShader =
        'attribute vec2 aId;varying vec2 vId;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvId=aId;');
      s.fragmentShader = s.fragmentShader
        .replace('void main() {', 'varying vec2 vId;uniform float uSel,uHov;float wRough;\n' + SURF + 'void main() {')
        .replace(
          '#include <color_fragment>',
          `#include <color_fragment>
  {vec2 p=vWp.xz;float nr=1.-smoothstep(120.,500.,length(vWp-cameraPosition)),n=vn(p*.45),k=vId.y;wRough=.94;
  if(k>1.5){diffuseColor.rgb*=mix(1.,.72+.5*(.5+.5*sin(p.x*21.+p.y*8.)),nr*.6)*(.75+.4*vn(p*.2));wRough=.5;diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.24,.115,.06),.35*smoothstep(.55,.8,n));}
  else if(k>.5){diffuseColor.rgb*=mix(vec3(1.),det(8.,vec2(p.x+p.y*.2,p.y-p.x*.2)*.36),nr*.9)*(.72+.5*vn(p*.6));diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.10,.11,.05),.4*smoothstep(.6,.85,n));}
  else{diffuseColor.rgb*=mix(vec3(1.),det(7.,p*.15),nr)*(.62+.5*n);diffuseColor.rgb*=1.-.45*smoothstep(.55,.8,vn(p*.16+9.)*.7+.3*vn(p*1.7));}
  diffuseColor.rgb*=1.-.3*uWet;wRough=mix(wRough,.25,uWet*.8);float me=abs(vId.x-uSel)<.5?1.:abs(vId.x-uHov)<.5?.45:0.;diffuseColor.rgb=mix(diffuseColor.rgb,vec3(1.,.55,.22),me*.45);totalEmissiveRadiance+=vec3(1.,.42,.12)*me*(.12+.06*sin(uTime*3.4));}`,
        )
        .replace('lamp()*uNight*2.6', 'lamp()*uNight*.25');
      s.fragmentShader = ROUGH(s);
    },
    { shadeK: '*.3' },
  );
}
const trimMat = () =>
  lampLit(
    std({ vertexColors: true, side: THREE.DoubleSide }),
    (s) => {
      s.fragmentShader = s.fragmentShader
        .replace('void main() {', SURF + 'void main() {')
        .replace(
          '#include <color_fragment>',
          '#include <color_fragment>\n{vec2 p=vec2(vWp.x+vWp.z,vWp.y+vWp.x*.2);diffuseColor.rgb*=mix(vec3(1.),det(7.,p*.3),.8)*(.78+.3*vn(p*.8));diffuseColor.rgb*=1.-.4*smoothstep(.5,.85,vn(vWp.xz*1.1+vWp.y*.15));}',
        );
    },
    { shadeK: '*.5' },
  );
export function makeBuildings(scene) {
  const wm = (facade.mat = facadeMat()),
    rm = roofMat(),
    out = {},
    tanks = [],
    boxes = [],
    solar = [],
    ac = [],
    X = new Geo(),
    boards = [],
    sat = pixels(D.i_sat, 800, 800),
    roadPts = [];
  D.roads.ways.forEach((w) => {
    if (w.c && w.w >= 2) resample(w, 6).forEach((p) => roadPts.push(p));
  });
  for (const camp of [true, false]) {
    const W = new Geo(['aF', 4], ['aG', 4]),
      R = new Geo(['aId', 2]);
    for (const b of D.buildings) {
      if ((b.c !== 'out') !== camp) continue;
      const rr = rng(b.i * 97 + 5);
      if (b.open) {
        b.top = b.open + b.h;
        b.base = b.open - 0.2;
        continue;
      }
      if (b.roof) {
        if (b.a < 4000) canopy(R, b);
        continue;
      }
      const [st0, hex0] = look(b, rr),
        st = b.style ?? st0,
        own = b.col && col(b.col),
        v_ = [(rr() - 0.5) * 0.012, (rr() - 0.5) * 0.05, (rr() - 0.5) * 0.045],
        c = own || col(hex0).offsetHSL(...v_),
        H = b.h,
        nf = Math.max(1, Math.round(H / (st === 6 ? 4 : st === 8 ? 5 : 3.4))),
        fh = H / nf,
        sd = rr(),
        tc = b.trim ? col(b.trim) : c.clone().multiplyScalar(0.93),
        dk = col(b.plinth || '#8d877b');
      const base = Math.min(b.yl, b.y) - 0.2,
        rings = b.r.map((r, i) => (area2(r) > 0 === (i === 0) ? r : rev(r))),
        tile = st === 5 || (b.c === 'home' && H < 8 && b.r.length === 1 && b.r[0].length <= 12),
        par = tile ? 0 : H > 4 ? 0.95 : 0.3;
      b.top = base + H + par;
      b.base = base;
      b.st = st;
      let door = null,
        dd = 1e9;
      for (const r of rings)
        for (let i = 0; i < r.length; i += 2) {
          const j = (i + 2) % r.length,
            x1 = r[i],
            z1 = r[i + 1],
            x2 = r[j],
            z2 = r[j + 1],
            dx = x2 - x1,
            dz = z2 - z1,
            L = Math.hypot(dx, dz);
          if (L < 0.05) continue;
          const nx = dz / L,
            nz = -dx / L,
            k = W.count,
            stl = L < 2.2 ? 9 : st;
          for (const [x, z, u] of [
            [x1, z1, 0],
            [x2, z2, L],
          ])
            for (const y of [-4, H + par]) W.v(x, base + y, z, nx, 0, nz, c, { aF: [u, y, fh, L], aG: [H, stl, sd, b.gid] });
          W.ix.push(k, k + 1, k + 2, k + 2, k + 1, k + 3);
          if (!camp && H > 9 && L > 5) X.ledge(x1, z1, x2, z2, nx, nz, -0.1, 0.16, base + H + par - 0.12, base + H + par + 0.1, tc);
          if (!camp || L < 1) continue;
          // sunshades, slabs, coping, plinth, balconies, air conditioners and drain pipes, as real geometry that casts shadows
          if (par) X.ledge(x1, z1, x2, z2, nx, nz, -0.25, 0.14, base + H + par - 0.05, base + H + par + 0.13, tc);
          if (H > 4) X.ledge(x1, z1, x2, z2, nx, nz, 0, 0.13, base - 1, base + 0.5, dk);
          const bw0 = { 1: 3.6, 2: 3.1, 3: 3, 0: 3.4, 4: 4.2, 5: 4.6, 8: 5, 9: 6 }[st] || 5,
            nb = Math.max(1, Math.floor(L / bw0 + 0.3)),
            bw = L / nb,
            tx = dx / L,
            tz = dz / L,
            at = (u) => [x1 + tx * u, z1 + tz * u];
          if (L > 2.6)
            for (let q = 0; q < nf; q++) {
              const y = base + q * fh;
              if (st === 3) X.ledge(x1, z1, x2, z2, nx, nz, 0, 0.62, y + fh * 0.86, y + fh * 0.86 + 0.13, tc);
              else if (st === 1) {
                X.ledge(x1, z1, x2, z2, nx, nz, 0, 0.5, y + fh * 0.92, y + fh * 0.92 + 0.16, tc);
                X.ledge(x1, z1, x2, z2, nx, nz, 0, 0.12, y + fh * 0.34, y + fh * 0.375, tc);
              } else if (st === 4 || st === 5 || st === 2 || st === 9 || st === 8) {
                for (let e = 0; e < nb && e < 40; e++) {
                  const [a0, a1] = { 4: [0.06, 0.46], 5: [0.24, 0.76], 2: [0.22, 0.78], 9: [0.36, 0.64], 8: [0.1, 0.9] }[st];
                  if (st === 2 && q % 1 === 0 && rr() < 0.0) continue;
                  const A = at((e + a0) * bw),
                    B = at((e + a1) * bw),
                    h = { 4: 0.8, 5: 0.76, 2: 0.82, 9: 0.79, 8: 0.9 }[st];
                  X.ledge(A[0], A[1], B[0], B[1], nx, nz, 0, st === 2 ? 0.42 : 0.55, y + fh * h, y + fh * h + 0.09, tc, 1);
                  if (st === 4 && q > 0 && b.h > 7) {
                    const E = at((e + 0.53) * bw),
                      F = at((e + 0.95) * bw);
                    X.ledge(E[0], E[1], F[0], F[1], nx, nz, 0, 1.0, y - 0.06, y + 0.12, tc, 1);
                    X.ledge(E[0], E[1], F[0], F[1], nx, nz, 0.92, 1.0, y + 0.12, y + fh * 0.32, rr() < 0.5 ? tc : dk, 1);
                  }
                  if (rr() < (b.c === 'home' ? 0.1 : 0.07)) {
                    const G = at((e + a1 + 0.06) * bw);
                    ac.push([G[0] + nx * 0.22, y + fh * 0.42, G[1] + nz * 0.22, Math.atan2(nx, nz)]);
                  }
                }
              }
              if (st === 3 && q > 0 && rr() < 0.35) {
                const G = at((0.1 + rr() * 0.8) * L);
                ac.push([G[0] + nx * 0.25, y + fh * 0.1, G[1] + nz * 0.25, Math.atan2(nx, nz)]);
              }
            }
          if (L > 7 && H > 5)
            for (let u = 1.2 + rr() * 3; u < L - 1; u += 11 + rr() * 9) {
              const A = at(u),
                B = at(u + 0.11);
              X.ledge(A[0], A[1], B[0], B[1], nx, nz, 0.02, 0.13, base, base + H, rr() < 0.5 ? dk : tc, 1);
            }
          if (r === rings[0] && L > 4.5 && b.n && b.c !== 'home') {
            const mx = (x1 + x2) / 2 + nx * 3,
              mz = (z1 + z2) / 2 + nz * 3;
            let m = 1e9;
            for (const p of roadPts) {
              const d = (p[0] - mx) ** 2 + (p[1] - mz) ** 2;
              if (d < m) m = d;
            }
            m -= Math.min(L, 20) * 6;
            if (m < dd && !buildingAt(mx, mz) && !D.cleared?.(mx, mz)) {
              dd = m;
              door = { x: (x1 + x2) / 2, z: (z1 + z2) / 2, nx, nz, tx, tz, L };
            }
          }
        }
      if (camp && door && b.a > 90 && H > 3.2) ((b.door = door), porch(X, boards, b, door, base, tc));
      // roof slab
      const V = (r) => {
          const a = [];
          for (let i = 0; i < r.length; i += 2) a.push(new THREE.Vector2(r[i], r[i + 1]));
          return a;
        },
        ct = V(rings[0]),
        hl = rings.slice(1).map(V),
        all = ct.concat(...hl),
        T = THREE.ShapeUtils.triangulateShape(ct, hl);
      const o = obb(b.r[0]),
        hip = tile && b.a / (o.w * o.h) > 0.62,
        sheet = st === 8 && b.a > 200,
        rk = tile ? 1 : sheet ? 2 : 0,
        rc = tile
          ? col(['#a8512f', '#9c4a2d', '#b25c37'][Math.floor(rr() * 3)])
          : col(
              camp
                ? st === 8
                  ? ['#8f9a9c', '#4f7ea2', '#a7a49a'][Math.floor(rr() * 3)]
                  : ['#aaa598', '#9d998e', '#b5afa2', '#a69b8b'][Math.floor(rr() * 4)]
                : ['#a59f93', '#98938a', '#b0a99b', '#6f8ea6'][Math.floor(rr() * (H < 9 ? 4 : 3))],
            );
      if (b.rcol) rc.set(b.rcol);
      else if (!tile && b.a > 450) {
        const q = (((b.z + 4000) / 10) | 0) * 800 + (((b.x + 4000) / 10) | 0),
          s_ = new THREE.Color().setRGB(sat[q * 4] / 255, sat[q * 4 + 1] / 255, sat[q * 4 + 2] / 255, THREE.SRGBColorSpace),
          g_ = s_.g - s_.r;
        if (g_ < 0.03) rc.lerp(s_, 0.62);
      } // roof tone as the satellite sees it
      const y = base + H,
        k = R.count;
      all.forEach((p) => R.v(p.x, y, p.y, 0, 1, 0, rc, { aId: [b.gid, rk] }));
      for (const t of T) {
        const [A, B, C] = t.map((i) => all[i]);
        (B.x - A.x) * (C.y - A.y) - (B.y - A.y) * (C.x - A.x) < 0
          ? R.ix.push(k + t[0], k + t[1], k + t[2])
          : R.ix.push(k + t[0], k + t[2], k + t[1]);
      }
      if (hip) {
        hipRoof(R, o, y, rc, b.gid);
        b.top += 2;
      } else if (camp && H > 6 && b.a > 120 && !/Convocation/.test(b.n || '')) {
        // roof clutter: stair heads, black water tanks, solar panels
        const cl = Math.min(16, 2 + Math.floor(b.a / 200));
        for (let q = 0, tr = 0; q < cl && tr < 90; tr++) {
          const a = (rr() - 0.5) * o.w * 0.86,
            e = (rr() - 0.5) * o.h * 0.86,
            x = o.x + a * Math.cos(o.a) - e * Math.sin(o.a),
            z = o.z + a * Math.sin(o.a) + e * Math.cos(o.a);
          if (
            buildingAt(x, z) !== b ||
            buildingAt(x + 2.4, z) !== b ||
            buildingAt(x - 2.4, z) !== b ||
            buildingAt(x, z + 2.4) !== b ||
            buildingAt(x, z - 2.4) !== b
          )
            continue;
          if (q === 0) boxes.push([x, y, z, o.a, c]);
          else if (b.c === 'hostel' || b.c === 'academic' ? rr() < 0.5 : rr() < 0.15)
            for (let g = 0; g < 3; g++) solar.push([x + g * 4.5, y, z, o.a]);
          else tanks.push([x, y, z, 0.8 + rr() * 0.5]);
          q++;
        }
      }
      if (/Convocation/.test(b.n || '')) zigzag(R, rings[0], base, b.gid, b);
    }
    const w = new THREE.Mesh(W.build(), wm),
      r = new THREE.Mesh(R.build(), rm);
    w.castShadow = r.castShadow = w.receiveShadow = r.receiveShadow = true;
    scene.add(w, r);
    split(scene, w, 450, true);
    split(scene, r, 450, true);
    if (camp) {
      out.walls = w;
      out.roofs = r;
    }
  }
  const trim = new THREE.Mesh(X.build(), trimMat());
  trim.castShadow = trim.receiveShadow = true;
  scene.add(trim);
  split(scene, trim, 450);
  nameBoards(scene, boards);
  if (!D.ownCorridor) corridor(scene);
  const M = new THREE.Matrix4(),
    inst = (g, m, a, f) => {
      const I = new THREE.InstancedMesh(g, m, a.length);
      a.forEach((p, i) => {
        f(M, p);
        I.setMatrixAt(i, M);
        if (p[4]?.isColor) I.setColorAt(i, p[4]);
      });
      I.castShadow = !mobile;
      I.receiveShadow = true;
      scene.add(I);
    },
    Q = new THREE.Quaternion(),
    P = new THREE.Vector3(),
    Sc = new THREE.Vector3(),
    Y = new THREE.Vector3(0, 1, 0),
    lm = (o) => lampLit(std(o), null, { shadeK: '*.3' });
  const tg = new THREE.CylinderGeometry(0.75, 0.8, 1.5, 12);
  tg.translate(0, 0.95, 0);
  inst(tg, lm({ color: '#1d1f21', roughness: 0.55 }), tanks, (m, p) =>
    m.compose(P.set(p[0], p[1], p[2]), Q.identity(), Sc.setScalar(p[3])),
  );
  const bg = new THREE.BoxGeometry(4.2, 2.8, 3.4);
  bg.translate(0, 1.4, 0);
  inst(bg, lm(), boxes, (m, p) => m.compose(P.set(p[0], p[1], p[2]), Q.setFromAxisAngle(Y, -p[3]), Sc.setScalar(1)));
  const sg = new THREE.BoxGeometry(4.3, 0.08, 2.4);
  sg.rotateX(0.3);
  sg.translate(0, 0.75, 0);
  const so = solar.filter((p) => buildingAt(p[0], p[2]) && buildingAt(p[0] + 2, p[2]) && buildingAt(p[0] - 2, p[2]));
  inst(sg, lm({ color: '#0e1a33', roughness: 0.18, metalness: 0.3 }), so, (m, p) =>
    m.compose(P.set(p[0], p[1], p[2]), Q.identity(), Sc.setScalar(1)),
  );
  const ag = new THREE.BoxGeometry(0.85, 0.6, 0.36);
  inst(ag, lm({ color: '#c9c7bd', roughness: 0.6 }), ac, (m, p) =>
    m.compose(P.set(p[0], p[1], p[2]), Q.setFromAxisAngle(Y, p[3]), Sc.setScalar(1)),
  );
  city(scene);
  return out;
}
// entrance: steps, doors, a canopy on two posts and the building's name
function porch(X, boards, b, d, base, c) {
  const g = Math.max(ground(d.x + d.nx * 2, d.z + d.nz * 2), base),
    w = Math.min(d.L * 0.7, b.a > 900 ? 7 : 4.4),
    A = (u) => [d.x + d.tx * u, d.z + d.tz * u],
    [a0, a1] = [A(-w / 2), A(w / 2)],
    Q = [-w / 2, 0, w / 2].some((u) => {
      const p = A(u);
      return onRoad(p[0] + d.nx * 2.9, p[1] + d.nz * 2.9, -1, 0.5);
    })
      ? 0.9
      : 0,
    dk = col('#5b4636'),
    st = col('#a39b8c'),
    top = Math.min(g + 3.1, base + b.h - 0.2);
  X.ledge(a0[0], a0[1], a1[0], a1[1], d.nx, d.nz, 0, 3 - Q, top, top + 0.24, c, 1);
  for (const u of [-w / 2 + 0.25, w / 2 - 0.25]) {
    const p = A(u);
    solid(p[0] + d.nx * (2.7 - Q), p[1] + d.nz * (2.7 - Q), 0.3, 0.3, Math.atan2(d.nx, d.nz));
    X.box(p[0] + d.nx * (2.7 - Q), g - 0.6, p[1] + d.nz * (2.7 - Q), 0.3, top - g + 0.6, 0.3, c, Math.atan2(d.nx, d.nz));
  }
  for (let i = 0; i < 3; i++)
    X.ledge(a0[0], a0[1], a1[0], a1[1], d.nx, d.nz, 0, 2.2 - i * 0.35 - Q * 0.5, g - 0.4, g + 0.14 + i * 0.14, st, 1);
  const p0 = A(-Math.min(1.3, w * 0.3)),
    p1 = A(Math.min(1.3, w * 0.3));
  X.ledge(p0[0], p0[1], p1[0], p1[1], d.nx, d.nz, 0, 0.06, g + 0.4, Math.min(g + 2.75, top), dk, 1);
  boards.push({
    n: b.it?.n || b.n,
    x: d.x + d.nx * (3.04 - Q),
    z: d.z + d.nz * (3.04 - Q),
    y: top + 0.58,
    nx: d.nx,
    nz: d.nz,
    w,
    a: b.a,
    c: b.c,
  });
}
function nameBoards(scene, L) {
  const seen = new Set();
  L = L.sort((a, b) => b.a - a.a)
    .filter(
      (b) => !seen.has(b.n + Math.round(b.x / 40) + Math.round(b.z / 40)) && seen.add(b.n + Math.round(b.x / 40) + Math.round(b.z / 40)),
    )
    .slice(0, 128);
  const c = document.createElement('canvas');
  c.width = c.height = 2048;
  const g = c.getContext('2d');
  g.fillStyle = '#1c4f8c';
  g.fillRect(0, 0, 2048, 2048);
  g.fillStyle = '#fbfaf3';
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  const P = [],
    N = [],
    T = [],
    I = [];
  L.forEach((b, i) => {
    const cx = (i % 4) * 512,
      cy = ((i / 4) | 0) * 64,
      t = b.n.replace(/Department of /, '').toUpperCase();
    g.font = '600 40px Mukta,sans-serif';
    const z = Math.min(1, 484 / g.measureText(t).width);
    g.font = `600 ${40 * z}px Mukta,sans-serif`;
    g.fillText(t, cx + 256, cy + 34);
    g.strokeStyle = '#fbfaf3';
    g.lineWidth = 2;
    g.strokeRect(cx + 5, cy + 5, 502, 54);
    const w = Math.min(b.w, 5.6) / 2,
      h = w / 8,
      tx = b.nz,
      tz = -b.nx,
      k = P.length / 3;
    for (const [s, v] of [
      [-1, -1],
      [1, -1],
      [1, 1],
      [-1, 1],
    ]) {
      P.push(b.x + tx * s * w, b.y + v * h, b.z + tz * s * w);
      N.push(b.nx, 0, b.nz);
      T.push((cx + (s + 1) * 256) / 2048, 1 - (cy + (1 - v) * 32) / 2048);
    }
    I.push(k, k + 1, k + 2, k, k + 2, k + 3);
  });
  const q = new THREE.BufferGeometry();
  q.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
  q.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3));
  q.setAttribute('uv', new THREE.Float32BufferAttribute(T, 2));
  q.setIndex(I);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  const m = new THREE.Mesh(
    q,
    lampLit(std({ map: t, side: THREE.DoubleSide, roughness: 0.5 }), (s) => {
      s.fragmentShader = s.fragmentShader.replace('lamp()*uNight*2.6', '(lamp()+.35)*uNight*1.6');
    }),
  );
  m.receiveShadow = true;
  scene.add(m);
}
// Mumbai around the campus: 39,000 buildings from Overture Maps as boxes, heights from satellite
function city(scene) {
  const B = D.cityB,
    n = B.length / 8,
    v = new DataView(B.buffer),
    a = new Float32Array(n * 8),
    R = rng(33);
  for (let i = 0; i < n; i++) {
    const o = i * 8,
      x = v.getInt16(o, true) / 5,
      z = v.getInt16(o + 2, true) / 5,
      w = B[o + 4] / 2,
      l = B[o + 5] / 2,
      h = B[o + 7] / 2;
    a.set([x, farGround(x, z) - 1.2, z, h + 1.2, w, l, (B[o + 6] / 255) * Math.PI, R()], i * 8);
  }
  const g = new THREE.InstancedBufferGeometry(),
    P = [],
    N = [],
    T = [],
    I = [];
  for (const [nx, ny, nz] of [
    [1, 0, 0],
    [-1, 0, 0],
    [0, 0, 1],
    [0, 0, -1],
    [0, 1, 0],
  ]) {
    const u = nx ? [0, 0, -nx] : [nz || 1, 0, 0],
      w = ny ? [0, 0, -1] : [0, 1, 0],
      k = P.length / 3;
    for (const [s, t] of [
      [-1, -1],
      [1, -1],
      [1, 1],
      [-1, 1],
    ]) {
      P.push(nx / 2 + (u[0] * s) / 2 + (w[0] * t) / 2, ny ? 1 : (t + 1) / 2, nz / 2 + (u[2] * s) / 2 + (w[2] * t) / 2);
      N.push(nx, ny, nz);
      T.push((s + 1) / 2, (t + 1) / 2);
    }
    I.push(k, k + 1, k + 2, k, k + 2, k + 3);
  }
  g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(T, 2));
  g.setIndex(I);
  // in squares of 1.5 km, each drawn only when it is in view
  const cells = new Map();
  for (let i = 0; i < n; i++) {
    const k = Math.floor(a[i * 8] / 1500) + '|' + Math.floor(a[i * 8 + 2] / 1500);
    (cells.get(k) || cells.set(k, []).get(k)).push(i);
  }
  const VX = 'attribute vec4 iA,iB;vec3 tn(vec3 p,float a){float c=cos(a),s=sin(a);return vec3(p.x*c-p.z*s,p.y,p.x*s+p.z*c);}\n',
    BV = 'vec3 transformed=iA.xyz+tn(position*vec3(iB.x,iA.w,iB.y),iB.z);';
  const m = lampLit(
    std({ side: THREE.DoubleSide }),
    (s) => {
      s.uniforms.fT = { value: D.farTex };
      s.vertexShader =
        VX +
        'varying vec4 vC;varying vec3 vK;\n' +
        s.vertexShader
          .replace('#include <beginnormal_vertex>', 'vec3 objectNormal=tn(normal,iB.z);')
          .replace(
            '#include <begin_vertex>',
            BV +
              'vC=vec4(uv.x*(abs(normal.x)>.5?iB.y:iB.x),uv.y*iA.w,iA.w,iB.w);vK=vec3(normal.y,abs(normal.x)>.5?iB.y:iB.x,abs(normal.x));',
          );
      s.fragmentShader = s.fragmentShader
        .replace('void main() {', 'varying vec4 vC;varying vec3 vK;uniform sampler2D uSat,fT;float wRough;vec3 cg;\n' + 'void main() {')
        .replace(
          '#include <color_fragment>',
          `{float H=vC.z,r=vC.w,r2=fract(r*17.31),r3=fract(r*91.7);vec2 p=vWp.xz;cg=vec3(0.);wRough=.92;float mx=max(abs(p.x),abs(p.y));vec3 sc=mx<3990.?texture2D(uSat,(p+4000.)/8000.).rgb:texture2D(fT,(p+9000.)/18000.).rgb;
      if(vK.x>.5){float grn=smoothstep(.0,.05,sc.g-sc.r);vec3 rf=mix(sc*1.25,vec3(.34,.32,.29)*(.7+.5*r2),grn*.8+.1);if(H<9.)rf=mix(rf,r2<.22?vec3(.07,.20,.42):r2<.5?vec3(.30,.29,.28):rf,.6);diffuseColor.rgb=rf*(.75+.45*vn(p*.7+r*9.));}
      else{vec3 wl=H<9.?(r2<.2?vec3(.42,.52,.55):r2<.4?vec3(.55,.42,.32):r2<.6?vec3(.50,.47,.40):vec3(.40,.33,.27)):(r2<.35?vec3(.62,.57,.48):r2<.6?vec3(.60,.60,.57):r2<.78?vec3(.55,.45,.36):r2<.9?vec3(.60,.50,.40):vec3(.46,.50,.52));
      float fh=3.2,bw=mix(2.6,3.9,r3),nb=max(1.,floor(vK.y/bw+.4));vec2 q=vec2(vC.x/vK.y*nb,vC.y/fh),c=floor(q),f=q-c;vec2 w=fwidth(q);float fa=smoothstep(.4,1.1,max(w.x,w.y));float a=h21(c+r*31.+vK.z*7.),wd=smoothstep(.2-w.x,.2+w.x,f.x)*(1.-smoothstep(.78-w.x,.78+w.x,f.x))*smoothstep(.3-w.y,.3+w.y,f.y)*(1.-smoothstep(.8-w.y,.8+w.y,f.y));wd=mix(wd,.27,fa);if(H<9.)wd*=mix(step(.45,a),.55,fa);
      float bal=H>14.?step(.55,fract(c.x*.5+r))*.35*(1.-fa*.5):0.;wl*=1.-bal*step(f.y,.35)*.4-.25*bal;wl*=.72+.36*vn(vec2(vC.x*.6+r*50.,vC.y*.05))+.0;wl*=mix(.7,1.,smoothstep(0.,5.,vC.y));
      if(H>38.&&r3>.75){wd=mix(step(.08,f.x)*step(.14,f.y),.8,fa);wl=vec3(.5,.52,.53);}
      diffuseColor.rgb=mix(wl,vec3(.035,.045,.05),wd*.92);wRough=mix(.92,.15,wd);cg=(a<.6?vec3(1.,.82,.52):vec3(.85,.93,1.))*wd*mix(step(.52,a),.45,fa)*uNight*.85;}}`,
        )
        .replace('lamp()*uNight*2.6;', 'lamp()*uNight*.6+cg;');
      s.fragmentShader = ROUGH(s);
    },
    { noShade: 1, solid: 1 },
  );
  const dm = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, side: THREE.DoubleSide });
  dm.onBeforeCompile = (s) => {
    s.vertexShader = VX + s.vertexShader.replace('#include <begin_vertex>', BV);
  };
  dm.customProgramCacheKey = () => 'cityDepth';
  for (const L of cells.values()) {
    const q = new THREE.InstancedBufferGeometry(),
      A = new Float32Array(L.length * 8),
      box = new THREE.Box3(),
      lo = new THREE.Vector3(),
      up = new THREE.Vector3();
    L.forEach((i, k) => {
      const o = i * 8,
        r = Math.hypot(a[o + 4], a[o + 5]);
      A.set(a.subarray(o, o + 8), k * 8);
      box.expandByPoint(lo.set(a[o] - r, a[o + 1], a[o + 2] - r));
      box.expandByPoint(up.set(a[o] + r, a[o + 1] + a[o + 3], a[o + 2] + r));
    });
    q.index = g.index;
    for (const k in g.attributes) q.setAttribute(k, g.attributes[k]);
    const ib = new THREE.InstancedInterleavedBuffer(A, 8);
    q.setAttribute('iA', new THREE.InterleavedBufferAttribute(ib, 4, 0));
    q.setAttribute('iB', new THREE.InterleavedBufferAttribute(ib, 4, 4));
    q.instanceCount = L.length;
    q.boundingBox = box;
    q.boundingSphere = box.getBoundingSphere(new THREE.Sphere());
    const me = new THREE.Mesh(q, m);
    me.renderOrder = 5;
    me.castShadow = me.receiveShadow = true;
    me.customDepthMaterial = dm;
    scene.add(me);
  }
}
function hipRoof(R, o, y, c, id, k_ = 1) {
  const e = 0.7,
    w = o.w / 2 + e,
    h = o.h / 2 + e,
    rh = Math.min(w, h) * 0.62,
    co = Math.cos(o.a),
    si = Math.sin(o.a),
    lng = w >= h,
    k = Math.abs(w - h),
    P = (a, b, yy) => [o.x + a * co - b * si, yy, o.z + a * si + b * co],
    r1 = lng ? P(-k, 0, y + rh) : P(0, -k, y + rh),
    r2 = lng ? P(k, 0, y + rh) : P(0, k, y + rh),
    q = [P(-w, -h, y - 0.15), P(w, -h, y - 0.15), P(w, h, y - 0.15), P(-w, h, y - 0.15)];
  const F = lng
    ? [
        [q[0], q[1], r2, r1],
        [q[1], q[2], r2],
        [q[2], q[3], r1, r2],
        [q[3], q[0], r1],
      ]
    : [
        [q[0], q[1], r1],
        [q[1], q[2], r2, r1],
        [q[2], q[3], r2],
        [q[3], q[0], r1, r2],
      ];
  for (const f of F) {
    const A = new THREE.Vector3(...f[0]),
      n = new THREE.Vector3(...f[1])
        .sub(A)
        .cross(new THREE.Vector3(...f[2]).sub(A))
        .normalize(),
      s = n.y < 0 ? -1 : 1;
    n.multiplyScalar(s);
    const k0 = R.count;
    f.forEach((p) => R.v(...p, n.x, n.y, n.z, c, { aId: [id, k_] }));
    for (let i = 1; i < f.length - 1; i++) s > 0 ? R.ix.push(k0, k0 + i, k0 + i + 1) : R.ix.push(k0, k0 + i + 1, k0 + i);
  }
}
function canopy(R, b) {
  const c = col('#c9c2b2'),
    y = ground(b.x, b.z) + 3.5,
    r = b.r[0],
    n = r.length / 2,
    k = R.count;
  for (const yy of [y, y + 0.35]) for (let i = 0; i < n; i++) R.v(r[i * 2], yy, r[i * 2 + 1], 0, yy > y ? 1 : -1, 0, c, { aId: [-9, 0] });
  const T = THREE.ShapeUtils.triangulateShape(
    Array.from({ length: n }, (_, i) => new THREE.Vector2(r[i * 2], r[i * 2 + 1])),
    [],
  );
  for (const t of T) {
    R.ix.push(k + t[0], k + t[1], k + t[2], k + n + t[0], k + n + t[2], k + n + t[1]);
  }
  for (let i = 0; i < n; i++) {
    const j = (i + 1) % n;
    R.ix.push(k + i, k + j, k + n + i, k + n + i, k + j, k + n + j);
  }
}
function zigzag(R, r, base, id, b_, k_ = 0) {
  // the folded-plate canopy around the Convocation Hall
  const c = col('#f1e2d2');
  for (let i = 0; i < r.length; i += 2) {
    const j = (i + 2) % r.length,
      dx = r[j] - r[i],
      dz = r[j + 1] - r[i + 1],
      L = Math.hypot(dx, dz);
    if (L < 4) continue;
    const n = Math.max(2, Math.round(L / 2.6) * 2),
      nx = dz / L,
      nz = -dx / L;
    let p = -1;
    for (let k = 0; k <= n; k++) {
      const t = k / n,
        y = base + (k % 2 ? 5.3 : 4.1),
        x = r[i] + dx * t,
        z = r[i + 1] + dz * t,
        q = R.count,
        s = k % 2 ? 0.3 : -0.3;
      R.v(x, y, z, (dx / L) * s, 0.95, (dz / L) * s, c, { aId: [id, k_] });
      R.v(x + nx * 4, y - 0.1, z + nz * 4, (dx / L) * s, 0.95, (dz / L) * s, c, { aId: [id, k_] });
      if (k) R.ix.push(p, p + 1, q, q, p + 1, q + 1);
      p = q;
    }
  }
}
function corridor(scene) {
  // Infinity Corridor: a covered walk on columns that follows the ground
  const G = new Geo(),
    c = col('#d9d2c2'),
    pc = col('#a5563a');
  for (const w of D.roads.ways) {
    if (!/Infinit/.test(w.name)) continue;
    const P = resample(w, 5);
    let pv = -1;
    P.forEach((p, i) => {
      const a = P[Math.max(0, i - 1)],
        b = P[Math.min(P.length - 1, i + 1)],
        l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1,
        tx = (b[0] - a[0]) / l,
        tz = (b[1] - a[1]) / l,
        y = ground(p[0], p[1]) + 3.5,
        k = G.count,
        hw = 2.7;
      for (const [s, h, ny] of [
        [-1, 0, -1],
        [1, 0, -1],
        [1, 0.32, 1],
        [-1, 0.32, 1],
      ])
        G.v(p[0] - tz * s * hw, y + h, p[1] + tx * s * hw, 0, ny, 0, c);
      if (i % 1 === 0)
        for (const s of [-1, 1])
          (solid(p[0] - tz * s * 2.4, p[1] + tx * s * 2.4, 0.3, 0.3, 0),
            G.box(p[0] - tz * s * 2.4, y - 3.8, p[1] + tx * s * 2.4, 0.3, 3.9, 0.3, pc));
      if (pv >= 0)
        for (let q = 0; q < 4; q++) {
          const e = (q + 1) % 4;
          G.ix.push(pv + q, pv + e, k + q, k + q, pv + e, k + e);
        }
      pv = k;
    });
  }
  const m = new THREE.Mesh(G.build(), trimMat());
  m.castShadow = m.receiveShadow = true;
  scene.add(m);
}
