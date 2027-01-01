// What Jesterday's tents and stalls have in common: canvas that tears along a ragged line, cloth hung over a bar, poles tied with rope, pegs, pennants and strings of bulbs.
import * as THREE from 'three';
import { Build } from './models.js';
import { Ring as Hoop } from './look.js';
import { cloth as sheet, moss, rope, tuftOf } from './kit.js';
import { at } from './trim.js';
// rings and cloth that know when they are built for a phone. o.cells: stripes or patches across (and down), which must keep their edges
export class Ring extends Hoop {
  constructor(r, t, a, n) {
    super(r, t, Build.lite ? Math.min(a, 4) : a, Build.lite ? Math.max(8, Math.ceil(n * 0.55)) : n);
  }
}
export const cloth = (b, f, nu, nv, col, o = {}) => {
  const fit = (n, c = 1) => (Build.lite ? Math.max(1, Math.round((n * 0.55) / c)) * c : n);
  return sheet(b, f, fit(nu, o.cells?.[0]), fit(nv, o.cells?.[1]), col, o);
};
export const TAU = Math.PI * 2,
  PI = Math.PI,
  PINK = '#d77f8c',
  CREAM = '#efdfbe',
  BLUE = '#3f79ad',
  RED = '#a93b41',
  GOLD = '#c9962c',
  IRON = '#5d5a55',
  RUST = '#96502f',
  POLE = '#6f4d31',
  CORD = '#cbb48a',
  WOOD = ['#8a5f38', '#a87849', '#96683e', '#7d5533'];
// a group on the ground, a way to add shapes to it, and the way from a local point to the world and back
export const stand = (X, { x, z, y, a = 0 }) => {
  const root = new THREE.Group(),
    mat = X.mat || X.W.lit,
    c = Math.cos(a),
    s = Math.sin(a);
  root.position.set(x, y, z);
  root.rotation.y = a;
  X.scene.add(root);
  return {
    root,
    mat,
    show: (b, p = root) => {
      const m = new THREE.Mesh(b.finish().geo, mat);
      m.castShadow = true;
      m.userData.always = true;
      p.add(m);
      return m;
    },
    group: (px, py, pz, p = root) => {
      const g = new THREE.Group();
      g.position.set(px, py, pz);
      p.add(g);
      return g;
    },
    w: (px, py, pz, v = new THREE.Vector3()) => v.set(x + px * c + pz * s, y + py, z + pz * c - px * s),
    local: (wx, wz) => [(wx - x) * c - (wz - z) * s, (wx - x) * s + (wz - z) * c],
    post: (px, pz, r, y0, y1) => ({ x: x + px * c + pz * s, z: z + pz * c - px * s, r, y0: y + y0, y1: y + y1 }),
    box: (px, pz, hx, hz, y0, y1) => ({
      x: x + px * c + pz * s,
      z: z + pz * c - px * s,
      hx,
      hz,
      a,
      y0: y + y0,
      y1: y + y1
    })
  };
};
// a frayed line: 0 on average, with long waves, short teeth and a few threads
const tri = q => Math.abs((((q % 1) + 1) % 1) - 0.5) * 4 - 1;
export const fray = (t, k = 0) =>
  0.45 * Math.sin(t * 5.1 + k) + 0.3 * tri(t * 2.7 + k * 1.3) + 0.25 * tri(t * 7.9 + k * 2.1);
// a piece of canvas between two lines of its own surface, so that a tear is a tear and not a staircase
export const piece = (b, f, lo, hi, nu, nv, col, o = {}) =>
  cloth(
    b,
    (u, v) => {
      const p = lo(u),
        q = Math.max(p + 0.0005, hi(u));
      return f(u, p + (q - p) * v);
    },
    nu,
    nv,
    typeof col === 'function' ? (u, v) => col(u, lo(u) + (hi(u) - lo(u)) * v) : col,
    o
  );
// a cloth thrown over a bar: p the middle of the bar, a the way the bar runs, w how wide, l1 and l2 how far it hangs on each side
export const drape = (b, p, a, w, l1, l2, col, o = {}) => {
  const r = o.r ?? 0.07,
    k = o.k ?? 1,
    over = PI * r;
  b.mt = 5;
  at(b, ...p, a, () =>
    cloth(
      b,
      (u, v) => {
        const X = (0.5 - u) * w,
          s = v * (l1 + l2 + over) - l1,
          m1 = 0.12 * fray(u * 3, k) * l1,
          m2 = 0.16 * fray(u * 2.4, k + 2) * l2;
        let y, z;
        if (s < 0) {
          const q = -s / l1;
          y = -(l1 + m1) * q;
          z = r + 0.06 * q * Math.sin(u * 17 + k) + 0.05 * q;
        } else if (s < over) {
          y = Math.sin((s / over) * PI) * r;
          z = Math.cos((s / over) * PI) * r;
        } else {
          const q = (s - over) / l2;
          y = -(l2 + m2) * q;
          z = -r - 0.07 * q * Math.sin(u * 14 + k * 2) - 0.05 * q;
        }
        const g = Math.min(1, Math.abs(y) / 0.9);
        return [X * (1 - 0.14 * g) + 0.03 * Math.sin(v * 15 + k), y + (o.slope || 0) * X, z];
      },
      18,
      30,
      col,
      { th: 0.014, sway: o.sway ?? 0.02 }
    )
  );
};
// cord wound round a pole, turn against turn
export const wound = (b, x, y0, y1, z, r, t = 0.018, col = CORD) => {
  const n = Math.max(2, Math.round((y1 - y0) / (t * 1.9))),
    mt = b.mt;
  b.mt = 5;
  for (let i = 0; i < n; i++)
    b.add(
      new Ring(r + t * 0.5, t, 5, 12),
      col,
      [x, y0 + i * t * 1.9, z],
      [PI / 2 + 0.07 * Math.sin(i * 2.1), 0.05 * Math.cos(i * 3), 0],
      [1, 1, 1],
      0,
      0,
      0.12
    );
  b.mt = mt;
};
// a trunk somebody peeled: not quite straight, thinner at the top, with the stubs of its branches
export const trunk = (b, p, q, r, o = {}) => {
  const P = [],
    n = 5,
    k = o.k ?? b.R() * 9,
    L = Math.hypot(q[0] - p[0], q[1] - p[1], q[2] - p[2]),
    w = (o.bend ?? 0.018) * L;
  for (let i = 0; i <= n; i++) {
    const t = i / n,
      e = Math.sin(PI * t) * w;
    P.push([
      p[0] + (q[0] - p[0]) * t + Math.sin(k + t * 4) * e,
      p[1] + (q[1] - p[1]) * t,
      p[2] + (q[2] - p[2]) * t + Math.cos(k * 1.7 + t * 5) * e
    ]);
  }
  b.mt = 2;
  b.tube(P, r, r * (o.thin ?? 0.82), o.col || POLE, { per: 3, vary: 0.06 });
  for (const e of [P[0], P[n]])
    b.blob(r * (e === P[0] ? 0.98 : (o.thin ?? 0.82) * 0.98), '#b98f62', ...e, [1, 0.25, 1], {
      rough: 0.05,
      vary: 0.05
    });
  for (let i = 0; i < (o.stubs ?? 2); i++) {
    const j = 1 + Math.floor(b.R() * (n - 1)),
      a = b.R() * TAU;
    b.beam(
      P[j],
      [P[j][0] + Math.cos(a) * r * 1.5, P[j][1] + r * 0.7, P[j][2] + Math.sin(a) * r * 1.5],
      r * 0.4,
      o.col || POLE,
      { r2: r * 0.3, seg: 8 }
    );
  }
  return P;
};
// a guy rope: from up there to a peg hammered in askew, with the slack wound round it
export const guy = (b, p, g, o = {}) => {
  const l = Math.hypot(g[0] - p[0], g[2] - p[2]) || 1,
    u = (g[0] - p[0]) / l,
    v = (g[2] - p[2]) / l,
    h = [g[0] + u * 0.1, g[1] + 0.3, g[2] + v * 0.1];
  b.mt = 2;
  b.tube(
    [[g[0] - u * 0.06, g[1] - 0.2, g[2] - v * 0.06], g, [g[0] + u * 0.16, g[1] + 0.46, g[2] + v * 0.16]],
    0.07,
    0.062,
    '#7a5636',
    { per: 2 }
  );
  b.blob(0.072, '#b98f62', g[0] + u * 0.16, g[1] + 0.47, g[2] + v * 0.16, [1.1, 0.35, 1.1], { rough: 0.1 });
  b.mt = 5;
  if (!o.loose) rope(b, p, h, o.sag ?? 0.12, 0.022, CORD, 8);
  else {
    // this one came off: it hangs from the tent and lies in the grass
    const P = [p];
    for (let i = 1; i <= 9; i++) {
      const t = i / 9;
      P.push([
        p[0] + u * (0.1 + t * l * 0.8) + Math.sin(t * 11) * 0.22 * t,
        Math.max(g[1] + 0.03, p[1] * (1 - t * 2.1)),
        p[2] + v * (0.1 + t * l * 0.8) + Math.cos(t * 9) * 0.22 * t
      ]);
    }
    b.tube(P, 0.022, 0.022, CORD, { per: 3 });
  }
  for (let i = 0; i < 4; i++)
    b.add(
      new Ring(0.078, 0.017, 5, 12),
      CORD,
      [h[0], h[1] - 0.04 + i * 0.03, h[2]],
      [PI / 2 + 0.25 * Math.cos(i), 0, 0]
    );
};
// pennants on a line; each a little different, one in nine gone
const FLAGS = ['#c9574f', '#e0a93a', '#3d8f8c', '#efdfbe', '#8a5aa0', '#5f8fc0'];
export const pennants = (b, p, q, sag, n, o = {}) => {
  const A = t => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t - sag * 4 * t * (1 - t), p[2] + (q[2] - p[2]) * t],
    L = Math.hypot(q[0] - p[0], q[2] - p[2]),
    a = Math.atan2(-(q[2] - p[2]), q[0] - p[0]),
    cols = o.cols || FLAGS;
  b.mt = 5;
  rope(b, p, q, sag, 0.014, CORD, 12);
  for (let i = 0; i < n; i++) {
    if ((i * 5 + (o.k || 0)) % 9 === 4) continue;
    const w = Math.min(0.3, (L / n) * 0.8),
      h = w * (1.35 + 0.3 * Math.sin(i * 2.7)),
      torn = (i * 7 + (o.k || 0)) % 5 === 2;
    at(b, ...A((i + 0.5) / n), a, () =>
      cloth(
        b,
        (u, v) => [
          (0.5 - u) * w * (1 - v * (torn ? 0.55 : 0.97)),
          -v * h * (torn ? 0.75 + 0.12 * fray(u * 4, i) : 1) - 0.005,
          0.035 * Math.sin(v * 3 + i * 1.7) * v + 0.02 * Math.sin(u * 7 + i)
        ],
        3,
        5,
        cols[(i * 2 + (o.k || 0)) % cols.length],
        { th: 0.007, sway: 0.12 }
      )
    );
  }
};
// bulbs on a wire, every one in its own tin collar. gives the points where they hang
export const bulbs = (b, p, q, sag, n, o = {}) => {
  const out = [],
    cols = o.cols || ['#ffdf9a', '#ffd27a', '#ffe9b8'];
  b.mt = 1;
  rope(b, p, q, sag, 0.012, '#2b2a2d', 12);
  for (let i = 0; i < n; i++) {
    const t = (i + 0.5) / n,
      c = [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t - sag * 4 * t * (1 - t), p[2] + (q[2] - p[2]) * t];
    b.mt = 4;
    b.cyl(0.02, 0.032, 0.06, '#4a4f58', c[0], c[1] - 0.035, c[2], [0, 0, 0], { seg: 10 });
    b.mt = 1;
    b.blob(0.05, cols[i % cols.length], c[0], c[1] - 0.105, c[2], [1, 1.2, 1], {
      plain: 1,
      d: 2,
      rough: 0,
      vary: 0.03,
      glow: 0.3
    });
    out.push([c[0], c[1] - 0.11, c[2]]);
  }
  return out;
};
// a patch sewn on a surface: cut by hand, no side straight. s: which side is the outside
export const mend = (b, f, u0, v0, du, dv, col, s = 1, k = 0) => {
  const E = (u, v) => [
      u0 + du * ((u - 0.5) * (1 + 0.1 * Math.sin(v * 5 + k)) + 0.05 * Math.sin(v * 3 + k * 2)),
      v0 + dv * ((v - 0.5) * (1 + 0.12 * Math.sin(u * 4 + k * 3)) + 0.06 * Math.cos(u * 3 + k))
    ],
    V = q => new THREE.Vector3(...q),
    frame = (u, v) => {
      const [a, c] = E(u, v),
        e = 0.004,
        p = V(f(a, c)),
        n = V(f(a + e, c))
          .sub(p)
          .cross(V(f(a, c + e)).sub(p));
      return [p, n.normalize().multiplyScalar(s)];
    },
    L = (u, v, h) => {
      const [p, n] = frame(u, v);
      return p.addScaledVector(n, h);
    };
  b.mt = 5;
  cloth(b, (u, v) => L(u, v, 0.034 + 0.008 * Math.sin(u * 9 + v * 7)).toArray(), 8, 8, col, { th: 0.009 });
  for (const g of [(t, d) => [t, d], (t, d) => [1 - d, t], (t, d) => [t, 1 - d], (t, d) => [d, t]])
    for (let i = 0; i < 6; i++) {
      const t = (i + 0.5) / 6;
      b.beam(L(...g(t, -0.07), 0.03).toArray(), L(...g(t + 0.02, 0.1), 0.055).toArray(), 0.011, '#4b3a34', { seg: 5 });
    }
};
// grass and moss where the cloth meets the ground
export const overgrown = (b, x, z, r, k = 0) => {
  moss(b, x, 0.06, z, r, r * 0.7, 0.16);
  for (let i = 0; i < 3; i++)
    tuftOf(b, x + Math.cos(i * 2.2 + k) * r, 0, z + Math.sin(i * 2.2 + k) * r * 0.8, 12, 0.34 + 0.08 * i);
};
export const glow = (dot, v, T, i, k = 1, c = [1, 0.78, 0.42]) => {
  const f = 0.82 + 0.18 * Math.sin(T * 2.3 + i * 2.1);
  dot(v, 0.62 + 0.3 * f * k, c[0], c[1], c[2], 0.5 * f * k);
};
// on a phone (X.small) everything a maker builds is built with fewer corners
export const light = make => (X, o) => {
  const was = Build.lite;
  Build.lite = was || !!X.small;
  try {
    return make(X, o);
  } finally {
    Build.lite = was;
  }
};
