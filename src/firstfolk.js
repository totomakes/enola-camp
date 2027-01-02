// The four animals who live in the First Camp, each melted into one skin and then dressed: clothes follow the body underneath.
// Body, head, arm and tail are separate pieces, hung from their joints in firstquest.js. z looks forward
import * as THREE from 'three';
import { MT } from './look.js';
import { TAU, on, made, plate } from './kit.js';
import { few, field, hit, hull as sheet, star } from './firstbits.js';
import { sculpt, ell, cap, chain, both, hue, blend, sm, fleck } from './sculpt.js';

const P = (b, f) => made(b, MT.PAINT, f),
  M = (b, f) => made(b, MT.METAL, f),
  W = (b, f) => made(b, MT.WOOD, f),
  C = (b, f) => made(b, MT.CLOTH, f),
  N = (b, f) => made(b, MT.PLAIN, f),
  GL = (b, f) => made(b, MT.GLASS, f),
  V = (...a) => new THREE.Vector3(...a),
  UP = V(0, 1, 0),
  hull = (b, f, nu, nv, col, o) => sheet(b, f, nu, nv, col, { whole: 1, ...o }),
  FUR = MT.FEATHER,
  lite = b => b.far || b.constructor.lite,
  cl = (v, a, c) => Math.min(c, Math.max(a, v));

export const FOLK = {
  ember: {
    n: 'Ember',
    fur: ['#cf5c1e', '#b64a16', '#e07c36'],
    pale: '#e2cca6',
    dark: '#3a221c',
    wear: '#2f7a62',
    iris: ['#e8a52c', '#7a3c10'],
    s: 1
  },
  pocket: {
    n: 'Pocket',
    fur: ['#8d8a96', '#716e7c', '#aaa7b2'],
    pale: '#f2ece0',
    dark: '#2c2833',
    wear: '#c8442e',
    iris: ['#5f9a8c', '#1f4440'],
    s: 1.05
  },
  ploop: {
    n: 'Captain Ploop',
    fur: ['#68a83e', '#4c8a34', '#8cc452'],
    pale: '#eee6a4',
    dark: '#26351c',
    wear: '#28568f',
    iris: ['#f0b52e', '#8a4a12'],
    frog: 1,
    s: 0.95
  },
  relish: {
    n: 'Relish',
    fur: ['#855132', '#6a3f28', '#a06a42'],
    pale: '#e2bd90',
    dark: '#2c1a14',
    wear: '#f4ead2',
    iris: ['#9a5a26', '#3c1c0c'],
    bear: 1,
    s: 1.22
  }
};

// ---- laying clothes and lines on the skin
const look = (a, e) => [Math.sin(a) * Math.cos(e), Math.sin(e), Math.cos(a) * Math.cos(e)];
// round the body: a = 0 is the front, +x comes next
// Cloth hangs: below F.hang it never goes further in than where it came from
const round = (F, a, y, off) => {
  const s = Math.sin(a),
    c = Math.cos(a),
    at = h => {
      const p = hit(F, [0, h, 0], [s, 0, c], off);
      return Math.hypot(p[0], p[2]);
    };
  let r = at(y);
  if (F.hang > y) for (let k = 1; k < 5; k++) r = Math.max(r, (0.985 - 0.012 * k) * at(y + ((F.hang - y) * k) / 4));
  return [s * r, y, c * r];
};

// ---- hair: one lock, thick at its root, that bends down and ends in a point
const lock = (b, p, d, len, w, col, o = {}) => {
  const D = V(...d).normalize(),
    up = V(...(o.up || [0, 1, 0])),
    S = D.clone().cross(up).normalize(),
    U = S.clone().cross(D).normalize(),
    n = few(b, 3, 2, 1),
    A = V(...p).addScaledVector(D, -len * 0.18);
  made(b, FUR, () =>
    hull(
      b,
      (u, v) => {
        const a = u * TAU,
          k = (1 - v) ** 0.8 * (0.72 + 1.1 * v),
          q = A.clone()
            .addScaledVector(D, len * 1.18 * v)
            .addScaledVector(U, (o.lift ?? 0.1) * len * Math.sin(v * 3) - (o.drop ?? 0.16) * len * v * v);
        return q
          .addScaledVector(S, Math.cos(a) * w * 0.5 * k)
          .addScaledVector(U, Math.sin(a) * w * 0.24 * k)
          .toArray();
      },
      4,
      n,
      (u, v) => (v > 0.66 && o.tip ? o.tip : col),
      { vary: 0.1, flip: 1 }
    )
  );
};
// ---- a coat: small tufts that lie on the skin like shingles, each one's point over the next one's root.
// F is the skin, core(p) the middle that p stands out from. Every tuft is { p, d: where it grows, l, w, h: how far its point stands off, c: its colour }
const coat = (b, F, core, L) => {
  const e = 0.004,
    slope = p => {
      const f = F(...p);
      return V(F(p[0] + e, p[1], p[2]) - f, F(p[0], p[1] + e, p[2]) - f, F(p[0], p[1], p[2] + e) - f).normalize();
    },
    rows = lite(b) ? [0, 0.5, 1] : [0, 0.36, 0.7, 1],
    wide = lite(b) ? [0.8, 0.95, 0] : [0.8, 1, 0.64, 0],
    col = new THREE.Color(),
    q = V(),
    m = V();
  L.forEach(({ p, d, l, w, h, c }, i) => {
    const n = slope(p),
      D = V(...d).addScaledVector(n, -V(...d).dot(n));
    if (D.lengthSq() < 1e-4) return;
    D.normalize();
    // where the skin turns away under it a tuft is short, and it follows the turn
    const over = k => {
        const a = V(...p)
            .addScaledVector(D, l * k)
            .toArray(),
          o = core(a);
        return slope(
          hit(
            F,
            o,
            a.map((v, j) => v - o[j]),
            0
          )
        );
      },
      bends = over(0.9);
    if (n.dot(bends) < 0.72) {
      l *= 0.5;
      h = Math.min(h, 0.008);
      bends.copy(over(0.9));
    }
    const S = n.clone().cross(D).normalize(),
      bend = 0.16 * Math.sin(i * 2.7),
      shade = 0.93 + 0.14 * ((i * 0.618) % 1),
      G = rows.map((y, j) =>
        [-1, 0, 1].map(x => {
          q.set(...p)
            .addScaledVector(D, l * (y - 0.12))
            .addScaledVector(S, w * (0.5 * x * wide[j] + bend * y * y));
          const a = [q.x, q.y, q.z],
            o = core(a),
            // the root and the sides go into the skin, the back of it and the point come out
            off = y === 1 ? h : x ? -0.005 + 0.55 * h * y : 0.0015 + h * Math.min(1, y * 1.25);
          return {
            p: V(
              ...hit(
                F,
                o,
                a.map((v, k) => v - o[k]),
                off
              )
            ),
            n: n
              .clone()
              .lerp(bends, y * 0.8)
              .addScaledVector(V(a[0] - o[0], a[1] - o[1], a[2] - o[2]).normalize(), 0.6)
              .addScaledVector(S, x * 0.75)
              .addScaledVector(D, 0.3 * y)
              // what hangs under the chin still gets light from the ground
              .addScaledVector(UP, 0.55 * Math.max(0, -n.y) + 0.12 * y)
              .normalize(),
            k: shade * (0.8 + 0.28 * y),
            l: [i * 0.37 + x * w * 0.5, i * 0.21 + y * l, i * 0.13]
          };
        })
      ),
      tri = (A, B, C) => {
        const T = [A, B, C];
        m.copy(B.p).sub(A.p).cross(q.copy(C.p).sub(A.p));
        if (m.lengthSq() < 1e-14) return;
        if (m.dot(A.n) + m.dot(B.n) + m.dot(C.n) < 0) T.reverse();
        for (const t of T) {
          q.copy(t.p);
          m.copy(t.n);
          if (b.m) (q.applyMatrix4(b.m), m.transformDirection(b.m));
          (c.length === 3 ? col.fromArray(c) : col.set(c)).multiplyScalar(t.k);
          b.p.push(q.x, q.y, q.z);
          b.c.push(col.r, col.g, col.b);
          b.f.push(0, 0);
          b.iw.push(b.w);
          b.n.push(m.x, m.y, m.z);
          b.l.push(...t.l, FUR);
        }
      };
    for (let j = 0; j < rows.length - 1; j++)
      for (const x of [0, 1]) {
        const [A, B, C, E] = [G[j][x], G[j][x + 1], G[j + 1][x], G[j + 1][x + 1]];
        tri(A, B, E);
        if (rows[j + 1] < 1) tri(A, E, C);
      }
  });
};
// places all over a ball, evenly: [how far round from the front, how high]
const spots = n =>
  Array.from({ length: n }, (_, i) => {
    const a = (i * 2.39996) % TAU;
    return [a > Math.PI ? a - TAU : a, Math.asin(1 - (2 * (i + 0.5)) / n)];
  });
// the fur of a head: from the cheeks and the brow it runs back and down. of(p, a, e) says what grows there
const mane = (b, F, G, tint, of) => {
  if (b.far) return;
  const L = [],
    n = 430;
  for (const [a, e] of spots(few(b, n, Math.round(n * 0.4), 0))) {
    const A = Math.abs(a);
    if (e < -0.95 || A < (e < 0 ? 1.28 + e * 1.05 : 1.28 + 0.2 * e)) continue;
    const p = hit(F, G, look(a, e)),
      t = of(p, A, e);
    if (!t) continue;
    const k = lite(b) ? 1.45 : 1;
    L.push({
      p,
      c: tint(
        p.map((v, i) => v + [p[0] * 0.5, -0.12, -0.3][i] * t.l),
        V(0, 0, 0)
      ),
      d: [p[0] * 1.1, (p[1] - 0.2) * 1.1 - 0.2, p[2] - 0.3 + 0.1],
      ...t,
      l: t.l * (0.88 + 0.24 * ((L.length * 0.618) % 1)) * (k > 1 ? 1.2 : 1),
      w: t.w * k
    });
  }
  coat(b, F, () => G, L);
};
// ---- a mouth: a dark crease between two lips, all of it grown out of the skin.
// line(t) gives [a, e] as seen from O, cols: above, below and the crease
const mouth = (b, F, O, line, m, k, [above, under, dark]) =>
  made(b, MT.WET, () => {
    const prof = [
      [0.011, -0.004],
      [0.0062, 0.0036],
      [0.0017, 0.0026],
      [0, 0.0012],
      [-0.0017, 0.0026],
      [-0.0074, 0.0044],
      [-0.014, -0.004]
    ].slice(lite(b) ? 1 : 0, lite(b) ? 6 : 7);
    hull(
      b,
      (u, v) => {
        const [a, e] = line(u),
          [a1, e1] = line(Math.min(1, u + 0.01)),
          [a0, e0] = line(Math.max(0, u - 0.01)),
          ta = (a1 - a0) * Math.cos(e),
          te = e1 - e0,
          l = Math.hypot(ta, te) || 1,
          [d, off] = prof[Math.round(v * (prof.length - 1))],
          thin = k * (0.06 + 0.94 * Math.min(1, 7 * Math.min(u, 1 - u)) ** 0.7),
          R = Math.hypot(...hit(F, O, look(a, e)).map((q, i) => q - O[i])),
          x = (d * thin) / R;
        return hit(
          F,
          O,
          look(a - ((te / l) * x) / Math.cos(e), e + (ta / l) * x),
          off > 0 ? off * (0.5 + 0.5 * thin) : off
        );
      },
      m,
      prof.length - 1,
      (u, v) => {
        const j = Math.floor(v * (prof.length - 1)) + (lite(b) ? 1 : 0);
        return j < 2 ? above : j < 4 ? dark : under;
      },
      { open: 1, vary: 0.02, flip: 1 }
    );
  });
// ---- an eye: a ball in its socket, an iris with a dark edge and a light lower half, and lids with a real rim
const eye = (b, p, r, [ya, pi, ro], iris, lid, o = {}) =>
  on(b, p, [0, ya, 0], () =>
    on(b, [0, 0, 0], [pi, 0, 0], () =>
      on(b, [0, 0, 0], [0, 0, ro], () => {
        const g = o.iris ?? 0.82,
          disc = (an, k, col, glow = 0, rot = [0, 0], n = few(b, 20, 12, 8)) =>
            b.add(
              new THREE.SphereGeometry(r * k, n, few(b, 5, 3, 2), 0, TAU, 0, an).rotateX(Math.PI / 2),
              col,
              [0, 0, 0],
              [rot[0], rot[1], 0],
              [1, 1, 1],
              0,
              glow,
              0
            );
        GL(b, () => {
          b.add(
            new THREE.SphereGeometry(r * 0.955, few(b, 18, 11, 7), few(b, 13, 8, 5)),
            o.white || '#f6eedc',
            [0, 0, 0]
          );
          const tw = [o.up ?? 0, o.in ?? 0];
          disc(g, 0.995, iris[1], 0, tw);
          disc(g * 0.86, 1.016, iris[0], 0.1, tw);
          if (!lite(b))
            disc(g * 0.66, 1.03, new THREE.Color(iris[0]).lerp(new THREE.Color('#fff2b0'), 0.45).getStyle(), 0.25, [
              tw[0] + g * 0.2,
              tw[1]
            ]);
          if (o.slot)
            // a frog's pupil lies down, and it follows the ball all the way round
            hull(
              b,
              (u, v) => {
                const a = Math.cos(u * TAU) * v * 0.6 + tw[1],
                  e = Math.sin(u * TAU) * v * 0.3 - tw[0];
                return [Math.sin(a) * Math.cos(e), Math.sin(e), Math.cos(a) * Math.cos(e)].map(q => q * r * 1.055);
              },
              few(b, 22, 14, 9),
              few(b, 4, 3, 2),
              '#0c0907',
              { vary: 0 }
            );
          else disc(g * 0.5, 1.05, '#0c0907', 0, tw);
          // (a frog's light sits at the corner of its pupil and does not cut into it)
          if (o.slot) disc(0.095, 1.075, '#ffffff', 1, [-0.3, 0.44], few(b, 10, 7, 5));
          else disc(0.17, 1.07, '#ffffff', 1, [-0.3, 0.26], few(b, 10, 7, 5));
          if (!lite(b) && !o.slot) disc(0.08, 1.065, '#dff0ff', 0.6, [0.34, -0.26], 7);
        });
        const am = o.wide ?? 1.18,
          c = o.corner ?? -0.06;
        for (const s of [1, -1]) {
          const E = s > 0 ? (o.open ?? 0.62) : (o.low ?? 0.5),
            e1 = s * 1.62,
            rows = few(b, 5, 3, 2);
          made(b, FUR, () =>
            hull(
              b,
              (u, v) => {
                const a = (u - 0.5) * 2 * am,
                  e0 = c + s * E * Math.max(0, 1 - Math.abs(u * 2 - 1) ** 2.3),
                  j = Math.round(v * rows),
                  k = j === 0 ? 0.99 : j === 1 ? 1.135 : 1.16 - 0.12 * ((j - 1) / (rows - 1)) ** 2,
                  t = j < 2 ? 0 : (j - 1) / (rows - 1),
                  e = e0 + (e1 - e0) * t + (j === 1 ? s * 0.03 : 0),
                  w = a * (1 + 0.1 * t);
                return [Math.sin(w) * Math.cos(e) * r * k, Math.sin(e) * r * k, Math.cos(w) * Math.cos(e) * r * k];
              },
              few(b, 14, 8, 5),
              rows,
              (u, v) => (v < 1 / rows ? (s > 0 ? o.lash || '#1e1210' : o.rim || '#5a3226') : lid[s > 0 ? 0 : 1]),
              { open: 1, flip: s > 0, vary: 0.02 }
            )
          );
        }
      })
    )
  );
// ---- an ear: a bent leaf with a back and a hollow front. p: its root, t: its tip, w: half its width
const ear = (b, p, t, w, face, back, inner, o = {}) => {
  const A = V(...p),
    B = V(...t),
    U = B.clone().sub(A),
    len = U.length(),
    Z = V(...face)
      .addScaledVector(U, -V(...face).dot(U) / (len * len))
      .normalize(),
    X = U.clone().normalize().cross(Z).normalize(),
    nv = few(b, 9, 5, 3),
    nu = few(b, 10, 6, 4),
    wd = v =>
      w *
        (o.blunt
          ? Math.sqrt(Math.max(0, 1 - Math.max(0, (v - 0.35) / 0.65) ** 2)) * (0.8 + 0.5 * v)
          : (1 - v ** 1.75) * (0.9 + 0.56 * v)) +
      0.0015,
    at = (u, v, z) =>
      A.clone()
        .addScaledVector(U, v)
        .addScaledVector(X, (u * 2 - 1) * wd(v))
        .addScaledVector(Z, z + (o.curl ?? 0.05) * len * Math.sin(v * 2.6))
        .toArray();
  made(b, FUR, () => {
    const dp = u => w * 0.5 * (1 - Math.abs(u * 2 - 1) ** 2);
    // behind, over the rim, and into the hollow
    hull(
      b,
      (u, v) => at(u, v, -dp(u) * (1 - v * 0.6) * 1.15),
      nu,
      nv,
      (u, v) => (v > (o.dip ?? 2) ? o.dipc : back),
      { open: 1, vary: 0.05 }
    );
    hull(
      b,
      (u, v) =>
        at(
          u,
          v,
          -dp(u) * (1 - v * 0.6) * 0.72 * sm(0, 0.24, Math.min(u, 1 - u)) + 0.006 * (1 - sm(0, 0.2, Math.min(u, 1 - u)))
        ),
      nu,
      nv,
      (u, v) => (Math.min(u, 1 - u) < 0.13 || v > 0.86 ? o.edge || back : inner),
      { open: 1, flip: 1, vary: 0.04 }
    );
  });
  // soft hair grows out of it
  for (let i = 0; i < few(b, 5, 2, 0); i++) {
    const s = i / 4 - 0.5,
      q = A.clone()
        .addScaledVector(U, 0.08 + 0.05 * (i % 2))
        .addScaledVector(X, s * w * 1.1)
        .addScaledVector(Z, 0.004);
    lock(
      b,
      q.toArray(),
      U.clone()
        .normalize()
        .addScaledVector(X, s * 0.7)
        .addScaledVector(Z, 0.34)
        .toArray(),
      len * (0.5 - 0.12 * Math.abs(s * 2)),
      w * 0.34,
      o.hair || '#f6e6cc',
      { up: Z.toArray(), drop: 0 }
    );
  }
};
// ---- cloth that lies on the body: a from a0 to a1, y from y0 (top) to y1, lifted by off
const wear = (b, F, [a0, a1], [y0, y1], nu, nv, col, o = {}) => {
  const A = (u, v) => {
      const p = typeof a0 === 'function' ? a0(v) : a0,
        q = typeof a1 === 'function' ? a1(v) : a1;
      return p + (q - p) * u;
    },
    Y = (u, v) => y0 + (y1 - y0) * v + (o.dy ? o.dy(u, v) : 0),
    off = (u, v) => (o.off ?? 0.014) + (o.fold ? o.fold(u, v) : 0),
    at = (u, v, k = 0) => round(F, A(u, v), Y(u, v), off(u, v) + k);
  made(b, o.mt ?? MT.CLOTH, () => {
    hull(b, (u, v) => at(u, v), nu, nv, col, { open: 1, vary: o.vary ?? 0.03 });
    if (o.loose) hull(b, (u, v) => at(u, v, -0.008), nu, nv, o.under || col, { open: 1, flip: 1, vary: 0.03 });
  });
  // a rolled hem round its edge
  const E = [],
    eu = few(b, nu, Math.ceil(nu / 2), 3),
    ev = few(b, nv, Math.ceil(nv / 2), 2);
  if (o.hem !== 0 && !b.far) {
    const line = pts => made(b, MT.CLOTH, () => b.tube(pts, o.hr ?? 0.0075, o.hr ?? 0.0075, o.hem, { per: 1 }));
    for (let i = 0; i <= eu; i++) E.push(at(i / eu, 1, 0.001));
    line(E);
    line(Array.from({ length: eu + 1 }, (_, i) => at(i / eu, 0, 0.001)));
    if (!o.closed) for (const u of [0, 1]) line(Array.from({ length: ev + 1 }, (_, i) => at(u, i / ev, 0.001)));
  }
  return at;
};
const belt = (b, F, y, off, r, col, o = {}) =>
  made(b, o.mt ?? MT.PLAIN, () => {
    const n = few(b, 30, 16, 10);
    hull(
      b,
      (u, v) => {
        const a = u * TAU,
          q = v * TAU,
          yy = (typeof y === 'function' ? y(a) : y) + Math.sin(q) * r,
          p = round(F, a, yy, off + Math.cos(q) * (o.t ?? r * 0.35));
        return p;
      },
      n,
      few(b, 6, 4, 3),
      col,
      { vary: 0.04, flip: 1 }
    );
  });
const button = (b, p, a, r, col) =>
  on(b, p, [0, a, 0], () => {
    M(b, () => {
      b.cyl(r, r * 0.86, r * 0.5, col, 0, 0, 0, [Math.PI / 2, 0, 0], { seg: few(b, 12, 7, 5) });
      if (!lite(b)) b.add(new THREE.TorusGeometry(r * 0.72, r * 0.16, 4, 12), col, [0, 0, r * 0.28]);
    });
  });
const stitches = (b, pts, col) => {
  if (lite(b)) return;
  const c = new THREE.CatmullRomCurve3(pts.map(p => V(...p))),
    n = Math.max(2, Math.round(c.getLength() / 0.026));
  C(b, () => {
    for (let i = 0; i < n; i++)
      b.beam(c.getPointAt((i + 0.2) / n).toArray(), c.getPointAt((i + 0.72) / n).toArray(), 0.0026, col, { seg: 3 });
  });
};

// ---- the shape under the clothes
const torso = o => {
  const c = o.fur[0],
    g = o.bear ? 1.14 : o.frog ? 1.04 : 1;
  return [
    ell([0, 0.4, -0.015], [0.222 * g, 0.235, 0.2 * g], c, 0.06),
    ell([0, 0.345, 0.045], [0.2 * g, 0.19, 0.185 * g], c, 0.06),
    cap([0, 0.56, -0.01], [0, 0.78, -0.005], 0.165, 0.115, c, 0.07),
    ...both([ell([0.15, 0.645, 0], [0.085, 0.085, 0.088], c, 0.06)])
  ];
};
const legs = o => {
  const c = o.fur[0],
    f = o.frog;
  return both([
    cap([0.12, 0.27, 0.0], [0.148, 0.12, 0.045], f ? 0.115 : 0.118, f ? 0.06 : 0.08, c, 0.05),
    cap([0.15, 0.1, 0.02], [0.158, 0.055, 0.085], 0.066, 0.06, c, 0.04),
    ell([0.165, 0.045, 0.125], [0.072, 0.046, 0.115], f ? c : o.dark, 0.03),
    ...(f
      ? [-1, 0, 1].flatMap(k => [
          cap(
            [0.168 + k * 0.03, 0.036, 0.17],
            [0.178 + k * 0.078, 0.022, 0.285 - Math.abs(k) * 0.03],
            0.027,
            0.017,
            c,
            0.02
          ),
          ell([0.18 + k * 0.082, 0.021, 0.292 - Math.abs(k) * 0.03], [0.027, 0.02, 0.027], o.fur[2], 0.012)
        ])
      : [-1, 0, 1].map(k =>
          ell([0.168 + k * 0.042, 0.034, 0.222 - Math.abs(k) * 0.016], [0.026, 0.03, 0.032], o.dark, 0.012)
        ))
  ]);
};
const shade = o => {
  const F = o.fur.map(hue),
    pale = hue(o.pale),
    dark = hue(o.dark);
  return { F, pale, dark };
};
const tufty = (x, y, z) =>
  0.0045 * Math.sin(x * 47 + Math.sin(y * 21) * 2) * Math.sin(y * 33 + z * 19) + 0.003 * Math.sin(z * 61 + y * 40);

export const ANIMAL = {
  body(b, o) {
    const T = torso(o),
      F = field(T),
      F2 = field([...T, ...legs(o)]),
      { F: fur, pale, dark } = shade(o);
    sculpt(b, [...T, ...legs(o)], few(b, 0.0215, 0.0215, 0.045), {
      box: [-0.34, -0.03, -0.32, 0.34, 0.84, 0.36],
      mt: o.frog ? MT.WET : FUR,
      bump: o.frog ? undefined : (x, y, z) => tufty(x, y, z) * sm(0.1, 0.2, y),
      paint: (p, n, c) => {
        const f = fleck(p[0] * 5, p[1] * 5, p[2] * 5);
        if (p[1] > 0.13 || o.frog) {
          blend(c, fur[2], 0.55 * sm(0.2, 1, f));
          blend(c, fur[1], 0.55 * sm(-0.2, -1, f) + 0.25 * sm(0.3, -0.8, n.y));
          blend(
            c,
            pale,
            sm(0.19, 0.13, Math.hypot(p[0] * 1.05, (p[1] - 0.46) * 0.5) + 0.012 * f) * sm(0.05, 0.12, p[2])
          );
        } else if (!o.frog) blend(c, dark, sm(0.17, 0.11, p[1] + 0.02 * f));
        if (o.frog) blend(c, fur[1], 0.8 * sm(0.75, 1, fleck(p[0] * 9 + 2, p[1] * 9, p[2] * 9)) * (p[2] < 0.1 ? 1 : 0));
      }
    });
    // hair where no cloth lies: chest, shoulders, back and hips
    if (!o.frog)
      for (const [a0, a1, y, n, col] of [
        [0, 0.5, 0.68, 4, [o.pale, o.pale]],
        [0.08, 0.5, 0.62, 4, [o.pale, o.pale]],
        [0, 0.42, 0.56, 4, [o.pale, o.pale]]
      ]) {
        const m = few(b, n, Math.ceil(n / 2), 0);
        for (let i = 0; i < m; i++)
          for (const s of [-1, 1]) {
            const a = s * (a0 + ((a1 - a0) * (i + 0.3)) / m),
              h = y + 0.02 * Math.sin(i * 2.7 + y * 20),
              p = round(y < 0.25 ? F2 : F, a, h, -0.004);
            lock(b, p, [Math.sin(a) * 0.42, -1, Math.cos(a) * 0.42], 0.075, 0.058, col[i % col.length], {
              up: [Math.sin(a), 0.15, Math.cos(a)]
            });
          }
      }
    if (!o.frog && !b.far) {
      const bare = !o.bear && !o.mask,
        n = few(b, bare ? 90 : 300, bare ? 30 : 100, 0),
        L = [];
      for (let i = 0; i < n; i++) {
        const y = bare ? 0.14 + (0.16 * i) / n : 0.14 + (0.6 * i) / n,
          a = ((i * 2.39996) % TAU) - Math.PI;
        if (!bare && Math.abs(a) < 0.95) continue;
        L.push({
          p: hit(F2, [0, y, 0], [Math.sin(a), 0, Math.cos(a)]),
          d: [0, -1, 0],
          l: few(b, 0.066, 0.1, 0),
          w: few(b, 0.054, 0.09, 0),
          h: 0.007,
          c: o.fur[i % 3]
        });
      }
      coat(b, F2, q => [0, q[1], 0], L);
    }
    F.hang = 0.68;
    CLOTHES[o.frog ? 'ploop' : o.bear ? 'relish' : o.mask ? 'pocket' : 'ember'](b, o, F);
  },
  head(b, o) {
    const was = b.m,
      big = new THREE.Matrix4().makeScale(1.13, 1.13, 1.13).setPosition(0, -0.012, 0);
    b.m = was ? was.clone().multiply(big) : big;
    HEADS[o.frog ? 'ploop' : o.bear ? 'relish' : o.mask ? 'pocket' : 'ember'](b, o);
    b.m = was;
  },
  arm(b, o) {
    const c = o.fur[0],
      d = o.frog ? c : o.dark,
      { F: fur, dark } = shade(o),
      blue = hue(o.wear);
    sculpt(
      b,
      [
        ell([0, 0.0, 0], [0.066, 0.068, 0.072], c, 0.03),
        cap([0.0, -0.01, 0], [0.004, -0.17, 0.002], 0.066, 0.056, c, 0.018),
        cap([0.004, -0.17, 0.002], [0.002, -0.315, 0.042], 0.056, 0.047, c, 0.018),
        ell([0.002, -0.372, 0.064], [0.04, 0.052, 0.05], d, 0.025),
        ...[-1, 0, 1].map(k =>
          cap(
            [-0.006, -0.4, 0.064 + k * 0.03],
            [-0.018, -0.442 + Math.abs(k) * 0.008, 0.072 + k * 0.036],
            0.0195,
            o.frog ? 0.014 : 0.0165,
            d,
            0.01
          )
        ),
        ...(o.frog
          ? [-1, 0, 1].map(k =>
              ell([-0.019, -0.448 + Math.abs(k) * 0.008, 0.073 + k * 0.038], [0.02, 0.018, 0.02], o.fur[2], 0.008)
            )
          : []),
        cap([-0.01, -0.36, 0.1], [-0.03, -0.395, 0.122], 0.019, 0.015, d, 0.014)
      ],
      few(b, 0.0172, 0.0172, 0.04),
      {
        box: [-0.11, -0.49, -0.11, 0.11, 0.11, 0.17],
        mt: o.frog ? MT.PLAIN : FUR,
        bump: o.frog ? (x, y) => (y > -0.3 ? 0.004 * Math.sin(y * 70 + x * 30) * sm(0, -0.16, y) : 0) : tufty,
        paint: (p, n, q) => {
          const f = fleck(p[0] * 6, p[1] * 6, p[2] * 6);
          if (o.frog) {
            if (p[1] > -0.315) (blend(q, blue, 1), blend(q, dark, 0.25 * sm(0.3, 1, -f)));
            return;
          }
          blend(q, fur[2], 0.5 * sm(0.2, 1, f) * sm(-0.32, -0.26, p[1]));
          blend(q, fur[1], 0.5 * sm(-0.2, -1, f));
          blend(q, dark, sm(-0.25, -0.3, p[1] + 0.014 * f));
        }
      }
    );
    if (o.frog) {
      // a wide cuff with gold on it
      on(b, [0.007, -0.3, 0.041], [0.28, 0, 0.08], () => {
        const prof = [
          [0.05, -0.034],
          [0.068, -0.03],
          [0.072, 0.024],
          [0.066, 0.034],
          [0.052, 0.03]
        ];
        C(b, () =>
          hull(
            b,
            (u, v) => [
              Math.cos(u * TAU) * prof[Math.round(v * 4)][0],
              prof[Math.round(v * 4)][1],
              Math.sin(u * TAU) * prof[Math.round(v * 4)][0]
            ],
            few(b, 18, 10, 7),
            4,
            (u, v) => (v < 0.3 || v > 0.55 ? '#e8b33c' : '#1d3f70')
          )
        );
        for (const k of [0, 1]) button(b, [0.071, -0.004, -0.016 + k * 0.032], Math.PI / 2, 0.009, '#e8b33c');
      });
    } else {
      const A = field([
          ell([0, 0.0, 0], [0.066, 0.068, 0.072], c, 0.03),
          cap([0.0, -0.01, 0], [0.004, -0.17, 0.002], 0.066, 0.056, c, 0.018),
          cap([0.004, -0.17, 0.002], [0.002, -0.315, 0.042], 0.056, 0.047, c, 0.018),
          ell([0.002, -0.372, 0.064], [0.04, 0.052, 0.05], d, 0.025)
        ]),
        mid = q => [0.003, q[1], 0.002 + Math.max(0, -q[1] - 0.17) * 0.276],
        n = few(b, 84, 26, 0);
      coat(
        b,
        A,
        mid,
        Array.from({ length: n }, (_, i) => {
          const y = 0.035 - 0.345 * ((i + 0.5) / n),
            a = i * 2.39996,
            m = mid([0, y, 0]);
          return {
            p: hit(A, m, [Math.sin(a), 0, Math.cos(a)]),
            d: [0, -1, y < -0.17 ? 0.28 : 0],
            l: few(b, 0.05, 0.07, 0),
            w: few(b, 0.036, 0.056, 0),
            h: 0.0045,
            c: y < -0.255 + 0.012 * Math.sin(i * 3) ? o.dark : o.fur[i % 3]
          };
        })
      );
    }
  },
  tail(b, o) {
    const { F: fur, pale, dark } = shade(o);
    if (o.bear) {
      sculpt(b, [ell([0, 0.06, -0.06], [0.07, 0.065, 0.065], o.fur[0], 0.02)], few(b, 0.018, 0.018, 0.04), {
        box: [-0.1, -0.03, -0.16, 0.1, 0.15, 0.04],
        mt: FUR,
        bump: tufty
      });
      const m = few(b, 26, 12, 0);
      coat(
        b,
        field([ell([0, 0.06, -0.06], [0.07, 0.065, 0.065], o.fur[0], 0.02)]),
        () => [0, 0.06, -0.06],
        spots(m * 2)
          .filter(([a]) => Math.abs(a) > 1.5)
          .map(([a, e], i) => {
            const u = look(a, e * 0.9);
            return {
              p: [u[0] * 0.07, 0.06 + u[1] * 0.065, -0.06 + u[2] * 0.065],
              d: [u[0] * 0.3, -0.5, -0.6],
              l: few(b, 0.045, 0.06, 0),
              w: few(b, 0.036, 0.055, 0),
              h: 0.008,
              c: o.fur[i % 3]
            };
          })
      );
      return;
    }
    const Q = [
        [0, 0.02, 0.05],
        [0, 0.0, -0.08],
        [0.01, 0.05, -0.2],
        [0.03, 0.18, -0.28],
        [0.045, 0.33, -0.275],
        [0.03, 0.45, -0.215],
        [0.0, 0.53, -0.15]
      ],
      R = o.mask ? [0.045, 0.06, 0.082, 0.09, 0.088, 0.074, 0.03] : [0.045, 0.065, 0.1, 0.122, 0.118, 0.08, 0.018],
      where = p => {
        let m = 9,
          t = 0;
        for (let i = 1; i < Q.length; i++) {
          const A = Q[i - 1],
            d = Q[i].map((v, j) => v - A[j]),
            k = cl(
              ((p[0] - A[0]) * d[0] + (p[1] - A[1]) * d[1] + (p[2] - A[2]) * d[2]) /
                (d[0] ** 2 + d[1] ** 2 + d[2] ** 2),
              0,
              1
            ),
            e = Math.hypot(...d.map((v, j) => A[j] + v * k - p[j]));
          if (e < m) ((m = e), (t = i - 1 + k));
        }
        return t / (Q.length - 1);
      },
      ring = t => (o.mask ? sm(0.08, 0.2, Math.sin(t * TAU * 3.5 + 0.6)) : 0);
    sculpt(b, chain(Q, R, o.fur[0], 0.05), few(b, 0.0215, 0.0215, 0.045), {
      box: [-0.18, -0.15, -0.49, 0.25, 0.63, 0.14],
      mt: FUR,
      bump: (x, y, z) => 1.6 * tufty(x, y * 0.6, z),
      paint: (p, n, c) => {
        const t = where(p),
          f = fleck(p[0] * 6, p[1] * 6, p[2] * 6);
        blend(c, fur[2], 0.5 * sm(0.2, 1, f));
        blend(c, fur[1], 0.5 * sm(-0.2, -1, f));
        if (o.mask) blend(c, dark, ring(t + 0.006 * f));
        else blend(c, pale, sm(0.66, 0.72, t + 0.035 * Math.sin(Math.atan2(p[0], p[2] + 0.25) * 5)));
      }
    });
    const T = field(chain(Q, R, o.fur[0], 0.05)),
      // the middle of the tail next to a place
      mid = q => {
        const t = where(q) * (Q.length - 1),
          k = Math.min(Q.length - 2, Math.floor(t));
        return Q[k].map((v, i) => v + (Q[k + 1][i] - v) * (t - k));
      },
      cv = new THREE.CatmullRomCurve3(Q.map(p => V(...p))),
      n = few(b, 122, 42, 0);
    coat(
      b,
      T,
      mid,
      Array.from({ length: n }, (_, i) => {
        const t = 0.12 + 0.85 * ((i + 0.5) / n),
          a = i * 2.39996,
          p = mid(cv.getPoint(t).toArray()),
          d = cv.getTangent(t),
          s = V(1, 0, 0).cross(d).normalize(),
          q = V(1, 0, 0)
            .addScaledVector(d, -d.x)
            .normalize()
            .multiplyScalar(Math.cos(a))
            .addScaledVector(s, Math.sin(a)),
          at = hit(T, p, q.toArray()),
          k = where(at);
        return {
          p: at,
          d: d.toArray(),
          l: few(b, 0.078, 0.11, 0),
          w: few(b, 0.056, 0.085, 0) * (t > 0.85 ? 0.75 : 1),
          h: 0.011,
          c: o.mask
            ? ring(k + 0.03) > 0.5
              ? o.dark
              : o.fur[i % 3]
            : k > 0.66 + 0.035 * Math.sin(a * 5)
              ? ['#f6e6c8', '#ecd6ae', '#fbeed6'][i % 3]
              : o.fur[i % 3]
        };
      })
    );
  }
};

// ------------------------------------------------------------ what they wear
const CLOTHES = {
  // he keeps the fire: a canvas waistcoat with burnt spots, a belt with tinder, and a scarf somebody knitted too long
  ember(b, o, F) {
    const op = v => 0.62 - 0.3 * Math.sin(Math.min(1, v * 1.15) * Math.PI * 0.5) + 0.1 * v * v,
      at = wear(
        b,
        F,
        [op, v => TAU - op(v)],
        [0.715, 0.285],
        few(b, 36, 20, 12),
        few(b, 14, 8, 5),
        (u, v) => (v > 0.93 ? '#24604d' : o.wear),
        {
          off: 0.014,
          fold: (u, v) => 0.016 * v + 0.007 * Math.sin(u * 34 + Math.sin(v * 5)) * v,
          loose: 1,
          under: '#d9a24a',
          hem: '#e0b04a',
          dy: (u, v) => -0.045 * v * Math.cos(u * TAU)
        }
      );
    // breast pocket with matches in it, a patch, toggles
    const pk = wear(b, F, [0.78, 1.16], [0.5, 0.4], few(b, 6, 4, 2), 3, '#3f957a', {
      off: 0.031,
      hem: '#e0b04a',
      hr: 0.005
    });
    for (let i = 0; i < 3; i++) {
      const p = pk(0.25 + i * 0.25, 0, -0.006);
      W(b, () =>
        b.beam([p[0], p[1] - 0.03, p[2]], [p[0] * 1.02, p[1] + 0.045 + 0.01 * i, p[2] * 1.01], 0.005, '#e8c890', {
          seg: 5
        })
      );
      P(b, () => b.blob(0.0085, '#d8402f', p[0] * 1.02, p[1] + 0.05 + 0.01 * i, p[2] * 1.01, [1, 1.4, 1]));
    }
    wear(b, F, [-1.05, -0.72], [0.42, 0.33], 4, 3, '#c8442e', { off: 0.033, hem: '#f4e2b0', hr: 0.0045 });
    for (let i = 0; i < 2; i++) button(b, at(0.012, 0.52 + i * 0.16, 0.008), 0.5, 0.014, '#e0b04a');
    belt(b, F, 0.3, 0.032, 0.022, '#6a3e24');
    M(b, () => {
      const p = round(F, 0.05, 0.3, 0.046);
      b.add(new THREE.TorusGeometry(0.026, 0.006, 5, few(b, 14, 8, 6)), '#e0b04a', p, [0, 0.05, 0], [1.1, 0.9, 1]);
      b.beam([p[0] - 0.02, p[1], p[2] + 0.002], [p[0] + 0.026, p[1], p[2] + 0.006], 0.004, '#c8923c', { seg: 5 });
    });
    // tinder pouch on the belt
    const q = round(F, -0.62, 0.255, 0.05);
    on(b, q, [0, -0.62, 0.05], () => {
      N(b, () => {
        b.blob(0.052, '#8a5230', 0, -0.012, 0, [1, 1.05, 0.6]);
        b.add(
          new THREE.SphereGeometry(0.054, few(b, 14, 8, 6), few(b, 7, 4, 3), 0, TAU, 0, 1.45),
          '#6a3e24',
          [0, -0.002, 0.002],
          [0.25, 0, 0],
          [1.04, 1, 0.66]
        );
      });
      button(b, [0, -0.008, 0.038], 0, 0.009, '#e0b04a');
      W(b, () => b.beam([0.03, 0.03, -0.005], [0.048, 0.085, 0.0], 0.007, '#c99a62', { seg: 5 }));
    });
    // the scarf goes round twice, close to the neck; its ribs are knitted
    const neck = field([cap([0, 0.5, -0.01], [0, 0.78, -0.005], 0.17, 0.11, '#fff', 0.01)]);
    const nr = few(b, 64, 30, 14),
      st = a => (Math.floor((a / TAU) * 9 + 0.3) % 2 ? '#e8b23e' : '#2c8a6a');
    for (const [y, r, off, ph] of [
      [0.728, 0.052, 0.034, 0.4],
      [0.79, 0.046, 0.034, 2.2]
    ])
      C(b, () =>
        hull(
          b,
          (u, v) => {
            const a = u * TAU,
              q = v * TAU,
              k = 1 + 0.085 * (Math.round(u * nr) % 2),
              yy = y + 0.016 * Math.sin(a + ph) - 0.024 * Math.cos(a),
              c = round(neck, a, yy, off);
            const l = Math.hypot(c[0], c[2]) + Math.cos(q) * r * 0.82 * k;
            return [Math.sin(a) * l, yy + Math.sin(q) * r * k, Math.cos(a) * l];
          },
          nr,
          few(b, 8, 6, 4),
          u => st(u * TAU + ph),
          { flip: 1, vary: 0.04 }
        )
      );
    // the long end
    const ends = (a, y0, y1, w, k) => {
      const n = few(b, 18, 9, 5),
        f = (u, v) => {
          const y = y0 + (y1 - y0) * v,
            p = round(
              F,
              a + (u - 0.5) * w + 0.05 * Math.sin(v * 5),
              y,
              0.048 + 0.006 * (Math.round(v * n) % 2) + 0.012 * Math.sin(v * 6)
            );
          return p;
        };
      C(b, () => {
        hull(b, f, 4, n, (u, v) => (Math.floor(v * 6 + k) % 2 ? '#e8b23e' : '#2c8a6a'), { open: 1, vary: 0.04 });
        hull(b, (u, v) => f(u, v).map((q, i) => (i === 1 ? q : q * 0.93)), 4, n, '#256e56', { open: 1, flip: 1 });
        for (const u of [0, 1])
          b.tube(
            Array.from({ length: 6 }, (_, i) => f(u, i / 5).map((q, j) => (j === 1 ? q : q * 0.966))),
            0.009,
            0.009,
            '#2c8a6a',
            { per: 1 }
          );
        for (let i = 0; i < few(b, 6, 3, 0); i++) {
          const p = f((i + 0.3) / few(b, 6, 3), 1);
          b.tube(
            [p, [p[0] * 1.01, p[1] - 0.03, p[2] * 1.005], [p[0] + 0.006 * Math.sin(i * 3), p[1] - 0.058, p[2]]],
            0.006,
            0.004,
            i % 2 ? '#e8b23e' : '#2c8a6a',
            { per: 1 }
          );
        }
      });
    };
    ends(0.36, 0.7, 0.4, 0.36, 0);
    ends(0.1, 0.7, 0.53, 0.33, 1);
    C(b, () => {
      const p = round(neck, 0.25, 0.7, 0.085);
      b.blob(0.05, '#e8b23e', ...p, [1.1, 0.95, 0.8], { rough: 0.05 });
    });
  },
  // her name is what she wears: pockets
  pocket(b, o, F) {
    const top = v => 0.5 + 0.9 * sm(0.22, 0.5, v) + 0.1 * v,
      wd = v => -top(v),
      at = wear(b, F, [wd, top], [0.69, 0.17], few(b, 26, 15, 9), few(b, 18, 10, 6), o.wear, {
        off: 0.014,
        fold: (u, v) => 0.02 * sm(0.45, 1, v) + 0.007 * Math.sin(u * 26 + v * 3) * sm(0.5, 1, v),
        loose: 1,
        under: '#8f2c20',
        hem: '#e8b23e'
      });
    const pockets = [
      [0.44, 0.63, -0.3, 0.3, '#e8b23e'],
      [0.3, 0.43, -1.05, -0.42, '#2f8a80'],
      [0.27, 0.41, 0.36, 1.05, '#e07a34'],
      [0.25, 0.37, -0.3, 0.24, '#3f6a9a'],
      [0.19, 0.27, 0.5, 0.95, '#f2e4bf']
    ];
    const P0 = pockets.slice(0, few(b, 5, 4, 2)).map(([y1, y0, a0, a1, c]) =>
      wear(b, F, [a0, a1], [y0, y1], few(b, 7, 4, 2), 3, c, {
        off: 0.036,
        fold: (u, v) => 0.012 * Math.sin(u * 3.14) * Math.sin(v * 2.4 + 0.5),
        hem: '#7a281c',
        hr: 0.005
      })
    );
    for (const q of P0.slice(0, 4))
      stitches(b, [q(0.1, 0.16, 0.004), q(0.5, 0.18, 0.004), q(0.9, 0.16, 0.004)], '#fff0d0');
    // what is in them today
    const stick = (q, u, fn) => on(b, q(u, 0, -0.008), [0, 0, 0], fn);
    stick(P0[0], 0.3, () => {
      M(b, () => {
        b.beam([0, -0.05, 0], [-0.006, 0.05, 0.003], 0.0055, '#d6cebe', { seg: 6 });
        b.blob(0.022, '#d6cebe', -0.008, 0.072, 0.004, [0.85, 1.2, 0.35]);
      });
    });
    stick(P0[0], 0.66, () => {
      W(b, () => b.beam([0, -0.05, 0], [0.012, 0.058, 0], 0.0075, '#3f8fa0', { seg: 6 }));
      N(b, () => b.add(new THREE.ConeGeometry(0.0075, 0.02, 6), '#f0d8a8', [0.0135, 0.067, 0], [0, 0, -0.1]));
    });
    if (P0[2])
      stick(P0[2], 0.45, () => {
        P(b, () => b.beam([0, -0.05, 0], [0.01, 0.035, 0.004], 0.013, '#e8b23e', { seg: 8 }));
        M(b, () => b.beam([0.01, 0.035, 0.004], [0.018, 0.1, 0.006], 0.0045, '#cfc7b6', { seg: 5 }));
      });
    if (P0[1]) stick(P0[1], 0.5, () => on(b, [0, 0.014, 0.006], [0, -0.7, 0.3], () => star(b, 0.036, '#f4d25a', 0)));
    if (P0[3] && !lite(b))
      stick(P0[3], 0.5, () =>
        C(b, () =>
          hull(
            b,
            (u, v) => [
              (u - 0.5) * 0.07 * (1 - 0.3 * v),
              -0.02 + 0.06 * v + 0.01 * Math.sin(u * 9),
              0.006 * Math.sin(u * 12)
            ],
            5,
            3,
            (u, v) => (Math.floor(u * 5) % 2 ? '#f6ecd4' : '#e07a8a'),
            { open: 1 }
          )
        )
      );
    // straps cross on the back, a belt ties behind
    for (const s of [-1, 1]) {
      const over = z => hit(F, [s * 0.118, 0.5, z], [0, 1, 0], 0.012),
        L = [
          round(F, s * 0.44, 0.665, 0.014),
          round(F, s * 0.5, 0.705, 0.013),
          over(0.085),
          over(0.04),
          over(-0.01),
          over(-0.06),
          round(F, s * 2.55, 0.69, 0.013),
          round(F, s * 2.72, 0.62, 0.013),
          round(F, s * 2.95, 0.54, 0.013),
          round(F, s * 3.2, 0.46, 0.013),
          round(F, s * 3.45, 0.385, 0.013)
        ];
      C(b, () =>
        b.tube(lite(b) ? L.filter((_, i) => i % 2 === 0) : L, 0.0145, 0.0145, '#a83522', { per: few(b, 2, 1, 1) })
      );
      button(b, at(s > 0 ? 0.93 : 0.07, 0.035, 0.012), s * 0.45, 0.016, '#e8b23e');
    }
    belt(b, F, a => 0.375 + 0.01 * Math.cos(a), 0.016, 0.014, '#7a281c', { mt: MT.CLOTH });
    const k = round(F, Math.PI, 0.385, 0.03);
    C(b, () => {
      b.blob(0.026, '#7a281c', ...k);
      for (const s of [-1, 1]) {
        b.add(
          new THREE.TorusGeometry(0.034, 0.01, 5, few(b, 12, 8, 6)),
          '#7a281c',
          [k[0] + s * 0.04, k[1] + 0.008, k[2] - 0.006],
          [0, 0, 0],
          [1.1, 0.7, 1]
        );
        b.tube(
          [k, [k[0] + s * 0.03, k[1] - 0.06, k[2] - 0.02], [k[0] + s * 0.045, k[1] - 0.13, k[2] - 0.01]],
          0.011,
          0.008,
          '#7a281c',
          { per: 1 }
        );
      }
    });
  },
  // a captain's coat, a size too big
  ploop(b, o, F) {
    const op = v => 0.06 + 0.5 * sm(0.55, 1, v),
      at = wear(
        b,
        F,
        [op, v => TAU - op(v)],
        [0.75, 0.2],
        few(b, 40, 22, 13),
        few(b, 16, 9, 6),
        (u, v) => (v > 0.94 ? '#e8b33c' : o.wear),
        {
          off: 0.016,
          fold: (u, v) => 0.06 * sm(0.5, 1, v) + 0.012 * Math.sin(u * 44) * sm(0.55, 1, v),
          loose: 1,
          under: '#c8442e',
          hem: '#e8b33c',
          hr: 0.008
        }
      );
    // the front laps over, with a red facing turned back at the chest
    wear(b, F, [-0.34, 0.1], [0.7, 0.42], few(b, 8, 5, 3), few(b, 8, 5, 3), o.wear, {
      off: 0.027,
      hem: '#e8b33c',
      hr: 0.006
    });
    for (const s of [-1, 1])
      C(b, () => {
        const f = (u, v) => {
          const w = (0.62 * (1 - v) ** 0.75 + 0.03) * (v > 0.28 && v < 0.42 ? 0.78 : 1),
            a = s * (0.02 + w * u),
            y = 0.758 - 0.25 * v - 0.035 * u * (1 - v);
          return round(F, a, y, 0.034 + 0.014 * u * (1 - v));
        };
        hull(b, f, 5, few(b, 9, 5, 3), (u, v) => (u > 0.8 ? '#e8b33c' : '#c8442e'), { open: 1, flip: s < 0 });
      });
    // collar stands up round the neck
    C(b, () => {
      const f = (u, v) => {
        const a = 0.3 + u * (TAU - 0.6),
          p = round(F, a, 0.755, 0.03 + 0.035 * v);
        return [p[0], 0.735 + 0.062 * v, p[2]];
      };
      hull(b, f, few(b, 26, 14, 9), 3, (u, v) => (v > 0.66 ? '#e8b33c' : '#1d3f70'), { open: 1 });
      hull(b, (u, v) => f(u, v).map((q, i) => (i === 1 ? q : q * 0.95)), few(b, 26, 14, 9), 3, '#c8442e', {
        open: 1,
        flip: 1
      });
    });
    for (let i = 0; i < 3; i++)
      for (const a of [-0.28, 0.24]) button(b, round(F, a, 0.575 - i * 0.07, 0.036), a, 0.0165, '#f0c04a');
    // belt with a big buckle, and a medal made from a bottle top
    belt(b, F, 0.4, 0.034, 0.022, '#4a2c1c');
    M(b, () => {
      const p = round(F, 0, 0.4, 0.05);
      b.add(new THREE.TorusGeometry(0.032, 0.007, 4, 4, TAU), '#f0c04a', p, [0, 0, Math.PI / 4], [1.1, 1, 1]);
    });
    on(b, round(F, 0.62, 0.6, 0.03), [0, 0.62, 0], () => {
      C(b, () =>
        plate(
          b,
          [
            [-0.02, 0],
            [0, -0.014],
            [0.02, 0],
            [0.02, 0.055],
            [-0.02, 0.055]
          ],
          0,
          0.006,
          '#e07a34'
        )
      );
      M(b, () =>
        b.cyl(0.026, 0.028, 0.008, '#dfe6e8', 0, -0.03, 0.006, [Math.PI / 2, 0, 0], { seg: few(b, 16, 9, 6) })
      );
      on(b, [0, -0.03, 0.011], 0, () => star(b, 0.018, '#c8442e', 0));
    });
    // gold on his shoulders
    for (const s of [-1, 1])
      on(b, [s * 0.205, 0.742, 0.0], [0, s > 0 ? 0 : Math.PI, 0], () =>
        on(b, [0, 0, 0], [0, 0, -0.42], () => {
          C(b, () => {
            b.add(
              new THREE.SphereGeometry(0.072, few(b, 18, 10, 7), few(b, 6, 4, 2), 0, TAU, 0, 1.5),
              '#e8b33c',
              [0.012, -0.018, 0],
              [0, 0, 0],
              [1.05, 0.5, 1.1]
            );
            for (let i = 0; i < few(b, 11, 6, 3); i++) {
              const a = -1.45 + (i * 2.9) / (few(b, 11, 6, 3) - 1),
                x = 0.012 + Math.cos(a) * 0.072,
                z = Math.sin(a) * 0.077;
              b.tube(
                [
                  [x, -0.016, z],
                  [x + 0.012 * Math.cos(a), -0.04, z * 1.06],
                  [x + 0.008 * Math.cos(a), -0.07, z * 1.05]
                ],
                0.0085,
                0.007,
                i % 2 ? '#f0c04a' : '#d89c2c',
                { per: 1 }
              );
            }
          });
        })
      );
    void at;
  },
  // the cook: an apron that has seen a lot of mustard
  relish(b, o, F) {
    const top = v => 0.56 + 0.85 * sm(0.24, 0.5, v) + 0.06 * v,
      at = wear(
        b,
        F,
        [v => -top(v), top],
        [0.66, 0.15],
        few(b, 28, 16, 9),
        few(b, 18, 10, 6),
        (u, v) => (v > 0.88 && v < 0.94 ? '#c8442e' : Math.abs(u - 0.5) > 0.47 ? '#e6d8b8' : o.wear),
        {
          off: 0.014,
          fold: (u, v) => 0.024 * sm(0.45, 1, v) + 0.01 * Math.sin(u * 24 + v * 2) * sm(0.5, 1, v),
          loose: 1,
          under: '#d9caa4',
          hem: '#c8442e'
        }
      );
    // one wide pocket with a ladle and a cloth in it
    const pk = wear(b, F, [-0.55, 0.42], [0.37, 0.25], few(b, 10, 6, 3), 3, '#e9dcba', {
      off: 0.046,
      fold: (u, v) => 0.01 * Math.sin(u * 3.14) * Math.sin(v * 2 + 0.6),
      hem: '#c8442e',
      hr: 0.006
    });
    stitches(b, [pk(0.53, 0.1, 0.004), pk(0.53, 0.5, 0.004), pk(0.53, 0.95, 0.004)], '#c8442e');
    on(b, pk(0.76, 0, -0.008), [0, 0.2, -0.1], () => {
      W(b, () =>
        b.tube(
          [
            [0, -0.07, 0],
            [0, 0.04, 0.002],
            [0.006, 0.1, 0.006]
          ],
          0.0085,
          0.0075,
          '#c99a62',
          { per: 1 }
        )
      );
      W(b, () => b.blob(0.032, '#d9aa72', 0.01, 0.132, 0.01, [0.85, 1.15, 0.42]));
    });
    C(b, () => {
      const f = (u, v) => {
        const p = pk(0.1 + 0.28 * u, 0, 0.012 + 0.006 * Math.sin(u * 15));
        return [p[0], p[1] + 0.02 - 0.085 * v - 0.012 * Math.sin(u * 7), p[2] + 0.008 * Math.sin(v * 3)];
      };
      hull(
        b,
        f,
        few(b, 7, 4, 3),
        4,
        (u, v) => (Math.floor(u * 7) % 2 === Math.floor(v * 4) % 2 ? '#3f8fa0' : '#f4ead2'),
        { open: 1 }
      );
    });
    // mustard, ketchup, and a patch over a burn
    for (const [a, y, r, c] of [
      [0.42, 0.52, 0.026, '#e0a52a'],
      [0.56, 0.48, 0.013, '#e0a52a'],
      [-0.3, 0.55, 0.02, '#b8321f'],
      [0.7, 0.31, 0.03, '#b8321f'],
      [-0.85, 0.3, 0.022, '#7a9a3a']
    ].slice(0, few(b, 5, 3, 0)))
      P(b, () => {
        const n = few(b, 13, 8, 6),
          f = (u, v) => {
            const q = u * TAU,
              k = r * (1 - v) * (1 + 0.25 * Math.sin(q * 3 + a * 9));
            return round(
              F,
              a + (Math.cos(q) * k) / 0.25,
              y + Math.sin(q) * k * (Math.sin(q) < -0.8 ? 1.7 : 1),
              0.0185 + 0.024 * sm(0.43, 0.15, y)
            );
          };
        hull(b, f, n, 1, c, { flip: 1 });
      });
    wear(b, F, [-0.62, -0.28], [0.5, 0.42], 4, 3, '#3f8fa0', { off: 0.021, hem: '#f4ead2', hr: 0.004 });
    // strings
    belt(b, F, a => 0.4 + 0.012 * Math.cos(a), 0.016, 0.012, '#c8442e', { mt: MT.CLOTH });
    // red neckerchief with white dots, tied at the side
    const nk = few(b, 30, 16, 10);
    C(b, () => {
      hull(
        b,
        (u, v) => {
          const a = u * TAU,
            y = 0.79 - v * (0.07 + 0.105 * Math.max(0, Math.cos(a - 0.15)) ** 3),
            p = round(F, a, y, 0.022 + 0.02 * Math.sin(v * 3) + 0.005 * Math.sin(a * 11) * v);
          return p;
        },
        nk,
        few(b, 7, 4, 3),
        '#c8342a',
        {}
      );
      b.blob(0.03, '#c8342a', ...round(F, 0.75, 0.76, 0.045), [1, 0.9, 0.9]);
      for (const s of [0, 1]) {
        const p = round(F, 0.8 + s * 0.16, 0.755, 0.05);
        hull(
          b,
          (u, v) => [
            p[0] + (0.02 + 0.045 * v) * (s ? 1 : 0.35) + (u - 0.5) * 0.045 * v,
            p[1] - 0.075 * v + 0.01 * u,
            p[2] + 0.012 * Math.sin(v * 4 + u * 3)
          ],
          3,
          4,
          '#c8342a',
          { open: 1 }
        );
      }
    });
    if (!lite(b))
      P(b, () => {
        for (let i = 0; i < 13; i++) {
          const a = i * 0.48,
            v = 0.35 + 0.35 * (i % 2),
            y = 0.79 - v * (0.07 + 0.105 * Math.max(0, Math.cos(a - 0.15)) ** 3),
            p = round(F, a, y, 0.026 + 0.02 * Math.sin(v * 3) + 0.005 * Math.sin(a * 11) * v);
          b.blob(0.0085, '#fff4de', ...p, [Math.abs(Math.cos(a)) * 0.6 + 0.4, 1, Math.abs(Math.sin(a)) * 0.6 + 0.4]);
        }
      });
    void at;
  }
};

// ------------------------------------------------------------ heads
// mouth and nose, laid on the muzzle. O is the middle of the muzzle
const snout = (b, F, O, o, { nose, ny, w, up, lip = '#3a1c18', e0 = -0.5 }) => {
  const n = hit(F, O, [0, ny, 1], -0.006);
  made(b, MT.WET, () => {
    const q = few(b, 18, 11, 7);
    // wide above, narrow below, with two nostrils that open to the sides
    hull(
      b,
      (u, v) => {
        const a = u * TAU,
          e = (v - 0.5) * Math.PI,
          x = Math.cos(a) * Math.cos(e),
          y = Math.sin(e),
          z = Math.sin(a) * Math.cos(e);
        return [n[0] + x * nose * 1.3 * (1 + 0.28 * y), n[1] + y * nose * 0.82, n[2] + z * nose * 0.8 + 0.1 * nose * y];
      },
      q,
      few(b, 10, 6, 4),
      (u, v) => (v > 0.72 && Math.sin(u * TAU) > 0 ? '#5a4440' : '#1d1314'),
      { vary: 0.01 }
    );
  });
  if (!b.far)
    N(b, () => {
      for (const s of [-1, 1])
        b.blob(
          nose * 0.24,
          '#050304',
          n[0] + s * nose * 0.55,
          n[1] - nose * 0.12,
          n[2] + nose * 0.66,
          [1.25, 0.8, 0.5],
          { rough: 0 }
        );
    });
  const line = (a, e, off = 0.0012) => hit(F, O, look(a, e), off),
    m = few(b, 9, 5, 3);
  N(b, () => {
    b.tube([[n[0], n[1] - nose * 0.6, n[2] + nose * 0.3], line(0, (ny + e0) * 0.5), line(0, e0)], 0.0032, 0.0026, lip, {
      per: 1
    });
  });
  mouth(
    b,
    F,
    O,
    u => {
      const t = u * 2 - 1,
        k = Math.abs(t);
      return [w * t, e0 - 0.16 * Math.sin(k * Math.PI) * (1 - k * 0.5) + up * k ** 2.2];
    },
    m * 2,
    o.bear ? 0.9 : 0.8,
    [o.pale, o.lip || '#c07a68', lip]
  );
};
const whiskers = (b, F, O, col = '#fff6e6') => {
  if (lite(b)) return;
  N(b, () => {
    for (const s of [-1, 1])
      for (let i = 0; i < 3; i++) {
        const p = hit(F, O, look(s * 0.85, 0.02 - i * 0.16), -0.003);
        b.tube(
          [
            p,
            [p[0] + s * 0.075, p[1] + 0.022 - i * 0.018, p[2] + 0.02],
            [p[0] + s * 0.155, p[1] + 0.012 - i * 0.034, p[2] - 0.012]
          ],
          0.0021,
          0.0007,
          col,
          { per: 2 }
        );
        b.blob(0.0035, '#6a4a3c', ...p, [1, 1, 1], { rough: 0 });
      }
  });
};
// what stands up on top
const crest = (b, F, O, o, n, len) => {
  for (let i = 0; i < few(b, n, Math.ceil(n / 2), 0); i++) {
    const x = (i - (n - 1) / 2) * 0.16,
      k = look(x * 1.3, 1.25 - 0.13 * (i % 3)),
      p = hit(F, O, k, -0.005);
    lock(b, p, [x * 1.4 + 0.15, 0.75, -0.75 + 0.2 * (i % 2)], len * (1 - 0.35 * Math.abs(x)), 0.045, o.fur[i % 3], {
      up: [0, 0.5, 1],
      drop: -0.15
    });
  }
};
const furry = (o, S, h, box, paint) => (b, F) => {
  const { F: fur, pale, dark } = shade(o);
  sculpt(b, S, h, {
    box,
    mt: FUR,
    bump: (x, y, z) => 0.7 * tufty(x, y, z) * sm(0.16, 0.05, z),
    paint: (p, n, c) => {
      const f = fleck(p[0] * 6, p[1] * 6, p[2] * 6);
      blend(c, fur[2], 0.5 * sm(0.2, 1, f) + 0.2 * sm(0.5, 1, n.y));
      blend(c, fur[1], 0.45 * sm(-0.2, -1, f));
      paint(p, n, c, f, { fur, pale, dark });
    }
  });
  // the colour the coat has at a place, for the tufts that grow there
  return (p, n) => {
    const c = [...fur[0]];
    paint(p, n, c, fleck(p[0] * 6, p[1] * 6, p[2] * 6), { fur, pale, dark });
    return c;
  };
};
const HEADS = {
  ember(b, o) {
    const c = o.fur[0],
      S = [
        ell([0, 0.215, -0.02], [0.195, 0.172, 0.182], c, 0.06),
        ...both([ell([0.112, 0.15, 0.035], [0.108, 0.086, 0.098], c, 0.05)]),
        ell([0, 0.06, -0.01], [0.13, 0.08, 0.12], c, 0.05),
        cap([0, 0.165, 0.11], [0, 0.128, 0.275], 0.083, 0.036, c, 0.05),
        ell([0, 0.1, 0.17], [0.05, 0.028, 0.085], c, 0.03),
        cap([0, 0.255, 0.13], [0, 0.17, 0.225], 0.034, 0.03, c, 0.04),
        ...both([
          cap([0.042, 0.292, 0.145], [0.135, 0.288, 0.105], 0.024, 0.02, c, 0.03),
          ell([0.099, 0.232, 0.15], [0.048, 0.04, 0.034], c, 0.02, { cut: 1 })
        ])
      ],
      F = field(S),
      O = [0, 0.14, 0.14],
      G = [0, 0.18, 0];
    const tint = furry(
      o,
      S,
      few(b, 0.0158, 0.0178, 0.036),
      [-0.26, -0.05, -0.24, 0.26, 0.43, 0.36],
      (p, n, q, f, t) => {
        const x = Math.abs(p[0]),
          // white from the cheeks to the nose, with a tongue of orange down the bridge
          k =
            sm(0.008, -0.012, p[1] - (0.158 + 0.055 * sm(0.07, 0.2, x) - 0.02 * sm(0.14, 0.28, p[2]) + 0.006 * f)) *
            sm(-0.07, 0.0, p[2]);
        blend(q, t.pale, k);
        blend(q, t.pale, 0.9 * sm(0.022, 0.012, Math.hypot((x - 0.075) * 0.55, p[1] - 0.318)) * sm(0.08, 0.12, p[2]));
        blend(q, t.fur[1], 0.6 * sm(0.03, 0.01, x) * sm(0.24, 0.3, p[1]));
        blend(q, t.dark, 0.55 * sm(0.07, 0.05, Math.hypot(x - 0.1, p[1] - 0.232)) * sm(0.05, 0.1, p[2]));
      }
    )(b, F);
    for (const s of [-1, 1]) {
      eye(b, [s * 0.098, 0.234, 0.121], 0.044, [s * 0.42, -0.02, s * 0.16], o.iris, ['#c9581f', '#f0d8b4'], {
        in: -s * 0.2,
        open: 0.66,
        low: 0.46
      });
      ear(b, [s * 0.118, 0.315, -0.025], [s * 0.178, 0.525, -0.045], 0.072, [s * 0.35, 0, 1], o.fur[1], '#6a3a34', {
        dip: 0.55,
        dipc: o.dark,
        edge: '#3a221c'
      });
    }
    snout(b, F, O, o, { nose: 0.032, ny: 0.03, w: 1.0, up: 0.42, e0: -0.42 });
    whiskers(b, F, O);
    mane(b, F, G, tint, (p, a, e) => {
      const side = sm(-0.11, -0.01, p[2]) * sm(0.24, 0.16, p[1]);
      return {
        l: 0.052 + 0.042 * side,
        w: 0.036 + 0.004 * side,
        h: 0.007 + 0.027 * side
      };
    });
    crest(b, F, G, o, 7, 0.085);
  },
  pocket(b, o) {
    const c = o.fur[0],
      S = [
        ell([0, 0.212, -0.02], [0.205, 0.168, 0.18], c, 0.06),
        ...both([ell([0.122, 0.15, 0.03], [0.112, 0.092, 0.1], c, 0.05)]),
        ell([0, 0.06, -0.01], [0.13, 0.08, 0.12], c, 0.05),
        cap([0, 0.158, 0.11], [0, 0.132, 0.225], 0.082, 0.045, c, 0.05),
        ell([0, 0.102, 0.15], [0.055, 0.03, 0.07], c, 0.03),
        cap([0, 0.25, 0.13], [0, 0.175, 0.19], 0.036, 0.032, c, 0.04),
        ...both([
          cap([0.04, 0.29, 0.145], [0.14, 0.28, 0.105], 0.024, 0.02, c, 0.03),
          ell([0.1, 0.228, 0.152], [0.05, 0.042, 0.034], c, 0.02, { cut: 1 })
        ])
      ],
      F = field(S),
      O = [0, 0.14, 0.12],
      G = [0, 0.18, 0];
    const tint = furry(
      o,
      S,
      few(b, 0.0158, 0.0178, 0.036),
      [-0.28, -0.05, -0.24, 0.28, 0.42, 0.31],
      (p, n, q, f, t) => {
        const x = Math.abs(p[0]),
          z = sm(-0.02, 0.05, p[2]),
          // the mask runs from the bridge down and out over the cheeks, white above it and below it
          m = p[1] - (0.235 - 0.36 * Math.max(0, x - 0.06)) + 0.006 * f;
        blend(q, t.pale, z * sm(0.095, 0.075, Math.abs(m)) * sm(0.02, 0.05, x + 0.2 * sm(0.24, 0.2, p[1])));
        blend(q, t.pale, sm(0.18, 0.165, p[1]) * sm(0.05, 0.09, p[2]));
        blend(q, t.dark, z * sm(0.058, 0.046, Math.abs(m)) * sm(0.018, 0.034, x));
        blend(q, t.dark, 0.85 * sm(0.022, 0.012, x) * sm(0.15, 0.19, p[1]) * z);
      }
    )(b, F);
    for (const s of [-1, 1]) {
      eye(b, [s * 0.1, 0.23, 0.121], 0.0455, [s * 0.42, -0.02, s * 0.06], o.iris, ['#3a3542', '#2c2833'], {
        in: -s * 0.2,
        open: 0.74,
        low: 0.56,
        rim: '#14101a'
      });
      ear(b, [s * 0.132, 0.305, -0.03], [s * 0.196, 0.445, -0.045], 0.064, [s * 0.4, 0, 1], o.fur[1], '#4a4450', {
        blunt: 1,
        edge: o.pale,
        hair: '#f2ece0'
      });
    }
    snout(b, F, O, o, { nose: 0.031, ny: 0.06, w: 1.05, up: 0.5, e0: -0.4 });
    whiskers(b, F, O);
    mane(b, F, G, tint, (p, a, e) => {
      const side = sm(-0.11, -0.01, p[2]) * sm(0.24, 0.16, p[1]);
      return {
        l: 0.05 + 0.028 * side,
        w: 0.034 + 0.004 * side,
        h: 0.006 + 0.014 * side
      };
    });
    crest(b, F, G, o, 8, 0.095);
    // a pencil she has been looking for all day: it lies on her head, under the edge of her ear, and the fur holds it
    {
      const r = 0.0085,
        p = V(...hit(F, G, look(1.42, 0.56), r * 0.75)),
        d = V(-0.16, 0.2, 1).normalize(),
        at = k => p.clone().addScaledVector(d, k).toArray();
      W(b, () => b.beam(at(-0.075), at(0.07), r, '#e8b23e', { seg: 6 }));
      M(b, () => b.beam(at(-0.092), at(-0.074), r * 1.12, '#cfc7b6', { seg: 6 }));
      N(b, () => {
        b.beam(at(-0.106), at(-0.091), r * 1.02, '#d9737a', { seg: 6 });
        on(b, at(0.083), [Math.PI / 2 - 0.2, 0, 0.16], () => {
          b.add(new THREE.ConeGeometry(r, 0.027, 6), '#f0d8a8', [0, 0, 0]);
          b.add(new THREE.ConeGeometry(r * 0.36, 0.01, 6), '#3a3038', [0, 0.0095, 0]);
        });
      });
    }
  },
  relish(b, o) {
    const c = o.fur[0],
      S = [
        ell([0, 0.205, -0.015], [0.212, 0.182, 0.19], c, 0.06),
        ...both([ell([0.125, 0.145, 0.045], [0.105, 0.09, 0.1], c, 0.05)]),
        ell([0, 0.06, -0.01], [0.15, 0.085, 0.13], c, 0.05),
        ell([0, 0.142, 0.165], [0.094, 0.07, 0.088], c, 0.035),
        ell([0, 0.095, 0.15], [0.07, 0.034, 0.075], c, 0.03),
        cap([0, 0.25, 0.14], [0, 0.185, 0.215], 0.042, 0.036, c, 0.04),
        ...both([
          cap([0.04, 0.288, 0.158], [0.135, 0.272, 0.125], 0.027, 0.022, c, 0.03),
          ell([0.098, 0.228, 0.163], [0.043, 0.036, 0.032], c, 0.02, { cut: 1 })
        ])
      ],
      F = field(S),
      O = [0, 0.14, 0.13],
      G = [0, 0.18, 0];
    const tint = furry(o, S, few(b, 0.0162, 0.018, 0.037), [-0.27, -0.06, -0.25, 0.27, 0.42, 0.31], (p, n, q, f, t) => {
      const x = Math.abs(p[0]);
      blend(
        q,
        t.pale,
        sm(0.112, 0.094, Math.hypot(x * 0.95, (p[1] - 0.135) * 1.25) + 0.005 * f) * sm(0.12, 0.16, p[2])
      );
      blend(q, t.pale, 0.55 * sm(0.026, 0.014, Math.hypot((x - 0.085) * 0.6, p[1] - 0.305)) * sm(0.08, 0.12, p[2]));
      blend(q, t.dark, 0.4 * sm(0.062, 0.045, Math.hypot(x - 0.1, p[1] - 0.228)) * sm(0.05, 0.1, p[2]));
    })(b, F);
    for (const s of [-1, 1]) {
      eye(b, [s * 0.097, 0.229, 0.136], 0.0385, [s * 0.36, -0.02, -s * 0.12], o.iris, ['#6a3f28', '#8a5636'], {
        in: -s * 0.16,
        open: 0.66,
        low: 0.44,
        iris: 0.9
      });
      ear(b, [s * 0.168, 0.275, -0.02], [s * 0.255, 0.395, -0.03], 0.066, [s * 0.35, 0, 1], o.fur[0], '#c08a64', {
        blunt: 1,
        edge: o.fur[1],
        hair: o.pale
      });
      // thick brows that go up when he tastes something
      for (let i = 0; i < few(b, 4, 2, 0); i++)
        lock(
          b,
          hit(F, G, look(s * (0.3 + i * 0.13), 0.56 - i * 0.03), -0.004),
          [s, 0.35 - i * 0.2, 0.25],
          0.045,
          0.024,
          o.dark,
          { up: [0, 0.4, 1] }
        );
    }
    snout(b, F, O, o, { nose: 0.041, ny: 0.3, w: 1.15, up: 0.55, e0: -0.34 });
    mane(b, F, G, tint, (p, a, e) => {
      const side = sm(-0.11, 0, p[2]) * sm(0.22, 0.14, p[1]);
      // (under the hat nobody sees it)
      return p[1] > 0.345
        ? null
        : {
            l: 0.05 + 0.016 * side,
            w: 0.037 + 0.004 * side,
            h: 0.007 + 0.009 * side
          };
    });
    // the hat: a band, and a puffed top sewn in pleats that leans to one side
    const n = few(b, 40, 22, 12);
    C(b, () => {
      on(b, [0, 0.335, -0.03], [-0.1, 0, 0.05], () => {
        const pr = [
          [0.17, -0.02],
          [0.184, -0.012],
          [0.187, 0.055],
          [0.18, 0.066],
          [0.172, 0.07],
          [0.215, 0.12],
          [0.238, 0.175],
          [0.222, 0.23],
          [0.165, 0.27],
          [0.08, 0.282],
          [0.002, 0.272]
        ];
        hull(
          b,
          (u, v) => {
            const j = Math.round(v * 10),
              a = u * TAU,
              [r, y] = pr[j],
              k = j < 4 ? 1 : 1 + 0.055 * (Math.round(u * n) % 2 ? 1 : -1) * sm(10, 6, j),
              t = Math.max(0, y - 0.07);
            return [
              Math.cos(a) * r * k + t * 0.28,
              y + 0.016 * Math.sin(a * 2 + 1) * sm(0.07, 0.2, y),
              Math.sin(a) * r * k - t * 0.15
            ];
          },
          n,
          10,
          (u, v) =>
            v > 0.1 && v < 0.2 ? '#f8f0dc' : v < 0.3 ? '#fffaf0' : Math.floor(u * n) % 2 ? '#fff8ea' : '#f0e6ce',
          { vary: 0.015 }
        );
      });
    });
    on(b, [0, 0.352, 0.157], [-0.12, 0, 0.04], () => P(b, () => star(b, 0.026, '#c8442e', 0)));
  },
  ploop(b, o) {
    const c = o.fur[0],
      S = [
        ell([0, 0.155, -0.005], [0.27, 0.142, 0.215], c, 0.06),
        ell([0, 0.1, 0.03], [0.262, 0.1, 0.208], c, 0.05),
        ell([0, 0.045, 0.03], [0.18, 0.085, 0.16], c, 0.05),
        ell([0, 0.19, 0.16], [0.085, 0.06, 0.07], c, 0.06),
        ...both([
          ell([0.158, 0.272, 0.035], [0.098, 0.1, 0.092], c, 0.035),
          ell([0.19, 0.13, 0.085], [0.075, 0.06, 0.085], c, 0.05),
          ell([0.17, 0.302, 0.115], [0.073, 0.062, 0.04], c, 0.02, { cut: 1 })
        ])
      ],
      F = field(S),
      { F: fur, pale, dark } = shade(o),
      O = [0, 0.14, 0.0],
      edge = a => -0.1 + 0.2 * Math.abs(a / 1.35) ** 2.4 - 0.045 * Math.cos(a * 2.2);
    sculpt(b, S, few(b, 0.0172, 0.019, 0.04), {
      box: [-0.34, -0.06, -0.26, 0.34, 0.42, 0.29],
      mt: MT.WET,
      bump: (x, y, z) => (y > 0.2 ? 0.0035 * sm(0.5, 1.1, fleck(x * 11, y * 11, z * 11)) : 0),
      paint: (p, n, q) => {
        const a = Math.atan2(p[0], p[2]),
          e = Math.atan2(p[1] - 0.14, Math.hypot(p[0], p[2])),
          f = fleck(p[0] * 7, p[1] * 7, p[2] * 7);
        blend(q, fur[2], 0.6 * sm(0.2, 1, f) + 0.25 * sm(0.3, 1, n.y));
        blend(q, fur[1], 0.5 * sm(-0.3, -1, f));
        blend(q, pale, sm(0.03, -0.06, e - edge(a) + 0.012 * f) * sm(2.1, 1.5, Math.abs(a)));
        // darker spots on his forehead and behind the eyes
        for (const [x, y, z, r] of [
          [0.03, 0.29, 0.1, 0.03],
          [-0.045, 0.275, 0.13, 0.021],
          [0.22, 0.2, -0.06, 0.04],
          [-0.2, 0.21, -0.1, 0.045],
          [0.08, 0.27, -0.14, 0.045],
          [-0.24, 0.16, 0.0, 0.024],
          [0.25, 0.155, 0.03, 0.02]
        ])
          blend(q, fur[1], 0.95 * sm(r, r * 0.62, Math.hypot(p[0] - x, p[1] - y, p[2] - z)));
        blend(q, hue('#e88a5a'), 0.5 * sm(0.05, 0.015, Math.hypot(Math.abs(p[0]) - 0.215, p[1] - 0.128, p[2] - 0.14)));
        void dark;
      }
    });
    for (const s of [-1, 1])
      eye(b, [s * 0.168, 0.3, 0.068], 0.071, [s * 0.3, -0.04, -s * 0.1], o.iris, ['#5a9a38', '#86bc52'], {
        slot: 1,
        open: 0.7,
        low: 0.62,
        iris: 0.92,
        white: '#f6e9a8',
        lash: '#20300f',
        rim: '#3c5c20',
        wide: 1.25
      });
    // the wide mouth: a crease with a lip above and below
    mouth(
      b,
      F,
      O,
      u => {
        const a = (u * 2 - 1) * 1.36;
        return [a, edge(a)];
      },
      few(b, 30, 16, 9),
      1.45,
      ['#5d9a38', '#dcd188', '#26300f']
    );
    N(b, () => {
      for (const s of [-1, 1]) {
        b.blob(0.0085, '#1c260c', ...hit(F, O, look(s * 0.16, 0.4), -0.003), [0.9, 1.2, 0.6], { rough: 0 });
      }
    });
    // his hat: white crown, blue band with a cord, a peak polished with butter, and an anchor
    on(b, [0, 0.305, -0.075], [-0.16, 0, 0.06], () => {
      const pr = [
          [0.128, -0.03],
          [0.132, -0.02],
          [0.134, 0.052],
          [0.138, 0.062],
          [0.186, 0.108],
          [0.19, 0.122],
          [0.17, 0.138],
          [0.09, 0.148],
          [0.002, 0.146]
        ],
        n = few(b, 32, 18, 10);
      C(b, () =>
        hull(
          b,
          (u, v) => {
            const [r, y] = pr[Math.round(v * 8)],
              a = u * TAU;
            return [Math.cos(a) * r, y + (v > 0.45 ? 0.022 * Math.sin(a) : 0), Math.sin(a) * r];
          },
          n,
          8,
          (u, v) => (v < 0.36 ? '#28568f' : v > 0.55 && v < 0.63 ? '#28568f' : '#f8f0dc'),
          { vary: 0.02 }
        )
      );
      C(b, () =>
        b.tube(
          Array.from({ length: 11 }, (_, i) => [
            Math.sin(-1.25 + i * 0.25) * 0.14,
            0.0 - 0.006 * Math.cos(i),
            Math.cos(-1.25 + i * 0.25) * 0.14
          ]),
          0.008,
          0.008,
          '#f0c04a',
          { per: 1 }
        )
      );
      // the peak
      made(b, MT.WET, () => {
        const f = (u, v, k = 0) => {
          const a = (u - 0.5) * 2.1,
            r = 0.131 + 0.072 * v * Math.cos(a) ** 0.6;
          return [Math.sin(a) * r, -0.012 - 0.03 * v * v + 0.018 * Math.abs(Math.sin(a)) ** 2 * v - k, Math.cos(a) * r];
        };
        hull(
          b,
          (u, v) => f(u, v),
          few(b, 16, 9, 6),
          3,
          (u, v) => (v > 0.66 ? '#e8b33c' : '#1a1a22'),
          { open: 1, vary: 0.01, flip: 1 }
        );
        hull(b, (u, v) => f(u, v, 0.008), few(b, 16, 9, 6), 3, '#14141a', { open: 1, vary: 0.01 });
      });
      on(b, [0, 0.036, 0.139], [0, 0, 0], () =>
        M(b, () => {
          b.beam([0, -0.022, 0], [0, 0.024, 0], 0.0055, '#f0c04a', { seg: 6 });
          b.beam([-0.014, 0.012, 0], [0.014, 0.012, 0], 0.0045, '#f0c04a', { seg: 5 });
          b.add(
            new THREE.TorusGeometry(0.02, 0.0052, 5, few(b, 10, 6, 5), Math.PI),
            '#f0c04a',
            [0, -0.006, 0],
            [0, 0, Math.PI]
          );
          b.add(new THREE.TorusGeometry(0.0075, 0.003, 4, 8), '#f0c04a', [0, 0.031, 0]);
        })
      );
    });
  }
};
FOLK.pocket.mask = 1;
