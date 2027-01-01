// The ways across the water. Plank walks between the islands, so you can go everywhere on foot. One list of points makes the boards, where feet land, and the lines on the map.
import * as THREE from 'three';
import { Build } from './models.js';
import { on, board, post, rope, wrap, moss, pick, rr, WOODS, WETS } from './kit.js';
const T = 1.1,
  W = 0.48,
  G = null; // deck heights: level with the old walks, level with the old wet ones, or down to the ground
// [x, z, height]: no height means the usual one over water
export const ROUTES = [
  [
    [2, -36, G],
    [7.5, -39.5],
    [13, -45, G]
  ],
  [
    [14.5, -43, G],
    [17.5, -41],
    [20.6, -38.6, G]
  ],
  [
    [-10.6, -46.6, G],
    [-7.5, -45.6],
    [-4.4, -43.8, G]
  ],
  [
    [-2.6, -15.4, G],
    [2.3, -14.3, T]
  ],
  [
    [5.1, -14.3, T],
    [12, -13.3],
    [20, -13.2],
    [26.6, -11.4],
    [30.6, -10.4, G]
  ],
  [
    [3.7, -12.9, T],
    [4.4, -9.2, T]
  ],
  [
    [20.6, -13.7],
    [23.4, -19],
    [24.6, -26],
    [26.4, -31.5],
    [27.2, -35, G]
  ],
  [
    [12.3, -7.9, T],
    [17, -6.4],
    [20, -2.6],
    [21.5, 1.1, T]
  ],
  [
    [30.3, 1.1, T],
    [32, 2, G]
  ],
  [
    [14.4, 8, G],
    [18.3, 7.6],
    [21.5, 9.6, T]
  ],
  [
    [30.3, 10.1, T],
    [33.4, 10.1, G]
  ],
  [
    [25.1, 17.2, T],
    [31.2, 16.2, G]
  ],
  [
    [-17.3, 5.4, T],
    [-17.3, 8.3, T]
  ],
  [
    [-15.9, 9.9, T],
    [-11.8, 11.9, T]
  ],
  [
    [-6, 11.9, T],
    [-4.9, 15.5, T]
  ],
  [
    [-4.9, 24.3, T],
    [-5.1, 30],
    [-4, 35],
    [-3, 40.6, G]
  ],
  [
    [-3.6, 22.1, T],
    [-2.5, 22.1, W]
  ],
  [
    [-4.6, 30.6],
    [4, 28.5],
    [10, 28.7],
    [15.4, 33, G]
  ],
  [
    [-18.7, 9.7, T],
    [-21.7, 10.6, T]
  ],
  [
    [-22.9, 18.3, T],
    [-22.6, 22.6, G]
  ],
  [
    [-44.8, 9, G],
    [-39, 10.6],
    [-33.4, 9.4, G]
  ],
  [
    [-36, -21, G],
    [-30, -17.6],
    [-23.4, -17, G]
  ],
  [
    [31.6, 36, G],
    [38, 35],
    [44, 35.4, G]
  ],
  [
    [36.4, 49, G],
    [40, 50.1],
    [43.6, 49.6],
    [47.6, 48.6, G]
  ],
  [
    [21.4, 36.2, G],
    [20.6, 40],
    [20, 44, G]
  ],
  // onto the old walks that stood alone, and up to the rope bridge
  [
    [-20.5, -7.9, T],
    [-23.4, -7.9, G]
  ],
  [
    [-4.9, 0.2, T],
    [-4.9, 3.4, G]
  ],
  [
    [2, -8.3, T],
    [3.6, -8.1, T]
  ],
  [
    [-0.7, -8.3, T],
    [-3.7, -7.7, T]
  ],
  [
    [-12.9, 30.7, T],
    [-9.8, 30.8, G]
  ],
  [
    [-32.3, 20.1, T],
    [-32.3, 23, G]
  ],
  [
    [-25.3, 13.95, T],
    [-23.9, 13.95, T]
  ],
  [
    [18.8, -21.3, 2.22],
    [21.4, -21.3],
    [24, -21.6]
  ],
  [
    [5.8, -21.3, 2.22],
    [2.6, -20.8],
    [-2.6, -20.6, G]
  ]
];
const USUAL = 0.72,
  HALF = 0.86,
  sm = t => t * t * (3 - 2 * t);
export function makeBoards(heightAt) {
  const grid = new Map(),
    walks = ROUTES.map(P => {
      const c = new THREE.CatmullRomCurve3(
          P.map(p => new THREE.Vector3(p[0], 0, p[1])),
          false,
          'centripetal'
        ),
        L = c.getLength(),
        n = Math.ceil(L / 0.25),
        pts = c.getSpacedPoints(n).map(p => ({ x: p.x, z: p.z }));
      const end = p => (p.length < 3 ? USUAL : p[2] === G ? null : p[2]),
        a = end(P[0]),
        b = end(P[P.length - 1]),
        mid = P.length > 2 || a === null || b === null ? USUAL : (a + b) / 2,
        run = Math.min(3, L * 0.48);
      pts.forEach((p, i) => {
        const s = (i / n) * L,
          ease = (e, d) => {
            const t = Math.min(1, d / run),
              h = e === null ? Math.max(-0.5, heightAt(p.x, p.z)) + 0.1 : e;
            return h + (mid - h) * sm(t);
          };
        const q = pts[Math.min(n, i + 1)],
          r = pts[Math.max(0, i - 1)];
        p.y = s < L / 2 ? ease(a, s) : ease(b, L - s);
        p.a = Math.atan2(q.x - r.x, q.z - r.z);
        p.y = Math.max(p.y, heightAt(p.x, p.z) + 0.07);
        p.s = s;
      });
      pts.forEach((p, i) => {
        const k = Math.round(p.x) + ',' + Math.round(p.z);
        (grid.get(k) || grid.set(k, []).get(k)).push(p);
      });
      return { pts, L };
    });
  // the top of the boards at a spot, or far below everything
  const at = (x, z, r = HALF) => {
    let best = r * r,
      y = -99;
    const i = Math.round(x),
      j = Math.round(z);
    for (let a = -1; a < 2; a++)
      for (let b = -1; b < 2; b++) {
        const l = grid.get(i + a + ',' + (j + b));
        if (l)
          for (const p of l) {
            const d = (p.x - x) ** 2 + (p.z - z) ** 2;
            if (d < best) {
              best = d;
              y = p.y;
            }
          }
      }
    return y;
  };
  const near = (x, z, r) => walks.some(w => w.pts.some(p => Math.hypot(p.x - x, p.z - z) < r));
  const rails = [],
    crossed = (k, x0, z0, x1, z1) => {
      const u = x1 - x0,
        v = z1 - z0,
        L = u * u + v * v || 1;
      return walks.some(
        (w, n) =>
          n !== k &&
          w.pts.some(p => {
            const t = Math.max(0, Math.min(1, ((p.x - x0) * u + (p.z - z0) * v) / L));
            return Math.hypot(p.x - x0 - u * t, p.z - z0 - v * t) < 0.6;
          })
      );
    };
  const build = k => {
    const { pts, L } = walks[k],
      b = new Build(8800 + k * 13),
      wet = k % 3 === 2,
      C = wet ? WETS : WOODS,
      side = (p, d) => [p.x + Math.cos(p.a) * d, p.z - Math.sin(p.a) * d],
      look = s => pts[Math.min(pts.length - 1, Math.round((s / L) * (pts.length - 1)))];
    for (let s = 0.1; s < L; s += 0.292) {
      const p = look(s),
        q = look(s + 0.3),
        slope = -Math.atan2(q.y - p.y, 0.3);
      if (b.R() < 0.03 && s > 1 && s < L - 1) continue;
      on(b, [p.x, p.y - 0.04, p.z], p.a, () => {
        const w = 1.72 + b.R() * 0.22,
          t = (b.R() - 0.5) * 0.05;
        b.box(w, 0.075, 0.262, pick(b, C), (b.R() - 0.5) * 0.1, (b.R() - 0.5) * 0.018, 0, [
          s < L - 0.4 ? slope : 0,
          t,
          (b.R() - 0.5) * 0.03
        ]);
        for (const e of [-1, 1]) b.cyl(0.016, 0.016, 0.02, '#2c2622', e * 0.66, 0.04, (b.R() - 0.5) * 0.08);
      });
    }
    for (const e of [-1, 1])
      for (let s = 0; s < L - 0.2; s += 1.5) {
        const p = look(s),
          q = look(Math.min(L, s + 1.56)),
          A = side(p, e * 0.62),
          B = side(q, e * 0.62);
        board(b, [A[0], p.y - 0.16, A[1]], [B[0], q.y - 0.16, B[1]], 0.17, 0.1, C[1]);
      }
    let last = null,
      lp = null;
    const n = Math.max(1, Math.round(L / 2.9)),
      tall = k % 2 ? 1 : -1;
    for (let i = 0; i <= n; i++) {
      const p = look(Math.min(L - 0.15, 0.15 + (i * (L - 0.3)) / n)),
        g = heightAt(p.x, p.z);
      if (p.y - g < 0.22) {
        last = null;
        continue;
      }
      for (const e of [-1, 1]) {
        const [x, z] = side(p, e * 0.84),
          up = e === tall && L > 6,
          top = up ? p.y + 0.92 + (b.R() - 0.5) * 0.16 : p.y + 0.1 + b.R() * 0.1;
        post(b, x, z, Math.min(g, -0.2) - 0.5, top, 0.085 + b.R() * 0.02, pick(b, C));
        if (up) {
          const t = [x, top - 0.14, z];
          wrap(b, x, top - 0.15, z, 0.1, 2);
          if (last && !crossed(k, lp[0], lp[2], x, z)) {
            rope(b, last, t, 0.24, 0.026);
            rails.push([lp[0], lp[1], lp[2], x, p.y, z, 0.85]);
          }
          last = t;
          lp = [x, p.y, z];
        }
        if (b.R() < 0.5 && p.y > 0.3) moss(b, x, 0.06, z, 0.16, 0.12, 0.14);
      }
    }
    for (let i = 0; i < L * 0.5; i++) {
      const p = look(b.R() * L),
        [x, z] = side(p, (b.R() < 0.5 ? -1 : 1) * rr(b, 0.55, 0.85));
      moss(b, x, p.y + 0.005, z, rr(b, 0.1, 0.28), rr(b, 0.08, 0.2), 0.05);
    }
    return b.finish().geo;
  };
  return { walks, at, near, build, rails };
}
