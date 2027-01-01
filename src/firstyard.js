// Everything that stands in the First Camp and nowhere else: the store on stilts, the smiling cubes, the tower over the gas shop, the painted truck, the treehouse. Fronts look along +z, cars along +x.
import * as THREE from 'three';
import { Ring, Turned, MT } from './look.js';
import {
  TAU,
  on,
  ink,
  slab,
  raw,
  plate,
  blot,
  drips,
  paint,
  moss,
  tuftOf,
  ivy,
  vineOn,
  cloth,
  patch,
  rope,
  wrap,
  coil,
  board,
  planks,
  made,
  pick,
  rr,
  crateBox,
  drum,
  bottle,
  stormLamp,
  stumpSeat,
  frondFern,
  flower5,
  pail,
  leafCloud,
  WOODS,
  TRUNK,
  ROPE,
  MOSS,
  IVY2,
  DARK
} from './kit.js';
import {
  corr,
  pitch,
  roller,
  face,
  sides4,
  beds,
  win,
  door,
  poster,
  planksWall,
  tiresUp,
  oildrum,
  stairs,
  radioBox,
  pallet,
  hut,
  hoard
} from './yard.js';
import { car, pickup, wheel, tyre, shell, quad, rust, rack, weeds } from './cars.js';
import { word, carve, band } from './letters.js';
import { bed } from './bunks.js';

const RUST = '#7c4a35',
  RUST2 = '#96593a',
  CREAM = '#ead4a8',
  PEEL = '#c9a878',
  ORANGE = '#d0693a',
  SLAT = '#b4552f',
  STILT = '#6f4230',
  BARK = ['#7a5038', '#6a4430', '#8a5c40'],
  PLANK = ['#a9774a', '#9a6a40', '#b88555'],
  OLDWOOD = ['#8d7352', '#7c6446', '#9c8260'];
const P = (b, f) => made(b, MT.PAINT, f),
  M = (b, f) => made(b, MT.METAL, f),
  W = (b, f) => made(b, MT.WOOD, f),
  St = (b, f) => made(b, MT.STONE, f),
  C = (b, f) => made(b, MT.CLOTH, f),
  GL = (b, f) => made(b, 1.1, f);
const ring = (b, r, t, col, p, rot = [0, 0, 0], o = {}) =>
  b.add(new Ring(r, t, o.n || 6, o.m || 22), col, p, rot, [1, 1, 1], 0, o.glow || 0, 0.02);
const turned = (b, pts, col, n = 22, p = [0, 0, 0], o = {}) =>
  b.add(
    new Turned(
      pts.map(q => new THREE.Vector2(...q)),
      b.far ? Math.ceil(n / 2) : n
    ),
    col,
    p,
    [0, 0, 0],
    [1, 1, 1],
    0,
    o.glow || 0,
    0.03
  );
// a tag nobody can read
const scrawl = (b, x, y, w, h, col, z = 0.02, r = 0.018) => {
  const p = [];
  for (let i = 0; i < 9; i++) p.push([x + (w * i) / 8, y + (i % 2 ? h : 0) * rr(b, 0.5, 1) + rr(b, -0.03, 0.03)]);
  ink(b, 0, () => paint(b, p, r, col, z));
};
// an apple or an orange: a round top with a dimple and a stalk. Its underside lies in the tray
const fruit = (b, r, col, x, y, z) => {
  const [n, m] = b.far ? [6, 3] : b.constructor.lite ? [7, 4] : [14, 8],
    g = new THREE.SphereGeometry(r, n, m, 0, TAU, 0, 2.1),
    a = g.attributes.position;
  for (let i = 0; i < a.count; i++) {
    const q = Math.hypot(a.getX(i), a.getZ(i)) / r;
    if (a.getY(i) > 0) a.setY(i, a.getY(i) * (0.8 + 0.15 * q));
  }
  b.add(g, col, [x, y, z], [rr(b, -0.25, 0.25), 0, rr(b, -0.25, 0.25)], [1, 1, 1], 0, 0, 0.14);
  if (!b.far) b.beam([x, y + r * 0.7, z], [x + r * 0.2, y + r * 1.15, z], r * 0.07, '#5b3a22', { seg: 3 });
};
// the camp's own fox, seen from the front. s: how wide
export const foxFace = (b, x, y, s, z = 0.02, c = ['#d9642e', '#f4e6cc', '#2b211d'], d = 0.03) =>
  P(b, () =>
    on(b, [x, y, z], 0, () => {
      const q = p => p.map(([u, v]) => [u * s, v * s]);
      plate(
        b,
        q([
          [0, -0.5],
          [-0.24, -0.22],
          [-0.5, 0.05],
          [-0.48, 0.5],
          [-0.2, 0.28],
          [0.2, 0.28],
          [0.48, 0.5],
          [0.5, 0.05],
          [0.24, -0.22]
        ]),
        0,
        d,
        c[0]
      );
      for (const k of [-1, 1]) {
        plate(
          b,
          q([
            [0, -0.46],
            [k * 0.22, -0.2],
            [k * 0.42, 0.02],
            [k * 0.14, -0.02],
            [0, -0.2]
          ]),
          d,
          d + 0.012,
          c[1]
        );
        plate(
          b,
          q([
            [k * 0.43, 0.4],
            [k * 0.44, 0.17],
            [k * 0.27, 0.27]
          ]),
          d,
          d + 0.01,
          c[2]
        );
        plate(
          b,
          q([
            [k * 0.1, 0.05],
            [k * 0.3, 0.13],
            [k * 0.26, 0.04]
          ]),
          d + 0.004,
          d + 0.02,
          c[2]
        );
      }
      plate(
        b,
        q([
          [0, -0.48],
          [-0.075, -0.37],
          [0.075, -0.37]
        ]),
        d + 0.008,
        d + 0.03,
        c[2]
      );
    })
  );
// the smile: a ring, two strokes for eyes, and a mouth with corners
export const smile = (b, r, col, z = 0.02) =>
  P(b, () => {
    const t = r * 0.085,
      c = (R, a0, a1, n) =>
        Array.from({ length: n + 1 }, (_, i) => [
          Math.cos(a0 + ((a1 - a0) * i) / n) * R,
          Math.sin(a0 + ((a1 - a0) * i) / n) * R
        ]);
    const line = (p, w = t) => band(b, p, w, z - 0.008, z + w * 0.5, col);
    ink(b, 0, () => {
      line(c(r, 0, TAU, b.far ? 14 : 30));
      line(c(r * 0.58, Math.PI + 0.25, TAU - 0.25, b.far ? 6 : 14));
      for (const k of [-1, 1]) {
        line(
          [
            [k * r * 0.17, r * 0.12],
            [k * r * 0.15, r * 0.52]
          ],
          t * 1.15
        );
        line(
          [
            [k * r * 0.5, -r * 0.05],
            [k * r * 0.66, -r * 0.2]
          ],
          t * 0.8
        );
      }
    });
  });
// weeds along the walls, never in front of a door
const weedy = (b, hx, hz, n, h = 0.55, ...doors) => {
  for (let i = 0; i < n * 2; i++) {
    const [a, x, z, w] = sides4(hx, hz)[i % 4],
      u = rr(b, -w, w),
      f = a === 0 ? 1 : a === Math.PI ? -1 : 0;
    if ((f === 1 || (doors.length && f)) && Math.abs(u) < 1.5) continue;
    tuftOf(
      b,
      x + Math.cos(a) * u + Math.sin(a) * 0.14,
      0,
      z - Math.sin(a) * u + Math.cos(a) * 0.14,
      10,
      rr(b, 0.5, 1) * h
    );
  }
};
const logPile = (b, x0, x1, z, rows, r = 0.24) =>
  made(b, MT.BARK, () => {
    for (let j = 0; j < rows; j++)
      for (let i = 0; i < 4 - j; i++) {
        const Z = z + (i - (3 - j) / 2) * r * 2.04,
          Y = r + j * r * 1.75,
          a = x0 + rr(b, -0.2, 0.25),
          c = x1 + rr(b, -0.25, 0.2);
        b.cyl(r, r * 0.96, c - a, pick(b, BARK), (a + c) / 2, Y, Z, [0, 0, Math.PI / 2], { seg: b.far ? 7 : 12 });
        W(b, () => {
          for (const [X, k] of [
            [a, -1],
            [c, 1]
          ]) {
            b.add(
              new THREE.CircleGeometry(r * 0.86, b.constructor.lite ? 9 : 16),
              '#c39a68',
              [X + k * 0.008, Y, Z],
              [0, (k * Math.PI) / 2, 0]
            );
            for (const q of b.constructor.lite ? [0.55] : [0.3, 0.62])
              b.add(
                new THREE.RingGeometry(r * q - 0.014, r * q + 0.014, b.constructor.lite ? 9 : 16),
                '#8d6642',
                [X + k * 0.018, Y, Z],
                [0, (k * Math.PI) / 2, 0]
              );
          }
        });
      }
  });
const pots = (b, x, z, kind = 0, s = 1, y = 0) => {
  P(b, () =>
    turned(
      b,
      [
        [0.01, 0],
        [0.15 * s, 0],
        [0.2 * s, 0.3 * s],
        [0.24 * s, 0.3 * s],
        [0.24 * s, 0.37 * s],
        [0.18 * s, 0.37 * s],
        [0.17 * s, 0.32 * s],
        [0.01, 0.32 * s]
      ],
      '#b5623f',
      16,
      [x, y, z]
    )
  );
  if (kind) frondFern(b, x, y + 0.32 * s, z, 8, 0.6 * s, '#5f8a42', '#86a952');
  else
    leafCloud(
      b,
      26,
      0.2 * s,
      '#5d8a45',
      () => [
        [x + rr(b, -0.2, 0.2) * s, y + rr(b, 0.4, 0.75) * s, z + rr(b, -0.2, 0.2) * s],
        [rr(b, -1, 1), rr(b, 0, 1), rr(b, -1, 1)]
      ],
      { sway: 0.05 }
    );
};
// the cubes are all one size, so that they stack
const Q = 1.65,
  CUBE = (b, cols, o = {}) => {
    const t = 0.05;
    made(b, o.mt || MT.PAINT, () => {
      if (!o.hollow) b.box(Q * 2 - 0.1, Q * 2 - 0.1, Q * 2 - 0.1, cols[0], 0, Q, 0);
      for (const [i, [a, x, z]] of sides4(Q, Q).entries())
        if (!(o.hollow && !i))
          face(b, a, x, z, () => slab(b, -Q + 0.03, Q - 0.03, 0.03, Q * 2 - 0.03, -t - 0.02, 0, cols[i % cols.length]));
      slab(b, -Q, Q, Q * 2 - 0.06, Q * 2, -Q, Q, o.top || cols[0]);
      if (o.hollow) slab(b, -Q, Q, 0, 0.08, -Q, Q, cols[0]);
    });
    made(b, MT.METAL, () => {
      const c = o.edge || '#' + new THREE.Color(cols[0]).lerp(new THREE.Color('#3a241c'), 0.55).getHexString(),
        e = 0.035;
      for (const s of [-1, 1])
        for (const r of [-1, 1]) {
          b.box(e * 2, Q * 2, e * 2, c, s * Q, Q, r * Q);
          for (const y of [0.03, Q * 2 - 0.02]) {
            b.box(Q * 2, e * 2, e * 2, c, 0, y, s * Q);
            b.box(e * 2, e * 2, Q * 2, c, s * Q, y, 0);
          }
          for (const y of [0.16, Q * 2 - 0.15])
            b.box(
              0.3,
              0.3,
              0.3,
              pick(b, ['#6b4a38', '#5a4034', '#7a5340']),
              s * (Q - 0.1),
              y,
              r * (Q - 0.1),
              [0, 0, 0],
              {
                vary: 0.12
              }
            );
        }
    });
    if (!b.far && o.worn !== 0)
      for (const [i, [a, x, z]] of sides4(Q, Q).entries())
        if (!(o.hollow && !i))
          face(b, a, x, z, () => {
            for (let k = 0; k < 4; k++)
              blot(
                b,
                rr(b, -1.3, 1.3),
                rr(b, 0.2, 3),
                rr(b, 0.08, 0.28),
                rr(b, 0.06, 0.2),
                pick(b, ['#8c7a62', '#6d5b4b', RUST2]),
                0.005
              );
            drips(b, -1.5, 1.5, 3.22, 0.7, 6, '#6d5b4b', 0.007);
          });
  },
  feet = b => {
    M(b, () => {
      for (const x of [-1.15, 1.15]) for (const z of [-1.15, 1.15]) b.box(0.3, 0.3, 0.3, '#2f2824', x, Q * 2 + 0.12, z);
    });
  };
const chequer = (b, n, cols) => {
  const s = (Q * 2 - 0.1) / n;
  for (const [a, x, z] of sides4(Q, Q))
    face(b, a, x, z, () => {
      for (let i = 0; i < n; i++)
        for (let j = 0; j < n; j++) {
          const c = pick(b, cols),
            X = -Q + 0.05 + (i + 0.5) * s,
            Y = 0.05 + (j + 0.5) * s;
          P(b, () => b.box(s * 0.97, s * 0.97, 0.03, c, X, Y, 0.012, [0, 0, 0], { vary: 0.05 }));
          if (!b.far && b.R() < 0.14)
            ink(b, 0, () => {
              for (let k = 0; k < 6; k++) b.box(0.025, s * 0.9, 0.01, DARK, X - s * 0.4 + k * s * 0.16, Y, 0.032);
            });
        }
    });
};
// a patched cloth on four poles, highest in the middle. f(u, v) is handed on so that things can be sewn to it
const awning = (b, x, z, hx, hz, lo, hi, col, o = {}) => {
  const f = (u, v) => {
    const X = u * 2 - 1,
      Z = v * 2 - 1,
      r = Math.max(Math.abs(X), Math.abs(Z)),
      k = Math.abs(X * Z);
    return [
      x + X * hx * (1.03 - 0.05 * (1 - Z * Z)),
      lo + (hi - lo) * (1 - r) ** 1.35 - 0.3 * r * r * (1 - k) + 0.02 * Math.sin(u * 21 + v * 13),
      z + Z * hz * (1.03 - 0.05 * (1 - X * X))
    ];
  };
  const fine = b.constructor.lite ? 12 : 18;
  cloth(b, f, fine, fine, col, { th: 0.014, sway: 0.015, under: o.under || '#8f7a5c' });
  W(b, () => {
    for (const s of o.only || [-1, 1])
      for (const q of [-1, 1]) {
        b.beam([x + s * hx, 0, z + q * hz], [x + s * hx * 1.01, lo + 0.3, z + q * hz * 1.01], 0.055, '#7c5a42', {
          seg: 8
        });
        b.post(0.09, lo, x + s * hx, z + q * hz);
      }
    b.beam([x, hi - 0.25, z], [x, hi + 0.28, z], 0.05, '#7c5a42');
  });
  // torn strips where the corners are tied
  if (!b.far)
    for (const s of o.only || [-1, 1])
      for (const q of [-1, 1])
        for (let i = 0; i < 2; i++)
          cloth(
            b,
            (u, v) => [
              x + s * hx * 1.02 + (u - 0.5) * 0.12 + i * 0.07,
              lo - v * (0.45 + i * 0.25),
              z + q * (hz * 1.02 + 0.03 * Math.sin(v * 5))
            ],
            b.constructor.lite ? 1 : 2,
            b.constructor.lite ? 3 : 5,
            '#a08a68',
            { th: 0.008, sway: 0.08 }
          );
  return f;
};
const counter = (b, x, z, w, d, h, col = '#8f6446', topc = '#b98a58') => {
  W(b, () => {
    for (let i = 0; i < Math.round(w / 0.28); i++)
      b.box(
        0.27,
        h - 0.08,
        0.05,
        pick(b, [col, '#845b40', '#996c4c']),
        x - w / 2 + 0.14 + i * 0.28,
        h / 2 - 0.02,
        z + d / 2 - 0.03,
        [0, 0, 0],
        { vary: 0.06 }
      );
    for (const s of [-1, 1])
      slab(b, x + s * (w / 2 - 0.03) - 0.03, x + s * (w / 2 - 0.03) + 0.03, 0, h - 0.05, z - d / 2, z + d / 2, col);
    slab(b, x - w / 2 - 0.08, x + w / 2 + 0.08, h - 0.05, h + 0.04, z - d / 2 - 0.06, z + d / 2 + 0.1, topc);
    slab(b, x - w / 2, x + w / 2, 0.42, 0.47, z - d / 2, z + d / 2 - 0.05, '#7a5238');
  });
  b.solid(w, h + 0.04, d, x, -1, z);
};
const toaster = (b, x, y, z) =>
  M(b, () => {
    b.box(0.5, 0.3, 0.34, '#d8cdb8', x, y + 0.15, z);
    b.box(0.52, 0.03, 0.36, '#f0e4cc', x, y + 0.31, z, [0.12, 0, 0]);
    ink(b, 0, () => b.box(0.34, 0.02, 0.012, DARK, x, y + 0.2, z + 0.175));
  });
const sauce = (b, x, y, z, c, s = 1) =>
  P(b, () => {
    b.cyl(0.055 * s, 0.06 * s, 0.24 * s, c, x, y + 0.12 * s, z, [0, 0, 0], { seg: 12 });
    b.cyl(0.012 * s, 0.05 * s, 0.11 * s, c, x, y + 0.295 * s, z, [0, 0, 0], { seg: 10 });
  });
const tornPoster = (b, x, y, w, h, z) =>
  P(b, () =>
    plate(
      b,
      [
        [x - w / 2, y - h / 2],
        [x - w * 0.18, y - h * 0.42],
        [x - w * 0.12, y - h * 0.1],
        [x + w * 0.1, y - h * 0.2],
        [x + w * 0.16, y + h * 0.1],
        [x + w / 2, y - h * 0.05],
        [x + w / 2, y + h / 2],
        [x + w * 0.1, y + h * 0.42],
        [x - w / 2, y + h * 0.44]
      ],
      z,
      z + 0.015,
      '#e58d88'
    )
  );
const wheelSpoke = (b, x, y, z, R) => {
  made(b, MT.BARK, () => ring(b, R, 0.028, '#2b2726', [x, y, z], [0, 0, 0], { m: 28, n: 6 }));
  M(b, () => {
    ring(b, R - 0.035, 0.012, '#9a938a', [x, y, z], [0, 0, 0], { m: 24, n: 4 });
    b.cyl(0.03, 0.03, 0.1, '#8d867c', x, y, z, [Math.PI / 2, 0, 0], { seg: 8 });
    if (!b.far)
      for (let i = 0; i < 12; i++)
        b.beam(
          [x, y, z + (i % 2 ? 0.03 : -0.03)],
          [x + Math.cos((i * TAU) / 12) * (R - 0.03), y + Math.sin((i * TAU) / 12) * (R - 0.03), z],
          0.004,
          '#b0a99e',
          { seg: 3 }
        );
  });
};
const bikeFrame = (b, c, x0 = 0) =>
  P(b, () => {
    const R = 0.34,
      A = [x0 - 0.52, R, 0],
      F = [x0 + 0.56, R, 0],
      K = [x0 - 0.08, 0.3, 0],
      S = [x0 - 0.22, 0.86, 0],
      H = [x0 + 0.38, 0.84, 0],
      t = 0.019;
    for (const [p, q] of [
      [A, K],
      [A, S],
      [K, S],
      [K, H],
      [S, H]
    ])
      b.beam(p, q, t, c, { seg: 7 });
    b.tube([H, [x0 + 0.44, 0.6, 0], F], t, t, c);
    b.beam(H, [x0 + 0.35, 1.0, 0], t, '#6d665e');
    M(b, () =>
      b.tube(
        [
          [x0 + 0.2, 1.03, -0.28],
          [x0 + 0.36, 1.05, -0.2],
          [x0 + 0.38, 1.02, 0],
          [x0 + 0.36, 1.05, 0.2],
          [x0 + 0.2, 1.03, 0.28]
        ],
        0.014,
        0.014,
        '#a39b90'
      )
    );
    made(b, MT.BARK, () => {
      for (const z of [-0.28, 0.28]) b.beam([x0 + 0.11, 1.03, z], [x0 + 0.24, 1.035, z], 0.022, '#3a2d28');
      b.blob(0.12, '#5b3726', x0 - 0.25, 0.95, 0, [1.25, 0.42, 0.85], { rough: 0 });
    });
    M(b, () => {
      b.beam(S, [x0 - 0.24, 0.92, 0], 0.014, '#a39b90');
      ring(b, 0.09, 0.012, '#7d766d', [K[0], K[1], 0.04], [0, 0, 0], { m: 16, n: 4 });
      b.beam([K[0], K[1], 0.05], [K[0] + 0.1, K[1] - 0.14, 0.07], 0.012, '#8d867c');
      b.beam([K[0], K[1], -0.05], [K[0] - 0.1, K[1] + 0.14, -0.07], 0.012, '#8d867c');
      b.box(0.09, 0.02, 0.1, '#3a332f', K[0] + 0.1, K[1] - 0.14, 0.11);
      b.box(0.09, 0.02, 0.1, '#3a332f', K[0] - 0.1, K[1] + 0.14, -0.11);
      b.beam([K[0], K[1] + 0.085, 0.04], [A[0], R + 0.035, 0.04], 0.006, '#4a443f');
      b.beam([K[0], K[1] - 0.085, 0.04], [A[0], R - 0.035, 0.04], 0.006, '#4a443f');
    });
    wheelSpoke(b, A[0], R, 0, R);
    wheelSpoke(b, F[0], R, 0, R);
  });
// two poles of four legs: a folding table of boards
const picnic = (b, c = PLANK) => {
  W(b, () => {
    for (let i = 0; i < 5; i++)
      b.box(2.1, 0.05, 0.17, pick(b, c), rr(b, -0.02, 0.02), 0.78, -0.36 + i * 0.18, [0, 0, 0], { vary: 0.07 });
    for (const q of [-1, 1]) {
      for (const k of [0, 1])
        b.box(2.1, 0.05, 0.16, pick(b, c), 0, 0.46, q * (0.72 + k * 0.17), [0, 0, 0], { vary: 0.07 });
      b.box(0.08, 0.07, 1.8, c[1], q * 0.75, 0.41, 0);
      b.box(0.08, 0.07, 0.86, c[1], q * 0.75, 0.72, 0);
      for (const s of [-1, 1]) board(b, [q * 0.75, 0, s * 0.72], [q * 0.75, 0.75, s * 0.24], 0.09, 0.07, c[1]);
    }
  });
  b.solid(2.1, 0.8, 0.9, 0, -1, 0);
  for (const q of [-1, 1]) b.solid(2.1, 0.48, 0.34, 0, -1, q * 0.8);
};

export const FIRSTYARD = {
  'junk-store': function* (b) {
    hut('JUNK STORE', 0.015, 0.42, '#c79a7c', 0, 1)(b);
    yield;
    hoard(b);
  },
  'kerb-log': b =>
    made(b, MT.BARK, () => {
      b.cyl(0.07, 0.075, 0.95, pick(b, BARK), 0, 0.03, 0, [0, 0, Math.PI / 2 + 0.03], { seg: 9 });
      W(b, () => {
        for (const k of [-1, 1])
          b.cyl(0.06, 0.06, 0.012, '#c39a68', k * 0.478, 0.03 + k * 0.014, 0, [0, 0, Math.PI / 2], { seg: 9 });
      });
    }),
  'kerb-stone': b =>
    St(b, () => {
      for (let i = 0; i < 3; i++)
        b.blob(
          rr(b, 0.1, 0.16),
          pick(b, ['#a79f92', '#8f887c', '#b8ae9c']),
          (i - 1) * 0.27,
          0.03,
          rr(b, -0.05, 0.05),
          [1.2, 0.8, 1],
          { vary: 0.1 }
        );
    }),
  'kerb-cap': b => {
    for (let i = 0; i < 4; i++) {
      const x = (i - 1.5) * 0.17,
        h = rr(b, 0.09, 0.2),
        z = rr(b, -0.06, 0.06);
      made(b, MT.PLAIN, () => b.cyl(0.018, 0.026, h, '#efe2c6', x, h / 2, z, [0, 0, 0], { seg: 7 }));
      P(b, () =>
        b.blob(0.065, pick(b, ['#c8452f', '#d9642e', '#c8452f']), x, h, z, [1, 0.55, 1], { rough: 0, glow: 0.06 })
      );
    }
  },
  // ---- GOODNEEDS: a store on posts over stacks of logs, with a hatch to sell from
  goodneeds: function* (b) {
    const X0 = -5.4,
      X1 = 5.4,
      Z0 = -3.5,
      Z1 = 2.6,
      Y0 = 1.85,
      Y1 = 6.3,
      mx = 0,
      mz = (Z0 + Z1) / 2,
      hx = 5.4,
      hz = (Z1 - Z0) / 2;
    W(b, () => {
      for (const x of [-4.9, -1.6, 1.7, 4.95])
        for (const z of [Z0 + 0.4, Z1 - 0.4]) {
          b.box(0.38, 2, 0.38, pick(b, [STILT, '#7d4b36']), x, 0.95, z);
          St(b, () => b.box(0.66, 0.2, 0.66, '#8d877c', x, 0.07, z));
        }
      b.box(hx * 2, 0.24, 0.22, STILT, 0, 1.78, Z0 + 0.4);
      b.box(hx * 2, 0.24, 0.22, STILT, 0, 1.78, Z1 - 0.4);
    });
    yield;
    logPile(b, -1.5, 4.9, 0.9, 3, 0.25);
    logPile(b, -4.6, 1.2, -1.6, 3, 0.24);
    logPile(b, 1.8, 5.2, -1.9, 2, 0.25);
    on(b, [mx, 0, mz], 0, () => {
      P(b, () => b.box(hx * 2 - 0.08, Y1 - Y0 - 0.1, hz * 2 - 0.08, '#c9ad80', 0, (Y0 + Y1) / 2, 0));
      for (const [i, [a, x, z, h]] of sides4(hx, hz).entries())
        face(b, a, x, z, () => {
          if (i === 1)
            W(b, () => {
              for (let k = 0; k < 15; k++) {
                const y = Y0 + 0.15 + k * 0.295;
                b.box(
                  h * 2,
                  0.27,
                  0.07,
                  pick(b, [SLAT, '#a84d2b', '#bf6138']),
                  0,
                  y,
                  0.02 + (k % 2) * 0.01,
                  [0.1, 0, 0],
                  { vary: 0.08 }
                );
              }
              ink(b, 0, () => {
                for (let k = 0; k < 8; k++)
                  b.box(
                    rr(b, 0.4, 1.2),
                    0.06,
                    0.02,
                    '#4b241a',
                    rr(b, -2, 2),
                    Y0 + 0.28 + Math.floor(b.R() * 14) * 0.295,
                    0.066
                  );
              });
            });
          else {
            St(b, () => slab(b, -h, h, Y0, Y1 - 0.72, -0.02, 0.03, i ? '#d9bf92' : CREAM));
            P(b, () => slab(b, -h - 0.04, h + 0.04, Y1 - 0.74, Y1, -0.02, 0.1, '#dcb780'));
            if (!b.far) {
              for (let k = 0; k < (i ? 8 : 16); k++)
                blot(
                  b,
                  rr(b, -h + 0.5, h - 0.5),
                  rr(b, Y0 + 0.2, Y1 - 1),
                  rr(b, 0.15, 0.6),
                  rr(b, 0.1, 0.5),
                  pick(b, [PEEL, '#f2e2bf', '#d8b284', '#b98f60']),
                  0.034
                );
              drips(b, -h, h, Y1 - 0.72, 1.6, 22, '#a9783f', 0.036);
              drips(b, -h, h, Y0 + 1.2, 0.9, 10, '#b98f60', 0.037);
            }
          }
        });
    });
    yield;
    // what people wrote on the front, and a poster with two cats on it
    on(b, [0, 0, Z1 + 0.04], 0, () => {
      P(b, () => {
        carve(b, 'WHAT YOU NEED', -0.8, 4.78, 0.42, 5.3, 0.034, '#4b2b1e', 0.012, { thick: 0.012 });
        carve(b, 'IS GOOD', -0.75, 3.7, 0.72, 2.75, 0.062, '#b8452a', 0.012, { thick: 0.012 });
      });
      b.box(1.35, 1.95, 0.03, '#f0e2c2', 2.9, 3.45, 0.01, [0, 0, -0.02]);
      ink(b, 0, () => {
        b.box(1.22, 1.8, 0.01, '#3a2a22', 2.9, 3.45, 0.028, [0, 0, -0.02]);
        b.box(1.12, 1.7, 0.01, '#e9d6b0', 2.9, 3.45, 0.034, [0, 0, -0.02]);
      });
      P(b, () => {
        for (const [u, v, s] of [
          [-0.18, 0.35, 1],
          [0.2, -0.35, 1.15]
        ]) {
          b.cyl(0.27 * s, 0.27 * s, 0.012, '#2b211d', 2.9 + u, 3.45 + v, 0.044, [Math.PI / 2, 0, 0], { seg: 18 });
          for (const q of [-1, 1]) {
            plate(
              b,
              [
                [2.9 + u + q * 0.25 * s, 3.5 + v],
                [2.9 + u + q * 0.24 * s, 3.5 + v + 0.36 * s],
                [2.9 + u + q * 0.05 * s, 3.5 + v + 0.24 * s]
              ],
              0.04,
              0.05,
              '#2b211d'
            );
            b.cyl(0.05, 0.05, 0.01, '#f1b04a', 2.9 + u + q * 0.1 * s, 3.5 + v, 0.054, [Math.PI / 2, 0, 0], { seg: 10 });
          }
        }
      });
      vineOn(
        b,
        [
          [-1.1, 5.4, 0.1],
          [-0.95, 4.5, 0.12],
          [-1.2, 3.6, 0.14],
          [-0.95, 2.8, 0.14],
          [-1.1, 1.9, 0.16]
        ],
        0.03
      );
      vineOn(
        b,
        [
          [4.9, 6.2, 0.1],
          [5, 5.4, 0.12],
          [4.85, 4.6, 0.12]
        ],
        0.025
      );
    });
    yield;
    // the hatch: a lower hut in front, a counter, and a sheet of orange tin held open over it
    const H0 = -5.3,
      H1 = -1.7,
      HZ = 4.15;
    St(b, () => {
      slab(b, H0, H0 + 0.16, 0, 2.9, Z1, HZ, CREAM);
      slab(b, H1 - 0.16, H1, 0, 1.15, Z1, HZ, CREAM);
      slab(b, H0, H1, 0, 1.15, HZ - 0.14, HZ, '#e0c596');
      slab(b, H0, H1, 0, 2.95, Z1 - 0.1, Z1 + 0.06, '#57402f');
    });
    yield;
    W(b, () => {
      slab(b, H0 - 0.1, H1 + 0.12, 1.15, 1.26, HZ - 0.45, HZ + 0.28, '#a9774a');
      for (const x of [H0 + 0.08, H1 - 0.08]) b.box(0.16, 3.4, 0.16, STILT, x, 1.7, HZ - 0.08);
      for (const y of [1.55, 2.2]) b.box(3.3, 0.06, 0.34, '#8a5c40', (H0 + H1) / 2, y, Z1 + 0.24);
    });
    yield;
    for (let i = 0; i < 9; i++) {
      const x = H0 + 0.5 + i * 0.34;
      if (i % 3 === 1) crateBox(b, 0.3, x, 1.58, Z1 + 0.24, 0.2);
      else bottle(b, x, 1.58, Z1 + 0.24, rr(b, 0.24, 0.4), pick(b, ['#6fa06a', '#c98a2c', '#7cbccb', '#c8503a']));
      if (i % 2)
        P(b, () =>
          b.cyl(0.11, 0.11, 0.26, pick(b, ['#c8452f', '#4f8f88', '#e2b23c']), x + 0.1, 2.36, Z1 + 0.24, [0, 0, 0], {
            seg: 14
          })
        );
    }
    yield;
    pitch(b, H0 - 0.35, H1 + 0.55, 2.55, HZ + 1.25, 5.45, Z1 + 0.05, [ORANGE, '#c75f33', '#d97a48'], {
      sheet: 0.72,
      deep: 0.05
    });
    yield;
    W(b, () => {
      for (const x of [H0 - 0.2, H1 + 0.4]) {
        b.beam([x, 1.3, HZ - 0.05], [x, 2.62, HZ + 1.15], 0.045, STILT);
      }
      b.beam([H0 - 0.45, 2.55, HZ + 1.22], [H1 + 0.65, 2.55, HZ + 1.22], 0.06, '#5d3626');
    });
    yield;
    made(b, 1, () => {
      b.cyl(0.02, 0.02, 0.5, '#2f2a26', -3.5, 2.9, HZ - 0.2, [0, 0, 0], { seg: 5 });
      b.blob(0.11, '#ffd58a', -3.5, 2.6, HZ - 0.2, [1, 1.2, 1], { glow: 6, vary: 0 });
    });
    yield;
    on(b, [(H0 + H1) / 2, 0, HZ], 0, () => {
      P(b, () => word(b, 'OPEN', -1.15, 0.35, 0.5, 0.05, '#4b2b1e', 0.02));
      scrawl(b, 0.9, 0.3, 0.5, 0.3, '#7d4b36', 0.02);
    });
    yield;
    radioBox(b, H1 - 0.55, 1.26, HZ - 0.05, -0.2);
    // the roof garden: letters, a fence that has lost half its wire, a box, an aerial
    St(b, () => {
      b.box(hx * 2 - 0.5, 0.06, hz * 2 - 0.5, '#a89a68', 0, Y1 + 0.005, mz);
      for (const q of [-1, 1]) {
        b.box(hx * 2 + 0.2, 0.2, 0.2, '#b9875a', 0, Y1 + 0.05, mz + q * hz);
        b.box(0.2, 0.2, hz * 2 + 0.2, '#b9875a', q * hx, Y1 + 0.05, mz);
      }
    });
    yield;
    M(b, () => {
      const c = '#4a3a32';
      for (const [x0, z0, x1, z1] of [
        [-hx, Z0, hx, Z0],
        [hx, Z0, hx, Z1],
        [-hx, Z0, -hx, Z1]
      ]) {
        const n = Math.round(Math.hypot(x1 - x0, z1 - z0) / 0.9);
        for (let i = 0; i <= n; i++) {
          const t = i / n;
          b.beam(
            [x0 + (x1 - x0) * t, Y1, z0 + (z1 - z0) * t],
            [x0 + (x1 - x0) * t + rr(b, -0.05, 0.05), Y1 + rr(b, 0.6, 0.8), z0 + (z1 - z0) * t],
            0.022,
            c,
            { seg: 5 }
          );
        }
        for (const h of [0.35, 0.62]) b.beam([x0, Y1 + h, z0], [x1, Y1 + h, z1], 0.014, c, { seg: 5 });
      }
      b.box(1.5, 0.8, 1.2, '#b98a63', -3.2, Y1 + 0.42, mz - 0.5);
      b.box(1.2, 0.1, 0.9, '#7c6a55', -3.2, Y1 + 0.85, mz - 0.5);
      b.beam([-4.6, Y1, Z0 + 0.4], [-4.6, Y1 + 3, Z0 + 0.4], 0.03, c);
      for (let i = 0; i < 4; i++)
        b.beam(
          [-5 + i * 0.08, Y1 + 1.7 + i * 0.35, Z0 + 0.4],
          [-4.2 - i * 0.08, Y1 + 1.7 + i * 0.35, Z0 + 0.4],
          0.012,
          c
        );
    });
    yield;
    for (const [x, z, n] of [
      [1.5, -1.8, 20],
      [3.9, 0.9, 16],
      [-0.6, 0.4, 14],
      [4.3, -2.4, 18]
    ])
      tuftOf(b, x, Y1 + 0.02, z, n, rr(b, 0.4, 0.8));
    leafCloud(
      b,
      50,
      0.22,
      '#7d8f48',
      () => [
        [3.6 + rr(b, -0.5, 0.5), Y1 + rr(b, 0.1, 0.9), 0.6 + rr(b, -0.5, 0.5)],
        [rr(b, -1, 1), rr(b, 0, 1), rr(b, -1, 1)]
      ],
      { sway: 0.05 }
    );
    on(b, [-4.85, Y1 + 0.16, Z1 - 0.12], 0, () => {
      M(b, () => {
        b.beam([-0.2, 0.02, -0.1], [9.9, 0.02, -0.1], 0.05, '#4a3a32');
        for (let i = 0; i < 9; i++)
          b.beam([0.4 + i * 1.08, 0, -0.75], [0.4 + i * 1.08, 0.8, -0.16], 0.022, '#4a3a32', { seg: 5 });
      });
      P(b, () => {
        carve(b, 'GOODNEEDS', -0.1, 0.14, 1.12, 10, 0.1, '#fff0cc', -0.1, {
          back: [0.15, '#a8401f'],
          thick: 0.2,
          gap: 0.1,
          glow: 0.5
        });
      });
    });
    yield;
    W(b, () => {
      b.box(0.1, 2.3, 1.5, '#a8663f', hx + 0.14, 4.2, -2.3);
      b.box(0.12, 0.1, 1.8, STILT, hx + 0.2, 3.02, -2.3);
    });
    yield;
    b.solid(hx * 2, Y1, hz * 2, 0, -1, mz);
    b.solid(H1 - H0, 1.26, HZ - Z1 + 0.3, (H0 + H1) / 2, -1, (Z1 + HZ) / 2 + 0.1);
    b.solid(0.2, 3, HZ - Z1, H0 + 0.08, 0, (Z1 + HZ) / 2);
    weedy(b, hx, hz, 14, 0.6);
  },
  // ---- the tower of cubes that smiles
  'cube-tower': function* (b) {
    CUBE(b, ['#6f8f74', '#7d9a7c', '#688a72', '#86a083'], { top: '#b5896a' });
    face(b, 0, 0, Q, () => {
      slab(b, -0.15, 0.95, 0.05, 2.35, -0.3, 0.012, '#241c19');
      made(b, 1, () => b.box(0.9, 1.9, 0.02, '#f0b25c', 0.4, 1.15, 0.018, [0, 0, 0], { glow: 0.5, vary: 0 }));
      ink(b, 0, () => {
        b.box(0.8, 0.05, 0.03, '#5b3a2a', 0.4, 1.5, 0.03);
        b.box(0.8, 0.05, 0.03, '#5b3a2a', 0.4, 0.95, 0.03);
        for (let i = 0; i < 5; i++)
          b.box(0.1, 0.2, 0.03, pick(b, ['#c8503a', '#3f6f5a', '#e0b04a']), 0.12 + i * 0.14, 1.63, 0.032);
      });
      on(b, [0.98, 0, 0.02], [0, -0.95, 0], () => {
        slab(b, 0, 1.05, 0.06, 2.3, 0, 0.06, '#e8d3a8');
        for (const z of [0.064, -0.004])
          on(b, [0, 0, z], z > 0 ? 0 : Math.PI, () =>
            on(b, [z > 0 ? 0 : -1.05, 0, 0], 0, () => {
              poster(b, 0.52, 1.75, 0.5, 0.45, '#f2e3c4', '#5b3a2a');
              ring(b, 0.26, 0.02, '#7a5c86', [0.52, 1.05, 0.02]);
              ring(b, 0.14, 0.02, '#7a5c86', [0.52, 1.05, 0.02]);
              poster(b, 0.52, 0.45, 0.4, 0.3, '#d9a35a');
            })
          );
      });
      on(b, [-0.52, 0.86, 0.012], [0, 0, Math.PI / 2], () =>
        carve(b, 'KIDZ', 0, 0, 0.78, 2.15, 0.08, '#ffe9bf', 0.01, { back: [0.11, '#274238'], thick: 0.014, glow: 0.25 })
      );
    });
    yield;
    face(b, -Math.PI / 2, -Q, 0, () => {
      slab(b, 0.1, 0.75, 0.05, 1.5, 0, 0.03, '#2c2320');
      scrawl(b, -1.2, 1.6, 0.8, 0.3, '#3d5a4c', 0.012);
    });
    yield;
    feet(b);
    on(b, [0.05, 3.55, 0.03], 0.13, () => {
      CUBE(b, ['#4a3e33'], { worn: 0 });
      for (const [i, [a, x, z]] of sides4(Q, Q).entries())
        face(b, a, x, z, () => {
          W(b, () => {
            for (let k = 0; k < 17; k++)
              b.box(
                Q * 2 - 0.2,
                0.13,
                0.05,
                pick(b, i % 2 ? ['#8f7a55', '#a18a62'] : ['#7a6a4c', '#8a7856']),
                0,
                0.16 + k * 0.187,
                0.01,
                [0.25, 0, 0],
                { vary: 0.08 }
              );
          });
          if (i < 2)
            P(b, () => {
              for (const r of [0.85, 0.58, 0.3])
                ring(b, r, 0.035, '#e6d8b0', [0.35, Q, 0.06], [0, 0, 0], { m: 30, n: 4 });
            });
        });
      feet(b);
    });
    yield;
    on(b, [-0.06, 7.1, 0], -0.1, () => {
      CUBE(b, ['#3a302a'], { worn: 0 });
      chequer(b, 4, ['#7d9a5c', '#d98a4a', '#241d1b', '#ead9b0', '#e59a8e', '#241d1b', '#a8b070']);
      feet(b);
    });
    yield;
    on(b, [0.04, 10.65, 0.02], 0.08, () => {
      CUBE(b, ['#e3cf7c', '#eda9a4', '#d9c36c', '#eebcae'], { top: '#dd9a35' });
      for (const [a, x, z] of sides4(Q, Q))
        face(b, a, x, z, () =>
          on(b, [0, Q, 0.012], [0, 0, rr(b, -0.05, 0.05)], () => smile(b, 1.12, '#a02a5c', 0.012))
        );
    });
    yield;
    b.solid(3.3, 14, 3.3);
    weedy(b, Q, Q, 9);
  },
  // ---- the shop at the bottom of the other stack
  'cube-stack': function* (b) {
    CUBE(b, ['#a39d96', '#b0a9a0', '#98928b', '#a8a198'], { mt: MT.STONE, top: '#b3ada3', edge: '#7f7972' });
    St(b, () => {
      for (const s of [-1, 1]) {
        b.box(3.3, 0.24, 0.2, '#b3ada3', 0, 3.36, s * 1.55);
        b.box(0.2, 0.24, 3.3, '#b3ada3', s * 1.55, 3.36, 0);
      }
    });
    yield;
    face(b, 0, 0, Q, () => {
      slab(b, -1.45, 0.3, 0.55, 2.05, 0, 0.06, '#4c3a30');
      GL(b, () => b.box(1.6, 1.36, 0.02, '#a8cfe0', -0.57, 1.3, 0.066, [0, 0, 0], { glow: 0.35, vary: 0.02 }));
      for (let i = 0; i < 5; i++)
        P(b, () =>
          b.blob(
            0.13,
            pick(b, ['#d9642e', '#f0c04a', '#5b9a86', '#c86a8a']),
            -1.2 + i * 0.32,
            0.76,
            0.1,
            [1, 1.1, 0.6],
            { rough: 0 }
          )
        );
      slab(b, 0.5, 1.42, 0, 2.1, 0, 0.05, '#6e4a36');
      for (const y of [1.5, 0.75])
        GL(b, () => b.box(0.62, 0.55, 0.02, '#a8cfe0', 0.96, y, 0.06, [0, 0, 0], { glow: 0.35, vary: 0.02 }));
      const f = (u, v) => [-1.62 + 3.24 * u, 2.95 - 0.75 * v - 0.06 * Math.sin(v * 3.1), 0.06 + 1.05 * v];
      cloth(b, f, 24, 5, u => (Math.floor(u * 8) % 2 ? '#f4e4c4' : '#d9703f'), { th: 0.014, sway: 0.01 });
      for (let i = 0; i < 8; i++)
        cloth(
          b,
          (u, v) => [
            -1.62 + (i + u) * 0.405,
            2.2 - v * 0.26 * Math.sqrt(Math.max(0, 1 - (u * 2 - 1) ** 2)) - 0.005,
            1.11
          ],
          8,
          2,
          i % 2 ? '#f4e4c4' : '#d9703f',
          { th: 0.008, sway: 0.03 }
        );
      M(b, () => {
        for (const x of [-1.6, 1.6]) b.beam([x, 2.2, 1.1], [x, 2.4, 0.02], 0.02, '#4a3a32');
      });
    });
    yield;
    face(b, -Math.PI / 2, -Q, 0, () => {
      P(b, () => {
        word(b, 'SHOP', -0.95, 1.75, 0.46, 0.07, '#c2b3b0', 0.006);
        word(b, 'FRONT', -0.75, 1.15, 0.4, 0.06, '#c2b3b0', 0.006);
      });
      b.box(0.55, 0.9, 0.02, '#c9b48c', 0.9, 0.9, 0.02, [0, 0, 0.03]);
      drips(b, -1.4, 1.4, 3.2, 1.3, 12, '#8a5a3c', 0.012);
      on(b, [-1.2, 2.75, 0], 0, () => {
        M(b, () => b.beam([0, 0, 0], [0, 0.06, 0.95], 0.025, '#4a3a32'));
        on(b, [0, 0, 0.5], Math.PI / 2, () => {
          C(b, () =>
            plate(
              b,
              [
                [-0.4, 0],
                [0.4, 0],
                [0.4, -1.05],
                [0.15, -0.95],
                [-0.05, -1.12],
                [-0.25, -0.96],
                [-0.4, -1.1]
              ],
              -0.012,
              0.012,
              '#d9642e'
            )
          );
          foxFace(b, 0, -0.45, 0.6, 0.014, ['#fbf1dc', '#d9642e', '#7d3a1c'], 0.008);
          on(b, [0, 0, -0.012], Math.PI, () =>
            foxFace(b, 0, -0.45, 0.6, 0.002, ['#fbf1dc', '#d9642e', '#7d3a1c'], 0.008)
          );
        });
      });
    });
    yield;
    ivy(b, -Q, 3.3, 0.6, 1.3, 1.6, 'z', { out: -1 });
    pots(b, 1.95, 1.95, 1, 1.2);
    pots(b, -1.95, 1.9, 0, 1.2);
    b.solid(3.3, 3.45, 3.3);
    b.post(0.28, 0.7, 1.95, 1.95);
    b.post(0.28, 0.7, -1.95, 1.9);
  },
  'cube-window': b => {
    CUBE(b, ['#d9a24a', '#cf9440', '#e0b058', '#d0983f'], { top: '#a8703a' });
    for (const [a, x, z] of sides4(Q, Q).slice(0, 2))
      face(b, a, x, z, () =>
        on(b, [0, Q, 0], 0, () => {
          W(b, () => ring(b, 1.02, 0.1, '#6d4630', [0, 0, 0.03], [0, 0, 0], { m: 30 }));
          GL(b, () =>
            b.cyl(0.98, 0.98, 0.03, '#ffcf7a', 0, 0, 0.02, [Math.PI / 2, 0, 0], { seg: 30, glow: 1.1, vary: 0 })
          );
          W(b, () => {
            b.box(0.07, 2, 0.05, '#6d4630', 0, 0, 0.05);
            b.box(2, 0.07, 0.05, '#6d4630', 0, 0, 0.05);
          });
          ink(b, 0, () =>
            P(b, () => {
              for (const [u, v, s] of [
                [-0.45, -0.55, 0.26],
                [0.35, -0.62, 0.34]
              ]) {
                b.cyl(s, s, 0.01, '#8a4a26', u, v, 0.04, [Math.PI / 2, 0, 0], { seg: 14 });
                for (const q of [-1, 1])
                  plate(
                    b,
                    [
                      [u + q * s * 0.95, v + 0.05],
                      [u + q * s * 0.85, v + s * 1.5],
                      [u + q * s * 0.2, v + s * 0.9]
                    ],
                    0.035,
                    0.045,
                    '#8a4a26'
                  );
              }
            })
          );
        })
      );
    face(b, -Math.PI / 2, -Q, 0, () =>
      carve(b, 'SNOW', -1.25, 1.15, 0.85, 2.5, 0.09, '#fff6e0', 0.014, { back: [0.135, '#7d4a2a'], thick: 0.014 })
    );
    feet(b);
    b.solid(3.3, 3.42, 3.3);
  },
  'cube-balcony': b => {
    CUBE(b, ['#5b8f93', '#6a9da0', '#528488', '#6a9da0'], { top: '#3f6a6e' });
    face(b, 0, 0, Q, () => {
      slab(b, -0.5, 0.5, 0.25, 2.5, 0, 0.05, '#f0dcb4');
      slab(b, -0.4, 0.4, 0.3, 2.4, 0.04, 0.07, '#c75f33');
      GL(b, () => b.box(0.5, 0.6, 0.02, '#ffd58a', 0, 1.9, 0.08, [0, 0, 0], { glow: 0.9, vary: 0 }));
      W(b, () => {
        for (let i = 0; i < 7; i++) b.box(0.34, 0.07, 1, pick(b, PLANK), -1.05 + i * 0.35, 0.2, 0.5);
        for (const x of [-1.1, 1.1]) b.beam([x, 0.16, 0.95], [x, -0.5, 0.02], 0.05, STILT);
      });
      M(b, () => {
        for (let i = 0; i < 9; i++)
          b.beam([-1.2 + i * 0.3, 0.2, 0.98], [-1.2 + i * 0.3, 1.05, 0.98], 0.016, '#3a302a', { seg: 5 });
        for (const s of [-1, 1])
          for (let i = 1; i < 4; i++)
            b.beam([s * 1.2, 0.2, i * 0.25], [s * 1.2, 1.05, i * 0.25], 0.016, '#3a302a', { seg: 5 });
        b.beam([-1.2, 1.06, 0.98], [1.2, 1.06, 0.98], 0.03, '#d9a24a');
        for (const s of [-1, 1]) b.beam([s * 1.2, 1.06, 0], [s * 1.2, 1.06, 0.98], 0.03, '#d9a24a');
      });
      for (const x of [-0.85, 0.85]) pots(b, x, 0.72, x > 0 ? 1 : 0, 0.8, 0.23);
      P(b, () => word(b, 'ANY CAMP', -1.35, 2.75, 0.3, 0.035, '#fff0d0', 0.014));
    });
    feet(b);
    b.solid(3.3, 3.42, 3.3);
  },
  'cube-laundry': b => {
    CUBE(b, ['#d98f86', '#cf8278', '#e09c92', '#cf8278'], { top: '#8a4f48' });
    face(b, 0, 0, Q, () => {
      for (const x of [-0.75, 0.75]) {
        b.box(1.2, 1.5, 0.12, '#efe6d6', x, 1, 0.03);
        M(b, () => ring(b, 0.42, 0.06, '#8d867c', [x, 0.95, 0.1]));
        GL(b, () => b.cyl(0.38, 0.38, 0.04, '#5d8fa8', x, 0.95, 0.1, [Math.PI / 2, 0, 0], { seg: 22, glow: 0.3 }));
        for (let i = 0; i < 3; i++)
          b.cyl(
            0.04,
            0.04,
            0.04,
            ['#c8452f', '#4f8f88', '#e2b23c'][i],
            x - 0.35 + i * 0.16,
            1.58,
            0.1,
            [Math.PI / 2, 0, 0],
            { seg: 9 }
          );
      }
      P(b, () => word(b, 'WASH', -0.9, 2.2, 0.62, 0.075, '#fff0d0', 0.014));
    });
    // a washing line on the roof, with what the kids wore yesterday
    W(b, () => {
      for (const x of [-1.4, 1.4]) {
        b.beam([x, 3.3, 0], [x, 5.1, 0], 0.045, '#8a6a4c');
        b.beam([x, 4.95, -0.4], [x, 4.95, 0.4], 0.03, '#8a6a4c');
      }
    });
    for (const z of [-0.35, 0.35]) {
      rope(b, [-1.4, 4.97, z], [1.4, 4.97, z], 0.12, 0.01, '#e8dcc0', 8);
      for (let i = 0; i < 4; i++) {
        const x = -1.02 + i * 0.68,
          w = 0.2 + (i % 2) * 0.07,
          c = pick(b, ['#3f8f88', '#f0c04a', '#f4ead4', '#7a5cc4', '#c8503a']);
        cloth(
          b,
          (u, v) => [x + (u - 0.5) * w * 2 * (v < 0.35 ? 1.5 : 1), 4.86 - v * 0.75, z + 0.03 * Math.sin(u * 5 + v * 3)],
          6,
          7,
          c,
          { th: 0.01, sway: 0.1 }
        );
      }
    }
    b.solid(3.3, 3.32, 3.3);
  },
  'cube-lamp': b => {
    CUBE(b, ['#3c4668', '#444f74', '#353e5e', '#444f74'], { top: '#2b3350' });
    for (const [a, x, z] of sides4(Q, Q))
      face(b, a, x, z, () =>
        made(b, 1, () => {
          for (let i = 0; i < 15; i++)
            b.blob(rr(b, 0.03, 0.07), '#ffe3a0', rr(b, -1.4, 1.4), rr(b, 0.3, 3), 0.01, [1, 1, 0.4], {
              glow: 3,
              vary: 0
            });
        })
      );
    face(b, 0, 0, Q, () =>
      P(b, () => {
        b.cyl(0.62, 0.62, 0.02, '#f2d98a', -0.5, 2.1, 0.02, [Math.PI / 2, 0, 0], { seg: 24, glow: 0.5 });
        b.cyl(0.55, 0.55, 0.024, '#3c4668', -0.22, 2.24, 0.024, [Math.PI / 2, 0, 0], { seg: 24 });
      })
    );
    M(b, () => {
      b.cyl(0.05, 0.07, 1.2, '#8d867c', 0, 3.9, 0, [0, 0, 0], { seg: 9 });
      ring(b, 0.3, 0.03, '#8d867c', [0, 4.5, 0], [Math.PI / 2, 0, 0]);
    });
    made(b, 1, () => b.blob(0.34, '#ffd58a', 0, 4.75, 0, [1, 1, 1], { glow: 4, vary: 0, rough: 0 }));
    b.solid(3.3, 3.32, 3.3);
  },
  'cube-garden': function* (b) {
    CUBE(b, ['#86a05a', '#78934f', '#90aa64', '#78934f'], { top: '#5a4630' });
    face(b, 0, 0, Q, () => {
      slab(b, -0.9, 0.9, 1.1, 2.4, 0, 0.05, '#f0e2c2');
      GL(b, () => b.box(1.66, 1.16, 0.02, '#cfe6c8', 0, 1.75, 0.06, [0, 0, 0], { glow: 0.5 }));
      W(b, () => {
        b.box(0.06, 1.2, 0.04, '#f0e2c2', 0, 1.75, 0.07);
        slab(b, -1.05, 1.05, 0.7, 1.0, 0.02, 0.36, '#a9774a');
      });
    });
    yield;
    for (let i = 0; i < 8; i++)
      flower5(
        b,
        -0.9 + i * 0.26,
        rr(b, 1.1, 1.3),
        Q + rr(b, 0.1, 0.3),
        0.1,
        pick(b, ['#f0c04a', '#e58d88', '#fff0d0', '#c86a8a']),
        [0, 0.5, 1]
      );
    for (const [x, z] of [
      [-1, -0.9],
      [0.8, -0.6],
      [0.1, 0.9],
      [-0.9, 0.5]
    ])
      leafCloud(
        b,
        34,
        0.24,
        pick(b, ['#6f9a48', '#86a952', '#5d8a45']),
        () => [
          [x + rr(b, -0.5, 0.5), 3.3 + rr(b, 0.05, 0.9), z + rr(b, -0.5, 0.5)],
          [rr(b, -1, 1), rr(b, 0, 1), rr(b, -1, 1)]
        ],
        { sway: 0.06 }
      );
    for (let i = 0; i < 6; i++)
      flower5(
        b,
        rr(b, -1.3, 1.3),
        4.1 + rr(b, -0.2, 0.2),
        rr(b, -1.3, 1.3),
        0.13,
        pick(b, ['#f0c04a', '#e58d88', '#fff0d0'])
      );
    ivy(b, Q, 3.3, 0, 2.4, 1.8, 'z', { out: 1 });
    ivy(b, 0, 3.3, Q, 2, 0.8, 'x', { out: 1 });
    b.solid(3.3, 3.32, 3.3);
  },
  'cube-open': b => {
    CUBE(b, ['#e8d5ac', '#e8d5ac', '#dcc79a', '#e8d5ac'], { top: '#c75f33', hollow: 1 });
    bed(b, -0.55, 0.1, -0.5, 0, '#f2e6cc', ['#d9642e', '#3f8f88']);
    made(b, 1, () => {
      b.cyl(0.01, 0.01, 0.6, '#2f2a26', 0.6, 2.95, 0.2, [0, 0, 0], { seg: 4 });
      b.blob(0.13, '#ffd58a', 0.6, 2.6, 0.2, [1, 1.2, 1], { glow: 5, vary: 0 });
    });
    face(b, 0, 0, -Q + 0.08, () => {
      poster(b, -0.8, 2.2, 0.7, 0.9, '#f0c04a', '#7d3a1c');
      foxFace(b, 0.7, 2.2, 0.8, 0.01);
    });
    C(b, () => b.cyl(0.85, 0.85, 0.02, '#c8503a', 0.75, 0.1, 0.6, [0, 0, 0], { seg: 24 }));
    face(b, Math.PI / 2, Q, 0, () =>
      carve(b, 'WOKE UP', -1.45, 1.15, 0.66, 2.9, 0.062, '#e0602c', 0.014, { back: [0.095, '#4a2418'], thick: 0.014 })
    );
    b.solid(3.3, 3.32, 0.14, 0, 0, -Q + 0.06);
    for (const s of [-1, 1]) b.solid(0.14, 3.32, 3.3, s * (Q - 0.06), 0, 0);
  },
  // ---- the gas shop with a tower on its back
  'gas-tower': function* (b) {
    const hx = 2.7,
      hz = 2.5,
      H = 3;
    St(b, () => b.box(hx * 2 - 0.06, H, hz * 2 - 0.06, '#cfa964', 0, H / 2, 0));
    for (const [i, [a, x, z, h]] of sides4(hx, hz).entries())
      face(b, a, x, z, () => {
        St(b, () => {
          slab(b, -h, h, 0.02, H - 0.45, -0.04, 0.02, i ? '#c99f5c' : '#dcbb78');
          slab(b, -h - 0.05, h + 0.05, H - 0.45, H + 0.08, -0.04, 0.09, '#c98a48');
        });
        if (!b.far) {
          for (let k = 0; k < 9; k++)
            blot(
              b,
              rr(b, -h + 0.3, h - 0.3),
              rr(b, 0.2, 2.3),
              rr(b, 0.12, 0.4),
              rr(b, 0.08, 0.3),
              pick(b, ['#e6cb90', '#b5813f', '#a06a35']),
              0.024
            );
          drips(b, -h, h, H - 0.45, 0.9, 10, '#96622f', 0.026);
        }
      });
    face(b, 0, 0, hz, () => {
      slab(b, -1.35, 0.55, 0, 2.05, 0.02, 0.07, '#8f8a7e');
      for (const x of [-0.88, 0.08]) {
        GL(b, () => b.box(0.8, 1.8, 0.02, '#c9d8c8', x, 1, 0.08, [0, 0, 0], { glow: 0.45 }));
        ink(b, 0, () => {
          for (let k = 0; k < 3; k++)
            b.beam([x - 0.25 + k * 0.1, 0.4, 0.095], [x + 0.05 + k * 0.1, 1.6, 0.095], 0.012, '#eef3e6', { flat: 1 });
        });
        M(b, () =>
          b.beam([x + (x < 0 ? 0.3 : -0.3), 0.8, 0.14], [x + (x < 0 ? 0.3 : -0.3), 1.25, 0.14], 0.02, '#5b5148')
        );
      }
      for (let i = 0; i < 4; i++) {
        P(b, () => {
          b.cyl(0.24, 0.24, 0.05, '#f3e2b8', -1.5 + i * 0.58, 2.32, 0.04, [Math.PI / 2, 0, 0], { seg: 8 });
          ink(b, 0, () => {
            if (i === 0) b.box(0.16, 0.24, 0.02, '#a8452f', -1.5, 2.32, 0.075);
            if (i === 1) ring(b, 0.11, 0.025, '#4f6f5a', [-0.92, 2.32, 0.075]);
            if (i === 2) {
              b.beam([-0.45, 2.2, 0.075], [-0.23, 2.44, 0.075], 0.025, '#a8452f', { flat: 1 });
              b.beam([-0.45, 2.44, 0.075], [-0.23, 2.2, 0.075], 0.025, '#a8452f', { flat: 1 });
            }
            if (i === 3) b.blob(0.09, '#d9912f', 0.24, 2.3, 0.075, [1, 1.3, 0.3], { rough: 0 });
          });
        });
      }
      poster(b, 1.7, 1.35, 0.55, 0.8, '#f0e2c2');
      poster(b, 1.15, 1.9, 0.4, 0.35, '#e0c890');
      P(b, () => word(b, 'GAS AND SNACKS', -1.6, 2.72, 0.24, 0.026, '#5b2f1c', 0.1, 0.93));
      on(b, [-2.35, 0.3, 0.03], [0, 0, Math.PI / 2], () =>
        P(b, () => word(b, 'DREAM ON', 0, -0.1, 0.22, 0.02, '#5b2f1c', 0.01))
      );
    });
    yield;
    // the side with the workshop door, and a canopy that came down years ago
    face(b, Math.PI / 2, hx, 0, () => {
      roller(b, 0.2, 0, 2.7, 2.1, '#7c6a5a', 0.25);
      P(b, () => word(b, 'TOILETS', -2.3, 2.2, 0.2, 0.02, '#5b2f1c', 0.03));
      scrawl(b, 1.3, 2.25, 0.9, 0.3, '#3a2a22', 0.03, 0.022);
    });
    yield;
    on(b, [hx + 1.15, 1.95, 0.1], [0, 0, -0.28], () => {
      P(b, () => {
        slab(b, -1.25, 1.25, -0.1, 0.3, -1.9, 1.9, '#cf7340');
        slab(b, -1.28, 1.28, 0.0, 0.1, -1.94, 1.94, '#8a4428');
      });
      on(b, [0, 0.305, 0], [-Math.PI / 2, 0, 0], () => {
        blot(b, -0.1, 0.5, 0.6, 0.8, '#241a16', 0.006);
        blot(b, 0.6, -1, 0.35, 0.4, '#8a4428', 0.007);
        blot(b, -0.7, -1, 0.4, 0.5, '#e0935c', 0.007);
      });
    });
    yield;
    P(b, () => {
      b.box(0.9, 1.5, 1.1, '#c77848', hx + 1.95, 0.72, -1.2, [0, 0.2, 0.06]);
      M(b, () => {
        b.beam([hx + 1.9, 0, 1.6], [hx + 1.95, 1.75, 1.6], 0.06, '#5b4338');
        b.beam([hx + 0.2, 0, 1.75], [hx + 0.15, 2.3, 1.75], 0.06, '#5b4338');
      });
    });
    yield;
    on(b, [hx + 1.95, 0, -0.62], 0.2, () => scrawl(b, -0.3, 0.5, 0.6, 0.5, '#3a2a22', 0.02, 0.022));
    // the old pump, still waiting
    on(b, [-1.9, 0, 3.15], 0, () => {
      P(b, () => {
        b.box(0.55, 1.25, 0.42, '#c8503a', 0, 0.66, 0);
        b.box(0.5, 0.34, 0.03, '#f3e2b8', 0, 1.02, 0.215);
        b.cyl(0.26, 0.26, 0.13, '#f3e2b8', 0, 1.55, 0, [Math.PI / 2, 0, 0], { seg: 22, glow: 0.5 });
        word(b, 'GAS', -0.19, 1.47, 0.14, 0.016, '#a8452f', 0.075);
      });
      St(b, () => b.box(0.9, 0.12, 0.7, '#9a9284', 0, 0.05, 0));
      made(b, MT.BARK, () =>
        b.tube(
          [
            [0.28, 0.9, 0],
            [0.5, 0.5, 0.05],
            [0.42, 0.3, 0.12],
            [0.34, 0.8, 0.18]
          ],
          0.022,
          0.022,
          '#2b2624'
        )
      );
    });
    yield;
    b.post(0.36, 1.4, -1.9, 3.15);
    // the tower
    M(b, () => {
      for (const x of [-1.3, 1.3]) for (const z of [-1.3, 1.3]) b.box(0.16, 1, 0.16, '#3a2c26', x, H + 0.5, z);
      for (const q of [-1, 1]) {
        b.beam([-1.3, H + 0.1, q * 1.3], [1.3, H + 0.95, q * 1.3], 0.03, '#3a2c26');
        b.beam([q * 1.3, H + 0.1, 1.3], [q * 1.3, H + 0.95, -1.3], 0.03, '#3a2c26');
      }
    });
    yield;
    const T0 = H + 0.95,
      T1 = 9.5,
      t = 1.8;
    W(b, () => b.box(t * 2 - 0.1, T1 - T0, t * 2 - 0.1, '#33211a', 0, (T0 + T1) / 2, 0));
    for (const [i, [a, x, z]] of sides4(t, t).entries())
      face(b, a, x, z, () => {
        W(b, () => {
          const n = 15;
          for (let k = 0; k < n; k++)
            b.box(
              ((t * 2) / n) * 0.8,
              T1 - T0,
              0.07,
              pick(b, ['#56342a', '#4a2b23', '#654033']),
              -t + ((k + 0.5) * t * 2) / n,
              (T0 + T1) / 2,
              0,
              [0, 0, 0],
              { vary: 0.08 }
            );
          for (const y of [T0 + 0.05, (T0 + T1) / 2, T1 - 0.05]) b.box(t * 2 + 0.05, 0.12, 0.1, '#3a241c', 0, y, 0.01);
        });
        P(b, () => {
          slab(b, -t - 0.04, t + 0.04, T1, T1 + 0.38, -0.05, 0.06, '#d07a4c');
          slab(b, -t - 0.04, t + 0.04, T1 + 0.38, T1 + 0.8, -0.05, 0.06, '#e6c89a');
        });
        if (!i)
          on(b, [0.62, T0 + 0.35, 0.05], [0, 0, Math.PI / 2], () =>
            carve(b, 'ROAM', 0, 0, 1.25, 4.3, 0.13, '#ffe9b5', 0.02, {
              back: [0.19, '#a8401f'],
              thick: 0.02,
              glow: 0.3
            })
          );
        if (i === 1) {
          b.box(0.9, 2.1, 0.02, '#3f8f8f', 0.5, T0 + 1.5, 0.06);
          P(b, () => {
            word(b, 'KIDZ', 0.1, T0 + 1.9, 0.26, 0.03, '#f3e2b8', 0.08, 0.8);
            scrawl(b, 0.12, T0 + 1.2, 0.7, 0.4, '#1f1512', 0.08, 0.03);
            scrawl(b, 0.12, T0 + 0.7, 0.7, 0.3, '#f3e2b8', 0.08, 0.025);
          });
        }
      });
    M(b, () => {
      b.box(t * 2 + 0.16, 0.1, t * 2 + 0.16, '#2f2a28', 0, T1 + 0.84, 0);
      for (let k = 0; k < 15; k++) b.box(0.1, 0.07, t * 2, '#3f3936', -t + 0.13 + k * 0.255, T1 + 0.92, 0);
      b.beam([1.3, T1 + 0.8, -1.3], [1.3, T1 + 2.6, -1.3], 0.03, '#5b4f48');
    });
    yield;
    made(b, 1, () => b.blob(0.1, '#ff6a4a', 1.3, T1 + 2.65, -1.3, [1, 1, 1], { glow: 5, vary: 0 }));
    b.solid(hx * 2, H + 0.08, hz * 2);
    b.solid(t * 2, T1 + 0.9, t * 2, 0, H + 0.9, 0);
    b.solid(0.9, 1.5, 1.1, hx + 1.95, -1, -1.2);
    b.post(0.1, 1.8, hx + 1.9, 1.6);
    weedy(b, hx, hz, 10, 0.6);
  },
  // ---- the garage with the painted board
  'billboard-garage': function* (b) {
    const hx = 6.1,
      hz = 2.8,
      H = 3.9,
      R0 = '#4a3f4d',
      R1 = '#564957';
    St(b, () => b.box(hx * 2 - 0.06, H - 0.1, hz * 2 - 0.06, '#b9a592', 0, H / 2 - 0.05, 0));
    for (const [i, [a, x, z, h]] of sides4(hx, hz).entries())
      face(b, a, x, z, () => {
        St(b, () => slab(b, -h, h, 0, H - 0.4, -0.04, 0.02, pick(b, ['#b8ab92', '#c0a796'])));
        if (!b.far)
          for (let k = 0; k < h * 4; k++)
            blot(
              b,
              rr(b, -h + 0.3, h - 0.3),
              rr(b, 0.1, H - 0.5),
              rr(b, 0.15, 0.6),
              rr(b, 0.1, 0.5),
              pick(b, ['#cf9a92', '#a3ad8c', '#d6c6ac', '#8fa090', '#a58478']),
              0.024
            );
        M(b, () => {
          slab(b, -h - 0.14, h + 0.14, H - 0.42, H + 0.3, -0.16, 0.14, R0);
          slab(b, -h - 0.16, h + 0.16, H + 0.22, H + 0.34, -0.2, 0.17, '#6b5d6c');
        });
        drips(b, -h, h, H - 0.42, 1, h * 4, '#6b5a52', 0.03);
      });
    face(b, 0, 0, hz, () => {
      b.box(10.9, 2.9, 0.06, '#e6d7ba', -0.1, 1.85, 0.04);
      P(b, () => b.box(10.6, 2.62, 0.05, '#1d1a1b', -0.1, 1.85, 0.06));
      const c = '#ecd9b2',
        L = (p, r = 0.028) => paint(b, p, r, c, 0.095),
        cloud = (x, y, s) =>
          L(
            Array.from({ length: b.far ? 9 : 25 }, (_, i) => {
              const t = (i / (b.far ? 8 : 24)) * TAU;
              return [
                x + Math.cos(t) * s * 1.5 * (1 + 0.14 * Math.cos(t * 5)),
                y + Math.sin(t) * s * (1 + 0.16 * Math.cos(t * 5))
              ];
            })
          );
      P(b, () =>
        ink(b, 0, () => {
          // a line that wanders into two kids lying in the grass, looking at clouds
          for (const [x, y, s] of [
            [-4.5, 2.72, 0.24],
            [-2.6, 2.85, 0.16],
            [0.2, 2.7, 0.27],
            [2.0, 2.5, 0.2]
          ])
            cloud(x, y, s);
          const head = (x, y, r, k) => {
            L(
              Array.from({ length: 17 }, (_, i) => [x + Math.cos((i / 16) * TAU) * r, y + Math.sin((i / 16) * TAU) * r])
            );
            for (const q of [-1, 1])
              L([
                [x + q * r * 0.95, y + r * 0.3],
                [x + q * r * 0.9, y + r * 1.5],
                [x + q * r * 0.25, y + r * 0.97]
              ]);
            L([
              [x - r * 0.4, y + r * 0.1],
              [x - r * 0.15, y]
            ]);
            L([
              [x + r * 0.15, y],
              [x + r * 0.4, y + r * 0.1]
            ]);
            L([
              [x - r * 0.15, y - r * 0.35],
              [x, y - r * 0.42],
              [x + r * 0.18, y - r * 0.33]
            ]);
          };
          head(-3.5, 1.35, 0.42);
          head(-0.5, 1.2, 0.46);
          L([
            [-3.1, 1.15],
            [-2.5, 1.35],
            [-1.9, 1.1],
            [-1.5, 0.8],
            [-1.1, 1]
          ]);
          L([
            [-3.3, 0.95],
            [-2.7, 0.75],
            [-2, 0.72],
            [-1.4, 0.62]
          ]);
          L([
            [-0.1, 0.95],
            [0.6, 1.25],
            [1.3, 1.05],
            [1.9, 0.75],
            [2.5, 0.8]
          ]);
          L([
            [-0.3, 0.78],
            [0.5, 0.72],
            [1.4, 0.66],
            [2.4, 0.68]
          ]);
          for (let i = 0; i < 17; i++) {
            const x = -5.1 + i * 0.5;
            if (x > 2.6) break;
            L(
              [
                [x, 0.62],
                [x + 0.06, 0.85 + (i % 3) * 0.16],
                [x + 0.16, 1 + (i % 3) * 0.2]
              ],
              0.02
            );
          }
          for (const [x, h] of [
            [-4.9, 1.2],
            [1.6, 1.3],
            [3.0, 1.1]
          ]) {
            L(
              [
                [x, 0.6],
                [x + 0.04, h]
              ],
              0.024
            );
            for (let k = 0; k < 4; k++)
              for (const q of [-1, 1])
                L(
                  [
                    [x + 0.03, 0.8 + k * (h - 0.8) * 0.3],
                    [x + q * 0.17, 0.9 + k * (h - 0.8) * 0.3]
                  ],
                  0.02
                );
          }
          L(
            [
              [-5.3, 0.6],
              [-3, 0.57],
              [0, 0.6],
              [3, 0.56],
              [5, 0.6]
            ],
            0.022
          );
        })
      );
      P(b, () => {
        word(b, 'STOP', 3.28, 2.42, 0.5, 0.062, '#f6e6c0', 0.1, 0.88);
        word(b, 'AND', 3.55, 1.78, 0.48, 0.06, '#f6e6c0', 0.1, 0.88);
        word(b, 'BREATHE', 2.72, 1.12, 0.5, 0.062, '#f6e6c0', 0.1, 0.75);
        paint(
          b,
          [
            [3, 0.94],
            [5, 1.0]
          ],
          0.035,
          '#f6e6c0',
          0.1
        );
      });
      for (const x of [-4.4, 0, 4.4]) {
        M(b, () =>
          b.tube(
            [
              [x, H - 0.1, 0.1],
              [x, H + 0.35, 0.6],
              [x, H + 0.1, 1]
            ],
            0.028,
            0.028,
            '#3a3035'
          )
        );
        GL(b, () => b.blob(0.16, '#ffe0a0', x, H + 0.03, 1, [1.3, 0.6, 1], { glow: 2.2, rough: 0 }));
      }
    });
    yield;
    face(b, Math.PI / 2, hx, 0, () => {
      roller(b, 0, 0, 3.7, 2.7, '#8d8a92', 0);
      scrawl(b, -2.55, 1.2, 0.5, 0.5, '#4a3f4d', 0.03, 0.02);
    });
    yield;
    face(b, -Math.PI / 2, -hx, 0, () => {
      door(b, 1.3, 0, 0.95, 2.05, '#7a6a78');
      win(b, -0.9, 1.9, 1.3, 0.9, '#4a3f4d', 0.6);
    });
    yield;
    M(b, () => {
      slab(b, -hx, hx, H - 0.06, H + 0.02, -hz, hz, R1);
      for (let i = 1; i < 8; i++) b.box(0.05, 0.05, hz * 2, '#3b323e', -hx + i * 1.52, H + 0.03, 0);
      b.box(hx * 2, 0.05, 0.05, '#3b323e', 0, H + 0.03, 0.2);
    });
    yield;
    on(b, [0, H + 0.03, 0], [-Math.PI / 2, 0, 0], () => {
      for (let i = 0; i < 7; i++)
        blot(
          b,
          rr(b, -5, 5),
          rr(b, -2, 2),
          rr(b, 0.3, 0.9),
          rr(b, 0.2, 0.6),
          pick(b, ['#4f5d66', '#6b5b62', '#3f4a50']),
          0.03 + i * 0.002
        );
    });
    yield;
    // the glass box on the roof, leaning
    on(b, [1.2, H, -0.5], 0, () => {
      St(b, () => b.box(5.2, 0.7, 2.6, '#c0a796', 0, 0.3, 0));
      for (const [a, x, z, h] of sides4(2.6, 1.3))
        face(b, a, x, z, () => {
          GL(b, () => b.box(h * 2 - 0.3, 0.7, 0.03, '#e8b46a', 0, 0.95, 0.01, [0, 0, 0], { glow: 0.7 }));
          M(b, () => {
            for (let i = 0; i <= 4; i++) b.box(0.07, 0.75, 0.07, '#3b323e', -h + (i * h) / 2, 0.95, 0.02);
          });
        });
      on(b, [0, 1.55, 0], [0, 0, -0.1], () =>
        M(b, () => {
          b.box(6, 0.2, 3.3, R0, 0, 0, 0);
          for (let i = 0; i < 7; i++) b.box(0.05, 0.05, 3, '#3b323e', -2.6 + i * 0.86, 0.11, 0);
          for (const q of [-1, 1]) {
            b.box(6.1, 0.28, 0.16, '#6b5d6c', 0, 0.05, q * 1.62);
            b.box(0.16, 0.28, 3.3, '#6b5d6c', q * 3, 0.05, 0);
          }
        })
      );
    });
    yield;
    b.solid(hx * 2, H + 0.25, hz * 2);
    b.solid(5.6, H + 1.7, 3, 1.2, H, -0.5);
    oildrum(b, -6.7, 1.6, '#4f7f86');
    b.post(0.44, 1.25, -6.7, 1.6);
    ivy(b, -hx, H, -1.2, 1.5, 2.2, 'z', { out: -1 });
    weedy(b, hx, hz, 13, 0.55);
  },
  // ---- the treehouse with a temple's hat on
  treehouse: function* (b) {
    const D = 3.3,
      h = 2.1,
      c = '#b3643a',
      c2 = '#8f4a2b',
      T = 6.3;
    W(b, () => {
      for (const x of [-h + 0.15, h - 0.15])
        for (const z of [-h + 0.15, h - 0.15]) {
          b.box(0.3, D + 1.05, 0.3, pick(b, [c, '#a85b34']), x, (D + 1.05) / 2, z);
          b.cyl(0.2, 0.2, 0.1, '#8f4a2b', x, D + 1.08, z, [0, 0, 0], { seg: 12 });
        }
      for (const q of [-1, 1]) {
        b.box(h * 2 + 0.3, 0.34, 0.14, c2, 0, D - 0.2, q * h);
        b.box(0.14, 0.34, h * 2 + 0.3, c2, q * h, D - 0.2, 0);
        b.beam([q * 1.95, 1.4, -1.9], [q * 0.9, D - 0.3, -1.95], 0.07, c2);
      }
      for (let i = 0; i < 14; i++)
        b.box(
          (h * 2) / 14 - 0.015,
          0.08,
          h * 2 + 0.1,
          pick(b, ['#d9a860', '#cf9a52', '#e0b46c']),
          -h + ((i + 0.5) * h * 2) / 14,
          D - 0.04,
          0,
          [0, 0, 0],
          { vary: 0.07 }
        );
      // the cabin: four posts, half walls with a bench inside
      for (const x of [-1.2, 1.2]) for (const z of [-1.2, 1.2]) b.box(0.24, T - D, 0.24, c, x, (D + T) / 2, z);
      for (const [a, x, z] of sides4(1.2, 1.2).slice(1))
        face(b, a, x, z, () => {
          if (a === Math.PI) return;
          for (let i = 0; i < 4; i++)
            b.box(2.2, 0.2, 0.06, pick(b, ['#8a5436', '#7a4830', '#96603f']), 0, D + 0.13 + i * 0.22, 0, [0, 0, 0], {
              vary: 0.07
            });
          b.box(2.2, 0.07, 0.42, '#a8683f', 0, D + 0.44, -0.26);
          b.box(2.3, 0.1, 0.12, c2, 0, T - 0.1, 0);
        });
      for (const q of [-1, 1]) b.box(2.5, 0.16, 0.16, c2, 0, T - 0.06, q * 1.2);
    });
    yield;
    // the curved roof, scale by scale
    const rf = (u, v) => {
      const k = Math.floor(u * 4) % 4,
        t = (u * 4) % 1 || (u === 1 ? 1 : 0),
        r = 2.05 * (1 - v) ** 1.0 + 0.1 * v + 0.16 * (1 - v) ** 6,
        y =
          T +
          0.02 +
          2.1 * v ** 1.22 -
          0.1 * Math.sin(Math.PI * t) * (1 - v) +
          0.16 * (1 - v) ** 8 * Math.abs(t * 2 - 1) ** 3,
        C4 = [
          [-1, 1],
          [1, 1],
          [1, -1],
          [-1, -1]
        ],
        A = C4[k],
        B = C4[(k + 1) % 4];
      return [(A[0] + (B[0] - A[0]) * t) * r, y, (A[1] + (B[1] - A[1]) * t) * r];
    };
    for (let k = 0; k < 4; k++)
      cloth(
        b,
        (u, v) => rf((k + Math.min(0.9999, Math.max(0.0001, u))) / 4, v),
        b.far ? 6 : 10,
        b.far ? 6 : 10,
        '#2f6a70',
        { th: 0.03, under: '#8f4a2b' }
      );
    if (!b.far)
      P(b, () => {
        for (let k = 0; k < 4; k++)
          for (let j = 0; j < 11; j++) {
            const v = 0.02 + j * 0.088,
              n = Math.max(1, Math.round(13 * (1 - v)));
            for (let i = 0; i < n; i++) {
              const t = (i + 0.5 + (j % 2 ? 0.25 : -0.25)) / n;
              if (t < 0.02 || t > 0.98) continue;
              const p = rf((k + t) / 4, v),
                q = rf((k + t) / 4, Math.min(1, v + 0.06)),
                a = (k * Math.PI) / 2,
                e = Math.atan2(Math.hypot(q[0] - p[0], q[2] - p[2]), q[1] - p[1]);
              b.add(
                new THREE.CylinderGeometry(0.155, 0.155, 0.035, 9, 1, false, -Math.PI / 2, Math.PI),
                pick(b, ['#3a7f86', '#2f6f77', '#45909a', '#33757a', '#2a6068']),
                [((p[0] + q[0]) / 2) * 1.02, (p[1] + q[1]) / 2 + 0.1, ((p[2] + q[2]) / 2) * 1.02],
                [0, 0, 0],
                [1, 1, 1],
                0,
                0.02,
                0.06
              );
              void a;
              void e;
            }
          }
      });
    W(b, () => {
      for (const [x, z] of [
        [-1, 1],
        [1, 1],
        [1, -1],
        [-1, -1]
      ]) {
        const pts = [];
        for (let i = 0; i <= 6; i++) {
          const r = 2.05 * (1 - i / 6) + 0.1 * (i / 6) + 0.16 * (1 - i / 6) ** 6,
            y = T + 0.06 + 2.1 * (i / 6) ** 1.22 + 0.16 * (1 - i / 6) ** 8;
          pts.push([x * r, y, z * r]);
        }
        b.tube(pts, 0.085, 0.06, c2);
        b.blob(0.13, '#d9a24a', x * 2.25, T + 0.22, z * 2.25, [1, 1, 1], { rough: 0 });
      }
      b.box(0.42, 0.14, 0.42, c2, 0, T + 2.16, 0);
      turned(
        b,
        [
          [0.01, 0],
          [0.17, 0],
          [0.19, 0.12],
          [0.1, 0.24],
          [0.16, 0.38],
          [0.1, 0.55],
          [0.01, 0.72]
        ],
        '#d9743f',
        16,
        [0, T + 2.2, 0]
      );
    });
    yield;
    made(b, 1, () => b.blob(0.13, '#ffcf7a', 0, T - 0.35, 0, [1, 1.3, 1], { glow: 6, vary: 0 }));
    // rails, open where the stairs, the net and the slide are
    const bar = (x0, z0, x1, z1) =>
      W(b, () => {
        const L = Math.hypot(x1 - x0, z1 - z0),
          n = Math.max(1, Math.round(L / 0.8));
        for (let i = 0; i <= n; i++)
          b.beam(
            [x0 + ((x1 - x0) * i) / n, D, z0 + ((z1 - z0) * i) / n],
            [x0 + ((x1 - x0) * i) / n, D + 0.95, z0 + ((z1 - z0) * i) / n],
            0.05,
            c,
            { seg: 7 }
          );
        for (const y of [0.5, 0.92]) b.beam([x0, D + y, z0], [x1, D + y, z1], 0.055, '#d9a860', { seg: 7 });
        b.rail([x0, D, z0], [x1, D, z1], 0.95);
      });
    const e = h - 0.04;
    bar(-e, e, 0.35, e);
    bar(1.65, e, e, e);
    bar(e, e, e, -e);
    bar(-e, -e, 0.9, -e);
    bar(-e, -e, -e, -0.9);
    bar(-e, 1.3, -e, e);
    // stairs up the back
    stairs(b, -3.9, 0.9, 0, D, -2.75, 1.05);
    W(b, () => {
      slab(b, 0.85, 2.15, D - 0.1, D, -3.3, -2.05, '#d9a860');
      b.box(0.16, D, 0.16, c2, 2.05, D / 2, -3.2);
      b.box(0.16, D, 0.16, c2, 0.95, D / 2, -3.2);
    });
    yield;
    bar(0.95, -3.26, 2.1, -3.26);
    bar(2.1, -3.26, 2.1, -2.1);
    b.solid(4.8, D - 0.2, 0.9, -1.5, -1, -2.75, 1);
    // the climbing net: knots you can walk up if you lean
    const nt = (u, v) => [
      -2.12 - 1.95 * v,
      D - 0.02 - (D - 0.02) * v - 0.22 * Math.sin(v * Math.PI),
      -0.85 + 2.1 * u - (u - 0.5) * 0.5 * -v
    ];
    made(b, MT.CLOTH, () => {
      const m = b.far ? 5 : 8,
        n = b.far ? 6 : 12;
      for (let i = 0; i <= m; i++)
        b.tube(
          Array.from({ length: n + 1 }, (_, j) => nt(i / m, j / n)),
          0.028,
          0.028,
          '#8f7a52'
        );
      for (let j = 0; j <= n; j++)
        b.tube(
          Array.from({ length: 6 }, (_, i) => nt(i / 5, j / n)),
          0.028,
          0.028,
          '#a38c60'
        );
    });
    yield;
    cloth(
      b,
      (u, v) => {
        const p = nt(u, v);
        return [p[0], p[1] - 0.03, p[2]];
      },
      6,
      14,
      (u, v) => ((Math.floor(u * 6) + Math.floor(v * 14)) % 2 ? '#4f5a3c' : '#5b6643'),
      { th: 0.006 }
    );
    // the slide
    P(b, () => {
      const at = v => {
          const z = 2.0 + 4.1 * v,
            y =
              v < 0.1
                ? D
                : v > 0.86
                  ? 0.42 - (v - 0.86) * 0.5
                  : 0.42 + (D - 0.42) * (0.5 + 0.5 * Math.cos(((v - 0.1) / 0.76) * Math.PI));
          return [y, z];
        },
        n = b.far ? 9 : 20;
      cloth(
        b,
        (u, v) => {
          const [y, z] = at(v),
            k = u * 2 - 1;
          return [1 + k * 0.56, y + 0.06 + (0.34 * Math.max(0, Math.abs(k) - 0.72)) / 0.28, z];
        },
        12,
        n,
        '#e06a38',
        { th: 0.03, vary: 0.02, under: '#b04c26' }
      );
      M(b, () => {
        const [y, z] = at(0.55);
        for (const q of [-1, 1]) b.beam([1 + q * 0.5, 0, z + 0.05], [1 + q * 0.5, y, z], 0.045, '#5b4338');
      });
    });
    yield;
    W(b, () => {
      b.cyl(0.12, 0.14, 5.6, '#9a6038', 2.35, 2.8, -1.1, [0, 0, 0.02], { seg: 10 });
      b.cyl(0.11, 0.13, 4.5, '#9a6038', -2.35, 2.2, 2.3, [0, 0, 0], { seg: 10 });
    });
    yield;
    wrap(b, 2.33, 4.1, -1.1, 0.15, 4);
    wrap(b, -2.35, 3.4, 2.3, 0.15, 4);
    // a sandy patch, a teal barrel and a window of boards under it
    made(b, MT.STONE, () => b.cyl(2.8, 3, 0.05, '#cbb27a', 0.2, 0.01, 0.9, [0, 0, 0], { seg: 26 }));
    drum(b, 0.4, 1.1, -0.9, 0, -0.8, '#3f8a84');
    tiresUp(b, 1.2, -1.1, 2, 0.5);
    crateBox(b, 0.7, 0.3, 0, -1.3, 0.3);
    for (const x of [-h + 0.15, h - 0.15]) for (const z of [-h + 0.15, h - 0.15]) b.post(0.2, D - 0.1, x, z);
    b.post(0.42, 1.1, -0.9, -0.8);
    b.post(0.5, 0.6, 1.2, -1.1);
    for (const q of [-1, 1]) b.solid(0.14, D + 0.9, 2.3, q * 1.2, D + 0.05, 0);
    beds(b, 2.6, 2.6, 7, 0.5);
  },
  // ---- the painted road train
  'trailer-truck': function* (b) {
    const X0 = -8.1,
      X1 = 3.3,
      Y0 = 1.2,
      Y1 = 4.35,
      w = 1.3,
      G = ['#9fae86', '#c98f80', '#8fa886', '#b98a7c'];
    P(b, () => b.box(X1 - X0 - 0.06, Y1 - Y0 - 0.06, w * 2 - 0.06, '#a89a80', (X0 + X1) / 2, (Y0 + Y1) / 2, 0));
    for (const q of [1, -1])
      on(b, [(X0 + X1) / 2, 0, q * w], q > 0 ? 0 : Math.PI, () => {
        const h = (X1 - X0) / 2,
          n = 12;
        P(b, () => {
          for (let i = 0; i < n; i++) {
            const t = i / (n - 1),
              c = new THREE.Color('#8fae8a').lerp(new THREE.Color('#d08a78'), q > 0 ? 1 - Math.abs(t - 0.5) * 1.3 : t);
            slab(
              b,
              -h + (i * h * 2) / n + 0.015,
              -h + ((i + 1) * h * 2) / n - 0.015,
              Y0 + 0.12,
              Y1 - 0.14,
              -0.03,
              0.02,
              '#' + c.getHexString()
            );
          }
          for (const y of [Y0 + 0.06, Y1 - 0.07]) slab(b, -h, h, y - 0.07, y + 0.07, -0.03, 0.05, '#6f6a5c');
        });
        if (!b.far)
          for (let k = 0; k < 16; k++)
            blot(
              b,
              rr(b, -h + 0.5, h - 0.5),
              rr(b, Y0 + 0.4, Y1 - 0.4),
              rr(b, 0.25, 0.9),
              rr(b, 0.2, 0.6),
              pick(b, ['#9db48e', '#d99a86', '#7fa394', '#e0ae98', '#b9826f']),
              0.024
            );
        carve(b, q > 0 ? 'DREAMERS' : 'HOMEWARD', -5.3, 1.82, 1.42, 10.5, 0.15, '#ffe9bb', 0.032, {
          back: [0.225, '#33211a'],
          thick: 0.02,
          gap: 0.05
        });
        P(b, () => {
          paint(
            b,
            [
              [-5.3, 1.6],
              [-2, 1.48],
              [2, 1.58],
              [5.1, 1.45]
            ],
            0.05,
            '#c8503a',
            0.04
          );
          scrawl(b, 3.9, 3.45, 1.2, 0.4, '#33211a', 0.045, 0.03);
          scrawl(b, -5.2, 3.5, 1, 0.35, '#2f6a70', 0.045, 0.03);
          carve(b, 'I KNOW', -1.4, 3.56, 0.4, 2.6, 0.042, '#33211a', 0.045, { thick: 0.012 });
        });
        drips(b, -h, h, Y1 - 0.15, 0.9, 16, '#6d5b4b', 0.046);
      });
    M(b, () => {
      for (let i = 0; i < 8; i++)
        for (const q of [-1, 1]) {
          const t = i / 7;
          P(b, () =>
            b.box(
              (X1 - X0) / 8 - 0.03,
              0.05,
              w - 0.05,
              '#' + new THREE.Color('#c0756a').lerp(new THREE.Color('#93a676'), t).getHexString(),
              X0 + ((i + 0.5) * (X1 - X0)) / 8,
              Y1,
              (q * w) / 2,
              [0, 0, 0],
              { vary: 0.06 }
            )
          );
        }
      for (const z of [-0.95, 0, 0.95]) {
        b.box(0.05, Y1 - Y0 - 0.3, 0.05, '#7f786a', X0 - 0.03, (Y0 + Y1) / 2, z);
      }
      for (const q of [-1, 1]) b.box(0.05, Y1 - Y0 - 0.14, 1.1, '#b3a78c', X0 - 0.01, (Y0 + Y1) / 2, q * 0.62);
      for (const q of [-1, 1]) b.box(X1 - X0, 0.18, 0.14, '#3f3834', (X0 + X1) / 2, 1.05, q * 0.5);
      b.box(0.16, 0.16, 2.5, '#5d554c', X0 - 0.05, 0.75, 0);
      for (const q of [-1, 1]) {
        b.beam([0.6, 1.1, q * 0.9], [0.6, 0.35, q * 0.9], 0.07, '#4a423d');
        b.box(0.34, 0.08, 0.34, '#4a423d', 0.6, 0.04 + 0.28, q * 0.9);
        b.box(1.5, 0.5, 0.05, '#6f6a5c', -2.4, 0.85, q * 1.15);
      }
      b.box(6.2, 0.2, 1, '#3f3834', 5, 0.85, 0);
    });
    yield;
    for (const q of [-1, 1])
      for (const x of [-6.9, -5.8, 2.2, 3.3]) wheel(b, x, 0.52, q * 0.98, 0.52, { out: q, w: 0.44 });
    for (const q of [-1, 1]) wheel(b, 7.05, 0.52, q * 1.02, 0.52, { out: q, w: 0.3 });
    // the cab
    const K = '#c8876a',
      K2 = '#b8674e',
      warp = (x, y) => 1 - 0.07 * Math.max(0, (y - 1.9) / 1.4) - (x > 7 ? 0.1 * ((x - 7) / 1.2) ** 2 : 0),
      cw = 1.18;
    P(b, () => {
      shell(
        b,
        [
          [8.25, 0.55],
          ...[...Array(9)].map((_, i) => [
            7.05 + 0.68 * Math.cos((i * Math.PI) / 8),
            Math.max(0.55, 0.52 + 0.68 * Math.sin((i * Math.PI) / 8))
          ]),
          [6.2, 0.6],
          [4.0, 0.6],
          [4.0, 3.25],
          [5.6, 3.25],
          [5.72, 3.15],
          [6.2, 2.1],
          [6.3, 1.98],
          [8.0, 1.72],
          [8.28, 1.5],
          [8.32, 0.9]
        ],
        -cw,
        cw,
        K,
        warp
      );
      shell(
        b,
        [
          [4.05, 3.2],
          [4.05, 4.2],
          [4.35, 4.18],
          [5.55, 3.2]
        ],
        -cw * 0.88,
        cw * 0.88,
        '#9dae86',
        () => 1
      );
      for (const q of [-1, 1])
        on(b, [0, 0, q * cw * 1.0], q > 0 ? 0 : Math.PI, () => {
          for (let i = 0; i < 6; i++)
            blot(
              b,
              q * rr(b, 4.3, 6.1),
              rr(b, 0.8, 1.7),
              rr(b, 0.15, 0.4),
              rr(b, 0.1, 0.35),
              pick(b, ['#9dae86', K2, '#e0ae98']),
              0.006
            );
        });
      // a crown somebody painted on the wind shield over the cab
      on(b, [4.92, 3.72, 0], [0, Math.PI / 2, 0], () =>
        on(b, [0, 0, 0.0], [-0.85, 0, 0], () =>
          plate(
            b,
            [
              [-0.5, -0.3],
              [0.5, -0.3],
              [0.62, 0.3],
              [0.28, 0.02],
              [0, 0.4],
              [-0.28, 0.02],
              [-0.62, 0.3]
            ],
            0.03,
            0.05,
            '#c8503a'
          )
        )
      );
    });
    yield;
    GL(b, () => {
      const o = { glow: 0.12 };
      quad(b, [6.24, 2.12, -1.02], [6.24, 2.12, 1.02], [5.76, 3.06, 0.95], [5.76, 3.06, -0.95], '#4a5a5c', o);
      for (const q of [-1, 1])
        quad(b, [5.05, 2.1, q * 1.19], [6.05, 2.1, q * 1.18], [5.62, 3, q * 1.125], [5.05, 3, q * 1.125], '#4a5a5c', o);
    });
    yield;
    M(b, () => {
      b.box(0.1, 0.85, 1.25, '#2f2a27', 8.3, 1.18, 0);
      ink(b, 0, () => {
        for (let i = 0; i < 8; i++) b.box(0.03, 0.045, 1.2, '#b8ae9c', 8.36, 0.84 + i * 0.1, 0);
      });
      b.box(0.06, 0.95, 0.06, '#b8ae9c', 8.34, 1.2, 0.66);
      b.box(0.06, 0.95, 0.06, '#b8ae9c', 8.34, 1.2, -0.66);
      b.box(0.26, 0.36, 2.45, '#a89e8e', 8.38, 0.55, 0);
      for (const q of [-1, 1]) {
        b.cyl(0.1, 0.1, 2.6, '#a89e8e', 3.95, 2.5, q * 1.15, [0, 0, 0], { seg: 12 });
        b.cyl(0.13, 0.13, 1.1, '#8d8478', 3.95, 2.1, q * 1.15, [0, 0, 0], { seg: 12 });
        b.cyl(0.3, 0.3, 1.3, '#a89e8e', 5, 0.72, q * 0.98, [0, 0, Math.PI / 2], { seg: 16 });
        b.box(0.9, 0.06, 0.35, '#8d8478', 5.6, 0.95, q * 1.25);
        b.beam([5.95, 2.2, q * 1.18], [6.15, 2.6, q * 1.5], 0.022, DARK);
        b.box(0.1, 0.6, 0.24, '#8d8478', 6.15, 2.55, q * 1.55);
        b.box(0.16, 0.04, 0.04, '#e0d6c0', 5.2, 1.85, q * 1.2);
      }
    });
    yield;
    made(b, 1, () => {
      for (const q of [-1, 1]) {
        b.box(0.06, 0.24, 0.36, '#ffe2a8', 8.26, 1.25, q * 0.95, [0, q * -0.2, 0], { glow: 1.6, vary: 0 });
        b.box(0.04, 0.16, 0.26, '#c8402c', X0 - 0.06, 1, q * 1, [0, 0, 0], { glow: 0.6 });
      }
      for (let i = 0; i < 5; i++)
        b.blob(0.05, '#ffb04a', 5.5, 3.3, -0.8 + i * 0.4, [1.4, 0.8, 1], { glow: 2, vary: 0 });
    });
    yield;
    b.solid(X1 - X0, Y1, w * 2, (X0 + X1) / 2, -1, 0);
    b.solid(2.2, 3.3, 2.3, 5.05, -1, 0);
    b.solid(2.3, 1.85, 2.3, 7.25, -1, 0);
    weeds(b, 7.8, 1.3, 14);
  },
  // ---- three market stalls under one patchwork
  'market-stalls': function* (b) {
    const bays = [
        [-3.7, ['#dcc8a0'], [2.5, 3.9]],
        [0, ['#e39a94', '#8fb7c0', '#6f78a8', '#cf6a4a', '#f0c9a8'], [2.7, 4.3]],
        [3.7, ['#8fae7c', '#a3a050', '#b9b070', '#7c9a6c'], [2.6, 4.1]]
      ],
      fs = [];
    for (const [i, [x, cols, [lo, hi]]] of bays.entries()) {
      const f = awning(
        b,
        x,
        0,
        1.84,
        1.75,
        lo,
        hi,
        cols.length < 2
          ? cols[0]
          : (u, v) =>
              cols[
                (Math.floor(u * 3.2 + 0.3 * Math.sin(v * 5)) * 2 + Math.floor(v * 3) * 3 + (u > v ? 1 : 0)) %
                  cols.length
              ],
        { only: i === 2 ? [-1, 1] : [-1], under: ['#a8946c', '#9a6a68', '#6f7f58'][i] }
      );
      fs.push(f);
      patch(b, f, 0.58, 0.74, 0.6, 0.78, ['#8f9a68', '#c75f33', '#d9743f'][i], -1);
      patch(b, f, 0.2, 0.34, 0.66, 0.82, ['#a8905c', '#f0dcb4', '#e0c27a'][i], -1);
    }
    yield;
    counter(b, -3.7, 1.25, 2.9, 0.75, 1);
    counter(b, 0.05, 1.25, 2.7, 0.8, 0.95, '#8a6246', '#a97c50');
    counter(b, 3.7, 1.25, 2.8, 0.75, 1, '#7c5a42');
    tornPoster(b, -3.6, 0.52, 1.9, 0.62, 1.63);
    toaster(b, -4.7, 1.04, 1.2);
    sauce(b, -2.7, 1.04, 1.3, '#c8402c', 1.1);
    sauce(b, -2.5, 1.04, 1.15, '#7d4a2a', 1);
    // the middle one sells from trays, the last one from jars
    for (let i = 0; i < 4; i++) {
      const x = -0.9 + i * 0.62;
      W(b, () => {
        slab(b, x - 0.27, x + 0.27, 1, 1.05, 0.95, 1.5, '#b98a58');
        for (const q of [-1, 1]) {
          slab(b, x + q * 0.27 - 0.02, x + q * 0.27 + 0.02, 1, 1.13, 0.95, 1.5, '#8a5c40');
        }
      });
      made(b, 1.05, () => {
        for (let k = 0; k < 8; k++)
          fruit(
            b,
            0.078,
            [
              ['#d9642e', '#e0803a'],
              ['#8fae4c', '#a8c060'],
              ['#e2b23c', '#f0c860'],
              ['#a83a4a', '#c8505c']
            ][i][k % 2],
            x - 0.16 + (k % 3) * 0.16 + rr(b, -0.015, 0.015),
            1.11 + (k > 5 ? 0.09 : 0),
            1.08 + Math.floor((k % 6) / 3) * 0.2
          );
      });
    }
    yield;
    for (let i = 0; i < 7; i++) {
      const x = 2.55 + i * 0.37,
        c = pick(b, ['#f0b04a', '#c86a8a', '#6fb0a0', '#a8c060', '#d9743f']);
      GL(b, () => b.cyl(0.11, 0.11, 0.28, c, x, 1.18, 1.2 + (i % 2) * 0.16, [0, 0, 0], { seg: 14, glow: 0.35 }));
      M(b, () => b.cyl(0.115, 0.115, 0.05, '#c9b88c', x, 1.34, 1.2 + (i % 2) * 0.16, [0, 0, 0], { seg: 14 }));
    }
    yield;
    W(b, () => {
      for (const [x, w] of [
        [-3.7, 2.4],
        [0, 2.6],
        [3.7, 2.6]
      ]) {
        slab(b, x - w / 2, x + w / 2, 0.8, 0.86, -1.55, -1.05, '#8a5c40');
        slab(b, x - w / 2, x + w / 2, 1.45, 1.5, -1.5, -1.15, '#8a5c40');
        for (const q of [-1, 1]) b.box(0.08, 1.9, 0.4, '#6f4a34', x + (q * w) / 2, 0.95, -1.3);
      }
    });
    yield;
    for (let i = 0; i < 15; i++) {
      const x = -4.7 + i * 0.68;
      if (i % 3 === 0) crateBox(b, 0.36, x, 0.87, -1.3, rr(b, -0.3, 0.3));
      else if (i % 3 === 1)
        bottle(b, x, i % 2 ? 1.51 : 0.87, -1.3, rr(b, 0.25, 0.4), pick(b, ['#6fa06a', '#c98a2c', '#7cbccb']));
      else
        C(b, () =>
          b.blob(
            0.2,
            pick(b, ['#c8503a', '#3f8f88', '#e0b04a', '#7a5cc4']),
            x,
            i % 2 ? 1.6 : 0.97,
            -1.3,
            [1, 0.55, 0.9],
            { rough: 0.1 }
          )
        );
    }
    yield;
    drum(b, 0.34, 1, -1.9, 0, 0.9, '#b8603a');
    b.post(0.36, 1, -1.9, 0.9);
    W(b, () => {
      turned(
        b,
        [
          [0.01, 0],
          [0.26, 0],
          [0.34, 0.42],
          [0.3, 0.42],
          [0.24, 0.06],
          [0.01, 0.06]
        ],
        '#b98a58',
        18,
        [5.25, 0, 2.1]
      );
    });
    yield;
    made(b, 1.05, () => {
      for (let k = 0; k < 7; k++)
        fruit(
          b,
          0.12,
          pick(b, ['#c8452f', '#d9642e']),
          5.25 + Math.cos(k) * 0.16,
          0.4 + (k % 2) * 0.06,
          2.1 + Math.sin(k) * 0.16
        );
    });
    yield;
    for (const [x, y] of [
      [-3.7, 3.1],
      [0, 3.4],
      [3.7, 3.2]
    ]) {
      made(b, MT.PLAIN, () => b.beam([x, y + 0.7, 0], [x, y, 0], 0.01, '#2f2a26'));
      stormLamp(b, x, y - 0.3, 0, 0.9, 1.6);
    }
    yield;
    for (const x of [-3.7, 0, 3.7]) b.solid(2.5, 1.9, 0.5, x, -1, -1.3);
    beds(b, 5.4, 1.9, 9);
  },
  'food-stand': b => {
    const f = awning(b, 0, 0, 2, 1.7, 2.35, 3.7, '#d9c49c');
    patch(b, f, 0.56, 0.72, 0.62, 0.8, '#8f9a68', -1);
    patch(b, f, 0.2, 0.36, 0.68, 0.84, '#a8905c', -1);
    patch(b, f, 0.66, 0.8, 0.2, 0.36, '#c7a070', -1);
    counter(b, 0.2, 1.15, 3, 0.75, 1);
    tornPoster(b, 0.5, 0.52, 1.9, 0.62, 1.53);
    toaster(b, -0.9, 1.04, 1.1);
    sauce(b, 1.25, 1.04, 1.2, '#c8402c', 1.25);
    sauce(b, 1.45, 1.04, 1.1, '#c8402c', 1.25);
    made(b, 1.05, () => {
      b.box(0.34, 0.05, 0.28, '#d9a050', 0.55, 1.07, 1.2, [0, 0.3, 0]);
      b.box(0.3, 0.03, 0.26, '#fff0c8', 0.55, 1.11, 1.2, [0, 0.3, 0]);
    });
    W(b, () => {
      slab(b, -1.7, -1.1, 0, 0.95, -1.3, 0.5, '#7c5238');
      slab(b, -1.75, -1.05, 0.95, 1.01, -1.35, 0.55, '#a9774a');
      slab(b, -0.6, 1.5, 0, 1.7, -1.55, -1.3, '#7c5238');
      for (const y of [0.5, 1.1]) slab(b, -0.5, 1.4, y, y + 0.05, -1.3, -1.02, '#a9774a');
    });
    for (let i = 0; i < 4; i++)
      GL(b, () =>
        b.cyl(0.07, 0.08, 0.26, '#d8e0d8', -1.5 + (i % 2) * 0.2, 1.14, -0.4 + i * 0.2, [0, 0, 0], {
          seg: 12,
          glow: 0.15
        })
      );
    for (let i = 0; i < 6; i++)
      bottle(b, -0.35 + i * 0.32, i % 2 ? 0.55 : 1.15, -1.15, 0.3, pick(b, ['#c98a2c', '#6fa06a', '#c8503a']));
    made(b, MT.PLAIN, () => b.beam([0, 3.3, 0], [0, 2.75, 0], 0.01, '#2f2a26'));
    stormLamp(b, 0, 2.4, 0, 0.9, 1.7);
    M(b, () => {
      turned(
        b,
        [
          [0.01, 0.03],
          [0.24, 0],
          [0.28, 0.24],
          [0.24, 0.24],
          [0.2, 0.05],
          [0.01, 0.06]
        ],
        '#5b5048',
        18,
        [-1.4, 1.01, -0.95]
      );
    });
    b.solid(0.6, 1, 1.8, -1.4, -1, -0.4);
    b.solid(2.1, 1.7, 0.3, 0.45, -1, -1.4);
    beds(b, 1.9, 1.7, 6);
  },
  // ---- the workshop with a lean-to
  workshop: function* (b) {
    const X0 = -2.9,
      X1 = 0.5,
      hz = 2.5,
      H = 3.1,
      mx = (X0 + X1) / 2,
      hx = (X1 - X0) / 2;
    on(b, [mx, 0, 0], 0, () => {
      St(b, () => b.box(hx * 2 - 0.1, H, hz * 2 - 0.1, '#a58a68', 0, H / 2, 0));
      for (const [i, [a, x, z, h]] of sides4(hx, hz).entries())
        face(b, a, x, z, () => {
          St(b, () => {
            slab(b, -h, h, 0, H, -0.05, 0.02, i % 2 ? '#c2a47a' : '#a88c6a');
            ink(b, 0, () => {
              for (const y of [1.05, 2.1]) b.box(h * 2, 0.025, 0.012, '#6d5740', 0, y, 0.024);
              for (let k = -1; k < 2; k++) b.box(0.025, H, 0.012, '#6d5740', k * h * 0.62, H / 2, 0.024);
            });
          });
          if (!b.far) {
            for (let k = 0; k < 7; k++)
              blot(
                b,
                rr(b, -h + 0.3, h - 0.3),
                rr(b, 0.1, H - 0.3),
                rr(b, 0.1, 0.4),
                rr(b, 0.1, 0.3),
                pick(b, ['#8a7050', '#c9b08a', '#7c6246']),
                0.026
              );
            drips(b, -h, h, H, 0.9, 8, '#6d5740', 0.028);
          }
        });
      face(b, 0, 0, hz, () => {
        roller(b, 0.1, 0, 2, 2.15, '#b98a5c', 0.42);
        P(b, () => slab(b, -0.9, 1.1, 0.88, 1.02, 0.04, 0.09, '#4f8fb5'));
        P(b, () => word(b, 'GSY', 0.55, 2.52, 0.34, 0.035, '#2b211d', 0.03));
      });
    });
    yield;
    drum(b, 0.3, 0.9, mx - 0.3, 0, hz - 0.15, '#8a4a4d');
    drum(b, 0.3, 0.9, mx + 0.4, 0, hz - 0.2, '#6f7f86');
    // tin over the block, falling to the back, and a warmer sheet over the yard
    pitch(b, X0 - 0.3, X1 + 0.3, 3.15, -hz - 0.35, 4.0, hz + 0.35, ['#7d7468', '#8a7f70', '#6f665c', '#94826c'], {
      mt: MT.METAL,
      sheet: 0.8,
      deep: 0.05
    });
    yield;
    on(b, [mx, 0, 0], 0, () => {
      for (const q of [-1, 1])
        St(b, () => raw(b, [q * hx, H - 0.02, -hz, q * hx, H - 0.02, hz, q * hx, 3.95, hz], '#b0946c'));
      St(b, () => slab(b, -hx, hx, H - 0.02, 3.92, hz - 0.08, hz, '#b0946c'));
      on(b, [0.3, 3.68, 0.5], [-Math.atan2(0.85, 5.7), 0, 0], () => {
        M(b, () => b.box(1.2, 0.05, 1, '#a8876a', 0, 0.06, 0));
        ink(b, 0, () => {
          for (const x of [-0.5, 0.5])
            for (const z of [-0.4, 0.4]) b.cyl(0.03, 0.03, 0.03, DARK, x, 0.09, z, [0, 0, 0], { seg: 6 });
        });
      });
    });
    yield;
    on(b, [0, 0, 0], Math.PI / 2, () =>
      pitch(b, -hz - 0.2, hz + 0.2, 2.15, 3.35, 3.0, X1, ['#c98f4f', '#b8803f', '#d9a060', '#a87040'], {
        mt: MT.METAL,
        sheet: 0.7,
        deep: 0.05,
        ragged: 0.25
      })
    );
    W(b, () => {
      for (const z of [-hz, hz]) b.box(0.18, 2.3, 0.18, '#7c4a38', 3.05, 1.1, z);
      b.beam([3.05, 2.18, -hz - 0.1], [3.05, 2.18, hz + 0.1], 0.07, '#7c4a38');
      slab(b, 0.65, 1.55, 0.86, 0.96, -1.9, 1.1, '#9a6a44');
      for (const z of [-1.8, 1]) for (const x of [0.75, 1.45]) b.box(0.12, 0.88, 0.12, '#7c4a38', x, 0.43, z);
      slab(b, 0.7, 1.5, 0.32, 0.37, -1.85, 1.05, '#7c5238');
    });
    yield;
    M(b, () => {
      b.box(0.34, 0.14, 0.2, '#4f6f86', 1.1, 1.05, -1.3);
      b.box(0.12, 0.26, 0.12, '#4f6f86', 1.2, 1.15, -1.3);
      b.beam([0.85, 1, 0.1], [1.35, 1, 0.3], 0.025, '#b0a798');
      b.beam([0.9, 1, 0.55], [1.3, 1, 0.45], 0.02, '#b0a798');
      b.add(new Ring(0.09, 0.025, 5, 14), '#b0a798', [1.1, 0.985, -0.5], [Math.PI / 2, 0, 0]);
      b.beam([0.62, 0, 2.2], [0.56, 1.5, 2.45], 0.025, '#8a6a4c');
      b.box(0.24, 0.32, 0.04, '#8d867c', 0.63, 0.16, 2.22);
      b.beam([0.95, 0, 2.2], [0.56, 1.3, 2.3], 0.022, '#8d867c');
    });
    yield;
    made(b, MT.BARK, () => tyre(b, 0.68, 0.5, -2.2, [0, Math.PI / 2, 0], 0.48));
    pail(b, 1.1, 0.37, 0.5, 0.9);
    crateBox(b, 0.5, 1.1, 0.37, -1.2, 0.2);
    on(b, [2.15, 0, -0.5], 0.4, () =>
      W(b, () => {
        b.cyl(0.24, 0.24, 0.07, '#b98a58', 0, 0.76, 0, [0, 0, 0], { seg: 18 });
        for (let i = 0; i < 4; i++) {
          const a = (i * TAU) / 4;
          b.beam(
            [Math.cos(a) * 0.15, 0.74, Math.sin(a) * 0.15],
            [Math.cos(a) * 0.24, 0, Math.sin(a) * 0.24],
            0.028,
            '#8a5c40'
          );
        }
      })
    );
    made(b, MT.PLAIN, () => b.beam([1.6, 2.6, -0.3], [1.6, 2.2, -0.3], 0.01, '#2f2a26'));
    stormLamp(b, 1.6, 1.85, -0.3, 0.85, 1.7);
    ivy(b, X0, 3.2, 0.9, 1.6, 2.3, 'z', { out: -1 });
    b.solid(hx * 2, 3.9, hz * 2, mx);
    b.solid(0.9, 0.96, 3, 1.1, -1, -0.4);
    for (const z of [-hz, hz]) b.post(0.13, 2.2, 3.05, z);
    b.post(0.26, 0.78, 2.15, -0.5);
    weedy(b, 2.8, 2.6, 8);
  },
  // ---- the greenhouse: you can walk in
  greenhouse: function* (b) {
    const hx = 2.3,
      hz = 3.1,
      H = 2.6,
      T = 4.1,
      c = '#dcd6c8',
      c2 = '#b9b2a4',
      g = ['#a8cdb8', '#bcd9c4', '#94bfae', '#c8ddc0'];
    const bar = (a, e, r = 0.045, k = c) => W(b, () => b.beam(a, e, r, k, { seg: 4 }));
    for (const s of [-1, 1]) {
      for (let i = 0; i <= 5; i++) {
        const z = -hz + (i * hz * 2) / 5;
        bar([s * hx, 0, z], [s * hx, H, z]);
        bar([s * hx, H, z], [0, T, z]);
      }
      for (const y of [0.75, 1.7, H]) bar([s * hx, y, -hz], [s * hx, y, hz], y === H ? 0.06 : 0.04);
      for (const t of [0.5])
        bar([s * hx * (1 - t), H + (T - H) * t, -hz], [s * hx * (1 - t), H + (T - H) * t, hz], 0.035, c2);
    }
    yield;
    bar([0, T, -hz], [0, T, hz], 0.07);
    for (const z of [-hz, hz]) {
      for (const x of [-hx, -0.6, 0.6, hx]) bar([x, 0, z], [x, x ? H + (T - H) * (1 - Math.abs(x) / hx) : T, z]);
      for (const y of [0.75, 1.7]) for (const s of [-1, 1]) bar([s * hx, y, z], [s * 0.6, y, z], 0.04);
      bar([-hx, H, z], [hx, H, z], 0.06);
    }
    yield;
    St(b, () => {
      for (const s of [-1, 1]) {
        for (let i = 0; i < 2; i++)
          b.box(0.16, 0.34, hz * 2, pick(b, ['#b0604a', '#a8563f']), s * hx, 0.17 + i * 0.35, 0);
        for (const z of [-hz, hz]) b.box(hx - 0.6, 0.7, 0.16, '#b0604a', (s * (hx + 0.6)) / 2, 0.36, z);
      }
      if (!b.far)
        ink(b, 0, () => {
          for (const s of [-1, 1])
            for (let j = 0; j < 4; j++)
              for (let k = 0; k < 14; k++)
                b.box(
                  0.02,
                  0.14,
                  0.38,
                  pick(b, ['#c0725a', '#9c4f3a', '#d08a70']),
                  s * (hx + 0.085),
                  0.1 + j * 0.175,
                  -hz + 0.25 + k * 0.44 + (j % 2) * 0.16
                );
        });
    });
    yield;
    // panes: most are whole, some are boards, some are only air, and you see the beds through them
    const pane = (p, q, r, s) => {
      const t = b.R();
      if (t < 0.3) return;
      const col = t < 0.4 ? pick(b, ['#b98a5c', '#a9774a', '#d0825a']) : pick(b, g),
        m = [0, 1, 2].map(i => (p[i] + q[i] + r[i] + s[i]) / 4),
        f = v => v.map((w, i) => m[i] + (w - m[i]) * 0.94);
      made(b, t < 0.4 ? MT.WOOD : 1.1, () => {
        quad(b, f(p), f(q), f(r), f(s), col, { glow: t < 0.4 ? 0 : 0.28, vary: 0.05 });
        quad(b, f(s), f(r), f(q), f(p), col, { glow: t < 0.4 ? 0 : 0.28, vary: 0.05 });
      });
    };
    for (const s of [-1, 1])
      for (let i = 0; i < 5; i++) {
        const z0 = -hz + (i * hz * 2) / 5,
          z1 = z0 + (hz * 2) / 5;
        for (const [y0, y1] of [
          [0.75, 1.7],
          [1.7, H]
        ])
          pane([s * hx, y0, z0], [s * hx, y0, z1], [s * hx, y1, z1], [s * hx, y1, z0]);
        for (const [t0, t1] of [
          [0, 0.5],
          [0.5, 1]
        ]) {
          const P0 = (t, z) => [s * hx * (1 - t), H + (T - H) * t, z];
          pane(P0(t0, z0), P0(t0, z1), P0(t1, z1), P0(t1, z0));
        }
      }
    for (const z of [-hz, hz])
      for (const s of [-1, 1])
        for (const [y0, y1] of [
          [0.75, 1.7],
          [1.7, H]
        ])
          pane([s * hx, y0, z], [s * 0.6, y0, z], [s * 0.6, y1, z], [s * hx, y1, z]);
    for (const [q, z, a] of [
      [-0.58, hz + 0.03, -1.9],
      [0.58, -hz - 0.03, Math.PI - 1.9]
    ])
      on(b, [q, 0, z], [0, a, 0], () => {
        W(b, () => {
          for (const x of [0.04, 1.08]) b.box(0.09, 2.3, 0.06, '#c0885c', x, 1.15, 0);
          for (const y of [0.1, 0.9, 1.6, 2.25]) b.box(1.1, 0.09, 0.06, '#c0885c', 0.56, y, 0);
        });
        GL(b, () => b.box(0.95, 0.62, 0.02, '#bcd9c4', 0.56, 1.93, 0, [0, 0, 0], { glow: 0.3 }));
      });
    for (const s of [-1, 1]) {
      W(b, () => {
        slab(b, s * 1.6 - 0.45, s * 1.6 + 0.45, 0.5, 0.78, -2.8, 2.4, '#8a5c40');
        for (const z of [-2.6, -0.2, 2.2])
          for (const q of [-0.35, 0.35]) b.box(0.1, 0.5, 0.1, '#6f4a34', s * 1.6 + q, 0.25, z);
      });
      made(b, MT.BARK, () => slab(b, s * 1.6 - 0.4, s * 1.6 + 0.4, 0.74, 0.8, -2.75, 2.35, '#3f2d22'));
      for (let i = 0; i < 6; i++) {
        const z = -2.4 + i * 0.85;
        if ((i + (s > 0 ? 1 : 0)) % 3 === 0) frondFern(b, s * 1.6, 0.8, z, 9, 0.75, '#5f8a42', '#86a952');
        else
          leafCloud(
            b,
            26,
            0.2,
            pick(b, ['#6f9a48', '#86a952', '#5d8a45']),
            () => [
              [s * 1.6 + rr(b, -0.35, 0.35), 0.8 + rr(b, 0.05, 0.8), z + rr(b, -0.3, 0.3)],
              [rr(b, -1, 1), rr(b, 0, 1), rr(b, -1, 1)]
            ],
            { sway: 0.03 }
          );
        if (i % 2)
          for (let k = 0; k < 4; k++)
            made(b, 1.05, () =>
              b.blob(
                0.07,
                pick(b, ['#d9402c', '#e0702c', '#e0b03a']),
                s * 1.6 + rr(b, -0.35, 0.35) - s * 0.2,
                1 + rr(b, 0, 0.5),
                z + rr(b, -0.3, 0.3),
                [1, 1, 1],
                { rough: 0, glow: 0.05 }
              )
            );
      }
      b.solid(0.9, 0.9, 5.2, s * 1.6, -1, -0.2);
      b.solid(0.14, H, hz * 2, s * hx, -1, 0);
      for (const z of [-hz, hz]) b.solid(hx - 0.6, H, 0.14, (s * (hx + 0.6)) / 2, -1, z);
    }
    yield;
    for (const z of [-1.5, 1.2]) {
      made(b, MT.PLAIN, () => b.beam([0, T - 0.05, z], [0, 3.2, z], 0.01, '#2f2a26'));
      M(b, () => b.cyl(0.06, 0.24, 0.16, '#4f6f5a', 0, 3.2, z, [0, 0, 0], { seg: 16 }));
      made(b, 1, () => b.blob(0.1, '#ffd0e0', 0, 3.1, z, [1, 1, 1], { glow: 5, vary: 0 }));
    }
    yield;
    drum(b, 0.36, 1.05, 2.85, 0, 2.2, '#b8502f');
    b.post(0.4, 1.05, 2.85, 2.2);
    tiresUp(b, 3, 1, 2, 0.45);
    b.post(0.48, 0.6, 3, 1);
    pots(b, -2.75, 2.9, 1, 1.1);
    pots(b, -2.9, 2.3, 0, 0.9);
    weedy(b, hx, hz, 8, 0.5, 1, -1);
  },
  // ---- the camper with a roof that drinks the sun
  'camper-solar': b => {
    const c = '#e9dcc0',
      w = 1.28,
      warp = (x, y) => 1 - 0.05 * Math.max(0, (y - 2.2) / 0.9) ** 2 - (x > 2.4 ? 0.12 * ((x - 2.4) / 1.1) ** 2 : 0),
      well = x =>
        [...Array(9)].map((_, i) => [
          x + 0.56 * Math.cos((i * Math.PI) / 8),
          Math.max(0.48, 0.44 + 0.56 * Math.sin((i * Math.PI) / 8))
        ]);
    P(b, () => {
      shell(
        b,
        [
          [3.4, 0.5],
          ...well(2.35),
          ...well(-2.05),
          [-3.4, 0.5],
          [-3.45, 2.85],
          [-3.3, 3.02],
          [2.35, 3.02],
          [2.6, 2.9],
          [2.55, 2.35],
          [1.85, 2.2],
          [2.55, 1.42],
          [3.3, 1.2],
          [3.48, 1.0],
          [3.5, 0.6]
        ],
        -w,
        w,
        c,
        warp
      );
      for (const q of [-1, 1])
        on(b, [0, 0, q * (w + 0.004)], q > 0 ? 0 : Math.PI, () => {
          for (const [y, h, k] of [
            [1.42, 0.14, '#c75f33'],
            [1.28, 0.1, '#8a5a3c'],
            [2.72, 0.07, '#c75f33']
          ])
            slab(b, q > 0 ? -3.38 : -1.5, q > 0 ? 1.5 : 3.38, y, y + h, 0, 0.012, k);
          if (!b.far) {
            for (let i = 0; i < 14; i++)
              blot(
                b,
                q * rr(b, -3.1, 1.7),
                rr(b, 0.62, 2.6),
                rr(b, 0.1, 0.35),
                rr(b, 0.06, 0.24),
                pick(b, ['#a8876a', '#c9b08a', RUST2, '#d6c6a4']),
                0.014
              );
            drips(b, q > 0 ? -3.3 : -2, q > 0 ? 2 : 3.3, 2.95, 0.7, 12, '#8a6a4c', 0.016);
          }
        });
    });
    GL(b, () => {
      const o = { glow: 0.1 };
      quad(b, [2.52, 1.48, -1.02], [2.52, 1.48, 1.02], [1.94, 2.16, 1.06], [1.94, 2.16, -1.06], '#4a5a5c', o);
      for (const q of [-1, 1]) {
        quad(
          b,
          [1.05, 1.46, q * 1.292],
          [2.35, 1.46, q * 1.28],
          [1.86, 2.12, q * 1.285],
          [1.05, 2.12, q * 1.292],
          '#4a5a5c',
          o
        );
        b.box(1.15, 0.62, 0.02, '#ffce80', -2.1, 2.12, q * 1.295, [0, 0, 0], { glow: 0.9, vary: 0.02 });
      }
    });
    M(b, () => {
      for (const q of [-1, 1]) {
        b.box(1.25, 0.05, 0.05, '#5b5148', -2.1, 2.45, q * 1.3);
        b.box(1.25, 0.05, 0.05, '#5b5148', -2.1, 1.79, q * 1.3);
        b.box(0.05, 0.7, 0.05, '#5b5148', -2.1, 2.12, q * 1.305);
        b.beam([2.2, 1.5, q * 1.26], [2.35, 1.72, q * 1.5], 0.02, DARK);
        b.box(0.1, 0.34, 0.2, '#3a332f', 2.38, 1.7, q * 1.55);
      }
      b.box(0.16, 0.24, 2.5, '#8d867c', 3.55, 0.62, 0);
      b.box(0.12, 0.2, 2.5, '#8d867c', -3.5, 0.62, 0);
      b.box(0.06, 0.2, 1.3, '#2f2a27', 3.46, 0.98, 0);
      b.box(0.04, 0.12, 0.42, '#ead9b0', 3.64, 0.62, 0);
    });
    made(b, 1, () => {
      for (const q of [-1, 1]) {
        b.box(0.06, 0.2, 0.3, '#ffe7b8', 3.47, 0.98, q * 0.86, [0, 0, 0], { glow: 0.8, vary: 0 });
        b.box(0.04, 0.3, 0.14, '#b8402c', -3.47, 1.1, q * 1.05, [0, 0, 0], { glow: 0.4 });
      }
    });
    // the side people see: a door, a green cloud, and what everybody had to add
    on(b, [0, 0, w + 0.012], 0, () => {
      slab(b, -0.55, 0.22, 0.55, 2.5, 0, 0.03, '#d8c8a6');
      GL(b, () => b.box(0.36, 0.55, 0.02, '#ffce80', -0.16, 2.05, 0.035, [0, 0, 0], { glow: 0.9 }));
      M(b, () => {
        b.box(0.05, 0.12, 0.04, '#5b5148', 0.12, 1.5, 0.045);
        b.box(0.8, 0.05, 0.36, '#6d655d', -0.16, 0.42, 0.18);
      });
      P(b, () => {
        ink(b, 0, () => {
          for (const [x, y, r] of [
            [-1.5, 1.75, 0.36],
            [-1.05, 1.9, 0.3],
            [-1.85, 1.6, 0.28],
            [-1.2, 1.55, 0.34]
          ])
            b.cyl(r + 0.04, r + 0.04, 0.01, '#223a1f', x, y, 0.016, [Math.PI / 2, 0, 0], { seg: 20 });
          for (const [x, y, r] of [
            [-1.5, 1.75, 0.36],
            [-1.05, 1.9, 0.3],
            [-1.85, 1.6, 0.28],
            [-1.2, 1.55, 0.34]
          ])
            b.cyl(r, r, 0.01, '#6fae4c', x, y, 0.024, [Math.PI / 2, 0, 0], { seg: 20 });
        });
        drips(b, -1.7, -1, 1.3, 0.45, 4, '#6fae4c', 0.026);
        word(b, 'PANDA', 0.4, 2.42, 0.28, 0.026, '#2b211d', 0.014);
        word(b, 'HOME', 0.95, 0.95, 0.3, 0.028, '#2b211d', 0.014);
      });
      scrawl(b, -3.2, 1, 0.8, 0.3, '#4f8fa8', 0.016, 0.02);
      poster(b, -2.7, 1.55, 0.26, 0.34);
    });
    on(b, [-0.9, 3.05, 0], 0, () => {
      M(b, () => {
        b.box(2.9, 0.08, 1.75, '#b9b2a4', 0, 0.16, 0, [0.05, 0, 0]);
        for (const x of [-1.2, 1.2]) b.box(0.1, 0.16, 1.5, '#5b5148', x, 0.05, 0);
      });
      GL(b, () =>
        on(b, [0, 0.21, 0], [0.05, 0, 0], () => {
          b.box(2.76, 0.02, 1.62, '#2f4470', 0, 0, 0, [0, 0, 0], { glow: 0.06 });
          ink(b, 0, () => {
            for (let i = 1; i < 12; i++) b.box(0.014, 0.006, 1.62, '#8fa3c8', -1.38 + i * 0.23, 0.013, 0);
            for (let i = 1; i < 7; i++) b.box(2.76, 0.006, 0.014, '#8fa3c8', 0, 0.013, -0.81 + i * 0.23);
          });
        })
      );
    });
    for (const [x, z] of [
      [1.6, 0.5],
      [-2.9, -0.6],
      [1, -0.7],
      [-2.8, 0.7]
    ])
      tuftOf(b, x, 3.0, z, 10, 0.3);
    moss(b, 1.9, 3.02, -0.3, 0.4, 0.5, 0.2);
    for (const q of [-1, 1]) for (const x of [2.35, -2.05]) wheel(b, x, 0.43, q * 1.06, 0.43, { out: q });
    // an awning on the door side, two cushions, a wind wheel
    const f = (u, v) => [-2.6 + 3.1 * u, 2.75 - 0.5 * v - 0.12 * Math.sin(u * Math.PI) * v, w + 1.55 * v];
    cloth(b, f, 14, 7, u => (Math.floor(u * 7) % 2 ? '#f0e2c2' : '#3f8f88'), { th: 0.012, sway: 0.02 });
    W(b, () => {
      for (const x of [-2.55, 0.45]) b.beam([x, 0, w + 1.5], [x, 2.28, w + 1.5], 0.035, '#8a6a4c');
    });
    for (const x of [-2.55, 0.45]) b.post(0.07, 2.2, x, w + 1.5);
    b.solid(6.9, 3.02, w * 2);
    weeds(b, 3.2, w, 8);
  },
  'a-frame': b => {
    const hz = 2.1,
      hx = 1.95,
      T = 4.6;
    W(b, () => {
      slab(b, -hx - 0.1, hx + 0.1, 0.1, 0.3, -hz, hz + 0.9, '#8a5c40');
      for (const x of [-1.7, 1.7]) for (const z of [-1.9, 0.2, 2.7]) b.box(0.24, 0.5, 0.24, STILT, x, 0.05, z);
    });
    for (const s of [-1, 1]) {
      const L = Math.hypot(hx + 0.25, T - 0.2),
        a = Math.atan2(hx + 0.25, T - 0.2);
      W(b, () => {
        for (let j = 0; j < 13; j++)
          for (let i = 0; i < 8; i++) {
            const t = (j + 0.5) / 13;
            if (b.far && i) continue;
            b.box(
              0.1,
              (L / 13) * 1.18,
              b.far ? hz * 2 + 0.6 : (hz * 2 + 0.6) / 8 - 0.02,
              pick(b, ['#5f7a5c', '#54704f', '#6d8666', '#7a5b40']),
              s * ((hx + 0.25) * (1 - t) + 0.06),
              0.25 + (T - 0.2) * t,
              b.far ? 0 : -hz - 0.3 + ((i + 0.5) * (hz * 2 + 0.6)) / 8,
              [0, 0, s * (a + 0.04)],
              { vary: 0.1 }
            );
          }
        for (const z of [-hz - 0.3, hz + 0.3])
          board(b, [s * (hx + 0.35), 0.15, z], [-s * 0.15, T + 0.35, z], 0.2, 0.1, '#a9683f');
      });
    }
    const tri = z => [
      [-hx + 0.05, 0.3],
      [hx - 0.05, 0.3],
      [0, T - 0.1]
    ];
    W(b, () => {
      plate(b, tri(), -hz, -hz + 0.1, '#a9774a');
      plate(b, tri(), hz - 0.1, hz, '#b98a58', {
        holes: [
          [
            [-0.45, 0.3],
            [0.45, 0.3],
            [0.45, 2.2],
            [-0.45, 2.2]
          ],
          [
            [-0.62, 2.45],
            [0.62, 2.45],
            [0.02, 3.9],
            [-0.02, 3.9]
          ]
        ]
      });
    });
    GL(b, () =>
      raw(b, [-0.62, 2.45, hz - 0.05, 0.62, 2.45, hz - 0.05, 0, 3.9, hz - 0.05], '#ffce80', { glow: 1.1, vary: 0 })
    );
    W(b, () => {
      b.box(0.05, 1.4, 0.06, '#7c4a38', 0, 3.1, hz - 0.03);
      b.box(0.9, 0.05, 0.06, '#7c4a38', 0, 2.95, hz - 0.03);
      for (const q of [-1, 1]) b.box(0.08, 1.95, 0.14, '#7c4a38', q * 0.49, 1.27, hz - 0.03);
    });
    bed(b, -0.75, 0.3, -0.7, 0, '#f2e6cc', ['#3f6f5a', '#d9642e']);
    C(b, () => b.cyl(0.6, 0.6, 0.02, '#c8503a', 0.5, 0.315, 0.7, [0, 0, 0], { seg: 22 }));
    made(b, 1, () => b.blob(0.11, '#ffd58a', 0, 2.3, 0, [1, 1.2, 1], { glow: 5, vary: 0 }));
    foxFace(b, 0, 4.15, 0.6, hz + 0.32);
    stormLamp(b, 0.72, 1.7, hz + 0.05, 0.8, 1.7);
    stumpSeat(b, 1.35, hz + 0.5, 0.28, 0.5, 0.3);
    pots(b, -1.4, hz + 0.45, 1, 1, 0.3);
    b.solid(hx * 2 + 0.2, 0.3, hz * 2 + 0.9, 0, -1, 0.45);
    for (const s of [-1, 1]) {
      b.solid(0.5, 1.6, hz * 2, s * (hx - 0.1), 0.3, 0);
      b.solid(1.35, 2.6, 0.14, s * 1.15, 0.3, hz - 0.05);
    }
    b.solid(hx * 2, 3, 0.14, 0, 0.3, -hz + 0.05);
  },
  // ---- cars
  'pickup-red': b => {
    pickup(b, '#b98f88');
    crateBox(b, 0.55, -1.9, 0.66, 0.4, 0.3);
    tiresUp(b, -1.1, -0.35, 0, 0.4);
  },
  'truck-flames-b': b => {
    car(b, {
      L: 2.6,
      W: 1.04,
      col: '#8d4a40',
      two: '#8d4a40',
      roof: '#c9b8a4',
      belt: 1.14,
      hood: 1.1,
      trunk: 1.14,
      H: 1.84,
      cab: [-0.35, 1.0, -0.28, 0.6],
      posts: [],
      ax: [-1.65, 1.68],
      R: 0.44,
      sill: 0.38,
      glass: 0.8,
      rust: 11,
      round: 1,
      grille: 1.1,
      rim: '#8d3b33',
      wheels: [1, 1, 1, 1],
      seams: [-0.25, 0.9],
      grips: [-0.05],
      chrome: '#b0a590',
      rustC: ['#c9b8a4', RUST, '#b9a590'],
      tail: [
        [-2.5, 0.64],
        [-2.58, 0.64],
        [-2.6, 0.6],
        [-2.52, 0.44]
      ],
      scuttle: [],
      more: ({ W: w, hood }) => {
        P(b, () => {
          b.blob(0.36, '#8d4a40', 1.72, hood - 0.04, 0, [2.3, 0.42, 1.35], { rough: 0 });
          for (const q of [-1, 1]) {
            b.blob(0.42, '#9a5448', 1.7, 0.78, q * 0.94, [1.5, 0.85, 0.42], { rough: 0 });
            b.add(
              new THREE.TorusGeometry(0.5, 0.11, 7, 18, Math.PI),
              '#9a5448',
              [-1.65, 0.5, q * 1.02],
              [0, 0, 0],
              [1.1, 0.95, 1.1]
            );
            slab(b, -2.58, -0.32, 0.64, 1.2, q > 0 ? w - 0.16 : -w + 0.06, q > 0 ? w - 0.06 : -w + 0.16, '#8d4a40');
            b.box(1.1, 0.06, 0.3, '#5d332c', 0.1, 0.42, q * 1.08);
          }
          slab(b, -2.6, -2.5, 0.64, 1.2, -w + 0.06, w - 0.06, '#8d4a40');
          slab(b, -0.42, -0.32, 0.62, 1.2, -w, w, '#8d4a40');
        });
        W(b, () => {
          for (let i = 0; i < 8; i++) b.box(2.05, 0.04, 0.21, pick(b, OLDWOOD), -1.46, 0.66, (i / 7 - 0.5) * 1.58);
        });
        // flames licking back from the nose, over the bonnet and the doors
        const fl = (s, c, z) =>
          plate(
            b,
            [
              [0, -0.34],
              [0.05, 0.34],
              [-0.3, 0.3],
              [-0.95, 0.42],
              [-0.55, 0.14],
              [-1.25, 0.1],
              [-0.6, -0.04],
              [-1.05, -0.22],
              [-0.35, -0.2]
            ].map(([x, y]) => [x * s, y * s]),
            z,
            z + 0.01,
            c
          );
        P(b, () => {
          on(b, [2.32, hood + 0.115, 0], [-Math.PI / 2, 0.09, 0], () => {
            fl(1.05, '#e0702c', 0.0);
            fl(0.7, '#f4b84a', 0.012);
          });
          for (const q of [-1, 1])
            on(b, [2.15, 0.94, q * (w + 0.115)], q > 0 ? 0 : Math.PI, () =>
              on(b, [0, 0, 0], 0, () => {
                b.m = b.m.clone().scale(new THREE.Vector3(q > 0 ? 1 : -1, 1, 1));
                if (q > 0) {
                  fl(0.62, '#e0702c', 0);
                  fl(0.4, '#f4b84a', 0.012);
                }
              })
            );
        });
        on(b, [0.3, 0, w + 0.006], 0, () => P(b, () => word(b, 'LATE', -0.32, 0.66, 0.3, 0.035, '#2b211d', 0.012)));
      }
    });
    tiresUp(b, -1.9, 0.35, 1, 0.42);
    weeds(b, 2.4, 1.05, 5);
  },
  'taxi-b': b => {
    car(b, {
      L: 2.55,
      W: 1.02,
      col: '#e0a53a',
      two: '#e0a53a',
      hood: 1.0,
      belt: 1.06,
      trunk: 1.06,
      H: 1.66,
      cab: [-1.6, 0.9, -1.15, 0.35],
      posts: [-0.35],
      R: 0.38,
      round: 1,
      glass: 1,
      rust: 7,
      rim: '#8d867c',
      chrome: '#b0a590',
      grille: 1.2,
      wheels: [1, 1, 1, 1],
      rustC: [RUST2, '#c98f2f', '#8a5a2c'],
      more: ({ H, top, W: w, hood }) => {
        P(b, () => {
          b.blob(0.33, '#e0a53a', 1.65, hood - 0.03, 0, [2.5, 0.34, 1.35], { rough: 0 });
          ink(b, 0, () => {
            for (const q of [-1, 1])
              for (let i = 0; i < 44; i++)
                for (const k of [0, 1])
                  b.box(
                    0.07,
                    0.055,
                    0.014,
                    (i + k) % 2 ? '#f6ecd4' : '#1f1b1a',
                    -1.55 + i * 0.07,
                    0.86 + k * 0.055,
                    q * (w + 0.002)
                  );
          });
        });
        rack(b, -1.0, 0.25, H + 0.03, top * 0.85);
        made(b, MT.METAL, () => {
          for (const z of [-0.66, 0.66]) b.beam([-1, H + 0.36, z], [0.25, H + 0.36, z], 0.02, '#8a5a3c');
          for (const x of [-1, 0.25]) {
            b.beam([x, H + 0.36, -0.66], [x, H + 0.36, 0.66], 0.02, '#8a5a3c');
            for (const z of [-0.66, 0, 0.66]) b.beam([x, H, z], [x, H + 0.36, z], 0.016, '#8a5a3c');
          }
        });
        drum(b, 0.17, 0.5, -0.7, H + 0.1, 0.25, '#6f5a4c', [0, 0, 0]);
        tiresUp(b, -0.15, -0.3, 0, 0.3);
        crateBox(b, 0.36, -0.25, H + 0.09, -0.3, 0.3);
        made(b, MT.CLOTH, () => b.cyl(0.14, 0.14, 1, '#3f8f88', -0.4, H + 0.24, 0.5, [0, 0, Math.PI / 2], { seg: 14 }));
        made(b, 1, () => b.box(0.16, 0.17, 0.5, '#ffe2a8', 0.45, H + 0.1, 0, [0, 0, 0], { glow: 1.4, vary: 0 }));
        on(b, [0.535, H + 0.04, 0], Math.PI / 2, () =>
          P(b, () => word(b, 'TAXI', -0.2, 0, 0.11, 0.013, '#1f1b1a', 0.006))
        );
      }
    });
    weeds(b, 2.3, 1, 5);
  },
  // ---- places to sleep
  tent: b => {
    const hx = 1.35,
      hz = 1.75,
      T = 1.95,
      f = s => (u, v) => {
        const z = -hz + 2 * hz * u,
          sag = 0.1 * Math.sin(u * Math.PI);
        return [s * (hx * v + 0.02 - 0.09 * Math.sin(v * Math.PI)), (T - sag) * (1 - v) + 0.04, z];
      };
    for (const s of [-1, 1])
      cloth(b, f(s), 14, 9, (u, v) => (v > 0.9 ? '#b0522a' : '#dd7a3e'), { th: 0.012, sway: 0.006, under: '#b5622f' });
    cloth(
      b,
      (u, v) => {
        const x = (u * 2 - 1) * hx * v;
        return [x, T * (1 - v) + 0.03, -hz + 0.03];
      },
      8,
      8,
      '#cf6d36',
      { th: 0.01 }
    );
    for (const s of [-1, 1])
      cloth(
        b,
        (u, v) => {
          const k = 0.35 + 0.65 * u;
          return [s * (hx * v * k + 0.03), (T - 0.03) * (1 - v) + 0.03, hz + 0.28 * (1 - u) * v];
        },
        6,
        8,
        '#e58a4c',
        { th: 0.01, sway: 0.02 }
      );
    W(b, () => {
      for (const z of [-hz, hz]) b.beam([0, 0, z], [0, T + 0.16, z], 0.028, '#5b4338');
    });
    for (const z of [-1, 1]) {
      rope(b, [0, T + 0.06, z * hz], [0, 0.05, z * (hz + 1)], 0.03, 0.011);
      for (const s of [-1, 1]) {
        rope(b, [s * hx, 0.1, z * hz], [s * (hx + 0.4), 0.02, z * (hz + 0.3)], 0, 0.01);
        W(b, () =>
          b.beam([s * (hx + 0.42), -0.05, z * (hz + 0.32)], [s * (hx + 0.34), 0.16, z * (hz + 0.28)], 0.018, '#8a6a4c')
        );
      }
    }
    C(b, () => {
      b.box(2.2, 0.03, 3.3, '#5b4a3a', 0, 0.03, 0);
      b.blob(0.42, '#3f6f8a', -0.42, 0.13, -0.15, [0.85, 0.34, 1.9], { rough: 0.05 });
      b.blob(0.24, '#f0e6d0', -0.42, 0.2, -1.05, [1.3, 0.45, 0.8], { rough: 0 });
      b.blob(0.3, '#8a4a6a', 0.55, 0.12, -0.6, [0.8, 0.42, 1.2], { rough: 0.1 });
    });
    stormLamp(b, 0.5, 0.06, 0.5, 0.75, 1.9);
    for (const s of [-1, 1]) b.solid(0.5, 0.9, 3.4, s * 1.1, -1, 0);
    b.solid(1.6, 1.3, 0.12, 0, -1, -hz);
  },
  'tarp-tent': b => {
    const f = (u, v) => {
      const x = -1.7 + 3.4 * u,
        z = -1.5 + 3 * v,
        r = Math.abs(u * 2 - 1);
      return [x, 0.3 + 2.0 * (1 - Math.abs(v - 0.55) * 1.55) - 0.16 * Math.cos(r * 1.57) + 0.02 * Math.sin(u * 17), z];
    };
    cloth(b, f, 18, 18, (u, v) => (v > 0.9 || v < 0.06 ? '#2f5f6a' : '#4f8fa0'), {
      th: 0.013,
      sway: 0.015,
      under: '#39707c'
    });
    patch(b, f, 0.2, 0.38, 0.62, 0.8, '#e0a53a', -1);
    patch(b, f, 0.66, 0.8, 0.24, 0.4, '#c8503a', -1);
    W(b, () => {
      for (const x of [-1.72, 1.72]) {
        b.beam([x, 0, 0.15], [x, 2.5, 0.15], 0.05, '#7c5a42');
        b.post(0.08, 2.3, x, 0.15);
      }
      b.beam([-1.75, 2.4, 0.15], [1.75, 2.4, 0.15], 0.035, '#8a6a4c');
    });
    for (const x of [-1.7, 1.7])
      for (const z of [-1, 1]) {
        rope(b, [x, z > 0 ? 0.72 : 0.62, z * 1.48], [x * 1.1, 0.03, z * 2], 0, 0.01);
        W(b, () => b.beam([x * 1.11, -0.05, z * 2.03], [x * 1.08, 0.2, z * 1.96], 0.02, '#8a6a4c'));
      }
    W(b, () => pallet(b, 0.0, 1.6));
    C(b, () => {
      b.box(1.9, 0.16, 1.1, '#c9b58c', 0, 0.3, 0);
      b.blob(0.5, '#a8503a', 0.25, 0.42, 0, [1.3, 0.28, 1], { rough: 0.05 });
      b.blob(0.26, '#f0e6d0', -0.7, 0.44, 0, [0.8, 0.5, 1.4], { rough: 0 });
    });
    for (let i = 0; i < 10; i++)
      made(b, 1, () =>
        b.blob(
          0.045,
          pick(b, ['#ffd58a', '#ff9a8a', '#a8e0c0']),
          -1.6 + i * 0.355,
          2.28 - 0.1 * Math.sin((i / 9) * Math.PI),
          0.15,
          [1, 1.3, 1],
          { glow: 6, vary: 0 }
        )
      );
    stormLamp(b, 1.2, 0.02, 0.95, 0.85, 1.9);
    crateBox(b, 0.5, -1.25, 0, 0.9, 0.3);
    b.post(0.3, 0.5, -1.25, 0.9);
    beds(b, 1.9, 1.7, 6);
  },
  // ---- the lookout
  'watch-tower': b => {
    const h = 1.5,
      D = 5,
      c = '#8a5c40';
    made(b, MT.BARK, () => {
      for (const x of [-1, 1])
        for (const z of [-1, 1])
          b.beam([x * 1.75, -0.1, z * 1.75], [x * 1.4, D + 2.5, z * 1.4], 0.15, pick(b, BARK), { seg: 10 });
    });
    W(b, () => {
      for (const y of [1.6, 3.4])
        for (const [a, x, z] of sides4(1.66 - y * 0.03, 1.66 - y * 0.03))
          face(b, a, x, z, () => b.box(3.2, 0.14, 0.1, c, 0, y + (a ? 0.14 : 0), 0));
      for (const [a, x, z] of sides4(1.6, 1.6).slice(2))
        face(b, a, x, z, () => {
          board(b, [-1.5, 0.3, 0], [1.5, 1.6, 0], 0.12, 0.07, c);
          board(b, [1.5, 1.8, 0], [-1.5, 3.4, 0], 0.12, 0.07, c);
        });
      for (let i = 0; i < 10; i++)
        b.box(0.34, 0.1, h * 2 + 0.3, pick(b, PLANK), -h + 0.03 + i * 0.33, D - 0.05, 0, [0, 0, 0], { vary: 0.07 });
    });
    // stairs round two sides
    stairs(b, -1.75, 1.75, 0, 2.5, 2.3, 0.9);
    W(b, () => {
      slab(b, 1.75, 2.8, 2.4, 2.5, 1.8, 2.8, '#a9774a');
      b.box(0.16, 2.45, 0.16, c, 2.7, 1.2, 2.7);
      b.box(0.16, 2.45, 0.16, c, 1.85, 1.2, 2.7);
    });
    on(b, [2.3, 0, 0], Math.PI / 2, () => stairs(b, -1.8, 1.1, 2.5, D, 0, 0.9));
    W(b, () => {
      slab(b, 1.6, 2.8, D - 0.1, D, -1.75, -1.05, '#a9774a');
      b.box(0.14, D, 0.14, c, 2.7, D / 2, -1.68);
    });
    const bar = (x0, z0, x1, z1, y = D) =>
      W(b, () => {
        const n = Math.max(1, Math.round(Math.hypot(x1 - x0, z1 - z0) / 0.7));
        for (let i = 0; i <= n; i++)
          b.beam(
            [x0 + ((x1 - x0) * i) / n, y, z0 + ((z1 - z0) * i) / n],
            [x0 + ((x1 - x0) * i) / n, y + 0.95, z0 + ((z1 - z0) * i) / n],
            0.045,
            c,
            { seg: 7 }
          );
        for (const k of [0.5, 0.92]) b.beam([x0, y + k, z0], [x1, y + k, z1], 0.05, '#a9774a', { seg: 7 });
        b.rail([x0, y, z0], [x1, y, z1], 0.95);
      });
    bar(-1.6, 1.6, 1.6, 1.6);
    bar(-1.6, -1.6, -1.6, 1.6);
    bar(-1.6, -1.6, 1.6, -1.7);
    bar(1.62, -0.95, 1.62, 1.6);
    bar(2.78, -1.7, 2.78, -1.1);
    bar(1.6, -1.74, 2.78, -1.74);
    bar(1.75, 2.78, 2.78, 2.78, 2.5);
    bar(2.78, 2.78, 2.78, 1.85, 2.5);
    for (const s of [-1, 1])
      pitch(b, -2.1, 2.1, D + 2.35, s * 2.1, D + 3.5, 0, ['#8d5a40', '#7c6a5a', '#a06a48'], {
        mt: MT.METAL,
        sheet: 0.8
      });
    W(b, () => b.beam([-2.1, D + 3.52, 0], [2.1, D + 3.52, 0], 0.07, c));
    M(b, () => {
      b.cyl(0.05, 0.09, 1.1, '#5b5148', -0.5, D + 0.55, -0.9, [0, 0, 0], { seg: 9 });
      b.cyl(0.13, 0.17, 0.75, '#c8923c', -0.5, D + 1.25, -0.95, [Math.PI / 2 - 0.15, 0, 0], { seg: 14 });
      b.cyl(0.19, 0.19, 0.1, '#8a5c2c', -0.5, D + 1.3, -1.33, [Math.PI / 2 - 0.15, 0, 0], { seg: 14 });
    });
    stormLamp(b, 0.9, D + 1.9, 0.9, 1, 1.9);
    C(b, () => b.blob(0.34, '#3f8f88', 0.8, D + 0.12, -0.9, [1.2, 0.5, 1], { rough: 0.05 }));
    P(b, () =>
      face(b, 0, 0, 1.66, () => {
        b.box(2.4, 0.62, 0.06, '#a9774a', 0, D + 0.55, 0.08);
        word(b, 'NOPE', -0.78, D + 0.35, 0.42, 0.045, '#fff0d0', 0.12);
      })
    );
    for (const x of [-1, 1]) for (const z of [-1, 1]) b.post(0.2, D - 0.2, x * 1.66, z * 1.66);
    b.solid(3.4, 1.9, 0.8, 0.2, -1, 2.3, 1);
    b.solid(0.8, D - 0.2, 2.8, 2.3, 0, 0.3, 1);
  },
  'tire-swing': b => {
    made(b, MT.BARK, () => {
      b.tube(
        [
          [-1.2, -0.2, 0],
          [-1.16, 1.4, 0.03],
          [-1.22, 3, 0],
          [-1.1, 4.5, 0.05],
          [-1.2, 5.9, 0]
        ],
        0.42,
        0.26,
        '#9a6c44'
      );
      b.tube(
        [
          [-1.15, 4.15, 0],
          [-0.4, 4.5, 0.02],
          [0.5, 4.62, 0],
          [1.3, 4.9, -0.1],
          [1.9, 4.85, -0.2]
        ],
        0.2,
        0.06,
        '#8f633e'
      );
      b.tube(
        [
          [1.25, 4.9, -0.1],
          [1.6, 5.3, 0],
          [2, 5.45, 0.1]
        ],
        0.06,
        0.02,
        '#8f633e'
      );
      b.tube(
        [
          [-1.2, 5.3, 0],
          [-1.7, 6.1, 0.3],
          [-2, 6.9, 0.3]
        ],
        0.16,
        0.05,
        '#8f633e'
      );
      b.tube(
        [
          [-1.2, 5.6, 0],
          [-0.8, 6.5, -0.3],
          [-0.5, 7.2, -0.4]
        ],
        0.16,
        0.05,
        '#8f633e'
      );
      for (let i = 0; i < 6; i++) {
        const a = (i * TAU) / 6 + 0.3;
        b.tube(
          [
            [-1.2 + Math.cos(a) * 0.25, 0.55, Math.sin(a) * 0.25],
            [-1.2 + Math.cos(a) * 0.6, 0.16, Math.sin(a) * 0.6],
            [-1.2 + Math.cos(a) * 1, -0.06, Math.sin(a) * 1]
          ],
          0.17,
          0.06,
          '#8a5f3c'
        );
      }
    });
    wrap(b, 0.75, 4.67, 0, 0.17, 4);
    leafCloud(
      b,
      110,
      0.34,
      '#7d9148',
      () => {
        const q = b.R();
        const p = q < 0.4 ? [-1.9, 6.9, 0.3] : q < 0.75 ? [-0.5, 7.2, -0.4] : [1.8, 5.2, 0];
        return [
          [p[0] + rr(b, -0.9, 0.9), p[1] + rr(b, -0.5, 0.7), p[2] + rr(b, -0.9, 0.9)],
          [rr(b, -1, 1), rr(b, 0, 1), rr(b, -1, 1)]
        ];
      },
      { sway: 0.08 }
    );
    moss(b, -1.1, 0.1, 0.5, 0.5, 0.3, 0.2);
    b.post(0.42, 6, -1.2, 0);
    beds(b, 1, 0.6, 4);
  },
  'picnic-a': b => {
    picnic(b);
    sauce(b, 0.3, 0.8, 0.1, '#c8402c');
    P(b, () => {
      b.cyl(0.14, 0.14, 0.02, '#f0e6d0', -0.4, 0.82, -0.1, [0, 0, 0], { seg: 18 });
      b.cyl(0.05, 0.045, 0.14, '#3f8f88', 0.7, 0.88, -0.2, [0, 0, 0], { seg: 12 });
    });
    made(b, 1.05, () => b.blob(0.07, '#d9a050', -0.4, 0.86, -0.1, [1.6, 0.8, 1], { rough: 0.1 }));
  },
  outhouse: b => {
    const h = 0.8,
      H = 2.25,
      c = ['#a8906a', '#97805c', '#b59d76'];
    for (const [i, [a, x, z]] of sides4(h, h).entries())
      face(b, a, x, z, () => {
        planksWall(b, -h, h, 0, i === 0 ? 2.3 : i === 2 ? 2.05 : 2.15, i ? OLDWOOD : c, { w: 0.2 });
        if (!b.far)
          ink(b, 0, () => {
            for (let k = 0; k < 8; k++)
              b.box(0.012, rr(b, 0.3, 0.9), 0.01, '#4b3a28', rr(b, -h, h), rr(b, 0.4, 1.8), 0.036);
          });
        if (!i) {
          W(b, () => {
            slab(b, -0.56, 0.56, 0.1, 1.86, 0.03, 0.08, '#c9ac7c');
            for (const x of [-0.28, 0, 0.28]) b.box(0.014, 1.72, 0.01, '#5b4630', x, 0.98, 0.084);
          });
          ink(b, 0, () => b.box(1.1, 0.2, 0.02, '#1f1914', 0, 2.0, 0.035));
          P(b, () => {
            const s = 0.15;
            plate(
              b,
              Array.from({ length: 22 }, (_, k) => {
                const t = (k / 22) * TAU;
                return [
                  s * 0.068 * 16 * Math.sin(t) ** 3,
                  1.35 + s * 0.068 * (13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t))
                ];
              }),
              0.082,
              0.096,
              '#1f1914'
            );
          });
          M(b, () => {
            b.tube(
              [
                [0.42, 0.85, 0.1],
                [0.42, 0.9, 0.17],
                [0.42, 1.08, 0.17],
                [0.42, 1.13, 0.1]
              ],
              0.016,
              0.016,
              '#3a302a'
            );
            for (const y of [0.5, 1.5]) b.box(0.07, 0.18, 0.04, '#4a3a32', -0.57, y, 0.09);
          });
        }
        if (i === 3) {
          poster(b, 0.1, 1.55, 0.3, 0.36);
          b.box(0.32, 0.4, 0.014, '#efe0c0', 0.3, 1.2, 0.04, [0, 0, 0.06]);
        }
      });
    W(b, () => {
      for (const x of [-h, h]) for (const z of [-h, h]) b.box(0.12, H, 0.12, '#7c6446', x, H / 2, z);
      for (let i = 0; i < 9; i++)
        b.box(
          0.24,
          0.06,
          2.1,
          pick(b, ['#a8906a', '#8d7352', '#b59d76']),
          -0.96 + i * 0.24,
          2.36 + (i % 2) * 0.02,
          0.05,
          [-0.13, 0, 0],
          { vary: 0.1 }
        );
      b.box(1.2, 0.14, 0.45, '#a8765a', 0, 0.08, 1.05);
    });
    b.solid(1.7, 2.45, 1.7);
    tuftOf(b, 0.95, 0, 0.5, 14, 0.6);
    tuftOf(b, -0.95, 0, -0.5, 12, 0.5);
    leafCloud(
      b,
      30,
      0.2,
      '#7d9148',
      () => [
        [0.95 + rr(b, -0.1, 0.2), rr(b, 0.1, 0.9), rr(b, -0.3, 0.4)],
        [1, rr(b, 0, 1), rr(b, -1, 1)]
      ],
      { sway: 0.05 }
    );
  },
  couch: b => {
    const c = '#7f8a4c',
      d = '#6d783f';
    C(b, () => {
      b.box(2.1, 0.34, 0.9, d, 0, 0.3, 0);
      for (const q of [-1, 1]) {
        b.blob(0.5, c, q * 0.46, 0.52, 0.08, [0.92, 0.3, 0.84], { rough: 0.02 });
        b.blob(0.5, c, q * 0.46, 0.86, -0.3, [0.92, 0.72, 0.36], { rough: 0.02 });
        b.blob(0.3, d, q * 1.08, 0.5, 0.02, [0.62, 1.1, 1.5], { rough: 0.02 });
        b.cyl(0.17, 0.17, 0.9, c, q * 1.08, 0.74, 0.03, [Math.PI / 2, 0, 0], { seg: 16 });
      }
      b.box(2.1, 0.75, 0.2, d, 0, 0.66, -0.42);
      cloth(
        b,
        (u, v) => [
          0.2 + 0.7 * u,
          1.18 - 0.02 * Math.sin(u * 9) - (v > 0.3 ? (v - 0.3) * 0.75 : 0),
          -0.52 + Math.min(v, 0.3) * 1.25 + Math.max(0, v - 0.3) * 0.16
        ],
        8,
        8,
        (u, v) => ((Math.floor(u * 4) + Math.floor(v * 4)) % 2 ? '#d9743f' : '#f0dcb4'),
        { th: 0.012 }
      );
    });
    ink(b, 0, () => {
      for (const q of [-1, 1])
        for (const y of [0.78, 0.98]) b.blob(0.025, '#4b5430', q * 0.46, y, -0.1, [1, 1, 0.5], {});
    });
    W(b, () => {
      for (const x of [-0.95, 0.95]) for (const z of [-0.35, 0.35]) b.box(0.1, 0.14, 0.1, '#4a3326', x, 0.07, z);
    });
    b.solid(2.5, 0.62, 0.95);
    b.solid(2.5, 1.1, 0.3, 0, 0, -0.42);
  },
  bench: b => {
    W(b, () => {
      for (let i = 0; i < 3; i++)
        b.box(2.2, 0.06, 0.16, pick(b, ['#b5683c', '#a85e36', '#c07444']), 0, 0.46, -0.16 + i * 0.18, [0, 0, 0], {
          vary: 0.06
        });
      for (const y of [0.76, 0.98])
        b.box(2.2, 0.17, 0.05, pick(b, ['#b5683c', '#c07444']), 0, y, -0.33 - (y - 0.7) * 0.2, [-0.18, 0, 0], {
          vary: 0.06
        });
      for (const x of [-0.85, 0.85]) {
        b.box(0.1, 0.46, 0.1, '#7c4630', x, 0.22, 0.18);
        board(b, [x, 0, -0.26], [x, 1.1, -0.42], 0.1, 0.09, '#7c4630');
        b.box(0.09, 0.08, 0.56, '#7c4630', x, 0.4, -0.02);
      }
    });
    b.solid(2.2, 0.48, 0.55);
    b.solid(2.2, 1.05, 0.12, 0, 0, -0.37);
  },
  stool: b => {
    W(b, () => {
      b.cyl(0.25, 0.25, 0.08, '#b8804a', 0, 0.68, 0, [0, 0, 0], { seg: 20 });
      for (let i = 0; i < 4; i++) {
        const a = (i * TAU) / 4 + 0.6;
        b.beam(
          [Math.cos(a) * 0.15, 0.66, Math.sin(a) * 0.15],
          [Math.cos(a) * 0.25, 0, Math.sin(a) * 0.25],
          0.03,
          '#8a5c40'
        );
        const e = a + TAU / 4;
        b.beam(
          [Math.cos(a) * 0.21, 0.28, Math.sin(a) * 0.21],
          [Math.cos(e) * 0.21, 0.28, Math.sin(e) * 0.21],
          0.02,
          '#8a5c40'
        );
      }
    });
    b.post(0.26, 0.72);
  },
  'camp-chair': b => {
    M(b, () => {
      const t = 0.018,
        k = '#b0a798';
      for (const q of [-1, 1]) {
        b.beam([q * 0.33, 0, 0.28], [-q * 0.0 + q * 0.3, 0.46, -0.24], t, k);
        b.beam([q * 0.33, 0, -0.28], [q * 0.3, 0.46, 0.26], t, k);
        b.beam([q * 0.33, 0.02, -0.28], [q * 0.35, 1.12, -0.3], t, k);
        b.beam([q * 0.33, 0.02, 0.28], [q * 0.35, 0.7, 0.28], t, k);
      }
      b.beam([-0.33, 0, 0.28], [0.3, 0.46, 0.28], t, k);
      b.beam([0.33, 0, 0.28], [-0.3, 0.46, 0.28], t, k);
      b.beam([-0.33, 0, -0.28], [0.3, 0.46, -0.28], t, k);
      b.beam([0.33, 0, -0.28], [-0.3, 0.46, -0.28], t, k);
    });
    cloth(
      b,
      (u, v) => [-0.32 + 0.64 * u, 0.49 - 0.07 * Math.sin(u * Math.PI) * Math.sin(v * Math.PI), -0.28 + 0.56 * v],
      10,
      8,
      '#4f7f68',
      { th: 0.012 }
    );
    cloth(b, (u, v) => [-0.36 + 0.72 * u, 1.12 - 0.36 * v, -0.3 - 0.05 * Math.sin(u * Math.PI)], 10, 5, '#3f6f60', {
      th: 0.012
    });
    C(b, () => {
      for (const q of [-1, 1]) b.box(0.09, 0.035, 0.62, '#4f7f68', q * 0.35, 0.72, 0);
    });
    ink(b, 0, () => {
      for (let i = 0; i < 5; i++) blot(b, 0, 0, 0.0001, 0.0001, DARK);
    });
    b.solid(0.68, 0.5, 0.6);
  },
  'food-cart': b => {
    const c = '#a29c96';
    M(b, () => {
      b.box(1.5, 0.72, 0.8, c, 0, 0.72, 0);
      b.box(1.58, 0.06, 0.88, '#c4beb4', 0, 1.1, 0);
      b.box(0.66, 0.05, 0.6, '#8d8780', 0.35, 1.15, 0);
      for (const x of [0.2, 0.5]) {
        ring(b, 0.04, 0.012, '#5b554f', [x, 1.19, 0], [Math.PI / 2, 0, 0], { m: 12 });
      }
      b.tube(
        [
          [0.78, 1.02, -0.36],
          [1.05, 1.16, -0.36],
          [1.08, 1.18, 0],
          [1.05, 1.16, 0.36],
          [0.78, 1.02, 0.36]
        ],
        0.025,
        0.025,
        '#7d7770'
      );
      b.tube(
        [
          [-0.78, 0.96, -0.36],
          [-1, 0.98, -0.36],
          [-1.03, 0.98, 0],
          [-1, 0.98, 0.36],
          [-0.78, 0.96, 0.36]
        ],
        0.022,
        0.022,
        '#7d7770'
      );
      b.cyl(0.03, 0.03, 1.55, '#b8b2a8', 0, 1.9, 0, [0, 0, 0], { seg: 10 });
      b.beam([-0.6, 0.38, 0], [-0.65, 0.16, 0], 0.03, '#5b554f');
    });
    for (const q of [-1, 1]) {
      wheelSpoke(b, 0.42, 0.34, q * 0.46, 0.33);
      made(b, MT.PAINT, () =>
        b.add(new THREE.TorusGeometry(0.42, 0.04, 5, 14, Math.PI), '#8d8780', [0.42, 0.38, q * 0.46])
      );
    }
    made(b, MT.BARK, () => ring(b, 0.12, 0.045, '#2b2726', [-0.65, 0.16, 0], [0, 0, 0]));
    const cols = ['#d9483c', '#f0b83a', '#5fa84c', '#4f78b8', '#e0803a', '#7a5cc4', '#3f9f98', '#f0c860'];
    cloth(
      b,
      (u, v) => {
        const a = u * TAU,
          r = 1.15 * v;
        return [Math.cos(a) * r, 2.95 - 0.55 * v * v - 0.06 * v * Math.cos(a * 8) ** 2, Math.sin(a) * r];
      },
      32,
      6,
      u => cols[Math.floor(u * 8) % 8],
      { th: 0.012, sway: 0.01 }
    );
    for (let i = 0; i < 8; i++)
      cloth(
        b,
        (u, v) => {
          const a = ((i + u) / 8) * TAU;
          return [Math.cos(a) * 1.155, 2.38 - v * 0.17 * Math.sin(u * Math.PI) - 0.02, Math.sin(a) * 1.155];
        },
        5,
        2,
        cols[i],
        { th: 0.006, sway: 0.03 }
      );
    sauce(b, -0.55, 1.13, 0.25, '#c8402c', 0.95);
    sauce(b, -0.38, 1.13, 0.28, '#f0b83a', 0.95);
    sauce(b, -0.2, 1.13, 0.25, '#c8402c', 0.95);
    face(b, 0, 0, 0.405, () => {
      P(b, () => word(b, 'HOT DOGS', -0.68, 0.78, 0.17, 0.02, '#fff0d0', 0.012));
      b.box(0.2, 0.16, 0.01, '#f0b83a', -0.35, 0.55, 0.008, [0, 0, 0.1]);
      b.box(0.16, 0.2, 0.01, '#f0e6d0', -0.05, 0.55, 0.008, [0, 0, -0.1]);
      made(b, 1.05, () => {
        b.blob(0.05, '#d9a050', 0.05, 0.96, 0.01, [3, 1, 0.3], { rough: 0 });
        b.blob(0.035, '#b8452f', 0.05, 0.97, 0.02, [4.6, 1, 0.3], { rough: 0 });
      });
    });
    b.solid(1.6, 1.15, 0.95);
  },
  bike: b => {
    on(b, [0, 0, 0], [0.12, 0, 0], () => bikeFrame(b, '#7c4f3c'));
    M(b, () => b.beam([-0.1, 0.3, 0.05], [-0.16, 0, 0.3], 0.012, '#8d867c'));
    b.solid(1.5, 0.9, 0.3);
  },
  'cargo-bike': b => {
    on(b, [-0.45, 0, 0], [0.06, 0, 0], () => bikeFrame(b, '#4f5f45'));
    W(b, () => {
      b.box(0.85, 0.4, 0.58, '#8a5c40', 0.62, 0.5, 0);
      for (const y of [0.38, 0.52, 0.66]) b.box(0.9, 0.11, 0.62, pick(b, PLANK), 0.62, y, 0);
    });
    M(b, () => {
      b.beam([0.1, 0.32, 0], [1.15, 0.28, 0], 0.03, '#3f4a38');
      b.beam([1.1, 0.3, 0], [1.14, 0.34, 0], 0.02, '#3f4a38');
    });
    wheelSpoke(b, 1.24, 0.26, 0, 0.26);
    for (let i = 0; i < 5; i++) frondFern(b, 0.3 + i * 0.16, 0.7, rr(b, -0.14, 0.14), 6, 0.4, '#5f8a42', '#9ab55a');
    for (let i = 0; i < 5; i++)
      flower5(b, 0.32 + i * 0.15, 0.98, rr(b, -0.2, 0.2), 0.07, pick(b, ['#f0c04a', '#e58d88', '#fff0d0']));
    b.solid(2, 0.8, 0.5, 0.1);
  },
  dish: b => {
    M(b, () => {
      b.cyl(0.045, 0.06, 1.35, '#a89e8e', 0, 0.68, 0, [0, 0, 0], { seg: 10 });
      b.cyl(0.18, 0.22, 0.07, '#8d8478', 0, 0.03, 0, [0, 0, 0], { seg: 14 });
      on(b, [0, 1.55, 0.08], [0.75, 0.3, 0], () => {
        turned(
          b,
          [
            [0.01, -0.02],
            [0.3, 0.05],
            [0.58, 0.19],
            [0.68, 0.28],
            [0.66, 0.31],
            [0.55, 0.23],
            [0.28, 0.09],
            [0.01, 0.02]
          ],
          '#cfc4ac',
          28
        );
        for (let i = 0; i < 3; i++) {
          const a = (i * TAU) / 3;
          b.beam([Math.cos(a) * 0.6, 0.27, Math.sin(a) * 0.6], [0, 0.72, 0], 0.012, '#7d766d', { seg: 5 });
        }
        b.cyl(0.06, 0.045, 0.14, '#5b5148', 0, 0.74, 0, [0, 0, 0], { seg: 10 });
      });
    });
    b.post(0.14, 1.6);
  },
  'stump-broken': b => {
    made(b, MT.BARK, () => {
      const n = 13;
      for (let i = 0; i < n; i++) {
        const a = (i * TAU) / n,
          h = 0.9 + b.R() * 1.1,
          r = 0.5;
        b.tube(
          [
            [Math.cos(a) * r * 1.15, -0.05, Math.sin(a) * r * 1.15],
            [Math.cos(a) * r, h * 0.5, Math.sin(a) * r],
            [Math.cos(a) * r * 0.93, h, Math.sin(a) * r * 0.93]
          ],
          0.15,
          0.03,
          pick(b, ['#5b4636', '#6d5542', '#4b392c'])
        );
      }
      for (let i = 0; i < 6; i++) {
        const a = i + 0.4;
        b.tube(
          [
            [Math.cos(a) * 0.45, 0.35, Math.sin(a) * 0.45],
            [Math.cos(a) * 0.8, 0.1, Math.sin(a) * 0.8],
            [Math.cos(a) * 1.15, -0.05, Math.sin(a) * 1.15]
          ],
          0.15,
          0.04,
          '#5b4636'
        );
      }
      b.cyl(0.42, 0.45, 0.3, '#1f1814', 0, 0.3, 0, [0, 0, 0], { seg: 14 });
    });
    moss(b, 0.5, 0.25, 0.35, 0.3, 0.3, 0.2);
    b.post(0.55, 1.5);
  },
  flag: b => {
    M(b, () => {
      b.cyl(0.04, 0.05, 4.4, '#b0a798', 0, 2.2, 0, [0, 0, 0], { seg: 10 });
      b.cyl(0.24, 0.28, 0.08, '#8d867c', 0, 0.03, 0, [0, 0, 0], { seg: 16 });
      b.cyl(0.055, 0.055, 0.12, '#8d867c', 0, 4.42, 0, [0, 0, 0], { seg: 10 });
    });
    cloth(
      b,
      (u, v) => [
        0.05 + 1.5 * u - (u > 0.8 ? 0.2 * (Math.sin(v * 19) * 0.5 + 0.5) * (u - 0.8) * 5 : 0),
        4.2 - 0.95 * v - 0.25 * u * u + 0.08 * Math.sin(u * 7),
        0.13 * Math.sin(u * 6) * u
      ],
      16,
      9,
      (u, v) => (u > 0.72 && Math.sin(v * 17 + 1) > 0.55 + (1 - u) * 1.6 ? null : '#d98a86'),
      { th: 0.01, sway: 0.22 }
    );
    b.post(0.1, 4);
  },
  'pole-bulbs': b => {
    made(b, MT.BARK, () => b.cyl(0.1, 0.13, 3.9, '#a8763f', 0, 1.9, 0, [0.01, 0, 0.015], { seg: 12 }));
    wrap(b, 0, 3.55, 0, 0.125, 4);
    wrap(b, 0, 1.2, 0, 0.14, 2);
    M(b, () => b.beam([0, 3.7, 0], [0.25, 3.78, 0], 0.016, '#4a3a32'));
    made(b, 1, () => b.blob(0.075, '#ffd58a', 0.27, 3.66, 0, [1, 1.3, 1], { glow: 7, vary: 0 }));
    b.post(0.16, 3.8);
    tuftOf(b, 0.15, 0, 0.1, 9, 0.35);
  },
  'dock-rope': b => {
    const hx = 1.45,
      hz = 3.3,
      Y = 0.55;
    W(b, () => {
      for (let i = 0; i < 15; i++)
        b.box(
          hx * 2 + rr(b, -0.05, 0.1),
          0.09,
          (hz * 2) / 15 - 0.03,
          pick(b, ['#9a6f50', '#8a6246', '#a87c5a']),
          rr(b, -0.04, 0.04),
          Y,
          -hz + ((i + 0.5) * hz * 2) / 15,
          [0, rr(b, -0.02, 0.02), 0],
          { vary: 0.08 }
        );
      for (const x of [-1.1, 1.1]) b.box(0.16, 0.16, hz * 2, '#6f4a34', x, Y - 0.12, 0);
      for (let i = 0; i < 2; i++) b.box(1.9, 0.09, 0.34, '#9a6f50', 0, Y - 0.17 - i * 0.18, -hz - 0.15 - i * 0.3);
    });
    made(b, MT.BARK, () => {
      for (const x of [-hx, hx])
        for (const z of [-hz + 0.2, 0, hz - 0.2]) {
          b.cyl(0.13, 0.15, 3, '#7c5238', x, 0.05, z, [0, 0, 0], { seg: 11 });
        }
    });
    for (const x of [-hx, hx]) {
      for (const z of [-hz + 0.2, 0, hz - 0.2]) {
        wrap(b, x, 1.3, z, 0.15, 3);
        W(b, () => b.cyl(0.12, 0.12, 0.02, '#c39a68', x, 1.56, z, [0, 0, 0], { seg: 11 }));
      }
      rope(b, [x, 1.35, -hz + 0.2], [x, 1.35, 0], 0.2, 0.03, ROPE, 8);
      rope(b, [x, 1.35, 0], [x, 1.35, hz - 0.2], 0.2, 0.03, ROPE, 8);
      b.rail([x, Y, -hz + 0.2], [x, Y, hz - 0.2], 0.95);
      for (const z of [-hz + 0.2, 0, hz - 0.2]) b.post(0.16, 1.5, x, z);
    }
    coil(b, 0.9, Y + 0.05, 2.6, 0.28);
    stormLamp(b, -1, Y + 0.79, 2.8, 0.9, 1.9);
  },
  // ---- what only this camp has: no picture of these exists, only their names
  'fort-gate': function* (b) {
    made(b, MT.BARK, () => {
      for (const s of [-1, 1]) {
        b.cyl(0.24, 0.32, 5.4, '#7a5038', s * 2.7, 2.6, 0, [0, 0, s * 0.03], { seg: 14 });
        b.cyl(0.16, 0.2, 3.4, '#6a4430', s * 3.25, 1.6, 0.1, [0, 0, s * 0.05], { seg: 12 });
        b.cyl(0.15, 0.19, 2.6, '#8a5c40', s * 3.68, 1.2, -0.05, [0, 0, s * 0.07], { seg: 12 });
        b.cyl(0.01, 0.24, 0.5, '#8a5c40', s * 2.78, 5.5, 0, [0, 0, s * 0.03], { seg: 14 });
        b.cyl(0.01, 0.16, 0.35, '#7a5038', s * 3.34, 3.45, 0.1, [0, 0, s * 0.05], { seg: 12 });
        b.cyl(0.01, 0.15, 0.3, '#8a5c40', s * 3.77, 2.6, -0.05, [0, 0, s * 0.07], { seg: 12 });
      }
      b.cyl(0.17, 0.17, 6.6, '#6a4430', 0, 4.75, 0, [0, 0, Math.PI / 2 + 0.012], { seg: 12 });
    });
    yield;
    for (const s of [-1, 1]) {
      wrap(b, s * 2.75, 4.75, 0, 0.3, 5);
      wrap(b, s * 2.72, 1.5, 0, 0.31, 3);
      stormLamp(b, s * 2.28, 3.3, 0.2, 1.1, 2);
      M(b, () => b.beam([s * 2.68, 3.85, 0.1], [s * 2.26, 3.85, 0.2], 0.025, '#3a302a'));
      tuftOf(b, s * 3, 0, 0.4, 16, 0.6);
      St(b, () => {
        for (let i = 0; i < 6; i++)
          b.blob(
            rr(b, 0.16, 0.3),
            pick(b, ['#8d877c', '#a39b8e']),
            s * 2.75 + Math.cos(i * 1.05) * 0.5,
            0.06,
            Math.sin(i * 1.05) * 0.5,
            [1.1, 0.8, 1],
            { vary: 0.1 }
          );
      });
      b.post(0.4, 5.4, s * 2.75, 0);
      b.post(0.3, 3.4, s * 3.4, 0.05);
    }
    yield;
    W(b, () => {
      on(b, [0, 4.1, 0.12], [0, 0, -0.015], () => {
        for (let i = 0; i < 4; i++)
          b.box(
            4.3 - (i % 2) * 0.16,
            0.29,
            0.08,
            ['#5c3d29', '#67452e', '#553725', '#62412b'][i],
            rr(b, -0.05, 0.05),
            -0.72 + i * 0.3,
            0,
            [0, 0, rr(b, -0.01, 0.01)],
            { vary: 0.08 }
          );
      });
    });
    yield;
    for (const x of [-1.5, 1.5]) rope(b, [x, 4.8, 0.05], [x, 4.3, 0.12], 0, 0.03);
    on(b, [0, 3.83, 0.17], [0, 0, -0.015], () => {
      carve(b, 'FIRST CAMP', -2.0, -0.38, 0.72, 4, 0.056, ['#fff3d2', '#ffe08f', '#fff3d2', '#ffc98a'], 0.005, {
        thick: 0.07,
        gap: 0.125,
        mt: MT.WOOD,
        glow: 0.35
      });
      M(b, () => {
        for (const x of [-2.05, 2.05])
          for (const y of [-0.42, 0.42])
            b.cyl(0.035, 0.045, 0.03, '#2f2824', x, y, 0.02, [Math.PI / 2, 0, 0], { seg: 7 });
      });
    });
    yield;
    on(b, [0, 3.83, 0.06], [0, Math.PI, 0.015], () =>
      carve(b, 'SEE YOU', -1.6, -0.34, 0.66, 3.2, 0.066, '#fff3d2', 0.02, { thick: 0.03, glow: 0.35 })
    );
    foxFace(b, 0, 5.35, 1.1, 0.1, undefined, 0.09);
    on(b, [0, 0, 0], Math.PI, () => foxFace(b, 0, 5.35, 1.1, -0.06, undefined, 0.09));
    for (let i = 0; i < 9; i++) {
      const x = -2.2 + i * 0.55,
        y = 4.55 - 0.0;
      cloth(
        b,
        (u, v) => [x + (u - 0.5) * 0.3 * (1 - v), y - v * 0.38, -0.2 + 0.02 * Math.sin(u * 4)],
        b.constructor.lite ? 2 : 4,
        b.constructor.lite ? 2 : 4,
        ['#c8503a', '#f0b83a', '#3f8f88', '#f0e2c2'][i % 4],
        { th: 0.008, sway: 0.1 }
      );
    }
  },
  'fort-fox-house': function* (b) {
    const hx = 3,
      hz = 2.7,
      H = 2.7,
      T = 5.1,
      O = ['#c8602f', '#d06a36', '#bd5829'];
    for (const [i, [a, x, z, h]] of sides4(hx, hz).entries())
      if (i)
        face(b, a, x, z, () => {
          planksWall(b, -h, h, 0, H, O, {
            w: 0.26,
            top: i === 2 ? q => H + (T - H) * (1 - Math.abs(q) / h) * 0.97 : null
          });
          if (i !== 2) {
            for (const q of [-1, 1]) win(b, q * 1.1, 1.6, 0.8, 0.8, '#4b2b1e', 0.9);
          }
        });
    // the front is a face: cheeks, round eyes with light behind, a nose over the door
    face(b, 0, 0, hz, () => {
      W(b, () => {
        const n = 23;
        for (let i = 0; i < n; i++) {
          const x = -hx + ((i + 0.5) * hx * 2) / n,
            top = H + (T - H) * (1 - Math.abs(x) / hx),
            dr = Math.abs(x) < 0.62 ? 2.15 : 0,
            white = Math.abs(x) * 0.95 + 0.35;
          if (top > Math.max(dr, white))
            b.box(
              (hx * 2) / n - 0.01,
              top - Math.max(dr, white),
              0.08,
              pick(b, O),
              x,
              (top + Math.max(dr, white)) / 2,
              0,
              [0, 0, 0],
              { vary: 0.06 }
            );
          if (white > dr)
            b.box(
              (hx * 2) / n - 0.01,
              white - dr,
              0.08,
              pick(b, ['#f2e4c8', '#e9d9b8', '#f6ead2']),
              x,
              (white + dr) / 2,
              0.005,
              [0, 0, 0],
              { vary: 0.04 }
            );
        }
      });
      for (const s of [-1, 1])
        on(b, [s * 1.45, 2.5, 0.05], [0, 0, s * 0.2], () => {
          W(b, () => b.add(new Ring(0.5, 0.075, 7, 26), '#3a241c', [0, 0, 0.02], [0, 0, 0], [1.15, 0.85, 1]));
          GL(b, () =>
            b.cyl(0.48, 0.48, 0.03, '#ffc860', 0, 0, 0.0, [Math.PI / 2, 0, 0], { seg: 26, glow: 1.3, vary: 0 })
          );
          P(b, () => b.blob(0.2, '#2b1a14', 0, 0, 0.04, [0.55, 1.6, 0.3], { rough: 0 }));
        });
      P(b, () => {
        b.blob(0.34, '#2b1a14', 0, 2.55, 0.28, [1.25, 0.8, 0.8], { rough: 0 });
        b.blob(0.09, '#8a6a5c', -0.12, 2.66, 0.5, [1.3, 0.7, 0.5], { rough: 0 });
      });
      W(b, () => {
        for (const s of [-1, 1]) b.box(0.12, 2.15, 0.2, '#3a241c', s * 0.66, 1.08, 0.04);
        b.box(1.45, 0.14, 0.24, '#3a241c', 0, 2.2, 0.05);
      });
      M(b, () => {
        for (const s of [-1, 1])
          for (const k of [-1, 0, 1])
            b.beam([s * 0.75, 1.75 + k * 0.1, 0.1], [s * 2.1, 1.7 + k * 0.34, 0.45], 0.016, '#e9dcc0', { seg: 5 });
      });
    });
    yield;
    for (const s of [-1, 1]) {
      on(b, [0, 0, 0], Math.PI / 2, () =>
        pitch(b, -hz - 0.35, hz + 0.45, H - 0.25, s * (hx + 0.35), T + 0.05, 0, ['#8a3f24', '#96482a', '#7c3820'], {
          mt: MT.WOOD,
          sheet: 0.42,
          pitch: 0.42,
          deep: 0.05
        })
      );
    }
    yield;
    W(b, () => {
      b.beam([0, T + 0.08, -hz - 0.4], [0, T + 0.08, hz + 0.5], 0.1, '#4b2b1e');
    });
    yield;
    for (const s of [-1, 1])
      on(b, [s * 1.75, 3.75, hz - 0.25], [0, 0, s * -0.32], () => {
        W(b, () => {
          plate(
            b,
            [
              [-0.85, 0],
              [0.85, 0],
              [s * 0.35, 2.05]
            ],
            -0.14,
            0.14,
            '#c8602f',
            { bevel: 0.03 }
          );
          plate(
            b,
            [
              [-0.5, 0.25],
              [0.5, 0.25],
              [s * 0.26, 1.5]
            ],
            0.14,
            0.18,
            '#3a241c'
          );
        });
      });
    // the tail comes round the side
    for (let i = 0; i < 9; i++) {
      const t = i / 8,
        a = -0.5 + t * 1.9;
      W(b, () =>
        b.blob(
          0.34 + 0.34 * Math.sin(t * 2.7),
          i > 6 ? '#f2e4c8' : pick(b, O),
          hx + 0.35 + Math.sin(a) * 1.0,
          0.35 + t * 1.25,
          -hz + 0.6 + t * 2.6,
          [1, 1, 1.1],
          { rough: 0.05 }
        )
      );
    }
    yield;
    W(b, () => {
      slab(b, -hx, hx, 0, 0.1, -hz, hz, '#8a5c40');
      b.box(1.5, 0.12, 0.6, '#9a6a44', 0, 0.04, hz + 0.35);
      slab(b, -2.6, 2.6, 0.9, 0.98, -hz + 0.1, -hz + 0.6, '#8a5c40');
      slab(b, -2.6, 2.6, 1.6, 1.66, -hz + 0.1, -hz + 0.5, '#8a5c40');
    });
    yield;
    C(b, () => {
      b.cyl(1.3, 1.3, 0.02, '#3f6f5a', 0, 0.11, 0, [0, 0, 0], { seg: 28 });
      b.cyl(0.9, 0.9, 0.024, '#e0b04a', 0, 0.112, 0, [0, 0, 0], { seg: 28 });
    });
    yield;
    for (let i = 0; i < 12; i++) {
      const x = -2.4 + i * 0.43;
      if (i % 2)
        P(b, () =>
          b.blob(
            0.13,
            pick(b, ['#c8503a', '#3f8f88', '#f0c04a', '#f2e4c8']),
            x,
            i % 4 === 1 ? 1.79 : 1.1,
            -hz + 0.35,
            [1, 1, 0.9],
            { rough: 0 }
          )
        );
      else bottle(b, x, i % 4 ? 1.66 : 0.98, -hz + 0.34, 0.28, pick(b, ['#6fa06a', '#c98a2c', '#7cbccb']));
    }
    yield;
    made(b, 1, () => b.blob(0.16, '#ffd58a', 0, 3.1, 0, [1, 1.2, 1], { glow: 6, vary: 0 }));
    made(b, MT.PLAIN, () => b.beam([0, 3.2, 0], [0, T - 0.1, 0], 0.012, '#2f2a26'));
    W(b, () => {
      b.cyl(0.36, 0.42, 0.8, '#7a5038', 0, 0.5, -1.2, [0, 0, 0], { seg: 16 });
      b.cyl(0.38, 0.38, 0.05, '#c39a68', 0, 0.92, -1.2, [0, 0, 0], { seg: 16 });
    });
    yield;
    b.post(0.4, 0.95, 0, -1.2);
    b.solid(hx * 2, H, 0.16, 0, -1, -hz);
    for (const s of [-1, 1]) {
      b.solid(0.16, H, hz * 2, s * hx, -1, 0);
      b.solid(hx - 0.62, H, 0.16, (s * (hx + 0.62)) / 2, -1, hz);
      b.solid(2.5, 1, 0.5, s * 1.3, -1, -hz + 0.35);
    }
    yield;
    for (const s of [-1, 1]) b.solid(1.6, T - 0.9, hz * 2 + 0.7, s * 2.2, H - 0.1, 0);
    b.solid(2.8, T, hz * 2 + 0.7, 0, 3.6, 0);
    b.post(0.7, 1.3, hx + 0.7, -hz + 1.6);
    weedy(b, hx, hz, 9, 0.5);
  },
  'fort-four-foxes': b => {
    for (let i = 0; i < 4; i++) {
      const x = (i - 1.5) * 1.25;
      St(b, () => {
        b.cyl(0.42, 0.5, 0.5, pick(b, ['#8d877c', '#9a9388', '#a39b8e']), x, 0.22, 0, [0, 0, 0], { seg: 14 });
        b.cyl(0.46, 0.46, 0.08, '#b0a798', x, 0.5, 0, [0, 0, 0], { seg: 14 });
      });
      P(b, () =>
        b.cyl(0.05, 0.05, 0.02, ['#c8503a', '#f0b83a', '#3f8f88', '#7a5cc4'][i], x, 0.28, 0.47, [Math.PI / 2, 0, 0], {
          seg: 12,
          glow: 0.2
        })
      );
      moss(b, x + 0.3, 0.1, 0.35, 0.25, 0.18, 0.12);
      b.post(0.5, 0.55, x, 0);
    }
  },
  'fort-flag-first': b => {
    made(b, MT.BARK, () => b.cyl(0.07, 0.12, 8, '#a8763f', 0, 4, 0, [0, 0, 0], { seg: 12 }));
    M(b, () => {
      ring(b, 0.1, 0.025, '#c8923c', [0.14, 7.8, 0], [0, 0, 0], { m: 14 });
      b.blob(0.14, '#e0a53a', 0, 8.08, 0, [1, 1, 1], { rough: 0 });
      b.box(0.2, 0.05, 0.05, '#5b5148', 0.1, 1.2, 0.06);
    });
    St(b, () => {
      for (let i = 0; i < 9; i++) {
        const a = (i * TAU) / 9;
        b.blob(
          rr(b, 0.2, 0.3),
          pick(b, ['#8d877c', '#a39b8e', '#b0a798']),
          Math.cos(a) * 0.5,
          0.1,
          Math.sin(a) * 0.5,
          [1, 0.85, 1],
          { vary: 0.1 }
        );
      }
      b.blob(0.45, '#8d877c', 0, 0.12, 0, [1, 0.5, 1], {});
    });
    made(b, MT.CLOTH, () => {
      b.beam([0.13, 1.2, 0.03], [0.16, 7.8, 0], 0.01, '#e0d2b0', { seg: 4 });
      b.beam([0.18, 1.2, 0.06], [0.2, 7.8, 0], 0.01, '#e0d2b0', { seg: 4 });
    });
    b.post(0.5, 0.5);
    b.post(0.13, 8);
    tuftOf(b, 0.5, 0, 0.4, 12, 0.4);
  },
  'fort-firefly-jar': b => {
    stumpSeat(b, 0, 0, 0.95, 0.55, 0, 1);
    const pr = [
      [0.72, 0.58],
      [0.8, 0.7],
      [0.82, 1.7],
      [0.74, 2.0],
      [0.56, 2.16],
      [0.56, 2.3]
    ];
    // glass is mostly where the light runs along it
    GL(b, () => {
      for (let i = 0; i < 14; i++) {
        const a = (i * TAU) / 14,
          w = i % 4 === 0 ? 0.09 : 0.028;
        for (let j = 0; j < pr.length - 1; j++) {
          const [r0, y0] = pr[j],
            [r1, y1] = pr[j + 1];
          quad(
            b,
            [Math.cos(a) * r0, y0, Math.sin(a) * r0],
            [Math.cos(a + w) * r0, y0, Math.sin(a + w) * r0],
            [Math.cos(a + w) * r1, y1, Math.sin(a + w) * r1],
            [Math.cos(a) * r1, y1, Math.sin(a) * r1],
            '#d8ece4',
            { glow: 0.3 }
          );
          quad(
            b,
            [Math.cos(a) * r1, y1, Math.sin(a) * r1],
            [Math.cos(a + w) * r1, y1, Math.sin(a + w) * r1],
            [Math.cos(a + w) * r0, y0, Math.sin(a + w) * r0],
            [Math.cos(a) * r0, y0, Math.sin(a) * r0],
            '#d8ece4',
            { glow: 0.3 }
          );
        }
      }
      for (const [r, y] of [pr[0], pr[3], pr[5], [0.82, 1.2]])
        ring(b, r, 0.018, '#d8ece4', [0, y, 0], [Math.PI / 2, 0, 0], { m: 30, n: 5, glow: 0.3 });
    });
    M(b, () =>
      on(b, [0.05, 2.36, 0], [0.08, 0, 0.1], () => {
        b.cyl(0.62, 0.62, 0.16, '#c8923c', 0, 0, 0, [0, 0, 0], { seg: 26 });
        ink(b, 0, () => {
          for (let i = 0; i < 7; i++)
            b.cyl(
              0.035,
              0.035,
              0.02,
              '#1f1914',
              i ? Math.cos(i * 1.05) * 0.34 : 0,
              0.082,
              i ? Math.sin(i * 1.05) * 0.34 : 0,
              [0, 0, 0],
              { seg: 8 }
            );
          for (let i = 0; i < 26; i++)
            b.box(0.02, 0.14, 0.02, '#8a5c2c', Math.cos((i * TAU) / 26) * 0.62, 0, Math.sin((i * TAU) / 26) * 0.62);
        });
      })
    );
    made(b, MT.BARK, () => {
      b.tube(
        [
          [-0.3, 0.58, 0.1],
          [-0.05, 1.1, 0],
          [0.25, 1.7, -0.1]
        ],
        0.04,
        0.02,
        '#6a4430'
      );
      b.tube(
        [
          [-0.05, 1.1, 0],
          [-0.35, 1.5, 0.15]
        ],
        0.025,
        0.012,
        '#6a4430'
      );
    });
    tuftOf(b, 0.1, 0.56, 0, 22, 0.55);
    tuftOf(b, -0.25, 0.56, -0.2, 14, 0.4);
    coil(b, 1.05, 0, 0.7, 0.2);
    b.post(0.95, 2.4);
  },
  'fort-totem-first': b => {
    const seg = (y, r, h, c) => W(b, () => b.cyl(r, r * 1.03, h, c, 0, y + h / 2, 0, [0, 0, 0], { seg: 20 })),
      eye = (y, r, x, s, c = '#ffc860') => {
        P(b, () => b.blob(s, '#f6ead2', x, y, r, [1, 1, 0.35], { rough: 0 }));
        made(b, 1, () => b.blob(s * 0.55, c, x, y, r + s * 0.28, [1, 1, 0.3], { rough: 0, glow: 1, vary: 0 }));
      };
    St(b, () => {
      for (let i = 0; i < 9; i++)
        b.blob(
          0.26,
          pick(b, ['#8d877c', '#a39b8e']),
          Math.cos(i * 0.7) * 0.72,
          0.08,
          Math.sin(i * 0.7) * 0.72,
          [1, 0.8, 1],
          { vary: 0.1 }
        );
    });
    seg(0, 0.58, 1.3, '#6f8f5c');
    for (const s of [-1, 1]) {
      W(b, () => b.blob(0.24, '#6f8f5c', s * 0.34, 1.28, 0.36, [1, 1, 1], { rough: 0 }));
      eye(1.34, 0.56, s * 0.34, 0.13);
    }
    P(b, () => {
      b.box(0.8, 0.07, 0.05, '#2b211d', 0, 0.72, 0.57);
      b.blob(0.14, '#c8503a', 0.1, 0.62, 0.58, [1.4, 0.8, 0.5], { rough: 0 });
    });
    seg(1.45, 0.54, 1.25, '#7a5038');
    for (const s of [-1, 1]) {
      W(b, () => b.blob(0.17, '#7a5038', s * 0.42, 2.66, 0.05, [1, 1, 0.7], { rough: 0 }));
      eye(2.3, 0.53, s * 0.2, 0.09);
    }
    W(b, () => {
      b.blob(0.24, '#b98a58', 0, 2.0, 0.5, [1.15, 0.8, 0.8], { rough: 0 });
    });
    P(b, () => b.blob(0.09, '#2b211d', 0, 2.1, 0.7, [1.3, 0.8, 0.7], { rough: 0 }));
    seg(2.72, 0.5, 1.2, '#4f6f86');
    for (const s of [-1, 1]) {
      W(b, () => {
        plate(
          b,
          [
            [s * 0.4, 2.85],
            [s * 1.75, 3.35],
            [s * 1.65, 3.65],
            [s * 1.3, 3.55],
            [s * 1.35, 3.8],
            [s * 0.95, 3.68],
            [s * 0.4, 3.75]
          ],
          -0.07,
          0.07,
          '#4f6f86',
          { bevel: 0.02 }
        );
        plate(
          b,
          [
            [s * 0.55, 3.1],
            [s * 1.3, 3.38],
            [s * 0.6, 3.5]
          ],
          0.07,
          0.09,
          '#f0b83a'
        );
      });
      eye(3.5, 0.48, s * 0.2, 0.15);
    }
    P(b, () => b.add(new THREE.ConeGeometry(0.11, 0.3, 8), '#f0b83a', [0, 3.3, 0.58], [Math.PI / 2 + 0.4, 0, 0]));
    seg(3.95, 0.46, 1, '#c8602f');
    on(b, [0, 4.5, 0.4], 0, () => foxFace(b, 0, 0, 1.15, 0.02, undefined, 0.1));
    for (const y of [1.38, 2.68, 3.93])
      P(b, () => {
        b.cyl(0.6, 0.6, 0.1, pick(b, ['#c8503a', '#f0b83a']), 0, y, 0, [0, 0, 0], { seg: 20 });
      });
    W(b, () => b.cyl(0.02, 0.44, 0.5, '#8a3f24', 0, 5.2, 0, [0, 0, 0], { seg: 18 }));
    ivy(b, 0, 2.7, -0.55, 0.9, 1.8, 'x', { out: -1 });
    b.post(0.66, 5.2);
  },
  'fort-mask-wall': b => {
    W(b, () => {
      for (const x of [-2.3, -0.77, 0.77, 2.3]) b.box(0.18, 2.9, 0.18, '#6a4430', x, 1.42, -0.06);
      planksWall(b, -2.35, 2.35, 0.35, 2.55, ['#8a6246', '#7a5038', '#96704e'], { w: 0.3 });
      for (const s of [-1, 1]) void s;
      for (let i = 0; i < 11; i++)
        b.box(0.48, 0.05, 1, pick(b, ['#7c4a38', '#8a5640']), -2.4 + i * 0.48, 2.98, 0.12, [0.28, 0, 0], {
          vary: 0.08
        });
    });
    const mk = (x, y, f) => on(b, [x, y, 0.07], [0, 0, rr(b, -0.08, 0.08)], f),
      dots = (c, r = 0.05, s = 0.16, y = 0.05) => {
        for (const q of [-1, 1]) P(b, () => b.blob(r, c, q * s, y, 0.16, [1, 1, 0.5], { rough: 0 }));
      };
    mk(-1.8, 1.85, () => foxFace(b, 0, 0, 0.85, 0.02, undefined, 0.08));
    mk(-0.62, 1.95, () => {
      P(b, () => {
        b.blob(0.36, '#f2e4c8', 0, 0, 0.04, [0.85, 1.1, 0.35], { rough: 0 });
        for (const q of [-1, 1])
          b.cyl(0.07, 0.09, 0.6, '#f2e4c8', q * 0.14, 0.55, 0.03, [0, 0, q * -0.16], { seg: 10 });
      });
      dots('#2b211d');
    });
    mk(0.6, 1.85, () => {
      P(b, () => {
        b.blob(0.38, '#4f6f86', 0, 0, 0.04, [1, 1, 0.35], { rough: 0 });
        for (const q of [-1, 1]) {
          b.blob(0.17, '#f2e4c8', q * 0.15, 0.06, 0.13, [1, 1, 0.4], { rough: 0 });
          plate(
            b,
            [
              [q * 0.3, 0.2],
              [q * 0.4, 0.55],
              [q * 0.06, 0.34]
            ],
            0.02,
            0.08,
            '#4f6f86'
          );
        }
        b.add(new THREE.ConeGeometry(0.07, 0.18, 8), '#f0b83a', [0, -0.08, 0.2], [Math.PI / 2 + 0.5, 0, 0]);
      });
      dots('#2b211d', 0.07, 0.15, 0.06);
    });
    mk(1.8, 1.9, () => {
      P(b, () => {
        b.blob(0.38, '#7fae5c', 0, 0, 0.04, [1.15, 0.85, 0.35], { rough: 0 });
        for (const q of [-1, 1]) b.blob(0.14, '#7fae5c', q * 0.22, 0.28, 0.06, [1, 1, 0.6], { rough: 0 });
        paint(
          b,
          [
            [-0.25, -0.1],
            [0, -0.17],
            [0.25, -0.1]
          ],
          0.022,
          '#2b211d',
          0.18
        );
      });
      dots('#2b211d', 0.06, 0.22, 0.29);
    });
    mk(-1.2, 1.0, () => {
      P(b, () => {
        b.blob(0.34, '#c8503a', 0, 0, 0.04, [1, 0.95, 0.35], { rough: 0 });
        for (const q of [-1, 1]) b.cyl(0.01, 0.07, 0.34, '#f2e4c8', q * 0.28, 0.32, 0.05, [0, 0, q * -0.4], { seg: 9 });
        paint(
          b,
          [
            [-0.18, -0.15],
            [-0.06, -0.09],
            [0.06, -0.15],
            [0.18, -0.09]
          ],
          0.022,
          '#f2e4c8',
          0.17
        );
      });
      dots('#f0c04a', 0.06, 0.14, 0.05);
    });
    mk(1.2, 1.0, () => {
      P(b, () => {
        b.cyl(0.36, 0.36, 0.1, '#f0c04a', 0, 0, 0.05, [Math.PI / 2, 0, 0], { seg: 24 });
      });
      on(b, [0, 0, 0.1], 0, () => smile(b, 0.26, '#a02a5c', 0.012));
    });
    M(b, () => {
      const p = [0, 0.94];
      b.beam([p[0] - 0.06, p[1] + 0.2, 0.05], [p[0], p[1] + 0.2, 0.14], 0.018, '#5b5148');
    });
    P(b, () => word(b, 'WHO ARE YOU', -0.95, 0.42, 0.17, 0.02, '#fff0d0', 0.05, 1));
    stormLamp(b, -2.55, 2.1, 0.25, 0.9, 1.8);
    stormLamp(b, 2.55, 2.1, 0.25, 0.9, 1.8);
    M(b, () => {
      for (const s of [-1, 1]) b.beam([s * 2.35, 2.62, 0], [s * 2.55, 2.62, 0.25], 0.02, '#3a302a');
    });
    b.solid(4.9, 2.9, 0.4);
    beds(b, 2.3, 0.2, 6);
  }
};
