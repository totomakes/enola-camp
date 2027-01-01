// What the crew dragged out to their fort: the water tower, the light poles, old seats, tyres and a car nobody drove home.
import * as THREE from 'three';
import { MT, Ring, Tin, Turned } from './look.js';
import {
  brush,
  TAU,
  V,
  WOODS,
  ROPE,
  TRUNK,
  INK,
  DARK,
  MOSS,
  MOSS2,
  pick,
  rr,
  on,
  ink,
  slab,
  plate,
  paint,
  blot,
  drips,
  crack,
  made,
  dice,
  tuftOf,
  fuzz,
  moss,
  leafCloud,
  ivy,
  vineOn,
  cloth,
  patch,
  rope,
  wrap,
  board,
  planks,
  post,
  ladder
} from './kit.js';
import { ell, cap, chain, sculpt, hue, blend, sm, fleck } from './sculpt.js';
const R90 = Math.PI / 2,
  RUST = hue('#7d3f22'),
  RUST2 = hue('#a5592f'),
  GREEN = hue('#66772f'),
  GREEN2 = hue('#86953f'),
  SOOT = hue('#2a2522');
// moss settles where a surface looks up, in broken patches
const mossy = (p, n, c, k = 0.5, s = 1) => {
  const f = fleck(p[0] * s, p[1] * s, p[2] * s) * 0.16 + 0.5,
    t = sm(1 - k, 1 - k + 0.22, n.y * 0.55 + f * 0.6);
  blend(c, fleck(p[2] * 3 * s, p[0] * 3 * s, p[1] * 3 * s) > 0 ? GREEN : GREEN2, t * 0.92);
  return t;
};
// colour that changes softly over whatever fn builds, by place
const stain = (b, fn, tint) => {
  const a = b.c.length;
  fn();
  for (let i = a; i < b.c.length; i += 3) {
    const c = [b.c[i], b.c[i + 1], b.c[i + 2]];
    tint(b.p[i], b.p[i + 1], b.p[i + 2], c);
    b.c[i] = c[0];
    b.c[i + 1] = c[1];
    b.c[i + 2] = c[2];
  }
};

// ---- the tank: corrugated sheets on a timber trestle, a cone for a hat, a pipe down one leg
const TW = ['#8d6b4c', '#7c5c41', '#9a7857', '#6f523b'];
const tower = b => {
  const H = 7.2,
    T = 2.0,
    B = 2.75,
    leg = (x, z) => t => [x * (B + (T - B) * t), -0.5 + (H + 0.5) * t, z * (B + (T - B) * t)],
    Y = y => (y + 0.5) / (H + 0.5);
  for (const x of [-1, 1])
    for (const z of [-1, 1]) {
      const p = leg(x, z);
      board(b, p(0), p(1), 0.4, 0.4, pick(b, TW));
      b.box(0.72, 0.3, 0.72, '#8b857a', x * B * 0.995, 0.1, z * B * 0.995);
      b.post(0.34, H, x * B * 0.9, z * B * 0.9);
    }
  for (let k = 0; k < 4; k++) {
    const c = [
        [-1, 1],
        [1, 1],
        [1, -1],
        [-1, -1]
      ],
      [p, q] = [leg(...c[k]), leg(...c[(k + 1) % 4])];
    for (const [y0, y1] of [
      [0.5, 3.5],
      [3.7, 6.7]
    ]) {
      board(b, p(Y(y0)), q(Y(y1)), 0.24, 0.11, pick(b, TW));
      board(b, q(Y(y0)), p(Y(y1)), 0.24, 0.11, pick(b, TW));
    }
    for (const y of [3.6, 6.85]) board(b, p(Y(y)), q(Y(y)), 0.3, 0.16, pick(b, TW));
    made(b, MT.METAL, () => {
      for (const y of [0.5, 3.6, 6.85]) {
        const m = p(Y(y)),
          d = q(Y(y));
        for (const t of [0.05, 0.95])
          b.blob(
            0.05,
            '#4a3a33',
            m[0] + (d[0] - m[0]) * t + (d[2] - m[2]) * 0.02,
            y,
            m[2] + (d[2] - m[2]) * t - (d[0] - m[0]) * 0.02,
            [1, 1, 1],
            { rough: 0 }
          );
      }
    });
  }
  // the deck, its rail, and the ladder up
  planks(b, -2.75, 2.75, -2.75, 2.75, H + 0.08, TW, { w: 0.42, t: 0.14, rag: 0.16 });
  for (const s of [-1, 1]) {
    board(b, [-2.7, H - 0.12, s * 2.3], [2.7, H - 0.12, s * 2.3], 0.26, 0.2, TW[1]);
    board(b, [s * 2.3, H - 0.12, -2.7], [s * 2.3, H - 0.12, 2.7], 0.26, 0.2, TW[3]);
  }
  for (let k = 0; k < 4; k++)
    on(b, [0, H + 0.1, 0], k * R90, () => {
      b.rail([-2.66, 0, 2.62], [k === 0 ? 0.9 : 2.66, 0, 2.62], 1.1);
      for (const x of [-2.6, -0.9, 0.9])
        board(b, [x, 0, 2.6], [x + (b.R() - 0.5) * 0.08, 1.12, 2.62], 0.11, 0.11, pick(b, TW));
      for (const y of [0.55, 1.08])
        if (!(k === 0 && y < 0.6))
          board(b, [-2.66, y, 2.64], [k === 0 ? 0.9 : 2.66, y + (b.R() - 0.5) * 0.07, 2.64], 0.13, 0.06, pick(b, TW));
    });
  ladder(b, [1.75, -0.3, 3.2], [1.75, H + 0.9, 2.72], 0.72, 17);
  b.solid(5.6, H + 6.4, 5.6, 0, H - 0.1);
  // sheets of tin: real ribs, dents, rust from every seam
  const R = 2.12,
    y0 = H + 0.2,
    h = 5.0,
    N = b.far ? 48 : 168,
    M = b.far ? 8 : 44,
    tint = (a, y) => {
      const s = Math.sin(a * 2.3 + 1) * 0.5 + Math.sin(a * 5.1 + y * 0.9) * 0.3 + Math.sin(y * 2.3 + a * 3.7) * 0.35,
        c = hue(
          ['#a7a49a', '#b7b3a6', '#97968f', '#aeb0a8'][
            Math.abs(Math.floor((a / TAU) * 7) + Math.floor((y - y0) / 1.25) * 3) % 4
          ]
        ),
        seam = Math.min(...[0, 1.25, 2.5, 3.75, 5].map(q => Math.abs(y - y0 - q))),
        run = Math.max(0, Math.sin(a * 17 + Math.sin(a * 5) * 3)) ** 3 * sm(1.1, 0, (y0 + h - y) % 1.25);
      blend(c, RUST2, sm(0.3, 0.95, s) * 0.75);
      blend(c, RUST, Math.min(0.9, sm(0.16, 0, seam) * 0.7 + run * 0.65 + sm(0.75, 1.2, s) * 0.5));
      blend(c, SOOT, sm(1.0, 0, y - y0) * 0.28);
      return c;
    };
  made(b, MT.METAL, () => {
    const at = (i, j) => {
      const a = (i / N) * TAU,
        y = y0 + (h * j) / M,
        d =
          -0.09 * Math.exp(-((a - 1.2) ** 2 * 9 + (y - y0 - 1.6) ** 2 * 1.3)) -
          0.07 * Math.exp(-((a - 4.4) ** 2 * 7 + (y - y0 - 3.4) ** 2 * 1.7)),
        r = R + (b.far ? 0 : 0.032 * Math.sin((i * TAU) / 4)) + d;
      return [Math.sin(a) * r, y, Math.cos(a) * r, a];
    };
    const put = p => {
      const c = tint(p[3], p[1]);
      b.p.push(...bPoint(b, p));
      b.c.push(...c);
      b.f.push(0, 0);
      b.iw.push(1);
      b.n.push(0, 0, 0);
      b.l.push(p[3] * R * 1.4, p[1], 3, MT.METAL);
    };
    for (let i = 0; i < N; i++)
      for (let j = 0; j < M; j++) {
        const a = at(i, j),
          c = at(i + 1, j),
          d = at(i + 1, j + 1),
          e = at(i, j + 1);
        for (const q of [a, c, d, a, d, e]) put(q);
      }
    for (const y of [0, 1.25, 2.5, 3.75, 5]) {
      b.add(new Ring(R + 0.035, 0.036, 7, 60), '#6f5a4c', [0, y0 + y, 0], [R90, 0, 0]);
      for (let i = 0; i < 26; i++) {
        const a = (i / 26) * TAU;
        b.blob(0.032, '#5f4c40', Math.sin(a) * (R + 0.07), y0 + y, Math.cos(a) * (R + 0.07), [1, 1, 1], { rough: 0 });
      }
    }
    b.cyl(R - 0.02, R - 0.02, 0.06, '#5b544d', 0, y0 + 0.02, 0);
    // the hat: folded sheets, a cap and a stay for the lamp
    const F = 14;
    for (let i = 0; i < F; i++) {
      const a = (i / F) * TAU,
        e = ((i + 1) / F) * TAU,
        c = ['#8d8a82', '#9d8a78', '#8a5f47', '#a19e93'][(i * 5 + (i >> 1)) % 4],
        P = (q, r, y) => [Math.sin(q) * r, y0 + h + y, Math.cos(q) * r];
      const m = (a + e) / 2;
      cloth(
        b,
        (u, v) => P(a + (e - a) * u, (R + 0.32) * (1 - v) + 0.1, -0.06 + 1.55 * v + 0.03 * Math.sin(u * Math.PI)),
        3,
        5,
        (u, v) => (v < 0.22 && Math.sin(u * 7 + i * 3) > 0.1 ? '#7d4a31' : c),
        { th: 0.018 }
      );
      b.beam(P(a, R + 0.33, -0.03), P(a, 0.1, 1.53), 0.035, '#6d6a63', { seg: 7 });
    }
    b.cyl(0.2, 0.3, 0.22, '#6d6a63', 0, y0 + h + 1.55, 0);
    b.beam([0, y0 + h + 1.5, 0], [0, y0 + h + 3.1, 0], 0.04, '#5b5550', { seg: 8 });
    b.beam([-0.35, y0 + h + 2.55, 0], [0.35, y0 + h + 2.6, 0], 0.02, '#5b5550');
    b.beam([-0.22, y0 + h + 2.85, 0], [0.22, y0 + h + 2.87, 0], 0.02, '#5b5550');
    // the pipe, its valve and a breaker box the crew wired in
    b.tube(
      [
        [-1.5, y0 + 0.35, 1.75],
        [-1.75, y0 + 0.3, 2.3],
        [-2.2, y0 + 0.1, 2.75],
        [-2.35, H - 0.6, 2.85],
        [-2.5, 3, 2.95],
        [-2.62, 0.6, 3.0],
        [-2.62, 0.25, 3.3]
      ],
      0.115,
      0.115,
      '#77736b',
      { per: 5 }
    );
    for (const y of [H - 0.9, 4.4, 1.5])
      b.cyl(0.17, 0.17, 0.16, '#6a5b4e', -2.35 - (H - y) * 0.035, y, 2.86 + (H - y) * 0.02);
    b.add(new Ring(0.26, 0.03, 7, 22), '#a8372a', [-2.53, 1.95, 3.24], [0.1, 0, 0]);
    for (let i = 0; i < 3; i++)
      b.beam(
        [-2.53 + Math.cos(i * 2.1) * 0.25, 1.95 + Math.sin(i * 2.1) * 0.25, 3.24],
        [-2.53, 1.95, 3.24],
        0.02,
        '#a8372a'
      );
    b.beam([-2.53, 1.95, 2.95], [-2.53, 1.95, 3.24], 0.04, '#5b5550');
  });
  made(b, MT.PAINT, () => {
    b.box(0.9, 1.15, 0.36, '#a43c2e', 0.2, 1.9, 2.93);
    b.box(0.78, 1.0, 0.05, '#8f3226', 0.2, 1.92, 3.13);
    b.box(0.1, 0.3, 0.12, '#cfcac0', 0.47, 1.9, 3.2);
  });
  board(b, [-2.6, 1.95, 2.72], [2.6, 1.95, 2.72], 0.3, 0.1, TW[2]);
  board(b, [-2.6, 1.35, 2.75], [2.6, 1.35, 2.75], 0.24, 0.1, TW[0]);
  on(b, [0.2, 2.16, 3.17], 0, () =>
    made(b, MT.PAINT, () => {
      const P = [
        [0.05, 0.2],
        [-0.09, -0.01],
        [0.02, -0.01],
        [-0.06, -0.2]
      ];
      paint(b, P, 0.022, '#f0c53a', 0.01);
    })
  );
  rope(b, [0.2, 2.5, 2.95], [1.2, H - 0.1, 2.4], 0.12, 0.03, '#26231f', 7);
  rope(b, [0.4, 1.35, 2.98], [1.5, 0.06, 3.9], 0.1, 0.035, '#26231f', 8);
  // painted by hand: a smile, and a row of tally marks
  const wrapAt = (a, y, d = 0.06) => [Math.sin(a) * (R + d), y, Math.cos(a) * (R + d)],
    stroke = (pts, r, col) =>
      made(b, MT.PAINT, () => {
        for (let i = 1; i < pts.length; i++)
          b.beam(wrapAt(...pts[i - 1]), wrapAt(...pts[i]), r, col, { seg: 6, vary: 0.03 });
      });
  const my = y0 + 2.9,
    ma = 0.15;
  stroke(
    Array.from({ length: 29 }, (_, i) => [ma + Math.cos((i / 28) * TAU) * 0.46, my + Math.sin((i / 28) * TAU) * 0.95]),
    0.05,
    '#d8b23a'
  );
  stroke(
    Array.from({ length: 11 }, (_, i) => [ma + (i / 10 - 0.5) * 0.52, my - 0.28 - Math.sin((i / 10) * Math.PI) * 0.3]),
    0.05,
    '#d8b23a'
  );
  for (const s of [-1, 1])
    stroke(
      [
        [ma + s * 0.15, my + 0.16],
        [ma + s * 0.15, my + 0.42]
      ],
      0.065,
      '#d8b23a'
    );
  for (let i = 0; i < 5; i++)
    stroke(
      i < 4
        ? [
            [1.15 + i * 0.1, y0 + 1.5],
            [1.13 + i * 0.1, y0 + 2.05]
          ]
        : [
            [1.08, y0 + 1.6],
            [1.5, y0 + 1.95]
          ],
      0.028,
      '#ddd6c6'
    );
  stroke(
    [
      [-1.35, y0 + 3.2],
      [-1.2, y0 + 3.65],
      [-1.05, y0 + 3.2],
      [-1.3, y0 + 3.4],
      [-1.1, y0 + 3.4]
    ],
    0.035,
    '#5fa3a8'
  );
  ivy(b, 2.72, H + 0.3, -1.4, 1.8, 2.6, 'z', { out: 1 });
  vineOn(
    b,
    [
      [2.7, 0.1, -2.7],
      [2.5, 1.8, -2.75],
      [2.62, 3.4, -2.45],
      [2.3, 5.2, -2.5],
      [2.25, 7, -2.35]
    ],
    0.05
  );
  for (const [x, z] of [
    [-2.7, 2.6],
    [2.8, -2.6],
    [2.6, 2.7],
    [-2.8, -2.7]
  ])
    tuftOf(b, x, 0, z, 18, 0.8, undefined, { r: 0.4 });
  moss(b, -2.5, H + 0.16, -2.3, 0.55, 0.5, 0.4);
};
// a point put through the builder's current turn
const bPoint = (b, p) => {
  if (!b.m) return [p[0], p[1], p[2]];
  const v = V(p[0], p[1], p[2]).applyMatrix4(b.m);
  return [v.x, v.y, v.z];
};

// ---- light pole: a tarred post with a crossarm, two porcelain cups, climbing pegs and a fuse box
export const POLE_H = 9.2;
const pole = b => {
  made(b, MT.WOOD, () => {
    b.tube(
      [
        [0, -0.6, 0],
        [0.02, 3, 0.02],
        [-0.03, 6, 0],
        [0, POLE_H, 0]
      ],
      0.25,
      0.19,
      '#8a6a49',
      { per: 5, vary: 0.16 }
    );
    b.cyl(0.13, 0.19, 0.1, '#6f5339', 0, POLE_H + 0.04, 0);
  });
  b.post(0.32, POLE_H);
  // drying split it lengthwise, and the foot was dipped in tar
  made(b, MT.BARK, () => b.cyl(0.262, 0.275, 0.9, '#3a2d26', 0, 0.28, 0, [0, 0, 0], { seg: 14, vary: 0.2 }));
  ink(b, 0, () => {
    for (const [a, y, l] of b.far
      ? []
      : [
          [2.2, 3.1, 1.7],
          [3.6, 3.7, 1.9],
          [-0.9, 2.95, 1.5]
        ])
      on(b, [0, y, 0], a, () =>
        on(b, [0, 0, 0], [-0.0061, 0, 0], () =>
          brush(
            b,
            [
              [0, 0],
              [0.025, l * 0.3],
              [-0.01, l * 0.65],
              [0.015, l]
            ],
            0.012,
            '#2f211a',
            0.25 - (y + 0.6) * 0.0061 + 0.004
          )
        )
      );
  });
  board(b, [-1.25, POLE_H - 0.7, 0.2], [1.25, POLE_H - 0.62, 0.2], 0.22, 0.17, '#7c5d40');
  for (const s of [-1, 1]) board(b, [s * 0.8, POLE_H - 0.68, 0.2], [0, POLE_H - 1.5, 0.2], 0.1, 0.08, '#6b4f36');
  for (const s of [-1, 1]) {
    made(b, MT.PLAIN, () => {
      for (const [y, r] of [
        [-0.5, 0.085],
        [-0.41, 0.105],
        [-0.31, 0.08],
        [-0.23, 0.06]
      ])
        b.cyl(r * 0.8, r, 0.09, '#dfe3dc', s * 1.05, POLE_H + y + 0.05, 0.2);
    });
    made(b, MT.METAL, () => b.beam([s * 1.05, POLE_H - 0.7, 0.2], [s * 1.05, POLE_H - 0.1, 0.2], 0.02, '#4b4540'));
  }
  made(b, MT.METAL, () => {
    for (let i = 0; i < 11; i++) {
      const s = i % 2 ? 1 : -1,
        y = 2.2 + i * 0.52;
      b.beam([s * 0.15, y, 0], [s * 0.48, y + 0.03, 0], 0.026, '#5d5650', { seg: 7 });
    }
    for (const y of [1.1, 2.0, 5.8]) b.add(new Tin(0.262, 0.262, 0.07, 14, 1, true), '#6a625b', [0, y, 0]);
    b.tube(
      [
        [0.02, 1.25, 0.3],
        [0.06, 3, 0.27],
        [-0.02, 6, 0.25],
        [0.0, POLE_H - 0.8, 0.3]
      ],
      0.035,
      0.03,
      '#2a2622',
      { per: 4 }
    );
    b.box(0.5, 0.68, 0.26, '#77807d', 0, 1.55, 0.36);
    b.box(0.43, 0.6, 0.03, '#8b9490', 0, 1.56, 0.5);
    b.beam([0.12, 1.42, 0.51], [0.12, 1.66, 0.6], 0.025, '#b5402f');
  });
  on(b, [-0.09, 1.62, 0.52], 0, () =>
    made(b, MT.PAINT, () =>
      paint(
        b,
        [
          [0.03, 0.13],
          [-0.06, 0],
          [0.02, 0],
          [-0.04, -0.13]
        ],
        0.015,
        '#eec13a',
        0.006
      )
    )
  );
  wrap(b, 0, 2.7, 0, 0.25, 4);
  wrap(b, 0, 7.4, 0, 0.22, 3);
  // a red rag tied round it, its two tails in the wind
  made(b, MT.CLOTH, () => {
    b.add(new Tin(0.232, 0.24, 0.13, 14, 1, true), '#c9402f', [0, 6.72, 0], [0.06, 0, 0.05]);
    b.blob(0.075, '#b23325', 0.24, 6.72, 0.04, [0.8, 1, 1.2], { rough: 0.8, d: 1 });
    for (const [k, l] of [
      [0, 0.75],
      [1, 0.52]
    ])
      cloth(
        b,
        (u, v) => [
          0.26 + v * (0.3 - k * 0.14) + (u - 0.5) * 0.05,
          6.72 - v * l + (v > 0.9 ? (u > 0.3 && u < 0.7 ? 0.09 : 0) : 0),
          0.05 + (u - 0.5) * (0.06 + 0.12 * v) - k * v * 0.2 + Math.sin(v * 7 + k) * 0.05
        ],
        3,
        9,
        k ? '#b23325' : '#d24a35',
        { sway: 0.5, th: 0.006, as: 1 }
      );
  });
  tuftOf(b, 0.1, 0, 0.2, 20, 0.75, undefined, { r: 0.35 });
  moss(b, 0, 0.1, 0, 0.45, 0.42, 0);
};

// ---- seats
const OL = '#717a3f',
  couch = b => {
    const c1 = hue('#767d42'),
      wear = (p, n, c) => {
        const f = fleck(p[0] * 1.3, p[1] * 1.6, p[2] * 1.3);
        blend(c, hue('#5a6136'), sm(0.1, 1.1, f) * 0.55);
        blend(c, hue('#a39a68'), sm(0.55, 0.9, n.y) * 0.22 + sm(0.7, 1.3, -f) * 0.25);
        blend(c, hue('#4a4a30'), sm(0.45, 0.1, p[1]) * 0.6);
        for (const x of [-0.02])
          blend(c, hue('#3b3f25'), sm(0.035, 0.0, Math.abs(p[0] - x)) * sm(0.55, 0.7, p[1]) * 0.8);
        mossy(p, n, c, 0.22, 1.2);
      };
    const box = (x, y, z, X, Y, Z, k, o = {}) => ({
        col: OL,
        k,
        f: (a, e, d) => {
          const r = o.r ?? 0.14,
            q = [Math.abs(a - x) - X + r, Math.abs(e - y) - Y + r, Math.abs(d - z) - Z + r];
          return Math.hypot(...q.map(v => Math.max(v, 0))) + Math.min(0, Math.max(...q)) - r;
        }
      }),
      dent = (x, y, z, r) => (a, e, d) => -0.07 * Math.exp(-((a - x) ** 2 + (e - y) ** 2 + (d - z) ** 2) / (r * r));
    const D = [
      dent(-0.7, 0.98, 0.2, 0.34),
      dent(0.72, 0.98, 0.25, 0.3),
      dent(-0.7, 1.45, -0.42, 0.05),
      dent(0.7, 1.42, -0.42, 0.05),
      dent(-1.05, 1.6, -0.44, 0.05),
      dent(1.05, 1.58, -0.44, 0.05),
      dent(-0.32, 1.62, -0.44, 0.05),
      dent(0.36, 1.6, -0.44, 0.05)
    ];
    sculpt(
      b,
      [
        box(0, 0.45, 0.02, 1.72, 0.27, 0.82, 0.04),
        box(-0.72, 0.8, 0.16, 0.7, 0.17, 0.68, 0.035, { r: 0.15 }),
        box(0.72, 0.8, 0.16, 0.7, 0.17, 0.68, 0.035, { r: 0.15 }),
        box(-0.73, 1.3, -0.6, 0.74, 0.52, 0.22, 0.035, { r: 0.2 }),
        box(0.73, 1.28, -0.6, 0.74, 0.52, 0.22, 0.035, { r: 0.2 }),
        box(0, 1.1, -0.78, 1.6, 0.62, 0.12, 0.05),
        ...[-1, 1].flatMap(s => [
          box(s * 1.62, 0.72, 0.02, 0.16, 0.42, 0.82, 0.06),
          cap([s * 1.66, 1.14, -0.72], [s * 1.66, 1.12, 0.82], 0.22, 0.22, OL, 0.06)
        ])
      ],
      b.far ? 0.11 : 0.047,
      {
        box: [-2, 0.1, -1.05, 2, 2, 1.15],
        grain: 1.4,
        mt: MT.CLOTH,
        bump: (x, y, z) => D.reduce((a, f) => a + f(x, y, z), 0) + 0.008 * Math.sin(x * 9 + y * 4) * Math.sin(z * 8),
        paint: wear
      }
    );
    // piping along the cushions, and a back that has been mended
    if (!b.far)
      made(b, MT.CLOTH, () => {
        const loop = (x, y, X, Y, z, low) =>
            [
              [-1, low],
              [-1, 0.7],
              [-0.9, 1],
              [0, 1.02],
              [0.9, 1],
              [1, 0.7],
              [1, low]
            ].map(([u, v], i) => [x + u * X, y + v * Y + (i === 3 ? -0.015 : 0), z]),
          pipe = P => b.tube(P, 0.019, 0.019, '#9a9a58', { per: 2, vary: 0.1 });
        for (const s of [-1, 1]) {
          pipe(loop(s * 0.72, 0.8, 0.65, 0.125, 0.79, -0.9));
          pipe(loop(s * 0.73, 1.29, 0.68, 0.46, -0.445, -0.55));
        }
        const back = (u, v) => [(u * 2 - 1) * 1.5, 1.6 - v * 1.1, -0.905];
        for (const u of [0.04, 0.5, 0.96]) pipe([back(u, 0), back(u, 0.5), back(u, 1)]);
        patch(b, back, 0.16, 0.34, 0.3, 0.68, '#b0573f', 1);
        patch(b, back, 0.68, 0.78, 0.55, 0.85, '#8a8e52', 1);
      });
    for (const s of [-1, 1]) {
      made(b, MT.CLOTH, () => {
        b.cyl(0.2, 0.2, 0.03, '#8a8e52', s * 1.66, 1.12, 1.045, [R90, 0, 0]);
        b.blob(0.035, '#5b5f34', s * 1.66, 1.12, 1.07, [1, 1, 0.5], { rough: 0 });
      });
      for (const z of [-0.7, 0.72]) b.cyl(0.09, 0.055, 0.24, '#4d3524', s * 1.5, 0.1, z);
    }
    made(b, MT.CLOTH, () => {
      cloth(
        b,
        (u, v) => [
          0.55 + u * 0.55,
          1.86 + Math.sin(v * 3) * 0.015 - Math.max(0, v - 0.4) * 1.0,
          -0.62 + Math.min(v, 0.4) * 0.6 + v * 0.1
        ],
        6,
        10,
        (u, v) => ((Math.floor(u * 6) + Math.floor(v * 10)) % 2 ? '#b0573f' : '#d5b98a'),
        { th: 0.018, sway: 0.04 }
      );
    });
    on(b, [-1.18, 0.98, 0.25], [-R90 + 0.1, 0, 0.4], () => blot(b, 0, 0, 0.15, 0.1, '#d8cfae', 0.05));
    b.solid(3.7, 1.3, 1.8);
    for (const x of [-1.5, 1.6]) tuftOf(b, x, 0, 1, 12, 0.5);
  };
const chair = b => {
  const M = '#8d8f8b',
    G = '#2f5a4b',
    G2 = '#5f7a55';
  made(b, MT.METAL, () => {
    for (const z of [-0.55, 0.55]) {
      b.beam([-0.6, 0, z], [0.6, 0.98, z], 0.026, M, { seg: 8 });
      b.beam([0.6, 0, z], [-0.6, 0.98, z], 0.026, M, { seg: 8 });
    }
    for (const x of [-0.6, 0.6]) {
      b.beam([x, 0, -0.55], [x, 0.98, 0.55], 0.024, M, { seg: 8 });
      b.beam([x, 0, 0.55], [x, 0.98, -0.55], 0.024, M, { seg: 8 });
      b.beam([x, 0.98, -0.55], [x * 1.02, 2.12, -0.68], 0.028, M, { seg: 8 });
      b.beam([x, 0.98, 0.55], [x, 1.42, 0.55], 0.026, M, { seg: 8 });
      b.beam([x, 0.98, -0.55], [x, 0.98, 0.55], 0.024, M, { seg: 8 });
      for (const z of [-0.55, 0.55]) b.blob(0.045, DARK, x, 0.02, z, [1, 0.7, 1], { rough: 0 });
    }
  });
  stain(
    b,
    () => {
      cloth(
        b,
        (u, v) => {
          const x = u * 2 - 1;
          return [x * 0.6, 1.0 - 0.12 * (1 - x * x) * (1 - (v * 2 - 1) ** 2 * 0.4), -0.55 + v * 1.12];
        },
        12,
        10,
        G2,
        { th: 0.02 }
      );
      cloth(
        b,
        (u, v) => {
          const x = u * 2 - 1;
          return [x * 0.63, 1.58 + v * 0.5 + 0.012 * Math.sin(u * 9), -0.64 - v * 0.05 - 0.09 * (1 - x * x)];
        },
        12,
        6,
        G,
        { th: 0.018 }
      );
      for (const s of [-1, 1])
        cloth(
          b,
          (u, v) => [
            s * (0.6 + (u - 0.5) * 0.17),
            1.44 + 0.015 * Math.sin(v * 7) - (u - 0.5) ** 2 * 0.06,
            -0.62 + v * 1.24
          ],
          4,
          8,
          G,
          { th: 0.022 }
        );
    },
    (x, y, z, c) => {
      const f = fleck(x * 3.1, y * 3.3, z * 3.1);
      blend(c, hue('#a59d6c'), sm(0.8, 1.35, f) * 0.6);
      blend(c, hue('#1f3a30'), sm(0.5, 1.3, -f) * 0.5);
    }
  );
  b.solid(1.2, 1.1, 1.1);
  tuftOf(b, 0.5, 0, 0.5, 10, 0.4);
};

// ---- rubber
const RUB = '#2e2e33';
const tyre = (b, p, r, R = 0.82, o = {}) =>
  on(b, p, r, () => {
    const W = R * 0.36,
      pr = [
        [0.55, -0.72],
        [0.6, -0.95],
        [0.78, -1.04],
        [0.93, -0.98],
        [1, -0.78],
        [1.012, -0.3],
        [1.012, 0.3],
        [1, 0.78],
        [0.93, 0.98],
        [0.78, 1.04],
        [0.6, 0.95],
        [0.55, 0.72],
        [0.53, 0.4],
        [0.53, -0.4],
        [0.55, -0.72]
      ].map(q => new THREE.Vector2(q[0] * R, q[1] * W * 0.5));
    made(b, MT.PLAIN, () => {
      b.add(new Turned(pr, 34), RUB, [0, 0, 0], [0, 0, 0], [1, 1, 1], 0, 0, 0.05);
      if (!b.far) {
        const n = 34;
        for (let i = 0; i < n; i++) {
          const a = (i / n) * TAU;
          for (const s of [-1, 1])
            b.box(
              0.035,
              W * 0.34,
              0.055,
              '#3d3d43',
              Math.sin(a + s * 0.035) * R * 1.012,
              s * W * 0.22,
              Math.cos(a + s * 0.035) * R * 1.012,
              [0, a, s * 0.5],
              { vary: 0.05 }
            );
        }
        for (const q of [-1, 1]) b.add(new Ring(R * 0.72, 0.012, 5, 34), '#47474d', [0, q * W * 0.53, 0], [R90, 0, 0]);
      }
    });
    if (o.rim)
      made(b, MT.METAL, () => {
        const C = o.rim;
        b.add(
          new Turned(
            [
              [0.5, -0.45],
              [0.55, -0.4],
              [0.5, -0.3],
              [0.46, 0.25],
              [0.55, 0.42],
              [0.5, 0.46],
              [0.44, 0.3]
            ].map(q => new THREE.Vector2(q[0] * R, q[1] * W)),
            30
          ),
          C
        );
        for (let i = 0; i < 5; i++) {
          const a = (i / 5) * TAU;
          b.beam([0, W * 0.3, 0], [Math.sin(a) * R * 0.47, W * 0.28, Math.cos(a) * R * 0.47], 0.075 * R, C, {
            r2: 0.055 * R,
            seg: 8
          });
          b.blob(
            0.018 * R,
            '#3b3733',
            Math.sin(a + 0.6) * R * 0.13,
            W * 0.42,
            Math.cos(a + 0.6) * R * 0.13,
            [1, 1, 1],
            { rough: 0 }
          );
        }
        b.cyl(0.13 * R, 0.17 * R, W * 0.28, C, 0, W * 0.3, 0);
        b.cyl(0.07 * R, 0.07 * R, 0.02, '#8f3226', 0, W * 0.45, 0);
      });
    if (o.leaf) {
      moss(b, 0.1, W * 0.52, 0.1, R * 0.5, R * 0.32, 0);
    }
  });
const tires = b => {
  tyre(b, [0, 0.16, 0], [0, 0, 0.02]);
  tyre(b, [0.06, 0.46, -0.05], [0.03, 1, -0.03]);
  tyre(b, [-0.05, 0.76, 0.04], [-0.02, 2, 0.04], 0.82, { leaf: 1 });
  tyre(b, [0.98, 0.8, 0.42], [R90 - 0.28, 0, -0.9], 0.82);
  tyre(b, [-0.5, 0.15, 1.35], [0.02, 0, -0.03], 0.8);
  b.solid(1.6, 1.0, 1.6);
  tuftOf(b, 0, 0.2, 0, 24, 1.0, undefined, { r: 0.3 });
  tuftOf(b, 1.4, 0, 0.1, 14, 0.6);
  tuftOf(b, -0.5, 0.1, 1.35, 16, 0.5, undefined, { r: 0.25 });
};
const wheels = b => {
  const A = '#a5a39c',
    B = '#8c867d',
    C = '#97705a';
  tyre(b, [0, 0.15, 0], [0, 0, 0], 0.74, { rim: A });
  tyre(b, [0.02, 0.42, 0], [0.04, 0.7, 0], 0.74, { rim: C });
  tyre(b, [0, 0.69, 0.02], [-0.03, 1.9, 0.05], 0.72, { rim: A });
  tyre(b, [-0.95, 0.72, 0.4], [R90 - 0.3, 0, 1.05], 0.74, { rim: B });
  tyre(b, [0.95, 0.72, 0.35], [R90 - 0.3, 0, -1.0], 0.74, { rim: A });
  tyre(b, [0.1, 0.66, 1.05], [R90 - 0.42, 0, 0], 0.7, { rim: C });
  made(b, MT.METAL, () => {
    for (const [x, y, z, r, a] of [
      [-0.9, 0.5, -0.75, 0.6, 0.9],
      [0.85, 0.55, -0.8, 0.62, -0.8]
    ])
      on(b, [x, y, z], [R90 - 0.35, 0, a], () => {
        b.add(
          new Turned(
            [
              [0, 0.08],
              [0.2, 0.1],
              [0.45, 0.06],
              [0.7, 0.12],
              [0.95, 0.03],
              [1, 0]
            ].map(q => new THREE.Vector2(q[0] * r, q[1] * 1.3)),
            30
          ),
          '#b0ada6'
        );
        for (let i = 0; i < 12; i++)
          b.cyl(
            0.04,
            0.04,
            0.01,
            '#4a4642',
            Math.sin((i / 12) * TAU) * r * 0.78,
            0.15,
            Math.cos((i / 12) * TAU) * r * 0.78
          );
      });
  });
  b.solid(2.4, 0.95, 2);
  tuftOf(b, -1.4, 0, 0.8, 18, 0.8);
  tuftOf(b, 1.5, 0, 0.7, 16, 0.7);
  vineOn(
    b,
    [
      [-1.6, 0, 0.1],
      [-1.2, 0.8, 0.1],
      [-0.6, 1.0, 0.2],
      [0, 0.95, 0.3]
    ],
    0.025
  );
};
// a bare tree with one long arm, and the tyre that hangs from it (fort.js swings it when you pass close)
export const HANG = [2.2, 5.35, 0.04],
  hanging = b => {
    rope(b, [0, 0, 0], [0, -2.75, 0], 0, 0.04, ROPE, 6);
    tyre(b, [0, -3.5, 0], [0, 0.3, R90], 0.8);
    wrap(b, 0, -2.72, 0, 0.13, 3);
  };
const swing = b => {
  made(b, MT.BARK, () => {
    b.tube(
      [
        [0, -0.5, 0],
        [0.06, 1.5, 0.02],
        [-0.05, 3.4, -0.04],
        [0.1, 5.4, 0.03],
        [0.02, 7.2, 0.1]
      ],
      0.52,
      0.3,
      '#7a5b41',
      { per: 6 }
    );
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * TAU + 0.3;
      b.tube(
        [
          [Math.cos(a) * 0.2, 0.75, Math.sin(a) * 0.2],
          [Math.cos(a) * 0.6, 0.2, Math.sin(a) * 0.6],
          [Math.cos(a) * 1.15, -0.12, Math.sin(a) * 1.15]
        ],
        0.24,
        0.06,
        '#6d5139',
        { per: 5 }
      );
    }
    b.tube(
      [
        [0.02, 4.2, 0],
        [0.8, 5.0, 0.1],
        [1.9, 5.45, 0.05],
        [3.0, 5.5, 0],
        [4.0, 5.85, -0.1]
      ],
      0.27,
      0.09,
      '#7a5b41',
      { per: 6 }
    );
    b.tube(
      [
        [3.0, 5.5, 0],
        [3.7, 5.4, 0.3],
        [4.3, 5.55, 0.5]
      ],
      0.1,
      0.03,
      '#7a5b41',
      { per: 5 }
    );
    b.tube(
      [
        [0.02, 5.7, 0],
        [-0.7, 6.4, -0.2],
        [-1.3, 7.4, -0.3],
        [-1.4, 8.3, -0.2]
      ],
      0.22,
      0.05,
      '#7a5b41',
      { per: 6 }
    );
    b.tube(
      [
        [0.04, 6.9, 0.1],
        [0.5, 7.9, 0.3],
        [0.4, 8.9, 0.5]
      ],
      0.24,
      0.05,
      '#7a5b41',
      { per: 6 }
    );
  });
  made(b, MT.BARK, () => b.blob(0.32, '#7a5b41', 0.02, 7.15, 0.1, [1, 1.1, 1]));
  b.post(0.6, 6);
  wrap(b, 2.2, 5.45, 0.04, 0.2, 3);
  moss(b, 0.3, 0.4, 0.4, 0.4, 0.35, 0.2);
  moss(b, 0.9, 5.32, 0.1, 0.4, 0.2, 0.6);
  moss(b, -0.6, 6.45, -0.18, 0.3, 0.18, 0.5);
  tuftOf(b, 0.8, 0, 0.7, 20, 0.7, undefined, { r: 0.4 });
};

const hammock = b => {
  const L = 2.7;
  for (const s of [-1, 1]) {
    made(b, MT.WOOD, () =>
      b.tube(
        [
          [s * L, -0.5, 0],
          [s * (L + 0.06), 1.2, 0.02],
          [s * (L + 0.16), 2.75, 0]
        ],
        0.17,
        0.14,
        '#7f6047',
        { per: 5 }
      )
    );
    b.post(0.2, 2.7, s * L, 0);
    wrap(b, s * (L + 0.13), 2.35, 0, 0.17, 4);
    made(b, MT.WOOD, () => b.beam([s * 1.82, 1.72, -0.72], [s * 1.82, 1.72, 0.72], 0.045, '#8f6f50', { seg: 9 }));
    for (let i = 0; i < 7; i++)
      b.tube(
        [
          [s * (L + 0.02), 2.3, 0],
          [s * 2.2, 1.95, (i / 6 - 0.5) * 0.75],
          [s * 1.82, 1.72, (i / 6 - 0.5) * 1.36]
        ],
        0.014,
        0.014,
        ROPE,
        { per: 3 }
      );
    tuftOf(b, s * L, 0, 0.1, 18, 0.65, undefined, { r: 0.3 });
  }
  const f = (u, v) => {
      const x = u * 2 - 1,
        z = v * 2 - 1;
      return [
        x * 1.8,
        1.7 - 1.0 * (1 - x * x) + z * z * (0.16 + 0.2 * (1 - x * x)) + 0.012 * Math.sin(x * 21 + z * 4),
        z * (0.68 - 0.1 * (1 - x * x))
      ];
    },
    P = ['#cdbb93', '#c3ab7f', '#d8c9a4', '#b79f74'];
  cloth(b, f, 26, 12, (u, v) => P[(Math.floor(u * 5.3) * 3 + Math.floor(v * 2.6)) % 4], { th: 0.014, sway: 0.06 });
  patch(b, f, 0.3, 0.42, 0.15, 0.42, '#5d8791');
  patch(b, f, 0.58, 0.7, 0.5, 0.8, '#8d8a4c');
  patch(b, f, 0.16, 0.25, 0.55, 0.85, '#a0644c');
  cloth(
    b,
    (u, v) => {
      const x = 0.15 + u * 0.8,
        q = v * 1.5;
      const [X, Y, Z] = f((x + 1.8) / 3.6, Math.min(1, 0.45 + q * 0.55));
      return [
        X,
        Y + 0.05 - Math.max(0, q - 1) * 1.15 + 0.02 * Math.sin(u * 14),
        Z + Math.min(0.1, Math.max(0, q - 1)) + 0.035 * Math.sin(u * 17) * v
      ];
    },
    14,
    16,
    (u, v) => (Math.floor(v * 9) % 3 === 1 ? '#a85a3d' : '#8d6747'),
    { th: 0.02, sway: 0.12 }
  );
  b.solid(3.2, 1.2, 1.2);
};

// ---- stones
// a stone for sculpting: its round faces cut by soft planes, so that it looks broken off and worn, not rolled
const hewn = (c, r, col, k, seed, from = 0.74) => {
  const R = dice(seed, 7.3, r[0] * 3),
    P = Array.from({ length: 11 }, (_, j) => {
      const Y = 1 - (2 * (j + 0.5)) / 11,
        a = j * 2.4 + R() * 1.1,
        q = Math.sqrt(1 - Y * Y);
      return [Math.cos(a) * q, Y, Math.sin(a) * q, from + R() * (1 - from)];
    }),
    size = Math.min(...r);
  return {
    col,
    k,
    f: (x, y, z) => {
      const X = (x - c[0]) / r[0],
        Y = (y - c[1]) / r[1],
        Z = (z - c[2]) / r[2];
      let m = 0;
      for (const p of P) m += Math.exp(((X * p[0] + Y * p[1] + Z * p[2]) / p[3]) * 10);
      return (Math.log(m) / 10 - 1) * size;
    }
  };
};

const STONES = ['#a7a294', '#b9a58b', '#94938a', '#c2b195', '#9fa096'],
  flat = (b, x, y, z, r, h, col, a) =>
    on(b, [x, y, z], [0, a, 0], () =>
      sculpt(
        b,
        [hewn([0, 0, 0], [r * 0.95, h * 1.06, r * 0.82], col, 0.02, x * 9 + y, 0.85)],
        b.far ? r * 0.22 : Math.max(0.03, r * 0.075),
        {
          box: [-r * 1.3, -h * 1.3, -r * 1.1, r * 1.3, h * 1.4, r * 1.1],
          grain: 1.3,
          mt: MT.STONE,
          bump: (X, Y, Z) => 0.014 * fleck(X * 1.2, Y * 2, Z * 1.2),
          paint: (p, n, c) => {
            blend(c, hue('#d8cfb9'), sm(0.3, 1.4, fleck(p[0] * 2, p[1] * 2, p[2] * 2)) * 0.4);
            blend(c, hue('#6d675d'), sm(-0.2, -0.9, n.y) * 0.5);
            mossy([p[0] + x, p[1] + y * 3, p[2]], n, c, y < 1 ? 0.52 : 0.36, 1.6);
          }
        }
      )
    );
const cairn = b => {
  flat(b, 0, 0.34, 0, 1.0, 0.42, STONES[4], 0.2);
  flat(b, 0.04, 0.94, 0.02, 0.72, 0.23, STONES[1], 1.1);
  flat(b, -0.05, 1.32, 0, 0.58, 0.2, STONES[2], 2.0);
  flat(b, 0.03, 1.66, 0.02, 0.47, 0.18, STONES[3], 0.7);
  flat(b, 0, 1.97, 0, 0.32, 0.17, STONES[0], 1.6);
  b.post(1, 1.9);
  fuzz(b, 0.3, 0.42, 0.4, 0.5, 0.2, 0.4, 14, 0.2, [MOSS, MOSS2]);
  tuftOf(b, 0.8, 0, 0.3, 14, 0.5);
};
const painted = b => {
  const rock = (x, z, r, a, face) =>
    on(b, [x, 0, z], [0, a, 0], () => {
      const col = '#b6ab97',
        S = [hewn([0, r * 0.55, 0], [r * 1.1, r * 0.92, r * 0.96], col, 0.02, x * 5 + z)];
      sculpt(b, S, b.far ? r * 0.2 : r * 0.058, {
        box: [-r * 1.3, -0.1, -r * 1.1, r * 1.35, r * 1.6, r * 1.15],
        grain: 1.2,
        mt: MT.STONE,
        bump: (X, Y, Z) => 0.012 * fleck(X * 2, Y * 2, Z * 2),
        paint: (p, n, c) => {
          blend(c, hue('#8b8172'), sm(0.2, 1.3, fleck(p[0] * 1.7, p[1] * 1.7, p[2] * 1.7)) * 0.5);
          blend(c, hue('#6d604f'), sm(r * 0.4, 0, p[1]) * 0.5);
          if (n.z > 0.1) face(p[0] / r, p[1] / r - 0.72, c);
          mossy(p, n, c, 0.4, 1.5);
        }
      });
    });
  const RD = hue('#b4473a'),
    BL = hue('#3f86a0'),
    OR = hue('#dd8a35'),
    dab = (c, k, d, r) => blend(c, k, sm(r, r * 0.78, d) * 0.85),
    smile = (x, y, r, w) => {
      const a = Math.atan2(-y, x),
        d = Math.hypot(x, y);
      return a > 0.35 && a < 2.8 ? Math.abs(d - r) / w : 9;
    };
  rock(-0.1, -0.55, 0.95, 0.1, (x, y, c) => {
    dab(c, RD, Math.hypot(x + 0.3, y - 0.14), 0.13);
    dab(c, RD, Math.hypot(x - 0.3, y - 0.16), 0.13);
    dab(c, RD, smile(x, y + 0.02, 0.36, 0.08), 1);
  });
  rock(-1.05, 0.5, 0.72, 0.3, (x, y, c) => {
    dab(c, OR, Math.hypot(x + 0.3, y - 0.16), 0.1);
    dab(c, OR, Math.hypot(x - 0.05, y - 0.26), 0.1);
    dab(c, OR, Math.hypot(x - 0.36, y - 0.12), 0.1);
    dab(c, BL, smile(x, y + 0.02, 0.36, 0.07), 1);
  });
  rock(1.0, 0.42, 0.88, -0.25, (x, y, c) => {
    for (const [k, col] of [
      [-0.12, RD],
      [0.32, BL]
    ])
      dab(c, col, Math.abs(x + y * 0.3 - k), 0.1);
    dab(c, BL, Math.hypot(x + 0.55, y - 0.1), 0.08);
    dab(c, BL, Math.hypot(x + 0.48, y + 0.2), 0.08);
    dab(c, BL, Math.hypot(x - 0.72, y + 0.05), 0.07);
  });
  b.post(1.3, 1.1);
  tuftOf(b, 0, 0, 0.8, 14, 0.45);
  tuftOf(b, -1.8, 0, 0.2, 12, 0.4);
};

// ---- a car the crew took apart: roof on the ground, its doors leaning round it like tents
const doors = b => {
  const C = ['#5f9288', '#c4705a', '#6d9c92', '#b9654f'],
    rust = (x, y, z, c) => {
      const f = fleck(x * 1.5, y * 1.8, z * 1.5) + fleck(z * 4, x * 4, y * 5) * 0.25;
      blend(c, RUST2, sm(0.35, 0.8, f) * 0.85);
      blend(c, RUST, sm(0.75, 1.2, f));
      blend(c, hue('#cfc6b2'), sm(0.7, 1.3, -f) * 0.25);
    };
  const door = (x, z, yaw, lean, c, s) =>
    on(b, [x, 0, z], [0, yaw, 0], () =>
      on(b, [0, 0, 0], [lean, 0, 0], () => {
        made(b, MT.PAINT, () => {
          plate(
            b,
            [
              [-1.15, 0.02],
              [1.05, 0.02],
              [1.18, 0.35],
              [1.18, 1.15],
              [-1.18, 1.2],
              [-1.2, 0.3]
            ],
            -0.09,
            0.09,
            c,
            { bevel: 0.035 }
          );
          cloth(
            b,
            (u, v) => [
              -1.1 + u * 2.2,
              0.12 + v * 0.98,
              0.1 + 0.045 * Math.sin(v * Math.PI) - (Math.abs(v - 0.55) < 0.035 ? 0.02 : 0)
            ],
            22,
            16,
            c,
            { th: 0.006 }
          );
        });
        made(b, MT.PAINT, () => {
          const P = [
            [-1.13, 1.12],
            [-0.72, 2.02],
            [0.55, 2.1],
            [1.1, 1.12]
          ];
          for (let i = 0; i < 3; i++)
            b.beam([...P[i], 0], [...P[i + 1], 0], 0.065, i === 1 ? '#8a5a44' : c, { seg: 9 });
          for (const p of P.slice(1, 3)) b.blob(0.07, c, ...p, 0, [1, 1, 1], { rough: 0 });
          b.beam([-0.42, 1.15, 0], [-0.42, 2.0, 0], 0.035, c, { seg: 7 });
        });
        made(b, MT.METAL, () => {
          b.box(0.34, 0.07, 0.05, '#b7b3a8', 0.78, 0.93, 0.16);
          b.box(2.1, 0.05, 0.03, '#a9a69c', 0, 0.62, 0.15);
          b.beam([1.15, 0.3, -0.05], [1.32, 0.3, -0.12], 0.05, '#5b5550');
          b.beam([1.15, 0.95, -0.05], [1.32, 0.95, -0.12], 0.05, '#5b5550');
        });
        made(b, MT.CLOTH, () => b.box(1.9, 0.8, 0.04, '#4f4238', 0, 0.62, -0.1));
      })
    );
  stain(
    b,
    () => {
      on(b, [0, 0.55, -0.15], [0.05, 0.15, -0.04], () => {
        made(b, MT.PAINT, () =>
          cloth(
            b,
            (u, v) => {
              const x = u * 2 - 1,
                z = v * 2 - 1;
              return [
                x * 1.35,
                0.62 +
                  0.2 * (1 - x * x) * (1 - z * z * 0.6) -
                  0.55 * Math.max(0, Math.abs(z) - 0.72) -
                  0.5 * Math.max(0, Math.abs(x) - 0.8),
                z * 1.5
              ];
            },
            26,
            26,
            C[0],
            { th: 0.02 }
          )
        );
        made(b, MT.PAINT, () => {
          for (const x of [-1, 1])
            for (const z of [-1, 1])
              b.beam([x * 1.27, 0.52, z * 1.3], [x * 1.4, -0.6, z * 1.75], 0.06, C[0], { seg: 8 });
        });
      });
      door(-0.95, 1.45, -0.3, -0.2, C[0], 1);
      door(1.25, 1.35, 0.55, -0.22, C[1], 4);
      door(-1.75, -0.6, -1.7, -0.2, C[2], 6);
      door(1.85, -0.75, 1.75, -0.2, C[3], 9);
    },
    rust
  );
  tyre(b, [0.1, 0.2, 1.0], [0.1, 0, 0.06], 0.62);
  made(b, MT.METAL, () => b.box(1.6, 0.4, 1.8, '#4b3a30', 0, 0.18, -0.2));
  b.solid(3.4, 1.7, 3.2);
  for (const [x, z, n] of [
    [-1.9, 1.5, 26],
    [2.1, 1.3, 26],
    [0, 2.0, 22],
    [-2.2, -1, 18],
    [2.4, -1.2, 18]
  ])
    tuftOf(b, x, 0, z, n, 0.9, undefined, { r: 0.4 });
  ivy(b, 0.6, 1.42, 1.25, 1.1, 0.7, 'x', { out: 1 });
  moss(b, -0.2, 1.42, -0.4, 0.75, 0.6, 0.1);
};

// ---- a guyed mast with a torn pennant; the get-well balloons are tied here
const MAST = 11,
  mast = b => {
    made(b, MT.METAL, () => {
      for (let k = 0; k < 3; k++) {
        const a = (k / 3) * TAU,
          e = ((k + 1) / 3) * TAU,
          P = (q, y) => [Math.sin(q) * (0.42 - y * 0.02), y, Math.cos(q) * (0.42 - y * 0.02)];
        b.beam(P(a, 0), P(a, MAST), 0.045, '#8f5140', { r2: 0.03, seg: 8 });
        for (let y = 0; y < MAST - 0.8; y += 0.8) {
          b.beam(P(a, y), P(e, y + 0.8), 0.018, '#7a4a3c', { seg: 5 });
          b.beam(P(a, y), P(e, y), 0.018, '#7a4a3c', { seg: 5 });
        }
      }
      b.box(1.4, 0.3, 1.4, '#8c877c', 0, 0.05, 0);
      b.beam([0, MAST - 0.3, 0], [0, MAST + 2, 0], 0.035, '#77716a', { seg: 8 });
      for (const [y, l] of [
        [0.5, 0.8],
        [0.95, 0.6],
        [1.4, 0.42]
      ])
        b.beam([-l, MAST + y, 0], [l, MAST + y, 0], 0.018, '#77716a');
      for (const [y, a, r] of [
        [MAST - 1.3, 0.4, 0.5],
        [MAST - 3.1, 2.6, 0.4]
      ])
        on(b, [0, y, 0], [0, a, 0], () => {
          b.beam([0, 0, 0.2], [0, 0, 0.62], 0.035, '#77716a');
          on(b, [0, 0, 0.62], [R90 - 0.15, 0, 0], () => {
            b.add(
              new Turned(
                [
                  [0, 0],
                  [0.35, 0.04],
                  [0.7, 0.15],
                  [1, 0.34],
                  [1.02, 0.34],
                  [0.7, 0.12],
                  [0.35, 0.01],
                  [0, -0.03]
                ].map(q => new THREE.Vector2(q[0] * r, q[1] * r)),
                28
              ),
              '#c0bbaf'
            );
            b.beam([0, 0, 0], [0, r * 0.7, 0], 0.02, '#5b5550');
            b.blob(0.05, '#8f3226', 0, r * 0.7, 0);
          });
        });
    });
    for (let k = 0; k < 3; k++) {
      const a = (k / 3) * TAU + 0.5;
      rope(
        b,
        [Math.sin(a) * 0.2, MAST - 2, Math.cos(a) * 0.2],
        [Math.sin(a) * 4.2, 0, Math.cos(a) * 4.2],
        0.15,
        0.018,
        '#3a3632',
        10
      );
      b.beam(
        [Math.sin(a) * 4.1, 0.4, Math.cos(a) * 4.1],
        [Math.sin(a) * 4.3, -0.3, Math.cos(a) * 4.3],
        0.05,
        '#6d5139'
      );
    }
    cloth(
      b,
      (u, v) => [
        0.05 + u * 2.3,
        MAST + 1.75 - v * 0.95 * (1 - u * 0.86) - u * 0.35 + 0.05 * Math.sin(u * 7),
        0.16 * Math.sin(u * 6 + v)
      ],
      18,
      8,
      (u, v) => (u > 0.72 && Math.sin(v * 19 + u * 8) > 0.35 ? null : u > 0.4 && u < 0.52 ? '#a8842c' : '#d9ab36'),
      { sway: 1, th: 0.008 }
    );
    b.post(0.55, MAST);
    tuftOf(b, 0.5, 0, 0.6, 24, 0.8, undefined, { r: 0.5 });
    vineOn(
      b,
      [
        [0.4, 0, 0.1],
        [0.25, 1.2, 0.35],
        [-0.3, 2.3, 0.2],
        [0.1, 3.6, 0.35],
        [0.3, 4.8, -0.1]
      ],
      0.03
    );
  };
// a cable drum used as a table: cards, a mug and the tin with the crew's fireflies
const drumTable = b => {
  made(b, MT.WOOD, () => {
    for (const y of [0.1, 0.98]) {
      b.cyl(0.92, 0.92, 0.12, '#9c7a55', 0, y, 0);
      for (let i = 0; i < 7; i++) {
        const x = (i - 3) * 0.25,
          w = Math.sqrt(Math.max(0, 0.9 ** 2 - x * x));
        b.box(0.012, 0.006, w * 1.9, INK, x, y + 0.062, 0);
      }
    }
    b.cyl(0.5, 0.5, 0.8, '#86654a', 0, 0.54, 0);
    for (let i = 0; i < 14; i++) {
      const a = (i / 14) * TAU;
      b.box(0.2, 0.78, 0.03, i % 2 ? '#8f6d4c' : '#7a5a41', Math.sin(a) * 0.5, 0.54, Math.cos(a) * 0.5, [0, a, 0]);
    }
  });
  made(b, MT.PLAIN, () => {
    for (const [x, z, a, c] of [
      [0.25, 0.3, 0.3, '#e8e0cc'],
      [0.42, 0.22, -0.4, '#e8e0cc'],
      [0.1, 0.42, 1, '#c9533f'],
      [-0.05, 0.3, -0.2, '#e8e0cc']
    ])
      b.box(0.16, 0.008, 0.23, c, x, 1.05, z, [0, a, 0]);
  });
  made(b, MT.METAL, () => {
    b.cyl(0.11, 0.1, 0.2, '#4f8088', -0.35, 1.14, 0.1);
    b.add(new Ring(0.07, 0.016, 6, 16), '#4f8088', [-0.47, 1.14, 0.1]);
    b.cyl(0.2, 0.2, 0.3, '#a9a59a', -0.1, 1.19, -0.35);
    b.cyl(0.21, 0.21, 0.04, '#8a4a36', -0.1, 1.36, -0.35);
  });
  b.post(0.95, 1);
  tuftOf(b, 0.8, 0, 0.5, 14, 0.5);
};

export const FORT = {
  'jf-tower': tower,
  'jf-pole': pole,
  'jf-couch': couch,
  'jf-chair': chair,
  'jf-tires': tires,
  'jf-wheels': wheels,
  'jf-swing': swing,
  'jf-hammock': hammock,
  'jf-cairn': cairn,
  'jf-rocks': painted,
  'jf-doors': doors,
  'jf-mast': mast,
  'jf-drum': drumTable
};
