// Two shipping containers, one on the other: an orange one with a blue beast painted on it, and a dark one below. Somebody hung shelves beside the ladder, so you can hop up, and made themselves a place on the roof.
// The long side with the ladder looks along +z, the doors along -x.
import * as THREE from 'three';
import { moss, plate, vineOn } from './kit.js';
import { at, board, chain, pillow } from './trim.js';
import * as J from './jestkit.js';
import { Ring, cloth } from './jestkit.js';
const { PI, TAU, BLUE, WOOD, fray } = J,
  L = 3,
  H = 2.36,
  D = 1.2,
  GAP = 0.06,
  LAD = 0.72,
  // the shelves: [x, height, half width]
  UPS = [
    [2.35, 0.86, 0.45],
    [1.75, 1.9, 0.42],
    [2.45, 2.92, 0.42],
    [1.7, 3.92, 0.42]
  ],
  SHZ = D + 0.36;
// one side wall: steel pressed into square waves, one sheet from end to end
const wave = (b, x0, x1, y0, y1, cols, k) => {
  const P = 0.28,
    dp = 0.045,
    n = Math.round((x1 - x0) / P),
    w = (x1 - x0) / n;
  b.mt = 7;
  // from far off the folds are finer than a dot: a few plain sheets, or the strips drop out and it turns into a cage
  if (b.far) {
    const m = 3,
      q = (x1 - x0) / m;
    for (let i = 0; i < m; i++)
      b.add(new THREE.PlaneGeometry(q, y1 - y0), cols[(i * 2) % cols.length], [
        x0 + (i + 0.5) * q,
        (y0 + y1) / 2,
        -dp / 2
      ]);
    return;
  }
  for (let i = 0; i < n; i++) {
    const x = x0 + i * w,
      O = [
        [x, 0],
        [x + w * 0.32, 0],
        [x + w * 0.45, -dp],
        [x + w * 0.87, -dp],
        [x + w, 0]
      ],
      col = cols[(i * 7 + k * 3) % cols.length];
    for (let j = 0; j < 4; j++) {
      const [a, za] = O[j],
        [c, zc] = O[j + 1],
        m = (y0 + y1) / 2,
        g = new THREE.BufferGeometry(),
        v = [];
      for (const [p, q] of [
        [y0, m],
        [m, y1]
      ])
        v.push(a, p, za, c, p, zc, c, q, zc, a, p, za, c, q, zc, a, q, za);
      g.setAttribute('position', new THREE.Float32BufferAttribute(v, 3));
      g.computeVertexNormals();
      b.seam = [(k * 2.3) % 9, (k * 1.1) % 9, 0];
      b.add(g, col, [0, 0, 0], [0, 0, 0], [1, 1, 1], 0, 0, 0.03);
      b.seam = null;
    }
  }
};
const spot = (x, y, rx, ry, k, n = 24) =>
  Array.from({ length: n }, (_, i) => [
    x + Math.cos((i / n) * TAU) * rx * (1 + 0.16 * Math.sin(i * 1.18 + k)),
    y + Math.sin((i / n) * TAU) * ry * (1 + 0.16 * Math.cos(i * 1.57 + k * 2))
  ]);
const runs = (b, x0, x1, y, len, n, z, k = 0) => {
  b.mt = 7;
  for (let i = 0; i < n; i++) {
    const x = x0 + ((x1 - x0) * (i + 0.5 + 0.4 * Math.sin(i * 5.3 + k))) / n,
      l = len * (0.25 + 0.75 * Math.abs(Math.sin(i * 2.9 + k))),
      w = 0.012 + 0.018 * Math.abs(Math.sin(i * 1.7 + k));
    plate(
      b,
      [
        [x - w * 2, y],
        [x - w, y - l * 0.18],
        [x - w * 0.8, y - l * 0.7],
        [x, y - l],
        [x + w * 0.8, y - l * 0.66],
        [x + w, y - l * 0.14],
        [x + w * 2.2, y]
      ],
      z,
      z + 0.004,
      i % 3 ? '#8a4a2c' : '#6e3b26',
      { bevel: 0 }
    );
  }
};
// a container about the middle of its floor. C: {main, dark, trim}
const steel = (b, C, k) => {
  const sheets = [C.main, C.main, C.b, C.main, C.c];
  for (const [a, art] of [
    [0, 1],
    [PI, 0]
  ])
    at(b, 0, 0, 0, a, () => {
      const g = b.m;
      b.m = g.clone().multiply(new THREE.Matrix4().makeTranslation(0, 0, D - 0.03));
      wave(b, -L + 0.12, L - 0.12, 0.15, H - 0.1, sheets, k + art);
      runs(b, -L + 0.2, L - 0.2, H - 0.11, 0.9, 15, 0.002, k + art);
      for (let i = 0; i < 7; i++) {
        b.mt = 7;
        plate(
          b,
          spot(-2.5 + i * 0.84 + 0.2 * Math.sin(i * 5 + k), 0.25 + 0.14 * Math.sin(i * 3), 0.2, 0.13, i + k),
          0.001,
          0.004,
          i % 2 ? '#8a4a2c' : '#a05a34',
          { bevel: 0 }
        );
      }
      b.m = g;
    });
  // the closed end, the same steel
  at(b, L - 0.03, 0, 0, PI / 2, () => {
    wave(b, -D + 0.12, D - 0.12, 0.15, H - 0.1, sheets, k + 5);
    runs(b, -D + 0.2, D - 0.2, H - 0.11, 0.7, 6, 0.002, k + 2);
  });
  // the roof, pressed crosswise
  b.mt = 7;
  const g0 = b.m;
  b.m = (g0 ? g0.clone() : new THREE.Matrix4()).multiply(
    new THREE.Matrix4().makeRotationX(-PI / 2).setPosition(0, H - 0.03, 0)
  );
  wave(b, -L + 0.1, L - 0.1, -D + 0.08, D - 0.08, [C.c, C.b, C.c], k + 8);
  b.m = g0;
  b.mt = 7;
  // rails and posts, folded steel
  for (const y of [0.085, H - 0.06])
    for (const s of [-1, 1]) {
      b.box(L * 2 - 0.3, y < 1 ? 0.15 : 0.11, 0.09, C.dark, 0, y, s * (D - 0.045));
      b.box(0.09, y < 1 ? 0.15 : 0.11, D * 2 - 0.3, C.dark, s * (L - 0.045), y, 0);
    }
  for (const x of [-1, 1])
    for (const z of [-1, 1]) {
      b.mt = 7;
      b.box(0.15, H - 0.3, 0.15, C.dark, x * (L - 0.075), H / 2, z * (D - 0.075));
      b.box(0.05, H - 0.34, 0.05, C.main, x * (L - 0.16), H / 2, z * (D - 0.02));
      // corner castings with their holes
      b.mt = 4;
      for (const y of [0.085, H - 0.085]) {
        b.box(0.2, 0.17, 0.19, '#6f6660', x * (L - 0.095), y, z * (D - 0.09));
        b.mt = 1;
        b.blob(0.038, '#1d1a1b', x * (L - 0.1), y, z * (D + 0.002), [1.35, 1, 0.12], { rough: 0 });
        b.blob(0.038, '#1d1a1b', x * (L + 0.002), y, z * (D - 0.1), [0.12, 1, 1.35], { rough: 0 });
        b.mt = 4;
      }
    }
  // pockets for the fork lift
  b.mt = 1;
  for (const x of [-0.8, 0.8]) for (const s of [-1, 1]) b.box(0.34, 0.09, 0.012, '#1d1a1b', x, 0.085, s * (D + 0.0));
  // the doors
  at(b, -L, 0, 0, -PI / 2, () => {
    for (const s of [-1, 1]) {
      b.mt = 7;
      const x0 = s > 0 ? 0.012 : -D + 0.13,
        x1 = s > 0 ? D - 0.13 : -0.012;
      plate(
        b,
        [
          [x0, 0.17],
          [x1, 0.17],
          [x1, H - 0.13],
          [x0, H - 0.13]
        ],
        -0.05,
        0.0,
        s > 0 ? C.main : C.b,
        { bevel: 0.01 }
      );
      for (let i = 0; i < 4; i++)
        plate(
          b,
          [
            [x0 + 0.09, 0.27 + i * 0.5],
            [x1 - 0.09, 0.27 + i * 0.5],
            [x1 - 0.09, 0.67 + i * 0.5],
            [x0 + 0.09, 0.67 + i * 0.5]
          ],
          -0.002,
          0.016,
          s > 0 ? C.b : C.main,
          { bevel: 0.008 }
        );
      runs(b, x0 + 0.05, x1 - 0.05, H - 0.15, 0.8, 5, 0.018, k + s);
      // rubber lip
      b.mt = 8;
      b.beam([s > 0 ? 0.012 : -0.012, 0.18, 0.006], [s > 0 ? 0.012 : -0.012, H - 0.14, 0.006], 0.014, '#2c2a2e', {
        seg: 8
      });
      b.mt = 4;
      for (const t of [0.27, 0.73]) {
        const x = x0 + (x1 - x0) * t;
        b.beam([x, 0.12, 0.05], [x, H - 0.09, 0.05], 0.02, '#a39a8e', { seg: 12 });
        for (const y of [0.13, H - 0.1]) b.box(0.09, 0.07, 0.07, '#8f857b', x, y, 0.04);
        for (const y of [0.5, 1.45, 1.95]) {
          b.box(0.1, 0.05, 0.035, '#8f857b', x, y, 0.03);
          b.add(new Ring(0.026, 0.01, 7, 16), '#8f857b', [x, y, 0.05], [PI / 2, 0, 0]);
        }
        const dir = t < 0.5 ? 1 : -1;
        b.beam([x, 1.0, 0.07], [x + dir * 0.28, 0.97, 0.075], 0.016, '#b3aa9c', { seg: 10 });
        b.box(0.05, 0.1, 0.04, '#8f857b', x + dir * 0.2, 0.985, 0.04);
      }
      for (let i = 0; i < 4; i++) {
        b.cyl(0.028, 0.028, 0.14, '#8f857b', s * (D - 0.1), 0.4 + i * 0.52, 0.012, [0, 0, 0], { seg: 12 });
        b.box(0.14, 0.07, 0.014, '#8f857b', s * (D - 0.2), 0.4 + i * 0.52, 0.016);
      }
    }
  });
};
// a hand that paints does not draw straight lines
const soft = (P, n = 5) =>
    new THREE.CatmullRomCurve3(
      P.map(q => new THREE.Vector3(q[0], q[1], 0)),
      true,
      'centripetal'
    )
      .getPoints(P.length * n)
      .slice(0, -1)
      .map(q => [q.x, q.y]),
  sweep = (P, n = 5) =>
    new THREE.CatmullRomCurve3(
      P.map(q => new THREE.Vector3(q[0], q[1], 0)),
      false,
      'centripetal'
    )
      .getPoints(P.length * n)
      .map(q => [q.x, q.y]);
// the blue beast: one trunk, one tusk, one round eye made of a ship's hatch
const beast = b => {
  const z = D + 0.004,
    T = '#3fa0a0',
    K = '#1f4f58';
  b.mt = 7;
  const body = [
    [-1.1, 0.42],
    [-1.06, 0.95],
    [-0.95, 1.3],
    [-0.7, 1.55],
    [-0.35, 1.68],
    [0, 1.66],
    [0.28, 1.52],
    [0.42, 1.28],
    [0.5, 1.02],
    [0.62, 0.86],
    [0.78, 0.84],
    [0.84, 0.95],
    [0.94, 0.9],
    [0.9, 0.7],
    [0.72, 0.62],
    [0.5, 0.68],
    [0.34, 0.84],
    [0.26, 0.9],
    [0.24, 0.42],
    [0.02, 0.42],
    [0, 0.72],
    [-0.16, 0.76],
    [-0.5, 0.74],
    [-0.62, 0.68],
    [-0.64, 0.42]
  ];
  plate(b, soft(body), z, z + 0.005, T, { bevel: 0 });
  plate(
    b,
    soft([
      [-0.35, 1.5],
      [-0.1, 1.55],
      [0.06, 1.38],
      [0.05, 1.08],
      [-0.1, 0.92],
      [-0.26, 1.02],
      [-0.4, 1.2]
    ]),
    z + 0.005,
    z + 0.009,
    '#6cc0ba',
    { bevel: 0 }
  );
  plate(
    b,
    soft([
      [0.3, 0.98],
      [0.42, 0.9],
      [0.6, 1.1],
      [0.66, 1.26],
      [0.52, 1.14]
    ]),
    z + 0.005,
    z + 0.009,
    '#f0e6cc',
    { bevel: 0 }
  );
  for (let i = 0; i < 4; i++)
    plate(b, spot(-0.95 + i * 0.075, 0.45, 0.028, 0.03, i, 8), z + 0.005, z + 0.009, '#f0e6cc', { bevel: 0 });
  // the strokes that held it together before the colour ran
  const line = (Q, w) => {
    const P = sweep(Q);
    for (let i = 1; i < P.length; i++) b.beam([...P[i - 1], z + 0.008], [...P[i], z + 0.008], w, K, { flat: 1 });
  };
  line(
    [
      [-1.1, 0.42],
      [-1.06, 0.95],
      [-0.95, 1.3],
      [-0.7, 1.55],
      [-0.35, 1.68],
      [0, 1.66],
      [0.28, 1.52],
      [0.42, 1.28],
      [0.5, 1.02],
      [0.62, 0.86],
      [0.78, 0.84],
      [0.84, 0.95]
    ],
    0.016
  );
  line(
    [
      [-1.06, 1.0],
      [-1.25, 0.85],
      [-1.22, 0.66]
    ],
    0.014
  );
  line(
    [
      [-0.35, 1.5],
      [-0.1, 1.55],
      [0.06, 1.38],
      [0.05, 1.08],
      [-0.1, 0.92]
    ],
    0.012
  );
  b.mt = 4;
  b.add(new Ring(0.105, 0.022, 8, 30), '#8f857b', [0.24, 1.3, z + 0.012]);
  b.cyl(0.095, 0.095, 0.03, '#a5583a', 0.24, 1.3, z + 0.006, [PI / 2, 0, 0], { seg: 26 });
  for (let i = 0; i < 6; i++)
    b.blob(
      0.012,
      '#5d5a55',
      0.24 + Math.cos(i * 1.047) * 0.105,
      1.3 + Math.sin(i * 1.047) * 0.105,
      z + 0.034,
      [1, 1, 0.6],
      { rough: 0 }
    );
  b.beam([0.18, 1.3, z + 0.035], [0.3, 1.3, z + 0.035], 0.011, '#c8cad0', { seg: 8 });
};
// what was sprayed on the lower one, and half washed off
const tags = b => {
  const z = D + 0.004;
  b.mt = 7;
  const spiral = (x, y, r, turns, w, col) => {
    const n = Math.round(turns * 24),
      A = [],
      B = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n,
        a = 0.6 + t * turns * TAU,
        q = r * (0.1 + 0.9 * t),
        h = w * (1 - 0.45 * t);
      A.push([x + Math.cos(a) * (q + h), y + Math.sin(a) * (q + h)]);
      B.push([x + Math.cos(a) * (q - h), y + Math.sin(a) * (q - h)]);
    }
    plate(b, [...A, ...B.reverse()], z, z + 0.005, col, { bevel: 0 });
  };
  spiral(-1.55, 1.25, 0.42, 2.4, 0.045, '#d9694a');
  for (const [x, l] of [
    [-1.3, 0.35],
    [-1.62, 0.5],
    [-1.82, 0.28]
  ])
    plate(
      b,
      [
        [x - 0.018, 0.95],
        [x + 0.018, 0.95],
        [x + 0.008, 0.95 - l],
        [x - 0.008, 0.95 - l]
      ],
      z,
      z + 0.005,
      '#d9694a',
      { bevel: 0 }
    );
  // a row of teeth, and two dots for eyes
  plate(
    b,
    [
      [-0.72, 1.0],
      [-0.1, 1.12],
      [0.22, 1.02],
      [0.26, 0.72],
      [-0.1, 0.58],
      [-0.68, 0.66]
    ],
    z,
    z + 0.004,
    '#d98a78',
    { bevel: 0 }
  );
  for (let i = 0; i < 6; i++)
    plate(
      b,
      [
        [-0.64 + i * 0.145, 0.98 + 0.02 * Math.sin(i * 2)],
        [-0.53 + i * 0.145, 1.0],
        [-0.58 + i * 0.145, 0.82]
      ],
      z + 0.004,
      z + 0.008,
      '#f0e6cc',
      { bevel: 0 }
    );
  for (const x of [-0.45, 0.02]) plate(b, spot(x, 1.35, 0.085, 0.1, 1), z, z + 0.005, '#f0e6cc', { bevel: 0 });
  for (const x of [-0.43, 0.04])
    plate(b, spot(x, 1.34, 0.035, 0.045, 2, 10), z + 0.005, z + 0.009, '#1d1a1b', { bevel: 0 });
};
function* stack(X, o) {
  const S = J.stand(X, o),
    lamps = [],
    Y2 = H + GAP,
    TOP = Y2 + H;
  yield;
  {
    const b = J.build(9951);
    steel(b, { main: '#4a6464', b: '#435c5d', c: '#536d6a', dark: '#364c4e' }, 1);
    tags(b);
    // it has sunk a little at one end: sleepers, stones, weeds
    for (const x of [-2.4, 2.4])
      at(b, x, 0.01, 0, PI / 2, () => board(b, 2.9, 0.26, 0.16, '#5f4029', { split: 0.8, nails: 0 }));
    yield;
    for (const [x, z, r, k] of [
      [-2.9, 1.25, 0.4, 1],
      [-1.2, 1.3, 0.34, 2],
      [0.1, 1.32, 0.3, 3],
      [-3.05, -0.9, 0.36, 4],
      [1.0, -1.3, 0.42, 5],
      [-1.8, -1.3, 0.4, 6],
      [3.1, 0.3, 0.36, 7]
    ])
      J.overgrown(b, x, z, r, k);
    yield* S.show(b);
  }
  yield;
  {
    const b = J.build(9952);
    at(b, 0.03, Y2, 0.02, 0.012, () => {
      steel(b, { main: '#c0663c', b: '#b55d37', c: '#c97348', dark: '#96482b' }, 4);
      at(b, -0.95, 0.2, 0, 0, () => beast(b));
    });
    // twist locks between the two
    b.mt = 4;
    for (const x of [-1, 1])
      for (const z of [-1, 1])
        b.cyl(0.05, 0.05, GAP + 0.03, '#4a4746', x * (L - 0.1), H + GAP / 2, z * (D - 0.1), [0, 0, 0], { seg: 12 });
    yield* S.show(b);
  }
  yield;
  {
    const b = J.build(9953),
      Z = D + 0.17;
    // the ladder: two pipes bent over the edge, rungs, brackets, one rung mended with rope
    b.mt = 4;
    yield;
    for (const q of [-0.23, 0.23])
      b.tube(
        [
          [LAD + q, -0.05, Z],
          [LAD + q, 2.4, Z],
          [LAD + q, TOP + 0.55, Z],
          [LAD + q, TOP + 0.84, Z - 0.1],
          [LAD + q, TOP + 0.84, Z - 0.42],
          [LAD + q, TOP + 0.5, Z - 0.56],
          [LAD + q, TOP, Z - 0.57]
        ],
        0.027,
        0.027,
        '#a0693f',
        { per: 4 }
      );
    yield;
    for (let i = 1; i < 17; i++) {
      yield;
      const y = i * 0.3;
      if (i === 6) {
        b.mt = 2;
        b.beam([LAD - 0.3, y, Z + 0.01], [LAD + 0.3, y + 0.03, Z + 0.01], 0.024, '#a87849', { seg: 10 });
        for (const q of [-0.23, 0.23]) J.wound(b, LAD + q, y - 0.04, y + 0.06, Z, 0.032, 0.012);
        b.mt = 4;
      } else b.beam([LAD - 0.23, y, Z], [LAD + 0.23, y, Z], 0.018, i % 4 ? '#8f6a4a' : '#a39a8e', { seg: 10 });
    }
    for (const y of [0.5, 1.9, 2.9, 4.2])
      for (const q of [-0.23, 0.23]) b.beam([LAD + q, y, Z], [LAD + q, y, D - 0.04], 0.016, '#8f857b', { seg: 8 });
    // the shelves: two planks each, on brackets of angle iron, a chain up to the steel
    yield;
    UPS.forEach(([x, y, w], i) => {
      if (i) {
        for (const z of [-0.15, 0.13])
          at(b, x + 0.02 * Math.sin(i * 3 + z), y, SHZ + z, 0.03 * Math.sin(i * 5), () =>
            board(
              b,
              w * 2 + 0.06,
              0.265,
              0.055,
              [WOOD[i % 4], '#b5484b', '#4f8f90', WOOD[(i + 2) % 4]][z > 0 ? (i * 2 + 1) % 4 : 0],
              { split: 0.6 }
            )
          );
        for (const q of [-w + 0.1, w - 0.1]) {
          b.mt = 4;
          b.beam([x + q, y - 0.075, D - 0.03], [x + q, y - 0.075, SHZ + 0.27], 0.02, '#6f6660', { seg: 8 });
          b.beam([x + q, y - 0.5, D - 0.03], [x + q, y - 0.085, SHZ + 0.2], 0.018, '#6f6660', { seg: 8 });
          plate(
            b,
            [
              [x + q - 0.05, y - 0.56],
              [x + q + 0.05, y - 0.56],
              [x + q + 0.05, y - 0.03],
              [x + q - 0.05, y - 0.03]
            ],
            D - 0.03,
            D + 0.005,
            '#6f6660',
            { bevel: 0.006 }
          );
          for (const t of [-0.5, -0.12]) b.blob(0.016, '#a39a8e', x + q, y + t, D + 0.01, [1, 1, 0.6], { rough: 0 });
        }
      } else {
        // the first is a crate, standing on the ground
        at(b, x, 0, SHZ + 0.02, 0.06, () => {
          const s = 0.41;
          for (let r = 0; r < 4; r++)
            at(b, 0, 0, 0, (r * PI) / 2, () => {
              const g = b.m,
                lie = (px, py, l, h, c, z, turn = 0) => {
                  b.m = g
                    .clone()
                    .multiply(new THREE.Matrix4().makeRotationZ(turn).setPosition(px, py, z))
                    .multiply(new THREE.Matrix4().makeRotationX(PI / 2));
                  board(b, l, h, 0.028, c, { split: 0.3, nails: turn ? 0 : 1 });
                  b.m = g;
                };
              for (let j = 0; j < 5; j++)
                lie(0, 0.09 + j * 0.163, s * 2, 0.155, ['#a87849', '#96683e', '#b98a55'][(j + r) % 3], s);
              for (const e of [-1, 1]) lie(e * (s - 0.05), 0.42, 0.82, 0.09, '#7d5533', s + 0.028, PI / 2);
              lie(0, 0.42, 0.92, 0.08, '#8a5f38', s + 0.028, 0.79);
            });
          for (let j = 0; j < 5; j++)
            at(b, 0, y, -s + 0.085 + j * 0.166, 0, () =>
              board(b, s * 2 + 0.06, 0.16, 0.035, ['#a87849', '#b98a55', '#96683e'][j % 3], { split: 0.4 })
            );
        });
      }
    });
    yield;
    for (const i of [1, 3]) {
      const [x, y, w] = UPS[i];
      chain(b, [x + w - 0.04, y, SHZ + 0.22], [x + w - 0.04, y + 0.62, D + 0.0], '#8b8a8c', 0.026);
      b.mt = 4;
      b.add(new Ring(0.035, 0.01, 7, 18), '#6f6660', [x + w - 0.04, y + 0.64, D + 0.015]);
    }
    // ---- a place on the roof: a chair with a striped seat, an umbrella, a tyre, a lamp
    yield;
    at(b, -1.15, TOP, -0.2, 0.55, () => {
      b.mt = 2;
      for (const s of [-1, 1]) {
        b.beam([s * 0.3, 0.02, 0.5], [s * 0.3, 0.95, -0.42], 0.022, '#a87849', { seg: 10 });
        b.beam([s * 0.27, 0.02, -0.38], [s * 0.27, 0.52, 0.44], 0.022, '#96683e', { seg: 10 });
        b.blob(0.024, '#8d8f96', s * 0.285, 0.3, 0.1, [1.6, 1, 1], { rough: 0 });
      }
      for (const [y, z] of [
        [0.95, -0.42],
        [0.52, 0.44]
      ])
        b.beam([-0.33, y, z], [0.33, y, z], 0.022, '#a87849', { seg: 10 });
      b.beam([-0.3, 0.06, 0.46], [0.3, 0.06, 0.46], 0.018, '#96683e', { seg: 10 });
      b.beam([-0.27, 0.06, -0.35], [0.27, 0.06, -0.35], 0.018, '#96683e', { seg: 10 });
      b.mt = 5;
      cloth(
        b,
        (u, v) => [
          (0.5 - u) * 0.52,
          0.965 - 0.435 * v - 0.3 * Math.sin(PI * v ** 0.85),
          -0.43 + 0.885 * v + 0.012 * Math.sin(u * 9)
        ],
        12,
        16,
        u => (Math.floor(u * 6) % 2 ? '#efdfbe' : '#d27a4a'),
        { cells: [6, 1], th: 0.009 }
      );
      pillow2(b);
    });
    yield;
    at(b, -1.95, TOP, 0.35, 0, () => {
      // the umbrella stands in a tin of stones
      b.mt = 7;
      b.cyl(0.15, 0.14, 0.3, '#4f8f90', 0, 0.15, 0, [0, 0, 0], { seg: 26 });
      b.mt = 3;
      for (let i = 0; i < 7; i++)
        b.blob(
          0.055,
          ['#8d8a82', '#a39f94', '#77746c'][i % 3],
          Math.cos(i * 2.4) * 0.08,
          0.3,
          Math.sin(i * 2.4) * 0.08,
          [1, 0.7, 1],
          { rough: 0.1 }
        );
      b.mt = 2;
      b.beam([0, 0.1, 0], [0.16, 2.25, -0.1], 0.022, '#a87849', { seg: 12 });
      b.mt = 5;
      const q = (u, v) => {
        const a = u * TAU,
          r = v * (1.02 - 0.06 * Math.cos(a * 8)),
          h = 0.42 * (1 - v * v) - 0.02 * v * Math.cos(a * 8);
        return [0.16 + Math.cos(a) * r, 1.82 + h + Math.cos(a) * r * 0.16, -0.1 + Math.sin(a) * r];
      };
      cloth(
        b,
        (u, v) => q(u, Math.max(0.01, v)),
        48,
        9,
        (u, v) => (Math.floor(u * 8) === 5 && v > 0.45 ? null : Math.floor(u * 8) % 2 ? '#efdfbe' : '#c9574f'),
        { th: 0.008, cells: [8, 1], under: '#9a7a68', sway: 0.03 }
      );
      for (let i = 0; i < 8; i++) {
        const a = i / 8 + 1e-4;
        b.mt = 4;
        b.tube(
          [0.03, 0.4, 0.75, 1].map(v => q(a, v)).map(p => [p[0], p[1] - 0.02, p[2]]),
          0.008,
          0.007,
          '#8d9096',
          { per: 3 }
        );
      }
      b.mt = 2;
      b.beam([0.16, 2.2, -0.1], [0.17, 2.36, -0.105], 0.02, '#7d5533', { seg: 10, r2: 0.008 });
    });
    yield;
    at(b, -0.35, TOP + 0.005, 0.45, 0.3, () => {
      // a crate for a table: a mug, a lamp, a spyglass
      for (let r = 0; r < 4; r++)
        at(b, 0, 0, 0, (r * PI) / 2, () => {
          const g = b.m;
          for (let j = 0; j < 3; j++) {
            b.m = g
              .clone()
              .multiply(new THREE.Matrix4().makeTranslation(0, 0.07 + j * 0.13, 0.2))
              .multiply(new THREE.Matrix4().makeRotationX(PI / 2));
            board(b, 0.44, 0.11, 0.022, WOOD[(j + r) % 4], { split: 0.2, nails: 0 });
          }
          b.m = g;
        });
      for (let j = 0; j < 3; j++)
        at(b, 0, 0.4, -0.15 + j * 0.15, 0, () => board(b, 0.48, 0.14, 0.024, WOOD[j], { split: 0.4 }));
      b.mt = 7;
      b.add(
        new THREE.LatheGeometry(
          [
            [0, 0.01],
            [0.045, 0],
            [0.05, 0.01],
            [0.05, 0.1],
            [0.046, 0.1],
            [0.044, 0.02]
          ].map(q => new THREE.Vector2(...q)),
          22
        ),
        '#4f86ad',
        [0.12, 0.4, 0.06]
      );
      b.tube(
        [
          [0.165, 0.48, 0.06],
          [0.2, 0.475, 0.06],
          [0.2, 0.425, 0.06],
          [0.165, 0.42, 0.06]
        ],
        0.008,
        0.008,
        '#4f86ad',
        { per: 4 }
      );
      b.mt = 4;
      b.beam([-0.2, 0.43, -0.1], [-0.02, 0.43, -0.02], 0.028, '#b58a3c', { seg: 16 });
      b.beam([-0.02, 0.43, -0.02], [0.14, 0.43, 0.05 - 0.1], 0.022, '#8d6a2c', { seg: 16 });
    });
    // the sheet that keeps the rain off the far end, weighed down with a tyre
    b.mt = 5;
    yield;
    cloth(
      b,
      (u, v) => {
        // it lies on the roof and hangs over the back edge
        const s = v * 3.0,
          back = s > 2.05 ? s - 2.05 : 0;
        return [
          1.15 + 1.75 * u + 0.05 * Math.sin(v * 9 + u * 4),
          TOP + 0.03 + 0.05 * Math.abs(Math.sin(u * 11 + v * 7)) * (back ? 0 : 1) - back * (1 + 0.1 * fray(u * 2.5, 4)),
          back
            ? -D - 0.05 - 0.04 * Math.sin(u * 20) * back
            : D - 0.38 - s * 0.94 + 0.1 * fray(u * 2.5, 2) * (1 - v) ** 3
        ];
      },
      22,
      24,
      (u, v) => (Math.sin(u * 15 + v * 9) > 0.9 ? '#5c93bd' : BLUE),
      { th: 0.012, sway: 0.006 }
    );
    yield;
    at(b, 2.15, TOP + 0.13, -0.35, 0.3, () => {
      const g = b.m;
      b.m = g.clone().multiply(new THREE.Matrix4().makeRotationX(PI / 2));
      b.mt = 8;
      b.add(new Ring(0.27, 0.105, 12, 34), '#2c2a2e');
      for (let i = 0; i < 26; i++) {
        const q = (i / 26) * TAU;
        b.box(0.035, 0.022, 0.15, '#1f1d21', Math.cos(q) * 0.37, Math.sin(q) * 0.37, 0, [0, 0, q + PI / 2]);
      }
      b.m = g;
    });
    lamps.push(
      ...J.bulbs(b, [-1.79, TOP + 1.7, 0.25], [LAD - 0.2, TOP + 0.8, D + 0.02], 0.28, 9, {
        cols: ['#ffdf9a', '#ff9a8a', '#ffe9b8', '#9fd8d0']
      })
    );
    lamps.push([-0.3, TOP + 0.5, 0.45]);
    // creeper up the corner where nobody goes
    yield;
    vineOn(
      b,
      [
        [L + 0.06, 0, -D - 0.05],
        [L + 0.05, 0.9, -D + 0.1],
        [L + 0.07, 1.8, -D - 0.02],
        [L + 0.05, 2.7, -D + 0.18],
        [L + 0.07, 3.5, -D + 0.05],
        [L + 0.02, 4.3, -D + 0.2],
        [L - 0.2, TOP + 0.04, -D + 0.3]
      ],
      0.028
    );
    yield;
    vineOn(
      b,
      [
        [L - 0.4, 0, -D - 0.08],
        [L - 0.5, 1.0, -D - 0.05],
        [L - 0.35, 2.0, -D - 0.07],
        [L - 0.6, 3.1, -D - 0.05],
        [L - 0.5, 4.0, -D - 0.06]
      ],
      0.022
    );
    moss(b, 0.55, TOP - 0.01, -0.75, 0.36, 0.24, 0.07);
    moss(b, -2.6, TOP - 0.01, -0.85, 0.3, 0.24, 0.07);
    yield* S.show(b);
  }
  const wl = lamps.map(p => S.w(...p));
  let on = 0,
    k = 0;
  return {
    root: S.root,
    spot: S.w(0, 1.2, D + 1.9),
    top: S.w(-0.4, TOP + 1.2, 0.6),
    solids: [S.box(0, 0, L, D, -1, TOP - 0.02), S.box(UPS[0][0], SHZ + 0.02, 0.44, 0.44, -1, UPS[0][1] - 0.05)],
    half: [3.25, 2.05],
    // the crate, three shelves and the roof
    floor(px, py, pz) {
      const [x, z] = S.local(px, pz),
        h = py - o.y + 0.02;
      if (Math.abs(x) < L + 0.05 && Math.abs(z) < D + 0.05 && TOP <= h) return o.y + TOP;
      let t = -99;
      for (const [ux, uy, w] of UPS)
        if (Math.abs(x - ux) < w + 0.06 && Math.abs(z - SHZ) < 0.36 && uy <= h && uy > t) t = uy;
      return t > 0 ? o.y + t : -99;
    },
    lamps: wl,
    power(w, now) {
      on = w ? 1 : 0;
      if (now) k = on;
    },
    step(dt) {
      k += (on - k) * (1 - Math.exp(-dt * 1.4));
    },
    draw(dot, T) {
      if (k < 0.02) return;
      wl.forEach((p, i) => {
        const q = Math.max(0, Math.min(1, k * (wl.length + 1) - i));
        if (q > 0) J.glow(dot, p, T, i, q);
      });
    }
  };
}
const pillow2 = b => at(b, 0, 0.66, -0.2, 0, () => pillow(b, 0.34, 0.1, 0.22, '#3d8f8c', '#efdfbe'), 0.95);
export const makeStack = J.light(stack);
