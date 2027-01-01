// What the tents, the cave and the people of Jesterday have in common: a place to stand, and things that lie snugly on a round surface - patches, paint, buttons, stitches.
import * as THREE from 'three';
import { Build } from './models.js';
import { clothing } from './kit.js';
import { later, atOnce } from './sculpt.js';
const V = (x, y, z) => new THREE.Vector3(x, y, z),
  TAU = Math.PI * 2,
  UP = V(0, 1, 0);
export const ease = (a, b, dt, k) => a + (b - a) * (1 - Math.exp(-dt * k));
// the usual shapes, but a small smooth blob stays the way round you put it, so that it can be pressed flat against a face
export class Fine extends Build {
  blob(r, col, x, y, z, s = [1, 1, 1], o = {}) {
    if (o.rough !== 0) return super.blob(r, col, x, y, z, s, o);
    const n = r > 0.03 ? 20 : r > 0.012 ? 14 : 10;
    return this.add(
      new THREE.SphereGeometry(r, n, n >> 1).toNonIndexed(),
      col,
      [x, y, z],
      [0, 0, 0],
      s,
      0,
      o.glow || 0,
      o.vary ?? 0
    );
  }
}
// a group on the ground; show adds shapes to it, w turns a local point into a world one
export const stand = (X, { x, z, y, a = 0 }) => {
  const root = new THREE.Group(),
    mat = X.mat || X.W.lit;
  root.position.set(x, y, z);
  root.rotation.y = a;
  X.scene.add(root);
  const w = (px, py, pz) =>
    V(px, py, pz)
      .applyAxisAngle(UP, a)
      .add(V(x, y, z));
  const put = (geo, p) => {
    const m = new THREE.Mesh(geo, mat);
    m.castShadow = true;
    m.userData.always = true;
    p.add(m);
    return m;
  };
  return {
    root,
    mat,
    w,
    show: (b, p = root) => put(b.finish().geo, p),
    // the same for a maker that stops for breath: yield* showing(b)
    *showing(b, p = root) {
      return put((yield* b.finishing()).geo, p);
    },
    group: (px, py, pz, p = root) => {
      const g = new THREE.Group();
      g.position.set(px, py, pz);
      p.add(g);
      return g;
    },
    // something you cannot walk through: a box round a local point, turned with the rest
    wall: (px, pz, hx, hz, h, turn = 0) => {
      const c = w(px, 0, pz);
      return { x: c.x, z: c.z, hx, hz, a: a + turn, y0: y - 1, y1: y + h };
    }
  };
};
// the same soft melting as sculpt, as a plain distance, so that other things can find the skin
export const skinOf = (S, bump) => {
  S = S.flat(9);
  return (x, y, z) => {
    let d = 9;
    for (const s of S) {
      let e = s.f(x, y, z);
      const k = s.k;
      if (s.cut) {
        e = -e;
        const t = Math.max(0, Math.min(1, 0.5 - (0.5 * (d - e)) / k));
        d = d + (e - d) * t + k * t * (1 - t);
      } else if (e < d + k) {
        const t = Math.max(0, Math.min(1, 0.5 + (0.5 * (d - e)) / k));
        d = d + (e - d) * t - k * t * (1 - t);
      }
    }
    return bump ? d - bump(x, y, z) : d;
  };
};
// a flat drawing held in front of a surface at c, looking along d: on(x, y) is where that point of it lands
export const onto = (F, c, d, o = {}) => {
  const D = V(...d).normalize(),
    X = V(...(o.up || [0, 1, 0]))
      .cross(D)
      .negate()
      .normalize(),
    Y = D.clone().cross(X).negate();
  if (o.turn) {
    X.applyAxisAngle(D, o.turn);
    Y.applyAxisAngle(D, o.turn);
  }
  const C = V(...c);
  return (x, y, lift = 0) => {
    const p = C.clone().addScaledVector(X, x).addScaledVector(Y, y);
    return later([x, y, lift, C.x, C.y, C.z], [p.x, p.y, p.z], () => land(p, lift));
  };
  function land(p, lift) {
    let near = 1e9;
    const best = p.clone();
    for (let i = 0; i < 40; i++) {
      const e = F(p.x, p.y, p.z) - lift;
      if (Math.abs(e) < near) {
        near = Math.abs(e);
        best.copy(p);
      }
      if (near < 2e-4) break;
      p.addScaledVector(D, e * 0.9);
    }
    // past the edge of it there is nothing to land on: stay where it came closest
    if (near > 2e-4) p.copy(best);
    return [p.x, p.y, p.z];
  }
};
// a patch of any round-ish outline R(angle) on that surface
export const stick = (...a) => atOnce(sticking(...a));
export function* sticking(b, on, R, col, o = {}) {
  const [cx, cy] = o.at || [0, 0],
    l = o.lift ?? 0.004,
    nu = o.nu ?? 32,
    nv = o.nv ?? 4;
  yield* clothing(
    b,
    (u, v) => {
      const a = u * TAU,
        r = R(a) * Math.max(0.001, v);
      return on(cx + Math.cos(a) * r, cy + Math.sin(a) * r, l * (v > 0.93 ? 0.55 : 1));
    },
    nu,
    nv,
    col,
    { th: o.th ?? 0.002, glow: o.glow, vary: o.vary ?? 0.03 }
  );
  if (o.stitch)
    for (let i = 0; i < o.n; i++) {
      const a = ((i + 0.5) / o.n) * TAU,
        r = R(a),
        q = k => on(cx + Math.cos(a) * r * k, cy + Math.sin(a) * r * k, l + 0.003);
      b.beam(q(0.84), q(1.12), o.sr ?? 0.0035, o.stitch, { seg: 5 });
    }
}
// outlines
export const square =
  (w, h, p = 6) =>
  a =>
    (Math.abs(Math.cos(a) / w) ** p + Math.abs(Math.sin(a) / h) ** p) ** (-1 / p);
export const oval = (w, h) => square(w, h, 2);
export const star =
  (n, r0, r1, t = 0) =>
  a => {
    const k = Math.abs(((((((a + t) / TAU) * n) % 1) + 1) % 1) - 0.5) * 2;
    return r1 + (r0 - r1) * k ** 1.3;
  };
// a brush stroke along points of the drawing, thin at both ends
export const stroke = (...a) => atOnce(stroking(...a));
export function* stroking(b, on, P, w, col, o = {}) {
  const C = new THREE.CatmullRomCurve3(P.map(p => V(p[0], p[1], 0))),
    at = u => C.getPoint(Math.max(0, Math.min(1, u)));
  yield* clothing(
    b,
    (u, v) => {
      const p = at(u),
        q = at(u + 0.01)
          .sub(at(u - 0.01))
          .normalize(),
        k = (v - 0.5) * w * (o.even ? 1 : 0.25 + 0.75 * Math.sin(Math.PI * Math.min(1, u * 1.02)) ** 0.5);
      return on(p.x - q.y * k, p.y + q.x * k, o.lift ?? 0.004);
    },
    o.n ?? 30,
    o.m ?? 3,
    col,
    { th: o.th ?? 0.002, vary: 0.03 }
  );
}
