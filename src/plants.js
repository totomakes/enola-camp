// Trees, water plants, rocks and logs, shaped after their paintings.
import { sculpt, cap, chain } from './sculpt.js';
import { Ring, Tin, Tip } from './look.js';
import * as THREE from 'three';
import { TILE, MT } from './look.js';
import {
  onto,
  lie,
  TAU,
  V,
  MOSS,
  MOSS2,
  IVY2,
  INK,
  pick,
  rr,
  on,
  ink,
  raw,
  plate,
  blot,
  crack,
  dice,
  stone,
  made,
  drips,
  tuftOf,
  moss,
  leafCloud,
  frondFern,
  flower5,
  stumpSeat,
  cloth,
  vineOn,
  fuzz,
  mark
} from './kit.js';
const R90 = Math.PI / 2,
  BK = '#5b463d',
  BK2 = '#77655c';
// a limb that bends through points, tapering
export const limb = (b, pts, r0, r1, col, seg = 6) => {
  if (b.mt === undefined) return made(b, MT.BARK, () => limb(b, pts, r0, r1, col, seg));
  const at = b.R() * 9;
  b.seam = [at, at, at];
  b.tube(pts, r0, r1, col);
  b.seam = null;
};
const curve = (a, c, bend, n = 4) =>
  Array.from({ length: n + 1 }, (_, i) => {
    const t = i / n,
      k = Math.sin(t * Math.PI);
    return a.map((v, j) => v + (c[j] - v) * t + bend[j] * k);
  });
const flare = (b, r, h, n, col, out = 1.9, per) => {
  if (b.mt === undefined) return made(b, MT.BARK, () => flare(b, r, h, n, col, out, per));
  for (let i = 0; i < n; i++) {
    const a = (i / n) * TAU + b.R() * 0.3;
    const c = Math.cos(a),
      t = Math.sin(a),
      at = (q, y) => [c * r * q, y, t * r * q];
    b.tube(
      [at(0.45, h * 1.15), at(0.8, h * 0.5), at(1 + (out - 1) * 0.45, h * 0.14), at(out * 1.12, -0.2)],
      r * 0.44,
      r * 0.13,
      col,
      { per }
    );
  }
};
const bark = (b, r, h, n = 5) =>
  0 &&
  ink(b, 0, () => {
    for (let i = 0; i < n; i++) {
      const a = b.R() * TAU,
        y = rr(b, 0.1, 0.6) * h,
        l = h * rr(b, 0.12, 0.3);
      b.beam(
        [Math.cos(a) * r, y, Math.sin(a) * r],
        [Math.cos(a) * r * 0.97, y + l, Math.sin(a) * r * 0.97],
        0.02,
        '#2b2220',
        { seg: 3 }
      );
    }
  });
// clump of leaves: a dark heart, then leafy sprigs laid like shingles from the crown down
export const clump = (b, x, y, z, r, c, dk, o = {}) => {
  const f = o.flat ?? 0.8,
    tone = (a, k) => h => a + k * Math.min(1, Math.max(0, ((h - y) / f + r) / (2 * r))),
    few = b.far ? 0.27 : r < 0.85 ? 1.1 : 0.8,
    g0 = b.p.length / 3,
    tile = o.tile ?? TILE.sprig,
    hue = '#' + new THREE.Color(dk).lerp(new THREE.Color(c), 0.45).getHexString();
  b.shade = tone(0.2, 0.2);
  for (let i = 0, M = b.far ? 5 : 8; i < M; i++) {
    const t = (i / M) * Math.PI * 2,
      u = ((i % 3) - 1) * 0.8,
      D = [Math.cos(t) * Math.cos(u), Math.sin(u), Math.sin(t) * Math.cos(u)],
      q = r * 0.85;
    b.strip(
      tile,
      [
        [x - D[0] * q * 0.7, y - D[1] * q * f * 0.7, z - D[2] * q * 0.7],
        [x, y, z],
        [x + D[0] * q * 0.7, y + D[1] * q * f * 0.7, z + D[2] * q * 0.7]
      ],
      [-Math.sin(t), 0.3, Math.cos(t)],
      r * 0.9,
      hue,
      p => [p[0] - x, p[1] - y + 0.3, p[2] - z],
      { sway: 0.25, vary: 0.1, stiff: 1 }
    );
  }
  const N = Math.round((13 + r * 15) * few * (o.dense ?? 1)),
    size = Math.min(1.25, 0.34 + r * 0.5) * (b.far ? 1.62 : 1) * (o.big ?? 1);
  b.shade = tone(0.5, 0.66);
  for (let i = 0; i < N; i++) {
    const v = 1 - (1.9 * (i + 0.5)) / N,
      a = i * 2.39996 + b.R() * 0.5,
      q = Math.sqrt(1 - v * v),
      d = [Math.cos(a) * q, v, Math.sin(a) * q],
      D = V(
        d[0] * (0.7 + 0.5 * Math.max(0, v)) + (b.R() - 0.5) * 0.5,
        d[1] * 0.45 - 0.32 * q + (b.R() - 0.5) * 0.3,
        d[2] * (0.7 + 0.5 * Math.max(0, v)) + (b.R() - 0.5) * 0.5
      ).normalize(),
      l = size * rr(b, 0.8, 1.25),
      S = V(d[0] + (b.R() - 0.5) * 0.8, d[1] + (b.R() - 0.5) * 0.8, d[2] + (b.R() - 0.5) * 0.8)
        .cross(D)
        .normalize(),
      k = r * (b.far ? 0.52 : 0.4),
      P = [x + d[0] * k, y + d[1] * k * f, z + d[2] * k],
      e = l * 0.95;
    b.strip(
      tile,
      [
        P,
        [P[0] + D.x * e * 0.55 + d[0] * 0.06, P[1] + D.y * e * 0.55 + 0.09 * l, P[2] + D.z * e * 0.55 + d[2] * 0.06],
        [P[0] + D.x * e, P[1] + D.y * e - 0.06 * l, P[2] + D.z * e]
      ],
      S.toArray(),
      l * 0.82,
      i % 4 === 3 ? dk : c,
      p => [p[0] - x, (p[1] - y) / f + r * 0.55, p[2] - z],
      { sway: 0.25, vary: 0.14, stiff: r > 0.85 }
    );
  }
  b.shade = null;
  (b.groups = b.groups || []).push([g0, b.p.length / 3, x, y, z, r * 1.2]);
};
// ragged curtain of moss hanging under a line
const curtain = (b, a, c, len, n, col = '#8d8a68') => {
  n = Math.ceil(n * (b.far ? 0.5 : 0.8));
  const G = new THREE.Color(col).lerp(new THREE.Color('#77854f'), 0.35),
    path = Array.isArray(a[0])
      ? new THREE.CatmullRomCurve3(
          a.map(p => V(...p)),
          false,
          'centripetal'
        )
      : null,
    A = path ? path.getPoint(c) : V(...a),
    C = path ? path.getPoint(1) : V(...c),
    L = Math.max(0.5, A.distanceTo(C)),
    dir = C.clone().sub(A).normalize(),
    wide = V(-dir.z, 0, dir.x).normalize();
  for (let i = 0; i < n; i++) {
    const t = (i + b.R()) / n,
      P = path ? path.getPoint(c + (1 - c) * t) : A.clone().lerp(C, t),
      l = len * rr(b, 0.35, 1.2) * (0.55 + 0.45 * Math.sin(t * 3)),
      w = Math.min(1.1, (L / n) * 1.7 + 0.3),
      s = dir
        .clone()
        .setY(0)
        .normalize()
        .applyAxisAngle(V(0, 1, 0), (b.R() - 0.5) * 1.5),
      sd = i % 2 ? 1 : -1,
      r = path ? 0.17 * (1.4 - t) : 0.05,
      q = (x, y) => [P.x + wide.x * x * sd, P.y + y, P.z + wide.z * x * sd],
      k = (b.R() - 0.5) * 0.3;
    // over the branch and down the other side, so it has something to hang from
    b.strip(
      TILE.strand,
      [q(-r, -r * 0.5), q(0, r + 0.04), q(r + 0.05, -r * 0.4), q(r + 0.08 + k * 0.4, -l * 0.5), q(r + 0.02 + k, -l)],
      s.toArray(),
      u => w * (1 - 0.35 * u),
      '#' + G.getHexString(),
      [wide.x * sd, 0.35, wide.z * sd],
      { sway: 0.25, vary: 0.3, v0: 1, v1: 0 }
    );
  }
};

// a tree of drooping needle branches round a trunk
const conifer =
  (h, w, bare, tiers, each, c1, c2, o = {}) =>
  b => {
    made(b, MT.BARK, () => b.cyl(0.05, o.trunk ?? 0.32, h * 0.97, BK, 0, h * 0.46, 0, [0, 0, 0], { seg: 8 }));
    b.post(0.45, h * 0.5);
    flare(b, o.trunk ?? 0.32, 0.5, 5, BK, 2.1, 1);
    const rows = Math.round(tiers * (b.far ? 0.62 : b.constructor.lite ? 1 : 1.6)); // close set, so the pole does not show between them
    const per = Math.round(each * (b.far ? 0.6 : 1));
    for (let i = 0; i < rows; i++) {
      const t = i / (rows - 1),
        y = h * (bare + (0.97 - bare) * Math.pow(t, 0.92)),
        r = (w * Math.pow(1 - t, 0.86) + 0.28) * (i ? 1 : 0.8),
        g0 = b.p.length / 3,
        n = Math.max(4, Math.round(per * (1 - t * 0.45)));
      for (let k = 0; k < n; k++) {
        const a = ((k + (i % 2) * 0.5 + (b.R() - 0.5) * 0.45) / n) * TAU,
          l = r * rr(b, 0.78, 1.18),
          c = Math.cos(a),
          s = Math.sin(a),
          lift = 0.1 + t * 0.5,
          dr = (o.droop ?? 0.42) * (1 - t * 0.6),
          at = q => [c * l * q, y + l * (lift * q - dr * q * q), s * l * q],
          kk = 0.72 + 0.3 * t;
        b.shade = () => kk * (k % 3 ? 1 : 0.8);
        const roll = (k % 2 ? 1 : -1) * (0.38 + b.R() * 0.45); // branches hang a little to one side, so they show from every height
        b.strip(
          TILE.fir,
          b.far ? [at(0), at(1)] : [at(0), at(0.5), at(1)],
          [-s, roll, c],
          q => l * (b.far ? 1.02 : 0.72) * (1 - 0.14 * q),
          (k + i) % 3 ? c1 : c2,
          p => [p[0], r * 0.9, p[2]],
          { sway: 0.1 + t * 0.2, vary: 0.14 }
        );
      }
      (b.groups = b.groups || []).push([g0, b.p.length / 3, 0, y, 0, r]);
    }
    b.shade = null;
    for (let k = 0; k < 3; k++) {
      const a = (k / 3) * Math.PI;
      b.strip(
        TILE.fir,
        [
          [0, h * 0.9, 0],
          [0, h * 1.06, 0]
        ],
        [Math.cos(a), 0, Math.sin(a)],
        0.5,
        c1,
        [Math.cos(a), 1, 0],
        { sway: 0.3 }
      );
    }
  };
const pine = (h, w, tiers, bare, c1, c2) =>
  conifer(h, w * 1.12, bare, Math.round(tiers * 1.7), 9, c1, c2, { droop: 0.5 });
const spruce = (h, w, tiers, per, c1, c2) =>
  conifer(h, w * 1.05, 0.14, Math.round(tiers * 1.7), per + 2, c1, c2, { trunk: h * 0.025, droop: 0.36 });
const oak = (h, c1, c2, dk) => b => {
  const T = '#7d6d63',
    w = h * 0.33;
  flare(b, 0.5, 0.9, 6, T, 2);
  limb(
    b,
    [
      [0, -0.2, 0],
      [0.05, h * 0.2, 0],
      [0, h * 0.38, 0.05]
    ],
    0.55,
    0.42,
    T,
    8
  );
  b.post(0.65, h * 0.5);
  bark(b, 0.5, h * 0.4, 7);
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * TAU + 0.4;
    limb(
      b,
      curve(
        [0, h * 0.34, 0],
        [Math.cos(a) * w * 0.8, h * (0.58 + (i % 2) * 0.1), Math.sin(a) * w * 0.8],
        [0, 0.25, 0],
        3
      ),
      0.24,
      0.1,
      T,
      6
    );
  }
  for (let i = 0; i < 13; i++) {
    const L = i < 7 ? 0 : i < 12 ? 1 : 2,
      a = i * 2.4 + L,
      r = [w * 1.0, w * 0.62, 0][L],
      y = h * [0.54, 0.76, 0.88][L] + (i % 2) * 0.4;
    clump(b, Math.cos(a) * r, y, Math.sin(a) * r, w * [0.5, 0.56, 0.6][L] * rr(b, 0.9, 1.12), i % 3 ? c1 : c2, dk, {
      n: 13
    });
  }
};
const birch = b => {
  const W = '#dedad0',
    h = 8.2,
    from = b.p.length;
  limb(
    b,
    [
      [0, -0.3, 0],
      [0.08, 2.4, 0],
      [-0.05, 4.6, 0.05],
      [0.05, 6.8, 0]
    ],
    0.23,
    0.09,
    W,
    7
  );
  // the marks lie on the white bark, turned outward
  const bole = b.p.slice(from).map((_, i, a) => a[i - (i % 9) + [0, 1, 2, 6, 7, 8, 3, 4, 5][i % 9]]);
  b.post(0.35, 6);
  flare(b, 0.2, 0.35, 4, '#3a3230', 2);
  const br = [];
  for (let i = 0; i < 5; i++) {
    const a = i * 2.3,
      e = [Math.cos(a) * 1.5, 5 + i * 0.55, Math.sin(a) * 1.5];
    limb(b, curve([0, 3.4 + i * 0.55, 0], e, [0, 0.2, 0], 2), 0.09, 0.04, W, 5);
    br.push(e);
  }
  b.skin = bole;
  ink(b, 0, () => {
    for (let i = 0, n = b.far || b.constructor.lite ? 8 : 18; i < n; i++) {
      const a = b.R() * TAU,
        y = 0.2 + b.R() ** 1.4 * 5.5,
        r = (0.23 - y * 0.02) * rr(b, 0.3, 0.62);
      made(b, MT.PLAIN, () =>
        on(b, [0, 0, 0], [0, a, 0], () => blot(b, 0, y, r, r * rr(b, 0.2, 0.42), '#2f2927', 0.012, { sides: 8 }))
      );
    }
  });
  b.skin = undefined;
  for (const [x, y, z, r] of [
    ...br.map(e => [e[0], e[1] + 0.1, e[2], 0.98]),
    [0, 7.7, 0, 1.1],
    [0.7, 6.9, -0.6, 0.95],
    [-0.8, 6.6, 0.5, 0.95]
  ]) {
    clump(b, x, y, z, r, pick(b, ['#64938f', '#548580']), '#3d6b6c', { n: 14, leaf: 0.42 });
    curtain(b, [x - r * 0.7, y - r * 0.4, z], [x + r * 0.7, y - r * 0.4, z + r * 0.4], 1.0, 8, '#4d7d7b');
  }
};
const deadPine = b => {
  const h = 7.2;
  limb(
    b,
    [
      [0, -0.3, 0],
      [0.08, 2.4, 0],
      [-0.04, 5, 0],
      [0.03, h, 0]
    ],
    0.36,
    0.03,
    BK2,
    7
  );
  b.post(0.45, h);
  flare(b, 0.34, 0.6, 6, BK2, 2.4);
  bark(b, 0.32, 5, 7);
  for (let i = 0; i < 13; i++) {
    const a = i * 2.4,
      y = 1.7 + i * 0.38,
      l = (2 - i * 0.11) * rr(b, 0.75, 1.2),
      c = Math.cos(a),
      s = Math.sin(a),
      P = [
        [0, y, 0],
        [c * l * 0.45, y + (i % 3 ? 0.05 : -0.15), s * l * 0.45],
        [c * l * 0.8, y + 0.12, s * l * 0.8],
        [c * l * 1.05, y + (i % 2 ? 0.42 : -0.12), s * l * 1.05]
      ];
    ink(b, 0.7, () => {
      limb(b, P, 0.095, 0.02, BK2, 5);
      for (const k of [1, 2])
        b.beam(P[k], [P[k][0] + c * 0.3 - s * 0.32, P[k][1] + 0.3, P[k][2] + s * 0.3 + c * 0.32], 0.035, BK2, {
          r2: 0.01,
          seg: 4
        });
    });
  }
};
const deadCurl = b => {
  const T = '#7a6a60',
    P = [
      [-0.1, -0.3, 0],
      [0.32, 0.7, 0.05],
      [0.3, 1.5, 0],
      [-0.25, 2.3, 0.1],
      [-0.2, 3.1, 0]
    ];
  const off = onto(b, () => limb(b, P, 0.5, 0.27, T, 8));
  // a branch is wound the other way round than a wall
  b.skin = b.skin.map((_, i, a) => a[i - (i % 9) + [0, 1, 2, 6, 7, 8, 3, 4, 5][i % 9]]);
  // an owl's hole, with a lip of bark round it
  on(b, [0.27, 1.62, 0], [0, 0.5, 0], () =>
    on(b, [0, 0, 0.3], 0, () => {
      const h = lie(b, 0, 0);
      made(b, MT.PLAIN, () => blot(b, 0, 0, 0.13, 0.25, '#1b1412', 0.012, { neat: 1 }));
      made(b, MT.BARK, () =>
        b.tube(
          Array.from({ length: 9 }, (_, i) => {
            const t = (i / 8) * TAU;
            const k = 1 + 0.15 * Math.sin(t * 2 + 0.8) + 0.1 * Math.sin(t * 3),
              x = Math.sin(t) * 0.115 * k,
              y = Math.cos(t) * 0.235 * k;
            return [x, y, (h(x, y) ?? 0.05) + 0.005];
          }),
          0.05,
          0.026,
          '#84736a',
          { per: b.far || b.constructor.lite ? 1 : 2 }
        )
      );
    })
  );
  off();
  b.post(0.5, 3);
  // roots that grip the ground, growing out of the trunk where it leans
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * TAU + 0.2,
      c = Math.cos(a),
      s = Math.sin(a),
      l = rr(b, 0.95, 1.35);
    limb(
      b,
      [
        [0.24 + c * 0.24, 0.72, 0.04 + s * 0.24],
        [0.08 + c * 0.46, 0.3, s * 0.46],
        [0.02 + c * 0.75 - s * 0.1, 0.07, s * 0.75 + c * 0.1],
        [c * l + s * 0.12, -0.12, s * l - c * 0.12]
      ],
      0.16,
      0.05,
      T,
      6
    );
  }
  const B = (a, l, up, y0, r = 0.2) => {
    const c = Math.cos(a),
      s = Math.sin(a),
      p = [
        [-0.2, y0, 0],
        [c * l * 0.4 - 0.2, y0 + up * 0.2, s * l * 0.4],
        [c * l * 0.65 - 0.2, y0 + up * 0.65, s * l * 0.65],
        [c * l * 0.95 - 0.2, y0 + up * 0.75, s * l * 0.95],
        [c * l * 1.1 - 0.2, y0 + up, s * l * 1.1],
        [c * l * 0.98 - 0.2 - s * 0.12, y0 + up + 0.24, s * l * 0.98 + c * 0.12]
      ];
    ink(b, 0.8, () => {
      limb(b, p, r, 0.035, T, 6);
      // every twig bends round on itself, like the trunk
      const twig = (q, d, r, per) =>
        b.tube(
          [
            [0, 0, 0],
            [0.3, 0.16, 0.5],
            [0.42, 0.55, 0.85],
            [0.16, 0.86, 0.95]
          ].map(([o, y, t]) => [q[0] + (c * o - s * t) * d, q[1] + y * Math.abs(d), q[2] + (s * o + c * t) * d]),
          r,
          0.012,
          T,
          { per }
        );
      twig(p[2], 0.75, 0.068, 2);
      twig(p[3], -0.5, 0.05, 1);
    });
  };
  B(0.1, 1.9, 1.5, 3);
  B(2.4, 1.7, 2.1, 3);
  B(4.2, 1.5, 1.7, 2.9);
  B(3.3, 1.9, 0.5, 2.4, 0.14);
  B(5.6, 1.3, 2.4, 3.05, 0.16);
};
const snag = b => {
  const T = '#a29aa3',
    h = 11;
  limb(
    b,
    [
      [0, -0.4, 0],
      [0.05, 3, 0],
      [-0.05, 7, 0],
      [0.02, 9.6, 0]
    ],
    0.95,
    0.55,
    T,
    9
  );
  b.mt = MT.BARK;
  for (const [x, z, y] of [
    [0.3, 0.1, 11.4],
    [-0.25, 0.2, 10.8],
    [0, -0.3, 12],
    [-0.3, -0.2, 10.3]
  ])
    b.tube(
      [
        [x * 1.1, 8.9, z * 1.1],
        [x * 1.5 + z * 0.3, 8.9 + (y - 8.9) * 0.6, z * 1.5 - x * 0.3],
        [x * 1.1 - z * 0.5, y, z * 1.1 + x * 0.5]
      ],
      0.3,
      0.02,
      T,
      { per: 2 }
    );
  b.post(0.9, h);
  flare(b, 0.9, 1.4, 7, T, 1.6);
  ink(b, 0, () => {});
  for (const [a, y, q] of [
    [1.1, 6.6, 0.2],
    [0.1, 4.9, 0.16],
    [2.6, 3.4, 0.15]
  ]) {
    const r = 0.95 - y * 0.042;
    on(b, [Math.cos(a) * r, y, Math.sin(a) * r], [0, R90 - a, 0], () => {
      b.add(new Ring(q * 1.15, q * 0.42), T, [0, 0, -0.02], [0, 0, 0], [1, 1.45, 0.8]);
      made(b, MT.PLAIN, () => b.blob(q, '#17120f', 0, 0, -0.03, [1, 1.4, 0.35], { rough: 0.05 }));
    });
  }
  for (const [a, y, l, u] of [
    [0.2, 5.2, 3.4, 1.4],
    [2.9, 5.8, 3.6, 1.5],
    [1.6, 8, 2.6, 2.4],
    [3.9, 8.6, 2.7, 2.6],
    [5.3, 8.2, 2.7, 2.7],
    [4.6, 5.4, 2.8, 1]
  ]) {
    const c = Math.cos(a),
      s = Math.sin(a),
      p = curve([c * 0.5, y, s * 0.5], [c * l, y + u, s * l], [0, -0.45, 0], 4);
    limb(b, p, 0.3, 0.05, T, 6);
    b.beam(p[2], [p[2][0] + c * 0.5 - s * 0.6, p[2][1] + 0.9, p[2][2] + s * 0.5 + c * 0.6], 0.1, T, { r2: 0.02 });
    curtain(b, p, 0.2, 2.6, 15);
  }
  b.mt = undefined;
};
const pad = (b, x, y, z, r, c, dk) => {
  clump(b, x, y, z, r, c, dk, { flat: 0.42, tile: TILE.feather, dense: 1.15 });
};
const cypress = (c1, c2, dk, T) => b => {
  const h = 15;
  limb(
    b,
    [
      [0, -0.4, 0],
      [0.05, 5, 0],
      [-0.05, 9, 0.05],
      [0, 12.4, 0]
    ],
    0.62,
    0.34,
    T,
    9
  );
  b.post(0.95, h * 0.75);
  for (let i = 0; i < 9; i++) {
    const a = (i / 9) * TAU;
    limb(
      b,
      [
        [Math.cos(a) * 0.3, 6.2 + b.R() * 1.4, Math.sin(a) * 0.3],
        [Math.cos(a) * 0.4, 4, Math.sin(a) * 0.4],
        [Math.cos(a) * 0.62, 1.8, Math.sin(a) * 0.62],
        [Math.cos(a) * 1.25, -0.5, Math.sin(a) * 1.25]
      ],
      0.06,
      0.36,
      T,
      6
    );
  }
  b.tube(
    [
      [0, -0.5, 0],
      [0, 0.5, 0],
      [0, 2.2, 0],
      [0, 4.6, 0]
    ],
    1.05,
    0.42,
    T,
    { vary: 0.02 }
  );
  bark(b, 0.55, 11, 9);
  for (const [a, y, l, u, r] of [
    [0.3, 9.6, 3.0, 1.3, 1.5],
    [2.8, 9.9, 3.3, 1.1, 1.65],
    [1.5, 8.2, 2.7, 0.7, 1.1],
    [4.5, 9.0, 2.9, 1.2, 1.4],
    [5.6, 7.6, 2.6, 0.5, 1.0]
  ]) {
    const c = Math.cos(a),
      s = Math.sin(a),
      p = curve([0, y - 0.9, 0], [c * l, y + u, s * l], [0, -0.15, 0], 3);
    limb(b, p, 0.24, 0.1, T, 6);
    pad(b, p[3][0], p[3][1] + 0.35, p[3][2], r, c1, dk);
    curtain(b, p, 0.3, 2.8, 14);
  }
  for (const a of [3.6, 0.9])
    limb(
      b,
      [
        [0, 6.3, 0],
        [Math.cos(a) * 1.3, 6.8, Math.sin(a) * 1.3],
        [Math.cos(a) * 2, 7.4, Math.sin(a) * 2]
      ],
      0.13,
      0.03,
      T,
      5
    );
  curtain(b, [-0.4, 6.7, -0.2], [-1.6, 6.9, -0.8], 1.8, 7);
  for (const [x, z, y, r] of [
    [0, 0, 14.2, 2.0],
    [1.4, 0.7, 13.4, 1.5],
    [-1.4, 0.4, 13.5, 1.5],
    [0.2, -1.5, 13.3, 1.5]
  ]) {
    limb(
      b,
      [
        [0, 11.6, 0],
        [x * 0.8, y - 0.5, z * 0.8]
      ],
      0.22,
      0.1,
      T,
      5
    );
    clump(b, x, y, z, r, c2, dk, { flat: 0.55, tile: TILE.feather, dense: 1.1 });
  }
};
const cypressBig = (c1, c2, dk, T) => b => {
  const h = 12.5;
  b.post(1.5, h * 0.6);
  limb(
    b,
    [
      [0, -0.4, 0],
      [0, 2.4, 0],
      [0.05, 5, 0],
      [0, 7.4, 0]
    ],
    1.5,
    0.7,
    T,
    12
  );
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * TAU,
      k = 1 + (i % 2) * 0.2;
    limb(
      b,
      [
        [Math.cos(a) * 0.5, 7 + b.R() * 1.2, Math.sin(a) * 0.5],
        [Math.cos(a) * 0.72, 5.2, Math.sin(a) * 0.72],
        [Math.cos(a) * 1.0, 3.2, Math.sin(a) * 1.0],
        [Math.cos(a) * 1.5 * k, 1.1, Math.sin(a) * 1.5 * k],
        [Math.cos(a) * 2.3 * k, -0.5, Math.sin(a) * 2.3 * k]
      ],
      0.08,
      0.5,
      T,
      7
    );
  }
  b.tube(
    [
      [0, -0.6, 0],
      [0, 1.2, 0],
      [0, 3.4, 0],
      [0, 5.6, 0]
    ],
    1.95,
    0.66,
    T,
    { vary: 0.02 }
  );
  bark(b, 1.0, 7, 12);
  for (const [a, y, l, u, r] of [
    [0.1, 7.4, 4.4, 1.6, 1.7],
    [1.1, 7.8, 3.8, 2.6, 1.6],
    [2.2, 7.6, 4.0, 2.2, 1.6],
    [3.1, 7.0, 4.6, 1.5, 1.8],
    [4.1, 7.9, 3.9, 2.6, 1.6],
    [5.2, 7.5, 4.2, 2.0, 1.6],
    [2.7, 5.2, 4.0, 0.9, 1.25],
    [0.5, 5.0, 3.9, 0.7, 1.2],
    [4.8, 5.3, 3.7, 0.8, 1.15]
  ]) {
    const c = Math.cos(a),
      s = Math.sin(a),
      p = curve([c * 0.4, y - 0.8, s * 0.4], [c * l, y + u, s * l], [0, 0.3, 0], 4);
    limb(b, p, 0.4, 0.12, T, 6);
    pad(b, p[4][0], p[4][1] + 0.3, p[4][2], r, c1, dk);
    curtain(b, p, 0.4, 3, 17);
  }
  for (const [x, z, y, r] of [
    [0, 0, 11.6, 2.4],
    [1.9, 1.2, 10.8, 1.7],
    [-1.8, 1.0, 10.9, 1.7],
    [0.3, -2, 10.7, 1.7]
  ]) {
    limb(
      b,
      [
        [0, 7, 0],
        [x * 0.4, 9, z * 0.4],
        [x, y - 0.3, z]
      ],
      0.4,
      0.14,
      T,
      6
    );
    clump(b, x, y, z, r, c2, dk, { flat: 0.45, tile: TILE.feather, dense: 1.1 });
  }
};
const cypressSapling = b => {
  const T = '#8a8450',
    h = 5.8;
  limb(
    b,
    [
      [0, -0.3, 0],
      [0.05, 2.5, 0],
      [0, h, 0]
    ],
    0.24,
    0.06,
    T,
    7
  );
  b.post(0.3, 3);
  flare(b, 0.2, 0.5, 5, T, 1.7);
  for (const [a, y, l, r] of [
    [0, 2.1, 1.1, 0.62],
    [2.1, 2.3, 1.15, 0.66],
    [4.2, 2.2, 1.1, 0.62],
    [1, 3.3, 1.05, 0.62],
    [3.1, 3.4, 1.05, 0.64],
    [5.2, 3.35, 1, 0.6],
    [0.4, 4.4, 0.55, 0.5],
    [2.6, 4.5, 0.55, 0.5],
    [4.7, 4.4, 0.55, 0.5]
  ]) {
    const p = [Math.cos(a) * l, y + 0.45, Math.sin(a) * l];
    b.beam([0, y, 0], p, 0.07, T, { r2: 0.03 });
    clump(b, ...p, r, pick(b, ['#8b9a4c', '#9aa656']), '#5f7038', { flat: 0.6, tile: TILE.feather, dense: 0.7 });
    if (y < 3)
      curtain(b, [p[0] * 0.5, p[1] - 0.2, p[2] * 0.5], [p[0] * 1.3, p[1] - 0.2, p[2] * 1.3], 0.9, 6, '#a3935f');
  }
  clump(b, 0, 5.5, 0, 0.5, '#9aa656', '#5f7038', { flat: 1.3, tile: TILE.feather, dense: 0.8 });
};
const mangrove = b => {
  const T = '#7a4d47',
    h = 11.5;
  limb(
    b,
    [
      [0, 3.1, 0],
      [0.1, 4.6, 0],
      [0, 6.6, 0]
    ],
    0.42,
    0.32,
    T,
    8
  );
  b.post(1, h * 0.6);
  for (let i = 0; i < 15; i++) {
    const a = (i / 15) * TAU + b.R() * 0.2,
      r = rr(b, 1.9, 3.7),
      c = Math.cos(a),
      s = Math.sin(a),
      y = rr(b, 2.9, 4.4);
    limb(
      b,
      [
        [c * 0.15, y, s * 0.15],
        [c * r * 0.4, y - 0.9, s * r * 0.4],
        [c * r * 0.78, y - 2.4, s * r * 0.78],
        [c * r, -1.3, s * r]
      ],
      0.2,
      0.12,
      T,
      5
    );
    if (i % 3 === 0)
      limb(
        b,
        [
          [c * r * 0.4, y - 0.9, s * r * 0.4],
          [c * r * 0.7 - s * 0.5, 0.9, s * r * 0.7 + c * 0.5],
          [c * r * 0.72 - s * 0.6, -1.3, s * r * 0.72 + c * 0.6]
        ],
        0.12,
        0.09,
        T,
        5
      );
  }
  for (let i = 0; i < 7; i++) {
    const a = i * 2.4;
    limb(
      b,
      curve([0, 6.1, 0], [Math.cos(a) * 2.3, 8.1 + (i % 3) * 0.5, Math.sin(a) * 2.3], [0, 0.2, 0], 3),
      0.2,
      0.07,
      T,
      5
    );
  }
  for (let i = 0; i < 12; i++) {
    const L = i < 7 ? 0 : i < 11 ? 1 : 2,
      a = i * 2.4 + L,
      r = [2.7, 1.6, 0][L];
    clump(
      b,
      Math.cos(a) * r,
      [8.0, 9.5, 10.4][L] + (i % 2) * 0.4,
      Math.sin(a) * r,
      [1.35, 1.5, 1.6][L],
      i % 3 ? '#4b6f4c' : '#3f6045',
      '#2b4738',
      { flat: 0.68, n: 15 }
    );
  }
  curtain(b, [-2, 7.4, 1], [2.2, 7.4, -1], 1.8, 9, '#5d6a4c');
};
const willow = b => {
  const T = '#6d5146';
  limb(
    b,
    [
      [0, -0.4, 0],
      [-0.35, 1.5, 0],
      [-1.3, 3.4, 0.1],
      [-2.1, 5.3, 0.1],
      [-2.5, 6.8, 0]
    ],
    0.72,
    0.22,
    T,
    9
  );
  flare(b, 0.6, 0.8, 7, T, 2.2);
  b.post(0.7, 2.8);
  b.post(0.5, 5, -1.4);
  bark(b, 0.6, 2, 5);
  const tops = [
    [-2.6, 8.7, 0, 1.5],
    [-0.6, 8.0, 0.9, 1.35],
    [-4.3, 7.6, 0.7, 1.35],
    [-2.2, 8.2, -1.6, 1.35],
    [-3.0, 7.9, 1.9, 1.3],
    [0.3, 6.9, -0.6, 1.15],
    [-5.2, 6.4, -0.6, 1.1]
  ];
  tops.forEach(([x, y, z, r], i) => {
    limb(b, curve([-1.5 - (i % 3) * 0.4, 3.8 + (i % 3) * 0.9, 0.1], [x, y - 0.3, z], [0, 0.5, 0], 3), 0.22, 0.08, T, 5);
    clump(b, x, y, z, r, i % 2 ? '#a09a5e' : '#918b52', '#6d6b3e', { flat: 0.55, n: 12, w: 0.2 });
    const n = 9;
    for (let k = 0; k < n; k++) {
      const a = (k / n) * TAU,
        c = Math.cos(a),
        s = Math.sin(a),
        q = [x + c * r * 0.88, y - 0.1, z + s * r * 0.88];
      curtain(
        b,
        [q[0] - s * 0.3, q[1], q[2] + c * 0.3],
        [q[0] + s * 0.3, q[1], q[2] - c * 0.3],
        y * 0.55,
        6,
        k % 2 ? '#a39c60' : '#857f49'
      );
    }
  });
};

const shrub =
  (r, c1, c2, dk, o = {}) =>
  b => {
    if (o.stems)
      for (let i = 0; i < 7; i++) {
        const a = (i / 7) * TAU;
        b.beam(
          [Math.cos(a) * 0.15, 0, Math.sin(a) * 0.15],
          [Math.cos(a) * r * 0.6, r * 0.6, Math.sin(a) * r * 0.6],
          0.05,
          BK,
          { r2: 0.03 }
        );
      }
    for (let i = 0; i < 6; i++) {
      const a = (i / 5) * TAU,
        k = i < 5;
      clump(
        b,
        k ? Math.cos(a) * r * 0.48 : 0,
        r * (k ? 0.5 : 0.82) + (o.stems ? 0.12 : 0),
        k ? Math.sin(a) * r * 0.48 : 0,
        r * 0.58,
        i % 2 ? c1 : c2,
        dk,
        { flat: 0.85, n: o.n ?? 18, leaf: o.leaf ?? 0.42, w: o.w ?? 0.42 }
      );
    }
    if (o.fl)
      for (let i = 0; i < 12; i++) {
        const a = i * 2.4,
          t = rr(b, 0.15, 1.45),
          d = [Math.cos(a) * Math.sin(t), Math.cos(t), Math.sin(a) * Math.sin(t)];
        flower5(
          b,
          d[0] * r * 0.98,
          r * 0.5 + d[1] * r * 0.72,
          d[2] * r * 0.98,
          0.19,
          pick(b, ['#e56f9f', '#d95a8c', '#f08fb8']),
          d
        );
      }
  };
const padLeaf = (b, x, y, z, r, c, dk, a) => {
  const p = [],
    n = 32,
    cut = 0.42,
    u = [];
  for (let i = 0; i < n; i++) {
    const t = a + cut / 2 + ((TAU - cut) * i) / n,
      t2 = a + cut / 2 + ((TAU - cut) * (i + 1)) / n,
      R = r,
      k = 1;
    (i % 8 < 4 ? p : u).push(
      x,
      y,
      z,
      x + Math.cos(t2) * R,
      y + 0.025,
      z + Math.sin(t2) * R,
      x + Math.cos(t) * R,
      y + 0.025,
      z + Math.sin(t) * R
    );
  }
  raw(b, p, c, { vary: 0.05 });
  raw(b, u, c, { vary: 0.05 });
  ink(b, 0, () => {
    for (let i = 1; i < 7; i++) {
      const t = a + cut / 2 + ((TAU - cut) * i) / 7;
      b.beam(
        [x + Math.cos(t) * r * 0.12, y + 0.018, z + Math.sin(t) * r * 0.12],
        [x + Math.cos(t) * r * 0.8, y + 0.034, z + Math.sin(t) * r * 0.8],
        0.007,
        '#6c8a4c',
        { seg: 3 }
      );
    }
  });
  b.add(new Tin(r, r * 0.95, 0.035, n, 1, true, R90 - a - cut / 2 - (TAU - cut), TAU - cut), dk, [x, y + 0.005, z]);
};
const lotus = (b, x, y, z, r, c, c2, n = [8, 7, 5]) =>
  ink(b, 0.35, () => {
    mark(b, [x, y, z, r], [0, 1, 0], () =>
      n.forEach((m, L) => {
        for (let i = 0; i < m; i++) {
          const t = ((i + L * 0.5) / m) * TAU,
            k = [1, 0.8, 0.5][L] * r,
            up = [0.35, 0.8, 1.15][L] * r,
            C = Math.cos(t),
            S = Math.sin(t),
            P = (q, h) => [x + C * k * q, y + up * h, z + S * k * q];
          b.strip(
            TILE.petal,
            [P(0.02, 0), P(0.5, 0.22), P(0.86, 0.6), P(0.98, 1.05)],
            [-S, 0, C],
            r * 1.05,
            L ? c : c2,
            [C * 0.3, 1, S * 0.3],
            { vary: 0.05, glow: 0.05, sway: 0, pure: 1, cup: -0.2 }
          );
        }
      })
    );
    b.blob(r * 0.22, '#e9c24f', x, y + r * 0.55, z, [1, 0.8, 1], { d: 0, glow: 0.3 });
  });
const pads = (list, cols, dk) => b => {
  for (const [x, z, r, a, k = 0] of list) padLeaf(b, x, 0.05 + b.R() * 0.05, z, r, cols[k % cols.length], dk, a);
};
const G1 = ['#7d9f58', '#6d8f4f', '#8fab5f'],
  GD = '#3f5a35';
const blades =
  (n, h, cols, heads, o = {}) =>
  b => {
    tuftOf(b, 0, -0.15, 0, n, h, cols, { r: o.r ?? 0.5, w: o.w ?? 0.05, lean: o.lean ?? 0.4, sway: 0.7 });
    for (let i = 0; i < heads; i++) {
      const a = i * 2.4,
        r = rr(b, 0.1, 0.42),
        e = [Math.cos(a) * r * 1.9, h * rr(b, 0.95, 1.25), Math.sin(a) * r * 1.9];
      ink(b, 0.5, () => {
        b.beam([Math.cos(a) * r, -0.2, Math.sin(a) * r], e, 0.024, cols[1], { seg: 4, sway: 0.7 });
        const t = [(Math.sin(a) * r) / h, 0, -(Math.cos(a) * r) / h];
        made(b, MT.CLOTH, () =>
          // one soft brown velvet head, round at both ends
          b.add(
            new THREE.LatheGeometry(
              (b.far || b.constructor.lite
                ? [
                    [0.03, -0.24],
                    [0.085, -0.12],
                    [0.08, 0.13],
                    [0.02, 0.24]
                  ]
                : [
                    [0.02, -0.24],
                    [0.078, -0.18],
                    [0.084, 0.13],
                    [0.06, 0.21],
                    [0.015, 0.24]
                  ]
              ).map(q => new THREE.Vector2(...q)),
              b.far || b.constructor.lite ? 5 : 6
            ),
            '#8a5230',
            e,
            t,
            [1, 1, 1],
            0.75
          )
        );
        b.beam([e[0], e[1] + 0.2, e[2]], [e[0] + 0.02, e[1] + 0.48, e[2]], 0.012, cols[0], { seg: 3, sway: 0.8 });
      });
    }
  };
const spike = (b, x, y, z, h, cols, r = 0.16) => {
  const n = Math.round(h * 24);
  for (let i = 0; i < n; i++) {
    const t = i / n,
      a = i * 2.4,
      q = r * (1 - t * 0.7);
    flower5(
      b,
      x + Math.cos(a) * q,
      y + t * h,
      z + Math.sin(a) * q,
      0.15 * (1 - t * 0.45),
      cols[i % cols.length],
      [Math.cos(a), 0.35 + t, Math.sin(a)],
      { sway: 0.5 }
    );
  }
};
const flowersPink = b => {
  ink(b, 0.35, () => {
    for (let i = 0; i < 11; i++) {
      const a = (i / 11) * TAU,
        l = rr(b, 0.7, 1.1),
        c = Math.cos(a),
        s = Math.sin(a);
      cloth(
        b,
        (u, v) => [
          c * l * v * 0.8 - s * (u - 0.5) * 0.15 * Math.sin(v * 2.7 + 0.35),
          l * (1.1 * v - 0.95 * v * v) + 0.02,
          s * l * v * 0.8 + c * (u - 0.5) * 0.15 * Math.sin(v * 2.7 + 0.35)
        ],
        1,
        5,
        i % 3 ? '#5d6a4a' : '#6f7d50',
        { sway: 0.3, th: 0.01 }
      );
    }
  });
  for (const [x, z, h, l] of [
    [0, 0, 1.15, 0.75],
    [-0.42, 0.15, 0.8, 0.55],
    [0.42, -0.12, 0.95, 0.6],
    [0.1, 0.4, 0.6, 0.45],
    [-0.3, -0.35, 0.55, 0.32],
    [0.45, 0.32, 0.5, 0.3]
  ]) {
    b.beam([x * 0.3, 0, z * 0.3], [x, h, z], 0.035, '#55613f', { sway: 0.5 });
    b.beam([x, h, z], [x, h + l * 0.9, z], 0.08, '#d9829f', { r2: 0.03, sway: 0.5 });
    spike(b, x, h, z, l, ['#e88fae', '#dc7a9f', '#f2a9c2'], 0.11);
  }
};
const marshFlowers = b => {
  tuftOf(b, 0, 0, 0, 74, 1.5, ['#8f9a4c', '#6f7d3d', '#a5a95c'], { r: 0.4, w: 0.04, lean: 0.75 });
  for (let i = 0; i < 5; i++) {
    const a = i * 2.4,
      e = [Math.cos(a) * 0.5, 1.45 + b.R() * 0.5, Math.sin(a) * 0.5];
    b.beam([Math.cos(a) * 0.1, 0.2, Math.sin(a) * 0.1], e, 0.022, '#8f9a4c', { seg: 4, sway: 0.7 });
    ink(b, 0.35, () => {
      for (let k = 0; k < 5; k++) {
        const q = k * 2.4 + i,
          u = 0.5 + b.R() * 0.5;
        flower5(
          b,
          e[0] + Math.cos(q) * 0.13,
          e[1] + k * 0.06 - 0.2,
          e[2] + Math.sin(q) * 0.13,
          0.13,
          k % 3 ? '#f1ecc4' : '#e6dc92',
          [Math.cos(q), u, Math.sin(q)],
          { sway: 0.7 }
        );
      }
    });
  }
};
const hyacinthRaft = b => {
  for (let i = 0; i < 5; i++) {
    const z = -0.92 + i * 0.46;
    made(b, MT.BARK, () =>
      b.beam(
        [-1.25 + b.R() * 0.15, 0.1, z],
        [1.25 - b.R() * 0.15, 0.1, z + rr(b, -0.04, 0.04)],
        0.22,
        pick(b, ['#8d6c58', '#7a5c4a', '#9c7a63']),
        { seg: 8 }
      )
    );
    ink(b, 0, () => {
      for (const s of [-1, 1])
        for (const [r, c] of [
          [0.17, '#c2a182'],
          [0.09, '#94735a']
        ])
          b.cyl(r, r, 0.02, c, s * (1.27 + (0.2 - r) * 0.02), 0.1, z, [0, 0, R90], { seg: 8 });
    });
  }
  ink(b, 0.5, () => {
    for (const x of [-0.85, 0.85]) b.beam([x, 0.32, -1.1], [x, 0.32, 1.1], 0.05, '#b3966b', { seg: 5 });
  });
  for (const [x, z, h] of [
    [-0.55, 0.3, 0.75],
    [0.05, -0.45, 1.0],
    [0.6, 0.1, 0.8],
    [0.1, 0.55, 0.65],
    [-0.45, -0.5, 0.6]
  ]) {
    ink(b, 0.35, () =>
      leafCloud(
        b,
        9,
        0.55,
        '#5f7d45',
        i => {
          const a = (i / 9) * TAU + x;
          return [
            [x, 0.3, z],
            [Math.cos(a), 0.45 + (i % 3) * 0.25, Math.sin(a)]
          ];
        },
        { w: 0.4, sway: 0.25 }
      )
    );
    b.beam([x, 0.25, z], [x, h + 0.48, z], 0.07, '#a68cc0', { r2: 0.03, sway: 0.4 });
    spike(b, x, h - 0.1, z, 0.62, ['#b79ad0', '#c9b0de', '#a184c0'], 0.13);
  }
};
const lilyBig = b => {
  for (const [x, z, r, a, k] of [
    [0, -0.95, 0.72, 1, 1],
    [-1.0, -0.4, 0.68, 2, 1],
    [1.0, -0.45, 0.58, 0.4, 2],
    [-0.15, -0.05, 0.62, 3.4, 1],
    [-1.2, 0.55, 0.52, 1.4, 3],
    [1.25, 0.4, 0.56, 5, 1],
    [0.15, 0.85, 0.72, 2.4, 0],
    [1.0, 1.05, 0.5, 0.8, 3],
    [-0.55, 1.2, 0.45, 4, 0]
  ])
    padLeaf(b, x, 0.05 + b.R() * 0.07, z, r, ['#5f8a5a', '#4b8577', '#86944a', '#a59a55'][k], '#2f5247', a);
  lotus(b, -0.35, 0.16, -0.15, 0.36, '#ece2cf', '#d9c3b4');
  lotus(b, 0.8, 0.16, 0.55, 0.4, '#ece2cf', '#d9c3b4');
  lotus(b, 0.8, 0.1, -0.5, 0.26, '#ece2cf', '#ddd0a8', [6, 5, 3]);
  for (const [x, z, h] of [
    [-0.6, -0.9, 0.7],
    [0.75, -0.95, 0.8],
    [-1.0, 0.35, 0.5]
  ]) {
    b.beam([x, 0, z], [x, h, z], 0.025, '#6d8f4f', { seg: 4, sway: 0.2 });
    // a bud still shut: petals wound round each other, held by green sepals
    on(b, [x, h - 0.02, z], [0.12, x * 7, 0.08], () => {
      const N = b.far || b.constructor.lite ? 5 : 10,
        g = new THREE.LatheGeometry(
          [
            [0.02, 0],
            [0.085, 0.06],
            [0.1, 0.14],
            [0.07, 0.25],
            [0.004, 0.36]
          ].map(q => new THREE.Vector2(...q)),
          N
        ),
        a = g.attributes.position;
      for (let i = 0; i < a.count; i++) {
        const X = a.getX(i),
          Y = a.getY(i),
          Z = a.getZ(i),
          t = Math.atan2(Z, X),
          q = 1 + 0.13 * Math.sin(t * 3 + Y * 11);
        a.setXYZ(i, X * q, Y, Z * q);
      }
      made(b, MT.PLAIN, () => b.add(g, '#efe9c8', [0, 0, 0], [0, 0, 0], [1, 1, 1], 0.2, 0.1, 0.1));
      for (let i = 0; i < 4; i++) {
        const t = (i / 4) * TAU,
          C = Math.cos(t),
          S = Math.sin(t);
        b.strip(
          TILE.petal,
          [
            [C * 0.03, 0, S * 0.03],
            [C * 0.115, 0.08, S * 0.115],
            [C * 0.13, 0.19, S * 0.13]
          ],
          [-S, 0, C],
          0.13,
          '#8f9a4c',
          [C, 0.3, S],
          { sway: 0.2 }
        );
      }
    });
  }
};
const lilyDrift = b => {
    for (let i = 0; i < 27; i++) {
      const a = i * 2.4,
        r = 0.3 * Math.sqrt(i);
      padMini(
        b,
        Math.cos(a) * r * 1.05,
        0.04 + (i % 4) * 0.015,
        Math.sin(a) * r * 0.95,
        rr(b, 0.17, 0.3),
        pick(b, G1),
        b.R() * 6
      );
    }
  },
  padMini = (b, x, y, z, r, c, a) => {
    const p = [],
      n = 18;
    for (let i = 0; i < n; i++) {
      const t = a + 0.25 + (5.8 * i) / n,
        t2 = a + 0.25 + (5.8 * (i + 1)) / n;
      p.push(
        x,
        y,
        z,
        x + Math.cos(t2) * r,
        y + 0.015,
        z + Math.sin(t2) * r,
        x + Math.cos(t) * r,
        y + 0.015,
        z + Math.sin(t) * r
      );
    }
    raw(b, p, c, { vary: 0.07 });
  };
// broad heart-shaped leaves on tall stems
const elephantEar = b => {
  for (let i = 0; i < 9; i++) {
    const a = i * 2.4 + 0.3,
      inner = i > 6,
      l = inner ? 0.35 : rr(b, 0.65, 1.0),
      h = inner ? 2.3 : rr(b, 1.15, 2.0),
      c = Math.cos(a),
      s = Math.sin(a),
      sz = inner ? 0.75 : rr(b, 0.85, 1.2),
      top = [c * l, h, s * l];
    limb(b, [[c * 0.08, 0, s * 0.08], [c * l * 0.35, h * 0.65, s * l * 0.35], top], 0.06, 0.035, '#6d8a4a', 5);
    const L = sz * 1.35,
      rows = [];
    for (let q = 0; q <= 6; q++) {
      const t = q / 6,
        d = (t - 0.16) * L,
        y = top[1] - d * 0.22 - Math.max(0, d) ** 2 * 0.42,
        w = L * 0.52;
      rows.push(
        [-1, 0, 1].map(e => [top[0] + c * d - s * w * e, y - Math.abs(e) * w * 0.12, top[2] + s * d + c * w * e])
      );
    }
    b.card(TILE.leaf, rows, i % 3 ? '#6fa85a' : '#5c9150', null, { sway: 0.35, vary: 0.14 });
  }
};

// faceted boulder with a mossy cap
// a boulder with broad worn faces. Moss lies on it as a skin: thick on top, running out to nothing at its edge, with a fringe where it hangs over
const rock = (b, r, c, at, s, o = {}) => {
  const few = b.far || b.constructor.lite,
    R = dice(r * 9, at[0] + 3, s[0] * 7, c.charCodeAt(2)),
    cut = Array.from({ length: 12 }, (_, j) => {
      const Y = 1 - (2 * (j + 0.5)) / 12,
        a = j * 2.4 + R() * 1.1,
        q = Math.sqrt(1 - Y * Y);
      return [Math.cos(a) * q, Y, Math.sin(a) * q, 0.78 + R() * 0.24];
    }),
    h = R() * 50,
    wave = (x, y, z, f) =>
      Math.sin(x * f + h) * Math.sin(y * f * 1.1 + h * 1.7) + Math.sin(z * f * 0.9 + h * 0.6) * 0.6,
    g = new THREE.IcosahedronGeometry(1, (o.d ?? 6) - (!few ? 0 : o.d < 5 ? 1 : b.far ? 3 : 2)),
    a = g.attributes.position,
    turn = R() * 6,
    cs = Math.cos(turn),
    sn = Math.sin(turn),
    low = o.low ?? 0.42,
    thick = (o.thick ?? 0.05) * Math.sqrt(r),
    M = [],
    out = [];
  for (let i = 0; i < a.count; i++) {
    const x = a.getX(i),
      y = a.getY(i),
      z = a.getZ(i);
    let m = 0;
    for (const p of cut) m += Math.exp(((x * p[0] + y * p[1] + z * p[2]) / p[3]) * 13);
    const l = (13 / Math.log(m)) * (1 + wave(x, y, z, 4.1) * 0.022),
      X = x * l * r * s[0],
      H = Math.max(-0.45, y * l) * r * s[1],
      Y = at[1] + H < 0.14 ? H - 0.4 : H, // its foot goes on underground, so a slope never shows a gap
      Z = z * l * r * s[2],
      P = [X * cs + Z * sn, Y, Z * cs - X * sn];
    a.setXYZ(i, ...P);
    M.push([P, Math.min(1, Math.max(0, (y * l - low + wave(x, y, z, 2.3) * 0.24 + wave(z, x, y, 6.7) * 0.11) / 0.3))]);
  }
  made(b, MT.STONE, () => b.add(g, c, at, [0, 0, 0], [1, 1, 1], 0, 0, 0.02));
  if (!o.moss) return;
  for (let i = 0; i < M.length; i += 3) {
    const T = [M[i], M[i + 1], M[i + 2]];
    if (T.some(q => q[1] > 0))
      for (const [P, k] of T) {
        const L = Math.hypot(...P),
          e = 1 + (thick * (1.3 * Math.sqrt(k) - 0.3)) / L;
        out.push(P[0] * e, P[1] * e, P[2] * e);
      }
  }
  made(b, MT.MOSS, () => raw(b, out, o.moss[0], { p: at, vary: 0.08 }));
  if (o.bare) return;
  // little cushions of finer moss, some of them already out on the bare stone
  for (let i = 0, n = b.far ? 0 : few ? 5 : 9; i < n; i++) {
    const [P, k] = M[Math.floor(R() * M.length)];
    if (k < 0.05 && P[1] < r * 0.15) continue;
    const L = Math.hypot(...P),
      q = r * (0.07 + R() * 0.09);
    made(b, MT.MOSS, () =>
      b.blob(
        q,
        o.moss[1],
        at[0] + (P[0] * (L + 0.02)) / L,
        at[1] + (P[1] * (L + 0.02)) / L,
        at[2] + (P[2] * (L + 0.02)) / L,
        [1.3, 0.6, 1.2],
        {
          rough: 0.9,
          plain: 1,
          d: 1
        }
      )
    );
  }
  const top = M.filter(q => q[1] > 0.75).map(q => q[0]),
    edge = M.filter(q => q[1] > 0.12 && q[1] < 0.5).map(q => q[0]);
  for (let i = 0, n = few ? 5 : 9; i < n && top.length; i++) {
    const P = top[Math.floor(R() * top.length)],
      w = r * (0.22 + R() * 0.16);
    b.strip(
      TILE.grass,
      [
        [at[0] + P[0], at[1] + P[1] - 0.02, at[2] + P[2]],
        [at[0] + P[0] * 1.06, at[1] + P[1] + w * 0.7, at[2] + P[2] * 1.06]
      ],
      [Math.cos(i * 2.4), 0, Math.sin(i * 2.4)],
      w,
      o.moss[i % 2],
      [P[0], r, P[2]],
      { sway: 0.12, vary: 0.14 }
    );
  }
  for (let i = 0, n = few ? 7 : 12; i < n && edge.length; i++) {
    const P = edge[Math.floor(R() * edge.length)],
      L = Math.hypot(P[0], P[2]) || 1,
      C = P[0] / L,
      S = P[2] / L,
      l = r * (0.28 + R() * 0.3);
    b.strip(
      TILE.strand,
      [
        [at[0] + P[0] + C * (0.05 + l * 0.22), at[1] + P[1] - l, at[2] + P[2] + S * (0.05 + l * 0.22)],
        [at[0] + P[0] * 0.97, at[1] + P[1] + 0.05, at[2] + P[2] * 0.97]
      ],
      [-S, 0, C],
      l * 0.9,
      o.moss[i % 2],
      [C, 0.5, S],
      { sway: 0.1, vary: 0.14 }
    );
  }
};
const boulder =
    (r, c, o = {}) =>
    b =>
      made(b, MT.STONE, () => boulder0(r, c, o)(b)),
  boulder0 =
    (r, c, o = {}) =>
    b => {
      rock(b, r, c, [0, r * 0.38, 0], [1.1, 0.95, 1], r < 0.5 ? { ...o, d: 4 } : o.skirt ? { ...o, d: 5 } : o);
      if (o.skirt)
        for (let i = 0; i < 5; i++) {
          const t = (i / 5) * TAU + b.R() * 0.5;
          rock(
            b,
            r * rr(b, 0.2, 0.32),
            i % 2 ? c : '#8d8a70',
            [Math.cos(t) * r * 0.98, 0.06, Math.sin(t) * r * 0.9],
            [1.3, 0.85, 1],
            { d: 2, bare: 1, moss: i % 2 ? null : o.moss, low: -0.2 }
          );
        }
      if (o.pal) {
        rock(b, r * 0.34, c, [r * 0.95, r * 0.12, r * 0.6], [1.2, 0.85, 0.95], { moss: o.moss, d: 2, bare: 1 });
      }
      tuftOf(b, r * 0.8, -0.35, r * 0.5, 6, 0.65);
      if (r > 0.6) b.post(r * 0.9, r * 1.2);
    };
const sod = b => {
  rock(b, 0.95, '#5b4637', [0, 0.12, 0], [1.08, 0.52, 0.98], { moss: ['#7d9040', MOSS2], low: 0.12, thick: 0.1, d: 5 });
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * TAU;
    ink(b, 0.4, () => {
      limb(
        b,
        [
          [Math.cos(a) * 0.7, 0.05, Math.sin(a) * 0.65],
          [Math.cos(a) * 1.0, -0.25, Math.sin(a) * 0.95],
          [Math.cos(a) * 1.02 + rr(b, -0.12, 0.12), -0.65, Math.sin(a) * 0.97]
        ],
        0.05,
        0.015,
        '#4a382e',
        4
      );
    });
  }
  stone(b, 0.15, '#8d8581', -0.35, 0.58, 0.3, [1.2, 0.8, 1], { d: 1 });
  stone(b, 0.12, '#8d8581', 0.45, 0.56, 0.1, [1.2, 0.8, 1], { d: 1 });
  tuftOf(b, 0.3, 0.5, -0.45, 16, 0.9, ['#86a04a', '#6b833c'], { r: 0.15 });
  tuftOf(b, -0.6, 0.45, -0.2, 11, 0.6, ['#86a04a', '#6b833c'], { r: 0.12 });
  tuftOf(b, 0.5, 0.5, 0.4, 7, 0.35);
};
const stump = (r, h, c) => b => {
  const S = [cap([0, -0.3, 0], [0, h + 0.3, 0], r * 1.1, r * 0.98, c, 0.12)];
  for (let i = 0; i < 7; i++) {
    const a = (i / 7) * TAU + 0.3 + (b.R() - 0.5) * 0.35,
      l = rr(b, 1.45, 2.1),
      C = Math.cos(a) * r,
      Z = Math.sin(a) * r,
      t = (b.R() - 0.5) * 0.5;
    S.push(
      chain(
        [
          [C * 0.72, h * 0.8, Z * 0.72],
          [C * 1.0, h * 0.34, Z * 1.0],
          [C * (l * 0.75) - Z * t * 0.4, 0.07, Z * (l * 0.75) + C * t * 0.4],
          [C * l - Z * t, -0.12, Z * l + C * t]
        ],
        [r * 0.2, r * 0.24, r * 0.17, r * 0.07],
        c,
        0.16
      )
    );
  }
  S.push({ cut: true, k: 0.035, f: (x, y, z) => h + Math.sin(x * 9 + z * 5) * 0.012 - y });
  sculpt(b, S, Math.max(0.05, r * 0.1), {
    box: [-r * 2.4, -0.25, -r * 2.4, r * 2.4, h + 0.12, r * 2.4],
    mt: MT.BARK,
    bump: (x, y, z) => {
      const a = Math.atan2(z, x);
      return (Math.sin(a * 17 + Math.sin(y * 5) * 0.6) * 0.5 + Math.sin(a * 29 + y * 3) * 0.3) * r * 0.035;
    }
  });
  ink(b, 0, () => {
    for (const [k, q] of [
      [0.93, '#c2a182'],
      [0.74, '#ab8b6b'],
      [0.7, '#c2a182'],
      [0.5, '#a98869'],
      [0.45, '#bd9b7b'],
      [0.25, '#a07f61'],
      [0.19, '#b8967a']
    ].entries())
      b.cyl(r * q[0], r * q[0], 0.01, q[1], 0, h + 0.012 + k * 0.003, 0, [0, 0, 0], { seg: 26, vary: 0.02 });
    // dried open from the edge towards the heart
    on(b, [0, h + 0.03, 0], [-R90, 0, 0], () => {
      for (let i = 0, n = b.far || b.constructor.lite ? 3 : 5; i < n; i++) {
        const a = b.R() * TAU,
          l = r * rr(b, 0.35, 0.8);
        crack(b, Math.cos(a) * r * 0.93, Math.sin(a) * r * 0.93, l, a + Math.PI, 0.004, {
          lip: '#9c7b5c',
          col: '#4a3526'
        });
      }
    });
  });
  b.post(r * 1.2, h);
};
const rootStump = b => {
  const T = '#5f463b';
  // what is left of the trunk: a shell torn along the grain. Steep straight splinters, bark outside, pale wood inside
  const mix = (a, c, t) => a + (c - a) * t,
    N = 24,
    H = [
      2.7, 2.35, 1.5, 1.72, 1.12, 1.3, 2.0, 1.85, 1.2, 1.05, 1.42, 1.1, 1.62, 2.2, 1.95, 1.34, 1.06, 1.25, 1.8, 1.5
    ].concat([1.08, 1.66, 1.3, 2.05]),
    wall = (i, y, q) => {
      const a = ((i + 0.16 * Math.sin(i * 7.3)) / N) * TAU,
        r =
          (0.6 - 0.17 * Math.min(1, Math.max(0, (y - 0.4) / 0.85)) - Math.max(0, y - 1.25) * 0.1) *
            (1 + 0.1 * Math.sin(i * 2.7)) -
          q;
      return [Math.cos(a) * r, y, Math.sin(a) * r];
    },
    bark = [],
    wood = [];
  for (let i = 0; i < N; i++) {
    const h = H[i],
      g = H[(i + 1) % N],
      up = (f, t) =>
        [
          [0.35, 0.35],
          [1, 1],
          [mix(1, h, 0.55), mix(1, g, 0.55)],
          [h, g]
        ][t][f];
    for (let t = 0; t < 3; t++) {
      const thin = [0.14, 0.13, 0.09, 0.025],
        P = (f, k, inside) => wall(i + f, up(f, k), inside ? thin[k] : 0);
      bark.push(...P(0, t), ...P(0, t + 1), ...P(1, t + 1), ...P(0, t), ...P(1, t + 1), ...P(1, t));
      if (t)
        wood.push(...P(0, t, 1), ...P(1, t + 1, 1), ...P(0, t + 1, 1), ...P(0, t, 1), ...P(1, t, 1), ...P(1, t + 1, 1));
    }
    const A = wall(i, h, 0),
      B = wall(i + 1, g, 0),
      C = wall(i + 1, g, 0.025),
      D = wall(i, h, 0.025);
    wood.push(...A, ...D, ...C, ...A, ...C, ...B);
  }
  made(b, MT.BARK, () => raw(b, bark, T, { vary: 0.1 }));
  made(b, MT.WOOD, () => raw(b, wood, '#a87d55', { vary: 0.16 }));
  made(b, MT.BARK, () => b.cyl(0.36, 0.72, 1.15, T, 0, 0.38, 0, [0, 0, 0], { seg: 9 }));
  // where it broke off: pale splinters between the standing pieces
  made(b, MT.WOOD, () => {
    for (let i = 0, n = b.far || b.constructor.lite ? 4 : 7; i < n; i++) {
      const a = i * 2.4,
        h = rr(b, 0.5, 1.15),
        r = 0.1 + (i % 3) * 0.07;
      b.add(
        new Tip(0.085, h, 4),
        i % 2 ? '#b98f62' : '#9c7149',
        [Math.cos(a) * r, 1.05 + h / 2, Math.sin(a) * r],
        [Math.sin(a) * 0.14, a, -Math.cos(a) * 0.14],
        [1, 1, 0.5]
      );
    }
  });
  b.post(0.65, 1.8);
  for (let i = 0; i < 15; i++) {
    const a = (i / 15) * TAU,
      l = rr(b, 1.5, 2.4),
      c = Math.cos(a),
      s = Math.sin(a),
      w = rr(b, -0.5, 0.5),
      P = [
        [c * 0.4, 0.75, s * 0.4],
        [c * l * 0.42, 0.55 + (i % 2) * 0.2, s * l * 0.42],
        [c * l * 0.7 - s * w, 0.15, s * l * 0.7 + c * w],
        [c * l - s * w * 0.5, i % 3 ? -0.25 : 0.15, s * l + c * w * 0.5]
      ];
    limb(b, P, 0.18, 0.03, T, 5);
    ink(b, 0.6, () =>
      b.beam(P[2], [P[2][0] + c * 0.4 + s * 0.35, -0.2, P[2][2] + s * 0.4 - c * 0.35], 0.05, T, { r2: 0.015, seg: 4 })
    );
  }
};
// a hollow log: bark in ridges, a knot or two, and both ends torn open, so that the pale wood shows where the splinters stand out
const hollowLog = (len, r) => b =>
  on(b, [0, r * 0.85, 0], [R90, 0, 0.04], () => {
    const few = b.far ? 2 : b.constructor.lite ? 1 : 0,
      N = [28, 20, 12][few],
      M = [6, 3, 1][few],
      R = dice(len, r),
      roll = n => Array.from({ length: n }, R),
      turn = roll(N),
      high = roll(N * (M + 1)),
      // long splinters here and there, short ones between them
      tear = [-1, 1].map(() => roll(N).map((v, i) => r * (i % 3 ? 0.02 + v * 0.14 : 0.06 + v * v * 0.34))),
      at = (i, q, y) => {
        const a = ((i + (turn[i % N] - 0.5) * 0.4) / N) * TAU;
        return [Math.cos(a) * q, y, Math.sin(a) * q];
      },
      bark = (i, j) => {
        const e =
          j === 0 ? -len / 2 - tear[0][i % N] * 0.8 : j === M ? len / 2 + tear[1][i % N] * 0.8 : (j / M - 0.5) * len;
        return at(
          i,
          r * ((i % 2 ? 0.93 : 1) + (high[(i % N) * (M + 1) + j] - 0.5) * 0.05 + (j === 0 || j === M ? 0.03 : 0)),
          e
        );
      },
      wrap = (rows, c, mt, vary, back) =>
        made(b, mt, () => {
          const a = [];
          for (let j = 1; j < rows.length; j++)
            for (let i = 0; i < N; i++) {
              const [p, q, s, t] = [rows[j - 1](i), rows[j - 1](i + 1), rows[j](i + 1), rows[j](i)];
              if (back) a.push(...p, ...q, ...s, ...p, ...s, ...t);
              else a.push(...p, ...s, ...q, ...p, ...t, ...s);
            }
          raw(b, a, c, { vary });
        });
    wrap(
      Array.from({ length: M + 1 }, (_, j) => i => bark(i, j)),
      '#7a5a49',
      2,
      0.34
    );
    for (const s of [0, 1]) {
      const d = s ? 1 : -1,
        T = tear[s],
        edge = (q, k, o) => i => at(i, r * q, d * (len / 2 + T[i % N] * k - o)),
        out = i => bark(i, s ? M : 0);
      wrap([out, edge(0.9, 1, 0)], '#b58d6a', 2, 0.3, !s);
      wrap([edge(0.9, 1, 0), edge(0.73, 0.35, 0.05)], '#cba47c', 2, 0.26, !s);
      wrap([edge(0.73, 0.35, 0.05), i => at(i, r * 0.7, d * len * 0.3)], '#6b4a38', 2, 0.24, !s);
      wrap([i => at(i, r * 0.7, d * len * 0.3), i => at(i, r * 0.66, 0)], '#35241d', 2, 0.1, !s);
    }
    made(b, 1, () => b.cyl(r * 0.68, r * 0.68, 0.04, '#1d1614', 0, 0, 0, [0, 0, 0], { seg: 10 }));
    // where branches broke off
    if (!b.far)
      for (const [a, y] of [
        [0.5, len * 0.27],
        [2.9, -len * 0.19]
      ])
        on(b, [Math.cos(a) * r * 0.9, y, Math.sin(a) * r * 0.9], [0, -a, 0], () => {
          b.beam([0, 0, 0], [r * 0.34, r * 0.1, 0], r * 0.2, '#7a5a49', { r2: r * 0.13, seg: 7, vary: 0.2 });
          b.beam([r * 0.33, r * 0.097, 0], [r * 0.35, r * 0.103, 0], r * 0.1, '#cba47c', { seg: 7 });
        });
  });
const logFern = b => {
  hollowLog(3, 0.5)(b);
  moss(b, 0.05, 0.95, 0.5, 0.42, 0.5, 0.35);
  moss(b, -0.05, 0.95, -0.9, 0.4, 0.6, 0.4);
  moss(b, 0.1, 0.98, 1.15, 0.3, 0.3, 0);
  frondFern(b, 0.05, 1.0, -0.15, 12, 1.25, '#6b8a42', '#54733a');
  b.solid(0.9, 0.9, 2.9);
};
const logFloat = b => {
  on(b, [0, -0.32, 0], 0, () => {
    hollowLog(3.3, 0.48)(b);
    moss(b, 0.05, 0.92, -0.7, 0.4, 0.9, 0.45);
    moss(b, -0.05, 0.93, 0.8, 0.35, 0.5, 0.35);
    b.cyl(0.13, 0.17, 0.55, '#7a5d4c', 0.1, 1.15, -0.75, [0.3, 0, -0.2], { seg: 7 });
    b.blob(0.2, MOSS2, 0.15, 1.42, -0.83, [1, 0.5, 1], { rough: 0.4 });
    vineOn(
      b,
      [
        [0.45, 0.7, 1.2],
        [0.35, 0.95, 0.5],
        [0.42, 0.75, -0.2],
        [0.3, 0.98, -1.1]
      ],
      0.03,
      MOSS,
      MOSS2
    );
  });
};
const knees = b => {
  const T = '#6d5347';
  made(b, MT.MOSS, () => b.blob(1.2, '#5a5232', 0, -0.04, 0, [1.05, 0.13, 0.9], { rough: 0.9 }));
  for (const [x, z, h, r] of [
    [0, -0.2, 2.1, 0.27],
    [0.62, 0.1, 1.7, 0.22],
    [-0.55, 0.15, 1.3, 0.23],
    [0.25, 0.45, 1.05, 0.22],
    [-0.2, 0.55, 0.85, 0.2],
    [-0.8, -0.35, 0.7, 0.18],
    [0.85, -0.4, 0.8, 0.18],
    [0.3, -0.7, 0.75, 0.18],
    [-0.75, 0.6, 0.5, 0.16],
    [0.75, 0.6, 0.5, 0.15],
    [-0.3, -0.75, 0.55, 0.16]
  ]) {
    // one grown shape: wide folds at the foot, closing to a rounded, polished head, never quite upright
    const few = b.far || b.constructor.lite,
      N = few ? 9 : 15,
      H = few ? 6 : 10,
      g = new THREE.LatheGeometry(
        Array.from({ length: H + 1 }, (_, i) => {
          const t = i / H,
            e = 1 - (1 - t) ** 1.35;
          return new THREE.Vector2(
            r * (0.62 + 1.15 * (1 - e) ** 2.6) * Math.sqrt(Math.max(0, 1 - Math.max(0, (e - 0.72) / 0.28) ** 2)) +
              0.002,
            e * h - 0.08
          );
        }),
        N
      ),
      a = g.attributes.position,
      q = x * 5 + z * 9,
      f = 3 + (Math.round(h * 10) % 3);
    for (let i = 0; i < a.count; i++) {
      const X = a.getX(i),
        Y = a.getY(i),
        Z = a.getZ(i),
        t = Y / h,
        w = Math.atan2(Z, X),
        k =
          1 +
          (0.3 * Math.cos(w * f + q + t * 1.6) + 0.1 * Math.cos(w * (f + 2) - q)) * Math.max(0, 1 - t * 1.15) +
          0.08 * Math.sin(t * 13 + q) * (1 - t);
      a.setXYZ(i, X * k + Math.sin(q + t * 2.6) * 0.11 * t * h, Y, Z * k + Math.cos(q * 1.7 + t * 2.2) * 0.11 * t * h);
    }
    made(b, MT.BARK, () => b.add(g, T, [x, 0, z], [0, 0, 0], [1, 1, 1], 0, 0, 0.13));
  }
};

export const PLANTS = {
  'pine-a': pine(15, 2.7, 10, 0.24, '#5da098', '#377f84'),
  'pine-b': pine(12.5, 3.1, 8, 0.15, '#5da098', '#3a8388'),
  'pine-c': pine(9.5, 2.7, 7, 0.13, '#569a94', '#377c82'),
  'spruce-a': spruce(11, 2.7, 9, 6, '#4f978f', '#2f7178'),
  'spruce-small': spruce(5.8, 1.75, 6, 6, '#57a096', '#347a7e'),
  oak: oak(8.8, '#5a9793', '#487f83', '#2d5a62'),
  'e-oak': oak(8.8, '#456a72', '#3b5c68', '#26404c'),
  sapling: b => {
    limb(
      b,
      [
        [0, -0.2, 0],
        [0.08, 1.4, 0],
        [0, 2.9, 0]
      ],
      0.11,
      0.05,
      BK2,
      6
    );
    b.post(0.2, 1.6);
    for (const [x, y, z, r] of [
      [0, 3.3, 0, 0.8],
      [0.55, 2.6, 0.25, 0.6],
      [-0.5, 2.7, -0.3, 0.62],
      [0.1, 2.3, -0.5, 0.5]
    ])
      clump(b, x, y, z, r, '#6f9a58', '#476b40', { n: 16 });
  },
  birch,
  'dead-tree': deadPine,
  'e-deadtree': deadCurl,
  'snag-moss': snag,
  cypress: cypress('#a56c48', '#8a6a4c', '#54402f', '#7d5a4c'),
  'cypress-green': cypress('#6d8a4a', '#5b7a48', '#364f33', '#7a6a52'),
  'cypress-big': cypressBig('#9a5f40', '#7d6548', '#54402f', '#75524a'),
  'cypress-big-green': cypressBig('#6d8a45', '#5a7547', '#3b5238', '#786449'),
  'cypress-sapling-green': cypressSapling,
  mangrove,
  'willow-lean': willow,
  'cypress-knees': knees,
  'e-bush': shrub(1.15, '#71894e', '#5d7547', '#38512f', { n: 26, leaf: 0.55 }),
  'bush-green': shrub(1.15, '#5f8a62', '#527a58', '#33513d', { n: 12, leaf: 0.3 }),
  'bush-rust': shrub(1.05, '#bd6a42', '#a95c3a', '#6d3b28', { stems: 1, n: 14, leaf: 0.34 }),
  'e-bush-rust': shrub(1.1, '#8a5c4c', '#784c3f', '#4b2f2a', { stems: 1, n: 24, leaf: 0.5 }),
  'bush-ochre': shrub(1.0, '#c4a252', '#b08c42', '#75592b', { n: 16, leaf: 0.36 }),
  'shrub-pink': shrub(0.95, '#64804f', '#54704a', '#3c5140', { n: 22, leaf: 0.42, fl: 1 }),
  'flowers-pink': flowersPink,
  'marsh-flowers': marshFlowers,
  hyacinth: hyacinthRaft,
  'lily-s': pads(
    [
      [-0.6, -0.4, 0.52, 0.3],
      [0.55, -0.45, 0.5, 2.6],
      [-0.25, 0.6, 0.46, 5.6, 1],
      [0.55, 0.6, 0.34, 4.4, 2]
    ],
    G1,
    GD
  ),
  'lily-big': lilyBig,
  'lily-drift': lilyDrift,
  'lily-pink': b => {
    pads(
      [
        [0, -0.95, 0.4, 1.5],
        [0.85, -0.6, 0.5, 3.2, 2],
        [-0.75, -0.2, 0.58, 1, 1],
        [0.45, 0.3, 0.5, 5, 2],
        [-0.2, 0.95, 0.52, 2.4],
        [1.1, 0.55, 0.42, 0.2, 1]
      ],
      G1,
      GD
    )(b);
    lotus(b, -0.35, 0.12, -0.25, 0.42, '#ee8fae', '#d96c92', [9, 8, 5]);
    lotus(b, 0.7, 0.12, 0.55, 0.44, '#ee8fae', '#d96c92', [9, 8, 5]);
  },
  cattails: blades(64, 2.3, ['#5f7d55', '#4a6647', '#75905c'], 5),
  reeds: blades(52, 2.1, ['#94944f', '#75783d', '#aca664'], 2, { lean: 0.6, w: 0.055 }),
  'reeds-short': blades(40, 1.5, ['#87914e', '#6d7a40'], 3, { r: 0.75, lean: 0.45 }),
  'fern-a': b => {
    frondFern(b, 0, 0.05, 0, 12, 1.6, '#7a994c', '#5f8040', { up: 1.35 });
    made(b, MT.MOSS, () => b.blob(0.35, '#5c5a33', 0, 0, 0, [1.25, 0.3, 1.1], { rough: 0.9 }));
  },
  'fern-b': b => {
    frondFern(b, 0, 0.05, 0, 13, 1.3, '#6b8a45', '#527239', { up: 1.15 });
    made(b, MT.MOSS, () => b.blob(0.35, '#5c5a33', 0, 0, 0, [1.25, 0.3, 1.1], { rough: 0.9 }));
  },
  'e-fern': b => {
    frondFern(b, 0, 0.1, 0, 14, 1.5, '#6f8f58', '#54744a', { up: 0.95 });
    made(b, MT.MOSS, () => b.blob(0.25, '#42482a', 0, 0.06, 0, [1.25, 0.7, 1.15], { rough: 0.9 }));
  },
  'e-fern-a': b => {
    frondFern(b, 0, 0.05, 0, 9, 1.95, '#7d8c55', '#657545', { up: 1.35, seg: 10 });
    frondFern(b, 0, 0.05, 0, 7, 1.2, '#657545', '#7d8c55', { up: 0.8, a0: 0.4 });
  },
  'swamp-fern': b => {
    frondFern(b, 0, 0.05, -0.2, 11, 1.7, '#6d6f57', '#5b5a4c', { up: 1.35 });
    frondFern(b, -0.65, 0.05, 0.55, 9, 0.95, '#8aa04f', '#6b8a42', { seg: 6 });
    frondFern(b, 0.75, 0.05, 0.45, 9, 1.05, '#6b8a42', '#527239', { seg: 6 });
    tuftOf(b, 0.85, 0, -0.45, 14, 1.2, ['#7d8f45', '#627a3a']);
    tuftOf(b, -0.9, 0, -0.1, 10, 0.8, ['#7d8f45', '#627a3a']);
  },
  'elephant-ear': elephantEar,
  'e-rock': boulder(0.95, '#77745f', { moss: ['#5f7a35', '#75904a'] }),
  'rock-moss-a': boulder(0.95, '#b3aa9b', { moss: ['#8a9443', '#a3aa56'], pal: 1 }),
  'rock-moss-b': boulder(0.88, '#c4bcab', { moss: ['#8a9443', '#a3aa56'], skirt: 1 }),
  rocks: b => {
    boulder(0.38, '#a39c9c')(b);
    stone(b, 0.15, '#a39c9c', 0.5, 0.06, 0.25, [1.2, 0.75, 1]);
  },
  'mud-clump': sod,
  stump: stump(0.5, 0.85, '#7a5a48'),
  'e-stump': stump(0.46, 0.75, '#66564b'),
  'root-stump': rootStump,
  'log-fern': logFern,
  'log-float': logFloat
};
