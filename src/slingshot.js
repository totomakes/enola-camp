// The slingshot: a forked stick somebody found and whittled, small enough for a kid's hand. What you add to it hangs, clips or sticks on, and each thing does something.
// Built ten times too big, so the bark and the thread get their grain, and shown at a tenth.
import * as THREE from 'three';
import { Build } from './models.js';
import { on, cloth } from './kit.js';
import { Ring } from './look.js';
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z),
  cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)),
  sm = t => {
    t = cl(t);
    return t * t * (3 - 2 * t);
  },
  damp = (k, dt) => 1 - Math.exp(-k * dt),
  TAU = Math.PI * 2,
  UP = V(0, 1, 0);
// id, name, what it does, caps. Sold at Slings
export const ADDONS = [
  ['sl-bands', 'More rubber bands', 'Four more, off the kitchen drawer. It draws faster and shoots flatter.', 20],
  ['sl-peg', 'Clothes peg', 'It holds a second seed. Pull all the way and that one goes right behind the first.', 30],
  [
    'sl-sight',
    'Bottle cap sight',
    'Look through the hole. What you would hit gets a gold ring, and you miss less.',
    18
  ],
  ['sl-marbles', 'Marble pouch', 'Glass marbles. Whatever they hit, they bounce on to the next thing close by.', 35],
  ['sl-bell', 'Cat bell', 'It rings by itself when a painted eye or a lost suitcase is near. Faster is closer.', 12],
  ['sl-tape', 'Bright tape', 'A better grip: ready again in half the time. Your shots leave a ribbon behind them.', 10]
];
// where a fist closes, for each kid, in the size you see: knuckles and middle joints (along the hand, towards the palm), how far they fold, where the stick lies, and how much of it stands out
export const FIST = {
  kid: {
    s1: 0.08,
    h1: -0.01,
    s2: 0.12,
    h2: 0,
    w: 0.022,
    // his hands are made half closed, round a hole: nothing to fold, the thing goes through it
    a1: 0,
    a2: 0,
    g: [0.119, 0.052, 0],
    r: [-0.02, 0.01],
    fit: 1,
    gy: -0.85
  },
  cat: {
    s1: 0.15,
    h1: -0.01,
    s2: 0.215,
    h2: 0.005,
    w: 0.035,
    a1: 0.95,
    a2: 1.15,
    g: [0.165, 0.062, 0],
    r: [-0.055, 0],
    fit: 1.06,
    gy: -1.2
  },
  fox: {
    s1: 0.085,
    h1: -0.01,
    s2: 0.13,
    h2: 0,
    w: 0.022,
    a1: 1.15,
    a2: 1.35,
    g: [0.08, 0.037, -0.004],
    r: [-0.01, 0.03],
    fit: 1,
    gy: -0.85
  },
  gas: {
    s1: 0.08,
    h1: -0.018,
    s2: 0.122,
    h2: -0.01,
    w: 0.022,
    a1: 1.15,
    a2: 1.35,
    g: [0.077, 0.032, 0],
    r: [-0.022, 0],
    fit: 1,
    gy: -0.85
  }
};
// fingers have no bones of their own: two joints are bent right in the shader
export const WARP = `uniform vec4 fA,fB;uniform vec3 fC;uniform vec4 fD;uniform vec2 fist;mat3 wq;
vec3 warp(vec3 p){wq=mat3(1.);int b=int(bi.x+.5);if(b!=7&&b!=10)return p;float sd=b==7?1.:-1.,g=b==7?fist.x:fist.y;if(g<.002)return p;
vec2 F=fD.xy,N=vec2(F.y,-F.x),q=vec2(p.x*sd,p.y)-fD.zw,c=vec2(dot(q,F),dot(q,N));
float a=fA.z*g*smoothstep(fA.x-fC.x,fA.x+fC.x,c.x),d=fB.z*g*smoothstep(fB.x-fC.x,fB.x+fC.x,c.x);
c-=fB.xy;c=mat2(cos(d),sin(d),-sin(d),cos(d))*c+fB.xy;c-=fA.xy;c=mat2(cos(a),sin(a),-sin(a),cos(a))*c+fA.xy;
q=F*c.x+N*c.y+fD.zw;float e=-(a+d)*sd;wq=mat3(cos(e),sin(e),0.,-sin(e),cos(e),0.,0.,0.,1.);return vec3(q.x*sd,q.y,p.z);}`;
export const fistUni = (id, h, R) => {
  const f = FIST[id],
    d = R.bind[7],
    l = Math.hypot(d.x, d.y),
    J = R.J[7];
  return {
    fA: { value: new THREE.Vector4(f.s1 / h, f.h1 / h, f.a1, 0) },
    fB: { value: new THREE.Vector4(f.s2 / h, f.h2 / h, f.a2, 0) },
    fC: { value: V(f.w / h, 0, 0) },
    fD: { value: new THREE.Vector4(d.x / l, d.y / l, J.x, J.y) },
    fist: { value: new THREE.Vector2() }
  };
};
const BARK = '#8a5f42',
  PALE = '#e9c48c',
  TWINE = '#d8bd8a',
  TUBE = '#26242c',
  TIP = [V(-0.55, 1.06, 0), V(0.6, 1.0, 0)];
// turns of thread round a stick that leans
const twine = (b, x, y, z, lean, r, n, col, th = 0.032) =>
  on(b, [x, y, z], [0, 0, lean], () => {
    b.mt = 5;
    for (let i = 0; i < n; i++)
      b.add(
        new Ring(r, th, 5, 18),
        col,
        [0, (i - (n - 1) / 2) * th * 1.55, 0],
        [Math.PI / 2 + (b.R() - 0.5) * 0.22, (b.R() - 0.5) * 0.22, 0],
        [1, 1, 1]
      );
  });
const strap = (b, x, y, z, lean, r, h, col) =>
  on(b, [x, y, z], [0, 0, lean], () => b.cyl(r, r * 1.02, h, col, 0, 0, 0, [0, b.R() * 3, 0], { seg: 18, vary: 0.08 }));
// a strip with a loose end: tape, rag, plaster
const tail = (b, x, y, z, a, len, w, col) =>
  on(b, [x, y, z], [0, a, 0], () =>
    cloth(
      b,
      (u, v) => [u * len * 0.8, (v - 0.5) * w - u * u * len * 0.55, 0.05 + Math.sin(u * 4) * 0.05 + v * u * 0.06],
      5,
      1,
      col,
      { th: 0.008 }
    )
  );
function stick(b) {
  b.mt = 8;
  b.tube(
    [
      [0.05, -1.5, 0.02],
      [-0.03, -1.05, 0.03],
      [0.03, -0.5, -0.02],
      [0, 0.02, 0]
    ],
    0.165,
    0.185,
    BARK,
    { per: 5 }
  );
  b.tube(
    [
      [0.02, -0.14, 0],
      [-0.2, 0.16, 0.02],
      [-0.47, 0.52, 0.03],
      [-0.53, 0.82, 0],
      [-0.55, 1.0, 0]
    ],
    0.165,
    0.118,
    BARK,
    { per: 5 }
  );
  b.tube(
    [
      [-0.02, -0.12, 0],
      [0.2, 0.18, -0.02],
      [0.44, 0.5, 0.01],
      [0.58, 0.78, 0.02],
      [0.6, 0.95, 0]
    ],
    0.15,
    0.108,
    '#7d5439',
    { per: 5 }
  );
  // knots, and the stub of a twig that was broken off
  for (const [x, y, z, r, c] of [
    [-0.12, -0.38, 0.13, 0.075, '#6b452e'],
    [0.14, -0.95, 0.09, 0.07, '#6b452e'],
    [-0.5, 0.62, 0.1, 0.06, '#70492f'],
    [0.06, 0.04, 0.1, 0.11, '#744d33']
  ])
    b.blob(r, c, x, y, z, [1, 1.35, 0.7], { rough: 0.8 });
  b.tube(
    [
      [0.44, 0.48, 0.02],
      [0.6, 0.5, 0.1],
      [0.68, 0.55, 0.14]
    ],
    0.065,
    0.05,
    '#7d5439',
    { per: 3 }
  );
  b.mt = 2;
  b.cyl(0.046, 0.05, 0.03, PALE, 0.692, 0.558, 0.146, [0.4, 0, -1.1], { seg: 12 });
  // whittled ends: pale wood in flat cuts, with a groove for the bands
  for (const [i, t] of TIP.entries()) {
    const r = i ? 0.1 : 0.11;
    b.add(new THREE.CylinderGeometry(r * 0.78, r, 0.1, 7).toNonIndexed(), PALE, [t.x, t.y - 0.08, 0], [0, i, 0]);
    b.add(new THREE.CylinderGeometry(r * 0.74, r * 0.78, 0.09, 7).toNonIndexed(), '#dcb276', [t.x, t.y, 0], [0, i, 0]);
    b.add(
      new THREE.CylinderGeometry(r * 0.66, r * 1.06, 0.1, 7).toNonIndexed(),
      PALE,
      [t.x, t.y + 0.1, 0],
      [0, i + 0.4, 0]
    );
    b.add(new THREE.ConeGeometry(r * 0.67, 0.05, 7).toNonIndexed(), '#f2d6a4', [t.x, t.y + 0.172, 0], [0, i + 0.4, 0]);
  }
  b.add(new THREE.CylinderGeometry(0.17, 0.12, 0.2, 7).toNonIndexed(), PALE, [0.05, -1.58, 0.02], [0, 0.3, 0]);
  b.add(new THREE.CylinderGeometry(0.12, 0.05, 0.08, 7).toNonIndexed(), '#dcb276', [0.05, -1.71, 0.02], [0, 0.3, 0]);
  // a bald strip where the knife slipped
  b.blob(0.08, PALE, 0.02, -0.2, 0.135, [0.75, 2, 0.5], { rough: 0.2 });
  // string at the fork, so it does not split
  twine(b, -0.2, 0.2, 0.01, 0.62, 0.165, 5, TWINE);
  twine(b, 0.19, 0.2, -0.01, -0.6, 0.155, 5, TWINE);
  twine(b, 0.0, -0.16, 0, 0, 0.195, 5, TWINE);
  b.mt = 5;
  b.tube(
    [
      [0.08, -0.16, 0.19],
      [0.16, -0.26, 0.24],
      [0.13, -0.4, 0.23]
    ],
    0.022,
    0.012,
    TWINE,
    { per: 4 }
  );
  b.tube(
    [
      [0.05, -0.16, 0.19],
      [0.0, -0.28, 0.25],
      [0.04, -0.34, 0.24]
    ],
    0.022,
    0.012,
    TWINE,
    { per: 4 }
  );
  b.blob(0.045, TWINE, 0.06, -0.15, 0.2, [1, 0.8, 0.8]);
  // a strip of old shirt for a grip, with a plaster over the end of it
  b.mt = 5;
  for (let i = 0; i < 6; i++)
    on(b, [0.01 + Math.sin(i * 1.3) * 0.015, -0.62 - i * 0.135, 0.01], [0.1, i, 0.13], () =>
      b.cyl(0.196, 0.202, 0.15, i % 2 ? '#d5483a' : '#c03c31', 0, 0, 0, [0, 0, 0], { seg: 18, vary: 0.08 })
    );
  tail(b, 0.0, -1.3, 0.17, 0.3, 0.3, 0.15, '#d5483a');
  // the bands go round the grooves and are tied off
  for (const [i, t] of TIP.entries()) {
    b.mt = 1;
    b.cyl(0.104, 0.104, 0.075, TUBE, t.x, t.y, 0, [0, 0, 0], { seg: 18 });
    b.add(
      new THREE.BoxGeometry(0.05, 0.07, 0.17).toNonIndexed(),
      TUBE,
      [t.x + (i ? 0.05 : -0.05), t.y, 0.12],
      [0.1, i ? 0.25 : -0.25, 0]
    );
    twine(b, t.x, t.y - 0.01, 0.0, 0, 0.108, 2, i ? '#3fb0a2' : '#f0b83a', 0.02);
  }
}
const ring = (b, r, t, c, p, rot = [0, 0, 0], s = [1, 1, 1]) => b.add(new Ring(r, t, 5, 18), c, p, rot, s);
const bolt = (b, k, p, r = [0, 0, 0]) =>
  on(b, p, r, () => {
    b.mt = 4;
    b.cyl(0.05 * k, 0.05 * k, 0.34 * k, '#c2bbae', 0, 0, 0, [0, 0, 0], { seg: 10 });
    for (let i = 0; i < 4; i++)
      ring(b, 0.05 * k, 0.012 * k, '#8d867a', [0, (-0.15 + i * 0.05) * k, 0], [Math.PI / 2, 0, 0]);
    b.add(new THREE.CylinderGeometry(0.1 * k, 0.1 * k, 0.08 * k, 6).toNonIndexed(), '#dcd4c4', [0, 0.17 * k, 0]);
  });
// bottle cap: crimped edge, a bit of print left
const cap = (b, r, c, c2) => {
  b.mt = 7;
  b.cyl(r, r * 1.06, r * 0.3, c, 0, 0, 0, [0, 0, 0], { seg: 22 });
  b.cyl(r * 0.6, r * 0.6, r * 0.06, c2, 0, r * 0.16, 0, [0, 0, 0], { seg: 18 });
  b.mt = 4;
  for (let i = 0; i < 15; i++) {
    const a = (i / 15) * TAU;
    b.add(new THREE.ConeGeometry(r * 0.13, r * 0.32, 5).toNonIndexed(), c, [
      Math.cos(a) * r * 1.03,
      -r * 0.05,
      Math.sin(a) * r * 1.03
    ]);
  }
};
const ADD = {
  // a mint tin full of bolts, held on by a wide rubber band
  bolts(b) {
    on(b, [-0.66, 0.5, 0.0], [0, 0.1, 0.2], () => {
      b.mt = 7;
      b.cyl(0.13, 0.13, 0.34, '#3f9a94', 0, 0, 0, [0, 0, 0], { seg: 20, vary: 0.1 });
      b.cyl(0.133, 0.133, 0.1, '#f4e2b4', 0, 0.0, 0, [0, 0, 0], { seg: 20 });
      b.mt = 4;
      for (const y of [-0.17, 0.17]) ring(b, 0.13, 0.016, '#cfd3cf', [0, y, 0], [Math.PI / 2, 0, 0]);
      bolt(b, 0.9, [0.03, 0.22, 0.04], [0.25, 0, -0.2]);
      bolt(b, 0.8, [-0.06, 0.2, 0.0], [-0.1, 0.6, 0.3]);
      bolt(b, 0.75, [0.03, 0.19, -0.06], [-0.35, 0.2, -0.1]);
    });
    b.mt = 1;
    for (const y of [0.42, 0.58])
      on(b, [-0.58, y, 0], [0, 0, 0.15], () =>
        ring(b, 0.17, 0.022, '#e5622d', [0, 0, 0], [Math.PI / 2, 0, 0], [1.35, 1, 1])
      );
  },
  // an ice lolly stick tied across, three seeds painted on it, and the pouch gets two more pockets
  triple(b) {
    b.mt = 1;
    on(b, [0.02, 0.7, -0.15], [0, 0, -0.04], () => {
      b.box(1.3, 0.15, 0.035, '#f0d09a', 0, 0, 0, [0, 0, 0], { bevel: 0.012, vary: 0.05 });
      for (const s of [-1, 1]) b.cyl(0.075, 0.075, 0.035, '#f0d09a', s * 0.65, 0, 0, [Math.PI / 2, 0, 0], { seg: 18 });
      b.mt = 7;
      for (const s of [-1, 0, 1])
        for (const z of [0.022, -0.022])
          b.cyl(0.052, 0.052, 0.012, ['#e2402f', '#f6b92e', '#2fa79b'][s + 1], s * 0.2, 0, z, [Math.PI / 2, 0, 0], {
            seg: 16
          });
      for (const s of [-1, 1])
        for (const a of [0.7, -0.7]) {
          b.mt = 5;
          b.add(new THREE.BoxGeometry(0.03, 0.36, 0.03).toNonIndexed(), '#e2402f', [s * 0.53, 0, -0.03], [0, 0, a]);
          b.add(new THREE.BoxGeometry(0.03, 0.36, 0.03).toNonIndexed(), '#e2402f', [s * 0.53, 0, 0.27], [0, 0, a]);
        }
    });
  },
  // a bottle cap wired on, with three embers in it
  ember(b) {
    on(b, [0.0, 0.36, 0.06], [0.35, 0, 0], () => {
      on(b, [0, 0, 0], [Math.PI, 0, 0], () => cap(b, 0.19, '#c8452f', '#f3d9a0'));
      b.mt = 1;
      for (let i = 0; i < 7; i++)
        b.blob(
          0.062,
          i % 2 ? '#ff7a1e' : '#ffc04a',
          Math.cos(i * 0.9) * 0.09 * (i ? 1 : 0),
          0.07 + (i % 3) * 0.02,
          Math.sin(i * 0.9) * 0.09 * (i ? 1 : 0),
          [1, 0.8, 1],
          { glow: 1.3, vary: 0 }
        );
      b.mt = 4;
      b.tube(
        [
          [-0.19, 0, 0],
          [-0.27, -0.08, -0.05],
          [-0.33, 0.0, -0.1]
        ],
        0.016,
        0.016,
        '#3a3430',
        { per: 3 }
      );
      b.tube(
        [
          [0.19, 0, 0],
          [0.27, -0.08, -0.05],
          [0.33, 0.0, -0.1]
        ],
        0.016,
        0.016,
        '#3a3430',
        { per: 3 }
      );
    });
  },
  // the spare bands wait round the right arm of it
  'sl-bands'(b) {
    b.mt = 1;
    for (const [i, c] of ['#ff5d8f', '#4fb7ff', '#8fd14a', '#ffc93a', '#ff5d8f'].entries())
      on(b, [0.47 + i * 0.022, 0.62 + i * 0.05, 0.01], [0, 0, -0.42], () =>
        ring(b, 0.135, 0.02, c, [0, 0, 0], [Math.PI / 2 + (i % 2 ? 0.12 : -0.1), 0, 0])
      );
    for (const [i, t] of TIP.entries())
      for (const k of [0, 1])
        ring(b, 0.1, 0.018, k ? '#4fb7ff' : '#ff5d8f', [t.x, t.y - 0.055 + k * 0.1, 0], [Math.PI / 2, 0, 0]);
  },
  // a clothes peg, bitten onto the right arm, with a seed in its mouth
  'sl-peg'(b) {
    on(b, [0.76, 0.84, 0.06], [0.1, 0.35, 1.42], () => {
      b.mt = 1;
      for (const s of [-1, 1]) {
        b.box(0.085, 0.56, 0.12, s > 0 ? '#f3cf8e' : '#e9bf78', s * 0.052, -0.02, 0, [0, 0, s * 0.1], {
          bevel: 0.014,
          vary: 0.05
        });
        b.box(0.05, 0.1, 0.122, '#c99a58', s * 0.05, 0.1, 0, [0, 0, s * 0.1], { bevel: 0.01 });
      }
      b.mt = 4;
      for (let i = 0; i < 4; i++) ring(b, 0.05, 0.013, '#d9dad4', [0, -0.03, -0.05 + i * 0.033], [0, 0, 0]);
      b.tube(
        [
          [0.05, -0.02, 0.06],
          [0.1, 0.1, 0.075],
          [0.09, 0.16, 0.02]
        ],
        0.013,
        0.013,
        '#d9dad4',
        { per: 3 }
      );
      b.mt = 7;
      b.box(0.02, 0.16, 0.124, '#3fa0d8', 0.118, -0.16, 0, [0, 0, 0.1], { bevel: 0.006 });
    });
  },
  // a bottle cap with a hole through it, on a bent bit of wire
  'sl-sight'(b) {
    b.mt = 4;
    b.tube(
      [
        [-0.34, 0.3, 0.13],
        [-0.2, 0.46, 0.14],
        [-0.06, 0.62, 0.1],
        [0.0, 0.72, 0.08]
      ],
      0.02,
      0.02,
      '#4a443e',
      { per: 4 }
    );
    b.tube(
      [
        [0.34, 0.3, 0.13],
        [0.2, 0.46, 0.14],
        [0.06, 0.62, 0.1],
        [0.0, 0.72, 0.08]
      ],
      0.02,
      0.02,
      '#4a443e',
      { per: 4 }
    );
    on(b, [0.01, 0.89, 0.07], [Math.PI / 2, 0, 0], () => {
      b.mt = 7;
      ring(b, 0.125, 0.045, '#f2b52c', [0, 0, 0], [Math.PI / 2, 0, 0], [1, 1, 0.9]);
      ring(b, 0.085, 0.02, '#d8402f', [0, 0.03, 0], [Math.PI / 2, 0, 0]);
      for (let i = 0; i < 15; i++) {
        const a = (i / 15) * TAU;
        b.add(new THREE.ConeGeometry(0.024, 0.075, 5).toNonIndexed(), '#f2b52c', [
          Math.cos(a) * 0.168,
          -0.01,
          Math.sin(a) * 0.168
        ]);
      }
      b.mt = 4;
      b.beam([-0.08, 0, 0], [0.08, 0, 0], 0.006, '#3a3430', { seg: 5 });
      b.beam([0, 0, -0.08], [0, 0, 0.08], 0.006, '#3a3430', { seg: 5 });
    });
  },
  // stripes of three rolls nobody was using, and a loose end
  'sl-tape'(b) {
    b.mt = 7;
    const C = ['#ff4f86', '#ffe03a', '#27c7c0'];
    for (let i = 0; i < 3; i++) {
      strap(b, -0.44 - i * 0.035, 0.46 + i * 0.125, 0.02, 0.36 - i * 0.1, 0.158 - i * 0.005, 0.115, C[i]);
      strap(b, 0.38 + i * 0.055, 0.42 + i * 0.1, 0, -0.62 + i * 0.09, 0.148 - i * 0.005, 0.095, C[(i + 1) % 3]);
    }
    strap(b, 0.035, -1.38, 0.02, 0, 0.19, 0.11, C[2]);
    strap(b, 0.04, -1.27, 0.02, 0, 0.2, 0.11, C[1]);
    b.mt = 5;
    tail(b, -0.5, 0.62, 0.13, 0.5, 0.34, 0.11, C[2]);
  }
};
// the two that hang: a cat bell, and a net of marbles. Their string starts at nought
const HANG = {
  'sl-bell': {
    at: V(0.02, 0.0, -0.17),
    len: 0.055,
    f(b) {
      b.mt = 5;
      b.tube(
        [
          [0, 0, 0],
          [0.01, -0.16, 0],
          [0, -0.33, 0]
        ],
        0.02,
        0.02,
        '#e2402f',
        { per: 3 }
      );
      b.mt = 4;
      ring(b, 0.045, 0.016, '#d79a2a', [0, -0.37, 0], [0, 0, 0]);
      b.add(new THREE.SphereGeometry(0.15, 20, 12).toNonIndexed(), '#ffc838', [0, -0.54, 0]);
      ring(b, 0.15, 0.016, '#d79a2a', [0, -0.54, 0], [Math.PI / 2, 0, 0]);
      b.mt = 1;
      b.box(0.2, 0.05, 0.028, '#3a2614', 0, -0.665, 0, [0, 0, 0], { bevel: 0.006 });
      b.box(0.028, 0.05, 0.2, '#3a2614', 0, -0.665, 0, [0, 0, 0], { bevel: 0.006 });
      b.mt = 5;
      for (const s of [-1, 1]) b.blob(0.05, '#e2402f', s * 0.055, -0.35, 0.02, [1.3, 0.7, 0.5]);
    }
  },
  'sl-marbles': {
    at: V(-0.3, 0.22, -0.15),
    len: 0.05,
    f(b) {
      b.mt = 5;
      b.tube(
        [
          [0, 0, 0],
          [-0.01, -0.1, 0],
          [0, -0.22, 0]
        ],
        0.022,
        0.03,
        '#f1e2c0',
        { per: 3 }
      );
      const C = ['#37a8ff', '#ff5a4a', '#56d06a', '#ffd23a', '#b26bff', '#37a8ff', '#ff8a2a', '#56d06a'];
      b.mt = 1.1;
      for (let i = 0; i < 8; i++) {
        const a = i * 2.4,
          r = i < 1 || i > 6 ? 0 : 0.085,
          y = -0.36 - i * 0.033;
        b.add(
          new THREE.SphereGeometry(0.072, 14, 10).toNonIndexed(),
          C[i],
          [Math.cos(a) * r, y, Math.sin(a) * r],
          [0, 0, 0],
          [1, 1, 1],
          0,
          0.12,
          0
        );
      }
      // the net: threads up and down and round
      b.mt = 5;
      for (let i = 0; i < 9; i++) {
        const a = (i / 9) * TAU,
          p = (r, y, o = 0) => [Math.cos(a + o) * r, y, Math.sin(a + o) * r];
        b.tube(
          [p(0.03, -0.22), p(0.12, -0.33, 0.15), p(0.17, -0.46, 0.3), p(0.13, -0.6, 0.45), p(0.02, -0.67, 0.5)],
          0.011,
          0.011,
          '#f1e2c0',
          { per: 2 }
        );
      }
      for (const [y, r] of [
        [-0.32, 0.115],
        [-0.46, 0.17],
        [-0.59, 0.135]
      ])
        ring(b, r, 0.011, '#f1e2c0', [0, y, 0], [Math.PI / 2, 0, 0]);
      b.blob(0.05, '#e2402f', 0, -0.23, 0, [1, 0.8, 1]);
      b.tube(
        [
          [0, -0.66, 0],
          [0.03, -0.76, 0.02]
        ],
        0.03,
        0.012,
        '#f1e2c0',
        { per: 2 }
      );
    }
  }
};
// what lies in the pouch
const LOOT = {
  seed: b => {
    b.mt = 1;
    b.blob(0.115, '#ffd98a', 0, 0, 0, [1, 1, 1.2], { glow: 0.8, vary: 0 });
  },
  marble: b => {
    b.mt = 1.1;
    b.add(
      new THREE.SphereGeometry(0.12, 18, 12).toNonIndexed(),
      '#37a8ff',
      [0, 0, 0],
      [0, 0, 0],
      [1, 1, 1],
      0,
      0.25,
      0
    );
    b.mt = 1;
    b.blob(0.07, '#ffe27a', 0.05, 0.05, 0.05, [1, 0.5, 1], { glow: 0.5, vary: 0 });
  },
  bolts: b => bolt(b, 1, [0, 0, -0.04], [-Math.PI / 2, 0, 0]),
  ember: b => {
    b.mt = 1;
    b.blob(0.115, '#ff7a1e', 0, 0, 0, [1, 1, 1], { glow: 1.4, vary: 0 });
    b.blob(0.08, '#ffe08a', 0, 0.03, 0.045, [1, 1, 1], { glow: 1.6, vary: 0 });
  }
};
const pouchOf = (b, wide) => {
  const w = wide ? 0.86 : 0.56,
    f = (u, v) => {
      const x = (u - 0.5) * 2,
        y = (v - 0.5) * 2,
        h = 0.17 * (1 - 0.5 * x * x * x * x) * (0.72 + 0.28 * Math.cos(x * 3));
      return [(x * w) / 2, y * h, 0.1 - 0.13 * Math.abs(x) ** 2.4 - 0.1 * y * y * (1 - x * x * 0.7)];
    };
  b.mt = 5;
  cloth(b, f, 12, 6, '#a8582c', { th: 0.016, under: '#c97a44' });
  // stitches along both edges, eyelets at the ends
  for (const v of [0.1, 0.9])
    for (let i = 1; i < (wide ? 13 : 9); i++) {
      const u = i / (wide ? 13 : 9),
        p = f(u - 0.022, v),
        q = f(u + 0.022, v);
      b.beam([p[0], p[1], p[2] + 0.024], [q[0], q[1], q[2] + 0.024], 0.009, '#f4e2b4', { flat: 1 });
    }
  if (wide)
    for (const s of [-1, 1]) {
      b.mt = 5;
      cloth(
        b,
        (u, v) => {
          const p = f(0.5 + s * 0.27 + (u - 0.5) * 0.2, 0.2 + v * 0.6);
          p[2] += 0.02;
          return p;
        },
        4,
        4,
        s > 0 ? '#2fa79b' : '#e2402f',
        { th: 0.01 }
      );
    }
  b.mt = 4;
  for (const s of [-1, 1]) ring(b, 0.045, 0.016, '#e0b24a', [(s * w) / 2 - s * 0.05, 0, 0.0], [0, 0.5 * s, 0]);
};
// the bands themselves are redrawn every picture: flat strips that hang loose, and go thin and straight when they are pulled
const SEG = 9;
function strips(n, mat) {
  const vn = n * (SEG + 1) * 4,
    g = new THREE.BufferGeometry(),
    dyn = (k, s, a) => {
      const q = new THREE.BufferAttribute(a || new Float32Array(vn * s), s);
      q.setUsage(THREE.DynamicDrawUsage);
      g.setAttribute(k, q);
      return q;
    },
    P = dyn('position', 3),
    N = dyn('normal', 3),
    C = dyn('color', 3);
  dyn('fx', 2);
  const L = dyn('lc', 4);
  for (let i = 0; i < vn; i++) L.setXYZW(i, 0.3, (i >> 2) * 0.1, 0.2, 1);
  const I = [];
  for (let b = 0; b < n; b++)
    for (let s = 0; s < SEG; s++)
      for (let k = 0; k < 4; k++) {
        const a = (b * (SEG + 1) + s) * 4 + k,
          c = (b * (SEG + 1) + s) * 4 + ((k + 1) % 4);
        I.push(a, c, c + 4, a, c + 4, a + 4);
      }
  g.setIndex(I);
  const m = new THREE.Mesh(g, mat),
    a = V(),
    t = V(),
    u = V(),
    w = V(),
    p = V(),
    c = V(),
    col = new THREE.Color();
  m.frustumCulled = false;
  m.visible = false;
  m.userData.always = true;
  return {
    m,
    n,
    paint(i, h) {
      col.set(h);
      for (let k = 0; k < (SEG + 1) * 4; k++) C.setXYZ(i * (SEG + 1) * 4 + k, col.r, col.g, col.b);
    },
    // one strip from A to B, hanging by `sag`, wide along `side`
    lay(i, A, B, sag, side, hw, ht) {
      c.copy(A).add(B).multiplyScalar(0.5);
      c.y -= sag * 2;
      for (let s = 0; s <= SEG; s++) {
        const k = s / SEG,
          j = 1 - k;
        p.set(0, 0, 0)
          .addScaledVector(A, j * j)
          .addScaledVector(c, 2 * j * k)
          .addScaledVector(B, k * k);
        t.set(0, 0, 0)
          .addScaledVector(A, -j)
          .addScaledVector(c, j - k)
          .addScaledVector(B, k)
          .normalize();
        u.copy(side).addScaledVector(t, -side.dot(t)).normalize();
        w.crossVectors(t, u);
        const o = (i * (SEG + 1) + s) * 4,
          f = 1 + 0.25 * Math.abs(k * 2 - 1) ** 3;
        for (let q = 0; q < 4; q++) {
          const x = q === 0 || q === 3 ? -1 : 1,
            y = q < 2 ? -1 : 1;
          a.copy(u)
            .multiplyScalar(x * hw * f)
            .addScaledVector(w, y * ht);
          P.setXYZ(o + q, p.x + a.x, p.y + a.y, p.z + a.z);
          a.copy(u)
            .multiplyScalar(x * 0.45)
            .addScaledVector(w, y)
            .normalize();
          N.setXYZ(o + q, a.x, a.y, a.z);
        }
      }
    },
    done(k) {
      g.setDrawRange(0, k * SEG * 24);
      P.needsUpdate = N.needsUpdate = C.needsUpdate = true;
    }
  };
}
// has(id): whether that part is on. busy(): both hands are needed for something else
export function makeSling({ scene, W, kids, me, small, has, busy }) {
  const part = (f, n) => {
    Build.lite = small;
    const b = new Build(n);
    f(b);
    const m = new THREE.Mesh(b.finish().geo, W.held);
    Build.lite = false;
    m.frustumCulled = false;
    m.visible = false;
    m.userData.always = true;
    scene.add(m);
    return m;
  };
  const fork = part(stick, 8111),
    adds = Object.fromEntries(Object.entries(ADD).map(([k, f], i) => [k, part(f, 8120 + i)])),
    hang = Object.fromEntries(
      Object.entries(HANG).map(([k, o], i) => [k, { ...o, m: part(o.f, 8150 + i), p: V(), v: V(), new: true }])
    ),
    loot = Object.fromEntries(
      Object.entries(LOOT).map(([k, f], i) => [k, [0, 1, 2].map(j => part(f, 8130 + i * 3 + j))])
    ),
    pouch = [part(b => pouchOf(b, 0), 8119), part(b => pouchOf(b, 1), 8118)],
    spare = part(LOOT.seed, 8117),
    bands = strips(6, W.held);
  scene.add(bands.m);
  for (let i = 0; i < 6; i++) bands.paint(i, [TUBE, TUBE, '#ff5d8f', '#ff5d8f', '#4fb7ff', '#4fb7ff'][i]);
  const q = new THREE.Quaternion(),
    q2 = new THREE.Quaternion(),
    qh = new THREE.Quaternion(),
    m4 = new THREE.Matrix4(),
    tmp = V(),
    t2 = V(),
    s1 = V(),
    ph = V(),
    X1 = V(),
    Y1 = V(),
    Z1 = V(),
    tips = [V(), V()],
    bag = { p: V(), v: V(), new: true },
    last = V();
  let calm = 9,
    stow = 1,
    grab = 0,
    size = 0.1,
    glow = null,
    who = null;
  // where the stick lies in a closed hand: the palm follows the arm, the thumb points up it
  const inHand = (i, k, p, q0) => {
    const f = FIST[k.fit || k.id],
      R = k.R,
      sd = i === 7 ? 1 : -1,
      d = R.bind[7],
      l = Math.hypot(d.x, d.y),
      fx = d.x / l,
      fy = d.y / l,
      [s, h, z] = f.g.map(v => v / k.h);
    p.set((R.J[7].x + fx * s + fy * h) * sd, R.J[7].y + fy * s - fx * h, R.J[7].z + z);
    // y up the stick (towards the thumb), -z the way it shoots (along the fingers)
    Y1.set(0, 0, 1);
    Z1.set(-fx * sd, -fy, 0);
    X1.crossVectors(Y1, Z1);
    m4.makeBasis(X1, Y1, Z1);
    m4.setPosition(p).premultiply(R.bones[i]).premultiply(k.m.matrixWorld).decompose(p, q0, s1);
  };
  const HIP = { kid: [0.52, 0.05, 0.1], cat: [0.66, 0.0, 0.1], fox: [0.5, 0.05, 0.1], gas: [0.56, 0.05, 0.1] };
  const place = (m, x, y, z) =>
    m.position.set(x, y, z).multiplyScalar(size).applyQuaternion(fork.quaternion).add(fork.position);
  return {
    inHand,
    fork,
    adds,
    hang,
    bands,
    get glow() {
      return glow;
    },
    get size() {
      return size;
    },
    bag,
    // between the two tips: this is where things leave it
    muzzle: out => out.copy(tips[0]).add(tips[1]).multiplyScalar(0.5),
    hide() {
      fork.visible = bands.m.visible = spare.visible = false;
      for (const m of [
        ...Object.values(adds),
        ...Object.values(hang).map(h => h.m),
        ...Object.values(loot).flat(),
        ...pouch
      ])
        m.visible = false;
      glow = null;
      bag.new = true;
    },
    // S: k how far it is raised, pull how far it is drawn, held, cool. fresh: 1 to 0 after something new was put on it
    show(dt, S, kind, n, fresh) {
      const k = kids.kid;
      this.hide();
      if (!kids.on || !k || !k.m.visible) {
        kids.fist?.set(0, 0);
        who = null;
        return;
      }
      if (who !== k) {
        who = k;
        stow = S.k < 0.05 ? 1 : 0;
        calm = 9;
      } else bag.new = false;
      const F = FIST[k.fit || k.id],
        big = k.m.scale.x / k.h;
      k.m.updateMatrixWorld();
      // it hangs in the belt, and comes out to be used: whatever else the hands and the body do, they do without it
      calm = S.k > 0.05 || S.held || fresh > 0 ? 0 : calm + dt;
      const away =
        S.k < 0.05 && (calm > 2.5 || busy() || (kids.acts.busy && !kids.acts.idle) || kids.hop.mode !== 'ground');
      stow += ((away ? 1 : 0) - stow) * damp(away ? 11 : 16, dt);
      const st = sm(stow),
        up = sm(S.k);
      size = 0.1 * F.fit * big;
      // in the left hand
      inHand(7, k, ph, qh);
      if (up > 0.001) {
        q.setFromEuler(new THREE.Euler(me.pitch, me.yaw, 0, 'YXZ'));
        if (fresh > 0) q.multiply(q2.setFromAxisAngle(UP, Math.sin((1 - fresh) * TAU * 1.5) * 1.1 * sm(fresh * 3)));
        qh.slerp(q, up);
      }
      fork.position.copy(ph).add(tmp.set(0, -F.gy * size, 0).applyQuaternion(qh));
      fork.quaternion.copy(qh);
      if (st > 0.002) {
        // pushed through the belt, where the hand finds it again
        const H = HIP[k.fit || k.id],
          J = k.R.J[0];
        m4.compose(
          tmp.set(J.x + H[0], J.y + H[1], J.z + H[2]),
          q2.setFromEuler(new THREE.Euler(0.15, 1.4, -0.25)),
          t2.set(1, 1, 1)
        )
          .premultiply(k.R.bones[0])
          .premultiply(k.m.matrixWorld)
          .decompose(tmp, q2, s1);
        fork.position.lerp(tmp, st);
        fork.quaternion.slerp(q2, st);
      }
      fork.scale.setScalar(size);
      fork.visible = true;
      for (const id in adds)
        if (has(id)) {
          const m = adds[id];
          m.visible = true;
          m.position.copy(fork.position);
          m.quaternion.copy(fork.quaternion);
          m.scale.copy(fork.scale);
        }
      TIP.forEach((t, i) => tips[i].copy(t).multiplyScalar(size).applyQuaternion(fork.quaternion).add(fork.position));
      // the pouch: it hangs, the other hand takes it back, and when that lets go the rubber throws it
      const rest = 0.105 * big,
        mid = tmp.copy(tips[0]).add(tips[1]).multiplyScalar(0.5);
      if (bag.new || bag.p.distanceToSquared(mid) > 9) {
        bag.p.copy(mid);
        bag.p.y -= rest * 0.9;
        bag.v.set(0, 0, 0);
      }
      grab += ((S.held ? 1 : 0) - grab) * damp(S.held ? 16 : 60, dt);
      if (S.held) {
        inHand(10, k, t2, q2);
        t2.add(s1.set(0, F.r[1] * big, F.r[0] * big).applyQuaternion(fork.quaternion));
        bag.p.lerp(t2, sm(grab));
        bag.v.set(0, 0, 0);
      } else {
        const h = Math.min(dt, 0.034) / 5;
        for (let i = 0; i < 5; i++) {
          bag.v.y -= 14 * h;
          for (const t of tips) {
            s1.copy(t).sub(bag.p);
            const d = s1.length();
            if (d > rest) bag.v.addScaledVector(s1, ((d - rest) / d) * 2600 * h);
          }
          bag.v.multiplyScalar(Math.exp(-15 * h));
          bag.p.addScaledVector(bag.v, h);
        }
      }
      mid.copy(tips[0]).add(tips[1]).multiplyScalar(0.5);
      X1.copy(tips[1]).sub(tips[0]).normalize();
      Z1.copy(bag.p).sub(mid);
      if (Z1.lengthSq() < 1e-7) Z1.set(0, -1, 0);
      Z1.addScaledVector(X1, -Z1.dot(X1)).normalize();
      Y1.crossVectors(Z1, X1);
      m4.makeBasis(X1, Y1, Z1);
      const wide = has('triple'),
        P = pouch[wide ? 1 : 0],
        half = (wide ? 0.41 : 0.26) * size;
      P.visible = true;
      P.position.copy(bag.p);
      P.quaternion.setFromRotationMatrix(m4);
      P.scale.setScalar(size);
      bands.m.visible = true;
      let nb = 0;
      const more = has('sl-bands') ? 3 : 1;
      for (let j = 0; j < more; j++)
        for (let i = 0; i < 2; i++) {
          const sd = i ? 1 : -1,
            a = t2.copy(tips[i]).addScaledVector(Y1, (j === 1 ? 0.05 : j === 2 ? -0.05 : 0) * size),
            e = s1
              .copy(bag.p)
              .addScaledVector(X1, sd * half)
              .addScaledVector(Y1, (j === 1 ? 0.03 : j === 2 ? -0.03 : 0) * size),
            d = a.distanceTo(e),
            L = rest * (1 + j * 0.05),
            sag = d < L ? Math.sqrt(L * L - d * d) * 0.32 : 0,
            thin = Math.max(0.5, Math.min(1, Math.sqrt(L / Math.max(d, 0.001))));
          bands.lay(nb++, a, e, sag, Y1, (j ? 0.022 : 0.05) * size * thin, (j ? 0.018 : 0.014) * size * thin);
        }
      bands.done(nb);
      kids.fist?.set(1 - st, S.held ? 0.25 + 0.75 * sm(grab) : 0);
      // what is loaded
      if (S.held || fresh > 0) {
        const list = loot[kind],
          a = sm(S.pull * 3 + fresh * 3);
        for (let i = 0; i < n; i++) {
          const m = list[i];
          m.visible = true;
          m.position
            .copy(bag.p)
            .addScaledVector(X1, (i - (n - 1) / 2) * 0.24 * size)
            .addScaledVector(Z1, -0.02 * size);
          m.quaternion.copy(P.quaternion);
          m.scale.setScalar(Math.max(0.001, size * a));
        }
      }
      if (has('sl-peg') && !(S.cool > 0)) {
        spare.visible = true;
        place(spare, 1.08, 0.89, 0.02);
        spare.quaternion.copy(fork.quaternion);
        spare.scale.setScalar(size * 0.9);
      }
      // the things that dangle
      for (const id in hang) {
        const o = hang[id];
        if (!has(id)) {
          o.new = true;
          continue;
        }
        const top = place(o.m, o.at.x, o.at.y, o.at.z),
          len = o.len * big;
        if (o.new || o.p.distanceToSquared(top) > 4) {
          o.p.copy(top);
          o.p.y -= len;
          o.v.set(0, 0, 0);
          o.new = false;
        }
        const h = Math.min(dt, 0.034) / 2;
        for (let i = 0; i < 2; i++) {
          last.copy(o.p);
          o.v.y -= 9 * h;
          o.v.multiplyScalar(Math.exp(-2.2 * h));
          o.p.addScaledVector(o.v, h);
          s1.copy(o.p).sub(top).setLength(len).add(top);
          o.p.copy(s1);
          o.v.copy(o.p).sub(last).divideScalar(Math.max(h, 1e-4));
          if (o.v.lengthSq() > 9) o.v.setLength(3);
        }
        o.m.visible = true;
        o.m.quaternion
          .copy(fork.quaternion)
          .premultiply(
            q2.setFromUnitVectors(tmp.set(0, -1, 0).applyQuaternion(fork.quaternion), s1.copy(o.p).sub(top).normalize())
          );
        o.m.scale.setScalar(size);
      }
      if (has('ember')) glow = V(0, 0.42, 0.1).multiplyScalar(size).applyQuaternion(fork.quaternion).add(fork.position);
    }
  };
}
