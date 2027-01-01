// The junk that goes round the old crane: down a belt, off its end into a slide, and up again on shelves pulled by bicycle wheels. Nothing is ever added or taken away: the same six things travel for ever, and you can follow each of them all the way.
import * as THREE from 'three';
import { Build } from './models.js';
import { Ring } from './look.js';
import { tyre } from './cars.js';
import { on, raw } from './kit.js';
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z),
  cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)),
  sm = t => {
    t = cl(t);
    return t * t * (3 - 2 * t);
  },
  mod = (a, n) => ((a % n) + n) % n,
  TAU = Math.PI * 2,
  UP = V(0, 1, 0);
// where the belt lies, how steep it is and how fast it runs
export const BELT = { x: -4.3, y: 11.6, z: 5, hx: 2.9, hz: 0.95, sl: 0.25, v: 1.9 };
const B = BELT,
  high = x => B.y + (x - B.x) * B.sl,
  LX = -3.05, // the lift: its shelves go up at UZ and come down behind it
  LZ = 1.2,
  LR = 0.5,
  UZ = LZ + LR,
  Y0 = 0.4,
  Y1 = 14.05,
  REST = 0.55,
  OFF = 13.78,
  LOOP = 2 * (Y1 - Y0) + TAU * LR,
  SHELVES = 7,
  N = 6,
  P = 2.9, // one thing every so many seconds
  VL = LOOP / SHELVES / P,
  JOIN = -2.2,
  END = -7.25;
const curve = pts =>
  new THREE.CatmullRomCurve3(
    pts.map(p => V(...p)),
    false,
    'centripetal'
  );
const DOWN = curve([
    [-7.9, 9.3, 5],
    [-7.5, 8.35, 4.45],
    [-6.2, 5.3, 3.3],
    [-4.95, 2.35, 2.25],
    [-4.3, 1.05, 1.82],
    [-3.75, 0.66, UZ],
    [LX, REST, UZ]
  ]),
  OUT = curve([
    [LX, OFF, UZ],
    [-2.98, 13.7, 2.2],
    [-2.6, 13, 3.15],
    [JOIN, high(JOIN) + 0.1, 4.15]
  ]);
const DL = DOWN.getLength(),
  t1 = 0.35 + (JOIN - END) / B.v,
  t2 = t1 + 0.349,
  t3 = t2 + 1.75,
  t6 = N * P,
  t5 = t6 - 1.4,
  t4 = t5 - (OFF - REST) / VL,
  ve = (0.3 * DL) / (t3 - t2);
const tan = V(),
  slope = (c, u, out) => {
    c.getTangentAt(cl(u, 0.001, 0.999), tan);
    return out.copy(UP).addScaledVector(tan, -tan.y).normalize();
  };
// where a thing is when it has been under way for t seconds: p is the middle of its underside, n the way its lid points
function pose(t, lane, p, n) {
  if (t < t1) {
    p.x = JOIN - B.v * (t - 0.35 * (1 - Math.exp(-t / 0.35)));
    p.z = lane - (lane - 4.15) * Math.exp((-3.6 * t) / (lane - 4.15));
    p.y = high(p.x) + 0.06;
    slope(OUT, 1, n)
      .lerp(tan.set(-B.sl, 1, 0).normalize(), sm(t / 0.3))
      .normalize();
  } else if (t < t2) {
    const q = t - t1;
    p.set(END - B.v * q, high(END) + 0.06 - 0.475 * q - 11.3 * q * q, lane);
    n.set(-B.sl - 1.7 * q, 1 - 0.6 * q, 0).normalize();
  } else if (t < t3) {
    const u = (t - t2) / (t3 - t2),
      f = 0.5 * u + 1.7 * u * u - 1.2 * u * u * u;
    DOWN.getPointAt(cl(f), p);
    p.z += (lane - B.z) * Math.exp(-7 * u);
    p.y += 0.24 * Math.abs(Math.sin(u * 11)) * Math.exp(-5 * u);
    slope(DOWN, f, n)
      .lerp(tan.set(-0.77, 0.72, 0), 1 - sm(u / 0.16))
      .normalize();
  } else if (t < t4) {
    const q = t - t3;
    p.set(
      LX + (ve / 12) * Math.sin(12 * q) * Math.exp(-5 * q),
      REST + 0.13 * Math.abs(Math.sin(9 * q)) * Math.exp(-4.5 * q),
      UZ
    );
    n.set(0.16 * Math.sin(11 * q) * Math.exp(-4 * q), 1, 0.07 * Math.sin(8 * q) * Math.exp(-4 * q)).normalize();
  } else if (t < t5) {
    const q = t - t4;
    p.set(LX, REST + VL * (q - 0.07 * (1 - Math.exp(-q / 0.07))), UZ);
    n.set(0.05 * Math.sin(q * 9) * Math.exp(-2.5 * q), 1, 0.02 * Math.sin(q * 2.2)).normalize();
  } else {
    const u = (t - t5) / (t6 - t5),
      f = Math.pow(u, 1.8);
    OUT.getPointAt(cl(f), p);
    p.y -= 0.07 * VL * (1 - sm(u * 2));
    slope(OUT, f, n)
      .lerp(UP, 1 - sm(u / 0.5))
      .normalize();
  }
}

// a slide out of car bonnets and road signs, lapped like roof tiles
const SIGNS = ['#d8a62e', '#3f8f9a', '#c4553f', '#d9cdb4', '#7d9a5a', '#c77f92'];
function slide(b, c, u0, u1, k, w, h) {
  const row = (u, lift) => {
    const X = V(),
      Y = V(),
      q = c.getPointAt(cl(u));
    c.getTangentAt(cl(u), X);
    slope(c, u, Y);
    X.cross(Y).normalize();
    return (a, y) =>
      q
        .clone()
        .addScaledVector(X, a)
        .addScaledVector(Y, y + lift);
  };
  const sec = [
    [-w - 0.09, h],
    [-w, 0.02],
    [w, 0.02],
    [w + 0.09, h],
    [w + 0.15, h],
    [w + 0.04, -0.045],
    [-w - 0.04, -0.045],
    [-w - 0.15, h]
  ];
  for (let i = 0; i < k; i++) {
    const a = u0 + ((u1 - u0) * (i - 0.06)) / k,
      d = u0 + ((u1 - u0) * (i + 1)) / k,
      A = [],
      R = [0, 0.5, 1].map(s => row(a + (d - a) * s, 0.03 * (1 - s) - 0.01)),
      quad = (o, p, q, r) => {
        for (const v of [o, p, q, o, q, r]) A.push(v.x, v.y, v.z);
      };
    for (let s = 0; s < 2; s++)
      for (let j = 0; j < sec.length; j++) {
        const e = sec[j],
          f = sec[(j + 1) % sec.length];
        quad(R[s](...e), R[s](...f), R[s + 1](...f), R[s + 1](...e));
      }
    for (const [r, flip] of [
      [R[0], 0],
      [R[2], 1]
    ])
      for (const l of [
        [0, 1, 6, 7],
        [1, 2, 5, 6],
        [2, 3, 4, 5]
      ]) {
        const v = l.map(j => r(...sec[j]));
        quad(...(flip ? v : v.reverse()));
      }
    raw(b, A, SIGNS[(i * 5 + 1) % 6], { vary: 0.05 });
  }
}

export function makeJunkLift({ small, mat, root, g }) {
  const IRON = '#57524c',
    RUST = '#a0623f',
    WOOD = '#8a5f38';
  // everything that stands still
  function look(b) {
    // the belt: two rails, two rollers, a worn mat
    const a = Math.atan(B.sl),
      L = (2 * B.hx) / Math.cos(a),
      lo = B.x - B.hx,
      hi = B.x + B.hx;
    b.mt = 4;
    for (const z of [B.z - 1.06, B.z + 1.06]) {
      b.beam([lo - 0.1, high(lo) - 0.22, z], [hi + 0.1, high(hi) - 0.22, z], 0.1, RUST, { seg: 10 });
      for (const x of [lo, hi]) b.cyl(0.13, 0.13, 0.09, IRON, x, high(x) - 0.2, z, [Math.PI / 2, 0, 0], { seg: 14 });
    }
    for (const x of [lo, hi]) b.cyl(0.19, 0.19, 2.04, IRON, x, high(x) - 0.2, B.z, [Math.PI / 2, 0, 0], { seg: 18 });
    b.mt = 5;
    on(b, [B.x, B.y, B.z], [0, 0, a], () => {
      b.box(L, 0.035, 1.9, '#3b3538', 0, -0.02, 0, [0, 0, 0], { vary: 0.05 });
      b.box(L, 0.03, 1.9, '#332e31', 0, -0.4, 0, [0, 0, 0], { vary: 0.05 });
    });
    // one post holds it up, and two cables from the mast
    const px = -5.35,
      py = high(px) - 0.34;
    b.mt = 4;
    b.beam([px, g(px, B.z), B.z], [px, py - 1.5, B.z], 0.19, '#8a5a44', { seg: 14 });
    for (const y of [2.2, 5, 7.6]) b.cyl(0.225, 0.225, 0.16, IRON, px, y, B.z, [0, 0, 0], { seg: 14 });
    for (const e of [-1, 1])
      for (const f of [-1, 1])
        b.beam([px, py - 1.7, B.z], [px + e * 1.3, high(px + e * 1.3) - 0.3, B.z + f * 1.02], 0.07, RUST, { seg: 8 });
    for (const f of [-1, 1]) {
      b.beam([-0.75, 15.5, 0.75], [lo + 0.5, high(lo + 0.5) - 0.15, B.z + f * 1.06], 0.022, IRON, { seg: 5 });
      b.beam([-0.75, 11.1, 0.75], [hi - 0.15, high(hi) - 0.3, B.z + f], 0.07, '#d19a2e', { seg: 8 });
    }
    tyre(b, px, g(px, B.z) + 0.3, B.z, [Math.PI / 2, 0, 0.4], 0.62);
    // the mouth of the slide, made from doors
    b.mt = 7;
    b.box(0.06, 1, 2.1, SIGNS[2], -8.44, 9.75, B.z, [0, 0, 0.2], { bevel: 0.02, vary: 0.05 });
    b.box(1.15, 0.95, 0.06, SIGNS[3], -7.92, 9.74, B.z + 1.02, [0.22, 0, 0], { bevel: 0.02, vary: 0.05 });
    b.box(0.06, 0.62, 1.15, SIGNS[1], -7.3, 9.5, B.z + 0.42, [0, 0, -0.16], { bevel: 0.02, vary: 0.05 });
    b.box(1.1, 0.05, 1.3, SIGNS[0], -7.9, 9.24, B.z + 0.5, [0.1, 0, 0], { vary: 0.05 });
    b.mt = 4;
    for (const f of [0.95, -0.35]) b.beam([-8.42, 10.1, B.z + f], [-8.75, 10.3, B.z + f], 0.035, IRON, { seg: 6 });
    b.mt = 7;
    slide(b, DOWN, 0, 0.9, 9, 0.5, 0.36);
    slide(b, OUT, 0.17, 0.97, 3, 0.46, 0.24);
    // what holds the slide
    b.mt = 2;
    for (const u of [0.3, 0.62]) {
      const q = DOWN.getPointAt(u),
        gy = g(q.x, q.z);
      for (const e of [-1, 1])
        b.beam([q.x + e * 0.75, gy, q.z + e * 0.75], [q.x + e * 0.36, q.y - 0.08, q.z + e * 0.36], 0.085, WOOD, {
          seg: 9
        });
      b.beam([q.x - 0.5, q.y - 0.14, q.z - 0.5], [q.x + 0.5, q.y - 0.14, q.z + 0.5], 0.07, '#a87849', { seg: 8 });
    }
    // the lift: two old poles tied to the mast
    for (const e of [-1, 1]) {
      const x = LX + e * 0.66,
        gy = g(x, LZ);
      b.mt = 2;
      b.beam([x, gy, LZ], [x + e * 0.02, 14.95, LZ], 0.11, WOOD, { seg: 11 });
      b.mt = 4;
      for (const z of [LZ - LR, UZ]) b.beam([LX + e * 0.5, Y0, z], [LX + e * 0.5, Y1, z], 0.018, '#3d3936', { seg: 5 });
      for (const y of [Y0, Y1]) b.beam([x, y, LZ], [LX + e * 0.42, y, LZ], 0.045, IRON, { seg: 9 });
      b.mt = 5;
      for (const y of [1.6, 6.2, 10.4, 14.5])
        for (let i = 0; i < 3; i++)
          b.cyl(0.128, 0.128, 0.05, ['#d6c7a5', '#c4553f', '#3f8f9a'][i], x, y + i * 0.055, LZ, [0, 0, 0], { seg: 11 });
    }
    b.mt = 2;
    b.beam([LX - 0.8, 14.8, LZ], [LX + 0.8, 14.84, LZ], 0.075, '#a87849', { seg: 9 });
    b.mt = 4;
    for (const y of [4.6, 9.2, 13.6]) {
      b.beam([LX + 0.66, y, LZ], [-0.78, y - 0.1, 0.72], 0.06, '#d19a2e', { seg: 8 });
      b.beam([LX - 0.66, y + 0.1, LZ], [-0.78, y, -0.72], 0.045, '#d19a2e', { seg: 8 });
    }
    // where a thing waits for its shelf: two rails and a tyre to run into
    for (const z of [UZ - 0.2, UZ + 0.2])
      b.beam([-3.9, REST - 0.04, z], [LX + 0.36, REST - 0.04, z], 0.035, IRON, { seg: 7 });
    for (const x of [-3.85, LX + 0.34]) b.beam([x, g(x, UZ), UZ], [x, REST - 0.06, UZ], 0.05, IRON, { seg: 7 });
    b.beam([LX + 0.34, REST - 0.08, UZ - 0.26], [LX + 0.34, REST - 0.08, UZ + 0.26], 0.035, IRON, { seg: 6 });
    tyre(b, LX + 0.53, 0.62, UZ + 0.02, [0, Math.PI / 2, 0], 0.4);
  }
  const O = new THREE.Object3D(),
    many = (n, fn) => {
      const b = new Build(9970);
      fn(b);
      const m = new THREE.InstancedMesh(b.finish().geo, mat, n);
      m.castShadow = true;
      m.frustumCulled = false;
      m.userData.always = true;
      m.userData.moves = 1;
      root.add(m);
      return m;
    };
  const was = Build.lite;
  Build.lite = small;
  const slat = many(18, b => {
      b.mt = 2;
      b.box(0.1, 0.045, 1.78, '#7d5533', 0, 0.02, 0, [0, 0, 0], { vary: 0.08 });
    }),
    shelf = many(SHELVES, b => {
      b.mt = 2;
      for (const i of [-1, 0, 1])
        b.box(0.88, 0.05, 0.2, ['#a87849', '#8a5f38', '#9a6c41'][i + 1], 0, -0.03, i * 0.36, [0, 0, 0], { vary: 0.07 });
      b.mt = 4;
      for (const e of [-1, 1]) {
        b.beam([e * 0.4, -0.06, -0.42], [e * 0.4, -0.06, 0.42], 0.025, IRON, { seg: 6 });
        b.beam([e * 0.4, -0.05, 0], [e * 0.5, 0, 0], 0.03, IRON, { seg: 6 });
      }
    }),
    wheel = many(4, b => {
      b.mt = 8;
      b.add(new Ring(LR, 0.035, 9, 40), '#37343a', [0, 0, 0], [0, Math.PI / 2, 0]);
      b.mt = 4;
      b.add(new Ring(LR - 0.05, 0.018, 7, 40), '#c9c2b4', [0, 0, 0], [0, Math.PI / 2, 0]);
      b.cyl(0.05, 0.05, 0.1, '#c9c2b4', 0, 0, 0, [0, 0, Math.PI / 2], { seg: 12 });
      for (let i = 0; i < 14; i++) {
        const a = (i / 14) * TAU;
        b.beam(
          [(i % 2) * 0.05 - 0.025, 0, 0],
          [0, Math.cos(a) * (LR - 0.05), Math.sin(a) * (LR - 0.05)],
          0.006,
          '#c9c2b4',
          { seg: 4 }
        );
      }
      b.mt = 7;
      b.box(0.012, 0.13, 0.2, '#c4553f', 0.02, 0.3, 0, [0, 0, 0], { vary: 0.04 });
    }),
    kinds = [
      b => {
        b.mt = 2;
        b.box(0.66, 0.62, 0.66, '#a87849', 0, 0.33, 0, [0, 0, 0], { bevel: 0.02, vary: 0.08 });
        for (const y of [0.05, 0.61]) b.box(0.72, 0.09, 0.72, '#7d5533', 0, y, 0, [0, 0, 0], { vary: 0.06 });
        for (const e of [-1, 1]) {
          for (const f of [-1, 1])
            b.box(0.09, 0.6, 0.09, '#8a5f38', e * 0.32, 0.33, f * 0.32, [0, 0, 0], { vary: 0.06 });
          b.beam([-0.26, 0.12, e * 0.35], [0.26, 0.54, e * 0.35], 0.035, '#7d5533', { seg: 5 });
        }
      },
      b => {
        b.mt = 7;
        b.cyl(0.3, 0.3, 0.74, '#3f8f9a', 0, 0.37, 0, [0, 0, 0], { seg: 24, vary: 0.05 });
        b.mt = 4;
        for (const y of [0.03, 0.26, 0.49, 0.71])
          b.add(new Ring(0.305, 0.022, 7, 28), '#5f7f80', [0, y, 0], [Math.PI / 2, 0, 0]);
        b.cyl(0.05, 0.05, 0.04, IRON, 0.15, 0.75, 0, [0, 0, 0], { seg: 10 });
        b.mt = 7;
        b.box(0.3, 0.2, 0.02, '#e8c33c', 0, 0.38, 0.296, [0, 0, 0.1], { vary: 0.03 });
      },
      b => {
        // somebody's old telly
        b.mt = 2;
        b.box(0.72, 0.54, 0.5, '#8a5038', 0, 0.33, 0, [0, 0, 0], { bevel: 0.04, vary: 0.05 });
        b.box(0.4, 0.34, 0.2, '#3a332f', 0, 0.34, -0.32, [0, 0, 0], { bevel: 0.05 });
        b.mt = 1.1;
        b.box(0.45, 0.38, 0.05, '#7fa3a0', -0.09, 0.34, 0.25, [0, 0, 0], { bevel: 0.05, glow: 0.05 });
        b.mt = 4;
        for (const y of [0.45, 0.3])
          b.cyl(0.04, 0.04, 0.05, '#d8c48a', 0.26, y, 0.26, [Math.PI / 2, 0, 0], { seg: 12 });
        for (const e of [-1, 1]) {
          b.beam([0, 0.6, 0], [e * 0.24, 0.92, -0.05], 0.011, '#c9c2b4', { seg: 5 });
          for (const f of [-1, 1]) b.beam([e * 0.27, 0.08, f * 0.15], [e * 0.31, 0, f * 0.18], 0.03, IRON, { seg: 6 });
        }
      }
    ].map(k => many(N / 3, k));
  Build.lite = was;
  const items = Array.from({ length: N }, (_, i) => ({
      i,
      p: V(),
      n: V(0, 1, 0),
      t: 0,
      yaw: [0.35, 1.1, 2.9, -0.5, 2.2, 3.4][i],
      lane: B.z + (i % 2 ? -0.46 : 0.46)
    })),
    q = new THREE.Quaternion();
  return {
    look,
    items,
    times: [t1, t2, t3, t4, t5, t6],
    // heard is called when a thing arrives at the foot of the slide
    tick(T, heard) {
      for (const c of items) {
        const old = c.t;
        c.t = mod(T + c.i * P, t6);
        pose(c.t, c.lane, c.p, c.n);
        if (old < t3 && c.t >= t3 && c.t - old < 0.5) heard?.(c);
      }
    },
    // could this one knock you over?
    hits: c => c.t < t2,
    show(T) {
      for (const c of items) {
        O.position.copy(c.p);
        O.quaternion.setFromUnitVectors(UP, c.n).multiply(q.setFromAxisAngle(UP, c.yaw));
        O.updateMatrix();
        kinds[c.i % 3].setMatrixAt(Math.floor(c.i / 3), O.matrix);
      }
      const a = Math.atan(B.sl),
        cs = Math.cos(a),
        sn = Math.sin(a),
        L = (2 * B.hx) / cs,
        r = 0.21,
        W = 2 * L + TAU * r;
      for (let i = 0; i < slat.count; i++) {
        const s = mod((T * B.v) / cs + (i * W) / slat.count, W);
        let x = L / 2 - s,
          y = 0,
          w = 0;
        if (s >= 2 * L + Math.PI * r) {
          w = Math.PI + (s - 2 * L - Math.PI * r) / r;
          x = L / 2 - Math.sin(w) * r;
          y = -r + Math.cos(w) * r;
        } else if (s >= L + Math.PI * r) {
          x = -L / 2 + s - L - Math.PI * r;
          y = -2 * r;
          w = Math.PI;
        } else if (s >= L) {
          w = (s - L) / r;
          x = -L / 2 - Math.sin(w) * r;
          y = -r + Math.cos(w) * r;
        }
        O.position.set(B.x + x * cs - y * sn, B.y + x * sn + y * cs, B.z);
        O.rotation.set(0, 0, a + w);
        O.updateMatrix();
        slat.setMatrixAt(i, O.matrix);
      }
      O.rotation.set(0, 0, 0);
      const H = Y1 - Y0,
        half = Math.PI * LR;
      for (let j = 0; j < SHELVES; j++) {
        const s = mod(VL * (T - t4 + j * P) + REST - Y0, LOOP);
        let y = Y0 + s,
          z = UZ;
        if (s >= 2 * H + half) {
          const w = (s - 2 * H - half) / LR;
          y = Y0 - Math.sin(w) * LR;
          z = LZ - Math.cos(w) * LR;
        } else if (s >= H + half) {
          y = Y1 - (s - H - half);
          z = LZ - LR;
        } else if (s >= H) {
          const w = (s - H) / LR;
          y = Y1 + Math.sin(w) * LR;
          z = LZ + Math.cos(w) * LR;
        }
        O.position.set(LX, y, z);
        O.updateMatrix();
        shelf.setMatrixAt(j, O.matrix);
      }
      for (let i = 0; i < 4; i++) {
        O.position.set(LX + (i & 1 ? 0.5 : -0.5), i & 2 ? Y1 : Y0, LZ);
        O.rotation.set((-T * VL) / LR + i, 0, 0);
        O.updateMatrix();
        wheel.setMatrixAt(i, O.matrix);
      }
      O.rotation.set(0, 0, 0);
      for (const m of [slat, shelf, wheel, ...kinds]) m.instanceMatrix.needsUpdate = true;
    }
  };
}
