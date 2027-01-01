// Soft bodies: shapes melted into one skin, the way clay is, and leaves that are real leaves.
import * as THREE from 'three';
import { small } from './look.js';
const cl = (v, a, b) => (v < a ? a : v > b ? b : v),
  V3 = THREE.Vector3;
// ---- shapes: each gives its distance to a point. k = how softly it melts into its neighbours
export const ell = (c, r, col, k = 0.08, o = {}) => {
  const m = Math.min(...r),
    q = o.rot ? new THREE.Quaternion().setFromEuler(new THREE.Euler(...o.rot)).invert() : null,
    t = new V3();
  return {
    col,
    k,
    cut: o.cut,
    f: (x, y, z) => {
      t.set(x - c[0], y - c[1], z - c[2]);
      if (q) t.applyQuaternion(q);
      const X = t.x / r[0],
        Y = t.y / r[1],
        Z = t.z / r[2],
        a = Math.sqrt(X * X + Y * Y + Z * Z),
        U = X / r[0],
        O = Y / r[1],
        W = Z / r[2],
        g = Math.sqrt(U * U + O * O + W * W);
      return g > 1e-6 ? (a * (a - 1)) / g : -m;
    }
  };
};
export const cap = (a, b, r0, r1, col, k = 0.08, o = {}) => {
  const d = b.map((v, i) => v - a[i]),
    L = d[0] ** 2 + d[1] ** 2 + d[2] ** 2,
    fl = o.flat ?? 1;
  return {
    col,
    k,
    cut: o.cut,
    f: (x, y, z) => {
      const X = x - a[0],
        Y = y - a[1],
        Z = z - a[2],
        t = cl((X * d[0] + Y * d[1] + Z * d[2]) / L, 0, 1);
      const u = X - d[0] * t,
        v = (Y - d[1] * t) / fl,
        w = Z - d[2] * t;
      return Math.sqrt(u * u + v * v + w * w) - (r0 + (r1 - r0) * t);
    }
  };
};
export const chain = (P, R, col, k = 0.06) => P.slice(1).map((p, i) => cap(P[i], p, R[i], R[i + 1], col, k));
// a body through rings [along, half width, top, bottom]; ax 2 runs along z, 0 along x
export const body = (R, col, k = 0.1, o = {}) => {
  const ax = o.ax ?? 2,
    n = R.length - 1,
    pw = o.pw ?? 2;
  return {
    col,
    k,
    f: (x, y, z) => {
      const s = ax === 2 ? z : x,
        e = ax === 2 ? x : z;
      let i = 0;
      while (i < n - 1 && s > R[i + 1][0]) i++;
      const A = R[Math.max(0, i - 1)],
        B = R[i],
        C = R[i + 1],
        D = R[Math.min(n, i + 2)],
        t = cl((s - B[0]) / (C[0] - B[0]), 0, 1),
        h = j => {
          const v =
            0.5 *
            (2 * B[j] +
              (C[j] - A[j]) * t +
              (2 * A[j] - 5 * B[j] + 4 * C[j] - D[j]) * t * t +
              (3 * B[j] - A[j] - 3 * C[j] + D[j]) * t * t * t);
          return v;
        },
        w = Math.max(0.008, h(1)),
        T = h(2),
        U = h(3),
        H = Math.max(0.008, (T - U) / 2),
        v = y - (T + U) / 2,
        q = Math.pow(Math.pow(Math.abs(e) / w, pw) + Math.pow(Math.abs(v) / H, pw), 1 / pw),
        out = s < R[0][0] ? R[0][0] - s : s > R[n][0] ? s - R[n][0] : 0,
        d = (q - 1) * Math.min(w, H) * (q > 1 ? Math.max(1, Math.hypot(e, v) / (Math.min(w, H) * q)) : 1);
      return out ? Math.hypot(Math.max(d, 0), out) + Math.min(d, 0) * 0 : d;
    }
  };
};
export const flip = s => ({ ...s, f: (x, y, z) => s.f(-x, y, z) });
export const both = L => L.flat().flatMap(s => [s, flip(s)]);

// melt the shapes together and draw one smooth skin over them (surface nets)
export const COST = { ms: 0 };
// A big shape takes a while. To spread it over many pictures the maker runs twice: 'list' only notes what has to be worked out,
// 'play' takes the finished skins in the same order. See calmly() below
const LATER = { mode: '', jobs: [], done: [], asks: [], told: [], at: 0 };
// the same for a small question that is asked thousands of times, such as where a stroke of paint lands on a rock:
// key are the numbers it is asked with, rough stands in for the answer on the first run
export const later = (key, rough, fn) => {
  if (LATER.mode === 'list') {
    LATER.asks.push([key, fn]);
    return rough;
  }
  if (LATER.mode === 'play') {
    const q = LATER.told[LATER.at];
    if (q && q[0].every((v, i) => v === key[i])) {
      LATER.at++;
      return q[1].slice();
    }
  }
  return fn();
};
const clear = () => {
  LATER.mode = '';
  LATER.done = [];
  LATER.told = [];
  LATER.jobs = [];
  LATER.asks = [];
  LATER.at = 0;
};
export function sculpt(b, S, h, o = {}) {
  if (LATER.mode === 'list') {
    LATER.jobs.push(skin({ m: b.m ? b.m.clone() : null }, S, h, o));
    return b;
  }
  const t0 = performance.now();
  let r = LATER.mode === 'play' && LATER.done.shift();
  if (!r) {
    const job = skin(b, S, h, o);
    do r = job.next();
    while (!r.done);
    r = r.value;
  }
  atOnce(lay(b, r, o));
  COST.ms += performance.now() - t0;
  return b;
}
// the same for a maker that stops for breath by itself: yield* sculpted(...) instead of sculpt(...)
export function* sculpted(b, S, h, o = {}) {
  yield* lay(b, yield* skin(b, S, h, o), o);
  return b;
}
// work(), a maker that stops, somewhere else on the thing. place is on() or at() waiting for its last word:
// yield* inside(b, f => on(b, p, r, f), function* () { ... })
export function* inside(b, place, work) {
  const was = b.m;
  place(() => (work.m = b.m));
  b.m = work.m;
  yield* work();
  b.m = was;
}
// runs such a maker to its end in one go
export const atOnce = g => {
  let r;
  do r = g.next();
  while (!r.done);
  return r.value;
};
// make(dry) builds a thing; dry means nobody will see it. rest() lets the game draw a picture
export async function calmly(make, rest, budget = 6) {
  // a maker that stops by itself: others may sculpt in between, so the lists are put away at every stop
  const walk = async (g, mine) => {
    for (;;) {
      let r;
      Object.assign(LATER, mine);
      try {
        r = g.next();
        mine.at = LATER.at;
      } finally {
        clear();
      }
      if (r.done) return r.value;
      await rest();
    }
  };
  const go = async (dry, mine) => {
    clear();
    Object.assign(LATER, mine);
    let r;
    try {
      r = make(dry);
    } finally {
      clear();
    }
    return r?.next ? walk(r, mine) : r;
  };
  let jobs = [];
  const asks = [];
  try {
    await go(true, { mode: 'list', jobs, asks });
  } catch {
    jobs = [];
  }
  await rest();
  const done = [];
  let t = performance.now();
  for (const j of jobs) {
    let r;
    while (!(r = j.next()).done)
      if (performance.now() - t > budget) {
        await rest();
        t = performance.now();
      }
    done.push(r.value);
  }
  const told = [];
  for (const [key, fn] of asks) {
    told.push([key, fn()]);
    if (told.length % 32 === 0 && performance.now() - t > budget) {
      await rest();
      t = performance.now();
    }
  }
  await rest();
  return go(false, { mode: 'play', done, told, at: 0 });
}
function* skin(b, S, h, o) {
  if (small) h *= h < 0.018 ? 1.35 : 1.7; // faces stay finer than coats and rocks
  S = S.flat(9);
  const cols = S.map(s => new THREE.Color(s.col || '#888')),
    N = S.length,
    ds = new Float64Array(N);
  const F = (x, y, z) => {
    let d = 9;
    for (let i = 0; i < N; i++) {
      const s = S[i];
      let e = s.f(x, y, z);
      ds[i] = e;
      const k = s.k;
      if (s.cut) {
        e = -e;
        const t = cl(0.5 - (0.5 * (d - e)) / k, 0, 1);
        d = d + (e - d) * t + k * t * (1 - t);
      } else if (e < d + k) {
        const t = cl(0.5 + (0.5 * (d - e)) / k, 0, 1);
        d = d + (e - d) * t - k * t * (1 - t);
      }
    }
    return o.bump ? d - o.bump(x, y, z) : d;
  };
  const [x0, y0, z0, x1, y1, z1] = o.box,
    nx = Math.ceil((x1 - x0) / h) + 1,
    ny = Math.ceil((y1 - y0) / h) + 1,
    nz = Math.ceil((z1 - z0) / h) + 1,
    G = new Float32Array(nx * ny * nz),
    id = (i, j, k) => (k * ny + j) * nx + i;
  // coarse steps first: whole blocks far from the skin are skipped
  const B = 4;
  for (let k = 0; k < nz; k += B)
    for (let j = 0; j < ny; j += B) {
      yield;
      for (let i = 0; i < nx; i += B) {
        const c = F(x0 + (i + 1.5) * h, y0 + (j + 1.5) * h, z0 + (k + 1.5) * h),
          far = Math.abs(c) > h * (o.safe ?? 5.5);
        for (let r = k; r < Math.min(nz, k + B); r++)
          for (let q = j; q < Math.min(ny, j + B); q++)
            for (let p = i; p < Math.min(nx, i + B); p++)
              G[id(p, q, r)] = far ? c : F(x0 + p * h, y0 + q * h, z0 + r * h);
      }
    }
  const vid = new Int32Array(nx * ny * nz).fill(-1),
    P = [],
    E = [
      [0, 1],
      [2, 3],
      [4, 5],
      [6, 7],
      [0, 2],
      [1, 3],
      [4, 6],
      [5, 7],
      [0, 4],
      [1, 5],
      [2, 6],
      [3, 7]
    ];
  for (let k = 0; k < nz - 1; k++) {
    yield;
    for (let j = 0; j < ny - 1; j++)
      for (let i = 0; i < nx - 1; i++) {
        let m = 0;
        const g = [];
        for (let c = 0; c < 8; c++) {
          const v = G[id(i + (c & 1), j + ((c >> 1) & 1), k + (c >> 2))];
          g.push(v);
          if (v < 0) m |= 1 << c;
        }
        if (!m || m === 255) continue;
        let X = 0,
          Y = 0,
          Z = 0,
          n = 0;
        for (const [a, c] of E) {
          if (g[a] < 0 === g[c] < 0) continue;
          const t = g[a] / (g[a] - g[c]);
          X += (a & 1) + ((c & 1) - (a & 1)) * t;
          Y += ((a >> 1) & 1) + (((c >> 1) & 1) - ((a >> 1) & 1)) * t;
          Z += (a >> 2) + ((c >> 2) - (a >> 2)) * t;
          n++;
        }
        vid[id(i, j, k)] = P.length;
        P.push([x0 + (i + X / n) * h, y0 + (j + Y / n) * h, z0 + (k + Z / n) * h]);
      }
  }
  // colour, and the exact slope of the skin at every point
  const e = h * 0.5,
    tmp = new V3(),
    M = b.m,
    nm = M ? new THREE.Matrix3().getNormalMatrix(M) : null,
    point = p => {
      {
        const d = F(...p),
          g = [
            F(p[0] + e, p[1], p[2]) - F(p[0] - e, p[1], p[2]),
            F(p[0], p[1] + e, p[2]) - F(p[0], p[1] - e, p[2]),
            F(p[0], p[1], p[2] + e) - F(p[0], p[1], p[2] - e)
          ].map(v => v / (2 * e)),
          l = g[0] ** 2 + g[1] ** 2 + g[2] ** 2 || 1,
          q = cl(d / l, -h * 0.5, h * 0.5);
        p[0] -= g[0] * q;
        p[1] -= g[1] * q;
        p[2] -= g[2] * q;
        p.g = g;
      }
      F(...p);
      let w = 0,
        R = 0,
        Gg = 0,
        Bb = 0;
      for (let i = 0; i < N; i++) {
        if (S[i].cut && !S[i].col) continue;
        const a = Math.exp(-Math.max(-0.02, S[i].cut ? Math.abs(ds[i]) : ds[i]) / (S[i].k * 0.3 + 0.004));
        w += a;
        R += cols[i].r * a;
        Gg += cols[i].g * a;
        Bb += cols[i].b * a;
      }
      const n = tmp.set(...p.g).normalize(),
        c = [R / w, Gg / w, Bb / w];
      if (o.paint) o.paint(p, n, c);
      const N0 = n.clone(),
        v = new V3(...p);
      if (M) {
        v.applyMatrix4(M);
        N0.applyMatrix3(nm).normalize();
      }
      return { p: v, n: N0, c, l: p };
    },
    out = [],
    Q = [];
  for (let i = 0; i < P.length; i++) {
    if (i % 64 === 0) yield;
    out.push(point(P[i]));
  }
  const quad = (a, c, d, f, s) => {
    if (a < 0 || c < 0 || d < 0 || f < 0) return;
    s ? Q.push(a, c, d, a, d, f) : Q.push(a, d, c, a, f, d);
  };
  for (let k = 1; k < nz - 1; k++) {
    yield;
    for (let j = 1; j < ny - 1; j++)
      for (let i = 1; i < nx - 1; i++) {
        const s = G[id(i, j, k)] < 0;
        if (s !== G[id(i + 1, j, k)] < 0)
          quad(vid[id(i, j - 1, k - 1)], vid[id(i, j, k - 1)], vid[id(i, j, k)], vid[id(i, j - 1, k)], s);
        if (s !== G[id(i, j + 1, k)] < 0)
          quad(vid[id(i - 1, j, k - 1)], vid[id(i - 1, j, k)], vid[id(i, j, k)], vid[id(i, j, k - 1)], s);
        if (s !== G[id(i, j, k + 1)] < 0)
          quad(vid[id(i - 1, j - 1, k)], vid[id(i, j - 1, k)], vid[id(i, j, k)], vid[id(i - 1, j, k)], s);
      }
  }
  return { out, Q };
}
function* lay(b, { out, Q }, o) {
  const gr = o.grain ?? 1;
  let n = 0;
  for (const i of Q) {
    if (++n % 6000 === 0) yield;
    const q = out[i];
    b.p.push(q.p.x, q.p.y, q.p.z);
    b.c.push(...q.c);
    b.f.push(o.sway || 0, o.glow || 0);
    b.iw.push(b.w);
    b.n.push(q.n.x, q.n.y, q.n.z);
    b.l.push(q.l[0] * gr, q.l[1] * gr, q.l[2] * gr, o.mt ?? 1.15);
  }
}
export const hue = h => {
    const c = new THREE.Color(h);
    return [c.r, c.g, c.b];
  },
  blend = (c, d, t) => {
    for (let i = 0; i < 3; i++) c[i] += (d[i] - c[i]) * t;
  },
  sm = (a, b, v) => {
    v = cl((v - a) / (b - a), 0, 1);
    return v * v * (3 - 2 * v);
  };
export const fleck = (x, y, z) =>
  Math.sin(x * 5.1 + Math.sin(z * 3.7) * 1.3) * Math.sin(y * 6.3 + 1.7 + Math.sin(x * 4.1)) +
  Math.sin(z * 5.7 + Math.sin(y * 4.9) * 1.2) * 0.8;

// ---- leaves. A painted card says where a leaf goes; this cuts the real thing out of the same bent sheet
const OUT = {
  leaf: v => Math.pow(Math.sin(Math.pow(v, 0.72) * Math.PI), 0.85),
  blade: v => Math.pow(1 - v, 0.55) * (0.42 + 0.58 * Math.sin((Math.min(1, v * 2.1 + 0.22) * Math.PI) / 2)),
  heart: v => Math.pow(Math.max(0, 1 - v), 0.62) * Math.pow(Math.min(1, v * 5 + 0.25), 0.6),
  fin: v => Math.pow(1 - v, 0.7)
};
export function sheet(rows, W = 1) {
  const N = rows.length - 1,
    M = rows[0].length - 1,
    v3 = p => new V3(...p),
    mid = r => v3(r[0]).add(v3(r[M])).multiplyScalar(0.5);
  let len = 0;
  for (let i = 1; i <= N; i++) len += mid(rows[i]).distanceTo(mid(rows[i - 1]));
  const wid = v3(rows[N >> 1][0]).distanceTo(v3(rows[N >> 1][M]));
  const at = (s, v, up = 0) => {
    const a = cl(v, 0, 1) * N,
      i = Math.min(N - 1, Math.floor(a)),
      f = v * N - i,
      c = cl(s, 0, 1) * M,
      j = Math.min(M - 1, Math.floor(c)),
      g = s * M - j,
      p = [0, 1, 2].map(q => {
        const l = rows[i][j][q] + (rows[i][j + 1][q] - rows[i][j][q]) * g,
          r = rows[i + 1][j][q] + (rows[i + 1][j + 1][q] - rows[i + 1][j][q]) * g;
        return l + (r - l) * f;
      });
    if (up) {
      const S = v3(rows[i][M]).sub(v3(rows[i][0])),
        T = v3(rows[i + 1][0]).sub(v3(rows[i][0])),
        n = S.cross(T).normalize();
      p[0] += n.x * up;
      p[1] += n.y * up;
      p[2] += n.z * up;
    }
    return p;
  };
  return { at, len, wid };
}
// one leaf on a sheet: from (s,v), pointing along ang, l long and w half-wide, in units of the sheet
export function leafOn(b, sh, s0, v0, ang, l, w, k, o = {}) {
  const nu = o.nu ?? 2,
    nv = o.nv ?? 4,
    sn = Math.sin(ang),
    cs = Math.cos(ang),
    shp = OUT[o.shape || 'leaf'],
    asp = sh.len / Math.max(0.01, sh.wid),
    fold = o.fold ?? 0.3,
    G = [],
    ph = b.R() * 9,
    tw = o.twist ?? (b.R() - 0.5) * 0.5,
    lift = o.lift ?? 0,
    tone = 1 + (b.R() - 0.5) * (o.vary ?? 0.24),
    size = l * sh.len;
  for (let i = 0; i <= nv; i++) {
    const v = i / nv,
      half = w * Math.max(i === nv ? 0 : 0.02, shp(v)),
      row = [];
    for (let j = 0; j <= nu; j++) {
      const u = (j / nu) * 2 - 1,
        e = u * half,
        X = e * cs * asp + sn * v * l * asp,
        Y = cs * v * l - e * sn,
        up =
          (Math.abs(u) * half * fold +
            u * half * tw +
            lift * v * l * 2.2 +
            (o.arch ?? 0.1) * l * Math.sin(v * 2.4) +
            (o.wave ?? 0.035) * l * u * u * Math.sin(v * 11 + ph)) *
          sh.len;
      row.push({ p: sh.at(s0 + X, v0 + Y, up), u, v });
    }
    G.push(row);
  }
  const kind = o.kind ?? 0,
    tip = o.tip,
    C = q => {
      const d = b.shade ? b.shade(q.p[1]) : 1,
        g = tone * (0.62 + 0.5 * q.v) * d;
      let r = [k.r * g, k.g * g, k.b * g];
      if (tip) blend(r, [tip.r * d, tip.g * d, tip.b * d], sm(0.86, 1, q.v));
      return r;
    };
  const put = q => {
    const p = new V3(...q.p);
    if (b.m) p.applyMatrix4(b.m);
    b.p.push(p.x, p.y, p.z);
    b.c.push(...C(q));
    b.f.push(o.sway ?? 0.25, o.glow || 0);
    b.iw.push(0);
    b.n.push(0, 0, 0);
    b.l.push(q.u, q.v, kind, size < 0.16 ? 6.45 : 6.3);
  };
  for (let i = 0; i < nv; i++)
    for (let j = 0; j < nu; j++) {
      const a = G[i][j],
        c = G[i][j + 1],
        d = G[i + 1][j + 1],
        e = G[i + 1][j];
      put(a);
      put(c);
      put(d);
      if (i < nv - 1) {
        put(a);
        put(d);
        put(e);
      }
    }
}
const STEM = new THREE.Color('#5d5a35');
const stem = (b, sh, P, r, o) => {
  for (let i = 1; i < P.length; i++) {
    const d = [P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]],
      a = Math.atan2(d[0] * sh.wid, d[1] * sh.len),
      l = Math.hypot(d[0] * sh.wid, d[1] * sh.len) / sh.len;
    leafOn(b, sh, ...P[i - 1], a, l * 1.08, r, STEM, {
      nu: 1,
      nv: 1,
      shape: 'fin',
      fold: 0,
      arch: 0,
      wave: 0,
      twist: 0,
      sway: o.sway,
      vary: 0
    });
  }
};
export const GROW = {
  leaf: (b, sh, k, o) =>
    leafOn(b, sh, 0.5, 0, 0, 1, (0.37 * sh.wid) / sh.len, k, {
      ...o,
      nu: sh.len > 0.7 ? 4 : 2,
      nv: sh.len > 0.7 ? 8 : 4,
      lift: 0,
      twist: 0,
      arch: 0,
      fold: 0.22
    }),
  blade: (b, sh, k, o) =>
    leafOn(b, sh, 0.5, 0, 0, 1, (0.5 * sh.wid) / sh.len, k, {
      ...o,
      nu: 4,
      nv: 9,
      shape: 'blade',
      kind: 1,
      twist: 0,
      arch: 0,
      fold: 0,
      wave: 0.012
    }),
  sprig: (b, sh, k, o) => {
    const at = t => [0.5 + Math.sin(t * 2.2) * 0.05, 0.03 + t * 0.7],
      n = 8;
    stem(b, sh, [at(0), at(0.5), at(1)], 0.012, o);
    for (let i = 0; i < n; i++) {
      const t = 0.08 + (i / n) * 0.92,
        s = i % 2 ? 1 : -1,
        l = (0.42 - t * 0.12) * (0.85 + b.R() * 0.3);
      leafOn(b, sh, ...at(t), s * (1 - t * 0.45 + b.R() * 0.25), l, l * 0.27, k, {
        ...o,
        nv: 3,
        lift: 0.12 + b.R() * 0.2
      });
    }
    leafOn(b, sh, ...at(1), (b.R() - 0.5) * 0.3, 0.3, 0.08, k, { ...o, nv: 3 });
  },
  ivy: (b, sh, k, o) => {
    const at = t => [0.5 + Math.sin(t * 5) * 0.06, 0.02 + t * 0.93],
      n = Math.round(cl(sh.len * 9, 5, 11));
    stem(b, sh, [at(0), at(0.35), at(0.7), at(1)], 0.009, o);
    for (let i = 0; i < n; i++) {
      const t = 0.03 + (i / n) * 0.95,
        s = i % 2 ? 1 : -1,
        l = (0.3 - t * 0.1) * (0.8 + b.R() * 0.4);
      leafOn(b, sh, ...at(t), s * (0.6 + b.R() * 0.8), l, l * 0.4, k, {
        ...o,
        nv: 3,
        shape: 'heart',
        lift: 0.15 + b.R() * 0.25,
        fold: 0.38
      });
    }
  },
  fern: (b, sh, k, o) => {
    stem(
      b,
      sh,
      [
        [0.5, 0],
        [0.5, 0.33],
        [0.5, 0.66],
        [0.5, 1]
      ],
      0.011,
      o
    );
    const n = Math.round(cl(sh.len * 11, 8, 15));
    for (let i = 0; i < n; i++) {
      const t = 0.08 + (i / n) * 0.9,
        l = ((0.5 * Math.sin(Math.min(1, t * 1.3 + 0.18) * Math.PI * 0.5) * (1 - t) ** 0.6 + 0.03) * sh.wid) / sh.len;
      for (const s of [-1, 1])
        leafOn(b, sh, 0.5, t, s * (1.22 - t * 0.5), l, Math.max(0.016, Math.min(0.36 / n, l * 0.2)), k, {
          ...o,
          nv: 2,
          vary: 0.12,
          fold: 0.2,
          lift: -0.04,
          twist: s * 0.25,
          arch: 0.12
        });
    }
  },
  trail: (b, sh, k, o) => {
    for (let v = 0; v < 2; v++) {
      const x = 0.3 + v * 0.4 + (b.R() - 0.5) * 0.2,
        n = Math.round(cl(sh.len * 8, 6, 14)),
        P = t => [x + Math.sin(t * 6 + v * 2 + x * 9) * 0.07, t * (0.94 - v * 0.1)];
      stem(b, sh, [P(0), P(0.33), P(0.66), P(1)], 0.006, o);
      for (let i = 0; i < n; i++) {
        const t = (i + 0.3) / n,
          l = ((0.15 + b.R() * 0.07) / Math.max(1, sh.len * 0.8)) * (1 - t * 0.35);
        leafOn(b, sh, ...P(t), (i % 2 ? 1 : -1) * (0.7 + b.R() * 0.7), l, l * 0.3, k, {
          ...o,
          nv: 2,
          lift: 0.1 + b.R() * 0.5,
          fold: 0.35
        });
      }
    }
  }
};
