import * as THREE from 'three';
// The places you can walk into. Each file lists the buildings it opens, the ground it levels, the trees it clears and how to build it.
import { D, U, X0, Z0, WX } from '../core.js';
import { level, PLACES, PAVED, lowFloors } from '../inside.js';
import { moveTrees } from '../streets.js';
import { Place } from '../kit.js';
import { letGo } from '../split.js';
import main from './main.js';
import som from './som.js';
import lhc from './lhc.js';
import lhc2 from './lhc2.js';
import land from './land.js';
import land2 from './land2.js';
import street from './street.js';
import hostel from './hostel.js';
import sac from './sac.js';
import hosta from './hosta.js';
import hostb from './hostb.js';
import hostc from './hostc.js';
import hostd from './hostd.js';
import deptb from './deptb.js';
export const LIST = [main, som, lhc, lhc2, land, land2, street, hostel, sac, hosta, hostb, hostc, hostd, deptb];
export function prepare() {
  const pads = [],
    clear = [],
    cuts = [];
  for (const m of LIST) {
    for (const p of m.pads || []) {
      pads.push(p);
      if (p.b != null && !p.shut) D.buildings[p.b].open = p.y;
    }
    for (const [i, q] of Object.entries(m.looks || {})) Object.assign(D.buildings[i], q);
    clear.push(...(m.clear || []));
    cuts.push(...(m.cuts || []));
    if (m.corridor) D.ownCorridor = true;
  }
  level(pads);
  moveTrees(clear, cuts);
  const C = clear.map((r) => {
    let a = 1e9,
      b = -1e9,
      c = 1e9,
      d = -1e9;
    for (let i = 0; i < r.length; i += 2) {
      a = Math.min(a, r[i]);
      b = Math.max(b, r[i]);
      c = Math.min(c, r[i + 1]);
      d = Math.max(d, r[i + 1]);
    }
    return [a, b, c, d, r];
  });
  D.cleared = (x, z) =>
    C.some(([a, b, c, d, r]) => {
      if (x < a || x > b || z < c || z > d) return false;
      let q = false;
      for (let i = 0, j = r.length - 2; i < r.length; j = i, i += 2)
        if (r[i + 1] > z !== r[j + 1] > z && x < ((r[j] - r[i]) * (z - r[i + 1])) / (r[j + 1] - r[i + 1]) + r[i]) q = !q;
      return q;
    });
}
// rest: lets the browser draw between two places, so the loading screen keeps moving
export async function raise(scene, rest) {
  const all = LIST.reduce((n, m) => n + m.parts.length, 0);
  let done = 0;
  for (const m of LIST) {
    const t = performance.now();
    for (const o of m.parts) {
      await rest?.(done++ / all);
      const p = new Place(scene, o);
      o.build(p);
      p.finish();
    }
    m.ms = performance.now() - t;
  }
  near(scene);
  pave();
  return PLACES;
}
function pave() {
  const t = U.uSplat.value,
    c = t.image,
    k = c.width / WX,
    g = c.getContext('2d'),
    s = 1 / k;
  g.fillStyle = 'rgb(0,255,0)';
  lowFloors(s, (x, z) => g.fillRect(Math.floor((x - X0) * k), Math.floor((z - Z0) * k), 1, 1));
  for (const r of PAVED) {
    g.beginPath();
    for (const [x, z] of r) g.lineTo((x - X0) * k, (z - Z0) * k);
    g.closePath();
    g.fill();
  }
  t.needsUpdate = true;
}
// draws the outer shells by neighbourhood (220 m squares) instead of one by one. The single meshes are not drawn any more, but clicks still find them
export const CELLS = [];
function near(scene) {
  const G = new Map();
  for (const p of PLACES)
    for (const m of p.meshes) {
      const k = [Math.round(p.x / 220), Math.round(p.z / 220), m.material.uuid, Object.keys(m.geometry.attributes).sort().join()].join('|');
      (G.get(k) || G.set(k, []).get(k)).push(m);
    }
  for (const L of G.values()) {
    let n = 0,
      c = 0;
    for (const m of L) {
      m.updateMatrixWorld();
      n += m.geometry.attributes.position.count;
      c += (m.geometry.index || m.geometry.attributes.position).count;
    }
    const g = new THREE.BufferGeometry(),
      A = L[0].geometry.attributes,
      simple = L.every((m) => m.matrixWorld.equals(I4) && !m.geometry.groups.length);
    if (L.length < 2 || !simple) {
      for (const m of L) CELLS.push(m);
      continue;
    }
    for (const k in A) {
      const a = A[k],
        o = new a.array.constructor(n * a.itemSize);
      let i = 0;
      for (const m of L) {
        o.set(m.geometry.attributes[k].array.subarray(0, m.geometry.attributes[k].count * a.itemSize), i);
        i += m.geometry.attributes[k].count * a.itemSize;
      }
      g.setAttribute(k, new THREE.BufferAttribute(o, a.itemSize, a.normalized));
    }
    const ix = new Uint32Array(c);
    let i = 0,
      b = 0;
    for (const m of L) {
      const q = m.geometry.index,
        v = m.geometry.attributes.position.count;
      if (q) for (let j = 0; j < q.count; j++) ix[i++] = q.array[j] + b;
      else for (let j = 0; j < v; j++) ix[i++] = j + b;
      b += v;
    }
    g.setIndex(new THREE.BufferAttribute(ix, 1));
    g.computeBoundingSphere();
    const m = L[0],
      q = new THREE.Mesh(g, m.material);
    q.castShadow = m.castShadow;
    q.receiveShadow = m.receiveShadow;
    q.renderOrder = m.renderOrder;
    if (m.customDepthMaterial) q.customDepthMaterial = m.customDepthMaterial;
    q.layers.mask = m.layers.mask;
    for (const o of L) {
      o.visible = false;
      for (const k in A) if (k !== 'position') o.geometry.deleteAttribute(k); // clicks only need the shape
    }
    letGo(g);
    scene.add(q);
    CELLS.push(q);
  }
}
const I4 = new THREE.Matrix4();
// far shells are left out of the mirror image in the lakes (layer 0 is what the mirror sees)
export function tickCells(p) {
  for (const m of CELLS) {
    const s = m.geometry.boundingSphere || (m.geometry.computeBoundingSphere(), m.geometry.boundingSphere),
      v = Math.hypot(p.x - s.center.x, p.z - s.center.z) - s.radius < 420 ? 0 : 1;
    if (m.lay !== v) {
      m.lay = v;
      m.layers.set(v);
    }
  }
}
