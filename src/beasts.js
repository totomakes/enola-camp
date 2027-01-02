// The looks of the small animals in the swamp. Life.js moves them: the joints it turns are parts with a number, and they stay where they are.
// All of them face +z
import * as THREE from 'three';
import { TAU, raw, ink } from './kit.js';
import { MT, small as weak } from './look.js';
import { ell, cap, body, both, sculpt, hue, blend, sm, fleck, sheet, leafOn } from './sculpt.js';

const V = (...a) => new THREE.Vector3(...a),
  mix = (a, b, t) => a + (b - a) * t,
  few = (n, m) => (weak ? m : n),
  // the smooth curve through four rows of numbers
  curve = (a, q, c, d, t) =>
    q.map(
      (v, i) =>
        0.5 *
        (2 * v +
          (c[i] - a[i]) * t +
          (2 * a[i] - 5 * v + 4 * c[i] - d[i]) * t * t +
          (3 * v - a[i] - 3 * c[i] + d[i]) * t * t * t)
    ),
  along = (R, t) => {
    const e = R.length - 1,
      i = Math.min(e - 1, Math.floor(t * e));
    return curve(R[Math.max(0, i - 1)], R[i], R[i + 1], R[Math.min(e, i + 2)], t * e - i);
  },
  corner = (b, p, c, mt, g, o = {}) => {
    b.p.push(...p);
    b.c.push(...c);
    b.f.push(0, o.glow || 0);
    b.iw.push(b.w);
    b.n.push(0, 0, 0);
    b.l.push(p[0] * g, p[1] * g, p[2] * g, mt);
  },
  tint = c =>
    typeof c === 'function'
      ? c
      : (
          q => () =>
            q
        )(hue(c));
export { corner, curve };
export const mixc = (a, c, t) => {
  const r = [...a];
  blend(r, c, t);
  return r;
};
// a body drawn through rings [z, half width, top, bottom], from tail to nose
export function loft(b, R, col, n = 14, mt = MT.SCALE, o = {}) {
  const Q = [],
    e = R.length - 1,
    g = o.grain ?? 1;
  for (let i = 0; i < e; i++)
    for (const t of o.once ? [0] : [0, 0.5])
      Q.push([...curve(R[Math.max(0, i - 1)], R[i], R[i + 1], R[Math.min(e, i + 2)], t), i + t]);
  Q.push([...R[e], e]);
  const P = (i, j) => {
      const [z, w, t, u, k] = Q[i],
        a = (j / n) * TAU,
        s = Math.sin(a);
      return [[Math.cos(a) * w, (t + u) / 2 + (s * (t - u)) / 2, z], col(s, k, a)];
    },
    put = q => corner(b, q[0], q[1], mt, g, o);
  for (let i = 0; i < Q.length - 1; i++)
    for (let j = 0; j < n; j++) {
      const A = P(i, j),
        B = P(i, j + 1),
        C = P(i + 1, j + 1),
        D = P(i + 1, j);
      for (const q of [A, B, C, A, C, D]) put(q);
    }
  for (const [i, f] of [
    [0, 1],
    [Q.length - 1, 0]
  ]) {
    const m = [[0, (Q[i][2] + Q[i][3]) / 2, Q[i][0]], col(0, Q[i][4], 0)];
    for (let j = 0; j < n; j++) {
      put(m);
      put(P(i, j + f));
      put(P(i, j + 1 - f));
    }
  }
}
// a neck, a leg or a toe: one smooth skin along a bent line. R = how thick at each point; col(t, a) with t from start to end and a round it
export const limb = (b, P, R, col, o = {}) => {
  const n = o.n ?? 7,
    m = o.m ?? (P.length - 1) * 2,
    C = tint(col),
    K = P.map((p, i) => [...p, R[i]]),
    rows = [];
  let X = null;
  for (let i = 0; i <= m; i++) {
    const t = i / m,
      q = along(K, t),
      d = V(...along(K, Math.min(1, t + 0.02)).slice(0, 3)).sub(V(...along(K, Math.max(0, t - 0.02)).slice(0, 3)));
    d.normalize();
    X = (X || (Math.abs(d.x) > 0.8 ? V(0, 0, 1) : V(1, 0, 0))).clone().addScaledVector(d, -(X || V(1, 0, 0)).dot(d));
    if (X.lengthSq() < 1e-6) X = V(0, 1, 0).addScaledVector(d, -d.y);
    X.normalize();
    const Y = d.clone().cross(X);
    rows.push(
      Array.from({ length: n + 1 }, (_, j) => {
        const a = (j / n) * TAU,
          r = Math.max(0.001, q[3]);
        return [
          [0, 1, 2].map(
            k => q[k] + X.getComponent(k) * Math.cos(a) * r + Y.getComponent(k) * Math.sin(a) * r * (o.flat ?? 1)
          ),
          C(t, a, Y.y * Math.sin(a) + X.y * Math.cos(a))
        ];
      })
    );
  }
  const put = q => corner(b, q[0], q[1], o.mt ?? MT.PLAIN, o.grain ?? 1, o);
  for (let i = 0; i < m; i++)
    for (let j = 0; j < n; j++) {
      const A = rows[i][j],
        B = rows[i][j + 1],
        D = rows[i + 1][j],
        E = rows[i + 1][j + 1];
      for (const q of [A, B, E, A, E, D]) put(q);
    }
  for (const [r, p, f] of [
    [rows[0], P[0], 0],
    [rows[m], P[P.length - 1], 1]
  ])
    for (let j = 1; j < n - 1; j++) for (const k of f ? [0, j, j + 1] : [0, j + 1, j]) put(r[k]);
};
// a wing or a fin: a bent sheet. f(u, v) gives the place, col(u, v) the colour; u from front to back, v from root to tip
const web = (b, f, nu, nv, col, o = {}) => {
  const C = tint(col),
    put = (i, j) => corner(b, f(i / nu, j / nv), C(i / nu, j / nv), o.mt ?? MT.PLAIN, o.grain ?? 1, o);
  for (let j = 0; j < nv; j++)
    for (let i = 0; i < nu; i++)
      for (const [x, y] of o.back
        ? [
            [0, 0],
            [1, 1],
            [1, 0],
            [0, 0],
            [0, 1],
            [1, 1]
          ]
        : [
            [0, 0],
            [1, 0],
            [1, 1],
            [0, 0],
            [1, 1],
            [0, 1]
          ])
        put(i + x, j + y);
};
const mark = (b, mt, fn) => {
  const o = b.mt;
  b.mt = mt;
  fn();
  b.mt = o;
};
// round, wet eyes with a pupil that sits on them. d = the way they look
export const eye = (b, p, r, d, col = '#e8b93c', slit = 0, o = {}) => {
  const v = V(...d).normalize(),
    at = k => p.map((q, i) => q + v.getComponent(i) * k),
    e = new THREE.Euler().setFromQuaternion(new THREE.Quaternion().setFromUnitVectors(V(0, 0, 1), v)),
    R = [e.x, e.y, e.z],
    k = o.fine ?? 1;
  mark(b, MT.GLASS, () =>
    ink(b, 0, () => {
      b.add(new THREE.SphereGeometry(r, k ? 14 : 9, k ? 10 : 6), col, p, [0, 0, 0], [1, 1, 1], 0, o.glow ?? 0.3, 0.02);
      if (o.pupil) {
        // a dark disc that lies on the ball
        const n = k ? 14 : 9,
          Y = V(0, 1, 0).addScaledVector(v, -v.y).normalize(),
          X = Y.clone().cross(v),
          q = (a, m) => {
            const d = v
              .clone()
              .multiplyScalar(Math.cos(a))
              .addScaledVector(X, Math.sin(a) * Math.cos((m / n) * TAU) * (slit ? 0.32 : 1))
              .addScaledVector(Y, Math.sin(a) * Math.sin((m / n) * TAU))
              .normalize()
              .multiplyScalar(r * 1.07);
            return p.map((c, i) => c + d.getComponent(i));
          },
          t = [];
        for (let m = 0; m < n; m++) {
          const a = o.pupil / 2,
            e = o.pupil;
          t.push(...q(0, 0), ...q(a, m), ...q(a, m + 1), ...q(a, m), ...q(e, m), ...q(e, m + 1));
          t.push(...q(a, m), ...q(e, m + 1), ...q(a, m + 1));
        }
        raw(b, t, '#0b0a08', { vary: 0 });
      } else
        b.add(
          new THREE.SphereGeometry(r * 0.8, 12, 8),
          '#0b0a08',
          at(r * 0.3),
          R,
          slit ? [0.3, 0.95, 0.93] : [0.72, 0.72, 0.93],
          0,
          0,
          0
        );
      b.add(
        new THREE.SphereGeometry(r * 0.2, k ? 6 : 4, k ? 5 : 3),
        '#fff8e6',
        [at(r * 0.92)[0], at(r * 0.92)[1] + r * 0.4, at(r * 0.92)[2]],
        [0, 0, 0],
        [1, 1, 1],
        0,
        0.8,
        0
      );
    })
  );
};
export const quill = (b, a, c, w, up, col, o = {}) => {
  const A = V(...a),
    C = V(...c),
    S = C.clone()
      .sub(A)
      .cross(V(...up))
      .normalize()
      .multiplyScalar(w / 2),
    M = A.clone()
      .lerp(C, 0.5)
      .addScaledVector(V(...up), (o.arch ?? 0.06) * A.distanceTo(C)),
    sh = sheet([A, M, C].map(p => [p.clone().sub(S).toArray(), p.clone().add(S).toArray()]));
  leafOn(b, sh, 0.5, 0, 0, 1, (0.5 * sh.wid) / sh.len, new THREE.Color(col).multiplyScalar(1.12), {
    nu: 2,
    nv: o.nv ?? 4,
    shape: 'blade',
    kind: 1,
    fold: 0.12,
    twist: 0,
    arch: 0,
    wave: 0,
    sway: 0,
    vary: 0.12,
    glow: o.glow,
    tip: o.tip
  });
};
const small = { fine: 0, pupil: 0.75 };
// one short body feather with a blunt, round end, darker where the next one covers it
const plume = (b, a, c, w, up, col, k = 0.1) => {
  const A = V(...a),
    d = V(...c).sub(A),
    U = V(...up).normalize(),
    S = d.clone().cross(U).normalize(),
    C = hue(col),
    t = 0.94 + b.R() * 0.12,
    rows = [
      [0, 0.62, 0.62],
      [0.62, 1, 0.98],
      [1, 0.5, 1.16]
    ].map(([v, e, q]) =>
      [-1, 0, 1].map(u => [
        A.clone()
          .addScaledVector(d, v - (v === 1 && u ? 0.09 : 0))
          .addScaledVector(S, (u * e * w) / 2)
          .addScaledVector(U, (u ? 0 : w * k) + (v === 0.62 ? w * k : 0))
          .toArray(),
        C.map(x => x * q * t),
        u * e,
        v
      ])
    );
  for (let i = 0; i < 2; i++)
    for (let j = 0; j < 2; j++)
      for (const [x, y] of [
        [0, 0],
        [0, 1],
        [1, 1],
        [0, 0],
        [1, 1],
        [1, 0]
      ]) {
        const [q, h, u, v] = rows[i + x][j + y];
        corner(b, q, h, 6.45, 1, {});
        b.l.splice(-4, 3, u, v, 1);
      }
};
// a coat of short feathers in staggered rows over a body drawn through rings. They lie backwards, each over the next
const coat = (b, R, o) => {
  const at = (t, a, up) => {
    const [z, w, T, U] = along(R, Math.max(0, Math.min(1, t))),
      c = Math.cos(a),
      s = Math.sin(a),
      h = (T - U) / 2,
      n = V(c / w, s / h, 0).normalize();
    return { p: [c * w + n.x * up, (T + U) / 2 + s * h + n.y * up, z], n: n.toArray() };
  };
  for (let r = 0; r < o.rows; r++) {
    const t = mix(o.from, o.to, r / (o.rows - 1));
    for (let i = 0; i < o.n; i++) {
      const a = o.a0 + ((i + (r % 2) * 0.5) / o.n) * (o.a1 - o.a0) + (b.R() - 0.5) * 0.08,
        A = at(t, a, o.lift ?? 0.002),
        C = at(t - o.len, a, (o.lift ?? 0.002) + (o.out ?? 0.014));
      plume(b, A.p, C.p, o.w * 0.92, A.n, o.col(t, a, b.R()));
    }
  }
};

// ---- the snake: a flat, wide head on a thin neck, dark saddles along the back and pale shields below
export function snake(b) {
  const R = [],
    A = hue('#6b3b25'),
    B = hue('#b5834a'),
    Y = hue('#dcc88a'),
    D = hue('#24150f');
  for (let i = 0; i <= 19; i++) {
    const z = -2.6 + i * 0.2,
      w = (0.012 + 0.09 * Math.sin(Math.min(1, (i + 0.6) / 11) * 1.5)) * (1 - 0.32 * sm(13, 19, i));
    R.push([z, w, w * 0.96, -w * 0.82]);
  }
  R.push(
    [1.3, 0.085, 0.075, -0.055],
    [1.39, 0.122, 0.088, -0.06],
    [1.49, 0.126, 0.096, -0.06],
    [1.58, 0.096, 0.082, -0.052],
    [1.66, 0.068, 0.058, -0.042],
    [1.72, 0.03, 0.03, -0.022]
  );
  const at = k => {
    const i = Math.min(R.length - 2, Math.floor(k));
    return mix(R[i][0], R[i + 1][0], k - i);
  };
  loft(
    b,
    R,
    (s, k, a) => {
      const z = at(k),
        x = Math.abs(Math.cos(a)),
        side = s > 0 ? x : 1 + (1 - x),
        head = sm(1.26, 1.36, z),
        q = Math.abs((((z * 2.35) % 1) + 1) % 1) * 2 - 1, // one saddle every 0.43 m
        e = Math.abs(q) * 0.95 + side * 0.48 - 0.66,
        c = mixc(B, A, sm(0.06, -0.06, e) * (1 - head));
      blend(c, D, (1 - sm(0.03, 0.15, Math.abs(e))) * 0.85 * (1 - head) * sm(-0.35, 0, s));
      blend(c, A, head * 0.75 * sm(0.1, 0.6, s));
      blend(c, D, head * (1 - sm(0.0, 0.2, Math.abs(s - 0.02))) * 0.9); // the line of the mouth
      blend(c, Y, sm(-0.25, -0.6, s) * (0.8 + 0.2 * Math.sin(z * 60)));
      return c;
    },
    few(12, 10),
    MT.SCALE,
    { grain: 1.7, once: weak }
  );
  for (const s of [-1, 1]) {
    eye(b, [s * 0.077, 0.052, 1.55], 0.028, [s, 0.2, 0.4], '#e5b32e', 1, { fine: 0, pupil: 0.8 });
    // a heavy brow over each eye, and a nostril
    limb(
      b,
      [
        [s * 0.082, 0.07, 1.48],
        [s * 0.083, 0.079, 1.55],
        [s * 0.062, 0.062, 1.62]
      ],
      [0.006, 0.012, 0.004],
      '#5a3120',
      { n: 4, m: 4, mt: MT.SCALE, grain: 1.7 }
    );
    b.add(new THREE.SphereGeometry(0.008, 4, 3), '#140b08', [s * 0.032, 0.03, 1.7]);
    mark(b, MT.WET, () =>
      limb(
        b,
        [
          [0, -0.008, 1.7],
          [0, -0.014, 1.8],
          [s * 0.008, -0.01, 1.85],
          [s * 0.03, 0.006, 1.91]
        ],
        [0.008, 0.007, 0.005, 0.001],
        '#b8323a',
        { n: 3, m: 4, mt: MT.WET }
      )
    );
  }
}

// ---- ducks. 1 = head and neck, 5 = wings
const plumage =
  (D, W, k = 1) =>
  (p, n, c) => {
    blend(c, D, sm(0.35, 1.1, fleck(p[0] * 6, p[1] * 9, p[2] * 5)) * 0.4 * k);
    blend(c, W, sm(-0.25, -0.9, n.y) * 0.6);
  };
export function duck(b, part) {
  const BR = '#8d6f55',
    DK = '#5b4435',
    CH = hue('#6e3f2c'),
    W = hue('#efe6d2'),
    flank = plumage(hue(DK), W);
  sculpt(
    b,
    [
      body(
        [
          [-0.64, 0.04, 0.35, 0.25],
          [-0.44, 0.18, 0.33, 0.03],
          [-0.1, 0.3, 0.36, -0.12],
          [0.2, 0.285, 0.365, -0.13],
          [0.42, 0.17, 0.36, -0.02],
          [0.52, 0.06, 0.27, 0.1]
        ],
        BR,
        0.1
      )
    ],
    0.046,
    {
      box: [-0.42, -0.24, -0.76, 0.42, 0.5, 0.66],
      paint: (p, n, c) => {
        flank(p, n, c);
        blend(c, CH, sm(0.16, 0.36, p[2] + p[1] * 0.25) * 0.9);
        blend(c, hue('#2a2320'), sm(-0.42, -0.56, p[2]) * 0.85);
      },
      mt: MT.FEATHER,
      grain: 4
    }
  );
  const RD = [
    [-0.64, 0.04, 0.35, 0.25],
    [-0.44, 0.18, 0.33, 0.03],
    [-0.1, 0.3, 0.36, -0.12],
    [0.2, 0.285, 0.365, -0.13],
    [0.42, 0.17, 0.36, -0.02],
    [0.52, 0.06, 0.27, 0.1]
  ];
  // breast and flanks, then the back
  coat(b, RD, {
    from: 0.52,
    to: 0.97,
    rows: 7,
    n: few(17, 11),
    a0: 2.75,
    a1: TAU + 0.4,
    len: 0.1,
    w: 0.085,
    out: 0.012,
    col: (t, a, r) => (t > 0.68 ? ['#64392a', '#573024', '#6f4331'] : ['#9c7f63', '#84684f', '#b3977a'])[(r * 3) | 0]
  });
  coat(b, RD, {
    from: 0.16,
    to: 0.72,
    rows: 6,
    n: 7,
    a0: 0.75,
    a1: 2.55,
    len: 0.13,
    w: 0.1,
    col: (t, a, r) => ['#8d6f55', '#6b5344', '#7d6149'][(r * 3) | 0]
  });
  // the tail: a pale fan under two dark feathers that curl up
  for (let i = 0; i < 7; i++)
    quill(
      b,
      [(i - 3) * 0.028, 0.29, -0.46],
      [(i - 3) * 0.06, 0.35 + Math.abs(i - 3) * 0.008, -0.8 + Math.abs(i - 3) * 0.04],
      0.085,
      [0, 1, 0],
      i % 2 ? '#d9cbb2' : '#b39c80',
      { nv: 3 }
    );
  for (const s of [-1, 1])
    limb(
      b,
      [
        [s * 0.02, 0.32, -0.5],
        [s * 0.026, 0.365, -0.63],
        [s * 0.03, 0.435, -0.645],
        [s * 0.032, 0.445, -0.585]
      ],
      [0.024, 0.021, 0.014, 0.002],
      '#231f22',
      { n: 5, m: 6, mt: MT.FEATHER, grain: 2 }
    );
  for (const s of [-1, 1])
    part(5, () => {
      // shoulder feathers over long ones, with the blue mirror between them
      for (const [n, z0, l, w, y0, c1, c2] of [
        [5, -0.06, 0.5, 0.105, 0.315, DK, '#6b5344'],
        [4, 0.02, 0.27, 0.115, 0.3, '#2f62b8', '#3a74cc'],
        [5, 0.17, 0.3, 0.12, 0.31, '#7a5f49', BR],
        [4, 0.3, 0.26, 0.11, 0.3, BR, '#a08468']
      ])
        for (let i = 0; i < n; i++) {
          const y = y0 - i * 0.05,
            x = 0.235 + Math.sin(i * 0.75) * 0.066 + (z0 > 0.1 ? 0.014 : 0) + (z0 > 0.25 ? 0.006 : 0);
          quill(
            b,
            [s * (x - (z0 > 0.25 ? 0.03 : 0)), y, z0],
            [s * (x - 0.01 - l * 0.1), y + 0.03, z0 - l],
            w,
            [s, 0.35, 0],
            i % 2 ? c1 : c2,
            { nv: 3 }
          );
        }
    });
  part(1, () => {
    const G = hue('#1d5f4b'),
      L = hue('#3f9a76');
    sculpt(
      b,
      [
        ell([0, 0.275, 0.315], [0.135, 0.105, 0.125], '#6e3f2c', 0.1),
        cap([0, 0.26, 0.345], [0, 0.56, 0.42], 0.118, 0.084, '#2f7a5c', 0.09),
        ell([0, 0.625, 0.44], [0.122, 0.128, 0.162], '#2f7a5c', 0.06)
      ],
      0.036,
      {
        box: [-0.24, 0.1, 0.12, 0.24, 0.82, 0.7],
        paint: (p, n, c) => {
          const y = p[1] - (p[2] - 0.34) * 0.35;
          for (let i = 0; i < 3; i++) c[i] = mix(CH[i], mix(G[i], L[i], sm(-0.2, 0.9, n.y)), sm(0.385, 0.4, y));
          blend(c, W, sm(0.355, 0.37, y) * sm(0.415, 0.4, y));
        },
        mt: MT.FEATHER,
        grain: 4
      }
    );
    bill(b, 0.6, 0.57, 0.3, '#e0a02e');
    for (const s of [-1, 1]) eye(b, [s * 0.104, 0.662, 0.5], 0.026, [s, 0.1, 0.35], '#3a2413', 0, small);
  });
}
// a flat bill, broad at the tip, with a line between its halves, nostrils and a dark nail
const bill = (b, y, z, l, col) => {
  const C = hue(col),
    D = hue('#6b3c14'),
    n = few(10, 8),
    k = l / 0.3;
  loft(
    b,
    [
      [z - 0.06, 0.05 * k, y + 0.045 * k, y - 0.045 * k],
      [z + l * 0.25, 0.052 * k, y + 0.03 * k, y - 0.04 * k],
      [z + l * 0.55, 0.066 * k, y + 0.002, y - 0.036 * k],
      [z + l * 0.82, 0.07 * k, y - 0.006, y - 0.034 * k],
      [z + l * 0.97, 0.042 * k, y - 0.012, y - 0.032 * k]
    ],
    (s, q) => mixc(mixc(C, D, (1 - sm(0.05, 0.3, Math.abs(s + 0.35))) * 0.75), D, sm(3.6, 4, q) * 0.55),
    n,
    MT.HORN
  );
  for (const s of [-1, 1])
    b.add(new THREE.SphereGeometry(0.008 * k, 4, 3), '#3a2412', [s * 0.03 * k, y + 0.022 * k, z + l * 0.34]);
};
// a duckling is not a small duck: most of it is head, on a round body of down with stubs for wings
export function duckling(b, part) {
  const Y = '#f0cb52',
    O = hue('#c98f2e'),
    W = hue('#fbeeb4'),
    down = (p, n, c) => {
      blend(c, W, sm(-0.1, -0.9, n.y) * 0.6);
      blend(c, O, sm(0.45, 1, n.y) * 0.42 + sm(0.5, 1.2, fleck(p[0] * 9, p[1] * 9, p[2] * 9)) * 0.2);
    },
    tuft = (a, c, w, up) => quill(b, a, c, w, up, b.R() < 0.5 ? '#f3d266' : '#e0b23e', { nv: 3, arch: 0.16 });
  sculpt(
    b,
    [
      body(
        [
          [-0.5, 0.04, 0.27, 0.19],
          [-0.34, 0.17, 0.3, 0.02],
          [-0.06, 0.27, 0.34, -0.12],
          [0.2, 0.26, 0.35, -0.12],
          [0.38, 0.14, 0.31, 0.0],
          [0.45, 0.05, 0.22, 0.1]
        ],
        Y,
        0.1
      )
    ],
    0.046,
    { box: [-0.4, -0.24, -0.6, 0.4, 0.48, 0.58], paint: down, mt: MT.CLOTH, grain: 1.3 }
  );
  for (let i = 0; i < 5; i++)
    tuft([(i - 2) * 0.03, 0.22, -0.4], [(i - 2) * 0.055, 0.34 - Math.abs(i - 2) * 0.02, -0.56], 0.07, [0, 1, 0.3]);
  for (let i = 0; i < 14; i++) {
    const a = i * 2.4,
      z = -0.3 + (i / 14) * 0.5,
      x = Math.sin(a) * 0.17;
    tuft([x, 0.325 - x * x * 2.2, z], [x * 1.25, 0.36 - x * x * 2.4, z - 0.12], 0.06, [x * 2, 1, 0]);
  }
  for (const s of [-1, 1])
    part(5, () => {
      sculpt(b, [ell([s * 0.262, 0.2, 0.03], [0.04, 0.085, 0.145], Y, 0.04, { rot: [0.25, 0, 0] })], 0.04, {
        box: [Math.min(s * 0.17, s * 0.36), 0.06, -0.18, Math.max(s * 0.17, s * 0.36), 0.35, 0.24],
        paint: down,
        mt: MT.CLOTH,
        grain: 1.3
      });
      for (let i = 0; i < 4; i++)
        tuft([s * 0.285, 0.24 - i * 0.035, -0.02], [s * 0.29, 0.25 - i * 0.045, -0.21 + i * 0.015], 0.06, [s, 0.2, 0]);
    });
  part(1, () => {
    sculpt(
      b,
      [
        cap([0, 0.26, 0.3], [0, 0.42, 0.36], 0.15, 0.13, Y, 0.1),
        ell([0, 0.585, 0.4], [0.19, 0.178, 0.19], Y, 0.08),
        both([ell([0.1, 0.53, 0.47], [0.09, 0.08, 0.09], '#f6d974', 0.06)])
      ],
      0.038,
      {
        box: [-0.26, 0.06, 0.08, 0.26, 0.82, 0.68],
        paint: (p, n, c) => {
          down(p, n, c);
          // a darker cap, and a stripe through the eye
          blend(c, O, sm(0.66, 0.76, p[1]) * 0.5);
          blend(
            c,
            O,
            (1 - sm(0.012, 0.045, Math.abs(p[1] - 0.605))) * sm(0.52, 0.42, p[2]) * sm(0.1, 0.16, Math.abs(p[0])) * 0.7
          );
        },
        mt: MT.CLOTH,
        grain: 1.3
      }
    );
    for (let i = 0; i < 6; i++) {
      const a = (i - 2.5) * 0.35;
      tuft([Math.sin(a) * 0.05, 0.745, 0.38], [Math.sin(a) * 0.12, 0.83 - Math.abs(a) * 0.03, 0.27], 0.04, [0, 0.5, 1]);
    }
    bill(b, 0.55, 0.57, 0.17, '#e8923a');
    for (const s of [-1, 1]) eye(b, [s * 0.155, 0.61, 0.502], 0.034, [s, 0.12, 0.6], '#2a1a10', 0, small);
  });
}

// ---- the frog. 1 = the skin under its chin, 4 = hind legs
export function frog(b, part) {
  const G = '#5d9133',
    Y = hue('#ece6b4'),
    D = hue('#2c4f1c'),
    L = hue('#9ccb4c'),
    spots = (p, n, c) => {
      const f = fleck(p[0] * 5, p[1] * 5 + 1, p[2] * 5);
      blend(c, L, sm(0.2, 1, n.y) * 0.5);
      blend(c, D, sm(0.72, 1.0, f) * 0.9 * sm(-0.1, 0.3, n.y));
      blend(c, Y, sm(0.0, -0.7, n.y));
    },
    R = Math.abs;
  sculpt(
    b,
    [
      body(
        [
          [-0.34, 0.05, 0.17, 0.1],
          [-0.22, 0.15, 0.29, 0.06],
          [0, 0.215, 0.37, 0.05],
          [0.18, 0.222, 0.35, 0.08],
          [0.32, 0.16, 0.285, 0.13],
          [0.4, 0.055, 0.235, 0.17]
        ],
        G,
        0.05
      ),
      both([
        ell([0.127, 0.365, 0.175], [0.07, 0.07, 0.08], G, 0.05),
        // the fold that runs from the eye down the back
        cap([0.135, 0.345, 0.08], [0.09, 0.27, -0.22], 0.022, 0.014, '#8fbf45', 0.03)
      ])
    ],
    0.029,
    {
      box: [-0.3, -0.02, -0.42, 0.3, 0.5, 0.48],
      paint: (p, n, c) => {
        spots(p, n, c);
        if (R(p[0]) < 0.02 && n.y > 0.4 && p[2] < 0.25) blend(c, L, 0.7);
        // the long line of the mouth, pale below it
        const m = 0.198 + sm(0.1, 0.24, R(p[0])) * 0.025;
        if (p[2] > 0.1) {
          blend(c, Y, sm(m + 0.004, m - 0.02, p[1]) * 0.85);
          blend(c, D, (1 - sm(0.006, 0.02, R(p[1] - m))) * 0.95);
        }
        // the round ear drum
        if (p[2] < 0.14) {
          const q = Math.hypot(p[1] - 0.265, p[2] - 0.07);
          if (R(p[0]) > 0.17) blend(c, D, (1 - sm(0.006, 0.02, R(q - 0.036))) * 0.8);
        }
      },
      mt: MT.WET
    }
  );
  for (const s of [-1, 1]) b.add(new THREE.SphereGeometry(0.009, 4, 3), '#1d2c12', [s * 0.035, 0.243, 0.385]);
  part(1, () =>
    sculpt(b, [ell([0, 0.155, 0.2], [0.16, 0.092, 0.14], '#ece6b4', 0.03)], 0.042, {
      box: [-0.22, 0.02, 0.0, 0.22, 0.3, 0.4],
      mt: MT.WET
    })
  );
  const leg = (P, W, o) =>
      limb(
        b,
        P,
        W,
        (t, a, up) => {
          const c = hue(G),
            q = Math.sin(t * (o.bars || 0) * TAU);
          blend(c, L, sm(0.2, 1, up) * 0.45);
          blend(c, D, sm(0.45, 0.8, q) * sm(-0.1, 0.4, up) * 0.85);
          blend(c, Y, sm(-0.3, -0.9, up) * 0.9);
          return c;
        },
        { mt: MT.WET, n: few(9, 7), ...o }
      ),
    // long toes with round pads, and skin between them
    foot = (at, tips, w, pad) => {
      tips.forEach((t, i) => {
        limb(
          b,
          [at, [mix(at[0], t[0], 0.55), at[1] + 0.012, mix(at[2], t[2], 0.55)], t],
          [w, w * 0.72, w * 0.62],
          i % 2 ? '#6ba03a' : '#5d9133',
          { n: 5, m: 3, mt: MT.WET }
        );
        mark(b, MT.WET, () =>
          b.add(new THREE.SphereGeometry(pad, 6, 4), '#a9cf63', t, [0, 0, 0], [1, 0.55, 1], 0, 0, 0.02)
        );
        const q = tips[i + 1];
        if (q)
          web(
            b,
            (u, v) => {
              const e = mix(0.12, 0.72 - 0.26 * Math.sin(u * Math.PI), v),
                T = [mix(t[0], q[0], u), 0.012, mix(t[2], q[2], u)];
              return [mix(at[0], T[0], e), mix(at[1], T[1], e), mix(at[2], T[2], e)];
            },
            3,
            2,
            '#86b04a',
            { mt: MT.WET, back: 1 }
          );
      });
    };
  for (const s of [-1, 1]) {
    eye(b, [s * 0.15, 0.39, 0.208], 0.054, [s, 0.25, 0.5], '#e9b83a', 0, { pupil: 0.62 });
    part(
      4,
      () => {
        leg(
          [
            [s * 0.1, 0.17, -0.2],
            [s * 0.18, 0.18, -0.13],
            [s * 0.265, 0.19, -0.02],
            [s * 0.315, 0.165, 0.055]
          ],
          [0.06, 0.1, 0.078, 0.046],
          { m: 7, bars: 2.6 }
        );
        leg(
          [
            [s * 0.315, 0.175, 0.055],
            [s * 0.318, 0.125, -0.05],
            [s * 0.29, 0.07, -0.16],
            [s * 0.27, 0.042, -0.215]
          ],
          [0.046, 0.058, 0.038, 0.027],
          { m: 7, bars: 2.6 }
        );
        leg(
          [
            [s * 0.268, 0.045, -0.215],
            [s * 0.31, 0.032, -0.11],
            [s * 0.36, 0.024, 0]
          ],
          [0.027, 0.026, 0.022],
          { m: 4, n: 6 }
        );
        foot(
          [s * 0.355, 0.022, -0.01],
          [
            [s * 0.305, 0.014, 0.12],
            [s * 0.37, 0.014, 0.17],
            [s * 0.435, 0.014, 0.145],
            [s * 0.475, 0.014, 0.075]
          ],
          0.014,
          0.02
        );
      },
      1
    );
    leg(
      [
        [s * 0.13, 0.18, 0.17],
        [s * 0.215, 0.145, 0.2],
        [s * 0.25, 0.09, 0.245],
        [s * 0.222, 0.026, 0.305]
      ],
      [0.05, 0.043, 0.034, 0.024],
      { m: 7, bars: 1.6, n: few(8, 6) }
    );
    foot(
      [s * 0.222, 0.024, 0.3],
      [
        [s * 0.17, 0.013, 0.37],
        [s * 0.222, 0.013, 0.4],
        [s * 0.275, 0.013, 0.375]
      ],
      0.013,
      0.017
    );
  }
}

// ---- fish: small scales, a gill plate, and fins with rays
export function fish(b) {
  const A = hue('#245c78'),
    B = hue('#7fb0b4'),
    W = hue('#eef0dd'),
    D = hue('#16313f'),
    O = hue('#e08a3e'),
    O2 = hue('#a8481f');
  loft(
    b,
    [
      [-0.55, 0.022, 0.066, -0.056],
      [-0.44, 0.036, 0.075, -0.066],
      [-0.28, 0.082, 0.15, -0.13],
      [-0.08, 0.125, 0.212, -0.188],
      [0.12, 0.135, 0.218, -0.2],
      [0.28, 0.12, 0.175, -0.162],
      [0.4, 0.088, 0.115, -0.108],
      [0.48, 0.055, 0.062, -0.066],
      [0.53, 0.026, 0.018, -0.034]
    ],
    (s, k) => {
      const c = mixc(B, A, sm(0.05, 0.75, s));
      blend(c, D, sm(0.75, 1, s) * 0.6);
      blend(c, W, sm(0.0, -0.6, s));
      blend(c, O, (1 - sm(0.05, 0.2, Math.abs(s - 0.06))) * sm(5.2, 4.4, k) * 0.55);
      const g = k - 5.2 + s * s * 0.55; // the edge of the gill plate
      blend(c, D, (1 - sm(0.06, 0.26, Math.abs(g))) * 0.75);
      if (g > 0.1) blend(c, B, 0.35);
      if (k > 6.9) blend(c, D, (1 - sm(0.05, 0.3, Math.abs(s + 0.25))) * 0.8);
      return c;
    },
    few(14, 11),
    MT.SCALE,
    { grain: 2.6, once: weak }
  );
  const rays = (u, v) => mixc(mixc(O2, O, 0.45 + 0.55 * v), W, 0.3 * (Math.round(u * 20) % 2) + 0.3 * sm(0.6, 1, v)),
    fin = (f, nu, nv, o) => web(b, f, nu, nv, rays, { mt: MT.WET, ...o });
  for (const y of [1, -1])
    fin(
      (u, v) => {
        const l = 0.3 * (0.52 + 0.48 * Math.pow(u, 1.5));
        return [
          0,
          y * mix(0.01 + u * 0.05, 0.02 + u * 0.27, v),
          -0.52 - l * v - (v === 1 && Math.round(u * 5) % 2 ? 0.02 : 0)
        ];
      },
      5,
      2
    );
  // along the back: a row of spines with the skin sagging between them
  fin(
    (u, v) => [
      0,
      0.205 - u * u * 0.08 + v * (0.17 - u * 0.1) * (0.55 + 0.45 * sm(0, 0.3, u)) * (Math.round(u * 8) % 2 ? 0.84 : 1),
      0.16 - u * 0.44 - v * 0.11
    ],
    8,
    2
  );
  fin((u, v) => [0, -0.15 + u * 0.05 - v * (0.13 - u * 0.06), -0.16 - u * 0.17 - v * 0.09], 4, 2);
  for (const s of [-1, 1]) {
    fin(
      (u, v) => [
        s * (0.125 + v * 0.11),
        -0.035 - u * 0.05 - v * (0.03 + u * 0.08),
        0.2 - u * 0.03 - v * (0.1 + 0.11 * u)
      ],
      4,
      2,
      { back: s > 0 }
    );
    fin((u, v) => [s * (0.05 + v * 0.05), -0.175 - v * 0.08, 0.04 - u * 0.07 - v * 0.09], 3, 1, { back: s > 0 });
    eye(b, [s * 0.07, 0.04, 0.4], 0.034, [s, 0.1, 0.2], '#e5c65e', 0, small);
  }
}

// ---- the heron. 5 = wings, 7 = neck and head, 8 = legs
export function heron(b, part) {
  const G = '#84a0ba',
    G2 = '#4b617a',
    W = '#edeae0',
    LG = '#bf9148',
    INK = hue('#26303a'),
    WH = hue(W),
    D = hue(G2);
  sculpt(
    b,
    [
      body(
        [
          [-0.76, 0.035, 1.66, 1.58],
          [-0.42, 0.17, 1.79, 1.52],
          [0, 0.235, 1.91, 1.45],
          [0.28, 0.175, 1.92, 1.52],
          [0.44, 0.1, 1.94, 1.66]
        ],
        G,
        0.08
      )
    ],
    0.06,
    {
      box: [-0.36, 1.3, -0.9, 0.36, 2.06, 0.62],
      paint: (p, n, c) => {
        blend(c, D, sm(0.3, 1.1, fleck(p[0] * 5, p[1] * 7, p[2] * 4)) * 0.3);
        blend(c, WH, sm(0.05, -0.8, n.y) * 0.75);
        blend(c, WH, sm(0.2, 0.42, p[2]) * sm(0.35, -0.2, n.y) * 0.8);
      },
      mt: MT.FEATHER,
      grain: 3
    }
  );
  for (let i = 0; i < 7; i++)
    quill(
      b,
      [(i - 3) * 0.024, 1.68, -0.5],
      [(i - 3) * 0.055, 1.54, -1.04 + Math.abs(i - 3) * 0.045],
      0.12,
      [0, 1, 0],
      i % 2 ? G2 : '#6c849d',
      { nv: 3 }
    );
  coat(
    b,
    [
      [-0.76, 0.035, 1.66, 1.58],
      [-0.42, 0.17, 1.79, 1.52],
      [0, 0.235, 1.91, 1.45],
      [0.28, 0.175, 1.92, 1.52],
      [0.44, 0.1, 1.94, 1.66]
    ],
    {
      from: 0.24,
      to: 0.94,
      rows: 8,
      n: few(18, 12),
      a0: -0.6,
      a1: TAU - 0.7,
      len: 0.14,
      w: 0.095,
      col: (t, a, r) =>
        Math.sin(a) < -0.15 ? (r < 0.5 ? '#e4e6e3' : '#cfd6da') : ['#84a0ba', '#7390ac', '#97b0c6'][(r * 3) | 0]
    }
  );
  // long loose plumes over the back, and a short beard of them where the neck begins
  for (let i = 0; i < 8; i++) {
    const s = i % 2 ? 1 : -1,
      x = 0.02 + (i >> 1) * 0.036;
    quill(
      b,
      [s * x, 1.93 - x * 0.5, 0.16],
      [s * x * 1.5, 1.77 - x * 0.6, -0.5 - (i % 3) * 0.09],
      0.05,
      [0, 1, 0],
      '#c3d0da',
      {
        nv: 3
      }
    );
  }
  for (let i = 0; i < 7; i++)
    quill(
      b,
      [(i - 3) * 0.024, 1.78 - (i % 2) * 0.03, 0.43],
      [(i - 3) * 0.03, 1.53 - (i % 3) * 0.035, 0.4],
      0.045,
      [0, 0, 1],
      W,
      { nv: 3 }
    );
  for (const s of [-1, 1]) {
    part(8, () => {
      const skin = hue(LG),
        dark = hue('#8a6330');
      limb(
        b,
        [
          [s * 0.1, 1.6, -0.05],
          [s * 0.115, 1.42, -0.06],
          [s * 0.125, 1.22, -0.05],
          [s * 0.128, 1.12, -0.045]
        ],
        [0.085, 0.07, 0.036, 0.024],
        (t, a) => mixc(hue(G), WH, 0.35 + 0.25 * Math.sin(a * 3)),
        { n: 8, m: 5, mt: MT.FEATHER, grain: 2 }
      );
      limb(
        b,
        [
          [s * 0.128, 1.18, -0.047],
          [s * 0.13, 0.86, -0.024],
          [s * 0.13, 0.78, -0.02],
          [s * 0.13, 0.7, -0.024],
          [s * 0.13, 0.36, -0.045],
          [s * 0.13, 0.03, -0.06]
        ],
        [0.024, 0.024, 0.037, 0.023, 0.019, 0.022],
        t => mixc(skin, dark, 0.35 * (Math.round(t * 30) % 2) * sm(0.3, 0.7, t)),
        { n: 7, m: 15, mt: MT.SCALE, grain: 3 }
      );
      for (const [x, z] of [
        [-0.09, 0.13],
        [0, 0.17],
        [0.09, 0.13],
        [0.01, -0.2]
      ])
        limb(
          b,
          [
            [s * 0.13, 0.03, -0.06],
            [s * 0.13 + x * 0.55, 0.026, -0.06 + (z + 0.06) * 0.55],
            [s * 0.13 + x, 0.008, z]
          ],
          [0.018, 0.013, 0.004],
          LG,
          { n: 5, m: 4, mt: MT.SCALE, grain: 3 }
        );
    });
    // long flight feathers under two rows of short ones
    part(5, () => {
      const E = t => [s * (0.12 + t * 1.55), 1.755, 0.28 - t * t * 0.3 + Math.sin(t * 3) * 0.05];
      for (let i = 0; i < 17; i++) {
        const t = i / 16,
          e = E(t),
          l = 0.62 + 0.22 * Math.sin(t * 2.4) - t * 0.12,
          a = t * t * 1.15;
        quill(
          b,
          [e[0], 1.735, e[2] - 0.05],
          [e[0] + s * Math.sin(a) * l, 1.7, e[2] - Math.cos(a) * l],
          0.17,
          [0, 1, 0],
          i % 2 ? '#3e5269' : G2
        );
      }
      for (const [n, l, y, c] of [
        [12, 0.4, 1.755, G],
        [10, 0.24, 1.775, '#a9bccb']
      ])
        for (let i = 0; i < n; i++) {
          const t = (i / (n - 1)) * 0.93,
            e = E(t),
            a = t * t * 1.0;
          quill(b, [e[0], y, e[2]], [e[0] + s * Math.sin(a) * l, y - 0.01, e[2] - Math.cos(a) * l], 0.19, [0, 1, 0], c);
        }
      limb(
        b,
        Array.from({ length: 6 }, (_, i) => E(i / 5)),
        [0.05, 0.045, 0.036, 0.028, 0.02, 0.008],
        G,
        { n: 6, m: 9, mt: MT.FEATHER, grain: 2 }
      );
    });
  }
  part(7, () => {
    limb(
      b,
      [
        [0, 1.72, 0.24],
        [0, 1.84, 0.41],
        [0, 2.0, 0.5],
        [0, 2.2, 0.475],
        [0, 2.4, 0.375],
        [0, 2.56, 0.335],
        [0, 2.68, 0.38],
        [0, 2.72, 0.46]
      ],
      [0.15, 0.105, 0.078, 0.066, 0.06, 0.057, 0.062, 0.05],
      (t, a) => mixc(WH, hue('#c9cfd2'), 0.3 + 0.3 * Math.sin(a * 2)),
      { n: few(10, 8), m: 18, mt: MT.FEATHER, grain: 2.6 }
    );
    // two broken dark lines down the front of the neck
    for (let i = 0; i < 9; i++) {
      const t = 0.24 + i * 0.065,
        s = i % 2 ? 1 : -1,
        K = [
          [1.84, 0.41, 0.105],
          [2.0, 0.5, 0.078],
          [2.2, 0.475, 0.066],
          [2.4, 0.375, 0.06],
          [2.56, 0.335, 0.057]
        ],
        q = along(K, t),
        e = along(K, Math.max(0, t - 0.075));
      quill(
        b,
        [s * 0.022, q[0], q[1] + q[2] * 0.99],
        [s * 0.02, e[0], e[1] + e[2] * 1.02],
        0.03,
        [0, 0, 1],
        '#26303a',
        { nv: 3, arch: 0.03 }
      );
    }
    sculpt(
      b,
      [ell([0, 2.715, 0.475], [0.068, 0.07, 0.13], W, 0.05), ell([0, 2.695, 0.56], [0.045, 0.046, 0.08], W, 0.04)],
      0.027,
      {
        box: [-0.12, 2.6, 0.3, 0.12, 2.82, 0.7],
        paint: (p, n, c) => {
          const x = Math.abs(p[0]);
          blend(c, INK, sm(0.016, 0.03, x) * sm(2.735, 2.75, p[1]) * sm(0.62, 0.58, p[2]) * 0.92); // the dark stripe over each eye
          blend(c, hue('#d9b45a'), sm(0.55, 0.6, p[2]) * sm(0.022, 0.036, x) * 0.7);
        },
        mt: MT.FEATHER,
        grain: 4
      }
    );
    const up = hue('#e2a23a'),
      lo = hue('#c47b26');
    loft(
      b,
      [
        [0.58, 0.036, 2.735, 2.665],
        [0.74, 0.024, 2.71, 2.652],
        [0.94, 0.013, 2.672, 2.637],
        [1.1, 0.004, 2.632, 2.624]
      ],
      s => mixc(mixc(lo, up, sm(-0.1, 0.1, s)), hue('#5b3714'), (1 - sm(0.05, 0.25, Math.abs(s))) * 0.8),
      8,
      MT.HORN
    );
    for (const s of [-1, 1]) {
      limb(
        b,
        [
          [s * 0.03, 2.765, 0.42],
          [s * 0.045, 2.75, 0.25],
          [s * 0.055, 2.68, 0.06],
          [s * 0.06, 2.62, -0.06]
        ],
        [0.014, 0.011, 0.007, 0.001],
        '#26303a',
        { n: 4, m: 6, mt: MT.FEATHER }
      );
      eye(b, [s * 0.05, 2.724, 0.55], 0.021, [s, 0.1, 0.4], '#f0c83e', 0, small);
    }
  });
}

// ---- the bat. 5 = wings
export function bat(b, part) {
  const F = '#43323f',
    L = hue('#8a6b70'),
    K = hue('#2a1d28');
  sculpt(
    b,
    [
      ell([0, 0, -0.03], [0.08, 0.082, 0.175], F, 0.05),
      ell([0, 0.02, 0.09], [0.098, 0.092, 0.09], '#6d5258', 0.05), // the ruff
      ell([0, 0.048, 0.18], [0.073, 0.07, 0.08], '#553f49', 0.04),
      ell([0, 0.026, 0.255], [0.036, 0.029, 0.04], '#7a5a5c', 0.03),
      both([cap([0.042, 0.085, 0.17], [0.088, 0.215, 0.145], 0.042, 0.009, '#6a4f58', 0.02)]),
      both([{ ...ell([0.068, 0.15, 0.187], [0.022, 0.055, 0.026], '#c98b8c', 0.014, { rot: [0, 0, -0.33] }), cut: 1 }])
    ],
    0.024,
    {
      box: [-0.16, -0.14, -0.28, 0.16, 0.26, 0.34],
      paint: (p, n, c) => {
        blend(c, L, sm(0.1, 1.2, fleck(p[0] * 26, p[1] * 26, p[2] * 26)) * 0.35);
        if (p[2] < 0.1) blend(c, hue('#9c7c78'), sm(0, -0.8, n.y) * 0.5);
        if (p[2] > 0.2) blend(c, K, (1 - sm(0.003, 0.012, Math.abs(p[1] - 0.013))) * 0.9);
      },
      mt: MT.CLOTH,
      grain: 2.6
    }
  );
  mark(b, MT.WET, () =>
    b.add(new THREE.SphereGeometry(0.017, 7, 5), '#2b1a20', [0, 0.04, 0.291], [0, 0, 0], [1.25, 0.8, 0.8], 0, 0, 0.02)
  );
  for (const s of [-1, 1]) {
    eye(b, [s * 0.037, 0.066, 0.238], 0.0155, [s * 0.5, 0.15, 1], '#e0a040', 0, { fine: 0, pupil: 0.95 });
    mark(b, MT.HORN, () =>
      b.add(new THREE.ConeGeometry(0.005, 0.02, 4), '#f3ead2', [s * 0.014, 0.001, 0.275], [Math.PI, 0, 0])
    );
    // feet tucked under the tail
    limb(
      b,
      [
        [s * 0.04, -0.05, -0.15],
        [s * 0.05, -0.07, -0.21],
        [s * 0.045, -0.055, -0.26]
      ],
      [0.014, 0.01, 0.004],
      '#6a4f58',
      { n: 4, m: 3, mt: MT.CLOTH }
    );
  }
  // skin stretched between long finger bones, hollowed at the edge, with fine veins and a darker rim
  const S1 = hue('#6e4659'),
    S2 = hue('#93606b'),
    BONE = '#4a3644';
  for (const s of [-1, 1])
    part(5, () => {
      const W = [s * 0.36, 0.035, 0.21],
        root = [s * 0.06, 0.02, 0.1],
        T = [
          [0.86, 0.02],
          [0.7, -0.24],
          [0.43, -0.32],
          [0.07, -0.2]
        ].map(p => [p[0] * s, 0, p[1]]),
        fan = (O, p, q, dip) =>
          web(
            b,
            (u, v) => {
              const k = Math.sin(u * Math.PI),
                e = [0, 1, 2].map(i => mix(mix(p[i], q[i], u), O[i], k * dip));
              return [0, 1, 2].map(i => mix(O[i], e[i], v) + (i === 1 ? 0.03 * k * Math.sin(v * 2.6) : 0));
            },
            few(6, 5),
            3,
            (u, v) => mixc(mixc(S2, S1, v * 0.6), K, (Math.round(u * 6) % 2) * 0.16 + sm(0.6, 1, v) * 0.35),
            { mt: MT.WET, back: s > 0 }
          ),
        bone = (P, R) => limb(b, P, R, BONE, { n: 4, m: 4, mt: MT.PLAIN });
      ink(b, 0, () => {
        fan(W, T[0], T[1], 0.2);
        fan(W, T[1], T[2], 0.22);
        fan(W, T[2], T[3], 0.2);
        fan(root, W, T[3], 0);
        bone([root, [s * 0.2, 0.05, 0.17], W], [0.022, 0.015, 0.014]);
        for (const f of T.slice(0, 3))
          bone([W, W.map((v, i) => mix(v, f[i], 0.5) + (i === 1 ? 0.014 : 0)), f], [0.012, 0.009, 0.003]);
        limb(b, [W, [W[0] + s * 0.01, 0.05, 0.25], [W[0] - s * 0.012, 0.05, 0.285]], [0.01, 0.008, 0.002], '#d8c7ae', {
          n: 4,
          m: 3,
          mt: MT.HORN
        });
      });
    });
}

// ---- the dragonfly. 5 = its four wings
export function dragonfly(b, part) {
  const T1 = hue('#2fa9a4'),
    T2 = hue('#136070'),
    D = hue('#0e2a33'),
    Y = hue('#c9d86a');
  // one long body: a narrow waist, a round chest, rings along the tail
  ink(b, 0.1, () =>
    loft(
      b,
      [
        [-0.52, 0.012, 0.03, 0.008],
        [-0.47, 0.022, 0.04, 0.0],
        [-0.38, 0.018, 0.036, 0.0],
        [-0.27, 0.0165, 0.034, 0.0],
        [-0.16, 0.0175, 0.034, -0.003],
        [-0.06, 0.024, 0.038, -0.014],
        [-0.01, 0.03, 0.05, -0.028],
        [0.06, 0.06, 0.08, -0.05],
        [0.12, 0.052, 0.07, -0.045],
        [0.16, 0.022, 0.04, -0.012]
      ],
      (s, k) => {
        const c = mixc(T1, T2, sm(0.3, -0.6, s));
        if (k < 6) {
          const q = (k * 1) % 1;
          blend(c, D, q < 0.01 && k > 0.5 ? 0.8 : 0.05);
        } else {
          blend(c, D, (1 - sm(0.1, 0.35, Math.abs(s - 0.1))) * 0.7);
          blend(c, Y, (1 - sm(0.08, 0.3, Math.abs(s + 0.35))) * 0.75);
        }
        return c;
      },
      few(9, 7),
      MT.WET,
      { grain: 3, once: weak }
    )
  );
  ink(b, 0, () => {
    for (const s of [-1, 1]) {
      // eyes that nearly meet on top, with a light spot each
      mark(b, MT.GLASS, () => {
        b.add(
          new THREE.SphereGeometry(0.038, few(9, 7), few(7, 5)),
          '#e2604a',
          [s * 0.027, 0.033, 0.19],
          [0, 0, 0],
          [0.95, 1.05, 1],
          0,
          0.15,
          0.04
        );
        b.add(
          new THREE.SphereGeometry(0.008, 5, 4),
          '#ffe9d8',
          [s * 0.041, 0.058, 0.212],
          [0, 0, 0],
          [1, 1, 1],
          0,
          0.4,
          0
        );
      });
      limb(
        b,
        [
          [s * 0.012, 0.018, -0.515],
          [s * 0.016, 0.016, -0.56]
        ],
        [0.006, 0.002],
        '#0e2a33',
        { n: 3, m: 1 }
      );
      // six legs, held like a basket
      for (const [z, l] of [
        [0.11, 0.06],
        [0.07, 0.035],
        [0.03, 0]
      ])
        limb(
          b,
          [
            [s * 0.028, -0.035, z],
            [s * 0.062, -0.062, z + l * 0.6],
            [s * 0.034, -0.11, z + l + 0.01]
          ],
          [0.007, 0.006, 0.002],
          '#16343c',
          { n: 3, m: 2 }
        );
    }
    mark(b, MT.WET, () =>
      b.add(new THREE.SphereGeometry(0.026, 7, 5), '#bcd06a', [0, 0.008, 0.213], [0, 0, 0], [1, 0.9, 0.7], 0, 0, 0.03)
    );
  });
  // clear wings like leaded glass: small panes between dark veins, a dark edge in front and a spot near the tip
  const P1 = hue('#86c4c8'),
    P2 = hue('#5aa5b8'),
    P3 = hue('#a9d8cf'),
    VN = hue('#24505a');
  for (const s of [-1, 1])
    for (const [z, w, back] of [
      [0.1, 0.085, 0],
      [0.0, 0.105, 1]
    ])
      part(5, () =>
        ink(b, 0, () => {
          const lead = v => z + (back ? 0.02 - v * v * 0.1 : 0.03 + Math.sin(v * 2) * 0.045),
            wide = v =>
              w *
              Math.pow(Math.sin(Math.min(1, 0.1 + v * 0.93) * Math.PI), back ? 0.5 : 0.62) *
              (back ? 1.3 - v * 0.55 : 0.75 + v * 0.45),
            at = (u, v, y = 0) => [
              s * (0.04 + v * 0.46),
              0.04 + y + 0.008 * Math.sin(u * 9) * (1 - v),
              lead(v) - wide(v) * u
            ];
          const nu = 3,
            nv = few(8, 6);
          for (let j = 0; j < nv; j++)
            for (let i = 0; i < nu; i++) {
              const q = (i * 5 + j * 3 + back) % 4,
                c = i === 0 && j === nv - 2 ? VN : q === 0 ? P2 : q === 2 ? P3 : P1;
              web(
                b,
                (u, v) => at((i + u) / nu, (j + v) / nv),
                1,
                1,
                () => c,
                { mt: MT.GLASS, glow: 0.02, back: s > 0 }
              );
            }
          // the veins: thin strips just over and under the panes
          const vein = (f, n, t) =>
            web(
              b,
              (u, v) => {
                const p = f(v);
                return [p[0], p[1] + 0.0025, p[2] + (u - 0.5) * t];
              },
              1,
              n,
              () => VN,
              { mt: MT.WET, back: s > 0 }
            );
          vein(v => at(0, v), 6, 0.011);
          vein(v => at(0.36, v * 0.92), 4, 0.005);
          vein(v => at(0.7, 0.05 + v * 0.8), 4, 0.004);
        })
      );
}
// ---- the moth: a thick coat, combed feelers, and four wings with eyes painted on them. 5 = wings
export function moth(b, part) {
  const C = hue('#d3b47e'),
    T = hue('#b98a55'),
    K = hue('#5b3a26'),
    W = hue('#ead7ab');
  loft(
    b,
    [
      [-0.115, 0.008, 0.032, 0.014],
      [-0.085, 0.022, 0.044, 0.003],
      [-0.04, 0.03, 0.054, -0.006],
      [0.0, 0.027, 0.056, -0.006],
      [0.04, 0.041, 0.072, -0.012],
      [0.075, 0.034, 0.064, -0.006],
      [0.095, 0.02, 0.05, 0.008]
    ],
    (s, k) => mixc(k < 3 ? mixc(C, T, k % 1 ? 0.75 : 0.1) : mixc(W, C, 0.3), W, sm(0.1, -0.8, s) * 0.4),
    few(10, 8),
    MT.CLOTH,
    { grain: 2 }
  );
  ink(b, 0, () => {
    // a collar of long hair
    for (let i = 0; i < few(9, 6); i++) {
      const a = (i / (few(9, 6) - 1)) * Math.PI;
      quill(
        b,
        [Math.cos(a) * 0.026, 0.03 + Math.sin(a) * 0.026, 0.085],
        [Math.cos(a) * 0.05, 0.03 + Math.sin(a) * 0.052, 0.035],
        0.024,
        [Math.cos(a), Math.sin(a), 0.2],
        i % 2 ? '#fbf1d6' : '#d9b985',
        { nv: 2 }
      );
    }
    b.add(new THREE.SphereGeometry(0.023, 8, 6), '#a87b48', [0, 0.034, 0.105], [0, 0, 0], [1.1, 1, 0.9], 0, 0, 0.04);
    for (const s of [-1, 1]) {
      mark(b, MT.GLASS, () => {
        b.add(
          new THREE.SphereGeometry(0.0112, 8, 6),
          '#1a1210',
          [s * 0.0195, 0.036, 0.115],
          [0, 0, 0],
          [1, 1, 1],
          0,
          0,
          0
        );
        b.add(
          new THREE.SphereGeometry(0.003, 4, 3),
          '#fff4da',
          [s * 0.0265, 0.0415, 0.119],
          [0, 0, 0],
          [1, 1, 1],
          0,
          0.5,
          0
        );
      });
      // feelers like two small combs
      const F = t => [s * (0.01 + t * 0.075), 0.052 + Math.sin(t * 2.2) * 0.032, 0.115 + t * 0.06];
      limb(b, [F(0), F(0.33), F(0.66), F(1)], [0.003, 0.0026, 0.002, 0.001], '#8a6238', { n: 3, m: 4 });
      for (let i = 1; i < 7; i++)
        for (const q of [-1, 1]) {
          const t = i / 7,
            p = F(t),
            l = 0.024 * Math.sin(t * 2.9) + 0.004,
            e = [p[0] + s * l * 0.6, p[1] + 0.004, p[2] + q * l],
            n = F(t + 0.06);
          raw(b, [...p, ...e, ...n], '#a87c48', { vary: 0 });
        }
      for (const z of [0.07, 0.04, 0.01])
        limb(
          b,
          [
            [s * 0.02, 0.0, z],
            [s * 0.045, -0.014, z + 0.012],
            [s * 0.04, -0.04, z + 0.02]
          ],
          [0.005, 0.004, 0.0015],
          '#8a6238',
          { n: 3, m: 2 }
        );
    }
  });
  const sheetOf = (s, f, spot, r, nu, nv) =>
    part(5, () =>
      ink(b, 0, () =>
        web(
          b,
          (u, v) => {
            const p = f(u, v);
            return [s * p[0], 0.04 + 0.012 * Math.sin(u * 3) * v + (p[1] || 0), p[2]];
          },
          nu,
          nv,
          (u, v) => {
            const p = f(u, v),
              c = mixc(C, W, 0.5 * Math.sin(u * 3)),
              d = Math.hypot(p[0] - spot[0], p[2] - spot[1]) / r;
            blend(c, T, (1 - sm(0.05, 0.14, Math.abs(v - 0.4 - 0.06 * Math.sin(u * 9)))) * 0.8);
            blend(c, K, (1 - sm(0.0, 0.1, Math.abs(v - 0.86))) * 0.75);
            blend(c, T, sm(0.12, 0, u) * 0.7);
            if (d < 1.3) {
              blend(c, K, sm(1.3, 1.0, d));
              blend(c, hue('#e8a33a'), sm(0.95, 0.7, d));
              blend(c, hue('#2b4f63'), sm(0.5, 0.25, d));
            }
            return c;
          },
          { mt: MT.CLOTH, grain: 1.5, glow: 0.06, back: s > 0 }
        )
      )
    );
  const nu = few(8, 6),
    nv = few(9, 6);
  for (const s of [-1, 1]) {
    sheetOf(
      s,
      (u, v) => {
        const e = v === 1 ? (Math.round(u * nu) % 2 ? 0 : 0.008) : 0;
        return [
          0.022 + v * (0.25 - u * u * 0.075) + e,
          0.003,
          mix(0.075 + v * 0.05 + Math.sin(v * 3) * 0.018, 0.015 - v * 0.065, u)
        ];
      },
      [0.17, 0.045],
      0.032,
      nu,
      nv
    );
    sheetOf(
      s,
      (u, v) => {
        const a = mix(0.25, 1.38, u),
          l = v * (0.17 + 0.02 * Math.sin(u * 3)) + (v === 1 && Math.round(u * nu) % 2 ? -0.008 : 0);
        return [0.022 + Math.cos(a) * l, -0.006, 0.02 - Math.sin(a) * l];
      },
      [0.1, -0.072],
      0.03,
      nu,
      few(7, 5)
    );
  }
}

// ---- a small owl: no neck, one soft egg from ears to tail. 1 = head, 2 = eyelids, 6 = wings
export function owl(b, part) {
  const B1 = '#86664a',
    D = hue('#48321f'),
    W = hue('#e7d7b4'),
    M = hue('#b28d63'),
    bar = (p, n, c) => {
      const f = sm(0.02, 0.1, p[2]) * sm(0.17, 0.1, Math.abs(p[0])),
        q = Math.abs(((((p[1] * 15 + Math.abs(p[0]) * 5) % 1) + 1) % 1) - 0.5);
      blend(c, W, f * 0.9);
      blend(c, D, sm(0.3, 0.42, q) * (0.2 + f * 0.35));
      blend(c, W, sm(0.7, 1, fleck(p[0] * 13, p[1] * 13, p[2] * 13) * 0.7) * 0.5 * (1 - f));
    };
  sculpt(
    b,
    [
      ell([0, 0.25, 0], [0.188, 0.25, 0.168], B1, 0.06),
      ell([0, 0.4, -0.005], [0.18, 0.12, 0.155], B1, 0.06),
      ell([0, 0.1, -0.05], [0.12, 0.1, 0.12], B1, 0.06)
    ],
    0.029,
    { box: [-0.25, -0.05, -0.25, 0.25, 0.58, 0.24], paint: bar, mt: MT.FEATHER, grain: 2.6 }
  );
  // rows of soft feathers hanging all round the body, streaked in front and barred behind
  const round = (rows, n, y0, y1, l, w, rx, rz, col, open = 2) => {
    for (let r = 0; r < rows; r++)
      for (let i = 0; i < n; i++) {
        const y = mix(y0, y1, r / (rows - 1)),
          a = ((i + (r % 2) * 0.5) / n) * TAU + (b.R() - 0.5) * 0.1,
          k = rx(y),
          e = rx(y - l),
          s = Math.sin(a),
          c = Math.cos(a);
        if (c > open) continue;
        plume(
          b,
          [s * k, y, c * k * rz],
          [s * (e + 0.012), y - l, c * (e + 0.012) * rz],
          w,
          [s, 0.15, c],
          col(c > 0.35, b.R())
        );
      }
  };
  round(
    few(7, 5),
    few(18, 13),
    0.1,
    0.45,
    0.08,
    0.06,
    y => 0.19 * Math.sqrt(Math.max(0.1, 1 - Math.pow((y - 0.3) / 0.29, 2))) + 0.002,
    0.9,
    (front, r) => (front ? ['#e6d7b6', '#dcc8a2', '#bd9c72'] : ['#80624a', '#6f543d', '#917050'])[(r * 2.9) | 0]
  );
  for (let i = 0; i < 5; i++)
    quill(
      b,
      [(i - 2) * 0.03, 0.14, -0.13],
      [(i - 2) * 0.045, -0.13 + Math.abs(i - 2) * 0.014, -0.2],
      0.065,
      [0, 0.3, -1],
      i % 2 ? '#5d4532' : '#a5815c',
      { nv: 3 }
    );
  for (const s of [-1, 1]) {
    // feathered legs, and toes that close round the perch
    limb(
      b,
      [
        [s * 0.075, 0.12, 0.05],
        [s * 0.076, 0.05, 0.07],
        [s * 0.075, 0.018, 0.085]
      ],
      [0.06, 0.045, 0.026],
      t => mixc(W, M, 0.5 - t * 0.3),
      {
        n: 7,
        m: 4,
        mt: MT.FEATHER,
        grain: 3
      }
    );
    for (const q of [-1, 0, 1]) {
      limb(
        b,
        [
          [s * 0.075 + q * 0.014, 0.022, 0.085],
          [s * 0.075 + q * 0.036, 0.03, 0.125],
          [s * 0.075 + q * 0.042, 0.006, 0.158]
        ],
        [0.016, 0.015, 0.009],
        '#cf9f4a',
        { n: 5, m: 3, mt: MT.SCALE, grain: 4 }
      );
      limb(
        b,
        [
          [s * 0.075 + q * 0.042, 0.01, 0.152],
          [s * 0.075 + q * 0.043, 0.004, 0.174],
          [s * 0.075 + q * 0.043, -0.018, 0.18]
        ],
        [0.008, 0.006, 0.001],
        '#2b221d',
        { n: 4, m: 3, mt: MT.HORN }
      );
    }
    part(6, () => {
      // the folded wing: short rounded feathers over long ones, each row with pale tips
      const tip = { r: W[0], g: W[1], b: W[2] };
      for (const [n, y, z0, l, w, x, c1, c2] of [
        [5, 0.27, 0.06, 0.25, 0.062, 0.168, '#5b4330', '#7b5c41'],
        [5, 0.35, 0.09, 0.15, 0.066, 0.178, '#8a6a4c', '#6b4f39'],
        [5, 0.425, 0.085, 0.13, 0.066, 0.168, '#9b7a58', '#7d5f46']
      ])
        for (let i = 0; i < n; i++) {
          const z = z0 - i * 0.05,
            e = 1 - Math.abs(z) * 0.9;
          quill(
            b,
            [s * x * e, y, z],
            [s * (x * e - (n === 5 && y < 0.3 ? 0.025 : -0.014)), y - l, z - 0.03 - l * 0.22],
            w,
            [s, 0.1, 0],
            i % 2 ? c1 : c2,
            { nv: 4, tip }
          );
        }
      sculpt(b, [ell([s * 0.168, 0.34, -0.01], [0.024, 0.1, 0.09], '#86664a', 0.03)], 0.04, {
        box: [Math.min(s * 0.1, s * 0.24), 0.18, -0.16, Math.max(s * 0.1, s * 0.24), 0.49, 0.13],
        mt: MT.FEATHER,
        grain: 4
      });
    });
  }
  part(1, () => {
    const face = (p, n, c) => {
      bar(p, n, c);
      if (p[2] < 0.03) return;
      const a = Math.abs(p[0]) - 0.078,
        y = p[1] - 0.582,
        d = Math.hypot(a * (a > 0 ? 1.0 : 0.9), y * (y > 0 ? 1.06 : 0.9));
      // a dish of fine feathers round each eye: pale, with rays, and a dark rim
      const r = 0.5 + 0.5 * Math.sin(Math.atan2(y, a) * 16);
      if (d < 0.15) {
        for (let i = 0; i < 3; i++) c[i] = mix(c[i], mix(W[i], M[i], 0.3 + 0.2 * r), sm(0.15, 0.13, d));
        blend(c, hue('#6b4a30'), sm(0.075, 0.055, d) * 0.75);
      }
      if (Math.abs(p[0]) < 0.026 && y > 0) blend(c, W, 0.75); // the white V between the eyes
    };
    sculpt(
      b,
      [
        ell([0, 0.575, 0.0], [0.196, 0.152, 0.163], B1, 0.06),
        ell([0, 0.455, -0.004], [0.186, 0.1, 0.16], B1, 0.07),
        both([
          cap([0.11, 0.675, 0.02], [0.155, 0.775, 0.0], 0.036, 0.008, '#5a4331', 0.05),
          { ...ell([0.082, 0.58, 0.188], [0.085, 0.085, 0.045], '', 0.02), cut: 1, col: '' }
        ])
      ],
      0.0215,
      { box: [-0.25, 0.34, -0.21, 0.25, 0.82, 0.22], paint: face, mt: MT.FEATHER, grain: 2.6 }
    );
    // the back and sides of the head run down over the shoulders, so there is no neck
    round(
      few(5, 4),
      few(15, 12),
      0.45,
      0.66,
      0.085,
      0.07,
      y => 0.199 * Math.sqrt(Math.max(0.15, 1 - Math.pow((y - 0.53) / 0.215, 2))),
      0.84,
      (front, r) => (front ? ['#cdb388', '#b6966b', '#a5815c'] : ['#80624a', '#6f543d', '#917050'])[(r * 2.9) | 0],
      0.42
    );
    // the dish round each eye: pale feathers that spread like rays and lie on the face, with a dark ruff behind their ends
    const skin = (x, y) =>
      Math.max(
        0.163 * Math.sqrt(Math.max(0.03, 1 - (x / 0.196) ** 2 - ((y - 0.575) / 0.152) ** 2)),
        0.16 * Math.sqrt(Math.max(0.03, 1 - (x / 0.186) ** 2 - ((y - 0.455) / 0.1) ** 2))
      );
    for (const s of [-1, 1])
      for (const [n, r0, r1, z0, z1, w, col] of [
        [few(17, 12), 0.088, 0.137, 0.004, 0.016, 0.046, ['#4a3423', '#5e432d']],
        [few(18, 13), 0.052, 0.114, 0.004, 0.026, 0.04, ['#efe1c3', '#dcc59c']]
      ])
        for (let i = 0; i < n; i++) {
          const a = (i / n) * TAU + 0.1,
            x = Math.cos(a),
            y = Math.sin(a) * (Math.sin(a) < 0 ? 1.02 : 0.86),
            A = [s * (0.083 + x * r0), 0.583 + y * r0],
            C = [s * (0.083 + x * r1), 0.583 + y * r1];
          if (C[0] * s < 0.006) continue; // the other eye has its own side
          plume(
            b,
            [...A, skin(...A) + z0],
            [...C, skin(...C) + z1],
            w,
            [A[0] * 2.5, (A[1] - 0.56) * 2.5, 1],
            col[i % 2],
            0.06
          );
        }
    for (const s of [-1, 1]) {
      // ear tufts
      for (let i = 0; i < 3; i++)
        quill(
          b,
          [s * (0.1 + i * 0.018), 0.685 - i * 0.012, 0.045 - i * 0.015],
          [s * (0.148 + i * 0.016), 0.785 - i * 0.026, 0.01 - i * 0.012],
          0.045,
          [s * 0.3, 0.2, 1],
          i % 2 ? '#8a6a4c' : '#4f3826',
          { nv: 3 }
        );
      eye(b, [s * 0.083, 0.585, 0.118], 0.054, [s * 0.14, 0.0, 1], '#f5a21e', 0, { pupil: 0.45, glow: 0.35 });
    }
    limb(
      b,
      [
        [0, 0.575, 0.15],
        [0, 0.555, 0.183],
        [0, 0.52, 0.196],
        [0, 0.495, 0.184]
      ],
      [0.02, 0.023, 0.015, 0.002],
      t => mixc(hue('#4b4136'), hue('#1d1714'), t),
      { n: 7, m: 6, mt: MT.HORN }
    );
    // bristles beside the bill
    for (const s of [-1, 1])
      for (let i = 0; i < 3; i++)
        quill(
          b,
          [s * 0.016, 0.56 - i * 0.012, 0.166],
          [s * (0.05 + i * 0.004), 0.525 - i * 0.02, 0.172],
          0.02,
          [0, 0, 1],
          '#efe2c4',
          { nv: 2 }
        );
  });
  for (const s of [-1, 1])
    part(
      2,
      () => {
        const o = [s * 0.083, 0.585, 0.122];
        b.add(new THREE.SphereGeometry(0.0605, 14, 8, 0, Math.PI), '#a98660', o, [0, 0, 0], [1, 1, 1], 0, 0, 0.03);
        // the dark line of lashes where a shut eye meets the cheek
        b.add(
          new THREE.TorusGeometry(0.0605, 0.0035, 4, 10, Math.PI * 0.8),
          '#2c1f16',
          o,
          [-0.55, 0, Math.PI * 1.1],
          [1, 1, 1],
          0,
          0,
          0
        );
      },
      s
    );
}
