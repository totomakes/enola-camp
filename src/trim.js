// What a step is made of when somebody made it by hand: sawn boards that split, tin with its lip folded over, chain, rope and a great many nails.
// Everything lies with its top at y = 0, so your feet are never above or below what you see.
import * as THREE from 'three';
import { Build } from './models.js';
import { Ring, Turned } from './look.js';
import { plate } from './kit.js';
const TAU = Math.PI * 2,
  FLAT = new THREE.Matrix4().makeRotationX(-Math.PI / 2);
export const NAIL = '#4a4f58',
  ROPE = '#cbb48a';
// draw somewhere else: moved to x, y, z and turned by a (and tipped by t)
export const at = (b, x, y, z, a, fn, t = 0) => {
  const g = b.m;
  b.m = (g ? g.clone() : new THREE.Matrix4()).multiply(
    new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(t, a, 0, 'YXZ')).setPosition(x, y, z)
  );
  fn();
  b.m = g;
};
// an outline seen from above (x, -z), h thick, its top at y = 0
export const slabOf = (b, pts, h, col, o = {}) => {
  const g = b.m;
  b.m = (g ? g.clone() : new THREE.Matrix4()).multiply(FLAT);
  plate(b, pts, -h, 0, col, { bevel: Math.min(0.014, h * 0.2), vary: 0.05, ...o });
  b.m = g;
};
const metal = (b, fn) => {
  const mt = b.mt;
  b.mt = 4;
  fn();
  b.mt = mt;
};
export const nail = (b, x, z, r = 0.024, col = NAIL, y = 0) =>
  metal(b, () => b.blob(r, col, x, y, z, [1, 0.45, 1], { vary: 0.1, rough: 0 }));
// one sawn board along x: its edges wander, its ends are not quite square, and now and then it has split from the end
export const board = (b, L, W, h, col, o = {}) => {
  const r = (k = 1) => (b.R() - 0.5) * k;
  b.mt = 2;
  if (Build.lite) b.box(L, h, W, col, 0, -h / 2, 0, [0, r(0.01), 0], { vary: 0.07 });
  else {
    const l = L / 2,
      w = W / 2,
      n = Math.max(2, Math.round(L / 0.5)),
      e = Math.min(0.03, W * 0.05),
      P = [],
      end = s => {
        const t = r(0.05);
        if (b.R() < (o.split ?? 0.45)) {
          const z = r(W * 0.45),
            d = 0.12 + b.R() * 0.16;
          return [
            [s * (l + r(0.02)), s * (z - 0.012)],
            [s * (l - d), s * (z + r(0.03))],
            [s * (l + r(0.02)), s * (z + 0.012)]
          ];
        }
        return [[s * (l + t * 0.4), s * r(W * 0.4)]];
      };
    for (let i = 0; i <= n; i++) P.push([-l + (L * i) / n + (i % n ? r(0.12) : 0), -w + (i % n ? r(e) : b.R() * 0.02)]);
    P.push(...end(1));
    for (let i = 0; i <= n; i++) P.push([l - (L * i) / n + (i % n ? r(0.12) : 0), w - (i % n ? r(e) : b.R() * 0.02)]);
    P.push(...end(-1));
    slabOf(b, P, h, col, { vary: 0.06 });
  }
  if (o.nails !== 0) {
    const q = Math.min(0.16, L * 0.12);
    for (const s of [-1, 1])
      for (const k of W > 0.3 ? [-0.27, 0.27] : [0])
        if (b.R() > 0.06)
          nail(b, s * (L / 2 - (o.in ?? q)) + r(0.03), k * W + r(0.03), 0.022, b.R() < 0.3 ? '#8a5436' : NAIL);
  }
};
// a small floor of boards laid across two bearers. hx is across the boards, hz along them
export const floor = (b, hx, hz, cols, o = {}) => {
  const n = o.n || Math.max(2, Math.round((hx * 2) / 0.4)),
    w = (hx * 2) / n,
    h = o.h || 0.09,
    c = o.bear ?? 0.68;
  for (let i = 0; i < n; i++) {
    const s = (b.R() - 0.5) * (o.loose ?? 0.05);
    at(b, -hx + (i + 0.5) * w, -b.R() * 0.008, s, Math.PI / 2 + (b.R() - 0.5) * 0.012, () =>
      board(b, hz * 2 - b.R() * 0.05, w - 0.022, h, cols[(i * 3 + (i >> 2) + (o.i || 0)) % cols.length], {
        in: hz * (1 - c)
      })
    );
  }
  if (o.bear === 0) return;
  for (const e of [-c, c])
    at(b, 0, -h - 0.012, e * hz, 0, () => board(b, hx * 2 + 0.06, 0.13, 0.12, '#5f4029', { nails: 0, split: 0.2 }));
};
// rope round a board or a pole: turns lying side by side, and the tail left hanging
export const lash = (b, x, y, z, w, h, n = 4, col = ROPE) => {
  const mt = b.mt;
  b.mt = 5;
  for (let i = 0; i < n; i++) {
    const o = (i - (n - 1) / 2) * 0.045,
      k = 0.018;
    b.tube(
      [
        [x + o, y + k, z - w / 2],
        [x + o + 0.01, y + k, z + w / 2],
        [x + o, y - h - k, z + w / 2 + k],
        [x + o, y - h - k, z - w / 2 - k],
        [x + o + 0.03, y + k * 0.5, z - w / 2 - k]
      ],
      0.022,
      0.022,
      col,
      { per: 2 }
    );
  }
  b.mt = mt;
};
// chain from one point to another, every other link turned
export const chain = (b, p, q, col, r = 0.05) => {
  const P = new THREE.Vector3(...p),
    d = new THREE.Vector3(...q).sub(P),
    len = d.length();
  if (Build.lite) return metal(b, () => b.beam(p, q, r * 0.4, col, { seg: 5 }));
  const n = Math.max(2, Math.round(len / (r * 2.5))),
    Q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()),
    E = new THREE.Euler(),
    T = new THREE.Quaternion(),
    Y = new THREE.Vector3(0, 1, 0);
  metal(b, () => {
    for (let i = 0; i < n; i++) {
      E.setFromQuaternion(T.copy(Q).multiply(new THREE.Quaternion().setFromAxisAngle(Y, (i % 2) * 1.57 + 0.3)));
      const g = new THREE.TorusGeometry(r, r * 0.26, 5, 10).scale(0.72, 1.45, 1);
      b.add(
        g,
        col,
        P.clone()
          .addScaledVector(d, ((i + 0.5) / n) * len)
          .toArray(),
        [E.x, E.y, E.z],
        [1, 1, 1],
        0,
        0,
        0.08
      );
    }
  });
};
// a round edge rolled over, with rivets along it
export const rim = (b, R, y, r, col, n = 0, c2 = NAIL) =>
  metal(b, () => {
    b.add(new Ring(R, r, 8, 44), col, [0, y, 0], [Math.PI / 2, 0, 0], [1, 1, 1], 0, 0, 0.04);
    for (let i = 0; i < n; i++) {
      const a = (i / n) * TAU;
      b.blob(r * 0.62, c2, Math.cos(a) * (R + r * 0.55), y + r * 0.5, Math.sin(a) * (R + r * 0.55), [1, 1, 1], {
        vary: 0.05,
        rough: 0
      });
    }
  });
// a sheet of painted tin nailed over a raft of boards: corners bent, one of them mended, a mark bent out of glowing tube
export const tile = (b, hx, hz, col, glow, sign, k = 0.9) => {
  const r = (q = 1) => (b.R() - 0.5) * q,
    c = 0.14,
    dark = '#' + new THREE.Color(col).multiplyScalar(0.62).getHexString();
  // the boards underneath, showing all the way round
  for (const e of [-1, 0, 1])
    at(b, 0, -0.055, e * (hz - 0.16), 0, () =>
      board(b, hx * 2 + 0.1 + r(0.08), 0.3, 0.07, e ? '#8a5f38' : '#a87849', { nails: 0, split: 0.7 })
    );
  for (const e of [-0.62, 0.62])
    at(b, e * hx, -0.135, 0, Math.PI / 2, () => board(b, hz * 2 - 0.1, 0.14, 0.07, '#5f4029', { nails: 0 }));
  b.mt = 7;
  const x = hx - 0.05,
    z = hz - 0.05,
    P = [];
  for (const [sx, sz, t] of [
    [1, 1, 0],
    [-1, 1, 1],
    [-1, -1, 0],
    [1, -1, 1]
  ]) {
    const A = [sx * x, sz * (z - c)],
      B = [sx * (x - c), sz * z];
    P.push(...(t ? [B, A] : [A, B]));
    const n = P.length;
    if (!Build.lite) P.splice(n - 1, 0, [sx * (x - c * 0.3 + r(0.03)), sz * (z - c * 0.3 + r(0.03))]);
  }
  slabOf(b, P, 0.045, col, { bevel: 0.012, vary: 0.02, glow: 0.22 });
  // the folded lip
  for (const e of [-1, 1]) {
    b.beam([e * (x - 0.02), -0.012, -z + c], [e * (x - 0.02), -0.012, z - c], 0.024, dark, {
      seg: 7,
      vary: 0.03,
      glow: 0.1
    });
    b.beam([-x + c, -0.012, e * (z - 0.02)], [x - c, -0.012, e * (z - 0.02)], 0.024, dark, {
      seg: 7,
      vary: 0.03,
      glow: 0.1
    });
  }
  for (const sx of [-1, 1])
    for (const sz of [-1, 1]) {
      metal(b, () =>
        b.cyl(0.055, 0.06, 0.014, '#8d8f96', sx * (x - 0.2), 0.004, sz * (z - 0.2), [0, 0, 0], { seg: 14 })
      );
      nail(b, sx * (x - 0.2), sz * (z - 0.2), 0.03, '#6b4632', 0.012);
    }
  // where it was mended
  at(b, -x + 0.36, 0.009, z - 0.42, 0.22, () => {
    b.mt = 7;
    slabOf(
      b,
      [
        [-0.16, -0.12],
        [0.15, -0.14],
        [0.17, 0.1],
        [0.02, 0.13],
        [-0.15, 0.11]
      ],
      0.012,
      dark,
      { bevel: 0.003 }
    );
    for (const [u, v] of [
      [-0.11, -0.08],
      [0.11, -0.09],
      [0.12, 0.06],
      [-0.1, 0.07]
    ])
      nail(b, u, v, 0.014, '#a9a59a', 0.003);
  });
  b.mt = 1;
  if (sign === 'o') {
    b.add(new Ring(0.5, 0.05, 9, 44, TAU * 0.96), glow, [0, 0.008, 0], [Math.PI / 2, 0, 0.3], [1, 1, 0.5], 0, k, 0);
    metal(b, () => {
      for (let i = 0; i < 5; i++) {
        const a = (i / 5) * TAU + 0.5;
        b.box(0.05, 0.03, 0.15, '#6a6f79', Math.cos(a) * 0.5, 0.016, Math.sin(a) * 0.5, [0, -a + Math.PI / 2, 0]);
      }
    });
  } else {
    for (const a of [Math.PI / 4, -Math.PI / 4]) {
      const u = Math.cos(a) * 0.6,
        v = Math.sin(a) * 0.6;
      b.beam([-u, 0.006, -v], [u, 0.006, v], 0.055, glow, { seg: 9, flat: 1, glow: k, vary: 0 });
      for (const e of [-0.72, 0.72])
        metal(b, () => b.box(0.05, 0.03, 0.17, '#6a6f79', u * e, 0.018, v * e, [0, -a, 0]));
    }
    nail(b, 0, 0, 0.05, '#6a6f79', 0.03);
  }
};
// a cushion off somebody's couch: fat in the middle of each fold, pulled in at the buttons, piped round the edge
export const cushion = (b, R, col, pipe) => {
  const n = Build.lite ? 30 : 56,
    m = Build.lite ? 7 : 12,
    g = [],
    p = (i, j) => {
      const a = (i / n) * TAU,
        u = j / m,
        pull = Math.abs(Math.sin(a * 4)) ** 0.6,
        y =
          -0.02 -
          0.15 * u ** 4 -
          0.055 * (1 - pull) * Math.sin(Math.PI * Math.min(1, u * 1.15)) -
          0.06 * Math.exp(-((u / 0.12) ** 2)),
        q = R * (u * (1 + 0.012 * Math.sin(a * 9)));
      return [Math.cos(a) * q, y, Math.sin(a) * q];
    };
  for (let i = 0; i < n; i++)
    for (let j = 0; j < m; j++) {
      const A = p(i, j),
        B = p(i + 1, j),
        C = p(i + 1, j + 1),
        D = p(i, j + 1);
      g.push(...A, ...B, ...C, ...A, ...C, ...D);
    }
  const G = new THREE.BufferGeometry();
  G.setAttribute('position', new THREE.Float32BufferAttribute(g, 3));
  G.computeVertexNormals();
  b.mt = 5;
  b.add(G, col, [0, 0, 0], [0, 0, 0], [1, 1, 1], 0, 0, 0.03);
  b.add(
    new Turned(
      [
        [R, -0.17],
        [R * 1.02, -0.25],
        [R * 0.97, -0.36],
        [R * 0.6, -0.42],
        [0, -0.42]
      ].map(q => new THREE.Vector2(...q)),
      n
    ),
    col
  );
  for (const y of [-0.17, -0.35])
    b.add(new Ring(R * (y < -0.2 ? 0.975 : 1), 0.022, 7, n), pipe, [0, y, 0], [Math.PI / 2, 0, 0]);
  b.blob(0.06, pipe, 0, -0.045, 0, [1, 0.5, 1], { vary: 0, rough: 0 });
};
export const spring = (b, x, y0, y1, z, R, n, col, r = 0.018) =>
  metal(b, () => {
    const P = [],
      N = n * (Build.lite ? 7 : 12);
    for (let i = 0; i <= N; i++) {
      const a = (i / N) * n * TAU;
      P.push([x + Math.cos(a) * R, y0 + ((y1 - y0) * i) / N, z + Math.sin(a) * R]);
    }
    b.tube(P, r, r, col, { per: 1 });
  });
// a stuffed cushion, w by h by d about its middle: round shoulders, a belly, a seam with piping, and a button where it is pulled in
export const pillow = (b, w, h, d, col, pipe, o = {}) => {
  const n = Build.lite ? 20 : 36,
    m = Build.lite ? 8 : 14,
    sg = (v, e) => Math.sign(v) * Math.abs(v) ** e,
    g = [],
    p = (i, j) => {
      const a = (i / n) * TAU,
        u = (j / m - 0.5) * Math.PI,
        c = Math.cos(u) ** 0.42,
        X = sg(Math.cos(a), 0.42) * c,
        Z = sg(Math.sin(a), 0.42) * c,
        q = Math.exp(-(X * X + Z * Z) / 0.035);
      return [(X * w) / 2, sg(Math.sin(u), 0.62) * (h / 2) * (1 - (o.button === 0 ? 0 : 0.3 * q)), (Z * d) / 2];
    };
  for (let i = 0; i < n; i++)
    for (let j = 0; j < m; j++) {
      const A = p(i, j),
        B = p(i + 1, j),
        C = p(i + 1, j + 1),
        D = p(i, j + 1);
      if (j) g.push(...A, ...C, ...B);
      if (j < m - 1) g.push(...A, ...D, ...C);
    }
  const G = new THREE.BufferGeometry();
  G.setAttribute('position', new THREE.Float32BufferAttribute(g, 3));
  G.computeVertexNormals();
  b.mt = 5;
  b.add(G, col, [0, 0, 0], [0, 0, 0], [1, 1, 1], 0, 0, 0.03);
  const P = [];
  for (let i = 0; i <= n; i++) {
    const a = (i / n) * TAU;
    P.push([(sg(Math.cos(a), 0.42) * w) / 2, 0, (sg(Math.sin(a), 0.42) * d) / 2]);
  }
  b.tube(P, 0.016, 0.016, pipe, { per: 1 });
  if (o.button !== 0) b.blob(0.04, pipe, 0, h * 0.37, 0, [1, 0.5, 1], { vary: 0, rough: 0 });
};
