// Ginger. She builds things in Ripio, and she built most of what still runs there. Her garage stands by the start line; bring her scrap and she makes the juice kart yours.
import * as THREE from 'three';
import { Build } from './models.js';
import { Ring } from './look.js';
import { on, board, cloth, rope, coil, pail, tire, stormLamp, plate } from './kit.js';
import { corr } from './yard.js';
import { scrap } from './letters.js';
import { LOOKS } from './kartlooks.js';
import { BODIES, PART } from './karts.js';
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z),
  TAU = Math.PI * 2,
  cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)),
  sm = t => {
    t = cl(t);
    return t * t * (3 - 2 * t);
  },
  damp = (k, dt) => 1 - Math.exp(-k * dt),
  wrap = a => Math.atan2(Math.sin(a), Math.cos(a));
const SKIN = '#dfa06e',
  SKIN2 = '#c98553',
  HAIR = '#d9571f',
  HAIR2 = '#b9410f',
  DENIM = '#3d5f7a',
  DENIM2 = '#2f4b62',
  TEE = '#f0c04a',
  GLOVE = '#9a6a3a',
  IRON = '#57524c',
  GOLD = '#c98d3a',
  WOODS = ['#a07f58', '#8d6c49', '#b08c62', '#7a5c3e'];
export const GARAGE = { x: 218.3, z: -55.1 },
  COSTK = 10;
// the two parts only she sells, paid in scrap
export const MADE = [
  ['satchel', 8],
  ['goggles', 10],
  ['rocket', 18]
]; // things she makes for a kid and not for a kart
export const RIGS = [
  ['springs', 'Mattress springs', 'Space makes the kart jump, and it lands soft.', 12],
  ['brolly', 'Beach umbrella', 'Opens in the air by itself. Every jump floats.', 16]
];
export const HELLO = [
  '\u00bfEso es lo que me trajiste? Cute. Let\u2019s see if it runs.',
  'I\u2019ve turned chewed gum into jet fuel. You\u2019re easy.',
  'Don\u2019t touch that. Or do. That\u2019s how I learned.',
  'Ripio keeps everything. I just put it back together wrong, on purpose.',
  'Mira, if it rattles, it\u2019s alive.'
];
const BUILT = [
    'No refunds. But if it catches fire, it\u2019s on purpose.',
    'Built to break things beautifully.',
    'Wanna race it? Tag it? Or leave it in the garage?'
  ],
  NEXT = '\u00bfY ahora qui\u00e9n corre?';
export function makeGinger(X, rip, kart) {
  const { scene, W, snd, me, kids, say, small } = X,
    G = X.G,
    tmp = V(),
    t2 = V(),
    st = () => {
      const r = (G().rip ||= {});
      r.karts ||= [];
      r.rigs ||= [];
      r.bodies ||= [];
      r.gear ||= [];
      return r;
    };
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
  const root = new THREE.Group(),
    her = new THREE.Group();
  root.visible = false;
  scene.add(root);
  const lamps = [];
  let at = null,
    P = null,
    spot = null,
    gy = 0;
  const S = { w: 0, face: 0, head: 0, nod: 0, tool: 0, blink: 2, wave: 0, met: 0, who: null, line: 0, hop: 0 },
    sparks = Array.from({ length: small ? 30 : 60 }, () => ({ t: 1, p: V(), v: V() }));
  let si = 0;
  const spark = (p, n) => {
    for (let i = 0; i < n; i++) {
      const s = sparks[si++ % sparks.length];
      s.t = 0;
      s.p.copy(p);
      const a = Math.random() * TAU;
      s.v.set(
        Math.cos(a) * (1 + Math.random() * 2.4),
        1.2 + Math.random() * 3,
        Math.sin(a) * (1 + Math.random() * 2.4)
      );
    }
  };
  // ---- the garage: three walls of whatever was flat, a roof that leaks where she is not
  function shed(b) {
    b.mt = 2;
    for (const [x, z, h] of [
      [-2.5, -2.2, 3.1],
      [2.5, -2.2, 3.0],
      [-2.5, 1.8, 3.35],
      [2.5, 1.8, 3.25],
      [0, -2.25, 3.1]
    ])
      b.tube(
        [
          [x, -0.15, z],
          [x + 0.04, h * 0.5, z + 0.03],
          [x, h, z]
        ],
        0.1,
        0.08,
        '#6d5239',
        { per: 4 }
      );
    for (const [a, c] of [
      [
        [-2.9, 3.34, 1.8],
        [2.9, 3.24, 1.8]
      ],
      [
        [-2.8, 3.06, -2.2],
        [2.8, 3.0, -2.2]
      ],
      [
        [-2.5, 3.36, 2.0],
        [-2.5, 3.04, -2.5]
      ],
      [
        [2.5, 3.26, 2.0],
        [2.5, 2.98, -2.5]
      ]
    ])
      b.tube([a, c.map((v, i) => (v + a[i]) / 2 - (i === 1 ? 0.03 : 0)), c], 0.085, 0.075, '#7a5c3e', { per: 4 });
    for (let i = 0; i < 7; i++)
      board(
        b,
        [-2.4 + i * 0.8, 0.012, -2.1],
        [-2.4 + i * 0.8 + (b.R() - 0.5) * 0.06, 0.012, 1.7],
        0.76,
        0.05,
        WOODS[i % 4]
      );
    // back wall: tin and a car bonnet; left wall: two car doors over planks; right wall: a garage shutter that no longer shuts
    b.mt = 7;
    on(b, [0, 0.05, -2.3], 0, () =>
      corr(b, -2.5, 2.5, 0, 2.95, ['#7f8f6a', '#a5643a', '#8d979b', '#3f7f8a', '#a5643a'])
    );
    on(b, [-2.56, 0, -0.2], Math.PI / 2, () => {
      b.mt = 2;
      for (let i = 0; i < 8; i++)
        board(
          b,
          [-1.9, 0.2 + i * 0.24, 0],
          [1.9, 0.2 + i * 0.24 + (b.R() - 0.5) * 0.03, 0],
          0.22,
          0.05,
          WOODS[(i * 3) % 4]
        );
      b.mt = 7;
      for (const [x, c] of [
        [-0.95, '#c8402f'],
        [0.85, '#3f9a94']
      ]) {
        plate(
          b,
          [
            [-0.72, 0],
            [-0.72, 0.66],
            [-0.5, 1.18],
            [0.46, 1.18],
            [0.7, 0.7],
            [0.7, 0]
          ].map(([p, q]) => [p + x, q + 1.5]),
          0.03,
          0.1,
          c,
          {
            bevel: 0.02,
            holes: [
              [
                [-0.56, 0.68],
                [-0.42, 1.08],
                [0.38, 1.08],
                [0.54, 0.7]
              ].map(([p, q]) => [p + x, q + 1.5])
            ]
          }
        );
        b.mt = 4;
        b.box(0.2, 0.05, 0.05, '#d6cfc0', x + 0.48, 2.0, 0.13, [0, 0, 0], { bevel: 0.015 });
        b.mt = 7;
      }
    });
    on(b, [2.56, 0.05, -0.2], -Math.PI / 2, () =>
      corr(b, -1.95, 1.95, 0, 2.5, ['#b08a3c', '#8a4f38', '#b08a3c', '#7d868c'])
    );
    // the roof, patched
    b.mt = 7;
    for (const [i, c] of ['#8a5238', '#8d979b', '#a5643a', '#6f7a5a', '#8a5238'].entries()) {
      const x0 = -2.95 + i * 1.19;
      cloth(
        b,
        (u, v) => {
          const x = x0 + u * 1.24;
          return [x, 3.5 - v * 0.42 - (x + 2.9) * 0.018 + Math.sin(u * 30) * 0.03 + (i % 2) * 0.02, 2.45 - v * 5.1];
        },
        small ? 20 : 34,
        4,
        c,
        { th: 0.022 }
      );
    }
    b.mt = 5;
    cloth(
      b,
      (u, v) => [0.4 + u * 1.6, 3.52 - v * 0.14 + Math.sin(u * 3.1) * 0.02, 1.6 - v * 1.5],
      8,
      6,
      (u, v) => ((Math.floor(u * 6) + Math.floor(v * 6)) % 2 ? '#c8402f' : '#efe3c8'),
      { th: 0.012 }
    );
    for (const [x, z] of [
      [-1.7, 0.6],
      [1.6, -0.9]
    ]) {
      tire(b, x, 3.55, z, [Math.PI / 2 + 0.08, 0, 0], 0.4);
    }
    // her name, out of whatever she had on the bench that day
    b.mt = 2;
    board(b, [-1.95, 3.78, 2.3], [1.9, 3.86, 2.3], 0.74, 0.06, '#3f3a40');
    for (const x of [-1.5, 1.4]) b.beam([x, 3.2, 2.05], [x, 4.15, 2.27], 0.04, '#6d5239', { seg: 7 });
    on(b, [0, 0, 2.3], [0, 0, 0.02], () => scrap(b, 'GINGER', -1.6, 3.55, 0.58, { z: 0.07, t: 0.15, seed: 11 }));
    // a bench along the left wall, with a vice, and everything she could not find a place for
    on(b, [-1.95, 0, -0.3], 0, () => {
      b.mt = 2;
      for (let i = 0; i < 3; i++)
        board(b, [-0.26 + i * 0.26, 0.92, -1.6], [-0.26 + i * 0.26, 0.92, 1.5], 0.25, 0.06, WOODS[i]);
      for (const z of [-1.45, 1.35]) for (const x of [-0.28, 0.28]) b.box(0.09, 0.9, 0.09, '#6d5239', x, 0.45, z);
      board(b, [0, 0.3, -1.5], [0, 0.3, 1.4], 0.5, 0.04, WOODS[3]);
      b.mt = 4;
      b.box(0.16, 0.14, 0.22, '#3f6f8a', 0.18, 1.03, 1.1, [0, 0, 0], { bevel: 0.03 });
      b.box(0.18, 0.1, 0.05, '#8f887d', 0.18, 1.14, 1.05);
      b.box(0.18, 0.1, 0.05, '#8f887d', 0.18, 1.14, 1.19);
      b.cyl(0.018, 0.018, 0.3, '#c9c2b4', 0.18, 1.03, 1.3, [Math.PI / 2, 0, 0], { seg: 8 });
      pail(b, -0.1, 0.95, 0.55, 0.62, { fill: '#3a3634' });
      for (let i = 0; i < 6; i++) {
        b.mt = i % 2 ? 2 : 4;
        b.beam(
          [-0.1 + Math.cos(i) * 0.05, 1.1, 0.55 + Math.sin(i) * 0.05],
          [-0.1 + Math.cos(i) * 0.16, 1.42 + (i % 3) * 0.05, 0.55 + Math.sin(i) * 0.15],
          0.014,
          i % 2 ? '#c29a63' : '#c9c2b4',
          { seg: 6 }
        );
      }
      b.mt = 7;
      b.box(0.42, 0.2, 0.24, '#c8402f', 0, 1.05, -0.05, [0, 0.1, 0], { bevel: 0.03 });
      b.mt = 4;
      b.beam([-0.16, 1.2, -0.05], [0.16, 1.2, -0.05], 0.014, '#2f2a28', { seg: 6 });
      for (let i = 0; i < 9; i++)
        b.cyl(
          0.03,
          0.03,
          0.02,
          ['#d8a62e', '#b9b2a4', '#c8402f'][i % 3],
          -0.15 + (i % 3) * 0.1,
          0.965,
          -0.5 - Math.floor(i / 3) * 0.11,
          [0, 0, 0],
          { seg: 6 }
        );
      b.mt = 1;
      b.cyl(0.09, 0.08, 0.24, '#ffab3c', 0.05, 1.07, -1.1, [0, 0, 0], { seg: 20, glow: 0.5 });
      b.mt = 4;
      b.cyl(0.085, 0.085, 0.03, '#8f887d', 0.05, 1.2, -1.1, [0, 0, 0], { seg: 20 });
      for (let i = 0; i < 3; i++) tire(b, 0, 0.42 + i * 0.0, -0.9 + i * 0.62, [0, 0, 0.1], 0.2);
    });
    // tools on the back wall, each inside its own painted outline
    b.mt = 2;
    b.box(2.1, 1.2, 0.05, '#c9a878', 0.95, 1.95, -2.2, [0, 0, 0], { bevel: 0.01 });
    const T = (x, y, r, fn) => on(b, [x, y, -2.16], [0, 0, r], fn);
    T(0.2, 2.05, 0.2, () => {
      b.mt = 4;
      b.box(0.07, 0.5, 0.03, '#b9b2a4', 0, 0, 0.02, [0, 0, 0], { bevel: 0.01 });
      b.add(new Ring(0.07, 0.026, 6, 18), '#b9b2a4', [0, 0.3, 0.02]);
      b.add(new Ring(0.05, 0.022, 6, 16), '#b9b2a4', [0, -0.28, 0.02]);
    });
    T(0.58, 2.0, -0.1, () => {
      b.mt = 2;
      b.cyl(0.022, 0.026, 0.6, '#c29a63', 0, -0.05, 0.03);
      b.mt = 4;
      b.box(0.26, 0.09, 0.08, '#57524c', 0, 0.26, 0.03, [0, 0, 0], { bevel: 0.015 });
    });
    T(1.0, 2.1, 0.1, () => {
      b.mt = 4;
      plate(
        b,
        [
          [-0.34, 0.08],
          [0.26, 0.1],
          [0.26, -0.06],
          [-0.34, -0.03]
        ],
        0,
        0.012,
        '#c2c6c4',
        {}
      );
      b.mt = 2;
      b.add(new Ring(0.085, 0.03, 7, 18), '#a8693c', [0.34, 0.02, 0.01]);
    });
    T(1.5, 2.0, -0.3, () => {
      b.mt = 4;
      for (const e of [-1, 1]) {
        b.tube(
          [
            [e * 0.03, 0.2, 0.02],
            [e * 0.1, 0, 0.02],
            [e * 0.05, -0.26, 0.02]
          ],
          0.022,
          0.02,
          '#c8402f',
          { per: 3 }
        );
        b.beam([e * 0.02, 0.2, 0.02], [-e * 0.03, 0.36, 0.02], 0.02, '#8f887d', { seg: 6 });
      }
    });
    T(0.75, 1.58, 0, () => {
      b.mt = 4;
      for (let i = 0; i < 6; i++)
        b.beam([-0.3 + i * 0.12, 0.08, 0.02], [-0.3 + i * 0.12, -0.1 - i * 0.012, 0.02], 0.012, '#d6cfc0', { seg: 6 });
    });
    // a hoist with an engine on it, two bottles of gas, a fan, and the cat she pretends not to feed: a bowl of it
    b.mt = 4;
    for (let i = 0; i < 11; i++)
      b.add(
        new Ring(0.034, 0.011, 5, 14),
        '#8f887d',
        [1.75, 3.05 - i * 0.065, -1.35],
        [0, i % 2 ? Math.PI / 2 : 0, 0],
        [1, 1.4, 1]
      );
    b.tube(
      [
        [1.75, 2.34, -1.35],
        [1.82, 2.24, -1.35],
        [1.75, 2.16, -1.35],
        [1.69, 2.22, -1.35]
      ],
      0.02,
      0.015,
      '#c9c2b4',
      { per: 3 }
    );
    on(b, [1.75, 1.85, -1.35], [0, 0.5, 0.08], () => {
      b.box(0.56, 0.44, 0.4, '#6b655c', 0, 0, 0, [0, 0, 0], { bevel: 0.05, vary: 0.1 });
      for (let i = 0; i < 4; i++) {
        b.cyl(0.07, 0.07, 0.14, '#8f887d', -0.2 + i * 0.135, 0.28, 0, [0, 0, 0], { seg: 14 });
        b.tube(
          [
            [-0.2 + i * 0.135, 0.05, 0.2],
            [-0.2 + i * 0.135, 0.02, 0.32],
            [-0.1 + i * 0.08, -0.14, 0.36]
          ],
          0.03,
          0.03,
          '#a5643a',
          { per: 3 }
        );
      }
      b.cyl(0.16, 0.16, 0.05, '#3f3a38', 0.32, -0.03, 0, [0, 0, Math.PI / 2], { seg: 24 });
    });
    for (const [x, c] of [
      [2.15, '#3f7f8a'],
      [2.15, '#c8402f']
    ].entries()) {
      const z = 0.55 + x * 0.36;
      b.mt = 7;
      b.cyl(0.15, 0.15, 1.1, c[1], 2.2, 0.6, z, [0, 0, 0], { seg: 24, vary: 0.07 });
      b.blob(0.15, c[1], 2.2, 1.15, z, [1, 0.6, 1]);
      b.mt = 4;
      b.cyl(0.04, 0.05, 0.13, GOLD, 2.2, 1.28, z, [0, 0, 0], { seg: 12 });
      b.add(new Ring(0.05, 0.012, 5, 14), '#2f2a28', [2.2, 1.37, z], [Math.PI / 2, 0, 0]);
    }
    b.mt = 8;
    b.tube(
      [
        [2.2, 1.28, 0.55],
        [1.95, 0.7, 0.9],
        [1.5, 0.1, 1.1],
        [0.6, 0.06, 1.25],
        [-0.1, 0.06, 1.1]
      ],
      0.018,
      0.018,
      '#c8402f',
      { per: 5, seg: 7 }
    );
    for (const [i, y] of [0, 0.22, 0.44].entries()) tire(b, 2.05, 0.13 + y, -1.9 + i * 0.03, [Math.PI / 2, 0, 0], 0.36);
    tire(b, -2.95, 0.36, 1.2, [0, Math.PI / 2, 0.16], 0.38);
    coil(b, 1.3, 0.05, -1.9, 0.22);
    pail(b, 2.1, 0.04, 1.55, 0.8, { fill: '#26221f' });
    // lights: a string of them, each from a different car
    b.mt = 5;
    rope(b, [-2.5, 3.2, 1.9], [2.5, 3.1, 1.9], 0.16, 0.012);
    for (let i = 0; i < 9; i++) {
      const u = (i + 0.5) / 9,
        x = -2.5 + 5 * u,
        y = 3.2 - 0.1 * u - 0.16 * 4 * u * (1 - u) - 0.06;
      b.mt = 1;
      b.blob(0.06, ['#ffd27a', '#ff8a4a', '#ffe6a8', '#8fe0d2'][i % 4], x, y, 1.9, [1, 1.25, 1], {
        glow: 1.15,
        vary: 0
      });
      lamps.push(V(x, y, 1.9));
    }
    b.mt = 4;
    stormLamp(b, 0.2, 2.95, 0.2, 1.3);
    lamps.push(V(0.2, 2.6, 0.2));
    // the trestles in the middle, where the next one is always waiting
    b.mt = 2;
    for (const z of [-0.95, 0.75]) {
      board(b, [0.0, 0.5, z], [1.5, 0.5, z], 0.12, 0.09, WOODS[0]);
      for (const x of [0.1, 1.4])
        for (const e of [-1, 1]) b.beam([x, 0.5, z], [x, 0.02, z + e * 0.24], 0.032, '#6d5239', { seg: 7 });
    }
  }
  // the frame of whatever comes next: branches, one wheel, a good deal of chalk
  const bones = b => {
    b.mt = 2;
    for (const e of [-1, 1])
      b.tube(
        [
          [e * 0.4, 0.33, -1.3],
          [e * 0.43, 0.3, 0],
          [e * 0.37, 0.36, 1.3]
        ],
        0.05,
        0.045,
        '#6d5239',
        { per: 4 }
      );
    for (const z of [-0.66, 0.74])
      b.tube(
        [
          [-0.6, 0.27, z],
          [0, 0.26, z],
          [0.6, 0.27, z]
        ],
        0.042,
        0.038,
        '#6d5239',
        { per: 3 }
      );
    b.mt = 8;
    b.add(new Ring(0.25, 0.03, 8, 34), '#3a373c', [-0.68, 0.3, 0.74], [0, Math.PI / 2, 0]);
    b.mt = 4;
    for (let k = 0; k < 12; k++) {
      const a = (k / 12) * TAU;
      b.beam([-0.68, 0.3, 0.74], [-0.68, 0.3 + Math.sin(a) * 0.23, 0.74 + Math.cos(a) * 0.23], 0.006, '#c9c2b4', {
        seg: 5
      });
    }
  };
  // ---- and herself
  const boots = (b, e) => {
    b.mt = 8;
    on(b, [0, 0, 0.05], 0, () => {
      b.box(0.2, 0.09, 0.36, '#26242a', 0, 0.045, 0, [0, 0, 0], { bevel: 0.03 });
      for (let i = 0; i < 6; i++)
        b.box(0.225, 0.05, 0.03, '#3a373c', 0, 0.028, -0.15 + i * 0.06, [0, e * 0.35, 0], { bevel: 0.008 });
      b.mt = 5;
      b.blob(0.105, '#7d4a2a', 0, 0.13, 0.07, [0.92, 0.72, 1.25]);
      b.cyl(0.088, 0.1, 0.2, '#7d4a2a', 0, 0.21, -0.07, [0, 0, 0], { seg: 20 });
      b.add(new Ring(0.092, 0.02, 6, 22), '#d9b98a', [0, 0.31, -0.07], [Math.PI / 2, 0, 0]);
      for (let i = 0; i < 3; i++)
        b.beam(
          [-0.045, 0.17 + i * 0.04, 0.045 - i * 0.035],
          [0.045, 0.185 + i * 0.04, 0.045 - i * 0.035],
          0.009,
          '#f0c04a',
          { seg: 5 }
        );
    });
  };
  const leg = e => b => {
    b.mt = 5;
    b.tube(
      [
        [0, 0, 0],
        [e * 0.01, -0.2, 0.02],
        [0, -0.4, -0.01]
      ],
      0.105,
      0.09,
      DENIM,
      { per: 5, seg: 18 }
    );
    b.add(new Ring(0.095, 0.022, 6, 24), DENIM2, [0, -0.385, -0.01], [Math.PI / 2, 0, 0]);
    if (e > 0) {
      b.box(0.13, 0.12, 0.02, '#c8402f', 0, -0.2, 0.1, [0, 0, 0.12], { bevel: 0.008 });
      for (let i = 0; i < 4; i++)
        b.beam([-0.06 + i * 0.04, -0.262, 0.113], [-0.06 + i * 0.04, -0.246, 0.113], 0.004, '#f7eedb', { seg: 4 });
    }
    on(b, [0, -0.66, 0.03], 0, () => boots(b, e));
  };
  const trunk = b => {
    b.mt = 5;
    b.blob(0.2, DENIM, 0, 0.04, 0, [1.02, 0.72, 0.82]);
    b.tube(
      [
        [0, 0.02, 0],
        [0, 0.2, 0],
        [0, 0.4, -0.01]
      ],
      0.178,
      0.15,
      TEE,
      { per: 5, seg: 24 }
    );
    for (let i = 0; i < 4; i++)
      b.add(
        new Ring(0.171 - i * 0.006, 0.013, 5, 30),
        '#e07b32',
        [0, 0.17 + i * 0.065, 0],
        [Math.PI / 2, 0, 0],
        [1, 0.97, 1]
      );
    b.blob(0.155, TEE, 0, 0.41, -0.01, [1.18, 0.5, 0.86]);
    // dungarees: bib, straps, a pocket full of pencils
    cloth(
      b,
      (u, v) => {
        const a = (u - 0.5) * 1.75 * (1 - v * 0.25);
        return [Math.sin(a) * 0.187, 0.08 + v * 0.29, Math.cos(a) * 0.185];
      },
      12,
      8,
      DENIM,
      { th: 0.014 }
    );
    cloth(
      b,
      (u, v) => {
        const a = (u - 0.5) * 0.9;
        return [Math.sin(a) * 0.205, 0.17 + v * 0.12, Math.cos(a) * 0.205];
      },
      8,
      4,
      DENIM2,
      { th: 0.012 }
    );
    for (const e of [-1, 1]) {
      b.tube(
        [
          [e * 0.11, 0.36, 0.165],
          [e * 0.125, 0.45, 0.09],
          [e * 0.11, 0.46, -0.06],
          [-e * 0.04, 0.25, -0.175]
        ],
        0.02,
        0.02,
        DENIM,
        { per: 4 }
      );
      b.mt = 4;
      b.cyl(0.024, 0.024, 0.014, GOLD, e * 0.11, 0.35, 0.185, [Math.PI / 2, 0, 0], { seg: 14 });
      b.mt = 5;
    }
    b.mt = 2;
    for (const [x, c] of [
      [-0.03, '#f0c04a'],
      [0.01, '#c8402f']
    ])
      b.beam([x, 0.2, 0.215], [x + 0.012, 0.345, 0.214], 0.01, c, { seg: 6 });
    // the belt she never takes off
    b.mt = 5;
    b.add(new Ring(0.2, 0.032, 7, 34), '#6a4024', [0, 0.055, 0], [Math.PI / 2, 0, 0], [1, 0.84, 1.25]);
    b.mt = 4;
    b.box(0.085, 0.07, 0.02, GOLD, 0, 0.055, 0.19, [0, 0, 0], { bevel: 0.01 });
    b.mt = 5;
    for (const [a, w] of [
      [0.95, 0.12],
      [1.75, 0.13],
      [-1.0, 0.12],
      [-1.85, 0.14]
    ])
      on(b, [Math.sin(a) * 0.215, 0.0, Math.cos(a) * 0.185], a, () =>
        b.box(w, 0.14, 0.055, '#8a5a34', 0, 0, 0.01, [0, 0, 0], { bevel: 0.02 })
      );
    b.mt = 4;
    on(b, [0.235, 0.06, 0.06], [0, 1.2, -0.12], () => {
      b.box(0.03, 0.2, 0.018, '#c2bbad', 0, -0.04, 0.05, [0, 0, 0], { bevel: 0.006 });
      b.add(new Ring(0.03, 0.013, 6, 16), '#c2bbad', [0, 0.075, 0.05]);
    });
    b.mt = 2;
    b.cyl(0.014, 0.018, 0.2, '#c8402f', -0.24, 0.02, 0.07, [0, 0, 0.12], { seg: 10 });
    b.mt = 7;
    b.add(new Ring(0.05, 0.02, 7, 22), '#8d949a', [-0.245, -0.02, -0.07], [0, Math.PI / 2, 0]);
    b.mt = 5;
    b.cyl(0.05, 0.062, 0.08, SKIN, 0, 0.5, -0.005, [0, 0, 0], { seg: 18 });
    cloth(
      b,
      (u, v) => {
        const a = u * TAU;
        return [
          Math.sin(a) * (0.085 + v * 0.05),
          0.5 - v * 0.07 + Math.sin(a * 3) * 0.006,
          Math.cos(a) * (0.08 + v * 0.05)
        ];
      },
      24,
      4,
      '#c8402f',
      { th: 0.012 }
    );
  };
  const arm = e => b => {
    b.mt = 5;
    b.blob(0.083, TEE, 0, -0.005, 0, [1, 1.05, 1]);
    b.tube(
      [
        [0, 0, 0],
        [e * 0.008, -0.12, 0],
        [0, -0.24, 0]
      ],
      0.072,
      0.05,
      SKIN,
      { per: 4, seg: 16 }
    );
    b.tube(
      [
        [0, 0.02, 0],
        [0, -0.05, 0],
        [0, -0.1, 0]
      ],
      0.085,
      0.083,
      TEE,
      { per: 3, seg: 18 }
    );
    b.add(new Ring(0.08, 0.014, 6, 22), '#e07b32', [0, -0.1, 0], [Math.PI / 2, 0, 0]);
    b.blob(0.052, SKIN, 0, -0.24, 0);
  };
  const fore = e => b => {
    b.mt = 5;
    b.tube(
      [
        [0, 0, 0],
        [0, -0.1, 0.004],
        [0, -0.2, 0]
      ],
      0.05,
      0.044,
      SKIN,
      { per: 4, seg: 16 }
    );
    b.cyl(0.078, 0.056, 0.11, GLOVE, 0, -0.16, 0, [0, 0, 0], { seg: 20 });
    b.add(new Ring(0.078, 0.012, 5, 22), '#c8402f', [0, -0.107, 0], [Math.PI / 2, 0, 0]);
    b.blob(0.062, GLOVE, 0, -0.25, 0.006, [0.82, 1.1, 1.0]);
    for (let i = 0; i < 4; i++)
      b.tube(
        [
          [0, -0.28, -0.038 + i * 0.026],
          [-e * 0.012, -0.33, -0.036 + i * 0.026],
          [-e * 0.045, -0.345, -0.03 + i * 0.024]
        ],
        0.017,
        0.015,
        GLOVE,
        { per: 3, seg: 9 }
      );
    b.tube(
      [
        [0, -0.23, 0.05],
        [-e * 0.03, -0.27, 0.075],
        [-e * 0.055, -0.3, 0.07]
      ],
      0.019,
      0.016,
      GLOVE,
      { per: 3, seg: 9 }
    );
    if (e < 0) {
      /* the torch */ b.mt = 4;
      b.tube(
        [
          [0.045, -0.27, -0.1],
          [0.045, -0.3, 0.06],
          [0.045, -0.34, 0.24],
          [0.045, -0.42, 0.31]
        ],
        0.016,
        0.01,
        GOLD,
        { per: 4, seg: 10 }
      );
      b.cyl(0.024, 0.024, 0.12, '#c8402f', 0.045, -0.285, -0.02, [1.4, 0, 0], { seg: 12 });
    }
  };
  const head_ = b => {
    const o = { vary: 0.015 };
    b.mt = 1;
    b.blob(0.272, SKIN, 0, 0.25, 0, [1, 0.96, 0.94], o);
    b.blob(0.15, SKIN, 0, 0.1, 0.06, [1.12, 0.62, 1], o);
    for (const e of [-1, 1]) {
      b.blob(0.062, SKIN, e * 0.268, 0.225, -0.01, [0.45, 1, 0.8], o);
      b.blob(0.03, SKIN2, e * 0.283, 0.222, 0.006, [0.4, 1, 0.7], { vary: 0 });
      b.blob(0.07, '#e07f5a', e * 0.15, 0.145, 0.195, [1, 0.62, 0.35], { vary: 0 });
      // eyes: wide awake
      on(b, [e * 0.1, 0.235, 0.232], [-0.04, e * 0.36, 0], () => {
        b.blob(0.066, '#d9cfc2', 0, 0, 0, [0.86, 1.1, 0.36], { vary: 0 });
        b.blob(0.046, '#3f7a4a', -e * 0.004, -0.004, 0.014, [0.9, 1.08, 0.34], { vary: 0 });
        b.blob(0.029, '#14100e', -e * 0.004, -0.004, 0.022, [0.95, 1.1, 0.4], { vary: 0 });
        b.blob(0.011, '#ffffff', 0.012, 0.02, 0.034, [1, 1, 0.5], { glow: 0.3, vary: 0 });
        b.tube(
          [
            [-0.058, 0.03, 0.008],
            [0, 0.068, 0.022],
            [0.058, 0.034 + e * 0.004, 0.006]
          ],
          0.0085,
          0.006,
          '#5a2812',
          { per: 4, seg: 7 }
        );
      });
      b.tube(
        [
          [e * 0.05, 0.342, 0.238],
          [e * 0.1, 0.362, 0.222],
          [e * 0.165, 0.345, 0.186]
        ],
        0.015,
        0.008,
        HAIR2,
        { per: 4, seg: 8 }
      );
    }
    b.blob(0.034, SKIN, 0, 0.178, 0.258, [1, 0.82, 0.9], o);
    b.tube(
      [
        [-0.065, 0.092, 0.212],
        [-0.02, 0.078, 0.228],
        [0.04, 0.082, 0.226],
        [0.086, 0.112, 0.202]
      ],
      0.0085,
      0.006,
      '#7a2f22',
      { per: 4, seg: 7 }
    );
    b.blob(0.018, '#7a2f22', 0.088, 0.114, 0.2, [0.5, 0.6, 0.4], { vary: 0 });
    for (const [x, y] of [
      [-0.15, 0.19],
      [-0.118, 0.172],
      [-0.172, 0.166],
      [-0.135, 0.148],
      [0.14, 0.188],
      [0.168, 0.17],
      [0.122, 0.168],
      [0.152, 0.148],
      [-0.02, 0.2],
      [0.022, 0.203],
      [0, 0.192]
    ])
      b.blob(0.0072, '#b9683a', x, y, Math.sqrt(Math.max(0, 0.0655 - x * x - (y - 0.25) ** 2)) + 0.004, [1, 1, 0.4], {
        vary: 0
      });
    b.mt = 1;
    for (const [x, y, r] of [
      [-0.165, 0.245, 0.02],
      [-0.185, 0.225, 0.016],
      [0.1, 0.06, 0.018]
    ])
      b.blob(r, '#4a3a34', x, y, Math.sqrt(Math.max(0, 0.064 - x * x - (y - 0.25) ** 2)) + 0.002, [1.6, 0.7, 0.3], {
        vary: 0
      });
    // hair: a fire nobody put out, held with jump leads
    b.mt = 5;
    b.blob(0.284, HAIR, 0, 0.315, -0.085, [1.04, 0.97, 0.96], { rough: 0.004 });
    const curl = (x, y, z, dx, dy, dz, r, n, c, t = 0.03) => {
      const Q = [],
        L = V(dx, dy, dz),
        d = L.clone().normalize(),
        a = V(0, 1, 0.3).cross(d).normalize(),
        q = d.clone().cross(a);
      for (let i = 0; i <= n * 5; i++) {
        const u = i / (n * 5),
          w = u * n * TAU,
          k = r * (1 - u * 0.55);
        Q.push(
          V(x, y, z)
            .addScaledVector(L, u)
            .addScaledVector(a, Math.cos(w) * k)
            .addScaledVector(q, Math.sin(w) * k)
            .toArray()
        );
      }
      b.tube(Q, t, t * 0.4, c, { per: 2, seg: small ? 6 : 8 });
    };
    for (let i = 0; i < 13; i++) {
      const u = i / 12 - 0.5,
        a = u * 2.5,
        c = Math.cos(a),
        s = Math.sin(a),
        q = ((i * 7) % 5) * 0.012;
      b.tube(
        [
          [s * 0.15, 0.53, 0.0 + c * 0.08],
          [s * 0.245, 0.475, c * 0.235 - 0.005],
          [s * 0.285, 0.41 - q, c * 0.272 + 0.002],
          [s * 0.276 + 0.018, 0.345 - q - Math.abs(u) * 0.09, c * 0.262 + 0.006]
        ],
        0.05,
        0.014,
        ['#ee7430', HAIR, HAIR2, HAIR][i % 4],
        { per: 5, seg: 11 }
      );
    }
    for (const e of [-1, 1])
      for (let i = 0; i < 3; i++)
        b.tube(
          [
            [e * 0.27, 0.4, 0.06 - i * 0.05],
            [e * 0.293, 0.26, 0.07 - i * 0.05],
            [e * (0.28 - i * 0.004), 0.1 - i * 0.02, 0.055 - i * 0.05]
          ],
          0.034,
          0.008,
          i % 2 ? HAIR2 : HAIR,
          { per: 4, seg: 9 }
        );
    for (const e of [-1, 1]) {
      b.mt = 8;
      b.add(
        new Ring(0.07, 0.018, 6, 20),
        e > 0 ? '#c8402f' : '#26242a',
        [e * 0.27, 0.4, -0.11],
        [0, Math.PI / 2 - e * 0.3, 0]
      );
      b.mt = 5;
      b.blob(0.15, HAIR, e * 0.385, 0.415, -0.13, [1, 1, 1], { rough: 0.02 });
      for (let i = 0; i < 15; i++) {
        const a = i * 2.399,
          k = 0.35 + (i % 5) * 0.15,
          c = Math.cos(a),
          s = Math.sin(a);
        curl(
          e * 0.35,
          0.41 + s * 0.05,
          -0.13 + c * 0.05,
          e * (0.12 + 0.1 * k),
          s * 0.2 * k - 0.05,
          c * 0.2 * k,
          0.034,
          1.5,
          i % 3 ? HAIR : i % 2 ? '#ee7430' : HAIR2,
          0.044
        );
      }
    }
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * TAU,
        c = Math.cos(a),
        s = Math.sin(a);
      curl(
        c * 0.16,
        0.48,
        -0.06 + s * 0.15,
        c * 0.09,
        0.07 + (i % 3) * 0.02,
        s * 0.08 - 0.02,
        0.03,
        1.2,
        i % 2 ? HAIR : '#ee7430',
        0.038
      );
    }
    for (let i = 0; i < 15; i++) {
      const a = Math.PI + (i / 14 - 0.5) * 2.7,
        s = Math.sin(a),
        c = Math.cos(a),
        q = ((i * 5) % 4) * 0.02;
      b.tube(
        [
          [s * 0.2, 0.36, -0.085 + c * 0.2],
          [s * 0.285, 0.22, -0.07 + c * 0.255],
          [s * 0.265, 0.08 - q, -0.055 + c * 0.25],
          [s * 0.29, 0.0 - q, -0.05 + c * 0.285]
        ],
        0.052,
        0.012,
        [HAIR, HAIR2, '#ee7430'][i % 3],
        { per: 4, seg: 10 }
      );
    }
    // goggles, pushed up, smudged
    b.mt = 8;
    b.add(new Ring(0.277, 0.019, 6, 44), '#4a2c1c', [0, 0.405, -0.03], [Math.PI / 2 - 0.2, 0, 0], [1.02, 1, 1]);
    for (const e of [-1, 1])
      on(b, [e * 0.098, 0.46, 0.222], [-0.42, e * 0.26, 0], () => {
        b.mt = 4;
        b.cyl(0.083, 0.09, 0.07, '#6b4a2c', 0, 0, 0, [Math.PI / 2, 0, 0], { seg: 28 });
        b.add(new Ring(0.082, 0.016, 7, 28), GOLD, [0, 0, 0.037]);
        b.mt = 1;
        b.cyl(0.06, 0.078, 0.022, '#3fb0a8', 0, 0, 0.044, [Math.PI / 2, 0, 0], { seg: 28, glow: 0.2, vary: 0 });
        b.blob(0.016, '#eafffb', -0.024, 0.028, 0.06, [1.5, 0.7, 0.3], { glow: 0.8, vary: 0 });
        b.mt = 4;
        for (let i = 0; i < 5; i++) {
          const a = (i / 5) * TAU;
          b.cyl(0.008, 0.008, 0.02, '#f0dcb0', Math.cos(a) * 0.083, Math.sin(a) * 0.083, 0.046, [Math.PI / 2, 0, 0], {
            seg: 6
          });
        }
      });
    b.mt = 4;
    b.box(0.045, 0.022, 0.03, GOLD, 0, 0.462, 0.248, [-0.42, 0, 0], { bevel: 0.006 });
  };
  function build() {
    at = { x: GARAGE.x, z: GARAGE.z };
    gy = Math.max(W.heightAt(at.x, at.z), W.heightAt(at.x - 2, at.z - 2), W.heightAt(at.x + 2, at.z + 1.5)) + 0.02;
    root.position.set(at.x, gy, at.z);
    root.add(mesh(shed, 7700));
    const k = new THREE.Group();
    k.position.set(0.75, 0.3, -0.1);
    k.add(mesh(bones, 7701));
    root.add(k);
    const J = (p, fn, seed, x, y, z) => {
        const g = new THREE.Group();
        if (fn) g.add(mesh(fn, seed));
        g.position.set(x, y, z);
        p.add(g);
        return g;
      },
      hip = J(her, trunk, 7710, 0, 0.68, 0);
    P = {
      k,
      hip,
      lL: J(her, leg(1), 7711, 0.1, 0.66, 0),
      lR: J(her, leg(-1), 7712, -0.1, 0.66, 0),
      head: J(hip, head_, 7713, 0, 0.52, 0),
      aL: J(hip, arm(1), 7714, 0.2, 0.42, 0),
      aR: J(hip, arm(-1), 7715, -0.2, 0.42, 0)
    };
    P.fL = J(P.aL, fore(1), 7716, 0, -0.24, 0);
    P.fR = J(P.aR, fore(-1), 7717, 0, -0.24, 0);
    her.position.set(-0.55, 0.04, 0.75);
    her.scale.setScalar(1.12);
    root.add(her);
    root.updateMatrixWorld(true);
    spot = V(-0.3, 1.2, 1.9).applyMatrix4(root.matrixWorld);
    const w = (x, z, hx, hz, h) => ({ t: 1, x: at.x + x, z: at.z + z, w: hx, d: hz, y0: gy - 1, y1: gy + h });
    W.addCol([
      w(0, -2.3, 2.6, 0.12, 3),
      w(-2.5, -0.2, 0.14, 2.0, 2.9),
      w(2.5, -0.2, 0.14, 2.0, 2.6),
      w(-1.95, -0.35, 0.45, 1.65, 1),
      w(0.75, -0.1, 0.72, 1.3, 0.9),
      w(2.15, 0.75, 0.25, 0.5, 1.4),
      { t: 0, x: at.x - 0.55, z: at.z + 0.75, r: 0.3, y0: gy - 1, y1: gy + 1.7 }
    ]);
    S.face = 0.2;
  }
  // the weld: three seconds of blue light, and then it is there
  let show = null;
  const weldAt = V();
  return {
    S,
    root,
    her,
    st,
    get spot() {
      return spot;
    },
    get at() {
      return at;
    },
    get busy() {
      return S.w > 0;
    },
    has: id => (G().rip?.[BODIES[id] ? 'bodies' : 'karts'] || []).includes(id),
    gear: id => (G().rip?.gear || []).includes(id),
    rig: id => (G().rip?.rigs || []).includes(id),
    hello() {
      const r = st();
      r.hi = (r.hi || 0) + 1;
      return HELLO[(r.hi - 1) % HELLO.length];
    },
    make(id) {
      const r = st();
      const list = BODIES[id] ? r.bodies : r.karts;
      if (!list.includes(id)) list.push(id);
      if (BODIES[id]) r.body = id;
      else r.body = r.plain = 0;
      S.w = 3.4;
      S.who = id;
      kart.put(at.x - 1.5, at.z + 10.6, 1.25);
      kart.hide = 1;
      if (show) {
        root.remove(show);
        show.traverse(o => o.geometry && o.geometry.dispose());
      }
      show = kart.copy(id);
      show.position.copy(P.k.position);
      show.scale.setScalar(0.001);
      root.add(show);
      snd.charge(0.6);
    },
    // the kart rolls up in front of the garage, so that you see what you get
    bring() {
      const near = !!at && !kart.on && !kart.race && me.p.distanceTo(root.position) < 30;
      if (near) kart.put(at.x - 1.5, at.z + 10.6, 1.25);
      return near;
    },
    bolt(id) {
      const r = st(),
        list = RIGS.some(q => q[0] === id) ? r.rigs : PART[id]?.n ? r.gear : null;
      if (list && !list.includes(id)) list.push(id);
      S.nod = 1;
      S.tool = 1.4;
      snd.clunk(0.8);
    },
    see(see) {
      if (spot && !S.w && me.p.distanceToSquared(spot) < 90)
        see(spot, 3.3, 0.2, { x: () => X.shop(), say: 'Talk to Ginger', p: spot });
    },
    tick(dt, go) {
      if (!at && rip.turn()) build();
      if (!at) return;
      for (const s of sparks)
        if (s.t < 1) {
          s.t += dt / 0.55;
          s.v.y -= 9 * dt;
          s.p.addScaledVector(s.v, dt);
          if (s.p.y < gy + 0.06) {
            s.p.y = gy + 0.06;
            s.v.y *= -0.4;
          }
        }
      if (S.w > 0) {
        const was = S.w;
        S.w -= dt;
        const u = 1 - S.w / 3.4,
          near = me.p.distanceTo(root.position) < 40;
        if (S.w > 0.7) {
          if (Math.random() < dt * 26) {
            weldAt
              .set(0.75 + (Math.random() - 0.5) * 1.2, 0.7 + Math.random() * 0.8, -0.1 + (Math.random() - 0.5) * 2.2)
              .applyMatrix4(root.matrixWorld);
            spark(weldAt, 5);
            if (near && Math.random() < 0.5) snd.tink(0.3 + Math.random() * 0.4);
          }
          if (near && Math.floor(was * 2.2) !== Math.floor(S.w * 2.2)) snd.clunk(0.35);
        }
        show.scale.setScalar(Math.max(0.001, sm((u - 0.25) / 0.5)));
        P.k.visible = u < 0.3;
        if (was > 0.35 && S.w <= 0.35) {
          snd.chord([2, 5, 7, 9, 12], 0.08, 0.08);
          spark(weldAt.set(0.75, 1.4, -0.1).applyMatrix4(root.matrixWorld), 24);
        }
        if (S.w <= 0) {
          S.w = 0;
          kart.hide = 0;
          root.remove(show);
          show.traverse(o => o.geometry && o.geometry.dispose());
          show = null;
          P.k.visible = true;
          S.nod = 1;
          S.wave = 1.8;
          kart.fresh();
          const n = st().karts.length + st().bodies.length;
          say(`${(BODIES[S.who] || LOOKS[S.who]).say} ${BUILT[n % 3]}`, 6);
          X.later(6.5, () => say(NEXT, 3));
          X.store();
        }
      }
    },
    show(dt, T, eye) {
      if (!at) return;
      const d = Math.hypot(at.x - eye.x, at.z - eye.z);
      root.visible = d < 85;
      if (!root.visible || d > 50) return;
      tmp.copy(me.p).sub(root.position).sub(her.position);
      const near = Math.hypot(tmp.x, tmp.z) < 7.5,
        weld = S.w > 0 || (!near && Math.sin(T * 0.23) > -0.35),
        want = S.w > 0 || (!near && weld) ? 2.2 : near ? Math.atan2(tmp.x, tmp.z) : 0.3 + Math.sin(T * 0.17) * 0.5;
      if (near && !S.met && S.w <= 0) {
        S.met = 1;
        S.wave = 2;
      }
      if (!near) S.met = Math.hypot(tmp.x, tmp.z) < 16 ? S.met : 0;
      S.wave = Math.max(0, S.wave - dt);
      S.tool = Math.max(0, S.tool - dt);
      S.nod *= Math.exp(-2.5 * dt);
      // her eyes and head are there first, the chest next, and the feet come round last, step by step
      const off = wrap(want - S.face);
      S.tv =
        (S.tv || 0) + ((Math.abs(off) > (near ? 0.3 : 0.06) ? cl(off * 3, -2.4, 2.4) : 0) - (S.tv || 0)) * damp(6, dt);
      S.face += S.tv * dt;
      S.stp = (S.stp || 0) + Math.abs(S.tv) * dt * 5;
      her.rotation.y = S.face;
      S.wk = (S.wk || 0) + ((weld || S.tool > 0 ? 1 : 0) - (S.wk || 0)) * damp(5, dt);
      const k = S.wk,
        wv = sm(S.wave * 2) * (1 - k),
        br = Math.sin(T * 1.8),
        sway = Math.sin(T * 0.9);
      P.hip.position.y = 0.68 + br * 0.006 - k * 0.05 - Math.abs(Math.sin(S.nod * 9)) * 0.05 * S.nod;
      P.hip.position.x = sway * 0.026;
      const lift = cl(Math.abs(S.tv)) * 0.26;
      P.hip.rotation.set(0.03 + k * 0.3, sway * 0.05 + S.head * 0.22, -sway * 0.045);
      P.lL.rotation.set(-k * 0.12 - Math.max(0, Math.sin(S.stp)) * lift, 0, 0.05 + sway * 0.025);
      P.lR.rotation.set(k * 0.1 - Math.max(0, -Math.sin(S.stp)) * lift, 0, -0.05 + sway * 0.025);
      const look = near ? cl(wrap(Math.atan2(tmp.x, tmp.z) - S.face), -0.9, 0.9) : 0;
      S.head += (look - S.head) * damp(6, dt);
      P.head.rotation.set(
        (near ? -0.02 : 0.05) + k * 0.28 + S.nod * 0.3 * Math.sin(S.nod * 14) + br * 0.012,
        S.head * 0.78,
        sway * 0.05 + (near ? 0.07 * Math.sin(T * 0.6) : 0)
      );
      const ham = S.tool > 0 ? Math.sin(T * 17) * 0.5 : 0;
      P.aR.rotation.set(
        -k * (1.15 + ham * 0.5) -
          0.1 -
          S.nod * (1 - k) * (0.35 + 0.2 * Math.sin(S.nod * 11)) -
          Math.sin(T * 1.1) * 0.03,
        0,
        -0.16 - k * 0.05
      );
      P.fR.rotation.set(-0.35 - k * (0.35 + Math.sin(T * 23) * 0.03 + ham * 0.6), 0, 0);
      P.aL.rotation.set(-0.1 - k * 0.8 + wv * 0.1, 0, 0.16 + wv * 2.35 + (1 - k) * (1 - wv) * 0.42);
      P.fL.rotation.set(-0.3 - k * 0.75, 0, wv * (0.35 + Math.sin(T * 11) * 0.4) - (1 - k) * (1 - wv) * 1.25);
      if (k > 0.6 && !S.w && !near && d < 40 && Math.random() < dt * 9) {
        tmp.set(-0.045 * -1, -0.42, 0.31).applyMatrix4(P.fR.matrixWorld);
        spark(tmp, 3);
      }
    },
    draw(dot, T, eye) {
      if (!at || !root.visible) return;
      for (const s of sparks)
        if (s.t < 1) {
          dot(s.p, 0.16 * (1 - s.t) + 0.05, 1, 0.8 - s.t * 0.3, 0.4 - s.t * 0.3, 1 - s.t);
        }
      lamps.forEach((p, i) =>
        dot(
          tmp.copy(p).applyMatrix4(root.matrixWorld),
          i === lamps.length - 1 ? 2.2 : 0.9,
          1,
          0.74,
          0.38,
          0.32 + 0.08 * Math.sin(T * 5 + i * 2)
        )
      );
      if (S.w > 0.7) {
        const f = 0.6 + Math.random() * 0.4;
        dot(weldAt, 2.6 * f, 0.6, 0.85, 1, 0.9 * f);
        dot(weldAt, 0.8, 1, 1, 1, f);
      }
    },
    light() {
      return S.w > 0.7 ? weldAt : null;
    },
    map(x, Pm) {
      if (!spot) return;
      const [a, b] = Pm(spot);
      x.fillStyle = '#ff9a5a';
      x.strokeStyle = '#2b1a10';
      x.lineWidth = 3;
      x.font = '700 15px sans-serif';
      x.textAlign = 'center';
      x.strokeText('Ginger', a, b + 18);
      x.fillText('Ginger', a, b + 18);
    }
  };
}
