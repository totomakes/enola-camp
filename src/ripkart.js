// The juice kart: a crate on lashed branches that the camp kids knocked together with a hand saw, a hammer and a lot of rope. A jug of orange juice drives it. It carries you along the woods path to Ripio, and there is a race round the yard against Nine-Bolt, who is mostly an oil drum.
import * as THREE from 'three';
import { Build } from './models.js';
import { Ring } from './look.js';
import {
  on,
  raw,
  made,
  cloth,
  stormLamp,
  board,
  plate,
  wrap as lash,
  rope,
  pail,
  coil,
  WOODS,
  ROPE,
  TRUNK
} from './kit.js';
import { wheel } from './cars.js';
import { word } from './yard.js';
import { blot } from './kids.js';
import { trail, along, TRAIL, HALFW, RIP, LAP, LHW, wayOut } from './ripiomap.js';
import { trashTrack, trashArch, trashRamp, trashStunts, bankAt } from './trash.js';
import { scrap } from './letters.js';
import { LOOKS, PARTS, TREAD, BROLLY } from './kartlooks.js';
import { BODIES, KITS, MOVING, WHEELS, NOSE, bodyOf, figures, fitted, slotOf, column } from './karts.js';

const FIRE = {
  plain: [1, 0.52, 0.12],
  kid: [1, 0.78, 0.25],
  cat: [1, 0.36, 0.5],
  fox: [1, 0.66, 0.16],
  gas: [0.75, 0.6, 1],
  wisp: [0.3, 0.8, 1],
  nine: [0.66, 1, 0.25]
};
const SIGNS = [
  [25.4, -31.9, 43, -29.6],
  [36, -32.6, 46, -29.6],
  [45, -26.4, 56, -30.6]
];
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z),
  cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)),
  sm = t => {
    t = cl(t);
    return t * t * (3 - 2 * t);
  },
  damp = (k, dt) => 1 - Math.exp(-k * dt),
  TAU = Math.PI * 2,
  wrap = a => Math.atan2(Math.sin(a), Math.cos(a)),
  mix = (a, b, t) => a + (b - a) * t;
const TR = (() => {
  const c = new THREE.CatmullRomCurve3(
      LAP.map(p => V(p[0], 0, p[1])),
      true,
      'centripetal'
    ),
    L = c.getLength(),
    n = Math.round(L),
    P = c.getSpacedPoints(n).slice(0, n);
  return {
    L,
    n,
    P,
    A: P.map((p, i) => {
      const q = P[(i + 1) % n],
        o = P[(i + n - 1) % n];
      return Math.atan2(q.x - o.x, q.z - o.z);
    })
  };
})();
const onLap = (s, out = {}) => {
  const f = ((((s / TR.L) * TR.n) % TR.n) + TR.n) % TR.n,
    i = Math.floor(f),
    j = (i + 1) % TR.n,
    t = f - i;
  out.x = mix(TR.P[i].x, TR.P[j].x, t);
  out.z = mix(TR.P[i].z, TR.P[j].z, t);
  out.a = TR.A[i] + wrap(TR.A[j] - TR.A[i]) * t;
  return out;
};
// karts left standing along the woods path, for whoever is walking: same kart, other fruit
const LOAN = {
    lime: { n: 'The lime kart', body: ['#c9a23a', '#6fa32c', '#b4dc3c', 'LIMA', 1] },
    grape: { n: 'The grape kart', body: ['#d8cdb4', '#6d4a9c', '#a46be0', 'UVA', 1] },
    guava: { n: 'The guava kart', body: ['#5f8f5a', '#e0607a', '#ff8fa0', 'ROJA', 1] }
  },
  SPOTS = [
    [44, 1, 1, 'lime'],
    [84, -1, -1, 'grape'],
    [122, 1, -1, 'guava']
  ].map(([s, side, way, id]) => {
    const [x, z, a] = along(s),
      h = a + (way < 0 ? Math.PI : 0) + 0.04 * side * way;
    return {
      x: x + Math.cos(a) * 2.35 * side,
      z: z - Math.sin(a) * 2.35 * side,
      a: h,
      px: x + Math.cos(a) * 3.6 * side - Math.sin(a) * 1.9,
      pz: z - Math.sin(a) * 3.6 * side - Math.cos(a) * 1.9,
      pa: a,
      side,
      id
    };
  });
const START = TR.L - 9,
  LAPS = 2,
  MAX = 15.5,
  CUPS = [
    ['Orange cup', 0.83, 25],
    ['Lime cup', 0.9, 50],
    ['Grape cup', 0.97, 100]
  ];
const near0 = (x, z) => {
  let b = 0,
    m = 1e9;
  for (let q = 0; q < TR.L; q += 0.5) {
    const p = onLap(q, {}),
      d = (p.x - x) ** 2 + (p.z - z) ** 2;
    if (d < m) {
      m = d;
      b = q;
    }
  }
  return b;
};
// what pushes and what throws you sits on the straights, never in front of a bend
const PLATES = [
  [258, -4.2],
  [322.9, -36],
  [246, -126],
  [193.4, -88]
].map(p => near0(...p));
// [where, height, length, half width]: a kicker on the west side, and the big one in the east, over two cars
const RAMPS = [
    [193.6, -104, 1.1, 3.6, 1.7],
    [322.9, -52, 1.75, 5.6, 2.7]
  ].map(p => [near0(p[0], p[1]), p[2], p[3], p[4]]),
  JUMP = RAMPS[1][0];
// the loop: a ring of planks as high as a house. In on your right, over the top, out on your left
const LOOP = { s: near0(274, -4), R: 4.7, d: 1.9 },
  FUN = 15, // how long the run-up is that leans you to the loop's mouth
  WAVES = { a: near0(293, -4), n: 3, l: 3.4, h: 0.42 },
  TUBE = { a: near0(286, -131.5), b: near0(262, -128) };
// every bend, and which side is the outside of it
const TURN = s => wrap(onLap(s + 3.5, {}).a - onLap(s - 3.5, {}).a),
  BENDS = (() => {
    const out = [];
    let c = null;
    for (let s = 0; s < TR.L; s += 1) {
      const t = TURN(s),
        on = Math.abs(t) > 0.5,
        d = Math.sign(t);
      if (on && c && c.d === d) c.b = s;
      else if (on) out.push((c = { a: s, b: s, d }));
      else c = null;
    }
    return out.filter(b => b.b - b.a > 3);
  })(),
  BANKS = [
    [
      [303, -4.2],
      [322.7, -21]
    ],
    [
      [312.6, -121],
      [293, -131.4]
    ],
    [
      [206, -124],
      [193.6, -109]
    ]
  ].map(([p, q]) => {
    const a = near0(...p),
      b = near0(...q);
    return { a, b, d: Math.sign(wrap(onLap(b, {}).a - onLap(a, {}).a)) };
  }),
  banked = s => BANKS.find(b => s > b.a && s < b.b);
const STACKS = BENDS.filter(b => !banked((b.a + b.b) / 2)).flatMap(b =>
    [0.3, 0.62].map(u => [mix(b.a, b.b, u), -b.d * 4.25])
  ),
  TYN = 4;
const HOMES = [{ x: 51.5, z: -28.6, a: 1.9 }, { ...onLap(START - 5) }];

export function makeKart(X, rip) {
  const { scene, W, snd, me, kids, say, small } = X,
    G = X.G,
    tmp = V(),
    o1 = {},
    q1 = new THREE.Quaternion(),
    e1 = new THREE.Euler();
  let fit = {};
  const part = id => fit[slotOf(id)] === id,
    thud = v => snd.stomp(Math.min(1, v) * 0.55),
    st = () => {
      const r = G().rip;
      return (r.kart ||= { cup: 0, best: 0, rode: 0 });
    };
  const make = (fn, seed) => {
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
  // ---- the thing itself. It faces +z
  const IRON = '#57524c',
    RUST = '#8a5238';
  const tie = (b, x, y, z, r = 0.075) => {
      for (const q of [0.75, -0.75]) on(b, [x, y, z], [Math.PI / 2, 0, q], () => lash(b, 0, 0, 0, r, 3, ROPE, 0.017));
    },
    pole = (b, p, r = 0.05) => b.tube(p, r, r * 0.86, TRUNK, { seg: 9, per: 3 });
  const slice = (b, r, skin, flesh) => {
    b.mt = 7;
    b.cyl(r, r, 0.06, skin, 0, 0, 0, [Math.PI / 2, 0, 0], { seg: 34 });
    b.cyl(r * 0.92, r * 0.92, 0.02, '#f6ead0', 0, 0, 0.032, [Math.PI / 2, 0, 0], { seg: 34, vary: 0.02 });
    for (let i = 0; i < 9; i++) {
      const a = (i / 9) * TAU,
        c = Math.cos(a),
        d = Math.sin(a),
        w = 0.27;
      plate(
        b,
        [
          [c * r * 0.1, d * r * 0.1],
          [Math.cos(a - w) * r * 0.74, Math.sin(a - w) * r * 0.74],
          [c * r * 0.84, d * r * 0.84],
          [Math.cos(a + w) * r * 0.74, Math.sin(a + w) * r * 0.74]
        ],
        0.038,
        0.056,
        flesh,
        { vary: 0.08 }
      );
    }
  };
  const shell = (b, paint_, skin, juice, name, face = 1) => {
    const nail = (x, y, z) => {
        b.mt = 4;
        b.cyl(0.014, 0.014, 0.012, '#3c3835', x, y, z, [0, 0, Math.PI / 2], { seg: 6 });
      },
      W2 = WOODS;
    // two long branches, three across, and every crossing tied
    b.mt = 2;
    for (const e of [-1, 1])
      pole(b, [
        [e * 0.4, 0.33, -1.34],
        [e * 0.43, 0.3, -0.5],
        [e * 0.4, 0.31, 0.4],
        [e * 0.37, 0.36, 1.32]
      ]);
    for (const [z, l] of [
      [-0.66, 0.6],
      [0.74, 0.58],
      [1.16, 0.5]
    ]) {
      b.mt = 2;
      pole(
        b,
        [
          [-l, z > 1 ? 0.4 : 0.27, z],
          [0, z > 1 ? 0.41 : 0.26, z + 0.01],
          [l, z > 1 ? 0.4 : 0.27, z]
        ],
        0.042
      );
      for (const e of [-1, 1]) tie(b, e * (z > 1 ? 0.375 : 0.41), z > 1 ? 0.37 : 0.29, z);
    }
    // the crate: no two boards the same
    b.mt = 2;
    for (let i = 0; i < 8; i++) {
      const z = -0.68 + i * 0.225;
      board(
        b,
        [-0.5, 0.385 + b.R() * 0.012, z],
        [0.5, 0.385 + b.R() * 0.012, z + (b.R() - 0.5) * 0.03],
        0.21,
        0.035,
        W2[i % 4]
      );
    }
    for (const e of [-1, 1]) {
      board(b, [e * 0.53, 0.5, -0.84], [e * 0.5, 0.5, 1.0], 0.04, 0.2, W2[1]);
      board(b, [e * 0.54, 0.7, -0.8], [e * 0.5, 0.7, 0.9 + e * 0.06], 0.04, 0.2, e > 0 ? paint_ : W2[2]);
      board(b, [e * 0.5, 0.34, 0.9], [e * 0.5, 0.82, 0.88], 0.1, 0.05, W2[3]);
      board(b, [e * 0.52, 0.34, -0.72], [e * 0.53, 0.86, -0.74], 0.1, 0.05, W2[0]);
      for (const z of [0.9, -0.73])
        for (const y of [0.46, 0.54, 0.67, 0.73]) nail(e * 0.555, y, z + (b.R() - 0.5) * 0.04);
      b.mt = 2;
    }
    board(b, [-0.53, 0.5, 1.0], [0.53, 0.51, 1.0], 0.22, 0.04, W2[0]);
    board(b, [-0.5, 0.71, 0.98], [0.54, 0.69, 0.98], 0.17, 0.04, paint_);
    for (const x of [-0.47, 0.47])
      for (const y of [0.47, 0.55, 0.7]) on(b, [x, y, 1.024], [0, Math.PI / 2, 0], () => nail(0, 0, 0));
    if (face) on(b, [0, 0.58, 1.04], [-0.1, 0, 0.2], () => slice(b, 0.3, skin, juice));
    b.mt = 7;
    for (const e of [-1, 1])
      on(b, [e * 0.548, 0.7, 0.05], [0, (e * Math.PI) / 2, 0], () =>
        word(b, name, -name.length * 0.083, -0.062, 0.14, 0.015, '#fff3dc', 0.008)
      );
    // torches in tin cans, tied on
    for (const e of [-1, 1]) {
      b.mt = 4;
      b.cyl(0.1, 0.1, 0.24, '#b9b2a4', e * 0.46, 0.88, 0.92, [Math.PI / 2, 0, 0], { seg: 20 });
      for (const z of [0.82, 0.92, 1.02]) b.add(new Ring(0.102, 0.009, 5, 20), '#d6cfc0', [e * 0.46, 0.88, z]);
      b.mt = 1;
      b.blob(0.085, '#ffe3a4', e * 0.46, 0.88, 1.035, [1, 1, 0.35], { glow: 1.05, vary: 0 });
      b.blob(0.045, '#ff4a2c', e * 0.4, 0.335, -1.37, [1, 1, 0.6], { glow: 0.8, vary: 0 });
      on(b, [e * 0.46, 0.87, 0.9], [0, 0, 0], () =>
        on(b, [0, 0, 0], [Math.PI / 2, 0, 0], () => lash(b, 0, 0, 0, 0.112, 3, ROPE, 0.014))
      );
    }
    // a folded blanket to sit on, a bedroll to lean against
    b.mt = 5;
    b.box(0.72, 0.07, 0.5, '#8a4038', 0, 0.43, -0.34, [0, 0, 0], { bevel: 0.03 });
    b.box(0.68, 0.05, 0.46, '#c9b48c', 0, 0.48, -0.34, [0, 0.05, 0], { bevel: 0.024 });
    b.cyl(0.15, 0.15, 0.84, '#5f7a4a', 0, 0.76, -0.72, [0, 0, Math.PI / 2], { seg: 20 });
    for (const e of [-1, 1]) {
      b.add(new Ring(0.1, 0.03, 6, 18), '#7d9860', [e * 0.42, 0.76, -0.72], [0, Math.PI / 2, 0]);
      b.add(new Ring(0.05, 0.025, 6, 14), '#7d9860', [e * 0.42, 0.76, -0.72], [0, Math.PI / 2, 0]);
      b.add(new Ring(0.158, 0.014, 5, 22), '#7a4a2c', [e * 0.24, 0.76, -0.72], [0, Math.PI / 2, 0]);
    }
    // the engine: a great jug of juice in a rope net
    b.mt = 2;
    for (let i = 0; i < 3; i++)
      board(b, [-0.52, 0.42, -0.92 - i * 0.18], [0.52, 0.42, -0.93 - i * 0.18], 0.165, 0.04, W2[(i + 2) % 4]);
    const jz = -1.1;
    b.mt = 1;
    b.cyl(0.235, 0.22, 0.42, juice, 0, 0.67, jz, [0, 0, 0], { seg: 30, glow: 0.5, vary: 0.03 });
    b.cyl(0.238, 0.238, 0.02, '#ffe9b8', 0, 0.885, jz, [0, 0, 0], { seg: 30, glow: 0.35, vary: 0.02 });
    b.mt = 4;
    b.cyl(0.2, 0.238, 0.1, '#c8ddd6', 0, 0.945, jz, [0, 0, 0], { seg: 30 });
    b.cyl(0.075, 0.2, 0.1, '#c8ddd6', 0, 1.04, jz, [0, 0, 0], { seg: 30 });
    b.cyl(0.07, 0.075, 0.1, '#c8ddd6', 0, 1.13, jz, [0, 0, 0], { seg: 20 });
    b.mt = 2;
    b.cyl(0.078, 0.066, 0.09, '#b98f5e', 0, 1.2, jz, [0, 0, 0], { seg: 16 });
    b.mt = 5;
    for (const y of [0.52, 0.68, 0.84]) b.add(new Ring(0.245, 0.013, 5, 28), ROPE, [0, y, jz], [Math.PI / 2, 0, 0]);
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * TAU + 0.3,
        c = Math.cos(a),
        d = Math.sin(a);
      b.tube(
        [
          [c * 0.25, 0.44, jz + d * 0.25],
          [c * 0.252, 0.7, jz + d * 0.252],
          [c * 0.21, 0.97, jz + d * 0.21],
          [c * 0.08, 1.1, jz + d * 0.08]
        ],
        0.012,
        0.012,
        ROPE,
        { seg: 5 }
      );
    }
    // striped straws carry it to a hand beater, and the beater turns the axle with a bicycle chain
    b.mt = 7;
    const straw = P => {
      const c = new THREE.CatmullRomCurve3(P.map(p => V(...p))),
        n = small ? 9 : 16;
      for (let i = 0; i < n; i++)
        b.beam(c.getPoint(i / n).toArray(), c.getPoint((i + 1) / n).toArray(), 0.024, i % 2 ? '#fff3e2' : '#e2503c', {
          seg: 8
        });
    };
    straw([
      [0.02, 1.22, jz],
      [0.1, 1.44, jz + 0.03],
      [0.36, 1.36, jz + 0.05],
      [0.5, 0.95, jz + 0.1],
      [0.52, 0.62, jz + 0.18]
    ]);
    straw([
      [-0.02, 1.22, jz],
      [-0.12, 1.38, jz],
      [-0.34, 1.3, jz - 0.02],
      [-0.44, 1.02, jz - 0.06]
    ]);
    b.mt = 4;
    for (const [x, y, z, r, n] of [
      [0.6, 0.58, -0.9, 0.13, 14],
      [0.6, 0.27, -0.66, 0.09, 10]
    ]) {
      b.cyl(r, r, 0.014, '#a59a90', x, y, z, [0, 0, Math.PI / 2], { seg: 24 });
      for (let i = 0; i < n; i++) {
        const a = (i / n) * TAU;
        b.box(0.016, 0.03, 0.03, '#a59a90', x, y + Math.sin(a) * (r + 0.01), z + Math.cos(a) * (r + 0.01), [-a, 0, 0], {
          vary: 0.02
        });
      }
    }
    for (const o of [-1, 1])
      b.beam([0.6, 0.58 + o * 0.1, -0.9 - o * 0.09], [0.6, 0.27 + o * 0.075, -0.66 - o * 0.06], 0.013, '#4c4744', {
        seg: 5
      });
    b.beam([0.6, 0.58, -0.9], [0.72, 0.58, -0.9], 0.014, '#8f887d', { seg: 6 });
    b.beam([0.72, 0.58, -0.9], [0.72, 0.74, -0.82], 0.014, '#8f887d', { seg: 6 });
    b.mt = 2;
    b.cyl(0.026, 0.03, 0.12, '#c8402f', 0.78, 0.74, -0.82, [0, 0, Math.PI / 2], { seg: 12 });
    // soup tins for an exhaust
    for (const [x, a] of [
      [-0.3, 0.2],
      [-0.14, 0.05]
    ])
      on(b, [x, 0.5, -1.4], [-0.95, 0, a], () => {
        for (let i = 0; i < 3; i++) {
          b.mt = 4;
          b.cyl(0.062, 0.062, 0.15, '#b9b2a4', 0, 0.07 + i * 0.15, 0, [0, 0, 0], { seg: 18 });
          b.mt = 7;
          b.cyl(
            0.064,
            0.064,
            0.09,
            ['#c8402f', '#3f7f8a', '#d8a62e'][(i + (x < -0.2 ? 1 : 0)) % 3],
            0,
            0.07 + i * 0.15,
            0,
            [0, 0, 0],
            { seg: 18 }
          );
        }
      });
    // spare fuel, still in its skin; and two boxes for the road
    pail(b, -0.38, 0.44, -1.06, 0.62, { fill: '#6d4a2c' });
    b.mt = 7;
    for (let i = 0; i < 6; i++) {
      const a = i * 1.1,
        r = i < 5 ? 0.07 : 0;
      b.blob(0.066, skin, -0.38 + Math.cos(a) * r, 0.71 + (i === 5 ? 0.07 : 0), -1.06 + Math.sin(a) * r, [1, 1, 1], {
        vary: 0.08
      });
    }
    for (let i = 0; i < 2; i++) {
      b.box(0.1, 0.17, 0.07, i ? '#3f9a94' : '#f0c04a', 0.4, 0.535, -1.2 - i * 0.13, [0, 0.2 - i * 0.5, 0], {
        vary: 0.04
      });
      b.cyl(0.036, 0.036, 0.004, skin, 0.4, 0.54, -1.16 - i * 0.13, [Math.PI / 2, 0, 0], { seg: 12 });
      b.beam([0.41, 0.62, -1.2 - i * 0.13], [0.45, 0.72, -1.21 - i * 0.13], 0.008, '#fff3e2', { seg: 6 });
    }
    // the tools that made it ride along: a hand saw, a hammer, a coil of line
    on(b, [-0.565, 0.5, 0.28], [0, -Math.PI / 2, 0.06], () => {
      b.mt = 4;
      plate(
        b,
        [
          [-0.34, 0.05],
          [0.2, 0.08],
          [0.2, -0.06],
          [-0.34, -0.02]
        ],
        0,
        0.012,
        '#b9bcb8',
        {}
      );
      for (let i = 0; i < 16; i++)
        b.box(0.018, 0.018, 0.01, '#9a9d99', -0.32 + i * 0.033, -0.024 - i * 0.0023, 0.006, [0, 0, 0.78], { vary: 0 });
      b.mt = 2;
      b.add(new Ring(0.07, 0.024, 7, 18), '#a8693c', [0.27, 0.01, 0.006], [0, 0, 0], [1, 1.25, 1]);
    });
    on(b, [-0.575, 0.52, -0.36], [0, -Math.PI / 2, 1.35], () => {
      b.mt = 2;
      b.cyl(0.018, 0.022, 0.42, '#c29a63', 0, 0, 0.02, [0, 0, 0], { seg: 10 });
      b.mt = 4;
      b.box(0.17, 0.06, 0.06, '#5a5753', 0.01, 0.21, 0.02, [0, 0, 0], { bevel: 0.01 });
    });
    for (const [z, y] of [
      [0.1, 0.5],
      [0.42, 0.5],
      [-0.28, 0.51],
      [-0.48, 0.53]
    ]) {
      b.mt = 5;
      b.tube(
        [
          [-0.56, y + 0.09, z],
          [-0.625, y, z],
          [-0.56, y - 0.09, z]
        ],
        0.011,
        0.011,
        '#7a4a2c',
        { seg: 6 }
      );
    }
    on(b, [0.59, 0.52, 0.5], [0, 0, -Math.PI / 2], () => {
      b.mt = 5;
      for (let i = 0; i < 4; i++)
        b.add(
          new Ring(0.12 - i * 0.012, 0.016, 6, 22),
          i % 2 ? '#9a7f58' : ROPE,
          [0, 0.005 + i * 0.018, 0],
          [Math.PI / 2, 0, 0]
        );
    });
    // and a flag, because it is theirs
    b.mt = 2;
    pole(
      b,
      [
        [0.46, 0.42, -1.3],
        [0.48, 1.1, -1.32],
        [0.45, 1.95, -1.36]
      ],
      0.022
    );
    tie(b, 0.46, 0.5, -1.3, 0.05);
    cloth(
      b,
      (u, v) => [0.455 + Math.sin(u * 5) * 0.035 * u, 1.9 - v * 0.34 * (1 - u) - u * 0.17, -1.37 - u * 0.58],
      small ? 7 : 12,
      4,
      u => (u > 0.36 && u < 0.5 ? '#fff3dc' : skin),
      { th: 0.01 }
    );
    b.mt = 2;
    pole(
      b,
      [
        [0, 0.42, 0.66],
        [0.01, 0.62, 0.46],
        [0, 0.82, 0.26]
      ],
      0.032
    );
    tie(b, 0, 0.46, 0.64, 0.05);
  };
  const steering = make(b => {
      b.mt = 2;
      b.add(new Ring(0.2, 0.023, 8, 34), '#8a6a4c', [0, 0, 0]);
      for (let i = 0; i < 2; i++) {
        const a = i * 1.571 + 0.4;
        b.beam([-Math.cos(a) * 0.2, -Math.sin(a) * 0.2, 0], [Math.cos(a) * 0.2, Math.sin(a) * 0.2, 0], 0.016, TRUNK, {
          seg: 7
        });
      }
      for (let i = 0; i < 4; i++) {
        const a = i * 1.571 + 0.4;
        on(b, [Math.cos(a) * 0.2, Math.sin(a) * 0.2, 0], [0, 0, a + Math.PI / 2], () =>
          on(b, [0, 0, 0], [0, 0, Math.PI / 2], () => lash(b, 0, 0, 0, 0.03, 3, ROPE, 0.011))
        );
      }
      b.mt = 4;
      b.blob(0.05, '#d9b04a', 0.13, 0.15, 0.03, [1, 1, 0.6]);
      b.cyl(0.03, 0.03, 0.03, '#c9a24a', 0, 0, 0.02, [Math.PI / 2, 0, 0], { seg: 14 });
    }, 7004),
    tyreF = [0.27, 0.29],
    tyreB = [0.36, 0.34];
  // pram wheels in front; behind, rounds of plank with a strip of old tyre nailed on
  const WH = (R, i) =>
    make(
      b =>
        on(b, [0, 0, 0], [0, Math.PI / 2, 0], () => {
          const s = i % 2 ? 1 : -1,
            w = i < 2 ? 0.07 : 0.2;
          if (i < 2) {
            b.mt = 8;
            b.add(new Ring(R - 0.03, 0.03, 9, 40), '#3a373c', [0, 0, 0]);
            b.mt = 4;
            b.add(new Ring(R - 0.062, 0.014, 6, 36), '#c9c2b4', [0, 0, 0]);
            for (let k = 0; k < 12; k++) {
              const a = (k / 12) * TAU;
              b.beam(
                [Math.cos(a + 0.25) * 0.03, Math.sin(a + 0.25) * 0.03, k % 2 ? 0.035 : -0.035],
                [Math.cos(a) * (R - 0.06), Math.sin(a) * (R - 0.06), 0],
                0.0065,
                '#c9c2b4',
                { seg: 5 }
              );
            }
            b.cyl(0.038, 0.038, 0.12, i ? '#c8402f' : '#3f9a94', 0, 0, 0, [Math.PI / 2, 0, 0], { seg: 14 });
            return;
          }
          b.mt = 2;
          const n = 5,
            r = R - 0.03;
          for (let k = 0; k < n; k++) {
            const x0 = -r + (k * 2 * r) / n,
              x1 = x0 + (2 * r) / n - 0.006,
              h = x => Math.sqrt(Math.max(0, r * r - x * x)),
              P = [];
            for (let j = 0; j <= 6; j++) {
              const x = x0 + ((x1 - x0) * j) / 6;
              P.push([x, h(x)]);
            }
            for (let j = 6; j >= 0; j--) {
              const x = x0 + ((x1 - x0) * j) / 6;
              P.push([x, -h(x)]);
            }
            plate(b, P, -w / 2 + 0.03, w / 2 - 0.03, WOODS[(k + i) % 4], { vary: 0.05 });
          }
          for (const f of [-1, 1])
            for (const e of [-1, 1])
              board(
                b,
                [-r * 0.8, e * r * 0.42, f * (w / 2 - 0.018)],
                [r * 0.8, e * r * 0.42, f * (w / 2 - 0.018)],
                0.09,
                0.03,
                WOODS[3]
              );
          b.mt = 8;
          b.add(
            new THREE.LatheGeometry(
              [
                [R - 0.035, -w / 2],
                [R - 0.008, -w / 2],
                [R, -w * 0.36],
                [R, w * 0.36],
                [R - 0.008, w / 2],
                [R - 0.035, w / 2]
              ].map(p => new THREE.Vector2(...p)),
              small ? 24 : 40
            ),
            '#3a373c',
            [0, 0, 0],
            [Math.PI / 2, 0, 0]
          );
          b.mt = 4;
          for (const f of [-1, 1]) {
            b.cyl(0.07, 0.07, 0.02, f === s ? '#d8a62e' : '#8f887d', 0, 0, f * (w / 2 + 0.004), [Math.PI / 2, 0, 0], {
              seg: 18
            });
            for (let k = 0; k < 6; k++) {
              const a = (k / 6) * TAU + 0.3;
              b.cyl(
                0.03,
                0.034,
                0.012,
                ['#c8402f', '#3f9a94', '#f0c04a'][k % 3],
                Math.cos(a) * r * 0.68,
                Math.sin(a) * r * 0.68,
                f * (w / 2 + 0.002),
                [Math.PI / 2, 0, 0],
                { seg: 14 }
              );
            }
          }
        }),
      7010 + i
    );
  const nine = b => {
    // the driver of the other one
    b.mt = 7;
    b.cyl(0.27, 0.27, 0.62, '#b8862c', 0, 0.72, -0.36, [0, 0, 0], { seg: 26, vary: 0.06 });
    b.mt = 4;
    for (const y of [0.43, 0.72, 1.01])
      b.add(new Ring(0.277, 0.016, 6, 30), '#8a5f22', [0, y, -0.36], [Math.PI / 2, 0, 0]);
    on(b, [0, 0, -0.36], 0, () => word(b, 'IX', -0.15, 0.63, 0.19, 0.022, '#2b2724', 0.272));
    b.cyl(0.07, 0.09, 0.12, IRON, 0, 1.08, -0.36, [0, 0, 0], { seg: 12 });
    on(b, [0, 1.32, -0.34], 0, () => {
      b.mt = 7;
      b.box(0.46, 0.36, 0.36, '#4f8a88', 0, 0, 0, [0, 0, 0], { bevel: 0.06, vary: 0.05 });
      b.mt = 1;
      for (const e of [-1, 1]) {
        b.mt = 4;
        b.add(new Ring(0.082, 0.018, 6, 22), '#d6cfc0', [e * 0.11, 0.03, 0.19]);
        b.mt = 1;
        b.blob(0.07, '#ff9a3c', e * 0.11, 0.03, 0.18, [1, 1, 0.4], { glow: 1.15, vary: 0 });
      }
      b.mt = 4;
      for (let i = 0; i < 5; i++) b.box(0.02, 0.07, 0.02, '#2b2724', -0.08 + i * 0.04, -0.11, 0.185);
      b.beam([0.12, 0.18, 0], [0.19, 0.46, -0.05], 0.011, IRON, { seg: 6 });
      b.mt = 1;
      b.blob(0.032, '#ff4a2c', 0.19, 0.47, -0.05, [1, 1, 1], { glow: 1, vary: 0 });
      b.mt = 4;
      b.cyl(0.15, 0.2, 0.08, '#a5543c', -0.02, 0.22, 0, [0, 0, 0.08], { seg: 20 });
      b.cyl(0.28, 0.28, 0.014, '#a5543c', -0.02, 0.18, 0, [0, 0, 0.08], { seg: 24 });
    });
    for (const e of [-1, 1]) {
      b.mt = 4;
      b.tube(
        [
          [e * 0.27, 0.92, -0.34],
          [e * 0.42, 0.78, -0.14],
          [e * 0.19, 0.8, 0.2]
        ],
        0.035,
        0.03,
        '#8f887d',
        { seg: 8 }
      );
      b.blob(0.05, '#6c665e', e * 0.18, 0.8, 0.22, [1, 1, 1]);
    }
  };
  // what Ginger made of it, for whoever drives
  const hull = id =>
      make(b => {
        const L = LOOKS[id] || LOAN[id];
        if (BODIES[id]) {
          BODIES[id].add(b);
          return column(b, BODIES[id].sw, BODIES[id].seat[1] - 0.06);
        }
        shell(b, ...L.body, L.body[4] ?? (id === 'plain' || id === 'wisp' ? 1 : 0));
        if (L.add) {
          b.mt = 4;
          L.add(b);
        }
      }, 7001),
    who = () => (kids.on ? kids.kid?.fit || kids.id : 'wisp');
  let worn = 'plain',
    lidK = 0;
  // how it drives now: speed, grip, hop, juice
  let F = [1, 1, 1, 1],
    rolls = '';
  const bought = {},
    spare = {},
    std = [];
  const lk = () => BODIES[worn] || LOOKS[worn] || LOAN[worn],
    bd = () => bodyOf(worn),
    rig = part,
    want = () => {
      const r = G().rip,
        w = who();
      if (lent >= 0) return SPOTS[lent].id;
      if (r && r.body && BODIES[r.body] && (r.bodies || []).includes(r.body)) return r.body;
      return r && (r.karts || []).includes(w) && !r.plain ? w : 'plain';
    };
  function refit() {
    const id = want();
    if (id !== worn && !A.lp && !(race && !race.over)) {
      worn = id;
      A.body.remove(A.skin);
      A.skin.geometry.dispose();
      A.skin = hull(id);
      A.body.add(A.skin);
    }
    fit = fitted(G(), X.part);
    F = figures(worn, lk(), Object.values(fit)).k;
    const at = bd().at;
    A.sw.position.fromArray(bd().sw);
    for (const k of [
      'mango',
      'soup',
      'horn',
      'springs',
      'kettle',
      'soda',
      'plough',
      'cone',
      'wing',
      'flask',
      'brolly',
      'kite',
      'mills'
    ]) {
      const on = part(k),
        s = k === 'horn' ? 'horn' : slotOf(k);
      if (on && !bought[k]) A.body.add((bought[k] = fix(k)));
      const g = bought[k];
      if (!g) continue;
      g.visible = on;
      const [x, y, z, wide] = (s === 'front' && NOSE[worn]) || at[s] || [0, 0, 0];
      g.position.set(x, y + (k === 'brolly' && worn === 'gas' ? 0.42 : 0), z);
      g.scale.x = wide || 1;
    }
    for (const [k, slot, on] of [
      ['shelf', 'tank', fit.tank && (BODIES[worn] || fit.tank !== 'mango')],
      ['hook', 'horn', fit.front === 'horn' && BODIES[worn]]
    ]) {
      if (on && !bought[k]) A.body.add((bought[k] = make(KITS[k], 7029)));
      if (bought[k]) {
        bought[k].visible = !!on;
        bought[k].position.fromArray(at[slot] || [0, 0, 0]);
      }
    }
    shoe();
  }
  // a bought part: most just sit there, three of them have something that moves
  function fix(k) {
    if (PARTS[k]) return make(PARTS[k], 7020);
    const g = new THREE.Group();
    if (k === 'brolly') {
      g.lid = make(BROLLY.top, 7022);
      g.lid.position.set(0, 2.78, -1.0);
      g.add(make(BROLLY.pole, 7023), g.lid);
    } else if (k === 'kite') {
      g.fly = make(MOVING.kite, 7024);
      g.fly.position.set(0.3, 1.95, -1.26);
      g.add(make(KITS.kite, 7025), g.fly);
    } else if (k === 'mills') {
      const m = make(MOVING.mill, 7026);
      g.add(make(MOVING.sticks, 7027));
      g.spin = [-1, 1].map(e => {
        const q = e < 0 ? m : new THREE.Mesh(m.geometry, W.lit);
        q.castShadow = true;
        q.userData.always = q.userData.casts = true;
        q.position.set(e * 0.6, 1.62, -1.03);
        g.add(q);
        return q;
      });
    } else g.add(make(KITS[k], 7028));
    return g;
  }
  // wheels. Each kart has its own, until you put others on
  function shoe() {
    const own = bd().wheels,
      kind = fit.wheels || own || 'std',
      key = worn + kind;
    if (key === rolls) return;
    rolls = key;
    const T = (kind === own || !bd().wide) && bd().track ? bd().track : [0.68, 0.74, 0.72, -0.66];
    A.wh.forEach((h, j) => {
      const k = kind === 'tyres' && j < 2 ? 'std' : kind,
        D = WHEELS[k],
        R = D ? D.R[j] : j < 2 ? tyreF[j] : tyreB[j - 2],
        q = ((spare[k] ||= [])[j] ||=
          k === 'std'
            ? { m: std[j] }
            : {
                m: make(
                  k === 'tyres' ? b => TREAD(b, R) : b => on(b, [0, 0, 0], [0, Math.PI / 2, 0], () => D.make(b, R, j)),
                  7030 + j
                ),
                f: D && D.still && make(b => D.still(b, R), 7034)
              });
      h.w.clear();
      h.w.add((h.m = q.m));
      if (q.f) h.w.add(q.f);
      h.R = R;
      h.w.position.set((j % 2 ? 1 : -1) * T[j < 2 ? 0 : 2], R, T[j < 2 ? 1 : 3]);
    });
    const wide = !!bd().wide && kind !== own;
    if (wide && !bought.wide) A.body.add((bought.wide = make(bd().wide, 7035)));
    if (bought.wide) bought.wide.visible = wide;
  }
  function car(i) {
    const root = new THREE.Group(),
      body = new THREE.Group(),
      K = {
        i,
        x: 0,
        y: 0,
        z: 0,
        h: 0,
        a: 0,
        v: 0,
        st: 0,
        vy: 0,
        gv: 0,
        air: 0,
        pitch: 0,
        roll: 0,
        rv: 0,
        dr: 0,
        ch: 0,
        boost: 0,
        spin: 0,
        sq: 0,
        sv: 0,
        roll0: 0,
        root,
        body,
        off: 0
      };
    K.skin = i
      ? make(b => {
          shell(b, '#3d4440', '#86bf35', '#a9e23f', 'LIMA');
          nine(b);
        }, 7002)
      : hull('plain');
    body.add(K.skin);
    K.wh = [0, 1, 2, 3].map(j => {
      const R = j < 2 ? tyreF[j] : tyreB[j - 2],
        w = new THREE.Group(),
        m = WH(R, j);
      w.add(m);
      w.position.set((j % 2 ? 1 : -1) * (j < 2 ? 0.68 : 0.72), R, j < 2 ? 0.74 : -0.66);
      root.add(w);
      return { w, m, R };
    });
    K.sw = i ? steering.clone() : steering;
    K.sw.castShadow = true;
    K.sw.position.set(0, 0.8, 0.25);
    K.sw.rotation.set(-1.05, 0, 0);
    K.sw.rotation.order = 'XYZ';
    body.add(K.sw);
    root.add(body);
    K.sh = blot();
    K.sh.scale.set(1.05, 1, 1.5);
    root.visible = K.sh.visible = false;
    scene.add(root, K.sh);
    return K;
  }
  const A = car(0),
    B = car(1);
  A.wh.forEach((w, j) => (std[j] = w.m));
  // ---- on the road: plates that push, planks to jump from, tyres to scatter
  const plates = [],
    ramps = [],
    tyres = [];
  let tyM = null,
    arch = null,
    built = false;
  const chunks = [];
  let laying = null;
  function* road() {
    const put = (m, x, y, z, a, px = 0) => {
      m.position.set(x, y, z);
      m.rotation.set(px, a, 0, 'YXZ');
      m.frustumCulled = true;
      scene.add(m);
      return m;
    };
    yield* trashTrack({
      scene,
      W,
      small,
      make,
      onLap,
      TR,
      START,
      HW: LHW,
      PLATES,
      RAMPS,
      BENDS,
      skip: (s, q) => {
        const b = banked(s);
        return (b && q === -b.d) || (q && Math.abs(s - LOOP.s) < 5.2 ? 0 : 0);
      },
      clear: s =>
        Math.abs(s - LOOP.s) < 8 ||
        (s > WAVES.a - 2 && s < WAVES.a + WAVES.n * WAVES.l + 2) ||
        (s > JUMP - 4 && s < JUMP + 9),
      chunks
    });
    for (const s of PLATES) {
      const p = onLap(s),
        y = W.heightAt(p.x, p.z) + 0.02,
        uni = { k: 0 };
      const d = 1.1,
        sl = Math.atan2(
          W.heightAt(p.x + Math.sin(p.a) * d, p.z + Math.cos(p.a) * d) -
            W.heightAt(p.x - Math.sin(p.a) * d, p.z - Math.cos(p.a) * d),
          2 * d
        );
      put(
        make(b => {
          b.mt = 2;
          for (const x of [-1.05, 0, 1.05]) board(b, [x, 0.0, -1.1], [x, 0.0, 1.1], 0.12, 0.07, WOODS[3]);
          for (let i = 0; i < 7; i++)
            board(
              b,
              [-1.25 + (b.R() - 0.5) * 0.08, 0.055, -0.95 + i * 0.317],
              [1.25 + (b.R() - 0.5) * 0.08, 0.055, -0.95 + i * 0.317],
              0.28,
              0.04,
              WOODS[i % 4]
            );
          b.mt = 7;
          for (let i = 0; i < 3; i++)
            for (const e of [-1, 1])
              b.box(0.8, 0.012, 0.17, '#ff9a24', e * 0.31, 0.082, -0.62 + i * 0.55, [0, e * 0.72, 0], {
                glow: 0.8,
                vary: 0.03
              });
          b.mt = 4;
          for (const e of [-1, 1])
            for (let i = 0; i < 7; i++)
              b.cyl(0.016, 0.016, 0.01, '#3c3835', e * 1.05, 0.08, -0.95 + i * 0.317, [0, 0, 0], { seg: 6 });
        }, 7030),
        p.x,
        y,
        p.z,
        p.a,
        -sl
      );
      plates.push({ ...p, y, t: 9 });
      yield;
    }
    for (const [s, h, RL, RW] of RAMPS) {
      const p = onLap(s),
        gy =
          Math.min(W.heightAt(p.x, p.z), W.heightAt(p.x - (Math.sin(p.a) * RL) / 2, p.z - (Math.cos(p.a) * RL) / 2)) -
          0.03,
        r = { ...p, y: gy, h, L: RL, W: RW, c: Math.cos(p.a), s: Math.sin(p.a) };
      put(
        make(b => trashRamp(b, h, RL, RW, s === JUMP), 7040 + h * 10),
        p.x,
        gy,
        p.z,
        p.a
      );
      ramps.push(r);
      yield;
    }
    yield* trashStunts({ scene, W, small, make, onLap, LOOP, WAVES, TUBE, BANKS, chunks });
    // what the planks add to the ground: ramps, the banked bends, the waves, and the roofs of the two cars
    const arcs = BANKS.map(b => {
        const P = [];
        for (let s = b.a; s <= b.b; s += 0.4) P.push({ s, ...onLap(s, {}) });
        return {
          b,
          P,
          x0: Math.min(...P.map(p => p.x)) - 6,
          x1: Math.max(...P.map(p => p.x)) + 6,
          z0: Math.min(...P.map(p => p.z)) - 6,
          z1: Math.max(...P.map(p => p.z)) + 6
        };
      }),
      wv = onLap(WAVES.a, {});
    W.extra.push((x, y, z) => {
      if (x < 184 || x > 332 || z < -142) return -99;
      for (const r of ramps) {
        const dx = x - r.x,
          dz = z - r.z,
          f = dx * r.s + dz * r.c,
          u = f / r.L + 0.5,
          q = Math.abs(dx * r.c - dz * r.s);
        if (r.L > 5 && f > r.L / 2 + 0.7 && f < r.L / 2 + 4.9 && q < 2.1) {
          const t = r.y + 0.95;
          return t <= y ? t : -99;
        }
        if (u < 0 || u > 1 || q > r.W) continue;
        const h = r.y + r.h * u ** 1.5;
        return h <= y ? h : -99;
      }
      {
        const dx = x - wv.x,
          dz = z - wv.z,
          f = dx * Math.sin(wv.a) + dz * Math.cos(wv.a);
        if (f > 0 && f < WAVES.n * WAVES.l && Math.abs(dx * Math.cos(wv.a) - dz * Math.sin(wv.a)) < 3.2) {
          const h = W.heightAt(x, z) + 0.06 + WAVES.h * Math.sin((f / WAVES.l) * Math.PI) ** 2;
          return h <= y ? h : -99;
        }
      }
      for (const a of arcs) {
        if (x < a.x0 || x > a.x1 || z < a.z0 || z > a.z1) continue;
        let m = 99,
          q = null;
        for (const p of a.P) {
          const d = (p.x - x) ** 2 + (p.z - z) ** 2;
          if (d < m || !q) {
            m = d;
            q = p;
          }
        }
        const h = bankAt(a.b, q.s, -a.b.d * ((x - q.x) * Math.cos(q.a) - (z - q.z) * Math.sin(q.a)));
        if (h > 0) {
          const t = W.heightAt(x, z) + h;
          return t <= y ? t : -99;
        }
      }
      return -99;
    });
    {
      const b = new Build(7050);
      Build.lite = small;
      b.mt = 5;
      b.add(
        new THREE.LatheGeometry(
          [
            [0.25, -0.1],
            [0.3, -0.15],
            [0.42, -0.15],
            [0.47, -0.08],
            [0.48, 0],
            [0.47, 0.08],
            [0.42, 0.15],
            [0.3, 0.15],
            [0.25, 0.1],
            [0.3, 0],
            [0.25, -0.1]
          ].map(p => new THREE.Vector2(...p)),
          small ? 16 : 26
        ),
        '#3a373c',
        [0, 0.15, 0],
        [0, 0, 0],
        [1, 1, 1],
        0,
        0,
        0.05
      );
      b.mt = 7;
      b.cyl(0.484, 0.484, 0.07, '#c9bfae', 0, 0.15, 0, [0, 0, 0], { seg: 26, vary: 0.05 });
      Build.lite = false;
      for (const [s, d] of STACKS) {
        const p = onLap(s),
          x = p.x + Math.cos(p.a) * d,
          z = p.z - Math.sin(p.a) * d,
          y = W.heightAt(x, z);
        for (let i = 0; i < TYN; i++)
          tyres.push({
            g: s,
            h: V(x + Math.sin(i * 4.1 + s) * 0.05, y + i * 0.3, z + Math.cos(i * 2.7 + s) * 0.05),
            p: V(),
            v: V(),
            r: V(),
            w: V(),
            t: -1
          });
      }
      for (const t of tyres) t.p.copy(t.h);
      tyM = new THREE.InstancedMesh(b.finish().geo, W.lit, tyres.length);
      tyM.frustumCulled = false;
      tyM.castShadow = true;
      tyM.userData.casts = tyM.userData.always = true;
      scene.add(tyM);
      tyres.dirty = true;
    }
    {
      const p = onLap(START + 4),
        y = W.heightAt(p.x, p.z),
        bm = make(trashArch, 7060);
      arch = put(bm, p.x, y, p.z, p.a);
      W.addCol(
        [-1, 1].map(e => ({
          t: 0,
          x: p.x + Math.cos(p.a) * e * 4.6,
          z: p.z - Math.sin(p.a) * e * 4.6,
          r: 0.35,
          y0: y - 1,
          y1: y + 4.5
        }))
      );
    }
    Object.assign(B, { ...HOMES[1], h: HOMES[1].a, v: 0 });
    {
      const p = onLap(START),
        r = { x: p.x - Math.cos(p.a) * 1.25, z: p.z + Math.sin(p.a) * 1.25 };
      B.x = r.x;
      B.z = r.z;
      B.h = B.a = p.a;
    }
    B.y = gnd(B.x, 9, B.z);
    built = true;
  }
  // ---- the track itself lives in trash.js
  const gnd = (x, y, z) => W.below(x, y + 0.75, z).y;
  // ---- the way there: lit finger posts from where you wake up to the mouth of the path
  const lampsAt = [];
  for (const [i, [x, z, tx, tz]] of SIGNS.entries()) {
    const a = Math.atan2(-(tz - z), tx - x),
      y = W.heightAt(x, z) - 0.05,
      m = make(b => {
        b.mt = 2;
        b.cyl(0.1, 0.14, 3.1, '#6d5239', 0, 1.55, 0, [0, 0, 0.02], { seg: 14, sway: 0.03 });
        b.box(1.95, 0.5, 0.08, '#b8532a', 0.78, 2.36, 0.11, [0, 0, 0.03], { bevel: 0.015, vary: 0.06 });
        b.add(
          new THREE.CylinderGeometry(0.36, 0.36, 0.08, 3)
            .rotateX(Math.PI / 2)
            .rotateZ(-Math.PI / 2)
            .toNonIndexed(),
          '#b8532a',
          [1.86, 2.39, 0.11]
        );
        b.mt = 7;
        scrap(b, 'RIPIO', 0.0, 2.2, 0.34, { z: 0.18, step: 1, seed: i + 2, cols: ['#fff0d2', '#f6c33c', '#ffd9a0'] });
        on(b, [0.78, 0, 0.11], Math.PI, () =>
          scrap(b, 'RIPIO', -0.86, 2.2, 0.34, {
            z: 0.07,
            step: 1,
            seed: i + 5,
            cols: ['#fff0d2', '#f6c33c', '#ffd9a0']
          })
        );
        b.mt = 4;
        for (const u of [-0.1, 1.6])
          for (const v of [2.2, 2.52])
            b.cyl(0.022, 0.022, 0.02, '#4c4744', u, v, 0.16, [Math.PI / 2, 0, 0], { seg: 8 });
        b.tube(
          [
            [0, 2.95, 0],
            [-0.22, 3.12, 0.02],
            [-0.42, 3.02, 0.04]
          ],
          0.025,
          0.018,
          '#4c4744',
          { seg: 7 }
        );
        stormLamp(b, -0.44, 3, 0.04, 1.25);
        b.mt = 3;
        for (let k = 0; k < 8; k++)
          b.blob(0.14 + 0.06 * b.R(), '#7d786f', Math.cos(k * 0.8) * 0.3, 0.05, Math.sin(k * 0.8) * 0.3, [1, 0.7, 1]);
      }, 7080 + i);
    m.position.set(x, y, z);
    m.rotation.y = a;
    m.frustumCulled = true;
    m.userData.always = false;
    scene.add(m);
    W.addCol([{ t: 0, x, z, r: 0.2, a: y, b: y + 3, y0: -99, y1: -99 }]);
    lampsAt.push(V(x - Math.cos(a) * 0.44, y + 2.66, z + Math.sin(a) * 0.44));
  }
  // ---- driving
  let onIt = false,
    sit = 0,
    race = null,
    last = null,
    home = 0,
    hopKey = false,
    sipKey = false,
    tank = 1,
    dry = 0,
    coilK = 0,
    lent = -1,
    told = 0,
    track = 0,
    lookK = 0,
    fov = 0;
  const juice = v => (tank = cl(tank + v)),
    top0 = () => MAX * (part('mango') ? 1.07 : 1) * (lk().top || 1) * F[0] * 1.3;
  const dust = [];
  let di = 0;
  for (let i = 0; i < 46; i++) dust.push({ t: 1, p: V(), v: V(), s: 1, c: 0 });
  const puff = (x, y, z, n, c = 0, s = 1) => {
    for (let i = 0; i < n; i++) {
      const d = dust[di++ % dust.length];
      d.t = 0;
      d.c = c;
      d.s = s * (0.7 + Math.random() * 0.6);
      d.p.set(x + (Math.random() - 0.5) * 0.4, y + 0.1, z + (Math.random() - 0.5) * 0.4);
      d.v.set((Math.random() - 0.5) * 2, 0.6 + Math.random() * (c ? 2.4 : 1), (Math.random() - 0.5) * 2);
    }
  };
  Object.assign(A, HOMES[0], { h: HOMES[0].a });
  A.y = gnd(A.x, 5, A.z);
  // over the top: on the ring the kart is held, and only the clock of the ring moves
  const lp0 = onLap(LOOP.s, {});
  // the ring takes you from either side, always from the right of the road as you drive, and sets you down on the left
  const loopWay = K => (Math.cos(K.h - lp0.a) >= 0 ? lp0.a : lp0.a + Math.PI);
  function loopIn(K, x0, z0) {
    const a = loopWay(K),
      s = Math.sin(a),
      c = Math.cos(a),
      f0 = (x0 - lp0.x) * s + (z0 - lp0.z) * c,
      dx = K.x - lp0.x,
      dz = K.z - lp0.z,
      f = dx * s + dz * c,
      l = dx * c - dz * s;
    if (
      f0 < 0 &&
      f >= 0 &&
      f < 2.5 &&
      Math.abs(l + LOOP.d) < 1.9 &&
      Math.cos(K.h - a) > 0.55 &&
      K.v > 2.5 &&
      K.y < W.heightAt(lp0.x, lp0.z) + 1.2
    ) {
      K.lp = { t: f / LOOP.R, l, v: Math.max(K.v, 8), a };
      K.air = K.dr = K.ch = K.trick = 0;
      K.vy = K.gv = 0;
      if (!K.i) {
        snd.charge(0.6);
        X.jolt(0.15);
      }
    }
  }
  // the planks laid in front of the ring: they lean you over to its mouth well before you get there
  function funnel(K, dt) {
    if (!built || K.lp || K.v < 2) return;
    const a = loopWay(K),
      s = Math.sin(a),
      c = Math.cos(a),
      dx = K.x - lp0.x,
      dz = K.z - lp0.z,
      f = dx * s + dz * c,
      l = dx * c - dz * s;
    if (f > 0 || f < -FUN || Math.abs(l) > LHW + 1.5) return;
    const u = sm(1 + f / FUN),
      room = mix(5.2, 0.25, u),
      e = l + LOOP.d,
      ex = Math.abs(e) - room;
    if (ex > 0) {
      const m = Math.sign(e) * Math.min(ex, ex * damp(7, dt) + 0.5 * dt);
      K.x -= c * m;
      K.z += s * m;
    }
    // and the nose comes straight for the ramp
    const w = wrap(a - K.h),
      g = damp(7 * sm((u - 0.55) / 0.45), dt);
    K.h += w * g;
    K.a += wrap(a - K.a) * g;
  }
  function loopRide(K, dt) {
    const o = K.lp,
      s = Math.sin(o.a),
      c = Math.cos(o.a);
    if (o.t < 1.2) o.v += Math.max(0, 11.5 - o.v) * damp(6, dt);
    o.v = Math.max(o.t < 1.2 ? 6 : 10, o.v - Math.sin(o.t) * 8 * dt);
    o.t += (o.v / LOOP.R) * dt;
    const t = Math.min(o.t, TAU),
      lat = mix(o.l, mix(-LOOP.d, LOOP.d, sm((t - 0.5) / (TAU - 1))), sm(t / 0.9)),
      f = Math.sin(t) * LOOP.R;
    K.x = lp0.x + s * f + c * lat;
    K.z = lp0.z + c * f - s * lat;
    K.y += (W.heightAt(lp0.x, lp0.z) + 0.1 + LOOP.R * (1 - Math.cos(t)) - K.y) * (t > 0.5 ? 1 : damp(30, dt));
    K.h += wrap(o.a - K.h) * (t > 1 ? 1 : damp(12, dt));
    K.a = K.h;
    K.rv = 0;
    K.v = o.v;
    K.pitch += wrap(-t - K.pitch) * (t > 0.6 && t < TAU ? 1 : damp(24, dt));
    K.roll += -K.roll * damp(8, dt);
    K.dist = (K.dist || 0) + K.v * dt;
    K.up = t;
    if (o.t >= TAU) {
      K.lp = null;
      K.x += s * 0.6;
      K.z += c * 0.6;
      K.pitch = 0;
      K.up = 0;
      K.boost = Math.max(K.boost, 0.9);
      if (!K.i) {
        juice(0.34);
        snd.chord([4, 7, 9], 0.06, 0.05);
        X.pay(V(K.x, K.y + 1.4, K.z), 2);
        X.once('kartloop', 'Upside down, and nothing fell out!', 3);
      }
    }
  }
  function settle(K, dt, vx, vz) {
    // the four wheels find the ground, and the ground tilts the kart
    const s = Math.sin(K.h),
      c = Math.cos(K.h),
      up = K.y + 0.1,
      f = gnd(K.x + s * 0.75, up, K.z + c * 0.75),
      r = gnd(K.x - s * 0.7, up, K.z - c * 0.7),
      l = gnd(K.x + c * 0.6, up, K.z - s * 0.6),
      q = gnd(K.x - c * 0.6, up, K.z + s * 0.6),
      g = Math.max((f + r) / 2, (l + q) / 2 - 0.1);
    if (K.air > 0) {
      K.vy -= 21 * (K.i ? 1 : (lk().air || 1) * (rig('brolly') && K.vy < 1.5 ? 0.42 : 1)) * dt;
      K.y += K.vy * dt;
      K.air += dt;
      if (K.y <= g) {
        const hit = -K.vy;
        K.y = g;
        K.sv -= Math.min(3.2, hit * 0.38);
        const t = K.air;
        K.air = 0;
        K.vy = K.gv = 0;
        return hit > 2 ? t : 0;
      }
      K.pitch += (cl(-K.vy * 0.035, -0.3, 0.35) - K.pitch) * damp(3, dt);
      K.roll += -K.roll * damp(4, dt);
      return 0;
    }
    const was = K.y;
    if (g < K.y - 0.16 && K.gv > -0.5) {
      K.air = 0.001;
      K.vy = cl(K.gv, 0, 6.5);
      return 0;
    }
    K.y += (g - K.y) * damp(26, dt);
    K.gv += ((K.y - was) / Math.max(dt, 0.001) - K.gv) * damp(20, dt);
    K.pitch += (Math.atan2(r - f, 1.45) - K.pitch) * damp(14, dt);
    K.roll += (cl(Math.atan2(l - q, 1.2), -0.4, 0.4) - K.roll) * damp(12, dt);
    return 0;
  }
  const spring = (K, dt) => {
    K.sv += (-K.sq * 120 - K.sv * 13) * dt;
    K.sq = cl(K.sq + K.sv * dt, -0.16, 0.1);
    K.boost = Math.max(0, K.boost - dt / (K.i ? 1 : (part('soup') ? 1.5 : 1) * (lk().push || 1) * F[3]));
  };
  // high on the planks of a banked bend you may keep your foot down
  const onBank = K => K.y > W.heightAt(K.x, K.z) + 0.16 && !K.air;
  function knock(K, dt) {
    if (!built) return;
    const sp = Math.abs(K.v);
    for (const t of tyres)
      if (t.t < 0) {
        const dx = t.p.x - K.x,
          dz = t.p.z - K.z;
        if (dx * dx + dz * dz > 1.15 || Math.abs(t.p.y - K.y) > 1.5 || sp < 2) continue;
        const g = t.g;
        let n = 0;
        for (const q of tyres)
          if (q.g === g && q.t < 0) {
            q.t = 0;
            const a = K.a + (Math.random() - 0.5) * 1.5,
              v = 3 + sp * (0.35 + Math.random() * 0.4);
            q.v.set(Math.sin(a) * v, 2.6 + Math.random() * 3.4, Math.cos(a) * v);
            q.w.set((Math.random() - 0.5) * 9, (Math.random() - 0.5) * 5, (Math.random() - 0.5) * 9);
            n++;
          }
        thud(0.9);
        snd.pop(0.6);
        tyres.dirty = true;
        if (!K.i) {
          X.pay(V(t.h.x, t.h.y + 0.8, t.h.z), race ? 1 : 2);
          X.jolt(0.35);
          K.v *= 0.93;
        }
      }
  }
  function pads(K) {
    if (!built || K.air) return;
    for (const p of plates)
      if ((p['t' + K.i] ?? 0) <= 0 && Math.hypot(p.x - K.x, p.z - K.z) < 1.5) {
        p['t' + K.i] = 1.2;
        K.boost = Math.max(K.boost, 1.15);
        if (!K.i) {
          snd.charge(0.5);
          puff(K.x, K.y, K.z, 6, 2);
        }
      }
  }
  // ---- a hand on the wheel. Near the road and going its way, the kart bends with it and keeps to your side of it; your own steering comes on top, and weakens where it would only put you in the trees
  const helpOn = () => built && X.help() && !(race && race.wait > 0),
    fx1 = {},
    fx2 = {},
    fx3 = {};
  function where(K) {
    let s = K.ls;
    if (s === undefined || Math.hypot(K.x - K.lx, K.z - K.lz) > 9) s = near0(K.x, K.z);
    K.lx = K.x;
    K.lz = K.z;
    let d;
    [s, d] = near(K.x, K.z, s);
    const p = onLap(s, fx1);
    s += (K.x - p.x) * Math.sin(p.a) + (K.z - p.z) * Math.cos(p.a);
    onLap(s, fx1);
    K.ls = ((s % TR.L) + TR.L) % TR.L;
    K.ll = (K.x - fx1.x) * Math.cos(fx1.a) - (K.z - fx1.z) * Math.sin(fx1.a);
    K.ld = d;
    return fx1;
  }
  const gapTo = (a, b) => (((a - b) % TR.L) + TR.L) % TR.L;
  function help(K, ix, dt) {
    if (K.lp || K.v < 1.5) return null;
    const p = where(K),
      l = K.ll,
      turn = wrap(K.a - p.a),
      way = race && !race.over ? 1 : Math.abs(turn) < Math.PI / 2 ? 1 : -1,
      off = Math.abs(wrap(turn - (way < 0 ? Math.PI : 0))),
      inn = LHW - 1.05,
      on = sm(1 - (Math.abs(l) - LHW) / (race ? 6 : 3)) * sm((1.5 - off) / 0.6);
    // only leaning on the edge for a good while lets you off the road, never in a race
    const out = Math.abs(l) > inn - 0.2 && ix * l * way < -0.0 && Math.abs(ix) > 0.5;
    K.lo = out && !race ? (K.lo || 0) + dt : Math.max(0, (K.lo || 0) - dt * (K.lo > 1.3 ? 0.7 : 4));
    if (K.lo > 1.3) K.lo = Math.max(K.lo, 2.6);
    K.free = K.lo > 1.3;
    if (K.free || on <= 0) {
      K.hp = (K.hp || 0) * (1 - damp(8, dt));
      return { y: 0, p: 1 };
    }
    K.hp = (K.hp || 0) + (1 - (K.hp || 0)) * damp(5, dt);
    const La = 3.2 + K.v * 0.4,
      q = onLap(K.ls + way * La, fx2),
      // the loop has its mouth on your right: you are brought there in good time
      toLoop = way * (way > 0 ? gapTo(LOOP.s, K.ls) : -gapTo(K.ls, LOOP.s)),
      lane = mix(cl(l, -inn, inn), -LOOP.d * way, toLoop < 30 ? sm(1 - (toLoop - 8) / 20) : 0),
      e = wrap(Math.atan2(q.x + Math.cos(q.a) * lane - K.x, q.z - Math.sin(q.a) * lane - K.z) - K.h),
      follow = cl(((2 * K.v * Math.sin(cl(e, -1.3, 1.3))) / La) * 1.12, -2.6, 2.6);
    // how hard the road bends just ahead: it lifts off for you before a tight one
    const r = onLap(K.ls + way * (2 + K.v * 0.5), fx3),
      bend = Math.abs(wrap(r.a - p.a)) / (2 + K.v * 0.5),
      lim = 2.45 / Math.max(0.06, bend);
    if (!K.dr && !K.air && K.v > lim) K.v += (lim - K.v) * damp(3, dt);
    // while you steer it keeps its hands off, and it comes back slowly afterwards, never with a tug
    const st = Math.abs(ix) > 0.12 ? Math.min(1, Math.abs(ix) * 1.3) : 0;
    K.mine = (K.mine || 0) + (st - (K.mine || 0)) * damp(st > (K.mine || 0) ? 9 : 1.5, dt);
    const soon = l + Math.sin(turn) * K.v * 0.45,
      toOut = sm((Math.abs(soon) - inn + 1.3) / 1.5) * (ix * soon * way < 0 ? 1 : 0.6),
      k = on * K.hp * (K.dr ? 0.2 : K.air ? 0.3 : 1);
    return { y: follow * k * (1 - 0.62 * K.mine * (1 - toOut)), p: 1 - k * (0.16 + 0.74 * toOut) };
  }
  // the same light hand on the path through the woods: it takes the bends with you and keeps you off the trees
  function helpWoods(K, ix, dt) {
    if (K.v < 1.5 || K.x < 46 || K.x > 203) return null;
    const [d, px, pz, s] = trail(K.x, K.z);
    if (d > HALFW + 2.5) return null;
    const a = along(s)[2],
      turn = wrap(K.a - a),
      way = Math.abs(turn) < Math.PI / 2 ? 1 : -1,
      off = Math.abs(wrap(turn - (way < 0 ? Math.PI : 0))),
      // where it ends it hands over to the track, or to camp
      on = sm(way > 0 ? (TRAIL - 20 - s) / 9 : (s - 5) / 9) * sm((1.5 - off) / 0.6) * (1 - sm((d - HALFW) / 2.5)),
      l = (K.x - px) * Math.cos(a) - (K.z - pz) * Math.sin(a);
    if (on <= 0) return null;
    K.hp = (K.hp || 0) + (1 - (K.hp || 0)) * damp(5, dt);
    const La = 4.2 + K.v * 0.45,
      // the path is drawn with corners; looking at two places ahead rounds them
      q = along(s + way * La),
      r = along(s + way * La * 1.7),
      lane = cl(l, -1.5, 1.5),
      tx = (q[0] * 2 + r[0]) / 3 + Math.cos(q[2]) * lane,
      tz = (q[1] * 2 + r[1]) / 3 - Math.sin(q[2]) * lane,
      e = wrap(Math.atan2(tx - K.x, tz - K.z) - K.h),
      follow = cl((2 * K.v * Math.sin(cl(e, -1.3, 1.3))) / La, -2.4, 2.4),
      st = Math.abs(ix) > 0.12 ? Math.min(1, Math.abs(ix) * 1.3) : 0;
    K.mine = (K.mine || 0) + (st - (K.mine || 0)) * damp(st > (K.mine || 0) ? 9 : 1.5, dt);
    const soon = l + Math.sin(turn) * K.v * 0.4,
      toOut = sm((Math.abs(soon) - 1.6) / 1.5) * (ix * soon * way < 0 ? 1 : 0.6),
      k = on * K.hp * (K.dr ? 0.2 : K.air ? 0.3 : 1);
    return { y: follow * k * (1 - 0.62 * K.mine * (1 - toOut)), p: 1 - k * (0.14 + 0.66 * toOut) };
  }
  // the edge of the road where there is nothing but trees behind it, and everywhere in a race: it leans you back instead of stopping you
  function kerb(K, dt) {
    if (!built || K.air > 0.25) return;
    const p = where(K),
      l = K.ll,
      sg = Math.sign(l) || 1,
      ex = Math.abs(l) - LHW + 0.35;
    if (ex <= 0 || Math.abs(l) > LHW + 3.2) return;
    const c = Math.cos(p.a),
      n = Math.sin(p.a),
      wild = wayOut(p.x + c * sg * (LHW + 2.3), p.z - n * sg * (LHW + 2.3)) > 0.1;
    if (!wild && K.free && !(race && !race.over)) return;
    const push = Math.min(ex, ex * damp(13, dt) + Math.max(0, ex - 1.1));
    K.x -= c * sg * push;
    K.z += n * sg * push;
    const t = Math.abs(wrap(K.a - p.a)) < Math.PI / 2 ? p.a : p.a + Math.PI,
      w = wrap(t - K.h),
      out = Math.sin(wrap(K.a - p.a)) * sg * K.v;
    if (out > 0 || Math.abs(w) > 0.9) {
      const g = damp(5 + 5 * ex, dt);
      K.h += w * g;
      K.a += wrap(K.h - K.a) * Math.min(1, g * 1.6);
      K.rv *= 1 - g * 0.6;
      if (out > 2.5) K.v *= 1 - damp(0.7, dt);
      if (out > 3 && (K.cl || 0) < performance.now()) {
        K.cl = performance.now() + 420;
        snd.clunk(0.25);
        puff(K.x + c * sg * 0.7, K.y + 0.2, K.z - n * sg * 0.7, 4, 2, 0.5);
      }
    }
  }
  function drive(dt, ix, iz, hop, go, sip) {
    if (!go) {
      me.v.set(0, 0, 0);
      me.p.set(A.x, A.y + 1.15, A.z);
      return;
    }
    const K = A,
      was = { x: K.x, z: K.z };
    const gulp = sip && !sipKey;
    sipKey = sip;
    coilK += ((K.air && K.hopd ? 1 : 0) - coilK) * damp(K.air && K.hopd ? 30 : 9, dt);
    juice((dt / 16) * F[3]);
    if (K.lp) {
      hopKey = hop;
      loopRide(K, dt);
      spring(K, dt);
      K.st += -K.st * damp(6, dt);
      const s = Math.sin(K.h),
        c = Math.cos(K.h),
        u = K.lp ? K.lp.t : 0;
      me.p.set(K.x - s * Math.sin(u) * 1.15, K.y + Math.cos(u) * 1.15, K.z - c * Math.sin(u) * 1.15);
      me.v.set((K.x - was.x) / Math.max(dt, 0.001), 0, (K.z - was.z) / Math.max(dt, 0.001));
      return;
    }
    const lock = race && race.wait > 0,
      thr = lock || !go ? 0 : race && race.over ? (K.v > 3 ? 1e-4 : 0) : -iz;
    K.st += ((go ? ix : 0) - K.st) * damp(Math.abs(ix) > Math.abs(K.st) ? 7 : 11, dt);
    const bs = sm(K.boost / 0.45),
      f = sm(Math.abs(K.v) / 6) * Math.sign(K.v || 1);
    // the road is being put together up ahead: it lets you in when the yard stands
    const cap = !rip.ready && K.x > 112 ? cl((137 - K.x) * 0.75, 0, MAX) : 99,
      top = Math.min(cap, MAX * (part('mango') ? 1.07 : 1) * (lk().top || 1) * F[0] * (1 + 0.42 * bs));
    if (go && K.x > 50 && !rip.ready) {
      rip.load();
      rip.hurry();
    }
    const press = hop && !hopKey;
    hopKey = hop;
    if (press && !lock) {
      if (K.air > 0.06 && !K.trick) {
        K.trick = 0.001;
        snd.flap(0.6);
      } else if (!K.air) {
        // the mattress spring under the crate lets go. Ginger's are stronger
        const big = rig('springs');
        K.vy = Math.min(7.4, (big ? 6.1 : 4.1) * F[2]);
        K.air = 0.001;
        K.hopd = true;
        K.y += 0.03;
        K.sv += 2.4;
        snd.pop(0.5);
        snd.note(big ? 5 : 3, 0.06, 0.25);
        snd.note(big ? 8 : 6, 0.05, 0.3, 0.07);
        puff(K.x, K.y, K.z, 4);
      }
    }
    // a squeeze of the jug: short and quick, three to a full jug
    if (gulp && !lock && go) {
      if (tank >= 1 / 3 - 0.004) {
        tank -= 1 / 3;
        K.boost = Math.max(K.boost, 0.85);
        K.v = Math.max(K.v, Math.min(top0(), K.v + 2.6));
        K.sv -= 1.2;
        snd.splash(0.35);
        snd.charge(0.3);
        puff(K.x - Math.sin(K.h) * 1.2, K.y + 0.5, K.z - Math.cos(K.h) * 1.2, 9, 1, 0.9);
      } else {
        snd.pop(0.2);
        dry = 1;
      }
    }
    if (!K.dr && hop && !K.air && Math.abs(K.st) > 0.25 && K.v > 6) {
      K.dr = Math.sign(K.st);
      K.ch = 0;
      snd.pop(0.3);
    }
    if (K.dr && (!hop || K.v < 5)) {
      const l = K.ch > 2.1 ? 3 : K.ch > 1.25 ? 2 : K.ch > 0.55 ? 1 : 0;
      if (l && !K.air) {
        K.boost = Math.max(K.boost, [0.0, 0.8, 1.3, 1.9][l]);
        juice(l * 0.11);
        snd.charge(0.25 + l * 0.15);
        puff(K.x, K.y, K.z, 4 + l * 3, l);
        if (!race && !told) {
          told = 1;
        }
      }
      K.dr = 0;
      K.ch = 0;
    }
    const acc =
      thr > 0
        ? K.v < 0
          ? 16
          : (1 - K.v / (top + 2)) * 15 + bs * 16
        : thr < 0
          ? K.v > 0.5
            ? -19
            : -7
          : -Math.sign(K.v) * Math.min(4.5, Math.abs(K.v) / Math.max(dt, 0.001));
    if (!K.air) K.v += acc * (thr ? Math.abs(thr) : 1) * dt;
    if (K.v > top) K.v += (top - K.v) * damp(cap < 99 ? 7 : 2.2, dt);
    K.v = Math.max(-4.5, K.v);
    // a hard turn eases it off by itself, so a bend taken flat out is slow, not a crash: drifting keeps the speed
    if (!K.dr && !K.air && Math.abs(K.st) > 0.55) {
      const bank = built && onBank(K),
        lim = (part('tyres') ? 12 : 10.8) * F[1] + (bank ? 3.4 : 0);
      if (K.v > lim) K.v += (lim - K.v) * damp((3.4 * (Math.abs(K.st) - 0.55)) / 0.45, dt);
    }
    const rate = K.dr
      ? K.dr * 1.25 + K.st * 1.15
      : K.st * (2.35 - 0.55 * sm(Math.abs(K.v) / MAX)) * (part('tyres') ? 1.2 : 1) * (lk().grip || 1) * F[1];
    K.rv += (rate * f * (K.air ? 0.6 : 1) - K.rv) * damp(K.dr ? 7 : 11, dt);
    const hp = (X.help() && !race && helpWoods(K, ix, dt)) || (helpOn() ? help(K, ix, dt) : null);
    K.h += hp ? (hp.y - K.rv * hp.p) * dt : -K.rv * dt;
    if (K.dr) K.ch += dt * (0.75 + 0.5 * Math.max(0, K.st * K.dr));
    K.a += wrap(K.h - K.a) * damp(K.air ? 0.6 : K.dr ? 3.1 : 12 * Math.min(1, F[1] ** 2), dt);
    K.x += Math.sin(K.a) * K.v * dt;
    K.z += Math.cos(K.a) * K.v * dt;
    funnel(K, dt);
    if (built) loopIn(K, was.x, was.z);
    if (!K.lp) kerb(K, dt);
    // the camp itself is no road
    if (K.x < 47.5) {
      K.x += (47.5 - K.x) * damp(14, dt);
      K.v *= 1 - damp(6, dt);
      if (thr > 0) X.once('kartcamp', 'The boards in camp would never hold a kart. Hop out here.', 5);
    }
    tmp.set(K.x, K.y + 0.5, K.z);
    if (W.collideBody(tmp, K.y + 0.05, 1.1, 0.82, 0.42)) bump(K, tmp.x, tmp.z, dt);
    // nose against something and still pushing: it rolls back and swings round to the open side by itself
    if (thr > 0 && !K.air && Math.abs(K.v) < 1.6 && !(K.out > 0)) K.jam = (K.jam || 0) + dt;
    else if (Math.abs(K.v) > 3) K.jam = 0;
    if (K.jam > 0.7) {
      K.jam = 0;
      K.out = 0.75;
      const q = K.x < 200 ? trail(K.x, K.z) : null,
        to = q
          ? along(q[3] + (Math.abs(wrap(K.h - along(q[3])[2])) < Math.PI / 2 ? 7 : -7))
          : built
            ? [1].map(() => {
                const a = where(K).a,
                  o = onLap(K.ls + (Math.abs(wrap(K.h - a)) < Math.PI / 2 ? 6 : -6), {});
                return [o.x, o.z];
              })[0]
            : [K.x, K.z];
      K.to = wrap(Math.atan2(to[0] - K.x, to[1] - K.z) - K.h);
    }
    if (K.out > 0) {
      K.out -= dt;
      K.v += (-4.2 - K.v) * damp(7, dt);
      const g = K.to * damp(3.4, dt);
      K.h += g;
      K.to -= g;
      K.a = K.h;
      if (K.out <= 0) K.v = 1.5;
    }
    const fell = settle(K, dt);
    if (fell) {
      // a hop of your own comes down soft on the spring, a real jump does not
      const soft = K.hopd && fell < 0.75;
      thud(Math.min(1, fell * (soft ? 0.45 : 1.2)));
      if (!soft) X.jolt(Math.min(0.6, fell));
      puff(K.x, K.y, K.z, soft ? 3 : 7);
      if (K.trick) {
        if (K.trick >= 0.85) {
          K.boost = Math.max(K.boost, soft ? 0.6 : 1.2);
          snd.charge(0.45);
          if (!soft) X.pay(V(K.x, K.y + 1.2, K.z), 2);
        }
        K.trick = 0;
      }
    }
    if (!K.air) K.hopd = false;
    if (K.trick) {
      K.trick = Math.min(1, K.trick + dt / 0.55);
    }
    spring(K, dt);
    knock(K, dt);
    pads(K);
    K.roll0 += ((K.dr ? -K.dr * 0.1 : -K.rv * 0.035) * bd().lean * f - K.roll0) * damp(6, dt);
    K.dist = (K.dist || 0) + K.v * dt;
    if (!K.air && K.v > 4) {
      K.pf = (K.pf || 0) + dt * (K.dr ? 26 : 5 + bs * 14);
      while (K.pf > 1) {
        K.pf -= 1;
        const e = Math.random() < 0.5 ? -1 : 1,
          s = Math.sin(K.h),
          c = Math.cos(K.h);
        puff(
          K.x - s * 0.8 + c * e * 0.7,
          K.y,
          K.z - c * 0.8 - s * e * 0.7,
          1,
          K.dr ? (K.ch > 2.1 ? 3 : K.ch > 1.25 ? 2 : K.ch > 0.55 ? 1 : 0) : 0,
          K.dr ? 0.8 : 0.6
        );
      }
    }
    me.p.set(K.x, K.y + 1.15, K.z);
    me.v.set((K.x - was.x) / Math.max(dt, 0.001), 0, (K.z - was.z) / Math.max(dt, 0.001));
    track += Math.abs(K.v) * dt;
  }
  function bump(K, x, z, dt) {
    const dx = x - K.x,
      dz = z - K.z,
      d = Math.hypot(dx, dz) || 1e-4,
      nx = dx / d,
      nz = dz / d,
      vx = Math.sin(K.a) * K.v,
      vz = Math.cos(K.a) * K.v,
      hit = -(vx * nx + vz * nz);
    K.x += nx * Math.min(d, 0.5);
    K.z += nz * Math.min(d, 0.5);
    if (hit > 0) {
      // it slides along, and only what ran straight into the wall is lost
      const tx = vx + nx * hit,
        tz = vz + nz * hit,
        v = Math.hypot(tx, tz),
        sg = Math.sign(K.v) || 1;
      if (v > 0.6) K.a += wrap(Math.atan2(tx * sg, tz * sg) - K.a) * 0.8;
      K.h += wrap(K.a - K.h) * (1 - Math.exp(-7 * dt));
      K.v = sg * Math.max(v * 0.985, 0);
      if (race && !race.over && !K.i && sg > 0) {
        const q = onLap(race.s + 6, {}),
          to = Math.atan2(q.x - K.x, q.z - K.z),
          w = wrap(to - K.h);
        if (Math.abs(w) < 2.4) {
          K.h += w * Math.min(1, dt * 9);
          K.a += wrap(K.h - K.a) * 0.6;
          K.v = Math.max(K.v, Math.min(6.5, Math.hypot(vx, vz) * 0.6));
        }
      }
      /* in a race it glances off and turns for the road */ if (hit > 4 && (K.cl || 0) < performance.now()) {
        K.cl = performance.now() + 350;
        snd.clunk(Math.min(1, hit / 12));
        X.jolt(Math.min(0.7, hit / 16));
        puff(K.x - nx * 0.7, K.y + 0.3, K.z - nz * 0.7, 5, 2, 0.6);
        K.dr = 0;
      }
    }
  }
  // ---- Nine-Bolt knows the lap by heart.
  const ahead = (s, d) => {
    const a = onLap(s, o1).a;
    return Math.abs(wrap(onLap(s + d, {}).a - a));
  };
  function rival(dt) {
    const r = race,
      K = B;
    if (K.lp) {
      loopRide(K, dt);
      spring(K, dt);
      if (!K.lp) {
        K.off = LOOP.d;
        r.b += 0.7;
      }
      return;
    }
    const x0 = K.x,
      z0 = K.z,
      cup = CUPS[Math.min(2, r.cup)],
      gap = r.s - r.b,
      turn = Math.max(ahead(r.b, 5), ahead(r.b + 5, 6)),
      want =
        Math.min(MAX * 1.02, 16.4 / (1 + turn * 0.62)) *
        cup[1] *
        (X.shy() ? 0.62 : 1) *
        cl(1 + gap * 0.007, 0.9, 1.1) *
        (1 + 0.3 * sm(K.boost / 0.4));
    K.v += ((r.wait > 0 || r.over ? 0 : want) - K.v) * damp(1.7, dt);
    r.b += K.v * dt;
    const p = onLap(r.b),
      toLoop = (((LOOP.s - r.b) % TR.L) + TR.L) % TR.L,
      lane = mix(
        -1.25 * (1 - sm((r.b - START) / 14)) + Math.sin(r.b * 0.045) * 0.55,
        -LOOP.d,
        toLoop < 24 ? sm(1 - (toLoop - 5) / 17) : 0
      );
    K.off += (lane - K.off) * damp(1.5, dt);
    let x = p.x + Math.cos(p.a) * K.off,
      z = p.z - Math.sin(p.a) * K.off;
    const dx = x - A.x,
      dz = z - A.z,
      d = Math.hypot(dx, dz);
    if (d < 1.5 && Math.abs(A.y - K.y) < 1) {
      const k = (1.5 - d) / Math.max(d, 0.1);
      K.off += (dx * Math.cos(p.a) - dz * Math.sin(p.a)) * k * 0.5;
      A.x -= dx * k * 0.5;
      A.z -= dz * k * 0.5;
      if ((r.hit || 0) < r.t) {
        r.hit = r.t + 0.7;
        snd.clunk(0.6);
        X.jolt(0.3);
      }
    }
    K.x = x;
    K.z = z;
    const look = onLap(r.b + 2.2).a;
    K.st += (cl(wrap(p.a - look) * 2.4, -1, 1) - K.st) * damp(6, dt);
    loopIn(K, x0, z0);
    if (K.lp) return;
    K.a = p.a;
    K.h += wrap(look + wrap(look - p.a) * 0.8 - K.h) * damp(6, dt);
    K.roll0 = -K.st * 0.07;
    if (settle(K, dt)) puff(K.x, K.y, K.z, 4);
    spring(K, dt);
    knock(K, dt);
    pads(K);
    K.dist = (K.dist || 0) + K.v * dt;
    if (K.v > 5 && !K.air && Math.random() < dt * 9)
      puff(K.x - Math.sin(K.h) * 0.9, K.y, K.z - Math.cos(K.h) * 0.9, 1, 0, 0.6);
  }
  function near(x, z, s0) {
    let best = 1e9,
      bi = 0;
    for (let k = -8; k <= 14; k++) {
      const s = s0 + k,
        p = onLap(s, o1),
        d = (p.x - x) ** 2 + (p.z - z) ** 2;
      if (d < best) {
        best = d;
        bi = s;
      }
    }
    return [bi, Math.sqrt(best)];
  }
  function begin() {
    if (!built) return;
    tank = 1;
    const p = onLap(START),
      K = A;
    Object.assign(K, {
      x: p.x + Math.cos(p.a) * 1.25,
      z: p.z - Math.sin(p.a) * 1.25,
      h: p.a,
      a: p.a,
      v: 0,
      dr: 0,
      ch: 0,
      boost: 0,
      air: 0,
      vy: 0,
      rv: 0,
      st: 0,
      trick: 0,
      lp: null,
      pitch: 0
    });
    B.lp = null;
    B.pitch = 0;
    K.y = gnd(K.x, W.heightAt(K.x, K.z), K.z);
    B.off = -1.25;
    B.v = 0;
    B.st = 0;
    B.boost = 0;
    const c = st().cup;
    race = { s: START, b: START, t: 0, wait: 3.4, n: 4, cup: c, over: 0, off: 0 };
    me.yaw = p.a + Math.PI;
    me.pitch = -0.2;
    lookK = 0;
    for (const t of tyres) {
      t.t = -1;
      t.p.copy(t.h);
      t.r.set(0, 0, 0);
    }
    tyres.dirty = true;
    X.snap();
    say(
      `${CUPS[Math.min(2, c)][0]}: two laps against Nine-Bolt. ${X.touch ? 'Hold Jump' : 'Hold Space'} in a bend to drift, let go for a push. ${X.touch ? 'Juice' : 'Shift'} for a squeeze of speed.`,
      5
    );
  }
  function runRace(dt) {
    const r = race;
    if (r.wait > 0) {
      r.wait -= dt;
      const n = Math.ceil(r.wait);
      if (n < r.n && n <= 3) {
        r.n = n;
        if (n > 0) {
          say(String(n), 1);
          snd.note(2, 0.1, 0.5);
        } else {
          say('Go!', 1);
          snd.chord([7, 9], 0.1, 0.02);
        }
      }
    } else if (!r.over) r.t += dt;
    rival(dt);
    if (r.over) {
      if ((r.over -= dt) <= 0) race = null;
      return;
    }
    const [s, d] = near(A.x, A.z, r.s);
    if (d < 11 && r.off < 9) {
      r.s = s;
      r.off = 0;
    } else if ((r.off += dt) > 2.5) {
      const p = onLap(r.s);
      Object.assign(A, { x: p.x, z: p.z, h: p.a, a: p.a, v: 3, dr: 0, air: 0 });
      A.y = gnd(p.x, W.heightAt(p.x, p.z), p.z);
      me.yaw = p.a + Math.PI;
      r.off = 0;
      X.snap();
      say('Back on the road.', 2);
    }
    const back = Math.abs(wrap(A.a - onLap(r.s, o1).a)) > 2 && A.v > 3;
    r.back = back ? (r.back || 0) + dt : 0;
    if (r.back > 1.2) {
      r.back = -3;
      say('Wrong way!', 1.5);
    }
    r.jam = A.v < 1.2 && r.wait <= 0 ? (r.jam || 0) + dt : 0;
    if (r.jam > 2) {
      r.jam = 0;
      r.off = 9;
    }
    const end = START + LAPS * TR.L;
    if (!r.lost && r.b >= end) {
      r.lost = 1;
    }
    if (r.s >= end) done();
  }
  function done() {
    const r = race,
      g = st(),
      t = +r.t.toFixed(1),
      won = !r.lost,
      c = CUPS[Math.min(2, r.cup)],
      best = !X.bent() && (!g.best || t < g.best);
    r.over = 2.6;
    if (best) g.best = t;
    if (won && !X.bent()) {
      const first = g.cup === r.cup && r.cup < 3;
      if (first) g.cup++;
      X.pay(V(A.x, A.y + 1.4, A.z), first ? c[2] : 15);
      snd.chord([0, 2, 4, 7, 9], 0.1, 0.09);
      say(
        `You won the ${c[0]}: ${t} s. ${first ? (g.cup < 3 ? `Next: the ${CUPS[g.cup][0]}. He has been holding back.` : 'All three cups. Nine-Bolt tips his hat, and his head comes off.') : 'Nine-Bolt wants another go.'}`,
        7
      );
    } else {
      snd.chord([5, 3, 0], 0.07, 0.14);
      say(
        won
          ? `${t} s. Not saved: speed was changed in the workshop.`
          : `Nine-Bolt was quicker. You took ${t} s.${best ? ' Still, your best yet.' : ''} Go again?`,
        6
      );
    }
    X.store();
    X.hud();
  }
  const end = () => {
    race = null;
    A.lp = B.lp = null;
    A.pitch = B.pitch = 0;
    if (built) {
      const p = onLap(START);
      B.x = p.x - Math.cos(p.a) * 1.25;
      B.z = p.z + Math.sin(p.a) * 1.25;
      B.h = B.a = p.a;
      B.v = 0;
      B.y = gnd(B.x, W.heightAt(B.x, B.z), B.z);
    }
  };
  // a parked one is the same kart underneath: yours goes to where this one stood and takes its paint
  function borrow(i) {
    const q = SPOTS[i];
    lent = i;
    Object.assign(A, { x: q.x, z: q.z, h: q.a, a: q.a, v: 0, pitch: 0, roll: 0, lp: null, air: 0, dr: 0 });
    A.y = gnd(q.x, W.heightAt(q.x, q.z), q.z);
    last = null;
    q.out = true;
    q.g.visible = false;
    refit();
    enter();
  }
  function enter() {
    onIt = true;
    sipKey = true;
    tank = Math.max(tank, 0.67);
    A.v = 0;
    A.st = 0;
    A.dr = 0;
    hopKey = true;
    kids.hop.mode = 'ground';
    snd.clunk(0.5);
    snd.chord([0, 3, 7], 0.05, 0.05);
    me.v.set(0, 0, 0);
    const g = st();
    if (!g.rode) {
      g.rode = 1;
      X.store();
    }
    lookK = 0;
    say(
      X.touch
        ? 'Left thumb drives. Jump hops; hold it in a bend to drift. Juice gives a squeeze of speed.'
        : 'W drives, A and D steer, S brakes. Space hops; hold it in a bend to drift. Shift squeezes the juice. E to get out.',
      7
    );
    me.face0 = 0;
    X.turnTo(A.h + Math.PI);
  }
  function leave() {
    if (!onIt) return;
    onIt = false;
    if (race) end();
    A.v = 0;
    A.dr = 0;
    const s = Math.sin(A.h),
      c = Math.cos(A.h);
    let to = null;
    for (const e of [1, -1]) {
      tmp.set(A.x + c * e * 1.5, A.y + 1, A.z - s * e * 1.5);
      const q = tmp.clone();
      if (!W.collideBody(tmp, A.y + 0.1, 1.4, 0.35)) {
        to = q;
        break;
      }
    }
    to ||= V(A.x - s * 2, A.y + 1, A.z - c * 2);
    me.p.copy(to);
    me.p.y = W.below(to.x, A.y + 1, to.z).y + kids.floor;
    me.v.set(0, 0, 0);
    kids.face = A.h;
    snd.step('wood', 0.6);
  }
  // ---- the noise it makes
  let refT = 0,
    lpK = 0,
    eng = null;
  const hum = k => {
    const t = snd.tap;
    if (!t || !t.A) return;
    if (!eng) {
      if (k <= 0) return;
      const A0 = t.A,
        g = A0.createGain(),
        f = A0.createBiquadFilter();
      g.gain.value = 0;
      f.type = 'lowpass';
      f.frequency.value = 500;
      f.connect(g).connect(t.out);
      const os = [
        ['sawtooth', 1, 0.5],
        ['square', 0.5, 0.32],
        ['triangle', 2.02, 0.25]
      ].map(([ty, m, v]) => {
        const o = A0.createOscillator(),
          q = A0.createGain();
        o.type = ty;
        o.frequency.value = 50 * m;
        q.gain.value = v;
        o.connect(q).connect(f);
        o.start();
        return [o, m];
      });
      const n = A0.createBuffer(1, A0.sampleRate, A0.sampleRate),
        d = n.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
      const s = A0.createBufferSource(),
        sf = A0.createBiquadFilter(),
        sg = A0.createGain();
      s.buffer = n;
      s.loop = true;
      sf.type = 'bandpass';
      sf.frequency.value = 900;
      sf.Q.value = 1.4;
      sg.gain.value = 0;
      s.connect(sf).connect(sg).connect(t.out);
      s.start();
      eng = { g, f, os, sg };
    }
    const at = t.A.currentTime,
      v = Math.abs(A.v),
      rev = (42 + v * 5.4 + (A.boost > 0 ? 16 : 0) + (A.air ? 18 : 0)) * bd().rev;
    eng.g.gain.setTargetAtTime(k * (0.05 + v * 0.0022), at, 0.08);
    eng.f.frequency.setTargetAtTime(320 + v * 55 + (A.boost > 0 ? 500 : 0), at, 0.08);
    for (const [o, m] of eng.os) o.frequency.setTargetAtTime(rev * m, at, 0.07);
    eng.sg.gain.setTargetAtTime(k * (A.dr && !A.air ? 0.05 : 0), at, 0.06);
  };
  // ---- the parked ones are only put together when you come near, and are back in their place once you are out of sight
  const POST = b => {
    b.mt = 2;
    b.cyl(0.085, 0.12, 2.5, '#6d5239', 0, 1.25, 0, [0, 0, -0.02], { seg: 12, sway: 0.02 });
    board(b, [-0.62, 2.02, 0.1], [0.66, 2.06, 0.1], 0.44, 0.05, WOODS[2]);
    b.mt = 7;
    for (const f of [0, Math.PI])
      on(b, [0, 0, 0.1], f, () =>
        scrap(b, 'KART', -0.5, 1.89, 0.3, { z: 0.045, step: 1, seed: 4, cols: ['#fff0d2', '#f6c33c', '#ffd9a0'] })
      );
    b.mt = 4;
    b.tube(
      [
        [0, 2.4, 0],
        [-0.5, 2.62, 0.02],
        [-0.92, 2.5, 0.03]
      ],
      0.022,
      0.017,
      '#4c4744',
      { seg: 7 }
    );
    stormLamp(b, -0.95, 2.47, 0.03, 1.1);
    b.mt = 3;
    for (let k = 0; k < 7; k++)
      b.blob(0.12 + 0.05 * b.R(), '#7d786f', Math.cos(k * 0.9) * 0.25, 0.04, Math.sin(k * 0.9) * 0.25, [1, 0.7, 1]);
  };
  let postM = null;
  function parked() {
    for (const q of SPOTS) {
      const d = Math.hypot(me.p.x - q.x, me.p.z - q.z);
      if (!q.g) {
        if (d > 62) continue;
        q.y = gnd(q.x, W.heightAt(q.x, q.z), q.z);
        const g = (q.g = new THREE.Group());
        g.add(hull(q.id));
        A.wh.forEach((w, j) => {
          const m = new THREE.Mesh(std[j].geometry, W.lit);
          m.castShadow = true;
          m.userData.always = m.userData.casts = true;
          m.position.set(B.wh[j].w.position.x, B.wh[j].R, B.wh[j].w.position.z);
          m.rotation.y = j < 2 ? 0.2 * q.side : 0;
          g.add(m);
        });
        const w = steering.clone();
        w.position.set(0, 0.8, 0.25);
        w.rotation.set(-1.05, 0, 0.25 * q.side);
        g.add(w);
        g.position.set(q.x, q.y, q.z);
        g.rotation.y = q.a;
        scene.add(g);
        const y = W.heightAt(q.px, q.pz) - 0.05;
        q.post = postM ? new THREE.Mesh(postM.geometry, W.lit) : (postM = make(POST, 7090));
        q.post.castShadow = true;
        q.post.position.set(q.px, y, q.pz);
        q.post.rotation.y = q.pa + Math.PI * (q.side > 0 ? 1 : 0);
        q.post.updateMatrixWorld();
        q.lamp = V(-0.95, 2.34, 0.03).applyMatrix4(q.post.matrixWorld);
        scene.add(q.post);
        W.addCol([{ t: 0, x: q.px, z: q.pz, r: 0.16, a: y, b: y + 2.4, y0: -99, y1: -99 }]);
      }
      if (q.out && d > 48 && Math.hypot(A.x - q.x, A.z - q.z) > 6) q.out = false;
    }
  }
  const coil_ = make(b => {
    // a mattress spring with a plank for a foot; one high, and squeezed as it goes
    b.mt = 4;
    const P = [];
    for (let i = 0; i <= 54; i++) {
      const u = i / 54,
        r = 0.2 - 0.05 * Math.sin(u * Math.PI);
      P.push([Math.cos(u * 5.5 * TAU) * r, -u, Math.sin(u * 5.5 * TAU) * r]);
    }
    b.tube(P, 0.022, 0.022, '#c3b9a6', { seg: 7, per: 1 });
    b.mt = 2;
    b.cyl(0.24, 0.25, 0.05, WOODS[1], 0, -1, 0, [0, 0, 0], { seg: 18 });
  }, 7091);
  coil_.position.set(0, 0.34, 0);
  coil_.visible = false;
  A.root.add(coil_);
  const api = {
    hide: 0,
    get look() {
      return worn;
    },
    refit,
    fresh() {
      lent = -1;
      refit();
      puff(A.x, A.y + 0.4, A.z, 10, 1, 1.2);
    },
    put(x, z, a) {
      if (race) end();
      Object.assign(A, { x, z, h: a, a, v: 0, pitch: 0, roll: 0, lp: null });
      A.y = gnd(x, W.heightAt(x, z), z);
      last = HOMES[1];
    },
    copy(id) {
      const g = new THREE.Group();
      g.add(hull(id));
      return g;
    },
    // the four bars, for the kart as it stands or with something else under it
    bars(id) {
      const mine = id === undefined;
      return figures(
        mine ? want() : id,
        LOOKS[mine ? want() : id] || {},
        mine ? Object.values(fitted(G(), X.part)) : []
      ).bars;
    },
    get fit() {
      return fit;
    },
    get figs() {
      return F;
    },
    A,
    B,
    TR,
    onLap,
    START,
    get on() {
      return onIt;
    },
    get race() {
      return race;
    },
    get built() {
      return built;
    },
    get tyres() {
      return tyres;
    },
    begin,
    enter,
    leave,
    end,
    drive,
    state: st,
    // all of it at once, for whoever cannot wait
    road() {
      laying ||= road();
      while (!laying.next().done);
      laying = null;
    },
    // where the walls of the world pushed you, the kart goes too
    sync(dt) {
      if (A.lp) return;
      const dx = me.p.x - A.x,
        dz = me.p.z - A.z;
      if (dx * dx + dz * dz > 1e-6) bump(A, me.p.x, me.p.z, dt);
      me.p.x = A.x;
      me.p.z = A.z;
    },
    get far() {
      return sit + lpK * 1.6;
    },
    get clock() {
      if (!race) return null;
      const r = race,
        lap = cl(Math.floor((r.s - START) / TR.L) + 1, 1, LAPS);
      return r.wait > 0
        ? CUPS[Math.min(2, r.cup)][0]
        : `Lap ${lap} of ${LAPS}, ${r.lost || r.b > r.s ? '2nd' : '1st'}: ${r.t.toFixed(1)} s`;
    },
    action() {
      if (race) return race.wait > 0 || race.over ? null : { x: leave, say: 'Give up', p: me.p };
      if (built && Math.hypot(A.x - HOMES[1].x, A.z - HOMES[1].z) < 7 && Math.abs(A.v) < 6)
        return { x: begin, say: `Race Nine-Bolt: ${CUPS[Math.min(2, st().cup)][0]}`, p: me.p };
      return Math.abs(A.v) < 5 ? { x: leave, say: 'Get out', p: me.p } : null;
    },
    spots: SPOTS,
    // how full the jug is, and whether you just squeezed an empty one
    get juice() {
      return tank;
    },
    get dry() {
      return dry;
    },
    see(see) {
      if (!race && !api.hide)
        SPOTS.forEach((q, i) => {
          if (q.g && !q.out && Math.hypot(me.p.x - q.x, me.p.z - q.z) < 4) {
            const at = V(q.x, q.y + 0.8, q.z);
            see(at, 3.4, 0, { x: () => borrow(i), say: `Drive ${LOAN[q.id].n.replace(/^The /, 'the ')}`, p: at });
          }
        });
      const d = Math.hypot(me.p.x - A.x, me.p.z - A.z);
      if (d < 4 && !api.hide)
        see(tmp.set(A.x, A.y + 0.8, A.z).clone(), 3.4, 0, {
          x: enter,
          say: `Drive ${worn === 'plain' ? 'the juice kart' : lk().n.replace(/^The /, 'the ')}`,
          p: V(A.x, A.y + 0.8, A.z)
        });
      if (built && !race && d > 9 && Math.hypot(me.p.x - B.x, me.p.z - B.z) < 4)
        see(V(B.x, B.y + 1, B.z), 3.2, 1, {
          x: () =>
            say('Nine-Bolt taps his drum and points at your kart. Bring the kart to the line and he will race you.', 5),
          say: 'Talk to Nine-Bolt',
          p: V(B.x, B.y + 1, B.z)
        });
    },
    tick(dt, go) {
      if ((refT -= dt) <= 0) {
        refT = 0.5;
        refit();
      }
      {
        const open = A.air > 0.12 && !A.lp && rig('brolly') ? 1 : 0;
        lidK += (open - lidK) * damp(open ? 9 : 5, dt);
        if (bought.brolly) {
          const t = bought.brolly.lid,
            k = lidK * (1 + 0.12 * Math.sin(lidK * Math.PI));
          t.scale.set(0.07 + 0.93 * k, 1.9 - 0.9 * k, 0.07 + 0.93 * k);
        }
      }
      if (bought.kite) {
        const t = performance.now() / 1000,
          v = sm(Math.abs(A.v) / 14);
        bought.kite.fly.rotation.set(
          -0.34 * v + 0.07 * Math.sin(t * 1.3),
          -A.st * 0.45 * v + 0.16 * Math.sin(t * 0.8),
          A.st * 0.3 * v + 0.1 * Math.sin(t * 1.9 + 1)
        );
      }
      if (bought.mills)
        bought.mills.spin.forEach((m, i) => (m.rotation.z += dt * (i ? -1 : 1) * (1.2 + Math.abs(A.v) * 1.5)));
      if (!built && !laying && rip.turn()) laying = road();
      if (laying) {
        const t = performance.now();
        while (laying && performance.now() - t < (rip.rush ? 400 : 5)) if (laying.next().done) laying = null;
      }
      sit += ((onIt ? 1 : 0) - sit) * damp(5, dt);
      dry = Math.max(0, dry - dt * 2.5);
      parked();
      for (const p of plates) {
        p.t0 = Math.max(0, (p.t0 || 0) - dt);
        p.t1 = Math.max(0, (p.t1 || 0) - dt);
      }
      if (onIt) {
        if (race && go) runRace(dt);
        lookK += (1 - lookK) * damp(2, dt);
      } else {
        if (Math.abs(A.v) > 0.01) A.v = 0;
        spring(A, dt); // it waits wherever you will want it next
        if (go) {
          const d = Math.hypot(me.p.x - A.x, me.p.z - A.z);
          if (d > 52) {
            let h = HOMES[0];
            if (built && me.p.x > 140) h = HOMES[1];
            if (h !== last && Math.hypot(me.p.x - h.x, me.p.z - h.z) > 30) {
              last = h;
              lent = -1;
              Object.assign(A, { x: h.x, z: h.z, h: h.a, a: h.a, v: 0, pitch: 0, roll: 0 });
              A.y = gnd(A.x, W.heightAt(A.x, A.z), A.z);
            } else if (h !== last) last = null;
          } else last = null;
        }
        settle(A, dt);
      }
      hum(onIt ? 1 : 0);
      if (!race && built) spring(B, dt);
      for (const d of dust)
        if (d.t < 1) {
          d.t = Math.min(1, d.t + dt / (d.c ? 0.45 : 0.9));
          d.p.addScaledVector(d.v, dt);
          d.v.multiplyScalar(Math.exp(-2.4 * dt));
        }
      if (built) {
        const walk = !onIt && kids.on && Math.hypot(me.v.x, me.v.z) > 2.6;
        let any = false;
        for (const t of tyres) {
          if (t.t < 0) {
            if (walk && Math.hypot(t.p.x - me.p.x, t.p.z - me.p.z) < 0.85 && Math.abs(t.p.y - me.p.y + 0.6) < 1.2) {
              t.t = 0;
              const a = Math.atan2(me.v.x, me.v.z) + (Math.random() - 0.5) * 0.8;
              t.v.set(Math.sin(a) * 4, 2.5, Math.cos(a) * 4);
              t.w.set(3, 1, 4);
              thud(0.4);
            }
            continue;
          }
          any = true;
          t.t += dt;
          t.v.y -= 15 * dt;
          t.p.addScaledVector(t.v, dt);
          t.r.addScaledVector(t.w, dt);
          const g = W.heightAt(t.p.x, t.p.z) + 0.12;
          if (t.p.y < g) {
            t.p.y = g;
            if (t.v.y < -2.5) {
              t.v.y *= -0.42;
              thud(Math.min(0.25, 3 / (1 + tmp.copy(t.p).distanceTo(me.p))));
            } else t.v.y = 0;
            const k = Math.exp(-2.2 * dt);
            t.v.x *= k;
            t.v.z *= k;
            t.w.multiplyScalar(k);
            t.r.x += (Math.round(t.r.x / Math.PI) * Math.PI - t.r.x) * damp(4, dt);
            t.r.z += (Math.round(t.r.z / Math.PI) * Math.PI - t.r.z) * damp(4, dt);
          }
          if (t.t > 11) {
            t.t = -1;
            t.p.copy(t.h);
            t.v.set(0, 0, 0);
            t.r.set(0, 0, 0);
            t.new = 0;
          }
        }
        if (any || tyres.dirty) {
          tyres.dirty = any;
          tyres.forEach((t, i) => {
            const k = t.t < 0 ? 1 : 1 - sm((t.t - 10) / 1);
            q1.setFromEuler(e1.set(t.r.x, t.r.y, t.r.z));
            tyM.setMatrixAt(i, new THREE.Matrix4().compose(t.p, q1, V(k, k, k).addScalar(0.001)));
          });
          tyM.instanceMatrix.needsUpdate = true;
        }
      }
    },
    // where the one who drives sits
    seat(out) {
      A.body.updateWorldMatrix(true, false);
      out.p.fromArray(bd().seat).applyMatrix4(A.body.matrixWorld);
      A.body.getWorldQuaternion(out.q);
      out.st = A.st;
      return out;
    },
    view(dt) {
      lpK += ((A.lp ? 1 : 0) - lpK) * damp(A.lp ? 4 : 2.4, dt);
      const a = A.h + wrap(A.a - A.h) * 0.45 + Math.PI + lpK * 0.8;
      return [me.yaw + wrap(a - me.yaw) * damp(3.4, dt) * lookK, lookK];
    },
    get rush() {
      return onIt ? cl((Math.abs(A.v) - 8) / 9) * 0.55 + sm(A.boost / 0.5) * 0.45 : 0;
    },
    show(eye) {
      for (const q of SPOTS)
        if (q.g) {
          const d = (q.x - eye.x) ** 2 + (q.z - eye.z) ** 2;
          q.g.visible = !q.out && d < 6400;
          q.post.visible = d < 8100;
        }
      for (const c of chunks) {
        if (!c.reach) {
          c.geometry.computeBoundingSphere();
          c.reach = c.geometry.boundingSphere.radius;
          if (c.material === W.lit) c.material = rip.fading(c.far);
        }
        c.visible = built && Math.hypot(c.cx - eye.x, c.cz - eye.z) < c.far + c.reach;
      }
      for (const K of [A, B]) {
        const vis = (K === A ? !api.hide : built) && Math.hypot(K.x - eye.x, K.z - eye.z) < 110;
        ((K.root.visible = vis && (K.sh.visible = true)), (K.sh.visible = vis && !K.lp));
        if (!vis) continue;
        K.root.position.set(K.x, K.y, K.z);
        K.root.rotation.set(K.pitch, K.h, K.roll, 'YXZ');
        const tr = K.trick ? sm(K.trick) * TAU : 0,
          shk = K === A && bd().shake ? 1 + Math.min(3, Math.abs(K.v) * 0.25) : 1,
          id = Math.sin(performance.now() * 0.045) * (K === A && !onIt ? 0 : 0.004 * shk);
        K.body.position.y = 0.02 + K.sq + id;
        K.body.rotation.set(-K.sq * 0.3, tr, K.roll0, 'YXZ');
        K.wh.forEach((w, j) => {
          w.m.rotation.x = (K.dist || 0) / w.R;
          w.w.rotation.y = j < 2 ? -K.st * 0.48 : 0;
          w.w.position.y = w.R + 0.055;
        });
        K.sw.rotation.z = K.st * 1.5;
        const g = gnd(K.x, K.y + 0.2, K.z);
        K.sh.position.set(K.x, g + 0.05, K.z);
        K.sh.rotation.set(0, K.h, 0);
        K.sh.material.uniforms.k.value = 0.7 * Math.exp(-(K.y - g) * 0.6);
        if (K === A) {
          // the foot stays on the ground as long as the spring is long enough
          coil_.visible = coilK > 0.03;
          coil_.scale.set(1, Math.max(0.1, coilK * Math.min(0.95, 0.3 + K.y - g)), 1);
        }
      }
    },
    draw(dot, T, eye) {
      for (const K of [A, B])
        if (K.root.visible) {
          const s = Math.sin(K.h),
            c = Math.cos(K.h),
            on = K === B || onIt ? 1 : 0.55,
            D = bodyOf(K === A ? worn : 0),
            [lx0, ly, lz0] = D.lamp,
            [tx, ty, tz] = D.tail,
            [jx, jy, jz] = D.jug,
            fire = (K === B ? FIRE.nine : D.fire || FIRE[worn]) || FIRE.plain;
          for (const e of [-1, 1]) {
            dot(
              { x: K.x + s * lz0 + c * e * lx0, y: K.y + ly, z: K.z + c * lz0 - s * e * lx0 },
              1.5,
              1,
              0.82,
              0.46,
              0.42 * on
            );
            dot(
              { x: K.x + s * tz + c * e * tx, y: K.y + ty, z: K.z + c * tz - s * e * tx },
              0.8,
              1,
              0.22,
              0.1,
              0.4 * on
            );
          }
          // soap goes everywhere
          if (D.suds)
            for (let i = 0; i < 9; i++) {
              const u = (T * (0.16 + (i % 3) * 0.05) + i * 0.37) % 1,
                lx = Math.sin(i * 2.4) * 0.42 + Math.sin(T * 1.7 + i) * 0.1 * u,
                lz = Math.cos(i * 2.4) * 0.6 - u * Math.abs(K.v) * 0.16;
              dot(
                { x: K.x + c * lx + s * lz, y: K.y + 0.95 + u * (1.3 + (i % 4) * 0.2), z: K.z - s * lx + c * lz },
                0.1 + 0.05 * (i % 3),
                0.82,
                0.95,
                1,
                0.75 * Math.sin(Math.PI * Math.sqrt(u))
              );
            }
          if (K.boost > 0)
            for (let i = 0; i < 6; i++) {
              const u = (T * 5 + i / 6) % 1,
                e = ((i % 4) - 1.5) * 0.22;
              dot(
                {
                  x: K.x + s * (jz - 0.4 - u * 1.3) + c * (e + jx),
                  y: K.y + jy + 0.35 + u * 0.25,
                  z: K.z + c * (jz - 0.4 - u * 1.3) - s * (e + jx)
                },
                0.55 * (1 - u) + 0.2,
                ...fire,
                (1 - u) * sm(K.boost / 0.3)
              );
              for (let i = 0; i < 4; i++) {
                const u = (T * (onIt || K.i ? 1.1 + Math.abs(K.v) * 0.09 : 0.35) + i * 0.27) % 1,
                  a = i * 2.4,
                  r = 0.25;
                const lx = jx + Math.cos(a) * r,
                  lz = jz - Math.abs(Math.sin(a)) * r;
                dot(
                  { x: K.x + c * lx + s * lz, y: K.y + jy + u * 0.4, z: K.z - s * lx + c * lz },
                  0.16,
                  ...fire.map(v => 0.5 + v * 0.5),
                  0.8 * Math.sin(Math.PI * u)
                );
              }
            }
        }
      for (const q of SPOTS)
        if (q.post && q.post.visible)
          dot(q.lamp, 2, 1, 0.7, 0.32, 0.5 + 0.07 * Math.sin(T * 6 + q.x) * Math.sin(T * 2.1));
      for (const p of lampsAt) dot(p, 2.3, 1, 0.7, 0.32, 0.5 + 0.08 * Math.sin(T * 7 + p.x) * Math.sin(T * 2.3));
      const C = [
        [0.62, 0.5, 0.38],
        [1, 0.62, 0.16],
        [0.62, 1, 0.28],
        [0.85, 0.4, 1]
      ];
      for (const d of dust)
        if (d.t < 1) {
          const k = d.c ? 1 - sm(d.t) : Math.sin(Math.PI * Math.sqrt(d.t)) * 0.2,
            q = C[d.c];
          dot(d.p, d.c ? 0.34 * d.s : (0.5 + d.t * 1.7) * d.s, ...q, k);
        }
      if (built)
        for (const p of plates)
          dot(tmp.set(p.x, p.y + 0.3, p.z), 2.1, 1, 0.66, 0.24, 0.2 + 0.12 * Math.sin(T * 4 + p.x));
    },
    map(x, P) {
      x.strokeStyle = '#ffcf7a';
      x.lineWidth = 3;
      x.setLineDash([7, 6]);
      x.beginPath();
      TR.P.forEach((p, i) => {
        const [a, b] = P(p);
        i ? x.lineTo(a, b) : x.moveTo(a, b);
      });
      x.closePath();
      x.stroke();
      x.setLineDash([]);
    },
    get at() {
      return tmp.set(A.x, A.y, A.z).clone();
    }
  };
  return api;
}
