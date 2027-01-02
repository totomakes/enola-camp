// Where Ripio sleeps. A house made of two containers, tents sewn out of whatever was soft, a hammock, a tyre with a pillow in it. Built by the same hands as the rest of the yard, only slower: this is the part they have to lie in.
import * as THREE from 'three';
import { Ring } from './look.js';
import { YARD, corr, stairs, planksWall, tv, radioBox, win, pallet } from './yard.js';
import {
  V,
  TAU,
  on,
  board,
  rope,
  cloth,
  patch,
  paint,
  plate,
  tire,
  crateBox,
  drum,
  bottle,
  stormLamp,
  frondFern,
  ivy,
  planks,
  pail,
  made,
  pick,
  rr,
  slab,
  WOODS,
  TRUNK
} from './kit.js';
import { scrap } from './letters.js';
import { BULBS, WIRES } from './streets.js';
const TEAL = ['#5f9f90', '#548f84', '#69a898'],
  YEL = ['#c7a13c', '#b8912f', '#cfac4c'],
  RED = ['#a8442f', '#983a2a'],
  RUST = '#9a4f2c',
  MINT = '#cdeec9',
  BLUE = '#566b86',
  QUILT = ['#c8503a', '#e9d9b0', '#3f7f8a', '#d8a63a', '#7d9860', '#8a5a7c', '#e7b8a0', '#2f5f78'];
const lampBulb = (b, x, y, z, r = 0.055) => {
  b.mt = 8;
  b.cyl(r * 0.45, r * 0.5, r * 1.3, '#2f2a26', x, y + r * 1.5, z, [0, 0, 0], { seg: 8 });
  b.mt = 1;
  b.blob(r, '#ffd58a', x, y, z, [1, 1.25, 1], { glow: 9, vary: 0.04 });
};
// a mattress, a blanket folded once, a pillow
export const bed = (b, x, y, z, a, c = '#efe6d2', s = ['#c8503a', '#3f6f5a']) =>
  on(b, [x, y, z], a, () => {
    b.mt = 5;
    b.box(0.86, 0.16, 1.95, '#d9cfb8', 0, 0.08, 0, [0, 0, 0], { bevel: 0.06 });
    b.box(0.92, 0.1, 1.2, c, 0, 0.19, 0.36, [0, 0, 0], { bevel: 0.05 });
    for (const [i, u] of [-0.34, -0.27, 0.27, 0.34].entries())
      b.box(0.05, 0.012, 1.2, s[i % 2], u, 0.243, 0.36, [0, 0, 0], { vary: 0.04 });
    b.blob(0.24, '#f1e8d4', 0, 0.25, -0.68, [1.25, 0.42, 0.75], { rough: 0.2 });
  });
// the pink one. It plays whatever anybody brings home
export const turntable = (b, x, y, z, a, s = 1) =>
  on(b, [x, y, z], a, () => {
    b.mt = 7;
    b.box(0.78 * s, 0.2 * s, 0.56 * s, '#d98d8d', 0, 0.13 * s, 0, [0, 0, 0], { bevel: 0.03, vary: 0.05 });
    b.mt = 1;
    for (const q of [-1, 1]) {
      b.cyl(0.055 * s, 0.06 * s, 0.05 * s, '#efe3c6', q * 0.29 * s, 0.13 * s, 0.3 * s, [Math.PI / 2, 0, 0], {
        seg: 18
      });
    }
    for (let i = 0; i < 5; i++)
      b.box(0.016 * s, 0.085 * s, 0.012 * s, '#f3e9cf', (-0.13 + i * 0.065) * s, 0.145 * s, 0.284 * s);
    b.blob(0.01 * s, '#ff5a3a', -0.2 * s, 0.07 * s, 0.285 * s, [1, 1, 0.5], { glow: 6 });
    b.mt = 4;
    b.cyl(0.235 * s, 0.235 * s, 0.02 * s, '#8f8a82', -0.05 * s, 0.245 * s, 0, [0, 0, 0], { seg: 34 });
    b.beam([0.27 * s, 0.25 * s, -0.17 * s], [0.27 * s, 0.33 * s, -0.17 * s], 0.018 * s, '#c9c2b4', { seg: 10 });
    b.beam([0.27 * s, 0.32 * s, -0.17 * s], [0.13 * s, 0.29 * s, 0.08 * s], 0.008 * s, '#d9d2c4', { seg: 7 });
  });
export const disc = (b, r, c) => {
  b.mt = 1;
  b.cyl(r, r, 0.012, '#1f1c1d', 0, 0, 0, [0, 0, 0], { seg: 40, vary: 0.02 });
  for (const k of [0.55, 0.7, 0.85, 0.97])
    b.add(new Ring(r * k, 0.0016, 4, 40), '#3a3638', [0, 0.007, 0], [Math.PI / 2, 0, 0]);
  b.cyl(r * 0.36, r * 0.36, 0.015, c, 0, 0.001, 0, [0, 0, 0], { seg: 28 });
  b.cyl(r * 0.05, r * 0.05, 0.018, '#f3ead6', 0, 0.001, 0, [0, 0, 0], { seg: 10 });
};
const chair = (b, x, z, a, c, c2, y = 2.96) =>
  on(b, [x, y, z], a, () => {
    b.mt = 2;
    for (const p of [-0.24, 0.24]) {
      b.beam([p, 0, 0.24], [p * 0.95, 0.5, 0.22], 0.027, c, { seg: 7 });
      b.beam([p, 0, -0.24], [p * 1.02, 1.08, -0.3], 0.028, c, { seg: 7 });
      b.beam([p, 0.22, 0.23], [p, 0.24, -0.24], 0.016, c, { seg: 6 });
    }
    for (let i = 0; i < 3; i++)
      b.box(0.19, 0.035, 0.54, c2, -0.19 + i * 0.19, 0.52, 0, [0, 0, 0], { bevel: 0.008, vary: 0.08 });
    for (const y1 of [0.78, 0.98]) b.box(0.52, 0.13, 0.03, c2, 0, y1, -0.28, [-0.08, 0, 0], { bevel: 0.01 });
  });
// rebar, painted blue once, and wire that nobody has the heart to take down
const wireFence = (b, P, y) => {
  let last = null;
  for (const [i, [x, z]] of P.entries()) {
    const t = (b.R() - 0.5) * 0.08,
      h = 0.62 + b.R() * 0.2;
    b.mt = 4;
    b.beam([x, y, z], [x + t, y + h, z + t], 0.026, BLUE, { seg: 7, vary: 0.12 });
    b.box(0.13, 0.02, 0.13, '#3a3330', x, y + 0.01, z);
    if (last)
      for (const q of [0.3, 0.55]) {
        const a = [last[0], y + q, last[1]],
          c = [x, y + q + (b.R() - 0.5) * 0.05, z];
        rope(b, a, c, 0.035, 0.009, '#8c8378', 6);
        b.mt = 4;
        for (let k = 1; k < 4; k++) {
          const m = a.map((v, n) => v + ((c[n] - v) * k) / 4);
          b.beam([m[0] - 0.03, m[1] - 0.045, m[2] + 0.02], [m[0] + 0.03, m[1] + 0.01, m[2] - 0.02], 0.005, '#a59a8c', {
            seg: 4
          });
          b.beam([m[0] + 0.03, m[1] - 0.045, m[2]], [m[0] - 0.03, m[1] + 0.01, m[2]], 0.005, '#a59a8c', { seg: 4 });
        }
      }
    last = [x, z];
  }
};
const HB = []; // the bulbs over the deck, worked out once
{
  const A = [-0.3, 5.15, 1.5],
    B = [4, 5.35, 1.45],
    C = [4, 5.3, -1.45],
    D = [-0.3, 5.15, -1.5];
  for (const [p, q, s, n] of [
    [A, B, 0.5, 7],
    [D, C, 0.5, 7],
    [B, C, 0.28, 4]
  ])
    for (let i = 1; i <= n; i++) {
      const u = i / (n + 1);
      HB.push([
        p[0] + (q[0] - p[0]) * u,
        p[1] + (q[1] - p[1]) * u - s * 4 * u * (1 - u) - 0.1,
        p[2] + (q[2] - p[2]) * u
      ]);
    }
  HB.wires = [
    [A, B, 0.5],
    [D, C, 0.5],
    [B, C, 0.28]
  ];
}
const bloomMark = (b, x, y, s) => {
  b.mt = 1;
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * TAU + 0.4,
      P = [];
    for (let k = 0; k <= 10; k++) {
      const t = (k / 10) * TAU;
      P.push([
        x + (Math.cos(a) * (0.55 + 0.45 * Math.cos(t)) - Math.sin(a) * 0.3 * Math.sin(t)) * s,
        y + (Math.sin(a) * (0.55 + 0.45 * Math.cos(t)) + Math.cos(a) * 0.3 * Math.sin(t)) * s
      ]);
    }
    paint(b, P, 0.032, MINT, 0.055);
  }
  paint(
    b,
    Array.from({ length: 9 }, (_, k) => [
      x + Math.cos((k / 8) * TAU) * 0.14 * s,
      y + Math.sin((k / 8) * TAU) * 0.14 * s
    ]),
    0.03,
    MINT,
    0.055
  );
};

YARD['bunk-house'] = b => {
  const H = 2.9,
    T = 5.6;
  // ---- below: the yellow one, with a counter cut into it
  for (const [x0, x1, c] of [
    [-4, 2.5, YEL],
    [2.5, 4, RED]
  ]) {
    on(b, [0, 0, -1.6], Math.PI, () => corr(b, -x1, -x0, 0.1, H - 0.1, c, { sheet: 1.6, pitch: 0.28, deep: 0.05 }));
  }
  on(b, [-4, 0, 0], -Math.PI / 2, () =>
    corr(b, -1.55, 1.55, 0.1, H - 0.1, YEL, { sheet: 1.6, pitch: 0.28, deep: 0.05 })
  );
  on(b, [4, 0, 0], Math.PI / 2, () => corr(b, -1.55, 1.55, 0.1, H - 0.1, RED, { sheet: 1.6, pitch: 0.28, deep: 0.05 }));
  on(b, [0, 0, 1.6], 0, () => {
    corr(b, -4, -2.1, 0.1, H - 0.1, YEL, { sheet: 1, pitch: 0.28, deep: 0.05 });
    corr(b, 2.1, 2.5, 0.1, H - 0.1, YEL, { sheet: 1, pitch: 0.28, deep: 0.05 });
    corr(b, 2.55, 4, 0.1, H - 0.1, RED, { sheet: 1.6, pitch: 0.28, deep: 0.05 });
    corr(b, -2.1, 2.1, 0.1, 0.95, YEL, { sheet: 1.05, pitch: 0.28, deep: 0.05 });
    corr(b, -2.1, 2.1, 2.45, H - 0.1, YEL, { sheet: 1.05, pitch: 0.28, deep: 0.05 });
  });
  b.mt = 7;
  for (const x of [-4, 2.5, 4])
    for (const z of [-1.6, 1.6]) b.box(0.15, H, 0.15, x > 2.4 ? '#8c3626' : '#a98428', x, H / 2, z);
  for (const z of [-1.6, 1.6])
    for (const y of [0.08, H - 0.06]) b.box(8.1, 0.14, 0.13, y > 1 ? '#a98428' : '#8a6a2a', 0, y, z);
  for (const x of [-4, 4])
    for (const y of [0.08, H - 0.06]) b.box(0.13, 0.14, 3.2, x > 0 ? '#8c3626' : '#a98428', x, y, 0);
  b.mt = 2;
  b.box(0.1, 1.6, 0.14, '#7a5c3c', -2.1, 1.7, 1.62);
  b.box(0.1, 1.6, 0.14, '#7a5c3c', 2.1, 1.7, 1.62);
  b.box(4.3, 0.09, 0.14, '#7a5c3c', 0, 2.47, 1.62);
  b.box(4.6, 0.08, 0.62, '#b08a58', 0, 0.97, 1.72, [0, 0, 0], { bevel: 0.015 });
  // the back wall of the counter: painted boards, tools, a shelf, and the black cat that watches the till
  b.mt = 2;
  for (let i = 0; i < 7; i++)
    board(
      b,
      [-2.05, 0.62 + i * 0.28, -0.3],
      [2.05, 0.62 + i * 0.28 + (i % 2) * 0.01, -0.3],
      0.265,
      0.04,
      i % 3 === 1 ? '#5f8f7e' : pick(b, ['#8a6a48', '#77583b', '#9b7a54'])
    );
  for (const q of [-1, 1]) planksWallAt(b, q * 2.08);
  slab(b, -2.1, 2.1, 0.04, 0.1, -0.3, 1.6, '#5b4632');
  slab(b, -2.1, 2.1, 2.5, 2.56, -0.3, 1.6, '#4a3a2b');
  b.box(3.9, 0.08, 0.74, '#a17e54', 0, 0.98, 0.1, [0, 0, 0], { bevel: 0.015 });
  for (const x of [-1.85, 1.85]) b.box(0.1, 0.95, 0.6, '#6d5239', x, 0.5, 0.1);
  board(b, [0.75, 1.98, -0.15], [2, 1.98, -0.15], 0.26, 0.04, '#8a6a48');
  on(b, [-0.55, 2.08, -0.2], [-0.1, 0, 0], () => {
    b.mt = 7;
    b.blob(0.2, '#242126', 0, 0, 0, [1, 1.05, 0.5], { rough: 0.05 });
    for (const q of [-1, 1]) {
      b.add(new THREE.ConeGeometry(0.08, 0.24, 10), '#242126', [q * 0.13, 0.21, 0], [0, 0, -q * 0.22]);
      b.mt = 1;
      b.blob(0.045, '#9df0b0', q * 0.08, 0.015, 0.088, [1.25, 0.55, 0.5], { glow: 4 });
      b.mt = 7;
    }
  });
  tv(b, 1.45, 1.02, 0.05, 0.78, -0.12, { col: '#9a4f34', lit: 1 });
  on(b, [1.45, 1.63, 0.05], 0.2, () => {
    b.mt = 7;
    b.blob(0.24, '#77713f', 0, 0.02, 0, [1.1, 0.72, 1.2], { rough: 0.04 });
    b.box(0.02, 0.1, 0.18, '#3a352c', 0.2, 0.05, 0.03);
    b.mt = 1;
    b.cyl(0.05, 0.05, 0.012, '#f2c84a', 0.16, 0.1, 0.17, [1.1, 0.6, 0], { seg: 16, glow: 0.2 });
  });
  radioBox(b, 0.5, 1.02, 0.12, -0.1);
  b.mt = 2;
  on(b, [-0.35, 1.02, 0.1], 0.3, () => {
    b.box(0.2, 0.22, 0.2, '#d0a04e', 0, 0.11, 0);
    for (const q of [-1, 1]) b.box(0.18, 0.02, 0.26, '#b9853a', q * 0.065, 0.255, 0, [0, 0, -q * 0.75]);
    b.mt = 1;
    b.cyl(0.035, 0.035, 0.01, '#2a211a', 0, 0.13, 0.102, [Math.PI / 2, 0, 0], { seg: 14 });
  });
  crateBox(b, 0.34, -1.1, 1.02, 0.05, 0.2);
  b.mt = 1;
  b.cyl(0.1, 0.1, 0.12, '#6f8a90', -0.02, 1.1, 0.2, [Math.PI / 2, 0, 0.2], { seg: 18 });
  b.mt = 4;
  for (let i = 0; i < 8; i++) {
    const x = -1.85 + i * 0.16,
      l = 0.16 + ((i * 7) % 5) * 0.03;
    b.box(0.02, l, 0.015, pick(b, ['#c9c2b4', '#a59a8c', '#8f887c']), x, 1.72, -0.26);
    b.mt = 1;
    b.cyl(0.022, 0.022, 0.1, ['#c8402f', '#d8a62e', '#3f7f8a'][i % 3], x, 1.72 + l / 2 + 0.03, -0.26, [0, 0, 0], {
      seg: 8
    });
    b.mt = 4;
  }
  for (let i = 0; i < 5; i++) {
    b.mt = 1;
    b.cyl(
      0.05,
      0.05,
      0.15,
      ['#e8a33a', '#c8402f', '#d8d0be', '#3f7f8a', '#e7b84a'][i],
      0.9 + i * 0.2,
      2.08,
      -0.13,
      [0, 0, 0],
      { seg: 14 }
    );
  }
  for (let i = 0; i < 3; i++) {
    b.mt = 4;
    b.cyl(0.04, 0.04, 0.13, '#8a6ab0', 0.55 + i * 0.11, 1.08, 1.7, [0, 0, 0], { seg: 14, glow: 0.15 });
  }
  b.mt = 8;
  b.beam([0.2, 2.5, 0.3], [0.2, 2.22, 0.3], 0.008, '#2b2624', { seg: 5 });
  lampBulb(b, 0.2, 2.1, 0.3, 0.07);
  // sheet of sailcloth over the counter, and the name of the place, in letters only they can read
  cloth(
    b,
    (u, v) => [-2.7 + 5.4 * u, 2.86 - 0.5 * v - 0.06 * Math.sin(u * 15) * v, 1.66 + 1.15 * v],
    18,
    5,
    '#d8c99c',
    { th: 0.014, sway: 0.02, under: '#a99a72' }
  );
  b.mt = 2;
  for (const x of [-2.6, 2.6])
    b.tube(
      [
        [x, 0, 2.78],
        [x + 0.03, 1.2, 2.8],
        [x, 2.42, 2.78]
      ],
      0.05,
      0.04,
      TRUNK,
      { per: 3 }
    );
  on(b, [0, 2.62, 2.9], [-0.05, 0, 0], () => {
    b.mt = 2;
    b.box(3.9, 0.4, 0.04, '#c9b06a', 0, 0, 0, [0, 0, 0.01]);
    b.mt = 1;
    let x = -1.75;
    for (let i = 0; i < 11; i++) {
      const z = 0.03,
        g = [
          [
            [0, 0.12],
            [0.2, -0.12],
            [0.2, 0.12],
            [0, -0.12],
            [0, 0.12]
          ],
          [
            [0, 0.12],
            [0.2, 0.12],
            [0, -0.12],
            [0.2, -0.12]
          ],
          [
            [0, 0.12],
            [0.1, 0],
            [0, -0.12],
            [0.2, 0.12],
            [0.2, -0.12]
          ],
          [
            [0.1, 0.12],
            [0.1, -0.12]
          ],
          [
            [0, -0.12],
            [0, 0.12],
            [0.2, 0],
            [0, -0.02]
          ]
        ][(i * 3) % 5];
      paint(
        b,
        g.map(([p, q]) => [x + p, q]),
        0.017,
        '#2b2420',
        z
      );
      x += 0.32;
    }
  });
  // on the ground in front
  for (const [x, w] of [
    [-1.3, 1.2],
    [1.1, 1.5]
  ]) {
    b.mt = 2;
    for (let i = 0; i < 3; i++) b.box(w, 0.13, 0.04, WOODS[i], x, 0.1 + i * 0.145, 2.32);
    for (let i = 0; i < 2; i++) b.box(0.04, 0.42, 0.4, WOODS[i], x + ((i ? 1 : -1) * w) / 2, 0.24, 2.12);
    b.mt = 9;
    b.box(w - 0.06, 0.06, 0.4, '#3b2d22', x, 0.4, 2.12);
    for (let i = 0; i < 3; i++)
      frondFern(b, x - w * 0.32 + i * w * 0.32, 0.42, 2.12, b.far ? 5 : 10, 0.5, '#4f7d3c', '#7da04a');
  }
  tire(b, -3.1, 0.15, 2.2, [Math.PI / 2, 0, 0], 0.46);
  tire(b, -3.06, 0.4, 2.17, [Math.PI / 2, 0, 0.4], 0.44);
  drum(b, 0.42, 1.15, 3.3, 0, 2.3, '#3f6f8a');
  drum(b, 0.42, 1.25, 4.25, 0, 2.05, '#d0a132', [0, 0.4, 0]);
  b.mt = 4;
  for (const x of [2.8, 3.1, 3.72]) b.cyl(0.028, 0.028, 2.6, '#7d6a5c', x, 1.4, 1.72, [0, 0, 0], { seg: 8 });
  ivy(b, -3.1, 2.75, 1.68, 1.5, 1.4, 'x', { out: 1 });
  // ---- above: the green one. This is the bedroom
  const R0 = -4,
    R1 = -0.3;
  on(b, [0, 0, 1.55], 0, () => {
    corr(b, R0, R1, H, T, TEAL, { sheet: 1.25, pitch: 0.28, deep: 0.05 });
    win(b, -3, H + 1.5, 0.7, 0.95, '#3d6f66', 0.9);
    bloomMark(b, -1.45, H + 1.5, 0.8);
  });
  on(b, [0, 0, -1.55], Math.PI, () => corr(b, -R1, -R0, H, T, TEAL, { sheet: 1.25, pitch: 0.28, deep: 0.05 }));
  on(b, [R0, 0, 0], -Math.PI / 2, () => corr(b, -1.5, 1.5, H, T, TEAL, { sheet: 1.5, pitch: 0.28, deep: 0.05 }));
  on(b, [R1, 0, 0], Math.PI / 2, () => {
    corr(b, -1.5, -0.25, H, T, TEAL, { sheet: 1.3, pitch: 0.28, deep: 0.05 });
    corr(b, 0.85, 1.5, H, T, TEAL, { sheet: 1, pitch: 0.28, deep: 0.05 });
    corr(b, -0.25, 0.85, H + 2.05, T, TEAL, { sheet: 1.1, pitch: 0.28, deep: 0.05 });
    b.mt = 7;
    for (const x of [-0.25, 0.85]) b.box(0.08, 2.1, 0.1, '#3d7a70', x, H + 1.05, 0.02);
    b.box(1.2, 0.09, 0.1, '#3d7a70', 0.3, H + 2.1, 0.02);
    bloomMark(b, -0.9, H + 1.75, 0.52);
    b.mt = 3;
    for (let r = 0; r < 5; r++)
      for (let c = 0; c < 4; c++) {
        const x = -1.3 + c * 0.2 + (r % 2) * 0.1,
          y = H + 0.45 + r * 0.1;
        if (Math.hypot(x + 0.95, (y - H - 0.65) * 1.2) < 0.36)
          b.box(0.185, 0.085, 0.05, pick(b, ['#a5543c', '#b8644a', '#944732']), x, y, 0.04, [0, 0, 0], { vary: 0.12 });
      }
  });
  b.mt = 7;
  for (const x of [R0, R1]) for (const z of [-1.55, 1.55]) b.box(0.13, T - H, 0.13, '#3d7a70', x, (H + T) / 2, z);
  for (const y of [H + 0.05, T - 0.03]) {
    for (const z of [-1.55, 1.55]) b.box(R1 - R0, 0.12, 0.11, '#3d7a70', (R0 + R1) / 2, y, z);
    for (const x of [R0, R1]) if (x < -1 || y > H + 1) b.box(0.11, 0.12, 3.1, '#3d7a70', x, y, 0);
  }
  b.box(R1 - R0, 0.05, 3.1, '#6f8f84', (R0 + R1) / 2, T, 0);
  b.mt = 4;
  for (let i = 0; i < 5; i++)
    b.box(
      0.75,
      0.018,
      1 + b.R() * 0.5,
      RUST,
      R0 + 0.5 + i * 0.72,
      T + 0.05,
      0.95 + b.R() * 0.2,
      [0.1 + b.R() * 0.22, rr(b, -0.1, 0.1), 0],
      { vary: 0.14 }
    );
  b.box(0.8, 0.5, 0.7, '#8f9a92', -2.7, T + 0.28, -0.5, [0, 0.2, 0], { bevel: 0.03 });
  b.cyl(0.13, 0.17, 0.5, '#4c4744', -1.7, T + 0.3, -0.6, [0, 0, 0], { seg: 16 });
  b.box(1.3, 0.04, 0.8, '#3a5560', -1.1, T + 0.25, 0.2, [0.35, 0, 0]);
  planks(b, R0 + 0.1, R1 - 0.05, -1.45, 1.45, H + 0.02, ['#8a6a48', '#77583b', '#93714c'], {
    w: 0.3,
    grain: 1,
    rag: 0
  });
  pallet2(b, -2.6, H + 0.05, -0.95);
  bed(b, -2.6, H + 0.24, -0.95, Math.PI / 2);
  b.mt = 2;
  board(b, [-3.6, H + 1.35, -1.38], [-1.9, H + 1.35, -1.38], 0.26, 0.045, '#7a5c3c');
  for (let i = 0; i < 6; i++) {
    b.mt = 5;
    b.box(0.055, 0.28 + (i % 3) * 0.03, 0.19, QUILT[i], -3.45 + i * 0.07, H + 1.52, -1.37, [0, 0, i === 5 ? -0.2 : 0], {
      vary: 0.05
    });
  }
  stormLamp(b, -2.5, H + 1.72, -1.34, 0.9, 5);
  b.mt = 1;
  b.cyl(0.06, 0.055, 0.12, '#efe9da', -2.16, H + 1.44, -1.36, [0, 0, 0], { seg: 18 });
  b.mt = 5;
  on(b, [-1.25, H + 1.75, -1.42], 0, () => {
    cloth(b, (u, v) => [(u - 0.5) * (0.5 + 0.22 * v), -0.95 * v, 0.05 + 0.06 * Math.sin(u * 9) * v], 8, 6, '#b8863a', {
      th: 0.03
    });
    for (const q of [-1, 1]) b.beam([q * 0.24, -0.06, 0.05], [q * 0.36, -0.72, 0.08], 0.065, '#b07f35', { seg: 9 });
  });
  crateBox(b, 0.5, -3.55, H + 0.03, 0.9, 0.2);
  b.mt = 5;
  b.box(0.34, 0.05, 0.24, '#3f5f4a', -1.3, H + 0.32, -0.9, [0, 0.3, 0]);
  // ---- the deck
  planks(b, R1 + 0.03, 4.05, -1.55, 1.55, H + 0.02, ['#6f5439', '#7d6044', '#62492f'], { w: 0.2, grain: 2, rag: 0.06 });
  wireFence(
    b,
    [
      [0.1, 1.5],
      [0.85, 1.52],
      [1.6, 1.5],
      [2.4, 1.52],
      [3.2, 1.5],
      [3.95, 1.5],
      [3.98, 0.95]
    ],
    H + 0.05
  );
  wireFence(
    b,
    [
      [0.1, -1.5],
      [1, -1.52],
      [2, -1.5],
      [3, -1.52],
      [3.95, -1.5],
      [3.98, -0.75]
    ],
    H + 0.05
  );
  chair(b, 0.75, 0.85, 0.5, '#6d4a2c', '#8a6038');
  chair(b, 1.95, -0.35, -0.9, '#e6dcc2', '#dca64e');
  b.mt = 4;
  b.cyl(0.045, 0.045, 0.15, '#a884c8', 1.95, H + 0.67, -0.35, [0, 0, 0], { seg: 16, glow: 0.1 });
  b.mt = 7;
  b.add(
    new THREE.LatheGeometry(
      [
        [0.02, 0],
        [0.2, 0],
        [0.3, 0.38],
        [0.33, 0.4],
        [0.33, 0.46],
        [0.27, 0.46]
      ].map(p => new THREE.Vector2(...p)),
      24
    ),
    '#b8623a',
    [0.3, H + 0.05, 1.0]
  );
  for (let i = 0; i < 9; i++) {
    const a = i * 2.4,
      r = 0.1 + (i % 3) * 0.07;
    frondFern(
      b,
      0.3 + Math.cos(a) * r,
      H + 0.5 + (i % 4) * 0.22,
      1.0 + Math.sin(a) * r,
      b.far ? 3 : 7,
      0.36,
      '#3f6f34',
      '#6f9a44'
    );
  }
  b.mt = 4;
  for (const [x, z, a, l] of [
    [2.7, -1.05, 0.5, 1],
    [2.95, -0.95, -0.5, 0.8]
  ])
    cloth(
      b,
      (u, v) => [
        x + (u - 0.5) * l,
        H + 0.08 + 0.5 * Math.pow(v, 1.6) + 0.07 * Math.sin(u * 8),
        z + (v - 0.5) * 0.6 + a * (u - 0.5) * 0.4
      ],
      7,
      5,
      '#b0562a',
      { th: 0.012 }
    );
  on(b, [3.45, H + 0.05, -0.85], 0.15, () => {
    b.mt = 7;
    for (const x of [-0.28, 0.28]) for (const z of [-0.17, 0.17]) b.box(0.03, 0.55, 0.03, '#7cc0ae', x, 0.28, z);
    for (const y of [0.02, 0.55]) {
      for (const z of [-0.17, 0.17]) b.box(0.6, 0.03, 0.03, '#7cc0ae', 0, y, z);
      for (const x of [-0.28, 0.28]) b.box(0.03, 0.03, 0.36, '#7cc0ae', x, y, 0);
    }
    b.mt = 1.1;
    b.box(0.54, 0.5, 0.3, '#9fc8c0', 0, 0.29, 0, [0, 0, 0], { glow: 0.08 });
  });
  on(b, [3.15, H + 0.05, 1.0], -0.1, () => {
    b.mt = 5;
    for (const z of [-0.23, 0.23])
      b.box(0.8, 0.46, 0.025, '#b98d55', 0, 0.23, z, [z > 0 ? -0.03 : 0.03, 0, 0], { vary: 0.05 });
    for (const x of [-0.4, 0.4]) b.box(0.025, 0.46, 0.46, x < 0 ? '#d6ab2c' : '#b98d55', x, 0.23, 0);
    b.box(0.025, 0.34, 0.44, '#c79b62', 0.5, 0.58, 0, [0, 0, -0.5]);
    for (let i = 0; i < 15; i++)
      b.box(
        0.016,
        0.42,
        0.42,
        pick(b, ['#efe6d2', '#c8503a', '#2b2624', '#8a5a7c', '#d9cdb4', '#3f6f7a']),
        -0.3 + i * 0.043,
        0.3,
        0,
        [0, 0, -0.12 - 0.01 * i],
        { vary: 0.04 }
      );
    b.box(0.32, 0.2, 0.24, '#c99a2e', -0.18, 0.6, 0.02, [0, 0.1, 0], { bevel: 0.01 });
    b.box(0.34, 0.06, 0.26, '#b9c8a4', -0.18, 0.71, 0.02, [0, 0.1, 0], { bevel: 0.01 });
  });
  on(b, [2.1, H + 0.05, 1.12], 0.06, () => {
    b.mt = 5;
    b.box(0.8, 0.24, 0.5, '#5f9fa0', 0, 0.13, 0, [0, 0, 0], { bevel: 0.012 });
    b.box(0.84, 0.07, 0.54, '#8fcaca', 0, 0.27, 0, [0, 0, 0], { bevel: 0.012 });
    b.mt = 1;
    b.tube(
      [
        [-0.17, 0.31, 0.02],
        [-0.06, 0.312, -0.09],
        [0.02, 0.312, -0.02],
        [0.18, 0.31, 0.1]
      ],
      0.022,
      0.018,
      '#f4ecd8',
      { per: 3 }
    );
  });
  turntable(b, 1.35, H + 0.05, 1.05, -0.35, 1);
  // poles, bulbs, the flag, and a wire to somebody's power
  b.mt = 4;
  for (const [x, z] of [
    [4, 1.45],
    [4, -1.45]
  ])
    b.beam([x, H, z], [x + 0.04, 5.45, z], 0.035, '#6d6258', { seg: 8 });
  b.beam([4.02, 5.4, 1.45], [4.05, 6.2, 1.45], 0.025, '#6d6258', { seg: 7 });
  cloth(
    b,
    (u, v) => [4.06 + 0.85 * u, 6.18 - 0.06 * u - (0.44 - 0.4 * u) * v, 1.45 + 0.09 * Math.sin(u * 6)],
    9,
    4,
    '#d8742c',
    { th: 0.01, sway: 0.12 }
  );
  on(b, [4.12, 5.89, 1.5], 0, () => scrap(b, 'RIPIO', 0.02, 0, 0.13, { z: 0.06, seed: 4, cols: ['#3a241a'], t: 0.1 }));
  for (const [p, q, s] of HB.wires) rope(b, p, q, s, 0.014, '#2b2624', 12);
  for (const p of HB) lampBulb(b, ...p, 0.052);
  b.mt = 2;
  b.cyl(0.11, 0.15, 9.4, '#6a5440', -2, 4.7, -1.95, [0, 0, 0.015], { seg: 12 });
  for (const y of [7.9, 8.6]) b.box(1.5, 0.12, 0.12, '#5d4936', -2.05, y, -1.95, [0, 0.2, 0.03]);
  b.mt = 1;
  for (const y of [7.9, 8.6])
    for (const q of [-0.6, -0.25, 0.25, 0.6])
      b.cyl(0.03, 0.045, 0.13, '#7aa6a0', -2.05 + q, y + 0.12, -1.95 - q * 0.2, [0, 0, 0], { seg: 9 });
  b.mt = 4;
  b.cyl(0.17, 0.17, 0.5, '#8a7a4a', -1.7, 7.2, -1.8, [0, 0, 0], { seg: 16 });
  b.add(
    new THREE.SphereGeometry(0.55, 22, 8, 0, TAU, 0, 0.95),
    '#8f8a80',
    [-2.05, 9.25, -1.55],
    [1.15, 0, 0],
    [1, 0.8, 1]
  );
  b.beam([-2.05, 9.2, -1.6], [-2.05, 9.35, -1.05], 0.018, '#57524c', { seg: 6 });
  rope(b, [-2.5, 8.6, -1.9], [-3.6, T, -1.3], 0.3, 0.014, '#2b2624', 8);
  // the way up
  stairs(b, 7.9, 4.05, 0, H + 0.05, -0.05, 1.35);
  on(b, [7.95, 0, -0.05], 0, () => {
    b.mt = 5;
    b.box(0.5, 0.03, 0.9, '#8a3f38', 0.32, 0.05, 0);
  });
  // what stops you, and what does not
  b.solid(8.1, H, 3.2, 0, -1, 0);
  b.solid(5.4, 1.1, 0.6, 0, -1, 1.9);
  const y0 = H - 0.05;
  b.solid(R1 - R0, T, 0.14, (R0 + R1) / 2, y0, 1.55);
  b.solid(R1 - R0, T, 0.14, (R0 + R1) / 2, y0, -1.55);
  b.solid(0.14, T, 3.1, R0, y0, 0);
  b.solid(0.14, T, 0.7, R1, y0, -1.2);
  b.solid(0.14, T, 1.25, R1, y0, 0.9);
  b.rail([0.0, H, 1.52], [4, H, 1.52], 0.95);
  b.rail([0.0, H, -1.52], [4, H, -1.52], 0.95);
  b.rail([4, H, 1.52], [4, H, 0.72], 0.95);
  b.rail([4, H, -1.52], [4, H, -0.8], 0.95);
};
const planksWallAt = (b, x) => {
  b.mt = 2;
  for (let i = 0; i < 6; i++)
    b.box(0.04, 2.35, 0.3, pick(b, ['#8a6a48', '#77583b', '#6d5239']), x, 1.28, -0.14 + i * 0.31, [0, 0, 0], {
      vary: 0.07
    });
};
const pallet2 = (b, x, y, z) => on(b, [x, y, z], 0, () => pallet(b, 0, 1.45));

// ---- tents
// a tent of old quilts over a pole, one flap tied back. s: how wide, which colours
const ridge = (b, w, h, l, cols, o = {}) => {
  const f = q => (u, v) => {
    const k = Math.pow(Math.max(0, v), 1.12);
    return [
      q * w * k * (1 + 0.03 * Math.sin(u * 11)),
      h * (1 - v) - 0.11 * Math.sin(u * Math.PI) * (1 - v * 0.6) + 0.035 * Math.sin(v * 7 + u * 5),
      (u - 0.5) * l
    ];
  };
  for (const q of [-1, 1]) {
    cloth(b, f(q), 14, 9, cols[0], { th: 0.018, sway: 0.012, under: '#8f8064' });
    const U = 7,
      N = 4;
    for (let i = 0; i < U; i++)
      for (let j = 0; j < N; j++) {
        const c = cols[(i * 3 + j * 5 + (q > 0 ? 2 : 0)) % cols.length],
          e = 0.008;
        b.mt = 5;
        patch(b, f(q), i / U + e, (i + 1) / U - e, j / N + e, (j + 1) / N - e, c, q);
      }
  }
  b.mt = 2;
  for (const z of [-l / 2 - 0.05, l / 2 + 0.05])
    for (const q of [-1, 1])
      b.tube(
        [
          [q * 0.78, 0, z],
          [q * 0.3, h * 0.64, z],
          [-q * 0.16, h + 0.22, z]
        ],
        0.038,
        0.03,
        TRUNK,
        { per: 3 }
      );
  b.beam([0, h - 0.01, -l / 2 - 0.2], [0, h - 0.01, l / 2 + 0.2], 0.035, '#7a5c3c', { seg: 8 });
  for (const q of [-1, 1])
    for (const z of [-l / 2, 0, l / 2]) {
      rope(b, [q * w * 0.96, 0.12, z], [q * (w + 0.5), 0.02, z * 1.1], 0.01, 0.012);
      b.beam([q * (w + 0.5), -0.05, z * 1.1], [q * (w + 0.58), 0.16, z * 1.1], 0.018, '#c9c2b4', { seg: 6 });
    }
  // the back is shut; the front hangs open
  cloth(
    b,
    (u, v) => {
      const k = u * 2 - 1;
      return [k * w * v * 0.98, h * (1 - v) - 0.05, -l / 2 + 0.04 + 0.04 * Math.sin(u * 9) * v];
    },
    10,
    7,
    cols[2],
    { th: 0.014 }
  );
  for (const q of [-1, 1])
    cloth(
      b,
      (u, v) => [q * (w * v * (1 - 0.34 * u) + 0.02), h * (1 - v) - 0.06, l / 2 + 0.05 + 0.2 * u * v],
      5,
      7,
      cols[1],
      { th: 0.014, sway: 0.03 }
    );
};
YARD['tent-quilt'] = b => {
  ridge(b, 1.5, 2.15, 3, QUILT);
  b.mt = 5;
  b.box(2.2, 0.03, 2.7, '#7a4a3a', 0, 0.03, 0.05);
  bed(b, -0.42, 0.04, -0.2, 0, '#3f7f8a', ['#efe6d2', '#d8a63a']);
  bed(b, 0.58, 0.04, -0.25, 0.06, '#c8503a', ['#efe6d2', '#2f5f78']);
  b.mt = 8;
  b.beam([0, 2.05, 0.55], [0, 1.72, 0.55], 0.008, '#2b2624', { seg: 5 });
  stormLamp(b, 0, 1.78, 0.55, 0.85, 5);
  for (const [x, a] of [
    [0.95, 0.3],
    [1.22, 0.1]
  ])
    on(b, [x, 0, 1.95], a, () => {
      b.mt = 8;
      b.blob(0.09, '#c8402f', 0, 0.07, 0.05, [0.9, 0.8, 1.5], { rough: 0.04 });
      b.cyl(0.075, 0.08, 0.24, '#c8402f', 0, 0.19, -0.03, [0, 0, 0], { seg: 14 });
    });
  b.solid(0.3, 1.2, 3, -1.25, -1, 0);
  b.solid(0.3, 1.2, 3, 1.25, -1, 0);
  b.solid(2.4, 1.4, 0.25, 0, -1, -1.45);
};
// half a parachute, tied to a pole in the middle
YARD['tent-chute'] = b => {
  const h = 2.7,
    r = 2.05,
    C = ['#e8ddc2', '#d8742c', '#e8ddc2', '#3f7f8a'];
  b.mt = 2;
  b.cyl(0.05, 0.07, h + 0.2, TRUNK, 0, h / 2, 0, [0, 0, 0.01], { seg: 10 });
  const n = 12;
  for (let i = 0; i < n; i++) {
    const a0 = (i / n) * TAU + 0.42,
      a1 = ((i + 1) / n) * TAU + 0.42,
      mid = Math.atan2(Math.sin((a0 + a1) / 2), Math.cos((a0 + a1) / 2));
    if (Math.abs(mid - Math.PI / 2) < 0.5) continue;
    cloth(
      b,
      (u, v) => {
        const a = a0 + (a1 - a0) * u,
          k = Math.pow(v, 0.62),
          sag = 0.1 * Math.sin(u * Math.PI) * Math.sin(v * Math.PI);
        return [
          Math.cos(a) * r * k * (1 - sag),
          h * (1 - Math.pow(v, 1.5)) - sag * 0.6 + 0.02,
          Math.sin(a) * r * k * (1 - sag)
        ];
      },
      4,
      9,
      C[i % 4],
      { th: 0.012, sway: 0.015, under: '#b5a98c' }
    );
    b.mt = 5;
    rope(
      b,
      [Math.cos(a0) * r, 0.05, Math.sin(a0) * r],
      [Math.cos(a0) * (r + 0.5), 0.0, Math.sin(a0) * (r + 0.5)],
      0.01,
      0.012
    );
    b.mt = 4;
    b.beam(
      [Math.cos(a0) * (r + 0.5), -0.05, Math.sin(a0) * (r + 0.5)],
      [Math.cos(a0) * (r + 0.58), 0.15, Math.sin(a0) * (r + 0.58)],
      0.017,
      '#c9c2b4',
      { seg: 6 }
    );
  }
  b.mt = 5;
  b.cyl(1.5, 1.5, 0.03, '#4f6a5c', 0, 0.025, 0, [0, 0, 0], { seg: 28 });
  on(b, [-0.72, 0.03, -0.5], 0.7, () => {
    tire(b, 0, 0.17, 0, [Math.PI / 2, 0, 0], 0.66);
    b.mt = 5;
    b.blob(0.52, '#d9cfb8', 0, 0.2, 0, [1, 0.32, 1], { rough: 0.12 });
    b.blob(0.4, '#8a5a7c', 0.06, 0.32, 0.1, [1.05, 0.3, 0.9], { rough: 0.25 });
    b.blob(0.18, '#f1e8d4', -0.2, 0.4, -0.2, [1.2, 0.5, 0.8]);
  });
  bed(b, 0.72, 0.03, -0.35, -0.5, '#7d9860', ['#efe6d2', '#c8503a']);
  stormLamp(b, 0.16, 2.05, 0.1, 0.9, 5);
  crateBox(b, 0.42, 0.15, 0.03, -1.05, 0.3);
  b.mt = 1;
  b.cyl(0.06, 0.055, 0.11, '#efe9da', 0.12, 0.51, -1.02, [0, 0, 0], { seg: 16 });
  b.post(0.12, 2.6);
  for (let i = 0; i < n; i++) {
    const a = ((i + 0.5) / n) * TAU + 0.42,
      m = Math.atan2(Math.sin(a), Math.cos(a));
    if (Math.abs(m - Math.PI / 2) > 0.55) b.post(0.32, 1.1, Math.cos(a) * 1.75, Math.sin(a) * 1.75);
  }
};
// a blue tarpaulin off a lorry, one side up on two oars
YARD['tent-tarp'] = b => {
  const f = (u, v) => [
    (u - 0.5) * 3.1,
    2.15 - 2.05 * v - 0.16 * Math.sin(u * Math.PI) * Math.sin(v * Math.PI) + 0.03 * Math.sin(u * 12),
    0.9 - 2.2 * v
  ];
  cloth(b, f, 16, 9, '#3f6f9a', { th: 0.014, sway: 0.012, under: '#2f5474' });
  b.mt = 5;
  patch(b, f, 0.62, 0.84, 0.2, 0.46, '#d8a63a');
  patch(b, f, 0.16, 0.32, 0.5, 0.74, '#c8503a');
  for (const q of [-1, 1]) {
    b.mt = 2;
    b.beam([q * 1.48, -0.05, 0.95], [q * 1.46, 2.3, 0.9], 0.035, '#b08a58', { seg: 9 });
    b.box(0.2, 0.5, 0.04, '#c8503a', q * 1.455, 2.5, 0.9, [0, 0, 0], { bevel: 0.015 });
    rope(b, [q * 1.46, 2.15, 0.9], [q * 2, 0.02, 1.9], 0.03, 0.012);
    for (const u of [-1.3, 0, 1.3]) {
      b.mt = 3;
      if (q > 0) b.blob(0.15, '#8f887c', u, 0.08, -1.35, [1.2, 0.8, 1]);
    }
  }
  b.mt = 2;
  for (let i = 0; i < 6; i++)
    b.box(2.3, 0.04, 0.19, WOODS[i % 4], 0, 0.14, -0.85 + i * 0.21, [0, (b.R() - 0.5) * 0.02, 0]);
  for (const x of [-0.9, 0.9]) b.box(0.12, 0.12, 1.3, '#6d5239', x, 0.06, -0.35);
  bed(b, -0.5, 0.16, -0.3, (Math.PI / 2) * 0, '#d8a63a', ['#8a5a7c', '#3f6f5a']);
  b.mt = 5;
  b.blob(0.3, '#8a6a48', 0.65, 0.34, -0.35, [0.9, 1, 0.8], { rough: 0.1 });
  b.blob(0.2, '#9a7850', 0.65, 0.72, -0.3, [1, 0.95, 0.9], { rough: 0.05 });
  for (const q of [-1, 1]) {
    b.blob(0.075, '#9a7850', 0.65 + q * 0.15, 0.87, -0.3, [1, 1, 0.6]);
    b.blob(0.1, '#8a6a48', 0.65 + q * 0.22, 0.2, -0.05, [0.9, 0.8, 1.5]);
    b.mt = 1;
    b.blob(0.022, '#1f1a18', 0.65 + q * 0.07, 0.76, -0.125, [1, 1, 0.6]);
    b.mt = 5;
  }
  stormLamp(b, 1.1, 1.95, 0.55, 0.85, 5);
  b.solid(3, 1, 0.3, 0, -1, -1.2);
};
YARD['hammock'] = b => {
  for (const x of [-1.75, 1.75]) {
    b.mt = 4;
    b.beam([x, -0.1, 0], [x * 1.08, 1.95, 0], 0.05, BLUE, { seg: 9 });
    tire(b, x, 0.12, 0, [Math.PI / 2, 0, 0], 0.4);
  }
  const f = (u, v) => [
    (u - 0.5) * 2.7,
    1.32 - 2.4 * (u * (1 - u)) * (1 - 0.35 * Math.pow(Math.abs(v * 2 - 1), 2)),
    (v - 0.5) * 1.1 * Math.sin(Math.PI * (0.12 + 0.76 * u))
  ];
  cloth(b, f, 18, 8, '#c8503a', { th: 0.012, sway: 0.03, under: '#a84330' });
  b.mt = 5;
  for (let i = 0; i < 5; i++) patch(b, f, 0.12 + i * 0.16, 0.18 + i * 0.16, 0.03, 0.97, ['#efe6d2', '#d8a63a'][i % 2]);
  for (const q of [-1, 1])
    for (const k of [-1, 0, 1]) rope(b, [q * 1.35, 1.3, k * 0.2], [q * 1.84, 1.72, 0], 0.02, 0.01);
  b.blob(0.2, '#f1e8d4', -0.75, 1.02, 0, [1.1, 0.5, 1.3], { rough: 0.15 });
  for (const x of [-1.75, 1.75]) b.post(0.3, 1.9, x, 0);
};
YARD['wash-line'] = b => {
  for (const x of [-2.3, 2.3]) {
    b.mt = 4;
    b.beam([x, -0.1, 0], [x * 1.03, 2.3, 0], 0.04, '#7d6a5c', { seg: 8 });
    b.post(0.16, 2.2, x, 0);
  }
  rope(b, [-2.36, 2.25, 0], [2.36, 2.25, 0], 0.16, 0.01, '#d9cfb8', 12);
  const L = [
    [-1.75, 0.5, 0.62, '#efe6d2'],
    [-1.05, 0.62, 0.8, '#c8503a'],
    [-0.25, 0.7, 0.55, '#3f7f8a'],
    [0.5, 0.42, 0.9, '#d8a63a'],
    [1.1, 0.5, 0.6, '#efe6d2'],
    [1.75, 0.4, 0.5, '#8a5a7c']
  ];
  for (const [x, w, h, c] of L) {
    const y = 2.25 - 0.64 * ((x + 2.36) / 4.72) * (1 - (x + 2.36) / 4.72);
    cloth(b, (u, v) => [x + (u - 0.5) * w * (1 - 0.1 * v), y - h * v, 0.05 * Math.sin(u * 7 + x) * v], 6, 6, c, {
      th: 0.01,
      sway: 0.16
    });
    b.mt = 2;
    for (const q of [-0.4, 0.4]) b.box(0.03, 0.1, 0.03, '#b08a58', x + q * w, y + 0.02, 0);
  }
  pail(b, -1.5, 0, 0.5, 1);
};

// where each of them stands: kind, x, z, which way it opens
export const PLACES = [
  ['bunk-house', 250.6, -118.9, 0],
  ['tent-quilt', 243.5, -113.2, 1.45],
  ['tent-chute', 259.3, -112.9, -1.5],
  ['tent-tarp', 271, -85.6, 0.25],
  ['hammock', 275.2, -85.9, 0.4],
  ['tent-quilt', 281, -56, -2.3],
  ['tent-chute', 299.6, -54.6, -1.9],
  ['wash-line', 262.8, -46.8, 0.5],
  ['tent-tarp', 226.5, -16.4, 2.2]
];
// how you lie in them: the middle of the mattress, its top, and which way the feet point
const LIE = {
  'bunk-house': [-2.6, 3.37, -0.95, Math.PI / 2],
  'tent-quilt': [0.58, 0.29, -0.25, 0.06],
  'tent-chute': [0.72, 0.28, -0.35, -0.5],
  'tent-tarp': [-0.5, 0.41, -0.3, 0],
  hammock: [0, 0.78, 0, Math.PI / 2]
};
// the beds that are waiting for somebody: in which of the places, and where in it
const BED = {
  'bunk-house': [-2.6, 3.4, -0.5],
  'tent-quilt': [0.1, 0.3, 0.3],
  'tent-chute': [0, 0.3, 0.4],
  'tent-tarp': [0.2, 0.3, 0.2],
  hammock: [0, 0.95, 0]
};
export const OUT = [
  [253, -116.6],
  [245.8, -116.6],
  [260.2, -116.6],
  [256.6, -111.5],
  [258.6, -111.5],
  [259, -108],
  [262.6, -113.7],
  [254.1, -107.1]
];
export function bunks({ W, things, small }) {
  const beds = [],
    by = {};
  for (const [k, x, z, a] of PLACES) {
    const o = { x, z, a, s: 1, y: W.heightAt(x, z) - 0.03 };
    (by[k] ||= []).push(o);
    const c = Math.cos(a),
      s = Math.sin(a),
      at = (p, q, r) => V(x + p * c + r * s, o.y + q, z + r * c - p * s);
    if (BED[k])
      beds.push({
        k,
        p: at(...BED[k]),
        a,
        lie: { p: at(...LIE[k].slice(0, 3)), a: a + LIE[k][3] },
        door: at(0, 0.2, k === 'bunk-house' ? 4 : 2.4)
      });
    if (k === 'bunk-house') {
      for (const p of HB) BULBS.push(at(...p));
      BULBS.push(at(0.2, 2.1, 0.3), at(-2.5, 4.55, -1.34));
      WIRES.push({ p: at(2, 4.7, 0) }, { p: at(0, 1.9, 1.5) }, { p: at(-2.2, 4.4, -0.6) });
    } else if (/^tent/.test(k)) {
      const q = { 'tent-quilt': [0, 1.6, 0.55], 'tent-chute': [0.16, 1.85, 0.1], 'tent-tarp': [1.1, 1.75, 0.55] }[k];
      BULBS.push(at(...q));
      WIRES.push({ p: at(q[0] * 0.5, q[1], q[2]) });
    }
  }
  // the round table stands in the middle of its own square
  by['cable-spool'] = [{ x: 252.6, z: -48.4, a: 0.4, s: 1, y: W.heightAt(252.6, -48.4) - 0.03 }];
  for (const k in by) things(k, by[k], { to: 130 });
  const H = by['bunk-house'][0],
    c = Math.cos(H.a),
    s = Math.sin(H.a),
    W3 = (p, q, r) => V(H.x + p * c + r * s, H.y + q, H.z + r * c - p * s);
  return {
    beds,
    house: H,
    deck: W3(1.35, 3.2, 1.05),
    box: W3(3.15, 3.3, 1),
    counter: W3(0, 1.3, 2.4),
    front: W3(0, 0.4, 5)
  };
}
