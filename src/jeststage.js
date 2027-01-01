// Jesterday's stage: a raised deck of worn boards with a hole in it, a frame of lashed poles behind, and what is left of the red curtain.
// The front looks along +z. You walk up two steps at the left and can stand on the boards.
import * as THREE from 'three';
import { moss, plate, rope, tuftOf } from './kit.js';
import { corr } from './yard.js';
import { at, board, lash } from './trim.js';
import * as J from './jestkit.js';
import { Ring, cloth } from './jestkit.js';
const { PI, TAU, GOLD, CORD, fray } = J,
  // the deck: x from -HX to HX, z from ZB to ZF, its top at Y
  HX = 2.9,
  ZB = -1.75,
  ZF = 2.15,
  Y = 0.86,
  // where somebody heavy went through: [x, z, half width, half depth]
  HOLE = [0.55, 0.35, 0.62, 0.34],
  DECK = ['#a07c53', '#8f6c45', '#ab875c', '#98754d', '#86643f'],
  TOP = 4.35;
// the curtain: folds that hang from rings, and tears that go up from the floor. x0..x1 along the pole
const REDS = ['#8f403c', '#984742', '#a5524a', '#7a3433'];
function* curtain(b) {
  const X0 = -2.45,
    X1 = 2.45,
    z = ZB + 0.16,
    len = TOP - 0.22 - Y - 0.03,
    // six lengths of cloth, each torn off at its own height; the fourth is nearly gone
    P = [
      [-2.45, -1.2, 1, 0.13, 0],
      [-1.26, -0.2, 0.97, 0.2, 1],
      [-0.28, 0.62, 1, 0.24, 3],
      [0.66, 1.08, 0.5, 0.14, 4],
      [1.02, 1.78, 0.94, 0.17, 5],
      [1.72, 2.45, 1, 0.13, 6]
    ],
    fold = (x, v) => 0.1 * Math.sin(x * 13.5 + 0.5 * Math.sin(v * 3)) + 0.045 * Math.sin(x * 29 + v * 2.2);
  yield;
  for (const [a, c, h, tear, k] of P) {
    yield;
    const f = (u, v) => {
      // the edges of a length have frayed away further down
      const w = v ** 1.6,
        l = a + tear * 0.42 * w * (0.7 + 0.5 * fray(v * 3.1, k)),
        r = c - tear * 0.42 * w * (0.7 + 0.5 * fray(v * 2.7, k + 3)),
        x = l + (r - l) * u,
        end = h * (1 + 0.055 * fray(u * 2.8 + k, k * 2));
      return [x, TOP - 0.2 - v * len * end, z + fold(x, v) * (0.35 + 0.65 * v) + 0.05 * v * Math.sin(k * 2)];
    };
    b.mt = 5;
    yield;
    cloth(
      b,
      (u, v) => f(1 - u, v),
      k < 2 ? 40 : 30,
      26,
      (u, v) => {
        const x = a + (c - a) * (1 - u),
          q = fold(x, v);
        return v > 0.93 ? '#5f3a2c' : q > 0.07 ? REDS[2] : q < -0.07 ? REDS[3] : REDS[(k + (v > 0.5 ? 1 : 0)) % 2];
      },
      { th: 0.014, under: '#5f2a2a', sway: 0.02 }
    );
    if (k === 1) J.mend(b, (u, v) => f(1 - u, v), 0.62, 0.45, 0.42, 0.15, '#3d8f8c', 1, 2);
    if (k === 3) J.mend(b, (u, v) => f(1 - u, v), 0.5, 0.36, 0.36, 0.12, '#b99763', 1, 4);
    if (k === 5) J.mend(b, (u, v) => f(1 - u, v), 0.5, 0.56, 0.45, 0.11, '#c98a4a', 1, 1);
  }
  // swags over the top: four loops gathered up between knots, gold braid along their hem
  yield;
  for (let s = 0; s < 4; s++) {
    yield;
    const a = X0 + ((X1 - X0) * s) / 4,
      c = X0 + ((X1 - X0) * (s + 1)) / 4,
      drop = [0.62, 0.72, 0.5, 0.66][s],
      f = (u, v) => {
        const q = Math.sin(PI * u),
          d = (0.07 + drop * q ** 0.8) * v;
        return [
          a + (c - a) * u,
          TOP - 0.06 - d + 0.018 * Math.sin(v * 24) * q,
          ZB + 0.34 + 0.2 * q * Math.sin(v * 2.4) + 0.045 * Math.sin(v * 21 + u * 3) * q
        ];
      };
    b.mt = 5;
    yield;
    cloth(
      b,
      (u, v) => f(1 - u, v),
      22,
      20,
      (u, v) =>
        Math.sin(v * 21 + (1 - u) * 3) > 0.35 ? REDS[2] : Math.sin(v * 21 + (1 - u) * 3) < -0.5 ? REDS[3] : REDS[1],
      { th: 0.014, under: '#5f2a2a', sway: 0.01 }
    );
    const E = Array.from({ length: 15 }, (_, i) => f(i / 14, 1));
    b.tube(E, 0.022, 0.022, GOLD, { per: 2 });
    yield;
    for (let i = 1; i < 14; i++)
      if ((i * 3 + s) % 7)
        b.beam(
          E[i],
          [E[i][0], E[i][1] - 0.1 - 0.02 * Math.sin(i * 3), E[i][2] + 0.01],
          0.012,
          i % 2 ? GOLD : '#b5832a',
          { r2: 0.018, seg: 6, sway: 0.03 }
        );
  }
  yield;
  for (let s = 0; s <= 4; s++) {
    yield;
    const x = X0 + ((X1 - X0) * s) / 4;
    b.mt = 5;
    b.blob(0.1, REDS[1], x, TOP - 0.1, ZB + 0.36, [0.9, 1.1, 0.8], { rough: 0.1 });
    yield;
    cloth(
      b,
      (u, v) => [
        x + (0.5 - u) * (0.1 + 0.16 * v),
        TOP - 0.14 - v * (0.46 + 0.06 * fray(u * 3, s)),
        ZB + 0.38 + 0.03 * Math.sin(u * 15) * v
      ],
      10,
      8,
      REDS[2],
      { th: 0.012, sway: 0.03 }
    );
    b.add(new Ring(0.085, 0.016, 7, 20), GOLD, [x, TOP - 0.16, ZB + 0.37], [PI / 2, 0, 0], [1, 1, 1.4]);
  }
  // wooden rings on the pole
  b.mt = 2;
  yield;
  for (let i = 0; i < 17; i++)
    b.add(
      new Ring(0.085, 0.013, 6, 18),
      '#b98a4e',
      [X0 + 0.08 + ((X1 - X0 - 0.16) * i) / 16, TOP - 0.17 + 0.012 * Math.sin(i * 4), ZB + 0.12],
      [0, PI / 2 + 0.2 * Math.sin(i * 3), 0]
    );
}
function* deck(b) {
  // joists and the posts they lie on; the grass has come up between them
  for (const z of [ZB + 0.12, -0.45, 0.85, ZF - 0.12])
    at(b, 0, Y - 0.055, z, 0, () => board(b, HX * 2 - 0.08, 0.12, 0.16, '#6b4a2e', { split: 0.3, nails: 0 }));
  for (const x of [-HX + 0.16, -0.95, 0.95, HX - 0.16])
    for (const z of [ZB + 0.12, 0.2, ZF - 0.12]) {
      J.trunk(b, [x, -0.3, z], [x + 0.01, Y - 0.2, z], 0.1, { bend: 0.01, stubs: 0, thin: 0.95, k: x + z });
      if (z !== 0.2) J.wound(b, x, Y - 0.3, Y - 0.2, z, 0.098, 0.015);
    }
  // the boards run from front to back; the ones over the hole stop where they broke
  const n = 26,
    w = (HX * 2) / n;
  yield;
  for (let i = 0; i < n; i++) {
    yield;
    const x = -HX + (i + 0.5) * w,
      c = DECK[(i * 7 + 2) % 5],
      e0 = ZB - 0.03 + 0.03 * Math.sin(i * 5.1),
      e1 = ZF + 0.05 + 0.05 * Math.sin(i * 3.7),
      y = Y + 0.005 * Math.sin(i * 2.9);
    const lay = (p, q, t = 0, sp = 0.5) =>
      at(
        b,
        x,
        y,
        (p + q) / 2,
        PI / 2 + 0.004 * Math.sin(i * 4),
        () => board(b, q - p, w - 0.014, 0.055, c, { split: sp }),
        t
      );
    const d = Math.abs(x - HOLE[0]) / HOLE[2];
    if (d < 1) {
      const g = HOLE[3] * Math.sqrt(1 - d * d * 0.7) * (1 + 0.25 * Math.sin(i * 9));
      lay(e0, HOLE[1] - g, 0, 1);
      lay(HOLE[1] + g, e1, 0, 1);
      if (i % 2) {
        // a splintered end that hangs down into it
        at(
          b,
          x,
          y - 0.1,
          HOLE[1] - g + 0.1,
          PI / 2,
          () => board(b, 0.34, w * 0.5, 0.03, '#c29d69', { split: 1, nails: 0 }),
          0
        );
      }
    } else if ((i * 5) % 11 === 3) {
      const m = e0 + (e1 - e0) * 0.58;
      lay(e0, m - 0.006);
      lay(m + 0.006, e1);
    } else lay(e0, e1);
  }
  // one came loose and lies across
  at(b, -1.25, Y + 0.05, 1.0, 0.35, () => board(b, 1.5, 0.19, 0.045, '#b08d62', { split: 1 }));
  // a bit of tin nailed over an older hole
  yield;
  at(b, 1.95, Y + 0.022, 1.05, 0.25, () => {
    const g = b.m;
    b.m = g.clone().multiply(new THREE.Matrix4().makeRotationX(-PI / 2));
    b.mt = 7;
    corr(b, -0.42, 0.42, -0.3, 0.3, ['#8fa0a6'], { sheet: 0.84, pitch: 0.12, deep: 0.02 });
    b.m = g;
  });
  yield;
  for (const [x, z] of [
    [1.6, 0.82],
    [2.3, 0.9],
    [1.58, 1.28],
    [2.28, 1.36]
  ]) {
    b.mt = 4;
    b.blob(0.022, '#6b4632', x, Y + 0.045, z, [1, 0.5, 1], { rough: 0 });
  }
  // front and sides: a skirt of short boards with gaps you can look through
  yield;
  for (let i = 0; i < 19; i++) {
    yield;
    if ([4, 11, 12, 16].includes(i)) continue;
    const x = -HX + 0.15 + (i * (HX * 2 - 0.3)) / 18,
      h = 0.6 + 0.07 * Math.sin(i * 4);
    yield;
    at(b, x, Y - 0.1 - h / 2, ZF - 0.03, 0, () => {
      const g = b.m;
      b.m = g
        .clone()
        .multiply(
          new THREE.Matrix4()
            .makeRotationZ(PI / 2 + 0.03 * Math.sin(i * 7))
            .multiply(new THREE.Matrix4().makeRotationX(PI / 2))
        );
      board(b, h, 0.2, 0.03, ['#7d5533', '#8a5f38', '#6f4a2c'][i % 3], { split: 0.6, nails: 0 });
      b.m = g;
    });
  }
  // two steps at the left: a crate and a shorter one before it
  yield;
  for (const [z, h, d] of [[ZF + 0.3, 0.5, 0.5]])
    at(b, -2.05, 0, z, 0.04, () => {
      for (const x of [-0.48, 0.48]) {
        b.mt = 2;
        b.box(0.07, h - 0.03, d - 0.06, '#6b4a2e', x, h / 2 - 0.02, 0);
      }
      for (let i = 0; i < 3; i++)
        at(b, 0, h, -d / 2 + 0.09 + i * 0.165, 0, () => board(b, 1.15, 0.155, 0.05, DECK[(i * 2) % 5], { split: 0.5 }));
      at(b, 0, h * 0.5, d / 2 - 0.02, 0, () => {
        const g = b.m;
        b.m = g.clone().multiply(new THREE.Matrix4().makeRotationX(PI / 2));
        board(b, 1.02, 0.2, 0.03, '#8a5f38', { split: 0.6 });
        b.m = g;
      });
    });
}
function* frame(b) {
  for (const x of [-HX + 0.2, HX - 0.2]) {
    yield;
    J.trunk(b, [x, -0.3, ZB], [x + 0.02, TOP + 0.42, ZB], 0.115, { k: x, stubs: 3, bend: 0.006 });
    J.wound(b, x + 0.01, TOP - 0.13, TOP + 0.1, ZB, 0.104, 0.021);
    lash(b, x, TOP, ZB + 0.05, 0.13, 0.13, 4);
    J.wound(b, x, Y + 0.04, Y + 0.2, ZB, 0.112, 0.02);
    // what holds it up from behind and from the side
    J.trunk(b, [x * 1.02, -0.2, ZB - 1.05], [x, 2.7, ZB - 0.06], 0.07, { k: x * 2, stubs: 1, bend: 0.008 });
    J.wound(b, x, 2.56, 2.74, ZB - 0.02, 0.13, 0.016);
  }
  J.trunk(b, [-HX - 0.1, TOP, ZB + 0.12], [HX + 0.12, TOP + 0.05, ZB + 0.12], 0.082, { k: 5, stubs: 3, bend: 0.006 });
  // the crossed sticks at the back, seen where the curtain is gone
  b.mt = 2;
  b.beam([-HX + 0.2, 1.1, ZB - 0.02], [HX - 0.2, 3.9, ZB - 0.06], 0.045, '#5f4029', { seg: 10 });
  b.beam([HX - 0.2, 1.1, ZB - 0.06], [-HX + 0.2, 3.9, ZB - 0.02], 0.045, '#6b4a2e', { seg: 10 });
  // the pole with the pennants
  const px = HX + 0.28,
    pz = ZF - 0.5;
  J.trunk(b, [px, -0.3, pz], [px + 0.02, 3.1, pz], 0.09, { k: 9, stubs: 3, bend: 0.008 });
  J.trunk(b, [px + 0.55, -0.1, pz + 0.35], [px + 0.03, 1.5, pz + 0.02], 0.055, { k: 3, stubs: 0, bend: 0.01 });
  J.wound(b, px, 1.35, 1.52, pz, 0.088, 0.018);
  J.wound(b, px + 0.02, 2.84, 3.04, pz, 0.08, 0.017);
  J.pennants(b, [HX - 0.18, TOP + 0.1, ZB + 0.02], [px + 0.02, 2.95, pz], 0.42, 12, {
    cols: ['#c9574f', '#efdfbe', '#d9a441', '#3d8f8c', '#efdfbe']
  });
  b.mt = 5;
  rope(b, [px + 0.02, 2.9, pz], [px + 0.1, 1.9, pz + 0.05], -0.03, 0.013, CORD, 4);
}
// footlights made of tins, a stool, and a trunk that never got unpacked
const TINS = [-2.2, -1.3, -0.35, 0.6, 1.5, 2.3];
function* props(b) {
  TINS.forEach((x, i) => {
    at(b, x, Y + 0.01, ZF - 0.13, 0.1 * Math.sin(i * 4), () => {
      b.mt = 4;
      const c = ['#a9abb3', '#c0533f', '#a9abb3', '#4f8a8c', '#b58a3c', '#a9abb3'][i],
        O = [
          [0.02, 0],
          [0.078, 0],
          [0.082, 0.01],
          [0.078, 0.02],
          [0.078, 0.17],
          [0.083, 0.178],
          [0.076, 0.185],
          [0.07, 0.17],
          [0.07, 0.02]
        ].map(q => new THREE.Vector2(...q));
      b.add(
        new THREE.LatheGeometry(O, 22, 0.5, TAU * 0.72),
        c,
        [0, 0, 0],
        [0, PI * 0.78 + 0.1, 0],
        [1, 1, 1],
        0,
        0,
        0.03
      );
      b.mt = 1;
      b.blob(0.042, '#ffdf9a', 0, 0.085, 0.0, [1, 1.3, 1], { rough: 0, glow: 0.3, plain: 1, d: 2 });
      b.mt = 4;
      b.cyl(0.02, 0.026, 0.04, '#4a4f58', 0, 0.02, 0, [0, 0, 0], { seg: 10 });
    });
  });
  b.mt = 1;
  rope(b, [TINS[0], Y + 0.02, ZF - 0.22], [TINS[5], Y + 0.02, ZF - 0.22], 0, 0.011, '#2b2a2d', 10);
  // the stool under the spot where everybody forgot their lines
  yield;
  at(b, -0.75, Y, -0.35, 0.4, () => {
    b.mt = 7;
    b.cyl(0.24, 0.235, 0.05, '#c0533f', 0, 0.55, 0, [0, 0, 0], { seg: 32 });
    plate(
      at0(b, 0.576),
      Array.from({ length: 10 }, (_, i) => [
        Math.sin((i / 10) * TAU) * (i % 2 ? 0.07 : 0.17),
        Math.cos((i / 10) * TAU) * (i % 2 ? 0.07 : 0.17)
      ]),
      0,
      0.006,
      '#efdfbe',
      { bevel: 0 }
    );
    b.m = b.m1;
    b.mt = 2;
    for (let i = 0; i < 4; i++) {
      const a = i * 1.57 + 0.78;
      b.beam(
        [Math.cos(a) * 0.14, 0.54, Math.sin(a) * 0.14],
        [Math.cos(a) * 0.23, 0.005, Math.sin(a) * 0.23],
        0.022,
        '#7d5533',
        { seg: 10 }
      );
      const c = a + 1.57;
      b.beam(
        [Math.cos(a) * 0.195, 0.2, Math.sin(a) * 0.195],
        [Math.cos(c) * 0.195, 0.2, Math.sin(c) * 0.195],
        0.012,
        '#96683e',
        { seg: 8 }
      );
    }
  });
  // the trunk: arched lid, straps, a stocking caught in it
  yield;
  at(b, -2.15, Y, -0.85, 0.5, () => {
    const w = 0.42,
      d = 0.27,
      h = 0.34;
    b.mt = 2;
    for (let i = 0; i < 4; i++)
      for (const s of [0, 1])
        at(b, 0, 0.045 + i * 0.085, s ? -d : d, s ? PI : 0, () =>
          flat(b, () => board(b, w * 2, 0.08, 0.028, ['#4f6f6a', '#5a7c76'][i % 2], { split: 0, nails: 0 }))
        );
    for (let i = 0; i < 4; i++)
      for (const s of [-1, 1])
        at(b, s * w, 0.045 + i * 0.085, 0, (s * PI) / 2, () =>
          flat(b, () => board(b, d * 2, 0.08, 0.028, '#4f6f6a', { split: 0, nails: 0 }))
        );
    b.mt = 7;
    cloth(
      b,
      (u, v) => [(0.5 - u) * (w * 2 + 0.05), h + 0.02 + Math.sin(v * PI) * 0.17, -Math.cos(v * PI) * (d + 0.03)],
      8,
      16,
      '#55766f',
      { th: 0.014 }
    );
    for (const s of [-1, 1])
      (plate(
        at1(b, s * (w + 0.012), s),
        [
          ...Array.from({ length: 13 }, (_, i) => [
            Math.cos((i / 12) * PI) * (d + 0.02),
            h + 0.01 + Math.sin((i / 12) * PI) * 0.165
          ])
        ],
        -0.012,
        0.012,
        '#4f6f6a',
        { bevel: 0 }
      ),
        (b.m = b.m1));
    b.mt = 5;
    for (const x of [-0.24, 0.24])
      cloth(
        b,
        (u, v) => [x + (0.5 - u) * 0.07, h + 0.036 + Math.sin(v * PI) * 0.172, -Math.cos(v * PI) * (d + 0.045)],
        2,
        16,
        '#8a4f2c',
        { th: 0.008 }
      );
    for (const x of [-0.24, 0.24]) b.box(0.07, h, 0.016, '#8a4f2c', x, h / 2 + 0.01, d + 0.022);
    b.mt = 4;
    for (const x of [-0.24, 0.24]) b.add(new Ring(0.045, 0.009, 7, 18), GOLD, [x, 0.25, d + 0.036]);
    plate(
      b,
      [
        [-0.06, 0.26],
        [0.06, 0.26],
        [0.06, 0.37],
        [-0.06, 0.37]
      ],
      d + 0.016,
      d + 0.03,
      GOLD,
      { bevel: 0.005 }
    );
    b.mt = 5;
    cloth(
      b,
      (u, v) => [
        0.1 + (0.5 - u) * 0.1,
        h + 0.03 - v * 0.24,
        d + 0.035 + 0.03 * Math.sin(v * 3) + 0.01 * Math.sin(u * 9)
      ],
      4,
      12,
      (u, v) => (Math.floor(v * 8) % 2 ? '#efdfbe' : '#c9574f'),
      { th: 0.008 }
    );
  });
  yield;
  for (const [x, z, r, k] of [
    [-HX + 0.05, ZF + 0.1, 0.34, 1],
    [HX - 0.2, ZF + 0.12, 0.42, 2],
    [HX + 0.1, ZB + 0.3, 0.36, 3],
    [-HX - 0.05, 0.1, 0.34, 4],
    [0.6, ZF + 0.12, 0.3, 5],
    [-HX, ZB - 0.1, 0.4, 6]
  ])
    J.overgrown(b, x, z, r, k);
  yield;
  for (const [x, z, r] of [
    [HX - 0.35, ZF - 0.55, 0.28],
    [-HX + 0.3, -1.3, 0.24],
    [0.1, 0.05, 0.2]
  ])
    moss(b, x, Y + 0.02, z, r, r * 0.7, 0.05);
  // something grew up through the hole
  tuftOf(b, HOLE[0] + 0.1, 0.1, HOLE[1], 14, 1.15);
}
const mul = (b, m) => {
    b.m1 = b.m;
    b.m = (b.m ? b.m.clone() : new THREE.Matrix4()).multiply(m);
    return b;
  },
  at0 = (b, y) => mul(b, new THREE.Matrix4().makeRotationX(-PI / 2).setPosition(0, y, 0)),
  at1 = (b, x, s) => mul(b, new THREE.Matrix4().makeRotationY((s * PI) / 2).setPosition(x, 0, 0)),
  flat = (b, fn) => {
    const g = b.m;
    b.m = g.clone().multiply(new THREE.Matrix4().makeRotationX(PI / 2));
    fn();
    b.m = g;
  };
function* stage(X, o) {
  const S = J.stand(X, o),
    lamps = TINS.map(x => [x, Y + 0.11, ZF - 0.13]);
  yield;
  for (const [seed, fn] of [
    [9941, deck],
    [9942, frame],
    [9943, curtain],
    [9944, props]
  ]) {
    yield;
    const b = J.build(seed);
    yield* fn(b);
    if (fn === frame)
      lamps.push(
        ...J.bulbs(b, [-HX + 0.25, TOP + 0.02, ZB + 0.5], [HX - 0.25, TOP + 0.02, ZB + 0.5], 0.16, 11, {
          cols: ['#ffdf9a', '#ff9a8a', '#ffe9b8', '#9fd8d0']
        })
      );
    yield* S.show(b);
  }
  const wl = lamps.map(p => S.w(...p));
  let on = 0,
    k = 0;
  return {
    root: S.root,
    spot: S.w(0, Y + 1.2, 0.9),
    front: S.w(0, 1.2, ZF + 1.6),
    solids: [
      S.post(-HX + 0.2, ZB, 0.13, -1, TOP + 0.4),
      S.post(HX - 0.2, ZB, 0.13, -1, TOP + 0.4),
      S.post(HX + 0.28, ZF - 0.5, 0.11, -1, 3.1),
      S.box(0, ZB + 0.1, HX - 0.3, 0.1, Y, TOP),
      S.box(-2.15, -0.85, 0.42, 0.3, Y, Y + 0.45),
      S.post(-0.75, -0.35, 0.2, Y, Y + 0.55)
    ],
    half: [3.9, 3],
    // what your feet find: the deck and the step up to it. Under the boards there is no room for you
    under: S.box(0, (ZB + ZF) / 2, HX - 0.12, (ZF - ZB) / 2 - 0.12, -1, Y - 0.1),
    floor(px, py, pz) {
      const [x, z] = S.local(px, pz),
        h = py - o.y;
      if (Math.abs(x) < HX + 0.03 && z > ZB - 0.05 && z < ZF + 0.08 && Y <= h + 0.02) return o.y + Y;
      if (Math.abs(x + 2.05) < 0.6 && Math.abs(z - ZF - 0.3) < 0.29 && 0.5 <= h + 0.02) return o.y + 0.5;
      return -99;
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
        if (q > 0) J.glow(dot, p, T, i, i < 6 ? q * 1.5 : q);
      });
    }
  };
}
export const makeStage = J.light(stage);
