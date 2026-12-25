// Every Enola object, sculpted from simple shapes. Units: 1 map cell = 3 world units.
import * as THREE from 'three';
import { iceCreamVan } from './van.js';
import { PLANTS } from './plants.js';
import { PROPS } from './props.js';
import { BUILDINGS } from './buildings.js';
export const S = 3;
export function rng(seed) { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

const M4 = new THREE.Matrix4(), Q = new THREE.Quaternion(), EU = new THREE.Euler(), V = (x, y, z) => new THREE.Vector3(x, y, z);
export class Build {
  constructor(seed = 1) { this.p = []; this.c = []; this.f = []; this.col = []; this.w = 1; this.iw = []; this.R = rng(seed); }
  // geometry, colour, position, rotation, scale; sway = moves in the wind, glow = lights up when the camp wakes
  add(g, color, p = [0, 0, 0], r = [0, 0, 0], s = [1, 1, 1], sway = 0, glow = 0, vary = .1) {
    g = g.index ? g.toNonIndexed() : g;
    M4.compose(V(...p), Q.setFromEuler(EU.set(...r)), V(...s)); g.applyMatrix4(M4); if (this.m) g.applyMatrix4(this.m);
    const a = g.attributes.position.array, k = new THREE.Color(color), t = new THREE.Color();
    for (let i = 0; i < a.length; i += 9) {
      t.copy(k).multiplyScalar(1 - vary + this.R() * vary * 2); if (this.shade) t.multiplyScalar(this.shade((a[i + 1] + a[i + 4] + a[i + 7]) / 3));
      for (let j = 0; j < 9; j += 3) { this.p.push(a[i + j], a[i + j + 1], a[i + j + 2]); this.c.push(t.r, t.g, t.b); this.f.push(sway, glow); this.iw.push(this.w); }
    }
    return this;
  }
  box(w, h, d, col, x = 0, y = 0, z = 0, r = [0, 0, 0], o = {}) { return this.add(new THREE.BoxGeometry(w, h, d), col, [x, y, z], r, [1, 1, 1], o.sway, o.glow, o.vary); }
  cyl(rt, rb, h, col, x = 0, y = 0, z = 0, r = [0, 0, 0], o = {}) { return this.add(new THREE.CylinderGeometry(rt, rb, h, o.seg || 7, 1), col, [x, y, z], r, [1, 1, 1], o.sway, o.glow, o.vary); }
  blob(rad, col, x, y, z, s = [1, 1, 1], o = {}) {
    const g = new THREE.IcosahedronGeometry(rad, o.d ?? 1), a = g.attributes.position, m = new Map();
    for (let i = 0; i < a.count; i++) { const k = [a.getX(i), a.getY(i), a.getZ(i)].map(v => v.toFixed(3)).join(); if (!m.has(k)) m.set(k, 1 + (this.R() - .5) * (o.rough ?? .35)); const q = m.get(k); a.setXYZ(i, a.getX(i) * q, a.getY(i) * q, a.getZ(i) * q); }
    return this.add(g, col, [x, y, z], [0, this.R() * 6, 0], s, o.sway, o.glow, o.vary ?? .14);
  }
  beam(a, b, r, col, o = {}) {
    a = V(...a); b = V(...b); const d = b.clone().sub(a), L = d.length();
    const g = o.flat ? new THREE.BoxGeometry(r * 2, L, r) : new THREE.CylinderGeometry(o.r2 ?? r, r, L, o.seg || 5, 1);
    g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), d.normalize()));
    return this.add(g, col, a.add(b).multiplyScalar(.5).toArray(), [0, 0, 0], [1, 1, 1], o.sway, o.glow, o.vary);
  }
  // colliders in local space: posts and boxes
  post(r, h, x = 0, z = 0) { this.col.push({ t: 0, x, z, r, y0: -2, y1: h }); return this; }
  solid(w, h, d, x = 0, y0 = -1, z = 0) { this.col.push({ t: 1, x, z, w: w / 2, d: d / 2, y0, y1: h }); return this; }
  finish(ink = .05) {
    const pos = new Float32Array(this.p), g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.BufferAttribute(new Float32Array(this.c), 3)); g.setAttribute('fx', new THREE.BufferAttribute(new Float32Array(this.f), 2));
    g.computeVertexNormals();
    const n = g.attributes.normal.array, sm = new Map(), key = i => Math.round(pos[i] * 200) + '_' + Math.round(pos[i + 1] * 200) + '_' + Math.round(pos[i + 2] * 200);
    for (let i = 0; i < pos.length; i += 3) { const k = key(i), v = sm.get(k) || [0, 0, 0]; v[0] += n[i]; v[1] += n[i + 1]; v[2] += n[i + 2]; sm.set(k, v); }
    const op = new Float32Array(pos.length);
    for (let i = 0; i < pos.length; i += 3) { const v = sm.get(key(i)), l = Math.hypot(...v) || 1; for (let j = 0; j < 3; j++) op[i + j] = pos[i + j] + v[j] / l * ink * this.iw[i / 3]; }
    const o = new THREE.BufferGeometry(); o.setAttribute('position', new THREE.BufferAttribute(op, 3)); o.setAttribute('fx', g.attributes.fx);
    return { geo: g, ink: o, col: this.col };
  }
}

export const KIND = { ...PLANTS, ...PROPS, ...BUILDINGS, 'icecream-van': iceCreamVan };
// kinds that float or stand on the water line; everything else stands on the ground
export const ON_WATER = /^(lily|hyacinth|walk|river-dock|jetty|rope|rowboat|log-float|stilt|fort-croc)/;
export const LONG = /^(walk|jetty|river|rope|stilt|old-|garden|balcony|wall|arch|steps|block|slab|pipe|antenna|photo|icecream|car|boat|rowboat|blaze|stash|tent|lean|tarp|laundry|bunting|paper|lantern|chime|basket|sign|fence|plank|crate|barrel|drums|cart|herb|caps|fort|tele|pillar)/;
