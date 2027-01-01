// The junkyard's buildings, machines and scrap. Front faces look along +z unless it says otherwise.
import * as THREE from 'three';
import { light, Ring, Turned, Tin, MT, TILE } from './look.js';
import {
  TAU,
  V,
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
  cloth,
  rope,
  board,
  planks,
  made,
  pick,
  rr,
  crateBox,
  drum,
  bottle,
  stormLamp,
  vineOn,
  leafCloud,
  WOODS,
  IVY2,
  MOSS,
  DARK
} from './kit.js';
import { CARS, wheel, tyre as tire } from './cars.js';
import { word, scrap } from './letters.js';

const RUST = '#7c4a35',
  RUST2 = '#96593a',
  IRON = '#6b5047',
  TIN = '#a39f98',
  BROWN = ['#8f7763', '#7d6654', '#9b8370', '#6f5a4a'];
const P = (b, f) => made(b, MT.PAINT, f),
  M = (b, f) => made(b, MT.METAL, f),
  W = (b, f) => made(b, MT.WOOD, f),
  St = (b, f) => made(b, MT.STONE, f);
// corrugated sheet on the local z=0 face, standing from y0 to y1; every sheet its own colour and a hair out of line
export const corr = (b, x0, x1, y0, y1, cols, o = {}) => {
  const w = o.sheet || 0.95,
    n = Math.max(1, Math.round((x1 - x0) / w)),
    d = o.deep || 0.035,
    p = o.pitch || 0.17;
  made(b, o.mt || MT.PAINT, () => {
    for (let i = 0; i < n; i++) {
      const a = x0 + ((x1 - x0) * i) / n,
        e = x0 + ((x1 - x0) * (i + 1)) / n,
        c = Array.isArray(cols) ? pick(b, cols) : cols,
        z = (i % 2) * 0.012,
        m = b.far ? 1 : Math.max(1, Math.round((e - a) / p)),
        lo = y0 - (o.ragged ? b.R() * o.ragged : 0),
        hi = o.top ? null : y1 + (o.ragged ? (b.R() - 0.5) * o.ragged : 0),
        Y = x => hi ?? o.top(x),
        t = [];
      const q = (xa, za, xb, zb) =>
        t.push(xa, lo, za, xb, lo, zb, xb, Y(xb), zb, xa, lo, za, xb, Y(xb), zb, xa, Y(xa), za);
      if (b.far) {
        q(a, z, e, z);
      } else
        for (let k = 0; k < m; k++) {
          const s = (e - a) / m,
            u = a + s * k;
          q(u, z, u + s * 0.22, z + d);
          q(u + s * 0.22, z + d, u + s * 0.5, z + d);
          q(u + s * 0.5, z + d, u + s * 0.72, z);
          q(u + s * 0.72, z, u + s, z);
        }
      raw(b, t, c, { vary: 0.03 });
    }
  });
};
// the same, lying as a roof: from (x, y, z) eave up to the ridge
export const pitch = (b, x0, x1, y0, z0, y1, z1, cols, o = {}) => {
  const L = Math.hypot(y1 - y0, z1 - z0);
  on(b, [0, y0, z0], [Math.atan2(z1 - z0, y1 - y0), 0, 0], () => corr(b, x0, x1, 0, L, cols, o));
};
export const gable = (b, x, z0, z1, y0, yr, col, s) => {
  const g = [x, y0, z0, x, y0, z1, x, yr, (z0 + z1) / 2];
  raw(b, g, col);
};
export { word } from './letters.js';
export const poster = (b, x, y, w, h, c = '#d9cdb4', k = '#5b4a42') => {
  b.box(w, h, 0.012, c, x, y, 0.012, [0, 0, (b.R() - 0.5) * 0.1]);
  ink(b, 0, () => {
    b.add(new Ring(w * 0.22, 0.014, 4, 12), k, [x, y + h * 0.1, 0.024]);
    b.box(w * 0.6, 0.025, 0.01, k, x, y - h * 0.3, 0.022);
  });
};
export const door = (b, x, y0, w, h, col, o = {}) => {
  slab(b, x - w / 2 - 0.07, x + w / 2 + 0.07, y0, y0 + h + 0.07, -0.02, 0.03, o.frame || '#6a5648');
  slab(b, x - w / 2, x + w / 2, y0, y0 + h, 0.02, 0.06, col);
  b.add(new THREE.SphereGeometry(0.035, 8, 6), '#b9b0a0', [x + w * 0.36, y0 + h * 0.48, 0.09]);
  for (let i = 0; i < 3; i++) blot(b, x + rr(b, -w * 0.3, w * 0.3), y0 + rr(b, 0.1, h * 0.9), 0.12, 0.1, RUST, 0.064);
};
export const win = (b, x, y, w, h, col = '#6a5648', lit = 0) => {
  slab(b, x - w / 2 - 0.06, x + w / 2 + 0.06, y - h / 2 - 0.06, y + h / 2 + 0.06, -0.01, 0.04, col);
  made(b, 1.1, () => b.box(w, h, 0.02, lit ? '#f0b65c' : '#3d4a4e', x, y, 0.045, [0, 0, 0], { glow: lit, vary: 0.02 }));
  ink(b, 0, () => {
    b.box(0.035, h, 0.03, col, x, y, 0.055);
    b.box(w, 0.035, 0.03, col, x, y, 0.055);
  });
};
export const roller = (b, x, y0, w, h, col, open = 0) => {
  slab(b, x - w / 2 - 0.14, x - w / 2, y0, y0 + h + 0.1, -0.02, 0.12, '#75655a');
  slab(b, x + w / 2, x + w / 2 + 0.14, y0, y0 + h + 0.1, -0.02, 0.12, '#75655a');
  b.cyl(0.14, 0.14, w + 0.2, '#8a7a6e', x, y0 + h + 0.1, 0.05, [0, 0, Math.PI / 2], { seg: 12 });
  const y = y0 + h * open,
    n = Math.round((h - h * open) / 0.16);
  M(b, () => {
    for (let i = 0; i < n; i++)
      b.box(
        w,
        0.14,
        0.05,
        i % 2 ? col : '#8b7c70',
        x,
        y + ((i + 0.5) * (y0 + h - y)) / n,
        0.03 - (i % 2) * 0.008,
        [0, 0, 0],
        { vary: 0.03 }
      );
  });
  if (open) slab(b, x - w / 2, x + w / 2, y0, y, -0.4, -0.38, '#1d1a1a');
};
export const face = (b, a, dx, dz, f) => on(b, [dx, 0, dz], a, f); // a: 0 +z, 90° +x
export const sides4 = (hx, hz) => [
  [0, 0, hz, hx],
  [Math.PI / 2, hx, 0, hz],
  [Math.PI, 0, -hz, hx],
  [-Math.PI / 2, -hx, 0, hz]
];
export const beds = (b, hx, hz, n = 8, h = 0.5) => {
  for (let i = 0; i < n; i++) {
    const s = b.R() < 0.5,
      k = b.R() < 0.5 ? -1 : 1;
    tuftOf(
      b,
      s ? rr(b, -hx, hx) : k * (hx + 0.12),
      0,
      s ? k * (hz + 0.12) : rr(b, -hz, hz),
      14,
      rr(b, h * 0.6, h * 1.2)
    );
  }
};
// a shipping container, lengthwise along x, doors at +x
export const box20 = (b, x, y, z, col, o = {}) => {
  const L = 3,
    H = 2.3,
    D = 1.2,
    c2 = o.col2 || col;
  on(b, [x, y, z], [0, o.a || 0, 0], () => {
    P(b, () => {
      for (const q of [-1, 1])
        face(b, q > 0 ? 0 : Math.PI, 0, q * (D - 0.05), () =>
          corr(b, -L + 0.08, L - 0.08, 0.12, H - 0.1, col, { sheet: 1.5, pitch: 0.3, deep: 0.05 })
        );
      face(b, -Math.PI / 2, -L + 0.05, 0, () =>
        corr(b, -D + 0.08, D - 0.08, 0.12, H - 0.1, col, { sheet: 2, pitch: 0.3, deep: 0.05 })
      );
      on(b, [0, H - 0.04, 0], 0, () => {
        b.box(L * 2 - 0.1, 0.04, D * 2 - 0.1, c2, 0, 0, 0);
        if (!b.far)
          for (let i = 0; i < 17; i++) b.box(0.14, 0.03, D * 1.8, c2, (i / 16 - 0.5) * (L * 2 - 0.5), 0.03, 0);
      });
      for (const sx of [-1, 1])
        for (const sz of [-1, 1]) {
          b.box(0.14, H, 0.14, c2, sx * (L - 0.07), H / 2, sz * (D - 0.07));
          M(b, () => {
            for (const yy of [0.07, H - 0.07]) b.box(0.19, 0.15, 0.19, '#7a6c62', sx * (L - 0.08), yy, sz * (D - 0.08));
          });
        }
      for (const yy of [0.07, H - 0.05]) {
        for (const q of [-1, 1]) b.box(L * 2, 0.12, 0.1, c2, 0, yy, q * (D - 0.05));
        for (const q of [-1, 1]) b.box(0.1, 0.12, D * 2, c2, q * (L - 0.05), yy, 0);
      }
      if (o.open) {
        b.box(0.03, H - 0.24, D * 2 - 0.2, '#1b191a', -L + 0.12, H / 2, 0);
        b.box(L * 2 - 0.2, 0.05, D * 2 - 0.2, '#5f5046', 0, 0.14, 0);
        on(b, [L, 0, D], [0, -1.9, 0], () => {
          b.box(0.07, H - 0.2, D - 0.06, col, 0, H / 2, -D / 2);
        });
        on(b, [L, 0, -D], [0, 2.1, 0], () => {
          b.box(0.07, H - 0.2, D - 0.06, col, 0, H / 2, D / 2);
        });
      } else {
        b.box(0.06, H - 0.2, D * 2 - 0.24, col, L - 0.05, H / 2, 0);
        M(b, () => {
          for (const z of [-0.85, -0.3, 0.3, 0.85]) {
            b.cyl(0.028, 0.028, H - 0.25, '#8f857b', L + 0.03, H / 2, z, [0, 0, 0], { seg: 7 });
            for (const yy of [0.35, H / 2, H - 0.35]) b.box(0.06, 0.07, 0.12, '#8f857b', L + 0.02, yy, z);
            b.beam([L + 0.05, 0.95, z], [L + 0.05, 0.95, z + 0.24 * (z < 0 ? 1 : -1)], 0.02, '#a39a8e');
          }
          b.box(0.05, H - 0.3, 0.03, '#3a302c', L - 0.01, H / 2, 0);
        });
      }
    });
    if (!b.far)
      for (const q of [-1, 1])
        on(b, [0, 0, q * (D + 0.004)], q > 0 ? 0 : Math.PI, () => {
          for (let i = 0; i < 5; i++)
            blot(
              b,
              rr(b, -2.6, 2.6),
              rr(b, 0.2, H - 0.2),
              rr(b, 0.12, 0.4),
              rr(b, 0.08, 0.22),
              pick(b, [RUST, RUST2, '#8c6a58']),
              0.004
            );
          drips(b, -2.7, 2.7, H - 0.12, 0.8, 9, RUST, 0.006);
          o.art?.(q);
        });
  });
  if (!o.a) {
    if (o.open) {
      for (const q of [-1, 1]) b.solid(6, y + H, 0.16, x, y - 0.05, z + q * 1.12);
      b.solid(0.16, y + H, 2.4, x - 2.92, y - 0.05, z);
    } else b.solid(6, y + H, 2.4, x, y - (y ? 0.05 : 1), z);
  } else b.solid(2.4, y + H, 6, x, y - (y ? 0.05 : 1), z);
};
const ladderUp = (b, x, z, h) =>
  M(b, () => {
    for (const q of [-0.24, 0.24]) {
      b.tube(
        [
          [x + q, 0, z + 0.14],
          [x + q, h + 0.55, z + 0.14],
          [x + q, h + 0.75, z - 0.02],
          [x + q, h + 0.68, z - 0.3],
          [x + q, h + 0.02, z - 0.32]
        ],
        0.028,
        0.028,
        '#a08d80'
      );
    }
    for (let i = 1; i < h / 0.32; i++)
      b.beam([x - 0.24, i * 0.32, z + 0.14], [x + 0.24, i * 0.32, z + 0.14], 0.02, '#a08d80');
  });
const spray =
  (c, t, x, h = 0.7) =>
  b =>
  q => {
    if (q > 0) word(b, t, x, 0.7, h, 0.05, c, 0.014);
  };
const stackOf = (top, low) => b => {
  const art = spray('#d0694e', 'SEND', -2.3, 0.6)(b),
    ar2 = spray('#8fc3bd', 'RIP', -2.6, 0.8)(b);
  box20(b, 0, 0, 0, low, { art });
  box20(b, 0.04, 2.3, 0, top, { art: ar2 });
  ladderUp(b, 0.7, 1.2, 4.6);
  beds(b, 3, 1.2, 9);
  moss(b, -1.8, 4.62, 0.3, 0.8, 0.4, 0.2);
};
export const legs = (b, hx, hz, h, c = IRON, o = {}) =>
  M(b, () => {
    for (const x of o.xs || [-hx, hx])
      for (const z of [-hz, hz]) {
        b.box(0.15, h, 0.15, c, x, h / 2, z);
        b.box(0.42, 0.12, 0.42, '#8a6d5e', x, 0.05, z);
        for (const q of [
          [0, 1],
          [1, 0]
        ]) {
          const X = x > 0 ? -1 : 1,
            Z = z > 0 ? -1 : 1;
          b.beam([x, h - 0.9, z], [x + q[1] * X * 0.8, h - 0.08, z + q[0] * Z * 0.8], 0.035, c);
        }
      }
    for (const x of o.xs || [-hx, hx]) {
      b.beam([x, 0.3, -hz], [x, h - 0.3, hz], 0.035, c);
      b.beam([x, 0.3, hz], [x, h - 0.3, -hz], 0.035, c);
    }
  });
const DECK = 2.9;
const railing = (b, a, c, y) =>
  M(b, () => {
    const L = Math.hypot(c[0] - a[0], c[1] - a[1]),
      n = Math.max(1, Math.round(L / 1));
    for (let i = 0; i <= n; i++) {
      const t = i / n,
        x = a[0] + (c[0] - a[0]) * t,
        z = a[1] + (c[1] - a[1]) * t;
      b.beam([x, y - 0.05, z], [x, y + 0.95, z], 0.028, IRON);
    }
    for (const h of [0.5, 0.95]) b.beam([a[0], y + h, a[1]], [c[0], y + h, c[1]], 0.03, h > 0.6 ? '#8a6455' : IRON);
    b.rail([a[0], y, a[1]], [c[0], y, c[1]], 0.95);
  });
export const deckOf = (b, hx, hz, y, o = {}) => {
  W(b, () => {
    const n = Math.round((hx * 2) / 0.32);
    for (let i = 0; i < n; i++) {
      const x = -hx + ((i + 0.5) * hx * 2) / n,
        s = o.sag ? -0.3 * Math.cos(((x / hx) * Math.PI) / 2) : 0;
      if (o.gap && Math.abs(x - o.gap) < 0.3) continue;
      b.box(
        ((hx * 2) / n) * 0.9,
        0.07,
        hz * 2 + rr(b, 0, 0.14),
        pick(b, ['#a88a68', '#94785a', '#b39775', '#85694f']),
        x,
        y - 0.04 + s,
        rr(b, -0.04, 0.04),
        [0, rr(b, -0.02, 0.02), o.sag ? 0.1 * Math.sin(((x / hx) * Math.PI) / 2) : 0],
        { vary: 0.07 }
      );
    }
  });
  M(b, () => {
    for (const z of [-hz + 0.12, hz - 0.12])
      if (o.sag)
        b.tube(
          [
            [-hx, y - 0.17, z],
            [0, y - 0.46, z],
            [hx, y - 0.17, z]
          ],
          0.06,
          0.06,
          IRON
        );
      else b.box(hx * 2, 0.16, 0.1, IRON, 0, y - 0.16, z);
  });
};
const walk = k => b => {
  deckOf(b, 3, 0.8, DECK, k === 'sag' ? { sag: 1, gap: 0.4 } : {});
  legs(b, 2.75, 0.68, DECK - 0.22);
  b.solid(6, DECK, 1.6, 0, DECK - 0.2);
  if (k === 'sag') {
    b.col.length = 0;
    W(b, () => {
      for (const z of [-0.76, 0.76]) {
        for (const x of [-2.9, -1.4, 0, 1.4, 2.9])
          b.beam(
            [x, DECK - 0.2 - (k ? 0.25 * Math.cos((x / 3) * 1.57) : 0), z],
            [x, DECK + 1 - 0.2 * Math.cos((x / 3) * 1.57), z],
            0.06,
            '#8a6d55'
          );
        for (let i = 0; i < 4; i++) {
          const x = -2.9 + i * 1.45;
          rope(
            b,
            [x, DECK + 0.9 - 0.2 * Math.cos((x / 3) * 1.57), z],
            [x + 1.45, DECK + 0.9 - 0.2 * Math.cos(((x + 1.45) / 3) * 1.57), z],
            0.12,
            0.03
          );
        }
        b.rail([-3, DECK - 0.3, z], [3, DECK - 0.3, z], 1.1);
      }
    });
    on(b, [0.9, DECK - 0.2, 0.1], [-Math.PI / 2, 0, 0.3], () =>
      corr(b, -0.5, 0.5, -0.4, 0.4, '#8d6a55', { mt: MT.METAL })
    );
  } else for (const z of [-0.76, 0.76]) railing(b, [-3, z], [3, z], DECK);
  if (k === 'lamp') {
    M(b, () =>
      b.tube(
        [
          [0, DECK - 0.2, -0.8],
          [0, DECK + 2.3, -0.8],
          [0.1, DECK + 2.5, -0.75],
          [0.1, DECK + 2.45, -0.1]
        ],
        0.045,
        0.04,
        IRON
      )
    );
    stormLamp(b, 0.1, DECK + 2.42, -0.1, 1.1, 1.6);
  }
  if (k === 'tarp') {
    b.box(1.1, 0.7, 0.05, '#b39a7a', 0.2, DECK + 0.5, 0.84, [0, 0, -0.06]);
    cloth(
      b,
      (u, v) => [
        -1.3 + 3 * u,
        DECK - 0.15 - v * (1.2 - 0.5 * u) - 0.2 * Math.sin(u * 3.14),
        0.86 + 0.12 * Math.sin(u * 7) * v
      ],
      12,
      6,
      '#8f7f62',
      { th: 0.012, sway: 0.06 }
    );
  }
};
export const stairs = (b, x0, x1, y0, y1, z, w) => {
  const n = Math.ceil((y1 - y0) / 0.3);
  W(b, () => {
    for (let i = 0; i < n; i++) {
      const t = (i + 0.5) / n;
      b.box(
        Math.abs(x1 - x0) / n + 0.06,
        0.07,
        w,
        pick(b, ['#93785b', '#a48a6a', '#7f654c']),
        x0 + (x1 - x0) * t,
        y0 + ((y1 - y0) * (i + 1)) / n - 0.035,
        z
      );
    }
  });
  M(b, () => {
    for (const q of [-1, 1]) {
      b.beam([x0, y0 - 0.05, z + (q * w) / 2], [x1, y1 - 0.12, z + (q * w) / 2], 0.07, IRON);
      for (let i = 0; i <= 4; i++) {
        const t = i / 4;
        b.beam(
          [x0 + (x1 - x0) * t, y0 + (y1 - y0) * t, z + (q * w) / 2],
          [x0 + (x1 - x0) * t, y0 + (y1 - y0) * t + 0.95, z + (q * w) / 2],
          0.025,
          IRON
        );
      }
      b.beam([x0, y0 + 0.95, z + (q * w) / 2], [x1, y1 + 0.95, z + (q * w) / 2], 0.03, '#8a6455');
      b.rail([x0, y0, z + (q * w) / 2], [x1, y1, z + (q * w) / 2], 0.95);
    }
  });
};
export const planksWall = (b, x0, x1, y0, y1, cols, o = {}) =>
  W(b, () => {
    const n = Math.round((x1 - x0) / (o.w || 0.24));
    for (let i = 0; i < n; i++) {
      const x = x0 + ((i + 0.5) * (x1 - x0)) / n,
        h = o.top ? o.top(x) : y1;
      b.box(((x1 - x0) / n) * 0.95, h - y0, 0.06, pick(b, cols), x, (h + y0) / 2, rr(b, -0.01, 0.01), [0, 0, 0], {
        vary: 0.07
      });
    }
  });
const fence = (L, fn) => b => {
  fn(b, L / 2);
  b.solid(L, 1.9, 0.2);
  for (let i = 0; i < 6; i++)
    tuftOf(b, rr(b, -L / 2, L / 2), 0, rr(b, 0.1, 0.3) * (b.R() < 0.5 ? -1 : 1), 12, rr(b, 0.3, 0.6));
};
const fposts = (b, h, step = 2.4, hh = 2, c = '#7a6453') =>
  W(b, () => {
    for (let x = -h; x <= h + 0.01; x += step) b.box(0.13, hh, 0.13, c, x, hh / 2, -0.09);
  });
export const tv = (b, x, y, z, s = 1, yaw = 0, o = {}) =>
  on(b, [x, y, z], [o.tilt || 0, yaw, 0], () => {
    W(b, () => b.box(0.9 * s, 0.7 * s, 0.55 * s, o.col || pick(b, ['#8a6a4f', '#6f5a4c', '#7c7368']), 0, 0.37 * s, 0));
    made(b, 1.1, () => {
      b.box(0.6 * s, 0.5 * s, 0.03, '#2c2a2b', -0.1 * s, 0.39 * s, 0.275 * s);
      b.add(
        new THREE.SphereGeometry(0.5 * s, ...(light.on ? [9, 3] : [14, 8]), 0, TAU, 0, 0.62),
        o.lit ? '#9fd0c8' : '#6f7c7c',
        [-0.1 * s, 0.39 * s, 0.29 * s - 0.44 * s * 0.9],
        [Math.PI / 2, 0, 0],
        [0.9, 0.98, 0.76],
        0,
        o.lit ? 1 : 0.04,
        0.02
      );
    });
    ink(b, 0, () => {
      for (const k of [0.52, 0.36])
        b.cyl(0.045 * s, 0.045 * s, 0.04, '#cbbf9f', 0.32 * s, k * s, 0.29 * s, [Math.PI / 2, 0, 0], { seg: 9 });
      for (let i = 0; i < 4; i++) b.box(0.14 * s, 0.015, 0.02, DARK, 0.32 * s, (0.16 + i * 0.035) * s, 0.285 * s);
      if (o.ears) for (const q of [-1, 1]) b.beam([0, 0.72 * s, 0], [q * 0.35 * s, 1.25 * s, -0.05], 0.012, '#a8a298');
    });
  });
export const radioBox = (b, x, y, z, yaw) =>
  on(b, [x, y, z], yaw, () => {
    b.box(0.6, 0.36, 0.22, '#8c7860', 0, 0.18, 0);
    b.cyl(0.11, 0.11, 0.03, DARK, -0.15, 0.17, 0.115, [Math.PI / 2, 0, 0], { seg: 12 });
    b.box(0.24, 0.07, 0.02, '#d2c7a2', 0.13, 0.25, 0.115);
    b.beam([0.25, 0.36, 0], [0.45, 0.8, 0], 0.01, '#a8a298');
  });
export const oildrum = (b, x, z, col, o = {}) => drum(b, 0.42, 1.25, x, 0, z, col, o.r);
export const tiresUp = (b, x, z, n, R = 0.5) => {
  for (let i = 0; i < n; i++)
    tire(b, x + rr(b, -0.06, 0.06), R * 0.3 + i * R * 0.58, z + rr(b, -0.06, 0.06), [Math.PI / 2, 0, b.R() * 6], R);
};
export const pallet = (b, y, s = 1) =>
  W(b, () => {
    for (const z of [-0.52, 0, 0.52])
      for (const x of [-0.6, 0, 0.6]) b.box(0.16, 0.12, 0.12, '#9c7c58', x * s, y + 0.07, z * s);
    for (const z of [-0.52, 0, 0.52]) b.box(1.36 * s, 0.03, 0.13, '#a8865f', 0, y + 0.145, z * s);
    for (let i = 0; i < 7; i++)
      b.box(
        0.15,
        0.035,
        1.2 * s,
        pick(b, ['#b08d64', '#a07e58', '#bb9a70']),
        (i / 6 - 0.5) * 1.22 * s,
        y + 0.175,
        0,
        [0, 0, 0],
        { vary: 0.07 }
      );
  });
export const tower4 = (b, r0, r1, y0, y1, n, c, r = 0.05) =>
  M(b, () => {
    const at = (i, k) => {
      const t = i / n,
        q = r0 + (r1 - r0) * t;
      return [(k === 0 || k === 3 ? -1 : 1) * q, y0 + (y1 - y0) * t, (k < 2 ? -1 : 1) * q];
    };
    for (let k = 0; k < 4; k++) {
      b.beam(at(0, k), at(n, k), r * 1.5, c);
      for (let i = 0; i < n; i++) {
        b.beam(at(i, k), at(i + 1, (k + 1) % 4), r * 0.7, c);
        b.beam(at(i + 1, k), at(i + 1, (k + 1) % 4), r * 0.7, c);
      }
    }
  });
const silo = b => {
  P(b, () => {
    const pr = [
      [0.01, 1.5],
      [0.28, 1.5],
      [0.3, 1.75],
      [1.3, 3.5],
      [1.3, 7.3],
      [1.26, 7.45],
      [0.45, 8.15],
      [0.45, 8.5],
      [0.01, 8.55]
    ].map(p => new THREE.Vector2(...p));
    b.add(new Turned(pr, 26), '#a4988d');
  });
  M(b, () => {
    for (const y of [3.5, 4.8, 6.1, 7.35]) b.add(new Ring(1.31, 0.05, 6, 26), IRON, [0, y, 0], [Math.PI / 2, 0, 0]);
    for (let i = 0; i < 4; i++) {
      const a = (i * TAU) / 4 + 0.785,
        c = Math.cos(a) * 1.3,
        s = Math.sin(a) * 1.3,
        a2 = a + TAU / 4,
        c2 = Math.cos(a2) * 1.3,
        s2 = Math.sin(a2) * 1.3;
      b.cyl(0.09, 0.09, 4.4, '#8a6455', c, 2.2, s);
      b.cyl(0.26, 0.3, 0.12, '#8a6455', c, 0.06, s);
      b.beam([c, 0.4, s], [c2, 3.2, s2], 0.035, IRON);
      b.beam([c2, 0.4, s2], [c, 3.2, s], 0.035, IRON);
    }
    b.tube(
      [
        [0.2, 8.5, 0],
        [0.5, 9, 0],
        [1.3, 8.9, 0],
        [1.42, 8, 0],
        [1.42, 3.6, 0]
      ],
      0.05,
      0.05,
      '#8a6455'
    );
  });
  for (let i = 0; i < 12; i++)
    on(b, [0, 0, 0], b.R() * TAU, () =>
      on(b, [0, 0, 1.302], 0, () =>
        blot(b, 0, rr(b, 3.7, 7.1), rr(b, 0.15, 0.35), rr(b, 0.2, 0.5), pick(b, [RUST, RUST2]), 0.01)
      )
    );
  b.post(1.35, 8.4);
  beds(b, 1.3, 1.3, 7);
};
const brick = (b, x, z, hx, hz, y0, y1, top = 1) =>
  St(b, () => {
    b.box(hx * 2 - 0.02, y1 - y0, hz * 2 - 0.02, '#8a5a4a', x, (y0 + y1) / 2, z);
    if (b.far) return;
    const n = Math.round((y1 - y0) / 0.2);
    ink(b, 0, () => {
      for (let i = 0; i < n; i++) {
        const y = y0 + ((i + 0.5) * (y1 - y0)) / n,
          m = 3;
        for (let k = 0; k < m; k++)
          for (const q of [-1, 1]) {
            const o = ((k + (i % 2) * 0.5) / m - 0.42) * 2;
            b.add(
              new THREE.BoxGeometry(((hx * 2) / m) * 0.88, 0.155, 0.03),
              pick(b, ['#a8604c', '#96543f', '#b56f58', '#8a4c3b']),
              [x + o * hx * 0.92, y, z + q * hz]
            );
            b.add(
              new THREE.BoxGeometry(0.03, 0.155, ((hz * 2) / m) * 0.88),
              pick(b, ['#a8604c', '#96543f', '#b56f58']),
              [x + q * hx, y, z + o * hz * 0.92]
            );
          }
      }
    });
    b.box(hx * 2 + 0.16, 0.2, hz * 2 + 0.16, '#96543f', x, y1, z);
  });

// ---- what the junk store keeps on its roof, and what dangles under its name
export const hoard = b => {
  crateBox(b, 1.2, -1.15, 2.85, 0.75, 0.07, { col: '#5f9a92', frame: '#8a6c50' });
  crateBox(b, 1.15, 1.25, 2.85, 0.65, -0.1, { col: '#d0a044', frame: '#8a6c50' });
  crateBox(b, 1.1, 0.1, 2.85, -0.75, 0.15, { col: '#b5583e', frame: '#7d6148' });
  drum(b, 0.36, 1.05, 0.06, 2.85, 0.65, '#c8603a');
  tv(b, -1.2, 4.05, 0.75, 1, -0.14, { col: '#8a5a3c' });
  tire(b, 1.3, 4.1, 0.6, [0, 0.4, 0.06], 0.5);
  tire(b, 1.22, 4.36, 0.66, [0.05, 1, -0.05], 0.48);
  // a wheel somebody meant to mend, leaning on the barrel
  on(b, [0.2, 4.45, 0.5], [-0.22, 0.3, 0], () => {
    made(b, MT.BARK, () => b.add(new Ring(0.5, 0.035, 6, 26), '#2f2a29'));
    M(b, () => {
      b.cyl(0.05, 0.05, 0.14, '#a39b90', 0, 0, 0, [Math.PI / 2, 0, 0], { seg: 8 });
      for (let i = 0; i < 7; i++) {
        const t = (i / 7) * TAU;
        b.beam([0, 0, 0], [Math.cos(t) * 0.49, Math.sin(t) * 0.49, 0], 0.009, '#c2baaa', { seg: 4 });
      }
    });
  });
  // an umbrella that keeps off half the rain
  on(b, [-0.35, 3.9, -0.85], [0.16, 0.3, -0.2], () => {
    W(b, () => b.beam([0, -0.9, 0], [0, 1.55, 0], 0.03, '#6d4a34', { seg: 7 }));
    cloth(
      b,
      (u, v) => {
        const t = u * TAU,
          r = v * 1.05,
          k = 1 - 0.1 * Math.abs(Math.sin(t * 4)) * v;
        return [Math.cos(t) * r * k, 1.5 - v * v * 0.5, Math.sin(t) * r * k];
      },
      16,
      3,
      (u, v) => {
        const i = Math.floor(u * 8);
        return i === 5 ? null : i % 2 ? '#f0dfb8' : '#c8503a';
      },
      { th: 0.01, sway: 0.03, under: '#8a5a44' }
    );
  });
  // pots, cans and a boot on strings
  for (const [x, l, k] of [
    [-0.25, 0.2, 0],
    [0.1, 0.3, 1],
    [0.45, 0.16, 2],
    [0.85, 0.32, 0],
    [1.25, 0.2, 3],
    [1.6, 0.28, 1]
  ])
    on(b, [x, 2.72, 2.34], [0, 0, rr(b, -0.08, 0.08)], () => {
      b.beam([0, 0, 0], [0, -l, 0], 0.008, '#cbb58a', { seg: 4 });
      M(b, () => {
        if (!k)
          b.cyl(0.075, 0.07, 0.17, pick(b, ['#c8503a', '#4f8f88', '#e0b04a']), 0, -l - 0.08, 0, [0, 0, 0], { seg: 10 });
        else if (k === 1) {
          b.cyl(0.13, 0.1, 0.1, '#8c8f92', 0, -l - 0.2, 0.01, [Math.PI / 2, 0, 0], { seg: 12 });
          b.beam([0, -l - 0.1, 0], [0, -l + 0.02, 0], 0.016, '#5b4a3c', { seg: 5 });
        } else if (k === 2) {
          b.cyl(0.03, 0.11, 0.14, '#c9973c', 0, -l - 0.06, 0, [0, 0, 0], { seg: 12 });
          b.blob(0.03, '#5b4a3c', 0, -l - 0.14, 0, [1, 1, 1], { rough: 0 });
        } else {
          b.box(0.1, 0.2, 0.11, '#7a4a30', 0, -l - 0.1, 0);
          b.box(0.1, 0.08, 0.22, '#7a4a30', 0, -l - 0.19, 0.06);
          b.box(0.11, 0.025, 0.24, '#2f2421', 0, -l - 0.24, 0.06);
        }
      });
    });
  // hub caps on the side that the path goes by
  for (const q of [-1, 1])
    face(b, (q * Math.PI) / 2, q * 2.2, 0, () =>
      M(b, () => {
        for (const [x, y, r, c] of [
          [q * -0.95, 1.2, 0.24, '#b4aea2'],
          [q * -0.4, 0.95, 0.2, '#c9a24a'],
          [q * -0.42, 1.55, 0.17, '#9aa7a6']
        ]) {
          b.cyl(r * 0.8, r, 0.05, c, x, y, 0.06, [Math.PI / 2, 0, 0], { seg: 16 });
          b.cyl(r * 0.25, r * 0.34, 0.04, '#6b6358', x, y, 0.1, [Math.PI / 2, 0, 0], { seg: 10 });
        }
      })
    );
  // a raised floor and two shelves of finds behind the counter
  W(b, () => {
    slab(b, -2.1, 2.1, 0.9, 0.96, -1.95, 1.9, '#6d5745');
    for (const y of [1.45, 2.05]) b.box(2.9, 0.05, 0.4, '#8a6c50', 0.6, y, -1.5);
    for (const x of [-0.8, 0.6, 2]) b.box(0.07, 1.7, 0.36, '#7d6148', x, 1.75, -1.55);
  });
  for (const [i, y] of [0.96, 1.475, 2.075].entries())
    for (let k = 0; k < 6; k++) {
      const x = -0.5 + k * 0.44 + rr(b, -0.05, 0.05),
        q = (k * 2 + i) % 5,
        c = pick(b, ['#c8503a', '#4f8f88', '#e0b04a', '#d9823c', '#7a5a8a', '#f0dfb8']);
      if (!q) bottle(b, x, y, -1.4, 0.34, c);
      else if (q === 1) made(b, MT.PAINT, () => b.cyl(0.11, 0.11, 0.26, c, x, y + 0.13, -1.4, [0, 0, 0], { seg: 9 }));
      else if (q === 2)
        for (let j = 0; j < 3; j++)
          b.box(
            0.07,
            0.3 - j * 0.03,
            0.2,
            pick(b, ['#c8503a', '#4f8f88', '#e0b04a']),
            x - 0.08 + j * 0.08,
            y + 0.15 - j * 0.015,
            -1.4
          );
      else if (q === 3) W(b, () => b.box(0.32, 0.24, 0.26, c, x, y + 0.12, -1.4, [0, rr(b, -0.3, 0.3), 0]));
      else on(b, [x, y + 0.13, -1.38], 0, () => M(b, () => b.add(new Ring(0.1, 0.035, 6, 14), c)));
    }
  radioBox(b, 1.5, 1.1, 2.55, -0.25);
  M(b, () => {
    b.cyl(0.13, 0.16, 0.2, '#4f8f88', -0.35, 1.2, 2.7, [0, 0, 0], { seg: 12 });
    b.beam([-0.22, 1.18, 2.7], [-0.08, 1.3, 2.7], 0.022, '#4f8f88', { seg: 6 });
  });
};
// junk: the First Camp's own store, with its finds on show. Ripio's has a keeper and shelves that do more
export const hut = (name, tilt, h0, awn, shut, junk) => b => {
  const hx = 2.2,
    hz = 2;
  for (const [a, x, z, h] of sides4(hx, hz))
    if (a)
      face(b, a, x, z, () =>
        planksWall(
          b,
          -h,
          h,
          0,
          2.7,
          junk
            ? ['#a98a66', '#9b7c5a', '#6f9a90', '#b39573', '#a98a66', '#b8674a', '#c9a45c']
            : ['#a98a66', '#9b7c5a', '#b39573']
        )
      );
  face(b, 0, 0, hz, () => {
    planksWall(b, -hx, -0.5, 0, 2.7, ['#a98a66', '#9b7c5a', '#b39573']);
    planksWall(b, 1.85, hx, 0, 2.7, ['#a98a66', '#9b7c5a']);
    planksWall(b, -0.5, 1.85, 2.25, 2.7, ['#a98a66']);
    door(b, -1.35, 0, 0.9, 1.9, '#8c6b4f');
    for (const x of [-0.45, 1.85]) b.box(0.14, 2.7, 0.14, '#7d6148', x, 1.35, 0);
    cloth(
      b,
      (u, v) => [-0.45 + 2.4 * u, 2.75 - 0.55 * v - 0.05 * Math.sin(u * 3.14), 0.14 + 0.05 * Math.sin(u * 9 + v)],
      10,
      3,
      awn,
      { th: 0.012, sway: 0.02 }
    );
  });
  // the name stands up on the edge of the roof, on boards as wide as the word: pale letters on dark wood, to be read from across the yard
  on(b, [0, 2.86, hz + 0.1], [-0.05, 0, tilt], () => {
    const L = name.length * h0 * 0.92 + 0.5;
    b.mt = 2;
    for (const [i, y] of [0.12, 0.36, 0.6].entries())
      board(
        b,
        [-L / 2 - 0.05 * i, y, 0],
        [L / 2 + 0.07 * (1 - i), y + 0.01, 0],
        0.235,
        0.05,
        ['#4a3528', '#54402f', '#463226'][i]
      );
    for (const e of [-1, 1]) {
      board(b, [e * L * 0.36, -0.55, -0.055], [e * L * 0.36, 0.86, -0.055], 0.11, 0.06, '#7d6148');
      b.beam([e * L * 0.36, 0.62, -0.09], [e * L * 0.36, -0.02, -0.62], 0.03, '#7d6148', { seg: 7 });
    }
    board(b, [-L / 2 - 0.12, 0.76, 0.035], [L / 2 + 0.1, 0.74, 0.035], 0.07, 0.05, awn);
    scrap(b, name, -(name.length * h0 * 0.92 * 1.0 + 0.02) / 2, 0.36 - h0 / 2, h0, {
      z: 0.07,
      step: 1,
      seed: 3,
      wild: 0.55,
      cols: ['#fff3d6', '#ffe2a0', '#f8ecd0']
    });
  });
  W(b, () => {
    slab(b, -hx, hx, 0, 0.06, -hz, hz, '#6d5745');
    slab(b, -0.6, 2, 0.0, 1, 2.1, 2.9, '#a07f5b');
    slab(b, -0.7, 2.1, 1, 1.1, 2.0, 3, '#b7966e');
    slab(b, -hx - 0.08, hx + 0.08, 2.7, 2.85, -hz - 0.08, hz + 0.08, '#8a6c50');
    for (let i = 0; i < 4; i++) b.box(2.5, 0.06, 0.04, '#8a6c50', 0.7, 0.15 + i * 0.24, 2.92);
  });
  for (const [a, x, z] of [
    [-Math.PI / 2, -hx, 0],
    [Math.PI / 2, hx, 0]
  ])
    face(b, a, x, z, () => {
      win(b, -0.9, 1.5, 0.8, 1);
      for (const k of [-0.1, 0.35, 0.8]) poster(b, k, 2.1, 0.34, 0.42);
    });
  crateBox(b, 0.5, 0.2, 1.1, 2.4, 0.2);
  bottle(b, 1.2, 1.1, 2.4, 0.35, '#6d8a62');
  bottle(b, 1.45, 1.1, 2.5, 0.28, '#a8703c');
  if (!junk) {
    crateBox(b, 1.25, -1.1, 2.85, 0.8, 0.05);
    crateBox(b, 1.25, 1.2, 2.85, 0.7, -0.08);
    crateBox(b, 1.25, 1.1, 2.85, -1, 0.1);
    crateBox(b, 1.15, -1.1, 2.85, -0.9, -0.05);
    crateBox(b, 1.1, 0, 4.08, -0.3, 0.2);
  }
  if (!shut) stormLamp(b, -0.35, 2.3, 2.3, 0.8, 1.4);
  ivy(b, hx, 2.6, -1, 1.2, 1.8, 'z', { out: 1 });
  b.solid(4.5, 2.85, 4.1);
  b.solid(2.8, 1.1, 1, 0.7, -1, 2.5);
  beds(b, hx, hz, 8);
  if (shut) {
    face(b, 0, 0, hz, () =>
      W(b, () => {
        for (let i = 0; i < 6; i++)
          b.box(
            2.5,
            0.2,
            0.05,
            pick(b, ['#8a6c50', '#7a5c3e', '#9b7c5a']),
            0.68,
            1.22 + i * 0.19,
            0.1,
            [0, 0, (b.R() - 0.5) * 0.05],
            { vary: 0.08 }
          );
        b.box(0.16, 1.3, 0.05, '#6d5239', 0.2, 1.7, 0.15, [0, 0, 0.7]);
      })
    );
  }
};
export const YARD = {
  'shed-tin': b => {
    const T = ['#a8a2a0', '#9b8f93', '#8f8a8b', '#b0958c'];
    for (const [a, x, z, h] of sides4(1.15, 1))
      face(b, a, x, z, () => {
        corr(b, -h, h, 0, a === 0 ? 2.1 : 2.1, T, { mt: MT.METAL, sheet: 0.6 });
        if (a === 0) door(b, 0.3, 0, 0.75, 1.75, '#8f8378');
      });
    pitch(b, -1.35, 1.35, 2.05, 1.25, 2.4, -1.2, ['#a58a8c', '#9b7468', '#a9a3a6'], { mt: MT.METAL, sheet: 0.7 });
    beds(b, 1.15, 1, 6);
    b.solid(2.35, 2.25, 2.1);
  },
  'junk-store': hut('JUNK STORE', 0.015, 0.42, '#c79a7c'),
  'hut-packs': hut('PACKS', -0.025, 0.48, '#5f8f7e'),
  'hut-slings': hut('SLINGS', 0.03, 0.48, '#c8503a'),
  'hut-shut': hut('SHUT', -0.05, 0.46, '#8f8064', 1),
  'oops-trailer': b => {
    const hx = 3,
      hz = 1.25,
      G = ['#5f6a4c', '#66714f'];
    for (const [a, x, z, h] of sides4(hx, hz))
      face(b, a, x, z, () => {
        corr(b, -h, h, 0.62, 2.85, G, { sheet: 1.1, pitch: 0.5, deep: 0.02 });
        if (a === 0 || a === Math.PI) {
          {
            const mm = b.m.clone().multiply(new THREE.Matrix4().makeScale(1, 1, 0.16)),
              old = b.m;
            const fat = (g, r, c, z) => {
              b.m = mm;
              made(b, MT.PLAIN, () => {
                b.tube(
                  g.map(p => [p[0], p[1], z / 0.16]),
                  r,
                  r,
                  c,
                  { per: 3 }
                );
                for (const p of [g[0], g[g.length - 1]])
                  b.add(new THREE.SphereGeometry(r, 12, 8), c, [p[0], p[1], z / 0.16]);
              });
              b.m = old;
            };
            const L = {
              O: [
                [0.5, 0],
                [0.06, 0.35],
                [0.06, 0.75],
                [0.5, 1.05],
                [0.92, 0.75],
                [0.92, 0.35],
                [0.5, 0]
              ],
              P: [
                [0.15, -0.1],
                [0.1, 0.95],
                [0.6, 1.08],
                [0.92, 0.8],
                [0.6, 0.48],
                [0.3, 0.46]
              ],
              S: [
                [0.85, 0.95],
                [0.45, 1.05],
                [0.12, 0.78],
                [0.5, 0.52],
                [0.86, 0.28],
                [0.45, 0],
                [0.08, 0.1]
              ]
            };
            [...'OOPS'].forEach((c, i) => {
              const g = L[c].map(p => [-2.35 + i * 1.16 + p[0] * 1.05, 1.02 + p[1] * 1.3]);
              fat(g, 0.27, '#26221f', 0.02);
              fat(g, 0.19, '#d9ac84', 0.05);
              fat(
                g.slice(1, 3).map(p => [p[0] - 0.05, p[1] + 0.05]),
                0.03,
                '#f3dfc6',
                0.085
              );
            });
          }
          ink(b, 0, () => {
            word(b, 'RAW', 1.9, 2.4, 0.25, 0.018, '#2b2622', 0.03);
          });
        } else if (x > 0) {
          M(b, () => {
            for (const k of [-0.55, 0.55]) b.cyl(0.03, 0.03, 2, '#8f857b', k, 1.72, 0.07, [0, 0, 0], { seg: 7 });
            b.box(0.04, 2, 0.03, '#33382a', 0, 1.72, 0.03);
          });
          poster(b, -0.3, 1.9, 0.4, 0.55, '#9da37e');
          poster(b, 0.3, 1.5, 0.4, 0.5, '#cdbfa0');
          word(b, 'BKTZ', -0.95, 0.85, 0.3, 0.02, '#25211e', 0.03);
        }
      });
    P(b, () => {
      b.box(hx * 2 + 0.1, 0.1, hz * 2 + 0.1, '#737d55', 0, 2.88, 0);
      b.box(hx * 2, 0.14, hz * 2, '#3c3a33', 0, 0.58, 0);
      for (const x of [-hx, hx]) for (const z of [-hz, hz]) b.box(0.12, 2.3, 0.12, '#4d563e', x, 1.72, z);
      ink(b, 0, () => {
        for (let i = 1; i < 5; i++) b.box(0.03, 0.012, hz * 2, '#596243', -hx + i * 1.2, 2.94, 0);
      });
    });
    for (const x of [-0.55, 0.5]) for (const q of [-1, 1]) wheel(b, x, 0.38, q * 1.02, 0.4, { out: q, flat: 1 });
    M(b, () => {
      for (const z of [-0.8, 0.8]) b.box(0.12, 0.6, 0.12, IRON, -2.5, 0.3, z);
      b.beam([hx, 0.55, 0], [hx + 1, 0.5, 0], 0.05, IRON);
    });
    ivy(b, -2.4, 2.9, hz, 1.3, 2, 'x', { out: 1 });
    ivy(b, 2.6, 2.9, hz, 0.7, 1.5, 'x', { out: 1 });
    moss(b, 1.5, 2.94, -0.4, 0.9, 0.5, 0.2);
    b.solid(6.1, 2.95, 2.6);
    beds(b, hx, hz, 9, 0.55);
  },
  'radio-hut': b => {
    const hx = 1.7,
      hz = 1.6,
      C = ['#8c7d5e', '#7d6f55', '#97886a'];
    for (const [a, x, z, h] of sides4(hx, hz))
      face(b, a, x, z, () => {
        planksWall(b, -h, h, 0, 2.5, C);
        if (!a) {
          door(b, 0.55, 0, 0.85, 1.9, '#b09a86');
          poster(b, -0.45, 1.6, 0.5, 0.65, '#d6ccb4');
        } else if (x) {
          win(b, 0, 1.5, 1.1, 0.8);
          b.box(1.5, 0.07, 0.3, '#6a5648', 0, 1, 0.12);
        }
      });
    pitch(b, -2, 2, 2.4, 1.95, 3, -1.9, ['#8f8279', '#7f746d', '#9a7d6c'], { mt: MT.METAL });
    on(b, [0.5, 2.85, 0.5], [-1.42, 0, 0.3], () => corr(b, -0.6, 0.6, -0.5, 0.5, '#857a72', { mt: MT.METAL }));
    M(b, () => {
      const c = '#a39a90';
      b.beam([0.9, 2.7, -0.6], [0.9, 5.6, -0.6], 0.035, c);
      b.beam([-0.2, 5, -0.9], [2, 5.4, -0.3], 0.02, c);
      for (let i = 0; i < 6; i++) {
        const t = i / 5;
        b.beam(
          [-0.2 + 2.2 * t - 0.1, 5 + 0.4 * t, -0.9 + 0.6 * t - 0.5 + 0.2 * t],
          [-0.2 + 2.2 * t + 0.1, 5 + 0.4 * t, -0.9 + 0.6 * t + 0.5 - 0.2 * t],
          0.014,
          c
        );
      }
      b.tube(
        [
          [-1.2, 2.7, 0.4],
          [-1.3, 3.4, 0.5],
          [-1.1, 4, 0.7]
        ],
        0.02,
        0.012,
        c
      );
      rope(b, [0.9, 5.3, -0.6], [-1.2, 2.9, -1], 0.2, 0.012, '#2a2626');
    });
    ivy(b, hx, 2.4, 0.6, 1.4, 1.7, 'z', { out: 1 });
    moss(b, 1.7, 0.1, 0.9, 0.4, 0.7, 0.1);
    b.solid(3.5, 2.75, 3.3);
    beds(b, hx, hz, 9, 0.6);
  },
  shack: b => {
    const hx = 2.3,
      hz = 2,
      C = ['#8b6a5c', '#6e7263', '#a39a8b', '#8a7c62', '#9b9f98', '#7b5d52', '#7f8058'];
    for (const [a, x, z, h] of sides4(hx, hz))
      face(b, a, x, z, () => {
        const g = x ? q => 2.2 + 1.25 * (1 - Math.abs(q) / h) : null;
        planksWall(b, -h, h, 0, 2.2, ['#77685a', '#6c5d50'], { top: g, w: 0.5 });
        P(b, () => {
          for (let i = 0; i < 8; i++)
            for (let j = 0; j < 2; j++) {
              const w = h / 4,
                X = -h + (i + 0.5) * w;
              if (i > 7) break;
              if (b.R() < 0.35)
                corr(b, X - w / 2, X + w / 2, j * 1.05 + 0.05, j * 1.05 + 1.1, pick(b, C), { mt: MT.METAL });
              else
                b.box(w * 0.98, 1.06, 0.04, pick(b, C), X, j * 1.05 + 0.57, 0.05 + b.R() * 0.02, [
                  0,
                  0,
                  rr(b, -0.02, 0.02)
                ]);
            }
        });
        on(b, [0, 0, 0.09], 0, () => {
          if (!a) {
            door(b, 0.9, 0, 0.85, 1.8, '#a8968a');
            win(b, -0.9, 1.35, 0.8, 0.6);
            word(b, 'LOSE', -1.32, 0.5, 0.34, 0.025, '#2d2826', 0.03);
          } else if (x > 0) {
            win(b, 0.8, 1.4, 0.8, 0.8);
            poster(b, -0.5, 1.4, 0.5, 0.65, '#d9c478');
          } else win(b, 0, 1.4, 0.7, 0.6);
        });
      });
    for (const q of [-1, 1])
      pitch(b, -2.6, 2.6, 2.1, q * 2.25, 3.5, 0, ['#8d8a80', '#a38f74', '#8c5f50', '#a5a399', '#6f7256'], {
        mt: MT.METAL,
        sheet: 0.87
      });
    P(b, () => {
      for (const [x, z, c] of [
        [-1, 1.1, '#b9b6ab'],
        [0.5, 1.3, '#5b6570'],
        [1.5, 0.8, '#a98474']
      ]) {
        const y = 2.1 + 1.4 * (1 - z / 2.25) + 0.08;
        on(b, [x, y, z], [Math.atan2(1.4, 2.25), 0, 0], () => b.box(0.9, 0.03, 0.7, c, 0, 0, 0));
      }
      b.beam([-2.6, 3.53, 0], [2.6, 3.53, 0], 0.07, '#7b6a5d');
    });
    ivy(b, hx, 2.1, 1, 1.6, 1.9, 'z', { out: 1 });
    ivy(b, -hx, 2.1, -0.3, 1.8, 1.8, 'z', { out: -1 });
    b.solid(4.8, 2.3, 4.2);
    b.solid(4.8, 3.3, 1.6, 0, 2);
    beds(b, hx, hz, 12, 0.7);
  },
  'containers-tall': stackOf('#b5623f', '#4f6a70'),
  'stacked-containers': stackOf('#bd6a42', '#416553'),
  'containers-red': b => {
    box20(b, 0, 0, -1.35, '#a8503f');
    box20(b, 0.5, 0, 1.35, '#9c4a3b');
    M(b, () => {
      for (const [x, z] of [
        [-1, 1.3],
        [1.4, -1.2],
        [1.8, 1.5]
      ])
        b.box(0.9, 0.02, 0.6, '#a39f98', x, 2.33, z, [0, 0.3, 0]);
    });
    beds(b, 3.2, 2.5, 9);
  },
  'containers-stack': b => {
    box20(b, 0, 0, 1.3, '#6f9a94');
    box20(b, 0.2, 0, -1.3, '#7a5048');
    box20(b, -0.5, 2.3, -0.2, '#b08a5e', { a: 0.0 });
    for (const [x, y, z] of [
      [-1.5, 4.62, -0.1],
      [1, 4.62, 0.3],
      [2, 2.32, 1.6],
      [-2.4, 2.32, 1.8]
    ])
      moss(b, x, y, z, 0.6, 0.4, 0.3);
    beds(b, 3.2, 2.5, 9);
  },
  'container-open': b => {
    box20(b, 0, 0, 0, '#a8603f', { open: 1 });
    beds(b, 3, 1.2, 6);
  },
  garage: b => {
    const hx = 2.7,
      hz = 2.5,
      C = '#bd9a86';
    St(b, () => {
      for (const [a, x, z, h] of sides4(hx, hz))
        face(b, a, x, z, () => {
          if (!a) {
            slab(b, -h, -1.75, 0, 3.1, -0.16, 0, C);
            slab(b, 1.75, h, 0, 3.1, -0.16, 0, C);
            slab(b, -1.75, 1.75, 2.5, 3.1, -0.16, 0, C);
          } else slab(b, -h, h, 0, 3.1, -0.16, 0, C);
        });
      slab(b, -hx - 0.12, hx + 0.12, 3.1, 3.35, -hz - 0.12, -hz + 0.3, '#a08e7e');
      slab(b, -hx - 0.12, hx + 0.12, 3.1, 3.35, hz - 0.3, hz + 0.12, '#a08e7e');
      slab(b, -hx - 0.12, -hx + 0.3, 3.1, 3.35, -hz, hz, '#a08e7e');
      slab(b, hx - 0.3, hx + 0.12, 3.1, 3.35, -hz, hz, '#a08e7e');
      slab(b, -hx, hx, 2.98, 3.14, -hz, hz, '#a5714c');
    });
    face(b, 0, 0, hz, () => {
      roller(b, 0, 0, 3.4, 2.4, '#9a867a');
      drips(b, -2.5, 2.5, 3.05, 0.9, 10, '#6a5347', 0.01);
    });
    face(b, Math.PI / 2, hx, 0, () => {
      door(b, 1.5, 0, 0.85, 1.95, '#a8b09c');
      poster(b, 0.6, 1.4, 0.5, 0.6, '#b0607a');
      poster(b, -0.5, 2.2, 0.7, 0.8, '#d0857a');
      poster(b, -1.3, 1.9, 0.4, 0.45);
      b.box(0.7, 0.3, 0.02, '#4f8fb5', -1.5, 1.35, 0.02);
      word(b, 'SEND', -1.78, 1.26, 0.16, 0.014, '#e8e4d8', 0.036);
      word(b, 'SMB', 0.1, 1.95, 0.45, 0.04, '#8f86a8', 0.012);
      drips(b, -2.3, 2.3, 3.05, 1, 9, '#6a5347', 0.01);
      for (let i = 0; i < 5; i++) blot(b, rr(b, -2, 2), rr(b, 0.1, 0.6), 0.3, 0.25, '#6a5347', 0.01);
    });
    ivy(b, hx, 3.3, -1.5, 1.6, 1.6, 'z', { out: 1 });
    oildrum(b, -3.2, 1.9, '#8a4a4d');
    moss(b, -1, 3.15, -0.8, 1, 0.7, 0.1);
    b.solid(5.5, 3.35, 5.1);
    b.post(0.45, 1.25, -3.2, 1.9);
    beds(b, hx, hz, 9);
  },
  'chimney-hut': b => {
    const hx = 1.85,
      hz = 1.5,
      C = ['#8d7a5c', '#7c6a50', '#9a8666'];
    for (const [a, x, z, h] of sides4(hx, hz))
      face(b, a, x, z, () => {
        W(b, () => {
          const n = 8;
          for (let i = 0; i < n; i++)
            b.box(h * 2 + 0.04, 0.23, 0.09, pick(b, C), 0, 0.13 + i * 0.24, 0, [0, 0, rr(b, -0.01, 0.01)], {
              vary: 0.07
            });
        });
        if (x) planksWall(b, -h, h, 1.9, 2, C, { top: q => 1.95 + 1.15 * (1 - Math.abs(q) / h) });
        if (!a) {
          door(b, -0.6, 0, 0.85, 1.65, '#75604a');
          win(b, 0.8, 1.1, 0.6, 0.7);
        }
        if (x > 0) {
          win(b, 0.7, 1.1, 0.5, 0.7);
        }
      });
    for (const q of [-1, 1])
      on(b, [0, 1.85, q * 1.75], [Math.atan2(-q * 1.75, 1.3), 0, 0], () =>
        planksWall(b, -2.15, 2.15, 0, 2.2, ['#a08a62', '#8c7650', '#b09a70', '#7c6848'], { w: 0.3, top: () => 2.18 })
      );
    brick(b, hx + 0.32, -0.35, 0.34, 0.42, 0, 1.2);
    brick(b, hx + 0.3, -0.35, 0.26, 0.3, 1.2, 3.7);
    ivy(b, -hx, 1.9, 0.4, 1.5, 1.6, 'z', { out: -1 });
    b.solid(3.9, 2.1, 3.2);
    b.solid(0.7, 3.8, 0.85, hx + 0.32, -1, -0.35);
    b.solid(3.9, 3, 1.3, 0, 2);
    beds(b, hx, hz, 12, 0.65);
  },
  'walk-straight': walk(),
  'walk-lamp': walk('lamp'),
  'walk-sag': walk('sag'),
  'walk-tarp': walk('tarp'),
  // climbs from the ground at -x up to the walkway's height at +x, then on to a little crow's deck
  'walk-stairs': b => {
    stairs(b, -4.2, -1.2, 0, 1.45, 0, 1.5);
    stairs(b, 0.4, 3, 1.45, DECK, 0, 1.5);
    on(b, [-0.4, 0, 0], 0, () => {
      deckOf(b, 0.8, 0.8, 1.45);
      legs(b, 0.7, 0.7, 1.25);
      for (const z of [-0.76, 0.76]) railing(b, [-0.8, z], [0.8, z], 1.45);
    });
    b.solid(1.6, 1.45, 1.6, -0.4, 1.2);
    M(b, () => {
      for (const z of [-0.7, 0.7]) {
        b.box(0.14, DECK - 0.1, 0.14, IRON, 2.9, DECK / 2, z);
        b.box(0.4, 0.12, 0.4, '#8a6d5e', 2.9, 0.05, z);
      }
    });
    b.solid(3.1, 0.9, 1.4, -2.7, -1, 0, 1);
    b.solid(2.6, 2.1, 1.4, 1.7, 1, 0, 1);
    b.col.splice(-2);
    tuftOf(b, -3.5, 0, 0.9, 14, 0.5);
    tuftOf(b, 1, 0, -0.9, 14, 0.5);
  },
  'walk-lookout': b => {
    deckOf(b, 1.6, 1.6, DECK);
    legs(b, 1.45, 1.45, DECK - 0.2);
    b.solid(3.2, DECK, 3.2, 0, DECK - 0.2);
    W(b, () => {
      for (const x of [-1.5, 1.5]) for (const z of [-1.5, 1.5]) b.box(0.13, 2.6, 0.13, '#7d6450', x, DECK + 1.2, z);
    });
    railing(b, [-1.5, -1.5], [1.5, -1.5], DECK);
    railing(b, [1.5, -1.5], [1.5, 1.5], DECK);
    railing(b, [-1.5, -1.5], [-1.5, 1.5], DECK);
    railing(b, [-1.5, 1.52], [-0.7, 1.52], DECK);
    railing(b, [0.7, 1.52], [1.5, 1.52], DECK);
    pitch(b, -2, 2, DECK + 2.3, 2, DECK + 3, -1.9, ['#9b6a55', '#8f8a86', '#a87a62', '#7d6a66'], {
      mt: MT.METAL,
      sheet: 0.7,
      ragged: 0.25
    });
    beds(b, 1.5, 1.5, 6);
  },
  warehouse: b => {
    const hx = 5,
      hz = 6.3,
      H = 3.6,
      R = 5.7,
      C = ['#a05a3c', '#8f5138', '#b06a46', '#7c6a66', '#96604a'];
    for (const [a, x, z, h] of sides4(hx, hz))
      face(b, a, x, z, () => {
        const g = z ? q => H + (R - H) * (1 - Math.abs(q) / h) : null;
        if (z > 0) {
          corr(b, -h, -2, 0, H, C, { top: g });
          corr(b, 2, h, 0, H, C, { top: g });
          corr(b, -2, 2, 2.9, H, C, { top: g });
          roller(b, 0, 0, 3.8, 2.9, '#9a8a80', 0.62);
        } else corr(b, -h, h, 0, H, C, g ? { top: g } : {});
        for (let i = 0; i < 5; i++) {
          const X = rr(b, -h + 0.8, h - 0.8);
          if (z > 0 && Math.abs(X) < 2.6) continue;
          on(b, [X, rr(b, 0.1, 1.6), 0.05], 0, () =>
            corr(b, -0.55, 0.55, 0, 1.5, ['#6f6a74', '#8d8580', '#a86f52'], {})
          );
        }
      });
    for (const q of [-1, 1]) {
      on(b, [0, 0, 0], q > 0 ? Math.PI / 2 : -Math.PI / 2, () =>
        pitch(
          b,
          -hz - 0.4,
          hz + 0.4,
          H - 0.12,
          hx + 0.35,
          R,
          0,
          ['#a4583a', '#b56c46', '#8f4c36', '#a88a7c', '#93604a'],
          { sheet: 1.05 }
        )
      );
      for (const z of [-2.6, 2.2])
        on(b, [q * 2.6, (H + R) / 2 + 0.1, z], [0, 0, -q * Math.atan2(R - H, hx)], () => {
          b.box(1.3, 0.1, 1.6, '#6f5a50', 0, 0, 0);
          made(b, 1.1, () => b.box(1.1, 0.04, 1.4, '#8fb6b8', 0, 0.05, 0, [0, 0, 0], { glow: 0.25 }));
          b.box(0.05, 0.07, 1.5, '#6f5a50', 0, 0.07, 0);
        });
    }
    P(b, () => b.beam([0, R + 0.03, -hz - 0.4], [0, R + 0.03, hz + 0.4], 0.1, '#7f4a36'));
    M(b, () => {
      for (const x of [-hx, hx]) for (const z of [-hz, hz]) b.box(0.18, H, 0.18, IRON, x, H / 2, z);
    });
    b.solid(10.2, 3.7, 12.8);
    b.solid(6, 4.9, 12.8, 0, 3);
    b.solid(2, 5.6, 12.8, 0, 4);
    beds(b, hx, hz, 22, 0.6);
  },
  'office-trailer': b => {
    const hx = 3.3,
      hz = 1.35,
      C = '#cfc3a6';
    St(b, () => b.box(7.6, 0.16, 3.9, '#8f8464', 0, 0.06, 0.3));
    P(b, () => {
      b.box(hx * 2, 0.12, hz * 2, '#6b5a4e', 0, 0.62, 0);
      for (const [a, x, z, h] of sides4(hx, hz))
        face(b, a, x, z, () => {
          b.box(h * 2, 2.1, 0.08, C, 0, 1.72, -0.04, [0, 0, 0], { vary: 0.02 });
          b.box(h * 2 + 0.06, 0.1, 0.05, '#7d6c5f', 0, 0.74, 0.01);
          b.box(h * 2 + 0.06, 0.1, 0.05, '#7d6c5f', 0, 2.72, 0.01);
          for (let i = 0; i < 7; i++)
            blot(
              b,
              rr(b, -h + 0.4, h - 0.4),
              rr(b, 0.9, 2.6),
              rr(b, 0.15, 0.4),
              rr(b, 0.12, 0.4),
              pick(b, ['#b06a48', '#c07c58', '#8d6a55']),
              0.006
            );
          drips(b, -h + 0.2, h - 0.2, 2.66, 0.8, 8, '#a8694a', 0.009);
          if (!a) {
            door(b, 0.3, 0.76, 0.85, 1.85, '#b09c80');
            win(b, -1.8, 1.8, 0.9, 0.9, '#75655a');
            win(b, 2.1, 1.8, 0.9, 0.9, '#75655a');
          } else if (z < 0) {
            win(b, -1.5, 1.8, 1, 0.8, '#75655a');
            win(b, 1.5, 1.8, 1, 0.8, '#75655a');
          }
        });
      cloth(
        b,
        (u, v) => [(u * 2 - 1) * (hx + 0.08), 2.75 + 0.42 * (1 - (v * 2 - 1) ** 2), (v * 2 - 1) * (hz + 0.1)],
        8,
        8,
        '#b3aaa2',
        { th: 0.03, vary: 0.03 }
      );
      for (const q of [-1, 1]) {
        const g = [],
          n = 8;
        for (let i = 0; i < n; i++) {
          const A = (i / n) * 2 - 1,
            B = ((i + 1) / n) * 2 - 1;
          g.push(
            q * hx,
            2.74,
            A * hz,
            q * hx,
            2.74,
            B * hz,
            q * hx,
            2.75 + 0.42 * (1 - B * B),
            B * hz,
            q * hx,
            2.74,
            A * hz,
            q * hx,
            2.75 + 0.42 * (1 - B * B),
            B * hz,
            q * hx,
            2.75 + 0.42 * (1 - A * A),
            A * hz
          );
        }
        raw(b, g, '#b5a994');
      }
    });
    St(b, () => {
      for (const x of [-2.7, -0.9, 1.4, 2.8])
        for (const z of [-1, 1]) for (const y of [0.2, 0.44]) b.box(0.42, 0.22, 0.26, '#9b9890', x, y, z);
    });
    stairs(b, 0.3, 0.3001, 0, 0, 0, 0);
    b.p.length;
    W(b, () => {
      for (let i = 0; i < 4; i++) {
        b.box(1.2, 0.07, 0.36, '#9a7b5d', 0.3, 0.74 - i * 0.19, 1.62 + i * 0.33);
      }
      for (const x of [-0.34, 0.94]) {
        b.beam([x, 0.72, 1.4], [x, 0.08, 2.75], 0.05, '#7d6148');
        b.beam([x, 1.5, 1.45], [x, 0.9, 2.7], 0.035, '#7d6148');
        b.beam([x, 0.1, 2.7], [x, 0.9, 2.7], 0.035, '#7d6148');
      }
    });
    b.solid(6.7, 3.1, 2.8);
    beds(b, 3.7, 1.9, 10);
  },
  silo,
  'chimney-garage': b => {
    const hx = 3,
      hz = 3.6,
      H = 2.9,
      R = 4.7,
      C = ['#8a6a5a', '#a2673f', '#7ba39a', '#a39a90', '#7c6f6a', '#96593a'];
    for (const [a, x, z, h] of sides4(hx, hz))
      face(b, a, x, z, () => {
        const g = z ? q => H + (R - H) * (1 - Math.abs(q) / h) : null;
        if (z > 0) {
          corr(b, -h, -1.5, 0, H, C, { top: g });
          corr(b, 1.5, h, 0, H, C, { top: g });
          corr(b, -1.5, 1.5, 2.5, H, C, { top: g });
          roller(b, 0, 0, 2.9, 2.5, '#9a8a80', 0.7);
          win(b, 0, 3.6, 0.8, 0.5);
        } else corr(b, -h, h, 0, H, C, g ? { top: g } : {});
        if (x > 0) on(b, [0, 0, 0.05], 0, () => win(b, 1.6, 1.5, 1, 1.2, '#7d6148', 1.3));
      });
    for (const q of [-1, 1])
      on(b, [0, 0, 0], q > 0 ? Math.PI / 2 : -Math.PI / 2, () =>
        pitch(b, -hz - 0.3, hz + 0.3, H - 0.12, hx + 0.3, R, 0, ['#8a7a72', '#a46a4c', '#7c6c66', '#9b8a80'], {
          mt: MT.METAL
        })
      );
    P(b, () => {
      b.beam([0, R + 0.03, -hz - 0.3], [0, R + 0.03, hz + 0.3], 0.09, '#6f5a50');
      on(b, [1.5, 3.95, 0.6], [0, 0, -Math.atan2(R - H, hx)], () => b.box(1, 0.04, 1.1, '#b06a46', 0, 0, 0));
    });
    brick(b, hx + 0.75, -1.2, 0.72, 0.72, 0, 3);
    brick(b, hx + 0.7, -1.2, 0.58, 0.58, 3, 10.2);
    b.solid(6.2, 3, 7.4);
    b.solid(3.4, 4.3, 7.4, 0, 2.5);
    b.solid(1.5, 10.4, 1.5, hx + 0.75, -1, -1.2);
    beds(b, hx, hz, 14, 0.6);
  },
  'workshop-open': b => {
    const hx = 2.9,
      hz = 2.5;
    W(b, () => {
      for (const x of [-hx, hx])
        for (const z of [-hz, hz]) {
          b.beam([x, 0, z], [x, 3.1, z], 0.09, '#8a6d55');
          for (const q of [
            [1, 0],
            [0, 1]
          ])
            b.beam([x, 2.4, z], [x - Math.sign(x) * q[0] * 0.7, 3.05, z - Math.sign(z) * q[1] * 0.7], 0.05, '#7d6148');
        }
      for (const z of [-hz, hz]) b.box(hx * 2 + 0.3, 0.14, 0.12, '#8a6d55', 0, 3.08, z);
      for (const x of [-hx, hx]) b.box(0.12, 0.14, hz * 2 + 0.3, '#8a6d55', x, 3.08, 0);
    });
    cloth(
      b,
      (u, v) => {
        const X = u * 2 - 1,
          Z = v * 2 - 1,
          k = Math.max(Math.abs(X), Math.abs(Z));
        return [
          X * (hx + 0.32),
          3.24 +
            0.7 * (1 - k) -
            0.1 * Math.sin(Math.abs(X * Z) * 3.1) -
            (k > 0.96 ? 0.2 : 0) +
            0.03 * Math.sin(X * 9 + Z * 7),
          Z * (hz + 0.32)
        ];
      },
      18,
      18,
      '#4f83ab',
      { th: 0.014, sway: 0.012, vary: 0.06 }
    );
    W(b, () => {
      slab(b, -2.3, 0.3, 0.78, 0.9, -2.3, -1.5, '#9a7b5d');
      for (const x of [-2.2, 0.2]) for (const z of [-2.2, -1.6]) b.box(0.1, 0.8, 0.1, '#7d6148', x, 0.4, z);
      slab(b, -2.3, 0.3, 1, 2.1, -2.36, -2.3, '#a8875f');
      slab(b, -2.2, 0.2, 0.25, 0.31, -2.2, -1.6, '#8a6d55');
    });
    M(b, () => {
      for (let i = 0; i < 9; i++) {
        const x = -2.1 + i * 0.27,
          c = i % 3 ? '#8a8a86' : '#a8503f';
        b.beam([x, 1.3 + (i % 2) * 0.1, -2.27], [x, 1.8, -2.27], 0.022, c);
        b.add(new Ring(0.05, 0.018, 5, 10), c, [x, 1.85, -2.27]);
      }
      b.box(0.5, 0.2, 0.3, '#4f6f8a', -1.7, 1, -1.9);
      b.beam([-0.9, 0.93, -1.7], [-0.4, 0.93, -1.9], 0.025, '#8a8a86');
      for (const [x, z, l] of [
        [1.2, 2.5, 1.2],
        [1.8, 2.5, 1.6],
        [2.9, 1, 1.4],
        [2.9, 0.2, 0.9]
      ])
        for (let i = 0; i < l / 0.1; i++)
          b.add(
            new Ring(0.045, 0.014, 4, 8),
            '#4a4442',
            [x, 3 - i * 0.085, z],
            [0, i % 2 ? Math.PI / 2 : 0, 0],
            [1, 1.25, 1],
            0.02
          );
    });
    oildrum(b, 1.2, -1.8, '#4d5f70');
    b.solid(2.7, 0.9, 0.9, -1, -1, -1.9);
    for (const x of [-hx, hx]) for (const z of [-hz, hz]) b.post(0.13, 3.1, x, z);
    b.post(0.45, 1.25, 1.2, -1.8);
    stormLamp(b, 0, 3.55, 0, 1, 1.5);
    beds(b, hx, hz, 8);
  },
  'water-tower': b => {
    const c = '#8a6d55';
    W(b, () => {
      const at = (x, z, t) => [x * (1.9 - 0.45 * t), t * 4.6, z * (1.9 - 0.45 * t)];
      for (const x of [-1, 1]) for (const z of [-1, 1]) b.beam(at(x, z, 0), at(x, z, 1), 0.13, c);
      for (const t of [0, 0.5])
        for (const [p, q] of [
          [
            [-1, -1],
            [1, -1]
          ],
          [
            [1, -1],
            [1, 1]
          ],
          [
            [1, 1],
            [-1, 1]
          ],
          [
            [-1, 1],
            [-1, -1]
          ]
        ]) {
          b.beam(at(...p, t + 0.04), at(...q, t + 0.48), 0.06, c);
          b.beam(at(...q, t + 0.04), at(...p, t + 0.48), 0.06, c);
          b.beam(at(...p, t + 0.5), at(...q, t + 0.5), 0.07, c);
        }
      for (let i = 0; i < 11; i++) b.box(0.32, 0.1, 3.5, pick(b, BROWN), (i / 10 - 0.5) * 3.3, 4.7, 0);
    });
    P(b, () => {
      b.add(
        new Turned(
          [
            [0.01, 4.76],
            [1.4, 4.76],
            [1.4, 7.9],
            [1.5, 7.9],
            [1.5, 8],
            [0.1, 9.1],
            [0.01, 9.15]
          ].map(p => new THREE.Vector2(...p)),
          28
        ),
        '#aaa69e'
      );
    });
    M(b, () => {
      for (const y of [5.1, 6, 6.9, 7.8])
        b.add(new Ring(1.41, 0.035, 5, 28), '#6e645c', [0, y, 0], [Math.PI / 2, 0, 0]);
      b.tube(
        [
          [1.35, 5.2, 0.6],
          [1.75, 5.2, 0.7],
          [1.8, 4.8, 0.75],
          [1.95, 0.5, 0.8],
          [1.95, 0, 0.8]
        ],
        0.08,
        0.08,
        '#9a9188'
      );
    });
    for (let i = 0; i < 9; i++)
      on(b, [0, 0, 0], b.R() * TAU, () =>
        on(b, [0, 0, 1.402], 0, () => {
          blot(b, 0, rr(b, 5, 7.6), 0.22, 0.3, pick(b, [RUST, RUST2]), 0.01);
          drips(b, -0.3, 0.3, 7.7, 1.2, 2, RUST, 0.012);
        })
      );
    ivy(b, 1.4, 4.6, 1.5, 1, 2, 'x', { out: 1 });
    for (const x of [-1.8, 1.8]) for (const z of [-1.8, 1.8]) b.post(0.25, 4.6, x * 0.93, z * 0.93);
    b.solid(3.5, 4.76, 3.5, 0, 4.5);
    b.post(1.5, 8.6);
    b.col[b.col.length - 1].y0 = 4.7;
    beds(b, 1.8, 1.8, 8);
  },
  conveyor: b => {
    const a = Math.atan2(3.6, 7.2),
      at = t => [-4.2 + 7.6 * t, 0.6 + 3.7 * t];
    M(b, () => {
      for (const z of [-0.75, 0.75]) {
        b.beam([...at(0), z], [...at(1), z], 0.1, IRON);
        on(b, [(at(0)[0] + at(1)[0]) / 2, (at(0)[1] + at(1)[1]) / 2 + 0.15, z], [0, 0, a], () =>
          b.box(8.4, 0.36, 0.07, '#9a6049', 0, 0, 0)
        );
      }
      for (const t of [0.06, 0.4, 0.72, 0.96]) {
        const [x, y] = at(t);
        for (const z of [-0.72, 0.72]) {
          b.box(0.13, y, 0.13, IRON, x, y / 2, z);
          b.box(0.38, 0.1, 0.38, '#8a6d5e', x, 0.05, z);
        }
        b.beam([x, 0.3, -0.7], [x, y - 0.1, 0.7], 0.035, IRON);
      }
      for (const t of [0, 1]) {
        const [x, y] = at(t);
        b.cyl(0.24, 0.24, 1.4, '#5a4a44', x, y + 0.1, 0, [Math.PI / 2, 0, 0]);
      }
      b.box(0.7, 0.5, 0.1, '#8d7a6e', -3.2, 0.9, 0.85);
      ink(b, 0, () => {
        for (let i = 0; i < 3; i++)
          b.cyl(
            0.05,
            0.05,
            0.04,
            ['#a83c32', '#4f8a4a', '#c9a23c'][i],
            -3.4 + i * 0.2,
            0.98,
            0.92,
            [Math.PI / 2, 0, 0],
            { seg: 8 }
          );
      });
    });
    made(b, MT.CLOTH, () => {
      const n = 14;
      for (let i = 0; i < n; i++) {
        const t = (i + 0.5) / n,
          [x, y] = at(t);
        b.box((8.45 / n) * 0.97, 0.05, 1.34, i % 2 ? '#40383a' : '#473f40', x, y + 0.22, 0, [0, 0, a]);
      }
    });
    P(b, () => {
      slab(b, 3.1, 4.5, 0, 2.7, -1, 1, '#a88471');
      slab(b, 3.0, 4.6, 2.7, 3.5, -1.1, 1.1, '#9b705c');
      slab(b, 3.15, 4.45, 3.4, 3.52, -0.95, 0.95, '#2a2525');
    });
    face(b, 0, 0, 1.003, () => {
      slab(b, 3.5, 4.1, 0.1, 1.2, 0, 0.03, '#8d7565');
      for (let i = 0; i < 6; i++) blot(b, rr(b, 3.3, 4.3), rr(b, 0.2, 2.5), 0.2, 0.2, RUST, 0.01);
    });
    b.solid(1.6, 3.5, 2.2, 3.8);
    b.solid(1.8, 1.1, 1.5, -3.4);
    b.solid(1.7, 2, 1.5, -1.7, 0.9);
    b.solid(1.7, 2.8, 1.5, 0, 1.7);
    b.solid(1.7, 3.6, 1.5, 1.7, 2.6);
    beds(b, 4, 0.8, 10);
  },
  // the mast and its counterweight stand still; what turns is built on its own
  'crane-base': b => {
    const Y = '#c99233';
    tower4(b, 0.75, 0.75, 0.3, 13, 9, Y, 0.055);
    for (let k = 0; k < 4; k++) {
      const a = (k * TAU) / 4 + 0.785;
      M(b, () =>
        b.beam([Math.cos(a) * 2.3, 0.2, Math.sin(a) * 2.3], [Math.cos(a) * 1.06, 3, Math.sin(a) * 1.06], 0.09, Y)
      );
      St(b, () => b.box(0.9, 0.35, 0.9, '#a8968a', Math.cos(a) * 2.3, 0.12, Math.sin(a) * 2.3));
    }
    W(b, () => {
      for (let i = 0; i < 4; i++) b.box(1.7, 0.3, 1.2, '#a07f5b', 2.5, 0.18 + i * 0.34, -0.2, [0, (i % 2) * 0.05, 0]);
    });
    b.solid(1.6, 13, 1.6);
    b.solid(1.7, 1.5, 1.2, 2.5, -1, -0.2);
    beds(b, 2.2, 2.2, 9);
  },
  crusher: b => {
    const C = '#9a7d72',
      C2 = '#85695f';
    P(b, () => {
      slab(b, -2.3, -1.1, 0, 4.2, -1.2, 1.2, C);
      slab(b, -1.1, 0.9, 0, 1.3, -1.2, 1.2, C2);
      slab(b, -1.1, 0.9, 3.3, 4.5, -1.2, 1.2, C);
      for (const z of [-1.1, 1.1]) slab(b, -1.1, 0.9, 1.3, 3.3, z - 0.14, z + 0.14, C);
      slab(b, 0.9, 2.8, 0.7, 1.2, -1, 1, C2);
      for (const z of [-0.95, 0.95]) slab(b, 0.2, 2.8, 1.2, 1.5, z - 0.08, z + 0.08, C);
      for (const x of [-2, 2.5])
        for (const z of [-1, 1]) {
          b.box(0.4, 0.9, 0.4, C2, x, 0.45, z);
          b.box(0.62, 0.14, 0.62, C2, x, 0.07, z);
        }
    });
    M(b, () => {
      b.cyl(0.42, 0.42, 1.3, '#a59a90', -0.1, 5.1, 0);
      b.cyl(0.5, 0.5, 0.2, '#7a675d', -0.1, 4.55, 0);
      b.cyl(0.3, 0.3, 1.2, '#b5ada2', -0.1, 2.9, 0);
      b.box(1.7, 0.28, 1.8, '#6a564e', -0.1, 2.3, 0);
      for (let i = 0; i < 6; i++)
        b.cyl(0.05, 0.05, 0.1, '#8f8378', -0.8 + (i % 3) * 0.7, 2.47, i < 3 ? -0.75 : 0.75, [0, 0, 0], { seg: 6 });
      b.box(3.6, 0.05, 1.7, '#6e625b', 1, 1.25, 0);
      b.tube(
        [
          [-0.5, 4.9, -0.4],
          [-1, 5.1, -0.7],
          [-1.6, 4.6, -0.6],
          [-1.8, 4.2, -0.5]
        ],
        0.07,
        0.07,
        '#2c2829'
      );
      for (const z of [-0.3, 0])
        b.tube(
          [
            [-2.3, 3, z],
            [-2.7, 2.6, z],
            [-2.7, 1.4, z],
            [-2.3, 0.9, z]
          ],
          0.06,
          0.06,
          '#2c2829'
        );
    });
    face(b, 0, 0, 1.205, () => {
      slab(b, -2, -1.4, 2.6, 3.6, 0, 0.03, C2);
      slab(b, -0.85, -0.35, 1.9, 2.9, 0.0, 0.1, '#2f2b2b');
      for (let i = 0; i < 4; i++)
        paint(
          b,
          [
            [-0.83, 2 + i * 0.25],
            [-0.37, 2.2 + i * 0.25]
          ],
          0.05,
          '#c9992f',
          0.11
        );
      for (const [y, c] of [
        [2.7, '#b0382e'],
        [2.5, '#4f9a4a']
      ])
        b.cyl(0.06, 0.06, 0.06, c, -1.2, y, 0.03, [Math.PI / 2, 0, 0], { seg: 9, glow: 0.5 });
      for (let i = 0; i < 9; i++)
        paint(
          b,
          [
            [-1 + i * 0.22, 0.55],
            [-0.85 + i * 0.22, 1.15]
          ],
          0.05,
          i % 2 ? '#c9992f' : '#2f2b2b',
          0.012
        );
      for (let i = 0; i < 7; i++) blot(b, rr(b, -2.2, 0.7), rr(b, 0.2, 4), 0.2, 0.18, RUST, 0.008);
    });
    b.solid(1.3, 4.3, 2.5, -1.7);
    b.solid(4, 1.28, 2.5, 0.8);
    b.solid(2, 4.6, 2.5, -0.1, 3.2);
    for (const z of [-1.1, 1.1]) b.solid(2, 3.4, 0.3, -0.1, 1, z);
    beds(b, 2.5, 1.2, 9);
  },
  'guard-booth': b => {
    const C = ['#9a6f4e', '#8a6044', '#a87d58'];
    for (const [a, x, z, h] of sides4(0.85, 0.85))
      face(b, a, x, z, () => {
        planksWall(b, -h, h, 0, 1, C, { w: 0.2 });
        planksWall(b, -h, -h + 0.2, 1, 2, C, { w: 0.2 });
        planksWall(b, h - 0.2, h, 1, 2, C, { w: 0.2 });
        b.box(h * 2, 0.2, 0.08, '#7a5640', 0, 2, 0);
        b.box(h * 2 - 0.3, 0.07, 0.2, '#7a5640', 0, 1, 0.03);
      });
    W(b, () => {
      on(b, [0, 2.2, 0], [0.1, 0, 0], () => {
        for (let i = 0; i < 7; i++)
          b.box(0.31, 0.07, 2.2, pick(b, ['#8a5a48', '#7a4e40', '#96644f']), (i / 6 - 0.5) * 1.85, 0, 0);
      });
    });
    b.solid(1.8, 2.3, 1.8);
    beds(b, 0.85, 0.85, 5);
  },
  'cable-spool': b => {
    W(b, () => {
      for (const y of [0.06, 1.16]) {
        b.cyl(0.78, 0.78, 0.11, '#b8966c', 0, y, 0, [0, 0, 0], { seg: 24 });
        ink(b, 0, () => {
          for (let i = -3; i < 4; i++)
            b.box(0.02, 0.012, 1.5 * Math.sqrt(1 - (i / 3.8) ** 2), '#6b5338', i * 0.2, y + 0.06, 0);
        });
      }
      b.cyl(0.13, 0.13, 0.03, DARK, 0, 1.22, 0);
    });
    made(b, 1.1, () => {
      for (let i = 0; i < 9; i++)
        b.add(
          new Ring(0.5, 0.06, 6, 20),
          i % 2 ? '#37343a' : '#403c42',
          [0, 0.17 + i * 0.11, 0],
          [Math.PI / 2 + rr(b, -0.05, 0.05), 0, 0]
        );
      for (let i = 0; i < 6; i++)
        b.add(
          new Ring(0.42 - (i % 2) * 0.04, 0.035, 6, 22),
          i % 2 ? '#a83f42' : '#96363a',
          [1.15, 0.05 + i * 0.06, 0.35],
          [Math.PI / 2, 0, 0]
        );
      b.tube(
        [
          [0.45, 0.2, -0.3],
          [0.9, 0.05, -0.7],
          [0.4, 0.04, -1.1],
          [-0.5, 0.04, -0.95]
        ],
        0.035,
        0.035,
        '#37343a'
      );
    });
    b.post(0.8, 1.22);
  },
  'gas-rack': b => {
    const C = '#8a7a70',
      hx = 0.75,
      hz = 0.65;
    M(b, () => {
      for (const x of [-hx, hx]) for (const z of [-hz, hz]) b.box(0.08, 1.25, 0.08, C, x, 0.62, z);
      for (const y of [0.1, 0.6, 1.22]) {
        for (const z of [-hz, hz]) b.box(hx * 2, 0.07, 0.07, C, 0, y, z);
        for (const x of [-hx, hx]) b.box(0.07, 0.07, hz * 2, C, x, y, 0);
      }
      b.box(hx * 2, 0.04, hz * 2, '#6e6058', 0, 0.08, 0);
    });
    P(b, () => {
      const cs = ['#b35c56', '#6f8570', '#7a6058', '#5f7a66', '#8a5a4c', '#6b6a60'];
      for (let i = 0; i < 6; i++) {
        const x = ((i % 3) - 1) * 0.46,
          z = i < 3 ? -0.28 : 0.28;
        b.add(
          new Turned(
            [
              [0.01, 0.1],
              [0.19, 0.1],
              [0.19, 1.35],
              [0.13, 1.55],
              [0.06, 1.62],
              [0.06, 1.7],
              [0.1, 1.7],
              [0.09, 1.86],
              [0.01, 1.9]
            ].map(p => new THREE.Vector2(...p)),
            16
          ),
          cs[i],
          [x, rr(b, -0.02, 0.05), z]
        );
      }
    });
    b.solid(1.6, 1.3, 1.4);
    beds(b, hx, hz, 4);
  },
  generator: b => {
    P(b, () => {
      b.box(0.9, 0.22, 0.55, '#c9a04a', 0, 0.74, 0);
      b.cyl(0.08, 0.08, 0.07, DARK, 0.05, 0.88, 0);
    });
    M(b, () => {
      b.box(0.82, 0.42, 0.5, '#46423f', 0, 0.42, 0);
      for (const z of [-0.32, 0.32])
        b.tube(
          [
            [-0.5, 0.15, z],
            [-0.52, 0.9, z],
            [-0.4, 1, z],
            [0.4, 1, z],
            [0.52, 0.9, z],
            [0.5, 0.15, z],
            [-0.5, 0.15, z]
          ],
          0.03,
          0.03,
          '#5f5a56'
        );
      for (const x of [-0.5, 0.5]) b.beam([x, 0.85, -0.32], [x, 0.85, 0.32], 0.026, '#5f5a56');
      b.cyl(0.14, 0.14, 0.08, '#c9a04a', -0.18, 0.4, 0.27, [Math.PI / 2, 0, 0], { seg: 14 });
      b.box(0.3, 0.26, 0.04, '#7d776f', 0.22, 0.46, 0.27);
      for (let i = 0; i < 3; i++)
        b.cyl(0.035, 0.035, 0.04, i ? '#2a2727' : '#a83c32', 0.13 + i * 0.09, 0.5, 0.3, [Math.PI / 2, 0, 0], {
          seg: 8
        });
    });
    for (const z of [-0.3, 0.3]) wheel(b, 0.38, 0.15, z, 0.15, { out: z, w: 0.1, rim: '#c9a04a' });
    b.solid(1.1, 1.02, 0.75);
  },
  tires: b => {
    tiresUp(b, 0, 0, 3, 0.62);
    tire(b, 0.95, 0.55, 0.35, [0.15, 0.5, 0], 0.58);
    b.post(0.64, 1.15);
    b.solid(0.5, 1.1, 1, 1, -1, 0.35);
    beds(b, 0.6, 0.6, 3);
  },
  'tire-stack': b => {
    tiresUp(b, 0.1, 0.1, 5, 0.52);
    tiresUp(b, -1.05, -0.35, 3, 0.52);
    tire(b, -0.5, 0.48, 0.75, [-0.35, -0.3, 0], 0.5);
    tuftOf(b, 0.8, 0, -0.5, 16, 0.7);
    tuftOf(b, -1.5, 0, 0.3, 14, 0.5);
    b.post(0.55, 1.55, 0.1, 0.1);
    b.post(0.55, 0.95, -1.05, -0.35);
    b.post(0.3, 0.9, -0.5, 0.7);
  },
  tire: b => {
    tire(b, 0, 0.16, 0, [Math.PI / 2, 0, 0], 0.5);
    tuftOf(b, 0, 0, 0, 10, 0.4);
    b.post(0.5, 0.32);
  },
  'wheel-pile': b => {
    on(b, [0, 1.0, 0], [Math.PI / 2, 0, 0.06], () => wheel(b, 0, 0, 0, 0.42, {}));
    on(b, [0, 0.2, 0], [Math.PI / 2, 0, 0], () => wheel(b, 0, 0, 0, 0.46, {}));
    on(b, [0.02, 0.46, 0.02], [Math.PI / 2, 0, 0], () => wheel(b, 0, 0, 0, 0.44, { bare: 1, w: 0.3, rim: '#b5aea4' }));
    on(b, [-0.02, 0.7, 0], [Math.PI / 2, 0, 0], () => wheel(b, 0, 0, 0, 0.44, { bare: 1, w: 0.3, rim: '#a49c92' }));
    for (const [x, z, a, k] of [
      [-0.8, 0.35, 0.5, 1],
      [0.8, 0.4, -0.5, 0],
      [-0.55, -0.6, 2.6, 1],
      [0.65, -0.5, -2.5, 1]
    ])
      on(b, [x, 0.42, z], [-0.25, a, 0], () => wheel(b, 0, 0, 0, 0.44, { bare: k, rim: '#b5aea4', spokes: 6 }));
    b.post(0.95, 1);
    beds(b, 0.9, 0.8, 4);
  },
  'tv-heap': b => {
    tv(b, -0.75, 0, 0.35, 1, 0.35);
    tv(b, 0.35, 0, 0.6, 0.95, -0.2);
    tv(b, -0.2, 0.1, -0.45, 1.15, 0.1, { tilt: -0.05 });
    tv(b, 0.75, 0.35, -0.15, 0.85, -0.5, { tilt: -0.3, col: '#9a8f80' });
    radioBox(b, 0.15, 0.72, 0.35, 0.25);
    radioBox(b, 1.15, 0, 0.55, -0.6);
    b.solid(2.3, 0.85, 1.6, 0.1);
    beds(b, 1.1, 0.8, 5);
  },
  'tv-set': b => {
    tv(b, 0, 0, 0, 1, 0, { ears: 1 });
    b.solid(0.9, 0.72, 0.6);
  },
  'barrels-crate': b => {
    oildrum(b, -0.75, 0.1, '#b06a40');
    oildrum(b, 0.05, -0.65, '#7a6358');
    oildrum(b, 0.8, 0, '#8f9a92');
    crateBox(b, 0.95, 0.15, 0, 0.75, 0.12);
    b.post(0.44, 1.25, -0.75, 0.1);
    b.post(0.44, 1.25, 0.05, -0.65);
    b.post(0.44, 1.25, 0.8, 0);
    b.solid(1, 0.95, 1, 0.15, -1, 0.75);
    beds(b, 1, 0.8, 4);
  },
  'junk-crate': b => {
    W(b, () => {
      for (const q of [-1, 1])
        for (const y of [0.12, 0.32, 0.52]) {
          b.box(1, 0.14, 0.05, '#a8875f', 0, y, q * 0.45);
          b.box(0.05, 0.14, 0.9, '#9a7b55', q * 0.48, y, 0);
        }
      for (const x of [-0.46, 0.46]) for (const z of [-0.43, 0.43]) b.box(0.08, 0.62, 0.08, '#7d6148', x, 0.31, z);
      b.box(0.95, 0.05, 0.88, '#6e5842', 0, 0.05, 0);
    });
    M(b, () => {
      for (let i = 0; i < 5; i++)
        b.cyl(
          0.07,
          0.07,
          0.22,
          pick(b, ['#a8503f', '#9a958c', '#5f7a88']),
          rr(b, -0.3, 0.3),
          rr(b, 0.5, 0.65),
          rr(b, -0.3, 0.3),
          [rr(b, 0, 2), 0, rr(b, 0, 2)],
          { seg: 10 }
        );
      b.beam([-0.2, 0.3, -0.2], [0.45, 1.05, 0.1], 0.04, '#8d7a6e');
      b.beam([0.1, 0.3, 0.2], [-0.3, 0.95, 0.3], 0.03, RUST2);
      b.blob(0.24, '#9a958c', -0.05, 0.55, 0.1, [1.2, 0.7, 1], { rough: 1 });
    });
    b.solid(1.02, 0.65, 0.95);
  },
  bricks: b => {
    St(b, () => {
      b.box(0.46, 0.15, 0.22, '#a8604c', -0.12, 0.08, 0, [0, 0.3, 0]);
      b.box(0.46, 0.15, 0.22, '#b56f58', 0.2, 0.09, 0.22, [0.1, -0.5, 0]);
    });
  },
  sack: b => {
    made(b, 1.1, () => {
      b.blob(0.42, '#2e2c31', 0, 0.32, 0, [1, 0.88, 0.95], { rough: 1 });
      b.blob(0.12, '#37353b', 0.04, 0.74, 0, [0.8, 1.1, 0.8], { rough: 1 });
    });
    b.post(0.36, 0.7);
  },
  'junk-bike': b => {
    St(b, () => {
      for (const [x, y, z, r, c] of [
        [-0.5, 0.25, -0.5, 0.45, '#8a8178'],
        [0.4, 0.25, -0.55, 0.5, '#96694f'],
        [-0.1, 0.55, -0.6, 0.4, '#a07a5a'],
        [0.9, 0.15, -0.4, 0.3, '#8a8178']
      ])
        b.blob(r, c, x, y, z, [1.1, 0.8, 0.9], { rough: 1 });
    });
    tv(b, -0.15, 0.72, -0.6, 0.7, 0.1, { col: '#8a8a88' });
    M(b, () => {
      const c = '#9c4a34',
        z = 0.15;
      for (const x of [-0.75, 0.8]) {
        b.add(new Ring(0.44, 0.04, 8, 28), '#2f2c30', [x, 0.46, z]);
        b.add(new Ring(0.4, 0.014, 5, 26), '#a8a298', [x, 0.46, z]);
        ink(b, 0, () => {
          for (let i = 0; i < 12; i++) {
            const a = (i / 12) * TAU;
            b.beam([x, 0.46, z], [x + Math.cos(a) * 0.4, 0.46 + Math.sin(a) * 0.4, z], 0.005, '#a8a298');
          }
        });
      }
      for (const [p, q] of [
        [
          [-0.75, 0.46],
          [-0.3, 1]
        ],
        [
          [-0.3, 1],
          [-0.15, 0.42]
        ],
        [
          [-0.75, 0.46],
          [-0.15, 0.42]
        ],
        [
          [-0.15, 0.42],
          [0.52, 0.98]
        ],
        [
          [-0.28, 0.92],
          [0.5, 1.05]
        ],
        [
          [0.8, 0.46],
          [0.5, 1.1]
        ],
        [
          [0.5, 1.1],
          [0.46, 1.28]
        ]
      ])
        b.beam([...p, z], [...q, z], 0.028, c);
      b.tube(
        [
          [0.4, 1.3, z - 0.26],
          [0.5, 1.34, z - 0.12],
          [0.46, 1.28, z],
          [0.5, 1.34, z + 0.12],
          [0.4, 1.3, z + 0.26]
        ],
        0.018,
        0.018,
        '#c2bbb0'
      );
      b.box(0.3, 0.07, 0.15, '#3a3230', -0.34, 1.06, z);
      b.cyl(0.11, 0.11, 0.03, '#c2bbb0', -0.15, 0.42, z + 0.05, [Math.PI / 2, 0, 0], { seg: 14 });
    });
    b.solid(2, 0.8, 0.9, 0.1, -1, -0.35);
    beds(b, 1, 0.5, 6);
  },
  'scrap-heap': b => {
    const C = ['#8c5a44', '#7b6a62', '#a07058', '#6f7f7c'];
    for (let i = 0; i < 9; i++) {
      const a = b.R() * TAU,
        r = rr(b, 0.1, 0.9);
      on(
        b,
        [Math.cos(a) * r, 0.2 + (1 - r) * 0.6, Math.sin(a) * r * 0.8],
        [rr(b, -1.4, -0.4), a, rr(b, -0.5, 0.5)],
        () => corr(b, -0.5, 0.5, -0.4, 0.5, pick(b, C), { mt: MT.METAL, ragged: 0.25 })
      );
    }
    b.blob(0.8, '#5f4f48', 0, 0.15, 0, [1.3, 0.6, 1], { rough: 1 });
    tire(b, 0.9, 0.35, 0.6, [0.5, 0.4, 0], 0.45);
    for (let i = 0; i < 4; i++)
      board(
        b,
        [rr(b, -1, 0.2), 0.1, rr(b, -0.8, 0.8)],
        [rr(b, 0.2, 1.2), rr(b, 0.5, 1.3), rr(b, -0.6, 0.6)],
        0.16,
        0.06,
        pick(b, WOODS)
      );
    b.solid(2.2, 1, 1.6);
    beds(b, 1, 0.8, 5);
  },
  'bale-a': b => {
    made(b, 1.1, () => {
      b.box(1.42, 1.1, 1.42, '#a98348', 0, 0.56, 0);
      for (let i = 0; i < 3; i++)
        for (let j = 0; j < 2; j++)
          for (let k = 0; k < 3; k++)
            if (i !== 1 || k !== 1 || j)
              b.add(
                new THREE.IcosahedronGeometry(0.36, b.far ? 0 : 1),
                pick(b, ['#b08a4f', '#c09a5c', '#a07a44', '#b5925f']),
                [(i - 1) * 0.5, 0.3 + j * 0.52, (k - 1) * 0.5],
                [b.R() * 6, b.R() * 6, 0],
                [1, 0.9, 1]
              );
    });
    made(b, MT.CLOTH, () => {
      for (const x of [-0.35, 0.35])
        b.tube(
          [
            [x, 0, 0.82],
            [x, 1.18, 0.76],
            [x, 1.2, -0.76],
            [x, 0, -0.82]
          ],
          0.025,
          0.025,
          DARK,
          { per: 1 }
        );
      for (const z of [-0.35, 0.35])
        b.tube(
          [
            [0.82, 0, z],
            [0.76, 1.19, z],
            [-0.76, 1.2, z],
            [-0.82, 0, z]
          ],
          0.025,
          0.025,
          DARK,
          { per: 1 }
        );
    });
    b.solid(1.6, 1.15, 1.6);
    beds(b, 0.8, 0.8, 5);
  },
  'car-doors': b => {
    const d = (x, z, a, t, c) =>
      on(b, [x, 0, z], [t, a, 0], () =>
        P(b, () => {
          b.box(1.05, 0.68, 0.07, c, 0, 0.38, 0);
          for (const [p, q] of [
            [
              [-0.48, 0.7],
              [-0.3, 1.3]
            ],
            [
              [-0.3, 1.3],
              [0.42, 1.3]
            ],
            [
              [0.42, 1.3],
              [0.5, 0.7]
            ]
          ])
            b.beam([...p, 0], [...q, 0], 0.035, c);
          b.box(0.16, 0.04, 0.04, DARK, -0.34, 0.6, 0.05);
          b.box(1, 0.03, 0.02, DARK, 0, 0.28, 0.038);
          for (let i = 0; i < 3; i++) blot(b, rr(b, -0.4, 0.4), rr(b, 0.1, 0.6), 0.13, 0.1, RUST, 0.04);
        })
      );
    d(-0.5, 0.35, 0.3, -0.15, '#6f8f84');
    d(0.55, 0.5, -0.45, -0.18, '#b06a58');
    d(-0.35, -0.45, 2.8, -0.2, '#8a7a72');
    d(0.5, -0.4, -2.8, -0.15, '#7a8078');
    P(b, () => b.box(1.5, 0.1, 1, '#6f8f84', 0, 0.72, 0, [0.1, 0.2, 0.08]));
    tire(b, 0, 0.2, 0, [Math.PI / 2, 0, 0], 0.5);
    b.solid(1.7, 0.9, 1.1);
    beds(b, 0.9, 0.7, 4);
  },
  'car-panel': b =>
    P(b, () => {
      plate(
        b,
        [
          [-0.7, 0],
          [0.7, 0],
          [0.75, 0.45],
          [0.3, 0.62],
          [-0.35, 0.6],
          [-0.75, 0.4]
        ],
        -0.04,
        0.04,
        '#6b6880',
        {
          holes: [
            [
              [-0.3, 0.28],
              [0.35, 0.28],
              [0.28, 0.48],
              [-0.25, 0.47]
            ]
          ]
        }
      );
    }),
  'car-fender': b =>
    P(b, () => {
      cloth(
        b,
        (u, v) => {
          const a = u * Math.PI;
          return [-Math.cos(a) * 0.62, Math.sin(a) * 0.5 + 0.02, (v - 0.5) * 0.5 + 0.05 * Math.sin(a)];
        },
        12,
        4,
        '#6b6880',
        { th: 0.03 }
      );
    }),
  fridges: b => {
    const C = '#cfcabb',
      f = (x, z, a, h) =>
        on(b, [x, 0, z], a, () => {
          P(b, () => {
            b.box(0.78, h, 0.7, C, 0, h / 2, 0);
            b.box(0.8, h * 0.34 - 0.02, 0.06, '#d8d3c4', 0, h * 0.83, 0.37);
            b.box(0.8, h * 0.64 - 0.02, 0.06, '#d8d3c4', 0, h * 0.33, 0.37);
          });
          M(b, () => {
            for (const y of [h * 0.76, h * 0.5])
              b.beam([-0.3, y - 0.12, 0.43], [-0.3, y + 0.12, 0.43], 0.018, '#7d776f');
          });
        }),
      w = (x, z, a) =>
        on(b, [x, 0, z], a, () => {
          P(b, () => b.box(0.75, 0.95, 0.7, C, 0, 0.48, 0));
          M(b, () => {
            b.add(new Ring(0.24, 0.045, 8, 22), '#8f8a82', [0, 0.45, 0.36]);
            b.cyl(0.21, 0.21, 0.03, '#2f3336', 0, 0.45, 0.355, [Math.PI / 2, 0, 0]);
            b.box(0.68, 0.14, 0.02, '#a8a294', 0, 0.84, 0.355);
            b.cyl(0.04, 0.04, 0.05, '#5f5a55', 0.22, 0.84, 0.37, [Math.PI / 2, 0, 0], { seg: 9 });
          });
        });
    f(-0.9, 0.1, 0.1, 1.6);
    f(0, -0.55, -0.05, 1.9);
    w(-0.05, 0.5, 0.08);
    w(0.95, 0, -0.15);
    b.solid(2.7, 1, 1.9, 0, -1, 0);
    b.solid(1.7, 1.65, 1.2, -0.45, 0.9, -0.25);
    beds(b, 1.3, 0.9, 5);
  },
  pallets: b => {
    for (let i = 0; i < 5; i++)
      on(b, [rr(b, -0.05, 0.05), 0, rr(b, -0.05, 0.05)], rr(b, -0.06, 0.06), () => pallet(b, i * 0.2, 1.1));
    b.solid(1.5, 1.02, 1.4);
    tuftOf(b, -0.9, 0, 0.3, 14, 0.7);
  },
  'engine-pallet': b => {
    pallet(b, 0, 1.1);
    M(b, () => {
      const y = 0.2;
      b.box(0.85, 0.4, 0.5, '#7c4f3e', 0, y + 0.24, 0);
      for (const q of [-1, 1]) {
        on(b, [0, y + 0.55, q * 0.24], [q * 0.7, 0, 0], () => {
          b.box(0.82, 0.3, 0.22, '#85563f', 0, 0, 0);
          b.box(0.8, 0.07, 0.2, '#a49d92', 0, 0.18, 0);
        });
        for (let i = 0; i < 4; i++)
          b.tube(
            [
              [-0.3 + i * 0.2, y + 0.5, q * 0.36],
              [-0.3 + i * 0.2, y + 0.35, q * 0.5],
              [-0.3 + i * 0.16, y + 0.15, q * 0.46]
            ],
            0.04,
            0.04,
            '#6e4a3a'
          );
      }
      b.cyl(0.2, 0.2, 0.1, '#a49d92', 0, y + 0.85, 0, [0, 0, 0], { seg: 16 });
      b.cyl(0.14, 0.14, 0.06, '#5f5650', 0.47, y + 0.28, 0, [0, 0, Math.PI / 2], { seg: 14 });
      b.cyl(0.1, 0.1, 0.06, '#5f5650', 0.47, y + 0.55, 0.15, [0, 0, Math.PI / 2], { seg: 12 });
      b.box(0.3, 0.3, 0.34, '#6e5a50', -0.55, y + 0.22, 0);
    });
    tuftOf(b, 0.8, 0, 0.6, 12, 0.45);
    b.solid(1.5, 1, 1.4);
  },
  toolbox: b =>
    P(b, () => {
      b.box(0.7, 0.3, 0.36, '#3f5468', 0, 0.16, 0);
      b.box(0.72, 0.12, 0.38, '#4a6178', 0, 0.37, 0);
      b.tube(
        [
          [-0.14, 0.43, 0],
          [-0.12, 0.52, 0],
          [0.12, 0.52, 0],
          [0.14, 0.43, 0]
        ],
        0.02,
        0.02,
        DARK
      );
      b.box(0.08, 0.1, 0.02, '#a8a298', 0, 0.31, 0.19);
    }),
  'paint-can': b => {
    P(b, () => {
      b.cyl(0.15, 0.15, 0.32, '#a8383c', 0, 0.16, 0, [0, 0, 0], { seg: 16 });
      b.cyl(0.13, 0.13, 0.02, '#c9474a', 0, 0.31, 0, [0, 0, 0], { seg: 16 });
    });
    M(b, () => b.add(new Ring(0.15, 0.016, 5, 18), '#a8a298', [0, 0.32, 0], [Math.PI / 2, 0, 0]));
  },
  carts: b =>
    M(b, () => {
      const one = (x, z, a, c) =>
        on(b, [x, 0, z], [0, a, 0], () => {
          const T = [
              [-0.5, 0.95, 0.3],
              [-0.5, 0.95, -0.3],
              [0.5, 0.85, -0.24],
              [0.5, 0.85, 0.24]
            ],
            B = [
              [-0.38, 0.48, 0.25],
              [-0.38, 0.48, -0.25],
              [0.42, 0.48, -0.2],
              [0.42, 0.48, 0.2]
            ];
          for (let i = 0; i < 4; i++) {
            const j = (i + 1) % 4;
            b.beam(T[i], T[j], 0.02, c);
            b.beam(B[i], B[j], 0.016, c);
            b.beam(T[i], B[i], 0.018, c);
            ink(b, 0, () => {
              for (let k = 1; k < 7; k++) {
                const t = k / 7,
                  L = (p, q) => p.map((v, m) => v + (q[m] - v) * t);
                b.beam(L(T[i], T[j]), L(B[i], B[j]), 0.007, c);
              }
              for (let k = 1; k < 4; k++) {
                const t = k / 4,
                  L = (p, q) => p.map((v, m) => v + (q[m] - v) * t);
                b.beam(L(T[i], B[i]), L(T[j], B[j]), 0.007, c);
              }
            });
          }
          ink(b, 0, () => {
            for (let k = 1; k < 6; k++)
              b.beam([-0.38 + k * 0.13, 0.48, 0.24], [-0.38 + k * 0.13, 0.48, -0.24], 0.007, c);
          });
          for (const q of [-0.26, 0.26])
            b.tube(
              [
                [-0.5, 0.95, q * 1.1],
                [-0.68, 1.08, q * 1.1],
                [-0.4, 0.5, q],
                [-0.35, 0.18, q],
                [0.45, 0.16, q * 0.9]
              ],
              0.018,
              0.018,
              c
            );
          b.beam([-0.68, 1.08, -0.29], [-0.68, 1.08, 0.29], 0.026, c);
          for (const x of [-0.35, 0.42])
            for (const q of [-0.25, 0.25]) b.add(new Ring(0.055, 0.025, 6, 12), DARK, [x, 0.08, q]);
        });
      one(-0.4, 0.1, 0.25, '#6e5a52');
      one(0.5, -0.25, 0.1, '#96593a');
      b.solid(1.9, 0.95, 0.8);
      tuftOf(b, -1, 0, 0.3, 12, 0.5);
    }),
  'gate-panel': b =>
    M(b, () => {
      b.box(0.16, 2.3, 0.16, '#85695f', -1.45, 1.15, 0);
      for (const y of [0.2, 1.15, 2.05]) b.box(2.7, 0.07, 0.07, '#85695f', 0, y, 0);
      b.box(0.07, 1.95, 0.07, '#85695f', 1.35, 1.12, 0);
      for (let i = 1; i < 10; i++) b.beam([-1.35 + i * 0.27, 0.2, 0], [-1.35 + i * 0.27, 2.05, 0], 0.022, '#85695f');
      b.solid(3, 2.1, 0.16);
    }),
  'street-lamp': b => {
    M(b, () => {
      b.cyl(0.28, 0.34, 0.3, '#8a7a6a', 0, 0.15, 0);
      b.cyl(0.17, 0.22, 1.3, '#a08c70', 0, 0.9, 0, [0, 0, 0], { seg: 12 });
      b.cyl(0.075, 0.11, 5.2, '#8b8a7a', 0, 4, 0, [0, 0, 0], { seg: 12 });
      b.tube(
        [
          [0, 6.3, 0],
          [0.25, 6.65, 0],
          [0.7, 6.7, 0],
          [1.05, 6.55, 0]
        ],
        0.05,
        0.05,
        '#8b8a7a'
      );
      b.blob(0.34, '#9a9484', 1.35, 6.4, 0, [1.5, 0.5, 0.75], { rough: 0 });
    });
    made(b, 1.1, () =>
      b.add(new THREE.SphereGeometry(0.26, 14, 8), '#e8dcb5', [1.38, 6.3, 0], [0, 0, 0], [1.3, 0.5, 0.7], 0, 1.6, 0)
    );
    b.post(0.3, 6);
    beds(b, 0.3, 0.3, 3);
  },
  cone: b =>
    P(b, () => {
      b.box(0.5, 0.05, 0.5, '#c7622c', 0, 0.03, 0);
      const P0 = [
        [0.17, 0.05, '#cf6a30'],
        [0.135, 0.22, '#d8d2c4'],
        [0.11, 0.34, '#cf6a30'],
        [0.085, 0.46, '#d8d2c4'],
        [0.06, 0.58, '#cf6a30'],
        [0.03, 0.74]
      ];
      for (let i = 0; i < 5; i++)
        b.cyl(
          P0[i + 1][0],
          P0[i][0],
          P0[i + 1][1] - P0[i][1],
          P0[i][2],
          0,
          (P0[i][1] + P0[i + 1][1]) / 2,
          0,
          [0, 0, 0],
          { seg: 18 }
        );
    }),
  rubble: b => {
    St(b, () => {
      b.blob(1.1, '#a39272', 0, -0.05, 0, [1.4, 0.3, 0.9], { rough: 1 });
      for (let i = 0; i < 12; i++)
        b.blob(rr(b, 0.08, 0.2), '#9a9488', rr(b, -1.2, 1.2), 0.2, rr(b, -0.7, 0.7), [1, 0.7, 1], { rough: 1 });
      for (let i = 0; i < 9; i++)
        b.box(0.36, 0.14, 0.18, pick(b, ['#a8604c', '#96543f', '#b56f58']), rr(b, -0.2, 1.2), 0.25, rr(b, -0.5, 0.6), [
          b.R(),
          b.R() * 6,
          b.R()
        ]);
    });
    tuftOf(b, -1, 0.1, 0.5, 12, 0.4);
  },
  'food-stand': b => {
    W(b, () => {
      for (const x of [-1.5, 1.5])
        for (const z of [-1, 1]) b.beam([x, 0, z], [x * 1.02, z > 0 ? 2.4 : 2.7, z], 0.055, '#8a6d55');
      slab(b, -1.5, 1.5, 0.1, 0.95, 0.55, 0.62, '#9a7b5d');
      slab(b, -1.6, 1.6, 0.95, 1.04, 0.4, 1.1, '#b08d64');
      for (let i = 0; i < 10; i++) b.box(0.28, 0.8, 0.03, pick(b, WOODS), -1.35 + i * 0.3, 0.5, 0.64);
    });
    cloth(
      b,
      (u, v) => [
        (u * 2 - 1) * 1.85,
        2.78 - 0.42 * v - 0.12 * Math.sin(u * Math.PI) + 0.03 * Math.sin(u * 16),
        -1.25 + 2.7 * v
      ],
      16,
      8,
      (u, v) => (Math.floor(u * 4) === 2 && v > 0.4 && v < 0.7 ? '#a8785a' : '#b5a07c'),
      { th: 0.014, sway: 0.02, under: '#8f7c5e' }
    );
    cloth(b, (u, v) => [-0.9 + 1.6 * u, 1.05 - 0.6 * v, 1.12 + 0.03 * Math.sin(u * 9)], 8, 4, '#b5677a', {
      th: 0.012,
      sway: 0.03
    });
    bottle(b, -1.2, 1.04, 0.7, 0.35, '#c98a2c');
    bottle(b, -1, 1.04, 0.8, 0.3, '#c98a2c');
    bottle(b, 0.9, 1.04, 0.6, 0.32, '#6d8a62');
    M(b, () => {
      b.box(0.45, 0.3, 0.35, '#6f5a52', 1.25, 1.2, 0.7);
      b.box(0.4, 0.1, 0.2, '#a8a298', 1.25, 1.38, 0.62, [0.4, 0, 0]);
    });
    made(b, 1.05, () => {
      for (let i = 0; i < 7; i++)
        b.blob(
          0.1,
          pick(b, ['#d98a2b', '#c9652f', '#b9a03a']),
          -0.5 + (i % 4) * 0.2,
          1.12 + (i > 3 ? 0.14 : 0),
          0.7 + (i % 2) * 0.1,
          [1.1, 1, 1],
          { rough: 0.1 }
        );
    });
    stormLamp(b, 0, 2.45, 0.2, 0.85, 1.5);
    P(b, () => b.box(1.5, 0.36, 0.04, '#6f8f84', 0, 2.2, 1.18));
    on(b, [0, 2.06, 1.2], 0, () => word(b, 'MANGO', -0.6, 0, 0.24, 0.02, '#efe2c0', 0.012));
    b.solid(3.1, 1.04, 0.7, 0, -1, 0.75);
    for (const x of [-1.5, 1.5]) b.post(0.08, 2.6, x, -1);
    beds(b, 1.5, 1, 6);
  },
  'canopy-crates': b => {
    const hx = 2.2,
      hz = 1.8;
    W(b, () => {
      for (const x of [-hx, hx]) for (const z of [-hz, hz]) b.beam([x, 0, z], [x, 2.7, z], 0.06, '#7d6450');
    });
    cloth(
      b,
      (u, v) => {
        const X = u * 2 - 1,
          Z = v * 2 - 1;
        return [
          X * (hx + 0.2),
          2.75 + 0.35 * (1 - Math.max(Math.abs(X), Math.abs(Z))) - 0.25 * (1 - X * X) * Math.abs(Z),
          Z * (hz + 0.2)
        ];
      },
      14,
      12,
      '#4f78a0',
      { th: 0.014, sway: 0.02 }
    );
    crateBox(b, 1, -1.2, 0, -0.9, 0.1);
    crateBox(b, 1, -0.1, 0, -1, -0.1);
    crateBox(b, 0.9, -0.7, 1, -0.95, 0.2);
    oildrum(b, 1.3, -1, '#b8662f');
    oildrum(b, 1.5, 0, '#8a8a84');
    M(b, () => {
      for (let i = 0; i < 4; i++)
        b.box(3, 0.12, 0.12, RUST, -0.3, 0.08 + (i > 2 ? 0.13 : 0), 0.5 + (i % 3) * 0.2, [0, 0.03 * i, 0]);
    });
    b.solid(2.3, 1, 1.1, -0.65, -1, -0.95);
    b.post(0.44, 1.25, 1.3, -1);
    b.post(0.44, 1.25, 1.5, 0);
    for (const x of [-hx, hx]) for (const z of [-hz, hz]) b.post(0.1, 2.7, x, z);
    beds(b, hx, hz, 6);
  },
  'fence-corr': fence(7.2, (b, h) => {
    fposts(b, h);
    corr(b, -h, h, 0.05, 1.85, ['#a8a29a', '#8f5c48', '#b5aea4', '#9a7464', '#8a8c88'], { mt: MT.METAL, ragged: 0.25 });
  }),
  'fence-corr-sign': fence(7.2, (b, h) => {
    fposts(b, h, 2.4);
    corr(b, -h, h, 0.05, 1.85, ['#a39c94', '#8f6a5a', '#b0a89c'], { mt: MT.METAL, ragged: 0.2 });
    ink(b, 0, () => {
      b.add(new Ring(0.5, 0.05, 4, 26), '#6b3f34', [0, 1, 0.05], [0, 0, 0], [1, 1, 0.3]);
      paint(
        b,
        [
          [-0.34, 0.66],
          [0.34, 1.34]
        ],
        0.05,
        '#6b3f34',
        0.055
      );
    });
  }),
  'fence-plank': fence(7.2, (b, h) => {
    W(b, () => {
      for (const y of [0.55, 1.35]) b.box(h * 2, 0.11, 0.07, '#6f5a4a', 0, y, -0.06);
      for (let x = -h + 0.12; x < h; x += 0.25) {
        const l = rr(b, 1.45, 2.1);
        b.box(
          0.22,
          l,
          0.05,
          pick(b, ['#a38c70', '#8c8378', '#7d6654', '#97806a']),
          x,
          l / 2 + 0.03,
          0,
          [0, 0, rr(b, -0.03, 0.03)],
          { vary: 0.08 }
        );
      }
      for (let x = -h; x <= h + 0.01; x += 2.4) b.box(0.14, 2, 0.14, '#6f5a4a', x, 1, -0.13);
    });
  }),
  'fence-patch': fence(7.2, (b, h) => {
    fposts(b, h);
    corr(b, -h, h, 0.05, 1.1, ['#96593a', '#7d6a60', '#8d7a6e'], { mt: MT.METAL });
    on(b, [0, 0, 0.03], 0, () =>
      corr(b, -h, h, 1, 2, ['#8f9a88', '#b08c5e', '#7f8a80', '#9a6a52'], { mt: MT.METAL, ragged: 0.35 })
    );
    P(b, () => b.box(0.9, 0.8, 0.03, '#8f8a82', -1.2, 1, 0.09, [0, 0, 0.1]));
  }),
  'fence-hoods': fence(7.2, (b, h) => {
    fposts(b, h, 3.6, 1.7);
    W(b, () => b.box(h * 2, 0.12, 0.1, '#7d6654', 0, 1.5, 0));
    const C = ['#b5602f', '#7a8078', '#b5602f', '#b08a3a', '#6f8f84', '#8f4a3c'];
    for (let i = 0; i < 7; i++)
      on(b, [-h + 0.52 + i * 1.03, 0.1, 0.08], [-0.08, 0, rr(b, -0.05, 0.05)], () =>
        P(b, () => {
          if (i % 3 === 0)
            plate(
              b,
              [
                [-0.45, 0],
                [0.45, 0],
                [0.42, 1.2],
                [0.2, 1.32],
                [-0.2, 1.32],
                [-0.42, 1.2]
              ],
              -0.03,
              0.03,
              C[i % 6],
              { bevel: 0.01 }
            );
          else {
            b.box(0.92, 0.68, 0.06, C[i % 6], 0, 0.4, 0);
            for (const [p, q] of [
              [
                [-0.42, 0.74],
                [-0.28, 1.3]
              ],
              [
                [-0.28, 1.3],
                [0.36, 1.3]
              ],
              [
                [0.36, 1.3],
                [0.43, 0.74]
              ]
            ])
              b.beam([...p, 0], [...q, 0], 0.035, C[i % 6]);
            b.box(0.15, 0.04, 0.04, DARK, -0.3, 0.62, 0.04);
          }
          for (let k = 0; k < 3; k++) blot(b, rr(b, -0.35, 0.35), rr(b, 0.1, 0.65), 0.12, 0.1, RUST, 0.036);
        })
      );
  }),
  'fence-tires': fence(7.2, (b, h) => {
    W(b, () => {
      for (const x of [-h, 0, h]) b.box(0.13, 2, 0.13, '#8a7460', x, 1, -0.2);
    });
    for (let i = 0; i < 7; i++) {
      const x = -h + 0.5 + i * 1.03;
      for (let j = 0; j < 3; j++) tire(b, x + (j % 2) * 0.06, 0.14 + j * 0.26, 0, [Math.PI / 2, 0, i], 0.46);
      tire(b, x, 1.2, 0.05, [0.12, 0, i], 0.42);
    }
  }),
  'fence-chain': fence(7.2, (b, h) => {
    M(b, () => {
      const c = '#8d8780';
      for (const x of [-h, 0, h]) {
        b.cyl(0.045, 0.045, 2.1, c, x, 1.05, 0, [0, 0, 0], { seg: 9 });
        for (const q of [-1, 1]) b.beam([x, 2.05, 0], [x, 2.4, q * 0.22], 0.02, c);
      }
      for (const y of [0.12, 2.02]) b.beam([-h, y, 0], [h, y, 0], 0.022, c);
      ink(b, 0, () => {
        const s = 0.3;
        for (let x = -h - 1.9; x < h; x += s) {
          const a = Math.max(-h, x),
            e = Math.min(h, x + 1.9);
          if (e - a > 0.05) {
            b.beam([a, 0.12 + (a - x), 0], [e, 0.12 + (e - x), 0], 0.008, '#a09a92', { seg: 3 });
            b.beam([a, 2.02 - (a - x), 0], [e, 2.02 - (e - x), 0], 0.008, '#a09a92', { seg: 3 });
          }
        }
        const p = [];
        for (let i = 0; i <= 96; i++) {
          const t = i / 96;
          p.push([-h + h * 2 * t, 2.3 + Math.sin(i * 0.78) * 0.2, Math.cos(i * 0.78) * 0.2]);
        }
        b.tube(p, 0.01, 0.01, '#b0a9a0', { per: 1 });
      });
    });
  }),
  'fence-post-lamp': b => {
    St(b, () => brick(b, 0, 0, 0.28, 0.28, 0, 1.5));
    stormLamp(b, 0, 2.5, 0, 1, 1.5);
    b.solid(0.6, 1.6, 0.6);
  },
  mat: b =>
    cloth(b, (u, v) => [(u - 0.5) * 1.9, 0.03 + 0.025 * Math.sin(u * 9), (v - 0.5) * 1.1], 14, 6, '#b0883f', {
      th: 0.012,
      vary: 0.12
    }),
  can: b =>
    M(b, () => {
      b.cyl(0.09, 0.09, 0.26, '#a8503f', 0, 0.13, 0, [0, 0, 0], { seg: 14 });
      b.cyl(0.075, 0.09, 0.02, '#b5b0a6', 0, 0.27, 0, [0, 0, 0], { seg: 14 });
    }),
  sticks: b =>
    made(b, MT.BARK, () => {
      for (const [p, q] of [
        [
          [-0.8, 0.05, 0],
          [0.8, 0.12, 0.2]
        ],
        [
          [-0.5, 0.1, -0.3],
          [0.6, 0.08, 0.5]
        ],
        [
          [-0.3, 0.15, 0.4],
          [0.5, 0.12, -0.3]
        ]
      ])
        b.tube([p, p.map((v, i) => (v + q[i]) / 2 + (i === 1 ? 0.06 : 0.03)), q], 0.05, 0.025, '#54413a');
    }),
  // crew things made of what was lying about
  'coyote-head': b => {
    St(b, () => b.box(1.6, 0.5, 1.4, '#8f8478', 0, 0.25, 0));
    P(b, () => {
      const c = '#a8663c',
        c2 = '#8a5236';
      plate(
        b,
        [
          [-0.55, 0.7],
          [-0.75, 1.5],
          [-0.5, 2.1],
          [0.5, 2.1],
          [0.75, 1.5],
          [0.55, 0.7]
        ],
        -0.5,
        0.45,
        c,
        { bevel: 0.1 }
      );
      plate(
        b,
        [
          [-0.3, 0.55],
          [-0.34, 1.2],
          [-0.2, 1.45],
          [0.2, 1.45],
          [0.34, 1.2],
          [0.3, 0.55]
        ],
        0.4,
        1.25,
        c2,
        { bevel: 0.08 }
      );
      for (const q of [-1, 1]) {
        plate(
          b,
          [
            [q * 0.2, 2],
            [q * 0.7, 1.9],
            [q * 0.72, 3]
          ].sort((a, e) => a[0] - e[0]),
          -0.15,
          0.1,
          c,
          { bevel: 0.03 }
        );
        b.box(0.2, 0.5, 0.1, c2, q * 0.62, 1.4, 0.5);
      }
    });
    made(b, 1.1, () => {
      for (const q of [-1, 1])
        b.add(
          new THREE.SphereGeometry(0.13, 12, 8),
          '#ffd27a',
          [q * 0.34, 1.68, 0.5],
          [0, 0, 0],
          [1, 0.7, 0.5],
          0,
          1.8,
          0
        );
    });
    M(b, () => {
      b.blob(0.13, DARK, 0, 1.32, 1.3, [1.2, 0.8, 0.8], { rough: 0 });
      for (let i = 0; i < 6; i++)
        b.add(new Tin(0.005, 0.045, 0.18, 6), '#c9c2b2', [-0.2 + i * 0.08, 0.62, 1.24], [Math.PI, 0, 0]);
      for (const q of [-1, 1])
        for (let i = 0; i < 4; i++)
          b.cyl(0.03, 0.03, 0.05, '#c2bbb0', q * 0.5, 0.95 + i * 0.28, 0.5, [Math.PI / 2, 0, 0], { seg: 7 });
    });
    b.solid(1.7, 2.1, 1.5);
    beds(b, 0.8, 0.7, 6);
  },
  'totem-ripio': b => {
    M(b, () => b.cyl(0.13, 0.16, 4.6, IRON, 0, 2.3, 0));
    tiresUp(b, 0, 0, 3, 0.62);
    P(b, () => {
      for (const [y, r, c] of [
        [1.45, 0.52, '#9a4825'],
        [2.25, 0.46, '#5d9a97'],
        [2.95, 0.4, '#c99a3c']
      ]) {
        b.cyl(r, r, 0.6, c, 0, y, 0);
      }
    });
    made(b, 1.1, () => {
      for (const y of [1.5, 2.3, 3])
        for (const q of [-1, 1])
          b.add(
            new THREE.SphereGeometry(0.1, 10, 8),
            '#f4dfae',
            [q * 0.2, y, 0.44 - (y - 1.5) * 0.07],
            [0, 0, 0],
            [1, 1, 0.6],
            0,
            1,
            0
          );
    });
    M(b, () => {
      for (const y of [1.3, 2.1, 2.82]) b.box(0.34, 0.06, 0.05, DARK, 0, y, 0.5 - (y - 1.3) * 0.07);
      on(b, [0, 4, 0], 0, () => {
        b.add(new Ring(0.55, 0.07, 8, 26), '#8a857c', [0, 0, 0]);
        for (let i = 0; i < 4; i++)
          b.beam(
            [0, 0, 0],
            [Math.cos(i * 1.571 + 0.785) * 0.55, Math.sin(i * 1.571 + 0.785) * 0.55, 0],
            0.035,
            '#8a857c'
          );
      });
      for (const q of [-1, 1])
        b.tube(
          [
            [0, 2.6, 0],
            [q * 0.8, 2.7, 0],
            [q * 1.1, 3.3, 0.1]
          ],
          0.06,
          0.05,
          '#8d7a6e'
        );
    });
    b.post(0.6, 3.2);
    beds(b, 0.7, 0.7, 5);
  },
  'flag-ripio': b => {
    M(b, () => b.cyl(0.06, 0.08, 5.4, '#8a7a6e', 0, 2.7, 0));
    tiresUp(b, 0, 0, 2, 0.6);
    cloth(b, (u, v) => [0.06 + 2.3 * u, 5.2 - 1.5 * v - 0.12 * u, 0.12 * Math.sin(u * 7) * u], 22, 12, '#9a4825', {
      th: 0.012,
      sway: 0.18
    });
    for (const q of [1, -1])
      on(b, [1.2, 0, 0], q > 0 ? 0 : Math.PI, () => {
        ink(b, 0, () => {
          const n = b.p.length;
          word(b, 'RIPIO', -0.82, 4.2, 0.42, 0.03, '#f0dbb4', 0.15);
          for (let i = (n / 3) * 2; i < b.f.length; i += 2) b.f[i] = 0.1;
        });
      });
    b.post(0.55, 0.7);
    beds(b, 0.6, 0.6, 4);
  },
  'mask-wall': b => {
    planksWall(b, -2, 2, 0, 2.5, WOODS, { w: 0.3 });
    W(b, () => {
      for (const x of [-2, 2]) b.box(0.18, 2.9, 0.18, '#6f5a4a', x, 1.45, -0.05);
      b.box(4.5, 0.1, 0.7, '#7d6654', 0, 2.72, 0.15);
    });
    for (const [x, y, c, e] of [
      [-1.4, 1.7, '#b5602f', 0],
      [-0.5, 1.85, '#5d9a97', 1],
      [0.45, 1.65, '#c4939a', 0],
      [1.4, 1.85, '#c99a3c', 1],
      [-0.9, 0.95, '#8a857c', 1],
      [0.9, 0.95, '#6b6880', 0]
    ])
      on(b, [x, y, 0.1], [0, 0, rr(b, -0.1, 0.1)], () => {
        P(b, () => {
          b.add(new THREE.SphereGeometry(0.34, 18, 12), c, [0, 0, 0], [0, 0, 0], [1, 1.15, 0.45], 0, 0, 0.03);
          if (e)
            for (const q of [-1, 1])
              plate(
                b,
                [
                  [q * 0.1, 0.28],
                  [q * 0.32, 0.18],
                  [q * 0.3, 0.6]
                ].sort((a, k) => a[0] - k[0]),
                -0.03,
                0.03,
                c,
                { bevel: 0.01 }
              );
        });
        ink(b, 0, () => {
          for (const q of [-1, 1]) b.blob(0.07, DARK, q * 0.13, 0.06, 0.13, [1, 1.1, 0.4], { rough: 0 });
          b.box(0.18, 0.035, 0.03, DARK, 0, -0.17, 0.135);
        });
      });
    b.solid(4.2, 2.6, 0.25);
    beds(b, 2, 0.2, 7);
  },
  'camo-den': b => {
    cloth(
      b,
      (u, v) => {
        const a = u * Math.PI,
          r = 2.2;
        return [
          -Math.cos(a) * r,
          Math.sin(a) ** 0.8 * 2 + 0.03 * Math.sin(u * 30 + v * 9),
          (v - 0.5) * 4 + 0.1 * Math.sin(u * 8)
        ];
      },
      20,
      10,
      (u, v) =>
        ['#6a7048', '#4f5638', '#7d7250', '#8a7f5c'][
          Math.floor(Math.abs(Math.sin(u * 9.1 + Math.sin(v * 7) * 2) * 3.99))
        ],
      { th: 0.02, sway: 0.008 }
    );
    W(b, () => {
      for (const z of [-1.9, 0, 1.9])
        b.tube(
          Array.from({ length: 9 }, (_, i) => {
            const a = (i / 8) * Math.PI;
            return [-Math.cos(a) * 2.12, Math.sin(a) ** 0.8 * 1.92, z];
          }),
          0.05,
          0.05,
          '#7d6148'
        );
    });
    crateBox(b, 0.7, -1.2, 0, -0.8, 0.2);
    made(b, MT.CLOTH, () => b.box(0.9, 0.16, 1.8, '#8a6a52', 0.9, 0.1, -0.4));
    stormLamp(b, 0, 1.9, 0.3, 0.9, 1.4);
    for (const x of [-2.1, 2.1]) b.solid(0.25, 1.6, 4, x);
    b.solid(0.8, 0.7, 0.8, -1.2, -1, -0.8);
    beds(b, 2.3, 2, 8);
  }
};
YARD['canopy-crates'];
Object.assign(YARD, CARS);
