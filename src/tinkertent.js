// The tinkerer's tent: a ridge tent sewn out of whatever there was, a car door for a side door, a crooked chimney, and a lamp somebody still keeps burning.
import { paced } from './jestkit.js';
import * as THREE from 'three';
import { Ring, small } from './look.js';
import { on, clothing, rope, stormLamp, crateBox, tuftOf, plate } from './kit.js';
import { chain as links } from './trim.js';
import { body, ell, cap, sculpted, inside, hue, blend, sm, fleck } from './sculpt.js';
import { Fine, stand, ease } from './jestfolk.js';
import { smoke } from './jestfires.js';
const TAU = Math.PI * 2,
  POLE = '#8a6242',
  ROPE = '#cbb48a',
  CREAM = '#cfbd92',
  PATCH = ['#c9b78c', '#b5532f', '#2f8f8a', '#6f4a94', '#d9a03a', '#c9a878', '#a83a52', '#7f9a4a'];
const H = 2.66, // ridge
  E = 1.0, // where the roof meets the side wall
  WX = 1.72,
  Z0 = -1.72,
  Z1 = 1.6;
// how the roof hangs: u along the ridge, v from the ridge down. Pulled tight at the poles, loose in between
const roof = s => (u, v) => {
  if (s < 0) u = 1 - u; // so that the good side is outside on both
  const z = Z0 - 0.06 + u * (Z1 - Z0 + 0.2),
    // over the car door the edge is propped up into a little porch
    up = s > 0 ? sm(1.02, 0.6, Math.abs(z)) * sm(0.45, 1, v) : 0,
    sag = Math.sin(Math.PI * u) * (0.07 + 0.1 * v) + 0.05 * Math.sin(Math.PI * v) * (0.6 + 0.4 * Math.cos(u * 9)),
    wr = 0.011 * Math.sin(u * 34 + v * 5) * v;
  return [
    s * (0.02 + v * (WX + 0.1)) - s * sag * 0.45 * (1 - up) + 0.24 * up,
    H - v * (H - E + 0.04) - sag * 0.75 * (1 - up) + wr + 0.5 * up,
    z + 0.02 * Math.sin(v * 7)
  ];
};
// patchwork: which piece a spot belongs to, and what that piece looks like
const sewn = (NU, NV, seed) => {
  const cut = [];
  for (let j = 0; j < NV; j++)
    cut.push(Array.from({ length: NU - 1 }, (_, i) => (i + 1) / NU + 0.045 * Math.sin(i * 5.1 + j * 2.7 + seed)));
  const piece = (u, v) => {
    const j = Math.min(NV - 1, Math.floor(v * NV));
    let i = 0;
    while (i < NU - 1 && u > cut[j][i]) i++;
    return [i, j];
  };
  const col = (u, v) => {
    const [i, j] = piece(u, v),
      k = Math.floor(Math.abs(Math.sin(i * 12.9 + j * 78.2 + seed) * 437.5)) % 16,
      c = PATCH[k % 8];
    if (k > 11) return (Math.floor(u * 22) + Math.floor(v * 16)) % 2 ? '#cfc098' : c; // checked
    if (k > 9) return Math.floor(v * 30) % 3 ? c : '#cfc098'; // striped
    return c;
  };
  return { cut, col };
};
function* stitches(b, f, { cut }, NU, NV, sgn) {
  b.mt = 5;
  const P = (u, v) => {
    const p = new THREE.Vector3(...f(u, v)),
      n = new THREE.Vector3(...f(u + 0.01, v))
        .sub(p)
        .cross(new THREE.Vector3(...f(u, v + 0.01)).sub(p))
        .normalize();
    return p.addScaledVector(n, 0.026 * sgn).toArray();
  };
  const st = (u, v, du, dv) => b.beam(P(u - du, v - dv), P(u + du, v + dv), 0.0085, '#3a2c2a', { seg: 4 });
  cut.forEach((row, j) =>
    row.forEach(u => {
      for (let k = 0; k < 5; k++) st(u, (j + (k + 0.5) / 5) / NV, 0.011, 0.004);
    })
  );
  for (let j = 1; j < NV; j++) for (let k = 0; k < 30; k++) st((k + 0.5) / 30, j / NV, 0.002, 0.017);
}
const pole = (b, p, q, r, col = POLE) => {
  b.mt = 2;
  const d = q.map((v, i) => v - p[i]),
    k = t => p.map((v, i) => v + d[i] * t + (i === 1 ? 0 : 0.018 * Math.sin(t * 7 + p[0] * 3 + i)));
  b.tube([k(0), k(0.25), k(0.5), k(0.75), k(1)], r, r * 0.8, col, { per: 3, seg: 10, vary: 0.05 });
};
const lashing = (b, x, y, z, r, n = 6) => {
  b.mt = 5;
  for (let i = 0; i < n; i++)
    b.add(
      new Ring(r * (1 - 0.03 * (i % 2)), 0.014, 6, 20),
      ROPE,
      [x, y + (i - n / 2) * 0.024, z],
      [Math.PI / 2 + (i % 2 ? 0.25 : -0.25), (i % 3) * 0.2, 0]
    );
};
// the door of an orange car, hung in the side of a tent. Faces +z, its foot at y 0
function* carDoor(b) {
  const C = '#cf6224';
  const S = [
    body(
      [
        [-0.5, 0.05, 0.74, 0.1],
        [-0.46, 0.055, 0.8, 0.055],
        [0, 0.062, 0.82, 0.04],
        [0.44, 0.055, 0.82, 0.06],
        [0.5, 0.045, 0.78, 0.12]
      ],
      C,
      0.02,
      { ax: 0, pw: 5 }
    ),
    cap([-0.42, 0.53, 0.05], [0.44, 0.55, 0.05], 0.02, 0.02, C, 0.03),
    ell([0.33, 0.66, 0.07], [0.09, 0.035, 0.03], C, 0.02, { cut: 1 })
  ];
  yield* sculpted(b, S, 0.028, {
    box: [-0.58, -0.02, -0.12, 0.58, 0.92, 0.14],
    mt: 7,
    safe: 7,
    grain: 1,
    paint: (p, n, c) => {
      const k = fleck(p[0] * 4.2 + 2, p[1] * 4.2, 3);
      blend(c, hue('#6b3018'), 0.9 * sm(0.55, 0.9, k + 0.9 * sm(0.3, 0.06, p[1])));
      blend(c, hue('#a9abb3'), 0.7 * sm(1.35, 1.45, fleck(p[0] * 7, p[1] * 7, 1)));
      if (Math.abs(p[1] - 0.44) < 0.018 && p[2] > 0) blend(c, hue('#efe0bd'), 0.85);
    }
  });
  b.mt = 4;
  // frame round the glass, handle, hinges
  b.tube(
    [
      [-0.46, 0.8, 0],
      [-0.33, 1.24, 0],
      [-0.24, 1.3, 0],
      [0.38, 1.32, 0],
      [0.45, 1.26, 0],
      [0.47, 0.8, 0]
    ],
    0.03,
    0.03,
    '#8f4420',
    { per: 5, seg: 10 }
  );
  b.tube(
    [
      [0.26, 0.66, 0.06],
      [0.28, 0.672, 0.105],
      [0.38, 0.672, 0.105],
      [0.4, 0.66, 0.06]
    ],
    0.0125,
    0.0125,
    '#c6ccd2',
    { per: 4, seg: 9 }
  );
  b.add(new Ring(0.018, 0.006, 6, 16), '#c6ccd2', [0.43, 0.63, 0.065]);
  for (const y of [0.22, 0.66]) b.box(0.07, 0.11, 0.05, '#5d5a55', -0.53, y, 0, [0, 0, 0], { bevel: 0.01 });
  // the window: what is left of it, with tape
  const G = [
    [-0.43, 0.8],
    [0.44, 0.8],
    [0.42, 1.26],
    [0.37, 1.3],
    [0.06, 1.3],
    [-0.03, 1.13],
    [0.05, 1.05],
    [-0.07, 0.98],
    [-0.2, 1.16],
    [-0.33, 1.2]
  ];
  b.mt = 1;
  plate(b, G, -0.007, 0.007, '#7fb3b8', { vary: 0.02 });
  for (const [x, y, u, v] of [
    [-0.03, 1.13, 0.2, 0.86],
    [-0.07, 0.98, -0.25, 0.83],
    [0.05, 1.05, 0.38, 1.0],
    [0.19, 0.95, 0.32, 0.84]
  ])
    b.beam([x, y, 0.009], [u, v, 0.009], 0.0035, '#eef8f6', { seg: 4 });
  b.mt = 5;
  for (const [x, y, r] of [
    [0.2, 1.02, 0.5],
    [0.2, 1.02, -0.7]
  ])
    b.box(0.3, 0.04, 0.004, '#d8c48c', x, y, 0.011, [0, 0, r], { vary: 0.03 });
}
function* tinkerTentSteps(X, pos) {
  const S = stand(X, pos),
    b = new Fine(9540);
  const Lz = Z1 - Z0;
  // ---- the frame
  for (const z of [Z0, Z1]) {
    for (const s of [-1, 1]) pole(b, [s * (WX + 0.1), -0.05, z], [-s * 0.17, H + 0.34, z + s * 0.045], 0.052);
    lashing(b, 0, H + 0.04, z, 0.095);
  }
  yield;
  pole(b, [0.01, H + 0.045, Z0 - 0.22], [-0.01, H + 0.03, Z1 + 0.3], 0.048);
  // ---- the roof
  const nu = small ? 30 : 66,
    nv = small ? 16 : 32;
  for (const s of [-1, 1]) {
    const f = roof(s),
      q = sewn(6, 4, s * 3 + 5);
    b.mt = 5;
    yield* clothing(b, f, nu, nv, q.col, { th: 0.011, under: '#8a7a5c' });
    yield* stitches(b, f, q, 6, 4, 1);
    // the hem is torn: rags of it hang over the edge
    b.mt = 5;
    for (let i = 0; i < 17; i++) {
      const u = (i + 0.5) / 17,
        l = 0.07 + 0.11 * Math.abs(Math.sin(i * 4.3 + s)),
        w = 0.5 / 17;
      yield* clothing(
        b,
        (a, v) => {
          const p = f(u + (a - 0.5) * 2 * w * (1 - v * 0.55), 1);
          return [p[0] + s * 0.014 * Math.sin(v * 2.5), p[1] - v * l, p[2] + 0.012 * v * Math.sin(i * 3)];
        },
        3,
        4,
        q.col(u, 0.98),
        { th: 0.008, sway: 0.04 }
      );
      yield;
    }
    // the side wall, cream and grey with age, gathered; on the right it leaves a gap for the door
    // as high as the roof hangs there, so that it never shows through
    const under = z => {
      let y = E;
      const t = (z - Z0 + 0.06) / (Lz + 0.2);
      for (let i = 0; i <= 12; i++) {
        const p = f(s < 0 ? 1 - t : t, 0.8 + i / 60);
        if (Math.abs(p[0]) < WX) y = p[1];
      }
      return y - 0.015;
    };
    const wall = (z0, z1, c) =>
      clothing(
        b,
        (u, v) => {
          const z = z0 + u * (z1 - z0),
            top = under(z);
          return [
            s * (WX - 0.02 + 0.13 * v + 0.022 * Math.sin(z * 17 + v) * (0.35 + v)),
            top - v * (top - 0.01 + 0.015 * Math.sin(z * 11)),
            z
          ];
        },
        Math.round((small ? 9 : 16) * (z1 - z0)),
        small ? 5 : 9,
        (u, v) => (v > 0.84 ? '#8a7a5a' : Math.floor(u * (z1 - z0) * 2.2) % 3 === 1 ? '#cdb98c' : c),
        { th: 0.01, under: '#9a8a68' }
      );
    if (s < 0) yield* wall(Z0, Z1 + 0.06, CREAM);
    else {
      yield* wall(Z0, -0.66, CREAM);
      yield* wall(0.68, Z1 + 0.06, CREAM);
      for (const z of [-0.64, 0.66]) pole(b, [WX + 0.06, -0.05, z], [WX + 0.1, E + 0.41, z], 0.04, '#7a5236');
      b.mt = 2;
      b.beam([WX + 0.1, E + 0.4, -0.72], [WX + 0.1, E + 0.4, 0.74], 0.036, '#7a5236', { seg: 9 });
    }
    // ropes out to pegs
    for (const u of [0.02, 0.34, 0.67, 0.98]) {
      const p = f(u, 0.985),
        g = [s * 2.38, 0.06, p[2] + (u < 0.1 ? -0.16 : u > 0.9 ? 0.16 : 0)];
      b.mt = 4;
      b.add(new Ring(0.022, 0.006, 6, 14), '#c9a24a', [p[0], p[1] + 0.03, p[2]], [0, Math.PI / 2, 0]);
      rope(b, [p[0], p[1] + 0.03, p[2]], g, 0.05, 0.0125, ROPE, 6);
      b.mt = 2;
      b.beam([g[0] + s * 0.045, 0.15, g[2]], [g[0] - s * 0.05, -0.12, g[2]], 0.024, '#9a6a3e', { seg: 7, r2: 0.01 });
      b.mt = 5;
      b.add(new Ring(0.03, 0.011, 6, 14), ROPE, [g[0] + s * 0.01, 0.07, g[2]], [1.3, 0, 0]);
      yield;
    }
  }
  yield;
  // ---- the car door, under its own little porch of cloth
  yield* inside(
    b,
    f => on(b, [WX + 0.085, 0.02, 0.01], [0, Math.PI / 2, 0], () => on(b, [0, 0, 0], [0, 0, 0], f)),
    function* () {
      b.m.scale(new THREE.Vector3(1.14, 1.03, 1));
      yield* carDoor(b);
    }
  );
  yield;
  // ---- the back: closed, sewn from two sheets
  {
    const f = (u, v) => {
      const x = (u - 0.5) * 2,
        top = H - Math.abs(x) * (H - E) - 0.02;
      return [x * (WX + 0.06 * (1 - v)), v * top + 0.0, Z0 + 0.115 + 0.03 * Math.sin(x * 13) * (1 - v * 0.5)];
    };
    const q = sewn(5, 3, 11);
    b.mt = 5;
    yield* clothing(
      b,
      f,
      small ? 24 : 44,
      small ? 12 : 20,
      (u, v) =>
        Math.sin(u * 40) > 0.9
          ? '#a8946a'
          : q.col(u, v) === '#dccba2'
            ? '#c9b184'
            : Math.floor(u * 5) % 2
              ? '#8c7690'
              : '#b59a70',
      { th: 0.011 }
    );
    yield;
  }
  // ---- the front: two flaps, one tied back with a striped scarf, one hanging half open
  for (const s of [-1, 1]) {
    const open = s < 0 ? 0.56 : 0.5, // how far from the middle its inner edge ends
      g = (u, v) => {
        // u: 0 at the outside, 1 at the inner edge; v: 0 top
        const y = (1 - v) * H * 0.985,
          out = Math.min(WX + 0.04, (H - y) * ((WX + 0.02) / (H - E))),
          tie = s < 0 ? sm(0.1, 0.52, v) * (1 - 0.35 * sm(0.56, 1, v)) : sm(0.0, 0.9, v) * 0.62,
          inn = s < 0 ? 1.5 * sm(0.04, 0.55, v) - 0.3 * sm(0.57, 1, v) : (WX + 0.02) * open * tie * 1.18,
          x = out + (Math.min(inn, out) - out) * u;
        return [
          s * x,
          y,
          Z1 + 0.115 + (0.035 + 0.05 * tie) * Math.sin(u * 20 + v * 2) * (0.25 + 0.75 * v) + 0.05 * u * tie
        ];
      };
    b.mt = 5;
    yield* clothing(
      b,
      g,
      small ? 14 : 26,
      small ? 14 : 26,
      (u, v) =>
        u > 0.94 ? '#b5532f' : v > 0.93 ? '#8a7a5a' : Math.floor(u * 7) % 3 === (s < 0 ? 1 : 2) ? '#cdb98c' : CREAM,
      { th: 0.01, under: '#9a8a68' }
    );
    if (s < 0) {
      b.mt = 5;
      const P = [];
      for (let i = 0; i <= 14; i++) {
        const a = (i / 14) * TAU;
        P.push([-(1.6 + Math.cos(a) * 0.145), 1.19 + 0.02 * Math.sin(a * 2), Z1 + 0.14 + Math.sin(a) * 0.1]);
      }
      for (let i = 0; i < 14; i++) b.beam(P[i], P[i + 1], 0.024, i % 2 ? '#c9446a' : '#efe0bd', { seg: 8 });
    }
  }
  yield;
  // patches sewn on the front, and a hand-painted sign on the pole: ask first
  on(b, [1.0, 1.14, Z1 + 0.24], [0.05, 0, -0.07], () => {
    b.mt = 2;
    b.box(0.52, 0.17, 0.03, '#a87849', 0, 0.09, 0, [0, 0, 0.02], { bevel: 0.008 });
    b.box(0.48, 0.16, 0.03, '#96683e', 0.01, -0.085, 0.002, [0, 0, -0.03], { bevel: 0.008 });
    b.mt = 1;
    WORD(b, 'ASK', -0.17, 0.035, 0.105, '#f4e6c4', 0.021);
    WORD(b, 'FIRST', -0.205, -0.135, 0.095, '#f4e6c4', 0.021);
    b.mt = 5;
    rope(b, [-0.2, 0.17, 0], [0, 0.42, -0.06], 0, 0.008, ROPE, 2);
    rope(b, [0.2, 0.17, 0], [0, 0.42, -0.06], 0, 0.008, ROPE, 2);
  });
  yield;
  b.mt = 4;
  b.beam([0.975, 1.555, Z1 + 0.22], [0.975, 1.555, Z1 + 0.06], 0.009, '#4a4f58', { seg: 6 });
  // ---- the chimney: three bits of pipe that never agreed, through a tin plate in the roof
  const px = -0.92,
    pz = -0.72,
    py = H - (Math.abs(px) / (WX + 0.1)) * (H - E + 0.04) - 0.08;
  on(b, [px, py + 0.03, pz], [0, 0, 0.745], () => {
    b.mt = 4;
    b.box(0.46, 0.018, 0.44, '#8f9196', 0, 0.02, 0, [0, 0.05, 0], { bevel: 0.006 });
    for (const x of [-0.19, 0.19])
      for (const z of [-0.18, 0, 0.18]) b.blob(0.014, '#5a3a2a', x, 0.032, z, [1, 0.5, 1], { rough: 0 });
  });
  const pipe = [
    [px, 0.62, pz],
    [px, py + 0.34, pz],
    [px - 0.14, py + 0.6, pz + 0.05],
    [px - 0.11, py + 1.0, pz + 0.03]
  ];
  b.mt = 4;
  for (let i = 0; i < 3; i++)
    b.beam(pipe[i], pipe[i + 1], 0.083 - i * 0.003, ['#7a6a5e', '#9a5a38', '#6d655e'][i], { seg: 22, vary: 0.05 });
  for (const [p, d] of [
    [pipe[1], 0.02],
    [pipe[2], 0.35],
    [[px, 1.3, pz], 0]
  ]) {
    b.blob(0.0845, '#8a5138', ...p, [1, 1, 1], { rough: 0 });
    b.add(new Ring(0.086, 0.014, 7, 28), '#54504c', [p[0], p[1] - 0.05, p[2]], [Math.PI / 2, 0, 0]);
    yield;
  }
  on(b, pipe[3], [0.05, 0, 0.16], () => {
    for (let i = 0; i < 3; i++)
      b.beam(
        [Math.cos(i * 2.1) * 0.072, -0.02, Math.sin(i * 2.1) * 0.072],
        [Math.cos(i * 2.1) * 0.08, 0.1, Math.sin(i * 2.1) * 0.08],
        0.008,
        '#54504c',
        { seg: 5 }
      );
    b.add(new THREE.ConeGeometry(0.165, 0.1, 26, 1).toNonIndexed(), '#9a5a38', [0, 0.145, 0]);
    b.add(new Ring(0.163, 0.008, 6, 30), '#6d3a22', [0, 0.096, 0], [Math.PI / 2, 0, 0]);
  });
  yield;
  // ---- inside: a drum stove under the pipe, a bench with everything on it, a blueprint pinned to the cloth, a bedroll
  on(b, [px, 0, pz], 0.4, () => {
    b.mt = 7;
    b.cyl(0.235, 0.235, 0.46, '#5a4a48', 0, 0.35, 0, [0, 0, 0], { seg: 32 });
    b.mt = 4;
    for (const y of [0.13, 0.35, 0.57]) b.add(new Ring(0.238, 0.014, 7, 34), '#7a4a34', [0, y, 0], [Math.PI / 2, 0, 0]);
    for (let i = 0; i < 3; i++)
      b.beam(
        [Math.cos(i * 2.1) * 0.2, 0.14, Math.sin(i * 2.1) * 0.2],
        [Math.cos(i * 2.1) * 0.25, -0.02, Math.sin(i * 2.1) * 0.25],
        0.022,
        '#3f3a3a',
        { seg: 7 }
      );
    b.box(0.2, 0.17, 0.02, '#3f3a3a', 0, 0.34, 0.236, [0, 0, 0], { bevel: 0.01 });
    for (let i = 0; i < 4; i++)
      b.box(0.15, 0.014, 0.012, '#ff8a3a', 0, 0.29 + i * 0.034, 0.246, [0, 0, 0], { glow: 1.1, vary: 0 });
  });
  yield;
  on(b, [0.62, 0, -1.2], 0, () => {
    b.mt = 2;
    for (let i = 0; i < 3; i++)
      b.box(
        1.5,
        0.045,
        0.17,
        ['#a87849', '#8a5f38', '#96683e'][i],
        0,
        0.72,
        -0.18 + i * 0.18,
        [0, 0.008 * (i - 1), 0],
        { bevel: 0.01, vary: 0.06 }
      );
    for (const x of [-0.64, 0.64])
      for (const z of [-0.2, 0.2]) b.box(0.075, 0.72, 0.075, '#7d5533', x, 0.35, z, [0, 0, 0], { bevel: 0.01 });
    b.box(1.34, 0.09, 0.05, '#7d5533', 0, 0.63, 0.23, [0, 0, 0], { bevel: 0.01 });
    // a clock with its back off, cogs, jars of screws, a vice, a radio that is mostly wire
    b.mt = 4;
    on(b, [-0.3, 0.745, 0.05], 0.3, () => {
      b.cyl(0.12, 0.12, 0.07, '#b9853a', 0, 0.13, 0, [Math.PI / 2, 0, 0], { seg: 32 });
      b.add(new Ring(0.12, 0.013, 8, 32), '#d6a437', [0, 0.13, 0.036]);
      b.cyl(0.108, 0.108, 0.01, '#2c2220', 0, 0.13, 0.032, [Math.PI / 2, 0, 0], { seg: 28 });
      for (const [x, y, r] of [
        [-0.03, 0.15, 0.05],
        [0.04, 0.1, 0.035],
        [0.045, 0.17, 0.026]
      ])
        COG(b, x, y, 0.042, r, '#d6a437');
      for (const s of [-1, 1]) b.beam([s * 0.05, 0.03, 0], [s * 0.075, 0, 0.01], 0.01, '#8a6a30', { seg: 6 });
    });
    for (const [x, z, c] of [
      [0.1, -0.16, '#c9ced6'],
      [0.24, -0.14, '#d6a437'],
      [0.38, -0.17, '#b5532f']
    ]) {
      b.mt = 1;
      b.cyl(0.05, 0.05, 0.11, '#9fc4bd', x, 0.8, z, [0, 0, 0], { seg: 22 });
      b.cyl(0.0505, 0.0505, 0.055, c, x, 0.775, z, [0, 0, 0], { seg: 22 });
      b.mt = 4;
      b.cyl(0.053, 0.053, 0.02, '#8d8f96', x, 0.863, z, [0, 0, 0], { seg: 22 });
    }
    for (let i = 0; i < 7; i++)
      COG(
        b,
        0.02 + i * 0.07 + 0.01 * Math.sin(i * 9),
        0.752,
        0.1 + 0.04 * Math.sin(i * 5),
        0.02 + 0.012 * (i % 3),
        i % 2 ? '#c9ced6' : '#d6a437',
        1
      );
    b.mt = 7;
    b.box(0.25, 0.17, 0.13, '#2f8f8a', 0.6, 0.83, 0.0, [0, -0.35, 0], { bevel: 0.025 });
    b.mt = 4;
    for (const [q, c] of [
      [0, '#c23b3b'],
      [1, '#e0b02f'],
      [2, '#3f7fc4']
    ])
      b.tube(
        [
          [0.55 + q * 0.03, 0.91, 0],
          [0.5 + q * 0.06, 1.0 + q * 0.02, 0.04],
          [0.45 + q * 0.07, 0.9, 0.12],
          [0.42 + q * 0.06, 0.75, 0.14]
        ],
        0.006,
        0.006,
        c,
        { per: 5, seg: 6 }
      );
  });
  yield;
  {
    // the blueprint: white lines on blue, held with two pegs
    const q = (x, y, k = 0) => [0.28 + x, 1.5 + y, Z0 + 0.185 + k + 0.012 * Math.sin(x * 9)];
    b.mt = 5;
    yield* clothing(b, (u, v) => q((u - 0.5) * 0.92, (v - 0.5) * 0.62), 14, 6, '#2c5f9e', { th: 0.004, vary: 0.02 });
    b.mt = 1;
    const ln = L =>
      b.tube(
        L.map(([x, y]) => q(x, y, 0.009)),
        0.0045,
        0.0045,
        '#dff0ff',
        { per: 3, seg: 5 }
      );
    const ring = (x, y, r) =>
      ln(Array.from({ length: 17 }, (_, i) => [x + Math.cos((i / 16) * TAU) * r, y + Math.sin((i / 16) * TAU) * r]));
    ring(-0.2, 0, 0.17);
    ring(-0.2, 0, 0.05);
    for (let i = 0; i < 8; i++)
      ln([
        [-0.2 + Math.cos(i * 0.785) * 0.05, Math.sin(i * 0.785) * 0.05],
        [-0.2 + Math.cos(i * 0.785) * 0.17, Math.sin(i * 0.785) * 0.17]
      ]);
    yield;
    ln([
      [0.05, -0.2],
      [0.05, 0.05],
      [0.2, 0.18],
      [0.35, 0.05],
      [0.35, -0.2],
      [0.05, -0.2]
    ]);
    ln([
      [0.1, -0.05],
      [0.3, -0.05]
    ]);
    ln([
      [-0.03, 0],
      [0.05, 0]
    ]);
  }
  on(b, [-0.95, 0.13, 0.55], [0, 0.12, 0], () => {
    b.mt = 5;
    b.cyl(0.14, 0.14, 0.62, '#6f4a94', 0, 0, 0, [Math.PI / 2, 0, 0], { seg: 30 });
    for (const z of [-0.18, 0.18]) b.add(new Ring(0.143, 0.014, 7, 30), '#8a5a34', [0, 0, z]);
    const Q = [];
    for (let i = 0; i <= 44; i++)
      Q.push([Math.cos(i * 0.44) * 0.003 * (44 - i), Math.sin(i * 0.44) * 0.003 * (44 - i), 0.313]);
    b.tube(Q, 0.006, 0.006, '#3f2a5a', { per: 1, seg: 5 });
  });
  crateBox(b, 0.42, -1.1, 0, 1.15, 0.25);
  // ground sheet
  b.mt = 5;
  yield* clothing(
    b,
    (u, v) => [(u - 0.5) * 3.2, 0.018 + 0.006 * Math.sin(u * 21) * Math.sin(v * 17), Z0 + 0.1 + v * (Lz + 0.05)],
    20,
    20,
    (u, v) =>
      u < 0.06 || u > 0.94 || v > 0.94
        ? '#7a5a3a'
        : (Math.floor(u * 10) + Math.floor(v * 10)) % 2
          ? '#9a7a52'
          : '#8a6a46',
    { th: 0.007 }
  );
  yield;
  // ---- outside by the door flap: chains, a cog as big as a plate, a horseshoe, a bell
  b.mt = 4;
  for (const [x, l, k] of [
    [-1.42, 0.5, 0],
    [-1.55, 0.34, 1],
    [-1.3, 0.3, 2]
  ]) {
    const y = H - (Math.abs(x) + 0.05) * ((H - E) / WX) + 0.24,
      z = Z1 + 0.2;
    b.beam([x, y, z + 0.005], [x, y - 0.02, Z1 - 0.02], 0.009, '#4a4f58', { seg: 6 });
    links(b, [x, y, z], [x, y - l, z], ['#8d8f96', '#8a5138', '#c9a24a'][k], 0.022);
    if (k === 0) COG(b, x, y - l - 0.12, z, 0.1, '#a8603a');
    if (k === 1)
      b.add(new Ring(0.055, 0.016, 8, 24, 4.5), '#8d8f96', [x, y - l - 0.06, z], [0, 0, -0.68 - Math.PI / 2 + 1.57]);
    if (k === 2) COG(b, x, y - l - 0.07, z, 0.055, '#d6a437');
    yield;
  }
  // what grows round a tent nobody moves
  for (const [x, z] of [
    [-1.98, 1.35],
    [-1.98, -0.2],
    [-1.95, -1.4],
    [1.98, -1.15],
    [1.98, 1.3],
    [-0.6, -1.9],
    [0.9, -1.92],
    [1.55, 1.86]
  ])
    tuftOf(b, x, 0, z, 9, 0.3);
  yield;
  yield* S.showing(b);
  // ---- the lamp, swinging a little under the ridge
  const lamp = S.group(0.05, H - 0.02, 0.95),
    l = new Fine(9545);
  l.mt = 5;
  l.beam([0, 0.05, 0], [0, -0.42, 0], 0.008, ROPE, { seg: 6 });
  stormLamp(l, 0, -0.38, 0, 0.55, 1.5);
  yield* S.showing(l, lamp);
  let bright = 0.6,
    want = 0.6;
  return {
    root: S.root,
    spot: S.w(0, 1.2, 1.15),
    // where the Hooded Kid stands, looking out
    place: { ...(({ x, z }) => ({ x, z }))(S.w(-0.12, 0, -0.1)), a: pos.a || 0 },
    solids: [
      S.wall(-WX - 0.04, (Z0 + Z1) / 2, 0.09, Lz / 2 + 0.05, 1.1),
      S.wall(WX + 0.04, (Z0 + Z1) / 2, 0.1, Lz / 2 + 0.05, 1.3),
      S.wall(0, Z0, WX + 0.05, 0.09, 2.2),
      S.wall(-1.28, Z1 + 0.05, 0.48, 0.1, 1.7),
      S.wall(1.3, Z1 + 0.05, 0.46, 0.1, 1.7),
      S.wall(0.62, -1.2, 0.78, 0.3, 0.76),
      S.wall(px, pz, 0.24, 0.24, 1.2),
      S.wall(-1.05, 0.85, 0.28, 0.52, 0.42)
    ],
    power(v) {
      want = v ? 1 : 0.6;
    },
    step(dt, T) {
      bright = ease(bright, want, dt, 2);
      lamp.rotation.set(0.035 * Math.sin(T * 1.1), 0, 0.05 * Math.sin(T * 0.83));
    },
    draw(dot, T) {
      const k = bright * (0.92 + 0.08 * Math.sin(T * 9) * Math.sin(T * 5.3));
      dot(S.w(0.05, H - 0.64, 0.95), 1.7, 1, 0.7, 0.34, 0.42 * k);
      dot(S.w(px + 0.1, 0.35, pz + 0.24), 0.7, 1, 0.45, 0.15, 0.25 * k);
      smoke(dot, S, T, 1, pipe[3][0], pipe[3][1] + 0.2, pipe[3][2], 6, 1.7, 0.8);
    }
  };
}
// a cog standing (or lying) with real teeth
export const COG = (b, x, y, z, r, col, flat = 0) => {
  const P = [],
    n = Math.max(7, Math.round(r * 130));
  for (let i = 0; i < n; i++)
    for (const [u, k] of [
      [0.0, 0.84],
      [0.2, 1],
      [0.5, 1],
      [0.7, 0.84]
    ]) {
      const a = ((i + u) / n) * TAU;
      P.push([Math.cos(a) * r * k, Math.sin(a) * r * k]);
    }
  const hole = k =>
    Array.from({ length: 14 }, (_, i) => [Math.cos((-i / 14) * TAU) * r * k, Math.sin((-i / 14) * TAU) * r * k]);
  const mt = b.mt;
  b.mt = 4;
  on(b, [x, y, z], flat ? [-Math.PI / 2, 0, 0] : [0, 0, 0], () =>
    plate(b, P, 0, Math.max(0.005, r * 0.16), col, { holes: [hole(0.28)], vary: 0.05 })
  );
  b.mt = mt;
};
// painted capitals, brush strokes as round little beams
const LET = {
  A: [
    [
      [0, 0],
      [0.4, 1],
      [0.8, 0]
    ],
    [
      [0.17, 0.38],
      [0.63, 0.38]
    ]
  ],
  S: [
    [
      [0.72, 0.86],
      [0.4, 1],
      [0.08, 0.8],
      [0.2, 0.55],
      [0.6, 0.42],
      [0.72, 0.18],
      [0.38, 0],
      [0.04, 0.14]
    ]
  ],
  K: [
    [
      [0, 0],
      [0, 1]
    ],
    [
      [0.7, 1],
      [0.04, 0.45]
    ],
    [
      [0.25, 0.6],
      [0.74, 0]
    ]
  ],
  F: [
    [
      [0, 0],
      [0, 1],
      [0.7, 1]
    ],
    [
      [0, 0.53],
      [0.55, 0.53]
    ]
  ],
  I: [
    [
      [0.2, 0],
      [0.2, 1]
    ]
  ],
  R: [
    [
      [0, 0],
      [0, 1],
      [0.55, 0.96],
      [0.66, 0.74],
      [0.5, 0.52],
      [0, 0.48]
    ],
    [
      [0.3, 0.5],
      [0.72, 0]
    ]
  ],
  T: [
    [
      [0, 1],
      [0.78, 1]
    ],
    [
      [0.39, 1],
      [0.39, 0]
    ]
  ],
  E: [
    [
      [0.68, 1],
      [0, 1],
      [0, 0],
      [0.7, 0]
    ],
    [
      [0, 0.52],
      [0.52, 0.52]
    ]
  ]
};
export const WORD = (b, w, x, y, h, col, z) => {
  for (const ch of w) {
    for (const L of LET[ch])
      for (let i = 1; i < L.length; i++)
        b.beam(
          [x + L[i - 1][0] * h * 0.8, y + L[i - 1][1] * h, z],
          [x + L[i][0] * h * 0.8, y + L[i][1] * h, z],
          h * 0.075,
          col,
          { seg: 6, vary: 0.02 }
        );
    x += h * (ch === 'I' ? 0.46 : 0.84);
  }
};
export const makeTinkerTent = paced(tinkerTentSteps);
