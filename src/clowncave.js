// The Clown Cavern, home of Jester Juice: a mossy rock with a face painted over its mouth, so that you walk in between the teeth. Inside a puddle of something pink, and a drip that keeps time.
import { paced } from './jestkit.js';
import { Ring, small } from './look.js';
import { frondFern, tuftOf } from './kit.js';
import { ell, cap, sculpted, hue, blend, sm, fleck } from './sculpt.js';
import { Fine, stand, skinOf, onto, sticking, stroking, oval, ease } from './jestfolk.js';
const ROCK = '#8a8894',
  RED = '#d2303c',
  WHITE = '#e6dfcc',
  BLUE = '#2f6fb8',
  DARK = '#231c26',
  GOLD = '#e0a62e',
  BEAT = 1.5; // seconds from drop to drop
// the mouth, as an arch seen from the front
const MX = 1.5,
  MY = 0.5,
  MH = 1.8;
const arch = (x, y) => (Math.hypot(x / MX, (y - MY) / MH) - 1) * 1.45;
const shapes = () => [
  ell([0, 0.5, -0.5], [4.25, 3.3, 3.25], ROCK, 0.4),
  ell([0.1, 2.1, 0.15], [3.2, 2.45, 2.65], ROCK, 0.5),
  ell([-2.9, 0.3, 1.2], [1.35, 1.5, 1.5], ROCK, 0.35),
  ell([2.95, 0.2, 1.1], [1.45, 1.35, 1.6], ROCK, 0.35),
  // boulders that came down on the right, and one behind
  ell([4.0, 0.15, 2.3], [0.72, 0.65, 0.62], '#7d7f8c', 0.12),
  ell([3.15, 0.1, 3.1], [0.55, 0.5, 0.5], '#93909a', 0.1),
  ell([-3.9, 0.1, 2.4], [0.6, 0.5, 0.6], '#84828e', 0.12),
  // the brow over the eyes
  ell([0, 3.75, 1.6], [2.2, 0.42, 0.9], ROCK, 0.5),
  { col: ROCK, k: 0.16, cut: 1, f: (x, y, z) => Math.max(arch(x, y), -1.2 - z) },
  ell([0, 0.6, -0.95], [2.05, 2.0, 2.05], ROCK, 0.25, { cut: 1 })
];
const bump = (x, y, z) =>
  0.055 * fleck(x * 0.95, y * 0.95, z * 0.95) +
  0.014 * Math.sin(y * 7 + 1.6 * Math.sin(x * 1.7) + 1.2 * Math.sin(z * 1.9));
// a spiral as points
const curl = (x, y, r, n, t = 0, d = 1) =>
  Array.from({ length: 30 }, (_, i) => [
    x + d * Math.cos(t + (i / 29) * n * 6.283) * r * (0.06 + (0.94 * i) / 29),
    y + Math.sin(t + (i / 29) * n * 6.283) * r * (0.06 + (0.94 * i) / 29)
  ]);
const diamond = (w, h) => a => 1 / (Math.abs(Math.cos(a)) / w + Math.abs(Math.sin(a)) / h);
function* cavernSteps(X, pos) {
  const S = stand(X, pos),
    b = new Fine(9580),
    A = shapes(),
    rock = skinOf(A, bump);
  yield* sculpted(b, A, small ? 0.18 : 0.122, {
    box: [-4.75, -0.12, -4.1, 4.95, 4.85, 3.95],
    mt: 3,
    safe: 7,
    grain: 1,
    bump,
    paint: (p, n, c) => {
      const [x, y, z] = p,
        k = fleck(x * 1.3 + 4, y * 1.3, z * 1.3),
        inside =
          z < 2.4 &&
          (z < -0.1 || arch(x, y) < 0.35) &&
          Math.hypot(x / 2.7, (y - 0.6) / 2.6, (z + 0.95) / (z < -0.95 ? 2.55 : 3.2)) < 1;
      // bands of other stone
      blend(c, hue('#a89a94'), 0.55 * sm(0.3, 0.9, Math.sin(y * 3.1 + 0.8 * Math.sin(x * 1.1) + 0.6 * z)));
      blend(c, hue('#5c5a70'), 0.5 * sm(0.5, 1.1, k));
      if (inside) {
        // painted long ago: purple below, night blue above
        blend(c, hue('#54407e'), 0.75);
        blend(c, hue('#1f3a66'), 0.7 * sm(1.2, 2.3, y));
      } else {
        const m =
          sm(0.25, 0.75, n.y + 0.28 * k + 0.1 * (y - 2.5) * (y > 2.5 ? 1 : 0)) *
          (z > 1.2 && y > 2.3 && y < 3.9 && Math.abs(x) < 1.9 ? 0.25 : 1);
        blend(c, hue('#5f7f2e'), 0.95 * m);
        blend(c, hue('#9ab548'), 0.6 * m * sm(0.35, 1, fleck(x * 3.2, y * 3.2, z * 3.2)));
        blend(c, hue('#48622a'), 0.7 * sm(0.55, 0.05, y + 0.25 * k));
      }
    }
  });
  const front = onto(rock, [0, 0, 4.6], [0, 0, -1]);
  const paint = (on, R, col, at, o = {}) =>
    sticking(b, on, R, col, { at, lift: 0.012, th: 0.004, nu: small ? 24 : 42, nv: small ? 5 : 9, vary: 0.03, ...o });
  const line = (on, P, w, col, o = {}) =>
    stroking(b, on, P, w, col, { lift: 0.02, th: 0.005, n: small ? 24 : 46, ...o });
  b.mt = 1;
  // ---- the big face. The lips go round the whole mouth
  const lip = (r, t0 = 0, t1 = 1) =>
    Array.from({ length: 34 }, (_, i) => {
      const a = -0.02 + (t0 + (t1 - t0) * (i / 33)) * (Math.PI + 0.04);
      return [Math.cos(a) * (MX + r), Math.max(0.1, MY + Math.sin(a) * (MH + r))];
    });
  const ends = (r, P) => [
    [MX + r + 0.02, 0.04],
    [MX + r + 0.03, 0.26],
    ...P,
    [-MX - r - 0.03, 0.26],
    [-MX - r - 0.02, 0.04]
  ];
  yield* line(front, ends(0.37, lip(0.37)), 0.46, WHITE, {
    even: 1,
    n: small ? 50 : 96,
    m: small ? 4 : 7,
    lift: 0.014
  });
  yield* line(front, ends(0.34, lip(0.34)), 0.28, RED, { even: 1, n: small ? 50 : 96, m: small ? 4 : 6, lift: 0.034 });
  yield* line(front, lip(0.38, 0.3, 0.62), 0.045, '#f08a84', { lift: 0.046 });
  // cheeks where the smile ends
  for (const s of [-1, 1])
    yield* line(
      front,
      [
        [s * 1.8, 0.5],
        [s * 2.14, 0.66],
        [s * 2.34, 1.02],
        [s * 2.3, 1.32]
      ],
      0.2,
      RED,
      { lift: 0.034 }
    );
  yield;
  // eyes: white, a blue diamond through each, looking down at whoever comes
  for (const s of [-1, 1]) {
    const x = s * 0.93,
      y = 3.17;
    yield* paint(front, a => oval(0.5, 0.52)(a), DARK, [x, y], { lift: 0.022 });
    yield* paint(front, a => oval(0.455, 0.475)(a), WHITE, [x, y], { lift: 0.036 });
    yield* paint(front, a => oval(0.235, 0.25)(a), s > 0 ? BLUE : '#2f9a6a', [x - s * 0.07, y - 0.1], { lift: 0.044 });
    yield* paint(front, a => oval(0.13, 0.145)(a), DARK, [x - s * 0.08, y - 0.12], { lift: 0.052 });
    yield* paint(front, a => oval(0.05, 0.055)(a), '#ffffff', [x - s * 0.02, y - 0.02], { lift: 0.06, nu: 16, nv: 3 });
    yield* line(
      front,
      [
        [x - s * 0.5, y + 0.52],
        [x + s * 0.02, y + 0.84],
        [x + s * 0.52, y + 0.5]
      ],
      0.13,
      DARK,
      { lift: 0.034 }
    );
    yield;
  }
  // the nose: a round stone, red and shiny where hands have been
  const nz = front(0, 2.68)[2];
  yield* sculpted(b, [ell([0, 2.68, nz + 0.1], [0.37, 0.35, 0.36], RED, 0.05)], small ? 0.06 : 0.035, {
    box: [-0.45, 2.25, nz - 0.3, 0.45, 3.1, nz + 0.55],
    mt: 1.15,
    safe: 7,
    grain: 0.3,
    bump: (x, y, z) => 0.006 * fleck(x * 4, y * 4, z * 4),
    paint: (p, n, c) => {
      blend(c, hue('#f2736c'), 0.55 * sm(0.45, 0.95, n.y * 0.7 + n.z * 0.4 - n.x * 0.3));
      blend(c, hue('#8a1f30'), 0.5 * sm(0.0, -0.8, n.y));
    }
  });
  // red curls for hair
  for (const s of [-1, 1])
    for (const [x, y, r, t] of [
      [1.86, 3.2, 0.3, 0.3],
      [2.2, 2.75, 0.3, 1.4],
      [2.28, 2.2, 0.25, 2.6],
      [1.75, 3.72, 0.25, 5.4]
    ])
      yield* line(front, curl(s * x, y, r, 1.6, t, s), 0.12, RED, { lift: 0.018 });
  yield;
  // teeth: bits of pale stone hanging under the lip, none alike
  for (const [a, h] of [
    [1.15, 0.26],
    [1.42, 0.35],
    [1.78, 0.29],
    [2.06, 0.22]
  ]) {
    const x = Math.cos(a) * (MX + 0.02),
      y = MY + Math.sin(a) * (MH + 0.02),
      z = front(Math.cos(a) * (MX + 0.2), MY + Math.sin(a) * (MH + 0.2))[2] - 0.34;
    yield* sculpted(b, [cap([x, y + 0.16, z], [x, y - h * 0.55, z + 0.02], 0.155, 0.1, WHITE, 0.03)], 0.035, {
      box: [x - 0.24, y - h - 0.12, z - 0.24, x + 0.24, y + 0.4, z + 0.24],
      mt: 3,
      safe: 7,
      grain: 0.7,
      paint: (p, n, c) => blend(c, hue('#a8946a'), 0.55 * sm(y - 0.02, y + 0.16, p[1]))
    });
    yield;
  }
  // ---- the two small faces, one each side, as somebody first painted them
  for (const s of [-1, 1]) {
    b.mt = 7;
    const on = onto(rock, [s * 3.75, 1.42, 4.1], [-s * 0.42, 0.04, -1]);
    for (const [q, x, y, r] of [
      [0, -0.42, 0.22, 0.2],
      [1, 0.42, 0.22, 0.2],
      [2, -0.47, -0.02, 0.16],
      [3, 0.47, -0.02, 0.16]
    ])
      yield* line(on, curl(x, y, r, 1.3, q * 1.3, q % 2 ? 1 : -1), 0.09, RED, { lift: 0.012 });
    yield* paint(on, a => oval(0.4, 0.44)(a) * (1 + 0.015 * Math.sin(a * 5 + s)), WHITE, [0, 0], { lift: 0.026 });
    for (const e of [-1, 1]) {
      yield* paint(on, diamond(0.1, 0.19), BLUE, [e * 0.16, 0.1], { lift: 0.034, nv: 6 });
      yield* paint(on, oval(0.045, 0.055), DARK, [e * 0.16, 0.1], { lift: 0.042, nu: 18, nv: 3 });
    }
    yield* paint(on, oval(0.085, 0.08), RED, [0, -0.045], { lift: 0.04, nu: 24, nv: 4 });
    yield* line(
      on,
      [
        [-0.24, -0.14],
        [-0.13, -0.25],
        [0, -0.285],
        [0.13, -0.25],
        [0.24, -0.14]
      ],
      0.085,
      RED,
      { lift: 0.036 }
    );
    // spirals round the corner
    const side = onto(rock, [s * 5.4, 1.75, -0.2], [-1 * s, -0.05, -0.12]);
    yield* line(side, curl(0, 0, 0.55, 2.6, 1, s), 0.12, RED, { lift: 0.018, n: small ? 40 : 80 });
    yield* line(side, curl(1.1 * s, -0.55, 0.32, 2.1, 2, -s), 0.1, GOLD, { lift: 0.018, n: small ? 30 : 60 });
  }
  yield;
  // ---- inside: stars and hands on the walls, glowing a little
  const wall = (x, y, dx, dy, dz) => onto((px, py, pz) => rock(px, py, pz), [x, y, -0.9], [dx, dy, dz]);
  const hand = function* (on, x, y, k, c) {
    yield* paint(on, oval(0.075 * k, 0.085 * k), c, [x, y], { nu: 18, nv: 3, glow: 0.5 });
    for (let f = 0; f < 4; f++)
      yield* line(
        on,
        [
          [x + (f - 1.5) * 0.036 * k, y + 0.06 * k],
          [x + (f - 1.5) * 0.05 * k, y + (0.17 + 0.02 * (f % 3)) * k]
        ],
        0.042 * k,
        c,
        { n: 8, glow: 0.5, even: 1 }
      );
    yield* line(
      on,
      [
        [x - 0.06 * k, y - 0.01],
        [x - 0.13 * k, y + 0.06 * k]
      ],
      0.042 * k,
      c,
      { n: 8, even: 1 }
    );
  };
  b.mt = 1;
  const back = wall(0, 1.1, 0, 0.1, -1),
    lf = wall(0, 1.1, -1, 0.1, -0.2),
    rt = wall(0, 1.1, 1, 0.1, -0.2);
  yield* paint(back, a => 0.42 + 0.008 * Math.sin(a * 5), GOLD, [0, 0.35], { glow: 0.45 });
  for (let i = 0; i < 9; i++)
    yield* line(
      back,
      [
        [Math.cos(i * 0.698) * 0.5, 0.35 + Math.sin(i * 0.698) * 0.5],
        [Math.cos(i * 0.698 + 0.12) * 0.72, 0.35 + Math.sin(i * 0.698 + 0.12) * 0.72]
      ],
      0.1,
      GOLD,
      { n: 10 }
    );
  yield;
  for (const e of [-1, 1])
    yield* paint(back, diamond(0.055, 0.1), DARK, [e * 0.14, 0.44], { lift: 0.022, nu: 16, nv: 3 });
  yield* line(
    back,
    [
      [-0.2, 0.25],
      [0, 0.14],
      [0.2, 0.25]
    ],
    0.06,
    DARK,
    { lift: 0.022, n: 14 }
  );
  yield;
  yield* hand(lf, -0.3, 0.15, 1.3, '#f06aa8');
  yield* hand(lf, 0.25, 0.32, 1.1, '#4fd0c0');
  yield* hand(rt, 0.28, 0.2, 1.3, GOLD);
  yield* line(rt, curl(-0.3, 0.3, 0.3, 2.2, 0), 0.07, '#4fd0c0', { n: 50 });
  // ---- the floor, and a hollow with the pink stuff
  const PX = 0.1,
    PZ = -1.15;
  yield* sculpted(
    b,
    [
      ell([0, -0.17, -0.4], [2.75, 0.24, 3.5], '#6a5f74', 0.05),
      ell([PX, 0.13, PZ], [1.02, 0.15, 0.8], '#6a5f74', 0.06, { cut: 1 })
    ],
    small ? 0.13 : 0.08,
    {
      box: [-2.8, -0.14, -3.3, 2.8, 0.22, 3.3],
      mt: 3,
      safe: 9,
      bump: (x, y, z) => 0.014 * fleck(x * 2.4, 0, z * 2.4),
      paint: (p, n, c) =>
        blend(c, hue('#c25a94'), 0.7 * sm(1.25, 0.9, Math.hypot((p[0] - PX) / 0.86, (p[2] - PZ) / 0.66)))
    }
  );
  const WY = 0.052;
  yield* sculpted(
    b,
    [
      {
        col: '#f0559a',
        k: 0.01,
        f: (x, y, z) =>
          Math.max(
            (Math.hypot((x - PX) / 0.88, (z - PZ) / 0.68) - 1 - 0.05 * Math.sin(Math.atan2(z - PZ, x - PX) * 3 + 1)) *
              0.66,
            Math.abs(y - WY + 0.02) - 0.02
          )
      }
    ],
    small ? 0.07 : 0.045,
    {
      box: [PX - 1, -0.02, PZ - 0.8, PX + 1, 0.1, PZ + 0.8],
      mt: 1.15,
      safe: 9,
      grain: 0.05,
      glow: 0.25,
      paint: (p, n, c) =>
        blend(
          c,
          hue('#ff9ac8'),
          0.7 *
            sm(
              0.3,
              0.9,
              Math.sin(
                Math.hypot((p[0] - PX) / 0.86, (p[2] - PZ) / 0.66) * 9 + Math.sin(Math.atan2(p[2] - PZ, p[0] - PX) * 3)
              )
            )
        )
    }
  );
  // caps and pebbles on the bank, a tin cup somebody dips with
  b.mt = 4;
  for (const [x, z, c] of [
    [-0.95, -0.75, '#e0a62e'],
    [-0.8, -0.55, '#c94a4a'],
    [1.15, -0.95, '#4f9ac9'],
    [1.0, -0.6, '#e0a62e']
  ])
    b.cyl(0.05, 0.056, 0.022, c, x, 0.065, z, [0.1, 0, 0.12], { seg: 20 });
  yield;
  b.cyl(0.07, 0.06, 0.13, '#9aa2aa', 1.25, 0.125, -0.55, [0, 0, 0.05], { seg: 24 });
  b.add(new Ring(0.07, 0.007, 7, 24), '#c9ced6', [1.247, 0.19, -0.55], [Math.PI / 2, 0.05, 0]);
  b.add(new Ring(0.036, 0.008, 7, 18, 4), '#9aa2aa', [1.325, 0.13, -0.55], [0, 0, -2]);
  // stone icicles; the long one is the clock
  const roofAt = (x, z) => onto(rock, [x, 1.0, z], [0, 1, 0])(0, 0)[1];
  const top = roofAt(PX, PZ),
    TIP = [PX, top - 0.66, PZ];
  for (const [x, z, l, r] of [
    [PX, PZ, 0.66, 0.15],
    [PX - 0.42, PZ - 0.3, 0.38, 0.11],
    [PX + 0.5, PZ + 0.12, 0.44, 0.12],
    [PX + 0.28, PZ - 0.62, 0.3, 0.09],
    [PX - 0.75, PZ + 0.35, 0.32, 0.1]
  ]) {
    const y = x === PX ? top : roofAt(x, z);
    yield* sculpted(b, [cap([x, y + 0.1, z], [x, y - l + 0.02, z], r, 0.018, '#8f7fa8', 0.05)], 0.032, {
      box: [x - r - 0.05, y - l - 0.05, z - r - 0.05, x + r + 0.05, y + 0.25, z + r + 0.05],
      mt: 3,
      safe: 8,
      bump: (px, py) => 0.008 * Math.sin(py * 42),
      paint: (p, n, c) => blend(c, hue('#f07ab4'), 0.85 * sm(y - l + 0.3, y - l + 0.02, p[1]))
    });
    yield;
  }
  // ---- what grows on it: ferns on top, roots that hang down beside the mouth, grass round the foot
  const onTop = (x, z) => onto(rock, [x, 6, z], [0, -1, 0])(0, 0)[1];
  for (const [x, z, n, l] of [
    [-1.9, 1.05, 13, 0.85],
    [-1.35, 0.35, 10, 0.65],
    [1.75, 0.6, 11, 0.7],
    [0.4, 0.1, 9, 0.55],
    [2.9, 1.3, 9, 0.5],
    [-3.2, 0.9, 10, 0.55]
  ])
    frondFern(b, x, onTop(x, z) - 0.03, z, small ? Math.ceil(n * 0.6) : n, l, '#4f8a34', '#8fc04a');
  yield;
  // creepers that come down the rock from the ferns, close to the stone
  for (const [on, P, k] of [
    [
      front,
      [
        [-2.35, 3.35],
        [-2.62, 2.85],
        [-2.66, 2.4],
        [-2.95, 2.0]
      ],
      0
    ],
    [
      front,
      [
        [2.3, 3.4],
        [2.64, 2.9],
        [2.74, 2.45],
        [2.98, 2.05]
      ],
      1
    ],
    [
      onto(rock, [-5.2, 2.2, -0.4], [1, -0.08, 0.05]),
      [
        [0.3, 1.2],
        [0.1, 0.6],
        [0.25, 0.25]
      ],
      2
    ],
    [
      onto(rock, [5.2, 2.2, -0.4], [-1, -0.08, 0.05]),
      [
        [-0.3, 1.2],
        [-0.05, 0.6],
        [-0.2, 0.2]
      ],
      3
    ]
  ]) {
    const C = [];
    for (let i = 0; i < P.length - 1; i++)
      for (let j = 0; j < 4; j++)
        C.push(
          [0, 1].map(
            q => P[i][q] + ((P[i + 1][q] - P[i][q]) * j) / 4 + (q ? 0 : 0.05 * Math.sin((i * 4 + j) * 1.3 + k))
          )
        );
    b.mt = 8;
    b.tube(
      C.map(p => on(p[0], p[1], 0.02)),
      0.032,
      0.011,
      '#6a4a38',
      { per: 3, seg: 7 }
    );
    b.mt = 6;
    for (const [i, p] of C.entries())
      for (const s of i % 3 ? [i % 2 ? 1 : -1] : [-1, 1]) {
        const t = s * 0.95 - 1.57 + 0.5 * Math.sin(i * 2 + k),
          z = 0.13 + 0.05 * Math.sin(i * 1.7 + k);
        yield* sticking(b, on, a => z * Math.abs(Math.cos((a - t) / 2)) ** 5 + 0.006, i % 2 ? '#4f7f2e' : '#78a33c', {
          at: [p[0] + s * 0.02, p[1]],
          lift: 0.045,
          nu: 12,
          nv: 3,
          vary: 0.08
        });
        yield;
      }
  }
  yield;
  for (let i = 0; i < 26; i++) {
    const a = 0.25 + (i / 26) * (Math.PI * 2 - 0.1),
      d = onto(rock, [Math.cos(a) * 5.0, 0.1, Math.sin(a) * 4.5 - 0.3], [-Math.cos(a), 0, -Math.sin(a)])(0, 0);
    if (Math.abs(d[0]) < 2.5 && d[2] > -3.45) continue;
    tuftOf(b, d[0] + Math.cos(a) * 0.05, 0, d[2] + Math.sin(a) * 0.05, 8, 0.28 + 0.1 * Math.sin(i * 3));
  }
  yield;
  yield* S.showing(b);
  // the clock: a drop that swells, lets go, falls and leaves a ring
  const d = new Fine(9585);
  d.mt = 1.1;
  d.blob(0.03, '#ff7ab8', 0, 0, 0, [1, 1.15, 1], { glow: 0.6, rough: 0 });
  const drop = yield* S.showing(d);
  drop.castShadow = false;
  const rings = [];
  for (let i = 0; i < 2; i++) {
    const r = new Fine(9586);
    r.mt = 1.1;
    r.add(new Ring(1, 0.03, 8, 48), '#ff9ccb', [0, 0, 0], [Math.PI / 2, 0, 0], [1, 1, 1], 0, 0.5, 0);
    const m = yield* S.showing(r);
    m.castShadow = false;
    m.visible = false;
    rings.push(m);
  }

  const H = TIP[1] - WY,
    FALL = Math.sqrt((2 * H) / 9.8);
  let bright = 0.5,
    want = 0.5,
    last = -1;
  const api = {
    root: S.root,
    spot: S.w(0, 1.2, 2.7),
    drip: S.w(PX, WY, PZ),
    beat: BEAT,
    onDrip: null, // called every time a drop lands, for the sound
    solids: [
      S.wall(-2.85, 1.15, 1.25, 1.65, 3.4),
      S.wall(2.95, 1.15, 1.35, 1.65, 3.4),
      S.wall(-3.0, -1.6, 1.05, 1.5, 3.2),
      S.wall(3.0, -1.6, 1.05, 1.5, 3.2),
      S.wall(0, -3.25, 2.6, 0.45, 3.2),
      S.wall(4.0, 2.3, 0.55, 0.5, 0.75),
      S.wall(-3.9, 2.4, 0.45, 0.45, 0.55)
    ],
    power(v) {
      want = v ? 1 : 0.5;
    },
    step(dt, T) {
      bright = ease(bright, want, dt, 2);
      const t = ((T % BEAT) + BEAT) % BEAT,
        n = Math.floor(T / BEAT),
        g = BEAT - FALL; // it grows for so long, then falls
      if (t < g) {
        const u = sm(0, 1, t / g);
        drop.scale.set(0.2 + 0.75 * u, 0.2 + 0.95 * u, 0.2 + 0.75 * u);
        drop.position.set(TIP[0], TIP[1] - 0.012 - 0.03 * u, TIP[2]);
      } else {
        const f = t - g;
        drop.scale.set(0.82, 1.2, 0.82);
        drop.position.set(TIP[0], Math.max(WY - 0.05, TIP[1] - 0.042 - 4.9 * f * f), TIP[2]);
      }
      rings.forEach((m, i) => {
        const u = t / (0.95 + 0.25 * i) - i * 0.18;
        m.visible = u > 0 && u < 1 && T > BEAT;
        if (!m.visible) return;
        const r = 0.04 + 0.44 * (1 - (1 - u) ** 2);
        m.scale.set(r, 0.5 * (1 - u), r);
        // it sinks back into the pool as it widens
        m.position.set(PX, WY + 0.01 - 0.018 * u, PZ);
      });
      if (n !== last) {
        if (last >= 0) api.onDrip?.(api.drip);
        last = n;
      }
    },
    draw(dot, T) {
      const t = ((T % BEAT) + BEAT) % BEAT;
      dot(S.w(PX, 0.45, PZ), 2.5 + 0.15 * Math.sin(T * 0.9), 1, 0.3, 0.62, 0.34 * bright);
      dot(S.w(0, 1.45, -2.6), 1.6, 1, 0.66, 0.25, 0.2 * bright);
      if (t < 0.4 && T > BEAT)
        for (let i = 0; i < 6; i++) {
          const a = i * 1.05;
          dot(
            S.w(PX + Math.cos(a) * t * 0.5, WY + 1.5 * t - 4 * t * t, PZ + Math.sin(a) * t * 0.5),
            0.045,
            1,
            0.55,
            0.78,
            0.7 * (1 - t / 0.4)
          );
        }
    }
  };
  return api;
}
export const makeCavern = paced(cavernSteps);
