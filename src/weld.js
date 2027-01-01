// A finished shape comes as loose triangles: every corner stands there once for each triangle that uses it, in full-size numbers.
// Here corners that are the same become one, and directions, colours and the rest go into smaller numbers. The picture stays the same, the memory drops to about a quarter
import * as THREE from 'three';

// a list of ready-made half numbers, which three would otherwise convert once more
const halves = (bits, n) => new THREE.BufferAttribute(new Float16Array(bits.buffer), n);
const half = THREE.DataUtils.toHalfFloat,
  NAMES = ['position', 'normal', 'color', 'fx', 'lc'],
  SIZE = { position: 3, normal: 3, color: 3, fx: 2, lc: 4 },
  // words in a corner: place 3, direction 1, colour 2, sway and glow 1, place on the thing 2, or 4 where half numbers are too coarse
  LEAN = 9,
  WIDE = 11;

const fits = g =>
  !g.index &&
  !g.groups.length &&
  Object.keys(g.attributes).length === NAMES.length &&
  NAMES.every(n => {
    const a = g.attributes[n];
    return (
      a &&
      a.array instanceof Float32Array &&
      a.itemSize === SIZE[n] &&
      a.version === 0 &&
      a.usage === THREE.StaticDrawUsage &&
      !a.isInstancedBufferAttribute &&
      !a.isInterleavedBufferAttribute
    );
  });

// stops for breath now and then. Gives back how many bytes it saved
// read: somebody still looks at the places afterwards, so our copy stays until the area lets go of it
export function* weld(g, read) {
  if (typeof Float16Array === 'undefined' || !fits(g)) return 0;
  const [P, N, C, F, L] = NAMES.map(n => g.attributes[n].array),
    n = P.length / 3;
  if (n < 300) return 0;
  // half numbers hold to a millimetre or so up to 24, and the big ones that stand for a whole number exactly
  let wide = false;
  for (let i = 0; i < L.length && !wide; i++) {
    const v = L[i];
    wide = !(v > -24 && v < 24) && !(Math.abs(THREE.DataUtils.fromHalfFloat(half(v)) - v) < 0.005);
  }
  const ROW = wide ? WIDE : LEAN;
  yield;
  let cap = 1024;
  while (cap < n * 1.5) cap *= 2;
  const buf = new ArrayBuffer(n * ROW * 4),
    U = new Uint32Array(buf),
    Fl = new Float32Array(buf),
    B = new Int8Array(buf),
    H = new Uint16Array(buf),
    slot = new Int32Array(cap).fill(-1),
    I = new Uint32Array(n),
    mask = cap - 1;
  let m = 0;
  for (let i = 0; i < n; i++) {
    if (i % 12000 === 11999) yield;
    const o = m * ROW,
      h = o * 2;
    // a direction without a length would turn the whole picture white: such a corner looks up
    const len = Math.hypot(N[i * 3], N[i * 3 + 1], N[i * 3 + 2]),
      ok = len > 1e-6 && len < 1e6;
    for (let j = 0; j < 3; j++) {
      Fl[o + j] = P[i * 3 + j] + 0;
      B[(o + 3) * 4 + j] = ok ? Math.round((N[i * 3 + j] / len) * 127) : j === 1 ? 127 : 0;
      H[h + 8 + j] = half(C[i * 3 + j]);
    }
    H[h + 12] = half(F[i * 2]);
    H[h + 13] = half(F[i * 2 + 1]);
    for (let j = 0; j < 4; j++)
      if (wide) Fl[o + 7 + j] = L[i * 4 + j] + 0;
      else H[h + 14 + j] = half(L[i * 4 + j]);
    let k = 2166136261;
    for (let j = 0; j < ROW; j++) k = Math.imul(k ^ U[o + j], 16777619) ^ (k >>> 15);
    k = (k ^ (k >>> 13)) & mask;
    for (;;) {
      const s = slot[k];
      if (s < 0) {
        slot[k] = m;
        I[i] = m++;
        break;
      }
      const q = s * ROW;
      let j = 0;
      while (j < ROW && U[q + j] === U[o + j]) j++;
      if (j === ROW) {
        I[i] = s;
        break;
      }
      k = (k + 1) & mask;
    }
  }
  yield;
  if (!g.boundingSphere) g.computeBoundingSphere();
  const was = NAMES.reduce((a, k) => a + g.attributes[k].array.byteLength, 0),
    V = {
      position: new Float32Array(m * 3),
      normal: new Int8Array(m * 4),
      color: new Uint16Array(m * 4),
      fx: new Uint16Array(m * 2),
      lc: new (wide ? Float32Array : Uint16Array)(m * 4)
    };
  for (let i = 0; i < m; i++) {
    const o = i * ROW,
      h = o * 2;
    for (let j = 0; j < 3; j++) V.position[i * 3 + j] = Fl[o + j];
    for (let j = 0; j < 4; j++) {
      V.normal[i * 4 + j] = B[(o + 3) * 4 + j];
      V.color[i * 4 + j] = H[h + 8 + j];
      V.lc[i * 4 + j] = wide ? Fl[o + 7 + j] : H[h + 14 + j];
    }
    V.fx[i * 2] = H[h + 12];
    V.fx[i * 2 + 1] = H[h + 13];
  }
  g.setAttribute('position', new THREE.BufferAttribute(V.position, 3));
  g.setAttribute('normal', new THREE.BufferAttribute(V.normal, 4, true));
  g.setAttribute('color', halves(V.color, 4));
  g.setAttribute('fx', halves(V.fx, 2));
  g.setAttribute('lc', wide ? new THREE.BufferAttribute(V.lc, 4) : halves(V.lc, 4));
  g.setIndex(new THREE.BufferAttribute(m < 65536 ? new Uint16Array(I) : I, 1));
  const all = [...Object.values(g.attributes), g.index],
    now = all.reduce((a, q) => a + q.array.byteLength, 0);
  // once the graphics chip has its copy, ours can go
  for (const a of all)
    if (!read || (a !== g.attributes.position && a !== g.attributes.fx && a !== g.index))
      a.onUpload(function () {
        this.array = new this.array.constructor(0);
      });
  return was - now;
}
// all at once, for shapes that are small or made behind a curtain
export const weldNow = (g, read) => {
  const job = weld(g, read);
  let r;
  while (!(r = job.next()).done);
  return r.value;
};
// every shape under root, with pictures drawn in between
export async function weldAll(root, rest, budget = 6) {
  const seen = new Set();
  root.traverse(m => m.geometry && seen.add(m.geometry));
  let t = performance.now(),
    saved = 0;
  for (const g of seen) {
    const job = weld(g);
    let r;
    while (!(r = job.next()).done)
      if (performance.now() - t > budget) {
        await rest();
        t = performance.now();
      }
    saved += r.value;
  }
  return saved;
}
