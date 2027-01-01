// What a body does on top of walking: reaching, digging, picking up, falling, swimming. One layer for everybody with the kids' eighteen joints.
// A move is a short list of key poses. They are joined by soft curves, and a new move always starts from wherever the body is at that moment, so nothing ever jumps.
import * as THREE from 'three';
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z),
  cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)),
  sm = t => ((t = cl(t)), t * t * (3 - 2 * t)),
  TAU = Math.PI * 2;
// Lengths are in the rig's own size, where a kid is almost four high. Hips: h. Pelvis: p. Chest: c. Head: n. tk: the head follows the chest. tt: on tiptoe.
// A hand (l, r): how much, out, up, forward, 0 measured from the chest or 1 from the floor, towards the thing itself, palm, elbow out.
// A foot (f left, k right): how much, out, up, forward, 0 on the floor or 1 hanging from the hip, toes down
const BODY = ['hx', 'hy', 'hz', 'px', 'py', 'pz', 'cx', 'cy', 'cz', 'nx', 'ny', 'nz', 'tk', 'tt'],
  AT = Object.fromEntries(BODY.map((k, i) => [k, i])),
  LIMB = { l: [14, 8], r: [22, 8], f: [30, 6], k: [36, 6] },
  N = 42;
export const CH = { ...AT, l: 14, r: 22, f: 30, k: 36 };
const put = (a, pose) => {
  for (const q in pose) {
    if (q in AT) a[AT[q]] = pose[q];
    else if (q in LIMB) {
      const [i, n] = LIMB[q],
        p = pose[q];
      if (typeof p === 'number') a[i] = p;
      else for (let j = 0; j < n; j++) a[i + j] = p[j] ?? 0;
    }
  }
  return a;
};
// a limb that is let go keeps the place it had while it fades, and one that is taken up starts there
const limbs = (keys, n) => {
  for (const [i, m] of Object.values(LIMB)) {
    let last = -1;
    for (let k = 0; k < n; k++) {
      if (keys[k][i] > 0) {
        if (last < 0) for (let q = 0; q < k; q++) for (let j = 1; j < m; j++) keys[q][i + j] = keys[k][i + j];
        last = k;
      } else if (last >= 0) for (let j = 1; j < m; j++) keys[k][i + j] = keys[last][i + j];
    }
  }
};
const clip = (o, list) => {
  const t = list.map(k => k[0]),
    K = [];
  let was = new Float32Array(N);
  for (const [, pose] of list) K.push((was = put(was.slice(), pose)));
  limbs(K, K.length);
  // soft through the keys, and never past them: the overshoot is a pose of its own
  const S = K.map((a, k) => {
    const s = new Float32Array(N);
    if (k > 0 && k < K.length - 1)
      for (let i = 0; i < N; i++) {
        const d0 = (a[i] - K[k - 1][i]) / (t[k] - t[k - 1]),
          d1 = (K[k + 1][i] - a[i]) / (t[k + 1] - t[k]);
        s[i] = d0 * d1 > 0 ? (2 * d0 * d1) / (d0 + d1) : 0;
      }
    return s;
  });
  return { ...o, t, K, S, end: t[t.length - 1] };
};
const sample = (c, t, out) => {
  let k = 0;
  while (k < c.t.length - 2 && t >= c.t[k + 1]) k++;
  const h = c.t[k + 1] - c.t[k],
    u = cl((t - c.t[k]) / h),
    u2 = u * u,
    u3 = u2 * u,
    a = 2 * u3 - 3 * u2 + 1,
    b = (u3 - 2 * u2 + u) * h,
    d = 3 * u2 - 2 * u3,
    e = (u3 - u2) * h;
  for (let i = 0; i < N; i++) out[i] = a * c.K[k][i] + b * c.S[k][i] + d * c.K[k + 1][i] + e * c.S[k + 1][i];
  return out;
};
// ---- the moves. whole: the legs take part, so walking away ends it. hit: when the hand arrives
const STAB = [1, 0.1, 1.12, 1.08, 1, 0, -0.5, 0.5],
  GRIP = [1, -0.02, 0.72, 1.28, 1, 0, -0.5, 0.2],
  LIFT = [1, 0.34, 2.0, 0.72, 1, 0, 0.1, 0.9],
  LIFT2 = [1, 0.05, 1.62, 1.16, 1, 0, -0.2, 0.5],
  TOSS = [1, 0.06, 1.34, 0.78, 1, 0, 0, 0.7],
  TOSS2 = [1, -0.5, 1.22, 1.12, 1, 0, 0, 0.5],
  KNEEL = { f: [1, 0.34, 0, 0.5, 0, 0], k: [1, 0.3, 0.1, -0.72, 0, 1.15] };
const strokes = [];
for (let i = 0; i < 3; i++) {
  const t = 0.77 + i * 0.42;
  strokes.push(
    [t - 0.15, { hy: -0.56, hz: -0.04, px: 0.04, cx: -0.2, cy: -0.2, nx: 0.25, r: LIFT, l: LIFT2 }],
    [t, { hy: -0.8, hz: 0.14, px: 0.4, cx: 0.34, cy: 0.05, nx: 0.3, r: STAB, l: GRIP }],
    [t + 0.05, { hy: -0.83, px: 0.43, cx: 0.4 }],
    [t + 0.17, { hy: -0.68, hz: 0.03, px: 0.2, cx: 0.06, cy: -0.6, nx: 0.25, r: TOSS, l: TOSS2 }]
  );
}
export const CLIPS = {
  // the hand goes back a little, out to the thing, presses past it and lets go
  touch: clip({ hit: 0.28, aim: 1 }, [
    [0, {}],
    [0.11, { hy: -0.05, hz: -0.05, cx: -0.07, cy: -0.16, r: [0.9, 0.32, -0.5, 0.3, 0, 0, 0.3, 0.3] }],
    [0.28, { hy: -0.03, hz: 0.09, px: 0.07, cx: 0.12, cy: 0.3, nx: 0.05, r: [1, 0.12, -0.05, 1.05, 0, 1, 0.55, 0.15] }],
    [0.35, { hz: 0.13, px: 0.09, cx: 0.15, cy: 0.36, r: [1, 0.12, -0.05, 1.12, 0, 1, 0.9, 0.1] }],
    [0.48, { hz: 0.08, cx: 0.08, cy: 0.24, r: [1, 0.15, -0.05, 0.95, 0, 0.8, 0.5, 0.15] }],
    [0.72, { hy: 0.02, hz: -0.01, px: -0.01, cx: -0.02, cy: -0.03, nx: 0, r: [0.35, 0.3, -0.6, 0.45, 0, 0, 0.1, 0.2] }],
    [0.9, { hy: 0, hz: 0, px: 0, cx: 0, cy: 0, r: 0 }]
  ]),
  // down on one knee for it, up with it, a look, and over the shoulder into the pack
  pick: clip({ hit: 0.34, aim: 1, whole: 1 }, [
    [0, {}],
    [0.1, { hy: 0.03, cx: -0.06, cy: -0.1, nx: 0.2, r: [0.7, 0.4, -0.35, 0.35, 0, 0, 0, 0.5] }],
    [
      0.34,
      {
        hy: -0.72,
        hz: 0.08,
        px: 0.5,
        cx: 0.42,
        cy: 0.3,
        nx: 0.3,
        r: [1, 0.2, 0.25, 0.95, 1, 1, -0.3, 0.1],
        l: [0.9, 0.28, 0.95, 0.62, 1, 0, -0.2, 0.5],
        f: [1, 0.3, 0, 0.42, 0, 0],
        k: [1, 0.27, 0.02, -0.42, 0, 0.75]
      }
    ],
    [0.43, { hy: -0.75, px: 0.53, cx: 0.45 }],
    [
      0.7,
      {
        hy: -0.12,
        hz: 0,
        px: 0.06,
        cx: 0,
        cy: 0.06,
        nx: 0.34,
        r: [1, 0.1, -0.1, 0.62, 0, 0, 0.5, 0.3],
        l: 0,
        f: [0.7, 0.26, 0, 0.16, 0, 0],
        k: [0.7, 0.26, 0, -0.14, 0, 0.1]
      }
    ],
    [0.9, { hy: 0.02, px: 0, cx: -0.04, nx: 0.3, r: [1, 0.08, 0.02, 0.6, 0, 0, 0.6, 0.3], f: 0, k: 0 }],
    [1.13, { hy: 0, cx: -0.1, cy: -0.28, nx: 0.05, r: [1, 0.34, 0.42, -0.1, 0, 0, -0.3, 1] }],
    [1.25, { cy: -0.24, cx: -0.08, r: [1, 0.3, 0.3, -0.2, 0, 0, -0.6, 1] }],
    [1.55, { hy: 0, cx: 0, cy: 0, nx: 0, r: 0 }]
  ]),
  // on tiptoe, one arm all the way up, then down with it
  high: clip({ hit: 0.34, aim: 1, whole: 1 }, [
    [0, {}],
    [
      0.13,
      {
        hy: -0.3,
        px: 0.16,
        cx: 0.12,
        cy: -0.1,
        nx: -0.15,
        r: [0.9, 0.5, -0.45, -0.2, 0, 0, 0, 0.5],
        l: [0.8, 0.5, -0.5, -0.2, 0, 0, 0, 0.5]
      }
    ],
    [
      0.34,
      {
        hy: 0.12,
        hz: 0.14,
        tt: 0.6,
        px: 0,
        pz: -0.1,
        cx: 0,
        cz: -0.42,
        cy: 0.25,
        nx: -0.3,
        nz: -0.12,
        r: [1, 0.42, 1.12, 0.3, 0, 0.35, 0.3, 0.9],
        l: [1, 0.85, -0.3, -0.25, 0, 0, 0.5, 0.5]
      }
    ],
    [0.45, { hy: 0.16, hz: 0.17, tt: 0.72, cz: -0.5, nx: -0.34, r: [1, 0.4, 1.2, 0.34, 0, 0.35, 0.4, 0.9] }],
    [
      0.74,
      {
        hy: -0.16,
        hz: 0,
        tt: 0,
        px: 0.08,
        pz: 0,
        cx: 0.05,
        cz: 0,
        cy: 0,
        nx: 0.28,
        nz: 0,
        r: [1, 0.1, -0.1, 0.62, 0, 0, 0.5, 0.3],
        l: 0
      }
    ],
    [0.94, { hy: 0.01, px: 0, cx: -0.04, nx: 0.28 }],
    [1.17, { hy: 0, cx: -0.1, cy: -0.28, nx: 0.05, r: [1, 0.34, 0.42, -0.1, 0, 0, -0.3, 1] }],
    [1.29, { r: [1, 0.3, 0.3, -0.2, 0, 0, -0.6, 1] }],
    [1.57, { hy: 0, cx: 0, cy: 0, nx: 0, r: 0 }]
  ]),
  // on one knee with the little spade out of the pack: three strokes, then both hands on the lid
  dig: clip({ whole: 1, aim: 1, lock: 2.6 }, [
    [0, {}],
    [0.14, { hy: -0.16, cx: -0.04, cy: -0.3, nx: 0.25, r: [1, 0.34, 0.42, -0.1, 0, 0, -0.3, 1] }],
    [
      0.42,
      {
        hy: -0.66,
        hz: 0.05,
        px: 0.2,
        cx: 0.1,
        cy: 0.05,
        nx: 0.3,
        r: LIFT2,
        l: [0.8, 0.3, 1, 0.7, 1, 0, 0, 0.5],
        ...KNEEL
      }
    ],
    ...strokes,
    [
      2.0,
      {
        hy: -0.76,
        px: 0.3,
        cx: 0.2,
        cy: 0,
        nx: 0.3,
        r: [1, 0.3, 0.55, 1.05, 1, 0, 0, 0.5],
        l: [1, 0.3, 0.55, 1.05, 1, 0, 0, 0.5]
      }
    ],
    [
      2.22,
      {
        hy: -0.8,
        px: 0.42,
        cx: 0.34,
        nx: 0.25,
        r: [1, 0.2, 0.62, 1.36, 1, 0, 0.1, 0.3],
        l: [1, 0.2, 0.62, 1.36, 1, 0, 0.1, 0.3]
      }
    ],
    [
      2.5,
      {
        hy: -0.68,
        hz: -0.06,
        px: 0.12,
        cx: -0.08,
        nx: 0.32,
        r: [1, 0.38, 1.3, 1.1, 1, 0, 0.5, 0.6],
        l: [1, 0.38, 1.3, 1.1, 1, 0, 0.5, 0.6]
      }
    ],
    [
      2.75,
      {
        hy: -0.72,
        hz: 0,
        px: 0.22,
        cx: 0.06,
        nz: 0.1,
        r: [1, 0.34, 0.95, 0.72, 1, 0, 0, 0.5],
        l: [1, 0.3, 0.95, 0.72, 1, 0, 0, 0.5]
      }
    ],
    [3.6, { hy: -0.72, px: 0.3, cx: 0.16, nx: 0.36, nz: -0.1 }],
    [4.5, { hy: -0.7, px: 0.2, cx: 0.04, nx: 0.25, nz: 0.04 }],
    [
      4.95,
      {
        hy: -0.2,
        hz: 0.05,
        px: 0.3,
        cx: 0.1,
        nx: 0.1,
        nz: 0,
        r: 0,
        l: 0,
        f: [1, 0.3, 0, 0.3, 0, 0],
        k: [1, 0.28, 0, -0.1, 0, 0.1]
      }
    ],
    [5.2, { hy: 0.03, hz: 0, px: -0.02, cx: -0.05, f: 0, k: 0 }],
    [5.45, { hy: 0, px: 0, cx: 0, nx: 0 }]
  ]),
  // a long drop: all the way down, one hand on the floor, the other out behind
  drop: clip({ whole: 1, lock: 0.3, quick: 1 }, [
    [0, { hy: -0.1, px: 0.1, r: [0.7, 0.5, 0.2, 0.6, 0, 0, 0, 0.5], l: [0.7, 0.7, 0.2, 0.2, 0, 0, 0, 0.5] }],
    [
      0.1,
      {
        hy: -0.74,
        hz: 0.02,
        px: 0.55,
        cx: 0.35,
        cy: 0.2,
        nx: -0.15,
        r: [1, 0.22, 0.2, 0.85, 1, 0, 0.5, 0.2],
        l: [1, 0.85, 0.15, -0.35, 0, 0, 0.2, 0.3],
        f: [1, 0.42, 0, 0.16, 0, 0],
        k: [1, 0.4, 0, -0.2, 0, 0.35]
      }
    ],
    [0.19, { hy: -0.8, px: 0.6, cx: 0.4 }],
    [0.32, { hy: -0.72, px: 0.52, cx: 0.3, nx: -0.25, l: [1, 0.8, 0.02, -0.25, 0, 0, 0.2, 0.3] }],
    [
      0.58,
      {
        hy: -0.1,
        hz: 0,
        px: 0.12,
        cx: 0.05,
        cy: 0,
        nx: -0.05,
        r: 0,
        l: 0,
        f: [0.5, 0.3, 0, 0.1, 0, 0],
        k: [0.5, 0.3, 0, -0.1, 0, 0]
      }
    ],
    [0.74, { hy: 0.03, px: -0.02, cx: -0.05, f: 0, k: 0 }],
    [0.92, { hy: 0, px: 0, cx: 0, nx: 0 }]
  ]),
  // and from higher up: over one shoulder, and on
  roll: clip({ whole: 1, lock: 0.66, quick: 1, roll: 1 }, [
    [0, { r: [0.8, 0.3, 0.2, 0.8, 0, 0, 0, 0.3], l: [0.8, 0.3, 0.2, 0.8, 0, 0, 0, 0.3] }],
    [
      0.12,
      {
        px: 1.15,
        cx: 0.55,
        nx: 0.3,
        tk: 0.9,
        r: [1, 0.24, 0.35, 0.95, 0, 0, 0.3, 0.3],
        l: [1, 0.24, 0.35, 0.95, 0, 0, 0.3, 0.3],
        f: [1, 0.22, -0.62, 0.3, 1, 0.5],
        k: [1, 0.22, -0.62, 0.3, 1, 0.5]
      }
    ],
    [
      0.3,
      {
        px: 3.3,
        cx: 0.75,
        tk: 1,
        r: [1, 0.28, -0.45, 0.62, 0, 0, 0, 0.5],
        l: [1, 0.28, -0.45, 0.62, 0, 0, 0, 0.5],
        f: [1, 0.2, -0.42, 0.42, 1, 0.5],
        k: [1, 0.2, -0.42, 0.42, 1, 0.5]
      }
    ],
    [0.5, { px: 5.75, cx: 0.55, tk: 0.5, f: [1, 0.24, -0.5, 0.36, 1, 0.1], k: [1, 0.24, -0.55, 0.2, 1, 0.1] }],
    [
      0.64,
      {
        px: TAU + 0.25,
        cx: 0.25,
        nx: 0,
        tk: 0,
        f: [1, 0.28, 0, 0.3, 0, 0],
        k: [1, 0.28, 0, -0.1, 0, 0.3],
        hy: -0.3,
        r: [0.6, 0.6, -0.2, 0.4, 0, 0, 0, 0.5],
        l: [0.6, 0.6, -0.2, 0.4, 0, 0, 0, 0.5]
      }
    ],
    [0.82, { px: TAU, cx: 0, hy: 0, r: 0, l: 0, f: 0, k: 0 }]
  ]),
  // out of the water: water out of the ears, left, right, left
  shake: clip({ whole: 1, drops: 1 }, [
    [0, {}],
    [
      0.18,
      {
        hy: -0.3,
        px: 0.3,
        cx: 0.2,
        nx: 0.3,
        r: [1, 0.6, -0.45, 0.25, 0, 0, 0.4, 0.8],
        l: [1, 0.6, -0.45, 0.25, 0, 0, 0.4, 0.8]
      }
    ],
    ...Array.from({ length: 7 }, (_, i) => {
      const s = i % 2 ? 1 : -1,
        k = Math.sin(((i + 1) / 8) * Math.PI) ** 0.5;
      return [
        0.27 + i * 0.085,
        {
          cy: s * 0.5 * k,
          py: -s * 0.16 * k,
          ny: -s * 0.5 * k,
          nz: s * 0.28 * k,
          r: [1, 0.66 + s * 0.16 * k, -0.4, 0.2, 0, 0, 0.4, 0.8],
          l: [1, 0.66 - s * 0.16 * k, -0.4, 0.2, 0, 0, 0.4, 0.8]
        }
      ];
    }),
    [
      0.98,
      {
        hy: 0.02,
        px: 0,
        py: 0,
        cx: -0.04,
        cy: 0,
        nx: -0.05,
        ny: 0,
        nz: 0,
        r: [0.5, 0.5, -0.6, 0.2, 0, 0, 0, 0.3],
        l: [0.5, 0.5, -0.6, 0.2, 0, 0, 0, 0.3]
      }
    ],
    [1.2, { hy: 0, cx: 0, nx: 0, r: 0, l: 0 }]
  ])
};
// the same move with the other hand
const SWAP = [
    [14, 22, 8],
    [30, 36, 6]
  ],
  FLIP = ['hx', 'py', 'pz', 'cy', 'cz', 'ny', 'nz'].map(k => AT[k]),
  mirror = a => {
    for (const i of FLIP) a[i] = -a[i];
    for (const [p, q, n] of SWAP)
      for (let j = 0; j < n; j++) {
        const t = a[p + j];
        a[p + j] = a[q + j];
        a[q + j] = t;
      }
  };
const BLANK = new Float32Array(N),
  tmp = new Float32Array(N),
  low = new Float32Array(N);
// pose b over pose a, k of it. A limb nobody held yet goes straight to where b wants it
const over = (a, b, k) => {
  if (k <= 0) return;
  for (let i = 0; i < 14; i++) a[i] += (b[i] - a[i]) * k;
  for (const [i, n] of Object.values(LIMB)) {
    const wb = b[i] * k,
      free = a[i] < 1e-3;
    if (wb > 0) for (let j = 1; j < n; j++) a[i + j] = free ? b[i + j] : a[i + j] + (b[i + j] - a[i + j]) * k;
    a[i] += (b[i] - a[i]) * k;
  }
};
const at3 = (a, i, ...v) => {
  for (let j = 0; j < v.length; j++) a[i + j] = v[j];
};
// one body's worth of it
export function makeActs() {
  const c = new Float32Array(N), // what the rig gets
    off = new Float32Array(N), // how far the body still is from the move it is in
    ov = new Float32Array(N),
    was = new Float32Array(N),
    aim = V(),
    drag = V(),
    dv = V(),
    pv = V(),
    S = {
      move: null,
      t: 0,
      flip: false,
      hit: null,
      still: 1,
      swim: 0,
      fast: 0,
      wade: 0,
      fall: 0,
      ph: 0,
      fallT: 0,
      go: 0,
      wet: 0,
      twist: 0,
      tv: 0,
      face: 0,
      landed: 0
    };
  const start = () => {
    S.fresh = 2;
  };
  const A = {
    c,
    S,
    aim,
    drag,
    on: false,
    get name() {
      return S.move ? S.name : '';
    },
    // at: the real thing, in the world. then: what happens when the hand gets there
    act(name, o = {}) {
      const m = CLIPS[name];
      if (!m) return false;
      if (S.hit) S.hit(); // what was already promised still happens
      S.hit = o.then || null;
      S.name = name;
      S.move = m;
      S.t = 0;
      S.at = o.at ? (S.at || V()).copy(o.at) : null;
      S.flip = false;
      S.side = o.at ? 1 : 0;
      start();
      return true;
    },
    stop() {
      if (!S.move) return;
      if (S.hit) {
        const f = S.hit;
        S.hit = null;
        f();
      }
      S.move = null;
      start();
    },
    // where the body should turn to, if the move is about something
    get look() {
      return S.move && S.move.aim && S.at ? S.at : null;
    },
    get busy() {
      return !!S.move;
    },
    get legs() {
      return S.move?.whole ? 1 : 0;
    },
    // o: { v speed over the ground 0..n, push 0..1 the player's wish, swim 0..1, wade depth, fall seconds, face, u size, p world place of the rig, T }
    tick(dt, o) {
      const { T } = o;
      dt = Math.min(dt, 0.05);
      if (S.move) {
        S.t += dt;
        if (S.move.whole && (o.push > 0.3 || o.v > 2.4) && S.t > (S.move.lock || 0.12)) A.stop();
        else if (o.air && S.move.whole && !S.move.roll && S.t > 0.1) A.stop();
      }
      if (S.move && S.hit && S.t >= S.move.hit) {
        const f = S.hit;
        S.hit = null;
        f();
      }
      if (S.move && S.t >= S.move.end) {
        if (S.move.roll) {
          c[AT.px] -= TAU;
          was[AT.px] -= TAU;
        }
        S.move = null;
        start();
      }
      low.set(BLANK);
      // ---- what the place itself asks of a body
      S.wade += (cl(o.wade / 0.34) - S.wade) * (1 - Math.exp(-6 * dt));
      S.go += (cl(o.v / 2.2) - S.go) * (1 - Math.exp(-6 * dt));
      if (S.wade > 0.01) {
        const k = S.wade * (0.45 + 0.55 * S.go),
          r = Math.sin(o.ph);
        tmp.set(BLANK);
        tmp[AT.px] = 0.07 + 0.06 * S.go;
        tmp[AT.cz] = -r * 0.14 * S.go;
        tmp[AT.cy] = r * 0.16 * S.go;
        tmp[AT.nx] = 0.12;
        at3(tmp, 14, 1, 0.72 + r * 0.06, 0.02 + r * 0.16 * S.go + Math.sin(T * 1.7) * 0.03, 0.34, 0, 0, 0.35, 0.8);
        at3(tmp, 22, 1, 0.72 - r * 0.06, 0.02 - r * 0.16 * S.go + Math.sin(T * 1.7 + 1) * 0.03, 0.34, 0, 0, 0.35, 0.8);
        over(low, tmp, k);
      }
      S.fall += ((o.fall > 0.55 ? 1 : 0) - S.fall) * (1 - Math.exp(-(o.fall > 0.55 ? 7 : 14) * dt));
      if (S.fall > 0.01) {
        // nothing under the feet for too long: the arms go round and the legs run
        const a = T * 13;
        tmp.set(BLANK);
        tmp[AT.px] = -0.12 + Math.sin(a * 0.5) * 0.1;
        tmp[AT.pz] = Math.sin(a * 0.37) * 0.12;
        tmp[AT.cz] = Math.sin(a * 0.5 + 1) * 0.12;
        tmp[AT.nx] = 0.3;
        at3(tmp, 14, 1, 0.82, 0.42 + 0.42 * Math.sin(a), 0.05 + 0.42 * Math.cos(a), 0, 0, 0.1, 0.5);
        at3(tmp, 22, 1, 0.82, 0.42 + 0.42 * Math.sin(a + 2.2), 0.05 + 0.42 * Math.cos(a + 2.2), 0, 0, 0.1, 0.5);
        at3(tmp, 30, 1, 0.24, -0.78 + 0.14 * Math.sin(a * 0.8), 0.12 + 0.42 * Math.cos(a * 0.8), 1, 0.5);
        at3(tmp, 36, 1, 0.24, -0.78 + 0.14 * Math.sin(a * 0.8 + 3), 0.12 + 0.42 * Math.cos(a * 0.8 + 3), 1, 0.5);
        over(low, tmp, S.fall);
      }
      S.swim += (o.swim - S.swim) * (1 - Math.exp(-7 * dt));
      S.fast += (sm((o.v - 1.2) / 3) - S.fast) * (1 - Math.exp(-4.5 * dt));
      if (S.swim > 0.01) {
        const q = S.fast;
        S.ph = (S.ph + dt * (1.15 + 0.07 * Math.min(o.v, 13)) * TAU) % (TAU * 60);
        const a = S.ph,
          e = T * 2.6;
        // upright: the hands stir, the feet go round
        tmp.set(BLANK);
        tmp[AT.hy] = Math.sin(T * 2.1) * 0.05;
        tmp[AT.px] = 0.2;
        tmp[AT.pz] = Math.sin(T * 1.3) * 0.05;
        tmp[AT.cx] = -0.08;
        tmp[AT.nx] = -0.12;
        for (const [i, s] of [
          [14, 0],
          [22, 0.5]
        ])
          at3(
            tmp,
            i,
            1,
            0.78 + 0.26 * Math.sin(e + s),
            -0.2 + 0.1 * Math.cos(e * 2 + s),
            0.5 + 0.1 * Math.cos(e + s),
            0,
            0,
            0.2 * Math.cos(e + s),
            0.7
          );
        for (const [i, s] of [
          [30, 0],
          [36, Math.PI]
        ])
          at3(
            tmp,
            i,
            1,
            0.3 + 0.12 * Math.cos(e * 1.4 + s),
            -0.8 + 0.08 * Math.sin(e * 1.4 + s),
            0.16 + 0.26 * Math.sin(e * 1.4 + s),
            1,
            0.7
          );
        over(low, tmp, S.swim);
        // flat on the water: one arm after the other, over and through, and the feet flutter
        tmp.set(BLANK);
        tmp[AT.px] = 1.3;
        tmp[AT.cx] = -0.12;
        tmp[AT.cy] = Math.sin(a) * 0.55;
        tmp[AT.py] = 0;
        tmp[AT.nx] = -0.1;
        tmp[AT.ny] = Math.sin(a) * 0.3;
        tmp[AT.tk] = 0.3;
        for (const [i, s] of [
          [14, 0],
          [22, Math.PI]
        ]) {
          const n = a + s,
            z = Math.sin(n);
          at3(
            tmp,
            i,
            1,
            z > 0 ? 0.34 - 0.1 * z : 0.34 - 0.5 * z,
            0.14 + 0.98 * Math.cos(n),
            z * (z > 0 ? 0.78 : 0.92),
            0,
            0,
            z > 0 ? 0.1 : -0.2,
            z > 0 ? 0.4 : 1
          );
        }
        for (const [i, s] of [
          [30, 0],
          [36, Math.PI]
        ])
          at3(tmp, i, 1, 0.17, -0.97, 0.2 * Math.sin(a * 3 + s), 1, 1.25);
        over(low, tmp, S.swim * q);
      }
      // ---- the move on top
      const legs = S.move?.whole ? 1 : 1 - cl((o.v - 0.6) / 1.6);
      S.still += (legs - S.still) * (1 - Math.exp(-10 * dt));
      if (S.move) {
        sample(S.move, S.t, tmp);
        if (S.at && S.side) {
          // the hand that is closer
          const x = S.at.x - o.p.x,
            z = S.at.z - o.p.z;
          S.flip = x * Math.cos(o.face) - z * Math.sin(o.face) > 0.12 * o.u * 2;
          S.side = 0;
        }
        if (S.move.roll) {
          // the middle of a rolled-up body goes along the floor, and the hips go round it
          const k = sm(S.t / 0.12) * sm((0.7 - S.t) / 0.16),
            p = tmp[AT.px];
          tmp[AT.hy] += k * (-0.76 - 0.5 * Math.cos(p));
          tmp[AT.hz] += -k * 0.42 * Math.sin(p);
        }
        if (S.flip) mirror(tmp);
        if (!S.move.whole) for (let i = 0; i < 6; i++) tmp[i] *= S.still;
        let any = 0;
        for (const [i] of Object.values(LIMB)) any = Math.max(any, tmp[i]);
        for (let i = 0; i < 14; i++) low[i] = low[i] * (1 - any) + tmp[i];
        for (const [i, n] of Object.values(LIMB)) {
          const k = tmp[i];
          if (k > 0) {
            const free = low[i] < 1e-3;
            for (let j = 1; j < n; j++) low[i + j] = free ? tmp[i + j] : low[i + j] + (tmp[i + j] - low[i + j]) * k;
            low[i] = Math.max(low[i] * (1 - k), k);
          }
        }
      }
      // a limb that is not wanted any more waits where it was while it fades
      for (const [i, n] of Object.values(LIMB))
        if (low[i] < 1e-3) for (let j = 1; j < n; j++) ((low[i + j] = c[i + j]), (off[i + j] = ov[i + j] = 0));
        else if (c[i] < 1e-3)
          for (let j = 1; j < n; j++) ((off[i + j] = 0), (ov[i + j] = 0), (c[i + j] = was[i + j] = low[i + j]));
      // whatever changed, the body glides over from where it is, at the speed it has
      if (S.fresh) {
        for (let i = 0; i < N; i++) {
          off[i] = c[i] - low[i];
          ov[i] = cl((c[i] - was[i]) / Math.max(dt, 0.008), -12, 12) * (off[i] ? 1 : 0);
        }
        S.w = S.move?.quick ? 30 : 15;
        S.fresh = 0;
      }
      const w = S.w || 15;
      let live = 0;
      for (let i = 0; i < N; i++) {
        const acc = -w * w * off[i] - 2 * w * ov[i];
        ov[i] += acc * dt;
        off[i] += ov[i] * dt;
        was[i] = c[i];
        c[i] = low[i] + off[i];
        live = Math.max(live, Math.abs(c[i]));
      }
      for (const [i] of Object.values(LIMB)) c[i] = cl(c[i]);
      A.on = live > 1e-3;
      if (S.at) {
        // the thing, seen from the body
        const x = (S.at.x - o.p.x) / o.u,
          z = (S.at.z - o.p.z) / o.u,
          cf = Math.cos(o.face),
          sf = Math.sin(o.face);
        aim.set(x * cf - z * sf, (S.at.y - o.p.y) / o.u, x * sf + z * cf);
      } else aim.set(0, 2, 1.2);
      // ---- what hangs loose comes after: hands and chest lag behind every push and turn
      const cf = Math.cos(o.face),
        sf = Math.sin(o.face);
      dv.set(o.vx - pv.x, cl(o.vy - pv.y, -2, 2), o.vz - pv.z).multiplyScalar(1 / Math.max(dt, 0.004));
      pv.set(o.vx, o.vy, o.vz);
      const ax = cl((dv.x * cf - dv.z * sf) / 30, -1, 1),
        az = cl((dv.x * sf + dv.z * cf) / 30, -1, 1),
        ay = cl(dv.y / 60, -1, 1),
        g = (S.vel ||= V());
      let tf = Math.atan2(Math.sin(o.face - S.face), Math.cos(o.face - S.face)) / Math.max(dt, 0.004);
      S.face = o.face;
      tf = cl(tf / 9, -1, 1);
      for (const [k, a] of [
        ['x', -ax],
        ['y', -ay],
        ['z', -az]
      ]) {
        g[k] += (a * 60 - drag[k] * 130 - g[k] * 13) * dt;
        drag[k] = cl(drag[k] + g[k] * dt, -0.7, 0.7);
      }
      S.tv += ((-tf * 0.5 - S.twist) * 110 - S.tv * 12) * dt;
      S.twist = cl(S.twist + S.tv * dt, -0.6, 0.6);
    }
  };
  return A;
}
// ---- dust, earth and drops: one small cloud of soft dots, drawn only while something flies
export function makePuffs(scene, W, U) {
  const n = 90,
    P = Array.from({ length: n }, () => ({ p: V(), v: V(), t: 9, life: 1, s: 1, g: 0, k: 0 })),
    geo = new THREE.BufferGeometry(),
    pos = new Float32Array(n * 3),
    col = new Float32Array(n * 4),
    size = new Float32Array(n);
  for (const [k, a, d] of [
    ['position', pos, 3],
    ['tint', col, 4],
    ['size', size, 1]
  ])
    geo.setAttribute(k, new THREE.BufferAttribute(a, d).setUsage(THREE.DynamicDrawUsage));
  const mat = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      vertexShader:
        'attribute vec4 tint;attribute float size;varying vec4 c;void main(){c=tint;vec4 m=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*m;gl_PointSize=min(120.,size*projectionMatrix[1][1]*600./-m.z);}',
      fragmentShader:
        'varying vec4 c;void main(){vec2 p=gl_PointCoord*2.-1.;float r=dot(p,p);if(r>1.)discard;float a=c.a>1.?smoothstep(1.,.7,r)*(c.a-1.):pow(1.-r,1.5)*c.a;gl_FragColor=vec4(c.rgb*(c.a>1.?1.15-.5*(p.y*.5+.5):1.),a);}'
    }),
    m = new THREE.Points(geo, mat);
  m.frustumCulled = false;
  m.visible = false;
  m.renderOrder = 3;
  m.userData.always = true;
  scene.add(m);
  let i = 0;
  const KINDS = {
    //      colour              alive  size  falls solid
    dust: [[0.42, 0.31, 0.2], 0.85, 0.34, -0.35, 0],
    earth: [[0.085, 0.042, 0.02], 0.9, 0.05, 11, 1],
    drop: [[0.3, 0.55, 0.62], 0.7, 0.032, 10, 1],
    foam: [[0.5, 0.68, 0.72], 0.7, 0.26, 1.2, 0]
  };
  return {
    m,
    puff(kind, p, k = 6, sp = 1, up = 1, dir = null) {
      const q = KINDS[kind];
      for (let j = 0; j < k; j++) {
        const o = P[i++ % n],
          a = Math.random() * TAU,
          s = sp * (0.4 + Math.random() * 0.8);
        o.p.set(p.x + Math.cos(a) * 0.08, p.y + 0.03, p.z + Math.sin(a) * 0.08);
        o.v.set(Math.cos(a) * s, up * (0.3 + Math.random()), Math.sin(a) * s);
        if (dir) o.v.add(dir);
        o.t = 0;
        o.life = q[1] * (0.7 + Math.random() * 0.6);
        o.s = q[2] * (0.6 + Math.random() * 0.8);
        o.g = q[3];
        o.k = q[4];
        o.c = q[0];
      }
      m.visible = true;
    },
    tick(dt, light = 1) {
      if (!m.visible) return;
      let on = 0;
      P.forEach((o, j) => {
        o.t += dt;
        const u = o.t / o.life;
        if (u >= 1) {
          size[j] = 0;
          col[j * 4 + 3] = 0;
          return;
        }
        on++;
        o.v.y -= o.g * dt;
        if (!o.k) o.v.multiplyScalar(Math.exp(-3.2 * dt));
        o.p.addScaledVector(o.v, dt);
        o.p.toArray(pos, j * 3);
        size[j] = o.k ? o.s * Math.min(1, (1 - u) * 3) : o.s * (0.6 + 1.5 * u);
        for (let q = 0; q < 3; q++) col[j * 4 + q] = o.c[q] * light;
        col[j * 4 + 3] = o.k ? 1 + Math.min(1, (1 - u) * 4) : 0.5 * (1 - u) * Math.min(1, u * 9);
      });
      for (const k of ['position', 'tint', 'size']) geo.attributes[k].needsUpdate = true;
      if (!on) m.visible = false;
    }
  };
}
