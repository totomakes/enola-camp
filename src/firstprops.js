// Small things of the First Camp that move, turn or can be picked up, and the animals who live there. Each one is a function that gets a Build.
import * as THREE from 'three';
import { Ring, MT } from './look.js';
import {
  TAU,
  on,
  ink,
  made,
  cloth,
  coil,
  fuzz,
  moss,
  paint,
  pick,
  plate,
  rope,
  rr,
  slab,
  stormLamp,
  stumpSeat,
  tire,
  tuftOf,
  wrap
} from './kit.js';
import { word } from './letters.js';
import { foxFace, smile } from './firstyard.js';
import { LANES1 } from './firstmap.js';

const P = (b, f) => made(b, MT.PAINT, f),
  M = (b, f) => made(b, MT.METAL, f),
  W = (b, f) => made(b, MT.WOOD, f),
  St = (b, f) => made(b, MT.STONE, f),
  C = (b, f) => made(b, MT.CLOTH, f),
  GL = (b, f) => made(b, 1.1, f);
const hoop = (b, r, t, col, p, rot = [Math.PI / 2, 0, 0], o = {}) =>
  b.add(new Ring(r, t, o.n || 6, o.m || 24), col, p, rot, [1, 1, 1], 0, o.glow || 0, 0.02);
// glass is only the light that runs along it
const glass = (b, r, y, n = 6) =>
  GL(b, () => {
    for (let i = 0; i < n; i++) {
      const a = (i * TAU) / n + 0.2,
        L = [];
      for (let k = 0; k <= 7; k++) {
        const e = -0.9 + (k / 7) * 2.3;
        L.push([Math.cos(a) * Math.cos(e) * r, y + Math.sin(e) * r, Math.sin(a) * Math.cos(e) * r]);
      }
      b.tube(L, i % 3 ? 0.002 : 0.006, 0.001, '#dcefe9', { per: 1, glow: 0.35 });
    }
  });

// ---- the six memories
export const globe = b => {
  W(b, () => {
    b.cyl(0.25, 0.3, 0.09, '#6a4430', 0, 0.045, 0, [0, 0, 0], { seg: 30 });
    b.cyl(0.2, 0.24, 0.08, '#8a5c40', 0, 0.125, 0, [0, 0, 0], { seg: 30 });
  });
  M(b, () => hoop(b, 0.2, 0.018, '#c8923c', [0, 0.17, 0]));
  M(b, () => b.box(0.16, 0.05, 0.012, '#d8a64a', 0, 0.07, 0.288, [-0.3, 0, 0], { bevel: 0.005 }));
  made(b, 1, () => b.blob(0.2, '#eef6fa', 0, 0.2, 0, [1, 0.28, 1], { glow: 0.15, vary: 0.03 }));
  // a very small camp: a tree, and a kid in a hood who never gets cold
  for (const [x, z, s] of [
    [-0.09, -0.06, 1],
    [0.1, -0.08, 0.7]
  ])
    for (let i = 0; i < 3; i++)
      P(b, () =>
        b.add(new THREE.ConeGeometry((0.065 - i * 0.015) * s, 0.09 * s, 9), i === 2 ? '#e8f2f4' : '#2f7f78', [
          x,
          0.27 + i * 0.052 * s,
          z
        ])
      );
  C(b, () => {
    b.cyl(0.026, 0.045, 0.1, '#d8542f', 0.03, 0.3, 0.05, [0, 0, 0], { seg: 12 });
    b.blob(0.042, '#d8542f', 0.03, 0.375, 0.048, [1, 1, 1], { rough: 0 });
    b.blob(0.028, '#2a1d22', 0.03, 0.372, 0.072, [1, 1, 0.7], { rough: 0 });
  });
  made(b, 1, () => {
    for (const s of [-1, 1])
      b.blob(0.006, '#ffe9a8', 0.03 + s * 0.011, 0.375, 0.092, [1, 1.4, 0.6], { glow: 2, vary: 0 });
  });
  glass(b, 0.24, 0.38);
};
export const machine = b => {
  const R = ['#b03a2c', '#bd4331', '#a33427'];
  P(b, () => {
    b.box(1.3, 1.9, 0.9, R[0], 0, 1.08, 0, [0, 0, 0], { bevel: 0.06, vary: 0.05 });
    b.box(1.38, 0.12, 0.98, '#e9d9b0', 0, 2.06, 0, [0, 0, 0], { bevel: 0.03 });
    b.box(1.38, 0.14, 0.98, '#6b2a22', 0, 0.12, 0, [0, 0, 0], { bevel: 0.03 });
    b.box(1.02, 0.5, 0.03, '#f0e2bd', 0, 1.68, 0.455, [0, 0, 0], { bevel: 0.01 });
    word(b, 'SIGNS', -0.39, 1.58, 0.21, 0.024, '#a3301f', 0.478, 0.95);
    // five tubs of paint behind a window
    b.box(1.02, 0.34, 0.02, '#2a1f1b', 0, 1.18, 0.452);
  });
  for (let i = 0; i < 5; i++)
    on(b, [-0.4 + i * 0.2, 1.05, 0.47], 0, () => {
      P(b, () =>
        b.cyl(0.07, 0.07, 0.2, ['#d8402f', '#f0b83a', '#3f8f88', '#7a5cc4', '#efe6d2'][i], 0, 0.1, 0, [0, 0, 0], {
          seg: 16
        })
      );
      M(b, () => hoop(b, 0.072, 0.008, '#cfc7b6', [0, 0.2, 0]));
      P(b, () =>
        b.blob(0.03, ['#d8402f', '#f0b83a', '#3f8f88', '#7a5cc4', '#efe6d2'][i], 0.03, 0.07, 0.065, [0.6, 2, 0.4], {
          rough: 0
        })
      );
    });
  M(b, () => {
    b.box(1.04, 0.09, 0.3, '#57524c', 0, 0.82, 0.5, [0.1, 0, 0], { bevel: 0.01 });
    for (const q of [-1, 1]) b.box(0.05, 0.16, 0.34, '#6d675f', q * 0.52, 0.83, 0.5);
    b.box(0.95, 0.04, 0.5, '#8d867c', 0, 0.58, 0.64, [0.5, 0, 0]);
    for (const x of [-0.58, 0.58])
      for (const y of [0.28, 1.9]) b.blob(0.025, '#d8cdb8', x, y, 0.45, [1, 1, 0.5], { rough: 0 });
    b.cyl(0.09, 0.09, 0.08, '#57524c', 0.69, 1.35, 0.05, [0, 0, Math.PI / 2], { seg: 18 });
    b.tube(
      [
        [-0.4, 2.1, -0.2],
        [-0.42, 2.5, -0.2],
        [-0.52, 2.62, -0.1],
        [-0.66, 2.6, 0]
      ],
      0.06,
      0.07,
      '#6d675f'
    );
  });
  // signs that came out wrong, leaning on its side
  for (const [i, t] of ['UP', 'NO'].entries())
    on(b, [-0.82 - i * 0.1, 0.02, 0.2 - i * 0.34], [0, 0.3, 0.24 + i * 0.05], () => {
      W(b, () => b.box(0.5, 0.3, 0.035, ['#a9774a', '#8d7352'][i], 0, 0.5, 0, [0, 0, 0.06]));
      W(b, () => b.box(0.06, 0.8, 0.05, '#7a5038', 0, 0.36, -0.04));
      P(b, () => word(b, t, -0.14, 0.4, 0.2, 0.02, ['#f4ead2', '#d8402f'][i], 0.03, 1));
    });
  ink(b, 0, () => {
    for (let i = 0; i < 9; i++)
      b.blob(
        rr(b, 0.03, 0.08),
        pick(b, ['#3f8f88', '#f0b83a', '#efe6d2']),
        rr(b, -0.55, 0.55),
        rr(b, 0.25, 0.5),
        0.452,
        [1, 1.3, 0.1],
        { rough: 0 }
      );
  });
  moss(b, -0.5, 0.08, 0.5, 0.3, 0.15, 0.2);
  tuftOf(b, 0.7, 0, 0.5, 10, 0.4);
};
export const lever = b => {
  M(b, () => b.beam([0, 0, 0], [0.06, 0.5, 0], 0.028, '#b0a798', { seg: 10 }));
  P(b, () => b.blob(0.085, '#f0b83a', 0.065, 0.55, 0, [1, 1, 1], { rough: 0 }));
};
export const plankSign = (b, text, col) => {
  const w = 0.3 + text.length * 0.235;
  made(b, MT.BARK, () => b.cyl(0.05, 0.07, 1.5, '#7a5038', 0, 0.7, -0.05, [0.02, 0, 0.02], { seg: 9 }));
  W(b, () => {
    b.box(w, 0.2, 0.05, '#a9774a', 0, 1.34, 0, [0, 0, 0.012], { bevel: 0.012, vary: 0.08 });
    b.box(w * 0.94, 0.2, 0.05, '#96683f', 0.02, 1.13, 0.004, [0, 0, -0.016], { bevel: 0.012, vary: 0.08 });
  });
  M(b, () => {
    for (const y of [1.34, 1.13]) b.blob(0.018, '#3a302a', 0, y, 0.03, [1, 1, 0.5], { rough: 0 });
  });
  P(b, () => word(b, text, (-text.length * 0.235) / 2 + 0.02, 1.1, 0.26, 0.028, col, 0.045, 1.0));
  tuftOf(b, 0.06, 0, 0.06, 7, 0.3);
};
// one of the four pictures along the trail
export const panel = (b, i) => {
  W(b, () => {
    for (const s of [-1, 1]) b.beam([s * 0.5, 0, 0.16], [s * 0.36, 1.35, -0.06], 0.035, '#7a5038', { seg: 8 });
    b.beam([0, 0, -0.5], [0, 1.25, -0.08], 0.03, '#6a4430', { seg: 8 });
    b.box(1.22, 0.92, 0.05, '#3a241c', 0, 0.95, 0.03, [-0.17, 0, 0], { bevel: 0.012 });
  });
  on(b, [0, 0.95, 0.06], [-0.17, 0, 0], () => {
    made(b, 1, () =>
      b.box(1.08, 0.78, 0.014, ['#183b4d', '#3a2413', '#101a33', '#2a1433'][i], 0, 0, 0, [0, 0, 0], {
        glow: 0.12,
        vary: 0
      })
    );
    const L = (p, c, r = 0.018) =>
      made(b, 1, () =>
        b.tube(
          p.map(q => [q[0], q[1], 0.016]),
          r,
          r * 0.8,
          c,
          { per: 1, glow: 1.1 }
        )
      );
    if (i === 0) {
      // a trail into the trees
      L(
        [
          [-0.1, -0.36],
          [0.08, -0.2],
          [-0.06, -0.05],
          [0.05, 0.08],
          [0, 0.2]
        ],
        '#ffe0a0',
        0.026
      );
      for (const [x, h] of [
        [-0.42, 0.5],
        [-0.26, 0.36],
        [0.27, 0.4],
        [0.42, 0.54]
      ]) {
        L(
          [
            [x, -0.2],
            [x, -0.2 + h]
          ],
          '#7fd0bf',
          0.01
        );
        for (let k = 0; k < 3; k++)
          L(
            [
              [x - 0.09 + k * 0.02, -0.08 + k * 0.1],
              [x, -0.02 + k * 0.1],
              [x + 0.09 - k * 0.02, -0.08 + k * 0.1]
            ],
            '#4fb0a0',
            0.012
          );
      }
    } else if (i === 1) {
      // a paper bag with a candle in it
      L(
        [
          [-0.2, -0.28],
          [-0.22, 0.16],
          [-0.1, 0.2],
          [0, 0.15],
          [0.1, 0.2],
          [0.22, 0.16],
          [0.2, -0.28],
          [-0.2, -0.28]
        ],
        '#ffb45a',
        0.02
      );
      L(
        [
          [0, -0.2],
          [-0.05, -0.1],
          [0, 0.04],
          [0.05, -0.1],
          [0, -0.2]
        ],
        '#fff0b0',
        0.022
      );
      for (const x of [-0.4, 0.4])
        L(
          [
            [x, -0.28],
            [x, -0.1]
          ],
          '#c87a34',
          0.03
        );
    } else if (i === 2) {
      // dots and dashes: ... --- ... is not it; this one says HOME
      const S = ['....', '---', '--', '.'];
      S.forEach((s, r) =>
        [...s].forEach((c, k) => {
          const x = -0.36 + k * 0.2,
            y = 0.24 - r * 0.165;
          L(
            c === '.'
              ? [
                  [x, y],
                  [x + 0.012, y]
                ]
              : [
                  [x - 0.05, y],
                  [x + 0.06, y]
                ],
            '#ffe79a',
            0.03
          );
        })
      );
    } else {
      // a fox with a lamp for a nose
      L(
        [
          [0, -0.28],
          [-0.26, 0.02],
          [-0.28, 0.3],
          [-0.12, 0.17],
          [0.12, 0.17],
          [0.28, 0.3],
          [0.26, 0.02],
          [0, -0.28]
        ],
        '#ff9a5a',
        0.022
      );
      for (const s of [-1, 1])
        L(
          [
            [s * 0.08, 0.02],
            [s * 0.15, 0.06]
          ],
          '#fff0c8',
          0.02
        );
      L(
        [
          [0, -0.22],
          [0.006, -0.22]
        ],
        '#fff4b0',
        0.05
      );
    }
  });
  P(b, () =>
    b.cyl(
      0.07,
      0.07,
      0.02,
      ['#f0b83a', '#d8542f', '#3f8f88', '#7a5cc4'][i],
      0.52,
      1.42,
      0.0,
      [Math.PI / 2 - 0.17, 0, 0],
      { seg: 14 }
    )
  );
};
// the whole camp drawn on a cloth, with its footpaths sewn in
export const table = b => {
  W(b, () => {
    for (let i = 0; i < 7; i++)
      b.box(
        0.27,
        0.07,
        1.5,
        pick(b, ['#9a6f50', '#8a6246', '#a87c5a']),
        -0.84 + i * 0.28,
        0.82,
        0,
        [0, rr(b, -0.01, 0.01), 0],
        { bevel: 0.01, vary: 0.08 }
      );
    for (const x of [-0.8, 0.8]) {
      b.beam([x, 0, -0.55], [x * 0.9, 0.8, 0.5], 0.05, '#6a4430', { seg: 8 });
      b.beam([x, 0, 0.55], [x * 0.9, 0.8, -0.5], 0.05, '#6a4430', { seg: 8 });
    }
  });
  const X0 = 104,
    Z0 = -126,
    q = 1 / 76,
    T = (x, z) => [(x - X0) * q, 0.883, (z - Z0) * q];
  cloth(b, (u, v) => [(u - 0.5) * 1.72, 0.864 + 0.006 * Math.sin(u * 9 + v * 5), (v - 0.5) * 1.3], 14, 10, '#e6d3a4', {
    th: 0.008,
    under: '#bfa878'
  });
  C(b, () => {
    for (const l of LANES1)
      if (l.length > 1)
        b.tube(
          l.map(([x, z]) => T(x, z)),
          0.011,
          0.011,
          '#a8462c',
          { per: 1 }
        );
    for (const [x, z, c] of [
      [105.2, -123.2, '#f0892a'],
      [134.6, -106.6, '#3f8fa0'],
      [119.6, -123.2, '#7a5cc4'],
      [90.8, -112.4, '#3f8f58'],
      [62, -93, '#2b211d']
    ]) {
      const p = T(x, z);
      b.blob(0.035, c, p[0], p[1] + 0.006, p[2], [1, 0.4, 1], { rough: 0 });
    }
  });
  St(b, () => {
    b.blob(0.08, '#8d877c', -0.74, 0.92, 0.5, [1.2, 0.8, 1]);
    b.blob(0.07, '#a39b8e', 0.72, 0.91, -0.5, [1, 0.8, 1.2]);
  });
  stormLamp(b, 0.62, 0.865, 0.42, 0.75, 1.9);
  stumpSeat(b, -1.35, 0.2, 0.28, 0.45);
  b.solid(2, 0.95, 1.5);
};
export const nopePost = b => {
  made(b, MT.BARK, () => {
    b.cyl(0.08, 0.12, 2.3, '#7a5038', 0, 1.1, 0, [0.01, 0, 0.02], { seg: 12 });
  });
  wrap(b, 0, 1.5, 0, 0.1, 4);
  P(b, () => b.cyl(0.02, 0.12, 0.16, '#d8542f', 0, 2.34, 0, [0, 0, 0], { seg: 12 }));
  St(b, () => {
    for (let i = 0; i < 6; i++)
      b.blob(
        rr(b, 0.1, 0.18),
        pick(b, ['#8d877c', '#a39b8e']),
        Math.cos(i) * 0.24,
        0.05,
        Math.sin(i) * 0.24,
        [1, 0.8, 1]
      );
  });
  on(b, [0, 1.15, 0.1], [0, 0, -0.07], () => {
    W(b, () => b.box(0.95, 0.24, 0.05, '#8d7352', 0, 0, 0, [0, 0, 0], { bevel: 0.01 }));
    P(b, () => word(b, 'ASK ME', -0.38, -0.07, 0.14, 0.015, '#f4ead2', 0.036, 0.95));
  });
  b.post(0.16, 2.3);
};
// it points along +x
export const nopeArm = b => {
  W(b, () =>
    plate(
      b,
      [
        [-0.62, -0.19],
        [0.72, -0.19],
        [1.02, 0],
        [0.72, 0.19],
        [-0.62, 0.19],
        [-0.5, 0]
      ],
      0.06,
      0.12,
      '#b98a58',
      { bevel: 0.012 }
    )
  );
  P(b, () => word(b, 'NOPE', -0.34, -0.115, 0.24, 0.028, '#a3301f', 0.135, 1));
  M(b, () => b.blob(0.03, '#3a302a', 0, 0, 0.13, [1, 1, 0.6], { rough: 0 }));
  M(b, () => hoop(b, 0.1, 0.02, '#57524c', [0, 0, 0], [Math.PI / 2, 0, 0]));
};

// ---- the wooden kid: five pieces, each hung from its own joint
export const PUPPET = {
  body(b) {
    W(b, () => {
      b.cyl(0.15, 0.21, 0.5, '#c8542f', 0, 0.02, 0, [0, 0, 0], { seg: 20 });
      b.cyl(0.11, 0.12, 0.05, '#e9d9b0', 0, 0.29, 0, [0, 0, 0], { seg: 18 });
    });
    P(b, () => {
      for (let i = 0; i < 3; i++)
        b.blob(0.022, '#f0b83a', 0, 0.16 - i * 0.12, 0.17 + i * 0.016, [1, 1, 0.5], { rough: 0 });
      hoop(b, 0.2, 0.02, '#f0b83a', [0, -0.2, 0]);
    });
  },
  head(b) {
    W(b, () => {
      b.blob(0.24, '#d8a878', 0, 0.24, 0, [1, 1.02, 0.95], { rough: 0, vary: 0.02 });
      b.cyl(0.06, 0.06, 0.1, '#b98a58', 0, 0.01, 0, [0, 0, 0], { seg: 12 });
    });
    C(b, () => {
      b.blob(0.265, '#3f8f88', 0, 0.3, -0.045, [1.02, 0.95, 0.95], { rough: 0 });
      b.add(new THREE.ConeGeometry(0.13, 0.34, 16), '#3f8f88', [0, 0.58, -0.1], [-0.35, 0, 0.1]);
      b.blob(0.05, '#f0b83a', -0.02, 0.76, -0.17, [1, 1, 1], { rough: 0.1 });
    });
    W(b, () => b.blob(0.2, '#e2b98c', 0, 0.22, 0.07, [1.02, 0.95, 0.9], { rough: 0, vary: 0 }));
    P(b, () => {
      for (const s of [-1, 1]) {
        b.blob(0.034, '#22181a', s * 0.085, 0.25, 0.235, [0.85, 1.35, 0.5], { rough: 0 });
        b.blob(0.01, '#fff6e6', s * 0.085 + 0.01, 0.268, 0.252, [1, 1, 0.6], { rough: 0 });
        b.blob(0.03, '#e0705a', s * 0.14, 0.17, 0.215, [1.2, 0.8, 0.3], { rough: 0 });
      }
      paint(
        b,
        [
          [-0.05, 0.155],
          [0, 0.135],
          [0.05, 0.155]
        ],
        0.009,
        '#22181a',
        0.25
      );
      b.blob(0.028, '#c8542f', 0, 0.205, 0.262, [1, 1, 1], { rough: 0 });
    });
  },
  arm(b) {
    W(b, () => {
      b.cyl(0.045, 0.038, 0.19, '#c8542f', 0, -0.1, 0, [0, 0, 0], { seg: 12 });
      b.cyl(0.036, 0.034, 0.17, '#c8542f', 0, -0.3, 0, [0, 0, 0], { seg: 12 });
      b.blob(0.042, '#d8a878', 0, -0.2, 0, [1, 1, 1], { rough: 0 });
      b.blob(0.055, '#d8a878', 0, -0.42, 0, [0.9, 1.1, 0.8], { rough: 0 });
    });
  },
  leg(b) {
    W(b, () => {
      b.cyl(0.055, 0.05, 0.2, '#35506b', 0, -0.11, 0, [0, 0, 0], { seg: 12 });
      b.cyl(0.046, 0.05, 0.2, '#35506b', 0, -0.33, 0, [0, 0, 0], { seg: 12 });
      b.blob(0.05, '#d8a878', 0, -0.22, 0, [1, 1, 1], { rough: 0 });
    });
    P(b, () => b.blob(0.09, '#2f2622', 0, -0.47, 0.045, [0.85, 0.6, 1.5], { rough: 0 }));
  }
};
// where it waits: a stool, and a board with three hooks for the numbers
export const numberBoard = b => {
  W(b, () => {
    b.cyl(0.3, 0.3, 0.07, '#a9774a', 0, 0.52, 0, [0, 0, 0], { seg: 22 });
    for (let i = 0; i < 3; i++) {
      const a = (i * TAU) / 3 + 0.4;
      b.beam(
        [Math.cos(a) * 0.32, 0, Math.sin(a) * 0.32],
        [Math.cos(a) * 0.17, 0.5, Math.sin(a) * 0.17],
        0.03,
        '#7a5038',
        { seg: 8 }
      );
    }
    for (const s of [-1, 1]) b.cyl(0.05, 0.06, 1.7, '#7a5038', 1.05 + s * 0.55, 0.83, -0.05, [0, 0, 0], { seg: 9 });
    b.box(1.25, 0.72, 0.05, '#5b3a2a', 1.05, 1.25, 0, [0, 0, 0], { bevel: 0.015 });
  });
  P(b, () => word(b, 'WAKE', 0.62, 1.4, 0.16, 0.017, '#f4ead2', 0.04, 1.3));
  M(b, () => {
    for (let i = 0; i < 3; i++)
      b.beam([0.7 + i * 0.35, 1.3, 0.03], [0.7 + i * 0.35, 1.3, 0.1], 0.012, '#d8cdb8', { seg: 6 });
  });
  // three dials, waiting for three numbers
  for (let i = 0; i < 3; i++) {
    const x = 0.7 + i * 0.35;
    M(b, () => {
      b.cyl(0.14, 0.15, 0.04, '#8a8f8c', x, 1.14, 0.045, [Math.PI / 2, 0, 0], { seg: 24 });
      hoop(b, 0.135, 0.012, '#c8923c', [x, 1.14, 0.07], [0, 0, 0]);
    });
    P(b, () => {
      b.cyl(0.118, 0.118, 0.012, '#f4ead2', x, 1.14, 0.068, [Math.PI / 2, 0, 0], { seg: 24 });
      for (let k = 0; k < 10; k++) {
        const a = (k * TAU) / 10;
        b.box(0.008, 0.024, 0.006, '#3a2a22', x + Math.sin(a) * 0.095, 1.14 + Math.cos(a) * 0.095, 0.077, [0, 0, -a]);
      }
      b.box(0.014, 0.085, 0.008, '#c8321f', x + 0.02, 1.16, 0.08, [0, 0, -0.5 - i], { bevel: 0.003 });
    });
  }
  b.post(0.32, 0.6);
  b.post(0.1, 1.7, 0.5, -0.05);
  b.post(0.1, 1.7, 1.6, -0.05);
};
export const tag = (b, n) => {
  W(b, () => b.cyl(0.13, 0.13, 0.025, '#e2c48e', 0, -0.14, 0, [Math.PI / 2, 0, 0], { seg: 22 }));
  M(b, () => hoop(b, 0.02, 0.006, '#b0a798', [0, -0.015, 0], [0, 0, 0], { m: 12 }));
  P(b, () => word(b, n, -0.05, -0.215, 0.15, 0.019, '#a3301f', 0.02, 1));
};

// ---- things to use
export const stoneFox = (b, c) => {
  const S = ['#a39b8e', '#9a9286', '#aca496'];
  St(b, () => {
    b.blob(0.26, S[0], 0, 0.25, -0.04, [0.9, 1, 1.05], { rough: 0.05 });
    b.blob(0.2, S[1], 0, 0.45, 0.03, [0.9, 1.1, 0.9], { rough: 0.05 });
    b.blob(0.19, S[2], 0, 0.72, 0.06, [1.1, 0.9, 0.95], { rough: 0.04 });
    b.add(new THREE.ConeGeometry(0.1, 0.24, 12), S[2], [0, 0.68, 0.28], [Math.PI / 2, 0, 0]);
    for (const s of [-1, 1]) {
      b.add(new THREE.ConeGeometry(0.075, 0.2, 8), S[1], [s * 0.12, 0.92, 0.02], [-0.1, 0, -s * 0.2]);
      b.cyl(0.055, 0.065, 0.34, S[0], s * 0.1, 0.18, 0.18, [0.08, 0, 0], { seg: 10 });
      b.blob(0.075, S[2], s * 0.1, 0.04, 0.23, [0.9, 0.6, 1.3], { rough: 0.03 });
    }
    b.tube(
      [
        [0.05, 0.1, -0.25],
        [0.28, 0.1, -0.2],
        [0.38, 0.12, 0.02],
        [0.32, 0.12, 0.2]
      ],
      0.1,
      0.04,
      S[1]
    );
  });
  P(b, () => {
    b.blob(0.04, '#3a322c', 0, 0.69, 0.4, [1, 0.8, 0.8], { rough: 0 });
    for (const s of [-1, 1]) b.blob(0.026, '#3a322c', s * 0.085, 0.765, 0.215, [1.2, 0.8, 0.5], { rough: 0 });
    hoop(b, 0.165, 0.035, c, [0, 0.58, 0.05], [Math.PI / 2 - 0.1, 0, 0]);
  });
  moss(b, -0.12, 0.45, -0.18, 0.12, 0.1, 0.08);
};
export const cubeling = (b, c) => {
  P(b, () => {
    b.box(0.36, 0.36, 0.36, c, 0, 0.18, 0, [0, 0, 0], { bevel: 0.035, vary: 0.04 });
    for (const [a, x, z] of [
      [0, 0, 0.181],
      [Math.PI, 0, -0.181],
      [Math.PI / 2, 0.181, 0],
      [-Math.PI / 2, -0.181, 0]
    ])
      on(b, [x, 0.18, z], [0, a, 0], () => smile(b, 0.125, '#3a1a2c', 0.004));
  });
};
export const flagCloth = b => {
  cloth(
    b,
    (u, v) => [0.06 + 2.2 * u, -1.35 * v - 0.22 * u * u + 0.1 * Math.sin(u * 6.5), 0.16 * Math.sin(u * 6) * u],
    b.far ? 10 : 26,
    b.far ? 6 : 14,
    (u, v) =>
      v < 0.1 || v > 0.9 ? '#f2e4c8' : Math.abs(u - 0.5) < 0.24 && Math.abs(v - 0.5) < 0.3 ? '#c8542f' : '#d9642e',
    { th: 0.012, sway: 0.24 }
  );
  on(b, [1.15, -0.7, 0.14], [0, -0.15, 0], () => foxFace(b, 0, 0, 0.72, 0.0, ['#f4e6cc', '#d9642e', '#2b211d'], 0.02));
  M(b, () => b.beam([0.04, 0.05, 0], [0.04, -1.4, 0], 0.02, '#c8923c'));
};
// hangs from the knot, 3.2 m down to the middle of the tyre
export const SWINGL = 3.55;
export const swing = b => {
  rope(b, [0, 0, 0], [0, -SWINGL + 0.42, 0], 0, 0.03, '#c9ad7c', 2);
  for (const s of [-1, 1]) rope(b, [0, -SWINGL + 0.85, 0], [s * 0.2, -SWINGL + 0.38, 0], 0, 0.02, '#c9ad7c', 2);
  tire(b, 0, -SWINGL, 0, [0, 0, 0], 0.44);
  wrap(b, 0, -SWINGL + 0.85, 0, 0.05, 4);
  C(b, () => b.box(0.28, 0.05, 0.3, '#c8503a', 0, -SWINGL - 0.29, 0, [0, 0, 0], { bevel: 0.02 }));
};
export const marshmallow = b => {
  W(b, () => b.beam([0, 0, 0], [0, 0, 1.15], 0.012, '#8a6a4c', { seg: 7 }));
  C(b, () => {
    b.cyl(0.055, 0.055, 0.09, '#fff4e2', 0, 0, 1.1, [Math.PI / 2, 0, 0], { seg: 18 });
    b.cyl(0.05, 0.05, 0.1, '#fff8ec', 0, 0, 1.1, [Math.PI / 2, 0, 0], { seg: 18 });
  });
};

// ---- who lives here. Every animal comes in pieces: body, head, arm, tail. z looks forward.
export const FOLK = {
  ember: {
    n: 'Ember',
    fur: ['#d9642e', '#c8562a', '#e27a40'],
    pale: '#f6e6cc',
    dark: '#33211c',
    wear: '#3f6f5a',
    ear: 1,
    snout: 1,
    tail: 1,
    s: 1
  },
  pocket: {
    n: 'Pocket',
    fur: ['#8a8790', '#777580', '#9c99a2'],
    pale: '#ece6da',
    dark: '#2f2c36',
    wear: '#c8503a',
    ear: 2,
    snout: 0.7,
    tail: 2,
    mask: 1,
    s: 1.05
  },
  ploop: {
    n: 'Captain Ploop',
    fur: ['#6fa84e', '#5f9644', '#82ba5c'],
    pale: '#e9e6b0',
    dark: '#26301c',
    wear: '#2f5f86',
    frog: 1,
    s: 0.95
  },
  relish: {
    n: 'Relish',
    fur: ['#7a4e32', '#6b432b', '#8a5a3a'],
    pale: '#d8b088',
    dark: '#2a1a14',
    wear: '#f2ead6',
    ear: 3,
    snout: 0.75,
    tail: 3,
    s: 1.22
  }
};
const fur = (b, o, x, y, z, r, s, c, n = 60) => {
  C(b, () => b.blob(r, c || o.fur[0], x, y, z, s, { rough: o.frog ? 0.01 : 0.04, vary: 0.05 }));
  if (!o.frog && !b.far)
    fuzz(b, x, y, z, r * s[0] * 0.98, r * s[1] * 0.98, r * s[2] * 0.98, n, r * 0.34, [c || o.fur[0]], { sway: 0 });
};
export const ANIMAL = {
  body(b, o) {
    fur(b, o, 0, 0.42, 0, 0.3, [1, 1.2, 0.9], null, 130);
    fur(b, o, 0, 0.4, 0.09, 0.25, [0.85, 1.15, 0.85], o.pale, 50);
    for (const s of [-1, 1]) {
      fur(b, o, s * 0.17, 0.13, 0.05, 0.13, [0.95, 1, 1.15], null, 24);
      C(b, () =>
        b.blob(0.1, o.frog ? o.fur[1] : o.dark, s * 0.18, 0.05, 0.16, [0.95, 0.55, o.frog ? 1.9 : 1.45], {
          rough: 0.02
        })
      );
      if (o.frog)
        for (const k of [-1, 0, 1])
          C(b, () => b.blob(0.032, o.fur[2], s * 0.18 + k * 0.07, 0.035, 0.34, [1, 0.6, 1.2], { rough: 0 }));
    }
    // what they wear
    if (o === FOLK.ember) {
      cloth(
        b,
        (u, v) => {
          const a = u * TAU;
          return [
            Math.sin(a) * (0.24 + 0.05 * v),
            0.77 - 0.13 * v + 0.02 * Math.sin(a * 3),
            Math.cos(a) * (0.22 + 0.06 * v) + 0.02
          ];
        },
        22,
        4,
        (u, v) => (Math.floor(u * 11) % 2 ? o.wear : '#e0b04a'),
        { th: 0.03 }
      );
      C(b, () => b.box(0.11, 0.3, 0.035, o.wear, 0.13, 0.55, 0.3, [-0.1, 0, 0.14], { bevel: 0.012 }));
    } else if (o === FOLK.pocket) {
      C(b, () => {
        b.box(0.44, 0.42, 0.05, o.wear, 0, 0.42, 0.285, [-0.1, 0, 0], { bevel: 0.02, vary: 0.04 });
        b.box(0.24, 0.15, 0.03, '#e0b04a', 0, 0.35, 0.325, [-0.1, 0, 0], { bevel: 0.015 });
        for (const s of [-1, 1]) b.beam([s * 0.16, 0.6, 0.27], [s * 0.15, 0.78, 0.05], 0.022, o.wear, { seg: 7 });
      });
      M(b, () => b.beam([0.05, 0.36, 0.345], [0.07, 0.5, 0.33], 0.012, '#cfc7b6', { seg: 6 }));
    } else if (o === FOLK.ploop) {
      C(b, () => b.cyl(0.27, 0.34, 0.3, o.wear, 0, 0.55, 0, [0, 0, 0], { seg: 26 }));
      for (let i = 0; i < 6; i++)
        M(b, () =>
          b.blob(
            0.024,
            '#e0a53a',
            (i % 2 ? 1 : -1) * 0.09,
            0.66 - Math.floor(i / 2) * 0.1,
            0.3 + Math.floor(i / 2) * 0.014,
            [1, 1, 0.5],
            { rough: 0 }
          )
        );
    } else {
      // an apron that goes round the belly, tied behind
      cloth(
        b,
        (u, v) => {
          const a = (u - 0.5) * (1.5 + 0.9 * v);
          return [
            Math.sin(a) * (0.27 + 0.07 * v),
            0.72 - 0.54 * v,
            Math.cos(a) * (0.25 + 0.1 * Math.sin(Math.min(1, v * 1.3) * 2.4)) + 0.02 + 0.008 * Math.sin(u * 19) * v
          ];
        },
        18,
        9,
        (u, v) => (v > 0.86 ? '#c8402f' : o.wear),
        { th: 0.014 }
      );
      for (const s of [-1, 1])
        C(b, () => b.beam([s * 0.15, 0.71, 0.2], [s * 0.12, 0.79, 0.0], 0.018, '#c8402f', { seg: 6 }));
      P(b, () => {
        b.blob(0.05, '#e0a52a', 0.1, 0.44, 0.36, [1, 0.6, 0.3], { rough: 0 });
        b.blob(0.04, '#c8402f', -0.09, 0.3, 0.355, [0.7, 1, 0.3], { rough: 0 });
      });
    }
  },
  head(b, o) {
    if (o.frog) {
      fur(b, o, 0, 0.17, 0, 0.27, [1.25, 0.8, 1]);
      C(b, () => b.blob(0.25, o.pale, 0, 0.1, 0.045, [1.2, 0.6, 0.95], { rough: 0 }));
      for (const s of [-1, 1]) {
        fur(b, o, s * 0.17, 0.37, 0.04, 0.105, [1, 1, 1]);
        P(b, () => b.blob(0.085, '#f0c04a', s * 0.18, 0.385, 0.075, [1, 1, 0.9], { rough: 0 }));
        P(b, () => b.blob(0.05, '#17140f', s * 0.185, 0.385, 0.135, [1.35, 0.75, 0.6], { rough: 0 }));
        P(b, () => b.blob(0.012, '#fff8e8', s * 0.17, 0.41, 0.165, [1, 1, 0.6], { rough: 0 }));
      }
      P(b, () =>
        paint(
          b,
          [
            [-0.24, 0.16],
            [-0.12, 0.115],
            [0, 0.105],
            [0.12, 0.115],
            [0.24, 0.16]
          ],
          0.011,
          o.dark,
          0.268
        )
      );
      // a captain needs a hat
      C(b, () => {
        b.cyl(0.19, 0.16, 0.12, '#f2ead6', 0, 0.44, -0.07, [-0.12, 0, 0], { seg: 26 });
        b.cyl(0.165, 0.165, 0.05, '#2f5f86', 0, 0.385, -0.06, [-0.12, 0, 0], { seg: 26 });
      });
      P(b, () => b.cyl(0.15, 0.15, 0.018, '#1f1a1a', 0, 0.37, 0.04, [0.2, 0, 0], { seg: 24 }));
      M(b, () => b.blob(0.03, '#e0a53a', 0, 0.42, 0.1, [1, 1.1, 0.5], { rough: 0 }));
      return;
    }
    fur(b, o, 0, 0.2, 0, 0.24, [1.12, 0.95, 0.95], null, 120);
    for (const s of [-1, 1]) fur(b, o, s * 0.13, 0.13, 0.1, 0.12, [1.1, 0.9, 0.9], o.pale, 22);
    fur(b, o, 0, 0.13, 0.2, 0.1, [0.95, 0.75, 1.5 * o.snout], o.pale, 18);
    P(b, () => b.blob(0.038, '#1c1414', 0, 0.16, 0.2 + 0.155 * o.snout, [1.2, 0.85, 0.8], { rough: 0 }));
    if (o.mask)
      for (const s of [-1, 1])
        C(b, () => b.blob(0.085, o.dark, s * 0.105, 0.225, 0.165, [1.35, 0.8, 0.5], { rough: 0.02 }));
    for (const s of [-1, 1]) {
      P(b, () => {
        b.blob(0.034, '#17110f', s * 0.1, 0.235, 0.212, [0.95, 1.2, 0.5], { rough: 0 });
        b.blob(0.011, '#fff8e8', s * 0.1 - 0.008, 0.252, 0.228, [1, 1, 0.6], { rough: 0 });
      });
      if (o.ear === 3) {
        fur(b, o, s * 0.19, 0.4, -0.02, 0.085, [1, 1, 0.6], null, 16);
        C(b, () => b.blob(0.05, o.pale, s * 0.19, 0.4, 0.025, [1, 1, 0.4], { rough: 0 }));
      } else {
        const h = o.ear === 1 ? 0.3 : 0.18;
        C(b, () => {
          b.add(
            new THREE.ConeGeometry(0.1, h, 12),
            o.fur[1],
            [s * 0.16, 0.36 + h * 0.36, -0.02],
            [-0.06, 0, -s * 0.22],
            [1, 1, 0.55]
          );
          b.add(
            new THREE.ConeGeometry(0.065, h * 0.72, 10),
            o.ear === 1 ? o.dark : o.pale,
            [s * 0.158, 0.35 + h * 0.32, 0.018],
            [-0.06, 0, -s * 0.22],
            [1, 1, 0.45]
          );
        });
      }
    }
    P(b, () =>
      paint(
        b,
        [
          [-0.045, 0.085],
          [0, 0.07],
          [0.045, 0.085]
        ],
        0.007,
        o.dark,
        0.2 + 0.1 * o.snout
      )
    );
    M(b, () => {
      for (const s of [-1, 1])
        for (const k of [-1, 0, 1])
          b.beam([s * 0.07, 0.125 + k * 0.014, 0.27], [s * 0.25, 0.12 + k * 0.045, 0.25], 0.0035, '#efe4cf', {
            seg: 4
          });
    });
    if (o === FOLK.relish) {
      C(b, () => {
        b.cyl(0.17, 0.15, 0.1, '#f6f0e2', 0, 0.44, -0.01, [-0.08, 0, 0], { seg: 22 });
        for (let i = 0; i < 7; i++)
          b.blob(
            0.085,
            '#fbf6ea',
            Math.cos((i * TAU) / 7) * 0.11,
            0.54,
            Math.sin((i * TAU) / 7) * 0.11 - 0.02,
            [1, 0.9, 1],
            { rough: 0.03 }
          );
        b.blob(0.13, '#fbf6ea', 0, 0.57, -0.02, [1, 0.7, 1], { rough: 0.03 });
      });
    }
  },
  arm(b, o) {
    fur(b, o, 0, -0.13, 0.02, 0.085, [0.85, 1.9, 0.85], null, 26);
    C(b, () => b.blob(0.07, o.frog ? o.fur[2] : o.dark, 0, -0.29, 0.04, [0.95, 0.9, 1.1], { rough: 0.02 }));
  },
  tail(b, o) {
    if (o.frog) return;
    if (o.tail === 3) return fur(b, o, 0, 0, -0.05, 0.1, [1, 1, 1], null, 16);
    for (let i = 0; i < 9; i++) {
      const t = i / 8,
        r = 0.075 + 0.085 * Math.sin(Math.min(1, t * 1.15) * 2.6),
        c = o.tail === 2 ? (i % 2 ? o.dark : o.fur[2]) : i > 6 ? o.pale : o.fur[i % 3];
      fur(b, o, 0, t * t * 0.42, -0.06 - 0.5 * Math.sin(t * 1.5), r, [1, 1, 1.1], c, 18);
    }
  }
};
export { coil };
