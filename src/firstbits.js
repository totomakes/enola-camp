// The small things of the First Camp: what lies along the paths, what you sit on, sleep in and play with. All of it mended, painted over and used for something else than it was made for.
import * as THREE from 'three';
import { Ring, MT } from './look.js';
import {
  TAU,
  on,
  slab,
  raw,
  plate,
  tuftOf,
  leafCloud,
  cloth,
  patch,
  rope,
  wrap,
  board,
  made,
  pick,
  rr,
  crateBox,
  drum,
  bottle,
  stormLamp,
  flower5,
  ROPE,
  DARK
} from './kit.js';
import { pallet } from './yard.js';
import { car, rack, weeds, wheel } from './cars.js';
import { clump } from './plants.js';
import { rowboat, oar } from './buildings.js';
import { carve, band } from './letters.js';

const BARK = ['#7a5038', '#6a4430', '#8a5c40'],
  PLANK = ['#a9774a', '#9a6a40', '#b88555'],
  PALE = '#dcb27c',
  P = (b, f) => made(b, MT.PAINT, f),
  M = (b, f) => made(b, MT.METAL, f),
  W = (b, f) => made(b, MT.WOOD, f),
  C = (b, f) => made(b, MT.CLOTH, f),
  N = (b, f) => made(b, MT.PLAIN, f),
  Bk = (b, f) => made(b, MT.BARK, f),
  V = (...a) => new THREE.Vector3(...a);
// how many corners: near on a computer, near on a phone, far off
export const few = (b, a, c, d) => (b.far ? d : b.constructor.lite ? c : a);
const cl = (v, a, c) => Math.min(c, Math.max(a, v));
// finding the skin of something sculpted again, to lay clothes and lines on it: S are its parts, as sculpt takes them
export const field = S => {
  S = S.flat(9);
  return (x, y, z) => {
    let d = 9;
    for (const s of S) {
      let e = s.f(x, y, z);
      const k = s.k;
      if (s.cut) {
        e = -e;
        const t = cl(0.5 - (0.5 * (d - e)) / k, 0, 1);
        d = d + (e - d) * t + k * t * (1 - t);
      } else if (e < d + k) {
        const t = cl(0.5 + (0.5 * (d - e)) / k, 0, 1);
        d = d + (e - d) * t - k * t * (1 - t);
      }
    }
    return d;
  };
};
// from outside towards o, against direction d: where the skin is, lifted by off
export const hit = (F, o, d, off = 0, far = 0.75) => {
  const l = Math.hypot(...d),
    q = d.map(v => v / l);
  let t = far;
  for (let i = 0; i < 40 && t > 0; i++) {
    const e = F(o[0] + q[0] * t, o[1] + q[1] * t, o[2] + q[2] * t) - off;
    if (e < 0.0012) break;
    t -= e * 0.85;
  }
  t = Math.max(t, 0);
  return o.map((v, i) => v + q[i] * t);
};
// a skin over f(u, v): u goes round, v goes up. col may be a function of the cell
export const hull = (b, f, nu, nv, col, o = {}) => {
  const by = {},
    Q = [],
    tone = [],
    // small things are made in one piece: every piece swells by its own hair's breadth, and between two colours a gap would show
    whole = o.whole && b.mt !== MT.LEAF,
    from = b.c.length;
  for (let i = 0; i <= nu; i++) {
    Q[i] = [];
    for (let j = 0; j <= nv; j++) Q[i][j] = f((o.open ? i : i % nu) / nu, j / nv);
  }
  const tri = (c, p, q, r) => {
    if (
      V(...q)
        .sub(V(...p))
        .cross(V(...r).sub(V(...p)))
        .lengthSq() < 1e-13
    )
      return;
    if (whole) tone.push(c);
    (by[whole ? '#ffffff' : c] ||= []).push(...p, ...(o.flip ? r : q), ...(o.flip ? q : r));
  };
  for (let i = 0; i < nu; i++)
    for (let j = 0; j < nv; j++) {
      const c = typeof col === 'function' ? col((i + 0.5) / nu, (j + 0.5) / nv) : col;
      if (!c) continue;
      tri(c, Q[i][j], Q[i][j + 1], Q[i + 1][j + 1]);
      tri(c, Q[i][j], Q[i + 1][j + 1], Q[i + 1][j]);
    }
  for (const c in by) raw(b, by[c], c, { vary: o.vary ?? 0.05, sway: o.sway, glow: o.glow });
  const known = {};
  tone.forEach((c, i) => {
    const k = (known[c] ||= new THREE.Color(c));
    for (let j = from + i * 9; j < from + i * 9 + 9; j += 3) {
      b.c[j] *= k.r;
      b.c[j + 1] *= k.g;
      b.c[j + 2] *= k.b;
    }
  });
};
const mixed = (a, c, t) => new THREE.Color(a).lerp(new THREE.Color(c), Math.min(1, Math.max(0, t))).getStyle();
// wood that burnt from v on, with no clean line between
export const charred = (col, at) => (u, v) =>
  mixed(col, '#1f1916', (v - at + 0.09 * Math.sin(u * TAU * 2 + 1) + 0.05 * Math.sin(u * TAU * 5)) * 4.5 + 0.5);
// ash: dark where the fire was, pale and dusty towards the stones
export const ashes = (u, v) =>
  mixed('#837b74', '#35302d', v * 0.95 + 0.16 * Math.sin(u * TAU * 3 + v * 5) + 0.1 * Math.sin(u * TAU * 7 - v * 9));
// a branch or a trunk along points, never quite round: r(v) is how thick. cut: pale sawn ends with their rings
export const limb = (b, pts, r, col, o = {}) => {
  const curve = new THREE.CatmullRomCurve3(pts.map(p => V(...p))),
    n = o.n ?? few(b, 12, 7, 6),
    m = o.m ?? few(b, pts.length * 3, pts.length + 1, pts.length),
    h = b.R() * 9,
    ref = o.ref || [0.31, 0.2, 0.93],
    F = Array.from({ length: m + 1 }, (_, j) => {
      const p = curve.getPoint(j / m),
        d = curve.getTangent(j / m),
        s = V(...ref)
          .cross(d)
          .normalize();
      return { p, d, s, t: s.clone().cross(d) };
    }),
    at = (u, j, k = 1, lift = 0) => {
      const q = F[j],
        a = u * TAU,
        w =
          (typeof r === 'function' ? r(j / m, a) : r) *
          k *
          (1 + (o.rough ?? 0.1) * (Math.sin(a * 3 + h + j * 0.7) * 0.6 + Math.sin(a * 5 - h * 2 + j * 1.9) * 0.5));
      return q.p
        .clone()
        .addScaledVector(q.s, Math.cos(a) * w)
        .addScaledVector(q.t, Math.sin(a) * w)
        .addScaledVector(q.d, lift)
        .toArray();
    };
  made(b, o.mt ?? MT.BARK, () => hull(b, (u, v) => at(u, Math.round(v * m)), n, m, col, { vary: o.vary ?? 0.1 }));
  if (o.cut)
    N(b, () => {
      for (const e of o.cut === 1 ? [0, 1] : [o.cut > 1 ? 1 : 0]) {
        const j = e ? m : 0,
          k = e ? 1 : -1,
          ringed = (a, c, lift, cl) =>
            hull(b, (u, v) => at(u, j, a + (c - a) * v, k * lift), n, 1, cl, { flip: !e, vary: 0.06 });
        ringed(1, 0, 0.002, o.pale || PALE);
        if (!b.far)
          for (const q of o.rings || few(b, [0.3, 0.55, 0.8], [0.45, 0.75]))
            ringed(q + 0.05, q - 0.03, 0.005, o.grain || '#a8703f');
      }
    });
  // a place on the bark: u round it, v along it, k how far out
  F.on = (u, v, k = 1) => {
    const j = Math.min(m - 1e-6, Math.max(0, v * m)),
      i = Math.floor(j),
      [p, q] = [at(u, i, k), at(u, i + 1, k)];
    return p.map((t, x) => t + (q[x] - t) * (j - i));
  };
  return F;
};
// a stuffed cushion with corners; sag: how far somebody has sat it in
export const pad = (b, w, h, d, p, rot, col, o = {}) =>
  C(b, () =>
    on(b, p, rot, () => {
      const e = o.e ?? 0.5,
        s = (v, k) => Math.sign(v) * Math.abs(v) ** k;
      hull(
        b,
        (u, v) => {
          const a = u * TAU,
            c = (v - 0.5) * Math.PI,
            k = Math.cos(c) < 1e-6 ? 0 : Math.cos(c) ** 0.45,
            x = s(Math.cos(a), e) * k,
            z = s(Math.sin(a), e) * k,
            y = s(Math.sin(c), 0.75);
          return [
            (x * w) / 2,
            (y * h) / 2 -
              (y > 0 ? (o.sag || 0) * Math.exp(-(x * x + z * z) * 2.2) : 0) +
              0.012 * Math.sin(x * 7 + z * 5),
            (z * d) / 2
          ];
        },
        few(b, 24, 14, 10),
        few(b, 9, 6, 4),
        col,
        { vary: 0.05 }
      );
    })
  );
export const stone = (b, r, p, s, col, flat = 0.55) =>
  made(b, MT.STONE, () => {
    const h = b.R() * 20;
    hull(
      b,
      (u, v) => {
        const a = u * TAU,
          c = (v - 0.5) * Math.PI,
          k = 1 + 0.16 * Math.sin(a * 2 + h + c) + 0.1 * Math.sin(a * 3 - h * 2 + c * 3);
        return [
          p[0] + Math.cos(a) * Math.cos(c) * r * s[0] * k,
          p[1] + (Math.max(-flat, Math.sin(c)) + 0.12 * Math.cos(c) * Math.sin(a * 2 + h)) * r * s[1],
          p[2] + Math.sin(a) * Math.cos(c) * r * s[2] * k
        ];
      },
      few(b, 15, 7, 6),
      few(b, 8, 4, 4),
      col,
      { vary: 0.14 }
    );
  });
// a toadstool that grew: a bent stalk, a cap with a rim, pale gills below and warts on top
const cap = (b, x, z, h, r, lean, col) => {
  const X = x + Math.cos(lean) * h * 0.28,
    Z = z + Math.sin(lean) * h * 0.28;
  N(b, () => {
    b.tube(
      [
        [x, -0.03, z],
        [x + (X - x) * 0.25, h * 0.45, z + (Z - z) * 0.25],
        [X, h, Z]
      ],
      r * 0.3,
      r * 0.2,
      '#efdcb8',
      { per: few(b, 2, 1, 1) }
    );
    on(b, [X, h, Z], [Math.sin(lean) * 0.32, 0, -Math.cos(lean) * 0.32], () => {
      const n = few(b, 18, 8, 6),
        t = few(b, 0, 1, 1)
          ? [
              [0.02, 0.7],
              [0.72, 0.42],
              [1, -0.06],
              [0.9, -0.14]
            ]
          : [
              [0.02, 0.7],
              [0.5, 0.56],
              [0.86, 0.22],
              [1, -0.06],
              [0.9, -0.14]
            ],
        at = T => (u, v) => {
          const q = T[Math.round(v * (T.length - 1))],
            a = u * TAU,
            k = 1 + 0.05 * Math.sin(a * 3 + h * 40);
          return [Math.cos(a) * q[0] * r * k, q[1] * r, Math.sin(a) * q[0] * r * k];
        };
      hull(b, at(t), n, t.length - 1, (u, v) => (v > 1 - 1 / (t.length - 1) ? '#e8b48a' : col), {
        flip: 1,
        vary: 0.08
      });
      hull(
        b,
        at([
          [0.9, -0.14],
          [0.18, 0.06]
        ]),
        n,
        1,
        u => (Math.floor(u * n) % 2 ? '#e9d3a6' : '#cfae7c'),
        { flip: 1 }
      );
      if (!b.far)
        for (const [a, q] of [
          [0.4, 0.45],
          [2.3, 0.55],
          [4.4, 0.5],
          [1.3, 0.82],
          [3.4, 0.84],
          [5.5, 0.8]
        ].slice(0, few(b, 6, 3)))
          b.add(
            new THREE.ConeGeometry(r * 0.13, r * 0.09, few(b, 5, 4)),
            '#fff3d8',
            [Math.cos(a + h * 9) * q * r, (q < 0.7 ? 0.59 : 0.33) * r, Math.sin(a + h * 9) * q * r],
            [Math.sin(a + h * 9) * q, 0, -Math.cos(a + h * 9) * q]
          );
    });
  });
};
export const green = (b, x, y, z, rx, rz, h = 0.05) =>
  made(b, MT.MOSS, () => {
    const q = b.R() * 9;
    hull(
      b,
      (u, v) => {
        const a = u * TAU,
          k = (1 - v) * (1 + 0.16 * Math.sin(a * 3 + q) + 0.1 * Math.sin(a * 5 - q));
        return [x + Math.cos(a) * rx * k, y + h * (1 - (1 - v) ** 2.4), z + Math.sin(a) * rz * k];
      },
      few(b, 13, 8, 6),
      few(b, 4, 2, 2),
      () => pick(b, ['#6f8a34', '#86a03e', '#7c9638']),
      { vary: 0.14 }
    );
  });
// a tyre with tread; paint: a ring of colour round its side. hub: a wheel in it
export const tyre4 = (b, x, y, z, rot, R, w, paint, hub) =>
  on(b, [x, y, z], rot, () => {
    const n = few(b, 36, 16, 10),
      T = [
        [0.58, -0.3],
        [0.66, -0.47],
        [0.86, -0.5],
        [1, -0.34],
        [1, 0.34],
        [0.86, 0.5],
        [0.66, 0.47],
        [0.58, 0.3]
      ];
    Bk(b, () =>
      hull(
        b,
        (u, v) => {
          const j = Math.round(v * 7),
            i = Math.round(u * n),
            [r, t] = T[j],
            tread = (j === 3 || j === 4) && (i + (j === 4 ? 1 : 0)) % 2 ? 0.955 : 1,
            a = u * TAU;
          return [Math.cos(a) * r * R * tread, Math.sin(a) * r * R * tread, t * w];
        },
        n,
        7,
        (u, v) => (paint && ((v > 0.14 && v < 0.28) || (v > 0.72 && v < 0.86)) ? paint : '#3a3634'),
        { vary: 0.1 }
      )
    );
    if (hub)
      M(b, () => {
        b.cyl(R * 0.6, R * 0.6, w * 0.4, paint || '#a89e8e', 0, 0, 0, [Math.PI / 2, 0, 0], { seg: few(b, 14, 8, 6) });
        b.cyl(R * 0.2, R * 0.2, w * 0.7, '#57504a', 0, 0, 0, [Math.PI / 2, 0, 0], { seg: few(b, 8, 6, 5) });
      });
  });
// a packing crate. k: which one, for its marks and its damage
export const chest = (b, s, x, y, z, yaw, k) =>
  on(b, [x, y + s / 2, z], yaw, () => {
    const h = s / 2,
      f = s * 0.14,
      cols = ['#c0935c', '#b0824c', '#cca06a', '#a87a46'],
      fr = ['#94663a', '#8a5c34', '#9c6e40', '#3f8f88'][k % 4];
    W(b, () => b.box(s * 0.88, s * 0.88, s * 0.88, '#54402e'));
    for (let q = 0; q < 5; q++)
      on(b, [0, 0, 0], q < 4 ? [0, (q * Math.PI) / 2, 0] : [-Math.PI / 2, 0, 0], () => {
        W(b, () => {
          for (let i = 0; i < 4; i++) {
            const w = (s - f) / 4,
              gone = q === (k % 2 ? 3 : 2) && i === 2;
            if (gone)
              // one board has been kicked in
              for (const e of [-1, 1])
                plate(
                  b,
                  [
                    [-w * 0.44, 0],
                    [w * 0.44, 0],
                    [w * 0.44, s * (e > 0 ? 0.2 : 0.34)],
                    [w * 0.1, s * (e > 0 ? 0.28 : 0.24)],
                    [-w * 0.2, s * (e > 0 ? 0.17 : 0.38)],
                    [-w * 0.44, s * 0.25]
                  ]
                    .map(p => [p[0] + (i - 1.5) * w, e * (-s * 0.43 + p[1])])
                    [e > 0 ? 'slice' : 'reverse'](),
                  h - 0.07,
                  h - 0.03,
                  cols[(i + k) % 4]
                );
            else
              b.box(w * 0.93, s * 0.88, 0.04, cols[(i * 3 + q + k) % 4], (i - 1.5) * w, 0, h - 0.05, [0, 0, 0], {
                vary: 0.08
              });
          }
          for (const e of [-1, 1]) {
            b.box(s * 1.005, f, 0.05, fr, 0, e * (h - f / 2), h - 0.012, [0, 0, 0], { vary: 0.07 });
            b.box(f, s - f * 2, 0.05, fr, e * (h - f / 2), 0, h - 0.012, [0, 0, 0], { vary: 0.07 });
          }
          if (q === 1 || q === 3) b.box(s * 1.02, f * 0.85, 0.045, fr, 0, 0, h - 0.014, [0, 0, 0.72], { vary: 0.07 });
        });
        nails(
          b,
          few(b, 1, 0, 0) ? [-1, 1].flatMap(e => [-1, 1].map(g => [e * (h - f / 2), g * (h - f / 2), h + 0.016])) : []
        );
        // stencils: this side up, except that it is not; and a cup for what might break
        if (q || k > 2 || b.far) return;
        on(b, [0, 0, h - 0.028], k === 1 ? Math.PI * 0 : 0, () => {
          if (k === 1)
            on(b, [-s * 0.02, 0, 0], [0, 0, Math.PI], () => {
              carve(b, 'UP', -s * 0.26, -s * 0.12, s * 0.22, s * 0.3, s * 0.026, '#3a2a20', 0.002, {
                flat: 1,
                thick: 0.004,
                gap: 0.08
              });
              P(b, () =>
                plate(
                  b,
                  [
                    [0.13, -0.12],
                    [0.19, -0.12],
                    [0.19, 0.03],
                    [0.25, 0.03],
                    [0.16, 0.16],
                    [0.07, 0.03],
                    [0.13, 0.03]
                  ].map(p => p.map(t => t * s)),
                  0.002,
                  0.006,
                  '#b8392c'
                )
              );
            });
          else if (k === 2) star(b, s * 0.2, '#b8392c', 0.002);
          else {
            carve(b, 'FRAGILE', -s * 0.33, s * 0.06, s * 0.14, s * 0.66, s * 0.016, '#a8332a', 0.002, {
              flat: 1,
              thick: 0.004,
              gap: 0.05
            });
            carve(b, 'ISH', -s * 0.14, -s * 0.2, s * 0.15, s * 0.28, s * 0.018, '#3a2a20', 0.002, {
              flat: 1,
              thick: 0.004,
              gap: 0.05,
              tilt: 2
            });
          }
        });
      });
  });
export const star = (b, r, col, z = 0.012, n = 5) =>
  P(b, () =>
    plate(
      b,
      Array.from({ length: n * 2 }, (_, i) => {
        const a = (i / (n * 2)) * TAU + Math.PI / 2,
          q = i % 2 ? r * 0.45 : r;
        return [Math.cos(a) * q, Math.sin(a) * q];
      }),
      z,
      z + 0.008,
      col
    )
  );
// a bound joint: string round two sticks
export const bind = (b, x, y, z, r, n = 3) => wrap(b, x, y, z, r, few(b, n, Math.min(2, n), 1), ROPE, 0.02);
const nails = (b, L) =>
  b.far ||
  M(b, () => {
    for (const [x, y, z, r = [Math.PI / 2, 0, 0]] of L) b.cyl(0.011, 0.014, 0.012, '#3c3430', x, y, z, r, { seg: 5 });
  });

export const FIRSTBITS = {
  // ---- along the paths
  'kerb-log': b => {
    const c = pick(b, BARK),
      F = limb(
        b,
        [
          [-0.47, 0.03, 0.01],
          [-0.15, 0.05, -0.025],
          [0.2, 0.035, 0.02],
          [0.48, 0.045, 0]
        ],
        v => 0.082 - 0.016 * v,
        c,
        { n: few(b, 11, 6, 5), m: few(b, 7, 3, 2), rough: 0.14, cut: 1, ref: [0, 1, 0.1] }
      );
    // moss creeps in from one end: thick in the middle, torn at the edge, and a few crumbs of it ahead of the rest
    if (!b.far)
      made(b, MT.MOSS, () => {
        const h = b.R() * 9,
          n = few(b, 17, 6),
          k = few(b, 4, 2),
          creep = (v0, v1, mid, wide, lift, n2, col = '#7f9a3a') =>
            hull(
              b,
              (x, y) => {
                const e = Math.sin(Math.PI * (v0 < 0.02 ? 0.18 + 0.82 * y : y)) ** 0.42,
                  i = y * n2,
                  q = x < 0.5 ? 0 : 1.7,
                  w =
                    wide *
                    e *
                    (1 - 0.3 * y * (v0 < 0.02 ? 1 : 0)) *
                    (1 + (0.42 * Math.sin(i * 2.4 + h + q) + 0.26 * Math.sin(i * 4.3 - h + q * 2)) * (1 - 0.8 * y * y));
                return F.on(
                  mid + (x - 0.5) * 2 * w,
                  v0 + (v1 - v0) * y,
                  1.01 + lift * (1 - (x * 2 - 1) ** 4) * (0.5 + 0.5 * e)
                );
              },
              k,
              n2,
              col,
              { open: 1, flip: 0, vary: 0.1 }
            );
        creep(0.005, 0.64, 0.5, 0.17, 0.16, n);
        if (few(b, 1, 0)) {
          creep(0.7, 0.79, 0.43, 0.055, 0.12, 5, '#93aa46');
          creep(0.8, 0.85, 0.56, 0.035, 0.1, 4);
          creep(0.3, 0.42, 0.8, 0.05, 0.12, 5);
        }
      });
    // where a branch was sawn off
    if (!b.far)
      limb(
        b,
        [
          [0.14, 0.06, 0.02],
          [0.19, 0.15, 0.06]
        ],
        0.034,
        c,
        { n: few(b, 7, 5), m: 1, cut: 2, rough: 0.05 }
      );
    tuftOf(b, 0.3, 0, 0.09, 8, 0.15);
  },
  'kerb-stone': b => {
    const q = b.R() * 3;
    stone(b, 0.15, [-0.25, 0.04, 0.02], [1.25, 0.8, 0.95], '#9a8f82');
    stone(b, 0.12, [0.03, 0.03, -0.03], [1, 0.72, 1.1], '#c4b394');
    stone(b, 0.165, [0.3, 0.05, 0.02], [1.05, 0.86, 1], '#827c7a');
    // one of them has been painted
    if (!b.far && !b.constructor.lite)
      on(b, [0.03, 0.095, -0.03], [-Math.PI / 2, 0, q], () =>
        P(b, () => {
          b.cyl(0.055, 0.06, 0.012, '#d9482e', 0, 0, 0.012, [Math.PI / 2, 0, 0], { seg: few(b, 12, 7) });
          for (const [x, y] of [
            [0.02, 0.02],
            [-0.025, 0.012],
            [0.008, -0.028]
          ])
            b.cyl(0.012, 0.012, 0.01, DARK, x, y, 0.016, [Math.PI / 2, 0, 0], { seg: 5 });
        })
      );
    tuftOf(b, 0.16, 0, 0.08, few(b, 10, 7, 7), 0.16);
  },
  'kerb-cap': b => {
    const c = pick(b, ['#d23a26', '#dc5526', '#c9302c']);
    cap(b, -0.1, 0.03, 0.2, 0.12, 2.6, c);
    cap(b, 0.07, -0.02, 0.13, 0.088, -0.4, c);
    cap(b, 0.02, 0.12, 0.07, 0.055, 1.2, c);
    if (few(b, 1, 0, 0)) cap(b, 0.24, 0.05, 0.085, 0.066, 0.2, c);
    green(b, 0.04, -0.01, 0.03, 0.27, 0.15, 0.045);
    tuftOf(b, 0.14, 0.01, -0.07, 8, 0.15);
  },
  // ---- to sit on
  couch: b => {
    const c = '#7f9440',
      d = '#66792f',
      e = '#90a552';
    // the frame under the cloth, with the apron hanging lower on one side
    C(b, () => {
      b.box(2.1, 0.26, 0.84, d, 0, 0.29, 0);
      b.box(2.06, 0.78, 0.16, d, 0, 0.72, -0.44, [-0.06, 0, 0]);
    });
    W(b, () => {
      b.box(2.16, 0.07, 0.9, '#6b432c', 0, 0.155, 0);
      for (const [x, z] of [
        [-0.95, 0.35],
        [-0.95, -0.35],
        [0.95, -0.35]
      ])
        b.cyl(0.055, 0.035, 0.16, '#54321f', x, 0.07, z, [0, 0, 0], { seg: few(b, 10, 6, 5) });
    });
    // the fourth leg is two bricks and a book
    made(b, MT.STONE, () => {
      b.box(0.24, 0.07, 0.13, '#b0583f', 0.95, 0.035, 0.35, [0, 0.2, 0]);
      b.box(0.24, 0.06, 0.13, '#9d4c36', 0.94, 0.1, 0.35, [0, -0.15, 0]);
    });
    P(b, () => b.box(0.2, 0.03, 0.16, '#3f7f88', 0.95, 0.135, 0.35, [0, 0.4, 0]));
    pad(b, 0.98, 0.26, 0.86, [-0.5, 0.52, 0.06], [0.04, 0.02, 0], e, { sag: 0.1 });
    pad(b, 0.98, 0.24, 0.86, [0.5, 0.51, 0.07], [0.05, -0.03, 0.02], c, { sag: 0.05 });
    pad(b, 0.98, 0.7, 0.28, [-0.5, 0.92, -0.3], [-0.2, 0.03, 0.03], c, { e: 0.45 });
    pad(b, 0.98, 0.66, 0.28, [0.5, 0.9, -0.3], [-0.22, -0.02, -0.04], e, { e: 0.45 });
    for (const q of [-1, 1]) {
      pad(b, 0.3, 0.62, 0.98, [q * 1.1, 0.5, -0.02], [0, 0, 0], d, { e: 0.35 });
      limb(
        b,
        [
          [q * 1.1, 0.78, -0.5],
          [q * 1.11, 0.8, 0],
          [q * 1.1, 0.77, 0.47]
        ],
        v => 0.15 + 0.02 * Math.sin(v * 3),
        c,
        { mt: MT.CLOTH, rough: 0.03, cut: 2, pale: e, grain: d, m: few(b, 5, 3, 2), n: few(b, 14, 9, 7) }
      );
    }
    // buttons, one of them gone with its stuffing out
    N(b, () => {
      for (const [x, y] of [
        [-0.72, 1],
        [-0.3, 1.01],
        [0.3, 0.98]
      ])
        b.cyl(0.03, 0.03, 0.02, '#e0a53a', x, y, -0.155, [1.37, 0, 0], { seg: few(b, 9, 6, 5) });
      if (!b.far)
        for (let i = 0; i < 3; i++)
          b.blob(0.045, '#f3e6c8', -0.06 + i * 0.05, 0.63 + (i % 2) * 0.025, 0.42, [1, 0.8, 0.8], {
            rough: 0.5,
            d: 1,
            plain: 1
          });
    });
    // a blanket of squares, thrown over the back and half down the front
    const sq = ['#d9642e', '#f2dcae', '#3f8f88', '#e0a53a', '#b8453a'];
    cloth(
      b,
      (u, v) => {
        // over the back, down the cushion and out across the seat
        const way = [
            [0.86, -0.58],
            [1.12, -0.565],
            [1.285, -0.47],
            [1.3, -0.34],
            [1.17, -0.16],
            [0.98, -0.095],
            [0.76, -0.05],
            [0.68, 0.06],
            [0.672, 0.3],
            [0.6, 0.52],
            [0.42, 0.55]
          ],
          t = v * 9.999,
          i = Math.floor(t),
          k = t - i,
          [p, q] = [way[i], way[i + 1]];
        return [
          0.2 + 0.66 * u + 0.05 * v + 0.02 * Math.sin(v * 9),
          p[0] + (q[0] - p[0]) * k + 0.008 * Math.sin(u * 11 + v * 5),
          p[1] + (q[1] - p[1]) * k + 0.008 * Math.sin(u * 13)
        ];
      },
      few(b, 10, 5, 5),
      few(b, 20, 10, 10),
      (u, v) => sq[(Math.floor(u * 5) * 2 + Math.floor(v * 10) * 3) % 5],
      { th: 0.014, as: 1, sway: 0.004 }
    );
    pad(b, 0.42, 0.4, 0.17, [-0.83, 0.82, 0.02], [-0.35, 0.45, 0.25], (u, v) =>
      Math.floor(v * 7) % 2 ? '#c8503a' : '#f2dcae'
    );
    tuftOf(b, -1.05, 0, 0.42, few(b, 12, 7, 7), 0.3);
    tuftOf(b, 0.5, 0, -0.5, few(b, 12, 7, 7), 0.34);
    b.solid(2.5, 0.62, 0.95);
    b.solid(2.5, 1.1, 0.3, 0, 0, -0.42);
  },
  bench: b => {
    // two rounds of a trunk, and whatever boards were left
    for (const q of [-1, 1]) {
      limb(
        b,
        [
          [q * 0.78, -0.03, 0.02],
          [q * 0.79, 0.2, 0.01],
          [q * 0.78, 0.42, 0.02]
        ],
        v => 0.2 - 0.025 * v,
        BARK[q > 0 ? 0 : 1],
        { m: few(b, 4, 2, 1), rough: 0.12, cut: 2 }
      );
      W(b, () => board(b, [q * 0.8, 0.02, -0.28], [q * 0.83, 1.12, -0.45], 0.11, 0.07, '#7c4a30'));
    }
    W(b, () => {
      for (const [l, z, c, x, t] of [
        [2.2, -0.17, '#b5683c', 0, 0.01],
        [2.06, 0.015, '#3f8f88', 0.05, -0.012],
        [2.24, 0.2, '#c58a50', -0.03, 0.006]
      ])
        b.box(l, 0.06, 0.17, c, x, 0.455, z, [0, t, t * 0.5], { vary: 0.08 });
      b.box(2.1, 0.2, 0.05, '#c9783f', 0.02, 0.72, -0.35, [-0.16, 0, 0.012], { vary: 0.08 });
      b.box(1.92, 0.17, 0.05, '#e0a53a', -0.06, 0.98, -0.39, [-0.16, 0, -0.03], { vary: 0.08 });
    });
    on(b, [-0.06, 0.98, -0.36], [-0.16, 0, -0.03], () =>
      carve(b, 'SIT', -0.34, -0.065, 0.13, 0.62, 0.017, '#4b2a1c', 0.003, {
        flat: 1,
        thick: 0.004,
        gap: 0.07,
        tilt: 1.4
      })
    );
    on(b, [0.68, 0.72, -0.32], [-0.16, 0, 0.3], () => star(b, 0.075, '#fff0cc'));
    nails(
      b,
      [-0.8, 0.82].flatMap(x => [
        [x, 0.49, -0.17, [0, 0, 0]],
        [x, 0.49, 0.02, [0, 0, 0]],
        [x, 0.49, 0.2, [0, 0, 0]],
        [x, 0.74, -0.32],
        [x, 0.98, -0.36]
      ])
    );
    pad(
      b,
      0.5,
      0.11,
      0.44,
      [0.45, 0.53, 0.02],
      [0, 0.2, 0],
      (u, v) => (v > 0.5 && Math.floor(u * 8) % 2 ? '#f2dcae' : '#c8503a'),
      {
        sag: 0.03
      }
    );
    bind(b, -0.8, 0.86, -0.41, 0.075, 3);
    tuftOf(b, -0.8, 0, 0.24, few(b, 12, 7, 7), 0.3);
    green(b, 0.84, -0.01, 0.2, 0.2, 0.12, 0.09);
    b.solid(2.2, 0.48, 0.55);
    b.solid(2.2, 1.05, 0.12, 0, 0, -0.37);
  },
  stool: b => {
    // a slice of trunk with a split in it, on three and a half branches
    limb(
      b,
      [
        [0, 0.6, 0],
        [0, 0.665, 0.002],
        [0, 0.73, 0]
      ],
      // worn round above and below, and smooth where the legs go over the edge
      (v, a) => 0.262 * (1 - 0.13 * Math.abs(v * 2 - 1) ** 3.2) * (1 - 0.06 * Math.exp(-(((a - 1.1) / 0.14) ** 2))),
      (u, v) => (v > 0.84 ? '#c08a58' : '#80553a'),
      {
        m: few(b, 8, 4, 1),
        n: few(b, 34, 16, 8),
        rough: 0.022,
        cut: 1,
        pale: '#e0b47c',
        grain: '#a0622f',
        rings: few(b, [0.16, 0.32, 0.48, 0.64, 0.8, 0.93], [0.3, 0.6, 0.88], [0.5])
      }
    );
    b.far ||
      N(b, () =>
        on(b, [0, 0.737, 0], [-Math.PI / 2, 0, 0], () =>
          band(
            b,
            [
              [0.1, -0.215],
              [0.05, -0.1],
              [0.02, -0.01]
            ],
            0.011,
            0,
            0.004,
            '#3a2216',
            { flat: 1 }
          )
        )
      );
    const way = [0, 1, 2, 3].map(i => {
        const a = (i * TAU) / 4 + 0.6,
          c = Math.cos(a),
          s = Math.sin(a),
          k = i === 2 ? 0.05 : -0.05;
        return [
          [c * 0.27, 0, s * 0.27],
          [c * 0.2 + s * k, 0.34, s * 0.2 - c * k],
          [c * 0.14, 0.63, s * 0.14]
        ];
      }),
      at = (i, y) => new THREE.CatmullRomCurve3(way[i % 4].map(p => V(...p))).getPoint(y / 0.63).toArray();
    for (const [i, w] of way.entries()) {
      limb(
        b,
        w,
        v => 0.036 - 0.006 * v,
        // one of them wears a striped sock
        (u, v) =>
          i || v > 0.38
            ? ['#9a6a44', '#8a5c40', '#a87850', '#8a5c40'][i]
            : ['#c8503a', '#f2dcae', '#3f8f88'][Math.floor(v * 8) % 3],
        { n: few(b, 9, 5, 5), m: i ? few(b, 5, 2, 1) : few(b, 8, 8, 4), rough: 0.08 }
      );
      if (!b.far) {
        const y = 0.24 + (i % 2) * 0.07,
          p = at(i, y);
        Bk(b, () => b.beam(p, at(i + 1, y), 0.018, '#7a5038', { seg: 6 }));
        wrap(b, ...p, 0.034, few(b, 3, 1, 1), ROPE, 0.011);
      }
    }
    b.post(0.26, 0.72);
  },
  'camp-chair': b => {
    // a folding chair whose cloth gave up long ago; the new one is an old windbreak
    const k = ['#b5683c', '#a25a34'],
      st = (b, a, c, r = 0.021) => W(b, () => b.beam(a, c, r, pick(b, k), { seg: 8 }));
    for (const q of [-1, 1]) {
      st(b, [q * 0.34, 0, 0.28], [q * 0.35, 0.72, 0.28], 0.024);
      st(b, [q * 0.34, 0, -0.28], [q * 0.36, 1.16, -0.33], 0.024);
      st(b, [q * 0.33, 0.03, 0.27], [q * 0.33, 0.03, -0.27], 0.018);
      W(b, () => b.box(0.085, 0.035, 0.68, '#c98a52', q * 0.355, 0.735, -0.01, [0.02, q * 0.03, 0]));
    }
    for (const z of [-0.255, 0.255]) {
      st(b, [-0.34, 0.05, z], [0.31, 0.48, z + 0.01], 0.018);
      st(b, [0.34, 0.05, z - 0.03], [-0.31, 0.48, z - 0.02], 0.018);
      M(b, () => b.cyl(0.022, 0.022, 0.05, '#8d8478', 0, 0.265, z, [Math.PI / 2, 0, 0], { seg: few(b, 9, 6, 5) }));
    }
    st(b, [-0.34, 0.49, 0.28], [0.34, 0.49, 0.28], 0.018);
    st(b, [-0.34, 0.49, -0.28], [0.34, 0.49, -0.28], 0.018);
    const hue = ['#3f8f88', '#f2dcae', '#d9642e', '#f2dcae'],
      n = few(b, 12, 8, 8);
    const seat = (u, v) => [
        -0.325 + 0.65 * u,
        0.51 - 0.11 * Math.sin(u * Math.PI) * (0.55 + 0.45 * Math.sin(v * Math.PI)),
        -0.28 + 0.56 * v
      ],
      back = (u, v) => [
        -0.36 + 0.72 * u,
        1.13 - 0.38 * v + 0.03 * (v - 0.5) * Math.sin(u * 6),
        -0.325 - 0.075 * Math.sin(u * Math.PI) + 0.03 * v
      ];
    cloth(b, seat, n, few(b, 7, 4, 2), u => hue[Math.floor(u * 8) % 4], { th: 0.01, as: 1 });
    cloth(b, back, n, few(b, 5, 3, 2), u => hue[Math.floor(u * 8) % 4], { th: 0.01, as: 1 });
    if (!b.far) {
      // seams turned round the sticks, a patch, and a string that holds where a screw should
      C(b, () => {
        for (const q of [-1, 1])
          b.add(
            new THREE.CylinderGeometry(0.036, 0.036, 0.37, few(b, 10, 6)),
            q > 0 ? hue[1] : hue[0],
            [q * 0.358, 0.945, -0.317],
            [0.05, 0, 0]
          );
      });
      wrap(b, -0.352, 0.68, 0.28, 0.036, few(b, 3, 2), ROPE, 0.014);
      // a tin for a cup, screwed to the arm
      M(b, () => {
        b.add(new Ring(0.05, 0.006, 4, 12), '#8d8478', [0.455, 0.735, 0.2], [Math.PI / 2, 0, 0]);
        b.cyl(0.046, 0.042, 0.13, '#c8503a', 0.455, 0.735, 0.2, [0, 0, 0], { seg: few(b, 12, 8) });
        b.cyl(0.04, 0.04, 0.004, '#54321f', 0.455, 0.801, 0.2, [0, 0, 0], { seg: few(b, 12, 8) });
      });
      on(b, [0, 0.96, -0.368], [0.08, 0, 0], () => star(b, 0.1, '#b8402a', 0.03));
    }
    b.solid(0.68, 0.5, 0.6);
  },
  'picnic-a': b => {
    W(b, () => {
      for (const [i, l] of [2.1, 1.98, 2.16, 2.04, 2.1].entries())
        b.box(
          l,
          0.055,
          0.17,
          i === 3 ? '#4f9a92' : PLANK[i % 3],
          [0, 0.05, -0.02, 0.03, 0][i],
          0.78,
          -0.36 + i * 0.18,
          [0, [0.004, -0.008, 0.006, 0, -0.005][i], 0],
          {
            vary: 0.1
          }
        );
      for (const q of [-1, 1]) {
        for (const k of [0, 1])
          b.box(
            2.1 - k * 0.12,
            0.05,
            0.16,
            k && q > 0 ? '#d0683a' : PLANK[(k + 1) % 3],
            0,
            0.46,
            q * (0.72 + k * 0.17),
            [0, q * 0.008, 0],
            {
              vary: 0.1
            }
          );
        b.box(0.08, 0.07, 1.8, '#7c4e30', q * 0.75, 0.41, 0);
        b.box(0.08, 0.07, 0.86, '#7c4e30', q * 0.75, 0.72, 0);
        for (const s of [-1, 1]) board(b, [q * 0.79, 0, s * 0.72], [q * 0.79, 0.75, s * 0.24], 0.1, 0.07, '#8a5a38');
      }
    });
    // a checked cloth that is too short and hangs over one side
    const f = (u, v) => {
      const z = -0.32 + 0.98 * v;
      return [
        -0.52 + 1 * u + 0.03 * Math.sin(v * 5),
        z < 0.45 ? 0.822 + 0.006 * Math.sin(u * 20 + v * 9) : 0.822 - (z - 0.45) * 1.5,
        z < 0.45 ? z : 0.455 + 0.05 * Math.sin(u * 9) * (z - 0.45) * 4 + 0.01
      ];
    };
    cloth(
      b,
      f,
      few(b, 12, 10, 5),
      few(b, 12, 10, 5),
      (u, v) => ((Math.floor(u * 10) + Math.floor(v * 10)) % 2 ? '#c8402f' : '#f7e8c8'),
      {
        th: 0.006,
        as: 1,
        sway: 0.004
      }
    );
    P(b, () => {
      for (const [x, z, c] of [
        [-0.3, 0.1, '#f0e6d0'],
        [0.25, -0.12, '#4f78b8']
      ]) {
        b.cyl(0.15, 0.1, 0.022, c, x, 0.845, z, [0.02, 0, 0], { seg: few(b, 18, 10, 7) });
        b.cyl(0.1, 0.1, 0.006, '#fff6e2', x, 0.858, z, [0.02, 0, 0], { seg: few(b, 16, 9, 6) });
      }
    });
    N(b, () => {
      // a hot dog with a bite out of it, and half a melon
      b.blob(0.075, '#d9a050', -0.3, 0.885, 0.1, [1.6, 0.6, 0.8], { rough: 0.1 });
      b.beam([-0.43, 0.915, 0.1], [-0.16, 0.915, 0.11], 0.026, '#b23c26', { seg: 8 });
      on(b, [0.25, 0.862, -0.12], [0, 0.6, 0], () => {
        const a = [],
          s = few(b, 9, 6, 5);
        for (const [r, c, z] of [
          [0.13, '#3f7a35', 0.03],
          [0.118, '#f4edc6', 0.0315],
          [0.108, '#e04a3c', 0.033]
        ]) {
          const p = Array.from({ length: s + 1 }, (_, i) => [
            Math.cos((i / s) * Math.PI) * r,
            Math.sin((i / s) * Math.PI) * r
          ]);
          plate(b, p, -z, z, c);
          a.push(p);
        }
        if (!b.far)
          for (const [x, y] of [
            [-0.05, 0.03],
            [0.03, 0.06],
            [0.06, 0.02],
            [-0.01, 0.025]
          ])
            for (const q of [-1, 1]) b.box(0.01, 0.018, 0.004, DARK, x, y, q * 0.0345);
      });
    });
    // a jar of flowers, two tins to drink from and the red bottle
    made(b, 1.1, () =>
      b.cyl(0.055, 0.06, 0.14, '#a9d0c8', 0.72, 0.88, -0.08, [0, 0, 0], { seg: few(b, 12, 8, 6), glow: 0.1 })
    );
    for (const [i, c] of ['#f0b83a', '#d9482e', '#f2dcae'].entries()) {
      const a = i * 2.1,
        X = 0.72 + Math.cos(a) * 0.08,
        Z = -0.08 + Math.sin(a) * 0.08,
        Y = 1.1 + (i % 2) * 0.08;
      N(b, () => b.beam([0.72, 0.86, -0.08], [X, Y, Z], 0.007, '#5b7a35', { seg: 4 }));
      flower5(b, X, Y, Z, 0.06, c, [Math.cos(a) * 0.5, 1, Math.sin(a) * 0.5]);
    }
    M(b, () => {
      for (const [x, z, c] of [
        [-0.62, -0.12, '#3f8f88'],
        [0.02, 0.24, '#e0803a']
      ]) {
        b.cyl(0.05, 0.045, 0.12, c, x, 0.87, z, [0, 0, 0], { seg: few(b, 12, 8, 6) });
        b.far || b.add(new Ring(0.032, 0.008, 4, 8), c, [x + 0.065, 0.875, z], [0, 0, 0]);
      }
    });
    P(b, () => {
      b.cyl(0.055, 0.06, 0.2, '#c8402c', 0.47, 0.91, 0.13, [0, 0, 0], { seg: few(b, 12, 8, 6) });
      b.cyl(0.012, 0.05, 0.1, '#c8402c', 0.47, 1.06, 0.13, [0, 0, 0], { seg: few(b, 10, 7, 5) });
      b.cyl(0.0605, 0.0615, 0.07, '#f7e8c8', 0.47, 0.9, 0.13, [0, 0, 0], { seg: few(b, 12, 8, 6) });
    });
    nails(
      b,
      [-0.75, 0.75].flatMap(x => [-0.36, -0.18, 0, 0.18, 0.36].map(z => [x, 0.81, z, [0, 0, 0]]))
    );
    tuftOf(b, -0.8, 0, 0.66, few(b, 12, 7, 7), 0.32);
    tuftOf(b, 0.82, 0, -0.7, few(b, 12, 7, 7), 0.28);
    b.solid(2.1, 0.8, 0.9, 0, -1, 0);
    for (const q of [-1, 1]) b.solid(2.1, 0.48, 0.34, 0, -1, q * 0.8);
  },
  // ---- what the camp is lit, fed and waved at with
  dish: b => {
    // it catches no programmes any more. Somebody turned it into a sun
    M(b, () => {
      b.cyl(0.045, 0.06, 1.3, '#a89e8e', 0, 0.68, 0, [0, 0, 0], { seg: few(b, 10, 6, 5) });
      b.beam([0, 1.28, 0], [0, 1.5, 0.05], 0.05, '#7d766d', { seg: 8 });
      b.box(0.16, 0.16, 0.1, '#6b635a', 0, 1.45, 0.03, [0.75, 0.3, 0]);
    });
    limb(
      b,
      [
        [0, -0.05, 0],
        [0.01, 0.07, 0],
        [0, 0.2, 0.01]
      ],
      v => 0.24 - 0.05 * v,
      '#7a5038',
      { m: few(b, 3, 2, 1), cut: 2, rough: 0.12 }
    );
    on(b, [0, 1.55, 0.08], [0.95, 0.3, 0], () => {
      const n = few(b, 32, 16, 16),
        y = r => 0.66 * r * r,
        bowl = (r0, r1, lift, col, flip) =>
          hull(
            b,
            (u, v) => {
              const r = r0 + (r1 - r0) * v,
                a = u * TAU;
              return [Math.cos(a) * r, y(r) + lift, Math.sin(a) * r];
            },
            n,
            few(b, 3, 2, 1),
            col,
            { flip, vary: 0.05 }
          );
      P(b, () => {
        bowl(0, 0.34, 0.02, '#f4c23c');
        bowl(0.34, 0.68, 0.02, u => (Math.floor(u * 16) % 2 ? '#e8742e' : '#f7e2b0'));
        // back to front and left unpainted, with rust round the bolts
        M(b, () => bowl(0, 0.68, -0.015, (u, v) => (v < 0.3 ? '#96593a' : '#b8ae9a'), 1));
        b.add(new Ring(0.68, 0.016, 4, n), '#8d8478', [0, y(0.68), 0], [Math.PI / 2, 0, 0]);
      });
      on(b, [0, 0.055, 0], [-Math.PI / 2, 0, 0], () =>
        P(b, () => {
          band(
            b,
            Array.from({ length: 9 }, (_, i) => {
              const a = Math.PI + 0.35 + (i / 8) * (Math.PI - 0.7);
              return [Math.cos(a) * 0.19, Math.sin(a) * 0.19 + 0.03];
            }),
            0.018,
            0,
            0.02,
            '#54321f'
          );
          for (const q of [-1, 1])
            b.cyl(0.03, 0.034, 0.02, '#54321f', q * 0.1, 0.1, 0.012, [Math.PI / 2, 0, 0], { seg: few(b, 10, 6) });
        })
      );
      M(b, () => {
        for (let i = 0; i < 3; i++) {
          const a = (i * TAU) / 3 + 0.5;
          b.beam([Math.cos(a) * 0.62, 0.27, Math.sin(a) * 0.62], [0, 0.72, 0], 0.012, '#7d766d', { seg: 5 });
        }
        // a tin where the clever part used to be
        b.cyl(0.07, 0.07, 0.15, '#c8503a', 0, 0.74, 0, [0, 0, 0], { seg: few(b, 14, 8, 6) });
        b.cyl(0.071, 0.071, 0.07, '#f7e8c8', 0, 0.74, 0, [0, 0, 0], { seg: few(b, 14, 8, 6) });
      });
    });
    // the lead, wound down the pole and away
    made(b, MT.PLAIN, () =>
      b.tube(
        Array.from({ length: few(b, 15, 8, 5) }, (_, i, n = few(b, 15, 8, 5) - 1) => {
          const t = i / n,
            a = t * 9;
          return t > 0.99 ? [0.34, 0.02, 0.2] : [Math.cos(a) * 0.07, 1.4 - t * 1.15, Math.sin(a) * 0.07];
        }),
        0.011,
        0.011,
        '#2f2a28',
        { per: few(b, 3, 1, 1) }
      )
    );
    tuftOf(b, -0.2, 0, 0.16, 12, 0.28);
    b.post(0.14, 1.6);
  },
  flag: b => {
    // three things that were never one pole
    M(b, () => {
      b.cyl(0.042, 0.05, 2.1, '#b0a798', 0, 1.05, 0, [0, 0, 0], { seg: few(b, 12, 7, 5) });
      b.cyl(0.02, 0.06, 0.14, '#e0a53a', 0.06, 4.46, 0.02, [0, 0, 0], { seg: few(b, 12, 7, 5) });
    });
    limb(
      b,
      [
        [0.05, 1.75, 0.02],
        [0.04, 3, 0.04],
        [0.06, 4.42, 0.02]
      ],
      v => 0.046 - 0.014 * v,
      '#9a6a44',
      { m: few(b, 20, 6, 2), n: few(b, 14, 8, 5), rough: 0.03, mt: MT.WOOD, vary: 0.012 }
    );
    wrap(b, 0.025, 1.86, 0.01, 0.07, few(b, 4, 2, 1), ROPE, 0.02);
    wrap(b, 0.025, 2.04, 0.01, 0.07, few(b, 3, 2, 1), ROPE, 0.02);
    tyre4(b, 0, 0.1, 0, [Math.PI / 2, 0, 0], 0.34, 0.2, '#e0a53a');
    for (const [x, z, r] of [
      [0.12, 0.06, 0.1],
      [-0.1, 0.09, 0.11],
      [0.01, -0.12, 0.11]
    ])
      stone(b, r, [x, 0.15, z], [1, 0.8, 1], pick(b, ['#9a8f82', '#c4b394', '#827c7a']));
    rope(b, [0.02, 4.2, 0.03], [0.03, 2.1, 0.075], 0, 0.008, ROPE, few(b, 4, 2, 1));
    b.post(0.1, 4);
  },
  'pole-bulbs': b => {
    limb(
      b,
      [
        [0, -0.05, 0],
        [0.05, 1.2, 0.02],
        [-0.02, 2.5, -0.02],
        [0, 3.86, 0]
      ],
      v => 0.13 - 0.045 * v,
      (u, v) => (v > 0.5 && v < 0.75 ? (Math.floor(v * 16) % 2 ? '#f2dcae' : '#c8503a') : '#a8703f'),
      { n: few(b, 11, 6, 5), m: few(b, 16, 8, 4), cut: 2, rough: 0.09, ref: [0, 0.1, 1] }
    );
    wrap(b, 0, 3.55, 0, 0.105, few(b, 4, 1, 1), ROPE, 0.026);
    // a tin with its bottom cut out makes a lampshade
    M(b, () => {
      b.tube(
        [
          [0, 3.68, 0],
          [0.16, 3.82, 0],
          [0.3, 3.76, 0]
        ],
        0.014,
        0.014,
        '#4a3a32',
        { per: few(b, 3, 1, 1) }
      );
      hull(
        b,
        (u, v) => {
          const a = u * TAU,
            r = [0.03, 0.06, 0.13][Math.round(v * 2)];
          return [0.31 + Math.cos(a) * r, [3.77, 3.75, 3.62][Math.round(v * 2)], Math.sin(a) * r];
        },
        few(b, 14, 8, 6),
        2,
        '#3f8f88',
        { flip: 1 }
      );
    });
    made(b, 1, () =>
      b.add(
        new THREE.SphereGeometry(0.066, few(b, 12, 6, 5), few(b, 8, 4, 3)),
        '#ffd58a',
        [0.31, 3.6, 0],
        [0, 0, 0],
        [1, 1.25, 1],
        0,
        7,
        0
      )
    );
    b.post(0.16, 3.8);
    tuftOf(b, 0.15, 0, 0.1, 9, 0.35);
  },
  'street-lamp': b => {
    const g = '#5f8a80',
      n = few(b, 14, 8, 6);
    M(b, () => {
      // a cast foot with a little door, the fluted part, then the pole
      hull(
        b,
        (u, v) => {
          const T = [
              [0.34, 0],
              [0.34, 0.1],
              [0.24, 0.2],
              [0.21, 0.3],
              [0.17, 1.35],
              [0.21, 1.42],
              [0.21, 1.5],
              [0.1, 1.62],
              [0.075, 6.3]
            ],
            [r, y] = T[Math.round(v * 8)],
            a = u * TAU;
          return [Math.cos(a) * r, y, Math.sin(a) * r];
        },
        n,
        8,
        (u, v) => (v < 0.25 ? '#8a6a4a' : v > 0.6 && v < 0.8 ? '#c9a04a' : g),
        { flip: 1, vary: 0.08 }
      );
      b.box(0.16, 0.5, 0.03, '#d0683a', 0, 0.78, 0.19, [-0.04, 0, 0.05]);
      b.tube(
        [
          [0, 6.25, 0],
          [0.16, 6.66, 0],
          [0.6, 6.82, 0],
          [1.05, 6.66, 0]
        ],
        0.05,
        0.045,
        g
      );
      b.tube(
        [
          [0, 5.7, 0],
          [0.26, 6.05, 0],
          [0.3, 6.4, 0],
          [0.44, 6.72, 0]
        ],
        0.022,
        0.022,
        g,
        { per: few(b, 3, 1, 1) }
      );
      // the hood: long, with a lip all round
      on(b, [1.35, 6.42, 0], [0, 0, -0.1], () =>
        hull(
          b,
          (u, v) => {
            const T = [
                [0, 0.26],
                [0.5, 0.24],
                [0.82, 0.14],
                [0.94, 0.0],
                [1.06, -0.04],
                [0.98, -0.07]
              ],
              [r, y] = T[Math.round(v * 5)],
              a = u * TAU;
            return [Math.cos(a) * r * 0.52, y, Math.sin(a) * r * 0.27];
          },
          few(b, 20, 10, 8),
          5,
          (u, v) => (v > 0.6 ? '#e6d3a0' : g),
          { flip: 1, vary: 0.06 }
        )
      );
      b.cyl(0.06, 0.06, 0.2, '#8a6a4a', 0.96, 6.62, 0, [0, 0, 1.1], { seg: few(b, 10, 6, 5) });
    });
    made(b, 1.1, () =>
      b.add(
        new THREE.SphereGeometry(0.26, few(b, 16, 8, 6), few(b, 8, 5, 4)),
        '#ffe2a0',
        [1.35, 6.36, 0],
        [0, 0, -0.1],
        [1.7, 0.55, 0.85],
        0,
        1.8,
        0
      )
    );
    if (!b.far) {
      // a nest on the arm, and a notice tied to the post
      W(b, () => {
        b.add(new Ring(0.15, 0.05, 5, few(b, 14, 8)), '#8a6a48', [0.5, 6.9, 0], [Math.PI / 2, 0, 0]);
        b.cyl(0.14, 0.09, 0.05, '#6b4f36', 0.5, 6.86, 0, [0, 0, 0], { seg: few(b, 10, 6) });
      });
      on(b, [0, 2.15, 0.1], [0, 0, 0.06], () => {
        W(b, () => b.box(0.56, 0.4, 0.035, '#c58a50', 0, 0, 0));
        star(b, 0.13, '#fff0cc', 0.02);
      });
      wrap(b, 0, 2.15, 0, 0.125, few(b, 2, 1), ROPE, 0.018);
      for (const [x, y, t] of [
        [0.13, 4.2, 0],
        [-0.13, 3.8, 0.1],
        [0.13, 3.4, 0]
      ])
        M(b, () => b.box(0.26, 0.035, 0.05, '#8a6a4a', x, y, 0, [0, 0, t]));
    }
    b.post(0.3, 6);
    tuftOf(b, 0.3, 0, 0.2, 14, 0.4);
    tuftOf(b, -0.28, 0, 0.22, 8, 0.3);
  },
  'food-cart': b => {
    const tin = '#b3aba0',
      red = '#c8402f',
      cream = '#f7e8c8';
    M(b, () => {
      b.box(1.5, 0.72, 0.8, tin, 0, 0.72, 0);
      b.box(1.6, 0.06, 0.9, '#d8d0c2', 0, 1.1, 0);
      // the tray, its lid pushed half open, and steam pipes
      b.box(0.72, 0.05, 0.6, '#57504a', 0.36, 1.135, 0);
      b.box(0.5, 0.03, 0.62, '#c4bcae', 0.54, 1.19, 0, [0, 0, 0.12]);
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
      b.cyl(0.03, 0.03, 1.72, '#c9b48a', 0, 1.96, 0, [0, 0, 0], { seg: few(b, 10, 6, 5) });
    });
    Bk(b, () => b.beam([1.08, 1.18, -0.2], [1.08, 1.18, 0.2], 0.038, red, { seg: 10 }));
    // the leg at the back is a cricket stump on a brick
    W(b, () => b.beam([-0.62, 0.06, 0], [-0.58, 0.4, 0], 0.045, '#c98a52', { seg: 8 }));
    made(b, MT.STONE, () => b.box(0.24, 0.08, 0.15, '#b0583f', -0.62, 0.04, 0, [0, 0.4, 0]));
    for (const q of [-1, 1]) {
      on(b, [0.42, 0.34, q * 0.47], 0, () => {
        Bk(b, () => b.add(new Ring(0.31, 0.03, few(b, 6, 5, 4), few(b, 28, 14, 10)), '#2b2726', [0, 0, 0]));
        M(b, () => {
          b.add(new Ring(0.275, 0.014, 4, few(b, 24, 12, 8)), red, [0, 0, 0]);
          b.cyl(0.04, 0.04, 0.1, '#e0a53a', 0, 0, 0, [Math.PI / 2, 0, 0], { seg: few(b, 10, 6, 5) });
          for (let i = 0; i < 4; i++) {
            const a = (i * Math.PI) / 4;
            b.beam(
              [-Math.cos(a) * 0.27, -Math.sin(a) * 0.27, 0],
              [Math.cos(a) * 0.27, Math.sin(a) * 0.27, 0],
              0.011,
              cream,
              { seg: 4 }
            );
          }
        });
      });
      on(b, [0, 0, 0], q > 0 ? 0 : Math.PI, () => {
        // the board with the name, lettered by hand, and under it what it is about
        W(b, () => b.box(1.56, 0.34, 0.05, red, 0, 0.92, 0.425, [0, 0, 0.012], { vary: 0.05 }));
        on(b, [0, 0.92, 0.45], [0, 0, 0.012], () =>
          carve(b, 'HOT DOGS', -0.7, -0.095, 0.19, 1.4, 0.024, '#fff3d8', 0.004, { thick: 0.014, gap: 0.06, tilt: 1.2 })
        );
        on(b, [q > 0 ? -0.34 : 0.3, 0.6, 0.41], [0, 0, 0.1], () =>
          P(b, () => {
            const oval = (w, h, z, c, y = 0) =>
              plate(
                b,
                Array.from({ length: few(b, 18, 12, 8) }, (_, i, n = few(b, 18, 12, 8)) => [
                  Math.cos((i / n) * TAU) * w,
                  y + Math.sign(Math.sin((i / n) * TAU)) * Math.abs(Math.sin((i / n) * TAU)) ** 0.7 * h
                ]),
                z,
                z + 0.02,
                c
              );
            oval(0.27, 0.1, 0, '#d9a050');
            oval(0.33, 0.05, 0.016, '#a8382a', 0.02);
            band(
              b,
              Array.from({ length: 9 }, (_, i) => [-0.24 + i * 0.06, 0.02 + (i % 2 ? 0.026 : -0.026)]),
              0.011,
              0.034,
              0.046,
              '#f4c23c'
            );
          })
        );
      });
    }
    // eight scraps of cloth make a parasol, one of them mended
    const cols = ['#d9483c', '#f0b83a', '#5fa84c', '#4f78b8', '#e0803a', '#7a5cc4', '#3f9f98', '#f7e0a8'],
      m = few(b, 32, 16, 16);
    C(b, () => {
      const top = k => (u, v) => {
        const a = u * TAU,
          e = ((u * 8) % 1) - 0.5,
          r = 1.15 * v;
        return [Math.cos(a) * r, 2.97 - 0.52 * v * v - 0.07 * v * (1 - 4 * e * e) - k, Math.sin(a) * r];
      };
      hull(b, top(0), m, few(b, 5, 3, 2), u => cols[Math.floor(u * 8) % 8], { sway: 0.01, flip: 1 });
      hull(b, top(0.012), m, few(b, 5, 3, 2), u => (Math.floor(u * 8) % 2 ? '#8a6a52' : '#a07c5c'), { sway: 0.01 });
      for (const flip of [0, 1])
        hull(
          b,
          (u, v) => {
            const a = u * TAU,
              e = ((u * 8) % 1) - 0.5;
            return [
              Math.cos(a) * (1.15 + 0.01 * v),
              2.45 - 0.07 * (1 - 4 * e * e) - v * (0.05 + 0.14 * (1 - 4 * e * e)),
              Math.sin(a) * (1.15 + 0.01 * v)
            ];
          },
          m,
          1,
          u => cols[Math.floor(u * 8) % 8],
          { sway: 0.03, flip }
        );
    });
    W(b, () => {
      for (let i = 0; i < (b.far ? 0 : 8); i++) {
        const a = (i / 8) * TAU;
        b.beam([0, 2.55, 0], [Math.cos(a) * 1.12, 2.42, Math.sin(a) * 1.12], 0.012, '#c98a52', { seg: 4 });
      }
      b.add(new THREE.ConeGeometry(0.05, 0.16, few(b, 10, 6, 5)), red, [0, 3.03, 0]);
    });
    P(b, () => {
      for (const [x, z, c, h] of [
        [-0.58, 0.24, red, 0.24],
        [-0.42, 0.28, '#f0b83a', 0.22],
        [-0.26, 0.24, '#5fa84c', 0.24]
      ]) {
        b.cyl(0.05, 0.058, h, c, x, 1.13 + h / 2, z, [0, 0, 0], { seg: few(b, 12, 7, 5) });
        b.cyl(0.01, 0.047, 0.1, c, x, 1.18 + h, z, [0, 0, 0], { seg: few(b, 10, 6, 5) });
      }
    });
    // three ready to go
    N(b, () => {
      for (let i = 0; i < (b.far ? 1 : 3); i++) {
        const z = -0.2 + i * 0.17;
        on(b, [0.13, 1.19, z], [0, 0.1 - i * 0.08, 0], () => {
          for (const q of [-1, 1]) b.beam([-0.12, 0, q * 0.03], [0.12, 0, q * 0.03], 0.034, '#e0ab5e', { seg: 8 });
          b.beam([-0.15, 0.03, 0], [0.15, 0.03, 0], 0.024, '#a8382a', { seg: 8 });
        });
      }
    });
    b.solid(1.6, 1.15, 0.95);
  },
  generator: b => {
    const yel = '#dba436',
      n = few(b, 16, 9, 6);
    P(b, () => {
      b.box(0.9, 0.2, 0.55, yel, 0, 0.75, 0);
      b.box(0.8, 0.05, 0.47, '#c48c28', 0, 0.865, 0);
      b.cyl(0.075, 0.085, 0.06, '#2f2a28', 0.1, 0.91, 0, [0, 0, 0], { seg: n });
      b.box(0.13, 0.02, 0.03, '#c8503a', 0.1, 0.95, 0, [0, 0.5, 0]);
    });
    on(b, [-0.06, 0.755, 0.277], 0, () =>
      carve(b, 'HUM', -0.31, -0.07, 0.14, 0.62, 0.018, '#2f2622', 0.003, {
        flat: 1,
        thick: 0.004,
        gap: 0.07,
        tilt: 1.3
      })
    );
    M(b, () => {
      b.box(0.5, 0.42, 0.48, '#4c4641', -0.15, 0.43, 0);
      // cooling ribs, and the pipe that coughs
      for (let i = 0; i < few(b, 7, 4, 0); i++)
        b.box(0.3, 0.018, 0.5, '#8d867c', 0.26, 0.28 + i * (i && !b.constructor.lite ? 0.055 : 0.1), 0);
      b.box(0.24, 0.36, 0.4, '#6b645c', 0.26, 0.43, 0);
      b.tube(
        [
          [0.3, 0.5, -0.2],
          [0.34, 0.52, -0.38],
          [0.36, 0.72, -0.42],
          [0.36, 1.08, -0.42]
        ],
        0.045,
        0.045,
        '#96593a'
      );
      b.cyl(0.055, 0.055, 0.02, '#2b2320', 0.36, 1.09, -0.42, [0, 0, 0], { seg: n });
      // the frame: one pipe a side, bent by somebody strong
      for (const z of [-0.32, 0.32])
        b.tube(
          [
            [-0.5, 0.15, z],
            [-0.53, 0.55, z],
            [-0.5, 0.93, z],
            [-0.38, 1.0, z],
            [0.38, 1.0, z],
            [0.5, 0.93, z],
            [0.53, 0.55, z],
            [0.5, 0.15, z]
          ],
          0.03,
          0.03,
          '#c8503a',
          { per: few(b, 3, 1, 1) }
        );
      for (const z of [-0.32, 0.32]) b.beam([-0.5, 0.17, z], [0.5, 0.17, z], 0.03, '#c8503a', { seg: 8 });
      for (const x of [-0.5, 0.5]) b.beam([x, 0.93, -0.32], [x, 0.93, 0.32], 0.026, '#c8503a', { seg: 8 });
      b.box(1.0, 0.04, 0.6, '#57504a', 0, 0.19, 0);
      // the starter: a drum with slots and a cord with a cotton reel
      b.cyl(0.16, 0.17, 0.08, yel, -0.17, 0.43, 0.27, [Math.PI / 2, 0, 0], { seg: n });
      b.cyl(0.06, 0.06, 0.03, '#57504a', -0.17, 0.43, 0.32, [Math.PI / 2, 0, 0], { seg: n });
      if (!b.far)
        for (let i = 0; i < 6; i++) {
          const a = (i * TAU) / 6;
          b.box(0.06, 0.016, 0.01, '#2f2a28', -0.17 + Math.cos(a) * 0.11, 0.43 + Math.sin(a) * 0.11, 0.312, [0, 0, a]);
        }
      b.box(0.26, 0.24, 0.05, '#c4bcae', 0.24, 0.47, 0.235);
      for (const [x, c] of [
        [0.18, '#d23a26'],
        [0.3, '#5fa84c']
      ])
        b.cyl(0.032, 0.036, 0.04, c, x, 0.53, 0.275, [Math.PI / 2, 0, 0], { seg: few(b, 10, 6, 5) });
      b.box(0.15, 0.07, 0.02, '#2b2726', 0.24, 0.42, 0.265);
    });
    if (!b.far) {
      rope(b, [-0.17, 0.43, 0.33], [-0.42, 0.28, 0.36], 0.03, 0.009, '#f2dcae', 4);
      W(b, () => b.cyl(0.03, 0.03, 0.09, '#c98a52', -0.43, 0.27, 0.36, [0, 0, 0.5], { seg: few(b, 9, 6) }));
      // the lead out to the bulbs
      N(b, () =>
        b.tube(
          [
            [0.24, 0.42, 0.27],
            [0.3, 0.36, 0.4],
            [0.42, 0.06, 0.48],
            [0.56, 0.02, 0.3]
          ],
          0.014,
          0.014,
          '#2f2a28',
          { per: few(b, 3, 1) }
        )
      );
    }
    for (const q of [-1, 1]) tyre4(b, 0.38, 0.155, q * 0.4, [0, 0, 0], 0.155, 0.1, '#e0a53a', 1);
    M(b, () => b.beam([0.38, 0.155, -0.4], [0.38, 0.155, 0.4], 0.02, '#57504a', { seg: 7 }));
    b.solid(1.1, 1.02, 0.75);
  },
  // ---- what has been found and piled up
  crate: b => {
    chest(b, 1.2, 0, 0, 0, 0, 0);
    b.solid(1.2, 1.2, 1.2);
  },
  crates: b => {
    chest(b, 1.15, -0.62, 0, 0, 0.3, 1);
    chest(b, 1.15, 0.62, 0, 0, -0.3, 2);
    chest(b, 1.1, 0, 1.15, 0, 0, 3);
    b.solid(2.5, 1.2, 1.9);
    b.solid(1.1, 2.3, 1.1, 0, 1, 0);
  },
  barrel: b => {
    const S = 14,
      n = few(b, S * 3, S, S),
      H = 1.52,
      r = y => 0.49 + 0.085 * Math.sin((Math.min(1, Math.max(0, y / H)) * 0.9 + 0.05) * Math.PI),
      at =
        (k, y0 = 0, y1 = H) =>
        (u, v) => {
          const a = u * TAU,
            e = Math.round(u * n) % 3,
            y = y0 + (y1 - y0) * v,
            q = r(y) + k - (n > S && !e ? 0.02 : 0);
          return [
            Math.cos(a) * q,
            y + (y1 === H && v === 1 ? 0.018 * Math.sin(Math.floor(u * S + 0.01) * 2.3) : 0),
            Math.sin(a) * q
          ];
        },
      cols = ['#b5713c', '#a8642f', '#c27d45', '#9c5f34'];
    W(b, () => {
      hull(b, at(0), n, few(b, 7, 4, 3), u => cols[(Math.floor(u * S) * 7) % 4], { flip: 1, vary: 0.08 });
      hull(b, at(-0.05, 1.3, H), few(b, 28, S, S), 1, '#7a4c2a', {});
      // a round lid in three boards, put on crooked
      on(b, [0.02, 1.42, 0], [0.05, 0.4, 0.03], () => {
        for (const [x, w, c] of [
          [-0.3, 0.28, '#8a5a38'],
          [0, 0.29, '#a87046'],
          [0.3, 0.28, '#946240']
        ]) {
          const R = 0.45,
            p = [],
            m = few(b, 5, 2, 2);
          for (const q of [1, -1])
            for (let i = 0; i <= m; i++) {
              const X = Math.max(-R * 0.97, Math.min(R * 0.97, x - (q * w) / 2 + (q * w * i) / m));
              p.push([X, q * Math.sqrt(R * R - X * X)]);
            }
          on(b, [0, 0, 0], [Math.PI / 2, 0, 0], () => plate(b, p, -0.025, 0.025, c));
        }
      });
    });
    M(b, () => {
      for (const y of [0.16, 0.5, 1.02, 1.34])
        hull(
          b,
          (u, v) => {
            const a = u * TAU,
              z = y + (v - 0.5) * 0.075;
            return [Math.cos(a) * (r(z) + 0.014), z, Math.sin(a) * (r(z) + 0.014)];
          },
          few(b, 28, S, S),
          1,
          '#7f5a44',
          { flip: 1, vary: 0.12 }
        );
      // a tap, and a tin to hold under it
      b.beam([0, 0.34, 0.54], [0, 0.34, 0.72], 0.028, '#d8a23c', { seg: 8 });
      b.beam([0, 0.36, 0.7], [0, 0.25, 0.7], 0.024, '#d8a23c', { seg: 8 });
      b.box(0.11, 0.02, 0.03, '#c8503a', 0, 0.41, 0.68, [0, 0.3, 0]);
      b.beam([0, 0.34, 0.68], [0, 0.41, 0.68], 0.01, '#d8a23c', { seg: 5 });
      b.cyl(0.075, 0.065, 0.15, '#4f78b8', 0.02, 0.075, 0.71, [0, 0, 0], { seg: few(b, 12, 8, 6) });
    });
    // a fish painted on the staves
    P(b, () => {
      const w = few(b, 12, 8, 6),
        fish = (t, k) => {
          const x = -0.34 + 0.66 * t;
          return [x, 0.76 + k * (t < 0.72 ? 0.13 * Math.sin((t / 0.72) * Math.PI) ** 0.8 : 0.5 * (t - 0.72) + 0.005)];
        },
        on3 = ([x, y], l = 0.006) => [Math.sin(x / 0.57) * (r(y) + l), y, Math.cos(x / 0.57) * (r(y) + l)],
        a = [];
      for (let i = 0; i < w; i++) {
        const p = [fish(i / w, -1), fish((i + 1) / w, -1), fish((i + 1) / w, 1), fish(i / w, 1)].map(q => on3(q));
        a.push(...p[0], ...p[1], ...p[2], ...p[0], ...p[2], ...p[3]);
      }
      raw(b, a, '#f7e0a8', { vary: 0.02 });
      const e = on3([-0.24, 0.79], 0.01);
      b.cyl(0.018, 0.018, 0.008, '#2f2622', ...e, [Math.PI / 2, 0, 0.0], { seg: 6 });
    });
    tuftOf(b, 0.42, 0, 0.42, 12, 0.34);
    tuftOf(b, -0.5, 0, 0.3, 8, 0.26);
    b.post(0.6, 1.6);
  },
  tires: b => {
    tyre4(b, 0, 0.19, 0, [Math.PI / 2, 0, 0], 0.62, 0.38);
    tyre4(b, 0.05, 0.56, -0.03, [Math.PI / 2, 0, 0.5], 0.6, 0.38, '#d9643a');
    tyre4(b, -0.02, 0.93, 0.02, [Math.PI / 2, 0, 1], 0.62, 0.38, '#f2dcae');
    tyre4(b, 1.0, 0.56, 0.35, [0.02, 0.5, 0.2], 0.58, 0.32);
    // the top one is a flower bed
    made(b, MT.MOSS, () => b.cyl(0.4, 0.4, 0.1, '#5b4030', -0.02, 1.03, 0.02, [0, 0, 0], { seg: few(b, 14, 8, 6) }));
    for (let i = 0; i < few(b, 7, 5, 4); i++) {
      const a = i * 2.4,
        q = 0.1 + 0.045 * i,
        x = Math.cos(a) * q,
        z = Math.sin(a) * q,
        h = 1.3 + (i % 3) * 0.1;
      N(b, () => b.beam([x * 0.6, 1.06, z * 0.6], [x, h, z], 0.01, '#5b7a35', { seg: 4 }));
      flower5(b, x, h, z, 0.1, ['#f0b83a', '#e8604a', '#fff0d0'][i % 3], [Math.cos(a) * 0.5, 1, Math.sin(a) * 0.5]);
    }
    tuftOf(b, 0.05, 1.05, 0.1, 22, 0.24);
    b.post(0.64, 1.15);
    b.solid(0.5, 1.1, 1, 1, -1, 0.35);
    tuftOf(b, 0.6, 0, 0.5, 12, 0.35);
    tuftOf(b, -0.6, 0, 0.3, 12, 0.3);
  },
  cone: b => {
    // knocked over once too often, and given a face
    const n = few(b, 18, 10, 7),
      H = 0.72,
      lean = y => 0.1 * (y / H) ** 2.2,
      r = y => 0.17 - 0.13 * (y / H);
    P(b, () => {
      hull(
        b,
        (u, v) => {
          const a = u * TAU,
            T = [
              [0.34, 0],
              [0.345, 0.04],
              [0.3, 0.055],
              [0.15, 0.068]
            ],
            [q, y] = T[Math.round(v * 3)],
            c = Math.cos(a),
            s = Math.sin(a),
            k = q * Math.min(1.24, 1 / Math.max(Math.abs(c), Math.abs(s))) * (q > 0.2 ? 0.74 : 0.9);
          return [c * k, y + (v > 0.3 ? 0.02 * Math.sin(a * 2 + 1) * (q > 0.2 ? 1 : 0) : 0), s * k];
        },
        few(b, 24, 16, 8),
        3,
        '#b9532a',
        { flip: 1, vary: 0.06 }
      );
      hull(
        b,
        (u, v) => {
          const a = u * TAU,
            y = v * H,
            q = r(y) * (1 + 0.04 * Math.sin(a * 2 + v * 5));
          return [Math.cos(a) * q + lean(y), y + 0.055, Math.sin(a) * q];
        },
        n,
        few(b, 12, 6, 6),
        (u, v) => (v > 0.33 && v < 0.67 ? '#f7ecd4' : '#e0682c'),
        { flip: 1, vary: 0.06 }
      );
      b.cyl(r(H), r(H), 0.01, '#2f2622', lean(H), H + 0.05, 0, [0, 0, 0], { seg: n });
      if (!b.far)
        on(b, [lean(0.36), 0.415, r(0.36) + 0.002], [-0.17, 0, 0], () => {
          for (const q of [-1, 1])
            b.cyl(0.013, 0.015, 0.014, '#2f2622', q * 0.04, 0.045, -0.006, [Math.PI / 2, 0, 0], { seg: few(b, 9, 6) });
          band(
            b,
            [
              [-0.055, -0.01],
              [-0.03, -0.035],
              [0, -0.043],
              [0.03, -0.035],
              [0.055, -0.01]
            ],
            0.008,
            -0.012,
            0.008,
            '#2f2622'
          );
        });
    });
    tuftOf(b, 0.26, 0, 0.2, 8, 0.2);
  },
  'junk-crate': b => {
    W(b, () => {
      for (const q of [-1, 1])
        for (const [i, y] of [0.12, 0.32, 0.52].entries()) {
          const c = (i * 2 + (q > 0 ? 1 : 0)) % 4 === 1 ? '#3f8f88' : pick(b, ['#b5834e', '#a5723f', '#c08f58']);
          b.box(1, 0.14, 0.05, c, 0, y, q * 0.45, [0, 0, 0.012 * q * (i - 1)], { vary: 0.08 });
          b.box(0.05, 0.14, 0.9, pick(b, ['#a5723f', '#946538']), q * 0.48, y, 0, [0.015 * (i - 1), 0, 0], {
            vary: 0.08
          });
        }
      for (const x of [-0.46, 0.46]) for (const z of [-0.43, 0.43]) b.box(0.08, 0.62, 0.08, '#7d5238', x, 0.31, z);
      b.box(0.95, 0.05, 0.88, '#6e4c32', 0, 0.05, 0);
      b.box(0.86, 0.3, 0.8, '#4a3626', 0, 0.24, 0);
    });
    on(b, [0, 0.32, 0.476], [0, 0, 0], () =>
      carve(b, 'STUFF', -0.36, -0.045, 0.09, 0.72, 0.013, '#f7e8c8', 0.002, {
        flat: 1,
        thick: 0.004,
        gap: 0.05,
        tilt: 1.5
      })
    );
    // things with years left in them: a radio, tins, a cog, a duck, half an umbrella
    on(b, [-0.2, 0.5, -0.2], [-0.25, 0.35, 0.1], () => {
      P(b, () => b.box(0.46, 0.32, 0.17, '#d0563a', 0, 0.1, 0));
      M(b, () => {
        b.cyl(0.1, 0.1, 0.02, '#3a322e', -0.1, 0.09, 0.092, [Math.PI / 2, 0, 0], { seg: few(b, 14, 8, 6) });
        b.box(0.16, 0.08, 0.02, '#f7e8c8', 0.12, 0.16, 0.09);
        b.cyl(0.025, 0.025, 0.03, '#e0a53a', 0.12, 0.05, 0.095, [Math.PI / 2, 0, 0], { seg: 7 });
        b.beam([0.2, 0.25, 0], [0.34, 0.62, -0.03], 0.008, '#c4bcae', { seg: 4 });
      });
    });
    M(b, () => {
      for (const [x, y, z, c, r] of [
        [0.26, 0.5, 0.24, '#4f78b8', [0.3, 0, 0.5]],
        [0.32, 0.47, -0.1, '#e0a53a', [1.2, 0.3, 0]],
        [0.02, 0.46, 0.3, '#5fa84c', [0.1, 0, 1.3]]
      ])
        on(b, [x, y, z], r, () => {
          const s = few(b, 12, 7, 5);
          b.cyl(0.072, 0.072, 0.19, '#c4bcae', 0, 0, 0, [0, 0, 0], { seg: s });
          b.cyl(0.074, 0.074, 0.12, c, 0, 0, 0, [0, 0, 0], { seg: s });
          b.cyl(0.055, 0.055, 0.196, '#7d756b', 0, 0, 0, [0, 0, 0], { seg: s });
        });
      on(b, [0.14, 0.6, -0.26], [-0.5, 0.3, 0.2], () => {
        const t = 9;
        plate(
          b,
          Array.from({ length: t * 4 }, (_, i) => {
            const a = ((i + (i % 4 > 1 ? 0.0 : 0)) / (t * 4)) * TAU,
              q = i % 4 < 2 ? 0.17 : 0.125;
            return [Math.cos(a) * q, Math.sin(a) * q];
          }),
          -0.02,
          0.02,
          '#96593a',
          {
            holes: [
              Array.from({ length: 8 }, (_, i) => [Math.cos((-i / 8) * TAU) * 0.05, Math.sin((-i / 8) * TAU) * 0.05])
            ]
          }
        );
      });
      b.beam([-0.1, 0.35, 0.1], [0.3, 1.0, 0.16], 0.012, '#8d867c', { seg: 5 });
    });
    W(b, () =>
      b.tube(
        [
          [0.27, 0.95, 0.155],
          [0.33, 1.05, 0.165],
          [0.42, 1.08, 0.18],
          [0.46, 1.01, 0.185]
        ],
        0.022,
        0.02,
        '#c98a52'
      )
    );
    C(b, () =>
      hull(
        b,
        (u, v) => {
          const q = [0.014, 0.075, 0.1][Math.round(v * 2)] * (Math.round(u * 12) % 2 ? 0.55 : 1),
            a = u * TAU,
            y = [0.86, 0.68, 0.42][Math.round(v * 2)],
            t = (y - 0.35) / 0.65;
          return [-0.1 + 0.4 * t + Math.cos(a) * q, y, 0.1 + 0.06 * t + Math.sin(a) * q];
        },
        12,
        2,
        u => (Math.floor(u * 6) % 2 ? '#8a4a8a' : '#f2dcae'),
        { flip: 1 }
      )
    );
    on(b, [-0.24, 0.5, 0.25], [0, 0.5, -0.1], () =>
      N(b, () => {
        b.blob(0.13, '#f4c23c', 0, 0, 0, [1.25, 0.75, 1], { rough: 0.1 });
        b.blob(0.078, '#f4c23c', 0.1, 0.13, 0, [1, 1, 1], { rough: 0.05 });
        b.add(new THREE.ConeGeometry(0.035, 0.07, 6), '#e0682c', [0.19, 0.125, 0], [0, 0, -Math.PI / 2], [1, 1, 1.3]);
        for (const q of [-1, 1])
          b.cyl(0.012, 0.012, 0.01, '#2f2622', 0.135, 0.155, q * 0.06, [q * 1.2, 0, 0], { seg: 5 });
      })
    );
    b.solid(1.02, 0.65, 0.95);
  },
  'stump-broken': b => {
    // one trunk, snapped off and hollow, with new things growing in it
    const n = few(b, 45, 27, 18),
      spl = [0.5, 0.15, 0.75, 0.3, 0.1, 0.62, 0.2, 0.42, 0.05],
      // long splinters and short ones, each with a steep side and a slow one
      top = a => {
        const t = ((a / TAU) * 9) % 9,
          i = Math.floor(t) % 9,
          k = t - Math.floor(t);
        return 1.02 + 0.3 * Math.sin(a + 0.6) + spl[i] * (k < 0.3 ? k / 0.3 : (1 - k) / 0.7);
      },
      R = (a, y) =>
        0.47 +
        0.05 * Math.sin(a * 6 + 1) +
        0.03 * Math.sin(a * 11) +
        (y < 0.55 ? (0.55 - y) ** 2 * (0.7 + 1.1 * (0.5 + 0.5 * Math.sin(a * 6 + 0.4)) ** 2) : 0);
    Bk(b, () => {
      hull(
        b,
        (u, v) => {
          const a = u * TAU,
            y = -0.06 + (top(a) + 0.06) * v ** 1.25,
            q = R(a, y) * (1 - 0.1 * v);
          return [Math.cos(a) * q, y, Math.sin(a) * q];
        },
        n,
        few(b, 9, 5, 4),
        (u, v) =>
          v < 0.45 && Math.sin(u * TAU) > 0.45 ? '#7f9a3a' : ['#8a5c40', '#7a5038', '#94674a'][Math.floor(u * n) % 3],
        { flip: 1, vary: 0.1 }
      );
      hull(
        b,
        (u, v) => {
          const a = u * TAU,
            q = [0.9, 0.72, 0.62, 0][Math.round(v * 3)] * R(a, 1),
            y = [top(a), top(a) - 0.28, 0.42, 0.4][Math.round(v * 3)];
          return [Math.cos(a) * q, y, Math.sin(a) * q];
        },
        n,
        3,
        (u, v) => (v < 0.34 ? pick(b, ['#dca768', '#c98f52']) : '#4a3224'),
        { flip: 1, vary: 0.1 }
      );
    });
    // brackets up one side, each a little table
    N(b, () => {
      for (const [a, y, r] of [
        [0.5, 0.5, 0.17],
        [0.78, 0.68, 0.14],
        [0.45, 0.86, 0.12]
      ])
        on(b, [Math.cos(a) * 0.46, y, Math.sin(a) * 0.46], [0, -a, 0], () =>
          hull(
            b,
            (u, v) => {
              const t = (u - 0.5) * Math.PI * 1.1,
                T = [
                  [0, 0.05],
                  [0.7, 0.035],
                  [1, 0],
                  [0.5, -0.045]
                ],
                [q, h] = T[Math.round(v * 3)];
              return [Math.cos(t) * q * r, h, Math.sin(t) * q * r * 1.25];
            },
            few(b, 10, 6, 5),
            3,
            (u, v) => (v < 0.34 ? '#d9743f' : v < 0.67 ? '#f2dcae' : '#e8c48a'),
            { open: 1, flip: 1 }
          )
        );
    });
    limb(
      b,
      [
        [0.05, 0.4, -0.05],
        [0, 1.3, 0.02],
        [0.12, 1.95, 0.05]
      ],
      v => 0.028 - 0.016 * v,
      '#8a7a4a',
      { n: 5, m: few(b, 4, 2, 2) }
    );
    leafCloud(
      b,
      few(b, 20, 10, 8),
      0.26,
      '#86a83e',
      i => [
        [0.08 + rr(b, -0.06, 0.1), 1.45 + 0.035 * i * (b.far ? 2.5 : few(b, 1, 2)) * 0.8, rr(b, -0.05, 0.1)],
        [Math.cos(i * 2.4), 0.45, Math.sin(i * 2.4)]
      ],
      { sway: 0.1 }
    );
    cap(b, -0.55, 0.5, 0.13, 0.1, 2.4, '#d9482e');
    cap(b, -0.42, 0.62, 0.08, 0.065, 1.2, '#d9482e');
    tuftOf(b, 0.6, 0, 0.45, 18, 0.35);
    b.post(0.55, 1.5);
  },
  campfire: b => {
    made(b, MT.STONE, () => {
      const q = (r0, r1, y0, y1, c, m) =>
        hull(
          b,
          (u, v) => {
            const a = u * TAU,
              r = (r0 + (r1 - r0) * v) * (1 + 0.07 * Math.sin(a * 3 + 1) + 0.05 * Math.sin(a * 7));
            return [Math.cos(a) * r, y0 + (y1 - y0) * v, Math.sin(a) * r];
          },
          few(b, 26, 14, 12),
          m,
          c,
          { flip: 1, vary: 0.12 }
        );
      q(0.75, 1.68, 0.045, -0.01, (u, v) => (v < 0.5 ? '#54423a' : '#6b5442'), 2);
    });
    // ash in the middle, heaped and raked, nothing growing on it
    made(b, MT.CLOTH, () =>
      hull(
        b,
        (u, v) => {
          const a = u * TAU,
            r = 0.8 * (1 - v);
          return [
            Math.cos(a) * r,
            0.045 + 0.08 * Math.exp(-(r * r) / 0.1) + 0.013 * Math.sin(r * 27 + a * 2) * Math.cos(a * 5) * (1 - v),
            Math.sin(a) * r
          ];
        },
        few(b, 40, 20, 12),
        few(b, 12, 6, 2),
        ashes,
        { vary: 0.02 }
      )
    );
    for (let i = 0; i < few(b, 12, 11, 10); i++) {
      const a = (i / few(b, 12, 11, 10)) * TAU + rr(b, 0, 0.14),
        r = 0.9 + rr(b, -0.03, 0.06);
      on(b, [Math.cos(a) * r, 0.1, Math.sin(a) * r], [0, -a, 0], () =>
        stone(
          b,
          rr(b, 0.19, 0.25),
          [0, 0, 0],
          [0.8, rr(b, 0.65, 0.95), 1.15],
          pick(b, ['#8f8791', '#7c7683', '#b09a82', '#9b8f8a'])
        )
      );
    }
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * TAU + 0.3;
      limb(
        b,
        [
          [Math.cos(a) * 0.66, 0.06, Math.sin(a) * 0.66],
          [Math.cos(a + 0.1) * 0.3, 0.32, Math.sin(a + 0.1) * 0.3],
          [-Math.cos(a) * 0.08, 0.55 + (i % 3) * 0.04, -Math.sin(a) * 0.08]
        ],
        v => 0.082 - 0.02 * v,
        // burnt black where the flames are
        charred(i % 2 ? '#7a5038' : '#8a5c40', 0.44),
        { n: few(b, 16, 7, 5), m: few(b, 16, 5, 2), cut: 1, rough: 0.15, pale: '#3a2c25', mt: MT.CLOTH, vary: 0.05 }
      );
    }
    // two logs to sit on, with the top side worn pale
    for (const [w, r, c] of [
      [
        [
          [1.9, 0.2, -1.25],
          [2.16, 0.22, -0.2],
          [2.35, 0.21, 0.85]
        ],
        0.225,
        '#7a5038'
      ],
      [
        [
          [-2.0, 0.19, 1.2],
          [-1.52, 0.2, 1.7],
          [-1.0, 0.18, 2.15]
        ],
        0.205,
        '#8a5c40'
      ]
    ])
      limb(
        b,
        w,
        v => r - 0.02 * v,
        u => (Math.abs(u - 0.5) < 0.13 ? '#c08a58' : c),
        {
          n: few(b, 15, 8, 6),
          m: few(b, 7, 3, 2),
          cut: 1,
          rough: 0.1,
          ref: [0, 1, 0]
        }
      );
    // firewood, stacked by somebody tidy
    for (const [x, y, z] of [
      [-1.86, 0.09, -1.12],
      [-1.98, 0.09, -1.28],
      [-1.74, 0.09, -0.95],
      [-1.92, 0.235, -1.2],
      [-1.8, 0.235, -1.04]
    ])
      limb(
        b,
        [
          [x, y, z],
          [x + 0.68 + rr(b, -0.06, 0.06), y, z - 0.48]
        ],
        rr(b, 0.075, 0.09),
        pick(b, BARK),
        { n: few(b, 8, 6, 5), m: 1, cut: 1 }
      );
    // a pan on a forked stick, handy for later
    M(b, () => {
      b.cyl(0.19, 0.16, 0.06, '#3a3633', 1.35, 0.1, -1.35, [0, 0, 0], { seg: few(b, 18, 9, 7) });
      b.cyl(0.165, 0.165, 0.004, '#6b6560', 1.35, 0.131, -1.35, [0, 0, 0], { seg: few(b, 18, 9, 7) });
      b.beam([1.2, 0.12, -1.46], [0.93, 0.17, -1.66], 0.02, '#c8503a', { seg: 7 });
    });
    for (let i = 0; i < 7; i++) {
      const a = i * 0.9 + 0.4;
      tuftOf(b, Math.cos(a) * 1.75, 0, Math.sin(a) * 1.75, 6, 0.3);
    }
    cap(b, 2.52, -0.35, 0.12, 0.09, 0.3, '#d9482e');
    cap(b, 2.5, -0.15, 0.08, 0.06, 0.9, '#d9482e');
    b.post(0.75, 0.45);
    b.post(0.25, 0.4, 2.1, -0.6);
    b.post(0.25, 0.4, 2.25, 0.3);
  },
  'rowboat-a': b => {
    on(b, [0, -0.1, 0], [0, 0.1, 0.03], () => {
      rowboat(b, { hole: 1 });
      oar(b, [-0.3, 0.62, -1.2], [0.2, 0.68, 0.7]);
      // somebody began to mend the hole, and then it was supper
      W(b, () => {
        board(b, [0.645, 0.5, -0.8], [0.735, 0.62, -0.14], 0.15, 0.035, '#3f8f88');
        board(b, [0.735, 0.7, -0.82], [0.675, 0.46, -0.1], 0.13, 0.035, '#d9743f');
      });
      // a cushion, a tin to bail with, and the painter in the bow
      pad(
        b,
        0.5,
        0.12,
        0.34,
        [0, 0.6, -0.26],
        [0, 0.1, 0],
        (u, v) => (v > 0.5 && Math.floor(u * 8) % 2 ? '#f2dcae' : '#4f78b8'),
        { sag: 0.03 }
      );
      M(b, () => {
        b.cyl(0.085, 0.08, 0.17, '#c8503a', 0.18, 0.24, 0.25, [0, 0, 0], { seg: few(b, 14, 8, 6) });
        b.cyl(0.075, 0.075, 0.004, '#5b7a80', 0.18, 0.3255, 0.25, [0, 0, 0], { seg: few(b, 14, 8, 6) });
      });
      if (!b.far) {
        wrap(b, 0, 1.12, 1.76, 0.08, few(b, 3, 2), ROPE, 0.02);
        rope(b, [0, 1.1, 1.72], [0.2, 0.16, 0.95], 0.1, 0.018, ROPE, 6);
      }
      on(b, [0, 0.52, -1.79], [0, Math.PI, 0], () =>
        carve(b, 'LEAKY', -0.4, -0.02, 0.17, 0.8, 0.02, '#fff0cc', 0.004, {
          flat: 1,
          thick: 0.008,
          gap: 0.07,
          tilt: 1.2
        })
      );
    });
    b.solid(1.5, 0.8, 3.4);
  },
  // ---- to sleep in
  tent: b => {
    const hx = 1.35,
      hz = 1.75,
      T = 1.95,
      cols = ['#e07a36', '#d96a2c', '#e88a42'],
      side = s => (u, v) => {
        const z = s * (2 * hz * u - hz),
          sag = 0.1 * Math.sin(u * Math.PI);
        return [
          s * (hx * v + 0.02 - 0.09 * Math.sin(v * Math.PI)),
          (T - sag) * (1 - v) + 0.04 + 0.025 * v * Math.abs(Math.sin(u * 9.4)),
          z
        ];
      };
    for (const s of [-1, 1]) {
      cloth(
        b,
        side(s),
        few(b, 15, 10, 6),
        few(b, 10, 5, 4),
        (u, v) =>
          v > 0.8
            ? '#a8482a'
            : (u > 0.6 && u < 0.8 && v > 0.4 && s > 0) || (u > 0.2 && u < 0.4 && v > 0.2 && v < 0.6 && s < 0)
              ? '#3f8f88'
              : cols[Math.floor(u * 5) % 3],
        { th: 0.012, sway: 0.006, under: '#b5622f' }
      );
      // the seams, sewn twice
      C(b, () => {
        for (const u of few(b, [0.2, 0.4, 0.6, 0.8], [0.4, 0.8], []))
          b.tube(
            [0.02, 0.3, 0.6, 0.97].map(v => {
              const p = side(s)(u, v);
              return [p[0] + s * 0.012, p[1] + 0.008, p[2]];
            }),
            0.011,
            0.011,
            '#8a3d24',
            { per: 1 }
          );
      });
    }
    cloth(
      b,
      (u, v) => [(u * 2 - 1) * hx * v, T * (1 - v) + 0.03, -hz + 0.03],
      few(b, 6, 4, 3),
      few(b, 6, 4, 3),
      '#d96a2c',
      { th: 0.01 }
    );
    // the door, rolled back on one side and tied open on the other
    for (const s of [-1, 1])
      cloth(
        b,
        (u, v) => {
          const k = s < 0 ? 0.3 + 0.7 * u : 0.62 + 0.38 * u;
          return [
            s * (hx * v * k + 0.03),
            (T - 0.03) * (1 - v) + 0.03,
            hz + (s < 0 ? 0.3 * (1 - u) * v : 0.1 * Math.sin(u * 9) * v)
          ];
        },
        few(b, 6, 4, 3),
        few(b, 7, 4, 3),
        s > 0 ? '#f0a45a' : '#e88a42',
        { th: 0.01, sway: 0.02 }
      );
    if (!b.far) {
      rope(b, [0.56, 1.0, hz + 0.05], [0.75, 0.96, hz + 0.02], 0.06, 0.013, ROPE, 4);
      // somebody's drawing of the sun, pinned by the door
      on(b, [-0.72, 0.62, hz + 0.16], [-0.1, 0.16, 0.05], () => {
        star(b, 0.13, '#f7e0a8', 0.01, 8);
        P(b, () => b.cyl(0.06, 0.06, 0.02, '#f4c23c', 0, 0, 0.025, [Math.PI / 2, 0, 0], { seg: few(b, 12, 7) }));
      });
    }
    for (const z of [-hz, hz])
      limb(
        b,
        [
          [0, 0, z],
          [0.02, 1, z],
          [0, T + 0.2, z]
        ],
        v => 0.034 - 0.008 * v,
        '#8a5c40',
        { n: few(b, 8, 5, 4), m: few(b, 4, 2, 1), cut: 2 }
      );
    // a pennant on the front pole
    for (const q of [0, 1])
      C(b, () => {
        const p = [
          [0.02, T + 0.2, hz],
          [0.02, T + 0.02, hz],
          [0.42, T + 0.09, hz + 0.05]
        ];
        raw(b, (q ? p : p.slice().reverse()).flat(), '#3f8f88', { sway: 0.1 });
      });
    for (const z of [-1, 1]) {
      rope(b, [0, T + 0.06, z * hz], [0, 0.05, z * (hz + 1)], 0.03, 0.011, ROPE, few(b, 6, 3, 2));
      W(b, () => b.beam([0, -0.05, z * (hz + 1.02)], [0, 0.17, z * (hz + 0.95)], 0.022, '#8a6a4c'));
      for (const s of [-1, 1]) {
        rope(b, [s * hx, 0.1, z * hz], [s * (hx + 0.4), 0.02, z * (hz + 0.3)], 0, 0.01, ROPE, 1);
        W(b, () =>
          b.beam([s * (hx + 0.42), -0.05, z * (hz + 0.32)], [s * (hx + 0.34), 0.16, z * (hz + 0.28)], 0.02, '#8a6a4c')
        );
      }
    }
    C(b, () => b.box(2.2, 0.03, 3.3, '#5b4a3a', 0, 0.03, 0));
    pad(
      b,
      0.76,
      0.24,
      1.75,
      [-0.42, 0.14, -0.1],
      [0, 0.04, 0],
      (u, v) => (v > 0.5 && Math.floor(v * 7) % 2 ? '#4f78b8' : '#3a5f94'),
      { e: 0.45 }
    );
    pad(b, 0.58, 0.18, 0.36, [-0.42, 0.24, -1.1], [0.1, 0.1, 0], '#f7e8c8');
    pad(b, 0.44, 0.34, 0.56, [0.6, 0.2, -0.6], [0, 0.3, 0], '#8a4a6a', { e: 0.6 });
    C(b, () => b.box(0.05, 0.02, 0.58, '#e0a53a', 0.6, 0.375, -0.6, [0, 0.3, 0]));
    stormLamp(b, 0.5, 0.06, 0.5, 0.75, 1.9);
    tuftOf(b, 1.42, 0, 0.5, 14, 0.3);
    tuftOf(b, -1.42, 0, -0.7, 14, 0.34);
    for (const s of [-1, 1]) b.solid(0.5, 0.9, 3.4, s * 1.1, -1, 0);
    b.solid(1.6, 1.3, 0.12, 0, -1, -hz);
  },
  'tarp-tent': b => {
    const f = (u, v) => {
        const r = Math.abs(u * 2 - 1);
        return [
          1.7 - 3.4 * u,
          0.3 + 2.0 * (1 - Math.abs(v - 0.55) * 1.55) - 0.16 * Math.cos(r * 1.57) + 0.02 * Math.sin(u * 17),
          -1.5 + 3 * v
        ];
      },
      odd = {
        '1,7': '#e0a53a',
        '2,7': '#e0a53a',
        '7,2': '#c8503a',
        '7,3': '#c8503a',
        '5,8': '#f2dcae',
        '3,3': '#f2dcae',
        '6,7': '#d9743f'
      };
    cloth(
      b,
      f,
      few(b, 20, 10, 10),
      few(b, 20, 10, 10),
      (u, v) =>
        v > 0.9 || v < 0.1
          ? '#2f6f7c'
          : odd[Math.floor(u * 10) + ',' + Math.floor(v * 10)] || (Math.floor(u * 5) % 2 ? '#4a93a4' : '#56a0ae'),
      { th: 0.013, sway: 0.015, under: '#39707c' }
    );
    for (const x of [-1.72, 1.72]) {
      limb(
        b,
        [
          [x, -0.03, 0.15],
          [x + 0.04, 1.2, 0.17],
          [x, 2.5, 0.15]
        ],
        v => 0.066 - 0.016 * v,
        '#9a6a44',
        { n: few(b, 10, 6, 5), m: few(b, 6, 3, 2), cut: 2 }
      );
      wrap(b, x, 2.38, 0.15, 0.06, few(b, 4, 2, 1), ROPE, 0.02);
      b.post(0.08, 2.3, x, 0.15);
    }
    W(b, () => b.beam([-1.9, 2.4, 0.15], [1.9, 2.4, 0.15], 0.038, '#a87850', { seg: 9 }));
    for (const x of [-1.7, 1.7])
      for (const z of [-1, 1]) {
        rope(b, [x, z > 0 ? 0.72 : 0.62, z * 1.48], [x * 1.1, 0.03, z * 2], 0, 0.012, ROPE, 1);
        W(b, () => b.beam([x * 1.11, -0.05, z * 2.03], [x * 1.08, 0.2, z * 1.96], 0.022, '#8a6a4c'));
      }
    W(b, () => pallet(b, 0.0, 1.6));
    pad(b, 1.95, 0.24, 1.12, [0, 0.32, 0], [0, 0, 0], (u, v) => (Math.floor(u * 24) % 4 ? '#e3cf9e' : '#c8704a'), {
      e: 0.25
    });
    // a quilt with a turned-down top
    const sq = ['#c8503a', '#f2dcae', '#e0a53a', '#3f8f88', '#8a4a6a'];
    cloth(
      b,
      (u, v) => {
        const z = -0.62 + 1.24 * v,
          e = Math.max(0, Math.abs(z) - 0.5);
        return [
          -0.3 + 1.28 * u,
          0.465 + 0.035 * Math.sin(u * 9 + v * 4) * (1 - Math.abs(v * 2 - 1)) + 0.02 - e * 2,
          z - Math.sign(z) * e * 0.5
        ];
      },
      few(b, 12, 7, 7),
      few(b, 12, 8, 6),
      (u, v) => sq[(Math.floor(u * 6) * 2 + Math.floor(v * 6) * 3) % 5],
      { th: 0.03, as: 1 }
    );
    pad(b, 0.42, 0.18, 0.7, [-0.7, 0.5, 0], [0, 0.08, 0.12], '#f7e8c8');
    // bulbs on a wire under the ridge
    N(b, () => rope(b, [-1.7, 2.34, 0.15], [1.7, 2.34, 0.15], 0.1, 0.008, '#3a302a', few(b, 9, 5, 3)));
    for (let i = 0; i < few(b, 9, 7, 5); i++) {
      const t = (i + 0.5) / few(b, 9, 7, 5),
        y = 2.34 - 0.4 * t * (1 - t);
      M(b, () => b.cyl(0.018, 0.022, 0.05, '#3a302a', -1.7 + 3.4 * t, y - 0.03, 0.15, [0, 0, 0], { seg: 5 }));
      made(b, 1, () =>
        b.add(
          new THREE.SphereGeometry(0.045, few(b, 9, 5, 4), few(b, 6, 4, 3)),
          ['#ffd58a', '#ff9a7a', '#a8e0c0'][i % 3],
          [-1.7 + 3.4 * t, y - 0.09, 0.15],
          [0, 0, 0],
          [1, 1.3, 1],
          0,
          6,
          0
        )
      );
    }
    stormLamp(b, 1.2, 0.02, 0.95, 0.85, 1.9);
    crateBox(b, 0.5, -1.25, 0, 0.9, 0.3);
    M(b, () => b.cyl(0.06, 0.055, 0.13, '#c8503a', -1.2, 0.57, 0.9, [0, 0, 0], { seg: few(b, 12, 7, 5) }));
    b.post(0.3, 0.5, -1.25, 0.9);
    tuftOf(b, 1.75, 0, 0.3, 16, 0.4);
    tuftOf(b, -1.72, 0, 0.35, 16, 0.4);
    tuftOf(b, 0.9, 0, -1.3, 14, 0.35);
  },
  // ---- the tree with the swing
  'tire-swing': b => {
    const k = ['#9a6c44', '#8f633e'],
      tips = [],
      LEAVES = { dense: few(b, 1.4, 0.7, 1), big: few(b, 0.72, 0.95, 1) };
    limb(
      b,
      [
        [-1.2, -0.2, 0],
        [-1.14, 1.4, 0.05],
        [-1.25, 3, 0],
        [-1.1, 4.5, 0.05],
        [-1.2, 5.9, 0]
      ],
      (v, a) => 0.44 - 0.18 * v + (v < 0.2 ? (0.2 - v) ** 2 * (5 + 9 * Math.max(0, Math.sin(a * 5))) : 0),
      (u, v) =>
        // moss climbs the shaded side and thins out, with no line where it stops
        mixed(
          '#7f9a3a',
          k[Math.floor(u * 16) % 2],
          v * 5.5 + Math.abs(u - 0.27) * 5 - 0.75 + 0.3 * Math.sin(u * 40) + 0.15 * Math.sin(v * 50)
        ),
      { n: few(b, 22, 12, 9), m: few(b, 16, 9, 6), rough: 0.09 }
    );
    for (const [w, r, e] of [
      [
        [
          [-1.2, 4.1, 0],
          [-0.4, 4.5, 0.02],
          [0.5, 4.62, 0],
          [1.3, 4.9, -0.1],
          [2.1, 5.3, -0.1]
        ],
        0.2,
        0.06
      ],
      [
        [
          [-1.2, 5.2, 0],
          [-1.8, 6.1, 0.3],
          [-2.2, 6.8, 0.4]
        ],
        0.17,
        0.05
      ],
      [
        [
          [-1.2, 5.6, 0],
          [-0.8, 6.5, -0.3],
          [-0.4, 7.2, -0.4]
        ],
        0.18,
        0.05
      ],
      [
        [
          [-1.25, 4.6, 0],
          [-1.9, 5.0, -0.7],
          [-2.3, 5.7, -1.0]
        ],
        0.13,
        0.04
      ],
      [
        [
          [-1.15, 5.0, 0],
          [-0.7, 5.5, 0.8],
          [-0.4, 6.1, 1.1]
        ],
        0.13,
        0.04
      ]
    ]) {
      limb(b, w, v => r + (e - r) * v, k[1], { n: few(b, 11, 6, 5), m: few(b, 8, 4, 3), rough: 0.08 });
      tips.push(w.at(-1));
    }
    wrap(b, 0.75, 4.67, 0, 0.17, few(b, 4, 2, 1));
    for (const [i, [x, y, z]] of tips.entries())
      clump(b, x, y + 0.2, z, [1.0, 1.05, 1.15, 0.9, 1][i], i % 2 ? '#86a83e' : '#9ab84a', '#4a6a2c', LEAVES);
    for (const [x, y, z, r] of [
      [-1.3, 7.5, 0.1, 1.05],
      [-2.9, 6.3, -0.2, 0.95],
      [0.5, 6.7, 0.5, 1],
      [-1.5, 6.5, 1.2, 0.95],
      [-1.1, 6.2, -1.3, 1],
      [1.3, 5.4, 0.5, 0.8]
    ])
      clump(b, x, y, z, r, '#8fb044', '#4a6a2c', LEAVES);
    // pieces of plank for climbing, a heart in the bark, and a house for a bird
    W(b, () => {
      for (const [i, y] of [0.7, 1.2, 1.72, 2.25, 2.8].entries())
        b.box(
          0.62,
          0.12,
          0.06,
          ['#c8503a', '#c98a52', '#e0a53a', '#b5834e', '#3f8f88'][i],
          -1.17 + (i % 2) * 0.03,
          y,
          0.47 - y * 0.03,
          [0, 0, [0.06, -0.05, 0.03, -0.08, 0.05][i]],
          { vary: 0.07 }
        );
    });
    if (!b.far)
      on(b, [-1.14, 3.75, 0.42], 0, () => {
        W(b, () => {
          b.box(0.34, 0.4, 0.3, '#d9743f', 0, 0, 0);
          for (const q of [-1, 1]) b.box(0.3, 0.04, 0.42, '#3f8f88', q * 0.11, 0.25, 0.02, [0, 0, -q * 0.7]);
          b.beam([0, -0.09, 0.14], [0, -0.09, 0.26], 0.014, '#f2dcae', { seg: 5 });
        });
        N(b, () => b.cyl(0.06, 0.06, 0.01, '#2a1c14', 0, 0.03, 0.152, [Math.PI / 2, 0, 0], { seg: few(b, 12, 8) }));
      });
    cap(b, -0.55, 0.55, 0.15, 0.11, 0.9, '#d9482e');
    cap(b, -0.68, 0.66, 0.09, 0.07, 2.2, '#d9482e');
    tuftOf(b, -1.75, 0, 0.35, 20, 0.45);
    tuftOf(b, -0.7, 0, -0.45, 20, 0.45);
    b.post(0.42, 6, -1.2, 0);
  },
  // ---- the pickup: red once, and mostly still
  'pickup-red': b => {
    const red = '#a34c3e';
    car(b, {
      L: 2.7,
      W: 1.05,
      col: red,
      two: red,
      belt: 1.12,
      hood: 1.06,
      trunk: 1.12,
      H: 1.74,
      cab: [-0.45, 1.05, -0.35, 0.6],
      posts: [],
      ax: [-1.7, 1.75],
      R: 0.42,
      sill: 0.38,
      glass: 0.7,
      rust: 12,
      grille: 1.2,
      rim: '#d8cdb8',
      wheels: [1, 1, 1, 1],
      seams: [-0.35, 0.95],
      grips: [-0.15],
      chrome: '#a89e8e',
      roof: '#b87062',
      rustC: ['#c48a78', '#7c4a35', '#96593a', '#b9796a'],
      tail: [
        [-2.6, 0.62],
        [-2.68, 0.62],
        [-2.7, 0.6],
        [-2.62, 0.44]
      ],
      scuttle: [],
      more: ({ H, top, W: w }) => {
        rack(b, -0.35, 0.6, H + 0.05, top * 0.95);
        const arch = Array.from({ length: few(b, 11, 7, 5) }, (_, i, n = few(b, 11, 7, 5) - 1) => {
          const a = Math.PI - (i / n) * Math.PI;
          return [-1.7 + Math.cos(a) * 0.53, Math.max(0.6, 0.42 + Math.sin(a) * 0.53)];
        });
        P(b, () => {
          for (const q of [-1, 1]) {
            plate(
              b,
              [[-2.68, 0.6], ...arch, [-0.42, 0.6], [-0.42, 1.17], [-2.68, 1.17]],
              q > 0 ? w - 0.09 : -w,
              q > 0 ? w : -w + 0.09,
              red
            );
            // a lip round the wheel, and the wing in front of it in a colour that came off another car
            b.tube(
              Array.from({ length: 9 }, (_, i) => {
                const a = Math.PI + 0.2 - (i / 8) * (Math.PI + 0.4);
                return [-1.7 + Math.cos(a) * 0.53, 0.42 + Math.sin(a) * 0.53, q * (w + 0.01)];
              }),
              0.04,
              0.04,
              '#8d3f34',
              { per: 1 }
            );
            b.tube(
              Array.from({ length: 9 }, (_, i) => {
                const a = Math.PI + 0.1 - (i / 8) * (Math.PI + 0.2);
                return [1.75 + Math.cos(a) * 0.53, 0.42 + Math.sin(a) * 0.53, q * (w - 0.005)];
              }),
              0.036,
              0.036,
              '#8d3f34',
              { per: 1 }
            );
            b.box(2.3, 0.05, 0.16, '#b56a5a', -1.55, 1.18, q * (w - 0.05));
            b.box(0.9, 0.05, 0.16, '#57504a', 0.25, 0.37, q * (w + 0.04));
          }
          slab(b, -2.7, -2.6, 0.62, 1.16, -w, w, red);
          slab(b, -0.52, -0.42, 0.6, 1.18, -w, w, red);
        });
        on(b, [-2.705, 0.9, 0], [0, -Math.PI / 2, 0], () =>
          P(b, () =>
            carve(b, 'RUSTY', -0.62, -0.12, 0.25, 1.24, 0.03, '#f7e8c8', 0.002, {
              flat: 1,
              thick: 0.006,
              gap: 0.06,
              tilt: 1
            })
          )
        );
        W(b, () => {
          for (let i = 0; i < 8; i++)
            b.box(2.06, 0.04, 0.22, pick(b, ['#8a7461', '#7b6654', '#94806b']), -1.56, 0.64, (i / 7 - 0.5) * 1.62);
          for (const q of [-1, 1]) b.box(0.9, 0.24, 0.24, '#5b3a2c', -1.7, 0.76, q * 0.82);
        });
        // on the roof: a rolled mattress, and a suitcase under a strap
        limb(
          b,
          [
            [-0.12, H + 0.25, -0.55],
            [-0.12, H + 0.25, 0.35]
          ],
          0.16,
          u => (Math.floor(u * 14) % 2 ? '#f2dcae' : '#4f78b8'),
          {
            mt: MT.CLOTH,
            n: 14,
            m: few(b, 2, 1, 1),
            cut: 1,
            pale: '#f2dcae',
            grain: '#4f78b8',
            rough: 0.04,
            ref: [0, 1, 0]
          }
        );
      }
    });
    chest(b, 0.55, -1.0, 0.66, 0.4, 0.3, 1);
    tyre4(b, -1.35, 0.76, -0.2, [Math.PI / 2, 0, 0], 0.4, 0.22);
    tyre4(b, -1.3, 0.97, -0.15, [Math.PI / 2 + 0.08, 0, 0.6], 0.4, 0.22);
    weeds(b, 2.6, 1.05, 5);
  }
};
