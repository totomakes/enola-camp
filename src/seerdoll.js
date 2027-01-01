// The fortune teller herself: a carved and painted automaton, an old woman with heavy lids who knows something about you.
// Her eyes find you first, then her head follows; she blinks, her hands drift over the glass ball, and her jaw moves when she speaks.
import * as THREE from 'three';
import { Build } from './models.js';
import { Ring, Turned } from './look.js';
import { cloth, clothing } from './kit.js';
import { ell, cap, chain, both, sculpted, hue, blend, sm, fleck } from './sculpt.js';
const TAU = Math.PI * 2,
  SKIN = '#c08a66',
  SKIN2 = '#a66d4e',
  LINEN = '#e6dcc4',
  PLUM = '#5b3474',
  GOLD = '#d0a03a',
  TEAL = '#2f8f8f',
  HAIR = '#b9b4b0';
const EYE = [0.06, 0.014, 0.104],
  ER = 0.036;
const LIPS = [
  [
    [-0.047, -0.0955, 0.149],
    [-0.034, -0.0975, 0.158],
    [-0.016, -0.096, 0.1665],
    [0, -0.0995, 0.1685],
    [0.016, -0.096, 0.1665],
    [0.035, -0.0965, 0.1575],
    [0.051, -0.0905, 0.1475]
  ],
  [
    [-0.045, -0.0975, 0.1495],
    [-0.031, -0.1075, 0.157],
    [-0.014, -0.1135, 0.1635],
    [0, -0.115, 0.1655],
    [0.014, -0.1135, 0.1635],
    [0.032, -0.1065, 0.1565],
    [0.049, -0.093, 0.148]
  ]
];
const near = (p, q, r) => Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]) / r;
function* face(b) {
  const both2 = L => both(L);
  yield* sculpted(
    b,
    [
      ell([0, 0.06, -0.03], [0.146, 0.165, 0.165], SKIN, 0.06),
      ell([0, -0.055, 0.035], [0.108, 0.125, 0.112], SKIN, 0.06),
      both2([
        ell([0.078, -0.045, 0.09], [0.042, 0.03, 0.036], SKIN, 0.035),
        cap([0.108, -0.04, 0], [0.035, -0.158, 0.075], 0.032, 0.03, SKIN, 0.05),
        cap([0.03, 0.062, 0.134], [0.104, 0.06, 0.086], 0.016, 0.012, SKIN, 0.045),
        ell([0.151, 0.0, -0.015], [0.014, 0.045, 0.028], SKIN, 0.015),
        ell([0.15, -0.045, -0.006], [0.013, 0.018, 0.015], SKIN, 0.015)
      ]),
      ell([0, -0.172, 0.094], [0.036, 0.03, 0.034], SKIN, 0.035),
      // sockets
      both2([ell([EYE[0], EYE[1] - 0.002, 0.148], [0.043, 0.029, 0.034], '#b37a57', 0.02, { cut: 1 })]),
      // a strong nose with a bump, wings, and a proper tip
      chain(
        [
          [0, 0.05, 0.138],
          [0, 0.008, 0.168],
          [0, -0.038, 0.19]
        ],
        [0.016, 0.0195, 0.021],
        SKIN,
        0.022
      ),
      ell([0, -0.05, 0.193], [0.0235, 0.021, 0.023], SKIN, 0.018),
      both2([ell([0.024, -0.057, 0.168], [0.0155, 0.0145, 0.019], SKIN, 0.014)]),
      // the folds from nose to mouth, and lips with a knowing corner
      both2([cap([0.037, -0.06, 0.166], [0.066, -0.1, 0.136], 0.004, 0.0035, SKIN, 0.016, { cut: 1 })]),
      ell([0, -0.108, 0.126], [0.056, 0.034, 0.034], SKIN, 0.03),
      cap([-0.03, -0.108, 0.148], [0.03, -0.108, 0.148], 0.012, 0.012, SKIN, 0.02)
    ],
    0.0074,
    {
      box: [-0.19, -0.225, -0.215, 0.19, 0.25, 0.235],
      safe: 7,
      paint: (p, n, c) => {
        const ax = Math.abs(p[0]),
          m = [ax, p[1], p[2]];
        // rouge in two round dabs, shadow under the brow, warm tip of the nose
        blend(c, hue('#c4473f'), 0.55 * (1 - sm(0.35, 1.05, near(m, [0.086, -0.045, 0.118], 0.044))));
        blend(c, hue('#8a4a38'), 0.35 * (1 - sm(0.4, 1.1, near(m, [0, -0.052, 0.21], 0.032))));
        blend(c, hue(TEAL), 0.75 * (1 - sm(0.55, 1.0, near([ax, p[1] * 1.15, p[2]], [0.063, 0.052, 0.128], 0.042))));
        // two lines across the brow, and soft bags under the eyes
        for (const y of [0.094, 0.108])
          if (ax < 0.07 && p[2] > 0.08 && Math.abs(p[1] - y - 0.1 * ax * ax * 8) < 0.0022)
            blend(c, hue('#8a5840'), 0.5);
        blend(c, hue('#8f5a52'), 0.3 * (1 - sm(0.5, 1, near([ax, p[1] * 1.8, p[2]], [0.06, -0.046, 0.128], 0.04))));
        // crow's feet, lines on the brow, age in the hollows
        for (const k of [-0.012, 0, 0.012])
          if (ax > 0.104 && ax < 0.13 && Math.abs(p[1] - 0.008 - k * (1 + (ax - 0.1) * 30)) < 0.0026)
            blend(c, hue('#7c4c38'), 0.6);
        blend(c, hue('#8f5a42'), 0.5 * (1 - sm(0.3, 1.0, near(m, [0.076, -0.088, 0.105], 0.034))));
        blend(c, hue('#d9a780'), 0.3 * sm(0.4, 1, n.y) + 0.16 * sm(0.5, 1, n.z));
        // varnish crackle
        blend(c, hue('#6d4433'), 0.28 * sm(1.1, 1.5, fleck(p[0] * 60, p[1] * 60, p[2] * 60)));
      }
    }
  );
  // painted lips, a skin of their own so that the edge is clean, with the parting drawn in between
  const mid = x => -0.1055 + (x < 0 ? 4.2 : 5.3) * x * x;
  yield* sculpted(
    b,
    [
      chain(LIPS[0], [0.0036, 0.0066, 0.0084, 0.0076, 0.0084, 0.0066, 0.0036], '#a81f2c', 0.006),
      chain(LIPS[1], [0.0036, 0.0076, 0.0102, 0.0108, 0.0102, 0.0076, 0.0036], '#bd2b38', 0.006)
    ],
    0.0032,
    {
      box: [-0.064, -0.138, 0.126, 0.068, -0.076, 0.19],
      safe: 7,
      mt: 1,
      paint: (p, n, c) => blend(c, hue('#3d0a12'), 0.9 * (1 - sm(0.0008, 0.003, Math.abs(p[1] - mid(p[0])))))
    }
  );
  // a dimple at each corner
  b.mt = 1.15;
  for (const [x, y, z] of [
    [-0.0535, -0.093, 0.1375],
    [0.0575, -0.0875, 0.1355]
  ])
    b.blob(0.0046, '#8f5440', x, y, z, [0.7, 1.3, 0.7], { vary: 0, rough: 0 });
  yield;
  // brows: two long carved arcs, one a little higher than the other
  b.mt = 1.15;
  for (const s of [-1, 1]) {
    const P = [];
    for (let i = 0; i <= 10; i++) {
      const t = i / 10,
        x = 0.024 + t * 0.088;
      P.push([
        s * x,
        0.079 + 0.0165 * Math.sin(t * 2.7) - 0.016 * t * t + (s > 0 ? 0.008 * Math.sin(t * 2.6) : 0),
        0.1565 - t * t * 0.07 - t * 0.006
      ]);
      yield;
    }
    for (let i = 0; i < 10; i++)
      b.beam(P[i], P[i + 1], 0.0068 * (1 - i * 0.075), '#33262a', { r2: 0.0068 * (1 - (i + 1) * 0.075), seg: 8 });
  }
  yield;
  // beauty spot
  b.mt = 1;
  b.blob(0.0052, '#3a1f1c', 0.072, -0.096, 0.131, [1, 1, 0.5], { vary: 0, rough: 0 });
}
function* turban(b) {
  yield* sculpted(
    b,
    [
      ell([0, 0.17, -0.03], [0.152, 0.13, 0.16], '#b9a98a', 0.02),
      ell([0.005, 0.322, -0.035], [0.056, 0.044, 0.056], LINEN, 0.02)
    ],
    0.014,
    {
      box: [-0.18, 0.02, -0.22, 0.18, 0.39, 0.16]
    }
  );
  // long strips of linen, each wound round at its own slant, crossing over the brow; every strip has soft pleats along it
  b.mt = 5;
  const strip = (y0, tilt, r0, w, o) => {
    const q = (u, v) => {
      const a = u * TAU + Math.PI,
        y = y0 + tilt * Math.sin(a) + 0.012 * Math.cos(a) + (v - 0.5) * w,
        e = Math.sqrt(Math.max(0.05, 1 - ((y - 0.13) / 0.235) ** 2)),
        puff = Math.sin(Math.PI * v) ** 0.5 * 0.022,
        pleat = 0.0042 * Math.cos(v * TAU * 3 + 0.8 * Math.sin(a * 2 + o)) * Math.sin(Math.PI * v),
        r = r0 * e + puff + pleat - 0.004;
      return [Math.sin(a) * r * 0.97, y, -0.028 + Math.cos(a) * (r + 0.012)];
    };
    cloth(
      b,
      q,
      Build.lite ? 34 : 60,
      Build.lite ? 9 : 20,
      (u, v) => (v < 0.07 || v > 0.93 ? GOLD : o % 2 ? '#ded0ad' : LINEN),
      { th: 0.003, under: '#a8977a' }
    );
  };
  strip(0.275, 0.012, 0.155, 0.085, 1);
  strip(0.232, -0.026, 0.158, 0.082, 2);
  strip(0.19, 0.032, 0.161, 0.08, 3);
  strip(0.152, -0.036, 0.163, 0.074, 4);
  strip(0.13, 0.03, 0.166, 0.07, 5);
  // the knot, wrapped once, and the loose tail falling behind one ear
  yield* clothing(
    b,
    (u, v) => {
      const a = u * TAU,
        r = 0.046 + 0.013 * Math.sin(Math.PI * v);
      return [0.005 + Math.cos(a) * r, 0.3 + v * 0.038 + 0.008 * Math.sin(a), -0.035 + Math.sin(a) * r];
    },
    30,
    8,
    '#ded0ad',
    { th: 0.003 }
  );
  yield;
  yield* clothing(
    b,
    (u, v) => {
      const t = u;
      return [
        -0.13 - 0.05 * Math.sin(t * 1.9) + (v - 0.5) * 0.07 * (0.6 + t * 0.5),
        0.13 - t * 0.36,
        -0.14 - 0.02 * Math.sin(t * 3) + 0.012 * Math.sin(v * 9 + t * 3)
      ];
    },
    20,
    8,
    (u, v) => (u > 0.93 || v < 0.08 || v > 0.92 ? GOLD : LINEN),
    { th: 0.003 }
  );
  yield;
}
// one hand, palm down, fingers towards +z and curling round something; s: -1 left, 1 right
function* hand(b, s) {
  const F = [
      [-0.032, 0.075, 0.004],
      [-0.011, 0.088, 0.008],
      [0.011, 0.083, 0.006],
      [0.031, 0.066, 0]
    ],
    S = [
      ell([0, 0, 0], [0.042, 0.0175, 0.046], SKIN, 0.02),
      cap([0, 0.002, -0.03], [0, 0.008, -0.1], 0.026, 0.025, SKIN, 0.025)
    ];
  F.forEach(([x, l, y], i) => {
    const X = x * s,
      sp = X * 0.55;
    S.push(
      chain(
        [
          [X, y, 0.034],
          [X + sp * 0.5, y + 0.014, 0.034 + l * 0.42],
          [X + sp * 0.85, y + 0.002, 0.034 + l * 0.78],
          [X + sp, y - 0.02, 0.034 + l]
        ],
        [0.0118, 0.0105, 0.0092, 0.0068],
        SKIN,
        0.006
      )
    );
  });
  yield;
  S.push(
    chain(
      [
        [-0.034 * s, -0.002, -0.008],
        [-0.062 * s, -0.008, 0.024],
        [-0.066 * s, -0.022, 0.056]
      ],
      [0.0145, 0.0115, 0.0075],
      SKIN,
      0.01
    )
  );
  yield;
  yield* sculpted(b, S, 0.0066, {
    box: [-0.1, -0.06, -0.12, 0.1, 0.05, 0.145],
    safe: 7,
    paint: (p, n, c) => {
      blend(c, hue('#8f5a42'), 0.4 * sm(0.3, -0.8, n.y));
      blend(c, hue('#8a4a38'), 0.25 * sm(0.9, 1.5, fleck(p[0] * 50, p[1] * 50, p[2] * 50)));
    }
  });
  b.mt = 1;
  F.forEach(([x, l, y], i) => {
    const X = x * s * 1.55;
    b.blob(0.0066, '#a13b40', X, y - 0.0175, 0.034 + l + 0.002, [0.8, 0.5, 1.25], { vary: 0, rough: 0 });
    if (i === 1 || i === 3) {
      b.mt = 4;
      b.add(new Ring(0.0122, 0.0032, 6, 18), GOLD, [x * s * 1.1, y + 0.005, 0.05], [0.2, 0, 0]);
      b.mt = 1;
      b.blob(0.0075, i === 1 ? TEAL : '#a13b40', x * s * 1.1, y + 0.0185, 0.05, [1, 0.7, 1], { vary: 0, rough: 0 });
    }
  });
  yield;
  b.mt = 4;
  for (const [z, r] of [
    [-0.068, 0.0305],
    [-0.079, 0.0315]
  ])
    b.add(new Ring(r, 0.004, 7, 26), GOLD, [0, 0.006, z]);
  yield;
}
// M: material; gives a group whose ground is the shelf she sits on, and step(dt, T, look, talk, on)
export function* makeSeerDoll(M) {
  const root = new THREE.Group(),
    show = function* (b, p) {
      const m = new THREE.Mesh((yield* b.finishing()).geo, M);
      m.castShadow = true;
      m.userData.always = true;
      p.add(m);
      return m;
    },
    grp = (p, ...v) => {
      const g = new THREE.Group();
      g.position.set(...v);
      p.add(g);
      return g;
    };
  // ---- bust: a velvet dress, a neck with its two cords, sleeves reaching forward
  const elbow = [0.33, 0.1, 0.05],
    wrist = [0.205, 0.145, 0.265];
  {
    const b = new Build(9901);
    yield* sculpted(
      b,
      [
        ell([0, 0.1, -0.12], [0.235, 0.24, 0.135], PLUM, 0.08),
        ell([0, 0.245, -0.12], [0.2, 0.07, 0.1], PLUM, 0.07),
        both([
          cap([0.21, 0.235, -0.12], elbow, 0.078, 0.066, PLUM, 0.05),
          cap(elbow, [wrist[0] + 0.01, wrist[1] - 0.005, wrist[2] - 0.04], 0.066, 0.058, PLUM, 0.03),
          ell([wrist[0] + 0.01, wrist[1] - 0.008, wrist[2] - 0.018], [0.062, 0.062, 0.02], '#7a4a96', 0.01),
          ell([wrist[0] + 0.005, wrist[1], wrist[2] + 0.012], [0.044, 0.044, 0.03], '#2c1838', 0.006, { cut: 1 })
        ])
      ],
      0.0165,
      {
        box: [-0.46, -0.08, -0.31, 0.46, 0.37, 0.33],
        safe: 7,
        mt: 5,
        bump: (x, y, z) => 0.0022 * Math.sin(Math.abs(x) * 52 + y * 20 + z * 34),
        paint: (p, n, c) => blend(c, hue('#8d62ac'), 0.35 * sm(0.3, 1, n.y))
      }
    );
    yield* sculpted(
      b,
      [
        chain(
          [
            [0, 0.24, -0.11],
            [0, 0.35, -0.095],
            [0, 0.45, -0.075]
          ],
          [0.075, 0.056, 0.058],
          SKIN,
          0.03
        ),
        ell([0, 0.275, -0.06], [0.1, 0.05, 0.062], SKIN, 0.03),
        both([
          cap([0.014, 0.29, -0.028], [0.055, 0.42, -0.07], 0.0095, 0.009, SKIN, 0.016),
          cap([0.015, 0.292, -0.012], [0.11, 0.304, -0.06], 0.011, 0.01, SKIN, 0.016)
        ])
      ],
      0.0115,
      {
        box: [-0.16, 0.19, -0.2, 0.16, 0.47, 0.05],
        safe: 7,
        paint: (p, n, c) => blend(c, hue('#8f5a42'), 0.5 * sm(0.2, -0.7, n.y))
      }
    );
    // the shawl: teal, with a painted border, round the shoulders and tied in front
    const shawl = (u, v) => {
      const a = (u - 0.5) * 6.16,
        f = (1 - Math.cos(a)) / 2, // 0 behind, 1 in front
        r0 = 0.108 + 0.012 * f,
        w = r0 + v * (0.245 - 0.07 * f),
        fold = v * (0.0125 * Math.sin(a * 9 + v * 1.5) + 0.004 * Math.sin(a * 21));
      return [
        Math.sin(a) * (w * 1.06 + fold),
        0.338 - f * 0.03 - v * (0.05 + 0.09 * v) - f * v * 0.075 - 0.03 * v * Math.abs(Math.sin(a)) ** 3,
        -0.115 - Math.cos(a) * (w * 0.74 + 0.004 + fold) + f * 0.018
      ];
    };
    b.mt = 5;
    yield* clothing(
      b,
      shawl,
      Build.lite ? 60 : 110,
      Build.lite ? 14 : 24,
      (u, v) => {
        if (u < 0.012 || u > 0.988 || v < 0.05 || v > 0.93) return GOLD;
        if (v > 0.74) return Math.abs(((u * 44) % 1) - 0.5) * 2 + Math.abs(v - 0.835) * 15 < 0.62 ? GOLD : '#a13b40';
        if (v > 0.7) return GOLD;
        const R0 = Math.floor(v * 7),
          du = ((u * 30 + (R0 % 2) * 0.5) % 1) - 0.5,
          dv = ((v * 7) % 1) - 0.5;
        return Math.abs(du) + Math.abs(dv) < 0.2 ? '#e8c565' : '#2b7f86';
      },
      { th: 0.008 }
    );
    yield;
    for (let i = 0; i < 58; i++) {
      const p = shawl((i + 0.5) / 58, 1);
      b.beam(p, [p[0] * 1.02, p[1] - 0.045 - 0.008 * (i % 2), p[2] + (p[2] > -0.1 ? 0.006 : -0.004)], 0.0042, GOLD, {
        r2: 0.0022,
        seg: 5
      });
    }
    yield;
    // three strings of beads and a coin pendant on the breast
    for (const [r, d, c, n] of [
      [0.082, 0.02, '#a13b40', 22],
      [0.1, 0.05, GOLD, 24],
      [0.118, 0.088, '#e9dfc6', 26]
    ])
      for (let i = 0; i < n; i++) {
        const u = -1.75 + (i / (n - 1)) * 3.5;
        b.mt = 1;
        b.blob(
          0.0092,
          i % 6 === 3 ? TEAL : c,
          Math.sin(u) * r,
          0.312 - d * (0.5 + 0.5 * Math.cos(u)),
          -0.082 + Math.cos(u) * (r * 0.72 + d * 0.42),
          [1, 1, 1],
          { vary: 0.04, rough: 0 }
        );
        yield;
      }
    yield;
    b.mt = 4;
    b.cyl(0.03, 0.03, 0.008, GOLD, 0, 0.235, 0.087, [1.15, 0, 0], { seg: 28 });
    b.mt = 1;
    b.blob(0.0125, '#a13b40', 0, 0.236, 0.093, [1, 1, 0.5], { vary: 0, rough: 0 });
    yield* show(b, root);
  }
  // ---- head on its neck joint
  const head = grp(root, 0, 0.4, -0.08),
    inner = grp(head, 0, 0.185, 0.0);
  {
    const b = new Build(9902);
    yield* face(b);
    b.m = new THREE.Matrix4().setPosition(0, 0.022, 0);
    yield* turban(b);
    b.m = null;
    // grey curls let out at the temples
    b.mt = 1.15;
    for (const s of [-1, 1])
      for (let i = 0; i < (Build.lite ? 7 : 15); i++) {
        const P = [],
          g = i % 3,
          j = Math.floor(i / 3),
          ph = g * 1.9,
          L = 0.2 + g * 0.035 + (j % 2) * 0.012;
        for (let k = 0; k <= 16; k++) {
          const t = k / 16,
            a = t * (8 + g) + ph,
            q = 0.004 + 0.015 * sm(0.12, 0.5, t),
            o = j * 1.25;
          P.push([
            s * (0.146 + 0.006 * g + 0.012 * Math.sin(t * 3) + Math.cos(a) * q + Math.cos(o) * 0.0052 * (1 - t * 0.5)),
            0.112 - t * L,
            0.052 - g * 0.024 + Math.sin(a) * q + Math.sin(o) * 0.0052 * (1 - t * 0.5)
          ]);
          yield;
        }
        b.tube(P, 0.0048, 0.0014, ['#c9c4be', '#a7a19d', '#86807e'][(i + j) % 3], { per: 2, vary: 0.06 });
      }
    yield;
    b.mt = 4;
    for (const s of [-1, 1]) {
      b.add(new Ring(0.03, 0.0042, 7, 26), GOLD, [s * 0.158, -0.092, 0.0], [0, 0.35 * s, 0]);
      for (const k of [-1, 0, 1])
        b.beam([s * 0.158 + k * 0.014, -0.12, 0], [s * 0.158 + k * 0.016, -0.145, 0], 0.0035, GOLD, {
          r2: 0.006,
          seg: 7
        });
    }
    yield;
    // the jewel where the bands cross, and three feathers behind it
    b.add(new Ring(0.029, 0.0055, 8, 30), GOLD, [0, 0.172, 0.199], [-0.22, 0, 0], [1, 1.25, 1]);
    b.mt = 1;
    b.blob(0.027, '#b02d3a', 0, 0.172, 0.198, [1, 1.25, 0.5], { vary: 0, rough: 0 });
    b.blob(0.006, '#ffe3de', -0.008, 0.184, 0.209, [1, 1.2, 0.5], { vary: 0, rough: 0 });
    for (const [k, l, c] of [
      [-1, 0.19, PLUM],
      [1, 0.18, '#a13b40'],
      [0, 0.235, TEAL]
    ]) {
      const A = [k * 0.012, 0.19, k ? 0.17 : 0.178],
        f = (u, v) => {
          const e = (v - 0.5) * 2,
            w =
              0.041 *
              Math.sin(Math.PI * Math.min(1, u * 0.9 + 0.1)) ** 0.75 *
              e *
              (1 + 0.05 * e * e * Math.sin(u * TAU * 11)),
            h = l * u - Math.abs(e) * 0.014;
          return [
            A[0] + k * (0.02 * u + 0.085 * u * u) + w,
            A[1] + h,
            A[2] + 0.034 * Math.sin(u * 2.2) - 0.075 * u * u - Math.abs(w) * 0.28
          ];
        };
      b.mt = 5;
      yield* clothing(
        b,
        f,
        Build.lite ? 33 : 88,
        Build.lite ? 8 : 18,
        (u, v) => {
          const d = Math.hypot((u - 0.76) * 4.6, (v - 0.5) * 1.5);
          return d < 0.17
            ? '#1f2a5a'
            : d < 0.3
              ? '#3fb0a6'
              : d < 0.44
                ? GOLD
                : (u * 11 + 4 - Math.abs(v - 0.5) * 2.4) % 1 < 0.34
                  ? '#' + new THREE.Color(c).multiplyScalar(0.72).getHexString()
                  : c;
        },
        { th: 0.0018 }
      );
      b.beam(f(0, 0.5), f(0.5, 0.5), 0.0034, '#efe6d0', { r2: 0.0024, seg: 6 });
      b.beam(f(0.5, 0.5), f(0.95, 0.5), 0.0024, '#efe6d0', { r2: 0.001, seg: 6 });
      yield;
    }
    yield* show(b, inner);
  }
  // ---- eyes that look, and lids that close over them
  const eyes = [],
    lids = [];
  for (const s of [-1, 1]) {
    const g = grp(inner, s * EYE[0], EYE[1], EYE[2]),
      b = new Build(9904 + s);
    b.mt = 1;
    // one ball, painted in rings round the way it looks
    for (const [t0, t1, c] of [
      [0, 0.25, '#0b0a0c'],
      [0.25, 0.4, '#58c9b6'],
      [0.4, 0.54, '#2b9488'],
      [0.54, 0.62, '#123b40'],
      [0.62, Math.PI, '#f4ecd8']
    ])
      b.add(
        new THREE.SphereGeometry(ER, 36, t1 > 1 ? 16 : 3, 0, TAU, t0, t1 - t0).toNonIndexed(),
        c,
        [0, 0, 0],
        [Math.PI / 2, 0, 0],
        [1, 1, 1],
        0,
        0,
        0
      );
    b.blob(0.0034, '#ffffff', -0.007, 0.0085, ER - 0.0022, [1, 1, 0.5], { vary: 0, rough: 0 });
    yield* show(b, g);
    eyes.push(g);
    // upper lid: a shell of a ball with lashes on its edge
    for (const up of [1, 0]) {
      const l = grp(inner, s * EYE[0], EYE[1], EYE[2]),
        q = new Build(9906 + s + up * 3);
      q.mt = 1.15;
      const sh = new THREE.SphereGeometry(ER + 0.0028, 30, 12, 0, TAU, 0, Math.PI / 2).toNonIndexed();
      q.add(sh, up ? TEAL : '#b98463', [0, 0, 0], [up ? 0 : Math.PI, 0, 0], [1, 1, 1], 0, 0, 0.03);
      q.mt = 1;
      for (let i = 0; i < 22; i++) {
        const u = 0.25 + (i / 22) * (Math.PI - 0.5),
          v = 0.25 + ((i + 1) / 22) * (Math.PI - 0.5),
          r = ER + 0.0032;
        q.beam(
          [Math.cos(u) * r, 0, Math.sin(u) * r],
          [Math.cos(v) * r, 0, Math.sin(v) * r],
          up ? 0.0024 : 0.0014,
          '#2a1c1e',
          { seg: 5 }
        );
        if (up && i % 3 === 1)
          q.beam(
            [Math.cos(u) * r, 0, Math.sin(u) * r],
            [Math.cos(u) * (r + 0.013) + 0.003 * Math.cos(u), 0.006, Math.sin(u) * (r + 0.012)],
            0.0016,
            '#2a1c1e',
            { r2: 0.0006, seg: 4 }
          );
        yield;
      }
      yield* show(q, l);
      l.userData = { up, s };
      lids.push(l);
    }
  }
  yield;
  // ---- hands over the ball
  const hands = [];
  for (const s of [-1, 1]) {
    const g = grp(root, s * wrist[0], wrist[1] + 0.005, wrist[2] + 0.055),
      b = new Build(9912 + s);
    yield* hand(b, s);
    yield* show(b, g);
    hands.push({ g, s });
  }
  let lx = 0,
    hx = 0,
    bl = 1.5,
    shut = 0,
    lift = 0;
  const E = (a, b, dt, k) => a + (b - a) * (1 - Math.exp(-dt * k));
  const api = {
    root,
    head,
    // look: the angle to whoever is there; talk 0..1; on: has power
    step(dt, T, look, talk, on) {
      lx = E(lx, on ? look : 0, dt, 9);
      hx = E(hx, on ? look * 0.72 : 0.12, dt, 2.1);
      lift = E(lift, on ? 1 : 0, dt, 1.6);
      bl -= dt;
      if (bl < 0) bl = 2.2 + (Math.sin(T * 7.7) * 0.5 + 0.5) * 3;
      const k = on ? (bl < 0.2 ? Math.sin((bl / 0.2) * Math.PI) : 0) : 0.62;
      shut = E(shut, Math.max(k, talk * 0.12), dt, 34);
      head.rotation.set(
        (1 - lift) * 0.24 + Math.sin(T * 0.9) * 0.012 * lift + talk * 0.05 * Math.sin(T * 8.5),
        hx,
        Math.sin(T * 0.55) * 0.03 * lift - 0.045
      );
      const gz = Math.max(-0.5, Math.min(0.5, lx - hx));
      for (const e of eyes) e.rotation.set(0.05 * talk, gz, 0);
      for (const l of lids) {
        const { up, s } = l.userData;
        l.rotation.set(up ? -0.43 + shut * 0.98 : 0.46 - shut * 0.16, 0, up ? -s * 0.1 * (1 - shut) : s * 0.05);
      }
      for (const { g, s } of hands) {
        const t = T * 1.15 + s * 0.9;
        g.position.y = wrist[1] + 0.005 + lift * (0.014 + 0.012 * Math.sin(t)) + talk * 0.02;
        g.rotation.set(
          0.1 - lift * 0.12 + Math.sin(t * 0.8) * 0.06 * lift,
          -s * (0.62 + Math.sin(t * 0.6) * 0.07 * lift),
          -s * 0.34
        );
      }
    }
  };
  api.step(0.5, 0, 0, 0, false);
  return api;
}
