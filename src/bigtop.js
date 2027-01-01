// The big top: pink and cream canvas over a skeleton of poles, torn open on one side, big enough to walk into.
// Inside there is a ring with sawdust, benches that go up, and the king pole, with footholds nailed to it all the way to the nest and its antenna.
// Built about its middle on the ground; the door looks along +z. Nothing stands further out than 9.6.
import * as THREE from 'three';
import { Turned } from './look.js';
import { plate, rope, moss } from './kit.js';
import { corr } from './yard.js';
import { at, board, floor, nail, slabOf, rim, pillow } from './trim.js';
import * as J from './jestkit.js';
import { Ring, cloth } from './jestkit.js';
const { TAU, PI, PINK, CREAM, BLUE, RED, GOLD, IRON, CORD, WOOD, fray } = J;
export const BIGTOP = { R: 7.2, eave: 4.3, crown: 2, H: 10.5, peg: 9.1, N: 24, door: 0.2 };
const { R, eave: E, crown: CR, H, N, door: DW } = BIGTOP,
  cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)),
  DA = TAU / N,
  // the curve of the roof, out from the middle
  roofY = r => E + 4.6 * (1 - Math.min(1, r / R) ** 1.5) + 0.7 * Math.exp(-r / 1.6),
  P = (t, r, y) => [Math.sin(t) * r, y, Math.cos(t) * r],
  odd = k => ((k % 2) + 2) % 2,
  hueOf = k => (odd(k) ? CREAM : PINK),
  // what the weather did: bleached at the top, brown where the water stands, green and muddy at the foot
  ROOFC = [
    ['#e0919b', '#d77f8c', '#d27786', '#c26f78', '#a8655f'],
    ['#f5ead0', '#efdfbe', '#ebd9b4', '#dcc69b', '#bda477']
  ],
  WALLC = [
    ['#cf7583', '#d77f8c', '#cd7481', '#b2666c', '#8d5b50', '#6f5a3e'],
    ['#e6d4af', '#efdfbe', '#e8d6b0', '#cdb78b', '#a38e62', '#7c7148']
  ],
  // in so many small steps that you never see one
  worn = (C, k, E) => {
    const q = C[odd(k)].map(c => new THREE.Color(c)),
      memo = {};
    return (u, v) => {
      const w = cl(
        v + 0.05 * Math.sin(u * 5 + k * 1.7) + 0.022 * Math.sin(u * 17 + k) + 0.012 * Math.sin(u * 31 + v * 9)
      );
      let i = 0;
      while (i < E.length - 2 && w > E[i + 1]) i++;
      const t = Math.round(cl((w - E[i]) / (E[i + 1] - E[i])) * 9);
      return (memo[i * 10 + t] ||=
        '#' +
        q[i]
          .clone()
          .lerp(q[i + 1], t / 9)
          .getHexString());
    };
  },
  roofC = k => worn(ROOFC, k, [0, 0.2, 0.7, 0.86, 1]),
  wallC = k => worn(WALLC, k, [0, 0.15, 0.55, 0.78, 0.92, 1]),
  INNER = k => ({ th: 0.016, under: odd(k) ? '#cdb58c' : '#b0606d' }),
  VL = (...a) => new THREE.Vector2(...a);
// the big tear: between these two lines (0 at the crown, 1 at the eave) there is no canvas
const TEAR = { c: 0.78, w: 0.6 },
  tear = t => {
    const u = (t - TEAR.c) / TEAR.w;
    if (Math.abs(u) >= 1) return null;
    const w = (1 - u * u) ** 0.42;
    return [0.52 - 0.4 * w + 0.075 * w * fray(t * 3.1, 1), 0.52 + 0.33 * w + 0.07 * w * fray(t * 2.7, 4)];
  },
  // the canvas hangs a little between its rafters, and is never quite still-looking
  roof = (t, v) => {
    const r = CR + v * (R + 0.02 - CR),
      sag = 0.5 + 0.5 * Math.cos(t * (N / 2)),
      m = Math.sin(PI * Math.min(1, v * 1.05));
    return P(
      t,
      r,
      roofY(r) - sag * 0.17 * m + 0.018 * Math.sin(t * 31 + v * 9) * m + 0.03 * Math.sin(v * 13 + t * 5) * m
    );
  },
  wall = (t, v) => {
    const fold = 0.5 + 0.5 * Math.cos(t * (N / 2)),
      r =
        R +
        0.05 +
        0.16 * v * v +
        (0.09 * Math.sin(t * 48) + 0.05 * Math.sin(t * 77 + v * 4)) * (0.25 + 0.75 * v) -
        0.1 * fold * Math.sin(PI * v);
    return P(t, r, E - v * (E + 0.12));
  };
// the way up: [angle as the climb counts it, radius, height, what it is]. A tub, then whatever could be nailed to a pole
const A0 = PI / 2,
  UPS = [
    ['tub', 1.95],
    ['boards', 1.3],
    ['sign', 1.28],
    ['stool', 1.25],
    ['deck', 1.3],
    ['boards', 1.28],
    ['lid', 1.25],
    ['sign', 1.28],
    ['deck', 1.35],
    ['boards', 2.05]
  ].map(([k, r], i) => {
    const a = A0 + i * 1.2;
    return {
      k,
      a,
      r,
      y: 0.72 + i * 0.98,
      x: Math.cos(a) * r,
      z: Math.sin(a) * r,
      R: k === 'deck' ? 0.78 : k === 'tub' ? 0.72 : 0.64
    };
  });
const TIERS = [
    { y: 0.5, r: 5.35 },
    { y: 0.98, r: 6.12 }
  ],
  B0 = 0.72;
function* canvas(b) {
  b.mt = 5;
  // the roof, one gore after the other
  yield;
  for (let k = 0; k < N; k++) {
    yield;
    const t0 = k * DA,
      T = u => t0 + (1 - u) * DA,
      f = (u, v) => roof(T(u), v),
      c = roofC(k),
      hole = [0, 0.25, 0.5, 0.75, 1].some(u => tear(T(u)));
    if (!hole)
      J.piece(
        b,
        f,
        () => 0,
        () => 1,
        10,
        18,
        c,
        INNER(k)
      );
    else {
      J.piece(
        b,
        f,
        () => 0,
        u => tear(T(u))?.[0] ?? 0.52,
        22,
        14,
        c,
        INNER(k)
      );
      J.piece(
        b,
        f,
        u => tear(T(u))?.[1] ?? 0.52,
        () => 1,
        22,
        12,
        c,
        INNER(k)
      );
    }
    // the seam between two gores, sewn double
    yield;
    b.tube(
      [0.03, 0.2, 0.4, 0.6, 0.8, 1]
        .filter(v => !tear(t0) || v < tear(t0)[0] || v > tear(t0)[1])
        .slice(0, tear(t0) ? 2 : 6)
        .map(v => {
          const p = roof(t0, v);
          p[1] += 0.018;
          return p;
        }),
      0.014,
      0.014,
      '#c9a795',
      { per: 3 }
    );
  }
  // rags left hanging round the tear
  yield;
  for (let i = 0; i < 9; i++) {
    yield;
    const t = TEAR.c - TEAR.w * 0.86 + (i / 8) * TEAR.w * 1.72,
      q = tear(t),
      p = roof(t, q[0] - 0.012),
      w = 0.2 + 0.12 * ((i * 5) % 4) * 0.3,
      l = 0.45 + 0.28 * ((i * 7) % 3);
    yield;
    at(b, ...p, t, () =>
      cloth(
        b,
        (u, v) => [
          (0.5 - u) * w * (1 - v * 0.85) + 0.05 * Math.sin(v * 5 + i),
          -v * l,
          0.16 * (1 - v) * v + 0.04 * Math.sin(v * 6 + u * 3 + i)
        ],
        5,
        10,
        hueOf(Math.floor(t / DA)),
        { th: 0.01, sway: 0.06 }
      )
    );
  }
  // the wall, with a door, two long rips, and a side that hangs in tatters
  const SLIT = { 20: [0.66, 0.2], 18: [0.55, 0.13], 9: [0.7, 0.16] },
    low = (k, t) => (k >= 3 && k <= 5 ? 0.8 + 0.11 * fray(t * 4.4, k) : 0.985 + 0.03 * Math.min(0, fray(t * 5, k)));
  yield;
  for (let k = 0; k < N; k++) {
    yield;
    const c = wallC(k),
      t0 = k * DA,
      go = (a, e, lo, hi, nu = 12, nv = 14) => {
        const T = u => e + (a - e) * u;
        J.piece(
          b,
          (u, v) => wall(T(u), v),
          u => lo(T(u)),
          u => hi(T(u)),
          nu,
          nv,
          c,
          INNER(k)
        );
      },
      D = t => Math.abs(t > PI ? t - TAU : t);
    if (k === 0 || k === N - 1) {
      const d = k ? TAU - DW : DW,
        top = t => 0.295 + 0.13 * (D(t) / DW) ** 2.4 + 0.012 * fray(t * 6, 2);
      go(k ? d : 0, k ? TAU : d, () => 0, top, 12, 6);
      go(
        k ? t0 : d,
        k ? d : DA,
        () => 0,
        t => low(k, t),
        5
      );
    } else if (SLIT[k]) {
      const [v, h] = SLIT[k],
        g = (t, s) =>
          v + s * h * Math.max(0, Math.sin(PI * cl(((t - t0) / DA) * 1.5 - 0.25))) ** 1.6 * (1 + 0.25 * fray(t * 9, s));
      go(
        t0,
        t0 + DA,
        () => 0,
        t => g(t, -1),
        20,
        10
      );
      go(
        t0,
        t0 + DA,
        t => g(t, 1),
        t => low(k, t),
        20,
        8
      );
    } else
      go(
        t0,
        t0 + DA,
        () => 0,
        t => low(k, t)
      );
  }
  // scallops round the eave, hanging over the wall
  yield;
  for (let k = 0; k < N; k++) {
    yield;
    const gone = k === 4 ? 0.35 : 1;
    yield;
    cloth(
      b,
      (u, v) => {
        const t = (k + 1 - u) * DA,
          d = 0.26 + gone * 0.5 * Math.sin(PI * u) ** 0.65 + (k % 5 === 2 ? 0.05 * fray(u * 3, k) : 0);
        return P(t, R + 0.07 + 0.13 * Math.sin(v * 2.2) + 0.02 * Math.sin(u * 9 + k), E + 0.06 - v * d);
      },
      12,
      7,
      hueOf(k + 1),
      { th: 0.014, under: '#b98a7c', sway: 0.02 }
    );
  }
  const Q = [];
  for (let i = 0; i <= 96; i++) Q.push(P((i / 96) * TAU, R + 0.1, E + 0.07));
  b.tube(Q, 0.035, 0.035, CORD, { per: 1 });
  // the door flaps, drawn back and tied
  yield;
  for (const s of [-1, 1]) {
    yield;
    cloth(
      b,
      (u, v) => {
        const g = Math.exp(-(((v - 0.52) / 0.2) ** 2)),
          x0 = s * (DW - 0.17 * (1 - v) ** 1.5 * (1 - 0.3 * g)),
          x1 = s * (DW + 0.075),
          q = s > 0 ? 1 - u : u,
          t = (q < 0 ? 0 : x0 + (x1 - x0) * q) * (1 - g * 0.0),
          mid = s * (DW + 0.045),
          tt = t + (mid - t) * g * 0.72,
          y0 = 3.02 - 0.55 * Math.min(1, Math.abs(t / DW)) ** 2.4;
        return P(
          tt,
          R + 0.2 + 0.16 * Math.sin(v * 3) + 0.05 * Math.sin(u * 21) * (1 - 0.5 * g),
          y0 - v * (y0 - 0.06 - 0.05 * Math.sin(u * 8))
        );
      },
      22,
      18,
      (u, v) => (v > 0.93 ? '#a78b62' : '#c8ab7c'),
      { th: 0.014, under: PINK, sway: 0.012 }
    );
    const p = P(s * (DW + 0.045), R + 0.36, 1.48);
    yield;
    at(b, ...p, s * DW, () => {
      for (let i = 0; i < 3; i++)
        b.add(new Ring(0.17, 0.02, 7, 22), CORD, [0, i * 0.036, 0], [PI / 2 + 0.1 * i, 0, 0], [1, 1.15, 1]);
      b.tube(
        [
          [0.1, 0, 0.17],
          [0.13, -0.2, 0.22],
          [0.1, -0.46, 0.2]
        ],
        0.018,
        0.014,
        CORD,
        { per: 3 }
      );
    });
  }
  // patches
  const fr = (u, v) => roof(-u, v),
    fw = (u, v) => wall(-u, v);
  J.mend(b, fr, -0.03, 0.6, 0.15, 0.17, '#e0b06a', 1, 1);
  J.mend(b, fr, -6.02, 0.8, 0.2, 0.17, '#7d9fa6', 1, 2);
  J.mend(b, fr, -4.6, 0.55, 0.24, 0.2, '#c98a4a', 1, 3);
  J.mend(b, fr, -2.3, 0.7, 0.2, 0.22, '#b9a2c4', 1, 4);
  J.mend(b, fw, -0.5, 0.48, 0.12, 0.17, '#6d93b5', 1, 4);
  J.mend(b, fw, -5.62, 0.42, 0.13, 0.2, '#e0b06a', 1, 5);
  J.mend(b, fw, -2.9, 0.45, 0.16, 0.24, '#7d9fa6', 1, 6);
  // two great blue sheets were pulled over the hole and slid down: they lie on the canvas and hang over the eave
  const sheet = (t, w, v0, l, col, k) =>
    cloth(
      b,
      (u, v) => {
        const flat = (1 - v0) * (R - CR) * 1.18,
          s = v * (flat + l * (1 + 0.1 * fray(u * 2.6, k))),
          T =
            t +
            (0.5 - u) * w * (1 - 0.13 * Math.max(0, s - flat) * (1 - 0.3 * Math.sin(u * 9))) +
            0.02 * Math.sin(v * 6 + k),
          wr = 0.045 * Math.sin(u * 24 + k) + 0.03 * Math.sin(u * 41 + v * 5);
        if (s < flat) {
          const q = roof(T, v0 + ((1 - v0) * s) / flat + 0.02 * fray(u * 2, k) * (1 - s / flat));
          return [q[0], q[1] + 0.07 + Math.abs(wr) * 0.8, q[2]];
        }
        const d = s - flat;
        return P(
          T,
          R + 0.1 + 0.17 * Math.sin(Math.min(1.57, d * 5)) + wr * (0.5 + d) + 0.06 * d,
          E + 0.13 - Math.max(0, d - 0.06)
        );
      },
      26,
      34,
      (u, v) =>
        v > 0.94 + 0.03 * Math.sin(u * 23) ? '#2f5f86' : Math.sin(u * 17 + v * 11 + k) > 0.93 ? '#5c93bd' : col,
      { th: 0.014, sway: 0.015 }
    );
  sheet(1.16, 0.27, 0.66, 2.35, BLUE, 1);
  sheet(0.47, 0.2, 0.8, 1.55, '#4a86b8', 4);
  // moss where water stands: on the eave and in the folds of the roof
  yield;
  for (const [t, v, r] of [
    [0.02, 0.95, 0.42],
    [0.2, 0.985, 0.3],
    [5.75, 0.94, 0.5],
    [5.2, 0.97, 0.36],
    [3.9, 0.9, 0.55],
    [2.7, 0.95, 0.5],
    [1.62, 0.93, 0.4]
  ]) {
    const p = roof(t, v);
    at(b, p[0], p[1] + 0.1, p[2], t, () => moss(b, 0, 0, 0, r, r * 0.6, 0.09), Math.atan(0.95));
  }
}
function* skeleton(b) {
  // twelve rafters on twelve wall posts, hoops across them, a ring at the crown
  for (let i = 0; i < N / 2; i++) {
    yield;
    const t = (i + 0.5) * DA * 2;
    J.trunk(b, P(t, R - 0.12, -0.2), P(t, R - 0.12, E - 0.02), 0.085, { k: i * 1.7, bend: 0.006, stubs: 1 });
    b.mt = 2;
    yield;
    b.tube(
      [CR - 0.03, 3.2, 4.6, 6, R - 0.05].map(r =>
        P(t, r, roofY(r) - 0.13 - (r < 2.1 ? 0 : 0.03 * Math.sin(r * 3 + i)))
      ),
      0.07,
      0.08,
      i % 3 ? '#6f4d31' : '#7d5a3c',
      { per: 4, vary: 0.05 }
    );
    J.wound(b, ...[P(t, R - 0.12, E - 0.3)].flatMap(p => [p[0], p[1], p[1] + 0.22, p[2]]), 0.085, 0.015);
  }
  yield;
  for (const [r, w] of [
    [3.25, 0.045],
    [4.6, 0.05],
    [5.95, 0.05],
    [R - 0.1, 0.055]
  ]) {
    const Q = [];
    for (let i = 0; i <= 72; i++)
      Q.push(P((i / 72) * TAU, r + 0.02 * Math.sin(i * 1.3), roofY(r) - 0.215 + 0.012 * Math.sin(i * 2.1)));
    b.mt = 2;
    b.tube(Q, w, w, '#63432b', { per: 1, vary: 0.05 });
  }
  b.mt = 4;
  b.add(new Ring(CR, 0.06, 10, 64), IRON, [0, roofY(CR) - 0.04, 0], [PI / 2, 0, 0]);
  for (let i = 0; i < 6; i++) {
    const t = (i / 6) * TAU + 0.2;
    b.mt = 5;
    rope(b, P(t, CR, roofY(CR)), P(t, 0.17, 9.75), 0.03, 0.022, CORD, 5);
  }
  J.wound(b, 0, 9.6, 9.95, 0, 0.17, 0.022);
  // six poles that lean out to carry the roof half way
  yield;
  for (let i = 0; i < 6; i++) {
    yield;
    const t = ((i + 0.5) / 6) * TAU,
      p = P(t, 4.5, -0.1),
      q = P(t, 4.62, roofY(4.6) - 0.24);
    J.trunk(b, p, q, 0.1, { k: i * 2.9, bend: 0.005, stubs: 2 });
    J.wound(b, p[0] * 1.022, q[1] - 0.25, q[1] - 0.02, p[2] * 1.022, 0.088, 0.017);
    J.wound(b, p[0] * 1.006, 1.35, 1.6, p[2] * 1.006, 0.1, 0.014, i % 2 ? '#a93b41' : '#3f79ad');
  }
  // what somebody put over the hole: blue sheets, a tin panel, a plank
  const hang = (t, r, w, l1, l2, c, k, s = 0) => J.drape(b, P(t, r, roofY(r) - 0.2), t, w, l1, l2, c, { k, slope: s });
  hang(0.72, 4.6, 2.1, 0.55, 1.9, BLUE, 1);
  hang(1.05, 3.25, 1.3, 1.25, 1.1, '#376b9b', 3);
  b.mt = 7;
  yield;
  {
    const t = 0.36,
      r = 5.15;
    yield;
    at(
      b,
      ...P(t, r, roofY(r) + 0.1),
      t,
      () => corr(b, -0.65, 0.65, -0.85, 0.85, ['#a5583a', '#8d9aa0'], { sheet: 0.65, pitch: 0.16, deep: 0.04 }),
      -PI / 2 + 0.66
    );
  }
  yield;
  for (let i = 0; i < 12; i++) {
    yield;
    const t = (i + 0.5) * DA * 2,
      far = Math.abs(t) < 0.3 || t > TAU - 0.3 ? t + (t > PI ? -0.07 : 0.07) : t;
    J.guy(b, P(t, R + 0.1, E + 0.05), P(far, BIGTOP.peg - 0.1 * (i % 3), 0), {
      loose: i === 2 || i === 7,
      sag: 0.08 + 0.05 * (i % 3)
    });
  }
  yield;
  for (const [t, r] of [
    [0.36, 0.5],
    [1.55, 0.6],
    [2.4, 0.42],
    [3.5, 0.6],
    [4.35, 0.45],
    [5.2, 0.62],
    [5.85, 0.4]
  ])
    J.overgrown(b, ...(([x, , z]) => [x, z])(P(t, R + 0.35, 0)), r, t);
}
const star = (r, k = 0) =>
  Array.from({ length: 10 }, (_, i) => [
    Math.sin((i / 10) * TAU + k) * r * (i % 2 ? 0.44 : 1),
    Math.cos((i / 10) * TAU + k) * r * (i % 2 ? 0.44 : 1)
  ]);
// a round wooden tub to stand on: staves, two hoops, stars
const tub = (b, r, h, c1, c2) => {
  b.mt = 7;
  const n = 14,
    w = TAU / n;
  for (let i = 0; i < n; i++) {
    const O = [
      [r * 0.82, 0],
      [r * 0.84, 0.02],
      [r, h - 0.1],
      [r + 0.03, h - 0.07],
      [r + 0.03, h - 0.015],
      [r + 0.01, h],
      [0, h]
    ].map(q => VL(...q));
    b.add(
      new THREE.LatheGeometry(O, 3, i * w, w * 0.965),
      i % 2 ? c1 : c2,
      [0, 0, 0],
      [0, 0, 0],
      [1, 1, 1],
      0,
      0,
      0.06
    );
  }
  b.mt = 4;
  for (const t of [0.14, 0.72])
    b.add(new Ring(r * (0.845 + 0.16 * t), 0.022, 7, 44), '#8d8778', [0, h * t, 0], [PI / 2, 0, 0], [1, 1, 1.6]);
  b.mt = 2;
  for (let i = 0; i < 5; i++) {
    const X = (i - 2) * r * 0.37,
      L = Math.sqrt(r * r * 0.9 - X * X) * 2;
    at(b, X, h + 0.022, 0, PI / 2, () => board(b, L, r * 0.35, 0.03, WOOD[i % 4], { split: 0.2 }));
  }
};
const ball = (b, x, y, z, r, tilt, cols) =>
  at(
    b,
    x,
    y,
    z,
    tilt,
    () => {
      b.mt = 7;
      for (let i = 0; i < 8; i++)
        b.add(
          new THREE.SphereGeometry(r, 5, 22, (i / 8) * TAU, TAU / 8),
          cols[i % cols.length],
          [0, 0, 0],
          [0, 0, 0],
          [1, 1, 1],
          0,
          0,
          0.03
        );
      b.mt = 1;
      for (const s of [-1, 1]) b.blob(r * 0.16, GOLD, 0, s * r * 0.985, 0, [1, 0.25, 1], { rough: 0, vary: 0 });
    },
    0.9
  );
const club = (b, c) => {
  b.mt = 7;
  b.add(
    new Turned(
      [
        [0, 0],
        [0.05, 0],
        [0.085, 0.12],
        [0.1, 0.22],
        [0.085, 0.34],
        [0.045, 0.47],
        [0.032, 0.66],
        [0.042, 0.7],
        [0.02, 0.73],
        [0, 0.73]
      ].map(q => VL(...q)),
      20
    ),
    CREAM
  );
  for (const [y, r] of [
    [0.19, 0.1],
    [0.25, 0.1],
    [0.5, 0.041]
  ])
    b.add(new Ring(r, 0.012, 7, 24), c, [0, y, 0], [PI / 2, 0, 0], [1, 1, 2]);
};
function* inside(b) {
  // sawdust, thick in the ring and thin where people walked
  b.mt = 9;
  const O = [];
  for (let i = 0; i < 60; i++) {
    const t = (i / 60) * TAU;
    O.push([Math.sin(t) * (R - 0.25 + 0.1 * Math.sin(t * 9)), Math.cos(t) * (R - 0.25 + 0.1 * Math.sin(t * 7))]);
  }
  at(b, 0, 0.05, 0, 0, () => slabOf(b, O, 0.5, '#b08a5a', { vary: 0.04 }));
  yield;
  b.add(
    new Turned(
      [
        [0, 0.17],
        [1.6, 0.15],
        [2.8, 0.11],
        [3.7, 0.055],
        [3.8, 0.02]
      ].map(q => VL(...q)),
      48
    ),
    '#d2ab72',
    [0, 0, 0],
    [0, 0, 0],
    [1, 1, 1],
    0,
    0,
    0.05
  );
  // the ring: curved blocks, painted by turns, with a gap in front of the door
  const M = 22,
    w = (TAU - 0.5) / M;
  yield;
  for (let i = 0; i < M; i++) {
    yield;
    if (i === 5) continue; // one rolled off years ago
    const t = 0.25 + i * w,
      h = 0.44 + 0.015 * Math.sin(i * 3);
    b.mt = 7;
    const Q = [
      [3.72, 0],
      [3.7, h - 0.07],
      [3.74, h],
      [4.02, h + 0.01],
      [4.1, h - 0.05],
      [4.1, 0]
    ].map(q => VL(...q));
    yield;
    b.add(
      new THREE.LatheGeometry(Q.reverse(), 8, t, w * 0.97),
      i % 2 ? CREAM : RED,
      [0, 0, 0],
      [0, 0, 0],
      [1, 1, 1],
      0,
      0,
      0.06
    );
    yield;
    for (const e of [0, 1])
      (plate(
        at0(b, t + w * 0.97 * e),
        Q.map(q => [q.x, q.y]),
        -0.01,
        0.01,
        i % 2 ? '#d8c6a4' : '#8d3036',
        { bevel: 0 }
      ),
        (b.m = b.m0));
    b.mt = 7;
    yield;
    for (const [r, s] of [
      [4.1, 0],
      [3.7, PI]
    ])
      at(b, ...P(t + w / 2, r, 0.22), t + w / 2 + s, () =>
        plate(b, star(0.12, 0.1 * (i % 3)), 0, 0.02, i % 2 ? '#3f79ad' : GOLD, { bevel: 0.005 })
      );
  }
  // benches going up, all the way round but for the door
  const n = 20,
    d = (TAU - B0 * 2) / n;
  yield;
  for (let i = 0; i <= n; i++) {
    yield;
    const t = B0 + i * d;
    b.mt = 2;
    const leg = (r, y0, r1, y1, k) => b.tube([P(t, r, y0), P(t, r1, y1)], k, k * 0.9, '#5f4029', { per: 1 });
    leg(5.2, -0.1, 5.24, 0.43, 0.05);
    leg(6.0, -0.1, 6.0, 0.91, 0.055);
    leg(6.45, -0.1, 6.4, 0.91, 0.055);
    leg(5.05, 0.42, 6.1, 0.42, 0.045);
    leg(5.85, 0.9, 6.5, 0.9, 0.045);
    leg(6.45, 0.05, 5.3, 0.4, 0.03);
    if (i === n) break;
    yield;
    TIERS.forEach((q, j) => {
      const m = t + d / 2,
        L = d * q.r;
      for (const e of [-0.13, 0.13]) {
        if ((i * 3 + j) % 17 === 5 && e > 0) continue;
        const painted = (i * 7 + j * 3 + (e > 0 ? 1 : 0)) % 4;
        const broke = (i * 5 + j * 2) % 23 === 9;
        at(
          b,
          ...P(m, q.r + e, q.y),
          m,
          () =>
            board(
              b,
              L + 0.1,
              0.25,
              0.075,
              painted < 2 ? ['#b5484b', '#4f8f90'][(i + j) % 2] : WOOD[(i + j * 2 + (e > 0 ? 1 : 0)) % 4],
              { split: broke ? 1 : 0.35 }
            ),
          (b.R() - 0.5) * 0.03
        );
      }
    });
  }
  // left behind on the benches
  at(b, ...P(2.5, 5.35, 0.58), 2.2, () => pillow(b, 0.44, 0.15, 0.38, '#3d8f8c', GOLD));
  at(b, ...P(3.9, 6.12, 1.06), 4, () => pillow(b, 0.42, 0.15, 0.4, RED, CREAM));
  J.drape(b, P(3.3, 6.12, 0.99), 3.3, 0.8, 0.28, 0.5, '#8a5aa0', { r: 0.25, k: 4 });
  // in the ring
  ball(b, -2.35, 0.68, -1.35, 0.56, 0.5, [RED, CREAM, '#3f79ad', GOLD]);
  ball(b, 2.75, 0.34, -1.1, 0.24, 2, ['#3d8f8c', CREAM]);
  at(b, 2.1, 0.1, -2.1, 0.5, () => tub(b, 0.5, 0.5, '#3f79ad', CREAM));
  [
    [1.9, 0.625, -2.25, 0.2, 0],
    [2.3, 0.625, -2, 0, 0.1]
  ].forEach(([x, y, z, a], i) => at(b, x, y, z, a, () => club(b, i ? RED : '#3d8f8c')));
  at(b, 1.25, 0.24, -2.65, 2.2, () => club(b, GOLD), PI / 2);
  // a hoop that was jumped through, on its stand
  yield;
  at(b, -2.5, 0.08, 1.05, 0.75, () => {
    b.mt = 4;
    b.add(new Ring(0.62, 0.032, 10, 56), IRON, [0, 1.42, 0]);
    b.mt = 5;
    for (let i = 0; i < 12; i++) {
      const u = (i / 12) * TAU;
      at(b, Math.cos(u) * 0.62, 1.42 + Math.sin(u) * 0.62, 0, 0, () =>
        cloth(
          b,
          (p, q) => [(0.5 - p) * 0.1, -0.03 - q * (0.1 + 0.05 * (i % 3)), 0.03 * Math.sin(p * 4 + q * 5 + i)],
          4,
          5,
          i % 2 ? '#e0702e' : GOLD,
          { th: 0.006, sway: 0.08 }
        )
      );
    }
    b.mt = 4;
    b.beam([0, 0.03, 0], [0, 0.82, 0], 0.035, IRON, { seg: 12 });
    for (let i = 0; i < 3; i++)
      b.beam([0, 0.16, 0], [Math.cos(i * 2.09) * 0.42, 0.01, Math.sin(i * 2.09) * 0.42], 0.028, IRON, { seg: 9 });
  });
  // a trapeze, tied up out of the way at one end
  yield;
  {
    const y = roofY(3.25) - 0.25,
      a = P(5.35, 3.25, y),
      c = P(5.7, 3.25, y);
    b.mt = 5;
    const e = [a[0] * 0.98, 3.1, a[2]],
      g = [c[0], 3.45, c[2] * 0.95];
    rope(b, a, e, 0, 0.018, CORD, 4);
    rope(b, c, g, 0, 0.018, CORD, 4);
    b.mt = 2;
    b.beam([e[0] - 0.1, 3.08, e[2] - 0.02], [g[0] + 0.1, 3.48, g[2] + 0.02], 0.032, '#a87849', { seg: 12 });
    for (const q of [e, g]) J.wound(b, q[0], q[1] - 0.03, q[1] + 0.05, q[2], 0.04, 0.012);
  }
}
// draw on a wall that stands along the radius at angle t (a ring block's end)
function at0(b, t) {
  b.m0 = b.m;
  const g = b.m;
  b.m = (g ? g.clone() : new THREE.Matrix4()).multiply(new THREE.Matrix4().makeRotationY(t - PI / 2));
  return b;
}
function* pole(b) {
  J.trunk(b, [0, -0.3, 0], [0, H + 0.1, 0], 0.21, { k: 2, bend: 0.0012, stubs: 5, thin: 0.72, col: '#7d5a3c' });
  // paint that once ran round it from top to bottom
  b.mt = 7;
  const Q = [];
  for (let i = 0; i <= 190; i++) {
    const u = i / 190,
      r = 0.214 * (1 - 0.28 * u);
    Q.push([Math.cos(u * 42) * r, 0.25 + u * 8.9, Math.sin(u * 42) * r]);
  }
  b.tube(Q, 0.026, 0.022, '#c56f78', { per: 1, vary: 0.1 });
  yield;
  for (const s of UPS) {
    yield;
    const r0 = 0.2 * (1 - 0.027 * s.y);
    if (s.k === 'tub') {
      at(b, s.x, 0.02, s.z, 0.3, () => tub(b, s.R, s.y - 0.045, RED, CREAM));
      continue;
    }
    // everything hangs on two arms and two struts, tied and nailed
    yield;
    at(b, 0, s.y, 0, -s.a, () => {
      const o = s.r + s.R * 0.62;
      b.mt = 2;
      for (const e of [-1, 1]) {
        b.tube(
          [
            [-0.14, -0.13, e * 0.19],
            [o * 0.5, -0.125, e * 0.21],
            [o, -0.12, e * 0.24]
          ],
          0.05,
          0.042,
          '#5f4029',
          { per: 2 }
        );
        b.tube(
          [
            [r0 * 0.6, -0.98 - (s.r > 2 ? 0.25 : 0), e * 0.12],
            [o * 0.45, -0.52, e * 0.17],
            [o * 0.82, -0.14, e * 0.22]
          ],
          0.042,
          0.036,
          '#6b4a2e',
          { per: 2 }
        );
      }
      b.mt = 5;
      for (let i = 0; i < 4; i++)
        b.add(
          new Ring(r0 + 0.035, 0.022, 7, 24),
          CORD,
          [0, -0.19 + i * 0.045, 0],
          [PI / 2 + 0.16 * (i % 2 ? 1 : -1), 0, 0],
          [1, 1.5, 1]
        );
      for (let i = 0; i < 3; i++)
        b.add(
          new Ring(r0 + 0.02, 0.019, 7, 24),
          CORD,
          [0, -0.96 - (s.r > 2 ? 0.25 : 0) + i * 0.04, 0],
          [PI / 2 + 0.12 * (i % 2 ? 1 : -1), 0, 0],
          [1, 1.2, 1]
        );
    });
    yield;
    at(b, s.x, s.y, s.z, -s.a, () => {
      if (s.k === 'boards') floor(b, 0.56, 0.58, WOOD, { n: 3, h: 0.07, i: s.a | 0, loose: 0.09, bear: 0 });
      else if (s.k === 'deck') {
        floor(b, 0.74, 0.78, ['#a87849', '#8a5f38', '#b98a55'], { n: 4, h: 0.075, bear: 0 });
        for (const e of [-1, 1])
          ((b.mt = 5),
            b.tube(
              [
                [0.66, 0.02, e * 0.7],
                [0.3, 0.06, e * 0.74],
                [-0.2, 0.03, e * 0.7]
              ],
              0.02,
              0.02,
              CORD,
              { per: 3 }
            ));
      } else if (s.k === 'sign') {
        // a road sign that says which way the circus was
        const c = s.y > 5 ? '#d8a62e' : '#c8553d',
          O = [];
        b.mt = 7;
        for (let i = 0; i < 32; i++) {
          const u = (i / 32) * TAU,
            f = v => Math.sign(v) * Math.abs(v) ** 0.45 * 0.6;
          O.push([f(Math.cos(u)), f(Math.sin(u))]);
        }
        slabOf(b, O, 0.035, c);
        at(b, 0, 0.006, 0, 0.4, () =>
          slabOf(
            b,
            [
              [-0.34, -0.1],
              [0.02, -0.1],
              [0.02, -0.24],
              [0.36, 0],
              [0.02, 0.24],
              [0.02, 0.1],
              [-0.34, 0.1]
            ],
            0.012,
            '#fff3dc'
          )
        );
        for (const e of [-1, 1]) for (const g of [-1, 1]) nail(b, e * 0.43, g * 0.43, 0.026, '#8d8778', 0.002);
        b.mt = 2;
        for (const e of [-0.3, 0.3])
          at(b, e, -0.035, 0, PI / 2, () => board(b, 1.06, 0.12, 0.05, '#7d5533', { nails: 0 }));
      } else if (s.k === 'stool') {
        at(b, 0, 0.0, 0, 0, () => pillow(b, 1.16, 0.15, 1.16, '#3f79ad', CREAM, { button: 0 }));
        b.mt = 2;
        b.cyl(0.52, 0.5, 0.05, '#8a5f38', 0, -0.1, 0, [0, 0, 0], { seg: 32 });
      } else {
        // the lid of a barrel
        b.mt = 2;
        for (let i = 0; i < 5; i++) {
          const X = (i - 2) * 0.245;
          at(b, X, 0, 0, PI / 2, () =>
            board(b, Math.sqrt(0.64 * 0.64 - X * X) * 2, 0.235, 0.06, WOOD[(i * 3) % 4], { split: 0.15, nails: 0 })
          );
        }
        rim(b, 0.645, -0.03, 0.03, '#8d8778', 10);
      }
    });
  }
}
// the nest on top of the pole, and what the kids hope somebody far away can hear
function* nest(b) {
  const r = 1.34;
  b.mt = 2;
  yield;
  for (let i = 0; i < 8; i++) {
    const X = (i - 3.5) * 0.33;
    at(b, X, H, 0, PI / 2, () =>
      board(b, Math.sqrt(r * r - X * X) * 2 + 0.02, 0.315, 0.06, WOOD[(i * 3) % 4], { split: 0.3 })
    );
  }
  for (const a of [0, PI / 2]) at(b, 0, H - 0.065, 0, a, () => board(b, r * 1.9, 0.14, 0.11, '#5f4029', { nails: 0 }));
  yield;
  for (let i = 0; i < 6; i++)
    b.tube(
      [P(i * 1.05, 0.15, H - 1), P(i * 1.05, 0.6, H - 0.62), P(i * 1.05, r * 0.86, H - 0.14)],
      0.045,
      0.04,
      '#6b4a2e',
      { per: 2 }
    );
  J.wound(b, 0, H - 1.1, H - 0.9, 0, 0.16, 0.022);
  // a rail woven of rope, open where you come up
  const last = UPS[UPS.length - 1],
    up = Math.atan2(last.x, last.z),
    gap = 0.55,
    K = 9,
    S = i => up + gap + (i / K) * (TAU - gap * 2);
  for (let i = 0; i <= K; i++) {
    J.trunk(b, P(S(i), r - 0.05, H - 0.16), P(S(i), r + 0.02, H + 0.82), 0.038, { stubs: 1, k: i, bend: 0.01 });
    for (const y of [0.3, 0.55, 0.78])
      J.wound(b, ...(([x, , z]) => [x, H + y - 0.02, H + y + 0.02, z])(P(S(i), r - 0.01, 0)), 0.034, 0.012);
  }
  b.mt = 5;
  for (const y of [0.3, 0.55, 0.78]) {
    const Q = [];
    for (let i = 0; i <= K * 4; i++) Q.push(P(S(i / 4), r - 0.01, H + y - 0.045 * Math.sin((PI * (i % 4)) / 4)));
    b.tube(Q, 0.02, 0.02, CORD, { per: 2 });
  }
  yield;
  for (let k = 0; k < 16; k++)
    cloth(
      b,
      (u, v) =>
        P(
          ((k + 1 - u) / 16) * TAU,
          r + 0.06 + 0.06 * Math.sin(v * 2),
          H - 0.03 - v * (0.17 + 0.24 * Math.sin(PI * u) ** 0.65)
        ),
      8,
      5,
      k % 2 ? CREAM : PINK,
      { th: 0.01, sway: 0.03 }
    );
}
// the antenna: a thing of its own, so it can stay dark while the tent is lit
function* mast(b) {
  const r = 1.34,
    last = UPS[UPS.length - 1],
    up = Math.atan2(last.x, last.z),
    top = H + 3.95;
  b.mt = 4;
  b.beam([0, H, 0], [0, H + 2, 0], 0.045, '#8d9096', { seg: 14 });
  b.beam([0, H + 1.9, 0], [0, top, 0], 0.03, '#a9abb3', { seg: 12 });
  for (const y of [1.9, 1.98]) b.add(new Ring(0.05, 0.014, 7, 20), '#5d5a55', [0, H + y, 0], [PI / 2, 0, 0]);
  for (let i = 0; i < 3; i++)
    rope(b, [0, H + 2.28, 0], P(up + PI / 3 + i * 2.09, r - 0.02, H + 0.8), 0.02, 0.01, '#8d9096', 4);
  // a rake head, forks and coat hangers on a broomstick
  yield;
  at(b, 0, H + 3.15, 0, 0.55, () => {
    b.mt = 2;
    b.beam([-0.75, 0, 0], [1.25, 0.04, 0], 0.026, '#a87849', { seg: 12 });
    J.wound(b, 0, -0.06, 0.08, 0, 0.04, 0.014);
    b.mt = 4;
    for (let i = 0; i < 8; i++) {
      const X = -0.66 + i * 0.255,
        L = 0.62 - i * 0.055;
      b.tube(
        [
          [X, -0.05 + X * 0.02, -L],
          [X + 0.015, 0.03, -L * 0.4],
          [X, 0.035 + X * 0.02, 0],
          [X - 0.01, 0.03, L * 0.5],
          [X, -0.03, L]
        ],
        0.012,
        0.01,
        i % 3 ? '#b9bcc4' : '#a5583a',
        { per: 3 }
      );
      b.blob(0.022, '#5d5a55', X, 0.035 + X * 0.02, 0, [1, 1, 1], { rough: 0 });
    }
  });
  // a dish that used to be an umbrella
  yield;
  at(
    b,
    0.02,
    H + 2.38,
    0.1,
    0.5,
    () => {
      b.mt = 7;
      const O = [];
      for (let i = 0; i <= 9; i++) O.push(VL((i / 9) * 0.62, 0.34 * (i / 9) ** 2));
      for (let i = 0; i < 8; i++)
        b.add(
          new THREE.LatheGeometry(O, 6, (i / 8) * TAU, TAU / 8),
          i % 2 ? CREAM : '#3d8f8c',
          [0, 0, 0],
          [0, 0, 0],
          [1, 1, 1],
          0,
          0,
          0.04
        );
      for (let i = 0; i < 8; i++)
        b.add(
          new THREE.LatheGeometry(O.map(q => VL(q.x, q.y - 0.012)).reverse(), 6, (i / 8) * TAU, TAU / 8),
          '#8d9096'
        );
      b.mt = 4;
      b.add(new Ring(0.62, 0.014, 7, 48), '#5d5a55', [0, 0.34, 0], [PI / 2, 0, 0]);
      for (let i = 0; i < 8; i++) {
        const u = (i / 8) * TAU;
        b.tube(
          [0, 3, 6, 9].map(j => [Math.sin(u) * O[j].x, O[j].y + 0.012, Math.cos(u) * O[j].x]),
          0.008,
          0.008,
          '#5d5a55',
          { per: 2 }
        );
      }
      b.beam([0, 0, 0], [0, 0.56, 0], 0.014, '#8d9096', { seg: 9 });
      b.cyl(0.05, 0.05, 0.13, '#c9574f', 0, 0.56, 0, [0, 0, 0], { seg: 18 });
      for (const q of [-0.05, 0.05]) b.add(new Ring(0.05, 0.007, 6, 20), '#d9d4c8', [0, 0.56 + q, 0], [PI / 2, 0, 0]);
    },
    1.05
  );
  // the lamp in its jar, and the pink flag the tent always had
  b.mt = 4;
  b.cyl(0.075, 0.06, 0.05, '#8d9096', 0, top, 0, [0, 0, 0], { seg: 20 });
  b.mt = 1;
  yield;
  b.add(
    new Turned(
      [
        [0.055, 0],
        [0.085, 0.03],
        [0.09, 0.13],
        [0.06, 0.18],
        [0.02, 0.2],
        [0, 0.2]
      ].map(q => VL(...q)),
      24
    ),
    '#e2503c',
    [0, top + 0.02, 0],
    [0, 0, 0],
    [1, 1, 1],
    0,
    0.35,
    0.02
  );
  b.mt = 5;
  yield;
  cloth(
    b,
    (u, v) => {
      const q = 1 - 0.55 * u;
      return [
        0.03 + u * 0.95 + 0.04 * fray(v * 3, 2) * u,
        top - 0.12 - v * 0.42 * q - 0.16 * u * u,
        0.1 * Math.sin(u * 6) * u
      ];
    },
    16,
    8,
    '#d77f8c',
    { th: 0.008, sway: 0.16 }
  );
  // a wire goes down to the radio in its bag
  b.mt = 1;
  yield;
  b.tube(
    [
      [0.03, H + 2.6, 0.03],
      [-0.08, H + 1.7, 0.06],
      [0.05, H + 0.9, 0.05],
      [-0.18, H + 0.35, -0.12],
      [-0.5, H + 0.25, -0.5]
    ],
    0.012,
    0.012,
    '#2b2a2d',
    { per: 4 }
  );
  yield;
  at(b, -0.56, H + 0.17, -0.56, 0.8, () => {
    pillow(b, 0.44, 0.32, 0.26, '#7d6a48', '#3a2f2e', { button: 0 });
    b.mt = 4;
    b.beam([0.15, 0.1, 0], [0.24, 0.62, -0.04], 0.008, '#d9d4c8', { seg: 7 });
    b.mt = 1;
    b.cyl(0.07, 0.07, 0.025, '#2c2a2e', -0.07, 0, 0.135, [PI / 2, 0, 0], { seg: 20 });
    b.add(new Ring(0.07, 0.01, 7, 26), '#c8cad0', [-0.07, 0, 0.145]);
  });
}
const aerial = J.light(function* (X, o) {
  const S = J.stand(X, o),
    tip = S.w(0, H + 4.07, 0),
    v = new THREE.Vector3(),
    b = J.build(9906);
  yield* mast(b);
  yield* S.show(b);
  let on = 0,
    k = 0;
  return {
    root: S.root,
    // in the nest, at the height of whoever stands there
    spot: S.w(0, H + 2.3, 0),
    tip,
    power(w, now) {
      on = w ? 1 : 0;
      if (now) k = on;
    },
    step(dt) {
      k += (on - k) * (1 - Math.exp(-dt * 1.1));
    },
    draw(dot, T) {
      if (k < 0.02) return;
      const bl = Math.max(0, Math.sin(T * 2.4)) ** 3;
      dot(tip, 0.9 + 1.6 * bl, 1, 0.3, 0.22, (0.35 + 0.65 * bl) * k);
      // what it sends: three rings that open and fade
      for (let q = 0; q < 3; q++) {
        const u = (T * 0.33 + q / 3) % 1;
        for (let i = 0; i < 14; i++) {
          const g = (i / 14) * TAU + q;
          dot(
            v.set(tip.x + Math.cos(g) * (0.3 + u * 3.4), tip.y + 0.25 * u, tip.z + Math.sin(g) * (0.3 + u * 3.4)),
            0.24,
            1,
            0.55,
            0.45,
            0.5 * (1 - u) ** 2 * k
          );
        }
      }
    }
  };
});
function* bigTop(X, o) {
  const S = J.stand(X, o),
    { x, z, y, a = 0 } = o,
    lamps = [];
  {
    const b = J.build(9901);
    yield* canvas(b);
    yield* S.show(b);
  }
  {
    const b = J.build(9902);
    yield* skeleton(b);
    yield* S.show(b);
  }
  yield;
  {
    const b = J.build(9903);
    yield* inside(b);
    // six strings from the crown to the eave, and one over the door
    for (let i = 0; i < 6; i++) {
      const t = (i / 6) * TAU + 0.02;
      lamps.push(...J.bulbs(b, P(t, CR - 0.02, roofY(CR) - 0.12), P(t, R - 0.3, E - 0.2), 0.55, 8));
    }
    lamps.push(
      ...J.bulbs(b, P(-0.3, R + 0.42, 3.55), P(0.3, R + 0.42, 3.55), 0.12, 9, {
        cols: ['#ffdf9a', '#ff9a8a', '#ffe9b8', '#9fd8d0']
      })
    );
    J.pennants(b, P(0.52, 4.5, 4.6), P(2.62, 4.5, 4.6), 0.5, 15);
    J.pennants(b, P(3.67, 4.5, 4.6), P(4.71, 4.5, 4.6), 0.3, 9, { k: 3 });
    yield* S.show(b);
  }
  yield;
  {
    const b = J.build(9904);
    yield* pole(b);
    yield* nest(b);
    yield* S.show(b);
  }
  const antenna = yield* aerial.steps(X, { ...o, edge: 4.8 });
  const wl = lamps.map(p => S.w(...p)),
    solids = [S.post(0, 0, 0.24, -1, H - 0.2)];
  // the wall, as posts side by side, with the door left open
  for (let t = DW + 0.065; t < TAU - DW - 0.06; t += (TAU - DW * 2 - 0.13) / 50)
    solids.push(S.post(...(([p, , q]) => [p, q])(P(t, R + 0.42, 0)), 0.64, -1, E + 0.1));
  let on = 0,
    k = 0;
  // what your feet find: sawdust, the ring, the benches, the nest, and the canvas itself if you come down on it
  const ground = (px, py, pz) => {
    const [lx, lz] = S.local(px, pz),
      r = Math.hypot(lx, lz),
      Y = py - y;
    if (r > R + 0.1) return -99;
    const t = Math.atan2(lx, lz),
      L = [];
    if (r > CR) {
      const q = tear((t + TAU) % TAU),
        u = (r - CR) / (R - CR);
      if (!q || u < q[0] || u > q[1]) L.push(roofY(r) - 0.05);
    }
    if (r < 1.36) L.push(H);
    L.push(r < 3.7 ? 0.17 - 0.12 * (r / 3.7) ** 2 : 0.05);
    const d = Math.abs(t);
    if (r > 3.7 && r < 4.1 && d > 0.25) L.push(0.44);
    if (d > B0) for (const q of TIERS) if (Math.abs(r - q.r) < 0.27) L.push(q.y);
    let h = -99;
    for (const q of L) if (q <= Y + 0.02 && q > h) h = q;
    return h > -90 ? y + h : -99;
  };
  const c = Math.cos(a),
    s = Math.sin(a),
    R2 = (px, pz) => [px * c + pz * s, pz * c - px * s];
  const api = {
    stand: S,
    root: S.root,
    spot: S.w(0, 1.2, R + 2),
    solids,
    half: [9.6, 9.6],
    floor: ground,
    // hand this to makeClimb: the way up the king pole, with its flags, its clock and what you say at the top
    course: {
      id: 'bigtop',
      name: 'The king pole',
      x,
      z,
      gy: y,
      seed: 9905,
      steps: UPS.map((q, i) => {
        const [px, pz] = R2(q.x, q.z);
        return {
          k: 'deck',
          x: px,
          y: q.y,
          z: pz,
          R: q.R,
          ...(i === 4 ? { cp: 1, say: 'Half way. You can see who never cleaned the benches.' } : {}),
          ...(i === 8 ? { cp: 1, say: 'Through the crown. Now it is only wind.' } : {})
        };
      }),
      H,
      top: [0, 0, 1.3],
      foot: R2(0, 3.1),
      reach: 7,
      far: 45,
      drop: 2.2,
      caps: 80,
      flag: '#d77f8c',
      core: [],
      look(b) {
        // everything is drawn with the tent; only the knot at the bottom belongs to the climb
        J.wound(b, 0, 0.5, 0.62, 0, 0.21, 0.02, '#a93b41');
      },
      skin() {},
      hint: 'Somebody nailed the whole circus to this pole. Hop from one thing to the next.',
      won: t => `The nest, in ${t} seconds. From here you see the whole carnival, and it sees you.`
    },
    lamps: wl,
    // the antenna in the nest, with a spot, power, step and draw of its own
    antenna,
    power(w, now) {
      on = w ? 1 : 0;
      if (now) k = on;
    },
    step(dt) {
      k += (on - k) * (1 - Math.exp(-dt * 1.1));
    },
    draw(dot, T) {
      if (k < 0.02) return;
      wl.forEach((p, i) => cl(k * 60 - i) > 0 && J.glow(dot, p, T, i, cl(k * 60 - i)));
    }
  };
  return api;
}
export const makeBigTop = J.light(bigTop);
