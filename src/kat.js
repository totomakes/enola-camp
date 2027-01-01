// The giant Burukat: fifteen metres of sugar, walking its end of the relic field with two lasers for eyes. It is not angry, it is hungry.
import * as THREE from 'three';
import { grab, bakedMat, rounder } from './pack3d.js';
import { makeRig, blot } from './kids.js';
import { DEN } from './relicmap.js';
import { Build } from './models.js';
import { U, litMat } from './world.js';
import { makeFight } from './fight.js';
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z),
  TAU = Math.PI * 2,
  damp = (k, dt) => 1 - Math.exp(-k * dt),
  cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)),
  sm = t => {
    t = cl(t);
    return t * t * (3 - 2 * t);
  },
  wrap = a => Math.atan2(Math.sin(a), Math.cos(a)),
  mix = (a, b, t) => a + (b - a) * t;
export const FULL = 12,
  CARRY = 2,
  LIVES = 4,
  TALL = 15;
const EYE = [0.235, 1.1, 0.4],
  MOUTH = [0, 0.86, 0.5],
  X = V(1, 0, 0),
  tA = V();
// where a front paw can be sent: [upper arm], [forearm], side mirrored
const PAW = {
  up: [
    [1, 0.3, 0.35],
    [0.75, 0.9, 0.5]
  ],
  slam: [
    [0.3, -0.35, 1],
    [0.02, -0.8, 0.62]
  ],
  wind: [
    [1, 0.02, 0.2],
    [0.8, 0.25, 0.75]
  ],
  reach: [
    [0.3, -0.3, 1],
    [-0.12, -0.4, 1]
  ],
  hold: [
    [0.12, -0.3, 1],
    [-0.1, -0.08, 1]
  ],
  dip: [
    [0.3, -0.9, 0.5],
    [-0.05, -0.7, 0.8]
  ],
  toss: [
    [0.25, -0.02, 1],
    [0.1, 0.3, 1]
  ],
  back: [
    [0.7, -0.55, -0.5],
    [0.6, -0.6, -0.35]
  ],
  star: [
    [1, 0.25, 0.25],
    [0.8, 0.7, 0.35]
  ]
};
// its three coats: fur, stripes, inside of the ears, the glow in the stripes. The first one is its own
const COAT = [
    [
      [0.578, 0.451, 0.799],
      [0.118, 0.061, 0.28],
      [0.19, 0.245, 0.44],
      [0, 0, 0]
    ],
    [
      [0.4, 0.6, 0.2],
      [0.055, 0.17, 0.035],
      [0.95, 0.8, 0.5],
      [0.03, 0.1, 0.0]
    ],
    [
      [0.05, 0.044, 0.068],
      [0.42, 0.055, 0.8],
      [0.62, 0.12, 0.9],
      [0.55, 0.05, 1.15]
    ]
  ],
  NAMES = ['lilac', 'matcha', 'midnight glaze'];
const COATS = {
  dec: 'uniform vec3 cA[2],cB[2],cC[2],cG[2];uniform vec2 cK;uniform float cS,cT;vec3 kGl=vec3(0.);vec3 coat(vec3 b,int i,float st,float fur,float ear,float l){vec3 a=i==0?mix(cA[0],cB[0],st):mix(cA[1],cB[1],st),e=i==0?cC[0]:cC[1];return mix(mix(b,a*l,fur),e*l*1.1,ear);}',
  paint: (lo, hi) =>
    `{float sat=(b.b-b.g)/max(b.b,.01),fur=smoothstep(.10,.26,sat),st=smoothstep(.52,.72,sat),ear=smoothstep(1.02,.86,b.r/max(b.g,.01))*step(b.g*1.15,b.b);fur*=1.-ear;float L=dot(b,vec3(.3,.5,.2)),l=clamp(mix(L/.56,L/.122,st),.25,1.5);l=mix(l,clamp(L/.27,.3,1.6),ear);
    vec3 o=mix(b,coat(b,0,st,fur,ear,l),cK.x),q=mix(b,coat(b,1,st,fur,ear,l),cK.y);float hy=(vO.y-${lo.toFixed(3)})/${(hi - lo).toFixed(3)}+(k1f(vO.xz*.9)-.5)*.09,e=cS*1.25-.1,m=smoothstep(e+.03,e-.03,hy);b=mix(o,q,m);kGl=mix(cG[0],cG[1],m)*st*fur*l*(.55+.45*sin(cT*2.6-hy*11.))+vec3(1.9,1.3,.7)*exp(-pow((hy-e)*17.,2.))*step(.001,cS)*step(cS,.999);}`.replace(
      'k1f(vO.xz*.9)',
      '(.5+.5*sin(vO.x*5.1+vO.z*3.7)*sin(vO.z*6.3-vO.x*2.2))'
    )
};
// how long a foot stays down, and how far it swings: longer contact in a walk, a push and a flight in a run
const duty = run => mix(0.62, 0.4, run),
  swing = run => mix(0.5, 0.62, run);
// the big head is solid to its own arms: how deep a point sits in it, 1 at the skin
const SKULL = [
    [0, 1.1, 0, 0.6, 0.48, 0.47],
    [0, 0.87, 0.38, 0.25, 0.2, 0.2]
  ],
  hL = V(),
  hQ = new THREE.Quaternion(),
  inSkull = (R, p) => {
    hL.copy(p).sub(R.at[4]).applyQuaternion(hQ.copy(R.D[4]).invert()).add(R.J[4]);
    return SKULL.some(
      ([x, y, z, a, b, c]) => ((hL.x - x) / a) ** 2 + ((hL.y - y) / b) ** 2 + ((hL.z - z) / c) ** 2 < 1
    );
  };
function pose(R, o) {
  const { D, at, J } = R,
    { s, run = 0, mark = 0, ph, T, sit, roar, look, lean = 0, duck = 0, tuck = 0, arms = null } = o,
    H = R.reach,
    br = Math.sin(T * (sit > 0.5 ? 1.1 : 1.7)),
    e = new THREE.Euler(),
    rot = (i, x, y, z, b) => {
      D[i].setFromEuler(e.set(x, y, z, 'YXZ'));
      if (b) D[i].premultiply(b);
    },
    g = 1 - sit;
  // F: the left leg is in front. W: the left leg carries it. Hips follow the front leg, the chest turns against them, the weight rolls over the leg that stands
  const DU = duty(run),
    F = Math.cos(ph),
    W = Math.sin(ph),
    b = g * Math.max(s, mark * 0.7);
  at[0].copy(J[0]);
  at[0].y += -g * s * H * (0.05 + mix(0.11, 0.04, run) * F * F) - b * H * 0.02 - sit * H * 0.82 - duck * H * 0.42;
  at[0].z -= lean * H * 0.22 - g * s * H * 0.06;
  at[0].x += b * W * H * mix(0.15, 0.05, run);
  rot(0, (0.05 + 0.16 * run) * s + sit * -0.12 + lean * 0.34 + duck * 0.12, -g * s * F * 0.2, -b * W * 0.07);
  R.place(1);
  rot(1, br * 0.015 + sit * 0.16 + lean * 0.24, g * s * F * 0.16, b * W * 0.03, D[0]);
  R.place(2);
  rot(
    2,
    br * 0.02 + sit * 0.18 - roar * 0.12 + lean * 0.2 + g * s * 0.03 * Math.cos(2 * ph),
    g * s * F * 0.22,
    b * W * 0.05,
    D[1]
  );
  R.place(3);
  rot(3, 0, 0, 0, D[2]);
  R.place(4);
  rot(
    4,
    look.x * (1 - Math.abs(lean) * 0.5) +
      lean * 0.12 +
      sit * 0.42 +
      br * 0.02 * (1 + sit) -
      roar * 0.16 +
      g * s * 0.035 * Math.sin(2 * ph),
    look.y * g,
    Math.sin(T * 0.9) * 0.03 * g + sit * 0.16 - b * Math.sin(ph - 0.5) * 0.045
  );
  R.place(17);
  rot(
    17,
    Math.sin(T * 1.3) * 0.12 - 0.1,
    Math.sin(T * 2.1) * 0.35 * g * (1 - s) + Math.sin(T * 0.8) * 0.12 + g * s * W * 0.35,
    Math.sin(T * 1.7) * 0.3 * g * (1 - s),
    D[0]
  );
  for (const [a, f, h, q, tip] of [
    [5, 6, 7, 1, 'tipL'],
    [8, 9, 10, -1, 'tipR']
  ]) {
    const way = -q * F,
      late = -q * Math.cos(ph - 0.6),
      A = arms && arms[q > 0 ? 0 : 1],
      w = A ? A.w : 0; // an arm goes forward with the other leg, the forearm a moment later
    const d = V(q * 0.72, -0.72, 0.1)
      .normalize()
      .applyAxisAngle(X, -way * s * mix(0.55, 0.8, run) * g)
      .lerp(V(q * 0.9, 0.1 + br * 0.05, 0.5).normalize(), roar * 0.75)
      .lerp(V(q * 0.5, -0.75, 0.42).normalize(), sit)
      .normalize();
    if (w > 0.002) d.lerp(tA.set(q * A.d.x, A.d.y, A.d.z).normalize(), w).normalize();
    const fd = d.clone().applyAxisAngle(X, -(0.35 + g * s * (0.18 + late * 0.28)) - roar * 0.8 - sit * 0.3);
    if (w > 0.002) fd.lerp(tA.set(q * A.f.x, A.f.y, A.f.z).normalize(), w).normalize();
    R.place(a);
    const d0 = d.clone(),
      f0 = fd.clone(),
      safe = V(q * 0.85, -0.5, 0.35).normalize(),
      put = k => {
        d.copy(d0).lerp(safe, k).normalize();
        fd.copy(f0).lerp(safe, k).normalize();
        R.aim(a, d, D[2]);
        R.place(f);
        R.aim(f, fd, D[2]);
        R.place(h);
        R.aim(
          h,
          hD
            .copy(fd)
            .applyAxisAngle(X, -0.15 - roar * 0.3 + br * 0.04 - late * s * g * 0.2 * (1 - w))
            .normalize(),
          D[2]
        );
        tipP.copy(R.E[tip]).sub(J[h]).applyQuaternion(D[h]).add(at[h]);
        return (
          inSkull(R, at[h]) ||
          inSkull(R, tipP) ||
          inSkull(R, tM.copy(tipP).add(at[h]).multiplyScalar(0.5)) ||
          inSkull(R, at[f])
        );
      };
    if (put(0)) {
      let lo = 0,
        hi = 1;
      for (let i = 0; i < 6; i++) {
        const m = (lo + hi) / 2;
        if (put(m)) lo = m;
        else hi = m;
      }
      put(hi);
    }
  }
  // a foot on the ground moves back exactly as fast as the body moves on; in the air it is pulled up, carried through and set down heel first
  for (const [a, k, f, side, off, q] of [
    [11, 12, 13, 'L', 0, 1],
    [14, 15, 16, 'R', 0.5, -1]
  ]) {
    const c = (((ph / TAU + off) % 1) + 1) % 1,
      down = c < DU,
      u = down ? c / DU : (c - DU) / (1 - DU),
      z = (down ? 1 - 2 * u : -1 + 2 * sm(u)) * swing(run) * H * s * g,
      lift =
        (down ? 0 : Math.sin(Math.PI * Math.pow(u, 0.8)) * H * mix(0.3, 0.42, run)) * b + tuck * H * (0.34 + q * 0.07),
      toe = (down ? sm((u - 0.72) / 0.28) * 0.5 - (1 - sm(u / 0.16)) * 0.22 : mix(0.7, -0.25, sm(u))) * b;
    R.ik(
      a,
      k,
      f,
      R.leg[side],
      V(
        q * Math.abs(J[14].x) * (1 + sit * 0.5),
        R.ground + R.ankle + lift + Math.max(0, toe) * H * 0.1 + sit * H * 0.06,
        z + sit * H * 0.8
      ),
      V(q * 0.25, 0, 1).normalize()
    );
    R.aim(
      f,
      V(q * 0.12, 0, 0)
        .add(R.flat)
        .normalize()
        .applyAxisAngle(X, toe - sit * 0.7 + tuck * 0.4)
    );
  }
  R.bake();
}
const hD = V(),
  tipP = V(),
  tM = V();
// the Burukatz eye: a slanted golden leaf with an even black line round it. The pupil goes from a big dark oval to a slit; shut, the whole eye slides into one curved line
const eyeMat = side =>
  litMat(false, {
    whole: true,
    uni: {
      shut: { value: 0 },
      eyeK: { value: 0 },
      love: { value: 0 },
      mad: { value: 0 },
      pup: { value: new THREE.Vector2() }
    },
    dec: 'varying vec2 vH;uniform float shut;attribute vec3 pc;',
    pose: 'vec3 pose(vec3 p){return p;}',
    world: 'P=mix(position,pc,shut);w=m*vec4(P,1.);vH=uv;',
    fdec: `varying vec2 vH;uniform float shut,eyeK,mad,love;uniform vec2 pup;float eI=0.,eW=0.;`,
    skin: `{vec2 p=vH;float d=vC.x*(1.-shut*.96),aw=max(fwidth(d),.003),ln=1.-smoothstep(.055-aw,.055+aw,d);
    vec2 q=p-vec2(.06,.03)-pup*vec2(${(-side).toFixed(1)},1.);q.x+=q.y*.10;
    // a tall almond pupil that always stays inside the iris: huge when it is curious, thin when it hunts
    vec2 rr=mix(vec2(.40,.56),vec2(.17,.53),mad);float y=clamp(q.y/rr.y,-1.,1.),e=abs(q.x)/(rr.x*pow(max(1.-y*y,.0001),mix(.55,.85,mad)))+step(rr.y,abs(q.y))*9.,ew=max(fwidth(q.x)/rr.x,.01),pu=1.-smoothstep(1.-ew,1.+ew*1.5,e);
    float rad=length(q),an=atan(q.y,q.x),fib=.5+.5*sin(an*46.+sin(an*17.)*2.2)*(.6+.4*sin(an*7.+rad*5.));
    vec3 ir=mix(vec3(1.,.66,.05),vec3(.93,.36,.004),smoothstep(.25,.95,rad));ir*=.80+.24*fib*smoothstep(.15,.5,rad);ir*=mix(.42,1.,smoothstep(.055,.26,d));ir=mix(ir,vec3(1.,.80,.22),.35*exp(-pow((e-1.12)*4.,2.)));
    float lid=smoothstep(mix(1.,.80,mad),mix(.40,.22,mad),p.y-p.x*.25);ir*=mix(.42,1.,lid);
    if(love>.002){vec2 z=(p-pup*.45*vec2(${(-side).toFixed(1)},1.)-vec2(.02,.0))/(.92*mix(.2,1.,love)*(1.+.07*sin(time*5.)));z.y+=.52;z.x=abs(z.x);float hh=z.x+z.y>1.?length(z-vec2(.25,.75))-.3535:min(length(z-vec2(0.,1.)),length(z-.5*max(z.x+z.y,0.)))*sign(z.x-z.y);/* the same heart, upright */
    float hw=max(fwidth(hh),.01),hi=1.-smoothstep(-hw,hw,hh);vec3 pk=mix(vec3(1.,.30,.58),vec3(.95,.07,.33),smoothstep(-.1,-.5,hh)*.7+.3*smoothstep(.9,.0,z.y));ir=mix(ir,mix(vec3(1.,.80,.86),vec3(1.,.55,.72),smoothstep(.2,1.,rad)),love);ir=mix(ir,pk,hi*love);pu*=1.-love;}
    b=mix(ir,vec3(.006,.004,.008),max(pu,ln));eI=(1.-pu)*(1.-ln)*mix(lid,1.,love);
    vec2 h=p-vec2(-.20,.42);float w1=length(h/vec2(.13,.17)),w2=length((p-vec2(.26,-.34))/vec2(.055,.07));eW=max(1.-smoothstep(.80,1.1,w1),.7*(1.-smoothstep(.7,1.2,w2)))*(1.-ln)*(1.-smoothstep(.2,.5,shut));b=mix(b,vec3(.9,.92,.95),eW);eI*=1.-eW;rough=mix(.07,.5,ln);}`,
    after: 'c+=b*eI*(.22+eyeK*5.5)+vec3(2.2,1.3,.25)*eyeK*eyeK*(eI*.8+.06)+vec3(.6,.62,.68)*eW*(1.-eyeK*.5);'
  });
function makeEyes(E, R) {
  return E.e.map((e, k) => {
    const g = new THREE.BufferGeometry(),
      I = [],
      S = E.S,
      N = E.R * S,
      B = E.B,
      quad = (a, b, c, d) => I.push(a, c, b, b, c, d);
    for (let i = 0; i < E.R - 1; i++)
      for (let j = 0; j < S; j++) quad(i * S + j, i * S + ((j + 1) % S), (i + 1) * S + j, (i + 1) * S + ((j + 1) % S));
    for (let i = 0; i < 2; i++)
      for (let j = 0; j < B; j++)
        quad(N + i * B + j, N + i * B + ((j + 1) % B), N + (i + 1) * B + j, N + (i + 1) * B + ((j + 1) % B));
    const f = (n, a) => new THREE.Float32BufferAttribute(a, n),
      z = e.b.map(() => [0, 0, 0]);
    g.setAttribute('position', f(3, [...e.p, ...e.b].flat()));
    g.setAttribute('pc', f(3, [...e.c, ...e.b].flat()));
    g.setAttribute(
      'uv',
      f(
        2,
        [...e.q, ...z].flatMap(q => [q[0], q[1]])
      )
    );
    g.setAttribute(
      'color',
      f(
        3,
        [...e.q, ...z].flatMap(q => [q[2], 0, 0])
      )
    );
    g.setIndex(I);
    g.computeVertexNormals();
    const n = g.attributes.normal;
    if (n.getZ(S * 6) < 0) {
      for (let i = 0; i < I.length; i += 3) [I[i], I[i + 1]] = [I[i + 1], I[i]];
      g.setIndex(I);
      g.computeVertexNormals();
    }
    {
      let x = 0,
        y = 0,
        z = 0;
      for (let j = 0; j < S; j++) {
        x += n.getX(S + j);
        y += n.getY(S + j);
        z += n.getZ(S + j);
      }
      const l = Math.hypot(x, y, z);
      for (let j = 0; j < S; j++) n.setXYZ(j, x / l, y / l, z / l);
    }
    const m = new THREE.Mesh(g, eyeMat(k ? -1 : 1));
    m.frustumCulled = false;
    m.matrixAutoUpdate = false;
    m.matrix = R.bones[4];
    m.userData.always = true;
    return m;
  });
}
const COL = [
    ['#ff5ea8', '#fff0f6'],
    ['#7ad06a', '#f3ffe6'],
    ['#8a5bd6', '#f1e8ff']
  ],
  kept = [];
export const sweetGeo = i =>
    (kept[(i %= 3)] ||= (() => {
      const b = new Build(7300 + i),
        [c, d] = COL[i];
      b.mt = 1;
      b.blob(0.42, c, 0, 0, 0, [1.15, 1, 1], { rough: 0, vary: 0 });
      for (const s of [-1, 1]) {
        b.cyl(0.3, 0.05, 0.42, d, s * 0.66, 0, 0, [0, 0, (-s * Math.PI) / 2], { seg: 10 });
        b.cyl(0.07, 0.07, 0.1, c, s * 0.47, 0, 0, [0, 0, Math.PI / 2], { seg: 8 });
      }
      return b.finish(0.03).geo;
    })()),
  sweetCol = i => COL[i % 3][0];
export function makeKat(X0) {
  const { scene, W, snd, me, say } = X0,
    S = {
      p: V(-58, 0, 88),
      v: 0,
      face: 1.57,
      ph: 0,
      s: 0,
      sit: 0,
      roar: 0,
      look: { x: 0, y: 0 },
      hot: 0,
      flash: 0,
      mode: 'roam',
      t: 0,
      cd: 3,
      to: V(-40, 0, 86),
      aim: V(),
      fire: 0,
      dizzy: 0,
      step: 0,
      px: 0,
      py: 0,
      lid: 3,
      mad: 0,
      angry: 0,
      asleep: 0,
      phase: 0,
      swap: 1,
      lean: 0,
      duck: 0,
      tuck: 0,
      air: 0,
      gy: 0,
      n: 0,
      dir: 0,
      run: 0,
      mark: 0,
      cam: 0,
      tug: 0,
      bonk: 0,
      zap: 0,
      from: V(),
      goal: V(),
      rush: 0,
      boom: V(),
      boomT: 9,
      drowsy: 0,
      woke: 0,
      wink: 0,
      winkAt: -1,
      nap: 0
    },
    arms = [0, 1].map(() => ({ w: 0, d: V(0, -1, 0), f: V(0, -1, 0) })),
    hands = [V(), V()],
    tmp = V(),
    t2 = V(),
    eyes = [V(), V()],
    mouth = V(),
    head = V(),
    ends = [V(), V()];
  let K = null,
    busy = false,
    H = null;
  const song = makeFight(snd);
  const shadow = blot();
  shadow.visible = false;
  scene.add(shadow);
  // two beams: white inside, gold and pink outside
  const beamM = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending,
      uniforms: { k: { value: 0 }, time: U.time },
      vertexShader:
        'varying vec2 q;varying vec3 n,v;varying float z;void main(){q=uv;vec4 p=modelViewMatrix*vec4(position,1.);z=-p.z;v=normalize(-p.xyz);n=normalize(normalMatrix*vec3(normal.x,0.,normal.z));gl_Position=projectionMatrix*p;}',
      fragmentShader:
        'uniform float k,time;varying vec2 q;varying vec3 n,v;varying float z;void main(){float f=abs(dot(normalize(n),normalize(v))),core=smoothstep(.72,.96,f),e=pow(f,1.6);float w=.82+.18*sin(q.y*90.-time*60.);gl_FragColor=vec4((mix(vec3(1.5,.16,.5),vec3(2.2,1.2,.25),e)*e*.7+vec3(2.6,2.3,1.7)*core)*w*k*(.05+.95*smoothstep(3.,17.,z)),1.);}'
    }),
    beams = [0, 1].map(() => {
      const m = new THREE.Mesh(new THREE.CylinderGeometry(1, 1, 1, 14, 1, true).translate(0, 0.5, 0), beamM.clone());
      m.material.uniforms.time = U.time;
      m.frustumCulled = false;
      m.renderOrder = 6;
      m.visible = false;
      scene.add(m);
      return m;
    });
  // where they touch the ground it glows, then cools
  const N = 30,
    burnG = new THREE.PlaneGeometry(2, 2).rotateX(-Math.PI / 2),
    burns = Array.from({ length: N }, () => {
      const m = new THREE.Mesh(
        burnG,
        new THREE.ShaderMaterial({
          transparent: true,
          depthWrite: false,
          polygonOffset: true,
          polygonOffsetFactor: -3,
          polygonOffsetUnits: -3,
          blending: THREE.CustomBlending,
          blendSrc: THREE.OneFactor,
          blendDst: THREE.OneMinusSrcAlphaFactor,
          uniforms: { t: { value: 9 }, s: { value: Math.random() * 9 } },
          vertexShader:
            'varying vec2 q;void main(){q=position.xz;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
          fragmentShader:
            'uniform float t,s;varying vec2 q;void main(){float a=atan(q.y,q.x),r=length(q)*(1.+.16*sin(a*5.+s)+.1*sin(a*9.-s));float b=smoothstep(1.,.3,r),h=exp(-t*1.6),o=1.-smoothstep(3.5,6.,t);vec3 c=vec3(2.6,.9,.25)*h*smoothstep(.75,.0,r);gl_FragColor=vec4(c*o,b*.72*o);}'
        })
      );
      m.visible = false;
      m.renderOrder = 2;
      m.frustumCulled = false;
      scene.add(m);
      return m;
    });
  let bi = 0,
    bt = 0;
  // the ring a heavy paw sends over the ground
  const ringM = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending,
      uniforms: { k: { value: 0 } },
      vertexShader:
        'varying float y;void main(){y=uv.y;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader:
        'uniform float k;varying float y;void main(){gl_FragColor=vec4(vec3(1.,.42,.85)*pow(1.-y,2.2)*k,1.);}'
    }),
    ring = new THREE.Mesh(new THREE.CylinderGeometry(1, 1, 1.1, 64, 1, true).translate(0, 0.5, 0), ringM);
  ring.visible = false;
  ring.frustumCulled = false;
  ring.renderOrder = 4;
  scene.add(ring);
  let wave = 0;
  // a bright ring on the ground says where it is about to land
  const markM = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -4,
      polygonOffsetUnits: -4,
      blending: THREE.AdditiveBlending,
      uniforms: { k: { value: 0 }, u: { value: 0 } },
      vertexShader:
        'varying vec2 q;void main(){q=position.xz;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader:
        'uniform float k,u;varying vec2 q;void main(){float r=length(q),a=atan(q.y,q.x),e=smoothstep(.10,.0,abs(r-.9))+.55*smoothstep(.05,.0,abs(r-u*.9))+.16*smoothstep(1.,.2,r)*step(r,.9)+.35*smoothstep(.06,.0,abs(r-.74))*step(.1,sin(a*12.+u*5.));gl_FragColor=vec4(mix(vec3(1.,.75,.3),vec3(1.9,.18,.25),u)*e*k,1.);}'
    }),
    mark = new THREE.Mesh(new THREE.PlaneGeometry(2, 2).rotateX(-Math.PI / 2), markM);
  mark.visible = false;
  mark.frustumCulled = false;
  mark.renderOrder = 3;
  scene.add(mark);
  let mk = 0;
  const dress = (i, sweep) => {
    S.phase = i;
    if (!K) return;
    const q = K.m.material.uniforms;
    for (const [n, j] of [
      ['cA', 0],
      ['cB', 1],
      ['cC', 2],
      ['cG', 3]
    ]) {
      q[n].value[0].copy(q[n].value[1]);
      q[n].value[1].set(...COAT[i][j]);
    }
    q.cK.value.set(q.cK.value.y, i ? 1 : 0);
    S.swap = sweep ? 0 : 1;
    q.cS.value = S.swap;
  };
  const ground = (x, z) => Math.max(0, W.heightAt(x, z)),
    at2 = (p, x, z) => p.set(x, ground(x, z), z);
  // sweets in twisted wrappers
  const sweets = Array.from({ length: 4 }, (_, i) => {
    const c = COL[i % 3][0],
      g = new THREE.Group();
    g.add(new THREE.Mesh(sweetGeo(i), W.lit));
    g.visible = false;
    g.traverse(o => (o.frustumCulled = false));
    scene.add(g);
    return { g, p: V(), a: 0, on: 0, col: new THREE.Color(c), o: i * 1.9, held: 0, fly: 0, from: V() };
  });
  const SPOTS = [
      [-54, 86],
      [-46, 74.5],
      [-34.5, 73],
      [-26, 86],
      [-34, 100],
      [-46.5, 99.5],
      [-40, 86],
      [-57, 94],
      [-24.5, 93],
      [-51, 81]
    ],
    drop = q => {
      let best = null,
        far = -1;
      for (let i = 0; i < 9; i++) {
        const [x, z] = SPOTS[Math.floor(Math.random() * SPOTS.length)],
          d = Math.min(
            ...sweets.filter(o => o !== q && o.on).map(o => Math.hypot(o.p.x - x, o.p.z - z)),
            Math.hypot(me.p.x - x, me.p.z - z),
            Math.hypot(S.p.x - x, S.p.z - z) + 2
          );
        if (d > far) {
          far = d;
          best = [x, z];
        }
      }
      q.p.set(best[0], Math.max(0, W.heightAt(...best)) + 1.5, best[1]);
      q.on = 1;
      q.held = q.fly = 0;
      q.a = 0;
    };
  let going = null;
  const load = () => (K ? Promise.resolve(true) : (going ||= fetchKat())); // asked for twice, fetched once
  async function fetchKat() {
    busy = true;
    try {
      const P = await grab('kat4'),
        R = makeRig(P),
        u = TALL / (P.hi[1] - P.lo[1]),
        m = new THREE.Mesh(
          rounder(P.geo),
          bakedMat(P, {
            bones: R.bones,
            scale: u * 0.8,
            uni: {
              cA: { value: [V(), V()] },
              cB: { value: [V(), V()] },
              cC: { value: [V(), V()] },
              cG: { value: [V(), V()] },
              cK: { value: new THREE.Vector2() },
              cS: { value: 1 },
              cT: U.time
            },
            dec: COATS.dec,
            paint: COATS.paint(P.lo[1] * u * 0.8, P.hi[1] * u * 0.8),
            after: 'c+=kGl;'
          })
        );
      m.frustumCulled = false;
      m.userData.always = true;
      m.visible = false;
      scene.add(m);
      pose(R, { ...S, T: 0 });
      const E = makeEyes(P.eye, R);
      m.add(...E);
      await X0.compile(m);
      K = { P, R, u, m, E };
      dress(S.phase, 0);
      return true;
    } catch {
      return false;
    } finally {
      busy = false;
      going = null;
    }
  }
  const bone = (i, a, out) =>
    out
      .set(...a)
      .applyMatrix4(K.R.bones[i])
      .multiplyScalar(K.u)
      .applyAxisAngle(V(0, 1, 0), S.face)
      .add(tmp.set(S.p.x, S.p.y, S.p.z));
  // how far a beam gets: stone and ground stop it, so there is somewhere to hide
  const q0 = V(),
    hitAt = (a, b, out) => {
      const d = t2.copy(b).sub(a),
        L = d.length(),
        far = 60;
      d.divideScalar(L);
      for (let l = 6; l < far; l += 0.55) {
        out.copy(a).addScaledVector(d, l);
        if (out.y <= Math.max(0, W.heightAt(out.x, out.z)) + 0.02) return l;
        if (l > 7 && W.collide(q0.copy(out), 0.1)) return l;
      }
      return far;
    };
  const segD = (p, a, b) => {
    const v = t2.copy(b).sub(a),
      t = cl(q0.copy(p).sub(a).dot(v) / v.lengthSq());
    return q0.copy(a).addScaledVector(v, t).distanceTo(p);
  };
  // light in the eyes makes it drowsy. Twenty times, and it is fast asleep
  const NAP = 20,
    dazed = e => {
      S.wink = 1;
      S.winkAt = eyes.indexOf(e);
      S.drowsy++;
      S.woke = 90;
      if (S.drowsy < NAP) {
        snd.note(1 + (S.drowsy % 8), 0.08, 0.6);
        say(
          `Light in the eye! ${S.drowsy} of ${NAP}.${S.drowsy === 1 ? ' It blinks. Keep going!' : S.drowsy === 10 ? ' Its eyelids are getting heavy.' : S.drowsy === 17 ? ' It can hardly stay awake.' : ''}`,
          2
        );
        return false;
      }
      S.drowsy = 0;
      S.fire = 0;
      S.caught = 0;
      S.hot = 0;
      S.angry = 0;
      S.asleep = 75;
      S.nap = 1;
      go('roam', 0);
      snd.mew(0.8, 0.7);
      snd.chord([7, 5, 4, 2, 0], 0.1, 0.18);
      X0.nap?.(mouth);
      say('That was one light too many. The kat yawns, folds up and falls asleep.', 7);
      return true;
    };
  const tmpB = V(),
    sting = () => {
      S.ouch = 1;
      snd.step('earth', 0.8);
      snd.mew(0.35, 1.9);
      if (!S.angry && S.mode === 'roam') S.cd = 0;
      if (S.mode === 'walk') S.cd = Math.max(S.cd, 0.35);
    };
  const fling = (from, far, up) => {
    tmp.copy(me.p).sub(from).setY(0);
    if (tmp.lengthSq() < 0.01) tmp.set(Math.sin(S.face), 0, Math.cos(S.face));
    tmp.normalize();
    me.v.x = tmp.x * far;
    me.v.z = tmp.z * far;
    X0.fling(up);
  };
  function hurt(r, from, why, far = 15, up = 6.5, sure) {
    if ((r.safe > 0 && !sure) || r.lost) return;
    r.safe = 2.6;
    if (r.hunt) {
      X0.jolt();
      snd.snap(1);
      fling(from, far, up);
      r.hits++;
      const n = X0.spill(3);
      say(n ? `${why} ${n} of your lights got away.` : why, 3);
      return;
    }
    r.lives--;
    X0.jolt();
    snd.snap(1);
    fling(from, far, up);
    for (const q of sweets)
      if (q.held) {
        q.held = 0;
        drop(q);
      }
    if (r.lives <= 0) {
      r.lost = 1;
      say('The kat swats your light out. It looks almost sorry.', 4);
    } else say(`${why} ${r.lives} ${r.lives === 1 ? 'life' : 'lives'} left.`, 3);
  }
  const go = (mode, t) => {
      S.mode = mode;
      S.t = t;
    },
    rest = () => [2.9, 1.9, 1.25][S.phase] + Math.random() * 0.6,
    MARKS = { smash: [3.7, 0.95], grab: [3, 0.8], leap: [5, 1.05], squat: [5, 0.55] };
  // one sweet down. Four and eight of them change its coat, and its temper
  function ate(r) {
    r.fed++;
    snd.munch(1);
    snd.note(r.fed + 1, 0.1, 1.4);
    if (r.fed >= FULL) {
      r.won = 1;
      S.fire = 0;
      S.caught = 0;
      S.asleep = 75;
      dress(0, 1);
      snd.mew(0.8, 0.7);
      snd.chord([0, 2, 4, 5, 7, 9], 0.1, 0.15);
      say('The kat yawns, folds up and starts to purr. It was only ever hungry.', 7);
      return true;
    }
    if (r.fed === FULL - 1) say('One more!', 3);
    return false;
  }
  const reachOf = d => cl(d, 5.2, 8.2);
  // what it does next depends on how far you are, which coat it wears, and what it did last
  function choose(d, r) {
    const low = me.p.y < ground(me.p.x, me.p.z) + 6,
      L = [];
    if (S.phase === 0) {
      if (d < 10 && low) L.push('smash', 'smash', 'stomp');
      if (d > 7) L.push('laser', 'laser');
    } else if (S.phase === 1) {
      if (d < 11 && low) L.push('grab', 'grab', 'smash', 'stomp');
      if (d > 9) L.push('leap', 'leap', 'laser');
    } else {
      if (d < 12 && low) L.push('bite', 'bite', 'smash', 'grab');
      if (d > 9) L.push('dash', 'dash', 'leap', 'laser');
    }
    const q = L.filter(m => m !== S.last && !(m === 'stomp' && wave));
    return (S.last = q.length ? q[Math.floor(Math.random() * q.length)] : 'laser');
  }
  function begin(mv, d) {
    const a = Math.atan2(me.p.x - S.p.x, me.p.z - S.p.z);
    S.side = Math.sin(a - S.face) >= 0 ? 1 : -1;
    S.kind = '';
    S.n = 0;
    if (mv === 'stomp') {
      go('stomp', 1.05);
      snd.mew(0.8, 0.8);
    }
    if (mv === 'smash') {
      S.n = S.phase === 2 ? 3 : S.phase + 1;
      go('smash', 0.95);
      snd.growl(0.7);
    }
    if (mv === 'grab') {
      go('grab', 1);
      snd.mew(0.8, 1.2);
    }
    if (mv === 'bite') {
      go('bite', 1.05);
      snd.growl(1);
    }
    if (mv === 'dash') {
      go('scrape', 0.8);
      snd.growl(1);
    }
    if (mv === 'leap') {
      go('squat', 0.55);
      snd.mew(0.7, 1.5);
    }
  }
  const aimAt = (D, lead = 0) => {
    const x = me.p.x + me.v.x * lead - S.p.x,
      z = me.p.z + me.v.z * lead - S.p.z,
      l = Math.hypot(x, z) || 1,
      a = D ? D / l : 1;
    at2(S.goal, S.p.x + x * a, S.p.z + z * a);
  };
  const boom = (p, big) => {
    S.boom.copy(p);
    S.boomT = 0;
    S.big = big;
    X0.nudge(big ? 1 : 0.6);
    snd.stomp(1);
  };
  function moves(dt, r, d) {
    const want = r.fed >= 8 ? 2 : r.fed >= 4 ? 1 : 0,
      tight = S.phase === 2 ? 0.75 : 1,
      high = me.p.y - ground(me.p.x, me.p.z);
    if (want > S.phase && /walk|stuck|dizzy/.test(S.mode)) {
      dress(want, 1);
      go('change', 2.4);
      S.fire = 0;
      wave = 0;
      snd.growl(1);
      snd.mew(1, want === 2 ? 0.5 : 1.4);
      X0.nudge(0.7);
      if (!r.hunt && r.lives < LIVES) r.lives++;
      say(
        want === 1
          ? 'It turns matcha green. Now it grabs, and it jumps!'
          : 'Midnight glaze! It bites, and it runs. Get a stone between you.',
        5
      );
    }
    if (S.mode === 'change' && S.t <= 0) {
      wave = 0.001;
      boom(S.p, 1);
      go('walk', 0);
      S.cd = 0.7;
    }
    if (S.mode === 'smash') {
      if (S.t > 0.3) aimAt(reachOf(d), 0.12);
      if (S.t <= 0) {
        boom(S.goal, 0);
        if (Math.hypot(me.p.x - S.goal.x, me.p.z - S.goal.z) < 3.7 && high < 4.2) hurt(r, S.p, 'Smashed!', 17, 8);
        if (--S.n > 0) {
          S.side *= -1;
          go('smash', 0.72 * tight + 0.1);
        } else go('stuck', S.phase === 2 ? 0.9 : 1.35);
      }
    }
    if (S.mode === 'stuck' && S.t <= 0) {
      go('walk', 0);
      S.cd = rest();
    }
    // short arms: it throws its whole weight after the paw, so the blow lands on the ring
    if ((S.mode === 'smash' || S.mode === 'grab') && S.t < 0.24) {
      const h = hands[S.side > 0 ? 0 : 1],
        x = S.goal.x - S.p.x,
        z = S.goal.z - S.p.z,
        l = Math.hypot(x, z) || 1,
        go2 = l - Math.max(3.2, Math.hypot(h.x - S.p.x, h.z - S.p.z));
      S.p.x += (x / l) * go2 * damp(13, dt);
      S.p.z += (z / l) * go2 * damp(13, dt);
    }
    if (S.mode === 'grab') {
      if (S.t > 0.26) aimAt(reachOf(d), 0.1);
      else if (
        S.t < 0.14 &&
        !(r.safe > 0) &&
        !r.lost &&
        ((Math.hypot(me.p.x - S.goal.x, me.p.z - S.goal.z) < 2.9 && high < 5) ||
          hands[S.side > 0 ? 0 : 1].distanceTo(me.p) < 2.3)
      ) {
        S.caught = 1;
        S.tug = X0.tugs();
        go('hold', 2);
        snd.snap(1);
        X0.nudge(0.7);
        say(X0.touch ? 'Got you! Wiggle the stick, or tap Blink!' : 'Got you! Mash the move keys, or press Q!', 2.2);
      }
      if (!S.caught && S.t <= 0) {
        boom(S.goal, 0);
        go('stuck', 0.8);
      }
    }
    if (S.mode === 'hold') {
      if (X0.tugs() - S.tug >= 7) {
        S.caught = 0;
        r.safe = 1.4;
        fling(S.p, 11, 8);
        go('dizzy', 1.6);
        snd.mew(0.8, 1.3);
        say('You wriggled free!', 2);
      } else if (S.t <= 0) {
        go('toss', 0.55);
        snd.mew(1, 0.7);
      }
    }
    if (S.mode === 'toss') {
      if (S.caught && S.t < 0.18) {
        S.caught = 0;
        hurt(r, S.p, 'Thrown!', 24, 12, 1);
        snd.flap(1);
      }
      if (S.t <= 0) {
        go('walk', 0);
        S.cd = rest() + 0.8;
      }
    }
    if (S.mode === 'squat') {
      aimAt(0, 0.35);
      if (S.t <= 0) {
        const x = S.goal.x - S.p.x,
          z = S.goal.z - S.p.z,
          l = Math.hypot(x, z),
          k = Math.min(1, 20 / Math.max(l, 0.01));
        at2(S.goal, S.p.x + x * k, S.p.z + z * k);
        {
          const q = Math.hypot(S.goal.x - DEN.x, S.goal.z - DEN.z),
            m = r.hunt ? 22 : 16;
          if (q > m) at2(S.goal, DEN.x + ((S.goal.x - DEN.x) / q) * m, DEN.z + ((S.goal.z - DEN.z) / q) * m);
        }
        S.from.copy(S.p);
        S.dir = Math.atan2(x, z);
        go('leap', 1.05);
        S.v = 0;
        snd.flap(1);
      }
    }
    if (S.mode === 'leap') {
      const u = cl(1 - S.t / 1.05),
        e = u * 0.85 + sm(u) * 0.15;
      S.v = 0;
      S.p.x = S.from.x + (S.goal.x - S.from.x) * e;
      S.p.z = S.from.z + (S.goal.z - S.from.z) * e;
      S.face += wrap(S.dir - S.face) * damp(8, dt);
      S.air = 4 * 7.5 * u * (1 - u);
      if (S.t <= 0) {
        S.air = 0;
        boom(S.p, 1);
        wave = 0.001;
        if (Math.hypot(me.p.x - S.p.x, me.p.z - S.p.z) < 5 && high < 5) hurt(r, S.p, 'Flattened!', 19, 9);
        go('stuck', S.phase === 2 ? 0.7 : 1.1);
      }
    } else S.air *= 1 - damp(12, dt);
    if (S.mode === 'bite') {
      if (S.t < 0.45) {
        S.rush = 17;
        if (S.t < 0.36 && Math.hypot(mouth.x - me.p.x, mouth.z - me.p.z) < 3.3 && Math.abs(mouth.y - me.p.y) < 5.5) {
          snd.snap(1);
          hurt(r, S.p, 'Chomp!', 18, 7);
          S.t = Math.min(S.t, 0.1);
        }
      }
      if (S.t <= 0) {
        snd.snap(0.7);
        S.v *= 0.3;
        if (S.n++ < 1 && d < 13) go('bite', 0.85);
        else {
          go('stuck', 0.7);
        }
      }
    }
    if (S.mode === 'scrape') {
      S.dir = Math.atan2(me.p.x + me.v.x * 0.25 - S.p.x, me.p.z + me.v.z * 0.25 - S.p.z);
      S.rush = 0;
      if (S.t <= 0) {
        go('dash', 1.5);
        S.rush = 19;
        S.face += wrap(S.dir - S.face) * 0.6;
        S.n = 0;
      }
    }
    if (S.mode === 'dash') {
      S.face += wrap(S.dir - S.face) * damp(6, dt);
      if (S.t < 0.35) S.rush = 0;
      if (Math.hypot(S.p.x - me.p.x, S.p.z - me.p.z) < 4.6 && high < 7) hurt(r, S.p, 'Run over!', 20, 9);
      tmp.set(S.p.x + Math.sin(S.face) * 3.4, S.p.y + 1.4, S.p.z + Math.cos(S.face) * 3.4);
      if (S.v > 7 && W.collide(tmp, 1.1)) {
        S.v = -5;
        S.rush = 0;
        boom(tmp, 1);
        go('dizzy', 3.6);
        S.bonk = 0;
        snd.mew(1, 1.5);
        say('Head first into the stone! Now, feed it or bonk it.', 3);
      } else if (S.t <= 0) {
        go('walk', 0);
        S.cd = rest();
      }
    }
    // on the head while it sees stars: it swallows one by surprise
    if (S.mode !== 'dizzy' && S.mode !== 'stuck') S.bonk = 0;
    else if (!S.bonk && me.p.y > head.y + 3.2 && Math.hypot(me.p.x - head.x, me.p.z - head.z) < 3.6) {
      S.bonk = r.hunt ? 2 : 1;
      boom(head, 0);
      fling(S.p, 9, 9);
      r.safe = Math.max(r.safe, 1.4);
      go('dizzy', 2.2);
      snd.mew(1, 1.7);
      say('Bonk! It swallowed one by surprise.', 2.5);
    }
  }
  // the paws and the spine follow what it is doing; nothing jumps, everything eases
  function limbs(dt, T) {
    const m = S.mode,
      t = S.t,
      me1 = S.side > 0 ? 0 : 1;
    let lean = 0,
      duck = 0,
      tuck = 0,
      kl = 5;
    const key = [null, null];
    if (m === 'smash') {
      const hit = t < 0.17;
      key[me1] = hit ? 'slam' : 'up';
      key[1 - me1] = 'back';
      lean = hit ? 1 : -0.45;
      duck = hit ? 0.75 : 0;
      kl = hit ? 24 : 7;
    } else if (m === 'stuck') {
      if (S.air < 0.1) {
        key[me1] = S.last === 'smash' || S.last === 'grab' ? 'slam' : null;
        lean = S.last === 'bite' ? 0.7 : 0.8 * sm(t * 2.5);
        duck = 0.7 * sm(t * 2.5);
        kl = 5;
      }
    }
    if (m === 'grab') {
      const go1 = t < 0.24;
      key[0] = key[1] = go1 ? 'reach' : 'wind';
      lean = go1 ? 1.05 : -0.25;
      duck = go1 ? 0.7 : 0.15;
      kl = go1 ? 20 : 6;
    } else if (m === 'hold') {
      key[0] = key[1] = 'hold';
      lean = -0.3;
      kl = 8;
    } else if (m === 'toss') {
      const rel = t < 0.26;
      key[0] = key[1] = rel ? 'toss' : 'dip';
      lean = rel ? 0.7 : -0.35;
      kl = rel ? 18 : 10;
    }
    if (m === 'squat' || m === 'scrape') {
      duck = 1;
      lean = m === 'scrape' ? 0.95 : 0.35;
      key[0] = key[1] = 'back';
      kl = 7;
    } else if (m === 'leap') {
      const u = 1 - t / 1.05;
      key[0] = key[1] = u < 0.6 ? 'star' : 'slam';
      tuck = u < 0.8 ? 1 : 0.1;
      lean = u < 0.5 ? -0.2 : 0.5;
      kl = 8;
    } else if (m === 'dash') {
      lean = 1;
      key[0] = key[1] = 'back';
      duck = 0.35;
      kl = 8;
    } else if (m === 'bite') {
      const lun = t < 0.45;
      lean = lun ? 1.5 : -0.5;
      duck = lun ? 0.8 : 0.3;
      key[0] = key[1] = lun ? 'back' : 'wind';
      kl = lun ? 16 : 6;
    } else if (m === 'change') {
      const u = 2.4 - t;
      duck = u < 0.45 ? 1 : 0;
      lean = u < 0.45 ? 0.8 : -0.35;
      key[0] = key[1] = u < 0.45 ? 'back' : 'star';
      kl = 6;
    } else if (m === 'dizzy') lean = 0.25 + Math.sin(T * 5) * 0.12;
    const k = damp(kl, dt);
    S.lean += (lean - S.lean) * k;
    S.duck += (duck - S.duck) * k;
    S.tuck += (tuck - S.tuck) * k;
    arms.forEach((A, i) => {
      const q = key[i];
      A.w += ((q ? 1 : 0) - A.w) * k;
      if (q) {
        const fresh = A.w < 0.05 ? 1 : k;
        A.d.lerp(tmp.set(...PAW[q][0]), fresh);
        A.f.lerp(tmp.set(...PAW[q][1]), fresh);
      }
    });
  }
  return {
    S,
    load,
    sweets,
    song,
    get hunt() {
      return H;
    },
    get ready() {
      return !!K;
    },
    get mesh() {
      return K && K.m;
    },
    eyes,
    mouth,
    FULL,
    start(r) {
      H = null;
      S.angry = 0;
      Object.assign(r, {
        fed: 0,
        lives: LIVES + (X0.more ? X0.more() : 0),
        safe: 0,
        held: 0,
        lost: 0,
        won: 0,
        tip: 0,
        cool: 0
      });
      S.p.set(-58, 0, 88);
      S.face = 1.57;
      S.sit = 0;
      S.asleep = 0;
      S.dizzy = 0;
      S.drowsy = 0;
      S.nap = 0;
      S.caught = 0;
      S.last = '';
      dress(0, 0);
      S.fire = 0;
      S.hot = 0;
      go('walk', 0);
      S.cd = 3.5;
      S.to.set(-46, 0, 86);
      wave = 0;
      sweets.forEach((q, i) => {
        q.on = 0;
        q.held = q.fly = 0;
        if (i < 3) drop(q);
      });
    },
    end(won) {
      sweets.forEach(q => {
        q.on = q.held = q.fly = 0;
        q.g.visible = false;
      });
      S.fire = 0;
      S.caught = 0;
      snd.laser(0);
      if (won) S.asleep = 75;
      else go('roam', 0);
      wave = 0;
      ring.visible = false;
    },
    // a blink straight into those eyes and it forgets what it was doing
    blink(r) {
      if (r.cool > 0) {
        snd.no();
        return false;
      }
      r.cool = 5;
      if (head.distanceTo(me.p) < 19) {
        if (S.caught) {
          S.caught = 0;
          r.safe = 1.6;
          fling(S.p, 12, 8);
          go('dizzy', 2.6);
          snd.mew(1, 1.3);
          say('Right in the eyes! It let go.', 2.5);
        } else if (/charge|fire|smash|grab|bite|squat|scrape/.test(S.mode)) {
          go('dizzy', 2.4);
          S.fire = 0;
          snd.mew(1, 1.25);
          say(r.hunt ? 'Dazzled! Run!' : 'Dazzled! Quick, feed it.', 2.5);
        } else S.cd = Math.max(S.cd, 2);
      }
      return true;
    },
    // it is there whether you play or not: it wanders, it looks at you, now and then it burns a hole in something
    tick(dt, T, r, near, live) {
      if (!K) return;
      // step into its den and it comes for you. It lets go once you are well clear of the stones
      {
        const from = Math.hypot(me.p.x - DEN.x, me.p.z - DEN.z),
          close = Math.hypot(me.p.x - S.p.x, me.p.z - S.p.z),
          free = live && !r && S.asleep <= 0 && !X0.calm();
        if (H) {
          H.t += dt;
          H.fed = Math.min(10, H.t / 5);
          H.safe = Math.max(0, H.safe - dt);
          H.cool = Math.max(0, H.cool - dt);
          if (!free || from > DEN.r + 12) {
            if (free)
              say(H.hits ? 'You got away. It is still watching.' : 'Clean escape. It did not lay a paw on you.', 4);
            H = null;
            S.fire = 0;
            go('roam', 0);
            S.cd = 7;
          }
        } else {
          S.angry = cl(S.angry + (free && (from < DEN.r - 1 || close < 15) ? dt / 1.5 : -dt / 2.5));
          if (S.angry >= 1) {
            H = { kind: 'kat', hunt: 1, t: 0, fed: 0, safe: 1.2, cool: 0, hits: 0 };
            S.cd = 1.5;
            go('stomp', 0.9);
            snd.growl(1);
            snd.mew(1, 0.62);
            X0.nudge(0.5);
            if (!X0.told())
              say(
                'The kat is hunting you! Run for the stones, dodge its eyes, or ' +
                  (X0.touch ? 'tap Blink' : 'press Q') +
                  ' to dazzle it.',
                7
              );
            else say('It has seen you.', 2.5);
          }
        }
        if (H) r = H;
        const fight = r && r.kind === 'kat' && !r.over ? 1 : 0,
          want = fight
            ? 1
            : live && S.asleep <= 0 && !r
              ? Math.max(S.angry * 0.7, 0.34 * sm((DEN.r + 14 - from) / 12))
              : 0,
          far = X0.war();
        song.set(Math.max(want, far ? 1 : 0), far || (fight ? 0.45 + 0.55 * cl((r.fed || 0) / 8) : 0), dt);
        {
          const q = song.on > 0.02 ? Math.round((1 - 0.8 * song.on) * 20) / 20 : 1;
          if (q !== S.wind) {
            if (q < 1 || S.wind !== undefined) snd.lull(q);
            S.wind = q;
          }
        }
      }
      const on = r && r.kind === 'kat' && !r.over,
        d = Math.hypot(S.p.x - me.p.x, S.p.z - me.p.z);
      K.m.visible = near;
      shadow.visible = near;
      if (!near && !on) {
        beams.forEach(b => (b.visible = false));
        snd.laser(0);
        return;
      }
      if (S.asleep > 0) {
        S.asleep -= dt;
        if (S.asleep <= 0) {
          go('roam', 0);
          S.cd = 6;
        }
      }
      const sit = S.asleep > 0 ? 1 : S.mode === 'dizzy' ? 0.35 : 0;
      S.sit += (sit - S.sit) * damp(sit ? 1.6 : 2.4, dt);
      S.t = Math.max(0, S.t - dt);
      S.cd = Math.max(0, S.cd - dt);
      S.sore = Math.max(0, (S.sore || 0) - dt);
      S.wink = Math.max(0, S.wink - dt * 1.7);
      S.woke = Math.max(0, S.woke - dt);
      if (!S.woke) S.drowsy = 0;
      if (!on) S.nap = 0;
      S.ouch = (S.ouch || 0) * (1 - damp(7, dt));
      let speed = 0,
        ax = S.to.x,
        az = S.to.z,
        target = null;
      const fed = on ? r.fed : 0;
      if (S.asleep > 0) {
        if (d < 30 && live && Math.floor(T / 2.4) !== Math.floor((T - dt) / 2.4)) snd.purr(cl(1 - d / 30) * 0.8);
      } else if (on) {
        if (S.mode === 'roam') go('walk', 0);
        target = me.p;
        if (S.mode === 'walk') {
          const a = Math.atan2(S.p.x - DEN.x, S.p.z - DEN.z);
          if (d > 12) {
            ax = me.p.x;
            az = me.p.z;
            speed = [r.hunt ? 4.3 : 3.4, 5, 6.3][S.phase] + fed * 0.1;
          } else {
            ax = DEN.x + Math.sin(a + 1) * 12;
            az = DEN.z + Math.cos(a + 1) * 12;
            speed = 2.4 + S.phase * 1.3;
          }
          if (!S.cd && r.t > (r.hunt ? 0.9 : 2)) {
            const mv = choose(d, r);
            if (mv !== 'laser') begin(mv, d);
            else {
              go('charge', Math.max(0.8, 1.25 - fed * 0.05));
              S.kind = fed >= 6 && Math.random() < 0.5 ? 'cross' : fed >= 2 && Math.random() < 0.45 ? 'sweep' : 'chase';
              S.side = Math.random() < 0.5 ? -1 : 1;
              S.aim.copy(me.p);
              snd.charge(1);
            }
          }
        }
        if (S.mode === 'stomp' && S.t <= 0) {
          wave = 0.001;
          X0.jolt();
          snd.stomp(1);
          go('walk', 0);
          S.cd = rest();
        }
        if (S.mode === 'charge' && S.t <= 0) {
          go('fire', 2.3 + fed * 0.08);
          S.fire = 1;
          S.a0 = Math.atan2(me.p.x - S.p.x, me.p.z - S.p.z);
          S.far = cl(d, 9, 24);
          S.aim.copy(me.p).addScaledVector(tmp.set(Math.cos(S.a0), 0, -Math.sin(S.a0)), S.side * 5.5);
        }
        if (S.mode === 'fire') {
          const u = 1 - S.t / (2.3 + fed * 0.08);
          if (S.kind === 'sweep') {
            const a = S.a0 + S.side * (0.95 - 1.9 * sm(u));
            S.aim.set(S.p.x + Math.sin(a) * S.far, me.p.y, S.p.z + Math.cos(a) * S.far);
          } else {
            tmp.copy(me.p).sub(S.aim);
            const l = tmp.length(),
              v = (5 + fed * 0.28) * (S.kind === 'cross' ? 0.8 : 1);
            S.aim.addScaledVector(tmp, Math.min(1, (v * dt) / Math.max(l, 0.01)));
          }
          if (S.t <= 0) {
            S.fire = 0;
            go('walk', 0);
            S.cd = rest();
          }
        }
        moves(dt, r, d);
        if (S.mode === 'dizzy' && S.t <= 0) {
          go('walk', 0);
          S.cd = 1.4;
        }
      } else {
        if (S.mode !== 'roam' && S.mode !== 'show') {
          go('roam', 0);
          S.fire = 0;
          S.caught = 0;
        }
        S.air *= 1 - damp(6, dt);
        if (S.phase) dress(0, 1);
        if (d < 24 && live) target = me.p;
        if (Math.hypot(S.to.x - S.p.x, S.to.z - S.p.z) < 2.5) {
          if (S.wait === undefined) S.wait = 2 + Math.random() * 4;
          S.wait -= dt;
          if (S.wait <= 0) {
            delete S.wait;
            const a = Math.random() * TAU,
              q = 5 + Math.random() * 9;
            S.to.set(DEN.x + Math.sin(a) * q, 0, DEN.z + Math.cos(a) * q);
          }
        } else speed = 2;
        if (S.mode === 'roam' && !S.cd && live && d < 60) {
          go('show', 2.6);
          const a = S.face + (Math.random() - 0.5),
            q = 13 + Math.random() * 6;
          S.aim.set(S.p.x + Math.sin(a) * q, 1, S.p.z + Math.cos(a) * q);
          if (S.aim.distanceTo(me.p) < 7) S.aim.set(S.p.x - Math.sin(a) * 15, 7, S.p.z - Math.cos(a) * 15);
          S.side = Math.random() < 0.5 ? -1 : 1;
        }
        if (S.mode === 'show') {
          speed = 0;
          target = S.aim;
          S.fire = S.t < 1.5 && S.t > 0.2 ? 1 : 0;
          if (S.fire) {
            S.aim.x += Math.cos(S.face) * dt * 3 * S.side;
            S.aim.z -= Math.sin(S.face) * dt * 3 * S.side;
          }
          if (S.t <= 0) {
            S.fire = 0;
            go('roam', 0);
            S.cd = 9 + Math.random() * 9;
          }
        }
      }
      if (/charge|stomp|dizzy|fire|smash|stuck|grab|hold|toss|squat|scrape|bite|change/.test(S.mode) || S.asleep > 0)
        speed = S.mode === 'fire' && S.kind !== 'sweep' ? 0.9 : 0;
      {
        const a =
            speed > 0.1 && S.mode !== 'fire'
              ? Math.atan2(ax - S.p.x, az - S.p.z)
              : target
                ? Math.atan2(target.x - S.p.x, target.z - S.p.z)
                : S.face,
          w = wrap(a - S.face);
        if (S.mode === 'dash') S.v += (S.rush - S.v) * damp(7, dt);
        else if (S.mode === 'bite' && S.t < 0.45) S.v += (S.rush - S.v) * damp(16, dt);
        else S.v += (speed * (Math.abs(w) > 1.2 ? 0.35 : 1) - S.v) * damp(speed ? 1.8 + S.phase : 4, dt);
        if (!S.asleep || S.asleep <= 0)
          S.face +=
            w *
            damp(
              /dizzy|stuck|dash|leap|toss|change/.test(S.mode) ||
                ((S.mode === 'smash' || S.mode === 'grab') && S.t < 0.25) ||
                (S.mode === 'bite' && S.t < 0.45)
                ? 0
                : speed > 0.1
                  ? 0.95 + S.phase * 0.45
                  : S.mode === 'hold'
                    ? 0.5
                    : 2.2 + S.phase * 0.7,
              dt
            );
        S.p.x += Math.sin(S.face) * S.v * dt;
        S.p.z += Math.cos(S.face) * S.v * dt;
        const o = Math.hypot(S.p.x - DEN.x, S.p.z - DEN.z),
          m = H ? 23 : S.mode === 'dash' ? 20 : 17;
        if (o > m && !(S.p.x < -52 && on && r.t < 5)) {
          const e = damp(2, dt);
          S.p.x += (DEN.x + ((S.p.x - DEN.x) / o) * m - S.p.x) * e;
          S.p.z += (DEN.z + ((S.p.z - DEN.z) / o) * m - S.p.z) * e;
        }
        S.gy += (ground(S.p.x, S.p.z) - S.gy) * damp(4, dt);
        S.p.y = S.gy + S.air;
      }
      S.s += (cl(S.v / 2.6) - S.s) * damp(3, dt);
      S.run += (sm((S.v - 6.5) / 8) - S.run) * damp(4, dt);
      {
        const t = Math.abs(wrap(S.face - (S.face0 ?? S.face))) / Math.max(dt, 0.001);
        S.face0 = S.face;
        S.mark += (cl(t / 0.7) * (S.air > 0.2 ? 0 : 1) - S.mark) * damp(5, dt);
      } // turning on the spot, it steps round
      S.ph +=
        Math.max((S.v * Math.PI * duty(S.run)) / (K.R.reach * K.u * swing(S.run) * Math.max(S.s, 0.35)), S.mark * 3.4) *
        dt;
      const st = Math.floor(S.ph / Math.PI);
      if (st !== S.step) {
        S.step = st;
        if ((S.s > 0.3 || S.mark > 0.5) && live) {
          snd.stomp(cl(1 - d / 45) * 0.5);
          if (d < 16 && on) X0.nudge(0.14);
        }
      }
      const roar =
        S.mode === 'charge'
          ? 1
          : S.mode === 'stomp'
            ? sm(S.t > 0.3 ? 1 : S.t / 0.3)
            : S.mode === 'fire'
              ? 0.5
              : S.mode === 'change'
                ? sm(Math.min((2.4 - S.t) * 2.2 - 0.6, S.t * 3))
                : 0;
      S.roar += (roar - S.roar) * damp(S.mode === 'stomp' && S.t < 0.3 ? 14 : 4, dt);
      limbs(dt, T);
      {
        const tg = S.mode === 'fire' || S.mode === 'show' ? S.aim : target;
        let y = 0,
          x = 0;
        if (S.mode === 'dizzy') {
          y = Math.sin(T * 5) * 0.4;
          x = 0.2 + Math.cos(T * 5) * 0.15;
        } else if (tg) {
          y = cl(wrap(Math.atan2(tg.x - S.p.x, tg.z - S.p.z) - S.face), -0.95, 0.95);
          x = cl(Math.atan2(S.p.y + 9.6 - tg.y, Math.hypot(tg.x - S.p.x, tg.z - S.p.z)) * 0.85, -0.4, 0.62);
          if (/hold|toss|grab/.test(S.mode)) x = Math.min(x, /hold/.test(S.mode) ? 0.02 : 0.15);
        }
        const k = damp(S.mode === 'fire' ? 9 : 3, dt);
        S.look.x += (x - S.look.x) * k;
        S.look.y += (y - S.look.y) * k;
      }
      pose(K.R, {
        s: S.s,
        run: S.run,
        mark: S.mark,
        ph: S.ph,
        T,
        sit: S.sit,
        roar: S.roar,
        look: S.look,
        lean: S.lean - S.ouch * 0.35,
        duck: S.duck,
        tuck: S.tuck,
        arms
      });
      K.m.position.set(S.p.x, S.p.y, S.p.z);
      K.m.rotation.y = S.face;
      K.m.scale.setScalar(K.u);
      shadow.position.set(S.p.x, S.gy + 0.1, S.p.z);
      shadow.scale.setScalar((5.6 + S.sit) * (1 - S.air * 0.035));
      shadow.material.uniforms.k.value = 0.75;
      bone(4, EYE, eyes[0]);
      bone(4, [-EYE[0], EYE[1], EYE[2]], eyes[1]);
      bone(4, MOUTH, mouth);
      bone(4, [0, 1.02, 0], head);
      for (const i of [0, 1]) {
        const j = K.R.J[i ? 10 : 7],
          e = K.R.E[i ? 'tipR' : 'tipL'];
        bone(i ? 10 : 7, [(j.x + e.x) / 2, (j.y + e.y) / 2, (j.z + e.z) / 2], hands[i]);
      }
      {
        const q = K.m.material.uniforms;
        if (S.swap < 1) {
          S.swap = Math.min(1, S.swap + dt / 1.5);
          q.cS.value = S.swap;
        }
        const show = on && MARKS[S.mode] && S.t < MARKS[S.mode][1] ? 1 : 0;
        mk += (show - mk) * damp(show ? 9 : 14, dt);
        mark.visible = mk > 0.02;
        if (mark.visible) {
          mark.position.set(S.goal.x, S.goal.y + 0.1, S.goal.z);
          if (show) {
            mark.scale.setScalar(MARKS[S.mode][0]);
            markM.uniforms.u.value = cl(1 - S.t / MARKS[S.mode][1]);
          }
          markM.uniforms.k.value = mk;
        }
        S.boomT += dt;
      }
      if (on && S.caught) {
        me.p.lerpVectors(hands[0], hands[1], 0.5);
        me.p.x += Math.sin(S.face) * 0.5;
        me.p.z += Math.cos(S.face) * 0.5;
        me.p.y += 0.35;
        if (S.mode === 'hold') {
          me.p.y += Math.sin(T * 9) * 0.07;
        }
        me.v.set(0, 0, 0);
        X0.held(S.face);
      }
      const uq = K.m.material.uniforms;
      uq.hot.value = 0.3;
      const wantHot =
        S.mode === 'change'
          ? 0.8
          : S.mode === 'charge'
            ? 1 - (S.t / 1.25) * 0.7
            : S.fire
              ? 1
              : S.mode === 'show' && S.t > 1.5
                ? 0.7
                : 0.06;
      S.hot += (wantHot - S.hot) * damp(wantHot > S.hot ? 6 : 3, dt);
      {
        // the eyes look on their own, a little ahead of the head; they blink, and narrow before they burn
        const tg = S.mode === 'fire' || S.mode === 'show' ? S.aim : target;
        let x = Math.sin(T * 0.31) * 0.12,
          y = Math.sin(T * 0.23 + 1) * 0.05;
        if (S.mode === 'dizzy') {
          x = Math.cos(T * 7) * 0.22;
          y = Math.sin(T * 7) * 0.16;
        } else if (tg) {
          x = cl(wrap(Math.atan2(tg.x - S.p.x, tg.z - S.p.z) - S.face - S.look.y) * 0.5, -0.24, 0.24);
          y = cl((tg.y - S.p.y - 9.6) / 30 + S.look.x * 0.4, -0.2, 0.16);
        }
        const k = damp(12, dt);
        S.px += (x - S.px) * k;
        S.py += (y - S.py) * k;
        S.lid -= dt;
        if (S.lid < -0.2) S.lid = S.hot > 0.3 ? 2 : 2.2 + Math.random() * 4;
        const bl = S.lid < 0 ? Math.sin(Math.min(1, -S.lid / 0.2) * Math.PI) : 0,
          sh = Math.max(sm((S.sit - 0.5) * 2), bl, sm(S.wink * 1.6), 0.55 * sm(S.drowsy / NAP)),
          hunt = on || S.angry > 0.1 ? 1 : 0;
        S.mad += (hunt - S.mad) * damp(3, dt);
        {
          const want = X0.love() && !on && !S.fire && S.drowsy < NAP ? 1 : 0;
          S.love = S.love || 0;
          S.love += (want - S.love) * damp(3, dt);
        }
        for (const m of K.E) {
          const q = m.material.uniforms;
          q.eyeK.value = S.hot;
          q.shut.value = sh;
          q.mad.value = Math.max(S.mad, sm(S.hot * 1.4)) * (1 - S.love);
          q.love.value = S.love;
          q.pup.value.set(S.px, S.py);
        }
      }
      // the beams swell and thin out; they never just appear
      S.flash += ((S.fire ? 1 : 0) - S.flash) * damp(S.fire ? 11 : 8, dt);
      const thin = S.mode === 'charge' ? 0.09 : 0;
      let burning = null;
      beams.forEach((b, i) => {
        const k = Math.max(S.flash, thin);
        b.visible = k > 0.02;
        if (!b.visible) return;
        const a = eyes[i],
          aim = t2.copy(S.mode === 'charge' && on ? me.p : S.aim);
        if (S.kind === 'cross' && on && S.fire) {
          const w = Math.sin(T * 1.9 + i * Math.PI) * 4.2;
          aim.x += Math.cos(S.face) * w;
          aim.z -= Math.sin(S.face) * w;
        }
        const to = aim.clone(),
          L = hitAt(a, to, ends[i]);
        ends[i].copy(a).addScaledVector(to.sub(a).normalize(), L);
        b.position.copy(a);
        b.quaternion.setFromUnitVectors(V(0, 1, 0), tmp.copy(ends[i]).sub(a).normalize());
        const w = (thin && S.flash < 0.1 ? 0.05 : 0.34 * S.flash) * (1 + 0.12 * Math.sin(T * 47 + i));
        b.scale.set(w, L, w);
        b.material.uniforms.k.value = S.flash > 0.1 ? S.flash : thin * 5;
        if (S.flash > 0.5) burning = ends[i];
        if (on && S.fire && S.flash > 0.6 && segD(me.p, a, ends[i]) < 0.85) hurt(r, S.p, 'Zapped!');
      });
      snd.laser(live ? S.flash * cl(1.15 - d / 50) : 0);
      bt -= dt;
      if (burning && bt <= 0) {
        bt = 0.075;
        for (const e of S.kind === 'cross' && on ? ends : [ends[bi % 2]]) {
          const y = Math.max(0, W.heightAt(e.x, e.z));
          if (e.y < y + 0.5 && W.heightAt(e.x, e.z) > 0) {
            const m = burns[bi++ % N];
            m.position.set(e.x, y + 0.05, e.z);
            m.scale.setScalar(0.8 + Math.random() * 0.5);
            m.material.uniforms.t.value = 0;
            m.visible = true;
          } else bi++;
        }
      }
      for (const m of burns)
        if (m.visible) {
          m.material.uniforms.t.value += dt;
          if (m.material.uniforms.t.value > 6) m.visible = false;
        }
      if (wave) {
        wave += dt / 1.5;
        const R = 3 + 19 * (1 - (1 - Math.min(1, wave)) ** 1.6);
        ring.visible = wave < 1;
        ring.position.set(S.p.x, S.p.y, S.p.z);
        ring.scale.set(R, 1.4, R);
        ringM.uniforms.k.value = 1.5 * (1 - sm(wave));
        if (on && Math.abs(d - R) < 1 && me.p.y - Math.max(0, W.heightAt(me.p.x, me.p.z)) < 1.55 && wave < 0.85)
          hurt(r, S.p, 'Knocked over! Jump over the ring.');
        if (wave >= 1) {
          wave = 0;
          ring.visible = false;
        }
      }
      // you cannot fly through it
      if (!S.caught)
        for (const [c, R] of [
          [tmp.set(S.p.x, S.p.y + 3.6, S.p.z).clone(), 3.7],
          [head.clone(), 4.9]
        ]) {
          const l = c.distanceTo(me.p);
          if (l < R && l > 0.01) me.p.addScaledVector(t2.copy(me.p).sub(c).divideScalar(l), (R - l) * damp(14, dt));
        }
    },
    play(dt, r) {
      if (S.nap) {
        S.nap = 0;
        r.won = 1;
        dress(0, 1);
        return true;
      }
      if (S.bonk === 1) {
        S.bonk = 2;
        if (ate(r)) return true;
      }
      r.safe = Math.max(0, r.safe - dt);
      r.cool = Math.max(0, r.cool - dt);
      const T = X0.T();
      let held = sweets.filter(q => q.held && !q.fly).length,
        goal = null,
        gd = 1e9;
      if (r.t > 0.5 && !r.tip) {
        r.tip = 1;
        say(
          `It is not angry. It is hungry! Grab sweets, fly them to its mouth. Hide behind the stones when its eyes glow, or ${X0.touch ? 'tap Blink' : 'press Q'} to dazzle it. Dizzy, it can be bonked on the head.`,
          9
        );
      }
      for (const q of sweets) {
        if (!q.on) continue;
        if (q.fly) {
          q.fly += dt / 0.55;
          const e = sm(q.fly);
          q.p.lerpVectors(q.from, mouth, e);
          q.p.y += Math.sin(e * Math.PI) * 1.6;
          if (q.fly >= 1) {
            q.on = 0;
            q.fly = 0;
            if (ate(r)) return true;
            if (S.mode === 'walk') S.cd = Math.max(S.cd, 0.9);
            if (sweets.filter(o => o.on).length < 3) drop(q);
          }
          continue;
        }
        if (q.held) {
          const i = q.held - 1,
            a = T * 2.2 + i * Math.PI;
          t2.set(me.p.x + Math.cos(a) * 1.05, me.p.y + 0.45 + Math.sin(T * 3 + i) * 0.12, me.p.z + Math.sin(a) * 1.05);
          q.p.lerp(t2, damp(10, dt));
          if (mouth.distanceTo(me.p) < 8.2 && !r.lost) {
            q.fly = 0.001;
            q.from.copy(q.p);
            q.held = 0;
            snd.flap(0.3);
          }
          continue;
        }
        const d = q.p.distanceTo(me.p);
        if (d < 1.9 && held < CARRY && !r.lost) {
          held++;
          q.held = sweets.some(o => o.held === 1) ? 2 : 1;
          snd.note(3 + held * 2, 0.09);
        } else if (d < gd) {
          gd = d;
          goal = q.p;
        }
      }
      if (held && (held >= CARRY || gd > 9)) goal = mouth;
      r.goal = goal;
      r.line = `${r.fed} of ${FULL} sweets eaten${held ? `, carrying ${held}` : ''}`;
      return false;
    },
    draw(dot, r) {
      const T = X0.T();
      if (S.wink > 0.02 && S.winkAt >= 0) {
        const e = eyes[S.winkAt],
          u = 1 - S.wink;
        dot(e, 1 + 5 * S.wink, 1, 0.9, 0.55, S.wink);
        for (let i = 0; i < 14; i++) {
          const a = i * 2.4;
          tmp.set(e.x + Math.cos(a) * 3.2 * u, e.y + Math.sin(a) * 3.2 * u, e.z + Math.sin(a * 1.7) * 2.4 * u);
          dot(tmp, 0.7 * S.wink + 0.1, 1, 0.82, 0.4, S.wink);
        }
      }
      for (const q of sweets) {
        const on = q.on && r;
        q.a += ((on ? 1 : 0) - q.a) * 0.12;
        q.g.visible = !!on;
        if (!on) continue;
        q.g.position.copy(q.p);
        if (!q.held && !q.fly) q.g.position.y += Math.sin(T * 2.2 + q.o) * 0.16;
        q.g.rotation.set(Math.sin(T * 1.3 + q.o) * 0.3, T * 1.4 + q.o, 0.3);
        q.g.scale.setScalar(Math.max(0.001, sm(q.a) * (q.fly ? 1.5 - q.fly * 0.7 : q.held ? 0.75 : 1.5)));
        dot(q.g.position, 2.6, q.col.r * 1.2, q.col.g * 1.2, q.col.b * 1.2, 0.5 * q.a);
        if (!q.held && !q.fly)
          for (let i = 0; i < 9; i++) {
            tmp.copy(q.g.position);
            tmp.y += 1 + i * 1.1 + ((T * 1.1) % 1.1);
            dot(tmp, 0.6, q.col.r, q.col.g, q.col.b, 0.5 * (1 - i / 9));
          }
      }
      if (K && K.m.visible && S.boomT < 0.9) {
        const u = S.boomT / 0.9,
          R = S.big ? 7 : 4.2,
          f = (1 - u) ** 1.5;
        for (let i = 0; i < 18; i++) {
          const a = i * 2.4,
            v = 0.55 + ((i * 0.37) % 1) * 0.6;
          tmp.set(
            S.boom.x + Math.cos(a) * R * v * (1 - (1 - u) ** 2),
            S.boom.y + 0.3 + ((i % 3) + 1) * 2.1 * u * (1.25 - u) * v,
            S.boom.z + Math.sin(a) * R * v * (1 - (1 - u) ** 2)
          );
          dot(tmp, (S.big ? 1 : 0.65) * (1.2 - u), 1, 0.72, 0.42, f * 0.7);
        }
      }
      if (K && K.m.visible) {
        if (S.hot > 0.1) for (const e of eyes) dot(e, 3.4 * S.hot + S.flash * 3, 1, 0.72, 0.2, 0.65 * S.hot);
        if (S.flash > 0.3)
          for (const e of ends) {
            dot(e, 3.6 + Math.sin(T * 50) * 0.5, 1, 0.55, 0.25, S.flash);
            for (let i = 0; i < 5; i++) {
              const u = (T * 2.7 + i * 0.2) % 1,
                a = i * 2.4 + Math.floor(T * 2.7 + i * 0.2) * 1.3;
              tmp.set(e.x + Math.cos(a) * u * 1.8, e.y + u * 2.2 - u * u * 1.6, e.z + Math.sin(a) * u * 1.8);
              dot(tmp, 0.3 * (1 - u) + 0.05, 1, 0.7, 0.3, 1 - u);
            }
          }
        if (S.mode === 'dizzy')
          for (let i = 0; i < 6; i++) {
            const a = T * 3 + (i * TAU) / 6;
            tmp.set(head.x + Math.cos(a) * 4.4, head.y + 4.4, head.z + Math.sin(a) * 4.4);
            dot(tmp, 0.9, 1, 0.9, 0.4, 0.9);
          }
        if (S.asleep > 0 && S.sit > 0.7)
          for (let i = 0; i < 4; i++) {
            const u = (T * 0.2 + i * 0.25) % 1;
            tmp.set(mouth.x + Math.sin(u * 7) * 0.8, mouth.y + 1 + u * 6, mouth.z);
            dot(tmp, 0.5 + u, 0.75, 0.6, 1, Math.sin(u * Math.PI) * 0.6);
          }
      }
    },
    *marks() {
      if (!K || !K.m.visible || S.asleep > 0) return;
      const r = H || X0.run();
      for (const e of eyes)
        yield [
          e,
          1.75,
          () => {
            snd.pop(0.5);
            if (dazed(e)) return;
            if (S.sore > 0 || S.mode === 'change') return sting();
            S.sore = 7;
            S.fire = 0;
            if (S.caught) S.caught = 0;
            S.cd = 3;
            if (S.mode !== 'leap') {
              go('dizzy', 2.6);
              snd.mew(1, 1.35);
            }
          }
        ];
      if (!H)
        for (const q of sweets)
          if (q.on && !q.held && !q.fly && r)
            yield [
              q.p,
              0.95,
              () => {
                if (mouth.distanceTo(q.p) < 17) {
                  q.fly = 0.001;
                  q.from.copy(q.p);
                  snd.flap(0.4);
                  say('Straight into its mouth!', 2);
                } else {
                  const w = tmp.copy(mouth).sub(q.p).setY(0).normalize();
                  q.p.addScaledVector(w, 4);
                  q.p.y = Math.max(0, W.heightAt(q.p.x, q.p.z)) + 1.5;
                  snd.note(4, 0.06);
                }
              }
            ];
      yield [head, 4.7, sting];
      yield [tmpB.set(S.p.x, S.p.y + 3.6, S.p.z), 3.4, sting];
    },
    get hands() {
      return hands;
    },
    // in its paws the view swings round to the front, so you see who has you
    view(c, dt) {
      S.cam += ((S.caught ? 1 : 0) - S.cam) * damp(S.caught ? 4.5 : 3, dt);
      if (S.cam < 0.01) return c;
      if (S.caught || !S.shot) {
        const a = S.face + 0.62 * (S.side || 1),
          f = S.face;
        (S.shot ||= { p: V(), l: V() }).p.set(S.p.x + Math.sin(a) * 13.5, S.p.y + 5, S.p.z + Math.cos(a) * 13.5);
        S.shot.l.set(S.p.x + Math.sin(f) * 2, S.p.y + 6.4, S.p.z + Math.cos(f) * 2);
      }
      const k = sm(S.cam);
      c.p.lerp(S.shot.p, k);
      c.p.y = Math.max(c.p.y, ground(c.p.x, c.p.z) + 0.5);
      c.l.lerp(S.shot.l, k);
      return c;
    },
    get wave() {
      return wave;
    },
    dress,
    force: m => begin(m),
    lamp(light, i) {
      if (!K || !K.m.visible) return false;
      const on = S.flash > 0.15;
      light(
        i,
        on ? ends[0] : tmp.copy(eyes[0]).lerp(eyes[1], 0.5),
        on ? 13 : 9 + S.hot * 10,
        new THREE.Color(1, 0.55, 0.2),
        on ? 2 * S.flash : 0.3 + S.hot * 2.4
      );
      return true;
    }
  };
}
