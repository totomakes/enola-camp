// Everything with wheels in the junkyard. Lengthwise along x, nose towards +x.
import * as THREE from 'three';
import { Ring, Turned, MT, own } from './look.js';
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
  made,
  pick,
  rr,
  MOSS,
  IVY2,
  DARK
} from './kit.js';
import { Build } from './models.js';

const RUST = '#7c4a35',
  RUST2 = '#96593a',
  STEEL = '#77726c',
  RUB = '#37343a',
  SEAT = '#57483f',
  GLASS = '#465558';
const lite = () => Build.lite;
// one wheel, lying on its axle along z. flat = no air left
export const wheel = (b, x, y, z, R = 0.36, o = {}) =>
  on(b, [x, y, z], [0, 0, o.turn || 0], () => {
    const w = o.w ?? 0.24,
      P = (...a) => a.map(([r, t]) => new THREE.Vector2(r * R, t * w)),
      s = Math.sign(o.out ?? 1);
    if (!o.bare) {
      on(b, [0, o.flat ? -0.05 : 0, 0], [Math.PI / 2, 0, 0], () => {
        const a = b.mt;
        b.mt = MT.MOSS;
        b.add(
          new Turned(
            P(
              [0.6, -0.42],
              [0.82, -0.5],
              [0.97, -0.38],
              [1, -0.14],
              [0.985, 0],
              [1, 0.14],
              [0.97, 0.38],
              [0.82, 0.5],
              [0.6, 0.42]
            )
          ),
          RUB,
          [0, 0, 0],
          [0, 0, 0],
          [1, 1, o.flat ? 0.9 : 1],
          0,
          0,
          0.05
        );
        if (!lite() && !b.far)
          ink(b, 0, () => {
            for (let i = 0; i < 20; i++) {
              const t = (i / 20) * TAU;
              b.box(0.02, w * 0.8, 0.03, '#26242a', Math.cos(t) * R * 0.985, 0, Math.sin(t) * R * 0.985, [0, -t, 0]);
            }
          });
        b.mt = a;
      });
    }
    made(b, MT.METAL, () => {
      const c = o.rim || '#8b857c',
        r = [Math.PI / 2, 0, 0];
      b.cyl(0.6 * R, 0.6 * R, w * 0.78, '#4a4541', 0, 0, 0, r, { seg: 14 });
      b.add(new Ring(0.56 * R, 0.05 * R, 5, 16), c, [0, 0, s * w * 0.4]);
      const n = o.spokes ?? 5;
      if (n)
        for (let i = 0; i < n; i++) {
          const t = (i / n) * TAU + 0.3;
          b.box(0.5 * R, 0.2 * R, 0.03, c, Math.cos(t) * 0.3 * R, Math.sin(t) * 0.3 * R, s * w * 0.41, [0, 0, t]);
        }
      else b.cyl(0.52 * R, 0.56 * R, 0.05, c, 0, 0, s * w * 0.4, r, { seg: 14 });
      b.cyl(0.15 * R, 0.17 * R, 0.07, c, 0, 0, s * w * 0.44, r, { seg: 9 });
    });
  });
// a loose tyre: flat tread, bulging sides, a dark hollow
export const tyre = (b, x, y, z, r = [Math.PI / 2, 0, 0], R = 0.5) =>
  on(b, [x, y, z], r, () =>
    on(b, [0, 0, 0], [Math.PI / 2, 0, 0], () => {
      const w = R * 0.56,
        pt = [
          [0.6, -0.3],
          [0.66, -0.45],
          [0.84, -0.5],
          [0.96, -0.4],
          [1, -0.2],
          [0.985, 0],
          [1, 0.2],
          [0.96, 0.4],
          [0.84, 0.5],
          [0.66, 0.45],
          [0.6, 0.3],
          [0.7, 0],
          [0.6, -0.3]
        ].map(([q, t]) => new THREE.Vector2(q * R, t * w));
      made(b, MT.MOSS, () => {
        b.add(
          new THREE.LatheGeometry(b.far ? pt.filter((_, i) => i % 2 === 0) : pt, b.far || lite() ? 14 : 24),
          '#3a373c',
          [0, 0, 0],
          [0, 0, 0],
          [1, 1, 1],
          0,
          0,
          0.05
        );
        if (!b.far && !lite())
          ink(b, 0, () => {
            for (let i = 0; i < 22; i++) {
              const t = (i / 22) * TAU,
                q = i % 2 ? 0.12 : -0.12;
              b.box(0.014, w * 0.34, 0.03, '#242228', Math.cos(t) * R * 0.992, q * w * 1.6, Math.sin(t) * R * 0.992, [
                0,
                -t,
                0
              ]);
            }
          });
      });
    })
  );
// a side outline pushed across the car, then drawn in at the nose, the tail and towards the top
export const shell = (b, pts, z0, z1, col, warp, vary = 0.03) => {
  const fine = [];
  pts.forEach((p, i) => {
    const q = pts[(i + 1) % pts.length],
      n = b.far ? 1 : Math.max(1, Math.ceil(Math.hypot(q[0] - p[0], q[1] - p[1]) / 0.34));
    for (let k = 0; k < n; k++)
      fine.push(new THREE.Vector2(p[0] + ((q[0] - p[0]) * k) / n, p[1] + ((q[1] - p[1]) * k) / n));
  });
  const bv = b.far ? 0 : 0.035,
    g = new THREE.ExtrudeGeometry(new THREE.Shape(fine), {
      depth: z1 - z0 - bv * 2,
      bevelEnabled: bv > 0,
      bevelThickness: bv,
      bevelSize: bv,
      bevelOffset: -bv,
      bevelSegments: 1
    }),
    a = g.attributes.position;
  g.deleteAttribute('uv');
  g.deleteAttribute('normal');
  for (let i = 0; i < a.count; i++) {
    const x = a.getX(i),
      y = a.getY(i),
      z = a.getZ(i) + z0 + bv;
    a.setZ(i, z * warp(x, y));
  }
  b.add(g, col, [0, 0, 0], [0, 0, 0], [1, 1, 1], 0, 0, vary);
};
export const arc = (x, y, r, n, a0 = Math.PI, a1 = 0) =>
  Array.from({ length: n + 1 }, (_, i) => {
    const t = a0 + ((a1 - a0) * i) / n;
    return [x + Math.cos(t) * r, y + Math.sin(t) * r];
  });
export const quad = (b, p, q, r, s, col, o) => raw(b, [...p, ...q, ...r, ...p, ...r, ...s], col, { vary: 0.02, ...o });
export const rust = (b, n, x0, x1, W, y0, y1, cols = [RUST, RUST2, '#5f4a40']) => {
  for (const s of [-1, 1])
    on(b, [0, 0, s * W], s > 0 ? 0 : Math.PI, () => {
      for (let i = 0; i < n; i++) {
        const rx = rr(b, 0.07, 0.2);
        blot(b, s * rr(b, x0 + rx, x1 - rx), rr(b, y0, y1), rx, rr(b, 0.04, 0.1), pick(b, cols), 0.004);
      }
    });
};

// s: L half length, W half width, belt, hood, trunk, cab [rear foot, front foot, rear roof, front roof], H roof, wheels [rear, front], and what is left of it
export function car(b, s) {
  const {
      L = 2.4,
      W = 0.98,
      belt = 1.0,
      hood = 0.9,
      trunk = 1.0,
      H = 1.52,
      cab = [-1.5, 1.0, -0.95, 0.4],
      ax = [-1.45, 1.5],
      col,
      two = col,
      R = 0.36,
      sill = 0.3,
      lift = 0
    } = s,
    [ra, fa, rb, fb] = cab,
    T = 0.78,
    top = W * 0.8;
  const warp = (x, y) =>
      1 -
      0.11 * Math.min(1, Math.abs(x) / L) ** 5 -
      0.05 * Math.max(0, (y - 0.72) / 0.4) ** 2 -
      0.06 * Math.max(0, (0.52 - y) / 0.22),
    P = MT.PAINT;
  on(b, [0, lift, 0], 0, () => {
    made(b, P, () => {
      // the tub: nose, tail and floor in one piece, then the sides with the doors
      const bot = [
          ...arc(ax[1], R, R + 0.1, b.far ? 4 : 9, 0, Math.PI).map(p => [p[0], Math.max(sill, p[1])]),
          ...arc(ax[0], R, R + 0.1, b.far ? 4 : 9, 0, Math.PI).map(p => [p[0], Math.max(sill, p[1])])
        ],
        nose = s.nose || [
          [L - 0.04, sill + 0.06],
          [L, 0.58],
          [L - 0.03, hood - 0.1],
          [L - 0.14, hood]
        ],
        tail = s.tail || [
          [-L + 0.1, trunk],
          [-L + 0.01, trunk - 0.12],
          [-L, 0.6],
          [-L + 0.07, sill + 0.06]
        ];
      shell(
        b,
        [
          [L - 0.12, sill],
          ...bot,
          [-L + 0.14, sill],
          ...tail.slice().reverse(),
          [ra, Math.max(trunk, belt) + 0.02],
          [ra + 0.03, 0.5],
          [fa - 0.12, 0.5],
          [fa, belt + 0.02],
          ...(s.scuttle || []),
          ...nose.slice().reverse()
        ],
        -W,
        W,
        col,
        warp
      );
      for (const q of [-1, 1]) {
        if (s.open === q) {
          shell(
            b,
            [
              [ra, 0.46],
              [ra, belt],
              [0.05, belt],
              [0.05, 0.46]
            ],
            q > 0 ? W - 0.09 : -W,
            q > 0 ? W : -W + 0.09,
            two,
            warp
          );
          on(b, [fa - 0.1, 0, q * W], [0, q * 1.15, 0], () => {
            slab(b, -0.95, 0, 0.36, belt, -0.04, 0.04, two);
            b.beam([-0.02, belt, 0], [-0.45, H - 0.05, 0], 0.028, two);
            b.beam([-0.45, H - 0.05, 0], [-0.9, H - 0.06, 0], 0.028, two);
            b.beam([-0.9, H - 0.06, 0], [-0.93, belt, 0], 0.028, two);
          });
        } else
          shell(
            b,
            [
              [ra, 0.46],
              [ra, belt],
              [fa, belt],
              [fa, 0.46]
            ],
            q > 0 ? W - 0.09 : -W,
            q > 0 ? W : -W + 0.09,
            two,
            warp
          );
      }
      // roof with a crown, and the posts that carry it
      if (!s.noRoof)
        cloth(
          b,
          (u, v) => {
            const x = rb - 0.05 + (fb - rb + 0.1) * u,
              k = v * 2 - 1,
              e = Math.min(1, Math.min(u, 1 - u) * 6);
            return [
              x,
              H -
                0.09 * Math.abs(k) ** 3 -
                0.05 * (1 - e) ** 2 +
                (s.dent ? -0.07 * Math.exp(-(((u - 0.5) / 0.2) ** 2) - ((k - 0.2) / 0.4) ** 2) : 0),
              k * (top + 0.02)
            ];
          },
          b.far ? 3 : 7,
          b.far ? 4 : 8,
          s.roof || col,
          { th: 0.022, vary: 0.02 }
        );
      for (const q of [-1, 1]) {
        const zb = q * W * 0.93,
          zt = q * top;
        for (const [x0, x1, r] of [
          [fa, fb, 0.034],
          [ra, rb, s.fat || 0.05],
          ...(s.posts || [(ra + fa) / 2 - 0.08]).map(x => [x, x, 0.032])
        ])
          b.beam([x0, belt, zb], [x1, H - 0.07, zt], r, col, { seg: 6 });
        b.beam([rb, H - 0.075, zt], [fb, H - 0.075, zt], 0.035, col, { seg: 6 });
      }
      b.beam([fb, H - 0.07, -top], [fb, H - 0.07, top], 0.03, col, { seg: 6 });
      b.beam([rb, H - 0.07, -top], [rb, H - 0.07, top], 0.03, col, { seg: 6 });
    });
    // glass: whole panes, starred ones, or nothing
    const pane = (a, c, d, e, whole) =>
      made(b, 1.1, () => {
        if (whole) quad(b, a, c, d, e, GLASS, { glow: 0.05 });
        else {
          const m = a.map((v, i) => (v + c[i] * 2 + d[i]) / 4);
          raw(b, [...a, ...m, ...e.map((v, i) => a[i] + (v - a[i]) * 0.45)], GLASS, { vary: 0.02 });
        }
      });
    const gl = s.glass ?? 1;
    if (gl) {
      const e = 0.97;
      pane(
        [fa - 0.03, belt + 0.02, -W * 0.88],
        [fa - 0.03, belt + 0.02, W * 0.88],
        [fb + 0.01, H - 0.09, top * 0.94],
        [fb + 0.01, H - 0.09, -top * 0.94],
        gl > 0.5
      );
      pane(
        [ra + 0.03, belt + 0.02, W * 0.88],
        [ra + 0.03, belt + 0.02, -W * 0.88],
        [rb - 0.01, H - 0.09, -top * 0.94],
        [rb - 0.01, H - 0.09, top * 0.94],
        gl > 0.3
      );
      const xs = [[ra, rb], ...(s.posts || [(ra + fa) / 2 - 0.08]).map(x => [x, x]), [fa, fb]];
      for (const q of [-1, 1])
        for (let i = 1; i < xs.length; i++) {
          if (b.R() > gl * 0.75) continue;
          const A = xs[i - 1],
            B = xs[i];
          pane(
            [A[0] + 0.05, belt, q * W * 0.92 * e],
            [B[0] - 0.05, belt, q * W * 0.92 * e],
            [B[1] - 0.04, H - 0.1, q * top * e],
            [A[1] + 0.04, H - 0.1, q * top * e],
            b.R() < 0.6 + gl * 0.3
          );
        }
    }
    if (!b.far) {
      // seats, wheel and dash, seen through the windows
      made(b, MT.CLOTH, () => {
        for (const z of [-0.42, 0.42]) {
          b.box(0.5, 0.2, 0.56, SEAT, fa - 1.05, 0.66, z * W);
          b.box(0.16, 0.62, 0.54, SEAT, fa - 1.32, 0.96, z * W, [0, 0, 0.16]);
        }
        if (fa - ra > 2.2) {
          b.box(0.44, 0.2, W * 1.6, SEAT, ra + 0.5, 0.66, 0);
          b.box(0.16, 0.55, W * 1.6, SEAT, ra + 0.28, 0.92, 0, [0, 0, 0.2]);
        }
      });
      made(b, MT.PLAIN, () => {
        b.box(0.24, 0.2, W * 1.66, DARK, fa - 0.22, belt - 0.08, 0);
        b.add(new Ring(0.17, 0.018, 5, 16), DARK, [fa - 0.5, belt + 0.02, 0.4 * W], [0, Math.PI / 2, -0.4]);
      });
      // seams, handles, mirrors, trim
      ink(b, 0, () => {
        for (const q of [-1, 1]) {
          const z = q * (W + 0.002);
          for (const x of s.seams || [ra + 0.2, (ra + fa) / 2 - 0.08, fa - 0.08]) {
            const k = W * warp(x, 0.7);
            b.box(0.014, belt - 0.46, 0.012, '#2f2724', x, (belt + 0.42) / 2, q * (k + 0.001));
          }
          for (const x of s.grips || [(ra + fa) / 2 + 0.08, ra + 0.34])
            b.box(0.16, 0.035, 0.03, '#a8a096', x, belt - 0.12, z);
          b.box(L * 1.5, 0.03, 0.016, s.trim || '#8d857b', -0.05, 0.68, q * W * 0.992);
        }
      });
      made(b, P, () => {
        for (const q of [-1, 1]) {
          b.beam([fa - 0.12, belt + 0.02, q * W * 0.93], [fa - 0.1, belt + 0.1, q * (W + 0.12)], 0.014, DARK);
          b.box(0.08, 0.12, 0.2, col, fa - 0.12, belt + 0.14, q * (W + 0.15));
        }
      });
    }
    // nose and tail
    made(b, MT.METAL, () => {
      const bz = W * 0.96,
        y = s.bump ?? 0.47,
        c = s.chrome || '#9a948a';
      for (const q of [1, -1]) {
        const X = q * (L + 0.03);
        b.box(0.1, 0.14, bz * 1.8, c, X, y, 0);
        for (const z of [-1, 1]) b.box(0.34, 0.14, 0.07, c, X - q * 0.13, y, z * bz * 0.945, [0, q * z * 0.2, 0]);
      }
      b.box(0.03, 0.11, 0.44, '#cfc6b2', L + 0.09, y, 0);
      b.box(0.03, 0.11, 0.44, '#cfc6b2', -L - 0.09, y, 0);
      const gy = (hood + 0.58) / 2,
        gh = hood - 0.68;
      if (s.grille !== 0) {
        const gw = s.grille || 0.95;
        b.box(0.05, gh, gw, '#2c2725', L - 0.005, gy, 0);
        ink(b, 0, () => {
          if (s.tall)
            for (let i = 0; i < 9; i++) b.box(0.03, gh * 0.96, 0.022, c, L + 0.03, gy, (i / 8 - 0.5) * gw * 0.92);
          else
            for (let i = 0; i < 5; i++) b.box(0.03, 0.018, gw * 0.96, c, L + 0.03, gy + (i / 4 - 0.5) * gh * 0.84, 0);
        });
        b.box(0.05, gh + 0.06, 0.035, c, L + 0.015, gy, -gw / 2);
        b.box(0.05, gh + 0.06, 0.035, c, L + 0.015, gy, gw / 2);
        b.box(0.05, 0.035, gw, c, L + 0.015, gy + gh / 2 + 0.02, 0);
      }
    });
    for (const q of [-1, 1]) {
      const z = q * W * 0.74,
        y = (hood + 0.6) / 2;
      if (s.lamps !== 'none')
        made(b, 1.1, () => {
          const lit = s.lit ? 1.6 : 0.12,
            c = s.lit ? '#ffe7ad' : '#cfcbb4';
          if (s.round) {
            b.add(new Ring(0.14, 0.03, 6, 18), '#a49d92', [L - 0.005, y, z], [0, Math.PI / 2, 0]);
            b.add(new THREE.SphereGeometry(0.125, 14, 10), c, [L - 0.03, y, z], [0, 0, 0], [0.6, 1, 1], 0, lit, 0.02);
          } else {
            b.box(0.05, 0.17, 0.3, c, L - 0.01, y, z, [0, q * -0.12, 0], { glow: lit, vary: 0.02 });
            b.box(0.05, 0.1, 0.1, '#b8662c', L - 0.06, y, q * W * 0.93, [0, q * -0.5, 0], { glow: 0.05 });
          }
          b.box(0.04, 0.16, 0.24, '#8a2f2a', -L - 0.005, trunk - 0.2, q * W * 0.72, [0, 0, 0], { glow: 0.05 });
        });
    }
    // wheels: some whole, some flat, some gone
    const wh = s.wheels ?? [1, 1, 1, 1];
    let i = 0;
    for (const x of ax)
      for (const q of [-1, 1]) {
        const k = wh[i++];
        if (k === 0) {
          made(b, MT.METAL, () => b.cyl(0.1, 0.1, 0.14, RUST, x, R, q * W * 0.76, [Math.PI / 2, 0, 0], { seg: 9 }));
          continue;
        }
        wheel(b, x, k === 2 ? R - 0.07 : R, q * W * 0.84, R, {
          out: q,
          flat: k === 2,
          bare: k === 3,
          rim: s.rim,
          spokes: s.spokes ?? 0,
          turn: b.R() * 3
        });
      }
    made(b, MT.METAL, () => b.box(L * 1.5, 0.1, W * 1.1, '#3b3330', 0, 0.3, 0));
    rust(b, s.rust ?? 7, ax[0] + R + 0.12, ax[1] - R - 0.12, W * 0.995, 0.56, belt - 0.12, s.rustC);
    if (!b.far)
      on(b, [0, hood + 0.012, 0], [-Math.PI / 2, 0, 0], () => {
        for (let k = 0; k < 3; k++)
          blot(
            b,
            rr(b, fa + 0.25, L - 0.3),
            rr(b, -0.6, 0.6),
            rr(b, 0.1, 0.28),
            rr(b, 0.08, 0.2),
            pick(b, s.rustC || [RUST, RUST2]),
            0.012
          );
      });
    s.more?.({ L, W, belt, hood, trunk, H, ra, fa, rb, fb, top });
  });
  b.solid(L * 2 + 0.1, belt + lift, W * 2);
  b.solid(fb - rb + 0.3, H + lift, top * 2 + 0.1, (rb + fb) / 2, belt + lift - 0.1, 0);
}
export const rack = (b, x0, x1, y, w, col = '#5d534c') =>
  made(b, MT.METAL, () => {
    for (const z of [-w, w]) {
      b.beam([x0, y + 0.13, z], [x1, y + 0.13, z], 0.022, col);
      for (const x of [x0, (x0 + x1) / 2, x1]) b.beam([x, y - 0.04, z], [x, y + 0.13, z], 0.018, col);
    }
    for (const x of [x0, x1]) b.beam([x, y + 0.13, -w], [x, y + 0.13, w], 0.022, col);
    for (let i = 0; i < 6; i++) b.box(x1 - x0, 0.025, 0.1, col, (x0 + x1) / 2, y + 0.04, (i / 5 - 0.5) * w * 1.8);
  });
export const weeds = (b, L, W, n = 5) => {
  for (let i = 0; i < n; i++) {
    const s = b.R() < 0.5 ? -1 : 1;
    tuftOf(b, rr(b, -L, L), 0, s * (W + rr(b, 0.02, 0.2)), 12, rr(b, 0.25, 0.5));
  }
};
const bricks = (b, x, z, n = 2) =>
  made(b, MT.STONE, () => {
    for (let i = 0; i < n; i++)
      for (const k of [-0.13, 0.13])
        b.box(
          i % 2 ? 0.24 : 0.46,
          0.13,
          i % 2 ? 0.46 : 0.24,
          pick(b, ['#a8604c', '#96543f', '#b56f58']),
          x + (i % 2 ? k : 0),
          0.07 + i * 0.135,
          z + (i % 2 ? 0 : k)
        );
  });
const SED = { col: '#a06f6b' };
const STACK = (col, two, o) => b => car(b, { col, two, rust: 9, wheels: [3, 0, 3, 3], glass: 0.2, ...o });

export const CARS = {
  'car-overgrown': b => {
    car(b, {
      L: 2.45,
      col: '#80655a',
      hood: 0.98,
      belt: 1.05,
      trunk: 1.08,
      H: 1.66,
      cab: [-2.25, 0.85, -2.05, 0.35],
      posts: [-1.3, -0.25],
      R: 0.38,
      round: 1,
      glass: 0.7,
      wheels: [1, 2, 1, 1],
      rim: '#8d3b33',
      grille: 1.1,
      chrome: '#a8a094',
      rust: 8,
      seams: [-1.3, -0.25, 0.72],
      grips: [-0.1, -1.15],
      more: ({ H, top, L, W, hood }) => {
        rack(b, -1.8, -0.1, H, top * 0.8);
        made(b, MT.PAINT, () => b.blob(0.3, '#80655a', 1.65, hood - 0.02, 0, [2.4, 0.34, 1.3], { rough: 0 }));
      }
    });
    moss(b, 1.5, 1.02, -0.45, 0.5, 0.35, 0.3);
    moss(b, -0.9, 1.66, 0.3, 0.5, 0.35, 0.2);
    ivy(b, 1.2, 1.02, 0.98, 1.1, 0.75, 'x', { out: 1 });
    ivy(b, -0.6, 1.62, 0.82, 1, 0.8, 'x', { out: 1 });
    ivy(b, 0.6, 1.08, -0.98, 0.9, 0.7, 'x', { out: -1 });
    ivy(b, 2.5, 0.8, 0.4, 0.7, 0.6, 'z', { out: 1 });
    weeds(b, 2.3, 1, 9);
  },
  'car-gutted': b => {
    car(b, {
      col: '#8b847b',
      two: '#7e766d',
      glass: 0,
      wheels: [3, 0, 0, 3],
      lamps: 'none',
      grille: 0,
      rust: 11,
      lift: -0.08,
      rustC: ['#5a4a42', '#6e5548', '#a39a8e'],
      trim: '#6d655d',
      dent: 1,
      chrome: '#6b645c'
    });
    made(b, MT.METAL, () => {
      b.box(0.1, 0.3, 1.5, '#37302c', 2.4, 0.62, 0);
      for (let i = 0; i < 4; i++) b.beam([2.45, 0.45 + i * 0.08, -0.7], [2.47, 0.5 + i * 0.07, 0.7], 0.016, '#4a403a');
      b.beam([2.5, 0.35, -0.9], [2.75, 0.22, 0.95], 0.05, '#6b645c');
    });
    weeds(b, 2.3, 1, 5);
  },
  'car-hatch-teal': b => {
    car(b, {
      L: 2.1,
      col: '#5d9a97',
      two: '#5d9a97',
      H: 1.5,
      cab: [-1.98, 0.85, -1.45, 0.28],
      posts: [-0.35],
      ax: [-1.3, 1.3],
      rim: '#a3a49d',
      chrome: '#4d4b4a',
      glass: 0.8,
      rust: 7,
      belt: 0.97,
      hood: 0.86,
      trunk: 0.97,
      seams: [-0.35, 0.7],
      grips: [-0.18]
    });
    for (const [x, y, z] of [
      [-1.3, 1.46, 0.5],
      [1.1, 0.9, -0.6],
      [0.9, 0.92, 0.3]
    ])
      tuftOf(b, x, y, z, 9, 0.3);
    weeds(b, 2, 1, 3);
  },
  'car-mossy': b => {
    car(b, { ...SED, col: '#966b67', tall: 1, grille: 0.7, wheels: [1, 2, 0, 1], glass: 0.6, rust: 7 });
    for (const [x, y, z, r, q] of [
      [-0.3, 1.5, 0.1, 0.7, 0.5],
      [1.6, 0.93, -0.3, 0.55, 0.4],
      [-1.95, 1.03, 0.2, 0.4, 0.6],
      [1.1, 0.96, 0.55, 0.3, 0.25],
      [0.3, 1.5, -0.45, 0.3, 0.25]
    ])
      moss(b, x, y, z, r, q, 0.25);
    tuftOf(b, -1.9, 1.03, -0.3, 14, 0.45);
    weeds(b, 2.3, 1, 6);
  },
  'car-wagon': b => {
    car(b, {
      L: 2.4,
      col: '#9c9b8c',
      H: 1.56,
      cab: [-2.2, 0.95, -1.95, 0.35],
      posts: [-1.25, -0.2],
      trunk: 1,
      glass: 0.8,
      rim: '#7f7c74',
      rust: 6,
      seams: [-1.25, -0.2, 0.8],
      grips: [-0.05, -1.1],
      more: ({ H, top }) =>
        made(b, MT.METAL, () => {
          for (const z of [-0.5, -0.17, 0.17, 0.5]) b.box(1.9, 0.03, 0.045, '#6f6b63', -0.85, H + 0.03, z);
          for (const z of [-top * 0.88, top * 0.88]) b.beam([-1.85, H + 0.06, z], [0.1, H + 0.06, z], 0.022, '#6f6b63');
        })
    });
    weeds(b, 2.3, 1, 4);
  },
  'car-sedan-pink': b => {
    car(b, { col: '#c4939a', tall: 1, grille: 0.7, rim: '#9d978e', glass: 0.9, rust: 4, rustC: ['#a8707a', RUST2] });
    moss(b, -0.3, 1.5, 0.2, 0.55, 0.35, 0.15);
    moss(b, 1.7, 0.93, 0.45, 0.35, 0.3, 0.15);
    moss(b, -2, 1.03, -0.3, 0.35, 0.4, 0.15);
    weeds(b, 2.3, 1, 3);
  },
  'car-wreck': b => {
    car(b, {
      col: '#7b4640',
      two: '#854f46',
      wheels: [3, 0, 3, 3],
      lift: 0.18,
      open: 1,
      glass: 0.25,
      rust: 12,
      hood: 0.72,
      nose: [
        [2.36, 0.36],
        [2.4, 0.58],
        [2.38, 0.84],
        [2.3, 0.9],
        [2.24, 0.9],
        [2.2, 0.74]
      ],
      rustC: ['#a98a80', '#5f3732', '#96593a'],
      rim: '#a23a44'
    });
    made(b, MT.METAL, () => {
      b.box(0.7, 0.34, 0.7, '#3a3634', 1.65, 0.98, 0);
      b.cyl(0.2, 0.2, 0.1, '#6a645e', 1.6, 1.2, 0);
      for (let i = 0; i < 4; i++) {
        b.tube(
          [
            [1.4 + i * 0.16, 1.14, 0.3],
            [1.45 + i * 0.16, 1.24, 0.42],
            [1.5 + i * 0.15, 1.05, 0.6]
          ],
          0.022,
          0.022,
          '#1f1d1f'
        );
      }
      b.box(0.3, 0.22, 0.3, '#4f4a47', 2, 0.98, -0.5);
      b.cyl(0.14, 0.14, 0.2, '#837b71', 1.25, 1.02, 0.55);
    });
    for (const x of [-1.15, 1.05]) for (const z of [-0.72, 0.72]) bricks(b, x, z, 3);
    on(b, [0, 0.18, 0.985], 0, () => {
      blot(b, -0.9, 0.72, 0.3, 0.2, '#cfc3ae', 0.012);
      blot(b, -0.6, 0.66, 0.2, 0.16, '#cfc3ae', 0.013);
    });
    weeds(b, 2.3, 1, 4);
  },
  'car-classic': b => {
    car(b, {
      col: '#b3a08a',
      round: 1,
      tall: 1,
      grille: 0.55,
      hood: 0.96,
      belt: 1.03,
      trunk: 1.02,
      H: 1.55,
      cab: [-1.35, 0.9, -0.9, 0.4],
      glass: 0.6,
      rust: 9,
      chrome: '#b9b2a5',
      rustC: ['#7d6450', '#8e6f57', '#65574a'],
      spokes: 0,
      rim: '#b9b2a5',
      more: ({ L, W }) => {
        for (const q of [-1, 1])
          made(b, MT.PAINT, () => {
            raw(
              b,
              [
                -L + 1.1,
                1.0,
                q * W * 0.9,
                -L - 0.05,
                1.24,
                q * W * 0.88,
                -L,
                0.84,
                q * W * 0.9,
                -L + 1.1,
                1.0,
                q * W * 0.82,
                -L,
                0.84,
                q * W * 0.82,
                -L - 0.05,
                1.24,
                q * W * 0.86,
                -L + 1.1,
                1,
                q * W * 0.9,
                -L + 1.1,
                1,
                q * W * 0.82,
                -L - 0.05,
                1.24,
                q * W * 0.88
              ],
              '#b3a08a'
            );
            b.blob(0.17, '#b3a08a', L - 0.32, 0.8, q * W * 0.74, [1.9, 1, 1], { rough: 0 });
          });
      }
    });
    for (const [x, y, z] of [
      [0.1, 1.52, 0.3],
      [-1.9, 1.02, 0.5],
      [1.2, 0.98, -0.6]
    ])
      tuftOf(b, x, y, z, 10, 0.34);
    weeds(b, 2.3, 1, 6);
  },
  'pickup-rack': b => pickup(b, '#6e9391'),
  'pickup-blue': b => pickup(b, '#5a7d9a'),
  'van-teal': b => {
    car(b, {
      L: 2.6,
      W: 1.08,
      col: '#7ba39a',
      belt: 1.35,
      hood: 1.18,
      trunk: 2.1,
      H: 2.22,
      cab: [0.55, 1.95, 0.5, 1.3],
      posts: [],
      ax: [-1.6, 1.65],
      R: 0.4,
      glass: 0.9,
      sill: 0.36,
      rust: 12,
      nose: [
        [2.56, 0.44],
        [2.6, 0.7],
        [2.56, 1.08],
        [2.4, 1.2]
      ],
      tail: [
        [-2.52, 2.2],
        [-2.58, 2.0],
        [-2.6, 0.8],
        [-2.54, 0.44]
      ],
      seams: [0.6, 1.75],
      grips: [0.75],
      chrome: '#a59e92',
      rim: '#8d877d',
      rustC: [RUST, RUST2, '#6b4a3c'],
      trim: '#5f7f78',
      more: ({ W }) => {
        made(b, MT.PAINT, () => {
          slab(b, -2.56, 0.56, 1.3, 2.2, -W * 0.955, W * 0.955, '#7ba39a');
          cloth(
            b,
            (u, v) => [-2.56 + 3.9 * u, 2.24 - 0.1 * Math.abs(v * 2 - 1) ** 4, (v * 2 - 1) * W * 0.94],
            8,
            6,
            '#86aba2',
            { th: 0.03, vary: 0.03 }
          );
          ink(b, 0, () => {
            for (let i = 0; i < 6; i++) b.box(3, 0.03, 0.05, '#6d948b', -0.95, 2.275, (i / 5 - 0.5) * 1.5);
          });
          for (const q of [-1, 1]) {
            b.box(0.02, 1.5, 0.01, '#2f2724', -0.6, 1.4, q * W * 0.96);
            b.box(0.02, 1.5, 0.01, '#2f2724', -2.1, 1.4, q * W * 0.96);
          }
        });
        for (const q of [-1, 1])
          on(b, [0, 0, q * W * 0.958], q > 0 ? 0 : Math.PI, () => {
            for (let i = 0; i < 6; i++)
              blot(
                b,
                q * rr(b, -2.3, 0.3),
                rr(b, 1.3, 2),
                rr(b, 0.1, 0.3),
                rr(b, 0.08, 0.22),
                pick(b, [RUST, RUST2]),
                0.005
              );
            drips(b, q > 0 ? -2.4 : -0.4, q > 0 ? 0.4 : 2.4, 2.1, 0.6, 6, RUST, 0.008);
          });
      }
    });
    tuftOf(b, -1.9, 2.25, 0.5, 16, 0.5);
    moss(b, -1.5, 2.26, 0.2, 0.6, 0.4, 0.2);
    b.solid(3.2, 2.25, 2.1, -1, 1);
    weeds(b, 2.5, 1.1, 5);
  },
  'flatbed-rust': b => truck(b, '#c9672f', '#a95a33'),
  'flatbed-dark': b => truck(b, '#6c5f60', '#5b5150'),
  'box-truck-yellow': b => truck(b, '#c99a3c', '#b48a3a', true),
  'car-pile-3': b => {
    on(b, [-0.1, 0, 1.15], [0, 0.1, 0], () => STACK('#6f6b4f', '#77734f')(b));
    on(b, [0.3, 0, -1.2], [0, -0.12, 0], () => STACK('#5f8ba6', '#5f8ba6')(b));
    on(b, [-0.2, 1.32, 0], [0.05, 0.28, 0.04], () => STACK('#a5443f', '#a5443f', { dent: 1 })(b));
    on(b, [0.2, 2.72, 0.05], [-0.06, -0.2, -0.05], () => STACK('#8e9b6d', '#8e9b6d')(b));
    b.col.length = 0;
    b.solid(4.9, 1.4, 4.4);
    b.solid(4.4, 2.75, 2.3, 0, 1.2);
    b.solid(4.2, 4.2, 2.1, 0, 2.6);
    weeds(b, 2.4, 2.2, 8);
  },
  'car-pile-row': b => {
    for (const [x, y, z, c, r] of [
      [-2.5, 0, -1.25, '#8d877f', 0.06],
      [-2.4, 0, 1.15, '#c2963a', -0.07],
      [2.5, 0, 1.2, '#854b3c', 0.08],
      [2.5, 0, -1.2, '#8a8579', -0.05]
    ])
      on(b, [x, y, z], [0, r, 0], () => STACK(c, c)(b));
    on(b, [0.5, 1.32, 0.25], [0.03, 0.12, -0.03], () => STACK('#9a8f86', '#9a8f86', { dent: 1 })(b));
    b.col.length = 0;
    b.solid(9.9, 1.4, 4.5);
    b.solid(4.6, 2.8, 2.2, 0.5, 1.2);
    weeds(b, 4.6, 2.3, 9);
  },
  forklift,
  excavator
};
export function pickup(b, col) {
  car(b, {
    L: 2.7,
    W: 1.05,
    col,
    two: col,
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
    rust: 10,
    grille: 1.2,
    rim: '#7d776e',
    wheels: [1, 0, 2, 1],
    seams: [-0.35, 0.95],
    grips: [-0.15],
    chrome: '#8d867c',
    rustC: [RUST, '#a5694a', '#6a5b52'],
    tail: [
      [-2.6, 0.62],
      [-2.68, 0.62],
      [-2.7, 0.6],
      [-2.62, 0.44]
    ],
    scuttle: [],
    more: ({ H, top, W }) => {
      rack(b, -0.35, 0.6, H + 0.05, top * 0.95);
      made(b, MT.PAINT, () => {
        for (const q of [-1, 1]) slab(b, -2.68, -0.42, 0.62, 1.16, q > 0 ? W - 0.1 : -W, q > 0 ? W : -W + 0.1, col);
        slab(b, -2.7, -2.6, 0.62, 1.16, -W, W, col);
        slab(b, -0.52, -0.42, 0.6, 1.18, -W, W, col);
        for (const q of [-1, 1]) b.box(2.3, 0.05, 0.16, col, -1.55, 1.17, q * (W - 0.05));
      });
      made(b, MT.WOOD, () => {
        for (let i = 0; i < 8; i++)
          b.box(2.06, 0.04, 0.22, pick(b, ['#8a7461', '#7b6654', '#94806b']), -1.56, 0.64, (i / 7 - 0.5) * 1.62);
      });
      tuftOf(b, -1.2, 0.65, 0.2, 8, 0.25);
    }
  });
  weeds(b, 2.6, 1.05, 5);
}
// a flat-faced truck: cab, then a dropside bed or a box
function truck(b, col, side, boxy) {
  const W = 1.1,
    warp = (x, y) => 1 - 0.05 * Math.max(0, (y - 1.3) / 1) ** 2 - (x > 2.2 ? 0.05 * ((x - 2.2) / 0.6) ** 2 : 0);
  made(b, MT.PAINT, () => {
    const arcs = arc(1.85, 0.46, 0.58, b.far ? 4 : 9, 0, Math.PI).map(p => [p[0], Math.max(0.42, p[1])]);
    shell(
      b,
      [
        [2.72, 0.42],
        ...arcs,
        [0.95, 0.42],
        [0.95, 1.35],
        [1.02, 0.95],
        [2.3, 0.95],
        [2.66, 1.38],
        [2.78, 1.3],
        [2.8, 0.6]
      ],
      -W,
      W,
      col,
      warp
    );
    for (const q of [-1, 1]) {
      shell(
        b,
        [
          [0.95, 0.85],
          [0.95, 1.38],
          [2.66, 1.38],
          [2.66, 0.85]
        ],
        q > 0 ? W - 0.08 : -W,
        q > 0 ? W : -W + 0.08,
        col,
        warp
      );
      for (const [x0, x1] of [
        [0.98, 1.0],
        [2.64, 2.2],
        [2.0, 1.95]
      ])
        b.beam([x0, 1.36, q * W * 0.97], [x1, 2.2, q * W * 0.87], 0.04, col, { seg: 6 });
      b.beam([0.98, 2.2, q * W * 0.87], [2.22, 2.2, q * W * 0.87], 0.04, col, { seg: 6 });
    }
    slab(b, 0.93, 1.0, 0.9, 2.2, -W * 0.93, W * 0.93, col);
    cloth(
      b,
      (u, v) => [
        0.92 + 1.34 * u,
        2.27 - 0.08 * Math.abs(v * 2 - 1) ** 3 - 0.05 * Math.max(0, u * 6 - 5),
        (v * 2 - 1) * W * 0.9
      ],
      6,
      6,
      col,
      { th: 0.03, vary: 0.02 }
    );
  });
  made(b, 1.1, () => {
    quad(b, [2.66, 1.4, -W * 0.9], [2.66, 1.4, W * 0.9], [2.24, 2.17, W * 0.8], [2.24, 2.17, -W * 0.8], GLASS);
    raw(b, [2.67, 1.5, W * 0.1, 2.67, 1.5, W * 0.85, 2.5, 1.8, W * 0.6], '#d9d6c8');
    for (const q of [-1, 1])
      quad(
        b,
        [2.05, 1.38, q * W * 0.96],
        [2.6, 1.38, q * W * 0.96],
        [2.22, 2.14, q * W * 0.86],
        [2.02, 2.14, q * W * 0.86],
        GLASS
      );
  });
  if (!b.far) {
    made(b, MT.CLOTH, () => {
      for (const z of [-0.5, 0.5]) {
        b.box(0.5, 0.2, 0.6, SEAT, 1.55, 1.06, z);
        b.box(0.14, 0.6, 0.58, SEAT, 1.25, 1.35, z);
      }
    });
    b.add(new Ring(0.2, 0.02, 5, 16), DARK, [2.15, 1.45, 0.5], [0, Math.PI / 2, -0.7]);
    ink(b, 0, () => {
      for (const q of [-1, 1]) {
        b.box(0.016, 0.9, 0.01, '#2f2724', 2.08, 0.92, q * W * 0.995);
        b.box(0.016, 0.9, 0.01, '#2f2724', 1.03, 0.92, q * W * 0.995);
        b.box(0.14, 0.035, 0.03, '#a8a096', 1.2, 1.2, q * (W + 0.005));
      }
    });
    for (let i = 0; i < 5; i++)
      b.cyl(0.05, 0.07, 0.06, '#d08a3c', 2.1, 2.29, (i / 4 - 0.5) * 1.4, [0, 0, 0], { seg: 9, glow: 0.06 });
    for (const q of [-1, 1]) {
      b.beam([2.5, 1.4, q * W], [2.6, 1.7, q * (W + 0.2)], 0.015, DARK);
      b.box(0.05, 0.34, 0.18, DARK, 2.58, 1.62, q * (W + 0.24));
    }
  }
  made(b, MT.METAL, () => {
    b.box(0.14, 0.24, 2.3, '#6f6a64', 2.87, 0.5, 0);
    b.box(0.05, 0.34, 1.15, '#3a3431', 2.8, 0.98, 0);
    ink(b, 0, () => {
      for (let i = 0; i < 6; i++) b.box(0.03, 0.022, 1.12, '#a29a8e', 2.835, 0.84 + i * 0.056, 0);
    });
    b.box(0.03, 0.12, 0.44, '#cfc6b2', 2.95, 0.5, 0);
    for (const q of [-1, 1]) b.box(4, 0.14, 0.12, '#433a36', -0.85, 0.62, q * 0.42);
    for (const x of [-2.4, -1, 0.4]) b.box(0.1, 0.1, 1, '#433a36', x, 0.6, 0);
    b.box(0.5, 0.36, 0.34, '#4b433f', 0.15, 0.52, W * 0.78);
    b.cyl(0.2, 0.2, 0.7, '#5a524c', -0.1, 0.52, -W * 0.7, [0, 0, Math.PI / 2], { seg: 12 });
    b.beam([0.84, 0.5, -W * 0.75], [0.84, 2.62, -W * 0.75], 0.05, '#5a4a42');
  });
  for (const q of [-1, 1])
    made(b, 1.1, () => {
      b.box(0.05, 0.2, 0.26, '#d5d0b8', 2.8, 1, q * 0.78, [0, 0, 0], { glow: 0.12 });
      b.box(0.05, 0.1, 0.2, '#b8662c', 2.8, 0.8, q * 0.8);
    });
  for (const q of [-1, 1]) {
    wheel(b, 1.85, 0.45, q * W * 0.84, 0.45, { out: q, w: 0.28, flat: q < 0 });
    wheel(b, -1.75, 0.45, q * W * 0.8, 0.45, { out: q, w: 0.4 });
  }
  if (!boxy) {
    made(b, MT.WOOD, () => {
      for (let i = 0; i < 10; i++)
        b.box(
          3.7,
          0.07,
          0.2,
          pick(b, ['#8a7461', '#7b6654', '#94806b', '#70604f']),
          -1.05,
          0.82,
          (i / 9 - 0.5) * 1.98,
          [0, 0, 0],
          { vary: 0.08 }
        );
    });
    made(b, MT.PAINT, () => {
      for (const q of [-1, 1]) {
        slab(b, -2.9, 0.8, 0.8, 1.3, q * 1.12 - 0.04, q * 1.12 + 0.04, side);
        for (const x of [-2.8, -1.65, -0.45, 0.7]) b.box(0.08, 0.54, 0.13, col, x, 1.05, q * 1.13);
        for (const y of [0.86, 1.24]) b.box(3.7, 0.06, 0.11, col, -1.05, y, q * 1.125);
      }
      slab(b, -2.94, -2.86, 0.8, 1.3, -1.12, 1.12, side);
      slab(b, 0.76, 0.84, 0.8, 1.7, -1.1, 1.1, side);
    });
    b.solid(3.75, 0.87, 2.3, -1.05);
    for (const q of [-1, 1]) b.solid(3.75, 1.3, 0.1, -1.05, 0.5, q * 1.12);
    b.solid(0.1, 1.3, 2.3, -2.9, 0.5);
    b.solid(0.1, 1.7, 2.3, 0.8, 0.5);
  } else {
    made(b, MT.PAINT, () => {
      slab(b, -2.95, 0.82, 0.8, 2.85, -1.15, 1.15, side);
      for (const q of [-1, 1]) {
        for (const y of [0.84, 2.82]) b.box(3.84, 0.1, 0.1, col, -1.06, y, q * 1.14);
        for (const x of [-2.92, 0.79]) b.box(0.1, 2.05, 0.1, col, x, 1.83, q * 1.14);
        on(b, [0, 0, q * 1.152], q > 0 ? 0 : Math.PI, () => {
          const k = q > 0 ? 1 : -1,
            P = ([x, y]) => [x * 1 + (k > 0 ? -1.1 : 1.1), y + 1.35];
          for (const [x, c, r] of [
            [-1.1, '#d9d4c3', 0.12],
            [-0.3, '#4f9c96', 0.13],
            [0.55, '#6a4534', 0.12],
            [1.15, '#d9d4c3', 0.1]
          ])
            paint(
              b,
              [
                [x - 0.25, 0],
                [x - 0.3, 0.8],
                [x + 0.15, 0.95],
                [x + 0.1, 0.4],
                [x - 0.2, 0.35],
                [x + 0.3, 0]
              ].map(P),
              r * 0.8,
              c,
              0.01
            );
          for (let i = 0; i < 6; i++)
            blot(
              b,
              rr(b, -2.6, 0.5) * k,
              rr(b, 0.95, 2.7),
              rr(b, 0.1, 0.3),
              rr(b, 0.08, 0.24),
              pick(b, [RUST, RUST2]),
              0.004
            );
          drips(b, k > 0 ? -2.7 : -0.6, k > 0 ? 0.6 : 2.7, 2.75, 0.6, 6, RUST, 0.006);
        });
      }
      b.box(0.03, 1.9, 1.05, '#a37c34', -2.96, 1.82, -0.54);
      b.box(0.03, 1.9, 1.05, '#a37c34', -2.96, 1.82, 0.54);
      b.beam([-3, 0.95, 0.1], [-3, 2.7, 0.1], 0.025, STEEL);
    });
    b.solid(3.85, 2.88, 2.35, -1.06);
    moss(b, -1.6, 2.86, 0.3, 0.8, 0.5, 0.2);
  }
  for (const q of [-1, 1])
    on(b, [0, 0, q * W], q > 0 ? 0 : Math.PI, () => {
      for (let i = 0; i < 5; i++)
        blot(
          b,
          q * rr(b, 1.15, 2.4),
          rr(b, 1.05, 1.28),
          rr(b, 0.07, 0.2),
          rr(b, 0.05, 0.12),
          pick(b, [RUST, '#8a8078']),
          0.004
        );
    });
  b.solid(2, 1.4, 2.25, 1.85);
  b.solid(1.5, 2.3, 2, 1.65, 1.2);
  weeds(b, 2.7, 1.15, 6);
}
function forklift(b) {
  const Y = '#c99a3a',
    Y2 = '#b18433';
  made(b, MT.PAINT, () => {
    const g = [
      [-1.05, 0.3],
      [-1.12, 0.75],
      [-1.0, 1.12],
      [-0.55, 1.18],
      [-0.45, 0.82],
      [0.25, 0.78],
      [0.32, 1.08],
      [0.52, 1.05],
      [0.56, 0.3]
    ];
    plate(b, g, -0.56, 0.56, Y, { bevel: 0.05 });
    b.box(0.5, 0.2, 0.9, Y2, -0.8, 1.22, 0);
    for (const z of [-0.5, 0.5]) {
      b.beam([-0.85, 1.2, z], [-0.62, 2.12, z * 0.94], 0.045, Y);
      b.beam([0.46, 1.05, z], [0.1, 2.12, z * 0.94], 0.045, Y);
    }
    slab(b, -0.68, 0.18, 2.1, 2.18, -0.55, 0.55, Y);
    ink(b, 0, () => {
      for (let i = 0; i < 5; i++) b.box(0.07, 0.03, 0.5, DARK, -0.52 + i * 0.13, 2.19, 0);
    });
  });
  made(b, MT.CLOTH, () => {
    b.box(0.5, 0.16, 0.56, '#3f3a3a', -0.3, 0.92, 0);
    b.box(0.14, 0.55, 0.54, '#3f3a3a', -0.56, 1.2, 0, [0, 0, 0.15]);
  });
  b.add(new Ring(0.17, 0.02, 5, 16), DARK, [0.16, 1.3, 0], [0, Math.PI / 2, -0.8]);
  b.beam([0.32, 1.05, 0], [0.17, 1.28, 0], 0.022, DARK);
  made(b, MT.METAL, () => {
    const c = '#5b4a44',
      c2 = '#77625a';
    for (const z of [-0.36, 0.36]) {
      b.box(0.1, 2, 0.1, c, 0.78, 1.16, z);
      b.box(0.07, 1.9, 0.07, c2, 0.78, 1.2, z * 0.72);
    }
    for (const y of [0.3, 1.2, 2.1]) b.box(0.08, 0.1, 0.8, c, 0.78, y, 0);
    b.cyl(0.05, 0.05, 1.7, '#a39b90', 0.8, 1.15, 0);
    for (const y of [0.35, 0.75]) b.box(0.07, 0.1, 1, c2, 0.9, y, 0);
    for (let i = 0; i < 6; i++) b.beam([0.9, 0.7, (i / 5 - 0.5) * 0.92], [0.9, 1.3, (i / 5 - 0.5) * 0.92], 0.018, c2);
    b.beam([0.9, 1.3, -0.48], [0.9, 1.3, 0.48], 0.025, c2);
    for (const z of [-0.3, 0.3]) {
      b.box(0.06, 0.5, 0.13, c, 0.96, 0.32, z);
      b.box(1.15, 0.05, 0.13, '#8a7a6e', 1.5, 0.1, z);
    }
  });
  for (const q of [-1, 1]) {
    wheel(b, 0.38, 0.32, q * 0.56, 0.32, { out: q, rim: Y2 });
    wheel(b, -0.78, 0.26, q * 0.52, 0.26, { out: q, rim: Y2 });
  }
  on(b, [0, 0, 0.565], 0, () => {
    for (let i = 0; i < 4; i++) blot(b, rr(b, -0.9, 0.3), rr(b, 0.4, 0.75), 0.12, 0.08, RUST, 0.005);
  });
  tuftOf(b, -1, 0, 0.65, 12, 0.35);
  b.solid(1.8, 1.2, 1.2, -0.25);
  b.solid(0.3, 2.2, 0.95, 0.82);
  b.solid(1, 2.18, 1.15, -0.25, 2);
  b.solid(1.2, 0.14, 0.8, 1.5);
}
function excavator(b) {
  const Y = '#cc9431',
    Y2 = '#a87a2c',
    TR = '#57453d',
    D = '#3c3330';
  made(b, MT.METAL, () => {
    for (const z of [-1.15, 1.15]) {
      const P = [
        ...arc(1.5, 0.46, 0.46, 8, Math.PI / 2, -Math.PI / 2),
        ...arc(-1.5, 0.46, 0.46, 8, -Math.PI / 2, -Math.PI * 1.5)
      ];
      plate(
        b,
        P.map(([x, y]) => [x * 0.96, 0.05 + y * 0.9]),
        z - 0.2,
        z + 0.2,
        '#4a3d37'
      );
      for (let i = 0; i < 34; i++) {
        const t = i / 34,
          per = 3 * 2 + 0.46 * TAU,
          d = t * per;
        let x, y, a;
        if (d < 3) {
          x = -1.5 + d;
          y = 0.93;
          a = 0;
        } else if (d < 3 + 0.46 * Math.PI) {
          const q = (d - 3) / 0.46;
          x = 1.5 + Math.sin(q) * 0.47;
          y = 0.46 + Math.cos(q) * 0.47;
          a = -q;
        } else if (d < 6 + 0.46 * Math.PI) {
          x = 1.5 - (d - 3 - 0.46 * Math.PI);
          y = 0.03;
          a = 0;
        } else {
          const q = (d - 6 - 0.46 * Math.PI) / 0.46;
          x = -1.5 - Math.sin(q) * 0.47;
          y = 0.46 - Math.cos(q) * 0.47;
          a = -q;
        }
        b.box(0.15, 0.07, 0.58, TR, x, y, z, [0, 0, a]);
      }
      for (let i = 0; i < 5; i++)
        b.cyl(0.15, 0.15, 0.46, '#6e5f55', -1.2 + i * 0.6, 0.34, z, [Math.PI / 2, 0, 0], { seg: 12 });
    }
    b.box(1.7, 0.4, 1.9, D, 0, 0.62, 0);
    b.cyl(0.65, 0.65, 0.3, D, 0, 0.95, 0);
  });
  made(b, MT.PAINT, () => {
    plate(
      b,
      [
        [-1.9, 1.1],
        [-2, 1.5],
        [-1.85, 2.1],
        [-0.4, 2.16],
        [-0.35, 1.5],
        [1.3, 1.45],
        [1.3, 1.1]
      ],
      -1.1,
      1.1,
      Y,
      { bevel: 0.05 }
    );
    b.box(1, 0.1, 1.2, '#7c5a30', -1.2, 2.2, -0.2);
    b.cyl(0.06, 0.06, 0.5, D, -1, 2.45, -0.7);
    ink(b, 0, () => {
      for (let i = 0; i < 6; i++) for (const q of [-1, 1]) b.box(0.05, 0.3, 0.02, D, -1.7 + i * 0.12, 1.8, q * 1.105);
    });
    // cab
    for (const x of [0.1, 1.25])
      for (const z of [0.25, 1.05]) b.beam([x, 1.45, z], [x - (x > 1 ? 0.12 : 0), 2.75, z], 0.05, Y);
    slab(b, 0.02, 1.22, 2.72, 2.82, 0.18, 1.12, Y);
    slab(b, 0.08, 1.3, 1.45, 1.8, 0.22, 1.08, Y);
  });
  made(b, 1.1, () => {
    slab(b, 0.16, 1.1, 1.8, 2.7, 1.04, 1.06, GLASS);
    slab(b, 1.12, 1.16, 1.8, 2.7, 0.3, 1, GLASS);
    slab(b, 0.16, 1.1, 1.8, 2.7, 0.24, 0.26, GLASS);
  });
  made(b, MT.PAINT, () => {
    const arm = (P, w, c) => plate(b, P, -0.45 - w, -0.45 + w, c, { bevel: 0.03 });
    arm(
      [
        [0.5, 1.4],
        [1.0, 1.5],
        [1.5, 3.2],
        [1.9, 4.35],
        [1.55, 4.55],
        [1.15, 4.25],
        [0.75, 3.1]
      ],
      0.2,
      Y
    );
    arm(
      [
        [1.45, 4.2],
        [1.85, 4.72],
        [2.15, 4.5],
        [3.2, 2.75],
        [2.95, 2.65]
      ],
      0.15,
      Y2
    );
  });
  made(b, MT.METAL, () => {
    for (const z of [-0.75, -0.15]) {
      b.cyl(0.07, 0.07, 1.3, D, 1.25, 2.3, z, [0, 0, -0.35]);
      b.beam([1.45, 2.9, z], [1.62, 3.4, z], 0.035, '#b5aea2');
    }
    b.beam([1.2, 4.35, -0.45], [2, 4.85, -0.45], 0.06, D);
    b.beam([2, 4.85, -0.45], [2.4, 4.45, -0.45], 0.035, '#b5aea2');
    for (const [x, y] of [
      [1.7, 4.4],
      [3.05, 2.72],
      [0.78, 1.55]
    ])
      b.cyl(0.1, 0.1, 0.62, D, x, y, -0.45, [Math.PI / 2, 0, 0], { seg: 10 });
    b.cyl(0.2, 0.26, 0.4, '#7d5a48', 3.08, 2.45, -0.45);
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * TAU,
        c = Math.cos(a),
        t = Math.sin(a);
      b.tube(
        [
          [3.08 + c * 0.2, 2.3, -0.45 + t * 0.2],
          [3.08 + c * 0.62, 2.05, -0.45 + t * 0.62],
          [3.08 + c * 0.62, 1.55, -0.45 + t * 0.62],
          [3.08 + c * 0.28, 1.2, -0.45 + t * 0.28]
        ],
        0.085,
        0.03,
        '#6b5248'
      );
    }
    b.tube(
      [
        [0.9, 2.2, -0.25],
        [1.25, 3.4, -0.22],
        [1.6, 4.3, -0.24],
        [2.6, 3.9, -0.25],
        [3, 2.9, -0.3]
      ],
      0.03,
      0.03,
      '#211f21'
    );
  });
  for (const q of [-1, 1])
    on(b, [0, 0, q * 1.11], q > 0 ? 0 : Math.PI, () => {
      for (let i = 0; i < 5; i++) blot(b, -q * rr(b, 0.5, 1.8), rr(b, 1.2, 2), 0.14, 0.1, RUST, 0.005);
    });
  tuftOf(b, -1.9, 0, 1.4, 14, 0.4);
  tuftOf(b, 1.9, 0, -1.3, 14, 0.4);
  b.solid(4, 0.96, 2.8);
  b.solid(3.3, 2.2, 2.2, -0.3, 0.8);
  b.solid(1.2, 2.85, 0.95, 0.62, 2, 0.65);
  b.solid(1, 4.5, 0.5, 1.3, 1.4, -0.45);
}
