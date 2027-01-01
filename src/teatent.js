// The tea tent, where nobody had to feel low for long: a sagging patched roof on four poles and a mast, rugs for walls and floor, mugs on crates. And the pot-bellied stove beside it with the kettle that never quite stops.
import { paced } from './jestkit.js';
import { Ring, Turned, small } from './look.js';
import * as THREE from 'three';
import { on, cloth, clothing, rope, crateBox, tuftOf, stormLamp } from './kit.js';
import { cap, ell, sculpted, inside, hue, blend, sm, fleck } from './sculpt.js';
import { Fine, stand, ease } from './jestfolk.js';
import { KETTLE, CUP } from './jestpeople.js';
const POLE = '#8a6242',
  ROPE = '#cbb48a',
  C4 = '#dccba0';
// a woven rug as colours: a border, a row of teeth, and diamonds inside diamonds. w and h in metres, nx by ny diamonds
const weave =
  (w, h, nx, ny, [base, edge, c1, c2]) =>
  (u, v) => {
    const e = Math.min(u, 1 - u) * w,
      f = Math.min(v, 1 - v) * h,
      m = Math.min(e, f);
    if (m < 0.055) return edge;
    if (m < 0.09) return C4;
    if (m < 0.18) {
      const t = ((e < f ? v * h : u * w) / 0.13) % 1;
      return Math.abs(t - 0.5) * 2 > (m - 0.09) / 0.09 ? c1 : base;
    }
    if (m < 0.205) return C4;
    const q = Math.abs(((u * nx) % 1) - 0.5) + Math.abs(((v * ny) % 1) - 0.5);
    return q < 0.1 ? C4 : q < 0.2 ? c2 : q < 0.29 ? edge : q < 0.34 ? C4 : q < 0.44 ? base : q < 0.52 ? c1 : base;
  };
function* rug(b, f, w, h, nx, ny, A, o = {}) {
  const k = small ? 0.07 : 0.037;
  b.mt = 5;
  const W = weave(w, h, nx, ny, A),
    mirror = (u, v) => f(1 - u, v);
  // woven the same on both sides, so that it looks as good from in here
  yield* clothing(b, o.flat ? mirror : f, Math.round(w / k), Math.round(h / k), W, {
    th: o.th ?? 0.012,
    under: '#8a5a4a',
    vary: 0.05
  });
  yield;
  if (o.both) {
    const n = o.both;
    yield* clothing(
      b,
      (u, v) => mirror(u, v).map((x, i) => x + n[i] * 0.011),
      Math.round(w / k),
      Math.round(h / k),
      W,
      {
        th: 0.004,
        vary: 0.05
      }
    );
  }
  yield;
  // fringes, knotted, at the ends
  const n = Math.round(w / 0.055);
  for (const e of o.ends || [0, 1])
    for (let i = 0; i < n; i++) {
      const u = (i + 0.5) / n,
        p = f(u, e),
        q = f(u, e ? 0.97 : 0.03),
        L = Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]) || 1,
        d = p.map((x, j) => ((x - q[j]) / L) * 0.085);
      if (o.flat) d[1] = -0.004;
      b.beam(
        p,
        [p[0] + d[0] + 0.012 * Math.sin(i * 7), p[1] + d[1], p[2] + d[2] + 0.01 * Math.cos(i * 5)],
        0.009,
        '#e2cf9f',
        { seg: 5, r2: 0.012, vary: 0.05 }
      );
    }
}
const RUGS = [
  ['#a8323e', '#25456b', '#d99a2e', '#2f8f8a'],
  ['#5d3f8c', '#c9602c', '#e0b24a', '#c9446a'],
  ['#1f6f72', '#a8323e', '#e0a23a', '#5d3f8c'],
  ['#c9742c', '#5d2f4a', '#2f8f8a', '#a8323e']
];
function* teaTentSteps(X, pos) {
  const S = stand(X, pos),
    b = new Fine(9560);
  const Q = 2.02,
    EAVE = 2.02,
    TOP = 3.35,
    O = 2.24; // how far the roof reaches
  const pole = (p, q, r) => {
    b.mt = 2;
    const k = t => p.map((v, i) => v + (q[i] - v) * t + (i === 1 ? 0 : 0.02 * Math.sin(t * 6 + p[0] * 2 + i)));
    b.tube([k(0), k(0.25), k(0.5), k(0.75), k(1)], r, r * 0.82, POLE, { per: 3, seg: 11, vary: 0.05 });
  };
  const roof = (x, z) => {
    const d = Math.min(1, (Math.abs(x / O) ** 2.6 + Math.abs(z / O) ** 2.6) ** (1 / 2.6)),
      e = Math.max(Math.abs(x), Math.abs(z)) / O,
      o = Math.min(Math.abs(x), Math.abs(z)) / O; // 1 in the corners, where the poles are
    return (
      EAVE +
      0.06 +
      (TOP - EAVE) * (1 - d) ** 1.55 -
      0.2 * sm(0.35, 1, e) * (1 - sm(0.2, 0.95, o)) -
      0.04 * sm(0.9, 1, e) +
      0.012 * Math.sin(Math.atan2(x, z) * 24) * d * (1 - d) * 4
    );
  };
  for (const x of [-Q, Q])
    for (const z of [-Q, Q]) {
      pole([x, -0.05, z], [x * 0.99, EAVE + 0.02, z * 0.99], 0.05);
      b.mt = 5;
      for (let i = 0; i < 5; i++)
        b.add(
          new Ring(0.053 - 0.002 * (i % 2), 0.012, 6, 18),
          ROPE,
          [x * 0.99, EAVE - 0.12 + i * 0.022, z * 0.99],
          [Math.PI / 2 + (i % 2 ? 0.15 : -0.15), 0, 0]
        );
      const p = [
          Math.sign(x) * O * 0.985,
          roof(Math.sign(x) * O * 0.985, Math.sign(z) * O * 0.985),
          Math.sign(z) * O * 0.985
        ],
        g = [Math.sign(x) * 2.54, 0.05, Math.sign(z) * 2.54];
      rope(b, p, g, 0.03, 0.0125, ROPE, 6);
      b.mt = 2;
      b.beam([g[0], 0.14, g[2]], [g[0] * 0.985, -0.12, g[2] * 0.985], 0.025, '#9a6a3e', { seg: 7, r2: 0.01 });
      b.mt = 5;
      b.add(new Ring(0.03, 0.011, 6, 14), ROPE, [g[0], 0.065, g[2]], [1.3, 0, 0]);
    }
  yield;
  pole([0, -0.05, 0], [0, TOP + 0.02, 0], 0.056);
  // the roof: nine faded sheets sewn together, each with its own print
  const N = 5,
    SH = ['#cf9a52', '#b0485f', '#4f948a', '#c9b078', '#7a5a9a', '#c9702f', '#8a9a4a'],
    cell = (u, v) => [
      Math.min(N - 1, Math.floor(u * N + 0.06 * Math.sin(v * 9))),
      Math.min(N - 1, Math.floor(v * N + 0.06 * Math.sin(u * 11)))
    ];
  const skin = (u, v) => {
    const [i, j] = cell(Math.max(0, u), Math.max(0, v)),
      k = (i * 3 + j * 5 + ((i * j) % 3)) % 7,
      c = SH[k],
      a = u * 62,
      q = v * 62;
    if (Math.min(u, 1 - u, v, 1 - v) < 0.022) return '#a8323e';
    if (k % 3 === 0) return Math.floor(a) % 5 === 2 && Math.floor(q) % 5 === 2 ? C4 : c; // spots
    if (k % 3 === 1) return Math.floor(a) % 5 === 1 ? '#dccba0' : c; // stripes
    return (Math.floor(a / 2) + Math.floor(q / 2)) % 5 === 0 ? '#dccba0' : c; // slanting checks
  };
  const nn = small ? 32 : 60,
    F = (u, v) => {
      const x = (u - 0.5) * 2 * O,
        z = (v - 0.5) * 2 * O;
      return [x, roof(x, z), z];
    };
  b.mt = 5;
  yield* clothing(
    b,
    (u, v) => F(u, 1 - v),
    nn,
    nn,
    (u, v) => skin(u, 1 - v),
    { th: 0.013, under: '#b39a72' }
  );
  // the seams
  for (let i = 1; i < N; i++)
    for (let k = 0; k < (small ? 26 : 50); k++) {
      const t = (k + 0.5) / (small ? 26 : 50);
      for (const f of [0, 1]) {
        const w = i / N - (0.06 / N) * Math.sin(t * (f ? 11 : 9)),
          P = e => {
            const q = f ? F(t, w + e) : F(w + e, t);
            return [q[0], q[1] + 0.018, q[2]];
          };
        b.beam(P(-0.008), P(0.008), 0.0075, '#4a3232', { seg: 4 });
        yield;
      }
    }
  yield;
  // patches on the patches
  for (const [x, z, w, c] of [
    [1.0, 1.25, 0.2, '#c9446a'],
    [-1.2, 0.7, 0.17, '#2f8f8a'],
    [0.35, 1.75, 0.15, '#5d3f8c'],
    [-0.6, 1.6, 0.18, '#d99a2e']
  ]) {
    b.mt = 5;
    const P = (a, q, l = 0.022) => [x + a, roof(x + a, z + q) + l, z + q];
    yield* clothing(b, (u, v) => P((u - 0.5) * 2 * w, (0.5 - v) * 2 * w), 8, 8, c, { th: 0.008 });
    for (let i = 0; i < 16; i++) {
      const s = i % 4,
        t = ((Math.floor(i / 4) + 0.5) / 4 - 0.5) * 2 * w,
        e = s < 2 ? 1 : -1;
      const A = k => (s % 2 ? P(t, e * w * k, 0.03) : P(e * w * k, t, 0.03));
      b.beam(A(0.84), A(1.13), 0.006, C4, { seg: 4 });
    }
  }
  yield;
  // the finial: a cap of leather, a knob, a ribbon
  b.mt = 8;
  b.add(
    new Turned(
      [
        [0.001, 0.1],
        [0.05, 0.085],
        [0.09, 0.03],
        [0.17, -0.09],
        [0.165, -0.1]
      ]
        .map(p => new THREE.Vector2(...p))
        .reverse(),
      24
    ),
    '#6d3f2a',
    [0, TOP + 0.085, 0]
  );
  yield;
  b.mt = 7;
  b.blob(0.062, '#e0a62e', 0, TOP + 0.23, 0, [1, 1, 1], { rough: 0 });
  b.mt = 5;
  for (const [q, c] of [
    [0, '#c9446a'],
    [1, '#2f8f8a']
  ])
    yield* clothing(
      b,
      (u, v) => [
        0.05 + u * 0.5,
        TOP + 0.17 - u * 0.12 + (v - 0.5) * 0.045 + 0.03 * Math.sin(u * 8 + q * 2),
        (q ? -1 : 1) * u * 0.14 + 0.03 * Math.sin(u * 7)
      ],
      14,
      2,
      c,
      { th: 0.004, sway: 0.1 }
    );
  yield;
  // pennants under the edge, on three sides you can see
  const cols = ['#c9446a', '#e0a62e', '#2f8f8a', '#5d3f8c', '#efe0bd', '#cf6224'];
  for (const s of [0, 1, 2, 3]) {
    const P = t => {
      const x = (t - 0.5) * 2 * O * 0.97,
        y = roof(x, O * 0.97) - 0.045,
        a = (s * Math.PI) / 2;
      return [x * Math.cos(a) + O * 0.97 * Math.sin(a), y, -x * Math.sin(a) + O * 0.97 * Math.cos(a)];
    };
    b.mt = 5;
    b.tube(
      Array.from({ length: 13 }, (_, i) => P(i / 12)),
      0.009,
      0.009,
      ROPE,
      { per: 3, seg: 6 }
    );
    for (let i = 0; i < 15; i++) {
      const t0 = (i + 0.12) / 15,
        t1 = (i + 0.88) / 15,
        L = 0.2 + 0.03 * (i % 2);
      yield* clothing(
        b,
        (u, v) => {
          const t = t0 + (t1 - t0) * (0.5 + (u - 0.5) * (1 - v * 0.96)),
            p = P(t);
          return [p[0] + 0.02 * v * Math.sin(i * 3), p[1] - v * L, p[2] + 0.02 * v * Math.cos(i * 2)];
        },
        3,
        4,
        cols[(i + s * 2) % 6],
        { th: 0.006, sway: 0.06 }
      );
      yield;
    }
  }
  yield;
  // rugs for walls: one right across the back, one on the left, half a one on the right
  const hang = function* (p, q, w, h, top, A, nx, ny) {
    const D = [q[0] - p[0], q[2] - p[2]],
      L = Math.hypot(...D),
      nX = [-D[1] / L, D[0] / L];
    b.mt = 2;
    b.beam(
      [p[0] - (D[0] / L) * 0.06, top, p[2] - (D[1] / L) * 0.06],
      [q[0] + (D[0] / L) * 0.06, top, q[2] + (D[1] / L) * 0.06],
      0.032,
      '#7a5236',
      { seg: 9 }
    );
    const s0 = (L - w) / 2 / L;
    yield* rug(
      b,
      (u, v) => {
        const t = s0 + u * (1 - 2 * s0),
          k = 0.03 * Math.sin(u * 15 + 1) * (0.2 + v) + 0.045;
        return [
          p[0] + D[0] * t + nX[0] * k,
          top + 0.035 - v * h + 0.02 * Math.sin(u * 7) * v,
          p[2] + D[1] * t + nX[1] * k
        ];
      },
      w,
      h,
      nx,
      ny,
      A,
      { ends: [1], both: [nX[0], 0, nX[1]] }
    );
    b.mt = 5;
    for (let i = 0; i < 9; i++) {
      const t = s0 + ((i + 0.5) / 9) * (1 - 2 * s0);
      b.add(
        new Ring(0.045, 0.009, 6, 16),
        ROPE,
        [p[0] + D[0] * t + nX[0] * 0.018, top + 0.008, p[2] + D[1] * t + nX[1] * 0.018],
        [0, Math.atan2(D[0], D[1]), 0]
      );
    }
  };
  yield* hang([-Q, 0, -Q + 0.03], [Q, 0, -Q + 0.03], 3.7, 1.55, 1.74, RUGS[1], 7, 3);
  yield* hang([-Q + 0.02, 0, Q], [-Q + 0.02, 0, -Q], 2.6, 1.5, 1.72, RUGS[2], 5, 3);
  yield* hang([Q - 0.02, 0, -Q], [Q - 0.02, 0, Q], 1.7, 1.5, 1.72, RUGS[3], 3, 3);
  // rugs on the ground, one over the corner of the other
  const lie = (cx, cz, w, h, t, y, A, nx, ny) =>
    rug(
      b,
      (u, v) => {
        const x = (u - 0.5) * w,
          z = (v - 0.5) * h;
        return [
          cx + x * Math.cos(t) + z * Math.sin(t),
          y + 0.008 * Math.sin(x * 6 + 1) * Math.sin(z * 5),
          cz - x * Math.sin(t) + z * Math.cos(t)
        ];
      },
      w,
      h,
      nx,
      ny,
      A,
      { flat: 1 }
    );
  yield* lie(-0.35, 0.35, 2.7, 2.1, 0.1, 0.03, RUGS[0], 5, 4);
  yield* lie(0.85, 1.05, 1.7, 1.5, -0.28, 0.062, RUGS[2], 3, 3);
  // crates for a table, a cloth over the corner, and everything for tea
  crateBox(b, 0.5, -0.33, 0.03, 0.42, 0.06);
  crateBox(b, 0.5, 0.24, 0.05, 0.45, -0.07);
  crateBox(b, 0.36, -0.98, 0.03, 0.5, 0.35);
  const T = 0.565;
  b.mt = 5;
  yield* clothing(
    b,
    (u, v) => {
      const z = 0.14 + v * 0.9,
        over = Math.max(0, z - 0.73);
      return [
        0.1 + (u - 0.5) * 0.44 + 0.01 * Math.sin(v * 9),
        T + 0.012 - over * 0.95,
        Math.min(z, 0.73 + over * 0.13)
      ];
    },
    16,
    26,
    (u, v) =>
      Math.min(u, 1 - u) < 0.1
        ? '#a8323e'
        : v > 0.94
          ? '#a8323e'
          : (Math.floor(u * 12) + Math.floor(v * 24)) % 4 === 0
            ? '#2f8f8a'
            : '#c9b78c',
    { th: 0.008 }
  );
  yield;
  CUP(b, 0.02, T + 0.02, 0.58, '#c9446a', 1.35);
  CUP(b, 0.2, T + 0.02, 0.6, '#2f8f8a', 1.35);
  CUP(b, -0.42, T, 0.5, '#e0922f', 1.35);
  CUP(b, -0.95, 0.395, 0.55, '#5d3f8c', 1.35);
  yield* inside(
    b,
    f => on(b, [0.12, T + 0.02, 0.36], [0, -0.5, 0], f),
    function* () {
      // the teapot, fat and chipped
      yield* sculpted(
        b,
        [
          ell([0, 0.085, 0], [0.1, 0.085, 0.1], '#3f8f86', 0.02),
          ell([0.11, 0.1, 0], [0.05, 0.02, 0.018], '#3f8f86', 0.03),
          ell([0.145, 0.125, 0], [0.018, 0.035, 0.016], '#3f8f86', 0.02)
        ],
        0.011,
        {
          box: [-0.12, -0.01, -0.12, 0.19, 0.19, 0.12],
          mt: 7,
          grain: 0.5,
          paint: (p, n, c) => {
            if (Math.abs(p[1] - 0.09) < 0.02 && Math.sin(Math.atan2(p[0], p[2]) * 9) > 0) blend(c, hue('#efe0bd'), 0.9);
          }
        }
      );
      b.mt = 7;
      b.add(new Ring(0.046, 0.0095, 8, 22, 4.2), '#3f8f86', [-0.105, 0.09, 0], [0, 0, 1.05]);
      b.cyl(0.03, 0.05, 0.018, '#35786f', 0, 0.172, 0, [0, 0, 0], { seg: 24 });
      b.blob(0.016, '#e0a62e', 0, 0.193, 0, [1, 1, 1], { rough: 0 });
    }
  );
  yield;
  for (const [x, z, c, l] of [
    [-0.24, 0.3, '#c98a3a', '#a8323e'],
    [-0.12, 0.27, '#7f9a4a', '#25456b'],
    [-0.5, 0.33, '#b0506a', '#e0a62e']
  ]) {
    b.mt = 1;
    b.cyl(0.042, 0.042, 0.1, c, x, T + 0.05, z, [0, 0, 0], { seg: 20 });
    b.mt = 5;
    b.cyl(0.05, 0.047, 0.02, l, x, T + 0.108, z, [0, 0, 0], { seg: 20 });
    b.add(new Ring(0.044, 0.005, 5, 20), ROPE, [x, T + 0.093, z], [Math.PI / 2, 0, 0]);
    yield;
  }
  // cushions to sink into
  for (const [x, z, t, c1, c2] of [
    [-1.15, 1.15, 0.5, '#c9446a', '#e0a62e'],
    [1.2, 0.35, -0.4, '#5d3f8c', '#2f8f8a'],
    [-1.35, -0.75, 1.1, '#2f8f8a', '#efe0bd'],
    [0.95, -1.15, 0.2, '#cf6224', '#5d3f8c']
  ])
    yield* inside(
      b,
      f => on(b, [x, 0.05, z], [0, t, 0], f),
      function* () {
        const w = 0.31;
        yield* sculpted(
          b,
          [
            {
              col: c1,
              k: 0.02,
              f: (x, y, z) =>
                (Math.abs(x / w) ** 3.4 + Math.abs(z / w) ** 3.4) ** (1 / 3.4) + 0 > 0.001
                  ? (Math.hypot((Math.abs(x / w) ** 3.4 + Math.abs(z / w) ** 3.4) ** (1 / 3.4), (y - 0.085) / 0.105) -
                      1) *
                    0.1
                  : Math.abs(y - 0.085) - 0.105
            }
          ],
          0.03,
          {
            box: [-0.38, -0.06, -0.38, 0.38, 0.24, 0.38],
            mt: 5,
            grain: 0.45,
            safe: 9,
            bump: (x, y, z) => -0.03 * Math.exp(-(x * x + z * z) * 60) * (y > 0.08 ? 1 : 0),
            paint: (p, n, c) => {
              const k = Math.abs(p[0]) + Math.abs(p[2]);
              if (k < 0.13 || (k > 0.2 && k < 0.25)) blend(c, hue(c2), 0.92);
            }
          }
        );
        b.mt = 4;
        b.blob(0.02, '#e0a62e', 0, 0.162, 0, [1, 0.5, 1], { rough: 0 });
        b.mt = 5;
        for (const sx of [-1, 1])
          for (const sz of [-1, 1]) {
            b.blob(0.022, c2, sx * w * 0.86, 0.085, sz * w * 0.86, [1, 1, 1], { rough: 0 });
            for (let i = 0; i < 5; i++)
              b.beam(
                [sx * w * 0.88, 0.08, sz * w * 0.88],
                [
                  sx * (w * 1.02 + 0.012 * Math.sin(i * 2)),
                  -0.02 + 0.006 * i,
                  sz * (w * 1.02 + 0.012 * Math.cos(i * 2))
                ],
                0.006,
                c2,
                { seg: 4 }
              );
          }
      }
    );
  yield;
  for (const [x, z] of [
    [-2.2, 1.9],
    [2.25, 1.75],
    [2.2, -1.9],
    [-2.25, -1.7],
    [0.6, -2.3],
    [-0.9, -2.35]
  ]) {
    tuftOf(b, x, 0, z, 9, 0.28);
    yield;
  }
  yield;
  yield* S.showing(b);
  const lamp = S.group(0.62, roof(0.62, 0.62) - 0.02, 0.62),
    l = new Fine(9565);
  l.mt = 5;
  l.beam([0, 0.03, 0], [0, -0.3, 0], 0.008, ROPE, { seg: 6 });
  stormLamp(l, 0, -0.27, 0, 0.45, 1.5);
  yield* S.showing(l, lamp);
  return {
    root: S.root,
    spot: S.w(0.1, 1.2, 1.5),
    // where the two clerics stand
    places: [S.w(-1.05, 0, -0.35), S.w(1.35, 0, 1.2)].map(v => ({ x: v.x, z: v.z, a: pos.a || 0 })),
    solids: [
      S.wall(0, -Q, Q + 0.05, 0.08, 1.9),
      S.wall(-Q, 0, 0.08, Q + 0.05, 1.9),
      S.wall(Q, 0, 0.08, 0.95, 1.9),
      S.wall(Q, Q, 0.07, 0.07, 2),
      S.wall(Q, -Q, 0.07, 0.07, 2),
      S.wall(-0.05, 0.44, 0.53, 0.26, 0.56),
      S.wall(-0.98, 0.5, 0.2, 0.2, 0.4),
      S.wall(0, 0, 0.07, 0.07, 3)
    ],
    power() {},
    step(dt, T) {
      lamp.rotation.set(0.03 * Math.sin(T * 1.0 + 1), 0, 0.045 * Math.sin(T * 0.77));
    },
    draw(dot, T) {
      dot(S.w(0.62, roof(0.62, 0.62) - 0.47, 0.62), 1.5, 1, 0.68, 0.32, 0.36 * (0.93 + 0.07 * Math.sin(T * 8)));
      for (const [x, y, z] of [
        [0.02, T0, 0.58],
        [0.2, T0, 0.6],
        [-0.42, T0, 0.5]
      ])
        for (let i = 0; i < 3; i++) {
          const u = (T * 0.3 + i / 3 + x) % 1;
          dot(
            S.w(x + 0.03 * Math.sin(u * 6 + x * 9), y + u * 0.34, z),
            0.06 + 0.1 * u,
            0.9,
            0.86,
            0.8,
            0.12 * Math.sin(u * Math.PI)
          );
        }
    }
  };
}
const T0 = 0.7;
// ------------------------------------------------------------------ the kettle stove: fits 0.9 by 0.8. power(on) lights it
function* stoveSteps(X, pos) {
  const S = stand(X, pos),
    b = new Fine(9570);
  const IRON = '#4a3f40',
    RUST = '#9a4f2c';
  // the cracked flagstone
  yield* sculpted(
    b,
    [
      {
        col: '#a39a92',
        k: 0.02,
        f: (x, y, z) =>
          Math.max(
            (Math.hypot(x / 0.72, z / 0.64) ** 1 - 1 - 0.035 * Math.sin(Math.atan2(z, x) * 5 + 1)) * 0.6,
            Math.abs(y - 0.01) - 0.05
          )
      },
      {
        col: '#5e575a',
        k: 0.012,
        cut: 1,
        f: (x, y, z) => Math.max(Math.abs(z - 0.42 + 0.5 * x + 0.03 * Math.sin(x * 21)) - 0.008, 0.02 - y, -x - 0.05)
      }
    ],
    0.034,
    {
      box: [-0.8, -0.06, -0.72, 0.8, 0.1, 0.72],
      mt: 3,
      safe: 9,
      bump: (x, y, z) => 0.006 * fleck(x * 7, 0, z * 7),
      paint: (p, n, c) => blend(c, hue('#3a3234'), 0.55 * sm(0.4, 0.1, Math.hypot(p[0], p[2] - 0.05)))
    }
  );
  // the pot belly, turned like a vase, in three castings with lips between them
  const P = [
    [0.02, 0.2],
    [0.15, 0.2],
    [0.165, 0.22],
    [0.165, 0.24],
    [0.14, 0.26],
    [0.185, 0.31],
    [0.222, 0.38],
    [0.236, 0.46],
    [0.228, 0.53],
    [0.2, 0.6],
    [0.222, 0.615],
    [0.222, 0.64],
    [0.19, 0.655],
    [0.172, 0.72],
    [0.168, 0.8],
    [0.176, 0.85],
    [0.245, 0.868],
    [0.25, 0.885],
    [0.245, 0.9],
    [0.02, 0.9]
  ];
  b.mt = 4;
  b.add(
    new Turned(
      P.map(p => new THREE.Vector2(...p)),
      small ? 26 : 48
    ),
    IRON,
    [0, 0, 0],
    [0, 0, 0],
    [1, 1, 1],
    0,
    0,
    0.07
  );
  yield;
  for (const [y, r, c] of [
    [0.25, 0.158, RUST],
    [0.628, 0.223, RUST],
    [0.884, 0.25, '#6b4a3c']
  ])
    b.add(new Ring(r, 0.0125, 8, 44), c, [0, y, 0], [Math.PI / 2, 0, 0]);
  yield;
  // rings of the hot plate
  for (const r of [0.07, 0.13, 0.19]) b.add(new Ring(r, 0.004, 6, 34), '#2f2829', [0, 0.901, 0], [Math.PI / 2, 0, 0]);
  // ribs cast into the belly, rust in the dips
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * Math.PI * 2 + 0.314;
    if (Math.abs(Math.sin(a) - 1) < 0.25) continue;
    b.tube(
      [0.3, 0.38, 0.46, 0.53, 0.59].map((y, j) => [
        Math.cos(a) * [0.18, 0.224, 0.238, 0.23, 0.205][j],
        y,
        Math.sin(a) * [0.18, 0.224, 0.238, 0.23, 0.205][j]
      ]),
      0.009,
      0.007,
      i % 3 ? '#6b4438' : RUST,
      { per: 3, seg: 7 }
    );
    yield;
  }
  // lion feet
  for (let i = 0; i < 4; i++) {
    const a = i * Math.PI * 0.5 + Math.PI / 4,
      c = Math.cos(a),
      s = Math.sin(a);
    b.tube(
      [
        [c * 0.13, 0.24, s * 0.13],
        [c * 0.21, 0.2, s * 0.21],
        [c * 0.2, 0.11, s * 0.2],
        [c * 0.245, 0.068, s * 0.245]
      ],
      0.03,
      0.021,
      '#3f3536',
      { per: 5, seg: 10 }
    );
    b.blob(0.034, '#3f3536', c * 0.255, 0.075, s * 0.255, [1, 0.7, 1], { rough: 0 });
    yield;
  }
  // the door with its grille, hinge and a handle of coiled wire
  on(b, [0, 0.455, 0.222], [-0.02, 0, 0], () => {
    b.mt = 4;
    b.box(0.215, 0.185, 0.03, '#5a4844', 0, 0, 0.008, [0, 0, 0], { bevel: 0.014 });
    b.mt = 1;
    b.box(0.15, 0.115, 0.01, '#1d1210', 0, 0.01, 0.021, [0, 0, 0], { bevel: 0.003, vary: 0 });
    b.mt = 4;
    for (let i = 0; i < 5; i++)
      b.beam([-0.06 + i * 0.03, -0.05, 0.029], [-0.06 + i * 0.03, 0.07, 0.029], 0.0055, '#7a4a38', { seg: 7 });
    for (const y of [-0.055, 0.075]) b.beam([-0.08, y, 0.027], [0.08, y, 0.027], 0.007, '#7a4a38', { seg: 7 });
    for (const y of [-0.06, 0.06])
      b.beam([-0.118, y - 0.018, 0.01], [-0.118, y + 0.018, 0.01], 0.011, RUST, { seg: 9 });
    b.beam([0.09, -0.02, 0.022], [0.105, -0.02, 0.07], 0.007, '#8d8f96', { seg: 7 });
    for (let i = 0; i < 6; i++)
      b.add(
        new Ring(0.011, 0.0038, 6, 12),
        '#b9853a',
        [0.107 + i * 0.001, -0.034 + i * 0.0085, 0.072],
        [Math.PI / 2, 0, 0]
      );
  });
  yield;
  // ash door below, a little drawer left open
  b.box(0.13, 0.04, 0.09, '#3f3536', 0, 0.262, 0.15, [0.02, 0, 0], { bevel: 0.008 });
  b.blob(0.011, '#b9853a', 0, 0.262, 0.2, [1, 1, 1], { rough: 0 });
  // the elbow of stovepipe out of the back shoulder
  const pipe = [
    [0.13, 0.735, -0.06],
    [0.33, 0.755, -0.15],
    [0.365, 0.8, -0.165],
    [0.37, 1.72, -0.17]
  ];
  b.beam(pipe[0], pipe[1], 0.066, '#6d5f5a', { seg: 22 });
  b.blob(0.069, '#7a5a4a', 0.345, 0.768, -0.155, [1, 1, 1], { rough: 0 });
  b.beam([0.35, 0.76, -0.157], [0.37, 1.25, -0.168], 0.066, '#7d6a60', { seg: 22 });
  b.beam([0.37, 1.24, -0.168], [0.395, 1.72, -0.172], 0.063, '#8a5138', { seg: 22 });
  for (const [x, y] of [
    [0.352, 0.83],
    [0.37, 1.24],
    [0.394, 1.7]
  ])
    b.add(new Ring(0.068, 0.0115, 7, 28), '#4f4745', [x, y, -0.168], [Math.PI / 2, 0, 0]);
  yield;
  on(b, [0.397, 1.72, -0.172], [0, 0, -0.05], () => {
    for (let i = 0; i < 3; i++)
      b.beam(
        [Math.cos(i * 2.1) * 0.058, -0.02, Math.sin(i * 2.1) * 0.058],
        [Math.cos(i * 2.1) * 0.064, 0.075, Math.sin(i * 2.1) * 0.064],
        0.0065,
        '#4f4745',
        { seg: 5 }
      );
    b.add(new THREE.ConeGeometry(0.125, 0.075, 26, 1).toNonIndexed(), RUST, [0, 0.108, 0]);
    b.add(new Ring(0.123, 0.0065, 6, 30), '#6d3a22', [0, 0.072, 0], [Math.PI / 2, 0, 0]);
  });
  yield;
  // split logs, a hatchet left in one, a spoon and a rag on a nail
  const wedge = (x, y, z, t, L, r, seed) =>
    inside(
      b,
      f => on(b, [x, y, z], [0, t, 0], f),
      () =>
        sculpted(
          b,
          [
            {
              col: '#dcae74',
              k: 0.01,
              f: (px, py, pz) =>
                Math.max(Math.hypot(py, pz) - r, -py - r * 0.35, Math.abs(px) - L, 0.55 * pz - 0.84 * py - r * 0.5)
            }
          ],
          0.02,
          {
            box: [-L - 0.05, -r, -r - 0.05, L + 0.05, r + 0.05, r + 0.05],
            mt: 2,
            safe: 8,
            bump: (px, py, pz) => 0.0035 * Math.sin(pz * 90 + seed) * Math.sin(px * 6),
            paint: (p, n, c) => {
              if (Math.hypot(p[1], p[2]) > r * 0.9 && Math.abs(n.x) < 0.5) blend(c, hue('#6a4632'), 0.95);
              else if (Math.abs(n.x) > 0.6)
                blend(c, hue('#a87442'), 0.55 * sm(0, 0.8, Math.sin(Math.hypot(p[1], p[2]) * 190)));
            }
          }
        )
    );
  const px = -0.56;
  for (const [x, y, z, k] of [
    [px, 0.1, -0.24, 0],
    [px - 0.02, 0.1, -0.02, 1],
    [px + 0.01, 0.1, 0.2, 2],
    [px + 0.01, 0.235, -0.13, 3],
    [px - 0.01, 0.235, 0.09, 4],
    [px, 0.365, -0.02, 5]
  ])
    yield* wedge(x, y, z, 0.06 * Math.sin(k * 4), 0.19 + 0.015 * (k % 3), 0.105, k);
  yield;
  yield* inside(
    b,
    f => on(b, [0.56, 0, 0.3], 0, f),
    function* () {
      yield* sculpted(
        b,
        [
          cap([0, -0.1, 0], [0, 0.4, 0], 0.135, 0.125, '#7a5238', 0.02),
          { col: '#d8b27c', k: 0.01, cut: 1, f: (x, y) => 0.295 - y }
        ],
        0.022,
        {
          box: [-0.18, -0.06, -0.18, 0.18, 0.34, 0.18],
          mt: 2,
          safe: 7,
          bump: (x, y, z) => (y > 0.28 ? 0 : 0.008 * Math.sin(Math.atan2(z, x) * 15 + y * 9)),
          paint: (p, n, c) =>
            blend(
              c,
              hue('#4f3426'),
              p[1] > 0.285 ? 0 : 0.55 * sm(0, 0.8, Math.sin(Math.atan2(p[2], p[0]) * 15 + p[1] * 9))
            )
        }
      );
      b.mt = 2;
      b.cyl(0.118, 0.118, 0.02, '#d8b27c', 0, 0.3, 0, [0, 0, 0], { seg: 24 });
      for (const r of [0.035, 0.065, 0.095])
        b.add(new Ring(r, 0.0032, 5, 24), '#a87442', [0, 0.311, 0], [Math.PI / 2, 0, 0]);
      b.beam([0.0, 0.4, 0.01], [0.2, 0.66, 0.03], 0.0155, '#a8643a', { seg: 10 });
      b.mt = 4;
      on(b, [0.0, 0.375, 0.01], [0, 0, -0.66], () => {
        b.box(0.05, 0.135, 0.032, '#8d939c', 0, 0, 0, [0, 0, 0], { bevel: 0.01 });
        b.box(0.075, 0.07, 0.014, '#cfd5dc', -0.003, -0.085, 0, [0, 0, 0], { bevel: 0.005 });
      });
    }
  );
  yield;
  tuftOf(b, -0.74, 0, 0.5, 8, 0.2);
  tuftOf(b, 0.7, 0, -0.45, 9, 0.24);
  yield* S.showing(b);
  // behind the grille
  const g = new Fine(9575);
  g.mt = 1;
  g.box(0.14, 0.105, 0.006, '#ff8a30', 0, 0.465, 0.246, [0, 0, 0], { glow: 1.5, vary: 0, bevel: 0.002 });
  for (let i = 0; i < 5; i++)
    g.blob(
      0.026,
      i % 2 ? '#ffc25a' : '#ff5a18',
      -0.045 + i * 0.023,
      0.437 + 0.016 * (i % 2),
      0.25,
      [1, 1.1 + 0.3 * (i % 2), 0.14],
      { glow: 1.7, rough: 0 }
    );
  yield;
  const hot = yield* S.showing(g);
  hot.castShadow = false;
  // the kettle, loose on its plate, so that it can rattle
  const K = S.group(0, 0.904, 0.01),
    k = new Fine(9576),
    s = 1.45;
  on(k, [0, 0.32 * s, 0], [0, -0.75, 0], () => KETTLE(k, s));
  yield* S.showing(k, K);
  const tip = [Math.cos(0.75) * 0.225 * s, 0.904 + (0.32 - 0.13) * s, Math.sin(0.75) * 0.225 * s];
  let lit = 0,
    on1 = 0;
  const c = S.w(0, 0, 0);
  return {
    root: S.root,
    spot: S.w(0, 1.2, 0.95),
    solids: [
      { x: c.x, z: c.z, hx: 0.24, hz: 0.24, a: pos.a || 0, y0: pos.y - 1, y1: pos.y + 1.2 },
      S.wall(px, -0.02, 0.2, 0.32, 0.42),
      S.wall(0.56, 0.3, 0.13, 0.13, 0.32)
    ],
    // now: it was lit already, in a saved game
    power(v, now) {
      on1 = v ? 1 : 0;
      if (now) lit = on1;
    },
    step(dt, T) {
      lit = ease(lit, on1, dt, 1.1);
      hot.visible = lit > 0.04;
      hot.position.z = -0.014 * (1 - lit); // it comes up from behind the bars
      const r = lit * lit;
      K.rotation.set(r * 0.011 * Math.sin(T * 31), 0, r * 0.013 * Math.sin(T * 27 + 1));
      K.position.y = 0.904 + r * 0.003 * Math.abs(Math.sin(T * 23));
    },
    draw(dot, T) {
      const n = small ? 5 : 10,
        q = 0.35 + 0.65 * lit;
      for (let i = 0; i < n; i++) {
        const u = (T * (0.28 + 0.2 * lit) + i / n) % 1;
        dot(
          S.w(
            tip[0] + u * (0.1 + 0.16 * lit) + 0.04 * Math.sin(u * 6 + i),
            tip[1] + u * 0.75,
            tip[2] + 0.08 * u + 0.04 * Math.cos(u * 5 + i)
          ),
          0.07 + 0.3 * u,
          0.92,
          0.9,
          0.88,
          0.2 * q * Math.sin(u * Math.PI)
        );
      }
      if (lit > 0.02) {
        dot(S.w(0, 0.46, 0.3), 0.95 + 0.06 * Math.sin(T * 9), 1, 0.48, 0.16, 0.42 * lit);
        for (let i = 0; i < 5; i++) {
          const u = (T * 0.16 + i / 5) % 1;
          dot(
            S.w(0.4 + 0.08 * u * Math.sin(i * 2 + u * 3), 1.86 + u * 1.1, -0.17),
            0.12 + 0.34 * u,
            0.5,
            0.48,
            0.54,
            0.14 * lit * Math.sin(u * Math.PI)
          );
        }
      }
    }
  };
}
export const makeTeaTent = paced(teaTentSteps);
export const makeStove = paced(stoveSteps);
