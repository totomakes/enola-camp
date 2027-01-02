// The camp kid: one head, one pair of hands and one set of proportions, for you and for everybody you meet.
// The clothes are the ones each kid always wore: fitClothes moves them, corner by corner, from the bones they were sewn on to the bones of the camp kid.
// The head is in models/kid.js, in three sizes, with a blink, a smile and a fist. It was fitted on a head from the Blender Studio human base meshes (CC0).
import * as THREE from 'three';
import { pack } from './pack3d.js';
import { MT, small } from './look.js';

const raw = (s, T) => {
    const t = atob(s),
      a = new Uint8Array(t.length);
    for (let i = 0; i < a.length; i++) a[i] = t.charCodeAt(i);
    return new T(a.buffer);
  },
  lin = c => new THREE.Color(c).toArray(),
  V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z),
  cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)),
  mix = (a, b, t) => a + (b - a) * t,
  // which colour of somebody's look a part takes
  OF = {
    h_skin: 'skin',
    b_hands: 'skin',
    b_arms: 'skin',
    h_hair: 'hair',
    h_hairtop: 'hair',
    h_brow: 'hair',
    h_iris: 'eye',
    h_cap: 'cap',
    h_band: 'band'
  },
  // drawn by the lines in SKIN below: a fine weave
  FABRIC = 1.01,
  FLESH = 1.002,
  HAIR = 1.004,
  // the one you play, as on the sheet
  OWN = { skin: '#eebb9a', hair: '#62462f', eye: '#6f8a86' };
let data = null;
export const fetchKid = () =>
  (data ||= pack('kid3').catch(e => {
    data = null;
    throw e;
  }));
let cast = null;
const fetchCast = () => (cast ||= pack('cast3').catch(() => ((cast = null), {})));
const scaled = (D, k) => ({
  joints: D.j.map(a => a.map(v => v * k)),
  ends: Object.fromEntries(Object.entries(D.e).map(([n, a]) => [n, a.map(v => v * k)])),
  lo: [D.lo[0] * k, 0, D.lo[2] * k],
  hi: D.hi.map(v => v * k),
  seat: {
    c: V(...D.seat.c).multiplyScalar(k),
    up: V(...D.seat.up),
    front: V(...D.seat.front),
    rx: D.seat.rx * k,
    rz: D.seat.rz * k
  }
});
// neck and shoulders under the clothes: height, half width, half depth, middle, how much it follows the neck
const ROUND = 20,
  BIB = [
    [1.264, 0.06, 0.033, -0.01, 255],
    [1.24, 0.0775, 0.0445, -0.0115, 255],
    [1.215, 0.083, 0.056, -0.014, 210],
    [1.195, 0.09, 0.062, -0.014, 120],
    [1.178, 0.102, 0.062, -0.014, 40],
    [1.155, 0.1, 0.058, -0.014, 0],
    [1.11, 0.085, 0.045, -0.014, 0]
  ];
// the palest colours glare in the sun: they keep their colour and give up some light
export const soften = (A, step, top = 0.58) => {
  for (let i = 0; i < A.length; i += step) {
    const m = Math.max(A[i], A[i + 1], A[i + 2]);
    if (m > top * 0.8) {
      const f = (top * 0.8 + (m - top * 0.8) * 0.4) / m;
      for (let a = 0; a < 3; a++) A[i + a] *= f;
    }
  }
};
// size: full, mid or low. look: colours by name; what is missing keeps the colour it was painted in. k: how big.
// show(head, arms) picks the triangles. head: 'hair' (no hat on), 'cap', or 'under' (something else covers it). arms: bare up to the shoulder, for short sleeves
// face: whose face and hair; the hands and the cap are the same for everybody
export async function makeKidShape(size, { look = OWN, k = 1, face = '' } = {}) {
  const D = await fetchKid(),
    own = face && (await fetchCast())[face]?.[size],
    styled = !!own && own.t.some(t => t[0] === 'h_hair'),
    // where the numbers come from, and which parts are taken from there
    from = own
      ? [
          [
            D.size[size],
            D,
            g => g[0] === 'b' || g === 'h_cap' || g === 'h_band' || (/^h_hair/.test(g) && !own.t.some(t => t[0] === g))
          ],
          [own, own, () => true]
        ]
      : [[D.size[size], D, () => true]],
    drawn = from.reduce((s, [S]) => s + S.t.reduce((a, t) => a + t[1], 0), 0),
    n = drawn + BIB.length * ROUND,
    pos = new Float32Array(n * 3),
    nor = new Int8Array(n * 4),
    col = new Float32Array(n * 4),
    fx = new Float32Array(n * 2),
    lc = new Float32Array(n * 4),
    K = new Uint8Array(n * 4),
    ma = new Float32Array(n * 3),
    mb = new Float32Array(n * 3),
    parts = { top: [], rest: [], cap: [], hands: [], arms: [] },
    made = {},
    I = [],
    list = [];
  let at = 0;
  for (const [S, box, take] of from) {
    const P = raw(S.p, Uint16Array),
      N = raw(S.n, Int8Array),
      C = raw(S.c, Uint8Array),
      A = raw(S.a, Int16Array),
      M = raw(S.s, Int16Array),
      m = P.length / 3;
    K.set(raw(S.k, Uint8Array), at * 4);
    for (let j = 0; j < m; j++)
      for (let a = 0; a < 3; a++) {
        const i = at + j,
          v = box.lo[a] + (P[j * 3 + a] / 65535) * (box.hi[a] - box.lo[a]);
        pos[i * 3 + a] = v * k;
        lc[i * 4 + a] = v;
        nor[i * 4 + a] = N[j * 3 + a];
        col[i * 4 + a] = (C[j * 3 + a] / 255) ** 2;
        ma[i * 3 + a] = (A[j * 3 + a] / 32767) * D.mo * k;
        mb[i * 3 + a] = (M[j * 3 + a] / 32767) * D.mo * k;
      }
    for (const v of raw(S.i, Uint16Array)) I.push(v + at);
    for (const t of S.t) list.push([...t, take(t[0])]);
    at += m;
  }
  // the neck goes on down into the clothes, so that no collar stands open on nothing
  const bib = [],
    // the neck was made shorter: the same heights here
    low = y => {
      const T = D.y;
      if (!T || y <= T[0][0]) return y;
      let i = 0;
      while (i < T.length - 2 && T[i + 1][0] < y) i++;
      return mix(T[i][1], T[i + 1][1], (y - T[i][0]) / (T[i + 1][0] - T[i][0]));
    };
  BIB.forEach(([y, rx, rz, cz, w], j) => {
    for (let s = 0; s < ROUND; s++) {
      const i = drawn + j * ROUND + s,
        a = (s / ROUND) * 6.28318,
        t = (s + 1) % ROUND,
        p = [Math.sin(a) * rx * 1.08, low(y * 1.08), (cz + Math.cos(a) * rz) * 1.08],
        u = V(Math.sin(a) / rx, j < 2 ? 2 : 9, Math.cos(a) / rz).normalize();
      for (let c = 0; c < 3; c++) {
        pos[i * 3 + c] = p[c] * k;
        lc[i * 4 + c] = p[c];
        nor[i * 4 + c] = Math.round(u.getComponent(c) * 127);
      }
      lc[i * 4 + 3] = FLESH;
      K.set([3, 2, w, 0], i * 4);
      if (j) {
        const o = i - ROUND,
          q = drawn + j * ROUND + t;
        bib.push(o, i, q, o, q, q - ROUND);
      }
    }
  });
  parts.rest.push(...bib);
  let v0 = 0,
    t0 = 0;
  for (const [g, nv, nt, take] of list) {
    const hat = g === 'h_cap' || g === 'h_band',
      eye = g === 'h_eyeball' || g === 'h_iris' || g === 'h_glint',
      mt = hat ? FABRIC : eye ? MT.GLASS : OF[g] === 'skin' ? FLESH : /hair|brow/.test(g) ? HAIR : MT.PLAIN,
      // hair made for somebody keeps the colours it was painted in
      want = styled && OF[g] === 'hair' ? '' : look[OF[g]],
      // cloth and bare things are drawn a little darker than they are painted, by their grain
      up = hat ? 1.14 : 1.06;
    let mul = [up, up, up];
    if (want) {
      // the painted light and dark stay, only the colour they are mixed with changes
      const m = [0, 0, 0];
      let c = 0;
      for (let i = v0; i < v0 + nv; i++) {
        if (eye && Math.max(col[i * 4], col[i * 4 + 1], col[i * 4 + 2]) < 0.03) continue;
        for (let a = 0; a < 3; a++) m[a] += col[i * 4 + a];
        c++;
      }
      const w = lin(want);
      mul = m.map((s, a) => (up * w[a]) / Math.max(0.004, s / Math.max(1, c)));
    }
    for (let i = v0; i < v0 + nv; i++) {
      const keep = eye && Math.max(col[i * 4], col[i * 4 + 1], col[i * 4 + 2]) < 0.03;
      for (let a = 0; a < 3; a++) col[i * 4 + a] = Math.min(1, col[i * 4 + a] * (keep ? 1 : mul[a]));
      lc[i * 4 + 3] = mt;
    }
    if (take)
      for (let i = t0 * 3; i < (t0 + nt) * 3; i++) {
        // the ragged lower edge of the neck is left out: the part below takes over
        if (g === 'h_skin') {
          const t = i - (i % 3);
          if (lc[I[t] * 4 + 1] < 1.314 && lc[I[t + 1] * 4 + 1] < 1.314 && lc[I[t + 2] * 4 + 1] < 1.314) continue;
        }
        parts[
          hat ? 'cap' : g === 'h_hairtop' ? 'top' : g === 'b_hands' ? 'hands' : g === 'b_arms' ? 'arms' : 'rest'
        ].push(I[i]);
      }
    v0 += nv;
    t0 += nt;
  }
  const tone = [0, 0, 0];
  let some = 0;
  v0 = 0;
  for (const [g, nv] of list) {
    if (g === 'h_skin')
      for (let i = v0; i < v0 + nv; i++)
        if (lc[i * 4 + 1] < 1.324) {
          for (let a = 0; a < 3; a++) tone[a] += col[i * 4 + a];
          some++;
        }
    v0 += nv;
  }
  for (let i = drawn; i < n; i++) for (let a = 0; a < 3; a++) col[i * 4 + a] = tone[a] / Math.max(1, some);
  if (face) soften(col, 4);
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  g.setAttribute('normal', new THREE.BufferAttribute(nor, 4, true));
  g.setAttribute('color', new THREE.BufferAttribute(col, 4));
  g.setAttribute('fx', new THREE.BufferAttribute(fx, 2));
  g.setAttribute('lc', new THREE.BufferAttribute(lc, 4));
  g.setAttribute('sk', new THREE.BufferAttribute(K, 4));
  g.setAttribute('ma', new THREE.BufferAttribute(ma, 3));
  g.setAttribute('mb', new THREE.BufferAttribute(mb, 3));
  const P2 = scaled(D, k),
    h = P2.hi[1];
  g.boundingSphere = new THREE.Sphere(V(0, h * 0.6, 0), h * 1.05);
  const show = (head, arms) =>
    g.setIndex(
      (made[head + !!arms] ||= new THREE.BufferAttribute(
        new Uint16Array(
          [
            head === 'hair' ? parts.top : [],
            parts.rest,
            head === 'cap' ? parts.cap : [],
            arms ? parts.arms : parts.hands
          ].flat()
        ),
        1
      ))
    );
  // what is under a sleeve has the colour of the sleeve, or it would show where the coat is cut
  const painted = col.slice(),
    tint = c => {
      const A = g.attributes.color,
        w = c && lin(c);
      for (let i = 0; i < n; i++) {
        let on = 0;
        for (const [b, x] of [
          [K[i * 4], K[i * 4 + 2] / 255],
          [K[i * 4 + 1], 1 - K[i * 4 + 2] / 255]
        ])
          if (b === 5 || b === 8) on += x;
        for (let a = 0; a < 3; a++) A.array[i * 4 + a] = w && on > 0.5 ? w[a] : painted[i * 4 + a];
      }
      A.needsUpdate = true;
    };
  show('hair');
  return { ...P2, geo: g, show, tint };
}

// ------------------------------------------------------------------ visitors with a child's body, face, hair and clothes of their own
let whole = null;
const fetchWhole = () => (whole ||= pack('kids1').catch(() => ((whole = null), { who: {} })));
// the same answer as makeKidShape, or null for somebody who has no figure of their own
export async function makeWholeKid(who, size) {
  const { mo, who: all } = await fetchWhole(),
    D = all[who],
    S = D?.[size];
  if (!S) return null;
  const P = raw(S.p, Uint16Array),
    N = raw(S.n, Int8Array),
    C = raw(S.c, Uint8Array),
    A = raw(S.a, Int16Array),
    M = raw(S.s, Int16Array),
    mt = raw(S.m, Float32Array),
    n = P.length / 3,
    pos = new Float32Array(n * 3),
    nor = new Int8Array(n * 4),
    col = new Float32Array(n * 4),
    lc = new Float32Array(n * 4),
    ma = new Float32Array(n * 3),
    mb = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) {
    for (let a = 0; a < 3; a++) {
      const v = S.lo[a] + (P[i * 3 + a] / 65535) * (S.hi[a] - S.lo[a]);
      pos[i * 3 + a] = v;
      // the grain of cloth and hair is drawn in the camp kid's own units
      lc[i * 4 + a] = v / SMALL;
      nor[i * 4 + a] = N[i * 3 + a];
      col[i * 4 + a] = (C[i * 3 + a] / 255) ** 2 * 1.06;
      ma[i * 3 + a] = (A[i * 3 + a] / 32767) * mo;
      mb[i * 3 + a] = (M[i * 3 + a] / 32767) * mo;
    }
    lc[i * 4 + 3] = mt[i];
  }
  soften(col, 4);
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  g.setAttribute('normal', new THREE.BufferAttribute(nor, 4, true));
  g.setAttribute('color', new THREE.BufferAttribute(col, 4));
  g.setAttribute('fx', new THREE.BufferAttribute(new Float32Array(n * 2), 2));
  g.setAttribute('lc', new THREE.BufferAttribute(lc, 4));
  g.setAttribute('sk', new THREE.BufferAttribute(raw(S.k, Uint8Array), 4));
  g.setAttribute('ma', new THREE.BufferAttribute(ma, 3));
  g.setAttribute('mb', new THREE.BufferAttribute(mb, 3));
  g.setIndex(new THREE.BufferAttribute(raw(S.i, S.w ? Uint32Array : Uint16Array), 1));
  g.boundingSphere = new THREE.Sphere(V(0, D.top * 0.6, 0), D.top * 1.05);
  return { joints: D.j, ends: D.e, lo: [S.lo[0], 0, S.lo[2]], hi: [S.hi[0], D.top, S.hi[2]], geo: g, whole: true };
}

// ------------------------------------------------------------------ clothes, moved from one set of bones to another
// how wide and deep somebody dressed is, in metres, next to the bones of the same figure: trunk at the hips, the waist and the chest, then arm and leg
const WIDE = {
  0: [0.345, 0.275],
  1: [0.3, 0.25],
  2: [0.3, 0.25],
  3: [0.2, 0.17],
  5: [0.15, 0.15],
  6: [0.1, 0.108],
  11: [0.172, 0.184],
  12: [0.132, 0.146],
  13: [0.122, 0.285]
};
const SEG = { 5: [5, 6], 6: [6, 7], 8: [8, 9], 9: [9, 10], 11: [11, 12], 12: [12, 13], 14: [14, 15], 15: [15, 16] };
// P: corners. from, to: {joints, ends}. bones(i, f): calls f(bone, weight) for each bone of corner i. ease: how loose it may sit, per bone
export function fitClothes(P, from, to, bones, { ease = {}, k = 1 } = {}) {
  const n = P.length / 3,
    A = from.joints.map(a => V(...a)),
    B = to.joints.map(a => V(...a)),
    p = V(),
    o = V(),
    sum = V(),
    main = new Int8Array(n).fill(-1);
  for (let i = 0; i < n; i++) {
    let w = 0;
    bones(i, (b, x) => x > w && ((w = x), (main[i] = b)));
  }
  // how wide the clothes are now, at the middle of each part
  const wide = b => {
      const s = SEG[b],
        L = [[], []],
        q = Qz.clone();
      const a = A[b],
        e = s ? A[s[1]] : null,
        d = s ? e.clone().sub(a) : null,
        l = s ? d.length() : 1;
      if (s) q.setFromUnitVectors(d.normalize(), DOWN);
      const top = s ? 0.3 * l : 0,
        end = s ? 0.8 * l : 0,
        y0 = A[0].y,
        y1 = A[3].y;
      for (let i = 0; i < n; i++) {
        if (main[i] !== b) continue;
        p.fromArray(P, i * 3);
        if (s) {
          p.sub(a).applyQuaternion(q);
          if (-p.y < top || -p.y > end) continue;
        } else if (b < 4 && (p.y < y0 - 0.1 * (y1 - y0) || Math.abs(p.y - a.y) > 0.16 * (y1 - y0))) continue;
        L[0].push(p.x);
        L[1].push(p.z);
      }
      return L.map(v => {
        if (v.length < 8) return 0;
        v.sort((x, y) => x - y);
        return v[Math.floor(v.length * 0.985)] - v[Math.floor(v.length * 0.015)];
      });
    },
    Qz = new THREE.Quaternion(),
    DOWN = V(0, -1, 0);
  const R = {};
  for (const b of [0, 1, 2, 3, 5, 6, 8, 9, 11, 12, 13, 14, 15, 16]) {
    const like = b > 13 ? b - 3 : b === 8 || b === 9 ? b - 3 : b,
      w = wide(b),
      t = WIDE[like],
      f = (ease[like] ?? 1.08) * k;
    R[b] = [0, 1].map(a => (w[a] > 0 ? (t[a] * f) / w[a] : 0));
  }
  for (const b in R) for (const a of [0, 1]) if (!R[b][a]) R[b][a] = R[b][1 - a] || R[2][a] || 1;
  // left and right, and wide and deep on arms and legs, go together
  const same = (...L) => {
    const v = L.reduce((s, b) => s + R[b][0] + R[b][1], 0) / (L.length * 2);
    for (const b of L) R[b] = [v, v];
  };
  same(5, 8);
  same(6, 9);
  same(11, 14);
  same(12, 15);
  const foot = [0, 1].map(a => (R[13][a] + R[16][a]) / 2);
  R[13] = R[16] = foot;
  const turn = {},
    len = {};
  for (const b in SEG) {
    const [i, j] = SEG[b],
      a = A[j].clone().sub(A[i]),
      c = B[j].clone().sub(B[i]);
    len[b] = [a.length(), c.length() / a.length(), a.clone().normalize()];
    turn[b] = new THREE.Quaternion().setFromUnitVectors(len[b][2], c.normalize());
  }
  const Y = [0, 1, 2, 3, 4],
    axis = V(),
    at = (b, p, out) => {
      if (b < 5 || b === 17) {
        // the trunk: every height has a height of its own on the other figure
        let i = 0;
        while (i < 3 && p.y > A[Y[i + 1]].y) i++;
        const a = A[i],
          c = A[i + 1],
          t = (p.y - a.y) / (c.y - a.y),
          u = cl(t),
          r = (x, j) => R[Math.min(3, x)][j],
          sx = r(i, 0) + (r(i + 1, 0) - r(i, 0)) * u,
          sz = r(i, 1) + (r(i + 1, 1) - r(i, 1)) * u,
          // below the hips and above the neck it goes on as far as it was long
          y = B[i].y + (B[i + 1].y - B[i].y) * t;
        return out.set(p.x * sx, y, (p.z - (a.z + (c.z - a.z) * u)) * sz + B[i].z + (B[i + 1].z - B[i].z) * u);
      }
      if (b === 13 || b === 16) {
        const d = p.clone().sub(A[b]),
          w = b === 13 ? 1 : -1,
          yaw = 0.17 * w,
          h = B[b].y / Math.max(0.01, A[b].y - from.lo[1]);
        const x = d.x * foot[0],
          z = d.z * foot[1];
        return out.set(
          B[b].x + x * Math.cos(yaw) + z * Math.sin(yaw),
          B[b].y + d.y * h,
          B[b].z + z * Math.cos(yaw) - x * Math.sin(yaw)
        );
      }
      const e = b === 7 ? 6 : b === 10 ? 9 : b,
        s = SEG[e];
      if (!s) return out.copy(p);
      const d = p.clone().sub(A[s[0]]),
        l = d.dot(len[e][2]);
      axis.copy(len[e][2]).multiplyScalar(l);
      d.sub(axis).multiplyScalar(R[e][0]);
      return out.copy(axis.multiplyScalar(len[e][1])).add(d).applyQuaternion(turn[e]).add(B[s[0]]);
    };
  const out = new Float32Array(P.length);
  for (let i = 0; i < n; i++) {
    p.fromArray(P, i * 3);
    sum.set(0, 0, 0);
    let w = 0;
    bones(i, (b, x) => {
      if (x <= 0) return;
      sum.addScaledVector(at(b, p, o), x);
      w += x;
    });
    if (w) sum.divideScalar(w).toArray(out, i * 3);
    else p.toArray(out, i * 3);
  }
  return out;
}
// the directions of the corners, after they have moved; corners at the same place keep one direction
export function turnCorners(g, was, had) {
  const N = g.attributes.normal,
    old = new Map(),
    P = was;
  g.computeVertexNormals();
  const M = g.attributes.normal.array;
  for (let i = 0; i < P.length / 3; i++) {
    const key = `${had ? [0, 1, 2].map(a => Math.round(had[i * 3 + a] * 6)).join() + ';' : ''}${Math.round(P[i * 3] * 4e3)},${Math.round(P[i * 3 + 1] * 4e3)},${Math.round(P[i * 3 + 2] * 4e3)}`,
      o = old.get(key);
    o ? o.push(i) : old.set(key, [i]);
  }
  for (const L of old.values())
    if (L.length > 1) {
      const v = V();
      for (const i of L) v.add(V(M[i * 3], M[i * 3 + 1], M[i * 3 + 2]));
      v.normalize();
      for (const i of L) v.toArray(M, i * 3);
    }
  return N;
}
// one of the textured kids without the head and the hands, in the shape of the camp kid
export function dress(G, K, { ease, neck = 99, arm = 99, sleeves = false, old } = {}) {
  const g = G.geo.clone(),
    P = g.attributes.position.array,
    I = g.attributes.bi.array,
    W = g.attributes.bw.array,
    bones = (i, f) => {
      for (let a = 0; a < 3; a++) f(I[i * 4 + a], W[i * 4 + a] / 255);
    },
    of = (i, ...L) => {
      let w = 0;
      bones(i, (b, x) => L.includes(b) && (w += x));
      return w;
    },
    gone = i =>
      of(i, 4) > 0.5 ||
      of(i, 7, 10) > 0.6 ||
      (Math.abs(P[i * 3]) > arm && of(i, 5, 6, 7, 8, 9, 10) > 0.5) ||
      (P[i * 3 + 1] > neck && of(i, 3, 4) > 0.5) ||
      (old && P[i * 3 + 1] > old[1] && Math.hypot(P[i * 3], P[i * 3 + 2]) < old[0]),
    idx = [],
    J = g.index.array;
  for (let t = 0; t < J.length; t += 3)
    if (!(gone(J[t]) && gone(J[t + 1]) && gone(J[t + 2]))) idx.push(J[t], J[t + 1], J[t + 2]);
  const k = (K.hi[1] - K.lo[1]) / 1.7212;
  g.setIndex(new THREE.BufferAttribute(new Uint16Array(idx), 1));
  const was = P.slice(),
    now = fitClothes(was, G, K, bones, { ease, k });
  g.attributes.position = new THREE.BufferAttribute(now, 3);
  if (sleeves) sleeved(g, K, k);
  turnCorners(g, was);
  return g;
}
// Sleeves that were baked on to the coat pull it up like a sail. Each corner gets its bones again, from where it is now: in the sleeve, or not; and what joined the two is cut
function sleeved(g, K, k) {
  const P = g.attributes.position.array,
    n = P.length / 3,
    I = (g.attributes.bi = g.attributes.bi.clone()).array,
    W = (g.attributes.bw = g.attributes.bw.clone()).array,
    J = K.joints.map(a => V(...a)),
    sm = (a, b, t) => ((t = cl((t - a) / (b - a))), t * t * (3 - 2 * t)),
    far = new Float32Array(n).fill(-1),
    p = V(),
    q = V();
  for (let i = 0; i < n; i++) {
    p.fromArray(P, i * 3);
    const o = p.x > 0 ? 5 : 8,
      [a, b, c] = [J[o], J[o + 1], J[o + 2]],
      u1 = b.clone().sub(a),
      u2 = c.clone().sub(b),
      l1 = u1.length(),
      l2 = u2.length();
    u1.divideScalar(l1);
    u2.divideScalar(l2);
    const d1 = q.copy(p).sub(a).dot(u1),
      r1 = q.addScaledVector(u1, -cl(d1, 0, l1)).length(),
      d2 = q.copy(p).sub(b).dot(u2),
      r2 = q.addScaledVector(u2, -cl(d2, 0, l2 * 1.3)).length(),
      low = I[i * 4] > 10 && I[i * 4] < 17 && W[i * 4] > 128,
      wide = mix(0.108, 0.088, cl(d1 / l1)) * k;
    if (!low && d1 > -0.06 * k && Math.min(r1, r2) < wide && Math.abs(p.x) > Math.abs(a.x) * 0.72) {
      far[i] = Math.max(0, d1);
      const ue = u1.clone().add(u2).normalize(),
        bend = sm(-0.05 * k, 0.05 * k, q.copy(p).sub(b).dot(ue)),
        on = sm(-0.05 * k, 0.07 * k, d1);
      I.set([o, 2, o + 1, 0], i * 4);
      const e = Math.round(255 * bend),
        t = Math.round((255 - e) * (1 - on));
      W.set([255 - e - t, t, e, 0], i * 4);
    } else {
      // not the sleeve: whatever followed an arm follows the chest
      let arm = 0;
      for (let a = 0; a < 3; a++)
        if (I[i * 4 + a] > 4 && I[i * 4 + a] < 11) {
          I[i * 4 + a] = p.y > (J[2].y + J[1].y) / 2 ? 2 : p.y > (J[1].y + J[0].y) / 2 ? 1 : 0;
          arm++;
        }
    }
  }
  const X = g.index.array,
    keep = [];
  for (let t = 0; t < X.length; t += 3) {
    const v = [X[t], X[t + 1], X[t + 2]],
      f = v.map(i => far[i]);
    if (f.some(x => x < 0) && Math.max(...f) > 0.1 * k) continue;
    keep.push(...v);
  }
  g.setIndex(new THREE.BufferAttribute(new Uint16Array(keep), 1));
}

// two shapes with the same kinds of numbers become one; the first may have some the second does not know
export const joinShapes = (a, b) => {
  const g = new THREE.BufferGeometry(),
    n = a.attributes.position.count;
  for (const k of ['position', 'normal', 'color', 'fx', 'lc', 'sk', 'ma', 'mb']) {
    const A = a.attributes[k],
      B = b.attributes[k],
      m = b.attributes.position.count * A.itemSize,
      o = new A.array.constructor(A.array.length + m);
    o.set(A.array);
    if (B) {
      const half = B.array instanceof Uint16Array && o instanceof Float32Array;
      for (let i = 0; i < m; i++) o[A.array.length + i] = half ? THREE.DataUtils.fromHalfFloat(B.array[i]) : B.array[i];
    }
    g.setAttribute(k, new THREE.BufferAttribute(o, A.itemSize, A.normalized));
  }
  const m = n + b.attributes.position.count,
    I = new (m > 65535 ? Uint32Array : Uint16Array)(a.index.count + b.index.count);
  I.set(a.index.array);
  b.index.array.forEach((v, i) => (I[a.index.count + i] = v + n));
  g.setIndex(new THREE.BufferAttribute(I, 1));
  g.boundingSphere = a.boundingSphere.clone();
  return g;
};
// sk: two bones, how much of the first, and how loose it hangs. lag: where loose cloth swings to.
// ma: where a corner goes in a blink (head) or a fist (hands); mb: in a smile. mood: blink, smile, left fist, right fist
export const SKIN = {
  dec: 'attribute vec4 sk;attribute vec3 ma,mb;uniform mat4 bm[20];uniform vec4 lag,mood;uniform vec3 eye;',
  pose: `vec3 pose(vec3 p){float k=sk.z/255.,w=sk.w/255.;int a=int(sk.x+.5),c=int(sk.y+.5);p+=ma*(a==4?mood.x:a==7?mood.z:a==10?mood.w:0.)+mb*mood.y;
  vec4 q=vec4(p,1.);vec3 r=(bm[a]*q).xyz*k+(bm[c]*q).xyz*(1.-k);
  if(w>0.)r+=w*(lag.xyz+vec3(sin(time*2.3+p.y*7.+p.x*5.),0.,cos(time*1.9+p.y*6.+p.x*8.))*lag.w);return r;}`,
  skin: `if(mt>1.005&&mt<1.015){vec3 fa=pow(abs(normalize(cross(gx,gy)+1e-9)),vec3(3.));fa/=fa.x+fa.y+fa.z+1e-5;vec4 k1=tri(vL.xyz*1.1,fa),k2=tri(vL.xyz*5.3+.3,fa);
  float w=(1.-smoothstep(2.5,6.,dist)),q=fa.x>.5?vL.z:vL.x;b*=.84+.14*k1.g+.16*k2.g;b*=1.+w*.07*sin(q*900.)*sin(vL.y*900.);rough=.96;thin=.22;}else if(mt>1.003&&mt<1.005){vec3 h=vL.xyz-vec3(0.,1.52,-.02);float a=atan(h.x,h.z+.0001),l=length(h);
  float s1=texture2D(surf,vec2(a*1.9+l*2.,vL.y*.5)).g,s2=texture2D(surf,vec2(a*7.+l*3.,vL.y*.9+.3)).r,w=1.-smoothstep(3.,8.,dist);b*=1.+w*((s1-.5)*.75+(s2-.5)*.55);rough=.97;thin=.3;}
  else if(mt>1.001&&mt<1.003){rough=.93;thin=.55;}else if(mt<1.005)rough=.74;`
};
// the visitors stand on a skeleton four fifths of this one, where their chairs, brooms and horses expect them
export const SMALL = 0.8;
export const SIZE = small ? 'low' : 'mid';
// everybody has colours of their own
export const LOOK = {
  bucket: {
    hat: 1,
    skin: '#f0b68e',
    hair: '#7a3b22',
    eye: '#4f7d9c',
    cap: '#d8402f',
    band: '#f2e4c4',
    tunic: '#2f6fb8',
    hood: '#d8402f',
    cape: '#8a5c40',
    trousers: '#4b4a58'
  },
  pumpkin: {
    skin: '#c98a5c',
    hair: '#2c1c16',
    eye: '#6a4a24',
    cap: '#e8802a',
    band: '#4f7a34',
    tunic: '#5d4a78',
    hood: '#e8802a',
    cape: '#3c2c48',
    trousers: '#33303c'
  },
  moth: {
    hat: 1,
    skin: '#f4c6a4',
    hair: '#c9b48c',
    eye: '#7c8a5a',
    cap: '#b9a48c',
    band: '#7a6a5c',
    tunic: '#a89880',
    hood: '#6c5c74',
    cape: '#d8ccb0',
    trousers: '#5c5148'
  },
  bunny: {
    skin: '#8a5636',
    hair: '#1f1512',
    eye: '#4a2f1c',
    cap: '#f0a3b4',
    band: '#fff0e4',
    tunic: '#f2dfd0',
    hood: '#e27f98',
    cape: '#c97a8c',
    trousers: '#8a6a78'
  },
  frog: {
    skin: '#f0b890',
    hair: '#b8622c',
    eye: '#4c8a4a',
    cap: '#5fa03c',
    band: '#d8c84a',
    tunic: '#3f8a4a',
    hood: '#d8c84a',
    cape: '#2f5f3c',
    trousers: '#6a5a3c'
  },
  radish: {
    skin: '#e8a87c',
    hair: '#5a2c38',
    eye: '#5a7a4a',
    cap: '#d0386a',
    band: '#f4e6e0',
    tunic: '#a82c58',
    hood: '#4f8a3c',
    cape: '#6a2444',
    trousers: '#4c5c38'
  },
  tuft: {
    skin: '#6f4329',
    hair: '#e0d4c0',
    eye: '#3c2a1c',
    cap: '#3f9aa4',
    band: '#f0b83a',
    tunic: '#f0b83a',
    hood: '#3f9aa4',
    cape: '#b87828',
    trousers: '#35566a'
  },
  box: {
    skin: '#f2c09a',
    hair: '#3a2a20',
    eye: '#587a94',
    cap: '#b98c58',
    band: '#8a5c38',
    tunic: '#c9a06a',
    hood: '#4f6f8a',
    cape: '#8a6440',
    trousers: '#3f5468'
  },
  diver: {
    skin: '#d89a6c',
    hair: '#4a3020',
    eye: '#3c8a94',
    cap: '#c8823c',
    band: '#2c5f78',
    tunic: '#2c6f88',
    hood: '#c8823c',
    cape: '#234c60',
    trousers: '#274456'
  },
  crow: {
    skin: '#f0c4a8',
    hair: '#15141a',
    eye: '#6a6a7c',
    cap: '#2c2a38',
    band: '#6a3c8a',
    tunic: '#3a3648',
    hood: '#6a3c8a',
    cape: '#1f1d28',
    trousers: '#2a2832'
  }
};
