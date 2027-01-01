// Fixtures and small things around camp, each sculpted from its painting.
import { MT, Ring, Tin, Tip, Turned, own } from './look.js';
import * as THREE from 'three';
import {
  raw,
  made,
  stone,
  TAU,
  V,
  WOODS,
  CON2,
  DARK,
  MOSS,
  MOSS2,
  IVY,
  IVY2,
  ROPE,
  TRUNK,
  INK,
  pick,
  rr,
  on,
  ink,
  slab,
  plate,
  paint,
  blot,
  brush,
  drips,
  tuftOf,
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
  tire,
  crateBox,
  barrelOf,
  drum,
  pail,
  stormLamp,
  bottle,
  frondFern,
  flower5,
  crack,
  skin
} from './kit.js';
import { write } from './letters.js';
const R90 = Math.PI / 2,
  PINKS = ['#ee6fb4', '#e2559f', '#f59ccb'];

// A-frame tent: ridge along z, flaps open toward +z
const aTent = (c, lit, dk, pt) => b => {
  const W = 1.35,
    L = 1.75,
    H = 2.05,
    S = s => (u, v) => {
      const x = v,
        z = u * 2 - 1,
        sag = Math.sin(v * Math.PI) * 0.1 + (1 - z * z) * (1 - v) * 0.1 + Math.sin(u * 17 + v * 3) * 0.02;
      return [
        s * (x * W * (1 + 0.04 * Math.cos(u * 12))),
        H * (1 - v) + (z > 0 ? 0 : 0.12) * (1 - v) - sag + 0.05,
        z * (L - 0.16 * (1 - v))
      ];
    };
  for (const s of [-1, 1]) {
    cloth(b, S(s), 12, 7, (u, v) => (v < 0.2 ? lit : v > 0.8 ? dk : c), { sway: 0.03, under: dk, vary: 0.05 });
    for (const [u0, u1, v0, v1] of [
      [0.52, 0.68, 0.4, 0.64],
      [0.74, 0.87, 0.68, 0.88]
    ])
      patch(b, S(s), 1 - u1, 1 - u0, v0, v1, pt, s);
    for (const u of [0.02, 0.5, 0.98]) {
      const p = S(s)(u, 1);
      board(b, [p[0] - s * 0.05, -0.15, p[2]], [p[0] + s * 0.12, 0.28, p[2]], 0.1, 0.1, TRUNK);
    }
  }
  // front flaps parted over the dark, back closed
  for (const e of [-1, 1]) {
    made(b, e > 0 ? MT.PLAIN : MT.CLOTH, () =>
      plate(
        b,
        [
          [-W * 0.93, 0.03],
          [W * 0.93, 0.03],
          [0, H - 0.05]
        ],
        e * (L - 0.22) - 0.02,
        e * (L - 0.22) + 0.02,
        e > 0 ? '#1f1d1a' : dk,
        { vary: 0 }
      )
    );
  }
  // the back: one sheet hanging from the ridge, sewn down the middle, a flap to let the air in
  const back = (u, v) => {
    const x = (u * 2 - 1) * W * (0.035 + 0.965 * v);
    return [
      x,
      (H + 0.01) * (1 - v) + 0.02 - Math.abs(u - 0.5) * 0.08 * (1 - v) + Math.sin(u * 15) * 0.015 * v,
      -L + 0.16 * (1 - v) - 0.02 - Math.sin(u * 19 + v * 2) * 0.022 * v - Math.sin(v * Math.PI) * 0.03
    ];
  };
  cloth(b, back, 12, 7, (u, v) => (v > 0.84 ? dk : Math.abs(u - 0.5) < 0.05 && v > 0.3 ? lit : c), {
    vary: 0.05,
    as: 1
  });
  patch(b, back, 0.62, 0.8, 0.58, 0.78, pt, 1);
  for (const s of [-1, 1])
    cloth(
      b,
      (u, v) => {
        const y = (H - 0.02) * (1 - v),
          o = s * (0.02 + v * 0.12 + Math.sin(v * 5) * 0.02),
          e = s * W * v * 0.98;
        return [o + (e - o) * u, y + 0.03, L - 0.16 + 0.16 * v + Math.sin(u * 7) * 0.05 * v];
      },
      6,
      7,
      (u, v) => (u < 0.25 ? dk : c),
      { sway: 0.05 }
    );
  b.beam([0, -0.1, L - 0.1], [0, H + 0.15, L - 0.12], 0.045, TRUNK);
  b.beam([0, H + 0.02, -L + 0.1], [0, H + 0.06, L - 0.1], 0.035, TRUNK);
  for (let i = 0; i < 5; i++) tuftOf(b, rr(b, -1.4, 1.4), 0, pick(b, [L + 0.15, -L]), 6, 0.35);
  b.solid(1.7, 1.4, 3.2);
};
// wall tent with stitched patches and guy lines
const wallTent = b => {
  const W = 1.45,
    L = 1.8,
    e = 1.35,
    H = 2.75,
    C = '#a8614a',
    D = '#8b4c3b',
    K = '#c07a5e';
  const S = s => (u, v) => {
      const z = (u * 2 - 1) * L,
        k = 1 - (u * 2 - 1) ** 2;
      return [
        s * W * v * 1.03,
        H - (H - e) * v - Math.sin(v * Math.PI) * 0.12 - k * 0.13 * (1 - v) + Math.sin(u * 15) * 0.02,
        z
      ];
    },
    Wl = s => (u, v) => [s * (W + v * 0.1 + Math.sin(u * 14) * 0.035 * v), e * (1 - v), (u * 2 - 1) * L];
  for (const s of [-1, 1]) {
    cloth(b, S(s), 12, 7, (u, v) => (v < 0.16 ? K : C), { sway: 0.03, under: D, vary: 0.05 });
    cloth(b, Wl(s), 12, 4, D, { vary: 0.05 });
    patch(b, S(s), 0.38, 0.58, 0.35, 0.68, '#c98a4e', s);
    patch(b, S(s), 0.1, 0.2, 0.05, 0.28, '#b58c70', s);
    patch(b, Wl(s), 0.68, 0.8, 0.3, 0.7, '#b58c70', s);
    patch(b, Wl(s), 0.2, 0.32, 0.35, 0.75, '#6f8a78', s);
    for (const z of [-L, 0, L]) {
      const p = [s * W, e, z],
        q = [s * (W + 1.15), 0.05, z * 1.12];
      rope(b, p, q, 0, 0.022, INK, 1);
      board(b, [q[0] - s * 0.05, -0.15, q[2]], [q[0] + s * 0.08, 0.25, q[2]], 0.09, 0.09, TRUNK);
    }
  }
  // the back wall hangs in folds from the slope, with a stitched-up window
  const back = (u, v) => {
    const x = (u * 2 - 1) * W,
      top = H - 0.06 - ((H - e) * Math.abs(x)) / W;
    return [x * (1 + 0.06 * v), top * (1 - v), -L - 0.03 - Math.sin(u * 21) * 0.03 * v - Math.sin(v * Math.PI) * 0.03];
  };
  cloth(b, back, 14, 7, (u, v) => (v > 0.86 ? K : Math.abs(u - 0.5) < 0.04 ? C : D), { vary: 0.05, as: 1 });
  patch(b, back, 0.4, 0.6, 0.4, 0.62, '#b58c70', 1);
  patch(b, back, 0.78, 0.9, 0.55, 0.8, '#6f8a78', 1);
  plate(
    b,
    [
      [-W * 0.95, 0.02],
      [W * 0.95, 0.02],
      [W * 0.95, e],
      [0, H - 0.12],
      [-W * 0.95, e]
    ],
    L - 0.12,
    L - 0.08,
    '#211a17',
    { vary: 0 }
  );
  plate(
    b,
    [
      [-W * 0.9, 0.02],
      [W * 0.9, 0.02],
      [0.6, 0.55],
      [-0.6, 0.55]
    ],
    L - 0.08,
    L - 0.04,
    '#7d705c'
  );
  for (const s of [-1, 1])
    cloth(
      b,
      (u, v) => {
        const o = s * (0.05 + v * v * 0.5),
          y = (H - 0.05) * (1 - v),
          out = Math.min(W, ((H - y) / (H - e)) * W) * s * 1.01;
        return [o + (out - o) * u, y + 0.02, L + Math.sin(u * 9) * 0.05 * v + (1 - u) * v * 0.12];
      },
      7,
      8,
      (u, v) => (u < 0.2 ? K : C),
      { sway: 0.05, vary: 0.06 }
    );
  b.beam([0, -0.1, L + 0.02], [0, H + 0.3, L + 0.02], 0.05, TRUNK);
  b.beam([0, H - 0.1, -L], [0, H + 0.3, -L], 0.05, TRUNK);
  for (const x of [-1.3, 1.35]) tuftOf(b, x, 0, L - 0.3, 10, 0.4);
  b.solid(2.8, 1.7, 3.5);
  b.solid(1.3, 2.6, 3.5, 0, 1.6, 0);
};
// slanting sheet on two crossed-pole frames, bedroll in its shade
const leanTo = (c, lit, dk, bag) => b => {
  const H = 2.2,
    S = (u, v) => {
      const z = (u * 2 - 1) * 1.55;
      return [
        0.35 - v * 1.95,
        H - H * 0.93 * v - Math.sin(v * 2.6) * 0.22 - (1 - (u * 2 - 1) ** 2) * 0.16 * (1 - v),
        z
      ];
    };
  cloth(b, S, 12, 9, (u, v) => (v < 0.12 ? lit : c), { sway: 0.06, under: dk, vary: 0.05 });
  cloth(
    b,
    (u, v) => {
      const z = (u * 2 - 1) * 1.55;
      return [0.35 + v * 0.32, H - v * 0.24 - (1 - (u * 2 - 1) ** 2) * 0.16 + Math.sin(u * 20) * 0.03, z];
    },
    12,
    2,
    lit,
    { sway: 0.1 }
  );
  patch(b, S, 0.3, 0.46, 0.35, 0.55, bag, 1);
  patch(b, S, 0.3, 0.46, 0.35, 0.55, bag, -1);
  patch(b, S, 0.7, 0.8, 0.66, 0.8, lit, -1);
  for (const z of [-1.6, 1.6]) {
    b.beam([1.35, -0.3, z], [0.1, H + 0.4, z], 0.07, TRUNK, { seg: 6 });
    b.beam([-1.75, -0.1, z], [0.62, H + 0.38, z - 0.02], 0.065, TRUNK, { seg: 6 });
    wrap(b, 0.35, H + 0.02, z, 0.11, 3);
    board(b, [-1.7, -0.2, z], [-1.8, 0.35, z], 0.09, 0.09, TRUNK);
  }
  b.beam([0.35, H + 0.05, -1.8], [0.35, H + 0.05, 1.8], 0.055, TRUNK, { seg: 6 });
  cloth(
    b,
    (u, v) => {
      const a = v * Math.PI,
        w = 0.62 * (1 + 0.06 * Math.sin(u * 11));
      return [0.1 + Math.cos(a) * w, 0.06 + Math.sin(a) ** 0.6 * 0.24, 1.4 - u * 2.3];
    },
    12,
    7,
    (u, v) => (u > 0.72 ? '#a59c8f' : bag),
    { vary: 0.06 }
  );
  cloth(b, (u, v) => [0.1 + (u - 0.5) * 1.5, 0.05 + 0.03 * Math.sin(u * 9), 1.5 - v * 3], 5, 8, dk, { vary: 0.05 });
  on(b, [0.1, 0.32, -1.1], [0, 0, R90], () => {
    made(b, MT.CLOTH, () => {
      b.cyl(0.22, 0.22, 1.0, bag, 0, 0, 0, [0, 0, 0], { seg: 11 });
      ink(b, 0.4, () => {
        for (const y of [-0.3, 0.3]) b.cyl(0.235, 0.235, 0.06, dk, 0, y, 0, [0, 0, 0], { seg: 11 });
      });
    });
    ink(b, 0, () => {
      for (const r of [0.16, 0.09]) b.add(new Ring(r, 0.012, 3, 12), INK, [0, -0.505, 0], [R90, 0, 0]);
    });
  });
  b.solid(1, 0.5, 2.8, 0.1);
  b.solid(0.7, H + 0.2, 3.2, 0.2, H - 0.5, 0);
};

const pegLine = (b, a, c, sag, things) => {
  for (const p of [a, c]) {
    b.beam([p[0], -0.4, p[2]], [p[0] + (b.R() - 0.5) * 0.1, p[1] + 0.2, p[2]], 0.1, TRUNK, { r2: 0.08, seg: 7 });
    wrap(b, p[0], p[1], p[2], 0.1, 2);
    b.post(0.15, p[1], p[0], p[2]);
  }
  const at = t => [
    a[0] + (c[0] - a[0]) * t,
    a[1] + (c[1] - a[1]) * t - sag * 4 * t * (1 - t),
    a[2] + (c[2] - a[2]) * t
  ];
  rope(b, a, c, sag, 0.022, '#4a4038', 10);
  things.forEach(f => f(at));
};
// clothes are hollow: a tube of cloth along a line on the washing line's own plane. path(v) -> [along, down, half width, half depth]
const LINE = 4.2,
  sack = (b, at, path, nu, nv, col, o = {}) => {
    const few = b.far ? 0.42 : b.constructor.lite ? 0.85 : 1,
      f = (u, v) => {
        const [s, y, r, e] = path(v, u),
          p = path(Math.max(0, v - 0.02), u),
          q = path(Math.min(1, v + 0.02), u),
          l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1,
          a = u * TAU,
          c = Math.cos(a) * r,
          m = at((s + ((q[1] - p[1]) / l) * c) / LINE),
          d = y - ((q[0] - p[0]) / l) * c,
          crease = Math.sin(s * 9 + d * 7 + u * 13) * 0.016 * Math.min(1, v * 3);
        return [m[0] + Math.sign(Math.sin(a)) * Math.abs(Math.sin(a)) ** 0.7 * e + crease, m[1] - d, m[2]];
      };
    cloth(b, f, Math.round(nu * few), Math.round(nv * few), col, { sway: 0.4, th: 0.009, vary: 0.05, as: 1, ...o });
    return f;
  },
  // a split wooden peg that holds on to the line
  pin = (b, at, s) =>
    ink(b, 0.4, () => {
      const p = at(s / LINE);
      for (const k of [-1, 1])
        b.box(0.022, 0.16, 0.034, '#d9b184', p[0] + k * 0.021, p[1] + 0.022, p[2], [0, 0, k * -0.1], { sway: 0.2 });
    });
const laundry = b => {
  const soft = (a, c, v) => {
      v = Math.max(0, Math.min(1, (v - a) / (c - a)));
      return v * v * (3 - 2 * v);
    },
    RED = '#e0652c',
    PALE = '#f0dfba',
    TROUSER = '#b08a35';
  pegLine(b, [0, 2.45, 2.1], [0, 2.65, -2.1], 0.16, [
    // a striped shirt, its collar sagging between two pegs
    at => {
      const C = 0.98;
      sack(
        b,
        at,
        (v, u) => {
          const c = Math.cos(u * TAU),
            neck = 1 - soft(0.15, 0.48, Math.abs(c)),
            top = 0.03 + neck * (Math.sin(u * TAU) > 0 ? 0.13 : 0.05) + 0.07 * soft(0.7, 1, Math.abs(c));
          return [
            C,
            top + (0.95 - top) * v,
            0.38 - 0.05 * Math.sin(v * 3.1),
            0.02 + 0.1 * soft(0, 0.5, v) + neck * 0.05 * (1 - v)
          ];
        },
        18,
        12,
        (u, v) => (v < 0.09 && Math.abs(Math.cos(u * TAU)) < 0.5 ? RED : Math.floor(v * 12) % 2 ? PALE : RED)
      );
      for (const k of [-1, 1]) {
        sack(
          b,
          at,
          v => [
            C + k * (0.29 + 0.3 * Math.sin(Math.min(1, v * 1.6) * 1.57)),
            0.14 + 0.62 * v * v + 0.1 * v,
            0.125 - 0.045 * v,
            0.055 + 0.02 * Math.sin(v * 3)
          ],
          10,
          9,
          (u, v) => (v > 0.88 ? RED : Math.floor(v * 9) % 2 ? PALE : RED)
        );
        pin(b, at, C + k * 0.27);
      }
    },
    // trousers, mended at the knee
    at => {
      const C = 2.28;
      sack(
        b,
        at,
        v => [C, 0.02 + 0.4 * v, 0.27 + 0.05 * v, 0.025 + 0.1 * v],
        16,
        5,
        (u, v) => (v < 0.2 ? '#7c6128' : TROUSER)
      );
      for (const k of [-1, 1]) {
        const f = sack(
          b,
          at,
          v => [C + k * (0.16 + 0.05 * v), 0.3 + 1.0 * v, 0.165 - 0.035 * v, 0.1 - 0.02 * v],
          12,
          10,
          (u, v) => (v > 0.9 ? '#dcc48a' : TROUSER)
        );
        if (k > 0) for (const q of [0.17, 0.67]) patch(b, f, q, q + 0.16, 0.4, 0.6, '#4f9a94', 1);
        pin(b, at, C + k * 0.2);
      }
    },
    // a pair of socks, and one that has lost its other half
    at => {
      for (const [C, h, c] of [
        [2.96, 0.36, '#3f9a94'],
        [3.27, 0.4, '#3f9a94'],
        [3.6, 0.3, '#d9579f']
      ]) {
        sack(
          b,
          at,
          v => {
            const t = soft(0.42, 0.7, v),
              l = Math.max(0, v - 0.55) / 0.45,
              r = 0.078 * (v > 0.8 ? Math.sqrt(Math.max(0, 1 - ((v - 0.8) / 0.2) ** 2)) : 1);
            return [
              C - 0.03 + 0.2 * l,
              0.015 + h * Math.min(1, v / 0.55) + 0.04 * t,
              r + 0.014 * (t - t * t) * 4,
              r * 0.6
            ];
          },
          8,
          13,
          (u, v) => (v < 0.15 || v > 0.84 || (v > 0.46 && v < 0.62) || (h < 0.35 && Math.floor(v * 13) % 2) ? PALE : c)
        );
        pin(b, at, C - 0.02);
      }
    }
  ]);
};
const bunting = b =>
  pegLine(b, [-2.1, 2.7, 0], [2.1, 2.5, 0], 0.3, [
    at => {
      // the ends of the line, knotted round the posts
      ink(b, 0.4, () => {
        for (const [x, y, k] of [
          [-2.1, 2.7, 1],
          [2.1, 2.5, -1]
        ])
          b.tube(
            [
              [x + k * 0.11, y, 0.08],
              [x + k * 0.17, y - 0.12, 0.12],
              [x + k * 0.13, y - 0.3, 0.1]
            ],
            0.02,
            0.014,
            '#4a4038',
            { per: 1, sway: 0.2 }
          );
      });
      ['#e2559f', '#3f9a94', '#d9579f', '#3f9a94', '#e0a52f'].forEach((c, i) => {
        const t = 0.1 + i * 0.19,
          w = [0.6, 0.66, 0.58, 0.64, 0.6][i],
          h = [0.8, 0.74, 0.82, 0.72, 0.78][i],
          // folded over the line at the top, blown to one side, its point worn
          f = (u, v) => {
            const k = Math.max(0, (v - 0.07) / 0.93),
              p = at(t + (((u - 0.5) * w) / 4.2) * (1 - k * 0.9)),
              worn = v > 0.85 ? Math.sin(u * 15 + i * 2) * 0.03 : 0;
            return [
              p[0] + k * k * 0.06 * Math.sin(i * 2.3),
              p[1] + 0.024 - k * h - worn,
              Math.sin(k * 3.4 + u * 4 + i) * 0.055 * Math.min(1, k * 3) + (v < 0.07 ? 0.012 : 0)
            ];
          },
          rows = 13,
          dark = '#' + new THREE.Color(c).multiplyScalar(0.72).getHexString();
        skin(
          b,
          () =>
            cloth(
              b,
              f,
              b.far ? 4 : 7,
              b.far ? 6 : rows,
              (u, v) => (v < 0.09 ? dark : i % 2 && Math.floor(v * rows) % 4 > 1 ? '#f3e6c8' : c),
              {
                sway: 0.4,
                th: 0.008,
                as: 1,
                vary: 0.05
              }
            ),
          () => {
            if (i % 2 || b.far) return;
            const q = at(t);
            for (const s of [0, 1])
              on(b, [q[0], q[1], 0], [0, s * Math.PI, 0], () => {
                for (const [x, y, r] of i === 2
                  ? [[0, -0.25, 0.1]]
                  : [
                      [-0.13, -0.17, 0.05],
                      [0.09, -0.21, 0.05],
                      [-0.02, -0.38, 0.05]
                    ])
                  blot(b, x, y, r, r, '#f3e6c8', 0.012, { sides: r > 0.06 ? 10 : 7, neat: 1, sway: 0.4 });
              });
          }
        );
      });
    }
  ]);
const paperLanterns = b =>
  pegLine(b, [-2.25, 2.85, 0], [2.25, 2.7, 0], 0.3, [
    at =>
      [0.17, 0.39, 0.62, 0.83].forEach((t, i) => {
        const p = at(t),
          y = p[1] - 0.48,
          r = 0.3;
        b.beam([p[0], p[1], 0], [p[0], y + r, 0], 0.014, INK, { seg: 3, sway: 0.3 });
        {
          const P = [],
            n = 9;
          for (let j = 0; j <= n * 4; j++) {
            const q = j / (n * 4),
              f = 0.3 + q * (Math.PI - 0.6),
              s = Math.abs(Math.sin(q * n * Math.PI));
            P.push(new THREE.Vector2(Math.sin(f) * r * (1.0 - 0.055 * s), -Math.cos(f) * r));
          }
          made(b, MT.CLOTH, () =>
            b.add(
              new THREE.LatheGeometry(P, 32),
              ['#f6dfb8', '#f3cfa0', '#f8e6c6', '#efc394'][i],
              [p[0], y, 0],
              [0, i, 0],
              [1, 0.95, 1],
              0.3,
              0.72,
              0.02
            )
          );
          made(b, MT.WOOD, () => {
            for (let j = 0; j <= n; j++) {
              const f = 0.3 + (j / n) * (Math.PI - 0.6);
              b.add(
                new Ring(Math.sin(f) * r + 0.003, 0.0045, 5, 32),
                '#a87f55',
                [p[0], y - Math.cos(f) * r * 0.95, 0],
                [R90, 0, 0],
                [1, 1, 1],
                0.3
              );
            }
          });
          made(b, MT.CLOTH, () => {
            const c = ['#c8434f', '#d9803a'][i % 2];
            b.beam([p[0], y - r, 0], [p[0], y - r - 0.1, 0], 0.009, c, { seg: 5, sway: 0.35 });
            b.blob(0.026, c, p[0], y - r - 0.11, 0, [1, 1, 1], { d: 1, rough: 0, sway: 0.35 });
            for (let j = 0; j < 9; j++) {
              const a = j * 0.7;
              b.beam(
                [p[0] + Math.cos(a) * 0.012, y - r - 0.12, Math.sin(a) * 0.012],
                [p[0] + Math.cos(a) * 0.035, y - r - 0.29 - (j % 3) * 0.015, Math.sin(a) * 0.035],
                0.006,
                c,
                { seg: 5, sway: 0.45 }
              );
            }
          });
        }
        ink(b, 0.5, () => {
          for (const s of [-1, 1])
            b.cyl(0.12, 0.12, 0.06, '#5a3f3c', p[0], y + s * r * 0.9, 0, [0, 0, 0], { seg: 10, sway: 0.3 });
        });
      })
  ]);
const lanternGallows = b => {
  const C = TRUNK;
  for (const [z, h] of [
    [0.78, 2.75],
    [-0.78, 3.0]
  ]) {
    b.beam([0, -0.4, z], [0, h, z], 0.15, C, { r2: 0.12, seg: 8 });
    b.beam([0.18, -0.3, z + 0.1], [0.16, z > 0 ? 1.0 : 1.15, z + 0.08], 0.12, C, { seg: 7 });
    wrap(b, 0.05, 0.75, z + 0.02, 0.2, 3);
    wrap(b, 0, h - 0.3, z, 0.16, 3);
    b.post(0.2, h, 0, z);
  }
  b.beam([0.02, 2.42, 1.15], [0.02, 2.95, -1.15], 0.13, C, { seg: 8 });
  rope(b, [0.02, 2.66, 0], [0.02, 2.45, 0], 0, 0.025, INK, 1);
  stormLamp(b, 0.02, 2.52, 0, 1.25, 2.4);
};
const chimePost = b => {
  b.beam([0, -0.4, 0], [0, 3.0, 0], 0.19, '#a5805f', { r2: 0.17, seg: 9 });
  ink(b, 0, () => {
    b.cyl(0.13, 0.13, 0.02, '#d9b98f', 0, 3.0, 0, [0, 0, 0], { seg: 8 });
    for (let i = 0; i < 5; i++) {
      const a = b.R() * TAU;
      b.beam(
        [Math.cos(a) * 0.19, 0.3 + b.R(), Math.sin(a) * 0.19],
        [Math.cos(a) * 0.18, 1.4 + b.R() * 0.6, Math.sin(a) * 0.18],
        0.014,
        '#6f4d5c',
        { seg: 3 }
      );
    }
  });
  b.beam([0.05, 2.0, 0], [0.85, 2.8, 0], 0.1, '#a5805f', { seg: 8 });
  ink(b, 0.5, () => {
    for (const [y, t] of [
      [2.72, 0.1],
      [2.55, -0.15],
      [2.35, 0.08],
      [2.0, -0.1],
      [1.85, 0.12]
    ])
      b.add(new Ring(0.2, 0.065, 5, 12), pick(b, PINKS), [0, y, 0], [R90 + t, t, 0]);
    b.add(new Ring(0.115, 0.035, 4, 8), PINKS[0], [0.68, 2.63, 0], [0, R90, 0.8]);
  });
  for (const [x, l, k] of [
    [-0.14, 1.2, 0],
    [-0.2, 0.85, 1]
  ])
    cloth(
      b,
      (u, v) => [x - v * 0.12 + (u - 0.5) * 0.16, 1.95 - v * l, 0.17 + Math.sin(v * 5 + k) * 0.05],
      2,
      6,
      PINKS[k],
      { sway: 0.4, th: 0.014 }
    );
  const X = 0.72;
  rope(b, [X, 2.65, 0], [X, 1.95, 0], 0, 0.025, INK, 1);
  ink(b, 0.5, () => {
    b.add(new Ring(0.26, 0.045, 5, 14), '#b0874f', [X, 1.88, 0], [R90, 0, 0], [1, 1, 1], 0.3);
    for (let i = 0; i < 4; i++) {
      const a = i * R90;
      b.beam([X, 2.1, 0], [X + Math.cos(a) * 0.26, 1.9, Math.sin(a) * 0.26], 0.012, INK, { seg: 3, sway: 0.3 });
    }
  });
  [
    ['#4a5f86', -0.24, 1.5, 0.05],
    ['#e2559f', 0.26, 1.52, 0.05],
    ['#dda23f', 0, 1.32, 0.22],
    ['#e2559f', -0.22, 1.05, 0.1],
    ['#7a5a92', 0.24, 1.08, -0.1],
    ['#5cc0c4', 0.02, 0.72, 0.1],
    ['#dda23f', 0, 1.2, -0.24]
  ].forEach(([c, x, y, z]) => {
    ink(b, 0.3, () => b.beam([X + x, 1.88, z], [X + x, y, z], 0.012, INK, { seg: 3, sway: 0.3 }));
    ink(b, 0.5, () => {
      b.cyl(0.13, 0.13, 0.05, c, X + x, y, z, [R90, 0.3, 0], { seg: 12, sway: 0.4, glow: 0.3 });
      b.cyl(
        0.09,
        0.09,
        0.06,
        '#' + new THREE.Color(c).multiplyScalar(1.25).getHexString(),
        X + x,
        y,
        z,
        [R90, 0.3, 0],
        { seg: 10, sway: 0.4 }
      );
    });
  });
  b.post(0.25, 3);
};
const basketPost = b => {
  b.beam([0.5, -0.4, 0], [0.5, 3.3, 0], 0.1, '#a5805f', { r2: 0.085, seg: 8 });
  let p = [0.5, 2.75, 0];
  for (let i = 1; i <= 8; i++) {
    const a = (i / 8) * Math.PI * 1.15,
      q = [0.5 - 0.38 + Math.cos(a) * 0.38, 2.75 + Math.sin(a) * 0.42, 0];
    b.beam(p, q, 0.035, '#4a4450', { seg: 5 });
    p = q;
  }
  b.add(new Ring(0.09, 0.025, 4, 10), '#4a4450', [-0.2, 2.52, 0]);
  const X = -0.2,
    Y = 1.45;
  ink(b, 0.4, () => {
    for (let i = 0; i < 4; i++) {
      const a = i * R90 + 0.5;
      b.beam([X, 2.45, 0], [X + Math.cos(a) * 0.42, Y + 0.12, Math.sin(a) * 0.42], 0.018, '#4a4450', { seg: 4 });
    }
  });
  on(b, [X, Y, 0], 0, () => {
    b.add(
      new THREE.SphereGeometry(0.45, 24, 14, 0, TAU, R90, R90),
      '#a5764d',
      [0, 0.1, 0],
      [0, 0, 0],
      [1, 0.85, 1],
      0,
      0,
      0.1
    );
    ink(b, 0.5, () => {
      b.add(new Ring(0.45, 0.05, 5, 14), '#b98a5c', [0, 0.1, 0], [R90, 0, 0]);
      for (const [r, y] of [
        [0.42, -0.03],
        [0.33, -0.16]
      ])
        b.add(new Ring(r, 0.025, 4, 14), '#7d5638', [0, y, 0], [R90, 0, 0]);
    });
  });
  ink(b, 0.3, () => {
    for (const [n, c] of [
      [26, '#4f7a45'],
      [22, '#6b9450']
    ])
      leafCloud(
        b,
        n,
        0.19,
        c,
        () => {
          const a = b.R() * TAU,
            r = 0.2 + b.R() * 0.5,
            d = b.R() ** 2;
          return [
            [X + Math.cos(a) * r, Y + 0.35 - d * 1.5 * (r > 0.4 ? 1 : 0) + b.R() * 0.15, Math.sin(a) * r],
            [Math.cos(a), 0.4 - d, Math.sin(a)]
          ];
        },
        { w: 0.4 }
      );
  });
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * TAU,
      p = [];
    for (let k = 0; k < 5; k++)
      p.push([
        X + Math.cos(a) * (0.4 + k * 0.06 - k * k * 0.012),
        Y + 0.2 - k * 0.26,
        Math.sin(a) * (0.4 + k * 0.06 - k * k * 0.012)
      ]);
    vineOn(b, p, 0.018, '#4f6a3c', '#5f8a45');
    flower5(b, ...p[4], 0.18, PINKS[i % 3], [Math.cos(a), 0.3, Math.sin(a)]);
    if (i % 2) flower5(b, ...p[2], 0.17, PINKS[(i + 1) % 3], [Math.cos(a), 0.3, Math.sin(a)]);
  }
  for (let i = 0; i < 12; i++) {
    const a = b.R() * TAU,
      r = rr(b, 0.35, 0.6);
    flower5(b, X + Math.cos(a) * r, Y + rr(b, 0.12, 0.42), Math.sin(a) * r, 0.19, pick(b, PINKS), [
      Math.cos(a),
      0.6,
      Math.sin(a)
    ]);
  }
  b.post(0.18, 3.2, 0.5);
};
const arrowBoard = (b, y, l, h, dir, tilt, c, text, z = 0.15) =>
  on(b, [0, y, z], [0, 0, tilt], () => {
    const e = h / 2,
      x0 = -l * 0.42,
      x1 = l * 0.58,
      p = [
        [x0, -e],
        [x0 + 0.07, -e * 0.3],
        [x0 - 0.03, 0.02],
        [x0 + 0.06, e * 0.6],
        [x0, e],
        [x1 - 0.22, e],
        [x1, 0],
        [x1 - 0.22, -e]
      ].map(q => [q[0] * dir, q[1]]);
    plate(b, dir > 0 ? p : p.reverse(), -0.04, 0.04, c, { bevel: 0.015 });
    // split along the grain on both sides
    for (const f of [0, 1])
      on(b, [0, 0, 0], f * Math.PI, () => {
        const d = f ? -dir : dir;
        made(b, 1, () => {
          for (let i = 0; i < 5; i++) {
            const x = d * rr(b, -0.3, 0.3) * l,
              y = rr(b, -e * 0.85, e * 0.85),
              w = rr(b, 0.08, 0.22);
            brush(
              b,
              [
                [x - w, y],
                [x, y + rr(b, -0.012, 0.012)],
                [x + w, y]
              ],
              0.005,
              '#463a31',
              0.0455
            );
          }
          // the post would stand in front of it on the other side
          if (!f) write(b, text, d * l * 0.05, -h * 0.25, h * 0.5, 0.02, '#f3e6c4', 0.049, { mid: 1 });
        });
        for (const y of [0.13, -0.13]) blot(b, 0, y, 0.022, 0.022, '#4a4440', 0.052, { sides: 7 });
      });
  });
const signPost = b => {
  b.beam([0.05, -0.4, 0], [-0.05, 2.75, 0], 0.12, TRUNK, { r2: 0.1, seg: 7 });
  arrowBoard(b, 2.35, 1.35, 0.36, -1, -0.14, '#a5866a', 'TOWER');
  arrowBoard(b, 1.92, 1.4, 0.34, 1, 0.06, '#94785f', 'VAN');
  arrowBoard(b, 1.5, 1.35, 0.33, 1, -0.32, '#a5866a', 'BRIDGE');
  tuftOf(b, 0, 0, 0.1, 9, 0.35);
  b.post(0.2, 2.7);
};
const signPink = b => {
  board(b, [0, -0.4, 0], [0, 2.75, 0], 0.26, 0.2, '#a5836b');
  on(b, [0, 1.85, 0.16], [0, 0, -0.07], () => {
    plate(
      b,
      [
        [-1.1, -0.42],
        [-1.0, -0.2],
        [-1.12, -0.05],
        [-1.02, 0.15],
        [-1.1, 0.5],
        [0.5, 0.52],
        [1.08, 0.47],
        [1.0, 0.28],
        [1.12, 0.18],
        [1.0, 0],
        [1.1, -0.2],
        [1.02, -0.45],
        [-0.2, -0.47]
      ],
      -0.05,
      0.05,
      '#ee62b0',
      { bevel: 0.02, vary: 0.03 }
    );
    for (const f of [0, 1])
      on(b, [0, 0, 0], f * Math.PI, () => {
        const d = f ? -1 : 1;
        made(b, 1, () => {
          // three planks, and the gaps between them
          for (const [y, x0, x1] of [
            [0.165, -1.01, 1.0],
            [-0.17, -1.0, 1.04]
          ])
            brush(
              b,
              Array.from({ length: 5 }, (_, i) => [d * (x0 + ((x1 - x0) * i) / 4), y + (i % 2 ? 0.006 : -0.004)]),
              0.009,
              '#8e2f66',
              0.053
            );
          for (const [x, y, l] of [
            [-0.75, 0.37, 0.3],
            [0.72, 0.3, 0.26],
            [-0.8, -0.3, 0.2],
            [0.7, -0.34, 0.3]
          ])
            brush(
              b,
              [
                [d * (x - l / 2), y],
                [d * (x + l / 2), y + 0.01]
              ],
              0.005,
              '#a93a7a',
              0.053
            );
          // the name of the place, with its shadow
          if (f) return;
          for (const [o, c, z] of [
            [0.02, '#8e2f66', 0.056],
            [0, '#fff3d6', 0.06]
          ]) {
            write(b, 'CAMP', -0.42 * d + o, 0.2 - o, 0.19, 0.02, c, z, { mid: 1 });
            write(b, 'ENOLA', 0.03 + o, -0.33 - o, 0.37, 0.036, c, z, { mid: 1 });
          }
        });
        if (f) return;
        // a flower, like on the crates
        for (let i = 0; i < 5; i++)
          blot(
            b,
            0.52 * d + Math.cos(i * 1.257 + 0.3) * 0.085,
            0.29 + Math.sin(i * 1.257 + 0.3) * 0.085,
            0.062,
            0.062,
            '#4fb7b0',
            0.056 + i * 0.0006,
            { sides: 9 }
          );
        blot(b, 0.52 * d, 0.29, 0.05, 0.05, '#f6c33c', 0.061, { sides: 8 });
        for (const y of [0.42, -0.4]) blot(b, 0, y, 0.03, 0.03, '#5d4450', 0.0625, { sides: 7 });
      });
  });
  tuftOf(b, 0, 0, 0.1, 8, 0.35);
  b.post(0.25, 2.6);
};
const fenceIron = b => {
  const C = '#5d4b44';
  ink(b, 0.6, () => {
    for (let i = 0; i < 9; i++) {
      const x = -1.4 + i * 0.35,
        h = 2.15 + (i === 4 || i === 5 ? -0.05 : (b.R() - 0.5) * 0.12),
        bend = i === 4 ? 0.22 : i === 5 ? -0.12 : 0;
      b.beam([x, -0.3, 0], [x + bend, 1.1, bend * 0.8], 0.04, C, { seg: 5 });
      b.beam([x + bend, 1.1, bend * 0.8], [x, h, 0], 0.04, C, { seg: 5 });
      b.add(new Tip(0.075, 0.24, 5), C, [x, h + 0.1, 0]);
    }
    board(b, [-1.5, 0.45, 0], [1.5, 0.4, 0], 0.09, 0.06, C);
    board(b, [-1.5, 1.7, 0], [1.5, 1.65, 0], 0.09, 0.06, C);
  });
  post(b, -1.52, 0, -0.4, 2.35, 0.08, C);
  post(b, 1.52, 0, -0.4, 2.3, 0.08, C);
  ivy(b, -1.15, 1.95, 0, 0.9, 1.7, 'x', { n: 80 });
  ivy(b, 1.05, 1.8, 0, 0.9, 1.7, 'x', { n: 90 });
  vineOn(
    b,
    [
      [-1.4, 0.1, 0.06],
      [-1.2, 0.8, 0.08],
      [-1.35, 1.5, 0.06],
      [-0.9, 1.8, 0.06]
    ],
    0.025
  );
  vineOn(
    b,
    [
      [1.45, 0.1, 0.06],
      [1.1, 0.7, 0.08],
      [1.3, 1.3, 0.06],
      [0.7, 1.75, 0.06]
    ],
    0.025
  );
  b.solid(3.1, 2.1, 0.3);
};
const scrapPile = b => {
  const S = ['#a8502f', '#8a4127', '#8d9490', '#4d8f92', '#c3bba8'],
    RUST = ['#9c4a26', '#7a3517', '#b9652f'],
    // wavy roofing iron, or a flat panel with a turned edge; both bent and eaten by rust
    sheet = (x, y, z, w, h, r, c, wavy) =>
      on(b, [x, y, z], r, () =>
        made(b, MT.PAINT, () => {
          const bend = rr(b, -0.12, 0.12),
            k = rr(b, 0, 6),
            bite = Math.floor(rr(b, 0, 4)),
            waves = Math.round(w * 9);
          skin(
            b,
            () =>
              cloth(
                b,
                (u, v) => [
                  (u - 0.5) * w,
                  (v - 0.5) * h + (v > 0.9 ? Math.sin(u * 19 + k) * 0.03 : 0),
                  (wavy ? Math.sin(u * waves * TAU) * 0.026 : u < 0.06 || u > 0.94 ? -0.05 : 0) +
                    bend * (4 * (v - 0.5) ** 2 - 0.4 * Math.sin(u * 5 + k)) +
                    (u > 0.7 && v > 0.6 ? (u - 0.7) * (v - 0.6) * 1.6 * (bite - 1.5) : 0)
                ],
                wavy ? (b.far ? waves * 2 : (waves * 3.5) | 0) : b.far ? 4 : 16,
                b.far ? 2 : wavy ? 3 : 5,
                S[c],
                { th: 0.008, vary: 0.1, as: 1 }
              ),
            () => {
              if (b.far) return;
              for (const f of [0, 1])
                on(b, [0, 0, 0], [0, f * Math.PI, 0], () => {
                  blot(b, rr(b, -0.3, 0.3) * w, h * 0.38, rr(b, 0.18, 0.3) * w, 0.16 * h, pick(b, RUST), 0.004);
                  blot(b, rr(b, -0.3, 0.3) * w, rr(b, -0.3, 0.1) * h, 0.14 * w, 0.14 * h, pick(b, RUST), 0.005);
                  drips(b, -0.36 * w, 0.36 * w, 0.34 * h, 0.35 * h, 3, pick(b, RUST), 0.006);
                });
            }
          );
        })
      );
  for (const q of [
    [-0.35, 0.95, -0.25, 0.85, 1.0, [-0.4, 0.3, 0.25], 2, 1],
    [0.35, 0.85, -0.05, 0.95, 1.0, [-0.5, 0.2, -0.2], 0, 1],
    [0.7, 0.9, -0.3, 0.8, 0.7, [-0.3, -0.2, -0.15], 3, 0],
    [-0.5, 0.5, 0.4, 0.85, 0.85, [-0.7, 0.3, 0.2], 4, 0],
    [-1.0, 0.5, -0.1, 0.7, 0.8, [-0.6, 0.9, 0.4], 1, 1],
    [1.05, 0.45, -0.3, 1.0, 0.7, [-1.2, 0.2, -0.2], 2, 1],
    [-0.9, 0.3, 0.5, 0.7, 0.6, [-1.2, 0.6, 0], 3, 0],
    [0.1, 0.2, 0.8, 0.9, 0.6, [-1.4, 0.1, 0.2], 0, 1]
  ])
    sheet(...q);
  // what the sheets lean on: an oil drum on its side, and a pipe
  drum(b, 0.34, 0.95, -0.62, 0.34, -0.12, '#3f7f86', [0.1, 0.2, -R90 + 0.12]);
  made(b, MT.PAINT, () => {
    b.tube(
      [
        [-1.25, 0.1, -0.62],
        [-0.3, 0.75, -0.62],
        [0.5, 1.3, -0.5],
        [0.72, 1.62, -0.42]
      ],
      0.05,
      0.05,
      '#8f5a3a',
      { per: 2, vary: 0.2 }
    );
  });
  on(b, [0.85, 0.55, 0.75], [-0.35, 0.35, 0], () => tire(b, 0, 0, 0, [0, 0, 0], 0.45));
  board(b, [-1.45, 0.1, 0.75], [-0.35, 0.08, 1.25], 0.2, 0.1, '#a5866b');
  board(b, [0.05, 0.08, 1.45], [1.6, 0.1, 0.95], 0.24, 0.1, '#a5866b');
  board(b, [1.1, 0.3, -0.6], [1.35, 1.45, -0.7], 0.16, 0.08, '#a5866b');
  tuftOf(b, -1.1, 0, 0.85, 12, 0.5);
  tuftOf(b, 1.25, 0, 0.35, 10, 0.45);
  b.solid(2.2, 1.1, 1.5);
};
const plankBench = b => {
  const C = ['#a88e73', '#967d64', '#b59b80'];
  for (const z of [-1.45, 1.45]) {
    b.beam([-0.65, 0.24, z], [0.62, 0.24, z], 0.24, TRUNK, { seg: 9 });
    ink(b, 0, () => {
      for (const [r, c] of [
        [0.19, '#c2a182'],
        [0.11, '#a5866b']
      ])
        b.cyl(r, r, 0.02, c, 0.63 + (0.2 - r) * 0.05, 0.24, z, [0, 0, R90], { seg: 9 });
    });
    board(b, [-0.62, -0.3, z * 0.93], [-0.82, 1.95, z * 0.93], 0.24, 0.2, TRUNK);
  }
  for (const [x, w] of [
    [-0.2, 0.5],
    [0.32, 0.48]
  ]) {
    b.box(w, 0.14, 3.7, pick(b, C), x, 0.56, 0, [0, (b.R() - 0.5) * 0.02, 0], { vary: 0.04 });
    ink(b, 0, () => {
      for (let i = 0; i < 6; i++)
        b.box(0.016, 0.01, rr(b, 0.4, 1.1), INK, x + (b.R() - 0.5) * w * 0.7, 0.635, rr(b, -1.2, 1.2));
    });
  }
  on(b, [-0.62, 1.4, 0], [0, 0, 0.09], () => {
    b.box(0.12, 0.62, 3.8, C[0], 0, 0, 0, [0, 0, 0], { vary: 0.04 });
    ink(b, 0, () => {
      for (let i = 0; i < 7; i++)
        for (const s of [-1, 1])
          b.box(0.01, 0.016, rr(b, 0.4, 1.3), INK, s * 0.062, rr(b, -0.24, 0.24), rr(b, -1.1, 1.1));
      for (const z of [-1.35, 1.35])
        for (const y of [-0.12, 0.12]) b.cyl(0.03, 0.03, 0.02, '#3a3634', 0.065, y, z, [0, 0, R90], { seg: 6 });
    });
  });
  b.solid(1.2, 0.65, 3.7);
  b.solid(0.3, 1.7, 3.7, -0.65);
};
const cratePink = b => {
  crateBox(b, 1.3, 0, 0, 0, 0, { col: '#b39079', frame: '#9c7a68', noBrace: 1 });
  const s = 0.65;
  ink(b, 0.4, () => {
    slab(b, -0.24, 0.24, 1.3, 1.36, -0.66, 0.66, '#ee62b0');
  });
  for (let k = 0; k < 4; k++)
    on(b, [0, 0.65, 0], k * R90, () =>
      on(b, [0, 0, s], 0, () => {
        ink(b, 0.3, () => slab(b, -0.44, 0.44, -0.16, 0.2, -0.02, 0.02, '#ee62b0'));
        ink(b, 0, () => {
          for (let i = 0; i < 5; i++) {
            const a = (i / 5) * TAU;
            b.cyl(0.075, 0.075, 0.012, '#4f94a0', Math.cos(a) * 0.1, 0.02 + Math.sin(a) * 0.1, 0.035, [R90, 0, 0], {
              seg: 7
            });
          }
          b.cyl(0.05, 0.05, 0.014, '#c9a04a', 0, 0.02, 0.04, [R90, 0, 0], { seg: 7 });
        });
      })
    );
  ink(b, 0, () => {
    for (const [x, z] of [
      [-0.42, 0.3],
      [0.42, -0.3]
    ]) {
      for (let i = 0; i < 5; i++) {
        const a = (i / 5) * TAU;
        b.cyl(0.06, 0.06, 0.012, '#4f94a0', x + Math.cos(a) * 0.09, 1.36, z + Math.sin(a) * 0.09, [0, 0, 0], {
          seg: 7
        });
      }
      on(b, [x, 1.365, z], [-R90, 0, 0], () => {
        paint(
          b,
          [
            [-0.05, -0.15],
            [0.03, -0.3],
            [0.13, -0.36],
            [0.16, -0.28],
            [0.09, -0.27]
          ],
          0.016,
          '#4f94a0',
          0
        );
      });
    }
  });
  b.solid(1.3, 1.35, 1.3);
};
const cratesJar = b => {
  crateBox(b, 1.35, 0, 0, 0);
  crateBox(b, 0.85, 0.2, 1.35, -0.3, 0.12);
  crateBox(b, 0.75, 1.05, 0, 0.55, -0.1, { noBrace: 1 });
  ink(b, 0.5, () => {
    on(b, [-0.42, 1.37, 0.32], 0, () => {
      lathe(
        b,
        [
          [0.01, 0],
          [0.17, 0.005],
          [0.2, 0.04],
          [0.2, 0.42],
          [0.18, 0.48],
          [0.135, 0.52],
          [0.135, 0.56]
        ],
        b.constructor.lite ? 12 : 18,
        '#bfe0dc',
        undefined,
        { glow: 0.3 }
      );
      made(b, MT.METAL, () =>
        lathe(
          b,
          [
            [0.15, 0.54],
            [0.155, 0.56],
            [0.15, 0.6],
            [0.155, 0.64],
            [0.14, 0.665],
            [0.01, 0.67]
          ],
          b.constructor.lite ? 12 : 18,
          '#a88a52'
        )
      );
      // what is left of the sweets, seen through the glass, and a label tied on with string
      made(b, MT.PLAIN, () => {
        for (let i = 0; i < (b.constructor.lite ? 7 : 12); i++) {
          const a = i * 2.4,
            y = 0.06 + (i % 4) * 0.055 + b.R() * 0.02;
          b.blob(
            0.034,
            pick(b, ['#e2559f', '#f0b73c', '#4fa7a0', '#e2583e']),
            Math.cos(a) * 0.186,
            y,
            Math.sin(a) * 0.186,
            [1, 1, 0.9],
            { rough: 0, plain: 1, d: 0 }
          );
        }
      });
      cloth(
        b,
        (u, v) => {
          const a = 0.5 + u * 1.3;
          return [Math.cos(a) * 0.208, 0.43 - v * 0.13, Math.sin(a) * 0.208];
        },
        6,
        2,
        '#e9dcb8',
        { th: 0.004, as: 1 }
      );
      b.add(new Tin(0.146, 0.146, 0.022, 12, 1, true), ROPE, [0, 0.5, 0], [0, 0, 0]);
    });
  });
  b.solid(1.35, 1.4, 1.35);
  b.solid(0.8, 0.8, 0.8, 1.05, -1, 0.55);
  b.solid(0.85, 2.2, 0.85, 0.2, 1.2, -0.3);
};
const barrelCart = b => {
  const y = 0.82,
    C = ['#9a7a60', '#866852', '#a98a6e'];
  planks(b, -0.78, 0.78, -1.25, 1.05, y, C, { w: 0.4, rag: 0 });
  for (const s of [-1, 1])
    for (let i = 0; i < 3; i++) {
      board(b, [s * 0.8, y + 0.16 + i * 0.25, -1.3], [s * 0.82, y + 0.16 + i * 0.25, 1.1], 0.23, 0.08, pick(b, C));
      b.box(1.62, 0.23, 0.08, pick(b, C), 0, y + 0.16 + i * 0.25, s > 0 ? 1.08 : -1.28, [0, 0, 0], { vary: 0.05 });
    }
  for (const x of [-0.82, 0.82])
    for (const z of [-1.28, 1.08]) b.box(0.13, z < 0 ? 1.15 : 0.95, 0.13, C[1], x, y + (z < 0 ? 0.5 : 0.4), z);
  for (const x of [-0.62, 0.62]) {
    board(b, [x, y - 0.15, -0.6], [x, 0.12, 3.0], 0.17, 0.15, C[0]);
  }
  for (const s of [-1, 1])
    on(b, [s * 1.06, 0.72, -0.35], [0, R90, 0], () => {
      ink(b, 0.7, () => {
        b.add(new Ring(0.68, 0.075, 5, 22), '#7a5d48', [0, 0, 0], [0, 0, 0], [1, 1, 1.4]);
        for (let i = 0; i < 10; i++) {
          const a = (i / 10) * TAU;
          board(
            b,
            [Math.cos(a) * 0.12, Math.sin(a) * 0.12, 0],
            [Math.cos(a) * 0.64, Math.sin(a) * 0.64, 0],
            0.075,
            0.07,
            C[i % 3]
          );
        }
        b.cyl(0.15, 0.15, 0.24, '#7a5d48', 0, 0, 0, [R90, 0, 0], { seg: 10 });
        b.cyl(0.06, 0.06, 0.3, '#4a4340', 0, 0, 0, [R90, 0, 0], { seg: 7 });
      });
    });
  b.cyl(0.07, 0.07, 2.1, '#5b4a40', 0, 0.72, -0.35, [0, 0, R90], { seg: 6 });
  barrelOf(b, 0.52, 1.25, 0, y + 0.53, -0.35, [R90, 0, 0.1]);
  b.solid(1.8, 1.9, 2.5, 0, -1, -0.1);
};
// an abandoned shopping trolley, gone to seed
const cartWeeds = b => {
  const C = '#7d6a4c',
    C2 = '#5d4e3a',
    y0 = 0.75,
    y1 = 1.55,
    W = (t, z) => z * (0.42 + t * 0.1),
    X = (t, x) => (x < 0 ? -0.75 - t * 0.22 : 0.72 + t * 0.1);
  on(b, [0, 0, 0], [0, 0, -0.04], () => {
    b.mt = MT.METAL;
    ink(b, 0.4, () => {
      for (let i = 0; i <= 4; i++) {
        const t = i / 4,
          y = y0 + (y1 - y0) * t,
          r = i === 4 || !i ? 0.035 : 0.018,
          P = [
            [X(t, -1), y + t * 0.1, W(t, -1)],
            [X(t, 1), y, W(t, -1)],
            [X(t, 1), y, W(t, 1)],
            [X(t, -1), y + t * 0.1, W(t, 1)]
          ];
        for (let k = 0; k < 4; k++) b.beam(P[k], P[(k + 1) % 4], r, i === 4 ? '#94794f' : C, { seg: 4 });
      }
      for (let i = 0; i <= 9; i++)
        for (const s of [-1, 1]) {
          const u = i / 9,
            x = t => X(t, -1) + (X(t, 1) - X(t, -1)) * u;
          b.beam([x(0), y0, W(0, s)], [x(1), y1 + 0.1 * (1 - u), W(1, s)], 0.016, C, { seg: 4 });
        }
      for (let i = 1; i < 6; i++)
        for (const s of [-1, 1])
          b.beam([X(0, s), y0, W(0, -1 + i / 3)], [X(1, s), y1 + (s < 0 ? 0.1 : 0), W(1, -1 + i / 3)], 0.016, C, {
            seg: 4
          });
    });
    ink(b, 0.6, () => {
      for (const s of [-1, 1]) {
        b.beam([-0.9, y1 + 0.05, s * 0.5], [-1.25, y1 + 0.38, s * 0.5], 0.04, C2, { seg: 5 });
        b.beam([-0.8, 0.3, s * 0.4], [-0.85, y0 + 0.3, s * 0.46], 0.04, C2, { seg: 5 });
        b.beam([-0.85, 0.28, s * 0.42], [0.85, 0.28, s * 0.3], 0.04, C2, { seg: 5 });
        b.beam([0.45, 0.28, s * 0.33], [0.6, y0, s * 0.4], 0.035, C2, { seg: 5 });
      }
      b.beam([-1.25, y1 + 0.38, -0.55], [-1.25, y1 + 0.38, 0.55], 0.075, '#b3785c', { seg: 7 });
      for (let i = 0; i < 6; i++)
        b.beam([-0.8 + i * 0.3, 0.28, -0.4 + i * 0.015], [-0.8 + i * 0.3, 0.28, 0.4 - i * 0.015], 0.025, C, { seg: 4 });
    });
    b.mt = undefined;
    for (const [x, z] of [
      [-0.85, 0.42],
      [-0.85, -0.42],
      [0.82, 0.32],
      [0.82, -0.32]
    ]) {
      on(b, [x, 0.14, z], [0, b.R() - 0.5, 0], () => {
        on(b, [0, 0, 0], [R90, 0, 0], () => {
          made(b, MT.PLAIN, () =>
            lathe(
              b,
              [
                [0.07, -0.04],
                [0.125, -0.045],
                [0.15, -0.025],
                [0.15, 0.025],
                [0.125, 0.045],
                [0.07, 0.04]
              ],
              b.constructor.lite ? 9 : 12,
              '#2e2a2a'
            )
          );
          made(b, MT.METAL, () => b.cyl(0.075, 0.075, 0.06, '#8c8778', 0, 0, 0));
        });
        made(b, MT.METAL, () => {
          for (const s of [-1, 1]) b.box(0.07, 0.2, 0.018, C2, 0, 0.07, s * 0.062);
          b.box(0.12, 0.03, 0.15, C2, 0, 0.17, 0);
        });
      });
    }
    made(b, MT.BARK, () =>
      b.blob(0.62, '#5b4329', 0, 1.2, 0, [1.12, 0.64, 0.63], { rough: 0.8, plain: 1, d: b.constructor.lite ? 1 : 2 })
    );
    // stems and leaves that have found their way out between the wires
    leafCloud(
      b,
      b.constructor.lite ? 8 : 18,
      0.27,
      '#6f8f3c',
      i => {
        const s = i % 2 ? 1 : -1,
          u = ((i * 0.618) % 1) * 2 - 1,
          y = 1.02 + ((i * 0.37) % 1) * 0.5;
        return [
          [u * 0.68, y, s * (0.4 + (y - 0.75) * 0.1)],
          [u * 0.5, 0.25 - ((i * 0.71) % 1) * 0.9, s]
        ];
      },
      { w: 0.3 }
    );
    moss(b, 0.15, 1.55, 0.05, 0.55, 0.35, 0.3);
    moss(b, -0.4, 1.5, -0.1, 0.35, 0.3, 0);
    tuftOf(b, -0.1, 1.5, 0, 26, 1.1, ['#8d8a48', '#6b7a3c'], { r: 0.5 });
    ink(b, 0.4, () => {
      for (let i = 0; i < 6; i++) {
        const x = rr(b, -0.4, 0.5),
          z = rr(b, -0.25, 0.25),
          e = [x + rr(b, -0.4, 0.5), rr(b, 2.2, 2.75), z + rr(b, -0.3, 0.3)];
        b.beam([x, 1.4, z], e, 0.02, '#8d8a48', { seg: 3, sway: 0.4 });
        made(b, MT.CLOTH, () => {
          b.cyl(0.042, 0.046, 0.27, '#7a4a28', ...e, [0, 0, 0.12], { seg: 7, sway: 0.4 });
          b.cyl(0.012, 0.04, 0.05, '#8f5c34', e[0] - 0.019, e[1] + 0.158, e[2], [0, 0, 0.12], { seg: 7, sway: 0.4 });
        });
        b.cyl(0.004, 0.011, 0.16, '#a5925a', e[0] - 0.032, e[1] + 0.26, e[2], [0, 0, 0.12], { seg: 4, sway: 0.4 });
      }
    });
    ivy(b, 0.8, 1.5, 0.1, 0.7, 0.8, 'z', { out: 1 });
  });
  b.solid(1.8, 1.6, 1.1);
};
// turned from a profile of [radius, height]; push(angle, height) says how far it is knocked in there
const lathe = (b, pts, n, col, push, o = {}) => {
  const g = new THREE.LatheGeometry(
      pts.map(p => new THREE.Vector2(...p)),
      b.far ? 8 : b.constructor.lite ? Math.round(n * 0.7) : n
    ),
    a = g.attributes.position;
  for (let i = 0; push && i < a.count; i++) {
    const X = a.getX(i),
      Z = a.getZ(i),
      r = Math.hypot(X, Z);
    if (r < 0.01) continue;
    const k = 1 - push(Math.atan2(X, Z), a.getY(i)) / r;
    a.setXYZ(i, X * k, a.getY(i), Z * k);
  }
  b.add(own(g), col, [0, 0, 0], [0, 0, 0], [1, 1, 1], 0, 0, o.vary ?? 0.05);
};
// a drinks can that somebody squeezed: the waist is pressed in and creased, the paint is flaking off the tin
const can = b => {
  const near = (a, c) => Math.atan2(Math.sin(a - c), Math.cos(a - c)),
    push = (a, y) =>
      0.045 * Math.exp(-(near(a, 0.9) ** 2) * 2.2 - ((y - 0.25) / 0.07) ** 2) +
      0.03 * Math.exp(-(near(a, -2.1) ** 2) * 2.6 - ((y - 0.2) / 0.06) ** 2) -
      0.008 * Math.sin(a * 5) * Math.exp(-(((y - 0.24) / 0.07) ** 2));
  ink(b, 0.45, () => {
    made(b, MT.METAL, () => {
      lathe(
        b,
        [
          [0, 0.03],
          [0.1, 0.03],
          [0.118, 0.008],
          [0.149, 0.045]
        ],
        18,
        '#b9b5ad'
      );
      lathe(
        b,
        [
          [0.15, 0.385],
          [0.128, 0.432],
          [0.136, 0.446],
          [0.126, 0.452],
          [0.116, 0.43],
          [0, 0.428]
        ],
        18,
        '#c9c5bd'
      );
      b.box(0.05, 0.008, 0.09, '#dedad2', 0.0, 0.442, 0.02, [-0.12, 0.4, 0]);
    });
    made(b, MT.PAINT, () =>
      skin(
        b,
        () =>
          lathe(
            b,
            [
              [0.149, 0.045],
              [0.151, 0.12],
              [0.15, 0.17],
              [0.15, 0.21],
              [0.15, 0.25],
              [0.15, 0.29],
              [0.151, 0.34],
              [0.15, 0.385]
            ],
            18,
            '#e8691c',
            push
          ),
        () => {
          made(b, MT.PLAIN, () => {
            // a dark zigzag round the shoulder and two lines round the foot
            const T = [],
              N = b.far ? 7 : 11,
              q = (i, y) => {
                const a = (i / N) * TAU,
                  r = 0.157 - push(a, y);
                return [Math.sin(a) * r, y, Math.cos(a) * r];
              };
            for (let i = 0; i < N; i++) {
              T.push(
                ...q(i, 0.387),
                ...q(i, 0.345),
                ...q(i + 0.5, 0.387),
                ...q(i + 0.5, 0.387),
                ...q(i, 0.345),
                ...q(i + 0.5, 0.275)
              );
              T.push(
                ...q(i + 0.5, 0.387),
                ...q(i + 0.5, 0.275),
                ...q(i + 1, 0.345),
                ...q(i + 0.5, 0.387),
                ...q(i + 1, 0.345),
                ...q(i + 1, 0.387)
              );
              if (!b.far)
                for (const y of [0.07, 0.095])
                  T.push(
                    ...q(i, y),
                    ...q(i + 1, y - 0.012),
                    ...q(i + 1, y),
                    ...q(i, y),
                    ...q(i, y - 0.012),
                    ...q(i + 1, y - 0.012)
                  );
            }
            raw(b, T, '#8a3a1c', { vary: 0.04 });
            for (const a of [0, Math.PI])
              on(b, [0, 0, 0], a, () =>
                on(b, [0, 0, 0.15], 0, () => {
                  blot(b, 0, 0.19, 0.072, 0.072, '#fff0c9', 0.007, { neat: 1, sides: b.far ? 8 : 14 });
                  if (!b.far)
                    brush(
                      b,
                      [
                        [0.03, 0.245],
                        [-0.022, 0.185],
                        [0.022, 0.19],
                        [-0.028, 0.13]
                      ],
                      0.011,
                      '#d23f2a',
                      0.021
                    );
                })
              );
          });
          on(b, [0, 0, 0], 1.7, () => on(b, [0, 0, 0.15], 0, () => blot(b, 0, 0.14, 0.045, 0.03, '#b9b5ad', 0.006)));
        }
      )
    );
  });
  ink(b, 0, () => on(b, [0, 0.431, 0.07], [-R90, 0, 0], () => blot(b, 0, 0, 0.034, 0.024, '#2b2522', 0, { sides: 9 })));
};
// an enamel pail with the last of the green paint: it ran over the rim, and the brush still lies across
const bucket = b => {
  const G = '#86b51f';
  made(b, MT.PAINT, () =>
    ink(b, 0.5, () =>
      skin(
        b,
        () =>
          lathe(
            b,
            [
              [0, 0.02],
              [0.222, 0.02],
              [0.226, 0],
              [0.262, 0.25],
              [0.274, 0.268],
              [0.266, 0.288],
              [0.298, 0.5],
              [0.322, 0.518],
              [0.316, 0.542],
              [0.292, 0.532],
              [0.262, 0.38]
            ],
            18,
            '#e6e0d2',
            (a, y) => 0.022 * Math.exp(-((a - 1.9) ** 2) * 4 - ((y - 0.13) / 0.08) ** 2),
            { vary: 0.03 }
          ),
        () => {
          const face = (a, fn) =>
            on(b, [0, 0, 0], a, () => on(b, [0, 0.27, 0.262], [-0.14, 0, 0], () => ink(b, 0, fn)));
          // where it was poured: over the rim, and down in runs
          made(b, MT.PLAIN, () => {
            for (const [a, w, l] of [
              [0.55, 0.9, 0.4],
              [3.6, 0.55, 0.28]
            ]) {
              const P = [
                [0.262, 0.385],
                [0.288, 0.534],
                [0.317, 0.55],
                [0.33, 0.519],
                [0.303, 0.495],
                [0.292, 0.43]
              ].map(q => new THREE.Vector2(...q));
              b.add(
                new THREE.LatheGeometry(P, b.far ? 2 : 5, a - w / 2, w),
                G,
                [0, 0, 0],
                [0, 0, 0],
                [1, 1, 1],
                0,
                0,
                0.04
              );
              for (const d of [-0.36, -0.02, 0.3])
                face(a + d * w, () => drips(b, -0.012, 0.012, 0.19, l * (1 - d * d * 4), 1, G, 0.01));
            }
          });
          for (const [a, x, y, r] of [
            [1.95, 0, -0.14, 0.06],
            [-0.5, 0.02, 0.17, 0.045],
            [4.3, 0, -0.2, 0.05]
          ])
            face(a, () => {
              blot(b, x, y, r, r * 0.8, '#8f4a24', 0.003, { sides: 9 });
              if (!b.far) blot(b, x, y, r * 0.55, r * 0.42, '#3f2c25', 0.006, { sides: 7 });
            });
        }
      )
    )
  );
  // the paint inside, still wet
  made(b, 1.1, () => b.cyl(0.268, 0.262, 0.02, G, 0, 0.385, 0, [0, 0, 0], { seg: 18 }));
  made(b, MT.METAL, () =>
    ink(b, 0.4, () => {
      // the handle hangs down on one side, with a wooden grip
      b.tube(
        [
          [0.315, 0.49, 0],
          [0.29, 0.34, -0.2],
          [0.06, 0.22, -0.325],
          [-0.06, 0.22, -0.325],
          [-0.29, 0.34, -0.2],
          [-0.315, 0.49, 0]
        ],
        0.011,
        0.011,
        '#5b5753',
        { per: 1 }
      );
      b.beam([0.07, 0.222, -0.326], [-0.07, 0.222, -0.326], 0.024, '#b07f4d');
    })
  );
  on(b, [0.02, 0.56, 0.1], [0, 0.5, 0.06], () => {
    b.box(0.36, 0.022, 0.045, '#c98f4e', -0.13, 0, 0, [0, 0, 0]);
    b.box(0.07, 0.03, 0.085, '#a9a49c', 0.085, 0, 0, [0, 0, 0]);
    made(b, MT.CLOTH, () => b.box(0.13, 0.034, 0.088, G, 0.18, -0.004, 0, [0, 0, -0.06]));
  });
  ink(b, 0, () =>
    on(b, [0.38, 0.012, 0.22], [-R90, 0, 0], () =>
      made(b, 1.1, () => {
        blot(b, -0.06, 0, 0.24, 0.17, G, 0, { sides: 18 });
        blot(b, 0.24, 0.13, 0.06, 0.045, G, 0, { sides: 9 });
      })
    )
  );
};
const herbPlanter = b => {
  const W = 1.05,
    D = 0.8,
    C = ['#a87e62', '#94694f', '#b58a6d'];
  for (let k = 0; k < 3; k++)
    for (const s of [-1, 1]) {
      b.box(W * 2, 0.24, 0.1, pick(b, C), 0, 0.12 + k * 0.25, s * D, [0, 0, 0], { vary: 0.04 });
      b.box(0.1, 0.24, D * 2, pick(b, C), s * W, 0.12 + k * 0.25, 0, [0, 0, 0], { vary: 0.04 });
    }
  ink(b, 0, () => {
    for (let i = 0; i < 16; i++) {
      const y = 0.1 + b.R() * 0.6;
      b.box(rr(b, 0.2, 0.6), 0.014, 0.012, INK, rr(b, -0.7, 0.7), y, (i % 2 ? 1 : -1) * (D + 0.052));
      b.box(0.012, 0.014, rr(b, 0.2, 0.5), INK, (i % 2 ? 1 : -1) * (W + 0.052), y, rr(b, -0.5, 0.5));
    }
    for (const s of [-1, 1])
      for (const y of [0.12, 0.37, 0.62])
        for (const q of [-1, 1]) {
          b.cyl(0.025, 0.025, 0.02, '#4a3a30', q * (W - 0.1), y, s * (D + 0.055), [R90, 0, 0], { seg: 5 });
          b.cyl(0.025, 0.025, 0.02, '#4a3a30', s * (W + 0.055), y, q * (D - 0.1), [0, 0, R90], { seg: 5 });
        }
  });
  b.box(W * 2 - 0.1, 0.1, D * 2 - 0.1, '#4a372c', 0, 0.64, 0);
  for (let i = 0; i < 12; i++) b.blob(0.1, '#5b4636', rr(b, -0.9, 0.9), 0.7, rr(b, -0.6, 0.6), [1, 0.5, 1], { d: 0 });
  for (const [x, z, k] of [
    [-0.75, 0.3, 0],
    [-0.35, -0.3, 1],
    [-0.1, 0.45, 0],
    [0.05, -0.45, 1],
    [0.35, 0.1, 0],
    [-0.7, -0.45, 0]
  ])
    ink(b, 0.3, () =>
      leafCloud(
        b,
        18,
        k ? 0.42 : 0.32,
        k ? '#74a84a' : '#4f8040',
        i => {
          const a = i * 2.4,
            u = i / 18;
          return [
            [x, 0.68 + u * 0.35, z],
            [Math.cos(a) * (1 - u * 0.5), 0.5 + u * 0.6, Math.sin(a) * (1 - u * 0.5)]
          ];
        },
        { w: 0.28 }
      )
    );
  for (const [x, z] of [
    [0.6, -0.45],
    [0.8, -0.1],
    [0.45, -0.6]
  ])
    tuftOf(b, x, 0.66, z, 12, 0.85, ['#6b9450', '#4f8040'], { w: 0.05, lean: 0.3 });
  ink(b, 0.4, () => {
    for (const [x, z] of [
      [0.45, 0.5],
      [0.8, 0.35],
      [0.62, 0.1]
    ])
      b.blob(0.12, '#e8d9c0', x, 0.74, z, [1, 0.8, 1], { d: 1, rough: 0.05 });
  });
  b.solid(2.2, 0.8, 1.7);
};
const capsBowl = b => {
  const p = [
    [0.02, 0],
    [0.3, 0.02],
    [0.5, 0.15],
    [0.66, 0.4],
    [0.7, 0.5],
    [0.63, 0.5],
    [0.45, 0.22],
    [0.02, 0.12]
  ].map(q => new THREE.Vector2(...q));
  b.add(new Turned(p, 18), '#a3786a', [0, 0, 0], [0, 0, 0], [1, 1, 1], 0, 0, 0.06);
  ink(b, 0, () => {
    for (let i = 0; i < 10; i++) {
      const a = b.R() * TAU;
      b.add(new Ring(0.62, 0.008, 3, 5, 0.5), '#6d4a40', [0, 0.33 + b.R() * 0.1, 0], [R90, 0, a]);
    }
  });
  const cap = (x, y, z, c, r) =>
    ink(b, 0.4, () =>
      on(b, [x, y, z], r, () => {
        b.cyl(0.13, 0.13, 0.06, c, 0, 0, 0, [0, 0, 0], { seg: 12, glow: 0.3, vary: 0.03 });
        for (let i = 0; i < 12; i++) {
          const a = (i / 12) * TAU;
          b.box(0.035, 0.07, 0.03, c, Math.cos(a) * 0.135, -0.02, Math.sin(a) * 0.135, [0, -a, 0], { glow: 0.3 });
        }
        ink(b, 0, () =>
          b.cyl(
            0.085,
            0.085,
            0.066,
            '#' + new THREE.Color(c).lerp(new THREE.Color('#ffffff'), 0.3).getHexString(),
            0,
            0,
            0,
            [0, 0, 0],
            { seg: 10, glow: 0.3 }
          )
        );
      })
    );
  const K = ['#d9495a', '#5d9fd0', '#e8c765', '#d97a68', '#3f7f86', '#5b7fc4', '#b0a594'];
  for (let i = 0; i < 24; i++) {
    const a = i * 2.4,
      r = 0.1 + 0.42 * Math.sqrt(i / 24);
    cap(Math.cos(a) * r, 0.42 + (1 - r) * 0.16 + b.R() * 0.05, Math.sin(a) * r, K[i % 7], [
      (b.R() - 0.5) * 1.1,
      b.R() * 3,
      (b.R() - 0.5) * 1.1
    ]);
  }
  cap(-0.55, 0.06, 0.62, '#6d5a5f', [0, 0, 0.1]);
};
// an old teal saloon sunk to its sills, nose along +z
const carSunk = b => {
  const TL = '#5f8f8a',
    TD = '#4b7672',
    RU = '#a5705a',
    CH = '#b5b0a4',
    X = 0.92;
  const side = [
    [2.5, 0.35],
    [2.55, 0.95],
    [2.4, 1.12],
    [1.0, 1.28],
    [-0.95, 1.3],
    [-1.75, 1.22],
    [-2.35, 1.12],
    [-2.5, 0.8],
    [-2.45, 0.35],
    [-1.95, 0.32],
    [-1.85, 0.6],
    [-1.6, 0.78],
    [-1.3, 0.78],
    [-1.05, 0.6],
    [-0.95, 0.3],
    [1.05, 0.3],
    [1.15, 0.6],
    [1.4, 0.8],
    [1.7, 0.8],
    [1.95, 0.6],
    [2.05, 0.32]
  ];
  on(b, [0, 0.05, 0], [0.05, 0, 0.06], () => {
    b.mt = MT.PAINT;
    on(b, [0, 0, 0], -R90, () => {
      plate(b, side, -X, X, TL, { bevel: 0.1, vary: 0.02 });
      // cabin with open windows, sloped screens
      for (const s of [-1, 1])
        on(b, [0, 0, s * 0.82], [s * -0.13, 0, 0], () =>
          plate(
            b,
            [
              [1.0, 1.2],
              [0.35, 1.98],
              [-0.95, 2.0],
              [-1.55, 1.25]
            ],
            -0.04,
            0.04,
            TL,
            {
              vary: 0.02,
              holes: [
                [
                  [0.72, 1.32],
                  [0.3, 1.85],
                  [-0.18, 1.87],
                  [-0.18, 1.32]
                ],
                [
                  [-0.3, 1.32],
                  [-0.3, 1.87],
                  [-0.86, 1.87],
                  [-1.22, 1.32]
                ]
              ]
            }
          )
        );
    });
    slab(b, -0.8, 0.8, 1.15, 1.32, -1.1, 0.9, '#3a302c', { vary: 0.02 });
    for (const z of [0.15, -0.65])
      for (const s of [-1, 1]) {
        made(b, MT.CLOTH, () => b.box(0.62, 0.55, 0.2, '#7a5a44', s * 0.4, 1.5, z - 0.25, [-0.2, 0, 0]));
      }
    b.add(new Ring(0.2, 0.03, 5, 14), INK, [0.42, 1.5, 0.62], [-0.6, 0, 0]);
    cloth(
      b,
      (u, v) => {
        const x = u * 2 - 1,
          z = v * 2 - 1;
        return [x * 0.78, 2.02 + 0.13 * (1 - x * x) * (1 - z * z * 0.6) - 0.05 * z * z, -0.28 + z * 0.72];
      },
      6,
      6,
      TL,
      { th: 0.035, vary: 0.04 }
    );
    for (const s of [-1, 1]) {
      b.beam([s * 0.72, 1.98, 0.38], [s * 0.84, 1.25, 1.02], 0.055, TD, { seg: 5 });
      b.beam([s * 0.72, 1.98, -0.95], [s * 0.84, 1.28, -1.55], 0.07, TD, { seg: 5 });
    }
    b.box(1.5, 0.08, 0.1, TD, 0, 1.28, 1.02);
    b.box(1.5, 0.08, 0.1, TD, 0, 1.3, -1.52);
    // rounded bonnet with a centre crease and torn edge, boot
    cloth(
      b,
      (u, v) => {
        const x = u * 2 - 1;
        return [x * 0.82, 1.3 + 0.12 * (1 - x * x) - v * 0.14 - (v > 0.85 ? (v - 0.85) * 0.6 : 0), 1.02 + v * 1.45];
      },
      8,
      6,
      (u, v) => (Math.sin(u * 9 + 2) * Math.sin(v * 8) > 0.55 ? RU : TL),
      { vary: 0.05, th: 0.03 }
    );
    ink(b, 0.4, () => b.beam([0, 1.45, 1.1], [0, 1.3, 2.4], 0.035, TD, { seg: 4 }));
    cloth(
      b,
      (u, v) => {
        const x = u * 2 - 1;
        return [x * 0.8, 1.32 + 0.08 * (1 - x * x) - v * 0.12, -1.55 - v * 0.85];
      },
      6,
      4,
      (u, v) => (Math.sin(u * 11) * Math.sin(v * 7 + 1) > 0.4 ? RU : TL),
      { vary: 0.05 }
    );
    on(b, [0.5, 1.36, 1.75], [0, 0.5, 0], () => {
      ink(b, 0, () =>
        plate(
          b,
          [
            [-0.35, -0.02],
            [0.3, -0.04],
            [0.2, 0.03],
            [-0.3, 0.04]
          ],
          -0.2,
          -0.02,
          DARK
        )
      );
    });
    // grille, round lamps, chrome bumpers
    b.mt = MT.METAL;
    made(b, MT.PLAIN, () => slab(b, -0.5, 0.5, 0.62, 0.98, 2.52, 2.62, INK));
    ink(b, 0.4, () => {
      for (let i = 0; i < 9; i++) slab(b, -0.46 + i * 0.11, -0.41 + i * 0.11, 0.64, 0.96, 2.6, 2.67, '#9a9488');
      slab(b, -0.54, 0.54, 0.96, 1.02, 2.56, 2.68, CH);
      slab(b, -0.54, 0.54, 0.57, 0.63, 2.56, 2.68, CH);
    });
    for (const s of [-1, 1]) {
      b.cyl(0.24, 0.26, 0.2, TD, s * 0.76, 0.9, 2.52, [R90, 0, 0], { seg: 14 });
      ink(b, 0.6, () => {
        b.cyl(0.21, 0.21, 0.12, CH, s * 0.76, 0.9, 2.6, [R90, 0, 0], { seg: 14 });
        made(b, MT.PLAIN, () =>
          b.cyl(0.165, 0.165, 0.14, '#e6e0c4', s * 0.76, 0.9, 2.62, [R90, 0, 0], { seg: 12, glow: 2.2 })
        );
      });
      b.box(0.1, 0.3, 0.14, CH, s * 0.5, 0.4, 2.74);
      b.blob(0.09, '#a84438', s * 0.78, 0.8, -2.52, [1, 1.3, 0.5], { d: 1, rough: 0 });
    }
    b.box(1.9, 0.17, 0.12, CH, 0, 0.4, 2.68);
    for (const s of [-1, 1]) b.box(0.12, 0.17, 0.5, CH, s * 0.98, 0.4, 2.48, [0, s * -0.2, 0]);
    b.box(1.9, 0.17, 0.12, CH, 0, 0.45, -2.6);
    b.mt = MT.PAINT;
    // doors, handles, mirror, rust eating upward
    for (const s of [-1, 1])
      on(b, [0, 0, 0], s * R90, () =>
        on(b, [0, 0, X + 0.005], 0, () => {
          ink(b, 0, () => {
            const m = p => p.map(q => [-s * q[0], q[1]]);
            paint(
              b,
              m([
                [0.95, 1.25],
                [0.98, 0.75],
                [0.9, 0.33]
              ]),
              0.015,
              INK,
              0.005
            );
            paint(
              b,
              m([
                [-0.25, 1.25],
                [-0.25, 0.33]
              ]),
              0.015,
              INK,
              0.005
            );
            paint(
              b,
              m([
                [-1.1, 1.2],
                [-1.0, 0.85]
              ]),
              0.015,
              INK,
              0.005
            );
          });
          for (const [z, y, r, h] of [
            [0.45, 0.5, 0.35, 0.18],
            [-0.6, 0.45, 0.3, 0.16],
            [2.2, 0.6, 0.2, 0.22],
            [-2.15, 0.55, 0.22, 0.25],
            [0.8, 0.95, 0.14, 0.16],
            [-1.4, 1.05, 0.25, 0.1],
            [1.55, 1.0, 0.25, 0.1]
          ])
            made(b, MT.METAL, () => blot(b, -s * z, y, r, h, pick(b, [RU, '#8d5a48']), 0.012));
          ink(b, 0.4, () => {
            made(b, MT.METAL, () => {
              for (const z of [0.0, -0.95]) b.box(0.2, 0.05, 0.06, CH, -s * z, 1.05, 0.04);
            });
          });
        })
      );
    ink(b, 0.5, () => {
      b.blob(0.12, CH, 1.05, 1.32, 0.85, [0.8, 1, 0.5], { d: 1, rough: 0 });
    });
    on(b, [0, 2.17, 0], [-R90, 0, 0], () => {
      blot(b, 0.3, 0.4, 0.3, 0.22, RU, -0.02);
      blot(b, -0.3, -0.1, 0.3, 0.2, '#83b3a8', -0.015);
      crack(b, 0.2, 0.9, 0.6, -0.6, 0);
    });
    b.mt = undefined;
    // moss and ferns
    for (const [x, y, z, rx, rz, l] of [
      [0.35, 2.12, 0.05, 0.42, 0.3, 0.4],
      [-0.35, 2.1, 0.1, 0.25, 0.2, 0],
      [0.4, 1.38, 1.35, 0.5, 0.3, 0.7],
      [-0.45, 1.4, 1.25, 0.4, 0.3, 0.3],
      [0.3, 1.4, -2.0, 0.4, 0.4, 0.7],
      [0.9, 1.35, -0.45, 0.12, 0.3, 0.5],
      [0.5, 1.33, 2.1, 0.3, 0.12, 0]
    ])
      moss(b, x, y, z, rx, rz, l);
    frondFern(b, -0.55, 1.35, 1.3, 9, 0.95, '#6b7a35', '#56682f');
    frondFern(b, -0.3, 1.95, -1.15, 9, 1.05, '#6b7a35', '#56682f');
    tuftOf(b, 0.35, 2.15, 0.05, 14, 0.5, ['#6b7535', '#8a8d45']);
    tuftOf(b, -0.35, 2.15, 0.1, 12, 0.5, ['#6b7535', '#8a8d45']);
    tuftOf(b, 0.3, 1.42, -2.0, 14, 0.6, ['#6b7535', '#8a8d45']);
  });
  b.solid(1.95, 1.35, 5.1);
  b.solid(1.7, 2.2, 2.4, 0, 1.2, -0.3);
};

// a ring of river stones with half-burnt logs leaning together, for the fire on the antenna side of camp
export const campfire = b => {
  made(b, MT.STONE, () => {
    for (let i = 0; i < 13; i++) {
      const a = (i / 13) * TAU + b.R() * 0.12,
        r = 0.86 + b.R() * 0.08;
      stone(
        b,
        0.2 + b.R() * 0.08,
        pick(b, ['#8d8591', '#7c7683', '#9b939c', '#857f80']),
        Math.cos(a) * r,
        0.08 + b.R() * 0.04,
        Math.sin(a) * r,
        [1.1, 0.7 + b.R() * 0.35, 1]
      );
    }
    b.cyl(0.82, 0.95, 0.05, '#2b2523', 0, 0.02, 0, [0, 0, 0], { seg: 24 });
    b.cyl(1.35, 1.7, 0.03, '#4a3f35', 0, 0, 0, [0, 0, 0], { seg: 26 });
  });
  made(b, MT.BARK, () => {
    for (let i = 0; i < 7; i++) {
      const a = (i / 7) * TAU + 0.3;
      b.beam(
        [Math.cos(a) * 0.66, 0.06, Math.sin(a) * 0.66],
        [-Math.cos(a) * 0.08, 0.5, -Math.sin(a) * 0.08],
        0.085,
        i % 2 ? '#54382a' : '#2d211c',
        { r2: 0.06, seg: 11 }
      );
    }
    b.beam([1.9, 0.2, -1.25], [2.35, 0.22, 0.85], 0.23, '#6f5646', { r2: 0.2, seg: 16 });
    b.beam([-2.0, 0.2, 1.2], [-1.0, 0.19, 2.15], 0.21, '#76604f', { r2: 0.19, seg: 16 });
  });
  made(b, MT.WOOD, () => {
    for (const [x, z, r] of [
      [-1.85, -1.1, 0.09],
      [-1.62, -1.22, 0.085],
      [-1.74, -1.14, 0.08]
    ])
      b.beam([x, r === 0.08 ? 0.24 : 0.09, z], [x + 0.75, r === 0.08 ? 0.25 : 0.1, z - 0.5], r, '#9a7858', { seg: 11 });
  });
  moss(b, 2.15, 0.42, -0.1, 0.22, 0.45, 0);
  for (let i = 0; i < 7; i++) {
    const a = i * 0.9 + 0.4;
    tuftOf(b, Math.cos(a) * 1.75, 0, Math.sin(a) * 1.75, 6, 0.3);
  }
  b.post(0.75, 0.45);
  b.post(0.25, 0.4, 2.1, -0.6);
  b.post(0.25, 0.4, 2.25, 0.3);
};
export const PROPS = {
  campfire,
  'tent-a': aTent('#a3925c', '#b8a86e', '#7d7046', '#c98a4e'),
  'tent-teal': aTent('#5b8a7a', '#74a593', '#446b60', '#c9a66a'),
  'tarp-rust': wallTent,
  'lean-to': leanTo('#c4a87d', '#dcc49a', '#8f7a59', '#7d6a48'),
  'lean-to-teal': leanTo('#5f9484', '#86b8a4', '#446e64', '#4b7a6c'),
  laundry,
  bunting,
  'paper-lanterns': paperLanterns,
  'lantern-gallows': lanternGallows,
  'chime-post': chimePost,
  'basket-post': basketPost,
  'sign-post': signPost,
  'sign-pink': signPink,
  'fence-iron': fenceIron,
  'scrap-pile': scrapPile,
  'plank-bench': plankBench,
  crates: b => {
    crateBox(b, 1.15, -0.62, 0, 0.3);
    crateBox(b, 1.15, 0.62, 0, -0.3);
    crateBox(b, 1.1, 0, 1.15, 0);
    b.solid(2.5, 1.2, 1.9);
    b.solid(1.1, 2.3, 1.1, 0, 1, 0);
  },
  crate: b => {
    crateBox(b, 1.2, 0, 0, 0);
    b.solid(1.2, 1.2, 1.2);
  },
  'crate-pink': cratePink,
  'crates-jar': cratesJar,
  barrel: b => {
    drum(b, 0.56, 1.55, 0, 0, 0, '#cf8049');
    b.post(0.6, 1.6);
  },
  drums: b => {
    drum(b, 0.46, 1.25, -0.25, 0, 0.3, '#8a6058');
    drum(b, 0.46, 1.35, 0.35, 0, -0.4, '#a55f4a');
    pail(b, 0.6, 0, 0.45, 1.15);
    b.post(0.5, 1.3, -0.25, 0.3);
    b.post(0.5, 1.4, 0.35, -0.4);
  },
  'barrel-cart': barrelCart,
  'cart-weeds': cartWeeds,
  can,
  bucket,
  'herb-planter': herbPlanter,
  'caps-bowl': capsBowl,
  'car-sunk': carSunk,
  'tele-pole': b => {
    const down = b.constructor.lite || b.far;
    b.beam([-0.1, -0.5, 0.1], [1.3, 7.9, -1.3], 0.2, '#7d5f4c', { r2: 0.15, seg: 8 });
    // along the pole itself: a tin cap, iron bands, a number plate and the irons that linesmen climbed on
    on(b, [-0.1, -0.5, 0.1], [0, R90 / 2, 0], () =>
      on(b, [0, 0, 0], [0, 0, -Math.atan2(1.98, 8.4)], () => {
        made(b, MT.METAL, () => {
          b.cyl(0.05, 0.172, 0.08, '#8b8f8c', 0, 8.65, 0, [0.05, 0, 0.06], { seg: 11, vary: 0.2 });
          for (const y of [1.9, 6.95])
            b.cyl(0.183 - (y - 1.9) * 0.004, 0.187 - (y - 1.9) * 0.004, 0.07, '#6b4b39', 0, y, 0);
          for (let i = 0; i < 6; i++) {
            const k = i % 2 ? 1 : -1,
              y = 3.5 + i * 0.56;
            b.beam([0, y, k * 0.12], [0, y + 0.03, k * 0.38], 0.022, '#7b4a32');
          }
        });
        on(b, [0, 2.95, 0], [0, 0.5, 0], () => {
          made(b, MT.PAINT, () => b.box(0.24, 0.3, 0.02, '#e0b53a', 0, 0, 0.19, [0, 0, 0.05]));
          ink(b, 0, () =>
            on(b, [0, 0, 0.205], [0, 0, 0.05], () =>
              write(b, '27', 0, -0.06, 0.13, 0.014, '#2c2420', 0.004, { mid: 1 })
            )
          );
        });
      })
    );
    on(b, [1.14, 7.0, -1.14], 0.1, () => {
      board(b, [-1.35, 0, 0], [1.35, 0, 0], 0.2, 0.16, '#7a5c4a');
      for (const s of [-1, 1]) board(b, [0, -0.7, 0.05], [s * 0.75, -0.05, 0.05], 0.09, 0.07, '#6d5243');
      for (const x of [-1.2, -0.6, 0.6, 1.2]) {
        b.cyl(0.03, 0.03, 0.16, INK, x, 0.16, 0, [0, 0, 0], { seg: 5 });
        // glass bells, one of them shot to pieces
        made(b, 1.1, () =>
          ink(b, 0.5, () => {
            b.cyl(0.085, 0.118, 0.11, '#57b3a3', x, 0.25, 0);
            if (x !== -0.6) {
              b.cyl(0.045, 0.1, 0.17, '#7fd0c0', x, 0.37, 0);
            } else b.add(new Tip(0.05, 0.1, 4), '#7fd0c0', [x + 0.02, 0.34, 0], [0, 0, 0.3]);
          })
        );
      }
      // the wires snapped long ago: they hang down, curl up at the end, and show their copper
      ink(b, 0.35, () => {
        for (const [x, l, k] of [
          [-1.2, 2.2, 1],
          [0.6, 3.1, -1],
          [1.2, 1.4, 1]
        ]) {
          const e = [x + k * 0.34, 0.3 - l, 0.14];
          made(b, 1, () =>
            b.tube(
              [
                [x - 0.09, 0.26, 0.08],
                [x + k * 0.1, 0.24, 0.12],
                [x + k * 0.13, 0.25 - l * 0.4, 0.14],
                [x - k * 0.02, 0.22 - l * 0.85, 0.08],
                [x + k * 0.16, 0.14 - l, 0.1],
                e
              ],
              0.02,
              0.018,
              '#2c2724',
              { per: down ? 1 : 2, sway: 0.15 }
            )
          );
          for (const q of [-1, 1])
            b.beam(
              e,
              [e[0] + k * 0.07 + q * 0.03, e[1] + 0.1 - Math.abs(q) * 0.03, e[2] + q * 0.04],
              0.008,
              '#d9793a',
              {
                r2: 0.004,
                sway: 0.15
              }
            );
        }
      });
    });
    vineOn(
      b,
      [
        [0.2, 0.1, 0.1],
        [-0.02, 0.8, 0.1],
        [0.45, 1.5, -0.1],
        [0.2, 2.3, -0.2],
        [0.65, 3.1, -0.4],
        [0.45, 3.9, -0.5]
      ],
      0.04
    );
    moss(b, 0.1, 0.3, 0.1, 0.35, 0.35, 0);
    moss(b, 0.2, 1.3, -0.2, 0.26, 0.26, 0.6);
    moss(b, 0.36, 2.2, -0.36, 0.22, 0.22, 0.5);
    b.post(0.3, 4, 0.3, -0.3);
    b.post(0.3, 7.8, 1, -1);
  }
};
