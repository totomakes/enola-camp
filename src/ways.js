// The ways through Enola. Worn, pale earth from where you wake to the van, the tents, the fire, the tower, and out of every side of the camp: if it is pale, you can walk on it. Where the swamp comes up, the way is banked so your feet stay dry.
import { WAYJ } from './jestmap.js';
import * as THREE from 'three';
import { stone, on, board, rope, stormLamp, plate, brush, tuftOf, WOODS } from './kit.js';
import { write } from './letters.js';
const cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)),
  sm = (a, b, v) => {
    v = cl((v - a) / (b - a));
    return v * v * (3 - 2 * v);
  };
export const WIDTH = 1.25;
// found by letting a walker look for the easiest way round every solid thing, then drawn out by hand
const LINES = [
  // from the waking place, past the water, to the van and the path to Ripio
  [
    [25.4, -41],
    [28.5, -40],
    [33, -40.6],
    [36.4, -37.6],
    [38, -34.4],
    [41.4, -32.6],
    [46, -31.4],
    [51, -30.7],
    [57, -31.2],
    [63, -33.4]
  ],
  // off the path to Ripio, north to the First Camp: to its gate, and to its long trail
  [
    [63, -33.4],
    [66, -36],
    [64.6, -46],
    [60, -58],
    [58.6, -70],
    [60.9, -81.6]
  ],
  [
    [112, -39],
    [111.4, -50],
    [108.6, -60],
    [108, -70],
    [107.4, -81.6]
  ],
  // from the van down the east shore to the tents and the bar
  [
    [41.4, -32.6],
    [36.4, -31.6],
    [35.2, -28.4],
    [37.4, -24.6],
    [41, -21],
    [41.8, -16.5],
    [42.8, -11.4],
    [43, -6.4],
    [41.4, -3.2],
    [38, -2.5],
    [36, -0.8],
    [36.6, 3],
    [37.2, 7],
    [35.3, 10.8],
    [32.4, 14.4]
  ],
  // between the tents, and out to the robot head
  [
    [36.9, 5],
    [42, 5],
    [45.8, 7],
    [47, 12],
    [47, 18],
    [48.6, 25],
    [52, 30]
  ],
  // the flag, the fire, and the way to the big tree
  [
    [-7.2, -0.6],
    [-9, -3],
    [-12.8, -4.6],
    [-16.6, -4.4],
    [-20, -1.8],
    [-24.6, -2.8],
    [-29, -2],
    [-29.6, 1],
    [-31, 5.6],
    [-32.4, 9]
  ],
  [
    [-43.4, 10],
    [-47, 9.6],
    [-53, 9.4]
  ],
  // round the pond to the old tower
  [
    [-29, -2],
    [-29.2, -5],
    [-32, -6.5],
    [-35.4, -8.6],
    [-36.2, -14],
    [-36.9, -22.6],
    [-35.4, -26.4],
    [-31.4, -27.4]
  ],
  // out to the relic field, from the long walk and from the jetty
  [
    [-1.6, 41],
    [3.6, 44.2],
    [9, 45.4],
    [12, 48],
    [11.8, 57]
  ],
  [
    [20.4, 43.2],
    [16, 45],
    [12, 48]
  ],
  // east through the woods, towards Jesterday
  [[46, 29.4], ...WAYJ.slice(0, 7)]
];
const round = P => {
  for (let k = 0; k < 2; k++) {
    const Q = [P[0]];
    for (let i = 0; i < P.length - 1; i++) {
      const [a, b] = P[i],
        [c, d] = P[i + 1];
      if (i) Q.push([a * 0.75 + c * 0.25, b * 0.75 + d * 0.25]);
      if (i < P.length - 2) Q.push([a * 0.25 + c * 0.75, b * 0.25 + d * 0.75]);
    }
    Q.push(P[P.length - 1]);
    P = Q;
  }
  return P;
};
export const CAMPWAYS = LINES.map(round);
// small open places: the waking place, before the van, by the bar, by the fire
const SPOTS = [
  [26.4, -39.4, 2.5],
  [45.6, -31.6, 2.5],
  [36.6, 6.6, 2],
  [-29.4, -0.6, 2.1]
];
const ENDS = [
  [112, -38],
  [126, 60.4],
  [-53, 9.4],
  [11.8, 57]
];
// finger posts where the ways part
export const POSTS = [
  { k: 'way-post-van', x: 43, z: -34.2, a: 0, s: 1 },
  { k: 'way-post-tents', x: 39.5, z: 7.5, a: 0, s: 1 },
  { k: 'way-post-fire', x: -26.5, z: 0.3, a: 0, s: 1 },
  { k: 'way-post-first', x: 62, z: -36.6, a: 0, s: 1 },
  { k: 'way-post-first2', x: 115.4, z: -41.6, a: 0, s: 1 }
];
const X0 = -62,
  Z0 = -84,
  ST = 0.5,
  NX = 360,
  NZ = 300;
let F = null;
const field = () => {
  if (F) return F;
  F = new Float32Array(NX * NZ).fill(9);
  const mark = (a, b, c, d, r0) => {
    const R = 6 + r0,
      i0 = Math.max(0, Math.floor((Math.min(a, c) - R - X0) / ST)),
      i1 = Math.min(NX - 1, Math.ceil((Math.max(a, c) + R - X0) / ST)),
      j0 = Math.max(0, Math.floor((Math.min(b, d) - R - Z0) / ST)),
      j1 = Math.min(NZ - 1, Math.ceil((Math.max(b, d) + R - Z0) / ST)),
      u = c - a,
      v = d - b,
      L = u * u + v * v || 1;
    for (let j = j0; j <= j1; j++)
      for (let i = i0; i <= i1; i++) {
        const x = X0 + i * ST - a,
          z = Z0 + j * ST - b,
          t = cl((x * u + z * v) / L),
          q = Math.hypot(x - u * t, z - v * t) - r0,
          k = j * NX + i;
        if (q < F[k]) F[k] = q;
      }
  };
  for (const P of CAMPWAYS) for (let i = 0; i < P.length - 1; i++) mark(...P[i], ...P[i + 1], 0);
  for (const [x, z, r] of SPOTS) mark(x, z, x, z, r - WIDTH);
  return F;
};
// how far outside a way a point is (below zero: on it)
export const offWay = (x, z) => {
  const a = (x - X0) / ST,
    b = (z - Z0) / ST,
    i = Math.floor(a),
    j = Math.floor(b);
  if (i < 0 || j < 0 || i > NX - 2 || j > NZ - 2) return 9;
  const f = field(),
    u = a - i,
    v = b - j,
    k = j * NX + i;
  return (f[k] * (1 - u) + f[k + 1] * u) * (1 - v) + (f[k + NX] * (1 - u) + f[k + NX + 1] * u) * v - WIDTH;
};
// where the swamp would cover it, the way is banked up, and slopes back down on both sides
export const wayHeight = (x, z, h) => {
  if (h > 0.34) return h;
  const d = offWay(x, z);
  return d > 2 ? h : h + (0.34 - h) * (1 - sm(0.25, 2, d));
};
// nothing grows or stands on a way. Plants by name; a thing that somebody put there stays where it is
const WILD =
  /^(spruce|pine|oak|birch|mangrove|cypress|willow|dead-tree|snag|bush|e-bush|stump|root|log|e-deadtree|e-fern|e-rock|fern|swamp-fern|elephant|marsh|mud|flowers|rock|sapling|reeds|cattails|lily|hyac|shrub|block-sunk|can$)/;
const TALL = /^(spruce|pine|oak|birch|mangrove|cypress|willow|dead-tree|snag|e-deadtree|log|block)/;
// the bus waits in a bay of its own, behind the path to Ripio: [x, z, half its length, half its width]
export const BAY = [53, -24.6, 5.6, 2.2];
export const inWay = (k, x, z) =>
  WILD.test(k) &&
  (offWay(x, z) < (TALL.test(k) ? 1.5 : 0.75) ||
    (Math.abs(x - BAY[0]) < BAY[2] + (TALL.test(k) ? 1 : 0) && Math.abs(z - BAY[1]) < BAY[3] + (TALL.test(k) ? 1 : 0)));

// ---- along the edges
const STONE = ['#cfc4a8', '#bdb094', '#d9cfb4', '#a79b82'];
export const WAYKIND = {
  // stones of every size that somebody set along the way: each one worn to its own few faces
  'way-rocks': b => {
    const R = b.R,
      few = b.far || b.constructor.lite;
    b.mt = 3;
    [
      [-0.33, 0.02, 0.15, 1.15, 0.8],
      [-0.02, -0.03, 0.17, 1.2, 0.72],
      [0.31, 0.04, 0.145, 1.05, 0.95],
      [-0.17, 0.13, 0.065, 1.2, 0.8],
      [0.15, 0.14, 0.055, 1, 0.9],
      [0.46, -0.08, 0.06, 1.1, 0.8]
    ].forEach(([x, z, r, wide, high], i) => {
      if (few && i > 3) return;
      const cut = Array.from({ length: 9 }, (_, j) => {
          const y = 1 - (2 * (j + 0.5)) / 9,
            a = j * 2.4 + R() * 1.2,
            q = Math.sqrt(1 - y * y);
          return [Math.cos(a) * q, y, Math.sin(a) * q, 0.68 + R() * 0.3];
        }),
        g = new THREE.IcosahedronGeometry(1, few || i > 2 ? 1 : 2),
        a = g.attributes.position;
      for (let k = 0; k < a.count; k++) {
        const p = [a.getX(k), a.getY(k), a.getZ(k)];
        let m = 0;
        for (const c of cut) m += Math.exp(((p[0] * c[0] + p[1] * c[1] + p[2] * c[2]) / c[3]) * 11);
        const l = 11 / Math.log(m);
        a.setXYZ(k, p[0] * l, p[1] * l, p[2] * l);
      }
      b.add(
        g,
        STONE[Math.floor(R() * 4)],
        [x + (R() - 0.5) * 0.06, r * high * 0.5, z + (R() - 0.5) * 0.06],
        [0, R() * 6, 0],
        [r * wide, r * high, r],
        0,
        0,
        0.2
      );
    });
    tuftOf(b, 0.14, 0, -0.1, 7, 0.16, ['#8fa23f', '#6f8a35'], { r: 0.05 });
  },
  // a length of branch, held by two pointed pegs
  'way-rocks-log': b => {
    const R = b.R,
      k = (R() - 0.5) * 0.05;
    b.mt = 8;
    b.tube(
      [
        [-0.5, 0.07, 0],
        [-0.18, 0.075, 0.025 + k],
        [0.2, 0.06, -0.02],
        [0.5, 0.07, 0.01]
      ],
      0.112,
      0.092,
      '#8a6a4c',
      { per: 2, vary: 0.28 }
    );
    b.beam([0.17, 0.1, -0.04], [0.23, 0.24, -0.08], 0.034, '#8a6a4c', { r2: 0.026 });
    b.mt = 2;
    b.beam([0.229, 0.238, -0.0796], [0.231, 0.245, -0.081], 0.022, '#d6b98c');
    // sawn ends, with their rings and the split that drying made
    for (const s of [-1, 1])
      on(b, [s * 0.5, 0.07, s > 0 ? 0.01 : 0], [0, (s * Math.PI) / 2, 0], () => {
        const r = s > 0 ? 0.085 : 0.104;
        b.cyl(r, r, 0.012, '#dcbb88', 0, 0, 0.004, [Math.PI / 2, 0, 0], { vary: 0.1 });
        b.cyl(r * 0.5, r * 0.5, 0.012, '#b98f5f', 0, 0, 0.007, [Math.PI / 2, 0, 0]);
        brush(
          b,
          [
            [0, 0],
            [r * 0.5, r * 0.3],
            [r * 0.9, r * 0.25]
          ],
          0.005,
          '#4b3222',
          0.016
        );
      });
    for (const s of [-0.34, 0.36]) {
      b.cyl(0.027, 0.033, 0.3, '#6f543d', s, 0.08, 0.13, [0.1, 0, 0.06], { seg: 7, vary: 0.1 });
      b.add(new THREE.ConeGeometry(0.029, 0.05, 6), '#d6b98c', [s - 0.011, 0.253, 0.147], [0.1, 0, 0.06]);
    }
    b.mt = undefined;
    tuftOf(b, -0.2, 0, -0.12, 7, 0.17, ['#8fa23f', '#6f8a35'], { r: 0.05 });
  },
  // a crooked stick with a lantern, so the next bend can be seen from this one
  'way-lamp': b => {
    const R = b.R;
    b.mt = 2;
    const P = [
      [0, -0.3, 0],
      [0.05, 0.6, 0.02],
      [-0.03, 1.3, -0.02],
      [0.06, 1.85, 0],
      [0.3, 2.08, 0.01],
      [0.52, 2.02, 0]
    ].map(p => new THREE.Vector3(...p));
    b.tube(P, 0.06, 0.028, '#7d6049', { seg: b.far ? 5 : 9, n: b.far ? 8 : 18, vary: 0.14 });
    b.cyl(0.018, 0.03, 0.34, '#7d6049', -0.11, 1.42, 0, [0, 0, 0.75], { seg: 6, vary: 0.1 });
    stormLamp(b, 0.47, 2.02, 0, 0.62, 1.5);
    rope(b, [-0.03, 1.28, 0.05], [0.05, 1.5, -0.05], -0.02, 0.014, '#d9c69a', 4);
    b.mt = 5;
    b.box(
      0.3,
      0.13,
      0.014,
      ['#e2583e', '#f0b73c', '#4fa7a0'][Math.floor(R() * 3)],
      -0.17,
      1.2,
      0.05,
      [0.1, 0.2, -0.35],
      {
        vary: 0.08,
        sway: 0.25
      }
    );
    b.post(0.09, 2, 0, 0);
    b.mt = 3;
    for (let i = 0; i < 4; i++)
      stone(
        b,
        0.105 + 0.02 * (i % 2),
        STONE[i],
        Math.cos(i * 1.6) * 0.14,
        0.035,
        Math.sin(i * 1.6) * 0.14,
        [1.15, 0.85, 1]
      );
  }
};
const to = (x, z) => Math.atan2(-z, x);
WAYKIND['way-post-van'] = b =>
  fingerPost(b, [
    ['RIPIO', to(1, 0.05), '#e2583e'],
    ['TENTS', to(-0.35, 1), '#4fa7a0']
  ]);
WAYKIND['way-post-tents'] = b =>
  fingerPost(b, [
    ['VAN', to(0.15, -1), '#f0b73c'],
    ['JESTERDAY', to(1, 0.75), '#e0559a'],
    ['BAR', to(-0.2, 1), '#e2583e']
  ]);
WAYKIND['way-post-fire'] = b =>
  fingerPost(b, [
    ['BIG TREE', to(-1, 0.45), '#7fae4a'],
    ['OLD TOWER', to(-0.25, -1), '#f0b73c'],
    ['FLAG', to(1, -0.25), '#e0559a']
  ]);
WAYKIND['way-post-first'] = b =>
  fingerPost(b, [
    ['FIRST CAMP', to(0.1, -1), '#4fa7a0'],
    ['RIPIO', to(1, -0.08), '#e2583e'],
    ['ENOLA', to(-1, 0.3), '#7fae4a']
  ]);
WAYKIND['way-post-first2'] = b =>
  fingerPost(b, [
    ['FIRST CAMP', to(-0.1, -1), '#4fa7a0'],
    ['RIPIO', to(1, 0), '#e2583e'],
    ['ENOLA', to(-1, 0.1), '#7fae4a']
  ]);
// a finger post: planks nailed to a trunk, each pointing at its place. arms: [word, which way in the world, colour]
function fingerPost(b, arms, turn = 0) {
  b.post(0.13, 2.6, 0, 0);
  b.mt = 2;
  b.cyl(0.085, 0.12, 2.9, '#7b6256', 0, 1.3, 0, [0.02, 0, -0.03], { seg: 12, vary: 0.14 });
  b.cyl(0.03, 0.088, 0.1, '#94796a', -0.04, 2.8, 0, [0, 0, 0], { seg: 12, vary: 0.1 });
  arms.forEach(([text, a, col], i) =>
    on(b, [0, 2.45 - i * 0.44, 0], [0, a - turn, (i % 2 ? 1 : -1) * 0.03], () => {
      // everything that is written stands clear of the post, which would hide a letter from behind
      const L = 0.42 + text.length * 0.2;
      b.mt = 2;
      board(b, [-0.24, 0, 0.11], [L, 0, 0.11], 0.33, 0.045, WOODS[i % WOODS.length], { vary: 0.14 });
      b.mt = 7;
      plate(
        b,
        [
          [L - 0.02, -0.1],
          [L + 0.11, -0.1],
          [L + 0.25, 0],
          [L + 0.11, 0.1],
          [L - 0.02, 0.1]
        ],
        0.0875,
        0.1325,
        col,
        { vary: 0.08 }
      );
      // painted on both sides, so that it reads from wherever you come
      b.mt = 1;
      for (const q of [1, -1])
        on(b, [0, 0, 0.11], [0, q > 0 ? 0 : Math.PI, 0], () => {
          for (const [x, y, l] of [
            [0.1, 0.13, 0.5],
            [L * 0.6, -0.135, 0.4],
            [L * 0.8, 0.125, 0.25]
          ])
            brush(
              b,
              [
                [q * (x - l / 2), y],
                [q * (x + l / 2), y + 0.008]
              ],
              0.004,
              '#3d332c',
              0.028
            );
          write(b, text, q * (0.1 + L / 2), -0.1, 0.2, 0.021, '#fff3d6', 0.031, { mid: 1 });
        });
      b.mt = 4;
      for (const x of [-0.06, 0.06])
        b.cyl(0.014, 0.014, 0.02, '#3d3a38', x, 0.06, 0.14, [Math.PI / 2, 0, 0], { seg: 6 });
    })
  );
}

// the surface itself, cut along its edge so crossings need no seam, with the camp's own shadows on it. Gives what stands along the edge
export function layWays({ ns, small, blocked }) {
  const s = small ? 0.8 : 0.5,
    nx = Math.ceil((NX * ST - 2) / s),
    nz = Math.ceil((NZ * ST - 2) / s),
    x0 = X0 + 1,
    z0 = Z0 + 1,
    wob = (x, z) => (ns(x * 0.6 + 3, z * 0.6) - 0.5) * 0.75 + (ns(x * 1.9, z * 1.9 + 8) - 0.5) * 0.3,
    sheets = [],
    edge = [],
    A = new THREE.Color('#c9ab78'),
    B = new THREE.Color('#a98557'),
    E = new THREE.Color('#8a6b46'),
    K = new THREE.Color('#5c4730'),
    t = new THREE.Color();
  const sheet = (o, lift, colour, keep) => {
    const V = new Float32Array((nx + 1) * (nz + 1)),
      P = [];
    for (let j = 0; j <= nz; j++)
      for (let i = 0; i <= nx; i++) {
        const x = x0 + i * s,
          z = z0 + j * s,
          d = offWay(x, z);
        // where a way leaves the camp it thins out into the ground beyond
        let v = d > 2 ? -1 : o + wob(x, z) - d;
        if (v > 0) for (const q of ENDS) v -= 2.2 * (1 - sm(0, 6, Math.hypot(q[0] - x, q[1] - z)));
        V[j * (nx + 1) + i] = v;
      }
    for (let j = 0; j < nz; j++)
      for (let i = 0; i < nx; i++) {
        const q = [
            [i, j],
            [i, j + 1],
            [i + 1, j + 1],
            [i + 1, j]
          ],
          v = q.map(([a, b]) => V[b * (nx + 1) + a]);
        if (v.every(k => k <= 0)) continue;
        const R = [],
          cut = [];
        for (let k = 0; k < 4; k++) {
          const a = q[k],
            b = q[(k + 1) % 4],
            u = v[k],
            w = v[(k + 1) % 4];
          if (u > 0) R.push([x0 + a[0] * s, z0 + a[1] * s]);
          if (u > 0 !== w > 0) {
            const f = u / (u - w),
              p = [x0 + (a[0] + (b[0] - a[0]) * f) * s, z0 + (a[1] + (b[1] - a[1]) * f) * s];
            R.push(p);
            cut.push(p);
          }
        }
        if (keep && cut.length === 2) edge.push(cut);
        for (let k = 1; k < R.length - 1; k++) {
          P.push(...R[0], ...R[k], ...R[k + 1]);
        }
      }
    sheets.push([P, lift, colour]);
  };
  const up = small ? 0.03 : 0;
  sheet(0.3, 0.025 + up, () => t.copy(K));
  sheet(
    0,
    0.045 + up,
    (x, z) => {
      const d = offWay(x, z) / WIDTH + 1,
        n = ns(x * 0.8, z * 0.8);
      t.copy(A)
        .lerp(B, cl(n * 1.6 - 0.35))
        .lerp(E, cl((d - 0.6) * 2) * 0.8);
      if (ns(x * 0.3 + 40, z * 0.3) > 0.66) t.multiplyScalar(0.9);
    },
    true
  );
  const spots = [],
    hash = (x, z) => Math.abs(Math.sin(x * 127.1 + z * 311.7) * 43758.5) % 1;
  for (const [a, b] of edge) {
    const x = (a[0] + b[0]) / 2,
      z = (a[1] + b[1]) / 2;
    if (spots.some(o => Math.hypot(o.x - x, o.z - z) < 1.25) || blocked(x, z)) continue;
    const r = hash(x, z);
    spots.push({
      k: r > 0.8 ? 'way-rocks-log' : 'way-rocks',
      x,
      z,
      a: -Math.atan2(b[1] - a[1], b[0] - a[0]) + (r - 0.5) * 0.3,
      s: 0.85 + r * 0.4
    });
  }
  // once the ground is there: how high it lies and how much shadow falls on it
  const surface = (height, shade, mat) =>
    sheets.map(([P, lift, colour]) => {
      const g = new THREE.BufferGeometry(),
        n = P.length / 2,
        A = new Float32Array(n * 3),
        N = new Float32Array(n * 3),
        C = new Float32Array(n * 3);
      for (let i = 0; i < n; i++) {
        const x = P[i * 2],
          z = P[i * 2 + 1];
        A.set([x, height(x, z) + lift, z], i * 3);
        N[i * 3 + 1] = 1;
        colour(x, z);
        t.multiplyScalar(shade(x, z));
        C.set([t.r, t.g, t.b], i * 3);
      }
      g.setAttribute('position', new THREE.BufferAttribute(A, 3));
      g.setAttribute('normal', new THREE.BufferAttribute(N, 3));
      g.setAttribute('color', new THREE.BufferAttribute(C, 3));
      g.setAttribute('fx', new THREE.BufferAttribute(new Float32Array(n * 2), 2));
      g.computeBoundingSphere();
      g.userData.land = true;
      const m = new THREE.Mesh(g, mat);
      m.matrixAutoUpdate = false;
      return m;
    });
  return { surface, spots };
}
// lanterns at every bend or so, always a step outside the way
export function wayLamps(blocked) {
  const T = [];
  for (const P of CAMPWAYS) {
    let run = 5,
      side = 1;
    for (let i = 0; i < P.length - 1; i++) {
      const [ax, az] = P[i],
        [bx, bz] = P[i + 1],
        L = Math.hypot(bx - ax, bz - az);
      for (let d = 0; d < L; d += 0.5) {
        if ((run += 0.5) < 9) continue;
        const ux = (bx - ax) / L,
          uz = (bz - az) / L,
          x = ax + ux * d,
          z = az + uz * d;
        for (const q of [side, -side]) {
          const X = x + uz * (WIDTH + 0.55) * q,
            Z = z - ux * (WIDTH + 0.55) * q;
          // further on only the dead trail lamps of the carnival stand
          if (X > 99 && Z > 0) continue;
          if (offWay(X, Z) < 0.35 || blocked(X, Z) || T.some(o => Math.hypot(o.x - X, o.z - Z) < 7)) continue;
          // the lantern hangs over the way
          T.push({ k: 'way-lamp', x: X, z: Z, a: Math.atan2(Z - z, x - X), s: 1 });
          side = -q;
          run = 0;
          break;
        }
      }
    }
  }
  return T;
}
