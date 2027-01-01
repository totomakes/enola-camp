// What lies about in Jesterday: strings of pennants from pole to pole, and the small things people dropped when the music stopped.
import { MT, Ring } from './look.js';
import { made, pick, rr, moss, tuftOf, on } from './kit.js';
import { TAU, PI, CORD, cloth, trunk, pennants } from './jestkit.js';
import { thrift } from './jesttents.js';
const W = (b, f) => made(b, MT.WOOD, f),
  M = (b, f) => made(b, MT.METAL, f),
  P = (b, f) => made(b, MT.PAINT, f),
  GAY = ['#d8553a', '#e0a63c', '#3f9a94', '#ead4a8', '#8a5aa8', '#d77fa8'];
// two poles and a line of pennants between them. L: how far apart
const LINE = 9;
const line = b => {
  for (const s of [-1, 1]) {
    const x = (s * LINE) / 2;
    trunk(b, [x, -0.25, 0], [x + s * 0.14, 3.5, rr(b, -0.05, 0.05)], 0.075, { stubs: b.far ? 0 : 2, bend: 0.01 });
    b.post(0.12, 3.4, x, 0);
    if (b.far) continue;
    made(b, MT.CLOTH, () => {
      for (let i = 0; i < 3; i++)
        b.cyl(0.095, 0.095, 0.036, CORD, x + s * 0.13, 3.2 + i * 0.036, 0, [rr(b, -0.1, 0.1), 0, 0], { seg: 10 });
    });
    for (let i = 0; i < 4; i++)
      made(b, MT.STONE, () =>
        b.blob(
          0.12 + 0.03 * (i % 2),
          i % 2 ? '#8b8578' : '#9a9384',
          x + Math.sin(i * 1.7) * 0.2,
          0.03,
          Math.cos(i * 1.7) * 0.2,
          [1.1, 0.7, 1],
          {
            rough: 0.1
          }
        )
      );
    tuftOf(b, x + 0.2, 0, 0.15, 14, 0.34);
  }
  thrift(() =>
    pennants(b, [-LINE / 2 - 0.13, 3.24, 0], [LINE / 2 + 0.13, 3.24, 0], 0.42, b.far ? 9 : 15, { k: 2, cols: GAY })
  );
};
// tickets: torn off a roll, trodden flat
const ticket = (b, x, z, a, c) =>
  P(b, () => {
    b.box(0.17, 0.008, 0.085, c, x, 0.022, z, [rr(b, -0.08, 0.08), a, rr(b, -0.08, 0.08)], { vary: 0.03 });
    if (!b.far) b.box(0.1, 0.009, 0.05, '#f4ead0', x, 0.024, z, [0, a, 0], { vary: 0.02 });
  });
const dropped = {
  // a popcorn bag on its side, what was in it, and tickets
  'jest-bit-corn': b => {
    on(b, [0, 0.1, 0], 0.4, () => {
      P(b, () => {
        for (let i = 0; i < 8; i++) {
          const t = (i / 8) * TAU;
          b.beam(
            [Math.sin(t) * 0.065, Math.cos(t) * 0.065, -0.14],
            [Math.sin(t) * 0.1, Math.cos(t) * 0.1, 0.16],
            0.034,
            i % 2 ? '#c9473d' : '#f2e6cc',
            {
              seg: 5
            }
          );
        }
      });
    });
    made(b, MT.PLAIN, () => {
      for (let i = 0; i < 15; i++) {
        const r = 0.18 + 0.3 * b.R() ** 0.7,
          t = 0.4 + rr(b, -0.9, 0.9);
        b.blob(
          rr(b, 0.022, 0.034),
          pick(b, ['#f7edcf', '#f2dfa8', '#fff6e0']),
          Math.sin(t) * r,
          0.03,
          Math.cos(t) * r,
          [1.1, 0.9, 1],
          { rough: 0.25, d: 1 }
        );
      }
    });
    ticket(b, -0.35, 0.2, 0.6, '#e0a63c');
    ticket(b, -0.24, 0.36, 1.7, '#d77fa8');
    ticket(b, 0.5, -0.2, 2.4, '#3f9a94');
  },
  // a juggler's ball and club
  'jest-bit-club': b => {
    P(b, () => {
      b.blob(0.12, '#d8553a', 0.22, 0.1, -0.12, [1, 1, 1], { rough: 0 });
      if (!b.far)
        for (const a of [0, PI / 2]) b.add(new Ring(0.117, 0.01, 4, 18), '#f2e6cc', [0.22, 0.1, -0.12], [0.5, a, 0.3]);
      b.beam([-0.42, 0.045, 0.1], [-0.16, 0.06, 0.04], 0.024, '#f2e6cc', { seg: 8 });
      b.beam([-0.18, 0.06, 0.045], [0.02, 0.085, 0], 0.03, '#3f9a94', { r2: 0.078, seg: 11 });
      b.beam([0.02, 0.085, 0], [0.13, 0.085, -0.025], 0.078, '#e0a63c', { r2: 0.045, seg: 11 });
      b.blob(0.034, '#d8553a', -0.43, 0.045, 0.1);
    });
    moss(b, 0.05, 0.005, 0.2, 0.22, 0.14, 0.07);
  },
  // a piece of bunting that came down
  'jest-bit-flags': b => {
    const q = t => [-0.95 + t * 1.9, 0.03, 0.2 * Math.sin(t * 5)];
    made(b, MT.CLOTH, () => b.tube([0, 0.2, 0.4, 0.6, 0.8, 1].map(q), 0.014, 0.014, CORD, { per: 2 }));
    for (let i = 0; i < 5; i++) {
      const c = q((i + 0.5) / 5),
        a = rr(b, -0.5, 0.5);
      cloth(
        b,
        (u, v) => {
          const x = (0.5 - u) * 0.3 * (1 - v * 0.96),
            z = v * 0.36;
          return [
            c[0] + x * Math.cos(a) + z * Math.sin(a),
            0.035 + 0.025 * Math.sin(u * 6 + v * 5 + i),
            c[2] + z * Math.cos(a) - x * Math.sin(a)
          ];
        },
        2,
        3,
        GAY[(i * 2) % 6],
        { th: 0.006 }
      );
    }
  },
  // boards of a crate that gave up, with a tin and a few caps
  'jest-bit-boards': b => {
    W(b, () => {
      for (const [x, z, a, l] of [
        [-0.2, 0, 0.3, 0.9],
        [0.1, 0.2, 0.05, 0.75],
        [0.15, -0.18, 1.2, 0.6]
      ])
        b.box(
          l,
          0.035,
          0.14,
          pick(b, ['#a87849', '#8a5f38', '#96683e']),
          x,
          0.04 + a * 0.02,
          z,
          [rr(b, -0.05, 0.05), a, rr(b, -0.04, 0.04)],
          { bevel: 0.01, vary: 0.05 }
        );
    });
    M(b, () => {
      b.cyl(0.06, 0.06, 0.15, '#b9785a', 0.5, 0.06, 0.1, [PI / 2, 0, 0.5], { seg: 12 });
      for (let i = 0; i < 5; i++)
        b.cyl(
          0.026,
          0.03,
          0.012,
          pick(b, ['#c9962c', '#a9a59c', '#c9473d']),
          rr(b, -0.5, 0.5),
          0.02,
          rr(b, 0.3, 0.5),
          [rr(b, -0.2, 0.2), 0, rr(b, -0.2, 0.2)],
          { seg: 8 }
        );
    });
    moss(b, -0.5, 0.01, -0.1, 0.24, 0.16, 0.08);
    tuftOf(b, 0.35, 0, -0.35, 12, 0.24);
  },
  // tickets only: the wind took the rest of the roll
  'jest-bit-tickets': b => {
    for (let i = 0; i < 7; i++) ticket(b, rr(b, -0.6, 0.6), rr(b, -0.5, 0.5), rr(b, 0, 3), GAY[i % 6]);
  }
};
export const DROPPED = Object.keys(dropped);
export const BITS = { 'jest-line': line, ...dropped };
