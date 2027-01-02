// What every far place needs to be put together while you walk towards it: many copies of one shape, walls that turn with the thing, ground in strips, and shadows of its own. The First Camp is built with it, the same way as Ripio.
import * as THREE from 'three';
import { masks } from './masks.js';
import { weld, weldNow } from './weld.js';
import { Build, KIND } from './models.js';
import { YARD } from './yard.js';
import { litMat, pack, U } from './world.js';
import { bakeInto, light } from './look.js';
import { drawn } from './pace.js';
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z),
  cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)),
  UP = V(0, 1, 0);

// one sheet of path on the ground, cut along the line where val(x, z) is zero, so crossings and corners need no seam. edge collects the pieces of that line
export const cutSheet = async ({ W, group, rest, x0, z0, nx, nz, s }, val, lift, colour, edge) => {
  const F = new Float32Array((nx + 1) * (nz + 1));
  for (let j = 0; j <= nz; j++) {
    for (let i = 0; i <= nx; i++) F[j * (nx + 1) + i] = val(x0 + i * s, z0 + j * s);
    if (j % 14 === 13) await rest();
  }
  const P = [],
    C = [],
    t = new THREE.Color(),
    pt = p => {
      P.push(p[0], W.heightAt(p[0], p[1]) + lift, p[1]);
      colour(t, p[0], p[1]);
      C.push(t.r, t.g, t.b);
    };
  for (let j = 0; j < nz; j++) {
    if (j % 14 === 13) await rest();
    for (let i = 0; i < nx; i++) {
      const q = [
          [i, j],
          [i, j + 1],
          [i + 1, j + 1],
          [i + 1, j]
        ],
        v = q.map(([a, b]) => F[b * (nx + 1) + a]);
      if (v.every(k => k <= 0)) continue;
      const R = [],
        cut = [];
      for (let k = 0; k < 4; k++) {
        const a = q[k],
          b = q[(k + 1) % 4],
          u = v[k],
          w = v[(k + 1) % 4];
        if (u > 0) R.push([x0 + a[0] * s, z0 + a[1] * s]);
        if (u > 0 !== w > 0) {
          const f = u / (u - w),
            p = [x0 + (a[0] + (b[0] - a[0]) * f) * s, z0 + (a[1] + (b[1] - a[1]) * f) * s];
          R.push(p);
          cut.push(p);
        }
      }
      if (edge && cut.length === 2) edge.push(cut);
      for (let k = 1; k < R.length - 1; k++) {
        pt(R[0]);
        pt(R[k]);
        pt(R[k + 1]);
      }
    }
  }
  const g = new THREE.BufferGeometry(),
    n = P.length / 3,
    N = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) N[i * 3 + 1] = 1;
  g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(P), 3));
  g.setAttribute('normal', new THREE.BufferAttribute(N, 3));
  g.setAttribute('color', new THREE.BufferAttribute(new Float32Array(C), 3));
  g.setAttribute('fx', new THREE.BufferAttribute(new Float32Array(n * 2), 2));
  g.computeBoundingSphere();
  g.userData.land = true;
  const m = new THREE.Mesh(g, W.grd);
  m.matrixAutoUpdate = false;
  group.add(m);
  return n / 3;
};

// pre: a short name of its own for the shapes. shelves: where the floors go that you can stand on. shapes: kinds only this place has. lean: phones get rounder parts with fewer corners. on(eye): when its things may be drawn
export function areaKit({ scene, W, small, pre, shelves, shapes = {}, on, lean }) {
  // things far off dissolve instead of being switched off; each crowd has its own distance
  const lodN = gone => litMat(false, { lod: 1, dec: 'uniform vec3 eye;', uni: { gone } }),
    lodF = gone => litMat(false, { lod: -1, dec: 'uniform vec3 eye;', uni: { gone } }),
    plain = gone => litMat(false, { out: 1, dec: 'uniform vec3 eye;', uni: { gone } }),
    wide = small ? 1 : 1.35,
    meshes = [],
    cast = [],
    stand = [],
    info = { tris: 0, kinds: 0 };
  // a pause between pieces. Short while you stand at the gate waiting, longer while you walk
  const rest = () => new Promise(r => setTimeout(r, kit.pace)),
    step = async f => {
      kit.prog = Math.max(kit.prog, f);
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
      on,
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
  // a shape, drawn and finished with pauses in between
  function* making(k, seed, far) {
    const b = new Build(seed),
      turn = f => {
        Build.lite = small;
        light.on = !!(small && lean);
        try {
          return f();
        } finally {
          Build.lite = false;
          light.on = false;
        }
      };
    b.far = !!far;
    const it = turn(() => (shapes[k] || YARD[k] || KIND[k])(b));
    if (it?.next) while (!turn(() => it.next()).done) yield;
    yield;
    const n = b.p.length / 9,
      g = yield* b.finishing();
    yield;
    return { g: g.geo, col: g.col, rl: b.rl, n, masks: b.masks };
  }
  const through = it => {
    let r;
    while (!(r = it.next()).done);
    return r.value;
  };
  const shape = (k, seed, far) => through(making(k, seed, far));
  function* putting(k, list, o = {}) {
    const seed = 4000 + info.kinds++ * 31;
    let A = yield* making(k, seed),
      F = A.n > 2200 ? yield* making(k, seed, 1) : null;
    if (small && F && F.n < A.n * 0.72 && A.n > (o.most ?? 9000)) {
      F.masks = A.masks;
      F.col = A.col;
      F.rl = A.rl;
      A = F;
      F = null;
    }
    const two = F && F.n < A.n * 0.72;
    info.tris += A.n * list.length;
    const key = pre + k + (o.up ? '^' : '');
    W.key2[key] = A.g;
    A.g.userData.top = W.tops(A.g);
    yield;
    if (small)
      for (const g of [A.g, two && F.g])
        if (g) {
          g.computeBoundingSphere();
          info.saved = (info.saved || 0) + (yield* weld(g, true));
        }
    crowd(A.g, two ? F.g : null, two ? [lodN, lodF] : [plain], list, o.to);
    if (A.masks) cast.push(masks.hang(A.masks, list.map(m4)));
    for (const q of list) {
      if (A.col.length || A.rl) q.cols = walls(A.col, A.rl, q);
      if (A.col.length || o.up || /bridge/.test(k)) shelves.push([q, key]); // a bridge of ropes has no walls, but you stand on it
      stand.push({ k, ...q });
    }
    thinner(A.g, two ? F.g : null);
  }
  const things = (...a) => through(putting(...a));
  // the same while you may be walking about: with a breath every dozen thousandths of a second
  async function slowly(it) {
    let r;
    for (let t = performance.now(); !(r = it.next()).done;)
      if (performance.now() - t > 12) {
        await rest();
        t = performance.now();
      }
    return r.value;
  }
  // one empty triangle of each material, so that they can be compiled before the first thing stands
  const probe = () => {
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
  };
  // ground between x0, z0 and x1, z1 in k by k pieces. dark: [x, z, r] soft dark under things. paint(colour, x, z, shade) fills the colour in, height(x, z) is how high it lies
  async function land({ x0, x1, z0, z1, st, K = 6, dark, height, paint, group, upTo }) {
    const nx = Math.ceil((x1 - x0) / st / K) * K,
      nz = Math.ceil((z1 - z0) / st / K) * K,
      N = (nx + 1) * (nz + 1),
      P = new Float32Array(N * 3),
      C = new Float32Array(N * 3),
      sh = new Float32Array(N).fill(1),
      sx = (x1 - x0) / nx,
      sz = (z1 - z0) / nz;
    for (const [X0, Z0, r] of dark)
      for (let j = Math.max(0, Math.ceil((Z0 - r - z0) / sz)); j <= Math.min(nz, (Z0 + r - z0) / sz); j++)
        for (let i = Math.max(0, Math.ceil((X0 - r - x0) / sx)); i <= Math.min(nx, (X0 + r - x0) / sx); i++) {
          const d = Math.hypot(x0 + i * sx - X0, z0 + j * sz - Z0) / r;
          if (d < 1) sh[j * (nx + 1) + i] *= 0.78 + 0.22 * d;
        }
    const t1 = new THREE.Color();
    for (let j = 0; j <= nz; j++) {
      for (let i = 0; i <= nx; i++) {
        const q = j * (nx + 1) + i,
          x = x0 + i * sx,
          z = z0 + j * sz;
        P[q * 3] = x;
        P[q * 3 + 1] = height(x, z);
        P[q * 3 + 2] = z;
        paint(t1, x, z, sh[q]);
        C.set([t1.r, t1.g, t1.b], q * 3);
      }
      if (j % 10 === 9) await step((upTo * j) / nz);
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
  }
  // its own shadows, a helping at a time, and every shape shown once to the graphics chip so that the first look round does not stutter
  async function shade(renderer, S, { near, moonD, group, cam, warm = 1 }) {
    for (const o of W.still) {
      if (
        o.isInstancedMesh &&
        !W.lods.some(l => l.a === o) &&
        near((o.boundingSphere || (o.computeBoundingSphere(), o.boundingSphere)).center)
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
        bakeInto(renderer, S, part, moonD);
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
    if (!warm) {
      cast.length = 0;
      return;
    }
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
      renderer.render(flat, cam);
      renderer.setRenderTarget(old);
      if (meshes.indexOf(m) % 4 === 3) await step(0.95);
    }
    flat.children = [];
    t.dispose();
    for (const s of cast)
      if (s.isInstancedMesh && !W.still.some(o => o.instanceMatrix === s.instanceMatrix)) s.dispose();
    cast.length = 0;
  }
  const kit = {
    prog: 0,
    pace: 0,
    lodN,
    lodF,
    plain,
    meshes,
    cast,
    stand,
    info,
    rest,
    step,
    right,
    walls,
    spare,
    thinner,
    m4,
    crowd,
    heights,
    shape,
    has: k => !!(shapes[k] || YARD[k] || KIND[k]),
    things,
    making,
    putting,
    slowly,
    probe,
    land,
    shade
  };
  return kit;
}
