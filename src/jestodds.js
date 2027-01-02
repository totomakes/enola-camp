// The small things of Jesterday: a swing that is a boat, horses that got off, masks, canes, a coat on a stick, somewhere to sit down.
// Built about the middle on the ground, the best side to +z.
import { hangMask, masks } from './masks.js';
import * as THREE from 'three';
import { MT, TILE } from './look.js';
import { on, made, pick, rr, moss, tuftOf, plate, barrelOf } from './kit.js';
import { word } from './letters.js';
import { horse } from './carousel.js';
import * as J from './jestkit.js';
import { thrift, sheet as cloth, cut as piece, mend, skull, wound } from './jesttents.js';
import { lump, band } from './jestcarts.js';
const { PI, TAU, CORD, CREAM, fray } = J,
  { sin, cos, abs, max, min, floor } = Math,
  W = (b, f) => made(b, MT.WOOD, f),
  B = (b, f) => made(b, MT.BARK, f),
  M = (b, f) => made(b, MT.METAL, f),
  P = (b, f) => made(b, MT.PAINT, f),
  C = (b, f) => made(b, MT.CLOTH, f),
  trunk = (...a) => thrift(() => J.trunk(...a)),
  OAK = ['#8a5f38', '#9a6f45', '#7d5533', '#93683f'],
  GREY = ['#8d8478', '#9a9184', '#7d7468'],
  STONES = ['#8b8578', '#9a9384', '#77736a'],
  PURPLE = '#a04fae',
  GOLD = '#c9962c';
// a ring of stones round the foot of something
const stones = (b, n, r, s = 0.12, x = 0, z = 0) =>
  thrift(() =>
    made(b, MT.STONE, () => {
      for (let i = 0; i < n; i++) {
        const t = (i / n) * TAU + rr(b, -0.15, 0.15);
        lump(b, s * rr(b, 0.8, 1.25), pick(b, STONES), x + cos(t) * r, 0.03, z + sin(t) * r, [1.25, 0.75, 1]);
      }
    })
  );
const dice = (b, p, s, rot, col, dot, n = [5, 1, 3]) =>
  on(b, p, rot, () => {
    P(b, () => b.box(s, s, s, col, 0, 0, 0, [0, 0, 0], { vary: 0.03 }));
    const at = {
      1: [[0, 0]],
      2: [
        [-1, 1],
        [1, -1]
      ],
      3: [
        [-1, 1],
        [0, 0],
        [1, -1]
      ],
      4: [
        [-1, 1],
        [1, 1],
        [-1, -1],
        [1, -1]
      ],
      5: [
        [-1, 1],
        [1, 1],
        [0, 0],
        [-1, -1],
        [1, -1]
      ]
    };
    thrift(() =>
      made(b, MT.PLAIN, () =>
        [
          [0, 0, 0],
          [-PI / 2, 0, 0],
          [0, PI / 2, 0]
        ].forEach((r, i) =>
          on(b, [0, 0, 0], r, () => {
            for (const [u, v] of at[n[i]])
              b.cyl(s * 0.085, s * 0.085, 0.012, dot, u * s * 0.26, v * s * 0.26, s / 2 + 0.002, [PI / 2, 0, 0], {
                seg: 8
              });
          })
        )
      )
    );
  });
// the saw-edged purple face with dice for eyes. r: how big
const grin = (b, r) => {
  const q = [];
  for (let i = 0; i < 44; i++) {
    const t = (i / 44) * TAU,
      k = r * (i % 2 ? 1 : 0.9);
    q.push([cos(t) * k, sin(t) * k * 1.06]);
  }
  P(b, () => {
    plate(b, q, -0.05 * r, 0.05 * r, '#7d3a86');
    lump(b, r * 0.86, PURPLE, 0, 0, r * 0.03, [1, 1.06, 0.17]);
  });
  for (const s of [-1, 1])
    dice(b, [s * r * 0.34, r * 0.3, r * 0.2], r * 0.34, [0.1, -s * 0.12, s * 0.16 - 0.06], CREAM, '#3b2340', [
      s < 0 ? 5 : 4,
      1,
      1
    ]);
  made(b, MT.PLAIN, () => {
    lump(b, r * 0.17, '#e0709e', 0, -r * 0.02, r * 0.25);
    const m = Array.from({ length: 9 }, (_, i) => {
      const t = PI * (1.1 + (i / 8) * 0.8);
      return [cos(t) * r * 0.62, sin(t) * r * 0.5 - r * 0.08, r * (0.1 + 0.07 * sin((i / 8) * PI))];
    });
    b.tube(m, r * 0.05, r * 0.05, '#d9457f', { per: 1 });
    for (const [x, a] of [
      [-0.09, 0.08],
      [0.1, -0.1]
    ])
      b.box(r * 0.16, r * 0.19, r * 0.05, '#f0e3c0', x * r, -r * 0.66, r * 0.17, [0, 0, a]);
  });
};
// A-frames, a beam, and a boat that never saw the sea
const boatSwing = b => {
  const H = 3.5,
    X = 1.7,
    Z = 1.15,
    Y = 0.62;
  W(b, () => {
    b.beam([-X - 0.3, H, 0], [X + 0.3, H, 0], 0.1, '#7a5233', { seg: 9 });
    for (const s of [-1, 1]) {
      for (const q of [-1, 1])
        b.beam([s * (X + 0.08), -0.1, q * Z], [s * X, H + 0.16, -q * 0.05], 0.088, pick(b, OAK), { seg: 9 });
      b.beam([s * (X + 0.05), 1.15, -Z * 0.78], [s * (X + 0.05), 1.15, Z * 0.78], 0.062, '#6b4629', { seg: 7 });
    }
  });
  for (const s of [-1, 1]) {
    wound(b, s * X, H - 0.02, 0, 0.13, 2);
    for (const q of [-1, 1]) {
      thrift(() => moss(b, s * (X + 0.08), 0.06, q * Z, 0.17, 0.15, 0));
      b.post(0.13, 2, s * (X + 0.08), q * Z * 0.9);
    }
    C(b, () => {
      for (const q of [-1, 1])
        b.beam([s * 0.92, Y + 0.62, q * 0.36], [s * 0.86, H - 0.06, q * 0.05], 0.024, CORD, { seg: 6 });
      b.cyl(0.13, 0.13, 0.09, CORD, s * 0.86, H, 0, [0, 0, PI / 2], { seg: 9 });
    });
  }
  // the hull: a cloth of boards bent round nothing
  on(b, [0, Y, 0], [0.03, 0, 0.05], () => {
    const hull = k => (u, v) => {
      const x = (u - 0.5) * 2,
        e = max(0, 1 - abs(x) ** 2.6),
        t = (v - 0.5) * 2;
      return [
        x * 1.32 * k * (1 + 0.06 * abs(t) ** 2),
        0.05 + 0.56 * abs(t) ** 2.2 * (1 - 0.1 * e) + 0.24 * abs(x) ** 3 + (1 - k) * 0.4,
        (t > 0 ? 1 : -1) * abs(t) ** 0.72 * 0.52 * (e ** 0.55 + 0.02) * k
      ];
    };
    W(b, () => {
      cloth(
        b,
        (u, v) => hull(1)(u, v),
        b.far ? 8 : 14,
        b.far ? 6 : 10,
        (u, v) => (abs(v * 2 - 1) > 0.78 ? '#c9762c' : floor(v * 10) % 2 ? '#d9a03c' : '#cf9233'),
        {
          th: 0.035,
          under: '#6b4629'
        }
      );
      for (const s of [0, 1])
        b.tube(
          Array.from({ length: 9 }, (_, i) => {
            const p = hull(1.015)(i / 8, s);
            return [p[0], p[1] + 0.01, p[2]];
          }),
          0.035,
          0.035,
          '#8a4f30',
          { per: 1 }
        );
      for (const x of [-0.6, 0.15, 0.75]) b.box(0.24, 0.04, 0.84 - abs(x) * 0.24, pick(b, OAK), x, 0.42, 0);
      b.beam([1.34, 0.1, 0], [1.44, 1.02, 0], 0.045, '#8a4f30', { r2: 0.07, seg: 7 });
    });
    lumpEye(b, 1.08, 0.58);
  });
  b.solid(2.6, 1.2, 1, 0, 0);
};
const lumpEye = (b, x, y) => {
  // it has an eye on each side, so that it can see where it is going
  for (const s of [-1, 1])
    made(b, MT.PLAIN, () => {
      lump(b, 0.09, CREAM, x - 0.14, y, s * 0.31, [1, 1, 0.5]);
      lump(b, 0.045, '#2b2340', x - 0.11, y, s * 0.35, [1, 1, 0.5]);
    });
};
// a carousel horse on its twisted pole, standing in a basin of moss
const COATS = [[CREAM, '#8c5a34', '#7d8a4a', '#9c5a34']];
const loneHorse = b => {
  const H = 2.95;
  made(b, MT.STONE, () => {
    b.cyl(0.74, 0.8, 0.34, '#7f8378', 0, 0.15, 0, [0, 0, 0], { seg: 16, vary: 0.07 });
    for (let i = 0; i < 9; i++) {
      if (i === 4) continue;
      const t = (i / 9) * TAU;
      b.box(0.44, 0.16, 0.19, pick(b, ['#8d9185', '#7b8075', '#969a8c']), cos(t) * 0.67, 0.39, sin(t) * 0.67, [
        rr(b, -0.05, 0.05),
        PI / 2 - t,
        rr(b, -0.05, 0.05)
      ]);
    }
  });
  thrift(() => moss(b, 0, 0.34, 0, 0.5, 0.5, 0));
  thrift(() => moss(b, -0.55, 0.47, 0.35, 0.22, 0.18, 0.2));
  M(b, () => {
    b.cyl(0.036, 0.036, H, GOLD, 0, H / 2 + 0.25, 0, [0, 0, 0], { seg: 10 });
    const q = Array.from({ length: b.far ? 14 : 40 }, (_, i) => {
      const t = i * (b.far ? 1.9 : 0.95);
      return [cos(t) * 0.04, 0.35 + (i / (b.far ? 13 : 39)) * (H - 0.25), sin(t) * 0.04];
    });
    if (!b.far) thrift(() => b.tube(q, 0.014, 0.014, '#e0b552', { per: 1 }));
    lump(b, 0.075, '#e0b552', 0, H + 0.3, 0);
  });
  on(b, [0, 1.62, 0], [-0.05, PI / 2, 0.03], () =>
    thrift(() => horse(b, { c: COATS[0], k: 3, cell: b.far ? 1.9 : 1.7 }))
  );
  b.post(0.78, 0.9);
};
const diceSign = b => {
  W(b, () => {
    for (const s of [-1, 1])
      b.beam([s * 0.98, -0.1, -0.16], [s * 1.02, s < 0 ? 2.75 : 2.3, -0.16], 0.07, pick(b, OAK), { seg: 8 });
    for (const [y, a] of [
      [0.72, 0.03],
      [2.2, -0.05]
    ])
      b.box(2.5, 0.14, 0.06, pick(b, OAK), 0, y, -0.08, [0, 0, a]);
    b.beam([1.02, 1.7, -0.16], [1.35, -0.05, -0.95], 0.05, '#6b4629', { seg: 7 });
  });
  on(b, [-0.05, 1.5, 0.06], [-0.05, 0, 0.1], () => grin(b, 0.98));
  dice(b, [0.95, 0.34, 0.75], 0.66, [0, -0.45, 0], '#efe3c4', '#3b3633', [5, 1, 3]);
  dice(b, [0.06, 0.23, 0.95], 0.44, [0, 0.35, 0], '#b894cc', '#3b2340', [4, 1, 2]);
  tuftOf(b, -1, 0, -0.05, 14, 0.4);
  tuftOf(b, 1.25, 0, 0.35, 12, 0.3);
  thrift(() => moss(b, 0.9, 0.67, 0.66, 0.16, 0.12, 0.1));
  b.solid(2.2, 2.4, 0.3, 0, -1, -0.1);
  b.solid(0.7, 0.68, 0.7, 0.95, -1, 0.75);
};
// a club the juggler never came back for
const club = (b, p, r, c) =>
  on(b, p, r, () =>
    P(b, () => {
      const q = [
        [0, 0],
        [0.05, 0.015],
        [0.09, 0.2],
        [0.075, 0.32],
        [0.03, 0.44],
        [0.024, 0.62],
        [0.04, 0.65],
        [0, 0.69]
      ].map(([x, y]) => new THREE.Vector2(x, y));
      b.add(new THREE.LatheGeometry(q, b.far ? 6 : 10), CREAM);
      band(b, 0.07, 0.022, 0.13, c, [0, 0.2, 0], [0, 0, 0], 10);
      band(b, 0.02, 0.012, 0.14, c, [0, 0.55, 0], [0, 0, 0], 8);
    })
  );
const juggler = b => {
  const R = 0.5,
    H = 0.8;
  on(b, [-0.35, 0, -0.25], [0, 0.3, 0], () => {
    P(b, () => {
      b.cyl(R, R, H, '#a8434a', 0, H / 2, 0, [0, 0, 0], { seg: 20 });
      for (let i = 0; i < 10; i++) {
        const t = (i / 10) * TAU,
          d = PI / 10;
        cloth(
          b,
          (u, v) => {
            const a = t + (u - 0.5) * 2 * d * (1 - v);
            return [sin(a) * (R + 0.012), 0.1 + v * (H - 0.2), cos(a) * (R + 0.012)];
          },
          2,
          b.far ? 1 : 2,
          i % 2 ? '#e0b95a' : CREAM,
          { th: 0.004 }
        );
      }
      for (const y of [0.05, H - 0.05]) band(b, R - 0.01, 0.045, 0.1, GOLD, [0, y, 0], [0, 0, 0], 22);
    });
    C(b, () => b.cyl(R * 0.97, R * 0.97, 0.02, '#e9dcb8', 0, H + 0.005, 0, [0, 0, 0], { seg: 20 }));
  });
  // hoops leaning against the drum
  const hoop = (p, r, R, c) => P(b, () => b.add(new THREE.TorusGeometry(R, 0.022, 5, b.far ? 14 : 26), c, p, r));
  hoop([-0.78, 0.46, 0.4], [-0.3, 0.2, 0], 0.48, '#c9762c');
  hoop([-0.62, 0.41, 0.49], [-0.36, 0.05, 0], 0.43, '#3f7f80');
  hoop([-1.0, 0.03, 0.85], [PI / 2, 0, 0], 0.36, '#a8434a');
  // the trunk, lid and all
  on(b, [0.62, 0, 0.16], [0, -0.35, 0], () => {
    W(b, () => {
      b.box(0.96, 0.44, 0.6, '#5f3d2a', 0, 0.23, 0);
      cloth(
        b,
        (u, v) => {
          const t = PI * (1 - v);
          return [(u - 0.5) * 0.98, 0.45 + sin(t) * 0.24, -cos(t) * -0.31];
        },
        2,
        b.far ? 5 : 9,
        '#6b4630',
        { th: 0.03 }
      );
      for (const s of [-1, 1]) b.cyl(0.3, 0.3, 0.03, '#5f3d2a', s * 0.47, 0.45, 0, [0, 0, PI / 2], { seg: 16 });
    });
    M(b, () => {
      for (const x of [-0.3, 0.3]) {
        b.box(0.09, 0.45, 0.63, '#b98a3c', x, 0.23, 0);
        b.cyl(0.325, 0.325, 0.09, '#b98a3c', x, 0.45, 0, [0, 0, PI / 2], { seg: 16 });
      }
      b.box(0.13, 0.17, 0.05, GOLD, 0, 0.43, 0.32);
      b.box(0.03, 0.06, 0.02, '#2b2422', 0, 0.42, 0.35);
    });
  });
  for (const [p, r, c] of [
    [[-0.3, H + 0.02, -0.34], [0.1, 0, 0.12], '#a8434a'],
    [[-0.08, H + 0.02, -0.42], [-0.05, 0, -0.14], '#3f7f80'],
    [[0.28, 0.02, -0.52], [0.06, 0, -0.1], '#3f7f80'],
    [[0.1, 0.1, 0.72], [PI / 2, 0, 1.1], '#a8434a'],
    [[0.72, 0.1, 0.86], [PI / 2, 0, 1.9], GOLD]
  ])
    club(b, p, r, c);
  b.post(0.55, H, -0.35, -0.25);
  b.solid(1, 0.72, 0.7, 0.62, -1, 0.16);
  tuftOf(b, -0.9, 0, -0.4, 12, 0.3);
};
const washing = b => {
  const X = 1.62,
    H = 2.05,
    y = x => H - 0.14 - 0.16 * (1 - (x / X) ** 2);
  for (const s of [-1, 1]) {
    trunk(b, [s * X, -0.15, 0], [s * (X + 0.08), H + 0.16, 0], 0.068, { stubs: 1, bend: 0.01 });
    wound(b, s * (X + 0.07), H - 0.12, 0, 0.08, 2);
    b.post(0.1, H, s * X, 0);
    tuftOf(b, s * X, 0, 0.1, 12, 0.3);
  }
  C(b, () =>
    b.tube(
      Array.from({ length: 9 }, (_, i) => [-X + (i * X) / 4, y(-X + (i * X) / 4), 0]),
      0.014,
      0.014,
      CORD,
      { per: 1 }
    )
  );
  for (const [x, w, h, c, d, k] of [
    [-1.08, 0.56, 0.74, '#d9883a', '#b9692a', 1],
    [-0.1, 1.0, 1.24, '#c9a13c', '#a37f2c', 2],
    [0.98, 0.58, 0.8, '#4f9a98', '#3a7674', 3]
  ]) {
    const f = (u, v) => [
      x + (u - 0.5) * w * (1 + 0.05 * v),
      y(x + (u - 0.5) * w) + 0.02 - v * h * (1 + 0.05 * sin(u * 5 + k)) - 0.035 * sin(u * PI * 3) ** 2 * (1 - v),
      0.05 * sin(u * 9 + k) * v + 0.06 * sin(v * 3 + k) * v
    ];
    piece(
      b,
      f,
      () => 0,
      u => 0.96 + 0.05 * fray(u * 3, k),
      b.far ? 4 : 8,
      b.far ? 3 : 7,
      (u, v) => (v > 0.88 || (k === 2 && floor(v * 7) === 2) ? d : c),
      { th: 0.01, sway: 0.1, under: d }
    );
    W(b, () => {
      for (const u of [0.06, 0.94])
        b.box(0.03, 0.12, 0.04, '#d0ab74', x + (u - 0.5) * w, y(x + (u - 0.5) * w) + 0.01, 0, [0, 0, 0.1]);
    });
  }
};
const stoneMask = (b, r, c, d) => {
  // a river stone with closed eyes and a crack
  made(b, MT.STONE, () => lump(b, r, c, 0, 0, 0, [0.74, 1.05, 0.34]));
  made(b, MT.PLAIN, () =>
    thrift(() => {
      for (const s of [-1, 1])
        b.tube(
          [
            [s * r * 0.16, r * 0.2, r * 0.32],
            [s * r * 0.32, r * 0.11, r * 0.31],
            [s * r * 0.48, r * 0.22, r * 0.25]
          ],
          r * 0.032,
          r * 0.032,
          d,
          { per: 1 }
        );
      b.tube(
        [
          [-r * 0.16, -r * 0.42, r * 0.3],
          [0, -r * 0.48, r * 0.31],
          [r * 0.18, -r * 0.4, r * 0.3]
        ],
        r * 0.032,
        r * 0.032,
        d,
        { per: 1 }
      );
      b.tube(
        [
          [r * 0.1, r * 0.98, r * 0.1],
          [-r * 0.04, r * 0.66, r * 0.27],
          [r * 0.08, r * 0.42, r * 0.33],
          [-r * 0.02, r * 0.1, r * 0.35]
        ],
        r * 0.018,
        r * 0.03,
        d,
        { per: 1 }
      );
      for (const s of [-1, 1]) lump(b, r * 0.1, '#e58aa8', s * r * 0.42, -r * 0.14, r * 0.27, [1, 0.8, 0.3]);
    })
  );
};
const leafMask = (b, r) => {
  made(b, MT.STONE, () => lump(b, r, '#dfe3ea', 0, 0, 0, [0.76, 1.05, 0.34]));
  for (let i = 0; i < 5; i++) {
    const t = (i - 2) * 0.62;
    b.strip(
      TILE.leaf,
      [
        [0, -r * 0.35, r * 0.38],
        [sin(t) * r * 0.3, -r * 0.35 + cos(t) * r * 0.4, r * 0.42],
        [sin(t) * r * 0.58, -r * 0.35 + cos(t) * r * 0.85, r * 0.3]
      ],
      [cos(t), -sin(t), 0],
      r * 0.3,
      '#8fa6c9',
      [0, 0, 1]
    );
  }
  made(b, MT.PLAIN, () => {
    for (const s of [-1, 1]) lump(b, r * 0.09, '#3f4f7a', s * r * 0.3, r * 0.12, r * 0.31, [1, 1.5, 0.4]);
  });
};
const maskRack = b => {
  const X = 1.12,
    H = 1.95;
  for (const s of [-1, 1]) {
    trunk(b, [s * X, -0.15, 0], [s * (X + 0.05), H + 0.32, 0.03 * s], 0.065, { stubs: 3, bend: 0.03 });
    b.post(0.1, H, s * X, 0);
    thrift(() => moss(b, s * X, 0.05, 0.02, 0.2, 0.17, 0));
    tuftOf(b, s * X + 0.08, 0, 0.1, 10, 0.26);
    for (const y of [0.52, H]) wound(b, s * X, y, 0, 0.07, 2);
  }
  trunk(b, [-X - 0.25, H - 0.02, 0.05], [X + 0.3, H + 0.05, 0.05], 0.05, { stubs: 2, bend: 0.02 });
  trunk(b, [-X - 0.15, 0.56, 0.05], [X + 0.18, 0.48, 0.05], 0.045, { stubs: 1, bend: 0.03 });
  C(b, () => {
    for (const [x, y] of [
      [-0.66, 1.66],
      [0.02, 1.55],
      [0.68, 1.68]
    ])
      b.beam([x, H, 0.06], [x, masks.on ? y - 0.14 : y, masks.on ? 0.2 : 0.1], 0.013, CORD, { seg: 5 });
  });
  on(b, [-0.66, 1.33, 0.12], [0, 0.1, 0.06], () => hangMask(b, 'skull', 0.72, () => skull(b, 0.3)));
  on(b, [0.02, 1.24, 0.12], [0, 0, -0.08], () =>
    hangMask(b, 'stone', 0.72, () => stoneMask(b, 0.31, '#d98aa8', '#7a3a58'))
  );
  const shield = () => {
    const f = [
      [-0.27, 0.4],
      [-0.1, 0.33],
      [0, 0.38],
      [0.1, 0.33],
      [0.27, 0.4],
      [0.28, 0],
      [0.18, -0.26],
      [0, -0.44],
      [-0.18, -0.26],
      [-0.28, 0]
    ];
    P(b, () => {
      plate(b, f, -0.03, 0.02, '#8fa09a');
      plate(
        b,
        f.map(([x, y]) => [x * 0.84, y * 0.84]),
        0,
        0.045,
        '#3f7a68'
      );
      for (const s of [-1, 1]) b.box(0.075, 0.58, 0.02, '#e3cf9a', 0, 0.02, 0.055, [0, 0, s * 0.62]);
    });
    M(b, () => lump(b, 0.06, GOLD, 0, 0.02, 0.07));
  };
  on(b, [0.68, 1.3, 0.12], [0, -0.08, 0.05], () => hangMask(b, 'crest', 0.72, shield));
};
const maskTotem = b => {
  const H = 3.1;
  trunk(b, [0, -0.2, 0], [0.05, H, 0], 0.125, { stubs: 2, bend: 0.01 });
  on(b, [0.04, 2.72, 0.14], [-0.06, 0, -0.08], () => hangMask(b, 'grin', 0.86, () => grin(b, 0.44)));
  W(b, () => b.beam([-0.66, 2.2, 0.1], [0.68, 1.98, 0.1], 0.045, '#8a5f38', { seg: 7 }));
  wound(b, 0.03, 2.09, 0, 0.12, 3);
  on(b, [0.02, 1.66, 0.14], [0, 0, 0.06], () => hangMask(b, 'leaf', 0.72, () => leafMask(b, 0.33)));
  on(b, [0, 0.95, 0.14], [0, 0, -0.07], () =>
    hangMask(b, 'stone', 0.68, () => stoneMask(b, 0.31, '#dd94ae', '#8a4566'))
  );
  for (const [x, y, l] of [
    [-0.58, 2.18, 0.7],
    [-0.46, 2.16, 0.5],
    [0.6, 2, 0.74]
  ])
    cloth(
      b,
      (u, v) => [x + (u - 0.5) * 0.09 * (1 + 0.5 * v), y + 0.03 - v * l, 0.16 + 0.05 * sin(v * 5 + x * 9)],
      1,
      b.far ? 2 : 5,
      '#d9883a',
      { th: 0.006, sway: 0.16 }
    );
  stones(b, 8, 0.33, 0.14);
  tuftOf(b, 0.3, 0, 0.25, 12, 0.3);
  b.post(0.3, H);
};
const scarecrow = b => {
  trunk(b, [0, -0.2, 0], [0, 1.9, 0], 0.07, { stubs: 1 });
  trunk(b, [-0.95, 1.62, 0.02], [0.95, 1.42, 0.02], 0.045, { stubs: 2, bend: 0.02 });
  on(b, [0.02, 1.98, 0.1], [-0.04, 0, 0.09], () => skull(b, 0.32));
  const coat = (u, v) => {
    const t = -u * TAU,
      r = 0.22 + 0.19 * v + 0.03 * sin(t * 5) * v;
    return [sin(t) * r * 1.1, 1.66 - v * 1.05, cos(t) * r * 0.72];
  };
  piece(
    b,
    (u, v) => coat(u, v),
    () => 0,
    u => 0.9 + 0.16 * fray(u * 5, 3),
    b.far ? 9 : 18,
    b.far ? 3 : 7,
    (u, v) => (v > 0.84 ? '#6d7a45' : abs(u - 0.5) < 0.03 ? '#6b4a66' : '#a07796'),
    { th: 0.014, sway: 0.04, under: '#6b4a66' }
  );
  for (const s of [-1, 1])
    piece(
      b,
      (u, v) => {
        const t = -u * TAU,
          r = 0.13 + 0.07 * v,
          x = s * (0.14 + v * 0.66);
        return [s > 0 ? x : x, 1.52 - 0.105 * x + cos(t * s) * r - 0.05 * v, 0.02 + sin(t * s) * r * 0.8];
      },
      () => 0,
      u => 0.88 + 0.16 * fray(u * 3, 2 + s),
      b.far ? 6 : 10,
      b.far ? 2 : 4,
      (u, v) => (v > 0.84 ? '#6d7a45' : '#a07796'),
      { th: 0.012, sway: 0.05, under: '#6b4a66' }
    );
  M(b, () => {
    for (const v of [0.24, 0.42, 0.6])
      b.cyl(0.032, 0.032, 0.02, GOLD, 0.06, 1.66 - v * 1.05, 0.72 * (0.22 + 0.19 * v) + 0.03, [PI / 2, 0, 0], {
        seg: 9
      });
  });
  if (!b.far) mend(b, coat, 0.1, 0.66, 0.1, 0.2, '#c9762c', 1, 2);
  // straw at the cuffs
  C(b, () => {
    for (const s of [-1, 1])
      for (let i = 0; i < 5; i++)
        b.beam(
          [s * 0.78, 1.42 - s * 0.085, 0.02],
          [s * 1.03, 1.42 - s * 0.1 + (i - 2) * 0.05, 0.02 + sin(i * 2) * 0.07],
          0.01,
          '#d3b25c',
          { flat: 1 }
        );
  });
  thrift(() => moss(b, 0.24, 1.66, 0.02, 0.16, 0.13, 0.22));
  stones(b, 7, 0.36, 0.16);
  b.post(0.32, 1.9);
};
const canes = b => {
  thrift(() => barrelOf(b, 0.4, 0.92, 0, 0.46, 0));
  W(b, () => b.cyl(0.3, 0.3, 0.02, '#2b211c', 0, 0.925, 0, [0, 0, 0], { seg: 12 }));
  const at = (x, z, a, t, f) => on(b, [x, 0.6, z], [t, 0, a], f);
  at(-0.16, 0.06, 0.2, 0.05, () =>
    W(b, () =>
      b.tube(
        [
          [0, 0, 0],
          [0, 0.95, 0],
          [-0.03, 1.12, 0],
          [-0.14, 1.19, 0],
          [-0.25, 1.1, 0],
          [-0.25, 0.98, 0]
        ],
        0.028,
        0.03,
        '#a87849',
        { per: 2 }
      )
    )
  );
  at(-0.03, -0.08, 0.04, -0.08, () => {
    W(b, () =>
      b.tube(
        [
          [0, 0, 0],
          [0.02, 0.6, 0],
          [0, 1.16, 0]
        ],
        0.026,
        0.026,
        '#7d5533',
        { per: 1 }
      )
    );
    on(b, [0, 1.32, 0.02], 0, () => thrift(() => skull(b, 0.13, { col: '#e9dfc6', dark: '#3b3230', rim: '#c9bd9f' })));
  });
  at(0.09, 0.07, -0.1, 0.08, () => {
    W(b, () =>
      b.tube(
        [
          [0, 0, 0],
          [0, 1.2, 0]
        ],
        0.022,
        0.022,
        '#5f4129',
        { per: 1 }
      )
    );
    P(b, () => {
      const n = b.far ? 12 : 26,
        q = Array.from({ length: n }, (_, i) => {
          const t = (i / (n - 1)) * TAU * 2.6;
          return [cos(t) * 0.05, 0.35 + (i / (n - 1)) * 1.0, sin(t) * 0.05];
        });
      q.push([0.02, 1.42, 0.07], [0.02, 1.42, 0.15]);
      b.tube(q, 0.018, 0.03, '#3f8a4f', { per: 1 });
      lump(b, 0.05, '#4f9f5c', 0.02, 1.42, 0.18, [0.9, 0.7, 1.3]);
      for (const s of [-1, 1]) lump(b, 0.012, '#e0b23c', 0.02 + s * 0.03, 1.45, 0.2);
    });
  });
  at(0.18, -0.05, -0.24, -0.05, () => {
    W(b, () =>
      b.tube(
        [
          [0, 0, 0],
          [-0.02, 0.5, 0],
          [0, 1.02, 0]
        ],
        0.026,
        0.026,
        '#9a6f45',
        { per: 1 }
      )
    );
    W(b, () => {
      lump(b, 0.09, '#b98a5c', 0, 1.1, 0.01, [1.1, 0.9, 0.8]);
      for (const s of [-1, 1]) {
        b.beam([s * 0.06, 1.14, 0], [s * 0.085, 1.25, 0], 0.035, '#b98a5c', { r2: 0.004, seg: 5 });
        lump(b, 0.016, '#2b211c', s * 0.035, 1.115, 0.07);
      }
      lump(b, 0.012, '#d9708a', 0, 1.085, 0.085);
    });
  });
  thrift(() => moss(b, 0.24, 0.1, 0.28, 0.24, 0.16, 0));
  tuftOf(b, -0.35, 0, 0.25, 10, 0.26);
  b.post(0.42, 0.95);
};
const flag = b => {
  trunk(b, [0, -0.2, 0], [0.09, 2.95, 0], 0.07, { stubs: 2, bend: 0.03 });
  wound(b, 0.07, 2.66, 0, 0.075, 2);
  wound(b, 0.06, 1.98, 0, 0.075, 2);
  const f = (u, v) => [0.1 + u * 1.5, 2.78 - v * (0.84 - 0.1 * u) - 0.16 * u * u, 0.13 * sin(u * 4.4 + v * 0.5) * u];
  piece(
    b,
    (u, v) => f(v, u),
    u => 0 * u,
    u => 0.86 + 0.16 * fray(u * 2, 2) + (u > 0.3 && u < 0.5 ? -0.12 : 0),
    b.far ? 4 : 8,
    b.far ? 5 : 12,
    (u, v) => (v > 0.78 ? '#84508a' : '#aa6cab'),
    { th: 0.012, sway: 0.12, under: '#aa6cab' }
  );
  // written on both sides, as anybody would
  thrift(() =>
    C(b, () => {
      for (const s of [1, -1])
        'JESTER'.split('').forEach((q, i) => {
          const u = s > 0 ? 0.06 + i * 0.118 + (i > 1 ? 0.06 : 0) : 0.78 - i * 0.118 - (i > 1 ? 0.06 : 0),
            p = f(u, 0.66 + 0.05 * sin(i * 2.4));
          on(
            b,
            [p[0], p[1], p[2] + s * 0.016],
            [0, (s > 0 ? 0 : PI) - 0.13 * 4.4 * cos(u * 4.4) * 0.45 * u, -s * 0.2 * u],
            () => word(b, q, 0, 0, 0.27, 0.016, '#2b2034', 0.012)
          );
        });
    })
  );
  stones(b, 8, 0.27, 0.13);
  thrift(() => moss(b, 0.05, 0.1, 0.1, 0.2, 0.17, 0));
  b.post(0.16, 2.9);
};
const mushroom = b => {
  made(b, MT.BARK, () =>
    b.tube(
      [
        [0, -0.1, 0],
        [-0.07, 0.55, 0.02],
        [0.07, 1.05, 0],
        [0.03, 1.6, 0],
        [0.08, 2.15, 0]
      ],
      0.13,
      0.09,
      '#b99a78',
      { per: 3 }
    )
  );
  on(b, [0.08, 2.08, 0], [0.05, 0, -0.07], () => {
    const cap = (u, v) => {
      const t = u * TAU,
        r = 0.98 * v * (1 + 0.03 * sin(t * 3 + 1));
      return [sin(t) * r, 0.5 * (1 - v ** 2.3) + 0.03 * sin(t * 2), cos(t) * r];
    };
    made(b, MT.PLAIN, () => {
      cloth(
        b,
        (u, v) => cap(u, 0.01 + v * 0.99),
        b.far ? 12 : 26,
        b.far ? 4 : 8,
        (u, v) => (v > 0.9 ? '#c95a86' : '#dd6f98'),
        { th: 0.02, under: '#a8587a' }
      );
      // gills
      for (let i = 0; i < (b.far ? 0 : 26); i++) {
        const t = (i / 26) * TAU;
        b.box(0.84, 0.05, 0.012, '#c98aa2', sin(t) * 0.5, -0.02, cos(t) * 0.5, [0, t - PI / 2, 0.03]);
      }
      b.cyl(0.94, 0.14, 0.14, '#b0688a', 0, -0.03, 0, [0, 0, 0], { seg: 20 });
      // spots that follow the cap
      for (let i = 0; i < 20; i++) {
        const u = (i * 0.5698 + 0.1) % 1,
          v = i ? 0.28 + 0.6 * ((i * 0.7548) % 1) ** 0.7 : 0.02,
          p = cap(u, v),
          q = cap(u, v + 0.04),
          s = 0.05 + 0.075 * ((i * 0.77) % 1);
        lump(b, s, '#f3dce0', p[0], p[1] + 0.006, p[2], [1, 0.34 + min(0.5, (p[1] - q[1]) * 7), 1]);
      }
    });
  });
  stones(b, 7, 0.34, 0.15);
  thrift(() => moss(b, 0.16, 0.14, 0.12, 0.2, 0.17, 0.1));
  thrift(() => moss(b, 0.08, 1.12, 0.05, 0.1, 0.09, 0.14));
  tuftOf(b, -0.3, 0, 0.3, 10, 0.24);
  b.post(0.2, 2);
};
const planter = b => {
  const X = 1.22,
    Z = 0.62,
    H = 0.6;
  W(b, () => {
    for (const s of [-1, 1])
      for (let i = 0; i < 3; i++) {
        b.box(X * 2 + rr(b, 0, 0.05), 0.19, 0.06, pick(b, OAK), 0, 0.1 + i * 0.2, s * Z, [0, 0, rr(b, -0.008, 0.008)], {
          vary: 0.08
        });
        b.box(0.06, 0.19, Z * 2 - 0.04, pick(b, OAK), s * (X - 0.02), 0.1 + i * 0.2, 0, [0, 0, 0], { vary: 0.08 });
      }
    for (const s of [-1, 1])
      for (const q of [-1, 1]) b.box(0.1, H + 0.08, 0.1, '#6b4629', s * (X - 0.08), H / 2, q * (Z - 0.07));
  });
  made(b, MT.MOSS, () => lump(b, 1, '#4a3526', 0, H - 0.16, 0, [X * 0.97, 0.17, Z * 0.95]));
  // one kind of green in every corner
  const leafy = (x, z, n, l, c, up) => {
    for (let i = 0; i < n; i++) {
      const t = i * 2.4 + x * 5,
        r = l * (0.75 + 0.25 * sin(i * 3)),
        h = up * (0.7 + 0.3 * cos(i * 1.7));
      b.strip(
        TILE.leaf,
        [
          [x, H - 0.08, z],
          [x + cos(t) * r * 0.45, H + h * 0.75, z + sin(t) * r * 0.45],
          [x + cos(t) * r, H + h, z + sin(t) * r]
        ],
        [-sin(t), 0, cos(t)],
        l * 0.62,
        c[i % c.length],
        [0, 1, 0],
        { sway: 0.06 }
      );
    }
  };
  leafy(-0.9, 0.1, 9, 0.38, ['#5f8a45', '#4f7a3f'], 0.36);
  leafy(-0.42, -0.2, 9, 0.34, ['#7fa04a', '#6f9444'], 0.5);
  leafy(-0.35, 0.3, 7, 0.26, ['#8ab05a', '#5f8a45'], 0.22);
  leafy(0.12, 0.08, 8, 0.3, ['#9a5a6a', '#7f9a4a'], 0.42);
  leafy(-0.72, -0.3, 8, 0.3, ['#6f9444', '#8ab05a'], 0.4);
  leafy(0.72, 0.22, 7, 0.24, ['#7fa04a', '#9a5a6a'], 0.3);
  leafy(-0.05, 0.36, 7, 0.24, ['#8ab05a', '#6f9444'], 0.26);
  tuftOf(b, 0.5, H - 0.08, -0.2, 21, 0.7, ['#6f8f45', '#5f7d3d'], { r: 0.14 });
  tuftOf(b, 0.92, H - 0.08, -0.05, 21, 0.62, ['#7d9148', '#657d3d'], { r: 0.13 });
  made(b, MT.STONE, () => {
    for (const [x, z, s] of [
      [0.48, 0.3, 0.085],
      [0.76, 0.38, 0.065],
      [0.98, 0.3, 0.075]
    ]) {
      lump(b, s, '#ecd3bb', x, H + 0.02, z, [1.1, 0.7, 1]);
      if (!b.far)
        for (let i = -1; i < 2; i++)
          b.beam([x, H + 0.02, z + s * 0.8], [x + i * s * 0.6, H + 0.06, z - s * 0.4], 0.01, '#d09a86', { flat: 1 });
    }
  });
  // what grows here, for those who can read it
  W(b, () => {
    b.box(0.03, 0.42, 0.03, '#a87849', 0.24, H + 0.14, 0.44, [0, 0, 0.08]);
    b.box(0.26, 0.17, 0.02, '#d8bd8c', 0.22, H + 0.36, 0.46, [0, 0, 0.08]);
    lump(b, 0.045, '#c9762c', 0.22, H + 0.36, 0.475, [0.7, 1.2, 0.3]);
  });
  tuftOf(b, -X, 0, Z, 12, 0.3);
  tuftOf(b, X, 0, Z - 0.1, 12, 0.26);
  thrift(() => moss(b, X - 0.15, H + 0.06, Z - 0.02, 0.2, 0.08, 0.16));
  b.solid(X * 2, H, Z * 2, 0, -1);
};
const logEnd = (b, x, y, z, r, l) =>
  on(b, [x, y, z], [PI / 2, 0, 0], () => {
    B(b, () => b.cyl(r, r * 1.03, l, '#6f4d31', 0, 0, 0, [0, 0, 0], { seg: 12, vary: 0.08 }));
    W(b, () => {
      for (const s of [-1, 1]) {
        b.cyl(r * 0.9, r * 0.9, 0.02, '#c9a06a', 0, (s * l) / 2, 0, [0, 0, 0], { seg: 12 });
        b.cyl(r * 0.5, r * 0.5, 0.026, '#b58a55', 0, (s * l) / 2, 0, [0, 0, 0], { seg: 10 });
      }
    });
  });
const logBench = b => {
  for (const s of [-1, 1]) {
    logEnd(b, s * 0.78, 0.2, 0.08, 0.21, 0.92);
    B(b, () => b.beam([s * 0.8, -0.1, -0.44], [s * 0.82, 1.2, -0.56], 0.085, '#6f4d31', { seg: 9 }));
  }
  W(b, () => {
    for (let i = 0; i < 3; i++)
      b.box(
        2.12 + rr(b, -0.04, 0.08),
        0.075,
        0.235,
        GREY[i],
        rr(b, -0.03, 0.03),
        0.455,
        -0.16 + i * 0.25,
        [0, 0, rr(b, -0.006, 0.006)],
        { vary: 0.08 }
      );
    for (let i = 0; i < 2; i++)
      b.box(
        2.08 + rr(b, -0.05, 0.1),
        0.2,
        0.06,
        GREY[i + 1],
        0,
        0.77 + i * 0.25,
        -0.42 - i * 0.02,
        [-0.09, 0, i ? 0.012 : -0.008],
        { vary: 0.08 }
      );
  });
  // something knitted stays warm here
  cloth(
    b,
    (u, v) => {
      const q = v * 1.5;
      return [
        0.42 + (u - 0.5) * 0.5,
        q < 0.55 ? 1.12 - q * 1.02 : 0.515 - max(0, q - 1.28) * 1.3,
        q < 0.55 ? -0.35 + 0.015 * sin(u * 9) : -0.34 + min(0.86, (q - 0.55) * 1.15)
      ];
    },
    b.far ? 3 : 5,
    b.far ? 6 : 13,
    (u, v) => ['#a8434a', CREAM, '#c9962c', '#3f7f80'][floor(v * 9) % 4],
    { th: 0.02 }
  );
  thrift(() => moss(b, -0.85, 1.14, -0.45, 0.2, 0.08, 0.16));
  tuftOf(b, -0.95, 0, 0.3, 12, 0.3);
  tuftOf(b, 0.95, 0, -0.35, 12, 0.34);
  b.solid(2.1, 0.5, 0.8, 0, -1, 0.05);
  b.solid(2.1, 1.15, 0.14, 0, -1, -0.45);
};
const smileSeat = b => {
  const X = 0.62,
    Z = 0.5;
  for (const s of [-1, 1]) {
    trunk(b, [s * X, -0.1, -Z], [s * (X + 0.06), s < 0 ? 2.1 : 1.72, -Z - 0.2], 0.055, { stubs: 1, bend: 0.03 });
    trunk(b, [s * X, -0.1, Z], [s * X, 0.72, Z], 0.05, { stubs: 0 });
    for (const [y, z] of [
      [0.46, Z],
      [0.46, -Z - 0.03],
      [1.42, -Z - 0.14]
    ])
      wound(b, s * X, y, z, 0.055, 2);
  }
  B(b, () => {
    for (const z of [-Z - 0.04, Z + 0.02])
      b.beam([-X - 0.2, 0.42, z], [X + 0.18, 0.44, z], 0.042, '#6f4d31', { seg: 7 });
    for (const s of [-1, 1]) {
      b.beam([s * X, 0.4, -Z - 0.2], [s * X, 0.41, Z + 0.18], 0.04, '#7d5a3a', { seg: 7 });
      b.beam([s * X, 0.7, -Z - 0.16], [s * X, 0.69, Z + 0.16], 0.038, '#7d5a3a', { seg: 7 });
    }
    b.beam([-X - 0.14, 1.45, -Z - 0.13], [X + 0.16, 1.41, -Z - 0.13], 0.038, '#6f4d31', { seg: 7 });
  });
  W(b, () => {
    for (let i = 0; i < 4; i++)
      b.box(
        1.34 + rr(b, -0.05, 0.1),
        0.055,
        0.22,
        pick(b, GREY),
        0,
        0.5,
        -0.36 + i * 0.245,
        [0, rr(b, -0.02, 0.02), 0],
        { vary: 0.08 }
      );
  });
  const f = (u, v) => {
    const x = (u - 0.5) * 2,
      y = (v - 0.5) * 2;
    return [
      x * 0.52 * (1 - 0.13 * (1 - y * y)),
      1.04 - y * 0.4 * (1 - 0.12 * (1 - x * x)),
      -Z - 0.06 - 0.1 * (0.5 - v) - 0.05 * (1 - x * x) * (1 - y * y)
    ];
  };
  cloth(
    b,
    (u, v) => f(1 - u, v),
    b.far ? 4 : 8,
    b.far ? 4 : 8,
    (u, v) => (abs(u - 0.5) > 0.44 || abs(v - 0.5) > 0.44 ? '#c2ad80' : '#e6d6ae'),
    { th: 0.012, under: '#e6d6ae' }
  );
  C(b, () => {
    for (const [u, v, x, y] of [
      [0, 0, -1, 1.44],
      [1, 0, 1, 1.42],
      [0, 1, -1, 0.56],
      [1, 1, 1, 0.56]
    ]) {
      const p = f(u, v);
      b.beam(p, [x * (X + 0.01), y, -Z - 0.1], 0.013, CORD, { seg: 5 });
    }
  });
  made(b, MT.PLAIN, () => {
    const c = '#9c49ac',
      q = (x, y) => {
        const p = f(0.5 + x, 0.5 - y);
        return [p[0], p[1], p[2] + 0.018];
      },
      ring = (n, a0, a1, r, k = 1) =>
        Array.from({ length: n }, (_, i) =>
          q(cos(a0 + ((a1 - a0) * i) / (n - 1)) * r, sin(a0 + ((a1 - a0) * i) / (n - 1)) * r * 1.25 * k)
        );
    b.tube(ring(b.far ? 11 : 19, 0, TAU, 0.27), 0.02, 0.02, c, { per: 1 });
    b.tube(ring(7, PI * 1.15, PI * 1.85, 0.16), 0.018, 0.018, c, { per: 1 });
    for (const s of [-1, 1]) lump(b, 0.03, c, ...q(s * 0.09, 0.09), [0.8, 1.5, 0.4]);
    // the paint ran
    for (const [x, l] of [
      [-0.12, 0.12],
      [0.03, 0.17],
      [0.17, 0.09]
    ])
      b.beam(q(x, -0.3 * (1 - x * x * 5)), q(x, -0.3 * (1 - x * x * 5) - l), 0.013, c, { r2: 0.018, seg: 5 });
  });
  tuftOf(b, X, 0, Z, 12, 0.28);
  tuftOf(b, -X - 0.1, 0, -Z, 12, 0.34);
  b.solid(1.36, 0.52, 1, 0, -1);
  b.solid(1.3, 1.45, 0.14, 0, -1, -Z - 0.1);
};
// five ducks in a row: two rusty, three still proud
const duckRail = b => {
  const X = 1.72,
    y = x => 0.86 - x * 0.1;
  W(b, () => {
    b.beam([-X - 0.14, y(-X), 0], [X + 0.14, y(X), 0], 0.05, '#7a5233', { seg: 8 });
    for (const x of [-1.15, 1.2]) b.beam([x, -0.1, 0], [x, y(x), 0], 0.055, '#6b4629', { seg: 8 });
  });
  for (let i = 0; i < 5; i++) {
    const x = -1.5 + i * 0.75,
      c = i < 2 ? '#b5683a' : '#e9e2cf',
      d = i < 2 ? '#8a4a2a' : '#b9b09a',
      a = [0.04, -0.06, 0.34, 0.0, -0.04][i];
    M(b, () => b.beam([x, y(x), 0], [x, y(x) + 0.16, 0], 0.016, '#4c4844', { seg: 5 }));
    on(b, [x, y(x) + 0.1, 0], [0, 0, a], () =>
      P(b, () => {
        lump(b, 0.17, c, 0, 0.16, 0, [1.35, 0.9, 0.62]);
        b.beam([0.13, 0.2, 0], [0.19, 0.4, 0], 0.07, c, { r2: 0.05, seg: 7 });
        lump(b, 0.1, c, 0.2, 0.43, 0, [1, 0.95, 0.85]);
        b.beam([-0.16, 0.2, 0], [-0.32, 0.31, 0], 0.07, c, { r2: 0.012, seg: 6 });
        lump(b, 0.045, '#d9883a', 0.32, 0.41, 0, [1.4, 0.5, 0.9]);
        for (const s of [-1, 1]) {
          lump(b, 0.1, d, -0.03, 0.18, s * 0.075, [1.25, 0.66, 0.5]);
          lump(b, 0.016, '#2b211c', 0.235, 0.46, s * 0.078);
        }
      })
    );
  }
  for (const x of [-1.15, 1.2]) {
    tuftOf(b, x, 0, 0.05, 14, 0.3);
    b.post(0.09, 0.8, x, 0);
  }
  b.rail([-X, 0, 0], [X, 0, 0], 0.9);
};
// patchwork stretched between three posts, against the wind or against looks
const screen = b => {
  const X = 2.2,
    H = 2.05,
    COL = ['#a8434a', '#d9a03c', '#d8c49a', '#9fb0ad', '#c9762c'];
  for (const x of [-X, 0, X]) {
    trunk(b, [x, -0.15, 0], [x + 0.03, H + 0.2, 0], 0.08, { stubs: 1, bend: 0.01 });
    for (const y of [0.42, H - 0.12]) wound(b, x + 0.02, y, 0, 0.09, 2);
    b.post(0.12, H, x, 0);
    tuftOf(b, x + 0.1, 0, 0.1, 12, 0.32);
  }
  for (const s of [-1, 1]) {
    const f = (u, v) => [
      (s * X) / 2 + (u - 0.5) * (X - 0.14),
      H - 0.06 - 0.12 * sin(PI * u) - v * (1.56 - 0.16 * sin(PI * u)),
      0.07 * sin(u * PI) * sin(v * 4 + s) + 0.02 * sin(u * 16)
    ];
    cloth(
      b,
      (u, v) => f(1 - u, v),
      b.far ? 6 : 12,
      b.far ? 4 : 8,
      (u, v) => COL[(floor(u * 3 + (v > 0.5 ? 0.5 : 0)) * 2 + floor(v * 2) * 3 + (s > 0 ? 1 : 0)) % 5],
      { th: 0.012, sway: 0.03 }
    );
    if (!b.far) {
      mend(b, f, 0.5 + s * 0.16, 0.62, 0.22, 0.2, s > 0 ? '#4f8a8a' : '#7a5a9a', -1, 2 + s);
      C(b, () => {
        for (let i = 0; i < 9; i++) {
          const p = f(0.06 + i * 0.11, 0.5),
            q = f(0.06 + i * 0.11 + 0.012, 0.5);
          b.beam([p[0], p[1] - 0.05, p[2] + 0.02], [q[0], q[1] + 0.05, q[2] + 0.02], 0.013, '#5b4a40', { flat: 1 });
        }
      });
    }
    b.rail([0, 0, 0], [s * X, 0, 0], 1.9);
  }
};
export const ODDS = {
  'jest-boat-swing': boatSwing,
  'jest-lone-horse': loneHorse,
  'jest-dice-sign': diceSign,
  'jest-juggler': juggler,
  'jest-washing': washing,
  'jest-mask-rack': maskRack,
  'jest-mask-totem': maskTotem,
  'jest-scarecrow': scarecrow,
  'jest-canes': canes,
  'jest-flag': flag,
  'jest-mushroom': mushroom,
  'jest-planter': planter,
  'jest-log-bench': logBench,
  'jest-smile-seat': smileSeat,
  'jest-duck-rail': duckRail,
  'jest-screen': screen
};
