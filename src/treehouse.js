// The treehouse: a whole house grown into one enormous weeping tree. A root with steps, a hollow trunk full of treasure, one tall crown with three
// floors in it, three smaller crowns on its branches, two rope bridges, and a boat moored above the leaves. Wake four things in its rooms and the way to the boat unfolds.
import * as THREE from 'three';
import { Build } from './models.js';
import { Turned, Ring } from './look.js';
import { limb } from './plants.js';
import { raw, rope as ropeOn } from './kit.js';
import { makeClimb, WOOD } from './climb.js';
import { word } from './yard.js';
import { at as here, board, cushion, floor, pillow, rim, spring } from './trim.js';
import { TREE, LANE, meadow } from './treemap.js';
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z),
  cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)),
  sm = t => {
    t = cl(t);
    return t * t * (3 - 2 * t);
  },
  damp = (k, dt) => 1 - Math.exp(-k * dt),
  TAU = Math.PI * 2,
  D = Math.PI / 180,
  UP = V(0, 1, 0);
const pol = (d, r, y) => [Math.cos(d * D) * r, y, Math.sin(d * D) * r],
  turn = (a, b) => Math.abs(((a - b + 540) % 360) - 180);
const BARK = '#8a6a45',
  BARK2 = '#6d5236',
  LEAF = ['#4f9a3a', '#5fb044', '#6fc24c', '#468c38', '#82cf58'],
  RED = '#a5504a',
  DARKW = '#5f4029',
  TIN = ['#5b6068', '#4c5159', '#686d75'];
// ---- where everything is. Angles in degrees: 0 faces the path, 90 is the left of it, -90 the right
export const Y = { deck: 4.3, gal: 7.6, one: 14.4, two: 18.8, three: 23.2, boat: 31, den: 10 };
const MAIN = { x: 0, z: 0, r: 6.3, top: 29.6, hem: 10.6 },
  LEFT = { x: 0.4, z: 14.6, r: 3, top: 20.6, hem: 9.8, f: Y.one, in: 2.45 },
  HIGH = { x: -0.8, z: -14.2, r: 2.75, top: 24.6, hem: 14, f: Y.two, in: 2.2 },
  DEN = { x: 5.6, z: -6.4, r: 3, top: 16.2, hem: 6.6, f: Y.den, in: 2.45 },
  BOAT = { x: 0.2, z: 11.4 };
export const H = Y.boat,
  trunkR = y =>
    y < 0
      ? 5.4
      : y < 4
        ? 5.1 - 1.35 * sm(y / 4)
        : y < 8
          ? 3.75 - 0.5 * sm((y - 4) / 4)
          : y < 14
            ? 3.25 - 1.55 * sm((y - 8) / 6)
            : 1.7 - 0.6 * sm((y - 14) / 12);
const ROOTS = [
  [
    [
      [3.2, 2.9, 0.1],
      [5.6, 2.1, -0.7],
      [8.6, 0.8, -1.9],
      [11.4, -0.2, -3.3],
      [14, -0.9, -4.9]
    ],
    1.6,
    0.6
  ],
  ...[
    [42, 11, 2],
    [84, 12.5, 2.6],
    [128, 10, 1.8],
    [165, 12, 2.2],
    [205, 10.5, 2],
    [248, 12, 2.5],
    [296, 10.5, 2]
  ].map(([d, l, y]) => [
    [pol(d, 3.2, y + 0.6), pol(d + 3, 5.8, y * 0.55), pol(d + 8, 8.4, 0.35), pol(d + 10, l, -0.6)],
    1.25,
    0.25
  ])
].map(([P, a, b]) => ({
  P,
  a,
  b,
  L: new THREE.CatmullRomCurve3(P.map(p => V(...p)))
    .getPoints(26)
    .map((p, i) => [p.x, p.y, p.z, a + ((b - a) * i) / 26])
}));
const rootTop = (x, z) => {
  let h = -99;
  for (const R of ROOTS)
    for (const [a, y, b, r] of R.L) {
      const d = (x - a) ** 2 + (z - b) ** 2;
      if (d < r * r * 0.8) h = Math.max(h, y + Math.sqrt(r * r - d));
    }
  return h;
};
const box = (k, p, hx, hz, o = {}) => ({ k, x: p[0], y: p[1], z: p[2], hx, hz, R: Math.min(hx, hz) * 1.05, ...o }),
  disc = (k, p, R, o = {}) => ({ k, x: p[0], y: p[1], z: p[2], R, ...o });
export const makeSteps = woke => {
  const S = [],
    root = t => {
      const p = ROOTS[0].L[Math.round(21 - 11 * t)];
      return [p[0], rootTop(p[0], p[2]) + 0.16, p[2]];
    };
  for (let i = 0; i < 7; i++) S.push(box('plank', root(i / 6), 0.42, 0.95, { dir: -27 * D, root: 1 }));
  S.push(
    box('deck', [5.3, Y.deck, 0.4], 1.5, 3.3, {
      cp: 1,
      dir: 0,
      say: 'The front deck. There is treasure behind the door, and a house above it.'
    }),
    disc('room', [0, Y.deck, 0], 3.1, { floor: 'trunk' })
  );
  S.push(
    disc('shroom', pol(50, 4.7, 5.35), 0.85, { soft1: 1 }),
    box('plank', pol(63, 4.55, 6.45), 0.8, 0.5, { nail: 63 })
  );
  S.push(
    box('deck', pol(92, 4.9, Y.gal), 1.5, 1.5, {
      cp: 1,
      dir: 0,
      gal: 92,
      say: 'The gallery. Up the trunk from here: mushrooms, planks and a pot on a rope.'
    }),
    box('deck', pol(128, 4.9, Y.gal), 1.5, 1.5, { gal: 128, dir: -38 * D })
  );
  S.push(
    disc('spring', pol(154, 4.55, 8.3), 0.9, { h: 3.1, cap: 1 }),
    box('plank', pol(178, 4.3, 10.7), 0.8, 0.5, { nail: 178 }),
    box('crumble', pol(203, 4.15, 11.5), 0.8, 0.5, { nail: 203 })
  );
  {
    const p = pol(230, 4.3, 0);
    S.push(disc('pot', p, 0.95, { at: T => [p[0], 12.5 + Math.sin(T * 1) * 1.15, p[2], 0, 1, 1] }));
  }
  S.push(
    disc('room', [0, Y.one, 0], 6.1, {
      hole: [...pol(238, 4.2, 0).filter((_, i) => i !== 1), 0.85],
      cp: 1,
      dir: 60 * D,
      floor: 'one',
      say: 'The living room. Four things in this house are asleep. Wake them all.'
    })
  );
  // the living room: a couch with springs, a shelf, a lamp that swings
  S.push(
    disc('spring', pol(180, 3.5, 15.05), 1, { h: 2.5, couch: 1 }),
    box('plank', pol(214, 4.2, 16.7), 0.85, 0.5, { nail: 214, shelf: 1 })
  );
  {
    const c = pol(252, 3.5, 17.5);
    S.push(
      disc('lamp', c, 0.85, {
        at: T => {
          const u = Math.sin(T * 1.3) * 0.8,
            a = 252 * D;
          return [c[0] - Math.sin(a) * u, c[1] + u * u * 0.12, c[2] + Math.cos(a) * u, 0, 1, 1];
        }
      })
    );
  }
  S.push(
    disc('room', [0, Y.two, 0], 6.1, {
      hole: [...pol(262, 4, 0).filter((_, i) => i !== 1), 0.85],
      cp: 1,
      dir: 20 * D,
      floor: 'two',
      say: 'The kitchen. Something is keeping the stove warm.'
    })
  );
  // the kitchen: lids lifted by steam, a tower of plates
  {
    const a = pol(150, 3.7, 0),
      b = pol(214, 3.6, 0);
    S.push(
      disc('lid', a, 0.85, { at: T => [a[0], 20.1 + 0.85 * Math.sin(T * 1.5), a[2], 0, 1, 1] }),
      disc('crumble', pol(182, 3.9, 21.2), 0.8, { plates: 1 }),
      disc('lid', b, 0.8, { at: T => [b[0], 22 + 0.7 * Math.sin(T * 1.5 + 2.2), b[2], 0, 1, 1] })
    );
  }
  S.push(
    disc('room', [0, Y.three, 0], 5.75, {
      hole: [...pol(236, 3.5, 0).filter((_, i) => i !== 1), 0.85],
      cp: 1,
      dir: 30 * D,
      floor: 'three',
      say: 'The bedroom, right under the top of the tree.'
    })
  );
  // the two bridges and their rooms
  for (let i = 0; i < 6; i++)
    S.push(
      box(
        'crumble',
        [0.1 + 0.05 * i, Y.one + 0.02 - 0.5 * Math.sin(((i + 0.5) / 6) * Math.PI), 6.55 + i * 0.92],
        0.85,
        0.44,
        { bridge: 1, side: 1 }
      )
    );
  S.push(
    disc('room', [LEFT.x, LEFT.f, LEFT.z], LEFT.in + 0.45, {
      cp: 1,
      dir: 0,
      floor: 'bath',
      say: 'The bathroom. Of course there is a bathroom.'
    })
  );
  for (let i = 0; i < 5; i++) {
    const z = -6.65 - i * 1.08,
      y = Y.two + 0.02 - 0.45 * Math.sin(((i + 0.5) / 5) * Math.PI);
    S.push(
      box('slat', [-0.3, y, z], 0.8, 0.5, {
        bridge: 1,
        side: -1,
        at: T => [
          -0.3 - i * 0.08,
          y + Math.sin(T * 1.9 - i * 1.25) * 0.42 * Math.sin(((i + 0.5) / 5) * Math.PI),
          z,
          0,
          1,
          1
        ]
      })
    );
  }
  S.push(
    disc('room', [HIGH.x, HIGH.f, HIGH.z], HIGH.in + 0.45, {
      cp: 1,
      dir: 180 * D,
      floor: 'attic',
      say: 'The attic, a little crown of its own.'
    })
  );
  // the basket up to the den
  S.push(
    disc('pot', [5.9, 0, -2.2], 0.95, {
      basket: 1,
      at: T => [5.9, 7.2 + 2.7 * Math.sin(T * 0.8 - 1.2), -2.2, 0, 1, 1]
    }),
    disc('room', [DEN.x, DEN.f, DEN.z], DEN.in + 0.45, {
      cp: 1,
      dir: 180 * D,
      floor: 'den',
      say: 'The den. Everything in here was won in some adventure.'
    })
  );
  // the way to the boat: asleep until the four are awake
  [
    [0.3, 23.85, 6.5],
    [-0.4, 24.7, 7.5]
  ].forEach((p, i) => {
    let k = 0;
    S.push(
      box('branch', p, 0.8, 0.46, {
        at: () => {
          const w = woke();
          k += ((w ? 1 : 0) - k) * 0.05;
          const e = sm(k * 1.6 - i * 0.2);
          return [p[0], p[1] - (1 - e) * 0.9, p[2], (1 - e) * 1.5, e > 0.9 ? 1 : 0, e];
        }
      })
    );
  });
  S.push(disc('spring', [1.5, 25.5, 7.7], 0.9, { h: 7, cap: 1, up: 1 }));
  S.push(box('deck', [BOAT.x, Y.boat, BOAT.z], 1.05, 2.1, { boat: 1, dir: 0 }));
  return S;
};

// ---- a crown: hanging curtains of leaves, opened where a door or a window looks out. The inside is boarded
function crown(b, lb, C, seed, holes, small) {
  const n = a =>
      Math.sin(a * 3 + seed) * 0.5 + Math.sin(a * 7 + seed * 2.3) * 0.3 + Math.sin(a * 13 + seed * 0.7) * 0.2,
    dome = C.r * 1.12,
    N = Math.round(C.r * (small ? 12 : 19)),
    M = small ? 20 : 34,
    hem = a => C.hem + n(a) * C.r * 0.22 + Math.abs(Math.sin(a * 9 + seed)) * 0.5;
  const R = (a, y) => {
      const t = C.top - y,
        k = t < dome ? Math.sqrt(Math.max(0, 1 - (1 - t / dome) ** 2)) : 1 + 0.07 * sm((t - dome) / 9);
      return C.r * k * (1 + 0.035 * Math.sin(a * 11 + seed + y * 0.16) + 0.02 * Math.sin(a * 23 + y * 0.3));
    },
    P = (a, v, o = 0) => {
      const h = hem(a),
        y = C.top - (C.top - h) * (v < 0.5 ? v * v * 1.7 : 0.425 + (v - 0.5) * 1.15),
        r = Math.max(0.02, R(a, y) + o);
      return [C.x + Math.cos(a) * r, y, C.z + Math.sin(a) * r];
    };
  const open = (a, y, m = 0) =>
      holes.some(([d, w, y0, y1]) => turn(a / D, d) < w + m && y > y0 - m * 0.03 && y < y1 + m * 0.02),
    by = {};
  b.mt = 6;
  for (let i = 0; i < N; i++)
    for (let j = 0; j < M; j++) {
      const a0 = (i / N) * TAU,
        a1 = ((i + 1) / N) * TAU,
        q = [P(a0, j / M), P(a1, j / M), P(a1, (j + 1) / M), P(a0, (j + 1) / M)];
      if (open((a0 + a1) / 2, (q[0][1] + q[2][1]) / 2)) continue;
      const c =
          ['#3f8a35', '#448f38', '#3b8433'][
            Math.floor((Math.sin(i * 0.37 + j * 0.9 + seed) + Math.sin(i * 0.9 - j * 0.31)) * 0.74 + 1.5)
          ] || '#3f8a35',
        o = [P(a0, j / M, -0.16), P(a1, j / M, -0.16), P(a1, (j + 1) / M, -0.16), P(a0, (j + 1) / M, -0.16)];
      (by[c] ||= []).push(...q[0], ...q[1], ...q[2], ...q[0], ...q[2], ...q[3]);
      (by['#2f5f35'] ||= []).push(...o[0], ...o[2], ...o[1], ...o[0], ...o[3], ...o[2]);
    }
  for (const c in by) raw(b, by[c], c, { vary: 0.05, sway: 0.05 });
  // strands: each a string of little folded leaves, longest at the hem
  const cnt = Math.round(C.r * (C.top - C.hem) * (small ? 4.5 : 15)),
    L = {};
  for (let i = 0; i < cnt; i++) {
    const a = i * 2.39996 + b.R() * 0.4,
      v0 = Math.pow(b.R(), 0.8) * 0.88,
      len = 0.14 + b.R() * 0.2,
      m = 9 + Math.floor(b.R() * 5),
      c = LEAF[Math.floor(b.R() * 5)],
      off = 0.06 + b.R() * 0.2,
      arr = (L[c] ||= []);
    for (let j = 0; j < m; j++) {
      const v = v0 + (len * j) / m,
        p = P(a + Math.sin(j * 0.5 + i) * 0.006, Math.min(1.06, v), off + 0.05 * Math.sin(j * 0.9 + i));
      if (open(a, p[1], 5)) continue;
      const s = (small ? 0.42 : 0.27) + 0.12 * b.R(),
        t = a + (j % 2 ? 0.9 : -0.9),
        ox = Math.cos(t) * s * 0.62,
        oz = Math.sin(t) * s * 0.62,
        w = s * 0.3,
        tx = -Math.sin(a) * w,
        tz = Math.cos(a) * w,
        tip = [p[0] + ox, p[1] - s * 1.35, p[2] + oz],
        md = [p[0] + ox * 0.5, p[1] - s * 0.6, p[2] + oz * 0.5];
      arr.push(...p, md[0] + tx, md[1], md[2] + tz, ...tip, ...p, ...tip, md[0] - tx, md[1], md[2] - tz);
    }
  }
  lb.mt = 6;
  for (const c in L) raw(lb, L[c], c, { vary: 0.12, sway: 0.22 });
  return { R, open };
}
// boards standing in a ring, with the doorways left out
const ringWall = (b, C, r, y0, y1, holes, cols, n) => {
  b.mt = 2;
  for (let i = 0; i < n; i++) {
    const d = ((i + 0.5) / n) * 360,
      h = holes.find(h => turn(d, h[0]) < h[1]),
      p = a => pol(d, r, a),
      put = (a, c) => {
        if (c - a > 0.05) {
          const q = p((a + c) / 2);
          b.box(
            0.09,
            c - a,
            ((TAU * r) / n) * 0.97,
            cols[(i * 7 + (i >> 2)) % cols.length],
            C.x + q[0],
            q[1],
            C.z + q[2],
            [0, -d * D, 0],
            { vary: 0.05, glow: 0.1 }
          );
        }
      };
    if (!h) put(y0, y1);
    else {
      put(y0, Math.max(y0, h[2]));
      put(Math.min(y1, h[3]), y1);
    }
  }
};
const floorOf = (b, C, r, y, cols, hatch) => {
  b.mt = 2;
  const w = 0.42,
    n = Math.ceil(r / w);
  for (let i = -n; i <= n; i++) {
    const z = i * w,
      h = Math.sqrt(Math.max(0, r * r - z * z));
    if (h < 0.25) continue;
    let parts = [[-h, h]];
    if (hatch && Math.abs(z - hatch[1]) < 0.95)
      parts = [
        [-h, hatch[0] - 0.95],
        [hatch[0] + 0.95, h]
      ];
    for (const [a, c] of parts)
      if (c - a > 0.2)
        b.box(
          c - a,
          0.1,
          w - 0.018,
          cols[((i + 50) * 7) % cols.length],
          C.x + (a + c) / 2,
          y - 0.05,
          C.z + z,
          [0, 0, 0],
          { vary: 0.05 }
        );
  }
  for (const k of [-0.55, 0.55])
    b.beam([C.x - r * 0.8, y - 0.22, C.z + k * r], [C.x + r * 0.8, y - 0.22, C.z + k * r], 0.12, DARKW, { seg: 8 });
};
// a window with its own little roof, poking out through the leaves
const windowOut = (b, C, d, r, y, w = 0.5, h = 0.85) => {
  const c = Math.cos(d * D),
    s = Math.sin(d * D),
    at = (o, v, u) => [C.x + c * (r + o) - s * u, y + v, C.z + s * (r + o) + c * u],
    rot = [0, -d * D, 0];
  b.mt = 2;
  for (const e of [-1, 1]) {
    b.box(1.1, h * 2 + 0.2, 0.12, '#8a5f4a', ...at(-0.38, 0, e * w), rot);
    b.box(1.1, 0.12, w * 2 + 0.2, '#8a5f4a', ...at(-0.38, e * h, 0), rot);
  }
  b.box(0.09, h * 2, 0.06, '#8a5f4a', ...at(0.06, 0, 0), rot);
  b.box(0.09, 0.06, w * 2, '#8a5f4a', ...at(0.06, 0.1, 0), rot);
  b.mt = 1;
  b.box(0.04, h * 2, w * 2, '#ffcf7a', ...at(0, 0, 0), rot, { glow: 0.85, vary: 0 });
  b.mt = 2;
  for (let k = 0; k < 3; k++)
    for (let i = 0; i < 5; i++)
      b.box(
        0.34,
        0.05,
        (w * 2 + 0.7) / 5 - 0.01,
        ['#7b6a72', '#6a5a63', '#8d7b83'][(i + k) % 3],
        ...at(0.1 + k * 0.2, h + 0.42 - k * 0.15, ((i - 2) * (w * 2 + 0.7)) / 5 + (k % 2) * 0.05),
        [0, -d * D, -0.62]
      );
};
const doorOut = (b, C, d, r, y, col = '#c9607a') => {
  const c = Math.cos(d * D),
    s = Math.sin(d * D),
    at = (o, v, u) => [C.x + c * (r + o) - s * u, y + v, C.z + s * (r + o) + c * u],
    rot = [0, -d * D, 0];
  b.mt = 2;
  for (const e of [-1, 1]) b.box(0.5, 2.5, 0.15, '#7a4a3a', ...at(0, 1.25, e * 0.82), rot);
  b.box(0.55, 0.18, 1.95, '#7a4a3a', ...at(0, 2.55, 0), rot);
  const A = d + 90 + 62,
    q = at(0.15, 0, 0.78);
  for (let i = 0; i < 4; i++) {
    const u = (i + 0.5) * 0.36;
    b.box(
      0.34,
      2.3,
      0.07,
      i % 2 ? col : '#b5526b',
      q[0] + Math.cos(A * D - Math.PI * 0.5) * u,
      y + 1.17,
      q[2] + Math.sin(A * D - Math.PI * 0.5) * u,
      [0, -(A - 90) * D, 0]
    );
  }
  for (let k = 0; k < 3; k++)
    for (let i = 0; i < 6; i++)
      b.box(
        0.36,
        0.05,
        0.38,
        ['#7b6a72', '#6a5a63', '#8d7b83'][(i + k) % 3],
        ...at(0.15 + k * 0.22, 3.02 - k * 0.17, (i - 2.5) * 0.39),
        [0, -d * D, -0.62]
      );
};

export async function makeTreehouse(X) {
  const { scene, W, snd, me, kids, small, say } = X,
    G = X.G,
    gy = W.heightAt(TREE.x, TREE.z),
    mat = W.lit,
    tmp = V(),
    t2 = V(),
    q = new THREE.Quaternion(),
    m4 = new THREE.Matrix4();
  let on = true,
    k = 1,
    glowT = 0;
  const WAKE = ['the brass hand', 'the bath tap', 'the attic bell', 'the stove'],
    awake = () => (G().rooms ||= []),
    all = () => awake().length >= 4;
  const ground = (x, z) => W.heightAt(TREE.x + x, TREE.z + z) - gy,
    big = [],
    extraB = [],
    BRIDGE_L = [
      [0.1, Y.one, 5.5],
      [0.35, Y.one, LEFT.z - 2.35]
    ],
    BRIDGE_R = [
      [-0.3, Y.two, -5.5],
      [-0.7, Y.two, HIGH.z + 2.1]
    ];
  // doors and windows: angle, half width in degrees, from, to
  const MH = [
      [90, 9.5, Y.one, Y.one + 2.6],
      [-90, 9.5, Y.two, Y.two + 2.6],
      [90, 11, Y.three, Y.three + 2.5]
    ],
    MW = [
      [28, 5.5, 15.1, 16.9],
      [-32, 5.5, 15.1, 16.9],
      [12, 5.5, 19.6, 21.4],
      [150, 5.5, 15.1, 16.9],
      [-150, 5.5, 19.6, 21.4],
      [35, 6, 24, 25.5]
    ],
    LH = [[-90, 19, Y.one, Y.one + 2.6]],
    LW = [
      [20, 11, 15.1, 16.8],
      [150, 11, 15.1, 16.8]
    ],
    HH = [[90, 21, Y.two, Y.two + 2.6]],
    HW = [[10, 12, 19.5, 21.2]],
    DH = [[115, 24, Y.den, Y.den + 2.6]],
    DW = [
      [10, 11, 10.8, 12.5],
      [-70, 11, 10.8, 12.5]
    ];
  const look = b => {
    // ---- the trunk, hollow at the front door
    b.mt = 8;
    const tw = small ? 40 : 84,
      th = small ? 24 : 60,
      arr = [],
      inn = [],
      tp = (i, j, o = 0) => {
        const a = (i / tw) * TAU,
          y = -1 + (15.25 * j) / th,
          ridge =
            1 +
            0.05 * Math.sin(a * 7 + y * 0.5) +
            0.03 * Math.sin(a * 17 - y * 0.9) +
            0.11 * sm(1 - y / 3.5) * Math.sin(a * 5 + 0.6),
          r = trunkR(y) * ridge + o;
        return [Math.cos(a) * r, y, Math.sin(a) * r];
      };
    for (let i = 0; i < tw; i++)
      for (let j = 0; j < th; j++) {
        const A = tp(i, j),
          C = tp(i + 1, j + 1),
          d = ((i + 0.5) / tw) * 360,
          y = (A[1] + C[1]) / 2,
          half = y < Y.deck + 1.5 ? 15 : 15 * Math.sqrt(Math.max(0, 1 - ((y - Y.deck - 1.5) / 0.95) ** 2));
        if (turn(d, 0) < half && y > Y.deck - 0.05) continue;
        const B2 = tp(i + 1, j),
          E = tp(i, j + 1);
        arr.push(...A, ...C, ...B2, ...A, ...E, ...C);
        if (y > Y.deck - 0.3 && y < 9) {
          const a2 = tp(i, j, -0.45),
            b2 = tp(i + 1, j, -0.45),
            c2 = tp(i + 1, j + 1, -0.45),
            e2 = tp(i, j + 1, -0.45);
          inn.push(...a2, ...b2, ...c2, ...a2, ...c2, ...e2);
        }
      }
    raw(b, arr, BARK, { vary: 0.05 });
    b.mt = 2;
    raw(b, inn, '#7a5636', { vary: 0.04, glow: 0.2 });
    b.mt = 8;
    for (const [x, y, z, r] of [
      [2.1, 9.6, 2.5, 0.55],
      [-3.1, 3.4, 2.9, 0.7],
      [1.2, 2.2, -4.6, 0.6]
    ]) {
      const d = Math.hypot(x, z);
      for (let i = 0; i < 3; i++)
        b.add(
          new Ring(r * (1 - i * 0.28), 0.13, 9, 26),
          i ? '#3c2c1d' : BARK2,
          [x, y, z],
          [0, Math.atan2(x / d, z / d), 0],
          [0.7, 1.25, 1]
        );
    }
    // the great root with the steps, and the others
    for (const R of ROOTS) limb(b, R.P, R.a, R.b, BARK, R.a > 1.5 ? 20 : 14);
    // branches that carry the smaller crowns, and the one that holds the boat
    limb(
      b,
      [
        pol(80, 2.2, 7.6),
        [0.5, 9.2, 5.2],
        [0.9, 10.6, 9.4],
        [0.5, 12.2, 13],
        [LEFT.x, 15.4, LEFT.z],
        [LEFT.x, 19, LEFT.z]
      ],
      1.25,
      0.3,
      BARK,
      18
    );
    limb(
      b,
      [
        pol(-95, 2, 9),
        [-0.9, 10.6, -5.6],
        [-1.3, 13, -10.2],
        [HIGH.x - 0.3, 16, -13.2],
        [HIGH.x, 19.4, HIGH.z],
        [HIGH.x, 23, HIGH.z]
      ],
      1.05,
      0.25,
      BARK,
      18
    );
    limb(
      b,
      [pol(-50, 3, 3.4), [3.9, 5, -4.4], [5.2, 7.2, -6.2], [DEN.x, 10.4, DEN.z], [DEN.x, 14.6, DEN.z]],
      1.15,
      0.28,
      BARK,
      16
    );
    limb(
      b,
      [
        [0, 20.6, 0],
        [0, 21.7, 4.4],
        [-0.3, 22.3, 8.4],
        [-0.1, 24, 11.2],
        [BOAT.x, 27, BOAT.z + 0.3],
        [BOAT.x, 30.1, BOAT.z]
      ],
      0.8,
      0.42,
      BARK,
      18
    );
    for (const [C, y] of [
      [LEFT, 12.8],
      [HIGH, 16.8],
      [DEN, 8.6]
    ])
      for (let i = 0; i < 5; i++) {
        const a = (i / 5) * TAU + 0.4;
        limb(
          b,
          [
            [C.x + (C === LEFT ? 0.2 : 0), y - 1.3, C.z + (C === LEFT ? -0.8 : C === HIGH ? 0.9 : 0.3)],
            [C.x + Math.cos(a) * 1.2, y, C.z + Math.sin(a) * 1.2],
            [C.x + Math.cos(a) * 2.1, y + 1.45, C.z + Math.sin(a) * 2.1]
          ],
          0.3,
          0.12,
          BARK,
          8
        );
      }
    limb(
      b,
      [
        [0, 13.8, 0],
        [0.3, 18, 0.2],
        [-0.2, 23, -0.2],
        [0, 27.4, 0]
      ],
      1.5,
      0.45,
      BARK,
      18
    );
    for (const s of steps.filter(s => s.root)) {
      b.mt = 2;
      b.cyl(0.07, 0.07, 0.4, DARKW, s.x, s.y - 0.28, s.z);
    }
    // ---- rooms: boards outside in, floors, doors, windows
    const IN = ['#a87849', '#9a6c41', '#b38655', '#8f643c'];
    for (const [y0, y1] of [
      [Y.one, Y.two],
      [Y.two, Y.three]
    ])
      ringWall(b, MAIN, 5.72, y0, y1, [...MH, ...MW], IN, 44);
    ringWall(b, MAIN, 5.25, Y.three, Y.three + 2.5, [...MH, ...MW], IN, 40);
    floorOf(
      b,
      MAIN,
      5.95,
      Y.one,
      WOOD,
      pol(238, 4.2, 0).filter((_, i) => i !== 1)
    );
    floorOf(
      b,
      MAIN,
      5.95,
      Y.two,
      ['#9c8a5c', '#a8966a', '#8d7c51', '#b0a074'],
      pol(262, 4, 0).filter((_, i) => i !== 1)
    );
    floorOf(
      b,
      MAIN,
      5.5,
      Y.three,
      WOOD,
      pol(236, 3.5, 0).filter((_, i) => i !== 1)
    );
    for (const [C, h, w, c] of [
      [LEFT, LH, LW, ['#7fa3a8', '#6f9298', '#8fb2b5']],
      [HIGH, HH, HW, ['#6f8a55', '#5f7a4a', '#7d9762']],
      [DEN, DH, DW, ['#8a6a4a', '#7c5d40', '#997655']]
    ]) {
      ringWall(b, C, C.in + 0.12, C.f, C.f + 3.2, [...h, ...w], c, 24);
      floorOf(b, C, C.in + 0.15, C.f, WOOD);
    }
    doorOut(b, MAIN, 90, 6.25, Y.one);
    doorOut(b, MAIN, -90, 6.25, Y.two);
    doorOut(b, MAIN, 90, 5.9, Y.three, '#d98a4a');
    doorOut(b, LEFT, -90, 2.95, Y.one);
    doorOut(b, HIGH, 90, 2.7, Y.two);
    doorOut(b, DEN, 115, 2.95, Y.den);
    for (const [C, L, r] of [
      [MAIN, MW, 6.35],
      [LEFT, LW, 3.1],
      [HIGH, HW, 2.85],
      [DEN, DW, 3.1]
    ])
      for (const w of L) windowOut(b, C, w[0], w[2] > 23 ? 5.75 : r, (w[2] + w[3]) / 2, 0.5, (w[3] - w[2]) / 2 - 0.04);
    {
      b.mt = 2;
      const fr = [
          [-0.98, 0],
          [-0.98, 1.5],
          [-0.86, 1.98],
          [-0.52, 2.36],
          [0, 2.52],
          [0.52, 2.36],
          [0.86, 1.98],
          [0.98, 1.5],
          [0.98, 0]
        ],
        X0 = trunkR(5) + 0.02;
      for (let i = 1; i < fr.length; i++) {
        const p = fr[i - 1],
          q2 = fr[i];
        for (const [o, w] of [
          [0.12, 0.15],
          [-0.2, 0.2]
        ])
          b.beam([X0 + o, Y.deck + p[1], p[0]], [X0 + o, Y.deck + q2[1], q2[0]], w, '#a5683a', { seg: 10 });
      }
      for (let i = 0; i < 4; i++)
        b.box(
          0.09,
          2.2,
          0.44,
          ['#c97a30', '#d98a3a'][i % 2],
          X0 + 0.32 + i * 0.36,
          Y.deck + 1.12,
          1.15 + i * 0.2,
          [0, 1.06, 0]
        );
    }
    // ---- decks: posts, struts, a rail you can lean on
    const post = (x, y, z, h = 1) => {
        b.mt = 2;
        b.beam([x, y - 0.2, z], [x, y + h, z], 0.06, '#8a5a2f', { seg: 9 });
      },
      railing = (pts, y, h = 0.95) => {
        for (let i = 0; i < pts.length; i++) {
          post(pts[i][0], y, pts[i][1], h);
          if (i) {
            const a = pts[i - 1],
              c = pts[i];
            b.mt = 2;
            for (const e of [h - 0.04, h * 0.5])
              b.beam([a[0], y + e, a[1]], [c[0], y + e, c[1]], 0.045, '#b9793a', { seg: 8 });
            big.push([a[0], y, a[1], c[0], y, c[1], h]);
          }
        }
      };
    railing(
      [
        [6.75, 3.6],
        [6.75, 1.6],
        [6.75, 0.9]
      ],
      Y.deck
    );
    railing(
      [
        [4, 3.65],
        [5.4, 3.65],
        [6.75, 3.65]
      ],
      Y.deck
    );
    for (const z of [-2.2, 0, 2.4]) {
      b.beam([6.5, Y.deck - 0.15, z], [3.6, Y.deck - 2.1, z * 0.8], 0.11, DARKW, { seg: 9 });
    }
    {
      const g = [
        [1.45, 6.35],
        [-0.2, 6.45],
        [-1.55, 6.35],
        [-3.2, 5.9],
        [-4.6, 5.1]
      ];
      railing(g, Y.gal);
      railing(
        [
          [1.65, 3.9],
          [1.6, 5.1],
          [1.45, 6.35]
        ],
        Y.gal
      );
      for (const [x, z] of [
        [1, 6],
        [-1.2, 6.1],
        [-3.4, 5.3]
      ])
        b.beam([x, Y.gal - 0.15, z], [x * 0.55, Y.gal - 2, z * 0.5], 0.1, DARKW, { seg: 9 });
    }
    // ladder to look at, beside the planks
    b.mt = 2;
    for (const e of [-0.3, 0.3])
      b.beam([4.1 + e * 0.5, Y.deck, 3.1 + e], [2.2 + e * 0.4, Y.gal + 0.6, 3.9 + e * 0.5], 0.05, '#8a5a2f', {
        seg: 8
      });
    for (let i = 1; i < 9; i++) {
      const t = i / 9;
      b.beam(
        [4.1 - 1.9 * t - 0.16, Y.deck + 3.9 * t, 3.1 + 0.8 * t - 0.28],
        [4.1 - 1.9 * t + 0.16, Y.deck + 3.9 * t, 3.1 + 0.8 * t + 0.28],
        0.03,
        '#b9793a',
        { seg: 7 }
      );
    }
    // ---- bridges: two ropes, and ties down to the boards
    for (const [A, C, n] of [
      [...BRIDGE_L, 7],
      [...BRIDGE_R, 6]
    ])
      for (const e of [-0.95, 0.95]) {
        b.mt = 5;
        const top = ropeOn(b, [A[0] + e, A[1] + 1.05, A[2]], [C[0] + e, C[1] + 1.05, C[2]], 0.5, 0.04, '#c9a06a', 12),
          low = ropeOn(
            b,
            [A[0] + e * 0.9, A[1] - 0.05, A[2]],
            [C[0] + e * 0.9, C[1] - 0.05, C[2]],
            0.5,
            0.05,
            '#a87d4a',
            12
          );
        for (let i = 1; i < 12; i += 2) b.beam(top[i], low[i], 0.02, '#c9a06a', { seg: 5 });
        for (let i = 1; i < top.length; i++)
          big.push([low[i - 1][0], low[i - 1][1] + 0.05, low[i - 1][2], low[i][0], low[i][1] + 0.05, low[i][2], 0.95]);
      }
    // sills in the doorways
    for (const [C, d, r0, r1, y] of [
      [MAIN, 90, 5.55, 6.15, Y.one],
      [MAIN, -90, 5.55, 6.15, Y.two],
      [MAIN, 90, 5.1, 5.85, Y.three],
      [LEFT, -90, 2.4, 2.95, Y.one],
      [HIGH, 90, 2.15, 2.7, Y.two],
      [DEN, 115, 2.4, 2.95, Y.den]
    ]) {
      const p = pol(d, (r0 + r1) / 2, 0);
      b.mt = 2;
      b.box(r1 - r0, 0.1, 1.6, '#a5683a', C.x + p[0], y - 0.045, C.z + p[2], [0, -d * D, 0]);
    }
    furnish(b);
    yard(b);
    // ---- the boat: a clinker hull, red below, cream above
    const hull = [],
      BL = 2.75,
      BW = 1.35;
    {
      const rib = (t, v) => {
        const z = (t * 2 - 1) * BL,
          w = BW * Math.pow(Math.max(0, 1 - Math.abs(t * 2 - 1) ** 2.6), 0.6),
          y = Y.boat + 0.62 + 0.22 * (t * 2 - 1) ** 2 - v * 1.35;
        return [w * Math.sqrt(Math.max(0, 1 - (v * 0.96) ** 2.2)), y, z * (1 - v * 0.18)];
      };
      for (let j = 0; j < 7; j++) {
        const c = j < 1 ? '#8a5a34' : j < 3 ? '#efe0bd' : j < 4 ? '#d9c79d' : '#c4473a',
          out = [],
          ins = [];
        for (let i = 0; i < 26; i++)
          for (const s of [-1, 1]) {
            const f = (ii, v, o) => {
                const p = rib(ii / 26, v);
                return [BOAT.x + s * Math.max(0, p[0] + o), p[1], BOAT.z + p[2]];
              },
              A = f(i, j / 7, 0.03),
              B2 = f(i + 1, j / 7, 0.03),
              C = f(i + 1, (j + 1) / 7, 0.06),
              E = f(i, (j + 1) / 7, 0.06),
              F = s > 0 ? [A, C, B2, A, E, C] : [A, B2, C, A, C, E];
            out.push(...F.flat());
            const a = f(i, j / 7, -0.05),
              b2 = f(i + 1, j / 7, -0.05),
              c2 = f(i + 1, (j + 1) / 7, -0.05),
              e2 = f(i, (j + 1) / 7, -0.05);
            ins.push(...(s > 0 ? [a, b2, c2, a, c2, e2] : [a, c2, b2, a, e2, c2]).flat());
          }
        b.mt = 7;
        raw(b, out, c, { vary: 0.03 });
        b.mt = 2;
        raw(b, ins, '#9a6c41', { vary: 0.04 });
      }
      for (const s of [-1, 1]) {
        const g = Array.from({ length: 15 }, (_, i) => {
          const p = rib(0.03 + (i / 14) * 0.94, 0);
          return [BOAT.x + s * p[0], p[1] + 0.02, BOAT.z + p[2]];
        });
        b.mt = 2;
        b.tube(g, 0.06, 0.06, '#7a4a2a');
        for (let i = 1; i < g.length; i++) {
          big.push([g[i - 1][0], Y.boat, g[i - 1][2], g[i][0], Y.boat, g[i][2], 0.95]);
        }
      }
    }
    for (const e of [-1, 1])
      big.push([BOAT.x - 0.7, Y.boat, BOAT.z + e * 2.25, BOAT.x + 0.7, Y.boat, BOAT.z + e * 2.25, 0.95]);
    // the umbrella, its table, the chairs, the glass on its stand
    b.mt = 2;
    b.cyl(0.06, 0.06, 3.3, '#efe0bd', BOAT.x, Y.boat + 1.65, BOAT.z + 0.5, [0, 0, 0], { seg: 14 });
    b.cyl(0.5, 0.5, 0.06, '#b9793a', BOAT.x, Y.boat + 0.75, BOAT.z + 0.5, [0, 0, 0], { seg: 30 });
    b.mt = 5;
    for (let i = 0; i < 10; i++) {
      const a0 = (i / 10) * TAU,
        a1 = ((i + 1) / 10) * TAU,
        c = ['#ffc93c', '#ee8a34'][i % 2],
        f = (a, r) => [BOAT.x + Math.cos(a) * r, Y.boat + 3.35 - r * r * 0.17, BOAT.z + 0.5 + Math.sin(a) * r],
        A = [];
      for (let j = 0; j < 6; j++) {
        const r0 = (j / 6) * 1.95,
          r1 = ((j + 1) / 6) * 1.95,
          sag = (j + 1) / 6,
          am = (a0 + a1) / 2,
          p = f(a0, r0),
          u = f(a1, r0),
          v = f(a1, r1),
          w = f(a0, r1);
        A.push(...p, ...u, ...v, ...p, ...v, ...w, ...p, ...v, ...u, ...p, ...w, ...v);
      }
      raw(b, A, c, { vary: 0.03, sway: 0.03 });
    }
    b.mt = 1;
    b.blob(0.09, '#ffe9b0', BOAT.x, Y.boat + 3.42, BOAT.z + 0.5, [1, 1.4, 1]);
    b.mt = 4;
    b.beam([BOAT.x + 0.35, Y.boat, BOAT.z + 1.75], [BOAT.x + 0.35, Y.boat + 1.05, BOAT.z + 1.75], 0.04, '#3a3f4a', {
      seg: 9
    });
    b.cyl(0.09, 0.13, 0.75, '#2f3440', BOAT.x + 0.45, Y.boat + 1.2, BOAT.z + 1.85, [1.2, 0.5, 0], { seg: 16 });
    b.cyl(0.14, 0.14, 0.08, '#c9a33a', BOAT.x + 0.62, Y.boat + 1.33, BOAT.z + 2.16, [1.2, 0.5, 0], { seg: 18 });
    // the crooked stove pipe, the pennant's pole
    b.mt = 4;
    limb(
      b,
      [
        [-3.2, 24.6, -3.4],
        [-4.6, 25.4, -4.7],
        [-5.3, 26.1, -5.3],
        [-5.35, 28.2, -5.35],
        [-5.2, 30.6, -5.3]
      ],
      0.26,
      0.2,
      '#6d4f45',
      12
    );
    b.cyl(0.46, 0.4, 0.3, '#54403a', -5.2, 30.8, -5.3, [0, 0, 0], { seg: 18 });
    b.cyl(0.28, 0.28, 0.1, '#8a6a5c', -5.33, 27.6, -5.33, [0, 0, 0], { seg: 16 });
    b.beam([HIGH.x, 24.2, HIGH.z], [HIGH.x, 28.2, HIGH.z], 0.05, '#c9c3b5', { seg: 10 });
  };
  const furnish = b => {
    const soft = (c, w, h, d, x, y, z, a) => {
      b.mt = 5;
      b.box(w, h, d, c, x, y, z, [0, a, 0]);
    };
    // trunk: piles of gold and caps, chests, a sword rack of sticks, a ladder up into the dark
    b.mt = 4;
    const gold = ['#e8b23a', '#f3c84e', '#d39a2c', '#ffd873'],
      caps = ['#d8503c', '#3f8f9f', '#e9e0c9', '#8f5fb0'];
    for (const [d, r, h, w] of [
      [105, 2.2, 1.25, 1.1],
      [150, 2.15, 1.7, 1.25],
      [195, 2.2, 1.45, 1.15],
      [240, 2.2, 1, 1]
    ]) {
      const p = pol(d, r, 0);
      b.blob(1, '#d39a2c', p[0], Y.deck, p[2], [w * 0.96, h * 0.9, w * 0.96], { rough: 0.25, glow: 0.12 });
      for (let i = 0; i < (small ? 42 : 170); i++) {
        const v = Math.sqrt(b.R()),
          a = b.R() * TAU,
          x = p[0] + Math.cos(a) * v * w,
          z = p[2] + Math.sin(a) * v * w;
        if (Math.hypot(x, z) > 2.95) continue;
        const cap = b.R() < 0.28;
        b.cyl(
          cap ? 0.1 : 0.085,
          cap ? 0.11 : 0.085,
          0.03,
          cap ? caps[Math.floor(b.R() * 4)] : gold[Math.floor(b.R() * 4)],
          x,
          Y.deck + h * 0.92 * Math.sqrt(Math.max(0, 1 - v * v)) + 0.02,
          z,
          [(b.R() - 0.5) * 1.5, 0, (b.R() - 0.5) * 1.5],
          { seg: 9, glow: 0.15 }
        );
      }
    }
    b.mt = 2;
    for (const [d, r] of [
      [72, 2.4],
      [275, 2.4]
    ]) {
      const p = pol(d, r, 0);
      b.box(0.85, 0.5, 0.55, '#7a4a2a', p[0], Y.deck + 0.25, p[2], [0, -d * D + 1.57, 0]);
      b.mt = 4;
      b.box(0.1, 0.54, 0.59, '#c9a33a', p[0], Y.deck + 0.27, p[2], [0, -d * D + 1.57, 0]);
      b.mt = 2;
    }
    for (const e of [-0.25, 0.25]) b.beam([-0.9 + e, Y.deck, 2.3], [-0.5 + e, 9, 2.5], 0.05, '#b38655', { seg: 8 });
    for (let i = 1; i < 11; i++)
      b.beam(
        [-1.15 + i * 0.036, Y.deck + i * 0.42, 2.3 + i * 0.018],
        [-0.65 + i * 0.036, Y.deck + i * 0.42, 2.3 + i * 0.018],
        0.03,
        '#b38655',
        { seg: 7 }
      );
    // living room: the couch round the back wall, a round table, a shaggy rug, a screen and a game box
    for (let i = 0; i < 7; i++) {
      const d = 150 + i * 10,
        p = pol(d, 4.35, 0),
        p2 = pol(d, 4.95, 0);
      // a base, a stuffed seat on it, and a fat back cushion leaning on the wall
      soft('#7a2836', 0.86, 0.26, 0.84, p[0], Y.one + 0.22, p[2], -d * D);
      soft('#7a2836', 0.2, 1.1, 0.84, p2[0], Y.one + 0.72, p2[2], -d * D);
      here(b, p[0], Y.one + 0.46, p[2], -d * D, () =>
        pillow(b, 0.92, 0.3, 0.87, i % 2 ? '#a23a49' : '#96333f', '#e3b48a', { button: 0 })
      );
      here(b, p2[0] - Math.cos(d * D) * 0.12, Y.one + 0.92, p2[2] - Math.sin(d * D) * 0.12, -d * D, () => {
        const g = b.m;
        b.m = g.clone().multiply(new THREE.Matrix4().makeRotationZ(Math.PI / 2 - 0.1));
        pillow(b, 0.74, 0.34, 0.85, i % 2 ? '#96333f' : '#a23a49', '#e3b48a');
        b.m = g;
      });
    }
    b.mt = 2;
    b.cyl(0.95, 0.9, 0.1, '#a5683a', -1.9, Y.one + 0.55, 2.4, [0, 0, 0], { seg: 36 });
    b.cyl(0.2, 0.4, 0.5, '#7a4a2a', -1.9, Y.one + 0.27, 2.4, [0, 0, 0], { seg: 18 });
    b.mt = 5;
    {
      const P = [];
      for (let i = 0; i < 40; i++) {
        const a = (i / 40) * TAU,
          r = 1.55 + 0.22 * Math.sin(i * 2.9) + 0.12 * Math.sin(i * 5.3);
        P.push(new THREE.Vector2(Math.cos(a) * r, Math.sin(a) * r * 0.85));
      }
      b.add(
        new THREE.ExtrudeGeometry(new THREE.Shape(P), { depth: 0.05, bevelEnabled: false }).toNonIndexed(),
        '#4a3528',
        [2.9, Y.one + 0.01, 1.6],
        [-Math.PI / 2, 0, 0]
      );
    }
    b.mt = 2;
    b.box(0.5, 0.9, 1.1, '#6d4f36', 3.9, Y.one + 0.45, -2.6, [0, 0.6, 0]);
    b.mt = 1;
    b.box(0.55, 0.75, 0.8, '#d9cfa8', 3.9, Y.one + 1.27, -2.6, [0, 0.6, 0]);
    b.box(0.03, 0.52, 0.6, '#6fe0c0', 3.67, Y.one + 1.3, -2.44, [0, 0.6, 0], { glow: 1, vary: 0 });
    here(b, 3.9, Y.one, -2.6, 0.6, () => {
      // the set: a frame round the glass, two dials, ears, and the cupboard it stands on
      b.mt = 2;
      for (const e of [-1, 1]) {
        b.box(0.06, 0.07, 0.72, '#8a5f38', -0.29, 1.3 + e * 0.29, 0.03);
        b.box(0.06, 0.58, 0.06, '#8a5f38', -0.29, 1.3, 0.03 + e * 0.33);
        b.box(0.04, 0.74, 0.48, '#7d5c3f', -0.265, 0.46, e * 0.26);
        for (const x of [-0.2, 0.2]) b.cyl(0.035, 0.025, 0.14, '#4a3524', x, 0.02, e * 0.48, [0, 0, 0], { seg: 10 });
      }
      b.box(0.58, 0.05, 1.18, '#7d5c3f', 0, 0.91, 0);
      b.mt = 4;
      for (const e of [-0.06, 0.06]) b.blob(0.03, '#c9a33a', -0.3, 0.5, e, [1, 1, 1], { vary: 0 });
      for (const e of [-1, 1]) {
        b.beam([0.05, 1.64, e * 0.04], [0.1, 2.15, e * 0.34], 0.01, '#a9abb3', { seg: 6 });
        b.blob(0.025, '#a9abb3', 0.1, 2.16, e * 0.345, [1, 1, 1], { vary: 0 });
      }
      b.cyl(0.07, 0.1, 0.05, '#3a3632', 0.05, 1.66, 0, [0, 0, 0], { seg: 16 });
    });
    b.mt = 5;
    for (const [d, c] of [
      [55, '#7a5ab0'],
      [110, '#3f8f86']
    ]) {
      const p = pol(d, 4.2, 0);
      b.blob(0.5, c, p[0], Y.one + 0.28, p[2], [1, 0.6, 1], { vary: 0.05 });
    }
    // kitchen: the iron stove and its pipe, a counter, pans on hooks, a cold box
    b.mt = 4;
    {
      const p = pol(128, 4.4, 0);
      b.box(1.05, 1.1, 1, '#3a3d45', p[0], Y.two + 0.62, p[2], [0, -128 * D, 0]);
      b.box(
        0.05,
        0.4,
        0.5,
        '#ff9a3a',
        p[0] - Math.cos(128 * D) * 0.55,
        Y.two + 0.6,
        p[2] - Math.sin(128 * D) * 0.55,
        [0, -128 * D, 0],
        { glow: 0.9, vary: 0 }
      );
      b.cyl(0.14, 0.14, 2.6, '#33363d', p[0], Y.two + 2.4, p[2], [0, 0, 0], { seg: 16 });
      for (const e of [-0.3, 0.3])
        b.cyl(0.2, 0.2, 0.05, '#22242a', p[0] + e, Y.two + 1.2, p[2], [0, 0, 0], { seg: 20 });
    }
    {
      const A = pol(150, 3.7, 0),
        B = pol(214, 3.6, 0),
        P = pol(182, 3.9, 0);
      b.mt = 4;
      b.cyl(0.8, 0.72, 0.55, '#b5713a', A[0], Y.two + 0.28, A[2], [0, 0, 0], { seg: 34 });
      b.cyl(0.72, 0.78, 2.1, '#c07a42', B[0], Y.two + 1.05, B[2], [0, 0, 0], { seg: 34 });
      for (const y of [0.3, 1.1, 1.9]) b.cyl(0.8, 0.8, 0.07, '#7d4a24', B[0], Y.two + y, B[2], [0, 0, 0], { seg: 34 });
      b.mt = 2;
      b.cyl(0.66, 0.6, 0.09, '#a87849', P[0], 20.44, P[2], [0, 0, 0], { seg: 30 });
      for (let i = 0; i < 4; i++) {
        const a = i * 1.571 + 0.6;
        b.beam(
          [P[0] + Math.cos(a) * 0.62, Y.two, P[2] + Math.sin(a) * 0.62],
          [P[0] + Math.cos(a) * 0.36, 20.4, P[2] + Math.sin(a) * 0.36],
          0.05,
          '#7a5636',
          { seg: 9 }
        );
      }
    }
    {
      const P = pol(230, 4.3, 0);
      b.mt = 5;
      b.beam([P[0], 18.7, P[2]], [P[0], 14.1, P[2]], 0.035, '#cbb48a', { seg: 7 });
      b.beam([5.9, 14, -2.2], [5.9, 7, -2.2], 0.035, '#cbb48a', { seg: 7 });
      b.mt = 4;
      b.cyl(0.28, 0.28, 0.12, '#6a6f79', P[0], 18.5, P[2], [Math.PI / 2, 0, 0], { seg: 22 });
    }
    b.mt = 2;
    for (let i = 0; i < 4; i++) {
      const d = -128 + i * 13,
        p = pol(d, 4.7, 0);
      b.box(0.8, 0.95, 1.06, ['#c98f4f', '#b97f42'][i % 2], p[0], Y.two + 0.47, p[2], [0, -d * D, 0]);
      b.box(0.9, 0.07, 1.1, '#8a5f38', p[0], Y.two + 0.98, p[2], [0, -d * D, 0]);
    }
    b.mt = 4;
    for (let i = 0; i < 4; i++) {
      const p = pol(-122 + i * 9, 5.35, 0);
      b.cyl(
        0.2,
        0.17,
        0.08,
        ['#b5713a', '#8d8f96', '#c98a4a'][i % 3],
        p[0],
        Y.two + 1.95,
        p[2],
        [0, -(-122 + i * 9) * D, Math.PI / 2],
        { seg: 22 }
      );
    }
    {
      const p = pol(-52, 4.6, 0);
      b.mt = 7;
      b.box(0.95, 1.9, 0.95, '#e2c9d9', p[0], Y.two + 0.95, p[2], [0, 52 * D, 0]);
      b.mt = 4;
      b.box(0.06, 0.5, 0.05, '#8d8f96', p[0] - 0.35, Y.two + 1.2, p[2] + 0.42, [0, 52 * D, 0]);
    }
    b.mt = 2;
    b.cyl(1, 0.95, 0.09, '#b38655', 2.3, Y.two + 0.78, 2.3, [0, 0, 0], { seg: 34 });
    b.cyl(0.12, 0.3, 0.76, '#7a5636', 2.3, Y.two + 0.38, 2.3, [0, 0, 0], { seg: 16 });
    for (const [a, c] of [
      [0.4, '#ffd873'],
      [2, '#d8503c'],
      [4, '#fff3df']
    ]) {
      b.mt = 1;
      b.cyl(0.2, 0.14, 0.05, c, 2.3 + Math.cos(a) * 0.6, Y.two + 0.86, 2.3 + Math.sin(a) * 0.6, [0, 0, 0], { seg: 22 });
    }
    // bedroom: the big bed of furs, a drawer with a little bed in it, a chest, a lamp
    b.mt = 2;
    b.box(2.2, 0.5, 2.9, '#7a4a2a', -2.6, Y.three + 0.25, 0.9, [0, 0.25, 0]);
    for (let i = 0; i < 11; i++) {
      b.mt = 5;
      b.blob(
        0.62,
        ['#c9654a', '#a8503a', '#d98a62', '#8a4a38'][i % 4],
        -2.6 + (((i * 7) % 5) - 2) * 0.4,
        Y.three + 0.62 + (i % 3) * 0.05,
        0.9 + (((i * 3) % 7) - 3) * 0.4,
        [1, 0.3, 1],
        { vary: 0.08 }
      );
    }
    b.blob(0.5, '#f2e6cf', -2.3, Y.three + 0.85, 2, [1.3, 0.45, 0.7], { vary: 0.03 });
    b.mt = 2;
    b.box(1.1, 1.5, 0.75, '#8f643c', -2.1, Y.three + 0.75, -3.4, [0, 0.5, 0]);
    for (let i = 0; i < 3; i++) b.box(1, 0.38, 0.1, '#a87849', -1.9, Y.three + 0.32 + i * 0.46, -3.02, [0, 0.5, 0]);
    b.mt = 1;
    b.cyl(0.08, 0.14, 0.3, '#c9a33a', -2.1, Y.three + 1.65, -3.4, [0, 0, 0], { seg: 14 });
    b.cyl(0.16, 0.3, 0.3, '#ffcf7a', -2.1, Y.three + 1.92, -3.4, [0, 0, 0], { seg: 20, glow: 0.9 });
    // bathroom: tub, basin, curtain, mirror
    b.mt = 7;
    b.add(
      new Turned(
        [
          [0, 0.05],
          [0.7, 0.08],
          [0.92, 0.5],
          [0.98, 0.62],
          [0.88, 0.62],
          [0.66, 0.16],
          [0, 0.14]
        ].map(p => new THREE.Vector2(...p)),
        34
      ),
      '#eef0ea',
      [LEFT.x - 0.9, Y.one, LEFT.z + 1],
      [0, 0, 0],
      [1, 1, 0.8]
    );
    b.mt = 4;
    for (const y of [0.9, 1.1])
      b.beam([LEFT.x - 1.75, Y.one + y, LEFT.z + 1], [LEFT.x - 1.25, Y.one + y, LEFT.z + 1], 0.05, '#c9a33a', {
        seg: 10
      });
    b.beam([LEFT.x - 1.8, Y.one, LEFT.z + 1], [LEFT.x - 1.8, Y.one + 1.2, LEFT.z + 1], 0.06, '#c9a33a', { seg: 10 });
    b.mt = 7;
    b.cyl(0.4, 0.2, 0.25, '#eef0ea', LEFT.x + 1.5, Y.one + 0.85, LEFT.z + 0.9, [0, 0, 0], { seg: 26 });
    b.mt = 5;
    for (let i = 0; i < 9; i++)
      b.cyl(
        0.1,
        0.1,
        2,
        i % 2 ? '#3a5fb0' : '#476fc4',
        LEFT.x - 1.7 + i * 0.17,
        Y.one + 1.35,
        LEFT.z + 1.95 - Math.abs(i - 4) * 0.05,
        [0, 0, 0],
        { seg: 10 }
      );
    // attic: cushions, a hanging bag, the bell's frame; den: desk, books, the brass hand
    b.mt = 5;
    for (const [x, z, c] of [
      [-1, -1, '#c95f8a'],
      [0.9, -1.2, '#d9a33a'],
      [-1.3, 0.4, '#3f8f86']
    ])
      b.blob(0.45, c, HIGH.x + x, Y.two + 0.22, HIGH.z + z, [1, 0.5, 1], { vary: 0.05 });
    b.mt = 2;
    for (const e of [-0.5, 0.5])
      b.beam([HIGH.x + e, Y.two, HIGH.z - 1.5], [HIGH.x + e, Y.two + 2, HIGH.z - 1.5], 0.06, DARKW, { seg: 9 });
    b.beam([HIGH.x - 0.6, Y.two + 1.95, HIGH.z - 1.5], [HIGH.x + 0.6, Y.two + 1.95, HIGH.z - 1.5], 0.07, DARKW, {
      seg: 9
    });
    b.mt = 2;
    b.box(1.5, 0.08, 0.75, '#a87849', DEN.x + 1.1, Y.den + 0.78, DEN.z + 0.9, [0, 1, 0]);
    for (const [a, c] of [
      [-0.5, -0.2],
      [0.5, 0.2],
      [-0.2, 0.5],
      [0.3, -0.5]
    ])
      b.beam(
        [DEN.x + 1.1 + a, Y.den, DEN.z + 0.9 + c],
        [DEN.x + 1.1 + a * 0.9, Y.den + 0.76, DEN.z + 0.9 + c * 0.9],
        0.05,
        DARKW,
        { seg: 8 }
      );
    b.mt = 2;
    b.box(0.35, 1.9, 1.4, '#7a5636', DEN.x + 1.1, Y.den + 0.95, DEN.z - 1.75, [0, 0.9, 0]);
    for (let i = 0; i < 18; i++)
      b.box(
        0.26,
        0.34,
        0.1,
        ['#a5504a', '#3f7f86', '#c9a33a', '#5f7a4a', '#7a5ab0'][i % 5],
        DEN.x + 0.98 + ((i % 6) - 2.5) * 0.125,
        Y.den + 0.45 + Math.floor(i / 6) * 0.55,
        DEN.z - 1.64 + ((i % 6) - 2.5) * 0.16,
        [0, 0.9, 0]
      );
    b.mt = 2;
    b.cyl(0.55, 0.62, 0.25, '#7a5636', DEN.x - 1.2, Y.den + 0.12, DEN.z - 1, [0, 0, 0], { seg: 26 });
    b.mt = 4;
    b.cyl(0.34, 0.42, 0.9, '#2f5fa8', DEN.x - 1.2, Y.den + 0.7, DEN.z - 1, [0, 0, 0], { seg: 26 });
    b.blob(0.46, '#3a6fbf', DEN.x - 1.2, Y.den + 1.4, DEN.z - 1, [1, 1.05, 0.6], { rough: 0.05, vary: 0.03 });
    for (let i = 0; i < 4; i++)
      for (let j = 0; j < 3; j++)
        b.cyl(
          0.1,
          0.11,
          0.24,
          j % 2 ? '#2f5fa8' : '#4a80d0',
          DEN.x - 1.55 + i * 0.23,
          Y.den + 1.85 + j * 0.24 - Math.abs(i - 1.5) * 0.07,
          DEN.z - 1,
          [0, 0, 0],
          { seg: 14 }
        );
    b.cyl(0.1, 0.1, 0.5, '#4a80d0', DEN.x - 0.72, Y.den + 1.45, DEN.z - 1, [0, 0, -0.8], { seg: 14 });
  };
  const yard = b => {
    const at = (x, z) => [x, ground(x, z), z]; // the well and its tin hat, with a long-beaked skull on top
    {
      const [x, y, z] = at(9.2, 11.4);
      b.mt = 3;
      for (let r = 0; r < 4; r++)
        for (let i = 0; i < 13; i++) {
          const a = ((i + (r % 2) * 0.5) / 13) * TAU;
          b.box(
            0.3,
            0.24,
            0.42,
            ['#a39a8a', '#8f8677', '#b5ac9b'][(i * 5 + r) % 3],
            x + Math.cos(a) * 0.85,
            y + 0.12 + r * 0.25,
            z + Math.sin(a) * 0.85,
            [0, -a, 0]
          );
        }
      b.mt = 2;
      for (const e of [-1, 1]) b.beam([x, y, z + e * 0.95], [x, y + 2.3, z + e * 0.9], 0.08, DARKW, { seg: 9 });
      b.beam([x, y + 1.75, z - 0.95], [x, y + 1.75, z + 0.95], 0.07, DARKW, { seg: 9 });
      b.mt = 4;
      for (const s of [-1, 1])
        for (let i = 0; i < 6; i++)
          b.box(1.05, 0.05, 0.42, TIN[i % 3], x + s * 0.42, y + 2.5, z + (i - 2.5) * 0.4, [0, 0, -s * 0.75]);
      b.mt = 1;
      b.blob(0.34, '#eee6d2', x, y + 3.15, z, [1.1, 0.9, 0.85], { rough: 0.1 });
      b.add(new THREE.ConeGeometry(0.15, 1, 18).toNonIndexed(), '#e0d6bd', [x + 0.75, y + 3, z], [0, 0, -1.75]);
      for (const e of [-1, 1]) b.blob(0.09, '#2b241d', x + 0.18, y + 3.2, z + e * 0.25, [1, 1, 0.6], { vary: 0 });
      b.mt = 5;
      b.beam([x, y + 1.7, z], [x, y + 1.1, z], 0.02, '#cbb48a');
      b.mt = 2;
      b.cyl(0.2, 0.16, 0.3, '#8a5f38', x, y + 0.98, z, [0, 0, 0], { seg: 18 });
    }
    // the round coop on its legs
    {
      const [x, y, z] = at(10.6, 4.6);
      b.mt = 4;
      for (let i = 0; i < 4; i++) {
        const a = i * 1.571 + 0.5;
        b.beam(
          [x + Math.cos(a) * 1, y - 0.1, z + Math.sin(a) * 1],
          [x + Math.cos(a) * 0.7, y + 1.1, z + Math.sin(a) * 0.7],
          0.06,
          '#3f434c',
          { seg: 9 }
        );
      }
      b.mt = 2;
      b.cyl(1.1, 1.1, 0.14, '#8a5f38', x, y + 1.1, z, [0, 0, 0], { seg: 34 });
      for (let i = 0; i < 22; i++) {
        const a = (i / 22) * TAU;
        if (i > 1 && i < 5) continue;
        b.beam(
          [x + Math.cos(a), y + 1.15, z + Math.sin(a)],
          [x + Math.cos(a), y + 2.15, z + Math.sin(a)],
          0.03,
          i % 4 ? '#b9a07a' : '#7a5636',
          { seg: 7 }
        );
      }
      b.mt = 2;
      for (let r = 0; r < 5; r++)
        for (let i = 0; i < 18; i++) {
          const a = ((i + r * 0.5) / 18) * TAU,
            R = 1.35 - r * 0.25;
          b.box(
            0.36,
            0.05,
            ((TAU * R) / 18) * 1.05,
            ['#7a5a4a', '#6a4c3e', '#8a6a58'][(i + r) % 3],
            x + Math.cos(a) * R * 0.93,
            y + 2.2 + r * 0.15,
            z + Math.sin(a) * R * 0.93,
            [0, -a, -0.5]
          );
        }
      for (let i = 0; i < 6; i++)
        b.box(0.1, 0.04, 0.55, '#b38655', x + 1.3 + i * 0.24, y + 1 - i * 0.17, z + 0.9 + i * 0.1, [0, -0.3, -0.6]);
    }
    // the vegetable bed, with a bent fence
    {
      const [x, y, z] = at(13.6, 9);
      b.mt = 3;
      b.box(3.2, 0.3, 2.1, '#5a3f2a', x, y + 0.05, z, [0, 0.2, 0], { vary: 0.08 });
      b.mt = 6;
      for (let r = 0; r < 3; r++)
        for (let i = 0; i < 6; i++) {
          const px = x - 1.2 + i * 0.48,
            pz = z - 0.65 + r * 0.62 + (i - 3) * -0.1;
          for (let k = 0; k < 5; k++) {
            const a = (k / 5) * TAU + i;
            b.beam(
              [px, y + 0.15, pz],
              [px + Math.cos(a) * 0.17, y + 0.42, pz + Math.sin(a) * 0.17],
              0.035,
              r === 1 ? '#8fd06a' : '#5fa04a',
              { r2: 0.01, seg: 5 }
            );
          }
          if (r !== 1) {
            b.mt = 1;
            b.blob(0.1, r ? '#ee8a34' : '#a04a8a', px, y + 0.22, pz, [1, 0.8, 1], { vary: 0.05 });
            b.mt = 6;
          }
        }
      b.mt = 4;
      for (let i = 0; i < 6; i++)
        b.beam(
          [x - 1.6 + i * 0.62, y - 0.1, z - 1.35 - i * 0.05],
          [x - 1.6 + i * 0.62 + Math.sin(i * 3) * 0.1, y + 0.95, z - 1.35 - i * 0.05],
          0.03,
          '#4a4f58',
          { seg: 7 }
        );
      for (const h of [0.35, 0.8])
        b.beam([x - 1.65, y + h, z - 1.33], [x + 1.55, y + h + 0.06, z - 1.6], 0.02, '#4a4f58', { seg: 6 });
    }
    // stepping stones from the lane to the root, mushrooms, and the fat leaves that grow round the trunk
    b.mt = 3;
    for (let i = 0; i < 9; i++) {
      const t = i / 8,
        [x, y, z] = at(22.5 - 8.2 * t, 1.6 - 5.9 * t + Math.sin(i * 2) * 0.35);
      b.cyl(0.48 + (i % 3) * 0.07, 0.52, 0.16, ['#a39a8a', '#b5ac9b', '#938a7b'][i % 3], x, y + 0.05, z, [0, i, 0], {
        seg: 11
      });
    }
    for (let i = 0; i < (small ? 26 : 46); i++) {
      const d = (i * 137.5) % 360,
        r = 6.9 + ((i * 7) % 10) * 0.28,
        p = pol(d, r, 0);
      if (turn(d, -16) < 24 || turn(d, 20) < 14) continue;
      const y = ground(p[0], p[2]);
      b.mt = 6;
      for (let k = 0; k < 4; k++) {
        const a = k * 1.7 + i,
          h = 0.8 + ((i + k) % 4) * 0.28,
          c = ['#1f6a4a', '#2a7d55', '#185a44'][(i + k) % 3];
        b.blob(0.3, c, p[0] + Math.cos(a) * 0.26, y + h * 0.5, p[2] + Math.sin(a) * 0.26, [0.62, h * 1.7, 0.36], {
          rough: 0.08,
          vary: 0.06
        });
      }
    }
    b.mt = 1;
    for (let i = 0; i < 16; i++) {
      const d = (i * 97) % 360,
        r = 8.8 + (i % 5) * 0.6,
        p = pol(d, r, 0);
      if (turn(d, -16) < 18) continue;
      const y = ground(p[0], p[2]),
        h = 0.22 + (i % 3) * 0.1;
      b.cyl(0.05, 0.07, h, '#f0e3c0', p[0], y + h / 2, p[2], [0, 0, 0], { seg: 10 });
      b.blob(0.18, '#ffc93c', p[0], y + h, p[2], [1, 0.55, 1], { rough: 0.05, glow: 0.25, vary: 0.05 });
    }
    for (const [d, y, r] of [
      [38, 2.6, 4.7],
      [44, 3.1, 4.55],
      [-38, 6, 3.8],
      [72, 5.1, 4],
      [110, 9.4, 3.1]
    ]) {
      const p = pol(d, r, y);
      b.blob(0.24, '#ffc93c', ...p, [1.1, 0.4, 1.1], { rough: 0.05, glow: 0.25 });
    }
    // the tin-roofed shack leaning on the far side
    for (const [x, z, w, h, r] of [
      [-7.4, 2.2, 3.4, 2.3, 0.25],
      [-8.4, -1.7, 2.8, 2.9, -0.1],
      [-6.9, -4.6, 2.6, 2, -0.4]
    ]) {
      const y = ground(x, z);
      b.mt = 2;
      for (let s = 0; s < 4; s++)
        for (let i = 0; i < 9; i++) {
          const a = r + (s * Math.PI) / 2,
            u = ((i - 4) * w) / 9;
          b.box(
            w / 9 - 0.02,
            h + ((i * 3) % 4) * 0.03,
            0.1,
            [RED, '#93443f', '#b25a52', '#87403b'][(i * 5 + s) % 4],
            x + (Math.sin(a) * w) / 2 + Math.cos(a) * u,
            y + h / 2,
            z + (Math.cos(a) * w) / 2 - Math.sin(a) * u,
            [0, a, 0]
          );
        }
      b.mt = 4;
      for (const s of [-1, 1])
        for (let i = 0; i < 11; i++) {
          const u = ((i - 5) * (w + 0.7)) / 11,
            o = s * (w * 0.29);
          b.box(
            w * 0.68,
            0.06,
            ((w + 0.7) / 11) * 1.02,
            TIN[(i * 2 + (s > 0 ? 1 : 0)) % 3],
            x + Math.cos(r) * o + Math.sin(r) * u,
            y + h + w * 0.17 + (i % 2) * 0.03,
            z - Math.sin(r) * o + Math.cos(r) * u,
            [0, r, -s * 0.55]
          );
        }
      b.mt = 1;
      b.box(
        0.7,
        0.7,
        0.05,
        '#ffcf7a',
        x + Math.sin(r - Math.PI / 2) * (w / 2 + 0.06),
        y + 1.35,
        z + Math.cos(r - Math.PI / 2) * (w / 2 + 0.06),
        [0, r - Math.PI / 2, 0],
        { glow: 0.8, vary: 0 }
      );
      b.mt = 2;
      for (const e of [0, Math.PI / 2])
        b.box(
          e ? 0.05 : 0.8,
          e ? 0.8 : 0.05,
          0.08,
          DARKW,
          x + Math.sin(r - Math.PI / 2) * (w / 2 + 0.08),
          y + 1.35,
          z + Math.cos(r - Math.PI / 2) * (w / 2 + 0.08),
          [0, r - Math.PI / 2, 0]
        );
    }
    // the pole the rope comes down to
    b.mt = 2;
    b.beam([RE[0], RE[1] - 2.3, RE[2]], [RE[0] + 0.1, RE[1] + 0.3, RE[2]], 0.13, DARKW, { seg: 12 });
    b.mt = 5;
    b.tube(
      Array.from({ length: 25 }, (_, i) => rope(i / 24)),
      0.03,
      0.03,
      '#d8c49a'
    );
  };
  const R0 = [BOAT.x + 0.2, Y.boat + 2.3, BOAT.z - 1.9],
    RE = [20.5, 0, -3.5];
  RE[1] = ground(RE[0], RE[2]) + 1.7;
  const rope = t => [
    R0[0] + (RE[0] - R0[0]) * t,
    R0[1] + (RE[1] - R0[1]) * t - Math.sin(t * Math.PI) * 2,
    R0[2] + (RE[2] - R0[2]) * t
  ];
  const skin = (b, s, [x, y, z]) => {
    const plk = (hx, hz, n, c = WOOD, a = s.dir || 0) => {
      here(b, x, y, z, a, () => floor(b, hx, hz, c, { n, i: s.i, h: 0.1, loose: 0.015, bear: n > 3 ? 0.7 : 0 }));
    };
    if (s.k === 'room' || s.boat) {
      if (s.boat) {
        b.mt = 2;
        for (let i = 0; i < 11; i++) {
          const u = (i - 5) * 0.36,
            w = 0.98 * Math.pow(Math.max(0, 1 - Math.abs(u / 2.75) ** 2.6), 0.6);
          b.box(w * 2 - 0.1, 0.07, 0.38, WOOD[i % 4], x, y - 0.035, z + u);
        }
      }
      return;
    }
    if (s.gal || s.k === 'deck') return plk(s.hx, s.hz, 7, ['#c98a46', '#b9793a', '#d49a58']);
    if (s.k === 'plank') {
      const a = s.nail !== undefined ? s.nail : null;
      if (a !== null) {
        const r = -a * D;
        here(b, x, y, z, r, () =>
          floor(b, 0.49, 0.78, ['#d98a3a', '#c97a30'], { n: 2, h: 0.12, bear: 0, loose: 0.05 })
        );
        b.mt = 2;
        for (const e of [-0.45, 0.45])
          b.beam(
            [
              x - Math.sin(a * D) * e + Math.cos(a * D) * 0.2,
              y - 0.12,
              z + Math.cos(a * D) * e + Math.sin(a * D) * 0.2
            ],
            [x - Math.sin(a * D) * e - Math.cos(a * D) * 1, y - 0.85, z + Math.cos(a * D) * e - Math.sin(a * D) * 1],
            0.06,
            DARKW,
            { seg: 8 }
          );
      } else {
        here(b, x, y, z, s.dir + Math.PI / 2, () =>
          board(b, 1.9, 0.84, 0.14, s.i % 2 ? '#d98a3a' : '#c97a30', { split: 0.85, in: 0.25 })
        );
      }
      return;
    }
    if (s.cap || s.soft1) {
      const r = s.R * 1.06;
      b.mt = 1;
      b.add(
        new Turned(
          [
            [0, 0],
            [r * 0.5, -0.03],
            [r * 0.88, -0.14],
            [r, -0.32],
            [r * 0.92, -0.4],
            [r * 0.55, -0.34],
            [0.2, -0.3]
          ].map(p => new THREE.Vector2(...p)),
          small ? 30 : 46
        ),
        s.cap ? '#d8503c' : '#ffc93c',
        [x, y, z],
        [0, 0, 0],
        [1, 1, 1],
        0,
        0.2,
        0.05
      );
      for (let i = 0; i < 9; i++) {
        const a = i * 2.4,
          q2 = r * (0.25 + 0.62 * Math.sqrt(i / 9));
        b.blob(
          0.1 + (i % 3) * 0.03,
          '#fff1dc',
          x + Math.cos(a) * q2,
          y - 0.02 - 0.2 * (q2 / r) ** 3,
          z + Math.sin(a) * q2,
          [1, 0.3, 1],
          { vary: 0, glow: 0.25 }
        );
      }
      if (s.up) {
        b.tube(
          [
            [x, y - 0.28, z],
            [x - 0.1, y - 1.2, z + 0.3],
            [x - 1.5, y - 2.9, z + 0.8]
          ],
          0.2,
          0.34,
          '#eadcc0'
        );
        return;
      }
      const a = Math.atan2(s.z, s.x);
      b.tube(
        [
          [x, y - 0.28, z],
          [x - Math.cos(a) * 0.6, y - 0.7, z - Math.sin(a) * 0.6],
          [x - Math.cos(a) * 1.5, y - 1, z - Math.sin(a) * 1.5]
        ],
        0.2,
        0.3,
        '#eadcc0'
      );
      return;
    }
    if (s.couch) {
      here(b, x, y, z, 0, () => cushion(b, 0.95, '#b54555', '#f0c9a0'));
      for (let i = 0; i < 4; i++) {
        const a = i * 1.57 + 0.8;
        spring(b, x + Math.cos(a) * 0.5, y - 0.68, y - 0.42, z + Math.sin(a) * 0.5, 0.11, 4, '#a9abb3');
      }
      return;
    }
    if (s.k === 'pot') {
      b.mt = 4;
      const c = s.basket ? '#8a5f38' : '#e08a34';
      b.add(
        new Turned(
          [
            [0, -0.02],
            [0.9, -0.02],
            [0.95, 0.1],
            [1, 0.12],
            [0.98, -0.1],
            [0.8, -0.62],
            [0.4, -0.82],
            [0, -0.85]
          ].map(p => new THREE.Vector2(...p)),
          34
        ),
        c,
        [x, y, z]
      );
      b.mt = 5;
      for (let i = 0; i < 3; i++) {
        const a = i * 2.094 + 0.5;
        b.beam([x + Math.cos(a) * 0.95, y + 0.1, z + Math.sin(a) * 0.95], [x, y + 2.6, z], 0.025, '#cbb48a', {
          seg: 6
        });
      }
      b.mt = 4;
      b.add(new Ring(0.1, 0.03, 8, 16), '#6a6f79', [x, y + 2.6, z]);
      here(b, x, y, z, 0, () => {
        rim(b, 0.97, 0.1, 0.035, s.basket ? '#6f4a2c' : '#c06f26', 0);
        b.mt = 5;
        for (let i = 0; i < 3; i++) {
          const a = i * 2.094 + 0.5;
          b.add(new Ring(0.075, 0.03, 7, 14), '#cbb48a', [Math.cos(a) * 0.97, 0.1, Math.sin(a) * 0.97], [0, -a, 0]);
          b.blob(0.05, '#cbb48a', Math.cos(a) * 0.93, 0.2, Math.sin(a) * 0.93, [1, 1.3, 1]);
        }
      });
      return;
    }
    if (s.k === 'lamp') {
      b.mt = 4;
      b.cyl(0.85, 0.78, 0.1, '#c9a33a', x, y - 0.05, z, [0, 0, 0], { seg: 34 });
      here(b, x, y, z, 0, () => {
        rim(b, 0.85, -0.03, 0.03, '#b08a2c', 12, '#8d7a3a');
        rim(b, 0.52, -0.005, 0.014, '#a9842a');
      });
      b.mt = 1;
      b.blob(0.42, '#ffcf7a', x, y - 0.35, z, [1, 0.8, 1], { glow: 1, vary: 0, rough: 0.05 });
      b.mt = 4;
      for (let i = 0; i < 3; i++) {
        const a = i * 2.094;
        b.beam([x + Math.cos(a) * 0.8, y, z + Math.sin(a) * 0.8], [x, y + 1.25, z], 0.02, '#8d7a3a', { seg: 6 });
      }
      return;
    }
    if (s.k === 'lid') {
      b.mt = 4;
      b.add(
        new Turned(
          [
            [0, 0],
            [0.7, -0.03],
            [0.85, -0.1],
            [0.88, -0.17],
            [0.8, -0.16],
            [0, -0.08]
          ].map(p => new THREE.Vector2(...p)),
          36
        ),
        '#b9bcc4',
        [x, y, z]
      );
      b.cyl(0.09, 0.12, 0.14, '#2f3440', x, y - 0.22, z, [0, 0, 0], { seg: 16 });
      return;
    }
    if (s.plates) {
      // dinner plates, lip and well and foot, not one of them stacked straight
      b.mt = 7;
      for (let i = 0; i < 8; i++) {
        const q = 0.8 - (i % 3) * 0.03,
          c = ['#f3ead6', '#8fc0c9', '#f0b7a6'][i % 3],
          X = x + Math.sin(i * 2) * 0.03,
          Z = z + Math.cos(i * 3) * 0.03,
          Y = y - i * 0.085;
        b.add(
          new Turned(
            [
              [0, -0.025],
              [q * 0.56, -0.025],
              [q * 0.64, -0.018],
              [q * 0.97, -0.002],
              [q, -0.01],
              [q * 0.98, -0.026],
              [q * 0.62, -0.062],
              [q * 0.5, -0.084],
              [0, -0.08]
            ].map(p => new THREE.Vector2(...p)),
            small ? 28 : 44
          ),
          c,
          [X, Y, Z]
        );
        b.add(new Ring(q * 0.985, 0.012, 6, 44), i % 3 ? '#fff6e6' : '#c8594a', [X, Y - 0.014, Z], [Math.PI / 2, 0, 0]);
      }
      return;
    }
    if (s.bridge) {
      b.mt = 2;
      for (let i = 0; i < 2; i++)
        b.box(
          s.hx * 2,
          0.1,
          s.hz - 0.03,
          ['#c98a46', '#b9793a', '#a86a30'][(s.i + i) % 3],
          x,
          y - 0.05,
          z + (i - 0.5) * s.hz,
          [0, 0, ((s.i % 3) - 1) * 0.015]
        );
      return;
    }
    plk(s.hz, s.hx, 2, ['#d98a3a', '#c97a30'], Math.PI / 2);
  };
  const steps = makeSteps(all),
    posts = [];
  for (let y = 0; y < 4; y += 1) posts.push([0, 0, trunkR(y + 0.5) * 0.97, y - (y ? 0 : 1), y + 1]);
  for (let y = Y.deck + 4.6; y < 14; y += 1) posts.push([0, 0, trunkR(y + 0.5) * 0.97, y, y + 1]);
  posts.push([0, 0, 1.45, Y.one, Y.two], [0, 0, 1.1, Y.two, Y.three], [0, 0, 0.8, Y.three, 27]);
  posts.push(
    [BOAT.x, BOAT.z + 0.5, 0.12, Y.boat, Y.boat + 3],
    [RE[0], RE[2], 0.16, RE[1] - 2, RE[1] + 0.2],
    [9.2, 11.4, 1.05, ground(9.2, 11.4) - 0.2, ground(9.2, 11.4) + 1.1],
    [-7.4, 2.2, 1.9, -0.5, 3.2],
    [-8.4, -1.7, 1.7, -0.5, 3.6],
    [-6.9, -4.6, 1.5, -0.5, 2.8],
    [10.6, 4.6, 1.1, ground(10.6, 4.6), ground(10.6, 4.6) + 2.6],
    [pol(128, 4.4, 0)[0], pol(128, 4.4, 0)[2], 0.65, Y.two, Y.two + 1.2],
    [2.3, 2.3, 0.95, Y.two, Y.two + 0.85],
    [-1.9, 2.4, 0.9, Y.one, Y.one + 0.6]
  );
  posts.push(
    [pol(150, 3.7, 0)[0], pol(150, 3.7, 0)[2], 0.6, Y.two, Y.two + 0.4],
    [pol(214, 3.6, 0)[0], pol(214, 3.6, 0)[2], 0.62, Y.two, Y.two + 1.9]
  );
  for (const R of ROOTS)
    R.L.forEach(([x, y, z, r], i) => {
      if (i % 2 === 0 && y + r * 0.5 > 0.5) posts.push([x, z, r * 0.7, -1, y + r * 0.45]);
    });
  W.extra.push((x, y, z) => {
    if (!on || k < 0.97) return -99;
    const a = x - TREE.x,
      b = z - TREE.z;
    if (a * a + b * b > 230 || y > gy + 5) return -99;
    const h = rootTop(a, b) + gy;
    return h <= y ? h : -99;
  });
  Build.lite = !!small;
  const c = makeClimb(X, {
    id: 'tree',
    name: 'The treehouse',
    x: TREE.x,
    z: TREE.z,
    gy,
    seed: 8700,
    steps,
    H: Y.boat,
    top: [BOAT.x, BOAT.z + 0.6, 1.35],
    foot: [14, -1],
    line: 1,
    free: 1,
    reach: 19,
    far: 80,
    seen: 400,
    caps: 100,
    core: posts,
    on: () => on && k > 0.97,
    flag: '#d8503c',
    look,
    skin,
    hint: 'A house, all the way up. Jump, explore, and wake what is asleep.',
    down: () => {
      snd.flap(0.5);
      c.slide((t, p) => {
        const u = 0.03 + 0.94 * (t * t * (1.7 - 0.7 * t)),
          r = rope(u);
        p.set(TREE.x + r[0], gy + r[1] - 0.8, TREE.z + r[2]);
      }, 4.6);
    },
    downSay: 'Ride the rope down',
    won: t => `The boat above the leaves, in ${t} seconds. You can see all of Enola from here.`,
    prize: () => {
      G().tree = 1;
    }
  });
  c.root.traverse(m => {
    if (m.isMesh) m.frustumCulled = false;
  });
  // ---- the crowns, each its own mesh so the far ones can be skipped
  const meshes = [];
  for (const [C, s, h] of [
    [MAIN, 1.3, [...MH, ...MW]],
    [LEFT, 4.1, [...LH, ...LW]],
    [HIGH, 7.7, [...HH, ...HW]],
    [DEN, 2.6, [...DH, ...DW]]
  ]) {
    const b = new Build(8900 + s * 10),
      l = new Build(8950 + s * 10);
    crown(b, l, C, s, h, small);
    for (const B of [b, l]) {
      const m = new THREE.Mesh(B.finish().geo, mat);
      m.castShadow = true;
      m.userData.always = true;
      m.frustumCulled = false;
      c.root.add(m);
      meshes.push(m);
    }
    await X.breathe?.();
  }
  // what holds you in: the boarded walls, the ropes and the rails
  for (const r of big)
    W.addRail([TREE.x + r[0], gy + r[1], TREE.z + r[2], TREE.x + r[3], gy + r[4], TREE.z + r[5], r[6]], () => on);
  const ring = (C, r, y, h, holes, n) => {
    for (let i = 0; i < n; i++) {
      const d = ((i + 0.5) / n) * 360;
      if (holes.some(o => turn(d, o[0]) < o[1] + 2)) continue;
      const a = pol((i / n) * 360, r, 0),
        b = pol(((i + 1) / n) * 360, r, 0);
      W.addRail(
        [TREE.x + C.x + a[0], gy + y, TREE.z + C.z + a[2], TREE.x + C.x + b[0], gy + y, TREE.z + C.z + b[2], h],
        () => on
      );
    }
  };
  ring(MAIN, 5.6, Y.one, 4.3, [MH[0]], 36);
  ring(MAIN, 5.6, Y.two, 4.3, [MH[1]], 36);
  ring(MAIN, 5.15, Y.three, 4, [MH[2]], 36);
  ring(LEFT, 2.5, Y.one, 4, LH, 20);
  ring(HIGH, 2.25, Y.two, 4, HH, 20);
  ring(DEN, 2.5, Y.den, 4, DH, 20);
  ring(MAIN, 3.15, Y.deck, 4.5, [[0, 15]], 24);
  // ---- things to wake, a bell that swings, the pennant, acorns
  const at = (x, y, z) => V(TREE.x + x, gy + y, TREE.z + z),
    SPOT = [
      at(DEN.x - 1.2, Y.den + 1.3, DEN.z - 1),
      at(LEFT.x - 1.5, Y.one + 1, LEFT.z + 1),
      at(HIGH.x, Y.two + 1.5, HIGH.z - 1.5),
      at(pol(128, 4.1, 0)[0], Y.two + 1, pol(128, 4.1, 0)[2])
    ],
    ASK = ['Shake the brass hand', 'Turn the tap', 'Ring the bell', 'Light the stove'],
    DID = [
      'The brass hand gives a thumbs up. Somewhere, a gear turns.',
      'The pipes hum all the way down the tree.',
      'The bell wakes the birds, and something else.',
      'The stove clears its throat and glows.'
    ];
  const mesh = (b, p = c.root) => {
    const m = new THREE.Mesh(b.finish().geo, mat);
    m.castShadow = true;
    m.frustumCulled = false;
    m.userData.always = true;
    p.add(m);
    meshes.push(m);
    return m;
  };
  const bb = new Build(8704);
  bb.mt = 4;
  bb.add(
    new Turned(
      [
        [0, 0.42],
        [0.1, 0.4],
        [0.17, 0.3],
        [0.2, 0.12],
        [0.3, 0],
        [0.27, 0.01],
        [0.16, 0.13],
        [0.12, 0.3],
        [0, 0.37]
      ].map(p => new THREE.Vector2(...p)),
      30
    ),
    '#e0a93a',
    [0, -0.6, 0],
    [0, 0, 0],
    [1.4, 1.4, 1.4]
  );
  bb.blob(0.08, '#8a5f38', 0, -0.6, 0, [1, 1.2, 1], { vary: 0 });
  const bell = mesh(bb);
  bell.position.set(HIGH.x, Y.two + 1.9, HIGH.z - 1.5);
  let rang = 9;
  const fb = new Build(8706);
  fb.mt = 5;
  {
    const A = [];
    for (let i = 0; i < 10; i++) {
      const f = t => [
          [0, 0.5 * (1 - t), t * 2.2],
          [0, -0.5 * (1 - t), t * 2.2]
        ],
        a = f(i / 10),
        b = f((i + 1) / 10);
      A.push(
        ...a[0],
        ...a[1],
        ...b[1],
        ...a[0],
        ...b[1],
        ...b[0],
        ...a[0],
        ...b[1],
        ...a[1],
        ...a[0],
        ...b[0],
        ...b[1]
      );
    }
    raw(fb, A, '#d8503c', { sway: 0.1, vary: 0.04 });
  }
  const pennant = mesh(fb);
  pennant.position.set(HIGH.x, 27.6, HIGH.z);
  const nb = new Build(8799);
  nb.mt = 1;
  nb.blob(0.15, '#f0b02c', 0, -0.05, 0, [1, 1.3, 1], { glow: 0.6, vary: 0, rough: 0.05 });
  nb.mt = 8;
  nb.blob(0.165, '#8a5a30', 0, 0.09, 0, [1, 0.55, 1], { vary: 0.1, rough: 0.2 });
  nb.beam([0, 0.15, 0], [0.02, 0.27, 0], 0.018, '#6d4a2c');
  const nutG = nb.finish().geo,
    nuts = [
      [9.2, 2.9, -2],
      [-2, Y.deck + 2.2, 0.6],
      [...pol(203, 4.15, 12.6)],
      [-3, Y.one + 1, -3.2],
      [LEFT.x + 1.2, Y.one + 1, LEFT.z + 1.2],
      [HIGH.x - 1.2, Y.two + 1, HIGH.z - 0.6],
      [DEN.x + 1.4, Y.den + 1.2, DEN.z - 0.4],
      [-2.2, Y.three + 1.9, 1]
    ].map((p, i) => {
      const m = new THREE.Mesh(nutG, mat);
      m.position.set(...p);
      m.userData.always = true;
      c.root.add(m);
      meshes.push(m);
      return { i, m, p: at(...p), k: 1, y: p[1] };
    });
  Build.lite = false;
  if (X.compile) await X.compile(c.root);
  // what you see from up there: the land goes on, and so do the woods. Only drawn once you are off the ground
  const vista = new THREE.Group();
  scene.add(vista);
  {
    const b = new Build(8850),
      A = [];
    b.mt = 9;
    const Y0 = (x, z) =>
        -0.35 +
        2.4 *
          (Math.sin(x * 0.021 + 1) * Math.cos(z * 0.017) + 0.5 * Math.sin(x * 0.05 + z * 0.04)) *
          sm((Math.max(Math.abs(x - 18), Math.abs(z)) - 153) / 60),
      cell = (x, z, w, d) => {
        const p = [
          [x, z],
          [x, z + d],
          [x + w, z + d],
          [x + w, z]
        ].map(([a, c]) => [a, Y0(a, c), c]);
        A.push(...p[0], ...p[1], ...p[2], ...p[0], ...p[2], ...p[3]);
      };
    const e = [-435, -335, -265, -215, -185, -160, -134, 170, 196, 221, 251, 301, 371, 471],
      f = e.map(v => v - 18);
    for (let i = 0; i < e.length - 1; i++)
      for (let j = 0; j < f.length - 1; j++) {
        if (e[i] === -134 && f[j] === -152) continue;
        if (e[i] === -134 || f[j] === -152) {
          for (let k = 0; k < 8; k++)
            e[i] === -134
              ? cell(e[i] + ((e[i + 1] - e[i]) * k) / 8, f[j], (e[i + 1] - e[i]) / 8, f[j + 1] - f[j])
              : cell(e[i], f[j] + ((f[j + 1] - f[j]) * k) / 8, e[i + 1] - e[i], (f[j + 1] - f[j]) / 8);
        } else cell(e[i], f[j], e[i + 1] - e[i], f[j + 1] - f[j]);
      }
    raw(b, A, '#1f4a3c', { vary: 0.05 });
    const m = new THREE.Mesh(b.finish().geo, mat);
    m.frustumCulled = false;
    m.userData.always = true;
    vista.add(m);
    const kinds = ['pine-a^', 'spruce-a^', 'pine-b^'].filter(n => W.made[n] && W.made[n].g),
      L = kinds.map(() => []);
    let r = 77;
    const R = () => (r = (r * 16807) % 2147483647) / 2147483647;
    if (kinds.length)
      for (let x = -250; x < -52; x += 6)
        for (let z = -170; z < 190; z += 6) {
          const a = x + (R() - 0.5) * 5,
            c = z + (R() - 0.5) * 5,
            o = meadow(a, c);
          if (o < 15 || o > 150 || (a > -100 && Math.abs(c) < 100) || (a > -76 && c > 40) || (small && R() < 0.45))
            continue;
          L[Math.floor(R() * kinds.length)].push([
            a,
            a < -134 || Math.abs(c) > 152 ? Y0(a, c) : W.heightAt(a, c) - 0.1,
            c,
            1.1 + R() * 0.7,
            R() * 6.28
          ]);
        }
    kinds.forEach((n, i) => {
      const I = new THREE.InstancedMesh(W.made[n].g.geo, mat, L[i].length);
      L[i].forEach((p, j) =>
        I.setMatrixAt(j, m4.compose(tmp.set(p[0], p[1], p[2]), q.setFromAxisAngle(UP, p[4]), t2.setScalar(p[3])))
      );
      I.frustumCulled = false;
      I.userData.always = true;
      I.castShadow = false;
      vista.add(I);
      meshes.push(I);
    });
  }
  vista.visible = false;
  // pines that close the way in while the tree is switched off
  const pk = ['pine-a', 'spruce-a', 'pine-b'].find(k => W.made[k] && W.made[k].g),
    HEDGE = [];
  for (let i = 0; i < 12; i++) {
    const x = -56.5 - (i >> 2) * 3.1,
      z = 9.1 + ((i % 4) - 1.5) * 2.7 + (i >> 2) * 0.7;
    HEDGE.push([x, z, 0.85 + ((i * 7) % 5) * 0.07, i * 2.1]);
  }
  const hedge = pk ? new THREE.InstancedMesh(W.made[pk].g.geo, mat, HEDGE.length) : null;
  if (hedge) {
    hedge.frustumCulled = false;
    hedge.userData.always = true;
    hedge.visible = false;
    scene.add(hedge);
  }
  const hcol = HEDGE.map(([x, z]) => ({ t: 0, x, z, r: 0.8, a: -1, b: 9, y0: -99, y1: -99 }));
  W.addCol(hcol);
  const held = c.cols.map(o => [o, o.y0, o.y1]);
  const local = () => [me.p.x - TREE.x, me.p.y - kids.floor - gy, me.p.z - TREE.z],
    roomOf = (x, y, z) => {
      for (const [C, r, y0, y1] of [
        [MAIN, 5.5, Y.one, Y.two],
        [MAIN, 5.5, Y.two, Y.three],
        [MAIN, 5, Y.three, Y.three + 4.4],
        [LEFT, 2.5, Y.one, Y.one + 4],
        [HIGH, 2.3, Y.two, Y.two + 4],
        [DEN, 2.5, Y.den, Y.den + 4],
        [MAIN, 3.1, Y.deck, Y.deck + 4.5]
      ])
        if (y > y0 - 0.3 && y < y1 - 0.5 && Math.hypot(x - C.x, z - C.z) < r - 0.05) return { C, r, y0, y1 };
      return null;
    };
  // a finger post at each end of the way through the woods
  const fingers = [
    [-82.6, 25.6, Math.PI + 0.25, 'BURUKAT', '#9a4825'],
    [-64.6, 78.4, Math.PI / 4, 'TREEHOUSE', '#4f6b3e']
  ].map(([x, z, a, t, col], i) => {
    const b = new Build(5400 + i),
      l = 0.5 + t.length * 0.245;
    b.mt = 2;
    b.cyl(0.1, 0.13, 2.7, '#6d5239', 0, 1.35, 0, [0, 0, 0.03], { seg: 12 });
    b.box(l, 0.42, 0.07, col, l / 2 - 0.2, 2.2, 0.1, [0, 0, 0.02]);
    b.add(
      new THREE.CylinderGeometry(0.3, 0.3, 0.07, 3)
        .rotateX(Math.PI / 2)
        .rotateZ(-Math.PI / 2)
        .toNonIndexed(),
      col,
      [l - 0.16, 2.21, 0.1]
    );
    word(b, t, 0.02, 2.07, 0.25, 0.024, '#f0dbb4', 0.15);
    b.mt = 3;
    for (let k = 0; k < 7; k++)
      b.blob(0.14 + 0.05 * b.R(), '#7d786f', Math.cos(k * 0.9) * 0.28, 0.05, Math.sin(k * 0.9) * 0.28, [1, 0.7, 1]);
    const q = b.finish(),
      m = new THREE.Mesh(q.geo, mat),
      y = W.heightAt(x, z) - 0.04;
    m.position.set(x, y, z);
    m.rotation.y = a;
    m.userData.casts = true;
    m.visible = on;
    scene.add(m);
    W.addCol([{ t: 0, x, z, r: 0.2, a: y, b: y + 2.5, y0: -99, y1: -99 }]);
    return m;
  });
  return {
    climb: c,
    H: Y.boat,
    gy,
    root: c.root,
    meshes,
    nuts,
    STEPS: c.S,
    get on() {
      return on;
    },
    get run() {
      return c.run;
    },
    get carry() {
      return c.carry;
    },
    get solid() {
      return on && k > 0.97;
    },
    get clock() {
      return c.clock;
    },
    get done() {
      return awake().length;
    },
    at,
    roomOf,
    inside: p => on && p.x < -55 && meadow(p.x, p.z) < 2.5,
    near: () => on && Math.hypot(me.p.x - TREE.x, me.p.z - TREE.z) < 70,
    get high() {
      return on ? cl((me.p.y - gy - 20) / 7) * cl((34 - Math.hypot(me.p.x - TREE.x, me.p.z - TREE.z)) / 10) : 0;
    },
    set(v) {
      if (v === on) return;
      on = v;
      c.stop();
      for (const m of fingers) m.visible = v;
    },
    // how far the camera may back off inside a room
    arm(l, o, d) {
      if (!on) return d;
      const x = l.x - TREE.x,
        y = l.y - gy,
        z = l.z - TREE.z,
        R = roomOf(x, y - 1.2, z);
      if (!R) return d;
      const a = x - R.C.x,
        b = z - R.C.z,
        A = o.x * o.x + o.z * o.z,
        B = a * o.x + b * o.z,
        r = R.r - 0.25,
        t = A > 1e-4 ? (-B + Math.sqrt(Math.max(0, B * B - A * (a * a + b * b - r * r)))) / A : 99,
        up = o.y > 0.02 ? (R.y1 - 0.35 - y) / o.y : o.y < -0.02 ? (R.y0 + 0.3 - y) / o.y : 99;
      return Math.max(0.9, Math.min(d, t, up));
    },
    spots() {
      if (!this.solid) return [];
      const L = c.spots();
      if (!c.carry) {
        SPOT.forEach((p, i) => {
          if (!awake().includes(i))
            L.push({
              p,
              r: 2.1,
              say: ASK[i],
              x: () => {
                awake().push(i);
                if (i === 2) rang = 0;
                snd.chord([0, 4, 7, 11].slice(0, 2 + (awake().length % 3)), 0.08, 0.12);
                X.pay(p, 6);
                glowT = 1;
                say(
                  all()
                    ? 'The whole house is awake! Out of the bedroom door, the branch to the boat unfolds.'
                    : `${DID[i]} ${awake().length} of 4.`,
                  6
                );
                X.call();
                X.store();
              }
            });
        });
        if (G().tree && kids.on)
          L.push({
            p: at(15, ground(15, 3.4) + 1, 3.4),
            r: 2.2,
            say: 'Bounce up to the bedroom',
            x: () => {
              c.stop();
              c.bring({ x: 1.5, y: Y.three, z: -1.5 });
              snd.pop(1);
            }
          });
      }
      return L;
    },
    tick(dt, T, go, bent) {
      k = cl(k + (on ? dt / 1.6 : -dt / 1.3));
      const so = on && k > 0.97;
      for (const [o, a, b] of held) {
        o.y0 = so ? a : -99;
        o.y1 = so ? b : -99;
      }
      for (const o of hcol) {
        o.y0 = on ? -99 : o.a;
        o.y1 = on ? -99 : o.b;
      }
      c.tick(dt, T, go, bent);
      glowT *= 1 - damp(0.8, dt);
      rang += dt;
      if (so && go)
        for (const n of nuts)
          if (!(G().nuts || []).includes(n.i) && n.p.distanceTo(me.p) < 1.25) {
            (G().nuts ||= []).push(n.i);
            X.pay(n.p, 4);
            snd.chord([5, 8], 0.06, 0.07);
            say(
              G().nuts.length === nuts.length
                ? 'The last golden acorn. That is every one of them.'
                : `A golden acorn! ${G().nuts.length} of ${nuts.length}.`,
              3
            );
            X.store();
          }
    },
    vista,
    show(dt, T) {
      const s = sm(k),
        vy = on ? sm((me.p.y - gy - 5) / 5) * (Math.hypot(me.p.x - TREE.x, me.p.z - TREE.z) < 45 ? 1 : 0) : 0;
      vista.visible = vy > 0.01;
      vista.position.y = -9 * (1 - vy);
      c.show(dt, T);
      c.root.visible = k > 0.002 && Math.hypot(me.p.x - TREE.x, me.p.z - TREE.z) < 86;
      c.root.scale.set(0.6 + 0.4 * s, Math.max(0.001, s), 0.6 + 0.4 * s);
      if (hedge) {
        const h = sm(1 - k);
        hedge.visible = h > 0.002;
        if (hedge.visible) {
          HEDGE.forEach(([x, z, r, a], i) =>
            hedge.setMatrixAt(
              i,
              m4.compose(
                tmp.set(x, W.heightAt(x, z) - 0.1, z),
                q.setFromAxisAngle(UP, a),
                t2.setScalar(Math.max(0.001, r * h))
              )
            )
          );
          hedge.instanceMatrix.needsUpdate = true;
        }
      }
      bell.rotation.x = 0.6 * Math.exp(-rang * 0.9) * Math.sin(rang * 7);
      pennant.rotation.y = 0.4 + Math.sin(T * 0.6) * 0.3;
      for (const n of nuts) {
        const got = (G().nuts || []).includes(n.i);
        n.k += ((got ? 0 : 1) - n.k) * damp(6, dt);
        n.m.visible = n.k > 0.01;
        n.m.scale.setScalar(Math.max(0.001, n.k));
        n.m.rotation.y = T * 1.6 + n.i;
        n.m.position.y = n.y + Math.sin(T * 2 + n.i) * 0.07;
      }
    },
    draw(dot, T) {
      if (!c.root.visible || k < 0.5) return;
      if (me.p.y - gy > 16 && me.p.y - gy < 25)
        for (const [d, r, y, h] of [
          [150, 3.7, 0.6, 1.5],
          [214, 3.6, 2.1, 1.5]
        ]) {
          const p = pol(d, r, 0);
          for (let i = 0; i < 9; i++) {
            const u = (T * 0.5 + i / 9) % 1;
            dot(
              tmp.copy(at(p[0] + Math.sin(i * 2.4 + T) * 0.4, Y.two + y + u * h, p[2] + Math.cos(i * 2.4 + T) * 0.4)),
              0.5 + u,
              0.8,
              0.85,
              0.9,
              0.16 * (1 - u)
            );
          }
        }
      const d = Math.hypot(me.p.x - TREE.x, me.p.z - TREE.z);
      if (d > 130) return;
      c.draw(dot, T);
      const win = (C, L, r) => {
        for (const w of L) {
          const p = pol(w[0], w[2] > 23 ? 5.9 : r, (w[2] + w[3]) / 2);
          dot(
            tmp.set(TREE.x + C.x + p[0], gy + p[1], TREE.z + C.z + p[2]),
            2.2,
            1,
            0.68,
            0.3,
            0.3 + 0.08 * awake().length + glowT * 0.4
          );
        }
      };
      win(MAIN, MW, 6.5);
      win(LEFT, LW, 3.2);
      win(HIGH, HW, 2.95);
      win(DEN, DW, 3.2);
      for (const [x, y, z, s] of [
        [0, Y.one + 3, 2.5, 4],
        [1.5, Y.two + 3, 1, 4],
        [-2.1, Y.three + 2, -3.4, 3],
        [LEFT.x, Y.one + 2.6, LEFT.z, 2.6],
        [HIGH.x, Y.two + 2.6, HIGH.z, 2.4],
        [DEN.x, Y.den + 2.6, DEN.z, 2.6],
        [0, Y.deck + 3, 0, 3.4]
      ])
        dot(tmp.copy(at(x, y, z)), s, 1, 0.72, 0.38, 0.34);
      SPOT.forEach((p, i) => {
        const lit = awake().includes(i);
        dot(
          p,
          lit ? 1.5 : 1 + 0.3 * Math.sin(T * 2.6 + i),
          lit ? 1 : 0.6,
          lit ? 0.8 : 0.9,
          lit ? 0.35 : 1,
          lit ? 0.8 : 0.6
        );
      });
      for (const n of nuts) if (n.k > 0.05) dot(tmp.copy(n.p), 0.9 * n.k, 1, 0.78, 0.3, 0.55);
      if (G().tree)
        for (let i = 0; i < 8; i++) {
          const a = (i / 8) * TAU + T * 0.5;
          dot(tmp.copy(at(15 + Math.cos(a), ground(15, 3.4) + 0.15, 3.4 + Math.sin(a))), 0.45, 0.6, 1, 0.6, 0.7);
        }
    }
  };
}
