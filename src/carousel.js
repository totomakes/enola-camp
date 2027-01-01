// Jesterday's carousel: carved horses on twisted brass, a torn striped roof with its ribs showing, and an old bicycle where one horse went missing.
// Built about its middle on the ground. It stands still and dark until the carnival has power; then it winds up, and you can ride it.
import { paced } from './jestkit.js';
import * as THREE from 'three';
import { Build } from './models.js';
import { Ring, Turned } from './look.js';
import { clothing, moss, patch, plate } from './kit.js';
import { ell, cap, chain, body, both, sculpted, atOnce, hue, blend, sm, fleck } from './sculpt.js';
import { at, board, lash, nail, rim } from './trim.js';
const TAU = Math.PI * 2,
  CREAM = '#efe0bd',
  RED = '#b8404a',
  GOLD = '#c9962c',
  IRON = '#5d5a55';
export const CAROUSEL = { R: 5.1, H: 7.6, deck: 0.62, ring: 3.75, n: 8, bike: 5 };
const C = CAROUSEL,
  P = (a, r, y) => [Math.cos(a) * r, y, Math.sin(a) * r];
// one horse, leaping, its nose towards +z and its saddle at the height 0
export const horse = (b, o) => atOnce(horseSteps(b, o));
function* horseSteps(b, o) {
  const [coat, mane, cloth1, trim] = o.c,
    L = (pts, r) => chain(pts, r, coat, 0.05),
    k = o.k || 0,
    g = o.cell || 1; // how coarse: the ones that stand about on their own are carved with a wider knife
  yield* sculpted(
    b,
    [
      body(
        [
          [-0.78, 0.1, -0.16, -0.36],
          [-0.62, 0.235, -0.05, -0.56],
          [-0.35, 0.265, -0.045, -0.62],
          [0, 0.25, -0.09, -0.63],
          [0.32, 0.265, -0.05, -0.66],
          [0.56, 0.22, 0, -0.56],
          [0.72, 0.1, -0.1, -0.38]
        ],
        coat,
        0.1
      ),
      chain(
        [
          [0, -0.22, 0.5],
          [0, 0.16, 0.72],
          [0, 0.5, 0.84],
          [0, 0.66, 0.9]
        ],
        [0.25, 0.185, 0.135, 0.12],
        coat,
        0.12
      ),
      // the head, long and dished, with cheeks and a soft nose
      chain(
        [
          [0, 0.68, 0.9],
          [0, 0.56, 1.14],
          [0, 0.4, 1.36]
        ],
        [0.135, 0.108, 0.075],
        coat,
        0.06
      ),
      ell([0, 0.37, 1.4], [0.075, 0.07, 0.08], coat, 0.05),
      both([
        ell([0.07, 0.56, 1.0], [0.06, 0.1, 0.1], coat, 0.05),
        cap([0.06, 0.78, 0.86], [0.1, 0.94, 0.84], 0.045, 0.012, coat, 0.03)
      ]),
      // front legs tucked up, back legs thrown out
      L(
        [
          [0.16, -0.42, 0.46],
          [0.18, -0.66, 0.78],
          [0.17, -0.98, 0.66],
          [0.17, -1.08, 0.5]
        ],
        [0.13, 0.075, 0.05, 0.055]
      ),
      L(
        [
          [-0.16, -0.42, 0.46],
          [-0.18, -0.62, 0.86],
          [-0.17, -0.9, 1.0],
          [-0.17, -1.05, 0.9]
        ],
        [0.13, 0.075, 0.05, 0.055]
      ),
      L(
        [
          [0.16, -0.36, -0.52],
          [0.19, -0.72, -0.56],
          [0.18, -0.92, -0.86],
          [0.18, -1.16, -1.0]
        ],
        [0.17, 0.09, 0.055, 0.055]
      ),
      L(
        [
          [-0.16, -0.36, -0.52],
          [-0.19, -0.7, -0.68],
          [-0.18, -0.86, -1.02],
          [-0.18, -1.08, -1.2]
        ],
        [0.17, 0.09, 0.055, 0.055]
      )
    ],
    0.045 * g,
    {
      box: [-0.4, -1.28, -1.34, 0.4, 1.04, 1.56],
      mt: 7,
      paint: (p, n, c) => {
        // old paint: bare wood where hands and knees have been, grey in the folds
        const q = fleck(p[0] * 9 + k, p[1] * 9, p[2] * 9);
        blend(c, hue('#8a6242'), sm(1.15, 1.5, q) * 0.85);
        if (p[1] < -1.0) blend(c, hue('#4a3a30'), 0.8);
        blend(c, hue('#d98f93'), p[2] > 1.36 && p[1] < 0.42 ? 0.5 : 0);
      }
    }
  );
  // hooves, mane, tail: carved locks, each one curling its own way
  const lock = (pts, r, c = mane) => b.tube(pts, r, 0.012, c, { per: g > 1 ? 1 : 3, vary: 0.12 });
  b.mt = 7;
  for (let i = 0; i < 11; i++) {
    const t = i / 10,
      y = 0.84 - t * 0.66,
      z = 0.8 - t * 0.2 - Math.sin(t * 3) * 0.02,
      s = i % 2 ? 1 : -1,
      w = 0.16 + 0.07 * Math.sin(i * 2.3 + k);
    lock(
      [
        [s * 0.03, y + 0.05, z - 0.02],
        [s * (0.11 + t * 0.06), y - 0.02, z - 0.1],
        [s * (0.15 + t * 0.07), y - 0.14, z - 0.1 - w * 0.5],
        [s * (0.13 + t * 0.07), y - 0.22, z - w * 1.3]
      ],
      0.05
    );
    yield;
  }
  lock(
    [
      [0, 0.86, 0.9],
      [0.01, 0.84, 1.02],
      [0.03, 0.72, 1.1],
      [0.01, 0.66, 1.16]
    ],
    0.05
  );
  for (let i = 0; i < 7; i++) {
    const a = (i / 7) * TAU,
      u = Math.cos(a) * 0.05,
      v = Math.sin(a) * 0.05;
    lock(
      [
        [u * 0.4, -0.16, -0.74],
        [u, -0.08 + v, -0.95],
        [u * 2, -0.28 + v * 1.5, -1.16],
        [u * 2.6, -0.62 + v * 2, -1.16 - 0.05 * Math.sin(i * 2)],
        [u * 1.6, -0.84 + v, -1.3 - 0.06 * Math.cos(i * 3)]
      ],
      0.06
    );
    yield;
  }
  // eyes, bridle, reins
  for (const s of [-1, 1]) {
    b.mt = 1;
    b.blob(0.032, '#1d1512', s * 0.112, 0.63, 1.04, [0.6, 1, 1.15], { vary: 0, rough: 0 });
    b.blob(0.009, '#ffffff', s * 0.13, 0.642, 1.052, [1, 1, 1], { vary: 0, rough: 0 });
    b.mt = 5;
    b.beam([s * 0.118, 0.74, 0.9], [s * 0.1, 0.47, 1.22], 0.013, trim, { seg: 6 });
    b.tube(
      [
        [s * 0.1, 0.46, 1.24],
        [s * 0.25, 0.3, 0.9],
        [s * 0.2, 0.2, 0.5],
        [0, 0.19, 0.3]
      ],
      0.011,
      0.011,
      trim,
      { per: 3 }
    );
    b.mt = 4;
    b.add(new Ring(0.035, 0.009, 6, 14), GOLD, [s * 0.108, 0.46, 1.24], [0, Math.PI / 2, 0]);
    yield;
  }
  b.mt = 5;
  b.add(new Ring(0.108, 0.013, 6, 20), trim, [0, 0.49, 1.22], [1.02, 0, 0], [1, 1, 1]);
  // saddle cloth with a fringe, the saddle, its girth and stirrups, and a breast strap hung with tin hearts
  const over = (u, v) => {
    const a = (v - 0.5) * 2.7,
      z = -0.34 + u * 0.62;
    return [
      Math.sin(a) * (0.285 + 0.01 * Math.sin(u * 9)),
      -0.33 + Math.cos(a) * 0.29 * (1 - 0.02 * Math.cos(u * 6)),
      z
    ];
  };
  yield* clothing(
    b,
    over,
    g > 1 ? 5 : 8,
    g > 1 ? 9 : 14,
    (u, v) => (v < 0.1 || v > 0.9 || u < 0.13 || u > 0.87 ? trim : cloth1),
    { th: 0.012 }
  );
  const fr = g > 2 ? 0 : g > 1 ? 9 : 14;
  for (let i = 0; i < fr; i++)
    for (const v of [0, 1]) {
      const q = over(i / (fr - 1), v);
      b.beam(q, [q[0] * 1.02, q[1] - 0.07, q[2]], 0.009, GOLD, { r2: 0.014, seg: 5 });
    }
  yield;
  b.mt = 7;
  yield* sculpted(
    b,
    [
      ell([0, -0.005, -0.04], [0.17, 0.06, 0.28], '#7a3f26', 0.05),
      ell([0, 0.09, -0.29], [0.16, 0.08, 0.06], '#7a3f26', 0.06),
      ell([0, 0.06, 0.2], [0.07, 0.09, 0.05], '#7a3f26', 0.05)
    ],
    0.034 * g,
    { box: [-0.26, -0.14, -0.42, 0.26, 0.24, 0.32], mt: 5 }
  );
  for (const s of [-1, 1]) {
    b.mt = 5;
    b.beam([s * 0.25, -0.12, 0], [s * 0.33, -0.5, 0.04], 0.014, '#5f3320', { seg: 6 });
    b.mt = 4;
    b.add(new Ring(0.055, 0.012, 6, 16), GOLD, [s * 0.335, -0.56, 0.04], [0, Math.PI / 2, 0]);
  }
  yield;
  b.mt = 5;
  b.add(new Ring(0.285, 0.016, 6, 30), trim, [0, -0.33, 0.1], [0, 0, 0], [0.97, 1.13, 1]);
  const br = i => {
    const a = -1.5 + (i / 8) * 3;
    return [Math.sin(a) * 0.27, -0.26 - Math.cos(a) * 0.04, 0.4 + Math.cos(a) * 0.35];
  };
  for (let i = 0; i < 8; i++) {
    b.mt = 5;
    b.beam(br(i), br(i + 1), 0.018, trim, { seg: 6 });
    b.mt = 4;
    if (i)
      b.blob(0.033, i % 2 ? GOLD : '#b9bcc4', ...br(i).map((v, j) => v + [0, -0.03, 0.02][j]), [1, 1.2, 0.6], {
        vary: 0,
        rough: 0
      });
    yield;
  }
}
// the bicycle somebody tied in place of the horse that went missing
function* bike(b) {
  const T = '#3f8f8a';
  b.mt = 4;
  const wheel = (y, z) => {
    b.mt = 8;
    b.add(new Ring(0.42, 0.035, 8, 34), '#2c2a2e', [0, y, z], [0, Math.PI / 2, 0]);
    b.mt = 4;
    b.add(new Ring(0.385, 0.014, 6, 34), '#a9abb3', [0, y, z], [0, Math.PI / 2, 0]);
    for (let i = 0; i < 14; i++) {
      const a = (i / 14) * TAU;
      b.beam([i % 2 ? 0.03 : -0.03, y, z], [0, y + Math.sin(a) * 0.38, z + Math.cos(a) * 0.38], 0.004, '#c8cad0', {
        seg: 4
      });
    }
    b.cyl(0.035, 0.035, 0.1, '#8d8f96', 0, y, z, [0, 0, Math.PI / 2], { seg: 12 });
  };
  wheel(-0.72, -0.5);
  wheel(-0.72, 0.62);
  const S = [0, -0.18, -0.2],
    B = [0, -0.74, 0],
    H = [0, -0.16, 0.42],
    R = [0, -0.72, -0.5];
  for (const [p, q, r] of [
    [S, B, 0.022],
    [S, H, 0.022],
    [B, H, 0.024],
    [B, R, 0.014],
    [S, R, 0.014],
    [[0, 0.02, 0.37], [0, -0.3, 0.48], 0.02]
  ])
    b.beam(p, q, r, T, { seg: 9 });
  yield;
  for (const s of [-1, 1]) b.beam([0, -0.3, 0.48], [s * 0.05, -0.72, 0.62], 0.014, T, { seg: 7 });
  b.tube(
    [
      [-0.28, 0.1, 0.2],
      [-0.2, 0.12, 0.34],
      [0, 0.04, 0.38],
      [0.2, 0.12, 0.34],
      [0.28, 0.1, 0.2]
    ],
    0.014,
    0.014,
    '#a9abb3',
    { per: 4 }
  );
  yield;
  b.mt = 8;
  for (const s of [-1, 1]) b.beam([s * 0.28, 0.1, 0.22], [s * 0.3, 0.095, 0.1], 0.024, '#8c4230', { seg: 9 });
  b.mt = 5;
  b.blob(0.14, '#5f3320', 0, -0.05, -0.2, [0.8, 0.35, 1.2], { rough: 0.02 });
  b.mt = 4;
  b.beam([0, -0.2, -0.2], [0, -0.06, -0.2], 0.016, '#a9abb3', { seg: 7 });
  b.cyl(0.1, 0.1, 0.02, '#8d8f96', 0.05, -0.74, 0, [0, 0, Math.PI / 2], { seg: 20 });
  for (const s of [-1, 1]) {
    b.beam([s * 0.07, -0.74, 0], [s * 0.07, -0.74 - s * 0.13, s * 0.1], 0.012, '#8d8f96', { seg: 6 });
    b.box(0.09, 0.025, 0.06, '#2c2a2e', s * 0.13, -0.74 - s * 0.13, s * 0.1);
  }
  yield;
  // rope round frame and pole
  b.mt = 5;
  for (let i = 0; i < 5; i++)
    b.add(new Ring(0.055, 0.015, 6, 14), '#cbb48a', [0, -0.24 + i * 0.03, 0.02], [Math.PI / 2 + 0.1 * (i % 2), 0, 0]);
}
const COATS = [
  [CREAM, '#8c5a34', RED, GOLD],
  ['#c98d5a', '#3d2a22', '#2f7f88', CREAM],
  ['#8fa9a8', '#efe0bd', '#c9962c', RED]
];
const roofY = r => C.H - 0.5 - 1.55 * (r / 5.4) ** 0.82; // how high the canvas is, that far from the middle
function* carouselSteps(X, { x, z, y, a = 0 }) {
  const { W } = X,
    mat = X.mat || W.lit,
    root = new THREE.Group(),
    turn = new THREE.Group();
  root.position.set(x, y, z);
  root.rotation.y = a;
  root.add(turn);
  const mesh = function* (b, p) {
    const m = new THREE.Mesh((yield* b.finishing()).geo, mat);
    m.castShadow = true;
    m.userData.always = true;
    p.add(m);
    return m;
  };
  // ---- what stands still: the round plinth with its painted teeth, and two steps up
  {
    const b = new Build(9701);
    b.mt = 3;
    b.add(
      new Turned(
        [
          [0, 0.34],
          [C.R + 0.16, 0.34],
          [C.R + 0.24, 0.27],
          [C.R + 0.22, -0.5],
          [0, -0.5]
        ].map(p => new THREE.Vector2(...p)),
        60
      ),
      '#8f8a7d',
      [0, 0, 0]
    );
    yield;
    b.mt = 7;
    const n = 30;
    for (let i = 0; i < n; i++) {
      const u = (i / n) * TAU,
        d = TAU / n,
        r = C.R + 0.255,
        tri = [P(u, r, 0.24), P(u + d, r, 0.24), P(u + d / 2, r, -0.06)];
      if (i % 11 === 6) continue;
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.Float32BufferAttribute([...tri[0], ...tri[1], ...tri[2]], 3));
      g.computeVertexNormals();
      b.add(g, i % 2 ? RED : GOLD, [0, 0, 0], [0, 0, 0], [1, 1, 1], 0, 0, 0.1);
      yield;
    }
    rim(b, C.R + 0.2, 0.3, 0.05, '#b08a2c', 30);
    for (let k = 0; k < 2; k++)
      at(b, 0, 0.17 + k * 0.17, C.R + 0.72 - k * 0.3, 0, () =>
        board(b, 1.9, 0.36, 0.09, k ? '#8a5f38' : '#a87849', { split: 1 })
      );
    yield;
    for (const s of [-1, 1]) at(b, s * 0.8, 0, C.R + 0.58, 0, () => b.box(0.09, 0.3, 0.62, '#5f4029', 0, 0.06, 0));
    for (const [u, w] of [
      [0.5, 1],
      [2.9, 1.2],
      [4, 0.8],
      [5.4, 1]
    ])
      moss(b, ...P(u, C.R + 0.15, 0.3), 0.55 * w, 0.3, 0.35);
    yield;
    yield* mesh(b, root);
  }
  // ---- what turns: boards laid like slices, the painted drum, the poles that carry the roof, the roof
  {
    const b = new Build(9702);
    for (let i = 0; i < 24; i++) {
      const u = (i / 24) * TAU,
        d = TAU / 48 - 0.006,
        O = [];
      for (const [r, q] of [
        [1.0, -d],
        [C.R, -d],
        [C.R + 0.03, 0],
        [C.R, d],
        [1.0, d]
      ])
        O.push([Math.cos(u + q) * r, Math.sin(u + q) * r]);
      b.mt = 2;
      const g0 = b.m;
      b.m = new THREE.Matrix4().makeRotationX(-Math.PI / 2).setPosition(0, C.deck, 0);
      plate(b, O, -0.09, 0, ['#8a5f38', '#a87849', '#96683e'][(i * 5) % 3], { bevel: 0.01, vary: 0.06 });
      b.m = g0;
      for (const r of [1.5, 3.1, 4.8]) nail(b, Math.cos(u) * r, -Math.sin(u) * r, 0.024, undefined, C.deck);
    }
    yield;
    b.mt = 2;
    b.add(new Ring(C.R - 0.08, 0.09, 8, 60), '#5f4029', [0, C.deck - 0.16, 0], [Math.PI / 2, 0, 0]);
    // drum: twelve panels, pink and cream, every other one with a clouded mirror in a gold frame
    for (let i = 0; i < 12; i++)
      at(b, 0, 0, 0, (i / 12) * TAU, () => {
        b.mt = 7;
        b.box(0.5, 5.9, 0.09, i % 2 ? CREAM : '#c75b63', 0, C.deck + 2.95, 0.95, [0, 0, 0], { vary: 0.04 });
        b.mt = 4;
        b.beam([0.26, C.deck, 0.97], [0.26, C.deck + 5.9, 0.97], 0.03, GOLD, { seg: 8 });
        if (i % 2) {
          const O = [];
          for (let k = 0; k < 22; k++) O.push([Math.cos((k / 22) * TAU) * 0.17, Math.sin((k / 22) * TAU) * 0.34]);
          const g0 = b.m;
          b.m = g0.clone().multiply(new THREE.Matrix4().setPosition(0, C.deck + 2.3, 0.99));
          plate(
            b,
            O.map(p => p.map(v => v * 1.17)),
            0,
            0.05,
            GOLD,
            { bevel: 0.018 }
          );
          b.mt = 1.1;
          plate(b, O, 0.03, 0.06, '#9fb8bd', { bevel: 0.006 });
          b.m = g0;
        } else {
          b.mt = 7;
          for (const e of [1.1, 2.3, 3.5, 4.9])
            b.add(
              new THREE.OctahedronGeometry(0.12, 0),
              i % 4 ? GOLD : '#2f7f88',
              [0, C.deck + e, 1.0],
              [0, 0, 0],
              [1, 1.5, 0.2]
            );
        }
      });
    yield;
    for (const yy of [0.12, 4.4, 5.85])
      b.add(new Ring(1.0, 0.07, 8, 40), GOLD, [0, C.deck + yy, 0], [Math.PI / 2, 0, 0]);
    // the roof: canvas stretched on ribs, sagging between them, with the sky coming through in three places
    const N = 16,
      E = 5.35,
      sag = u => 0.5 - 0.5 * Math.cos(u * N * TAU),
      top = (u, v) => {
        const r = 0.16 + v * (E - 0.16),
          t = u * TAU;
        return [
          Math.cos(t) * r,
          roofY(r) - sag(u) * 0.16 * Math.sin(Math.PI * Math.min(1, v * 1.1)) + 0.02 * Math.sin(t * 23 + v * 9),
          Math.sin(t) * r
        ];
      },
      torn = (u, v) => {
        for (const [a0, w, v0] of [
          [0.06, 0.042, 0.5],
          [0.42, 0.026, 0.28],
          [0.79, 0.05, 0.62]
        ])
          if (
            Math.abs(u - a0) < w * (0.7 + 0.3 * Math.sin(v * 40 + a0 * 9)) * Math.min(1, (v - v0) * 4) &&
            v > v0 &&
            v < 0.97
          )
            return true;
        return false;
      };
    b.mt = 5;
    yield* clothing(
      b,
      top,
      Build.lite ? 96 : 208,
      Build.lite ? 14 : 26,
      (u, v) => (torn(u, v) ? null : Math.floor(u * N) % 2 ? CREAM : RED),
      {
        th: 0.02,
        under: '#9a7a68'
      }
    );
    yield;
    for (const [u, v, c] of [
      [0.19, 0.55, '#2f7f88'],
      [0.55, 0.7, '#c9a04a'],
      [0.9, 0.4, '#8fa9a8']
    ])
      patch(b, top, u, u + 0.032, v, v + 0.13, c, -1);
    yield;
    // scallops along the edge, ragged, two of them gone
    for (let i = 0; i < 32; i++) {
      if (i === 9 || i === 22 || i === 23) continue;
      const u0 = i / 32;
      yield* clothing(
        b,
        (u, v) => {
          const t = (u0 + u / 32) * TAU,
            d = 0.25 + 0.34 * Math.sin(Math.PI * u) ** 0.6 * (i % 7 === 3 ? 0.55 : 1),
            r = E + 0.02 + 0.06 * Math.sin(v * 3 + i);
          return [Math.cos(t) * r, roofY(E) - 0.02 - v * d, Math.sin(t) * r];
        },
        7,
        5,
        i % 2 ? CREAM : RED,
        { th: 0.016, sway: 0.03 }
      );
      yield;
    }
    b.mt = 2;
    for (let i = 0; i < N; i++) {
      const u = (i / N) * TAU,
        Q = [0.1, 1.6, 3.4, E].map(r => P(u, r, roofY(r) - 0.06));
      b.tube(Q, 0.045, 0.035, '#6b4a2e', { per: 3 });
    }
    yield;
    for (const r of [2.6, E - 0.05])
      b.add(new Ring(r, 0.04, 7, 64), '#6b4a2e', [0, roofY(r) - 0.1, 0], [Math.PI / 2, 0, 0]);
    // the crown on top
    b.mt = 4;
    b.add(
      new Turned(
        [
          [0, 0.95],
          [0.05, 0.9],
          [0.14, 0.72],
          [0.15, 0.6],
          [0.06, 0.5],
          [0.08, 0.42],
          [0.3, 0.3],
          [0.36, 0.16],
          [0.3, 0.02],
          [0.5, -0.08],
          [0, -0.1]
        ].map(p => new THREE.Vector2(...p)),
        32
      ),
      GOLD,
      [0, C.H - 0.55, 0]
    );
    yield;
    yield* mesh(b, turn);
  }
  // ---- the riders: every one goes up and down on its own twisted pole
  const looks = [];
  for (const c of COATS) {
    const i = looks.length,
      b = new Build(9710 + i);
    yield* horseSteps(b, { c, k: i * 7 });
    looks.push((yield* b.finishing()).geo);
  }
  const bk = new Build(9720);
  yield* bike(bk);
  looks.push((yield* bk.finishing()).geo);
  const poleB = new Build(9721);
  poleB.mt = 4;
  {
    const h = roofY(C.ring) - C.deck;
    poleB.cyl(0.035, 0.035, h, GOLD, 0, h / 2, 0, [0, 0, 0], { seg: 14 });
    const Q = [];
    for (let i = 0; i <= 120; i++) Q.push([Math.cos(i * 0.55) * 0.036, (i / 120) * h, Math.sin(i * 0.55) * 0.036]);
    poleB.tube(Q, 0.014, 0.014, '#e0b552', { per: 1 });
    for (const q of [0.03, h - 0.08]) poleB.cyl(0.09, 0.11, 0.07, GOLD, 0, q, 0, [0, 0, 0], { seg: 18 });
  }
  const poleG = (yield* poleB.finishing()).geo,
    seats = Array.from({ length: C.n }, (_, i) => {
      const u = (i / C.n) * TAU + 0.2,
        g = new THREE.Group(),
        m = new THREE.Mesh(i === C.bike ? looks[3] : looks[i % 3], mat),
        p = new THREE.Mesh(poleG, mat);
      for (const q of [m, p]) {
        q.castShadow = true;
        q.userData.always = true;
      }
      g.position.set(Math.cos(u) * C.ring, 0, Math.sin(u) * C.ring);
      g.rotation.y = -u; // nose along the way it turns
      p.position.y = C.deck;
      g.add(m, p);
      turn.add(g);
      return { i, u, g, m, y: 0 };
    });
  X.scene.add(root);
  const bulbs = Array.from({ length: 32 }, (_, i) => P(((i + 0.5) / 32) * TAU, 5.42, roofY(5.35) + 0.02)),
    v = new THREE.Vector3();
  let sp = 0,
    spin = 0,
    on = false;
  const api = {
    root,
    seats,
    spot: new THREE.Vector3(x, y + 1.4, z),
    solid: { x, z, r: C.R + 0.3, y0: y - 1, y1: y + C.deck },
    power(w) {
      on = !!w;
    },
    get speed() {
      return sp;
    },
    // where somebody sitting there is now: the point they sit on, and the way they face
    seat(i, out) {
      const s = seats[i];
      s.m.getWorldPosition(out);
      return Math.atan2(Math.sin(a + spin - s.u), Math.cos(a + spin - s.u));
    },
    step(dt, T) {
      sp += ((on ? 1 : 0) - sp) * (1 - Math.exp(-dt * 0.7));
      spin -= sp * dt * 0.62;
      turn.rotation.y = spin;
      for (const s of seats) {
        s.y = s.i === C.bike ? 0 : Math.sin(spin * 3.4 + s.i * 2.2) * 0.26 * sp - (1 - sp) * (s.i % 3) * 0.12;
        s.m.position.y = C.deck + 1.36 + s.y;
        s.m.rotation.x = s.i === C.bike ? 0 : Math.cos(spin * 3.4 + s.i * 2.2) * 0.07 * sp;
        if (s.i === C.bike) s.m.position.y = C.deck + 1.17;
      }
    },
    draw(dot, T) {
      if (sp < 0.02) return;
      bulbs.forEach((p, i) => {
        const k = 0.5 + 0.5 * Math.sin(T * 5 - i * 1.57),
          c = Math.cos(spin + a),
          s = Math.sin(spin + a);
        v.set(x + p[0] * c + p[2] * s, y + p[1], z - p[0] * s + p[2] * c);
        dot(v, 0.75 + k * 0.5, 1, 0.78, 0.42, (0.35 + 0.5 * k) * sp);
      });
    }
  };
  api.step(0, 0);
  return api;
}
export const makeCarousel = paced(carouselSteps);
