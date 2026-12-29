// drive the page by hand
const C = campus;
window.LF = await import('/js/life.js');
window.RAF = window.requestAnimationFrame;
window.requestAnimationFrame = () => 0;
await new Promise((r) => setTimeout(r, 300));
window.bare = (v) =>
  document.querySelectorAll('body>*:not(script)').forEach((e) => {
    if (e !== C.R.domElement && !e.contains(C.R.domElement)) e.style.visibility = v ? 'hidden' : '';
  });
window.run_ = (s, dt = 1 / 60) => {
  for (let i = 0; i < s / dt; i++) C.step(dt);
  C.render();
  C.render();
};
window.go = (m, x, z, fx, fz, l) => {
  C.setMode(m, { x, z }, { x: fx, z: fz });
  C.setLens(l);
  run_(3);
};
const gl = C.R.getContext(),
  px = new Uint8Array(4);
window.time_ = (n = 40) => {
  C.q = 2;
  const a = [],
    f = () => {
      C.step(1 / 60);
      C.render();
      gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px);
    };
  for (let i = 0; i < 8; i++) f();
  for (let i = 0; i < n; i++) {
    const t = performance.now();
    f();
    a.push(performance.now() - t);
  }
  a.sort((x, y) => x - y);
  return [+a[n >> 1].toFixed(1), +a[(n * 0.9) | 0].toFixed(1)];
};
window.shot = (p, t, fov = 42, n = 3) => {
  const { cam, U, W, step, render } = C,
    set = () => {
      cam.position.set(...p);
      cam.fov = fov;
      cam.up.set(0, 1, 0);
      cam.lookAt(...t);
      cam.updateProjectionMatrix();
      cam.updateMatrixWorld();
    };
  for (let i = 0; i < n; i++) {
    set();
    step(0.016);
  }
  set();
  U.uEye.value.copy(cam.position);
  U.uNear.value = 1;
  U.uCut.value = 0;
  W.tick(0.001, cam);
  C.R.shadowMap.needsUpdate = true;
  W.dirty = true;
  render();
  set();
  render();
};
window.near_ = (g, r, dy, ty, f, ang = 0.7, n = 3) => {
  const p = g.position;
  shot([p.x + r, p.y + 3, p.z + r], [p.x, p.y, p.z], f, 3);
  const a = g.rotation.y + ang;
  shot([p.x + Math.sin(a) * r, p.y + dy, p.z + Math.cos(a) * r], [p.x, p.y + ty, p.z], f, n);
};
const ag = C.life.agents;
window.W_ = ag.filter((a) => a.p && !a.cyc);
window.C_ = ag.filter((a) => a.cyc);
window.A_ = ag.filter((a) => !a.p && !a.stops);
window.men = W_.filter((a) => !a.p.o.f);
window.mc = C_.filter((a) => !a.p.o.f);
window.openSpot = () => {
  const P = C.P;
  let best = null;
  for (let i = 0; i < 4000; i++) {
    const x = -900 + Math.random() * 1300,
      z = -900 + Math.random() * 1100;
    if (P.room(x, z, 9) < 11 || K_.lakeAt(x, z)) continue;
    let t = 0;
    for (let a = 0; a < 6.28; a += 0.5) for (const r of [3, 7, 11, 15]) if (SO.near(x + Math.cos(a) * r, z + Math.sin(a) * r, 1.2)) t++;
    const s = Math.abs(gr(x + 6, z) - gr(x - 6, z)) + Math.abs(gr(x, z + 6) - gr(x, z - 6));
    const k = t + s * 4;
    if (!best || k < best[0]) best = [k, x, z];
  }
  P.place(best[1], best[2]);
  P.yaw = P.cy = Math.atan2(-C.U.uSun.value.x, -C.U.uSun.value.z);
  C.setLens(1);
  run_(0.5);
  return best;
};
window.LW =
  (i, r, dy, ty, f = 32, a = 0.25) =>
  () => {
    const q = C.crew.list[i];
    shot([q.x + Math.sin(q.yaw + a) * r, q.y + dy, q.z + Math.cos(q.yaw + a) * r], [q.x, q.y + ty, q.z], f, 2);
  };
window.CF =
  (dx, r, dy, ty, fv = 40) =>
  () => {
    const P = C.P,
      y = P.g.position.y,
      a = P.cy + dx;
    shot([P.x - Math.sin(a) * r, y + dy, P.z - Math.cos(a) * r], [P.x + Math.sin(P.cy) * 3, y + ty, P.z + Math.cos(P.cy) * 3], fv, 2);
  };
// planted feet and broken joints on the real ground
window.feet_ = (run, secs = 8, turn = 0) => {
  const P = C.P,
    p = P.pp;
  let bad = 0,
    slip = 0,
    worst = 0,
    n = 0,
    lock = [null, null];
  const V = C.cam.position.constructor,
    q = new V();
  C.keys.clear();
  go('walk', 246, -38, 260, -38, 1);
  C.keys.add('KeyW');
  if (run) C.keys.add('ShiftLeft');
  for (let i = 0; i < secs * 60; i++) {
    if (turn && i % 90 === 45) C.keys.add(i % 180 === 45 ? 'KeyA' : 'KeyD');
    if (turn && i % 90 === 70) {
      C.keys.delete('KeyA');
      C.keys.delete('KeyD');
    }
    C.step(1 / 60);
    p.g.parent.updateMatrixWorld(true);
    ['L', 'R'].forEach((s, j) => {
      const f = p.mo.ft[j];
      p.b['to' + s].getWorldPosition(q);
      if (!isFinite(q.x + q.y + q.z)) bad++;
      if (f.on && f.c[4] <= 0.001) {
        if (lock[j]) {
          const d = Math.hypot(q.x - lock[j].x, q.z - lock[j].z);
          if (d > worst) worst = d;
        } else {
          lock[j] = q.clone();
          n++;
        }
      } else lock[j] = null;
    });
  }
  const v = P.v;
  C.keys.clear();
  return { steps: n, worstDrift: +worst.toFixed(3), bad, speed: +v.toFixed(2) };
};
window.crowd = (secs = 20) => {
  let bad = 0,
    seen = 0,
    mv = 0;
  for (let i = 0; i < secs * 60; i++) {
    C.step(1 / 60);
    if (i % 30 === 0)
      for (const a of ag)
        if (a.p) {
          seen++;
          for (const k in a.p.b) {
            const q = a.p.b[k].quaternion,
              o = a.p.b[k].position;
            if (!isFinite(q.x + q.y + q.z + q.w + o.x + o.y + o.z)) {
              bad++;
              break;
            }
          }
        }
  }
  return { people: ag.filter((a) => a.p).length, looks: seen, bad };
};
window.drift_ = (run) => {
  const P = C.P,
    p = P.pp,
    V = C.cam.position.constructor,
    q = new V(),
    out = [];
  let lock = [null, null],
    all = [];
  C.keys.clear();
  go('walk', 246, -38, 260, -38, 1);
  C.keys.add('KeyW');
  if (run) C.keys.add('ShiftLeft');
  let lx = P.x,
    lz = P.z,
    ly = P.yaw;
  for (let i = 0; i < 480; i++) {
    C.step(1 / 60);
    const mv = Math.hypot(P.x - lx, P.z - lz) * 60,
      ang = Math.atan2(P.x - lx, P.z - lz) - P.yaw;
    lx = P.x;
    lz = P.z;
    p.g.parent.updateMatrixWorld(true);
    ['L', 'R'].forEach((s, j) => {
      const f = p.mo.ft[j];
      p.b['to' + s].getWorldPosition(q);
      if (f.on && f.c[4] <= 0.001) {
        if (lock[j]) {
          const d = Math.hypot(q.x - lock[j].x, q.z - lock[j].z);
          lock[j].d = Math.max(lock[j].d, d);
          if (d > 0.05 && out.length < 8)
            out.push([
              i,
              s,
              +d.toFixed(2),
              'moved ' + mv.toFixed(1),
              'facing off by ' + Math.atan2(Math.sin(ang), Math.cos(ang)).toFixed(2),
              'v ' + P.v.toFixed(1),
            ]);
        } else {
          lock[j] = q.clone();
          lock[j].d = 0;
        }
      } else {
        if (lock[j]) all.push(lock[j].d);
        lock[j] = null;
      }
    });
  }
  C.keys.clear();
  all.sort((a, b) => a - b);
  return JSON.stringify({ steps: all.length, median: +all[all.length >> 1].toFixed(3), over5cm: all.filter((x) => x > 0.05).length, out });
};
const ph_ = W_.filter((a) => a.p.ph);
window.PH = ph_;
window.K_ = await import('/js/core.js');
window.gr = K_.ground;
window.SO = await import('/js/solid.js');
window.LK = await import('/js/lake.js');
window.at_ = (x, z, a, r, dy, ty, f = 38, n = 3, y0) => {
  const g = y0 ?? gr(x, z);
  shot([x + Math.sin(a) * r, g + dy, z + Math.cos(a) * r], [x, g + ty, z], f, n);
};
window.sheet = (fs, cols = 3) => {
  const cv = document.getElementById('_sh') || Object.assign(document.createElement('canvas'), { id: '_sh' });
  cv.style.cssText = 'position:fixed;inset:0;width:100vw;height:100vh;z-index:999;visibility:visible;background:#fff';
  document.body.append(cv);
  const el = campus.R.domElement,
    rows = Math.ceil(fs.length / cols),
    w = Math.floor(1800 / cols),
    h = Math.floor(1320 / rows);
  cv.width = 1800;
  cv.height = 1320;
  const c = cv.getContext('2d');
  fs.forEach((f, i) => {
    f();
    const a = el.width / el.height,
      b = w / h;
    let sw = el.width,
      sh = el.height;
    if (a > b) sw = sh * b;
    else sh = sw / b;
    c.drawImage(el, (el.width - sw) / 2, (el.height - sh) / 2, sw, sh, (i % cols) * w, Math.floor(i / cols) * h, w - 4, h - 4);
  });
};
window.nosheet = () => document.getElementById('_sh')?.remove();
window.me =
  (a, r, dy, ty, f = 38, n = 2) =>
  () => {
    const P = C.P,
      y = P.g.position.y;
    shot([P.x + Math.sin(P.yaw + a) * r, y + dy, P.z + Math.cos(P.yaw + a) * r], [P.x, y + ty, P.z], f, n);
  };
{
  const r = C.life.agents.find((a) => a.stops).path || [
    [0, 0],
    [1, 1],
  ];
  let k = 0,
    b = 0;
  for (let i = 0; i < r.length - 1; i++) {
    const l = Math.hypot(r[i + 1][0] - r[i][0], r[i + 1][1] - r[i][1]);
    if (l > b) {
      b = l;
      k = i;
    }
  }
  const u = [(r[k + 1][0] - r[k][0]) / b, (r[k + 1][1] - r[k][1]) / b];
  window.RD = { a: r[k], b: r[k + 1], u, l: b, yaw: Math.atan2(u[0], u[1]) };
}
window.road = (d = 8, side = 0) => {
  const P = C.P;
  P.place(RD.a[0] + RD.u[0] * d + RD.u[1] * side, RD.a[1] + RD.u[1] * d - RD.u[0] * side);
  P.yaw = P.cy = RD.yaw;
};
window.eyeview =
  (n = 2) =>
  () => {
    for (let i = 0; i < n; i++) C.step(1 / 60);
    C.render();
    C.render();
  };
window.init = (h = 9.5) => {
  bare(true);
  C.setHour(h);
  C.setMode('walk', { x: RD.a[0] + RD.u[0] * 20, z: RD.a[1] + RD.u[1] * 20 });
  C.setLens(1);
  run_(0.5);
};
window.rideB = (k) => {
  const P = C.P,
    L = C.life;
  if (P.on) P.leave();
  for (const b of L.beasts)
    if (b.moved && b.kind !== k) {
      b.settle?.(b.moved[0], b.moved[1], 0);
      if (b.kind !== 'croc') {
        b.g.position.set(b.moved[0], gr(...b.moved), b.moved[1]);
      }
    }
  road(20);
  let a = L.beasts.find((b) => b.kind === k);
  const g = a.g.position,
    h = [g.x, g.z];
  a = L.saddle(a);
  a.moved = a.moved || h;
  P.mount(k, { a, x: P.x, z: P.z, yaw: RD.yaw });
};
window.dunk = (q, yaw = 1.57) => {
  const P = C.P;
  if (P.on) P.leave();
  P.place(q[0], q[1]);
  P.x = q[0];
  P.z = q[1];
  P.y = K_.lakeAt(...q).lvl;
  P.yaw = P.cy = yaw;
  P.v = 0;
  P.free = 0;
  run_(1.5);
};
window.WS =
  (a, r, dy, ty, f = 40) =>
  () => {
    const P = C.P,
      y = K_.lakeAt(P.x, P.z)?.lvl ?? P.y;
    shot([P.x + Math.sin(P.yaw + a) * r, y + dy, P.z + Math.cos(P.yaw + a) * r], [P.x, y + ty, P.z], f, 2);
  };
window.CLR = [-351.49, 417.34];
window.WD = [-289.83, 367.36];
window.openSpot = () => {
  const P = C.P;
  let best = null;
  for (let i = 0; i < 4000; i++) {
    const x = -900 + Math.random() * 1300,
      z = -900 + Math.random() * 1100;
    if (P.room(x, z, 9) < 11 || K_.lakeAt(x, z)) continue;
    let t = 0;
    for (let a = 0; a < 6.28; a += 0.5) for (const r of [3, 7, 11, 15]) if (SO.near(x + Math.cos(a) * r, z + Math.sin(a) * r, 1.2)) t++;
    const s = Math.abs(gr(x + 6, z) - gr(x - 6, z)) + Math.abs(gr(x, z + 6) - gr(x, z - 6));
    const k = t + s * 4;
    if (!best || k < best[0]) best = [k, x, z];
  }
  P.place(best[1], best[2]);
  P.yaw = P.cy = Math.atan2(-C.U.uSun.value.x, -C.U.uSun.value.z);
  C.setLens(1);
  run_(0.5);
  return best;
};
window.LW =
  (i, r, dy, ty, f = 32, a = 0.25) =>
  () => {
    const q = C.crew.list[i];
    shot([q.x + Math.sin(q.yaw + a) * r, q.y + dy, q.z + Math.cos(q.yaw + a) * r], [q.x, q.y + ty, q.z], f, 2);
  };
window.CF =
  (dx, r, dy, ty, fv = 40) =>
  () => {
    const P = C.P,
      y = P.g.position.y,
      a = P.cy + dx;
    shot([P.x - Math.sin(a) * r, y + dy, P.z - Math.cos(a) * r], [P.x + Math.sin(P.cy) * 3, y + ty, P.z + Math.cos(P.cy) * 3], fv, 2);
  };
