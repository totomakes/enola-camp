// What there is to do in Ripio: six numbered barrels that only burn in order, a radio tower that answers when they do, a crane that takes you for scrap, and everything people left lying about.
import * as THREE from 'three';
import { BULBS, WIRES, TINT, LANES, SQUARES, HW } from './streets.js';
import { Build } from './models.js';
import { makeClimb } from './climb.js';
import { flame, flameMat } from './fire.js';
import { Ring, Turned, small as weak } from './look.js';
import { on, made, rope } from './kit.js';
import { word, tower4, legs } from './yard.js';
import { at as place, floor as boards, lash } from './trim.js';
import { scrap } from './letters.js';
import { car, tyre } from './cars.js';
import { BELT, makeJunkLift } from './junklift.js';
import { RIP, SIDE, PATH, at, along, Y as MAP } from './ripiomap.js';
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z),
  cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)),
  sm = t => {
    t = cl(t);
    return t * t * (3 - 2 * t);
  },
  damp = (k, dt) => 1 - Math.exp(-k * dt),
  TAU = Math.PI * 2;
export const BARRELS = [
    [12.3, 31.6],
    [25, 14],
    [15.81, 22.46],
    [32, 8],
    [14.55, 6.1],
    [24, 25]
  ],
  COST = [8, 8, 9, 9, 10, 10, 25],
  TOWER = [14, 14],
  CRANE = [18.2, 28.6];
const SAY = [
  "Rust holds heat better than you'd think.",
  'Smells like oil and old radios.',
  'The yard kids warmed their hands here every night.',
  'Number four. Somebody painted it twice so nobody could argue.',
  'Even the crows came closer.',
  'The last number on the lot. The tinkerers counted right.'
];
// id, title, lines, who it came from, what it sits by: [kind, cell] or a place along the path [metres, side]
export const LORE = [
  ['fork', 'The fork', ['One arm says RIPIO. One says Enola. The third arm got lost.'], 'On the trail', [9, 1]],
  [
    'steps',
    'The step counter',
    [
      'Kids counted their steps out loud between camps so nobody got lost in the dark.',
      'This is where the counting started.'
    ],
    'On the trail',
    [31, -1]
  ],
  ['smile', 'The smile', ['People leave bottle caps here. The cube keeps smiling.'], 'On the trail', [52, 1]],
  [
    'trap',
    'The Cap-Trap Vending Machine',
    [
      'Humming, and full of things that look like snacks. Stones, sticks, mushrooms.',
      'Hooded Kid rigged it to trick rival kidz out of their caps. Cesar stocked the berries.'
    ],
    'Remembered by Hooded Kid and Cesar',
    [73, -1]
  ],
  [
    'ring',
    'The cold ring',
    ['A fire went out here before anybody named it. The stones still keep its shape.'],
    'On the trail',
    [95, 1]
  ],
  [
    'bus',
    'The bus stop',
    ['The tinkerers waited here for a bus that never ran, and left what they were carrying.'],
    'On the trail',
    [118, -1]
  ],
  [
    'table',
    'The Round Table',
    [
      'A salvaged table with no chair at the head. Three or five seats, never an even number.',
      'Grey called the first meeting. Nobody sat higher than anyone else.'
    ],
    'Remembered by adapharaoh, Hoovinsky and sampo',
    ['cable-spool', 13, 30]
  ],
  [
    'lot',
    'The Used Car Lot',
    [
      'Cars nobody needed anymore. The tinkerers sold them anyway.',
      'Jada swore the miles were real. They weren\u2019t. Benji kept the ones that couldn\u2019t be saved.'
    ],
    'Remembered by jada1437 and BenjiiiiiBerlin',
    ['spot', 205.4, -95.6]
  ],
  [
    'stack',
    'Three cars high',
    ['Someone sleeps in the middle one. The top one is for the rain.'],
    'Fort Gotten, RIPIO',
    ['car-pile-3', 15, 24]
  ],
  [
    'mango',
    'The mango juice stand',
    ['k_d_r sold cold mango juice here, paid for in bottle caps.', 'In all that rust, it smelled like summer.'],
    'Remembered by k_d_r',
    ['food-stand', 28, 29]
  ],
  [
    'fm',
    'Burukat FM',
    [
      'A tiny station, humming songs out into the trees. It started as a hat.',
      'On quiet nights the music still finds the forest. Nobody knows who picks the songs.'
    ],
    'Remembered by jada1437, Tink and sampo',
    ['radio-hut', 28, 10]
  ],
  [
    'block',
    'The block',
    ['They built it one box at a time. Each box is somebody. You can tell who by the laundry.'],
    'Written by Sampo',
    ['stacked-containers', 6.5, 28.7]
  ],
  [
    'tires',
    'The tire hill',
    ['Count the tires and you lose. Nobody has finished.'],
    'Fort Gotten, RIPIO',
    ['tire-stack', 29, 21]
  ],
  [
    'teal',
    'The teal car',
    [
      'Someone wrote their names all over this little car. Big letters, so nobody would forget.',
      'It stopped going places a long time ago. The names are still here.'
    ],
    'Camp Ripio',
    ['car-hatch-teal', 18, 16]
  ],
  [
    'paint',
    'The day painting',
    ['RIPIO by day, hung in the car-lot office. Somebody wanted to remember the sun on the rust.'],
    'Camp Ripio',
    ['office-trailer', 10, 16]
  ],
  [
    'pages',
    'The page of hiding places',
    [
      'One of the many pages found and collected by kidz. Every page holds two drawings in ink.',
      'They might all come out of the same sketchbook.'
    ],
    'Camp Ripio',
    ['workshop-open', 5, 30]
  ],
  [
    'machines',
    'The page of machines',
    [
      'One of the many pages found and collected by kidz. This one is all wheels and no instructions.',
      'Somebody built from it anyway.'
    ],
    'Camp Ripio',
    ['spot', 224.1, -43.4]
  ],
  [
    'gate',
    'The gate',
    ['Every team met at the gate at seven, to share ideas instead of racing.'],
    'On the way to Camp Ripio',
    ['spot', 203.4, -49.6]
  ],
  [
    'crane',
    'The crane',
    ['It doesn\u2019t lift anything now. They climb it to watch the road.'],
    'Camp Ripio',
    ['spot', 244, -25.2]
  ],
  [
    'chairs',
    'Two chairs',
    ['One was always taken first. Nobody ever said which one was the good one.'],
    'On the deck of the big house',
    ['deck']
  ],
  [
    'wash',
    'The washing line',
    ['Six things on it, and not one of them fits the same kid.'],
    'Camp Ripio',
    ['spot', 262.8, -46.8]
  ],
  // what you dream depends on whose bed it is
  [
    'd0',
    'Astro\u2019s beast',
    [
      'You dream of something drawn in a journal, a long way from here.',
      'It is said his massive collection lies hidden somewhere, forever lost.'
    ],
    'Dreamt in the big house',
    ['bed', 0]
  ],
  [
    'd1',
    'Warm hands',
    ['The yard kids warmed their hands here every night.', 'Rust holds heat better than you\u2019d think.'],
    'Dreamt under the quilts',
    ['bed', 1]
  ],
  [
    'd2',
    'The firefly pond',
    ['Fireflies gather where still water holds the sky. There are always a few here.'],
    'Dreamt under a parachute',
    ['bed', 2]
  ],
  [
    'd3',
    'Parked',
    ['Somebody drove out toward the junkyard and left the keys in it.'],
    'Dreamt next to a bear',
    ['bed', 3]
  ],
  [
    'd4',
    'The cold stretch',
    ['Halfway between two fires, nothing remembers being warm.'],
    'Dreamt in a hammock',
    ['bed', 4]
  ],
  [
    'd5',
    'The crows',
    ['Smells like oil and old radios.', 'Even the crows came closer.'],
    'Dreamt behind the catwalk',
    ['bed', 5]
  ],
  [
    'd6',
    'The other towers',
    ['The junkyard tower answers. More of them out there.'],
    'Dreamt in the far tent',
    ['bed', 6]
  ],
  [
    'd7',
    'Number four',
    [
      'Number four. Somebody painted it twice so nobody could argue.',
      'The last number on the lot. The tinkerers counted right.'
    ],
    'Dreamt by the back fence',
    ['bed', 7]
  ]
];
const DEAD = [
  ['street-lamp', 22, 28, 1.35, 6.3, 0],
  ['walk-lamp', 24.5, 21, 0, 4.9, 0],
  ['tv-heap', 28.5, 20.5, 0, 1.3, 0.6],
  ['car-sedan-pink', 19, 10, 2.3, 0.75, 0]
];
const GLOWS = [
  ['workshop-open', 1, 2.4],
  ['food-stand', 0.7, 2.2],
  ['radio-hut', 1.8, 2.2],
  ['junk-store', 2.6, 2.1],
  ['garage', 3, 2.4],
  ['canopy-crates', 0, 2.1]
];
const WIREC = new THREE.Color(),
  WARM = new THREE.Color('#ffae4d'),
  FIREC = new THREE.Color('#ff8a33'),
  REDC = new THREE.Color('#ff3a26'),
  COOL = new THREE.Color('#ffe2b0');

// ---- the crane course. Angles turn round the mast; two arms, one magnet on each
const R = 11,
  A0 = 0.84,
  A1 = -0.37,
  HOLD = 1.5,
  GO = 2.9,
  CYC = 2 * (HOLD + GO),
  S = (k, x, y, z, hx, hz, o = {}) => ({ k, x, y, z, hx, hz, ...o });
const swing = T => {
  const q = ((T % CYC) + CYC) % CYC;
  return q < HOLD ? 0 : q < HOLD + GO ? sm((q - HOLD) / GO) : q < 2 * HOLD + GO ? 1 : 1 - sm((q - 2 * HOLD - GO) / GO);
};
const press = (lo, hi, ph) => T => {
  const q = ((T + ph) / 3.6) % 1,
    e = q < 0.28 ? sm(q / 0.28) : q < 0.7 ? 1 : q < 0.76 ? 1 - ((q - 0.7) / 0.06) ** 2 : 0;
  return lo + (hi - lo) * e;
};
const pa = press(2.5, 4.1, 0),
  pb = press(3.5, 5.3, 1.5);
export const COURSE = [
  S('deck', -10, 0.55, 9.4, 1.3, 1.1),
  S('deck', -7.4, 1.35, 9.1, 0.8, 0.8),
  S('deck', -4.9, 2.2, 8.6, 0.85, 0.85),
  S('deck', -1.8, 2.9, 8.6, 1.35, 1.2, { cp: 1, say: 'Two presses. Ride one up before it slams.' }),
  S('press', 1.5, 2.5, 8.7, 1, 1, { at: T => [1.5, pa(T), 8.7, 0, 1, 1] }),
  S('press', 4.4, 3.5, 8.8, 1, 1, { at: T => [4.4, pb(T), 8.8, 0, 1, 1] }),
  S('deck', 7.5, 5.5, 8.1, 1.45, 1.35, {
    cp: 1,
    say: 'Jump when the magnet is over you. Your pockets are full of caps.'
  }),
  S('deck', Math.cos(A1 - 0.17) * R, 6.3, Math.sin(A1 - 0.17) * R, 1.6, 1.5, {
    cp: 1,
    say: 'Cars on strings. They swing out of step.'
  }),
  ...[
    [6.4, 7, -7.2, 0],
    [3.27, 7.7, -8, 1.7],
    [0.13, 8.4, -7.4, 3.1],
    [-3, 9.05, -8.1, 4.6]
  ].map(([x, y, z, p]) =>
    S('car', x, y, z, 0.95, 1.25, {
      at: T => [x, y + 0.06 * Math.sin(T * 1.9 + p), z + Math.sin(T * 1.25 + p) * 1.3, 0, 1, 1]
    })
  ),
  S('deck', -7.3, 9.6, -8.1, 1.5, 1.4, {
    cp: 1,
    say: 'The other arm. Let go while it still moves and you fly further.'
  }),
  S('deck', -10, 10.5, 5.4, 1.5, 1.3, {
    cp: 1,
    say: 'The belt runs the wrong way, and it is not empty.'
  }),
  S('belt', BELT.x, BELT.y, BELT.z, BELT.hx, BELT.hz, {
    sl: BELT.sl,
    vx: -BELT.v,
    at: () => [BELT.x, BELT.y, BELT.z, 0, 1, 1]
  })
];
const TOP = [0.4, 4.4, 1.5],
  H = 12.9,
  PICK = [6, 12],
  MAGY = [
    [5.5, 6.3],
    [9.6, 10.5]
  ];

export function makeRipQuest(X, rip) {
  const { scene, W, snd, me, kids, say, small } = X,
    G = X.G,
    tmp = V(),
    t2 = V(),
    mist = [];
  let ready = false,
    spots = [],
    lore = [],
    dead = [],
    lamps = [],
    cars = [],
    cans = null,
    tower = null,
    climb = null,
    mag = null,
    hang = null,
    held = false,
    letgo = null,
    seq = -1,
    alarm = null,
    flare = 0;
  const state = () => {
      const g = G();
      if (!g.rip || !Array.isArray(g.rip.b) || g.rip.b.length !== 7)
        g.rip = { b: [0, 0, 0, 0, 0, 0, 0], seen: [], on: [], far: 0 };
      return g.rip;
    },
    lit = i => state().b[i] >= COST[i],
    count = () => state().b.filter((v, i) => i < 6 && v >= COST[i]).length,
    next = () => {
      const n = count();
      return n < 6 ? n : lit(6) ? -1 : 6;
    };
  // ---- the signs on the path. The first one stands from the start, where the woods open
  const WOODC = ['#8a6a48', '#7a5c3e', '#9a7a55'];
  const TRAILS = {
    fork(b) {
      b.mt = 2;
      b.cyl(0.1, 0.13, 3, '#6d5239', 0, 1.5, 0, [0, 0, 0.03], { seg: 12 });
      const arm = (y, a, t, l, c) =>
        on(b, [0, y, 0], a, () => {
          b.mt = 2;
          b.box(l, 0.42, 0.07, c, l / 2 - 0.2, 0, 0.1, [0, 0, 0.02]);
          b.add(
            new THREE.CylinderGeometry(0.3, 0.3, 0.07, 3)
              .rotateX(Math.PI / 2)
              .rotateZ(-Math.PI / 2)
              .toNonIndexed(),
            c,
            [l - 0.16, 0.01, 0.1]
          );
          scrap(b, t, 0.0, -0.13, 0.27, { z: 0.16, step: 0.98, seed: t === 'RIPIO' ? 2 : 4 });
        });
      arm(2.45, -0.25, 'RIPIO', 1.75, '#9a4825');
      arm(1.9, Math.PI + 0.2, 'ENOLA', 1.75, '#4f6b3e');
      b.box(0.4, 0.36, 0.06, '#6d5239', 0.12, 1.38, 0.1, [0, 0.5, -0.3]);
      b.mt = 3;
      for (let i = 0; i < 7; i++)
        b.blob(0.14 + 0.05 * b.R(), '#7d786f', Math.cos(i * 0.9) * 0.28, 0.05, Math.sin(i * 0.9) * 0.28, [1, 0.7, 1]);
      b.post(0.16, 2.6);
    },
    steps(b) {
      b.mt = 2;
      b.cyl(0.16, 0.2, 1.7, '#7a5c3e', 0, 0.85, 0, [0, 0, -0.03], { seg: 12 });
      b.box(1.15, 0.8, 0.06, '#9a7a55', 0, 1.55, 0.15, [-0.1, 0, 0.03]);
      for (let r = 0; r < 2; r++)
        for (let g = 0; g < 3; g++) {
          for (let i = 0; i < 4; i++)
            b.box(
              0.022,
              0.25,
              0.02,
              '#f0e2c4',
              -0.45 + g * 0.34 + i * 0.055,
              1.72 - r * 0.34,
              0.2 + r * 0.03,
              [0, 0, 0.06 * (i % 2)],
              { vary: 0 }
            );
          b.box(0.3, 0.022, 0.02, '#f0e2c4', -0.37 + g * 0.34, 1.72 - r * 0.34, 0.21 + r * 0.03, [0, 0, 0.5], {
            vary: 0
          });
        }
      b.post(0.22, 1.6);
    },
    smile(b) {
      b.mt = 1;
      b.box(1.2, 1.2, 1.2, '#e9b93f', 0, 0.58, 0, [0, 0.25, 0.04], { vary: 0.04, bevel: 0.08 });
      on(b, [0, 0.58, 0], 0.25, () => {
        for (const x of [-0.24, 0.24]) b.blob(0.09, '#2b2018', x, 0.2, 0.61, [1, 1.5, 0.4], { vary: 0 });
        b.tube(
          Array.from({ length: 11 }, (_, i) => {
            const a = Math.PI * (1.15 + (0.7 * i) / 10);
            return [Math.cos(a) * 0.36, 0.05 + Math.sin(a) * 0.34, 0.62];
          }),
          0.035,
          0.035,
          '#2b2018'
        );
      });
      b.mt = 4;
      const C = ['#c8402f', '#2f8f86', '#e8d9b4', '#d8a62e', '#7a5cc4'];
      for (let i = 0; i < 34; i++) {
        const a = b.R() * TAU,
          r = 0.75 + b.R() * 0.7;
        b.cyl(0.085, 0.1, 0.045, C[i % 5], Math.cos(a) * r, 0.03, Math.sin(a) * r, [b.R() * 0.5, 0, b.R() * 0.5], {
          seg: 12
        });
      }
      b.solid(1.2, 1.2, 1.2);
    },
    trap(b) {
      b.mt = 7;
      b.box(1.25, 2.3, 0.95, '#a83f42', 0, 1.15, 0, [0, 0, -0.03], { vary: 0.04, bevel: 0.04 });
      b.box(1.3, 0.32, 1, '#e8d9b4', 0, 2.3, 0, [0, 0, -0.03]);
      scrap(b, 'SNACKS', -0.53, 2.19, 0.2, {
        z: 0.53,
        step: 0.95,
        seed: 2,
        cols: ['#a83f42', '#3f7f8a', '#d0752c', '#5a6a3a']
      });
      b.mt = 1;
      b.box(0.78, 1.35, 0.05, '#ffd79a', -0.14, 1.3, 0.47, [0, 0, -0.03], { glow: 0.55, vary: 0.03 });
      b.mt = 3;
      for (let r = 0; r < 4; r++)
        for (let c = 0; c < 4; c++)
          b.blob(
            0.07,
            ['#8b857b', '#6d4f33', '#c8402f', '#a9a294'][(r + c) % 4],
            -0.42 + c * 0.18,
            0.82 + r * 0.31,
            0.52,
            [1, r % 2 ? 1.5 : 0.8, 0.8]
          );
      b.mt = 4;
      for (let r = 0; r < 4; r++) b.box(0.76, 0.02, 0.1, '#77726c', -0.14, 0.74 + r * 0.31, 0.52);
      b.box(0.2, 0.5, 0.05, '#3a3836', 0.44, 1.5, 0.48);
      b.box(0.6, 0.22, 0.05, '#2a2826', -0.14, 0.4, 0.48);
      b.solid(1.25, 2.3, 0.95);
    },
    ring(b) {
      b.mt = 3;
      for (let i = 0; i < 11; i++) {
        const a = (i / 11) * TAU;
        b.blob(
          0.24 + 0.06 * b.R(),
          ['#7d786f', '#6a665f', '#8d877b'][i % 3],
          Math.cos(a) * 0.95,
          0.1,
          Math.sin(a) * 0.95,
          [1.1, 0.8, 0.9],
          { rough: 0.1 }
        );
      }
      b.mt = 2;
      for (let i = 0; i < 4; i++)
        b.beam(
          [Math.cos(i * 1.6) * 0.5, 0.06, Math.sin(i * 1.6) * 0.5],
          [Math.cos(i * 1.6 + 2.7) * 0.4, 0.2, Math.sin(i * 1.6 + 2.7) * 0.4],
          0.075,
          '#2b2522',
          { seg: 8 }
        );
      b.mt = 1;
      b.cyl(0.75, 0.8, 0.05, '#35302d', 0, 0.03, 0, [0, 0, 0], { seg: 20 });
      b.post(1, 0.25);
    },
    bus(b) {
      b.mt = 4;
      b.cyl(0.05, 0.06, 2.7, '#8b857c', 1.5, 1.35, 0.3, [0, 0, 0.05], { seg: 10 });
      b.mt = 7;
      b.cyl(0.36, 0.36, 0.05, '#3f74a8', 1.43, 2.55, 0.34, [Math.PI / 2, 0, 0], { seg: 26 });
      scrap(b, 'BUS', 1.13, 2.43, 0.24, { z: 0.39, step: 0.95, seed: 3, kinds: [0, 2, 4] });
      b.mt = 2;
      for (const y of [0.5, 0.95])
        for (let i = 0; i < 2; i++)
          b.box(2, 0.07, 0.2, WOODC[i], 0, y, y > 0.6 ? -0.28 : -0.1 + i * 0.22, [y > 0.6 ? 1.4 : 0, 0, 0]);
      for (const x of [-0.8, 0.8]) {
        b.box(0.1, 0.5, 0.4, '#6d5239', x, 0.25, 0);
        b.box(0.08, 1, 0.08, '#6d5239', x, 0.55, -0.32);
      }
      b.mt = 5;
      b.blob(0.28, '#8c5a3a', -0.55, 0.78, 0.02, [1.1, 1, 0.7]);
      b.blob(0.24, '#4f6b6a', -1.3, 0.25, 0.25, [1, 1.1, 0.9]);
      b.mt = 4;
      b.box(0.5, 0.3, 0.28, '#a83f42', 0.35, 0.72, 0.02);
      b.beam([0.18, 0.9, 0.02], [0.52, 0.9, 0.02], 0.02, '#3a3836');
      b.solid(2, 0.55, 0.5);
    }
  };
  const standTrail = (id, n) => {
    const L = LORE.find(l => l[0] === id),
      [s, side] = L[4],
      [x, z, a] = along(s),
      o = {
        x: x + Math.cos(a) * 3 * side,
        z: z - Math.sin(a) * 3 * side,
        a: a + (side > 0 ? -Math.PI / 2 : Math.PI / 2) + (id === 'fork' ? 1.2 : 0)
      };
    o.y = W.heightAt(o.x, o.z) - 0.04;
    const b = new Build(5200 + n);
    Build.lite = small;
    TRAILS[id](b);
    const q = b.finish(),
      m = new THREE.Mesh(q.geo, W.lit);
    Build.lite = false;
    m.position.set(o.x, o.y, o.z);
    m.rotation.y = o.a;
    m.userData.casts = true;
    mist.push(m);
    scene.add(m);
    rip.walls(q.col, null, o);
    lore.push({ id, L, p: V(o.x, o.y + 1.2, o.z), r: 3.6, k: 0 });
  };
  standTrail('fork', 0);

  // ---- everything else arrives with the yard
  async function furnish({ group, stand, step, cast }) {
    const near = (k, c, r) => {
        const [x, z] = at(c, r);
        return stand
          .filter(o => o.k === k)
          .sort((a, b) => Math.hypot(a.x - x, a.z - z) - Math.hypot(b.x - x, b.z - z))[0];
      },
      loc = (o, x, y, z) =>
        V(o.x + x * Math.cos(o.a) + z * Math.sin(o.a), o.y + y, o.z + z * Math.cos(o.a) - x * Math.sin(o.a));
    const mesh = (fn, seed, p, a = 0, lite = small) => {
      Build.lite = lite;
      const b = new Build(seed);
      b.mt = 1;
      fn(b);
      const q = b.finish(),
        m = new THREE.Mesh(q.geo, W.lit);
      Build.lite = false;
      m.position.copy(p);
      m.rotation.y = a;
      m.userData.casts = true;
      group.add(m);
      rip.thinner(q.geo);
      if (q.col.length || b.rl) rip.walls(q.col, b.rl, { x: p.x, y: p.y, z: p.z, a });
      return m;
    };
    LORE.forEach((l, i) => {
      if (i && typeof l[4][0] === 'number') standTrail(l[0], i);
    });
    await step(0.83);
    const BK = rip.bunks;
    for (const l of LORE) {
      const [w, x, z] = l[4];
      if (w === 'spot') lore.push({ id: l[0], L: l, p: V(x, W.heightAt(x, z) + 1.2, z), r: 3.4, k: 0 });
      else if (w === 'deck') lore.push({ id: l[0], L: l, p: BK.deck.clone().add(V(-0.2, 0.4, -1.3)), r: 2.1, k: 0 });
      else if (w === 'bed') lore.push({ id: l[0], L: l, p: BK.beds[x].p, r: 0, k: 0, dream: 1 });
    }
    for (const l of LORE)
      if (typeof l[4][0] === 'string' && !/^(spot|deck|bed)$/.test(l[4][0])) {
        const o = near(...l[4]);
        if (o)
          lore.push({ id: l[0], L: l, p: V(o.x, o.y + 1.3, o.z), r: /car|cable|tire/.test(o.k) ? 4.4 : 5.6, k: 0 });
      }
    // ---- barrels
    BARRELS.forEach(([c, r], i) => {
      const [x, z] = at(c, r),
        y = W.heightAt(x, z) - 0.03,
        a = 0.4 + i * 1.3;
      mesh(
        b => {
          const C = ['#8a5238', '#7d5a42', '#94603e'][i % 3];
          b.mt = 3;
          for (let k = 0; k < 3; k++)
            b.box(0.34, 0.18, 0.2, '#8c5646', Math.cos(k * 2.1) * 0.3, 0.08, Math.sin(k * 2.1) * 0.3, [0, -k * 2.1, 0]);
          b.mt = 4;
          b.add(
            new Turned(
              [
                [0.02, 0.2],
                [0.4, 0.2],
                [0.43, 0.22],
                [0.43, 0.5],
                [0.455, 0.53],
                [0.43, 0.56],
                [0.43, 0.84],
                [0.455, 0.87],
                [0.43, 0.9],
                [0.43, 1.18],
                [0.46, 1.2],
                [0.46, 1.23],
                [0.39, 1.22],
                [0.38, 0.95],
                [0.02, 0.93]
              ].map(p => new THREE.Vector2(...p)),
              small ? 20 : 34
            ),
            C,
            [0, 0, 0],
            [0, 0, 0],
            [1, 1, 1],
            0,
            0,
            0.09
          );
          b.cyl(0.37, 0.37, 0.03, '#2a2422', 0, 0.96, 0, [0, 0, 0], { seg: 18 });
          b.mt = 1;
          for (let k = 0; k < 9; k++) {
            const q = (k / 9) * TAU + 0.2;
            b.cyl(
              0.045,
              0.045,
              0.02,
              '#2a1a12',
              Math.cos(q) * 0.43,
              0.36,
              Math.sin(q) * 0.43,
              [Math.PI / 2, 0, Math.PI / 2 - q],
              { seg: 10, vary: 0 }
            );
          }
          b.mt = 2;
          for (let k = 0; k < 5; k++)
            b.beam(
              [Math.cos(k * 1.3) * 0.28, 0.96, Math.sin(k * 1.3) * 0.28],
              [Math.cos(k * 1.3 + 2.9) * 0.2, 1.32 + 0.06 * k, Math.sin(k * 1.3 + 2.9) * 0.2],
              0.045,
              '#4a3a2e',
              { seg: 7 }
            );
          for (const s of [0, Math.PI])
            on(b, [0, 0.7, 0], s, () => {
              b.mt = 7;
              b.box(0.5, 0.56, 0.03, '#3b4a4c', 0, 0, 0.475, [0, 0, 0.03], { bevel: 0.01 });
              word(b, String(i + 1), -0.13, -0.18, 0.38, 0.035, '#f0dbb4', 0.5);
              if (i === 3) word(b, '4', -0.1, -0.2, 0.38, 0.022, '#c8402f', 0.515);
            });
          b.post(0.5, 1.25);
        },
        5300 + i,
        V(x, y, z),
        a
      );
      const M = [
          flameMat([1.5, 0.16, 0.01], [3.1, 0.85, 0.07], [4.2, 2.5, 0.6], { wild: 0.85, spd: 1.25 }),
          flameMat([1.2, 0.1, 0.01], [2.6, 0.6, 0.05], [3.6, 1.8, 0.35], { wild: 1.05, spd: 1.55 })
        ],
        T = [
          [0, 0.42, 1.25, 0, 0],
          [1, 0.34, 0.9, 0.13, -0.1],
          [1, 0.32, 0.95, -0.13, 0.08]
        ].map(([m, w, h, a, b]) => {
          const f = flame(M[m], w, h, x + a, y + 1, z + b);
          f.visible = false;
          group.add(f);
          return { f, w, h };
        });
      spots.push({ i, p: V(x, y + 1.25, z), T, M, k: lit(i) ? 1 : 0, need: COST[i] });
    });
    await step(0.84);
    // ---- the radio tower
    {
      const [x, z] = at(...TOWER),
        y = W.heightAt(x, z) - 0.05,
        hi = 25;
      mesh(
        b => {
          const C = '#a5543c',
            C2 = '#cfc6b4';
          for (let k = 0; k < 4; k++)
            tower4(b, 1.25 - k * 0.24, 1.01 - k * 0.24, 0.3 + k * 5.6, 5.9 + k * 5.6, 4, k % 2 ? C2 : C, 0.05);
          b.mt = 3;
          for (const e of [-1, 1]) for (const f of [-1, 1]) b.box(0.7, 0.5, 0.7, '#8f8a80', e * 1.25, 0.15, f * 1.25);
          b.mt = 4;
          b.cyl(0.05, 0.07, 3, '#8b857c', 0, 23.8, 0, [0, 0, 0], { seg: 8 });
          for (const [h, a, r] of [
            [9, 0.4, 0.8],
            [14.5, 2.4, 0.65],
            [18, 4.2, 0.5]
          ])
            on(b, [Math.cos(a) * 0.9, h, Math.sin(a) * 0.9], -a + Math.PI / 2, () => {
              b.add(
                new Turned(
                  [
                    [0, 0],
                    [r * 0.5, 0.05],
                    [r, 0.24],
                    [r * 1.03, 0.25],
                    [r * 0.5, 0.08],
                    [0, 0.03]
                  ].map(p => new THREE.Vector2(...p)),
                  30
                ),
                '#d8d0c0',
                [0, 0, 0.1],
                [Math.PI / 2, 0, 0]
              );
              b.beam([0, 0, 0.1], [0, 0, 0.55], 0.025, '#57524c');
              b.blob(0.07, '#57524c', 0, 0, 0.58);
            });
          for (const h of [6, 11.4, 17]) {
            b.box(2.5 - h * 0.07, 0.06, 2.5 - h * 0.07, '#6d655c', 0, h, 0, [0, Math.PI / 4, 0]);
          }
          for (let i = 0; i < 40; i++)
            b.beam([-0.2, 0.7 + i * 0.5, 1.3 - i * 0.021], [0.2, 0.7 + i * 0.5, 1.3 - i * 0.021], 0.018, '#8b857c', {
              seg: 5
            });
          for (const s of [-0.2, 0.2]) b.beam([s, 0.3, 1.32], [s, 20.5, 0.46], 0.024, '#8b857c');
          b.mt = 7;
          b.box(0.95, 1.3, 0.5, '#3f5a50', 0, 0.95, 1.75, [0, 0, 0], { bevel: 0.03 });
          b.mt = 1;
          for (let i = 0; i < 3; i++)
            b.cyl(
              0.06,
              0.06,
              0.04,
              ['#c8402f', '#d8a62e', '#4f9a4a'][i],
              -0.25 + i * 0.25,
              1.35,
              2.02,
              [Math.PI / 2, 0, 0],
              { seg: 12, glow: 0.6 }
            );
          b.mt = 4;
          b.cyl(0.18, 0.18, 0.05, '#1f2a28', 0, 0.95, 2.02, [Math.PI / 2, 0, 0], { seg: 20 });
          b.mt = 5;
          for (let i = 0; i < 4; i++) {
            const a = (i * Math.PI) / 2 + Math.PI / 4;
            b.beam(
              [Math.cos(a) * 0.6, 17, Math.sin(a) * 0.6],
              [Math.cos(a) * 6, 0.1, Math.sin(a) * 6],
              0.022,
              '#3a3836',
              { seg: 5 }
            );
          }
          b.solid(2.7, 6, 2.7);
          b.solid(1, 1.6, 0.6, 0, -1, 1.75);
        },
        5330,
        V(x, y, z)
      );
      const bulb = new THREE.Mesh(
        new THREE.SphereGeometry(0.24, 16, 12),
        new THREE.MeshBasicMaterial({ color: '#2a0806' })
      );
      bulb.position.set(x, y + 25.4, z);
      group.add(bulb);
      tower = { x, y, z, top: bulb.position, bulb };
      spots.push({ i: 6, p: V(x, y + 1.5, z + 2.3), T: null, k: lit(6) ? 1 : 0, need: COST[6] });
    }
    await step(0.85);
    // ---- lights that went out, lamps that never did, and cars that remember their alarms
    dead = DEAD.map(([k, c, r, lx, ly, lz], i) => {
      const o = near(k, c, r);
      return o && { i, p: loc(o, lx, ly, lz), k: state().on.includes(i) ? 1 : 0, t: 9 };
    }).filter(Boolean);
    for (const [k, z, y] of GLOWS)
      for (const o of stand.filter(o => o.k === k).slice(0, 2)) lamps.push({ p: loc(o, 0, y, z) });
    {
      const [x, z] = at(3, 23.5);
      lamps.push({ p: V(x, 3, z) });
    }
    lamps = lamps.slice(0, 11);
    cars = stand
      .filter(o => /^(car-(?!pile|doors|panel|fender)|van|pickup|flatbed|box-truck)/.test(o.k) && !o.up && o.y < 1.5)
      .map(o => ({
        c: V(o.x, o.y + 0.8, o.z),
        a: loc(o, 2.35, 0.72, 0.62),
        b: loc(o, 2.35, 0.72, -0.62),
        q: loc(o, -2.35, 0.78, 0.62),
        w: loc(o, -2.35, 0.78, -0.62)
      }));
    // cans on the roofs of five cars, three in a row
    {
      const pick = [];
      for (const [c, r] of [
        [9, 24],
        [20, 15],
        [14, 12],
        [11, 19],
        [28, 31]
      ]) {
        const [x, z] = at(c, r),
          o = stand
            .filter(
              o => /^car-(classic|sedan-pink|hatch-teal|wagon|wreck)$/.test(o.k) && o.y < 1.5 && !pick.includes(o)
            )
            .sort((a, b) => Math.hypot(a.x - x, a.z - z) - Math.hypot(b.x - x, b.z - z))[0];
        if (o) pick.push(o);
      }
      const b = new Build(5360);
      b.mt = 4;
      b.cyl(0.11, 0.11, 0.3, '#c8402f', 0, 0.15, 0, [0, 0, 0], { seg: 18, vary: 0.03 });
      b.cyl(0.112, 0.112, 0.1, '#f0dbb4', 0, 0.16, 0, [0, 0, 0], { seg: 18, vary: 0 });
      b.cyl(0.1, 0.1, 0.02, '#b9b2a4', 0, 0.305, 0, [0, 0, 0], { seg: 18 });
      const L = [];
      pick.forEach((o, g) => {
        for (let j = 0; j < 3; j++) {
          const p = loc(o, -0.3, 0, -0.4 + j * 0.4),
            y = W.below(p.x, o.y + 3, p.z).y;
          if (y > o.y + 0.6) L.push({ g, h: V(p.x, y, p.z), p: V(p.x, y, p.z), v: V(), t: -1, s: 0 });
        }
      });
      const m = new THREE.InstancedMesh(b.finish().geo, W.lit, Math.max(1, L.length));
      m.frustumCulled = false;
      group.add(m);
      cans = { m, L, q: new THREE.Quaternion(), e: new THREE.Euler(), o: new THREE.Matrix4() };
    }
    await step(0.86);
    await crane({ group, step });
    ready = true;
  }

  // ---- the crane
  async function crane({ step }) {
    const [cx, cz] = at(...CRANE),
      YEL = '#d19a2e',
      IRON = '#57524c',
      gy = W.heightAt(cx, cz),
      g = (x, z) => W.heightAt(cx + x, cz + z) - gy - 0.15;
    // what the yard kids mended each floor with: a sign, a number plate, a door, a strip of carpet, tyres along the edge
    const WOOD = ['#a88a68', '#94785a', '#b39775', '#85694f'];
    const SCRAP = ['#d8a62e', '#3f8f9a', '#c4553f', '#d9cdb4', '#7d9a5a', '#c77f92'];
    const patch = (b, s) => {
      const c = SCRAP[s.i % 6],
        d = SCRAP[(s.i + 2) % 6],
        t = ((s.i * 7) % 5) * 0.09 - 0.18,
        y = s.y;
      b.mt = 7;
      on(b, [s.hx * 0.36, y, -s.hz * 0.3], t, () => {
        b.box(s.hx * 0.78, 0.022, s.hz * 0.72, c, 0, 0.006, 0, [0, 0, 0], { vary: 0.06 });
        b.box(s.hx * 0.6, 0.008, 0.07, '#f0e6cf', 0, 0.02, s.hz * 0.2);
        b.box(s.hx * 0.6, 0.008, 0.07, '#f0e6cf', 0, 0.02, -s.hz * 0.2);
      });
      on(b, [-s.hx * 0.42, y, s.hz * 0.36], -t * 1.4, () => {
        b.box(s.hx * 0.6, 0.02, s.hz * 0.44, d, 0, 0.005, 0, [0, 0, 0], { vary: 0.06 });
        b.mt = 4;
        for (const e of [-1, 1])
          for (const f of [-1, 1])
            b.cyl(0.035, 0.04, 0.02, '#4a4642', e * s.hx * 0.25, 0.018, f * s.hz * 0.17, [0, 0, 0], { seg: 9 });
      });
      // along the side nobody jumps from
      const o = Math.sign(s.z) || 1;
      for (let i = 0; i < 2; i++) tyre(b, (i - 0.5) * s.hx * 0.95, y - 0.2, o * (s.hz + 0.13), [0, 0, i * 2], 0.34);
      for (const e of [-1, 1]) lash(b, e * s.hx * 0.82, y, -o * s.hz * 0.68, 0.16, 0.25, 3);
    };
    const look = b => {
      for (const s of COURSE)
        if (s.k === 'deck') {
          on(b, [s.x, 0, s.z], 0, () => {
            place(b, 0, s.y, 0, 0, () => boards(b, s.hx, s.hz, WOOD, { i: s.i, loose: 0.03 }));
            patch(b, s);
            b.mt = 4;
            const gr = g(s.x, s.z);
            if (s.y < 3.5) {
              for (const e of [-1, 1])
                for (const f of [-1, 1])
                  b.beam(
                    [e * s.hx * 0.82, gr, f * s.hz * 0.82],
                    [e * s.hx * 0.82, s.y - 0.15, f * s.hz * 0.82],
                    0.07,
                    '#8a5a44',
                    { seg: 8 }
                  );
              return;
            }
            // the high ones stand on one stout pipe each, so there is air between them and you see where to go
            const k = s.y - 1.7;
            b.beam([0, gr, 0], [0, k, 0], 0.2, '#8a5a44', { seg: 16 });
            for (let y = 1.6; y < k - 0.3; y += 2.3)
              b.cyl(0.24, 0.24, 0.18, '#6a564e', 0, y, 0, [0, 0, 0], { seg: 16 });
            b.cyl(0.27, 0.27, 0.3, IRON, 0, k, 0, [0, 0, 0], { seg: 16 });
            for (const e of [-1, 1]) {
              for (const f of [-1, 1])
                b.beam([e * 0.1, k, f * 0.1], [e * s.hx * 0.8, s.y - 0.16, f * s.hz * 0.8], 0.075, '#9a5a42', {
                  seg: 9
                });
              b.beam(
                [-s.hx * 0.88, s.y - 0.16, e * s.hz * 0.8],
                [s.hx * 0.88, s.y - 0.16, e * s.hz * 0.8],
                0.06,
                IRON,
                {
                  seg: 7
                }
              );
            }
            tyre(b, 0, gr + 0.34, 0, [Math.PI / 2, 0, s.x], 0.66);
            b.mt = 3;
            b.cyl(0.4, 0.46, 0.4, '#9a9488', 0, gr + 0.2, 0, [0, 0, 0], { seg: 18 });
          });
        }
      // the mast, its feet and the driver's cab
      tower4(b, 0.8, 0.8, 0.2, 15.6, 11, YEL, 0.06);
      b.mt = 3;
      for (let k = 0; k < 4; k++) {
        const a = (k * TAU) / 4 + 0.785;
        b.box(1, 0.5, 1, '#9a9488', Math.cos(a) * 2.1, 0.1, Math.sin(a) * 2.1);
        b.mt = 4;
        b.beam([Math.cos(a) * 2.1, 0.3, Math.sin(a) * 2.1], [Math.cos(a) * 1.1, 3.4, Math.sin(a) * 1.1], 0.09, YEL, {
          seg: 9
        });
        b.mt = 3;
      }
      on(b, [TOP[0], 0, TOP[1]], 0, () => {
        place(b, 0, H, 0, 0, () => boards(b, TOP[2] * 0.95, TOP[2] * 0.95, WOOD, { loose: 0.03 }));
        b.mt = 4;
        for (const e of [-1, 1]) {
          b.beam([e * 1.1, H - 0.25, 1], [e * 0.7 - TOP[0], H - 3.6, -TOP[1] + 0.8], 0.09, YEL, { seg: 9 });
          b.beam([e * 1.1, H - 0.2, 1.2], [e * 0.7 - TOP[0], H - 0.2, -TOP[1] + 0.8], 0.08, YEL, { seg: 9 });
          b.beam([e * 1.3, H, 1.35], [e * 1.3, H + 1, 1.35], 0.035, IRON);
        }
        b.beam([-1.3, H + 1, 1.35], [1.3, H + 1, 1.35], 0.035, IRON);
      });
      b.mt = 7;
      b.box(1.7, 1.9, 1.3, YEL, 0, 14, -1.5, [0, 0, 0], { bevel: 0.04, vary: 0.05 });
      b.mt = 1;
      b.box(1.3, 0.9, 0.05, '#8fb2b4', 0, 14.3, -2.17, [0, 0, 0], { vary: 0.03, glow: 0.12 });
      for (const e of [-1, 1])
        b.box(0.05, 0.9, 0.8, '#8fb2b4', e * 0.87, 14.3, -1.6, [0, 0, 0], { vary: 0.03, glow: 0.12 });
      // the two presses
      for (const [x, z, h] of [
        [1.5, 8.7, 6.7],
        [4.4, 8.8, 7.9]
      ]) {
        // the posts stand to the left and right of the way, never in it
        b.mt = 4;
        for (const e of [-1, 1]) {
          b.box(0.34, h, 0.26, '#9a5a42', x, h / 2 + g(x, z), z + e * 1.42, [0, 0, 0], { vary: 0.06 });
          b.box(0.9, 0.25, 0.5, '#6a564e', x, 0.1, z + e * 1.42);
          b.beam([x, h - 1.1, z + e * 1.4], [x, h - 0.2, z + e * 0.7], 0.08, '#6a564e', { seg: 8 });
          for (let y = 1; y < h - 0.6; y += 0.8)
            for (const f of [-1, 1])
              b.cyl(0.04, 0.04, 0.03, '#c9a26a', x + f * 0.1, y, z + e * 1.56, [Math.PI / 2, 0, 0], { seg: 8 });
        }
        b.box(1.1, 0.55, 3.3, '#9a5a42', x, h, z, [0, 0, 0], { vary: 0.06, bevel: 0.03 });
        b.cyl(0.34, 0.34, 1, '#a59a90', x, h + 0.5, z, [0, 0, 0], { seg: 20 });
        b.cyl(0.4, 0.4, 0.12, '#6a564e', x, h + 0.95, z, [0, 0, 0], { seg: 20 });
        b.mt = 7;
        for (const e of [-1, 1])
          for (let i = 0; i < 6; i++)
            b.box(0.02, 0.5, 0.2, i % 2 ? '#2b2724' : '#d8a62e', x + e * 0.56, h, z - 1 + i * 0.4, [0.5, 0, 0]);
      }
      // the beam the cars hang from
      // it is held from behind, by two posts that stand clear of the cars and of you
      b.mt = 4;
      for (const x of [8.7, -4.6]) {
        const z = -11.2,
          gr = g(x, z);
        b.beam([x, gr, z], [x, 13.9, z], 0.2, '#8a5a44', { seg: 16 });
        for (const y of [2, 4.6, 7.2, 9.8]) b.cyl(0.24, 0.24, 0.18, '#6a564e', x, y, z, [0, 0, 0], { seg: 16 });
        b.beam([x, 13.75, z - 0.3], [x, 13.75, -7.5], 0.14, '#9a5a42', { seg: 12 });
        b.beam([x, 11.4, z], [x, 13.65, -8.9], 0.11, '#9a5a42', { seg: 10 });
        b.beam([x, 13.6, z], [x, g(x, z - 2), z - 2], 0.1, '#8a5a44', { seg: 10 });
        b.mt = 3;
        for (const q of [z, z - 2]) b.box(0.9, 0.5, 0.9, '#9a9488', x, g(x, q) + 0.15, q, [0, 0.3, 0], { vary: 0.05 });
        b.mt = 4;
      }
      b.box(14.8, 0.5, 0.34, '#9a5a42', 2.05, 13.3, -7.8, [0, 0, 0], { vary: 0.07 });
      for (const y of [13.05, 13.55]) b.box(14.8, 0.08, 0.6, '#8a5040', 2.05, y, -7.8);
      lift.look(b);
      b.mt = 4;
      b.beam([-8.75, 9.6, -9.35], [-8.75, 12.55, -9.35], 0.05, IRON, { seg: 8 });
      for (const [x, y, z, u, v, w] of LAMPS) {
        b.mt = 1;
        b.blob(0.16, '#ffcf7a', x, y, z, [1, 1.1, 1], { glow: 1.1, vary: 0 });
        b.mt = 4;
        b.beam([x, y + 0.12, z], [x, v, z], 0.022, IRON, { seg: 6 });
        b.beam([x, v, z], [u, v, w], 0.035, IRON, { seg: 6 });
      }
    };
    const LAMPS = [
      [1.5, 5.3, 10.75, 1.5, 5.8, 10.2],
      [8.7, 9.3, -10.2, 8.7, 9.8, -11.1],
      [-8.5, 12, -8.9, -8.75, 12.5, -9.35],
      [-1.6, 14.7, 1.2, -0.8, 15.2, 0.8]
    ];
    for (const l of LAMPS) lamps.push({ p: V(cx + l[0], gy + l[1], cz + l[2]) });
    const skin = (b, s) => {
      if (s.k === 'deck') return;
      if (s.k === 'press') {
        b.mt = 4;
        b.box(2, 0.2, 2, '#8d8378', 0, -0.12, 0, [0, 0, 0], { bevel: 0.03, vary: 0.04 });
        for (let i = 0; i < 9; i++)
          for (let j = 0; j < 5; j++)
            b.box(0.13, 0.012, 0.035, '#a79d90', -0.8 + i * 0.2, -0.018, -0.68 + j * 0.3 + (i % 2) * 0.15, [
              0,
              i % 2 ? 0.7 : -0.7,
              0
            ]);
        for (const e of [-1, 1])
          for (const f of [-1, 1]) b.cyl(0.06, 0.07, 0.035, '#5d554d', e * 0.9, -0.01, f * 0.9, [0, 0, 0], { seg: 6 });
        b.cyl(0.26, 0.26, 4.4, '#b5ada2', 0, -2.6, 0, [0, 0, 0], { seg: 18 });
        tyre(b, 0, -0.38, 0, [Math.PI / 2, 0, 0], 0.62);
        tyre(b, 0.04, -0.7, 0.03, [Math.PI / 2, 0, 1], 0.55);
        b.mt = 7;
        for (const f of [-1, 1])
          for (let i = 0; i < 5; i++)
            b.box(0.22, 0.17, 0.02, i % 2 ? '#2b2724' : '#d8a62e', -0.8 + i * 0.4, -0.12, f * 1.005, [0, 0, 0.3]);
        b.box(0.8, 0.012, 0.3, s.i % 2 ? '#c4553f' : '#3f8f9a', 0.1, -0.008, 0.1, [0, 0.3, 0], { vary: 0.05 });
        return;
      }
      if (s.k === 'car') {
        // the cars themselves are real ones, hung in below. This is the rack on the roof, and its chains
        b.mt = 2;
        for (let i = 0; i < 7; i++)
          b.box(
            1.86,
            0.05,
            0.29,
            ['#a88a68', '#94785a', '#b39775', '#85694f'][(i * 3 + s.i) % 4],
            0,
            -0.03,
            -1.05 + i * 0.35,
            [0, (i % 3) * 0.02 - 0.02, 0],
            { vary: 0.07 }
          );
        b.mt = 7;
        b.box(0.7, 0.014, 0.5, SCRAP[(s.i + 1) % 6], 0.2, 0, 0.3, [0, 0.3, 0], { vary: 0.05 });
        b.mt = 4;
        for (const e of [-1, 1]) {
          b.beam([e * 0.84, -0.09, -1.28], [e * 0.84, -0.09, 1.28], 0.04, IRON, { seg: 8 });
          for (const f of [-1, 1]) {
            b.beam([e * 0.84, -0.09, f * 1.05], [e * 0.72, -0.34, f * 0.95], 0.03, IRON, { seg: 7 });
            b.beam([e * 0.9, -0.05, f * 1.2], [0, 1.9, 0], 0.025, IRON, { seg: 5 });
          }
        }
        return;
      }
    };
    const loop = new THREE.Group(),
      lift = makeJunkLift({ small, mat: W.lit, root: loop, g });
    Build.lite = small;
    climb = makeClimb(X, {
      id: 'crane',
      name: 'The crane',
      x: cx,
      z: cz,
      seed: 9950,
      steps: COURSE,
      H,
      top: TOP,
      foot: [-11.9, 10.6],
      line: 1,
      view: 0,
      reach: 15,
      far: 70,
      seen: 190,
      drop: 2.4,
      caps: 120,
      flag: '#9a4825',
      on: () => true,
      look,
      skin,
      core: [
        [0, 0, 1, 0, 15.6],
        [-3.05, 1.5, 0.95, 0, 3],
        [-5.35, 5, 0.6, 0, 3]
      ],
      hint: 'The old crane still turns. Presses, magnets, cars on strings, and a belt that wants you gone.',
      won: t => `The top of the crane, in ${t} seconds. The driver\u2019s hat is still on its hook.`,
      prize: () => X.own('hook'),
      show(dt, T, root) {
        mag.jib.rotation.y = -mag.a;
        for (const m of mag.M) {
          m.rope.position.set(m.x, m.y + 0.35, m.z);
          m.rope.scale.y = 15.9 - m.y - 0.35;
          m.g.position.set(m.x, m.y, m.z);
          m.g.rotation.set(-m.tz, 0, m.tx);
        }
        lift.show(climb.T);
        for (const s of COURSE) if (s.k === 'car' && s.g) s.g.rotation.x = Math.cos(climb.T * 1.25 + s.i) * 0.05;
        for (const [i, r] of mag.ropes.entries()) {
          const s = COURSE[8 + i];
          r.position.set(s.px, s.py + 1.85, s.pz);
          tmp.set(s.px, 13.1, -7.8);
          const d = tmp.sub(r.position).length();
          r.scale.y = d;
          r.quaternion.setFromUnitVectors(t2.set(0, 1, 0), tmp.normalize());
        }
      },
      draw(dot, T) {
        for (const l of LAMPS) dot({ x: cx + l[0], y: gy + l[1], z: cz + l[2] }, 2.3, 1, 0.72, 0.36, 0.4);
        for (const m of mag.M) {
          const k = m.near * (0.55 + 0.45 * Math.sin(T * 14));
          for (let i = 0; i < 9; i++) {
            const u = (T * 0.9 + i / 9) % 1,
              a = i * 2.4;
            dot(
              tmp.set(
                cx + m.x + Math.cos(a) * (0.5 - 0.2 * u),
                gy + m.y - 1.5 * (1 - u) - 0.1,
                cz + m.z + Math.sin(a) * (0.5 - 0.2 * u)
              ),
              0.28,
              0.45,
              0.75,
              1,
              0.3 + 0.6 * k
            );
          }
        }
      }
    });
    const part = fn => {
        const b = new Build(9960);
        fn(b);
        const m = new THREE.Mesh(b.finish().geo, W.lit);
        m.castShadow = true;
        m.userData.always = true;
        m.frustumCulled = false;
        climb.root.add(m);
        return m;
      },
      chain = b => {
        b.mt = 4;
        b.beam([0, 0, 0], [0, 1, 0], 0.035, '#4a4642', { seg: 7 });
      };
    const jib = part(b => {
      const Y2 = YEL;
      b.mt = 4;
      const n = 20,
        L = 12.6;
      for (let i = 0; i < n; i++) {
        const x0 = -L + (i * 2 * L) / n,
          x1 = x0 + (2 * L) / n,
          h = x => 1.5 * (1 - Math.abs(x) / L) + 0.45;
        for (const z of [-0.45, 0.45]) {
          b.beam([x0, 16, z], [x1, 16, z], 0.06, Y2, { seg: 6 });
          b.beam([x0, 16, z], [(x0 + x1) / 2, 16 + h((x0 + x1) / 2), 0], 0.035, Y2, { seg: 5 });
          b.beam([x1, 16, z], [(x0 + x1) / 2, 16 + h((x0 + x1) / 2), 0], 0.035, Y2, { seg: 5 });
        }
        b.beam([x0, 16, -0.45], [x0, 16, 0.45], 0.035, Y2, { seg: 5 });
        if (i < n - 1)
          b.beam(
            [(x0 + x1) / 2, 16 + h((x0 + x1) / 2), 0],
            [(x0 + x1) / 2 + (2 * L) / n, 16 + h((x0 + x1) / 2 + (2 * L) / n), 0],
            0.05,
            Y2,
            { seg: 6 }
          );
      }
      b.cyl(0.95, 1.05, 0.5, IRON, 0, 15.75, 0, [0, 0, 0], { seg: 26 });
      for (const s of [-1, 1]) b.box(0.9, 0.4, 1.1, '#6a564e', s * R, 15.95, 0);
    });
    const disc = () =>
      part(b => {
        b.mt = 4;
        b.add(
          new Turned(
            [
              [0, 0],
              [0.8, 0],
              [0.88, 0.05],
              [0.88, 0.26],
              [0.7, 0.34],
              [0.3, 0.4],
              [0, 0.42]
            ].map(p => new THREE.Vector2(...p)),
            36
          ),
          '#a83f36',
          [0, 0, 0]
        );
        b.add(new Ring(0.5, 0.05, 8, 36), '#c9c2b4', [0, -0.01, 0], [Math.PI / 2, 0, 0]);
        for (let i = 0; i < 3; i++)
          b.beam([Math.cos(i * 2.1) * 0.7, 0.3, Math.sin(i * 2.1) * 0.7], [0, 1.1, 0], 0.03, IRON, { seg: 5 });
      });
    mag = {
      jib,
      a: A0,
      k: 0,
      M: [0, 1].map(i => ({
        i,
        x: 0,
        y: 0,
        z: 0,
        vx: 0,
        vz: 0,
        tx: 0,
        tz: 0,
        ox: 0,
        oz: 0,
        sx: 0,
        sz: 0,
        near: 0,
        rope: part(chain),
        g: disc(),
        first: 1
      })),
      ropes: [0, 1, 2, 3].map(() => part(chain)),
      lift
    };
    climb.root.add(loop);
    // two old cars, each of them hung twice
    for (const [i, o] of [
      { col: '#d8a62e', two: '#d9cdb4', wheels: [1, 0, 2, 1], rust: 9, glass: 0.6 },
      {
        L: 2.1,
        col: '#3f8f9a',
        two: '#3f8f9a',
        H: 1.5,
        cab: [-1.98, 0.85, -1.45, 0.28],
        posts: [-0.35],
        ax: [-1.3, 1.3],
        belt: 0.97,
        hood: 0.86,
        trunk: 0.97,
        seams: [-0.35, 0.7],
        grips: [-0.18],
        wheels: [2, 1, 1, 0],
        rust: 7,
        glass: 0.8
      }
    ].entries()) {
      const b = new Build(9981 + i);
      on(b, [0, -1.78, 0.5], [0, Math.PI / 2, 0], () => car(b, o));
      const geo = b.finish().geo;
      for (const [k, s] of COURSE.filter(s => s.k === 'car').entries()) {
        if (k % 2 !== i) continue;
        const m = new THREE.Mesh(geo, W.lit);
        m.castShadow = true;
        m.userData.always = true;
        m.rotation.y = k > 1 ? Math.PI : 0;
        s.g.add(m);
      }
    }
    Build.lite = false;
    climb.root.traverse(o => {
      if (o.isMesh) o.userData.casts = o.parent === climb.root && !o.userData.moves;
    });
    X.climbs.push(climb);
    await step(0.88);
  }
  function runCrane(dt, go) {
    if (climb.near() > 70) {
      hang = null;
      return;
    }
    const T = climb.T,
      k = swing(T),
      a = A0 + (A1 - A0) * k;
    mag.a = a;
    mag.k = k;
    mag.lift.tick(T, () => snd.clunk(0.35 * cl(1 - climb.near() / 40)));
    const px = me.p.x - climb.x,
      pz = me.p.z - climb.z,
      py = me.p.y - climb.gy,
      jump = X.jump(),
      press1 = jump && !held;
    held = jump;
    const d2 = Math.max(0.001, dt);
    for (const m of mag.M) {
      const q = a + m.i * Math.PI,
        hx = Math.cos(q) * R,
        hz = Math.sin(q) * R;
      if (m.first) {
        m.ox = hx;
        m.oz = hz;
        m.first = 0;
      } // the plate trails behind the arm and swings past it
      const wx = (hx - m.ox) / d2,
        wz = (hz - m.oz) / d2;
      m.ox = hx;
      m.oz = hz;
      m.sx += (-m.tx * 9 - m.sx * 1.5 - ((wx - (m.wx || 0)) / d2) * 0.16) * Math.min(dt, 0.05);
      m.sz += (-m.tz * 9 - m.sz * 1.5 - ((wz - (m.wz || 0)) / d2) * 0.16) * Math.min(dt, 0.05);
      m.wx = wx;
      m.wz = wz;
      m.tx = cl(m.tx + m.sx * dt, -0.5, 0.5);
      m.tz = cl(m.tz + m.sz * dt, -0.5, 0.5);
      const L = 3.2,
        x = hx + Math.sin(m.tx) * L,
        z = hz + Math.sin(m.tz) * L;
      m.vx = (x - m.x) / d2;
      m.vz = (z - m.z) / d2;
      m.x = x;
      m.z = z;
      const [y0, y1] = MAGY[m.i];
      m.y = y0 + (y1 - y0) * k + kids.tall + 0.95;
      const d = Math.hypot(px - m.x, pz - m.z);
      m.near += ((d < 3 && py < m.y && py > m.y - 4 ? 1 : 0) - m.near) * damp(6, dt);
      if (
        go &&
        kids.on &&
        climb.run &&
        !climb.carry &&
        !hang &&
        !(letgo && letgo.t < 0.9) &&
        d < 1.35 &&
        kids.hop.mode !== 'ground' &&
        py - kids.floor + kids.tall > m.y - 1.15 &&
        py < m.y
      ) {
        hang = { m, t: 0, x: px - m.x, y: py - m.y, z: pz - m.z };
        snd.clunk(1);
        snd.tink(1);
        X.jolt(0.4);
        if (!state().mag) {
          state().mag = 1;
          say('CLONK. Every cap in your pockets sticks. Jump to let go.', 4);
        }
      }
    }
    if (hang) {
      const m = hang.m;
      if (climb.carry || !climb.run || !kids.on) {
        hang = null;
        return;
      }
      hang.t += dt;
      const e = damp(12, dt);
      hang.x *= 1 - e;
      hang.z *= 1 - e;
      hang.y += (kids.floor - kids.tall - 0.06 - hang.y) * e;
      me.p.set(climb.x + m.x + hang.x, climb.gy + m.y + hang.y, climb.z + m.z + hang.z);
      me.v.set(0, 0, 0);
      kids.hop.mode = 'glide';
      kids.hop.vy = 0;
      kids.hop.t = 0;
      if (press1 && hang.t > 0.25) {
        const s = Math.min(1, 9 / Math.max(1, Math.hypot(m.vx, m.vz)));
        letgo = { t: 0, x: m.vx * s, z: m.vz * s };
        kids.fling(4.2);
        hang = null;
        snd.pop(0.8);
        snd.flap(0.5);
      }
      return;
    }
    if (letgo) {
      letgo.t += dt;
      if (kids.hop.mode === 'ground' || letgo.t > 1.2) {
        if (letgo.t > 0.15) letgo = null;
      } else {
        me.v.x += letgo.x * 0.1 * Math.max(0, 1 - letgo.t);
        me.v.z += letgo.z * 0.1 * Math.max(0, 1 - letgo.t);
        const q = Math.hypot(me.v.x, me.v.z);
        if (q > 10) {
          me.v.x *= 10 / q;
          me.v.z *= 10 / q;
        }
      }
    }
    for (const c of mag.lift.items)
      if (
        go &&
        kids.on &&
        mag.lift.hits(c) &&
        Math.hypot(px - c.p.x, pz - c.p.z) < 0.72 &&
        Math.abs(py - kids.floor - c.p.y) < 0.6 &&
        kids.hop.mode === 'ground'
      ) {
        kids.fling(4);
        me.v.x = -7;
        snd.clunk(0.9);
        X.jolt(0.4);
      }
  }

  // ---- living
  const api = {
    furnish,
    spots,
    lore,
    get ready() {
      return ready;
    },
    get climb() {
      return climb;
    },
    get mag() {
      return mag;
    },
    get hang() {
      return hang;
    },
    get cans() {
      return cans;
    },
    get dead() {
      return dead;
    },
    get cars() {
      return cars;
    },
    get tower() {
      return tower;
    },
    state,
    lit,
    count,
    next,
    COST,
    total: LORE.length,
    left: s => s.need - state().b[s.i],
    ready2: s => s.i === next(),
    refuse(s) {
      snd.no();
      const n = next();
      say(
        s.i === 6
          ? `The tower wants all six barrels burning first: ${6 - count()} to go.`
          : `It will not catch. The numbers want to be counted: look for number ${n + 1}.`,
        5
      );
    },
    feed(s) {
      const g = state();
      g.b[s.i]++;
      snd.note((g.b[s.i] - 1) % 10, 0.08);
      if (!lit(s.i)) return false;
      snd.chord([0, 2, 4, 7], 0.08);
      if (s.i === 6) {
        seq = 0;
        X.cine({ t: 0, d: 9, at: V(tower.x - 15, 7, tower.z + 21), to: V(tower.x, 17, tower.z) });
      } else {
        const n = count();
        say(SAY[s.i] + (n < 6 ? ` ${n} of 6.` : ''), 6);
        flare = 1;
        if (n === 6)
          X.later(5, () => {
            say('RIPIO remembers. The machines can hear you. Bring 25 fireflies to the radio tower.', 9);
            snd.chord([0, 2, 3, 5, 7, 9], 0.09, 0.17);
            snd.rumble(0.5);
          });
      }
      return true;
    },
    see(see) {
      if (me.p.x < 40) return;
      const g = state();
      for (const s of spots) if (!lit(s.i)) see(s.p, s.i === 6 ? 5 : 4, 0, { rip: s, p: s.p });
      for (const l of lore)
        if (!l.dream && (l.p.x < 180 || ready))
          see(l.p, l.r, g.seen.includes(l.id) ? 1.5 : 0.4, {
            x: () => api.read(l),
            say: g.seen.includes(l.id) ? 'Look again' : 'Look closer',
            p: l.p
          });
      for (const d of dead)
        if (!g.on.includes(d.i)) see(d.p, 3.4, 0, { x: () => api.wake(d), say: 'Knock it awake', p: d.p });
    },
    read(l) {
      const g = state(),
        first = !g.seen.includes(l.id);
      if (first) {
        g.seen.push(l.id);
        snd.chord([0, 3, 5, 8]);
        X.pay(l.p.clone(), 5);
        if (g.seen.length === LORE.length)
          X.later(0.5, () => {
            say('You have read the whole yard. The tinkerers would have hired you.', 7);
            X.pay(me.p.clone(), 60);
          });
      }
      X.card(l.L, g.seen.length, LORE.length);
      X.store();
    },
    wake(d) {
      const g = state();
      if (g.on.includes(d.i)) return;
      g.on.push(d.i);
      d.t = 0;
      snd.crackle(1);
      snd.chord([3, 6, 8], 0.06, 0.1);
      X.pay(d.p.clone(), 10);
      say(
        g.on.length < 4
          ? `A dead light, and it only needed a knock. ${g.on.length} of 4.`
          : 'The last dead light. All four were only sleeping.',
        5
      );
      if (g.on.length === 4) X.pay(d.p.clone(), 30);
      X.store();
    },
    // things a seed can hit
    *marks() {
      if (!ready || me.p.x < 170 || me.p.z > 6) return;
      for (const d of dead) if (!state().on.includes(d.i)) yield [d.p, 0.6, () => api.wake(d)];
      if (cans)
        for (const c of cans.L)
          if (c.t < 0)
            yield [
              t2
                .copy(c.h)
                .setY(c.h.y + 0.15)
                .clone(),
              0.24,
              () => hitCan(c)
            ];
      for (const c of cars)
        if (c.c.distanceTo(me.p) < 40)
          yield [
            c.c,
            1.15,
            () => {
              alarm = { c, t: 0, n: 0 };
              snd.clunk(0.8);
            }
          ];
    },
    light(put, eye, T) {
      if (!ready || eye.x < 150 || eye.z > 8) return false;
      const F = 1 + Math.sin(T * 9) * 0.09 + Math.sin(T * 17) * 0.06,
        L = [];
      for (const s of spots)
        if (s.k > 0.02)
          L.push(
            s.i === 6
              ? [tower.top, 46, REDC, 1.5 * s.k * (0.6 + 0.4 * Math.sin(T * 2)), 0]
              : [s.p, 17, FIREC, 2 * s.k * F * (1 + flare * 0.4), 0]
          );
      for (const d of dead) if (d.k > 0.02) L.push([d.p, 15, COOL, 1.7 * d.k, 0]);
      const wk = 0.75 + (0.35 * count()) / 6;
      for (const l of lamps) L.push([l.p, 12, WARM, 1.5 * wk, 0]);
      for (const w of WIRES)
        L.push([
          w.p,
          10,
          WIREC.setRGB(...TINT.of(0)).lerp(WARM, TINT.set === 'party' ? 0.6 : 0.25),
          1.2 + TINT.beat * 0.5,
          0
        ]);
      for (const q of L) q[4] = q[0].distanceTo(eye);
      L.sort((a, b) => a[4] - b[4]);
      const edge = L[13] ? L[13][4] : 90;
      for (let i = 0; i < 13; i++) {
        const q = L[i];
        if (!q) {
          put(i + 1, me.p, 1, WARM, 0);
          continue;
        }
        tmp.copy(q[0]);
        tmp.y += 0.4;
        put(i + 1, tmp, q[1], q[2], q[3] * cl((Math.min(75, edge) - q[4]) / 12));
      }
      return true;
    },
    tick(dt, T, go) {
      if (!ready) return;
      const g = state(),
        here = me.p.x > 176 && me.p.z < 6;
      flare *= Math.exp(-dt);
      if (go && here && !g.far) {
        g.far = 1;
        X.store();
        snd.chord([0, 3, 5, 7], 0.08, 0.12);
        say('RIPIO. The tinkerers\u2019 junkyard, where trash was treasure.', 6);
        X.later(7, () =>
          say('Six barrels, numbered by hand. Light them in order, starting with number 1, south by the crane.', 8)
        );
      }
      runCrane(dt, go);
      for (const s of spots) s.k += ((lit(s.i) ? 1 : 0) - s.k) * damp(1.8, dt);
      for (const d of dead) {
        const o = g.on.includes(d.i);
        d.t += dt;
        d.k += ((o ? (d.t < 1.8 && Math.sin(d.t * 41) * Math.sin(d.t * 13) > 0.1 ? 0.2 : 1) : 0) - d.k) * damp(14, dt);
      }
      if (seq >= 0) {
        const was = seq;
        seq += dt;
        const q = t => was < t && seq >= t;
        if (q(0.3)) snd.hum(1);
        if (q(1.2)) {
          snd.crackle(1);
          say('The needle on the box jumps.', 3);
        }
        if (q(3)) {
          snd.chord([0, 2, 4, 5, 7, 9], 0.1, 0.2);
          X.jolt(0.6);
          say('The junkyard tower answers. More of them out there.', 7);
        }
        if (q(6)) {
          snd.hum(0);
          alarm = { c: cars[0], t: 0, n: 0, all: 1 };
          X.pay(V(tower.x, 3, tower.z + 3), 80);
        }
        if (seq > 9) seq = -1;
      }
      if (alarm) {
        const a = alarm;
        a.t += dt;
        const n = Math.floor(a.t / 0.42);
        if (n !== a.n && n < 8) {
          a.n = n;
          snd.note(n % 2 ? 1 : 4, 0.07 * cl(1.3 - a.c.c.distanceTo(me.p) / 40, 0.15), 0.3);
        }
        if (a.t > 3.6) alarm = null;
      }
      if (cans)
        for (const c of cans.L)
          if (c.t >= 0) {
            c.t += dt;
            if (c.t < 3) {
              c.v.y -= 12 * dt;
              c.p.addScaledVector(c.v, dt);
              c.s += dt * 11;
              const y = W.heightAt(c.p.x, c.p.z) + 0.05;
              if (c.p.y < y) {
                c.p.y = y;
                if (c.v.y < -1) snd.tink(0.35);
                c.v.y *= -0.35;
                c.v.x *= 0.5;
                c.v.z *= 0.5;
              }
            } else if (c.t > 90) {
              c.t = -1;
              c.p.copy(c.h);
              c.s = 0;
            }
          }
    },
    show(dt, T, eye) {
      if (!ready || eye.x < 84) return;
      for (const s of spots)
        if (s.T) {
          const d = s.p.distanceTo(eye) < 90;
          for (const [j, q] of s.T.entries()) {
            const e = s.k * (1 + Math.sin(T * (5 + j) + j * 2) * 0.05);
            q.f.visible = d && e > 0.02;
            q.f.scale.set(q.w * (0.5 + 0.5 * e), Math.max(0.01, q.h * e), 1);
          }
          for (const m of s.M) m.uniforms.k.value = Math.min(1, s.k * 1.5);
        }
      const t = spots[6].k;
      tower.bulb.material.color.setRGB(0.12 + 5 * t * (0.55 + 0.45 * Math.sin(T * 2)), 0.03 + 0.4 * t, 0.02 + 0.2 * t);
      if (cans) {
        cans.L.forEach((c, i) => {
          cans.q.setFromEuler(cans.e.set(c.s, 0, c.s * 0.7));
          cans.m.setMatrixAt(i, cans.o.compose(c.p, cans.q, tmp.set(1, 1, 1)));
        });
        cans.m.instanceMatrix.needsUpdate = true;
      }
    },
    draw(dot, T, eye) {
      const g = state();
      for (const l of lore) {
        const d = l.p.distanceTo(eye);
        if (l.dream || d > 45 || (l.p.x > 180 && !ready)) continue;
        const s = g.seen.includes(l.id);
        dot(
          tmp.copy(l.p).setY(l.p.y + (l.p.x > 180 ? 1.5 : 1.2) + Math.sin(T * 1.4 + l.p.x) * 0.12),
          s ? 0.4 : 1,
          0.6,
          0.85,
          1,
          (s ? 0.2 : 0.6) * cl((45 - d) / 12)
        );
      }
      if (!ready || eye.x < 84) return;
      const n = next();
      for (const s of spots) {
        if (!lit(s.i)) {
          dot(s.p, 2.2 + Math.sin(T * 1.6 + s.i) * 0.25, 1, 0.5, 0.13, s.i === n ? 0.5 : 0.16);
          if (s.i === n && me.p.x > 176 && me.p.z < 6)
            for (let i = 0; i < 11; i++) {
              const u = (T * 0.22 + i / 11) % 1;
              dot(
                tmp.set(s.p.x + Math.sin(u * 9 + i) * 0.22, s.p.y + 0.5 + u * 13, s.p.z + Math.cos(u * 9 + i) * 0.22),
                0.9 * (1 - u) + 0.25,
                1,
                0.62,
                0.22,
                Math.sin(u * Math.PI) * 0.9
              );
            }
        } else if (s.i < 6) {
          dot(s.p, 3, 1, 0.6, 0.22, 0.34 * s.k);
          for (let i = 0; i < 9; i++) {
            const a = (T * 0.2 + i / 9) % 1;
            dot(
              tmp.set(
                s.p.x + Math.sin(i * 7 + T * 0.9 + a * 3) * (0.1 + a * 0.4),
                s.p.y + 0.3 + a * 2.2,
                s.p.z + Math.cos(i * 5 + T * 0.7) * (0.1 + a * 0.35)
              ),
              0.08,
              1,
              0.5,
              0.15,
              (1 - a) * Math.min(1, a * 8) * s.k
            );
          }
        }
      }
      for (const l of lamps) dot(l.p, 1.7, 1, 0.72, 0.36, 0.32);
      for (let i = 0; i < BULBS.length; i++) {
        const q = BULBS[i],
          d = Math.abs(q.x - me.p.x) + Math.abs(q.z - me.p.z);
        if (d < 52) {
          const f = Math.min(1, (52 - d) / 12) * (1 + 0.12 * Math.sin(T * 3 + i * 2.1));
          const c = TINT.of(i),
            z = 1 + TINT.beat * (0.35 + 0.35 * ((i + TINT.n) % 2));
          dot(q, 0.62 * z, c[0], c[1], c[2], 0.5 * f * z);
          dot(q, 0.2, 0.5 + c[0] * 0.5, 0.5 + c[1] * 0.5, 0.45 + c[2] * 0.5, 0.95 * f);
        }
      }
      for (const d of dead)
        d.k > 0.02
          ? dot(d.p, 3, 1, 0.85, 0.6, 0.5 * d.k)
          : dot(d.p, 1.1, 0.7, 0.85, 1, 0.14 + 0.1 * Math.sin(T * 2 + d.i));
      if (lit(6)) {
        const t = spots[6].k;
        dot(tower.top, 6, 1, 0.25, 0.18, 0.5 * t * (0.55 + 0.45 * Math.sin(T * 2)));
        for (let r = 0; r < 3; r++) {
          const u = (T * 0.16 + r / 3) % 1;
          for (let i = 0; i < 26; i++) {
            const a = (i / 26) * TAU + r;
            dot(
              tmp.set(tower.top.x + Math.cos(a) * u * 26, tower.top.y + u * 2, tower.top.z + Math.sin(a) * u * 26),
              0.5,
              1,
              0.45,
              0.3,
              (1 - u) * 0.55 * t
            );
          }
        }
      }
      const blinkOn = alarm && Math.floor(alarm.t / 0.42) % 2 === 0,
        awake = lit(6);
      for (const c of cars) {
        const d = c.c.distanceTo(eye);
        if (d > 48) continue;
        const ring = alarm && (alarm.all || alarm.c === c) && blinkOn;
        if (!ring && !awake) continue;
        const k = (ring ? 1 : 0.32) * cl((48 - d) / 14);
        dot(c.a, ring ? 2.2 : 1.2, 1, 0.9, 0.62, k);
        dot(c.b, ring ? 2.2 : 1.2, 1, 0.9, 0.62, k);
        if (ring) {
          dot(c.q, 1.6, 1, 0.2, 0.1, k);
          dot(c.w, 1.6, 1, 0.2, 0.1, k);
        }
      }
    },
    // the yard has a page of its own on the map
    map(x, w) {
      const q = w / 40,
        P = p => [((p.x - RIP.x) / RIP.s + 1) * q, ((p.z - RIP.z) / RIP.s + 1) * q];
      x.fillStyle = '#17302b';
      x.fillRect(0, 0, w, w);
      MAP.rows.forEach((r, j) =>
        [...r].forEach((c, i) => {
          x.fillStyle = /[BCDFEVHMNOIJKL]/.test(c)
            ? '#3c3b42'
            : /[gfm]/.test(c)
              ? '#3c4c2e'
              : /[ln]/.test(c)
                ? '#40342a'
                : '#54483a';
          x.fillRect((i + 1) * q, (j + 1) * q, q + 1, q + 1);
        })
      );
      x.fillStyle = 'rgba(8,16,20,.25)';
      x.fillRect(0, 0, w, w);
      // the streets, as pale as they are on the ground
      x.strokeStyle = x.fillStyle = '#b59a72';
      x.lineWidth = ((2 * HW) / RIP.s) * q;
      x.lineCap = x.lineJoin = 'round';
      for (const l of LANES) {
        x.beginPath();
        for (const [u, v] of l) x.lineTo(...P({ x: u, z: v }));
        x.stroke();
      }
      for (const [u, v, r] of SQUARES) {
        x.beginPath();
        x.arc(...P({ x: u, z: v }), (r / RIP.s) * q, 0, 7);
        x.fill();
      }
      for (const o of stand2()) {
        const big = /warehouse/.test(o.k)
            ? 2.8
            : /^(car-pile|garage|cont|stacked|office|oops|junk-store|shack|workshop|chimney|radio|flatbed|van|box)/.test(
                  o.k
                )
              ? 1.35
              : /^(car-|pickup|silo|water|crush|conv|excav|shed)/.test(o.k)
                ? 0.95
                : 0.4,
          [a, b] = P(o);
        x.save();
        x.translate(a, b);
        x.rotate(-o.a);
        x.fillStyle = /^(car|van|pickup|flat)/.test(o.k) ? '#6f8f94' : /cont|stack/.test(o.k) ? '#a8593c' : '#8d7558';
        x.fillRect(-big * q * 0.5, -big * q * 0.33, big * q, big * q * 0.66);
        x.restore();
      }
      return P;
    }
  };
  const stand2 = () => rip.stand,
    hitCan = c => {
      c.t = 0;
      c.v
        .set(c.h.x - me.p.x, 0, c.h.z - me.p.z)
        .normalize()
        .multiplyScalar(4.5);
      c.v.y = 4.5;
      snd.tink(1);
      X.pay(c.h.clone(), 2);
      if (cans.L.filter(o => o.g === c.g).every(o => o.t >= 0)) {
        snd.coin(1);
        say('All three cans. Clean.', 3);
        X.pay(c.h.clone(), 12);
      }
    };
  return api;
}
