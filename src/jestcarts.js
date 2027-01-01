// What rolled into Jesterday and never rolled out again: wagons, carts, a cage, an organ and three machines that still hum.
// Built about the middle on the ground. Cars, the covered wagon and the water trailer point along +x; everything else shows its best side to +z.
import { MT, TILE, Turned } from './look.js';
import * as THREE from 'three';
import { on, made, pick, rr, moss, tuftOf, ivy, pail } from './kit.js';
import { wheel, tyre } from './cars.js';
import { iceCreamVan } from './van.js';
import * as J from './jestkit.js';
import { thrift, sheet as cloth, cut as piece, mend } from './jesttents.js';
const { PI, TAU, CORD, CREAM, fray } = J,
  { sin, cos, abs, max, min, floor } = Math,
  W = (b, f) => made(b, MT.WOOD, f),
  M = (b, f) => made(b, MT.METAL, f),
  P = (b, f) => made(b, MT.PAINT, f),
  C = (b, f) => made(b, MT.CLOTH, f),
  V2 = (...a) => a.map(([x, y]) => new THREE.Vector2(x, y)),
  OAK = ['#8a5f38', '#9a6f45', '#7d5533', '#93683f'],
  IRON = '#4c4844';
// a wagon wheel, standing, its axle along z. o.lean tips it, o.gone leaves out a spoke
const spoked = (b, x, y, z, R, o = {}) =>
  on(b, [x, y, z], [o.lean || 0, 0, o.turn || 0], () =>
    thrift(() => {
      const n = o.n || 10,
        c = o.col || '#7a5233',
        N = b.far ? 11 : 22;
      W(b, () => {
        b.add(
          new Turned(
            V2(
              [R * 0.82, -0.05],
              [R * 0.84, -0.068],
              [R * 0.97, -0.068],
              [R * 0.97, 0.068],
              [R * 0.84, 0.068],
              [R * 0.82, 0.05],
              [R * 0.82, -0.05]
            ),
            N
          ),
          c,
          [0, 0, 0],
          [PI / 2, 0, 0]
        );
        for (let i = 0; i < n; i++) {
          if (i === o.gone) continue;
          const t = (i / n) * TAU;
          b.beam([cos(t) * R * 0.1, sin(t) * R * 0.1, 0], [cos(t) * R * 0.88, sin(t) * R * 0.88, 0], R * 0.045, c, {
            seg: 5
          });
        }
        b.cyl(R * 0.15, R * 0.18, 0.2, c, 0, 0, 0, [PI / 2, 0, 0], { seg: 10 });
      });
      M(b, () => {
        band(b, R * 0.965, R * 0.035, 0.12, IRON, [0, 0, 0], [PI / 2, 0, 0], 22);
        b.cyl(R * 0.07, R * 0.09, 0.27, IRON, 0, 0, 0, [PI / 2, 0, 0], { seg: 8 });
      });
    })
  );
const axle = (b, x, y, w, r = 0.05) => W(b, () => b.beam([x, y, -w], [x, y, w], r, '#5f4129', { seg: 7 }));
// upright or lying boards side by side along x, from x0 to x1, the front of them at z
const boards = (b, x0, x1, y0, y1, z, n, cols, o = {}) => {
  const s = (x1 - x0) / n;
  for (let i = 0; i < n; i++)
    b.box(
      s - 0.012,
      y1 - y0 + rr(b, -0.02, 0.03),
      0.05,
      pick(b, cols),
      x0 + (i + 0.5) * s,
      (y0 + y1) / 2,
      z + rr(b, -0.008, 0.008),
      [0, 0, rr(b, -0.008, 0.008)],
      { vary: 0.08, ...o }
    );
};
// a small round thing that weighs next to nothing
export const lump = (b, r, col, x, y, z, s = [1, 1, 1]) => {
  const q = r * max(...s);
  b.add(
    new THREE.IcosahedronGeometry(r, b.far ? (q > 0.3 ? 2 : 0) : q > 0.3 ? 4 : q > 0.09 ? 2 : 1),
    col,
    [x, y, z],
    [0, 0, 0],
    s,
    0,
    0,
    0.04
  );
};
// a flat band round something: R its inside, t how thick, w how wide. It lies round the y axis unless turned
export const band = (b, R, t, w, col, p, rot = [0, 0, 0], n = 16) =>
  b.add(
    new THREE.LatheGeometry(
      V2([R, -w / 2], [R + t, -w / 2], [R + t, w / 2], [R, w / 2]).slice(b.far ? 1 : 0, b.far ? 3 : 4),
      b.far ? max(8, n >> 1) : n
    ),
    col,
    p,
    rot
  );
const turned = (b, x, y, z, a, f) => on(b, [x, y, z], [0, a, 0], f);
// canvas on hoops, a board bed, two shafts nobody pulls
const coveredWagon = b => {
  const Y = 0.82,
    L0 = -1.75,
    L1 = 1.25,
    hoop = (x, v, k = 1) => {
      const t = PI * v;
      return [x, Y + 0.5 + 1.62 * max(0, sin(t)) ** 0.72 * k, -cos(t) * 0.93 * (1 + 0.13 * sin(t))];
    },
    top = (u, v) => {
      const x = 1.5 - u * 3.5,
        r = abs(sin(u * PI * 4)),
        p = hoop(x, v, 1 - 0.035 * r + 0.05 * abs(u * 2 - 1) ** 3);
      p[2] *= 1 - 0.03 * r;
      p[0] += (u < 0.5 ? 1 : -1) * 0.14 * sin(PI * v) * abs(u * 2 - 1) ** 4;
      p[1] -= 0.1 * abs(v * 2 - 1) ** 6 + 0.05 * fray(u * 4, v > 0.5 ? 1 : 4) * abs(v * 2 - 1) ** 6;
      return p;
    };
  W(b, () => {
    for (const s of [-1, 1]) {
      for (let i = 0; i < 3; i++)
        b.box(
          L1 - L0,
          0.17,
          0.055,
          pick(b, OAK),
          (L0 + L1) / 2,
          Y + 0.1 + i * 0.182,
          s * (0.83 + i * 0.02),
          [0, 0, rr(b, -0.006, 0.006)],
          { vary: 0.08 }
        );
      for (const x of [-1.6, -0.75, 0.2, 1.1]) b.box(0.07, 0.64, 0.05, '#6b4629', x, Y + 0.26, s * 0.91);
      b.beam([1.1, Y - 0.08, s * 0.4], [2.8, 0.1, s * 0.5], 0.05, '#7a5233', { seg: 7 });
    }
    for (const x of [L0 + 0.03, L1 - 0.03]) b.box(0.055, 0.5, 1.66, pick(b, OAK), x, Y + 0.22, 0);
    b.box(L1 - L0, 0.07, 1.64, '#6f4a2d', (L0 + L1) / 2, Y, 0);
    b.box(0.36, 0.06, 1.6, '#96683e', 1.34, Y + 0.56, 0, [0, 0, 0.03]);
    for (const x of [-1.1, 0.75]) b.box(0.16, 0.16, 1.5, '#5f4129', x, Y - 0.12, 0);
  });
  cloth(
    b,
    top,
    b.far ? 8 : 20,
    b.far ? 6 : 14,
    (u, v) => {
      const q = abs(v * 2 - 1);
      // wet at the hem, sun-bleached on top, and one bay was replaced with a sail
      return q > 0.86 ? '#93825c' : q > 0.74 ? '#c4b286' : u > 0.5 && u < 0.75 ? '#c9b48a' : '#d9c89e';
    },
    { th: 0.018, under: '#8d7a58' }
  );
  if (!b.far) {
    mend(b, top, 0.36, 0.8, 0.07, 0.12, '#a8492f', 1, 1);
    mend(b, top, 0.66, 0.84, 0.06, 0.1, '#c9a25c', 1, 3);
    mend(b, top, 0.84, 0.72, 0.06, 0.1, '#8f8a5c', 1, 5);
    mend(b, top, 0.3, 0.2, 0.08, 0.12, '#6f8a88', 1, 2);
    mend(b, top, 0.66, 0.16, 0.06, 0.13, '#b98a4a', 1, 4);
  }
  // the hoops, and the cords that hold the canvas to them
  for (const u of [0.02, 0.25, 0.5, 0.75, 0.98])
    thrift(() =>
      C(b, () => {
        const q = Array.from({ length: 9 }, (_, i) => {
          const p = top(u, 0.04 + (i / 8) * 0.92);
          return [p[0], p[1] + 0.022 * sin((i / 8) * PI), p[2] * 1.018];
        });
        b.tube(q, 0.024, 0.024, CORD, { per: 1 });
      })
    );
  // the back is pulled shut with a string
  cloth(
    b,
    (u, v) => {
      const p = top(1, 1 - u),
        k = 1 - v * 0.86;
      return [p[0] - 0.02 + 0.13 * v * (1 - v) + 0.03 * sin(u * 40) * v, Y + 1.25 + (p[1] - Y - 1.25) * k, p[2] * k];
    },
    b.far ? 6 : 14,
    b.far ? 2 : 5,
    (u, v) => (v > 0.8 ? '#a8946a' : '#cdbb92'),
    { th: 0.012, under: '#7d6b4c' }
  );
  // somebody sleeps in it
  C(b, () => {
    b.box(1.5, 0.16, 0.9, '#8f3a3a', -0.5, Y + 0.14, -0.2);
    lump(b, 0.24, '#e8d9b4', 0.45, Y + 0.28, -0.2, [0.8, 0.5, 1.4], { rough: 0.1 });
  });
  M(b, () => {
    b.beam([1.2, 2.92, 0], [1.2, 2.3, 0], 0.01, IRON);
    thrift(() => b.cyl(0.07, 0.09, 0.2, '#c9762c', 1.2, 2.2, 0, [0, 0, 0], { seg: 8, glow: 1.2 }));
  });
  for (const s of [-1, 1]) {
    spoked(b, -1.1, 0.7, s * 1.02, 0.72, { turn: 0.2, n: 12 });
    spoked(b, 0.75, 0.52, s * 1.02, 0.54, { turn: 0.4 * s, gone: s > 0 ? 3 : -1, lean: s > 0 ? 0.05 : 0 });
  }
  axle(b, -1.1, 0.7, 1.05);
  axle(b, 0.75, 0.52, 1.05);
  tuftOf(b, -1.1, 0, 1.15, 14, 0.4);
  tuftOf(b, 0.8, 0, -1.1, 14, 0.36);
  thrift(() => moss(b, -1.3, Y + 2.0, -0.45, 0.22, 0.16, 0.1));
  b.solid(3.3, 2.7, 1.95, -0.25, -1);
  for (const s of [-1, 1]) b.rail([1.3, 0, s * 0.45], [2.75, 0, s * 0.5], 0.4);
};
// a travelling home that lost its horse: red paint peeling, a roof of whatever was lying about
const wagon = b => {
  const X = 1.45,
    Z = 0.82,
    Y0 = 0.82,
    Y1 = 2.16,
    RED = ['#a8434a', '#9c3b43', '#b35058', '#a14a46'],
    TRIM = '#cfa04a',
    roof = (u, v, h = 0) => {
      const t = PI * (0.06 + 0.88 * v);
      return [1.72 - u * 3.44, Y1 - 0.12 + (0.72 + h) * sin(t) - 0.02 * sin(u * PI), -cos(t) * (1.12 + h)];
    };
  P(b, () => {
    for (const s of [-1, 1]) turned(b, 0, 0, 0, s > 0 ? 0 : PI, () => boards(b, -X, X, Y0, Y1, Z, 9, RED));
    for (const s of [-1, 1])
      turned(b, 0, 0, 0, (s * PI) / 2, () => {
        boards(b, -Z, Z, Y0, Y1, X, 5, RED);
        boards(b, -Z * 0.72, Z * 0.72, Y1, Y1 + 0.3, X, 3, RED);
      });
  });
  W(b, () => {
    b.box(X * 2 - 0.05, Y1 - Y0 + 0.2, Z * 2 - 0.05, '#2f211c', 0, (Y0 + Y1) / 2 + 0.05, 0);
    for (const s of [-1, 1]) {
      b.box(X * 2 + 0.16, 0.11, 0.09, TRIM, 0, Y0 + 0.02, s * (Z + 0.05));
      b.box(X * 2 + 0.1, 0.07, 0.07, TRIM, 0, Y0 + 0.5, s * (Z + 0.05), [0, 0, s * 0.008]);
      b.box(0.09, 0.11, Z * 2 + 0.16, TRIM, s * (X + 0.05), Y0 + 0.02, 0);
      for (const q of [-1, 1])
        b.box(0.11, Y1 - Y0 + 0.08, 0.11, '#b98a3c', s * (X + 0.02), (Y0 + Y1) / 2, q * (Z + 0.02));
    }
    b.box(X * 2 + 0.3, 0.12, Z * 2, '#6b4629', 0, Y0 - 0.1, 0);
  });
  // a window with boards across, and a shutter that hangs by one hinge
  on(b, [-0.45, 1.66, Z + 0.06], 0, () =>
    W(b, () => {
      b.box(0.72, 0.56, 0.03, '#1d1a22', 0, 0, -0.01);
      for (const s of [-1, 1]) {
        b.box(0.84, 0.07, 0.07, '#d9b46a', 0, s * 0.3, 0.02);
        b.box(0.07, 0.6, 0.07, '#d9b46a', s * 0.38, 0, 0.02);
      }
      b.box(0.98, 0.13, 0.035, '#a87849', 0.02, 0.1, 0.07, [0, 0, 0.16]);
      b.box(0.94, 0.12, 0.035, '#8a5f38', -0.02, -0.12, 0.08, [0, 0, -0.11]);
      b.box(0.36, 0.62, 0.04, '#3f7f80', 0.66, -0.07, 0.04, [0, 0, -0.16]);
    })
  );
  // somebody painted a sun on it
  P(b, () => {
    thrift(() => b.cyl(0.17, 0.17, 0.02, '#e3b23c', 0.86, 1.72, Z + 0.045, [PI / 2, 0, 0], { seg: 14, vary: 0.02 }));
    for (let i = 0; i < 9; i++) {
      const t = (i / 9) * TAU;
      b.box(0.11, 0.035, 0.014, '#e3b23c', 0.86 + cos(t) * 0.27, 1.72 + sin(t) * 0.27, Z + 0.045, [0, 0, t]);
    }
  });
  made(b, MT.PLAIN, () => {
    for (const s of [-1, 1]) b.box(0.03, 0.055, 0.012, '#5b2a24', 0.86 + s * 0.06, 1.755, Z + 0.064);
    for (const s of [-1, 0, 1])
      b.box(0.07, 0.02, 0.012, '#5b2a24', 0.86 + s * 0.055, 1.655 + s * s * 0.016, Z + 0.064, [0, 0, s * 0.5]);
  });
  // the door is at the end, with a step
  on(b, [X + 0.07, 0, 0], [0, PI / 2, 0], () => {
    W(b, () => {
      boards(b, -0.34, 0.34, Y0 + 0.08, 2.14, 0, 3, ['#5d8a86', '#4f7d7b', '#6a938d']);
      b.box(0.62, 0.08, 0.04, '#6b4629', 0, 1.1, 0.04, [0, 0, 0.02]);
      b.box(0.9, 0.11, 0.035, '#a87849', 0, 1.8, 0.05, [0, 0, 0.14]);
      b.box(0.9, 0.06, 0.34, '#8a5f38', 0, 0.62, 0.2);
      b.box(0.8, 0.06, 0.3, '#96683e', 0.02, 0.3, 0.42);
      for (const s of [-1, 1]) b.beam([s * 0.36, 0.78, 0.04], [s * 0.36, 0, 0.56], 0.03, '#5f4129', { seg: 5 });
    });
    M(b, () => lump(b, 0.045, '#c9962c', 0.24, 1.42, 0.06));
  });
  // tin on one half of the roof, canvas on the other, and a tarp over the seam
  M(b, () =>
    cloth(
      b,
      (u, v) => {
        const p = roof(u * 0.5 + 0.5, v, 0.012 * cos(u * PI * 14));
        return p;
      },
      b.far ? 6 : 28,
      b.far ? 4 : 6,
      (u, v) => (floor(u * 3) === 1 && v > 0.4 ? '#a5602f' : v < 0.35 && u > 0.5 ? '#7d8a8c' : '#99a3a3'),
      { th: 0.016, under: '#54504c' }
    )
  );
  const can = (u, v) => roof(u * 0.55, v, 0.02 * sin(v * 9) * sin(u * 8));
  cloth(b, can, b.far ? 4 : 10, b.far ? 5 : 10, (u, v) => (v > 0.85 || v < 0.15 ? '#6b5f3c' : '#8a7a4e'), {
    th: 0.016,
    under: '#4f4636'
  });
  piece(
    b,
    (u, v) => {
      const p = roof(0.3 + u * 0.34, 0.3 + v * 0.78, 0.045);
      if (v > 0.84) p[2] += 0.02;
      p[1] -= max(0, v - 0.84) * 1.6;
      return p;
    },
    () => 0,
    u => 0.95 + 0.06 * fray(u * 2, 2),
    b.far ? 3 : 10,
    b.far ? 5 : 12,
    (u, v) => (v > 0.9 ? '#5b6647' : '#74805c'),
    { th: 0.014, sway: 0.02, under: '#4b543b' }
  );
  if (!b.far) mend(b, can, 0.24, 0.66, 0.2, 0.14, '#c98a3a', 1, 3);
  // the stovepipe had an argument with a branch
  M(b, () => {
    const q = [
      [1.05, 2.5, -0.35],
      [1.05, 3.0, -0.35],
      [1.17, 3.14, -0.33],
      [1.13, 3.42, -0.33]
    ];
    for (let i = 0; i < 3; i++) thrift(() => b.beam(q[i], q[i + 1], 0.085, '#5a4f49', { seg: 10 }));
    thrift(() => b.cyl(0.02, 0.17, 0.14, '#6b4a3a', 1.13, 3.54, -0.33, [0.08, 0, -0.1], { seg: 10 }));
    band(b, 0.08, 0.06, 0.05, '#4b423d', [1.05, 2.66, -0.35]);
  });
  for (const s of [-1, 1]) {
    spoked(b, -0.95, 0.6, s * 1.06, 0.62, { turn: 0.15, n: 12, col: '#8a5a34' });
    spoked(b, 0.95, 0.5, s * 1.06, 0.52, { turn: 0.5, gone: s > 0 ? 7 : -1, col: '#8a5a34' });
  }
  axle(b, -0.95, 0.6, 1.1);
  axle(b, 0.95, 0.5, 1.1);
  thrift(() => moss(b, -1.2, Y1 + 0.5, 0.3, 0.28, 0.2, 0.14));
  ivy(b, -1.3, Y0 + 0.9, Z + 0.06, 0.4, 0.9);
  tuftOf(b, -0.95, 0, 1.2, 16, 0.42);
  tuftOf(b, 0.3, 0, 0.9, 14, 0.34);
  b.solid(3.3, 2.9, 2.05, 0, -1);
};
// pots and a kettle
const pot = (b, x, y, z, r, h, col, lid = 1) =>
  thrift(() =>
    M(b, () => {
      b.cyl(r, r * 0.92, h, col, x, y + h / 2, z, [0, 0, 0], { seg: 16 });
      band(b, r - 0.02, 0.032, 0.024, '#3d4a63', [x, y + h, z]);
      for (const s of [-1, 1]) b.box(0.07, 0.025, 0.07, '#3d4a63', x + s * (r + 0.025), y + h * 0.75, z);
      if (lid) {
        b.cyl(r * 0.35, r * 0.98, 0.05, col, x, y + h + 0.03, z, [0, 0, 0], { seg: 16 });
        b.cyl(0.02, 0.02, 0.05, '#3d4a63', x, y + h + 0.075, z, [0, 0, 0], { seg: 7 });
      }
    })
  );
const kettle = (b, x, y, z, s, a = 0, col = '#d8dcd6') =>
  on(b, [x, y, z], a, () =>
    thrift(() =>
      M(b, () => {
        b.add(
          new Turned(
            V2([0.0, 0], [0.9, 0.02], [1, 0.3], [0.86, 0.75], [0.5, 1.05], [0.42, 1.1], [0, 1.16]),
            b.far ? 8 : 14
          ),
          col,
          [0, 0, 0],
          [0, 0, 0],
          [s, s, s]
        );
        b.tube(
          [
            [0.8 * s, 0.4 * s, 0],
            [1.25 * s, 0.62 * s, 0],
            [1.42 * s, 1.08 * s, 0]
          ],
          0.16 * s,
          0.09 * s,
          col,
          { per: 2 }
        );
        lump(b, 0.12 * s, '#3b3633', 0, 1.25 * s, 0);
        b.tube(
          [
            [-0.75 * s, 0.85 * s, 0],
            [-0.5 * s, 1.75 * s, 0],
            [0.3 * s, 1.8 * s, 0],
            [0.6 * s, 0.95 * s, 0]
          ],
          0.06 * s,
          0.06 * s,
          '#3b3633',
          { per: 2 }
        );
      })
    )
  );
// soup was sold here once; the cloth has seen worse winters than you
const kettleCart = b => {
  const X = 0.86,
    Z = 0.5,
    Y = 0.86,
    top = (u, v) => {
      const q = abs(v * 2 - 1);
      return [
        1.02 - u * 2.04,
        2.34 - 0.42 * min(1, q / 0.72) ** 1.3 - max(0, q - 0.72) * 1.15 - 0.05 * sin(PI * u) - 0.03 * sin(u * 17) * q,
        (v * 2 - 1 > 0 ? 1 : -1) * 0.74 * min(1, q / 0.72) * (1 + 0.04 * sin(u * 13) * q)
      ];
    };
  W(b, () => {
    for (let i = 0; i < 4; i++)
      b.box(X * 2 + rr(b, 0, 0.08), 0.06, 0.245, pick(b, OAK), 0, Y, -0.375 + i * 0.25, [0, 0, 0], { vary: 0.08 });
    for (const s of [-1, 1]) {
      b.box(X * 2 - 0.05, 0.24, 0.05, pick(b, OAK), 0, Y - 0.16, s * (Z - 0.02));
      b.box(0.05, 0.24, Z * 2 - 0.05, pick(b, OAK), s * (X - 0.04), Y - 0.16, 0);
      for (const q of [-1, 1])
        b.beam(
          [s * (X - 0.03), Y - 0.25, q * (Z - 0.04)],
          [s * (X + rr(b, -0.02, 0.04)), 1.98, q * (Z + 0.08)],
          0.035,
          '#6f4d31',
          { seg: 6 }
        );
      b.beam([X - 0.1, Y - 0.14, s * 0.4], [1.5, Y - 0.06, s * 0.36], 0.035, '#7a5233', { seg: 6 });
    }
    b.beam([-0.98, 2.28, 0], [0.98, 2.28, 0], 0.03, '#6f4d31', { seg: 6 });
    b.beam([1.44, Y - 0.06, -0.4], [1.44, Y - 0.06, 0.4], 0.03, '#96683e', { seg: 6 });
  });
  piece(
    b,
    top,
    u => 0.05 + 0.06 * fray(u * 3, 1),
    u => 0.95 + 0.07 * fray(u * 3, 5),
    b.far ? 5 : 16,
    b.far ? 6 : 14,
    (u, v) => (abs(v * 2 - 1) > 0.84 ? '#a39a78' : floor(u * 5) === 3 && v > 0.5 ? '#bfae86' : '#d3c8a2'),
    { th: 0.012, sway: 0.05, under: '#8c8364' }
  );
  if (!b.far) {
    mend(b, top, 0.3, 0.68, 0.14, 0.13, '#6f8a88', 1, 2);
    mend(b, top, 0.72, 0.34, 0.14, 0.13, '#b5563f', 1, 4);
  }
  M(b, () => {
    b.box(0.62, 0.03, 0.52, '#3a3431', -0.02, Y + 0.045, 0.08);
    for (let i = 0; i < 7; i++) b.box(0.026, 0.03, 0.5, '#7c4a2c', -0.27 + i * 0.083, Y + 0.07, 0.08);
  });
  pot(b, -0.58, Y + 0.03, 0.1, 0.19, 0.27, '#c9cfc8');
  pot(b, -0.1, Y + 0.08, -0.1, 0.17, 0.2, '#8e9a9c', 0);
  pot(b, 0.3, Y + 0.03, 0.34, 0.11, 0.1, '#b9683f');
  kettle(b, 0.56, Y + 0.03, 0.02, 0.17, -0.5);
  // steam would be nice. There is soup, at least
  C(b, () => b.cyl(0.155, 0.155, 0.02, '#c9762c', -0.1, Y + 0.25, -0.1, [0, 0, 0], { seg: 12 }));
  // ladles on hooks
  M(b, () => {
    for (const [x, l] of [
      [-0.5, 0.34],
      [-0.28, 0.27],
      [0.42, 0.31]
    ]) {
      b.beam([x, 1.95, 0.5], [x, 1.95 - l, 0.5], 0.011, '#9aa3a0');
      lump(b, 0.05, '#9aa3a0', x, 1.93 - l, 0.51, [1, 0.7, 1]);
    }
    b.beam([-0.9, 1.95, 0.5], [0.9, 1.95, 0.5], 0.012, IRON);
  });
  // a sack thrown over the far end
  cloth(
    b,
    (u, v) => [
      0.9 + 0.05 * sin(u * 9) * v - 0.3 * (1 - min(1, v * 3)),
      Y + 0.06 - max(0, v - 0.33) * 0.8 - 0.05 * sin(u * PI) * v,
      0.42 - u * 0.84
    ],
    b.far ? 3 : 8,
    b.far ? 4 : 8,
    (u, v) => (v > 0.85 ? '#6a5c40' : '#85744f'),
    { th: 0.014, under: '#5b4f38' }
  );
  // a broom for afterwards
  on(b, [-1.02, 0, 0.3], [0, 0, -0.12], () => {
    W(b, () => b.beam([0, 0.3, 0], [0, 1.45, 0], 0.02, '#a87849', { seg: 6 }));
    thrift(() => C(b, () => b.cyl(0.04, 0.14, 0.34, '#b9924c', 0, 0.2, 0, [0, 0, 0], { seg: 9, vary: 0.2 })));
  });
  spoked(b, -0.5, 0.45, 0.66, 0.46, { turn: 0.3 });
  spoked(b, -0.5, 0.45, -0.66, 0.46, { turn: 0.1 });
  thrift(() => wheel(b, 0.48, 0.36, 0.66, 0.36, { w: 0.2, out: 1 }));
  spoked(b, 0.48, 0.4, -0.66, 0.41, { turn: 0.5, gone: 2 });
  axle(b, -0.5, 0.45, 0.66, 0.035);
  axle(b, 0.48, 0.38, 0.66, 0.035);
  tuftOf(b, -0.5, 0, 0.8, 12, 0.3);
  b.solid(1.85, 1.25, 1.35, 0, -1);
};
// two thousand litres of rain, and a duck on watch
const waterTrailer = b => {
  const Y = 1.42,
    R = 0.72,
    BLUE = '#a9c9c9';
  P(b, () => {
    const q = V2(
      [0, -1.36],
      [0.34, -1.33],
      [0.58, -1.24],
      [0.69, -1.1],
      [R, -0.95],
      [R, 0.95],
      [0.69, 1.1],
      [0.58, 1.24],
      [0.34, 1.33],
      [0, 1.36]
    );
    b.add(new Turned(q, b.far ? 12 : 26), BLUE, [-0.45, Y, 0], [0, 0, PI / 2], [1, 1, 1], 0, 0, 0.03);
    thrift(() => {
      b.cyl(0.25, 0.27, 0.16, BLUE, -0.4, Y + R + 0.04, 0, [0, 0, 0], { seg: 16 });
      b.cyl(0.29, 0.29, 0.06, '#8fb3b5', -0.4, Y + R + 0.14, 0, [0, 0, 0.03], { seg: 16 });
    });
    for (const s of [-1, 1])
      cloth(
        b,
        (u, v) => {
          const t = PI * (0.08 + 0.84 * u);
          return [-0.55 - cos(t) * 0.5, 0.4 + sin(t) * 0.47, s > 0 ? 0.72 + v * 0.28 : -1 + v * 0.28];
        },
        b.far ? 4 : 8,
        1,
        '#8c5a3c',
        { th: 0.02 }
      );
  });
  M(b, () => {
    for (const x of [-1.25, -0.45, 0.35]) band(b, R - 0.01, 0.03, 0.07, '#8a5233', [x, Y, 0], [0, 0, PI / 2], 26);
    for (const s of [-1, 1]) {
      b.box(2.9, 0.12, 0.1, '#6d5648', -0.45, 0.62, s * 0.56);
      b.beam([0.95, 0.62, s * 0.54], [2.05, 0.56, s * 0.06], 0.05, '#6d5648', { seg: 6 });
    }
    for (const x of [-1.85, -1.15, 0.25, 0.95]) b.box(0.1, 0.1, 1.2, '#5f4c41', x, 0.62, 0);
    for (const x of [-1.15, 0.25])
      for (const s of [-1, 1]) b.box(0.14, 0.42, 0.1, '#5f4c41', x, 0.86, s * 0.5, [s * 0.35, 0, 0]);
    b.beam([2, 0.56, 0], [2.26, 0.56, 0], 0.045, IRON, { seg: 6 });
    lump(b, 0.07, IRON, 2.28, 0.56, 0);
    // the little wheel that holds its nose up
    b.beam([1.72, 0.85, 0.12], [1.72, 0.2, 0.12], 0.03, '#77706a', { seg: 6 });
    b.beam([1.72, 0.85, 0.12], [1.72, 0.85, 0.3], 0.016, IRON);
    // a tap at the back
    b.beam([-1.8, 1.02, 0], [-1.98, 1.02, 0], 0.035, '#b98a3c', { seg: 7 });
    b.beam([-1.96, 1.02, 0], [-1.96, 0.9, 0], 0.028, '#b98a3c', { seg: 7 });
    b.box(0.03, 0.03, 0.16, '#a8434a', -1.93, 1.08, 0);
  });
  thrift(() => tyre(b, 1.72, 0.13, 0.12, [0, 0, 0], 0.13));
  for (const s of [-1, 1]) thrift(() => wheel(b, -0.55, 0.38, s * 0.86, 0.38, { w: 0.22, out: s }));
  M(b, () => b.beam([-0.55, 0.38, -0.84], [-0.55, 0.38, 0.84], 0.04, IRON));
  pail(b, -1.96, 0, 0, 0.9, { fill: '#5d8a95' });
  // rust has run down from the bands
  P(b, () => {
    for (const [x, t, l] of [
      [-1.22, 0.5, 0.34],
      [-0.41, 0.72, 0.42],
      [0.4, 0.45, 0.26],
      [-0.9, 0.95, 0.2]
    ])
      cloth(
        b,
        (u, v) => {
          const a = t + v * l,
            r = R + 0.006;
          return [x + (0.5 - u) * 0.15 * (1 - v * 0.8) + 0.02 * sin(v * 7), Y + cos(a) * r, sin(a) * r];
        },
        2,
        b.far ? 2 : 4,
        '#8a4f30',
        { th: 0.004 }
      );
  });
  // the duck
  made(b, MT.PLAIN, () =>
    on(b, [-0.34, Y + R + 0.17, 0.02], -0.5, () => {
      lump(b, 0.11, '#e9bd3a', 0, 0.07, 0, [1.25, 0.8, 1]);
      lump(b, 0.07, '#e9bd3a', 0.09, 0.2, 0);
      lump(b, 0.035, '#d9702c', 0.165, 0.19, 0, [1.3, 0.5, 1]);
      for (const s of [-1, 1]) lump(b, 0.012, '#1d1a22', 0.14, 0.225, s * 0.035);
    })
  );
  tuftOf(b, 1.72, 0, 0.1, 12, 0.3);
  tuftOf(b, -0.6, 0, 1.05, 14, 0.36);
  b.solid(3, 2.1, 1.75, -0.45, -1);
  b.rail([1, 0, 0], [2.3, 0, 0], 0.7);
};
// whatever lived here is out. Something greener moved in
const cage = b => {
  const X = 1.35,
    Z = 0.78,
    Y = 0.62,
    T = 2.5,
    BL = ['#5d8a95', '#557f8b', '#66949c'];
  P(b, () => {
    for (const s of [-1, 1]) {
      b.box(X * 2, 0.5, 0.06, BL[0], 0, Y + 0.22, s * Z);
      b.box(0.06, 0.5, Z * 2, BL[1], s * X, Y + 0.22, 0);
      b.box(X * 2 + 0.14, 0.11, 0.11, BL[2], 0, T, s * Z);
      b.box(0.11, 0.11, Z * 2, BL[2], s * X, T, 0);
      b.box(X * 2 + 0.1, 0.08, 0.1, BL[1], 0, Y + 0.5, s * Z);
      for (const q of [-1, 1]) b.box(0.12, T - Y + 0.05, 0.12, BL[0], s * X, (T + Y) / 2, q * Z);
    }
    b.box(X * 2, 0.07, Z * 2, BL[1], 0, Y, 0);
  });
  const bar = (x0, z0, x1, z1, lo, hi) => b.beam([x0, lo, z0], [x1, hi, z1], 0.021, '#6b5a50', { seg: 6 });
  thrift(() =>
    M(b, () => {
      for (let i = 1; i < 10; i++) {
        const x = -X + (i * X * 2) / 10;
        bar(x, -Z, x + (i === 6 ? 0.14 : 0), -Z, Y + 0.5, T);
        // on this side the door stood from -0.55 to 0.3: that is a gap now, and two bars next to it were bent apart
        if (x < -0.56 || x > 0.34) {
          if (i === 8)
            b.tube(
              [
                [x, Y + 0.5, Z],
                [x + 0.13, 1.8, Z + 0.06],
                [x, T, Z]
              ],
              0.021,
              0.021,
              '#6b5a50',
              { per: 2 }
            );
          else bar(x, Z, x, Z, Y + 0.5, T);
        }
      }
      for (const s of [-1, 1])
        for (let i = 1; i < 6; i++) bar(s * X, -Z + (i * Z) / 3, s * X, -Z + (i * Z) / 3, Y + 0.5, T);
      for (const x of [-0.56, 0.34]) bar(x, Z, x, Z, Y + 0.5, T);
    })
  );
  // the door hangs from its top hinge
  on(b, [-0.6, T - 0.1, Z + 0.1], [0.05, -0.62, 0.13], () => {
    P(b, () => {
      for (const y of [-0.04, -1.34]) b.box(0.84, 0.07, 0.06, BL[2], 0.44, y, 0);
      for (const x of [0.03, 0.85]) b.box(0.07, 1.36, 0.06, BL[0], x, -0.69, 0);
    });
    thrift(() =>
      M(b, () => {
        for (let i = 1; i < 5; i++)
          b.beam([0.03 + i * 0.164, -0.04, 0], [0.03 + i * 0.164, -1.34, 0], 0.019, '#6b5a50');
        b.box(0.12, 0.16, 0.08, '#b98a3c', 0.82, -0.72, 0.04);
      })
    );
  });
  // earth, and what grew in it
  made(b, MT.MOSS, () => lump(b, 1, '#4b3a2a', 0, Y + 0.18, 0, [X * 0.97, 0.34, Z * 0.95], { rough: 0.25 }));
  for (const [x, z, n, h] of [
    [-0.9, 0.3, 20, 0.6],
    [-0.3, -0.35, 16, 0.5],
    [0.85, 0.35, 20, 0.66],
    [0.9, -0.4, 14, 0.5],
    [0.1, 0.45, 14, 0.4]
  ])
    tuftOf(b, x, Y + 0.38, z, n, h, ['#7d9148', '#5f7d45'], { r: 0.16 });
  made(b, MT.BARK, () =>
    b.tube(
      [
        [0.2, Y + 0.3, -0.1],
        [0.26, 1.6, -0.06],
        [0.16, 2.35, 0],
        [0.24, 3.1, 0.02]
      ],
      0.055,
      0.02,
      '#6f5138',
      { per: 2 }
    )
  );
  for (let i = 0; i < 22; i++) {
    const t = i * 2.4,
      y = 1.75 + (i / 22) * 1.45,
      r = 0.52 * (1.15 - i / 30),
      p = [0.2, y, 0],
      q = [0.2 + cos(t) * r, y + 0.16, sin(t) * r];
    b.strip(
      TILE.leaf,
      [p, [(p[0] + q[0]) / 2, y + 0.15, (p[2] + q[2]) / 2], q],
      [-sin(t), 0, cos(t)],
      0.34,
      pick(b, ['#6f9a4a', '#86a84e', '#5d8a45']),
      [0, 1, 0],
      { sway: 0.12 }
    );
  }
  ivy(b, 0.95, Y + 0.45, Z + 0.05, 0.6, 0.55);
  ivy(b, -X - 0.05, Y + 0.5, 0.1, 0.6, 0.6, 'z', { out: -1 });
  thrift(() => wheel(b, -0.9, 0.36, Z + 0.17, 0.37, { w: 0.22, flat: 1 }));
  spoked(b, 0.9, 0.44, Z + 0.17, 0.45, { turn: 0.3, gone: 4 });
  spoked(b, -0.9, 0.44, -Z - 0.17, 0.45, { turn: 0.1 });
  thrift(() => wheel(b, 0.9, 0.37, -Z - 0.17, 0.37, { w: 0.22, out: -1 }));
  for (const x of [-0.9, 0.9]) axle(b, x, 0.4, Z + 0.16, 0.045);
  M(b, () => b.beam([-X, 0.58, 0], [-X - 0.42, 0.3, 0], 0.04, IRON, { seg: 6 }));
  tuftOf(b, 0.9, 0, 1.05, 12, 0.34);
  b.solid(2.85, T, 1.75, 0, -1);
};
// it still knows one tune, but it has forgotten the middle
const organ = b => {
  const X = 1.12,
    Z = 0.58,
    Y = 0.66,
    GOLD = '#d1a23c';
  P(b, () => {
    for (const s of [-1, 1]) {
      b.box(X * 2, 0.34, 0.06, '#b03f38', 0, Y + 0.17, s * Z);
      b.box(0.06, 0.34, Z * 2, '#a33832', s * X, Y + 0.17, 0);
      for (const y of [0.01, 0.34]) {
        b.box(X * 2 + 0.08, 0.05, 0.08, GOLD, 0, Y + y, s * Z);
        b.box(0.08, 0.05, Z * 2 + 0.08, GOLD, s * X, Y + y, 0);
      }
      for (let i = 0; i < 4; i++)
        b.box(0.17, 0.17, 0.02, i % 2 ? '#e0b95a' : '#3f7f80', -0.78 + i * 0.52, Y + 0.175, s * (Z + 0.035), [
          0,
          0,
          PI / 4
        ]);
    }
  });
  W(b, () => {
    b.box(X * 2, 0.06, Z * 2, '#5b3a2a', 0, Y, 0);
    b.box(1.84, 0.3, 0.62, '#7a4a30', 0, Y + 0.42, -0.14);
    b.box(1.84, 0.07, 0.26, '#8d5a38', 0, Y + 0.38, 0.28, [0.3, 0, 0]);
  });
  made(b, MT.PLAIN, () => {
    for (let i = 0; i < 15; i++) {
      if (i === 9) continue;
      b.box(
        0.1,
        0.035,
        0.2,
        i % 5 === 2 ? '#2b2422' : '#efe3c4',
        -0.8 + i * 0.114,
        Y + 0.43 - (i === 4 ? 0.02 : 0),
        0.29,
        [0.3, 0, 0]
      );
    }
  });
  // the pipes, tallest in the middle; one is torn open and one leans
  const pipe = (x, z, h, r, o = {}) =>
    on(b, [x, Y + 0.56, z], [o.a || 0, 0, o.t || 0], () =>
      thrift(() => {
        M(b, () => {
          b.cyl(r, r, h, pick(b, ['#c79a3e', '#b98a34', '#d3aa4e']), 0, h / 2, 0, [0, 0, 0], { seg: 15, vary: 0.05 });
          b.cyl(r * 1.08, r * 1.08, 0.03, '#e3c064', 0, h - 0.01, 0, [0, 0, 0], { seg: 12 });
          b.cyl(r * 0.86, r * 0.86, 0.012, '#241d18', 0, h + 0.004, 0, [0, 0, 0], { seg: 12 });
          b.cyl(r * 1.16, r * 1.2, 0.05, '#8a6526', 0, 0.03, 0, [0, 0, 0], { seg: 12 });
        });
        b.box(r * 1.1, 0.05, 0.03, '#241d18', 0, 0.2, r * 0.9);
        if (o.torn)
          M(b, () => {
            for (let i = 0; i < 5; i++)
              b.box(0.045, 0.16 + 0.07 * (i % 2), 0.01, '#c79a3e', cos(i * 1.26) * r, h + 0.05, sin(i * 1.26) * r, [
                sin(i * 1.26) * 0.4,
                -i * 1.26,
                -cos(i * 1.26) * 0.4
              ]);
          });
      })
    );
  for (const [i, h] of [0.72, 0.98, 1.2, 1.46, 1.2, 0.98, 0.72].entries())
    pipe(-0.78 + i * 0.26, -0.28, h + 0.18, 0.088, { torn: i === 3, t: i === 6 ? -0.13 : 0 });
  for (const [i, h] of [0.44, 0.62, 0.8, 0.8, 0.62, 0.44].entries())
    if (i !== 4) pipe(-0.65 + i * 0.26, -0.03, h, 0.072, { a: i === 1 ? 0.05 : 0 });
  // the crank
  M(b, () => {
    b.beam([X + 0.02, Y + 0.2, 0], [X + 0.2, Y + 0.2, 0], 0.025, IRON, { seg: 6 });
    b.beam([X + 0.2, Y + 0.2, 0], [X + 0.2, Y + 0.46, 0.1], 0.02, IRON, { seg: 6 });
  });
  W(b, () => b.beam([X + 0.18, Y + 0.46, 0.1], [X + 0.36, Y + 0.46, 0.1], 0.034, '#a8434a', { seg: 7 }));
  for (const s of [-1, 1]) {
    spoked(b, -0.72, 0.42, s * (Z + 0.14), 0.43, { turn: 0.2, col: '#7d3b2c' });
    spoked(b, 0.72, 0.42, s * (Z + 0.14), 0.43, { turn: 0.5, col: '#7d3b2c', gone: s > 0 ? 6 : -1 });
  }
  for (const x of [-0.72, 0.72]) axle(b, x, 0.42, Z + 0.14, 0.04);
  ivy(b, 0.9, Y + 0.44, Z + 0.06, 0.5, 0.75);
  ivy(b, -X - 0.05, Y + 0.3, -0.2, 0.5, 0.5, 'z', { out: -1 });
  tuftOf(b, 0.72, 0, 0.9, 12, 0.32);
  b.solid(2.3, 1.75, 1.45, 0, -1);
};
// a jar with a lid, full of something sweet
const jar = (b, x, y, z, r, h, c) =>
  thrift(() => {
    made(b, MT.PLAIN, () => {
      b.cyl(r * 0.9, r * 0.9, h, '#cfdcd6', x, y + h / 2, z, [0, 0, 0], { seg: 12 });
      b.cyl(r * 1.02, r * 1.02, h * 0.72, c, x, y + h * 0.37, z, [0, 0, 0], { seg: 12, glow: 0.12 });
      for (let i = 0; i < (b.far ? 0 : 4); i++) {
        const t = i * 2.1;
        lump(
          b,
          r * 0.27,
          i % 3 ? c : '#f3e6c8',
          x + cos(t) * r * 0.86,
          y + h * (0.1 + 0.13 * i),
          z + sin(t) * r * 0.86
        );
      }
    });
    M(b, () => b.cyl(r * 0.9, r * 0.9, 0.05, '#b98a3c', x, y + h + 0.02, z, [0, 0, 0], { seg: 12 }));
  });
const jarTrolley = b => {
  // the basket: wider at the top and at the back
  const c = [
      [-0.5, -0.3],
      [0.52, -0.26],
      [0.52, 0.26],
      [-0.5, 0.3]
    ],
    lo = ([x, z]) => [x * 0.84 + 0.03, 0.52, z * 0.86],
    hi = ([x, z]) => [x * 1.08, 0.98, z * 1.1],
    mix = (p, q, t) => p.map((v, i) => v + (q[i] - v) * t);
  thrift(() =>
    M(b, () => {
      const G = '#9aa3a0';
      for (let s = 0; s < 4; s++) {
        const A = c[s],
          B = c[(s + 1) % 4],
          n = s % 2 ? 5 : 9;
        for (let i = 0; i < n; i++) b.beam(mix(lo(A), lo(B), i / n), mix(hi(A), hi(B), i / n), 0.009, G);
        for (const t of [0, 0.33, 0.66, 1])
          b.beam(mix(lo(A), hi(A), t), mix(lo(B), hi(B), t), t % 1 ? 0.009 : 0.018, t === 1 ? '#a8434a' : G);
      }
      for (let i = 1; i < 6; i++) b.beam(mix(lo(c[0]), lo(c[1]), i / 6), mix(lo(c[3]), lo(c[2]), i / 6), 0.009, G);
      for (const s of [-1, 1]) {
        b.tube(
          [
            [-0.5, 1, s * 0.33],
            [-0.5, 0.55, s * 0.28],
            [-0.42, 0.2, s * 0.27],
            [0.5, 0.16, s * 0.24]
          ],
          0.02,
          0.02,
          '#77807d',
          { per: 2 }
        );
        b.beam([-0.54, 0.98, s * 0.33], [-0.72, 1.12, s * 0.33], 0.02, '#77807d');
        b.beam([0.44, 0.52, s * 0.22], [0.1, 0.18, s * 0.25], 0.016, '#77807d');
      }
      b.beam([-0.72, 1.12, -0.36], [-0.72, 1.12, 0.36], 0.03, '#a8434a', { seg: 7 });
    })
  );
  for (const [x, z] of [
    [-0.4, 0.27],
    [-0.4, -0.27],
    [0.46, 0.24],
    [0.46, -0.24]
  ])
    thrift(() => {
      b.cyl(0.075, 0.075, 0.05, '#3a373c', x, 0.075, z, [PI / 2, 0, x > 0 ? 0.5 : 0.1], { seg: 12 });
      b.cyl(0.03, 0.03, 0.06, '#9aa3a0', x, 0.075, z, [PI / 2, 0, x > 0 ? 0.5 : 0.1], { seg: 7 });
    });
  // a board across it, and the shop on the board
  W(b, () => {
    for (const s of [-1, 1]) b.box(1.28, 0.045, 0.34, pick(b, OAK), 0, 1.02, s * 0.175, [0, 0, 0], { vary: 0.08 });
    b.beam([-0.02, 0.5, -0.02], [0.03, 2.3, -0.02], 0.028, '#a87849', { seg: 7 });
  });
  for (const [x, z, r, h, q] of [
    [-0.42, 0.14, 0.11, 0.27, '#d9608a'],
    [-0.19, 0.2, 0.09, 0.2, '#e3a23c'],
    [0.28, 0.17, 0.11, 0.25, '#7fae5a'],
    [0.5, 0.05, 0.1, 0.3, '#b5563f'],
    [-0.38, -0.17, 0.1, 0.24, '#8a62b0'],
    [0.25, -0.18, 0.1, 0.29, '#5fa3b5']
  ])
    jar(b, x, 1.045, z, r, h, q);
  const n = 10,
    sh = (u, v) => {
      const t = -u * TAU,
        d = abs(sin((u * n * TAU) / 2)),
        r = 0.9 * v * (1 - 0.045 * (1 - d) * 0 - 0.05 * d * v);
      return [
        0.03 + sin(t) * r + 0.06 * v * 0,
        2.36 - 0.44 * v ** 1.7 - 0.035 * d * v + cos(t) * r * 0.1,
        -0.02 + cos(t) * r
      ];
    };
  cloth(
    b,
    (u, v) => sh(u, 0.01 + v * 0.99),
    n * (b.far ? 1 : 2),
    b.far ? 3 : 6,
    (u, v) => (floor(u * n) % 2 ? (v > 0.9 ? '#b9a67c' : CREAM) : v > 0.9 ? '#9c5060' : '#cf6d80'),
    { th: 0.01, under: '#a98a78' }
  );
  cloth(
    b,
    (u, v) => {
      const p = sh(1 - u, 1);
      return [p[0], p[1] - v * (0.09 + 0.09 * abs(sin((u * n * TAU) / 2))) - v * 0.03 * fray(u * 6), p[2]];
    },
    n * (b.far ? 1 : 4),
    1,
    u => (floor(u * n) % 2 ? '#d9caa2' : '#b95f72'),
    { th: 0.008, sway: 0.03 }
  );
  if (!b.far) {
    const g = sh;
    mend(b, g, 0.05, 0.6, 0.06, 0.24, '#5d8a86', 1, 1);
    mend(b, g, 0.94, 0.72, 0.05, 0.2, '#c98a3a', 1, 3);
    mend(b, g, 0.45, 0.6, 0.06, 0.24, '#7f8a52', 1, 5);
  }
  thrift(() => W(b, () => lump(b, 0.045, '#c9962c', 0.03, 2.4, -0.02)));
  tuftOf(b, 0.5, 0, 0.3, 10, 0.24);
  b.solid(1.35, 1.35, 0.72, 0, -1);
};
// a drinks machine. Nobody fills it, nobody pulled the plug
// where the paint came off in one go: a ragged island of bare tin with a pale edge
const scrape = (b, p, a, w, h, k, col = '#6f6560') =>
  on(b, p, [0, a, 0], () =>
    P(b, () => {
      for (const [q, c, z] of [
        [1, '#c9a79a', 0],
        [0.88, col, 0.003]
      ])
        b.add(
          new THREE.ShapeGeometry(
            new THREE.Shape(
              V2(
                ...Array.from({ length: 13 }, (_, i) => {
                  const t = (i / 13) * TAU,
                    e = q * (0.84 + 0.13 * sin(i * 2.9 + k) + 0.08 * sin(i * 1.3 + k * 3));
                  return [cos(t) * w * 0.55 * e, sin(t) * h * 0.55 * e];
                })
              )
            )
          ),
          c,
          [0, 0, z]
        );
    })
  );
const vending = (c, dark, rows, k) => b =>
  on(b, [0, -0.03, 0], [-0.025, 0, k ? -0.035 : 0.03], () => machine(b, c, dark, rows, k));
const machine = (b, c, dark, rows, k) => {
  const X = 0.55,
    H = 2.02,
    Z = 0.42,
    wx = -0.13,
    GOODS = ['#a8654e', '#c9a25c', '#5f8280', '#cfc4a6', '#75648a', '#7a8a5a', '#b87484'];
  P(b, () => {
    b.box(X * 2, H, Z * 2 - 0.12, dark, 0, H / 2 + 0.05, -0.06);
    // the door: a frame round the glass, and the dark gap behind it
    b.box(X * 2 - 0.05, H - 0.08, 0.06, '#2b2527', 0, H / 2 + 0.05, Z - 0.13);
    b.box(X * 2 + 0.03, 0.05, Z * 2 - 0.08, c, 0, H + 0.06, -0.05);
    b.box(0.1, H - 0.03, 0.14, c, -X + 0.05, H / 2 + 0.05, Z - 0.05);
    b.box(0.3, H - 0.03, 0.14, c, X - 0.15, H / 2 + 0.05, Z - 0.05);
    b.box(X * 2, 0.16, 0.14, c, 0, H - 0.045, Z - 0.05);
    b.box(X * 2, k ? 0.56 : 0.78, 0.14, c, 0, k ? 0.34 : 0.45, Z - 0.05);
  });
  const y0 = k ? 0.64 : 0.86,
    y1 = H - 0.14,
    dy = (y1 - y0) / rows;
  made(b, MT.PLAIN, () =>
    b.box(0.72, y1 - y0, 0.02, '#a9beb6', wx + 0.02, (y0 + y1) / 2, Z - 0.1, [0, 0, 0], { glow: 0.35 })
  );
  M(b, () => {
    for (let i = 0; i < rows; i++) b.box(0.72, 0.022, 0.12, '#8d9896', wx + 0.02, y0 + i * dy + 0.012, Z - 0.05);
    b.box(0.72, 0.03, 0.03, '#77807d', wx + 0.02, y1, Z + 0.01);
  });
  thrift(() =>
    made(b, MT.PLAIN, () => {
      for (let i = 0; i < rows; i++)
        for (let j = 0; j < 5; j++) {
          if ((i * 5 + j * 3 + k) % 7 === 3) continue;
          const x = wx - 0.26 + j * 0.14,
            y = y0 + i * dy + 0.025,
            q = GOODS[(i * 2 + (k ? j : floor(j / 2)) + k) % GOODS.length],
            h = dy * 0.66;
          if (k && i % 2)
            b.box(0.1, h * 0.8, 0.045, q, x, y + h * 0.4, Z - 0.05, [-0.12, rr(b, -0.25, 0.25), rr(b, -0.1, 0.1)], {
              glow: 0.16
            });
          else {
            const t = (i * 3 + j) % 8 === 5 ? 0.35 : 0;
            b.cyl(0.046, 0.046, h * 0.9, q, x, y + h / 2, Z - 0.05, [0, 0, t], { seg: 9, glow: 0.1 });
            if (!b.far) b.cyl(0.036, 0.036, h, '#a9b0ac', x, y + h / 2, Z - 0.05, [0, 0, t], { seg: 9 });
          }
        }
      // the crack in the glass, as a few thin bright lines
      for (const [x, y, l, a] of [
        [0.1, 0.72, 0.34, 0.9],
        [0.2, 0.62, 0.2, -0.4],
        [0.12, 0.6, 0.22, 2.2]
      ])
        b.box(l, 0.007, 0.004, '#f3f7f0', wx + x, y0 + (y1 - y0) * y, Z + 0.016, [0, 0, a]);
    })
  );
  // where you pay, and where it falls out
  M(b, () => {
    b.box(0.18, 0.26, 0.03, '#3a3634', X - 0.14, 1.28, Z + 0.025);
    for (let i = 0; i < 6; i++)
      b.box(
        0.036,
        0.036,
        0.02,
        i === 4 ? '#c8553a' : '#c9cfc8',
        X - 0.185 + (i % 2) * 0.09,
        1.36 - floor(i / 2) * 0.075,
        Z + 0.045
      );
    b.box(0.1, 0.1, 0.03, '#8d9896', X - 0.14, 1.0, Z + 0.025);
    b.box(0.015, 0.06, 0.02, '#1d1a22', X - 0.14, 1.0, Z + 0.045);
    b.box(0.62, 0.18, 0.03, '#1d1a22', wx + 0.02, 0.27, Z + 0.015);
    b.box(0.58, 0.09, 0.02, '#57514d', wx + 0.02, 0.31, Z + 0.035, [-0.35, 0, 0]);
    for (const s of [-1, 1]) for (const q of [-1, 1]) b.box(0.12, 0.09, 0.12, IRON, s * 0.42, 0.03, q * 0.28);
  });
  if (!k) {
    made(b, MT.PLAIN, () => {
      b.box(0.34, 0.26, 0.016, '#e9dfc4', wx + 0.02, 0.62, Z + 0.03, [0, 0, -0.02], { vary: 0.02 });
      thrift(() => {
        // somebody drew a face on the price list
        for (const s of [-1, 1]) b.box(0.03, 0.05, 0.01, '#7a5a9a', wx + 0.02 + s * 0.07, 0.66, Z + 0.042);
        for (const [x, y, a] of [
          [-0.07, 0.575, -0.5],
          [0.0, 0.555, 0],
          [0.07, 0.575, 0.5]
        ])
          b.box(0.08, 0.018, 0.01, '#7a5a9a', wx + 0.02 + x, y, Z + 0.042, [0, 0, a]);
      });
    });
  }
  // bare tin, rust from below, and the sun took the top
  for (const [p, a, w, h, q, r] of [
    [[X + 0.004, 1.62, 0.02], PI / 2, 0.34, 0.24, 1],
    [[X + 0.004, 0.86, -0.12], PI / 2, 0.26, 0.2, 4],
    [[-X - 0.004, 1.3, 0], -PI / 2, 0.3, 0.26, 2],
    [[X + 0.005, 0.2, 0], PI / 2, 0.62, 0.26, 3, 1],
    [[-X - 0.005, 0.2, 0.05], -PI / 2, 0.56, 0.3, 5, 1],
    [[-0.4, 0.17, Z + 0.022], 0, 0.24, 0.2, 6, 1],
    [[0.43, 0.3, Z + 0.022], 0, 0.2, 0.42, 2, 1],
    [[0.42, 1.72, Z + 0.022], 0, 0.14, 0.18, 3]
  ])
    scrape(b, p, a, w, h, q, r ? '#8a4f30' : undefined);
  // two stickers, a strip of tape, and the light slipping over the glass
  made(b, MT.PLAIN, () => {
    b.box(0.13, 0.13, 0.008, '#e0b23c', X - 0.15, 0.72, Z + 0.024, [0, 0, 0.3]);
    b.box(0.15, 0.09, 0.008, k ? '#d9708a' : '#4f8a8a', X - 0.14, 1.56, Z + 0.024, [0, 0, -0.15]);
    b.box(0.34, 0.04, 0.006, '#d8cfae', wx + 0.08, y1 - 0.1, Z + 0.018, [0, 0, -0.5]);
  });
  C(b, () =>
    b.tube(
      [
        [-0.2, 0.05, -Z + 0.1],
        [-0.5, 0.06, -Z - 0.2],
        [-0.8, 0.04, -0.3],
        [-0.95, 0.05, 0.1]
      ],
      0.02,
      0.02,
      '#2b2527',
      { per: 2 }
    )
  );
  thrift(() => moss(b, -0.25, H + 0.06, -0.15, 0.26, 0.2, 0.16));
  ivy(b, (k ? -1 : 1) * (X + 0.03), H + 0.04, -0.12, 0.5, k ? 1.3 : 0.8, 'z', { out: k ? -1 : 1 });
  if (k) ivy(b, 0.3, H + 0.06, Z + 0.03, 0.4, 0.4);
  tuftOf(b, -0.5, 0, 0.45, 12, 0.3);
  tuftOf(b, 0.5, 0, 0.3, 10, 0.24);
  b.solid(X * 2, H + 0.06, Z * 2, 0, -1);
};
export const CARTS = {
  van: b => thrift(() => iceCreamVan(b)),
  'jest-covered-wagon': coveredWagon,
  'jest-wagon': wagon,
  'jest-kettle-cart': kettleCart,
  'jest-water-trailer': waterTrailer,
  'jest-cage': cage,
  'jest-organ': organ,
  'jest-jar-trolley': jarTrolley,
  'jest-vending-red': vending('#b9686a', '#8f4a4f', 3, 0),
  'jest-vending-teal': vending('#6b9a96', '#4d7c7b', 5, 1)
};
