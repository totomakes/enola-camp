// What Jesterday's tents and stalls have in common: canvas that tears along a ragged line, cloth hung over a bar, poles tied with rope, pegs, pennants and strings of bulbs.
import * as THREE from 'three';
import { Build } from './models.js';
import { chamfer, own, tube } from './look.js';
import { moss, rope, tuftOf } from './kit.js';
import { litMat, pack, U } from './world.js';
import { at } from './trim.js';
// ---- weight. Every piece is built twice: once to stand beside, and once, with a small part of the triangles, to be seen from far away.
// Lean spends its corners by size: a nail gets six, a beach ball many. Far keeps the largest parts until its budget is gone.
const V = (...a) => new THREE.Vector3(...a),
  SIDES = [
    [0.8, 24],
    [0.4, 20],
    [0.16, 18],
    [0.07, 14],
    [0.03, 9],
    [0.014, 6],
    [0, 4]
  ],
  round = r => {
    const n = SIDES.find(q => r >= q[0])[1];
    return Build.lite ? Math.max(r < 0.02 ? 3 : 4, Math.round(n * 0.75)) : n;
  },
  span = a => {
    const lo = [9e9, 9e9, 9e9],
      hi = [-9e9, -9e9, -9e9];
    for (let i = 0; i < a.length; i++) {
      const q = i % 3;
      if (a[i] < lo[q]) lo[q] = a[i];
      if (a[i] > hi[q]) hi[q] = a[i];
    }
    return [lo, hi];
  },
  LISTS = [
    ['p', 3],
    ['c', 3],
    ['f', 2],
    ['l', 4],
    ['n', 3],
    ['iw', 1]
  ],
  // after so many numbers a long loop may stop for breath
  BIT = 45000,
  // only the triangles for which ok(first point) is true
  sift = (b, ok) => {
    const N = b.p.length / 3,
      yes = [];
    for (let i = 0; i < N; i += 3) if (ok(i)) yes.push(i);
    for (const [k, w] of LISTS) {
      const a = b[k],
        o = new Array(yes.length * 3 * w);
      let n = 0;
      for (const i of yes) for (let q = i * w; q < (i + 3) * w; q++) o[n++] = a[q];
      b[k] = o;
    }
  },
  // what a sawn or cut shape was made from, if nobody has bent it since
  cutFrom = g => {
    const q = g.parameters;
    if (g.type !== 'ExtrudeGeometry' || !q || g.attributes.own) return null;
    const S = Array.isArray(q.shapes) ? q.shapes : [q.shapes],
      o = q.options,
      t = o.bevelEnabled ? o.bevelThickness : 0,
      [lo, hi] = span(g.attributes.position.array);
    return Math.abs(lo[2] + t) < 1e-4 && Math.abs(hi[2] - o.depth - t) < 1e-4 ? { S, o, t, lo, hi } : null;
  };
class Lean extends Build {
  add(g, ...a) {
    const q = g.parameters,
      P = g.attributes.position.array;
    if (g.type === 'TorusGeometry' && Math.abs(P[0] - q.radius - q.tube) < 1e-5) {
      const tall = span(P)[1][2] / q.tube;
      const n = (q.radius > 0.5 ? 34 : q.radius > 0.2 ? 22 : q.radius > 0.07 ? 16 : 14) * (q.arc / TAU);
      g = new THREE.TorusGeometry(
        q.radius,
        q.tube,
        Math.min(
          q.radialSegments,
          Build.lite ? (q.tube > 0.05 ? 7 : q.tube > 0.03 ? 5 : 3) : q.tube > 0.05 ? 9 : q.tube > 0.025 ? 6 : 4
        ),
        Math.max(3, Math.min(q.tubularSegments, Math.ceil(n * (Build.lite ? 0.8 : 1)))),
        q.arc
      );
      // a coil that was pulled tall stays tall
      if (tall > 1.05) g.scale(1, 1, tall);
    } else if (g.type === 'LatheGeometry' && !g.attributes.own) {
      const n = Math.ceil((round(Math.max(...q.points.map(p => p.x))) * 1.25 * q.phiLength) / TAU);
      if (n < q.segments && q.points.length * (q.segments + 1) * 3 === P.length)
        g = new THREE.LatheGeometry(q.points, Math.max(2, n), q.phiStart, q.phiLength);
    } else {
      const c = cutFrom(g);
      if (c && !c.t && c.o.depth < 0.0085) {
        // paint and rust: nobody sees the back of them
        g = new THREE.ShapeGeometry(c.S, 6);
        g.translate(0, 0, c.o.depth);
      } else if (c && c.t) {
        const plain = Build.lite || c.t < 0.005;
        g = new THREE.ExtrudeGeometry(
          c.S,
          plain ? { depth: c.o.depth + c.t * 2, bevelEnabled: false } : { ...c.o, bevelSegments: 1 }
        );
        if (plain) g.translate(0, 0, -c.t);
      }
    }
    return super.add(g, ...a);
  }
  box(w, h, d, col, x = 0, y = 0, z = 0, r = [0, 0, 0], o = {}) {
    return this.add(
      Math.min(w, h, d) < (Build.lite ? 0.3 : 0.09) ? new THREE.BoxGeometry(w, h, d) : chamfer(w, h, d),
      col,
      [x, y, z],
      r,
      [1, 1, 1],
      o.sway,
      o.glow,
      o.vary
    );
  }
  cyl(rt, rb, h, col, x = 0, y = 0, z = 0, r = [0, 0, 0], o = {}) {
    const n = Math.min(Math.max(6, round(Math.max(rt, rb))), Math.max(6, o.seg || 99));
    return this.add(new THREE.CylinderGeometry(rt, rb, h, n, 1), col, [x, y, z], r, [1, 1, 1], o.sway, o.glow, o.vary);
  }
  blob(rad, col, x, y, z, s = [1, 1, 1], o = {}) {
    const size = rad * Math.max(...s);
    // the head of a nail: a low hat
    if (rad < 0.03 && s[1] === 0.45)
      return this.add(
        new THREE.ConeGeometry(rad * 1.15, rad * 0.7, Build.lite ? 4 : 6, 1, true),
        col,
        [x, y + rad * 0.25, z],
        [0, this.R() * 6, 0],
        [1, 1, 1],
        o.sway,
        o.glow,
        o.vary ?? 0.1
      );
    const k = (size > 0.45 ? 3 : size > 0.13 ? 2 : size > 0.034 ? 1 : 0) - (Build.lite && size > 0.06 ? 1 : 0);
    return super.blob(rad, col, x, y, z, s, { ...o, plain: 1, d: Math.min(o.d ?? 9, k) });
  }
  beam(a, b, r, col, o = {}) {
    if (o.flat) return super.beam(a, b, r, col, o);
    a = V(...a);
    b = V(...b);
    const d = b.clone().sub(a),
      w = Math.max(r, o.r2 ?? r),
      g = own(
        new THREE.CylinderGeometry(o.r2 ?? r, r, d.length(), Math.min(round(w), w < 0.07 ? 7 : 99), 1, w < 0.012)
      );
    g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), d.normalize()));
    return this.add(g, col, a.add(b).multiplyScalar(0.5).toArray(), [0, 0, 0], [1, 1, 1], o.sway, o.glow, o.vary);
  }
  tube(pts, r0, r1, col, o = {}) {
    const r = Math.max(r0, r1),
      [lo, hi] = span(pts.flat()),
      // a handle or a shackle is looked at from close by: it keeps its bend. A long rope hardly has one
      small = Math.hypot(...hi.map((v, k) => v - lo[k])) < 0.7,
      per = small
        ? Math.min(o.per ?? 3, Build.lite ? 3 : 4)
        : Math.min(o.per ?? 3, Build.lite || r < 0.016 ? (pts.length > 4 ? 1 : 2) : 2);
    return this.add(
      tube(pts, r0, r1, Math.max(round(r), r > 0.05 ? 6 : 3), per),
      col,
      [0, 0, 0],
      [0, 0, 0],
      [1, 1, 1],
      o.sway,
      o.glow,
      o.vary ?? 0.04
    );
  }
  // The same as finish() in models.js, but it stops for breath, and leaves out what is under the ground (cut) and the undersides
  // nobody can get his eyes below
  *finishing(cut) {
    const P = this.p,
      yes = [];
    for (let i = 0; i < P.length; i += 9) {
      if (i % BIT === 0) yield;
      if (cut) {
        const hi = Math.max(P[i + 1], P[i + 4], P[i + 7]);
        if (hi < -0.05) continue;
        if (hi <= 0.42) {
          const ux = P[i + 3] - P[i],
            uy = P[i + 4] - P[i + 1],
            uz = P[i + 5] - P[i + 2],
            vx = P[i + 6] - P[i],
            vy = P[i + 7] - P[i + 1],
            vz = P[i + 8] - P[i + 2],
            ny = uz * vx - ux * vz;
          if (ny <= -0.7 * Math.hypot(uy * vz - uz * vy, ny, ux * vy - uy * vx)) continue;
        }
      }
      yes.push(i / 3);
    }
    const g = new THREE.BufferGeometry(),
      N = yes.length * 3,
      got = {};
    for (const [k, w] of LISTS) {
      if (k === 'iw') continue;
      const a = this[k],
        o = (got[k] = new Float32Array(N * w));
      let n = 0;
      for (let i = 0; i < yes.length; i++) {
        if (i % (BIT / 9) === 0) yield;
        for (let q = yes[i] * w, e = q + 3 * w; q < e; q++) o[n++] = a[q];
      }
      this[k] = { length: a.length };
    }
    this.iw = [];
    const { p: pos, n: own } = got,
      nr = new Float32Array(N * 3),
      fn = new Float32Array(N),
      // corners in the same place, as a chain: first one by place, then from each to the one before
      spot = new Map(),
      next = new Int32Array(N).fill(-1),
      at0 = new Float64Array(N).fill(-1),
      free = q => !own[q] && !own[q + 1] && !own[q + 2];
    for (const [k, v, w] of [
      ['position', pos, 3],
      ['color', got.c, 3],
      ['fx', got.f, 2],
      ['lc', got.l, 4]
    ])
      g.setAttribute(k, new THREE.BufferAttribute(v, w));
    for (let i = 0; i < N; i += 3) {
      if (i % (BIT / 9) === 0) yield;
      const a = i * 3,
        ux = pos[a + 3] - pos[a],
        uy = pos[a + 4] - pos[a + 1],
        uz = pos[a + 5] - pos[a + 2],
        vx = pos[a + 6] - pos[a],
        vy = pos[a + 7] - pos[a + 1],
        vz = pos[a + 8] - pos[a + 2],
        nx = uy * vz - uz * vy,
        ny = uz * vx - ux * vz,
        nz = ux * vy - uy * vx,
        l = Math.sqrt(nx * nx + ny * ny + nz * nz) || 1e-9;
      for (let j = i; j < i + 3; j++) {
        const q = j * 3;
        nr[q] = nx;
        nr[q + 1] = ny;
        nr[q + 2] = nz;
        fn[j] = l;
        if (!free(q)) continue;
        const k =
          ((Math.round(pos[q] * 400) + 32768) * 131072 + Math.round(pos[q + 1] * 400) + 32768) * 131072 +
          Math.round(pos[q + 2] * 400) +
          32768;
        at0[j] = k;
        next[j] = spot.get(k) ?? -1;
        spot.set(k, j);
      }
    }
    const out = new Float32Array(N * 3);
    for (let i = 0; i < N; i++) {
      if (i % (BIT / 9) === 0) yield;
      const q = i * 3,
        a = nr[q],
        b = nr[q + 1],
        c = nr[q + 2];
      let x = a,
        y = b,
        z = c;
      if (at0[i] < 0) {
        x = own[q];
        y = own[q + 1];
        z = own[q + 2];
      } else
        for (let j = spot.get(at0[i]); j >= 0; j = next[j]) {
          if (j === i) continue;
          const w = j * 3;
          if (nr[w] * a + nr[w + 1] * b + nr[w + 2] * c > 0.44 * fn[i] * fn[j]) {
            x += nr[w];
            y += nr[w + 1];
            z += nr[w + 2];
          }
        }
      const l = Math.sqrt(x * x + y * y + z * z) || 1;
      out[q] = x / l;
      out[q + 1] = y / l;
      out[q + 2] = z / l;
    }
    g.setAttribute('normal', new THREE.BufferAttribute(out, 3));
    return g;
  }
}
class Far extends Build {
  constructor(seed) {
    super(seed);
    this.far = true;
    this.parts = [];
  }
  add(g, color, p = [0, 0, 0], r, s = [1, 1, 1], ...a) {
    const c = cutFrom(g),
      [lo, hi] = span(g.attributes.position.array),
      d = hi.map((v, i) => (v - lo[i]) * s[i]),
      [u, v] = [...d].sort((m, n) => n - m);
    if (u < 0.3 || u * v < 0.02) return this;
    if (c) {
      const pts = c.S[0].getPoints(4),
        full = Math.abs(THREE.ShapeUtils.area(pts)) / ((hi[0] - lo[0]) * (hi[1] - lo[1]));
      if (full > 0.8) {
        g = d[2] < 0.05 ? new THREE.PlaneGeometry(d[0], d[1]) : new THREE.BoxGeometry(...d);
        g.translate((lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, d[2] < 0.05 ? hi[2] : (lo[2] + hi[2]) / 2);
      } else {
        const k = Math.max(1, Math.ceil(pts.length / 14));
        g = new THREE.ShapeGeometry(new THREE.Shape(pts.filter((_, i) => i % k === 0)), 1);
        g.translate(0, 0, hi[2]);
      }
    } else if (g.type === 'TorusGeometry') {
      const q = g.parameters;
      if (q.radius < 0.3) return this;
      if (!g.attributes.own) g = new THREE.TorusGeometry(q.radius, q.tube, 3, 10, q.arc);
    } else if (g.type === 'LatheGeometry') {
      const q = g.parameters,
        k = Math.ceil(q.points.length / 5);
      g = new THREE.LatheGeometry(
        q.points.filter((_, i) => i % k === 0 || i === q.points.length - 1),
        Math.max(1, Math.round((8 * q.phiLength) / TAU)),
        q.phiStart,
        q.phiLength
      );
    }
    const from = this.p.length / 3;
    super.add(g, color, p, r, s, ...a);
    this.parts.push({
      a: from,
      e: this.p.length / 3,
      w: (u * Math.max(v, 0.06)) / Math.sqrt(this.p.length / 9 - from / 3)
    });
    return this;
  }
  beam(a, b, r, col, o = {}) {
    if (o.flat) return this;
    a = V(...a);
    b = V(...b);
    const d = b.clone().sub(a),
      w = Math.max(r, o.r2 ?? r),
      g = new THREE.CylinderGeometry(o.r2 ?? r, r, d.length(), w > 0.15 ? 5 : 3, 1, true);
    g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), d.normalize()));
    return this.add(g, col, a.add(b).multiplyScalar(0.5).toArray(), [0, 0, 0], [1, 1, 1], 0, o.glow, o.vary);
  }
  tube(pts, r0, r1, col, o = {}) {
    const r = Math.max(r0, r1),
      k = Math.max(1, Math.ceil((pts.length - 1) / 3)),
      Q = pts.filter((_, i) => i % k === 0 || i === pts.length - 1);
    if (r < 0.02) return this;
    return this.add(tube(Q, r0, r1, 3, 1), col, [0, 0, 0], [0, 0, 0], [1, 1, 1], 0, o.glow, o.vary);
  }
  blob(rad, col, x, y, z, s = [1, 1, 1], o = {}) {
    return super.blob(rad, col, x, y, z, s, { ...o, d: rad * Math.max(...s) > 0.35 ? 1 : 0 });
  }
  card() {
    return this;
  }
  // the largest parts, as many as the budget allows
  keep(budget) {
    const yes = new Uint8Array(this.p.length / 3);
    let n = 0;
    for (const q of this.parts.sort((a, b) => b.w - a.w)) {
      const t = (q.e - q.a) / 3;
      if (n + t > budget) continue;
      n += t;
      yes.fill(1, q.a, q.e);
    }
    sift(this, i => yes[i]);
  }
}
// which of the two is being built just now
let faraway = null;
export const build = seed => (faraway ? new Far(seed) : new Lean(seed));
// rings that keep to the number of corners they are given
export class Ring extends THREE.TorusGeometry {}
// a sheet: a grid over f(u, v), its two faces th apart on either side. o.cells: stripes or patches across (and down), which must keep their edges.
// o.one: lies on something, so it has no underside. o.q: finer or coarser than others
export const cloth = (b, f, nu, nv, col, o = {}) => {
  const k = o.q ?? 1,
    fit = (n, c = 1) => {
      const m = Math.min(Math.max(n, 20), n * 2) * (Build.lite ? 0.47 : 0.75) * k;
      return Math.max(1, Math.round(m / c)) * c;
    };
  if (b.far) {
    const L = g => {
        let l = 0,
          p = V(...g(0));
        for (let i = 1; i <= 6; i++) {
          const q = V(...g(i / 6));
          l += q.distanceTo(p);
          p = q;
        }
        return l;
      },
      c = o.cells || [1, 1],
      few = (l, m) => Math.max(1, Math.min(m, Math.ceil(l / 0.9)));
    nu = Math.max(
      c[0],
      few(
        L(t => f(t, 0.6)),
        6
      )
    );
    nv = Math.max(
      c[1] || 1,
      few(
        L(t => f(0.5, t)),
        5
      )
    );
  } else {
    nu = fit(nu, o.cells?.[0]);
    nv = fit(nv, o.cells?.[1]);
  }
  const th = o.th ?? 0.03,
    lone = o.one || b.far,
    P = [],
    N = [],
    by = {},
    e = 0.01;
  for (let i = 0; i <= nu; i++) {
    P[i] = [];
    N[i] = [];
    for (let j = 0; j <= nv; j++) {
      const u = i / nu,
        v = j / nv,
        n = V(...f(Math.min(1, u + e), v))
          .sub(V(...f(Math.max(0, u - e), v)))
          .cross(V(...f(u, Math.min(1, v + e))).sub(V(...f(u, Math.max(0, v - e)))));
      P[i][j] = V(...f(u, v));
      N[i][j] = n.lengthSq() > 1e-12 ? n.normalize() : V(0, 1, 0);
    }
  }
  for (let i = 0; i <= nu; i++)
    for (const [j, q] of [
      [0, 1],
      [nv, nv - 1]
    ])
      if (P[0][j].distanceTo(P[nu >> 1][j]) < 1e-4 && nu > 3) N[i][j].copy(N[i][q]);
  const shut = P[0].every((p, j) => p.distanceTo(P[nu][j]) < 1e-3);
  if (shut)
    for (let j = 0; j <= nv; j++) {
      const n = N[0][j].clone().add(N[nu][j]).normalize();
      N[0][j].copy(n);
      N[nu][j].copy(n);
    }
  const at = (i, j, s) =>
      P[i][j]
        .clone()
        .addScaledVector(N[i][j], s * th)
        .toArray(),
    flat = (p, q, r) =>
      V(...q)
        .sub(V(...p))
        .cross(V(...r).sub(V(...p)))
        .lengthSq() < 1e-13,
    put = (c, p, q, r, t) => {
      const l = (by[c] ||= []);
      if (!flat(p, q, r)) l.push(...p, ...q, ...r);
      if (!flat(p, r, t)) l.push(...p, ...r, ...t);
    };
  for (let i = 0; i < nu; i++)
    for (let j = 0; j < nv; j++) {
      const c = typeof col === 'function' ? col((i + 0.5) / nu, (j + 0.5) / nv) : col;
      if (!c) continue;
      put(c, at(i, j, 1), at(i + 1, j, 1), at(i + 1, j + 1, 1), at(i, j + 1, 1));
      if (lone) continue;
      put(o.under || c, at(i, j, -1), at(i, j + 1, -1), at(i + 1, j + 1, -1), at(i + 1, j, -1));
      if (th < 0.009) continue; // its edge is thinner than anybody sees
      if (!j) put(c, at(i, 0, -1), at(i + 1, 0, -1), at(i + 1, 0, 1), at(i, 0, 1));
      if (j === nv - 1) put(c, at(i, nv, 1), at(i + 1, nv, 1), at(i + 1, nv, -1), at(i, nv, -1));
      if (!i && !shut) put(c, at(0, j, 1), at(0, j + 1, 1), at(0, j + 1, -1), at(0, j, -1));
      if (i === nu - 1 && !shut) put(c, at(nu, j, -1), at(nu, j + 1, -1), at(nu, j + 1, 1), at(nu, j, 1));
    }
  const from = b.p.length / 3,
    cut = b.parts?.length;
  for (const c in by) {
    if (!by[c].length) continue;
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(by[c], 3));
    b.add(g, c, [0, 0, 0], [0, 0, 0], [1, 1, 1], b.far ? 0 : o.sway, o.glow, o.vary ?? 0.035);
  }
  if (b.far && b.parts && b.p.length / 3 > from) {
    // far away a cloth stays or goes as a whole, however many colours it has
    b.parts.length = cut;
    const [lo, hi] = span(b.p.slice(from * 3)),
      [u, v] = hi.map((q, i) => q - lo[i]).sort((m, n) => n - m);
    b.parts.push({ a: from, e: b.p.length / 3, w: ((u * v) / Math.sqrt((b.p.length / 3 - from) / 3)) * 2 });
  }
};
export const TAU = Math.PI * 2,
  PI = Math.PI,
  PINK = '#d77f8c',
  CREAM = '#efdfbe',
  BLUE = '#3f79ad',
  RED = '#a93b41',
  GOLD = '#c9962c',
  IRON = '#5d5a55',
  RUST = '#96502f',
  POLE = '#6f4d31',
  CORD = '#cbb48a',
  WOOD = ['#8a5f38', '#a87849', '#96683e', '#7d5533'];
// a group on the ground, a way to add shapes to it, and the way from a local point to the world and back
export const stand = (X, { x, z, y, a = 0 }) => {
  const root = new THREE.Group(),
    mat = X.mat || X.W.lit,
    c = Math.cos(a),
    s = Math.sin(a);
  root.position.set(x, y, z);
  root.rotation.y = a;
  const near = [],
    sink = faraway;
  const S = {
    root,
    mat,
    // yield* S.show(b): the finished shape, in its place
    *show(b, p = root) {
      if (sink) {
        // small moving parts are not worth drawing from there
        if (p === root) sink.push(b);
        return null;
      }
      const top = b.p.length / 9,
        m = new THREE.Mesh(yield* b.finishing(p === root), mat),
        n = m.geometry.attributes.position.count / 3;
      S.n += n;
      S.cut += top - n;
      m.castShadow = true;
      m.userData.always = true;
      yield;
      spare(m.geometry, X.small);
      yield;
      p.add(m);
      near.push(m);
      return m;
    },
    near,
    n: 0,
    cut: 0,
    group: (px, py, pz, p = root) => {
      const g = new THREE.Group();
      g.position.set(px, py, pz);
      p.add(g);
      return g;
    },
    w: (px, py, pz, v = new THREE.Vector3()) => v.set(x + px * c + pz * s, y + py, z + pz * c - px * s),
    local: (wx, wz) => [(wx - x) * c - (wz - z) * s, (wx - x) * s + (wz - z) * c],
    post: (px, pz, r, y0, y1) => ({ x: x + px * c + pz * s, z: z + pz * c - px * s, r, y0: y + y0, y1: y + y1 }),
    box: (px, pz, hx, hz, y0, y1) => ({
      x: x + px * c + pz * s,
      z: z + pz * c - px * s,
      hx,
      hz,
      a,
      y0: y + y0,
      y1: y + y1
    })
  };
  last = S;
  return S;
};
// a shape nobody reads again: phones drop their own copy as soon as the graphics chip has it. Nothing here is read after that:
// what stops you (solids), what carries you (floor) and where the lamps hang are numbers, not shapes
const spare = (g, small) => {
  g.computeBoundingSphere();
  g.computeBoundingBox();
  if (!small) return;
  // where on a surface a point is goes in as plain numbers: this version of three.js makes the half numbers itself
  const lc = g.attributes.lc;
  pack({ traverse: f => f({ geometry: g }) }, new Set([lc]));
  if (typeof Float16Array !== 'undefined') g.setAttribute('lc', new THREE.Float16BufferAttribute(lc.array, 4));
  for (const a of Object.values(g.attributes))
    if (a.count > 300)
      a.onUpload(function () {
        this.array = new this.array.constructor(0);
      });
};
// near and far change over once, by time, in a fifth of a second: while they do, each pixel belongs to one of the two, so there is never a hole and never both
const CLOSE = 45,
  melting = way =>
    litMat(false, {
      fdec: 'uniform vec2 melt;',
      after: 'float mq=dith(gl_FragCoord.xy);if(melt.y>.5?mq<melt.x:mq>=melt.x)discard;',
      uni: { melt: { value: new THREE.Vector2(way ? 0 : 1, way) } }
    });
let last = null;
const pair = (S, far, edge) => {
  const nearM = melting(1),
    farM = melting(0),
    a = nearM.uniforms.melt.value,
    f = farM.uniforms.melt.value,
    mid = S.w(0, 0, 0);
  far.material = farM;
  let to = 0,
    k = 0,
    late = 0,
    seen = -1e9;
  const show = () => {
    const e = k * k * (3 - 2 * k),
      moving = k > 0 && k < 1;
    a.x = f.x = e;
    far.visible = k > 0;
    for (const m of S.near) {
      m.visible = k < 1;
      if (m.material !== S.glass) m.material = moving ? nearM : S.mat;
    }
  };
  show();
  return {
    get k() {
      return k;
    },
    turn(dt, eye = U.eye.value) {
      const now = performance.now(),
        d = Math.hypot(eye.x - mid.x, eye.z - mid.z) - edge;
      // the way back lies nearer than the way out, so walking to and fro on one spot changes nothing
      to = d > CLOSE ? 1 : d < CLOSE - 5 ? 0 : to;
      const was = k;
      if (now - seen > 300) k = to;
      else if (k !== to) k = to ? Math.min(1, k + dt * 5) : Math.max(0, k - dt * 5);
      seen = now;
      if (k === was) return;
      show();
      // whoever stops calling in the middle (a jump across the map) still gets the end of it
      if (k > 0 && k < 1) {
        clearTimeout(late);
        late = setTimeout(() => {
          k = to;
          show();
        }, 400);
      } else clearTimeout(late);
    }
  };
};
// a frayed line: 0 on average, with long waves, short teeth and a few threads
const tri = q => Math.abs((((q % 1) + 1) % 1) - 0.5) * 4 - 1;
export const fray = (t, k = 0) =>
  0.45 * Math.sin(t * 5.1 + k) + 0.3 * tri(t * 2.7 + k * 1.3) + 0.25 * tri(t * 7.9 + k * 2.1);
// a piece of canvas between two lines of its own surface, so that a tear is a tear and not a staircase
export const piece = (b, f, lo, hi, nu, nv, col, o = {}) =>
  cloth(
    b,
    (u, v) => {
      const p = lo(u),
        q = Math.max(p + 0.0005, hi(u));
      return f(u, p + (q - p) * v);
    },
    nu,
    nv,
    typeof col === 'function' ? (u, v) => col(u, lo(u) + (hi(u) - lo(u)) * v) : col,
    o
  );
// a cloth thrown over a bar: p the middle of the bar, a the way the bar runs, w how wide, l1 and l2 how far it hangs on each side
export const drape = (b, p, a, w, l1, l2, col, o = {}) => {
  const r = o.r ?? 0.07,
    k = o.k ?? 1,
    over = PI * r;
  b.mt = 5;
  at(b, ...p, a, () =>
    cloth(
      b,
      (u, v) => {
        const X = (0.5 - u) * w,
          s = v * (l1 + l2 + over) - l1,
          m1 = 0.12 * fray(u * 3, k) * l1,
          m2 = 0.16 * fray(u * 2.4, k + 2) * l2;
        let y, z;
        if (s < 0) {
          const q = -s / l1;
          y = -(l1 + m1) * q;
          z = r + 0.06 * q * Math.sin(u * 17 + k) + 0.05 * q;
        } else if (s < over) {
          y = Math.sin((s / over) * PI) * r;
          z = Math.cos((s / over) * PI) * r;
        } else {
          const q = (s - over) / l2;
          y = -(l2 + m2) * q;
          z = -r - 0.07 * q * Math.sin(u * 14 + k * 2) - 0.05 * q;
        }
        const g = Math.min(1, Math.abs(y) / 0.9);
        return [X * (1 - 0.14 * g) + 0.03 * Math.sin(v * 15 + k), y + (o.slope || 0) * X, z];
      },
      18,
      30,
      col,
      { th: 0.014, sway: o.sway ?? 0.02 }
    )
  );
};
// cord wound round a pole, turn against turn
export const wound = (b, x, y0, y1, z, r, t = 0.018, col = CORD) => {
  const n = Math.max(2, Math.round((y1 - y0) / (t * 1.9))),
    mt = b.mt;
  b.mt = 5;
  for (let i = 0; i < n; i++)
    b.add(
      new Ring(r + t * 0.5, t, 5, 14),
      col,
      [x, y0 + i * t * 1.9, z],
      [PI / 2 + 0.07 * Math.sin(i * 2.1), 0.05 * Math.cos(i * 3), 0],
      [1, 1, 1],
      0,
      0,
      0.12
    );
  b.mt = mt;
};
// a trunk somebody peeled: not quite straight, thinner at the top, with the stubs of its branches
export const trunk = (b, p, q, r, o = {}) => {
  const P = [],
    n = 5,
    k = o.k ?? b.R() * 9,
    L = Math.hypot(q[0] - p[0], q[1] - p[1], q[2] - p[2]),
    w = (o.bend ?? 0.018) * L;
  for (let i = 0; i <= n; i++) {
    const t = i / n,
      e = Math.sin(PI * t) * w;
    P.push([
      p[0] + (q[0] - p[0]) * t + Math.sin(k + t * 4) * e,
      p[1] + (q[1] - p[1]) * t,
      p[2] + (q[2] - p[2]) * t + Math.cos(k * 1.7 + t * 5) * e
    ]);
  }
  b.mt = 2;
  b.tube(P, r, r * (o.thin ?? 0.82), o.col || POLE, { per: 3, vary: 0.06 });
  for (const e of [P[0], P[n]])
    b.blob(r * (e === P[0] ? 0.98 : (o.thin ?? 0.82) * 0.98), '#b98f62', ...e, [1, 0.25, 1], {
      rough: 0.05,
      vary: 0.05
    });
  for (let i = 0; i < (o.stubs ?? 2); i++) {
    const j = 1 + Math.floor(b.R() * (n - 1)),
      a = b.R() * TAU;
    b.beam(
      P[j],
      [P[j][0] + Math.cos(a) * r * 1.5, P[j][1] + r * 0.7, P[j][2] + Math.sin(a) * r * 1.5],
      r * 0.4,
      o.col || POLE,
      { r2: r * 0.3, seg: 8 }
    );
  }
  return P;
};
// a guy rope: from up there to a peg hammered in askew, with the slack wound round it
export const guy = (b, p, g, o = {}) => {
  const l = Math.hypot(g[0] - p[0], g[2] - p[2]) || 1,
    u = (g[0] - p[0]) / l,
    v = (g[2] - p[2]) / l,
    h = [g[0] + u * 0.1, g[1] + 0.3, g[2] + v * 0.1];
  b.mt = 2;
  b.tube(
    [[g[0] - u * 0.06, g[1] - 0.2, g[2] - v * 0.06], g, [g[0] + u * 0.16, g[1] + 0.46, g[2] + v * 0.16]],
    0.07,
    0.062,
    '#7a5636',
    { per: 2 }
  );
  b.blob(0.072, '#b98f62', g[0] + u * 0.16, g[1] + 0.47, g[2] + v * 0.16, [1.1, 0.35, 1.1], { rough: 0.1 });
  b.mt = 5;
  if (!o.loose) rope(b, p, h, o.sag ?? 0.12, 0.022, CORD, 8);
  else {
    // this one came off: it hangs from the tent and lies in the grass
    const P = [p];
    for (let i = 1; i <= 9; i++) {
      const t = i / 9;
      P.push([
        p[0] + u * (0.1 + t * l * 0.8) + Math.sin(t * 11) * 0.22 * t,
        Math.max(g[1] + 0.03, p[1] * (1 - t * 2.1)),
        p[2] + v * (0.1 + t * l * 0.8) + Math.cos(t * 9) * 0.22 * t
      ]);
    }
    b.tube(P, 0.022, 0.022, CORD, { per: 3 });
  }
  for (let i = 0; i < 4; i++)
    b.add(
      new Ring(0.078, 0.017, 5, 12),
      CORD,
      [h[0], h[1] - 0.04 + i * 0.03, h[2]],
      [PI / 2 + 0.25 * Math.cos(i), 0, 0]
    );
};
// pennants on a line; each a little different, one in nine gone
const FLAGS = ['#c9574f', '#e0a93a', '#3d8f8c', '#efdfbe', '#8a5aa0', '#5f8fc0'];
export const pennants = (b, p, q, sag, n, o = {}) => {
  const A = t => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t - sag * 4 * t * (1 - t), p[2] + (q[2] - p[2]) * t],
    L = Math.hypot(q[0] - p[0], q[2] - p[2]),
    a = Math.atan2(-(q[2] - p[2]), q[0] - p[0]),
    cols = o.cols || FLAGS;
  b.mt = 5;
  rope(b, p, q, sag, 0.014, CORD, 12);
  for (let i = 0; i < n; i++) {
    if ((i * 5 + (o.k || 0)) % 9 === 4) continue;
    const w = Math.min(0.3, (L / n) * 0.8),
      h = w * (1.35 + 0.3 * Math.sin(i * 2.7)),
      torn = (i * 7 + (o.k || 0)) % 5 === 2;
    at(b, ...A((i + 0.5) / n), a, () =>
      cloth(
        b,
        (u, v) => [
          (0.5 - u) * w * (1 - v * (torn ? 0.55 : 0.97)),
          -v * h * (torn ? 0.75 + 0.12 * fray(u * 4, i) : 1) - 0.005,
          0.035 * Math.sin(v * 3 + i * 1.7) * v + 0.02 * Math.sin(u * 7 + i)
        ],
        3,
        5,
        cols[(i * 2 + (o.k || 0)) % cols.length],
        { th: 0.007, sway: 0.12 }
      )
    );
  }
};
// bulbs on a wire, every one in its own tin collar. gives the points where they hang
export const bulbs = (b, p, q, sag, n, o = {}) => {
  const out = [],
    cols = o.cols || ['#ffdf9a', '#ffd27a', '#ffe9b8'];
  if (b.far) return out; // the lamps are counted once, with the near one
  b.mt = 1;
  rope(b, p, q, sag, 0.012, '#2b2a2d', 12);
  for (let i = 0; i < n; i++) {
    const t = (i + 0.5) / n,
      c = [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t - sag * 4 * t * (1 - t), p[2] + (q[2] - p[2]) * t];
    b.mt = 4;
    b.cyl(0.02, 0.032, 0.06, '#4a4f58', c[0], c[1] - 0.035, c[2], [0, 0, 0], { seg: 10 });
    b.mt = 1;
    b.blob(0.05, cols[i % cols.length], c[0], c[1] - 0.105, c[2], [1, 1.2, 1], {
      plain: 1,
      d: 2,
      rough: 0,
      vary: 0.03,
      glow: 0.3
    });
    out.push([c[0], c[1] - 0.11, c[2]]);
  }
  return out;
};
// a patch sewn on a surface: cut by hand, no side straight. s: which side is the outside
export const mend = (b, f, u0, v0, du, dv, col, s = 1, k = 0) => {
  const E = (u, v) => [
      u0 + du * ((u - 0.5) * (1 + 0.1 * Math.sin(v * 5 + k)) + 0.05 * Math.sin(v * 3 + k * 2)),
      v0 + dv * ((v - 0.5) * (1 + 0.12 * Math.sin(u * 4 + k * 3)) + 0.06 * Math.cos(u * 3 + k))
    ],
    V = q => new THREE.Vector3(...q),
    frame = (u, v) => {
      const [a, c] = E(u, v),
        e = 0.004,
        p = V(f(a, c)),
        n = V(f(a + e, c))
          .sub(p)
          .cross(V(f(a, c + e)).sub(p));
      return [p, n.normalize().multiplyScalar(s)];
    },
    L = (u, v, h) => {
      const [p, n] = frame(u, v);
      return p.addScaledVector(n, h);
    };
  b.mt = 5;
  cloth(b, (u, v) => L(u, v, 0.034 + 0.008 * Math.sin(u * 9 + v * 7)).toArray(), 8, 8, col, { th: 0.009 });
  for (const g of [(t, d) => [t, d], (t, d) => [1 - d, t], (t, d) => [t, 1 - d], (t, d) => [d, t]])
    for (let i = 0; i < 6; i++) {
      const t = (i + 0.5) / 6;
      b.beam(L(...g(t, -0.07), 0.03).toArray(), L(...g(t + 0.02, 0.1), 0.055).toArray(), 0.011, '#4b3a34', { seg: 5 });
    }
};
// grass and moss where the cloth meets the ground
export const overgrown = (b, x, z, r, k = 0) => {
  moss(b, x, 0.06, z, r, r * 0.7, 0.16);
  for (let i = 0; i < 3; i++)
    tuftOf(b, x + Math.cos(i * 2.2 + k) * r, 0, z + Math.sin(i * 2.2 + k) * r * 0.8, 12, 0.34 + 0.08 * i);
};
export const glow = (dot, v, T, i, k = 1, c = [1, 0.78, 0.42]) => {
  const f = 0.82 + 0.18 * Math.sin(T * 2.3 + i * 2.1);
  dot(v, 0.62 + 0.3 * f * k, c[0], c[1], c[2], 0.5 * f * k);
};
// A maker is a generator: it says yield between its parts. Others build in between, so what is set for this one (how lean, near or far)
// is put away at every stop and taken up again after it. It really stops only when it has worked for BREATH milliseconds
const BREATH = 12;
function* turns(work, lite) {
  let mine = [lite, null, null],
    t = performance.now();
  const swap = () => {
    const was = [Build.lite, faraway, last];
    [Build.lite, faraway, last] = mine;
    mine = was;
  };
  for (;;) {
    let r;
    swap();
    try {
      r = work.next();
    } finally {
      swap();
    }
    if (r.done) return r.value;
    if (performance.now() - t > BREATH) {
      yield;
      t = performance.now();
    }
  }
}
function* both(make, X, o) {
  const api = yield* make(X, o),
    S = api.stand || last,
    sink = (faraway = []);
  yield* make(X, o);
  faraway = null;
  yield;
  const all = new Far(7);
  for (const b of sink) {
    const n = all.p.length / 3;
    for (const [k] of LISTS) for (const v of b[k]) all[k].push(v);
    for (const q of b.parts) all.parts.push({ a: q.a + n, e: q.e + n, w: q.w });
  }
  yield;
  all.keep(S.n * 0.037);
  yield;
  const far = new THREE.Mesh(all.finish().geo);
  far.userData.always = far.userData.afar = true;
  spare(far.geometry, X.small);
  S.root.add(far);
  const P = pair(S, far, o.edge ?? Math.max(...(api.half || [1, 1])) * 0.5),
    step = api.step;
  api.step = (dt, T, p) => {
    P.turn(dt, p);
    step(dt, T, p);
  };
  api.afar = P;
  api.weight = { near: S.n, far: far.geometry.attributes.position.count / 3, never: S.cut };
  X.scene.add(S.root);
  return api;
}
// makes a maker out of a generator that builds one thing in its place, without a far version:
// make(X, pos) in one go, make.steps(X, pos) a little at a time
export const paced = make => {
  const steps = function* (X, p) {
      return yield* turns(make(X, p), Build.lite || !!X.small);
    },
    whole = (X, p) => {
      const g = steps(X, p);
      let r;
      do r = g.next();
      while (!r.done);
      return r.value;
    };
  whole.steps = steps;
  return whole;
};
// makes a maker: on a phone (X.small) with fewer corners, and everywhere with a far version that comes in beyond about 45 metres.
// make(X, o) builds it in one go, make.steps(X, o) is the same thing a little at a time
export const light = make => {
  const steps = function* (X, o) {
      if (faraway) return {};
      return yield* turns(both(make, X, o), Build.lite || !!X.small);
    },
    whole = (X, o) => {
      const g = steps(X, o);
      let r;
      do r = g.next();
      while (!r.done);
      return r.value;
    };
  whole.steps = steps;
  return whole;
};
