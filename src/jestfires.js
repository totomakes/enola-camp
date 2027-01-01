// The fires of Jesterday: the pit in the plaza, and the burn barrels. Cold iron and charred wood until somebody lights them.
import { paced } from './jestkit.js';
import * as THREE from 'three';
import { Turned, Ring, small } from './look.js';
import { flame, flameMat } from './fire.js';
import { on, tuftOf } from './kit.js';
import { ell, cap, chain, sculpt, hue, blend, sm, fleck } from './sculpt.js';
import { Fine, stand, ease } from './jestfolk.js';
const TAU = Math.PI * 2;
const mats = () => [
  flameMat([1.5, 0.16, 0.01], [3.1, 0.85, 0.07], [4.2, 2.5, 0.6], { wild: 0.85, spd: 1.25 }),
  flameMat([1.2, 0.1, 0.01], [2.6, 0.6, 0.05], [3.6, 1.8, 0.35], { wild: 1.05, spd: 1.55 })
];
// flames that grow when it is lit and sink when it goes out. L: [which, width, height, x, y, z]
export const blaze = (S, L) => {
  const M = mats(),
    T = L.map(([m, w, h, x, y, z]) => {
      const f = flame(M[m], w, h, x, y, z);
      f.visible = false;
      S.root.add(f);
      return { f, w, h };
    });
  let on = 0,
    k = 0;
  return {
    get k() {
      return k;
    },
    // now: it was lit already, in a saved game
    set(v, now) {
      on = v ? 1 : 0;
      if (now) k = on;
    },
    step(dt, T0) {
      k = ease(k, on, dt, on ? 1.6 : 2.4);
      T.forEach(({ f, w, h }, i) => {
        f.visible = k > 0.02;
        const q = k * (1 + 0.1 * Math.sin(T0 * 5.1 + i * 2) + 0.06 * Math.sin(T0 * 11.3 + i));
        f.scale.set(w * (0.55 + 0.45 * k), Math.max(0.001, h * q), w * (0.55 + 0.45 * k));
      });
      for (const m of M) m.uniforms.k.value = 0.25 + 0.3 * k;
    }
  };
};
// what flies out of a fire
export const embers = (dot, S, T, k, x, y, z, r, n, up) => {
  for (let i = 0; i < n; i++) {
    const u = (T * (0.28 + 0.05 * (i % 4)) + i * 0.377) % 1,
      a = i * 2.4 + u * 2.2;
    dot(
      S.w(x + Math.cos(a) * r * (0.4 + u), y + u * up, z + Math.sin(a) * r * (0.4 + u)),
      0.055 * (1 - u * 0.6),
      1,
      0.55 - 0.25 * u,
      0.15,
      k * Math.sin(u * Math.PI)
    );
  }
};
// grey breath when it is only warm
export const smoke = (dot, S, T, k, x, y, z, n, up, s = 1) => {
  for (let i = 0; i < n; i++) {
    const u = (T * 0.13 + i / n) % 1;
    dot(
      S.w(x + Math.sin(u * 4 + i) * 0.1 * s * u, y + u * up, z + Math.cos(u * 3 + i * 2) * 0.1 * s * u),
      (0.18 + 0.5 * u) * s,
      0.5,
      0.48,
      0.55,
      k * 0.13 * Math.sin(u * Math.PI)
    );
  }
};
// a piece of firewood, black where it has burned. burnt: 0..1, from the far end
export const firelog = (b, p, q, r, burnt = 0.6, col = '#7a5238') => {
  const d = q.map((v, i) => v - p[i]),
    L = Math.hypot(...d),
    B = [0, 1, 2].map(i => Math.min(p[i], q[i]) - r * 1.5),
    T = [0, 1, 2].map(i => Math.max(p[i], q[i]) + r * 1.5),
    ph = b.R() * 9;
  sculpt(
    b,
    [
      chain(
        [p, p.map((v, i) => v + d[i] * 0.5 + (i === 1 ? r * 0.18 : r * 0.1)), q],
        [r, r * 0.96, r * 0.82],
        col,
        r * 0.3
      )
    ],
    Math.max(0.02, r * 0.27),
    {
      box: [...B, ...T],
      mt: burnt > 0.3 ? 2 : 8, // what has burned grows no moss
      grain: 1,
      safe: 7,
      bump: (x, y, z) =>
        r * 0.09 * Math.sin((x + z) * (2.4 / r) + Math.sin(y * 9 + ph) * 2) * Math.sin(y * (2.9 / r) + ph),
      paint: (k, n, c) => {
        const t = ((k[0] - p[0]) * d[0] + (k[1] - p[1]) * d[1] + (k[2] - p[2]) * d[2]) / (L * L),
          e = Math.abs(n.x * d[0] + n.y * d[1] + n.z * d[2]) / L;
        if (e > 0.75 && t < 0.3) blend(c, hue('#c99a63'), 0.8);
        const a = sm(1 - burnt - 0.12, 1 - burnt + 0.12, t + 0.05 * Math.sin(k[1] * 40));
        blend(c, hue('#1f1a1c'), 0.94 * a);
        blend(c, hue('#8d8a8c'), 0.5 * a * sm(0.9, 1.5, fleck(k[0] * 14, k[1] * 14, k[2] * 14)));
      }
    }
  );
};
// ------------------------------------------------------------------ the plaza fire pit: fits a circle of 2.4
function* plazaFire(X, pos) {
  const S = stand(X, pos),
    b = new Fine(9500);
  // ash and black earth, hollow in the middle
  sculpt(
    b,
    [
      ell([0, -0.06, 0], [0.86, 0.13, 0.86], '#3b3335', 0.05),
      ell([0, 0.13, 0], [0.42, 0.1, 0.42], '#3b3335', 0.06, { cut: 1 })
    ],
    0.055,
    {
      box: [-0.95, -0.04, -0.95, 0.95, 0.14, 0.95],
      mt: 1,
      safe: 8,
      bump: (x, y, z) => 0.012 * fleck(x * 3, 0, z * 3),
      paint: (p, n, c) => {
        const r = Math.hypot(p[0], p[2]);
        blend(c, hue('#a09a9c'), 0.75 * sm(0.5, 0.15, r + 0.06 * fleck(p[0] * 3, 1, p[2] * 3)));
        blend(c, hue('#161214'), 0.6 * sm(0.3, 0.55, r) * sm(0.85, 0.6, r));
      }
    }
  );
  // pale river stones, each its own shape, smoked on the inside
  const N = 12;
  for (let i = 0; i < N; i++) {
    const a = (i / N) * TAU + 0.1 * Math.sin(i * 5),
      R = 0.79 + 0.03 * Math.sin(i * 3.1),
      w = 0.215 + 0.025 * Math.sin(i * 2.3),
      h = 0.17 + 0.05 * Math.sin(i * 4.7),
      q = ['#a39c92', '#b3a796', '#8f8c8c', '#a8988a'][i % 4];
    on(b, [Math.cos(a) * R, h * 0.48, Math.sin(a) * R], [0.12 * Math.sin(i * 7), -a, 0.1 * Math.sin(i * 3)], () =>
      sculpt(
        b,
        [
          ell([0, 0, 0], [0.165, h, w], q, 0.05),
          ell([0.03, h * 0.35, w * 0.4 * Math.sin(i)], [0.11, h * 0.6, w * 0.55], q, 0.06)
        ],
        0.04,
        {
          box: [-0.24, -h - 0.1, -0.34, 0.24, h + 0.14, 0.34],
          mt: 3,
          safe: 7,
          bump: (x, y, z) => 0.01 * fleck(x * 5 + i, y * 5, z * 5),
          paint: (p, n, c) => {
            blend(c, hue('#221c1e'), 0.85 * sm(0.0, -0.12, p[0] - 0.02 * Math.sin(p[2] * 30)));
            blend(c, hue('#6f8a3e'), 0.7 * sm(0.55, 0.95, n.y) * sm(0.2, 0.9, fleck(p[0] * 4 + i * 2, 0, p[2] * 4)));
          }
        }
      )
    );
  }
  yield;
  // the last fire, leaning together
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * TAU + 0.3,
      l = 0.5 + 0.05 * (i % 3);
    firelog(
      b,
      [Math.cos(a) * l, 0.07, Math.sin(a) * l],
      [Math.cos(a + 0.35) * 0.07, 0.5 + 0.09 * (i % 2), Math.sin(a + 0.35) * 0.07],
      0.07 - 0.006 * (i % 3),
      0.72
    );
  }
  firelog(b, [-0.34, 0.1, 0.16], [0.3, 0.13, -0.05], 0.066, 0.95);
  yield;
  // four logs to sit on, flat where everybody sat
  const seats = [0.62, 2.19, 3.76, 5.33];
  seats.forEach((a, i) => {
    const r = 0.2 - 0.012 * (i % 2),
      L = 0.66 - 0.05 * (i % 2);
    on(b, [Math.cos(a) * 1.83, 0, Math.sin(a) * 1.83], [0, -a + Math.PI / 2 + 0.08 * Math.sin(i * 4), 0], () => {
      sculpt(
        b,
        [
          chain(
            [
              [-L, r * 0.93, 0],
              [0, r * 0.97, 0.03],
              [L, r * 0.92, 0]
            ],
            [r, r * 1.04, r * 0.95],
            '#7d5a44',
            0.06
          ),
          cap([L * 0.45, r * 1.3, -0.1], [L * 0.62, r * 1.9, -0.24], 0.062, 0.05, '#7d5a44', 0.05),
          { col: '#c79a68', k: 0.02, cut: 1, f: (x, y) => Math.max(r * 1.72 - y, Math.abs(x) - L * 0.94) },
          { col: '#d8b27c', k: 0.008, cut: 1, f: x => L + r * 0.55 - Math.abs(x) }
        ],
        0.045,
        {
          box: [-L - r * 1.2, -0.06, -0.42, L + r * 1.2, 0.56, 0.3],
          mt: 8,
          safe: 7,
          bump: (x, y, z) =>
            y > r * 1.6 || Math.abs(x) > L + 0.06
              ? 0
              : 0.014 * Math.sin(Math.atan2(y - r, z) * 15 + Math.sin(x * 7) * 1.3),
          paint: (p, n, c) => {
            if (Math.abs(n.x) > 0.8)
              blend(c, hue('#9a6a3e'), 0.55 * sm(0.2, 0.8, Math.sin(Math.hypot(p[1] - r, p[2]) * 150)));
            else
              blend(
                c,
                hue('#64803a'),
                0.85 * sm(0.3, -0.6, n.z) * sm(-0.3, 0.6, fleck(p[0] * 2.4 + i * 3, p[1] * 3, 2)) * sm(-0.2, 0.3, n.y)
              );
          }
        }
      );
      tuftOf(b, L * 0.9, 0, -0.22, 8, 0.24);
      tuftOf(b, -L * 0.5, 0, -0.26, 7, 0.2);
    });
  });
  // a stick with a marshmallow somebody forgot
  b.mt = 2;
  b.beam([0.62, 0.3, 0.5], [1.52, 0.42, 1.12], 0.013, '#8a5c36', { seg: 7 });
  b.mt = 1;
  b.blob(0.05, '#e8d8be', 0.57, 0.297, 0.465, [1.15, 0.9, 0.9], { rough: 0, vary: 0 });
  b.blob(0.036, '#8a4f2a', 0.545, 0.312, 0.455, [1, 0.8, 1], { rough: 0, vary: 0 });
  yield;
  yield* S.showing(b);
  // the coals under it, when it burns
  const g = new Fine(9505);
  g.mt = 1;
  for (let i = 0; i < 22; i++) {
    const a = i * 2.4,
      r = 0.085 * Math.sqrt(i);
    g.blob(
      0.045 + 0.012 * (i % 3),
      i % 3 ? '#ff5a14' : '#ffa22a',
      Math.cos(a) * r,
      0.055 + 0.01 * (i % 2),
      Math.sin(a) * r,
      [1.2, 0.6, 1],
      { glow: 0.9, rough: 0 }
    );
  }
  const hot = S.show(g);
  hot.castShadow = false;
  const F = blaze(S, [
    [0, 0.66, 1.5, 0, 0.1, 0],
    [1, 0.46, 1.1, 0.2, 0.08, -0.14],
    [1, 0.42, 0.95, -0.21, 0.08, 0.1]
  ]);
  const c = S.w(0, 0, 0);
  return {
    root: S.root,
    spot: S.w(0, 0.9, 1.25),
    seats: seats.map(a => S.w(Math.cos(a) * 1.83, 0.36, Math.sin(a) * 1.83)),
    solids: [
      { x: c.x, z: c.z, hx: 0.85, hz: 0.85, a: pos.a || 0, y0: pos.y - 1, y1: pos.y + 0.5 },
      ...seats.map(a => S.wall(Math.cos(a) * 1.83, Math.sin(a) * 1.83, 0.62, 0.17, 0.36, -a + Math.PI / 2))
    ],
    power: (v, now) => F.set(v, now),
    step(dt, T) {
      F.step(dt, T);
      hot.visible = F.k > 0.02;
      hot.position.y = -0.09 * (1 - F.k); // they come up out of the ash
    },
    draw(dot, T) {
      const k = F.k;
      if (k > 0.02) {
        dot(S.w(0, 0.55, 0), 3.6 + 0.25 * Math.sin(T * 7), 1, 0.5, 0.18, 0.5 * k);
        embers(dot, S, T, k, 0, 0.5, 0, 0.28, small ? 6 : 14, 2.1);
      }
      if (k < 0.9) smoke(dot, S, T, 1 - k, 0, 0.45, 0, 4, 1.5);
    }
  };
}
export const makePlazaFire = paced(plazaFire);
makePlazaFire.twice = true; // see calmly() in sculpt.js
// ------------------------------------------------------------------ a burn barrel. o.kind: 0 by the ticket booth, 1 the tinkerer's, with his things warming on it
export function makeBarrel(X, pos) {
  const S = stand(X, pos),
    kind = pos.kind || 0,
    b = new Fine(9520 + kind),
    C = kind ? '#4f7f86' : '#c2592c';
  b.mt = 7;
  const P = [
    [0.02, 0.12],
    [0.3, 0.12],
    [0.325, 0.135],
    [0.325, 0.15]
  ];
  for (const y of [0.36, 0.62]) P.push([0.325, y - 0.045], [0.345, y - 0.018], [0.345, y + 0.018], [0.325, y + 0.045]);
  P.push([0.325, 0.93], [0.345, 0.945], [0.345, 0.968], [0.3, 0.968], [0.295, 0.9], [0.29, 0.72], [0.02, 0.7]);
  b.add(
    new Turned(
      P.map(p => new THREE.Vector2(...p)),
      small ? 24 : 44
    ),
    C,
    [0, 0, 0],
    [0, 0.4, 0],
    [1, 1, 1],
    0,
    0,
    0.06
  );
  // soot creeping down from the rim and rust up from the ground, ragged
  const ragged = (y0, dir, col, l, seed, R) => {
    b.mt = 4;
    const n = small ? 48 : 96,
      E = i =>
        l *
        (0.3 +
          0.34 * (0.5 + 0.5 * Math.sin((i % n) * TAU * (4 / n) + seed)) +
          0.14 * Math.sin((i % n) * TAU * (11 / n) + seed * 3) +
          0.5 * Math.max(0, Math.sin((i % n) * TAU * (7 / n) + seed * 2)) ** 9),
      arr = [];
    for (let i = 0; i < n; i++) {
      const p = (k, y) => [Math.cos((-k / n) * TAU) * R, y, Math.sin((-k / n) * TAU) * R],
        A = p(i, y0),
        B = p(i + 1, y0),
        C2 = p(i + 1, y0 + dir * E(i + 1)),
        D = p(i, y0 + dir * E(i));
      if (dir > 0) arr.push(...A, ...B, ...C2, ...A, ...C2, ...D);
      else arr.push(...A, ...C2, ...B, ...A, ...D, ...C2);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(arr), 3));
    b.add(g, col, [0, 0, 0], [0, 0, 0], [1, 1, 1], 0, 0, 0.06);
  };
  ragged(0.93, -1, kind ? '#7a4a34' : '#8a3a1c', 0.27, kind + 1, 0.3268);
  ragged(0.93, -1, '#2c2022', 0.17, kind + 4, 0.3282);
  ragged(0.15, 1, '#7a3a20', 0.2, kind + 2, 0.3268);
  // vents knocked through with a pick, and the bung
  b.mt = 1;
  const hole = [];
  for (let i = 0; i < 9; i++) {
    const a = (i / 9) * TAU + 0.35,
      y = 0.245 + 0.025 * (i % 2);
    hole.push([a, y]);
    b.cyl(
      0.032,
      0.032,
      0.012,
      '#1a100c',
      Math.cos(a) * 0.325,
      y,
      Math.sin(a) * 0.325,
      [Math.PI / 2, 0, Math.PI / 2 - a],
      { seg: 12, vary: 0 }
    );
    b.mt = 4;
    b.add(
      new Ring(0.034, 0.0065, 6, 14),
      '#6a3420',
      [Math.cos(a) * 0.329, y, Math.sin(a) * 0.329],
      [0, Math.PI / 2 - a, 0]
    );
    b.mt = 1;
  }
  b.mt = 4;
  on(b, [0, 0.5, 0], 1.15, () => {
    b.cyl(0.045, 0.045, 0.03, '#8d8f96', 0, 0, 0.33, [Math.PI / 2, 0, 0], { seg: 18 });
    b.box(0.07, 0.012, 0.012, '#5d5a55', 0, 0, 0.35, [0, 0, 0.6], { bevel: 0.003 });
  });
  // it stands on three bricks so that it draws air
  b.mt = 3;
  for (let k = 0; k < 3; k++) {
    const a = k * 2.09 + 0.5;
    b.box(
      0.24,
      0.125,
      0.125,
      ['#a8553e', '#96493a', '#b3644a'][k],
      Math.cos(a) * 0.22,
      0.06,
      Math.sin(a) * 0.22,
      [0, -a + 0.3, 0],
      { bevel: 0.012 }
    );
  }
  // coals, and wood sticking out
  b.mt = 3;
  for (let i = 0; i < 16; i++) {
    const a = i * 2.4,
      r = 0.065 * Math.sqrt(i) + 0.01;
    b.blob(0.055, i % 3 ? '#2a2224' : '#5a5152', Math.cos(a) * r, 0.72, Math.sin(a) * r, [1, 0.75, 1]);
  }
  for (let i = 0; i < 4; i++) {
    const a = i * 1.57 + 0.5 + kind;
    firelog(
      b,
      [Math.cos(a + 2.7) * 0.18, 0.74, Math.sin(a + 2.7) * 0.18],
      [Math.cos(a) * 0.17, 1.1 + 0.05 * (i % 3), Math.sin(a) * 0.17],
      0.042,
      0.9
    );
  }
  if (kind) {
    // a grid half over the top with a soldering iron and mittens to dry
    b.mt = 4;
    for (let i = 0; i < 7; i++) {
      const z = 0.05 + i * 0.045,
        x = Math.sqrt(Math.max(0.01, 0.345 ** 2 - z * z)) + 0.02;
      b.beam([-x, 0.985, z], [x, 0.985, z], 0.008, '#5a5f68', { seg: 6 });
    }
    b.beam([-0.33, 0.994, 0.12], [0.33, 0.994, 0.12], 0.009, '#5a5f68', { seg: 6 });
    b.beam([-0.2, 1.01, 0.22], [0.1, 1.01, 0.18], 0.011, '#b9702c', { seg: 8 });
    b.mt = 2;
    b.beam([0.1, 1.01, 0.18], [0.27, 1.01, 0.158], 0.022, '#c23b3b', { seg: 12 });
    b.mt = 4;
    b.beam([-0.37, 0.95, 0.02], [-0.37, 1.0, 0.02], 0.007, '#8d8f96', { seg: 6 });
    sculpt(
      b,
      [
        cap([-0.365, 0.9, 0.03], [-0.37, 0.77, 0.03], 0.042, 0.055, '#e0922f', 0.03),
        cap([-0.37, 0.83, 0.06], [-0.37, 0.79, 0.115], 0.022, 0.02, '#e0922f', 0.02),
        ell([-0.365, 0.925, 0.03], [0.05, 0.022, 0.05], '#c9446a', 0.006)
      ],
      0.014,
      { box: [-0.46, 0.68, -0.07, -0.28, 0.98, 0.17], mt: 5, grain: 0.45, safe: 7 }
    );
  } else {
    // a tin sign wired on: warm your hands
    on(b, [0, 0.64, 0], -0.35, () => {
      b.mt = 7;
      b.box(0.25, 0.17, 0.008, '#e8d4a0', 0, 0, 0.352, [0, 0, 0.06], { bevel: 0.003 });
      b.mt = 1;
      for (const s of [-1, 1]) {
        b.blob(0.028, '#b8392e', s * 0.05, -0.02, 0.359, [1, 1.15, 0.15], { rough: 0, vary: 0 });
        for (let f = 0; f < 4; f++)
          b.beam(
            [s * 0.05 + (f - 1.5) * 0.015, 0, 0.359],
            [s * 0.05 + (f - 1.5) * 0.02, 0.045, 0.359],
            0.0058,
            '#b8392e',
            { seg: 6 }
          );
        b.beam([s * 0.03, -0.02, 0.359], [s * 0.012, 0.005, 0.359], 0.0062, '#b8392e', { seg: 6 });
      }
      b.mt = 4;
      for (const s of [-1, 1]) b.blob(0.008, '#4a4f58', s * 0.11, 0.07 * 0.9, 0.359, [1, 1, 0.6], { rough: 0 });
    });
  }
  S.show(b);
  // what glows through the vents once it burns
  const g = new Fine(9530);
  g.mt = 1;
  for (const [a, y] of hole)
    g.cyl(
      0.027,
      0.027,
      0.014,
      '#ff8a2a',
      Math.cos(a) * 0.3262,
      y,
      Math.sin(a) * 0.3262,
      [Math.PI / 2, 0, Math.PI / 2 - a],
      { seg: 12, vary: 0, glow: 1.6 }
    );
  for (let i = 0; i < 9; i++)
    g.blob(
      0.05,
      '#ff6a1a',
      Math.cos(i * 2.4) * 0.07 * Math.sqrt(i),
      0.745,
      Math.sin(i * 2.4) * 0.07 * Math.sqrt(i),
      [1, 0.6, 1],
      { glow: 1.3, rough: 0 }
    );
  const hot = S.show(g);
  hot.castShadow = false;
  const F = blaze(S, [
    [0, 0.4, 0.95, 0, 0.72, 0],
    [1, 0.3, 0.7, 0.1, 0.72, -0.07],
    [1, 0.28, 0.74, -0.1, 0.72, 0.06]
  ]);
  const c = S.w(0, 0, 0);
  return {
    root: S.root,
    spot: S.w(0, 1.1, 0.95),
    solid: { x: c.x, z: c.z, hx: 0.31, hz: 0.31, a: pos.a || 0, y0: pos.y - 1, y1: pos.y + 1 },
    power: (v, now) => F.set(v, now),
    step(dt, T) {
      F.step(dt, T);
      hot.visible = F.k > 0.25;
    },
    draw(dot, T) {
      const k = F.k;
      if (k > 0.02) {
        dot(S.w(0, 1.15, 0), 2.1 + 0.15 * Math.sin(T * 8), 1, 0.5, 0.18, 0.45 * k);
        embers(dot, S, T, k, 0, 1.1, 0, 0.14, small ? 4 : 8, 1.5);
      }
      if (k < 0.9) smoke(dot, S, T, 1 - k, 0, 0.95, 0, 3, 0.9, 0.7);
    }
  };
}
