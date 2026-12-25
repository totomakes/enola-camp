// Every Enola object, sculpted from simple shapes. Units: 1 map cell = 3 world units.
import * as THREE from 'three';
import { iceCreamVan } from './van.js';
import { PLANTS } from './plants.js';
import { PROPS } from './props.js';
import { BUILDINGS } from './buildings.js';
import { FLORA } from './flora.js';
import { MT, CARD, chamfer, own } from './look.js';
export const S = 3;
export function rng(seed) { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

const M4 = new THREE.Matrix4(), Q = new THREE.Quaternion(), EU = new THREE.Euler(), V = (x, y, z) => new THREE.Vector3(x, y, z);
// what a colour is most likely made of, unless the sculptor says so (b.mt)
const HS = {}; const guess = (k, sway, glow) => { if (glow > 0) return MT.PLAIN; k.getHSL(HS, THREE.SRGBColorSpace); const h = HS.h * 360, s = HS.s, l = HS.l; if (h > 56 && h < 175 && s > .12) return MT.LEAF; if (s < .16 && l > .4) return MT.STONE; if (s < .16) return MT.METAL; if (h > 6 && h < 48 && s < .56 && l < .75) return MT.WOOD; return sway > .2 ? MT.LEAF : MT.PAINT; };
const OLIVE = new THREE.Color('#77804f'), GREY = new THREE.Color();
export class Build {
  constructor(seed = 1) { this.p = []; this.c = []; this.f = []; this.l = []; this.n = []; this.col = []; this.w = 1; this.iw = []; this.R = rng(seed); }
  // geometry, colour, position, rotation, scale; sway = moves in the wind, glow = lights up when the camp wakes
  add(g, color, p = [0, 0, 0], r = [0, 0, 0], s = [1, 1, 1], sway = 0, glow = 0, vary = .1) {
    g = g.index ? g.toNonIndexed() : g;
    const k = new THREE.Color(color), t = new THREE.Color(), mt = this.mt ?? guess(k, sway, glow), pv = (this.R() - .5) * vary * 1.4, o = (g.attributes.own || g.attributes.position).array, L = new Float32Array(o), lo = [9e9, 9e9, 9e9], hi = [-9e9, -9e9, -9e9];
    if (mt === MT.LEAF) this.tone(k);
    for (let i = 0; i < L.length; i++) { const q = i % 3; L[i] *= s[q]; if (L[i] < lo[q]) lo[q] = L[i]; if (L[i] > hi[q]) hi[q] = L[i]; }
    const d = hi.map((v, i) => v - lo[i]), ax = d[1] >= d[0] && d[1] >= d[2] ? 1 : d[0] >= d[2] ? 0 : 2, e = this.seam || [(p[0] * 3.17 + p[2] * 5.3 + this.p.length * .0137) % 9, (p[1] * 2.1 + p[0] * 7.7 + this.p.length * .0071) % 9, (p[2] * 4.4 + this.p.length * .0093) % 9];
    M4.compose(V(...p), Q.setFromEuler(EU.set(...r)), V(...s)); g.applyMatrix4(M4); if (this.m) g.applyMatrix4(this.m);
    const a = g.attributes.position.array;
    for (let i = 0; i < a.length; i += 9) {
      t.copy(k).multiplyScalar(1 - vary * .3 + this.R() * vary * .6 + pv); if (this.shade) t.multiplyScalar(this.shade((a[i + 1] + a[i + 4] + a[i + 7]) / 3));
      for (let j = 0; j < 9; j += 3) { const q = i + j; this.p.push(a[q], a[q + 1], a[q + 2]); this.c.push(t.r, t.g, t.b); this.f.push(sway, glow); this.iw.push(this.w); this.n.push(0, 0, 0); this.l.push(L[q + (ax + 2) % 3] + e[0], L[q + ax] + e[1], L[q + (ax + 1) % 3] + e[2], mt); }
    }
    return this;
  }
  // greens are pulled towards sage and olive, the way real leaves look on a grey evening
  tone(k) { const l = k.r * .3 + k.g * .59 + k.b * .11, m = OLIVE.r * .3 + OLIVE.g * .59 + OLIVE.b * .11; GREY.copy(OLIVE).multiplyScalar(l / m); return k.lerp(GREY, .38); }
  // a leaf painting on a bent strip. rows = [[left point, right point], ...] from stem to tip; n = the way it faces the light
  card(tile, rows, col, n = null, o = {}) {
    const k = new THREE.Color(col), sway = o.sway ?? .25, vary = o.vary ?? .12, N = rows.length - 1, M = rows[0].length - 1; if (!o.pure) this.tone(k); k.multiplyScalar(1 - vary + this.R() * vary * 2);
    const put = (i, s) => { const q = V(...rows[i][s]); if (this.m) q.applyMatrix4(this.m); const h = this.shade ? this.shade(q.y) : 1; this.p.push(q.x, q.y, q.z); this.c.push(k.r * h, k.g * h, k.b * h); this.f.push(sway, o.glow || 0); this.iw.push(0); this.l.push(s / M, o.v0 !== undefined ? o.v0 + (o.v1 - o.v0) * i / N : i / N, n ? 1 : 0, CARD + tile); if (n) { const m = V(...(typeof n === 'function' ? n(rows[i][s]) : n)); if (this.m) m.transformDirection(this.m); m.normalize(); this.n.push(m.x, m.y, m.z); } else this.n.push(0, 0, 0); };
    for (let i = 0; i < N; i++) for (let j = 0; j < M; j++) for (const [a, s] of [[0, 0], [0, 1], [1, 1], [0, 0], [1, 1], [1, 0]]) put(i + a, j + s);
    return this;
  }
  // the same, from a middle line of points, the side it spreads to, and a width
  strip(tile, pts, side, w, col, n, o) { const s = V(...side).normalize(); return this.card(tile, pts.map((p, i) => { const h = (typeof w === 'function' ? w(i / (pts.length - 1)) : w) / 2; return [[p[0] - s.x * h, p[1] - s.y * h, p[2] - s.z * h], [p[0] + s.x * h, p[1] + s.y * h, p[2] + s.z * h]]; }), col, n, o); }
  box(w, h, d, col, x = 0, y = 0, z = 0, r = [0, 0, 0], o = {}) { return this.add(this.far ? new THREE.BoxGeometry(w, h, d) : chamfer(w, h, d), col, [x, y, z], r, [1, 1, 1], o.sway, o.glow, o.vary); }
  cyl(rt, rb, h, col, x = 0, y = 0, z = 0, r = [0, 0, 0], o = {}) { return this.add(new THREE.CylinderGeometry(rt, rb, h, Math.max(this.far ? 6 : 9, o.seg || 7) , 1), col, [x, y, z], r, [1, 1, 1], o.sway, o.glow, o.vary); }
  blob(rad, col, x, y, z, s = [1, 1, 1], o = {}) {
    const g = new THREE.IcosahedronGeometry(rad, o.d ?? 1), a = g.attributes.position, m = new Map();
    for (let i = 0; i < a.count; i++) { const k = [a.getX(i), a.getY(i), a.getZ(i)].map(v => v.toFixed(3)).join(); if (!m.has(k)) m.set(k, 1 + (this.R() - .5) * (o.rough ?? .35)); const q = m.get(k); a.setXYZ(i, a.getX(i) * q, a.getY(i) * q, a.getZ(i) * q); }
    return this.add(g, col, [x, y, z], [0, this.R() * 6, 0], s, o.sway, o.glow, o.vary ?? .14);
  }
  beam(a, b, r, col, o = {}) {
    a = V(...a); b = V(...b); const d = b.clone().sub(a), L = d.length();
    const g = o.flat ? new THREE.BoxGeometry(r * 2, L, r) : new THREE.CylinderGeometry(o.r2 ?? r, r, L, r < .03 ? 4 : Math.max(o.seg || 5, this.far ? 5 : r > .12 ? 9 : 6), 1); own(g);
    g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), d.normalize()));
    return this.add(g, col, a.add(b).multiplyScalar(.5).toArray(), [0, 0, 0], [1, 1, 1], o.sway, o.glow, o.vary);
  }
  // colliders in local space: posts and boxes
  post(r, h, x = 0, z = 0) { this.col.push({ t: 0, x, z, r, y0: -2, y1: h }); return this; }
  solid(w, h, d, x = 0, y0 = -1, z = 0) { this.col.push({ t: 1, x, z, w: w / 2, d: d / 2, y0, y1: h }); return this; }
  finish() {
    const pos = new Float32Array(this.p), g = new THREE.BufferGeometry(), N = pos.length / 3, nr = new Float32Array(pos.length), fn = new Float32Array(N), sm = new Map(), keys = new Array(N);
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.BufferAttribute(new Float32Array(this.c), 3)); g.setAttribute('fx', new THREE.BufferAttribute(new Float32Array(this.f), 2)); g.setAttribute('lc', new THREE.BufferAttribute(new Float32Array(this.l), 4));
    // round where the bend is gentle, crisp where it is sharp; big faces weigh more, so knocked-off edges look rounded
    for (let i = 0; i < N; i += 3) { const a = i * 3, ux = pos[a + 3] - pos[a], uy = pos[a + 4] - pos[a + 1], uz = pos[a + 5] - pos[a + 2], vx = pos[a + 6] - pos[a], vy = pos[a + 7] - pos[a + 1], vz = pos[a + 8] - pos[a + 2], n = [uy * vz - uz * vy, uz * vx - ux * vz, ux * vy - uy * vx], l = Math.hypot(...n) || 1e-9; for (let j = 0; j < 3; j++) { const q = (i + j) * 3; nr[q] = n[0]; nr[q + 1] = n[1]; nr[q + 2] = n[2]; fn[i + j] = l; if (!this.n[q] && !this.n[q + 1] && !this.n[q + 2]) { const k = keys[i + j] = Math.round(pos[q] * 400) + '_' + Math.round(pos[q + 1] * 400) + '_' + Math.round(pos[q + 2] * 400), L = sm.get(k); if (L) L.push(i + j); else sm.set(k, [i + j]); } } }
    const out = new Float32Array(pos.length);
    for (let i = 0; i < N; i++) { const q = i * 3; let x = nr[q], y = nr[q + 1], z = nr[q + 2]; if (this.n[q] || this.n[q + 1] || this.n[q + 2]) { x = this.n[q]; y = this.n[q + 1]; z = this.n[q + 2]; } else if (keys[i]) for (const j of sm.get(keys[i])) { if (j === i) continue; const w = j * 3; if (nr[w] * nr[q] + nr[w + 1] * nr[q + 1] + nr[w + 2] * nr[q + 2] > .44 * fn[i] * fn[j]) { x += nr[w]; y += nr[w + 1]; z += nr[w + 2]; } } const l = Math.hypot(x, y, z) || 1; out[q] = x / l; out[q + 1] = y / l; out[q + 2] = z / l; }
    g.setAttribute('normal', new THREE.BufferAttribute(out, 3));
    return { geo: g, col: this.col };
  }
}

export const KIND = { ...PLANTS, ...FLORA, ...PROPS, ...BUILDINGS, 'icecream-van': iceCreamVan };
// kinds that float or stand on the water line; everything else stands on the ground
export const ON_WATER = /^(lily|hyacinth|walk|river-dock|jetty|rope|rowboat|log-float|stilt|fort-croc)/;
export const LONG = /^(walk|jetty|river|rope|stilt|old-|garden|balcony|wall|arch|steps|block|slab|pipe|antenna|photo|icecream|car|boat|rowboat|blaze|stash|tent|lean|tarp|laundry|bunting|paper|lantern|chime|basket|sign|fence|plank|crate|barrel|drums|cart|herb|caps|fort|tele|pillar)/;
