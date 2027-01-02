// The people who stayed in Jesterday: Hooded Kid who tinkers, Not-A-Number who keeps the ledger, jada1437 who walks between the camps, and two Jester clerics who bring tea.
import * as THREE from 'three';
import { Build } from './models.js';
import { Ring } from './look.js';
import { cloth, on } from './kit.js';
import { ell, cap, chain, both, sculpt, hue, blend, sm, fleck } from './sculpt.js';
import { skinOf, onto, stick, stroke, square, oval, star } from './jestfolk.js';
import { paced } from './jestkit.js';
import { makeKid, trousers, shoe, knit, bell, frame, porthole } from './jestkid.js';
const TAU = Math.PI * 2,
  GOLD = '#d6a437',
  V = (x, y, z) => new THREE.Vector3(x, y, z);
// what they say, from what the place remembers
export const SAY = {
  hooded: [
    "You found us. Most people follow the music, and there hasn't been any.",
    'I tinker in the patched tent. Jesters only, and you have to ask. So, ask.',
    'Tink and I swapped blueprints in there. Little clicks and whispering, all night.',
    'When somebody felt low I sent the clerics over with a cup. Works better than a speech.',
    'Behind the big tent it gets quiet. Stay a moment. The trees are still talking.'
  ],
  nan: [
    "I'm Not-A-Number. It's a name, not a mistake. I checked. Twice.",
    'Hooded Kid built the Treasury. I kept the ledger. Every page is full.',
    'We pulled the raffle every week. Somebody always won something. I made sure of it.',
    'Tink dropped in a chunk up front and showed everyone how to give. Page one. Look.',
    'The King of Capz still owes us one laugh. I wrote it down.'
  ],
  jada: [
    "jada1437. I walk. Camp to camp, the long way, because that's where things are.",
    'I found a cave on one of those walks. Somebody had painted it. Nobody had named it.',
    'So I named it the home of Jester Juice. The King of Capz laughed at that.',
    'The cave laughed back. Go in and try it.',
    "There's a drip in there that keeps time. I set my steps by it."
  ],
  cleric1: [
    "Careful, it's hot. That's the point of it.",
    'Hooded Kid sends us over when somebody feels low, or can not stop coughing.',
    'Tink said the Jesters had the yummiest teas. We had that stitched on a cushion.',
    'Sit on the rug. Nobody was ever sad on that rug for longer than one cup.'
  ],
  cleric2: [
    'The kettle never quite stops steaming. We think it likes company.',
    'I do the pouring. They do the being tall.',
    "It's pine, honey, and one thing I promised not to say. It's a sock. I'm joking.",
    'The warmth stays with you. Check again tomorrow. Still there.'
  ]
};
const plaid = (p, c, a, d, s) => {
  blend(c, hue(a), 0.55 * sm(0.55, 0.8, Math.sin(p[0] * s)) + 0.55 * sm(0.55, 0.8, Math.sin(p[1] * s)));
  blend(c, hue(d), 0.6 * sm(0.93, 0.98, Math.sin(p[0] * s + 1.9)) + 0.6 * sm(0.93, 0.98, Math.sin(p[1] * s + 1.9)));
};
const front = (F, z = 0.6) => onto(F, [0, 0, z], [0, 0, -1]),
  rear = (F, z = 0.6) => onto(F, [0, 0, -z], [0, 0, 1]),
  side = (F, s, z = 0.7) => onto(F, [s * z, 0, 0], [-s, 0, 0]);
const steam = (dot, v, T, n = 5, k = 1) => {
  for (let i = 0; i < n; i++) {
    const u = (T * 0.33 + i / n) % 1,
      p = v.clone();
    p.x += Math.sin(u * 5 + i * 2.1) * 0.035 * u * k;
    p.z += Math.cos(u * 4 + i * 1.7) * 0.03 * u * k;
    p.y += u * 0.34 * k;
    dot(p, (0.1 + 0.16 * u) * k, 0.85, 0.9, 0.95, 0.2 * Math.sin(u * Math.PI));
  }
};
// ------------------------------------------------------------------ Hooded Kid
const H = { hood: '#7c3f96', dark: '#55276c', line: '#e0922f', teal: '#2f9a94', rose: '#c9446a', cream: '#eadbb8' };
const hooded = {
  name: 'Hooded Kid',
  hold: [0.35, 0], // how freely each hand joins in when they talk
  lines: SAY.hooded,
  seed: 9300,
  iris: ['#d9861f', '#ffc857', '#5a2f10'],
  shine: 0.12,
  lid: '#9a86c8',
  rest: 0.05,
  lashes: [0.62],
  tilt: -0.05,
  work: [0.1, 0.5],
  face: {
    skin: '#b5a2dd',
    dark: '#7560a8',
    blush: '#d0709c',
    shade: 0.45,
    ears: 0,
    brow: '#2c1c4a',
    brows: [
      [0.105, 0.385, -0.014, 0.0125],
      [0.105, 0.4, -0.012, 0.0125]
    ],
    smile: [
      [-0.052, 0.098],
      [-0.02, 0.083],
      [0.025, 0.082],
      [0.072, 0.108]
    ],
    freckles: [
      [-0.19, 0.19],
      [-0.165, 0.172],
      [-0.2, 0.165],
      [0.19, 0.19],
      [0.165, 0.172],
      [0.2, 0.165]
    ],
    fcol: '#6c68b4'
  },
  legs(b) {
    const F = trousers(b, {
      col: '#3f6470',
      r: 0.106,
      bottom: 0.205,
      paint: (p, n, c) => blend(c, hue('#2a4650'), 0.5 * sm(0.9, 1.6, fleck(p[0] * 13, p[1] * 13, p[2] * 13)))
    });
    for (const s of [-1, 1]) {
      // turned-up ends showing a striped lining
      on(b, [s * 0.112, 0.215, -0.014], 0, () => {
        knit(b, 0, 0.109, 0.109, 0.022, H.cream, 26);
      });
      shoe(b, s * 0.115, s * 0.2, s < 0 ? SHOE.orange : SHOE.teal); // two that do not match
    }
    const f = front(F);
    b.mt = 5;
    stick(b, f, square(0.055, 0.05), H.rose, { at: [0.108, 0.36], n: 14, stitch: H.cream, lift: 0.007, nu: 28 });
    stick(b, f, square(0.042, 0.045), H.line, { at: [-0.11, 0.45], n: 12, stitch: '#3a2620', lift: 0.007, nu: 28 });
  },
  torso(b) {
    const S = [
      ell([0, 0.17, 0], [0.222, 0.25, 0.18], H.hood, 0.06),
      ell([0, 0.335, -0.01], [0.212, 0.115, 0.142], H.hood, 0.07),
      ell([0, -0.02, 0], [0.205, 0.07, 0.168], H.hood, 0.05)
    ];
    sculpt(b, S, 0.022, {
      grain: 0.45,
      box: [-0.3, -0.12, -0.25, 0.3, 0.5, 0.25],
      mt: 5,
      safe: 7,
      bump: (x, y, z) => 0.0035 * Math.sin(y * 46 + Math.sin(Math.atan2(x, z) * 3) * 1.8) * sm(0.3, 0.05, y),
      paint: (p, n, c) =>
        blend(c, hue(H.dark), 0.4 * sm(-0.1, -0.8, n.y) + 0.25 * sm(1, 1.6, fleck(p[0] * 11, p[1] * 11, p[2] * 11)))
    });
    knit(b, -0.06, 0.196, 0.16, 0.027, H.dark, 46);
    const F = skinOf(S),
      f = front(F);
    // the big pocket everything lives in
    b.mt = 5;
    const P = a => square(0.135, 0.075, 5)(a) * (Math.sin(a) > 0 ? 1 - 0.22 * Math.abs(Math.cos(a)) ** 2 : 1);
    stick(b, f, P, '#96539f', { at: [0, 0.075], n: 30, stitch: H.line, lift: 0.02, nu: 44, nv: 7, sr: 0.0032 });
    stick(b, f, square(0.034, 0.03), H.teal, { at: [-0.155, 0.27], n: 10, stitch: H.cream, lift: 0.006, nu: 24 });
    // blueprint rolled up, and a spanner, looking out over the pocket
    b.mt = 1;
    b.beam([-0.07, 0.12, 0.165], [-0.1, 0.26, 0.222], 0.021, '#3f7fc4', { seg: 16 });
    b.beam([-0.1, 0.26, 0.222], [-0.1005, 0.2625, 0.2223], 0.0165, '#dff0ff', { seg: 14 });
    b.beam([-0.1006, 0.263, 0.2224], [-0.1008, 0.264, 0.2226], 0.01, '#3f7fc4', { seg: 12 });
    b.mt = 5;
    b.add(new Ring(0.0225, 0.004, 6, 18), H.rose, [-0.09, 0.2, 0.215], [Math.PI / 2 + 0.13, 0.2, 0]);
    b.mt = 4;
    on(b, [0.07, 0.185, 0.2], [0.28, 0, -0.2], () => {
      b.box(0.02, 0.1, 0.01, '#b9bec6', 0, -0.01, 0, [0, 0, 0], { bevel: 0.003 });
      b.add(new Ring(0.02, 0.0078, 7, 20, 4.6), '#b9bec6', [0, 0.055, 0], [0, 0, 1.57 + 0.84]);
    });
    // drawstrings with a bell on each end
    for (const s of [-1, 1]) {
      const a = f(s * 0.07, 0.39, 0.008),
        c = f(s * 0.085, 0.3, 0.012),
        d = f(s * 0.09, 0.235 + (s > 0 ? 0.03 : 0), 0.014);
      b.mt = 5;
      b.tube([a, c, d], 0.0075, 0.0075, H.line, { per: 6, seg: 8 });
      bell(b, d[0], d[1] - 0.03, d[2] + 0.014, 0.0235);
    }
    // on the back: the crown of the Jesters, sewn by hand
    const r = rear(F);
    b.mt = 5;
    stick(b, r, oval(0.085, 0.085), H.cream, { at: [0, 0.25], n: 26, stitch: H.line, lift: 0.006, nu: 40 });
    stick(b, r, star(3, 0.072, 0.03, Math.PI / 2 - TAU / 6), H.rose, { at: [0, 0.245], lift: 0.011, nu: 48 });
  },
  head(b) {
    const S = [
        ell([0, 0.3, -0.035], [0.356, 0.348, 0.345], H.hood, 0.05),
        ell([0, 0.0, -0.045], [0.235, 0.11, 0.2], H.hood, 0.09),
        chain(
          [
            [0, 0.5, -0.1],
            [0.01, 0.62, -0.25],
            [0.045, 0.58, -0.4],
            [0.085, 0.44, -0.46]
          ],
          [0.2, 0.125, 0.07, 0.036],
          H.hood,
          0.07
        ),
        ell([0, 0.285, -0.005], [0.306, 0.306, 0.292], H.dark, 0.015, { cut: 1 }),
        porthole(0, 0.265, 0.262, 0.28, 0, H.dark)
      ],
      F = skinOf(S);
    sculpt(b, S, 0.0235, {
      grain: 0.45,
      box: [-0.42, -0.15, -0.56, 0.42, 0.78, 0.36],
      mt: 5,
      safe: 7,
      bump: (x, y, z) => 0.003 * Math.sin(y * 30 + z * 42 + Math.sin(x * 14) * 1.5),
      paint: (p, n, c) =>
        blend(c, hue(H.dark), 0.4 * sm(-0.2, -0.9, n.y) + 0.22 * sm(1, 1.6, fleck(p[0] * 9, p[1] * 9, p[2] * 9)))
    });
    // the thick rolled edge, striped
    const f = front(F, 0.7),
      P = [];
    for (let i = 0; i <= 64; i++) {
      const a = (i / 64) * TAU,
        x = Math.cos(a) * 0.268,
        y = 0.265 + Math.sin(a) * 0.286,
        q = Math.sqrt(Math.max(0.02, 1 - (x / 0.356) ** 2 - ((y - 0.3) / 0.348) ** 2));
      P.push([x, y, -0.035 + 0.345 * Math.max(q, 0.44 - 0.1 * Math.sin(a)) - 0.004]);
    }
    b.mt = 5;
    for (let i = 0; i < 16; i++)
      b.tube(P.slice(i * 4, i * 4 + 5), 0.0285, 0.0285, i % 2 ? H.line : H.cream, { per: 1, seg: 10, vary: 0.02 });
    bell(b, 0.095, 0.375, -0.476, 0.042);
    // patches
    const l = side(F, 1),
      m = side(F, -1);
    b.mt = 5;
    stick(b, onto(F, [0.7, 0.42, -0.05], [-1, 0, 0]), square(0.075, 0.065), H.teal, {
      n: 16,
      stitch: H.cream,
      lift: 0.007,
      nu: 30,
      nv: 6
    });
    stick(b, onto(F, [-0.7, 0.3, -0.12], [1, 0, 0]), square(0.065, 0.08), H.rose, {
      n: 16,
      stitch: H.cream,
      lift: 0.007,
      nu: 30,
      nv: 6
    });
    stick(b, onto(F, [-0.13, 0.9, -0.02], [0.1, -1, 0], { up: [0, 0, -1] }), square(0.06, 0.055), H.line, {
      n: 14,
      stitch: H.dark,
      lift: 0.007,
      nu: 28,
      nv: 6
    });
    // a watchmaker's glass on a strap, pushed up
    const q = f(-0.1, 0.56, 0.03);
    b.mt = 5;
    const B = [];
    for (let i = 0; i <= 30; i++) {
      const a = -1.75 + (i / 30) * 3.5,
        d = V(Math.sin(a), 0.1, Math.cos(a));
      const g = onto(F, [d.x * 0.9, 0.53 + d.z * 0.02, -0.04 + d.z * 0.9], [-d.x, 0, -d.z]);
      B.push(g(0, 0, 0.004));
    }
    for (let i = 0; i < 30; i++) b.beam(B[i], B[i + 1], 0.0125, '#7a4424', { seg: 8 });
    on(b, q, [-0.62, -0.2, 0], () => {
      b.mt = 4;
      b.cyl(0.052, 0.062, 0.075, '#8a5a2c', 0, 0, 0, [Math.PI / 2, 0, 0], { seg: 30 });
      b.cyl(0.062, 0.062, 0.03, GOLD, 0, 0, 0.042, [Math.PI / 2, 0, 0], { seg: 30 });
      b.add(new Ring(0.054, 0.0105, 8, 30), GOLD, [0, 0, 0.06]);
      b.mt = 1;
      b.blob(0.05, '#58c4c8', 0, 0, 0.05, [1, 1, 0.34], { vary: 0, rough: 0, glow: 0.15 });
      b.blob(0.012, '#ffffff', -0.018, 0.02, 0.0645, [1.3, 0.8, 0.25], { vary: 0, rough: 0, glow: 0.4 });
    });
  },
  // right: a small screwdriver. left: a brass something with its insides showing
  right: {
    E: [-0.07, -0.19, 0.03],
    W: [0.055, -0.175, 0.205],
    d: [-0.1, 0.05, 0.9],
    n: [0.25, -0.9, 0.05],
    curl: 0.95,
    thumb: -1,
    sleeve: { col: H.hood, cuff: H.dark, r: [0.098, 0.088, 0.075] },
    prop(b) {
      b.mt = 7;
      b.beam([-0.055, 0.1, 0.045], [0.03, 0.1, 0.045], 0.017, H.rose, { seg: 14 });
      b.blob(0.0185, H.rose, -0.056, 0.1, 0.045, [1, 1, 1], { rough: 0 });
      b.mt = 4;
      b.beam([0.03, 0.1, 0.045], [0.125, 0.1, 0.045], 0.0062, '#c9ced6', { seg: 10 });
      b.beam([0.125, 0.1, 0.045], [0.138, 0.1, 0.045], 0.0062, '#c9ced6', { r2: 0.002, seg: 8 });
    }
  },
  left: {
    E: [0.06, -0.2, 0.03],
    W: [-0.06, -0.19, 0.205],
    d: [-0.35, 0.05, 0.75],
    n: [0, 1, 0],
    curl: 0.42,
    sleeve: { col: H.hood, cuff: H.dark, r: [0.098, 0.088, 0.075] },
    prop(b) {
      b.mt = 4;
      b.cyl(0.05, 0.054, 0.036, '#a8762a', 0, 0.075, 0.052, [Math.PI / 2, 0, 0], { seg: 32 });
      b.add(new Ring(0.05, 0.0075, 8, 32), GOLD, [0, 0.075, 0.07]);
      b.cyl(0.046, 0.046, 0.006, '#3a2a1c', 0, 0.075, 0.068, [Math.PI / 2, 0, 0], { seg: 28 });
    }
  },
  extra({ S, arms, draw }) {
    // the wheels inside it that he can not leave alone
    const hold = S.group(0, 0, 0, arms[1]),
      cogs = [],
      { W, d, n } = hooded.left;
    hold.applyMatrix4(
      frame(W, d, n).multiply(new THREE.Matrix4().makeRotationX(Math.PI / 2).setPosition(0, 0.075, 0.0765))
    );
    for (const [i, x, y, r, m, c] of [
      [0, -0.014, 0.01, 0.024, 10, GOLD],
      [1, 0.02, -0.014, 0.0165, 7, '#c9ced6']
    ]) {
      const g = S.group(x, 0, y, hold);
      draw(20 + i, g, b => {
        b.mt = 4;
        b.cyl(r, r, 0.007, c, 0, 0, 0, [0, 0, 0], { seg: 22 });
        for (let k = 0; k < m; k++) {
          const a = (k / m) * TAU;
          b.box(0.0065, 0.007, 0.0085, c, Math.sin(a) * (r + 0.002), 0, Math.cos(a) * (r + 0.002), [0, a, 0]);
        }
        b.cyl(0.004, 0.004, 0.014, '#5a3a1a', 0, 0.002, 0, [0, 0, 0], { seg: 8 });
      });
      g.userData.s = i ? -10 / 7 : 1;
      cogs.push(g);
    }
    return cogs;
  },
  idle({ T, arms, extra, hi, speaks, dt }) {
    // three little turns of the screwdriver, a pause, three more
    const u = (T * 0.55) % 1,
      go = Math.min(1, Math.min(u * 8, Math.max(0, 0.62 - u) * 8)) * (1 - hi),
      w = Math.sin(T * 13) * go;
    arms[0].rotation.x += 0.016 * w - 0.05 * (1 - go) - hi * 0.25;
    arms[0].rotation.y += 0.05 * go - hi * 0.3;
    arms[1].rotation.x += 0.01 * w - 0.02 * Math.sin(T * 0.7);
    for (const g of extra) g.rotation.y = Math.sin(T * 1.1) * 2.4 * g.userData.s;
  }
};
const SHOE = {
  orange: { col: '#d2692a', toe: '#eadbb8', sole: '#efe4cc', stripe: '#3f6470', lace: '#f7eedb', high: 0.2 },
  teal: { col: '#2f8f8a', toe: '#eadbb8', sole: '#efe4cc', stripe: '#c9446a', lace: '#f0c04a', high: 0.2 },
  brown: { col: '#7d4a2a', toe: '#a8683a', sole: '#3a2c28', stripe: '#d9b98a', lace: '#f0c04a', high: 0.2 },
  plum: { col: '#7a3468', toe: '#c9688f', sole: '#d8c8a4', stripe: '#e0922f', lace: '#f7eedb', high: 0.17 },
  red: { col: '#c23b3b', toe: '#f0dfbe', sole: '#efe4cc', stripe: '#2f8f8a', lace: '#f7eedb', high: 0.17 }
};
// ------------------------------------------------------------------ Not-A-Number
const N = { shirt: '#efe2c4', line: '#c8492f', vest: '#6a2f52', vest2: '#4d1f3c', ink: '#26324a', green: '#3fae62' };
const curl = (b, a, d, r, n, t, col, lean = [0, 0, 0]) => {
  // one corkscrew of hair from a along d
  const A = V(...a),
    D = V(...d),
    u = D.clone().normalize(),
    x = V(0.3, 0.2, 1).cross(u).normalize(),
    y = u.clone().cross(x),
    P = [];
  const m = Math.round(n * 9);
  for (let i = 0; i <= m; i++) {
    const k = i / m,
      w = k * n * TAU,
      q = r * Math.min(1, k * 4) * (1 - k * 0.35);
    P.push(
      A.clone()
        .addScaledVector(D, k)
        .addScaledVector(V(...lean), k * k)
        .addScaledVector(x, Math.cos(w) * q)
        .addScaledVector(y, Math.sin(w) * q)
        .toArray()
    );
  }
  b.tube(P, t, t * 0.55, col, { per: 1, seg: Build.lite ? 5 : 6 });
};
const nan = {
  name: 'Not-A-Number',
  hold: [0.7, 0], // how freely each hand joins in when they talk
  lines: SAY.nan,
  seed: 9340,
  iris: ['#2f7f5f', '#7fd69a', '#16382c'],
  rest: 0.0,
  tilt: 0.06,
  lashes: [0.6],
  work: [0.18, 0.55],
  face: {
    skin: '#f0b59a',
    dark: '#b9675a',
    blush: '#e2604f',
    brow: '#8a4b1f',
    brows: [
      [0.1, 0.41, -0.02, 0.012],
      [0.1, 0.425, -0.006, 0.012]
    ],
    smile: [
      [-0.05, 0.096],
      [-0.012, 0.088],
      [0.03, 0.09],
      [0.062, 0.104]
    ],
    freckles: [
      [-0.05, 0.19],
      [-0.03, 0.2],
      [0.045, 0.192],
      [0.028, 0.203],
      [0.06, 0.18],
      [-0.066, 0.178]
    ],
    fcol: '#c77a5c'
  },
  legs(b) {
    trousers(b, {
      col: '#35507a',
      r: 0.098,
      bottom: 0.19,
      h: 0.0165,
      paint: (p, n, c) => plaid(p, c, '#26395c', '#d9a441', 50)
    });
    for (const s of [-1, 1]) {
      on(b, [s * 0.112, 0.2, -0.014], 0, () => knit(b, 0, 0.1, 0.1, 0.019, '#26395c', 24));
      // odd socks showing
      b.mt = 5;
      b.cyl(0.072, 0.074, 0.1, s < 0 ? N.green : '#e0922f', s * 0.114, 0.215, -0.02, [0, 0, 0], { seg: 24 });
      shoe(b, s * 0.115, s * 0.24, { ...SHOE.brown, high: 0.165 });
    }
  },
  torso(b) {
    const S = [
      ell([0, 0.17, 0], [0.198, 0.24, 0.158], N.shirt, 0.06),
      ell([0, 0.335, -0.01], [0.2, 0.108, 0.13], N.shirt, 0.07),
      ell([0, -0.02, 0], [0.188, 0.07, 0.15], N.shirt, 0.05)
    ];
    const F0 = skinOf(S);
    sculpt(b, S, 0.022, {
      grain: 0.45,
      box: [-0.28, -0.12, -0.24, 0.28, 0.48, 0.24],
      mt: 5,
      safe: 7,
      paint: (p, n, c) => blend(c, hue('#c9b184'), 0.4 * sm(0, -0.8, n.y))
    });
    // waistcoat: open in front, a little too big
    b.mt = 5;
    cloth(
      b,
      (u, v) => {
        const w = 0.2 + 0.1 * v * v + 0.35 * sm(0.72, 1, v),
          a = w + u * (TAU - 2 * w),
          y = -0.085 + v * 0.49,
          k = onto(F0, [Math.sin(a) * 0.6, y, Math.cos(a) * 0.6], [-Math.sin(a), 0, -Math.cos(a)]);
        return k(0, 0, 0.016 + 0.005 * Math.sin(a * 5) * (1 - v));
      },
      Build.lite ? 34 : 56,
      Build.lite ? 12 : 18,
      (u, v) => (u < 0.03 || u > 0.97 || v < 0.06 ? GOLD : Math.floor(u * 28) % 2 ? N.vest : N.vest2),
      { th: 0.007 }
    );
    const f = front(F0);
    b.mt = 5;
    for (const x of [-0.075, -0.045, -0.015, 0.015, 0.045, 0.075])
      stroke(
        b,
        f,
        [
          [x, 0.38 - Math.abs(x) * 0.3],
          [x, 0.16],
          [x, -0.07]
        ],
        0.0085,
        N.line,
        { lift: 0.003, even: 1, n: 16, m: 2 }
      );
    b.mt = 4;
    for (const [s, y] of [
      [1, 0.03],
      [1, 0.12],
      [1, 0.21]
    ]) {
      const p = f(s * (0.07 + (y - 0.03) * 0.13), y, 0.026);
      b.cyl(0.0155, 0.0155, 0.008, GOLD, ...p, [Math.PI / 2, 0, 0.1], { seg: 18 });
    }
    // the badge: not equal
    b.mt = 7;
    const q = f(-0.125, 0.25, 0.028);
    on(b, q, [-0.12, -0.6, 0.1], () => {
      b.cyl(0.046, 0.046, 0.012, N.ink, 0, 0, 0, [Math.PI / 2, 0, 0], { seg: 32 });
      b.add(new Ring(0.046, 0.0055, 7, 32), GOLD, [0, 0, 0.005]);
      for (const y of [-0.012, 0.012]) b.beam([-0.025, y, 0.009], [0.025, y, 0.009], 0.0052, '#f7eedb', { seg: 7 });
      b.beam([-0.016, -0.028, 0.0105], [0.016, 0.028, 0.0105], 0.0052, N.line, { seg: 7 });
    });
    // bow tie
    for (const s of [-1, 1])
      sculpt(
        b,
        [ell([s * 0.045, 0.405, 0.15], [0.042, 0.032, 0.02], N.green, 0.01, { rot: [0, 0, s * 0.16] })],
        0.0095,
        {
          box: [s * 0.045 - 0.06, 0.355, 0.12, s * 0.045 + 0.06, 0.455, 0.185],
          mt: 5,
          grain: 0.45,
          bump: (x, y) => 0.0025 * Math.sin(Math.atan2(y - 0.405, Math.abs(x)) * 16),
          paint: (p, n, c) => blend(c, hue('#f7eedb'), sm(0.55, 0.7, Math.sin(p[0] * 190) * Math.sin(p[1] * 190)))
        }
      );
    b.mt = 5;
    b.blob(0.0165, '#2c8a4a', 0, 0.405, 0.165, [1, 1.15, 0.9], { rough: 0 });
    // belt with a roll of raffle tickets, its tail hanging down
    b.add(new Ring(0.19, 0.017, 7, 40), '#7a4424', [0, -0.065, 0], [Math.PI / 2, 0, 0], [1, 0.815, 1.4]);
    on(b, [-0.2, -0.085, 0.125], [0, 0.95, 0], () => {
      b.mt = 1;
      b.cyl(0.072, 0.072, 0.046, '#e88a3c', 0, 0, 0, [0, 0, Math.PI / 2], { seg: 32 });
      for (const r of [0.062, 0.05, 0.038])
        for (const s of [-1, 1]) b.add(new Ring(r, 0.0026, 5, 30), '#b85f22', [s * 0.0235, 0, 0], [0, Math.PI / 2, 0]);
      for (const s of [-1, 1]) b.cyl(0.022, 0.022, 0.052, '#5a3a1a', 0, 0, 0, [0, 0, Math.PI / 2], { seg: 16 });
      const tail = (u, v) => [(v - 0.5) * 0.046, 0.0 - u * 0.3, 0.073 + 0.02 * Math.sin(u * 5.2)];
      cloth(b, tail, 20, 3, (u, v) => (Math.abs(((u * 5) % 1) - 0.5) > 0.46 ? '#fff2d8' : '#e88a3c'), { th: 0.0016 });
      for (let i = 0; i < 5; i++) {
        const p = tail((i + 0.5) / 5, 0.5);
        b.add(new Ring(0.0115, 0.0026, 5, 14), '#8a3c12', [p[0], p[1], p[2] + 0.004]);
      }
    });
  },
  head(b) {
    const o = nan.face,
      F = skinOf([ell([0, 0.33, -0.03], [0.3, 0.262, 0.28], '#000', 0.05)]),
      HAIR = ['#b9652a', '#9a4c1c', '#d07c36'];
    // a scalp of hair, and out of it a scribble nobody has solved
    sculpt(
      b,
      [
        ell([0, 0.345, -0.045], [0.304, 0.262, 0.285], HAIR[0], 0.05),
        ell([0, 0.16, 0.2], [0.3, 0.235, 0.2], HAIR[1], 0.05, { cut: 1 }),
        ell([0, 0.0, 0], [0.33, 0.13, 0.4], HAIR[1], 0.05, { cut: 1 })
      ],
      0.023,
      {
        box: [-0.34, 0.06, -0.36, 0.34, 0.64, 0.28],
        mt: 5,
        grain: 0.45,
        safe: 7,
        bump: (x, y, z) => 0.008 * Math.sin(x * 38 + Math.sin(z * 26) * 2) * Math.sin(y * 34 + Math.sin(x * 21) * 2)
      }
    );
    b.mt = 1.15;
    const M = Build.lite ? 44 : 96;
    for (let i = 0; i < M; i++) {
      const v = 1 - (1.02 * (i + 0.5)) / M,
        a = i * 2.39996,
        s = Math.sqrt(1 - v * v),
        d = V(Math.cos(a) * s, v * 0.9 + 0.12, Math.sin(a) * s).normalize();
      if (d.z > 0.45 && d.y < 0.62) continue;
      const p = [d.x * 0.285, 0.34 + d.y * 0.24, -0.045 + d.z * 0.265],
        l = 0.05 + 0.012 * ((i * 7) % 5);
      curl(
        b,
        p,
        [d.x * l, d.y * l + 0.015, d.z * l],
        0.026 + 0.005 * (i % 3),
        1.1 + (i % 3) * 0.25,
        0.0165,
        HAIR[i % 3],
        [0, -0.03, 0]
      );
    }
    // the one on top that is a question mark
    b.tube(
      [
        [0.0, 0.664, 0.003],
        [0.008, 0.725, 0.005],
        [0.062, 0.77, 0.01],
        [0.07, 0.83, 0.015],
        [0.01, 0.868, 0.015],
        [-0.05, 0.84, 0.02],
        [-0.058, 0.795, 0.02]
      ],
      0.024,
      0.019,
      HAIR[2],
      { per: 6, seg: 9 }
    );
    b.mt = 7;
    b.blob(0.041, '#3fae62', 0, 0.632, 0, [1, 1, 1], { rough: 0 }); // and the bobble is its dot
    // green eyeshade on a leather band
    b.mt = 5;
    const band = [];
    for (let i = 0; i <= 44; i++) {
      const a = (i / 44) * TAU;
      band.push([Math.sin(a) * 0.312, 0.445 + 0.025 * Math.cos(a), -0.035 + Math.cos(a) * 0.29]);
    }
    for (let i = 0; i < 44; i++) b.beam(band[i], band[i + 1], 0.0185, '#7a4424', { seg: 8 });
    const brim = (u, v) => {
      const a = (u - 0.5) * 2.5,
        r = v * (0.17 * Math.cos(a * 0.62) ** 1.2);
      return [
        Math.sin(a) * (0.312 + r * 0.55),
        0.462 - v * 0.052 - 0.045 * (1 - Math.cos(a)),
        -0.035 + Math.cos(a) * 0.292 + r
      ];
    };
    b.mt = 1;
    cloth(b, brim, 30, 8, (u, v) => (v > 0.9 || u < 0.03 || u > 0.97 ? '#1f6e3c' : '#46c272'), {
      th: 0.0045,
      glow: 0.12,
      under: '#2f9a55'
    });
    b.mt = 4;
    for (const s of [-1, 1])
      b.blob(0.0105, GOLD, ...brim(0.5 + s * 0.4, 0.07).map((v, i) => v + (i === 1 ? 0.008 : 0)), [1, 0.6, 1], {
        rough: 0
      });
    // big round spectacles, one arm mended with string
    for (const s of [-1, 1]) {
      on(b, [s * 0.114, 0.252, 0.288], [0, s * 0.2, 0], () => {
        b.mt = 4;
        b.add(new Ring(0.098, 0.0085, 9, 46), '#c98f2a', [0, 0, 0]);
      });
      b.beam([s * 0.208, 0.262, 0.268], [s * 0.316, 0.262, 0.06], 0.0072, '#c98f2a', { seg: 8 });
      b.beam([s * 0.316, 0.262, 0.06], [s * 0.322, 0.27, -0.06], 0.0072, '#c98f2a', { seg: 8 });
    }
    b.tube(
      [
        [-0.018, 0.262, 0.305],
        [0, 0.276, 0.312],
        [0.018, 0.262, 0.305]
      ],
      0.0075,
      0.0075,
      '#c98f2a',
      { per: 5, seg: 8 }
    );
    b.mt = 5;
    for (let i = 0; i < 5; i++)
      b.add(new Ring(0.0115, 0.004, 5, 12), '#f7eedb', [0.214 + i * 0.006, 0.262, 0.256 - i * 0.0115], [0, 0.48, 0.1]);
    // a pencil kept behind one ear
    on(b, [-0.33, 0.335, 0.02], [0.28, 0.14, 0], () => {
      b.mt = 7;
      b.beam([0, 0, -0.1], [0, 0, 0.11], 0.0125, '#3f7fc4', { seg: 6 });
      b.mt = 2;
      b.beam([0, 0, 0.11], [0, 0, 0.142], 0.0122, '#efd3a0', { r2: 0.003, seg: 8 });
      b.mt = 1;
      b.blob(0.0125, '#e27a8a', 0, 0, -0.104, [1, 1, 1], { rough: 0 });
    });
  },
  // the ledger lies open on the left arm, the right hand writes
  left: {
    E: [0.05, -0.19, 0.04],
    W: [-0.045, -0.16, 0.215],
    d: [-0.55, 0.0, 0.62],
    n: [0.05, 1, 0.1],
    curl: 0.12,
    sleeve: { col: N.shirt, cuff: '#26395c', r: [0.083, 0.075, 0.062], garter: N.line },
    prop(b) {
      const g = b.m;
      b.m = frame(nan.left.W, nan.left.d, nan.left.n).multiply(
        new THREE.Matrix4().makeRotationZ(-0.72).setPosition(0.012, 0.06, 0.048)
      );
      BOOK(b);
      b.m = g;
    }
  },
  right: {
    E: [-0.06, -0.17, 0.06],
    W: [0.115, -0.045, 0.235],
    d: [0.72, -0.5, 0.45],
    n: [0.1, -0.75, -0.6],
    curl: 0.72,
    sleeve: { col: N.shirt, cuff: '#26395c', r: [0.083, 0.075, 0.062], garter: N.line },
    prop(b) {
      b.mt = 7;
      b.beam([0.0, 0.11, 0.05], [-0.035, 0.0, 0.16], 0.0105, '#e0b02f', { seg: 6 });
      b.mt = 2;
      b.beam([0.0, 0.11, 0.05], [0.009, 0.138, 0.022], 0.0102, '#efd3a0', { r2: 0.002, seg: 8 });
      b.mt = 1;
      b.blob(0.0115, '#e27a8a', -0.036, -0.003, 0.163, [1, 1, 1], { rough: 0 });
    }
  },
  idle({ T, arms, hi, speaks }) {
    const go = Math.max(0, Math.sin(T * 0.5)) ** 0.4 * (1 - hi);
    arms[0].rotation.y += go * 0.05 * Math.sin(T * 9) + 0.06 * Math.sin(T * 1.1) * go;
    arms[0].rotation.x += go * 0.018 * Math.sin(T * 14) - 0.16 * (1 - go) - 0.5 * hi;
  }
};
// an open ledger: two fat blocks of pages, a red cover with brass corners, rows of figures, a ribbon, and its chain
const BOOK = b => {
  const w = 0.135,
    h = 0.19;
  for (const s of [-1, 1]) {
    b.mt = 5;
    cloth(
      b,
      (u, v) => [s * (0.004 + u * (w + 0.012)), (v - 0.5) * (h + 0.022), -0.012 + 0.03 * Math.sin(u * 1.5) * u * 0.6],
      8,
      3,
      '#a33a34',
      { th: 0.0045 }
    );
    b.mt = 1;
    const page = (u, v) => [
      s * (0.002 + u * w),
      (v - 0.5) * h,
      0.006 + 0.021 * Math.sin(Math.min(1, u * 1.25) * Math.PI) ** 0.7 + 0.004 * u
    ];
    cloth(b, page, 14, 4, '#d3c196', { th: 0.0075, vary: 0.02 });
    // figures, line after line, and a red total
    for (let i = 0; i < 9; i++) {
      const v = 0.9 - i * 0.092;
      for (const [u0, u1] of [
        [0.12, 0.3 + 0.2 * ((i * 5) % 3) * 0.4],
        [0.66, 0.9]
      ]) {
        const A = page(u0, v),
          C = page((u0 + u1) / 2, v),
          D = page(u1, v);
        for (const q of [A, C, D]) q[2] += 0.0085;
        b.tube([A, C, D], 0.0021, 0.0016, i === 8 ? '#c23b3b' : '#3a4a72', { per: 2, seg: 4 });
      }
    }
    b.mt = 4;
    for (const e of [-1, 1])
      b.box(0.026, 0.026, 0.012, GOLD, s * (w + 0.006), e * (h / 2 + 0.002), 0.006, [0, 0, 0], { bevel: 0.004 });
  }
  b.mt = 5;
  b.cyl(0.011, 0.011, h + 0.02, '#8a2c28', 0, 0, -0.01, [0, 0, 0], { seg: 12 });
  cloth(
    b,
    (u, v) => [0.006 + (v - 0.5) * 0.014 + 0.01 * Math.sin(u * 4), 0.06 - u * 0.24, 0.022 - sm(0.62, 1, u) * 0.05],
    14,
    2,
    '#e0922f',
    { th: 0.0015 }
  );
};
// ------------------------------------------------------------------ jada1437
const J = { coat: '#f0b429', coat2: '#c98a1a', teal: '#1f8f8a', pink: '#ef5f93', hair: '#2b1a20', strap: '#7a4424' };
const DIG = {
  1: [
    [
      [0.25, 0.85],
      [0.5, 1],
      [0.5, 0]
    ]
  ],
  4: [
    [
      [0.75, 0],
      [0.72, 1],
      [0.1, 0.35],
      [0.95, 0.35]
    ]
  ],
  3: [
    [
      [0.1, 0.9],
      [0.5, 1],
      [0.8, 0.78],
      [0.42, 0.54],
      [0.85, 0.28],
      [0.5, 0],
      [0.08, 0.1]
    ]
  ],
  7: [
    [
      [0.08, 1],
      [0.9, 0.98],
      [0.4, 0]
    ]
  ]
};
const jada = {
  name: 'jada1437',
  hold: [0, 0.12], // how freely each hand joins in when they talk
  lines: SAY.jada,
  seed: 9380,
  iris: ['#5a2f1a', '#a8602c', '#2a140c'],
  rest: 0.03,
  tilt: -0.08,
  lid: '#8f4f30',
  lashes: [0.35, 0.58, 0.82],
  work: [0.3, -0.1],
  face: {
    skin: '#a9643c',
    dark: '#74381f',
    blush: '#d0523f',
    brow: '#2b1a20',
    brows: [
      [0.105, 0.398, -0.014, 0.0125],
      [0.105, 0.408, -0.02, 0.0125]
    ],
    mouth: '#4a1620',
    smile: [
      [-0.078, 0.115],
      [-0.04, 0.084],
      [0.02, 0.078],
      [0.085, 0.118]
    ],
    tooth: null
  },
  legs(b) {
    const F = trousers(b, {
      col: '#2f6f86',
      r: 0.1,
      bottom: 0.245,
      paint: (p, n, c) => blend(c, hue('#214f62'), 0.5 * sm(0.9, 1.6, fleck(p[0] * 13, p[1] * 13, p[2] * 13)))
    });
    const f = front(F);
    for (const s of [-1, 1]) {
      on(b, [s * 0.112, 0.258, -0.014], 0, () => knit(b, 0, 0.102, 0.102, 0.02, '#e6d4ac', 24));
      // striped socks between trouser and boot
      b.mt = 5;
      for (let i = 0; i < 5; i++)
        b.cyl(0.07, 0.07, 0.022, i % 2 ? '#f7eedb' : J.pink, s * 0.113, 0.16 + i * 0.02, -0.02, [0, 0, 0], { seg: 26 });
      shoe(b, s * 0.115, s * 0.22, { ...SHOE.red, high: 0.155 });
    }
    b.mt = 5;
    stick(b, f, oval(0.06, 0.055), J.pink, { at: [-0.108, 0.37], n: 16, stitch: '#f7eedb', lift: 0.008, nu: 30 });
    stick(b, f, star(5, 0.05, 0.022, 0.3), J.coat, { at: [-0.108, 0.37], lift: 0.013, nu: 40 });
  },
  torso(b) {
    const S = [
      ell([0, 0.15, 0], [0.215, 0.25, 0.175], J.coat, 0.06),
      ell([0, 0.335, -0.01], [0.206, 0.11, 0.138], J.coat, 0.07),
      ell([0, -0.075, 0], [0.235, 0.09, 0.198], J.coat, 0.07),
      ell([0, -0.2, 0], [0.3, 0.085, 0.26], J.coat2, 0.02, { cut: 1 })
    ];
    sculpt(b, S, 0.022, {
      box: [-0.3, -0.2, -0.26, 0.3, 0.5, 0.26],
      mt: 1.15,
      grain: 0.6,
      safe: 7,
      bump: (x, y, z) => 0.004 * Math.sin(Math.atan2(x, z) * 9 + y * 6) * sm(0.15, -0.1, y),
      paint: (p, n, c) => {
        blend(c, hue(J.coat2), 0.55 * sm(0, -0.8, n.y) + 0.3 * sm(1, 1.6, fleck(p[0] * 9, p[1] * 9, p[2] * 9)));
        if (p[2] > 0 && Math.abs(p[0] - 0.03) < 0.006) blend(c, hue('#8a5a10'), 0.9);
      }
    });
    const F = skinOf(S),
      f = front(F);
    // toggles of wood on loops of cord
    for (let i = 0; i < 4; i++) {
      const y = 0.27 - i * 0.095,
        p = f(0.0, y, 0.014),
        q = f(0.07, y, 0.008);
      b.mt = 5;
      b.tube([f(-0.05, y + 0.008, 0.006), p, q], 0.0055, 0.0055, '#f7eedb', { per: 4, seg: 6 });
      b.tube([f(-0.05, y - 0.008, 0.006), f(0, y - 0.006, 0.014), q], 0.0055, 0.0055, '#f7eedb', { per: 4, seg: 6 });
      b.mt = 2;
      b.beam([p[0] + 0.03, p[1] - 0.022, p[2] + 0.004], [p[0] + 0.03, p[1] + 0.022, p[2] + 0.004], 0.0115, '#8a4f2c', {
        seg: 10
      });
    }
    // pockets with flaps
    for (const s of [-1, 1]) {
      b.mt = 1.15;
      stick(b, f, square(0.055, 0.052), J.coat2, {
        at: [s * 0.13 + 0.005, -0.03],
        n: 16,
        stitch: '#f7eedb',
        lift: 0.01,
        nu: 30,
        sr: 0.0026
      });
      stick(b, f, square(0.06, 0.021), J.coat, { at: [s * 0.13 + 0.005, 0.02], lift: 0.019, nu: 30, th: 0.004 });
    }
    // a long scarf, twice round, one end over the shoulder
    b.mt = 5;
    const stripes = u => (Math.floor(u * 26) % 3 ? J.teal : '#f2e3bd');
    for (const [y, r, t, o] of [
      [0.405, 0.135, 0.046, 0],
      [0.445, 0.12, 0.042, 1.1]
    ])
      cloth(
        b,
        (u, v) => {
          const a = u * TAU + o,
            k = v * TAU,
            q = t * (1 + 0.1 * Math.sin(a * 7 + k * 2));
          return [
            Math.sin(a) * (r + Math.cos(k) * q),
            y + Math.sin(k) * q * 0.8 + 0.012 * Math.sin(a + 1),
            -0.005 + Math.cos(a) * (r + Math.cos(k) * q) * 0.94
          ];
        },
        48,
        10,
        u => stripes(u),
        { th: 0.002 }
      );
    const end = (u, v) => {
      const p = f(0.1 + 0.02 * Math.sin(u * 3) + (v - 0.5) * 0.085, 0.4 - u * 0.33, 0.02 + 0.006 * Math.sin(v * 7));
      return p;
    };
    cloth(b, end, 22, 6, u => stripes(u * 0.5), { th: 0.006 });
    for (let i = 0; i < 8; i++) {
      const p = end(1, (i + 0.5) / 8);
      b.beam(p, [p[0] + (i % 3) * 0.002, p[1] - 0.038, p[2] + 0.003], 0.0042, i % 2 ? J.teal : '#f2e3bd', { seg: 5 });
    }
    // the pack: canvas, a flap with her number, a bedroll, and a bottle of Jester Juice in the side pocket
    sculpt(
      b,
      [
        ell([0, 0.17, -0.24], [0.16, 0.19, 0.105], '#3f7f5a', 0.05),
        ell([0, 0.08, -0.31], [0.11, 0.085, 0.055], '#3f7f5a', 0.02),
        both([ell([0.155, 0.08, -0.235], [0.05, 0.075, 0.06], '#356c4c', 0.02)])
      ],
      0.023,
      {
        box: [-0.24, -0.06, -0.4, 0.24, 0.4, -0.1],
        mt: 5,
        grain: 0.45,
        safe: 7,
        bump: (x, y, z) => 0.003 * Math.sin(x * 40 + y * 22),
        paint: (p, n, c) => blend(c, hue('#2a573c'), 0.45 * sm(0, -0.8, n.y))
      }
    );
    const P = skinOf([
        ell([0, 0.17, -0.24], [0.16, 0.19, 0.105], '#000', 0.05),
        ell([0, 0.08, -0.31], [0.11, 0.085, 0.055], '#000', 0.02)
      ]),
      r = rear(P, 0.7);
    b.mt = 5;
    stick(b, r, a => square(0.108, 0.066, 5)(a), '#c9733a', {
      at: [0, 0.232],
      n: 30,
      stitch: '#f7eedb',
      lift: 0.012,
      nu: 40,
      nv: 6,
      sr: 0.003
    });
    [...'1437'].forEach((ch, i) => {
      for (const l of DIG[ch])
        stroke(
          b,
          r,
          l.map(([x, y]) => [-0.082 + i * 0.043 + x * 0.033, 0.208 + y * 0.048]),
          0.011,
          '#f7eedb',
          { lift: 0.018, even: 1, n: 14, m: 2 }
        );
    });
    for (const s of [-1, 1]) {
      const p = r(s * 0.07, 0.135, 0.016);
      b.mt = 5;
      b.beam(r(s * 0.07, 0.19, 0.014), r(s * 0.07, 0.085, 0.012), 0.008, J.strap, { seg: 6 });
      b.mt = 4;
      b.box(0.026, 0.022, 0.008, GOLD, ...p, [0, 0, 0], { bevel: 0.004 });
      // straps over the shoulders
      b.mt = 5;
      cloth(
        b,
        (u, v) => {
          const a = -1.15 + u * 3.05,
            d = V(0, Math.cos(a), Math.sin(a) * 0.95),
            x = s * (0.118 + (v - 0.5) * 0.045),
            k = onto(F, [x, 0.25 + d.y * 0.5, d.z * 0.5], [0, -d.y, -d.z]);
          return k(0, 0, 0.011);
        },
        26,
        3,
        J.strap,
        { th: 0.0045 }
      );
      cloth(b, (u, v) => f(s * (0.118 + 0.05 * u * u) + (v - 0.5) * 0.045, 0.225 - u * 0.2, 0.011), 12, 3, J.strap, {
        th: 0.0045
      });
    }
    on(b, [0, 0.4, -0.25], 0, () => {
      b.mt = 5;
      b.cyl(0.066, 0.066, 0.36, J.pink, 0, 0, 0, [0, 0, Math.PI / 2], { seg: 30 });
      for (const s of [-1, 1]) {
        const Q = [];
        for (let i = 0; i <= 40; i++)
          Q.push([
            s * 0.181,
            Math.sin(i * 0.42) * 0.0015 * (40 - i) * 1.02,
            Math.cos(i * 0.42) * 0.0015 * (40 - i) * 1.02
          ]);
        b.tube(Q, 0.0045, 0.0045, '#a8305e', { per: 1, seg: 5 });
        b.add(new Ring(0.0685, 0.008, 6, 30), J.strap, [s * 0.09, 0, 0], [0, Math.PI / 2, 0]);
      }
    });
    on(b, [0.165, 0.13, -0.24], [0, 0, -0.08], () => {
      b.mt = 1;
      b.cyl(0.032, 0.034, 0.12, '#ff7fb4', 0, 0.03, 0, [0, 0, 0], { seg: 22, glow: 0.35, vary: 0 });
      b.cyl(0.013, 0.031, 0.035, '#ff9cc6', 0, 0.107, 0, [0, 0, 0], { seg: 20, glow: 0.3, vary: 0 });
      b.cyl(0.013, 0.013, 0.03, '#ff9cc6', 0, 0.138, 0, [0, 0, 0], { seg: 14, glow: 0.2, vary: 0 });
      b.mt = 2;
      b.cyl(0.0145, 0.012, 0.024, '#c99a63', 0, 0.16, 0, [0, 0, 0], { seg: 12 });
    });
  },
  head(b, F) {
    const f = front(F, 0.5);
    // two swipes of cave paint on one cheek, a dot on the other
    b.mt = 1;
    for (const k of [0, 1])
      stroke(
        b,
        f,
        [
          [0.15, 0.185 - k * 0.032],
          [0.185, 0.178 - k * 0.03],
          [0.222, 0.19 - k * 0.032]
        ],
        0.0165,
        J.pink,
        { lift: 0.003, n: 12 }
      );
    stick(b, f, oval(0.014, 0.014), '#f7eedb', { at: [-0.185, 0.165], lift: 0.003, nu: 16, nv: 2 });
    // hair: parted, combed back in rows, two great puffs
    const S = [
      ell([0, 0.325, -0.04], [0.3, 0.262, 0.28], J.hair, 0.04),
      ell([0, 0.15, 0.2], [0.33, 0.252, 0.19], '#1a1014', 0.045, { cut: 1 }),
      ell([0, 0.0, 0.03], [0.34, 0.15, 0.34], '#1a1014', 0.04, { cut: 1 })
    ];
    sculpt(b, S, 0.022, {
      box: [-0.34, 0.06, -0.36, 0.34, 0.63, 0.27],
      mt: 5,
      grain: 0.45,
      safe: 7,
      // rows running back towards each puff
      bump: (x, y, z) => {
        const a = Math.atan2(y - 0.44, z + 0.1);
        return Math.abs(x) < 0.008 ? -0.01 : 0.0075 * Math.sin(Math.hypot(Math.abs(x) - 0.27, (y - 0.5) * 0.5) * 120);
      },
      paint: (p, n, c) => {
        const r = Math.sin(Math.hypot(Math.abs(p[0]) - 0.27, (p[1] - 0.5) * 0.5) * 120);
        blend(
          c,
          hue(Math.abs(p[0]) < 0.009 ? '#6a3a26' : '#5a3a40'),
          Math.abs(p[0]) < 0.009 ? 0.9 : 0.5 * sm(0.4, 1, r)
        );
      }
    });
    for (const s of [-1, 1]) {
      const c = [s * 0.335, 0.52, -0.06];
      sculpt(b, [ell(c, [0.155, 0.15, 0.15], J.hair, 0.03)], 0.022, {
        box: [c[0] - 0.2, c[1] - 0.2, c[2] - 0.2, c[0] + 0.2, c[1] + 0.2, c[2] + 0.2],
        mt: 5,
        grain: 0.45,
        safe: 9,
        bump: (x, y, z) =>
          0.02 *
          Math.abs(
            Math.sin(x * 34 + Math.sin(y * 29) * 1.4) * Math.sin(y * 36 + Math.sin(z * 31) * 1.3) * Math.sin(z * 33 + 1)
          ) **
            0.6,
        paint: (p, n, c2) => blend(c2, hue('#6a434c'), 0.5 * sm(0.2, 1, n.y))
      });
      // curls standing off the puff
      b.mt = 1.15;
      for (let i = 0; i < (Build.lite ? 14 : 30); i++) {
        const v = 1 - (2 * (i + 0.5)) / 30,
          a = i * 2.39996,
          q = Math.sqrt(1 - v * v),
          d = [Math.cos(a) * q, v, Math.sin(a) * q];
        curl(
          b,
          d.map((k, j) => c[j] + k * 0.143),
          d.map(k => k * 0.046),
          0.013,
          1.5,
          0.0078,
          i % 3 ? J.hair : '#4a2c34'
        );
      }
      // ties with beads
      b.mt = 5;
      on(b, [s * 0.245, 0.465, -0.05], [0, 0, s * 0.95], () =>
        b.add(new Ring(0.078, 0.02, 8, 26), J.pink, [0, 0, 0], [0, Math.PI / 2 + 0.01, 0])
      );
      b.mt = 1;
      for (const [x, y, z, c3] of [
        [0.262, 0.4, 0.045, J.coat],
        [0.285, 0.405, 0.022, J.teal]
      ])
        b.blob(0.018, c3, s * x, y, z, [1, 1, 1], { rough: 0 });
    }
    // baby hairs on the brow
    b.mt = 1;
    for (const s of [-1, 1])
      for (let i = 0; i < 3; i++)
        stroke(
          b,
          f,
          [
            [s * (0.1 + i * 0.05), 0.452 - i * 0.014],
            [s * (0.12 + i * 0.05), 0.428 - i * 0.016],
            [s * (0.145 + i * 0.045), 0.437 - i * 0.02]
          ],
          0.0095,
          J.hair,
          { lift: 0.004, n: 10, m: 2 }
        );
  },
  // leaning on the stick she cut on the first walk; the other hand on a strap
  right: {
    E: [-0.11, -0.16, 0.06],
    W: [-0.085, -0.06, 0.225],
    d: [0.25, 0.1, 0.9],
    n: [1, 0, -0.28],
    curl: 0.98,
    thumb: -1,
    sleeve: { col: J.coat, mt: 1.15, cuff: J.coat2, r: [0.094, 0.085, 0.074] },
    prop(b) {
      const g = b.m,
        h = frame(jada.right.W, jada.right.d, jada.right.n),
        c = V(0, 0.1, 0.045).applyMatrix4(h);
      b.m = null;
      const at = y => [c.x + 0.012 * Math.sin(y * 7), c.y + y, c.z + 0.01 * Math.cos(y * 6) - 0.008],
        P = [];
      const foot = -(c.y + 0.345 + 0.6);
      for (let i = 0; i <= 9; i++) P.push(at(foot + 0.03 + (i / 9) * (0.47 - foot)));
      b.mt = 2;
      b.tube(P, 0.021, 0.024, '#9a6a40', { per: 4, seg: 12, vary: 0.05 });
      // a fork at the top, a ribbon for every camp, a bell
      const t = at(0.5);
      b.tube([t, [t[0] - 0.02, t[1] + 0.06, t[2]], [t[0] - 0.055, t[1] + 0.12, t[2] + 0.01]], 0.021, 0.012, '#9a6a40', {
        per: 5,
        seg: 10
      });
      b.tube([t, [t[0] + 0.03, t[1] + 0.05, t[2]], [t[0] + 0.05, t[1] + 0.13, t[2] - 0.01]], 0.019, 0.011, '#8a5c36', {
        per: 5,
        seg: 10
      });
      b.mt = 5;
      for (let i = 0; i < 4; i++)
        b.add(new Ring(0.0265, 0.0065, 6, 18), ['#f7eedb', J.pink, J.teal, '#f7eedb'][i], at(0.4 + i * 0.012), [
          Math.PI / 2,
          0,
          0
        ]);
      for (const [s, col, l] of [
        [-1, J.pink, 0.2],
        [1, J.teal, 0.16],
        [0.2, '#e0922f', 0.24]
      ])
        cloth(
          b,
          (u, v) => [
            t[0] + s * 0.026 + (v - 0.5) * 0.022 + s * 0.03 * u + 0.008 * Math.sin(u * 9),
            t[1] - 0.085 - u * l,
            t[2] + 0.028 + 0.012 * Math.sin(u * 6 + s)
          ],
          14,
          2,
          col,
          { th: 0.0016, sway: 0.05 }
        );
      bell(b, t[0] - 0.058, t[1] + 0.082, t[2] + 0.014, 0.021);
      b.m = g;
    }
  },
  left: {
    E: [0.14, -0.14, -0.02],
    W: [0.0, -0.035, 0.172],
    d: [-0.55, 0.45, 0.25],
    n: [-0.3, -0.1, -0.9],
    curl: 0.75,
    sleeve: { col: J.coat, mt: 1.15, cuff: J.coat2, r: [0.094, 0.085, 0.074] }
  },
  idle({ T, arms, hi }) {
    arms[1].rotation.x += 0.02 * Math.sin(T * 0.9);
  }
};
// ------------------------------------------------------------------ the clerics
const R = { rose: '#c93f63', teal: '#1f8f92', plum: '#5d3378', gold: GOLD, cream: '#f2e6c8' };
// a robe down to the shins in two halves, with folds; a and c are the two cloths
const robe = (b, a, c, w = 1) => {
  const S = [
    ell([0, 0.56, 0], [0.185 * w, 0.15, 0.15 * w], a, 0.06),
    cap([0, 0.5, 0], [0, 0.14, 0], 0.185 * w, 0.25 * w, a, 0.05),
    ell([0, -0.02, 0], [0.5, 0.155, 0.5], a, 0.012, { cut: 1 })
  ];
  const A = hue(a),
    C = hue(c),
    G = hue(GOLD);
  sculpt(b, S, 0.025, {
    box: [-0.36 * w, 0.06, -0.36 * w, 0.36 * w, 0.72, 0.36 * w],
    mt: 5,
    grain: 0.45,
    safe: 7,
    bump: (x, y, z) => 0.016 * Math.sin(Math.atan2(x, z) * 11 + Math.sin(y * 5)) * sm(0.58, 0.2, y),
    paint: (p, n, k) => {
      const t = p[0] > 0 ? A : C;
      k[0] = t[0];
      k[1] = t[1];
      k[2] = t[2];
      if (p[1] < 0.2 && p[1] > 0.165) blend(k, G, 0.95);
      blend(
        k,
        hue('#1a1020'),
        0.35 * sm(0.3, -0.9, Math.sin(Math.atan2(p[0], p[2]) * 11 + Math.sin(p[1] * 5))) * sm(0.58, 0.2, p[1])
      );
    }
  });
};
// the collar: points all round, one colour and then the other, a bell on every tip
const collar = (b, n, y, a, c, r1 = 0.3, z = 1) => {
  const f = (u, v) => {
    const t = u * TAU,
      k = Math.abs(((((u * n) % 1) + 1) % 1) - 0.5) * 2,
      l = 0.55 + 0.45 * (1 - k) ** 0.8,
      r = 0.1 + v * (r1 - 0.1) * l;
    return [
      Math.sin(t) * r * 1.02,
      y + 0.02 - 0.19 * (v * l) ** 1.5 - 0.02 * v,
      -0.005 + Math.cos(t) * r * (0.86 + 0.08 * Math.max(0, Math.cos(t))) * z
    ];
  };
  b.mt = 5;
  cloth(b, f, n * 10, 9, (u, v) => (v > 0.9 ? GOLD : Math.floor(u * n) % 2 ? a : c), { th: 0.007 });
  for (let i = 0; i < n; i++) {
    const p = f((i + 0.5) / n, 1);
    bell(b, p[0] * 1.02, p[1] - 0.02, p[2] * 1.02 + (p[2] > 0 ? 0.006 : -0.006), 0.019);
  }
  b.mt = 5;
  cloth(
    b,
    (u, v) => {
      const t = u * TAU,
        q = 0.112 + v * 0.045 + 0.014 * Math.sin(t * 15) * v;
      return [
        Math.sin(t) * q,
        y + 0.045 - 0.014 * v + 0.012 * Math.sin(t * 15 + 1.5) * v,
        -0.005 + Math.cos(t) * q * 0.95
      ];
    },
    90,
    4,
    R.cream,
    { th: 0.004 }
  );
};
const tunic = (b, a, c, w = 1) => {
  const S = [
    ell([0, 0.16, 0], [0.198 * w, 0.24, 0.162 * w], a, 0.06),
    ell([0, 0.33, -0.01], [0.2 * w, 0.105, 0.132 * w], a, 0.07),
    ell([0, -0.03, 0], [0.196 * w, 0.08, 0.16 * w], a, 0.05)
  ];
  const A = hue(a),
    C = hue(c);
  sculpt(b, S, 0.0235, {
    box: [-0.3 * w, -0.13, -0.26 * w, 0.3 * w, 0.47, 0.26 * w],
    mt: 5,
    grain: 0.45,
    safe: 7,
    bump: (x, y, z) => 0.003 * Math.sin(y * 50 + Math.sin(Math.atan2(x, z) * 3) * 2),
    paint: (p, n, k) => {
      const t = p[0] > 0 ? C : A;
      for (let i = 0; i < 3; i++) k[i] = t[i];
    }
  });
  return skinOf(S);
};
// the white front every cleric wears: a cup with a heart rising out of it
const tabard = (b, F, x0 = 0.088) => {
  const f = front(F);
  b.mt = 5;
  cloth(
    b,
    (u, v) => f((u - 0.5) * 2 * x0, 0.235 - v * 0.27, 0.011 + 0.004 * Math.sin(u * 7)),
    14,
    16,
    (u, v) => (u < 0.09 || u > 0.91 || v > 0.93 ? GOLD : R.cream),
    { th: 0.005 }
  );
  const C = [0, 0.045];
  b.mt = 1;
  stick(b, f, a => (Math.sin(a) > 0 ? square(0.042, 0.016, 8)(a) : square(0.042, 0.042, 2.4)(a)), R.teal, {
    at: C,
    lift: 0.019,
    nu: 36,
    nv: 3
  });
  stroke(
    b,
    f,
    [
      [0.038, 0.052],
      [0.064, 0.048],
      [0.058, 0.022],
      [0.03, 0.018]
    ],
    0.009,
    R.teal,
    { lift: 0.019, even: 1, n: 16, m: 2 }
  );
  // heart, from two round strokes and a point
  const heart = a => {
    const t = Math.sin(a);
    return Math.max(0.001, 0.0165 * (2 - 2 * t + (t * Math.sqrt(Math.abs(Math.cos(a)))) / (t + 1.4)));
  };
  stick(b, f, heart, R.rose, { at: [0, 0.145], lift: 0.019, nu: 44, nv: 3 });
};
const ropeBelt = (b, y, r, rz) => {
  b.mt = 5;
  for (let k = 0; k < 2; k++) {
    const P = [];
    for (let i = 0; i <= 60; i++) {
      const a = (i / 60) * TAU,
        w = a * 16 + k * Math.PI;
      P.push([
        Math.sin(a) * (r + Math.cos(w) * 0.007),
        y + Math.sin(w) * 0.007,
        Math.cos(a) * (rz + Math.cos(w) * 0.007)
      ]);
    }
    b.tube(P, 0.0095, 0.0095, k ? '#e8c565' : GOLD, { per: 1, seg: 6 });
  }
  for (const [x, l] of [
    [0.075, 0.2],
    [0.105, 0.155]
  ]) {
    const z = Math.sqrt(1 - (x / r) ** 2) * rz + 0.014;
    b.tube(
      [
        [x, y, z],
        [x + 0.006, y - l * 0.5, z + 0.024],
        [x, y - l, z + 0.03]
      ],
      0.0085,
      0.0085,
      GOLD,
      { per: 4, seg: 7 }
    );
    for (let i = 0; i < 7; i++)
      b.beam(
        [x, y - l, z + 0.03],
        [x + Math.cos(i) * 0.011, y - l - 0.045, z + 0.03 + Math.sin(i) * 0.011],
        0.004,
        '#e8c565',
        { seg: 4 }
      );
  }
};
// a cap with horns: each horn is [points, colour]
const horns = (b, L, band) => {
  for (const [P, rad, col] of L) {
    const S = [ell([0, 0.34, -0.03], [0.318, 0.27, 0.3], col, 0.05), chain(P, rad, col, 0.07)];
    const x = P[P.length - 1];
    L.S = (L.S || []).concat(S);
  }
  const cols = L.map(l => hue(l[2])),
    dirs = L.map(l =>
      V(...l[0][1])
        .sub(V(0, 0.34, -0.03))
        .setY(0)
        .normalize()
    );
  const cut = [{ col: band, k: 0.012, cut: 1, f: (x, y, z) => y - (0.375 + 0.32 * (z < 0 ? z * 0.55 : z * 0.16)) }]; // open below, where the head is
  sculpt(b, [...L.S, ...cut], 0.0245, {
    box: [-0.66, 0.16, -0.55, 0.66, 0.92, 0.45],
    mt: 5,
    grain: 0.45,
    safe: 7,
    bump: (x, y, z) => 0.0035 * Math.sin(x * 28 + y * 34 + Math.sin(z * 15) * 2),
    paint: (p, n, c) => {
      // every seam runs from the crown down between two horns
      let m = -9,
        w = 0,
        m2 = -9;
      const d = V(p[0], 0, p[2] + 0.03).normalize();
      dirs.forEach((q, i) => {
        const t = d.dot(q);
        if (t > m) {
          m2 = m;
          m = t;
          w = i;
        } else if (t > m2) m2 = t;
      });
      for (let i = 0; i < 3; i++) c[i] = cols[w][i];
      if (m - m2 < 0.07 && p[1] > 0.3) blend(c, hue(GOLD), 0.95);
      blend(c, hue('#1a1020'), 0.3 * sm(0, -0.9, n.y));
    }
  });
  // a rolled band round the brow
  b.mt = 5;
  const B = [];
  for (let i = 0; i <= 52; i++) {
    const a = (i / 52) * TAU,
      z = -0.03 + Math.cos(a) * 0.302;
    B.push([Math.sin(a) * 0.316, 0.385 + 0.32 * (z < 0 ? z * 0.55 : z * 0.16), z]);
  }
  b.tube(B, 0.0265, 0.0265, band, { per: 1, seg: 10 });
  for (const [P, rad] of L) {
    const e = P[P.length - 1];
    bell(b, e[0], e[1] - rad[rad.length - 1] * 0.7 - 0.03, e[2], 0.04);
  }
};
const diamond = (b, f, x, y, w, h, col) =>
  stick(b, f, a => 1 / (Math.abs(Math.cos(a)) / w + Math.abs(Math.sin(a)) / h), col, {
    at: [x, y],
    lift: 0.0032,
    nu: 32,
    nv: 3
  });
const wide = (col, cuff, c2) => ({
  // a sleeve that opens like a bell
  col,
  cuff: null,
  r: [0.09, 0.088, 0.108],
  to: 0.8,
  paint: null
});
const cleric1 = {
  name: 'Jester cleric',
  hold: [0, 0],
  lines: SAY.cleric1,
  seed: 9420,
  size: 1.06,
  iris: ['#3b5fb0', '#8fb8f0', '#1a2850'],
  rest: 0.17,
  tilt: 0.05,
  lashes: [0.6],
  work: [0.05, 0.5],
  face: {
    skin: '#eab3a2',
    dark: '#b06a68',
    blush: '#dd5266',
    brow: '#a87a2e',
    brows: [
      [0.1, 0.372, -0.02, 0.0115],
      [0.1, 0.372, -0.02, 0.0115]
    ],
    mouth: '#a63f4c',
    lip: 0.0125,
    smile: [
      [-0.075, 0.114],
      [-0.035, 0.085],
      [0.03, 0.084],
      [0.07, 0.112]
    ]
  },
  legs(b) {
    robe(b, R.teal, R.plum);
    for (const s of [-1, 1]) shoe(b, s * 0.1, s * 0.16, { ...SHOE.plum, high: 0.15 });
  },
  torso(b) {
    const F = tunic(b, R.teal, R.plum);
    tabard(b, F);
    ropeBelt(b, -0.045, 0.207, 0.172);
    collar(b, 8, 0.375, R.rose, R.gold);
  },
  head(b, F) {
    const f = front(F, 0.5);
    b.mt = 1;
    diamond(b, f, 0.112, 0.123, 0.017, 0.03, R.teal);
    diamond(b, f, -0.13, 0.13, 0.011, 0.02, R.rose);
    // straight hair the colour of straw, cut round a bowl
    const A = hue('#f0d684'),
      D = hue('#a87a2e');
    sculpt(
      b,
      [
        ell([0, 0.3, -0.035], [0.327, 0.27, 0.308], '#dcb455', 0.04),
        ell([0, 0.17, -0.03], [0.338, 0.15, 0.312], '#dcb455', 0.06),
        porthole(0, 0.19, 0.238, 0.205, 0.0, '#a87a2e', 0.03),
        {
          col: '#a87a2e',
          k: 0.02,
          cut: 1,
          f: (x, y, z) => y - (0.085 + 0.05 * sm(-0.1, 0.25, z) + 0.006 * Math.sin(Math.atan2(x, z) * 23))
        },
        ell([0, 0.1, 0.0], [0.245, 0.24, 0.225], '#8a5f22', 0.02, { cut: 1 })
      ],
      0.018,
      {
        box: [-0.38, 0.03, -0.38, 0.38, 0.62, 0.34],
        mt: 1.15,
        grain: 0.4,
        safe: 8,
        bump: (x, y, z) =>
          0.0065 * Math.sin(Math.atan2(x, z + 0.035) * 44 + 1.5 * Math.sin(y * 9)) +
          0.003 * Math.sin(Math.atan2(x, z + 0.035) * 97),
        paint: (p, n, c) => {
          const w = Math.sin(Math.atan2(p[0], p[2] + 0.035) * 44 + 1.5 * Math.sin(p[1] * 9));
          blend(c, D, 0.5 * sm(0.1, -1, w));
          blend(c, A, 0.6 * sm(0.2, 1, w));
        }
      }
    );
    horns(
      b,
      [
        [
          [
            [0.1, 0.5, -0.03],
            [0.3, 0.68, -0.03],
            [0.48, 0.66, -0.02],
            [0.56, 0.52, 0]
          ],
          [0.16, 0.115, 0.075, 0.04],
          R.rose
        ],
        [
          [
            [-0.1, 0.5, -0.03],
            [-0.3, 0.68, -0.03],
            [-0.48, 0.66, -0.02],
            [-0.56, 0.52, 0]
          ],
          [0.16, 0.115, 0.075, 0.04],
          R.teal
        ],
        [
          [
            [0, 0.52, 0.02],
            [0.0, 0.73, 0.07],
            [0.01, 0.76, 0.22],
            [0.02, 0.66, 0.33]
          ],
          [0.15, 0.1, 0.068, 0.038],
          R.gold
        ]
      ],
      R.cream
    );
  },
  // a tray between two hands: three cups and a honey pot
  right: {
    E: [-0.055, -0.19, 0.04],
    W: [0.0, -0.165, 0.225],
    d: [0.1, 0.02, 0.9],
    n: [0.1, 1, 0],
    curl: 0.22,
    thumb: -1,
    sleeve: wide(R.teal)
  },
  left: {
    E: [0.055, -0.19, 0.04],
    W: [0.0, -0.165, 0.225],
    d: [-0.1, 0.02, 0.9],
    n: [-0.1, 1, 0],
    curl: 0.22,
    sleeve: wide(R.plum)
  },
  extra({ S, hip, draw }) {
    const tray = S.group(0, 0.222, 0.335, hip);
    draw(20, tray, b => {
      b.mt = 2;
      b.cyl(0.205, 0.2, 0.016, '#a8683a', 0, 0, 0, [0, 0, 0], { seg: 48 });
      b.add(new Ring(0.203, 0.0125, 8, 48), '#7d4a2a', [0, 0.008, 0], [Math.PI / 2, 0, 0]);
      b.mt = 5;
      b.cyl(0.15, 0.15, 0.004, '#c9b78c', 0, 0.0095, 0, [0, 0.2, 0], { seg: 40 });
      for (let i = 0; i < 24; i++)
        b.blob(
          0.012,
          '#c9b78c',
          Math.cos((i / 24) * TAU) * 0.15,
          0.0095,
          Math.sin((i / 24) * TAU) * 0.15,
          [1, 0.3, 1],
          { vary: 0 }
        );
      CUP(b, 0.0, 0.012, 0.085, R.rose, 1);
      CUP(b, -0.095, 0.012, 0.0, R.teal, 1);
      CUP(b, 0.095, 0.012, -0.005, '#e0922f', 1);
      // honey
      on(b, [0, 0.012, -0.085], 0, () => {
        b.mt = 1;
        b.cyl(0.036, 0.032, 0.05, '#f0a82c', 0, 0.026, 0, [0, 0, 0], { seg: 24, glow: 0.18 });
        b.mt = 5;
        b.cyl(0.043, 0.041, 0.012, R.rose, 0, 0.056, 0, [0, 0, 0], { seg: 24 });
        b.add(new Ring(0.0385, 0.004, 5, 22), GOLD, [0, 0.046, 0], [Math.PI / 2, 0, 0]);
      });
    });
    return tray;
  },
  idle({ T, arms, extra, br }) {
    const l = 0.006 * Math.sin(T * 1.3);
    extra.position.y = 0.222 + l;
    extra.rotation.set(0.01 * br, 0, 0.012 * Math.sin(T * 0.9));
    for (const a of arms) a.rotation.set(-l * 4.2, 0, 0);
  },
  draw(dot, T, parts) {
    parts.extra.updateWorldMatrix(true, false);
    for (const [x, z, o] of [
      [0, 0.085, 0],
      [-0.095, 0, 1.3],
      [0.095, -0.005, 2.1]
    ])
      steam(dot, V(x, 0.075, z).applyMatrix4(parts.extra.matrixWorld), T + o, 4, 0.55);
  }
};
// a tin cup with a handle, tea in it
export const CUP = (b, x, y, z, col, s = 1) =>
  on(b, [x, y, z], [0, x * 9, 0], () => {
    b.mt = 7;
    b.cyl(0.036 * s, 0.031 * s, 0.052 * s, col, 0, 0.026 * s, 0, [0, 0, 0], { seg: 28 });
    b.mt = 1;
    b.add(new Ring(0.0355 * s, 0.0042 * s, 7, 28), '#f7eedb', [0, 0.053 * s, 0], [Math.PI / 2, 0, 0]);
    b.cyl(0.032 * s, 0.032 * s, 0.002, '#a8541c', 0, 0.0535 * s, 0, [0, 0, 0], { seg: 24, vary: 0 });
    b.add(new Ring(0.0175 * s, 0.0048 * s, 7, 18), col, [0.042 * s, 0.028 * s, 0]);
  });
const cleric2 = {
  name: 'Jester cleric',
  hold: [0, 0.6],
  lines: SAY.cleric2,
  seed: 9460,
  size: 0.9,
  iris: ['#8a4fb8', '#d69cf0', '#3a1a58'],
  rest: -0.04,
  tilt: -0.09,
  lashes: [0.7],
  work: [-0.1, 0.45],
  face: {
    skin: '#8fc9a4',
    dark: '#4a8a6c',
    blush: '#e07f6a',
    brow: '#2f5a48',
    brows: [
      [0.092, 0.415, 0.0, 0.0135],
      [0.092, 0.43, -0.01, 0.0135]
    ],
    smile: [
      [-0.088, 0.122],
      [-0.045, 0.086],
      [0.02, 0.078],
      [0.092, 0.122]
    ],
    freckles: [
      [-0.075, 0.175],
      [-0.055, 0.192],
      [0.07, 0.178],
      [0.052, 0.193]
    ],
    fcol: '#4f9a78'
  },
  legs(b) {
    robe(b, R.rose, '#e0922f', 1.12);
    for (const s of [-1, 1])
      shoe(b, s * 0.115, s * 0.24, { ...SHOE.teal, toe: '#e0922f', sole: '#d8c8a4', high: 0.15 });
  },
  torso(b) {
    const F = tunic(b, R.rose, '#e0922f', 1.12);
    tabard(b, F, 0.095);
    ropeBelt(b, -0.045, 0.23, 0.192);
    collar(b, 6, 0.375, R.plum, R.teal, 0.335);
    // mugs hanging at the belt, and a tea towel
    for (const [x, y, z, c] of [
      [-0.205, -0.13, 0.1, R.cream],
      [-0.235, -0.15, 0.01, R.teal]
    ])
      on(b, [x, y, z], [0, 0, 1.45], () => CUP(b, 0, 0, 0, c, 1.15));
  },
  head(b, F) {
    const f = front(F, 0.5);
    b.mt = 1;
    // a red nose, worn with pride
    b.blob(0.041, '#e0352f', 0, 0.172, 0.282, [1, 0.95, 0.95], { vary: 0, rough: 0 });
    b.blob(0.0095, '#ffd9d2', -0.014, 0.189, 0.3165, [1.2, 0.8, 0.5], { vary: 0, rough: 0 });
    for (const s of [-1, 1]) {
      diamond(b, f, s * 0.114, 0.118, 0.016, 0.026, R.plum);
      // tufts by the ears
      b.mt = 1.15;
      for (let i = 0; i < 9; i++) {
        const a = i * 0.7;
        curl(
          b,
          [s * 0.275, 0.33 - (i % 3) * 0.04, -0.03 - (i % 4) * 0.03],
          [s * (0.07 + 0.012 * (i % 3)), -0.03 + 0.03 * Math.cos(a), 0.05 * Math.sin(a)],
          0.02,
          1.3,
          0.0155,
          i % 2 ? '#e4622c' : '#f28a3c'
        );
      }
      b.mt = 1;
    }
    horns(
      b,
      [
        [
          [
            [0.1, 0.5, -0.03],
            [0.27, 0.66, -0.06],
            [0.45, 0.6, -0.07],
            [0.53, 0.4, -0.05]
          ],
          [0.175, 0.14, 0.095, 0.045],
          R.plum
        ],
        [
          [
            [-0.1, 0.5, -0.03],
            [-0.27, 0.7, -0.06],
            [-0.4, 0.76, -0.07],
            [-0.55, 0.7, -0.05]
          ],
          [0.175, 0.14, 0.095, 0.045],
          '#e0922f'
        ]
      ],
      R.teal
    );
  },
  // the kettle in both hands: one on the handle, one under the spout's side with a cloth
  right: {
    E: [-0.09, -0.19, 0.03],
    W: [0.02, -0.075, 0.215],
    d: [0.35, 0.12, 0.8],
    n: [0.2, -0.95, 0],
    curl: 0.95,
    thumb: -1,
    sleeve: wide(R.rose),
    prop(b) {
      const g = b.m,
        h = frame(cleric2.right.W, cleric2.right.d, cleric2.right.n),
        c = V(0, 0.1, 0.045).applyMatrix4(h);
      b.m = null;
      on(b, [c.x, c.y, c.z], [0, -0.4, 0], () => KETTLE(b, 0.78));
      b.m = g;
    }
  },
  left: {
    E: [0.07, -0.215, 0.03],
    W: [-0.05, -0.27, 0.19],
    d: [-0.65, -0.05, 0.6],
    n: [-0.15, 1, 0.1],
    curl: 0.25,
    sleeve: wide('#e0922f')
  },
  idle({ T, arms }) {
    const l = 0.02 * Math.sin(T * 1.2);
    arms[0].rotation.x += l;
    arms[1].rotation.x += l;
  },
  draw(dot, T, parts) {
    const g = parts.arms[0];
    g.updateWorldMatrix(true, false);
    steam(dot, V(...SPOUT).applyMatrix4(g.matrixWorld), T, 6, 0.9);
  }
};
const SPOUT = [0.24, -0.04, 0.33];
// a dented enamel kettle hanging from the middle of its handle
export const KETTLE = (b, s = 1) => {
  const y = -0.215 * s;
  sculpt(
    b,
    [
      ell([0, y, 0], [0.125 * s, 0.1 * s, 0.125 * s], '#cfd3c8', 0.03 * s),
      ell([0, y - 0.06 * s, 0], [0.128 * s, 0.045 * s, 0.128 * s], '#cfd3c8', 0.03 * s),
      chain(
        [
          [0.1 * s, y - 0.03 * s, 0],
          [0.17 * s, y + 0.01 * s, 0],
          [0.205 * s, y + 0.075 * s, 0]
        ],
        [0.036 * s, 0.024 * s, 0.018 * s],
        '#cfd3c8',
        0.02 * s
      ),
      ell([-0.03 * s, y + 0.02 * s, 0.135 * s], [0.035 * s, 0.03 * s, 0.022 * s], '#d9dbd2', 0.03 * s, { cut: 1 })
    ],
    0.0135 * s,
    {
      box: [-0.16 * s, y - 0.12 * s, -0.16 * s, 0.25 * s, y + 0.12 * s, 0.16 * s],
      mt: 7,
      safe: 7,
      grain: 0.5,
      paint: (p, n, c) => {
        const k = fleck(p[0] * 16 + 3, p[1] * 16, p[2] * 16);
        blend(c, hue('#2b4a7a'), sm(0.008 * s, 0.0, Math.abs(p[1] - y + 0.032 * s) - 0.007 * s));
        blend(c, hue('#7a3c20'), sm(1.25, 1.45, k) + 0.7 * sm(y - 0.085 * s, y - 0.105 * s, p[1]));
      }
    }
  );
  b.mt = 7;
  b.cyl(0.058 * s, 0.072 * s, 0.018 * s, '#cfd3c8', 0, y + 0.098 * s, 0, [0, 0, 0], { seg: 30 });
  b.add(new Ring(0.07 * s, 0.006 * s, 7, 30), '#2b4a7a', [0, y + 0.092 * s, 0], [Math.PI / 2, 0, 0]);
  b.mt = 2;
  b.blob(0.016 * s, '#8a4f2c', 0, y + 0.122 * s, 0, [1, 0.9, 1], { rough: 0 });
  b.mt = 4;
  b.tube(
    [
      [-0.108 * s, y + 0.05 * s, 0],
      [-0.118 * s, y + 0.14 * s, 0],
      [-0.07 * s, 0, 0],
      [0.07 * s, 0, 0],
      [0.118 * s, y + 0.14 * s, 0],
      [0.1 * s, y + 0.055 * s, 0]
    ],
    0.0075 * s,
    0.0075 * s,
    '#5a5f68',
    { per: 7, seg: 8 }
  );
  b.mt = 2;
  b.beam([-0.06 * s, 0.001, 0], [0.06 * s, 0.001, 0], 0.0145 * s, '#8a4f2c', { seg: 12 });
};
export const PEOPLE = { hooded, nan, jada, cleric1, cleric2 };
const maker = id => {
  const make = paced((X, pos) => makeKid(X, pos, PEOPLE[id]));
  // the sculpted parts are worked out beforehand: see calmly() in sculpt.js
  make.twice = true;
  return make;
};
export const makeHooded = maker('hooded'),
  makeNaN = maker('nan'),
  makeJada = maker('jada'),
  makeCleric1 = maker('cleric1'),
  makeCleric2 = maker('cleric2');
