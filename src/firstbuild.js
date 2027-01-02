// The cubes and the houses of the First Camp: old sheds, a petrol station, a lorry, all of it mended with whatever came by, and painted by whoever had paint left.
import * as THREE from 'three';
import { MT } from './look.js';
import {
  TAU,
  on,
  slab,
  raw,
  plate,
  tuftOf,
  leafCloud,
  frondFern,
  cloth,
  rope,
  coil,
  ladder,
  made,
  pick,
  rr,
  drips,
  ivy,
  drum,
  pail,
  bottle,
  stormLamp,
  flower5,
  DARK
} from './kit.js';
import { corr, pitch, roller, face, sides4 } from './yard.js';
import { car, rack, weeds, wheel, shell, quad } from './cars.js';
import { clump } from './plants.js';
import { carve } from './letters.js';
import { bed } from './bunks.js';
import { few, hull, limb, pad, stone, green, tyre4, chest, bind, star } from './firstbits.js';

const Q = 1.65,
  BARK = ['#7a5038', '#6a4430', '#8a5c40'],
  PLANK = ['#a9774a', '#9a6a40', '#b88555'],
  OLDWOOD = ['#8d7352', '#7c6446', '#9c8260'],
  RUST = ['#7c4a35', '#96593a', '#8a4428'],
  P = (b, f) => made(b, MT.PAINT, f),
  M = (b, f) => made(b, MT.METAL, f),
  W = (b, f) => made(b, MT.WOOD, f),
  St = (b, f) => made(b, MT.STONE, f),
  C = (b, f) => made(b, MT.CLOTH, f),
  N = (b, f) => made(b, MT.PLAIN, f),
  GL = (b, f) => made(b, 1.1, f);
export const ell = (x, y, rx, ry, n, a0 = 0, a1 = TAU) =>
  Array.from({ length: n }, (_, i) => {
    const a = a0 + ((a1 - a0) * i) / (a1 - a0 < TAU ? n - 1 : n);
    return [x + Math.cos(a) * rx, y + Math.sin(a) * ry];
  });
// flat letters far off, cut ones near
export const say = (b, t, x, y, h, long, r, col, z, o = {}) =>
  carve(b, t, x, y, h, long, r, col, z, { flat: few(b, 0, 1, 1), thick: 0.02, ...o });
// a name on two or three boards that never were the same length
export const sign = (b, t, x, y, w, h, cols, col, o = {}) => {
  const n = o.n || 2;
  W(b, () => {
    for (let i = 0; i < n; i++)
      b.box(
        w + 0.16 * Math.sin(i * 2.7 + w * 3),
        (h / n) * 0.96,
        0.05,
        cols[i % cols.length],
        x + 0.05 * Math.sin(i * 4.1 + w),
        y + ((i + 0.5) * h) / n - h / 2,
        0.03,
        [0, 0, 0.012 * Math.sin(i * 3.3 + h * 7)],
        { vary: 0.06 }
      );
  });
  if (few(b, 1, 0, 0))
    M(b, () => {
      for (let i = 0; i < n; i++)
        for (const q of [-1, 1])
          b.cyl(0.022, 0.026, 0.02, '#4a3a32', x + q * (w / 2 - 0.1), y + ((i + 0.5) * h) / n - h / 2, 0.062, [
            Math.PI / 2,
            0,
            0
          ]);
    });
  say(b, t, x - w / 2 + 0.14, y - h * 0.36, h * 0.72, w - 0.28, o.r ?? h * 0.075, col, 0.057, {
    back: o.back,
    tilt: o.tilt ?? 1,
    glow: o.glow,
    gap: o.gap
  });
};
// a mended place: a sheet of something else, screwed on crooked
const mend = (b, x, y, w, h, col, z = 0.02, a = 0, mt = MT.METAL) =>
  on(b, [x, y, z], [0, 0, a], () => {
    made(b, mt, () =>
      plate(
        b,
        [
          [-w / 2, -h * 0.5],
          [w * 0.42, -h * 0.47],
          [w / 2, -h * 0.3],
          [w * 0.48, h / 2],
          [-w * 0.3, h * 0.48],
          [-w * 0.52, h * 0.36]
        ],
        0,
        0.018,
        col
      )
    );
    if (few(b, 1, 0, 0))
      M(b, () => {
        for (const [u, v] of [
          [-0.42, -0.4],
          [0.36, -0.38],
          [0.4, 0.4],
          [-0.22, 0.38]
        ])
          b.cyl(0.018, 0.024, 0.016, '#57483f', u * w, v * h, 0.024, [Math.PI / 2, 0, 0]);
      });
  });
// one tongue of flame, or one leaf: pts is its spine, w how wide it is at the root
const lick = (b, pts, w, col, map, flip) => {
  const c = new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(p[0], p[1], 0))),
    n = few(b, 10, 5, 3),
    L = [],
    R = [],
    a = [];
  for (let i = 0; i <= n; i++) {
    const t = i / n,
      p = c.getPoint(t),
      d = c.getTangent(t),
      k = i === n ? 0 : (w / 2) * (1 - t) ** 0.75 * (1 + 0.5 * Math.sin(t * Math.PI));
    L.push([p.x - d.y * k, p.y + d.x * k]);
    R.push([p.x + d.y * k, p.y - d.x * k]);
  }
  for (let i = 0; i < n; i++) {
    const q = [R[i], R[i + 1], L[i + 1], L[i]].map(p => map(...p));
    const s = flip ? [q[0], q[2], q[1], q[0], q[3], q[2]] : [q[0], q[1], q[2], q[0], q[2], q[3]];
    a.push(...s.flat());
  }
  raw(b, a, col, { vary: 0.02 });
};
// a cat that sits and looks at you
const cat = (b, x, y, s, col, z, side = 1, eyes = '#ffd24a') => {
  const q = p => p.map(([u, v]) => [x + u * s * side, y + v * s]);
  N(b, () => {
    plate(
      b,
      q(
        [
          [-0.3, 0],
          [0.3, 0],
          [0.34, 0.25],
          [0.22, 0.55],
          [0.27, 0.7],
          [0.27, 0.86],
          [0.25, 1.12],
          [0.1, 0.96],
          [-0.08, 0.96],
          [-0.23, 1.13],
          [-0.26, 0.86],
          [-0.24, 0.68],
          [-0.2, 0.56],
          [-0.34, 0.28]
        ]
          .slice()
          [side > 0 ? 'slice' : 'reverse']()
      ),
      z,
      z + 0.02,
      col
    );
    lick(
      b,
      q([
        [0.2, 0.06],
        [0.56, 0.06],
        [0.66, 0.36],
        [0.52, 0.56]
      ]),
      0.13 * s,
      col,
      (X, Y) => [X, Y, z + 0.022],
      0
    );
  });
  made(b, 1, () => {
    for (const k of [-1, 1])
      raw(
        b,
        [
          [k * 0.12 - 0.065, 0.79],
          [k * 0.12, 0.745],
          [k * 0.12 + 0.065, 0.79],
          [k * 0.12 - 0.065, 0.79],
          [k * 0.12 + 0.065, 0.79],
          [k * 0.12, 0.835]
        ].flatMap(p => [x + p[0] * s, y + p[1] * s, z + 0.026]),
        eyes,
        { glow: 1.6, vary: 0 }
      );
  });
};
// a pole that was a young tree
const pole = (b, x, z, y0, y1, r, col = BARK[0], lean = 0.06) =>
  limb(
    b,
    [
      [x, y0, z],
      [x + lean, y0 + (y1 - y0) * 0.5, z - lean * 0.6],
      [x, y1, z]
    ],
    v => r * (1.12 - 0.28 * v),
    col,
    { n: few(b, 10, 6, 5), m: few(b, 6, 2, 1), cut: 2, rough: 0.09 }
  );
// ---- the small cubes. Each side is a few sheets that were never one sheet, held in a bent frame
const cube = (b, cols, o = {}) => {
  const rust = o.rust || RUST[0],
    fr = o.edge || '#' + new THREE.Color(cols[0]).lerp(new THREE.Color('#3a241c'), 0.5).getHexString(),
    near = few(b, 1, 0, 0);
  if (!o.hollow) P(b, () => b.box(Q * 2 - 0.16, Q * 2 - 0.1, Q * 2 - 0.16, cols[0], 0, Q, 0));
  for (const [i, [a, x, z]] of sides4(Q, Q).entries()) {
    if (o.hollow && !i) continue;
    face(b, a, x, z, () => {
      const n = [4, 5, 3, 4][(i + (o.k || 0)) % 4];
      let u = -Q + 0.05;
      made(b, MT.PAINT, () => {
        for (let k = 0; k < n; k++) {
          const w =
            k === n - 1 ? Q - 0.05 - u : ((Q * 2 - 0.1) / n) * (1 + 0.3 * Math.sin(k * 2.3 + i * 1.7 + (o.k || 0)));
          slab(b, u, u + w, 0.06, Q * 2 - 0.05, -0.09, -0.03 + (k % 2) * 0.018, cols[(k + i) % cols.length], {
            vary: 0.07
          });
          u += w;
        }
      });
      // rust climbs from below, in tongues
      if (!b.far)
        M(b, () => {
          const t = [];
          for (let k = 0; k <= few(b, 14, 7); k++) {
            const m = few(b, 14, 7);
            t.push([
              Q - 0.07 - (k / m) * (Q * 2 - 0.14),
              0.14 + 0.2 * Math.abs(Math.sin(k * 1.9 + i * 2 + (o.k || 0)))
            ]);
          }
          plate(b, [[-Q + 0.07, 0.07], [Q - 0.07, 0.07], ...t], -0.02, -0.005, rust);
        });
      if (near) made(b, MT.PAINT, () => drips(b, -1.45, 1.45, Q * 2 - 0.08, 0.6, 6, rust, -0.006));
      // and the odd sheet that came later
      if (!o.bare || i) {
        if (i === 1 || i === 3) mend(b, 0.8 * (i - 2), 0.75, 0.7, 0.5, o.patch || '#a39a8b', -0.004, 0.07 * (i - 2));
        if (i === 2) mend(b, -0.5, 2.2, 0.9, 0.7, o.patch || '#a39a8b', -0.004, -0.05);
      }
    });
  }
  P(b, () => {
    slab(b, -Q - 0.05, Q + 0.05, Q * 2 - 0.05, Q * 2 + 0.01, -Q - 0.05, Q + 0.05, o.top || cols[0]);
    if (o.hollow) slab(b, -Q, Q, 0, 0.08, -Q, Q, o.floor || cols[0]);
  });
  M(b, () => {
    for (const s of [-1, 1])
      for (const r of [-1, 1]) {
        b.box(0.13, Q * 2 - 0.02, 0.13, fr, s * (Q - 0.02), Q, r * (Q - 0.02), [0.006 * r, 0, 0.006 * s], {
          vary: 0.08
        });
      }
    for (const s of [-1, 1]) {
      if (!o.hollow || s < 0) b.box(Q * 2, 0.1, 0.1, fr, 0, 0.05, s * (Q - 0.01));
      b.box(0.1, 0.1, Q * 2, fr, s * (Q - 0.01), 0.05, 0);
      b.box(Q * 2, 0.1, 0.1, fr, 0, Q * 2 - 0.08, s * (Q + 0.01));
      b.box(0.1, 0.1, Q * 2, fr, s * (Q + 0.01), Q * 2 - 0.08, 0);
    }
    // three-cornered plates with a bolt in each point
    if (!b.far)
      for (const [i, [a, x, z]] of sides4(Q, Q).entries())
        if (i < 2 || near)
          face(b, a, x, z, () => {
            for (const s of [-1, 1])
              for (const t of [-1, 1]) {
                const X = s * (Q + 0.03),
                  Y = t > 0 ? Q * 2 - 0.03 : 0.01,
                  p = [
                    [X, Y],
                    [X - s * 0.52, Y],
                    [X - s * 0.48, Y - t * 0.1],
                    [X - s * 0.14, Y - t * 0.46],
                    [X, Y - t * 0.5]
                  ];
                plate(b, s * t > 0 ? p : p.reverse(), 0.045, 0.065, pick(b, ['#6b4a38', '#5a4034', '#7a5340']), {
                  vary: 0.1
                });
                if (near)
                  for (const [u, v] of [
                    [0.09, 0.09],
                    [0.38, 0.06],
                    [0.07, 0.38]
                  ])
                    b.cyl(0.026, 0.03, 0.03, '#a08c7a', X - s * u, Y - t * v, 0.072, [Math.PI / 2, 0, 0], { seg: 6 });
              }
          });
  });
};
// what the next cube stands on: slices of a trunk
const slices = b => {
  for (const [i, x, z] of [
    [0, -1.1, -1.1],
    [1, 1.15, -1.05],
    [2, -1.15, 1.1],
    [3, 1.1, 1.12]
  ])
    limb(
      b,
      [
        [x, Q * 2, z],
        [x + 0.01, Q * 2 + 0.25, z]
      ],
      0.2 + 0.03 * (i % 2),
      BARK[i % 3],
      { n: few(b, 12, 7, 5), m: 1, rough: 0.07, cut: few(b, 1, 0, 0) }
    );
};
const window4 = (b, x, y, w, h, fr, lit = 0.9, o = {}) => {
  GL(b, () =>
    b.box(w, h, 0.02, lit ? '#ffc872' : '#6f9aa0', x, y, 0.012, [0, 0, 0], { glow: lit || 0.08, vary: 0.02 })
  );
  W(b, () => {
    for (const s of [-1, 1]) {
      b.box(0.1, h + 0.16, 0.07, fr, x + s * (w / 2 + 0.03), y, 0.03, [0, 0, 0.02 * s], { vary: 0.08 });
      b.box(w + 0.26, 0.1, 0.08, fr, x, y + s * (h / 2 + 0.03), 0.032, [0, 0, 0.012 * s], { vary: 0.08 });
    }
    if (o.bars !== 0) {
      b.box(0.04, h, 0.04, fr, x + 0.04 * w, y, 0.03);
      b.box(w, 0.04, 0.04, fr, x, y + h * 0.12, 0.03);
    }
  });
  // curtains that were a shirt
  if (o.curtain)
    C(b, () => {
      for (const s of [-1, 1])
        plate(
          b,
          [
            [x + s * w * 0.48, y + h * 0.48],
            [x + s * w * 0.06, y + h * 0.48],
            [x + s * w * 0.22, y + h * 0.1],
            [x + s * w * 0.36, y - h * 0.3],
            [x + s * w * 0.48, y - h * 0.34]
          ][s < 0 ? 'slice' : 'reverse'](),
          0.024,
          0.03,
          o.curtain
        );
    });
};
const bloom = (b, x, y0, z, h, r, col, lean = [0.1, 0.06]) => {
  const t = [x + lean[0], y0 + h, z + lean[1]];
  made(b, MT.LEAF, () =>
    b.tube([[x, y0, z], [x + lean[0] * 0.2, y0 + h * 0.6, z + lean[1] * 0.2], t], 0.014, 0.01, '#5f8a42', { per: 2 })
  );
  flower5(b, ...t, r, col, [lean[0] * 3, 1, lean[1] * 3 + 0.5]);
};
// a box with earth in it
const trough = (b, x, y, z, w, d, h, col, yaw = 0) =>
  on(b, [x, y, z], yaw, () => {
    W(b, () => {
      for (const s of [-1, 1]) {
        for (let i = 0; i < 2; i++)
          b.box(
            w + 0.05 * (i ? 1 : -1),
            h * 0.47,
            0.05,
            col[i % col.length],
            0,
            h * (0.25 + i * 0.5),
            (s * d) / 2,
            [0, 0, 0.01 * s],
            {
              vary: 0.08
            }
          );
        b.box(0.05, h * 0.94, d, col[1 % col.length], (s * w) / 2, h / 2, 0, [0, 0, 0], { vary: 0.08 });
      }
    });
    made(b, MT.MOSS, () => b.box(w - 0.04, 0.05, d - 0.04, '#4b3626', 0, h * 0.86, 0));
  });
// the clothes of one afternoon
const WEAR = {
  shirt: [
    [-0.17, 0],
    [0.17, 0],
    [0.36, -0.12],
    [0.29, -0.27],
    [0.18, -0.2],
    [0.2, -0.62],
    [-0.19, -0.6],
    [-0.18, -0.2],
    [-0.29, -0.27],
    [-0.36, -0.12]
  ],
  legs: [
    [-0.19, 0],
    [0.19, 0],
    [0.23, -0.72],
    [0.06, -0.73],
    [0.01, -0.26],
    [-0.06, -0.72],
    [-0.23, -0.7]
  ],
  sock: [
    [-0.08, 0],
    [0.08, 0],
    [0.08, -0.28],
    [0.24, -0.36],
    [0.22, -0.46],
    [-0.02, -0.46],
    [-0.09, -0.34]
  ],
  cape: [
    [-0.2, 0],
    [0.2, 0],
    [0.34, -0.66],
    [0.18, -0.58],
    [0.04, -0.72],
    [-0.12, -0.6],
    [-0.32, -0.7]
  ]
};
const wear = (b, k, x, y, z, col, a = 0, s = 1) =>
  on(b, [x, y, z], [0, a, 0], () => {
    C(b, () => plate(b, WEAR[k].map(p => p.map(t => t * s)).reverse(), -0.008, 0.008, col, { sway: 0.1, vary: 0.04 }));
    if (few(b, 1, 0, 0))
      W(b, () => {
        for (const q of [-0.1, 0.1]) b.box(0.025, 0.1, 0.04, '#dcb27c', (k === 'sock' ? q * 0.5 : q) * s, 0.02, 0);
      });
  });

// a lid of sheets on a frame, hx and hz being half of it
const corrLid = (b, hx, hz) => {
  P(b, () => slab(b, -hx + 0.05, hx - 0.05, -0.07, 0.05, -hz + 0.05, hz - 0.05, '#6b4f78'));
  on(b, [0, 0.07, 0], [-Math.PI / 2, 0, 0], () =>
    corr(b, -hx, hx, -hz, hz, ['#7a5c86', '#8a6a94', '#b0603c', '#6b5d6c'], {
      mt: MT.METAL,
      sheet: 1.05,
      pitch: few(b, 0.26, 0.4),
      deep: 0.04,
      ragged: 0.1
    })
  );
  W(b, () => {
    for (const s of [-1, 1]) {
      b.box(hx * 2 + 0.1, 0.24, 0.12, '#8a5c40', 0, 0, s * hz, [0, 0, 0.004], { vary: 0.08 });
      b.box(0.12, 0.24, hz * 2, '#7a4f36', s * hx, 0, 0, [0, 0, 0], { vary: 0.08 });
    }
  });
};
// weeds along the walls, never in front of the door
const grass = (b, hx, hz, n, h = 0.55) => {
  for (let i = 0; i < n * 2; i++) {
    const [a, x, z, w] = sides4(hx, hz)[i % 4],
      u = rr(b, -w, w);
    if (!a && Math.abs(u) < 1.5) continue;
    tuftOf(
      b,
      x + Math.cos(a) * u + Math.sin(a) * 0.14,
      0,
      z - Math.sin(a) * u + Math.cos(a) * 0.14,
      few(b, 10, 8, 6),
      rr(b, 0.5, 1) * h
    );
  }
};

export const FIRSTBUILD = {
  'cube-window': function* (b) {
    cube(b, ['#d9a24a', '#c98a38', '#e5b85e'], { top: '#a8703a', patch: '#c8603a', bare: 1 });
    yield;
    for (const [i, [a, x, z]] of sides4(Q, Q).slice(0, 2).entries())
      face(b, a, x, z, () =>
        on(b, [0, Q + 0.06, 0], 0, () => {
          GL(b, () => b.cyl(1.0, 1.0, 0.03, '#ffcf7a', 0, 0, 0.01, [Math.PI / 2, 0, 0], { seg: 28, glow: 1, vary: 0 }));
          // the frame is the rim of a cart wheel: short curved pieces, one of them gone
          W(b, () => {
            const n = few(b, 14, 9, 7);
            for (let k = 0; k < n; k++) {
              if (k === 2 && n > 8) continue;
              const t = ((k + 0.5) * TAU) / n;
              b.box(
                (TAU * 1.06) / n + 0.03,
                0.17 + 0.03 * (k % 2),
                0.12,
                pick(b, ['#7a4a30', '#6d4630', '#8a5838']),
                Math.cos(t) * 1.05,
                Math.sin(t) * 1.05,
                0.045,
                [0, 0, t + Math.PI / 2],
                { vary: 0.1 }
              );
            }
            b.box(1.9, 0.07, 0.05, '#6d4630', 0, 0.42, 0.04, [0, 0, 0.02]);
            b.box(0.07, 0.62, 0.05, '#6d4630', 0.06, 0.72, 0.04);
            // the sill they sit on
            b.box(1.7, 0.1, 0.34, '#8a5838', 0, -0.68, 0.15, [0, 0, -0.012]);
          });
          if (i) cat(b, -0.1, -0.63, 0.78, '#4a2a1c', 0.05, 1);
          else {
            cat(b, -0.42, -0.63, 0.66, '#4a2a1c', 0.05, -1, '#9fe07a');
            cat(b, 0.36, -0.63, 0.84, '#2e1c16', 0.05, 1);
          }
        })
      );
    yield;
    face(b, -Math.PI / 2, -Q, 0, () =>
      sign(b, 'SNOW', 0, 1.75, 2.9, 1, ['#7d4a2a', '#8a5532'], '#fff6e0', { r: 0.085, n: 3 })
    );
    slices(b);
    b.solid(3.3, 3.42, 3.3);
  },
  'cube-balcony': function* (b) {
    cube(b, ['#4f8f96', '#62a0a4', '#468288'], { top: '#3f6a6e', k: 1, patch: '#d9a24a', bare: 1 });
    yield;
    face(b, 0, 0, Q, () => {
      // a door that belonged to a smaller house
      W(b, () => {
        slab(b, -0.58, 0.5, 0.2, 2.34, -0.03, 0.02, '#3a241c');
        for (let i = 0; i < 4; i++)
          b.box(
            0.225,
            2.05,
            0.06,
            ['#c75f33', '#b8522a', '#d06a3c', '#bd5830'][i],
            -0.38 + i * 0.235,
            1.24,
            0.03,
            [0, 0, 0],
            { vary: 0.06 }
          );
        for (const x of [-0.56, 0.5]) b.box(0.13, 2.26, 0.1, '#f0dcb4', x, 1.28, 0.03, [0, 0, 0.01 * Math.sign(x)]);
        b.box(1.34, 0.15, 0.12, '#f0dcb4', -0.03, 2.42, 0.035, [0, 0, -0.025]);
      });
      window4(b, -0.03, 1.72, 0.52, 0.5, '#f0dcb4', 0.9);
      M(b, () => b.blob(0.045, '#e0a53a', 0.34, 1.12, 0.1, [1, 1, 1], { rough: 0 }));
      W(b, () => {
        for (let i = 0; i < 4; i++)
          b.box(
            2.5 + 0.08 * Math.sin(i * 3),
            0.07,
            0.25,
            PLANK[i % 3],
            0,
            0.2,
            0.14 + i * 0.26,
            [0, 0.01 * (i - 1), 0],
            { vary: 0.09 }
          );
      });
      for (const x of [-1.1, 1.1])
        limb(
          b,
          [
            [x, 0.17, 0.9],
            [x, -0.1, 0.5],
            [x, -0.42, 0.04]
          ],
          0.05,
          '#6f4230',
          { n: few(b, 8, 5, 4), m: few(b, 4, 1, 1) }
        );
    });
    yield;
    face(b, 0, 0, Q, () => {
      // the railing: branches, a cricket bat, an oar and a ladder that is too short for anything else
      for (const [i, x] of [-1.2, -0.8, -0.42, 0.72, 1.2].entries())
        pole(b, x, 0.98, 0.2, 1.06 + (i % 2) * 0.06, 0.035, BARK[i % 3], 0.03);
      W(b, () => {
        for (const x of [-0.12, 0.34]) b.box(0.06, 0.88, 0.05, '#e0b04a', x, 0.66, 0.99, [0, 0, 0.03]);
        for (const y of [0.45, 0.7, 0.95]) b.box(0.46, 0.05, 0.04, '#e0b04a', 0.11, y, 1.0, [0, 0, 0.03]);
        b.box(0.15, 0.52, 0.06, '#f2e4c8', 0.98, 0.52, 0.99, [0, 0, -0.12]);
        b.box(0.05, 0.34, 0.05, '#c8503a', 1.03, 0.94, 0.99, [0, 0, -0.12]);
      });
      limb(
        b,
        [
          [-1.28, 1.1, 0.98],
          [0, 1.05, 1.0],
          [1.28, 1.12, 0.97]
        ],
        0.045,
        '#c98a3c',
        { n: few(b, 8, 5, 4), m: few(b, 7, 3, 1), cut: 1 }
      );
      for (const s of [-1, 1]) {
        limb(
          b,
          [
            [s * 1.2, 1.1, 0.02],
            [s * 1.22, 1.1, 1.02]
          ],
          0.04,
          '#c98a3c',
          { n: few(b, 8, 5, 4), m: 1 }
        );
        for (const z of [0.35, 0.68]) pole(b, s * 1.2, z, 0.2, 1.08, 0.03, BARK[1], 0.02);
      }
      if (!b.far) for (const s of [-1, 1]) bind(b, s * 1.2, 1.1, 0.98, 0.07, 2);
      // a bucket on a rope, for what comes up
      rope(b, [0.62, 1.1, 1.02], [0.62, -0.32, 1.06], 0, 0.014, '#e0d2b0', 3);
      pail(b, 0.62, -0.65, 1.06, 0.8);
      for (const x of [-0.98, 0.98]) {
        trough(b, x, 0.24, 0.45, 0.36, 0.36, 0.28, ['#b5623f', '#c8503a']);
        if (x < 0) frondFern(b, x, 0.5, 0.45, few(b, 9, 5, 3), 0.55, '#5f8a42', '#86a952');
        else
          for (let k = 0; k < few(b, 4, 2, 1); k++)
            bloom(
              b,
              x + 0.1 * Math.sin(k * 3),
              0.48,
              0.45 + 0.1 * Math.cos(k * 2),
              0.4 + 0.1 * (k % 2),
              0.1,
              ['#f0c04a', '#f4ead4', '#e58d88'][k % 3]
            );
      }
      on(b, [0, 0, 0], 0, () =>
        sign(b, 'ANY CAMP', 0, 2.83, 2.5, 0.56, ['#3a241c', '#4a2e22'], '#ffe9b5', { r: 0.05 })
      );
    });
    yield;
    slices(b);
    b.solid(3.3, 3.42, 3.3);
  },
  'cube-laundry': function* (b) {
    cube(b, ['#d98f86', '#c87a72', '#e5a59a'], { top: '#8a4f48', k: 2, patch: '#8fb0a8', bare: 1 });
    yield;
    face(b, 0, 0, Q, () => {
      for (const [i, x] of [-0.74, 0.72].entries())
        on(b, [x, 0.06, 0.06], [0, 0, i ? 0.02 : -0.015], () => {
          M(b, () => {
            b.box(1.22, 1.5, 0.22, i ? '#e6d8bc' : '#9fc4bc', 0, 0.76, 0, [0, 0, 0], { vary: 0.04 });
            b.box(1.24, 0.07, 0.26, i ? '#c8b894' : '#7fa49c', 0, 1.53, 0.01);
            b.box(0.38, 0.13, 0.03, '#57504a', 0.32, 1.33, 0.12);
            b.add(new THREE.TorusGeometry(0.42, 0.065, few(b, 8, 5, 4), few(b, 26, 14, 9)), '#b8b0a2', [0, 0.68, 0.12]);
            b.box(0.09, 0.2, 0.06, '#8d867c', -0.47, 0.68, 0.14);
          });
          // what goes round inside: three shirts and a sock
          C(b, () => {
            const c = ['#3f8f88', '#f0c04a', '#c8503a', '#7a5cc4', '#f4ead4'];
            b.cyl(0.38, 0.38, 0.03, '#274a58', 0, 0.68, 0.11, [Math.PI / 2, 0, 0], { seg: 22 });
            for (let k = 0; k < 5; k++) {
              const t = (k * TAU) / 5 + i,
                at = (r, a) => [r * Math.cos(t + a), 0.68 + r * Math.sin(t + a)];
              lick(
                b,
                [at(0.33, 0.1), at(0.3, 0.75), at(0.19, 1.5), at(0.06, 2.3)],
                0.24,
                c[(k + i * 2) % 5],
                (X, Y) => [X, Y, 0.13 + 0.003 * k],
                0
              );
            }
          });
          // the light on the round glass
          GL(b, () =>
            lick(
              b,
              [
                [-0.3, 0.78],
                [-0.24, 0.92],
                [-0.08, 1.0]
              ],
              0.05,
              '#f2fbf6',
              (X, Y) => [X, Y, 0.155],
              1
            )
          );
          P(b, () => {
            for (const [k, c] of ['#c8452f', '#3f8f88', '#e2b23c'].entries())
              b.cyl(0.045, 0.055, 0.05, c, -0.48 + k * 0.17, 1.33, 0.13, [Math.PI / 2, 0, 0]);
          });
        });
      // one of them has had too much soap
      if (!b.far)
        made(b, 1.1, () => {
          for (const [x, y, z, r] of [
            [0.95, 0.16, 0.36, 0.13],
            [1.18, 0.12, 0.34, 0.1],
            [0.78, 0.11, 0.38, 0.09],
            [1.05, 0.32, 0.3, 0.08],
            [1.3, 0.28, 0.24, 0.06],
            [0.62, 0.07, 0.34, 0.06]
          ].slice(0, few(b, 6, 4)))
            b.blob(r, '#eef6f2', x, y, z, [1, 1, 1], { rough: 0, plain: 1, d: few(b, 2, 1), glow: 0.1 });
        });
      say(b, 'WASH', -1.3, 2.1, 0.8, 2.6, 0.055, '#fff3d8', 0.0, { back: [0.085, '#7d3a3c'], thick: 0.035 });
    });
    yield;
    for (const x of [-1.42, 1.4]) {
      pole(b, x, 0, 3.28, 5.12, 0.06, '#8a6a4c');
      limb(
        b,
        [
          [x, 4.95, -0.48],
          [x, 4.98, 0.48]
        ],
        0.035,
        '#8a6a4c',
        { n: few(b, 7, 5, 4), m: 1, cut: 1 }
      );
      if (!b.far) bind(b, x, 4.96, 0, 0.07, 2);
    }
    for (const z of [-0.38, 0.38]) {
      rope(b, [-1.4, 4.99, z], [1.4, 4.99, z], 0.1, 0.012, '#f0e4c8', 6);
      const L = z > 0 ? ['cape', 'sock', 'shirt', 'legs'] : ['legs', 'shirt', 'sock', 'shirt'],
        c = z > 0 ? ['#c8503a', '#f0c04a', '#3f8f88', '#4f78b8'] : ['#7a5cc4', '#f4ead4', '#e58d88', '#f0c04a'];
      for (let i = 0; i < 4; i++) {
        const x = -0.98 + i * 0.66;
        wear(b, L[i], x, 4.97 - 0.1 * (1 - (x / 1.4) ** 2), z, c[i], 0.12 * Math.sin(i * 2 + z * 5), 1.08);
      }
    }
    b.solid(3.3, 3.32, 3.3);
  },
  'cube-lamp': function* (b) {
    cube(b, ['#34457c', '#3d5190', '#2c3a68'], { top: '#26325a', k: 3, patch: '#5a4a8c', bare: 1, edge: '#1f2848' });
    yield;
    const spark = (x, y, r, n, t, z = 0.012) =>
      made(b, 1, () => {
        const p = [];
        for (let i = 0; i < n * 2; i++) {
          const a = (i / (n * 2)) * TAU + t,
            q = i % 2 ? r * 0.36 : r;
          p.push([x + Math.cos(a) * q, y + Math.sin(a) * q, z]);
        }
        raw(
          b,
          p.flatMap((q, i) => [x, y, z, ...q, ...p[(i + 1) % p.length]]),
          '#ffdf94',
          { glow: 2.2, vary: 0 }
        );
      });
    const sky = [
      [
        [0.55, 2.75, 0.2, 5],
        [1.2, 2.45, 0.1, 4],
        [1.05, 1.7, 0.16, 5],
        [0.5, 1.2, 0.1, 4],
        [1.15, 0.75, 0.13, 5],
        [-0.15, 0.62, 0.15, 5],
        [-1.1, 0.72, 0.1, 4],
        [-1.25, 2.85, 0.11, 4]
      ],
      [
        [-1.0, 2.6, 0.15, 5],
        [-0.45, 2.3, 0.12, 5],
        [-0.15, 1.85, 0.12, 5],
        [0.12, 1.42, 0.13, 5],
        [0.05, 0.85, 0.12, 5],
        [0.85, 0.75, 0.13, 5],
        [0.95, 1.3, 0.15, 5],
        [1.1, 2.7, 0.1, 4]
      ],
      [
        [-0.9, 2.3, 0.2, 5],
        [0.3, 2.7, 0.12, 4],
        [0.9, 1.6, 0.18, 5],
        [-0.3, 1.1, 0.14, 5]
      ],
      [
        [0.8, 2.5, 0.18, 5],
        [-0.6, 2.7, 0.13, 4],
        [-0.2, 1.7, 0.2, 5],
        [0.5, 0.8, 0.12, 5]
      ]
    ];
    for (const [i, [a, x, z]] of sides4(Q, Q).entries())
      face(b, a, x, z, () => {
        for (const [k, [u, v, r, n]] of sky[i].entries()) spark(u, v, r, n, k * 1.3);
        // on the second side somebody joined them up: it is a saucepan, or a bear
        if (i === 1)
          P(b, () => {
            const s = sky[1].slice(0, 7).concat([sky[1][3]]);
            for (let k = 0; k < s.length - 1; k++)
              b.beam([s[k][0], s[k][1], 0.004], [s[k + 1][0], s[k + 1][1], 0.004], 0.011, '#9fb0dc', { flat: 1 });
          });
      });
    yield;
    face(b, 0, 0, Q, () =>
      on(b, [-0.5, 1.95, 0], [0, 0, 0.25], () => {
        // a moon that has nodded off
        made(b, MT.PAINT, () =>
          plate(
            b,
            [
              ...ell(0, 0, 0.78, 0.78, few(b, 22, 12, 9), 0.95, TAU - 0.95),
              ...ell(0.42, 0, 0.64, 0.66, few(b, 7, 4, 3), TAU - 1.9, TAU - 2.75),
              [-0.02, -0.14],
              [0.13, 0.02],
              [-0.06, 0.1],
              ...ell(0.42, 0, 0.64, 0.66, few(b, 7, 4, 3), 2.8, 1.9)
            ],
            0.0,
            0.04,
            '#ffe2a0',
            { glow: 0.55 }
          )
        );
        N(b, () => {
          lick(
            b,
            [
              [-0.36, 0.2],
              [-0.26, 0.12],
              [-0.13, 0.17]
            ],
            0.035,
            '#5a3a20',
            (X, Y) => [X, Y, 0.045],
            0
          );
          lick(
            b,
            [
              [-0.16, -0.27],
              [-0.2, -0.33],
              [-0.29, -0.34]
            ],
            0.035,
            '#a8502f',
            (X, Y) => [X, Y, 0.045],
            0
          );
          b.cyl(0.075, 0.075, 0.006, '#f0a070', -0.43, -0.1, 0.042, [Math.PI / 2, 0, 0]);
        });
      })
    );
    yield;
    // the lamp: a sweet jar with a light in it, under a saucepan lid
    pole(b, 0, 0, 3.28, 4.44, 0.08, '#8a6a4c', 0.1);
    for (const [x, z] of [
      [-1.35, -1.2],
      [1.4, -1.15],
      [0.1, 1.45]
    ]) {
      rope(b, [0.02, 4.25, 0], [x, 3.34, z], 0.06, 0.014, '#d8c8a0', 3);
      M(b, () => b.cyl(0.03, 0.04, 0.14, '#8d867c', x, 3.36, z));
    }
    M(b, () => {
      b.cyl(0.3, 0.24, 0.1, '#8d867c', 0, 4.47, 0);
      for (let i = 0; i < 6; i++) {
        const a = (i * TAU) / 6,
          p = (r, y) => [Math.cos(a) * r, y, Math.sin(a) * r];
        b.tube([p(0.28, 4.48), p(0.39, 4.72), p(0.26, 5.02)], 0.016, 0.016, '#57504a', { per: 2 });
      }
      b.cyl(0.05, 0.36, 0.13, '#c8503a', 0, 5.06, 0.02, [0.1, 0, 0], { seg: 16 });
      b.blob(0.05, '#2f2824', 0, 5.15, 0.02, [1, 1, 1], { rough: 0 });
    });
    made(b, 1, () =>
      hull(
        b,
        (u, v) => {
          const t = [0.2, 0.33, 0.34, 0.22][Math.round(v * 3)];
          return [Math.cos(u * TAU) * t, 4.52 + v * 0.48, Math.sin(u * TAU) * t];
        },
        few(b, 14, 9, 7),
        3,
        (u, v) => (v > 0.7 ? '#ffc060' : '#ffdf9a'),
        { flip: 1, glow: 2.6, vary: 0 }
      )
    );
    b.solid(3.3, 3.32, 3.3);
  },
  'cube-garden': function* (b) {
    cube(b, ['#7f9f52', '#6f9048', '#93b064'], { top: '#5a4630', k: 2, patch: '#c98a3c', bare: 1, edge: '#4a4a2c' });
    yield;
    face(b, 0, 0, Q, () => {
      // a window full of seedlings, steamed up
      window4(b, -0.1, 1.95, 1.9, 1.2, '#f0e2c2', 0.5, { bars: 0 });
      W(b, () => {
        for (const x of [-0.42, 0.24]) b.box(0.05, 1.2, 0.05, '#f0e2c2', x, 1.95, 0.03);
        b.box(1.9, 0.05, 0.05, '#f0e2c2', -0.1, 2.05, 0.03);
      });
      made(b, MT.LEAF, () => {
        for (let i = 0; i < few(b, 9, 6, 4); i++) {
          const x = -0.92 + (i * 1.66) / (few(b, 9, 6, 4) - 1),
            h = 0.32 + 0.24 * Math.abs(Math.sin(i * 2.1));
          for (const s of [-1, 1])
            lick(
              b,
              [
                [x, 1.36],
                [x + s * 0.05, 1.36 + h * 0.6],
                [x + s * 0.17, 1.36 + h]
              ],
              0.1,
              i % 2 ? '#3f6f34' : '#56883e',
              (X, Y) => [X, Y, 0.026 + 0.001 * i],
              0
            );
        }
      });
    });
    trough(b, -0.1, 0.72, Q + 0.24, 2.1, 0.34, 0.34, ['#c8503a', '#b8452f']);
    W(b, () => {
      for (const x of [-0.95, 0.75]) b.box(0.08, 0.3, 0.3, '#6f4230', x, 0.6, Q + 0.14, [0.5, 0, 0]);
    });
    for (let i = 0; i < few(b, 8, 6, 4); i++)
      bloom(
        b,
        -0.98 + (i * 1.76) / (few(b, 8, 6, 4) - 1),
        1.0,
        Q + 0.2 + 0.1 * (i % 2),
        0.2 + 0.1 * (i % 3),
        0.13,
        ['#f0c04a', '#e58d88', '#fff0d0', '#c86a8a'][i % 4],
        [0.05 * Math.sin(i * 2), 0.06]
      );
    yield;
    // the field upstairs: a bath, a drawer, a tyre
    P(b, () =>
      on(b, [-0.55, 3.32, -0.75], 0.08, () => {
        const T = [
          [0.55, 0.02],
          [0.72, 0.1],
          [0.84, 0.5],
          [0.93, 0.56],
          [0.86, 0.57],
          [0.78, 0.46]
        ];
        hull(
          b,
          (u, v) => {
            const [r, y] = T[Math.round(v * 5)],
              a = u * TAU;
            return [Math.cos(a) * r * 1.05, y, Math.sin(a) * r * 0.62];
          },
          few(b, 20, 10, 8),
          5,
          '#f2ead8',
          { flip: 1, vary: 0.03 }
        );
      })
    );
    made(b, MT.MOSS, () =>
      hull(
        b,
        (u, v) => [
          -0.55 + Math.cos(u * TAU) * 0.84 * (1 - v),
          3.78 + 0.05 * v,
          -0.75 + Math.sin(u * TAU) * 0.49 * (1 - v)
        ],
        few(b, 14, 8, 6),
        1,
        '#4b3626'
      )
    );
    for (const [x, c] of [
      [-0.95, '#6f9a48'],
      [-0.2, '#86a952']
    ])
      leafCloud(
        b,
        few(b, 34, 14, 8),
        few(b, 0.27, 0.4, 0.5),
        c,
        () => [
          [x + rr(b, -0.36, 0.36), 3.8 + rr(b, 0, 0.42), -0.75 + rr(b, -0.3, 0.3)],
          [rr(b, -1, 1), rr(b, 0.2, 1), rr(b, -1, 1)]
        ],
        { sway: 0.05 }
      );

    trough(b, 0.95, 3.3, 0.35, 0.62, 1.7, 0.36, ['#8a5c40', '#9a6a40'], 0.06);
    for (const [i, z] of [-0.25, 0.3, 0.9].entries()) {
      // sunflowers
      const h = [0.95, 1.25, 0.8][i],
        t = [1.0 + 0.1 * i, 3.6 + h, z + 0.12];
      made(b, MT.LEAF, () => {
        b.tube([[0.95, 3.58, z], [0.93, 3.6 + h * 0.6, z], t], 0.026, 0.018, '#5f8a42', { per: 2 });
        for (const s of [-1, 1])
          lick(
            b,
            [
              [0.95, 3.62 + h * 0.35],
              [0.95 + s * 0.16, 3.7 + h * 0.4],
              [0.95 + s * 0.34, 3.6 + h * 0.38]
            ],
            0.16,
            '#5d8a45',
            (X, Y) => [X, Y, z + 0.03],
            0
          );
      });
      on(b, [t[0], t[1], t[2] + 0.02], [-0.3, 0.2 * (i - 1), 0], () => {
        const n = few(b, 13, 8, 6);
        P(b, () => {
          for (let k = 0; k < n; k++) {
            const a = (k * TAU) / n;
            lick(
              b,
              [
                [Math.cos(a) * 0.1, Math.sin(a) * 0.1],
                [Math.cos(a + 0.06) * 0.2, Math.sin(a + 0.06) * 0.2],
                [Math.cos(a) * 0.29, Math.sin(a) * 0.29]
              ],
              0.1,
              k % 2 ? '#f6c23a' : '#eda92c',
              (X, Y) => [X, Y, 0.01 + 0.002 * (k % 2)],
              0
            );
            if (few(b, 1, 0, 0))
              lick(
                b,
                [
                  [Math.cos(a) * 0.1, Math.sin(a) * 0.1],
                  [Math.cos(a) * 0.29, Math.sin(a) * 0.29]
                ],
                0.1,
                '#d9962c',
                (X, Y) => [X, Y, -0.005],
                1
              );
          }
          b.cyl(0.11, 0.12, 0.05, '#6b3f22', 0, 0, 0.015, [Math.PI / 2, 0, 0], { seg: 12 });
        });
      });
    }
    yield;
    tyre4(b, -0.75, 3.44, 0.85, [Math.PI / 2, 0, 0], 0.5, 0.28, '#d9642e');
    made(b, MT.MOSS, () => b.cyl(0.34, 0.34, 0.05, '#4b3626', -0.75, 3.5, 0.85, [0, 0, 0], { seg: 10 }));
    for (let i = 0; i < few(b, 7, 4, 3); i++)
      bloom(
        b,
        -0.75 + 0.2 * Math.cos(i * 0.9),
        3.5,
        0.85 + 0.2 * Math.sin(i * 0.9),
        0.3 + 0.08 * (i % 3),
        0.12,
        ['#e58d88', '#fff0d0', '#c86a8a'][i % 3],
        [0.14 * Math.cos(i * 0.9), 0.14 * Math.sin(i * 0.9)]
      );
    ivy(b, Q, 3.3, -0.3, 1.5, 1.5, 'z', { out: 1 });
    ivy(b, 1.05, 3.3, Q, 0.9, 1.3, 'x', { out: 1 });
    b.solid(3.3, 3.32, 3.3);
  },
  'cube-open': function* (b) {
    cube(b, ['#ecdcb4', '#dcc79a', '#f2e4c2'], { top: '#c75f33', hollow: 1, k: 1, floor: '#a9774a', patch: '#8fb0a8' });
    yield;
    N(b, () => {
      // wallpaper, as far as the roll went
      face(b, 0, 0, -Q + 0.1, () => {
        for (let i = 0; i < 5; i++)
          b.box(
            0.42,
            2.9 - 0.35 * (i % 2),
            0.012,
            i % 2 ? '#8fb0a8' : '#a6c2b6',
            -1.25 + i * 0.42,
            3.18 - (2.9 - 0.35 * (i % 2)) / 2,
            0.0
          );
      });
    });
    W(b, () => {
      for (let i = 0; i < 6; i++)
        b.box(3.2, 0.03, 0.5, PLANK[(i * 2) % 3], 0, 0.1, -1.34 + i * 0.54, [0, 0, 0], { vary: 0.09 });
      b.box(1.2, 0.06, 0.28, '#8a5838', 0.85, 1.55, -Q + 0.24, [0, 0, -0.02]);
    });
    bed(b, -0.6, 0.1, -0.45, 0, '#cdb88e', ['#d9642e', '#3f8f88']);
    pad(b, 0.62, 0.2, 0.42, [-0.6, 0.62, -1.0], [0.2, 0.1, 0], '#c8963a', { sag: 0.05 });
    yield;
    for (const [i, c] of ['#c8503a', '#3f6f5a', '#e0b04a', '#4f78b8', '#7a5cc4'].entries())
      P(b, () =>
        b.box(0.08, 0.3 - 0.03 * (i % 3), 0.2, c, 0.42 + i * 0.1, 1.73, -Q + 0.24, [0, 0, i === 4 ? -0.2 : 0])
      );
    bottle(b, 1.2, 1.58, -Q + 0.24, 0.28, '#6fa06a');
    face(b, 0, 0, -Q + 0.1, () => {
      on(b, [0.85, 2.45, 0.02], [0, 0, 0.05], () => {
        W(b, () => b.box(0.84, 0.74, 0.04, '#7d4a2a', 0, 0, 0));
        C(b, () => b.box(0.7, 0.6, 0.02, '#ffe9bf', 0, 0, 0.025));
        cat(b, 0, -0.27, 0.5, '#d9642e', 0.034, 1, '#2b211d');
      });
    });
    // a rug plaited from what was left of the clothes
    C(b, () => {
      for (const [i, c] of ['#c8503a', '#f0c04a', '#3f8f88', '#f4ead4'].entries())
        b.cyl(0.84 - i * 0.2, 0.86 - i * 0.2, 0.02 + i * 0.006, c, 0.75, 0.125, 0.6, [0, 0, 0], { seg: 20 });
    });
    N(b, () => b.beam([0.6, 3.22, 0.2], [0.6, 2.75, 0.2], 0.01, '#2f2a26', { seg: 4 }));
    stormLamp(b, 0.6, 2.3, 0.2, 1.1, 1.6);
    // a curtain for when there are guests
    limb(
      b,
      [
        [-1.6, 3.05, Q - 0.05],
        [0, 3.0, Q],
        [1.6, 3.06, Q - 0.05]
      ],
      0.035,
      '#8a5c40',
      { n: few(b, 7, 5, 4), m: few(b, 5, 2, 1) }
    );
    cloth(
      b,
      (u, v) => [-1.56 + u * (0.78 - 0.3 * Math.sin(v * 2.6)), 3.02 - v * 2.3, Q - 0.03 + 0.07 * Math.sin(u * 17)],
      few(b, 16, 9, 5),
      few(b, 7, 4, 3),
      u => (Math.floor(u * 6) % 2 ? '#d9642e' : '#f0c04a'),
      { th: 0.01, sway: 0.03 }
    );
    yield;
    for (const s of [-1, 1])
      face(b, (s * Math.PI) / 2, s * Q, 0, () => {
        say(b, 'WOKE', -1.35, 1.72, 0.95, 2.7, 0.055, '#e0602c', -0.005, { back: [0.082, '#4a2418'], thick: 0.035 });
        say(b, 'UP', -0.3, 0.52, 0.95, 1.4, 0.055, '#e0602c', -0.005, { back: [0.082, '#4a2418'], thick: 0.035 });
      });
    b.solid(3.3, 3.32, 0.14, 0, 0, -Q + 0.06);
    for (const s of [-1, 1]) b.solid(0.14, 3.32, 3.3, s * (Q - 0.06), 0, 0);
  },
  // ---- the garage with the blackboard as long as itself
  'billboard-garage': function* (b) {
    const hx = 6.1,
      hz = 2.8,
      H = 3.9;
    St(b, () => b.box(hx * 2 - 0.12, H - 0.1, hz * 2 - 0.12, '#b9a592', 0, H / 2 - 0.05, 0));
    // walls of whatever size the slabs came in, and a band of colour that ran out half way round
    for (const [i, [a, x, z, h]] of sides4(hx, hz).entries())
      face(b, a, x, z, () => {
        St(b, () => {
          const n = Math.round(h * 0.9);
          for (let k = 0; k < n; k++)
            slab(
              b,
              -h + (k * 2 * h) / n + 0.01,
              -h + ((k + 1) * 2 * h) / n - 0.01,
              0,
              H - 0.4,
              -0.06,
              0.0 + 0.02 * (k % 2),
              ['#c4b294', '#b8a088', '#cdbb9c'][(k + i) % 3],
              { vary: 0.08 }
            );
        });
        if (i !== 0) P(b, () => slab(b, -h, h * (i === 2 ? 0.3 : 0.94), 0, 0.85, 0.0, 0.032, '#4f8f88'));
        if (few(b, 1, 0, 0)) drips(b, -h + 0.1, h - 0.1, H - 0.42, 0.9, h * 2, '#8a6a58', 0.03);
        M(b, () => {
          // the edge of the roof: five lengths of it, none of them from here
          const n = Math.round(h * 0.7);
          for (let k = 0; k < n; k++)
            b.box(
              (2 * h + 0.34) / n + 0.03,
              0.66 + 0.06 * (k % 2),
              0.16,
              ['#6b4f78', '#5d4569', '#7a5c86', '#8a4a5c'][(k * 3 + i) % 4],
              -h - 0.17 + ((k + 0.5) * (2 * h + 0.34)) / n,
              H - 0.06,
              0.1,
              [0, 0, 0.008 * Math.sin(k * 4 + i)],
              { vary: 0.06 }
            );
          b.box(h * 2 + 0.5, 0.09, 0.3, '#3b323e', 0, H + 0.3, 0.06);
        });
      });
    yield;
    face(b, 0, 0, hz, () => {
      P(b, () => slab(b, -5.5, 5.4, 0.5, 3.2, 0.0, 0.07, '#22302e'));
      // the frame: boards, one of them a ski
      W(b, () => {
        for (const [x0, x1, y] of [
          [-5.75, -1.6, 3.24],
          [-1.7, 2.3, 3.28],
          [2.2, 5.6, 3.22],
          [-5.7, -0.6, 0.44],
          [-0.7, 5.6, 0.48]
        ])
          b.box(
            x1 - x0,
            0.2,
            0.14,
            PLANK[Math.round(Math.abs(x0)) % 3],
            (x0 + x1) / 2,
            y,
            0.08,
            [0, 0, 0.006 * Math.sin(x0 * 5)],
            { vary: 0.09 }
          );
        b.box(0.22, 3.0, 0.15, '#9a6a40', -5.6, 1.85, 0.08, [0, 0, 0.01]);
      });
      P(b, () => b.box(0.2, 3.1, 0.08, '#c8503a', 5.48, 1.9, 0.11, [0, 0, -0.015]));
    });
    yield;
    // drawn with house paint and a broom: two of the foxes in the long grass, and what the clouds looked like
    face(b, 0, 0, hz + 0.072, () => {
      const cream = '#f2e2bc',
        puff = (x, y, s, c, L) =>
          P(b, () => {
            for (const [u, v, r] of L)
              b.cyl(r * s, r * s, 0.012, c, x + u * s, y + v * s, 0.004 + 0.0015 * r, [Math.PI / 2, 0, 0], { seg: 14 });
          });
      puff(-4.3, 2.62, 0.62, cream, [
        [-0.7, 0, 0.42],
        [-0.1, 0.22, 0.56],
        [0.55, 0.06, 0.46],
        [0, -0.12, 0.44]
      ]);
      // this one is a whale
      puff(-2.2, 2.74, 0.34, '#dfe8e0', [
        [-0.8, 0, 0.5],
        [-0.2, 0.06, 0.58],
        [0.4, 0, 0.42],
        [0.85, 0.1, 0.24]
      ]);
      P(b, () => {
        for (const s of [-1, 1])
          lick(
            b,
            [
              [-1.9, 2.8],
              [-1.74, 2.92],
              [-1.7 + s * 0.14, 3.06]
            ],
            0.13,
            '#dfe8e0',
            (X, Y) => [X, Y, 0.013],
            0
          );
        for (const s of [-1, 1])
          lick(
            b,
            [
              [-2.42, 2.9],
              [-2.42, 3.02],
              [-2.42 + s * 0.14, 3.06]
            ],
            0.05,
            '#9fc4c0',
            (X, Y) => [X, Y, 0.016],
            0
          );
      });
      N(b, () => b.cyl(0.028, 0.028, 0.008, '#22302e', -2.5, 2.76, 0.016, [Math.PI / 2, 0, 0], { seg: 8 }));
      puff(0.5, 2.62, 0.55, cream, [
        [-0.5, 0, 0.4],
        [0.05, 0.14, 0.5],
        [0.55, -0.04, 0.36]
      ]);
      // the hill they lie on
      P(b, () =>
        plate(
          b,
          [
            [-5.45, 0.56],
            [2.5, 0.56],
            [2.35, 0.8],
            [1.7, 1.14],
            [0.2, 1.3],
            [-1.6, 1.12],
            [-3.0, 1.36],
            [-4.4, 1.3],
            [-5.45, 1.16]
          ],
          0.002,
          0.008,
          '#4f7f4a'
        )
      );
      const fox = (x, y, s, side, c) =>
        on(b, [x, y, 0.01], [0, 0, side * 0.1], () => {
          P(b, () => {
            // body, lying on its back, one leg over the other
            lick(
              b,
              [
                [side * 0.2 * s, -0.12 * s],
                [side * 1.2 * s, 0.16 * s],
                [side * 2.3 * s, -0.12 * s]
              ],
              0.62 * s,
              c,
              (X, Y) => [X, Y, 0.004],
              0
            );
            lick(
              b,
              [
                [side * 1.35 * s, 0.1 * s],
                [side * 1.9 * s, 0.62 * s],
                [side * 2.35 * s, 0.1 * s]
              ],
              0.3 * s,
              c,
              (X, Y) => [X, Y, 0.007],
              0
            );
            lick(
              b,
              [
                [side * 0.7 * s, 0.0],
                [side * 1.15 * s, 0.1 * s],
                [side * 1.7 * s, -0.06 * s]
              ],
              0.3 * s,
              cream,
              (X, Y) => [X, Y, 0.009],
              0
            );
            // tail
            lick(
              b,
              [
                [side * 1.7 * s, -0.2 * s],
                [side * 2.7 * s, -0.16 * s],
                [side * 3.1 * s, 0.34 * s]
              ],
              0.4 * s,
              c,
              (X, Y) => [X, Y, 0.003],
              0
            );
            lick(
              b,
              [
                [side * 2.84 * s, -0.02 * s],
                [side * 3.04 * s, 0.14 * s],
                [side * 3.1 * s, 0.38 * s]
              ],
              0.24 * s,
              cream,
              (X, Y) => [X, Y, 0.006],
              0
            );
            plate(
              b,
              [
                [0, -0.5],
                [0.28, -0.28],
                [0.52, 0.04],
                [0.5, 0.58],
                [0.2, 0.34],
                [-0.2, 0.34],
                [-0.5, 0.58],
                [-0.52, 0.04],
                [-0.28, -0.28]
              ].map(p => p.map(t => t * s)),
              0.01,
              0.018,
              c
            );
            for (const k of [-1, 1])
              lick(
                b,
                [
                  [k * 0.44 * s, -0.02 * s],
                  [k * 0.22 * s, -0.16 * s],
                  [0, -0.47 * s]
                ],
                0.26 * s,
                cream,
                (X, Y) => [X, Y, 0.022],
                0
              );
          });
          N(b, () => {
            b.cyl(0.075 * s, 0.075 * s, 0.01, '#22302e', 0, -0.42 * s, 0.026, [Math.PI / 2, 0, 0], { seg: 8 });
            for (const k of [-1, 1])
              lick(
                b,
                [
                  [k * 0.34 * s, 0.1 * s],
                  [k * 0.22 * s, 0.02 * s],
                  [k * 0.09 * s, 0.1 * s]
                ],
                0.07 * s,
                '#22302e',
                (X, Y) => [X, Y, 0.026],
                0
              );
          });
        });
      fox(-4.3, 1.34, 0.8, 1, '#e0702c');
      fox(1.15, 1.3, 0.74, -1, '#d9a24a');
      P(b, () => {
        for (let i = 0; i < few(b, 26, 15, 9); i++) {
          const x = -5.25 + (i * 7.5) / few(b, 26, 15, 9),
            h = 0.28 + 0.24 * Math.abs(Math.sin(i * 2.7));
          lick(
            b,
            [
              [x, 0.58],
              [x + 0.03, 0.6 + h * 0.6],
              [x + 0.14 * Math.sin(i * 1.7), 0.62 + h]
            ],
            0.13,
            i % 3 ? '#7fa84e' : '#a8c060',
            (X, Y) => [X, Y, 0.036],
            0
          );
        }
      });
    });
    yield;
    face(b, 0, 0, hz, () => {
      for (const [t, x, y, L] of [
        ['STOP', 2.72, 2.32, 2.2],
        ['AND', 3.1, 1.52, 1.6],
        ['BREATHE', 2.1, 0.66, 3.2]
      ])
        say(b, t, x, y, 0.68, L, t === 'AND' ? 0.055 : 0.062, t === 'AND' ? '#f4b84a' : '#fff0cc', 0.072, {
          back: [t === 'AND' ? 0.085 : 0.092, '#a8401f'],
          thick: 0.035
        });
      // three lamps that hang off the edge on bits of bed
      for (const x of [-4.4, -0.4, 3.9]) {
        M(b, () => {
          b.tube(
            [
              [x, H + 0.1, 0.16],
              [x + 0.03, H + 0.42, 0.5],
              [x, H + 0.16, 0.98]
            ],
            0.032,
            0.026,
            '#4a3a42',
            { per: 2 }
          );
          b.cyl(
            0.06,
            0.24,
            0.2,
            ['#c8503a', '#e0b04a', '#3f8f88'][Math.round(x + 5) % 3],
            x,
            H + 0.05,
            1.02,
            [-0.3, 0, 0],
            { seg: 14 }
          );
        });
        made(b, 1, () =>
          b.blob(0.1, '#ffe0a0', x, H - 0.05, 1.05, [1, 1, 1], { glow: 2.2, rough: 0, plain: 1, d: few(b, 2, 1) })
        );
      }
    });
    yield;
    face(b, Math.PI / 2, hx, 0, () => {
      roller(b, 0.2, 0, 3.2, 2.7, '#8d8a92', 0);
      // somebody has been keeping count of something on the gate
      P(b, () => {
        for (let k = 0; k < 9; k++)
          b.box(0.05, 0.5, 0.012, '#f2e2bc', -0.9 + k * 0.14 + (k > 3 ? 0.1 : 0), 1.5, 0.07, [
            0,
            0,
            k === 4 ? 1.15 : 0.05 * Math.sin(k * 3)
          ]);
      });
      mend(b, -2.1, 2.1, 0.8, 1.1, '#c98a3c', 0.03, 0.05);
    });
    face(b, -Math.PI / 2, -hx, 0, () => {
      W(b, () => {
        for (let i = 0; i < 5; i++)
          b.box(
            0.21,
            2.05,
            0.06,
            ['#c75f33', '#b8522a', '#d06a3c'][i % 3],
            1.3 + (i - 2) * 0.215,
            1.04,
            0.05,
            [0, 0, 0],
            { vary: 0.07 }
          );
        for (const y of [0.45, 1.65]) b.box(1.05, 0.13, 0.05, '#8a3f24', 1.3, y, 0.1, [0, 0, 0.02]);
        for (const s of [-1, 1]) b.box(0.13, 2.2, 0.12, '#5b3a2c', 1.3 + s * 0.6, 1.1, 0.05);
        b.box(1.4, 0.15, 0.14, '#5b3a2c', 1.3, 2.18, 0.06, [0, 0, 0.02]);
      });
      window4(b, -0.9, 1.95, 1.3, 0.9, '#5b3a2c', 0.7, { curtain: '#c8503a' });
    });
    yield;
    // upstairs: a room made of old windows, under a lid that slid
    M(b, () => slab(b, -hx, hx, H - 0.06, H + 0.02, -hz, hz, '#57495a'));
    for (const [x, z, w, d, c, a] of [
      [-4, 0.6, 2.2, 1.6, '#6b5d6c', 0.05],
      [-2.6, -1.4, 1.8, 1.3, '#8a5a3c', -0.08],
      [5, 1.3, 1.5, 1.7, '#4f6a70', 0.1]
    ])
      on(b, [x, H + 0.03, z], [-Math.PI / 2, 0, a], () => mend(b, 0, 0, w, d, c, 0, 0));
    on(b, [1.2, H, -0.5], 0, () => {
      St(b, () => b.box(5.2, 0.62, 2.6, '#c0a796', 0, 0.28, 0));
      for (const [i, [a, x, z, h]] of sides4(2.6, 1.3).entries())
        face(b, a, x, z, () => {
          const n = Math.round(h * 1.6);
          for (let k = 0; k < n; k++) {
            const w = (2 * h) / n,
              X = -h + (k + 0.5) * w,
              fr = ['#f0e2c2', '#c8603a', '#4f8f88', '#e0b04a'][(k + i) % 4];
            GL(b, () =>
              b.box(w - 0.14, 0.68, 0.03, k % 3 === 1 ? '#8fb0b0' : '#ffc872', X, 0.98, -0.02, [0, 0, 0], {
                glow: k % 3 === 1 ? 0.1 : 0.8
              })
            );
            W(b, () => {
              for (const s of [-1, 1]) {
                b.box(0.09, 0.86, 0.09, fr, X + s * (w / 2 - 0.05), 0.98, 0.01, [0, 0, 0.02 * s]);
                b.box(w - 0.04, 0.09, 0.08, fr, X, 0.98 + s * 0.38, 0.01);
              }
              b.box(0.035, 0.7, 0.05, fr, X + 0.05, 0.98, 0.0);
            });
          }
        });
      on(b, [0.05, 1.56, 0], [0.03, 0, -0.09], () => {
        corrLid(b, 3.05, 1.72);
        // and somewhere to lie and look at the sky
        on(b, [-1.0, 0.16, 0.1], [0, 0.3, 0], () => {
          for (const s of [-1, 1]) W(b, () => b.box(1.7, 0.07, 0.07, '#c98a3c', 0, 0.16, s * 0.34, [0, 0, 0.16]));
          cloth(
            b,
            (u, v) => [-0.8 + 1.6 * u, 0.22 + 0.26 * u - 0.16 * Math.sin(u * Math.PI), -0.33 + 0.66 * v],
            few(b, 8, 5, 3),
            few(b, 4, 2, 1),
            u => (Math.floor(u * 8) % 2 ? '#f4ead4' : '#3f8f88'),
            { th: 0.012 }
          );
        });
      });
    });
    yield;
    b.solid(hx * 2, H + 0.25, hz * 2);
    b.solid(5.6, H + 1.7, 3, 1.2, H, -0.5);
    drum(b, 0.42, 1.2, -6.7, 0, 1.6, '#4f7f86');
    b.post(0.44, 1.25, -6.7, 1.6);
    ivy(b, -hx, H, -1.2, 1.5, 2.2, 'z', { out: -1 });
    grass(b, hx, hz, 11, 0.55);
  },
  // ---- the petrol station with a tower on its back
  'gas-tower': function* (b) {
    const hx = 2.7,
      hz = 2.5,
      H = 3;
    St(b, () => b.box(hx * 2 - 0.1, H, hz * 2 - 0.1, '#cfa964', 0, H / 2, 0));
    for (const [i, [a, x, z, h]] of sides4(hx, hz).entries())
      face(b, a, x, z, () => {
        St(b, () => {
          const n = 4;
          for (let k = 0; k < n; k++)
            slab(
              b,
              -h + (k * 2 * h) / n + 0.01,
              -h + ((k + 1) * 2 * h) / n - 0.01,
              0,
              H - 0.4,
              -0.06,
              0.015 * (k % 2),
              ['#e0bc70', '#d2a85c', '#c99f5c'][(k + i) % 3],
              { vary: 0.07 }
            );
        });
        if (i) P(b, () => slab(b, -h, h, 0, 0.7, 0, 0.025, i === 2 ? '#a8502f' : '#3f8f88'));
        if (i > 1) mend(b, 0.6 - i * 0.3, 1.5, 1.2, 0.9, i === 2 ? '#a39a8b' : '#c8603a', 0.02, 0.06);
        if (few(b, 1, 0, 0)) drips(b, -h, h, H - 0.5, 0.8, 6, '#96622f', 0.022);
        if (i) P(b, () => slab(b, -h - 0.06, h + 0.06, H - 0.45, H + 0.08, -0.04, 0.09, '#b8642f'));
      });
    // a name you can read from the road
    face(b, 0, 0, hz, () => {
      W(b, () => {
        b.box(5.56, 0.36, 0.1, '#7a2f22', 0, H - 0.1, 0.05, [0, 0, 0.004]);
        b.box(5.44, 0.34, 0.1, '#8a3826', 0.03, H - 0.44, 0.05, [0, 0, -0.005]);
      });
      say(b, 'GAS', -2.6, H - 0.56, 0.58, 1.3, 0.055, '#fff0cc', 0.1, { thick: 0.04 });
      say(b, 'AND', -1.14, H - 0.47, 0.34, 0.8, 0.034, '#f4b84a', 0.1, { thick: 0.04 });
      say(b, 'SNACKS', -0.18, H - 0.56, 0.58, 2.74, 0.055, '#fff0cc', 0.1, { thick: 0.04 });
      // the door: two halves that were never a pair
      N(b, () => slab(b, -1.4, 0.55, 0, 2.06, 0.02, 0.03, '#2a211c'));
      for (const [k, x] of [-0.92, 0.07].entries()) {
        const c = k ? '#f0e2c2' : '#3f8f88';
        GL(b, () => b.box(0.74, 1.15, 0.02, '#ffcf7a', x, 1.32, 0.04, [0, 0, 0], { glow: 0.55, vary: 0.02 }));
        W(b, () => {
          for (const s of [-1, 1]) b.box(0.13, 1.96, 0.07, c, x + s * 0.4, 1.0, 0.06, [0, 0, 0], { vary: 0.07 });
          b.box(0.8, 0.14, 0.07, c, x, 1.92, 0.06);
          b.box(0.8, 0.72, 0.06, c, x, 0.4, 0.055);
        });
        M(b, () =>
          b.beam([x + (k ? -0.38 : 0.38), 0.85, 0.15], [x + (k ? -0.38 : 0.38), 1.25, 0.15], 0.024, '#e0a53a')
        );
      }
      // what there is: on the shelves behind the glass
      N(b, () => {
        for (const x of [-0.92, 0.07]) for (const y of [0.98, 1.42]) b.box(0.72, 0.035, 0.02, '#5b3a2c', x, y, 0.054);
        for (let i = 0; i < 10; i++) {
          const x = (i < 5 ? -1.18 : -0.19) + (i % 5) * 0.13,
            y = i % 2 ? 1.44 : 1.0;
          b.box(
            0.08,
            0.14 + 0.05 * (i % 3),
            0.016,
            ['#c8503a', '#3f6f5a', '#7a5cc4', '#4f78b8'][i % 4],
            x,
            y + 0.08,
            0.056
          );
        }
      });
      // a hand that says whether anybody is in
      on(b, [-0.43, 1.5, 0.11], [0, 0, 0.12], () =>
        sign(b, 'OPEN', 0, 0, 0.72, 0.28, ['#f4ead4'], '#a8332a', { n: 1, r: 0.02 })
      );
      window4(b, 1.62, 1.35, 1.2, 1.0, '#c75f33', 0.55);
      N(b, () => {
        for (let k = 0; k < 3; k++)
          b.cyl(
            0.13,
            0.13,
            0.014,
            ['#d9482e', '#e0b04a', '#d9482e'][k],
            1.25 + k * 0.33,
            1.0,
            0.026,
            [Math.PI / 2, 0, 0],
            { seg: 10 }
          );
      });
      on(b, [2.66, 0.16, 0.02], [0, 0, Math.PI / 2], () =>
        say(b, 'DREAM ON', 0, 0, 0.29, 2.1, 0.028, '#7a2f22', 0, { thick: 0.014 })
      );
    });
    yield;
    // the workshop side, and the roof that came down years ago and was left where it lay
    face(b, Math.PI / 2, hx, 0, () => {
      roller(b, 0.2, 0, 2.7, 2.1, '#7c6a5a', 0.25);
      on(b, [-1.78, 1.55, 0.03], [0, 0, 0.05], () =>
        sign(b, 'TOILET', 0, 0, 1.22, 0.38, ['#f0e2c2'], '#3a241c', { n: 1, r: 0.026 })
      );
    });
    yield;
    on(b, [hx + 1.15, 1.95, 0.1], [0, 0, -0.28], () => {
      W(b, () => {
        for (const z of [-1.7, -0.5, 0.7, 1.75])
          b.box(2.5, 0.12, 0.12, '#7c4a38', 0, 0.0, z, [0, 0.02 * z, 0], { vary: 0.08 });
      });
      on(b, [0, 0.08, 0], [-Math.PI / 2, 0, -Math.PI / 2], () => {
        for (const [x0, x1, y0, y1, c] of [
          [-1.95, -0.8, -1.3, 1.26, '#d9743a'],
          [-0.75, 0.3, -1.22, 1.3, '#c8602f'],
          [0.35, 1.05, -0.3, 1.28, '#e08a4a'],
          [1.08, 1.95, -1.28, 1.2, '#cf6a34']
        ]) {
          corr(b, x0, x1, y0, y1, c, { mt: MT.METAL, sheet: 1.2, pitch: few(b, 0.2, 0.36), deep: 0.05, ragged: 0.12 });
          on(b, [0, 0, -0.005], [0, Math.PI, 0], () =>
            corr(b, -x1, -x0, y0, y1, '#8a4428', { mt: MT.METAL, sheet: 1.2, pitch: 0.5, deep: 0.02 })
          );
        }
      });
      tyre4(b, 0.35, 0.28, -1.15, [Math.PI / 2, 0, 0.5], 0.44, 0.24);
    });
    chest(b, 0.92, hx + 1.95, 0, -1.2, 0.2, 2);
    chest(b, 0.56, hx + 1.9, 0.92, -1.25, -0.2, 1);
    M(b, () => {
      b.beam([hx + 1.9, 0, 1.6], [hx + 1.95, 1.7, 1.6], 0.06, '#6b4a38');
      b.beam([hx + 0.2, 0, 1.75], [hx + 0.15, 2.2, 1.75], 0.06, '#6b4a38');
    });
    yield;
    // the old pump, still waiting, with a face by now
    on(b, [-1.9, 0, 3.15], 0.08, () => {
      P(b, () => {
        hull(
          b,
          (u, v) => {
            const t = [0.3, 0.3, 0.27, 0.28, 0.24, 0.02][Math.round(v * 5)],
              y = [0.1, 0.36, 0.42, 1.2, 1.32, 1.34][Math.round(v * 5)],
              a = (u + 0.5 / few(b, 16, 8, 8)) * TAU,
              s = q => Math.sign(q) * Math.abs(q) ** 0.45;
            return [s(Math.cos(a)) * t, y, s(Math.sin(a)) * t * 0.78];
          },
          few(b, 16, 8, 8),
          5,
          (u, v) => (v < 0.2 ? '#f0e2c2' : '#d04a34'),
          { flip: 1 }
        );
        for (const x of [-0.1, 0.1])
          b.cyl(0.065, 0.065, 0.02, '#fff6e0', x, 1.05, 0.222, [Math.PI / 2, 0, 0], { seg: 12 });
      });
      N(b, () => {
        for (const x of [-0.08, 0.12])
          b.cyl(0.03, 0.03, 0.02, '#2a211c', x, 1.045, 0.232, [Math.PI / 2, 0, 0], { seg: 8 });
        lick(
          b,
          [
            [-0.14, 0.86],
            [-0.02, 0.78],
            [0.14, 0.88]
          ],
          0.05,
          '#2a211c',
          (X, Y) => [X, Y, 0.226],
          0
        );
      });
      made(b, 1.1, () => b.cyl(0.25, 0.25, 0.15, '#fff0cc', 0, 1.58, 0, [Math.PI / 2, 0, 0], { seg: 22, glow: 0.5 }));
      M(b, () => {
        for (const s of [-1, 1])
          b.add(new THREE.TorusGeometry(0.25, 0.025, 5, few(b, 22, 12, 8)), '#c9c0b0', [0, 1.58, 0.07 * s]);
      });
      say(b, 'GAS', -0.19, 1.49, 0.18, 0.38, 0.02, '#b8392c', 0.078, { thick: 0.01 });
      St(b, () => b.box(0.9, 0.12, 0.7, '#9a9284', 0, 0.05, 0));
      made(b, MT.BARK, () =>
        b.tube(
          [
            [0.28, 1.0, 0],
            [0.55, 0.66, 0.06],
            [0.5, 0.26, 0.14],
            [0.36, 0.5, 0.2],
            [0.33, 0.86, 0.16]
          ],
          0.026,
          0.026,
          '#2b2624',
          { per: 3 }
        )
      );
      M(b, () => {
        b.box(0.1, 0.2, 0.14, '#8d867c', 0.31, 0.95, 0.1);
        b.beam([0.33, 0.9, 0.18], [0.35, 0.78, 0.33], 0.02, '#c9c0b0');
      });
    });
    b.post(0.36, 1.4, -1.9, 3.15);
    yield;
    // the tower: a water tank to begin with, then a room, then a sign
    W(b, () => {
      for (const x of [-1.45, 1.45])
        for (const z of [-1.45, 1.45]) {
          b.box(0.2, 1.0, 0.2, '#5b3a2c', x, H + 0.5, z, [0, 0, 0.03 * Math.sign(x)], { vary: 0.08 });
          b.box(0.5, 0.1, 0.5, '#7c4a38', x, H + 0.12, z);
        }
      for (const q of [-1, 1]) {
        b.beam([-1.4, H + 0.1, q * 1.45], [1.4, H + 0.9, q * 1.45], 0.06, '#7c4a38');
        b.beam([q * 1.45, H + 0.1, 1.4], [q * 1.45, H + 0.9, -1.4], 0.06, '#7c4a38');
      }
    });
    const T0 = H + 0.95,
      T1 = 9.5,
      t = 1.8;
    W(b, () => b.box(t * 2 - 0.16, T1 - T0, t * 2 - 0.16, '#33211a', 0, (T0 + T1) / 2, 0));
    yield;
    for (const [i, [a, x, z]] of sides4(t, t).entries()) {
      face(b, a, x, z, () => {
        W(b, () => {
          const n = few(b, 11, 8, 5),
            w = (t * 2) / n;
          for (let k = 0; k < n; k++) {
            const mid = T0 + (T1 - T0) * (0.42 + 0.16 * Math.sin(k * 2.4 + i)),
              X = -t + (k + 0.5) * w;
            for (const [y0, y1, c] of [
              [T0 - 0.08 * (k % 3), mid, ['#6b3a2c', '#5a3026', '#7a4634'][k % 3]],
              [mid, T1, ['#5a3026', '#744030', '#643629'][(k + i) % 3]]
            ])
              b.box(
                w * 0.9,
                y1 - y0 - 0.03,
                0.08,
                (k * 7 + i * 3) % 13 === 2 ? '#3f8f88' : c,
                X,
                (y0 + y1) / 2,
                0.01 * (k % 2),
                [0, 0, 0],
                { vary: 0.1 }
              );
          }
        });
        M(b, () => {
          for (const y of [T0 + 0.3, T1 - 0.3])
            b.box(t * 2 + 0.14, 0.1, 0.06, '#8a6a58', 0, y, 0.05, [0, 0, 0.006 * (i - 1.5)]);
        });
        // the crown, with a tooth or two missing
        P(b, () => {
          slab(b, -t - 0.06, t + 0.06, T1, T1 + 0.34, -0.05, 0.08, '#d9743a');
          const n = few(b, 9, 7, 5);
          for (let k = 0; k < n; k++) {
            if (k === (i * 3 + 2) % n) continue;
            const w = (t * 2 + 0.1) / n;
            b.box(
              w * 0.86,
              0.5 + 0.05 * Math.sin(k * 3 + i),
              0.07,
              k % 2 ? '#f0dcb0' : '#e0b04a',
              -t - 0.05 + (k + 0.5) * w,
              T1 + 0.56,
              0.02,
              [0, 0, 0.02 * Math.sin(k * 5)],
              { vary: 0.06 }
            );
          }
        });
        if (!i)
          on(b, [0.68, T0 + 0.42, 0.06], [0, 0, Math.PI / 2], () =>
            carve(b, 'ROAM', 0, 0, 1.4, 4.5, 0.13, '#ffe9b5', 0.02, {
              back: [0.19, '#c8442c'],
              thick: 0.03,
              glow: 0.3,
              flat: few(b, 0, 1, 1)
            })
          );
        if (i === 1) {
          // somebody lives up there
          on(b, [0, 0, 0.06], 0, () => window4(b, -0.75, T0 + 3.9, 1.1, 1.2, '#f0e2c2', 0.9, { curtain: '#c8503a' }));
          on(b, [0.55, T0 + 2.0, 0.06], [0, 0, 0.04], () => {
            W(b, () => {
              for (let k = 0; k < 3; k++)
                b.box(0.5, 2.4 + 0.1 * (k % 2), 0.05, ['#3f8f88', '#4a9c92', '#38827c'][k], -0.52 + k * 0.52, 0, 0);
            });
            say(b, 'KIDZ', -0.7, 0.4, 0.62, 1.4, 0.055, '#fff0cc', 0.03, { thick: 0.02 });
            on(b, [0, -0.35, 0.03], 0, () => {
              star(b, 0.42, '#f4b84a', 0);
              N(b, () => {
                for (const s of [-1, 1])
                  b.cyl(0.035, 0.035, 0.014, '#2a211c', s * 0.1, 0.05, 0.012, [Math.PI / 2, 0, 0], { seg: 8 });
                lick(
                  b,
                  [
                    [-0.12, -0.05],
                    [0, -0.13],
                    [0.12, -0.05]
                  ],
                  0.05,
                  '#2a211c',
                  (X, Y) => [X, Y, 0.014],
                  0
                );
              });
            });
          });
        }
        if (i === 3)
          for (let k = 0; k < 2; k++)
            mend(b, 0.5 - k, T0 + 1.6 + k * 2, 1.1, 1.3, ['#a39a8b', '#c98a3c'][k], 0.06, 0.06 - k * 0.1);
      });
      yield;
    }
    // the way up, at the back
    if (!b.far) ladder(b, [0.9, H + 0.05, -t - 0.45], [0.9, T1 + 0.75, -t - 0.16], 0.5, few(b, 16, 11));
    M(b, () => {
      b.box(t * 2, 0.1, t * 2, '#4a3f3c', 0, T1 + 0.3, 0);
      b.beam([1.3, T1 + 0.3, -1.3], [1.34, T1 + 2.6, -1.3], 0.035, '#8d867c');
      for (let k = 0; k < 3; k++)
        b.beam(
          [1.3 - 0.5 + k * 0.1, T1 + 1.5 + k * 0.35, -1.3],
          [1.3 + 0.5 - k * 0.1, T1 + 1.54 + k * 0.35, -1.3],
          0.016,
          '#c9c0b0',
          { seg: 4 }
        );
    });
    made(b, 1, () =>
      b.blob(0.1, '#ff6a4a', 1.34, T1 + 2.65, -1.3, [1, 1, 1], { glow: 5, vary: 0, plain: 1, d: few(b, 2, 1) })
    );
    b.solid(hx * 2, H + 0.08, hz * 2);
    b.solid(t * 2, T1 + 0.9, t * 2, 0, H + 0.9, 0);
    b.solid(0.9, 1.5, 1.1, hx + 1.95, -1, -1.2);
    b.post(0.1, 1.8, hx + 1.9, 1.6);
    grass(b, hx, hz, 9, 0.55);
  },
  // ---- three walls, a gate, and a roof for whoever is mending something
  workshop: function* (b) {
    const X0 = -2.9,
      X1 = 0.5,
      hz = 2.5,
      H = 3.1,
      mx = (X0 + X1) / 2,
      hx = (X1 - X0) / 2;
    on(b, [mx, 0, 0], 0, () => {
      St(b, () => b.box(hx * 2 - 0.16, H, hz * 2 - 0.16, '#5f4c38', 0, H / 2, 0));
      for (const [i, [a, x, z, h]] of sides4(hx, hz).entries())
        face(b, a, x, z, () => {
          // blocks with real joints, the odd one painted, the odd one from another wall
          St(b, () => {
            const rows = few(b, 6, 4, 3),
              rh = H / rows;
            for (let r = 0; r < rows; r++) {
              const n = Math.round(h * few(b, 2.1, 1.3, 0.8)),
                w = (2 * h) / n;
              for (let k = -(r % 2); k < n; k++) {
                const u0 = Math.max(-h, -h + (k + (r % 2) / 2) * w),
                  u1 = Math.min(h, u0 === -h && r % 2 ? -h + w / 2 : -h + (k + 1 + (r % 2) / 2) * w);
                if (u1 - u0 < 0.08) continue;
                const q = Math.abs(Math.sin(r * 12.9 + k * 78.2 + i * 37.7) * 43758.5) % 1;
                b.box(
                  u1 - u0 - 0.05,
                  rh - 0.05,
                  0.1,
                  q < 0.08
                    ? '#4f8f88'
                    : q < 0.16
                      ? '#b8603c'
                      : ['#cbb088', '#bfa27a', '#d6bd94'][Math.floor(q * 9) % 3],
                  (u0 + u1) / 2,
                  (r + 0.5) * rh,
                  -0.03 + 0.012 * q,
                  [0, 0, 0],
                  { vary: 0.07 }
                );
              }
            }
          });
          if (few(b, 1, 0, 0) && i) drips(b, -h, h, H, 0.8, 4, '#6d5740', 0.03);
        });
      face(b, 0, 0, hz, () => {
        roller(b, 0.1, 0, 2, 2.05, '#c98a4c', 0.42);
        W(b, () => b.box(2.1, 0.12, 0.08, '#4f8fb5', 0.1, 0.92, 0.09, [0, 0, 0.02]));
        on(b, [0, 2.62, 0.02], [0, 0, 0.02], () =>
          sign(b, 'GSY', 0, 0, 2.3, 0.86, ['#f4e4c0', '#ead6ac'], '#c8442c', { r: 0.07, back: [0.105, '#3a241c'] })
        );
      });
    });
    yield;
    drum(b, 0.3, 0.9, mx - 0.3, 0, hz - 0.15, '#a84a4d');
    drum(b, 0.3, 0.9, mx + 0.4, 0, hz - 0.2, '#4f8f9c');
    pitch(b, X0 - 0.3, X1 + 0.3, 3.15, -hz - 0.35, 4.0, hz + 0.35, ['#8d8474', '#a08f78', '#7a6f64', '#b0603c'], {
      mt: MT.METAL,
      sheet: 0.8,
      pitch: few(b, 0.17, 0.27),
      deep: 0.05
    });
    yield;
    on(b, [mx, 0, 0], 0, () => {
      for (const q of [-1, 1])
        St(b, () => raw(b, [q * hx, H - 0.02, -hz, q * hx, H - 0.02, hz, q * hx, 3.95, hz], '#b0946c'));
      W(b, () => {
        for (let k = 0; k < 7; k++)
          b.box(0.47, 0.84, 0.06, OLDWOOD[k % 3], -hx + 0.25 + k * 0.485, H + 0.4, hz - 0.03, [0, 0, 0], {
            vary: 0.08
          });
      });
      // a hatch, a brick on it, and a cockerel cut out of a sheet
      on(b, [0.3, 3.7, 0.5], [-Math.atan2(0.85, 5.7), 0, 0], () =>
        on(b, [0, 0.06, 0], [-Math.PI / 2, 0, 0], () => mend(b, 0, 0, 1.2, 1.0, '#c98a3c', 0))
      );
      on(b, [-1.25, 3.98, hz - 0.2], [0, 0.5, 0], () => {
        M(b, () => {
          b.beam([0, 0, 0], [0, 0.85, 0], 0.025, '#5b4338');
          b.beam([-0.42, 0.55, 0], [0.42, 0.55, 0], 0.014, '#5b4338', { seg: 5 });
          plate(
            b,
            [
              [-0.1, 0.82],
              [0.16, 0.8],
              [0.34, 0.98],
              [0.36, 1.2],
              [0.46, 1.26],
              [0.36, 1.33],
              [0.3, 1.45],
              [0.2, 1.38],
              [0.14, 1.2],
              [0, 1.06],
              [-0.16, 1.1],
              [-0.26, 1.36],
              [-0.46, 1.3],
              [-0.5, 1.04],
              [-0.3, 0.88]
            ],
            -0.012,
            0.012,
            '#c8442c'
          );
        });
      });
    });
    yield;
    on(b, [0, 0, 0], Math.PI / 2, () =>
      pitch(b, -hz - 0.2, hz + 0.2, 2.15, 3.35, 3.0, X1, ['#d9984f', '#c8803f', '#e5ac60', '#4f8f88'], {
        mt: MT.METAL,
        sheet: 0.7,
        pitch: few(b, 0.17, 0.24),
        deep: 0.05,
        ragged: 0.25
      })
    );
    for (const z of [-hz, hz]) pole(b, 3.05, z, 0, 2.24, 0.12, '#7a5038', 0.08);
    limb(
      b,
      [
        [3.05, 2.2, -hz - 0.25],
        [3.08, 2.15, 0],
        [3.05, 2.2, hz + 0.25]
      ],
      0.085,
      '#8a5c40',
      { n: few(b, 9, 6, 5), m: few(b, 5, 2, 1), cut: 1 }
    );
    if (!b.far) for (const z of [-hz, hz]) bind(b, 3.05, 2.17, z, 0.13, 3);
    yield;
    // the bench
    W(b, () => {
      for (let i = 0; i < 3; i++)
        b.box(0.3, 0.1, 3.05 + 0.1 * (i % 2), PLANK[i], 0.8 + i * 0.31, 0.91, -0.4, [0, 0, 0], { vary: 0.08 });
      for (const z of [-1.8, 1]) for (const x of [0.75, 1.45]) b.box(0.13, 0.88, 0.13, '#7c4a38', x, 0.43, z);
      for (let i = 0; i < 3; i++)
        b.box(0.25, 0.05, 2.9, '#8a5c40', 0.83 + i * 0.27, 0.34, -0.4, [0, 0, 0], { vary: 0.08 });
    });
    M(b, () => {
      // a vice, a wrench, and a wheel that does not go round yet
      b.box(0.34, 0.14, 0.2, '#3f7f9c', 1.1, 1.05, -1.3);
      b.box(0.12, 0.26, 0.16, '#3f7f9c', 1.2, 1.17, -1.3);
      b.beam([1.28, 1.1, -1.3], [1.5, 1.1, -1.3], 0.02, '#b0a798');
      b.beam([1.5, 1.0, -1.3], [1.5, 1.22, -1.3], 0.014, '#b0a798');
      on(b, [1.1, 0.985, 0.35], [-Math.PI / 2, 0, 0.5], () =>
        plate(
          b,
          [
            [-0.3, -0.03],
            [0.18, -0.035],
            [0.24, -0.1],
            [0.36, -0.08],
            [0.3, 0],
            [0.36, 0.08],
            [0.24, 0.1],
            [0.18, 0.035],
            [-0.3, 0.03],
            [-0.36, 0]
          ],
          0,
          0.025,
          '#b8b0a2'
        )
      );
      b.add(
        new THREE.TorusGeometry(0.2, 0.03, 5, few(b, 18, 10, 8)),
        '#c8503a',
        [1.1, 0.99, -0.45],
        [Math.PI / 2, 0, 0]
      );
      for (let k = 0; k < 3; k++)
        b.beam(
          [1.1 + 0.19 * Math.cos(k * 1.05), 0.99, -0.45 + 0.19 * Math.sin(k * 1.05)],
          [1.1 - 0.19 * Math.cos(k * 1.05), 0.99, -0.45 - 0.19 * Math.sin(k * 1.05)],
          0.01,
          '#b0a798',
          { seg: 4 }
        );
    });
    yield;
    // every tool has a painted shadow, so that you can see which are missing
    on(b, [X1 + 0.03, 1.62, -0.5], Math.PI / 2, () => {
      W(b, () => {
        for (let k = 0; k < 3; k++)
          b.box(2.5, 0.3, 0.05, ['#c8a06a', '#b88c56', '#d2ac78'][k], 0.02 * k, -0.31 + k * 0.31, 0, [0, 0, 0], {
            vary: 0.07
          });
      });
      const ham = [
          [-0.03, -0.3],
          [0.03, -0.3],
          [0.03, 0.16],
          [0.15, 0.16],
          [0.17, 0.27],
          [-0.1, 0.29],
          [-0.18, 0.18],
          [-0.03, 0.16]
        ],
        saw = [
          [-0.34, -0.1],
          [0.2, -0.02],
          [0.24, -0.14],
          [0.4, -0.1],
          [0.38, 0.12],
          [0.22, 0.12],
          [-0.34, 0.0]
        ],
        axe = [
          [-0.03, -0.34],
          [0.04, -0.34],
          [0.03, 0.14],
          [0.2, 0.06],
          [0.22, 0.32],
          [0.03, 0.26],
          [-0.03, 0.28]
        ];
      for (const [x, y, p, c, here] of [
        [-0.95, 0, ham, '#c8503a', 1],
        [-0.25, 0.08, saw, '#c9c0b0', 1],
        [0.42, 0, axe, '#4a3a30', 0],
        [0.95, 0, ham, '#e0b04a', 1]
      ])
        on(b, [x, y, 0.028], [0, 0, 0], () =>
          here
            ? made(b, p === saw ? MT.METAL : MT.PAINT, () => plate(b, p, 0.006, 0.05, c))
            : P(b, () => plate(b, p, 0, 0.006, c))
        );
    });
    limb(
      b,
      [
        [0.62, 0, 2.2],
        [0.58, 0.8, 2.34],
        [0.56, 1.5, 2.45]
      ],
      0.028,
      '#a87a50',
      { n: few(b, 7, 5, 4), m: few(b, 4, 1, 1) }
    );
    M(b, () =>
      on(b, [0.63, 0.02, 2.22], [-0.12, 0.3, 0], () =>
        plate(
          b,
          [
            [-0.12, 0],
            [0.12, 0],
            [0.14, 0.3],
            [0.05, 0.36],
            [-0.05, 0.36],
            [-0.14, 0.3]
          ],
          -0.015,
          0.015,
          '#a39a8e'
        )
      )
    );
    tyre4(b, 0.72, 0.5, -2.2, [0, Math.PI / 2, 0.1], 0.48, 0.24, '#f0e2c2');
    pail(b, 1.1, 0.37, 0.5, 0.9);
    chest(b, 0.42, 1.1, 0.37, -1.2, 0.2, 2);
    yield;
    // a seat off a tractor
    on(b, [2.15, 0, -0.5], 0.4, () => {
      P(b, () =>
        hull(
          b,
          (u, v) => {
            const a = u * TAU,
              r = 0.27 * v;
            return [
              Math.cos(a) * r,
              0.74 + 0.05 * v ** 3 + (Math.sin(a) < 0 ? 0.1 * v ** 2 * -Math.sin(a) : 0),
              Math.sin(a) * r * 0.9
            ];
          },
          few(b, 18, 10, 7),
          few(b, 4, 2, 1),
          '#c8442c',
          { flip: 0 }
        )
      );
      W(b, () => b.cyl(0.2, 0.18, 0.05, '#8a5838', 0, 0.71, 0, [0, 0, 0], { seg: 14 }));
      for (let i = 0; i < 3; i++) {
        const a = (i * TAU) / 3;
        limb(
          b,
          [
            [Math.cos(a) * 0.12, 0.72, Math.sin(a) * 0.12],
            [Math.cos(a) * 0.2, 0.36, Math.sin(a) * 0.2],
            [Math.cos(a) * 0.26, 0, Math.sin(a) * 0.26]
          ],
          0.032,
          '#8a5c40',
          { n: few(b, 7, 5, 4), m: few(b, 3, 1, 1) }
        );
      }
    });
    N(b, () => b.beam([1.6, 2.6, -0.3], [1.6, 2.2, -0.3], 0.01, '#2f2a26', { seg: 4 }));
    stormLamp(b, 1.6, 1.85, -0.3, 0.85, 1.7);
    ivy(b, X0, 3.2, 0.9, 1.6, 2.3, 'z', { out: -1 });
    b.solid(hx * 2, 3.9, hz * 2, mx);
    b.solid(0.9, 0.96, 3, 1.1, -1, -0.4);
    for (const z of [-hz, hz]) b.post(0.13, 2.2, 3.05, z);
    b.post(0.26, 0.78, 2.15, -0.5);
    grass(b, 2.9, 2.55, 8);
  },
  // ---- whoever lives here listens
  'radio-hut': function* (b) {
    const hx = 1.7,
      hz = 1.6,
      wood = [
        ['#b8804c', '#a87040', '#c68f58'],
        ['#4f8f88', '#5b9c94', '#468078'],
        ['#a87040', '#8f6a44', '#b8804c'],
        ['#c8603a', '#b85432', '#d06c44']
      ];
    for (const [i, [a, x, z, h]] of sides4(hx, hz).entries())
      face(b, a, x, z, () => {
        W(b, () => {
          const n = few(b, 10, 7, 5);
          for (let k = 0; k < n; k++) {
            const X = -h + ((k + 0.5) * 2 * h) / n,
              T = (i === 1 ? 2.64 + 0.24 * (X / h) : i === 3 ? 2.64 - 0.24 * (X / h) : i ? 2.86 : 2.4) - 0.02;
            b.box(((2 * h) / n) * 0.95, T, 0.07, wood[i][k % 3], X, T / 2, 0.015 * (k % 2), [0, 0, 0], { vary: 0.09 });
          }
        });
        if (i === 1) on(b, [0, 0, 0.05], 0, () => window4(b, 0, 1.5, 1.1, 0.8, '#f0dcb4', 0.9, { curtain: '#c8503a' }));
        if (i === 2) mend(b, 0.3, 1.2, 1.1, 0.9, '#a39a8b', 0.05, 0.05);
        if (i === 3) mend(b, -0.5, 0.8, 0.9, 0.7, '#4f78b8', 0.05, -0.06);
      });
    yield;
    face(b, 0, 0, hz + 0.05, () => {
      // the door, with a hole in it like on a ship
      W(b, () => {
        for (let i = 0; i < 4; i++)
          b.box(
            0.22,
            1.9,
            0.06,
            ['#3f8f88', '#4a9c92', '#38827c'][i % 3],
            0.64 + (i - 1.5) * 0.225,
            0.98,
            0.03,
            [0, 0, 0],
            { vary: 0.07 }
          );
        for (const s of [-1, 1]) b.box(0.12, 2.06, 0.1, '#f0dcb4', 0.64 + s * 0.52, 1.02, 0.03, [0, 0, 0.012 * s]);
        b.box(1.24, 0.13, 0.12, '#f0dcb4', 0.64, 2.06, 0.03, [0, 0, 0.02]);
        b.box(1.2, 0.12, 0.44, '#8a5838', 0.64, 0.05, 0.25);
      });
      GL(b, () => b.cyl(0.2, 0.2, 0.02, '#ffc872', 0.64, 1.5, 0.065, [Math.PI / 2, 0, 0], { seg: 16, glow: 1 }));
      M(b, () => {
        b.add(new THREE.TorusGeometry(0.21, 0.035, few(b, 7, 5, 4), few(b, 20, 11, 8)), '#c8923c', [0.64, 1.5, 0.08]);
        b.blob(0.04, '#c8923c', 0.98, 0.98, 0.1, [1, 1, 1], { rough: 0, plain: 1, d: few(b, 2, 1) });
      });
      // the radio is the front of the house: a dial, two knobs, a cloth for the sound to come through
      on(b, [-0.72, 1.28, 0.02], [0, 0, 0.015], () => {
        W(b, () => {
          b.box(1.46, 1.5, 0.1, '#7a3f26', 0, 0, 0.02);
          b.box(1.56, 0.12, 0.3, '#8f5030', 0, 0.78, 0.1);
          b.box(1.56, 0.1, 0.34, '#8f5030', 0, -0.77, 0.12);
          for (const s of [-1, 1]) b.box(0.1, 1.5, 0.18, '#8f5030', s * 0.72, 0, 0.07);
        });
        C(b, () => slab(b, -0.6, 0.6, -0.62, -0.02, 0.07, 0.09, '#d9b878'));
        W(b, () => {
          for (let k = 0; k < 5; k++) b.box(0.05, 0.62, 0.05, '#8f5030', -0.48 + k * 0.24, -0.32, 0.1, [0, 0, 0]);
        });
        made(b, 1.1, () =>
          b.cyl(0.33, 0.33, 0.03, '#ffe2a0', 0, 0.36, 0.085, [Math.PI / 2, 0, 0], { seg: 24, glow: 0.9, vary: 0 })
        );
        M(b, () =>
          b.add(new THREE.TorusGeometry(0.34, 0.03, few(b, 7, 5, 4), few(b, 26, 14, 9)), '#c8923c', [0, 0.36, 0.1])
        );
        N(b, () => {
          for (let k = 0; k < few(b, 11, 7, 5); k++) {
            const a = Math.PI * (0.05 + (0.9 * k) / (few(b, 11, 7, 5) - 1));
            b.box(k % 2 ? 0.05 : 0.09, 0.016, 0.01, '#5a3020', Math.cos(a) * 0.25, 0.3 + Math.sin(a) * 0.25, 0.103, [
              0,
              0,
              a
            ]);
          }
          lick(
            b,
            [
              [0, 0.3],
              [0.1, 0.42],
              [0.19, 0.53]
            ],
            0.06,
            '#c8342c',
            (X, Y) => [X, Y, 0.108],
            0
          );
        });
        P(b, () => {
          for (const s of [-1, 1]) {
            b.cyl(0.085, 0.1, 0.09, '#f0dcb4', s * 0.52, 0.22, 0.12, [Math.PI / 2, 0, 0], { seg: 12 });
            b.box(0.02, 0.09, 0.02, '#5a3020', s * 0.52, 0.24, 0.172, [0, 0, s * 0.5]);
          }
        });
      });
    });
    yield;
    pitch(b, -2, 2, 2.4, 1.95, 3, -1.9, ['#8f8279', '#b0603c', '#a39a8e'], {
      mt: MT.METAL,
      sheet: 0.8,
      pitch: few(b, 0.17, 0.27),
      deep: 0.045,
      ragged: 0.1
    });
    W(b, () => {
      for (const s of [-1, 1]) b.beam([s * 1.72, 2.36, 1.8], [s * 1.72, 2.94, -1.8], 0.06, '#7a5038');
    });
    face(b, 0, -0.1, 1.72, () =>
      on(b, [0, 2.62, 0], [0.05, 0, -0.02], () => {
        W(b, () => {
          for (const x of [-0.8, 0.8]) b.box(0.07, 0.6, 0.07, '#7a5038', x, -0.12, -0.03);
        });
        sign(b, 'ON AIR', 0, 0.12, 2.1, 0.56, ['#3a241c'], '#ff8a5a', { n: 1, r: 0.045, glow: 1.1 });
      })
    );
    yield;
    // an aerial out of coat hangers, forks and the spokes of an umbrella
    limb(
      b,
      [
        [0.9, 2.66, -0.6],
        [0.95, 4.1, -0.62],
        [0.9, 5.6, -0.6]
      ],
      v => 0.055 - 0.02 * v,
      '#8a6a4c',
      { n: few(b, 8, 5, 4), m: few(b, 6, 2, 1) }
    );
    M(b, () => {
      for (const [y, L, a] of [
        [5.35, 0.95, 0.1],
        [4.95, 0.75, -0.06],
        [4.6, 0.55, 0.12]
      ])
        on(b, [0.9, y, -0.6], [0, 0.3, a], () => {
          b.beam([-L, 0, 0], [L, 0, 0], 0.018, '#c9c0b0', { seg: 5 });
          for (const s of [-1, 1]) {
            // a fork at each end
            for (let k = -1; k < 2; k++)
              b.beam([s * L, 0, 0], [s * (L + 0.2), 0.03, k * 0.05], 0.009, '#d8d0c0', { seg: 4 });
            b.beam([s * L * 0.5, 0, -0.3], [s * L * 0.5, 0, 0.3], 0.011, '#c9c0b0', { seg: 4 });
          }
        });
      // a wok that looks at the sky, on a broken chair leg
      b.beam([-1.0, 2.66, -0.5], [-1.0, 3.3, -0.4], 0.045, '#6b4a38');
      on(b, [-1.0, 3.42, -0.3], [0.95, -0.35, 0], () => {
        const n = few(b, 22, 12, 9);
        const f = k => (u, v) => [
          Math.cos(u * TAU) * 0.62 * v * k,
          0.26 * v * v + (k < 1 ? 0.015 : 0),
          Math.sin(u * TAU) * 0.62 * v * k
        ];
        hull(b, f(1), n, few(b, 4, 2, 2), '#5b5148', { flip: 0 });
        hull(b, f(0.985), n, few(b, 4, 2, 2), (u, v) => (Math.floor(u * n) % 3 ? '#b8b0a2' : '#a39a8e'), { flip: 1 });
        for (let k = 0; k < 3; k++)
          b.beam([0.55 * Math.cos(k * 2.1), 0.24, 0.55 * Math.sin(k * 2.1)], [0, 0.62, 0], 0.014, '#8d867c', {
            seg: 4
          });
        b.cyl(0.07, 0.05, 0.12, '#c8503a', 0, 0.62, 0);
      });
    });
    rope(b, [0.9, 5.3, -0.6], [-1.0, 3.2, -0.4], 0.25, 0.014, '#3a302a', few(b, 6, 3));
    rope(b, [0.9, 4.6, -0.6], [1.68, 2.3, 0.9], 0.15, 0.014, '#c8442c', few(b, 6, 3));
    ivy(b, hx, 2.4, 0.9, 1.0, 1.5, 'z', { out: 1 });
    b.solid(3.5, 2.75, 3.3);
    grass(b, hx, hz, 8, 0.55);
  },
  // ---- it was going to be fast
  'truck-flames-b': b => {
    const red = '#a8402f',
      L = 2.6,
      w0 = 1.04,
      side = x => w0 * (1 - 0.11 * Math.min(1, Math.abs(x) / L) ** 5);
    car(b, {
      L,
      W: w0,
      col: red,
      two: '#b04a36',
      roof: '#f0e2c2',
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
      rust: few(b, 5, 3, 0),
      round: 1,
      grille: 1.1,
      rim: '#f0c04a',
      wheels: [1, 1, 1, 1],
      seams: [-0.25, 0.9],
      grips: [-0.05],
      chrome: '#c9c0b0',
      rustC: ['#c9b8a4', RUST[0], '#b9a590'],
      tail: [
        [-2.5, 0.64],
        [-2.58, 0.64],
        [-2.6, 0.6],
        [-2.52, 0.44]
      ],
      scuttle: [],
      more: ({ W: w, hood }) => {
        const arch = (cx, n) =>
          Array.from({ length: n }, (_, i) => {
            const a = Math.PI - (i / (n - 1)) * Math.PI;
            return [cx + Math.cos(a) * 0.55, Math.max(0.62, 0.44 + Math.sin(a) * 0.55)];
          });
        P(b, () => {
          for (const q of [-1, 1]) {
            plate(
              b,
              [[-2.58, 0.62], ...arch(-1.65, few(b, 11, 7, 5)), [-0.32, 0.62], [-0.32, 1.2], [-2.58, 1.2]],
              q > 0 ? w - 0.1 : -w,
              q > 0 ? w : -w + 0.1,
              red
            );
            // wings that were hammered out of two barrels
            for (const x of [-1.65, 1.68])
              hull(
                b,
                (u, v) => {
                  const a = Math.PI * (1.0 - u),
                    r = [0.5, 0.6, 0.58, 0.5][Math.round(v * 3)],
                    z = [0.1, 0.11, 0.03, -0.05][Math.round(v * 3)];
                  return [x + Math.cos(a) * r * 1.04, 0.44 + Math.sin(a) * r, q * (w - 0.02 + z)];
                },
                few(b, 14, 7, 5),
                3,
                '#8a3226',
                { open: 1, flip: q < 0, vary: 0.05 }
              );
            b.box(1.1, 0.06, 0.26, '#57504a', 0.1, 0.42, q * 1.1);
            b.box(2.3, 0.06, 0.16, '#c45a44', -1.45, 1.21, q * (w - 0.05));
          }
          slab(b, -2.6, -2.5, 0.64, 1.2, -w, w, red);
          slab(b, -0.42, -0.32, 0.62, 1.2, -w, w, red);
        });
        W(b, () => {
          for (let i = 0; i < 8; i++) b.box(2.05, 0.04, 0.24, pick(b, OLDWOOD), -1.46, 0.66, (i / 7 - 0.5) * 1.7);
        });
        // fire from the nose along the doors, three colours deep, and over the bonnet
        P(b, () => {
          const F = [
            [
              [
                [1.42, 0.98],
                [0.8, 1.06],
                [0.2, 0.98],
                [-0.5, 1.08]
              ],
              0.2
            ],
            [
              [
                [1.3, 0.74],
                [0.9, 0.66],
                [0.45, 0.6],
                [-0.05, 0.52]
              ],
              0.24
            ]
          ];
          for (const q of [-1, 1]) {
            const on2 = z => (X, Y) => [X, Y, q * (side(X) + z)];
            for (const [p, k] of F) {
              lick(b, p, k, '#e8641e', on2(0.012), q < 0);
              lick(
                b,
                p.map(([x, y], i) => [x - 0.03 * i + (i ? 0.12 * i : 0), y]),
                k * 0.62,
                '#f6a92c',
                on2(0.018),
                q < 0
              );
              lick(
                b,
                p.map(([x, y], i) => [x + 0.22 * i, y + 0.004]),
                k * 0.3,
                '#ffe28a',
                on2(0.024),
                q < 0
              );
            }
          }
          for (const s of [-1, 0, 1]) {
            const top = z => (X, Y) => [X, hood + z + 0.012 + 0.065 * Math.max(0, (2.46 - X) / 1.46), -Y],
              y = s * 0.5,
              p = s
                ? [
                    [2.42, y],
                    [2.0, y + 0.12 * s],
                    [1.55, y - 0.06 * s],
                    [1.12, y + 0.14 * s]
                  ]
                : [
                    [2.42, 0],
                    [1.9, 0.08],
                    [1.4, -0.08],
                    [1.04, 0.04]
                  ];
            lick(b, p, 0.46, '#e8641e', top(0.014), 0);
            lick(
              b,
              p.map(([x, v], i) => [x + 0.1 * i - 0.02, v]),
              0.3,
              '#f6a92c',
              top(0.019),
              0
            );
            lick(
              b,
              p.map(([x, v], i) => [x + 0.2 * i - 0.04, v]),
              0.15,
              '#ffe28a',
              top(0.024),
              0
            );
          }
        });
        for (const q of [-1, 1])
          on(b, [-1.86, 1.24, q * (w - 0.03)], q > 0 ? 0 : Math.PI, () => {
            W(b, () => {
              for (const x of [-0.66, 0.66]) b.box(0.08, 0.6, 0.06, '#6f4a34', x, 0.2, -0.04);
            });
            sign(b, 'LATE', 0, 0.28, 1.42, 0.5, ['#2e2420', '#382c26'], '#fff0cc', { r: 0.045 });
          });
        // and this is why: a clock off a station, strapped up behind the cab
        on(b, [-0.86, 1.6, 0.3], [-0.08, 0.35, 0.1], () => {
          M(b, () => {
            b.cyl(0.52, 0.52, 0.14, '#3a302a', 0, 0, 0, [Math.PI / 2, 0, 0], { seg: 26 });
            b.cyl(0.05, 0.05, 0.16, '#3a302a', -0.2, 0.58, 0, [0, 0, 0.3]);
            b.cyl(0.05, 0.05, 0.16, '#3a302a', 0.2, 0.58, 0, [0, 0, -0.3]);
            for (const s of [-1, 1])
              b.blob(0.13, '#c8923c', s * 0.3, 0.62, 0, [1, 0.8, 1], { rough: 0, plain: 1, d: few(b, 3, 2, 1) });
          });
          for (const s of [1, -1])
            on(b, [0, 0, 0.072 * s], s > 0 ? 0 : Math.PI, () => {
              P(b, () => b.cyl(0.45, 0.45, 0.01, '#fff6e0', 0, 0, 0, [Math.PI / 2, 0, 0], { seg: 26 }));
              N(b, () => {
                for (let k = 0; k < 12; k++)
                  b.box(
                    0.03,
                    k % 3 ? 0.06 : 0.12,
                    0.008,
                    '#2a211c',
                    Math.sin((k * TAU) / 12) * 0.37,
                    Math.cos((k * TAU) / 12) * 0.37,
                    0.008,
                    [0, 0, (-k * TAU) / 12]
                  );
                b.beam([0, -0.05, 0.012], [0.14, 0.2, 0.012], 0.025, '#2a211c', { flat: 1 });
                b.beam([0.03, -0.04, 0.016], [-0.26, 0.24, 0.016], 0.018, '#c8342c', { flat: 1 });
              });
            });
        });
        // two exhausts that used to be drainpipe
        M(b, () => {
          for (const q of [-1])
            b.tube(
              [
                [-0.5, 0.5, q * 0.86],
                [-0.52, 1.2, q * 0.9],
                [-0.56, 1.9, q * 0.9],
                [-0.7, 2.1, q * 0.92]
              ],
              0.07,
              0.075,
              '#a39a8e',
              { per: 2 }
            );
        });
      }
    });
    tyre4(b, -1.9, 0.72 + 0.1, 0.35, [Math.PI / 2, 0, 0], 0.42, 0.24);
    tyre4(b, -1.84, 1.05, 0.3, [Math.PI / 2 + 0.05, 0, 0.5], 0.42, 0.24, '#f0e2c2');
    chest(b, 0.5, -1.75, 0.68, -0.55, 0.25, 0);
    weeds(b, 2.4, 1.05, 5);
  },
  // ---- the house that is a fox
  'fort-fox-house': function* (b) {
    const hx = 3,
      hz = 2.7,
      H = 2.7,
      T = 5.1,
      O = ['#d0662e', '#dd7638', '#c25a26', '#d66e30'],
      dark = '#3a241c';
    for (const [i, [a, x, z, h]] of sides4(hx, hz).entries())
      if (i)
        face(b, a, x, z, () => {
          W(b, () => {
            const n = Math.round(h * few(b, 3.6, 2.4, 1.6));
            for (let k = 0; k < n; k++) {
              const X = -h + ((k + 0.5) * 2 * h) / n,
                top = i === 2 ? H + (T - H) * (1 - Math.abs(X) / h) * 0.97 : H,
                c = (k * 7 + i) % 11 === 3 ? '#8a5c40' : O[(k * 3 + i) % 4];
              b.box(((2 * h) / n) * 0.96, top, 0.07, c, X, top / 2, 0.012 * (k % 2), [0, 0, 0], { vary: 0.08 });
            }
          });
          if (i !== 2)
            for (const q of [-1, 1]) {
              on(b, [0, 0, 0.05], 0, () =>
                window4(b, q * 1.15, 1.6, 0.8, 0.8, '#4b2b1e', 0.9, { curtain: q > 0 ? '#3f8f88' : '#f0c04a' })
              );
              W(b, () => b.box(1.05, 0.08, 0.2, '#8a5c40', q * 1.15, 1.08, 0.12, [0, 0, 0.015 * q]));
            }
          else mend(b, 1.1, 1.4, 1.2, 1.0, '#a39a8b', 0.05, 0.05);
        });
    yield;
    // the front is a face: cheeks of pale boards that end in points like fur, eyes with light behind
    face(b, 0, 0, hz, () => {
      W(b, () => {
        const n = few(b, 23, 17, 13);
        for (let i = 0; i < n; i++) {
          const x = -hx + ((i + 0.5) * hx * 2) / n,
            w = (hx * 2) / n - 0.01,
            top = H + (T - H) * (1 - Math.abs(x) / hx),
            dr = Math.abs(x) < 0.62 ? 2.15 : 0,
            white = Math.min(top - 0.3, Math.abs(x) * 0.95 + 0.3 + 0.1 * (i % 2));
          if (top > dr)
            b.box(w, top - dr, 0.08, O[(i * 3) % 4], x, (top + dr) / 2, 0.01 * (i % 2), [0, 0, 0], { vary: 0.07 });
          if (white > dr + 0.1)
            plate(
              b,
              [
                [x - w / 2, dr],
                [x + w / 2, dr],
                [x + w / 2, white - 0.1],
                [x, white + 0.16],
                [x - w / 2, white - 0.1]
              ],
              0.05,
              0.085,
              ['#f6e8cc', '#ecdcb8', '#fbf0d8'][i % 3],
              { vary: 0.05 }
            );
        }
      });
      // each eye was a bicycle wheel
      for (const s of [-1, 1])
        on(b, [s * 1.42, 2.62, 0.09], [0, 0, s * 0.24], () => {
          const E = (r, n) => ell(0, 0, r * 1.16, r * 0.84, n);
          P(b, () => plate(b, E(0.64, few(b, 24, 14, 10)), 0, 0.03, dark));
          GL(b, () => plate(b, E(0.5, few(b, 24, 14, 10)), 0.03, 0.05, '#ffc860', { glow: 1.2, vary: 0 }));
          M(b, () => {
            if (few(b, 1, 0, 0))
              for (let k = 0; k < 10; k++)
                b.beam(
                  [Math.cos(k * 0.628) * 0.14, Math.sin(k * 0.628) * 0.12, 0.055],
                  [Math.cos(k * 0.628) * 0.58, Math.sin(k * 0.628) * 0.42, 0.055],
                  0.007,
                  '#a8782c',
                  { seg: 3 }
                );
            b.add(
              new THREE.TorusGeometry(0.54, 0.04, few(b, 6, 4, 4), few(b, 26, 14, 10)),
              '#8d867c',
              [0, 0, 0.05],
              [0, 0, 0],
              [1.16, 0.84, 1]
            );
          });
          N(b, () =>
            plate(
              b,
              [
                [0, -0.36],
                [0.09, -0.16],
                [0.11, 0],
                [0.09, 0.16],
                [0, 0.36],
                [-0.09, 0.16],
                [-0.11, 0],
                [-0.09, -0.16]
              ],
              0.055,
              0.09,
              '#1f1512'
            )
          );
          // a board for an eyebrow
          W(b, () => b.box(1.25, 0.16, 0.1, '#8a3f1e', -s * 0.06, 0.58, 0.08, [0, 0, -s * 0.1], { vary: 0.08 }));
        });
      // the nose: a bowling ball would have been too heavy, so it is the seat of a tractor, painted
      P(b, () =>
        hull(
          b,
          (u, v) => {
            const a = u * TAU,
              k = Math.sin(v * Math.PI * 0.5);
            return [
              Math.cos(a) * 0.42 * k * (1 + 0.16 * Math.sin(a)),
              2.58 + Math.sin(a) * 0.27 * k - (Math.sin(a) < 0 ? 0.08 * k * (1 - Math.abs(Math.cos(a))) : 0),
              0.06 + 0.36 * Math.cos(v * Math.PI * 0.5)
            ];
          },
          few(b, 20, 11, 8),
          few(b, 6, 4, 2),
          '#2b1a14',
          { flip: 1, vary: 0.03 }
        )
      );
      P(b, () =>
        lick(
          b,
          [
            [-0.2, 2.68],
            [-0.08, 2.74],
            [0.05, 2.73]
          ],
          0.07,
          '#8a6a5c',
          (X, Y) => [X, Y, 0.37],
          1
        )
      );
      W(b, () => {
        for (const s of [-1, 1]) b.box(0.13, 2.15, 0.2, dark, s * 0.68, 1.08, 0.04, [0, 0, 0.008 * s]);
        b.box(1.52, 0.15, 0.24, dark, 0, 2.22, 0.05, [0, 0, 0.012]);
      });
      // whiskers from a broken broom
      for (const s of [-1, 1])
        for (const k of [-1, 0, 1])
          limb(
            b,
            [
              [s * 0.78, 1.95 + k * 0.1, 0.09],
              [s * 1.5, 1.86 + k * 0.26, 0.3],
              [s * 2.3, 1.78 + k * 0.42, 0.26]
            ],
            v => 0.035 * (1 - 0.6 * v),
            '#f4e6c8',
            { n: few(b, 6, 4, 3), m: few(b, 5, 2, 1), mt: MT.WOOD }
          );
    });
    yield;
    // the roof: shingles from crates, each row over the last
    for (const s of [-1, 1]) {
      const Lr = Math.hypot(hx + 0.35, T + 0.05 - H + 0.25),
        rows = few(b, 8, 5, 4),
        cols = few(b, 11, 7, 5);
      on(b, [0, 0, 0], Math.PI / 2, () =>
        on(b, [0, H - 0.25, s * (hx + 0.35)], [Math.atan2(-s * (hx + 0.35), T + 0.3 - H), 0, 0], () => {
          W(b, () => {
            slab(b, -hz - 0.3, hz + 0.4, 0, Lr, s > 0 ? -0.1 : 0.02, s > 0 ? -0.02 : 0.1, '#5a2a1c');
            for (let r = 0; r < rows; r++)
              for (let k = 0; k < cols; k++) {
                const w = (hz * 2 + 0.8) / cols,
                  X = -hz - 0.35 + (k + 0.5 + (r % 2 ? 0.22 : -0.22)) * w,
                  q = Math.abs(Math.sin(r * 9.1 + k * 5.3 + s) * 91.7) % 1;
                if (q < 0.03) continue;
                b.box(
                  w * 0.93,
                  (Lr / rows) * 1.22,
                  0.05,
                  q > 0.94 ? '#4f8f88' : ['#9a4426', '#8a3a20', '#a85030'][Math.floor(q * 17) % 3],
                  X,
                  ((r + 0.5) * Lr) / rows,
                  s * (0.025 + 0.0),
                  [-s * 0.07, 0, 0.03 * (q - 0.5)],
                  { vary: 0.08 }
                );
              }
          });
        })
      );
      yield;
    }
    W(b, () => {
      for (let k = 0; k < 4; k++)
        b.box(
          0.34,
          0.1,
          1.55,
          ['#5a2a1c', '#6b3420'][k % 2],
          0,
          T + 0.12,
          -hz + 0.35 + k * 1.52,
          [0, 0.03 * (k % 2), 0],
          { vary: 0.08 }
        );
    });
    // ears: doors of a wardrobe, sawn to points and let into the roof
    for (const s of [-1, 1])
      on(b, [s * 1.62, 3.3, hz - 0.2], [-0.06, 0, -s * 0.12], () => {
        W(b, () => {
          const E = k => [
            [-0.78 * k, 0],
            [0.78 * k, 0],
            [0.62 * k, 0.9 * k],
            [s * 0.3 * k, 2.45 * k],
            [-0.6 * k, 0.95 * k]
          ];
          plate(b, E(1), -0.16, 0.1, '#d0662e', { bevel: 0.03 });
          on(b, [s * 0.03, 0.42, 0.1], 0, () => plate(b, E(0.62), 0, 0.03, '#3a241c'));
          on(b, [s * 0.04, 0.5, 0.13], 0, () => plate(b, E(0.42), 0, 0.02, '#e5967a'));
          for (const y of [0.45, 1.15])
            b.box(1.35 - y * 0.34, 0.11, 0.07, '#8a3f1e', s * 0.1 * y, y, -0.19, [0, 0, 0.03], { vary: 0.06 });
        });
      });
    yield;
    // the tail comes round the side: scales of old shingle on a bent trunk, white where it was dipped in paint
    {
      const rows = few(b, 13, 8, 6);
      limb(
        b,
        [
          [hx + 0.1, 0.45, -hz + 0.35],
          [hx + 0.95, 0.5, -hz + 1.1],
          [hx + 1.05, 0.85, -hz + 2.2],
          [hx + 0.75, 1.45, -hz + 2.95],
          [hx + 0.55, 2.0, -hz + 3.05]
        ],
        v =>
          (0.12 + 0.56 * Math.sin(Math.PI * Math.min(1, v * 0.86 + 0.1)) ** 1.1) *
          (v > 0.995 ? 0.06 : 1) *
          (Math.round(v * rows * 2) % 2 ? 1.1 : 0.94),
        (u, v) =>
          (v > 0.68 ? ['#f6e8cc', '#ecdcb8'] : O)[(Math.floor(u * 9) + Math.floor(v * rows)) % (v > 0.68 ? 2 : 4)],
        { n: few(b, 14, 9, 7), m: rows * 2, mt: MT.WOOD, rough: 0.05, ref: [0, 1, 0.2] }
      );
    }
    yield;
    W(b, () => {
      for (let k = 0; k < few(b, 9, 6, 4); k++) {
        const n = few(b, 9, 6, 4);
        b.box(
          (hx * 2) / n - 0.01,
          0.1,
          hz * 2,
          ['#8a5c40', '#96684a', '#7c5238'][k % 3],
          -hx + ((k + 0.5) * hx * 2) / n,
          0.05,
          0,
          [0, 0, 0],
          { vary: 0.07 }
        );
      }
      b.box(1.5, 0.12, 0.6, '#9a6a44', 0, 0.04, hz + 0.35, [0, 0.03, 0]);
      slab(b, -2.6, 2.6, 0.9, 0.98, -hz + 0.1, -hz + 0.6, '#8a5c40');
      slab(b, -2.6, 2.6, 1.6, 1.66, -hz + 0.1, -hz + 0.5, '#8a5c40');
      for (const x of [-2.5, 0, 2.5]) b.box(0.08, 0.9, 0.4, '#7c5238', x, 0.5, -hz + 0.32);
    });
    C(b, () => {
      for (const [r, c] of [
        [1.3, '#3f6f5a'],
        [1.12, '#e0b04a'],
        [0.8, '#c8503a'],
        [0.5, '#f2e4c8']
      ])
        b.cyl(r, r, 0.02, c, 0, 0.13 - r * 0.018, 0, [0, 0, 0], { seg: 24 });
    });
    yield;
    for (let i = 0; i < 12; i++) {
      const x = -2.4 + i * 0.43;
      if (i % 2)
        P(b, () =>
          b.blob(
            0.13,
            ['#c8503a', '#3f8f88', '#f0c04a', '#f2e4c8'][(i >> 1) % 4],
            x,
            i % 4 === 1 ? 1.79 : 1.1,
            -hz + 0.35,
            [1, 1, 0.9],
            { rough: 0, plain: 1, d: few(b, 2, 1) }
          )
        );
      else bottle(b, x, i % 4 ? 1.66 : 0.98, -hz + 0.34, 0.28, ['#6fa06a', '#c98a2c', '#7cbccb'][(i >> 1) % 3]);
    }
    yield;
    made(b, 1, () => b.blob(0.16, '#ffd58a', 0, 3.1, 0, [1, 1.2, 1], { glow: 6, vary: 0, plain: 1, d: few(b, 3, 2) }));
    N(b, () => b.beam([0, 3.2, 0], [0, T - 0.1, 0], 0.012, '#2f2a26', { seg: 4 }));
    limb(
      b,
      [
        [0, 0.1, -1.2],
        [0.01, 0.5, -1.2],
        [0, 0.94, -1.2]
      ],
      v => 0.42 - 0.05 * v,
      BARK[0],
      { n: few(b, 16, 9, 7), m: few(b, 4, 1, 1), cut: 2, rough: 0.05 }
    );
    b.post(0.4, 0.95, 0, -1.2);
    b.solid(hx * 2, H, 0.16, 0, -1, -hz);
    for (const s of [-1, 1]) {
      b.solid(0.16, H, hz * 2, s * hx, -1, 0);
      b.solid(hx - 0.62, H, 0.16, (s * (hx + 0.62)) / 2, -1, hz);
      b.solid(2.5, 1, 0.5, s * 1.3, -1, -hz + 0.35);
    }
    for (const s of [-1, 1]) b.solid(1.6, T - 0.9, hz * 2 + 0.7, s * 2.2, H - 0.1, 0);
    b.solid(2.8, T, hz * 2 + 0.7, 0, 3.6, 0);
    b.post(0.7, 1.3, hx + 0.7, -hz + 1.6);
    grass(b, hx, hz, 9, 0.5);
  },
  // ---- take your shoes off
  shack: function* (b) {
    const hx = 2.3,
      hz = 2,
      L = ['#c8603a', '#4f8f88', '#c9a05c', '#8a6a4c', '#a8b0a0', '#d9a24a', '#7a8f58'];
    for (const [i, [a, x, z, h]] of sides4(hx, hz).entries())
      face(b, a, x, z, () => {
        W(b, () => b.box(h * 2 - 0.06, 2.2, 0.06, '#6c5d50', 0, 1.1, -0.02));
        // doors, lids, tin and the side of a cupboard: no two of a size, every one over its neighbour
        const g = X => (i % 2 ? 2.2 + 1.25 * (1 - Math.abs(X) / h) : 2.2);
        let u = -h;
        for (let k = 0; u < h - 0.05; k++) {
          const w = Math.min(h - u, 0.62 + 0.3 * Math.sin(k * 2.3 + i * 1.9)),
            X = u + w / 2,
            m = 0.95 + 0.3 * Math.sin(k * 1.7 + i),
            tin = (k + i) % 3 === 1;
          if (tin)
            corr(b, u, u + w, 0.02, g(X), L[(k * 2 + i) % 7], { mt: MT.METAL, sheet: 2, pitch: few(b, 0.16, 0.24) });
          else
            W(b, () => {
              b.box(w * 1.04, m, 0.07, L[(k * 2 + i) % 7], X, m / 2 + 0.02, 0.035, [0, 0, 0.012 * Math.sin(k * 3)], {
                vary: 0.08
              });
              b.box(w * 1.02, g(X) - m, 0.06, L[(k * 2 + i + 3) % 7], X, m + (g(X) - m) / 2, 0.02, [0, 0, 0], {
                vary: 0.08
              });
            });
          u += w;
        }
      });
    yield;
    face(b, 0, 0, hz + 0.09, () => {
      W(b, () => {
        for (let i = 0; i < 4; i++)
          b.box(
            0.215,
            1.82,
            0.06,
            ['#c8503a', '#b84832', '#d05c44'][i % 3],
            0.9 + (i - 1.5) * 0.22,
            0.95,
            0.02,
            [0, 0, 0],
            { vary: 0.07 }
          );
        for (const y of [0.4, 1.5]) b.box(0.86, 0.13, 0.05, '#8a3226', 0.9, y, 0.07, [0, 0, 0.03]);
        for (const s of [-1, 1]) b.box(0.13, 2.0, 0.12, '#f0dcb4', 0.9 + s * 0.52, 1.0, 0.03, [0, 0, 0.012 * s]);
        b.box(1.24, 0.14, 0.13, '#f0dcb4', 0.9, 2.02, 0.03, [0, 0, -0.03]);
        b.box(1.3, 0.1, 0.5, '#8a5838', 0.9, 0.04, 0.26);
      });
      M(b, () =>
        b.tube(
          [
            [1.2, 0.84, 0.05],
            [1.2, 0.88, 0.13],
            [1.2, 1.06, 0.13],
            [1.2, 1.1, 0.05]
          ],
          0.018,
          0.018,
          '#3a302a',
          { per: 1 }
        )
      );
      window4(b, -0.9, 1.5, 0.95, 0.72, '#f0dcb4', 0.9, { curtain: '#3f8f88' });
      on(b, [-0.95, 0.74, 0.02], [0, 0, 0.025], () =>
        sign(b, 'LOSE', 0, 0, 1.7, 0.52, ['#f4e4c0', '#ead6ac'], '#a8332a', { r: 0.042 })
      );
    });
    // shoes: everybody who is in
    for (const [x, a, c] of [
      [-1.75, 0.1, '#c8442c'],
      [-1.5, -0.1, '#c8442c'],
      [-1.05, 0.3, '#3f8f88'],
      [-0.78, 0.15, '#3f8f88'],
      [-0.3, -0.3, '#e0b04a']
    ].slice(0, few(b, 5, 5, 2)))
      on(b, [x, 0, hz + 0.45], a, () =>
        made(b, MT.BARK, () => {
          // a rubber boot
          hull(
            b,
            (u, v) => {
              const t = u * TAU,
                j = Math.round(v * 4),
                [y, r, fz, o] = [
                  [0.0, 0.085, 1.9, 0.07],
                  [0.07, 0.09, 1.8, 0.06],
                  [0.14, 0.075, 1.15, 0.0],
                  [0.3, 0.08, 1, -0.01],
                  [0.38, 0.095, 1, -0.01]
                ][j];
              return [Math.cos(t) * r, y + 0.01, Math.sin(t) * r * fz + o];
            },
            few(b, 12, 7, 5),
            4,
            (u, v) => (v < 0.25 ? '#3a302a' : c),
            { flip: 1 }
          );
        })
      );
    yield;
    face(b, Math.PI / 2, hx, 0, () => on(b, [0, 0, 0.09], 0, () => window4(b, 0.8, 1.45, 0.8, 0.8, '#4b2b1e', 0.9)));
    face(b, -Math.PI / 2, -hx, 0, () => on(b, [0, 0, 0.09], 0, () => window4(b, 0, 1.45, 0.8, 0.7, '#4b2b1e', 0.9)));
    for (const q of [-1, 1]) {
      pitch(b, -2.6, 2.6, 2.1, q * 2.25, 3.5, 0, ['#a39a8e', '#c98a4c', '#b0603c', '#8d9a94', '#6f8f88'], {
        mt: MT.METAL,
        sheet: 0.87,
        pitch: few(b, 0.17, 0.27),
        deep: 0.045,
        ragged: 0.16
      });
      yield;
    }
    const slope = Math.atan2(1.4, 2.25);
    for (const [x, z, c, a] of [
      [-1.2, 1.15, '#4f78b8', 0.1],
      [1.3, 0.9, '#d9a24a', -0.08]
    ])
      on(b, [x, 2.1 + 1.4 * (1 - z / 2.25) + 0.06, z], [slope, 0, 0], () =>
        on(b, [0, 0, 0], [-Math.PI / 2, 0, a], () => mend(b, 0, 0, 0.95, 0.72, c, 0.01))
      );
    // stones and a tyre, so that the roof stays where it is
    for (const [x, z] of [
      [-0.3, 1.5],
      [2.1, 1.3],
      [-2.0, 0.7]
    ])
      stone(b, 0.17, [x, 2.1 + 1.4 * (1 - z / 2.25) + 0.16, z], [1.2, 0.8, 1], '#a39a8e');
    on(b, [0.25, 2.1 + 1.4 * (1 - 0.75 / 2.25) + 0.16, 0.75], [slope, 0, 0], () =>
      tyre4(b, 0, 0, 0, [Math.PI / 2, 0, 0], 0.42, 0.22)
    );
    M(b, () => {
      for (let k = 0; k < 4; k++)
        b.box(1.34, 0.05, 0.36, '#8a6a58', -1.95 + k * 1.3, 3.55, 0, [0, 0.04 * (k % 2), 0.01], { vary: 0.08 });
      // a stove somewhere below, its pipe out through the back
      b.cyl(0.13, 0.13, 1.3, '#57504a', 1.5, 3.6, -0.8);
      b.cyl(0.03, 0.26, 0.16, '#6b4a38', 1.5, 4.34, -0.8);
      for (const s of [-1, 1])
        b.beam([1.5 + s * 0.11, 4.2, -0.8], [1.5 + s * 0.13, 4.32, -0.8], 0.014, '#57504a', { seg: 4 });
    });
    ivy(b, hx, 2.1, 1, 1.4, 1.7, 'z', { out: 1 });
    ivy(b, -hx, 2.1, -0.7, 1.3, 1.6, 'z', { out: -1 });
    b.solid(4.8, 2.3, 4.2);
    b.solid(4.8, 3.3, 1.6, 0, 2);
    grass(b, hx, hz, 10, 0.6);
  },
  // ---- the tank on legs, with the soup of the day
  'water-tower': function* (b) {
    const at = (x, z, t) => [x * (1.9 - 0.45 * t), t * 4.6, z * (1.9 - 0.45 * t)],
      c = ['#9a6a48', '#8a5c40', '#a87a54'];
    for (const [i, [x, z]] of [
      [-1, -1],
      [1, -1],
      [1, 1],
      [-1, 1]
    ].entries()) {
      limb(b, [at(x, z, 0), at(x * 1.03, z * 0.98, 0.5), at(x, z, 1)], v => 0.17 - 0.03 * v, BARK[i % 3], {
        n: few(b, 10, 6, 5),
        m: few(b, 7, 2, 1),
        rough: 0.08
      });
      stone(b, 0.34, [x * 1.9, 0.06, z * 1.9], [1, 0.7, 1], '#a39a8e');
    }
    yield;
    for (const [i, [p, q]] of [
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
    ].entries())
      for (const t of [0, 0.5]) {
        W(b, () => {
          b.beam(at(...p, t + 0.05), at(...q, t + 0.47), 0.055, c[i % 3]);
          if (t || i % 2) b.beam(at(...q, t + 0.05), at(...p, t + 0.47), 0.055, c[(i + 1) % 3]);
        });
        limb(b, [at(...p, t + 0.49), at(...q, t + 0.51)], 0.08, c[(i + 2) % 3], {
          n: few(b, 8, 5, 4),
          m: 1,
          mt: MT.WOOD,
          cut: few(b, 1, 0, 0)
        });
      }
    if (!b.far)
      for (const [x, z] of [
        [1, 1],
        [-1, 1]
      ])
        bind(b, ...at(x, z, 0.5), 0.17, 3);
    yield;
    W(b, () => {
      const n = few(b, 11, 8, 6);
      for (let i = 0; i < n; i++)
        b.box(
          3.4 / n - 0.02,
          0.1,
          3.5 + 0.14 * Math.sin(i * 4),
          c[i % 3],
          (i / (n - 1) - 0.5) * 3.1,
          4.7,
          0,
          [0, 0, 0],
          { vary: 0.09 }
        );
    });
    // staves like a barrel, of every wood there was, some painted from an earlier life
    const n = few(b, 26, 15, 11),
      stave = k =>
        (k * 7) % 13 === 2
          ? '#4f8f88'
          : (k * 5) % 11 === 3
            ? '#c8603a'
            : ['#b88a5c', '#a87848', '#c69a6a', '#9a6a44'][(k * 3) % 4];
    W(b, () =>
      hull(
        b,
        (u, v) => {
          const k = Math.round(u * n * 2),
            a = ((k + (k % 2 ? 0.0 : 0.16)) / (n * 2)) * TAU,
            r = 1.38 + 0.05 * Math.sin(v * Math.PI) - (k % 2 ? 0 : 0.02);
          return [Math.cos(a) * r, 4.76 + v * 3.12, Math.sin(a) * r];
        },
        n * 2,
        few(b, 4, 2, 2),
        u => stave(Math.floor(u * n)),
        { flip: 1, vary: 0.06 }
      )
    );
    yield;
    M(b, () => {
      for (const [y, r] of [
        [5.0, 1.41],
        [5.75, 1.435],
        [6.95, 1.435],
        [7.7, 1.41]
      ]) {
        const m = few(b, 26, 14, 10);
        hull(
          b,
          (u, v) => [Math.cos(u * TAU) * r, y + (v - 0.5) * 0.12 + 0.015 * Math.sin(u * 19), Math.sin(u * TAU) * r],
          m,
          1,
          '#6e5a4c',
          { flip: 1 }
        );
        b.box(0.14, 0.17, 0.07, '#4a3a32', Math.sin(y * 3) * r, y, Math.cos(y * 3) * r, [0, y * 3, 0]);
      }
      // the roof: sheets bent over each other round a pole, and one that has lifted
      const m = few(b, 14, 10, 8);
      for (let k = 0; k < m; k++) {
        const a0 = (k / m) * TAU,
          a1 = a0 + TAU / m + 0.05,
          R = 1.6 + 0.08 * Math.sin(k * 2.9),
          up = 0.02 * (k % 2) + (k === 3 ? 0.14 : 0),
          p = (a, r, y) => [Math.cos(a) * r, y, Math.sin(a) * r],
          col = ['#a39a8e', '#b0603c', '#8d9a94', '#c98a4c', '#96908a'][(k * 2) % 5];
        const A = p(a0, R, 7.84 + up),
          B = p(a1, R, 7.84 + up),
          C1 = p(a1, 0.8, 8.5 + up * 0.5),
          D = p(a0, 0.8, 8.5 + up * 0.5),
          E1 = p(a0, 0.06, 8.98),
          F = p(a1, 0.06, 8.98);
        raw(b, [...A, ...C1, ...B, ...A, ...D, ...C1, ...D, ...F, ...C1, ...D, ...E1, ...F], col, { vary: 0.06 });
        raw(b, [...A, ...B, ...C1, ...A, ...C1, ...D], '#5b4a42', { vary: 0.03 });
      }
      b.cyl(0.03, 0.2, 0.16, '#6b4a38', 0, 9.03, 0);
      b.beam([0, 9.0, 0], [0.02, 9.15, 0], 0.02, '#6b4a38');
      // the pipe down, in three pieces, and a tap
      b.tube(
        [
          [1.3, 5.1, 0.5],
          [1.78, 5.1, 0.72],
          [1.84, 4.7, 0.78],
          [1.95, 2.4, 0.8],
          [1.95, 1.0, 0.8],
          [2.02, 0.82, 0.95]
        ],
        0.08,
        0.075,
        '#a39a8e',
        { per: few(b, 2, 1) }
      );
      for (const [y, x] of [
        [4.2, 1.87],
        [2.4, 1.95],
        [1.3, 1.95]
      ])
        b.cyl(0.11, 0.11, 0.12, '#6b4a38', x, y, 0.8, [0, 0, 0], { seg: 9 });
      b.beam([1.95, 1.12, 0.9], [1.95, 1.12, 1.1], 0.014, '#c8503a');
      b.add(new THREE.TorusGeometry(0.08, 0.018, 4, few(b, 12, 8, 6)), '#c8503a', [1.95, 1.12, 1.1]);
    });
    pail(b, 2.05, 0, 1.05, 0.9);
    yield;
    // soup
    on(b, [0, 6.35, 1.47], [0, 0, 0.03], () =>
      sign(b, 'SOUP', 0, 0, 2.5, 0.95, ['#c8442c', '#b83a26', '#d04e34'], '#fff0cc', { n: 3, r: 0.075 })
    );
    on(b, [0, 6.35, -1.47], [0, Math.PI, -0.03], () =>
      sign(b, 'SOUP', 0, 0, 2.5, 0.95, ['#c8442c', '#b83a26', '#d04e34'], '#fff0cc', { n: 3, r: 0.075 })
    );
    if (!b.far) ladder(b, [-0.5, 0.05, 2.12], [-0.5, 4.75, 1.8], 0.46, few(b, 13, 9));
    ivy(b, 1.4, 4.6, 1.5, 1, 1.8, 'x', { out: 1 });
    for (const x of [-1.8, 1.8]) for (const z of [-1.8, 1.8]) b.post(0.25, 4.6, x * 0.93, z * 0.93);
    b.solid(3.5, 4.76, 3.5, 0, 4.5);
    b.post(1.5, 8.6);
    b.col[b.col.length - 1].y0 = 4.7;
    grass(b, 1.8, 1.8, 7);
  },
  // ---- the smallest house
  outhouse: b => {
    const h = 0.8,
      top = z => 2.17 + z * 0.13; // the roof falls to the back, and the walls go all the way up to it
    for (const [i, [a, x, z]] of sides4(h, h).entries())
      face(b, a, x, z, () => {
        W(b, () => {
          const n = few(b, 7, 5, 4);
          for (let k = 0; k < n; k++) {
            const X = -h + ((k + 0.5) * 2 * h) / n,
              T = top(i === 0 ? h : i === 2 ? -h : i === 1 ? -X : X);
            b.box(
              ((2 * h) / n) * 0.95,
              T,
              0.07,
              (i ? ['#a87848', '#8f6a44', '#b88a5c', '#9a7048'] : ['#c69a6a', '#b88a5c', '#d0a878', '#c0925f'])[
                (k + i) % 4
              ],
              X,
              T / 2,
              0.012 * (k % 2),
              [0, 0, 0],
              { vary: 0.09 }
            );
          }
        });
        if (!i) {
          W(b, () => {
            for (let k = 0; k < 4; k++)
              b.box(
                0.265,
                1.72 + 0.02 * (k % 2),
                0.06,
                ['#4f9088', '#5b9c94', '#468078'][k % 3],
                -0.405 + k * 0.27,
                0.99,
                0.06,
                [0, 0, 0],
                { vary: 0.07 }
              );
            for (const y of [0.42, 1.62]) b.box(1.04, 0.12, 0.05, '#38706a', 0, y, 0.105, [0, 0, 0.02]);
            on(b, [0, 1.0, 0.1], [0, 0, 0.86], () => b.box(1.36, 0.1, 0.03, '#38706a', 0, 0, 0));
          });
          N(b, () => b.box(0.92, 0.14, 0.02, '#1f1914', 0, 2.03, 0.05));
          // a heart sawn out, with the light on
          const s = 0.2,
            hearts = (k, z, c, o) =>
              plate(
                b,
                Array.from({ length: few(b, 22, 12, 8) }, (_, j) => {
                  const t = -(j / few(b, 22, 12, 8)) * TAU;
                  return [
                    s * k * 0.068 * 16 * Math.sin(t) ** 3,
                    1.36 +
                      s * k * 0.068 * (13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t))
                  ];
                }),
                z,
                z + 0.02,
                c,
                o
              );
          W(b, () => hearts(1.22, 0.13, '#f0e2c2'));
          made(b, 1, () => hearts(0.9, 0.14, '#ffce80', { glow: 0.9, vary: 0 }));
          M(b, () => {
            b.tube(
              [
                [0.44, 0.85, 0.1],
                [0.44, 0.9, 0.18],
                [0.44, 1.08, 0.18],
                [0.44, 1.13, 0.1]
              ],
              0.018,
              0.018,
              '#3a302a',
              { per: 1 }
            );
            for (const y of [0.42, 1.62])
              plate(
                b,
                [
                  [-0.64, y - 0.07],
                  [-0.3, y - 0.025],
                  [-0.3, y + 0.025],
                  [-0.64, y + 0.07]
                ],
                0.13,
                0.145,
                '#4a3a32'
              );
          });
        }
        if (i === 1) on(b, [0, 0, 0.05], 0, () => window4(b, 0.05, 1.68, 0.34, 0.3, '#f0e2c2', 0.7, { bars: 0 }));
        if (i === 3) {
          mend(b, -0.25, 0.7, 0.7, 0.55, '#c98a3c', 0.05, 0.08);
          on(b, [0.1, 1.5, 0.05], [0, 0, 0.05], () =>
            sign(b, 'BUSY', 0, 0, 1.1, 0.4, ['#f0e2c2'], '#a8332a', { n: 1, r: 0.03 })
          );
        }
      });
    for (const x of [-h, h])
      for (const z of [-h, h])
        limb(
          b,
          [
            [x, 0, z],
            [x * 1.02, 1.1, z],
            [x, top(z) + 0.02, z]
          ],
          0.085,
          BARK[1],
          { n: few(b, 8, 5, 4), m: few(b, 4, 1, 1), rough: 0.07 }
        );
    // the roof lies on two rails, the rails on the walls
    on(b, [0, top(0), 0], [-Math.atan(0.13), 0, 0], () => {
      W(b, () => {
        for (const x of [-0.82, 0.82]) b.box(0.1, 0.1, 2.06, '#6f4a34', x, 0.03, 0.04, [0, 0, 0], { vary: 0.07 });
        for (let i = 0; i < 6; i++)
          b.box(
            2.06 + 0.12 * Math.sin(i * 2.7),
            0.06,
            0.37,
            ['#8a5c40', '#a87a54', '#96684a'][i % 3],
            0.03 * Math.sin(i * 5),
            0.1 + 0.018 * (i % 2),
            -0.86 + i * 0.36,
            [0.06, 0.02 * Math.sin(i * 3), 0],
            { vary: 0.1 }
          );
      });
      tyre4(b, -0.35, 0.24, -0.1, [Math.PI / 2, 0, 0], 0.4, 0.2, '#e0b04a');
      green(b, 0.6, 0.13, 0.5, 0.34, 0.3, 0.07);
      M(b, () => {
        b.cyl(0.07, 0.07, 0.62, '#57504a', 0.55, 0.36, -0.62);
        b.cyl(0.02, 0.15, 0.1, '#8a4428', 0.55, 0.74, -0.62);
      });
    });
    W(b, () => b.box(1.2, 0.14, 0.45, '#a8765a', 0, 0.08, 1.05, [0, 0.03, 0]));
    pail(b, 0.82, 0, 1.0, 0.7);
    b.solid(1.7, 2.45, 1.7);
    tuftOf(b, 0.98, 0, 0.4, 12, 0.5);
    tuftOf(b, -0.98, 0, -0.5, 12, 0.5);
    ivy(b, h + 0.05, 1.5, -0.35, 0.6, 1.2, 'z', { out: 1 });
  },
  // ---- a camper that came for a weekend
  'camper-solar': function* (b) {
    const c = '#efe0c0',
      w = 1.28,
      warp = (x, y) => 1 - 0.05 * Math.max(0, (y - 2.2) / 0.9) ** 2 - (x > 2.4 ? 0.12 * ((x - 2.4) / 1.1) ** 2 : 0),
      k9 = few(b, 9, 6, 4),
      well = x =>
        Array.from({ length: k9 }, (_, i) => [
          x + 0.56 * Math.cos((i * Math.PI) / (k9 - 1)),
          Math.max(0.48, 0.44 + 0.56 * Math.sin((i * Math.PI) / (k9 - 1)))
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
    });
    yield;
    for (const q of [-1, 1])
      on(b, [0, 0, q * (w + 0.004)], q > 0 ? 0 : Math.PI, () => {
        P(b, () => {
          // green along the bottom, with the top edge cut by hand
          const n = few(b, 15, 9, 6),
            e = [];
          for (let i = 0; i <= n; i++) e.push([1.55 - (i * 2.95) / n, 1.02 + 0.07 * Math.sin(i * 2.3)]);
          on(b, [0, 0, 0], 0, () =>
            plate(
              b,
              q > 0
                ? [[-1.4, 0.56], [1.55, 0.56], ...e]
                : [[1.4, 0.56], ...e.map(([x, y]) => [-x, y]), [-1.55, 0.56]].reverse(),
              0,
              0.012,
              '#5f9a5c'
            )
          );
          slab(b, q > 0 ? -3.38 : -1.5, q > 0 ? 1.5 : 3.38, 1.3, 1.4, 0, 0.014, '#d9743a');
        });
        mend(b, q > 0 ? -2.95 : 2.8, 0.85, 0.6, 0.45, '#a39a8b', 0.006, 0.04);
        if (few(b, 1, 0, 0)) P(b, () => drips(b, q > 0 ? -3.3 : -2, q > 0 ? 2 : 3.3, 2.95, 0.6, 7, '#b08a5c', 0.016));
      });
    yield;
    GL(b, () => {
      const o = { glow: 0.1 };
      quad(b, [2.52, 1.48, -1.02], [2.52, 1.48, 1.02], [1.94, 2.16, 1.06], [1.94, 2.16, -1.06], '#4a6a70', o);
      for (const q of [-1, 1])
        quad(
          b,
          [1.05, 1.46, q * 1.292],
          [2.35, 1.46, q * 1.28],
          [1.86, 2.12, q * 1.285],
          [1.05, 2.12, q * 1.292],
          '#4a6a70',
          o
        );
    });
    for (const q of [-1, 1])
      on(b, [0, 0, q * 1.285], q > 0 ? 0 : Math.PI, () =>
        window4(b, -q * 2.35, 2.12, 1.1, 0.62, '#8a5c40', 0.9, { curtain: q > 0 ? '#c8503a' : '#3f8f88' })
      );
    M(b, () => {
      for (const q of [-1, 1]) {
        b.beam([2.2, 1.5, q * 1.26], [2.35, 1.72, q * 1.5], 0.02, DARK);
        b.box(0.1, 0.34, 0.2, '#3a332f', 2.38, 1.7, q * 1.55);
      }
      b.box(0.16, 0.24, 2.5, '#9a938a', 3.55, 0.62, 0, [0.02, 0, 0]);
      b.box(0.12, 0.2, 2.5, '#9a938a', -3.5, 0.62, 0);
      for (let i = 0; i < 4; i++) b.box(0.05, 0.03, 1.25, '#c9c0b0', 3.475, 0.9 + i * 0.055, 0);
    });
    N(b, () => b.box(0.04, 0.24, 1.3, '#2f2a27', 3.45, 0.98, 0));
    on(b, [3.64, 0.62, 0], [0, Math.PI / 2, 0], () =>
      sign(b, 'BYE', 0, 0, 0.56, 0.2, ['#ead9b0'], '#3a241c', { n: 1, r: 0.014 })
    );
    made(b, 1, () => {
      for (const q of [-1, 1]) {
        b.cyl(0.13, 0.13, 0.05, '#ffe7b8', 3.47, 1.0, q * 0.86, [0, 0, Math.PI / 2], { seg: 14, glow: 0.7, vary: 0 });
        b.box(0.04, 0.3, 0.14, '#b8402c', -3.47, 1.1, q * 1.05, [0, 0, 0], { glow: 0.4 });
      }
    });
    M(b, () => {
      for (const q of [-1, 1])
        b.add(
          new THREE.TorusGeometry(0.14, 0.025, 4, few(b, 16, 9, 7)),
          '#9a938a',
          [3.48, 1.0, q * 0.86],
          [0, Math.PI / 2, 0]
        );
    });
    yield;
    // the side people see: a door, and somebody who eats bamboo
    on(b, [0, 0, w + 0.012], 0, () => {
      W(b, () => {
        for (let i = 0; i < 3; i++)
          b.box(0.25, 1.94, 0.05, ['#d9743a', '#c8632c', '#e0844a'][i], -0.42 + i * 0.255, 1.52, 0.02, [0, 0, 0], {
            vary: 0.06
          });
        for (const s of [-1, 1]) b.box(0.09, 2.04, 0.08, '#f4ead4', -0.165 + s * 0.43, 1.52, 0.02);
        b.box(0.95, 0.1, 0.08, '#f4ead4', -0.165, 2.52, 0.02, [0, 0, 0.015]);
      });
      on(b, [0, 0, 0.04], 0, () => window4(b, -0.165, 2.02, 0.42, 0.5, '#f4ead4', 0.9, { bars: 0 }));
      M(b, () => {
        b.box(0.05, 0.14, 0.05, '#5b5148', 0.14, 1.48, 0.06);
        b.box(0.85, 0.05, 0.38, '#8d867c', -0.165, 0.42, 0.19);
        b.box(0.85, 0.05, 0.38, '#8d867c', -0.165, 0.2, 0.4);
        for (const s of [-1, 1])
          b.beam([-0.165 + s * 0.38, 0.5, 0.02], [-0.165 + s * 0.38, 0.16, 0.56], 0.02, '#57504a', { seg: 5 });
      });
      // the panda, between its canes
      on(b, [-1.18, 1.72, 0.006], [0, 0, 0.05], () => {
        const d = (x, y, rx, ry, c, z, n = few(b, 20, 12, 8)) => plate(b, ell(x, y, rx, ry, n), z, z + 0.006, c);
        P(b, () => {
          for (const [x, l] of [
            [-0.56, 0.1],
            [0.5, -0.08]
          ])
            for (let k = 0; k < 4; k++)
              b.box(
                0.085,
                0.26,
                0.012,
                k % 2 ? '#5f9a4c' : '#78b05c',
                x + l * (k - 1.5) * 0.12,
                -0.42 + k * 0.275,
                0.006,
                [0, 0, -l * 0.4]
              );
          for (const s of [-1, 1]) d(s * 0.27, 0.29, 0.14, 0.14, '#2b211d', 0.008);
          d(0, 0, 0.42, 0.36, '#fff6e4', 0.014);
          for (const s of [-1, 1])
            on(b, [s * 0.17, 0.03, 0], [0, 0, s * 0.5], () => d(0, 0, 0.085, 0.13, '#2b211d', 0.02));
          for (const s of [-1, 1]) d(s * 0.155, 0.05, 0.03, 0.035, '#fff6e4', 0.027, 8);
          d(0, -0.1, 0.07, 0.045, '#2b211d', 0.021, 10);
          for (const [x, y, a] of [
            [-0.56, 0.34, 2.3],
            [0.5, 0.36, 0.8],
            [0.53, 0.1, -0.2],
            [-0.6, 0.02, 3.5]
          ])
            lick(
              b,
              [
                [x, y],
                [x + 0.11 * Math.cos(a), y + 0.11 * Math.sin(a)],
                [x + 0.26 * Math.cos(a), y + 0.2 * Math.sin(a)]
              ],
              0.1,
              '#78b05c',
              (X, Y) => [X, Y, 0.03],
              0
            );
        });
        N(b, () =>
          lick(
            b,
            [
              [-0.1, -0.18],
              [0, -0.23],
              [0.1, -0.17]
            ],
            0.035,
            '#2b211d',
            (X, Y) => [X, Y, 0.024],
            0
          )
        );
      });
      say(b, 'HOME', 0.34, 0.6, 0.36, 1.1, 0.034, '#fff6e0', 0.014, { thick: 0.014 });
    });
    yield;
    // the name over the cab, clear of the awning, and again on the other side
    for (const q of [1, -1])
      on(b, [q * 1.48, 2.66, q * (w - 0.012)], q > 0 ? 0 : Math.PI, () =>
        sign(b, 'PANDA', 0, 0, 1.9, 0.56, ['#2f3f34'], '#fff0cc', { n: 1, r: 0.046 })
      );
    on(b, [-0.9, 3.05, 0], [0.05, 0, 0], () => {
      M(b, () => {
        b.box(2.9, 0.08, 1.75, '#b9b2a4', 0, 0.2, 0);
        for (const x of [-1.2, 1.2]) b.box(0.1, 0.18, 1.5, '#5b5148', x, 0.08, 0);
      });
      GL(b, () => {
        for (let i = 0; i < 6; i++)
          for (let j = 0; j < few(b, 4, 2, 1); j++) {
            const m = few(b, 4, 2, 1);
            b.box(
              0.44,
              0.02,
              1.62 / m - 0.03,
              (i * 3 + j) % 7 === 2 ? '#2f5f88' : '#2c4478',
              -1.15 + i * 0.46,
              0.25,
              -0.81 + ((j + 0.5) * 1.62) / m,
              [0, 0, 0],
              { glow: 0.05, vary: 0.05 }
            );
          }
      });
    });
    // canes, a case and a flower pot travel on the roof
    for (let i = 0; i < 4; i++)
      limb(
        b,
        [
          [0.75 + 0.06 * i, 3.1 + 0.06 * (i % 2), -0.9 + i * 0.16],
          [2.4, 3.14 + 0.05 * (i % 2), -0.8 + i * 0.15]
        ],
        0.045,
        ['#a8b05c', '#8fa04c'][i % 2],
        { n: few(b, 7, 5, 4), m: 1, cut: few(b, 1, 0, 0), mt: MT.WOOD }
      );
    on(b, [1.45, 3.03, 0.55], 0.15, () => {
      made(b, MT.BARK, () => b.box(0.9, 0.3, 0.6, '#a8502f', 0, 0.16, 0));
      M(b, () => {
        for (const x of [-0.28, 0.28]) b.box(0.07, 0.32, 0.62, '#d9a24a', x, 0.165, 0);
      });
    });
    trough(b, -2.95, 3.02, 0, 0.5, 1.2, 0.26, ['#b5623f', '#c8503a']);
    for (let i = 0; i < few(b, 3, 2, 2); i++)
      frondFern(b, -2.95, 3.24, -0.35 + i * 0.4, few(b, 7, 5, 3), 0.5, '#5f8a42', '#86a952');
    yield;
    for (const q of [-1, 1]) for (const x of [2.35, -2.05]) wheel(b, x, 0.43, q * 1.06, 0.43, { out: q });
    const f = (u, v) => [-2.6 + 2.95 * u, 2.85 - 0.5 * v - 0.12 * Math.sin(u * Math.PI) * v, w + 1.55 * v];
    cloth(b, f, few(b, 14, 14, 7), few(b, 7, 4, 2), u => (Math.floor(u * 7) % 2 ? '#f4e6c8' : '#3f8f88'), {
      th: 0.012,
      sway: 0.02
    });
    for (const [i, x] of [-2.55, 0.3].entries()) pole(b, x, w + 1.5, 0, 2.38, 0.045, BARK[i], 0.05);
    for (const x of [-2.55, 0.45]) b.post(0.07, 2.2, x, w + 1.5);
    b.solid(6.9, 3.02, w * 2);
    weeds(b, 3.2, w, 7);
  },
  // ---- the estate car that is a garden now
  'car-overgrown': function* (b) {
    car(b, {
      L: 2.45,
      col: '#a8704c',
      two: '#4f8f88',
      roof: '#c0855c',
      hood: 0.98,
      belt: 1.05,
      trunk: 1.08,
      H: 1.66,
      cab: [-2.25, 0.85, -2.05, 0.35],
      posts: [-1.3, -0.25],
      R: 0.38,
      round: 1,
      glass: 0.2,
      wheels: [1, 2, 1, 1],
      rim: '#f0c04a',
      grille: 1.1,
      chrome: '#b8b0a2',
      rust: few(b, 7, 4, 2),
      rustC: ['#7c4a35', '#c98a5c', '#8a4428'],
      seams: [-1.3, -0.25, 0.72],
      grips: [-0.1, -1.15],
      more: ({ H, top }) => rack(b, -1.8, -0.1, H, top * 0.8)
    });
    yield;
    // the bonnet went, and the engine's place is a flower bed
    P(b, () => {
      for (const [x0, x1, z0, z1] of [
        [1.0, 1.12, -0.8, 0.8],
        [2.06, 2.2, -0.72, 0.72],
        [1.1, 2.1, -0.82, -0.7],
        [1.1, 2.1, 0.7, 0.82]
      ])
        slab(b, x0, x1, 0.96, 1.05, z0, z1, '#8a5a3c');
    });
    green(b, 1.6, 0.98, 0, 0.56, 0.72, 0.12);
    const bush = (x, y, z, rx, ry, rz, n, cols) => {
      for (const [i, c] of cols.entries())
        leafCloud(
          b,
          Math.round(few(b, n * 0.8, n * 0.3, n * 0.16) / cols.length),
          few(b, 0.28, 0.44, 0.56),
          c,
          () => {
            const a = b.R() * TAU,
              v = Math.sqrt(b.R()),
              h = b.R();
            return [
              [x + Math.cos(a) * v * rx * (1 - 0.5 * h), y + h * ry, z + Math.sin(a) * v * rz * (1 - 0.5 * h)],
              [Math.cos(a) * v, 0.5 + h * 0.6, Math.sin(a) * v]
            ];
          },
          { sway: 0.05 }
        );
    };
    bush(1.45, 1.02, -0.3, 0.42, 0.5, 0.4, 70, ['#5d8a45', '#7fa84e']);
    for (let i = 0; i < few(b, 9, 6, 3); i++)
      bloom(
        b,
        1.2 + 0.1 * (i % 9),
        1.05,
        0.52 - 0.13 * i * (i % 2 ? 1 : 0.4),
        0.28 + 0.13 * (i % 3),
        0.13,
        ['#f0c04a', '#fff0d0', '#e58d88', '#c86a8a'][i % 4],
        [0.1 * Math.sin(i * 2), 0.08]
      );
    // ferns look out of the windows, and sit on the seats
    for (const [x, z] of [
      [-0.75, 0.45],
      [-1.7, -0.3],
      [0.1, -0.45]
    ])
      frondFern(b, x, 0.95, z, few(b, 9, 4, 3), 0.85, '#5f8a42', '#9ab85c');
    yield;
    // something that was a seed on the back seat has gone out through the roof
    limb(
      b,
      [
        [-1.05, 0.5, 0.05],
        [-1.0, 1.3, 0.0],
        [-1.12, 1.95, 0.05],
        [-0.95, 2.5, 0.1]
      ],
      v => 0.1 - 0.05 * v,
      '#8a5c40',
      { n: few(b, 9, 6, 4), m: few(b, 7, 3, 2), rough: 0.1 }
    );
    limb(
      b,
      [
        [-1.1, 1.85, 0.05],
        [-1.35, 2.2, -0.15]
      ],
      v => 0.045 - 0.02 * v,
      '#8a5c40',
      { n: few(b, 7, 4, 3), m: 1 }
    );
    bush(-0.95, 2.3, 0.1, 0.62, 0.55, 0.6, 90, ['#6f9a48', '#8fb054']);
    bush(-1.42, 2.1, -0.18, 0.34, 0.34, 0.34, 34, ['#5d8a45', '#7fa84e']);
    // moss lies where the rain runs
    green(b, -0.55, 1.66, -0.45, 0.42, 0.24, 0.07);
    green(b, -1.75, 1.64, 0.4, 0.24, 0.3, 0.07);
    green(b, 0.75, 1.02, 0.6, 0.2, 0.2, 0.05);
    ivy(b, -1.9, 1.62, 0.84, 0.7, 0.95, 'x', { out: 1 });
    ivy(b, 1.35, 1.02, -0.96, 0.9, 0.7, 'x', { out: -1 });
    weeds(b, 2.3, 1, 9);
  },
  // ---- where the fireflies spend the night
  'fort-firefly-jar': function* (b) {
    limb(
      b,
      [
        [0, -0.05, 0],
        [0.01, 0.3, 0],
        [0, 0.56, 0]
      ],
      (v, a) => 0.92 + 0.22 * (1 - v) ** 2 * (0.5 + 0.5 * Math.cos(a * 5)),
      BARK[1],
      { n: few(b, 30, 15, 10), m: few(b, 5, 3, 2), cut: 2, rough: 0.05 }
    );
    for (const a of [0.7, 2.6, 4.5])
      limb(
        b,
        [
          [Math.cos(a) * 0.8, 0.22, Math.sin(a) * 0.8],
          [Math.cos(a) * 1.2, 0.08, Math.sin(a) * 1.2],
          [Math.cos(a + 0.15) * 1.55, -0.04, Math.sin(a + 0.15) * 1.55]
        ],
        v => 0.17 - 0.12 * v,
        BARK[1],
        { n: few(b, 8, 5, 4), m: few(b, 4, 2, 1) }
      );
    yield;
    // glass: you see its foot, its neck, and where the light runs down it
    const pr = [
        [0.6, 0.57],
        [0.74, 0.6],
        [0.8, 0.72],
        [0.82, 1.15],
        [0.82, 1.65],
        [0.76, 1.92],
        [0.6, 2.12],
        [0.56, 2.18],
        [0.6, 2.24],
        [0.56, 2.34]
      ],
      n = few(b, 32, 20, 14),
      lit = (u, v) => {
        const j = Math.floor(v * 9);
        if (j < 2 || j > 4) return j === 7 ? '#eaf6f0' : '#c4e0da';
        return null;
      };
    for (const fl of [1, 0])
      GL(b, () =>
        hull(
          b,
          (u, v) => {
            const [r, y] = pr[Math.round(v * 9)];
            return [Math.cos(u * TAU) * (r - (fl ? 0 : 0.02)), y, Math.sin(u * TAU) * (r - (fl ? 0 : 0.02))];
          },
          n,
          9,
          lit,
          { flip: fl, glow: 0.25, vary: 0.02 }
        )
      );
    yield;
    // moulded ribs run from foot to shoulder, two of them wide where the light catches
    GL(b, () => {
      for (let k = 0; k < few(b, 10, 8, 6); k++) {
        const a = (k * TAU) / few(b, 10, 8, 6) + 0.25,
          w = k === 1 || k === 6 ? 0.055 : 0.03;
        for (const fl of [0, 1])
          hull(
            b,
            (u, v) => {
              const [r, y] = pr[2 + Math.round(v * 3)],
                t = a + (u - 0.5) * 2 * w;
              return [Math.cos(t) * (r + 0.004), y, Math.sin(t) * (r + 0.004)];
            },
            1,
            3,
            '#b9dcd2',
            { open: 1, flip: fl, glow: 0.12, vary: 0.02 }
          );
      }
    });
    // the lid off a paint tin, holes punched with a nail, tied down with string
    on(b, [0.05, 2.4, 0], [0.08, 0, 0.1], () => {
      M(b, () => {
        const m = few(b, 28, 16, 10);
        hull(
          b,
          (u, v) => {
            const j = Math.round(v * 5),
              [r, y] = [
                [0.64, -0.1],
                [0.67, -0.06],
                [0.66, 0.06],
                [0.6, 0.085],
                [0.56, 0.05],
                [0.001, 0.05]
              ][j],
              k = 1 + (j < 3 ? 0.02 * (Math.round(u * m) % 2) : 0);
            return [Math.cos(u * TAU) * r * k, y, Math.sin(u * TAU) * r * k];
          },
          m,
          5,
          (u, v) => (v > 0.75 ? '#d9a24a' : '#c8503a'),
          { flip: 1 }
        );
      });
      N(b, () => {
        for (let i = 0; i < 7; i++)
          b.cyl(
            0.035,
            0.035,
            0.012,
            '#1f1914',
            i ? Math.cos(i * 1.05) * 0.32 : 0,
            0.056,
            i ? Math.sin(i * 1.05) * 0.32 : 0,
            [0, 0, 0],
            { seg: 7 }
          );
      });
    });
    made(b, MT.CLOTH, () => {
      for (const y of [2.16, 2.19])
        b.add(new THREE.TorusGeometry(0.585, 0.022, 4, few(b, 26, 14, 10)), '#e0c890', [0, y, 0], [Math.PI / 2, 0, 0]);
    });
    // a label on a string
    on(b, [0.3, 1.78, 0.78], [-0.1, 0.35, -0.12], () => {
      made(b, MT.PLAIN, () =>
        plate(
          b,
          [
            [-0.3, -0.17],
            [0.3, -0.17],
            [0.3, 0.1],
            [0.22, 0.17],
            [-0.22, 0.17],
            [-0.3, 0.1]
          ],
          0,
          0.014,
          '#f4e4c0'
        )
      );
      say(b, 'ALIVE', -0.24, -0.1, 0.18, 0.48, 0.015, '#a8332a', 0.015, { flat: 1, thick: 0.004 });
      rope(b, [0, 0.15, 0.005], [-0.08, 0.38, -0.16], 0, 0.01, '#e0c890', 2);
    });
    yield;
    limb(
      b,
      [
        [-0.35, 0.57, 0.1],
        [-0.05, 1.1, 0],
        [0.28, 1.75, -0.1]
      ],
      v => 0.05 - 0.02 * v,
      '#6a4430',
      { n: few(b, 7, 5, 4), m: few(b, 5, 2, 1) }
    );
    limb(
      b,
      [
        [-0.06, 1.08, 0],
        [-0.38, 1.55, 0.15]
      ],
      v => 0.03 - 0.012 * v,
      '#6a4430',
      { n: few(b, 6, 4, 3), m: 1 }
    );
    made(b, MT.LEAF, () => {
      for (const [x, y, a] of [
        [0.28, 1.74, 0.9],
        [-0.38, 1.54, 2.2],
        [0.1, 1.4, -0.2],
        [-0.2, 1.3, 2.9]
      ])
        for (const fl of [0, 1])
          lick(
            b,
            [
              [x, y],
              [x + 0.1 * Math.cos(a), y + 0.1 * Math.sin(a)],
              [x + 0.24 * Math.cos(a), y + 0.22 * Math.sin(a)]
            ],
            0.13,
            '#86a952',
            (X, Y) => [X, Y, x > 0 ? -0.1 : 0.13],
            fl
          );
    });
    green(b, 0, 0.58, 0, 0.6, 0.6, 0.12);
    tuftOf(b, 0.15, 0.62, 0.05, 16, 0.45);
    coil(b, 1.15, 0, 0.75, 0.2);
    b.post(0.95, 2.4);
  },
  // ---- four friends standing on each other
  'fort-totem-first': function* (b) {
    const n = few(b, 20, 12, 9),
      seg = (y0, y1, r, col, o = {}) =>
        limb(
          b,
          [
            [0, y0, 0],
            [o.x || 0.02, (y0 + y1) / 2, 0],
            [0, y1, 0]
          ],
          (v, a) => r * (1 + (o.fat || 0.05) * Math.sin(v * Math.PI)) * (1 + 0.02 * Math.cos(a * 9)),
          col,
          { n, m: few(b, 6, 3, 2), mt: MT.PAINT, rough: 0.03, cut: few(b, 1, 1, 0), pale: '#c99a62' }
        ),
      dot = (x, y, z, r, s, col, mt = MT.PAINT, o = {}) =>
        made(b, mt, () => b.blob(r, col, x, y, z, s, { rough: 0, plain: 1, d: few(b, 3, r > 0.15 ? 2 : 1, 1), ...o })),
      eye = (x, y, z, r, c = '#ffc860') => {
        dot(x, y, z, r, [1, 1, 0.45], '#fbf1dc');
        made(b, 1, () =>
          b.cyl(r * 0.5, r * 0.55, 0.05, c, x, y, z + r * 0.42, [Math.PI / 2, 0, 0], { seg: 10, glow: 0.9, vary: 0 })
        );
        N(b, () =>
          b.cyl(r * 0.24, r * 0.24, 0.02, '#1f1512', x, y, z + r * 0.42 + 0.03, [Math.PI / 2, 0, 0], { seg: 7 })
        );
      };
    for (let i = 0; i < 8; i++)
      stone(
        b,
        0.22 + 0.07 * Math.abs(Math.sin(i * 2.1)),
        [Math.cos(i * 0.785) * 0.78, 0.08, Math.sin(i * 0.785) * 0.78],
        [1.1, 0.8, 1],
        ['#9a8f82', '#b0a493', '#857c74'][i % 3]
      );
    yield;
    // the frog, which carries everybody, and says so
    seg(-0.05, 1.36, 0.58, '#5f9a4c', { fat: 0.1 });
    P(b, () => {
      hull(
        b,
        (u, v) => {
          const a = Math.PI * (0.06 + 0.88 * u),
            r = 0.645;
          return [
            Math.cos(a) * r,
            0.62 + 0.16 * Math.cos(a) ** 2 + (v - 0.5) * (0.24 * Math.sin(a) + 0.02),
            Math.sin(a) * r
          ];
        },
        few(b, 14, 8, 6),
        1,
        '#3a1f1a',
        { open: 1, flip: 1 }
      );
      hull(
        b,
        (u, v) => {
          const a = Math.PI * (0.2 + 0.6 * u),
            r = 0.655;
          return [Math.cos(a) * r, 0.53 + 0.1 * Math.cos(a) ** 2 + v * 0.07 * Math.sin(Math.PI * u), Math.sin(a) * r];
        },
        few(b, 8, 5, 4),
        1,
        '#e5675a',
        { open: 1, flip: 1 }
      );
    });
    for (const s of [-1, 1]) {
      dot(s * 0.36, 1.22, 0.4, 0.25, [1, 1, 1], '#6fae58');
      eye(s * 0.37, 1.25, 0.59, 0.16);
      dot(s * 0.3, 0.86, 0.56, 0.035, [1, 1, 0.5], '#3f6f34');
      // feet
      for (let k = -1; k < 2; k++)
        limb(
          b,
          [
            [s * 0.42, 0.08, 0.42],
            [s * 0.5 + k * 0.13, 0.04, 0.78 - Math.abs(k) * 0.05]
          ],
          v => 0.075 - 0.02 * v,
          '#6fae58',
          { n: few(b, 7, 5, 4), m: 1, mt: MT.PAINT }
        );
    }
    yield;
    // the bear
    seg(1.42, 2.7, 0.55, '#8a5030', { x: -0.03 });
    for (const s of [-1, 1]) {
      dot(s * 0.46, 2.58, 0.06, 0.2, [1, 1, 0.6], '#8a5030');
      dot(s * 0.47, 2.58, 0.15, 0.12, [1, 1, 0.5], '#d9a06a');
      eye(s * 0.22, 2.34, 0.5, 0.1);
      W(b, () => b.box(0.3, 0.07, 0.08, '#4a2a1c', s * 0.23, 2.5, 0.54, [0, 0, s * 0.18]));
    }
    dot(0, 2.0, 0.5, 0.27, [1.1, 0.82, 0.85], '#d9a06a');
    dot(0, 2.12, 0.72, 0.1, [1.3, 0.85, 0.7], '#2b1a14');
    N(b, () => {
      b.beam([0, 2.04, 0.735], [0, 1.94, 0.73], 0.014, '#3a1f1a', { flat: 1 });
      for (const s of [-1, 1])
        lick(
          b,
          [
            [0, 1.94],
            [s * 0.08, 1.9],
            [s * 0.17, 1.95]
          ],
          0.04,
          '#3a1f1a',
          (X, Y) => [X, Y, 0.74 - 0.6 * X * X],
          s < 0
        );
    });
    yield;
    // the jay, who will not hold still
    seg(2.76, 3.9, 0.51, '#3f78a8', { x: 0.03 });
    P(b, () =>
      hull(
        b,
        (u, v) => {
          const a = Math.PI * (0.18 + 0.64 * u);
          return [Math.cos(a) * 0.55, 2.8 + v * (0.5 * Math.sin(Math.PI * u) ** 0.6 + 0.02), Math.sin(a) * 0.55];
        },
        few(b, 9, 6, 4),
        1,
        '#f4ead4',
        { open: 1, flip: 1 }
      )
    );
    for (const s of [-1, 1]) {
      // every feather is a board
      W(b, () => {
        for (let k = 0; k < 5; k++) {
          const a = s > 0 ? 0.5 - k * 0.24 : Math.PI - 0.5 + k * 0.24,
            L = 1.42 - 0.15 * k;
          on(b, [s * 0.42, 3.55 - k * 0.1, -0.02 - k * 0.035], [0, 0, a], () =>
            plate(
              b,
              [
                [0, -0.11],
                [L * 0.86, -0.13],
                [L, 0],
                [L * 0.86, 0.12],
                [0, 0.11]
              ],
              -0.03,
              0.03,
              ['#3f78a8', '#f0b83a', '#4f8fc0', '#356690', '#f4ead4'][k],
              { vary: 0.08 }
            )
          );
        }
      });
      eye(s * 0.2, 3.58, 0.47, 0.15, '#ffe08a');
    }
    P(b, () => {
      for (const [y, k, c] of [
        [3.42, 1, '#f6b32c'],
        [3.34, -0.6, '#d98a1c']
      ])
        raw(
          b,
          [
            [-0.13, y, 0.48],
            [0.13, y, 0.48],
            [0, y - 0.05, 0.92],
            [-0.13, y, 0.48],
            [0, y - 0.05, 0.92],
            [0, y + 0.1 * k, 0.5],
            [0, y - 0.05, 0.92],
            [0.13, y, 0.48],
            [0, y + 0.1 * k, 0.5]
          ].flatMap((p, i, A) => (k > 0 ? A[i - (i % 3) + [1, 0, 2][i % 3]] : p)),
          c,
          { vary: 0.03 }
        );
    });
    yield;
    // the fox, who says it was his idea
    seg(3.96, 4.96, 0.47, '#d0662e', { x: -0.02 });
    on(b, [0, 4.42, 0.44], [-0.08, 0, 0.05], () => {
      const c = '#e0702c';
      P(b, () => {
        plate(
          b,
          [
            [0, -0.5],
            [0.3, -0.24],
            [0.56, 0.06],
            [0.54, 0.7],
            [0.22, 0.36],
            [-0.22, 0.36],
            [-0.54, 0.7],
            [-0.56, 0.06],
            [-0.3, -0.24]
          ],
          0,
          0.1,
          c,
          { bevel: 0.02 }
        );
        for (const s of [-1, 1]) {
          lick(
            b,
            [
              [s * 0.5, 0.0],
              [s * 0.26, -0.14],
              [0, -0.46]
            ],
            0.3,
            '#fbf1dc',
            (X, Y) => [X, Y, 0.105],
            0
          );
          lick(
            b,
            [
              [s * 0.44, 0.3],
              [s * 0.46, 0.44],
              [s * 0.5, 0.62]
            ],
            0.15,
            '#3a241c',
            (X, Y) => [X, Y, 0.105],
            0
          );
        }
      });
      for (const s of [-1, 1]) eye(s * 0.21, 0.1, 0.1, 0.1, '#9fe07a');
      dot(0, -0.44, 0.13, 0.09, [1.2, 0.8, 0.8], '#2b1a14');
    });
    // rope where one stands on the next
    for (const [y, r] of [
      [1.39, 0.6],
      [2.73, 0.56],
      [3.93, 0.53]
    ])
      made(b, MT.CLOTH, () => {
        for (const k of [-1, 0, 1])
          b.add(
            new THREE.TorusGeometry(r - 0.02 * Math.abs(k), 0.045, few(b, 6, 4, 3), few(b, 24, 12, 9)),
            k ? '#d8b878' : '#e6cc92',
            [0, y + k * 0.065, 0],
            [Math.PI / 2, 0.02, 0]
          );
      });
    // a funnel for a hat
    M(b, () =>
      on(b, [0.03, 4.98, 0], [0.05, 0, -0.1], () => {
        const T = [
          [0.5, 0],
          [0.53, 0.03],
          [0.5, 0.07],
          [0.12, 0.38],
          [0.09, 0.4],
          [0.05, 0.62],
          [0.01, 0.62]
        ];
        hull(
          b,
          (u, v) => {
            const [r, y] = T[Math.round(v * 6)];
            return [Math.cos(u * TAU) * r, y, Math.sin(u * TAU) * r];
          },
          few(b, 22, 12, 8),
          6,
          (u, v) => (v < 0.34 ? '#8d867c' : '#b8b0a2'),
          { flip: 1 }
        );
      })
    );
    ivy(b, 0.1, 2.6, -0.56, 0.8, 1.7, 'x', { out: -1 });
    b.post(0.66, 5.2);
  },
  // ---- a whole tree, for one flag
  'fort-flag-first': b => {
    limb(
      b,
      [
        [0, -0.05, 0],
        [0.05, 2.2, -0.03],
        [-0.04, 5, 0.02],
        [0, 8, 0]
      ],
      v => 0.15 - 0.075 * v,
      // one tall trunk, peeled: paler where hands have been, darker towards the ground
      (u, v) => (v < 0.04 ? '#7d5632' : v < 0.3 ? '#a9794a' : '#9c6c3c'),
      { n: few(b, 18, 9, 5), m: few(b, 40, 14, 8), rough: 0.035, vary: 0.012, mt: MT.WOOD }
    );
    // stubs of branches, good for climbing
    for (const [y, a] of [
      [1.5, 0.4],
      [2.3, 2.6],
      [3.2, 4.4],
      [4.4, 1.4],
      [5.6, 3.4]
    ])
      limb(
        b,
        [
          [0, y, 0],
          [Math.cos(a) * 0.26, y + 0.1, Math.sin(a) * 0.26]
        ],
        v => 0.05 - 0.01 * v,
        '#9a6a38',
        { n: few(b, 7, 5, 4), m: 1, cut: few(b, 2, 2, 0) }
      );
    M(b, () => {
      // a pulley, and a teapot lid on top so that the rain stays out
      b.add(new THREE.TorusGeometry(0.1, 0.028, few(b, 7, 5, 4), few(b, 18, 10, 7)), '#c8923c', [0.16, 7.8, 0]);
      b.cyl(0.05, 0.05, 0.07, '#8d867c', 0.16, 7.8, 0, [Math.PI / 2, 0, 0], { seg: 9 });
      b.beam([0, 7.95, 0], [0.16, 7.9, 0], 0.022, '#57504a');
      b.cyl(0.04, 0.17, 0.1, '#e0a53a', 0, 8.04, 0, [0, 0, 0], { seg: 16 });
      b.blob(0.055, '#c8503a', 0, 8.13, 0, [1, 1, 1], { rough: 0, plain: 1, d: few(b, 2, 1) });
      // the cleat, and the rope round it
      b.box(0.05, 0.3, 0.06, '#57504a', 0.15, 1.2, 0.02);
    });
    made(b, MT.CLOTH, () => {
      b.beam([0.15, 1.2, 0.03], [0.06, 7.8, 0], 0.012, '#f0e4c0', { seg: 4 });
      b.beam([0.17, 1.2, 0.06], [0.26, 7.8, 0], 0.012, '#f0e4c0', { seg: 4 });
      if (!b.far)
        for (const y of [1.1, 1.2, 1.3])
          b.add(
            new THREE.TorusGeometry(0.075, 0.016, 4, few(b, 12, 7)),
            '#f0e4c0',
            [0.15, y, 0.04],
            [Math.PI / 2, 0.3 * Math.sin(y * 20), 0]
          );
    });
    for (let i = 0; i < 8; i++) {
      const a = (i * TAU) / 8;
      stone(
        b,
        0.2 + 0.08 * Math.abs(Math.sin(i * 2.3)),
        [Math.cos(a) * 0.42, 0.08, Math.sin(a) * 0.42],
        [1.1, 0.85, 1],
        ['#9a8f82', '#b0a493', '#857c74'][i % 3]
      );
    }
    stone(b, 0.2, [0.2, 0.26, 0.16], [1.1, 0.7, 1], '#b0a493');
    // wedges
    W(b, () => {
      for (const a of [0.6, 2.7, 4.8])
        b.box(0.1, 0.42, 0.06, '#d9b078', Math.cos(a) * 0.17, 0.32, Math.sin(a) * 0.17, [
          Math.sin(a) * 0.25,
          -a + Math.PI / 2,
          0
        ]);
    });
    b.post(0.5, 0.5);
    b.post(0.13, 8);
    tuftOf(b, 0.5, 0, 0.4, 12, 0.4);
  }
};
