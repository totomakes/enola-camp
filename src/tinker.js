// The workbench, the bus that never ran, and a dog made of tins. Scrap goes in at the bench; what comes out follows you about, or takes you home.
import { BAY } from './ways.js';
import * as THREE from 'three';
import { Build } from './models.js';
import { Ring } from './look.js';
import { on, board, cloth, rope, coil, pail, tire, stormLamp, plate } from './kit.js';
import { wheel } from './cars.js';
import { scrap } from './letters.js';
import { along } from './ripiomap.js';
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z),
  TAU = Math.PI * 2,
  cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)),
  sm = t => {
    t = cl(t);
    return t * t * (3 - 2 * t);
  },
  damp = (k, dt) => 1 - Math.exp(-k * dt),
  wrap = a => Math.atan2(Math.sin(a), Math.cos(a));
const WOODS = ['#a07f58', '#8d6c49', '#b08c62', '#7a5c3e'],
  RUST = '#8a5238',
  TIN = '#a9a69b',
  BRASS = '#c98d3a',
  CREAM = '#e9dcbc',
  TEAL = '#3f9a94',
  RED = '#c8402f';
export const BENCH = { x: 226.4, z: -44 };
// what the bench can make: id, name, what for, scrap
export const PARTS = [
  ['wheel', 'A wheel for the bus', 'A cable drum with a tyre sewn round it. It is almost round.', 6],
  ['juice', 'A battery for the bus', 'Six limes, some jam jars and a lot of wire.', 8],
  ['steer', 'A steering wheel', 'The front of a bicycle. Left is left. Right is mostly right.', 6]
];
export const DOG = [
  [
    'dog',
    'A dog',
    'A biscuit tin, a kettle and four table legs. It follows you all over Ripio, and waits at the gate when you leave.',
    12
  ],
  ['nose', 'A nose for lost things', 'The dog smells lost suitcases, and runs ahead to show you.', 8],
  ['basket', 'A basket', 'The dog fetches the scrap it sees in Ripio.', 8]
];
const w = along(127);
// where the bus stops: name, where it stands, which way it points
export const STOPS = [
  ['The path to Ripio', [w[0] + Math.cos(w[2]) * 2.5, w[1] - Math.sin(w[2]) * 2.5], w[2]],
  ['Camp, by the ice cream van', [BAY[0], BAY[1]], -1.57],
  ['The relic field', [12.9, 76.7], Math.PI],
  ['The giant helmet', [347.2, 121.8], 2.75],
  ['The middle of Ripio', [255.9, -73.4], 1.57],
  ['The junk pit', [321.6, -108.3], 0.39],
  ['Jesterday, by the rope bridge', [131, 70], 0]
];
// no tree grows where the bus stands
const round = i => {
  const [, [x, z], a] = STOPS[i],
    s = Math.sin(a),
    c = Math.cos(a);
  return [-4.5, -1.5, 1.5, 4.5].flatMap(f => [0, 2.2].map(r => [x + s * f + c * r, z + c * f - s * r]));
};
export const KEEP = [0, 4, 5].flatMap(round),
  KEEPJ = [3, 6].flatMap(i => round(i).map(p => [...p, 2]));
const GATE = { x: 184, z: -47 };
export function makeTinker(X, rip, junk, finds) {
  const { scene, W, snd, me, kids, say, small } = X,
    G = X.G,
    tmp = V(),
    t2 = V(),
    st = () => {
      const r = junk.state();
      r.made ||= [];
      r.fit ||= [];
      r.bus ||= 0;
      return r;
    },
    has = id => !!G().rip?.made?.includes(id),
    use = id => has(id) && !(G().off || []).includes(id),
    home = p => p.x > 180 && p.z < 6, // the dog never leaves the yard
    fitted = id => !!G().rip?.fit?.includes(id),
    runs = () => (G().rip?.fit || []).length >= PARTS.length;
  const mesh = (fn, seed) => {
    Build.lite = small;
    const b = new Build(seed);
    b.mt = 4;
    fn(b);
    const m = new THREE.Mesh(b.finish().geo, W.lit);
    Build.lite = false;
    rip.spare(m.geometry);
    m.castShadow = true;
    m.userData.always = m.userData.casts = true;
    m.frustumCulled = false;
    return m;
  };
  const J = (p, fn, seed, x = 0, y = 0, z = 0) => {
    const g = new THREE.Group();
    if (fn) g.add(mesh(fn, seed));
    g.position.set(x, y, z);
    p.add(g);
    return g;
  };

  // ---- the bench: a door on two drums, under an umbrella nobody claimed
  const table = b => {
    for (const x of [-1.05, 1.05]) {
      b.mt = 7;
      b.cyl(0.27, 0.27, 0.82, x < 0 ? '#3f6f8a' : '#b8703a', x, 0.41, 0, [0, 0, 0], { seg: 26, vary: 0.08 });
      b.mt = 4;
      for (const y of [0.03, 0.3, 0.55, 0.8])
        b.add(new Ring(0.272, 0.014, 5, 30), '#6b5a4c', [x, y, 0], [Math.PI / 2, 0, 0]);
    }
    b.mt = 2;
    for (let i = 0; i < 4; i++)
      b.box(3.1 + (i % 2) * 0.09, 0.06, 0.265, WOODS[i], 0, 0.87, -0.42 + i * 0.28, [0, (i - 1.5) * 0.006, 0], {
        bevel: 0.012,
        vary: 0.07
      });
    b.mt = 4;
    b.cyl(0.035, 0.035, 0.05, BRASS, 1.28, 0.93, 0.1, [0, 0, 0], { seg: 16 });
    b.blob(0.05, BRASS, 1.28, 0.98, 0.1);
    b.mt = 2;
    for (const x of [-1.45, 1.45])
      b.tube(
        [
          [x, 0, -0.56],
          [x + 0.03, 1.1, -0.58],
          [x, 2.25, -0.56]
        ],
        0.05,
        0.04,
        '#6d5239',
        { per: 4 }
      );
    for (let i = 0; i < 3; i++)
      board(
        b,
        [-1.6, 1.3 + i * 0.29, -0.6],
        [1.6, 1.3 + i * 0.29 + (i - 1) * 0.02, -0.6],
        0.26,
        0.05,
        WOODS[(i + 1) % 4]
      );
    on(b, [0, 0, -0.55], 0, () => scrap(b, 'FIX', -0.62, 2.02, 0.5, { z: 0.06, t: 0.15, seed: 6 }));
    b.mt = 2;
    board(b, [-1.1, 2.28, -0.6], [1.1, 2.24, -0.6], 0.62, 0.05, '#3f3a40');
    for (const [x, c] of [
      [-1.15, 0],
      [-0.8, 1],
      [-0.45, 2],
      [-0.05, 0],
      [0.35, 1]
    ]) {
      b.mt = 2;
      b.cyl(0.022, 0.026, 0.26, ['#c8402f', '#c29a63', '#3f9a94'][c], x, 1.62, -0.54, [0, 0, 0.06], { seg: 10 });
      b.mt = 4;
      if (c === 1) b.box(0.2, 0.08, 0.07, '#57524c', x, 1.79, -0.54, [0, 0, 0], { bevel: 0.015 });
      else if (c === 2) b.add(new Ring(0.05, 0.017, 6, 18), '#b9b2a4', [x, 1.82, -0.54]);
      else b.cyl(0.009, 0.009, 0.22, '#c2bbad', x, 1.85, -0.54, [0, 0, 0], { seg: 8 });
    }
    b.mt = 4;
    b.box(0.17, 0.15, 0.24, TEAL, -1.2, 0.98, 0.28, [0, 0, 0], { bevel: 0.03 });
    for (const z of [0.21, 0.35]) b.box(0.2, 0.11, 0.05, '#8f887d', -1.2, 1.1, z, [0, 0, 0], { bevel: 0.01 });
    b.cyl(0.015, 0.015, 0.3, '#c9c2b4', -1.2, 0.98, 0.46, [Math.PI / 2, 0, 0], { seg: 8 });
    pail(b, 0.72, 0.9, -0.28, 0.55, { fill: '#3a3634' });
    for (let i = 0; i < 7; i++) {
      b.mt = i % 2 ? 2 : 4;
      b.beam(
        [0.72 + ((i % 3) - 1) * 0.05, 0.95, -0.28 + (i % 2) * 0.04],
        [0.72 + ((i % 3) - 1) * 0.11, 1.25 + (i % 3) * 0.05, -0.28 + ((i % 2) - 0.5) * 0.12],
        0.011,
        ['#c2bbad', '#c8402f', '#c29a63'][i % 3],
        { seg: 7 }
      );
    }
    b.mt = 4;
    for (const [x, z, r] of [
      [-0.35, 0.2, 0.1],
      [-0.1, 0.28, 0.07],
      [0.25, 0.18, 0.085]
    ]) {
      b.add(new Ring(r, r * 0.24, 6, 22), x < 0 ? BRASS : '#8f887d', [x, 0.925, z], [Math.PI / 2, 0, 0]);
      for (let k = 0; k < 9; k++) {
        const a = (k / 9) * TAU;
        b.box(
          r * 0.28,
          0.035,
          r * 0.28,
          x < 0 ? BRASS : '#8f887d',
          x + Math.cos(a) * r * 1.25,
          0.925,
          z + Math.sin(a) * r * 1.25,
          [0, -a, 0]
        );
      }
    }
    stormLamp(b, 1.3, 1.95, -0.38, 1.1);
    tire(b, -1.95, 0.14, -0.1, [Math.PI / 2, 0, 0], 0.38);
    tire(b, -1.93, 0.38, -0.06, [Math.PI / 2, 0, 0], 0.36);
    coil(b, 1.75, 0.04, 0.1, 0.2);
    b.mt = 5;
    rope(b, [-1.45, 2.2, -0.5], [1.45, 2.2, -0.5], 0.12, 0.01);
  };

  // ---- the bus, nose along +x. Somebody's school bus once, and everybody's since
  const L = 2.55,
    B = 1.02,
    FL = 0.46,
    H = 2.34;
  const shellOf = b => {
    b.mt = 7;
    const side = [
        [-L, FL],
        [-L, 2.0],
        [-L + 0.12, 2.2],
        [L - 0.42, 2.2],
        [L - 0.18, 2.06],
        [L - 0.05, 1.3],
        [L, 1.15],
        [L, FL],
        [1.96, FL],
        [1.86, 0.78],
        [1.6, 0.9],
        [1.34, 0.78],
        [1.24, FL],
        [-1.1, FL],
        [-1.2, 0.78],
        [-1.46, 0.9],
        [-1.72, 0.78],
        [-1.82, FL]
      ],
      win = (a, c) => [
        [a, 1.3],
        [a, 1.92],
        [c, 1.92],
        [c, 1.3]
      ],
      holes = [
        win(-2.32, -1.62),
        win(-1.48, -0.72),
        win(-0.58, 0.18),
        win(0.32, 1.06),
        [
          [1.24, 1.3],
          [1.24, 1.92],
          [1.98, 1.92],
          [2.2, 1.3]
        ]
      ];
    for (const e of [-1, 1])
      plate(b, side, e > 0 ? B - 0.07 : -B, e > 0 ? B : -B + 0.07, '#e0a53a', { bevel: 0.025, holes });
    // painted over, by several people, in whatever was left
    for (const e of [-1, 1])
      on(b, [0, 0, e * (B + 0.012)], e > 0 ? 0 : Math.PI, () => {
        b.mt = 7;
        b.box(5.0, 0.13, 0.022, TEAL, 0, 1.12, 0, [0, 0, 0.004], { bevel: 0.006 });
        b.box(5.0, 0.05, 0.02, CREAM, 0, 1.235, 0, [0, 0, -0.004], { bevel: 0.004 });
        scrap(b, 'RIPIO', -0.62, 0.58, 0.36, { z: 0.02, t: 0.13, seed: e > 0 ? 9 : 4 });
        for (const [x, y, c, r] of [
          [-1.46 * e - 0.56, 0.72, RED, 0.1],
          [1.0, 0.68, TEAL, 0.09],
          [-0.95, 0.7, '#d98aa0', 0.08]
        ]) {
          for (let k = 0; k < 5; k++) {
            const a = (k / 5) * TAU;
            b.blob(r * 0.55, c, x + Math.cos(a) * r * 0.8, y + Math.sin(a) * r * 0.8, 0.008, [1, 1, 0.16], {
              vary: 0.03
            });
          }
          b.blob(r * 0.42, '#f0c04a', x, y, 0.014, [1, 1, 0.2]);
        }
      });
    b.mt = 7;
    cloth(
      b,
      (u, v) => {
        const x = -L - 0.04 + u * (L * 2 - 0.28),
          q = v * 2 - 1;
        return [x, 2.36 - 0.17 * Math.abs(q) ** 3.2 - 0.05 * sm((u - 0.88) / 0.12), q * (B + 0.035)];
      },
      small ? 14 : 22,
      14,
      '#a8997c',
      { th: 0.035 }
    );
    b.mt = 4;
    for (let i = 0; i < 5; i++)
      b.tube(
        Array.from({ length: 9 }, (_, k) => {
          const q = k / 4 - 1;
          return [-2.1 + i * 0.98, 2.375 - 0.17 * Math.abs(q) ** 3.2, q * (B + 0.03)];
        }),
        0.014,
        0.014,
        '#8f887d',
        { per: 2, seg: 6 }
      );
    b.mt = 7;
    b.box(0.07, 0.76, B * 2 - 0.06, '#e0a53a', -L + 0.03, 0.84, 0, [0, 0, 0], { bevel: 0.02 });
    b.box(0.07, 0.28, B * 2 - 0.06, '#e0a53a', -L + 0.05, 2.05, 0, [0, 0, 0], { bevel: 0.02 });
    for (const z of [-0.9, 0, 0.9]) b.box(0.07, 0.72, 0.11, '#e0a53a', -L + 0.04, 1.56, z, [0, 0, 0], { bevel: 0.015 });
    b.box(0.08, 0.72, B * 2 - 0.06, '#e0a53a', L - 0.03, 0.82, 0, [0, 0, 0], { bevel: 0.03 });
    b.box(0.1, 0.2, B * 2 - 0.1, '#e0a53a', L - 0.3, 2.1, 0, [0, 0, 0.28], { bevel: 0.03 });
    for (const z of [-0.94, 0, 0.94])
      b.beam([L - 0.03, 1.2, z], [L - 0.24, 2.06, z * 0.96], 0.04, '#e0a53a', { seg: 9 });
    b.mt = 2;
    for (let i = 0; i < 7; i++)
      b.box(L * 2 - 0.12, 0.05, 0.27, WOODS[i % 4], 0, FL + 0.02, -0.84 + i * 0.28, [0, 0, 0], { vary: 0.07 });
    b.mt = 4;
    for (const z of [-0.5, 0.5]) b.box(4.6, 0.12, 0.1, '#4a403a', 0, FL - 0.08, z);
    for (const x of [-1.46, 1.6]) b.cyl(0.045, 0.045, 1.8, '#4a403a', x, 0.4, 0, [Math.PI / 2, 0, 0], { seg: 12 });
    // the face: lamps off two different cars, a grille that was a cot
    for (const [z, r, c] of [
      [-0.66, 0.17, '#8f887d'],
      [0.66, 0.14, BRASS]
    ]) {
      b.mt = 4;
      b.cyl(r * 1.15, r * 0.9, 0.12, c, L + 0.05, 0.9, z, [0, 0, -Math.PI / 2], { seg: 26 });
      b.mt = 1;
      b.blob(r * 0.95, '#f4e6b8', L + 0.1, 0.9, z, [0.4, 1, 1], { glow: 0.12, vary: 0 });
    }
    b.mt = 4;
    for (let i = 0; i < 7; i++)
      b.cyl(0.016, 0.016, 0.34, '#c2bbad', L + 0.035, 0.88, -0.33 + i * 0.11, [0, 0, 0], { seg: 8 });
    for (const y of [0.71, 1.05])
      b.tube(
        [
          [L + 0.035, y, -0.38],
          [L + 0.05, y, 0],
          [L + 0.035, y, 0.38]
        ],
        0.02,
        0.02,
        '#c2bbad',
        { per: 3, seg: 8 }
      );
    b.mt = 2;
    b.tube(
      [
        [L + 0.1, 0.5, -1.0],
        [L + 0.17, 0.49, 0],
        [L + 0.1, 0.52, 1.0]
      ],
      0.085,
      0.08,
      '#7a5c3e',
      { per: 5, seg: 12 }
    );
    b.mt = 5;
    for (const z of [-0.7, 0.1, 0.72]) b.add(new Ring(0.092, 0.018, 6, 18), '#b99a6a', [L + 0.15, 0.5, z], [0, 0, 0]);
    b.mt = 2;
    board(b, [L - 0.17, 2.34, -0.66], [L - 0.17, 2.34, 0.66], 0.04, 0.3, '#3f3a40');
    on(b, [L - 0.12, 2.24, 0], Math.PI / 2, () => scrap(b, 'CAMP', -0.46, 0, 0.25, { z: 0.05, t: 0.16, seed: 3 }));
    // seats: a sofa, a pair of tyres, a school bench
    b.mt = 5;
    b.box(0.62, 0.22, 1.3, '#7a3f4a', -1.95, 0.72, -0.2, [0, 0, 0], { bevel: 0.07 });
    b.box(0.2, 0.62, 1.3, '#7a3f4a', -2.3, 0.98, -0.2, [0, 0, 0.12], { bevel: 0.07 });
    for (const z of [-0.45, 0.1]) b.box(0.5, 0.1, 0.52, '#8f4d58', -1.92, 0.86, z, [0, 0, 0], { bevel: 0.04 });
    tire(b, -0.6, 0.62, -0.55, [Math.PI / 2, 0, 0], 0.32);
    tire(b, -0.6, 0.82, -0.55, [Math.PI / 2, 0, 0], 0.31);
    b.mt = 2;
    b.box(0.95, 0.05, 0.34, WOODS[2], 0.25, 0.86, -0.6, [0, 0, 0], { bevel: 0.01 });
    for (const x of [-0.1, 0.6]) b.box(0.06, 0.36, 0.3, WOODS[3], x, 0.67, -0.6);
    b.mt = 7;
    b.box(0.44, 0.1, 0.44, TEAL, 1.15, 0.84, -0.42, [0, 0, 0], { bevel: 0.03 });
    b.box(0.08, 0.5, 0.44, TEAL, 0.95, 1.1, -0.42, [0, 0, 0.1], { bevel: 0.03 });
    b.mt = 4;
    b.cyl(0.04, 0.05, 0.32, '#57524c', 1.15, 0.64, -0.42);
    b.beam([1.75, FL, -0.42], [1.6, 1.16, -0.42], 0.03, '#57524c', { seg: 9 });
    // the roof rack, where the passengers go
    b.mt = 4;
    for (const e of [-1, 1])
      b.tube(
        [
          [-2.1, 2.52, e * 0.74],
          [-0.3, 2.56, e * 0.76],
          [1.5, 2.52, e * 0.74]
        ],
        0.024,
        0.024,
        '#6b655c',
        { per: 4, seg: 9 }
      );
    for (const x of [-2.1, -0.9, 0.3, 1.5]) {
      b.beam([x, 2.53, -0.75], [x, 2.53, 0.75], 0.02, '#6b655c', { seg: 8 });
      for (const e of [-1, 1]) b.beam([x, 2.28, e * 0.76], [x, 2.53, e * 0.75], 0.018, '#6b655c', { seg: 7 });
    }
    b.mt = 5;
    b.box(0.66, 0.3, 0.46, '#8a4a32', -1.62, 2.7, -0.38, [0, 0.2, 0], { bevel: 0.05 });
    b.box(0.5, 0.24, 0.4, '#3f7f8a', -1.6, 2.67, 0.3, [0, -0.3, 0], { bevel: 0.05 });
    b.blob(0.2, '#c9a878', -1.1, 2.68, 0.42, [1.5, 0.8, 1]);
    rope(b, [-2.0, 2.55, 0.7], [-1.0, 2.55, -0.7], -0.16, 0.014);
    b.mt = 8;
    tire(b, 1.05, 2.63, 0.32, [Math.PI / 2, 0, 0], 0.32);
    // bunting
    b.mt = 5;
    for (const e of [-1, 1])
      for (let i = 0; i < 9; i++) {
        const x = -2.25 + i * 0.5;
        cloth(
          b,
          (u, v) => [x + (u - 0.5) * 0.24 * (1 - v), 2.12 - v * 0.2, e * (B + 0.03 + v * 0.015)],
          4,
          4,
          [RED, CREAM, TEAL, '#d98aa0', '#f0c04a'][i % 5],
          { th: 0.007 }
        );
      }
  };
  const spool = b => {
    b.mt = 2;
    for (const z of [-0.1, 0.1]) {
      b.cyl(0.3, 0.3, 0.05, WOODS[0], 0, 0, z, [Math.PI / 2, 0, 0], { seg: 30, vary: 0.06 });
    }
    b.cyl(0.15, 0.15, 0.2, WOODS[1], 0, 0, 0, [Math.PI / 2, 0, 0], { seg: 20 });
    b.mt = 8;
    b.add(new Ring(0.36, 0.085, 10, 40), '#37343a', [0, 0, 0], [0, 0, 0], [1, 1, 1.25]);
    b.mt = 5;
    for (let i = 0; i < 9; i++) {
      const a = (i / 9) * TAU;
      b.beam(
        [Math.cos(a) * 0.27, Math.sin(a) * 0.27, 0.13],
        [Math.cos(a + 0.1) * 0.42, Math.sin(a + 0.1) * 0.42, 0.11],
        0.012,
        CREAM,
        { seg: 6 }
      );
    }
    b.mt = 7;
    b.blob(0.085, RED, 0, 0, 0.13, [1, 1, 0.5]);
  };
  const jars = b => {
    b.mt = 2;
    b.box(0.62, 0.07, 0.42, WOODS[1], 0, 0, 0, [0, 0, 0], { bevel: 0.015 });
    for (const z of [-0.21, 0.21]) b.box(0.62, 0.13, 0.04, WOODS[0], 0, 0.06, z);
    for (let i = 0; i < 6; i++) {
      const x = -0.2 + (i % 3) * 0.2,
        z = i < 3 ? -0.1 : 0.1;
      b.mt = 1.1;
      b.cyl(0.075, 0.07, 0.2, '#cfe9dc', x, 0.14, z, [0, 0, 0], { seg: 18 });
      b.mt = 1;
      b.blob(0.058, '#9fd63f', x, 0.13, z, [1, 1.15, 1], { glow: 0.55 });
      b.mt = 4;
      b.cyl(0.06, 0.06, 0.025, i % 2 ? BRASS : '#b9b2a4', x, 0.25, z, [0, 0, 0], { seg: 18 });
      b.mt = 8;
      b.tube(
        [
          [x, 0.26, z],
          [x + 0.07, 0.36, z * 0.6],
          [x + (i % 3 < 2 ? 0.2 : -0.1), 0.27, i % 3 < 2 ? z : -z]
        ],
        0.01,
        0.01,
        i % 2 ? RED : '#2f2a28',
        { per: 4, seg: 6 }
      );
    }
  };
  const bars = b => {
    b.mt = 4;
    b.tube(
      [
        [0, -0.3, 0],
        [0, 0, 0]
      ],
      0.022,
      0.022,
      '#8f887d',
      { seg: 9 }
    );
    b.add(new Ring(0.2, 0.02, 8, 34), '#c2bbad', [0, 0.02, 0], [Math.PI / 2, 0, 0]);
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * TAU;
      b.beam([0, 0.02, 0], [Math.cos(a) * 0.2, 0.02, Math.sin(a) * 0.2], 0.005, '#d6d0c4', { seg: 5 });
    }
    b.mt = 8;
    for (const a of [0.4, 2.7])
      b.tube(
        [0, 0.25, 0.5].map(k => [Math.cos(a + k) * 0.2, 0.025, Math.sin(a + k) * 0.2]),
        0.03,
        0.03,
        RED,
        { per: 4, seg: 9 }
      );
    b.mt = 4;
    b.blob(0.045, BRASS, 0.1, 0.08, 0.06, [1, 0.8, 1]);
  };
  const prop = b => {
    b.mt = 3;
    for (let i = 0; i < 3; i++)
      for (const k of [-0.11, 0.11])
        b.box(
          i % 2 ? 0.2 : 0.42,
          0.11,
          i % 2 ? 0.42 : 0.2,
          ['#a8604c', '#96543f', '#b56f58'][i],
          i % 2 ? k : 0,
          0.055 + i * 0.112,
          i % 2 ? 0 : k,
          [0, 0.06 * i, 0],
          { bevel: 0.015, vary: 0.06 }
        );
  };
  const wheelB = e => b => wheel(b, 0, 0, 0, 0.41, { out: e, w: 0.24 });
  const sign = b => {
    b.mt = 2;
    b.tube(
      [
        [0, -0.2, 0],
        [0.04, 1.2, 0.01],
        [0, 2.45, 0]
      ],
      0.05,
      0.042,
      '#6d5239',
      { per: 4 }
    );
    b.mt = 7;
    b.cyl(0.48, 0.48, 0.05, '#26343d', 0.0, 2.3, 0.07, [Math.PI / 2, 0, 0], { seg: 34, vary: 0.05 });
    b.mt = 4;
    b.add(new Ring(0.48, 0.026, 6, 42), '#f0c04a', [0, 2.3, 0.07]);
    scrap(b, 'BUS', -0.38, 2.15, 0.32, { z: 0.12, step: 0.93, seed: 5, t: 0.17, kinds: [0], wild: 0.5 });
    on(b, [0, 0, 0.14], Math.PI, () =>
      scrap(b, 'BUS', -0.38, 2.15, 0.32, { z: 0.12, step: 0.93, seed: 5, t: 0.17, kinds: [0], wild: 0.5 })
    );
    b.mt = 2;
    board(b, [-0.42, 1.72, 0.07], [0.42, 1.75, 0.07], 0.22, 0.04, WOODS[2]);
    b.mt = 4;
    b.cyl(0.03, 0.1, 0.13, BRASS, 0.3, 1.5, 0.1, [0, 0, 0], { seg: 22 });
    b.blob(0.03, '#57524c', 0.3, 1.42, 0.1);
    b.mt = 5;
    b.beam([0.3, 1.42, 0.1], [0.3, 1.2, 0.1], 0.008, CREAM, { seg: 5 });
    b.mt = 3;
    for (let i = 0; i < 5; i++)
      b.blob(0.11, '#8d877b', Math.cos(i * 1.3) * 0.15, 0.03, Math.sin(i * 1.3) * 0.15, [1, 0.7, 1], { rough: 0.1 });
  };

  let bench = null,
    spot = null,
    bus = null,
    P = null,
    built = 0;
  // the land a stop is on may not have been built yet
  const there = i => (i === 3 || i === 6 ? X.jest().ready : !i || i > 3 ? rip.ready : true);
  const posts = STOPS.map(() => null),
    col = [];
  let col2 = [];
  const C = { at: -1, ph: '', t: 0, to: 0, x: 0, z: 0, a: 0, y: 0, roll: 0, off: 0 },
    groundAt = (x, z, a) => {
      const s = Math.sin(a),
        c = Math.cos(a),
        h = k => W.heightAt(x + s * k, z + c * k),
        f = h(1.6),
        r = h(-1.45);
      return [(f + r) / 2, Math.atan2(f - r, 3.05)];
    };
  // it is solid where it stands, and nowhere while it drives
  const solid = onIt => {
    for (const c of col2) c.y0 = c.y1 = -999;
    col2 = [];
    if (!onIt) return;
    const s = Math.sin(C.a),
      c = Math.cos(C.a);
    for (const k of [-1.75, -0.9, 0, 0.9, 1.75])
      col2.push({ t: 0, x: C.x + s * k, z: C.z + c * k, r: 1.0, y0: C.y - 1, y1: C.y + 2.5 });
    W.addCol(col2);
  };
  const park = i => {
    const [, [x, z], a] = STOPS[i];
    C.at = i;
    C.x = x;
    C.z = z;
    C.a = a;
    C.off = 0;
    C.ph = '';
    solid(true);
  };
  function makeBus() {
    bus = new THREE.Group();
    bus.visible = false;
    scene.add(bus);
    const body = J(bus, shellOf, 7800);
    P = {
      body,
      wh: [],
      juice: J(body, jars, 7803, -0.25, FL + 0.12, 0.5),
      steer: J(body, bars, 7804, 1.58, 1.24, -0.42),
      prop: J(bus, prop, 7805, 1.6, 0, 0.86)
    };
    P.steer.rotation.z = 0.5;
    for (const [i, [x, z]] of [
      [1.6, 0.88],
      [1.6, -0.88],
      [-1.46, 0.88],
      [-1.46, -0.88]
    ].entries())
      P.wh.push(J(bus, i ? wheelB(Math.sign(z)) : spool, 7806 + i, x, 0.41, z));
    park(st().bus % STOPS.length);
  }
  const stand = i => {
    const [, [x, z], a] = STOPS[i],
      m = mesh(sign, 7820 + i);
    let q = null;
    for (const [f, r] of [
      [3.3, 1.5],
      [3.3, -1.5],
      [-3.3, 1.5],
      [-3.3, -1.5],
      [3.8, 0]
    ]) {
      const px = x + Math.sin(a) * f + Math.cos(a) * r,
        pz = z + Math.cos(a) * f - Math.sin(a) * r,
        y = W.heightAt(px, pz);
      tmp.set(px, y + 0.8, pz);
      if (y > 0.1 && !W.collideBody(tmp, y + 0.1, 1.6, 0.3)) {
        q = V(px, y, pz);
        break;
      }
    }
    q ||= V(x + Math.sin(a) * 3.3, W.heightAt(x, z), z + Math.cos(a) * 3.3);
    m.position.copy(q);
    m.rotation.y = a + Math.PI;
    scene.add(m);
    W.addCol([{ t: 0, x: q.x, z: q.z, r: 0.12, y0: q.y - 1, y1: q.y + 2.4 }]);
    posts[i] = { m, p: q.clone().setY(q.y + 1.3) };
  };

  // ---- the dog
  const tin = b => {
    b.mt = 7;
    b.cyl(0.165, 0.165, 0.46, TEAL, 0, 0, 0, [Math.PI / 2, 0, 0], { seg: 30, vary: 0.06 });
    b.mt = 4;
    for (const z of [-0.23, -0.05, 0.12, 0.23])
      b.add(new Ring(0.166, 0.011, 6, 32), z === -0.23 || z === 0.23 ? '#c2bbad' : '#2f7a75', [0, 0, z]);
    b.mt = 7;
    b.cyl(0.1, 0.1, 0.36, CREAM, 0.1, 0.06, 0, [Math.PI / 2, 0, 0], { seg: 20 });
    on(b, [0.168, -0.01, 0], [0, Math.PI / 2, 0], () =>
      scrap(b, 'TOFU', -0.17, -0.07, 0.12, { z: 0.005, t: 0.16, seed: 2, wild: 0.6 })
    );
    b.mt = 4;
    for (const [x, z] of [
      [0.1, 0.17],
      [-0.1, 0.17],
      [0.1, -0.17],
      [-0.1, -0.17]
    ])
      b.cyl(0.04, 0.04, 0.05, BRASS, x, -0.13, z, [0, 0, 0], { seg: 14 });
    b.cyl(0.06, 0.07, 0.1, '#8f887d', 0, 0.1, 0.22, [0.7, 0, 0], { seg: 18 });
    b.mt = 5;
    b.add(new Ring(0.085, 0.022, 7, 24), RED, [0, 0.15, 0.27], [0.85, 0, 0]);
    b.mt = 4;
    b.cyl(0.035, 0.035, 0.012, '#f0c04a', 0, 0.07, 0.34, [1.2, 0, 0], { seg: 18 });
  };
  const kettle = b => {
    b.mt = 4;
    b.blob(0.145, '#b8b3a7', 0, 0.05, 0, [1, 0.92, 1], { rough: 0 });
    b.cyl(0.085, 0.1, 0.16, '#b8b3a7', 0, 0.0, 0.15, [Math.PI / 2, 0, 0], { seg: 24 });
    b.add(new Ring(0.087, 0.012, 6, 26), BRASS, [0, 0, 0.225]);
    b.mt = 8;
    b.blob(0.042, '#201d20', 0, 0.035, 0.245, [1.25, 0.9, 0.8]);
    b.mt = 4;
    b.cyl(0.05, 0.06, 0.025, BRASS, 0, 0.185, -0.01, [0, 0, 0], { seg: 20 });
    b.blob(0.022, '#57524c', 0, 0.21, -0.01);
    for (const e of [-1, 1]) {
      b.mt = 4;
      b.cyl(0.045, 0.05, 0.04, e > 0 ? BRASS : '#8f887d', e * 0.066, 0.09, 0.115, [Math.PI / 2 - 0.15, 0, 0], {
        seg: 20
      });
      b.mt = 1;
      b.blob(0.038, '#fff0c0', e * 0.066, 0.093, 0.135, [1, 1, 0.5], { glow: 0.7, vary: 0 });
      b.blob(0.018, '#1c1716', e * 0.063, 0.093, 0.153, [1, 1.1, 0.5], { vary: 0 });
    }
  };
  const ear = e => b => {
    b.mt = 4;
    b.tube(
      [
        [0, 0, 0],
        [e * 0.03, 0.03, 0],
        [e * 0.05, 0.0, 0]
      ],
      0.01,
      0.01,
      '#8f887d',
      { per: 3, seg: 7 }
    );
    b.blob(0.062, e > 0 ? '#b9b2a4' : RED, e * 0.07, -0.07, 0.005, [0.5, 1.35, 0.9]);
  };
  const leg4 = b => {
    b.mt = 4;
    b.cyl(0.02, 0.02, 0.12, '#8f887d', 0, -0.05, 0, [0, 0, 0], { seg: 10 });
    for (let i = 0; i < 4; i++)
      b.add(new Ring(0.029, 0.008, 5, 16), '#c2bbad', [0, -0.02 - i * 0.025, 0], [Math.PI / 2, 0, 0]);
    b.mt = 2;
    b.cyl(0.03, 0.02, 0.15, '#c29a63', 0, -0.16, 0, [0, 0, 0], { seg: 14 });
    b.mt = 8;
    b.blob(0.04, '#37343a', 0, -0.235, 0.012, [1, 0.6, 1.25]);
  };
  const tail = b => {
    b.mt = 4;
    const Q = [];
    for (let i = 0; i <= 40; i++) {
      const a = (i / 40) * TAU * 5;
      Q.push([Math.cos(a) * 0.022, (i / 40) * 0.24, Math.sin(a) * 0.022]);
    }
    b.tube(Q, 0.007, 0.007, '#c2bbad', { per: 1, seg: 6 });
    b.mt = 5;
    b.blob(0.035, RED, 0, 0.26, 0);
  };
  const basketB = b => {
    b.mt = 2;
    for (let i = 0; i < 5; i++)
      b.add(
        new Ring(0.13 + i * 0.004, 0.014, 6, 28),
        i % 2 ? '#c9a878' : '#a98352',
        [0, 0.17 + i * 0.026, -0.06],
        [Math.PI / 2, 0, 0],
        [1, 1.25, 1]
      );
    b.cyl(0.13, 0.13, 0.02, '#8d6c49', 0, 0.165, -0.06, [0, 0, 0], { seg: 24 });
    b.mt = 4;
    b.add(new Ring(0.05, 0.016, 6, 18), BRASS, [0.03, 0.24, -0.03], [1, 0.4, 0]);
    b.cyl(0.02, 0.02, 0.14, '#c2bbad', -0.05, 0.25, -0.1, [0.5, 0, 0.5], { seg: 9 });
  };
  const noseB = b => {
    b.mt = 4;
    b.cyl(0.06, 0.02, 0.09, BRASS, 0, 0.035, 0.3, [Math.PI / 2, 0, 0], { seg: 22 });
    b.add(new Ring(0.06, 0.01, 6, 24), '#f0dcb0', [0, 0.035, 0.345]);
  };
  let dog = null,
    D = null;
  const S = {
    p: V(),
    face: 0,
    v: 0,
    ph: 0,
    sit: 0,
    hop: 0,
    bark: 0,
    wag: 1,
    goal: null,
    kind: '',
    wait: 0,
    say: 0,
    far: 0,
    pet: 0,
    y: 0,
    new: 0
  };
  function makeDog() {
    dog = new THREE.Group();
    scene.add(dog);
    const body = J(dog, tin, 7840, 0, 0.42, 0),
      head = J(body, kettle, 7841, 0, 0.24, 0.33);
    D = {
      body,
      head,
      eL: J(head, ear(1), 7842, 0.11, 0.13, -0.02),
      eR: J(head, ear(-1), 7843, -0.11, 0.13, -0.02),
      tail: J(body, tail, 7844, 0, 0.1, -0.24),
      legs: [
        [0.1, 0.16],
        [-0.1, 0.16],
        [0.1, -0.16],
        [-0.1, -0.16]
      ].map(([x, z], i) => J(body, leg4, 7845 + i, x, -0.14, z)),
      basket: J(body, basketB, 7850),
      nose: J(head, noseB, 7851)
    };
    dog.scale.setScalar(1.25);
    S.p.copy(me.p);
    near(1.6);
  }
  const near = d => {
    for (let i = 0; i < 9; i++) {
      const a = me.yaw + 0.7 + i * 0.7,
        x = me.p.x + Math.sin(a) * d,
        z = me.p.z + Math.cos(a) * d,
        y = W.below(x, me.p.y + 0.3, z).y;
      tmp.set(x, y + 0.4, z);
      if (y > -0.35 && Math.abs(y - me.p.y) < 2.6 && !W.collideBody(tmp, y + 0.1, 0.6, 0.25)) {
        S.p.set(x, y, z);
        S.goal = null;
        S.v = 0;
        return true;
      }
    }
    return false;
  };
  const bark = () => {
    S.bark = 1;
    const d = S.p.distanceTo(me.p);
    if (d < 22) {
      const v = 1 - d / 26;
      snd.note(1, 0.09 * v, 0.07);
      setTimeout(() => snd.note(3, 0.08 * v, 0.06), 120);
    }
  };
  const ride = (i, go) => {
    C.ph = 'out';
    C.t = 0;
    C.to = i;
    C.go = go;
    solid(false);
    snd.clunk(1);
    snd.growl?.(0.25);
    kids.act?.('board');
  };
  const roof = v => {
    const s = Math.sin(C.a),
      c = Math.cos(C.a);
    return v.set(C.x + s * (C.off + 0.2), C.y + 2.62 + (kids.on ? kids.floor : 0.9), C.z + c * (C.off + 0.2));
  };
  const api = {
    st,
    has,
    fitted,
    runs,
    S,
    C,
    get spot() {
      return spot;
    },
    get bus() {
      return bus;
    },
    get dog() {
      return dog;
    },
    get riding() {
      return C.ph === 'out' || C.ph === 'in';
    },
    posts,
    STOPS,
    make(id, cost) {
      const r = st();
      if (r.made.includes(id)) return;
      r.made.push(id);
      r.scrap -= cost;
      snd.clunk(0.9);
      snd.chord([0, 4, 7, 11], 0.06, 0.08);
      if (id === 'dog') {
        S.new = 1;
      }
    },
    fit() {
      const r = st(),
        q = PARTS.filter(p => r.made.includes(p[0]) && !r.fit.includes(p[0]));
      if (!q.length) {
        X.say('It needs a wheel, a battery and something to steer with. The workbench in Ripio could make them.', 6);
        return;
      }
      for (const p of q) r.fit.push(p[0]);
      snd.clunk(1);
      snd.tink(1);
      if (runs()) {
        snd.chord([0, 4, 7, 12, 16], 0.1, 0.09);
        snd.coin(1);
        X.pay(me.p.clone(), 15);
        X.say('It runs. The bus that never came is here. Get on and choose a stop.', 7);
      } else {
        const n = PARTS.length - r.fit.length;
        X.say(`That fits. ${n} more ${n === 1 ? 'part' : 'parts'} to go.`, 5);
      }
      X.store();
    },
    ring(i) {
      snd.chord([7, 7, 12], 0.09, 0.06);
      solid(false);
      park(i);
      solid(false);
      C.ph = 'come';
      C.t = 0;
      C.off = -6;
      st().bus = i;
      X.store();
    },
    ride,
    all() {
      const r = st();
      for (const p of [...PARTS, ...DOG]) if (!r.made.includes(p[0])) r.made.push(p[0]);
      r.fit = PARTS.map(p => p[0]);
      X.store();
    },
    see(see) {
      if (spot && me.p.distanceToSquared(spot) < 60)
        see(spot, 2.8, 0, { x: () => X.shop(), say: 'Use the workbench', p: spot });
      if (bus && !C.ph) {
        tmp.set(C.x, C.y + 1.3, C.z);
        if (tmp.distanceToSquared(me.p) < 60) {
          const p = tmp.clone(),
            q = Math.max(1, p.distanceTo(me.p) - 1.2);
          p.lerp(me.p, 1 - Math.min(1, 1.5 / q));
          see(
            p,
            3.1,
            0,
            runs()
              ? { x: () => X.stops(), say: 'Get on the bus', p }
              : {
                  x: () => api.fit(),
                  say: PARTS.some(o => has(o[0]) && !fitted(o[0])) ? 'Fit what you made' : 'Look at the bus',
                  p
                }
          );
        }
      }
      if (runs())
        for (const [i, o] of posts.entries())
          if (o && C.at !== i && !C.ph) see(o.p, 2.6, 0, { x: () => api.ring(i), say: 'Ring for the bus', p: o.p });
      if (dog?.visible && S.sit > 0.8 && S.pet <= 0)
        see(
          tmp
            .copy(S.p)
            .setY(S.p.y + 0.6)
            .clone(),
          1.9,
          2,
          {
            x: () => {
              S.pet = 2.4;
              S.hop = 1;
              bark();
              if (!st().petted) {
                st().petted = 1;
                X.say('It hums like a fridge. That means it is happy.', 4);
                X.store();
              }
            },
            say: 'Pet the dog',
            p: S.p
          }
        );
    },
    tick(dt, T, go) {
      if (!bench && rip.turn()) {
        const y =
          Math.max(
            W.heightAt(BENCH.x, BENCH.z),
            W.heightAt(BENCH.x - 1.2, BENCH.z),
            W.heightAt(BENCH.x + 1.2, BENCH.z)
          ) - 0.01;
        bench = mesh(table, 7830);
        bench.position.set(BENCH.x, y, BENCH.z);
        scene.add(bench);
        W.addCol([
          { t: 1, x: BENCH.x, z: BENCH.z - 0.05, w: 1.6, d: 0.6, y0: y - 1, y1: y + 1 },
          { t: 0, x: BENCH.x - 1.95, z: BENCH.z - 0.1, r: 0.4, y0: y - 1, y1: y + 0.5 }
        ]);
        spot = V(BENCH.x, y + 1.15, BENCH.z + 0.9);
        return;
      }
      for (let i = 0; i < STOPS.length; i++)
        if (!posts[i] && there(i) && Math.hypot(STOPS[i][1][0] - me.p.x, STOPS[i][1][1] - me.p.z) < 70) {
          stand(i);
          return;
        }
      if (
        !bus &&
        (rip.ready || runs()) &&
        there(st().bus) &&
        Math.hypot(STOPS[st().bus][1][0] - me.p.x, STOPS[st().bus][1][1] - me.p.z) < 90
      ) {
        makeBus();
        return;
      }
      if (bus) {
        if (C.ph) {
          C.t += dt;
          if (C.ph === 'come') {
            C.off = -6 * (1 - sm(C.t / 2.2)) ** 1.4;
            if (C.t > 2.2) {
              park(C.at);
              snd.clunk(0.5);
            }
          } else if (C.ph === 'out') {
            const u = cl((C.t - 0.9) / 1.5);
            C.off = 5 * u * u * u;
            if (C.t > 2.1 && !C.sent) {
              C.sent = 1;
              const i = C.to,
                [, [x, z], a] = STOPS[i],
                y = W.heightAt(x, z);
              C.go(
                V(x - Math.sin(a) * 5, y + 3.6, z - Math.cos(a) * 5),
                V(x + Math.sin(a) * 9, y + 2, z + Math.cos(a) * 9)
              ).then(
                () => {
                  if (!there(i)) {
                    C.sent = 0;
                    park(C.at);
                    return;
                  }
                  park(i);
                  solid(false);
                  C.ph = 'in';
                  C.t = 0;
                  C.off = -6;
                  C.sent = 0;
                  st().bus = i;
                  X.store();
                },
                () => {
                  C.sent = 0;
                  park(C.at);
                }
              );
            }
          } else if (C.ph === 'in') {
            C.off = -6 * (1 - sm(C.t / 2.4)) ** 1.4;
            if (C.t > 2.5) {
              park(C.at);
              snd.clunk(0.6);
              const s = Math.sin(C.a),
                c = Math.cos(C.a);
              let ok = null;
              for (const e of [1, -1])
                for (const k of [0, 1.2, -1.2]) {
                  if (ok) break;
                  const x = C.x + s * k + c * 2.1 * e,
                    z = C.z + c * k - s * 2.1 * e,
                    y = W.heightAt(x, z);
                  tmp.set(x, y + 0.9, z);
                  if (y > -0.1 && !W.collideBody(tmp, y + 0.1, 1.5, 0.35)) ok = V(x, y, z);
                }
              ok ||= V(C.x + s * 3.4, W.heightAt(C.x + s * 3.4, C.z + c * 3.4), C.z + c * 3.4);
              me.p.copy(ok);
              me.p.y += (kids.on ? kids.floor : 1.2) + 0.02;
              me.v.set(0, 0, 0);
              kids.deck = null;
              kids.act?.('off');
              if (dog) near(1.5);
              X.say(`${STOPS[C.at][0]}. Mind the step.`, 3);
            }
          }
          if (api.riding && !C.sent) {
            const { x, y, z } = me.p;
            roof(me.p);
            me.v.set(0, 0, 0);
            // the roof is the floor now, and the feet go with it
            if (kids.deck === C.y + 2.62) kids.ride?.(me.p.x - x, me.p.y - y, me.p.z - z, 0, me.p, 0);
            kids.deck = C.y + 2.62;
          } else if (kids.deck) kids.deck = null;
        }
      }
      // the dog keeps up, looks about, and has opinions
      const want = use('dog');
      if (want && !dog && go) makeDog();
      if (!dog) return;
      const hide = !want || X.busy();
      if (want && api.riding && home(C)) {
        dog.visible = true;
        const s = Math.sin(C.a),
          c = Math.cos(C.a);
        S.p.set(C.x + s * (C.off - 0.55), C.y + 2.55, C.z + c * (C.off - 0.55));
        S.face = C.a;
        S.sit = 1;
        S.v = 0;
        S.hop = 0;
        S.kind = '';
        S.goal = null;
        return;
      }
      if (hide || (api.riding && S.away)) {
        dog.visible = false;
        S.away = 1;
        return;
      }
      if (S.away) {
        S.away = 0;
        if (home(me.p)) near(1.6);
        else S.p.set(GATE.x, W.heightAt(GATE.x, GATE.z), GATE.z);
      }
      dog.visible = true;
      if (!go) return;
      if (S.new) {
        S.new = 0;
        S.hop = 1;
        near(1.5);
        bark();
        X.say('The tin gets up, shakes itself, and looks at you. TOFU, says the side of it.', 6);
      }
      S.pet = Math.max(0, S.pet - dt);
      S.wait -= dt;
      const out = !home(me.p);
      if (out) {
        if (S.p.distanceTo(me.p) > 70) S.p.set(GATE.x, W.heightAt(GATE.x, GATE.z), GATE.z);
        if (!S.bye) {
          S.bye = 1;
          X.once('dogstay', 'The dog sits down at the gate. Ripio is home.', 4);
        }
      } else S.bye = 0;
      const d = out ? 0 : S.p.distanceTo(me.p);
      if (d > (S.kind ? 20 : 13) || Math.abs(S.p.y - me.p.y) > 7) {
        S.far += dt;
        if (S.far > 1.2 && near(2.2)) {
          S.far = 0;
          S.wait = 0.8;
          S.hop = 0.6;
        }
      } else S.far = 0;
      if (S.wait <= 0) {
        S.wait = 0.5;
        S.goal = null;
        S.kind = '';
        if (use('basket') && !S.pet && !out) {
          let b = null,
            q = 15;
          for (const o of junk.bits) {
            if (o.t > 0 || o.p.distanceTo(me.p) > 11) continue;
            const k = o.p.distanceTo(S.p);
            if (k < q) {
              q = k;
              b = o;
            }
          }
          if (b) {
            S.goal = b.p;
            S.kind = 'bit';
            S.bit = b;
          }
        }
        if (!S.goal && use('nose') && !S.pet && !out) {
          let b = null,
            q = 48;
          for (const o of finds.marks()) {
            if (!home(o)) continue;
            const k = o.distanceTo(me.p);
            if (k < q) {
              q = k;
              b = o;
            }
          }
          if (b) {
            S.kind = 'bag';
            S.end = b;
            const k = Math.min(1, 7 / Math.max(0.1, q));
            S.goal = t2.copy(me.p).lerp(b, k).clone();
            if (S.smelt !== b.x) {
              S.smelt = b.x;
              bark();
              X.say('The dog smells something lost.', 3.5);
            }
          }
        }
      }
      const g = S.goal || (out ? GATE : me.p),
        dx = g.x - S.p.x,
        dz = g.z - S.p.z,
        r = Math.hypot(dx, dz),
        stop = S.kind === 'bit' ? 0.35 : S.kind === 'bag' ? 0.9 : 1.9,
        run = S.pet ? 0 : r > stop + (S.v > 0.3 ? 0 : 0.7) ? cl((r - stop) * 2.2, 1.4, 8.6) : 0;
      S.v += (run - S.v) * damp(run > S.v ? 5 : 9, dt);
      if (S.kind === 'bit' && r < 0.7) {
        const b = S.bit;
        if (b.t <= 0) {
          junk.take(b);
          S.hop = 0.8;
          bark();
        }
        S.goal = null;
        S.wait = 0.3;
        S.kind = '';
      }
      if (S.kind === 'bag' && r < 1.1) {
        S.say -= dt;
        if (S.say <= 0) {
          S.say = 3.4;
          bark();
          S.hop = 0.5;
        }
      }
      if (r > 0.25 && (run || S.kind !== '')) S.face += wrap(Math.atan2(dx, dz) - S.face) * damp(S.v > 1 ? 8 : 4, dt);
      else if (S.v < 0.2) S.face += wrap(Math.atan2(me.p.x - S.p.x, me.p.z - S.p.z) - S.face) * damp(2.5, dt);
      S.dodge = Math.max(0, (S.dodge || 0) - dt);
      if (S.v > 0.05) {
        const ox = S.p.x,
          oz = S.p.z;
        if (S.dodge > 0) S.face += S.side * dt * 5;
        tmp.set(S.p.x + Math.sin(S.face) * S.v * dt, S.p.y + 0.45, S.p.z + Math.cos(S.face) * S.v * dt);
        W.collideBody(tmp, S.p.y + 0.12, 0.55, 0.26);
        const y = W.below(tmp.x, S.p.y + 0.75, tmp.z).y;
        if (y - S.p.y < 0.62) {
          S.p.x = tmp.x;
          S.p.z = tmp.z;
          S.y = y;
        } else S.y = S.p.y;
        // something in the way: round it, and if that does not work, turn up on the other side of it
        const made = Math.hypot(S.p.x - ox, S.p.z - oz);
        S.stuck = made < S.v * dt * 0.45 ? (S.stuck || 0) + dt : Math.max(0, (S.stuck || 0) - dt * 0.4);
        if (S.stuck > 0.25 && S.dodge <= 0 && S.stuck < 1) {
          S.side = S.side > 0 ? -1 : 1;
          S.dodge = 0.45;
        }
        if (S.stuck > 1.3) {
          S.stuck = 0;
          if (S.kind) {
            S.kind = '';
            S.goal = null;
            S.wait = 4;
          }
          if (r > 3 || d > 6) {
            near(2.2);
            S.hop = 0.5;
          }
        }
      } else S.y = W.below(S.p.x, S.p.y + 0.6, S.p.z).y;
      const gy = Math.max(S.y, -0.16);
      S.p.y += (gy - S.p.y) * damp(gy > S.p.y ? 16 : 10, dt);
      S.sit += ((S.v < 0.15 ? 1 : 0) - S.sit) * damp(S.v < 0.15 ? 2.2 : 12, dt);
      S.ph += S.v * dt * 6.2;
      S.hop = Math.max(0, S.hop - dt * 2.1);
      S.bark = Math.max(0, S.bark - dt * 3.2);
    },
    show(dt, T, eye) {
      for (const o of posts) if (o) o.m.visible = o.p.distanceTo(eye) < 70;
      if (bench) bench.visible = Math.hypot(BENCH.x - eye.x, BENCH.z - eye.z) < 75;
      if (bus) {
        const x = C.x + Math.sin(C.a) * C.off,
          z = C.z + Math.cos(C.a) * C.off,
          [y, p] = groundAt(x, z, C.a),
          mv = C.ph ? 1 : 0;
        C.y = y;
        bus.visible = Math.hypot(x - eye.x, z - eye.z) < 110;
        bus.position.set(x, y, z);
        bus.rotation.set(0, C.a - Math.PI / 2, p, 'YXZ');
        const f = fitted('wheel'),
          idle = runs() ? 1 : 0,
          sh = idle * (0.006 + mv * 0.012);
        P.body.position.y = Math.sin(T * 31) * sh + (f ? 0 : -0.04);
        P.body.rotation.set(
          (f ? 0 : 0.045) + Math.sin(T * 4.3) * mv * 0.018,
          0,
          (f ? 0 : -0.02) + Math.sin(T * 27) * sh * 0.5
        );
        P.wh[0].visible = f;
        P.prop.visible = !f;
        P.juice.visible = fitted('juice');
        P.steer.visible = fitted('steer');
        for (const q of P.wh) q.rotation.z = -C.off / 0.41;
      }
      if (!dog?.visible) return;
      const k = Math.min(1, S.v / 1.2),
        q = S.ph,
        sit = S.sit * (S.pet ? 0.4 : 1),
        jump = Math.sin(Math.min(1, S.hop) * Math.PI) * 0.28;
      dog.position.copy(S.p).setY(S.p.y + jump);
      dog.rotation.y = S.face;
      D.body.position.y = 0.42 - sit * 0.07 + Math.abs(Math.sin(q)) * 0.035 * k + Math.sin(T * 2.1) * 0.004;
      D.body.rotation.set(-sit * 0.42 + Math.sin(q * 2) * 0.05 * k, 0, Math.sin(q) * 0.045 * k);
      D.legs.forEach((l, i) => {
        const a = q + (i === 0 || i === 3 ? 0 : Math.PI);
        l.rotation.x = Math.sin(a) * 0.75 * k + sit * (i > 1 ? -1.05 : 0.42);
        l.position.y = -0.14 + (i > 1 ? sit * 0.06 : 0);
      });
      tmp.copy(me.p).sub(S.p);
      const look = S.kind ? 0 : cl(wrap(Math.atan2(tmp.x, tmp.z) - S.face), -1, 1);
      D.head.rotation.y += (look * 0.8 - D.head.rotation.y) * damp(6, dt);
      D.head.rotation.x =
        sit * 0.34 -
        S.bark * 0.5 * Math.sin(S.bark * Math.PI) +
        (S.kind === 'bag' ? 0.18 * (1 + Math.sin(T * 9)) * 0.5 : 0);
      D.head.rotation.z = S.sit > 0.7 ? Math.sin(T * 0.7) * 0.16 : 0;
      const e = Math.sin(q * 2 + 0.6) * 0.4 * k + S.hop * 0.8;
      D.eL.rotation.z = e + 0.1;
      D.eR.rotation.z = -e - 0.1;
      D.tail.rotation.set(-0.5, 0, Math.sin(T * (S.pet || S.hop ? 22 : 11)) * (0.35 + (S.pet ? 0.4 : 0)));
      D.basket.visible = use('basket');
      D.nose.visible = use('nose');
    },
    draw(dot, T, eye) {
      if (bus?.visible && runs()) {
        const s = Math.sin(C.a),
          c = Math.cos(C.a);
        for (const e of [-0.66, 0.66]) {
          tmp.set(C.x + s * (C.off + L + 0.14) + c * -e, C.y + 0.9, C.z + c * (C.off + L + 0.14) + s * e);
          dot(tmp, 1.5, 1, 0.86, 0.5, 0.75);
        }
        if (C.ph)
          for (let i = 0; i < 9; i++) {
            const u = (T * 1.3 + i / 9) % 1;
            dot(
              tmp.set(
                C.x + s * (C.off - L - u * 2.4) + Math.sin(i * 5) * 0.3,
                C.y + 0.35 + u * 0.9,
                C.z + c * (C.off - L - u * 2.4)
              ),
              0.5 + u,
              0.62,
              0.95,
              0.4,
              (1 - u) * 0.28
            );
          }
      }
      if (bench?.visible)
        dot(tmp.set(BENCH.x + 1.3, bench.position.y + 1.93, BENCH.z - 0.38), 1.5, 1, 0.74, 0.36, 0.55);
      if (dog?.visible && S.pet > 0)
        for (let i = 0; i < 4; i++) {
          const u = (T * 0.8 + i / 4) % 1;
          dot(
            tmp.set(S.p.x + Math.sin(i * 2 + T) * 0.3, S.p.y + 0.9 + u * 0.7, S.p.z + Math.cos(i * 3) * 0.3),
            0.32 * (1 - u),
            1,
            0.5,
            0.55,
            1 - u
          );
        }
    },
    map(x, Q) {
      if (!bus) return;
      const [u, b] = Q({ x: C.x, z: C.z }),
        a = Math.max(u, 24 - (x.canvas.width - x.canvas.height) / 2); // the bus often stands just off the map
      x.fillStyle = '#f0c04a';
      x.strokeStyle = '#2b1a10';
      x.lineWidth = 3;
      x.beginPath();
      x.roundRect(a - 9, b - 5, 18, 10, 3);
      x.fill();
      x.stroke();
      x.font = '700 15px system-ui,sans-serif';
      x.textAlign = 'center';
      x.strokeText('Bus', a, b - 10);
      x.fillText('Bus', a, b - 10);
    }
  };
  return api;
}
