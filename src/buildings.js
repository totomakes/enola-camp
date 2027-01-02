// Buildings, walkways and landmarks of Camp Enola, each sculpted from the game's own painting of it.
// Paintings are seen from the south-east: a left-hand face is +z here, a right-hand face is +x.
import { Ring, Tin, Tip, tube } from './look.js';
import * as THREE from 'three';
import { heap, BURST } from './heap.js';
import { ell, cap, chain, body, both, sculpt, hue, blend, sm, fleck } from './sculpt.js';
import { MT, own } from './look.js';
import { clump, limb } from './plants.js';
import {
  mark,
  brush,
  made,
  TAU,
  V,
  WOODS,
  WETS,
  CON,
  CON2,
  DARK,
  MOSS,
  MOSS2,
  IVY,
  IVY2,
  ROPE,
  TRUNK,
  INK,
  pick,
  rr,
  on,
  ink,
  slab,
  raw,
  plate,
  jag,
  paint,
  crack,
  skin,
  onto,
  rod,
  aside,
  dice,
  stone,
  timber,
  blot,
  drips,
  wall,
  rebar,
  tuftOf,
  moss,
  leafCloud,
  ivy,
  vineOn,
  cloth,
  patch,
  rope,
  wrap,
  coil,
  board,
  planks,
  post,
  ladder,
  tire,
  crateBox,
  pail,
  stormLamp,
  stumpSeat,
  bottle,
  frondFern,
  letters
} from './kit.js';
const R90 = Math.PI / 2;
export const TOP = 1.05;

// ---- the old tower: three storeys of cracked concrete, twin stairs climbing from the front corner
const scrubTree = (b, x, y, z, dx, dz, s) => {
  ink(b, 0.6, () => {
    b.beam([x, y - 0.5, z], [x + dx * 0.7 * s, y + 0.3 * s, z + dz * 0.7 * s], 0.1 * s, TRUNK, { r2: 0.08 * s });
    b.beam(
      [x + dx * 0.7 * s, y + 0.3 * s, z + dz * 0.7 * s],
      [x + dx * 1.1 * s, y + 1.1 * s, z + dz * 1.1 * s],
      0.08 * s,
      TRUNK,
      { r2: 0.05 * s }
    );
    b.beam(
      [x + dx * 0.7 * s, y + 0.3 * s, z + dz * 0.7 * s],
      [x + dx * 1.6 * s, y + 0.6 * s, z + dz * 1.6 * s],
      0.06 * s,
      TRUNK,
      { r2: 0.03 * s }
    );
  });
  for (const [k, h, r] of [
    [1.1, 1.5, 0.62],
    [1.65, 0.85, 0.42],
    [0.75, 1.1, 0.4]
  ]) {
    const p = [x + dx * k * s, y + h * s, z + dz * k * s];
    clump(b, ...p, r * s * 1.1, '#93954a', '#6c7538');
  }
};
const stairs = (b, x0, x1, y1, z, w, n) => {
  const at = t => [x0 + (x1 - x0) * t, y1 * t];
  for (const s of [-1, 1])
    board(b, [...at(-0.02), z + (s * w) / 2], [...at(1), z + (s * w) / 2], 0.3, 0.1, pick(b, WOODS), { vary: 0.03 });
  for (let i = 0; i < n; i++) {
    const [x, y] = at((i + 0.6) / n);
    b.box(0.34, 0.09, w * 0.96, pick(b, WOODS), x, y + 0.1, z, [0, (b.R() - 0.5) * 0.06, (b.R() - 0.5) * 0.08], {
      vary: 0.04
    });
  }
};
function oldTower(b) {
  const h = 2.35,
    yaw = k => k * R90,
    C = ['#b9b1a4', '#aca395', '#a59d91', '#b2aa9d'];
  // storeys: outline, windows
  const top = [
    // jagged crowns per side, left to right as you face it
    [
      [-h, 14.9],
      [h, 14.9],
      [h, 18.6],
      [1.55, 18.9],
      [1.35, 17.2],
      [1.0, 16.7],
      [0.7, 16.1],
      [0.2, 15.9],
      [-0.2, 16.5],
      [-0.35, 17.3],
      [-0.62, 17.6],
      [-0.7, 18.7],
      [-1.0, 18.5],
      [-1.2, 19.1],
      [-h, 18.9]
    ],
    [
      [-h, 14.9],
      [h, 14.9],
      [h, 18.8],
      [1.9, 19.3],
      [1.3, 19.0],
      [1.1, 18.2],
      [0.95, 16.9],
      [0.3, 16.0],
      [-0.2, 16.2],
      [-0.5, 15.7],
      [-1.1, 15.6],
      [-1.35, 16.3],
      [-1.5, 18.5],
      [-h, 18.6]
    ],
    [
      [-h, 14.9],
      [h, 14.9],
      [h, 19.3],
      [1.5, 19.6],
      [1.3, 18.7],
      [0.9, 18.5],
      [0.8, 17.6],
      [0.1, 17.3],
      [-0.3, 17.9],
      [-0.8, 17.7],
      [-1.0, 18.6],
      [-h, 18.8]
    ],
    [
      [-h, 14.9],
      [h, 14.9],
      [h, 18.9],
      [1.6, 18.6],
      [1.4, 17.8],
      [0.7, 17.5],
      [0.3, 18.2],
      [-0.3, 18.0],
      [-0.6, 19.0],
      [-1.4, 19.4],
      [-h, 19.3]
    ]
  ];
  const W = [
    [[[0.95, 6.7, 0.95, 1.7]], [[-0.1, 12, 0.95, 1.75]], [[-1.35, 16.9, 0.8, 1.6]]],
    [
      [[-0.95, 7, 0.95, 1.7]],
      [
        [-1.05, 11.7, 0.9, 1.7],
        [1.05, 12.3, 0.9, 1.7]
      ],
      []
    ],
    [[[0, 6.8, 1, 1.7]], [[0.9, 12, 0.95, 1.7]], [[1.2, 17, 0.8, 1.5]]],
    [[[0.6, 6.8, 1, 1.7]], [[-0.9, 12, 0.95, 1.7]], []]
  ];
  made(b, MT.PLAIN, () => slab(b, -h + 0.5, h - 0.5, -1, 14.8, -h + 0.5, h - 0.5, DARK, { vary: 0 })); // the dark inside
  for (let k = 0; k < 4; k++)
    on(b, [0, 0, 0], yaw(k), () =>
      on(b, [0, 0, h], 0, () => {
        wall(
          b,
          [
            [-h, -1],
            [h, -1],
            [h, 9.1],
            [-h, 9.1]
          ],
          W[k][0],
          0.42,
          C[k]
        );
        wall(
          b,
          [
            [-h, 9.1],
            [h, 9.1],
            [h, 14.9],
            [-h, 14.9]
          ],
          W[k][1],
          0.42,
          C[k]
        );
        const off = onto(b, () => wall(b, top[k], W[k][2], 0.42, C[k]));
        // chipped ledges between storeys
        for (const y of [9.1, 14.75])
          for (let i = 0; i < 6; i++) {
            if (b.R() < 0.12) continue;
            const x0 = -h - 0.2 + i * 0.85,
              x1 = Math.min(h + 0.2, x0 + 0.83);
            b.box(
              x1 - x0,
              rr(b, 0.34, 0.42),
              0.5,
              C[(k + 1) % 4],
              (x0 + x1) / 2,
              y + 0.02,
              0.02 + b.R() * 0.05,
              [0, 0, (b.R() - 0.5) * 0.04],
              { vary: 0.03 }
            );
          }
        // the old waterline, streaks and cracks
        made(b, MT.STONE, () =>
          ink(b, 0, () => {
            plate(
              b,
              [[-h, -1], [h, -1], ...jag(b, h, 3.6 + (k ? 0.7 : 0), -h, 4.3 - (k ? 0.9 : 0), 9, 0.5)],
              0.005,
              0.02,
              k % 2 ? '#3f4544' : '#5d6e6b'
            );
            plate(
              b,
              [[-h, -1], [h, -1], ...jag(b, h, 2.4, -h, 2.7, 9, 0.4)],
              0.02,
              0.03,
              k % 2 ? '#2f3433' : '#4b5b59'
            );
          })
        );
        drips(b, -h, h, 4.1, 0.9, 9, k % 2 ? '#3f4544' : '#5d6e6b');
        drips(b, -h, h, 9, 1.8, 10, '#8b8570', 0.015);
        drips(b, -h, h, 14.6, 1.6, 10, '#8b8570', 0.015);
        for (const [x, y, rx, ry] of [
          [-1.3, 7.4, 0.5, 0.8],
          [1.4, 10.4, 0.4, 0.6],
          [-1.2, 13.3, 0.5, 0.4],
          [0.3, 5.2, 0.7, 0.4],
          [1.7, 15.6, 0.3, 0.5]
        ])
          blot(b, x, y, rx, ry, C[(k + 2) % 4]);
        crack(b, 1.7, 13.9, 2);
        crack(b, -1.6, 9, 1.8);
        crack(b, -0.2, 5.9, 1.5);
        crack(b, 0.5, 16, 1.2);
        crack(b, 2, 8.4, 1.3, -1.9);
        off();
        // moss hanging off the ledges
        for (const [x, y, w, l] of [
          [-1.4, 14.9, 0.85, 1.7],
          [0.75, 9.3, 0.6, 1.5],
          [1.75, 14.9, 0.5, 2.2],
          [-2, 9.3, 0.35, 1],
          [1.9, 9.3, 0.45, 2.1]
        ])
          moss(b, x + (b.R() - 0.5) * 0.6, y + 0.12, 0.12, w, 0.26, l, { a: R90, col: '#8b8a42', c2: '#a09c4e' });
        vineOn(
          b,
          [
            [1.9, 16.2, 0.1],
            [1.7, 15, 0.4],
            [1.85, 14, 0.1],
            [1.55, 12.6, 0.08],
            [1.7, 11, 0.08],
            [1.45, 9.6, 0.3]
          ],
          0.06,
          '#8b8a42',
          '#a09c4e'
        );
      })
    );
  for (const [x, z, y] of [
    [h, h, 18.5],
    [-h, h, 18.8],
    [h, -h, 18.7],
    [-h, -h, 19.2],
    [-1.6, h, 18.7],
    [1.9, -h, 18.5]
  ])
    rebar(b, x * 0.92, y, z * 0.92, 3, 1.1, 0.5);
  // what is left of the top floor
  on(b, [0, 15, 0], [R90, 0, 0], () =>
    plate(
      b,
      jag(b, -h, -h, h, -h, 4, 0).concat([
        [h, 0.4],
        [1.2, 0.7],
        [0.9, 1.4],
        [0.1, 1.2],
        [-0.4, 1.9],
        [-1.4, 1.6],
        [-h, 2]
      ]),
      -0.15,
      0.15,
      '#8f887d'
    )
  );
  moss(b, -1.4, 15.2, -1.4, 0.7, 0.6, 0, { col: '#7a6b40', c2: '#8b8a42' });
  vineOn(
    b,
    [
      [-1.4, 15.2, -1.2],
      [-0.4, 15.3, -0.6],
      [0.5, 15.25, -0.9],
      [1.6, 15.6, -0.2],
      [2.2, 16.4, 0]
    ],
    0.05
  );
  for (let i = 0; i < 7; i++)
    b.box(rr(b, 0.2, 0.5), rr(b, 0.15, 0.3), rr(b, 0.2, 0.5), CON2, rr(b, -1.8, 1.4), 15.25, rr(b, -1.8, 0.3), [
      b.R(),
      b.R() * 3,
      b.R()
    ]);
  // stairs on the two front faces, landings on tall legs
  on(b, [0, 0, 0], 0, () => stairs(b, 2.3, -2.5, 7.45, h + 0.85, 1.05, 19));
  on(b, [0, 0, 0], R90, () => stairs(b, -2.3, 2.4, 8, h + 0.85, 1.05, 20));
  planks(b, -3.9, -2.2, h - 0.3, h + 1.6, 7.5, WOODS, { rag: 0.2, yaw: 0.1 });
  planks(b, h - 0.3, h + 1.6, -3.9, -2.1, 8.05, WOODS, { rag: 0.2, yaw: 0.1 });
  for (const [x, z, y] of [
    [-3.7, 2.4, 7.4],
    [-3.7, 3.8, 7.4],
    [-2.4, 3.8, 7.4],
    [-1.1, 3.75, 5.2],
    [3.8, -3.7, 9.4],
    [2.4, -3.7, 8],
    [3.8, -2.2, 9.2],
    [3.75, -0.9, 5.6]
  ])
    board(b, [x, -2, z], [x + (b.R() - 0.5) * 0.15, y, z], 0.17, 0.17, pick(b, WOODS));
  board(b, [3.8, 9, -3.8], [3.8, 9.1, -2.1], 0.1, 0.1, WOODS[0]);
  board(b, [3.8, 8.6, -3.8], [2.3, 8.65, -3.8], 0.1, 0.1, WOODS[0]);
  on(b, [2.6, 8, -2.9], 0, () => stairs(b, 0, -1.6, 2, -0.4, 0.8, 6));
  for (const [x, y, z] of [
    [-3.8, 7.5, 3.4],
    [-2.6, 7.5, 3.9],
    [3.9, 8, -3.2],
    [3.9, 8, -2.4]
  ])
    moss(b, x, y, z, 0.3, 0.3, 1.6, { col: '#8b8a42', c2: '#a09c4e' });
  scrubTree(b, -h, 8.4, 1.6, -1, 0.3, 1.15);
  scrubTree(b, h, 10.4, -2, 0.7, -0.6, 1.5);
  scrubTree(b, h, 15, -1.9, 0.7, -0.5, 1);
  b.solid(4.9, 15.15, 4.9);
  for (const s of [-1, 1]) {
    b.solid(0.5, 17.3, 4.9, s * 2.2, 14.9, 0);
    b.solid(4.9, 17.3, 0.5, 0, 14.9, s * 2.2);
  } // open at the top, so you can fly in b.solid(1.8, 7.6, 1.9, -3.05, 7.3, 3.2); b.solid(1.9, 8.2, 1.8, 3.2, 7.9, -3); for (let i = 0; i < 5; i++) { const t = (i + .5) / 5; b.solid(1, 7.45 * (t + .1), 1.05, 2.3 - 4.8 * t, 7.45 * t - 1, 3.2, 1); b.solid(1.05, 8 * (t + .1), 1, 3.2, 8 * t - 1, 2.3 - 4.7 * t, 1); }
}

// ---- the garden on the roof of a drowned building
const bed = (b, x, z, w, d, yaw, plant) =>
  on(b, [x, 0, z], yaw, () => {
    for (let k = 0; k < 3; k++) {
      for (const s of [-1, 1]) {
        b.box(w, 0.19, 0.1, pick(b, ['#8a5b41', '#7a4f39', '#96664a']), 0, 0.1 + k * 0.2, (s * d) / 2, [0, 0, 0], {
          vary: 0.04
        });
        b.box(0.1, 0.19, d, pick(b, ['#8a5b41', '#7a4f39', '#96664a']), (s * w) / 2, 0.1 + k * 0.2, 0, [0, 0, 0], {
          vary: 0.04
        });
      }
    }
    for (const s of [-1, 1])
      for (const q of [-1, 1]) b.box(0.13, 0.66, 0.13, '#6d4632', (s * w) / 2, 0.32, (q * d) / 2);
    b.box(w - 0.1, 0.1, d - 0.1, '#4b372b', 0, 0.53, 0);
    for (let i = 0; i < 8; i++)
      b.blob(0.09, '#5b4434', rr(b, -w * 0.4, w * 0.4), 0.58, rr(b, -d * 0.4, d * 0.4), [1, 0.5, 1], { d: 0 });
    on(b, [0, 0.57, 0], 0, () => plant(w, d));
  });
export const cabbage = (b, x, y, z, r) =>
  ink(b, 0.35, () => {
    for (const [n, t, c, s] of [
      [7, 0.35, '#5f9444', 1],
      [6, 0.8, '#7cb055', 0.8],
      [5, 1.15, '#9cc76c', 0.55]
    ])
      leafCloud(
        b,
        n,
        r * s,
        c,
        i => {
          const a = (i / n) * TAU + t;
          return [
            [x, y + 0.02, z],
            [Math.cos(a), t, Math.sin(a)]
          ];
        },
        { sway: 0.05, w: 0.55, vary: 0.07 }
      );
  });
export const tomato = (b, x, z, h) => {
  b.beam([x, 0, z], [x, h, z], 0.025, '#8b6a4a', { seg: 4 });
  ink(b, 0.3, () =>
    leafCloud(
      b,
      22,
      0.24,
      '#5c9444',
      () => {
        const y = b.R() * h,
          a = b.R() * TAU;
        return [
          [x + Math.cos(a) * 0.06, y, z + Math.sin(a) * 0.06],
          [Math.cos(a), 0.4, Math.sin(a)]
        ];
      },
      { sway: 0.15 }
    )
  );
  ink(b, 0.5, () => {
    for (let i = 0; i < 5; i++) {
      const a = b.R() * TAU;
      b.blob(0.1, '#d3422f', x + Math.cos(a) * 0.2, 0.15 + b.R() * h * 0.8, z + Math.sin(a) * 0.2, [1, 0.9, 1], {
        d: 1,
        rough: 0,
        vary: 0.04
      });
    }
  });
};
function gardenRuin(b) {
  const h = 2.9,
    H = 5.5,
    C = ['#aeaa9b', '#96938f', '#a5a194', '#9d998c'];
  const W = [
    [
      [-0.45, 3.55, 1.15, 1.6],
      [1.55, 3.35, 1, 1.35],
      [1.55, 1.15, 1, 1.25]
    ],
    [
      [-1.65, 3.1, 1, 1.4],
      [1.5, 3.5, 1.1, 1.45]
    ],
    [
      [-1.4, 3.4, 1, 1.4],
      [1.3, 3.4, 1, 1.4],
      [0, 1.2, 1, 1.2]
    ],
    [
      [-1, 3.4, 1, 1.4],
      [1.4, 1.3, 1, 1.3]
    ]
  ];
  made(b, MT.PLAIN, () => slab(b, -h + 0.45, h - 0.45, -1, H - 0.4, -h + 0.45, h - 0.45, DARK, { vary: 0 }));
  for (let k = 0; k < 4; k++)
    on(b, [0, 0, 0], k * R90, () =>
      on(b, [0, 0, h], 0, () => {
        const topEdge = k
          ? [
              [h, H + 0.45],
              [-h, H + 0.45]
            ]
          : [
              [h, H + 0.45],
              [-0.05, H + 0.45],
              [-0.2, H + 0.1],
              [-0.5, H - 0.05],
              [-0.75, H + 0.2],
              [-1.0, H + 0.1],
              [-1.15, H + 0.45],
              [-h, H + 0.45]
            ];
        const base =
          k === 1
            ? [
                [-h, -1],
                [-1.9, -1],
                [-1.75, 0.9],
                [-1.2, 1.2],
                [-0.6, 0.7],
                [-0.3, 0.2],
                [-0.1, -1],
                [h, -1],
                [h, 1.3],
                [h - 0.35, 1.6],
                [h - 0.5, 2.2],
                [h - 0.15, 2.7],
                [h, 3]
              ]
            : [
                [-h, -1],
                [h, -1]
              ];
        const off = onto(b, () => wall(b, [...base, ...topEdge], W[k], 0.4, C[k], { rough: 1 }));
        ink(b, 0.5, () => {
          for (let i = 0; i < 7; i++) {
            if (!k && (i === 2 || i === 3)) continue;
            const x = -h + ((i + 0.5) * h * 2) / 7;
            b.box(((h * 2) / 7) * 0.985, 0.3, 0.56, C[(k + i) % 4], x, H + 0.5, -0.12, [0, 0, (b.R() - 0.5) * 0.025], {
              vary: 0.02
            });
          }
        });
        ink(b, 0, () => {
          plate(b, [[-h, -1], [h, -1], ...jag(b, h, 0.8, -h, 1.1, 8, 0.5)], 0.005, 0.02, '#7f8069');
          paint(b, jag(b, -h, 2.45, h, 2.4, 9, 0.05), 0.018, '#6d6a60', 0.012);
        });
        drips(b, -h, h, H, 1.6, 12, '#858471', 0.012);
        for (let i = 0; i < 5; i++)
          blot(b, rr(b, -2.2, 2.2), rr(b, 0.8, 5), rr(b, 0.3, 0.7), rr(b, 0.2, 0.5), pick(b, C));
        blot(b, 0.1, 2.2, 0.55, 0.5, '#8a8770', 0.02);
        crack(b, 0.4, 5, 1.8);
        crack(b, -1.9, 4.6, 1.6);
        crack(b, 2.5, 2.4, 1.6);
        crack(b, -0.6, 2, 1.2, -0.8);
        off();
      })
    );
  // packed-earth roof with grass at the edges
  slab(b, -h + 0.2, h - 0.2, H - 0.3, H, -h + 0.2, h - 0.2, '#7f8a48');
  on(b, [0, H + 0.01, 0], [-R90, 0, 0], () => {
    blot(b, 0.1, 0, 1.5, 1.7, '#a88a68', 0.01);
    blot(b, -0.6, 0.5, 1.1, 1.3, '#b39472', 0.02);
    blot(b, 1.1, -0.9, 0.8, 0.7, '#a88a68', 0.02);
  });
  for (let i = 0; i < 26; i++) tuftOf(b, rr(b, -2.5, 2.5), H, rr(b, -2.5, 2.5), 5, 0.28, ['#8aa04c', '#6f8a40']);
  on(b, [0, H, 0], 0, () => {
    bed(b, -1.75, 0.8, 1.5, 2.0, 0, (w, d) => {
      for (const x of [-0.4, 0.4]) for (const z of [-0.6, 0, 0.6]) tomato(b, x, z, rr(b, 1.1, 1.6));
    });
    bed(b, -0.7, -1.85, 2.5, 1.1, 0, (w, d) => {
      for (let i = 0; i < 6; i++)
        board(b, [-1.1 + i * 0.44, 0, -0.4], [-1.05 + i * 0.44, 2.1, -0.5], 0.07, 0.05, '#94623f');
      for (const y of [1.2, 1.7]) board(b, [-1.3, y, -0.45], [1.3, y + 0.1, -0.45], 0.07, 0.05, '#94623f');
      for (const x of [-0.8, 0, 0.8])
        leafCloud(
          b,
          14,
          0.5,
          '#6da34c',
          i => {
            const a = i * 2.4;
            return [
              [x, 0, 0.1],
              [Math.cos(a) * 0.6, 1, Math.sin(a) * 0.6]
            ];
          },
          { w: 0.3 }
        );
    });
    bed(b, 1.85, -0.7, 1.3, 2.3, 0, (w, d) => {
      for (const z of [-0.7, 0, 0.7])
        leafCloud(
          b,
          12,
          0.6,
          '#7cb055',
          i => {
            const a = i * 2.4;
            return [
              [-0.25, 0, z],
              [Math.cos(a) * 0.5, 1, Math.sin(a) * 0.5]
            ];
          },
          { w: 0.34 }
        );
      for (const z of [-0.9, -0.45, 0, 0.45, 0.9]) {
        b.beam([0.35, 0, z], [0.35, 1.5, z], 0.03, '#7d8f4a', { seg: 4 });
        leafCloud(b, 9, 0.22, '#5f8f40', () => [
          [0.35, b.R() * 1.5, z],
          [b.R() - 0.5, 0.4, b.R() - 0.5]
        ]);
      }
    });
    bed(b, 1.2, 1.7, 2.2, 1.35, 0, () => {
      for (const [x, z] of [
        [-0.6, 0.25],
        [0, -0.3],
        [0.65, -0.2],
        [0.15, 0.38]
      ])
        cabbage(b, x, 0, z, 0.42);
    });
    bed(b, -0.35, 1.85, 0.7, 0.5, 0.1, () =>
      leafCloud(b, 7, 0.25, '#6da34c', i => [
        [0, 0, 0],
        [Math.cos(i), 1, Math.sin(i)]
      ])
    );
    pail(b, 0.95, 0, -2.2, 0.85);
    b.cyl(0.28, 0.22, 0.3, '#a5714c', 0.2, 0.15, -0.9, [0, 0, 0], { seg: 10 });
    b.cyl(0.23, 0.23, 0.02, '#6d8a40', 0.2, 0.3, -0.9, [0, 0, 0], { seg: 10 });
  });
  // pulley and pails on the left, ladder on the right
  board(b, [-2.35, H + 0.1, 2.3], [-2.35, H + 1.05, 2.4], 0.16, 0.16, '#8a5b41');
  board(b, [-2.35, H + 1, 1.7], [-2.35, H + 1, 3.75], 0.16, 0.18, '#96664a');
  b.add(new Ring(0.17, 0.05, 5, 12), '#5b5450', [-2.35, H + 0.55, 3.55], [0, R90, 0]);
  for (const [x, z, y] of [
    [-2.55, 3.55, 3.5],
    [-2.2, 3.6, 2.3],
    [-1.7, 3.6, 1.7]
  ]) {
    b.beam([-2.35, H + 0.5, 3.55], [x, y + 0.55, z], 0.025, '#8b6a4a', { seg: 4 });
    pail(b, x, y, z, 1.25);
  }
  ladder(b, [3.75, -0.2, 0.15], [2.95, H + 1.1, -0.15], 0.95, 13, 'z');
  ivy(b, -2.9, H + 0.55, 2.7, 1.2, 2.6, 'z', { out: -1.4 });
  ivy(b, -2.5, H + 0.6, 2.95, 1, 1.8);
  ivy(b, 2.0, H + 0.6, 2.95, 1.7, 2.2);
  ivy(b, 2.95, H + 0.6, -2.3, 1.4, 3.1, 'z', { n: 130 });
  ivy(b, 2.4, H + 0.6, -2.95, 1.2, 2.2, 'x', { out: -1 });
  for (const [x, z] of [
    [-2.6, 2.7],
    [2.1, 2.75],
    [2.75, -2.3],
    [0.9, -2.8]
  ])
    moss(b, x, H + 0.66, z, 0.7, 0.4, 0, { col: IVY, c2: IVY2 });
  b.solid(5.9, H + 0.05, 5.9);
  b.solid(1.6, H + 0.7, 2.1, -1.75, H, 0.8);
  b.solid(2.6, H + 0.7, 1.2, -0.7, H, -1.85);
  b.solid(1.4, H + 0.7, 2.4, 1.85, H, -0.7);
  b.solid(2.3, H + 0.7, 1.4, 1.2, H, 1.7);
}

// ---- the Blaze Bar: a patched orange tarp over a ring fire, a plank counter, stumps and crates
export const BAR_FIRE = [-0.35, 0.1, 0.25];
function blazeBar(b) {
  const P = 3.0,
    K = 5.1,
    cor = [
      [-P, 3.55, P],
      [P, 3.4, P],
      [P, 3.8, -P],
      [-P, 4.35, -P]
    ];
  // height of the tarp: corners tied to poles, the middle pushed up, edges sagging
  const T = (u, v) => {
    const a = cor[0],
      c = cor[1],
      d = cor[2],
      e = cor[3],
      y = (e[1] * (1 - u) + d[1] * u) * (1 - v) + (a[1] * (1 - u) + c[1] * u) * v,
      X = u * 2 - 1,
      Z = v * 2 - 1,
      r = Math.hypot(X + 0.1, Z + 0.1);
    return [
      X * P * (1 - 0.1 * (1 - Z * Z)),
      y +
        Math.max(0, 1 - r) ** 1.25 * (K - 3.4) -
        0.3 * (X * X * (1 - Z * Z) + Z * Z * (1 - X * X)) +
        Math.sin(u * 17) * 0.035 +
        Math.sin(v * 15) * 0.035,
      Z * P * (1 - 0.1 * (1 - X * X))
    ];
  };
  cloth(
    b,
    T,
    14,
    14,
    (u, v) => {
      const X = u * 2 - 1,
        Z = v * 2 - 1;
      return Z > Math.abs(X) ? '#d05a30' : X > Math.abs(Z) ? '#b94232' : X < -Math.abs(Z) ? '#c65330' : '#a03b2b';
    },
    { sway: 0.06, under: '#7d3225', vary: 0.05 }
  );
  for (const [u0, u1, v0, v1, c] of [
    [0.1, 0.27, 0.5, 0.68, '#b98a63'],
    [0.36, 0.62, 0.74, 0.97, '#e0994e'],
    [0.7, 0.92, 0.5, 0.72, '#8d3a3a'],
    [0.76, 0.92, 0.16, 0.3, '#a5774f'],
    [0.12, 0.24, 0.2, 0.32, '#b98a63']
  ])
    patch(b, T, u0, u1, v0, v1, c, T(0.5, 0.5) && -1);
  // poles lashed at the corners, guy lines, a tall one through the middle at the back
  const lean = 0.25;
  for (const [x, y, z] of cor) {
    const sx = Math.sign(x),
      sz = Math.sign(z);
    b.beam([x + sx * 0.35, -0.5, z + sz * 0.1], [x - sx * 0.05, y + 0.75, z], 0.13, TRUNK, { r2: 0.1, seg: 7 });
    wrap(b, x, y + 0.1, z, 0.14, 3);
    rope(b, [x, y + 0.15, z], [x + sx * 1.05, 0.05, z + sz * 0.95], 0, 0.03);
    board(b, [x + sx * 1.05, -0.2, z + sz * 0.95], [x + sx * 1.15, 0.3, z + sz * 1.05], 0.1, 0.1, TRUNK);
    vineOn(
      b,
      [
        [x + sx * 0.4, 0.1, z + 0.12],
        [x + sx * 0.2, 0.9, z - 0.12],
        [x + sx * 0.25, 1.7, z + 0.13],
        [x + sx * 0.05, 2.6, z - 0.1],
        [x, y, z + 0.12]
      ],
      0.03,
      '#5f7a35',
      IVY
    );
  }
  for (const [x, z] of [
    [-3, -0.6],
    [0.4, -3]
  ]) {
    b.beam([x * 1.05, -0.5, z * 1.05], [x * 0.98, 4.9, z * 0.98], 0.12, TRUNK, { r2: 0.09, seg: 7 });
    wrap(b, x, 4.05, z, 0.13, 2);
  }
  b.beam([-1.35, -0.4, -1.35], [-0.3, K + 0.75, -0.3], 0.13, TRUNK, { r2: 0.1, seg: 7 });
  wrap(b, -0.32, K + 0.12, -0.32, 0.15, 3);
  vineOn(
    b,
    [
      [-0.3, K + 0.3, -0.2],
      [0.1, K - 0.3, 0.5],
      [0.4, K - 0.9, 1.1],
      [0.5, 3.9, 1.9]
    ],
    0.035,
    '#5f7a35',
    IVY
  );
  vineOn(
    b,
    [
      [2.4, 3.9, -1.9],
      [1.8, 4.0, -1.3],
      [1.4, 4.1, -1.6],
      [1.9, 3.9, -2.4]
    ],
    0.035,
    '#5f7a35',
    IVY
  );
  vineOn(
    b,
    [
      [-2.3, 3.7, 2.6],
      [-2.2, 3.2, 3.0],
      [-2.4, 2.7, 3.0]
    ],
    0.03,
    '#5f7a35',
    IVY
  );
  // string lights along the two front edges
  for (const [a, c] of [
    [cor[0], cor[1]],
    [cor[1], cor[2]]
  ]) {
    const p = rope(b, [a[0], a[1] - 0.05, a[2]], [c[0], c[1] - 0.05, c[2]], 0.5, 0.018, '#2b3a33', 14);
    p.slice(1, -1).forEach((q, i) => {
      if (i % 2) return;
      b.cyl(0.025, 0.03, 0.07, INK, q[0], q[1] - 0.05, q[2], [0, 0, 0], { seg: 5 });
      ink(b, 0.4, () =>
        b.blob(0.075, '#fff0cf', q[0], q[1] - 0.15, q[2], [1, 1.15, 1], { d: 1, rough: 0, glow: 2.2, vary: 0 })
      );
    });
  }
  // ring of river stones, burning logs
  const [fx, fy, fz] = BAR_FIRE;
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * TAU;
    b.blob(
      0.24,
      pick(b, ['#8d8591', '#7c7683', '#9b939c']),
      fx + Math.cos(a) * 0.82,
      0.1,
      fz + Math.sin(a) * 0.82,
      [1.1, 0.8, 0.9],
      { rough: 0.25 }
    );
  }
  b.cyl(0.7, 0.75, 0.06, '#38302d', fx, 0.06, fz, [0, 0, 0], { seg: 12 });
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * TAU + 0.3;
    b.beam(
      [fx + Math.cos(a) * 0.55, 0.08, fz + Math.sin(a) * 0.55],
      [fx - Math.cos(a) * 0.1, 0.42, fz - Math.sin(a) * 0.1],
      0.075,
      i % 2 ? '#8a5638' : '#5b3b2c',
      { glow: 0.4 }
    );
  }
  // the counter: weathered boards, bottles and a jar
  on(b, [1.75, 0, -0.15], 0.06, () => {
    for (let i = 0; i < 9; i++) {
      const z = -1.5 + ((i + 0.5) * 3) / 9;
      for (const s of [-1, 1])
        b.box(
          0.09,
          1.12 + (b.R() - 0.5) * 0.08,
          0.31,
          pick(b, ['#8b8178', '#9a8f84', '#7a7068']),
          s * 0.36,
          0.52,
          z,
          [(b.R() - 0.5) * 0.03, 0, 0],
          { vary: 0.05 }
        );
    }
    for (const s of [-1, 1])
      for (const x of [-0.18, 0.18]) b.box(0.32, 1.1, 0.09, '#857a70', x, 0.52, s * 1.48, [0, 0, 0], { vary: 0.05 });
    ink(b, 0, () => {
      for (const z of [-0.9, 0.2, 1.1]) b.box(0.03, 0.4, 0.12, DARK, 0.4, rr(b, 0.3, 0.8), z);
    });
    planks(b, -0.52, 0.52, -1.68, 1.68, 1.15, ['#a3988c', '#93887d', '#b0a498'], { n: 4, rag: 0.02 });
    on(b, [0.42, 0.55, 1.0], [0, R90, 0.1], () =>
      plate(
        b,
        [
          [-0.18, -0.2],
          [0.18, -0.2],
          [0.18, 0.2],
          [-0.18, 0.2]
        ],
        0,
        0.03,
        '#b39c7a'
      )
    );
    for (const [x, z, h, c] of [
      [-0.2, 1.35, 0.42, '#7d4a33'],
      [0.1, 1.2, 0.4, '#8a5338'],
      [-0.25, 0.95, 0.62, '#4f7a4a'],
      [0.05, 0.8, 0.66, '#5b8a52'],
      [0.28, 0.95, 0.38, '#7d8f86'],
      [0.2, 0.55, 0.4, '#9a5a3c'],
      [-0.15, -0.75, 0.6, '#6d9a5f'],
      [0.05, -1.0, 0.72, '#4f7a4a'],
      [0.3, -0.7, 0.42, '#8fa39a']
    ])
      bottle(b, x, 1.22, z, h, c);
    b.cyl(0.17, 0.17, 0.42, '#b9c4c0', 0, 1.43, -1.35, [0, 0, 0], { seg: 10, glow: 0.2 });
    b.cyl(0.14, 0.14, 0.08, '#8d8f8a', 0, 1.68, -1.35, [0, 0, 0], { seg: 10 });
  });
  stumpSeat(b, 2.95, 0.75, 0.34, 0.62, 0, 6);
  stumpSeat(b, 3.05, -1.0, 0.32, 0.8);
  stumpSeat(b, -1.95, -1.1, 0.33, 0.85);
  stumpSeat(b, -2.15, 0.15, 0.35, 0.72);
  crateBox(b, 0.92, -1.55, 0, 1.35, 0.1);
  crateBox(b, 0.88, 0.15, 0, 2.35, -0.12);
  crateBox(b, 0.85, -0.7, 0, -2.3, 0.2);
  tuftOf(b, 2.6, 0, 1.5, 8, 0.4);
  tuftOf(b, -2.7, 0, 2.4, 10, 0.45);
  tuftOf(b, 0.9, 0, -1.9, 8, 0.4);
  b.solid(1.05, 1.3, 3.4, 1.75, -1, -0.15);
  b.solid(0.9, 0.95, 0.9, -1.55, -1, 1.35);
  b.solid(0.9, 0.9, 0.9, 0.15, -1, 2.35);
  for (const [x, y, z] of cor) b.post(0.2, y, x, z);
  b.solid(5, 4.6, 5, 0, 3.75, 0);
}

// ---- lattice mast, dishes, ivy at its feet
function antennaMast(b) {
  const h = 21,
    w = y => 1.2 - 0.85 * Math.min(1, y / 15.5) - (y > 15.5 ? (y - 15.5) * 0.012 : 0),
    RU = ['#8f4f3a', '#7d4433', '#a15c42'];
  on(b, [0, 0, 0], 0.0, () => {
    plate3(b, 3.7, 0.75, '#a89c93');
    ink(b, 0.5, () => {
      for (const x of [-1, 1])
        for (const z of [-1, 1]) {
          b.box(0.62, 0.16, 0.62, '#8a7d76', x * 1.2, 0.62, z * 1.2);
          b.cyl(0.06, 0.06, 0.14, INK, x * 1.42, 0.74, z * 1.2, [0, 0, 0], { seg: 5 });
          b.cyl(0.06, 0.06, 0.14, INK, x * 1.2, 0.74, z * 1.42, [0, 0, 0], { seg: 5 });
        }
    });
  });
  const P = [
      [-1, -1],
      [1, -1],
      [1, 1],
      [-1, 1]
    ],
    N = 15;
  ink(b, 0.55, () => {
    for (let i = 0; i < N; i++) {
      const y = 0.65 + (i * (h - 0.65)) / N,
        y2 = 0.65 + ((i + 1) * (h - 0.65)) / N,
        a = w(y),
        c = w(y2);
      for (let k = 0; k < 4; k++) {
        const p = P[k],
          q = P[(k + 1) % 4];
        board(b, [p[0] * a, y, p[1] * a], [p[0] * c, y2, p[1] * c], 0.15, 0.15, pick(b, RU), { vary: 0.08 });
        board(b, [p[0] * a, y, p[1] * a], [q[0] * c, y2, q[1] * c], 0.07, 0.05, pick(b, RU));
        board(b, [q[0] * a, y, q[1] * a], [p[0] * c, y2, p[1] * c], 0.07, 0.05, pick(b, RU));
        board(b, [p[0] * a, y, p[1] * a], [q[0] * a, y, q[1] * a], 0.08, 0.08, pick(b, RU));
      }
    }
  });
  b.box(0.95, 0.16, 0.95, RU[0], 0, h, 0);
  b.cyl(0.05, 0.09, 1.9, '#8d8580', 0, h + 0.9, 0);
  b.blob(0.24, '#cfc7ba', 0, h + 2, 0, [1, 1, 1], { d: 2, rough: 0, vary: 0.04 });
  // dishes: round, slightly cupped, on arms
  for (const [y, a, r] of [
    [18.6, 2.6, 0.78],
    [19.4, -0.55, 0.58],
    [14.2, 0.15, 0.78]
  ]) {
    const c = w(y),
      X = Math.cos(a),
      Z = Math.sin(a),
      d = c + 0.55;
    b.beam([X * c * 0.8, y, Z * c * 0.8], [X * d, y, Z * d], 0.07, INK);
    b.box(0.3, 0.34, 0.3, '#6d6664', X * (d - 0.05), y, Z * (d - 0.05), [0, -a, 0]);
    on(b, [X * (d + 0.12), y, Z * (d + 0.12)], [0, -a + R90, 0], () => {
      const g = new THREE.SphereGeometry(r * 1.5, 24, 14, 0, TAU, 0, 0.73);
      g.translate(0, -r * 1.5, 0);
      g.rotateX(-R90);
      b.add(g, '#cbc5bb', [0, 0, 0.05], [0, 0, 0], [1, 1, 1], 0, 0, 0.03);
      b.add(new Ring(r, 0.045, 5, 18), '#8d8781', [0, 0, 0.42 - r * 0.55]);
      b.beam([0, 0, -0.1], [0, 0, 0.62], 0.03, INK, { seg: 4 });
      b.blob(0.07, '#8d8781', 0, 0, 0.64, [1, 1, 1], { d: 0 });
    });
  }
  for (let s = 0; s < 4; s++) {
    const p = P[s],
      pts = [];
    for (let i = 0; i < 9; i++) {
      const y = 0.5 + i * rr(b, 0.75, 1.05),
        a = w(y);
      pts.push([p[0] * a + (b.R() - 0.5) * 0.35, y, p[1] * a + (b.R() - 0.5) * 0.35]);
    }
    vineOn(b, pts, 0.05, '#6b7538', IVY2);
    ink(b, 0.3, () =>
      leafCloud(
        b,
        55,
        0.27,
        s % 2 ? IVY : IVY2,
        () => {
          const q = pick(b, pts);
          return [
            [q[0] + (b.R() - 0.5) * 0.4, q[1] - b.R() * 0.5, q[2] + (b.R() - 0.5) * 0.4],
            [b.R() - 0.5, b.R() - 0.7, b.R() - 0.5]
          ];
        },
        { sway: 0.1 }
      )
    );
  }
  b.solid(3.7, 0.7, 3.7);
  b.solid(2.2, 9, 2.2);
  b.solid(1.1, 19.5, 1.1);
}
// concrete footing with worn corners
const plate3 = (b, w, h, col) => {
  const s = w / 2,
    c = 0.25;
  on(b, [0, h, 0], [R90, 0, 0], () =>
    plate(
      b,
      [
        [-s + c, -s],
        [s, -s],
        [s, s - c],
        [s - c, s],
        [-s * 0.2, s],
        [-s * 0.3, s - 0.15],
        [-s, s],
        [-s, -s + c]
      ],
      0,
      h + 0.5,
      col,
      { bevel: 0.06 }
    )
  );
  on(b, [0, h + 0.01, 0], [-R90, 0, 0], () => {
    crack(b, -0.8, -1, 1.2, 0.5);
    crack(b, 1, 1.2, 1, -2.5);
  });
};

// ---- the stash: a cracked concrete block, barred door, sprayed tags
function stashBunker(b) {
  const X = 2,
    Z = 1.8,
    H = 3.1,
    C = '#b5ada2',
    C2 = '#97908d';

  b.w = 1; // one solid block, packed to the brim: the walls are a single ring with a broken lip, so no two faces ever share a place
  made(b, MT.STONE, () => {
    const T = H - 0.1,
      g = new THREE.BoxGeometry(X * 2, T + 0.6, Z * 2, 14, 12, 12);
    own(g);
    b.add(g, C, [0, (T - 0.6) / 2, 0], [0, 0, 0], [1, 1, 1], 0, 0, 0.04);
    const n = 88,
      w = 0.12,
      P = [],
      at = i => {
        const u = ((((i % n) + n) % n) / n) * 4,
          k = Math.floor(u),
          t = u - k,
          c = [
            [-1, -1],
            [1, -1],
            [1, 1],
            [-1, 1],
            [-1, -1]
          ];
        return [c[k][0] + (c[k + 1][0] - c[k][0]) * t, c[k][1] + (c[k + 1][1] - c[k][1]) * t];
      },
      lip = Array.from({ length: n }, (_, i) => {
        const [x, z] = at(i),
          bite =
            Math.exp(-((x - 0.4) ** 2 + (z - 1) ** 2) * 1.6) * 0.3 +
            Math.exp(-((x - 1) ** 2 * 3 + (z - 0.4) ** 2 * 4)) * 0.3;
        return Math.max(T + 0.02, H + 0.13 - bite - b.R() * 0.07 - (b.R() < 0.1 ? 0.1 : 0));
      }),
      quad = (a, c, d, e) => P.push(...a, ...c, ...d, ...a, ...d, ...e);
    for (let i = 0; i < n; i++) {
      const p = at(i),
        q = at(i + 1),
        h = lip[i],
        k = lip[(i + 1) % n],
        O = (v, y) => [v[0] * X, y, v[1] * Z],
        I = (v, y) => [v[0] * (X - w), y, v[1] * (Z - w)];
      quad(O(p, h), O(q, k), O(q, T), O(p, T));
      quad(I(q, k), I(p, h), I(p, T), I(q, T));
      quad(O(q, k), O(p, h), I(p, h), I(q, k));
    }
    raw(b, P, C2, { vary: 0.05 });
  });
  for (const [x, y, z, w, r] of [
    [2.35, 0.1, 1.95, 0.5, 0.9],
    [-1.75, 0.08, 2.25, 0.42, 1.7],
    [2.6, 0.08, -0.55, 0.36, 2.2]
  ])
    made(b, MT.STONE, () => chunk(b, w, 0.26, w * 0.8, C, x, y, z, [0.2, r, 0.15], 0.1));
  // the heart of the pile, dark, under the loose caps
  {
    const n = 100,
      S = 6.8 / n,
      P = [],
      h = (x, z) => {
        const v = heap(x, z);
        return v > -0.5 ? v - 0.035 : null;
      };
    for (let j = 0; j < n; j++)
      for (let i = 0; i < n; i++) {
        const x = -2.4 + i * S,
          z = -2.0 + j * S,
          q = [
            [x, z],
            [x, z + S],
            [x + S, z + S],
            [x + S, z]
          ].map(([a, c]) => [a, h(a, c), c]);
        if (q.some(p => p[1] === null)) continue;
        const v = q.map(p => p[1]);
        if (Math.max(...v) - Math.min(...v) > 0.5) continue;
        for (const k of [0, 1, 2, 0, 2, 3]) P.push(...q[k]);
      }
    made(b, MT.METAL, () => raw(b, P, '#5a3a2c', { vary: 0.5 }));
  }
  // the side wall burst: caps are jammed in the hole, see stash.js
  on(b, [X, 0, 0], R90, () =>
    ink(b, 0, () => {
      plate(
        b,
        BURST.map(([u, v]) => [u * 1.07, 0.95 + (v - 0.95) * 1.06]),
        0.021,
        0.034,
        C2
      );
      plate(b, BURST, 0.03, 0.04, '#1c1512', { vary: 0 });
    })
  );
  on(b, [X, 0, 0], R90, () => {
    ink(b, 0, () =>
      plate(
        b,
        [
          [-Z * 0.95, -0.6],
          [Z * 0.95, -0.6],
          [Z * 0.95, H - 0.3],
          [-Z * 0.95, H - 0.2]
        ],
        0.0,
        0.02,
        C2
      )
    );
    for (let i = 0; i < 6; i++)
      blot(
        b,
        rr(b, -1.4, 1.4),
        rr(b, 0.4, 2.6),
        rr(b, 0.2, 0.6),
        rr(b, 0.2, 0.4),
        pick(b, ['#a29a96', '#8b8582']),
        0.025
      );
    crack(b, 0.5, 2.9, 2.4, -1.4, 0.03);
    crack(b, -0.9, 2.7, 1.3, -1.2, 0.03);
    crack(b, 1.2, 1.8, 1.6, -2.2, 0.03);
    // tags
    const S = (p, r, c, z) => ink(b, 0, () => paint(b, p, r, c, z));
    S(
      [
        [-1.25, 1.35],
        [-0.7, 1.75],
        [-0.2, 2.1],
        [0.05, 1.6],
        [-0.55, 1.05],
        [-1.0, 0.85],
        [-0.5, 1.5],
        [0.1, 1.85],
        [0.5, 2.0]
      ],
      0.075,
      '#3f7f9e',
      0.035
    );
    S(
      [
        [-1.35, 1.8],
        [-0.85, 1.25],
        [-0.35, 1.0],
        [0.35, 1.35],
        [-0.1, 1.0],
        [0.6, 1.6]
      ],
      0.06,
      '#3f7f9e',
      0.036
    );
    S(
      [
        [-1.15, 0.75],
        [-0.95, 1.05],
        [-0.5, 1.0],
        [-0.3, 1.55],
        [-0.7, 1.75],
        [-0.95, 1.35],
        [-0.45, 1.3],
        [-0.1, 1.8],
        [0.2, 1.55],
        [-0.15, 1.1]
      ],
      0.05,
      '#e3a23f',
      0.045
    );
    S(
      [
        [0.65, 1.95],
        [0.95, 2.25],
        [1.1, 1.75]
      ],
      0.045,
      '#e3a23f',
      0.045
    );
    S(
      [
        [1.05, 2.3],
        [1.35, 2.3],
        [1.25, 1.95],
        [1.55, 2.4]
      ],
      0.045,
      '#e3a23f',
      0.045
    );
    drips(b, -1.1, 0.4, 1.1, 0.4, 5, '#3f7f9e', 0.035);
  });
  // back and left keep a few marks too
  for (const y of [Math.PI, -R90])
    on(b, [0, 0, 0], y, () =>
      on(b, [0, 0, y > 0 ? Z : X], 0, () => {
        crack(b, 0.3, 2.7, 2, -1.5, 0.02);
        crack(b, -0.8, 1.9, 1.4, -1, 0.02);
        drips(b, -1.4, 1.4, 2.9, 1.2, 8, '#8b8570', 0.02);
        for (let i = 0; i < 4; i++) blot(b, rr(b, -1.2, 1.2), rr(b, 0.4, 2.6), 0.5, 0.35, '#a49c91', 0.015);
      })
    );
  on(b, [0, 0, Z], 0, () => {
    crack(b, -1.55, 2.9, 0.9, -1.4, 0.02);
    crack(b, 1.35, 3.0, 2.6, -1.5, 0.02);
    blot(b, -1.65, 1.3, 0.16, 0.4, '#7fa9b0', 0.02);
    blot(b, 1.55, 0.75, 0.22, 0.3, '#6d9fae', 0.02);
    ink(b, 0, () => {
      paint(
        b,
        [
          [1.2, 2.35],
          [1.25, 1.9],
          [1.45, 2.2],
          [1.6, 1.7]
        ],
        0.05,
        '#e3a23f',
        0.025
      );
    });
    drips(b, -1.9, 1.9, 2.9, 0.7, 9, '#8b8570', 0.015);
    // door frame, dark cell, bars, lock
    const x0 = -1.35,
      x1 = 0.95;
    slab(b, x0, x1, -0.5, 2.4, -0.02, 0.03, DARK, { vary: 0 });
    for (const [a, c, d, e] of [
      [x0 - 0.1, x0 + 0.32, -0.5, 2.55],
      [x1 - 0.3, x1 + 0.14, -0.5, 2.55],
      [x0 - 0.1, x1 + 0.14, 2.1, 2.55]
    ])
      slab(b, a, c, d, e, -0.05, 0.3, '#a69f94');
    crack(b, x1 - 0.1, 1.7, 1, -1.5, 0.31);
    ink(b, 0.4, () => {
      for (let i = 0; i < 6; i++)
        b.cyl(0.055, 0.055, 2.25, '#6b6863', x0 + 0.46 + i * 0.25, 0.97, 0.15, [0, 0, 0], { seg: 6 });
      for (const y of [0.25, 0.95, 1.65, 2.0]) slab(b, x0 + 0.32, x1 - 0.3, y, y + 0.09, 0.1, 0.22, '#5c5955');
      slab(b, x0 + 0.32, x0 + 0.42, -0.4, 2.1, 0.1, 0.22, '#5c5955');
      slab(b, x1 - 0.4, x1 - 0.3, -0.4, 2.1, 0.1, 0.22, '#5c5955');
      slab(b, x1 - 0.62, x1 - 0.3, 0.85, 1.2, 0.16, 0.3, '#8a8781');
      b.add(new Ring(0.09, 0.03, 5, 10), '#9c9993', [x1 - 0.46, 0.8, 0.33]);
      slab(b, x1 - 0.58, x1 - 0.34, 0.5, 0.78, 0.26, 0.42, '#a9a59d', { glow: 0.3 });
      b.box(0.04, 0.1, 0.04, INK, x1 - 0.46, 0.63, 0.43);
    });
    moss(b, -0.55, 2.6, 0.18, 0.35, 0.16, 0.35, { a: R90 });
    moss(b, 0.45, 2.58, 0.18, 0.28, 0.15, 0.5, { a: R90 });
  });
  for (const [x, z, rx, rz, l] of [
    [-0.6, -1.2, 1.1, 0.5, 0],
    [0.4, -1.35, 0.9, 0.4, 0],
    [1.45, -1.0, 0.5, 0.75, 0.7],
    [1.6, 0.1, 0.3, 0.5, 0.6],
    [-1.7, 1.2, 0.3, 0.5, 0.7]
  ].filter(q => q[1] < -0.9 || Math.abs(q[0]) > 1.55))
    moss(
      b,
      Math.abs(x) > 1.4 ? Math.sign(x) * 1.92 : x,
      H + 0.16,
      z < -0.9 ? -1.72 : z,
      Math.min(rx, 0.5),
      Math.min(rz, 0.2),
      l
    );
  for (let i = 0; i < 9; i++) tuftOf(b, rr(b, -1.8, 2), 0, i % 2 ? Z + 0.15 : rr(b, -1.5, 1.7), 6, 0.45);
  b.solid(4.05, H + 0.9, 3.65);
  b.post(1.15, 0.8, -0.2, 2.3);
  b.post(0.95, 0.8, 2.3, 0.8);
}

// ---- the painted wall: four faces, a blank square waiting, the pink pennant
function photoWall(b) {
  const L = 4.5,
    H = 2.95;
  on(b, [0, 0, 0], R90, () => {
    const out = [
      [-L, -0.6],
      [L, -0.6],
      [L, 0.9],
      [L + 0.08, 1.6],
      [L - 0.05, H - 0.1],
      [L - 0.5, H + 0.08],
      [1.6, H],
      [1.45, H - 0.12],
      [0.6, H + 0.02],
      [-0.9, H],
      [-1.05, H - 0.14],
      [-1.9, H],
      [-L + 0.25, H + 0.02],
      [-L, H - 0.2],
      [-L + 0.1, 1.4],
      [-L, 0.9]
    ];
    on(b, [0, 0, 0.3], 0, () => {
      plate(b, out, -0.6, 0, '#bdb6aa', { bevel: 0.06, vary: 0.015 });
      for (const [x, y, rx, ry, c] of [
        [-3.3, 0.5, 0.8, 0.4, '#c9a7a4'],
        [-1.4, 0.55, 1.1, 0.35, '#caa3a5'],
        [0.5, 0.4, 0.9, 0.3, '#c4b4b2'],
        [-2.2, 2.3, 0.8, 0.4, '#cbc4b8'],
        [0.4, 2.4, 0.9, 0.35, '#aaa397'],
        [2.2, 0.5, 0.9, 0.4, '#aaa397'],
        [3.9, 2.2, 0.4, 0.7, '#aaa397']
      ])
        blot(b, x, y, rx, ry, c);
      for (const x of [-2.55, 1.25]) crack(b, x, 2.9, 2.6, -1.5);
      crack(b, 2.6, 2.8, 2.4, -1.6);
      crack(b, -L + 0.3, 2.2, 1.7, -1.4);
      drips(b, -L, L, 2.9, 0.8, 14, '#a29b8c');
      const line = (b, pts, r, col, z) => {
          const C = new THREE.CatmullRomCurve3(
              pts.map(p => V(p[0], p[1], z)),
              false,
              'centripetal'
            ),
            P = C.getPoints(Math.max(8, pts.length * 4));
          made(b, MT.PLAIN, () => {
            on(b, [0, 0, 0], [0, 0, 0], () => {
              for (let i = 1; i < P.length; i++) {
                const a = P[i - 1],
                  q = P[i];
                b.beam([a.x, a.y, z], [q.x, q.y, z], r * 0.95, col, { vary: 0.015 });
                b.add(
                  new THREE.SphereGeometry(r * 0.95, 10, 6),
                  col,
                  [q.x, q.y, z],
                  [0, 0, 0],
                  [1, 1, 0.9],
                  0,
                  0,
                  0.015
                );
              }
            });
          });
        },
        soft = p =>
          new THREE.CatmullRomCurve3(
            p.map(q => V(q[0], q[1], 0)),
            true,
            'centripetal'
          )
            .getPoints(p.length * 5)
            .slice(0, -1)
            .map(v => [v.x, v.y]);
      const F = (x, col, hair, y = 1.45) =>
        on(b, [x, y, 0.03], 0, () =>
          ink(b, 0, () => {
            const ring = [];
            for (let i = 0; i <= 16; i++) {
              const a = -2.95 + (i / 16) * (Math.PI * 2 - 0.4);
              ring.push([Math.cos(a - R90 - 0.2) * 0.56, Math.sin(a - R90 - 0.2) * 0.72 - 0.05]);
            }
            line(b, ring.slice(1, -1), 0.055, col, 0);
            hair(col);
            for (const s of [-1, 1]) {
              made(b, MT.PLAIN, () =>
                b.add(new THREE.SphereGeometry(0.06, 16, 10), col, [s * 0.2, 0.05, 0.01], [0, 0, 0], [1, 1.15, 0.5])
              );
              line(
                b,
                [
                  [s * 0.31, 0.24],
                  [s * 0.2, 0.29],
                  [s * 0.1, 0.25]
                ],
                0.03,
                col,
                0.01
              );
            }
            line(
              b,
              [
                [0.02, 0.02],
                [0.05, -0.16],
                [-0.03, -0.19]
              ],
              0.025,
              col,
              0.01
            );
            line(
              b,
              [
                [-0.24, -0.3],
                [-0.12, -0.41],
                [0.05, -0.44],
                [0.2, -0.38],
                [0.27, -0.28]
              ],
              0.035,
              col,
              0.01
            );
          })
        );
      const lock = (c, ps) =>
        ps.forEach(p => made(b, MT.PLAIN, () => plate(b, soft(p), -0.01, 0.045, c, { vary: 0.02, bevel: 0.018 })));
      F(
        -3.35,
        '#e2588f',
        c => {
          lock(c, [
            [
              [-0.66, 0.1],
              [-0.5, 0.15],
              [-0.42, 0.42],
              [-0.15, 0.33],
              [0.1, 0.46],
              [0.3, 0.36],
              [0.5, 0.42],
              [0.55, 0.12],
              [0.68, 0.16],
              [0.7, 0.5],
              [0.45, 0.82],
              [0.1, 0.95],
              [-0.3, 0.92],
              [-0.62, 0.62]
            ]
          ]);
          line(
            b,
            [
              [-0.58, 0.05],
              [-0.76, 0.1],
              [-0.74, -0.2],
              [-0.56, -0.22]
            ],
            0.045,
            c,
            0
          );
          line(
            b,
            [
              [0.56, 0.05],
              [0.74, 0.1],
              [0.72, -0.18],
              [0.54, -0.22]
            ],
            0.045,
            c,
            0
          );
        },
        1.4
      );
      F(
        -1.7,
        '#3d9a97',
        c => {
          lock(c, [
            [
              [-0.62, 0.05],
              [-0.46, 0.2],
              [-0.3, 0.5],
              [-0.05, 0.42],
              [0.2, 0.52],
              [0.42, 0.38],
              [0.52, 0.1],
              [0.66, 0.2],
              [0.72, 0.55],
              [0.62, 0.72],
              [0.7, 0.85],
              [0.45, 0.88],
              [0.42, 1.05],
              [0.2, 0.94],
              [0, 1.1],
              [-0.15, 0.95],
              [-0.42, 1.0],
              [-0.42, 0.82],
              [-0.68, 0.72],
              [-0.62, 0.5],
              [-0.74, 0.38]
            ]
          ]);
          line(
            b,
            [
              [0.56, 0.02],
              [0.72, 0.05],
              [0.7, -0.2],
              [0.54, -0.24]
            ],
            0.045,
            c,
            0
          );
        },
        1.5
      );
      F(
        -0.05,
        '#6d4a9e',
        c =>
          lock(c, [
            [
              [-0.8, -0.75],
              [-0.5, -0.68],
              [-0.55, 0.2],
              [-0.5, 0.3],
              [0.5, 0.3],
              [0.55, 0.2],
              [0.5, -0.68],
              [0.8, -0.72],
              [0.78, 0.4],
              [0.6, 0.78],
              [0.25, 0.96],
              [-0.25, 0.96],
              [-0.6, 0.78],
              [-0.78, 0.4]
            ]
          ]),
        1.55
      );
      F(
        1.6,
        '#dcab3a',
        c =>
          lock(c, [
            [
              [-0.86, -0.72],
              [-0.52, -0.62],
              [-0.56, 0.1],
              [-0.3, 0.42],
              [0.02, 0.6],
              [0.35, 0.4],
              [0.56, 0.1],
              [0.52, -0.62],
              [0.88, -0.74],
              [0.8, 0.35],
              [0.62, 0.78],
              [0.25, 0.98],
              [-0.25, 0.98],
              [-0.62, 0.78],
              [-0.8, 0.35]
            ]
          ]),
        1.6
      );
      ink(b, 0, () => {
        plate(
          b,
          [
            [2.55, 0.95],
            [4.05, 1.0],
            [4.0, 2.45],
            [2.5, 2.4]
          ],
          0.01,
          0.03,
          '#e9e4da',
          { vary: 0.01 }
        );
      });
    });
    for (const x of [-3.7, -2.7, 2.9, 3.8]) moss(b, x, H + 0.03, 0, 0.75, 0.32, 0.45, { a: R90 });
    moss(b, -1.7, H, 0, 0.4, 0.2, 0);
    moss(b, 0.3, H, 0.1, 0.25, 0.15, 0);
    for (let i = 0; i < 12; i++) tuftOf(b, rr(b, -L, L), 0, rr(b, 0.35, 0.6), 6, 0.4);
  });
  crateBox(b, 0.75, 0.95, 0, 2.15, 0.5);
  crateBox(b, 0.5, 1.35, 0, 1.35, -0.2, { noBrace: 1 });
  tire(b, 1.05, 0.15, 3.35);
  tire(b, 1.12, 0.42, 3.32);
  tire(b, 0.85, 0.45, -2.9, [0.3, 1.2, 0]);
  tire(b, 1.05, 0.15, -3.75);
  crateBox(b, 0.8, 0.85, 0, -4.35, 0.2);
  tire(b, -0.6, 0.15, 4.6);
  crateBox(b, 0.6, -0.75, 0.25, 4.45, 0.2);
  // pole and flag beyond the near end
  b.beam([0.2, -0.5, 5.15], [0.2, 5.7, 5.15], 0.085, TRUNK, { seg: 7 });
  wrap(b, 0.2, 5.35, 5.15, 0.1, 2, '#e24f9c');
  wrap(b, 0.2, 4.0, 5.15, 0.1, 2, '#e24f9c');
  tuftOf(b, 0.2, 0, 5.15, 12, 0.5);
  b.solid(0.75, H, 9);
  b.solid(0.8, 0.8, 0.8, 0.95, -1, 2.15);
  b.post(0.15, 5.5, 0.2, 5.15);
}

// ---- walkways: boards across, legs under, everything runs along z
const legs = (b, xs, zs, y, r, cols, lean = 0) => {
  for (const x of xs)
    for (const z of zs)
      board(b, [x + (b.R() - 0.5) * lean, -2.6, z + (b.R() - 0.5) * lean], [x, y, z], r, r, pick(b, cols));
};
const walk =
  (w, L, wet, o = {}) =>
  b => {
    const y = wet ? 0.4 : TOP,
      C = wet ? WETS : WOODS,
      h = L / 2,
      x = w / 2;
    planks(b, -x, x, -h, h, y, C, { rag: 0.12, yaw: 0.05, tilt: 0.04, ...o });
    for (const s of [-1, 1]) {
      board(b, [s * (x - 0.22), y - 0.17, -h + 0.05], [s * (x - 0.22), y - 0.17, h - 0.05], 0.2, 0.16, C[1]);
    }
    const n = Math.max(1, Math.round(L / 3));
    legs(
      b,
      [-x + 0.28, x - 0.28],
      Array.from({ length: n + 1 }, (_, i) => -h + 0.3 + (i * (L - 0.6)) / n),
      y - 0.1,
      0.3,
      C
    );
    if (wet)
      for (let i = 0; i < 6; i++)
        moss(b, rr(b, -x, x), y + 0.06, rr(b, -h, h), rr(b, 0.2, 0.5), rr(b, 0.15, 0.35), 0.2);
    b.solid(w, y + 0.1, L, 0, y - 0.25, 0);
  };
const walkRail = (wet, gate) => b => {
  const y = wet ? 0.4 : TOP,
    C = wet ? WETS : WOODS,
    h = 3,
    x = 1.2;
  for (const s of [-1, 1]) b.rail([s * 1.22, y, gate && s > 0 ? -0.85 : -2.95], [s * 1.22, y, 2.95], 1.1);
  planks(b, -x, x, -h, h, y, C, { rag: 0.1 });
  for (const s of [-1, 1]) {
    board(b, [s * (x - 0.1), y - 0.17, -h], [s * (x - 0.1), y - 0.17, h], 0.2, 0.16, C[1]);
    let p;
    for (const z of [-2.8, -0.93, 0.93, 2.8]) {
      const t = y + 1.25 + (b.R() - 0.5) * 0.2;
      post(b, s * (x + 0.06), z, -2.6, t, 0.13, pick(b, C), { seg: 7 });
      wrap(b, s * (x + 0.06), t - 0.2, z, 0.14, 2);
      if (p && !(gate && s > 0 && z < 0)) rope(b, p, [s * (x + 0.06), t - 0.2, z], 0.3, 0.04);
      p = [s * (x + 0.06), t - 0.2, z];
    }
  }
  if (wet) for (let i = 0; i < 4; i++) moss(b, rr(b, -1, 1), y + 0.06, rr(b, -2.8, 2.8), 0.35, 0.25, 0.2);
  b.solid(2.5, y + 0.1, 6, 0, y - 0.25, 0);
};
const walkBroken = b => {
  const h = 5.25,
    gone = [6, 7, 11, 12, 15, 16, 19];
  planks(b, -1.2, 1.2, -h, h, TOP, WOODS, { n: 23, rag: 0.16, yaw: 0.16, tilt: 0.14, skip: i => gone.includes(i) });
  board(b, [-0.95, TOP - 0.2, -h], [-0.95, TOP - 0.1, 1.2], 0.2, 0.16, WOODS[1]);
  board(b, [-0.95, TOP - 0.1, 2], [-0.95, TOP - 0.2, h], 0.2, 0.16, WOODS[1]);
  board(b, [0.95, TOP - 0.2, -h], [0.95, TOP - 0.2, h], 0.2, 0.16, WOODS[1]);
  // whoever still comes this way has laid boards over the holes: crooked, with gaps you can see the water through, none wide enough to fall into
  const L = (2 * h) / 23;
  for (const [i, n, list] of [
    [6, 2, [-0.82, -0.3, 0.27, 0.85]],
    [11, 2, [-0.86, -0.25, 0.3, 0.8]],
    [15, 2, [-0.8, -0.28, 0.24, 0.84]],
    [19, 1, [-0.84, -0.22, 0.33, 0.87]]
  ])
    list.forEach((x, k) => {
      const q = (k * 7 + i) % 4,
        z = -h + i * L;
      const old = k === (i % 3) + 1 && n > 1,
        one = () =>
          board(
            b,
            [x + 0.03 * (q - 1), TOP + 0.1, z - 0.24 - q * 0.06],
            [x - 0.03 * (q - 2), TOP + 0.1 + 0.008 * q, z + n * L + 0.22 + ((q + 2) % 4) * 0.06],
            0.44 + 0.02 * q,
            0.05,
            old ? '#5d8580' : ['#b08a6c', '#9d8373', '#a67f69', '#8d6955'][q]
          );
      // some were a boat once: the paint has sunk into the grain
      if (!old) return one();
      made(b, MT.WOOD, one);
    });
  // one that fell, leaning on the edge with its foot in the water
  board(b, [-1.28, TOP - 0.05, 0.1], [-1.95, -0.9, 0.7], 0.36, 0.08, WOODS[2]);
  for (const [x, z, l] of [
    [-1.1, -4.9, 0],
    [1.1, -4.9, 0],
    [-1.1, -1.9, 0.35],
    [1.1, -1.9, 0.5],
    [-1.1, 1.6, 0.5],
    [1.1, 1.6, 0.4],
    [-1.1, 4.8, 0],
    [1.1, 4.8, 0.3]
  ])
    board(b, [x + l * 0.8, -2.6, z + l * 0.6], [x, TOP + (l ? 0.12 : 0.35), z], 0.26, 0.26, pick(b, WOODS));
  b.solid(2.4, TOP + 0.1, 10.5, 0, TOP - 0.25, 0);
};
const jetty = b => {
  planks(b, -1.45, 1.45, -3, 3, TOP, ['#9a745f', '#8d6955', '#a67f69', '#836050'], { rag: 0.12 });
  for (const s of [-1, 1]) board(b, [s * 1.2, TOP - 0.18, -3], [s * 1.2, TOP - 0.18, 3], 0.22, 0.18, '#7a5a4a');
  for (const [x, z, t] of [
    [-1.5, 2.8, 1.75],
    [1.5, 2.8, 1.7],
    [-1.5, -0.1, 1.8],
    [1.5, -0.2, 1.85],
    [-1.5, -2.8, 2.1],
    [1.5, -2.8, 2.0]
  ]) {
    post(b, x, z, -2.6, t, 0.23, pick(b, WOODS), { seg: 9 });
    if (z > 2) wrap(b, x, t - 0.3, z, 0.25, 4);
  }
  coil(b, -0.7, TOP + 0.07, 2.2, 0.42);
  rope(b, [-0.4, TOP + 0.12, 2.45], [0.25, TOP + 0.1, 2.75], 0, 0.035, ROPE, 3);
  b.solid(3, TOP + 0.1, 6, 0, TOP - 0.25, 0);
};
export const rowboat = (b, o = {}) => made(b, MT.WOOD, () => hull(b, o));
const hull = (b, o) => {
  const C = o.wet ? ['#8a7565', '#75624f', '#95806e'] : ['#94765f', '#806450', '#a3846b'],
    L = 1.75,
    n = 12,
    half = t => 0.78 * Math.pow(Math.max(0, 1 - Math.pow(Math.max(0, t), 2.6)), 0.62) * (t < 0 ? 1 - 0.28 * t * t : 1),
    sheer = t => 0.78 + (t > 0 ? 0.3 * t * t : 0.1 * t * t);
  // five lapped strakes a side, bow at +z
  for (const s of [-1, 1])
    for (let k = 0; k < 5; k++) {
      const f0 = k / 5,
        f1 = (k + 1.12) / 5,
        X = (t, f) => half(t) * (0.42 + 0.58 * Math.pow(f, 0.7)) * s,
        Y = (t, f) => sheer(t) * f + (t > 0.6 ? (t - 0.6) * 0.5 * (1 - f) : 0);
      const bk = o.hole && s > 0 && k === 3;
      cloth(
        b,
        (u, v) => {
          const t = u * 2 - 1,
            f = f0 + (f1 - f0) * v;
          return [X(t, f) + s * (1 - v) * 0.025, Y(t, f), t * L];
        },
        n,
        1,
        u => (bk && u > 0.3 && u < 0.45 ? null : k === 4 && o.wet ? '#4f918b' : C[k % 3]),
        { th: 0.028, vary: 0.14 }
      );
    }
  // ribs: bent wood inside the strakes, from the keel up to the rail
  for (const t of b.far ? [] : [-0.62, -0.28, 0.06, 0.4, 0.68])
    for (const s of [-1, 1])
      b.add(
        tube(
          [0.1, 0.35, 0.68, 0.97].map(f => [
            (half(t) * (0.42 + 0.58 * Math.pow(f, 0.7)) - 0.045) * s,
            sheer(t) * f + (t > 0.6 ? (t - 0.6) * 0.5 * (1 - f) : 0),
            t * L
          ]),
          0.026,
          0.02,
          4,
          1
        ),
        C[1]
      );
  // splinters round the hole
  if (o.hole)
    ink(b, 0.4, () => {
      for (const [u, d, e] of [
        [0.3, 0.16, 0.05],
        [0.31, 0.1, -0.06],
        [0.45, -0.14, 0.04],
        [0.445, -0.09, -0.05]
      ]) {
        const t = u * 2 - 1,
          x = half(t) * (0.42 + 0.58 * Math.pow(0.72, 0.7)),
          y = sheer(t) * 0.72 + e;
        b.beam([x + 0.01, y, t * L], [x + 0.05, y + e * 0.3, t * L + d], 0.035, '#c79f74', { r2: 0.006 });
      }
    });
  plate2(b, half(-1), L, sheer(-1), C[1]);
  b.beam([0, 0.28, L * 0.97], [0, sheer(1) + 0.14, L * 1.03], 0.07, C[1]);
  for (const s of [-1, 1])
    ink(b, 0.5, () => {
      for (let i = 0; i < n; i++) {
        const a = -1 + (i / n) * 2,
          c = a + 2 / n;
        b.beam([half(a) * s, sheer(a) + 0.02, a * L], [half(c) * s, sheer(c) + 0.02, c * L], 0.055, '#b39377', {
          seg: 4
        });
      }
    });
  on(b, [0, 0.1, -0.1], 0, () => planks(b, -0.42, 0.42, -1.4, 1.35, 0, C, { n: 8, t: 0.05, rag: 0.02 }));
  for (const t of [-0.72, -0.15, 0.38])
    b.box(half(t) * 1.9, 0.08, 0.34, '#b39377', 0, 0.52, t * L, [0, 0, 0], { vary: 0.05 });
  plate(
    b,
    [
      [-0.3, 0.74],
      [0.3, 0.74],
      [0.3, 0.8],
      [-0.3, 0.8]
    ],
    L * 0.6,
    L * 0.92,
    '#a3846b'
  );
  ink(b, 0.4, () => {
    // the rowlocks: iron forks
    for (const s of [-1, 1])
      for (const k of [-1, 1])
        made(b, MT.METAL, () =>
          b.beam([s * 0.77, 0.76, -0.1 + k * 0.02], [s * 0.8, 0.95, -0.1 + k * 0.075], 0.02, '#6a4a3a', { r2: 0.015 })
        );
  });
  if (o.water) {
    on(b, [0, 0.36, 0], [R90, 0, 0], () =>
      plate(
        b,
        [
          ...Array.from({ length: 9 }, (_, i) => {
            const t = -0.93 + i * 0.22;
            return [half(t) * 0.74, t * L];
          }),
          ...Array.from({ length: 9 }, (_, i) => {
            const t = 0.83 - i * 0.22;
            return [-half(t) * 0.74, t * L];
          })
        ],
        -0.01,
        0.01,
        '#2f4a33',
        { vary: 0.02 }
      )
    );
    // rain has stood in it for years: duckweed in rafts, and a clump of grass that took root in the bow
    on(b, [0, 0.374, 0], [-R90, 0, 0], () => {
      for (const [x, y, p, q] of [
        [0.22, 0.95, 0.24, 0.16],
        [-0.28, 0.05, 0.16, 0.26],
        [0.3, -0.85, 0.13, 0.2]
      ])
        made(b, MT.MOSS, () => blot(b, x, y, p, q, pick(b, ['#8fb32f', '#7ba22c']), 0, { sides: 14 }));
    });
    tuftOf(b, 0.05, 0.4, 1.2, 14, 0.5, undefined, { r: 0.14 });
    moss(b, -0.1, 0.56, -1.26, 0.3, 0.13, 0.2);
  }
};
const plate2 = (b, w, L, h, c) =>
  plate(
    b,
    [
      [-w * 0.45, 0.02],
      [w * 0.45, 0.02],
      [w, h],
      [-w, h]
    ],
    -L - 0.03,
    -L + 0.05,
    c
  );
export const oar = (b, a, c) => {
  board(b, a, c, 0.06, 0.06, '#a3846b');
  const A = V(...a),
    B = V(...c),
    d = B.clone().sub(A).normalize();
  board(b, B.toArray(), B.clone().addScaledVector(d, 0.6).toArray(), 0.22, 0.05, '#b39377');
};
const lampPost = (b, x, z, h, ax) => {
  board(b, [x, -2.4, z], [x, h, z], 0.24, 0.24, WOODS[1]);
  const e = ax === 'x' ? [0.85, 0] : [0, 0.85];
  board(b, [x, h - 0.35, z], [x + e[0], h - 0.55, z + e[1]], 0.13, 0.15, WOODS[0]);
  board(b, [x, h - 1, z], [x + e[0] * 0.5, h - 0.5, z + e[1] * 0.5], 0.08, 0.08, WOODS[1]);
  stormLamp(b, x + e[0] * 0.85, h - 0.58, z + e[1] * 0.85, 1.15, 2.2);
};
function riverDock(b) {
  const C = ['#9a745f', '#8d6955', '#a67f69', '#836050'];
  planks(b, -3, -1.1, -1.05, 3, TOP, C);
  on(b, [0, 0, 0], R90, () => planks(b, 1.1, 3, -3, 3, TOP, C));
  for (const [a, c] of [
    [
      [-2.8, 3],
      [-2.8, -3]
    ],
    [
      [-1.3, 3],
      [-1.3, -1]
    ],
    [
      [-3, -2.8],
      [3, -2.8]
    ],
    [
      [-1.2, -1.3],
      [3, -1.3]
    ]
  ])
    board(b, [a[0], TOP - 0.18, a[1]], [c[0], TOP - 0.18, c[1]], 0.2, 0.18, '#7a5a4a');
  for (const [x, z, t] of [
    [-2.95, 2.85, 1.55],
    [-1.15, 2.9, 1.7],
    [-2.95, 0.6, 1.6],
    [-1.1, 0.9, 1.75],
    [-1.0, -1.05, 1.9],
    [0.9, -1.0, 1.75],
    [0.7, -2.95, 1.75],
    [2.4, -2.95, 1.6],
    [2.7, -1.0, 1.6]
  ]) {
    post(b, x, z, -2.6, t, 0.17, pick(b, WOODS), { seg: 8 });
    if (z > 2) wrap(b, x, t - 0.22, z, 0.19, 3);
  }
  lampPost(b, -2.75, -2.75, 5.2, 'z');
  wrap(b, -2.75, 1.45, -2.75, 0.2, 5);
  lampPost(b, 2.75, -2.6, 4.2, 'z');
  pail(b, 2.2, TOP + 0.07, -1.9, 1.35);
  coil(b, -2.3, TOP + 0.07, 2.3, 0.33);
  oar(b, [-1.6, TOP + 0.13, -0.4], [-1.95, TOP + 0.13, 1.2]);
  on(b, [-4.0, -0.12, 1.1], 0.1, () => rowboat(b));
  on(b, [0.55, -0.12, 1.6], -0.08, () => rowboat(b));
  rope(b, [-1.15, 1.45, 2.9], [0.5, 0.8, 3.2], 0.3, 0.03);
  b.solid(1.95, TOP + 0.1, 6, -2.05, TOP - 0.25, 0);
  b.solid(4.1, TOP + 0.1, 1.95, 0.95, TOP - 0.25, -2.05);
  b.solid(1.4, 0.75, 3.3, 0.55, -1, 1.6);
  b.solid(1.4, 0.75, 3.3, -4, -1, 1.1);
}
const ropeBridge = b => {
  const L = 13,
    N = 27,
    f = x => 1.1 + Math.pow(x / (L / 2), 2) * 1.15,
    // the rope sags a little between one hanger and the next
    hand = (s, z) => [
      s * (1.02 + 0.03 * Math.sin(z * 2.1)),
      f(z) + 1.05 - 0.08 * Math.sin(((z + L / 2) / L) * 8 * Math.PI) ** 2,
      z
    ],
    HEMP = '#b0904f',
    DEEP = '#8d7544',
    line = (pts, r, col, per = 1) => made(b, MT.CLOTH, () => b.tube(pts, r, r, col, { per, vary: 0.3 }));
  on(b, [0, 0, 0], R90, () => {
    for (let i = 0; i < N; i++) {
      const z = -L / 2 + ((i + 0.5) * L) / N,
        sl = -Math.atan(z * 0.054),
        fresh = i === 7 || i === 18,
        snapped = i === 12;
      on(
        b,
        [(b.R() - 0.5) * 0.14, f(z), z],
        [sl + (b.R() - 0.5) * 0.07, (b.R() - 0.5) * 0.09, (b.R() - 0.5) * 0.04],
        () => {
          const w = 1.84 + b.R() * 0.24,
            d = 0.4 + b.R() * 0.045,
            c = fresh ? '#d2a468' : pick(b, ['#8d6955', '#74543f', '#a27a58', '#86695a']);
          if (snapped)
            // one board has cracked through and hangs by its ropes
            for (const s of [-1, 1])
              on(b, [s * 0.47, -0.045, 0], [0, s * 0.05, s * 0.1], () => {
                b.box(0.88, 0.09, d, c, 0, 0, 0, [0, 0, 0], { vary: 0.16 });
                for (const e of [-0.13, 0.02, 0.14])
                  b.beam([-s * 0.42, 0, e], [-s * (0.52 + e * 0.3), 0.01, e], 0.04, '#c79f74', { r2: 0.008 });
              });
          else b.box(w, 0.1, d, c, 0, 0, 0, [0, 0, 0], { vary: 0.16 });
          ink(b, 0, () => {
            if (!snapped && !fresh)
              on(b, [0, 0.053, 0], [-R90, 0, 0], () => {
                const x = rr(b, -0.5, 0.3),
                  y = (b.R() - 0.5) * 0.24;
                brush(
                  b,
                  [
                    [x, y],
                    [x + 0.22, y + 0.015],
                    [x + rr(b, 0.35, 0.6), y - 0.01]
                  ],
                  0.009,
                  '#2b1d18',
                  0.009
                );
                if (i % 4 === 1)
                  made(b, MT.MOSS, () => blot(b, rr(b, -0.6, 0.6), 0, 0.3, 0.15, '#8fa83a', 0.008, { sides: 12 }));
              });
            // lashed down at both ends
            for (const s of [-1, 1])
              made(b, MT.CLOTH, () =>
                b.box(0.05, 0.13, d + 0.03, i % 2 ? HEMP : '#c2a35f', s * 0.84, 0, 0, [0, s * 0.08, 0])
              );
          });
        }
      );
    }
    for (const s of [-1, 1]) {
      const small = b.far || b.constructor.lite,
        M = small ? 16 : 24;
      line(
        Array.from({ length: M + 1 }, (_, i) => hand(s, -L / 2 + (i * L) / M)),
        0.046,
        HEMP
      );
      line(
        Array.from({ length: 9 }, (_, i) => [s * 0.95, f(-L / 2 + (i * L) / 8) - 0.09, -L / 2 + (i * L) / 8]),
        0.04,
        DEEP,
        small ? 1 : 2
      );
      let p, q;
      for (let i = 0; i <= 8; i++) {
        const z = -L / 2 + (i * L) / 8,
          a = hand(s, z),
          c = [s * 0.95, f(z) - 0.05, z];
        if (i > 0) {
          b.rail([q[0], q[1] + 0.05, q[2]], [c[0], c[1] + 0.05, c[2]], 1.05);
          // thin lines, laced from the deck up to the hand rope and down again
          const m = hand(s, z - L / 16);
          line([q, m, c], 0.016, '#c2a35f');
        }
        if (i > 0 && i < 8) {
          line([a, [s * 1.0, (a[1] + c[1]) / 2, z + 0.02], c], 0.027, DEEP);
          // the knot, and its loose end
          made(b, MT.CLOTH, () => {
            b.blob(0.075, HEMP, a[0], a[1] - 0.02, z, [1, 1.1, 1.3], { rough: 0.9, d: 1 });
            b.beam([a[0], a[1] - 0.05, z + 0.03], [a[0] + s * 0.05, a[1] - 0.26, z + 0.07], 0.02, '#c2a35f', {
              r2: 0.026
            });
          });
        }
        p = a;
        q = c;
      }
      for (const e of [-1, 1]) {
        const z = (e * L) / 2,
          x = s * 1.05;
        post(b, x, z, -0.8, f(z) + 1.45, 0.22, TRUNK, { seg: 9 });
        made(b, MT.CLOTH, () => wrap(b, x, f(z) + 1.05, z, 0.24, 4, HEMP));
        made(b, MT.CLOTH, () =>
          rope(b, [x, f(z) + 1.1, z], [x + s * 0.5, f(z) - 0.9, z + e * 1.3], 0.1, 0.045, HEMP, 5)
        );
        // pegged to the bank
        b.beam([x + s * 0.44, f(z) - 1.15, z + e * 1.2], [x + s * 0.56, f(z) - 0.72, z + e * 1.42], 0.06, TRUNK, {
          r2: 0.05
        });
      }
    }
  });
  b.solid(6, 1.35, 1.8, 0, 1, 0, 1);
};

// ---- stilt houses
const corr = (b, f, nu, C, holes = 0) => {
  // corrugated sheets: f(u,v) -> point on the slope
  for (let r = 0; r < 2; r++)
    cloth(
      b,
      (u, v) => {
        const p = f(u, (r + v * 1.06) / 2),
          k = Math.round(u * nu) % 2;
        p[1] += (k ? 0.06 : 0) + (r ? 0 : 0.05);
        return p;
      },
      nu,
      2,
      (u, v) => {
        const s = Math.floor(u * 5) + r * 5;
        if (holes && (s * 7 + 3) % 11 < 2 && v > 0.4) return null;
        return C[(s * 7 + (s >> 2) * 3 + 1) % C.length];
      },
      { th: 0.02, vary: 0.09 }
    );
};
const stiltShack = wet => b => {
  const C = wet ? ['#6b6257', '#5c544a', '#757064'] : ['#a68a6d', '#94785e', '#b39878'],
    D = wet ? WETS : WOODS,
    y0 = 2,
    RF = wet ? ['#6a6a66', '#5b5d5a', '#75665a', '#5f6e6b'] : ['#a4553c', '#8f4a37', '#8d8680', '#b06a4a', '#7a5a50'];
  legs(b, [-1.6, 0, 1.6], [-1.6, 0, 1.6], y0, 0.24, D, 0.1);
  planks(b, -1.8, 1.8, -1.8, 1.8, y0, D, { rag: 0.04 });
  for (const s of [-1, 1]) {
    board(b, [-1.8, y0 - 0.2, s * 1.75], [1.8, y0 - 0.2, s * 1.75], 0.26, 0.14, D[1]);
    board(b, [s * 1.75, y0 - 0.2, -1.8], [s * 1.75, y0 - 0.2, 1.8], 0.26, 0.14, D[1]);
  }
  // house: x from -1.65 to .45, gable ends on z, ridge along z
  const xa = -1.65,
    xb = 0.45,
    mid = -0.6,
    e = y0 + 1.95,
    pk = y0 + 3.25,
    W = 1.5;
  slab(b, xa + 0.1, xb - 0.1, y0, e, -W + 0.1, W - 0.1, '#2b211c', { vary: 0, glow: 0.5 });
  for (const s of [-1, 1])
    on(b, [mid, 0, s * W], s > 0 ? 0 : Math.PI, () => {
      const n = 7,
        w = (xb - xa) / n;
      for (let i = 0; i < n; i++) {
        const x = -(xb - xa) / 2 + (i + 0.5) * w,
          top = t => e + (pk - e) * (1 - Math.abs(t) / ((xb - xa) / 2)),
          win = s > 0 && i > 2 && i < 5;
        for (const [a, c] of win
          ? [
              [y0, y0 + 0.75],
              [y0 + 1.65, 0]
            ]
          : [[y0 + b.R() * 0.08, 0]])
          timber(b, '#808080', () =>
            plate(
              b,
              [
                [x - w * 0.47, a],
                [x + w * 0.47, a],
                [x + w * 0.47, c || top(x + w * 0.47)],
                [x - w * 0.47, c || top(x - w * 0.47)]
              ],
              -0.08,
              0,
              pick(b, C),
              { vary: 0.02 }
            )
          );
        ink(b, 0, () => {
          for (let k = 0; k < 2; k++) {
            const y = rr(b, y0 + 0.1, e - 0.4);
            if (!win) b.box(0.018, rr(b, 0.25, 0.6), 0.012, INK, x + (b.R() - 0.5) * w * 0.5, y, 0.004);
          }
        });
      }
      if (s > 0) {
        const x = 0.13;
        slab(b, x - 0.32, x + 0.32, y0 + 0.75, y0 + 1.65, -0.1, -0.06, '#ffc46b', { glow: 0.9, vary: 0 });
        b.box(0.7, 0.95, 0.02, '#241c1a', x, y0 + 1.2, -0.05, [0, 0, 0], { vary: 0 });
        ink(b, 0.5, () => {
          for (const q of [-1, 1]) {
            b.box(0.09, 1.08, 0.12, D[2], x + q * 0.36, y0 + 1.2, 0.03);
          }
          b.box(0.9, 0.1, 0.16, D[2], x, y0 + 0.7, 0.05);
          b.box(0.86, 0.1, 0.13, D[2], x, y0 + 1.72, 0.03);
          on(b, [x - 0.72, y0 + 1.2, 0.05], 0.15, () => {
            b.box(0.45, 0.92, 0.05, wet ? '#5f6e6b' : '#8a9080');
          });
        });
        blot(b, 0.72, y0 + 0.55, 0.3, 0.4, wet ? '#5f6e6b' : '#8a9080', 0.02);
      }
    });
  for (const s of [-1, 1])
    for (let i = 0; i < 9; i++) {
      const z = -W + ((i + 0.5) * W * 2) / 9,
        door = s > 0 && i > 3 && i < 6;
      if (door) continue;
      timber(b, '#808080', () =>
        b.box(0.08, s > 0 ? 2.05 : 1.95, ((W * 2) / 9) * 0.94, pick(b, C), s > 0 ? xb : xa, y0 + 1, z, [0, 0, 0], {
          vary: 0.03
        })
      );
    }
  slab(b, xb - 0.02, xb + 0.02, y0 + 0.05, y0 + 1.75, -0.18, 0.5, '#241c1a', { vary: 0, glow: 0.4 });
  ink(b, 0.5, () => {
    for (const z of [-0.22, 0.52]) b.box(0.14, 1.85, 0.1, D[2], xb + 0.04, y0 + 0.95, z);
    b.box(0.14, 0.1, 0.84, D[2], xb + 0.04, y0 + 1.86, 0.15);
    on(b, [xb + 0.06, y0 + 0.9, -0.55], 0.0, () => b.box(0.06, 1.7, 0.62, C[1]));
  });
  slab(b, xb + 0.02, xb + 0.06, y0 + 0.8, y0 + 1.5, 0.85, 1.3, '#241c1a', { vary: 0 });
  for (const x of [xa, xb]) for (const z of [-W, W]) board(b, [x, y0, z], [x, e, z], 0.15, 0.15, D[1]);
  // roof: steep over the house, flatter over the porch
  const ov = 1.95;
  corr(b, (u, v) => [mid + (xb + 0.25 - mid) * v, pk + 0.1 - (pk + 0.1 - e + 0.18) * v, (u * 2 - 1) * ov], 26, RF, wet);
  corr(b, (u, v) => [mid - (mid - xa + 0.35) * v, pk + 0.1 - (pk + 0.1 - e + 0.3) * v, (u * 2 - 1) * ov], 26, RF, wet);
  corr(b, (u, v) => [xb + 0.1 + (1.95 - xb) * v, e + 0.02 - 0.32 * v, (u * 2 - 1) * ov], 26, [...RF].reverse(), wet);
  ink(b, 0.6, () => {
    b.cyl(0.1, 0.1, ov * 2 + 0.05, wet ? '#5b5d5a' : '#8a4a38', mid, pk + 0.18, 0, [R90, 0, 0], { seg: 6 });
    for (const s of [-1, 1]) {
      board(b, [mid, pk + 0.05, s * ov], [xb + 0.3, e - 0.15, s * ov], 0.16, 0.07, D[2]);
      board(b, [mid, pk + 0.05, s * ov], [xa - 0.35, e - 0.27, s * ov], 0.16, 0.07, D[2]);
    }
  });
  // porch
  for (const s of [-1, 1]) b.rail([0.5, y0, s * 1.68], [1.7, y0, s * 1.68], 0.85);
  b.rail([1.7, y0, -1.65], [1.7, y0, -0.6], 0.85);
  b.rail([1.7, y0, 1.05], [1.7, y0, 1.65], 0.85);
  for (const z of [-1.65, 1.65]) board(b, [1.68, y0, z], [1.68, e - 0.28, z], 0.15, 0.15, D[0]);
  board(b, [1.7, e - 0.28, -1.8], [1.7, e - 0.28, 1.8], 0.13, 0.13, D[1]);
  for (const s of [-1, 1]) {
    for (const y of [0.35, 0.8]) board(b, [0.5, y0 + y, s * 1.68], [1.68, y0 + y, s * 1.68], 0.09, 0.07, D[0]);
    for (let i = 1; i < 5; i++)
      board(b, [0.5 + i * 0.24, y0 + 0.1, s * 1.68], [0.5 + i * 0.24, y0 + 0.8, s * 1.68], 0.06, 0.06, D[2]);
  }
  for (const z of [
    [-1.65, -0.6],
    [1.05, 1.65]
  ]) {
    board(b, [1.7, y0 + 0.8, z[0]], [1.7, y0 + 0.8, z[1]], 0.09, 0.07, D[0]);
    for (let i = 1; i < 4; i++) {
      const q = z[0] + ((z[1] - z[0]) * i) / 4;
      board(b, [1.7, y0 + 0.1, q], [1.7, y0 + 0.8, q], 0.06, 0.06, D[2]);
    }
  }
  ladder(b, [2.75, -0.3, 0.25], [1.85, y0 + 0.35, 0.25], 0.62, 8, 'z');
  if (wet)
    for (const [x, y, z] of [
      [-1.6, y0 + 0.1, 1.7],
      [1.5, y0 + 0.1, -1.6],
      [-0.2, pk + 0.1, 1.2],
      [0.3, e + 0.4, -1]
    ])
      moss(b, x, y, z, 0.45, 0.35, 0.6);
  b.solid(3.6, y0 + 0.1, 3.6, 0, y0 - 0.2, 0);
  b.solid(2.3, pk, 3.2, mid, y0, 0);
  b.solid(3.9, e - 0.2, 3.9, 0.1, e - 0.5, 0);
};
const stiltDeck = b => {
  const y = 2.2,
    h = 1.6;
  legs(b, [-1.4, 0, 1.4], [-1.4, 1.4], y - 0.1, 0.22, WOODS, 0.1);
  planks(b, -h, h, -h, h, y - 0.02, WOODS, { rag: 0.05 });
  for (const s of [-1, 1]) {
    board(b, [-h, y - 0.2, s * 1.55], [h, y - 0.2, s * 1.55], 0.24, 0.12, WOODS[1]);
    board(b, [s * 1.55, y - 0.2, -h], [s * 1.55, y - 0.2, h], 0.24, 0.12, WOODS[1]);
  }
  for (const x of [-1, 1])
    for (const z of [-1, 1]) {
      b.beam([x * 1.5, y, z * 1.5], [x * 1.45, y + 2.75, z * 1.45], 0.08, TRUNK, { seg: 6 });
      wrap(b, x * 1.46, y + 2.45, z * 1.46, 0.09, 2);
    }
  b.beam([-0.1, y + 1.6, -0.1], [0, y + 4.0, 0], 0.06, TRUNK, { seg: 6 });
  const T = (u, v) => {
    const X = u * 2 - 1,
      Z = v * 2 - 1,
      r = Math.max(Math.abs(X), Math.abs(Z)),
      s = 0.55 * (X * X * (1 - Z * Z) + Z * Z * (1 - X * X));
    return [
      X * 1.5,
      y + 2.4 + 1.4 * Math.pow(1 - r, 1.5) - s * 0.9 + Math.sin(u * 12) * 0.03 + Math.sin(v * 11) * 0.03,
      Z * 1.5
    ];
  };
  cloth(b, T, 12, 12, (u, v) => (Math.abs(u - 0.5) > Math.abs(v - 0.5) ? '#b8a284' : '#cbb593'), {
    sway: 0.05,
    under: '#8f7c62'
  });
  patch(b, T, 0.08, 0.24, 0.7, 0.86, '#978062', -1);
  patch(b, T, 0.72, 0.88, 0.72, 0.9, '#978062', -1);
  patch(b, T, 0.8, 0.92, 0.3, 0.44, '#a68f70', -1);
  b.solid(3.2, y + 0.1, 3.2, 0, y - 0.2, 0);
  b.solid(2.8, y + 3, 2.8, 0, y + 2.5, 0);
};
const stiltTower = b => {
  const y = 6,
    C = ['#8d6e58', '#7c5f4c', '#9a7a62'];
  for (const x of [-1, 1])
    for (const z of [-1, 1]) {
      board(b, [x * 1.62, -2, z * 1.62], [x * 1.3, y, z * 1.3], 0.27, 0.27, pick(b, C));
      board(b, [x * 1.45, y, z * 1.45], [x * 1.45, y + 1.15, z * 1.45], 0.17, 0.17, C[0]);
    }
  planks(b, -1.55, 1.55, -1.55, 1.55, y, C, { rag: 0.02 });
  for (const s of [-1, 1]) {
    board(b, [-1.55, y - 0.22, s * 1.48], [1.55, y - 0.22, s * 1.48], 0.28, 0.13, C[1]);
    board(b, [s * 1.48, y - 0.22, -1.55], [s * 1.48, y - 0.22, 1.55], 0.28, 0.13, C[1]);
  }
  for (let k = 0; k < 4; k++)
    on(b, [0, 0, 0], k * R90, () => {
      if (k) b.rail([-1.45, y, 1.45], [1.45, y, 1.45], 1.05);
      else {
        b.rail([-1.45, y, 1.45], [-1, y, 1.45], 1.05);
        b.rail([-0.1, y, 1.45], [1.45, y, 1.45], 1.05);
      }
      board(b, [-1.45, y + 1.05, 1.45], [1.45, y + 1.05, 1.45], 0.15, 0.1, C[2]);
      board(b, [0, y, 1.45], [0, y + 1.05, 1.45], 0.12, 0.1, C[0]);
      if (k) board(b, [-1.45, y + 0.55, 1.45], [1.45, y + 0.55, 1.45], 0.1, 0.08, C[0]);
      const at = t => 1.57 - 0.27 * t;
      board(b, [-at(0.5), 2.6, at(0.5)], [at(0.5), 2.6, at(0.5)], 0.15, 0.12, C[1]);
      board(b, [-at(0.5), 2.65, at(0.5)], [at(0.95), 5.6, at(0.95)], 0.13, 0.09, C[2]);
      board(b, [at(0.5), 2.65, at(0.5)], [-at(0.95), 5.6, at(0.95)], 0.13, 0.09, C[0]);
      if (k % 2) board(b, [-at(0.1), 0.3, at(0.1)], [at(0.45), 2.5, at(0.45)], 0.12, 0.09, C[1]);
    });
  ladder(b, [-0.55, -0.8, 2.35], [-0.55, y + 0.95, 1.62], 0.62, 17);
  for (const [x, z, r] of [
    [0.9, 0.8, 0.5],
    [-1, -0.9, 0.4],
    [0.3, -1.2, 0.35]
  ])
    blotTop(b, x, y + 0.075, z, r, '#7d7d48');
  b.solid(3.1, y + 0.1, 3.1, 0, y - 0.3, 0);
};
const blotTop = (b, x, y, z, r, c) => on(b, [x, y, z], [-R90, 0, 0], () => blot(b, 0, 0, r, r * 0.7, c, 0.004));
const stiltStairs = b => {
  const C = ['#8d7460', '#7c6452', '#9a806b'],
    y = 4.7;
  b.rail([1.16, y, -2.9], [1.16, y, -0.8], 1.2);
  planks(b, -1.25, 1.25, -3, -0.7, y, C, { rag: 0.02 });
  for (const s of [-1, 1]) {
    board(b, [s * 1.2, y - 0.2, -3], [s * 1.2, y - 0.2, -0.65], 0.28, 0.13, C[1]);
    board(b, [s * 1.05, 0, 3.1], [s * 1.05, y + 0.1, -0.6], 0.34, 0.14, C[2]);
    for (const z of [-2.85, -0.85])
      board(
        b,
        [s * 1.12, -1.5, z],
        [s * 1.12, z < -2 || s > 0 ? y + (s > 0 ? 1.55 : 0) : y, z],
        0.28,
        0.28,
        pick(b, C)
      );
    board(b, [s * 1.12, y - 1.3, -0.85], [s * 1.12, y - 0.25, -1.8], 0.13, 0.1, C[0]);
  }
  board(b, [1.12, y + 1.2, -2.85], [1.12, y + 1.2, -0.85], 0.26, 0.1, C[2]);
  board(b, [-1.12, y - 1.3, -2.85], [0, y - 0.25, -2.85], 0.13, 0.1, C[0]);
  for (let i = 0; i < 9; i++) {
    const t = (i + 0.7) / 9.6;
    b.box(2.0, 0.12, 0.46, pick(b, C), 0, y * t + 0.1, 3.1 - 3.7 * t, [(b.R() - 0.5) * 0.05, 0, 0], { vary: 0.04 });
    ink(b, 0, () => b.box(rr(b, 0.5, 1.2), 0.012, 0.02, INK, (b.R() - 0.5) * 0.7, y * t + 0.165, 3.1 - 3.7 * t));
  }
  b.solid(2.5, y + 0.1, 2.3, 0, y - 0.3, -1.85);
  for (let i = 0; i < 5; i++) {
    const t = (i + 0.5) / 5;
    b.solid(2.1, y * (t + 0.1), 0.75, 0, y * t - 0.7, 3.1 - 3.7 * t, 1);
  }
};

// ---- fragments of concrete
const chunk = (b, w, h, d, col, x, y, z, r = [0, 0, 0], amp = 0.16) => {
  const g = new THREE.BoxGeometry(w, h, d, 2, 2, 2),
    a = g.attributes.position,
    m = new Map();
  for (let i = 0; i < a.count; i++) {
    const k = [a.getX(i), a.getY(i), a.getZ(i)].map(v => v.toFixed(2)).join();
    if (!m.has(k))
      m.set(
        k,
        [0, 0, 0].map(() => (b.R() - 0.5) * amp)
      );
    const q = m.get(k),
      n =
        (Math.abs(a.getX(i)) > w / 2 - 0.01) +
        (Math.abs(a.getY(i)) > h / 2 - 0.01) +
        (Math.abs(a.getZ(i)) > d / 2 - 0.01),
      s = n > 2 ? 0.9 : n > 1 ? 0.96 : 1;
    a.setXYZ(i, a.getX(i) * s + q[0], a.getY(i) * s + q[1], a.getZ(i) * s + q[2]);
  }
  b.add(g, col, [x, y, z], r, [1, 1, 1], 0, 0, 0.05);
};
export { chunk };
const wallRuin = b => {
  const t = 0.55,
    out = [
      [-2.7, -0.6],
      [2.6, -0.6],
      [2.72, 0.1],
      [2.45, 0.5],
      [2.35, 1.1],
      [2.1, 1.3],
      [2.05, 1.9],
      [1.75, 2.1],
      [1.6, 2.75],
      [1.2, 2.85],
      [0.45, 3.05],
      [0.1, 3.1],
      [-0.2, 2.8],
      [-0.3, 2.3],
      [-0.5, 2.2],
      [-0.62, 2.75],
      [-0.85, 2.9],
      [-0.95, 3.45],
      [-1.2, 3.5],
      [-1.35, 3.85],
      [-2.2, 4.0],
      [-2.7, 4.05]
    ];
  const front = fn => on(b, [0, 0, t / 2], 0, fn),
    back = fn => on(b, [0, 0, -t / 2], Math.PI, fn);
  const marks = () => {
    for (const [x, y, rx, ry, c] of [
      [-1.9, 2.6, 0.5, 0.8, '#bfbab1'],
      [-0.2, 1, 0.6, 0.5, '#a29d95'],
      [1.8, 0.7, 0.4, 0.5, '#a29d95']
    ])
      blot(b, x, y, rx, ry, c);
    drips(b, -0.5, 0.9, 3, 1.5, 6, '#86806a', 0.02, { edge: 1 });
    drips(b, -2.6, -1, 3.8, 1.3, 7, '#8d8779', 0.02, { edge: 1 });
    crack(b, -0.4, 2.2, 2.2, -1.5);
    crack(b, 1.7, 2.4, 1.6, -1.7);
    crack(b, -2.3, 1.8, 1.6);
  };
  const green = () => {
    for (const [x, y, w, l] of [
      [-1.9, 4.0, 1.1, 2.6],
      [-1.2, 2.2, 0.6, 1.8],
      [2.0, 1.4, 0.7, 1.5],
      [-2.3, 1.7, 0.7, 1.4]
    ])
      ivy(b, x, y, 0.02, w, l);
  };
  skin(
    b,
    () => front(() => wall(b, out, [[1.0, 1.75, 0.75, 1.15]], t, '#b0aca4', { rim: '#c3beb5' })),
    () => {
      front(() => {
        marks();
        green();
      });
      back(() => {
        ivy(b, 1.8, 4, 0.02, 1.2, 2.8);
        crack(b, 0.3, 2, 1.8);
        drips(b, -2.4, 2.4, 2, 1, 8, '#8d8779', 0.02, { edge: 1 });
      });
    }
  );
  for (const [x, z] of [
    [-2, 0.5],
    [-1.2, 0.55],
    [2.3, 0.4],
    [2.5, -0.2]
  ]) {
    moss(b, x, 0.1, z, 0.55, 0.35, 0, { col: IVY, c2: IVY2 });
    ink(b, 0.3, () =>
      leafCloud(b, 24, 0.26, IVY2, () => [
        [x + (b.R() - 0.5) * 0.9, 0.1 + b.R() * 0.3, z + (b.R() - 0.5) * 0.5],
        [b.R() - 0.5, 0.7, b.R() - 0.2]
      ])
    );
  }
  moss(b, -1.9, 4.02, 0, 0.7, 0.3, 0, { col: IVY, c2: IVY2 });
  b.solid(2.2, 3.8, 0.7, -1.7);
  b.solid(1.8, 2.7, 0.7, 0.5);
  b.solid(1, 1.2, 0.7, 2.1);
};
const wallLow = b => {
  const t = 0.6,
    out = [
      [-2.7, -0.6],
      [2.7, -0.6],
      [2.65, 0.2],
      [2.3, 0.35],
      [2.35, 0.95],
      [1.95, 1.05],
      [1.8, 0.9],
      [1.7, 1.45],
      [1.35, 1.55],
      [1.25, 1.9],
      [0.9, 1.95],
      [-2.6, 2.05],
      [-2.7, 1.95]
    ];
  const marks = () => {
    blot(b, -1.2, 0.8, 0.9, 0.4, '#a5a099');
    blot(b, 0.6, 1.2, 0.5, 0.4, '#bfbab2');
    drips(b, -2.6, 1, 1.95, 0.9, 12, '#8a8578', 0.02, { edge: 1 });
    crack(b, 0.9, 1.9, 1.8, -1.6);
    crack(b, 1.5, 1.4, 1.2, -1.4);
    crack(b, -0.6, 1.9, 1.3);
    crack(b, -2.2, 0.9, 0.9, -0.8);
  };
  skin(
    b,
    () => on(b, [0, 0, t / 2], 0, () => plate(b, out, -t, 0, '#b3aea6', { bevel: 0.05, vary: 0.02 })),
    () => {
      on(b, [0, 0, t / 2], 0, marks);
      // the back had nothing on it at all
      aside(b, 0, dice(t, 5), () =>
        on(b, [0, 0, -t / 2], Math.PI, () => {
          blot(b, 1.1, 0.9, 0.8, 0.4, '#a5a099');
          drips(b, -1, 2.5, 1.95, 0.8, 9, '#8a8578', 0.02, { edge: 1 });
          crack(b, 0.4, 1.95, 1.7, -1.7);
          crack(b, -1.3, 1.5, 1.1, -1.3);
        })
      );
    }
  );
  moss(b, -2.0, 2.05, 0.05, 0.75, 0.32, 0.9, { a: R90 });
  chunk(b, 0.55, 0.5, 0.5, '#a5a099', 2.05, 1.15, 0, [0, 0.3, 0.1]);
  for (const [x, z, s] of [
    [2.95, 0.3, 0.28],
    [3.2, -0.3, 0.2],
    [2.7, 0.65, 0.22]
  ])
    chunk(b, s * 1.4, s, s, CON2, x, 0.1, z, [b.R(), b.R() * 3, 0], 0.1);
  tuftOf(b, -1.6, 0, 0.5, 14, 0.6);
  tuftOf(b, 1.4, 0, 0.5, 12, 0.55);
  tuftOf(b, 0.2, 0, 0.45, 6, 0.4);
  b.solid(3.8, 1.9, 0.7, -0.75);
  b.solid(1.4, 1, 0.7, 1.9);
};
const pillarRuin = b => {
  b.box(1.35, 0.6, 1.35, '#a39e95', 0, 0, 0);
  b.box(1.12, 0.2, 1.12, '#b8b2a7', 0, 0.38, 0);
  const g = new THREE.BoxGeometry(0.82, 2.6, 0.82, 2, 5, 2),
    a = g.attributes.position,
    m = new Map();
  for (let i = 0; i < a.count; i++) {
    const x = a.getX(i),
      y = a.getY(i),
      z = a.getZ(i),
      k = [x, y, z].map(v => v.toFixed(2)).join();
    if (!m.has(k)) m.set(k, [b.R() - 0.5, b.R() - 0.5, b.R() - 0.5]);
    const q = m.get(k);
    a.setXYZ(i, x + q[0] * 0.07, y + (y > 1.29 ? q[1] * 0.45 : 0), z + q[2] * 0.07);
  }
  const iron = () => {
    for (const [x, z] of [
      [-0.25, -0.25],
      [0.25, -0.25],
      [-0.25, 0.25],
      [0.25, 0.25]
    ])
      rebar(b, x, 2.85, z, 1, 1, 0.05);
  };
  skin(
    b,
    () => b.add(g, '#b8b2a7', [0, 1.65, 0], [0, 0, 0], [1, 1, 1], 0, 0, 0.04),
    () => {
      iron();
      for (let k = 0; k < 4; k++)
        on(b, [0, 0, 0], k * R90, () =>
          on(b, [0, 0, 0.42], 0, () => {
            crack(b, 0.05 - k * 0.07, 2.7 - k * 0.12, 1.1 - k * 0.1, -1.6, 0.03);
            crack(b, -0.1 + k * 0.09, 1.5 + k * 0.1, 0.55, -1.5 + k * 0.1, 0.03);
            drips(b, -0.36, 0.36, 2.6, 1.2, 5, '#97917f', 0.03, { edge: 1 });
          })
        );
    }
  );
  moss(b, 0.3, 0.42, 0.4, 0.35, 0.3, 0.2);
  moss(b, -0.4, 0.42, -0.2, 0.3, 0.35, 0.2);
  b.post(0.55, 2.8);
};
const archRuin = b => {
  const a = 1.0,
    w = 0.42,
    o = [],
    n = 14,
    y = 2.6;
  o.push([-a - w, -0.6]);
  for (let i = 0; i <= n; i++) {
    const t = Math.PI - (i / n) * Math.PI;
    o.push([Math.cos(t) * (a + w), y + Math.sin(t) * (a + w)]);
  }
  o.push([a + w, -0.9], [a, -0.9]);
  for (let i = 0; i <= n; i++) {
    const t = (i / n) * Math.PI;
    o.push([Math.cos(t) * a, y + Math.sin(t) * a]);
  }
  o.push([-a, -0.6]);
  skin(
    b,
    () => plate(b, o, -0.38, 0.38, '#b1aca4', { bevel: 0.05, vary: 0.03 }),
    () => {
      for (const s of [0, 1])
        on(b, [0, 0, 0], s * Math.PI, () =>
          on(b, [0, 0, 0.39], 0, () => {
            crack(b, 1.2, 2.4 - s * 0.5, 0.8, -1.5);
            crack(b, -1.2, 1.6 + s * 0.6, 0.7, -1.6);
            drips(b, 1.05, 1.36, 2.6, 1.1, 4, '#8d8779', 0.02, { edge: 1 });
            drips(b, -1.36, -1.05, 2.6, 0.9, 4, '#8d8779', 0.02, { edge: 1 });
            // damp spots, where the lime has gone
            for (const [x, yy, r] of [
              [-0.72, 3.55, 0.13],
              [1.2, 3.1, 0.1]
            ])
              blot(b, x, yy, r, r * 1.3, '#8f8877', 0.02);
          })
        );
    }
  );
  moss(b, 0.55, 3.92, 0, 0.6, 0.36, 0.6);
  moss(b, 1.1, 3.55, 0.1, 0.35, 0.36, 0.7);
  ivy(b, 0.1, 3.62, 0, 1.0, 1.7, 'x', { out: 0.3 });
  vineOn(
    b,
    [
      [0.5, 3.6, 0.1],
      [0.45, 2.9, 0.05],
      [0.55, 2.3, 0]
    ],
    0.025
  );
  vineOn(
    b,
    [
      [-0.1, 3.65, 0],
      [-0.05, 3.0, 0.1],
      [-0.15, 2.6, 0]
    ],
    0.025
  );
  for (const s of [-1, 1]) b.solid(0.5, 3, 0.8, s * 1.2);
  b.solid(2.6, 4.1, 0.8, 0, 3.4, 0);
};
const stepsRuin = b => {
  const n = 5,
    C = '#bdb6ab',
    C2 = '#a8a29a';
  const body = () => {
    for (let i = 0; i < n; i++) {
      const z = 1.45 - i * 0.58,
        y = 0.42 + i * 0.44;
      b.box(2.0, y + 0.6, 0.6, i % 2 ? C : '#b6afa4', 0, (y - 0.6) / 2, z, [0, 0, 0], { vary: 0.02 });
      ink(b, 0.4, () => b.box(2.06, 0.1, 0.62, '#cbc5ba', 0, y - 0.03, z + 0.02, [0, 0, 0], { vary: 0.02 }));
    }
    chunk(b, 1.98, 2.7, 0.95, C2, 0, 0.84, -1.6, [0, 0, 0], 0.1);
  };
  skin(b, body, () => {
    on(b, [1.02, 0, 0], R90, () => {
      drips(b, -1.4, 1.9, 0.3, 0.8, 9, '#8a8475', 0.02, { edge: 1 });
      crack(b, 0.8, 1.6, 1.4, -1.6, 0.02);
      crack(b, -0.2, 0.9, 0.9, -1.2, 0.02);
      blot(b, 1, 0.8, 0.5, 0.5, '#9a948a', 0.015);
    });
    // the other side, and the risers
    aside(b, 0, dice(n, 3), () => {
      on(b, [-1.02, 0, 0], -R90, () => {
        drips(b, -1.9, 1.4, 0.3, 0.8, 8, '#8a8475', 0.02, { edge: 1 });
        crack(b, -1.2, 1.9, 1.5, -1.5);
      });
      on(b, [0, 0, 1.76], 0, () => crack(b, 0.35, 0.4, 0.6, -1.9));
      // worn treads
      on(b, [0, 1.3, 0.3], [-R90, 0, 0], () => crack(b, 0.5, -0.24, 0.5, 2.2));
      on(b, [0, 2.18, -0.9], [-R90, 0, 0], () => crack(b, -0.4, -0.2, 0.55, 1.1));
      on(b, [0, 0, -2.08], Math.PI, () => {
        drips(b, -0.9, 0.9, 1.5, 1.2, 7, '#8a8475', 0.02, { edge: 1 });
        crack(b, 0.2, 1.9, 1.6, -1.4);
      });
    });
  });
  rebar(b, 0.7, 2.1, -1.8, 3, 0.7, 0.4);
  moss(b, -0.8, 1.0, 1.0, 0.3, 0.25, 0.3);
  moss(b, 0.9, 0.5, 1.6, 0.25, 0.25, 0.3);
  moss(b, -0.7, 2.3, -0.6, 0.35, 0.3, 0.3);
  tuftOf(b, -1.1, 0, 0.8, 8, 0.45);
  for (let i = 0; i < 4; i++) b.solid(2, 0.5 + i * 0.52, 3.3 - i * 0.8, 0, -1, -0.05 - i * 0.35, 1);
};
const blockSunk = b => {
  on(b, [0, 0.55, 0], [0.32, 0.1, 0.38], () => {
    skin(
      b,
      () => chunk(b, 1.75, 1.75, 1.6, '#b0aaa0', 0, 0, 0, [0, 0, 0], 0.1),
      () => {
        for (let k = 0; k < 4; k++)
          on(b, [0, 0, 0], k * R90, () =>
            on(b, [0, 0, k % 2 ? 0.9 : 0.83], 0, () => {
              drips(b, -0.75, 0.75, 0.72, 1.0, 9, k % 2 ? '#938d80' : '#a59f92', 0.03, { edge: 1 });
              crack(b, 0.1 - k * 0.15, 0.75 - k * 0.1, 1.2, -1.5 + k * 0.15, 0.04);
              if (k === 1) {
                blot(b, 0.35, -0.3, 0.25, 0.45, '#8f897b', 0.03);
                blot(b, 0.55, 0.15, 0.15, 0.3, '#979182', 0.05);
              }
            })
          );
        aside(b, 0, dice(4, 4), () => on(b, [0, 0.9, 0], [-R90, 0, 0], () => crack(b, -0.5, 0.6, 1.5, -0.9)));
      }
    );
  });
  moss(b, 0.1, 1.5, -0.15, 0.75, 0.7, 0.6);
  moss(b, -0.5, 1.0, 0.5, 0.35, 0.35, 0.5);
  b.post(1, 1.4);
};
const slabTilt = b => {
  on(b, [0, 0.55, 0], [0.45, 0.4, 0.5], () => {
    skin(
      b,
      () => chunk(b, 2.1, 0.75, 1.6, '#b9b4aa', 0, 0, 0, [0, 0, 0], 0.18),
      () => {
        on(b, [0, 0.4, 0], [-R90, 0, 0], () => {
          crack(b, -0.5, 0.5, 1.3, -0.4, 0.05);
          crack(b, 0.5, -0.2, 0.8, 0.9, 0.05);
        });
        aside(b, 0, dice(2, 8), () => {
          on(b, [0, 0, 0.8], 0, () => {
            drips(b, -0.9, 0.9, 0.2, 0.55, 7, '#8d8779', 0.02, { edge: 1 });
            crack(b, 0.3, 0.3, 0.6, -1.3);
          });
          on(b, [1.05, 0, 0], R90, () => {
            drips(b, -0.7, 0.7, 0.2, 0.5, 5, '#8d8779', 0.02, { edge: 1 });
            crack(b, -0.2, 0.3, 0.6, -1.8);
          });
        });
      }
    );
    for (let i = 0; i < 4; i++) {
      const x = -0.6 + i * 0.42,
        y = 0.1 + b.R() * 0.15;
      aside(b, 2 * (1 + 4 * (b.far || b.constructor.lite ? 6 : 8)), dice(x, y), () =>
        ink(b, 0.4, () =>
          rod(b, [
            [x, 0.05, -0.6],
            [x, y, -1.1],
            [x + 0.12, y + 0.35, -1.25 + b.R() * 0.1]
          ])
        )
      );
    }
    moss(b, -0.6, 0.42, 0.1, 0.55, 0.6, 0);
    moss(b, 0.1, 0.43, -0.5, 0.5, 0.35, 0);
  });
  moss(b, -0.7, 0.2, 0.7, 0.55, 0.4, 0.2);
  chunk(b, 0.6, 0.3, 0.4, CON2, 1.2, 0.1, 0.7, [0, 0.4, 0], 0.08);
  b.post(0.8, 1);
};
const rubble = b => {
  const br = (x, y, z, r, s = 1) => {
    on(b, [x, y, z], r, () => {
      const c = pick(b, ['#b5533f', '#9c4233', '#c2694f']),
        cut = b.R() < 0.35;
      made(b, MT.STONE, () => {
        // whole ones, and ones that broke across
        if (cut) chunk(b, 0.4 * s, 0.28 * s, 0.33 * s, c, 0, 0, 0, [0, 0, 0], 0.07);
        else b.box(0.62 * s, 0.28 * s, 0.34 * s, c, 0, 0, 0, [0, 0, 0], { vary: 0.12 });
        // old mortar still sits on them
        if (!cut && b.R() < 0.6)
          b.box(0.5 * s, 0.035, 0.3 * s, '#c9c1b1', 0.03, 0.15 * s, 0, [0, 0.06, 0.02], { vary: 0.1 });
        else ink(b, 0, () => b.box(0.22 * s, 0.01, 0.12 * s, '#6d2d22', 0, 0.143 * s, 0));
      });
    });
  };
  const off = onto(b, () => {
    chunk(b, 1.5, 0.55, 1.15, '#c0bbb1', -0.45, 0.3, 0.9, [0.05, 0.3, -0.03], 0.16);
    chunk(b, 0.75, 0.8, 0.6, '#b5b0a7', -0.35, 0.75, -0.35, [0.2, 0.5, 0.2]);
  });
  // the big slab is cracked through; its iron sticks out
  on(b, [-0.45, 0.35, 1.45], [0, 0.3, 0], () => {
    crack(b, 0.2, 0.2, 0.6);
    crack(b, -0.4, 0.15, 0.4);
  });
  on(b, [-0.45, 0.58, 0.9], [-R90, 0, 0.3], () => crack(b, 0.1, 0.5, 1.0, -1.9));
  off();
  for (const [x, z, k] of [
    [-1.15, 0.95, 0],
    [-1.05, 1.3, 0.1]
  ])
    rod(b, [
      [x + 0.15, 0.36, z],
      [x - 0.15, 0.4, z + k],
      [x - 0.42, 0.56 + k, z + 0.05],
      [x - 0.5, 0.8 + k, z + 0.16]
    ]);
  chunk(b, 0.65, 0.5, 0.5, '#aaa59d', 0.3, 0.7, 0.35, [0, 0.3, 0.1]);
  chunk(b, 0.8, 0.8, 0.6, '#a5a3a6', 1.05, 0.4, -0.35, [0.2, 0.7, 0.3]);
  chunk(b, 0.5, 0.4, 0.45, '#b5b0a7', 1.65, 0.2, -0.75, [0, 0.4, 0]);
  chunk(b, 0.28, 1.25, 0.25, '#b5b0a7', 0.75, 0.45, 1.1, [0.75, 0, -0.75], 0.05);
  for (const p of [
    [-1.0, 0.9, -0.75, [0, 0.2, 0.1]],
    [-0.95, 0.6, -0.7, [0, 0.1, 0]],
    [0.55, 1.15, -1.05, [0, 0.3, 0]],
    [0.95, 0.95, -1.0, [0, 0.3, 0]],
    [0.4, 0.85, -1.0, [0, 0.35, 0]],
    [0.75, 0.6, -0.95, [0, 0.3, 0]],
    [1.1, 0.6, -0.9, [0, 0.3, 0]],
    [0.35, 0.25, 1.0, [0, 0.6, 0]],
    [0.85, 0.2, 0.75, [0, -0.4, 0.1]],
    [1.25, 0.2, 0.45, [0, 0.5, 0]],
    [-1.7, 0.15, 0.2, [0, 0.9, 0]],
    [1.6, 0.15, 1.0, [0, 0.2, 0]],
    [-0.9, 0.15, 1.85, [0, 0.3, 0]],
    [0.2, 0.5, 0.75, [0.2, 0.2, 0.3]],
    [-0.1, 0.35, -0.9, [0, 1, 0]]
  ])
    br(...p);
  for (const [x, z, h] of [
    [-0.4, -1.0, 0.9],
    [-1.6, -0.5, 1.1],
    [1.5, -1.1, 1.0],
    [0.2, 1.7, 0.4],
    [1.3, 1.2, 0.45],
    [-0.1, 1.9, 0.35],
    [0.1, 0.1, 0.5]
  ])
    tuftOf(b, x, 0.05, z, 12, h, ['#86a34a', '#5f8a3c'], { r: 0.2 });
  moss(b, 0.2, 0.55, -0.35, 0.8, 0.5, 0);
  moss(b, 1.5, 0.1, 0.4, 0.5, 0.4, 0);
  b.solid(2.8, 0.9, 2.4);
};
const pipeRuin = b => {
  const y = 0.72,
    C = '#9c9a94';
  on(b, [0, y, 0], [R90, 0, 0], () => {
    b.add(new Tin(0.82, 0.82, 2.9, 22, 1, true), C, [0, 0, 0], [0, 0, 0], [1, 1, 1], 0, 0, 0.06);
    made(b, MT.STONE, () => {
      b.add(new Tin(0.68, 0.68, 1.1, 22, 1, true), '#6c6d6b', [0, 0.9, 0], [0, 0, 0], [1, 1, 1], 0, 0, 0.05);
      b.add(new Tin(0.68, 0.68, 1.8, 22, 1, true), '#3a3c3d', [0, -0.55, 0], [0, 0, 0], [1, 1, 1], 0, 0, 0.05);
    });
    made(b, MT.PLAIN, () => b.cyl(0.67, 0.67, 0.05, '#1e2025', 0, -1.2, 0, [0, 0, 0], { seg: 14 }));
    for (const [t, r] of [
      [1.35, 0.98],
      [1.12, 0.92],
      [-0.35, 0.88],
      [-0.5, 0.88],
      [-1.35, 0.95]
    ]) {
      b.add(new Tin(r, r, 0.16, 22, 1, true), '#a3a6a8', [0, t, 0], [0, 0, 0], [1, 1, 1], 0, 0, 0.04);
      for (const e of [-1, 1])
        b.add(
          new THREE.RingGeometry(t > 1.3 || t < -1.3 ? 0.68 : 0.81, r, 22),
          '#a3a6a8',
          [0, t + e * 0.08, 0],
          [-e * R90, 0, 0]
        );
    }
    ink(b, 0, () => {
      for (let i = 0; i < 12; i++) {
        const a = b.R() * TAU;
        b.box(0.015, rr(b, 0.4, 1), 0.015, '#5d6165', Math.cos(a) * 0.825, rr(b, -0.8, 0.8), Math.sin(a) * 0.825);
      }
    });
  });
  for (const [x, z, r, k] of [
    [0.78, 1.72, 0.2, 0],
    [0.98, 1.45, 0.13, 1],
    [-0.86, 1.62, 0.16, 0]
  ])
    stone(b, r, k ? '#a3a6a8' : C, x, r * 0.35, z, [1.2, 0.75, 1]);
  moss(b, 0.1, 1.55, -0.2, 0.5, 0.75, 0.5);
  moss(b, -0.3, 1.5, -0.9, 0.4, 0.4, 0.4);
  moss(b, 0, 0.3, 1.15, 0.55, 0.6, 0);
  moss(b, 0.2, 0.05, 1.8, 0.7, 0.4, 0);
  for (const [x, z, h] of [
    [0.85, -0.9, 1],
    [0.95, -0.3, 0.8],
    [-0.8, 1.4, 0.5],
    [0.7, 1.7, 0.5],
    [-0.9, -0.8, 0.7],
    [0, 1.9, 0.4]
  ])
    tuftOf(b, x, 0, z, 12, h, ['#7f9a48', '#627f3c'], { r: 0.18 });
  b.solid(1.75, 1.5, 2.9);
};
const balcony = b => {
  const C = '#b0aba2';
  b.rail([0.76, 2.95, -1.45], [0.76, 2.95, 1.45], 0.9);
  const edge = [
    [0.85, -1.5],
    [0.85, 1.5],
    [0.1, 1.55],
    [-0.25, 1.3],
    [-0.55, 1.5],
    [-0.8, 1.1],
    [-1.0, 0.5],
    [-0.85, -0.2],
    [-1.05, -0.8],
    [-0.8, -1.5]
  ];
  skin(
    b,
    () => on(b, [0, 2.9, 0], [R90, 0, 0], () => plate(b, edge, 0, 0.36, C, { bevel: 0.05, vary: 0.03 })),
    () => {
      on(b, [0, 2.92, 0], [-R90, 0, 0], () => {
        crack(b, -0.4, -0.8, 1.4, 0.8);
        crack(b, 0.3, 0.9, 1, -1);
      });
      aside(b, 0, dice(3, 9), () => {
        on(b, [0.85, 2.7, 0], R90, () => {
          crack(b, 0.5, 0.15, 0.5, -1.9);
          drips(b, -1.4, 1.4, 0, 0.5, 9, '#86806a', 0.02, { edge: 1 });
        });
        // where it broke off, the iron still sticks out
        for (const [x, z] of [
          [-0.72, 1.0],
          [-0.86, 0.35],
          [-0.8, -0.3],
          [-0.9, -0.9]
        ])
          rod(b, [
            [x + 0.25, 2.72, z],
            [x - 0.14, 2.72, z],
            [x - 0.32, 2.72 - b.R() * 0.22, z + (b.R() - 0.5) * 0.2]
          ]);
      });
    }
  );
  for (const z of [-1.0, 1.05]) {
    skin(
      b,
      () => chunk(b, 0.42, 2.8, 0.42, '#a19c94', 0.55, 1.15, z, [0, 0, 0], 0.05),
      () => {
        on(b, [0.77, 0, z], R90, () => crack(b, 0, 2, 0.9, -1.5, 0.02));
        aside(b, 0, dice(z), () => {
          on(b, [0.55, 0, z + 0.22], 0, () => {
            crack(b, 0.05, 1.3, 0.7, -1.7);
            drips(b, -0.17, 0.17, 2.3, 1.1, 3, '#86806a', 0.02, { edge: 1 });
          });
          on(b, [0.33, 0, z], -R90, () => crack(b, 0, 2.3, 0.8, -1.5));
        });
      }
    );
    moss(b, 0.6, 0.1, z + 0.1, 0.35, 0.3, 0);
  }
  ink(b, 0.6, () => {
    const y0 = 2.95,
      y1 = 3.85;
    slab(b, 0.7, 0.86, y1, y1 + 0.14, -1.5, 1.45, '#c0bbb2');
    slab(b, 0.72, 0.84, y0 + 0.06, y0 + 0.16, -1.5, 1.45, '#a8a39b');
    for (let i = 0; i < 8; i++) {
      const z = -1.45 + i * 0.41;
      b.box(0.13, 0.9, 0.12, C, 0.78, 3.42, z, [0, 0, (b.R() - 0.5) * 0.06]);
    }
    slab(b, -0.55, 0.8, y1, y1 + 0.14, -1.52, -1.38, '#c0bbb2');
    for (const x of [0.35, -0.1]) b.box(0.12, 0.9, 0.12, C, x, 3.42, -1.45);
  });
  frondFern(b, -0.45, 2.95, 0.35, 13, 1.15, '#6f9a42', '#4f7d35');
  moss(b, -0.3, 2.95, 0.4, 0.5, 0.55, 0.3);
  moss(b, 0.75, 2.95, 0.8, 0.2, 0.4, 0.5, { a: 0 });
  moss(b, 0, 2.95, -1.1, 0.4, 0.25, 0);
  b.solid(1.8, 3, 3, 0, 2.55, 0);
  b.post(0.35, 2.6, 0.55, -1);
  b.post(0.35, 2.6, 0.55, 1.05);
};

// ---- the kidz' own pieces
export const crown = (b, r, h, col = '#e5b33d') => {
  const N = 7,
    f = (u, v) => {
      const a = u * TAU,
        p = Math.pow(Math.abs(Math.cos((a * N) / 2)), 1.5),
        R = r * (1 + v * 0.16 + 0.1 * v * v);
      return [Math.cos(a) * R, v * h * (0.5 + 0.5 * p), Math.sin(a) * R];
    };
  made(b, MT.PLAIN, () => {
    cloth(b, f, 56, 5, (u, v) => (v > 0.8 ? '#f1cb62' : col), { glow: 0.3, vary: 0.03, th: 0.03, under: '#8d6420' });
    for (const [y, t] of [
      [0.05, 0.05],
      [0.26, 0.028]
    ])
      b.add(
        new Ring(r * (1.02 + y * 0.1), t * Math.min(1, r * 2.4), 10, 40),
        '#d9a233',
        [0, h * y, 0],
        [R90, 0, 0],
        [1, 1, 1],
        0,
        0.3
      );
    for (let i = 0; i < N; i++) {
      const q = f(i / N, 1),
        a = (i / N) * TAU;
      b.add(
        new THREE.SphereGeometry(r * 0.085, 12, 8),
        '#f4d67a',
        [q[0], q[1] + r * 0.04, q[2]],
        [0, 0, 0],
        [1, 1, 1],
        0,
        0.4
      );
      const g = a + TAU / N / 2;
      b.add(
        new THREE.SphereGeometry(r * 0.075, 12, 8),
        i % 2 ? '#b8323f' : '#2f7f9a',
        [Math.cos(g) * r * 1.05, h * 0.15, Math.sin(g) * r * 1.05],
        [0, 0, 0],
        [1, 1, 1],
        0,
        0.4
      );
    }
  });
};
// crocodile head looking along +x, length about 4 at s = 1
const HG = [hue('#3f8a35'), hue('#75b04a'), hue('#22502a'), hue('#cdd08a'), hue('#8f3f45')];
const scaly = b => (p, n, c) => {
  const f = fleck(p[0] * 1.7, p[1] * 1.6, p[2] * 2);
  for (let i = 0; i < 3; i++) c[i] = HG[0][i];
  blend(c, HG[1], sm(0, 1.3, f + n.y * 0.7) * 0.75);
  blend(c, HG[2], sm(0.2, -1.2, f) * 0.75);
  blend(c, HG[3], sm(-0.15, -0.75, n.y) * 0.85);
};
export const croc = (b, s = 1) => {
  const G = '#4f8a44',
    q = p => p.map(v => v * s),
    E = (c, r, k, o) => ell(q(c), q(r), G, k * s, o),
    up = [
      [-1.5, 0.6, 0.86, 0.12],
      [-1.0, 0.82, 1.02, 0.3],
      [-0.5, 0.84, 1.02, 0.34],
      [0, 0.66, 0.78, 0.36],
      [0.5, 0.5, 0.67, 0.36],
      [1.2, 0.43, 0.59, 0.36],
      [1.8, 0.43, 0.57, 0.35],
      [2.12, 0.47, 0.62, 0.34],
      [2.38, 0.3, 0.54, 0.38]
    ],
    lo = [
      [-1.5, 0.58, 0.5, 0.02],
      [-0.9, 0.74, 0.3, 0.0],
      [0, 0.56, 0.29, 0.0],
      [1, 0.41, 0.29, 0.04],
      [1.9, 0.39, 0.29, 0.08],
      [2.26, 0.22, 0.27, 0.14]
    ],
    skin = scaly(b),
    wide = (R, x) => {
      let i = 0;
      while (i < R.length - 2 && x > R[i + 1][0]) i++;
      const t = (x - R[i][0]) / (R[i + 1][0] - R[i][0]);
      return R[i][1] + (R[i + 1][1] - R[i][1]) * t;
    };
  const far = b.far ? 1.5 : 1,
    h = 0.066 * s * far,
    dot = (x, y, z) => {
      const u = x / s,
        v = y / s,
        w = Math.abs(z / s);
      if (v < 0.5) return 0;
      const r =
        Math.exp(-(((w - 0.13) / 0.06) ** 2)) * Math.max(0, Math.sin(u * 15)) ** 2 * sm(-0.1, 0.3, u) * sm(1.9, 1.5, u);
      return (
        (r * 0.05 + (u < -0.95 ? Math.max(0, Math.sin(u * 15)) * Math.max(0, Math.sin(w * 13 + 0.6)) * 0.022 : 0)) * s
      );
    };
  sculpt(
    b,
    [
      body(up.map(q), G, 0.1 * s, { ax: 0, pw: 2.4 }),
      both([]).concat(
        [-1, 1].flatMap(z => [
          E([-0.7, 0.98, z * 0.52], [0.4, 0.33, 0.27], 0.12),
          E([-0.66, 1.17, z * 0.6], [0.33, 0.13, 0.22], 0.07),
          cap(q([-0.35, 0.9, z * 0.42]), q([1.3, 0.63, z * 0.24]), 0.1 * s, 0.05 * s, G, 0.14 * s),
          E([2.02, 0.63, z * 0.19], [0.19, 0.13, 0.14], 0.08),
          E([2.12, 0.74, z * 0.21], [0.08, 0.07, 0.05], 0.04, { cut: 1 }),
          E([-0.75, 0.5, z * 0.74], [0.45, 0.28, 0.16], 0.14)
        ])
      )
    ],
    h,
    {
      box: q([-1.72, -0.02, -1.1, 2.6, 1.42, 1.1]),
      mt: 1.35,
      grain: 0.8 / s,
      bump: dot,
      paint: (p, n, c) => {
        skin(
          p.map(v => v / s),
          n,
          c
        );
        if (n.y < -0.5 && p[1] < 0.42 * s) blend(c, HG[4], 0.8);
        if (Math.hypot(p[0] / s - 2.12, p[1] / s - 0.73, Math.abs(p[2] / s) - 0.21) < 0.075)
          blend(c, [0.01, 0.02, 0.01], 0.9);
      }
    }
  );
  sculpt(b, [body(lo.map(q), G, 0.1 * s, { ax: 0, pw: 2.3 })], h * 1.15, {
    box: q([-1.72, -0.2, -0.95, 2.45, 0.62, 0.95]),
    mt: 1.35,
    grain: 0.8 / s,
    paint: (p, n, c) => {
      skin(
        p.map(v => v / s),
        n,
        c
      );
      if (n.y > 0.35 && p[0] > -0.6 * s) blend(c, HG[4], 0.85);
    }
  });
  for (const z of [-1, 1]) {
    const e = [-0.6, 1.02, z * 0.66];
    ink(b, 0, () => {
      b.add(new THREE.SphereGeometry(0.2 * s, 22, 14), '#e3c25a', q(e), [0, 0, 0], [1, 1, 1], 0, 0.3, 0.02);
      b.add(
        new THREE.SphereGeometry(0.16 * s, 18, 12),
        '#0d0b08',
        q([e[0] + 0.03, e[1], e[2] + z * 0.062]),
        [0, 0, 0],
        [0.32, 0.95, 0.93],
        0,
        0,
        0
      );
      b.add(
        new THREE.SphereGeometry(0.035 * s, 8, 6),
        '#fff8e6',
        q([e[0] + 0.07, e[1] + 0.08, e[2] + z * 0.185]),
        [0, 0, 0],
        [1, 1, 1],
        0,
        0.8,
        0
      );
      for (let i = 0; i < 15; i++) {
        const x = -0.25 + i * 0.175,
          w = wide(up, x),
          d = i % 3 !== 1,
          l = (i % 4 === 2 ? 0.27 : 0.18) * (d ? 1 : 0.8);
        b.add(
          new Tip(0.05 * s, l * s, 9),
          '#eee4c4',
          q([x, d ? 0.37 - l * 0.42 : 0.29 + l * 0.35, z * (d ? w * 0.95 : wide(lo, x) * 0.95)]),
          [d ? Math.PI : 0, 0, z * (d ? 0.14 : -0.1)],
          [1, 1, 1],
          0,
          0.05
        );
      }
    });
  }
};
const crocRaft = b => {
  const y = TOP - 0.1;
  on(b, [0, 0, 0], R90, () => planks(b, -1.25, 1.25, -2.5, 2.5, y, WOODS, { rag: 0.14, yaw: 0.05 }));
  for (const s of [-1, 1]) board(b, [-2.5, y - 0.18, s * 1.05], [2.5, y - 0.18, s * 1.05], 0.22, 0.15, WOODS[1]);
  for (const x of [-2.25, 0, 2.25]) for (const z of [-1, 1]) post(b, x, z, -2.4, y - 0.08, 0.18, pick(b, WOODS));
  on(b, [-0.55, y + 0.06, 0.1], 0, () => {
    croc(b, 0.92);
    on(b, [-0.85, 0.98, 0], [0, 0, 0.12], () => crown(b, 0.62, 0.85));
  });
  post(b, -1.9, -1.1, y, y + 4.0, 0.14, TRUNK);
  post(b, 2.3, -1.05, y, y + 1.35, 0.14, TRUNK);
  wrap(b, -1.9, y + 3.75, -1.1, 0.15, 2);
  wrap(b, 2.3, y + 1.1, -1.05, 0.15, 2);
  const p = rope(b, [-1.9, y + 3.75, -1.1], [2.3, y + 1.1, -1.05], 0.22, 0.025, '#5d5a35', 10);
  for (let i = 1; i < 10; i++) {
    const [x, Y, z] = p[i],
      l = rr(b, 0.5, 0.75);
    cloth(
      b,
      (u, v) => [
        x + (u - 0.5) * 0.36 * (1 - v * 0.75) + Math.sin(v * 3) * 0.05,
        Y - v * l + (u - 0.5) * -0.2,
        z + Math.sin(v * 2.5 + i) * 0.06
      ],
      2,
      3,
      i % 2 ? '#8a9350' : '#75803f',
      { sway: 0.3, th: 0.012 }
    );
  }
  for (const [x, z, rx, rz, l] of [
    [-2.4, 1.0, 0.5, 0.5, 1.2],
    [-2.1, 0.2, 0.35, 0.7, 0],
    [-1.3, 1.2, 0.45, 0.25, 1.0],
    [0.8, 1.25, 0.5, 0.22, 1.1],
    [2.35, -0.6, 0.3, 0.5, 0.9],
    [2.3, 1.0, 0.35, 0.3, 0.8],
    [1.5, -1.0, 0.6, 0.25, 0.5]
  ])
    moss(b, x, y + 0.08, z, rx, rz, l);
  for (const [x, Y, z] of [
    [-1.7, y + 1.0, 0.55],
    [-0.6, y + 0.8, 0.5],
    [0.2, y + 0.62, -0.1],
    [-1.9, y + 0.6, -0.3]
  ])
    moss(b, x, Y, z, 0.35, 0.28, 0.5);
  b.solid(5, y + 0.1, 2.5, 0, y - 0.25, 0);
  b.solid(2.2, y + 1.9, 1.7, -1.2, y, 0.1);
  b.solid(2.2, y + 0.7, 1.1, 1.1, y, 0.1);
};
const ringStones = (b, r, n, s, cols = ['#8d837f', '#7a716e', '#9c918b']) => {
  for (let i = 0; i < n; i++) {
    const a = (i / n) * TAU + b.R() * 0.2;
    stone(b, s * rr(b, 0.95, 1.3), pick(b, cols), Math.cos(a) * r, s * (0.3 + 0.12 * b.R()), Math.sin(a) * r, [
      1.15,
      rr(b, 0.65, 0.95),
      0.95
    ]);
  }
};
const flagEnola = b => {
  ringStones(b, 0.62, 9, 0.3);
  b.beam([0.05, -0.4, 0], [-0.05, 1.8, 0], 0.16, TRUNK, { r2: 0.13, seg: 7 });
  b.beam([-0.05, 1.8, 0], [0.08, 3.6, 0], 0.13, TRUNK, { r2: 0.11, seg: 7 });
  b.beam([0.08, 3.6, 0], [0.02, 6.1, 0], 0.11, TRUNK, { r2: 0.1, seg: 7 });
  b.beam([-0.02, 1.7, 0], [-0.35, 2.2, 0.1], 0.07, TRUNK, { r2: 0.04 });
  for (const [y, l] of [
    [6.0, 0.5],
    [2.1, 0.6],
    [1.6, 0.8],
    [0.5, 0.3]
  ])
    moss(b, 0, y, 0.05, 0.2, 0.2, l);
  vineOn(
    b,
    [
      [0.15, 0.3, 0.1],
      [-0.1, 0.9, 0.15],
      [0.12, 1.5, 0.1],
      [-0.12, 2.1, 0.1]
    ],
    0.05,
    MOSS,
    MOSS2
  );
  for (const y of [5.55, 4.25]) wrap(b, 0.06, y, 0, 0.13, 3);
  b.post(0.25, 6);
};
const totemEnola = b => {
  ringStones(b, 0.68, 9, 0.32);
  for (let i = 0; i < 9; i++) {
    const a = (i / 9) * TAU;
    board(
      b,
      [Math.cos(a) * 0.27, -0.4, Math.sin(a) * 0.27],
      [Math.cos(a) * 0.25, 5.0, Math.sin(a) * 0.25],
      0.2,
      0.14,
      pick(b, ['#7c5a45', '#8a6650', '#6d4e3c']),
      { vary: 0.06 }
    );
  }
  b.cyl(0.24, 0.27, 5.4, '#6d4e3c', 0, 2.3, 0, [0, 0, 0], { seg: 9 });
  ink(b, 0, () => {
    for (const [k, c] of [
      [0.23, '#a98365'],
      [0.15, '#8d6a50'],
      [0.08, '#a98365']
    ].entries())
      b.cyl(c[0], c[0], 0.02, c[1], 0, 5.0 + k * 0.004, 0, [0, 0, 0], { seg: 9 });
  });
  on(b, [0, 0, 0], 0.78, () => {
    on(b, [-0.1, 3.72, 0.15], -0.35, () => {
      croc(b, 0.36);
      on(b, [-0.35, 0.38, 0], [0, 0, 0.2], () => crown(b, 0.27, 0.42));
    });
    on(b, [0, 3.35, 0.32], [0, 0, -0.14], () => {
      b.beam([-1.1, 0, 0], [1.1, 0, 0], 0.085, '#75543f', { seg: 7 });
      wrapX(b, -0.85);
      wrapX(b, 0.8);
    });
    for (const [x, y, l, c] of [
      [-0.88, 3.42, 1.15, '#e08a3c'],
      [0.82, 3.18, 1.15, '#e3b04a']
    ])
      cloth(
        b,
        (u, v) => [
          x + (u - 0.5) * 0.2 * (1 - v * 0.3) + Math.sin(v * 4) * 0.03,
          y - v * l,
          0.36 + Math.sin(v * 3) * 0.06
        ],
        2,
        5,
        c,
        { sway: 0.3, th: 0.012 }
      );
    // yellow leaf shield, white crossed shield
    on(b, [0.02, 2.75, 0.34], 0, () => {
      const L = Array.from({ length: 7 }, (_, i) => {
        const a = -0.25 + i * 0.61,
          l = i === 3 ? 0.4 : 0.32;
        return [Math.cos(a) * l, -0.12 + Math.sin(a) * l];
      });
      sculpt(
        b,
        [
          ell([0, 0, 0], [0.42, 0.6, 0.15], '#cbbf49', 0.03),
          ...L.map(q =>
            ell(
              [q[0] * 0.52, -0.12 + (q[1] + 0.12) * 0.52, 0.135],
              [0.055, Math.hypot(q[0], q[1] + 0.12) * 0.5, 0.035],
              '#7f8a2c',
              0.025,
              { rot: [0, 0, Math.atan2(q[1] + 0.12, q[0]) - R90] }
            )
          ),
          cap([0, -0.12, 0.14], [0.03, -0.42, 0.1], 0.018, 0.012, '#7f8a2c', 0.02)
        ],
        b.far ? 0.055 : 0.034,
        {
          box: [-0.52, -0.7, -0.22, 0.52, 0.7, 0.26],
          paint: (p, n, c) => blend(c, hue('#a8862c'), sm(0.2, 1.3, fleck(p[0] * 5, p[1] * 5, 1)) * 0.4)
        }
      );
    });
    on(b, [0, 1.45, 0.33], 0, () => {
      plate(
        b,
        [
          [-0.5, 0.75],
          [-0.26, 0.42],
          [0, 0.5],
          [0.26, 0.42],
          [0.5, 0.72],
          [0.5, -0.05],
          [0.38, -0.4],
          [0.15, -0.65],
          [0, -0.7],
          [-0.2, -0.6],
          [-0.42, -0.3],
          [-0.52, 0.1]
        ],
        -0.06,
        0.06,
        '#e9e5dc',
        { bevel: 0.04, vary: 0.02 }
      );
      ink(b, 0, () => {
        paint(
          b,
          [
            [-0.34, 0.32],
            [-0.05, 0.02],
            [0.3, -0.3]
          ],
          0.055,
          '#e07a62',
          0.07
        );
        paint(
          b,
          [
            [0.34, 0.34],
            [0.05, 0.05],
            [-0.28, -0.28]
          ],
          0.055,
          '#e07a62',
          0.075
        );
        paint(
          b,
          [
            [-0.2, -0.52],
            [-0.05, -0.45]
          ],
          0.03,
          INK,
          0.07
        );
      });
    });
  });
  b.post(0.55, 5);
};
const wrapX = (b, x) =>
  ink(b, 0.45, () => {
    for (let i = 0; i < 3; i++)
      b.add(new Ring(0.1, 0.04, 4, 8), i % 2 ? '#9a7f58' : ROPE, [x + i * 0.07, 0, 0], [0, R90, 0]);
  });
// three camouflaged steel helmets: one shell each, hollow, with a rolled brim that flares over ears and neck. Front is +x
const STEEL = [hue('#7d7780'), hue('#4b3a7c'), hue('#1d1826')];
const steelR = (y, a) =>
  (y > 0 ? 0.47 * Math.sqrt(Math.max(0, 1 - (y / 0.56) ** 2)) : 0.47 + 0.5 * y * y + 0.17 * sm(-0.08, -0.32, y)) *
  (1 + 0.1 * Math.cos(a) ** 2);
const steelRim = a => -0.24 - 0.05 * Math.cos(a * 2) * -1 + 0.05 * Math.cos(a);
const steelShell = (b, kind) => {
  const f = (x, y, z) => {
    const a = Math.atan2(z, x),
      r = Math.hypot(x, z),
      k = 1 + 0.1 * Math.cos(a) ** 2,
      Y = Math.max(y, 0) / 0.56,
      R = r / k / (y > 0 ? 0.47 : steelR(y, 0) / 1.1),
      q = Math.sqrt(R * R + Y * Y),
      d = (q - 1) * 0.47,
      w = 0.021 + 0.017 * sm(0.02, -0.2, y),
      sh = Math.abs(d + w) - w,
      cut = steelRim(a) - y,
      rim = Math.hypot(d + w * 0.4, y - steelRim(a)) - 0.031;
    const t = Math.max(sh, cut),
      h = Math.max(0, 0.5 - (0.5 * (rim - t)) / 0.02);
    return Math.min(1, h) >= 1 ? rim : t + (rim - t) * h - 0.02 * h * (1 - h);
  };
  const S = [{ col: '#8d8794', k: 0.03, f }];
  if (kind === 1)
    for (const [y, z] of [
      [0.24, -0.06],
      [0.31, 0.05],
      [0.17, 0.055]
    ])
      S.push(cap([0.3, y, z], [0.7, y + 0.08, z], 0.034, 0.034, '#141018', 0.014, { cut: 1 }));
  if (kind === 2) S.push(cap([0.3, 0.2, -0.12], [0.7, 0.25, -0.12], 0.045, 0.03, '#141018', 0.014, { cut: 1 }));
  sculpt(b, S, b.far ? 0.055 : 0.0235, {
    box: [-0.72, -0.42, -0.7, 0.76, 0.62, 0.7],
    mt: MT.PAINT,
    grain: 1.7,
    bump: (x, y, z) => 0.012 * Math.exp(-(((x + 0.1) ** 2 + (y - 0.42) ** 2 + (z - 0.2) ** 2) / 0.012)) * -1,
    paint: (p, n, c) => {
      const [x, y, z] = p,
        v =
          Math.sin(x * 7.4 + kind * 2.1 + Math.sin(z * 6.3 + kind) * 1.4) +
          Math.sin(y * 8.4 + z * 5.1 + kind * 1.7) +
          0.5 * Math.sin(z * 11.1 - x * 5 + y * 6);
      for (let i = 0; i < 3; i++) c[i] = STEEL[0][i];
      blend(c, STEEL[1], sm(0.2, 0.36, v));
      blend(c, STEEL[2], (1 - sm(0.02, 0.15, Math.abs(v - 0.28))) * 0.85);
      const a = Math.atan2(z, x),
        inside = n.x * x + n.z * z + n.y * Math.max(y, 0.02) < 0;
      if (inside) blend(c, [0.02, 0.017, 0.02], 0.85);
      blend(c, STEEL[2], (1 - sm(0.0, 0.05, Math.abs(y - steelRim(a) - 0.055))) * 0.45);
      blend(c, [0.3, 0.27, 0.27], sm(0.72, 0.95, fleck(x * 6, y * 6, z * 6) * 0.5) * 0.4);
    }
  });
};
// a flat leather strap that hangs from under the brim, with a buckle on one of them
const strapOf = (b, x, z, l, buckle) => {
  const S = '#4f433d';
  cloth(
    b,
    (u, v) => [x + (u - 0.5) * 0.085, -0.2 - v * l, z + Math.sin(v * 2.6) * 0.035 * Math.sign(z)],
    4,
    12,
    u => (u < 0.16 || u > 0.84 ? '#3b312d' : S),
    { th: 0.014, sway: 0.05, under: '#392f2b' }
  );
  if (!buckle) return;
  const y = -0.2 - l,
    Z = z + 0.02 * Math.sign(z);
  made(b, MT.METAL, () => {
    const q = [
      [-0.065, 0.055],
      [0.065, 0.055],
      [0.065, -0.075],
      [-0.065, -0.075]
    ];
    for (let i = 0; i < 4; i++) {
      const p = q[i],
        w = q[(i + 1) % 4];
      b.beam([x + p[0], y + p[1], Z], [x + w[0], y + w[1], Z], 0.014, '#8f8578', { seg: 8 });
      b.blob(0.0155, '#8f8578', x + p[0], y + p[1], Z, [1, 1, 1], { rough: 0 });
    }
    b.beam([x, y + 0.055, Z], [x + 0.01, y - 0.07, Z + 0.012], 0.009, '#a89c8a', { seg: 6 });
  });
};
const goggles = b => {
  const R = (a, o) => {
    const y = 0.1 + 0.1 * Math.cos(a) + o,
      r = steelR(y, a) + 0.016;
    return [Math.cos(a) * r, y, Math.sin(a) * r];
  };
  cloth(
    b,
    (u, v) => R(u * TAU, (v - 0.5) * 0.1),
    64,
    4,
    (u, v) => (v < 0.2 || v > 0.8 ? '#3d3836' : '#5c5450'),
    { th: 0.018, under: '#2c2826' }
  );
  for (const s of [-1, 1]) {
    const a = s * 0.42,
      p = R(a, 0.0),
      d = V(Math.cos(a), 0.22, Math.sin(a)).normalize(),
      e = new THREE.Euler().setFromQuaternion(new THREE.Quaternion().setFromUnitVectors(V(0, 0, 1), d)),
      at = k => p.map((v, i) => v + d.getComponent(i) * k),
      r = [e.x, e.y, e.z],
      put = (g, c, k, m, gl = 0) => made(b, m, () => b.add(g, c, at(k), r, [1, 1, 1], 0, gl, 0.03));
    put(new THREE.CylinderGeometry(0.165, 0.185, 0.09, 40, 1, true).rotateX(R90), '#37322f', 0.015, MT.PAINT);
    put(new Ring(0.165, 0.026, 14, 44), '#77706c', 0.062, MT.METAL);
    put(new Ring(0.183, 0.016, 10, 44), '#4a4441', -0.02, MT.METAL);
    put(
      new THREE.SphereGeometry(0.31, 32, 14, 0, TAU, 0, 0.52).rotateX(R90).translate(0, 0, -0.268),
      '#7fa3a8',
      0.06,
      1.15,
      0.12
    );
    for (const [x, y, l] of [
      [-0.05, 0.055, 0.07],
      [-0.02, 0.03, 0.035]
    ])
      made(b, MT.PLAIN, () =>
        on(b, at(0.108), r, () =>
          b.beam([x, y, 0], [x + l * 0.7, y + l * 0.7, -0.006], 0.006, '#e4f1f0', { r2: 0.002, glow: 0.25 })
        )
      );
  }
  const c = R(0, 0.015);
  made(b, MT.PAINT, () => {
    b.beam([c[0] + 0.035, c[1], -0.09], [c[0] + 0.035, c[1], 0.09], 0.024, '#37322f', { seg: 10 });
  });
};
const helmetsEnola = b => {
  const horn = s => {
    const P = [
      [0.02, 0.1, s * 0.44],
      [0.03, 0.13, s * 0.6],
      [0.05, 0.24, s * 0.73],
      [0.07, 0.4, s * 0.77],
      [0.08, 0.56, s * 0.71]
    ];
    sculpt(b, [chain(P, [0.125, 0.118, 0.092, 0.055, 0.008], '#e9dfc8', 0.03)], b.far ? 0.05 : 0.021, {
      box: [-0.16, -0.06, s > 0 ? 0.36 : -0.94, 0.24, 0.62, s > 0 ? 0.94 : -0.36],
      grain: 2,
      bump: (x, y, z) => 0.003 * Math.sin(y * 30 + z * s * 30) * sm(0.5, 0.2, y),
      paint: (p, n, c) => {
        const t = sm(0.3, 0.6, p[1]);
        blend(c, hue('#6b5746'), t * t * 0.55);
        blend(c, hue('#a58d6d'), sm(0.62, 0.46, Math.abs(p[2])) * 0.6);
        blend(c, hue('#8a7356'), sm(0.9, 1.2, fleck(p[0] * 9, p[1] * 3, p[2] * 9)) * 0.5);
      }
    });
    made(b, MT.METAL, () => b.add(new Ring(0.128, 0.022, 12, 32), '#6b6360', [0.02, 0.1, s * 0.465], [0, 0, 0]));
  };
  const H = kind => {
    steelShell(b, kind);
    strapOf(b, 0.06, -0.5, 0.5, 1);
    strapOf(b, -0.04, 0.5, 0.42, 0);
    if (kind === 0) {
      goggles(b);
      made(b, MT.CLOTH, () =>
        sculpt(
          b,
          [
            ell([-0.46, 0.16, 0.22], [0.12, 0.1, 0.1], '#4c4648', 0.05),
            ell([-0.52, 0.06, 0.16], [0.09, 0.09, 0.09], '#5a5355', 0.05),
            ell([-0.44, 0.27, 0.14], [0.09, 0.07, 0.09], '#574f54', 0.05),
            ell([-0.5, 0.13, 0.06], [0.08, 0.08, 0.08], '#4a4447', 0.05)
          ],
          b.far ? 0.05 : 0.026,
          { box: [-0.68, -0.08, -0.06, -0.28, 0.4, 0.38], mt: MT.CLOTH, grain: 2 }
        )
      );
    }
    if (kind === 1) {
      horn(1);
      horn(-1);
      const p = [steelR(0.27, 0.75) * Math.cos(0.75), 0.27, -steelR(0.27, 0.75) * Math.sin(0.75)];
      sculpt(b, [cap(p, [p[0] + 0.2, p[1] + 0.22, p[2] - 0.16], 0.045, 0.006, '#6d5541', 0.02)], 0.017, {
        box: [p[0] - 0.07, p[1] - 0.07, p[2] - 0.24, p[0] + 0.28, p[1] + 0.29, p[2] + 0.07],
        grain: 2
      });
      made(b, MT.METAL, () => {
        const d = V(0.2, 0.22, -0.16).normalize(),
          e = new THREE.Euler().setFromQuaternion(new THREE.Quaternion().setFromUnitVectors(V(0, 0, 1), d));
        b.add(
          new Ring(0.055, 0.017, 10, 24),
          '#c8b48c',
          p.map((v, i) => v + d.getComponent(i) * 0.018),
          [e.x, e.y, e.z]
        );
      });
    }
    if (kind === 2) {
      made(b, MT.PLAIN, () => {
        const P = a => {
          const y = 0.3 - Math.abs(a - 0.35) * 0.3,
            r = steelR(y, a) + 0.004;
          return [Math.cos(a) * r, y, Math.sin(a) * r];
        };
        for (let i = 0; i < 7; i++) b.beam(P(0.02 + i * 0.1), P(0.12 + i * 0.1), 0.008, '#1d1822', { seg: 5 });
        for (let i = 0; i < 6; i++) {
          const q = P(0.08 + i * 0.1);
          b.beam([q[0], q[1] + 0.045, q[2]], [q[0] + 0.012, q[1] - 0.045, q[2]], 0.0085, '#d8cbb0', { seg: 6 });
        }
      });
    }
  };
  [-1.35, 0, 1.3].forEach((x, i) => {
    board(b, [x, -0.4, 0], [x + (b.R() - 0.5) * 0.08, 1.86, 0], 0.27, 0.24, pick(b, WOODS));
    made(b, MT.CLOTH, () => {
      for (let k = 0; k < 3; k++)
        b.add(
          new Ring(0.2, 0.036, 12, 30),
          k % 2 ? '#9a7f58' : ROPE,
          [x, 0.54 + k * 0.064, 0],
          [R90 + (k - 1) * 0.07, 0.05, 0]
        );
    });
    mark(b, [x, 1.66, 0.02, 1], [0, 1, 0], () =>
      on(b, [x, 1.72, 0.02], [0, -R90 + 0.5, i === 1 ? -0.05 : 0.05], () => H(i))
    );
    tuftOf(b, x, 0, 0.1, 10, 0.4, ['#7f7a4a', '#66703a']);
  });
  limb(
    b,
    [
      [-1.98, 0.94, 0.19],
      [-1.3, 0.76, 0.23],
      [-0.6, 0.66, 0.2],
      [0.1, 0.55, 0.24],
      [0.8, 0.52, 0.2],
      [1.5, 0.4, 0.23],
      [2.08, 0.4, 0.17]
    ],
    0.1,
    0.07,
    '#6d4e3c',
    10
  );
  limb(
    b,
    [
      [-0.72, 0.68, 0.22],
      [-0.86, 0.52, 0.32],
      [-1.02, 0.44, 0.34]
    ],
    0.042,
    0.018,
    '#6d4e3c',
    8
  );
  limb(
    b,
    [
      [0.72, 0.53, 0.21],
      [0.62, 0.7, 0.24],
      [0.5, 0.84, 0.22]
    ],
    0.045,
    0.016,
    '#6d4e3c',
    8
  );
  limb(
    b,
    [
      [-1.9, 0.92, 0.19],
      [-2.02, 1.02, 0.16],
      [-2.06, 1.12, 0.12]
    ],
    0.045,
    0.02,
    '#6d4e3c',
    8
  );
  b.solid(3.4, 2.2, 0.6);
};
const mushroom = (top, spots) => b => {
  ringStones(b, 0.48, 9, 0.2, ['#9a8a84', '#85766f', '#a89892']);
  const S = '#8f8177';
  made(b, MT.WOOD, () =>
    b.tube(
      [
        [0.04, -0.3, 0],
        [-0.04, 0.45, 0.02],
        [-0.12, 1.25, 0],
        [-0.04, 2, -0.02],
        [0.1, 2.7, 0]
      ],
      0.2,
      0.145,
      S,
      { per: 2, vary: 0.12 }
    )
  );
  on(b, [0.06, 2.25, 0], [0, 0, -0.12], () =>
    cloth(
      b,
      (u, v) => {
        const a = u * TAU;
        return [
          Math.cos(a) * (0.16 + v * 0.13),
          -v * (0.2 + 0.09 * (Math.round(u * 14) % 2)),
          Math.sin(a) * (0.16 + v * 0.13)
        ];
      },
      14,
      2,
      '#a59689',
      { th: 0.015 }
    )
  );
  ink(b, 0, () => {
    for (let i = 0; i < 8; i++) {
      const a = b.R() * TAU;
      b.beam(
        [Math.cos(a) * 0.17 - 0.06, 0.3 + b.R() * 0.8, Math.sin(a) * 0.17],
        [Math.cos(a) * 0.165 - 0.1, 1 + b.R() * 0.5, Math.sin(a) * 0.165],
        0.012,
        INK,
        { seg: 3 }
      );
    }
  });
  const R = 1.4,
    y = 2.68,
    cap = (u, v) => {
      const a = u * TAU,
        r = v * R * (1 + 0.03 * Math.sin(a * 5));
      return [
        0.1 + Math.cos(a) * r,
        y + 0.66 * Math.pow(1 - v * v, 1.1) - (v > 0.85 ? (v - 0.85) * 0.25 : 0) + 0.02 * Math.sin(a * 4),
        Math.sin(a) * r
      ];
    };
  cloth(b, cap, 26, 7, (u, v) => (v > 0.8 ? top[1] : top[0]), { th: 0.03, vary: 0.05, under: top[1] });
  ink(b, 0.5, () => {
    b.add(new Tip(R * 0.95, 0.36, 26, 1, true), '#6d625c', [0.1, y - 0.23, 0], [Math.PI, 0, 0], [1, 1, 1], 0, 0, 0.12);
  });
  ink(b, 0, () => {
    for (let i = 0; i < 26; i++) {
      const a = (i / 26) * TAU;
      b.beam(
        [0.1 + Math.cos(a) * 0.25, y - 0.37, Math.sin(a) * 0.25],
        [0.1 + Math.cos(a) * R * 0.93, y - 0.07, Math.sin(a) * R * 0.93],
        0.012,
        '#38302e',
        { seg: 3 }
      );
    }
  });
  const dot = (u, v, r, c, k = 0.05) => {
    const p = V(...cap(u, v)),
      n = V(...cap(u + 0.01, v))
        .sub(p)
        .cross(V(...cap(u, v + 0.01)).sub(p))
        .normalize();
    if (n.y < 0) n.negate();
    p.addScaledVector(n, k);
    const q = new THREE.Euler().setFromQuaternion(new THREE.Quaternion().setFromUnitVectors(V(0, 0, 1), n));
    on(b, p.toArray(), [q.x, q.y, q.z], () => blot(b, 0, 0, r, r * 0.8, c, 0));
  };
  for (let i = 0; i < (spots ? 30 : 12); i++) {
    const u = b.R(),
      v = Math.sqrt(rr(b, 0.03, 0.72)),
      r = rr(b, 0.07, 0.17);
    if (spots) {
      dot(u, v, r, '#e8f0f2');
      if (i % 3 === 0) dot(u, v, r * 0.5, top[0], 0.06);
    } else dot(u, v, r * 1.2, pick(b, ['#93a06a', '#6d7a4c']));
  }
  dot(0.05, 0.55, 0.28, spots ? '#6f7a3c' : '#5f7a38', 0.055);
  moss(b, 0.85, y + 0.35, 0.55, 0.2, 0.2, 0.2);
  moss(b, 0.35, 0.15, 0.2, 0.3, 0.28, 0);
  vineOn(
    b,
    [
      [0.12, 0.2, 0.12],
      [0.05, 0.7, 0.17],
      [0.02, 1.1, 0.16]
    ],
    0.05,
    MOSS,
    MOSS2
  );
  b.post(0.3, 2.3);
  b.solid(2, 3.3, 2, 0.1, 2.7, 0);
};

export const BUILDINGS = {
  'old-tower': oldTower,
  'garden-ruin': gardenRuin,
  'blaze-bar': blazeBar,
  'antenna-mast': antennaMast,
  'stash-bunker': stashBunker,
  'photo-wall': photoWall,
  'walk-long': walk(2.7, 9),
  'walk-long-wet': walk(2.7, 9, 1),
  'walk-square': walk(3, 3, 0, { w: 0.5 }),
  'walk-broken': walkBroken,
  'walk-rail': walkRail(),
  'walk-rail-gate': walkRail(0, 1),
  'walk-rail-wet': walkRail(1),
  jetty,
  'river-dock': riverDock,
  'rope-bridge': ropeBridge,
  'stilt-shack': stiltShack(),
  'stilt-shack-wet': stiltShack(1),
  'stilt-deck': stiltDeck,
  'stilt-tower': stiltTower,
  'stilt-stairs': stiltStairs,
  'wall-ruin': wallRuin,
  'wall-low': wallLow,
  'pillar-ruin': pillarRuin,
  'arch-ruin': archRuin,
  'steps-ruin': stepsRuin,
  'block-sunk': blockSunk,
  'slab-tilt': slabTilt,
  'rubble-pile': rubble,
  'pipe-ruin': pipeRuin,
  'balcony-ruin': balcony,
  'boat-sunk': b =>
    on(b, [0, -0.05, 0], [0.06, 0.1, 0.16], () => {
      rowboat(b, { wet: 1, water: 1, hole: 1 });
      b.solid(1.6, 0.8, 3.4);
    }),
  'rowboat-a': b => {
    on(b, [0, -0.1, 0], [0, 0.1, 0.03], () => {
      rowboat(b, { hole: 1 });
      oar(b, [-0.3, 0.62, -1.2], [0.2, 0.68, 0.7]);
    });
    b.solid(1.5, 0.8, 3.4);
  },
  'fort-croc-raft': crocRaft,
  'fort-flag-enola': flagEnola,
  'fort-totem-enola': totemEnola,
  'fort-helmets-enola': helmetsEnola,
  'fort-parasol-green': mushroom(['#7f8a5c', '#6b7550']),
  'fort-parasol-blue': mushroom(['#3f86c4', '#2f6aa3'], 1)
};
