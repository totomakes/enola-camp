// The old hollow trees you travel through: in at the door of one, out at the door of another. All four are one family, and every camp looks after its own.
// makeWayTree(kind) gives { body, glow, ring, hang, solids, mouth, pivot }, all in the tree's own space with the door towards +z.
// growWayTree(kind) is the same as a generator, for a maker that stops for breath.
import * as THREE from 'three';
import { MT, TILE } from './look.js';
import { Build } from './models.js';
import { TAU, on, plate, tuftOf, raw, made } from './kit.js';
import { few, hull, limb, green, star } from './firstbits.js';
import { ell, say, sign } from './firstbuild.js';

const P = (b, f) => made(b, MT.PAINT, f),
  M = (b, f) => made(b, MT.METAL, f),
  W = (b, f) => made(b, MT.WOOD, f),
  C = (b, f) => made(b, MT.CLOTH, f),
  N = (b, f) => made(b, MT.PLAIN, f),
  CREAM = '#fff0cc',
  LOOKS = {
    enola: {
      name: 'ENOLA',
      bark: ['#7a5038', '#6d4631', '#85593e', '#744a34'],
      leaf: ['#5d8a45', '#7fa84e', '#4f8a62'],
      under: '#3f6a3a',
      board: ['#2f5a58', '#376863'],
      lamp: ['#3f8f88', '#d9a24a', '#c8503a', '#3f8f88'],
      ring: '#ffd27a'
    },
    first: {
      name: 'FIRST CAMP',
      bark: ['#85553a', '#774a33', '#926044', '#7e5038'],
      leaf: ['#86a952', '#6f9a48', '#d9963a'],
      under: '#587a38',
      board: ['#a8402c', '#b84a32'],
      lamp: ['#f0b83a', '#c8503a', '#4f8f88', '#f0b83a'],
      ring: '#ffc46a'
    },
    ripio: {
      name: 'RIPIO',
      bark: ['#6c5244', '#5f483c', '#786050', '#675044'],
      leaf: ['#8f9a3f', '#a8a84a', '#6f8040'],
      under: '#66703a',
      board: ['#7c3f2a', '#8c4a30'],
      lamp: ['#d9743a', '#8d867c', '#d9a24a', '#8d867c'],
      ring: '#ffae5a'
    },
    jest: {
      name: 'JESTERDAY',
      bark: ['#7c4a48', '#6e403f', '#8a5550', '#754543'],
      leaf: ['#5f9a6a', '#e0a03a', '#c8577a'],
      under: '#3f7552',
      board: ['#4a3468', '#553d76'],
      lamp: ['#c8503a', '#f0b83a', '#3f78a8', '#c8577a'],
      ring: '#ffc88a'
    }
  },
  HW = 0.65,
  H = 2,
  TOP = 4.35;

// how far the bark is from the middle, and where a place on it is
const base = y => {
    const T = [
      [-0.35, 1.62],
      [0, 1.36],
      [0.5, 1.22],
      [1.2, 1.14],
      [2.2, 1.06],
      [3.2, 0.98],
      [TOP, 1.0]
    ];
    for (let i = 1; i < T.length; i++)
      if (y <= T[i][0] || i === T.length - 1) {
        const k = Math.min(1, Math.max(0, (y - T[i - 1][0]) / (T[i][0] - T[i - 1][0])));
        return T[i - 1][1] + (T[i][1] - T[i - 1][1]) * k;
      }
  },
  thick = (a, y) => {
    const back = 0.35 + 0.65 * Math.min(1, Math.abs(Math.atan2(Math.sin(a), Math.cos(a))) / 1.1),
      foot = Math.exp(-Math.max(0, y) * 0.9);
    return (
      base(y) *
      (1 +
        back * (0.055 + 0.05 * foot) * Math.cos(a * 7 + y * 0.5) +
        0.035 * Math.cos(a * 3 - y * 0.9) +
        0.025 * Math.sin(y * 3.1 + a * 2))
    );
  },
  bark = (a, y, k = 1, out = 0) => {
    const r = thick(a, y) * k + out;
    return [Math.sin(a) * r, y, Math.cos(a) * r];
  },
  // flat things laid on the bark: x along it, y up
  skin =
    (out = 0.03) =>
    (x, y) =>
      bark(x / 1.08, y, 1, out),
  // the door: t from the left foot over the top to the right one
  arch = (t, s = 1) => {
    const c = Math.cos(t * Math.PI),
      q = Math.sin(t * Math.PI);
    return [
      -Math.sign(c) * Math.abs(c) ** 0.55 * HW * s * (1 + 0.03 * Math.sin(t * 9)),
      q ** 0.72 * H * (0.1 + 0.9 * s)
    ];
  },
  halfDoor = y => {
    if (y >= H) return 0;
    const q = (Math.max(0, y) / H) ** (1 / 0.72);
    return (1 - q * q) ** 0.275 * HW;
  },
  // something that stands on the bark, looking outwards
  stick = (b, a, y, f, roll = 0, out = 0.02) => on(b, bark(a, y, 1, out), [0, a, roll], f);

const ROOTS = [
    [0.98, 2.55, 0.27],
    [1.75, 2.9, 0.3],
    [2.5, 2.45, 0.26],
    [3.3, 2.75, 0.28],
    [4.05, 2.4, 0.25],
    [4.72, 2.85, 0.3],
    [5.36, 2.5, 0.27]
  ],
  root = ([a, L], k = 0) => {
    const w = 0.14 * Math.sin(a * 5),
      p = (r, y, d) => [Math.sin(a + d) * r, y, Math.cos(a + d) * r];
    return [
      p(0.85, 1.15, 0),
      p(1.3, 1.02 + 0.1 * Math.sin(a * 3), w * 0.3),
      p(L * 0.68, 0.86 + 0.14 * Math.cos(a * 4) + k, w),
      p(L * 0.9, 0.34 + k, w * 1.4),
      p(L, -0.3, w * 1.7)
    ];
  };
const BOUGHS = [
  // which way, how far, how high it ends, how thick, and whether it was sawn off
  [0.75, 1.35, 5.35, 0.3, 0],
  [1.9, 1.5, 5.15, 0.33, 0],
  [2.9, 1.05, 5.75, 0.32, 1],
  [4.0, 1.5, 5.3, 0.3, 0],
  [5.3, 1.45, 5.55, 0.32, 0],
  [0.1, 0.25, 6.1, 0.4, 0]
];

// the wood itself
function* trunk(b, L, kind) {
  const n = few(b, 26, 15, 12),
    Y = few(
      b,
      [-0.35, 0, 0.3, 0.7, 1.1, 1.5, 1.8, 1.94, 2, 2.3, 2.8, 3.3, 3.8, TOP],
      [-0.35, 0, 0.7, 1.4, 1.85, 2, 2.8, 3.6, TOP],
      [-0.35, 0.7, 1.7, 2, 3.2, TOP]
    ),
    m = Y.length - 1;
  made(b, MT.BARK, () =>
    hull(
      b,
      (u, v) => {
        const y = Y[Math.round(v * m)],
          a0 = Math.asin(Math.min(0.9, halfDoor(y) / base(y)));
        return bark(a0 + (TAU - 2 * a0) * u, y);
      },
      n,
      m,
      (u, v) => L.bark[(Math.floor(u * 17) * 3 + Math.floor(v * 5 + u * 3)) % 4],
      { open: 1, flip: 1, vary: 0.12 }
    )
  );
  // where the boughs part, the top closes over them
  made(b, MT.BARK, () =>
    hull(
      b,
      (u, v) => {
        const p = bark(u * TAU, TOP, 1 - v * 0.99);
        p[1] += 0.55 * Math.sin((v * Math.PI) / 2) + 0.1 * Math.sin(u * TAU * 5) * v * (1 - v) * 4;
        return p;
      },
      few(b, 20, 12, 8),
      few(b, 3, 2, 1),
      L.bark[1],
      { flip: 1, vary: 0.12 }
    )
  );
  yield;
  // the bark has healed round the door in a thick roll
  const lip = Array.from({ length: 9 }, (_, i) => {
    const [x, y] = arch(i / 8, 1.07);
    return [x, y - (i % 8 ? 0 : 0.12), Math.sqrt(Math.max(0.1, base(y) ** 2 - x * x)) * (i % 8 ? 1.01 : 1.04)];
  });
  const lipCol = kind === 'jest' ? (u, v) => (Math.abs(v - 0.5) < 0.2 ? '#fbf1e0' : '#d8322e') : L.bark[2];
  limb(b, lip, (v, a) => 0.15 + 0.05 * Math.abs(v - 0.5) + 0.02 * Math.sin(v * 21 + a), lipCol, {
    n: few(b, 8, 5, 5),
    m: few(b, 22, 13, 9),
    mt: kind === 'jest' ? MT.PAINT : MT.BARK,
    rough: 0.05,
    ref: [0, 0, 1]
  });
  // inside: step after step, smaller and smaller, the way down looks longer than the tree is thick
  const S = DEEP,
    k = few(b, 16, 10, 8);
  made(b, MT.BARK, () => {
    for (let i = 0; i < S.length - 1; i += 2)
      hull(
        b,
        (u, v) => {
          const [z, s] = S[i + Math.round(v)],
            [x, y] = arch(u, s);
          return [x, y, z];
        },
        k,
        1,
        ['#5a3524', '#6d4028', '#87502e', '#a86436'][i / 2],
        { open: 1, glow: 0.05 + 0.09 * i, vary: 0.14 }
      );
  });
  W(b, () => {
    for (let i = 0; i < 6; i++) {
      const z = 1.14 - i * 0.28,
        w = 1.24 - i * 0.13;
      b.box(
        w,
        0.07,
        0.25,
        ['#a9774a', '#9a6a40', '#b88555'][i % 3],
        0.012 * Math.sin(i * 4),
        0.02 + i * 0.014,
        z,
        [0, 0.03 * Math.sin(i * 3), 0],
        { glow: 0.03 * i }
      );
    }
  });
  yield;
  for (const [i, r] of ROOTS.entries()) {
    if (kind === 'ripio' && i % 2) {
      // here the roots gave up, and cables went on
      const c = ['#c8503a', '#3a3531', '#d9a24a'];
      for (let q = 0; q < few(b, 3, 2, 2); q++) {
        const d = (q - 1) * 0.17,
          s = Math.cos(r[0]),
          e = Math.sin(r[0]);
        limb(
          b,
          root(r, 0.03 * (q % 2)).map(([x, y, z]) => [x + s * d, y, z - e * d]),
          0.082,
          c[q],
          {
            n: few(b, 5, 4, 3),
            m: few(b, 7, 3, 3),
            rough: 0.01,
            mt: MT.BARK
          }
        );
      }
    } else
      limb(
        b,
        root(r),
        (v, a) => r[2] * (1.45 - 1.05 * v ** 0.8) * (1 + 0.13 * Math.sin(v * 13 + r[0] * 3 + a)),
        L.bark[i % 4],
        {
          n: few(b, 8, 5, 4),
          m: few(b, 8, 4, 4),
          rough: 0.2
        }
      );
    // and a toe that goes its own way
    if (!(kind === 'ripio' && i % 2)) {
      const q = root(r),
        e = i % 2 ? 0.34 : -0.34,
        t = [q[3][0] * 0.86, q[3][1] + 0.28, q[3][2] * 0.86],
        g = k => [
          Math.sin(r[0] + e * k) * (r[1] * 0.85 + 0.2 * k),
          0.42 - 0.5 * k,
          Math.cos(r[0] + e * k) * (r[1] * 0.85 + 0.2 * k)
        ];
      limb(b, [t, g(0.55), g(1.15)], v => r[2] * (0.62 - 0.4 * v), L.bark[(i + 1) % 4], {
        n: few(b, 5, 4, 3),
        m: few(b, 3, 2, 2),
        rough: 0.15
      });
    }
  }
  yield;
  for (const [a, out, y, r, sawn] of BOUGHS) {
    const p = (k, h, d = 0) => [Math.sin(a + d) * k, h, Math.cos(a + d) * k];
    limb(
      b,
      [p(Math.min(out, 0.45), TOP - 0.45), p(out * 0.55 + 0.1, TOP + 0.45, 0.1), p(out, y, -0.1)],
      v => r * (1.2 - 0.62 * v),
      L.bark[3],
      {
        n: few(b, 7, 5, 5),
        m: few(b, 4, 2, 2),
        rough: 0.12,
        cut: sawn ? 2 : 0
      }
    );
  }
}
// how deep, how big: pairs are walls, and between two walls stands a face of light
const DEEP = [
  [1.16, 1.0],
  [0.72, 0.97],
  [0.7, 0.84],
  [0.3, 0.81],
  [0.28, 0.68],
  [-0.12, 0.65],
  [-0.14, 0.52],
  [-0.56, 0.49]
];

// round clumps, dark underneath and warm on top, with many small sprigs standing out of them. Every corner knows which way the clump faces, so the light runs softly over it
const crown = (b, L) => {
  const C = [L.under, L.leaf[0], L.leaf[1], L.leaf[2]].map(c => new THREE.Color(c)),
    tone = (k, hue = 0) =>
      C[0]
        .clone()
        .multiplyScalar(0.8)
        .lerp(C[1 + (hue % 2)], Math.min(1, k * 1.7))
        .lerp(C[2], Math.max(0, k - 0.6) * 1.1),
    nu = few(b, 10, 8, 6),
    nv = few(b, 5, 4, 3),
    O = b.m || new THREE.Matrix4();
  for (const [i, [a, out, y, , sawn]] of BOUGHS.entries()) {
    if (sawn) continue;
    const x = Math.sin(a) * out * 1.12,
      z = Math.cos(a) * out * 1.12,
      h = i * 2.3,
      rx = 0.82 + 0.08 * Math.sin(h),
      ry = 0.6,
      lump = (th, c, k = 1) => {
        const q = 1 + 0.1 * Math.sin(th * 3 + h + c * 3) + 0.06 * Math.sin(th * 5 - h + c * 4);
        return new THREE.Vector3(
          x + Math.cos(th) * Math.cos(c) * rx * q * k,
          y + 0.12 + Math.sin(c) * ry * (c < 0 ? 0.8 : 1) * k,
          z + Math.sin(th) * Math.cos(c) * rx * q * k
        );
      },
      out1 = (th, c) =>
        lump(th + 0.06, c)
          .sub(lump(th - 0.06, c))
          .cross(lump(th, Math.min(1.56, c + 0.06)).sub(lump(th, Math.max(-1.56, c - 0.06))))
          .negate()
          .normalize(),
      high = c => 0.5 + 0.5 * Math.sin(c),
      put = (u, v) => {
        const th = ((u % nu) / nu) * TAU,
          c = (v / nv - 0.5) * Math.PI,
          p = lump(th, c),
          n = v === 0 ? new THREE.Vector3(0, -1, 0) : v === nv ? new THREE.Vector3(0, 1, 0) : out1(th, c),
          k = tone(high(c) * 0.7, i).multiplyScalar(0.72);
        b.l.push(p.x + h, p.y, p.z + i, MT.LEAF);
        p.applyMatrix4(O);
        n.transformDirection(O);
        b.p.push(p.x, p.y, p.z);
        b.n.push(n.x, n.y, n.z);
        b.c.push(k.r, k.g, k.b);
        b.f.push(0.04, 0);
        b.iw.push(b.w);
      };
    for (let v = 0; v < nv; v++)
      for (let u = 0; u < nu; u++) {
        if (v > 0)
          [
            [u, v],
            [u, v + 1],
            [u + 1, v]
          ].forEach(q => put(...q));
        if (v < nv - 1)
          [
            [u + 1, v],
            [u, v + 1],
            [u + 1, v + 1]
          ].forEach(q => put(...q));
      }
    const m = few(b, 165, 68, 26),
      len = few(b, 0.32, 0.43, 0.65);
    for (let k = 0; k < m; k++) {
      // they lie over the clump like shingles, each one lifting a little at its tip
      const th = k * 2.39996 + h,
        sn = -0.97 + 1.95 * ((k + 0.5) / m),
        c = Math.asin(Math.max(-1, Math.min(1, sn))),
        n = out1(th, c),
        along = new THREE.Vector3(Math.cos(th), -0.5 - 0.5 * b.R(), Math.sin(th))
          .applyAxisAngle(n, (b.R() - 0.5) * 2.4)
          .projectOnPlane(n)
          .normalize(),
        d = along
          .clone()
          .addScaledVector(n, 0.3 + 0.4 * b.R())
          .normalize(),
        s = n
          .clone()
          .cross(d)
          .addScaledVector(n, (b.R() - 0.5) * 0.5)
          .normalize(),
        l = len * (0.75 + 0.5 * b.R()),
        A = lump(th, c, 0.95 + 0.12 * b.R()).addScaledVector(d, -l * 0.35),
        q = tone(high(c) + 0.16 * b.R(), k);
      if (k % 9 === 3) q.lerp(C[3], 0.6);
      b.strip(
        TILE.sprig,
        [A.toArray(), A.clone().addScaledVector(d, l).toArray()],
        s.toArray(),
        l * 0.95,
        q,
        n.toArray(),
        { stiff: 1, pure: 1, sway: 0.08, vary: 0.07 }
      );
    }
  }
};

// a cord through these points
const cord = (b, pts, r, col, k, o = {}) => {
  const up = new THREE.Vector3(0, 1, 0),
    F = pts.map((p, i) => {
      const d = new THREE.Vector3(...pts[Math.min(i + 1, pts.length - 1)])
          .sub(new THREE.Vector3(...pts[Math.max(i - 1, 0)]))
          .normalize(),
        s = (Math.abs(d.y) > 0.9 ? new THREE.Vector3(0, 0, 1) : up).clone().cross(d).normalize();
      return [new THREE.Vector3(...p), s, d.clone().cross(s)];
    });
  hull(
    b,
    (u, v) => {
      const [p, s, t] = F[Math.round(v * (F.length - 1))];
      return p
        .clone()
        .addScaledVector(s, Math.cos(u * TAU) * r)
        .addScaledVector(t, Math.sin(u * TAU) * r)
        .toArray();
    },
    k,
    F.length - 1,
    col,
    { vary: 0.08, ...o }
  );
};

// a lantern of tin and glass on its hook; where it hangs is the middle of its ring
const lantern = (b, x, y, z, s, col, drop = 0.3) => {
  const T = [
      [0.02, 0.02],
      [0.045, -0.04],
      [0.2, -0.16],
      [0.13, -0.19],
      [0.15, -0.34],
      [0.13, -0.51],
      [0.19, -0.54],
      [0.17, -0.62],
      [0.01, -0.62]
    ],
    n = few(b, 7, 5, 5),
    skinned = (from, to, c, o) =>
      hull(
        b,
        (u, v) => {
          const [r, h] = T[from + Math.round(v * (to - from))],
            a = -u * TAU + x;
          return [x + Math.cos(a) * r * s, y - drop + h * s, z + Math.sin(a) * r * s];
        },
        n,
        to - from,
        c,
        { flip: 1, ...o }
      );
  C(b, () =>
    cord(
      b,
      [
        [x, y, z],
        [x + 0.01, y - drop, z]
      ],
      0.014,
      '#d8b878',
      3
    )
  );
  M(b, () => {
    skinned(0, 3, col, { vary: 0.08 });
    skinned(5, 8, col, { vary: 0.08 });
  });

  made(b, 1.1, () => skinned(3, 5, '#ffcf7a', { glow: 1, vary: 0 }));
};

// what the kids of every camp bring: a mat, notes, a sign, a window for whoever lives upstairs
const keep = (b, L) => {
  C(b, () =>
    on(b, [0.03, 0.05, 1.86], [0, 0.06, 0], () => {
      const c = [L.board[0], CREAM, L.lamp[1], CREAM, L.board[0]];
      for (let i = 0; i < 5; i++)
        b.box(0.2, 0.035, 0.62, c[i], (i - 2) * 0.2, 0.012 * Math.sin(i * 2), 0.01 * Math.sin(i * 3), [0, 0, 0], {
          vary: 0.06
        });
      on(b, [0, 0.033, 0], [-Math.PI / 2, 0, 0], () =>
        say(b, 'HOP IN', -0.42, -0.11, 0.22, 0.84, 0.017, '#3a241c', 0.006, { flat: 1, thick: 0.004 })
      );
    })
  );
  // the sign leans out over the door, tied on with rope right round the trunk
  const w = { ENOLA: 1.75, 'FIRST CAMP': 2.3, RIPIO: 1.6, JESTERDAY: 2.25 }[L.name];
  on(b, [0, 2.66, 1.2], [0.1, 0, 0.02], () => sign(b, L.name, 0, 0, w, 0.58, L.board, CREAM, { r: 0.036, glow: 0.5 }));
  W(b, () => {
    for (const q of [-1, 1]) b.box(0.1, 0.72, 0.1, '#6f4a34', q * (w / 2 - 0.28), 2.66, 1.13, [0.1, 0, q * 0.03]);
  });
  C(b, () => {
    const n = few(b, 20, 11, 9);
    for (const y of few(b, [2.52, 2.84], [2.54], [2.7])) {
      const at = i => {
        const a = (i * TAU) / n,
          p = bark(a, y + 0.03 * Math.sin(a * 2), 1, 0.035);
        return Math.cos(a) > 0.75 ? [p[0], p[1], 1.17] : p;
      };
      cord(
        b,
        Array.from({ length: n + 1 }, (_, i) => at(i)),
        0.045,
        '#d8b878',
        3
      );
    }
  });
  // notes: who is where, who wants what, and a map that is no help
  const note = (a, y, w, h, c, roll, f) =>
    stick(
      b,
      L.name === 'JESTERDAY' ? a + Math.sign(a) * 0.55 : a,
      y,
      () => {
        N(b, () => {
          plate(
            b,
            [
              [-w / 2, -h / 2],
              [w * 0.3, -h / 2],
              [w / 2, -h * 0.34],
              [w / 2, h / 2],
              [-w / 2, h * 0.47]
            ],
            0.03,
            0.04,
            c
          );
          f?.();
        });
        P(b, () => plate(b, ell(0, h * 0.38, 0.026, 0.026, few(b, 6, 4, 4)), 0.04, 0.065, '#c8503a'));
      },
      roll,
      0.05
    );
  const line = (x0, y0, x1, y1, c, r = 0.009) => b.beam([x0, y0, 0.044], [x1, y1, 0.044], r, c, { seg: 3 });
  note(0.95, 1.62, 0.34, 0.42, '#fbf1dc', 0.09, () => star(b, 0.1, '#e0a53a', 0.045, 5));
  note(1.2, 1.3, 0.3, 0.26, '#f0c860', -0.14, () => {
    line(-0.09, 0, 0.09, 0.02, '#3a241c');
    line(0.09, 0.02, 0.03, 0.07, '#3a241c');
    line(0.09, 0.02, 0.04, -0.05, '#3a241c');
  });
  note(-0.98, 1.72, 0.32, 0.3, '#bfe0d8', -0.1, () => {
    for (const q of [-1, 1]) line(q * 0.05, 0.02, q * 0.05, 0.06, '#3a241c', 0.013);
    line(-0.09, -0.03, 0, -0.08, '#3a241c');
    line(0, -0.08, 0.09, -0.03, '#3a241c');
  });
  note(-1.22, 1.36, 0.26, 0.34, '#f4b8a8', 0.12, () => {
    for (let i = 0; i < 3; i++) line(-0.08, 0.06 - i * 0.07, 0.07 - 0.04 * (i % 2), 0.06 - i * 0.07, '#7a4a3c');
  });
  // somebody lives upstairs, only not behind a face
  if (L.name !== 'JESTERDAY')
    stick(
      b,
      0.05,
      3.62,
      () => {
        N(b, () => plate(b, ell(0, 0, 0.25, 0.27, few(b, 18, 12, 8)), 0, 0.03, '#ffc868', { glow: 0.9 }));
        W(b, () => {
          const q = few(b, 9, 7, 6);
          cord(
            b,
            Array.from({ length: q + 1 }, (_, i) => [
              Math.cos((i * TAU) / q) * 0.29,
              Math.sin((i * TAU) / q) * 0.3,
              0.05
            ]),
            0.065,
            '#a9774a',
            4
          );
          b.box(0.04, 0.5, 0.04, '#6f4a34', 0.01, 0, 0.05);
          b.box(0.48, 0.04, 0.04, '#6f4a34', 0, 0.02, 0.05);
        });
      },
      0.06
    );
  green(b, -0.95, 0.9, 1.15, 0.2, 0.16, 0.05);
  for (const [a, r] of [
    [0.7, 1.95],
    [5.75, 1.7],
    [3.6, 2.0],
    [5.1, 2.1],
    [2.1, 2.1]
  ].slice(0, few(b, 5, 2, 2)))
    tuftOf(b, Math.sin(a) * r, 0, Math.cos(a) * r, few(b, 14, 8, 6), 0.42);
};

const TOUCH = {
  // Enola: fireflies in a jar on a stump by the door, and toadstools
  enola(b) {
    on(b, [1.2, 0, 1.72], 0, () => {
      limb(
        b,
        [
          [0, -0.1, 0],
          [0.02, 0.2, 0],
          [0, 0.42, 0]
        ],
        (v, a) => 0.27 + 0.08 * (1 - v) ** 2 * (1 + Math.cos(a * 4)),
        '#85593e',
        { n: few(b, 12, 8, 6), m: 2, cut: 2 }
      );
      made(b, 1.1, () => {
        b.cyl(0.17, 0.17, 0.05, '#bfe4d8', 0, 0.46, 0, [0, 0, 0], { seg: few(b, 12, 8, 6), glow: 0.3 });
        b.cyl(0.13, 0.17, 0.07, '#bfe4d8', 0, 0.85, 0, [0, 0, 0], { seg: few(b, 12, 8, 6), glow: 0.3 });
        for (let i = 0; i < 6; i++)
          b.beam(
            [Math.cos(i * 1.05) * 0.165, 0.47, Math.sin(i * 1.05) * 0.165],
            [Math.cos(i * 1.05) * 0.165, 0.84, Math.sin(i * 1.05) * 0.165],
            0.012,
            '#bfe4d8',
            { seg: 4, glow: 0.3 }
          );
      });
      P(b, () => b.cyl(0.155, 0.155, 0.08, '#c8503a', 0.01, 0.92, 0, [0.05, 0, 0.07], { seg: few(b, 14, 9, 7) }));
      N(b, () => {
        for (let i = 0; i < few(b, 9, 6, 4); i++)
          b.blob(
            0.022,
            '#f4ff8a',
            0.11 * Math.sin(i * 2.4),
            0.55 + 0.035 * i * (i % 2 ? 1 : 0.6),
            0.11 * Math.cos(i * 3.1),
            [1, 1, 1],
            { rough: 0, plain: 1, d: 0, glow: 1.4 }
          );
      });
    });
    for (const [a, y, r] of [
      [-1.35, 0.62, 0.17],
      [-1.5, 0.84, 0.13],
      [-1.28, 1.02, 0.1]
    ])
      stick(b, a, y, () => {
        P(b, () =>
          hull(
            b,
            (u, v) => {
              const k = [1, 1.06, 0.8, 0.01][Math.round(v * 3)],
                h = [-0.03, 0.01, 0.09, 0.13][Math.round(v * 3)];
              return [Math.cos(u * TAU) * r * k, h * r * 7, Math.sin(u * TAU) * r * k];
            },
            few(b, 12, 8, 6),
            3,
            (u, v) => (v < 0.3 ? '#f4e0c0' : '#e0762c'),
            {}
          )
        );
      });
  },
  // First Camp: a painted tent cloth over one side, and a fox who was told to keep watch
  first(b) {
    const cols = ['#e8c98a', '#c8503a', '#e8c98a', '#3f8f88'];
    const f = (u, v) => {
      const a = -0.85 - u * 1.35,
        r = 1.06 + v * 1.25 + 0.05 * Math.sin(u * 15) * v;
      return [
        Math.sin(a) * r,
        3.25 - 1.55 * v - 0.28 * Math.sin(v * Math.PI) + 0.12 * Math.sin(u * Math.PI) * v,
        Math.cos(a) * r
      ];
    };
    C(b, () => {
      hull(b, f, 8, few(b, 5, 3, 2), (u, v) => (v > 0.84 ? '#8a3a2c' : cols[Math.floor(u * 8) % 4]), {
        open: 1,
        vary: 0.04,
        sway: 0.03
      });
    });
    for (const u of [0.02, 0.98]) {
      const p = f(u, 1);
      limb(
        b,
        [
          [p[0] * 1.06, -0.1, p[2] * 1.06],
          [p[0] * 1.02, 0.9, p[2] * 1.03],
          [p[0], p[1] + 0.12, p[2]]
        ],
        0.055,
        '#8a5c40',
        { n: few(b, 7, 5, 4), m: few(b, 4, 2, 1), cut: few(b, 1, 0, 0) }
      );
      cord(
        b,
        Array.from({ length: 7 }, (_, i) => [
          p[0] + Math.sin(i * 1.05) * 0.07,
          p[1] + 0.01 * i,
          p[2] + Math.cos(i * 1.05) * 0.07
        ]),
        0.02,
        '#e0c890',
        3
      );
    }
    // the fox looks out from behind the tree
    on(b, [1.2, 0, 1.78], [0, 0.3, 0], () => {
      P(b, () => {
        const q = [
          [-0.3, 0],
          [0.32, 0],
          [0.3, 0.5],
          [0.19, 0.86],
          [-0.19, 0.86],
          [-0.3, 0.45]
        ];
        plate(b, q, -0.05, 0.05, '#d9682e', { bevel: few(b, 0.014, 0, 0) });
        plate(
          b,
          [
            [-0.13, 0.04],
            [0.15, 0.04],
            [0.14, 0.5],
            [0, 0.72],
            [-0.14, 0.5]
          ],
          0.05,
          0.065,
          CREAM
        );
        for (const s of [-1, 1]) plate(b, ell(s * 0.19, 0.06, 0.12, 0.075, few(b, 10, 7, 6)), 0.04, 0.12, '#3a241c');
      });
      // a tail of three boards
      W(b, () => {
        for (const [i, c] of ['#d9682e', '#e07a3c', CREAM].entries())
          b.box(0.3, 0.19, 0.06, c, 0.38 + i * 0.16, 0.2 + i * 0.21, -0.03, [0, 0, 0.75 + i * 0.16]);
      });
      on(b, [0.02, 0.98, 0.07], [0, 0, -0.1], () => {
        P(b, () => {
          plate(
            b,
            [
              [0, -0.28],
              [0.2, -0.12],
              [0.36, 0.06],
              [0.35, 0.46],
              [0.14, 0.24],
              [-0.14, 0.24],
              [-0.35, 0.46],
              [-0.36, 0.06],
              [-0.2, -0.12]
            ],
            0,
            0.08,
            '#e0762f',
            { bevel: few(b, 0.016, 0, 0) }
          );
          for (const s of [-1, 1]) {
            plate(
              b,
              s > 0
                ? [
                    [0.02, -0.25],
                    [0.2, -0.1],
                    [0.33, 0.04],
                    [0.14, 0.02]
                  ]
                : [
                    [-0.02, -0.25],
                    [-0.14, 0.02],
                    [-0.33, 0.04],
                    [-0.2, -0.1]
                  ],
              0.08,
              0.09,
              CREAM
            );
            plate(
              b,
              s > 0
                ? [
                    [0.22, 0.24],
                    [0.3, 0.18],
                    [0.31, 0.37]
                  ]
                : [
                    [-0.22, 0.24],
                    [-0.31, 0.37],
                    [-0.3, 0.18]
                  ],
              0.08,
              0.09,
              '#3a241c'
            );
          }
        });
        N(b, () => {
          for (const s of [-1, 1]) {
            b.cyl(0.055, 0.055, 0.02, '#ffe08a', s * 0.14, 0.08, 0.09, [Math.PI / 2, 0, 0], { seg: 10, glow: 0.5 });
            b.cyl(0.024, 0.024, 0.02, '#1f1512', s * 0.14 - 0.015, 0.08, 0.1, [Math.PI / 2, 0, 0], { seg: 7 });
          }
          b.blob(0.045, '#1f1512', 0, -0.25, 0.1, [1.3, 0.8, 0.8], { rough: 0, plain: 1, d: 1 });
        });
      });
    });
  },
  // Ripio: what the tree lost was screwed back on
  ripio(b) {
    for (const [a, y, w, h, c, r] of [
      [1.05, 2.25, 0.62, 0.55, '#b0603c', 0.12],
      [-1.05, 2.15, 0.6, 0.6, '#5f8a88', -0.16],
      [1.6, 1.5, 0.7, 0.8, '#8d867c', 0.05],
      [-1.75, 1.6, 0.7, 0.7, '#c8923c', -0.08],
      [0.85, 3.3, 0.6, 0.5, '#8d867c', -0.2],
      [-1.15, 3.2, 0.55, 0.6, '#b0603c', 0.16],
      [2.7, 2.3, 0.9, 0.8, '#5f8a88', 0.1],
      [3.7, 1.9, 0.8, 0.9, '#a8553a', -0.08]
    ].slice(0, few(b, 8, 4, 4)))
      stick(
        b,
        a,
        y,
        () =>
          M(b, () => {
            // a sheet off something bigger
            plate(
              b,
              [
                [-w / 2, -h * 0.5],
                [w * 0.42, -h * 0.46],
                [w / 2, -h * 0.3],
                [w * 0.47, h / 2],
                [-w * 0.3, h * 0.47],
                [-w * 0.52, h * 0.34]
              ],
              0.05,
              0.075,
              c
            );
          }),
        r,
        0.01
      );
    const gear = (a, y, r, n, c, roll) =>
      stick(
        b,
        a,
        y,
        () =>
          M(b, () => {
            const p = [];
            n = few(b, n, 6, 5);
            for (let i = 0; i < n * 4; i++) {
              const t = ((i + (i % 4 < 2 ? 0.15 : -0.15)) * TAU) / (n * 4),
                k = i % 4 < 2 ? r : r * 0.8;
              p.push([Math.cos(t) * k, Math.sin(t) * k]);
            }
            plate(b, p, 0.07, 0.14, c);
            plate(b, ell(0, 0, r * 0.5, r * 0.5, few(b, 10, 6, 6)), 0.14, 0.155, '#4a403a');
            b.cyl(r * 0.16, r * 0.2, 0.2, '#c9b890', 0, 0, 0.12, [Math.PI / 2, 0, 0], { seg: 6 });
          }),
        roll
      );
    gear(-0.62, 3.72, 0.42, 9, '#d9973a', 0.1);
    gear(-0.22, 4.22, 0.25, 7, '#9aa09a', 0.3);
    gear(0.6, 3.95, 0.3, 8, '#b0603c', 0);
    // an exhaust that smokes no more, and two lamps of a car as eyes
    M(b, () => {
      b.tube(
        [
          [0.95, 3.9, -0.5],
          [1.45, 4.1, -0.6],
          [1.5, 4.9, -0.6],
          [1.46, 5.3, -0.62]
        ],
        0.11,
        0.12,
        '#8d867c',
        { seg: few(b, 8, 6, 5) }
      );
      for (const s of [-1, 1]) {
        b.cyl(0.19, 0.12, 0.2, '#57504a', s * 1.02, 2.62, 1.22, [Math.PI / 2, 0, 0], { seg: few(b, 14, 9, 7) });
      }
    });
    N(b, () => {
      for (const s of [-1, 1])
        b.cyl(0.155, 0.155, 0.03, '#ffe0a0', s * 1.02, 2.62, 1.325, [Math.PI / 2, 0, 0], {
          seg: few(b, 14, 9, 7),
          glow: 0.8,
          vary: 0
        });
    });
    for (const [a, h] of [
      [1.3, 0.7],
      [-1.35, 0.9]
    ]) {
      const A = bark(a * 0.5, 4.3, 1, 0.05),
        B = bark(a * 2.2, 2.4 + h, 1, 0.1),
        n = few(b, 8, 5, 3);
      cord(
        b,
        Array.from({ length: n + 1 }, (_, i) =>
          [0, 1, 2].map(
            j => A[j] + ((B[j] - A[j]) * i) / n + (j === 0 ? Math.sign(a) * 0.35 * Math.sin((i / n) * Math.PI) : 0)
          )
        ),
        0.035,
        '#3a3531',
        few(b, 5, 3, 3)
      );
    }
  },
  // Jesterday: the door is a laughing mouth
  jest(b) {
    const S = skin(0.035),
      T = skin(0.05),
      disc = (x, y, rx, ry, c, map, n = few(b, 18, 11, 8), w = 1) =>
        P(b, () =>
          hull(
            b,
            (u, v) => map(x + Math.cos(u * TAU) * rx * v, y + Math.sin(u * TAU) * ry * v),
            n,
            few(b, 2, 1, 1) * w,
            c,
            { vary: 0.02, flip: 1 }
          )
        );
    // white paint round it
    P(b, () =>
      hull(
        b,
        (u, v) => {
          const [x, y] = arch(u, 1.12),
            k = 0.5 + 0.1 * Math.sin(u * Math.PI) + 0.03 * Math.sin(u * 23),
            c = Math.cos(u * Math.PI);
          return S(x - c * k * v, y * (1 + 0.14 * v) + 0.02);
        },
        few(b, 26, 14, 9),
        few(b, 2, 1, 1),
        '#fbf1e0',
        { open: 1, vary: 0.03 }
      )
    );
    for (const s of [-1, 1]) {
      // the corners of the smile curl up into the cheeks
      limb(
        b,
        [S(s * 0.7, 1.28), S(s * 0.84, 1.5), S(s * 0.99, 1.72), S(s * 1.07, 2.02)],
        v => 0.2 - 0.13 * v,
        '#d23a34',
        { n: few(b, 7, 5, 4), m: few(b, 6, 4, 3), mt: MT.PAINT, rough: 0.03 }
      );
      disc(s * 0.98, 2.2, 0.17, 0.15, '#f08a8a', T);
      // eyes over the sign, with a diamond through each
      P(b, () =>
        hull(
          b,
          (u, v) =>
            S(
              s * 0.48 + Math.cos(u * TAU) * 0.13 * v * (1 - Math.abs(Math.sin(u * TAU)) * 0.3),
              3.42 + Math.sin(u * TAU) * 0.5 * v
            ),
          4,
          few(b, 3, 2, 1),
          s > 0 ? '#3f78a8' : '#e0a03a',
          { vary: 0.02, flip: 1 }
        )
      );
      disc(s * 0.48, 3.42, 0.19, 0.25, '#fffaf0', T);
      disc(s * 0.48 - 0.03, 3.38, 0.085, 0.12, '#2b211d', skin(0.065), few(b, 12, 8, 6));
      disc(s * 0.48 - 0.06, 3.44, 0.03, 0.035, '#fffaf0', skin(0.075), 7);
    }
    made(b, MT.PAINT, () =>
      b.blob(0.2, '#e03a34', 0, 2.2, 1.27, [1, 0.95, 0.85], { rough: 0, plain: 1, d: few(b, 2, 1, 1) })
    );
    // the doorstep is the lower lip
    limb(
      b,
      [-0.8, -0.42, 0, 0.42, 0.8].map((x, i) => [x, i % 4 ? 0.05 : 0.16, 1.5 - 0.16 * x * x]),
      v => 0.13 + 0.05 * Math.sin(v * Math.PI),
      '#d8322e',
      { n: few(b, 6, 4, 4), m: few(b, 6, 4, 4), mt: MT.PAINT, rough: 0.03 }
    );
    // teeth, two of them lost
    P(b, () => {
      for (let i = 0; i < 7; i++) {
        if (i === 2) continue;
        const t = 0.29 + i * 0.07,
          [x, y] = arch(t, 0.98);
        plate(
          b,
          [
            [x - 0.065, y - 0.17 - 0.03 * (i % 2)],
            [x + 0.065, y - 0.16],
            [x + 0.07, y + 0.02],
            [x - 0.07, y + 0.02]
          ],
          0.92,
          0.98,
          '#fff8e8'
        );
      }
    });
    // flags from the boughs to the roots
    const flags = ['#c8503a', '#f0b83a', '#3f78a8', '#fbf1e0', '#4f9a6a', '#c8577a'];
    for (const [A, B, sag] of [
      [bark(0.55, 4.25, 1, 0.1), [2.15, 0.95, 1.0], 0.4],
      [bark(-0.55, 4.25, 1, 0.1), [-2.15, 1.0, 1.1], 0.4],
      [bark(2.1, 4.2, 1, 0.1), [1.5, 0.95, -1.7], 0.35]
    ]) {
      cord(
        b,
        Array.from({ length: 9 }, (_, i) =>
          A.map((v, j) => v + ((B[j] - v) * i) / 8 - (j === 1 ? 4 * sag * (i / 8) * (1 - i / 8) : 0))
        ),
        0.016,
        '#f0e4c0',
        3
      );
      const n = few(b, 9, 7, 5);
      C(b, () => {
        for (let i = 1; i < n; i++) {
          const t = i / n,
            p = A.map((v, j) => v + (B[j] - v) * t),
            a = Math.atan2(-(B[2] - A[2]), B[0] - A[0]);
          p[1] -= 4 * sag * t * (1 - t);
          on(b, p, [0, a, 0.25 * Math.sin(i * 3)], () => {
            plate(
              b,
              [
                [-0.13, 0],
                [0, -0.3],
                [0.13, 0]
              ],
              -0.006,
              0.006,
              flags[i % 6],
              { sway: 0.06 }
            );
          });
        }
      });
    }
  }
};

// the light that comes from further in than there is room for
const shine = (b, L) => {
  const k = few(b, 16, 10, 8),
    face = (i, c, g) =>
      hull(
        b,
        (u, v) => {
          const [z, s] = DEEP[i + Math.round(v)],
            [x, y] = arch(u, s);
          return [x, y, z];
        },
        k,
        1,
        c,
        { open: 1, glow: g, vary: 0.02 }
      );
  N(b, () => {
    face(1, '#c86a2a', 0.55);
    face(3, '#e88a34', 0.8);
    face(5, '#ffb04a', 1.05);
    hull(
      b,
      (u, v) => {
        const [x, y] = arch(u, 0.49);
        return [x * v, 0.1 + (y - 0.1) * (0.35 + 0.65 * v) * (v ? 1 : 0.9), -0.55 - 0.12 * (1 - v)];
      },
      k,
      few(b, 3, 2, 1),
      (u, v) => (v < 0.4 ? '#fffbe0' : v < 0.7 ? '#ffeaa0' : L.ring),
      { open: 1, flip: 0, glow: 1.3, vary: 0.01 }
    );
  });
};
// light creeps along the roots in bands, and round the door in a thin line
const bands = (b, L, kind) => {
  N(b, () => {
    for (const [i, r] of ROOTS.entries()) {
      const c = new THREE.CatmullRomCurve3(root(r).map(p => new THREE.Vector3(...p))),
        n = few(b, 9, 5, 4);
      for (const v of few(b, [0.4, 0.58, 0.72], [0.45, 0.68], [0.55])) {
        const wire = kind === 'ripio' && i % 2,
          w = wire ? 0.13 : r[2] * (1.45 - 1.05 * v ** 0.8) * 1.16,
          fr = [v - 0.0065, v + 0.0065].map(t => {
            const p = c.getPoint(t),
              d = c.getTangent(t),
              s = (wire ? new THREE.Vector3(0, 1, 0) : new THREE.Vector3(0.31, 0.2, 0.93)).cross(d).normalize(),
              up = s.clone().cross(d);
            if (wire) {
              p.addScaledVector(up, -0.02);
              s.multiplyScalar(2.15);
            }
            return [p, s, up];
          });
        hull(
          b,
          (u, q) => {
            const [p, s, t] = fr[q > 0.4 && q < 0.6 ? 0 : Math.round(q)];
            return p
              .clone()
              .addScaledVector(s, Math.cos(u * TAU) * w)
              .addScaledVector(t, Math.sin(u * TAU) * w)
              .toArray();
          },
          n,
          1,
          L.ring,
          { glow: 1.1, vary: 0.02 }
        );
      }
    }
    const q = few(b, 26, 14, 9);
    cord(
      b,
      Array.from({ length: q + 1 }, (_, i) => {
        const [x, y] = arch(i / q, 0.985);
        return [x, y, 1.17];
      }),
      0.024,
      L.ring,
      3,
      { glow: 1.2, vary: 0.02 }
    );
  });
};
const PIVOT = 3.55;
const hangs = (b, L, kind) => {
  const at = [
    [-1.3, 1.0],
    [1.32, 0.95],
    [-1.55, -0.3],
    [1.62, -0.35]
  ];
  for (const [i, [x, z]] of at.entries()) {
    if (few(b, 0, 0, 1) && i > 1) continue;
    if (kind === 'jest' && i === 1) {
      // the bell you ring before you go
      C(b, () => b.beam([x, PIVOT, z], [x, PIVOT - 0.3, z], 0.016, '#d8b878', { seg: 4 }));
      M(b, () => {
        const T = [
          [0.02, 0],
          [0.1, -0.03],
          [0.14, -0.14],
          [0.17, -0.3],
          [0.25, -0.4],
          [0.22, -0.4],
          [0.12, -0.2]
        ];
        hull(
          b,
          (u, v) => {
            const [r, y] = T[Math.round(v * 6)];
            return [x + Math.cos(u * TAU) * r * 1.15, PIVOT - 0.28 + y * 1.15, z + Math.sin(u * TAU) * r * 1.15];
          },
          few(b, 18, 10, 7),
          6,
          (u, v) => (v > 0.5 && v < 0.7 ? '#ffd872' : '#e0a53a')
        );
        b.blob(0.06, '#8a5c30', x, PIVOT - 0.76, z, [1, 1, 1], { rough: 0, plain: 1, d: 1 });
      });
      C(b, () => b.beam([x, PIVOT - 0.78, z], [x, PIVOT - 1.35, z], 0.02, '#c8503a', { seg: 4 }));
    } else lantern(b, x, PIVOT, z, [1.15, 1.0, 1.05, 0.95][i], L.lamp[i], [0.3, 0.45, 0.35, 0.5][i]);
  }
};
// the twigs the lanterns hang from
const hooks = (b, L) => {
  for (const [x, z] of [
    [-1.3, 1.0],
    [1.32, 0.95],
    [-1.55, -0.3],
    [1.62, -0.35]
  ]) {
    const a = Math.atan2(x, z);
    limb(
      b,
      [bark(a, 3.5, 0.8), [x * 0.85, 3.78, z * 0.85], [x * 1.04, PIVOT + 0.04, z * 1.04]],
      v => 0.095 - 0.055 * v,
      L.bark[0],
      { n: few(b, 6, 4, 4), m: few(b, 4, 2, 2) }
    );
  }
};

export function* growWayTree(kind = 'enola') {
  const L = LOOKS[kind] || LOOKS.enola,
    b = new Build(41),
    parts = { glow: b0 => shine(b0, L), ring: b0 => bands(b0, L, kind), hang: b0 => hangs(b0, L, kind) };
  yield* trunk(b, L, kind);
  yield;
  hooks(b, L);
  crown(b, L);
  yield;
  keep(b, L);
  yield;
  (TOUCH[kind] || TOUCH.enola)(b);
  yield;
  // you bump into the wood, and walk in at the door
  b.solid(2.1, TOP + 0.6, 1.25, 0, -1, -0.68);
  for (const s of [-1, 1]) {
    b.solid(0.5, TOP + 0.6, 1.1, s * 0.93, -1, 0.5);
  }
  b.solid(1.4, TOP + 0.6, 1.2, 0, 2.05, 0.55);
  for (const r of ROOTS) {
    const [, , p, q] = root(r);
    b.solid(0.62, 1.1, 0.62, p[0], -1, p[2]);
    b.solid(0.5, 0.5, 0.5, q[0], -1, q[2]);
  }
  const fin = yield* b.finishing(),
    out = { body: fin.geo || fin };
  for (const k in parts) {
    const q = new Build(7);
    parts[k](q);
    const g = yield* q.finishing();
    out[k] = g.geo || g;
  }
  out.solids = b.col;
  out.mouth = new THREE.Vector3(0, 0, 1.85);
  out.pivot = new THREE.Vector3(0, PIVOT, 0);
  return out;
}
export const makeWayTree = kind => {
  const g = growWayTree(kind);
  let r;
  do r = g.next();
  while (!r.done);
  return r.value;
};
