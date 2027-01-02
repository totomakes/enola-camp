// Echo Bells: four bell flowers on the pond's edge. Fireflies fall in time with a tune; ring the flower each one lands on.
import * as THREE from 'three';
import { Build } from './models.js';
import { litMat, U } from './world.js';
import { TILE, MT } from './look.js';
import { V, TAU, made, fuzz } from './kit.js';
import { limb } from './plants.js';
const damp = (k, dt) => 1 - Math.exp(-k * dt),
  cl = (v, a, b) => Math.max(a, Math.min(b, v)),
  smooth = t => {
    t = cl(t, 0, 1);
    return t * t * (3 - 2 * t);
  },
  $ = s => document.querySelector(s);

// ---- the song: the tune of Burukatz, the jingle from Fort Gotten's little radio, played live on soft, round, 16-bit console sort of instruments.
// Everything is counted in half-beats, 16 to a phrase, over C then over F. A note is [when, pitch, how long, where it falls to at the end]
const HALF = 60 / 168 / 2,
  PH = HALF * 16,
  LEAD = 3.4,
  HOOK = [
    [0, 70, 1],
    [1, 71, 1],
    [2, 71, 1],
    [3, 72, 1],
    [4, 70, 0.5],
    [4.5, 72, 3.3, 66]
  ],
  midi = n => 440 * Math.pow(2, (n - 69) / 12);
const TUNE = [
  [...HOOK, [9, 76, 1], [10, 74, 1], [11, 72, 1], [12, 70, 1], [13, 67, 1], [14, 72, 1.7]],
  [...HOOK, [9, 69, 1], [10, 72, 1], [11, 74, 1], [12, 75, 1], [13, 74, 1], [14, 72, 1.7]],
  [
    [0, 76, 1.7],
    [2, 79, 1.7],
    [4, 76, 1],
    [5, 74, 1],
    [6, 72, 1.7],
    [8, 74, 1.7],
    [10, 76, 1],
    [11, 74, 1],
    [12, 72, 1],
    [13, 70, 1],
    [14, 67, 1.7]
  ],
  [
    ...HOOK.map(([h, n, l, d]) => [h, n + 5, l, d && d + 5]),
    [9, 81, 1],
    [10, 79, 1],
    [11, 77, 1],
    [12, 75, 1],
    [13, 74, 1],
    [14, 72, 1.7]
  ]
];
const FORM = [0, 1, 0, 1, 2, 3, 2, 3, 0, 1],
  BASS = [
    { 0: 36, 3: 36, 6: 43, 9: 36, 12: 36, 13: 40, 14: 38 },
    { 0: 41, 3: 41, 6: 48, 9: 41, 12: 41, 13: 45, 14: 46 }
  ],
  CHORD = [
    [64, 67, 70],
    [65, 69, 72]
  ],
  LANE = [
    [72, 76, 79, 84],
    [72, 77, 81, 84]
  ];
// Wildfire only: a second bass that never sits still, a quick run of mallets, and a lift to a higher key for the last four phrases
const RUN = [
    [48, 60, 55, 60, 48, 60, 58, 60, 48, 60, 55, 60, 48, 50, 51, 52],
    [53, 65, 60, 65, 53, 65, 63, 65, 53, 65, 60, 65, 53, 52, 50, 49]
  ],
  lift = (m, p) => (m.wild && p > 15 ? 2 : 0);
// two ways to play it. One string is a phrase of half-beats, so every step falls on the beat, and a mallet plays along with each one (see LANE): x = one flower, J = two at once.
// fall = seconds from the top to the flower, w = how far off a press may be for Perfect, Great and Good
const EASY = [
  'x.....x...x.....',
  'x.....x...x...x.',
  'x.x...x...x...x.',
  'x.x...x...x.x.x.',
  'x.x.x.x...x.x.x.',
  'x.x...J...x.x.J.',
  'x.xx..x...x.x.x.',
  'x.x.x.x..xx.x.J.'
];
const HARD = [
  'x.x.x.x...x.x.x.',
  'x.xx..x..xx.x.x.',
  'x.x.x.x.x.x.x.J.',
  'x.xx..J..xx.x.J.',
  'xxx.x.x..xx.x.x.',
  'x.xx.xx..xx.xxx.',
  'x.x.xxx.x.x.J...',
  'xxxx..J..xx.xxx.',
  'x.xx.xx.x.x.xxJ.',
  'J...x.xxJ...x.J.',
  'x.xxxxx..xx.xxx.',
  'xxx.xxx.x.xxx.J.',
  'J.xx.xx.J.xx.xx.',
  'xxxxxxx..xx.xxJ.'
];
export const MODES = {
    bells: {
      n: 'Drift',
      seed: 5,
      fall: [2.4, 1.9],
      w: [0.1, 0.16, 0.22],
      fade: 3.4,
      bars: [0, 1, 1, 2, 2, 3, 2, 3, 4, 3, 4, 5, 3, 5, 4, 5, 6, 4, 6, 7].map(i => EASY[i])
    },
    wild: {
      n: 'Wildfire',
      wild: 1,
      seed: 9,
      fall: [1.7, 1.45],
      w: [0.065, 0.115, 0.17],
      fade: 6,
      bars: [0, 1, 0, 3, 1, 4, 2, 5, 6, 7, 5, 8, 9, 1, 9, 8, 10, 11, 12, 13].map(i => HARD[i])
    }
  },
  SLIPS = 5,
  LOSE = 3;
// the steps are fixed, and made to suit two hands: they take turns, neither has to cross over, and no flower comes twice in a hurry
function chart(m) {
  let z = m.seed;
  const R = () => {
      z = (z * 16807) % 2147483647;
      return z / 2147483647;
    },
    out = [],
    used = [-99, -99, -99, -99],
    N = m.bars.length;
  let hand = 0;
  [...(m.bars.join('') + 'J')].forEach((c, k) => {
    if (c === '.') return;
    const free = i => k - used[i] >= 2,
      pick = a => a[Math.floor(R() * a.length)];
    let who;
    if (c === 'J')
      who = pick(
        [
          [0, 3],
          [0, 3],
          [1, 2],
          [0, 1],
          [0, 2],
          [1, 3],
          [2, 3]
        ].filter(p => p.every(free))
      );
    else {
      const of = h => (h ? [3, 3, 1, 2] : [0, 0, 1, 2]).filter(free);
      let a = of(hand);
      if (!a.length) a = of((hand = 1 - hand));
      who = [pick(a)];
      hand = 1 - hand;
    }
    const p = Math.floor(k / 16),
      e = Math.min(1, p / (N - 4));
    for (const i of who) {
      used[i] = k;
      out.push({
        i,
        t: k * HALF,
        fall: m.fall[0] + (m.fall[1] - m.fall[0]) * e,
        n: LANE[p % 2][i] + lift(m, p),
        o: k * 1.7 + i,
        st: 0,
        a: 0
      });
    }
  });
  return out;
}
const KEYS = { ArrowLeft: 0, ArrowDown: 1, ArrowUp: 2, ArrowRight: 3, KeyA: 0, KeyS: 1, KeyW: 2, KeyD: 3 },
  NAMES = ['Left', 'Down', 'Up', 'Right'],
  HUE = ['#e2452f', '#2f8fe6', '#f0ab1e', '#9a45e0'],
  GAP = 2,
  TOP = 3.02,
  LAND = [0, TOP - 0.1, 0.24];

// ---- the shape of a bell flower, from its crown to its curled lip: [how wide, how low]
const SIDE = new THREE.SplineCurve(
  [
    [0.05, 0],
    [0.25, -0.045],
    [0.42, -0.2],
    [0.5, -0.48],
    [0.53, -0.8],
    [0.59, -1.08],
    [0.68, -1.3],
    [0.8, -1.43],
    [0.9, -1.41]
  ].map(p => new THREE.Vector2(...p))
);
function corolla(col, R) {
  const M = 5,
    nu = 16,
    nv = 30,
    N = M * nu,
    p = [],
    c = [],
    fx = [],
    lc = [],
    q = [],
    ix = [],
    k = new THREE.Color(col),
    tip = Array.from({ length: M }, () => [(R() - 0.5) * 0.07, (R() - 0.5) * 0.09]),
    pt = new THREE.Vector2();
  for (let j = 0; j <= nv; j++)
    for (let i = 0; i <= N; i++) {
      const m = Math.floor(i / nu) % M,
        s = ((i % nu) / nu) * 2 - 1,
        e = Math.pow(j / nv, 0.9),
        a = (i / N) * TAU,
        t = e * (0.7 + 0.3 * (1 - Math.pow(Math.abs(s), 1.35))),
        w = smooth((t - 0.15) / 0.5),
        far = smooth((t - 0.7) / 0.3);
      SIDE.getPoint(t, pt);
      const r = pt.x * (1 - 0.1 * w * Math.pow(Math.abs(s), 4) + 0.03 * w * Math.exp(-s * s * 60)) + far * tip[m][0],
        y = pt.y + far * (tip[m][1] + 0.035 * Math.sin(s * 7 + m)) * (1 - Math.abs(s));
      p.push(Math.cos(a) * r, y, Math.sin(a) * r);
      c.push(k.r, k.g, k.b);
      fx.push(0, 0);
      lc.push(Math.cos(a) * r, y, Math.sin(a) * r, 1);
      q.push(s, t, 0, m);
      if (j && i) {
        const u = j * (N + 1) + i;
        ix.push(u - N - 2, u - N - 1, u, u - N - 2, u, u - 1);
      }
    }
  const g = new THREE.BufferGeometry();
  for (const [n, v, z] of [
    ['position', p, 3],
    ['color', c, 3],
    ['fx', fx, 2],
    ['lc', lc, 4],
    ['q', q, 4]
  ])
    g.setAttribute(n, new THREE.Float32BufferAttribute(v, z));
  g.setIndex(ix);
  g.computeVertexNormals();
  const n = g.attributes.normal;
  for (let j = 0; j <= nv; j++) {
    const a = j * (N + 1),
      b = a + N,
      v = [0, 1, 2].map(i => n.array[a * 3 + i] + n.array[b * 3 + i]),
      l = Math.hypot(...v);
    for (const o of [a, b]) n.setXYZ(o, v[0] / l, v[1] / l, v[2] / l);
  }
  return g;
}
// q tells the shader what it is painting. z: 0 petal, 1 green, 2 arrow stone, 3 the heart that holds the light
const tag = (geo, f) => {
  const a = geo.attributes.position,
    q = new Float32Array(a.count * 4);
  for (let i = 0; i < a.count; i++) q.set(f(a.getX(i), a.getY(i), a.getZ(i)), i * 4);
  geo.setAttribute('q', new THREE.BufferAttribute(q, 4));
  return geo;
};
const ARROW = [
  [
    [-1, 0],
    [0, 1]
  ],
  [
    [0, -1],
    [-1, 0]
  ],
  [
    [0, 1],
    [1, 0]
  ],
  [
    [1, 0],
    [0, -1]
  ]
];
const petalSkin = `if(vQ.z<.5){float w=abs(vQ.x),v=vQ.y,mid=smoothstep(.09,.0,w),fan=smoothstep(.13,.0,abs(fract(w*(2.9-v*.5)+.5+sin(v*7.+vQ.w)*.05)-.5))*(1.-smoothstep(.9,1.,w)),br=smoothstep(.1,.0,abs(fract(v*11.-w*2.4+vQ.w*.3)-.5)-.0)*smoothstep(.02,.2,w);
  vein=clamp(mid*.8+fan*.5+br*.28,0.,1.)*smoothstep(.04,.3,v);float gr=texture2D(surf,vec2(vQ.x*.22+vQ.w*.37,v*.5)).g;vec3 pale=mix(b,vec3(.86,.78,.6),.62);b=mix(pale,b,smoothstep(.05,.62,v));b=mix(b,b*b*.95+b*.1,vein*.85);b*=(.74+gr*.5)*(1.-.38*smoothstep(.72,1.,w)*smoothstep(.1,.3,v));b=mix(b,mix(b,vec3(1.,.93,.84),.35),smoothstep(.93,1.,v/(.7+.3*(1.-pow(w,1.35))))*.55);
  if(!gl_FrontFacing)b=mix(b,pale,.35);rough=.52;thin=1.1;
  if(dist<16.&&gl_FrontFacing){vec2 dg=vec2((vQ.x+vQ.w*2.)*3.4,v*13.),ci=floor(dg);float h=fract(sin(dot(ci,vec2(41.3,289.1)))*43758.5);if(h>.86){vec2 z=(fract(dg)-.5-(vec2(fract(h*57.),fract(h*91.))-.5)*.3)*vec2(1.,.8);float rd=.13+.2*fract(h*33.),dl=length(z)/rd;if(dl<1.){vec3 tx=normalize(dFdx(vW)*dFdy(vQ.y)-dFdy(vW)*dFdx(vQ.y)+1e-9),ty=normalize(cross(n,tx));n=normalize(n+(tx*z.x+ty*z.y)/rd*1.1);b*=mix(1.18,.8,smoothstep(.55,1.,dl));rough=.06;}}}}
  else if(vQ.z>1.5&&vQ.z<2.5&&vQ.w>.5){vec2 z=vec2(dot(vQ.xy,ax),dot(vQ.xy,ay));float sh=max(abs(z.y)-.085,max(-z.x-.5,z.x-.1)),hd=max((abs(z.y)-(.52-z.x)*.78)*.79,-z.x-.02),d=min(sh,hd);ar=smoothstep(.025,-.025,d);b=mix(b*(1.-.6*smoothstep(.1,.0,abs(d-.02))),pc*.6,ar);rough=mix(rough,.5,ar);}
  else if(vQ.z>2.5){thin=.8;rough=.5;}
  b=mix(b,vec3(dot(b,vec3(.3,.59,.11)))*vec3(.62,.6,.66),hurt*.55*step(vQ.z,.5));`;
// light: what the flower adds when it rings. It shines through the petals, so the veins show dark, and it spills on what stands under it
const shine = `if(vQ.z<.5){float v=vQ.y,core=exp(-pow((v-.36)*2.3,2.));vec3 k=mix(pow(pc,vec3(1.4))*1.3,vec3(1.,.9,.72),.02+.2*core*min(g,1.));c=c*(1.-.6*min(g,1.))+k*(1.-vein*.62)*g*(.6+.8*core)*(gl_FrontFacing?1.:1.5)*(.75+.25*max(dot(n,V),0.));c+=pc*.05;}else if(vQ.z<1.5){vec3 d=vW-at;c+=b*pc*g*4.5*exp(-dot(d,d)*.42);}else if(vQ.z<2.5){vec3 d=vW-at;c+=b*pc*g*2.*exp(-dot(d,d)*.2)+pc*ar*(.5+min(g,1.)*.9);}else if(vQ.z<3.5)c+=mix(pc,vec3(1.,.9,.7),.6)*(.1+g*2.4);`;
const paint = (uni, dec = '', pose = '', swap = s => s) => {
  const m = litMat(false, {
    uni,
    dec: 'attribute vec4 q;varying vec4 vQ;uniform vec3 at;uniform float g,open,dent;' + dec,
    pose,
    world: 'vQ=q;' + (dec ? 'vI=ic;' : ''),
    fdec:
      'varying vec4 vQ;uniform vec3 pc,at;uniform vec2 ax,ay;uniform float g,hurt,show;' +
      (dec ? 'varying vec3 vI;' : ''),
    skin: petalSkin
  });
  m.fragmentShader = swap(
    m.fragmentShader
      .replace('vec3 b=vC;', 'vec3 b=vC;float vein=0.,ar=0.;')
      .replace('alpha=cut(vW);', 'if(show<.5)alpha=cut(vW);')
      .replace('gl_FragColor=vec4(fogged(c,vW),alpha);', shine + '$&')
  );
  return m;
};
const POSE = `vec3 pose(vec3 p){if(q.z>.5)return p;float v=q.y,a=atan(p.z,p.x);p.xz*=1.+(open*.09+.018*sin(time*1.3+a*2.+at.x))*v*v+.02*open*sin(a*5.+time*30.)*v*v;p.x*=1.-dent*.26*v;p.z*=1.+dent*.12*v;p.y*=1.+dent*.07;return p;}`;

export function makeBells(X) {
  const { scene, W, me, snd, cam, T } = X,
    still = X.calm ? 0.35 : 1;
  // the row stands on the shore, the pond in front of it and the old tree behind. Local x runs along the row, z towards you
  const C = V(-35, 0, -16),
    F = (7 / 16) * TAU,
    c = Math.cos(F),
    s = Math.sin(F),
    root = new THREE.Group(),
    P = (x, y, z, o = V(0, 0, 0)) => o.set(C.x - s * x - c * z, y, C.z + c * x - s * z),
    tmp = V(0, 0, 0),
    white = new THREE.Color(1, 0.92, 0.78);
  root.position.copy(C);
  root.rotation.y = Math.atan2(-c, -s);
  root.visible = false;
  scene.add(root);
  const row = HUE.map((h, i) => {
    const x = (i - 1.5) * GAP,
      side = i < 2 ? -1 : 1,
      pc = new THREE.Color(h),
      uni = {
        g: { value: 0 },
        open: { value: 0 },
        dent: { value: 0 },
        hurt: { value: 0 },
        show: { value: 0 },
        pc: { value: pc.clone() },
        at: { value: P(x, TOP - 0.8, 0) },
        ax: { value: new THREE.Vector2(...ARROW[i][0]) },
        ay: { value: new THREE.Vector2(...ARROW[i][1]) }
      },
      mat = paint(uni, '', POSE);
    const add = (geo, to, f) => {
        if (f) tag(geo, f);
        const m = new THREE.Mesh(geo, mat);
        m.frustumCulled = false;
        to.add(m);
        return m;
      },
      green = () => [0, 0, 1, 0];
    // what it grows from: a mossy tussock, a rosette of leaves, and a stem that bows over behind the flower
    const b = new Build(700 + i),
      R = () => b.R(),
      G1 = ['#5d7d43', '#6b8a48', '#537545'],
      bow = [
        [side * 0.3, 0.1, -0.5],
        [side * 0.36, 0.95, -0.72],
        [side * 0.34, 2, -0.82],
        [side * 0.24, 2.95, -0.72],
        [side * 0.1, 3.42, -0.36],
        [0, 3.38, -0.06],
        [0, TOP + 0.1, 0]
      ];
    made(b, MT.MOSS, () => {
      b.blob(0.86, '#5b6a2a', 0, -0.1, -0.1, [1, 0.36, 0.92], { rough: 0.3 });
      b.blob(0.4, '#66752f', side * 0.42, 0.06, -0.42, [1, 0.5, 1], { rough: 0.3 });
    });
    fuzz(b, 0, -0.08, -0.1, 0.86, 0.34, 0.8, 46, 0.2, ['#66752f', '#7d8a36', '#56682f'], { low: 0.9 });
    made(b, MT.LEAF, () => limb(b, bow, 0.062, 0.03, '#6f7f48'));
    const leaf = (o, a, l, w, up, k, sag = 0.5) => {
      const A = Math.cos(a),
        S = Math.sin(a);
      b.strip(
        TILE.leaf,
        [0, 0.25, 0.5, 0.75, 1].map(t => [
          o[0] + A * l * t * (1 - up * 0.3 * t),
          o[1] + l * (up * t - sag * t * t),
          o[2] + S * l * t * (1 - up * 0.3 * t)
        ]),
        [-S, 0, A],
        w,
        k,
        [A * 0.3, 1, S * 0.3],
        { sway: 0.05, vary: 0.12, cup: 0.12, pure: 1 }
      );
    };
    for (let k = 0; k < 7; k++) {
      const a = k * 2.4 + i * 1.3;
      leaf(
        [side * 0.3 + Math.cos(a) * 0.05, 0.12, -0.5 + Math.sin(a) * 0.05],
        Math.sin(a) > 0.55 ? a + 1.1 : a,
        0.62 + R() * 0.22,
        0.3,
        0.62 + R() * 0.3,
        G1[k % 3],
        0.62
      );
    }
    leaf([side * 0.36, 1.05, -0.73], side > 0 ? -0.5 : -2.64, 0.62, 0.24, 0.75, G1[0]);
    leaf([side * 0.35, 1.6, -0.79], side > 0 ? -2.3 : -0.84, 0.52, 0.2, 0.8, G1[1]);
    leaf([side * 0.32, 2.2, -0.81], side > 0 ? -0.9 : -2.24, 0.4, 0.16, 0.9, G1[2]);
    for (let k = 0; k < 9; k++) {
      const a = k * 2.4,
        r = 0.55 + R() * 0.2,
        l = 0.3 + R() * 0.28;
      b.strip(
        TILE.grass,
        [
          [Math.cos(a) * r, 0.0, Math.sin(a) * r - 0.15],
          [Math.cos(a) * r * 1.25, l, Math.sin(a) * r * 1.2 - 0.15]
        ],
        [-Math.sin(a), 0, Math.cos(a)],
        l,
        '#78853f',
        [Math.cos(a) * 0.2, 1, Math.sin(a) * 0.2],
        { sway: 0.12, vary: 0.2 }
      );
    }
    const plant = new THREE.Group();
    plant.position.x = x;
    root.add(plant);
    add(b.finish().geo, plant, green);
    // the bell: petals, a calyx to hold them, and a pale heart that hangs like a clapper
    const bell = new THREE.Group();
    bell.position.set(0, TOP + 0.1, 0);
    plant.add(bell);
    const low = new THREE.Group();
    low.position.y = -0.1;
    low.rotation.y = 0.3 + i * 1.1;
    const nod = new THREE.Group();
    nod.rotation.x = -0.4;
    bell.add(nod);
    nod.add(low);
    add(corolla(h, R), low);
    const y = new Build(720 + i);
    made(y, MT.LEAF, () => {
      y.blob(0.115, '#66803f', 0, 0.0, 0, [1.15, 0.8, 1.15], { rough: 0.1 });
      y.tube(
        [
          [0, 0.12, 0],
          [0, 0.05, 0],
          [0, 0, 0]
        ],
        0.034,
        0.06,
        '#6f7f48'
      );
    });
    for (let k = 0; k < 5; k++) {
      const a = ((k + 0.5) / 5) * TAU,
        A = Math.cos(a),
        S = Math.sin(a);
      y.strip(
        TILE.leaf,
        [
          [0.05, 0.035],
          [0.2, 0.03],
          [0.36, -0.055],
          [0.5, -0.12],
          [0.64, -0.13]
        ].map(([r, h]) => [A * r, h, S * r]),
        [-S, 0, A],
        0.34,
        '#6b8a48',
        [A * 0.5, 1, S * 0.5],
        { sway: 0, vary: 0.1, pure: 1 }
      );
    }
    add(y.finish().geo, low, green);
    const z = new Build(740 + i);
    z.mt = MT.PLAIN;
    z.tube(
      [
        [0, -0.05, 0],
        [0.02, -0.7, 0.01],
        [0, -1.36, 0]
      ],
      0.03,
      0.036,
      '#f2e6bd'
    );
    for (let k = 0; k < 3; k++) {
      const a = (k / 3) * TAU;
      z.tube(
        [
          [0, -1.34, 0],
          [Math.cos(a) * 0.07, -1.45, Math.sin(a) * 0.07],
          [Math.cos(a) * 0.15, -1.44, Math.sin(a) * 0.15]
        ],
        0.034,
        0.02,
        '#f7e3a0'
      );
    }
    for (let k = 0; k < 5; k++) {
      const a = ((k + 0.5) / 5) * TAU,
        A = Math.cos(a),
        S = Math.sin(a);
      z.tube(
        [
          [A * 0.05, -0.1, S * 0.05],
          [A * 0.17, -0.6, S * 0.17],
          [A * 0.2, -1.02, S * 0.2]
        ],
        0.013,
        0.01,
        '#efe0b4'
      );
      z.blob(0.045, '#e9b64a', A * 0.2, -1.08, S * 0.2, [0.8, 1.7, 0.8], { rough: 0.1 });
    }
    add(z.finish().geo, low, () => [0, 0, 3, 0]);
    // a river stone with the arrow for this flower worn into it. Phones have pads to tap instead
    if (!X.touch) {
      const g = new THREE.IcosahedronGeometry(1, 5),
        a = g.attributes.position,
        o = i * 3.1;
      for (let k = 0; k < a.count; k++) {
        const X = a.getX(k),
          Y = a.getY(k),
          Z = a.getZ(k),
          e = 1 + 0.035 * Math.sin(X * 2.2 + o) * Math.sin(Y * 2.7 + o) + 0.02 * Math.sin(Z * 3 + X * 2 + o);
        a.setXYZ(k, X * e, Y * e, Z * e);
      }
      const r = new Build(760 + i);
      r.mt = MT.STONE;
      r.add(g, '#8b8780', [0, 0, 0], [0, 0, 0], [0.52, 0.45, 0.2], 0, 0, 0.04);
      const st = add(r.finish().geo, plant, (x, y, z) => [x / 0.62, y / 0.62, 2, z > -0.02 ? 1 : 0]);
      st.position.set(0, 0.3, 0.82);
      st.rotation.x = -0.3;
    }
    const key = document.createElement('button');
    key.setAttribute('aria-label', `${NAMES[i]} flower`);
    key.style.setProperty('--c', h);
    key.addEventListener('pointerdown', e => {
      e.preventDefault();
      strike(i, e);
    });
    key.addEventListener('click', e => {
      if (!e.detail) strike(i, e);
      key.blur();
    });
    $('#bar').append(key);
    const word = document.createElement('b');
    word.className = 'jw';
    $('#hud').append(word);
    return {
      i,
      x,
      uni,
      bell,
      low,
      key,
      word,
      c: pc,
      hot: pc.clone().lerp(white, 0.12),
      lamp: new THREE.Color(['#ff3a1f', '#1f8dff', '#ffb300', '#a033ff'][i]),
      at: uni.at.value,
      k: 0,
      soon: 0,
      d: 0,
      h: 0,
      a: 0,
      v: 0,
      b: 0,
      w: 0,
      side: 1,
      cool: 0
    };
  });

  // ---- the lights that fall: plain round spores of light, each in the colour of its lane
  const POOL = 44,
    fb = (() => {
      const b = new Build(790);
      b.mt = 1;
      b.add(new THREE.SphereGeometry(0.12, 20, 14), '#ffffff', [0, 0, 0], [0, 0, 0], [1, 1, 1], 0, 0, 0.02);
      return tag(b.finish().geo, () => [0, 0, 3, 0]);
    })();
  const ic = new THREE.InstancedBufferAttribute(new Float32Array(POOL * 3), 3);
  fb.setAttribute('ic', ic);
  const fm = paint(
      {
        g: { value: 0.5 },
        open: { value: 0 },
        dent: { value: 0 },
        hurt: { value: 0 },
        show: { value: 1 },
        pc: { value: new THREE.Color(1, 1, 1) },
        at: { value: V(0, -99, 0) },
        ax: { value: new THREE.Vector2(1, 0) },
        ay: { value: new THREE.Vector2(0, 1) }
      },
      'attribute vec3 ic;varying vec3 vI;',
      'vec3 pose(vec3 p){return p*(1.+.07*sin(time*5.+ic.x*9.+ic.z*5.));}',
      s => s.replace('c+=mix(pc,vec3(1.,.9,.7),.6)*(.1+g*2.4);', 'c=vI*(1.05+.5*pow(max(dot(n,V),0.),2.));')
    ),
    flies = new THREE.InstancedMesh(fb, fm, POOL),
    dummy = new THREE.Object3D();
  flies.frustumCulled = false;
  flies.count = 0;
  flies.visible = false;
  scene.add(flies);

  // ---- sound: bells for hits, a dull knock for misses, and the song itself, booked a moment ahead on the sound card's own clock
  const tone = (hz, dl, len, v, type = 'sine', to, at, bus) => {
    const q = snd.tap;
    if (!q.A) return;
    const { A, out } = q,
      t = at ?? A.currentTime + Math.max(0, dl),
      o = A.createOscillator(),
      g = A.createGain();
    o.type = type;
    o.frequency.setValueAtTime(hz, t);
    if (to) o.frequency.exponentialRampToValueAtTime(to, t + len * 0.7);
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(v, t + Math.min(0.006, len / 4));
    g.gain.exponentialRampToValueAtTime(0.0001, t + len);
    o.connect(g).connect(bus || out);
    o.start(t);
    o.stop(t + len + 0.05);
  };
  const peal = (n, v = 1, rich = 0, len = 1) => {
      const f = midi(n + 12);
      tone(f, 0, 0.9 * len, 0.05 * v);
      tone(f * 2, 0, 0.6 * len, (0.014 + 0.012 * rich) * v);
    },
    thud = () => {
      tone(150, 0, 0.16, 0.08, 'sine', 80);
    };
  // short notes are made once and kept, like a console's samples, so a busy song stays light. A part is [pitch, length, loudness, overtones, pitch it slides to]
  const SHAPE = {
      sine: [[1, 1]],
      triangle: [
        [1, 0.81],
        [3, -0.09],
        [5, 0.032]
      ],
      square: [
        [1, 1.27],
        [3, 0.42],
        [5, 0.25],
        [7, 0.18]
      ]
    },
    kept = new Map();
  const hit = (t, bus, v, ...parts) => {
    const { A } = snd.tap,
      key = A.sampleRate + JSON.stringify(parts);
    let b = kept.get(key);
    if (!b) {
      const sr = A.sampleRate;
      b = A.createBuffer(1, Math.ceil(Math.max(...parts.map(q => q[1])) * sr), sr);
      const o = b.getChannelData(0);
      for (const [hz, len, amp, type, to] of parts) {
        const n = len * sr;
        let ph = 0;
        for (let i = 0; i < n; i++) {
          const x = i / n,
            e = amp * Math.min(1, i / sr / 0.005) * Math.exp(-7.6 * x) * Math.min(1, (1 - x) * 12);
          ph += ((to ? hz * Math.pow(to / hz, Math.min(1, x / 0.7)) : hz) / sr) * TAU;
          let y = 0;
          for (const [m, a] of SHAPE[type]) y += a * Math.sin(ph * m);
          o[i] += y * e;
        }
      }
      kept.set(key, b);
    }
    const n = A.createBufferSource(),
      g = A.createGain();
    n.buffer = b;
    g.gain.value = v;
    n.connect(g).connect(bus);
    n.start(t);
  };
  // the instruments. mallet: a marimba, or up high a music box. flute: a round whistle that slides into its notes and wavers on the long ones
  const mallet = (n, t, v, len = 0.4) => {
    const f = midi(n);
    hit(t, r.voice, v, [f, len, 1, 'sine'], [f * 4, len * 0.3, 0.22, 'sine'], [f, len * 0.45, 0.3, 'triangle']);
  };
  const flute = (n, t, L, v, fall) => {
    const { A } = snd.tap,
      g = A.createGain(),
      f = midi(n),
      w = A.createOscillator(),
      wd = A.createGain();
    w.frequency.value = 5.6;
    wd.gain.setValueAtTime(0, t);
    if (L > 0.4) {
      wd.gain.setValueAtTime(0, t + 0.16);
      wd.gain.linearRampToValueAtTime(16, t + 0.34);
    }
    for (const [type, k, a] of [
      ['sine', 1, 1],
      ['triangle', 1, 0.45],
      ['sine', 2, 0.2],
      ['sine', 3, 0.07]
    ]) {
      const o = A.createOscillator(),
        q = A.createGain();
      o.type = type;
      q.gain.value = a;
      o.frequency.setValueAtTime(f * k * 0.97, t);
      o.frequency.exponentialRampToValueAtTime(f * k, t + 0.04);
      if (fall) {
        o.frequency.setValueAtTime(f * k, t + L * 0.68);
        o.frequency.exponentialRampToValueAtTime(midi(fall) * k, t + L);
      }
      wd.connect(o.detune);
      o.connect(q).connect(g);
      o.start(t);
      o.stop(t + L + 0.08);
    }
    w.connect(wd);
    w.start(t);
    w.stop(t + L + 0.08);
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(v, t + 0.018);
    g.gain.linearRampToValueAtTime(v * 0.72, t + Math.min(0.12, L * 0.5));
    g.gain.setValueAtTime(v * 0.72, t + L * 0.82);
    g.gain.linearRampToValueAtTime(0, t + L + 0.05);
    g.connect(r.voice);
  };
  const block = (t, v, hz = 880) => hit(t, r.dry, v, [hz, 0.07, 1, 'sine', hz * 0.8], [hz * 1.52, 0.04, 0.4, 'sine']);
  // one half-beat of the song, k, at the sound card's time t. The mallets play the very steps you see, so the arrows are the music
  function beat(k, t, rich) {
    const end = MODES.bells.bars.length * 16,
      h = ((k % 16) + 16) % 16,
      p = Math.floor(k / 16),
      c = p & 1,
      wild = r.m.wild,
      up = lift(r.m, p);
    if (k < 0) {
      if (k >= -8 && h % 2 === 0) block(t, 0.16, h === 8 ? 1175 : 880);
      if (k >= -3) mallet([67, 69, 70][k + 3], t, 0.1);
      return;
    }
    for (const q of r.notes) if (Math.round(q.t / HALF) === k) mallet(q.n, t, 0.13);
    if (k >= end) {
      if (k === end) {
        for (const n of [48, 60, 64, 67, 72]) mallet(n + up, t, 0.09, 1.6);
        hit(t, r.dry, 0.3, [midi(36 + up), 0.9, 1, 'triangle']);
      }
      return;
    }
    const again = p >= FORM.length,
      soft = again ? 0.8 : 1;
    for (const [a, n, l, d] of TUNE[FORM[p % FORM.length]])
      if (Math.floor(a) === h) {
        const at = t + (a - h) * HALF;
        flute(n + up, at, l * HALF * 0.94, 0.115 * soft, d && d + up);
        if (again) mallet(n + 12 + up, at, 0.06, 0.5);
      }
    const b = BASS[c][h];
    if (b) {
      hit(t, r.dry, 0.3, [midi(b + up), HALF * 1.7, 1, 'triangle'], [midi(b + 12 + up), HALF * 0.8, 0.3, 'sine']);
    }
    if (h % 4 === 2) for (const n of CHORD[c]) mallet(n + up, t, 0.035 + 0.015 * rich, 0.2);
    if (h % (wild ? 2 : 8) === 0) hit(t, r.dry, 0.3, [120, 0.14, 1, 'sine', 52]);
    if (h % 4 === 2) block(t, 0.07);
    if (rich > 0.3 && h % 2) block(t, 0.03 * rich, 1320);
    if (!wild) return;
    const n = midi(RUN[c][h] + up),
      mid = t + HALF / 2,
      full = p > 3;
    hit(t, r.dry, 0.13, [n, HALF * 0.85, 1, 'triangle'], [n, HALF * 0.6, 0.27, 'square']);
    if (full && h % 4 === 3) hit(mid, r.dry, 0.1, [n, HALF * 0.4, 1, 'triangle']);
    if (full) mallet([...CHORD[c], CHORD[c][1]][h % 4] + 12 + up, mid, 0.045, 0.16);
    block(mid, h % 2 ? 0.05 : 0.025, h % 4 === 1 ? 660 : 990);
    if (h > 13 && c)
      for (const e of [0, 0.5]) hit(t + e * HALF, r.dry, 0.16, [190 + (h - 14 + e) * 60, 0.1, 1, 'sine', 120]);
  }
  // open the song's own mixer, with a console's short echo, and line it up: song time s is heard when the sound card's clock reads s + r.t0 + its delay
  function roll(A) {
    hush(r);
    const g = (r.bus = A.createGain()),
      now = A.currentTime + 0.03,
      d = A.createDelay(1),
      dim = A.createBiquadFilter(),
      back = A.createGain();
    g.gain.setValueAtTime(0, now - 0.03);
    g.gain.linearRampToValueAtTime(X.touch ? 0.55 : 0.95, now + 0.02);
    g.connect(snd.tap.out);
    r.voice = A.createGain();
    r.voice.connect(g);
    r.dry = A.createGain();
    r.dry.connect(g);
    d.delayTime.value = HALF * 1.5;
    dim.type = 'lowpass';
    dim.frequency.value = 2400;
    back.gain.value = 0.26;
    r.voice.connect(d).connect(dim).connect(back).connect(d);
    back.connect(g);
    r.next = Math.ceil((now - r.t0) / HALF);
  }

  // ---- playing
  // while Wildfire plays the fish cannot rest: they dart about, and leap on the beat. pool = the water you can see beside the flowers
  const stir = (X.herd.stir = { k: 0, n: 0, x: 0, z: 0, pool: [], wide: [] });
  for (let x = -8; x <= 0; x += 0.5)
    for (let z = 1; z <= 4; z += 0.5) {
      P(x, 0, z, tmp);
      if (X.life.shal.ok(tmp.x, tmp.z)) (x <= -4 ? stir.wide : stir.pool).push([tmp.x, tmp.z]);
    }
  P(-4.6, 0, 1.6, tmp);
  stir.x = tmp.x;
  stir.z = tmp.z;
  const unsettle = dt => {
    const go = r && r.m.wild && !r.done && r.s > -1.5;
    stir.k += ((go ? (0.4 + 0.6 * smooth(r.s / 30)) * (X.calm ? 0.3 : 1) : 0) - stir.k) * damp(go ? 1.2 : 0.7, dt);
    if (go) stir.n = Math.floor(r.s / HALF / 2);
    stir.at = innerWidth < innerHeight ? stir.pool : stir.wide;
  };
  let r = null,
    on = 0,
    seen = 0,
    fit = null;
  const sparks = [];
  // five little lights under the score: each miss puts one out, and the fifth sends some of your fireflies away
  const slips = document.createElement('div');
  slips.id = 'slips';
  $('#rs').after(slips);
  for (let i = 0; i < SLIPS; i++) slips.append(document.createElement('i'));
  const mine = document.createElement('b');
  slips.append(mine);
  const tally = () => {
    [...slips.children].forEach((e, i) => {
      if (i < SLIPS) e.classList.toggle('out', i < r.slip);
    });
    const n = X.G().swarm;
    mine.textContent = n;
    slips.setAttribute('aria-label', `${r.slip} of ${SLIPS} misses. ${n} fireflies with you.`);
  };
  function slip(n) {
    if (r.slipT === n.t) return;
    r.slipT = n.t;
    if (++r.slip >= SLIPS) {
      const k = X.shed(LOSE);
      r.lost += k;
      r.slip = 0;
      if (k) {
        snd.scatter();
        mine.animate(
          [
            { transform: 'scale(1)' },
            { transform: 'scale(1.5)', color: '#ff8f6b', offset: 0.25 },
            { transform: 'scale(1)' }
          ],
          { duration: 900, easing: 'cubic-bezier(.16,1,.3,1)' }
        );
        X.say(`Five misses. ${k} ${k === 1 ? 'firefly' : 'fireflies'} flew off.`, 2.2);
      }
    }
    tally();
  }
  // where the camera stands: far enough for all four lanes, level with the row so the lanes fall straight
  function frame() {
    const w = innerWidth,
      h = innerHeight;
    if (fit && fit.w === w && fit.h === h) return fit;
    const tall = w < h,
      tan = Math.tan(((tall ? 72 : 58) * Math.PI) / 360),
      low = X.touch ? Math.min(0.46, (2 * (h < 500 ? 96 : 122)) / h) : 0.1,
      base = X.touch ? 1.1 : -0.32,
      z = X.touch ? 0.5 : 1.3,
      d = Math.max(9.4, 4.45 / ((tan * w) / h) + 0.3),
      half = tan * d;
    // the lowest thing you must see (stones, or the flowers above the pads) sits just over the bottom margin
    const y = base + (1 - low) * tan * (d - z);
    return (fit = {
      w,
      h,
      d,
      y,
      top: Math.min(TOP + (tall ? 9 : 6.6), y + tan * (d - LAND[2]) * (1 - (2 * (tall ? 124 : 78)) / h))
    });
  }
  const eye = V(0, 0, 0),
    aim = V(0, 0, 0),
    view = () => {
      if (!r) return null;
      const f = frame(),
        e = X.calm ? 1 : 1 - Math.pow(1 - cl(r.age / 3, 0, 1), 4),
        t = X.calm ? 0 : T();
      P(Math.sin(t * 0.23) * 0.07, f.y + (1 - e) * 0.7 + Math.sin(t * 0.31) * 0.05, f.d * (1 + (1 - e) * 0.28), eye);
      P(Math.sin(t * 0.23) * 0.03, f.y, 0, aim);
      return { p: eye, l: aim };
    };
  const tell = (b, t, hot) => {
    b.word.textContent = t;
    b.word.style.color = hot || '';
    b.word.getAnimations().forEach(a => a.cancel());
    const at = 'translate(-50%,-50%) ';
    b.word.animate(
      X.calm
        ? [{ opacity: 1 }, { opacity: 1, offset: 0.7 }, { opacity: 0 }]
        : [
            { opacity: 0, transform: at + 'translateY(10px) scale(.8)' },
            { opacity: 1, transform: at + 'scale(1.06)', offset: 0.18 },
            { opacity: 1, transform: at + 'scale(1)', offset: 0.62 },
            { opacity: 0, transform: at + 'translateY(-8px)' }
          ],
      { duration: 760, easing: 'cubic-bezier(.16,1,.3,1)' }
    );
  };
  const poke = b => {
    b.side = -b.side;
    b.v += b.side * 4 * still;
    b.h = 1;
    b.dv = (b.dv || 0) + 11;
    b.k *= 0.3;
    thud();
  };
  const ringOut = (b, n, best) => {
    const rich = smooth(r.run / 24);
    b.side = -b.side;
    b.v += b.side * (best ? 1.9 : 1.4) * still;
    b.want = best ? 1.15 : 0.8;
    b.h = 0;
    peal(n, best ? 1 : 0.8, rich, r.m.fade > 5 ? 0.5 : 1);
    for (let i = 0, m = (best ? 9 : 5) + Math.round(rich * 9); i < m; i++) {
      const a = (i / m) * TAU + Math.random() * 0.5;
      sparks.push({
        b,
        a,
        r: 0.5 + Math.random() * (0.6 + rich * 0.5),
        u: 0.25 + Math.random() * 0.9,
        z: Math.random() * 0.5,
        t: 0,
        d: 0.6 + Math.random() * 0.5
      });
    }
  };
  const now = e => {
    const w = e && e.timeStamp ? (e.timeStamp - seen) / 1000 : 0;
    return r.s + (w > 0 && w < 0.08 ? w : 0);
  };
  // you touched flower i. The closest firefly within reach counts; with none in reach, the flower is only startled
  function strike(i, e) {
    if (!r || r.done || !X.live()) return;
    const b = row[i],
      t = now(e);
    let q = null,
      gap = 9,
      near = 9;
    for (const n of r.notes) {
      if (n.i !== i || n.st) continue;
      const d = Math.abs(n.t - t);
      near = Math.min(near, d);
      if (d <= r.m.w[2] && d < gap) {
        gap = d;
        q = n;
      }
    }
    press(b);
    if (!q) {
      if (t - (b.last ?? -9) < 0.16 || t < -1.2) return;
      r.stray++;
      r.run = 0;
      poke(b);
      tell(b, near < 0.9 ? 'Too soon' : 'Not yet');
      return;
    }
    const best = gap <= r.m.w[0],
      fine = gap <= r.m.w[1];
    q.st = 1;
    q.end = 0;
    b.last = t;
    r.hit++;
    r.pts += best ? 1 : fine ? 0.8 : 0.5;
    if (best) r.best++;
    r.top = Math.max(r.top, ++r.run);
    ringOut(b, q.n, best);
    tell(b, best ? 'Perfect' : fine ? 'Great' : 'Good', best ? '#ffd688' : '#f6ecd6');
  }
  const press = b => {
    b.key.classList.add('lit');
    X.note?.(P(b.x, 1.02, 0.3, new THREE.Vector3()));
    clearTimeout(b.off);
    b.off = setTimeout(() => b.key.classList.remove('lit'), 170);
  };
  addEventListener('keydown', e => {
    const i = KEYS[e.code];
    if (i === undefined || e.repeat || e.metaKey || e.ctrlKey || e.altKey) return;
    strike(i, e);
  });
  // a click or a tap on a flower, or anywhere in its lane below the falling lights
  function tap(e) {
    if (!r) return false;
    let best = null,
      bd = 1e9;
    const s0 = tmp.copy(row[0].at).project(cam).x,
      s1 = tmp.copy(row[1].at).project(cam).x,
      wide = ((s1 - s0) * innerWidth) / 4;
    for (const b of row) {
      tmp.copy(b.at).project(cam);
      const d = Math.abs((tmp.x * 0.5 + 0.5) * innerWidth - e.clientX);
      if (d < bd) {
        bd = d;
        best = b;
      }
    }
    P(0, TOP + 1.1, 0, tmp).project(cam);
    if (best && bd <= wide * 1.05 && e.clientY > (0.5 - tmp.y * 0.5) * innerHeight) strike(best.i, e);
    return true;
  }
  const score = () => Math.round(cl((r ? r.pts - r.stray * 0.25 : 0) / (r ? r.notes.length : 1), 0, 1) * 100);
  const start = id => {
    snd.start();
    snd.lull(0.2);
    r = {
      id,
      m: MODES[id],
      s: -LEAD,
      age: 0,
      notes: chart(MODES[id]),
      pts: 0,
      hit: 0,
      best: 0,
      run: 0,
      top: 0,
      stray: 0,
      next: 0,
      lat: 0,
      done: 0,
      slip: 0,
      lost: 0
    };
    tally();
    sparks.length = 0;
    for (const b of row) {
      b.last = -9;
      b.soon = 0;
    }
  };
  const hush = q => {
      const A = snd.tap.A;
      if (!q || !q.bus) return;
      const g = q.bus;
      g.gain.setTargetAtTime(0, A.currentTime, 0.06);
      setTimeout(() => g.disconnect(), 600);
      q.bus = null;
    },
    stop = () => {
      hush(r);
      snd.lull(1);
      r = null;
      for (const b of row) {
        b.key.classList.remove('lit');
        b.word.getAnimations().forEach(a => a.cancel());
      }
    };

  // the song. Everything hangs on one clock, r.s: the falls, the judging, and the sounds, which are booked a moment ahead of it
  function play(dt) {
    r.age += dt;
    r.s += dt;
    seen = performance.now();
    const A = snd.tap.A,
      rich = smooth(r.run / 24);
    // follow the sound card, and keep reading its delay (the limiter adds 6 ms, and headphones can take a while to own up to theirs), so the falls land on the beat you hear
    if (A && A.state === 'running') {
      const L = 0.006 + Math.min(0.4, A.outputLatency || A.baseLatency || 0),
        e = r.bus ? A.currentTime - (r.lat += (L - r.lat) * damp(3, dt)) - r.t0 - r.s : 9;
      if (e > 0.5 || e < -0.12) {
        r.lat = L;
        r.t0 = A.currentTime - L - r.s;
        roll(A);
      } else r.s += e > 0.06 ? e : Math.max(-dt * 0.4, e * Math.min(1, dt * 5));
      for (; r.next * HALF + r.t0 < A.currentTime + 0.25; r.next++)
        if (r.next * HALF + r.t0 >= A.currentTime) beat(r.next, r.next * HALF + r.t0, rich);
    }
    const w = r.m.w[2];
    for (const b of row) b.near = 0;
    for (const n of r.notes) {
      const b = row[n.i];
      if (!n.st) {
        b.near = Math.max(b.near, smooth(1 - (n.t - r.s) / (n.fall * 0.3)));
        if (r.s > n.t + w) {
          n.st = 2;
          n.end = 0;
          r.run = 0;
          poke(b);
          tell(b, 'Missed');
          slip(n);
        }
      } else n.end += dt;
      n.u = (n.t - r.s) / n.fall;
    }
    const last = r.notes[r.notes.length - 1];
    if (!r.done && r.s > last.t + 2.4) r.done = 1;
    return r.done;
  }
  document.addEventListener('visibilitychange', () => {
    if (r && document.hidden) hush(r);
  });
  function update(dt, vis) {
    if (r && r.bus && !X.live()) hush(r); // the map is open: the song waits
    unsettle(dt);
    root.visible = vis;
    if (!vis) return;
    on += ((r ? 1 : 0) - on) * damp(r ? 3 : 1.6, dt);
    const t = T(),
      rich = r ? smooth(r.run / 24) : 0,
      f = r && frame();
    for (const b of row) {
      const u = b.uni;
      // on a quiet night the flowers answer you too: brush one and it rings
      b.cool -= dt;
      if (!r && b.cool <= 0 && me.pace > 0.12 && b.at.distanceTo(me.p) < 1.5) {
        b.cool = 0.9;
        b.v += 1.6 * still * (b.side = -b.side);
        b.want = 0.6;
        snd.ring([0, 2, 3, 5][b.i], 0.8);
      }
      if (b.want) {
        b.k += (b.want * 1.25 - b.k) * damp(24, dt);
        if (b.k >= b.want) b.want = 0;
      } else b.k += -b.k * damp(r ? r.m.fade : 2.7, dt);
      b.soon += ((b.near || 0) * (r ? 1 : 0) - b.soon) * damp(9, dt);
      b.h += -b.h * damp(2.6, dt);
      b.o = (b.o || 0) + (b.k - (b.o || 0)) * damp(9, dt);
      for (let n = 0, m = Math.ceil(dt / 0.012), q = dt / m; n < m; n++) {
        b.v += (-b.a * 74 - b.v * 4.6) * q;
        b.a += b.v * q;
        b.dv = (b.dv || 0) + (-b.d * 210 - (b.dv || 0) * 15) * q;
        b.d += b.dv * q;
      }
      b.bell.rotation.z = b.a + Math.sin(t * 0.9 + b.i * 1.7) * 0.03 * still;
      b.bell.rotation.x = Math.sin(t * 0.7 + b.i * 2.3) * 0.025 * still + Math.abs(b.a) * -0.12;
      u.g.value = 0.05 + 0.02 * Math.sin(t * 1.1 + b.i) + b.k + b.soon * 0.3 + rich * 0.16 * on;
      u.open.value = b.o;
      u.dent.value = b.d;
      u.hurt.value = b.h;
      u.show.value = on > 0.5 || r ? 1 : 0;
      if (r) {
        P(b.x, 1.02, 0.3, tmp).project(cam);
        const x = Math.round((tmp.x * 0.5 + 0.5) * innerWidth),
          y = Math.round((0.5 - tmp.y * 0.5) * innerHeight);
        if (x !== b.sx || y !== b.sy) {
          b.sx = x;
          b.sy = y;
          b.word.style.left = b.key.style.left = x + 'px';
          b.word.style.top = y + 'px';
        }
      }
    }
    for (let i = sparks.length - 1; i >= 0; i--) if ((sparks[i].t += dt / sparks[i].d) >= 1) sparks.splice(i, 1);
    // place the spores
    let n = 0;
    if (r)
      for (const q of r.notes) {
        if (n >= POOL) break;
        const b = row[q.i],
          sink = q.st === 1 ? smooth(q.end / 0.22) : 0;
        q.a = q.st === 2 ? 1 - smooth((q.end - 0.25) / 0.75) : (1 - sink) * smooth((1 - q.u) / 0.16);
        if (!(q.u < 1) || q.a <= 0.001 || (q.st && q.end > 1.1)) {
          q.a = 0;
          continue;
        }
        const u = Math.max(0, q.u),
          H = f.top - LAND[1],
          w = smooth(u * 3) * still,
          x = b.x + Math.sin(t * 2.3 + q.o) * 0.09 * w,
          z = LAND[2] + Math.cos(t * 1.9 + q.o) * 0.06 * w;
        let y = LAND[1] + 0.13 + H * u,
          X1 = x,
          tilt = Math.sin(t * 2.3 + q.o) * 0.16;
        if (q.st === 1) y -= sink * 0.3;
        if (q.st === 2) {
          const e = q.end,
            j = smooth(e / 0.1) * (1 - smooth((e - 0.1) / 0.2));
          y += -0.12 * j + smooth((e - 0.12) / 0.5) * 0.5 - smooth((e - 0.4) / 0.8) * 1.1;
          X1 += -b.side * smooth((e - 0.1) / 0.9) * 0.75;
          tilt += -b.side * smooth(e / 0.8) * 1.6;
        }
        q.p = P(X1, y, z, q.p);
        dummy.position.copy(q.p);
        dummy.rotation.set(0, root.rotation.y, 0);
        dummy.rotateZ(tilt);
        dummy.rotateX(-0.35);
        dummy.scale.setScalar(Math.max(0.001, q.a * (f.h > f.w ? 1.5 : 1.12)));
        dummy.updateMatrix();
        flies.setMatrixAt(n, dummy.matrix);
        ic.setXYZ(n, b.lamp.r, b.lamp.g, b.lamp.b);
        n++;
      }
    flies.count = n;
    flies.visible = n > 0;
    flies.instanceMatrix.needsUpdate = ic.needsUpdate = true;
  }
  function draw(dot) {
    if (!root.visible) return;
    for (const b of row) {
      const g = b.k + b.soon * 0.2;
      if (g > 0.02) {
        P(b.x + Math.sin(b.a) * 0.7, TOP - 0.75, 0, tmp);
        dot(tmp, 3.4 + b.k * 1.4, b.c.r, b.c.g, b.c.b, Math.min(0.42, g * 0.28));
      }
    }
    for (const q of sparks) {
      const e = 1 - Math.pow(1 - q.t, 3),
        g = 1 - smooth(q.t);
      P(
        q.b.x + Math.cos(q.a) * q.r * e * 1.35,
        TOP - 0.15 + q.u * e * 1.1 - q.t * q.t * 0.5 + Math.sin(q.a) * 0.2 * e,
        0.3 + q.z * e,
        tmp
      );
      dot(tmp, 0.3 * g + 0.08, q.b.hot.r, q.b.hot.g, q.b.hot.b, g * 1.3);
    }
    if (!r) return;
    for (const q of r.notes) {
      if (!q.a || !q.p) continue;
      const b = row[q.i],
        k = q.st === 2 ? q.a * 0.45 : q.a,
        H = q.st ? 0 : 1;
      tmp.copy(q.p);
      dot(tmp, 1.7, b.lamp.r, b.lamp.g, b.lamp.b, 0.6 * k);
      if (H)
        for (let i = 1; i < (r.m.fade > 5 ? 4 : 7); i++) {
          tmp.y = q.p.y + 0.1 + i * 0.17;
          tmp.x = q.p.x + Math.sin(T() * 3 + i * 0.8 + q.o) * 0.02 * i;
          dot(tmp, 0.5 - i * 0.05, b.lamp.r, b.lamp.g, b.lamp.b, k * 0.55 * (1 - i / 7) * (q.u > 0 ? 1 : 0));
        }
    }
    // while the song runs, four far lanterns lend their light, so each ringing flower really lights the shore around it
    for (const b of row) {
      const i = 1 + far[b.i];
      U.L.value[i].set(b.at.x, b.at.y, b.at.z, 7.5);
      U.C.value[i].copy(b.c).multiplyScalar((b.k * 1.15 + b.soon * 0.2) * on);
    }
  }
  const far = X.lamps
    .map(l => l.i)
    .sort((a, b) => X.lamps[b].p.distanceTo(C) - X.lamps[a].p.distanceTo(C))
    .slice(0, 4);
  return {
    at: P(0, 2.3, 3.7),
    stand: P(0, 0.95, 1.35),
    look: P(0, 1.5, -2),
    row,
    start,
    stop,
    play,
    update,
    draw,
    strike,
    tap,
    view,
    score,
    get r() {
      return r;
    }
  };
}
