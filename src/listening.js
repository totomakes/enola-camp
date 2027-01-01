// The Listening Spot, behind the big top, where it gets quiet: a mossy log to sit on, and an ear made of an old gramophone horn that somebody pointed at the trees.
import * as THREE from 'three';
import { Ring, Turned, small } from './look.js';
import { on, clothing, rope, frondFern, tuftOf } from './kit.js';
import { ell, cap, chain, sculpt, sculpted, inside, hue, blend, sm, fleck } from './sculpt.js';
import { paced } from './jestkit.js';
import { Fine, stand, skinOf, onto, stroke } from './jestfolk.js';
const ROPE = '#cbb48a',
  BARK = '#7a5a46';
function* listeningSteps(X, pos) {
  // everything a step forward, so that the horn has room behind it
  const S = stand(X, { ...pos, x: pos.x + 0.22 * Math.sin(pos.a || 0), z: pos.z + 0.22 * Math.cos(pos.a || 0) }),
    b = new Fine(9600);
  // ---- the log: lying as it fell, hollow at one end, worn flat where people sit
  const L = [
      chain(
        [
          [-1.35, 0.3, -0.42],
          [-0.5, 0.3, -0.5],
          [0.4, 0.3, -0.5],
          [1.2, 0.29, -0.4]
        ],
        [0.31, 0.3, 0.285, 0.26],
        BARK,
        0.05
      ),
      cap([0.55, 0.45, -0.6], [0.82, 0.86, -0.92], 0.1, 0.07, BARK, 0.09),
      cap([-0.9, 0.3, -0.2], [-1.12, 0.12, 0.12], 0.1, 0.06, BARK, 0.1),
      cap([-1.9, 0.3, -0.38], [-1.18, 0.31, -0.43], 0.205, 0.17, '#4a3428', 0.03, { cut: 1 }),
      {
        col: '#c2935e',
        k: 0.05,
        cut: 1,
        f: (x, y, z) => Math.max(0.5 - y, Math.hypot((x + 0.1) / 0.7, (z + 0.45) / 0.4) * 0.4 - 0.4)
      },
      { col: '#d8b27c', k: 0.01, cut: 1, f: x => Math.min(1.52 - x, x + 1.48) },
      { col: '#d8b27c', k: 0.01, cut: 1, f: (x, y, z) => 0.95 - (y * 0.79 - (z + 0.6) * 0.61 + (x - 0.55) * 0.3) }
    ],
    lb = (x, y, z) => {
      const a = Math.atan2(y - 0.3, z + 0.47);
      return y > 0.47 && Math.abs(x + 0.1) < 0.7
        ? 0
        : 0.016 * Math.sin(a * 13 + Math.sin(x * 5) * 1.5) + 0.006 * Math.sin(x * 23 + a * 5);
    };
  yield* sculpted(b, L, small ? 0.055 : 0.034, {
    box: [-1.72, -0.06, -1.1, 1.6, 1.05, 0.28],
    mt: 8,
    grain: 0.55,
    safe: 7,
    bump: lb,
    paint: (p, n, c) => {
      const [x, y, z] = p,
        k = fleck(x * 2.2, y * 2.2, z * 2.2),
        seat = y > 0.47 && Math.abs(x + 0.1) < 0.66 && n.y > 0.85;
      if (seat) {
        blend(c, hue('#c9985f'), 0.9);
        blend(c, hue('#8a5f38'), 0.5 * sm(0.3, 0.9, Math.sin(z * 70 + Math.sin(x * 5) * 2)));
      } else if (x > 1.42 && n.x > 0.75)
        blend(c, hue('#a87442'), 0.6 * sm(0, 0.8, Math.sin(Math.hypot(y - 0.29, z + 0.4) * 130)));
      else if (x < -1.0 && Math.hypot(y - 0.3, z + 0.42) < 0.215) blend(c, hue('#3a271e'), 0.85);
      else {
        const m = sm(0.15, 0.7, n.y + 0.4 * k - (z > -0.35 ? 0.15 : 0));
        blend(c, hue('#5f8230'), 0.95 * m);
        blend(c, hue('#a4c04e'), 0.6 * m * sm(0.3, 0.9, fleck(x * 6, y * 6, z * 6)));
        blend(c, hue('#4a3428'), 0.5 * sm(0.14, 0.0, y));
      }
    }
  });
  // two hearts and a cap somebody cut into the front of it
  const skin = skinOf(L, lb),
    f = onto(skin, [0.62, 0.3, 1.2], [0, 0, -1]);
  b.mt = 2;
  stroke(
    b,
    f,
    [
      [0, -0.09],
      [-0.1, 0.02],
      [-0.085, 0.09],
      [-0.03, 0.095],
      [0, 0.05],
      [0.03, 0.095],
      [0.085, 0.09],
      [0.1, 0.02],
      [0, -0.09]
    ],
    0.022,
    '#e0b77c',
    { even: 1, n: 44, lift: 0.004 }
  );
  yield;
  // shelf mushrooms along the back of it and little ones by the foot
  for (const [x, y, r] of [
    [1.1, 0.42, 0.1],
    [1.24, 0.3, 0.08],
    [1.02, 0.25, 0.07]
  ]) {
    const p = onto(skin, [x, y, 1], [0, 0, -1])(0, 0);
    yield* sculpted(b, [ell([p[0], p[1], p[2]], [r, r * 0.3, r * 0.8], '#e0923a', 0.02)], 0.018, {
      box: [p[0] - r - 0.04, p[1] - 0.08, p[2] - r, p[0] + r + 0.04, p[1] + 0.08, p[2] + r + 0.04],
      mt: 1,
      safe: 7,
      grain: 0.5,
      paint: (q, n, c) => {
        const e = Math.hypot(q[0] - p[0], (q[2] - p[2]) / 0.8) / r;
        blend(c, hue('#f2dfb4'), 0.9 * (sm(0.84, 0.95, e) + (n.y < -0.2 ? 1 : 0)));
        blend(c, hue('#b85a24'), 0.6 * sm(0.5, 0.2, e));
      }
    });
    yield;
  }
  const shroom = (x, z, h, c) => {
    b.mt = 1;
    b.tube(
      [
        [x, -0.02, z],
        [x + 0.008, h * 0.6, z],
        [x, h, z]
      ],
      h * 0.13,
      h * 0.09,
      '#e8dcc0',
      { per: 3, seg: 9 }
    );
    b.add(
      new Turned(
        [
          [0.001, 0.48],
          [0.25, 0.43],
          [0.45, 0.26],
          [0.52, 0.04],
          [0.47, 0],
          [0.1, 0.07]
        ]
          .map(q => new THREE.Vector2(q[0] * h, q[1] * h))
          .reverse(),
        20
      ),
      c,
      [x, h * 0.86, z],
      [0.08, 0, 0.1]
    );
    for (let i = 0; i < 6; i++)
      b.blob(
        h * 0.05,
        '#f6ecd2',
        x + Math.cos(i * 2.4) * h * (0.18 + 0.035 * i),
        h * (1.26 - 0.03 * i * i * 0.35),
        z + Math.sin(i * 2.4) * h * (0.18 + 0.035 * i),
        [1, 0.5, 1],
        { rough: 0 }
      );
  };
  shroom(-1.02, 0.28, 0.17, '#c93a3a');
  shroom(-1.16, 0.2, 0.11, '#c93a3a');
  shroom(-0.9, 0.2, 0.09, '#d8573a');
  // ---- two stumps, one with a cushion
  const stump = (x, z, r, h, seed) => {
    on(b, [x, 0, z], [0, seed, 0], () =>
      sculpt(
        b,
        [
          cap([0, -0.1, 0], [0, h, 0], r * 1.1, r, BARK, 0.05),
          ...[0, 1, 2, 3].map(i =>
            cap(
              [Math.cos(i * 1.7) * r * 0.6, h * 0.25, Math.sin(i * 1.7) * r * 0.6],
              [Math.cos(i * 1.7) * r * 1.65, -0.02, Math.sin(i * 1.7) * r * 1.65],
              r * 0.32,
              r * 0.12,
              BARK,
              0.08
            )
          ),
          { col: '#d8b27c', k: 0.012, cut: 1, f: (x, y) => h - y }
        ],
        small ? 0.05 : 0.031,
        {
          box: [-r * 1.9, -0.06, -r * 1.9, r * 1.9, h + 0.06, r * 1.9],
          mt: 8,
          grain: 0.5,
          safe: 7,
          bump: (x, y, z) => (y > h - 0.03 ? 0 : 0.013 * Math.sin(Math.atan2(z, x) * 15 + y * 4)),
          paint: (p, n, c) => {
            if (p[1] > h - 0.02 && n.y > 0.8) {
              blend(c, hue('#dcb47c'), 0.9);
              blend(c, hue('#9a683a'), 0.55 * sm(0.1, 0.9, Math.sin(Math.hypot(p[0], p[2] * 1.06) * 135)));
            } else
              blend(
                c,
                hue('#648534'),
                0.9 * sm(0.2, 0.8, fleck(p[0] * 3 + seed, p[1] * 3, p[2] * 3) + 0.5 * sm(0.25, 0, p[1]))
              );
          }
        }
      )
    );
  };
  stump(-1.12, 0.92, 0.2, 0.34, 1);
  stump(1.15, 0.6, 0.23, 0.42, 4);
  // a tin cup with a flower on the one
  on(b, [-1.12, 0.34, 0.92], 0, () => {
    b.mt = 4;
    b.cyl(0.055, 0.048, 0.1, '#b9c0c6', 0, 0.05, 0, [0, 0, 0], { seg: 22 });
    b.add(new Ring(0.055, 0.005, 6, 22), '#dfe4e8', [0, 0.1, 0], [Math.PI / 2, 0, 0]);
    for (const [x, z, h, c] of [
      [0.01, 0, 0.26, '#f0c83a'],
      [-0.02, 0.01, 0.2, '#e86a9a']
    ]) {
      b.mt = 6;
      b.tube(
        [
          [x * 0.3, 0.03, z],
          [x, h * 0.6, z],
          [x * 3, h, z * 2]
        ],
        0.005,
        0.004,
        '#5f8a34',
        { per: 4, seg: 6 }
      );
      b.mt = 1;
      for (let i = 0; i < 7; i++)
        b.blob(0.02, c, x * 3 + Math.cos(i * 0.9) * 0.028, h + 0.004, z * 2 + Math.sin(i * 0.9) * 0.028, [1, 0.45, 1], {
          rough: 0
        });
      b.blob(0.017, '#8a4f24', x * 3, h + 0.012, z * 2, [1, 0.7, 1], { rough: 0 });
    }
  });
  yield;
  // ---- the ear. A forked post, the horn on a pin, and a hose down to where you sit
  const PO = [0.98, -1.12];
  b.mt = 8;
  b.tube(
    [
      [PO[0], -0.08, PO[1]],
      [PO[0] + 0.03, 0.6, PO[1] - 0.01],
      [PO[0] - 0.02, 1.12, PO[1]]
    ],
    0.062,
    0.052,
    '#8a6242',
    { per: 6, seg: 12 }
  );
  yield;
  for (const s of [-1, 1])
    b.tube(
      [
        [PO[0] - 0.02, 1.08, PO[1]],
        [PO[0] + s * 0.1, 1.24, PO[1]],
        [PO[0] + s * 0.125, 1.44, PO[1] + 0.01]
      ],
      0.043,
      0.032,
      '#8a6242',
      { per: 5, seg: 10 }
    );
  yield;
  b.mt = 5;
  for (let i = 0; i < 5; i++)
    b.add(
      new Ring(0.06, 0.011, 6, 18),
      ROPE,
      [PO[0] - 0.02, 1.03 + i * 0.02, PO[1]],
      [Math.PI / 2 + (i % 2 ? 0.14 : -0.14), 0, 0]
    );
  yield;
  b.mt = 4;
  b.beam([PO[0] - 0.17, 1.37, PO[1]], [PO[0] + 0.17, 1.37, PO[1]], 0.012, '#8d8f96', { seg: 8 });
  for (let i = 0; i < 3; i++)
    b.blob(0.04, '#74773a', PO[0] + 0.06 * Math.cos(i * 2), 0.02, PO[1] + 0.06 * Math.sin(i * 2), [1.3, 0.6, 1.3]);
  // ---- spoons, keys and caps on threads, from a branch stuck in beside the log
  const BR = [-1.28, -1.05];
  b.mt = 8;
  b.tube(
    [
      [BR[0], -0.08, BR[1]],
      [BR[0] - 0.05, 0.9, BR[1]],
      [BR[0] + 0.05, 1.7, BR[1] + 0.05],
      [BR[0] + 0.5, 2.08, BR[1] + 0.18],
      [BR[0] + 1.02, 2.06, BR[1] + 0.28]
    ],
    0.055,
    0.02,
    '#7a5a42',
    { per: 7, seg: 10 }
  );
  yield;
  b.tube(
    [
      [BR[0] + 0.02, 1.58, BR[1] + 0.03],
      [BR[0] - 0.14, 1.82, BR[1]],
      [BR[0] - 0.2, 2.1, BR[1] + 0.03]
    ],
    0.025,
    0.01,
    '#7a5a42',
    { per: 5, seg: 8 }
  );
  yield;
  b.mt = 6;
  for (const [x, y, z, t] of [
    [BR[0] - 0.2, 2.1, BR[1] + 0.03, 1.9],
    [BR[0] - 0.14, 1.83, BR[1], 2.7],
    [BR[0] + 1.02, 2.06, BR[1] + 0.28, 0.2],
    [BR[0] + 0.3, 1.97, BR[1] + 0.12, 1.5]
  ])
    for (const k of [-0.5, 0.5])
      yield* clothing(
        b,
        (u, v) => {
          const w = Math.sin(Math.PI * u) ** 0.8 * 0.05 * (v - 0.5) * 2,
            a = t + k;
          return [
            x + Math.cos(a) * u * 0.19 - Math.sin(a) * w,
            y + Math.sin(a) * u * 0.19 + Math.cos(a) * w,
            z + 0.03 * u + 0.02 * Math.abs(v - 0.5)
          ];
        },
        8,
        4,
        k > 0 ? '#7fae3e' : '#5f9238',
        { th: 0.003, sway: 0.03 }
      );
  yield;
  // ferns and grass shut it in
  frondFern(b, -1.38, 0, -0.95, 10, 0.3, '#4f8a34', '#8fc04a');
  frondFern(b, 1.4, 0, -0.72, 9, 0.28, '#4f8a34', '#8fc04a');
  frondFern(b, 0.1, 0, -1.15, 11, 0.42, '#3f7a34', '#7fb44a');
  for (const [x, z] of [
    [-1.45, 0.35],
    [1.5, 0.1],
    [1.42, 1.02],
    [-1.5, 1.15],
    [0.6, -1.3],
    [-0.55, -1.2],
    [0.2, -0.12]
  ])
    tuftOf(b, x, 0, z, 8, 0.24);
  yield;
  yield* S.showing(b);
  // the horn itself
  const TURN = 0.5,
    SZ = 0.85,
    ear = S.group(PO[0], 1.37, PO[1]),
    e = new Fine(9605);
  yield* inside(
    e,
    f => on(e, [0, 0, 0], [-0.32, 0, 0], f),
    function* () {
      // it opens towards -z; twelve petals of tin, two of them mended
      e.mt = 7;
      const P = t => 0.032 + 0.05 * t + 0.43 * t ** 3.2,
        Z = t => 0.42 - 1.02 * t,
        n = 12;
      for (let i = 0; i < n; i++)
        yield* clothing(
          e,
          (u, v) => {
            const a = ((i + u) / n) * 6.2832,
              r = P(v) * (1 + 0.07 * v ** 3 * Math.sin(Math.PI * u)) + 0.006 * Math.sin(Math.PI * u);
            return [Math.cos(a) * r, Math.sin(a) * r, Z(v) + 0.035 * v ** 6 * (1 - Math.sin(Math.PI * u))];
          },
          small ? 3 : 6,
          small ? 12 : 24,
          i === 3 ? '#4f9a92' : i === 8 ? '#b9853a' : i % 2 ? '#c9503a' : '#e0c48a',
          { th: 0.006, under: '#7a3a5a', vary: 0.04 }
        );
      e.mt = 4;
      yield;
      for (let i = 0; i < n; i++) {
        const a = (i / n) * 6.2832;
        e.tube(
          [0, 0.25, 0.5, 0.7, 0.85, 1].map(t => [
            Math.cos(a) * (P(t) + 0.004),
            Math.sin(a) * (P(t) + 0.004),
            Z(t) + 0.035 * t ** 6
          ]),
          0.006,
          0.006,
          '#b9853a',
          { per: 3, seg: 6 }
        );
      }
      e.add(new Ring(0.052, 0.012, 8, 24), '#b9853a', [0, 0, 0.16]);
      e.add(new Ring(0.04, 0.011, 8, 22), '#b9853a', [0, 0, 0.4]);
      e.add(new Ring(0.075, 0.011, 8, 28), '#8d8f96', [0, 0, 0]);
      for (const s of [-1, 1]) e.beam([s * 0.07, 0, 0], [s * 0.1, 0, 0], 0.013, '#8d8f96', { seg: 8 });
      yield;
      // stitches of wire round the mended ones
      for (const i of [3, 8])
        for (const t of [0.55, 0.68, 0.8, 0.9])
          for (const q of [0, 1]) {
            const a = ((i + q) / n) * 6.2832;
            e.beam(
              [Math.cos(a - 0.09) * (P(t) + 0.016), Math.sin(a - 0.09) * (P(t) + 0.016), Z(t)],
              [Math.cos(a + 0.09) * (P(t) + 0.016), Math.sin(a + 0.09) * (P(t) + 0.016), Z(t) + 0.01],
              0.004,
              '#3a3236',
              { seg: 5 }
            );
          }
      e.mt = 8;
      e.tube(
        [
          [0, 0, 0.4],
          [0, -0.005, 0.47],
          [0, -0.06, 0.52]
        ],
        0.03,
        0.027,
        '#3a3540',
        { per: 4, seg: 10 }
      );
    }
  );
  yield;
  yield* S.showing(e, ear);
  ear.rotation.y = TURN;
  ear.scale.setScalar(SZ);
  // the hose hangs from the horn's throat to a hook on the log, with a funnel for your ear
  const h = new Fine(9606),
    throat = new THREE.Vector3(0, -0.06, 0.52)
      .multiplyScalar(SZ)
      .applyEuler(new THREE.Euler(-0.32, 0, 0))
      .applyAxisAngle(new THREE.Vector3(0, 1, 0), TURN)
      .add(new THREE.Vector3(PO[0], 1.37, PO[1]));
  const T0 = throat.toArray();
  h.mt = 8;
  const HO = [
    [T0[0], T0[1] + 0.03, T0[2] - 0.012],
    [T0[0] + 0.02, T0[1] - 0.2, T0[2] + 0.05],
    [1.12, 0.98, -0.44],
    [0.82, 0.72, -0.28],
    [0.66, 0.71, -0.3],
    [0.58, 0.82, -0.33]
  ];
  h.tube(HO, 0.026, 0.024, '#3a3540', { per: 8, seg: 10 });
  h.mt = 4;
  on(h, [0.58, 0.82, -0.33], [0.1, 0, 0.55], () => {
    h.add(
      new Turned(
        [
          [0.026, -0.03],
          [0.03, 0.02],
          [0.045, 0.055],
          [0.095, 0.1],
          [0.1, 0.108],
          [0.088, 0.106],
          [0.038, 0.058],
          [0.018, 0.02]
        ].map(p => new THREE.Vector2(...p)),
        28
      ),
      '#d6a437'
    );
    h.add(new Ring(0.029, 0.007, 7, 20), '#8d8f96', [0, -0.012, 0], [Math.PI / 2, 0, 0]);
  });
  yield;
  // a forked twig in the log carries it
  h.mt = 8;
  h.tube(
    [
      [0.72, 0.5, -0.36],
      [0.735, 0.6, -0.31],
      [0.74, 0.672, -0.29]
    ],
    0.019,
    0.015,
    '#8a6242',
    { per: 4, seg: 8 }
  );
  yield;
  for (const s of [-1, 1])
    h.tube(
      [
        [0.74, 0.665, -0.29],
        [0.742, 0.69, -0.29 + s * 0.035],
        [0.745, 0.74, -0.29 + s * 0.045]
      ],
      0.014,
      0.009,
      '#8a6242',
      { per: 4, seg: 8 }
    );
  yield;
  yield* S.showing(h);
  // the threads that ring
  const CH = [];
  for (const u of [0.42, 0.56, 0.7, 0.84, 0.97]) {
    const i = CH.length;

    const q = new THREE.CatmullRomCurve3(
        [
          [BR[0], -0.08, BR[1]],
          [BR[0] - 0.05, 0.9, BR[1]],
          [BR[0] + 0.05, 1.7, BR[1] + 0.05],
          [BR[0] + 0.5, 2.08, BR[1] + 0.18],
          [BR[0] + 1.02, 2.06, BR[1] + 0.28]
        ].map(p => new THREE.Vector3(...p))
      ).getPoint(0.66 + 0.33 * ((i + 0.3) / 4.6)),
      g = S.group(q.x, q.y - 0.01, q.z),
      m = new Fine(9610 + i),
      l = 0.34 + 0.09 * ((i * 2) % 5);
    m.mt = 5;
    m.add(new Ring(0.03, 0.005, 5, 16), '#e8d8b0', [0, 0, 0], [0, 0.5, 0]);
    m.beam([0, -0.02, 0], [0, -l, 0], 0.0035, '#e8d8b0', { seg: 5 });
    m.mt = 4;
    if (i % 2 === 0) {
      // a spoon
      m.beam([0, -l + 0.01, 0], [0, -l - 0.14, 0], 0.0075, '#c9ced6', { seg: 8, r2: 0.005 });
      m.blob(0.036, '#d5dae0', 0, -l - 0.17, 0, [0.72, 1.1, 0.3], { rough: 0 });
    } else if (i === 1) {
      m.add(new Ring(0.027, 0.0065, 7, 20), '#d6a437', [0, -l - 0.025, 0]);
      m.beam([0, -l - 0.05, 0], [0, -l - 0.16, 0], 0.0065, '#d6a437', { seg: 8 });
      for (const y of [0.135, 0.155])
        m.box(0.03, 0.009, 0.007, '#d6a437', 0.016, -l - y, 0, [0, 0, 0], { bevel: 0.002 });
    } else {
      for (const [k, c] of [
        [0, '#c94a4a'],
        [1, '#4f9ac9'],
        [2, '#e0a62e']
      ])
        m.cyl(0.033, 0.037, 0.013, c, 0, -l - 0.035 - k * 0.075 + 0.0, 0, [Math.PI / 2, 0, 0.3 * k], { seg: 20 });
      m.mt = 5;
      m.beam([0, -l, 0.0], [0, -l - 0.19, 0.0], 0.0035, '#e8d8b0', { seg: 5 });
    }
    yield* S.showing(m, g);
    CH.push(g);
  }
  let near = 0;
  return {
    root: S.root,
    spot: S.w(0, 1.1, 0.75),
    seat: S.w(-0.1, 0.5, -0.45),
    solids: [
      S.wall(-0.05, -0.47, 1.42, 0.26, 0.5),
      S.wall(-1.12, 0.92, 0.18, 0.18, 0.36),
      S.wall(1.15, 0.6, 0.2, 0.2, 0.44),
      S.wall(PO[0], PO[1], 0.07, 0.07, 1.3)
    ],
    power() {},
    step(dt, T, p) {
      const d = p ? Math.hypot(p.x - pos.x, p.z - pos.z) : 99;
      near += ((d < 3 ? 1 : 0) - near) * (1 - Math.exp(-dt * 1.5));
      CH.forEach((g, i) =>
        g.rotation.set(
          0.07 * Math.sin(T * (1.1 + i * 0.13) + i),
          0.5 * Math.sin(T * 0.5 + i * 2),
          0.06 * Math.sin(T * (0.9 + i * 0.11) + i * 1.7)
        )
      );
    },
    draw(dot, T) {
      // what the trees say: small lights that drift to the horn while you are there
      if (near > 0.03)
        for (let i = 0; i < (small ? 5 : 9); i++) {
          const u = (T * 0.12 + i / 9) % 1,
            k = 1 - u,
            a = i * 2.1;
          dot(
            S.w(
              PO[0] + k * (1.1 * Math.sin(a) - 0.5),
              1.5 + k * (0.7 + 0.4 * Math.cos(a * 1.7)) + 0.05 * Math.sin(T * 2 + i),
              PO[1] - 0.45 - k * 2.2
            ),
            0.06 + 0.03 * Math.sin(T * 3 + i),
            0.75,
            1,
            0.5,
            0.75 * near * Math.sin(u * Math.PI)
          );
        }
    }
  };
}
export const makeListening = paced(listeningSteps);
