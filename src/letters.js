// Lettering. `word` is a brush; `scrap` is what the kids do when there is no paint: every letter is nailed, tied or screwed together out of whatever was lying about.
import * as THREE from 'three';
import { light, Ring } from './look.js';
import { on, paint, brush, board, raw, WOODS, ROPE, TRUNK } from './kit.js';
const GLY = {
  J: [
    [0.7, 1],
    [0.7, 0.25],
    [0.5, 0],
    [0.2, 0],
    [0, 0.25]
  ],
  U: [
    [0, 1],
    [0, 0.25],
    [0.2, 0],
    [0.55, 0],
    [0.75, 0.25],
    [0.75, 1]
  ],
  N: [
    [0, 0],
    [0, 1],
    [0.75, 0],
    [0.75, 1]
  ],
  K: [[0, 1], [0, 0], null, [0.7, 1], [0, 0.45], [0.75, 0]],
  S: [
    [0.75, 0.85],
    [0.5, 1],
    [0.2, 1],
    [0, 0.8],
    [0.1, 0.55],
    [0.65, 0.45],
    [0.75, 0.2],
    [0.5, 0],
    [0.2, 0],
    [0, 0.15]
  ],
  T: [[0, 1], [0.8, 1], null, [0.4, 1], [0.4, 0]],
  O: [
    [0.2, 0],
    [0, 0.3],
    [0, 0.7],
    [0.2, 1],
    [0.55, 1],
    [0.75, 0.7],
    [0.75, 0.3],
    [0.55, 0],
    [0.2, 0]
  ],
  R: [
    [0, 0],
    [0, 1],
    [0.55, 1],
    [0.72, 0.78],
    [0.55, 0.52],
    [0, 0.5],
    [0.72, 0]
  ],
  E: [[0.75, 1], [0, 1], [0, 0], [0.75, 0], null, [0, 0.52], [0.6, 0.52]],
  P: [
    [0, 0],
    [0, 1],
    [0.55, 1],
    [0.74, 0.76],
    [0.55, 0.5],
    [0, 0.48]
  ],
  I: [
    [0.2, 0],
    [0.2, 1]
  ],
  F: [[0.75, 1], [0, 1], [0, 0], null, [0, 0.52], [0.6, 0.52]],
  M: [
    [0, 0],
    [0, 1],
    [0.4, 0.4],
    [0.8, 1],
    [0.8, 0]
  ],
  B: [
    [0, 0],
    [0, 1],
    [0.5, 1],
    [0.66, 0.78],
    [0.5, 0.54],
    [0, 0.52],
    [0.55, 0.5],
    [0.75, 0.26],
    [0.55, 0],
    [0, 0]
  ],
  A: [[0, 0], [0.4, 1], [0.8, 0], null, [0.16, 0.36], [0.64, 0.36]],
  C: [
    [0.75, 0.85],
    [0.5, 1],
    [0.2, 1],
    [0, 0.7],
    [0, 0.3],
    [0.2, 0],
    [0.5, 0],
    [0.75, 0.15]
  ],
  D: [
    [0, 0],
    [0, 1],
    [0.45, 1],
    [0.75, 0.7],
    [0.75, 0.3],
    [0.45, 0],
    [0, 0]
  ],
  L: [
    [0, 1],
    [0, 0],
    [0.7, 0]
  ],
  G: [
    [0.75, 0.85],
    [0.5, 1],
    [0.2, 1],
    [0, 0.7],
    [0, 0.3],
    [0.2, 0],
    [0.55, 0],
    [0.75, 0.2],
    [0.75, 0.48],
    [0.45, 0.48]
  ],
  Y: [[0, 1], [0.4, 0.5], [0.8, 1], null, [0.4, 0.5], [0.4, 0]],
  H: [[0, 0], [0, 1], null, [0, 0.5], [0.75, 0.5], null, [0.75, 1], [0.75, 0]],
  W: [
    [0, 1],
    [0.2, 0],
    [0.42, 0.7],
    [0.64, 0],
    [0.85, 1]
  ],
  V: [
    [0, 1],
    [0.4, 0],
    [0.8, 1]
  ],
  X: [[0, 0], [0.8, 1], null, [0, 1], [0.8, 0]],
  Z: [
    [0, 1],
    [0.75, 1],
    [0, 0],
    [0.75, 0]
  ],
  1: [
    [0.1, 0.8],
    [0.4, 1],
    [0.4, 0]
  ],
  2: [
    [0, 0.8],
    [0.25, 1],
    [0.55, 1],
    [0.72, 0.75],
    [0, 0],
    [0.75, 0]
  ],
  3: [
    [0, 0.9],
    [0.35, 1],
    [0.7, 0.8],
    [0.3, 0.53],
    [0.72, 0.25],
    [0.35, 0],
    [0, 0.1]
  ],
  4: [
    [0.55, 0],
    [0.55, 1],
    [0, 0.32],
    [0.78, 0.32]
  ],
  5: [
    [0.7, 1],
    [0.1, 1],
    [0.05, 0.55],
    [0.5, 0.6],
    [0.72, 0.3],
    [0.45, 0],
    [0, 0.08]
  ],
  6: [
    [0.65, 0.95],
    [0.25, 0.8],
    [0.02, 0.35],
    [0.2, 0],
    [0.55, 0],
    [0.72, 0.25],
    [0.5, 0.5],
    [0.05, 0.38]
  ],
  7: [
    [0, 1],
    [0.75, 1],
    [0.25, 0]
  ],
  8: [
    [0.4, 0.52],
    [0.1, 0.75],
    [0.4, 1],
    [0.68, 0.75],
    [0.4, 0.52],
    [0.05, 0.25],
    [0.4, 0],
    [0.75, 0.25],
    [0.4, 0.52]
  ],
  '.': [
    [0.3, 0],
    [0.34, 0.05]
  ]
};
export const word = (b, t, x, y, h, r, col, z = 0.012, step = 1.05) =>
  [...t].forEach((c, i) => {
    const g = GLY[c];
    if (!g) return;
    let p = [];
    const end = () => {
      if (p.length > 1) paint(b, p, r, col, z);
      p = [];
    };
    for (const q of [...g, null]) {
      if (!q) end();
      else p.push([x + i * h * step * 0.92 + q[0] * h * 0.85, y + q[1] * h + Math.sin(i * 2.3) * h * 0.04]);
    }
  });
// the same letters with a brush: flat strokes, for signs. mid: x is the middle of the word
export const wide = (t, h) => (t.length - 1) * h * 0.966 + h * 0.85;
export const write = (b, t, x, y, h, r, col, z = 0.012, o = {}) => {
  if (o.mid) x -= wide(t, h) / 2;
  [...t].forEach((c, i) => {
    let p = [];
    for (const q of [...(GLY[c] || []), null]) {
      if (q) p.push([x + i * h * 0.966 + q[0] * h * 0.85, y + q[1] * h + Math.sin(i * 2.3) * h * 0.04]);
      else {
        if (p.length > 1) brush(b, p, r, col, z, o);
        p = [];
      }
    }
  });
};
// ---- letters cut out of one piece: every stroke is a band with proper corners, so they stay clear from across a yard and cost less than sticks would
export const band = (b, pts, r, z0, z1, col, o = {}) => {
  // where a stroke turns back sharply, as in an N, a new piece begins, or the letter would grow thin there
  for (let i = 1; i < pts.length - 1; i++) {
    const [p, q, t] = [pts[i - 1], pts[i], pts[i + 1]],
      c = (q[0] - p[0]) * (t[0] - q[0]) + (q[1] - p[1]) * (t[1] - q[1]);
    if (c < -0.25 * Math.hypot(q[0] - p[0], q[1] - p[1]) * Math.hypot(t[0] - q[0], t[1] - q[1])) {
      band(b, pts.slice(0, i + 1), r, z0, z1, col, o);
      return band(b, pts.slice(i), r, z0, z1 + 0.002, col, o);
    }
  }
  const n = pts.length,
    shut = n > 3 && Math.hypot(pts[0][0] - pts[n - 1][0], pts[0][1] - pts[n - 1][1]) < 1e-4,
    dir = i => {
      const [p, q] = [pts[i], pts[i + 1]],
        l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1;
      return [(q[0] - p[0]) / l, (q[1] - p[1]) / l];
    },
    L = [],
    R = [],
    a = [],
    quad = (p, q, s, t) => a.push(...p, ...q, ...s, ...p, ...s, ...t),
    at = (p, z) => [p[0], p[1], z];
  for (let i = 0; i < n; i++) {
    const u = i ? dir(i - 1) : shut ? dir(n - 2) : null,
      v = i < n - 1 ? dir(i) : shut ? dir(0) : null,
      e = u && v ? 0 : (u ? 1 : -1) * r * (o.end ?? 0.9),
      d = u || v;
    let x = -((u || v)[1] + (v || u)[1]) / 2,
      y = ((u || v)[0] + (v || u)[0]) / 2;
    const k = r / Math.max(0.3, x * x + y * y);
    x *= k;
    y *= k;
    L.push([pts[i][0] + x + d[0] * e, pts[i][1] + y + d[1] * e]);
    R.push([pts[i][0] - x + d[0] * e, pts[i][1] - y + d[1] * e]);
  }
  for (let i = 1; i < n; i++) {
    quad(at(R[i - 1], z1), at(R[i], z1), at(L[i], z1), at(L[i - 1], z1));
    if (o.flat) continue;
    quad(at(R[i - 1], z0), at(R[i], z0), at(R[i], z1), at(R[i - 1], z1));
    quad(at(L[i], z0), at(L[i - 1], z0), at(L[i - 1], z1), at(L[i], z1));
  }
  if (!shut && !o.flat)
    for (const [p, q] of [
      [L[0], R[0]],
      [R[n - 1], L[n - 1]]
    ])
      quad(at(p, z0), at(q, z0), at(q, z1), at(p, z1));
  raw(b, a, col, { vary: 0, glow: o.glow });
};
// a word of such letters between x and x + long. r: half the width of a stroke. back: [r, colour], a darker letter behind each. thick, tilt: how crooked, mt: what it is made of
export const carve = (b, t, x, y, h, long, r, col, z = 0.02, o = {}) => {
  const size = c =>
      GLY[c]
        ? Math.max(...GLY[c].filter(Boolean).map(q => q[0])) - Math.min(...GLY[c].filter(Boolean).map(q => q[0]))
        : 0.45,
    W = [...t].map(size),
    wide = (o.back ? o.back[0] : r) * 2,
    gap = o.gap ?? 0.35 * wide,
    k = Math.min(h * 0.95, (long - t.length * wide - (t.length - 1) * gap) / W.reduce((a, c) => a + c, 0)),
    thick = o.thick ?? r * 0.7,
    was = b.mt,
    cols = [].concat(col);
  b.mt = o.mt ?? 1;
  let u = x + wide / 2;
  [...t].forEach((c, i) => {
    const g = GLY[c],
      w = W[i] * k;
    if (g) {
      const x0 = Math.min(...g.filter(Boolean).map(q => q[0])),
        s = Math.sin(i * 2.3 + t.length),
        put = (R, z0, z1, C, e, glow) => {
          let n = 0;
          for (const p of strokes(c)) {
            const d = n++ * 0.0025;
            band(
              b,
              p.map(q => [(q[0] - x0) * k - w / 2, (q[1] - 0.5) * h]),
              R,
              z0,
              z1 + d,
              C,
              { end: e, flat: o.flat, glow }
            );
          }
        };
      on(b, [u + w / 2, y + h / 2 + s * h * 0.03 * (o.tilt ?? 1), z], [0, 0, s * 0.045 * (o.tilt ?? 1)], () => {
        if (o.back) put(o.back[0], 0, thick, o.back[1], 1, 0);
        const f = o.back ? thick : 0;
        put(r, f, f + (o.back ? Math.min(thick, 0.03) : thick), cols[i % cols.length], 0.9, o.glow);
      });
    }
    u += w + wide + gap;
  });
  b.mt = was;
};
const rnd = s => () => (s = (s * 16807) % 2147483647) / 2147483647,
  HOT = ['#e2503c', '#f6c33c', '#3fa79d', '#fff0d2', '#f08a3c', '#8fbf5a', '#e58ab0'];
// the strokes of a letter as lists of points, in letter space (0..1)
const strokes = c => {
  const out = [];
  let p = [];
  for (const q of [...(GLY[c] || []), null]) {
    if (q) p.push(q);
    else {
      if (p.length > 1) out.push(p);
      p = [];
    }
  }
  return out;
};
const MAKE = [
  // sawn planks with nails in their ends, each slapped with another colour
  (b, S, h, t, R, c) => {
    S.forEach(p => {
      for (let i = 1; i < p.length; i++) {
        const A = p[i - 1],
          B = p[i],
          z = (i % 2) * t * 0.22;
        b.mt = 2;
        board(b, [...A, z], [...B, z], t * 1.15, t * 0.5, R() < 0.7 ? c : WOODS[i % 4], { vary: 0.09 });
        b.mt = 4;
        for (const q of i === 1 ? [A, B] : [B])
          b.cyl(t * 0.16, t * 0.16, t * 0.12, '#4a4440', q[0], q[1], z + t * 0.3, [Math.PI / 2, 0, 0], { seg: 7 });
      }
    });
  },
  // plumbing, with a collar at each bend
  (b, S, h, t, R, c) => {
    S.forEach(p => {
      b.mt = 7;
      for (let i = 1; i < p.length; i++)
        b.beam([...p[i - 1], 0], [...p[i], 0], t * 0.42, c, { seg: light.on ? 6 : 10 });
      b.mt = 4;
      for (const q of p) b.blob(t * 0.55, '#b0a89a', q[0], q[1], 0, [1, 1, 0.9], { rough: 0 });
    });
  },
  // bottle caps, one after the other
  (b, S, h, t, R, c) => {
    b.mt = 7;
    let k = 0;
    S.forEach(p => {
      for (let i = 1; i < p.length; i++) {
        const A = p[i - 1],
          B = p[i],
          L = Math.hypot(B[0] - A[0], B[1] - A[1]),
          n = Math.max(1, Math.round(L / (t * (light.on ? 1.2 : 0.98))));
        for (let j = i > 1 ? 1 : 0; j <= n; j++) {
          const u = j / n;
          b.cyl(
            t * 0.44,
            t * 0.54,
            t * 0.3,
            R() < 0.6 ? c : HOT[k++ % 7],
            A[0] + (B[0] - A[0]) * u,
            A[1] + (B[1] - A[1]) * u,
            (k % 2) * 0.004,
            [Math.PI / 2 + (R() - 0.5) * 0.3, 0, (R() - 0.5) * 0.3],
            { seg: light.on ? 7 : 12, vary: 0.06 }
          );
        }
      }
    });
  },
  // garden hose, tied down with string
  (b, S, h, t, R, c) => {
    S.forEach(p => {
      b.mt = 1;
      if (p.length > 2) {
        const C = new THREE.CatmullRomCurve3(
          p.map(q => new THREE.Vector3(q[0], q[1], 0)),
          false,
          'catmullrom',
          0.28
        );
        b.tube(
          C.getPoints(p.length * 2).map(v => v.toArray()),
          t * 0.44,
          t * 0.4,
          c,
          { seg: 9, per: 2 }
        );
      } else b.beam([...p[0], 0], [...p[1], 0], t * 0.44, c, { seg: 9 });
      b.mt = 5;
      for (let i = 0; i < p.length; i += 2)
        b.cyl(t * 0.52, t * 0.52, t * 0.22, ROPE, p[i][0], p[i][1], 0, [Math.PI / 2, 0, 0], { seg: 9 });
    });
  },
  // snipped tin from old signs, one rivet to a corner
  (b, S, h, t, R, c) => {
    S.forEach(p => {
      for (let i = 1; i < p.length; i++) {
        const A = p[i - 1],
          B = p[i],
          L = Math.hypot(B[0] - A[0], B[1] - A[1]);
        b.mt = 7;
        b.box(
          t * 1.1,
          L + t * 0.7,
          t * 0.16,
          i % 2 ? c : '#fff0d2',
          (A[0] + B[0]) / 2,
          (A[1] + B[1]) / 2,
          (i % 2) * t * 0.2,
          [(R() - 0.5) * 0.08, 0, Math.atan2(-(B[0] - A[0]), B[1] - A[1]) + (R() - 0.5) * 0.07],
          { vary: 0.05 }
        );
        b.mt = 4;
        b.blob(t * 0.17, '#6b655c', B[0], B[1], t * 0.32, [1, 1, 0.6], { rough: 0 });
      }
    });
  },
  // a bicycle chain of fairy lights
  (b, S, h, t, R, c) => {
    S.forEach(p => {
      for (let i = 1; i < p.length; i++) {
        const A = p[i - 1],
          B = p[i],
          L = Math.hypot(B[0] - A[0], B[1] - A[1]),
          n = Math.max(1, Math.round(L / (t * 1.25)));
        b.mt = 2;
        b.beam([...A, -t * 0.1], [...B, -t * 0.1], t * 0.3, TRUNK, { seg: light.on ? 4 : 7 });
        b.mt = 1;
        for (let j = i > 1 ? 1 : 0; j <= n; j++)
          b.blob(
            t * 0.4,
            '#ffd98a',
            A[0] + ((B[0] - A[0]) * j) / n,
            A[1] + ((B[1] - A[1]) * j) / n,
            t * 0.22,
            [1, 1, 0.9],
            { glow: 0.95, vary: 0, rough: 0 }
          );
      }
    });
  },
  // sticks and string
  (b, S, h, t, R, c) => {
    S.forEach(p => {
      b.mt = 7;
      for (let i = 1; i < p.length; i++)
        b.beam([...p[i - 1], 0], [...p[i], t * 0.15], t * 0.4, c, { seg: 7, vary: 0.08 });
      b.mt = 5;
      for (const q of p)
        for (const o of [-0.2, 0.2])
          b.cyl(t * 0.5, t * 0.5, t * 0.17, ROPE, q[0], q[1] + o * t, 0.0, [o, 0, o * 2], { seg: 9 });
    });
  }
];
// same place and size as `word`. o: z, step, seed, cols, kinds (which makings to draw from), wild (how crooked)
export const scrap = (b, text, x, y, h, o = {}) => {
  const R = rnd((o.seed || 1) * 7919 + text.length * 131),
    R0 = b.R,
    mt = b.mt,
    cols = o.cols || HOT,
    kinds = o.kinds || [0, 4, 1, 2, 3, 6, 5],
    step = (o.step || 1.05) * 0.92,
    t = h * (o.t || 0.15),
    wild = o.wild ?? 1;
  b.R = R;
  let last = -1;
  [...text].forEach((c, i) => {
    if (!GLY[c]) return;
    let k = kinds[(i * 3 + (o.seed || 1)) % kinds.length];
    if (k === last) k = kinds[(kinds.indexOf(k) + 1) % kinds.length];
    last = k;
    const g = h * (1 + (R() - 0.5) * 0.16 * wild),
      S = strokes(c).map(p => p.map(q => [(q[0] - 0.38) * g * 0.85, (q[1] - 0.5) * g]));
    on(
      b,
      [x + i * h * step + h * 0.323, y + h * 0.5 + (R() - 0.5) * h * 0.1 * wild, o.z ?? 0.03],
      [0, 0, (R() - 0.5) * 0.2 * wild],
      () => MAKE[k](b, S, g, t, R, cols[(i * 2 + (o.seed || 1)) % cols.length])
    );
  });
  b.R = R0;
  b.mt = mt;
};
