// Ripio, the junkyard at the end of the woods path. Nothing of it is made until you walk towards it; then it is put together a piece at a time while you walk.
import { offTree } from './waymap.js';
import * as THREE from 'three';
import { masks } from './masks.js';
import { weldNow } from './weld.js';
import { Build, KIND, rng } from './models.js';
import { YARD } from './yard.js';
import { litMat, letGo, pack, U } from './world.js';
import { shadowSet, bakeInto, wearShadows } from './look.js';
import { drawn } from './pace.js';
import {
  Y,
  RIP,
  SIDE,
  at,
  trail,
  along,
  TRAIL,
  HALFW,
  yardOut,
  wayOut,
  isRoad,
  pitWay,
  signWay,
  lapOut,
  LHW
} from './ripiomap.js';
import { firstOut } from './firstmap.js';
import { northJ, WAYJW } from './jestmap.js';
import { bunks, OUT, PLACES } from './bunks.js';
import { NIGHTKEEP } from './nights.js';
import { street, streets, inTheWay, HW as SW, GONE } from './streets.js';
// the same wall stands in Jesterday; here it holds what a junkyard would hang up
const JUNK = { rip1: 'gas', rip2: 'cat', rip3: 'stop', rip4: 'flop', rip5: 'goggles' },
  TREE = /pine|spruce|oak|birch|dead/;
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z),
  cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)),
  TAU = Math.PI * 2;
const COL = {
  g: '#5c6a3c',
  f: '#68763f',
  m: '#516a3b',
  l: '#6b4b33',
  n: '#73482f',
  d: '#7a6248',
  p: '#82796a',
  k: '#6e6353',
  v: '#817768',
  u: '#55463a',
  s: '#94845c',
  t: '#80694c',
  '~': '#4a4a42'
};
for (const c of 'BCDFEVHMNOIJKL') COL[c] = '#4b4a50';
for (const c of 'PQRZ') COL[c] = '#67615b';
for (const c of '17ST') COL[c] = '#39373a';
for (const c of '6AU') COL[c] = '#5b5d45';
for (const c of '2345') COL[c] = '#6d665a';
for (const c of '0GX') COL[c] = '#77604a';
for (const c of 'WY') COL[c] = '#5c4937';
const UP = V(0, 1, 0);

export function makeRipio(X) {
  const { scene, W, renderer, small } = X,
    group = new THREE.Group(),
    // things far off dissolve instead of being switched off; each crowd has its own distance
    lodN = gone => litMat(false, { lod: 1, dec: 'uniform vec3 eye;', uni: { gone } }),
    lodF = gone => litMat(false, { lod: -1, dec: 'uniform vec3 eye;', uni: { gone } }),
    plain = gone => litMat(false, { out: 1, dec: 'uniform vec3 eye;', uni: { gone } }),
    wide = small ? 1 : 1.35;
  group.name = 'ripio';
  const big = {};
  scene.add(group);
  let state = 0,
    prog = 0,
    S = null,
    wait = null,
    hushed = false,
    pace = 0;
  const meshes = [],
    cast = [],
    stand = [],
    info = { tris: 0, kinds: 0 };
  // a pause between pieces. Short while you stand at the gate waiting, longer while you walk
  const rest = () => new Promise(r => setTimeout(r, pace)),
    step = async f => {
      prog = Math.max(prog, f);
      await rest();
    };
  const right = a => {
    const q = a / (Math.PI / 2);
    return Math.abs(q - Math.round(q)) < 0.09 ? ((Math.round(q) % 4) + 4) % 4 : -1;
  };
  // what you bump into, turned along with the thing
  function walls(g, rl, o) {
    const cols = [],
      ca = Math.cos(o.a),
      sa = Math.sin(o.a),
      s = o.s || 1,
      to = (x, z) => [o.x + (x * ca + z * sa) * s, o.z + (z * ca - x * sa) * s],
      q = right(o.a);
    for (const c of g) {
      const [x, z] = to(c.x, c.z),
        y0 = o.y + c.y0,
        y1 = o.y + c.y1 * s;
      if (!c.t) {
        cols.push({ t: 0, x, z, r: c.r * s, y0, y1 });
        continue;
      }
      if (q >= 0) {
        cols.push({ t: 1, x, z, w: (q % 2 ? c.d : c.w) * s, d: (q % 2 ? c.w : c.d) * s, y0, y1, steps: c.steps });
        continue;
      }
      const long = c.w > c.d,
        L = Math.max(c.w, c.d),
        r = Math.min(c.w, c.d),
        n = Math.max(1, Math.ceil((L / r) * 1.3));
      for (let j = 0; j < n; j++) {
        const t = n > 1 ? ((j / (n - 1)) * 2 - 1) * (L - r) : 0,
          [x, z] = to(c.x + (long ? t : 0), c.z + (long ? 0 : t));
        cols.push({ t: 0, x, z, r: r * s * 1.06, y0, y1, steps: c.steps });
      }
    }
    W.addCol(cols);
    for (const q of rl || []) {
      const [a, b] = to(q[0], q[2]),
        [c, d] = to(q[3], q[5]);
      W.addRail([a, o.y + q[1] * s, b, c, o.y + q[4] * s, d, q[6] * s]);
    }
    return cols;
  }
  // a shape nobody reads again: phones drop their own copy as soon as the graphics chip has it
  const spare = g => {
    if (!small) return;
    weldNow(g);
    thinner(g);
    for (const n of ['position', 'fx']) {
      const a = g.attributes[n];
      if (a && a.count > 900)
        a.onUpload(function () {
          this.array = new this.array.constructor(0);
        });
    }
  };
  const thinner = (...gs) => {
    if (small) pack({ traverse: f => gs.forEach(g => g && f({ geometry: g })) }, new Set());
  };
  const m4 = o =>
    new THREE.Matrix4().compose(
      V(o.x, o.y, o.z),
      new THREE.Quaternion().setFromAxisAngle(UP, o.a),
      V(o.s || 1, o.s || 1, o.s || 1)
    );
  // many copies of one shape: the real thing near you, a plainer one further off
  function crowd(near, far, mats, list, to = 100, shade = true) {
    const gone = { value: V(1e8, 1e9, 0) };
    mats = mats.map(f => (typeof f === 'function' ? f(gone) : f));
    to *= wide;
    const mk = (geo, mat) => {
        const q = new THREE.InstancedMesh(geo, mat, list.length);
        q.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
        q.count = 0;
        q.visible = false;
        q.frustumCulled = false;
        scene.add(q);
        meshes.push(q);
        return q;
      },
      M = list.map(m4);
    if (!near.boundingSphere) near.computeBoundingSphere();
    const B = near.boundingSphere,
      v = V();
    const a = mk(near, mats[0]),
      f = far ? mk(far, mats[1]) : null;
    W.lods.push({
      a,
      f,
      yard: 1,
      to,
      gone,
      P: list.map((o, i) => {
        v.copy(B.center).applyMatrix4(M[i]);
        return { m: M[i], x: v.x, y: v.y, z: v.z, r: B.radius * (o.s || 1) + 0.6, ox: o.x, oz: o.z };
      })
    });
    if (shade) {
      // the plainer shape throws the same shadow for a fraction of the work
      const s = new THREE.InstancedMesh(far || near, mats[0], list.length);
      M.forEach((m, i) => s.setMatrixAt(i, m));
      cast.push(s);
    }
  }
  const heights = (x, z, w = 1, d = 1) =>
    Math.min(
      W.heightAt(x, z),
      W.heightAt(x - w, z - d),
      W.heightAt(x + w, z - d),
      W.heightAt(x - w, z + d),
      W.heightAt(x + w, z + d)
    ) - 0.02;
  const shape = (k, seed, far) => {
    Build.lite = small;
    const b = new Build(seed);
    b.far = !!far;
    (YARD[k] || KIND[k])(b);
    const n = b.p.length / 9,
      g = b.finish();
    Build.lite = false;
    return { g: g.geo, col: g.col, rl: b.rl, n, masks: b.masks };
  };
  function things(k, list, o = {}) {
    let A = shape(k, 4000 + info.kinds * 31),
      F = A.n > 2200 ? shape(k, 4000 + info.kinds * 31, 1) : null;
    if (small && F && F.n < A.n * 0.72 && A.n > 9000) {
      F.masks = A.masks;
      F.col = A.col;
      F.rl = A.rl;
      A = F;
      F = null;
    }
    const two = F && F.n < A.n * 0.72;
    info.kinds++;
    info.tris += A.n * list.length;
    W.key2['rip-' + k + (o.up ? '^' : '')] = A.g;
    const key = 'rip-' + k + (o.up ? '^' : '');
    crowd(A.g, two ? F.g : null, two ? [lodN, lodF] : [plain], list, o.to);
    if (A.masks)
      cast.push(
        masks.hang(
          A.masks.map(o => ({ ...o, id: JUNK[o.id] || o.id })),
          list.map(m4)
        )
      );
    A.g.userData.top = W.tops(A.g);
    for (const q of list) {
      if (A.col.length || A.rl) q.cols = walls(A.col, A.rl, q);
      if (A.col.length || o.up) W.shelves2.push([q, key]);
      stand.push({ k, ...q });
    }
    if (small) for (const g of [A.g, two && F.g]) if (g) info.saved = (info.saved || 0) + weldNow(g, true);
    thinner(A.g, two ? F.g : null);
  }
  async function build() {
    await masks.ready;
    const t0 = performance.now(),
      R = rng(777),
      ns = W.ns;
    await X.compile(
      (() => {
        const g = new THREE.BufferGeometry(),
          P = new Float32Array(9);
        for (const [n, s] of [
          ['position', 3],
          ['normal', 3],
          ['color', 3],
          ['fx', 2],
          ['lc', 4]
        ])
          g.setAttribute(n, new THREE.BufferAttribute(new Float32Array(3 * s), s));
        const q = new THREE.Group();
        for (const m of [lodN, lodF, plain]) {
          const k = m(U.gone);
          q.add(new THREE.InstancedMesh(g, k, 1));
          if (m === plain) q.add(new THREE.Mesh(g, k));
        }
        return q;
      })()
    );
    // ---- who stands where
    const by = {},
      put = (k, x, z, a = 0, s = 1) => {
        (by[k] ||= []).push({ x: RIP.x + x, z: RIP.z + z, a, s });
      };
    let huts = 0;
    for (const [k0, x, z, a] of [...Y.things, ...Y.lines, ...Y.walks]) {
      const k =
        k0 === 'junk-store'
          ? ['hut-shut', 'hut-shut', 'hut-slings', 'junk-store', 'hut-packs'][huts++] || 'hut-shut'
          : k0;
      /* three of them are open, and no two sell the same */ if (k === 'mask-wall') put(k, x + 5.6, z, a);
      else if (Math.abs(RIP.x + x - 218.3) < 3.9 && Math.abs(RIP.z + z + 55) < 3.9) continue; /* Ginger builds here */
      else if (inTheWay(k, RIP.x + x, RIP.z + z) || OUT.some(q => Math.hypot(q[0] - RIP.x - x, q[1] - RIP.z - z) < 0.6))
        continue; /* a street runs here */
      else if (
        /^(warehouse|container|office|garage|chimney|workshop|crane|water|stacked|junk-store|hut)/.test(k) ||
        lapOut(RIP.x + x, RIP.z + z) >
          LHW + (/^(car|flat|van|pick|oops|shack|shed|camo|radio|excav|conv)/.test(k) ? 2.1 : 0.9)
      )
        put(k, x, z, a);
    } // nothing stands on the kart track
    for (const k in by) for (const o of by[k]) o.y = /^walk/.test(k) ? 0.6 : heights(o.x, o.z, 1.2, 1.2);
    const dark = [];
    for (const k in by)
      if (!/^(walk|can|mat|sticks|paint|cone)/.test(k))
        for (const o of by[k])
          dark.push([
            o.x,
            o.z,
            /warehouse/.test(k)
              ? 7.5
              : /^(car|cont|flat|van|box|garage|shack|junk-store|oops|office|chim|pick|radio|work)/.test(k)
                ? 3.4
                : 1.5
          ]);
    // ---- ground, a strip at a time
    const x0 = 168.6,
      x1 = RIP.x + SIDE + 44,
      z0 = RIP.z - 26,
      z1 = RIP.z + SIDE + 26,
      st = small ? 1.05 : 0.62,
      K = 6,
      nx = Math.ceil((x1 - x0) / st / K) * K,
      nz = Math.ceil((z1 - z0) / st / K) * K,
      N = (nx + 1) * (nz + 1),
      P = new Float32Array(N * 3),
      C = new Float32Array(N * 3),
      sh = new Float32Array(N).fill(1),
      sx = (x1 - x0) / nx,
      sz = (z1 - z0) / nz,
      pal = {};
    for (const k in COL) pal[k] = new THREE.Color(COL[k]);
    for (const [X0, Z0, r] of dark)
      for (let j = Math.max(0, Math.ceil((Z0 - r - z0) / sz)); j <= Math.min(nz, (Z0 + r - z0) / sz); j++)
        for (let i = Math.max(0, Math.ceil((X0 - r - x0) / sx)); i <= Math.min(nx, (X0 + r - x0) / sx); i++) {
          const d = Math.hypot(x0 + i * sx - X0, z0 + j * sz - Z0) / r;
          if (d < 1) sh[j * (nx + 1) + i] *= 0.78 + 0.22 * d;
        }
    const t1 = new THREE.Color(),
      t2 = new THREE.Color(),
      g1 = W.ripGround;
    for (let j = 0; j <= nz; j++) {
      for (let i = 0; i <= nx; i++) {
        const q = j * (nx + 1) + i,
          x = x0 + i * sx,
          z = z0 + j * sz;
        P[q * 3] = x;
        P[q * 3 + 1] = W.heightAt(x, z) - (x < 171 ? 0.05 : 0);
        P[q * 3 + 2] = z;
        const w = (ns(x * 0.9, z * 0.9) - 0.5) * 2.2,
          w2 = (ns(x * 0.9 + 9, z * 0.9 + 4) - 0.5) * 2.2;
        t1.copy(pal[g1(x + w, z + w2)] || pal.d)
          .lerp(t2.copy(pal[g1(x + w + 1.1, z + w2 + 1.1)] || pal.d), 0.5)
          .multiplyScalar(Math.max(0.4, sh[q]) * (0.9 + 0.2 * ns(x * 1.7, z * 1.7)) * (x > 190 ? 0.8 : 1));
        C.set([t1.r, t1.g, t1.b], q * 3);
      }
      if (j % 10 === 9) await step((0.12 * j) / nz);
    }
    const ga = {
        position: new THREE.BufferAttribute(P, 3),
        color: new THREE.BufferAttribute(C, 3),
        fx: new THREE.BufferAttribute(new Float32Array(N * 2), 2)
      },
      nr = new Float32Array(N * 3);
    for (let j = 0; j <= nz; j++)
      for (let i = 0; i <= nx; i++) {
        const h = (a, b) => P[(cl(b, 0, nz) * (nx + 1) + cl(a, 0, nx)) * 3 + 1],
          u = (h(i - 1, j) - h(i + 1, j)) / sx / 2,
          v = (h(i, j - 1) - h(i, j + 1)) / sz / 2,
          l = Math.hypot(u, 1, v);
        nr.set([u / l, 1 / l, v / l], (j * (nx + 1) + i) * 3);
      }
    ga.normal = new THREE.BufferAttribute(nr, 3);
    await rest();
    let first = null;
    for (let b = 0; b < K; b++)
      for (let a = 0; a < K; a++) {
        const g = new THREE.BufferGeometry(),
          I = [];
        for (const k in ga) g.setAttribute(k, ga[k]);
        const w = nx / K,
          h = nz / K;
        for (let j = b * h; j < (b + 1) * h; j++)
          for (let i = a * w; i < (a + 1) * w; i++) {
            const q = j * (nx + 1) + i;
            I.push(q, q + nx + 1, q + 1, q + 1, q + nx + 1, q + nx + 2);
          }
        g.setIndex(new THREE.BufferAttribute(new Uint32Array(I), 1));
        const B = new THREE.Box3(
          V(x0 + a * w * sx, -1, z0 + b * h * sz),
          V(x0 + (a + 1) * w * sx, 5, z0 + (b + 1) * h * sz)
        );
        g.boundingBox = B;
        g.boundingSphere = B.getBoundingSphere(new THREE.Sphere());
        g.userData.land = true;
        if (!a && !b) thinner(g);
        else if (small) for (const k of ['normal', 'color', 'fx']) g.setAttribute(k, first.attributes[k]);
        first ||= g;
        const m = new THREE.Mesh(g, W.grd);
        m.matrixAutoUpdate = false;
        group.add(m);
      }
    {
      // lines painted on the road
      const b = new Build(5);
      b.mt = 7;
      const rows = Y.rows,
        road = (c, r) => /[BCDFEVHMNOIJKL]/.test(rows[r]?.[c] || '');
      for (let r = 0; r < 38; r++)
        for (let c = 0; c < 38; c++) {
          if (!road(c, r)) continue;
          const k = rows[r][c],
            [x, z] = at(c + 0.5, r + 0.5),
            y = W.heightAt(x, z) + 0.035;
          if (/[BCDFHMNO]/.test(k)) {
            const ew = road(c - 1, r) && road(c + 1, r),
              wide = ew ? road(c, r + 1) : road(c + 1, r);
            if (wide && R() < 0.8)
              b.box(
                ew ? 1.5 : 0.14,
                0.012,
                ew ? 0.14 : 1.5,
                '#a8a08c',
                x + (ew ? 0 : 1.8),
                y,
                z + (ew ? 1.8 : 0),
                [0, 0, 0],
                { vary: 0.15 }
              );
          }
          if (/[EV]/.test(k))
            for (let i = 0; i < 4; i++)
              b.box(0.4, 0.012, 2.8, '#a8a08c', x - 1.35 + i * 0.9, y, z, [0, 0, 0], { vary: 0.15 });
        }
      if (b.p.length) {
        const m = new THREE.Mesh(b.finish().geo, W.lit);
        group.add(m);
      }
    }
    await step(0.15);
    // ---- everything people dragged here
    const ks = Object.keys(by);
    for (const [i, k] of ks.entries()) {
      things(k, by[k]);
      await step(0.15 + (0.55 * (i + 1)) / ks.length);
    }
    {
      const u = {};
      for (const [k, x, z, a] of Y.up) {
        const o = { x: RIP.x + x, z: RIP.z + z, a, s: 1 },
          h = W.below(o.x, 12, o.z);
        o.y = h.y;
        if (street(o.x, o.z) > SW + 0.6 && h.y > 0.9 && h.level > 0.85) (u[k] ||= []).push(o);
      }
      for (const k in u) {
        things(k, u[k], { up: 1 });
        await step(0.72);
      }
    }
    // ---- plants: the same ones that grow in the camp
    const pl = {},
      soft = PLACES.map(p => [p[1], p[2], p[0] === 'bunk-house' ? 5 : 2.5]).concat([
        [242, -52.2, 2.9],
        [252.6, -48.4, 1.6]
      ]),
      room = (x, z, r) =>
        stand.every(
          o =>
            Math.abs(o.x - x) > 9 ||
            !(o.cols || []).some(
              c =>
                Math.hypot(
                  Math.max(0, Math.abs(x - c.x) - (c.w ?? c.r)),
                  Math.max(0, Math.abs(z - c.z) - (c.d ?? c.r))
                ) < r
            )
        ),
      grow = (k, x, z, s = 1) => {
        if (
          !offTree(k, x, z) ||
          northJ(x, z) < WAYJW + (/pine|spruce|oak|birch|dead/.test(k) ? 1.6 : 0.2) ||
          lapOut(x, z) < LHW + (/pine|spruce|oak|birch|dead/.test(k) ? 2.6 : 1.3) ||
          (Math.abs(x - 218.3) < 3.6 && z > -58.4 && z < -50.6) ||
          soft.some(q => Math.hypot(q[0] - x, q[1] - z) < q[2])
        )
          return;
        /* Ginger's garage */ if (!W.made[k]) k = W.made[k + '~'] ? k + '~' : 'bush-green';
        if (!W.made[k]) return;
        (pl[k] ||= []).push({
          x,
          z,
          y: W.heightAt(x, z) - (/pine|spruce|oak|birch/.test(k) ? 0.1 : 0.03),
          a: R() * TAU,
          s
        });
        // no branch in front of the wall of masks
        if (TREE.test(k) && by['mask-wall']?.some(q => Math.hypot(q.x - x, q.z + 4 - z) < 7.4)) pl[k].pop();
      };
    for (const [k, x, z, s] of Y.plants)
      if (
        street(RIP.x + x, RIP.z + z) > SW + (/pine|spruce|oak|birch|dead|bush/.test(k) ? 1 : 0.35) &&
        !pitWay(RIP.x + x, RIP.z + z) &&
        (trail(RIP.x + x, RIP.z + z)[0] > 3.6 || !/pine|spruce|oak|birch|dead/.test(k))
      )
        grow(k, RIP.x + x, RIP.z + z, s * (0.85 + R() * 0.3));
    const keep = X.keeps().concat(
      PLACES.map(p => [p[1], p[2]]),
      NIGHTKEEP
    );
    const PINE = ['pine-a', 'pine-b', 'spruce-a', 'pine-c'],
      trees = [],
      tree = (x, z) => {
        if (
          wayOut(x, z) < 1.2 ||
          pitWay(x, z) ||
          signWay(x, z) ||
          keep.some(q => Math.hypot(q[0] - x, q[1] - z) < 3.6) ||
          trees.some(t => Math.hypot(t[0] - x, t[1] - z) < 2.9)
        )
          return;
        trees.push([x, z]);
        grow(PINE[Math.floor(R() * 4)], x, z, 0.85 + R() * 0.45);
      };
    for (let s = 6; s < TRAIL; s += 2.3)
      for (const q of [-1, 1])
        for (const d of [5.6, 9.2, 13]) {
          const [x, z, a] = along(s),
            e = d + (R() - 0.5) * 2;
          if (d > 6 && x < 150 && R() < 0.45) continue;
          tree(x + Math.cos(a) * e * q + (R() - 0.5), z - Math.sin(a) * e * q + (R() - 0.5));
        }
    for (let x = 166; x < RIP.x + SIDE + 42; x += 3.5)
      for (let z = RIP.z - 20; z < RIP.z + SIDE + 20; z += 3.5) {
        const a = x + (R() - 0.5) * 2.4,
          b = z + (R() - 0.5) * 2.4,
          o = yardOut(a, b);
        if (o > 1.5 && o < 19 && R() < 0.8) tree(a, b);
      }
    for (let s = 2; s < TRAIL; s += 0.85) {
      const [x, z, a] = along(s),
        q = R() < 0.5 ? -1 : 1,
        e = 2.5 + R() * 3.4,
        k = [
          'fern-a',
          'fern-b',
          'bush-green',
          'e-fern',
          'bush-rust',
          'flora-moss',
          'flora-bloom',
          'flora-star',
          'flora-shroom',
          'flora-grass',
          'flora-clover',
          'flora-grass',
          'flora-fiddle',
          'bush-ochre'
        ][Math.floor(R() * 14)];
      if (x < 53 || keep.some(w => Math.hypot(w[0] - x - Math.cos(a) * e * q, w[1] - z + Math.sin(a) * e * q) < 1.9))
        continue;
      grow(k, x + Math.cos(a) * e * q, z - Math.sin(a) * e * q, 0.75 + R() * 0.5);
    }
    for (let i = 0; i < (small ? 1300 : 3200); i++) {
      const x = RIP.x + 4 + R() * (SIDE - 8),
        z = RIP.z + 4 + R() * (SIDE - 8),
        l = g1(x, z);
      if (
        isRoad(x, z) ||
        street(x, z) < SW + 0.5 ||
        (pitWay(x, z) && R() < 0.8) ||
        !/[gfmldAU6]/.test(l) ||
        R() > (/[gfm]/.test(l) ? 1 : 0.3) ||
        !room(x, z, 0.2)
      )
        continue;
      const t = R();
      grow(
        t < 0.62
          ? 'flora-grass'
          : t < 0.86
            ? 'flora-clover'
            : t < 0.9
              ? 'flora-moss'
              : t < 0.94
                ? 'flora-bloom'
                : t < 0.97
                  ? 'fern-b'
                  : 'flora-star',
        x,
        z,
        0.7 + R() * 0.7
      );
      if (i % 400 === 399) await rest();
    }
    // nothing stands on the two ways to the First Camp
    for (const k in pl)
      pl[k] = pl[k].filter(
        o => firstOut(o.x, o.z) > (/pine|spruce|oak|birch|dead/.test(k) ? 1.2 : -1) || trail(o.x, o.z)[0] < HALFW
      );
    await step(0.78);
    // the plants' own surfaces are made ready here, so the first look at them costs nothing
    {
      const warm = new THREE.Group(),
        met = new Set();
      for (const k in pl) {
        const m = W.made[k];
        if (!m || !m.g.geo || !m.comes || W.thin[k] || met.has(m.kin)) continue;
        met.add(m.kin);
        warm.add(new THREE.InstancedMesh(m.g.geo, m.comes(U.gone), 1));
      }
      if (warm.children.length) await X.compile(warm);
    }
    const cols = [];
    for (const k in pl) {
      const m = W.made[k],
        thin = W.thin[k];
      if (!m || !m.g.geo) continue;
      crowd(
        m.g.geo,
        thin || null,
        thin ? [u => W.leafOut(1, u), u => W.leafOut(-1, u)] : [m.comes || plain],
        pl[k],
        /pine|spruce|oak|birch/.test(k) ? 125 : /flora-(grass|clover)/.test(k) ? 42 : 70,
        !/^flora/.test(k)
      );
      if (/pine|spruce|oak|birch|dead/.test(k))
        for (const o of pl[k]) cols.push({ t: 0, x: o.x, z: o.z, r: 0.33 * o.s, y0: o.y - 1, y1: o.y + 8 * o.s });
      await step(0.82);
    }
    W.addCol(cols);
    {
      const later = [];
      api.bunks = bunks({ W, things: (...a) => later.push(a), small });
      for (const a of later) {
        things(...a);
        await step(0.7);
      }
    }
    await step(0.705);
    info.streets = await streets({ W, group, step, things, small, cast });
    await step(0.71);
    await X.furnish?.({ group, stand, step, shape, walls, cast, things, heights });
    // ---- its own shadows
    S = shadowSet(112, V(222, 0, -58), small ? 1536 : 3072, small ? 640 : 1152);
    for (const o of W.still) {
      if (
        o.isInstancedMesh &&
        !W.lods.some(l => l.a === o) &&
        (o.boundingSphere || (o.computeBoundingSphere(), o.boundingSphere)).center.x > 92
      ) {
        const s = new THREE.InstancedMesh(o.geometry, o.material, o.instanceMatrix.count);
        s.instanceMatrix = o.instanceMatrix;
        cast.push(s);
      }
    }
    for (const m of group.children)
      if (m.userData.casts) {
        const s = new THREE.Mesh(m.geometry, m.material);
        s.matrixAutoUpdate = false;
        m.updateWorldMatrix(true, false);
        s.matrix.copy(m.matrixWorld);
        s.matrixWorld.copy(m.matrixWorld);
        cast.push(s);
      }
    // small helpings, and never the next before the last is done: otherwise the picture stands still for seconds
    let part = [],
      n = 0,
      most = small ? 60000 : 120000;
    const one = m => (m.geometry.index ? m.geometry.index.count : m.geometry.attributes.position.count) / 3,
      send = async i => {
        const c = performance.now();
        bakeInto(renderer, S, part, X.moonD);
        for (const q of part) if (q.userData.slice) q.dispose();
        part = [];
        n = 0;
        const ms = await drawn(renderer);
        info.bake = Math.max(info.bake || 0, performance.now() - c);
        most = Math.max(small ? 30000 : 70000, Math.min(400000, most * (ms > 42 ? 0.7 : ms < 24 ? 1.4 : 1)));
        await step(0.84 + (0.1 * i) / cast.length);
      };
    for (const [i, m] of cast.entries()) {
      const t = one(m);
      info.cast = (info.cast || 0) + t * (m.isInstancedMesh ? m.count : 1);
      if (!m.isInstancedMesh) {
        m.frustumCulled = false;
        part.push(m);
        if ((n += t) > most) await send(i);
        continue;
      }
      for (let a = 0; a < m.count;) {
        const k = Math.max(1, Math.min(m.count - a, Math.floor((most - n) / t))),
          q = new THREE.InstancedMesh(m.geometry, m.material, k);
        q.instanceMatrix.array.set(m.instanceMatrix.array.subarray(a * 16, (a + k) * 16));
        q.frustumCulled = false;
        q.userData.slice = 1;
        part.push(q);
        n += t * k;
        a += k;
        if (n + t > most) await send(i);
      }
    }
    if (part.length) await send(cast.length);
    // ---- shown once to the graphics chip, so the first look round does not stutter
    const t = new THREE.WebGLRenderTarget(8, 8),
      flat = new THREE.Scene();
    flat.matrixWorldAutoUpdate = false;
    for (const m of meshes) {
      const c = new THREE.Mesh(m.geometry, W.lit);
      c.frustumCulled = false;
      flat.children = [c];
      const old = renderer.getRenderTarget();
      renderer.setRenderTarget(t);
      renderer.render(flat, X.cam);
      renderer.setRenderTarget(old);
      if (meshes.indexOf(m) % 4 === 3) await step(0.95);
    }
    flat.children = [];
    t.dispose();
    for (const s of cast)
      if (s.isInstancedMesh && !W.still.some(o => o.instanceMatrix === s.instanceMatrix)) s.dispose();
    cast.length = 0;
    await rest();
    if (!X.keep) letGo(meshes.filter(m => m.geometry.userData.top || !m.geometry.attributes.piv));
    info.ms = Math.round(performance.now() - t0);
    prog = 1;
    state = 2;
    turnT = performance.now();
    X.ready?.();
  }
  // what is put together once the yard stands takes turns, one thing every few pictures
  let turnT = 0;
  let away = null; // what belongs to the camp, put out of sight while you are in the yard
  const hide = on => {
    if (!away) {
      const lod = new Set(W.lods.map(l => l.a));
      away = W.still.filter(
        o =>
          !lod.has(o) &&
          (o.boundingSphere || o.geometry.boundingSphere) &&
          (() => {
            const b = o.boundingSphere || o.geometry.boundingSphere;
            return b.center.x + o.position.x < 108;
          })()
      );
      for (const t of W.tiles() || []) if (t.box.max.x < 112) away.push(t.m);
      away.push(W.water);
    }
    for (const o of away) o.visible = !on;
    hushed = on;
  };
  const api = {
    info,
    thinner,
    spare,
    stand,
    group,
    walls,
    furnish: null,
    get ready() {
      return state === 2;
    },
    // for one large piece that is hidden beyond `far`: it dissolves on the way there
    fading: far => (big[far] ||= plain({ value: V(far * 0.78, far, 1) })),
    rush: false,
    turn() {
      const t = performance.now();
      if (state !== 2 || (t < turnT && !api.rush)) return false;
      turnT = t + 260;
      return true;
    },
    get prog() {
      return prog;
    },
    get state() {
      return state;
    },
    get shadows() {
      return S;
    },
    load(fast) {
      if (fast) pace = 0;
      return (wait ||=
        ((state = 1),
        (pace = fast ? 0 : 34),
        build().catch(e => {
          console.error(e);
          state = 0;
          throw e;
        })));
    },
    hurry() {
      pace = 0;
    },
    inside: p => p.x > 176 && p.z < 6,
    // other: the First Camp or Jesterday is wearing its own shadows
    show(eye, other) {
      group.visible = eye.x > 60 && state === 2 && !(other && (eye.z > 50 || (eye.z < -96 && eye.x < 150)));
      if (!other) wearShadows(state === 2 && eye.x > 117 && eye.z < 30 ? S : null);
      const h = state === 2 && eye.x > 215 && eye.z < 6;
      if (h !== hushed) hide(h);
    }
  };
  return api;
}
