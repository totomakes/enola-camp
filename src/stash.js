// Enola's stash: the richest pile in the forest. Every bottle cap is its own cap, dropped on the ones below it.
import * as THREE from 'three';
import { litMat } from './world.js';
import { small } from './look.js';
import { ROOM, heap, BURST } from './heap.js';
import FACES from './caps.json';
const cl = (v, a, b) => (v < a ? a : v > b ? b : v);
const PAINT = [
  ['#c8232c', '#f7ead0', '#f2b632'],
  ['#0e8f8a', '#fbf0d8', '#ffcf4a'],
  ['#f2b21b', '#3a1d14', '#d8332a'],
  ['#1f4fb4', '#ffe9c2', '#ff7a3c'],
  ['#e8622a', '#fff0d2', '#5a1f16'],
  ['#d94c8c', '#fff2e2', '#6a2a8c'],
  ['#3f9a3c', '#fdf3cf', '#f4c52e'],
  ['#efe3c8', '#c8232c', '#1f4fb4'],
  ['#22222a', '#f0c23c', '#d8332a'],
  ['#7a3fb0', '#ffe7a8', '#ff8a3c'],
  ['#c9ccd0', '#2a2a30', '#c8232c'],
  ['#c9973a', '#4a2412', '#fff0c8'],
  ['#59b9d8', '#fffaf0', '#d94c8c']
];
const BRAND = [
  ['#e6377f', '#fff4df', '#ffd23f'],
  ['#0ba39a', '#fff4df', '#ff9d2e'],
  ['#ffc21f', '#7a1540', '#e6377f'],
  ['#5a2ea6', '#ffe08a', '#ff7fb0']
];

// a crown cap: domed top, rolled shoulder, 21 crimps, and the pale liner inside
function crown(hi) {
  const N = hi ? 42 : 12,
    P = [],
    Q = [],
    L = [],
    ring = (r, y, fl) =>
      Array.from({ length: N }, (_, i) => {
        const a = (i / N) * Math.PI * 2,
          q = r * (1 + (hi && fl ? (i % 2 ? -fl : fl) : 0));
        return [Math.cos(a) * q, y, Math.sin(a) * q];
      });
  const tri = (a, b, c, k, ns) => {
      const n = ns
        ? null
        : new THREE.Vector3(...b)
            .sub(new THREE.Vector3(...a))
            .cross(new THREE.Vector3(...c).sub(new THREE.Vector3(...a)))
            .normalize()
            .toArray();
      [a, b, c].forEach((p, i) => {
        P.push(...p);
        Q.push(...(ns ? ns[i] : n));
        L.push(p[0], p[2], k, 1);
      });
    },
    U = [0, 1, 0];
  const lift = (p, k) => {
    const l = Math.hypot(p[0], p[2]) || 1,
      v = [(p[0] / l) * k, 1, (p[2] / l) * k],
      m = Math.hypot(...v);
    return v.map(q => q / m);
  };
  const R = hi
      ? [ring(0.74, 0.37), ring(0.88, 0.325), ring(0.95, 0.24, 0.012), ring(1.02, 0, 0.052)]
      : [ring(0.8, 0.36), ring(1.0, 0)],
    K = [0.06, 1, 3];
  for (let i = 0; i < N; i++) {
    const j = (i + 1) % N;
    tri([0, 0.385, 0], R[0][j], R[0][i], 0, [U, lift(R[0][j], K[0]), lift(R[0][i], K[0])]);
    for (let r = 0; r < R.length - 1; r++) {
      const [a, b, c, d] = [R[r][i], R[r][j], R[r + 1][j], R[r + 1][i]],
        s = hi && r === 0;
      tri(a, b, c, 0, s && [lift(a, K[0]), lift(b, K[0]), lift(c, K[1])]);
      tri(a, c, d, 0, s && [lift(a, K[0]), lift(c, K[1]), lift(d, K[1])]);
    }
    const y = 0.27,
      q = p => [(p[0] * 0.86) / Math.hypot(p[0], p[2]), y, (p[2] * 0.86) / Math.hypot(p[0], p[2])];
    tri([0, y, 0], q(R[0][i]), q(R[0][j]), 1);
  }
  const g = new THREE.BufferGeometry(),
    n = P.length / 3;
  g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(P), 3));
  g.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(Q), 3));
  g.setAttribute('lc', new THREE.BufferAttribute(new Float32Array(L), 4));
  g.setAttribute('color', new THREE.BufferAttribute(new Float32Array(n * 3).fill(1), 3));
  g.setAttribute('fx', new THREE.BufferAttribute(new Float32Array(n * 2), 2));
  return g;
}

export async function makeStash(scene, W, R) {
  const o = W.items.find(q => q.k === 'stash-bunker');
  if (!o) return null;
  const r = small ? 0.15 : 0.125,
    T = 0.36 * r,
    C = 0.035,
    X0 = -3.4,
    Z0 = -2.2,
    NX = 232,
    NZ = 214,
    top = new Float32Array(NX * NZ),
    id = (x, z) => cl(Math.round((z - Z0) / C), 0, NZ - 1) * NX + cl(Math.round((x - X0) / C), 0, NX - 1);
  const floor = (x, z) => {
    const h = heap(x, z);
    if (h > -0.5) return h;
    return Math.abs(x) < ROOM.x && Math.abs(z) < ROOM.z ? -9 : W.heightAt(o.x + x, o.z + z) - o.y;
  };
  for (let j = 0; j < NZ; j++) for (let i = 0; i < NX; i++) top[j * NX + i] = floor(X0 + i * C, Z0 + j * C);
  const list = [],
    Y = new THREE.Vector3(0, 1, 0),
    m = new THREE.Matrix4(),
    q = new THREE.Quaternion(),
    q2 = new THREE.Quaternion(),
    n = new THREE.Vector3(),
    one = new THREE.Vector3();
  const put = (x, y, z, up, flip) => {
    q.setFromUnitVectors(Y, up).multiply(q2.setFromAxisAngle(Y, R() * 6.283));
    if (flip) q.multiply(q2.setFromAxisAngle(new THREE.Vector3(1, 0, 0), Math.PI));
    const s = r * (0.96 + R() * 0.08);
    m.compose(new THREE.Vector3(o.x + x, o.y + y, o.z + z).addScaledVector(up, flip ? T : 0), q, one.set(s, s, s));
    list.push(m.clone());
  };
  // let one fall: it leans on the highest things under its rim, and becomes something to land on
  const drop = (x, z) => {
    const h = [],
      mid = top[id(x, z)];
    let lo = mid,
      up = mid,
      mean = 0,
      sx = 0,
      sz = 0;
    for (let k = 0; k < 10; k++) {
      const a = (k / 10) * 6.283;
      let y = top[id(x + Math.cos(a) * r * 0.86, z + Math.sin(a) * r * 0.86)];
      if (Math.abs(y - mid) > 0.3) y = mid - (y < mid ? 0.05 : 0);
      /* over the lip of a wall, or at its foot */ h.push([a, y]);
      lo = Math.min(lo, y);
      up = Math.max(up, y);
      mean += y / 10;
      sx += (y * Math.cos(a)) / 5;
      sz += (y * Math.sin(a)) / 5;
    }
    if (up - lo > (Math.abs(x) < 2.08 && Math.abs(z) < 1.88 && mid > 2.5 ? 0.7 : 0.26) || lo < -1) return false;
    let gx = sx / (r * 0.86) + (R() - 0.5) * 0.3,
      gz = sz / (r * 0.86) + (R() - 0.5) * 0.3;
    const l = Math.hypot(gx, gz);
    if (l > 1.1) {
      gx *= 1.1 / l;
      gz *= 1.1 / l;
    }
    let y = -99;
    for (const [a, v] of h)
      y = Math.max(y, mean + (v - mean - (gx * Math.cos(a) + gz * Math.sin(a)) * r * 0.86) * 0.72);
    y = Math.max(y, top[id(x, z)] - 0.01);
    n.set(-gx, 1, -gz).normalize();
    put(x, y, z, n, R() < 0.13);
    for (let j = -4; j <= 4; j++)
      for (let i = -4; i <= 4; i++) {
        const dx = i * C,
          dz = j * C;
        if (dx * dx + dz * dz > r * r) continue;
        const k = id(x + dx, z + dz);
        top[k] = Math.max(top[k], y + gx * dx + gz * dz + T * 0.92);
      }
    return true;
  };
  const want = small ? 820 : 2150;
  for (let t = 0; t < want * 6 && list.length < want; t++) {
    const x = X0 + 0.2 + R() * (NX * C - 0.4),
      z = Z0 + 0.2 + R() * (NZ * C - 0.4),
      h = heap(x, z);
    if (h < -0.5 && (R() > 0.035 || (Math.abs(x) < 2.1 && Math.abs(z) < 1.95) || x < -2.1 || z < -0.6)) continue;
    if (h < -0.5 && W.heightAt(o.x + x, o.z + z) < 0.05) continue;
    drop(x, z);
  }
  // pressed up against the bars of the door
  for (let y = 0.05; y < 2.12; y += r * 0.92)
    for (let x = -1.0; x < 0.66; x += r * 1.25) {
      const up = new THREE.Vector3((R() - 0.5) * 0.8, 0.25 + R() * 0.5, 1).normalize();
      put(x + (R() - 0.5) * 0.07, y + (R() - 0.5) * 0.06, ROOM.z + 0.035 + R() * 0.03, up, R() < 0.2);
    }
  // and jammed in the hole in the side wall. Seen from the side, 'along the wall' runs towards -z
  const inB = (u, v) => {
    let c = false;
    for (let i = 0, j = BURST.length - 1; i < BURST.length; j = i++) {
      const [a, b] = BURST[i],
        [d, e] = BURST[j];
      if (b > v !== e > v && u < ((d - a) * (v - b)) / (e - b) + a) c = !c;
    }
    return c;
  };
  for (let v = 0.06; v < 1.95; v += r * 0.85)
    for (let u = -1.4; u < 0.4; u += r * 1.1) {
      const a = u + (R() - 0.5) * 0.08,
        y = v + (R() - 0.5) * 0.06;
      if (!inB(a, y)) continue;
      put(
        ROOM.x + 0.05 + R() * 0.05,
        y,
        -a,
        new THREE.Vector3(1, 0.2 + R() * 0.55, (R() - 0.5) * 0.9).normalize(),
        R() < 0.18
      );
    }
  const N = list.length,
    cp = new Float32Array(N * 4),
    ca = new Float32Array(N * 3),
    cb = new Float32Array(N * 3),
    cc = new Float32Array(N * 3),
    k = new THREE.Color();
  let brand = 0;
  for (let i = 0; i < N; i++) {
    const b = R() < 0.2,
      P = b ? BRAND[Math.floor(R() * BRAND.length)] : PAINT[Math.floor(R() * PAINT.length)],
      face = b ? (brand++, R() < 0.7 ? 1 : 2) : [0, 0, 3, 3, 4, 5, 5, 6, 6, 7][Math.floor(R() * 10)],
      t = R(),
      rust = b ? (t < 0.8 ? t * 0.28 : 0.55) : t < 0.52 ? t * 0.3 : t < 0.8 ? 0.35 + R() * 0.3 : 0.72 + R() * 0.28;
    cp.set([face, rust, R() * 9, 0], i * 4);
    [ca, cb, cc].forEach((A, j) => {
      k.set(P[j]);
      A.set([k.r, k.g, k.b], i * 3);
    });
  }
  const im = new Image();
  im.src = FACES.img;
  await im.decode();
  const tx = new THREE.Texture(im);
  tx.anisotropy = small ? 2 : 8;
  tx.generateMipmaps = true;
  tx.minFilter = THREE.LinearMipmapLinearFilter;
  tx.needsUpdate = true;
  const V = 'varying vec4 vK;varying vec3 vA,vB,vD;',
    mod = hi => ({
      uni: { faces: { value: tx } },
      dec: `${V}attribute vec4 cp;attribute vec3 ca,cb,cc;uniform vec3 eye;`,
      world: `vK=cp;vA=ca;vB=cb;vD=cc;{float e=distance(eye,m[3].xyz)+fract(cp.z*7.3)*4.;if(e${hi ? '>' : '<='}${small ? '8.' : '15.'})w.xyz=vec3(0.,-500.,0.);}`,
      fdec: `${V}uniform sampler2D faces;`,
      skin: `{float rr=length(vL.xy);vec2 u=vec2(vL.x,-vL.y)/1.72+.5;vec2 ux=dFdx(u),uy=dFdy(u);vec3 f=textureGrad(faces,(vec2(mod(vK.x,4.),1.-floor(vK.x/4.))+clamp(vec2(u.x,u.y),.012,.988))*vec2(.25,.5),ux*vec2(.25,.5),uy*vec2(.25,.5)).rgb;float inn=smoothstep(.86,.83,rr);
      vec4 s1=texture2D(surf,vL.xy*.16+vK.zz*vec2(.37,.71)),s2=texture2D(surf,vL.xy*.55+vK.zz*vec2(.13,.53));b=vA*(.86+s1.b*.28);b=mix(b,vB,f.r*inn);b=mix(b,vD,f.g*inn);
      float sc=smoothstep(.66,.7,s2.r)*.5;b=mix(b,vec3(.42,.42,.43),sc);if(vL.z>.5)b=vec3(.36,.33,.27)*(.75+s2.g*.5);if(vL.z<.5&&!gl_FrontFacing){n=-n;b=vec3(.34,.33,.31);}
      float ru=smoothstep(.5,.62,s1.g*.45+s2.g*.3+s2.b*.12+(vK.y-.5)*.75+smoothstep(.7,1.,rr)*.16*step(.12,vK.y));vec3 rc=mix(vec3(.16,.052,.018),vec3(.36,.14,.04),s2.g*1.3-.1)*(.7+s2.a*.5);b=mix(b,rc,ru);rough=mix(vL.z>.5?.8:.2,.95,ru);}`
    });
  const group = new THREE.Group(),
    mk = hi => {
      const g = crown(hi);
      g.setAttribute('cp', new THREE.InstancedBufferAttribute(cp, 4));
      for (const [a, b] of [
        ['ca', ca],
        ['cb', cb],
        ['cc', cc]
      ])
        g.setAttribute(a, new THREE.InstancedBufferAttribute(b, 3));
      const q = new THREE.InstancedMesh(g, litMat(false, mod(hi)), N);
      list.forEach((v, i) => q.setMatrixAt(i, v));
      q.computeBoundingSphere();
      group.add(q);
      return q;
    },
    near = mk(true),
    far = mk(false);
  scene.add(group);
  const at = new THREE.Vector3(o.x + 0.15, o.y + 2.2, o.z + 0.35);
  return {
    at,
    count: N,
    brand,
    near,
    far,
    update(eye) {
      near.visible = eye.distanceTo(at) < 22;
    }
  };
}
