// Buruka's Vanishing Tower: a radio tower that is only there at certain hours. Planks wind up around it; some are missing, some cannot decide.
import * as THREE from 'three';
import { Build } from './models.js';
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z),
  cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)),
  sm = t => {
    t = cl(t);
    return t * t * (3 - 2 * t);
  },
  damp = (k, dt) => 1 - Math.exp(-k * dt),
  TAU = Math.PI * 2,
  UP = V(0, 1, 0);
export const TOWER = { x: 2, z: 79, every: 12, stays: 4.5 };
const PER = 36,
  RISE = 3 / PER,
  TURNS = 6,
  N = PER * TURNS + 1,
  R0 = 1.75,
  R1 = 3.35,
  H = 0.25 + (N - 1) * RISE,
  GAPS = [
    [52, 55],
    [92, 96],
    [121, 125],
    [158, 162],
    [186, 190]
  ],
  BLINK = [
    [70, 76],
    [106, 112],
    [137, 144],
    [172, 178],
    [200, 207]
  ];
const inn = (L, i) => L.findIndex(g => i >= g[0] && i <= g[1]);
export function makeTower(X) {
  const { scene, W, snd, me, kids, small, say } = X,
    G = X.G,
    tmp = V(),
    t2 = V(),
    q = new THREE.Quaternion(),
    m4 = new THREE.Matrix4(),
    gy = W.heightAt(TOWER.x, TOWER.z),
    root = new THREE.Group(),
    mat = W.lit;
  root.position.set(TOWER.x, gy, TOWER.z);
  scene.add(root);
  const mk = (b, p = root) => {
      const m = new THREE.Mesh(b.finish().geo, mat);
      m.castShadow = true;
      m.frustumCulled = false;
      m.userData.always = true;
      p.add(m);
      return m;
    },
    wide = y => 1.3 - (0.62 * y) / H,
    tiers = [];
  const ang = i => (i / PER) * TAU,
    hAt = i => 0.25 + i * RISE,
    WOOD = ['#9a6c41', '#8a5f38', '#a87849', '#7d5533'];
  for (let t = 0; t < TURNS; t++) {
    const b = new Build(8500 + t),
      y0 = t * 3,
      y1 = y0 + 3,
      c = k =>
        [
          [1, 1],
          [1, -1],
          [-1, -1],
          [-1, 1]
        ][k & 3];
    b.mt = 4;
    const w0 = wide(y0),
      w1 = wide(y1),
      wm = wide(y0 + 1.5);
    for (let k = 0; k < 4; k++) {
      const a = c(k),
        d = c(k + 1),
        red = t % 2 ? '#e9dcc4' : '#c8402f';
      b.beam([a[0] * w0, y0 - (t ? 0 : 0.4), a[1] * w0], [a[0] * w1, y1, a[1] * w1], 0.085, red, { seg: 10 });
      b.beam([a[0] * w0, y0, a[1] * w0], [d[0] * wm, y0 + 1.5, d[1] * wm], 0.035, red, { seg: 8 });
      b.beam([d[0] * w0, y0, d[1] * w0], [a[0] * wm, y0 + 1.5, a[1] * wm], 0.035, red, { seg: 8 });
      b.beam([a[0] * wm, y0 + 1.5, a[1] * wm], [d[0] * w1, y1, d[1] * w1], 0.035, red, { seg: 8 });
      b.beam([d[0] * wm, y0 + 1.5, d[1] * wm], [a[0] * w1, y1, a[1] * w1], 0.035, red, { seg: 8 });
      b.beam([a[0] * w1, y1, a[1] * w1], [d[0] * w1, y1, d[1] * w1], 0.05, red, { seg: 8 });
      for (const y of [y0, y0 + 1.5])
        b.blob(0.11, '#6d675c', a[0] * wide(y), y + 0.02, a[1] * wide(y), [1, 0.7, 1], { vary: 0.1 });
    }
    b.mt = 2;
    for (let i = t * PER; i < (t + 1) * PER; i++) {
      if (inn(GAPS, i) >= 0 || inn(BLINK, i) >= 0) continue;
      const a = ang(i),
        y = hAt(i),
        j = Math.sin(i * 12.9) * 0.5,
        L = R1 - R0 + j * 0.16,
        r = (R0 + R1) / 2 + j * 0.05;
      b.box(L, 0.07, 0.44, WOOD[i % 4], Math.cos(a) * r, y - 0.035, Math.sin(a) * r, [0, -a + j * 0.05, j * 0.012]);
      if (i % 3 === 0)
        b.beam(
          [Math.cos(a) * wide(y) * 1.1, y - 0.55, Math.sin(a) * wide(y) * 1.1],
          [Math.cos(a) * (R1 - 0.2), y - 0.09, Math.sin(a) * (R1 - 0.2)],
          0.035,
          '#5f4029',
          { seg: 8 }
        );
      if (i % 6 === 2) {
        b.beam(
          [Math.cos(a) * (R1 - 0.06), y - 0.15, Math.sin(a) * (R1 - 0.06)],
          [Math.cos(a) * (R1 - 0.02), y + 0.74, Math.sin(a) * (R1 - 0.02)],
          0.035,
          '#6d4a2c',
          { seg: 9 }
        );
        let ok = i + 6 < N;
        for (let k = i; k <= i + 6; k++) if (inn(GAPS, k) >= 0 || inn(BLINK, k) >= 0) ok = 0;
        if (ok) {
          for (let k = 0; k < 6; k++) {
            const e = R1 - 0.02,
              p0 = ang(i + k),
              p1 = ang(i + k + 1);
            W.addRail(
              [
                TOWER.x + Math.cos(p0) * e,
                gy + hAt(i + k),
                TOWER.z + Math.sin(p0) * e,
                TOWER.x + Math.cos(p1) * e,
                gy + hAt(i + k + 1),
                TOWER.z + Math.sin(p1) * e,
                0.72
              ],
              () => solid
            );
          }
          const P = [];
          for (let k = 0; k <= 6; k++) {
            const a2 = ang(i + k);
            P.push([
              Math.cos(a2) * (R1 - 0.02),
              hAt(i + k) + 0.7 - Math.sin((k / 6) * Math.PI) * 0.13,
              Math.sin(a2) * (R1 - 0.02)
            ]);
          }
          b.tube(P, 0.016, 0.016, '#cbb48a');
        }
      }
    }
    for (let k = 0; k < 2; k++) {
      const i = t * PER + 9 + k * 18,
        a = ang(i),
        y = hAt(i);
      if (inn(GAPS, i) >= 0 || inn(BLINK, i) >= 0) continue;
      b.mt = 1;
      b.blob(
        0.1,
        k ? '#ffb45a' : '#ff7cc4',
        Math.cos(a) * (R1 + 0.03),
        y + 0.86,
        Math.sin(a) * (R1 + 0.03),
        [1, 1.25, 1],
        { glow: 1, vary: 0 }
      );
      b.mt = 2;
      b.beam(
        [Math.cos(a) * R1, y - 0.1, Math.sin(a) * R1],
        [Math.cos(a) * R1, y + 0.76, Math.sin(a) * R1],
        0.028,
        '#6d4a2c',
        { seg: 8 }
      );
    }
    const m = mk(b),
      g = new THREE.Group();
    g.position.y = y0;
    root.add(g);
    m.position.y = -y0;
    g.add(m);
    tiers.push(g);
  }
  // the top: a round deck, a mast with a dish that turns, a lamp, a chest
  const tb = new Build(8510);
  tb.mt = 2;
  for (let i = 0; i < 11; i++) {
    const z = -1.72 + i * 0.344,
      w = Math.sqrt(Math.max(0.1, 1.98 ** 2 - z * z)) * 2;
    tb.box(w, 0.07, 0.325, WOOD[i % 4], 0, H - 0.035, z);
  }
  for (const s of [-1, 1]) tb.beam([-1.75, H - 0.13, s * 0.7], [1.75, H - 0.13, s * 0.7], 0.06, '#5f4029');
  tb.mt = 4;
  tb.beam([0, H - 0.2, 0], [0, H + 4.6, 0], 0.075, '#c8402f', { seg: 14 });
  for (let k = 0; k < 3; k++) {
    const a = k * 2.094 + 0.4;
    tb.beam([Math.cos(a) * 1.7, H, Math.sin(a) * 1.7], [0, H + 3.4, 0], 0.012, '#a9a296');
  }
  for (const y of [3.1, 3.6, 4.1])
    tb.beam([-0.7 + (y - 3.1) * 0.25, H + y, 0], [0.7 - (y - 3.1) * 0.25, H + y, 0], 0.022, '#d9d2c2');
  const topM = mk(tb),
    topG = new THREE.Group();
  topG.position.y = H;
  root.add(topG);
  topM.position.y = -H;
  topG.add(topM);
  tiers.push(topG);
  const db = new Build(8511);
  db.mt = 4;
  const dish = new THREE.LatheGeometry(
    new THREE.SplineCurve(
      [
        [0, 0],
        [0.3, 0.05],
        [0.58, 0.2],
        [0.74, 0.42],
        [0.72, 0.43],
        [0.56, 0.23],
        [0.29, 0.08],
        [0, 0.035]
      ].map(p => new THREE.Vector2(...p))
    ).getPoints(small ? 24 : 40),
    small ? 26 : 44
  ).toNonIndexed();
  db.add(dish, '#e9dcc4', [0, 0, 0], [Math.PI / 2.6, 0, 0], [1, 1, 1], 0, 0, 0.06);
  db.beam([0, 0.03, 0.03], [0, 0.25, 0.55], 0.018, '#6d675c');
  db.mt = 1;
  db.blob(0.07, '#ff7cc4', 0, 0.27, 0.58, [1, 1, 1], { glow: 1, vary: 0 });
  const dishM = mk(db, topG);
  dishM.position.y = 2.15;
  const lb = new Build(8512);
  lb.mt = 1;
  lb.blob(0.19, '#ff8fd0', 0, 0, 0, [1, 1.2, 1], { glow: 1, vary: 0 });
  const lamp = mk(lb, topG);
  lamp.position.y = 4.75;
  const cb = new Build(8513);
  cb.mt = 2;
  for (let i = 0; i < 4; i++) cb.box(0.78, 0.105, 0.5, WOOD[i], 0, 0.07 + i * 0.11, 0);
  cb.mt = 4;
  for (const s of [-0.28, 0.28]) {
    cb.box(0.07, 0.46, 0.53, '#8f74c9', s, 0.23, 0);
  }
  cb.mt = 1;
  cb.blob(0.05, '#ffd23c', 0, 0.33, 0.26, [1, 1, 0.5], { vary: 0 });
  const chest = mk(cb, topG);
  chest.position.set(-0.95, 0, -0.75);
  chest.rotation.y = 0.9;
  const hb = new Build(8514);
  hb.mt = 2;
  hb.add(
    new THREE.CylinderGeometry(0.26, 0.26, 0.78, 28, 1, false, 0, Math.PI).toNonIndexed(),
    '#a87849',
    [0, 0, 0.25],
    [0, 0, Math.PI / 2],
    [0.72, 1, 1]
  );
  hb.mt = 4;
  for (const s of [-0.28, 0.28])
    hb.add(
      new THREE.CylinderGeometry(0.275, 0.275, 0.07, 28, 1, false, 0, Math.PI).toNonIndexed(),
      '#8f74c9',
      [s, 0, 0.25],
      [0, 0, Math.PI / 2],
      [0.72, 1, 1]
    );
  const hood = mk(hb, chest);
  hood.position.set(0, 0.46, -0.25);
  // the planks that come and go
  const list = [];
  BLINK.forEach((g, n) => {
    for (let i = g[0]; i <= g[1]; i++) list.push({ i, n });
  });
  const pb = new Build(8515);
  pb.mt = 1;
  pb.box(R1 - R0, 0.07, 0.44, '#c9a4ff', 0, -0.035, 0);
  const ghost = new THREE.InstancedMesh(pb.finish().geo, mat, list.length);
  ghost.frustumCulled = false;
  ghost.userData.always = true;
  root.add(ghost);
  const cols = [];
  for (let t = 0; t < TURNS; t++)
    cols.push({
      t: 0,
      x: TOWER.x,
      z: TOWER.z,
      r: wide(t * 3) * 1.12,
      a: gy + t * 3 - (t ? 0 : 1),
      b: gy + Math.min(H - 0.15, t * 3 + 3),
      y0: -99,
      y1: -99
    });
  cols.push({ t: 0, x: TOWER.x, z: TOWER.z, r: 0.1, a: gy + H, b: gy + H + 4.6, y0: -99, y1: -99 });
  W.addCol(cols);
  let k = 0,
    here = false,
    solid = false,
    T0 = 0,
    clock = null,
    last = 0,
    hum = 0,
    lid = 0,
    paid = false,
    was = false;
  root.visible = false;
  const phase = n => {
      const u = ((T0 + n * 1.1) % 4.6) / 4.6;
      return u < 0.62 ? 1 : u < 0.7 ? 1 - (u - 0.62) / 0.08 : u < 0.92 ? 0 : (u - 0.92) / 0.08;
    },
    firm = n => ((T0 + n * 1.1) % 4.6) / 4.6 < 0.68;
  W.extra.push((x, y, z) => {
    if (!solid) return -99;
    const dx = x - TOWER.x,
      dz = z - TOWER.z,
      r = Math.hypot(dx, dz);
    if (r > R1 + 0.08) return -99;
    let h = -99;
    const Y = y - gy;
    if (r < 1.98 && H <= Y) return gy + H;
    if (r < R0 - 0.12) return -99;
    let a = (Math.atan2(dz, dx) / TAU) * PER;
    if (a < -0.5) a += PER;
    const s = Math.round(a) % PER;
    for (let t = TURNS; t >= 0; t--) {
      const i = s + t * PER;
      if (i >= N) continue;
      const v = hAt(i);
      if (v > Y) continue;
      if (inn(GAPS, i) >= 0) continue;
      const b = inn(BLINK, i);
      if (b >= 0 && !firm(b)) continue;
      h = gy + v;
      break;
    }
    return h;
  });
  const hours = () => (X.now() / 60000) % TOWER.every < TOWER.stays,
    close = () => Math.hypot(me.p.x - TOWER.x, me.p.z - TOWER.z);
  const top = V(TOWER.x - 0.95, gy + H + 0.9, TOWER.z - 0.75);
  return {
    H,
    N,
    hAt,
    ang,
    GAPS,
    BLINK,
    gy,
    get here() {
      return here;
    },
    get k() {
      return k;
    },
    get clock() {
      return clock;
    },
    spot: top,
    get open() {
      return paid;
    },
    firm,
    next: () => {
      const m = (X.now() / 60000) % TOWER.every;
      return here ? 0 : Math.ceil(TOWER.every - m);
    },
    force: null,
    signal: () => (here ? { x: TOWER.x, z: TOWER.z, hum: 1 } : null),
    take() {
      if (paid) return;
      paid = true;
      const g = G(),
        first = !(g.own || []).includes('buruka');
      snd.chord([0, 4, 7, 9, 12], 0.08, 0.1);
      X.pay(V(top.x, top.y, top.z), first ? 40 : 15);
      if (first) {
        (g.own ||= []).push('buruka');
        say('Buruka left a mask up here. Wear it, and the tower waits for you at any hour.', 8);
      } else say('More caps. Buruka was here while you were climbing.', 5);
      X.tell('tower');
      X.store();
    },
    tick(dt, T, go) {
      T0 = T;
      const d = close(),
        want = this.force ?? (hours() || X.keep() || (here && d < 15));
      if (want !== here) {
        here = want;
        if (here) paid = false;
        if (d < 75 && X.live()) {
          snd.chord(here ? [0, 2, 4, 7] : [7, 4, 2, 0], 0.05, 0.16);
          if (here && !G().told.tower) {
            G().told.tower = 1;
            say('A tower. It was not there a moment ago.', 6);
          }
        }
      }
      k = cl(k + (here ? dt / 3.4 : -dt / 2.2));
      const so = k > 0.97;
      if (so !== solid) {
        solid = so;
        for (const c of cols) {
          c.y0 = so ? c.a : -99;
          c.y1 = so ? c.b : -99;
        }
      }
      if (!solid || !kids.on) {
        clock = null;
        return;
      }
      if (!go) return;
      const Y = me.p.y - kids.tall / 2 - gy,
        on = d < R1 + 0.3;
      if (clock === null) {
        if (on && Y > 0.3 && Y < 1.4 && kids.hop.mode === 'ground' && !was) {
          clock = 0;
        }
      } else {
        clock += dt;
        if (on && Y > H - 0.4 && d < 2) {
          const g = G(),
            b = (g.best ||= {}).tower,
            t = Math.round(clock * 10) / 10;
          if (b === undefined || t < b) g.best.tower = t;
          say(`The top of the tower, in ${t} seconds.${b !== undefined && t < b ? ' Your fastest yet.' : ''}`, 5);
          clock = null;
          snd.chord([4, 7, 9, 12], 0.06, 0.09);
          X.call();
          X.store();
        } else if (Y < 0.2 && d > R1 + 1.5) clock = null;
      }
      was = on && Y > 0.3;
      hum -= dt;
      if (d < 32 && hum <= 0) {
        hum = 2.4;
        snd.note(0, 0.03 * (1 - d / 32), 2.4);
        snd.note(4, 0.02 * (1 - d / 32), 2.4, 0.5);
      }
    },
    show(dt, T) {
      root.visible = k > 0.002;
      if (!root.visible) return;
      tiers.forEach((g, i) => {
        const u = cl(k * 1.75 - i * 0.11),
          s = 1 - Math.pow(1 - u, 3) * Math.cos(u * 5);
        g.visible = u > 0.004;
        g.scale.set(Math.max(0.001, s), Math.max(0.001, sm(u * 1.2)), Math.max(0.001, s));
      });
      dishM.rotation.y = T * 0.5;
      lamp.scale.setScalar(0.85 + 0.25 * Math.sin(T * 2.6));
      lid += ((paid ? 1 : 0) - lid) * damp(5, dt);
      hood.rotation.x = -1.7 * sm(lid);
      list.forEach((o, j) => {
        const a = ang(o.i),
          s = phase(o.n) * sm(k * 4 - 3),
          w = s < 1 && s > 0 ? Math.sin(T * 40 + o.i) * 0.03 : 0,
          r = (R0 + R1) / 2;
        ghost.setMatrixAt(
          j,
          m4.compose(
            tmp.set(Math.cos(a) * r, hAt(o.i) + w - (1 - s) * 0.25, Math.sin(a) * r),
            q.setFromAxisAngle(UP, -a),
            t2.setScalar(Math.max(1e-4, sm(s)))
          )
        );
      });
      ghost.instanceMatrix.needsUpdate = true;
    },
    draw(dot, T) {
      if (k < 0.01) return;
      const e = Math.sin(k * Math.PI),
        y = gy + H + 4.75;
      dot(tmp.set(TOWER.x, y, TOWER.z), 2.6 * sm(k * 3 - 2), 1, 0.45, 0.8, 0.7 + 0.2 * Math.sin(T * 2.6));
      if (e > 0.02)
        for (let i = 0; i < 26; i++) {
          const u = (i / 26 + T * 0.11) % 1,
            a = u * TAU * 4 + i;
          dot(
            tmp.set(TOWER.x + Math.cos(a) * 3, gy + u * H * Math.min(1, k * 1.6), TOWER.z + Math.sin(a) * 3),
            0.8,
            0.85,
            0.6,
            1,
            e * Math.sin(u * Math.PI)
          );
        }
      if (solid)
        list.forEach((o, j) => {
          if (j % 3 !== 1) return;
          const s = phase(o.n),
            a = ang(o.i);
          dot(
            tmp.set(TOWER.x + Math.cos(a) * 2.55, gy + hAt(o.i) + 0.05, TOWER.z + Math.sin(a) * 2.55),
            0.5,
            0.8,
            0.55,
            1,
            0.25 + 0.5 * (1 - s)
          );
        });
    }
  };
}
