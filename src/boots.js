// Rubber boots and roller skates, made over his own shoe: the foot goes with the foot, the shaft with the shin, soft in between.
// models/boots.js holds both as left feet; the right one is its mirror image.
import * as THREE from 'three';
import { small as weak } from './look.js';
import { SHOE } from './motion.js';
import { BONES, bakedMat, pack, picture, shape } from './pack3d.js';
// one pink, one blue: what the skates are painted with, left and right. The boots are yellow as they are
const PAINT = { welly: ['#ffffff', '#ffffff'], skates: ['#ea5a84', '#3fa3c4'] },
  // how much of him is inside
  HIGH = { welly: 0.74, skates: 0.94 },
  geos = {},
  uni = {
    toeB: { value: new THREE.Vector2() },
    toeP: { value: new THREE.Vector2(0.12, 0.36) },
    paintL: { value: new THREE.Color() },
    paintR: { value: new THREE.Color() }
  };
let P = null,
  on = null,
  wait = null;
const fetchThem = () =>
  (wait ||= (async () => {
    try {
      const R = await pack('boots'),
        pic = {};
      for (const k in R.pic) pic[k] = await picture(R.pic[k], k === 'c', weak ? 512 : 1024);
      P = { geo: shape(R), parts: R.g, pic };
    } catch {
      P = { none: 1 };
    }
  })());
// both feet in one: the left one, and the same again seen in a mirror
const pair = id =>
  (geos[id] ||= (() => {
    const a = P.geo.attributes,
      [from, n] = P.parts[id],
      I = P.geo.index.array.subarray(from, from + n),
      old = [...new Set(I)],
      at = new Map(old.map((v, i) => [v, i])),
      m = old.length,
      g = new THREE.BufferGeometry(),
      take = (k, size, other) => {
        const A = a[k].array,
          B = new A.constructor(m * 2 * size);
        old.forEach((v, i) => {
          for (let c = 0; c < size; c++) {
            B[i * size + c] = A[v * size + c];
            B[(m + i) * size + c] = other ? other(A[v * size + c], c) : A[v * size + c];
          }
        });
        g.setAttribute(k, new THREE.BufferAttribute(B, size, a[k].normalized));
      },
      J = new (m * 2 < 65536 ? Uint16Array : Uint32Array)(n * 2);
    take('position', 3, (x, c) => (c ? x : -x));
    take('normal', 3, (x, c) => (c ? x : -x));
    take('uv', 2);
    take('bi', 4, (b, c) => (c < 2 ? b + 3 : b));
    take('bw', 4);
    for (let i = 0; i < n; i += 3) {
      const t = [0, 1, 2].map(c => at.get(I[i + c]));
      J.set(t, i);
      J.set([m + t[0], m + t[2], m + t[1]], n + i);
    }
    g.setIndex(new THREE.BufferAttribute(J, 1));
    g.computeBoundingSphere();
    return g;
  })());
// The ground as it is drawn: paths lie a little over the ground he walks on, and wide triangles cut corners. What is near him is sorted
// into squares again each time he has gone a few steps. null: nothing drawn there
const NEAR = 6,
  SQ = 0.5,
  found = new Map(),
  here = new THREE.Vector3(1e9, 0, 0),
  ball = new THREE.Sphere(),
  tri = [new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3()];
let since = 0,
  pause = 3;
const look = (scene, p) => {
    found.clear();
    here.copy(p);
    since = 0;
    scene.traverseVisible(o => {
      const g = o.geometry;
      if (!o.isMesh || !g?.userData.land) return;
      if (!g.boundingSphere) g.computeBoundingSphere();
      if (!ball.copy(g.boundingSphere).applyMatrix4(o.matrixWorld).intersectsSphere(new THREE.Sphere(p, NEAR))) return;
      const P = g.attributes.position,
        I = g.index,
        n = I ? I.count : P.count;
      for (let i = 0; i < n; i += 3) {
        const a = I ? I.getX(i) : i;
        if (Math.abs(P.getX(a) + o.matrixWorld.elements[12] - p.x) > NEAR + 2) continue;
        for (let k = 0; k < 3; k++)
          tri[k].fromBufferAttribute(P, I ? I.getX(i + k) : i + k).applyMatrix4(o.matrixWorld);
        const [A, B, C] = tri,
          x0 = Math.max(Math.min(A.x, B.x, C.x), p.x - NEAR),
          x1 = Math.min(Math.max(A.x, B.x, C.x), p.x + NEAR),
          z0 = Math.max(Math.min(A.z, B.z, C.z), p.z - NEAR),
          z1 = Math.min(Math.max(A.z, B.z, C.z), p.z + NEAR),
          d = (B.x - A.x) * (C.z - A.z) - (B.z - A.z) * (C.x - A.x);
        if (x0 > x1 || z0 > z1 || Math.abs(d) < 1e-9) continue;
        // as a plane over the ground, and how far along two of its sides
        const t = [
          A.x,
          A.y,
          A.z,
          (C.z - A.z) / d,
          (A.x - C.x) / d,
          (A.z - B.z) / d,
          (B.x - A.x) / d,
          B.y - A.y,
          C.y - A.y
        ];
        for (let x = Math.floor(x0 / SQ); x <= x1 / SQ; x++)
          for (let z = Math.floor(z0 / SQ); z <= z1 / SQ; z++) {
            const q = x * 8192 + z;
            (found.get(q) || found.set(q, []).get(q)).push(t);
          }
      }
    });
  },
  drawn = (x, z, top) => {
    let h = null;
    for (const t of found.get(Math.floor(x / SQ) * 8192 + Math.floor(z / SQ)) || []) {
      const a = x - t[0],
        b = z - t[2],
        u = a * t[3] + b * t[4],
        v = a * t[5] + b * t[6];
      if (u < -1e-4 || v < -1e-4 || u + v > 1.0001) continue;
      const y = t[1] + u * t[7] + v * t[8];
      if (y < top && (h === null || y > h)) h = y;
    }
    return h;
  };
const still = new THREE.Vector2(),
  own = Array.from({ length: BONES }, () => new THREE.Matrix4()),
  turn = new THREE.Matrix4(),
  at = new THREE.Vector3(),
  full = new THREE.Matrix4(),
  // what touches the ground first in front, as height and place: the toe stop, its upper edge, the front wheels
  TOUCH = [
    [0.03, 0.765],
    [0.1, 0.815],
    [0, 0.4],
    [0.055, 0.495]
  ],
  // the left skate: where the four wheels are (as big as AXLE is high), and the underside of the toe stop
  AXLE = 0.108,
  WHEELS = [
    [0.126, -0.224],
    [0.562, -0.306],
    [0.243, 0.443],
    [0.695, 0.357]
  ],
  STOP = [
    [0.49, 0.035, 0.74],
    [0.59, 0.035, 0.74],
    [0.55, 0.095, 0.825]
  ],
  axis = new THREE.Vector3(),
  // how deep the lowest edge of a skate is in the ground, on a slope as well
  sunk = (side, floor) => {
    const size = full.getMaxScaleOnAxis();
    let deep = 0;
    axis.set(0.983 * side, 0, -0.185).transformDirection(full);
    const r = AXLE * size * Math.sqrt(Math.max(0, 1 - axis.y * axis.y)) + 0.05 * size * Math.abs(axis.y);
    for (const [x, z] of WHEELS) {
      at.set(x * side, AXLE, z).applyMatrix4(full);
      deep = Math.max(deep, floor(at.x, at.y + 0.3, at.z) - at.y + r);
    }
    for (const [x, y, z] of STOP) {
      at.set(x * side, y, z).applyMatrix4(full);
      deep = Math.max(deep, floor(at.x, at.y + 0.3, at.z) - at.y);
    }
    return Math.min(deep, 0.12);
  },
  // the bones, with each foot turned up at the ankle as far as it takes to keep the front out of the ground, and then lifted
  // with the shin until the lowest edge just touches
  up = [0, 0],
  lift = [0, 0],
  over = [0, 0],
  flat = (k, walk, floor, dt) => {
    for (let i = 0; i < BONES; i++) own[i].copy(k.R.bones[i]);
    for (const [n, j] of [13, 16].entries()) {
      const J = k.R.J[j],
        size = k.m.matrixWorld.getMaxScaleOnAxis();
      // first onto what is drawn: that much higher, or lower, than what he walks on
      full.multiplyMatrices(k.m.matrixWorld, own[j]);
      at.set(J.x, 0, 0.1).applyMatrix4(full);
      over[n] +=
        (Math.min(0.12, Math.max(-0.12, floor(at.x, at.y + 0.3, at.z) - walk(at.x, at.y + 0.3, at.z))) - over[n]) *
        (1 - Math.exp(-25 * dt));
      own[j].elements[13] += over[n] / size;
      own[j - 1].elements[13] += over[n] / size;
      full.multiplyMatrices(k.m.matrixWorld, own[j]);
      at.set(J.x, 0, 0.5).applyMatrix4(full);
      const g = floor(at.x, at.y + 0.3, at.z),
        low = d => {
          let y = 9;
          const c = Math.cos(d),
            s = Math.sin(d);
          for (const [h, z] of TOUCH) {
            const u = h - J.y,
              v = z - J.z;
            y = Math.min(y, at.set(J.x, J.y + c * u + s * v, J.z - s * u + c * v).applyMatrix4(full).y - g);
          }
          return y;
        };
      let lo = 0,
        hi = low(0) < 0 ? 0.9 : 0;
      for (let i = 0; hi > 0 && i < 9; i++) {
        const m = (lo + hi) / 2;
        if (low(m) < 0) lo = m;
        else hi = m;
      }
      // it gets there, and back again in the air, little by little
      hi = up[n] = Math.max(Math.min(hi, up[n] + 8 * dt), up[n] * Math.exp(-11 * dt));
      if (hi > 0.002) {
        const c = Math.cos(hi),
          s = Math.sin(hi);
        own[j].multiply(turn.makeRotationX(-hi).setPosition(0, J.y - c * J.y - s * J.z, J.z + s * J.y - c * J.z));
      }
      full.multiplyMatrices(k.m.matrixWorld, own[j]);
      lift[n] = Math.max(sunk(n ? -1 : 1, floor), lift[n] * Math.exp(-18 * dt));
      const h = lift[n] / size;
      own[j].elements[13] += h;
      own[j - 1].elements[13] += h;
    }
    return own;
  };
const SIDES = 'float side=vO.x<0.?-1.:1.;hn.x*=side;b*=mix(vec3(1.),side>0.?paintL:paintR,texture2D(hR,vH).g);',
  skin = B =>
    bakedMat(P, { grit: 0, bones: B, whole: true, warp: SHOE, uni, dec: 'uniform vec3 paintL,paintR;', paint: SIDES });
export const boots = {
  has: id => id in PAINT,
  // here now? If not they are on their way
  ready: () => (P ? !P.none : (fetchThem(), false)),
  none: () => !!P?.none,
  // the trouser leg goes up with them, and down
  high: id => {
    if (id !== 'skates') return HIGH[id];
    const a = over[0] + lift[0],
      b = over[1] + lift[1];
    return HIGH[id] + (Math.max(a, b) > 0.01 ? Math.max(a, b) : Math.min(a, b)) * 2.14;
  },
  start: fetchThem,
  // k: who wears them; walk(x, y, z): how high the ground is there, looking down from y; own(x, z): the bare ground alone
  wear(k, id, scene, walk, bare, dt) {
    if (!on) {
      on = new THREE.Mesh(pair(id), skin(k.R.bones));
      on.frustumCulled = false;
      on.matrixAutoUpdate = false;
      on.userData.always = true;
      scene.add(on);
    }
    on.geometry = pair(id);
    const u = on.material.uniforms;
    u.paintL.value.set(PAINT[id][0]);
    u.paintR.value.set(PAINT[id][1]);
    // rubber bends with the toes. A plate does not: there the foot gives at the ankle, until wheels and stop stand on the ground
    const stiff = id === 'skates',
      // what is drawn instead of the bare ground, unless he stands on something
      floor = (x, y, z) => {
        const h = drawn(x, z, y),
          w = walk(x, y, z);
        return h === null || w > bare(x, z) + 0.001 ? Math.max(h ?? w, w) : h;
      };
    if (stiff) {
      at.setFromMatrixPosition(k.m.matrixWorld);
      since += dt;
      const gone = at.distanceToSquared(here);
      // in a new place the paths come a moment after him, so look again soon, and then less and less often
      if (gone > 9 || since > pause) {
        pause = gone > 400 ? 0.2 : Math.min(3, pause * 1.5);
        look(scene, at);
      }
    }
    u.bm.value = stiff ? flat(k, walk, floor, dt) : k.R.bones;
    u.toeB.value = stiff ? still : k.shoes;
    on.matrix.copy(k.m.matrixWorld);
    on.matrixWorldNeedsUpdate = true;
    on.visible = true;
  },
  hide() {
    if (on) on.visible = false;
  },
  // a pair by itself, standing on zero: in a hand, out of a suitcase
  one(id) {
    if (!P || P.none) return null;
    const g = pair(id).clone().scale(0.62, 0.62, 0.62),
      u = {
        paintL: { value: new THREE.Color(PAINT[id][0]) },
        paintR: { value: new THREE.Color(PAINT[id][1]) }
      };
    return new THREE.Mesh(
      g,
      bakedMat(P, { grit: 0, whole: true, uni: u, dec: 'uniform vec3 paintL,paintR;', paint: SIDES })
    );
  }
};
