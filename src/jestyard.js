// What only Jesterday has: its bridges, its lamps, and what the carnival people left behind. Every shape is built by hand from planks, cloth, rope and tin, like the rest of the world.
import { hangMask, masks } from './masks.js';
import { MT } from './look.js';
import { TAU, on, rope, made, pick, rr, tuftOf, ROPE } from './kit.js';
import { FIRSTYARD } from './firstyard.js';
import { BRIDGES } from './jestmap.js';
import { TENTS, wound, lampOf, sheet as cloth } from './jesttents.js';
import { BITS } from './jestbits.js';
import { CARTS } from './jestcarts.js';
import { ODDS } from './jestodds.js';
const W = (b, f) => made(b, MT.WOOD, f),
  B = (b, f) => made(b, MT.BARK, f),
  M = (b, f) => made(b, MT.METAL, f);
const DECK = ['#9a6f50', '#8a6246', '#a87c5a', '#7e5a40'],
  POST = '#7c5238',
  FLAGS = ['#d8553a', '#e0a63c', '#3f9a94', '#ead4a8', '#8a5aa8'];
// a post with rope round its head
const stake = (b, x, y0, y1, z, r = 0.12) => {
  B(b, () =>
    b.cyl(r * 0.9, r * 1.1, y1 - y0, POST, x, (y0 + y1) / 2, z, [rr(b, -0.03, 0.03), 0, rr(b, -0.03, 0.03)], {
      seg: 11
    })
  );
  wound(b, x, y1 - 0.24, z, r * 1.06, 3);
  W(b, () => b.cyl(r * 0.84, r * 0.84, 0.02, '#c39a68', x, y1 + 0.006, z, [0, 0, 0], { seg: 11 }));
};
// little flags along a rope: p and q its ends
const pennants = (b, p, q, sag, n) => {
  for (let i = 0; i < n; i++) {
    const u = (i + 0.5) / n,
      y = p[1] + (q[1] - p[1]) * u - sag * 4 * u * (1 - u),
      x = p[0] + (q[0] - p[0]) * u,
      z = p[2] + (q[2] - p[2]) * u,
      dx = (q[0] - p[0]) / n,
      dz = (q[2] - p[2]) / n,
      c = FLAGS[i % FLAGS.length];
    cloth(
      b,
      (s, t) => [
        x + dx * (s - 0.5) * 0.7 * (1 - t),
        y - 0.02 - t * 0.3,
        z + dz * (s - 0.5) * 0.7 * (1 - t) + Math.sin(t * 2) * 0.03
      ],
      b.far ? 1 : 2,
      b.far ? 1 : 3,
      c,
      { th: 0.008, sway: 0.09 }
    );
  }
};
// planks on ropes, sagging between posts that stand in the water. L: how long it is
const ropeBridge = L => b => {
  const n = 2,
    w = 1.3,
    half = L / 2,
    bay = L / n,
    dip = 0.3,
    y = z => {
      const u = ((((z + half) / bay) % 1) + 1) % 1;
      return 0.16 - dip * 4 * u * (1 - u) * (Math.abs(z) < half ? 1 : 0);
    },
    N = Math.round(L / 0.3);
  W(b, () => {
    for (let i = 0; i < N; i++) {
      const z = -half + ((i + 0.5) * L) / N,
        a = Math.atan2(y(z + 0.1) - y(z - 0.1), 0.2);
      b.box(
        w * 2 + rr(b, -0.12, 0.14),
        0.07,
        L / N - 0.035,
        pick(b, DECK),
        rr(b, -0.05, 0.05),
        y(z),
        z,
        [-a, rr(b, -0.035, 0.035), rr(b, -0.012, 0.012)],
        { vary: 0.1 }
      );
    }
    // one plank was mended with a piece of a sign
    b.box(1, 0.03, 0.34, '#c8553a', 0.3, y(2) + 0.055, 2, [0, 0.12, 0]);
  });
  for (const s of [-1, 1]) {
    const x = s * (w - 0.1);
    for (let k = 0; k <= n; k++) {
      const z = -half + k * bay;
      stake(b, s * (w + 0.1), -2.6, 1.42, z + (k ? (k === n ? -0.15 : 0) : 0.15), 0.13);
      if (k < n) {
        rope(b, [s * (w + 0.1), 1.2, z + 0.1], [s * (w + 0.1), 1.2, z + bay - 0.1], dip + 0.12, 0.032, ROPE, 16);
        rope(b, [x, 0.08, z], [x, 0.08, z + bay], dip, 0.045, '#8f744e', 16);
        for (let j = 1; j < 10; j++) {
          const u = j / 10,
            q = z + bay * u,
            top = 1.2 - (dip + 0.12) * 4 * u * (1 - u);
          made(b, 8, () => b.beam([s * (w + 0.1), top, q], [x, y(q), q + rr(b, -0.1, 0.1)], 0.016, ROPE, { seg: 5 }));
        }
        for (let j = 0; j < 6; j++)
          b.rail(
            [s * (w + 0.05), y(z + (bay * j) / 6), z + (bay * j) / 6],
            [s * (w + 0.05), y(z + (bay * (j + 1)) / 6 - 0.01), z + (bay * (j + 1)) / 6],
            0.9
          );
      }
    }
    pennants(b, [s * (w + 0.12), 1.16, -half + 0.3], [s * (w + 0.12), 1.16, -half + bay - 0.3], dip + 0.12, 15);
  }
  W(b, () => {
    b.beam([-w - 0.1, 0.02, 0], [w + 0.1, 0.02, 0], 0.09, '#6f4a34', { seg: 8 });
    for (const s of [-1, 1]) b.box(w * 2 + 0.3, 0.1, 0.5, '#7e5a40', 0, 0.12, s * (half + 0.1), [s * 0.12, 0, 0]);
  });
  lampOf(b, w + 0.1, 2.01, -half + 0.15, 0.72, 1.9);
  lampOf(b, -w - 0.1, 2.01, half - 0.15, 0.72, 1.9);
};
// a hump of boards on two bent beams, with a railing of crooked sticks
const archBridge = (L, tint) => b => {
  const half = L / 2,
    w = 1.15,
    rise = 0.95,
    y = z => 0.1 + rise * (1 - (z / half) ** 2),
    N = Math.round(L / 0.3),
    P = 7;
  W(b, () => {
    for (let i = 0; i < N; i++) {
      const z = -half + ((i + 0.5) * L) / N,
        a = Math.atan((-2 * rise * z) / half ** 2);
      b.box(
        w * 2 + rr(b, 0, 0.18),
        0.075,
        L / N - 0.02,
        pick(b, DECK),
        rr(b, -0.03, 0.03),
        y(z),
        z,
        [-a, rr(b, -0.02, 0.02), 0],
        { vary: 0.09 }
      );
    }
    for (const s of [-1, 1]) {
      const pts = Array.from({ length: 13 }, (_, i) => {
        const z = -half + (i * L) / 12;
        return [s * (w - 0.12), y(z) - 0.16, z];
      });
      b.tube(pts, 0.11, 0.11, '#6f4a34', { per: 2 });
      b.tube(
        pts.map(([, q, z]) => [s * (w + 0.02), q + 1.14, z]),
        0.06,
        0.06,
        tint,
        { per: 2 }
      );
    }
  });
  for (const s of [-1, 1])
    for (let k = 0; k <= P; k++) {
      const z = (-half + (k * L) / P) * 0.97;
      B(b, () => {
        b.beam([s * (w + 0.02), y(z) - 0.1, z], [s * (w + 0.02) + rr(b, -0.03, 0.03), y(z) + 1.02, z], 0.05, POST, {
          seg: 8
        });
        if (k < P) {
          const q = (-half + ((k + 1) * L) / P) * 0.97;
          b.beam([s * (w + 0.02), y(z) + 0.15, z], [s * (w + 0.02), y(q) + 0.85, q], 0.035, '#8a5c40', { seg: 7 });
        }
      });
      if (k % 2)
        B(b, () => b.cyl(0.13, 0.16, 3.4, '#5f4230', s * (w - 0.12), y(z) - 1.8, z, [0, 0, s * 0.05], { seg: 10 }));
      if (k < P) {
        const q = -half + ((k + 1) * L) / P,
          z0 = -half + (k * L) / P;
        b.rail([s * w, y(z0), z0], [s * w, y(q), q], 0.95);
      }
    }
  // a stout post at every corner, and a lamp on two of them
  for (const s of [-1, 1])
    for (const e of [-1, 1]) {
      stake(b, s * (w + 0.14), -1.4, 1.5, e * (half - 0.1), 0.13);
      b.post(0.15, 1.5, s * (w + 0.14), e * (half - 0.1));
      if (s === e) lampOf(b, s * (w + 0.14), 2.09, e * (half - 0.1), 0.72, 1.9);
    }
  for (const s of [-1, 1]) tuftOf(b, s * (w + 0.5), 0, s * (half - 0.2), 14, 0.6);
};
// which of these a phone always sees in their lighter make
export const LEAN = new Set([
  ...Object.keys({ ...TENTS, ...BITS, ...CARTS, ...ODDS }),
  ...BRIDGES.map((_, i) => 'jest-bridge-' + i)
]);
export const JESTYARD = {
  ...TENTS,
  ...BITS,
  ...CARTS,
  ...ODDS,
  ...Object.fromEntries(
    ['bench', 'camp-chair', 'couch', 'market-stalls', 'dock-rope', 'kerb-log', 'kerb-stone', 'kerb-cap']
      .filter(k => FIRSTYARD[k])
      .map(k => [k, FIRSTYARD[k]])
  ),
  ...Object.fromEntries(
    BRIDGES.map(([t, p, q], i) => [
      'jest-bridge-' + i,
      t === 'rope' ? ropeBridge(q - p) : archBridge(q - p, ['', '#c8553a', '#3f9a94', '#e0a63c'][i])
    ])
  ),
  // a trail lamp: a crooked pole, a bent arm and a big glass that has been out for years
  'jest-lamp': b => {
    B(b, () => {
      b.tube(
        [
          [0, -0.3, 0],
          [0.05, 0.9, -0.03],
          [-0.03, 2, 0.02],
          [0.02, 3.05, 0.03]
        ],
        0.13,
        0.08,
        POST,
        { per: 4 }
      );
      b.tube(
        [
          [0.02, 2.85, 0],
          [0.03, 3.16, 0.3],
          [0, 3.16, 0.62],
          [0, 3.02, 0.74]
        ],
        0.06,
        0.035,
        '#8a5c40',
        { per: 4 }
      );
      b.beam([0, 2.3, 0.05], [0.02, 3.02, 0.42], 0.032, '#8a5c40', { seg: 7 });
    });
    wound(b, 0, 2.5, 0.02, 0.1, 4);
    wound(b, 0.02, 0.95, -0.03, 0.13, 3);
    made(b, 8, () => b.beam([0, 3.03, 0.72], [0, 2.9, 0.72], 0.012, ROPE));
    lampOf(b, 0, 2.94, 0.72, 1.3, 0.25);
    // a mask nailed to it, and a scrap of a poster
    const board = () => {
      W(b, () => b.box(0.34, 0.42, 0.03, '#ead4a8', 0, 1.62, 0.12, [0, 0, 0.07]));
      made(b, MT.PAINT, () => {
        for (const s of [-1, 1]) b.blob(0.035, '#2b211d', s * 0.07, 1.68, 0.14, [1, 1.4, 0.3]);
        b.tube(
          [
            [-0.1, 1.54, 0.14],
            [0, 1.49, 0.145],
            [0.1, 1.54, 0.14]
          ],
          0.014,
          0.014,
          '#b8402f'
        );
      });
    };
    masks.has('smiley') ? on(b, [0, 1.62, 0.12], [0, 0, 0.07], () => hangMask(b, 'smiley', 0.5)) : board();
    for (let i = 0; i < 5; i++)
      made(b, MT.STONE, () =>
        b.blob(rr(b, 0.1, 0.17), '#8d877c', Math.cos(i * 1.26) * 0.24, 0.02, Math.sin(i * 1.26) * 0.24, [1, 0.7, 1])
      );
    tuftOf(b, 0.1, 0, -0.1, 12, 0.5);
    b.post(0.16, 3, 0, 0);
  }
};
