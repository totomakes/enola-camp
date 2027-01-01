// Shared sculpting pieces: broken concrete, planks, cloth, rope, moss, ivy, leaves. Everything is shape and colour, no pictures.
import { light, Ring, Tin, Turned, sides, tube } from './look.js';
import * as THREE from 'three';
import { TILE, MT, chamfer, own } from './look.js';
export const TAU = Math.PI * 2,
  V = (x, y, z) => new THREE.Vector3(x, y, z);
export const WOODS = ['#94796a', '#866b5d', '#9d8373', '#7b6256'],
  WETS = ['#5d564c', '#4f4a42', '#686055', '#454138'],
  CON = '#b3aea2',
  CON2 = '#98958b',
  DARK = '#23211f',
  MOSS = '#71873d',
  MOSS2 = '#8a9a45',
  IVY = '#5b8342',
  IVY2 = '#74994d',
  ROPE = '#b3966b',
  TRUNK = '#7d6353',
  INK = '#3a332f';
export const pick = (b, a) => a[Math.floor(b.R() * a.length) % a.length],
  rr = (b, a, c) => a + b.R() * (c - a);
// work in a moved / turned local space
export const on = (b, p, r, fn) => {
  const o = b.m,
    m = new THREE.Matrix4().compose(
      V(...p),
      new THREE.Quaternion().setFromEuler(new THREE.Euler(...(Array.isArray(r) ? r : [0, r, 0]))),
      V(1, 1, 1)
    );
  b.m = o ? o.clone().multiply(m) : m;
  fn();
  b.m = o;
};
export const ink = (b, w, fn) => {
  const o = b.w;
  b.w = w;
  fn();
  b.w = o;
};
export const slab = (b, x0, x1, y0, y1, z0, z1, col, o) =>
  b.box(x1 - x0, y1 - y0, z1 - z0, col, (x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2, [0, 0, 0], { vary: 0.03, ...o });
export const raw = (b, arr, col, o = {}) => {
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(arr), 3));
  b.add(g, col, o.p, o.r, o.s, o.sway, o.glow, o.vary);
};
const shape = pts => new THREE.Shape(pts.map(p => new THREE.Vector2(p[0], p[1])));
// flat outline (x,y) pushed from z0 to z1, with optional holes
export const plate = (b, pts, z0, z1, col, o = {}) => {
  const s = shape(pts);
  for (const h of o.holes || []) s.holes.push(new THREE.Path(h.map(p => new THREE.Vector2(p[0], p[1]))));
  const bv = o.bevel || 0,
    g = new THREE.ExtrudeGeometry(s, {
      depth: z1 - z0 - bv * 2,
      bevelEnabled: bv > 0,
      bevelThickness: bv,
      bevelSize: bv,
      bevelOffset: -bv,
      bevelSegments: 2,
      curveSegments: 16
    });
  b.add(g, col, [0, 0, z0 + bv], [0, 0, 0], [1, 1, 1], o.sway, o.glow, o.vary ?? 0.02);
};
// a broken edge between two points
export const jag = (b, x0, y0, x1, y1, n, amp) =>
  Array.from({ length: n + 1 }, (_, i) => {
    const t = i / n,
      e = i && i < n ? 1 : 0;
    return [x0 + (x1 - x0) * t + (b.R() - 0.5) * amp * 0.5 * e, y0 + (y1 - y0) * t + (b.R() - 0.5) * amp * e];
  });
// strokes painted flat on the local z=0 face
export const paint = (b, pts, r, col, z = 0.02, o = {}) => {
  for (let i = 1; i < pts.length; i++)
    b.beam([pts[i - 1][0], pts[i - 1][1], z], [pts[i][0], pts[i][1], z], r, col, { flat: 1, vary: 0.03, ...o });
};
// ---- marks on a surface. They draw their chance numbers from a seed of their own and use up as many of the model's as they always did,
// so a mark can change its looks without moving anything that is made after it
export const dice = (...v) => {
  let a = 7;
  for (const x of v) a = (Math.imul(a, 31) + Math.round(x * 997)) | 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
};
export const aside = (b, n, seed, fn) => {
  const R = b.R;
  for (let i = 0; i < n; i++) R();
  b.R = seed;
  ink(b, 0, fn);
  b.R = R;
};
// what `make` builds is the surface that the marks made by `marks` lie on: they follow it, and end where it ends
export const skin = (b, make, marks) => {
  const off = onto(b, make);
  marks();
  off();
};
// the same for a wall with a long list of things on it: onto(b, make), then the marks, then the function that it gives back
export const onto = (b, make) => {
  const a = b.p.length,
    o = b.skin;
  make();
  b.skin = b.p.slice(a);
  return () => (b.skin = o);
};
const A3 = new THREE.Vector3(),
  B3 = new THREE.Vector3(),
  C3 = new THREE.Vector3(),
  HIT = new THREE.Vector3(),
  RAY = new THREE.Ray();
// how high the surface lies over the local z=0 face at x, y; null past its edge. Without a surface: z itself
export const lie = (b, z, lift, reach = 0.35) => {
  const T = b.skin;
  if (!T) return () => z + lift;
  const m = b.m || new THREE.Matrix4(),
    d = V(0, 0, -1).transformDirection(m);
  return (x, y) => {
    RAY.origin.set(x, y, reach).applyMatrix4(m);
    RAY.direction.copy(d);
    let n = reach * 2;
    for (let i = 0; i < T.length; i += 9)
      if (RAY.intersectTriangle(A3.fromArray(T, i), B3.fromArray(T, i + 3), C3.fromArray(T, i + 6), true, HIT))
        n = Math.min(n, HIT.distanceTo(RAY.origin));
    return n < reach * 2 ? reach - n + Math.min(z, 0.022) + lift : null;
  };
};
// a flat ribbon through points, as wide as w(0..1) says: a brush stroke, a crack, a streak. Ends where the surface ends
const ribbon = (a, pts, w, h) => {
  const n = pts.length - 1,
    row = [];
  for (let i = 0; i <= n; i++) {
    const p = pts[i],
      u = pts[Math.max(0, i - 1)],
      v = pts[Math.min(n, i + 1)],
      l = Math.hypot(v[0] - u[0], v[1] - u[1]) || 1,
      k = w(i / n),
      x = (-(v[1] - u[1]) / l) * k,
      y = ((v[0] - u[0]) / l) * k,
      q = [
        [p[0] + x, p[1] + y],
        [p[0] - x, p[1] - y]
      ].map(c => [...c, h(...c)]);
    if (q[0][2] === null || q[1][2] === null) {
      if (row.length) break;
      continue;
    }
    row.push(q);
  }
  for (let i = 1; i < row.length; i++) {
    const [p, q] = row[i - 1],
      [r, s] = row[i];
    a.push(...p, ...q, ...s, ...p, ...s, ...r);
  }
  return row.length;
};
// letters and signs, painted with a brush: each stroke one flat ribbon
export const brush = (b, pts, r, col, z = 0.02, o = {}) => {
  const a = [];
  for (let i = 1; i < pts.length; i++) {
    const [p, q] = [pts[i - 1], pts[i]],
      l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1,
      e = (r * 0.8) / l,
      x = (q[0] - p[0]) * e,
      y = (q[1] - p[1]) * e;
    ribbon(
      a,
      [
        [p[0] - x, p[1] - y],
        [q[0] + x, q[1] + y]
      ],
      t => r * (t ? 0.94 : 1.04),
      lie(b, z, i * 0.0004)
    );
  }
  if (a.length) raw(b, a, col, { vary: 0.03, ...o });
};
// a crack: a thin dark line that wanders and thins out, a side branch, and the pale chipped lip of the stone beside it
export const crack = (b, x, y, len, a = -1.5, z = 0.012, o = {}) =>
  aside(b, 70, dice(x, y, len, a), () => {
    const R = b.R,
      small = b.far || b.constructor.lite,
      n = small ? 6 : 11,
      walk = (p, d, l, k) => {
        const P = [p];
        for (let i = 0; i < k; i++) {
          d += (R() - 0.5) * 0.6;
          const e = d + (i % 2 ? 1 : -1) * (0.08 + R() * 0.62),
            g = (l / k) * (0.55 + R() * 0.9);
          P.push([P[i][0] + Math.cos(e) * g, P[i][1] + Math.sin(e) * g]);
        }
        return P;
      },
      P = walk([x, y], a + (R() - 0.5) * 0.5, len * 1.1, n),
      w = Math.min(0.016, 0.006 + len * 0.007),
      thin = t => w * (1.1 - t) * (0.75 + 0.5 * Math.sin(t * 17 + x * 9) ** 2) + 0.0012,
      dark = [],
      pale = [],
      j = Math.round(n * (0.3 + R() * 0.3)),
      s = R() < 0.5 ? -1 : 1;
    ribbon(
      pale,
      P.map(q => [q[0] + w * 0.9, q[1] - w * 0.5]),
      t => thin(t) + w * 0.55 * (1 - t),
      lie(b, z, 0.012)
    );
    ribbon(dark, P, thin, lie(b, z, 0.015));
    if (!b.far)
      ribbon(
        dark,
        walk(P[j], Math.atan2(P[j + 1][1] - P[j][1], P[j + 1][0] - P[j][0]) + s * 0.9, len * 0.3, small ? 2 : 4),
        t => w * 0.55 * (1 - t) + 0.001,
        lie(b, z, 0.0145)
      );
    made(b, MT.PLAIN, () => {
      if (pale.length) raw(b, pale, o.lip || '#cdc7ba', { vary: 0.04 });
      if (dark.length) raw(b, dark, o.col || '#4d443b', { vary: 0.02 });
    });
  });
// a soft-edged blotch on the local z=0 face. bend: the radius of a round thing that it lies on
export const blot = (b, x, y, rx, ry, col, z = 0.015, o = {}) =>
  aside(b, (b.far ? 12 : 30) + 6, dice(x, y, rx, ry), () => {
    const { bend, sides: N, neat, ...o2 } = o,
      round = bend || b.skin,
      n = N || (b.far ? 12 : round ? (b.constructor.lite ? 9 : 16) : 30),
      a = [],
      f = Array.from({ length: 5 }, (_, i) => [
        n < 20 ? (i % 3) + 2 : i + 2,
        b.R() * TAU,
        (neat ? 0.02 : 0.17) / (1 + i * 0.45)
      ]),
      h = bend ? q => z + Math.sqrt(Math.max(0, bend * bend - q * q)) - bend : lie(b, z, 0),
      Q = (t, e) => {
        let r = 0.88;
        for (const [k, h, m] of f) r += Math.sin(t * k + h) * m;
        for (let i = 0; i < 6; i++) {
          const p = [x + Math.cos(t) * rx * r * e, y + Math.sin(t) * ry * r * e];
          p.push(h(...p));
          if (p[2] !== null) return p;
          e *= 0.75;
        }
        return null;
      },
      c = [x, y, h(x, y)];
    if (c[2] === null) return;
    for (let i = 0; i < n; i++) {
      const s = (i / n) * TAU,
        t = ((i + 1) / n) * TAU;
      if (!round) {
        a.push(...c, ...Q(s, 1), ...Q(t, 1));
        continue;
      }
      const q = [Q(s, 0.55), Q(t, 0.55), Q(s, 1), Q(t, 1)];
      if (q.every(Boolean)) a.push(...c, ...q[0], ...q[1], ...q[0], ...q[2], ...q[3], ...q[0], ...q[3], ...q[1]);
    }
    if (a.length) raw(b, a, col, { vary: 0.03, ...o2 });
  });
// streaks that rain drew, running down from a height and thinning out to a round end. edge: each starts at the top of the surface above it
export const drips = (b, x0, x1, y, len, n, col, z = 0.02, o = {}) =>
  aside(b, 4 * n + 1, dice(x0, x1, y, len, n), () => {
    const a = [],
      h = lie(b, z, 0.003),
      T = b.far || b.constructor.lite ? [0, 0.6, 1] : [0, 0.3, 0.7, 0.95, 1],
      W = b.far || b.constructor.lite ? [1, 0.6, 0.3] : [1, 0.62, 0.5, 0.42, 0.16];
    for (let i = 0; i < n; i++) {
      const x = rr(b, x0, x1),
        w = rr(b, 0.022, 0.06) * Math.min(1, 0.6 + len * 0.4),
        l = len * rr(b, 0.35, 1.1),
        d = (b.R() - 0.5) * 0.05;
      let t = y;
      if (b.skin) {
        for (let k = 0; k < 12 && h(x, t) === null; k++) t -= 0.06;
        if (o.edge) while (t < y + 4 && h(x, t + 0.06) !== null) t += 0.06;
        // not over a corner
        if (h(x - w, t) === null || h(x + w, t) === null) continue;
      }
      ribbon(
        a,
        T.map(k => [x + Math.sin(k * 5 + i) * d * k, t - l * k]),
        k => w * W[Math.round(k * (T.length - 1))],
        h
      );
    }
    if (a.length) raw(b, a, col, { vary: 0.06 });
  });
// concrete wall standing on local z=0 facing +z, windows cut right through: wins = [cx, cy, w, h]
export const wall = (b, pts, wins, t, col, o = {}) => {
  plate(b, pts, -t, 0, col, {
    holes: wins.map(([x, y, w, h]) => [
      [x - w / 2, y - h / 2],
      [x + w / 2, y - h / 2],
      [x + w / 2 + (o.rough ? (b.R() - 0.5) * 0.2 : 0), y + h / 2],
      [x - w / 2, y + h / 2]
    ]),
    vary: 0.012
  });
  ink(b, 0.4, () => {
    for (const [x, y, w, h] of wins) {
      const c = o.rim || '#c4bfb2';
      slab(b, x - w / 2 - 0.12, x + w / 2 + 0.12, y - h / 2 - 0.14, y - h / 2, -0.04, 0.1, c);
      slab(b, x - w / 2 - 0.1, x + w / 2 + 0.1, y + h / 2, y + h / 2 + 0.1, -0.04, 0.05, c);
      for (const s of [-1, 1])
        slab(b, x + s * (w / 2 + 0.045) - 0.045, x + s * (w / 2 + 0.045) + 0.045, y - h / 2, y + h / 2, -0.04, 0.04, c);
      drips(b, x - w / 2, x + w / 2, y - h / 2 - 0.1, 0.8, 4, '#847f73', 0.012);
    }
  });
};
// iron rods that stick out of broken concrete: rusted, bent each its own way
export const rebar = (b, x, y, z, n, h = 0.8, s = 0.4) =>
  ink(b, 0.35, () => {
    for (let i = 0; i < n; i++) {
      const p = [x + (b.R() - 0.5) * s, y, z + (b.R() - 0.5) * s],
        q = [p[0] + (b.R() - 0.5) * 0.15, y + h * rr(b, 0.5, 0.8), p[2] + (b.R() - 0.5) * 0.15],
        e = [q[0] + (b.R() - 0.5) * 0.4, y + h * rr(b, 0.85, 1.2), q[2] + (b.R() - 0.5) * 0.4];
      aside(b, 2 * (1 + 4 * (b.far || b.constructor.lite ? 6 : 8)), dice(...p), () =>
        ink(b, 0.35, () => rod(b, [[p[0], y - 0.2, p[2]], p, q, e]))
      );
    }
  });
export const rod = (b, P, r = 0.028) =>
  made(b, MT.PAINT, () =>
    b.add(
      tube(P, r, r * 0.9, 5, b.far || b.constructor.lite ? 1 : 2),
      '#a8623e',
      [0, 0, 0],
      [0, 0, 0],
      [1, 1, 1],
      0,
      0,
      0.3
    )
  );
export const made = (b, mt, fn) => {
  const o = b.mt;
  b.mt = mt;
  fn();
  b.mt = o;
};
// planks and posts are wood, also where weather has taken the brown out of them
const greyed = new THREE.Color(),
  HSL = {};
export const timber = (b, col, fn) => {
  if (b.mt !== undefined) return fn();
  greyed.set(col).getHSL(HSL, THREE.SRGBColorSpace);
  return HSL.s < 0.16 ? made(b, MT.WOOD, fn) : fn();
};
// a field stone: a lump cut by soft flat faces, no two alike
export const stone = (b, r, col, x, y, z, s = [1, 1, 1], o = {}) =>
  made(b, o.mt ?? MT.STONE, () => {
    const R = dice(x * 3.1, y + 2, z * 2.3, r),
      cut = Array.from({ length: 9 }, (_, j) => {
        const Y = 1 - (2 * (j + 0.5)) / 9,
          a = j * 2.4 + R() * 1.2,
          q = Math.sqrt(1 - Y * Y);
        return [Math.cos(a) * q, Y, Math.sin(a) * q, 0.7 + R() * 0.28];
      }),
      g = new THREE.IcosahedronGeometry(1, o.d ?? (b.far || b.constructor.lite ? 1 : 2)),
      a = g.attributes.position;
    for (let k = 0; k < a.count; k++) {
      const p = [a.getX(k), a.getY(k), a.getZ(k)];
      let m = 0;
      for (const c of cut) m += Math.exp(((p[0] * c[0] + p[1] * c[1] + p[2] * c[2]) / c[3]) * 11);
      const l = 11 / Math.log(m);
      a.setXYZ(k, p[0] * l, p[1] * l, p[2] * l);
    }
    b.add(g, col, [x, y, z], [0, o.a ?? R() * 6, 0], [r * s[0], r * s[1], r * s[2]], 0, 0, o.vary ?? 0.16);
  });
// grass: a few crossing cards, each painted with many blades
export const tuftOf = (b, x, y, z, n, h, cols = ['#7d9148', '#657d3d'], o = {}) => {
  const N = Math.max(2, Math.min(9, Math.ceil(n / 7))),
    r = o.r ?? 0.1;
  for (let i = 0; i < N; i++) {
    const t = (i / N) * Math.PI * (n > 20 ? 2 : 1) + b.R() * 0.5,
      q = r * (0.25 + 0.6 * b.R()),
      c = Math.cos(t),
      s = Math.sin(t),
      l = h * rr(b, 0.85, 1.2),
      w = l * rr(b, 0.75, 1) * Math.max(0.7, Math.min(1.1, 0.5 + r)),
      lean = l * (o.lean ?? 0.4) * 0.45,
      X = x + c * q,
      Z = z + s * q;
    b.strip(
      TILE.grass,
      [
        [X, y - 0.03, Z],
        [X + c * lean * 0.3, y + l * 0.55, Z + s * lean * 0.3],
        [X + c * lean, y + l, Z + s * lean]
      ],
      [-s, 0, c],
      w,
      cols[i % cols.length],
      [c * 0.3, 1, s * 0.3],
      { sway: o.sway ?? 0.5, vary: 0.16 }
    );
  }
};
// moss lying on a top edge, with drips hanging over
// fuzzy covering: little brush-stroke cards standing off a surface
export const fuzz = (b, x, y, z, rx, ry, rz, n, size, cols, o = {}) => {
  for (let i = 0; i < n; i++) {
    const v = 1 - ((o.low ?? 1.05) * (i + 0.5)) / n,
      a = i * 2.39996 + b.R() * 0.6,
      s = Math.sqrt(Math.max(0, 1 - v * v)),
      d = V(Math.cos(a) * s, v, Math.sin(a) * s),
      P = V(x + d.x * rx, y + d.y * ry, z + d.z * rz),
      N = V(d.x / rx, d.y / ry, d.z / rz).normalize(),
      u = V(N.y + 0.01, N.z, N.x)
        .cross(N)
        .normalize()
        .applyAxisAngle(N, b.R() * 6.3),
      w = N.clone().cross(u),
      e = size * rr(b, 0.7, 1.25),
      t = (b.R() - 0.5) * 0.9,
      U = u.clone().multiplyScalar(e),
      W = w
        .clone()
        .multiplyScalar(e * Math.cos(t))
        .addScaledVector(N, e * Math.sin(t));
    P.addScaledVector(N, e * 0.12);
    const q = (p, r) => [P.x + U.x * p + W.x * r, P.y + U.y * p + W.y * r, P.z + U.z * p + W.z * r];
    const k = 0.62 + 0.5 * Math.max(0, v);
    const o2 = b.shade;
    b.shade = () => k;
    b.card(
      TILE.fuzz,
      [
        [q(-0.5, -0.5), q(0.5, -0.5)],
        [q(-0.5, 0.5), q(0.5, 0.5)]
      ],
      pick(b, cols),
      [N.x, N.y + 0.5, N.z],
      { sway: 0.04, vary: 0.2 }
    );
    b.shade = o2;
  }
};
export const moss = (b, x, y, z, rx, rz, len = 0.5, o = {}) => {
  const c = o.col || MOSS,
    d = o.c2 || MOSS2,
    m = Math.min(rx, rz);
  made(b, MT.MOSS, () => b.blob(1, c, x, y, z, [rx * 0.95, 0.07 + m * 0.1, rz * 0.95], { rough: 0.5 }));
  fuzz(b, x, y, z, rx, 0.1 + m * 0.14, rz, Math.min(46, Math.round(9 + rx * rz * 34)), 0.2 + m * 0.14, [c, d, d], {
    low: 0.95
  });
  if (len) {
    const n = Math.max(2, Math.round((rx + rz) * 3.2));
    for (let i = 0; i < n; i++) {
      const a = o.a !== undefined ? o.a + (b.R() - 0.5) * 1.7 : (i / n) * TAU + b.R() * 0.5,
        l = len * rr(b, 0.7, 1.5),
        X = x + Math.cos(a) * rx * 0.93,
        Z = z + Math.sin(a) * rz * 0.93;
      b.strip(
        TILE.strand,
        [
          [X + Math.cos(a) * 0.05, y - l, Z + Math.sin(a) * 0.05],
          [X, y + 0.06, Z]
        ],
        [-Math.sin(a), 0, Math.cos(a)],
        l * rr(b, 0.6, 0.9),
        i % 2 ? c : d,
        [Math.cos(a), 0.5, Math.sin(a)],
        { sway: 0.1 }
      );
    }
  }
};
// loose leaves: each a folded pair of triangles
export const leafCloud = (b, n, size, col, at, o = {}) => {
  for (let i = 0; i < n; i++) {
    const [p, d, nn] = at(i),
      D = V(...d).normalize(),
      s = (
        nn
          ? V(nn[0] + (b.R() - 0.5) * 0.5, nn[1] + (b.R() - 0.5) * 0.5, nn[2] + (b.R() - 0.5) * 0.5)
          : V(b.R() - 0.5, b.R() - 0.5, b.R() - 0.5)
      )
        .cross(D)
        .normalize(),
      l = size * rr(b, 0.75, 1.3),
      w = l * (o.wide ?? (o.w ?? 0.36) * 2.3),
      up = D.clone().cross(s),
      P = V(...p),
      f = up.y < 0 ? -1 : 1,
      M = P.clone()
        .addScaledVector(D, l * 0.5)
        .addScaledVector(up, l * 0.09 * f),
      T = P.clone().addScaledVector(D, l);
    T.y -= l * (o.droop ?? 0.06);
    b.strip(
      o.tile ?? TILE.leaf,
      o.flat ? [P.toArray(), T.toArray()] : [P.toArray(), M.toArray(), T.toArray()],
      s.toArray(),
      w,
      col,
      nn ? [nn[0], nn[1] + (o.lift ?? 0.35), nn[2]] : [up.x * f, up.y * f + 0.6, up.z * f],
      { cup: 0.14, sway: o.sway ?? 0.3, vary: o.vary ?? 0.18 }
    );
  }
};
// ivy tumbling down from a point: spread sideways along ax ('x' or 'z'), pushed outward along out
export const ivy = (b, x, y, z, w, len, ax = 'x', o = {}) => {
  const n = Math.max(3, Math.round(w * len * (light.on ? 2.8 : 5) + 3)),
    sg = Math.sign(o.out ?? 1);
  for (let i = 0; i < n; i++) {
    const s = ((i + 0.5) / n - 0.5) * 2 + (b.R() - 0.5) * 0.3,
      l = Math.min(len, 1.5) * rr(b, 0.55, 1),
      t = b.R() * Math.max(0, len * (1 - Math.abs(s) * 0.55) - l) * (i % 3 ? 1 : 0),
      out = (0.05 + b.R() * 0.13) * (o.out ?? 1),
      q = [x, y - t, z],
      a = ax === 'x' ? 0 : 2,
      c = 2 - a;
    q[a] += (s * w) / 2;
    q[c] += out * 0.5;
    const e = [...q];
    e[1] -= l;
    e[c] += out * 0.8;
    e[a] += (b.R() - 0.5) * 0.3;
    const m = q.map((v, k) => (v + e[k]) / 2);
    m[c] += 0.07 * sg;
    const side = [0, 0, 0];
    side[a] = 1;
    side[c] = (b.R() - 0.5) * 0.7;
    const N = [0, 0.45, 0];
    N[c] = sg;
    b.strip(
      o.tile ?? TILE.ivy,
      [q, m, e],
      side,
      l * rr(b, 0.55, 0.8) * (light.on ? 1.3 : 1),
      [IVY, IVY2, '#48703a'][i % 3],
      N,
      {
        sway: 0.12
      }
    );
  }
};
export const vineOn = (b, pts, r = 0.035, col = '#6f7a3c', leaf = MOSS2) =>
  ink(b, 0.35, () => {
    b.tube(pts, r, r * 0.7, col);
    leafCloud(
      b,
      pts.length * 4,
      0.2,
      leaf,
      () => {
        const i = 1 + Math.floor(b.R() * (pts.length - 1)),
          t = b.R(),
          p = pts[i - 1],
          q = pts[i];
        return [p.map((v, k) => v + (q[k] - v) * t), [b.R() - 0.5, b.R() - 0.6, b.R() - 0.5]];
      },
      { sway: 0.1, w: 0.42 }
    );
  });
// a sheet with thickness; f(u,v) -> [x,y,z]; colour may be a function of the cell; as: no finer than asked for
export const cloth = (...a) => {
  const g = clothing(...a);
  while (!g.next().done);
};
// the same, stopping for breath after every row: yield* clothing(...), for a maker that stops too
export function* clothing(b, f, nu, nv, col, o = {}) {
  if (b.mt === undefined) return made(b, MT.CLOTH, () => cloth(b, f, nu, nv, col, o));
  if (!b.far && !o.as && !light.on) {
    const p = f(0.37, 0.43),
      q = f(0.37, 0.43);
    if (p.every((v, i) => v === q[i])) {
      nu = Math.min(Math.max(nu, 20), nu * 2);
      nv = Math.min(Math.max(nv, 20), nv * 2);
    }
  }
  const th = o.th ?? 0.03,
    P = [],
    N = [],
    by = {},
    e = 0.01;
  for (let i = 0; i <= nu; i++) {
    yield;
    P[i] = [];
    N[i] = [];
    for (let j = 0; j <= nv; j++) {
      const u = i / nu,
        v = j / nv,
        p = V(...f(u, v)),
        du = V(...f(Math.min(1, u + e), v)).sub(V(...f(Math.max(0, u - e), v))),
        dv = V(...f(u, Math.min(1, v + e))).sub(V(...f(u, Math.max(0, v - e))));
      P[i][j] = p;
      const n = du.cross(dv);
      N[i][j] = n.lengthSq() > 1e-12 ? n.normalize() : V(0, 1, 0);
    }
  }
  for (let i = 0; i <= nu; i++)
    for (const [j, q] of [
      [0, 1],
      [nv, nv - 1]
    ])
      if (P[0][j].distanceTo(P[nu >> 1][j]) < 1e-4 && nu > 3) N[i][j].copy(N[i][q]); // a point where every side meets
  const shut = P[0].every((p, j) => p.distanceTo(P[nu][j]) < 1e-3);
  if (shut)
    for (let j = 0; j <= nv; j++) {
      const n = N[0][j].clone().add(N[nu][j]).normalize();
      N[0][j].copy(n);
      N[nu][j].copy(n);
    }
  const at = (i, j, s) =>
      P[i][j]
        .clone()
        .addScaledVector(N[i][j], s * th)
        .toArray(),
    quad = (c, p, q, r, t) => (by[c] = by[c] || []).push(...p, ...q, ...r, ...p, ...r, ...t);
  for (let i = 0; i < nu; i++) {
    yield;
    for (let j = 0; j < nv; j++) {
      const c = typeof col === 'function' ? col((i + 0.5) / nu, (j + 0.5) / nv) : col;
      if (!c) continue;
      quad(c, at(i, j, 1), at(i + 1, j, 1), at(i + 1, j + 1, 1), at(i, j + 1, 1));
      quad(o.under || c, at(i, j, -1), at(i, j + 1, -1), at(i + 1, j + 1, -1), at(i + 1, j, -1));
      if (!j) quad(c, at(i, 0, -1), at(i + 1, 0, -1), at(i + 1, 0, 1), at(i, 0, 1));
      if (j === nv - 1) quad(c, at(i, nv, 1), at(i + 1, nv, 1), at(i + 1, nv, -1), at(i, nv, -1));
      if (!i && !shut) quad(c, at(0, j, 1), at(0, j + 1, 1), at(0, j + 1, -1), at(0, j, -1));
      if (i === nu - 1 && !shut) quad(c, at(nu, j, -1), at(nu, j + 1, -1), at(nu, j + 1, 1), at(nu, j, 1));
    }
  }
  yield;
  for (const c in by) raw(b, by[c], c, { sway: o.sway, glow: o.glow, vary: o.vary ?? 0.035 });
}
// a sewn-on patch lying on a cloth function, with stitches
export const patch = (b, f, u0, u1, v0, v1, col, sgn = 1) => {
  const L = (u, v, k) => {
    const p = V(...f(u, v)),
      n = V(...f(u + 0.01, v))
        .sub(p)
        .cross(V(...f(u, v + 0.01)).sub(p))
        .normalize();
    return p.addScaledVector(n, k * sgn).toArray();
  };
  ink(b, 0.3, () => cloth(b, (u, v) => L(u0 + (u1 - u0) * u, v0 + (v1 - v0) * v, 0.068), 3, 3, col, { th: 0.012 }));
  ink(b, 0, () => {
    const st = (u, v, du, dv) => b.beam(L(u - du, v - dv, 0.084), L(u + du, v + dv, 0.084), 0.011, INK, { flat: 1 });
    for (let i = 0; i < 4; i++) {
      const t = (i + 0.5) / 4,
        u = u0 + (u1 - u0) * t,
        v = v0 + (v1 - v0) * t,
        a = (u1 - u0) * 0.1,
        c = (v1 - v0) * 0.1;
      st(u, v0, 0, c);
      st(u, v1, 0, c);
      st(u0, v, a, 0);
      st(u1, v, a, 0);
    }
  });
};
export const rope = (b, a, c, sag, r = 0.035, col = ROPE, n = 6, o = {}) => {
  const pts = Array.from({ length: n + 1 }, (_, i) => {
    const t = i / n;
    return [a[0] + (c[0] - a[0]) * t, a[1] + (c[1] - a[1]) * t - sag * 4 * t * (1 - t), a[2] + (c[2] - a[2]) * t];
  });
  b.tube(pts, r, r, col, { per: 2, ...o });
  return pts;
};
export const wrap = (b, x, y, z, r, n = 3, col = ROPE, th = 0.045) =>
  ink(b, 0.45, () => {
    for (let i = 0; i < n; i++)
      b.add(
        new Ring(r, th, 4, 9),
        i % 2 ? '#9a7f58' : col,
        [x, y + (i - (n - 1) / 2) * th * 1.8, z],
        [Math.PI / 2 + (b.R() - 0.5) * 0.12, 0, 0]
      );
  });
export const coil = (b, x, y, z, r = 0.3) =>
  ink(b, 0.4, () => {
    for (let i = 0; i < 4; i++)
      b.add(
        new Ring(r - i * 0.035, 0.04, 4, 12),
        i % 2 ? '#9a7f58' : ROPE,
        [x + (b.R() - 0.5) * 0.05, y + 0.04 + i * 0.05, z],
        [Math.PI / 2, 0, 0]
      );
  });
// rough sawn board or post between two points
export const board = (b, a, c, w, t, col, o = {}) => {
  const A = V(...a),
    B = V(...c),
    d = B.clone().sub(A),
    L = d.length(),
    g = own(chamfer(w, L, t));
  g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), d.normalize()));
  timber(b, col, () =>
    b.add(g, col, A.add(B).multiplyScalar(0.5).toArray(), [0, 0, 0], [1, 1, 1], o.sway, o.glow, o.vary ?? 0.05)
  );
};
// a run of planks laid across: span in x, repeated along z, with drawn grain
export const planks = (b, x0, x1, z0, z1, y, cols, o = {}) => {
  const n = o.n || Math.round((z1 - z0) / (o.w || 0.46)),
    s = (z1 - z0) / n,
    W = x1 - x0;
  for (let i = 0; i < n; i++) {
    if (o.skip && o.skip(i, n)) continue;
    const z = z0 + (i + 0.5) * s,
      e = o.rag ?? 0.1,
      l = W + (b.R() - 0.4) * e * 2,
      dx = (b.R() - 0.5) * e,
      tilt = (b.R() - 0.5) * (o.tilt ?? 0.03),
      yw = (b.R() - 0.5) * (o.yaw ?? 0.035);
    on(b, [(x0 + x1) / 2 + dx, y + (b.R() - 0.5) * 0.025, z], [tilt, yw, (b.R() - 0.5) * (o.tilt ?? 0.02)], () => {
      const col = pick(b, cols);
      timber(b, col, () => b.box(l, o.t || 0.13, s * 0.93, col, 0, 0, 0, [0, 0, 0], { vary: 0.03 }));
      ink(b, 0, () => {
        for (let k = 0; k < (o.grain ?? 3); k++) {
          const g = rr(b, 0.12, 0.34) * l,
            X = (b.R() - 0.5) * (l - g);
          b.box(g, 0.012, 0.018, INK, X, (o.t || 0.13) / 2 + 0.002, (b.R() - 0.5) * s * 0.7, [
            0,
            (b.R() - 0.5) * 0.05,
            0
          ]);
        }
        for (const q of [-1, 1])
          b.box(0.04, 0.014, 0.04, INK, q * (l / 2 - 0.16), (o.t || 0.13) / 2 + 0.003, (b.R() - 0.5) * s * 0.3);
      });
    });
  }
};
export const post = (b, x, z, y0, y1, r, col, o = {}) => {
  timber(b, col, () =>
    b.cyl(
      r * 0.93,
      r * 1.06,
      y1 - y0,
      col,
      x + (o.dx || 0) / 2,
      (y0 + y1) / 2,
      z + (o.dz || 0) / 2,
      [o.tz || 0, 0, -(o.tx || 0)],
      { seg: o.seg || 7, vary: 0.04 }
    )
  );
  if (o.top !== 0)
    ink(b, 0, () => {
      b.cyl(r * 0.72, r * 0.72, 0.02, '#b89c80', x, y1 + 0.004, z, [0, 0, 0], { seg: 7 });
      b.cyl(r * 0.3, r * 0.3, 0.022, '#8d7159', x, y1 + 0.008, z, [0, 0, 0], { seg: 6 });
    });
};
export const ladder = (b, a, c, w, n, ax = 'x') => {
  const s = w / 2,
    off = k => (ax === 'x' ? [k * s, 0, 0] : [0, 0, k * s]),
    P = (p, k) => p.map((v, i) => v + off(k)[i]);
  for (const k of [-1, 1]) board(b, P(a, k), P(c, k), 0.11, 0.11, pick(b, WOODS));
  for (let i = 1; i < n; i++) {
    const t = i / n,
      p = a.map((v, j) => v + (c[j] - v) * t);
    board(b, P(p, -1.15), P(p, 1.15), 0.09, 0.07, pick(b, WOODS));
  }
};
export const tire = (b, x, y, z, r = [Math.PI / 2, 0, 0], R = 0.42) => {
  on(b, [x, y, z], r, () => {
    if (b.far)
      return b.add(new THREE.TorusGeometry(R * 0.7, R * 0.3, 6, 14), '#3b3840', [0, 0, 0], [0, 0, 0], [1, 1, 0.95]);
    b.add(new Ring(R * 0.7, R * 0.3, 7, 16), '#3b3840', [0, 0, 0], [0, 0, 0], [1, 1, 0.95]);
    ink(b, 0, () => {
      for (let i = 0; i < 18; i++) {
        const a = (i / 18) * TAU;
        b.box(0.04, 0.03, R * 0.5, '#24222a', Math.cos(a) * R * 0.99, Math.sin(a) * R * 0.99, 0, [
          0,
          0,
          a + Math.PI / 2
        ]);
      }
    });
  });
};
// boarded crate: recessed panels, corner frame, a brace on each side
export const crateBox = (b, s, x, y, z, yaw = 0, o = {}) =>
  on(b, [x, y + s / 2, z], yaw, () => {
    const h = s / 2,
      f = s * 0.15,
      c = o.col || '#b8966c',
      c2 = o.frame || '#a07f58',
      tiny = light.on && s < 0.7;
    b.box(s * 0.9, s * 0.9, s * 0.9, tiny ? c : o.in || '#75604d');
    for (let k = 0; k < 6; k++)
      on(b, [0, 0, 0], k < 4 ? [0, (k * Math.PI) / 2, 0] : [((k * 2 - 9) * Math.PI) / 2, 0, 0], () => {
        if (k === 5) return;
        ink(b, 0.3, () => {
          for (let i = 0; i < (tiny ? 0 : 4); i++) {
            const t = -h + f + ((s - f * 2) * (i + 0.5)) / 4;
            b.box(((s - f * 2) / 4) * 0.9, s * 0.8, 0.04, c, t, 0, h - 0.05, [0, 0, 0], { vary: 0.06 });
          }
        });
        ink(b, 0.55, () => {
          for (const q of [-1, 1]) {
            b.box(s, f, 0.07, c2, 0, q * (h - f / 2), h, [0, 0, 0], { vary: 0.04 });
            b.box(f, s - f * 2, 0.07, c2, q * (h - f / 2), 0, h, [0, 0, 0], { vary: 0.04 });
          }
          if (!o.noBrace && k < 4) board(b, [-h + f, -h + f, h - 0.005], [h - f, h - f, h - 0.005], f * 0.8, 0.05, c2);
        });
      });
  });
export const barrelOf = (b, r, h, x, y, z, rot = [0, 0, 0]) =>
  on(b, [x, y, z], rot, () => {
    const p = [];
    for (let i = 0; i <= 6; i++) {
      const t = i / 6;
      p.push(new THREE.Vector2(r * (0.8 + 0.2 * Math.sin(t * Math.PI)), (t - 0.5) * h));
    }
    b.add(new Turned(p, 12), '#8d6c52', [0, 0, 0], [0, 0, 0], [1, 1, 1], 0, 0, 0.09);
    for (const s of [-1, 1]) {
      b.cyl(r * 0.76, r * 0.76, 0.04, '#9d7c60', 0, s * h * 0.47, 0, [0, 0, 0], { seg: 12 });
      ink(b, 0, () => {
        for (let i = -1; i <= 1; i++) b.box(0.02, 0.045, r * 1.4, INK, i * r * 0.4, s * h * 0.472, 0);
      });
      ink(b, 0.5, () => {
        for (const t of [0.2, 0.42])
          b.add(
            new Tin(
              r * (0.8 + 0.2 * Math.sin((0.5 + s * t) * Math.PI)) + 0.025,
              r * (0.8 + 0.2 * Math.sin((0.5 + s * t) * Math.PI)) + 0.025,
              h * 0.07,
              12,
              1,
              true
            ),
            '#5c5650',
            [0, s * h * t, 0]
          );
      });
    }
  });
// an oil drum: rolled steel with rims and two swages pressed out of it, knocked in here and there, rust running down
export const drum = (b, r, h, x, y, z, col, rot = [0, 0, 0]) =>
  made(b, MT.PAINT, () =>
    on(b, [x, y, z], rot, () => {
      const lite = b.far || b.constructor.lite,
        was = q =>
          1 +
          4 *
            (b.far
              ? 7
              : b.constructor.lite
                ? Math.max(8, Math.round(Math.max(sides(q), 14) * 0.55))
                : Math.max(sides(q), 14)),
        N = b.far ? 9 : lite ? 13 : sides(r),
        R = dice(x, z, r, h),
        seg = 2 * (b.far ? 7 : lite ? 8 : 9) * 2 + 1;
      aside(b, was(r) + 4 * was(r * 1.05) + was(r * 0.9) + seg + 9 * ((b.far ? 12 : 30) + 11), R, () => {
        const P = [
            [0.98, 0],
            [1.05, 0.012],
            [1, 0.06],
            [1, h * 0.34 - 0.045],
            [1.038, h * 0.34],
            [1, h * 0.34 + 0.045],
            [1, h * 0.66 - 0.045],
            [1.038, h * 0.66],
            [1, h * 0.66 + 0.045],
            [1, h - 0.06],
            [1.05, h - 0.014],
            [0.99, h],
            [0.94, h - 0.035]
          ],
          turn = (p, c, v) => {
            const g = new THREE.LatheGeometry(
                p.map(([q, y]) => new THREE.Vector2(q * r, y)),
                N
              ),
              a = g.attributes.position;
            // dents: soft, and never at the rims, which hold their round
            for (let i = 0; i < a.count; i++) {
              const X = a.getX(i),
                Y = a.getY(i),
                Z = a.getZ(i),
                t = Math.atan2(Z, X);
              let d = 0;
              for (const [u, w, e] of D) {
                const q = Math.atan2(Math.sin(t - u), Math.cos(t - u)) * r;
                d += e * Math.exp(-(q * q + (Y - w) ** 2) / (0.05 * r));
              }
              const k = 1 - (Math.min(d, 0.12) * Math.min(1, Math.min(Y, h - Y) * 6)) / r;
              a.setXYZ(i, X * k, Y, Z * k);
            }
            g.computeVertexNormals();
            b.add(own(g), c, [0, 0, 0], [0, 0, 0], [1, 1, 1], 0, 0, v);
          },
          D = [0, 1, 2].map(() => [R() * TAU, h * (0.2 + 0.6 * R()), 0.03 + 0.05 * R()]);
        ink(b, 0.5, () => {
          skin(
            b,
            () => turn(P, col, 0.05),
            () => {
              // rust breaks out between the swages and runs down over them
              for (let i = 0; i < 3; i++)
                on(b, [0, 0, 0], ((i + R() * 0.7) / 3) * TAU, () =>
                  on(b, [0, 0, r], 0, () => {
                    const w = rr(b, 0.08, 0.14),
                      y = h * [0.84, 0.5, 0.82][i],
                      e = h * rr(b, 0.05, 0.085),
                      // the drum's own colour, gone over to rust
                      c = t => '#' + new THREE.Color(col).lerp(new THREE.Color('#6a3519'), t).getHexString();
                    made(b, MT.PLAIN, () => {
                      blot(b, 0, y, w, e, c(0.45), 0.003, { vary: 0.16 });
                      drips(b, -w * 0.7, w * 0.7, y - e * 0.4, rr(b, 0.25, 0.55), lite ? 2 : 4, c(0.5), 0.003);
                      blot(b, w * 0.1, y + e * 0.1, w * 0.55, e * 0.5, c(0.85), 0.007, { vary: 0.16, sides: 9 });
                    });
                  })
                );
            }
          );
          turn(
            [
              [0.95, h - 0.034],
              [0, h - 0.03]
            ],
            '#9a5d42',
            0.1
          );
        });
        b.cyl(0.07, 0.07, 0.035, '#4a423d', r * 0.5, h - 0.015, 0.06, [0, 0, 0], { seg: 7 });
        b.cyl(0.03, 0.03, 0.03, '#4a423d', -r * 0.6, h - 0.015, -0.05, [0, 0, 0], { seg: 7 });
      });
    })
  );
export const pail = (b, x, y, z, s = 1, o = {}) =>
  made(b, MT.METAL, () =>
    on(b, [x, y, z], o.yaw || 0, () => {
      const g = new Tin(0.24 * s, 0.18 * s, 0.42 * s, 12, 1, true);
      b.add(g, o.col || '#a5a8a6', [0, 0.21 * s, 0], [0, 0, 0], [1, 1, 1], o.sway, 0, 0.05);
      b.cyl(0.2 * s, 0.2 * s, 0.02, o.fill || '#4a4d4f', 0, 0.33 * s, 0, [0, 0, 0], { seg: 12, sway: o.sway });
      ink(b, 0.4, () => {
        b.add(
          new Ring(0.245 * s, 0.022 * s, 4, 14),
          '#c4c6c2',
          [0, 0.42 * s, 0],
          [Math.PI / 2, 0, 0],
          [1, 1, 1],
          o.sway
        );
        b.add(
          new Ring(0.24 * s, 0.015, 4, 10, Math.PI),
          INK,
          [0, 0.42 * s, 0],
          o.down ? [2.3, 0, 0] : [0, 0, 0],
          [1, 1, 1],
          o.sway
        );
      });
    })
  );
// an old storm lantern hanging from its top; lit = glow when the camp wakes
export const stormLamp = (b, x, y, z, s = 1, lit = 1.4) =>
  on(b, [x, y, z], 0, () => {
    const C = '#4c4744',
      o = { seg: 18, sway: 0.1 };
    made(b, MT.METAL, () => {
      b.add(new Ring(0.13 * s, 0.011 * s, 6, 20), C, [0, -0.1 * s, 0], [0, 0, 0], [1, 1, 1], 0.1);
      b.cyl(0.045 * s, 0.075 * s, 0.05 * s, C, 0, -0.21 * s, 0, [0, 0, 0], o);
      b.cyl(0.075 * s, 0.135 * s, 0.08 * s, C, 0, -0.275 * s, 0, [0, 0, 0], o);
      b.cyl(0.14 * s, 0.14 * s, 0.018 * s, C, 0, -0.32 * s, 0, [0, 0, 0], o);
      b.cyl(0.1 * s, 0.15 * s, 0.05 * s, C, 0, -0.67 * s, 0, [0, 0, 0], o);
      b.cyl(0.175 * s, 0.19 * s, 0.11 * s, C, 0, -0.75 * s, 0, [0, 0, 0], o);
      b.cyl(0.2 * s, 0.2 * s, 0.018 * s, C, 0, -0.81 * s, 0, [0, 0, 0], o);
      b.cyl(0.03 * s, 0.03 * s, 0.05 * s, C, 0.19 * s, -0.73 * s, 0, [0, 0, Math.PI / 2], { seg: 9, sway: 0.1 });
      for (const k of [-1, 1]) {
        b.beam([k * 0.185 * s, -0.72 * s, 0], [k * 0.19 * s, -0.32 * s, 0], 0.014 * s, C, { seg: 8, sway: 0.1 });
        b.beam([k * 0.19 * s, -0.32 * s, 0], [k * 0.12 * s, -0.22 * s, 0], 0.014 * s, C, { seg: 8, sway: 0.1 });
      }
      for (const q of [-0.42, -0.56])
        b.add(new Ring(0.17 * s, 0.006 * s, 5, 20), C, [0, q * s, 0], [Math.PI / 2, 0, 0], [1, 1, 1], 0.1);
    });
    made(b, MT.PLAIN, () => {
      b.add(
        new THREE.LatheGeometry(
          [
            [0.09, -0.65],
            [0.135, -0.6],
            [0.158, -0.52],
            [0.15, -0.43],
            [0.115, -0.35],
            [0.1, -0.325]
          ].map(p => new THREE.Vector2(p[0] * s, p[1] * s)),
          light.on ? 9 : 22
        ),
        '#e2b970',
        [0, 0, 0],
        [0, 0, 0],
        [1, 1, 1],
        0.1,
        lit * 0.62,
        0.02
      );
      b.add(
        new THREE.SphereGeometry(0.162 * s, ...(light.on ? [7, 5] : [14, 10])),
        '#fff0c4',
        [0, -0.52 * s, 0],
        [0, 0, 0],
        [0.97, 0.62, 0.97],
        0.1,
        lit * 1.25,
        0
      );
    });
  });
export const stumpSeat = (b, x, z, r, h, y = 0, roots = 0) => {
  b.cyl(r, r * 1.08, h, TRUNK, x, y + h / 2, z, [0, 0, 0], { seg: 11, vary: 0.1 });
  ink(b, 0, () => {
    for (const [k, c] of [
      [0.9, '#c2a182'],
      [0.62, '#a98869'],
      [0.52, '#c2a182'],
      [0.27, '#a98869'],
      [0.17, '#c2a182']
    ].entries())
      b.cyl(r * c[0], r * c[0], 0.012, c[1], x, y + h + 0.006 + k * 0.004, z, [0, 0, 0], { seg: 11, vary: 0.02 });
    for (let i = 0; i < 9; i++) {
      const a = b.R() * TAU;
      b.box(0.02, h * rr(b, 0.3, 0.7), 0.02, INK, x + Math.cos(a) * r * 1.05, y + h * 0.5, z + Math.sin(a) * r * 1.05);
    }
  });
  for (let i = 0; i < roots; i++) {
    const a = (i / roots) * TAU + b.R() * 0.4;
    b.beam(
      [x + Math.cos(a) * r * 0.7, y + h * 0.4, z + Math.sin(a) * r * 0.7],
      [x + Math.cos(a) * r * 1.95, y - 0.05, z + Math.sin(a) * r * 1.95],
      r * 0.34,
      TRUNK,
      { r2: r * 0.13 }
    );
  }
};
export const bottle = (b, x, y, z, h, col) =>
  ink(b, 0.35, () => {
    b.cyl(h * 0.16, h * 0.17, h * 0.6, col, x, y + h * 0.3, z, [0, 0, 0], { seg: 8, glow: 0.25 });
    b.cyl(h * 0.07, h * 0.15, h * 0.15, col, x, y + h * 0.67, z, [0, 0, 0], { seg: 8, glow: 0.25 });
    b.cyl(h * 0.06, h * 0.06, h * 0.24, col, x, y + h * 0.85, z, [0, 0, 0], { seg: 6 });
    b.cyl(h * 0.075, h * 0.075, h * 0.06, '#d9cba8', x, y + h, z, [0, 0, 0], { seg: 6 });
  });
// one fern: serrated fronds that arch and droop
export const frondFern = (b, x, y, z, n, len, c1, c2, o = {}) => {
  n = Math.round(n * 1.25);
  for (let i = 0; i < n; i++) {
    const t = (o.a0 || 0) + ((i + b.R() * 0.5) / n) * (o.arc || TAU),
      l = len * rr(b, 0.75, 1.2),
      up = (o.up ?? 1.1) * rr(b, 0.8, 1.25),
      c = Math.cos(t),
      s = Math.sin(t),
      at = k => [x + c * l * k * 0.88, y + l * (up * 1.9 * k - up * 1.35 * k * k), z + s * l * k * 0.88];
    b.strip(
      TILE.fern,
      [0, 0.3, 0.62, 1].map(at),
      [-s, (b.R() - 0.5) * 0.3, c],
      l * 0.5,
      i % 2 ? c1 : c2,
      [c * 0.35, 1, s * 0.35],
      { sway: 0.35, vary: 0.15, cup: 0.16 }
    );
  }
};
// five cupped petals round a heart of little stamens
// remembers which corners belong to one flower, cap or hat, so the shader can move it as a whole. v = [x, y, z, size], a = the way it points
export const mark = (b, v, a, fn) => {
  const s = b.p.length / 3;
  fn();
  const p = V(v[0], v[1], v[2]),
    d = V(...a);
  if (b.m) {
    p.applyMatrix4(b.m);
    d.transformDirection(b.m);
  }
  (b.marks = b.marks || []).push([s, b.p.length / 3, [p.x, p.y, p.z, v[3]], d.toArray()]);
};
export const flower5 = (b, x, y, z, r, col, d = [0, 1, 0], o = {}) => {
  const D = V(...d).normalize(),
    u = V(D.y + 0.01, D.z, D.x)
      .cross(D)
      .normalize(),
    v = D.clone().cross(u),
    P = (t, k, h, w = 0) => {
      const c = Math.cos(t),
        s = Math.sin(t);
      return [0, 1, 2].map(i => {
        const U = u.getComponent(i),
          W = v.getComponent(i);
        return [x, y, z][i] + (U * c + W * s) * k + (W * c - U * s) * w + D.getComponent(i) * h;
      });
    };
  mark(b, [x, y, z, r], D.toArray(), () => {
    for (let i = 0; i < 5; i++) {
      const t = (i / 5) * TAU,
        w = r * 0.5,
        L = (i % 2) * r * 0.02;
      b.card(
        TILE.petal,
        (r > 0.3
          ? [
              [0, 0, 0.5],
              [0.4, 0.2, 1],
              [0.75, 0.26, 1.08],
              [1.05, 0.16, 0.95]
            ]
          : [
              [0, 0, 0.6],
              [0.55, 0.25, 1.05],
              [1.05, 0.2, 1]
            ]
        ).map(([k, h, q]) => [
          P(t, r * k, r * (h + 0.08) + L, -w * q),
          P(t, r * k, r * h + L, 0),
          P(t, r * k, r * (h + 0.08) + L, w * q)
        ]),
        col,
        D.toArray(),
        { sway: o.sway ?? 0.3, vary: 0.06, pure: 1, glow: o.glow }
      );
    }
  });
  made(b, MT.PLAIN, () => {
    b.blob(r * 0.13, o.heart || '#c9b25a', ...P(0, 0, r * 0.1), [1, 1, 1], {
      d: 0,
      sway: o.sway ?? 0.3,
      glow: o.glow ? 0.9 : 0
    });
    if (r > 0.3)
      for (let i = 0; i < 7; i++)
        b.beam(P(i * 0.9, 0, r * 0.05), P(i * 0.9, r * 0.13, r * 0.34), r * 0.014, '#e3cf7a', {
          r2: r * 0.02,
          sway: o.sway ?? 0.3,
          glow: 0.35
        });
  });
};
const GL = {
  E: [
    [
      [0.85, 1],
      [0, 1],
      [0, 0],
      [0.85, 0]
    ],
    [
      [0, 0.52],
      [0.7, 0.52]
    ]
  ],
  N: [
    [
      [0, 0],
      [0, 1],
      [0.85, 0],
      [0.85, 1]
    ]
  ],
  O: [
    [
      [0.25, 0],
      [0, 0.3],
      [0, 0.7],
      [0.25, 1],
      [0.6, 1],
      [0.85, 0.7],
      [0.85, 0.3],
      [0.6, 0],
      [0.25, 0]
    ]
  ],
  L: [
    [
      [0, 1],
      [0, 0],
      [0.75, 0]
    ]
  ],
  A: [
    [
      [0, 0],
      [0.42, 1],
      [0.85, 0]
    ],
    [
      [0.18, 0.36],
      [0.68, 0.36]
    ]
  ]
};
// hand-lettered word, each stroke mapped through f(x,y) -> [x,y,z]
export const letters = (b, word, x, y, h, w, th, col, f, o = {}) =>
  ink(b, 0, () => {
    [...word].forEach((ch, i) => {
      const jx = (b.R() - 0.5) * h * 0.1,
        jy = (b.R() - 0.5) * h * 0.14;
      for (const st of GL[ch])
        for (let k = 1; k < st.length; k++)
          for (const s of [0, 0.5]) {
            const mix = t => {
              const p = st[k - 1],
                q = st[k];
              return f(x + i * w * 1.28 + jx + (p[0] + (q[0] - p[0]) * t) * w, y + jy + (p[1] + (q[1] - p[1]) * t) * h);
            };
            b.beam(mix(s), mix(s + 0.5), th, col, { seg: 4, vary: 0.03, sway: o.sway });
          }
    });
  });
