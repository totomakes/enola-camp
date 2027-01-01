// Jesterday's Treasury: an old safe on a pallet, painted with spirals, wrapped in chain. Caps went in through the slot on top; the ledger hangs on its side and every page of it is full.
// The door looks along +z and a little to the side, so that you see the ledger too. Fits in a square of 3 x 3.
import * as THREE from 'three';
import { Build } from './models.js';
import { Turned } from './look.js';
import { blot, plate, tuftOf, moss } from './kit.js';
import { word } from './letters.js';
import { at, board } from './trim.js';
import * as J from './jestkit.js';
import { Ring } from './jestkit.js';
const { PI, TAU } = J,
  W = 0.58,
  H = 1.5,
  D = 0.52,
  Y = 0.3,
  STEEL = '#93a09f',
  IRON = '#6d6a68',
  BRASS = '#c89a3c',
  VL = (...a) => new THREE.Vector2(...a),
  rr = (w, h, r, n = 6) => {
    const P = [];
    for (const [sx, sy, a0] of [
      [1, 1, 0],
      [-1, 1, 1],
      [-1, -1, 2],
      [1, -1, 3]
    ])
      for (let i = 0; i <= n; i++) {
        const a = ((a0 + i / n) * PI) / 2;
        P.push([sx * (w - r) + Math.cos(a) * r, sy * (h - r) + Math.sin(a) * r]);
      }
    return P;
  },
  // links that follow any line, each turned a quarter from the one before
  links = (b, P, r, col) => {
    const c = new THREE.CatmullRomCurve3(P.map(p => new THREE.Vector3(...p))),
      n = Math.round(c.getLength() / (r * 2.55)),
      m = new THREE.Matrix4(),
      e = new THREE.Euler(),
      X = new THREE.Vector3(),
      Z = new THREE.Vector3(),
      up = new THREE.Vector3();
    b.mt = 4;
    for (let i = 0; i < n; i++) {
      const p = c.getPointAt((i + 0.5) / n),
        t = c.getTangentAt((i + 0.5) / n);
      up.set(p.x, 0, p.z).normalize();
      X.crossVectors(t, up).normalize();
      Z.crossVectors(X, t);
      m.makeBasis(X, t, Z);
      if (i % 2) m.multiply(new THREE.Matrix4().makeRotationY(PI / 2 - 0.35));
      else m.multiply(new THREE.Matrix4().makeRotationY(0.25));
      e.setFromRotationMatrix(m);
      b.add(
        new Ring(r, r * 0.29, 6, 14).scale(0.76, 1.42, 1),
        i % 7 === 3 ? '#8a5a3c' : col,
        p.toArray(),
        [e.x, e.y, e.z],
        [1, 1, 1],
        0,
        0,
        0.1
      );
    }
  },
  // a spiral somebody painted with a wide brush, in one go: it starts thick and runs dry
  spiral = (b, x, y, r, turns, w, col, z, a0 = 0) => {
    const n = Math.round(turns * 26),
      A = [],
      B = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n,
        a = a0 + t * turns * TAU,
        q = r * (0.1 + 0.9 * t) * (1 + 0.025 * Math.sin(a * 3)),
        h = w * Math.min(1, 0.5 + t * 9) * (1 - 0.5 * t) * (1 + 0.1 * Math.sin(i * 0.9)) * (i === n ? 0.3 : 1);
      A.push([x + Math.cos(a) * (q + h), y + Math.sin(a) * (q + h)]);
      B.push([x + Math.cos(a) * (q - h), y + Math.sin(a) * (q - h)]);
    }
    b.mt = 7;
    plate(b, [...A, ...B.reverse()], z - 0.004, z + 0.004, col, { bevel: 0 });
  },
  // rust that ran down from a seam: thin tongues, each its own length
  runs = (b, x0, x1, y, len, n, z) => {
    b.mt = 7;
    for (let i = 0; i < n; i++) {
      const x = x0 + ((x1 - x0) * (i + 0.5 + 0.35 * Math.sin(i * 5.3))) / n,
        l = len * (0.3 + 0.7 * Math.abs(Math.sin(i * 2.9 + x * 9))),
        w = 0.007 + 0.008 * Math.abs(Math.sin(i * 1.7));
      plate(
        b,
        [
          [x - w * 1.9, y],
          [x - w, y - l * 0.18],
          [x - w * 0.8, y - l * 0.7],
          [x, y - l],
          [x + w * 0.8, y - l * 0.66],
          [x + w, y - l * 0.14],
          [x + w * 2.1, y]
        ],
        z - 0.003,
        z + 0.002,
        i % 3 ? '#96593a' : '#7d4630',
        { bevel: 0 }
      );
    }
  };
function* treasury(X, o) {
  const S = J.stand(X, o),
    b = J.build(9921),
    TURN = 0.42;
  // the pallet: three bearers, blocks, seven boards, one broken
  yield;
  at(b, 0.02, 0, 0, TURN - 0.07, () => {
    for (const z of [-0.72, 0, 0.72]) {
      at(b, 0, 0.055, z, 0, () => board(b, 1.9, 0.15, 0.05, '#8a6a44', { split: 0.3 }));
      for (const x of [-0.83, 0, 0.83]) {
        b.mt = 2;
        b.box(0.2, 0.15, 0.14, ['#a07e52', '#8f6e46', '#ab8a5c'][(Math.round(x * 3 + z * 5) + 9) % 3], x, 0.13, z, [
          0,
          0.04 * x,
          0
        ]);
      }
    }
    for (let i = 0; i < 8; i++)
      at(b, (i - 3.5) * 0.262, 0.25 + 0.006 * (i % 3), i === 7 ? 0.16 : 0, PI / 2 + 0.012 * Math.sin(i * 5), () =>
        board(b, i === 7 ? 1.3 : 1.68, 0.2, 0.045, ['#b8935f', '#a67f4e', '#c29d69'][(i * 2) % 3], {
          split: i === 7 ? 1 : 0.3,
          nails: 1
        })
      );
  });
  yield;
  at(b, 0, Y, 0, TURN, () => {
    const C = 0.07 + H / 2;
    // feet
    b.mt = 4;
    for (const x of [-1, 1])
      for (const z of [-1, 1])
        b.cyl(0.075, 0.095, 0.1, '#3f4247', x * (W - 0.12), 0.02, z * (D - 0.12), [0, 0, 0], { seg: 18 });
    at(b, 0, C, 0, 0, () => {
      b.mt = 7;
      plate(b, rr(W, H / 2, 0.07), -D, D - 0.03, STEEL, { bevel: 0.035 });
      // a band of thicker steel round the front, and the door set into it
      plate(b, rr(W + 0.012, H / 2 + 0.012, 0.075), D - 0.16, D, '#84918f', {
        bevel: 0.02,
        holes: [rr(W - 0.085, H / 2 - 0.085, 0.045).reverse()]
      });
      plate(b, rr(W - 0.1, H / 2 - 0.1, 0.04), D - 0.08, D + 0.012, '#a0acaa', { bevel: 0.022 });
      plate(b, rr(W - 0.17, H / 2 - 0.17, 0.03), D, D + 0.024, STEEL, { bevel: 0.01 });
      b.mt = 4;
      // hinges
      for (const y of [-0.48, 0.48]) {
        b.cyl(0.032, 0.032, 0.2, IRON, W - 0.055, y, D + 0.028, [0, 0, 0], { seg: 16 });
        for (const q of [-0.1, 0, 0.1])
          b.add(new Ring(0.033, 0.006, 6, 18), '#4a4746', [W - 0.055, y + q, D + 0.028], [PI / 2, 0, 0]);
        plate(
          b,
          rr(0.1, 0.065, 0.03).map(([x, q]) => [x + W - 0.19, q + y]),
          D + 0.02,
          D + 0.036,
          '#8d8f96',
          { bevel: 0.005 }
        );
        for (const x of [-0.05, 0.03]) b.blob(0.014, '#4a4746', W - 0.19 + x, y, D + 0.038, [1, 1, 0.6], { rough: 0 });
      }
      // rivets along the band
      for (let i = 0; i < 7; i++)
        for (const s of [-1, 1]) {
          b.blob(0.015, '#a5b4bb', s * (W - 0.035), (i / 6 - 0.5) * (H - 0.16), D + 0.002, [1, 1, 0.6], { rough: 0 });
          if (i < 5)
            b.blob(0.015, '#a5b4bb', (i / 4 - 0.5) * (W * 2 - 0.3), s * (H / 2 - 0.035), D + 0.002, [1, 1, 0.6], {
              rough: 0
            });
        }
      // the paint: a great pink spiral behind the dial, an orange one on the side, and rust coming through
      spiral(b, 0.03, 0.27, 0.34, 2.3, 0.036, '#e58aa0', D + 0.026, 0.5);
      spiral(b, 0.24, -0.47, 0.13, 2, 0.02, '#e88a48', D + 0.026, 2);
      for (const [x, y, r, q] of [
        [-0.37, -0.5, 0.1, 0.07],
        [0.33, 0.52, 0.09, 0.06],
        [-0.3, 0.55, 0.06, 0.05],
        [0.02, -0.55, 0.12, 0.04]
      ])
        blot(b, x, y, r, q, '#8d4f30', D + 0.026);
      runs(b, -0.4, 0.4, 0.575, 0.3, 11, D + 0.027);
      runs(b, 0.3, 0.46, 0.4, 0.34, 3, D + 0.027);
      for (const s of [-1, 1])
        at(b, s * W, 0, 0, (s * PI) / 2, () => {
          b.mt = 7;
          plate(b, rr(D - 0.13, H / 2 - 0.14, 0.03), 0, 0.014, '#9ba6a3', { bevel: 0.006 });
          spiral(b, s < 0 ? 0.04 : 0, 0.3, 0.27, 2.2, 0.032, s < 0 ? '#e88a48' : '#e58aa0', 0.016, 1);
          for (const [x, y, r, q] of [
            [-0.25, -0.5, 0.12, 0.09],
            [0.28, -0.35, 0.08, 0.13],
            [0.2, 0.55, 0.1, 0.05]
          ])
            blot(b, x, y, r, q, '#8d4f30', 0.016);
          runs(b, -0.36, 0.36, 0.6, 0.4, 12, 0.017);
        });
      // the slot on top, with the funnel the caps went through
      b.mt = 4;
      at(b, 0.02, H / 2, -0.06, 0.3, () => {
        b.add(
          new Turned(
            [
              [0.07, 0],
              [0.075, 0.1],
              [0.2, 0.25],
              [0.212, 0.262],
              [0.205, 0.275],
              [0.19, 0.262],
              [0.06, 0.1],
              [0.05, 0.02]
            ].map(q => VL(...q)),
            30
          ),
          BRASS
        );
        for (const y of [0.1, 0.262])
          b.add(new Ring(y > 0.2 ? 0.207 : 0.078, 0.012, 7, 36), '#a97f2d', [0, y, 0], [PI / 2, 0, 0]);
        for (let i = 0; i < 4; i++)
          b.blob(0.014, '#8d6a24', Math.cos(i * 1.57) * 0.1, 0.012, Math.sin(i * 1.57) * 0.1, [1, 0.6, 1], {
            rough: 0
          });
        b.cyl(0.125, 0.13, 0.014, '#a97f2d', 0, 0.006, 0, [0, 0, 0], { seg: 30 });
        // the last ones did not fit any more
        [
          ['#d8452f', 0.06, 0.2, 0.05, 0.5, 0.3],
          ['#0ba39a', -0.07, 0.19, 0.03, -0.4, 0.2],
          ['#ffc21f', 0.02, 0.215, -0.08, 0.2, -0.5],
          ['#e6377f', 0.0, 0.25, 0.01, 0.25, 0.15]
        ].forEach(([c, x, y, z, p, q]) => cap(b, c, x, y, z, [p, 0, q], 0.072));
      });
      [
        ['#ff9d2e', -0.33, 0.2],
        ['#5a2ea6', -0.24, 0.31],
        ['#d8452f', 0.38, -0.25]
      ].forEach(([c, x, z]) => cap(b, c, x, H / 2 + 0.002, z, [0, x, 0], 0.072));
    });
    // moss on the shady corner
    moss(b, 0.36, H + 0.075, -0.34, 0.2, 0.16, 0.07);
    // the chain: twice round, pulled down to the lock in front
    const E = 0.055,
      a = W + E,
      c = D + E + 0.02;
    const g = W + 0.235;
    links(
      b,
      [
        [-0.08, 0.53, c + 0.05],
        [-0.32, 0.6, c + 0.01],
        [-a + 0.05, 0.68, c - 0.02],
        [-a - 0.02, 0.7, c - 0.1],
        [-g + 0.03, 0.71, 0.36],
        [-g, 0.7, 0.1],
        [-g + 0.03, 0.72, -0.16],
        [-a, 0.78, -c + 0.14],
        [-a + 0.08, 0.8, -c],
        [0, 0.82, -c],
        [a - 0.08, 0.82, -c],
        [a, 0.8, -c + 0.1],
        [a, 0.72, 0],
        [a, 0.7, c - 0.12],
        [a - 0.05, 0.68, c - 0.03],
        [0.28, 0.58, c + 0.02],
        [-0.04, 0.53, c + 0.05]
      ],
      0.036,
      '#8b8a8c'
    );
    links(
      b,
      [
        [-0.08, 0.52, c + 0.07],
        [-0.3, 0.42, c + 0.03],
        [-a + 0.05, 0.3, c - 0.02],
        [-a - 0.01, 0.28, c - 0.12],
        [-a - 0.01, 0.24, 0],
        [-a, 0.26, -c + 0.1],
        [-a + 0.08, 0.26, -c],
        [a - 0.08, 0.24, -c],
        [a, 0.26, -c + 0.1],
        [a, 0.32, 0],
        [a, 0.28, c - 0.12],
        [a - 0.05, 0.3, c - 0.02],
        [0.28, 0.42, c + 0.03],
        [-0.04, 0.52, c + 0.07]
      ],
      0.036,
      '#7d7c80'
    );
    // the ledger, standing in the chain at its side: covers, a swollen block of pages, slips that stick out
    at(b, -W - 0.055, 0.72, 0.1, -PI / 2 + 0.05, () => {
      const w = 0.22,
        h = 0.3,
        t = 0.055;
      b.mt = 5;
      for (const [z0, k] of [
        [-0.012, 1],
        [t * 2, 1.02]
      ])
        plate(b, rr(w * k, h, 0.018), z0, z0 + 0.016, '#7d3a2b', { bevel: 0.005 });
      b.add(
        new THREE.CylinderGeometry(t + 0.014, t + 0.014, h * 2, 14, 1, false, 0, PI),
        '#6b2f24',
        [-w + 0.01, 0, t + 0.002],
        [0, PI, 0]
      );
      for (const y of [-0.19, 0, 0.19])
        b.tube(
          [0, 0.5, 1].map(q => [
            -w + 0.01 - Math.sin(q * PI) * (t + 0.02),
            y,
            t + 0.002 - Math.cos(q * PI) * (t + 0.02)
          ]),
          0.011,
          0.011,
          BRASS,
          { per: 6 }
        );
      b.mt = 1;
      for (let i = 0; i < 9; i++) {
        const q = 0.006 * Math.sin(i * 2.3);
        plate(
          b,
          rr(w - 0.02 + q, h - 0.02 + q * 0.7, 0.006, 1),
          0.006 + i * 0.0112,
          0.0152 + i * 0.0112,
          i % 2 ? '#e9dcbc' : '#dccba5',
          { bevel: 0 }
        );
      }
      [
        [0.05, 0.33, 0.2, '#f0e6cc'],
        [-0.08, 0.32, -0.15, '#e5b9c2'],
        [0.16, 0.315, 0.1, '#f0e6cc']
      ].forEach(([x, y, r, c2], i) =>
        at(b, x, y - 0.03, 0.03 + i * 0.022, 0, () =>
          plate(
            b,
            rr(0.035, 0.05, 0.004, 1).map(([p, q]) => [p + r * q, q]),
            0,
            0.003,
            c2,
            { bevel: 0 }
          )
        )
      );
      // brass corners and a plate with a cap drawn on it
      b.mt = 4;
      for (const x of [-1, 1])
        for (const y of [-1, 1])
          plate(
            b,
            [
              [x * 0.222, y * 0.3],
              [x * 0.15, y * 0.3],
              [x * 0.222, y * 0.228]
            ],
            t * 2 + 0.015,
            t * 2 + 0.021,
            BRASS,
            { bevel: 0 }
          );
      b.mt = 7;
      plate(
        b,
        rr(0.13, 0.085, 0.02).map(([p, q]) => [p + 0.01, q + 0.1]),
        t * 2 + 0.014,
        t * 2 + 0.022,
        '#e9dcbc',
        { bevel: 0.002 }
      );
      b.mt = 1;
      word(b, 'CAPS', -0.092, 0.068, 0.06, 0.006, '#4b2c22', t * 2 + 0.026);
      b.mt = 4;
      b.add(new Ring(0.032, 0.008, 7, 20), BRASS, [0.1, 0.335, 0.05], [0, 0.4, 0]);
    });
    links(
      b,
      [
        [-W - 0.09, 1.09, 0.2],
        [-W - 0.1, 1.2, 0.17],
        [-W - 0.03, 1.36, 0.1],
        [-W - 0.02, 1.44, 0.06]
      ],
      0.02,
      BRASS
    );
    b.mt = 4;
    b.add(new Ring(0.032, 0.01, 7, 20), IRON, [-W - 0.014, 1.47, 0.05], [0, 0, 0]);
  });
  // a pencil on a string, and a cup of caps somebody meant to bring in
  yield;
  at(b, -0.64, 0.25, 0.68, 0.5, () => {
    b.mt = 7;
    b.add(
      new Turned(
        [
          [0, 0],
          [0.085, 0],
          [0.09, 0.02],
          [0.11, 0.19],
          [0.117, 0.2],
          [0.108, 0.2],
          [0.085, 0.06]
        ].map(q => VL(...q)),
        26
      ),
      '#3d8f8c'
    );
    ['#d8452f', '#ffc21f', '#e6377f', '#fff4df', '#0ba39a', '#ff9d2e'].forEach((c, i) =>
      cap(
        b,
        c,
        Math.cos(i * 1.3) * 0.05 * (i < 5 ? 1 : 0),
        0.15 + 0.014 * i,
        Math.sin(i * 1.3) * 0.05,
        [0.3 * Math.sin(i), 0, 0.4 * Math.cos(i * 2)],
        0.052
      )
    );
  });
  cap(b, '#ffc21f', 0.52, 0.262, 0.86, [0, 0, 0], 0.072);
  cap(b, '#0ba39a', -0.3, 0.262, 0.92, [0, 1, 0], 0.072);
  yield;
  for (const [x, z, k] of [
    [-0.95, 0.5, 1],
    [0.98, -0.45, 2],
    [0.75, 0.95, 3],
    [-0.5, -1.05, 4]
  ]) {
    tuftOf(b, x, 0, z, 11, 0.34 + 0.05 * k, { lean: 0.5 });
    moss(b, x * 0.92, 0.03, z * 0.92, 0.2, 0.15, 0.1);
  }
  yield* S.show(b);
  // the parts that move: the dial, the handle, the lock
  const c = Math.cos(TURN),
    s = Math.sin(TURN),
    P = (x, y, z) => [x * c + z * s, y, z * c - x * s],
    dial = S.group(...P(0.03, Y + 0.07 + H / 2 + 0.27, D + 0.03)),
    grip = S.group(...P(-0.31, Y + 0.07 + H / 2 + 0.01, D + 0.03)),
    lock = S.group(...P(-0.06, Y + 0.53, D + 0.14));
  for (const g of [dial, grip, lock]) g.rotation.order = 'YXZ';
  for (const g of [dial, grip, lock]) g.rotation.y = TURN;
  yield;
  {
    const q = J.build(9922);
    q.mt = 4;
    const face = (pts, col) =>
      q.add(
        new Turned(
          pts.map(p => VL(...p)),
          36
        ),
        col,
        [0, 0, 0],
        [PI / 2, 0, 0]
      );
    yield;
    face(
      [
        [0.12, 0],
        [0.12, 0.02],
        [0.11, 0.032],
        [0, 0.032]
      ],
      '#2f3338'
    );
    yield;
    face(
      [
        [0.052, 0.03],
        [0.05, 0.075],
        [0.04, 0.088],
        [0, 0.09]
      ],
      '#b9bcc4'
    );
    yield;
    for (let i = 0; i < 20; i++) {
      yield;
      const a = (i / 20) * TAU;
      yield;
      q.beam(
        [Math.cos(a) * (i % 5 ? 0.092 : 0.078), Math.sin(a) * (i % 5 ? 0.092 : 0.078), 0.034],
        [Math.cos(a) * 0.106, Math.sin(a) * 0.106, 0.034],
        i % 5 ? 0.0025 : 0.0045,
        '#efe6d0',
        { seg: 5 }
      );
      yield;
      q.beam(
        [Math.cos(a) * 0.053, Math.sin(a) * 0.053, 0.036],
        [Math.cos(a) * 0.052, Math.sin(a) * 0.052, 0.074],
        0.005,
        '#8d9096',
        { seg: 5 }
      );
    }
    yield* S.show(q, dial);
  }
  yield;
  {
    const q = J.build(9923);
    q.mt = 4;
    q.cyl(0.06, 0.07, 0.03, '#5d5a55', 0, 0, 0.012, [PI / 2, 0, 0], { seg: 24 });
    q.cyl(0.03, 0.034, 0.09, '#a9abb3', 0, 0, 0.05, [PI / 2, 0, 0], { seg: 18 });
    for (let i = 0; i < 3; i++) {
      const a = (i / 3) * TAU + 0.5;
      q.beam([0, 0, 0.082], [Math.cos(a) * 0.125, Math.sin(a) * 0.125, 0.09], 0.013, '#a9abb3', { r2: 0.011, seg: 12 });
      q.blob(0.026, BRASS, Math.cos(a) * 0.13, Math.sin(a) * 0.13, 0.09, [1, 1, 1], { rough: 0 });
    }
    q.blob(0.036, '#c8cad0', 0, 0, 0.092, [1, 1, 0.6], { rough: 0 });
    yield* S.show(q, grip);
  }
  yield;
  {
    const q = J.build(9924);
    q.mt = 4;
    yield;
    q.tube(
      [
        [-0.055, -0.1, 0],
        [-0.058, 0.0, 0],
        [-0.04, 0.055, 0],
        [0, 0.075, 0],
        [0.04, 0.055, 0],
        [0.058, 0, 0],
        [0.055, -0.1, 0]
      ],
      0.014,
      0.014,
      '#c8cad0',
      { per: 4 }
    );
    yield;
    plate(
      q,
      rr(0.1, 0.085, 0.03).map(([x, y]) => [x, y - 0.165]),
      -0.035,
      0.035,
      BRASS,
      { bevel: 0.012 }
    );
    yield;
    plate(
      q,
      rr(0.07, 0.055, 0.02).map(([x, y]) => [x, y - 0.165]),
      0.03,
      0.041,
      '#dbb45c',
      { bevel: 0.004 }
    );
    q.mt = 1;
    q.cyl(0.015, 0.015, 0.006, '#2b2320', 0, -0.152, 0.042, [PI / 2, 0, 0], { seg: 14 });
    yield;
    plate(
      q,
      [
        [-0.006, -0.155],
        [0.006, -0.155],
        [0.011, -0.196],
        [-0.011, -0.196]
      ],
      0.038,
      0.045,
      '#2b2320',
      { bevel: 0 }
    );
    yield* S.show(q, lock);
  }
  let on = 0,
    k = 0,
    shake = 0,
    turn = 0,
    want = 0;
  const wd = S.w(...P(0.03, Y + 0.07 + H / 2 + 0.27, D + 0.16)),
    e1 = S.w(...P(0.02, Y + H + 0.38, -0.06));
  return {
    root: S.root,
    spot: S.w(0, 1.2, 1.9),
    solid: { x: o.x, z: o.z, hx: 0.97, hz: 0.88, a: (o.a || 0) + TURN, y0: o.y - 1, y1: o.y + Y + H + 0.1 },
    half: [1.35, 1.35],
    // somebody tries the handle: the dial spins, the lock jumps, nothing opens
    rattle() {
      shake = 1;
      want += 2.2 + (Math.round(want * 7) % 3);
    },
    power(w, now) {
      on = w ? 1 : 0;
      if (now) k = on;
    },
    step(dt, T) {
      k += (on - k) * (1 - Math.exp(-dt * 2));
      shake *= Math.exp(-dt * 2.6);
      turn += (want - turn) * (1 - Math.exp(-dt * 4));
      dial.rotation.z = -turn;
      grip.rotation.z = -0.5 * shake * Math.sin(T * 17);
      lock.rotation.z = 0.05 * Math.sin(T * 0.9) + 0.45 * shake * Math.sin(T * 13);
      lock.rotation.x = -0.25 * shake * Math.abs(Math.sin(T * 13));
    },
    draw(dot, T) {
      if (k < 0.02) return;
      const f = 0.7 + 0.3 * Math.sin(T * 1.7);
      dot(wd, 0.5, 1, 0.62, 0.7, 0.35 * k * f);
      dot(e1, 0.6, 1, 0.8, 0.4, 0.4 * k * f);
    }
  };
}
// a crown cap with its teeth
function cap(b, col, x, y, z, rot, r) {
  const mt = b.mt,
    n = 21;
  b.mt = 7;
  const g = new THREE.LatheGeometry(
      [
        [0, 0.38],
        [0.6, 0.37],
        [0.86, 0.3],
        [0.96, 0.16],
        [1, 0]
      ]
        .map(q => VL(q[0] * r, q[1] * r))
        .reverse(),
      Build.lite ? 12 : n * 2
    ),
    a = g.attributes.position;
  for (let i = 0; i < a.count; i++) {
    const q = Math.hypot(a.getX(i), a.getZ(i)) / r;
    if (q > 0.93) {
      const f = 1 + 0.085 * Math.cos(Math.atan2(a.getZ(i), a.getX(i)) * n);
      a.setX(i, a.getX(i) * f);
      a.setZ(i, a.getZ(i) * f);
    }
  }
  b.add(g, col, [x, y, z], rot, [1, 1, 1], 0, 0, 0.02);
  b.add(new Ring(r * 0.98, r * 0.06, 5, 30), '#c9c4b8', [x, y, z], [rot[0] + PI / 2, rot[1], rot[2]]);
  b.mt = mt;
}
export const makeTreasury = J.light(treasury);
