// The other karts Ginger will build, and everything she bolts on. Each body drives in its own way, and each part gives one thing and takes a little of another.
import * as THREE from 'three';
import { Ring } from './look.js';
import { on, board, cloth, plate, rope, coil, pail, wrap as lash, WOODS, ROPE, TRUNK } from './kit.js';
import { word } from './yard.js';
import { scrap } from './letters.js';
import { pillow, slabOf, nail } from './trim.js';
const TAU = Math.PI * 2,
  PI = Math.PI,
  V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z),
  cl = (v, a, b) => Math.max(a, Math.min(b, v)),
  IRON = '#57524c',
  STEEL = '#a59a90',
  TIN = '#c9c5ba',
  RUST = '#8a5238',
  GOLD = '#d8a62e';
// ---- small things every one of them has
const pole = (b, p, r = 0.05) => {
    b.mt = 2;
    b.tube(p, r, r * 0.86, TRUNK, { seg: 9, per: 3 });
  },
  tie = (b, x, y, z, r = 0.07) => {
    for (const q of [0.75, -0.75]) on(b, [x, y, z], [PI / 2, 0, q], () => lash(b, 0, 0, 0, r, 3, ROPE, 0.016));
  },
  bolt = (b, x, y, z, r = [PI / 2, 0, 0], s = 0.022) => {
    b.mt = 4;
    b.cyl(s, s, s, '#d3cabb', x, y, z, r, { seg: 6 });
  },
  // a tin can with a candle end in it
  torch = (b, x, y, z, r = 0.1) => {
    b.mt = 4;
    b.cyl(r, r, 0.22, '#b9b2a4', x, y, z, [PI / 2, 0, 0], { seg: 20 });
    for (const q of [-0.09, 0.1]) b.add(new Ring(r * 1.02, 0.009, 5, 20), '#d6cfc0', [x, y, z + q]);
    b.mt = 1;
    b.blob(r * 0.85, '#ffe3a4', x, y, z + 0.115, [1, 1, 0.35], { glow: 1.05, vary: 0 });
  },
  // the jug that drives it, in its rope net, with the straws that carry the juice down
  jug = (b, x, y, z, s, col, to) => {
    const c = (r0, r1, h, k, q, o = {}) =>
      b.cyl(r0 * s, r1 * s, h * s, k, x, y + q * s, z, [0, 0, 0], { seg: 28, ...o });
    b.mt = 1;
    c(0.235, 0.22, 0.42, col, 0.21, { glow: 0.5, vary: 0.03 });
    c(0.238, 0.238, 0.02, '#ffe9b8', 0.425, { glow: 0.35, vary: 0.02 });
    b.mt = 4;
    c(0.2, 0.238, 0.1, '#c8ddd6', 0.485);
    c(0.075, 0.2, 0.1, '#c8ddd6', 0.58);
    c(0.07, 0.075, 0.1, '#c8ddd6', 0.67);
    b.mt = 2;
    c(0.078, 0.066, 0.09, '#b98f5e', 0.74);
    b.mt = 5;
    for (const q of [0.06, 0.22, 0.38])
      b.add(new Ring(0.245 * s, 0.013, 5, 26), ROPE, [x, y + q * s, z], [PI / 2, 0, 0]);
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * TAU + 0.3,
        C = Math.cos(a) * s,
        D = Math.sin(a) * s;
      b.tube(
        [
          [x + C * 0.25, y - 0.02, z + D * 0.25],
          [x + C * 0.252, y + 0.24 * s, z + D * 0.252],
          [x + C * 0.21, y + 0.51 * s, z + D * 0.21],
          [x + C * 0.08, y + 0.64 * s, z + D * 0.08]
        ],
        0.011,
        0.011,
        ROPE,
        { seg: 5 }
      );
    }
    b.mt = 7;
    for (const e of [-1, 1]) {
      const C = new THREE.CatmullRomCurve3(
        [
          [x + e * 0.02, y + 0.76 * s, z],
          [x + e * 0.1, y + 0.96 * s, z],
          [x + e * 0.26, y + 0.86 * s, z],
          [x + e * to[0], to[1], z + to[2]]
        ].map(p => V(...p))
      );
      for (let i = 0; i < 9; i++)
        b.beam(C.getPoint(i / 9).toArray(), C.getPoint((i + 1) / 9).toArray(), 0.022, i % 2 ? '#fff3e2' : '#e2503c', {
          seg: 7
        });
    }
  },
  // two logs, and what ties them to the wheels
  logs = (b, x, y, z0, z1, axles) => {
    for (const e of [-1, 1])
      pole(b, [
        [e * x, y + 0.02, z0],
        [e * x * 1.06, y, z0 * 0.4],
        [e * x, y, z1 * 0.4],
        [e * x * 0.94, y + 0.04, z1]
      ]);
    for (const [z, l, h = y - 0.05] of axles) {
      pole(
        b,
        [
          [-l, h, z],
          [0, h - 0.01, z + 0.01],
          [l, h, z]
        ],
        0.042
      );
      for (const e of [-1, 1]) tie(b, e * x, y - 0.01, z);
    }
  },
  tails = (b, x, y, z) => {
    b.mt = 1;
    for (const e of [-1, 1]) b.blob(0.05, '#ff4a2c', e * x, y, z, [1, 1, 0.6], { glow: 0.8, vary: 0 });
  };
// ---- the bath. Long, white, with a shower over your head
function tub(b) {
  logs(b, 0.34, 0.3, -1.42, 1.3, [
    [-0.66, 0.62, 0.3],
    [0.74, 0.6, 0.27]
  ]);
  const rim = a => 0.86 + 0.2 * Math.max(0, -Math.sin(a)) ** 1.6 + 0.05 * Math.max(0, Math.sin(a)) ** 3,
    at = (u, v, k = 0) => {
      const a = u * TAU,
        c = Math.cos(a),
        s = Math.sin(a),
        r = 0.66 + 0.34 * Math.cos((v * PI) / 2) ** 0.75 + k,
        y1 = rim(a),
        q = Math.sin((v * PI) / 2);
      return [
        Math.sign(c) * Math.abs(c) ** 0.86 * 0.555 * r,
        0.37 + (y1 - 0.37) * (1 - q ** 1.5),
        -0.06 + Math.sign(s) * Math.abs(s) ** 0.9 * 1.02 * r - Math.max(0, -s) * (1 - v) * 0.1
      ];
    };
  b.mt = 7;
  // pink paint outside, chipped down to the iron near the floor; bare white inside
  const chip = (u, v) =>
    Math.sin(u * 41) * Math.sin(u * 17 + 2) + v * 1.15 > 1.28
      ? RUST
      : Math.sin(u * 23 + 1) + Math.sin(v * 13 + u * 30) > 1.62
        ? '#f6eee0'
        : '#e88fa6';
  cloth(b, (u, v) => at(u, v, 0.024), 54, 12, chip, { th: 0.02 });
  cloth(
    b,
    (u, v) => at(u, v, -0.03),
    40,
    8,
    (u, v) => (v > 0.8 ? '#cfe6e4' : '#fbf6ea'),
    { th: 0.02 }
  );
  b.box(0.66, 0.03, 1.24, '#cfe6e4', 0, 0.385, -0.06, [0, 0, 0], { bevel: 0.012 });
  // the rolled rim
  const P = [];
  for (let i = 0; i <= 44; i++) {
    const p = at(i / 44, 0, 0.03);
    P.push([p[0], p[1] + 0.012, p[2]]);
  }
  b.tube(P, 0.043, 0.043, '#fbf6ea', { per: 1 });
  // lion feet, which no longer touch the floor
  for (const e of [-1, 1])
    for (const z of [0.5, -0.62]) {
      b.mt = 4;
      b.tube(
        [
          [e * 0.35, 0.46, z],
          [e * 0.5, 0.4, z + Math.sign(z) * 0.06],
          [e * 0.5, 0.27, z + Math.sign(z) * 0.09],
          [e * 0.57, 0.19, z + Math.sign(z) * 0.13]
        ],
        0.055,
        0.035,
        GOLD,
        { per: 4 }
      );
      for (const q of [-0.035, 0, 0.035])
        b.blob(0.028, '#f0c65a', e * 0.58 + q * 0.4, 0.17, z + Math.sign(z) * 0.15 + q);
    }
  // taps in front, and both of them run into nothing
  on(b, [0, 0.95, 0.9], [0, 0, 0], () => {
    b.mt = 4;
    b.tube(
      [
        [0, -0.06, 0.1],
        [0, 0.17, 0.1],
        [0, 0.24, 0.0],
        [0, 0.2, -0.12],
        [0, 0.12, -0.14]
      ],
      0.036,
      0.03,
      TIN,
      { per: 4 }
    );
    b.cyl(0.032, 0.032, 0.42, TIN, 0, 0.01, 0.1, [0, 0, PI / 2], { seg: 14 });
    for (const e of [-1, 1]) {
      b.mt = 4;
      b.cyl(0.03, 0.036, 0.12, TIN, e * 0.2, 0.06, 0.1, [0, 0, 0], { seg: 14 });
      for (let i = 0; i < 2; i++) b.cyl(0.017, 0.017, 0.16, TIN, e * 0.2, 0.13, 0.1, [PI / 2, 0, i * (PI / 2) + 0.5]);
      b.mt = 1;
      b.blob(0.032, e > 0 ? '#3f8fd0' : '#e2402c', e * 0.2, 0.155, 0.1, [1, 0.5, 1], { vary: 0 });
    }
  });
  // the shower: a bent pipe that comes up behind you and looks over your head
  b.mt = 4;
  b.tube(
    [
      [0.34, 0.42, -1.2],
      [0.34, 1.3, -1.22],
      [0.32, 2.3, -1.18],
      [0.24, 2.66, -0.95],
      [0.1, 2.72, -0.5],
      [0.04, 2.62, -0.2]
    ],
    0.034,
    0.028,
    TIN,
    { per: 6 }
  );
  for (const y of [0.62, 1.15, 1.9]) b.add(new Ring(0.045, 0.014, 6, 16), GOLD, [0.34, y, -1.21], [PI / 2, 0, 0]);
  on(b, [0.03, 2.55, -0.14], [-0.5, 0, 0], () => {
    b.mt = 4;
    b.cyl(0.05, 0.16, 0.13, TIN, 0, 0, 0, [0, 0, 0], { seg: 26 });
    b.cyl(0.165, 0.165, 0.03, '#8f887d', 0, -0.075, 0, [0, 0, 0], { seg: 26 });
    b.mt = 1;
    for (let i = 0; i < 12; i++) {
      const a = i * 2.4,
        r = Math.sqrt(i / 12) * 0.135;
      b.blob(0.014, '#9fe6ff', Math.cos(a) * r, -0.1, Math.sin(a) * r, [1, 1.4, 1], { glow: 0.5, vary: 0 });
    }
  });
  rope(b, [0.33, 2.3, -1.17], [0.47, 0.96, -0.66], 0.05, 0.012);
  // a towel over the back to lean on, a brush and a cake of soap tied to the side
  const tw = (u, v) => [
    -0.27 + u * 0.5,
    1.14 - Math.abs(v - 0.35) * 0.62 + Math.sin(u * 9) * 0.006,
    -1.2 + (v < 0.35 ? -(0.35 - v) * 0.1 : (v - 0.35) * 0.34) - 0.02
  ];
  b.mt = 5;
  cloth(b, tw, 14, 14, (u, v) => (Math.floor(v * 9) % 2 ? '#f7eedb' : '#3f9a94'), { th: 0.022 });
  on(b, [-0.6, 0.72, -0.16], [0, 0, 0.1], () => {
    b.mt = 2;
    b.add(new THREE.CapsuleGeometry(0.045, 0.36, 5, 14), '#c29a63', [0, 0, 0], [PI / 2, 0, 0], [0.6, 1, 1], 0, 0, 0.06);
    b.mt = 5;
    for (let i = 0; i < 18; i++)
      b.cyl(
        0.011,
        0.007,
        0.08,
        i % 2 ? '#f3ead8' : '#e9d9b0',
        -0.06,
        ((i % 3) - 1) * 0.026,
        -0.18 + Math.floor(i / 3) * 0.07,
        [0, 0, PI / 2]
      );
    rope(b, [0.02, 0.06, 0.1], [0.06, 0.2, 0.1], 0.0, 0.01);
    rope(b, [0.02, 0.06, -0.12], [0.06, 0.24, -0.12], 0.0, 0.01);
  });
  b.mt = 1;
  b.add(
    new THREE.CapsuleGeometry(0.055, 0.07, 6, 16),
    '#8fd0b4',
    [0.6, 0.7, 0.28],
    [PI / 2, 0, 0.1],
    [0.6, 1, 1.1],
    0,
    0,
    0.03
  );
  rope(b, [0.6, 0.76, 0.28], [0.57, 0.9, 0.28], 0, 0.01);
  // the plug on its chain
  b.mt = 4;
  for (let i = 0; i < 9; i++)
    b.add(new Ring(0.017, 0.006, 4, 10), STEEL, [0.55 + i * 0.006, 0.9 - i * 0.03, 0.42], [0, (i % 2) * 1.57, 0]);
  b.mt = 8;
  b.cyl(0.045, 0.035, 0.05, '#2c2a2e', 0.61, 0.62, 0.42, [0, 0, 0], { seg: 16 });
  // soap suds that will not go away
  b.mt = 1;
  for (let i = 0; i < 16; i++) {
    const a = 0.35 + (i / 15) * 2.44,
      p = at(a / TAU, 0.05, -0.1);
    b.blob(
      0.05 + (i % 4) * 0.014,
      i % 3 ? '#ffffff' : '#e6f6fa',
      p[0],
      p[1] - 0.02 + (i % 2) * 0.03,
      p[2],
      [1, 0.85, 1],
      {
        vary: 0,
        rough: 0.08
      }
    );
  }
  for (const e of [-1, 1]) {
    torch(b, e * 0.36, 0.72, 1.06);
    b.mt = 4;
    b.beam([e * 0.36, 0.7, 0.98], [e * 0.3, 0.6, 0.84], 0.016, IRON, { seg: 6 });
  }
  // the jug stands on planks behind
  for (let i = 0; i < 2; i++)
    board(b, [-0.5, 0.36, -1.2 - i * 0.19], [0.5, 0.36, -1.21 - i * 0.19], 0.18, 0.04, WOODS[i + 1]);
  jug(b, -0.16, 0.38, -1.4, 0.92, '#ff9a24', [0.32, 0.4, 0.1]);
  tails(b, 0.44, 0.38, -1.44);
  b.mt = 7;
  for (const e of [-1, 1])
    on(b, [e * 0.556, 0.7, e > 0 ? -0.14 : 0.36], [0, (e * PI) / 2, 0], () =>
      on(b, [0, 0, 0], [0.26, 0, 0], () => word(b, 'TUB', -0.22, -0.1, 0.2, 0.024, '#2c6f86', 0.03))
    );
}
// ---- the shopping trolley. Tall, rattling, and it was going to be taken back
function trolley(b) {
  const Y0 = 0.56,
    Y1 = 1.06,
    z1 = 0.92,
    z0 = -0.78,
    // where a wire sits: t along the side, h up it
    S = (e, t, h) => [
      e * (0.35 + 0.1 * h + 0.03 * (1 - t)),
      Y0 + (Y1 + 0.12 * (1 - t) - Y0) * h,
      z0 - 0.07 * h + (z1 + 0.14 * h - z0) * t
    ],
    wire = (p, q, r = 0.0085, c = '#d3cfc4') => b.beam(p, q, r, c, { seg: 5, vary: 0.05 }),
    N = 15;
  // the frame under it, bent from one long tube
  b.mt = 4;
  for (const e of [-1, 1]) {
    b.tube(
      [
        [e * 0.36, 0.26, 0.78],
        [e * 0.37, 0.25, 0.1],
        [e * 0.4, 0.27, -0.62],
        [e * 0.42, 0.44, -0.92],
        [e * 0.43, 0.9, -0.98],
        [e * 0.44, 1.34, -1.1]
      ],
      0.03,
      0.028,
      '#b9b4a8',
      { per: 6 }
    );
    b.beam([e * 0.36, 0.27, 0.66], [e * 0.37, Y0, 0.8], 0.024, '#b9b4a8', { seg: 8 });
    b.beam([e * 0.38, 0.27, -0.3], [e * 0.36, Y0, -0.1], 0.02, '#b9b4a8', { seg: 8 });
  }
  for (const z of [0.72, 0.1, -0.62]) b.beam([-0.38, 0.26, z], [0.38, 0.26, z], 0.022, '#b9b4a8', { seg: 8 });
  // the basket
  for (const e of [-1, 1]) {
    for (let i = 0; i <= N; i++) wire(S(e, i / N, 0), S(e, i / N, 1));
    for (const h of [0.25, 0.5, 0.75]) wire(S(e, 0, h), S(e, 1, h), 0.01);
    b.beam(S(e, 0, 1), S(e, 1, 1), 0.019, '#b9b4a8', { seg: 8 });
    b.beam(S(e, 0, 0), S(e, 1, 0), 0.015, '#b9b4a8', { seg: 8 });
  }
  for (const t of [0, 1]) {
    for (let i = 1; i < 8; i++) {
      const u = i / 8,
        p = S(-1, t, 0),
        q = S(1, t, 0),
        p1 = S(-1, t, 1),
        q1 = S(1, t, 1);
      wire([p[0] + (q[0] - p[0]) * u, p[1], p[2]], [p1[0] + (q1[0] - p1[0]) * u, p1[1], p1[2]]);
    }
    for (const h of [0.25, 0.5, 0.75]) wire(S(-1, t, h), S(1, t, h), 0.01);
    b.beam(S(-1, t, 1), S(1, t, 1), 0.019, '#b9b4a8', { seg: 8 });
  }
  for (let i = 1; i < 8; i++) wire([-0.37 + (i / 8) * 0.74, Y0, z0], [-0.37 + (i / 8) * 0.74, Y0, z1]);
  for (let i = 1; i < 6; i++) wire(S(-1, i / 6, 0), S(1, i / 6, 0), 0.01);
  // the handle, with what is left of the red plastic
  b.mt = 7;
  b.cyl(0.034, 0.034, 0.6, '#e2402c', 0.06, 1.35, -1.11, [0, 0, PI / 2], { seg: 16 });
  b.mt = 4;
  b.beam([-0.46, 1.35, -1.11], [0.46, 1.35, -1.11], 0.024, '#b9b4a8', { seg: 10 });
  b.mt = 5;
  for (let i = 0; i < 5; i++)
    b.add(
      new Ring(0.036, 0.011, 5, 14),
      i % 2 ? '#3f7f8a' : '#4a93a0',
      [-0.36 + i * 0.021, 1.35, -1.11],
      [0, PI / 2, 0]
    );
  // a cushion, and somebody's old curtain over the back for a seat
  b.mt = 5;
  on(b, [0, 0.63, -0.42], [0, 0.04, 0], () => pillow(b, 0.64, 0.15, 0.58, '#d8a62e', '#a8501e'));
  b.mt = 5;
  for (const [x, z] of [
    [-0.15, -0.55],
    [0.15, -0.55],
    [0, -0.4],
    [-0.15, -0.27],
    [0.15, -0.27]
  ])
    b.blob(0.022, '#8a5a24', x, 0.69, z, [1, 0.5, 1]);
  cloth(
    b,
    (u, v) => [
      -0.36 + u * 0.72,
      v < 0.5 ? 0.72 + v * 1.02 : 1.23 - (v - 0.5) * 0.62,
      -0.74 - Math.sin(v * PI) * 0.17 - (v > 0.5 ? (v - 0.5) * 0.18 : 0) + Math.sin(u * 19) * 0.012
    ],
    18,
    14,
    (u, v) => ((Math.floor(u * 6) + Math.floor(v * 7)) % 3 ? '#5f7a9a' : '#f0dcb0'),
    { th: 0.014 }
  );
  // the front is stopped up with a fruit tray, and it says where it is going
  board(b, [-0.43, 0.68, 1.03], [0.43, 0.67, 1.03], 0.16, 0.028, WOODS[2]);
  board(b, [-0.44, 0.86, 1.06], [0.44, 0.88, 1.06], 0.16, 0.028, '#3f9a94');
  on(b, [0, 0, 1.08], 0, () => scrap(b, 'GO', -0.2, 0.62, 0.27, { z: 0.03, seed: 6, cols: ['#ffd23c', '#fff0d2'] }));
  for (const e of [-1, 1]) tie(b, e * 0.4, 0.78, 1.04, 0.05);
  // the shopping: a pineapple, two tins, a loaf and a bag of oranges
  on(b, [-0.18, 0.72, 0.66], [0.2, 0, 0.16], () => {
    b.mt = 2;
    b.blob(0.13, '#d8962e', 0, 0.12, 0, [0.9, 1.3, 0.9], { rough: 0.05 });
    for (let i = 0; i < 26; i++) {
      const v = 1 - (2 * (i + 0.5)) / 26,
        a = i * 2.4,
        s = Math.sqrt(1 - v * v);
      b.blob(0.024, i % 2 ? '#a86a1e' : '#f0b83a', Math.cos(a) * s * 0.117, 0.12 + v * 0.165, Math.sin(a) * s * 0.117);
    }
    b.mt = 7;
    for (let i = 0; i < 11; i++) {
      const a = i * 2.4,
        r = 0.03 + (i / 11) * 0.11;
      b.tube(
        [
          [Math.cos(a) * 0.03, 0.27, Math.sin(a) * 0.03],
          [Math.cos(a) * r * 0.9, 0.38, Math.sin(a) * r * 0.9],
          [Math.cos(a) * r * 1.5, 0.47 - r * 0.6, Math.sin(a) * r * 1.5]
        ],
        0.02,
        0.004,
        i % 2 ? '#4f7a3a' : '#6d9a48',
        { per: 3, seg: 5 }
      );
    }
  });
  for (const [x, z, c] of [
    [0.16, 0.74, '#c8402f'],
    [0.28, 0.58, '#3f7f8a']
  ]) {
    b.mt = 4;
    b.cyl(0.08, 0.08, 0.22, '#bdb6a8', x, 0.69, z, [0, 0, 0], { seg: 20 });
    b.mt = 7;
    b.cyl(0.082, 0.082, 0.14, c, x, 0.69, z, [0, 0, 0], { seg: 20 });
  }
  b.mt = 5;
  b.tube(
    [
      [0.05, 0.64, 0.6],
      [0.2, 0.98, 0.72],
      [0.3, 1.26, 0.8]
    ],
    0.05,
    0.035,
    '#c98a4a',
    { per: 4 }
  );
  for (let i = 0; i < 3; i++)
    b.add(
      new Ring(0.046, 0.01, 4, 12),
      '#8f5a2a',
      [0.14 + i * 0.05, 0.86 + i * 0.12, 0.67 + i * 0.045],
      [1.1, 0, -0.35]
    );
  // the jug lies low, on the rack where the crates used to go
  for (let i = 0; i < 4; i++)
    board(b, [-0.36, 0.29, -0.5 + i * 0.24], [0.36, 0.29, -0.49 + i * 0.24], 0.2, 0.026, WOODS[i % 4]);
  for (let i = 0; i < 2; i++)
    board(b, [-0.4, 0.3, -1.06 - i * 0.18], [0.4, 0.3, -1.07 - i * 0.18], 0.165, 0.036, WOODS[i + 1]);
  for (const e of [-1, 1])
    pole(
      b,
      [
        [e * 0.33, 0.25, -0.5],
        [e * 0.34, 0.25, -0.9],
        [e * 0.33, 0.27, -1.32]
      ],
      0.036
    );
  jug(b, 0, 0.33, -1.2, 0.85, '#a8d83c', [0.34, 0.34, 0.2]);
  pail(b, 0.02, 0.31, 0.2, 0.55, { fill: '#e28a2e' });
  b.mt = 7;
  for (let i = 0; i < 5; i++)
    b.blob(
      0.062,
      '#f28a1e',
      0.02 + Math.cos(i * 1.3) * 0.06,
      0.53 + (i === 4 ? 0.05 : 0),
      0.2 + Math.sin(i * 1.3) * 0.06
    );
  for (const e of [-1, 1]) torch(b, e * 0.38, 1.1, 0.98, 0.085);
  tails(b, 0.36, 0.32, -1.3);
  // a pennant of plastic bags that never stops flapping
  for (let i = 0; i < 4; i++) {
    b.mt = 5;
    cloth(
      b,
      (u, v) => [
        (i % 2 ? 1 : -1) * (0.45 + Math.sin(v * 7 + i) * 0.03 * v),
        1.33 - v * 0.16 - u * 0.11,
        -1.12 - v * (0.34 + i * 0.05)
      ],
      3,
      8,
      ['#f7eedb', '#e2402c', '#8fd0e0', '#f0c04a'][i],
      { th: 0.006, sway: 0.09 }
    );
  }
}
// ---- the soapbox. One long loaf of tin on pram wheels, with a stop sign for a fin
function soap(b) {
  logs(b, 0.3, 0.27, -1.28, 1.34, [
    [-0.84, 0.64, 0.27],
    [1.12, 0.62, 0.26]
  ]);
  const R = z => {
      // how thick it is, from tail to nose
      const t = (z + 1.34) / 3.34;
      return t < 0.3
        ? 0.55 + 0.45 * Math.sin((t / 0.3) * (PI / 2))
        : Math.max(0, Math.cos(((t - 0.3) / 0.7) ** 1.9 * (PI / 2))) ** 0.75;
    },
    P = (u, z, k = 0) => {
      const a = u * TAU,
        r = R(z) + k,
        c = Math.cos(a),
        s = Math.sin(a);
      return [c * 0.43 * r, 0.56 - 0.05 * (1 - R(z)) + s * (s > 0 ? 0.3 : 0.24) * r, z];
    },
    HOLE = (u, z) => z > -0.78 && z < 0.2 && u > 0.1 && u < 0.4,
    BANDS = [-1.34, -0.95, -0.4, 0.2, 0.75, 1.25, 1.7, 1.99],
    COL = ['#e2702c', '#f2b632', '#e2702c', '#e9dfc8', '#e2702c', '#f2b632', '#d8402f'];
  // seven tins beaten flat and bent round, each over the edge of the next
  for (let i = 0; i < 7; i++) {
    const z0 = BANDS[i],
      z1 = BANDS[i + 1] + 0.03;
    b.mt = 7;
    cloth(
      b,
      (u, v) => P(u, z0 + (z1 - z0) * v, 0.012 * (1 - v)),
      40,
      8,
      (u, v) => {
        const z = z0 + (z1 - z0) * v;
        if (HOLE(u, z)) return null;
        const st = Math.abs(u - 0.25);
        if (z > 0.2 && st < 0.055) return '#fff3dc';
        return Math.sin(u * 60 + i * 9) * Math.sin(v * 9 + i) > 0.9 ? RUST : COL[i];
      },
      { th: 0.026, vary: 0.06 }
    );
    for (let k = 0; k < 14; k++) {
      const u = (k + 0.5) / 14;
      if (i && !HOLE(u, z0) && R(z0) > 0.2) {
        const p = P(u, z0 + 0.03, 0.04);
        bolt(b, ...p, [0, 0, u * TAU - PI / 2], 0.014);
      }
    }
  }
  // the nose is a funnel
  b.mt = 4;
  b.cyl(0.016, 0.1, 0.2, '#c9b46a', 0, 0.515, 2.06, [PI / 2, 0, 0], { seg: 22 });
  b.add(new Ring(0.1, 0.014, 6, 24), '#e8d48a', [0, 0.515, 1.965]);
  // the edge of the hole, padded with pipe lagging and string
  const E = [];
  for (let i = 0; i <= 30; i++) {
    const a = (i / 30) * TAU,
      u = 0.25 + Math.cos(a) * 0.15,
      z = -0.29 + Math.sin(a) * 0.5,
      p = P(u, z, 0.02);
    E.push(p);
  }
  b.mt = 5;
  b.tube(E, 0.045, 0.045, '#3f5f7a', { per: 1 });
  for (let i = 0; i < 10; i++) {
    const p = E[i * 3],
      q = E[(i * 3 + 1) % 30],
      d = V(...q).sub(V(...p)),
      e = new THREE.Euler().setFromQuaternion(new THREE.Quaternion().setFromUnitVectors(V(0, 0, 1), d.normalize()));
    b.add(new Ring(0.048, 0.01, 4, 14), ROPE, p, [e.x, e.y, e.z]);
  }
  b.mt = 5;
  on(b, [0, 0.42, -0.34], [0, 0, 0], () => pillow(b, 0.52, 0.11, 0.52, '#7a3f48', '#f0dcb0'));
  on(b, [0, 0.78, -0.8], [0.25, 0, 0], () => {
    on(b, [0, 0, 0], [PI / 2, 0, 0], () => pillow(b, 0.48, 0.13, 0.42, '#8a4a52', '#f0dcb0', { button: 0 }));
    for (const x of [-0.12, 0, 0.12])
      b.tube(
        [
          [x, -0.17, 0.056],
          [x + 0.004, 0, 0.064],
          [x, 0.17, 0.056]
        ],
        0.011,
        0.011,
        '#f0dcb0',
        { per: 3 }
      );
  });
  // a windscreen made of the bottom of a demijohn
  b.mt = 1.1;
  cloth(
    b,
    (u, v) => {
      const a = (u - 0.5) * 2.1;
      return [Math.sin(a) * 0.3, 0.83 + v * 0.24 - (1 - Math.cos(a)) * 0.1, 0.2 + Math.cos(a) * 0.14 - v * 0.14];
    },
    14,
    5,
    '#9fd6c4',
    { th: 0.008 }
  );
  b.mt = 4;
  const W = [];
  for (let i = 0; i <= 12; i++) {
    const a = (i / 12 - 0.5) * 2.1;
    W.push([Math.sin(a) * 0.3, 1.07 - (1 - Math.cos(a)) * 0.1, 0.2 + Math.cos(a) * 0.14 - 0.14]);
  }
  b.tube(W, 0.014, 0.014, GOLD, { per: 1 });
  // the fin: a stop sign, which it has never done
  on(b, [0, 1.36, -1.22], [0, PI / 2, 0], () => {
    const O = (r, k = 0.3927) =>
      Array.from({ length: 8 }, (_, i) => [Math.cos((i / 8) * TAU + k) * r, Math.sin((i / 8) * TAU + k) * r]);
    b.mt = 7;
    plate(b, O(0.46), -0.016, 0.016, '#f7eedb', {});
    for (const f of [0, PI])
      on(b, [0, 0, 0], [0, f, 0], () => {
        b.mt = 7;
        plate(b, O(0.425), 0.016, 0.034, '#d8322a', { vary: 0.05 });
        word(b, 'STOP', -0.33, -0.095, 0.185, 0.026, '#fff6e6', 0.05);
        b.mt = 4;
        for (const [x, y] of [
          [0.2, 0.3],
          [-0.24, -0.26],
          [0.28, -0.22]
        ]) {
          b.cyl(0.03, 0.03, 0.006, '#4a4440', x, y, 0.045, [PI / 2, 0, 0], { seg: 12 });
          b.add(new Ring(0.032, 0.006, 4, 12), TIN, [x, y, 0.049]);
        }
      });
  });
  pole(
    b,
    [
      [0, 0.5, -1.18],
      [0, 1.1, -1.24],
      [0, 1.72, -1.24]
    ],
    0.034
  );
  for (const y of [1.06, 1.62]) tie(b, 0, y, -1.23, 0.045);
  // pipes down the left side, a number on the right
  for (let i = 0; i < 3; i++) {
    b.mt = 4;
    b.tube(
      [
        [-0.34, 0.66, 0.62 - i * 0.2],
        [-0.5, 0.63, 0.5 - i * 0.2],
        [-0.53, 0.5, 0.2 - i * 0.16],
        [-0.52, 0.47, -0.7],
        [-0.56, 0.5, -1.12 - i * 0.07]
      ],
      0.035,
      0.033,
      ['#b9b2a4', '#a5835c', '#b9b2a4'][i],
      { per: 4 }
    );
  }
  for (const e of [1])
    on(b, [e * 0.425, 0.58, 0.46], [0, (e * PI) / 2, 0], () => {
      b.mt = 7;
      b.cyl(0.17, 0.17, 0.02, '#fff3dc', 0, 0, 0.0, [PI / 2, 0, 0], { seg: 28 });
      word(b, '7', -0.07, -0.1, 0.2, 0.024, '#2b2724', 0.02);
    });
  for (const e of [-1, 1]) {
    torch(b, e * 0.34, 0.72, 1.02, 0.088);
    b.mt = 4;
    b.beam([e * 0.33, 0.7, 0.96], [e * 0.2, 0.62, 0.92], 0.016, IRON, { seg: 6 });
  }
  for (let i = 0; i < 2; i++)
    board(b, [-0.36, 0.3, -1.3 - i * 0.17], [0.36, 0.3, -1.31 - i * 0.17], 0.16, 0.036, WOODS[i]);
  for (const e of [-1, 1])
    pole(
      b,
      [
        [e * 0.28, 0.27, -1.1],
        [e * 0.29, 0.27, -1.35],
        [e * 0.28, 0.28, -1.56]
      ],
      0.036
    );
  jug(b, 0, 0.32, -1.42, 0.72, '#ff7a3a', [0.3, 0.36, 0.3]);
  tails(b, 0.3, 0.34, -1.56);
}
// ---- the barrel, on four mattress springs. It held pickles, and it still smells of it
function barrel(b) {
  logs(b, 0.4, 0.3, -1.34, 1.2, [
    [-0.66, 0.62, 0.3],
    [0.74, 0.6, 0.27]
  ]);
  const Y = 0.98,
    L = 0.92,
    R = z => 0.43 + 0.12 * (1 - (z / L) ** 2),
    OPEN = (u, z) => u > 0.1 && u < 0.4 && z > -0.66 && z < 0.24,
    N = 22;
  for (let i = 0; i < N; i++) {
    const u0 = i / N,
      u1 = (i + 0.93) / N,
      c = ['#a8743c', '#96642f', '#b98448', '#8a5a2a', '#a06a34'][(i * 7) % 5],
      green = i % 5 === 2;
    b.mt = 2;
    cloth(
      b,
      (u, v) => {
        const a = (u0 + (u1 - u0) * u) * TAU,
          z = -L + 2 * L * v;
        return [Math.cos(a) * R(z), Y + Math.sin(a) * R(z), z];
      },
      2,
      16,
      (u, v) => (OPEN(u0 + 0.5 / N, -L + 2 * L * v) ? null : green && v > 0.3 && v < 0.75 ? '#7d9a3c' : c),
      { th: 0.024 }
    );
  }
  // hoops, sawn through where you climb in
  for (const z of [-0.84, -0.5, 0.32, 0.56, 0.84]) {
    const cut = z > -0.66 && z < 0.24,
      a0 = cut ? 0.41 * TAU : 0,
      n = 34,
      q = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (i / n) * (cut ? 0.68 * TAU : TAU);
      q.push([Math.cos(a) * (R(z) + 0.028), Y + Math.sin(a) * (R(z) + 0.028), z]);
    }
    b.mt = 4;
    for (let i = 0; i < n; i++) {
      const m = (i + 0.5) / n,
        a = a0 + m * (cut ? 0.68 * TAU : TAU),
        l = (cut ? 0.68 : 1) * TAU * (R(z) + 0.03) * 1.06 * (1 / n);
      b.box(
        0.012,
        l,
        0.062,
        i % 9 === 4 ? RUST : '#8f887d',
        Math.cos(a) * (R(z) + 0.03),
        Y + Math.sin(a) * (R(z) + 0.03),
        z,
        [0, 0, a],
        {
          vary: 0.04
        }
      );
    }
    for (const a of [0, PI]) bolt(b, Math.cos(a) * (R(z) + 0.045), Y, z, [0, 0, PI / 2], 0.018);
  }
  // both ends: planks, and in front a face: two jar lids, and the tap for a nose
  for (const f of [-1, 1]) {
    const r = R(L) - 0.03,
      n = 6;
    b.mt = 2;
    for (let k = 0; k < n; k++) {
      const x0 = -r + (k * 2 * r) / n,
        x1 = x0 + (2 * r) / n - 0.008,
        h = x => Math.sqrt(Math.max(0, r * r - x * x)),
        q = [];
      for (let j = 0; j <= 5; j++) q.push([x0 + ((x1 - x0) * j) / 5, h(x0 + ((x1 - x0) * j) / 5)]);
      for (let j = 5; j >= 0; j--) q.push([x0 + ((x1 - x0) * j) / 5, -h(x0 + ((x1 - x0) * j) / 5)]);
      on(b, [0, Y, f * (L - 0.05)], 0, () => plate(b, q, -0.02, 0.02, WOODS[(k + 1) % 4], { vary: 0.05 }));
    }
    if (f > 0)
      on(b, [0, Y, L - 0.028], 0, () => {
        for (const e of [-1, 1]) {
          b.mt = 4;
          b.cyl(0.115, 0.115, 0.05, e > 0 ? '#d8a62e' : '#c8402f', e * 0.17, 0.12, 0.02, [PI / 2, 0, 0], { seg: 26 });
          b.add(new Ring(0.112, 0.012, 5, 26), '#f0dcb0', [e * 0.17, 0.12, 0.045]);
          b.mt = 1;
          b.blob(0.075, '#fff8e6', e * 0.17, 0.12, 0.045, [1, 1, 0.3], { glow: 0.5, vary: 0 });
          b.blob(0.035, '#1b2416', e * 0.15, 0.1, 0.066, [1, 1.15, 0.4], { vary: 0 });
        }
        b.mt = 2;
        b.cyl(0.04, 0.05, 0.2, '#c29a63', 0, -0.02, 0.1, [PI / 2, 0, 0], { seg: 16 });
        b.cyl(0.03, 0.036, 0.12, '#8a5a2a', 0, 0.05, 0.14, [0, 0, 0], { seg: 12 });
        b.box(0.13, 0.03, 0.035, '#8a5a2a', 0, 0.12, 0.14, [0, 0, 0], { bevel: 0.01 });
        b.mt = 1;
        b.blob(0.022, '#b4dc3c', 0, -0.1, 0.18, [0.9, 1.4, 0.9], { glow: 0.5, vary: 0 });
        b.mt = 7;
        // a grin, in white paint
        const g = [];
        for (let i = 0; i <= 10; i++) g.push([-0.22 + i * 0.044, -0.17 - Math.sin((i / 10) * PI) * 0.1, 0.028]);
        b.tube(g, 0.02, 0.02, '#fff3dc', { per: 1 });
        for (let i = 2; i < 9; i += 2)
          b.beam([g[i][0], g[i][1] - 0.03, 0.03], [g[i][0], g[i][1] + 0.035, 0.03], 0.011, '#fff3dc', { seg: 5 });
      });
  }
  // the edge of the hole is wrapped in old rubber
  b.mt = 8;
  const E = [];
  for (let i = 0; i <= 32; i++) {
    const a = (i / 32) * TAU,
      c = Math.cos(a),
      s = Math.sin(a),
      u = 0.25 + Math.sign(c) * Math.abs(c) ** 0.6 * 0.152,
      z = -0.21 + Math.sign(s) * Math.abs(s) ** 0.6 * 0.46;
    E.push([Math.cos(u * TAU) * (R(z) + 0.01), Y + Math.sin(u * TAU) * (R(z) + 0.01), z]);
  }
  b.tube(E, 0.038, 0.038, '#3a373c', { per: 1 });
  // the springs it sits on
  for (const e of [-1, 1])
    for (const z of [0.56, -0.56]) {
      const q = [];
      for (let i = 0; i <= 40; i++) {
        const u = i / 40,
          r = 0.1 - 0.03 * Math.sin(u * PI);
        q.push([e * (0.33 - u * 0.02) + Math.cos(u * 5 * TAU) * r, 0.32 + u * 0.32, z + Math.sin(u * 5 * TAU) * r]);
      }
      b.mt = 4;
      b.tube(q, 0.016, 0.016, e * z > 0 ? '#c8402f' : '#d3cabb', { per: 1, seg: 6 });
      b.cyl(0.125, 0.125, 0.02, IRON, e * 0.33, 0.33, z, [0, 0, 0], { seg: 18 });
    }
  for (const z of [0.56, -0.56]) board(b, [-0.44, 0.63, z], [0.44, 0.63, z], 0.15, 0.05, WOODS[3]);
  for (const e of [-1, 1]) rope(b, [e * 0.42, 0.32, 0.1], [e * 0.55, 0.86, 0.1], 0.02, 0.016);
  b.mt = 5;
  on(b, [0, 0.76, -0.3], [0, 0, 0], () => pillow(b, 0.62, 0.24, 0.58, '#4f7a5a', '#d8a62e'));
  // pickles for the road, in a net on the side, and the lid of the barrel as a shield
  for (let i = 0; i < 6; i++) {
    b.mt = 7;
    b.blob(
      0.062,
      i % 2 ? '#6d8f2c' : '#86a83a',
      -0.6 - (i % 2) * 0.05,
      0.72 + Math.floor(i / 2) * 0.1,
      -0.16 + (i % 3) * 0.08,
      [0.8, 0.8, 1.9],
      {
        rough: 0.12
      }
    );
  }
  for (let i = 0; i < 5; i++) {
    b.mt = 5;
    b.tube(
      [
        [-0.5, 1.08, -0.28 + i * 0.12],
        [-0.72, 0.84, -0.26 + i * 0.11],
        [-0.6, 0.62, -0.22 + i * 0.1]
      ],
      0.009,
      0.009,
      ROPE,
      { per: 3, seg: 5 }
    );
  }
  on(b, [0.585, 0.94, 0.06], [0, PI / 2, 0.15], () => {
    b.mt = 2;
    b.cyl(0.23, 0.23, 0.03, '#b98448', 0, 0, 0, [PI / 2, 0, 0], { seg: 30 });
    b.mt = 4;
    b.add(new Ring(0.228, 0.014, 5, 30), STEEL, [0, 0, 0.012]);
    b.mt = 7;
    b.blob(0.09, '#7d9a3c', 0, 0, 0.02, [0.7, 1.6, 0.25]);
    for (let i = 0; i < 5; i++) b.blob(0.014, '#c6dc7a', ((i % 2) - 0.5) * 0.05, -0.09 + i * 0.045, 0.045, [1, 1, 0.5]);
  });
  for (const e of [-1, 1]) {
    torch(b, e * 0.44, 0.62, 0.98, 0.09);
    b.mt = 4;
    b.beam([e * 0.44, 0.58, 0.9], [e * 0.41, 0.34, 0.86], 0.018, IRON, { seg: 6 });
  }
  for (let i = 0; i < 3; i++)
    board(b, [-0.48, 0.38, -1.02 - i * 0.16], [0.48, 0.38, -1.03 - i * 0.16], 0.145, 0.04, WOODS[i]);
  jug(b, 0, 0.41, -1.2, 0.92, '#b4dc3c', [0.4, 0.44, 0.24]);
  tails(b, 0.42, 0.37, -1.37);
}
// ---- what they roll on when nothing better is fitted. R is how big, j which wheel (0 and 1 are in front)
const hub = (b, w, c) => {
  b.mt = 4;
  for (const f of [-1, 1]) b.cyl(0.045, 0.045, 0.02, c, 0, 0, (f * w) / 2, [PI / 2, 0, 0], { seg: 14 });
};
export const WHEELS = {
  // a shopping trolley has four small ones, and one of them always squeaks
  castor: {
    R: [0.17, 0.17, 0.19, 0.19],
    // the fork it turns in
    still(b, R) {
      b.mt = 4;
      for (const e of [-1, 1]) board(b, [e * 0.07, -0.02, 0], [e * 0.06, 0.13, 0.03], 0.06, 0.014, '#a59a90');
      b.box(0.15, 0.02, 0.1, '#a59a90', 0, 0.135, 0.03, [0, 0, 0], { bevel: 0.006 });
      b.cyl(0.02, 0.02, 0.1, IRON, 0, 0.18, 0.03, [0, 0, 0], { seg: 10 });
    },
    make(b, R, j) {
      b.mt = 8;
      b.add(new Ring(R - 0.05, 0.05, 12, 30), j === 1 ? '#d8402f' : '#3a373c', [0, 0, 0], [0, 0, 0], [1, 1, 0.95]);
      b.mt = 7;
      b.cyl(R - 0.07, R - 0.07, 0.05, '#d9d2c0', 0, 0, 0, [PI / 2, 0, 0], { seg: 22 });
      for (let i = 0; i < 5; i++) {
        const a = (i / 5) * TAU;
        b.mt = 4;
        b.cyl(0.014, 0.014, 0.06, '#57524c', Math.cos(a) * (R - 0.11), Math.sin(a) * (R - 0.11), 0, [PI / 2, 0, 0], {
          seg: 8
        });
      }
      hub(b, 0.09, GOLD);
    }
  },
  pram: {
    R: [0.28, 0.28, 0.33, 0.33],
    make(b, R, j) {
      b.mt = 8;
      b.add(new Ring(R - 0.028, 0.028, 9, 40), '#3a373c', [0, 0, 0]);
      b.mt = 4;
      b.add(new Ring(R - 0.06, 0.015, 6, 36), '#d9d2c0', [0, 0, 0]);
      for (let k = 0; k < 16; k++) {
        const a = (k / 16) * TAU;
        b.beam(
          [Math.cos(a + 0.3) * 0.03, Math.sin(a + 0.3) * 0.03, k % 2 ? 0.04 : -0.04],
          [Math.cos(a) * (R - 0.06), Math.sin(a) * (R - 0.06), 0],
          0.006,
          '#d9d2c0',
          { seg: 5 }
        );
      }
      b.cyl(0.04, 0.04, 0.13, '#8f887d', 0, 0, 0, [PI / 2, 0, 0], { seg: 14 });
      b.mt = 7;
      for (const f of [-1, 1])
        b.cyl(0.05, 0.05, 0.012, j % 2 ? '#e2702c' : '#3f7f8a', 0, 0, f * 0.07, [PI / 2, 0, 0], { seg: 16 });
      // a playing card in the spokes, for the noise
      b.box(0.1, 0.15, 0.006, '#fff3dc', (R - 0.06) * 0.62, 0, 0.03, [0, 0.35, 0], { vary: 0.02 });
      b.blob(0.02, '#d8322a', (R - 0.06) * 0.62, 0, 0.038, [1, 1.2, 0.3], { vary: 0 });
    }
  },
  // four roller skates' worth of orange rubber on every corner
  skates: {
    R: [0.21, 0.21, 0.22, 0.22],
    make(b, R, j) {
      for (const z of [-0.075, 0.075]) {
        b.mt = 1;
        b.add(new Ring(R - 0.075, 0.072, 14, 32), '#ff7a2a', [0, 0, z], [0, 0, 0], [1, 1, 0.9]);
        b.mt = 4;
        b.cyl(R - 0.12, R - 0.12, 0.11, '#d9d2c0', 0, 0, z, [PI / 2, 0, 0], { seg: 20 });
        for (let i = 0; i < 7; i++) {
          const a = (i / 7) * TAU;
          b.cyl(0.013, 0.013, 0.13, '#8f887d', Math.cos(a) * 0.055, Math.sin(a) * 0.055, z, [PI / 2, 0, 0], { seg: 7 });
        }
        b.mt = 7;
        for (let i = 0; i < 3; i++) {
          const a = (i / 3) * TAU + j;
          b.blob(
            0.026,
            '#ffd23c',
            Math.cos(a) * (R - 0.07),
            Math.sin(a) * (R - 0.07),
            z + Math.sign(z) * 0.066,
            [1, 1, 0.3],
            { vary: 0 }
          );
        }
      }
      b.mt = 4;
      b.cyl(0.03, 0.03, 0.34, IRON, 0, 0, 0, [PI / 2, 0, 0], { seg: 12 });
    }
  },
  // rubber rings from the pool, patched, and tied round a pot lid
  rings: {
    R: [0.33, 0.33, 0.4, 0.4],
    make(b, R, j) {
      const C = [
        ['#f4b8c8', '#e0607a'],
        ['#8fd0e0', '#3f8fb0'],
        ['#f6d65a', '#e28a2e'],
        ['#a8dca0', '#4f9a5a']
      ][j];
      b.mt = 1;
      const t = R * 0.36;
      for (let i = 0; i < 8; i++) {
        // the stripes go right round the tube
        const a0 = (i / 8) * TAU,
          P = Array.from({ length: 5 }, (_, k) => [
            Math.cos(a0 + (k / 4) * (TAU / 8)) * (R - t),
            Math.sin(a0 + (k / 4) * (TAU / 8)) * (R - t),
            0
          ]);
        b.tube(P, t, t, C[i % 2], { per: 2 });
      }
      b.mt = 5;
      for (let i = 0; i < 4; i++) {
        const a = (i / 4) * TAU + 0.4;
        on(b, [Math.cos(a) * (R - t), Math.sin(a) * (R - t), 0], [0, 0, a], () =>
          b.add(new Ring(t * 1.04, 0.013, 5, 20), ROPE, [0, 0, 0], [PI / 2, 0, 0])
        );
      }
      b.box(0.09, 0.07, 0.012, '#57524c', Math.cos(1.2) * (R - t), Math.sin(1.2) * (R - t), t, [0, 0, 0.5], {
        bevel: 0.004
      });
      b.mt = 4;
      b.cyl(R - t * 1.7, R - t * 1.7, 0.14, '#b9b2a4', 0, 0, 0, [PI / 2, 0, 0], { seg: 26 });
      hub(b, 0.18, '#d8402f');
    }
  }
};
// ---- the parts, drawn where they sit on the juice kart; other bodies move them along
export const KITS = {
  // what a tank stands on behind a kart that has no room for one
  shelf(b) {
    for (const x of [0.02, 0.4])
      pole(
        b,
        [
          [x, 0.41, -1.08],
          [x, 0.42, -1.45],
          [x, 0.44, -1.84]
        ],
        0.034
      );
    for (let i = 0; i < 3; i++)
      board(b, [-0.16, 0.465, -1.42 - i * 0.16], [0.6, 0.465, -1.42 - i * 0.16], 0.145, 0.034, WOODS[(i + 1) % 4]);
    for (const x of [0.02, 0.4]) tie(b, x, 0.43, -1.3, 0.045);
  },
  // and what holds the horn
  hook(b) {
    b.mt = 4;
    b.tube(
      [
        [-0.34, 0.7, 0.5],
        [-0.5, 0.78, 0.5],
        [-0.58, 0.92, 0.42],
        [-0.58, 1.02, 0.38]
      ],
      0.026,
      0.02,
      IRON,
      { per: 4 }
    );
    b.beam([-0.56, 0.86, 0.47], [-0.64, 0.92, 0.7], 0.022, IRON, { seg: 8 });
  },
  // ---- what it drinks
  kettle(b) {
    on(b, [0.22, 0.48, -1.56], 0, () => {
      b.mt = 4;
      b.cyl(0.2, 0.19, 0.3, '#c9c5ba', 0, 0.16, 0, [0, 0, 0], { seg: 32 });
      b.cyl(0.13, 0.208, 0.07, '#b9b2a4', 0, 0.345, 0, [0, 0, 0], { seg: 32 });
      b.add(new Ring(0.205, 0.018, 6, 32), '#8f887d', [0, 0.31, 0], [PI / 2, 0, 0]);
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * TAU;
        b.box(0.05, 0.07, 0.03, IRON, Math.cos(a) * 0.215, 0.31, Math.sin(a) * 0.215, [0, -a + PI / 2, 0], {
          bevel: 0.008
        });
      }
      b.mt = 8;
      for (const e of [-1, 1]) b.box(0.14, 0.04, 0.05, '#2c2a2e', e * 0.26, 0.24, 0, [0, 0, 0], { bevel: 0.014 });
      // the clock that says it is far too much
      on(b, [0, 0.5, -0.03], [-0.5, PI, 0], () => {
        b.mt = 4;
        b.cyl(0.085, 0.085, 0.04, GOLD, 0, 0, 0, [PI / 2, 0, 0], { seg: 24 });
        b.mt = 1;
        b.cyl(0.07, 0.07, 0.01, '#fff8e6', 0, 0, 0.022, [PI / 2, 0, 0], { seg: 24, glow: 0.5, vary: 0 });
        b.beam([0, 0, 0.032], [0.045, 0.03, 0.032], 0.007, '#d8322a', { seg: 5 });
      });
      b.mt = 4;
      b.cyl(0.02, 0.02, 0.12, IRON, 0, 0.42, 0.0, [0, 0, 0], { seg: 10 });
      // steam goes back in at the side, through copper
      b.tube(
        [
          [-0.1, 0.38, 0.02],
          [-0.16, 0.62, 0.08],
          [-0.1, 0.78, 0.24],
          [-0.2, 0.66, 0.42]
        ],
        0.026,
        0.024,
        '#c9743a',
        { per: 5 }
      );
      b.mt = 1;
      b.blob(0.03, '#ff5a2a', 0, 0.02, -0.19, [3, 0.6, 0.6], { glow: 1, vary: 0 });
    });
  },
  soda(b) {
    for (const [x, c, h] of [
      [-0.06, '#7a3fa8', 0],
      [0.2, '#3fae5a', 0.06],
      [0.45, '#d8402f', 0.01]
    ])
      on(b, [x, 0.5 + h, -1.56], [-0.18, x * 2, 0], () => {
        // a big bottle on its head, shaken
        b.mt = 1;
        b.cyl(0.115, 0.115, 0.36, c, 0, 0.36, 0, [0, 0, 0], { seg: 26, glow: 0.35, vary: 0.03 });
        b.blob(0.115, c, 0, 0.54, 0, [1, 0.5, 1], { glow: 0.35, vary: 0, rough: 0 });
        b.cyl(0.115, 0.04, 0.16, c, 0, 0.1, 0, [0, 0, 0], { seg: 26, glow: 0.35, vary: 0.03 });
        b.mt = 7;
        b.cyl(0.119, 0.119, 0.16, '#fff3dc', 0, 0.37, 0, [0, 0, 0], { seg: 26 });
        b.cyl(0.05, 0.05, 0.05, '#fff3dc', 0, 0.0, 0, [0, 0, 0], { seg: 18 });
        b.mt = 1;
        for (let i = 0; i < 7; i++)
          b.blob(
            0.016 + (i % 3) * 0.006,
            '#ffffff',
            Math.cos(i * 2.4) * 0.11,
            0.18 + i * 0.045,
            Math.sin(i * 2.4) * 0.11,
            [1, 1, 1],
            {
              glow: 0.6,
              vary: 0
            }
          );
        b.mt = 7;
        b.blob(0.05, c, 0, 0.37, -0.115, [1.1, 1, 0.3]);
      });
    b.mt = 5;
    for (const y of [0.78, 0.95]) {
      rope(b, [-0.19, y, -1.5], [0.58, y, -1.5], 0.02, 0.014);
      rope(b, [-0.19, y, -1.7], [0.58, y, -1.7], 0.02, 0.014);
    }
  },
  // ---- in front
  plough(b) {
    // a road sign hammered into a blade
    b.mt = 7;
    const f = (u, v) => {
      const x = (u - 0.5) * 1.5,
        w = Math.abs(x) / 0.75;
      return [x, 0.09 + v * 0.44, 1.62 - w * 0.34 - Math.sin(v * PI * 0.9) * 0.1 + v * 0.06];
    };
    cloth(
      b,
      f,
      28,
      10,
      (u, v) =>
        v < 0.1 || v > 0.9 ? '#2b2724' : Math.floor((u + (u < 0.5 ? v : -v) * 0.16) * 11) % 2 ? '#f6c33c' : '#2b2724',
      { th: 0.026, under: '#8f887d', vary: 0.07 }
    );
    b.mt = 4;
    for (const e of [-1, 1]) {
      b.beam([e * 0.36, 0.36, 1.1], [e * 0.42, 0.3, 1.38], 0.03, IRON, { seg: 8 });
      b.beam([e * 0.3, 0.46, 1.08], [e * 0.2, 0.4, 1.46], 0.022, IRON, { seg: 8 });
      for (const v of [0.3, 0.7]) {
        const p = f(0.5 + e * 0.24, v);
        bolt(b, p[0], p[1], p[2] + 0.018, [PI / 2, 0, 0], 0.03);
      }
    }
    b.mt = 8;
    b.beam([-0.72, 0.085, 1.3], [0, 0.085, 1.63], 0.03, '#2c2a2e', { seg: 7 });
    b.beam([0.72, 0.085, 1.3], [0, 0.085, 1.63], 0.03, '#2c2a2e', { seg: 7 });
  },
  cone(b) {
    on(b, [0, 0.56, 1.06], [PI / 2 - 0.05, 0, 0], () => {
      b.mt = 1;
      on(b, [0, 0.055, 0], [0, 0, 0], () => {
        // the foot of it: round at the corners, and one of them bitten off by a lorry
        const q = [];
        for (let i = 0; i < 32; i++) {
          const a = (i / 32) * TAU,
            k = i === 5 ? 0.86 : 1,
            f = v => Math.sign(v) * Math.abs(v) ** 0.3 * 0.285 * k;
          q.push([f(Math.cos(a)), f(Math.sin(a))]);
        }
        slabOf(b, q, 0.05, '#e2581e', { vary: 0.07 });
        for (const e of [-1, 1]) for (const g of [-1, 1]) nail(b, e * 0.2, g * 0.2, 0.022);
        b.mt = 1;
      });
      const C = [
        ['#f2661e', 0.235, 0.19, 0.16],
        ['#fff3dc', 0.19, 0.145, 0.16],
        ['#f2661e', 0.145, 0.1, 0.16],
        ['#fff3dc', 0.1, 0.066, 0.12],
        ['#f2661e', 0.066, 0.034, 0.12]
      ];
      let y = 0.05;
      for (const [c, r0, r1, h] of C) {
        b.cyl(r1, r0, h, c, 0, y + h / 2, 0, [0, 0, 0], { seg: 32, vary: 0.05 });
        y += h;
      }
      b.blob(0.034, '#2b2724', 0, y, 0, [1, 0.5, 1]);
      b.mt = 7;
      // teeth, so that they see it coming
      for (let i = 0; i < 9; i++) {
        const a = 0.25 + (i / 8) * (PI - 0.5);
        b.cyl(
          0.004,
          0.032,
          0.09,
          '#fff8e6',
          Math.cos(a) * 0.2,
          0.2,
          Math.sin(a) * 0.2,
          [-Math.sin(a) * 0.2, 0, Math.cos(a) * 0.2],
          { seg: 7 }
        );
      }
      for (const e of [-1, 1]) {
        b.mt = 1;
        b.blob(0.06, '#fff8e6', e * 0.11, 0.25, -0.16, [1, 1, 0.8], { glow: 0.5, vary: 0 });
        b.blob(0.028, '#1c1a1c', e * 0.1, 0.285, -0.185, [1, 1, 0.9], { vary: 0 });
      }
      b.mt = 5;
      for (const e of [-1, 1]) rope(b, [e * 0.24, 0.06, 0.2], [e * 0.24, -0.1, -0.2], 0.0, 0.014);
    });
  },
  // ---- behind
  wing(b) {
    // an ironing board, still in its cover, on two crutches
    for (const e of [-1, 1]) {
      b.mt = 2;
      b.tube(
        [
          [e * 0.36, 0.4, -1.36],
          [e * 0.44, 1.05, -1.5],
          [e * 0.5, 1.66, -1.62]
        ],
        0.03,
        0.026,
        '#c29a63',
        { per: 4 }
      );
      b.beam([e * 0.36, 1.0, -1.5], [e * 0.54, 1.1, -1.52], 0.02, '#a8743c', { seg: 7 });
      b.mt = 5;
      b.blob(0.05, '#8a4a52', e * 0.5, 1.68, -1.62, [1.9, 0.8, 1]);
    }
    const f = (u, v) => {
      const t = u * 2 - 1,
        w = t > 0.45 ? Math.sqrt(Math.max(0, 1 - ((t - 0.45) / 0.56) ** 2)) * 0.9 + 0.1 : 1;
      return [t * 0.78, 1.74 + Math.sin(v * PI) * 0.02 - (v - 0.5) * 0.14 * 1, -1.62 - (v - 0.5) * 0.44 * w];
    };
    b.mt = 5;
    cloth(b, f, 26, 8, (u, v) => ((Math.floor(u * 13) + Math.floor(v * 4)) % 2 ? '#8fd0e0' : '#fff3dc'), {
      th: 0.028,
      under: '#b9b2a4'
    });
    b.mt = 7;
    // an old record screwed on at each end
    for (const e of [-1, 1])
      on(b, [e * 0.79, 1.74, -1.62], [0, PI / 2, 0], () => {
        b.mt = 7;
        b.cyl(0.235, 0.235, 0.016, '#2b282c', 0, 0, 0, [PI / 2, 0, 0], { seg: 40, vary: 0.03 });
        b.mt = 4;
        for (const f of [-1, 1]) {
          for (const q of [0.12, 0.16, 0.2]) b.add(new Ring(q, 0.003, 4, 36), '#5d5860', [0, 0, f * 0.009]);
          b.cyl(0.085, 0.085, 0.006, e > 0 ? '#e2702c' : '#3f9a94', 0, 0, f * 0.01, [PI / 2, 0, 0], { seg: 26 });
          bolt(b, 0, 0, f * 0.018, [PI / 2, 0, 0], 0.024);
        }
      });
  },
  flask(b) {
    // two fire extinguishers, pointed the wrong way
    for (const e of [-1, 1])
      on(b, [e * 0.52, 0.56, -1.3], [PI / 2 + 0.1, 0, 0], () => {
        b.mt = 7;
        b.cyl(0.125, 0.125, 0.56, '#d8322a', 0, -0.06, 0, [0, 0, 0], { seg: 28, vary: 0.05 });
        b.blob(0.125, '#d8322a', 0, 0.22, 0, [1, 0.75, 1], { rough: 0 });
        b.cyl(0.128, 0.128, 0.16, '#fff3dc', 0, -0.06, 0, [0, 0, 0], { seg: 28 });
        b.box(0.1, 0.06, 0.01, '#2b2724', 0, -0.06, -0.128);
        b.mt = 4;
        b.cyl(0.04, 0.05, 0.1, IRON, 0, -0.38, 0, [0, 0, 0], { seg: 14 });
        b.cyl(0.05, 0.125, 0.2, '#2f2d2f', 0, -0.5, 0, [PI, 0, 0], { seg: 24 });
        b.mt = 1;
        b.cyl(0.085, 0.085, 0.02, '#bff4ff', 0, -0.59, 0, [0, 0, 0], { seg: 20, glow: 0.9, vary: 0 });
        b.mt = 4;
        for (const y of [-0.24, 0.12]) b.add(new Ring(0.13, 0.015, 5, 26), GOLD, [0, y, 0], [PI / 2, 0, 0]);
      });
    b.mt = 2;
    board(b, [-0.6, 0.42, -1.28], [0.6, 0.42, -1.28], 0.14, 0.045, WOODS[2]);
    for (const e of [-1, 1]) tie(b, e * 0.52, 0.48, -1.28, 0.06);
  },
  // ---- on a stick
  kite(b) {
    b.mt = 2;
    b.tube(
      [
        [0.3, 0.45, -1.1],
        [0.32, 1.3, -1.16],
        [0.3, 1.95, -1.26]
      ],
      0.026,
      0.02,
      '#c8b08a',
      { per: 3 }
    );
    b.mt = 4;
    b.cyl(0.045, 0.045, 0.09, GOLD, 0.31, 1.5, -1.19, [0, 0, PI / 2], { seg: 16 });
  }
};
// the parts of it that move by themselves
export const MOVING = {
  kite(b) {
    // hangs from its string, which starts at 0,0,0 and runs back and up
    const top = [0, 1.32, -1.5];
    rope(b, [0, 0, 0], [0, 1.1, -1.4], 0.12, 0.007, '#f0e6cc', 10);
    on(b, top, [0.75, 0, 0], () => {
      const K = [
        [0, 0.52],
        [-0.38, 0.1],
        [0, -0.5],
        [0.38, 0.1]
      ];
      b.mt = 5;
      [
        ['#e2402c', 0, 1],
        ['#f6c33c', 1, 2],
        ['#3f9a94', 2, 3],
        ['#fff3dc', 3, 0]
      ].forEach(([c, p, q]) =>
        cloth(
          b,
          (u, v) => [
            (K[p][0] * (1 - u) + K[q][0] * u) * v,
            0.1 * (1 - v) + (K[p][1] * (1 - u) + K[q][1] * u) * v,
            Math.sin(v * PI) * 0.05
          ],
          5,
          5,
          c,
          { th: 0.007, sway: 0.02 }
        )
      );
      b.mt = 2;
      b.beam([0, 0.52, -0.012], [0, -0.5, -0.012], 0.01, '#c8b08a', { seg: 6 });
      b.beam([-0.38, 0.1, -0.012], [0.38, 0.1, -0.012], 0.01, '#c8b08a', { seg: 6 });
      b.mt = 1;
      for (const e of [-1, 1]) b.blob(0.035, '#2b2724', e * 0.1, 0.14, 0.05, [1, 1.3, 0.3], { vary: 0 });
    });
    const T = i => [Math.sin(i * 0.9) * 0.09, 0.97 - i * 0.07, -1.86 - i * 0.13];
    for (let i = 0; i < 7; i++) {
      b.mt = 5;
      b.beam(T(i), T(i + 1), 0.007, '#f0e6cc', { seg: 4 });
      if (i % 2)
        for (const e of [-1, 1])
          on(b, T(i), [0, 0, e * 1.2], () =>
            cloth(
              b,
              (u, v) => [(u - 0.5) * 0.12 * v, v * 0.13, 0],
              3,
              3,
              ['#e2402c', '#f6c33c', '#8fd0e0'][(i >> 1) % 3],
              { th: 0.006, sway: 0.05 }
            )
          );
    }
  },
  mill(b) {
    // one toy windmill, cut from a crisp bag, turning about z
    for (let i = 0; i < 6; i++)
      on(b, [0, 0, 0], [0, 0, (i / 6) * TAU], () => {
        b.mt = 7;
        cloth(
          b,
          (u, v) => [
            u * 0.27 * (1 - v * 0.35),
            v * 0.17 * (1 - u * 0.25) * Math.sin(Math.min(1, u * 1.4) * 1.57),
            0.02 + Math.sin(v * 2.6) * 0.075 * u
          ],
          5,
          5,
          ['#e2402c', '#f6c33c', '#3f9a94', '#fff3dc', '#8f5ac9', '#f28a1e'][i],
          { th: 0.006 }
        );
      });
    b.mt = 4;
    b.cyl(0.035, 0.035, 0.05, GOLD, 0, 0, 0.05, [PI / 2, 0, 0], { seg: 16 });
  },
  sticks(b) {
    for (const e of [-1, 1]) {
      b.mt = 2;
      b.tube(
        [
          [e * 0.46, 0.5, -1.0],
          [e * 0.54, 1.1, -1.06],
          [e * 0.6, 1.62, -1.1]
        ],
        0.022,
        0.016,
        e > 0 ? '#e2503c' : '#f3ead8',
        { per: 3 }
      );
      for (let i = 0; i < 5; i++)
        b.add(
          new Ring(0.022, 0.008, 4, 12),
          e > 0 ? '#f3ead8' : '#e2503c',
          [e * (0.49 + i * 0.022), 0.72 + i * 0.18, -1.025 - i * 0.015],
          [PI / 2, 0, 0]
        );
      b.mt = 4;
      b.cyl(0.016, 0.016, 0.1, IRON, e * 0.6, 1.62, -1.08, [PI / 2, 0, 0], { seg: 8 });
    }
  }
};
// ---- what each is like: speed, grip, hop, juice. Three is the juice kart
export const STATS = [
    ['speed', 'Speed'],
    ['grip', 'Grip'],
    ['hop', 'Hop'],
    ['juice', 'Juice']
  ],
  BODIES = {
    tub: {
      n: 'Bubble Trouble',
      suds: 1,
      add: tub,
      cost: 16,
      is: [2, 4, 2, 4],
      p: 'Somebody\u2019s bath, with the shower still on. Heavy and sure of itself: it holds the road, and it holds a lot of juice.',
      say: 'It floats. I think. Do not check.',
      wheels: null,
      seat: [0, 0.5, -0.34],
      sw: [0, 0.97, 0.2],
      lean: 0.6,
      rev: 0.8,
      fire: [0.55, 0.9, 1],
      lamp: [0.36, 0.72, 1.2],
      tail: [0.44, 0.38, -1.48],
      jug: [-0.16, 0.5, -1.4],
      at: {
        front: [0, 0.02, 0.24],
        tank: [0.1, -0.1, -0.1],
        back: [0, -0.02, -0.24],
        flag: [-0.04, 0, -0.16],
        horn: [0, 0.04, 0.05]
      }
    },
    trolley: {
      n: 'Never Returned',
      add: trolley,
      cost: 14,
      is: [4, 2, 4, 2],
      p: 'A shopping trolley that got away. Light, quick and high off the ground. In a bend it goes where it likes.',
      say: 'One wheel squeaks. I left it. It is how you know it is happy.',
      wheels: 'castor',
      seat: [0, 0.72, -0.4],
      sw: [0, 1.07, 0.16],
      track: [0.4, 0.68, 0.42, -0.66],
      // with anything bigger than its own wheels it needs something to put them on
      wide(b) {
        for (const z of [0.72, -0.66])
          pole(
            b,
            [
              [-0.6, 0.3, z],
              [0, 0.29, z + 0.01],
              [0.6, 0.3, z]
            ],
            0.042
          );
        for (const e of [-1, 1]) for (const z of [0.72, -0.64]) tie(b, e * 0.37, 0.28, z);
      },
      lean: 1.9,
      rev: 1.25,
      shake: 1,
      fire: [0.66, 1, 0.25],
      lamp: [0.38, 1.1, 1.1],
      tail: [0.36, 0.32, -1.34],
      jug: [0, 0.42, -1.2],
      at: {
        front: [0, 0.02, 0.08],
        tank: [0, -0.16, -0.02],
        back: [0, 0.02, -0.06],
        flag: [0.06, 0.1, -0.16],
        horn: [0.12, 0.2, 0.2],
        under: [0, 0, 0, 0.74]
      }
    },
    soap: {
      n: 'Don\u2019t Stop',
      add: soap,
      cost: 20,
      is: [5, 3, 1, 3],
      p: 'Seven flat tins, one funnel, and a road sign that lies. Nothing in Ripio is faster, and it would rather not leave the ground.',
      say: 'The brakes are more of a suggestion.',
      wheels: 'pram',
      seat: [0, 0.44, -0.36],
      sw: [0, 0.82, 0.1],
      track: [0.68, 1.12, 0.7, -0.84],
      lean: 0.5,
      rev: 1.1,
      fire: [1, 0.45, 0.2],
      lamp: [0.34, 0.72, 1.14],
      tail: [0.3, 0.34, -1.6],
      jug: [0, 0.44, -1.42],
      long: 1.9,
      at: {
        front: [0, -0.06, 0.6],
        tank: [0.06, -0.16, -0.16],
        back: [0, -0.06, -0.2],
        flag: [0.12, -0.1, 0.1],
        horn: [0.1, -0.1, 0.1],
        under: [0, 0, 0, 0.6]
      }
    },
    pickle: {
      n: 'Big Pickle',
      add: barrel,
      cost: 16,
      is: [2, 3, 5, 2],
      p: 'A pickle barrel on four mattress springs. Not quick, and it still smells, but nothing hops higher.',
      say: 'Vinegar keeps the rust off. Probably yours too.',
      wheels: null,
      seat: [0, 0.9, -0.3],
      sw: [0, 1.3, 0.14],
      lean: 1.5,
      rev: 0.9,
      fire: [0.7, 1, 0.3],
      lamp: [0.44, 0.62, 1.1],
      tail: [0.42, 0.37, -1.4],
      jug: [0, 0.53, -1.2],
      at: {
        front: [0, 0, 0.1],
        tank: [0.02, -0.06, 0.02],
        back: [0, 0, -0.06],
        flag: [0.06, 0.06, -0.06],
        horn: [0, 0.16, 0.1]
      }
    }
  },
  CRATE = {
    is: [3, 3, 3, 3],
    seat: [0, 0.46, -0.34],
    sw: [0, 0.8, 0.25],
    lean: 1,
    rev: 1,
    lamp: [0.46, 0.9, 1.08],
    tail: [0.4, 0.36, -1.4],
    jug: [0, 0.5, -1.1],
    at: {}
  },
  // what Ginger has put on the nose of the juice kart pushes the front part out
  NOSE = { kid: [0, -0.02, 0.2], cat: [0, -0.06, 0.16], fox: [0, 0, 0.86], gas: [0, 0, 0.28], wisp: [0, -0.06, 0.12] };
// slot, its name, and what goes there: [id, name, what it does, scrap, [speed, grip, hop, juice]].
// A part with no name here is an old one: it is sold as it always was, and gives without taking
export const SLOTS = [
  [
    'wheels',
    'Wheels',
    [
      ['tyres'],
      ['skates', 'Skate wheels', 'Small, orange and far too quick. They slide.', 12, [2, -1, 0, 0]],
      ['rings', 'Pool rings', 'Four of them, blown up by mouth. They bounce, and they drag.', 12, [-1, 0, 2, 0]]
    ]
  ],
  [
    'tank',
    'Juice',
    [
      ['mango'],
      ['kettle', 'Pressure cooker', 'Boils the juice before it goes in. Faster, and sooner empty.', 14, [3, 0, 0, -1]],
      [
        'soda',
        'Shaken soda',
        'Three bottles on their heads. Every push goes on and on, and the back end wanders.',
        14,
        [0, -1, 0, 2]
      ]
    ]
  ],
  [
    'front',
    'Front',
    [
      ['horn'],
      ['plough', 'Road sign plough', 'Presses the nose down and throws tyres out of the way.', 10, [0, 2, -1, 0]],
      ['cone', 'Toothy cone', 'Cuts the air. Bites the ground when you land.', 10, [2, 0, -1, 0]]
    ]
  ],
  [
    'back',
    'Back',
    [
      ['soup'],
      [
        'wing',
        'Ironing board',
        'A wing, if you believe in it. Holds you down in the bends and holds you back after them.',
        12,
        [-1, 2, 0, 0]
      ],
      ['flask', 'Fire extinguishers', 'Two of them, pointed the wrong way. Long pushes, heavy tail.', 12, [0, 0, -1, 4]]
    ]
  ],
  [
    'flag',
    'Flag or toy',
    [
      ['brolly'],
      [
        'kite',
        'A kite on a string',
        'It wants to go up and takes you along. Then it pulls sideways.',
        9,
        [0, -1, 3, 0]
      ],
      [
        'mills',
        'Two toy windmills',
        'They turn, and the jug fills quicker. They also catch the wind.',
        9,
        [-1, 0, 0, 2]
      ]
    ]
  ],
  ['under', 'Springs', [['springs']]]
];
export const PART = Object.fromEntries(
  SLOTS.flatMap(([s, , L]) => L.map(([id, n, how, cost, is]) => [id, { s, n, how, cost, is }]))
);
export const slotOf = id => PART[id]?.s;
// one step on a bar, as the road feels it
const STEP = [0.045, 0.1, 0.14, 0.17];
// what the old parts and Ginger's old touches were always worth
const OLD = {
  tyres: [1, 1.2, 1, 1],
  mango: [1.07, 1, 1, 1],
  soup: [1, 1, 1, 1.5],
  springs: [1, 1, 1.49, 1],
  brolly: [1, 1, 1.28, 1]
};
// body: one of BODIES, or anything else for the juice kart. L: what Ginger made of that one. parts: what is fitted
export function figures(body, L, parts) {
  const B = BODIES[body] || CRATE,
    d = [0, 0, 0, 0],
    old = [L.top || 1, L.grip || 1, L.air ? 1.14 : 1, L.push || 1];
  for (const id of parts) {
    PART[id]?.is?.forEach((v, i) => (d[i] += v));
    OLD[id]?.forEach((v, i) => (old[i] *= v));
  }
  // what the new things do to the drive, and apart from that the bars, which count the old ones too
  const k = B.is.map((v, i) => 1 + (cl(v + d[i], 0.5, 8) - 3) * STEP[i]);
  return { k, bars: k.map((v, i) => cl(3 + (v * old[i] - 1) / STEP[i], 0.4, 8)) };
}
export const bodyOf = id => BODIES[id] || CRATE;
// one thing in each place. Of two that are both on, the newer one wins
export const fitted = (G, own) => {
  const r = G.rip || {},
    off = G.off || [],
    F = {};
  for (const [s, , L] of SLOTS)
    for (const [id] of L)
      if (!off.includes(id) && ((r.gear || []).includes(id) || (r.rigs || []).includes(id) || own(id))) F[s] = id;
  return F;
};
// the pole the steering wheel stands on
export const column = (b, [x, y, z], y0) => {
  pole(
    b,
    [
      [x, y - 0.03, z],
      [x, (y + y0) / 2, z + 0.16],
      [x, y0, z + 0.34]
    ],
    0.034
  );
};
// what a part does, in so many words: +2 speed, -1 grip
export const deal = id => {
  const d = PART[id]?.is || (OLD[id] || []).map((v, i) => Math.round((v - 1) / STEP[i]));
  return d
    .map((v, i) => [v, STATS[i][0]])
    .filter(q => q[0])
    .sort((a, b) => b[0] - a[0])
    .map(([v, n]) => `${v > 0 ? '+' : '\u2212'}${Math.abs(v)} ${n}`)
    .join(', ');
};
