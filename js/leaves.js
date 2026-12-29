// Paints the leaf textures: twelve 512 px cells, colour and cut-out drawn separately so edges stay clean.
import * as THREE from 'three';
import { rng } from './core.js';
export const CELL = {
  mango: 0,
  feather: 1,
  droop: 2,
  teak: 3,
  wisp: 4,
  red: 5,
  yellow: 6,
  small: 7,
  frond: 8,
  fan: 9,
  pink: 10,
  orange: 11,
};
export function leafAtlas() {
  const W = 2048,
    H = 1536,
    mk = () => {
      const c = document.createElement('canvas');
      c.width = W;
      c.height = H;
      return c.getContext('2d', { willReadFrequently: true });
    },
    A = mk(),
    B = mk();
  B.fillStyle = '#000';
  B.fillRect(0, 0, W, H);
  const hsl = (h, s, l) => `hsl(${h} ${s}% ${l}%)`;
  const cell = (n, bg, seed, fn) => {
    const x = (n % 4) * 512,
      y = ((n / 4) | 0) * 512,
      R = rng(seed);
    for (const g of [A, B]) {
      g.save();
      g.beginPath();
      g.rect(x, y, 512, 512);
      g.clip();
      g.translate(x, y);
    }
    A.fillStyle = bg;
    A.fillRect(0, 0, 512, 512);
    // leaf with a midrib and two-tone halves, base at (x,y), pointing along a
    const leaf = (x, y, a, l, w, h, s, li, bend = 0) => {
      for (const [g, m] of [
        [A, 0],
        [B, 1],
      ]) {
        g.save();
        g.translate(x, y);
        g.rotate(a);
        for (const q of [1, -1]) {
          g.beginPath();
          g.moveTo(0, 0);
          g.bezierCurveTo(l * 0.25, q * w * 0.62 + bend * 0.3, l * 0.68, q * w * 0.58 + bend, l, bend * 1.6);
          g.quadraticCurveTo(l * 0.5, bend * 0.7, 0, 0);
          if (m) g.fillStyle = '#fff';
          else {
            const k = g.createLinearGradient(0, 0, l, 0);
            k.addColorStop(0, hsl(h, s, li * 0.62));
            k.addColorStop(0.6, hsl(h, s, li * (q > 0 ? 1.08 : 0.9)));
            k.addColorStop(1, hsl(h - 6, s, li * 1.12));
            g.fillStyle = k;
          }
          g.fill();
        }
        if (!m && w > 9) {
          g.strokeStyle = hsl(h - 8, s * 0.8, li * 1.55);
          g.lineWidth = Math.max(1, w * 0.045);
          g.beginPath();
          g.moveTo(0, 0);
          g.quadraticCurveTo(l * 0.5, bend * 0.7, l * 0.96, bend * 1.55);
          g.stroke();
        }
        g.restore();
      }
    };
    const stem = (x1, y1, x2, y2, w, c = '#4b4a2a', cx = (x1 + x2) / 2, cy = (y1 + y2) / 2) => {
      for (const [g, k] of [
        [A, c],
        [B, '#fff'],
      ]) {
        g.strokeStyle = k;
        g.lineWidth = w;
        g.lineCap = 'round';
        g.beginPath();
        g.moveTo(x1, y1);
        g.quadraticCurveTo(cx, cy, x2, y2);
        g.stroke();
      }
    };
    const dot = (x, y, r, c) => {
      for (const [g, k] of [
        [A, c],
        [B, '#fff'],
      ]) {
        g.fillStyle = k;
        g.beginPath();
        g.arc(x, y, r, 0, 7);
        g.fill();
      }
    };
    fn({ R, leaf, stem, dot });
    for (const g of [A, B]) g.restore();
  };
  // bipinnate frond: many tiny leaflets on side stalks
  const frond2 = ({ R, leaf, stem }, x, y, a, l, h, s, li) => {
    const n = 9,
      bend = (R() - 0.5) * 0.7,
      z = Math.max(0.55, l / 235);
    let px = x,
      py = y,
      q = a;
    for (let i = 0; i < n; i++) {
      q += bend / n;
      const nx = px + (Math.cos(q) * l) / n,
        ny = py + (Math.sin(q) * l) / n;
      stem(px, py, nx, ny, 2.4);
      if (i > 0)
        for (const sd of [1, -1]) {
          const b = q + sd * (1.15 - 0.06 * i),
            m = l * 0.3 * (1 - Math.abs(i / n - 0.45) * 0.9);
          for (let k = 1; k < 8; k++) {
            const t = (k / 8) * m,
              cx = nx + Math.cos(b) * t,
              cy = ny + Math.sin(b) * t;
            for (const e of [1, -1]) leaf(cx, cy, b + e * 1.05, (13 + R() * 5) * z, 8.5 * z, h + R() * 10 - 5, s, li * (0.8 + R() * 0.45));
          }
        }
      px = nx;
      py = ny;
    }
  };
  cell(0, '#3c5524', 1, ({ R, leaf, stem }) => {
    for (let c = 20; c >= 0; c--) {
      const r = Math.sqrt(c / 20) * 200,
        q = c * 2.39996,
        x = 256 + Math.cos(q) * r,
        y = 256 + Math.sin(q) * r,
        lt = R() * 9 - 3;
      stem(256, 256, x, y, 4);
      for (let i = 0; i < 14; i++) {
        const a = (i / 14) * 6.283 + R() * 0.5,
          l = 44 + R() * 30;
        leaf(x, y, a, l, 12 + R() * 7, 86 + R() * 18, 40, 20 + lt + R() * 12 + (i > 9 ? 4 : 0), (R() - 0.5) * 9);
      }
    }
  });
  cell(1, '#4b6229', 2, (p) => {
    for (let i = 25; i >= 0; i--) {
      const r = Math.sqrt(i / 26) * 170,
        q = i * 2.4;
      frond2(
        p,
        256 + Math.cos(q) * r * 0.75,
        256 + Math.sin(q) * r * 0.75,
        q + (p.R() - 0.5) * 1.3,
        125 + p.R() * 30,
        84 + p.R() * 8,
        42,
        27 + p.R() * 13,
      );
    }
  });
  cell(2, '#344f22', 3, ({ R, leaf, stem }) => {
    for (const x0 of [120, 256, 392]) {
      stem(x0, 0, x0 + (R() - 0.5) * 50, 470, 6);
      for (let i = 0; i < 24; i++) {
        const y = 6 + i * 17,
          s = i % 2 ? 1 : -1;
        leaf(
          x0 + (R() - 0.5) * 12,
          y,
          Math.PI / 2 - s * (0.62 + R() * 0.35),
          120 + R() * 50,
          21 + R() * 7,
          96 + R() * 14,
          44,
          18 + R() * 14,
          s * (20 + R() * 10),
        );
      }
    }
  });
  cell(3, '#5a6f33', 4, ({ R, leaf, stem }) => {
    for (let i = 0; i < 15; i++) {
      const a = (i / 15) * 6.283 * 1.6 + R() * 0.6,
        r = i < 7 ? 20 : 70 + R() * 50,
        x = 256 + Math.cos(a) * r,
        y = 256 + Math.sin(a) * r;
      leaf(x, y, a + (R() - 0.5) * 0.7, 140 + R() * 40, 92 + R() * 30, 80 + R() * 12, 34, 26 + R() * 12, (R() - 0.5) * 20);
    }
  });
  cell(4, '#5d6f45', 5, ({ R, leaf, stem }) => {
    for (let j = 0; j < 8; j++) {
      const x = 30 + j * 60 + R() * 20,
        y = R() * 70;
      stem(x, y, x + (R() - 0.5) * 70, y + 380, 2.6, '#6b6248');
      for (let i = 0; i < 22; i++) {
        const s = i % 2 ? 1 : -1;
        leaf(
          x + (R() - 0.5) * 20,
          y + i * 17,
          Math.PI / 2 - s * (0.25 + R() * 0.55),
          82 + R() * 52,
          8 + R() * 5,
          84 + R() * 14,
          24,
          30 + R() * 15,
          s * (6 + R() * 14),
        );
      }
    }
  });
  const blooms = (n, seed, h1, h2, s, l, leafy) =>
    cell(n, `hsl(${h1} ${s}% ${l * 0.8}%)`, seed, (p) => {
      for (let i = 0; i < leafy; i++) frond2(p, 256, 256, (i / leafy) * 6.283 + p.R(), 225, 84, 42, 30);
      for (let c = 0; c < 13; c++) {
        const x = 256 + Math.cos(c * 2.4) * Math.sqrt(c / 13) * 215,
          y = 256 + Math.sin(c * 2.4) * Math.sqrt(c / 13) * 215;
        for (let i = 0; i < 34; i++) {
          const a = p.R() * 6.283,
            r = Math.sqrt(p.R()) * 46,
            h = h1 + p.R() * (h2 - h1);
          p.leaf(x + Math.cos(a) * r, y + Math.sin(a) * r, p.R() * 6.283, 17 + p.R() * 10, 17, h, s, l * (0.7 + p.R() * 0.5));
        }
      }
    });
  blooms(5, 6, 4, 20, 82, 46, 6);
  blooms(6, 7, 44, 52, 88, 50, 7);
  blooms(10, 8, 318, 334, 62, 48, 3);
  blooms(11, 9, 8, 24, 84, 50, 3);
  cell(7, '#4a5f2a', 10, ({ R, leaf, stem }) => {
    for (let j = 0; j < 15; j++) {
      const a = (j / 15) * 6.283 + R() * 0.3,
        l = 150 + R() * 90;
      let x = 256,
        y = 256;
      const ex = 256 + Math.cos(a) * l,
        ey = 256 + Math.sin(a) * l;
      stem(x, y, ex, ey, 3.2);
      for (let i = 2; i < 12; i++) {
        const t = i / 12;
        leaf(
          x + (ex - x) * t,
          y + (ey - y) * t,
          a + (i % 2 ? 1 : -1) * (0.7 + R() * 0.5),
          42 + R() * 26,
          21 + R() * 10,
          78 + R() * 22,
          38,
          25 + R() * 15,
          (R() - 0.5) * 8,
        );
      }
      leaf(ex, ey, a, 46, 22, 86, 38, 33);
    }
  });
  cell(8, '#55702c', 11, ({ R, leaf, stem }) => {
    for (let i = 0; i < 58; i++) {
      const t = i / 58,
        x = 10 + t * 470,
        w = 205 * Math.pow(Math.sin(Math.min(1, t * 1.15 + 0.16) * Math.PI * 0.86 + 0.18), 0.6);
      for (const s of [1, -1])
        leaf(x, 256, s * (1.28 - 0.62 * t) + (R() - 0.5) * 0.13, w * (0.9 + R() * 0.2), 11, 76 + R() * 14, 42, 25 + R() * 13, s * 8);
    }
    stem(2, 256, 494, 256, 9, '#8b8a48');
  });
  cell(9, '#5d6d38', 12, ({ R, leaf, stem }) => {
    stem(256, 505, 256, 300, 12, '#8a8350');
    for (let i = 0; i < 27; i++) {
      const a = -Math.PI / 2 + (i / 26 - 0.5) * 4.5;
      leaf(256, 300, a, 205 + R() * 28, 31, 74 + R() * 10, 32, 25 + R() * 11, 0);
    }
  });
  const a = A.getImageData(0, 0, W, H).data,
    b = B.getImageData(0, 0, W, H).data;
  for (let i = 0; i < a.length; i += 4) a[i + 3] = b[i];
  const t = new THREE.DataTexture(new Uint8Array(a.buffer), W, H);
  t.colorSpace = THREE.SRGBColorSpace;
  t.generateMipmaps = true;
  t.minFilter = THREE.LinearMipmapLinearFilter;
  t.magFilter = THREE.LinearFilter;
  t.anisotropy = 4;
  t.needsUpdate = true;
  return t;
}
