// Terrain, painted ground, water, roads, lamps, sky and time of day.
import * as THREE from 'three';
import { split } from './split.js';
import { X0, Z0, X1, Z1, S, WX, WZ, U, D, GL, ground, farGround, rng, lampLit, Geo, col, lite, pixels, buildingAt } from './core.js';
import { FB, WEED, WAKE } from './lake.js';
const Q = lite ? 2048 : 4096,
  K = Q / WX;
const path = (g, r) => {
  g.beginPath();
  for (const q of r) {
    for (let i = 0; i < q.length; i += 2) g[i ? 'lineTo' : 'moveTo']((q[i] - X0) * K, (q[i + 1] - Z0) * K);
    g.closePath();
  }
};
const line = (g, w) => {
  g.beginPath();
  w.n.forEach((n, i) => {
    const p = D.roads.nodes[n];
    g[i ? 'lineTo' : 'moveTo']((p[0] - X0) * K, (p[1] - Z0) * K);
  });
};
function obb(r) {
  // longest-edge aligned box, good enough for courts and pitches
  let b = 0,
    a = 0;
  for (let i = 0; i < r.length; i += 2) {
    const j = (i + 2) % r.length,
      dx = r[j] - r[i],
      dz = r[j + 1] - r[i + 1],
      l = dx * dx + dz * dz;
    if (l > b) {
      b = l;
      a = Math.atan2(dz, dx);
    }
  }
  const c = Math.cos(a),
    s = Math.sin(a);
  let x0 = 1e9,
    x1 = -1e9,
    y0 = 1e9,
    y1 = -1e9;
  for (let i = 0; i < r.length; i += 2) {
    const u = r[i] * c + r[i + 1] * s,
      v = -r[i] * s + r[i + 1] * c;
    x0 = Math.min(x0, u);
    x1 = Math.max(x1, u);
    y0 = Math.min(y0, v);
    y1 = Math.max(y1, v);
  }
  const u = (x0 + x1) / 2,
    v = (y0 + y1) / 2;
  return { x: u * c - v * s, z: u * s + v * c, a, w: x1 - x0, h: y1 - y0 };
}
export { obb };
const canvas = (w, h) => {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return c;
};
const asTex = (c, srgb, an = 8) => {
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  t.anisotropy = an;
  t.flipY = false;
  return t;
};
function paint() {
  const QH = Math.round(WZ * K),
    cv = canvas(Q, QH),
    g = cv.getContext('2d'),
    R = rng(3),
    A = D.land.areas,
    T = D.tree,
    k2 = 1024 / WX;
  // base colour: Sentinel-2, December 2026. Canopy pixels are lifted, since the trees themselves are drawn on top.
  const px = pixels(D.i_sat, 800, 800),
    mk = pixels(D.i_mask, 800, 800),
    s = canvas(328, 320),
    sg = s.getContext('2d'),
    im = sg.createImageData(328, 320);
  for (let j = 0; j < 320; j++)
    for (let i = 0; i < 328; i++) {
      const q = ((j + 242) * 800 + i + 212) * 4,
        o = (j * 328 + i) * 4,
        nd = mk[q + 1] / 255,
        v = Math.min(1, Math.max(0, (nd - 0.32) / 0.35)),
        n = (R() - 0.5) * 10;
      const c = [px[q], px[q + 1], px[q + 2]],
        G = [112, 121, 62],
        S = [158, 132, 96],
        l = (c[0] + c[1] + c[2]) / 3;
      for (let e = 0; e < 3; e++)
        im.data[o + e] = v * (G[e] * 0.72 + c[e] * 0.42) + (1 - v) * (S[e] * 0.55 + Math.min(200, c[e]) * 0.45) + n;
      im.data[o + 3] = 255;
    }
  sg.putImageData(im, 0, 0);
  g.imageSmoothingQuality = 'high';
  g.drawImage(s, 0, 0, Q, QH);
  // surface kinds: red = bare soil, green = paving, blue = leaf litter, the rest is grass
  const Qs = lite ? 1024 : 2048,
    Ks = Qs / WX,
    sp = canvas(Qs, Math.round(WZ * Ks)),
    h = sp.getContext('2d');
  h.fillStyle = 'rgb(26,0,14)';
  h.fillRect(0, 0, Qs, sp.height);
  const blot = (ctx, k, n, col, r0, r1) => {
    for (let i = 0; i < n; i++) {
      ctx.fillStyle = typeof col === 'function' ? col() : col;
      ctx.beginPath();
      ctx.ellipse(R() * ctx.canvas.width, R() * ctx.canvas.height, (r0 + R() * r1) * k, (r0 * 0.6 + R() * r1 * 0.6) * k, R() * 3, 0, 7);
      ctx.fill();
    }
  };
  blot(h, Ks, 5200, 'rgba(190,0,20,.16)', 2, 13);
  blot(g, K, 4200, () => (R() < 0.5 ? 'rgba(70,84,34,.10)' : 'rgba(186,146,96,.10)'), 3, 16);
  const sh = canvas(1024, Math.round(WZ * k2)),
    sx = sh.getContext('2d');
  sx.fillStyle = '#000';
  sx.fillRect(0, 0, 1024, sh.height);
  for (let i = 0; i < T.length; i += 3) {
    const x = T[i] / 10 - X0,
      z = T[i + 1] / 10 - Z0,
      hh = (T[i + 2] & 511) / 10,
      kind = T[i + 2] >> 9,
      slim = kind === 2 || (kind > 7 && kind < 11),
      r = slim ? 1.6 : 1.2 + hh * 0.32;
    h.fillStyle = slim ? 'rgba(70,0,120,.18)' : 'rgba(64,0,190,.30)';
    h.beginPath();
    h.arc(x * Ks, z * Ks, r * Ks, 0, 7);
    h.fill();
    if (!slim) {
      sx.fillStyle = 'rgba(255,255,255,.22)';
      sx.beginPath();
      sx.arc(x * k2, z * k2, r * k2 * 1.1, 0, 7);
      sx.fill();
      g.fillStyle = 'rgba(88,70,44,.10)';
      g.beginPath();
      g.arc(x * K, z * K, r * K, 0, 7);
      g.fill();
    }
  }
  const lawn = { park: 1, garden: 1, recreation_ground: 1, meadow: 1, pitch: 1 },
    FC = {
      park: 'rgba(112,138,52,.62)',
      garden: 'rgba(106,136,50,.7)',
      recreation_ground: 'rgba(128,136,66,.62)',
      wood: 'rgba(84,84,46,.35)',
      scrub: 'rgba(120,112,62,.35)',
      meadow: 'rgba(128,142,70,.6)',
      heath: 'rgba(150,118,76,.4)',
      playground: 'rgba(172,128,88,.8)',
      parking: '#8b877f',
      garages: '#8d887e',
      swimming_pool: '#d5cfbf',
    };
  for (const a of A) {
    if (FC[a.k]) {
      g.fillStyle = FC[a.k];
      path(g, a.r);
      g.fill('evenodd');
    }
    h.save();
    h.scale(Ks / K, Ks / K);
    h.fillStyle = lawn[a.k]
      ? 'rgba(12,0,10,.85)'
      : a.k === 'parking' || a.k === 'garages' || a.k === 'swimming_pool'
        ? 'rgb(0,255,0)'
        : a.k === 'playground'
          ? 'rgb(230,0,10)'
          : a.k === 'wood'
            ? 'rgba(60,0,200,.35)'
            : 'rgba(120,0,40,.25)';
    path(h, a.r);
    h.fill('evenodd');
    h.restore();
  }
  // worn soil shoulders along roads, dirt and paving skirts round buildings
  g.lineCap = g.lineJoin = 'round';
  h.save();
  h.scale(Ks / K, Ks / K);
  h.lineCap = h.lineJoin = 'round';
  for (const w of D.roads.ways) {
    g.strokeStyle = w.c ? 'rgba(146,106,74,.55)' : 'rgba(140,122,98,.7)';
    g.lineWidth = (w.w + (w.t && D.roads.styles[w.t].p[0] ? 6 : w.w > 4 ? 3.4 : 1)) * K;
    line(g, w);
    g.stroke();
    h.strokeStyle = 'rgba(225,0,20,.8)';
    h.lineWidth = (w.w + (w.w > 4 ? 3.6 : 0.9)) * K;
    line(h, w);
    h.stroke();
  }
  for (const b of D.buildings)
    if (!b.roof) {
      path(h, b.r);
      h.strokeStyle = 'rgba(215,20,20,.75)';
      h.lineWidth = 5 * K;
      h.stroke();
      h.strokeStyle = 'rgb(0,255,0)';
      h.lineWidth = 2.4 * K;
      h.stroke();
      h.fillStyle = 'rgb(0,255,0)';
      h.fill('evenodd');
      if (b.open) {
        sx.save();
        sx.scale(k2 / K, k2 / K);
        path(sx, b.r);
        sx.fillStyle = 'rgba(255,255,255,.8)';
        sx.fill('evenodd');
        sx.restore();
      }
      path(g, b.r);
      g.strokeStyle = 'rgba(150,118,84,.4)';
      g.lineWidth = 5 * K;
      g.stroke();
      g.strokeStyle = '#8f887a';
      g.lineWidth = 2.4 * K;
      g.stroke();
      g.fillStyle = '#857b64';
      g.fill('evenodd');
    }
  h.restore();
  // sports grounds with markings
  for (const a of A) {
    if (a.k !== 'pitch' && a.k !== 'track') continue;
    if (a.k === 'track') {
      for (const [c, k, f] of [
        [g, K, '#a05a40'],
        [h, Ks, 'rgb(0,200,0)'],
      ]) {
        c.save();
        c.scale(k / K, k / K);
        c.strokeStyle = f;
        c.lineWidth = 5 * K;
        path(c, [a.r[0]]);
        c.stroke();
        c.restore();
      }
      continue;
    }
    const o = obb(a.r[0]),
      sp_ = a.s,
      court = /basket|tennis|volley|badmin|multi/.test(sp_),
      L = Math.max(0.3 * K, 1);
    if (court) {
      h.save();
      h.scale(Ks / K, Ks / K);
      path(h, a.r);
      h.fillStyle = sp_ === 'volleyball' ? 'rgb(255,0,0)' : 'rgb(0,235,0)';
      h.fill('evenodd');
      h.restore();
    }
    g.save();
    path(g, a.r);
    g.clip();
    g.fillStyle =
      a.col || court
        ? a.col ||
          { tennis: '#3f7460', basketball: '#9c5442', volleyball: '#b98f5f', badminton: '#3d6f78', multi: '#4a7288' }[sp_] ||
          '#4a7288'
        : sp_ === 'field_hockey'
          ? 'rgba(116,138,66,.8)'
          : 'rgba(122,142,62,.7)';
    g.fillRect(0, 0, Q, QH);
    g.translate((o.x - X0) * K, (o.z - Z0) * K);
    g.rotate(o.a);
    g.scale(K, K);
    const w = o.w,
      hh = o.h;
    if (!court)
      for (let i = -10; i < 10; i += 2) {
        g.fillStyle = 'rgba(255,255,200,.05)';
        g.fillRect((i * w) / 16, -hh / 2, w / 16, hh);
      }
    g.strokeStyle = 'rgba(248,246,236,.8)';
    g.lineWidth = L / K;
    const m = court ? 1.2 : 3;
    if (sp_ === 'cricket') {
      g.fillStyle = '#bd9d6c';
      g.fillRect(-10, -1.6, 20, 3.2);
      g.beginPath();
      g.ellipse(0, 0, w * 0.46, hh * 0.46, 0, 0, 7);
      g.stroke();
    } else {
      g.strokeRect(-w / 2 + m, -hh / 2 + m, w - 2 * m, hh - 2 * m);
      g.beginPath();
      g.moveTo(0, -hh / 2 + m);
      g.lineTo(0, hh / 2 - m);
      g.stroke();
      if (/soccer|hockey/.test(sp_)) {
        g.beginPath();
        g.arc(0, 0, Math.min(9, hh * 0.16), 0, 7);
        g.stroke();
        for (const q of [-1, 1]) g.strokeRect(q > 0 ? w / 2 - m - w * 0.15 : -w / 2 + m, -hh * 0.26, w * 0.15, hh * 0.52);
      }
      if (sp_ === 'basketball')
        for (const q of [-1, 1]) {
          g.beginPath();
          g.arc(q * (w / 2 - m - 1), 0, Math.min(6, hh * 0.4), 0, 7);
          g.stroke();
        }
    }
    g.restore();
  }
  U.uMacro.value = asTex(cv, true);
  U.uSplat.value = asTex(sp, false, 4);
  U.uShade.value = asTex(sh, false, 1);
  D.splat = pixels(sp, 1024, Math.round(WZ * k2));
  D.splatK = k2;
  D.shade = pixels(sh, 1024, Math.round(WZ * k2));
}
// what the ground is made of at a point: [soil, paving, litter] 0..1
export const kindAt = (x, z) => {
  const i = Math.min(1023, Math.max(0, ((x - X0) * D.splatK) | 0)),
    j = Math.min((D.splat.length >> 12) - 1, Math.max(0, ((z - Z0) * D.splatK) | 0)),
    q = (j * 1024 + i) * 4;
  return [D.splat[q] / 255, D.splat[q + 1] / 255, D.splat[q + 2] / 255];
};
export const shadeAt = (x, z) => {
  const i = ((x - X0) * D.splatK) | 0,
    j = ((z - Z0) * D.splatK) | 0;
  return i < 0 || j < 0 || i > 1023 || j >= D.shade.length >> 12 ? 0 : D.shade[(j * 1024 + i) * 4] / 255;
};
// photo textures, divided by their own average so the map colour decides the hue
const SURF = `uniform sampler2D uMacro,uSplat;uniform mediump sampler2DArray uSurf,uSurfN;
vec3 det(float l,vec2 uv){return texture(uSurf,vec3(uv,l)).rgb/max(textureLod(uSurf,vec3(.5,.5,l),9.).rgb,vec3(.02));}
vec3 raw(float l,vec2 uv){return texture(uSurf,vec3(uv,l)).rgb;}
vec3 bump(float l,vec2 uv){return texture(uSurfN,vec3(uv,l)).xyz*2.-1.;}
vec3 surfN;float surfR;
void setN(inout vec3 n){n=normalize((viewMatrix*vec4(surfN,0.)).xyz);}
`;
export { SURF };
const std = (o = {}) => new THREE.MeshStandardMaterial({ roughness: 1, metalness: 0, ...o });
function resample(w, step) {
  const N = D.roads.nodes,
    o = [];
  for (let i = 0; i < w.n.length - 1; i++) {
    const a = N[w.n[i]],
      b = N[w.n[i + 1]],
      l = Math.hypot(b[0] - a[0], b[1] - a[1]),
      k = Math.max(1, Math.ceil(l / step));
    for (let j = 0; j < k; j++) o.push([a[0] + ((b[0] - a[0]) * j) / k, a[1] + ((b[1] - a[1]) * j) / k]);
  }
  o.push(N[w.n[w.n.length - 1]]);
  return o;
}
export { resample };
// point i of a line moved sideways, positive to the left
const beside_ = (P, i, o) => {
  const a = P[Math.max(0, i - 1)],
    b = P[Math.min(P.length - 1, i + 1)],
    l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
  return [P[i][0] + ((b[1] - a[1]) / l) * o, P[i][1] - ((b[0] - a[0]) / l) * o];
};
export function ribbon(P, w, lift, G, c, flat, aR) {
  // P: [[x,z]..]
  const m = Math.max(1, Math.ceil(w / 5));
  let d = 0,
    prev = -1;
  P.forEach((p, i) => {
    const a = P[Math.max(0, i - 1)],
      b = P[Math.min(P.length - 1, i + 1)];
    let tx = b[0] - a[0],
      tz = b[1] - a[1];
    const l = Math.hypot(tx, tz) || 1;
    tx /= l;
    tz /= l;
    if (i) d += Math.hypot(p[0] - a[0], p[1] - a[1]);
    const f = G.count,
      ar = typeof aR === 'function' ? aR(p) : aR;
    for (let k = 0; k <= m; k++) {
      const s = (k / m - 0.5) * w,
        x = p[0] - tz * s,
        z = p[1] + tx * s;
      G.v(
        x,
        (flat ? ground(p[0], p[1]) : ground(x, z)) + lift,
        z,
        0,
        1,
        0,
        c,
        ar ? { uv: [k / m, d / 12], aR: ar } : { uv: [k / m, d / 12] },
      );
    }
    if (prev >= 0)
      for (let k = 0; k < m; k++) {
        const q = prev + k,
          r = f + k;
        G.ix.push(q, q + 1, r, q + 1, r + 1, r);
      }
    prev = f;
  });
}
function lampPosts(scene) {
  const pts = [],
    seen = new Set();
  for (const w of D.roads.ways) {
    if (!w.c || w.w < 3.5) continue;
    const P = resample(w, 7),
      q = (D.roads.styles || {})[w.t],
      one = q && q.m;
    let sd = 1;
    for (let i = 2; i < P.length; i += 4) {
      const a = P[i - 1],
        b = P[i],
        l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1,
        tx = (b[0] - a[0]) / l,
        tz = (b[1] - a[1]) / l,
        o = (w.w / 2 + (q && q.p[1] ? q.p[1] + 0.55 : 0.9)) * sd,
        x = b[0] - tz * o,
        z = b[1] + tx * o,
        k = Math.round(x / 17) + ',' + Math.round(z / 17);
      if (seen.has(k) || D.opened?.(x, z) || onRoad(x, z, -1, 0.25)) continue;
      seen.add(k);
      pts.push([x, z, Math.atan2(tz * sd, -tx * sd), tz * sd, -tx * sd]);
      if (!one) sd = -sd;
    }
  }
  lampPosts.pts = pts.map((p) => [p[0], p[1], 0.09]);
  const c = document.createElement('canvas');
  c.width = c.height = 2048;
  const g = c.getContext('2d'),
    k = 2048 / WX,
    kz = 2048 / WZ;
  g.fillStyle = '#000';
  g.fillRect(0, 0, 2048, 2048);
  g.globalCompositeOperation = 'lighter';
  const spot = (x, z, r, s) => {
    x = (x - X0) * k;
    z = (z - Z0) * kz;
    r *= k;
    const q = g.createRadialGradient(x, z, 0, x, z, r);
    q.addColorStop(0, `rgba(${s},.95)`);
    q.addColorStop(0.35, `rgba(${s},.34)`);
    q.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = q;
    g.fillRect(x - r, z - r, 2 * r, 2 * r);
  };
  for (const p of pts) spot(p[0] + p[3] * 1.6, p[1] + p[4] * 1.6, 16, '255,196,120');
  for (const b of D.buildings) if (b.c !== 'out' && b.a > 300) spot(b.x, b.z, Math.sqrt(b.a) * 1.15, '120,116,96');
  for (const w of D.roads.ways) if (!w.c && w.w > 7) resample(w, 34).forEach((p) => spot(p[0], p[1], 26, '230,170,100'));
  const t = new THREE.CanvasTexture(c);
  t.flipY = false;
  t.colorSpace = THREE.SRGBColorSpace;
  U.uLamp.value = t;
  const G = new Geo(),
    st = col('#6f7772'),
    hd = col('#f4ead0');
  G.box(0, 0, 0, 0.16, 6.2, 0.16, st).box(0.8, 6.1, 0, 1.7, 0.1, 0.1, st).box(1.5, 5.98, 0, 0.6, 0.12, 0.24, hd);
  const m = new THREE.InstancedMesh(G.build(), new THREE.MeshLambertMaterial({ vertexColors: true }), pts.length),
    M = new THREE.Matrix4();
  pts.forEach((p, i) => {
    M.makeRotationY(-Math.atan2(p[4], p[3])).setPosition(p[0], ground(p[0], p[1]) - 0.1, p[1]);
    m.setMatrixAt(i, M);
  });
  scene.add(m);
  const pg = new THREE.BufferGeometry();
  pg.setAttribute(
    'position',
    new THREE.Float32BufferAttribute(
      pts.flatMap((p) => [p[0] + p[3] * 1.5, ground(p[0], p[1]) + 5.85, p[1] + p[4] * 1.5]),
      3,
    ),
  );
  const dot = document.createElement('canvas');
  dot.width = dot.height = 64;
  const dg = dot.getContext('2d'),
    gr = dg.createRadialGradient(32, 32, 0, 32, 32, 32);
  gr.addColorStop(0, '#fff');
  gr.addColorStop(0.18, 'rgba(255,220,160,.8)');
  gr.addColorStop(1, 'rgba(255,170,80,0)');
  dg.fillStyle = gr;
  dg.fillRect(0, 0, 64, 64);
  const glow = new THREE.Points(
    pg,
    new THREE.PointsMaterial({
      map: new THREE.CanvasTexture(dot),
      size: 1.7,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      color: '#ffcf90',
      opacity: 0,
    }),
  );
  scene.add(glow);
  return glow;
}
export function makeWorld(scene) {
  const W = { dirty: true, dirtyFar: true, skyDirty: true };
  // terrain
  const n = D.NX,
    m = D.NZ,
    p = new Float32Array(n * m * 3),
    uv = new Float32Array(n * m * 2),
    ix = new Uint32Array((n - 1) * (m - 1) * 6);
  let o = 0;
  for (let j = 0; j < m; j++)
    for (let i = 0; i < n; i++) {
      const k = j * n + i;
      p.set([X0 + i * S, D.H[k], Z0 + j * S], k * 3);
      uv.set([i / (n - 1), j / (m - 1)], k * 2);
      if (i < n - 1 && j < m - 1) {
        ix.set([k, k + n, k + 1, k + 1, k + n, k + n + 1], o);
        o += 6;
      }
    }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(p, 3));
  g.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
  g.setIndex(new THREE.BufferAttribute(ix, 1));
  g.computeVertexNormals();
  paint();
  const gm = lampLit(
    std(),
    (s) => {
      s.fragmentShader =
        SURF +
        s.fragmentShader
          .replace(
            '#include <map_fragment>',
            `
    { vec2 p=vWp.xz;float d=length(vWp-cameraPosition),nr=1.-smoothstep(60.,420.,d),n1=vn(p*.9),n2=vn(p*.17),n3=vn(p*4.3);
    vec3 mac=texture2D(uMacro,wuv(p)).rgb,sp=texture2D(uSplat,wuv(p+(vec2(n1,n3)-.5)*1.4)).rgb;
    float k=(n1*.6+n3*.4-.5)*.55;vec3 w=smoothstep(vec3(.34),vec3(.62),sp+k*(1.-sp*sp));w.b*=1.-w.r*.6;w.rb*=1.-w.g;float gr=max(0.,1.-max(w.r,max(w.g,w.b)));
    vec3 a=mix(det(0.,p*.31),det(1.,p*.23),smoothstep(.3,.7,n2))*mix(vec3(1.),det(1.,p*.047),.6);
    vec3 so=det(3.,p*.27)*mix(vec3(1.),det(11.,p*.061),.7),pv=det(4.,p*.42),li=det(2.,p*.55)*mix(vec3(1.),det(2.,p*.083),.4);
    vec3 soilC=mix(mac*vec3(1.02,.82,.66),vec3(.29,.155,.085),.55),litC=mix(mac*vec3(.95,.78,.55),vec3(.155,.105,.055),.62);
    vec3 grassC=mac*mix(vec3(1.16,.98,.62),vec3(.82,1.04,.62),smoothstep(.25,.75,vn(p*.052)+.25*(n1-.5)));grassC=mix(grassC,grassC*vec3(.62,.92,.5)+vec3(0.,.012,0.),uWet*.8);
    vec3 c=grassC*mix(vec3(1.),a,nr)*gr+soilC*mix(vec3(1.),so,nr)*w.r*(1.-w.b)+mac*mix(vec3(1.),pv,nr*.9)*w.g+litC*mix(vec3(1.),li,nr)*w.b*(1.-w.g);
    diffuseColor.rgb=c/max(gr+w.r*(1.-w.b)+w.g+w.b*(1.-w.g),.001)*(.9+.2*n2);
    float pud=uWet*smoothstep(.62,.7,vn(p*.21)+.18*(n1-.5)+.2*w.r)*(1.-gr*.8);diffuseColor.rgb*=1.-uWet*.34-pud*.25;
    vec3 t=bump(0.,p*.31)*gr+bump(3.,p*.27)*w.r+bump(4.,p*.42)*w.g+bump(2.,p*.55)*w.b;
    vec3 gn=normalize(inverseTransformDirection(normalize(vNormal),viewMatrix));surfN=normalize(gn+vec3(t.x,0.,-t.y)*nr*.75*(1.-pud));surfR=mix(mix(.96,.6,uWet*.6),.06,pud);}
    `,
          )
          .replace('#include <normal_fragment_maps>', 'setN(normal);')
          .replace('#include <roughnessmap_fragment>', 'float roughnessFactor=surfR;');
    },
    { solid: 1 },
  );
  const terr = new THREE.Mesh(g, gm);
  terr.renderOrder = 3;
  terr.receiveShadow = true;
  scene.add(terr);
  split(scene, terr, 410);
  {
    // Mumbai beyond the campus: Copernicus elevation with the satellite image draped on it
    const F = D.far,
      fx = F.x,
      fz = F.z,
      a = fx.length,
      b = fz.length,
      P = new Float32Array(a * b * 3),
      I = [];
    for (let j = 0; j < b; j++) for (let i = 0; i < a; i++) P.set([fx[i], F.H[j * a + i], fz[j]], (j * a + i) * 3);
    for (let j = 0; j < b - 1; j++)
      for (let i = 0; i < a - 1; i++) {
        if (fx[i] >= X0 - 1 && fx[i + 1] <= X1 + 1 && fz[j] >= Z0 - 1 && fz[j + 1] <= Z1 + 1) continue;
        const k = j * a + i;
        I.push(k, k + a, k + 1, k + 1, k + a, k + a + 1);
      }
    const G = new THREE.BufferGeometry();
    G.setAttribute('position', new THREE.BufferAttribute(P, 3));
    G.setIndex(I);
    G.computeVertexNormals();
    const m = std();
    m.onBeforeCompile = (s) => {
      Object.assign(s.uniforms, U, { fT: { value: D.farTex }, fW: { value: D.farWater } });
      s.vertexShader =
        'varying vec3 vWp;\n' + s.vertexShader.replace('#include <project_vertex>', '#include <project_vertex>\nvWp=transformed;');
      s.fragmentShader =
        'varying vec3 vWp;uniform sampler2D uSat,uMask,fT,fW,uSky;uniform float uWet,uTime,uNight,uCut,uSunI;uniform vec3 uEye,uWho;' +
        GL +
        s.fragmentShader
          .replace(
            '#include <map_fragment>',
            `float wtr;
      { vec2 p=vWp.xz,a=(p+4000.)/8000.,b=(p+9000.)/18000.;float in_=step(max(abs(p.x),abs(p.y)),3995.);vec2 j=(vec2(vn(p*.12),vn(p*.12+7.))-.5)*9.;
      diffuseColor.rgb=in_>.5?texture2D(uSat,a+j/8000.).rgb:texture2D(fT,b).rgb;wtr=smoothstep(.35,.65,in_>.5?texture2D(uMask,a).r:texture2D(fW,b).r);
      float veg=smoothstep(.0,.05,diffuseColor.g-diffuseColor.r*.92);diffuseColor.rgb*=(1.-wtr)*(.72+.56*mix(vn(p*.055),vn(p*.16),.5))+wtr*.7;diffuseColor.rgb=mix(diffuseColor.rgb*1.18,diffuseColor.rgb*vec3(.6,.92,.55),uWet*.45*(1.-wtr));}`,
          )
          .replace(
            '#include <normal_fragment_maps>',
            'if(wtr>.5)normal=normalize((viewMatrix*vec4((vn(vWp.xz*.05+uTime*.2)-.5)*.05,1.,(vn(vWp.zx*.05-uTime*.17)-.5)*.05,0.)).xyz);',
          )
          .replace('#include <roughnessmap_fragment>', 'float roughnessFactor=mix(1.,.14,wtr);')
          .replace(
            '#include <opaque_fragment>',
            `if(wtr>.01){vec3 V=normalize(cameraPosition-vWp),N=normalize(vec3((vn(vWp.xz*.05+uTime*.2)-.5)*.03,1.,(vn(vWp.zx*.05-uTime*.17)-.5)*.03)),r=reflect(-V,N);float fr=.05+.97*pow(1.-max(dot(V,N),0.),5.);
      vec3 rf=textureLod(uSky,vec2(atan(r.z,r.x)*.15915494+.5,asin(clamp(abs(r.y),.01,1.))*.31830989+.5),1.).rgb;outgoingLight=mix(outgoingLight,mix(vec3(.037,.061,.039)*(uSunI*.22+.15)*(1.-uNight*.93),rf,clamp(fr,0.,1.)),wtr);}
      #include <opaque_fragment>`,
          )
          .replace(
            '#include <emissivemap_fragment>',
            `{float ur=(1.-wtr)*smoothstep(.02,-.02,diffuseColor.g-diffuseColor.r*1.02)*smoothstep(3500.,4500.,length(vWp.xz));totalEmissiveRadiance+=uNight*ur*vec3(1.,.72,.4)*step(.86,h21(floor(vWp.xz/26.)))*.5;}`,
          );
    };
    const far = new THREE.Mesh(G, m);
    far.renderOrder = 6;
    far.receiveShadow = true;
    scene.add(far);
    // a skirt under the border hides hairline gaps between the two terrains
    const E = new Geo(),
      c0 = col('#5c5a3c'),
      ed = [];
    for (let i = 0; i < n; i++) ed.push([i, 0]);
    for (let j = 0; j < D.NZ; j++) ed.push([n - 1, j]);
    for (let i = n - 1; i >= 0; i--) ed.push([i, D.NZ - 1]);
    for (let j = D.NZ - 1; j >= 0; j--) ed.push([0, j]);
    ed.forEach(([i, j], q) => {
      const x = X0 + i * S,
        z = Z0 + j * S,
        y = D.H[j * n + i],
        c = E.count;
      E.v(x, y + 0.02, z, 0, 1, 0, c0);
      E.v(x, y - 16, z, 0, 1, 0, c0);
      if (q) E.ix.push(c - 2, c - 1, c, c, c - 1, c + 1);
    });
    const sk = new THREE.Mesh(E.build(), new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide }));
    scene.add(sk);
  }
  // water: mirror image when close, sky otherwise, with lake weed where the satellite sees it
  const wm = new THREE.ShaderMaterial({
    fog: true,
    uniforms: {
      fogColor: { value: new THREE.Color() },
      fogDensity: { value: 0 },
      fogNear: { value: 1 },
      fogFar: { value: 2 },
      uRefl: { value: null },
      uReflM: { value: new THREE.Matrix4() },
      uReflK: { value: 0 },
    },
    vertexShader: `varying vec3 w;varying float pl;attribute float pool;varying vec4 rp;uniform mat4 uReflM;
    #include <fog_pars_vertex>
    void main(){vec4 q=modelMatrix*vec4(position,1.);w=q.xyz;pl=pool;rp=uReflM*q;vec4 mvPosition=viewMatrix*q;gl_Position=projectionMatrix*mvPosition;
    #include <fog_vertex>
    }`,
    fragmentShader: `varying vec3 w;varying float pl;varying vec4 rp;uniform float uTime,uWet,uNight,uReflK,uSunI,uCut;uniform vec3 uEye,uWho;uniform sampler2D uMask,uSky,uRefl;uniform mediump sampler2DArray uSurf;
    #include <fog_pars_fragment>
    ${GL}
    ${FB}${WEED}${WAKE}
    vec3 skyAt(vec3 d){return textureLod(uSky,vec2(atan(d.z,d.x)*.15915494+.5,asin(clamp(d.y,.01,1.))*.31830989+.5),1.).rgb;}
    void main(){vec3 V=normalize(cameraPosition-w);float d=length(cameraPosition-w),t=uTime;vec2 p=w.xz;
    float e=.3;vec2 q=p*.16+vec2(t*.10,t*.06),q2=p.yx*.45+vec2(-t*.16,t*.12);
    float gust=smoothstep(.35,.75,vn(p*.012+t*.01)),amp=mix(.35,1.,gust)*mix(1.,.12,smoothstep(60.,1400.,d))*(1.+uWet)*(1.-pl*.5);
    vec2 g=vec2(fb(q)-fb(q+vec2(e*.16,0.)),fb(q)-fb(q+vec2(0.,e*.16)))*7.+vec2(vn(q2)-vn(q2+vec2(0.,.12)),vn(q2)-vn(q2+vec2(.12,0.)))*1.1;
    if(uWet>.5){vec2 c=floor(p*1.6),f=fract(p*1.6)-.5;float r=h21(c+floor(t*1.7+h21(c)*7.)),a=fract(t*1.7+h21(c)*7.);g+=normalize(f+.001)*sin(length(f)*34.-a*14.)*smoothstep(.45,.0,length(f))*step(.72,r)*(1.-a)*.25*(1.-smoothstep(8.,45.,d));}
    vec3 wk=wake(p);vec3 N=normalize(vec3(g.x*amp*.22+wk.x*.11,1.,g.y*amp*.22+wk.y*.11));float fr=.03+.97*pow(1.-max(dot(V,N),0.),5.);
    vec3 R_=reflect(-V,N);R_.y=abs(R_.y);vec3 rf=skyAt(R_);if(uReflK>.0){vec2 u=rp.xy/rp.w+N.xz*vec2(.35,.55)*clamp(18./d+.16,0.,.6);rf=mix(rf,texture2D(uRefl,clamp(u,.002,.998)).rgb,uReflK);}
    float day=1.-uNight*.93;vec3 body=mix(mix(vec3(.030,.052,.034),vec3(.045,.07,.045),fb(p*.004)),vec3(.10,.40,.47),pl)*(uSunI*.22+.15)*day;
    vec3 col=mix(body,rf,clamp(fr+.02,0.,1.));vec3 H=normalize(V+uSun);col+=uSunC*uSunI*pow(max(dot(H,N),0.),900.)*3.*day;
    float froth=wk.z*smoothstep(.40,.86,vn(p*31.+t*1.7)*.42+vn(p*67.-t*2.3)*.33+vn(p*11.+t)*.25+wk.z*.22);col=mix(col,vec3(.62,.68,.66)*(uSunI*.16+.10)*day,froth*.62);
    float hh=weedAt(p),hy=smoothstep(.34,.40,hh)*(1.-pl);hy*=1.-parted(p);if(hy>.01){float lf=vn(p*5.)*.5+vn(p*11.)*.5;vec3 wd=mix(vec3(.050,.100,.026),vec3(.125,.200,.050),fb(p*.35)*.6+lf*.4)*mix(.55,1.25,smoothstep(.2,.8,mix(.6,lf,1.-smoothstep(20.,160.,d))));vec3 lfT=texture(uSurf,vec3(p*.45,1.)).rgb*2.2;wd=mix(wd,wd*lfT*2.9,1.-smoothstep(30.,260.,d))*mix(.38,.92,fb(p*.028))*mix(vec3(.86,.96,1.),vec3(1.03,1.03,.80),vn(p*.0095+5.));wd*=.55+.45*smoothstep(.36,.50,hh);wd+=vec3(.26,.18,.36)*step(.985,h21(floor(p*11.)))*step(.5,vn(p*.4))*(1.-smoothstep(4.,16.,d));col=mix(col,wd*(uSunI*.30+.22)*mix(vec3(1.),uSunC,.5)*day,hy);}
    gl_FragColor=vec4(col,1.);
    #include <fog_fragment>
    }`,
  });
  wm.onBeforeCompile = (q) => {
    const own = q.uniforms;
    Object.assign(own, U);
  };
  W.wm = wm;
  W.lakes = [];
  for (const w of D.land.water) {
    if (w.own) continue;
    const sh = new THREE.Shape(),
      V = (r) => {
        const a = [];
        for (let i = 0; i < r.length; i += 2) a.push(new THREE.Vector2(r[i], -r[i + 1]));
        return a;
      };
    sh.setFromPoints(V(w.r[0]));
    w.r.slice(1).forEach((h) => sh.holes.push(new THREE.Path(V(h))));
    const q = new THREE.ShapeGeometry(sh);
    q.rotateX(-Math.PI / 2);
    w.lvl = w.pool || (w.r[0].length && areaOf(w.r[0]) < 4000) ? ground(...mean(w.r[0])) + 0.25 : w.y;
    q.translate(0, w.lvl, 0);
    q.setAttribute('pool', new THREE.Float32BufferAttribute(new Float32Array(q.attributes.position.count).fill(w.pool ? 1 : 0), 1));
    const me = new THREE.Mesh(q, wm);
    me.layers.set(1);
    scene.add(me);
    q.computeBoundingBox();
    if (areaOf(w.r[0]) > 40000) W.lakes.push({ y: w.lvl, bb: q.boundingBox, me });
  }
  // roads: 0 paving, 1 lane, 2 main road, 3 steps, 4 trail
  const ST = D.roads.styles || {},
    RG = new Geo(['uv', 2], ['aR', 3]),
    wh = col('#fff'),
    KG = new Geo(['aK', 1]);
  roadIndex();
  D.roads.ways.forEach((w, id) => {
    const q = ST[w.t],
      m = q ? q.m : w.w > 7 ? 1 : 0,
      big = !!m,
      k =
        w.k === 'steps'
          ? 3
          : w.k === 'path'
            ? 4
            : w.s === 'c'
              ? 5
              : w.s === 'p' && w.w > 3
                ? 6
                : w.w <= 4 && w.k !== 'service'
                  ? 0
                  : big
                    ? 2
                    : 1;
    const P = resample(w, 4);
    ribbon(
      P,
      w.w,
      k === 0 || k === 3 || k === 4 || (w.w <= 4 && k === 5) ? 0.09 : k === 2 ? 0.17 : 0.13,
      RG,
      wh,
      false,
      k === 2 ? (p) => [onRoad(p[0], p[1], id, 1.2) ? 1 : 2, w.w, m] : [k, w.w, 0],
    );
    if (q) {
      edges(w, id, q);
      return;
    }
    if (w.c && w.w >= 5 && !w.br) {
      const Q = resample(w, 2.4);
      for (const sd of [-1, 1])
        for (let i = 0; i < Q.length - 1; i++) {
          const a = Q[i],
            b = Q[i + 1],
            l = Math.hypot(b[0] - a[0], b[1] - a[1]);
          if (l < 0.8) continue;
          const nx = (-(b[1] - a[1]) / l) * sd,
            nz = ((b[0] - a[0]) / l) * sd,
            o = w.w / 2 + 0.1,
            x1 = a[0] + nx * o,
            z1 = a[1] + nz * o,
            x2 = b[0] + nx * o,
            z2 = b[1] + nz * o;
          if (onRoad((x1 + x2) / 2, (z1 + z2) / 2, id, 0.7)) continue;
          kerb(KG, x1, z1, x2, z2, nx, nz, big ? i % 2 : 2);
        }
    }
  });
  // kerbs and footpaths as measured, broken at junctions
  function edges(w, id, q) {
    const P = resample(w, 3);
    for (const sd of [0, 1]) {
      const s = sd ? -1 : 1,
        kd = q.k[sd],
        pw = q.p[sd] && !w.np?.[sd] ? q.p[sd] : 0;
      let d = 0,
        run = [];
      const pave = () => {
        if (run.length > 1) ribbon(run, pw, 0.172, RG, wh, false, [q.q === 1 ? 8 : 7, pw, q.q || 0]);
        run = [];
      };
      for (let i = 0; i < P.length - 1; i++) {
        const a = P[i],
          b = P[i + 1],
          l = Math.hypot(b[0] - a[0], b[1] - a[1]);
        if (l < 0.3) continue;
        const nx = ((b[1] - a[1]) / l) * s,
          nz = (-(b[0] - a[0]) / l) * s,
          o = w.w / 2,
          x1 = a[0] + nx * o,
          z1 = a[1] + nz * o,
          x2 = b[0] + nx * o,
          z2 = b[1] + nz * o,
          mx = (x1 + x2) / 2,
          mz = (z1 + z2) / 2;
        const cut = onRoad(mx + nx * 0.2, mz + nz * 0.2, id, 0.15);
        if (kd && !cut) kerb(KG, x1, z1, x2, z2, nx, nz, kd === 1 ? 0 : 2, kd === 1 ? [d, d + l] : null);
        if (pw) {
          const c = o + 0.2 + pw / 2;
          if (cut || onRoad(mx + nx * (pw + 0.2), mz + nz * (pw + 0.2), id, -0.1) || buildingAt(mx + nx * (pw + 0.1), mz + nz * (pw + 0.1)))
            pave();
          else {
            const O = beside_(P, i, c * s);
            if (!run.length) run.push(O);
            run.push(beside_(P, i + 1, c * s));
          }
        }
        d += l;
      }
      pave();
    }
  }
  const rm = lampLit(
    std({ polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3 }),
    (s) => {
      s.vertexShader =
        'attribute vec3 aR;varying vec3 vR;varying vec2 vRu;\n' +
        s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvR=aR;vRu=uv;');
      s.fragmentShader =
        'varying vec3 vR;varying vec2 vRu;\n' +
        SURF +
        s.fragmentShader
          .replace(
            '#include <map_fragment>',
            `
    { vec2 p=vWp.xz;float d=length(vWp-cameraPosition),nr=1.-smoothstep(50.,360.,d),k=vR.x,wd=vR.y,ac=(vRu.x-.5)*wd,al=vRu.y*12.,ed=wd*.5-abs(ac),n1=vn(p*1.7),n2=vn(p*.21),fa=max(fwidth(ac),fwidth(al))*.7;
    if(ed<(k>2.5&&k<3.5||k>6.5?0.:.05+.22*n1*(1.-smoothstep(60.,140.,d))*(vR.z>.5?.3:1.)))discard;
    vec3 c,t;float r=.93,shd=texture2D(uShade,wuv(p)).r;
    if(k<.5){c=mix(raw(10.,p*.42),raw(4.,p*.42),step(.5,fract(p.x*.0011+.3)))*1.55;c=mix(vec3(.30,.26,.22),c,nr);t=bump(4.,p*.42);}
    else if(k<2.5){vec3 a=raw(5.,p*.23),b=raw(6.,p*.17);float m=smoothstep(.42,.62,n2);c=mix(a*.86,b*1.35,m);c=mix(mix(vec3(.185,.182,.178),vec3(.15,.153,.15),m),c,nr);t=mix(bump(5.,p*.23),bump(6.,p*.17),m);
      c*=.86+.2*vn(vec2(ac*.6,al*.02))+.10*vn(p*.05);float tr=exp(-pow(abs(abs(ac)-wd*.23)-.0,2.)*2.2);c*=1.-.10*tr;
      float pt=smoothstep(.71,.73,vn(floor(p*.11)+.5)*vn(p*.12));c*=1.-.24*pt; // tar patches
      float we=smoothstep(.22,.6,n1*.5+vn(p*6.)*.5+.12);float ln=0.;
      if(k>1.5&&vR.z>1.5){float th=.055/(.055+fa*.6);
        #define LN(e,h) (1.-smoothstep(h,h+fa,abs(e)))
        if(vR.z<2.5)ln=max(LN(abs(ac)-.16,.06),LN(ed-.9,.05)*step(fract(al/1.4),.71));else if(vR.z<3.5)ln=max(LN(ac,.06)*step(fract(al/3.),.34),LN(ed-.8,.06));else if(vR.z<4.5)ln=max(LN(abs(ac)-.16,.06),LN(ed-1.1,.06));else ln=LN(ed-.3,.05)*.55;ln*=mix(1.,th,.7);}
      else if(k>1.5){ln=(1.-smoothstep(.06,.06+fa,abs(ac)))*step(fract(al/7.),.46);ln=max(ln,1.-smoothstep(.05,.05+fa,abs(ed-.38)));if(wd>11.)ln=max(ln,(1.-smoothstep(.06,.06+fa,abs(abs(ac)-3.6)))*step(fract(al/7.),.46));}
      c=mix(c,vec3(.62,.60,.55),ln*we*.85);
      float hb=abs(mod(al+31.,190.)-95.);if(wd<10.5&&hb<.9&&(vR.z>.5||wd>5.2))c=mix(c,mix(vec3(.62,.42,.05),vec3(.05),step(.5,fract(ac/.9))),.8*we);
      r=.9;}
    else if(k<3.5){c=vec3(.33,.30,.26)*(.8+.3*n1);c*=.62+.38*smoothstep(.06,.12,abs(fract(al/.42)-.5));t=bump(7.,p*.5);}
    else if(k>4.5&&k<5.5){c=raw(7.,p*.31)*1.05;c=mix(vec3(.36,.345,.315),c,nr*.8)*(.80+.26*n2);float j=1.-smoothstep(.012,.02+fa,abs(fract(al/3.6)-.5)*3.6);if(wd>3.4)j=max(j,1.-smoothstep(.012,.02+fa,abs(ac)));c*=1.-.45*j*nr;t=bump(7.,p*.31);r=.9;}
    else if(k>5.5&&k<6.5){c=mix(vec3(.33,.27,.24),raw(4.,p*.42)*vec3(1.45,1.2,1.1),nr)*(.85+.3*n2);t=bump(4.,p*.42);}
    else if(k>6.5&&k<7.5){vec2 g=vec2(al/.62,(ac+wd*.5)/.62),f=fract(g);float rr=h21(floor(g));c=(vR.z>1.5?vec3(.165,.132,.112):vec3(.30,.285,.255))*(.80+.34*rr)*mix(vec3(1.),det(7.,p*.6),nr);float w2=.02+fa/.62;float j=1.-smoothstep(0.,w2,min(f.x,1.-f.x))*smoothstep(0.,w2,min(f.y,1.-f.y));c*=1.-.5*j*nr;t=bump(7.,p*.6)*.6;r=.92;}
    else if(k>7.5){c=raw(5.,p*.4)*1.25;c=mix(vec3(.125,.12,.116),c,nr)*(.85+.25*n2);t=bump(5.,p*.4);r=.94;}
    else{c=mix(vec3(.25,.155,.095),raw(11.,p*.3),nr*.7)*(.8+.35*n2);t=bump(3.,p*.27);}
    float du=smoothstep(.9,.1,ed)*(.35+.65*n1)*(k>6.5?.35:vR.z>.5?.7:1.);c=mix(c,vec3(.27,.175,.11),du*(k<.5?.35:.55));
    float lf=(k>6.5?.55:1.)*smoothstep(.55,.8,vn(p*.7)*.45+vn(p*3.1)*.25+shd*.42+smoothstep(1.8,.2,ed)*.22-.06);c=mix(c,raw(2.,p*.6)*1.5,lf*nr*.9);
    float pud=uWet*smoothstep(.56,.66,n2*.7+vn(p*.6)*.3+.08*smoothstep(1.4,.1,ed));c*=1.-uWet*.42-pud*.15;
    diffuseColor.rgb=c;vec3 gn=normalize(inverseTransformDirection(normalize(vNormal),viewMatrix));if(gn.y<0.)gn=-gn;surfN=normalize(gn+vec3(t.x,0.,-t.y)*nr*.55*(1.-pud));surfR=mix(mix(r,.42,uWet),.04,pud);}
    `,
          )
          .replace('#include <normal_fragment_maps>', 'setN(normal);')
          .replace('#include <roughnessmap_fragment>', 'float roughnessFactor=surfR;');
    },
    { solid: 1 },
  );
  const rmesh = new THREE.Mesh(RG.build(), rm);
  rmesh.receiveShadow = true;
  scene.add(rmesh);
  split(scene, rmesh, 500);
  const km = lampLit(
      std({ vertexColors: true, roughness: 0.92 }),
      (s) => {
        s.vertexShader =
          'attribute float aK;varying float vK;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvK=aK;');
        s.fragmentShader =
          'varying float vK;\n' +
          s.fragmentShader.replace(
            '#include <color_fragment>',
            '#include <color_fragment>\nif(vK>-.5){float by=step(.5,fract(vK*.5));float wr=smoothstep(.62,.86,vn(vec2(vK*2.1,vWp.y*9.))+.25*vn(vec2(vK*.3,3.)));diffuseColor.rgb=mix(mix(vec3(.62,.36,.012),vec3(.022),by),vec3(.27,.255,.23),wr);}\ndiffuseColor.rgb*=.62+.55*vn(vWp.xz*2.3)*vn(vWp.xz*.6+vWp.y*4.)+.12;',
          );
      },
      { solid: 1 },
    ),
    kmesh = new THREE.Mesh(KG.build(), km);
  kmesh.receiveShadow = kmesh.castShadow = true;
  scene.add(kmesh);
  split(scene, kmesh, 500);
  // sky: clouds are ray-marched into a panorama whenever the light changes, then reused for reflections and ambient light
  const CW = lite ? 1024 : 2048,
    rt = (w, h, o) =>
      new THREE.WebGLRenderTarget(w, h, { type: THREE.HalfFloatType, wrapS: THREE.RepeatWrapping, depthBuffer: false, ...o }),
    cloudT = rt(CW, CW / 2),
    skyT = rt(512, 256, { generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter });
  skyT.texture.mapping = THREE.EquirectangularReflectionMapping;
  U.uSky.value = skyT.texture;
  const FS = 'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',
    DIR = 'vec3 dirOf(vec2 v){float a=(v.x-.5)*6.2831853,b=(v.y-.5)*3.1415927;return vec3(cos(a)*cos(b),sin(b),sin(a)*cos(b));}';
  const ATM = `uniform vec3 uSun,uSunC,uTop,uHor;uniform float uNight,uCloud,uSunI;
    vec3 air(vec3 v){float h=max(v.y,0.);vec3 c=mix(uHor,uTop,1.-exp(-h*3.4));c=mix(c,uTop*.82,smoothstep(.45,1.,h));float s=max(dot(v,uSun),0.);c+=uSunC*(pow(s,6.)*.10+pow(s,60.)*.22+pow(s,700.)*.8)*(1.-uCloud*.75);return c;}`;
  const cm = new THREE.ShaderMaterial({
    depthTest: false,
    depthWrite: false,
    uniforms: {
      nz: { value: noise3() },
      uSun: U.uSun,
      uSunC: U.uSunC,
      uTop: U.uTop,
      uHor: U.uHor,
      uNight: U.uNight,
      uCloud: U.uCloud,
      uSunI: U.uSunI,
    },
    vertexShader: FS,
    fragmentShader: `precision highp sampler3D;varying vec2 v;uniform sampler3D nz;${ATM}${DIR}
    float den(vec3 p,float lo){float h=(p.y-1.3)/mix(1.5,2.4,uCloud);if(h<0.||h>1.)return 0.;vec4 a=texture(nz,p*.052+vec3(.31,0.,.17));float cov=mix(.60,.16,uCloud);float base=a.r*.72+a.g*.28;base-=cov+.10*(texture(nz,p*.017).r-.5);float sh=smoothstep(0.,.09,h)*smoothstep(1.,.25,h);float d=base*sh*2.6;if(d<=0.||lo>.5)return max(d,0.);vec4 b=texture(nz,p*.31);d-=(1.-b.g)*.26*(1.-uCloud*.4)+(1.-texture(nz,p*.9).g)*.09;return max(d,0.);}
    void main(){vec3 d=dirOf(v);if(d.y<.012){gl_FragColor=vec4(0.,0.,0.,0.);return;}
      float t0=1.3/d.y,t1=(1.3+mix(1.5,2.4,uCloud))/d.y;t1=min(t1,t0+9.);const int N=${lite ? 18 : 34};float dt=(t1-t0)/float(N),T=1.,mu=dot(d,uSun);vec3 L=vec3(0.);
      float ph=mix(.85,mix((1.-.36)/pow(1.36-1.2*mu,1.5)*.42,(1.-.72)/pow(1.72-1.697*mu,1.5)*.18,.35),.65);float j=fract(52.98*fract(dot(gl_FragCoord.xy,vec2(.0671,.00584))));vec3 sc=uSunC*(uSunI*.42)*(1.-uNight*.95),amb=mix(uHor,uTop,.45)*.75;
      for(int i=0;i<N;i++){vec3 p=d*(t0+(float(i)+j)*dt);float q=den(p,0.);if(q>.002){float o=0.;for(int k=1;k<5;k++)o+=den(p+uSun*float(k)*.16,1.)*.16;float tr=exp(-o*5.5)+.22*exp(-o*1.3),h=clamp((p.y-1.3)/1.6,0.,1.),a=1.-exp(-q*dt*9.);L+=T*a*(sc*tr*ph*(1.-exp(-q*14.)*.55)+amb*(.42+.75*h));T*=1.-a;if(T<.02)break;}}
      float f=exp(-max(t0-5.,0.)*.032)*smoothstep(.012,.07,d.y);gl_FragColor=vec4(mix(vec3(0.),L,f),(1.-T)*f);}`,
  });
  const sm = new THREE.ShaderMaterial({
    depthTest: false,
    depthWrite: false,
    uniforms: {
      cl: { value: cloudT.texture },
      uSun: U.uSun,
      uSunC: U.uSunC,
      uTop: U.uTop,
      uHor: U.uHor,
      uNight: U.uNight,
      uCloud: U.uCloud,
      uSunI: U.uSunI,
    },
    vertexShader: FS,
    fragmentShader: `varying vec2 v;uniform sampler2D cl;${ATM}${DIR}void main(){vec3 d=dirOf(v),c=air(d);vec4 k=texture2D(cl,v);c=c*(1.-k.a)+k.rgb;vec3 g=vec3(.13,.125,.07)*(uSunC*uSunI*.3*max(uSun.y,.1)*(1.-uNight*.93)+uHor*.35);c=mix(c,g,smoothstep(.01,-.08,d.y));gl_FragColor=vec4(c,1.);}`,
  });
  const tri = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), cm),
    ts = new THREE.Scene(),
    oc = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  tri.frustumCulled = false;
  ts.add(tri);
  let pm = null,
    env = null,
    lastSky = -1e9;
  W.bakeSky = (R, force) => {
    if (!W.skyDirty) return;
    const n = performance.now();
    if (!force && n - lastSky < 140) return;
    lastSky = n;
    W.skyDirty = false;
    pm ??= new THREE.PMREMGenerator(R);
    const o = R.getRenderTarget();
    tri.material = cm;
    R.setRenderTarget(cloudT);
    R.render(ts, oc);
    tri.material = sm;
    R.setRenderTarget(skyT);
    R.render(ts, oc);
    const e = pm.fromEquirectangular(skyT.texture, env);
    env = e;
    scene.environment = env.texture;
    R.setRenderTarget(o);
  };
  const sky = new THREE.Mesh(
    new THREE.SphereGeometry(8000, 32, 20),
    new THREE.ShaderMaterial({
      side: THREE.BackSide,
      depthWrite: false,
      uniforms: {
        cl: { value: cloudT.texture },
        uTime: U.uTime,
        uSun: U.uSun,
        uSunC: U.uSunC,
        uTop: U.uTop,
        uHor: U.uHor,
        uNight: U.uNight,
        uCloud: U.uCloud,
        uSunI: U.uSunI,
      },
      vertexShader:
        'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*mat4(mat3(viewMatrix))*vec4(position,1.);gl_Position.z=gl_Position.w*.999995;}',
      fragmentShader: `varying vec3 d;uniform float uTime;uniform sampler2D cl;${GL.split('float ign')[0]}${ATM}
    void main(){vec3 v=normalize(d);vec3 c=air(v);float s=dot(v,uSun);c+=uSunC*smoothstep(.99990,.99996,s)*mix(26.,2.2,uNight)*(1.-uCloud*.9);
    c+=step(.9985,h21(floor(v.xz/(abs(v.y)+.3)*420.)))*uNight*step(.05,v.y)*.45*(1.-uCloud);
    vec4 k=textureGrad(cl,vec2(atan(v.z,v.x)*.15915494+.5+uTime*.00004,asin(clamp(v.y,-1.,1.))*.31830989+.5),vec2(0.),vec2(0.));if(v.y>.0)c=c*(1.-k.a)+k.rgb;else c=mix(c,uHor*.9,.6);
    gl_FragColor=vec4(c,1.);}`,
    }),
  );
  sky.frustumCulled = false;
  sky.renderOrder = 9;
  scene.add(sky);
  // sun with two shadow maps, and soft sky light for foliage
  const sun = new THREE.DirectionalLight('#fff', 3),
    sun2 = new THREE.DirectionalLight('#fff', 0),
    hemi = new THREE.HemisphereLight('#fff', '#6b6a45', 1);
  for (const [l, z] of [
    [sun, lite ? 2048 : 4096],
    [sun2, lite ? 2048 : 4096],
  ]) {
    l.castShadow = true;
    l.shadow.mapSize.setScalar(z);
    l.shadow.autoUpdate = false;
    scene.add(l, l.target);
  }
  scene.add(hemi);
  sun.shadow.radius = lite ? 1.4 : 2.6;
  sun2.shadow.radius = 1.5;
  scene.fog = new THREE.FogExp2('#fff', 0.0001);
  const glow = lampPosts(scene);
  W.posts = lampPosts.pts;
  // rain
  const N = lite ? 900 : 2600,
    rp = new Float32Array(N * 6),
    R = rng(9);
  for (let i = 0; i < N; i++) {
    const x = R() * 56 - 28,
      y = R() * 30,
      z = R() * 56 - 28;
    rp.set([x, y, z, x + 0.1, y + 0.8, z], i * 6);
  }
  const rg = new THREE.BufferGeometry();
  rg.setAttribute('position', new THREE.BufferAttribute(rp, 3));
  const rain = new THREE.LineSegments(rg, new THREE.LineBasicMaterial({ color: '#b9c9cf', transparent: true, opacity: 0.32, fog: false }));
  rain.visible = false;
  rain.frustumCulled = false;
  rain.layers.set(1);
  scene.add(rain);
  Object.assign(W, { sun, sun2, hemi, sky, glow, rain, terr, hour: 9, rainOn: false });
  // hour, zenith, horizon, sun colour, sun power, ambient, night
  const KF = [
    [0, '#070d1c', '#141d33', '#8fa5d8', 0.55, 0.42, 1],
    [5.3, '#121c38', '#33344f', '#8fa5d8', 0.45, 0.42, 1],
    [6.35, '#4a78b0', '#e6b089', '#ff9f5e', 2.6, 0.75, 0.15],
    [7.2, '#3a7cc4', '#dcc9b2', '#ffc48c', 4.4, 0.95, 0],
    [8.5, '#2f78c6', '#bfd2dc', '#ffe0b8', 5.4, 1.05, 0],
    [12.5, '#2a70bf', '#bcd3df', '#fff3df', 6.0, 1.1, 0],
    [16, '#3576bb', '#d3d2c6', '#ffe2b2', 5.4, 1.0, 0],
    [17.6, '#42699f', '#e8bd8c', '#ffb670', 4.4, 0.85, 0],
    [18.35, '#465a90', '#ea955f', '#ff8440', 2.6, 0.7, 0.15],
    [19.1, '#1f2b55', '#8a5560', '#d07a72', 0.45, 0.42, 0.75],
    [20.2, '#0a1228', '#1b263f', '#8fa5d8', 0.55, 0.42, 1],
    [24, '#070d1c', '#141d33', '#8fa5d8', 0.55, 0.42, 1],
  ];
  const a = new THREE.Color(),
    b = new THREE.Color(),
    grey = new THREE.Color();
  W.setHour = (h) => {
    W.hour = h;
    let i = 0;
    while (i < KF.length - 2 && KF[i + 1][0] <= h) i++;
    const A = KF[i],
      Bk = KF[i + 1],
      t = (h - A[0]) / (Bk[0] - A[0]),
      mx = (k) => a.set(A[k]).lerp(b.set(Bk[k]), t),
      f = (k) => A[k] + (Bk[k] - A[k]) * t,
      w = W.rainOn ? 1 : 0;
    U.uNight.value = Math.min(1, f(6) + w * 0.1);
    U.uTop.value.copy(mx(1)).lerp(grey.set('#76838b').multiplyScalar(1 - f(6) * 0.93), w * 0.8);
    U.uHor.value.copy(mx(2)).lerp(grey.set('#a9b3b4').multiplyScalar(1 - f(6) * 0.93), w * 0.8);
    U.uSunC.value.copy(mx(3));
    if (w) U.uSunC.value.lerp(grey.set('#ffffff'), 0.4);
    sun.color.copy(U.uSunC.value);
    sun.intensity = U.uSunI.value = f(4) * (w ? 0.2 : 1);
    hemi.intensity = f(5) * (w ? 1.4 : 1) * 2.7;
    hemi.color.copy(U.uTop.value).lerp(b.set('#ffffff'), 0.6);
    hemi.groundColor.set('#8b8270').multiplyScalar((1 - f(6) * 0.7) * 0.55);
    scene.environmentIntensity = 0.7;
    W.fog = w ? 0.00042 : 0.00015 + 0.00009 * Math.max(0, 1 - Math.abs(h - 7) / 2) + 0.00005 * Math.max(0, 1 - Math.abs(h - 18) / 1.5);
    U.uCloud.value = w ? 1 : 0.3;
    U.uWet.value = w;
    scene.fog.color.copy(U.uHor.value);
    glow.material.opacity = Math.max(0, f(6) - 0.1);
    const day = h > 5.9 && h < 18.75,
      la = 0.334,
      de = -0.1,
      ha = (((day ? h : (h + 12) % 24) - 12.45) * Math.PI) / 12,
      sa = Math.sin(la) * Math.sin(de) + Math.cos(la) * Math.cos(de) * Math.cos(ha),
      al = Math.max(0.075, Math.asin(sa)),
      az = Math.atan2(-Math.sin(ha), Math.tan(de) * Math.cos(la) - Math.sin(la) * Math.cos(ha));
    U.uSun.value.set(Math.cos(al) * Math.sin(az), Math.sin(al), -Math.cos(al) * Math.cos(az));
    W.dirty = W.dirtyFar = W.skyDirty = true;
  };
  const last = new THREE.Vector3(1e9, 0, 0),
    mid = new THREE.Vector3(-240, 60, 20),
    ux = new THREE.Vector3(),
    uy = new THREE.Vector3(),
    tt = new THREE.Vector3();
  let lr = 0,
    lastFar = -1e9;
  const aim = (l, t, r) => {
    const c = l.shadow.camera,
      k = (2 * r) / l.shadow.mapSize.x,
      sd = U.uSun.value,
      D_ = r * 1.2 + 260;
    ux.set(0, 1, 0).cross(sd).normalize();
    uy.copy(sd).cross(ux);
    const X = t.dot(ux),
      Y = t.dot(uy);
    tt.copy(t)
      .addScaledVector(ux, Math.round(X / k) * k - X)
      .addScaledVector(uy, Math.round(Y / k) * k - Y); // snap to whole texels so edges do not crawl
    l.target.position.copy(tt);
    l.position.copy(tt).addScaledVector(sd, D_);
    c.left = c.bottom = -r;
    c.right = c.top = r;
    c.near = 5;
    c.far = D_ * 2;
    c.updateProjectionMatrix();
    l.target.updateMatrixWorld();
    l.shadow.bias = -(0.1 + r * 0.0009) / (D_ * 2);
    l.shadow.normalBias = 0.03 + r * 0.0009;
    l.shadow.needsUpdate = true;
  };
  W.shadow = (t, r) => {
    let ch = false;
    const n = performance.now();
    if (W.dirtyFar && n - lastFar > 120) {
      lastFar = n;
      W.dirtyFar = false;
      aim(sun2, mid, 2050);
      ch = true;
    }
    if (W.dirty || last.distanceTo(t) > r * 0.09 || Math.abs(lr - r) > r * 0.12) {
      last.copy(t);
      lr = r;
      W.dirty = false;
      aim(sun, t, r);
      ch = true;
    }
    return ch;
  };
  // mirror image of the shore, drawn small and only when a lake is near
  const rT = new THREE.WebGLRenderTarget(lite ? 256 : 896, lite ? 256 : 560, { type: THREE.HalfFloatType }),
    rc = new THREE.PerspectiveCamera(),
    fr = new THREE.Frustum(),
    pmx = new THREE.Matrix4(),
    pl = new THREE.Plane(),
    q4 = new THREE.Vector4(),
    cp4 = new THREE.Vector4();
  let turnR = 0;
  W.reflect = (R, cam, on) => {
    let bestL = null,
      bd = cam.position.y - farGround(cam.position.x, cam.position.z) < 8 ? 320 : 1200;
    if (on && !lite) {
      pmx.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse);
      fr.setFromProjectionMatrix(pmx);
      for (const l of W.lakes) {
        if (cam.position.y < l.y + 0.3) continue;
        const d = l.bb.distanceToPoint(cam.position);
        if (d < bd && fr.intersectsBox(l.bb)) {
          bd = d;
          bestL = l;
        }
      }
    }
    const k = wm.uniforms.uReflK;
    if (!bestL || cam.position.y - bestL.y > 420) {
      k.value = 0;
      return;
    }
    k.value = 1 - Math.min(1, Math.max(0, (cam.position.y - bestL.y - 260) / 160));
    if (++turnR & 1 && wm.uniforms.uRefl.value) return;
    rc.copy(cam);
    rc.position.y = 2 * bestL.y - cam.position.y;
    const e = new THREE.Vector3();
    cam.getWorldDirection(e);
    e.y *= -1;
    rc.up.set(0, 1, 0);
    rc.lookAt(e.add(rc.position));
    rc.updateMatrixWorld();
    rc.projectionMatrix.copy(cam.projectionMatrix);
    wm.uniforms.uReflM.value
      .set(0.5, 0, 0, 0.5, 0, 0.5, 0, 0.5, 0, 0, 0.5, 0.5, 0, 0, 0, 1)
      .multiply(rc.projectionMatrix)
      .multiply(rc.matrixWorldInverse);
    pl.set(new THREE.Vector3(0, 1, 0), -bestL.y + 0.05).applyMatrix4(rc.matrixWorldInverse);
    cp4.set(pl.normal.x, pl.normal.y, pl.normal.z, pl.constant);
    const P = rc.projectionMatrix,
      pe = P.elements;
    q4.set((Math.sign(cp4.x) + pe[8]) / pe[0], (Math.sign(cp4.y) + pe[9]) / pe[5], -1, (1 + pe[10]) / pe[14]);
    cp4.multiplyScalar(2 / cp4.dot(q4));
    pe[2] = cp4.x;
    pe[6] = cp4.y;
    pe[10] = cp4.z + 1;
    pe[14] = cp4.w;
    rc.projectionMatrixInverse.copy(P).invert();
    rc.layers.set(0);
    const o = R.getRenderTarget();
    R.setRenderTarget(rT);
    R.clear();
    R.render(scene, rc);
    R.setRenderTarget(o);
    wm.uniforms.uRefl.value = rT.texture;
  };
  W.tick = (dt, cam) => {
    if (rain.visible !== W.rainOn) rain.visible = W.rainOn;
    if (!W.rainOn) return;
    for (let i = 0; i < N; i++) {
      let y = rp[i * 6 + 1] - dt * 19;
      if (y < -10) y += 30;
      rp[i * 6 + 1] = y;
      rp[i * 6 + 4] = y + 0.8;
    }
    rg.attributes.position.needsUpdate = true;
    rain.position.copy(cam.position);
  };
  return W;
}
function noise3() {
  // tiling 3D noise: smooth in red, billowy in green
  const n = 64,
    a = new Uint8Array(n * n * n * 4),
    R = rng(77),
    lat = [4, 8, 16, 32].map((m) => Float32Array.from({ length: m ** 3 }, () => R())),
    cells = [6, 12].map((m) => Array.from({ length: m ** 3 }, () => [R(), R(), R()]));
  const val = (m, L, x, y, z) => {
    x *= m;
    y *= m;
    z *= m;
    const i = x | 0,
      j = y | 0,
      k = z | 0;
    let f = x - i,
      g = y - j,
      h = z - k;
    f = f * f * (3 - 2 * f);
    g = g * g * (3 - 2 * g);
    h = h * h * (3 - 2 * h);
    const q = (a, b, c) => L[((a % m) * m + (b % m)) * m + (c % m)],
      l = (a, b, t) => a + (b - a) * t;
    return l(
      l(l(q(i, j, k), q(i + 1, j, k), f), l(q(i, j + 1, k), q(i + 1, j + 1, k), f), g),
      l(l(q(i, j, k + 1), q(i + 1, j, k + 1), f), l(q(i, j + 1, k + 1), q(i + 1, j + 1, k + 1), f), g),
      h,
    );
  };
  const wor = (m, C, x, y, z) => {
    x *= m;
    y *= m;
    z *= m;
    const i = x | 0,
      j = y | 0,
      k = z | 0;
    let b = 9;
    for (let a = -1; a < 2; a++)
      for (let c = -1; c < 2; c++)
        for (let d = -1; d < 2; d++) {
          const p = C[(((i + a + m) % m) * m + ((j + c + m) % m)) * m + ((k + d + m) % m)],
            u = i + a + p[0] - x,
            v = j + c + p[1] - y,
            w = k + d + p[2] - z,
            q = u * u + v * v + w * w;
          if (q < b) b = q;
        }
    return 1 - Math.min(1, Math.sqrt(b));
  };
  for (let k = 0, o = 0; k < n; k++)
    for (let j = 0; j < n; j++)
      for (let i = 0; i < n; i++, o += 4) {
        const x = i / n,
          y = j / n,
          z = k / n;
        a[o] =
          255 *
          (val(4, lat[0], x, y, z) * 0.53 +
            val(8, lat[1], x, y, z) * 0.27 +
            val(16, lat[2], x, y, z) * 0.13 +
            val(32, lat[3], x, y, z) * 0.07);
        a[o + 1] = 255 * (wor(6, cells[0], x, y, z) * 0.65 + wor(12, cells[1], x, y, z) * 0.35);
      }
  const t = new THREE.Data3DTexture(a, n, n, n);
  t.wrapS = t.wrapT = t.wrapR = THREE.RepeatWrapping;
  t.minFilter = t.magFilter = THREE.LinearFilter;
  t.needsUpdate = true;
  return t;
}
// quick lookup of nearby road surface
let RI = null;
function roadIndex() {
  RI = new Map();
  D.roads.ways.forEach((w, id) => {
    if (w.w < 1.5) return;
    for (const p of resample(w, 2.5)) {
      const k = ((p[0] / 12) | 0) * 5000 + ((p[1] / 12) | 0) + 1e7;
      (RI.get(k) || RI.set(k, []).get(k)).push([p[0], p[1], w.w / 2, id]);
    }
  });
}
export function onRoad(x, z, skip = -1, pad = 0) {
  for (let i = -1; i < 2; i++)
    for (let j = -1; j < 2; j++) {
      const a = RI.get((((x / 12) | 0) + i) * 5000 + ((z / 12) | 0) + j + 1e7);
      if (a) for (const p of a) if (p[3] !== skip && Math.hypot(p[0] - x, p[1] - z) < Math.hypot(p[2] + pad, 0.6)) return true;
    }
  return false;
}
const KC = [col('#d8d3c4'), col('#2a2a2a'), col('#a39d90')];
function kerb(G, x1, z1, x2, z2, nx, nz, c, ad) {
  const h = 0.17,
    w = 0.2,
    a = ground(x1, z1) - 0.02,
    b = ground(x2, z2) - 0.02,
    C = KC[c],
    P = [
      [x1, a, z1],
      [x2, b, z2],
      [x1, a + h, z1],
      [x2, b + h, z2],
      [x1 + nx * w, a + h, z1 + nz * w],
      [x2 + nx * w, b + h, z2 + nz * w],
      [x1 + nx * w, a - 0.1, z1 + nz * w],
      [x2 + nx * w, b - 0.1, z2 + nz * w],
    ];
  for (const [q, n] of [
    [
      [0, 1, 3, 2],
      [-nx, 0, -nz],
    ],
    [
      [2, 3, 5, 4],
      [0, 1, 0],
    ],
    [
      [4, 5, 7, 6],
      [nx, 0, nz],
    ],
  ]) {
    const k = q.map((i) => G.v(...P[i], ...n, C, { aK: [ad ? ad[i % 2] : -1] }));
    const A = P[q[0]],
      B = P[q[1]],
      E = P[q[2]],
      ux = B[0] - A[0],
      uy = B[1] - A[1],
      uz = B[2] - A[2],
      vx = E[0] - A[0],
      vy = E[1] - A[1],
      vz = E[2] - A[2],
      s = (uy * vz - uz * vy) * n[0] + (uz * vx - ux * vz) * n[1] + (ux * vy - uy * vx) * n[2];
    s > 0 ? G.ix.push(k[0], k[1], k[2], k[0], k[2], k[3]) : G.ix.push(k[0], k[2], k[1], k[0], k[3], k[2]);
  }
}
const areaOf = (r) => {
    let a = 0;
    for (let i = 0, j = r.length - 2; i < r.length; j = i, i += 2) a += r[j] * r[i + 1] - r[i] * r[j + 1];
    return Math.abs(a / 2);
  },
  mean = (r) => {
    let x = 0,
      z = 0;
    for (let i = 0; i < r.length; i += 2) {
      x += r[i];
      z += r[i + 1];
    }
    return [(x * 2) / r.length, (z * 2) / r.length];
  };
