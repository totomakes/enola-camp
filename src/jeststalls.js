// Jesterday's market: the ticket booth that still has one roll of tickets, a row of three stalls under patchwork awnings, and the jar stall behind its pallet counter.
// All of them look along +z.
import * as THREE from 'three';
import { Build } from './models.js';
import { jag, on, plate, rope, moss, tuftOf, vineOn } from './kit.js';
import { word } from './letters.js';
import { at, board, nail, slabOf } from './trim.js';
import * as J from './jestkit.js';
import { Ring, cloth } from './jestkit.js';
const { PI, TAU, BLUE, GOLD, IRON, CORD, WOOD, fray } = J,
  VL = (...a) => new THREE.Vector2(...a),
  turned = (b, pts, col, p = [0, 0, 0], r = [0, 0, 0], n = 24, o = {}) =>
    b.add(
      new THREE.LatheGeometry(
        pts.map(q => VL(...q)),
        Build.lite ? Math.min(n, 12) : n
      ),
      col,
      p,
      r,
      [1, 1, 1],
      o.sway || 0,
      o.glow || 0,
      o.vary ?? 0.04
    ),
  box = (x0, x1, y0, y1) => [
    [x0, y0],
    [x1, y0],
    [x1, y1],
    [x0, y1]
  ],
  arch = (w, y0, y1, n = 12) => [
    [-w, y0],
    [w, y0],
    ...Array.from({ length: n + 1 }, (_, i) => [Math.cos((i / n) * PI) * w, y1 + Math.sin((i / n) * PI) * w])
  ],
  panel = (b, pts, z, t, col, mt = 7, bevel = 0.008) => {
    b.mt = mt;
    plate(b, pts, z, z + t, col, { bevel });
  },
  up = (b, x0, x1, y0, y1, z, cols, k = 0) => {
    // boards standing side by side
    const n = Math.round((x1 - x0) / 0.17);
    for (let i = 0; i < n; i++)
      at(
        b,
        x0 + ((i + 0.5) * (x1 - x0)) / n,
        (y0 + y1) / 2 + 0.012 * Math.sin(i * 2.3 + k),
        z + 0.006 * (i % 3),
        0,
        () =>
          on90(b, () =>
            board(b, y1 - y0, (x1 - x0) / n - 0.012, 0.035, cols[(i * 3 + k) % cols.length], { split: 0.3, nails: 0 })
          )
      );
  },
  // a board on a wall: standing on its end, or lying along it. Its top side looks to +z
  turn = (b, e, fn) => {
    const g = b.m;
    b.m = (g ? g.clone() : new THREE.Matrix4()).multiply(e);
    fn();
    b.m = g;
  },
  LIE = new THREE.Matrix4().makeRotationX(PI / 2),
  STAND = new THREE.Matrix4().makeRotationZ(PI / 2).multiply(LIE),
  on90h = (b, fn) => turn(b, LIE, fn),
  on90 = (b, fn) => turn(b, STAND, fn);
// ---- what lies on the counters
const apple = (b, x, y, z, r, col) => {
    b.mt = 1;
    turned(
      b,
      [
        [0.3, -0.9],
        [0.78, -0.62],
        [0.98, -0.05],
        [0.9, 0.5],
        [0.5, 0.86],
        [0, 0.66]
      ].map(q => [q[0] * r, q[1] * r]),
      col,
      [x, y + r * 0.9, z],
      [0.25 * Math.sin(x * 40), 0, 0.25 * Math.cos(z * 50)],
      13,
      { vary: 0.08 }
    );
    b.mt = 2;
    b.beam([x, y + r * 1.55, z], [x + r * 0.15, y + r * 2.05, z], r * 0.07, '#5f4029', { seg: 6 });
  },
  loaf = (b, x, y, z, s, a) =>
    at(b, x, y, z, a, () => {
      b.mt = 3;
      // not a blob: those turn any way they like, and a loaf lies along its cuts
      b.add(new THREE.IcosahedronGeometry(0.1 * s, 2), '#b9793f', [0, 0.06 * s, 0], [0, 0, 0], [1.9, 0.72, 1]);
      for (const q of [-0.09, 0, 0.09])
        b.beam([(q - 0.02) * s, 0.128 * s, -0.045 * s], [(q + 0.02) * s, 0.128 * s, 0.045 * s], 0.01 * s, '#e3bd85', {
          seg: 7
        });
    }),
  carrot = (b, x, y, z, a) =>
    at(b, x, y, z, a, () => {
      b.mt = 1;
      turned(
        b,
        [
          [0, 0],
          [0.008, 0.01],
          [0.02, 0.09],
          [0.031, 0.19],
          [0.03, 0.215],
          [0.012, 0.226],
          [0, 0.226]
        ],
        '#e27a2c',
        [0, 0.03, 0],
        [PI / 2, 0, 0],
        14
      );
      b.mt = 6;
      for (let i = 0; i < 4; i++)
        b.beam([0, 0.03, 0.22], [(i - 1.5) * 0.03, 0.05 + 0.02 * (i % 2), 0.35], 0.006, '#5c8a3c', {
          r2: 0.002,
          seg: 5
        });
    }),
  shroom = (b, x, y, z, s, col) => {
    b.mt = 1;
    turned(
      b,
      [
        [0, 0],
        [0.028, 0],
        [0.022, 0.05],
        [0.024, 0.075]
      ].map(q => q.map(v => v * s)),
      '#efe3c8',
      [x, y, z],
      [0.1, 0, 0.15],
      14
    );
    turned(
      b,
      [
        [0.02, 0.066],
        [0.066, 0.064],
        [0.07, 0.075],
        [0.055, 0.108],
        [0.025, 0.128],
        [0, 0.132]
      ].map(q => q.map(v => v * s)),
      col,
      [x, y, z],
      [0.1, 0, 0.15],
      20
    );
    for (let i = 0; i < 5; i++)
      b.blob(
        0.008 * s,
        '#fff3dc',
        x + Math.cos(i * 2.4) * 0.036 * s,
        y + 0.112 * s,
        z + Math.sin(i * 2.4) * 0.036 * s,
        [1, 0.5, 1],
        { rough: 0 }
      );
  },
  // a shallow tray that leans towards you
  tray = (b, x, y, z, w, d, tilt, fill) =>
    at(
      b,
      x,
      y,
      z,
      0,
      () => {
        at(b, 0, 0, 0, 0, () => board(b, w, d, 0.025, '#a87849', { split: 0.1, nails: 0 }));
        for (const s of [-1, 1]) {
          at(b, 0, 0.07, s * (d / 2), 0, () => board(b, w + 0.03, 0.022, 0.085, '#8a5f38', { split: 0, nails: 0 }));
          at(b, s * (w / 2), 0.07, 0, PI / 2, () => board(b, d, 0.022, 0.085, '#96683e', { split: 0, nails: 0 }));
        }
        fill(w - 0.06, d - 0.06);
      },
      tilt
    ),
  rows = (w, d, r, fn) => {
    const nx = Math.floor(w / (r * 2.05)),
      nz = Math.floor(d / (r * 2.05));
    for (let i = 0; i < nx; i++)
      for (let j = 0; j < nz; j++)
        if ((i * 7 + j * 3) % 13 !== 6) fn(((i + 0.5) / nx - 0.5) * w, ((j + 0.5) / nz - 0.5) * d, i * nz + j);
  },
  sack = (b, x, z, s, k, fill) =>
    at(b, x, 0, z, k, () => {
      b.mt = 5;
      cloth(
        b,
        (u, v) => {
          const a = u * TAU,
            y = v * 0.62 * s,
            r =
              s *
                (0.24 * Math.sin(Math.min(1, v * 1.15 + 0.28) * PI * 0.62 + 0.25) + 0.028) *
                (1 + 0.05 * Math.sin(a * 5 + k) * v) +
              (v > 0.86 ? 0.03 * s : 0);
          return [Math.cos(a) * r, v > 0.9 ? y - (v - 0.9) * 0.3 * s : y, Math.sin(a) * r];
        },
        26,
        12,
        '#b79a69',
        { th: 0.014 }
      );
      b.mt = 3;
      b.blob(0.2 * s, fill, 0, 0.5 * s, 0, [1, 0.42, 1], { rough: 0.2, vary: 0.12 });
    }),
  basket = (b, x, y, z, r, h, fill) =>
    at(b, x, y, z, 0, () => {
      b.mt = 2;
      const n = Math.round(h / 0.026);
      for (let i = 0; i < n; i++)
        b.add(
          new Ring(r * (0.78 + (0.22 * i) / n), 0.0155, 5, 20),
          i % 2 ? '#b98a4e' : '#a3763f',
          [0, 0.014 + i * 0.026, 0],
          [PI / 2 + 0.02 * Math.sin(i), 0, 0]
        );
      for (let i = 0; i < 14; i++) {
        const a = (i / 14) * TAU;
        b.beam(
          [Math.cos(a) * r * 0.8, 0, Math.sin(a) * r * 0.8],
          [Math.cos(a) * r * 1.02, h, Math.sin(a) * r * 1.02],
          0.011,
          '#8a6232',
          { seg: 7 }
        );
      }
      for (let i = 0; i < 2; i++)
        b.add(
          new Ring(r * 1.015, 0.019, 7, 34),
          '#8a6232',
          [0, h + i * 0.012, 0],
          [PI / 2 + 0.05 * (i ? 1 : -1), 0, 0]
        );
      b.cyl(r * 0.94, r * 0.8, h * 0.7, '#6b4a2a', 0, h * 0.36, 0, [0, 0, 0], { seg: 24 });
      fill(h * 0.72);
    }),
  cask = (b, x, z, r, h, a = 0, y = 0) =>
    at(b, x, y, z, a, () => {
      b.mt = 2;
      const n = 13;
      for (let i = 0; i < n; i++) {
        const O = Array.from({ length: 7 }, (_, j) => VL(r * (0.82 + 0.18 * Math.sin((j / 6) * PI)), (j / 6) * h));
        b.add(
          new THREE.LatheGeometry(
            [VL(0, 0), ...O, VL(r * 0.74, h), VL(r * 0.74, h - 0.05), VL(0, h - 0.05)],
            2,
            (i / n) * TAU,
            (TAU / n) * 0.95
          ),
          ['#7d5533', '#8f6440', '#6f4a2c'][(i * 5) % 3],
          [0, 0, 0],
          [0, 0, 0],
          [1, 1, 1],
          0,
          0,
          0.08
        );
      }
      b.mt = 4;
      for (const t of [0.07, 0.27, 0.73, 0.93])
        b.add(
          new Ring(r * (0.835 + 0.18 * Math.sin(t * PI)), 0.014, 6, 40),
          IRON,
          [0, h * t, 0],
          [PI / 2, 0, 0],
          [1, 1, 2.1]
        );
    }),
  jar = (b, x, y, z, r, h, col, o = {}) => {
    // what is in it first, then the glass, then the lid
    b.mt = o.k === 'dots' ? 1 : 3;
    if (o.k === 'dots') {
      for (let i = 0; i < 26; i++) {
        const a = i * 2.4,
          q = r * 0.62 * Math.sqrt(((i * 7) % 13) / 13);
        b.blob(
          r * 0.24,
          ['#d8452f', '#ffc21f', '#0ba39a', '#e6377f', '#fff4df'][i % 5],
          x + Math.cos(a) * q,
          y + r * 0.26 + (i / 26) * h * (o.fill || 0.66),
          z + Math.sin(a) * q,
          [1, 1, 1],
          { rough: 0 }
        );
      }
    } else
      turned(
        b,
        [
          [0, 0.02],
          [r * 0.82, 0.02],
          [r * 0.84, h * (o.fill || 0.6)],
          [r * 0.4, h * (o.fill || 0.6) + 0.012],
          [0, h * (o.fill || 0.6)]
        ],
        col,
        [x, y, z],
        [0, 0, 0],
        20,
        { glow: o.glow || 0 }
      );
  },
  jarGlass = (b, x, y, z, r, h) => {
    b.mt = 1.1;
    turned(
      b,
      [
        [0, 0],
        [r * 0.9, 0],
        [r, 0.02],
        [r, h * 0.76],
        [r * 0.9, h * 0.86],
        [r * 0.72, h * 0.9],
        [r * 0.74, h]
      ],
      '#cfe3df',
      [x, y, z],
      [0, 0, 0],
      26
    );
  },
  jarLid = (b, x, y, z, r, h, col, wax) => {
    if (wax) {
      b.mt = 5;
      cloth(
        b,
        (u, v) => {
          const a = u * TAU,
            q = v < 0.5 ? v * 2 * r * 0.8 : r * (0.8 + 0.34 * (v - 0.5) * 2),
            d = v < 0.5 ? 0 : (v - 0.5) * 2;
          return [
            x + Math.cos(a) * q * (1 + 0.07 * d * Math.sin(a * 9)),
            y + h + 0.022 - d * 0.055 + 0.006 * Math.cos(a * 9) * d,
            z + Math.sin(a) * q * (1 + 0.07 * d * Math.sin(a * 9))
          ];
        },
        30,
        6,
        col,
        { th: 0.005 }
      );
      b.add(new Ring(r * 0.84, 0.007, 6, 26), CORD, [x, y + h - 0.006, z], [PI / 2, 0, 0]);
    } else {
      b.mt = 4;
      turned(
        b,
        [
          [r * 0.8, -0.035],
          [r * 0.83, -0.03],
          [r * 0.83, 0.008],
          [r * 0.78, 0.016],
          [0, 0.014]
        ],
        col,
        [x, y + h, z],
        [0, 0, 0],
        26
      );
    }
  },
  lantern = (b, x, y, z, s = 1) =>
    at(b, x, y, z, 0.4, () => {
      b.mt = 4;
      turned(
        b,
        [
          [0, 0],
          [0.075, 0],
          [0.08, 0.03],
          [0.06, 0.05],
          [0, 0.05]
        ].map(q => q.map(v => v * s)),
        '#8d3a2c',
        [0, 0, 0],
        [0, 0, 0],
        22
      );
      turned(
        b,
        [
          [0.062, 0.2],
          [0.066, 0.215],
          [0.04, 0.25],
          [0.02, 0.27],
          [0, 0.272]
        ].map(q => q.map(v => v * s)),
        '#8d3a2c',
        [0, 0, 0],
        [0, 0, 0],
        22
      );
      for (let i = 0; i < 4; i++)
        b.beam(
          [Math.cos(i * 1.57) * 0.068 * s, 0.04 * s, Math.sin(i * 1.57) * 0.068 * s],
          [Math.cos(i * 1.57) * 0.06 * s, 0.21 * s, Math.sin(i * 1.57) * 0.06 * s],
          0.005 * s,
          '#5d5a55',
          { seg: 6 }
        );
      b.tube(
        [
          [-0.07 * s, 0.1 * s, 0],
          [-0.075 * s, 0.26 * s, 0],
          [0, 0.35 * s, 0],
          [0.075 * s, 0.26 * s, 0],
          [0.07 * s, 0.1 * s, 0]
        ],
        0.005 * s,
        0.005 * s,
        '#5d5a55',
        { per: 4 }
      );
      b.mt = 1;
      turned(
        b,
        [
          [0.03, 0.05],
          [0.052, 0.09],
          [0.054, 0.14],
          [0.036, 0.2]
        ].map(q => q.map(v => v * s)),
        '#ffdf9a',
        [0, 0, 0],
        [0, 0, 0],
        20,
        { glow: 0.35 }
      );
    });
// ---------------------------------------------------------------- the ticket booth
function* ticketBooth(X, o) {
  const S = J.stand(X, o),
    b = J.build(9931),
    W = 0.74,
    H = 2.25,
    BARN = ['#a8343a', '#b23e40', '#9a2d35', '#a8383c'],
    F = '#8b2830',
    GILT = '#c9a13c',
    frame = (x0, x1, y0, y1, z, w, col) => {
      for (const q of [
        box(x0 - w, x1 + w, y0 - w, y0),
        box(x0 - w, x1 + w, y1, y1 + w),
        box(x0 - w, x0, y0, y1),
        box(x1, x1 + w, y0, y1)
      ])
        panel(b, q, z, 0.03, col, 7, 0.006);
    },
    win = arch(0.33, 1.16, 1.58),
    low = box(-0.44, 0.44, 0.34, 0.86);
  // it stands on a skirt of boards, two to a side, and a floor
  for (let i = 0; i < 8; i++)
    at(b, 0, 0.14, (i - 3.5) * 0.2, 0, () => board(b, W * 2 + 0.16, 0.19, 0.04, WOOD[(i * 3) % 4], { split: 0.3 }));
  yield;
  for (let s = 0; s < 4; s++)
    at(b, 0, 0, 0, (s * PI) / 2, () => {
      for (const [y, h] of [
        [0.05, 0.1],
        [-0.06, 0.1]
      ])
        at(b, 0.01 * s, y, W + 0.05, 0, () =>
          on90h(b, () => board(b, W * 2 + 0.12, h, 0.035, WOOD[(s + (y > 0 ? 1 : 2)) % 4], { split: 0.5 }))
        );
      b.mt = 3;
      b.blob(0.13, '#8d8a82', W * 0.9, -0.03, W * 0.98, [1.1, 0.7, 1], { rough: 0.12 });
    });
  yield;
  for (const x of [-1, 1])
    for (const z of [-1, 1]) {
      b.mt = 7;
      b.box(0.13, H - 0.1, 0.13, F, x * (W - 0.05), 0.1 + H / 2, z * (W - 0.05));
      turned(
        b,
        [
          [0, 0],
          [0.03, 0.01],
          [0.03, H - 0.4],
          [0, H - 0.39]
        ],
        GILT,
        [x * (W + 0.008), 0.3, z * (W + 0.008)],
        [0, 0, 0],
        14
      );
    }
  // the front is one painted sheet, the window and the low panes are cut out of it
  b.mt = 7;
  plate(b, box(-W + 0.1, W - 0.1, 0.13, H + 0.05), W - 0.07, W - 0.02, BARN[0], {
    bevel: 0.006,
    holes: [[...win].reverse(), [...low].reverse()]
  });
  plate(b, arch(0.41, 1.12, 1.58), W - 0.03, W + 0.014, GILT, { bevel: 0.008, holes: [[...win].reverse()] });
  frame(-0.44, 0.44, 0.34, 0.86, W - 0.03, 0.05, F);
  // ply over the window; the top half still holds
  yield;
  panel(
    b,
    [...jag(b, -0.37, 1.4, 0.37, 1.33, 9, 0.06), [0.37, 1.62], ...arch(0.37, 1.6, 1.6).slice(2)],
    W + 0.012,
    0.022,
    '#c39a62',
    2,
    0.003
  );
  yield;
  for (const [x, y] of [
    [-0.31, 1.5],
    [0.31, 1.47],
    [-0.25, 1.82],
    [0.25, 1.82]
  ]) {
    b.mt = 4;
    b.blob(0.015, '#5d5a55', x, y, W + 0.036, [1, 1, 0.5], { rough: 0 });
  }
  // six low panes: bars, and glass that somebody kicked in
  for (const x of [-0.147, 0.147]) panel(b, box(x - 0.014, x + 0.014, 0.34, 0.86), W - 0.055, 0.03, F, 7, 0.004);
  panel(b, box(-0.44, 0.44, 0.587, 0.615), W - 0.055, 0.03, F, 7, 0.004);
  b.mt = 1;
  yield;
  for (const [x, y, t] of [
    [-0.433, 0.34, 0],
    [-0.133, 0.34, 1],
    [0.16, 0.615, 2],
    [-0.433, 0.615, 3],
    [0.16, 0.34, 1]
  ]) {
    yield;
    const w = 0.274,
      h = 0.245,
      P = [
        [
          [0, 0],
          [w, 0],
          [w * 0.7, 0.05],
          [w * 0.5, 0.03],
          [w * 0.25, 0.11],
          [0, 0.17]
        ],
        [
          [0, 0],
          [w, 0],
          [w, 0.16],
          [w * 0.8, 0.07],
          [w * 0.45, 0.05],
          [w * 0.2, 0.02]
        ],
        [
          [0, h],
          [0, 0.1],
          [w * 0.25, 0.17],
          [w * 0.5, 0.14],
          [w, 0.2],
          [w, h]
        ],
        [
          [0, 0],
          [w, 0],
          [w, h],
          [0, h]
        ]
      ][t];
    yield;
    plate(
      b,
      P.map(q => [q[0] + x, q[1] + y]),
      W - 0.045,
      W - 0.039,
      '#a9c6c4',
      { bevel: 0 }
    );
  }
  // the counter on its two brackets, worn round by elbows
  b.mt = 2;
  yield;
  at(b, 0, 1.13, W + 0.1, 0, () =>
    slabOf(
      b,
      [
        [-0.45, -0.14],
        [-0.4, -0.17],
        [0.4, -0.17],
        [0.45, -0.14],
        [0.45, 0.14],
        [-0.45, 0.14]
      ],
      0.05,
      '#a87849',
      { bevel: 0.014 }
    )
  );
  yield;
  for (const x of [-0.3, 0.3])
    at(b, x, 1.08, W - 0.02, -PI / 2, () =>
      panel(
        b,
        [
          [0, 0],
          [0, -0.2],
          [0.05, -0.18],
          [0.11, -0.1],
          [0.2, -0.03],
          [0.22, 0]
        ],
        -0.018,
        0.036,
        F
      )
    );
  // one roll of tickets left, and the bell
  yield;
  at(b, 0.17, 1.13, W + 0.08, 0.5, () => {
    b.mt = 2;
    b.cyl(0.07, 0.075, 0.016, '#5f4029', 0, 0.008, 0, [0, 0, 0], { seg: 24 });
    b.cyl(0.01, 0.01, 0.14, '#8d9096', 0, 0.08, 0, [0, 0, 0], { seg: 10 });
    b.mt = 1;
    for (let i = 0; i < 5; i++)
      b.add(
        new Ring(0.03 + i * 0.007, 0.005, 5, 26).scale(1, 1, 5),
        i % 2 ? '#f0e2bd' : '#e6c98f',
        [0, 0.045, 0],
        [PI / 2, 0, 0]
      );
    cloth(
      b,
      (u, v) =>
        [-0.064 - 0.02 * Math.sin(v * 3), 0.075 - u * 0.05 + 0 * v, 0.02 + v * 0.2].map((q, k) =>
          k === 1 ? Math.max(0.006 + 0.02 * u, q - 0.045 * v) : q
        ),
      3,
      12,
      (u, v) => (Math.floor(v * 12) % 3 === 2 ? '#cf6a5a' : '#f0e2bd'),
      { th: 0.002 }
    );
  });
  yield;
  at(b, -0.24, 1.13, W + 0.11, 0, () => {
    b.mt = 4;
    b.cyl(0.05, 0.055, 0.012, '#4a4746', 0, 0.006, 0, [0, 0, 0], { seg: 22 });
    turned(
      b,
      [
        [0.046, 0.016],
        [0.045, 0.026],
        [0.034, 0.046],
        [0.012, 0.056],
        [0, 0.057]
      ],
      GOLD,
      [0, 0, 0],
      [0, 0, 0],
      26
    );
    b.cyl(0.006, 0.006, 0.02, '#8d9096', 0, 0.064, 0, [0, 0, 0], { seg: 8 });
    b.blob(0.01, '#c8cad0', 0, 0.075, 0, [1, 0.6, 1], { rough: 0 });
  });
  // inside: dark sacking on the walls, and a stool
  b.mt = 5;
  yield;
  cloth(
    b,
    (u, v) => {
      const t = u * 4,
        k = Math.min(3, Math.floor(t)),
        e = (t - k) * 2 - 1,
        q = W - 0.12 + 0.012 * Math.sin(u * 90),
        c = [
          [e, -1],
          [1, e],
          [-e, 1],
          [-1, -e]
        ][k];
      if (k === 2) return [c[0] * q, 0, 0].map((n, i) => (i === 1 ? H - 0.02 - v * 0.24 : i === 2 ? q : n));
      return [c[0] * q, H - 0.02 - v * (H - 0.2), c[1] * q];
    },
    40,
    4,
    '#3a2a28',
    { th: 0.006 }
  );
  b.mt = 2;
  b.mt = 2;
  b.cyl(0.17, 0.17, 0.04, '#8a5f38', 0.05, 0.72, -0.15, [0, 0, 0], { seg: 24 });
  yield;
  for (let i = 0; i < 3; i++)
    b.beam(
      [0.05 + Math.cos(i * 2.1) * 0.08, 0.71, -0.15 + Math.sin(i * 2.1) * 0.08],
      [0.05 + Math.cos(i * 2.1) * 0.19, 0.13, -0.15 + Math.sin(i * 2.1) * 0.19],
      0.018,
      '#6b4a2e',
      { seg: 9 }
    );
  // the three closed sides: boards, battens, and a framed panel nailed shut
  yield;
  [PI / 2, PI, -PI / 2].forEach((a, i) =>
    at(b, 0, 0, 0, a, () => {
      up(b, -W + 0.1, W - 0.1, 0.13, H + 0.05, W - 0.085, BARN, i);
      for (const y of [0.34, 2.02]) panel(b, box(-W + 0.1, W - 0.1, y - 0.045, y + 0.045), W - 0.05, 0.03, F);
      if (i === 1) return;
      frame(-0.3, 0.3, 0.95, 1.7, W - 0.05, 0.06, GILT);
      panel(b, box(-0.3, 0.3, 0.95, 1.7), W - 0.062, 0.025, '#b98f5c', 2);
      for (const [y, t] of [
        [1.15, 0.05],
        [1.47, -0.07]
      ])
        on(b, [0, y, W - 0.02], [0, 0, t], () =>
          on90h(b, () => board(b, 0.74, 0.13, 0.025, '#96683e', { split: 0.6 }))
        );
    })
  );
  // the roof: a tin vault painted red, its white scallops, a ball on top
  const A = W + 0.15,
    vault = (u, v) => {
      const p = (0.5 - u) * 2,
        q = (v - 0.5) * 2;
      return [
        p * A,
        H +
          0.07 +
          0.66 * Math.max(0, 1 - Math.abs(p) ** 2.2) ** 0.62 * Math.max(0, 1 - Math.abs(q) ** 7) ** 0.35 +
          0.006 * Math.sin(q * 22),
        q * A
      ];
    };
  b.mt = 7;
  yield;
  cloth(
    b,
    vault,
    22,
    22,
    (u, v) =>
      Math.sin(u * 13 + v * 7) * Math.sin(v * 17 - u * 5) > 0.62
        ? '#8d4f30'
        : Math.floor(v * 5.5) % 2
          ? '#b23e40'
          : '#a8343a',
    { th: 0.018, under: '#5a2026' }
  );
  at(b, 0, H + 0.06, 0, 0, () => slabOf(b, box(-A, A, -A, A), 0.05, '#e8dcc2', { bevel: 0.012 }));
  yield;
  for (let s = 0; s < 4; s++)
    at(b, 0, 0, 0, (s * PI) / 2, () => {
      for (let i = 0; i < 7; i++) {
        if (s === 3 && i === 4) continue;
        const w = (A * 2) / 7,
          x = -A + i * w,
          P = [
            [x + 0.004, H + 0.07],
            [x + 0.004, H - 0.03]
          ];
        for (let j = 0; j <= 9; j++)
          P.push([
            x + w / 2 - Math.cos((j / 9) * PI) * (w / 2 - 0.004),
            H - 0.03 - Math.sin((j / 9) * PI) * 0.105 * (s === 0 && i === 5 ? 0.55 : 1)
          ]);
        P.push([x + w - 0.004, H + 0.07]);
        panel(b, P.reverse(), A - 0.005, 0.014, i % 2 ? '#eee3cb' : '#e2d3b4', 7, 0.003);
      }
    });
  b.mt = 7;
  yield;
  turned(
    b,
    [
      [0.07, 0],
      [0.05, 0.03],
      [0.03, 0.05],
      [0.07, 0.1],
      [0.078, 0.14],
      [0.05, 0.19],
      [0.015, 0.22],
      [0, 0.28]
    ],
    GILT,
    [0, H + 0.72, 0],
    [0, 0, 0],
    26
  );
  // the board over the window, hung a little crooked
  yield;
  on(b, [0.02, H + 0.3, A + 0.03], [-0.1, 0, 0.045], () => {
    on90h(b, () => board(b, 1.46, 0.4, 0.04, '#a98a63', { split: 0.7 }));
    b.mt = 7;
    word(b, 'TICKETS', -0.53, -0.085, 0.16, 0.011, '#7d2a2c', 0.022, 1.06);
    for (const x of [-0.55, 0.55]) b.beam([x, -0.1, -0.03], [x, -0.18, -0.25], 0.018, '#6b4a2e', { seg: 8 });
  });
  // ivy up the right side
  const V = [
    [W + 0.1, 0, -0.5],
    [W + 0.06, 0.5, -0.42],
    [W + 0.07, 1.0, -0.5],
    [W + 0.06, 1.5, -0.38],
    [W + 0.1, 2.0, -0.46],
    [W + 0.19, 2.33, -0.34],
    [W + 0.06, 2.62, -0.2]
  ];
  vineOn(b, V, 0.022);
  yield;
  vineOn(
    b,
    [
      [W + 0.12, 0, -0.62],
      [W + 0.05, 0.6, -0.64],
      [W + 0.07, 1.3, -0.6],
      [W - 0.1, 1.8, -W - 0.05],
      [W - 0.3, 2.1, -W - 0.06]
    ],
    0.018
  );
  yield;
  for (const [x, z, r] of [
    [-W - 0.1, 0.5, 0.2],
    [W + 0.05, 0.62, 0.17],
    [-0.3, -W - 0.12, 0.25],
    [W + 0.1, -0.5, 0.26]
  ]) {
    moss(b, x, 0.04, z, r, r * 0.7, 0.12);
    tuftOf(b, x * 1.12, 0, z * 1.1, 9, 0.34);
  }
  const L = J.bulbs(b, [-A + 0.05, H - 0.02, A + 0.06], [A - 0.05, H - 0.02, A + 0.06], 0.13, 7),
    lamps = L.map(p => S.w(...p));
  yield* S.show(b);
  return lit(S, o, lamps, {
    solid: { x: o.x, z: o.z, hx: W + 0.07, hz: W + 0.07, a: o.a || 0, y0: o.y - 1, y1: o.y + H + 0.7 },
    half: [0.95, 1.05],
    spot: S.w(0, 1.2, W + 1.05)
  });
}
// what the three have in common: lamps that come on one after the other
const lit = (S, o, lamps, r, col) => {
  let on = 0,
    k = 0;
  return {
    root: S.root,
    ...r,
    lamps,
    power(w, now) {
      on = w ? 1 : 0;
      if (now) k = on;
    },
    step(dt) {
      k += (on - k) * (1 - Math.exp(-dt * 1.4));
    },
    draw(dot, T) {
      if (k < 0.02) return;
      lamps.forEach((p, i) => {
        const q = Math.max(0, Math.min(1, k * (lamps.length + 1) - i));
        if (q > 0) J.glow(dot, p, T, i, q, col?.[i % col.length]);
      });
    }
  };
};
// ---------------------------------------------------------------- the row of three
function* market(X, o) {
  const S = J.stand(X, o),
    b = J.build(9932),
    PX = [-5.1, -1.7, 1.7, 5.1],
    ZF = 1.3,
    ZB = -1.25,
    TOP = [0, 0.18, 0.06, 0.24],
    PEAK = [1.3, 1.5, 1.35],
    lamps = [];
  yield;
  PX.forEach((x, i) => {
    for (const [z, h] of [
      [ZF, 2.42],
      [ZB, 2.66]
    ]) {
      J.trunk(b, [x, -0.3, z], [x + 0.03 * Math.sin(i * 3 + z), h + TOP[i] + 0.22, z + 0.02], 0.068, {
        k: i * 2.1 + z,
        stubs: 2,
        bend: 0.01
      });
      J.wound(b, x + 0.02, h + TOP[i] - 0.13, h + TOP[i] + 0.03, z + 0.02, 0.062, 0.015);
      moss(b, x + 0.06, 0.03, z + 0.05, 0.19, 0.15, 0.12);
    }
    // a pole lashed across the top, from front to back
    b.mt = 2;
    b.beam([x, 2.36 + TOP[i], ZF + 0.16], [x, 2.6 + TOP[i], ZB - 0.16], 0.04, '#7d5a3c', { seg: 12 });
  });
  yield;
  for (const [z, h] of [
    [ZF, 2.38],
    [ZB, 2.6]
  ])
    for (let i = 0; i < 3; i++) {
      b.mt = 2;
      b.beam(
        [PX[i] - 0.12, h + TOP[i], z],
        [PX[i + 1] + 0.12, h + TOP[i + 1], z],
        0.036,
        i % 2 ? '#6f4d31' : '#7d5a3c',
        { seg: 12 }
      );
    }
  const COL = [
    ['#eadbb9', '#e3d0a8', '#eee2c6', '#dfcaa0'],
    ['#4f86ad', '#d9705c', '#7a6fa6', '#3f9a97', '#e49a82', '#5b7fbb'],
    ['#7fa35c', '#d9b94e', '#5f8f6a', '#cfc06a', '#9cb56a', '#e0a04a']
  ];
  yield;
  for (let s = 0; s < 3; s++) {
    yield;
    const x0 = PX[s],
      x1 = PX[s + 1],
      cz = -0.3,
      f = (u, v) => {
        const a = 2 * u - 1,
          c = 2 * v - 1,
          z = ZB - 0.2 + v * (ZF - ZB + 0.55),
          x = x1 + 0.02 - u * (x1 - x0 + 0.04),
          e = 2.72 - 0.25 * v + TOP[s + 1] * (1 - u) + TOP[s] * u,
          q = (z - cz) / (z > cz ? ZF + 0.35 - cz : cz - ZB + 0.2),
          d = (Math.abs(a) ** 2.6 + Math.abs(q) ** 2.6) ** (1 / 2.6),
          sag = 0.13 * ((1 - a * a) * Math.abs(c) ** 5 + (1 - c * c) * Math.abs(a) ** 5);
        return [
          x,
          e -
            sag +
            PEAK[s] * Math.max(0, 1 - d) ** 1.25 +
            0.018 * Math.sin(u * 21 + v * 8) +
            0.014 * Math.sin(v * 27 + s),
          z
        ];
      },
      NX = s ? 6 : 5,
      NZ = s ? 5 : 4,
      hue = (i, j) => COL[s][(i * 5 + j * 7 + ((i * j) % 3) * 2 + s) % COL[s].length],
      memo = {},
      // every patch has bleached and stained in its own way, most of all where the water runs to
      wear = (c, u, v) => {
        const e = Math.max(Math.abs(2 * u - 1), Math.abs(2 * v - 1)),
          q = Math.round(
            Math.max(0, Math.min(1, (e - 0.62) * 1.7 + 0.28 * Math.sin(u * 17 + s) * Math.sin(v * 13 + s * 2))) * 7
          );
        return (memo[c + q] ||= '#' + new THREE.Color(c).lerp(new THREE.Color('#8a7350'), q * 0.065).getHexString());
      },
      colr = (u, v) => wear(hue(Math.min(NX - 1, Math.floor(u * NX)), Math.min(NZ - 1, Math.floor(v * NZ))), u, v);
    b.mt = 5;
    yield;
    cloth(b, f, NX * 5, NZ * 5, colr, {
      th: 0.014,
      cells: [NX, NZ],
      under: ['#b7a27c', '#6f7f95', '#8b935f'][s],
      sway: 0.012
    });
    // the seams of the patchwork, sewn with thick thread
    const th = (u0, v0, du, dv) => {
      const p = f(u0 - du, v0 - dv),
        q = f(u0 + du, v0 + dv);
      b.beam([p[0], p[1] + 0.022, p[2]], [q[0], q[1] + 0.022, q[2]], 0.009, s ? '#f0e6cc' : '#8a6d4a', { flat: 1 });
    };
    for (let i = 1; i < NX; i++) for (let j = 0; j < 20; j++) th(i / NX, (j + 0.5) / 20, 0.0085, 0.004);
    for (let j = 1; j < NZ; j++) for (let i = 0; i < 26; i++) th((i + 0.5) / 26, j / NZ, 0.003, 0.011);
    // what hangs down in front and behind: torn, every stall differently
    yield;
    for (const [v, l, out] of [
      [1, 0.34, 1],
      [0, 0.26, -1]
    ])
      cloth(
        b,
        (u, t) => {
          const U = out > 0 ? u : 1 - u,
            p = f(U, v),
            n = 5 + s,
            sc = s === 0 ? 0.72 + 0.4 * Math.abs(Math.sin(u * PI * n)) : 0.8 + 0.3 * fray(u * 5.5, s + 1);
          return [p[0], p[1] + 0.008 - t * l * sc, p[2] + out * (0.02 + 0.05 * t + 0.03 * Math.sin(u * 26 + s) * t)];
        },
        NX * 6,
        5,
        (u, t) => hue(Math.min(NX - 1, Math.floor((out > 0 ? u : 1 - u) * NX)), out > 0 ? NZ + 1 : 1),
        { cells: [NX, 1], th: 0.012, sway: 0.03 }
      );
    // patches on the patches
    yield;
    (s === 0
      ? [
          [0.3, 0.7, 0.15, 0.17, '#7d9f8c'],
          [0.66, 0.45, 0.13, 0.15, '#c9803f'],
          [0.82, 0.82, 0.11, 0.13, '#8a9a5c']
        ]
      : s === 1
        ? [[0.42, 0.78, 0.15, 0.16, '#e9c56a']]
        : [[0.62, 0.72, 0.16, 0.16, '#d9705c']]
    ).forEach(([u, v, du, dv, c], i) => J.mend(b, f, u, v, du, dv, c, 1, i + s * 3));
    // the pole that holds the peak
    const mx = (x0 + x1) / 2,
      pk = f(0.5, (cz - ZB + 0.2) / (ZF - ZB + 0.55))[1];
    J.trunk(b, [mx, -0.2, cz], [mx + 0.01, pk + 0.34, cz], 0.06, { k: s * 4, stubs: 1, bend: 0.004 });
    J.wound(b, mx + 0.01, pk - 0.02, pk + 0.1, cz, 0.052, 0.016);
    b.mt = 5;
    for (let i = 0; i < 2; i++) rope(b, [mx, 2.2, cz], [i ? x1 : x0, 2.44 + TOP[s + i], ZB], 0.12, 0.011, CORD, 6);
    // the counter
    const W2 = 1.38,
      cy = 0.96;
    yield;
    at(b, mx, 0, 0.82, 0, () => {
      for (let i = 0; i < 4; i++)
        at(b, 0, cy, -0.27 + i * 0.18, 0, () =>
          board(b, W2 * 2 + 0.06 * Math.sin(i * 4 + s), 0.172, 0.05, WOOD[(i + s) % 4], { split: 0.5 })
        );
      for (const x of [-W2 + 0.1, 0, W2 - 0.1])
        for (const z of [-0.26, 0.26]) {
          b.mt = 2;
          b.box(0.09, cy, 0.09, '#6b4a2e', x, cy / 2 - 0.03, z);
        }
      up(
        b,
        -W2 + 0.02,
        W2 - 0.02,
        0.06,
        cy - 0.06,
        0.28,
        s === 1 ? ['#96683e', '#8a5f38', '#a87849'] : ['#7d5533', '#8a5f38', '#6f4a2c'],
        s
      );
      for (const x of [-1, 1])
        at(b, x * (W2 - 0.03), 0, 0, (x * PI) / 2, () => up(b, -0.26, 0.26, 0.06, cy - 0.06, 0, WOOD, s + 2));
      for (const y of [0.16, cy - 0.14])
        at(b, 0, y, 0.345, 0, () => on90h(b, () => board(b, W2 * 2, 0.09, 0.028, '#6b4a2e', { split: 0.2 })));
      if (s === 0) {
        // a pink panel with a grin, half of it scraped off
        panel(
          b,
          [
            [-0.95, 0.2],
            ...jag(b, -0.95, 0.2, 0.95, 0.22, 12, 0.035),
            [0.95, 0.76],
            ...jag(b, 0.95, 0.76, -0.95, 0.78, 12, 0.03)
          ],
          0.362,
          0.016,
          '#e08a98',
          7,
          0.004
        );
        b.mt = 7;
        for (const x of [-0.24, 0.24])
          plate(
            b,
            Array.from({ length: 20 }, (_, i) => [
              x + Math.cos((i / 20) * TAU) * 0.055,
              0.6 + Math.sin((i / 20) * TAU) * 0.08
            ]),
            0.376,
            0.384,
            '#4b2c3a',
            { bevel: 0 }
          );
        const A = [],
          B = [];
        for (let i = 0; i <= 22; i++) {
          const t = PI * (1.08 + 0.84 * (i / 22));
          A.push([Math.cos(t) * 0.46, 0.57 + Math.sin(t) * 0.3]);
          B.push([Math.cos(t) * 0.44, 0.53 + Math.sin(t) * 0.17]);
        }
        plate(b, [...A, ...B.reverse()], 0.376, 0.384, '#fff3dc', { bevel: 0 });
        for (let i = 2; i < 21; i += 3) {
          const t = PI * (1.08 + 0.84 * (i / 22));
          b.beam(
            [Math.cos(t) * 0.455, 0.57 + Math.sin(t) * 0.29, 0.385],
            [Math.cos(t) * 0.442, 0.53 + Math.sin(t) * 0.18, 0.385],
            0.005,
            '#4b2c3a',
            { seg: 5 }
          );
        }
      }
      // goods
      if (s === 0) {
        tray(b, -0.9, cy + 0.03, 0.02, 0.72, 0.5, 0.16, () => {
          for (let i = 0; i < 6; i++)
            loaf(b, -0.2 + (i % 3) * 0.21, 0.02, i < 3 ? -0.11 : 0.11, 1, PI / 2 + 0.1 * Math.sin(i * 4));
          loaf(b, -0.1, 0.13, 0, 1, 1.9);
          loaf(b, 0.12, 0.13, 0.02, 1, 1.4);
        });
        basket(b, 0.02, cy, 0.0, 0.24, 0.2, h => {
          for (let i = 0; i < 9; i++)
            shroom(
              b,
              Math.cos(i * 2.4) * 0.05 * Math.sqrt(i) * 1.1,
              h - 0.01,
              Math.sin(i * 2.4) * 0.05 * Math.sqrt(i) * 1.1,
              1.05,
              i % 3 ? '#c9493f' : '#c98a3c'
            );
        });
        // scales with two tin pans
        at(b, 0.78, cy, -0.02, 0.2, () => {
          b.mt = 4;
          turned(
            b,
            [
              [0, 0],
              [0.13, 0],
              [0.13, 0.02],
              [0.05, 0.05],
              [0.022, 0.08],
              [0.018, 0.42],
              [0.03, 0.44],
              [0, 0.47]
            ],
            '#8d6a2c',
            [0, 0, 0],
            [0, 0, 0],
            26
          );
          b.beam([-0.3, 0.37, 0], [0.3, 0.45, 0], 0.012, GOLD, { seg: 10 });
          for (const [x, y] of [
            [-0.3, 0.37],
            [0.3, 0.45]
          ]) {
            for (let i = 0; i < 3; i++)
              b.beam([x, y, 0], [x + Math.cos(i * 2.1) * 0.1, y - 0.22, Math.sin(i * 2.1) * 0.1], 0.003, '#8d9096', {
                seg: 5
              });
            turned(
              b,
              [
                [0, -0.03],
                [0.07, -0.022],
                [0.115, 0.004],
                [0.12, 0.004],
                [0.072, -0.03],
                [0, -0.038]
              ],
              '#a9abb3',
              [x, y - 0.22, 0],
              [0, 0, 0],
              26
            );
          }
          apple(b, -0.3, 0.125, 0, 0.05, '#c9493f');
          apple(b, -0.25, 0.13, 0.04, 0.045, '#c9a13c');
        });
      } else if (s === 1) {
        [
          [-0.92, '#c9403a', '#d8573f'],
          [0, '#8fb04a', '#a6bf56'],
          [0.92, '#e08a34', '#e5a03f']
        ].forEach(([x, c, d], i) =>
          tray(b, x, cy + 0.1, 0, 0.84, 0.6, 0.34, (w, dd) => {
            if (i < 2) {
              rows(w, dd, 0.062, (p, q, n) => apple(b, p, 0.005, q, 0.06, n % 3 ? c : d));
              for (let n = 0; n < 7; n++)
                apple(
                  b,
                  Math.cos(n * 2.4) * 0.07 * Math.sqrt(n),
                  0.1,
                  Math.sin(n * 2.4) * 0.05 * Math.sqrt(n),
                  0.06,
                  n % 2 ? c : d
                );
            } else
              for (let n = 0; n < 15; n++)
                carrot(
                  b,
                  -0.34 + (n % 8) * 0.095 + (n > 7 ? 0.05 : 0),
                  n > 7 ? 0.05 : 0.005,
                  -0.15 + 0.02 * Math.sin(n * 5),
                  0.12 * Math.sin(n * 3)
                );
          })
        );
        for (const x of [-0.92, 0, 0.92])
          at(b, x, cy, -0.2, 0, () => board(b, 0.74, 0.16, 0.0, '#6b4a2e', { nails: 0 }));
      } else {
        basket(b, -1.0, cy, 0.02, 0.25, 0.17, h => {
          for (let i = 0; i < 12; i++) {
            b.mt = 1;
            b.blob(
              0.05,
              ['#e8dcc2', '#d9b48a', '#cfe0d6'][i % 3],
              Math.cos(i * 2.4) * 0.05 * Math.sqrt(i),
              h + 0.02,
              Math.sin(i * 2.4) * 0.05 * Math.sqrt(i),
              [1, 1.25, 1],
              { rough: 0 }
            );
          }
        });
        // rolls of cloth
        [
          ['#d9705c', -0.5, 0, 0],
          ['#4f86ad', -0.5, 0, 0.17],
          ['#d9b94e', -0.5, 0.14, 0.085],
          ['#7a6fa6', -0.5, 0, -0.17]
        ].forEach(([c, x, y, z], i) => {
          b.mt = 5;
          b.cyl(0.08, 0.08, 0.5, c, x + 0.02 * i, cy + 0.08 + y, z, [0, 0.06 * Math.sin(i * 3), PI / 2], { seg: 20 });
          for (const e of [-1, 1])
            for (const r of [0.06, 0.038, 0.018])
              b.add(new Ring(r, 0.006, 5, 18), '#f0e6cc', [x + 0.02 * i + e * 0.251, cy + 0.08 + y, z], [0, PI / 2, 0]);
        });
        lantern(b, 0.16, cy, 0.05, 1.25);
        lantern(b, 0.42, cy, -0.12, 1);
        // a stack of bowls and a teapot that came from four teapots
        for (let i = 0; i < 5; i++) {
          b.mt = 7;
          turned(
            b,
            [
              [0, 0.01],
              [0.05, 0],
              [0.06, 0.012],
              [0.12, 0.07],
              [0.125, 0.075],
              [0.115, 0.075],
              [0.05, 0.02]
            ],
            ['#4f86ad', '#eadbb9', '#d9705c', '#3f9a97', '#eadbb9'][i],
            [0.8 + 0.006 * i, cy + i * 0.026, 0.08],
            [0.02 * i, 0, 0],
            26
          );
        }
        at(b, 1.12, cy, 0, 0.6, () => {
          b.mt = 7;
          turned(
            b,
            [
              [0, 0],
              [0.07, 0],
              [0.12, 0.06],
              [0.125, 0.11],
              [0.09, 0.17],
              [0.05, 0.185]
            ],
            '#5f8f6a',
            [0, 0, 0],
            [0, 0, 0],
            28
          );
          turned(
            b,
            [
              [0.056, 0.18],
              [0.05, 0.2],
              [0.02, 0.215],
              [0.014, 0.235],
              [0, 0.245]
            ],
            '#d9b94e',
            [0, 0, 0],
            [0, 0, 0],
            22
          );
          b.tube(
            [
              [0.1, 0.07, 0],
              [0.17, 0.09, 0],
              [0.19, 0.16, 0],
              [0.225, 0.19, 0]
            ],
            0.024,
            0.014,
            '#d9705c',
            { per: 4 }
          );
          b.tube(
            [
              [-0.1, 0.15, 0],
              [-0.19, 0.15, 0],
              [-0.19, 0.06, 0],
              [-0.11, 0.05, 0]
            ],
            0.012,
            0.012,
            '#4f86ad',
            { per: 4 }
          );
        });
      }
    });
    lamps.push(...J.bulbs(b, [x0 + 0.1, 2.3 + TOP[s], ZF + 0.06], [x1 - 0.1, 2.3 + TOP[s + 1], ZF + 0.06], 0.22, 7));
  }
  // behind and between the counters
  cask(b, -1.62, 0.62, 0.27, 0.78);
  cask(b, 1.75, 0.58, 0.25, 0.72);
  cask(b, -4.45, -0.85, 0.27, 0.78, 1);
  sack(b, -2.3, 1.66, 0.85, 0.3, '#c8a25a');
  sack(b, -1.92, 1.74, 0.72, 1.6, '#8f4a34');
  sack(b, 4.5, 1.68, 0.8, 2.4, '#d8c9a0');
  yield;
  basket(b, 1.3, 0, 1.72, 0.24, 0.24, h => {
    for (let i = 0; i < 9; i++)
      apple(
        b,
        Math.cos(i * 2.4) * 0.055 * Math.sqrt(i),
        h - 0.02,
        Math.sin(i * 2.4) * 0.055 * Math.sqrt(i),
        0.06,
        i % 2 ? '#7a6fa6' : '#8d4f7a'
      );
  });
  yield;
  for (const [x, z, a, h] of [
    [-3.0, -1.0, 0.1, 0.5],
    [0.5, -1.0, -0.12, 0.42],
    [3.9, -0.95, 0.2, 0.55],
    [3.35, -1.05, -0.1, 0.34]
  ])
    at(b, x, 0, z, a, () => {
      // a slatted crate
      const w = 0.3;
      for (const sx of [-1, 1])
        for (const sz of [-1, 1]) {
          b.mt = 2;
          b.box(0.05, h, 0.05, '#6b4a2e', sx * w, h / 2, sz * 0.22);
        }
      for (let r = 0; r < 4; r++)
        for (let y = 0.07; y < h; y += 0.125)
          at(b, 0, y, 0, (r * PI) / 2, () =>
            at(b, 0, 0, r % 2 ? w + 0.03 : 0.25, 0, () =>
              on90h(b, () =>
                board(b, r % 2 ? 0.5 : w * 2 + 0.08, 0.095, 0.022, WOOD[(r + Math.round(y * 9)) % 4], { split: 0.3 })
              )
            )
          );
      for (let i = 0; i < 4; i++)
        at(b, 0, h + 0.01, -0.18 + i * 0.12, 0, () => board(b, w * 2 + 0.06, 0.11, 0.022, WOOD[i], { split: 0.3 }));
    });
  J.drape(b, [-3.0, 0.5, -1.0], 0.1, 0.5, 0.2, 0.25, '#7a6fa6', { r: 0.28, k: 2 });
  yield;
  for (const [x, z] of [
    [-5.25, 1.45],
    [-3.5, 1.35],
    [0.2, 1.4],
    [3.3, 1.35],
    [5.2, -1.2],
    [-0.5, -1.4],
    [-5.2, -1.1]
  ])
    tuftOf(b, x, 0, z, 10, 0.36);
  J.pennants(b, [PX[0], 2.3, ZB + 0.06], [PX[3], 2.55, ZB + 0.06], 0.3, 20);
  yield* S.show(b);
  const sol = [
    S.box(-3.4, 0.82, 1.42, 0.36, -1, 0.96),
    S.box(0, 0.82, 1.42, 0.36, -1, 0.96),
    S.box(3.4, 0.82, 1.42, 0.36, -1, 0.96),
    S.post(-1.62, 0.62, 0.28, -1, 0.78),
    S.post(1.75, 0.58, 0.26, -1, 0.72),
    S.post(-4.45, -0.85, 0.28, -1, 0.78),
    S.box(-3, -1, 0.33, 0.27, -1, 0.5),
    S.box(0.5, -1, 0.33, 0.27, -1, 0.42),
    S.box(3.65, -1, 0.6, 0.28, -1, 0.5),
    S.post(-2.1, 1.7, 0.36, -1, 0.5),
    S.post(4.5, 1.68, 0.2, -1, 0.5),
    S.post(1.3, 1.72, 0.24, -1, 0.3)
  ];
  for (const x of PX) for (const z of [ZF, ZB]) sol.push(S.post(x, z, 0.1, -1, 2.6));
  for (let s = 0; s < 3; s++) sol.push(S.post((PX[s] + PX[s + 1]) / 2, -0.3, 0.08, -1, 3.8));
  return lit(
    S,
    o,
    lamps.map(p => S.w(...p)),
    { solids: sol, half: [5.4, 2.0], spot: S.w(0, 1.2, 2.6), spots: [-3.4, 0, 3.4].map(x => S.w(x, 1.2, 2.3)) }
  );
}
// ---------------------------------------------------------------- the jar stall
function* jarStall(X, o) {
  const S = J.stand(X, o),
    b = J.build(9933),
    g = J.build(9934),
    HX = 1.45,
    ZF = 1.05,
    ZB = -1.05,
    lamps = [];
  yield;
  for (const x of [-HX, HX]) {
    yield;
    J.trunk(b, [x, -0.3, ZF], [x, 2.42, ZF], 0.07, { k: x * 3, stubs: 2, bend: 0.008 });
    J.trunk(b, [x, -0.3, ZB], [x, 2.88, ZB], 0.075, { k: x * 5, stubs: 2, bend: 0.008 });
    J.wound(b, x, 2.2, 2.38, ZF, 0.066, 0.016);
    J.wound(b, x, 2.64, 2.84, ZB, 0.068, 0.016);
    b.mt = 2;
    b.beam([x, 2.3, ZF + 0.25], [x, 2.82, ZB - 0.15], 0.042, '#7d5a3c', { seg: 12 });
    b.beam([x, 1.5, ZB], [x, 2.25, ZB + 0.75], 0.03, '#6f4d31', { seg: 10 });
  }
  b.mt = 2;
  b.beam([-HX - 0.15, 2.3, ZF + 0.02], [HX + 0.15, 2.32, ZF + 0.02], 0.042, '#6f4d31', { seg: 12 });
  b.beam([-HX - 0.15, 2.76, ZB + 0.02], [HX + 0.15, 2.74, ZB + 0.02], 0.042, '#7d5a3c', { seg: 12 });
  // the awning: ten stripes, bleached and stained, hanging between its poles
  const ST = [
      ['#b5454c', '#ab3f47', '#b9525a'],
      ['#efe0c0', '#e6d3aa', '#f2e7cd']
    ],
    N = 10,
    f = (u, v) => [
      (0.5 - u) * (HX * 2 + 0.34),
      2.86 -
        0.56 * v -
        0.11 * Math.sin(PI * v) * (0.6 + 0.4 * Math.sin(u * PI)) +
        0.02 * Math.sin(u * 23 + v * 6) +
        0.02 * Math.cos(u * PI * 4),
      ZB - 0.14 + v * (ZF - ZB + 0.52)
    ];
  b.mt = 5;
  yield;
  cloth(b, f, N * 3, 16, (u, v) => ST[Math.floor(u * N) % 2][Math.sin(u * 19 + v * 8) > 0.55 ? 1 : v < 0.25 ? 2 : 0], {
    th: 0.014,
    cells: [N, 1],
    under: '#8f6a58',
    sway: 0.01
  });
  yield;
  for (let i = 0; i < N; i++) {
    yield;
    const short = i === 6 ? 0.45 : 1;
    yield;
    cloth(
      b,
      (u, v) => {
        const p = f((i + u) / N, 1);
        return [p[0], p[1] + 0.006 - v * (0.1 + 0.2 * Math.sin(PI * u) ** 0.6 * short), p[2] + 0.012 + 0.05 * v];
      },
      8,
      6,
      ST[(i + 1) % 2][0],
      { th: 0.012, sway: 0.03 }
    );
  }
  J.mend(b, f, 0.66, 0.6, 0.17, 0.24, '#4f86ad', 1, 2);
  J.mend(b, f, 0.13, 0.78, 0.12, 0.17, '#c98a4a', 1, 5);
  // a blue sheet thrown over the back corner, a pole end pushing it up
  yield;
  cloth(
    b,
    (u, v) => {
      const U = 0.02 + 0.5 * u + 0.03 * Math.sin(v * 7),
        V = -0.02 + 0.55 * v + 0.05 * fray(u * 2.5, 2) * v,
        p = f(U, Math.max(0, V)),
        d = Math.hypot(U - 0.2, (V - 0.12) * 0.9);
      return [
        p[0],
        p[1] + 0.03 + 0.34 * Math.exp(-((d / 0.13) ** 1.3)) + 0.02 * Math.abs(Math.sin(u * 15 + v * 4)),
        p[2] + (V < 0 ? V * 2 : 0)
      ];
    },
    24,
    22,
    BLUE,
    { th: 0.013, sway: 0.012 }
  );
  yield;
  J.trunk(
    b,
    [(0.5 - 0.2) * (HX * 2 + 0.34) + 0.05, -0.2, ZB - 0.14 + 0.12 * 2.62],
    [(0.5 - 0.2) * (HX * 2 + 0.34), 3.2, ZB - 0.14 + 0.12 * 2.62],
    0.045,
    { stubs: 1, bend: 0.004, thin: 0.7 }
  );
  yield;
  for (const [u, v, r] of [
    [0.93, 0.3, 0.32],
    [0.5, 0.93, 0.26],
    [0.97, 0.85, 0.24],
    [0.04, 0.72, 0.22]
  ]) {
    const p = f(u, v);
    at(b, p[0], p[1] + 0.05, p[2], 0, () => moss(b, 0, 0, 0, r, r * 0.7, 0.09), 0.24);
  }
  // dark canvas at the back and on the left
  b.mt = 5;
  yield;
  cloth(
    b,
    (u, v) => [
      (u - 0.5) * (HX * 2 - 0.04),
      2.68 - v * (2.6 + 0.06 * fray(u * 4, 1)),
      ZB - 0.08 + 0.05 * Math.sin(u * 24) * (0.3 + v)
    ],
    30,
    10,
    (u, v) => (v > 0.85 ? '#4a3b32' : '#5d4a3d'),
    { th: 0.013, sway: 0.01 }
  );
  yield;
  cloth(
    b,
    (u, v) => {
      const z = ZB + 0.04 + u * (1.28 - 0.25 * v * v);
      return [
        -HX - 0.07 + 0.05 * Math.sin(u * 15 + 1) * (0.3 + v),
        2.72 - 0.26 * u - v * (2.58 - 0.26 * u + 0.1 * fray(u * 3, 3)),
        z
      ];
    },
    18,
    10,
    (u, v) => (v > 0.85 ? '#4a3b32' : '#66503f'),
    { th: 0.013, sway: 0.015 }
  );
  // the counter: pallets, one on the other
  const pal = (x, y, z, w, d, a, k) =>
    at(b, x, y, z, a, () => {
      for (const s of [-1, 0, 1]) {
        at(b, 0, 0.022, s * (d / 2 - 0.06), 0, () =>
          board(b, w, 0.1, 0.022, WOOD[(k + s + 1) % 4], { split: 0.2, nails: 0 })
        );
        for (const q of [-1, 0, 1]) {
          b.mt = 2;
          b.box(
            0.12,
            0.085,
            0.1,
            ['#8f6e46', '#a07e52', '#7d5f3c'][(k + q + s + 4) % 3],
            q * (w / 2 - 0.07),
            0.064,
            s * (d / 2 - 0.06),
            [0, 0.1 * Math.sin(k * 3 + q), 0]
          );
        }
      }
      const n = Math.round(w / 0.19);
      for (let i = 0; i < n; i++)
        if ((i * 3 + k * 5) % 17 !== 8)
          at(b, ((i + 0.5) / n - 0.5) * w, 0.13, 0, PI / 2, () =>
            board(b, d, 0.145, 0.024, ['#b8935f', '#a67f4e', '#c29d69', '#9a7646'][(i * 3 + k) % 4], { split: 0.35 })
          );
    });
  yield;
  for (let i = 0; i < 6; i++)
    pal(
      0.35 + 0.02 * Math.sin(i * 4),
      i * 0.135,
      0.72 + 0.015 * Math.cos(i * 5),
      1.95,
      0.66,
      0.02 * Math.sin(i * 7),
      i
    );
  const cy = 0.86;
  yield;
  at(b, 0.35, cy, 0.73, 0.01, () => {
    b.mt = 7;
    slabOf(
      b,
      [...jag(b, -1.02, -0.38, 1.02, -0.38, 10, 0.02), ...jag(b, 1.02, 0.37, -1.02, 0.37, 10, 0.02)],
      0.022,
      '#9a8f80',
      { bevel: 0.006 }
    );
    for (const x of [-0.95, 0, 0.95]) nail(b, x, 0.33, 0.016);
  });
  // the jars
  const JARS = [
    [-0.45, 0.62, 0.09, 0.25, '#c9493f', 0, '#8d8f96', 0.75],
    [-0.22, 0.78, 0.07, 0.17, '#e0a93a', 1, '#d9705c', 0.6],
    [0.0, 0.6, 0.12, 0.33, '#7fd0b0', 2, '#a5583a', 0.7],
    [0.06, 0.9, 0.06, 0.14, '#7a4fa0', 1, '#eadbb9', 0.7],
    [0.3, 0.66, 0.1, 0.29, '', 3, '#8d8f96'],
    [0.5, 0.88, 0.075, 0.2, '#8fb04a', 0, '#c9962c', 0.8],
    [0.62, 0.58, 0.13, 0.4, '#f0c36a', 2, '#8d8f96', 0.5],
    [0.9, 0.7, 0.09, 0.24, '#e58aa0', 1, '#4f86ad', 0.65],
    [1.14, 0.58, 0.1, 0.3, '', 3, '#c9493f'],
    [1.12, 0.86, 0.065, 0.15, '#3f79ad', 0, '#8d8f96', 0.55]
  ];
  const full = X.glass ? 0 : 0.93; // without a glass material the jars are simply full to the lid
  yield;
  JARS.forEach(([x, z, r, h, c, k, lid, fill]) => {
    if (full) fill = full;
    if (k === 3 && full) jar(b, x, cy, z, r, h, '#d9c7a4', { fill });
    jar(b, x, cy, z, full && k === 3 ? r * 1.22 : r, h, c, { k: k === 3 ? 'dots' : '', fill, glow: k === 2 ? 0.3 : 0 });
    jarGlass(g, x, cy, z, r, h);
    jarLid(b, x, cy, z, r, h, lid, k === 1);
    if (k === 2 || k === 3) lamps.push([x, cy + h * 0.45, z + r * 0.4]);
  });
  // a shelf at the back with the jars nobody asks for
  at(b, 0.2, 1.45, ZB + 0.2, 0, () => board(b, 2.2, 0.26, 0.04, '#7d5533', { split: 0.3 }));
  yield;
  for (const x of [-0.75, 1.15])
    at(b, x, 1.41, ZB + 0.06, -PI / 2, () =>
      panel(
        b,
        [
          [0, 0],
          [0, -0.22],
          [0.04, -0.2],
          [0.2, -0.04],
          [0.24, 0]
        ],
        -0.02,
        0.04,
        '#5f4029',
        2
      )
    );
  yield;
  [-0.7, -0.42, -0.1, 0.2, 0.52, 0.8, 1.1].forEach((x, i) => {
    const r = 0.07 + 0.02 * ((i * 3) % 3),
      h = 0.17 + 0.05 * ((i * 5) % 4);
    jar(b, x, 1.45, ZB + 0.2, r, h, ['#8f4a34', '#5c8a3c', '#d9b94e', '#7a6fa6', '#c9493f', '#4f86ad', '#efe3c8'][i], {
      fill: full || 0.5 + 0.08 * (i % 4)
    });
    jarGlass(g, x, 1.45, ZB + 0.2, r, h);
    jarLid(b, x, 1.45, ZB + 0.2, r, h, ['#8d8f96', '#a5583a', '#d9705c'][i % 3], i % 3 === 2);
  });
  // the door of a teal car, leaning against the pallets
  yield;
  on(b, [1.0, 0.02, 1.3], [-0.3, -0.16, 0.03], () => {
    const TEAL = '#4f9a98',
      body = [
        [-0.5, 0.06],
        [-0.44, 0],
        [0.42, 0.02],
        [0.5, 0.12],
        [0.52, 0.55],
        [0.2, 0.98],
        [0.12, 1.02],
        [-0.42, 1.0],
        [-0.5, 0.94]
      ],
      pane = [
        [-0.42, 0.58],
        [0.42, 0.58],
        [0.16, 0.93],
        [-0.42, 0.92]
      ];
    b.mt = 7;
    plate(b, body, -0.035, 0.035, TEAL, { bevel: 0.018, holes: [[...pane].reverse()] });
    plate(
      b,
      [
        [-0.45, 0.09],
        [0.42, 0.1],
        [0.46, 0.3],
        [-0.46, 0.28]
      ],
      0.03,
      0.046,
      '#458a89',
      { bevel: 0.008 }
    );
    b.beam([-0.48, 0.5, 0.038], [0.5, 0.5, 0.038], 0.014, '#c8cad0', { seg: 8 });
    b.mt = 4;
    b.tube(
      [
        [-0.4, 0.44, 0.03],
        [-0.39, 0.44, 0.065],
        [-0.24, 0.44, 0.065],
        [-0.23, 0.44, 0.03]
      ],
      0.014,
      0.014,
      '#c8cad0',
      { per: 3 }
    );
    b.cyl(0.014, 0.014, 0.012, '#5d5a55', -0.18, 0.44, 0.04, [PI / 2, 0, 0], { seg: 12 });
    b.mt = 7;
    for (const [x, y, r] of [
      [0.3, 0.1, 0.09],
      [-0.36, 0.06, 0.08],
      [0.1, 0.34, 0.05],
      [-0.44, 0.62, 0.05]
    ])
      plate(
        b,
        Array.from({ length: 14 }, (_, i) => [
          x + Math.cos((i / 14) * TAU) * r * (1 + 0.3 * Math.sin(i * 2.6)),
          y + Math.sin((i / 14) * TAU) * r * 0.6 * (1 + 0.3 * Math.cos(i * 1.9))
        ]).filter(q => q[1] > 0.03 && q[0] > -0.49),
        0.036,
        0.049,
        '#96502f',
        { bevel: 0 }
      );
    b.mt = 1;
    plate(
      b,
      [
        [-0.42, 0.58],
        [0.1, 0.58],
        [-0.1, 0.68],
        [-0.2, 0.8],
        [-0.42, 0.86]
      ],
      -0.006,
      0.0,
      '#a9c6c4',
      { bevel: 0 }
    );
  });
  // charms on strings: bones, spoons, a star, a key, feathers
  yield;
  for (let i = 0; i < 7; i++) {
    yield;
    const x = -HX + 0.14 + i * 0.145,
      l = 0.35 + 0.22 * ((i * 5) % 4) * 0.7,
      y = 2.27;
    b.mt = 5;
    b.beam([x, y, ZF + 0.03], [x, y - l, ZF + 0.03], 0.005, CORD, { seg: 5, sway: 0.04 });
    yield;
    at(b, x, y - l, ZF + 0.03, 0.5 * Math.sin(i * 3), () => {
      const k = i % 5;
      if (k === 0) {
        b.mt = 1;
        b.beam([0, -0.02, 0], [0.01, -0.15, 0], 0.012, '#efe3c8', { seg: 10, sway: 0.04 });
        for (const [p, q] of [
          [-0.012, -0.015],
          [0.014, -0.012],
          [-0.004, -0.158],
          [0.024, -0.155]
        ])
          b.blob(0.017, '#efe3c8', p, q, 0, [1, 1, 0.9], { rough: 0, sway: 0.04 });
      } else if (k === 1) {
        b.mt = 4;
        b.beam([0, 0, 0], [0, -0.1, 0], 0.005, '#c8cad0', { seg: 8, sway: 0.04 });
        b.blob(0.03, '#c8cad0', 0, -0.13, 0, [0.72, 1.15, 0.25], { rough: 0, sway: 0.04 });
      } else if (k === 2) {
        b.mt = 7;
        plate(
          b,
          Array.from({ length: 10 }, (_, j) => [
            Math.sin((j / 10) * TAU) * (j % 2 ? 0.028 : 0.065),
            -0.06 + Math.cos((j / 10) * TAU) * (j % 2 ? 0.028 : 0.065)
          ]),
          -0.008,
          0.008,
          GOLD,
          { bevel: 0.003, sway: 0.04 }
        );
      } else if (k === 3) {
        b.mt = 4;
        b.add(new Ring(0.026, 0.007, 7, 20), '#8d6a2c', [0, -0.026, 0]);
        b.beam([0, -0.05, 0], [0, -0.15, 0], 0.007, '#8d6a2c', { seg: 8 });
        for (const q of [-0.125, -0.145]) b.box(0.03, 0.01, 0.008, '#8d6a2c', 0.016, q, 0);
      } else {
        b.mt = 5;
        plate(
          b,
          [
            [0, 0],
            [0.022, -0.05],
            [0.026, -0.11],
            [0.006, -0.18],
            [-0.016, -0.12],
            [-0.016, -0.05]
          ],
          -0.003,
          0.003,
          '#d9705c',
          { bevel: 0, sway: 0.05 }
        );
      }
    });
  }
  lantern(b, HX - 0.1, 1.94, ZF + 0.0, 1.1);
  b.mt = 2;
  b.beam([HX, 1.93, ZF], [HX - 0.24, 1.93, ZF], 0.022, '#6f4d31', { seg: 9 });
  lamps.push([HX - 0.1, 2.08, ZF]);
  sack(b, -0.98, 0.72, 0.8, 1, '#c8a25a');
  cask(b, -1.0, -0.55, 0.26, 0.74);
  yield;
  for (const [x, z, r] of [
    [-HX - 0.05, ZF + 0.1, 0.22],
    [HX + 0.08, ZF - 0.1, 0.2],
    [HX, ZB, 0.24],
    [-HX, ZB, 0.25]
  ]) {
    moss(b, x, 0.03, z, r, r * 0.75, 0.12);
    tuftOf(b, x * 1.05, 0, z * 1.05, 10, 0.36);
  }
  yield* S.show(b);
  S.glass = X.glass;
  if (X.glass) {
    const gm = yield* S.show(g);
    if (gm) gm.material = X.glass;
  }
  const sol = [
    S.box(0.35, 0.72, 1.02, 0.4, -1, 0.86),
    S.box(0, ZB, HX, 0.1, -1, 2.7),
    S.box(-HX, -0.4, 0.1, 0.65, -1, 2.6),
    S.post(-0.98, 0.72, 0.2, -1, 0.5),
    S.post(-1, -0.55, 0.27, -1, 0.74),
    S.box(1, 1.24, 0.5, 0.14, -1, 0.95)
  ];
  for (const x of [-HX, HX]) sol.push(S.post(x, ZF, 0.1, -1, 2.4));
  return lit(
    S,
    o,
    lamps.map(p => S.w(...p)),
    { solids: sol, half: [1.7, 1.5], spot: S.w(0, 1.2, 2.2) },
    [
      [0.55, 1, 0.8],
      [1, 0.72, 0.5],
      [1, 0.8, 0.4]
    ]
  );
}
export const makeTicketBooth = J.light(ticketBooth);
export const makeMarket = J.light(market);
export const makeJarStall = J.light(jarStall);
