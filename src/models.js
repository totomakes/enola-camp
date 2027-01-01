// Every Enola object, sculpted from simple shapes. Units: 1 map cell = 3 world units.
import { WAYKIND } from './ways.js';
import * as THREE from 'three';
import { iceCreamVan } from './van.js';
import { PLANTS } from './plants.js';
import { PROPS } from './props.js';
import { BUILDINGS } from './buildings.js';
import { FLORA } from './flora.js';
import { FORT } from './fort-props.js';
import { GROW, sheet } from './sculpt.js';
import { MT, CARD, TILE, chamfer, own, sides, tube } from './look.js';
export const S = 3;
export function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const M4 = new THREE.Matrix4(),
  Q = new THREE.Quaternion(),
  EU = new THREE.Euler(),
  V = (x, y, z) => new THREE.Vector3(x, y, z);
// what a colour is most likely made of, unless the sculptor says so (b.mt)
const HS = {};
const guess = (k, sway, glow) => {
  if (glow > 0) return MT.PLAIN;
  k.getHSL(HS, THREE.SRGBColorSpace);
  const h = HS.h * 360,
    s = HS.s,
    l = HS.l;
  if (h > 56 && h < 175 && s > 0.12) return MT.LEAF;
  if (s < 0.16 && l > 0.4) return MT.STONE;
  if (s < 0.16) return MT.METAL;
  if (h > 6 && h < 48 && s < 0.56 && l < 0.75) return MT.WOOD;
  return sway > 0.2 ? MT.LEAF : MT.PAINT;
};
const OLIVE = new THREE.Color('#77804f'),
  GREY = new THREE.Color();
// Catmull-Rom through the rows, then across: two points become a shallow gutter, three become a rounded one
const cr = (a, b, c, d, t) =>
  b.map(
    (v, i) =>
      0.5 *
      (2 * v +
        (c[i] - a[i]) * t +
        (2 * a[i] - 5 * v + 4 * c[i] - d[i]) * t * t +
        (3 * v - a[i] - 3 * c[i] + d[i]) * t * t * t)
  );
function bend(rows, cup) {
  const n = rows.length - 1,
    k = n > 4 ? 2 : n > 2 ? 3 : 2,
    out = [],
    ext = (a, b) => a.map((p, j) => p.map((v, i) => 2 * v - b[j][i])),
    at = i => (i < 0 ? ext(rows[0], rows[1]) : i > n ? ext(rows[n], rows[n - 1]) : rows[i]);
  for (let i = 0; i < n; i++)
    for (let q = 0; q < k; q++)
      out.push(rows[i].map((_, j) => cr(at(i - 1)[j], at(i)[j], at(i + 1)[j], at(i + 2)[j], q / k)));
  out.push(rows[n]);
  const w = rows[0].length;
  if (w === 3)
    return out.map(([a, m, b]) => {
      const f = t => a.map((v, i) => v * (1 - t) * (1 - 2 * t) + m[i] * 4 * t * (1 - t) + b[i] * t * (2 * t - 1));
      return [a, f(0.25), m, f(0.75), b];
    });
  if (w === 2 && cup)
    return out.map(([a, b], i) => {
      const p = out[Math.max(0, i - 1)],
        q = out[Math.min(out.length - 1, i + 1)],
        T = V(...q[0]).sub(V(...p[0])),
        S = V(...b).sub(V(...a)),
        N = S.clone().cross(T).normalize();
      if (N.y < 0) N.negate();
      const e = S.length() * cup,
        f = (t, d) => a.map((v, j) => v + (b[j] - v) * t - N.getComponent(j) * d);
      return [a, f(0.25, e * 0.75), f(0.5, e), f(0.75, e * 0.75), b];
    });
  return out;
}
const REAL = Object.fromEntries(['leaf', 'blade', 'sprig', 'ivy', 'fern', 'trail'].map(n => [TILE[n], n])),
  TIPS = new THREE.Color('#7d4a32');
// Two parts that end in the very same plane flicker against each other, because nothing says which one is in front.
// So every part is a hair bigger than the one before it, up to five millimetres, and no two neighbours share a plane
const swell = (a, s, e) => {
  for (let q = 0; q < 3; q++) {
    let lo = 9e9,
      hi = -9e9;
    for (let i = q; i < a.length; i += 3) {
      if (a[i] < lo) lo = a[i];
      if (a[i] > hi) hi = a[i];
    }
    const d = hi - lo,
      w = d * Math.abs(s[q]);
    if (w < 0.004) continue;
    const k = 1 + Math.min(0.06, (2 * e) / w),
      m = (lo + hi) / 2;
    for (let i = q; i < a.length; i += 3) a[i] = m + (a[i] - m) * k;
  }
};
export class Build {
  // nothing more will be made from this one
  spent() {
    this.swap = null;
    for (const k of ['p', 'c', 'f', 'l', 'n', 'iw']) this[k] = { length: this[k].length };
  }
  constructor(seed = 1) {
    this.p = [];
    this.c = [];
    this.f = [];
    this.l = [];
    this.n = [];
    this.col = [];
    this.w = 1;
    this.iw = [];
    this.R = rng(seed);
  }
  // geometry, colour, position, rotation, scale; sway = moves in the wind, glow = lights up when the camp wakes
  add(g, color, p = [0, 0, 0], r = [0, 0, 0], s = [1, 1, 1], sway = 0, glow = 0, vary = 0.1) {
    g = g.index ? g.toNonIndexed() : g;
    const k = new THREE.Color(color),
      t = new THREE.Color(),
      mt = this.mt ?? guess(k, sway, glow),
      pv = (this.R() - 0.5) * vary * 1.4,
      o = (g.attributes.own || g.attributes.position).array,
      L = new Float32Array(o),
      lo = [9e9, 9e9, 9e9],
      hi = [-9e9, -9e9, -9e9];
    if (mt === MT.LEAF) this.tone(k);
    for (let i = 0; i < L.length; i++) {
      const q = i % 3;
      L[i] *= s[q];
      if (L[i] < lo[q]) lo[q] = L[i];
      if (L[i] > hi[q]) hi[q] = L[i];
    }
    const d = hi.map((v, i) => v - lo[i]),
      ax = d[1] >= d[0] && d[1] >= d[2] ? 1 : d[0] >= d[2] ? 0 : 2,
      e = this.seam || [
        (p[0] * 3.17 + p[2] * 5.3 + this.p.length * 0.0137) % 9,
        (p[1] * 2.1 + p[0] * 7.7 + this.p.length * 0.0071) % 9,
        (p[2] * 4.4 + this.p.length * 0.0093) % 9
      ];
    this.part = (this.part || 0) + 1;
    swell(g.attributes.position.array, s, ((this.part * 7) % 23) * 0.00025);
    M4.compose(V(...p), Q.setFromEuler(EU.set(...r)), V(...s));
    g.applyMatrix4(M4);
    if (this.m) g.applyMatrix4(this.m);
    const a = g.attributes.position.array;
    for (let i = 0; i < a.length; i += 9) {
      t.copy(k).multiplyScalar(1 - vary * 0.3 + this.R() * vary * 0.6 + pv);
      if (this.shade) t.multiplyScalar(this.shade((a[i + 1] + a[i + 4] + a[i + 7]) / 3));
      for (let j = 0; j < 9; j += 3) {
        const q = i + j;
        this.p.push(a[q], a[q + 1], a[q + 2]);
        this.c.push(t.r, t.g, t.b);
        this.f.push(sway, glow);
        this.iw.push(this.w);
        this.n.push(0, 0, 0);
        this.l.push(L[q + ((ax + 2) % 3)] + e[0], L[q + ax] + e[1], L[q + ((ax + 1) % 3)] + e[2], mt);
      }
    }
    return this;
  }
  // greens are pulled towards sage and olive, the way real leaves look on a grey evening
  tone(k) {
    const l = k.r * 0.3 + k.g * 0.59 + k.b * 0.11,
      m = OLIVE.r * 0.3 + OLIVE.g * 0.59 + OLIVE.b * 0.11;
    GREY.copy(OLIVE).multiplyScalar(l / m);
    return k.lerp(GREY, 0.1);
  }
  // a leaf painting on a bent strip. rows = [[left point, right point], ...] from stem to tip; n = the way it faces the light
  card(tile, rows, col, n = null, o = {}) {
    if (!this.far && !o.stiff && rows.length > 2) rows = bend(rows, o.cup ?? 0);
    const grow = !this.far && !o.stiff && GROW[REAL[tile]];
    if (grow && rows.length > 1) {
      const c = new THREE.Color(col);
      if (!o.pure) this.tone(c);
      c.multiplyScalar(1 + (this.R() - 0.5) * (o.vary ?? 0.12) * 1.6);
      const a = this.p.length / 3;
      grow(this, sheet(rows), c, { sway: o.sway ?? 0.25, glow: o.glow, tip: tile === TILE.blade ? TIPS : null });
      (this.swap = this.swap || []).push({
        a,
        e: this.p.length / 3,
        tile,
        rows,
        c: c.clone(),
        n,
        o,
        m: this.m && this.m.clone(),
        shade: this.shade
      });
      return this;
    }
    const k = new THREE.Color(col),
      sway = o.sway ?? 0.25,
      vary = o.vary ?? 0.12,
      N = rows.length - 1,
      M = rows[0].length - 1;
    if (!o.pure) this.tone(k);
    k.multiplyScalar(1 - vary + this.R() * vary * 2);
    const put = (i, s) => {
      const q = V(...rows[i][s]);
      if (this.m) q.applyMatrix4(this.m);
      const h = this.shade ? this.shade(q.y) : 1;
      this.p.push(q.x, q.y, q.z);
      this.c.push(k.r * h, k.g * h, k.b * h);
      this.f.push(sway, o.glow || 0);
      this.iw.push(0);
      this.l.push(s / M, o.v0 !== undefined ? o.v0 + ((o.v1 - o.v0) * i) / N : i / N, n ? 1 : 0, CARD + tile);
      if (n) {
        const m = V(...(typeof n === 'function' ? n(rows[i][s]) : n));
        if (this.m) m.transformDirection(this.m);
        m.normalize();
        this.n.push(m.x, m.y, m.z);
      } else this.n.push(0, 0, 0);
    };
    if (n && !this.far && N > 2) {
      const base = n,
        wrap = rows;
      const face = rows.map((r, i) =>
        r.map((p, s) => {
          const T = V(...wrap[Math.min(N, i + 1)][s]).sub(V(...wrap[Math.max(0, i - 1)][s])),
            S = V(...r[Math.min(M, s + 1)]).sub(V(...r[Math.max(0, s - 1)])),
            F = S.cross(T).normalize(),
            B = V(...(typeof base === 'function' ? base(p) : base)).normalize();
          if (F.dot(B) < 0) F.negate();
          return B.multiplyScalar(0.55).addScaledVector(F, 0.6).toArray();
        })
      );
      const key = new Map();
      rows.forEach((r, i) => r.forEach((p, s) => key.set(p, face[i][s])));
      n = p => key.get(p);
    }
    for (let i = 0; i < N; i++)
      for (let j = 0; j < M; j++)
        for (const [a, s] of [
          [0, 0],
          [0, 1],
          [1, 1],
          [0, 0],
          [1, 1],
          [1, 0]
        ])
          put(i + a, j + s);
    return this;
  }
  // this very plant, with every modelled leaf swapped for its painting: what stands in for it far away
  lite() {
    const b = new Build(5),
      N = this.p.length / 3,
      at = [],
      cut = (a, e) => {
        for (const [n, w] of [
          ['p', 3],
          ['c', 3],
          ['f', 2],
          ['iw', 1],
          ['n', 3],
          ['l', 4]
        ])
          for (let i = a * w; i < e * w; i++) b[n].push(this[n][i]);
      };
    let q = 0;
    b.far = true;
    for (const s of this.swap || []) {
      cut(q, s.a);
      at.push([s.a, b.p.length / 3]);
      b.m = s.m;
      b.shade = s.shade;
      b.card(
        s.tile,
        s.rows.length > 4
          ? s.rows.filter((_, i, R) => !(i % 2) || i === R.length - 1).map(r => [r[0], r[r.length - 1]])
          : s.rows.map(r => [r[0], r[r.length - 1]]),
        s.c,
        s.n,
        { ...s.o, pure: 1, vary: 0 }
      );
      at.push([s.e, b.p.length / 3]);
      q = s.e;
    }
    cut(q, N);
    const to = v => {
      let r = v;
      for (const [f, t] of at) {
        if (f > v) break;
        r = t + (v - f);
      }
      return r;
    };
    b.groups = (this.groups || []).map(([a, e, ...r]) => [to(a), to(e), ...r]);
    return b;
  }
  // the same, from a middle line of points, the side it spreads to, and a width
  strip(tile, pts, side, w, col, n, o) {
    const s = V(...side).normalize();
    return this.card(
      tile,
      pts.map((p, i) => {
        const h = (typeof w === 'function' ? w(i / (pts.length - 1)) : w) / 2;
        return [
          [p[0] - s.x * h, p[1] - s.y * h, p[2] - s.z * h],
          [p[0] + s.x * h, p[1] + s.y * h, p[2] + s.z * h]
        ];
      }),
      col,
      n,
      o
    );
  }
  box(w, h, d, col, x = 0, y = 0, z = 0, r = [0, 0, 0], o = {}) {
    return this.add(
      this.far || (Build.lite && Math.min(w, h, d) < 0.13) ? new THREE.BoxGeometry(w, h, d) : chamfer(w, h, d),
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
    return this.add(
      new THREE.CylinderGeometry(
        rt,
        rb,
        h,
        this.far
          ? 7
          : Build.lite
            ? Math.max(8, Math.round(Math.max(sides(Math.max(rt, rb)), o.seg || 7) * 0.55))
            : Math.max(sides(Math.max(rt, rb)), 9, o.seg || 7),
        1
      ),
      col,
      [x, y, z],
      r,
      [1, 1, 1],
      o.sway,
      o.glow,
      o.vary
    );
  }
  blob(rad, col, x, y, z, s = [1, 1, 1], o = {}) {
    // lumps are soft swells now, not dented corners
    const size = rad * Math.max(...s),
      d =
        this.far || o.plain
          ? (o.d ?? 1)
          : Build.lite
            ? size > 0.5
              ? 3
              : size > 0.2
                ? 2
                : 1
            : size > 0.5
              ? 4
              : size > 0.14
                ? 3
                : size > 0.05
                  ? 2
                  : 1,
      g = new THREE.IcosahedronGeometry(rad, d),
      a = g.attributes.position,
      h = this.R() * 40,
      e = (o.rough ?? 0.35) * 0.36;
    for (let i = 0; i < a.count; i++) {
      const X = a.getX(i) / rad,
        Y = a.getY(i) / rad,
        Z = a.getZ(i) / rad,
        q =
          1 +
          e *
            (Math.sin(X * 2.3 + h) * Math.sin(Y * 2.6 + h * 1.7) +
              Math.sin(Z * 2.9 + h * 0.6) * 0.7 +
              Math.sin(X * 5.1 - Z * 4.3 + h) * 0.28);
      a.setXYZ(i, a.getX(i) * q, a.getY(i) * q, a.getZ(i) * q);
    }
    return this.add(g, col, [x, y, z], [0, this.R() * 6, 0], s, o.sway, o.glow, o.vary ?? 0.14);
  }
  beam(a, b, r, col, o = {}) {
    a = V(...a);
    b = V(...b);
    const d = b.clone().sub(a),
      L = d.length();
    const g = o.flat
      ? new THREE.BoxGeometry(r * 2, L, r)
      : new THREE.CylinderGeometry(
          o.r2 ?? r,
          r,
          L,
          this.far
            ? r < 0.03
              ? 4
              : 6
            : Build.lite
              ? r < 0.03
                ? 4
                : r < 0.08
                  ? 6
                  : 9
              : Math.max(o.seg || 5, sides(Math.max(r, o.r2 ?? r))),
          1
        );
    own(g);
    g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), d.normalize()));
    return this.add(g, col, a.add(b).multiplyScalar(0.5).toArray(), [0, 0, 0], [1, 1, 1], o.sway, o.glow, o.vary);
  }
  tube(pts, r0, r1, col, o = {}) {
    return this.add(
      tube(
        pts,
        r0,
        r1,
        this.far ? 6 : Math.max(Math.round(sides(Math.max(r0, r1)) * (Build.lite ? 0.6 : 1)), Build.lite ? 5 : 6),
        this.far ? 1 : Build.lite ? Math.min(2, o.per ?? 3) : (o.per ?? 3)
      ),
      col,
      [0, 0, 0],
      [0, 0, 0],
      [1, 1, 1],
      o.sway,
      o.glow,
      o.vary ?? 0.04
    );
  }
  // colliders in local space: posts and boxes
  post(r, h, x = 0, z = 0) {
    this.col.push({ t: 0, x, z, r, y0: -2, y1: h });
    return this;
  }
  // steps: a block that only stands in for stairs. Flying things bump into it, feet walk up the real treads
  // a rail, a fence, a rope: somebody on two feet is held back by it, from both sides, unless they jump over
  rail(a, c, h = 1) {
    const p = V(...a),
      q = V(...c);
    if (this.m) {
      p.applyMatrix4(this.m);
      q.applyMatrix4(this.m);
    }
    (this.rl ||= []).push([p.x, p.y, p.z, q.x, q.y, q.z, h]);
    return this;
  }
  solid(w, h, d, x = 0, y0 = -1, z = 0, steps = 0) {
    this.col.push({ t: 1, x, z, w: w / 2, d: d / 2, y0, y1: h, steps });
    return this;
  }
  finish() {
    const it = this.finishing();
    let r;
    while (!(r = it.next()).done);
    return r.value;
  }
  // the same with pauses, for big things made while you walk about
  *finishing() {
    const pos = new Float32Array(this.p),
      g = new THREE.BufferGeometry(),
      N = pos.length / 3,
      nr = new Float32Array(pos.length),
      fn = new Float32Array(N),
      sm = new Map(),
      keys = new Array(N);
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    g.setAttribute('color', new THREE.BufferAttribute(new Float32Array(this.c), 3));
    g.setAttribute('fx', new THREE.BufferAttribute(new Float32Array(this.f), 2));
    g.setAttribute('lc', new THREE.BufferAttribute(new Float32Array(this.l), 4));
    // round where the bend is gentle, crisp where it is sharp; big faces weigh more, so knocked-off edges look rounded
    for (let i = 0; i < N; i += 3) {
      if (i % 9000 === 8997) yield;
      const a = i * 3,
        ux = pos[a + 3] - pos[a],
        uy = pos[a + 4] - pos[a + 1],
        uz = pos[a + 5] - pos[a + 2],
        vx = pos[a + 6] - pos[a],
        vy = pos[a + 7] - pos[a + 1],
        vz = pos[a + 8] - pos[a + 2],
        n = [uy * vz - uz * vy, uz * vx - ux * vz, ux * vy - uy * vx],
        l = Math.hypot(...n) || 1e-9;
      for (let j = 0; j < 3; j++) {
        const q = (i + j) * 3;
        nr[q] = n[0];
        nr[q + 1] = n[1];
        nr[q + 2] = n[2];
        fn[i + j] = l;
        if (!this.n[q] && !this.n[q + 1] && !this.n[q + 2]) {
          const k = (keys[i + j] =
              Math.round(pos[q] * 400) + '_' + Math.round(pos[q + 1] * 400) + '_' + Math.round(pos[q + 2] * 400)),
            L = sm.get(k);
          if (L) L.push(i + j);
          else sm.set(k, [i + j]);
        }
      }
    }
    const out = new Float32Array(pos.length);
    for (let i = 0; i < N; i++) {
      if (i % 9000 === 8999) yield;
      const q = i * 3;
      let x = nr[q],
        y = nr[q + 1],
        z = nr[q + 2];
      if (this.n[q] || this.n[q + 1] || this.n[q + 2]) {
        x = this.n[q];
        y = this.n[q + 1];
        z = this.n[q + 2];
      } else if (keys[i])
        for (const j of sm.get(keys[i])) {
          if (j === i) continue;
          const w = j * 3;
          if (nr[w] * nr[q] + nr[w + 1] * nr[q + 1] + nr[w + 2] * nr[q + 2] > 0.44 * fn[i] * fn[j]) {
            x += nr[w];
            y += nr[w + 1];
            z += nr[w + 2];
          }
        }
      const l = Math.hypot(x, y, z) || 1;
      out[q] = x / l;
      out[q + 1] = y / l;
      out[q + 2] = z / l;
    }
    g.setAttribute('normal', new THREE.BufferAttribute(out, 3));
    // the raw lists are far bigger than the finished shape: a plant that still gets a far-away twin keeps a slim copy, the rest go now
    for (const k of ['p', 'c', 'f', 'l', 'n', 'iw'])
      this[k] = this.swap ? new Float32Array(this[k]) : { length: this[k].length };
    return { geo: g, col: this.col };
  }
}

export const KIND = { ...WAYKIND, ...PLANTS, ...FLORA, ...PROPS, ...BUILDINGS, ...FORT, 'icecream-van': iceCreamVan };
// kinds that float or stand on the water line; everything else stands on the ground
export const ON_WATER = /^(lily|hyacinth|walk|river-dock|jetty|rope|rowboat|log-float|stilt|fort-croc)/;
export const LONG =
  /^(campfire|walk|jetty|river|rope|stilt|old-|garden|balcony|wall|arch|steps|block|slab|pipe|antenna|photo|icecream|car|boat|rowboat|blaze|stash|tent|lean|tarp|laundry|bunting|paper|lantern|chime|basket|sign|fence|plank|crate|barrel|drums|cart|herb|caps|fort|tele|pillar)/;
