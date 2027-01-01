// Everything that lives in the swamp: gators, turtles, snakes, ducks, frogs, fish, herons, bats, dragonflies, moths, falling leaves.
// Each species is one mesh drawn many times; its joints move in the shader, steered by a few numbers per animal.
import { Tin, Tip } from './look.js';
import * as THREE from 'three';
import { Build, S } from './models.js';
import { TAU, raw, on, ink } from './kit.js';
import { crown } from './buildings.js';
import { U, wx, litMat } from './world.js';
import { MT, tube, small as weak } from './look.js';
import { crowd } from './pace.js';
import { ell, cap, chain, body, both, sculpt, hue, blend, sm, fleck, sheet, leafOn } from './sculpt.js';

const cl = (v, a, b) => Math.max(a, Math.min(b, v)),
  damp = (k, dt) => 1 - Math.exp(-k * dt),
  smooth = t => {
    t = cl(t, 0, 1);
    return t * t * (3 - 2 * t);
  },
  wrap = a => Math.atan2(Math.sin(a), Math.cos(a)),
  rnd = (a, b) => a + Math.random() * (b - a);
// what the owls and crows sit on
export const PERCH =
  /^(chime-post|sign-post|sign-pink|tele-pole|e-stump|stump|root-stump|pillar-ruin|wall-low|fence-iron|e-deadtree)$/;
export const bob = (x, z, dx = 0, dz = 0) => {
  const o = U.time.value * 0.85 + x * 0.4 + z * 0.3;
  return Math.sin(o) * 0.045 + dx * Math.sin(o * 0.8 + 1) * 0.02 + dz * Math.cos(o * 0.7) * 0.02;
};

// a body drawn through rings [z, half width, top, bottom], from tail to nose
function loft(b, R, col, n = 14, mt = 1.35) {
  const cr = (a, q, c, d, t) =>
      q.map(
        (v, i) =>
          0.5 *
          (2 * v +
            (c[i] - a[i]) * t +
            (2 * a[i] - 5 * v + 4 * c[i] - d[i]) * t * t +
            (3 * v - a[i] - 3 * c[i] + d[i]) * t * t * t)
      ),
    Q = [],
    e = R.length - 1;
  for (let i = 0; i < e; i++)
    for (const t of [0, 0.5]) Q.push([...cr(R[Math.max(0, i - 1)], R[i], R[i + 1], R[Math.min(e, i + 2)], t), i + t]);
  Q.push([...R[e], e]);
  const P = (i, j) => {
      const [z, w, t, u, k] = Q[i],
        a = (j / n) * TAU,
        s = Math.sin(a);
      return { p: [Math.cos(a) * w, (t + u) / 2 + (s * (t - u)) / 2, z], c: col(s, k, a) };
    },
    put = q => {
      b.p.push(...q.p);
      b.c.push(...q.c);
      b.f.push(0, 0);
      b.iw.push(b.w);
      b.n.push(0, 0, 0);
      b.l.push(...q.p, mt);
    };
  for (let i = 0; i < Q.length - 1; i++)
    for (let j = 0; j < n; j++) {
      const A = P(i, j),
        B = P(i, j + 1),
        C = P(i + 1, j + 1),
        D = P(i + 1, j);
      for (const q of [A, B, C, A, C, D]) put(q);
    }
  for (const [i, f] of [
    [0, 1],
    [Q.length - 1, 0]
  ]) {
    const m = { p: [0, (Q[i][2] + Q[i][3]) / 2, Q[i][0]], c: col(0, Q[i][4], 0) };
    for (let j = 0; j < n; j++) {
      put(m);
      put(P(i, j + f));
      put(P(i, j + 1 - f));
    }
  }
}
const mixc = (a, c, t) => {
  const r = [...a];
  blend(r, c, t);
  return r;
};
// round, wet eyes with a pupil that sits on them. d = the way they look
const eye = (b, p, r, d, col = '#e8b93c', slit = 0) => {
  const v = new THREE.Vector3(...d).normalize(),
    at = k => p.map((q, i) => q + v.getComponent(i) * k),
    e = new THREE.Euler().setFromQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, 1), v)),
    R = [e.x, e.y, e.z];
  ink(b, 0, () => {
    b.add(new THREE.SphereGeometry(r, 14, 10), col, p, [0, 0, 0], [1, 1, 1], 0, 0.3, 0.02);
    b.add(
      new THREE.SphereGeometry(r * 0.8, 12, 8),
      '#0b0a08',
      at(r * 0.3),
      R,
      slit ? [0.3, 0.95, 0.93] : [0.72, 0.72, 0.93],
      0,
      0,
      0
    );
    b.add(
      new THREE.SphereGeometry(r * 0.2, 6, 5),
      '#fff8e6',
      [at(r * 0.92)[0], at(r * 0.92)[1] + r * 0.4, at(r * 0.92)[2]],
      [0, 0, 0],
      [1, 1, 1],
      0,
      0.8,
      0
    );
  });
};
const quill = (b, a, c, w, up, col, o = {}) => {
  const A = new THREE.Vector3(...a),
    C = new THREE.Vector3(...c),
    S = C.clone()
      .sub(A)
      .cross(new THREE.Vector3(...up))
      .normalize()
      .multiplyScalar(w / 2),
    M = A.clone()
      .lerp(C, 0.5)
      .addScaledVector(new THREE.Vector3(...up), (o.arch ?? 0.06) * A.distanceTo(C)),
    sh = sheet([A, M, C].map(p => [p.clone().sub(S).toArray(), p.clone().add(S).toArray()]));
  leafOn(b, sh, 0.5, 0, 0, 1, (0.5 * sh.wid) / sh.len, new THREE.Color(col).multiplyScalar(1.12), {
    nu: 2,
    nv: o.nv ?? 4,
    shape: 'blade',
    kind: 1,
    fold: 0.12,
    twist: 0,
    arch: 0,
    wave: 0,
    sway: 0,
    vary: 0.12,
    glow: o.glow
  });
};
const ROT = 'vec3 rx(vec3 p,float a){float c=cos(a),s=sin(a);return vec3(p.x,p.y*c-p.z*s,p.y*s+p.z*c);}';
const DEC = `attribute vec4 aA,aB;attribute vec2 part;${ROT}`;
const UP = new THREE.Vector3(0, 1, 0),
  m4 = new THREE.Matrix4(),
  q4 = new THREE.Quaternion(),
  eu = new THREE.Euler(0, 0, 0, 'YXZ'),
  v3 = new THREE.Vector3(),
  s3 = new THREE.Vector3();
function herd(scene, seed, n, line, pose, sculpt) {
  const b = new Build(seed),
    q = [];
  b.mt = MT.PLAIN;
  const part = (t, fn, v = 0) => {
    const s = b.p.length / 3;
    fn();
    while (q.length / 2 < s) q.push(0, 0);
    for (let i = s; i < b.p.length / 3; i++) q.push(t, v);
  };
  sculpt(b, part);
  while (q.length < (b.p.length / 3) * 2) q.push(0, 0);
  const g = b.finish(line),
    pa = new THREE.BufferAttribute(new Float32Array(q), 2),
    A = new THREE.InstancedBufferAttribute(new Float32Array(n * 4), 4),
    B = new THREE.InstancedBufferAttribute(new Float32Array(n * 4), 4),
    mod = { dec: DEC, pose };
  for (const x of [A, B]) x.setUsage(THREE.DynamicDrawUsage);
  const M = [[g.geo, litMat(false, mod)]].map(([h, mt]) => {
      h.setAttribute('part', pa);
      h.setAttribute('aA', A);
      h.setAttribute('aB', B);
      const m = new THREE.InstancedMesh(h, mt, n);
      m.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
      m.frustumCulled = false;
      scene.add(m);
      return m;
    }),
    C = crowd(M[0], n, [A, B], { tiny: 0.004 });
  return {
    n,
    tris: (b.p.length / 9) * n,
    set(i, x, y, z, yaw, pitch, roll, s, a, c) {
      eu.set(pitch, yaw, roll);
      m4.compose(v3.set(x, y, z), q4.setFromEuler(eu), s3.set(s, s, s)).toArray(C.at, i * 16);
      C.more[0][1].set(a, i * 4);
      if (c) C.more[1][1].set(c, i * 4);
    },
    flush() {}
  };
}
const WING = (root, y) =>
  `if(part.x>4.5&&part.x<5.5){float s=sign(p.x),d=max(0.,abs(p.x)-${root});float a=mix(-1.42,aA.x*(1.+d*.25),aA.y);float l=d*mix(.34,1.,aA.y);p.y=${y}+(p.y-${y})*cos(a)+sin(a)*l;p.x=s*(${root}+cos(a)*l);}`;

// ---- the animals, all facing +z
const HINGE = [0.1, 1]; // where a gator's jaws meet: y, z
const GATOR = `vec3 pose(vec3 p){float t=part.x;vec3 h=vec3(0.,.1,1.);if(t>2.5&&t<3.5&&aB.y<.5)return vec3(0.,.1,.5);
if((t>.5&&t<1.5)||(t>2.5&&t<3.5))p=rx(p-h,-aA.z*.62)+h;else if(t>1.5&&t<2.5)p=rx(p-h,aA.z*.36)+h;else if(t>3.5)p.z+=sin(aA.x+part.y)*.2*(p.x*p.x)*step(p.y,.1);
float f=smoothstep(-1.6,1.9,p.z);p.y+=aA.w*f*1.5;float k=clamp((.9-p.z)/5.2,0.,1.);p.x+=sin(p.z*1.15+aA.x)*aA.y*(.05+k*k*.85)+aB.x*p.z*p.z*.5;return p;}`;
const HIDE = { t: hue('#34582f'), d: hue('#1d3520'), y: hue('#c3bd88'), l: hue('#5b7d3e'), m: hue('#6f8a38') };
const hide = (y0, y1) => (p, n, c) => {
  const f = fleck(p[0] * 1.5, p[1] * 1.3, p[2] * 1.5),
    t = [...HIDE.t];
  blend(t, HIDE.l, sm(-0.2, 1.2, f) * 0.7);
  blend(t, HIDE.d, sm(0.1, -1.1, f) * 0.75);
  blend(t, HIDE.m, sm(0.55, 1.15, n.y * 0.8 + f * 0.3) * 0.35);
  blend(t, HIDE.y, sm(y0, y1, n.y));
  for (let i = 0; i < 3; i++) c[i] = t[i];
};
function gator(b, part) {
  const T = '#41733c',
    G = hide(-0.1, -0.75),
    leg = 4;
  sculpt(
    b,
    [
      body(
        [
          [-4.45, 0.02, 0.13, 0.06],
          [-3.6, 0.085, 0.25, -0.04],
          [-2.6, 0.2, 0.33, -0.18],
          [-1.7, 0.4, 0.42, -0.36],
          [-0.8, 0.68, 0.5, -0.47],
          [0.05, 0.76, 0.54, -0.5],
          [0.75, 0.62, 0.5, -0.42],
          [1.3, 0.46, 0.42, -0.26]
        ],
        T
      ),
      both([ell([0.5, -0.08, 0.5], [0.24, 0.2, 0.3], T, 0.12), ell([0.5, -0.08, -1.05], [0.27, 0.24, 0.36], T, 0.14)])
    ],
    0.072,
    {
      box: [-1, -0.7, -4.6, 1, 0.85, 1.5],
      mt: 1.35,
      paint: G,
      // rows of bony plates that run together into one crest along the tail
      bump: (x, y, z) => {
        if (y < 0.1 || z > 0.95) return 0;
        const k = Math.max(0, Math.min(1, (0.75 - z) / 5)),
          w = Math.max(0, 0.26 - k * 0.44),
          u = Math.abs(Math.sin(z * 9.6)),
          h = 0.075 + 0.05 * Math.sin(k * 3.1),
          r = Math.exp(-(((Math.abs(x) - w) / 0.085) ** 2)) * u * u * h;
        return (
          r +
          (z > -1.9
            ? Math.exp(-(((Math.abs(x) - w - 0.24) / 0.08) ** 2)) * Math.abs(Math.sin(z * 9.6 + 1.5)) ** 2 * 0.035
            : 0)
        );
      }
    }
  );
  for (const s of [-1, 1])
    for (const [z, o] of [
      [0.5, 0],
      [-1.05, 3.1]
    ])
      part(
        leg,
        () =>
          sculpt(
            b,
            [
              cap([s * 0.45, -0.1, z], [s * 1.0, -0.33, z - 0.18], 0.16, 0.11, T, 0.06),
              cap([s * 1.0, -0.33, z - 0.18], [s * 1.2, -0.46, z + 0.14], 0.1, 0.08, T, 0.05),
              [-0.16, -0.05, 0.06, 0.17].map(f =>
                cap(
                  [s * 1.2, -0.47, z + 0.14],
                  [s * (1.24 + f * 0.75), -0.51, z + 0.42 - Math.abs(f) * 0.7],
                  0.045,
                  0.018,
                  T,
                  0.035
                )
              )
            ],
            0.048,
            {
              box: s > 0 ? [0.25, -0.65, z - 0.5, 1.5, 0.15, z + 0.6] : [-1.5, -0.65, z - 0.5, -0.25, 0.15, z + 0.6],
              mt: 1.35,
              paint: hide(-0.4, -1)
            }
          ),
        o + (s > 0 ? 1.6 : 0)
      );
  const PK = hue('#a8585c'),
    H = hide(-0.15, -0.6),
    gum = (lo, dir) => (p, n, c) => {
      H(p, n, c);
      if (n.y * dir > 0.3 && (dir < 0 ? p[1] < lo : p[1] > lo)) blend(c, PK, 0.8);
    };
  part(1, () => {
    sculpt(
      b,
      [
        body(
          [
            [0.8, 0.5, 0.46, 0.02],
            [1.35, 0.53, 0.5, 0.07],
            [1.75, 0.41, 0.38, 0.08],
            [2.25, 0.29, 0.27, 0.08],
            [2.8, 0.26, 0.24, 0.08],
            [3.12, 0.3, 0.27, 0.08],
            [3.34, 0.19, 0.2, 0.11]
          ],
          T,
          0.1,
          { pw: 2.4 }
        ),
        both([
          ell([0.3, 0.52, 1.32], [0.17, 0.16, 0.25], T, 0.1),
          cap([0.2, 0.42, 1.6], [0.13, 0.27, 2.5], 0.07, 0.04, T, 0.1),
          ell([0.12, 0.29, 3.12], [0.1, 0.08, 0.12], T, 0.06),
          ell([0.13, 0.375, 3.17], [0.035, 0.05, 0.055], '#120f0c', 0.03, { cut: 1 })
        ]),
        [2.0, 2.3, 2.6].flatMap(z => both([ell([0.1, 0.3 - (z - 2) * 0.08, z], [0.05, 0.035, 0.08], T, 0.04)]))
      ],
      0.048,
      { box: [-0.72, -0.05, 0.62, 0.72, 0.8, 3.5], mt: 1.35, paint: gum(0.12, -1) }
    );
    for (const s of [-1, 1]) {
      eye(b, [s * 0.36, 0.57, 1.4], 0.115, [s * 0.8, 0.12, 0.5], '#e5b32e', 1);
      ink(b, 0, () => {
        for (let i = 0; i < 10; i++) {
          const z = 1.6 + i * 0.175,
            w = z < 1.75 ? 0.42 : z < 2.25 ? 0.4 - (z - 1.75) * 0.24 : z < 2.85 ? 0.255 : 0.27,
            l = i === 7 ? 0.2 : i % 3 ? 0.1 : 0.15;
          b.add(
            new Tip(0.032, l, 8),
            '#eee3c4',
            [s * w, 0.11 - l * 0.4, z],
            [Math.PI, 0, s * 0.16],
            [1, 1, 1],
            0,
            0.06
          );
        }
      });
    }
  });
  part(2, () => {
    sculpt(
      b,
      [
        body(
          [
            [0.8, 0.48, 0.1, -0.3],
            [1.5, 0.46, 0.07, -0.24],
            [2.1, 0.3, 0.05, -0.17],
            [2.8, 0.24, 0.05, -0.13],
            [3.16, 0.2, 0.05, -0.07],
            [3.26, 0.1, 0.02, -0.03]
          ],
          T,
          0.1,
          { pw: 2.3 }
        ),
        ell([0, 0.03, 1.95], [0.2, 0.07, 0.75], '#a8585c', 0.05)
      ],
      0.055,
      { box: [-0.62, -0.45, 0.62, 0.62, 0.25, 3.42], mt: 1.35, paint: gum(-0.02, 1) }
    );
    for (const s of [-1, 1])
      ink(b, 0, () => {
        for (let i = 0; i < 8; i++) {
          const z = 1.7 + i * 0.19,
            w = z < 2.1 ? 0.37 - (z - 1.7) * 0.3 : 0.235;
          b.add(new Tip(0.029, 0.12, 8), '#eee3c4', [s * w, 0.09, z], [0, 0, 0], [1, 1, 1], 0, 0.06);
        }
      });
  });
  part(3, () => on(b, [0, 0.5, 1.02], [-0.12, 0, 0], () => crown(b, 0.3, 0.42)));
}
const PADDLE = `vec3 pose(vec3 p){if(part.x>3.5&&part.x<4.5){p.y+=sin(aA.x+part.y)*(abs(p.x)-.3)*.5*aA.y;p.z+=cos(aA.x+part.y)*(abs(p.x)-.3)*.5*aA.y;}if(part.x>.5&&part.x<1.5){vec3 h=vec3(0.,.05,.5),o=p-h;float f=smoothstep(-.12,.3,o.z),c=cos(aA.w*f),s=sin(aA.w*f);o.z*=1.+aB.x*.4;o=rx(o,-aB.x*.6*f);p=h+vec3(o.x*c+o.z*s,o.y,o.z*c-o.x*s);p.z-=aA.z*.42;}return p;}`;
function turtle(b, part) {
  const skin = (p, n, c) => {
      const f = Math.sin(p[2] * 38 + Math.sin(p[0] * 30));
      blend(c, hue('#c9b24c'), sm(0.55, 0.95, f) * 0.75);
      blend(c, hue('#c2b67c'), sm(-0.3, -0.9, n.y) * 0.6);
    },
    SC = [
      [0, 0.02],
      [0, 0.37],
      [0, -0.34],
      [0.31, 0.2],
      [-0.31, 0.2],
      [0.31, -0.17],
      [-0.31, -0.17],
      [0.2, 0.55],
      [-0.2, 0.55],
      [0.2, -0.53],
      [-0.2, -0.53],
      [0.5, 0],
      [-0.5, 0],
      [0.44, 0.4],
      [-0.44, 0.4],
      [0.44, -0.38],
      [-0.44, -0.38]
    ];
  // the seams between plates: where two plate centres are equally near
  const seam = (x, z) => {
    let a = 9,
      q = 9;
    for (const [u, v] of SC) {
      const d = Math.hypot(x - u, z - v);
      if (d < a) {
        q = a;
        a = d;
      } else if (d < q) q = d;
    }
    return [q - a, a];
  };
  sculpt(
    b,
    [
      ell([0, 0.06, 0], [0.57, 0.36, 0.69], '#4d4224', 0.05),
      ell([0, -0.01, 0], [0.63, 0.09, 0.74], '#7d6a35', 0.05),
      ell([0, -0.06, 0], [0.55, 0.15, 0.66], '#bfa85f', 0.03)
    ],
    0.046,
    {
      box: [-0.72, -0.3, -0.84, 0.72, 0.52, 0.84],
      bump: (x, y, z) => {
        if (y < 0.06) return 0;
        const [e, a] = seam(x, z);
        return 0.022 * sm(0, 0.07, e) + 0.012 * Math.max(0, 1 - a * 5);
      },
      paint: (p, n, c) => {
        if (p[1] < 0.05) return;
        const [e, a] = seam(p[0], p[2]);
        blend(c, hue('#8c6f30'), sm(0.02, 0.12, a) * 0.7 * sm(0.05, 0.16, e));
        blend(c, hue('#211b10'), 1 - sm(0.0, 0.06, e));
      }
    }
  );
  part(1, () => {
    sculpt(
      b,
      [
        cap([0, 0.0, 0.45], [0, 0.14, 0.82], 0.115, 0.1, '#5b7038'),
        ell([0, 0.19, 0.92], [0.135, 0.125, 0.19], '#647a3c', 0.06),
        ell([0, 0.16, 1.06], [0.075, 0.065, 0.07], '#7c8a4a', 0.05)
      ],
      0.032,
      { box: [-0.2, -0.16, 0.3, 0.2, 0.36, 1.18], paint: skin, mt: 1.35 }
    );
    for (const s of [-1, 1]) eye(b, [s * 0.105, 0.235, 0.985], 0.034, [s, 0.2, 0.5], '#d8b13c');
  });
  for (const s of [-1, 1])
    for (const [z, o] of [
      [0.38, 0],
      [-0.42, 3.1]
    ])
      part(
        4,
        () =>
          sculpt(
            b,
            [
              ell([s * 0.68, -0.03, z + (z > 0 ? 0.06 : -0.05)], [0.3, 0.055, 0.15], '#5b7038', 0.06, {
                rot: [0, s * (z > 0 ? -0.4 : 0.4), 0]
              }),
              ell([s * 0.5, -0.02, z], [0.14, 0.09, 0.13], '#5b7038', 0.08)
            ],
            0.034,
            {
              box: [Math.min(s * 0.3, s * 1.05), -0.18, z - 0.35, Math.max(s * 0.3, s * 1.05), 0.14, z + 0.38],
              paint: skin,
              mt: 1.35
            }
          ),
        o + (s > 0 ? 3.1 : 0)
      );
}
const SNAKE = `vec3 pose(vec3 p){float k=smoothstep(1.3,.2,p.z);p.x+=sin(p.z*2.3+aA.x)*(.07+.3*k)*aA.y;p.y+=smoothstep(.7,1.3,p.z)*.16;float u=smoothstep(.35,1.5,p.z);p.y+=u*u*aA.z*.62;p.z-=u*aA.z*.34;p.x+=u*u*aA.w*.5;return p;}`;
function snake(b) {
  const R = [];
  for (let i = 0; i <= 26; i++) {
    const z = -2.6 + i * 0.15,
      w = 0.015 + 0.085 * Math.sin(Math.min(1, (i + 1) / 16) * 1.5);
    R.push([z, w, w, -w]);
  }
  R.push([1.42, 0.13, 0.09, -0.06], [1.56, 0.11, 0.075, -0.05], [1.7, 0.05, 0.05, -0.03]);
  const A = hue('#5c3422'),
    B = hue('#a97a43'),
    Y = hue('#cdb779'),
    D = hue('#24150f');
  loft(
    b,
    R,
    (s, k) => {
      const q = Math.sin(k * 1.55),
        c = mixc(A, B, sm(-0.15, 0.35, q));
      blend(c, D, (1 - sm(0.0, 0.3, Math.abs(q - 0.1))) * 0.8);
      blend(c, Y, sm(-0.1, -0.6, s));
      return c;
    },
    12
  );
  for (const s of [-1, 1]) eye(b, [s * 0.088, 0.055, 1.53], 0.026, [s, 0.3, 0.5], '#e5b32e', 1);
}
const DUCK = `vec3 pose(vec3 p){if(part.x>.5&&part.x<1.5){p.z+=sin(aA.x)*.035;float a=aA.z*smoothstep(.3,.56,p.y),c=cos(a),s=sin(a);vec2 q=vec2(p.x,p.z-.42);p.x=q.x*c+q.y*s;p.z=.42+q.y*c-q.x*s;p.y+=aA.w*.05;}if(part.x>4.5){p.y+=sin(aA.x*2.)*.02;float s=sign(p.x),a=aA.w*(.95+.55*sin(time*31.)),c=cos(a),n=sin(a);vec2 q=vec2(abs(p.x)-.2,p.y-.33);p.x=s*(.2+q.x*c-q.y*n*1.3);p.y=.33+q.x*n-q.y*n*.9+q.y*c;}return p;}`;
const duck = (B1, B2, H, K) => (b, part) => {
  const D = hue(B2),
    plum = (p, n, c) => {
      const r = Math.sin(p[2] * 34 + Math.cos(p[0] * 26) * 1.6 + p[1] * 9);
      blend(c, D, sm(0.1, 0.9, r) * 0.42);
      blend(c, hue('#efe6d2'), sm(-0.2, -0.9, n.y) * 0.55);
    };
  sculpt(
    b,
    [
      body(
        [
          [-0.62, 0.05, 0.33, 0.22],
          [-0.42, 0.2, 0.32, 0.02],
          [-0.1, 0.31, 0.36, -0.12],
          [0.2, 0.29, 0.36, -0.13],
          [0.42, 0.15, 0.33, 0.02],
          [0.5, 0.05, 0.24, 0.12]
        ],
        B1,
        0.08
      )
    ],
    0.042,
    { box: [-0.42, -0.24, -0.74, 0.42, 0.5, 0.62], paint: plum }
  );
  for (let i = 0; i < 5; i++)
    quill(
      b,
      [(i - 2) * 0.035, 0.27, -0.42],
      [(i - 2) * 0.075, 0.36, -0.78 + Math.abs(i - 2) * 0.05],
      0.11,
      [0, 1, 0],
      i % 2 ? B2 : B1
    );
  for (const s of [-1, 1])
    part(5, () => {
      for (let r = 0; r < 3; r++)
        for (let i = 0; i < 4; i++) {
          const y = 0.3 - i * 0.055,
            x = 0.235 + Math.sin(i * 0.8) * 0.07 + (2 - r) * 0.012;
          quill(
            b,
            [s * x, y, 0.24 - r * 0.16],
            [s * (x - 0.03), y + 0.015, -0.1 - r * 0.18],
            0.1,
            [s, 0.35, 0],
            (r + i) % 2 ? B2 : B1
          );
        }
    });
  part(1, () => {
    sculpt(
      b,
      [
        cap([0, 0.2, 0.32], [0, 0.54, 0.42], 0.12, 0.088, H, 0.08),
        ell([0, 0.62, 0.45], [0.135, 0.14, 0.17], H, 0.06),
        ...(K ? [ell([0, 0.37, 0.37], [0.118, 0.028, 0.118], '#efe9da', 0.012, { rot: [0.3, 0, 0] })] : [])
      ],
      0.034,
      {
        box: [-0.22, 0.02, 0.1, 0.22, 0.82, 0.7],
        paint: (p, n, c) => blend(c, D, sm(0.3, 1, Math.sin(p[1] * 60 + p[2] * 22)) * 0.12)
      }
    );
    sculpt(
      b,
      [
        ell([0, 0.585, 0.62], [0.065, 0.05, 0.1], '#d98a2c', 0.04),
        ell([0, 0.565, 0.73], [0.08, 0.022, 0.1], '#e39a38', 0.04)
      ],
      0.024,
      {
        box: [-0.12, 0.48, 0.48, 0.12, 0.68, 0.88],
        paint: (p, n, c) => blend(c, hue('#3a2412'), sm(0.8, 0.84, p[2]) * 0.5)
      }
    );
    for (const s of [-1, 1]) eye(b, [s * 0.117, 0.665, 0.51], 0.027, [s, 0.1, 0.35], '#3a2413');
  });
};
const FROG = `vec3 pose(vec3 p){if(part.x>.5&&part.x<1.5)p*=vec3(1.+aA.y*.5,1.+aA.y*.45,1.+aA.y*.35);if(part.x>3.5&&part.x<4.5){float k=aA.x*smoothstep(.1,-.32,p.z);p.z-=k*.42*part.y;p.x*=1.-k*.4;p.y-=k*.06;}p.y*=1.-aA.z*.3;return p;}`;
function frog(b, part) {
  const G = '#5d9133',
    Y = hue('#e6dfa8'),
    D = hue('#2c4f1c'),
    L = hue('#8fbf45'),
    skin = (p, n, c) => {
      const f = fleck(p[0] * 5, p[1] * 5 + 1, p[2] * 5);
      blend(c, L, sm(0.2, 1, n.y) * 0.5);
      blend(c, D, sm(0.75, 1.15, f) * 0.85 * sm(-0.1, 0.3, n.y));
      blend(c, Y, sm(0.0, -0.7, n.y));
      if (Math.abs(p[0]) < 0.024 && n.y > 0.4) blend(c, L, 0.7);
    };
  sculpt(
    b,
    [
      body(
        [
          [-0.32, 0.06, 0.19, 0.1],
          [-0.2, 0.17, 0.31, 0.06],
          [0, 0.225, 0.39, 0.05],
          [0.18, 0.22, 0.37, 0.08],
          [0.32, 0.15, 0.29, 0.13],
          [0.39, 0.05, 0.23, 0.17]
        ],
        G,
        0.05
      ),
      both([ell([0.125, 0.37, 0.17], [0.075, 0.075, 0.085], G, 0.05)])
    ],
    0.032,
    { box: [-0.3, -0.02, -0.42, 0.3, 0.52, 0.48], paint: skin, mt: 1.15 }
  );
  part(1, () =>
    sculpt(b, [ell([0, 0.16, 0.2], [0.165, 0.1, 0.145], '#e6dfa8', 0.03)], 0.036, {
      box: [-0.22, 0.02, 0.0, 0.22, 0.3, 0.4]
    })
  );
  for (const s of [-1, 1]) {
    eye(b, [s * 0.15, 0.395, 0.205], 0.055, [s, 0.25, 0.5], '#e9b83a');
    part(
      4,
      () =>
        sculpt(
          b,
          [
            cap([s * 0.16, 0.15, -0.2], [s * 0.3, 0.17, 0.03], 0.095, 0.06, G, 0.04),
            cap([s * 0.3, 0.16, 0.03], [s * 0.27, 0.045, -0.2], 0.052, 0.034, G, 0.03),
            cap([s * 0.27, 0.04, -0.2], [s * 0.37, 0.02, 0.02], 0.033, 0.024, G, 0.02),
            [-0.06, 0.0, 0.06].map(f =>
              cap([s * 0.36, 0.02, 0.0], [s * (0.4 + f), 0.015, 0.17 - Math.abs(f) * 0.4], 0.015, 0.011, G, 0.012)
            ),
            [-0.06, 0.0, 0.06].map(f =>
              ell([s * (0.4 + f), 0.016, 0.175 - Math.abs(f) * 0.4], [0.021, 0.012, 0.021], G, 0.008)
            )
          ],
          0.026,
          { box: [Math.min(s * 0.02, s * 0.54), -0.05, -0.36, Math.max(s * 0.02, s * 0.54), 0.32, 0.25], paint: skin }
        ),
      1
    );
    sculpt(
      b,
      [
        cap([s * 0.15, 0.16, 0.18], [s * 0.245, 0.1, 0.24], 0.045, 0.032, G, 0.03),
        cap([s * 0.245, 0.1, 0.24], [s * 0.22, 0.02, 0.31], 0.03, 0.022, G, 0.02),
        [-0.05, 0, 0.05].map(f =>
          cap([s * 0.22, 0.018, 0.31], [s * (0.235 + f), 0.012, 0.4 - Math.abs(f) * 0.4], 0.013, 0.012, G, 0.01)
        )
      ],
      0.026,
      { box: [Math.min(s * 0.06, s * 0.36), -0.05, 0.08, Math.max(s * 0.06, s * 0.36), 0.26, 0.46], paint: skin }
    );
  }
}
const FISH = `vec3 pose(vec3 p){float k=smoothstep(.35,-.7,p.z);p.x+=sin(p.z*3.+aA.x)*.2*k;return p;}`;
function fish(b) {
  const A = hue('#2f5a62'),
    B = hue('#7fa9a6'),
    W = hue('#e6e9d8');
  loft(
    b,
    [
      [-0.54, 0.025, 0.06, -0.05],
      [-0.3, 0.08, 0.15, -0.13],
      [0, 0.135, 0.22, -0.2],
      [0.26, 0.125, 0.18, -0.16],
      [0.44, 0.075, 0.09, -0.08],
      [0.52, 0.03, 0.03, -0.03]
    ],
    (s, k) => {
      const c = mixc(A, B, sm(0.9, -0.1, s));
      blend(c, W, sm(0.0, -0.6, s));
      blend(c, A, sm(0.6, 1, Math.sin(k * 5)) * 0.35 * sm(-0.3, 0.3, s));
      return c;
    },
    14
  );
  for (const y of [1, -1])
    for (let i = 0; i < 5; i++)
      quill(
        b,
        [0, y * 0.02, -0.46],
        [0, y * (0.05 + i * 0.068), -0.84 + Math.abs(i - 3.4) * 0.035],
        0.07,
        [1, 0, 0],
        '#d98a4a',
        { arch: 0 }
      );
  for (let i = 0; i < 5; i++)
    quill(
      b,
      [0, 0.17 + i * 0.008, 0.12 - i * 0.06],
      [0, 0.37 - i * 0.035, -0.1 - i * 0.07],
      0.08,
      [1, 0, 0],
      '#d98a4a',
      { arch: 0 }
    );
  for (const s of [-1, 1]) {
    quill(b, [s * 0.11, -0.03, 0.2], [s * 0.22, -0.12, -0.02], 0.1, [s * 0.5, 1, 0], '#d98a4a');
    eye(b, [s * 0.083, 0.045, 0.37], 0.03, [s, 0.1, 0.2], '#d9c06a');
  }
}
const HERON = `vec3 pose(vec3 p){if(part.x>6.5&&part.x<7.5){float a=aA.w*.85*smoothstep(2.4,2.66,p.y),c=cos(a),s=sin(a);vec2 q=vec2(p.x,p.z-.5);p.x=q.x*c+q.y*s;p.z=.5+q.y*c-q.x*s;}${WING('.14', '1.72')}
if(part.x>6.5&&part.x<7.5){vec3 h=vec3(0.,1.7,.3);float k=smoothstep(0.,1.3,length(p-h));p=rx(p-h,aA.z*(.55+k*1.1))+h;p.x+=aA.w*k*.5;}if(part.x>7.5){vec3 h=vec3(0.,1.45,-.1);p=rx(p-h,aA.y*1.4)+h;}return p;}`;
function heron(b, part) {
  const G = '#8fa3b3',
    G2 = '#5b6e82',
    W = '#e8e6dc',
    LG = '#b98b46',
    D = hue(G2),
    plum = (p, n, c) => {
      const r = Math.sin(p[2] * 26 + Math.cos(p[0] * 22) * 1.8 + p[1] * 8);
      blend(c, D, sm(0.1, 0.9, r) * 0.35);
      blend(c, hue(W), sm(0.0, -0.8, n.y) * 0.7);
    };
  sculpt(
    b,
    [
      body(
        [
          [-0.72, 0.05, 1.68, 1.58],
          [-0.4, 0.19, 1.8, 1.5],
          [0, 0.25, 1.92, 1.44],
          [0.28, 0.17, 1.9, 1.5],
          [0.46, 0.07, 1.86, 1.66]
        ],
        G,
        0.08
      )
    ],
    0.055,
    { box: [-0.36, 1.3, -0.86, 0.36, 2.05, 0.6], paint: plum }
  );
  for (let i = 0; i < 6; i++)
    quill(
      b,
      [(i - 2.5) * 0.03, 1.67, -0.5],
      [(i - 2.5) * 0.075, 1.52, -1.05 + Math.abs(i - 2.5) * 0.05],
      0.13,
      [0, 1, 0],
      i % 2 ? G2 : G
    );
  for (let i = 0; i < 6; i++)
    quill(b, [(b.R() - 0.5) * 0.14, 1.72, 0.38], [(b.R() - 0.5) * 0.2, 1.28 + b.R() * 0.12, 0.44], 0.045, [0, 0, 1], W);
  for (const s of [-1, 1]) {
    part(8, () =>
      sculpt(
        b,
        [
          ell([s * 0.115, 1.46, -0.06], [0.075, 0.15, 0.09], G, 0.06),
          cap([s * 0.12, 1.42, -0.07], [s * 0.13, 0.78, -0.02], 0.04, 0.024, LG, 0.04),
          ell([s * 0.13, 0.78, -0.02], [0.036, 0.05, 0.036], LG, 0.03),
          cap([s * 0.13, 0.78, -0.02], [s * 0.13, 0.03, -0.06], 0.021, 0.021, LG, 0.03),
          [-0.55, 0, 0.55].map(f =>
            cap([s * 0.13, 0.025, -0.06], [s * 0.13 + f * 0.16, 0.012, 0.15], 0.016, 0.009, LG, 0.015)
          ),
          cap([s * 0.13, 0.025, -0.06], [s * 0.13, 0.012, -0.18], 0.014, 0.008, LG, 0.015)
        ],
        0.03,
        { box: [s * 0.13 - 0.15, -0.03, -0.24, s * 0.13 + 0.15, 1.66, 0.2] }
      )
    );
    // long flight feathers under two rows of short ones
    part(5, () => {
      const E = t => [s * (0.12 + t * 1.55), 1.755, 0.28 - t * t * 0.3 + Math.sin(t * 3) * 0.05];
      for (let i = 0; i < 17; i++) {
        const t = i / 16,
          e = E(t),
          l = 0.62 + 0.22 * Math.sin(t * 2.4) - t * 0.12,
          a = t * t * 1.15;
        quill(
          b,
          [e[0], 1.735, e[2] - 0.05],
          [e[0] + s * Math.sin(a) * l, 1.7, e[2] - Math.cos(a) * l],
          0.17,
          [0, 1, 0],
          G2
        );
      }
      for (const [n, l, y, c] of [
        [12, 0.4, 1.755, G],
        [10, 0.24, 1.775, '#a3b4c1']
      ])
        for (let i = 0; i < n; i++) {
          const t = (i / (n - 1)) * 0.93,
            e = E(t),
            a = t * t * 1.0;
          quill(b, [e[0], y, e[2]], [e[0] + s * Math.sin(a) * l, y - 0.01, e[2] - Math.cos(a) * l], 0.19, [0, 1, 0], c);
        }
      for (let i = 0; i < 9; i++) b.beam(E(i / 9), E((i + 1) / 9), 0.04 - i * 0.003, G, { r2: 0.037 - i * 0.003 });
    });
  }
  part(7, () => {
    sculpt(
      b,
      [
        chain(
          [
            [0, 1.72, 0.24],
            [0, 1.86, 0.43],
            [0, 2.02, 0.5],
            [0, 2.2, 0.47],
            [0, 2.4, 0.36],
            [0, 2.57, 0.34],
            [0, 2.68, 0.42]
          ],
          [0.12, 0.085, 0.072, 0.064, 0.058, 0.056, 0.062],
          W,
          0.06
        ),
        ell([0, 2.71, 0.47], [0.078, 0.078, 0.145], W, 0.05)
      ],
      0.042,
      {
        box: [-0.18, 1.56, 0.06, 0.18, 2.86, 0.72],
        paint: (p, n, c) => {
          if (p[1] > 2.735 || (p[1] < 2.5 && Math.abs(p[0]) < 0.02 && n.z > 0.5 && Math.sin(p[1] * 42) > 0))
            blend(c, hue('#26303a'), 0.8);
        }
      }
    );
    sculpt(b, [cap([0, 2.7, 0.54], [0, 2.63, 1.08], 0.036, 0.006, '#dc9a34', 0.02)], 0.024, {
      box: [-0.08, 2.56, 0.46, 0.08, 2.78, 1.12]
    });
    for (const s of [-1, 1]) {
      quill(b, [s * 0.03, 2.77, 0.4], [s * 0.06, 2.7, -0.02], 0.035, [0, 1, 0], '#26303a');
      eye(b, [s * 0.066, 2.725, 0.545], 0.02, [s, 0.1, 0.4], '#f0c83e');
    }
  });
}
const BAT = `vec3 pose(vec3 p){${WING('.06', '0.')}return p;}`;
function bat(b, part) {
  sculpt(
    b,
    [
      ell([0, 0, -0.02], [0.085, 0.085, 0.19], '#3d2f3d', 0.05),
      ell([0, 0.045, 0.17], [0.075, 0.07, 0.085], '#4d3b46', 0.05),
      ell([0, 0.03, 0.25], [0.035, 0.03, 0.04], '#5d454c', 0.03),
      both([cap([0.045, 0.09, 0.16], [0.075, 0.19, 0.15], 0.034, 0.008, '#6a4f58', 0.02, { flat: 1 })])
    ],
    0.026,
    {
      box: [-0.16, -0.14, -0.28, 0.16, 0.24, 0.33],
      paint: (p, n, c) => blend(c, hue('#7a5f66'), sm(0.2, 1.4, fleck(p[0] * 26, p[1] * 26, p[2] * 26)) * 0.4)
    }
  );
  for (const s of [-1, 1]) eye(b, [s * 0.034, 0.065, 0.238], 0.012, [s * 0.4, 0.1, 1], '#120c0c');
  // skin stretched between long finger bones, hollowed at the edge
  for (const s of [-1, 1])
    part(5, () => {
      const W = [s * 0.36, 0.035, 0.21],
        root = [s * 0.06, 0.02, 0.1],
        F = [
          [0.86, 0.02],
          [0.7, -0.24],
          [0.43, -0.32],
          [0.07, -0.2]
        ].map(p => [p[0] * s, 0, p[1]]),
        a = [],
        tri = (...q) => (s > 0 ? a.push(...q[0], ...q[1], ...q[2]) : a.push(...q[0], ...q[2], ...q[1])),
        L = (p, q, t) => p.map((v, i) => v + (q[i] - v) * t),
        o3 = [root, W];
      const fan = (O, p, q, dip) => {
        const n = 6,
          rim = t => {
            const m = L(p, q, t),
              k = Math.sin(t * Math.PI) * dip;
            return L(m, O, k);
          };
        for (let i = 0; i < n; i++) {
          const A = rim(i / n),
            B = rim((i + 1) / n),
            A1 = L(O, A, 0.5),
            B1 = L(O, B, 0.5);
          A1[1] += 0.02 * Math.sin((i / n) * Math.PI);
          B1[1] += 0.02 * Math.sin(((i + 1) / n) * Math.PI);
          tri(O, A1, B1);
          tri(A1, A, B);
          tri(A1, B, B1);
        }
      };
      fan(W, F[0], F[1], 0.2);
      fan(W, F[1], F[2], 0.22);
      fan(W, F[2], F[3], 0.2);
      fan(root, W, F[3], 0);
      ink(b, 0, () => {
        raw(b, a, '#5d3f50', { vary: 0.05 });
        b.beam(root, W, 0.018, '#3d2f3d', { r2: 0.013 });
        for (const f of F.slice(0, 3)) b.beam(W, f, 0.011, '#3d2f3d', { r2: 0.004 });
      });
    });
}
function dragonfly(b, part) {
  b.beam([0, 0, 0.1], [0, 0.02, -0.5], 0.035, '#3aa6a0', { r2: 0.018, seg: 5 });
  b.blob(0.07, '#2f7f86', 0, 0.01, 0.08, [1, 1, 1.4], { d: 1, rough: 0.03 });
  b.blob(0.06, '#e2604a', 0, 0.02, 0.2, [1.3, 0.9, 0.8], { d: 1, rough: 0, glow: 0.3 });
  for (const s of [-1, 1])
    for (const z of [0.1, -0.02])
      part(5, () =>
        ink(b, 0.15, () => {
          const a = [
            s * 0.04,
            0.04,
            z,
            s * 0.3,
            0.04,
            z + 0.08,
            s * 0.5,
            0.04,
            z + 0.02,
            s * 0.04,
            0.04,
            z,
            s * 0.5,
            0.04,
            z + 0.02,
            s * 0.3,
            0.04,
            z - 0.06
          ];
          raw(
            b,
            s > 0
              ? a
              : [a.slice(0, 3), a.slice(6, 9), a.slice(3, 6), a.slice(9, 12), a.slice(15, 18), a.slice(12, 15)].flat(),
            '#cfeee9',
            { glow: 0.15 }
          );
        })
      );
}
const FLIT = `vec3 pose(vec3 p){${WING('.04', '.04')}return p;}`;
function moth(b, part) {
  b.blob(0.045, '#d8c29a', 0, 0.03, 0, [1, 1, 2], { d: 1, rough: 0.05 });
  for (const s of [-1, 1])
    part(5, () =>
      ink(b, 0.25, () => {
        const a = [
          s * 0.04,
          0.04,
          0.07,
          s * 0.27,
          0.04,
          0.12,
          s * 0.2,
          0.04,
          -0.06,
          s * 0.04,
          0.04,
          0.02,
          s * 0.2,
          0.04,
          -0.06,
          s * 0.1,
          0.04,
          -0.16
        ];
        raw(
          b,
          s > 0
            ? a
            : [a.slice(0, 3), a.slice(6, 9), a.slice(3, 6), a.slice(9, 12), a.slice(15, 18), a.slice(12, 15)].flat(),
          '#f0dcb0',
          { glow: 0.25 }
        );
      })
    );
}
// a small owl: 1 = head, 2 = eyelids, 6 = wings. aA = head turn, head tilt, eyes open, wings out
const OWL = `vec3 pose(vec3 p){float t=part.x;if(t>1.5&&t<2.5){vec3 h=vec3(part.y*.083,.585,.135);p=rx(p-h,-aA.z*2.35)+h;}
if(t>.5&&t<2.5){vec3 h=vec3(0.,.46,.0),o=p-h;float c=cos(aA.y),s=sin(aA.y);o.xy=vec2(o.x*c-o.y*s,o.x*s+o.y*c);c=cos(aA.x);s=sin(aA.x);p=h+vec3(o.x*c+o.z*s,o.y,o.z*c-o.x*s);}
if(t>5.5){float s=sign(p.x),a=aA.w*1.25,c=cos(a),n=sin(a);vec2 q=vec2(abs(p.x)-.15,p.y-.42);p.x=s*(.15+q.x*c-q.y*n);p.y=.42+q.x*n+q.y*c;}p.xz*=1.+aA.w*.12;return p;}`;
function owl(b, part) {
  const B1 = '#7d5f46',
    D = hue('#4a3527'),
    W = hue('#d9c7a4'),
    bars = (p, n, c) => {
      const r = Math.sin(p[1] * 46 + Math.sin(p[0] * 40) * 1.4),
        f = sm(0.05, 0.16, p[2]);
      blend(c, W, f * 0.85);
      blend(c, D, sm(0.35, 0.9, r) * (0.3 + f * 0.45));
      blend(c, W, sm(0.75, 1.05, fleck(p[0] * 13, p[1] * 13, p[2] * 13) * 0.7) * 0.35 * (1 - f));
    };
  sculpt(
    b,
    [ell([0, 0.25, 0], [0.175, 0.25, 0.165], B1, 0.05), ell([0, 0.1, -0.05], [0.12, 0.1, 0.12], B1, 0.05)],
    0.026,
    { box: [-0.24, -0.04, -0.24, 0.24, 0.54, 0.22], paint: bars, grain: 2 }
  );
  for (let i = 0; i < 5; i++)
    quill(
      b,
      [(i - 2) * 0.025, 0.12, -0.13],
      [(i - 2) * 0.045, -0.12 + Math.abs(i - 2) * 0.012, -0.2],
      0.06,
      [0, 0.3, -1],
      i % 2 ? '#5d4532' : '#7d5f46'
    );
  for (const s of [-1, 1]) {
    sculpt(
      b,
      [
        ell([s * 0.075, 0.02, 0.09], [0.035, 0.03, 0.05], '#c79a4a', 0.02),
        [-0.03, 0, 0.03].map(q =>
          cap([s * 0.075 + q, 0.02, 0.11], [s * 0.075 + q * 1.3, -0.005, 0.165], 0.014, 0.006, '#3b2f28', 0.01)
        )
      ],
      0.014,
      { box: [s * 0.075 - 0.07, -0.03, 0.02, s * 0.075 + 0.07, 0.07, 0.19] }
    );
    part(6, () => {
      sculpt(b, [ell([s * 0.165, 0.27, -0.03], [0.045, 0.18, 0.12], '#66503b', 0.03)], 0.024, {
        box: [Math.min(s * 0.09, s * 0.24), 0.05, -0.2, Math.max(s * 0.09, s * 0.24), 0.49, 0.12],
        paint: bars,
        grain: 2
      });
      for (let i = 0; i < 5; i++)
        quill(
          b,
          [s * 0.185, 0.3 - i * 0.03, 0.02 - i * 0.03],
          [s * 0.185, 0.05 + i * 0.012, -0.06 - i * 0.035],
          0.055,
          [s, 0, 0],
          i % 2 ? '#4f3b2c' : '#7a5d45'
        );
    });
  }
  part(1, () => {
    const disc = (p, n, c) => {
      bars(p, n, c);
      for (const s of [-1, 1]) {
        const d = Math.hypot(p[0] - s * 0.078, p[1] - 0.582);
        if (p[2] > 0.05) {
          blend(c, hue('#cdb48a'), sm(0.115, 0.095, d));
          blend(c, D, (1 - sm(0.0, 0.016, Math.abs(d - 0.108))) * 0.8);
          blend(c, hue('#a2815c'), sm(0.075, 0.05, d) * 0.5);
        }
      }
    };
    sculpt(
      b,
      [
        ell([0, 0.57, 0.01], [0.185, 0.15, 0.155], B1, 0.05),
        both([
          cap([0.1, 0.67, 0.03], [0.165, 0.79, 0.0], 0.035, 0.008, '#5a4331', 0.05),
          ell([0.078, 0.582, 0.115], [0.085, 0.085, 0.05], '#cdb48a', 0.03)
        ])
      ],
      0.0225,
      { box: [-0.24, 0.38, -0.2, 0.24, 0.84, 0.22], paint: disc, grain: 2 }
    );
    sculpt(b, [cap([0, 0.56, 0.16], [0, 0.515, 0.185], 0.022, 0.006, '#3d3226', 0.01)], 0.012, {
      box: [-0.04, 0.48, 0.11, 0.04, 0.6, 0.22]
    });
    for (const s of [-1, 1]) eye(b, [s * 0.083, 0.585, 0.135], 0.054, [s * 0.16, 0.0, 1], '#f0a52c');
  });
  for (const s of [-1, 1])
    part(
      2,
      () =>
        b.add(
          new THREE.SphereGeometry(0.0625, 20, 14, 0, Math.PI),
          '#6a4f3a',
          [s * 0.083, 0.585, 0.135],
          [0, 0, 0],
          [1, 1, 1],
          0,
          0,
          0.02
        ),
      s
    );
}
const STILL = 'vec3 pose(vec3 p){return p;}';
function leaf(b) {
  const sh = sheet([
    [
      [-0.07, 0.02, 0.17],
      [0.07, 0.02, 0.17]
    ],
    [
      [-0.07, 0, 0.05],
      [0.07, 0, 0.05]
    ],
    [
      [-0.07, 0.0, -0.07],
      [0.07, 0, -0.07]
    ],
    [
      [-0.07, 0.05, -0.18],
      [0.07, 0.05, -0.18]
    ]
  ]);
  leafOn(b, sh, 0.5, 0, 0, 1, (0.5 * sh.wid) / sh.len, new THREE.Color('#b8702f'), {
    nu: 4,
    nv: 7,
    fold: 0.3,
    wave: 0.05,
    twist: 0.25,
    sway: 0
  });
  b.beam([0, 0.02, 0.17], [0.01, 0.04, 0.24], 0.006, '#6d4a28');
}

export const gatorHerd = (scene, n) => herd(scene, 313, n, 0.045, GATOR, gator);
export function makeLife(scene, W, lamps) {
  // ---- where animals can go: a one-unit chart of open water, split into connected pools
  const N = 110,
    HF = N / 2,
    at = (x, z) => {
      const i = Math.floor(x + HF),
        j = Math.floor(z + HF);
      return i < 0 || j < 0 || i >= N || j >= N ? -1 : j * N + i;
    },
    tv = new THREE.Vector3();
  // everything that stands in the water at swimming height, measured from its own shape (pads and boardwalks can be passed)
  const solid = [];
  for (const o of W.items) {
    if (
      /^(lily-s|lily-drift|walk|stair|bridge|dock|board|rope|stilt|pier|plank)/.test(o.k) ||
      W.heightAt(o.x, o.z) > 0.15
    )
      continue;
    const M = W.made[o.k] || W.made[o.k + '~'];
    if (!M) continue;
    const P = M.g.geo.attributes.position.array,
      C = Math.cos(o.a),
      D = Math.sin(o.a),
      seen = new Set();
    for (let i = 0; i < P.length; i += 3) {
      const y = P[i + 1] * o.s + o.y;
      if (y < -0.45 || y > 0.8) continue;
      const x = o.x + (P[i] * C + P[i + 2] * D) * o.s,
        z = o.z + (P[i + 2] * C - P[i] * D) * o.s,
        k = Math.round(x * 2) * 4096 + Math.round(z * 2);
      if (seen.has(k)) continue;
      seen.add(k);
      solid.push({ x, z });
    }
  }
  const wall = new Map();
  for (const q of solid) {
    const k = Math.floor(q.x / 2) * 4096 + Math.floor(q.z / 2);
    (wall.get(k) || wall.set(k, []).get(k)).push(q);
  }
  const blocked = (x, z, r) => {
    const a = Math.floor(x / 2),
      b = Math.floor(z / 2);
    for (let i = -1; i < 2; i++)
      for (let j = -1; j < 2; j++)
        for (const q of wall.get((a + i) * 4096 + b + j) || []) if (Math.hypot(q.x - x, q.z - z) < r) return true;
    return false;
  };
  const chart = (deep, r) => {
    const m = new Int16Array(N * N);
    for (let j = 1; j < N - 1; j++)
      for (let i = 1; i < N - 1; i++) {
        const x = i + 0.5 - HF,
          z = j + 0.5 - HF;
        if (W.heightAt(x, z) > deep) continue;
        tv.set(x, 0.15, z);
        if (W.collide(tv, r) || blocked(x, z, r * 0.95)) continue;
        if (lamps.some(l => Math.hypot(l.p.x - x, l.p.z - z) < r * 1.6 + 0.9)) continue;
        m[j * N + i] = -1;
      }
    let id = 0;
    const big = [0];
    for (let s = 0; s < N * N; s++)
      if (m[s] === -1) {
        id++;
        const q = [s];
        m[s] = id;
        for (let h = 0; h < q.length; h++)
          for (const d of [1, -1, N, -N])
            if (m[q[h] + d] === -1) {
              m[q[h] + d] = id;
              q.push(q[h] + d);
            }
        big.push(q);
      }
    return {
      m,
      big,
      ok: (x, z) => {
        const k = at(x, z);
        return k >= 0 && m[k] > 0;
      }
    };
  };
  const deep = chart(-0.72, 1.15),
    shal = chart(-0.3, 0.7);
  const prev = new Int32Array(N * N);
  function route(C, x, z) {
    const s = at(x, z);
    if (s < 0 || !C.m[s]) return null;
    const pool = C.big[C.m[s]];
    let t = s;
    for (let k = 0; k < 12; k++) {
      const c = pool[Math.floor(Math.random() * pool.length)],
        d = Math.hypot((c % N) - (s % N), Math.floor(c / N) - Math.floor(s / N));
      if (d > 9 && d < 42) {
        t = c;
        break;
      }
    }
    if (t === s) return null;
    prev.fill(-1);
    prev[s] = s;
    const q = [s];
    for (let h = 0; h < q.length && prev[t] < 0; h++)
      for (const d of [1, -1, N, -N, N + 1, N - 1, 1 - N, -N - 1]) {
        const k = q[h] + d;
        if (C.m[k] > 0 && prev[k] < 0) {
          prev[k] = q[h];
          q.push(k);
        }
      }
    const p = [];
    for (let k = t, n = 0; k !== s; k = prev[k], n++)
      if (n % 2 === 0) p.push([(k % N) + 0.5 - HF, Math.floor(k / N) + 0.5 - HF]);
    return p.reverse();
  }
  const settle = (C, c, r, min = 60) => {
    const x = wx(c),
      z = wx(r);
    let best = null,
      bd = 9e9;
    C.big.forEach((q, i) => {
      if (!i || q.length < min) return;
      for (const k of q) {
        const a = (k % N) + 0.5 - HF,
          b = Math.floor(k / N) + 0.5 - HF,
          d = Math.hypot(a - x, b - z);
        if (d < bd) {
          bd = d;
          best = [a, b];
        }
      }
    });
    return best || [x, z];
  };
  // swim along a route, turning like something with weight
  function swim(o, dt, sp, turn, C, aim) {
    if (!aim) {
      if (!o.path || o.i >= o.path.length) {
        o.path = route(C, o.x, o.z);
        o.i = 0;
        if (!o.path) {
          const p = settle(C, o.x / S + 18, o.z / S + 18, 1);
          aim = p;
        }
      }
      if (o.path) {
        while (o.i < o.path.length && Math.hypot(o.path[o.i][0] - o.x, o.path[o.i][1] - o.z) < 2.4) o.i++;
        aim = o.path[Math.min(o.i, o.path.length - 1)];
      }
    }
    let e = wrap(Math.atan2(aim[0] - o.x, aim[1] - o.z) - o.yaw);
    // feel ahead with the nose: ease off and swing to the open side
    if (o.reach && o.y > -0.9) {
      const bad = (a, r) => {
          const x = o.x + Math.sin(o.yaw + a) * r,
            z = o.z + Math.cos(o.yaw + a) * r;
          return blocked(x, z, 0.55) || W.heightAt(x, z) > -0.12;
        },
        L = bad(0.3, o.reach) + bad(0.22, o.reach * 1.35),
        R = bad(-0.3, o.reach) + bad(-0.22, o.reach * 1.35),
        M = bad(0, o.reach * 1.25);
      if (L || R || M) {
        e = cl(e + (R - L) * 0.7 + (M && L === R ? (e >= 0 ? 0.8 : -0.8) : 0), -1.6, 1.6);
        sp *= 0.55;
      }
    }
    o.w += (cl(e * 1.7, -turn, turn) - o.w) * damp(2.6, dt);
    o.yaw += o.w * dt;
    o.v += (sp * (1 - Math.min(0.82, Math.abs(e) * 0.62)) - o.v) * damp(1.5, dt);
    const nx = o.x + Math.sin(o.yaw) * o.v * dt,
      nz = o.z + Math.cos(o.yaw) * o.v * dt;
    if (C.ok(nx, nz) || !C.ok(o.x, o.z)) {
      o.x = nx;
      o.z = nz;
      o.jam = Math.max(0, (o.jam || 0) - dt);
    } else {
      if (C.ok(nx, o.z)) o.x = nx;
      else if (C.ok(o.x, nz)) o.z = nz;
      o.jam = (o.jam || 0) + dt;
      if (o.jam > 1.4) {
        o.jam = 0;
        o.path = null;
      }
    }
    o.ph += dt * (1.1 + o.v * 1.5);
    o.turn = (o.turn || 0) + (cl(o.w / Math.max(1.2, o.v), -0.16, 0.16) - (o.turn || 0)) * damp(3, dt);
    return e;
  }
  // ---- rings on the water
  const RN = 170,
    rg = new THREE.InstancedBufferGeometry(),
    pl = new THREE.PlaneGeometry(2, 2);
  pl.rotateX(-Math.PI / 2);
  rg.index = pl.index;
  rg.setAttribute('position', pl.attributes.position);
  const ra = new THREE.InstancedBufferAttribute(new Float32Array(RN * 4).fill(-99), 4),
    rb = new THREE.InstancedBufferAttribute(new Float32Array(RN * 2).fill(1), 2);
  rg.setAttribute('r', ra);
  rg.setAttribute('q', rb);
  rg.instanceCount = RN;
  let ri = 0;
  const rm = new THREE.Mesh(
    rg,
    new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      uniforms: U,
      vertexShader: `uniform float time;attribute vec4 r;attribute vec2 q;varying vec2 u;varying float a,k;varying vec3 vW;void main(){a=clamp((time-r.z)/q.x,0.,1.);float e=1.-pow(1.-a,2.4);u=position.xz;k=q.y;float s=time<r.z?0.:r.w*(.15+.85*e);vW=vec3(r.x+position.x*s,.025,r.y+position.z*s);gl_Position=projectionMatrix*viewMatrix*vec4(vW,1.);}`,
      fragmentShader: `uniform vec3 sky,eye;uniform vec4 L[14];uniform vec3 C[14];varying vec2 u;varying float a,k;varying vec3 vW;void main(){float d=length(u);if(d>1.)discard;float g=smoothstep(.16,0.,abs(d-.84))+smoothstep(.1,0.,abs(d-.52))*.4;float l=clamp(1.-length(L[0].xyz-vW)/L[0].w,0.,1.);vec3 c=(sky*.42+C[0]*l*l*.35)*g*k*(1.-a)*(1.-a)*exp(-length(eye-vW)*.02);gl_FragColor=vec4(c,1.);}`
    })
  );
  rm.frustumCulled = false;
  rm.renderOrder = 2;
  scene.add(rm);
  const ring = (x, z, s = 1, life = 1.8, k = 1) => {
    ra.array.set([x, z, U.time.value, s], ri * 4);
    rb.array.set([life, k], ri * 2);
    ri = (ri + 1) % RN;
    ra.needsUpdate = rb.needsUpdate = true;
  };
  const drops = [];
  const splash = (x, z, s = 1) => {
    ring(x, z, 1.5 * s, 1.5, 1.3);
    ring(x, z, 2.6 * s, 2.4);
    for (let i = 0; i < 9 * s && drops.length < 90; i++) {
      const a = Math.random() * TAU,
        v = rnd(0.6, 2.2) * Math.sqrt(s);
      drops.push({
        p: new THREE.Vector3(x, 0.1, z),
        v: new THREE.Vector3(Math.cos(a) * v, rnd(2, 4.6) * Math.sqrt(s), Math.sin(a) * v),
        s: rnd(0.1, 0.2)
      });
    }
  };

  // ---- gators
  const gs = [
    [22.3, 9, 0.8],
    [25.6, 16.5, 0.72],
    [28.6, 26, 0.78],
    [11.5, 22, 0.7],
    [17.5, 23, 1.02, 1],
    [15, 29, 0.74]
  ].map(([c, r, s, king], i) => {
    const [x, z] = settle(deep, c, r, 200);
    return {
      x,
      z,
      s,
      reach: 2.8 * s,
      king: king || 0,
      yaw: Math.random() * 6.28,
      v: 0,
      w: 0,
      ph: i * 2,
      y: -0.14,
      yT: -0.14,
      lift: 0,
      jaw: 0,
      mode: 'swim',
      t: 0,
      cool: 4 + i,
      wake: 0,
      rest: rnd(8, 20),
      eye: 0,
      hot: 0
    };
  });
  const GH = herd(scene, 311, gs.length, 0.045, GATOR, gator),
    tail = { v: new THREE.Vector3() };
  // the same bend as the shader, for the eyes and the snout
  const joint = (g, lx, ly, lz, out) => {
    const a = -g.jaw * 0.62,
      c = Math.cos(a),
      s = Math.sin(a),
      y0 = ly - HINGE[0],
      z0 = lz - HINGE[1];
    let y = y0 * c - z0 * s + HINGE[0],
      z = y0 * s + z0 * c + HINGE[1];
    const f = smooth((z + 1.6) / 3.5);
    y += g.lift * f * 1.5;
    const x = lx + Math.sin(z * 1.15 + g.ph) * g.amp * 0.05 + g.turn * z * z * 0.5,
      C = Math.cos(g.yaw),
      D = Math.sin(g.yaw);
    return out.set(g.x + (x * C + z * D) * g.s, g.y + y * g.s, g.z + (z * C - x * D) * g.s);
  };
  const snout = new THREE.Vector3();
  // under water a gator can come up somewhere closer: 11 to 17 units from you, never beside another
  const pool = deep.big
    .filter(Array.isArray)
    .flatMap(l => [...l])
    .map(k => [(k % 110) + 0.5 - 55, Math.floor(k / 110) + 0.5 - 55]);
  // where you will be in a moment, so a fierce gator can cut you off
  const lead = { x: 0, z: 0, vx: 0, vz: 0, px: 0, pz: 0 };
  function rise(g, m) {
    const cx = m.x + lead.vx * 1.5,
      cz = m.z + lead.vz * 1.5;
    for (let i = 0; i < 80; i++) {
      const [x, z] = pool[Math.floor(Math.random() * pool.length)],
        q = Math.hypot(x - m.x, z - m.z);
      if (
        q < 8 ||
        Math.hypot(x - cx, z - cz) > 11 + i * 0.1 ||
        gs.some(o => o !== g && Math.hypot(o.x - x, o.z - z) < 6)
      )
        continue;
      g.x = x;
      g.z = z;
      g.y = -1.5;
      g.v = 0;
      g.yaw = Math.atan2(m.x - x, m.z - z);
      return;
    }
  }
  function gators(dt, X) {
    const m = X.me;
    if (dt > 0) {
      const a = (m.x - lead.px) / dt,
        b = (m.z - lead.pz) / dt,
        k = Math.hypot(a, b) < 30 ? damp(5, dt) : 0;
      lead.vx += (a - lead.vx) * k;
      lead.vz += (b - lead.vz) * k;
      lead.px = m.x;
      lead.pz = m.z;
    }
    gs.forEach((g, i) => {
      g.t += dt;
      g.cool = Math.max(0, g.cool - dt);
      const dx = m.x - g.x,
        dz = m.z - g.z,
        d = Math.hypot(dx, dz),
        F = X.fierce,
        A = X.rage || 0,
        prey = X.hunt && m.y < (F ? 3.6 + A * 1.1 : 3.4);
      let sp = 1.5,
        turn = 0.8,
        aim = null,
        yT = -0.14,
        lift = 0,
        jaw = 0,
        kl = 3,
        kj = 5;
      const go = q => {
        g.mode = q;
        g.t = 0;
      };
      if (g.mode === 'swim') {
        g.rest -= dt;
        if (g.rest < 0) {
          go('rest');
          g.rest = rnd(5, 10);
        }
        if (F) {
          g.rest = 5;
          const q = A > 0.3 && i % 2 === 0 && X.guard,
            h = q ? Math.hypot(q.x - g.x, q.z - g.z) : 0;
          if (q && h < 30) {
            sp = h > 3 ? 5 + A * 5 : 1.2;
            turn = 2.4;
            if (h > 2) aim = [q.x, q.z];
          } else if (d < 26 && d > 5) {
            sp = 4.5 + A * 4;
            turn = 2;
            aim = [m.x, m.z];
          } else if (d >= 26) go('sink');
        }
        if (
          g.mode === 'swim' &&
          prey &&
          d < (F ? 20 + A * 6 : 12.5) &&
          !g.cool &&
          gs.filter(o => o !== g && /stalk|rear|snap/.test(o.mode)).length < (F ? 2 + Math.floor(A * 2.9) : 1)
        ) {
          go('stalk');
          X.on('stalk', g);
        }
      } else if (g.mode === 'rest') {
        sp = 0;
        yT = -0.34;
        g.rest -= dt;
        if (g.t > 2 && g.t < 3.6) {
          jaw = 0.75;
          kj = 2.4;
        }
        if (g.rest < 0) {
          go('swim');
          g.rest = rnd(14, 34);
        }
        if (prey && d < 9 && !g.cool) {
          go('stalk');
          X.on('stalk', g);
        }
      } else if (g.mode === 'stalk') {
        sp = F ? 6.5 + A * 5 : 2.7;
        turn = F ? 2.4 + A * 1.4 : 1.5;
        yT = -0.38;
        {
          const u = F ? Math.min(0.9, d / 12) * (0.4 + A * 0.6) : 0;
          aim = [m.x + lead.vx * u, m.z + lead.vz * u];
        }
        joint(g, 0, 0.2, 3.1, snout);
        const r = Math.hypot(m.x - snout.x, m.z - snout.z);
        if (!prey || d > (F ? 28 : 16) || g.t > 10) {
          go('swim');
          g.cool = F ? 0.8 : 5;
          g.path = null;
        } else if (r < (F ? 3.6 + A * 0.8 : 2.5) && g.t > (F ? 0.5 - A * 0.3 : 1.3)) {
          go('rear');
          X.on('rear', g);
        } else if (r < 1.2) sp = 0.3;
      } else if (g.mode === 'rear') {
        sp = 0.5;
        turn = 2;
        aim = [m.x, m.z];
        yT = -0.05;
        lift = 0.4;
        jaw = 1;
        kl = 4;
        kj = 6;
        if (g.t > (F ? 0.5 - A * 0.2 : 0.8)) {
          go('snap');
          g.hit = 0;
          joint(g, 0, 0, 2.2, snout);
          splash(snout.x, snout.z, 2);
        }
      } else if (g.mode === 'snap') {
        sp = 6.5;
        turn = 0.5;
        aim = [m.x, m.z];
        yT = 0.1;
        lift = 1.15;
        kl = 11;
        jaw = g.t < 0.2 ? 1 : 0;
        kj = g.t < 0.2 ? 9 : 26;
        if (g.t > 0.2 && !g.hit) {
          g.hit = 1;
          joint(g, 0, 0.1, 2.6, snout);
          X.on(snout.distanceTo(m) < 2.7 * Math.max(0.85, g.s) && prey ? 'bite' : 'miss', g);
        }
        if (g.t > 0.5) {
          go('sink');
          splash(g.x + Math.sin(g.yaw) * 1.6, g.z + Math.cos(g.yaw) * 1.6, 1.6);
        }
      } else if (g.mode === 'sink') {
        sp = 1.2;
        yT = -1.25;
        if (F && g.t > 1.5 && g.y < -1) {
          if (d > 14) rise(g, m);
          go('swim');
          g.cool = rnd(0.9, 2) * (1 - A * 0.75);
          g.path = null;
        } else if (g.t > 3.4) {
          go('swim');
          g.cool = rnd(14, 20);
          g.path = null;
        }
      } else if (g.mode === 'flee') {
        sp = 3.4;
        turn = 1.6;
        yT = -1.25;
        if (g.t > 4.5) {
          go('swim');
          g.cool = F ? rnd(2.5, 4) * (1 - A * 0.5) : rnd(12, 18);
        }
      }
      if (!X.hunt && d < 11 && m.y < 7 && X.pace < 0.8 && !g.cool && /swim|rest/.test(g.mode)) {
        aim = [m.x, m.z];
        sp = d > 6.5 ? 0.8 : 0.2;
        turn = 1.3;
        yT = -0.08;
        g.path = null;
        g.seen = 1;
      } else g.seen = 0;
      if (X.others && X.others.some(o => Math.hypot(o[0] - g.x, o[1] - g.z) < 4.6)) yT = -1.6;
      if (gs.some((o, j) => j < i && Math.hypot(o.x - g.x, o.z - g.z) < 3.6 * (o.s + g.s)) && /swim|rest/.test(g.mode))
        yT = -1.5; // one passes under the other
      if (sp > 0) swim(g, dt, sp, turn, deep, aim);
      else {
        g.v += -g.v * damp(1.2, dt);
        g.w += -g.w * damp(3, dt);
        g.yaw += g.w * dt;
        const a = g.x + Math.sin(g.yaw) * g.v * dt,
          b = g.z + Math.cos(g.yaw) * g.v * dt;
        if (deep.ok(a, b)) {
          g.x = a;
          g.z = b;
        }
        g.ph += dt * 0.8;
        g.turn = (g.turn || 0) * (1 - damp(2, dt));
      }
      g.y += (yT - g.y) * damp(g.mode === 'snap' ? 9 : 1.9, dt);
      g.lift += (lift - g.lift) * damp(kl, dt);
      g.jaw += (jaw - g.jaw) * damp(kj, dt);
      g.amp = (g.amp || 0) + (cl(0.12 + g.v * 0.22, 0.12, 0.75) - (g.amp || 0)) * damp(2.5, dt);
      g.hot += ((/stalk|rear|snap/.test(g.mode) ? 1 : 0) - g.hot) * damp(3, dt);
      g.wake += g.v * dt + dt * 0.12;
      if (g.wake > 1.05 && g.y > -0.6) {
        g.wake = 0;
        const f = 2.6 * g.s;
        ring(g.x + Math.sin(g.yaw) * f, g.z + Math.cos(g.yaw) * f, 1.25 * g.s, 2, 0.5 + g.v * 0.16);
        const k = -3.2 * g.s;
        ring(g.x + Math.sin(g.yaw) * k, g.z + Math.cos(g.yaw) * k, 0.95 * g.s, 1.6, 0.5);
      }
      GH.set(
        i,
        g.x,
        g.y + Math.sin(U.time.value * 0.9 + i * 2) * 0.025,
        g.z,
        g.yaw,
        0,
        -g.w * 0.1,
        g.s,
        [g.ph, g.amp, g.jaw, g.lift],
        [g.turn, g.king, 0, 0]
      );
    });
    GH.flush();
  }

  // ---- turtles, snakes, a family of ducks
  const small = (list, C, o) =>
    list.map(([c, r, s], i) => {
      const [x, z] = settle(C, c, r, 340);
      return { x, z, s, reach: 0.8, yaw: Math.random() * 6, v: 0, w: 0, ph: i * 2.2, y: o.y, tuck: 0, wake: 0, amp: 1 };
    });
  const ts = small(
      [
        [9, 13, 0.9],
        [18, 21, 1.05],
        [12, 26, 0.85],
        [26, 11, 0.9]
      ],
      shal,
      { y: 0.02 }
    ),
    TH = herd(scene, 77, ts.length, 0.025, PADDLE, turtle);
  const ns = small(
      [
        [15, 5, 1],
        [21, 28, 0.9]
      ],
      shal,
      { y: 0.03 }
    ),
    NH = herd(scene, 78, ns.length, 0.02, SNAKE, snake);
  const ma = small([[17, 11, 1.05]], shal, { y: 0.02 })[0],
    trail = [],
    kids = Array.from({ length: 5 }, (_, i) => ({ x: ma.x, z: ma.z, yaw: 0, o: Math.random() * 9 })),
    DH = herd(scene, 79, 1, 0.025, DUCK, duck('#8d6f55', '#6b5344', '#2f7a5c', 1)),
    KH = herd(scene, 80, kids.length, 0.03, DUCK, duck('#ecc75a', '#d9ab48', '#f1d06a', 0));
  for (let i = 0; i < 60; i++) trail.push([ma.x, ma.z, 0]);
  function swimmers(dt, X) {
    const m = X.me,
      seen = (o, r) => (X.pace < 0.8 && Math.hypot(m.x - o.x, m.y * 0.8, m.z - o.z) < r ? 1 : 0),
      ease1 = (a, b, k, dt) => (a || 0) + (b - (a || 0)) * damp(k, dt),
      turnTo = (o, lim) => cl(wrap(Math.atan2(m.x - o.x, m.z - o.z) - o.yaw), -lim, lim),
      near = o => (m.y < 2.6 ? Math.hypot(m.x - o.x, m.z - o.z) : 99);
    const wakeOf = (o, s) => {
      o.wake += o.v * dt;
      if (o.wake > 0.8) {
        o.wake = 0;
        if (o.y > -0.3) ring(o.x + Math.sin(o.yaw) * s * 0.6, o.z + Math.cos(o.yaw) * s * 0.6, s, 1.5, 0.5);
      }
    };
    ts.forEach((o, i) => {
      const n = near(o),
        shy = !o.shell && (n < 1.1 || (n < 2.8 && X.pace > 0.75));
      if (shy) o.hid = 3;
      o.hid = Math.max(0, (o.hid || 0) - dt);
      o.shell = Math.max(0, (o.shell || 0) - dt);
      const cu = !o.hid && !o.shell ? seen(o, 8) : 0;
      swim(o, dt, o.hid ? 1.5 : o.shell || cu ? 0.06 : 0.65, cu ? 0.5 : 0.7, shal);
      if (o.shell) o.yaw += dt * 0.8 * smooth(o.shell);
      o.up = ease1(o.up, cu, 2.2, dt);
      o.look = ease1(o.look, cu ? turnTo(o, 1.15) : 0, 3, dt);
      o.tuck += ((o.hid > 2.2 || o.shell ? 1 : 0) - o.tuck) * damp(o.shell ? 14 : 5, dt);
      const was = o.y;
      o.y += ((o.hid ? -0.75 : 0.02) - o.y) * damp(1.8, dt);
      if (was > -0.2 && o.y <= -0.2) splash(o.x, o.z, 0.6);
      wakeOf(o, 0.8);
      TH.set(
        i,
        o.x,
        o.y + Math.sin(U.time.value * 1.1 + i) * 0.02,
        o.z,
        o.yaw,
        Math.sin(o.ph) * 0.03,
        0,
        o.s,
        [o.ph * 1.5, 1 - 0.8 * smooth(o.shell), o.tuck, o.look],
        [o.up, 0, 0, 0]
      );
    });
    TH.flush();
    ns.forEach((o, i) => {
      o.bolt = Math.max(0, (o.bolt || 0) - dt);
      const cu = o.bolt || (near(o) < 3 && X.pace > 0.75) ? 0 : seen(o, 7.5);
      swim(o, dt, o.bolt ? 4.2 : cu ? 0.12 : near(o) < 3 ? 3 : 1.35, 1.1, shal, cu ? [m.x, m.z] : null);
      if (cu) o.path = null;
      o.up = ease1(o.up, cu, cu ? 1.6 : 4, dt);
      o.amp = ease1(o.amp, cu ? 0.3 : 1, 2, dt);
      wakeOf(o, 0.55);
      NH.set(i, o.x, o.y, o.z, o.yaw, 0, 0, o.s, [
        o.ph * 2.2,
        o.amp,
        o.up,
        o.up * Math.sin(U.time.value * 1.5 + i) * 0.55
      ]);
    });
    NH.flush();
    ma.flap = Math.max(0, (ma.flap || 0) - dt);
    const mc = seen(ma, 9);
    swim(ma, dt, ma.flap ? 2.6 : near(ma) < 3.4 && X.pace > 0.75 ? 2.1 : mc ? 0.35 : 0.95, 0.9, shal);
    wakeOf(ma, 0.8);
    const hd = trail[0];
    if (Math.hypot(hd[0] - ma.x, hd[1] - ma.z) > 0.14) {
      trail.unshift([ma.x, ma.z, ma.yaw]);
      if (trail.length > 60) trail.pop();
    }
    ma.look = ease1(ma.look, mc ? turnTo(ma, 1.5) : Math.sin(U.time.value * 0.5) * 0.5, mc ? 4 : 1.5, dt);
    DH.set(
      0,
      ma.x,
      0.02 + Math.sin(U.time.value * 1.6) * 0.025,
      ma.z,
      ma.yaw,
      Math.sin(U.time.value * 1.3) * 0.03,
      0,
      ma.s,
      [ma.ph * 2.4, 0, ma.look, smooth(ma.flap * 1.6)]
    );
    DH.flush();
    kids.forEach((k, i) => {
      let p = trail[Math.min(trail.length - 1, 7 + i * 5)];
      k.hop = Math.max(0, (k.hop || 0) - dt);
      const cu = k.hop ? 0 : seen(ma, 10);
      k.cu = ease1(k.cu, cu && m.y < 4.5 ? 1 : 0, 1.1, dt);
      if (k.cu > 0.02) {
        const a = i * 1.26 + U.time.value * 0.35,
          tx = m.x + Math.sin(a) * (1 + i * 0.12),
          tz = m.z + Math.cos(a) * (1 + i * 0.12),
          q = smooth(k.cu) * 0.85,
          x = p[0] + (tx - p[0]) * q,
          z = p[1] + (tz - p[1]) * q;
        if (shal.ok(x, z)) p = [x, z];
        else if (shal.ok(k.x, k.z)) p = [k.x, k.z];
      }
      const dx = cl(p[0] - k.x, -1.1, 1.1),
        dz = cl(p[1] - k.z, -1.1, 1.1),
        up = k.hop > 0 && k.hop < 0.55 ? Math.sin((k.hop / 0.55) * Math.PI) : 0;
      if (k.was > 0 && !up) ring(k.x, k.z, 0.5, 1.1, 0.8);
      k.was = up;
      k.look = ease1(k.look, cu ? turnTo(k, 1.3) : Math.sin(U.time.value + k.o) * 0.4, 4, dt);
      k.x += dx * damp(3, dt);
      k.z += dz * damp(3, dt);
      if (Math.hypot(dx, dz) > 0.04) k.yaw += wrap(Math.atan2(dx, dz) - k.yaw) * damp(5, dt);
      KH.set(
        i,
        k.x,
        0.02 + up * 0.42 + Math.sin(U.time.value * 2.4 + k.o) * 0.03,
        k.z,
        k.yaw + Math.sin(U.time.value * 3 + k.o) * 0.06,
        0,
        Math.sin(U.time.value * 2.7 + k.o) * 0.06,
        0.5,
        [U.time.value * 6 + k.o, 0, k.look, up]
      );
    });
    KH.flush();
  }

  // ---- what the air is full of: one-unit boxes filled from the real shape of every tree, wall and roof
  const tA = performance.now(),
    AN = 144,
    AH = 44,
    air = new Uint8Array(AN * AN * AH),
    acell = (x, y, z) => {
      const i = Math.floor(x + AN / 2),
        j = Math.floor(y + 4),
        k = Math.floor(z + AN / 2);
      return i < 0 || k < 0 || i >= AN || k >= AN || j < 0 || j >= AH ? -1 : (k * AN + i) * AH + j;
    },
    spots3 = {};
  for (const o of W.items) {
    const M = W.made[o.k] || W.made[o.k + '~'];
    if (!M) continue;
    let L = spots3[o.k];
    if (!L) {
      const P = M.g.geo.attributes.position.array,
        seen = new Set(),
        step = P.length > 90000 ? 27 : 9;
      L = spots3[o.k] = [];
      for (let i = 0; i < P.length; i += step) {
        if (P[i + 1] < 0.8 && P[i + 4] < 0.8 && P[i + 7] < 0.8) continue;
        const e = Math.max(
            Math.abs(P[i] - P[i + 3]) + Math.abs(P[i + 1] - P[i + 4]) + Math.abs(P[i + 2] - P[i + 5]),
            Math.abs(P[i] - P[i + 6]) + Math.abs(P[i + 1] - P[i + 7]) + Math.abs(P[i + 2] - P[i + 8])
          ),
          n = Math.min(24, Math.ceil(e / 0.8));
        if (n < 2) {
          const x = P[i],
            y = P[i + 1],
            z = P[i + 2],
            key = Math.round(x * 1.4) * 1e6 + Math.round(y * 1.4) * 1e3 + Math.round(z * 1.4);
          if (!seen.has(key)) {
            seen.add(key);
            L.push([x, y, z]);
          }
          continue;
        }
        for (let u = 0; u <= n; u++)
          for (let v = 0; v <= n - u; v++) {
            const p = [0, 1, 2].map(
                q => P[i + q] + ((P[i + 3 + q] - P[i + q]) * u) / n + ((P[i + 6 + q] - P[i + q]) * v) / n
              ),
              key = Math.round(p[0] * 1.4) * 1e6 + Math.round(p[1] * 1.4) * 1e3 + Math.round(p[2] * 1.4);
            if (!seen.has(key)) {
              seen.add(key);
              L.push(p);
            }
          }
      }
    }
    const C = Math.cos(o.a) * o.s,
      D = Math.sin(o.a) * o.s;
    for (const p of L) {
      const c = acell(o.x + p[0] * C + p[2] * D, o.y + p[1] * o.s, o.z + p[2] * C - p[0] * D);
      if (c >= 0) air[c] = 1;
    }
  }
  const full = (x, y, z, r) => {
    for (let i = -r; i <= r; i += Math.max(r, 0.5))
      for (let j = -r; j <= r; j += Math.max(r, 0.5))
        for (let k = -r; k <= r; k += Math.max(r, 0.5)) {
          const c = acell(x + i, y + j, z + k);
          if (c >= 0 && air[c]) return true;
        }
    return W.heightAt(x, z) > y - r;
  };

  makeLife.airMs = performance.now() - tA;
  // ---- frogs on the lily pads
  const spots = [];
  for (const o of W.items)
    if (/^lily/.test(o.k)) {
      const P = W.made[o.k].g.geo.attributes.position.array,
        nA = W.made[o.k].g.geo.attributes.normal,
        c = [];
      for (let i = 0; i < P.length; i += 9)
        if (nA.getY(i / 3) > 0.9) {
          const x = (P[i] + P[i + 3] + P[i + 6]) / 3,
            y = (P[i + 1] + P[i + 4] + P[i + 7]) / 3,
            z = (P[i + 2] + P[i + 5] + P[i + 8]) / 3;
          if (
            y > 0 &&
            y < 0.2 &&
            Math.abs((P[i + 3] - P[i]) * (P[i + 8] - P[i + 2]) - (P[i + 6] - P[i]) * (P[i + 5] - P[i + 2])) > 0.05
          )
            c.push([x, y, z]);
        }
      const free = c.filter(([x, , z]) => {
        for (let i = 0; i < P.length; i += 3)
          if (P[i + 1] > 0.22 && Math.hypot(P[i] - x, P[i + 2] - z) < 0.3) return false;
        return true;
      });
      if (!free.length) continue;
      const [x, y, z] = free[Math.floor(free.length / 2)],
        C = Math.cos(o.a),
        D = Math.sin(o.a),
        dx = (x * C + z * D) * o.s,
        dz = (z * C - x * D) * o.s;
      tv.set(o.x + dx, 0.4, o.z + dz);
      if (W.collide(tv, 0.25)) continue;
      spots.push({ x: o.x + dx, z: o.z + dz, y: o.y + y * o.s, ox: o.x, oz: o.z, dx, dz, used: 0 });
    }
  const padY = p => p.y + bob(p.ox, p.oz, p.dx, p.dz),
    fr = [];
  for (const c of [
    [27, 6],
    [25, 8.5],
    [28, 13],
    [21, 5],
    [18, 12],
    [9, 11],
    [6, 20],
    [11, 24],
    [18, 22],
    [17, 29],
    [23, 24],
    [9.5, 19],
    [23.5, 14],
    [14, 28]
  ]) {
    const p = spots
      .filter(q => !q.used)
      .sort((a, b) => Math.hypot(a.x - wx(c[0]), a.z - wx(c[1])) - Math.hypot(b.x - wx(c[0]), b.z - wx(c[1])))[0];
    if (p) {
      p.used = 1;
      fr.push({
        p,
        from: p,
        t: 1,
        d: 1,
        yaw: Math.random() * 6,
        yT: Math.random() * 6,
        wait: rnd(2, 9),
        puff: 0,
        say: rnd(1, 9),
        s: rnd(0.85, 1.15)
      });
    }
  }
  const FH = herd(scene, 81, fr.length, 0.022, FROG, frog);
  function frogs(dt, X) {
    fr.forEach((f, i) => {
      const m = X.me,
        dm = Math.hypot(m.x - f.p.x, m.y - 0.4, m.z - f.p.z);
      f.wait -= dt;
      f.say -= dt;
      const cu = f.t >= 1 && !f.fear && dm < 8 && dm > 2.1;
      f.up =
        (f.up || 0) +
        ((cu ? cl(Math.atan2(m.y - 0.4, Math.max(1, Math.hypot(m.x - f.p.x, m.z - f.p.z))), 0, 0.55) : 0) -
          (f.up || 0)) *
          damp(5, dt);
      if (cu) {
        const a = Math.atan2(m.x - f.p.x, m.z - f.p.z);
        if (Math.abs(wrap(a - f.yT)) > 0.5) f.yT = a;
        f.wait = Math.max(f.wait, 0.7);
      }
      if (f.t >= 1) {
        if (dm < 2.1) f.wait = Math.min(f.wait, 0.12);
        if (f.wait < 0) {
          const c = spots
            .filter(
              q =>
                !q.used &&
                q !== f.p &&
                Math.hypot(q.x - f.p.x, q.z - f.p.z) < 6.5 &&
                Math.hypot(q.x - f.p.x, q.z - f.p.z) > 1
            )
            .sort((a, b) =>
              dm < 5 || f.fear
                ? Math.hypot(b.x - m.x, b.z - m.z) - Math.hypot(a.x - m.x, a.z - m.z)
                : Math.random() - 0.5
            )[0];
          f.wait = rnd(4, 13);
          f.fear = 0;
          if (c) {
            f.from = f.p;
            f.p.used = 0;
            c.used = 1;
            f.p = c;
            const d = Math.hypot(c.x - f.from.x, c.z - f.from.z);
            f.d = 0.42 + d * 0.055;
            f.h = 0.7 + d * 0.16;
            f.t = -0.22 / f.d;
            f.yT = Math.atan2(c.x - f.from.x, c.z - f.from.z);
          }
        }
        if (f.say < 0 && f.t >= 1) {
          f.say = rnd(5, 15);
          f.croak = 1.1;
          X.on('croak', { d: dm });
        }
      }
      const was = f.t;
      if (f.t < 1) f.t += dt / f.d;
      f.yaw += wrap(f.yT - f.yaw) * damp(14, dt);
      if (was < 0 && f.t >= 0) ring(f.from.x, f.from.z, 0.8, 1.3, 0.8);
      if (was < 1 && f.t >= 1) {
        ring(f.p.x, f.p.z, 1, 1.5, 0.9);
        f.land = 0.3;
      }
      f.land = Math.max(0, (f.land || 0) - dt);
      f.croak = Math.max(0, (f.croak || 0) - dt);
      const t = cl(f.t, 0, 1),
        e = t,
        x = f.from.x + (f.p.x - f.from.x) * e,
        z = f.from.z + (f.p.z - f.from.z) * e,
        y = padY(f.from) * (1 - e) + padY(f.p) * e + 4 * t * (1 - t) * (f.h || 0),
        air = t > 0 && t < 1,
        crouch = f.t < 0 ? smooth(1 + (f.t * f.d) / 0.22) : smooth(f.land / 0.3) * 0.8;
      f.st = (f.st || 0) + ((air && t < 0.72 ? 1 : 0) - (f.st || 0)) * damp(16, dt);
      const puff = f.croak ? Math.pow(Math.sin(f.croak * 8.5), 2) : 0.12 + 0.12 * Math.sin(U.time.value * 5 + i);
      f.puff += (puff - f.puff) * damp(18, dt);
      FH.set(i, x, y, z, f.yaw, air ? (t - 0.45) * 1.1 : -f.up, 0, f.s, [f.st, f.puff, crouch, 0]);
    });
    FH.flush();
  }

  // ---- fish that jump
  const fs = Array.from({ length: 10 }, (_, i) => ({ t: 2, d: 1, w: i < 3 ? 1.5 + i * 1.7 : Infinity })),
    PH = herd(scene, 82, fs.length, 0.022, FISH, fish);
  // X.stir: the Echo Bells song has them worked up (bells.js). On each beat, n, some leap from a spot in the pool `at` and land on a later beat
  let beat = 0;
  function fishes(dt, X) {
    const q = X.stir;
    if (q && q.k > 0.05 && q.n !== beat && q.at.length) {
      beat = q.n;
      let more = Math.floor(q.k * 2 + Math.random());
      for (const f of fs)
        if (more > 0 && f.t >= 1) {
          more--;
          const [x, z] = q.at[Math.floor(Math.random() * q.at.length)];
          for (let k = 0; k < 8; k++) {
            const b = Math.random() * TAU,
              l = rnd(0.9, 2.2),
              x2 = x + Math.sin(b) * l,
              z2 = z + Math.cos(b) * l;
            if (!shal.ok(x2, z2)) continue;
            Object.assign(f, {
              x,
              z,
              x2,
              z2,
              yaw: b,
              h: rnd(1.2, 2.3),
              d: Math.random() < 0.5 ? 0.714 : 1.071,
              t: 0,
              s: rnd(0.8, 1.2),
              hot: 16
            });
            splash(x, z, 0.5);
            break;
          }
        }
    }
    fs.forEach((f, i) => {
      if (f.t >= 1) {
        f.w -= dt;
        if (f.w < 0) {
          f.w = 0.4;
          for (let k = 0; k < 8; k++) {
            const a = X.yaw + Math.PI + rnd(-1, 1),
              r = rnd(7, 22),
              x = X.me.x + Math.sin(a) * r,
              z = X.me.z + Math.cos(a) * r,
              b = Math.random() * TAU,
              l = rnd(1.8, 3),
              x2 = x + Math.sin(b) * l,
              z2 = z + Math.cos(b) * l;
            if (deep.ok(x, z) && deep.ok(x2, z2)) {
              Object.assign(f, {
                x,
                z,
                x2,
                z2,
                yaw: b,
                h: rnd(1.1, 2),
                d: rnd(0.85, 1.1),
                t: 0,
                s: rnd(0.75, 1.15),
                hot: 0,
                w: rnd(2.5, 7)
              });
              splash(x, z, 0.55);
              X.on('plip', { d: r });
              break;
            }
          }
        }
      }
      const was = f.t;
      if (f.t < 1) f.t += dt / f.d;
      if (was < 1 && f.t >= 1) {
        splash(f.x2, f.z2, 0.8);
        X.on('plop', { d: Math.hypot(f.x2 - X.me.x, f.z2 - X.me.z) + f.hot });
      }
      const t = cl(f.t, 0, 1),
        y = -0.35 + 4 * t * (1 - t) * (f.h || 0);
      f.t < 1 && f.x !== undefined
        ? PH.set(
            i,
            f.x + (f.x2 - f.x) * t,
            y,
            f.z + (f.z2 - f.z) * t,
            f.yaw,
            -Math.atan2((1 - 2 * t) * 4 * f.h, Math.hypot(f.x2 - f.x, f.z2 - f.z)),
            Math.sin(t * 5) * 0.4,
            f.s,
            [U.time.value * 22, 0, 0, 0]
          )
        : PH.set(i, 0, -9, 0, 0, 0, 0, 0.001, [0, 0, 0, 0]);
    });
    PH.flush();
  }

  // ---- herons wade, fish, and fly off when you rush them
  const wade = [];
  for (let j = 4; j < N - 4; j += 2)
    for (let i = 4; i < N - 4; i += 2) {
      const x = i + 0.5 - HF,
        z = j + 0.5 - HF,
        h = W.heightAt(x, z);
      if (h > -0.12 || h < -0.42) continue;
      let ok = 1;
      for (const y of [0.4, 1.4, 2.6]) {
        tv.set(x, y, z);
        if (W.collide(tv, 0.85)) ok = 0;
      }
      if (ok && !lamps.some(l => Math.hypot(l.p.x - x, l.p.z - z) < 4)) wade.push({ x, z, y: h });
    }
  const hs = [];
  for (const [c, r] of [
    [21, 7],
    [12, 21],
    [25, 24],
    [15, 12]
  ]) {
    const p = wade
      .filter(q => !hs.some(h => Math.hypot(h.p.x - q.x, h.p.z - q.z) < 8))
      .sort((a, b) => Math.hypot(a.x - wx(c), a.z - wx(r)) - Math.hypot(b.x - wx(c), b.z - wx(r)))[0];
    if (p)
      hs.push({
        p,
        from: p,
        t: 1,
        d: 1,
        yaw: Math.random() * 6,
        yT: Math.random() * 6,
        sp: 0,
        peck: 0,
        w: rnd(2, 7),
        look: 0,
        lT: 0,
        k: 0,
        ph: 0
      });
  }
  const HH = herd(scene, 83, hs.length, 0.028, HERON, heron);
  const arc = (a, b, top, t) => {
      const e = smooth(t);
      return tv.set(
        a.x + (b.x - a.x) * e,
        a.y + (b.y - a.y) * e + top * Math.sin(Math.PI * Math.pow(t, 0.8)),
        a.z + (b.z - a.z) * e
      );
    },
    airway = (a, b, top) => {
      const n = Math.ceil((Math.hypot(b.x - a.x, b.z - a.z) + top * 2) / 0.7);
      for (let i = 1; i < n; i++) {
        const p = arc(a, b, top, i / n),
          far = Math.min(Math.hypot(p.x - a.x, p.z - a.z), Math.hypot(p.x - b.x, p.z - b.z));
        if (full(p.x, p.y + 1.7, p.z, far < 2.2 ? 0.5 : 1.1)) return false;
      }
      return true;
    };
  function herons(dt, X) {
    hs.forEach((h, i) => {
      const m = X.me,
        dm = Math.hypot(m.x - h.p.x, m.z - h.p.z);
      h.w -= dt;
      if (h.t >= 1) {
        if ((dm < 6 && X.pace > 0.5) || (dm < 2.4 && m.y < 4) || h.bored < 0) {
          let c = null;
          for (let k = 0; k < 24 && !c; k++) {
            const q = wade[Math.floor(Math.random() * wade.length)],
              d = Math.hypot(q.x - h.p.x, q.z - h.p.z);
            if (
              d > 13 &&
              d < 48 &&
              Math.hypot(q.x - m.x, q.z - m.z) > 11 &&
              !hs.some(o => o !== h && Math.hypot(o.p.x - q.x, o.p.z - q.z) < 6)
            )
              for (const top of [4, 9, 17, 23])
                if (airway(h.p, q, top)) {
                  c = q;
                  h.top = top;
                  break;
                }
          }
          h.bored = rnd(35, 70);
          if (c) {
            h.from = h.p;
            h.p = c;
            h.d = 1.6 + Math.hypot(c.x - h.from.x, c.z - h.from.z) / 7;
            h.t = 0;
            h.yT = Math.atan2(c.x - h.from.x, c.z - h.from.z);
            splash(h.from.x, h.from.z, 0.8);
            X.on('flap', { d: dm });
          }
        }
        h.bored = (h.bored ?? rnd(25, 60)) - dt;
        if (dm < 14 && X.pace < 0.9) {
          const a = wrap(Math.atan2(m.x - h.p.x, m.z - h.p.z) - h.yaw);
          h.lT = cl(a, -1.25, 1.25);
          if (Math.abs(a) > 1) h.yT = h.yaw + a * 0.7;
          h.w = Math.max(h.w, 0.8);
          h.bored = Math.max(h.bored, 4);
          if (h.start > 0 && h.start < dt * 1.5 && dm < 9) h.bored = -1;
        } else if (h.w < 0) {
          h.w = rnd(2.5, 6);
          const r = Math.random();
          if (r < 0.4) h.k = 1.5;
          else h.lT = rnd(-1, 1);
          if (r > 0.8) h.yT = h.yaw + rnd(-1.1, 1.1);
        }
      }
      const was = h.t;
      if (h.t < 1) h.t += dt / h.d;
      if (was < 1 && h.t >= 1) {
        ring(h.p.x, h.p.z, 1.4, 2);
        h.lT = 0;
      }
      h.k = Math.max(0, h.k - dt);
      const dip = h.k > 0.85 ? 0.25 : h.k > 0.5 ? 1.35 : 0;
      if (h.k > 0.5 && h.k < 0.53) ring(h.p.x + Math.sin(h.yaw) * 1.3, h.p.z + Math.cos(h.yaw) * 1.3, 0.7, 1.4);
      const t = cl(h.t, 0, 1),
        e = smooth(t),
        fly = t > 0 && t < 0.93;
      h.start = Math.max(0, (h.start || 0) - dt);
      h.sp += ((fly ? 1 : h.start ? 0.62 : 0) - h.sp) * damp(fly ? 6 : h.start ? 11 : 4.5, dt);
      h.peck += ((fly ? 0.5 : dip) - h.peck) * damp(dip > 1 ? 13 : 4, dt);
      h.look += (h.lT - h.look) * damp(2.5, dt);
      h.yaw += wrap(h.yT - h.yaw) * damp(fly ? 5 : 1.6, dt);
      h.ph += dt * (t < 0.3 ? 11 : 6.5);
      const gl = t > 0.6 && t < 0.9 ? 0.3 : 1;
      HH.set(
        i,
        h.from.x + (h.p.x - h.from.x) * e,
        h.from.y + (h.p.y - h.from.y) * e + (t < 1 ? (h.top || 4) * Math.sin(Math.PI * Math.pow(t, 0.8)) : 0),
        h.from.z + (h.p.z - h.from.z) * e,
        h.yaw,
        h.sp * 0.12,
        0,
        0.95,
        [Math.sin(h.ph) * 0.75 * gl + 0.12, h.sp, h.peck, h.look]
      );
    });
    HH.flush();
  }

  // ---- bats round the tower, dragonflies over the reeds, moths at every lit lantern, leaves coming down
  const tw = W.items.find(o => o.k === 'old-tower'),
    bs = [],
    loops = [];
  // each bat has its own winding loop round the tower, tested against everything it could touch
  for (let n = 0; n < 40 && loops.length < 10; n++) {
    const K = 11,
      H = rnd(9, 20),
      R0 = rnd(6, 13),
      P = [];
    let ok = 1;
    for (let i = 0; i < K && ok; i++) {
      ok = 0;
      for (let q = 0; q < 30; q++) {
        const a = ((i + rnd(-0.25, 0.25)) / K) * TAU,
          r = R0 + rnd(-2, 2) + q * 0.25,
          p = new THREE.Vector3(tw.x + Math.cos(a) * r, tw.y + H + rnd(-2.5, 2.5) + q * 0.12, tw.z + Math.sin(a) * r);
        if (!full(p.x, p.y, p.z, 1.2)) {
          P.push(p);
          ok = 1;
          break;
        }
      }
    }
    if (!ok) continue;
    const C = new THREE.CatmullRomCurve3(P, true, 'centripetal'),
      pts = C.getSpacedPoints(240);
    if (pts.some(p => full(p.x, p.y, p.z, 1))) continue;
    loops.push({ pts, len: C.getLength() });
  }
  loops.forEach((l, i) =>
    bs.push({ l, d: Math.random() * l.len, sp: rnd(5.5, 8), dir: i % 3 ? 1 : -1, o: Math.random() * 99, roll: 0 })
  );
  const BH = herd(scene, 84, Math.max(1, bs.length), 0.02, BAT, bat);
  const reeds = W.items.filter(o => /^(reeds|cattails|lily-big|lily-pink|hyacinth)/.test(o.k)),
    dfs = Array.from({ length: 16 }, (_, i) => {
      const o = reeds[Math.floor((i / 16) * reeds.length)];
      return {
        o,
        a: new THREE.Vector3(o.x, 1.5, o.z),
        b: new THREE.Vector3(o.x, 1.5, o.z),
        t: 1,
        w: rnd(0.3, 3),
        yaw: 0,
        yT: 0
      };
    }),
    OH = herd(scene, 85, dfs.length, 0.008, FLIT, dragonfly);
  const ms = lamps.flatMap(l => [0, 1, 2].map(k => ({ l, o: k * 2.1 + l.i, r: 0.75 + k * 0.22 }))),
    MH = herd(scene, 86, ms.length, 0.01, FLIT, moth);
  const ls = Array.from({ length: 44 }, () => ({ x: 0, y: -5, z: 0, o: Math.random() * 99, s: 0, lie: 0 })),
    LH = herd(scene, 87, ls.length, 0.012, STILL, leaf);
  const v3b = new THREE.Vector3(),
    v3c = new THREE.Vector3(),
    open = (a, b) => {
      for (let t = 0.1; t < 1; t += 0.15) {
        tv.copy(a).lerp(b, t);
        if (W.collide(tv, 0.2)) return false;
      }
      return true;
    };
  function flyers(dt, X) {
    const T = U.time.value;
    bs.forEach((b, i) => {
      b.zip = Math.max(0, (b.zip || 0) - dt * 0.7);
      b.d =
        (b.d + b.sp * dt * b.dir * (1 + 1.9 * smooth(b.zip)) * (1 + 0.25 * Math.sin(T * 0.7 + b.o)) + b.l.len) %
        b.l.len;
      const at = (d, v) => {
          const f = ((((d / b.l.len) % 1) + 1) % 1) * 240,
            k = Math.floor(f);
          return v.copy(b.l.pts[k]).lerp(b.l.pts[(k + 1) % 240], f - k);
        },
        p = at(b.d, v3b),
        at0 = (b.at ||= new THREE.Vector3()).copy(p),
        q = at(b.d + b.dir * 1.2, v3c),
        yaw = Math.atan2(q.x - p.x, q.z - p.z),
        turn = wrap(yaw - (b.yaw ?? yaw)) / Math.max(dt, 0.008);
      b.yaw = yaw;
      b.roll += (cl(-turn * 0.35, -0.7, 0.7) - b.roll) * damp(4, dt);
      const climb = (q.y - p.y) / 1.2;
      BH.set(i, p.x, p.y, p.z, yaw, -Math.atan(climb), b.roll, 1.15, [
        Math.sin(T * (climb < -0.25 ? 7 : 15) + b.o) * 0.8 + 0.1,
        1,
        0,
        0
      ]);
    });
    BH.flush();
    dfs.forEach((f, i) => {
      f.shy = Math.max(0, (f.shy || 0) - dt);
      const cu =
        !f.shy && X.pace < 0.8 && f.b.distanceTo(X.me) < 7.5 && Math.hypot(f.o.x - X.me.x, f.o.z - X.me.z) < 13;
      if (cu && f.t >= 1) {
        f.w = Math.min(f.w, 1.1);
        f.yT = Math.atan2(X.me.x - f.b.x, X.me.z - f.b.z);
      }
      if (f.t >= 1) {
        f.w -= dt;
        if (f.w < 0) {
          f.a.copy(f.b);
          for (let n = 0; n < 8; n++) {
            if (cu) {
              const a = Math.random() * TAU,
                r = rnd(1, 1.7);
              f.b.set(X.me.x + Math.cos(a) * r, X.me.y + rnd(-0.3, 0.8), X.me.z + Math.sin(a) * r);
            } else f.b.set(f.o.x + rnd(-2.4, 2.4), rnd(0.9, 2.5), f.o.z + rnd(-2.4, 2.4));
            W.collide(f.b, 0.3);
            f.b.y = Math.max(f.b.y, W.heightAt(f.b.x, f.b.z) + 0.6);
            if (open(f.a, f.b)) break;
            if (n === 7) f.b.copy(f.a);
          }
          f.d = 0.35 + f.a.distanceTo(f.b) * 0.13;
          f.t = 0;
          f.w = rnd(0.5, 2.8);
          f.yT = Math.atan2(f.b.x - f.a.x, f.b.z - f.a.z);
        }
      } else f.t += dt / f.d;
      const e = smooth(f.t);
      f.yaw += wrap(f.yT - f.yaw) * damp(12, dt);
      OH.set(
        i,
        f.a.x + (f.b.x - f.a.x) * e,
        f.a.y + (f.b.y - f.a.y) * e + Math.sin(T * 3 + i) * 0.05,
        f.a.z + (f.b.z - f.a.z) * e,
        f.yaw,
        0,
        0,
        0.8,
        [Math.sin(T * 47 + i) * 0.4, 1, 0, 0]
      );
    });
    OH.flush();
    ms.forEach((q, i) => {
      q.fl = Math.max(0, (q.fl || 0) - dt * 0.45);
      const near = !q.fl && q.l.p.distanceTo(X.me) < 6.5;
      q.c = (q.c || 0) + ((near ? (i % 3 ? 0.3 : 0.85) : 0) - (q.c || 0)) * damp(1.3, dt);
      v3b.copy(q.l.p).lerp(X.me, q.c);
      const k = smooth((q.l.k - 0.5) * 2),
        a = T * 1.5 + q.o,
        r = q.r + Math.sin(T * 2.3 + q.o * 3) * 0.22 + 2.6 * smooth(q.fl),
        x = Math.cos(a) * r,
        z = Math.sin(a * 1.13) * r;
      MH.set(
        i,
        v3b.x + x,
        v3b.y + Math.sin(T * 1.9 + q.o * 2) * 0.55,
        v3b.z + z,
        Math.atan2(-Math.sin(a), Math.cos(a * 1.13)),
        0,
        0,
        Math.max(0.001, k),
        [Math.sin(T * 26 + q.o) * 0.9 + 0.2, 1, 0, 0]
      );
    });
    MH.flush();
    ls.forEach((f, i) => {
      if (f.lie > 0 || f.y < -4 || Math.hypot(f.x - X.me.x, f.z - X.me.z) > 30) {
        f.lie -= dt;
        f.s += -f.s * damp(1.2, dt);
        if (f.lie <= 0) {
          const a = Math.random() * TAU,
            r = 3 + Math.sqrt(Math.random()) * 19;
          f.x = X.me.x + Math.cos(a) * r;
          f.z = X.me.z + Math.sin(a) * r;
          f.y = Math.max(0, W.heightAt(f.x, f.z)) + (f.born ? rnd(8, 12) : rnd(1, 12));
          f.born = 1;
          f.s = 0;
          f.lie = 0;
          f.v = rnd(0.45, 0.8);
        }
      }
      const swing = T * 1.3 + f.o;
      if (!f.lie) {
        f.s += (1 - f.s) * damp(1, dt);
        f.x += Math.cos(swing) * 0.75 * dt;
        f.z += Math.sin(swing * 0.8) * 0.55 * dt;
        f.y -= (f.v || 0.6) * (1.15 - Math.abs(Math.cos(swing)) * 0.75) * dt;
        const g = Math.max(0.03, W.heightAt(f.x, f.z) + 0.05);
        if (f.y < g) {
          f.y = g;
          f.lie = rnd(3, 6);
          if (g < 0.04) ring(f.x, f.z, 0.4, 1.2, 0.7);
        }
      }
      const k = f.lie ? 0.15 : 1;
      f.tl = (f.tl ?? k) + (k - (f.tl ?? k)) * damp(6, dt);
      LH.set(
        i,
        f.x,
        f.y,
        f.z,
        f.o + T * 0.3 * f.tl,
        Math.sin(swing) * 0.7 * f.tl,
        Math.cos(swing) * 0.6 * f.tl,
        Math.max(0.001, f.s) * 1.15,
        [0, 0, 0, 0]
      );
    });
    LH.flush();
  }
  // ---- owls on posts and stumps: asleep until you come by
  const os = [];
  {
    const top = {},
      C = [];
    for (const o of W.items) {
      if (!PERCH.test(o.k)) continue;
      const M = W.made[o.k + (o.f ? '~' : '')] || W.made[o.k] || W.made[o.k + '~'];
      if (!M) continue;
      let t = top[o.k + !!o.f];
      if (!t) {
        const P = M.g.geo.attributes.position.array,
          F = M.g.geo.attributes.lc.array,
          N3 = M.g.geo.attributes.normal;
        let by = -9,
          bi = 0;
        for (let i = 0; i < P.length; i += 3)
          if (F[(i / 3) * 4 + 3] < 6.1 && N3.getY(i / 3) > 0.6 && P[i + 1] > by) {
            by = P[i + 1];
            bi = i;
          }
        let x = 0,
          z = 0,
          n = 0,
          wide = 0;
        for (let i = 0; i < P.length; i += 3)
          if (F[(i / 3) * 4 + 3] < 6.1 && P[i + 1] > by - 0.1) {
            const r = Math.hypot(P[i] - P[bi], P[i + 2] - P[bi + 2]);
            if (r < 0.55) {
              x += P[i];
              z += P[i + 2];
              n++;
              wide = Math.max(wide, r);
            }
          }
        t = top[o.k + !!o.f] = { x: x / n, y: by, z: z / n, wide };
      }
      if (t.wide < 0.12) continue;
      const c = Math.cos(o.a),
        s = Math.sin(o.a),
        p = new THREE.Vector3(
          o.x + (t.x * c + t.z * s) * o.s,
          o.y + t.y * o.s - 0.015,
          o.z + (t.z * c - t.x * s) * o.s
        );
      if (p.y > 0.7 && p.y < 8 && !lamps.some(l => l.p.distanceTo(p) < 2.2)) C.push({ p, k: o.k });
    }
    os.perches = C.map(c => c.p);
    C.sort((a, b) => b.p.y - a.p.y);
    for (const c of C)
      if (os.length < 8 && os.every(o => o.p.distanceTo(c.p) > 12))
        os.push({
          ...c,
          p: c.p.clone(),
          yaw: Math.atan2(-c.p.x, -c.p.z),
          look: 0,
          tilt: 0,
          tT: 0,
          open: 0,
          lid: rnd(1, 5),
          wing: 0,
          w: 0,
          back: [],
          s: rnd(0.98, 1.18)
        });
  }
  const perches = os.perches,
    tv2 = new THREE.Vector3(),
    tv3 = new THREE.Vector3(),
    sm1 = t => smooth(cl(t, 0, 1)),
    lift = o => {
      if (o.fly) return false;
      const far = perches
        .filter(
          q =>
            os.every(p => p.p.distanceTo(q) > 3 && !(p.fly && p.fly.b.distanceTo(q) < 3)) &&
            q.distanceTo(o.p) > 6 &&
            q.distanceTo(o.p) < 75
        )
        .sort(() => Math.random() - 0.5);
      for (const q of far)
        for (const top of [7, 12, 18, 24, 32])
          if (airway(tv3.copy(o.p).setY(o.p.y + 0.5), q, top)) {
            o.fly = { a: o.p.clone(), b: q.clone(), t: 0, top, d: 1.6 + o.p.distanceTo(q) / 8 };
            return true;
          }
      o.start = 1.6;
      o.back = [];
      o.tT = 0.5;
      return false;
    };
  const WH = herd(scene, 88, Math.max(1, os.length), 0.012, OWL, owl);
  function owls(dt, X) {
    const T = U.time.value;
    os.forEach((o, i) => {
      const m = X.me,
        d = m.distanceTo(o.p),
        on = d < 15,
        rel = wrap(Math.atan2(m.x - o.p.x, m.z - o.p.z) - o.yaw);
      if (on && !o.on) X.on('hoot', { d });
      o.on = on;
      o.look += ((on ? cl(rel, -2.5, 2.5) : Math.sin(T * 0.13 + i) * 0.3) - o.look) * damp(on ? 4.5 : 1, dt);
      o.w -= dt;
      if (o.w < 0) {
        o.w = rnd(2, 5);
        o.tT = on && d < 7 ? rnd(0.25, 0.5) * (Math.random() < 0.5 ? -1 : 1) : 0;
      }
      o.tilt += (o.tT - o.tilt) * damp(5, dt);
      o.lid -= dt;
      if (o.lid < -0.13) o.lid = rnd(2.5, 7);
      for (let q = o.back.length - 1; q >= 0; q--) {
        o.back[q] -= dt;
        if (o.back[q] < -0.2) {
          o.back.splice(q, 1);
          if (!o.back.length) {
            o.tT = o.tT > 0 ? -0.45 : 0.45;
            o.w = 2;
            X.on('blinked', { d });
          }
        }
      }
      const shut = o.back.some(q => q < 0) || o.lid < 0;
      o.open += ((shut ? 0 : on ? 1 : 0.0) - o.open) * damp(shut ? 26 : on ? 9 : 2, dt);
      o.start = Math.max(0, (o.start || 0) - dt);
      o.wing += ((o.start ? 1 : 0) - o.wing) * damp(o.start ? 13 : 3, dt); // hit: it takes off with a hoot, circles up and over, and settles on another post
      if (o.fly) {
        const f = o.fly;
        f.t += dt / f.d;
        const t = cl(f.t, 0, 1),
          b = arc(f.a, f.b, f.top, t);
        tv2.copy(arc(f.a, f.b, f.top, Math.min(1, t + 0.03))).sub(arc(f.a, f.b, f.top, t));
        const go = Math.atan2(tv2.x, tv2.z);
        arc(f.a, f.b, f.top, t);
        if (t < 0.97) o.yaw += wrap(go - o.yaw) * damp(6, dt);
        o.look *= 1 - damp(6, dt);
        o.open += (1 - o.open) * damp(9, dt);
        const glide = t > 0.55 && t < 0.85 ? 0.25 : 1;
        o.wing = sm1(t * 9) * sm1((1 - t) * 9) * (0.62 + 0.38 * Math.sin(T * 15) * glide);
        if (Math.floor(T * 2.4) !== Math.floor((T - dt) * 2.4) && glide === 1) X.on('flap', { d: d + 4 });
        WH.set(i, b.x, b.y, b.z, o.yaw, 0.35 * Math.sin(t * Math.PI) - 0.1, 0, o.s, [o.look, 0, o.open, o.wing]);
        if (f.t >= 1) {
          o.p.copy(f.b);
          o.fly = null;
          o.w = 0.6;
          X.on('hoot', { d });
        }
        return;
      }
      WH.set(i, o.p.x, o.p.y, o.p.z, o.yaw, 0, 0, o.s, [o.look, o.tilt, o.open, o.wing]);
    });
    if (!os.length) WH.set(0, 0, -9, 0, 0, 0, 0, 0.001, [0, 0, 0, 0]);
    WH.flush();
  }
  // ---- little fish that gather under your light
  const mn = Array.from({ length: 13 }, (_, i) => ({
      x: 0,
      z: 0,
      y: -2,
      yaw: 0,
      o: i * 2.39996,
      r: 0.55 + (i % 5) * 0.3,
      j: 0,
      out: 1
    })),
    QH = herd(scene, 89, mn.length, 0.022, FISH, fish);
  let dart = 0;
  function minnows(dt, X) {
    const q = X.stir && X.stir.k > 0.05 ? X.stir : null,
      m = q || X.me,
      T = U.time.value,
      on = q || (m.y < 4.2 && shal.ok(m.x, m.z) && X.pace < 0.85);
    if (q) {
      dart += dt * q.k * 2.6;
      if (Math.random() < dt * q.k * 3) {
        const f = mn[Math.floor(Math.random() * mn.length)];
        if (!f.out && !f.j && !f.sink) f.wait = 0.01;
      }
    }
    mn.forEach((f, i) => {
      const a = f.o + dart * (i % 2 ? 1 : 1.3) + T * (0.55 + (i % 3) * 0.12),
        tx = m.x + Math.cos(a) * f.r,
        tz = m.z + Math.sin(a) * f.r;
      f.hush = Math.max(0, (f.hush || 0) - dt);
      const go = on && !f.hush;
      if (f.out && go && f.y < -0.55) {
        const q = rnd(0, TAU),
          x = m.x + Math.cos(q) * 3,
          z = m.z + Math.sin(q) * 3;
        if (shal.ok(x, z)) {
          f.x = x;
          f.z = z;
          f.out = 0;
        }
      }
      const px = f.x,
        pz = f.z;
      if (!f.out) {
        const k = f.j > 0 ? 0 : damp(go ? 1.9 : 0.5, dt),
          x = f.x + cl(tx - f.x, -2, 2) * k,
          z = f.z + cl(tz - f.z, -2, 2) * k;
        if (go && shal.ok(x, z)) {
          f.x = x;
          f.z = z;
        }
        if (Math.hypot(f.x - m.x, f.z - m.z) > 6 || !go) f.sink = 1;
        else f.sink = 0;
      }
      if (f.wait > 0) {
        f.wait -= dt;
        if (f.wait <= 0) {
          f.j = 1;
          f.dx = Math.cos(a) * 1.5;
          f.dz = Math.sin(a) * 1.5;
          ring(f.x, f.z, 0.4, 1, 0.8);
        }
      }
      if (f.j > 0) {
        f.j = Math.max(0, f.j - dt / 0.62);
        const x = f.x + f.dx * dt,
          z = f.z + f.dz * dt;
        if (shal.ok(x, z)) {
          f.x = x;
          f.z = z;
        }
        if (!f.j) {
          splash(f.x, f.z, 0.32);
          f.hush = rnd(2.5, 4);
          if (i % 4 === 0) X.on('plip', { d: 4 });
        }
      }
      const t = 1 - f.j,
        yT = f.sink || f.out ? -0.8 : -0.035;
      f.y += (yT - f.y) * damp(2.2, dt);
      if (f.sink && f.y < -0.6) f.out = 1;
      if (Math.hypot(f.x - px, f.z - pz) > 0.002) f.yaw += wrap(Math.atan2(f.x - px, f.z - pz) - f.yaw) * damp(7, dt);
      QH.set(
        i,
        f.x,
        f.j > 0 ? 4 * t * (1 - t) * 0.95 : f.y,
        f.z,
        f.yaw,
        f.j > 0 ? (t - 0.5) * 2.2 : 0,
        0,
        f.out && f.y < -0.7 ? 0.001 : 0.42,
        [T * (9 + (i % 4)) + i, 0, 0, 0]
      );
    });
    QH.flush();
  }
  const eye = new THREE.Vector3();
  return {
    owls: os,
    minnows: mn,
    // everything alive that a seed can hit: where it is, how big, what it is, and what it does about it
    *marks() {
      const hitP = new THREE.Vector3();
      for (const o of os) if (!o.fly) yield [hitP.set(o.p.x, o.p.y + 0.42 * o.s, o.p.z), 0.48, 'owl', () => lift(o), o];
      for (const h of hs)
        if (h.t >= 1)
          yield [
            hitP.set(h.p.x, h.p.y + 1.25, h.p.z),
            0.8,
            'heron',
            () => {
              h.start = 0.7;
              h.bored = -1;
            },
            h
          ];
      for (const f of fr)
        if (f.t >= 1)
          yield [
            hitP.set(f.p.x, f.p.y + 0.15, f.p.z),
            0.36,
            'frog',
            () => {
              f.fear = 1;
              f.wait = 0;
              f.say = 0;
            },
            f
          ];
      for (const t of ts)
        yield [
          hitP.set(t.x, Math.max(0.1, t.y + 0.2), t.z),
          0.62,
          'turtle',
          () => {
            t.shell = 3.4;
            ring(t.x, t.z, 1.2, 1.6);
          },
          t
        ];
      for (const s of ns)
        yield [
          hitP.set(s.x, 0.1, s.z),
          0.5,
          'snake',
          () => {
            s.bolt = 3;
            s.path = null;
            ring(s.x, s.z, 1, 1.4);
          },
          s
        ];
      yield [
        hitP.set(ma.x, 0.35, ma.z),
        0.6,
        'duck',
        () => {
          ma.flap = 1.4;
          kids.forEach((k, i) => {
            k.hop = 0.6 + i * 0.09;
            k.cu = 0;
          });
          splash(ma.x, ma.z, 0.7);
        },
        ma
      ];
      for (const k of kids)
        yield [
          hitP.set(k.x, 0.2, k.z),
          0.32,
          'duck',
          () => {
            k.hop = 0.8;
            k.cu = 0;
            ma.flap = 1;
            splash(k.x, k.z, 0.5);
          },
          k
        ];
      for (const b of bs)
        if (b.at)
          yield [
            b.at,
            0.55,
            'bat',
            () => {
              b.zip = 1.6;
              b.dir *= 1;
            },
            b
          ];
    },
    // leaves shaken out of a tree
    shed(p, n = 7) {
      const near = ls
        .slice()
        .sort((a, b) => (b.lie > 0) - (a.lie > 0))
        .slice(0, n);
      for (const f of near) {
        const a = Math.random() * TAU,
          r = Math.sqrt(Math.random()) * 1.6;
        f.x = p.x + Math.cos(a) * r;
        f.z = p.z + Math.sin(a) * r;
        f.y = p.y + rnd(1, 3.2);
        f.lie = 0;
        f.s = 0.5;
        f.v = rnd(0.9, 1.6);
        f.born = 1;
      }
    },
    gators: gs,
    herons: hs,
    frogs: fr,
    fish: fs,
    turtles: ts,
    snakes: ns,
    ducks: [ma, ...kids],
    deep,
    shal,
    blocked,
    spots,
    wade,
    tris: [GH, TH, NH, DH, KH, FH, PH, HH, BH, OH, MH, LH, WH, QH].reduce((a, h) => a + h.tris, 0),
    ripple: ring,
    update(dt, X) {
      gators(dt, X);
      swimmers(dt, X);
      frogs(dt, X);
      fishes(dt, X);
      herons(dt, X);
      flyers(dt, X);
      owls(dt, X);
      minnows(dt, X);
      for (let i = drops.length - 1; i >= 0; i--) {
        const d = drops[i];
        d.v.y -= 9 * dt;
        d.p.addScaledVector(d.v, dt);
        if (d.p.y < 0) {
          if (Math.random() < 0.35) ring(d.p.x, d.p.z, 0.35, 0.9, 0.8);
          drops.splice(i, 1);
        }
      }
    },
    // a blink of light in the eyes sends them under
    dazzle(p, r) {
      let n = 0;
      for (const g of gs)
        if (g.y > -0.8 && Math.hypot(g.x - p.x, g.z - p.z) < r && p.y < 7) {
          if (/stalk|rear/.test(g.mode)) n++;
          g.mode = 'flee';
          g.t = 0;
          g.path = null;
          splash(g.x, g.z, 1.4);
        }
      return n;
    },
    // the same blink, to everyone else: frogs leap, turtles shut, ducks flap, fish jump, and owls blink back
    startle(p, r) {
      const d = o => Math.hypot(o.x - p.x, p.y * 0.6, o.z - p.z),
        out = {},
        hit = k => {
          out[k] = (out[k] || 0) + 1;
        };
      for (const f of fr)
        if (f.t >= 1 && d(f.p) < r) {
          f.fear = 1;
          f.wait = rnd(0.02, 0.4);
          hit('frog');
        }
      for (const t of ts)
        if (d(t) < r && !t.hid) {
          t.shell = 2.8;
          hit('turtle');
        }
      for (const s of ns)
        if (d(s) < r) {
          s.bolt = 2.2;
          s.path = null;
          hit('snake');
        }
      if (d(ma) < r) {
        ma.flap = 1.1;
        kids.forEach((k, i) => {
          k.hop = 0.55 + i * 0.09;
          k.cu = 0;
        });
        hit('duck');
      }
      for (const h of hs)
        if (h.t >= 1 && d(h.p) < r + 1) {
          h.start = 0.75;
          h.k = 0;
          hit('heron');
        }
      for (const f of dfs)
        if (f.b.distanceTo(p) < 7) {
          f.shy = rnd(3, 5);
          f.w = 0;
          f.t = Math.max(f.t, 1);
          f.b.copy(f.b);
          hit('fly');
        }
      for (const q of ms) if (q.l.p.distanceTo(p) < r) q.fl = 1;
      for (const b of bs)
        if (v3b.copy(b.l.pts[Math.floor((b.d / b.l.len) * 240) % 240]).distanceTo(p) < 18) {
          b.zip = 1;
          hit('bat');
        }
      for (const f of mn)
        if (!f.out && !f.sink) {
          f.wait = rnd(0.02, 0.45);
          hit('fish');
        }
      for (const o of os)
        if (o.p.distanceTo(p) < 15) {
          const w = rnd(0.35, 0.6);
          o.back = [w, w + 0.42];
          if (o.p.distanceTo(p) < 4) o.start = 0.6;
          hit('owl');
        }
      return out;
    },
    // eyeshine and flying drops
    draw(dot, p) {
      for (const g of gs) {
        if (g.y < -0.75) continue;
        const d = Math.hypot(g.x - p.x, g.z - p.z),
          k = cl(1.2 - d / 34, 0, 1) * (0.55 + g.hot * 0.9) * smooth((g.y + 0.75) * 4);
        if (k > 0.02)
          for (const s of [-1, 1]) {
            joint(g, s * 0.42, 0.66, 1.45, eye);
            dot(eye, 0.34 + g.hot * 0.25, 1, 0.62 - g.hot * 0.4, 0.16 - g.hot * 0.1, k);
          }
      }
      for (const d of drops) dot(d.p, d.s, 0.55, 0.8, 0.85, 0.8);
    }
  };
}
