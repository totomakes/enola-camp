// Where Jesterday sleeps: torn tents, a blanket on two sticks, and huts nailed together from whatever the carnival left behind.
// Every one is open and somebody lives in it. Built about its middle on the ground; doors look along +z.
import { MT, Ring, Turned } from './look.js';
import * as THREE from 'three';
import { Build } from './models.js';
import {
  on,
  made,
  pick,
  rr,
  moss,
  tuftOf,
  ivy,
  planks,
  crateBox as crate,
  bottle,
  stormLamp as storm,
  wrap
} from './kit.js';
import { planksWall, pitch, pallet } from './yard.js';
import { bed } from './bunks.js';
import { pillow } from './trim.js';
import * as J from './jestkit.js';
const { TAU, PI, CORD, POLE, drape, fray } = J;
const { sin, cos, abs, max, min, floor, hypot } = Math,
  W = (b, f) => made(b, MT.WOOD, f),
  M = (b, f) => made(b, MT.METAL, f),
  C = (b, f) => made(b, MT.CLOTH, f),
  P = (b, f) => made(b, MT.PAINT, f),
  clamp = (v, a = 0, c = 1) => max(a, min(c, v)),
  ease = t => t * t * (3 - 2 * t),
  PLANK = ['#8a5f38', '#a87849', '#96683e', '#7d5533'],
  GREY = ['#8b7a68', '#7a6a5a', '#97866f', '#6e6053'],
  PATCH = ['#5d8a86', '#c98a3a', '#8a5a78', '#b5563f', '#7f8a52', '#d8c08a'];
// the kit thins cloth out for phones, but the far shapes here have one cell to a stripe already: those keep every cell
const whole = (b, nu, nv, o) => (b.far ? { ...o, cells: [nu, nv] } : o);
// and a long way down a cloth needs fewer cells than across it, where the stripes are
const down = (b, n) => (b.far || n < 9 ? n : Math.round(n * 0.68));
export const cloth = (b, f, nu, nv, col, o) => J.cloth(b, f, nu, down(b, nv), col, whole(b, nu, nv, o)),
  piece = (b, f, lo, hi, nu, nv, col, o) => J.piece(b, f, lo, hi, nu, down(b, nv), col, whole(b, nu, nv, o));
// small cloths (a flag, a patch, a sleeve) with exactly the cells that were asked for: the kit doubles them for a cloth whose
// shape is the same every time it is asked, so this one gives a hair's breadth of difference at the spot where the kit looks
const once = f => {
  let n = 0;
  return (u, v) => {
    const p = f(u, v);
    return u === 0.37 && v === 0.43 ? [p[0] + 1e-7 * n++, p[1], p[2]] : p;
  };
};
export const sheet = (b, f, nu, nv, col, o) => J.cloth(b, once(f), nu, nv, col, whole(b, nu, nv, o)),
  cut = (b, f, lo, hi, nu, nv, col, o) => {
    const at = (u, v) => lo(u) + (max(lo(u) + 0.0005, hi(u)) - lo(u)) * v;
    sheet(b, (u, v) => f(u, at(u, v)), nu, nv, typeof col === 'function' ? (u, v) => col(u, at(u, v)) : col, o);
  };
// small things are built with few corners: nobody counts the sides of a peg, and a phone has to carry it all
export const thrift = f => {
  const was = Build.lite;
  Build.lite = true;
  try {
    return f();
  } finally {
    Build.lite = was;
  }
};
// a guy rope to a peg, and one that came off and lies in the grass
export const guy = (b, p, g, o = {}) =>
    thrift(() => {
      if (o.loose) return J.guy(b, p, g, o);
      const l = hypot(g[0] - p[0], g[2] - p[2]) || 1,
        u = (g[0] - p[0]) / l,
        v = (g[2] - p[2]) / l,
        h = [g[0] + u * 0.09, g[1] + 0.27, g[2] + v * 0.09],
        m = [(p[0] + h[0]) / 2, (p[1] + h[1]) / 2 - (o.sag ?? 0.05), (p[2] + h[2]) / 2];
      made(b, MT.WOOD, () =>
        b.beam(
          [g[0] - u * 0.06, g[1] - 0.2, g[2] - v * 0.06],
          [g[0] + u * 0.16, g[1] + 0.44, g[2] + v * 0.16],
          0.065,
          '#8a6242',
          {
            seg: 9
          }
        )
      );
      made(b, MT.CLOTH, () => {
        b.tube([p, m, h], 0.02, 0.02, CORD, { per: 2 });
        for (const d of [0, 0.045])
          b.cyl(0.085, 0.085, 0.04, CORD, h[0], h[1] - 0.03 + d, h[2], [v * 0.3, 0, -u * 0.3], { seg: 9 });
      });
    }),
  overgrown = (...a) => thrift(() => J.overgrown(...a)),
  trunk = (...a) => thrift(() => J.trunk(...a)),
  crateBox = (...a) => thrift(() => crate(...a)),
  stormLamp = (...a) => lampOf(...a),
  // canvas whose u runs the way a clock does, seen from above: turned round, so that its right side is outside
  flip = g => (typeof g === 'function' ? (u, v) => g(1 - u, v) : g),
  skin = (b, f, nu, nv, col, o) => cloth(b, flip(f), nu, nv, flip(col), o),
  strip = (b, f, lo, hi, nu, nv, col, o) =>
    piece(
      b,
      flip(f),
      u => lo(1 - u),
      u => hi(1 - u),
      nu,
      nv,
      flip(col),
      o
    );
// a patch sewn on a cloth f: at u0,v0, du by dv big, s which side is out, k how it came out of the scissors
export const mend = (b, f, u0, v0, du, dv, col, s = 1, k = 0) => {
  const v3 = q => new THREE.Vector3(...q),
    L = (u, v, h) => {
      const a = u0 + du * ((u - 0.5) * (1 + 0.1 * sin(v * 5 + k)) + 0.05 * sin(v * 3 + k * 2)),
        c = v0 + dv * ((v - 0.5) * (1 + 0.12 * sin(u * 4 + k * 3)) + 0.06 * cos(u * 3 + k)),
        p = v3(f(a, c)),
        n = v3(f(a + 0.004, c))
          .sub(p)
          .cross(v3(f(a, c + 0.004)).sub(p));
      return p.addScaledVector(n.normalize(), h * s).toArray();
    };
  C(b, () => {
    sheet(b, (u, v) => L(u, v, 0.042 + 0.008 * sin(u * 9 + v * 7)), 6, 6, col, { th: 0.009 });
    for (const g of [(t, d) => [t, d], (t, d) => [1 - d, t], (t, d) => [t, 1 - d], (t, d) => [d, t]])
      for (let i = 0; i < 5; i++) {
        const t = (i + 0.5) / 5;
        b.beam(L(...g(t, -0.07), 0.036), L(...g(t + 0.02, 0.1), 0.06), 0.011, '#65504a', { flat: 1 });
      }
  });
};
// rope wound round a post, and a storm lamp: the full ones are made of rings upon rings, and nobody counts them from the path
export const wound = (b, x, y, z, r, n = 3) =>
  made(b, MT.CLOTH, () => {
    for (let i = 0; i < (b.far ? 1 : n); i++)
      b.cyl(
        r + 0.032,
        r + 0.032,
        b.far ? n * 0.08 : 0.072,
        i % 2 ? '#9a7f58' : '#b3966a',
        x,
        y + (b.far ? 0 : (i - (n - 1) / 2) * 0.08),
        z,
        [(b.R() - 0.5) * 0.1, 0, (b.R() - 0.5) * 0.1],
        { seg: 10 }
      );
  });
export const lampOf = (b, x, y, z, s = 1, lit = 1.4) => {
  if (!b.far) return thrift(() => storm(b, x, y, z, s, lit));
  const c = '#4c4744',
    up = (r0, r1, h, col, v, o) => b.cyl(r0 * s, r1 * s, h * s, col, x, y + v * s, z, [0, 0, 0], { sway: 0.1, ...o });
  M(b, () => {
    up(0.18, 0.2, 0.15, c, -0.745);
    up(0.05, 0.14, 0.12, c, -0.26);
    for (const k of [-1, 1])
      b.beam([x + k * 0.185 * s, y - 0.72 * s, z], [x + k * 0.1 * s, y - 0.12 * s, z], 0.016 * s, c, {
        seg: 4,
        sway: 0.1
      });
    b.box(0.22 * s, 0.03 * s, 0.03 * s, c, x, y - 0.11 * s, z, [0, 0, 0], { sway: 0.1 });
  });
  made(b, MT.PLAIN, () => up(0.11, 0.15, 0.35, '#e2b970', -0.49, { glow: lit * 0.62 }));
};
// a lump that keeps the way it was turned (the builder's own are turned at random)
export const lump = (b, r, col, x, y, z, s = [1, 1, 1], o = {}) =>
  b.add(
    new THREE.IcosahedronGeometry(r, b.far ? 1 : r * max(...s) > 0.3 ? 4 : r * max(...s) > 0.12 ? 3 : 2),
    col,
    [x, y, z],
    o.rot || [0, 0, 0],
    s,
    0,
    0,
    o.vary ?? 0.04
  );
// a rag rug with a fringe, lying the way rugs lie
const rug = (b, x, z, w, d, a, cols) =>
  on(b, [x, 0.07, z], a, () => {
    const n = cols.length;
    cloth(
      b,
      (u, v) => [
        (u - 0.5) * w + 0.03 * sin(v * 9),
        0.012 * sin(u * 9 + v * 4) + 0.014,
        (v - 0.5) * d + 0.03 * sin(u * 8)
      ],
      6,
      n * 2,
      (u, v) => cols[min(n - 1, floor(v * n))],
      { th: 0.012 }
    );
    if (b.far) return;
    C(b, () => {
      for (const q of [-1, 1])
        for (let i = 0; i < 12; i++)
          b.beam(
            [(i / 11 - 0.5) * w * 0.96, 0.02, (q * d) / 2],
            [(i / 11 - 0.5) * w * 0.96 + rr(b, -0.02, 0.02), 0.008, q * (d / 2 + 0.09)],
            0.009,
            cols[0],
            { seg: 5 }
          );
    });
  });
const cushion = (b, x, y, z, a, w, col, pipe) =>
  on(b, [x, y, z], a, () =>
    b.far ? b.blob(w / 2, col, 0, 0, 0, [1, 0.35, 1]) : thrift(() => pillow(b, w, w * 0.34, w, col, pipe))
  );
// an enamel mug
const mug = (b, x, y, z, col) =>
  P(b, () => {
    b.cyl(0.045, 0.04, 0.09, col, x, y + 0.045, z, [0, 0, 0], { seg: 12 });
    if (!b.far) b.add(new Ring(0.028, 0.008, 4, 10), col, [x + 0.055, y + 0.048, z]);
  });
// a skull somebody carved from a pumpkin-coloured stump: r is half its width
export const skull = (b, r, o = {}) => {
  const c = o.col || '#d9772f',
    d = o.dark || '#3a1e16';
  W(b, () => {
    lump(b, r, c, 0, r * 0.25, 0, [1, 0.98, 0.42], { rough: 0.05, vary: 0.05 });
    lump(b, r * 0.62, c, 0, -r * 0.62, r * 0.02, [1, 0.72, 0.5], { rough: 0.05, vary: 0.05 });
    for (const s of [-1, 1]) {
      lump(b, r * 0.3, c, s * r * 0.62, -r * 0.3, r * 0.14, [1, 0.8, 0.8], { rough: 0.04 });
      lump(b, r * 0.31, d, s * r * 0.4, r * 0.12, r * 0.31, [0.9, 1.15, 0.5], { rough: 0.03, vary: 0.02 });
      if (!b.far)
        b.add(
          new Ring(r * 0.3, r * 0.055, 6, 20),
          o.rim || '#b65a22',
          [s * r * 0.4, r * 0.13, r * 0.4],
          [0.1, s * 0.25, 0],
          [0.92, 1.18, 1]
        );
      lump(b, r * 0.1, d, s * r * 0.09, -r * 0.3, r * 0.36, [0.75, 1.5, 0.5], { rough: 0 });
    }
    b.box(r * 0.86, r * 0.05, r * 0.08, d, 0, -r * 0.76, r * 0.31, [0, 0, 0]);
    for (let i = 0; i < 6; i++)
      b.box(
        r * 0.115,
        r * (0.2 - 0.03 * abs(i - 2.5)),
        r * 0.09,
        '#f0d9ab',
        (i - 2.5) * r * 0.145,
        -r * 0.7,
        r * 0.33 - abs(i - 2.5) * r * 0.018,
        [0, 0, rr(b, -0.06, 0.06)],
        { bevel: 0.012 }
      );
    if (!b.far)
      for (const [x0, y0, x1, y1] of [
        [-0.1, 1.05, 0.06, 0.82],
        [0.06, 0.82, -0.04, 0.62],
        [0.5, 0.9, 0.42, 0.68]
      ])
        b.beam([x0 * r, y0 * r, r * 0.3], [x1 * r, y1 * r, r * 0.41], r * 0.022, d, { seg: 5 });
  });
};
// a round tent: striped wall, a roof that dips between its ribs, scalloped edge, a door tied back, and a hole the weather made
// c: its two colours. n: stripes. tear: [where round it, how wide, top, bottom] of the hole in the roof. side: a stretch of wall that is gone
// what the weather does to a colour: k from 0 (new) to 1 (mud). In so few steps that the stripes stay stripes
const aged = {},
  worn = (c, k) => (aged[c + k] ||= '#' + new THREE.Color(c).lerp(new THREE.Color('#77683f'), k).getHexString()),
  foot = v => (v > 0.94 ? 0.62 : v > 0.84 ? 0.38 : v > 0.72 ? 0.18 : v > 0.6 ? 0.08 : 0);
const roundTent = (b, o) => {
  const { R, H, T, c, n = 20 } = o,
    DA = TAU / n,
    door = DA, // half the door
    ribs = n / 2,
    dip = t => abs(sin((ribs * t) / 2)),
    hue = t => c[((floor(t / DA) % 2) + 2) % 2],
    roof = (t, v) => {
      const r = R * 1.05 * v * (1 - 0.035 * dip(t) * v),
        y = H + (T - H) * (1 - v) ** 1.32 - 0.13 * sin(PI * min(1, v * 1.02)) * dip(t) - 0.015 * sin(t * 23) * v;
      return [sin(t) * r, y, cos(t) * r];
    },
    wall = (t, v) => {
      const r = R * (1 - 0.04 * dip(t) + 0.07 * v * v) + 0.045 * sin(t * 31 + v * 2) * v + 0.02 * sin(t * 57) * v;
      return [sin(t) * r, H * (1 - v) + 0.02 - 0.09 * v, cos(t) * r];
    },
    tr = o.tear,
    sd = o.side,
    sheet = { th: 0.014, under: o.under || '#b59b6c' };
  // the roof, whole where it is whole
  const sector = (a0, a1, lo, hi, k, nv) =>
    strip(
      b,
      (u, v) => roof(a0 + (a1 - a0) * u, v),
      lo,
      hi,
      k,
      nv,
      (u, v) => worn(hue(a0 + (a1 - a0) * u), v > 0.9 ? 0.22 : v > 0.78 ? 0.1 : v < 0.12 ? 0.12 : 0),
      sheet
    );
  const zero = () => 0.02,
    one = () => 1,
    st = b.far ? 1 : 2,
    nv = b.far ? 4 : 9;
  if (!tr) sector(0, TAU, zero, one, n * st, nv);
  else {
    const t0 = floor(tr[0] / DA) * DA,
      k = Math.round(tr[1] / DA),
      t1 = t0 + k * DA,
      mid = (tr[2] + tr[3]) / 2,
      hole = u => sin(PI * clamp(u)) ** 0.55;
    sector(t1, t0 + TAU, zero, one, (n - k) * st, nv);
    sector(t0, t1, zero, u => mid - (mid - tr[2]) * hole(u) * (1 + 0.3 * fray(u * 2.6, 1)), k * st * 3, 4);
    sector(t0, t1, u => mid + (tr[3] - mid) * hole(u) * (1 + 0.3 * fray(u * 2.2, 4)), one, k * st * 3, 4);
  }
  // the scalloped edge
  cloth(
    b,
    (u, v) => {
      const t = u * TAU,
        [x, y, z] = roof(t, 1),
        s = 1 + 0.02 * v;
      return [x * s, y + 0.01 - v * (0.13 + 0.15 * abs(sin((t / DA / 2) * PI * 2)) ** 0.6), z * s];
    },
    n * (b.far ? 1 : 4),
    b.far ? 1 : 3,
    (u, v) => (v > 0.7 && !b.far ? o.hem || '#8d6a43' : c[(floor((u * TAU) / DA) + 1) % 2]),
    { th: 0.01, sway: 0.05 }
  );
  // the wall: everywhere but the door and what fell down
  const run = (a0, a1, ragged) =>
    strip(
      b,
      (u, v) => wall(a0 + (a1 - a0) * u, v),
      () => 0,
      u =>
        1 -
        0.1 * max(0, fray((a0 + (a1 - a0) * u) * 1.3, 3)) -
        (ragged ? 0.75 * ease(clamp((ragged > 0 ? u : 1 - u) * 5 - 4)) : 0),
      max(2, Math.round((a1 - a0) / DA)) * st,
      b.far ? 2 : 6,
      (u, v) => worn(hue(a0 + (a1 - a0) * u), foot(v)),
      sheet
    );
  if (sd) {
    run(door, sd[0], 1);
    run(sd[1], TAU - door, -1);
  } else run(door, TAU - door);
  // the door: two flaps, each tied back with a bit of cord
  for (const s of [-1, 1]) {
    const tie = 0.56;
    cloth(
      b,
      (u, v) => {
        const open = v < tie ? 1 - 0.72 * ease(v / tie) : 0.28 + 0.3 * ease((v - tie) / (1 - tie)),
          t = s * door * (1 - u * open * 0.98),
          [x, y, z] = wall(t, v),
          f = 1 + 0.035 * sin(u * 22) * (0.4 + v) + 0.05 * u;
        return [x * f, y, z * f];
      },
      b.far ? 2 : 10,
      b.far ? 3 : 8,
      c[s < 0 ? 1 : 0],
      { th: 0.014, sway: 0.02 }
    );
    const k = wall(s * door * 0.86, tie);
    C(b, () =>
      b.add(new Ring(0.15, 0.022, 5, 12), CORD, [k[0] * 1.03, k[1], k[2] * 1.05], [PI / 2, 0, s * 0.3], [1, 0.42, 1])
    );
  }
  // what holds it up
  trunk(b, [0, 0, 0], [0.04, T + 0.28, 0.02], 0.085, { stubs: 1, bend: 0.006 });
  b.post(0.13, T, 0, 0);
  M(b, () => b.add(new Ring(0.16, 0.03, 6, 16), '#77695a', [0, T - 0.09, 0], [PI / 2, 0, 0]));
  C(b, () => b.cyl(0.07, 0.24, 0.24, c[0], 0, T + 0.02, 0, [0, 0, 0], { seg: 14 }));
  W(b, () => {
    b.blob(0.075, '#c9962c', 0.04, T + 0.32, 0.02, [1, 1.1, 1]);
    for (let i = 0; i < ribs; i++) {
      const t = (i / ribs) * TAU,
        q = [0.06, 0.5, 0.98].map(v => {
          const e = roof(t, v);
          return [e[0], e[1] - 0.05, e[2]];
        }),
        g = wall(t, 1);
      if (!b.far) b.tube(q, 0.03, 0.03, POLE, { per: 2 });
      if (i === 0) continue;
      const w0 = wall(t, 0),
        f = 0.965;
      b.beam([g[0] * f * 0.97, -0.1, g[2] * f * 0.97], [w0[0] * f, H, w0[2] * f], 0.036, POLE, { seg: 7 });
    }
    for (const s of [-1, 1]) {
      const g = wall(s * door, 1),
        w0 = wall(s * door, 0);
      b.beam([g[0], -0.1, g[2]], [w0[0], H, w0[2]], 0.05, '#7a5636', { seg: 9 });
    }
    if (!b.far) b.add(new Ring(R * 0.985, 0.03, 5, n * 2), POLE, [0, H - 0.02, 0], [PI / 2, 0, 0]);
  });
  // where the canvas fell off, you see the laths it was nailed to
  if (sd)
    W(b, () => {
      const m = 3;
      for (let i = 0; i <= m; i++) {
        const t = sd[0] + ((sd[1] - sd[0]) * i) / m,
          a = wall(t, 1),
          e = wall(t, 0);
        b.beam([a[0], -0.05, a[2]], [e[0], e[1], e[2]], 0.035, pick(b, PLANK), { seg: 6 });
        if (i < m)
          for (const v of [0.2, 0.5, 0.8]) {
            const q = wall(t + (sd[1] - sd[0]) / m, v + rr(b, -0.04, 0.04)),
              p = wall(t, v);
            b.beam(p, q, 0.025, pick(b, PLANK), { seg: 6 });
          }
      }
    });
  // ropes and pegs
  for (const [i, t] of (o.ropes || [0.8, 1.75, 2.7, 3.6, 4.55, 5.5]).entries()) {
    const e = roof(t, 1),
      g = [sin(t) * (R + 0.72), 0, cos(t) * (R + 0.72)];
    if (b.far) b.beam([e[0], e[1], e[2]], [g[0], 0.2, g[2]], 0.025, CORD, { seg: 4 });
    else guy(b, e, g, { sag: 0.05, loose: i === o.loose });
  }
  // the edge that holds you: the wall is cloth, but there are poles in it
  const N = 14;
  let last = null;
  for (let i = 0; i <= N; i++) {
    const g = wall(door + ((TAU - 2 * door) * i) / N, 0.6);
    if (last) b.rail([last[0], 0, last[2]], [g[0], 0, g[2]], H);
    last = g;
  }
  for (const [t, v, w, h, col] of o.patches || [])
    if (!b.far)
      mend(
        b,
        (u, q) => {
          const e = v < 1 ? roof(u, q) : wall(u, q - 1);
          return [e[0] * 1.012, e[1] + 0.012, e[2] * 1.012];
        },
        t,
        v,
        w,
        h,
        col,
        -1,
        t * 3
      );
  if (o.flag) {
    C(b, () =>
      cloth(
        b,
        (u, v) => [
          0.05 + u * 0.62,
          T + 0.24 - v * 0.3 * (1 - u * 0.35) - 0.06 * u + 0.03 * fray(v * 3) * (u > 0.9 ? 1 : 0),
          0.02 + 0.07 * sin(u * 7)
        ],
        8,
        3,
        o.flag,
        { th: 0.008, sway: 0.14 }
      )
    );
    W(b, () => b.beam([0.04, T + 0.2, 0.02], [0.045, T + 0.34, 0.02], 0.03, POLE, { seg: 6 }));
  }
  for (const [i, t] of (o.green || [1.2, 2.5, 4.1, 5.2]).entries()) {
    const g = wall(t, 1);
    if (b.far) moss(b, g[0], 0.05, g[2], 0.4, 0.3, 0.1);
    else overgrown(b, g[0], g[2], 0.3 + 0.06 * (i % 3), i * 2);
  }
  return { roof, wall };
};
const yellowTent = b => {
  roundTent(b, {
    R: 2.75,
    H: 2.15,
    T: 4.35,
    c: ['#c9992f', '#efe0b8'],
    under: '#b39352',
    flag: '#cf9f45',
    tear: [0.35, 0.95, 0.3, 0.72],
    loose: 4,
    patches: [
      [-0.62, 0.66, 0.3, 0.26, '#a8492f'],
      [1.75, 0.72, 0.34, 0.24, '#6f8a88'],
      [-0.62, 1.5, 0.2, 0.28, '#8f9a5a'],
      [3.4, 0.6, 0.35, 0.26, '#b5563f'],
      [4.6, 1.45, 0.22, 0.3, '#5d8a86']
    ]
  });
  // in here: a rug, a real bed on a pallet, and somebody's books
  rug(b, 0.1, 0.55, 1.7, 1.25, 0.15, ['#a8452f', '#e3c98a', '#3f7f7a', '#e3c98a', '#a8452f']);
  on(b, [-1.25, 0, -0.95], 0.62, () => {
    pallet(b, 0, 0.92);
    bed(b, 0, 0.17, 0, 0, '#3f7f7a', ['#e3c98a', '#c8503a']);
  });
  crateBox(b, 0.46, 1.45, 0, -1.05, 0.5);
  stormLamp(b, 1.45, 0.46 + 0.43, -1.05, 0.52, 1.4);
  cushion(b, 1.05, 0.12, 0.35, 0.7, 0.58, '#c86a4a', '#f0dcae');
  cushion(b, 0.35, 0.12, -1.45, 0.2, 0.52, '#8a5a78', '#f0dcae');
  P(b, () => {
    for (let i = 0; i < 4; i++)
      b.box(0.26 - i * 0.02, 0.045, 0.19, PATCH[i], 1.75, 0.025 + i * 0.046, -0.35, [0, 0.3 + i * 0.28, 0], {
        bevel: 0.01
      });
  });
};
const stripedTent = b => {
  roundTent(b, {
    R: 2.5,
    H: 2.05,
    T: 4.75,
    c: ['#d0757f', '#efdfbe'],
    under: '#b98a7c',
    n: 20,
    side: [0.95, 1.9],
    loose: 1,
    ropes: [0.75, 2.2, 3.1, 4, 4.9, 5.6],
    green: [2.2, 3.5, 4.9],
    patches: [
      [-0.55, 1.35, 0.22, 0.4, '#b98a4a'],
      [-0.6, 1.72, 0.2, 0.24, '#8f6a3c'],
      [-0.52, 0.62, 0.24, 0.34, '#a5713f'],
      [2.9, 0.66, 0.34, 0.22, '#5d8a86']
    ]
  });
  rug(b, 0, 0.35, 1.9, 1.3, -0.1, ['#3f6f8a', '#e8d6b0', '#b5563f', '#e8d6b0', '#b5563f', '#e8d6b0', '#3f6f8a']);
  // a looking-glass with a gold frame and a crack, and what you need in front of it
  on(b, [-0.95, 0, -1.5], 0.55, () => {
    W(b, () => {
      b.box(0.98, 0.07, 0.46, '#8a5f38', 0, 0.66, 0.02, [0, 0, 0.02], { bevel: 0.02 });
      for (const [x, z] of [
        [-0.42, 0.18],
        [0.42, 0.18],
        [-0.42, -0.16],
        [0.42, -0.16]
      ])
        b.beam([x, 0, z], [x * 0.97, 0.64, z], 0.03, '#7a5636', { seg: 8 });
    });
    M(b, () => {
      b.add(new Ring(0.36, 0.05, 8, 26), '#c9962c', [0, 1.13, -0.14], [-0.14, 0, 0], [1, 1.2, 1]);
      b.cyl(0.35, 0.35, 0.014, '#b9cdd0', 0, 1.13, -0.145, [PI / 2 - 0.14, 0, 0], { seg: 28, vary: 0 });
    });
    for (let i = 0; i < 4; i++)
      bottle(b, -0.34 + i * 0.13, 0.695, 0.08 + 0.05 * (i % 2), 0.17 + 0.03 * (i % 3), PATCH[i]);
    mug(b, 0.34, 0.695, 0.08, '#d8553a');
  });
  crateBox(b, 0.42, -0.35, 0, -0.85, 0.9);
  cushion(b, -0.35, 0.49, -0.85, 0.9, 0.4, '#e0a63c', '#a8452f');
  // a coat and a hat on the lath wall, a heap of cushions to lie on
  cushion(b, 1.05, 0.13, -0.85, 0.4, 0.8, '#8a5a78', '#efdfbe');
  cushion(b, 0.45, 0.12, -1.5, -0.3, 0.62, '#3f7f7a', '#efdfbe');
  cushion(b, 1.15, 0.34, -1.05, 1, 0.5, '#d8a23c', '#a8452f');
  stormLamp(b, 0.1, 2.2, 0.1, 0.55, 1.5);
  C(b, () => b.beam([0.1, 2.2, 0.1], [0.05, 2.9, 0.05], 0.012, CORD, { seg: 5 }));
};
// the red one: a square roof on four legs, its curtains in shreds, and a door for a table
const pavilion = b => {
  const S = 2.3,
    H = 2.35,
    T = 3.75,
    RD = '#b5474c',
    RD2 = '#a33f46',
    // out to the edge of a square, with the ridges at its corners
    f = (u, v) => {
      const s = min(3, floor(u * 4 - 1e-9 < 0 ? 0 : u * 4 - 1e-9)),
        t = u * 4 - s,
        e = v * S * 1.06,
        x = (t * 2 - 1) * e,
        sag = sin(PI * t) * sin(PI * min(1, v)) * 0.16,
        y = H + (T - H) * (1 - v) ** 1.12 - sag - 0.05 * v * sin(PI * t),
        a = (s * PI) / 2;
      return [x * cos(a) + e * sin(a), y, e * cos(a) - x * sin(a)];
    },
    sl = { th: 0.016, under: '#8d3a3e' };
  for (let s = 0; s < 4; s++) {
    const g = (u, v) => f((s + 0.0005 + u * 0.999) / 4, v),
      hue = (u, v) => worn(s % 2 ? RD : RD2, v > 0.9 ? 0.3 : v > 0.75 ? 0.12 : 0);
    if (s === 0 && !b.far) {
      // one long rip, pulled open
      const rip = u => 0.16 * max(0, 1 - abs(u - 0.3) * 6);
      strip(
        b,
        g,
        () => 0.01,
        u => 0.72 - rip(u) * (1 + 0.3 * fray(u * 9)),
        12,
        6,
        hue,
        sl
      );
      strip(
        b,
        g,
        u => 0.72 + rip(u) * 1.2,
        () => 1,
        12,
        3,
        hue,
        sl
      );
    } else skin(b, g, b.far ? 4 : 9, b.far ? 3 : 8, hue, sl);
    // the hem
    cloth(
      b,
      (u, v) => {
        const [x, y, z] = g(u, 1);
        return [x * (1 + 0.012 * v), y - v * (0.24 + 0.05 * fray(u * 4, s)), z * (1 + 0.012 * v)];
      },
      b.far ? 2 : 12,
      2,
      s % 2 ? '#a33f46' : '#b5474c',
      { th: 0.012, sway: 0.03 }
    );
    if (!b.far) {
      const [u0, v0, c0] = [
        [0.66, 0.55, '#5d7f7c'],
        [0.4, 0.62, '#e0c070'],
        [0.6, 0.45, '#8fa9a0'],
        [0.35, 0.7, '#d99a6a']
      ][s];
      mend(b, g, u0, v0, 0.24, 0.2, c0, -1, s * 2);
    }
  }
  const legs = [
    [-S, S],
    [S, S],
    [S, -S],
    [-S, -S]
  ];
  for (const [i, [x, z]] of legs.entries()) {
    trunk(b, [x, -0.1, z], [x * 0.995, H + 0.02, z * 0.995], 0.07, { stubs: 1, bend: 0.008 });
    b.post(0.14, H, x, z);
    const o = 1.27;
    if (i !== 1) guy(b, [x, H, z], [x * o, 0, z * o], { sag: 0.04 });
    else guy(b, [x, H, z], [x * o, 0, z * o], { loose: 1 });
    W(b, () => {
      for (const [dx, dz] of [
        [-Math.sign(x), 0],
        [0, -Math.sign(z)]
      ])
        b.beam([x, H - 0.62, z], [x + dx * 0.55, H - 0.06, z + dz * 0.55], 0.03, POLE, { seg: 6 });
      const q = legs[(i + 1) % 4];
      b.beam([x, H - 0.05, z], [q[0], H - 0.05, q[1]], 0.04, POLE, { seg: 7 });
    });
    // what is left of the curtain at this corner, gathered and tied
    const L = [1.95, 1.3, 2.1, 1.75][i];
    for (const [k, [dx, dz]] of [
      [0, [-Math.sign(x), 0]],
      [1, [0, -Math.sign(z)]]
    ]) {
      if (i === 1 && k) continue;
      cloth(
        b,
        (u, v) => {
          const w = 0.85 - 0.3 * sin(PI * clamp(v * 1.15)),
            r = 0.07 * sin(u * 21 + i) * (0.5 + v);
          return [
            x * 0.985 + dx * u * w + (dx ? 0 : r),
            H - 0.05 - v * L * (1 - 0.34 * u * u - 0.1 * fray(u * 3, i + k)),
            z * 0.985 + dz * u * w + (dz ? 0 : r)
          ];
        },
        b.far ? 2 : 6,
        b.far ? 2 : 5,
        (u, v) => worn(k ? RD : RD2, foot(v)),
        { th: 0.013, sway: 0.03 }
      );
    }
    tuftOf(b, x * 1.03, 0, z * 1.03, 14, 0.36);
  }
  C(b, () => b.cyl(0.03, 0.16, 0.16, RD, 0, T + 0.02, 0, [0, 0, 0], { seg: 10 }));
  rug(b, 0, 0.1, 2.7, 2.1, 0.08, [
    '#3f6a6a',
    '#d9b46a',
    '#8f3a3a',
    '#d9b46a',
    '#3f6a6a',
    '#d9b46a',
    '#8f3a3a',
    '#d9b46a',
    '#3f6a6a'
  ]);
  // a door on two crates, cups, and a game nobody finished
  on(b, [0, 0, -0.1], 0.12, () => {
    for (const s of [-1, 1]) crateBox(b, 0.5, s * 0.55, 0, 0, s * 0.08);
    P(b, () => {
      b.box(1.95, 0.06, 0.82, '#5f8f86', 0, 0.53, 0, [0, 0, 0], { bevel: 0.015, vary: 0.06 });
      if (!b.far)
        for (const x of [-0.45, 0.45])
          for (const z of [-0.18, 0.18]) b.box(0.72, 0.014, 0.26, '#4f7c74', x, 0.563, z, [0, 0, 0], { bevel: 0.006 });
    });
    M(b, () => b.blob(0.04, '#c9962c', 0.86, 0.59, 0.05, [1, 0.8, 1]));
    for (const [i, [x, z]] of [
      [-0.6, 0.2],
      [-0.2, -0.24],
      [0.25, 0.25],
      [0.62, -0.18]
    ].entries())
      mug(b, x, 0.57, z, PATCH[i]);
    if (!b.far)
      P(b, () => {
        for (let i = 0; i < 9; i++)
          b.box(
            0.085,
            0.006,
            0.12,
            i % 3 ? '#f0e4c8' : '#b5474c',
            rr(b, -0.3, 0.45),
            0.575 + i * 0.003,
            rr(b, -0.12, 0.14),
            [0, rr(b, 0, 3), 0],
            { vary: 0.02 }
          );
      });
    b.solid(1.9, 0.58, 0.8);
  });
  for (const [i, [x, z, a]] of [
    [-1.35, 0.3, 0.4],
    [0.15, 1, 0.1],
    [1.4, 0.05, 1],
    [0.2, -1.15, 0.5]
  ].entries())
    cushion(b, x, 0.13, z, a, 0.56, PATCH[(i + 2) % 6], '#f0dcae');
  stormLamp(b, 0, 2.75, -0.1, 0.62, 1.5);
  C(b, () => b.beam([0, 2.75, -0.1], [0, T - 0.15, 0], 0.012, CORD, { seg: 5 }));
};
// the one that fell down: one pair of poles still stands, the rest of the cloth lies over whatever was inside
const fallenTent = b => {
  const ax = 0.15,
    az = 0.75,
    TOP = 1.95,
    lumps = [
      [-1.15, -0.3, 0.72, 0.55],
      [1.05, -0.75, 0.6, 0.45],
      [-0.2, -1.3, 0.5, 0.6]
    ],
    edge = t => 2.05 + 0.34 * abs(cos(t * 2.5 + 0.4)) ** 2 + 0.07 * sin(t * 9),
    open = 0.42,
    f = (u, v) => {
      const t = open + u * (TAU - 2 * open), // round from one side of the gap to the other; the gap looks along +z
        r = edge(t) * v,
        x = ax * (1 - v) + sin(t) * r * 1.12,
        z = az * (1 - v) + cos(t) * r * (cos(t) > 0 ? 0.92 : 1);
      let y = TOP * (1 - v) ** 2.5;
      for (const [lx, lz, h, s] of lumps) y = max(y, h * Math.exp(-((x - lx) ** 2 + (z - lz) ** 2) / (s * s)) * 1.05);
      const k = clamp(v * 2.4) * clamp((1 - v) * 5);
      y += 0.07 * k * sin(t * 11 + v * 6) + 0.045 * k * sin(t * 23 + 1) + 0.03;
      return [x, y * clamp((1 - v) * 9) + 0.02, z];
    },
    rose = ['#c4626d', '#b9586a', '#cf7780'],
    cream = ['#ead9b6', '#e2cfa8', '#f0e2c4'];
  skin(
    b,
    f,
    b.far ? 16 : 48,
    b.far ? 5 : 15,
    (u, v) => {
      const i = floor(u * 16),
        j = floor(v * 5);
      return worn((i + j) % 2 ? rose[(i * 3 + j) % 3] : cream[(i + j * 2) % 3], v > 0.9 ? 0.4 : v > 0.75 ? 0.18 : 0);
    },
    { th: 0.02, under: '#a07e6a' }
  );
  if (!b.far)
    for (const [u, v, c, k] of [
      [0.24, 0.42, '#b08a4a', 1],
      [0.33, 0.5, '#7fa19a', 2],
      [0.72, 0.5, '#8a6a9a', 4]
    ])
      mend(b, f, u, v, 0.075, 0.17, c, -1, k);
  // the gap: its two edges hang from the poles and curl up on the grass
  for (const s of [-1, 1])
    cloth(
      b,
      (u, v) => {
        const [x, y, z] = f(s > 0 ? 0 : 1, v);
        return [
          x - s * u * 0.34 * sin(PI * v) + 0.03 * sin(v * 14),
          y * (1 - 0.1 * u) + 0.06 * sin(PI * u) * v,
          z + 0.2 * u * v + 0.05 * sin(u * 8)
        ];
      },
      4,
      b.far ? 4 : 12,
      (u, v) => (floor(v * 6) % 2 ? rose[0] : cream[0]),
      { th: 0.018 }
    );
  trunk(b, [-0.95, -0.15, az + 0.5], [0.42, TOP + 0.95, az - 0.12], 0.075, { stubs: 2 });
  trunk(b, [1.05, -0.15, az + 0.42], [-0.12, TOP + 0.55, az - 0.06], 0.07, { stubs: 1 });
  trunk(b, [ax, TOP - 0.05, az], [-0.35, 0.35, -2], 0.055, { stubs: 0 });
  C(b, () => {
    for (let i = 0; i < 4; i++)
      b.add(
        new Ring(0.11, 0.022, 5, 12),
        CORD,
        [0.1, TOP + 0.02 + i * 0.04, az + 0.02],
        [PI / 2 + 0.3 * cos(i * 2), 0.2, 0]
      );
  });
  for (const t of [1, 2.25, 3.5, 4.75, 5.5]) {
    const r = edge(t) + 0.08;
    W(b, () =>
      b.cyl(0.07, 0.085, 0.5, '#7a5636', sin(t) * r * 1.12, 0.14, cos(t) * r, [rr(b, -0.3, 0.3), 0, rr(b, -0.3, 0.3)], {
        seg: 9
      })
    );
    tuftOf(b, sin(t + 0.14) * r * 1.13, 0, cos(t + 0.14) * r, 16, 0.42);
  }
  // one chest slid out, and a boot
  W(b, () => {
    on(b, [0.32, 0, 1.5], 0.5, () => {
      b.box(0.62, 0.3, 0.4, '#6f4a30', 0, 0.16, 0, [0, 0, 0], { bevel: 0.03 });
      b.cyl(0.2, 0.2, 0.62, '#7d5536', 0, 0.31, 0, [0, 0, PI / 2], { seg: 16 });
      made(b, MT.METAL, () => {
        for (const x of [-0.2, 0.2]) b.box(0.05, 0.33, 0.42, '#c9962c', x, 0.16, 0, [0, 0, 0], { bevel: 0.01 });
        b.box(0.1, 0.12, 0.03, '#d9ab3c', 0, 0.3, 0.205, [0, 0, 0], { bevel: 0.01 });
      });
    });
  });
  C(b, () => {
    lump(b, 0.1, '#5d4a3a', -0.55, 0.1, 1.72, [0.8, 0.75, 1.6], { rough: 0.05 });
    b.cyl(0.085, 0.075, 0.26, '#5d4a3a', -0.55, 0.22, 1.62, [-0.1, 0, 0], { seg: 12 });
  });
  b.solid(1.9, 1.1, 1.9, 0, -1, -0.35);
  b.post(0.13, 2, -0.85, az + 0.45);
  b.post(0.13, 2, 0.95, az + 0.38);
};
// a teal sheet over crossed branches, and a skull to keep it
const skullTent = b => {
  const L = 1.55,
    H = 2.05,
    WD = 1.45,
    TL = ['#3f7f80', '#3a7476', '#47898a'],
    f = (u, v) => {
      const z = (0.5 - u) * 2 * L * (1 + 0.06 * abs(v * 2 - 1)),
        q = abs(v * 2 - 1),
        s = Math.sign(v * 2 - 1),
        rd = 1 - 0.06 * sin(PI * u) - 0.05 * u;
      return [
        s * WD * q ** 0.92 * (1 + 0.05 * sin(u * 8)) + 0.03 * sin(u * 23 + q * 3) * q,
        H * rd * (1 - q ** 1.06) - 0.12 * sin(PI * q) * (0.6 + 0.4 * abs(sin(u * PI * 3))) + 0.03,
        z
      ];
    };
  skin(b, f, b.far ? 4 : 18, b.far ? 6 : 22, (u, v) => (abs(v * 2 - 1) > 0.9 ? '#4c6a4e' : TL[floor(u * 5) % 3]), {
    th: 0.02,
    under: '#2f5f61'
  });
  if (!b.far) {
    mend(b, f, 0.42, 0.72, 0.24, 0.17, '#dcc38a', -1, 1);
    mend(b, f, 0.72, 0.8, 0.14, 0.13, '#9fb06a', -1, 3);
    mend(b, f, 0.3, 0.88, 0.12, 0.1, '#c0504a', -1, 5);
    mend(b, f, 0.55, 0.24, 0.24, 0.17, '#c98a3a', -1, 2);
  }
  // the back is closed
  cloth(
    b,
    (u, v) => {
      const p = f(1, u),
        q = (1 - v) ** 1;
      return [p[0] * (1 - 0.0 * q), p[1] * v + 0.01, p[2] - 0.05 * sin(u * 19) * (1 - v)];
    },
    12,
    5,
    '#37696b',
    { th: 0.014 }
  );
  // two flaps in front, thrown to the sides
  for (const s of [-1, 1])
    cloth(
      b,
      (u, v) => {
        const p = f(0, 0.5 + s * 0.5 * v),
          w = 0.1 + 0.34 * v;
        return [p[0] - s * u * w, p[1] * (1 - 0.03 * u), p[2] + 0.05 * sin(u * 9) + 0.1 * u * v];
      },
      5,
      8,
      TL[1],
      { th: 0.014, sway: 0.02 }
    );
  trunk(b, [0, H - 0.02, L + 0.35], [0, H * 0.94, -L - 0.4], 0.06, { stubs: 2 });
  for (const [z, l] of [
    [L + 0.05, 0.42],
    [0.35, 0.26],
    [-L - 0.05, 0.36]
  ])
    for (const s of [-1, 1]) {
      const k = 1 + l / H;
      trunk(b, [s * (WD + 0.1), -0.12, z + s * 0.05], [-s * WD * (k - 1) * 1.1, H * k + 0.06, z - s * 0.04], 0.052, {
        stubs: 2,
        col: pick(b, ['#6f4d31', '#5f4129', '#7d5a3a'])
      });
    }
  for (const z of [L + 0.05, -L - 0.05]) wound(b, 0, H - 0.02, z, 0.1, 3);
  on(b, [0, 1.52, L + 0.22], 0, () => {
    b.m.multiply(new THREE.Matrix4().makeRotationX(-0.08));
    skull(b, 0.43);
  });
  C(b, () => {
    for (const s of [-1, 1]) b.beam([s * 0.25, 1.86, L + 0.2], [s * 0.06, H + 0.06, L + 0.1], 0.014, CORD, { seg: 5 });
  });
  for (let i = 0; i < 12; i++) {
    const s = i % 2 ? 1 : -1,
      z = -L + (i / 11) * 2 * L;
    thrift(() =>
      made(b, MT.STONE, () =>
        b.blob(
          rr(b, 0.1, 0.19),
          pick(b, ['#8b8578', '#9a9384', '#77736a']),
          s * (WD + 0.12 + rr(b, 0, 0.1)),
          0.06,
          z,
          [1.2, 0.75, 1],
          { rough: 0.12 }
        )
      )
    );
    if (i % 3 === 0) tuftOf(b, s * (WD + 0.25), 0, z, 14, 0.34);
  }
  thrift(() => moss(b, 0.55, H * 0.72, -L * 0.7, 0.24, 0.2, 0.12));
  bed(b, 0.38, 0.02, -0.25, PI, '#c98a3a', ['#8f3a3a', '#efe0b8']);
  rug(b, -0.5, 0.35, 0.62, 1.1, 0.1, ['#8f3a3a', '#d9b46a', '#3f6a6a', '#d9b46a']);
  crateBox(b, 0.34, -0.62, 0, -0.85, 0.2);
  stormLamp(b, -0.62, 0.34 + 0.37, -0.85, 0.45, 1.5);
  for (const s of [-1, 1]) b.rail([s * 1.12, 0, L], [s * 1.12, 0, -L], 1.3);
  b.rail([-1.12, 0, -L], [1.12, 0, -L], 1.6);
};
// a deck round an enormous stump: you climb up to it and look out over the whole carnival
const stumpDeck = b => {
  const S = 2.05,
    Y = 2.3,
    BK = '#6f5138';
  made(b, MT.BARK, () => {
    const pts = [
      [0.98, -0.25],
      [0.84, 0.15],
      [0.7, 0.6],
      [0.64, 1.4],
      [0.63, 2.4],
      [0.66, 3.25],
      [0.64, 3.42]
    ].map(p => new THREE.Vector2(...p));
    b.add(new Turned(pts, b.far ? 12 : 26), BK, [0, 0, 0], [0, 0, 0], [1, 1, 1], 0, 0, 0.08);
    for (let i = 0; i < 7; i++) {
      const t = (i / 7) * TAU + 0.2,
        l = rr(b, 1.25, 1.7);
      b.tube(
        [
          [sin(t) * 0.55, 0.75, cos(t) * 0.55],
          [sin(t + 0.06) * 0.85, 0.24, cos(t + 0.06) * 0.85],
          [sin(t + 0.16) * l, -0.12, cos(t + 0.16) * l]
        ],
        0.24,
        0.08,
        BK,
        { per: 4 }
      );
    }
    // ridges of bark, and the one branch that was left
    if (!b.far)
      for (let i = 0; i < 18; i++) {
        const t = (i / 18) * TAU + rr(b, -0.1, 0.1),
          y = rr(b, 0.4, 1.2);
        b.tube(
          [
            [sin(t) * 0.69, y, cos(t) * 0.69],
            [sin(t + 0.05) * 0.645, y + 0.9, cos(t + 0.05) * 0.645],
            [sin(t) * 0.655, 3.36, cos(t) * 0.655]
          ],
          0.035,
          0.05,
          i % 2 ? '#614630' : '#7c5c40',
          { per: 1 }
        );
      }
    b.tube(
      [
        [0.4, 2.75, -0.2],
        [0.85, 3.1, -0.35],
        [1.12, 3.62, -0.42]
      ],
      0.17,
      0.11,
      BK,
      { per: 4 }
    );
  });
  W(b, () => {
    b.cyl(0.62, 0.62, 0.04, '#c9a06a', 0, 3.42, 0, [0, 0, 0], { seg: 26 });
    if (!b.far)
      for (const r of [0.14, 0.27, 0.4, 0.52])
        b.add(new Ring(r, 0.009, 3, 18), '#9a7145', [0.02, 3.44, 0.01], [PI / 2, 0, 0]);
    b.cyl(0.1, 0.1, 0.03, '#c9a06a', 1.13, 3.63, -0.425, [-0.1, 0, -0.45], { seg: 12 });
    const e = S - 0.1;
    for (const x of [-e, e])
      for (const z of [-e, e]) {
        b.cyl(0.095, 0.115, Y + 1.15, pick(b, PLANK), x, (Y + 0.95) / 2, z, [0, 0, 0], { seg: 11 });
        b.beam([x, Y - 0.72, z], [x - Math.sign(x) * 0.62, Y - 0.1, z], 0.05, '#7a5636', { seg: 7 });
        b.beam([x, Y - 0.72, z], [x, Y - 0.1, z - Math.sign(z) * 0.62], 0.05, '#7a5636', { seg: 7 });
      }
    for (const z of [-e, -0.8, 0.8, e]) b.box(S * 2, 0.16, 0.12, '#7a5636', 0, Y - 0.15, z, [0, 0, 0], { bevel: 0.02 });
  });
  // the planks, cut round the trunk
  planks(b, -S, S, -S, -0.68, Y - 0.05, PLANK, { w: 0.28, t: 0.09, rag: 0.07, grain: 1 });
  planks(b, -S, -0.66, -0.68, 0.68, Y - 0.05, PLANK, { w: 0.28, t: 0.09, rag: 0.05, grain: 1 });
  planks(b, 0.66, S, -0.68, 0.68, Y - 0.05, PLANK, { w: 0.28, t: 0.09, rag: 0.05, grain: 1 });
  planks(b, -S, S, 0.68, S, Y - 0.05, PLANK, { w: 0.28, t: 0.09, rag: 0.07, grain: 1 });
  // rails all round but for where the ladder comes up
  const e = S - 0.1,
    gate = [-1.35, -0.45],
    bar = (p, q) => {
      W(b, () => {
        b.beam([p[0], Y + 0.95, p[1]], [q[0], Y + 0.93, q[1]], 0.055, '#96683e', { seg: 9 });
        b.beam([p[0], Y + 0.5, p[1]], [q[0], Y + 0.52, q[1]], 0.04, '#8a5f38', { seg: 7 });
        const l = hypot(q[0] - p[0], q[1] - p[1]),
          n = Math.round(l / 0.62);
        for (let i = 1; i < n; i++) {
          const t = i / n,
            x = p[0] + (q[0] - p[0]) * t,
            z = p[1] + (q[1] - p[1]) * t;
          b.beam([x, Y, z], [x, Y + 0.94, z], 0.034, pick(b, PLANK), { seg: 7 });
        }
      });
      b.rail([p[0], Y, p[1]], [q[0], Y, q[1]], 1);
    };
  bar([-e, -e], [e, -e]);
  bar([-e, -e], [-e, e]);
  bar([e, -e], [e, e]);
  bar([-e, e], [gate[0], e]);
  bar([gate[1], e], [e, e]);
  W(b, () => {
    for (const x of gate) b.beam([x, Y - 0.1, e], [x, Y + 1.05, e], 0.055, '#7a5636', { seg: 9 });
  });
  // the ladder: steep steps, each one a tread you really stand on
  const n = 9,
    lx = (gate[0] + gate[1]) / 2,
    z0 = S + 1.35;
  W(b, () => {
    for (const s of [-1, 1])
      b.beam([lx + s * 0.4, -0.1, z0 + 0.06], [lx + s * 0.4, Y + 0.02, S - 0.02], 0.055, '#7a5636', { seg: 9 });
    for (let i = 1; i < n; i++) {
      const t = i / n;
      b.box(0.78, 0.05, 0.2, pick(b, PLANK), lx, Y * t - 0.02, z0 + (S - z0) * t, [0, rr(b, -0.03, 0.03), 0], {
        bevel: 0.012
      });
    }
  });
  // a hammock-cloth over the rail, cushions, and a spyglass
  drape(
    b,
    [e, Y + 0.97, 0.75],
    PI / 2,
    0.95,
    0.62,
    0.45,
    (u, v) => ['#c98a3a', '#efe0b8', '#8f3a3a'][floor(v * 12) % 3],
    { k: 2 }
  );
  cushion(b, -1.3, Y + 0.1, -1.3, 0.5, 0.6, '#3f7f7a', '#f0dcae');
  cushion(b, -0.55, Y + 0.1, -1.45, 0.1, 0.5, '#c86a4a', '#f0dcae');
  crateBox(b, 0.4, 1.4, Y, -1.4, 0.3);
  stormLamp(b, 1.4, Y + 0.4 + 0.41, -1.4, 0.5, 1.5);
  M(b, () => {
    b.beam([1.62, Y + 1.02, 1.55], [1.95, Y + 1.14, 1.98], 0.05, '#c9962c', { seg: 12 });
    b.beam([1.95, Y + 1.14, 1.98], [2.12, Y + 1.2, 2.2], 0.065, '#a87828', { seg: 12 });
  });
  b.post(0.74, 3.44, 0, 0);
  for (const [x, z] of [
    [-e, -e],
    [e, -e],
    [-e, e],
    [e, e]
  ]) {
    b.post(0.13, Y, x, z);
    tuftOf(b, x, 0, z + 0.1, 14, 0.4);
  }
  thrift(() => moss(b, 0.9, 0.3, 0.5, 0.4, 0.3, 0.16));
  thrift(() => moss(b, -0.5, 3.46, -0.2, 0.28, 0.22, 0.1));
  ivy(b, 0.1, Y - 0.2, 0.66, 0.8, 1.5, 'x', { out: 1 });
};
// a cat in two colours, its eyes going round and round: r is half its width
export const catFace = (b, r) => {
  const half = (s, col, dark) => {
    lump(b, r, col, s * r * 0.34, 0, 0, [0.72, 0.86, 0.24], { rough: 0.03, vary: 0.04 });
    b.beam([s * r * 0.62, r * 0.5, 0], [s * r * 0.84, r * 1.22, 0], r * 0.26, col, { r2: r * 0.03, seg: 12 });
    b.beam([s * r * 0.63, r * 0.55, r * 0.12], [s * r * 0.8, r * 1.02, r * 0.06], r * 0.13, dark, {
      r2: r * 0.02,
      seg: 10
    });
  };
  P(b, () => {
    half(-1, '#8fc07a', '#d77fa8');
    half(1, '#5fa3c4', '#d77fa8');
    for (const s of [-1, 1]) {
      lump(b, r * 0.27, '#f6ecd6', s * r * 0.42, r * 0.06, r * 0.2, [1, 1, 0.3], { rough: 0 });
      const q = [];
      for (let i = 0; i <= 26; i++) {
        const t = (i / 26) * TAU * 2.6,
          k = r * 0.23 * (1 - i / 27);
        q.push([s * r * 0.42 + cos(t) * k, r * 0.06 + sin(t * s) * k, r * 0.285]);
      }
      if (!b.far) b.tube(q, r * 0.022, r * 0.018, '#c2397a', { per: 1 });
      for (let i = 0; i < 3; i++)
        b.beam(
          [s * r * 0.3, -r * 0.3 + i * r * 0.05, r * 0.24],
          [s * r * 1.12, -r * (0.16 + 0.2 * i), r * 0.28],
          r * 0.014,
          '#3a2c2c',
          { seg: 4 }
        );
    }
    lump(b, r * 0.09, '#e0566f', 0, -r * 0.2, r * 0.27, [1.2, 0.8, 0.6], { rough: 0 });
    for (const s of [-1, 1])
      b.tube(
        [
          [0, -r * 0.26, r * 0.26],
          [s * r * 0.12, -r * 0.42, r * 0.26],
          [s * r * 0.3, -r * 0.34, r * 0.25]
        ],
        r * 0.022,
        r * 0.018,
        '#3a2c2c',
        { per: 3 }
      );
    for (let i = -1; i <= 1; i++)
      b.box(r * 0.03, r * 0.2, r * 0.03, '#3a2c2c', 0, r * (0.42 - 0.14 * abs(i)) + i * 0, r * 0.25, [0, 0, i * 0.5]);
  });
};
// the cat shack: purple boards, a hatch to lean out of, a rusty roof
const catShack = b => {
  const X = 2.05,
    Z = 1.55,
    H0 = 2.05,
    H1 = 2.75,
    PU = ['#7a5f86', '#6b5276', '#8a6c93', '#5f4a66', '#7d6a72'],
    h = z => H1 - ((Z - z) / (2 * Z)) * (H1 - H0);
  // in front: the hatch. The roof falls to the back
  on(b, [0, 0, Z], 0, () => {
    planksWall(b, -X, -0.55, 0, H1 - 0.05, PU);
    planksWall(b, 1.45, X, 0, H1 - 0.05, PU);
    planksWall(b, -0.55, 1.45, 0, 0.98, PU);
    planksWall(b, -0.55, 1.45, 2.08, H1 - 0.05, PU);
  });
  on(b, [0, 0, -Z], PI, () => planksWall(b, -X, X, 0, H0 - 0.05, PU));
  on(b, [-X, 0, 0], -PI / 2, () => planksWall(b, -Z, Z, 0, 0, PU, { top: x => h(x) - 0.06 }));
  on(b, [X, 0, 0], PI / 2, () => {
    planksWall(b, -Z, -0.55, 0, 0, PU, { top: x => h(-x) - 0.06 });
    planksWall(b, 0.45, Z, 0, 0, PU, { top: x => h(-x) - 0.06 });
    planksWall(b, -0.55, 0.45, 1.98, 0, PU, { top: x => h(-x) - 0.06 });
  });
  W(b, () => {
    for (const [x, z] of [
      [-X, -Z],
      [X, -Z],
      [-X, Z],
      [X, Z]
    ])
      b.cyl(0.075, 0.085, h(z) + 0.1, '#5f4a36', x, h(z) / 2 - 0.05, z, [0, 0, 0], { seg: 9 });
    b.box(2.3, 0.07, 0.5, '#96683e', 0.45, 1.0, Z + 0.12, [0.03, 0, 0], { bevel: 0.02 });
    for (const x of [-0.45, 1.35]) b.beam([x, 0.62, Z + 0.04], [x, 0.97, Z + 0.32], 0.03, '#7a5636', { seg: 6 });
    // the hatch itself, propped open
    on(b, [0.45, 2.08, Z + 0.05], 0, () => {
      b.m.multiply(new THREE.Matrix4().makeRotationX(-1.05));
      for (let i = 0; i < 8; i++)
        b.box(0.24, 1.02, 0.05, pick(b, PU), (i - 3.5) * 0.25, -0.51, 0, [0, 0, 0], { vary: 0.06 });
      for (const y of [-0.15, -0.85]) b.box(1.96, 0.1, 0.05, '#5f4a36', 0, y, 0.05, [0, 0, 0], { bevel: 0.01 });
    });
    for (const x of [-0.42, 1.32]) b.beam([x, 1.03, Z + 0.3], [x, 1.62, Z + 0.86], 0.024, '#7a5636', { seg: 6 });
    // the door, standing open against the wall
    on(b, [X + 0.07, 0, -0.5], PI / 2 + 0.25, () => {
      for (let i = 0; i < 4; i++)
        b.box(0.235, 1.9, 0.05, pick(b, ['#5d8a86', '#547d79', '#66958f']), 0.13 + i * 0.24, 0.99, 0.05, [0, 0, 0], {
          vary: 0.06
        });
      for (const y of [0.35, 1.6]) b.box(0.94, 0.11, 0.04, '#4c6f6c', 0.49, y, 0.095, [0, 0, 0], { bevel: 0.01 });
    });
  });
  const RU = ['#9a5433', '#a8613c', '#8a4a30', '#8f7a6c', '#b0683f'];
  pitch(b, -X - 0.28, X + 0.28, H0 - 0.11, -Z - 0.34, H1 + 0.1, Z + 0.42, RU, { deep: 0.05 });
  planks(b, -X, X, -Z, Z, 0.03, GREY, { w: 0.34, t: 0.06, rag: 0, grain: 0 });
  P(b, () => {
    for (const [x, y, w, t, c] of [
      [-1.5, 0.5, 0.5, 0.1, '#a583b5'],
      [1.75, 0.55, 0.42, -0.08, '#8a5a78'],
      [0.3, 0.42, 0.46, 0.05, '#9a6a4a']
    ]) {
      b.box(w, w * 0.9, 0.025, c, x, y, Z + 0.055, [0, 0, t], { bevel: 0.008 });
      if (!b.far)
        for (const [i, j] of [
          [-1, -1],
          [1, -1],
          [1, 1],
          [-1, 1]
        ])
          b.blob(0.018, '#4c4744', x + i * w * 0.4, y + j * w * 0.36, Z + 0.07);
    }
  });
  on(b, [-1.28, 1.78, Z + 0.24], -0.04, () => catFace(b, 0.72));
  // inside: shelves with jars, a stool, a rug, a lamp
  W(b, () => {
    for (const y of [1.05, 1.5]) b.box(2.6, 0.05, 0.28, '#96683e', -0.3, y, -Z + 0.2, [0, 0, 0], { bevel: 0.01 });
  });
  for (let i = 0; i < 9; i++)
    bottle(b, -1.45 + i * 0.29, i % 2 ? 1.525 : 1.075, -Z + 0.2, rr(b, 0.2, 0.3), PATCH[i % 6]);
  rug(b, 0.2, 0.1, 1.5, 1, 0.1, ['#5fa3c4', '#efe0b8', '#8fc07a', '#efe0b8', '#d77fa8']);
  crateBox(b, 0.44, 0.35, 0.06, 0.55, 0.2);
  cushion(b, 0.35, 0.58, 0.55, 0.2, 0.42, '#d77fa8', '#efe0b8');
  bed(b, -1.35, 0.08, -0.15, 0, '#8fc07a', ['#5fa3c4', '#efe0b8']);
  stormLamp(b, 0.3, 2.3, 0, 0.55, 1.5);
  C(b, () => b.beam([0.3, 2.3, 0], [0.3, 2.46, 0], 0.012, CORD, { seg: 5 }));
  b.solid(0.16, H1, Z * 2, -X, -1, 0);
  b.solid(X * 2, H0, 0.16, 0, -1, -Z);
  b.solid(0.16, H1, 0.95, X, -1, -1.05);
  b.solid(0.16, H1, 1.1, X, -1, 1);
  b.solid(1.5, H1, 0.16, -1.3, -1, Z);
  b.solid(0.6, H1, 0.16, 1.75, -1, Z);
  b.solid(2, 1.02, 0.3, 0.45, -1, Z + 0.06);
  for (const [x, z] of [
    [-2.1, 1.3],
    [-1.2, 1.75],
    [1.9, 1.7],
    [-2.15, -0.9],
    [1.1, -1.75]
  ])
    tuftOf(b, x, 0, z, 18, 0.45);
  ivy(b, X + 0.03, 2.2, 1.1, 0.8, 1.9, 'z', { out: 1 });
  thrift(() => moss(b, -1.1, H0 + 0.28, -0.9, 0.5, 0.35, 0.16));
};
// a hut of scraps: tin, doors, crates, a road sign. Nobody cut anything to size
const patchHut = b => {
  const X = 1.72,
    Z = 1.5,
    H = 2.1,
    T = 2.95,
    WL = ['#c9b795', '#b39a78', '#a57f6a', '#8f8a80', '#bfa98a', '#7f7268', '#b98a72'],
    gab = x => H + (T - H) * (1 - abs(x) / X);
  const walls = [
    [0, Z, 0, X, 1],
    [0, -Z, PI, X, 1],
    [X, 0, PI / 2, Z, 0],
    [-X, 0, -PI / 2, Z, 0]
  ];
  for (const [i, [x, z, a, h, g]] of walls.entries())
    on(b, [x, 0, z], a, () => {
      const top = g ? q => gab(q) - 0.05 : () => H;
      if (i === 0) {
        planksWall(b, -h, -0.1, 0, 0, WL, { top, w: 0.3 });
        planksWall(b, 0.9, h, 0, 0, WL, { top, w: 0.28 });
        planksWall(b, -0.1, 0.9, 1.98, 0, WL, { top, w: 0.3 });
      } else planksWall(b, -h, h, 0, 0, WL, { top, w: 0.34 });
      // whatever was there, nailed over the holes
      const S = [
        [
          [-1.05, 0.5, 0.95, 0.85, '#8a5a52'],
          [-0.75, 2.25, 0.7, 0.4, '#6f8a88']
        ],
        [
          [-0.8, 0.6, 1, 1, '#7f8a80'],
          [0.7, 1.35, 1.1, 0.8, '#b9a27c'],
          [0.5, 0.35, 0.8, 0.6, '#a5503a']
        ],
        [
          [-0.9, 0.5, 0.9, 0.9, '#c09a9a'],
          [0.85, 0.45, 1, 0.8, '#6e6a66'],
          [1, 1.55, 0.7, 0.8, '#d0b68a']
        ],
        [
          [-0.75, 1.35, 1, 1.1, '#9a6a5a'],
          [0.7, 0.65, 1.1, 1, '#8fa09a'],
          [0.75, 1.65, 0.8, 0.6, '#c98a5a']
        ]
      ][i];
      P(b, () => {
        for (const [k, [px, py, w, hh, c]] of S.entries()) {
          const t = rr(b, -0.05, 0.05);
          b.box(w, hh, 0.03, c, px, py, 0.05 + k * 0.006, [0, 0, t], { bevel: 0.008, vary: 0.05 });
          if (!b.far)
            for (const [u, v] of [
              [-1, -1],
              [1, -1],
              [1, 1],
              [-1, 1]
            ])
              b.box(
                0.035,
                0.035,
                0.02,
                '#5a524c',
                px + u * w * 0.44,
                py + v * hh * 0.42,
                0.07 + k * 0.006,
                [0, 0, 0.785]
              );
        }
      });
    });
  // a window that looks out, with a sill and a flowerpot
  on(b, [X, 0, 0], PI / 2, () => {
    made(b, MT.PLAIN, () => b.box(0.62, 0.6, 0.02, '#e9b45c', 0.1, 1.42, 0.06, [0, 0, 0], { glow: 0.9, vary: 0.03 }));
    W(b, () => {
      for (const [x, y, w, h] of [
        [0.1, 1.76, 0.82, 0.1],
        [0.1, 1.08, 0.9, 0.1],
        [-0.27, 1.42, 0.09, 0.62],
        [0.47, 1.42, 0.09, 0.62],
        [0.1, 1.42, 0.035, 0.6],
        [0.1, 1.42, 0.62, 0.035]
      ])
        b.box(w, h, 0.07, '#6a4a34', x, y, 0.09, [0, 0, 0], { bevel: 0.01 });
      b.box(0.95, 0.05, 0.22, '#96683e', 0.1, 1.05, 0.17, [0, 0, 0], { bevel: 0.01 });
      b.cyl(0.075, 0.055, 0.13, '#b5603f', 0.35, 1.14, 0.19, [0, 0, 0], { seg: 14 });
    });
    tuftOf(b, 0.35, 1.2, 0.19, 10, 0.2);
  });
  // the door, a real one, standing open
  W(b, () => {
    for (const x of [-0.12, 0.92]) b.box(0.1, 2.02, 0.12, '#6a4a34', x, 1, Z + 0.02, [0, 0, 0], { bevel: 0.015 });
    b.box(1.16, 0.11, 0.13, '#6a4a34', 0.4, 2.02, Z + 0.02, [0, 0, 0], { bevel: 0.015 });
  });
  on(b, [0.94, 0.04, Z + 0.08], PI - 0.75, () => {
    P(b, () => {
      b.box(0.94, 1.9, 0.05, '#c78f96', -0.47, 0.96, 0, [0, 0, 0], { bevel: 0.01, vary: 0.05 });
      if (!b.far)
        for (const s of [-1, 1])
          for (const [x, y, h] of [
            [-0.26, 1.42, 0.68],
            [-0.68, 1.42, 0.68],
            [-0.26, 0.5, 0.72],
            [-0.68, 0.5, 0.72]
          ])
            b.box(0.3, h, 0.02, '#b67c84', x, y, s * 0.028, [0, 0, 0], { bevel: 0.008 });
    });
    M(b, () => {
      for (const s of [-1, 1]) b.blob(0.04, '#c9962c', -0.86, 0.95, s * 0.06);
    });
  });
  // tin on the roof, some of it cloth, a tyre so that it stays
  const TN = ['#9a8f84', '#b9a98c', '#a5735a', '#8c9490', '#c0ad92', '#7f7a74'];
  for (const s of [1, -1])
    on(b, [0, 0, 0], s > 0 ? PI / 2 : -PI / 2, () =>
      pitch(b, -Z - 0.32, Z + 0.32, H - 0.2, X + 0.36, T + 0.07, 0, TN, { deep: 0.045, ragged: 0.1 })
    );
  W(b, () => b.beam([0, T + 0.06, -Z - 0.3], [0, T + 0.07, Z + 0.3], 0.075, '#7a5636', { seg: 9 }));
  const slope = (u, v) => {
    const x = 0.15 + v * 1.5;
    return [x, T + 0.16 - (x / (X + 0.36)) * (T - H + 0.27) + 0.02 * sin(u * 9 + v * 6), 1.15 - u * 1.25];
  };
  cloth(b, slope, 8, 8, (u, v) => ['#c78f96', '#b98a4a', '#7f9a92', '#d8c08a'][(floor(u * 3) + floor(v * 3) * 2) % 4], {
    th: 0.016,
    sway: 0.02
  });
  planks(b, -X, X, -Z, Z, 0.03, GREY, { w: 0.34, t: 0.06, rag: 0, grain: 0 });
  bed(b, -1.1, 0.07, -0.35, 0, '#b5563f', ['#efe0b8', '#3f6a6a']);
  rug(b, 0.45, 0.2, 1.1, 1.2, 0.1, ['#6a5a86', '#e3c98a', '#a8452f', '#e3c98a', '#6a5a86']);
  crateBox(b, 0.42, 1.25, 0.06, -1.05, 0.15);
  stormLamp(b, 1.25, 0.06 + 0.42 + 0.41, -1.05, 0.5, 1.5);
  W(b, () => {
    b.box(1.3, 0.045, 0.24, '#96683e', 0.3, 1.5, -Z + 0.17, [0, 0, 0], { bevel: 0.01 });
  });
  for (let i = 0; i < 5; i++) bottle(b, -0.2 + i * 0.24, 1.525, -Z + 0.17, rr(b, 0.18, 0.28), PATCH[(i * 2) % 6]);
  b.solid(0.16, H, Z * 2, -X, -1, 0);
  b.solid(0.16, H, Z * 2, X, -1, 0);
  b.solid(X * 2, H, 0.16, 0, -1, -Z);
  b.solid(X - 0.1, H, 0.16, (-X - 0.1) / 2, -1, Z);
  b.solid(X - 0.9, H, 0.16, (X + 0.9) / 2, -1, Z);
  ivy(b, X + 0.05, 2, -1, 0.7, 1.8, 'z', { out: 1 });
  ivy(b, -X - 0.05, 1.9, 0.8, 0.9, 1.7, 'z', { out: -1 });
  for (const [x, z] of [
    [-1.6, 1.65],
    [1.5, 1.7],
    [1.9, -0.9],
    [-1.9, 0.5],
    [-1.9, -1.2],
    [0.2, -1.7]
  ])
    tuftOf(b, x, 0, z, 18, 0.42);
};
// a sheet over a stick, and a bedroll
const leanTo = (c, roll, sheet) => b => {
  const H = 1.5,
    w = 0.98,
    zf = 0.55,
    zb = -1.0,
    f = (u, v) => [
      (u - 0.5) * 2 * (w + 0.06 * v) + 0.025 * sin(v * 9),
      H * (1 - v) ** 1.0 - 0.13 * sin(PI * v) * (0.7 + 0.5 * sin(PI * u)) + 0.03 + 0.02 * sin(u * 17) * v,
      zf + (zb - zf) * v
    ];
  for (const s of [-1, 1])
    for (const q of [-1, 1])
      trunk(b, [s * (w + 0.12) + q * 0.02, -0.12, zf + q * 0.5], [s * (w + 0.06), H + 0.28, zf - q * 0.1], 0.042, {
        stubs: 1,
        bend: 0.01
      });
  trunk(b, [-w - 0.3, H - 0.02, zf], [w + 0.3, H + 0.03, zf], 0.042, { stubs: 2, bend: 0.01 });
  for (const s of [-1, 1])
    C(b, () => {
      for (let i = 0; i < 3; i++)
        b.add(
          new Ring(0.075, 0.017, 5, 10),
          CORD,
          [s * (w + 0.06), H + (i - 1) * 0.045, zf],
          [0.3 * cos(i * 2), PI / 2, 0.3]
        );
    });
  cloth(b, f, b.far ? 4 : 14, b.far ? 3 : 10, (u, v) => (v > 0.9 ? c[2] : v < 0.08 ? c[1] : c[0]), {
    th: 0.014,
    under: c[1],
    sway: 0.015
  });
  // what hangs over the front
  cloth(
    b,
    (u, v) => {
      const p = f(u, 0);
      return [p[0], p[1] + 0.02 - v * (0.2 + 0.05 * fray(u * 4)), zf + 0.05 + 0.03 * sin(u * 15) * v];
    },
    b.far ? 3 : 14,
    2,
    c[1],
    { th: 0.012, sway: 0.05 }
  );
  if (!b.far) mend(b, f, 0.7, 0.45, 0.24, 0.24, PATCH[c[3]], 1, 2);
  W(b, () => {
    for (const s of [-1, 1])
      b.cyl(0.035, 0.045, 0.34, '#7a5636', s * (w + 0.04), 0.06, zb - 0.02, [-0.35, 0, 0], { seg: 8 });
  });
  // the bedroll: thick, slept in, the blanket pushed back
  C(b, () => {
    b.box(1.72, 0.12, 0.78, '#cbbd9d', 0, 0.08, -0.05, [0, 0.03, 0], { bevel: 0.05 });
    b.cyl(0.13, 0.13, 0.56, roll, 0.66, 0.24, -0.06, [PI / 2, 0, 0.06], { seg: 16 });
    for (const z of [-0.22, 0.1]) b.add(new Ring(0.135, 0.013, 5, 16), CORD, [0.66, 0.24, z]);
  });
  cloth(
    b,
    (u, v) => {
      const q = abs(v * 2 - 1);
      return [
        -0.9 + u * 1.28,
        0.17 + 0.035 * sin(u * 13 + v * 5) + 0.05 * u * (1 - q) + 0.05 * clamp((u - 0.86) * 9) - 0.15 * q ** 5,
        (v - 0.5) * 0.94 - 0.05 + 0.02 * sin(u * 11)
      ];
    },
    b.far ? 4 : 14,
    b.far ? 4 : 10,
    (u, v) => (u > 0.86 ? '#d9cdb0' : sheet),
    { th: 0.018 }
  );
  mug(b, -0.62, 0.0, 0.72, '#d8553a');
  for (const [x, z] of [
    [-1.15, 0.2],
    [1.15, -0.5],
    [0.5, -1.15],
    [-0.5, -1.12]
  ])
    tuftOf(b, x, 0, z, 14, 0.32);
  b.post(0.1, 1.5, -w - 0.1, zf);
  b.post(0.1, 1.5, w + 0.1, zf);
  b.rail([-w, 0, -0.5], [w, 0, -0.5], 1);
};
export const TENTS = {
  'jest-yellow-tent': yellowTent,
  'jest-striped-tent': stripedTent,
  'jest-pavilion': pavilion,
  'jest-fallen-tent': fallenTent,
  'jest-skull-tent': skullTent,
  'jest-stump-deck': stumpDeck,
  'jest-kat-shack': catShack,
  'jest-patch-hut': patchHut,
  'jest-bed-sand': leanTo(['#dcc79a', '#cbb484', '#a89263', 3], '#7f7450', '#8a7a52'),
  'jest-bed-teal': leanTo(['#4f8a84', '#417570', '#4a6d5a', 1], '#3f6f6a', '#3a6f69')
};
