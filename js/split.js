// Cuts one big mesh into squares, so that what is behind you or far from the shadow is not sent to the graphics card.
import * as THREE from 'three';
const drop = function () {
  this.array = null;
};
// Once the graphics card has a mesh, the copy in memory can go. Only for meshes nobody clicks on or reads later.
// If the card loses its data, main.js reloads the page.
export function letGo(g) {
  if (!g.boundingSphere) g.computeBoundingSphere();
  for (const a of [...Object.values(g.attributes), g.index]) if (a && !a.isInterleavedBufferAttribute) a.onUpload(drop);
}
// keep: the whole mesh is still needed for clicks, hidden
export function split(scene, m, size, keep = false) {
  const g = m.geometry,
    p = g.attributes.position.array,
    ix = g.index.array,
    n = ix.length / 3,
    of = new Int32Array(n),
    cells = new Map();
  for (let i = 0; i < n; i++) {
    const a = ix[i * 3] * 3,
      b = ix[i * 3 + 1] * 3,
      c = ix[i * 3 + 2] * 3,
      k = Math.floor((p[a] + p[b] + p[c]) / 3 / size) * 4096 + Math.floor((p[a + 2] + p[b + 2] + p[c + 2]) / 3 / size);
    let q = cells.get(k);
    if (!q) cells.set(k, (q = { i: cells.size, n: 0 }));
    q.n++;
    of[i] = q.i;
  }
  const L = [...cells.values()].map((q) => ({ ix: new Uint32Array(q.n * 3), at: 0, b: new THREE.Box3() })),
    v = new THREE.Vector3();
  for (let i = 0; i < n; i++) {
    const q = L[of[i]];
    for (let j = 0; j < 3; j++) {
      const a = ix[i * 3 + j];
      q.ix[q.at++] = a;
      q.b.expandByPoint(v.fromArray(p, a * 3));
    }
  }
  const out = L.map((q) => {
    const h = new THREE.BufferGeometry();
    for (const k in g.attributes) h.setAttribute(k, g.attributes[k]); // shared: on the card only once
    h.setIndex(new THREE.BufferAttribute(q.ix, 1));
    h.boundingBox = q.b;
    h.boundingSphere = q.b.getBoundingSphere(new THREE.Sphere());
    h.index.onUpload(drop);
    const c = new THREE.Mesh(h, m.material);
    c.castShadow = m.castShadow;
    c.receiveShadow = m.receiveShadow;
    c.renderOrder = m.renderOrder;
    c.layers.mask = m.layers.mask;
    if (m.customDepthMaterial) c.customDepthMaterial = m.customDepthMaterial;
    scene.add(c);
    return c;
  });
  if (keep) m.visible = false;
  else {
    for (const k in g.attributes) g.attributes[k].onUpload(drop);
    scene.remove(m);
  }
  return out;
}
