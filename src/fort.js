// The crew fort: a robot head that fell out of the sky, and the lights that bring it round.
import * as THREE from 'three';
import RAW from './helmet.json';
import { Build } from './models.js';
import { litMat, U } from './world.js';
import { MT, Ring, small as weak } from './look.js';
import { made, on } from './kit.js';
import { flame, flameMat } from './fire.js';
import { HEAD, FIRE, RING, outside } from './fortmap.js';
import { POLE_H, HANG, hanging } from './fort-props.js';

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z),
  TAU = Math.PI * 2,
  damp = (k, dt) => 1 - Math.exp(-k * dt),
  cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)),
  sm = (a, b, v) => {
    v = cl((v - a) / (b - a));
    return v * v * (3 - 2 * v);
  },
  io = t => {
    t = cl(t);
    return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  };
// what the bulb taps out when you come near: E N O L A. A dash is three dots long, letters are three apart, words seven
const MORSE = (() => {
    const a = [];
    ['.', '-.', '---', '.-..', '.-'].forEach((w, i) => {
      if (i) a.push(0, 0, 0);
      [...w].forEach((c, j) => {
        if (j) a.push(0);
        a.push(...(c === '.' ? [1] : [1, 1, 1]));
      });
    });
    return a.concat(Array(9).fill(0));
  })(),
  BEAT = 0.17;
export const NEEDS = [6, 6, 6, 6, 10],
  NAMES = ['pole', 'pole', 'pole', 'fire', 'tower'];
export const CARD_FORT = {
  n: 'The crew fort',
  l: [
    'A robot head fell out of the sky, and the crew moved in.',
    'The crew kept a light of their own out here, hidden in the trees.'
  ]
};

// ---- unpack the head: numbers were stored as small steps, low bytes first
const bytes = s => {
  const t = atob(s),
    a = new Uint8Array(t.length);
  for (let i = 0; i < a.length; i++) a[i] = t.charCodeAt(i);
  return a;
};
function unpack() {
  const n = RAW.n,
    N = n * 5,
    b = bytes(RAW.v),
    q = new Uint16Array(N);
  for (let p = 0; p < 5; p++) {
    let s = 0;
    for (let i = 0; i < n; i++) {
      const k = p * n + i;
      s = (s + b[k] + (b[N + k] << 8)) & 65535;
      q[k] = s;
    }
  }
  const e = bytes(RAW.i),
    T = e.length / 3;
  let at = 0;
  return RAW.parts.map(([f, c, m]) => {
    const pos = new Float32Array(c * 3),
      uv = new Float32Array(c * 2),
      idx = new Uint32Array(m);
    for (let i = 0; i < c; i++) {
      for (let a = 0; a < 3; a++) pos[i * 3 + a] = RAW.lo[a] + (q[a * n + f + i] / 16383) * (RAW.hi[a] - RAW.lo[a]);
      uv[i * 2] = q[3 * n + f + i] / 4095;
      uv[i * 2 + 1] = q[4 * n + f + i] / 4095;
    }
    let top = -1;
    for (let i = 0; i < m; i++, at++) {
      const v = top + 1 - (e[at] | (e[T + at] << 8) | (e[2 * T + at] << 16));
      idx[i] = v;
      if (v > top) top = v;
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    g.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
    g.setIndex(new THREE.BufferAttribute(idx, 1));
    g.computeVertexNormals();
    g.computeBoundingSphere();
    return g;
  });
}
const picture = (src, srgb) =>
  new Promise((ok, no) => {
    const im = new Image();
    im.onload = () => {
      const t = new THREE.Texture(im);
      t.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace;
      t.anisotropy = 8;
      t.needsUpdate = true;
      ok(t);
    };
    im.onerror = no;
    im.src = 'data:image/webp;base64,' + src;
  });

// painted metal: colour, fine shape and shine all come from the baked pictures; close up, fine grit is added
const f3 = a => `vec3(${a.map(v => v.toFixed(3)).join()})`;
const headMat = (P, eyes) =>
  litMat(false, {
    uni: {
      hC: { value: P[0] },
      hN: { value: P[1] },
      hR: { value: P[2] },
      hM: { value: new THREE.Matrix4() },
      eye2: { value: 0 },
      flash: { value: 0 }
    },
    dec: 'varying vec2 vH;varying vec3 vO,vR;varying mat3 vM;uniform mat4 hM;',
    world: 'vH=uv;vO=position;vM=mat3(m);vR=(hM*vec4(position,1.)).xyz;',
    fdec: 'varying vec2 vH;varying vec3 vO,vR;varying mat3 vM;uniform sampler2D hC,hN,hR;uniform float eye2;uniform float flash;',
    rest: 'vR',
    skin: `{vec3 hc=texture2D(hC,vH).rgb;b=max(hc,.004);vec3 fa=pow(abs(normalize(vN)),vec3(4.));fa/=fa.x+fa.y+fa.z;vec4 k1=tri(vO*.33,fa),k2=tri(vO*1.45+.3,fa);b*=.8+k1.g*.22+k2.g*.2*smoothstep(30.,8.,dist);vec3 hn=texture2D(hN,vH).xyz*2.-1.;hn+=tg(vO*1.45+.3,fa)*1.6*smoothstep(22.,8.,dist);n=normalize(vM*hn);if(dot(n,V)<-.25)n=-n;rough=clamp(texture2D(hR,vH).r+(k2.b-.5)*.18,.2,1.);}`,
    // the bulb's light on the walls of its socket
    after: eyes
      ? `{vec3 d=vO-${f3(RAW.eyes.R)};float r=length(d);if(r<4.)c+=(b+.03)*vec3(1.,.47,.13)*eye2*2.6*max(dot(n,normalize(vM*-d))*.75+.25,0.)/(1.+r*r*1.3);}`
      : ''
  });

// ---- a wire that hangs between two places, with little bulbs that wake one after another
const wireMat = () =>
  litMat(false, {
    uni: { lift: { value: new THREE.Vector3() }, run: { value: 0 } },
    dec: 'attribute vec3 wr;varying float vB;uniform vec3 lift;',
    world: 'vB=wr.z;w.xyz+=lift*wr.x;{float e=time*.8+m[3].x+wr.y*.4;w.z+=sin(e)*.16*wr.y;w.x+=cos(e*.8)*.11*wr.y;}',
    fdec: 'varying float vB;uniform float run;',
    after:
      'if(vB>0.){float e=smoothstep(0.,1.4,run-vB),h=fract(sin(vB*91.7)*437.5);e*=1.-.35*step(.93,h)*step(.4,sin(time*13.+h*90.)*sin(time*4.1));c=mix(c*.8+vec3(.02,.013,.008),b*vec3(3.4,2.1,1.05)*(.75+.5*max(dot(n,V),0.)),e);}'
  });
function wire(scene, a, b, sag, o = {}) {
  const B = new Build(300 + scene.children.length),
    L = a.distanceTo(b),
    N = Math.max(8, Math.round(L * 1.1)),
    at = t =>
      V()
        .lerpVectors(a, b, t)
        .setY(a.y + (b.y - a.y) * t - 4 * sag * t * (1 - t)),
    W = [],
    tag = (t, id) => {
      const e = B.p.length / 3;
      while (W.length < e * 3) {
        const u =
          typeof t === 'number'
            ? t
            : cl(
                ((B.p[W.length] + a.x - a.x) * (b.x - a.x) + B.p[W.length + 2] * (b.z - a.z)) /
                  ((b.x - a.x) ** 2 + (b.z - a.z) ** 2 || 1)
              );
        W.push((o.h0 || 0) * (1 - u) + (o.h1 || 0) * u, 4 * u * (1 - u), id);
      }
    },
    l = v => v.clone().sub(a).toArray();
  B.mt = MT.PLAIN;
  for (let i = 0; i < N; i++) B.beam(l(at(i / N)), l(at((i + 1) / N)), 0.028, '#1d1a18', { seg: 5, vary: 0 });
  tag(null, 0);
  const bulbs = [],
    gap = 1.35,
    n = o.dark ? 0 : Math.floor(L / gap) - 1;
  for (let i = 0; i < n; i++) {
    const t = (i + 1) / (n + 1),
      p = l(at(t)),
      c = i % 7 === 3 ? '#ff9a76' : i % 7 === 5 ? '#c9e6d2' : '#ffdca0';
    B.cyl(0.05, 0.06, 0.13, '#22201e', p[0], p[1] - 0.08, p[2], [0, 0, 0], { seg: 8 });
    tag(t, 0);
    B.blob(0.092, c, p[0], p[1] - 0.225, p[2], [1, 1.28, 1], { rough: 0, vary: 0 });
    tag(t, i + 1);
    bulbs.push({ p: at(t).add(V(0, -0.23, 0)), t });
  }
  const g = B.finish().geo;
  g.setAttribute('wr', new THREE.BufferAttribute(new Float32Array(W), 3));
  const m = new THREE.Mesh(g, wireMat());
  m.position.copy(a);
  m.frustumCulled = weak;
  if (weak) {
    g.computeBoundingSphere();
    g.boundingSphere.radius += 3;
  }
  scene.add(m);
  return { m, u: m.material.uniforms, bulbs, n, k: 0, src: o.src, delay: o.delay || 0, h: [o.h0 || 0, o.h1 || 0] };
}

const DUST = () =>
  new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    uniforms: { t: { value: 0 }, fogC: U.fogC },
    vertexShader:
      'attribute vec4 at;uniform float t;varying vec2 q;varying float a,s;void main(){float u=clamp(t*1.25-at.w*.25,0.,1.),e=1.-pow(clamp(1.-u,1e-4,1.),3.);vec3 w=vec3(cos(at.x)*(at.y+e*4.6),.3+e*at.z*2.6,sin(at.x)*(at.y+e*4.6));vec4 v=viewMatrix*modelMatrix*vec4(w,1.);q=position.xy;s=at.x*7.;a=smoothstep(0.,.12,u)*(1.-smoothstep(.35,1.,u))*smoothstep(1.,5.,-v.z);v.xy+=position.xy*(1.2+e*3.2);gl_Position=projectionMatrix*v;}',
    fragmentShader:
      'uniform vec3 fogC;varying vec2 q;varying float a,s;float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}void main(){float f=n(q*1.7+s)*.6+n(q*4.-s)*.4,al=smoothstep(1.,.1,length(q)+(f-.5)*.9)*a*.34;if(al<.004)discard;gl_FragColor=vec4(fogC*.6+vec3(.075,.055,.042)*(.6+f),al);}'
  });
const PANE = () =>
  new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    uniforms: { k: { value: 0 }, sky: U.sky, surf: U.surf },
    vertexShader:
      'varying vec3 w,N;varying vec2 q;void main(){q=uv;vec4 p=modelMatrix*vec4(position,1.);w=p.xyz;N=normalize(mat3(modelMatrix)*normal);gl_Position=projectionMatrix*viewMatrix*p;}',
    fragmentShader:
      'uniform float k;uniform vec3 sky;uniform sampler2D surf;varying vec3 w,N;varying vec2 q;void main(){vec3 v=normalize(cameraPosition-w),n=dot(N,v)<0.?-N:N;vec4 g=texture2D(surf,q*.7),d=texture2D(surf,vec2(q.x*1.6,q.y*.3)+.4);float fr=pow(clamp(1.-dot(n,v),1e-4,1.),3.),dirt=smoothstep(.45,.75,g.b*.6+d.g*.5),e=min(min(q.x,1.-q.x),min(q.y,1.-q.y));float in1=smoothstep(0.,.3,e)*(.6+.4*g.g);vec3 c=vec3(.05,.004,.004)+vec3(2.1,.13,.07)*k*in1*(1.-dirt*.55)+vec3(1.,.5,.3)*k*k*.35*in1;vec3 r=reflect(-v,n);c+=sky*(fr*.8+.06)+sky*.5*smoothstep(.03,.0,abs(fract((q.x+q.y*.35)*1.1+r.x*.4)-.5)-.07)*.35;gl_FragColor=vec4(c,.55+.3*k);}'
  });

export async function makeFort({ scene, W, small, tick: load }) {
  await load(0.79, 'Digging out the robot');
  const geos = unpack(),
    P = await Promise.all([picture(RAW.pic.color, 1), picture(RAW.pic.normal), picture(RAW.pic.rough)]);
  const one = k => W.items.find(o => o.k === k),
    all = k => W.items.filter(o => o.k === k),
    to = (o, x, y, z) => {
      const c = Math.cos(o.a),
        s = Math.sin(o.a);
      return V(o.x + (x * c + z * s) * o.s, o.y + y * o.s, o.z + (z * c - x * s) * o.s);
    };
  // the head stands where it stopped. Until it wakes it hangs forward, a little deeper in the ground
  const head = new THREE.Mesh(geos[0], headMat(P, 1)),
    H = head.material.uniforms,
    up = V(HEAD.x, 0.42 - HEAD.sink, HEAD.z),
    turn = new THREE.Quaternion().setFromAxisAngle(V(0, 1, 0), HEAD.a),
    nod = new THREE.Quaternion(),
    X1 = V(1, 0, 0),
    Zf = V(0, 0, 1),
    roll = new THREE.Quaternion();
  const pose = k => {
    head.quaternion
      .copy(turn)
      .multiply(nod.setFromAxisAngle(X1, 0.075 * (1 - k)))
      .multiply(roll.setFromAxisAngle(Zf, 0.02 * (1 - k)));
    head.position.copy(up);
    head.position.y -= 0.62 * (1 - k);
    head.updateMatrixWorld();
  };
  head.scale.setScalar(HEAD.s);
  pose(1);
  H.hM.value.copy(head.matrixWorld);
  const rest = head.matrixWorld.clone(),
    hp = (x, y, z) => V(x, y, z).applyMatrix4(rest);
  scene.add(head);
  W.still.push(head);
  // what broke off on the way in
  const bits = [
    [1, 322.2, 120.6, [0.22, 1.1, 0.32], -0.7],
    [2, 335.4, 127.2, [-0.25, 0.7, 0.16], -0.35],
    [3, 328.6, 124.4, [-0.5, -0.5, 0.22], 0.25],
    [4, 342.6, 131.6, [-0.62, -0.5, 0.1], -0.12]
  ].map(([i, x, z, r, y]) => {
    const m = new THREE.Mesh(geos[i], headMat(P, 0));
    m.position.set(x, W.heightAt(x, z) + y, z);
    m.rotation.set(...r);
    m.scale.setScalar(HEAD.s);
    m.updateMatrixWorld();
    m.material.uniforms.hM.value.copy(m.matrixWorld);
    scene.add(m);
    W.still.push(m);
    return m;
  });
  // solid to the touch: posts along every surface
  const tops = [];
  {
    const cells = new Map(),
      A = V(),
      B = V(),
      C = V(),
      q = V(),
      nn = V(),
      e1 = V(),
      e2 = V();
    for (const m of [head, ...bits]) {
      const p = m.geometry.attributes.position,
        I = m.geometry.index.array,
        w = new Float32Array(p.count * 3);
      for (let i = 0; i < p.count; i++) {
        q.fromBufferAttribute(p, i).applyMatrix4(m.matrixWorld);
        q.toArray(w, i * 3);
      }
      for (let i = 0; i < I.length; i += 3) {
        A.fromArray(w, I[i] * 3);
        B.fromArray(w, I[i + 1] * 3);
        C.fromArray(w, I[i + 2] * 3);
        const L = Math.max(A.distanceTo(B), B.distanceTo(C), C.distanceTo(A)),
          s = Math.ceil(L / 0.7);
        for (let a = 0; a <= s; a++)
          for (let b = 0; a + b <= s; b++) {
            const u = a / s,
              v = b / s,
              k = 1 - u - v,
              y = A.y * u + B.y * v + C.y * k;
            if (y < -0.5) continue;
            const key = Math.round(A.x * u + B.x * v + C.x * k) * 1000 + Math.round(A.z * u + B.z * v + C.z * k),
              h = Math.floor(y);
            let set = cells.get(key);
            if (!set) cells.set(key, (set = new Set()));
            set.add(h);
          }
        if (m === head && L > 0.4) {
          nn.crossVectors(e1.subVectors(B, A), e2.subVectors(C, A));
          const ar = nn.length();
          if (nn.y / ar > 0.72 && ar > 0.12) tops.push({ p: A.clone().add(B).add(C).divideScalar(3), a: ar });
        }
      }
    }
    const col = [];
    for (const [key, set] of cells) {
      const z = ((key % 1000) + 1000) % 1000,
        x = Math.round((key - z) / 1000),
        hs = [...set].sort((a, b) => a - b);
      let a = hs[0],
        b = a;
      const put = () => col.push({ t: 0, x, z, r: 0.78, y0: a - 0.1, y1: b + 1.05, air: 1 });
      for (const h of hs.slice(1)) {
        if (h > b + 1) {
          put();
          a = h;
        }
        b = h;
      }
      put();
    }
    W.addCol(col);
    for (const m of [head, ...bits]) W.skin(m.geometry, m.matrixWorld);
  }
  // moss and clover on every ledge where rain sits
  {
    const R = (s => () => {
        s = (s * 16807) % 2147483647;
        return s / 2147483647;
      })(4242),
      put = (key, n, lo, hi, dip) => {
        const M = W.made[key];
        if (!M || !tops.length) return;
        const inv = rest.clone().invert(),
          I = new THREE.InstancedMesh(M.g.geo, W.lit, n),
          m = new THREE.Matrix4(),
          e = new THREE.Euler(),
          s = V();
        let i = 0;
        const got = [];
        for (let t = 0; t < n * 40 && i < n; t++) {
          const o = tops[Math.floor(R() * tops.length)];
          if ((o.p.y > 14 && R() < 0.8) || got.some(g => g.distanceTo(o.p) < (dip ? 0.8 : 0.45))) continue;
          got.push(o.p);
          const k = lo + R() * (hi - lo);
          m.compose(
            o.p.clone().setY(o.p.y - dip * k),
            new THREE.Quaternion().setFromEuler(e.set(0, R() * TAU, 0)),
            s.setScalar(k)
          ).premultiply(inv);
          I.setMatrixAt(i++, m);
        }
        I.count = i;
        I.frustumCulled = small;
        if (small) {
          I.computeBoundingSphere();
          I.boundingSphere.radius += 1;
        }
        head.add(I);
      };
    put('flora-moss', small ? 26 : 44, 0.28, 0.62, 0.12);
    put('flora-moss-dark', small ? 10 : 18, 0.25, 0.5, 0.12);
    put('flora-clover', small ? 14 : 30, 0.35, 0.7, 0);
  }
  // ---- one ordinary light bulb, hung deep in the right eye: brass cap, clear glass, and a coil you can watch warm up
  const bulb = new THREE.Group(),
    BC = { k: { value: 0 }, sky: U.sky, surf: U.surf, time: U.time };
  {
    const [bx, by, bz] = RAW.eyes.R;
    bulb.position.set(bx, by + 0.02, bz + 0.12);
    head.add(bulb);
    const prof = [
        [0, -0.5],
        [0.1, -0.492],
        [0.2, -0.462],
        [0.29, -0.405],
        [0.352, -0.325],
        [0.383, -0.23],
        [0.385, -0.13],
        [0.36, -0.03],
        [0.31, 0.065],
        [0.25, 0.15],
        [0.2, 0.235],
        [0.172, 0.32],
        [0.165, 0.4]
      ].map(q => new THREE.Vector2(...q)),
      glassG = new THREE.LatheGeometry(new THREE.SplineCurve(prof).getPoints(48), 48);
    const vs =
      'varying vec3 w,N,o;varying vec2 q;void main(){q=uv;o=position;vec4 p=modelMatrix*vec4(position,1.);w=p.xyz;N=normalize(mat3(modelMatrix)*normal);gl_Position=projectionMatrix*viewMatrix*p;}';
    // the coil: tungsten wire wound tight, strung between two leads over a glass stem
    class Coil extends THREE.Curve {
      getPoint(t, p = V()) {
        const a = t * TAU * 15,
          u = t * 2 - 1,
          y = -0.13 - 0.055 * (1 - u * u);
        return p.set(u * 0.2, y + Math.cos(a) * 0.027, Math.sin(a) * 0.027);
      }
    }
    const coilG = new THREE.TubeGeometry(new Coil(), small ? 260 : 460, 0.0085, 6),
      coil = new THREE.Mesh(
        coilG,
        new THREE.ShaderMaterial({
          uniforms: BC,
          vertexShader: vs,
          fragmentShader:
            'uniform float k,time;varying vec3 w,N,o;varying vec2 q;void main(){vec3 v=normalize(cameraPosition-w);float e=abs(q.x*2.-1.),h=k*(1.-.55*smoothstep(.72,1.,e));vec3 hot=mix(vec3(.9,.06,.004),mix(vec3(2.4,.72,.09),vec3(4.2,2.3,.85),smoothstep(.45,1.,h)),smoothstep(.02,.45,h));vec3 c=vec3(.05,.047,.045)*(.35+.9*max(dot(N,v),0.))+hot*smoothstep(0.,.16,h)*(.45+.75*h);gl_FragColor=vec4(c,1.);}'
        })
      );
    bulb.add(coil);
    const b = new Build(801);
    made(b, MT.METAL, () => {
      for (const x of [-1, 1])
        b.tube(
          [
            [x * 0.03, 0.3, 0],
            [x * 0.045, 0.1, 0],
            [x * 0.13, -0.02, 0],
            [x * 0.2, -0.13, 0]
          ],
          0.0075,
          0.0075,
          '#8d8a84',
          { per: 6 }
        );
      for (const [x, y] of [
        [-0.07, -0.172],
        [0.07, -0.172]
      ])
        b.beam([x * 0.3, 0.03, 0], [x, y, 0], 0.0045, '#8d8a84', { seg: 5 });
      const th = [];
      for (let i = 0; i <= 26; i++) {
        const t = i / 26;
        th.push(new THREE.Vector2(0.172 + 0.012 * Math.cos(t * TAU * 4), 0.39 + t * 0.24));
      }
      b.add(new THREE.LatheGeometry(th, 30), '#b08a45');
      b.cyl(0.1, 0.165, 0.06, '#8f7038', 0, 0.655, 0, [0, 0, 0], { seg: 26 });
    });
    // its holder: black bakelite on a cloth cord, tied to a bracket
    made(b, MT.PLAIN, () => {
      b.add(
        new THREE.LatheGeometry(
          [
            [0.2, 0.5],
            [0.215, 0.52],
            [0.215, 0.7],
            [0.19, 0.76],
            [0.12, 0.82],
            [0.07, 0.9],
            [0.045, 0.92]
          ].map(q => new THREE.Vector2(...q)),
          30
        ),
        '#1c1815'
      );
      b.add(new Ring(0.21, 0.014, 8, 30), '#2b2520', [0, 0.56, 0], [Math.PI / 2, 0, 0]);
      b.tube(
        [
          [0, 0.9, 0],
          [0.02, 1.1, -0.04],
          [-0.03, 1.34, -0.12],
          [0.03, 1.6, -0.2]
        ],
        0.03,
        0.03,
        '#6b4a2c',
        { per: 7 }
      );
    });
    bulb.add(new THREE.Mesh(b.finish().geo, W.lit));
    const clear = (geo, dirt) => {
      const m = new THREE.Mesh(
        geo,
        new THREE.ShaderMaterial({
          transparent: true,
          depthWrite: false,
          side: THREE.DoubleSide,
          uniforms: BC,
          vertexShader: vs,
          fragmentShader: `uniform float k;uniform vec3 sky;uniform sampler2D surf;varying vec3 w,N,o;varying vec2 q;void main(){vec3 v=normalize(cameraPosition-w),n=dot(N,v)<0.?-N:N;float f=pow(clamp(1.-dot(n,v),1e-4,1.),2.6);vec4 g=texture2D(surf,q*vec2(2.,1.3));float du=smoothstep(.5,.8,g.b*.7+g.g*.5)*${dirt};vec3 r=reflect(-v,n);float gl=smoothstep(.985,.997,dot(r,normalize(vec3(-.5,.65,.55))))+.45*smoothstep(.93,.96,dot(r,normalize(vec3(.75,.2,.62))))*smoothstep(.3,.6,g.g);vec3 warm=vec3(1.,.5,.15)*k;vec3 c=sky*(f*.75+gl*1.6)+warm*(f*.7+du*.35+.05)+vec3(.05,.045,.035)*du;gl_FragColor=vec4(c,clamp(f*.55+gl*.8+du*.22+.035,0.,.9));}`
        })
      );
      m.renderOrder = 3;
      bulb.add(m);
      return m;
    };
    clear(
      new THREE.LatheGeometry(
        [
          [0.13, 0.4],
          [0.075, 0.32],
          [0.05, 0.2],
          [0.045, 0.08],
          [0.028, 0.02],
          [0, 0.01]
        ].map(q => new THREE.Vector2(...q)),
        20
      ),
      '0.'
    );
    clear(glassG, '1.');
  }
  // two panes of red glass in the crest
  const panes = RAW.glass.map(q => {
    const g = new THREE.BufferGeometry(),
      N = 6,
      p = [],
      u = [],
      x = [],
      [a, b, c, d] = q.map(v => V(...v));
    for (let j = 0; j <= N; j++)
      for (let i = 0; i <= N; i++) {
        const s = i / N,
          t = j / N,
          l = a.clone().lerp(b, s),
          m = d.clone().lerp(c, s);
        p.push(...l.lerp(m, t).toArray());
        u.push(s, 1 - t);
      }
    for (let j = 0; j < N; j++)
      for (let i = 0; i < N; i++) {
        const o = j * (N + 1) + i;
        x.push(o, o + 1, o + N + 2, o, o + N + 2, o + N + 1);
      }
    g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute(u, 2));
    g.setIndex(x);
    g.computeVertexNormals();
    const m = new THREE.Mesh(g, PANE());
    m.renderOrder = 2;
    head.add(m);
    return m;
  });

  // ---- the watcher: a scavenged camera on the broken ear, with a dish that never stops turning once it is awake
  const cam = {
      k: 0,
      wake: 0,
      yaw: 0,
      pit: 0.75,
      vy: 0,
      vp: 0,
      seek: 0,
      lost: 0,
      led: 0,
      spin: 0,
      near: 0,
      flinch: 0,
      next: 0,
      ty: 0
    },
    part = (f, up, x = 0, y = 0, z = 0) => {
      const b = new Build(700 + up.children.length);
      f(b);
      const m = new THREE.Mesh(b.finish().geo, W.lit),
        g = new THREE.Group();
      g.position.set(x, y, z);
      g.add(m);
      up.add(g);
      return g;
    };
  {
    const spot = [5.7, 0, -1.1];
    let y = -9;
    const p = geos[0].attributes.position;
    for (let i = 0; i < p.count; i++)
      if (Math.hypot(p.getX(i) - spot[0], p.getZ(i) - spot[2]) < 0.3 && p.getY(i) < 10.6) y = Math.max(y, p.getY(i));
    const base = new THREE.Group();
    base.position.set(spot[0], y - 0.06, spot[2]);
    base.scale.setScalar(0.95);
    head.add(base);
    cam.base = base;
    part(b => {
      made(b, MT.METAL, () => {
        b.cyl(0.4, 0.46, 0.14, '#4c4844', 0, 0.05, 0, [0, 0, 0], { seg: 20 });
        for (let i = 0; i < 6; i++)
          b.cyl(
            0.045,
            0.045,
            0.07,
            '#8b8579',
            Math.sin((i / 6) * TAU) * 0.34,
            0.14,
            Math.cos((i / 6) * TAU) * 0.34,
            [0, 0, 0],
            { seg: 6 }
          );
        b.cyl(0.13, 0.17, 0.75, '#6d6860', 0, 0.46, 0, [0, 0, 0], { seg: 16 });
        b.add(new Ring(0.17, 0.035, 8, 20), '#3a3632', [0, 0.72, 0], [Math.PI / 2, 0, 0]);
        b.box(0.34, 0.42, 0.2, '#8f3a2b', -0.05, 0.36, -0.26);
        b.box(0.26, 0.05, 0.02, '#2a2724', -0.05, 0.44, -0.37);
      });
      made(b, MT.PLAIN, () => {
        b.tube(
          [
            [0.1, 0.2, -0.3],
            [0.38, 0.1, -0.36],
            [0.5, 0.3, -0.1],
            [0.2, 0.72, -0.05]
          ],
          0.028,
          0.028,
          '#c9a03a',
          { per: 5 }
        );
        b.tube(
          [
            [-0.1, 0.2, -0.3],
            [-0.5, 0.02, -0.4],
            [-0.75, -0.25, -0.1]
          ],
          0.032,
          0.032,
          '#1f1c1a',
          { per: 5 }
        );
        b.tube(
          [
            [0, 0.2, -0.34],
            [-0.3, 0.16, -0.55],
            [-0.6, -0.3, -0.4]
          ],
          0.024,
          0.024,
          '#8f3226',
          { per: 5 }
        );
      });
    }, base);
    cam.y = part(
      b => {
        made(b, MT.METAL, () => {
          b.cyl(0.21, 0.21, 0.12, '#57524c', 0, 0, 0, [0, 0, 0], { seg: 18 });
          for (const s of [-1, 1]) {
            b.box(0.06, 0.52, 0.2, '#7d7870', s * 0.33, 0.28, 0);
            b.cyl(0.09, 0.09, 0.07, '#3a3632', s * 0.37, 0.44, 0, [0, 0, Math.PI / 2], { seg: 14 });
          }
          b.box(0.7, 0.06, 0.2, '#7d7870', 0, 0.05, 0);
        });
      },
      base,
      0,
      0.86,
      0
    );
    cam.p = part(
      b => {
        made(b, MT.PAINT, () => {
          b.box(0.5, 0.42, 0.86, '#b9b2a2', 0, 0.02, -0.05);
          b.box(0.56, 0.035, 1.12, '#a43c2e', 0, 0.27, 0.06);
        });
        made(b, MT.METAL, () => {
          b.cyl(0.19, 0.19, 0.3, '#2b2826', 0, 0, 0.5, [Math.PI / 2, 0, 0], { seg: 24 });
          b.add(new Ring(0.19, 0.03, 8, 26), '#8b8579', [0, 0, 0.65]);
          b.cyl(0.13, 0.13, 0.18, '#3d3935', 0.0, -0.02, -0.55, [Math.PI / 2, 0, 0], { seg: 14 });
          for (const s of [-1, 1])
            for (let i = 0; i < 4; i++) b.box(0.012, 0.24, 0.03, '#2f2b28', s * 0.256, 0, -0.32 + i * 0.1);
        });
        made(b, MT.PLAIN, () => {
          b.tube(
            [
              [0, -0.02, -0.62],
              [0.05, -0.2, -0.8],
              [0.12, -0.42, -0.55],
              [0.05, -0.5, -0.1]
            ],
            0.03,
            0.03,
            '#1f1c1a',
            { per: 5 }
          );
        });
      },
      cam.y,
      0,
      0.44,
      0
    );
    cam.d = part(
      b => {
        made(b, MT.METAL, () => {
          b.beam([0, 0, 0], [0, 0.34, 0], 0.022, '#8b8579', { seg: 8 });
          b.add(
            new THREE.LatheGeometry(
              [
                [0, 0],
                [0.1, 0.012],
                [0.2, 0.05],
                [0.28, 0.12],
                [0.29, 0.12],
                [0.2, 0.035],
                [0.1, 0]
              ].map(q => new THREE.Vector2(...q)),
              26
            ),
            '#c2bcae',
            [0, 0.34, 0],
            [Math.PI / 2 - 0.25, 0, 0]
          );
          b.beam([0, 0.34, 0.02], [0, 0.39, 0.2], 0.012, '#4b4540', { seg: 6 });
          b.blob(0.03, '#8f3226', 0, 0.395, 0.21, [1, 1, 1], { rough: 0 });
        });
      },
      cam.p,
      0.12,
      0.28,
      -0.3
    );
    cam.eye = new THREE.Mesh(
      new THREE.CircleGeometry(0.155, 28),
      new THREE.ShaderMaterial({
        uniforms: { k: { value: 0 }, iris: { value: 0.5 }, sky: U.sky },
        vertexShader:
          'varying vec2 q;varying vec3 w,N;void main(){q=uv*2.-1.;vec4 p=modelMatrix*vec4(position,1.);w=p.xyz;N=normalize(mat3(modelMatrix)*normal);gl_Position=projectionMatrix*viewMatrix*p;}',
        fragmentShader:
          'uniform float k,iris;uniform vec3 sky;varying vec2 q;varying vec3 w,N;void main(){float r=length(q),a=atan(q.y,q.x);vec3 v=normalize(cameraPosition-w);float h=iris+.03*cos(a*7.);vec3 c=mix(vec3(.004),vec3(.05,.045,.05)*(.7+.3*cos(a*7.+r*9.)),smoothstep(h-.02,h+.02,r));c+=vec3(1.6,.08,.04)*k*(exp(-r*r*14.)+.45*smoothstep(.1,.0,abs(r-h)));c+=sky*(.05+.5*smoothstep(.2,.05,length(q-vec2(-.35,.4)))+.3*pow(clamp(1.-dot(N,v),1e-4,1.),2.));gl_FragColor=vec4(c,1.);}'
      })
    );
    cam.eye.position.set(0, 0, 0.655);
    cam.p.add(cam.eye);
    cam.lamp = new THREE.Mesh(
      new THREE.SphereGeometry(0.045, 12, 10),
      new THREE.MeshBasicMaterial({ color: '#200604' })
    );
    cam.lamp.position.set(0.17, 0.15, 0.39);
    cam.p.add(cam.lamp);
    cam.p.rotation.x = 0.75;
  }

  // ---- the five lights
  const poles = all('jf-pole'),
    tw = one('jf-tower'),
    mast = one('jf-mast'),
    fireY = Math.max(0, W.heightAt(FIRE[0], FIRE[1])),
    topOf = (o, s) => to(o, s * 1.05, POLE_H - 0.32, 0.2);
  const flood = to(tw, 2.25, 8.75, 2.75),
    aim = hp(0, 8, 2),
    spots = [
      ...poles.map(o => ({ p: to(o, 0, 1.75, 0.85), l: topOf(o, 0).add(V(0, 0.1, 0)) })),
      { p: V(FIRE[0], fireY + 0.9, FIRE[1]), l: V(FIRE[0], fireY + 0.8, FIRE[1]) },
      { p: flood.clone(), l: flood.clone().add(V(0, 0.2, 0)) }
    ].map((s, i) => ({ ...s, i, need: NEEDS[i], kind: NAMES[i], k: 0, t: 99 }));
  const T0 = RAW.tips.map(t => hp(...t)),
    S = (a, b, sag, src, o = {}) => wire(scene, a, b, sag, { src, ...o });
  const wires = [
    S(topOf(poles[0], 1), T0[0], 1.5, 0, { h1: 1 }),
    S(T0[0], T0[1], 1.7, 0, { h0: 1, h1: 1, delay: 1.5 }),
    S(topOf(poles[0], -1), topOf(poles[1], -1), 2.5, 1, { delay: 0.4 }),
    S(topOf(poles[1], 1), topOf(poles[2], -1), 2.9, 1),
    S(topOf(poles[2], 1), to(tw, -1.6, 8.3, 2.7), 1.7, 2),
    S(T0[1], T0[2], 1.2, 4, { h0: 1, h1: 1, delay: 3 }),
    S(T0[2], to(tw, -2.3, 12.6, 0), 0.9, 4, { h0: 1, delay: 3.6 }),
    S(to(mast, 0, 9.6, 0), to(tw, 0, 14.4, 0), 1.1, 4, { dark: 1 }),
    S(to(mast, 0, 7.4, 0), to(tw, -1, 13.2, 0), 0.7, 4, { dark: 1 })
  ];
  // the lamps on the poles, and the floodlight on the tower's deck
  const glow = [],
    globe = (p, r, c) => {
      const m = new THREE.Mesh(new THREE.SphereGeometry(r, 20, 14), new THREE.MeshBasicMaterial({ color: '#1a1512' }));
      m.position.copy(p);
      m.userData.c = c;
      scene.add(m);
      return m;
    };
  poles.forEach((o, i) => {
    const b = new Build(760 + i);
    made(b, MT.METAL, () => {
      b.add(
        new THREE.LatheGeometry(
          [
            [0.05, 0.2],
            [0.07, 0.13],
            [0.2, 0.08],
            [0.36, -0.06],
            [0.375, -0.06],
            [0.2, 0.06],
            [0.06, 0.1]
          ].map(q => new THREE.Vector2(...q)),
          26
        ),
        '#3f5a50'
      );
      b.cyl(0.075, 0.075, 0.14, '#2c2926', 0, -0.02, 0, [0, 0, 0], { seg: 12 });
      b.tube(
        [
          [0, 0.18, 0],
          [0, 0.42, -0.05],
          [0, 0.5, -0.3],
          [0, 0.42, -0.62]
        ],
        0.03,
        0.03,
        '#4b4540',
        { per: 5 }
      );
    });
    const m = new THREE.Mesh(b.finish().geo, W.lit),
      p = to(o, 0, POLE_H - 1.05, 0.85);
    m.position.copy(p);
    m.rotation.y = o.a;
    scene.add(m);
    spots[i].l.copy(p).setY(p.y - 0.25);
    glow.push([globe(p.clone().setY(p.y - 0.16), 0.125, [4.2, 2.3, 0.85])]);
  });
  glow.push([]);
  {
    const g = new THREE.Group();
    g.position.copy(flood);
    g.lookAt(aim);
    const b = new Build(790);
    made(b, MT.METAL, () => {
      b.add(
        new THREE.LatheGeometry(
          [
            [0, -0.55],
            [0.2, -0.53],
            [0.34, -0.38],
            [0.44, -0.05],
            [0.47, 0.22],
            [0.5, 0.22],
            [0.5, 0.16],
            [0.44, -0.1]
          ].map(q => new THREE.Vector2(...q)),
          34
        ),
        '#59645d',
        [0, 0, 0],
        [Math.PI / 2, 0, 0]
      );
      for (let i = -2; i <= 2; i++)
        b.beam(
          [i * 0.16, -Math.sqrt(0.25 - (i * 0.16) ** 2), 0.25],
          [i * 0.16, Math.sqrt(0.25 - (i * 0.16) ** 2), 0.25],
          0.012,
          '#77716a',
          { seg: 6 }
        );
      for (const s of [-1, 1]) b.box(0.06, 0.72, 0.14, '#4b4540', s * 0.54, -0.24, 0);
      b.box(1.14, 0.06, 0.2, '#4b4540', 0, -0.6, 0);
      b.cyl(0.09, 0.12, 0.5, '#57524c', 0, -0.85, 0, [0, 0, 0], { seg: 12 });
    });
    g.add(new THREE.Mesh(b.finish().geo, W.lit));
    const face = new THREE.Mesh(new THREE.CircleGeometry(0.45, 30), new THREE.MeshBasicMaterial({ color: '#16130f' }));
    face.position.z = 0.19;
    face.userData.c = [4.6, 3.3, 1.8];
    g.add(face);
    glow.push([face]);
    const L = flood.distanceTo(aim) * 0.8,
      c = new THREE.CylinderGeometry(4.2, 0.45, L, 36, 1, true);
    c.translate(0, L / 2, 0);
    c.rotateX(Math.PI / 2);
    const cm = new THREE.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        side: THREE.DoubleSide,
        blending: THREE.AdditiveBlending,
        uniforms: { k: { value: 0 } },
        vertexShader:
          'varying float y;varying vec3 w,N;void main(){y=uv.y;vec4 p=modelMatrix*vec4(position,1.);w=p.xyz;N=normalize(mat3(modelMatrix)*normal);gl_Position=projectionMatrix*viewMatrix*p;}',
        fragmentShader:
          'uniform float k;varying float y;varying vec3 w,N;void main(){float e=pow(abs(dot(normalize(cameraPosition-w),N))+1e-4,2.);gl_FragColor=vec4(vec3(1.,.74,.42)*k*e*pow(clamp(1.-y,1e-4,1.),2.2)*smoothstep(0.,.06,y)*.1,1.);}'
      }),
      cone = new THREE.Mesh(c, cm);
    cone.position.z = 0.2;
    cone.renderOrder = 4;
    g.add(cone);
    scene.add(g);
    glow.cone = cone;
  }
  // the camp fire in its ring of stones
  const fm = [
      flameMat([1.5, 0.16, 0.01], [3.1, 0.85, 0.07], [4.2, 2.5, 0.6], { wild: 0.85, spd: 1.25 }),
      flameMat([1.2, 0.1, 0.01], [2.6, 0.6, 0.05], [3.6, 1.8, 0.35], { wild: 1.05, spd: 1.55 })
    ],
    fg = new THREE.Group();
  fg.position.set(FIRE[0], fireY + 0.12, FIRE[1]);
  scene.add(fg);
  const tongues = [
    [0, 0.62, 1.75, 0, 0],
    [1, 0.46, 1.25, 0.24, -0.16],
    [1, 0.44, 1.35, -0.24, 0.1],
    [1, 0.4, 1.0, 0.02, 0.28],
    [0, 0.38, 1.1, -0.08, -0.26]
  ].map(([m, w, h, x, z]) => {
    const f = flame(fm[m], w, h, x, 0.02, z);
    fg.add(f);
    return { f, w, h };
  });
  // dust shaken loose when it stirs
  const dust = (() => {
    const N = small ? 16 : 34,
      g = new THREE.InstancedBufferGeometry();
    g.setAttribute(
      'position',
      new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0]), 3)
    );
    g.setIndex([0, 1, 2, 0, 2, 3]);
    g.setAttribute(
      'at',
      new THREE.InstancedBufferAttribute(
        new Float32Array(
          Array.from({ length: N }, (_, i) => [
            i * 2.4,
            6.5 + ((i * 0.618) % 1) * 4,
            0.3 + ((i * 0.37) % 1),
            (i * 0.73) % 1
          ]).flat()
        ),
        4
      )
    );
    g.instanceCount = N;
    const m = new THREE.Mesh(g, DUST());
    m.position.set(HEAD.x, 0.4, HEAD.z);
    m.frustumCulled = false;
    m.visible = false;
    m.renderOrder = 4;
    scene.add(m);
    return m;
  })();
  // the tyre swing
  const sw = one('jf-swing'),
    swing = new THREE.Group(),
    sv = { x: 0, z: 0, vx: 0, vz: 0 };
  {
    const b = new Build(77);
    hanging(b);
    const m = new THREE.Mesh(b.finish().geo, W.lit),
      h = new THREE.Group();
    swing.position.copy(to(sw, ...HANG));
    h.rotation.y = sw.a;
    h.add(m);
    swing.add(h);
    swing.scale.setScalar(sw.s);
    scene.add(swing);
  }
  // two silver balloons from whoever came to visit
  const balloons = ['GET WELL|SOON!', 'GET WELL|SOON, OK?'].map((t, i) => {
    const c = document.createElement('canvas'),
      x = c.getContext('2d');
    c.width = 512;
    c.height = 256;
    const q = x.createLinearGradient(0, 0, 0, 256);
    q.addColorStop(0, '#e9ebf0');
    q.addColorStop(0.45, '#b9bdc8');
    q.addColorStop(0.6, '#dcdee6');
    q.addColorStop(1, '#8d92a0');
    x.fillStyle = q;
    x.fillRect(0, 0, 512, 256);
    for (let s = 0; s < 40; s++) {
      const a = (s / 40) * TAU;
      x.strokeStyle = s % 2 ? 'rgba(255,255,255,.35)' : 'rgba(60,64,80,.28)';
      x.lineWidth = 3;
      for (const cx of [128, 384]) {
        x.beginPath();
        x.moveTo(cx + Math.cos(a) * 92, 128 + Math.sin(a) * 92);
        x.lineTo(cx + Math.cos(a) * 128, 128 + Math.sin(a) * 128);
        x.stroke();
      }
    }
    x.fillStyle = '#23242c';
    x.textAlign = 'center';
    x.font = '700 36px "Marker Felt","Comic Sans MS",cursive';
    for (const cx of [128, 384])
      t.split('|').forEach((l, j) => {
        x.save();
        x.translate(cx, 118 + j * 42);
        x.rotate(-0.06);
        x.fillText(l, 0, 0, 182);
        x.restore();
      });
    const tx = new THREE.CanvasTexture(c);
    const g = new THREE.BufferGeometry(),
      p = [],
      u = [],
      ix = [],
      lc = [],
      N = 64,
      M = 9;
    for (const s of [1, -1]) {
      const o = p.length / 3;
      for (let j = 0; j <= M; j++)
        for (let k = 0; k <= N; k++) {
          const r = j / M,
            a = (k / N) * TAU * s,
            rr = r * (1 + 0.035 * Math.cos((k / N) * TAU * 16) * r * r);
          p.push(
            Math.cos(a) * rr,
            Math.sin(a) * rr,
            s * 0.42 * Math.pow(1 - r * r, 0.6) * (1 + 0.05 * Math.cos((k / N) * TAU * 16) * r)
          );
          u.push(0.5 + Math.cos(a) * r * 0.49 * s, 0.5 + Math.sin(a) * r * 0.49);
          lc.push(0, 0, 0, 1);
        }
      for (let j = 0; j < M; j++)
        for (let k = 0; k < N; k++) {
          const e = o + j * (N + 1) + k;
          ix.push(e, e + N + 1, e + N + 2, e, e + N + 2, e + 1);
        }
    }
    g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute(u, 2));
    g.setAttribute('lc', new THREE.Float32BufferAttribute(lc, 4));
    g.setIndex(ix);
    g.computeVertexNormals();
    const m = new THREE.Mesh(g, litMat(false, { map: tx, skin: 'rough=.22;' })),
      a = to(mast, 0, 8.6, 0),
      line = new THREE.Line(
        new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(new Float32Array(27), 3)),
        new THREE.LineBasicMaterial({ color: '#4a4550' })
      );
    m.scale.setScalar(0.82 - i * 0.06);
    line.frustumCulled = false;
    scene.add(m, line);
    return { m, line, a, o: i * 2.1, l: 3.4 + i * 1.7, p: a.clone().add(V(1, 3 + i * 1.6, 0)), v: V() };
  });

  // ---- living
  const torn = RAW.torn.map(t => V(...t)),
    sparks = [],
    tmp = V(),
    t2 = V(),
    warm = new THREE.Color('#ffb35c'),
    amber = new THREE.Color(1, 0.5, 0.16),
    cool = new THREE.Color('#ffd9a0');
  let X = null,
    k = 0,
    target = 0,
    next = 2,
    burst = 0,
    seq = -1,
    breathe = 0,
    pop = 0,
    flick = 1,
    heat = 0.13,
    call = 0,
    code = 0;
  const own = () => {
      const G = X.G();
      if (!Array.isArray(G.fort) || G.fort.length !== 5) G.fort = [0, 0, 0, 0, 0];
      return G.fort;
    },
    lit = i => own()[i] >= NEEDS[i],
    count = () => own().filter((v, i) => v >= NEEDS[i]).length;
  const api = {
    spots,
    head,
    cam,
    lit,
    count,
    own,
    get k() {
      return k;
    },
    get seq() {
      return seq;
    },
    inside: p => p.x > 300 && outside(p.x, p.z) < 4,
    done: () => !!X && !!X.G().fortOn,
    card: hp(-1.2, 3.2, 7.2),
    wire(x) {
      X = x;
      if (X.G().fortOn) k = target = 1;
      spots.forEach(s => {
        s.k = lit(s.i) ? 1 : 0;
        s.t = lit(s.i) ? 99 : 0;
      });
    },
    reset() {
      k = target = 0;
      seq = -1;
      for (const s of spots) {
        s.k = 0;
        s.t = 0;
      }
      for (const w of wires) w.k = 0;
      cam.wake = cam.k = 0;
    },
    // is there anything to do here? the tower only answers when the other four are burning
    early: s => s.i === 4 && count() < 4,
    sputter() {
      pop = 1;
      X.snd.crackle(1);
      X.say(`The big light coughs and dies. It wants the other four burning first: ${4 - count()} to go.`, 5);
    },
    feed(s) {
      const f = own();
      f[s.i]++;
      X.snd.note((f[s.i] - 1) % 10, 0.08);
      if (f[s.i] < NEEDS[s.i]) {
        X.store();
        X.hud();
        return false;
      }
      s.t = 0;
      X.snd.chord([0, 2, 4, 7], 0.08);
      if (s.i === 4) {
        seq = 0;
        X.G().fortOn = 1;
        X.cine({ t: 0, d: 13.5, at: hp(-3.4, 5.4, 21), to: hp(-0.9, 7.4, 0) });
      } else {
        X.snd.crackle(0.5);
        const n = count();
        X.say(
          n === 4
            ? 'Four lights are burning. Something on top of the water tower just clicked.'
            : [
                'The old pole hums, and its bulbs come on one by one.',
                'Light runs along the wire, all the way across the clearing.',
                'The last pole wakes. Something metal ticks as it warms.',
                'The fire catches. The crew kept the seats warm.'
              ][s.i],
          6
        );
      }
      X.store();
      X.hud();
      return true;
    },
    light(put, x) {
      // seven lights, borrowed from the far side of camp while nobody is there to miss them
      if (x <= 0) return;
      const F = 1 + Math.sin(X.T() * 9) * 0.09 + Math.sin(X.T() * 17) * 0.06,
        [a, b, c, f, w] = spots;
      [
        [1, a],
        [5, b],
        [4, c]
      ].forEach(([i, s]) => put(i, s.l, 21, warm, x * (s.k * 2.1 + 0.02)));
      put(3, tmp.copy(f.l).setY(f.l.y + 0.3), 15, warm, x * f.k * 1.9 * F);
      put(7, tmp.copy(hp(-1.6, 9.5, 8.5)), 29, cool, x * w.k * 1.9);
      put(2, tmp.copy(hp(1.4, 4.2, 0.4)), 8, amber, x * 0.85 * flick);
      put(10, tmp.copy(hp(0.8, 10, 4.4)), 12, api.red, x * k * (0.7 + 0.3 * breathe));
    },
    red: new THREE.Color(1, 0.1, 0.06),
    tick(dt, T, go, dk) {
      const me = X.me,
        snd = X.snd,
        near = me.p.distanceTo(head.position),
        here = near < 75;
      head.visible = near < 170;
      if (near > 130 && seq < 0) return;
      const dim = 1 - dk;
      pop = Math.max(0, pop - dt * 1.4);
      breathe = 0.5 - 0.5 * Math.cos((T / 6) * TAU);
      for (const s of spots) {
        const on = lit(s.i);
        s.t += dt;
        s.k +=
          ((on ? 1 : s.i === 4 ? pop * (Math.sin(T * 43) > 0.1 ? 0.5 : 0) : 0) * dim - s.k) * damp(on ? 1.8 : 14, dt);
        const q = s.k * (on ? 1 - 0.5 * (s.t < 2.2 && Math.sin(T * 37) * Math.sin(T * 11) > 0.25 ? 1 : 0) : 1);
        for (const m of glow[s.i]) {
          const c = m.userData.c;
          m.material.color.setRGB(0.05 + c[0] * q, 0.04 + c[1] * q, 0.03 + c[2] * q);
        }
      }
      glow.cone.material.uniforms.k.value = spots[4].k;
      glow.cone.visible = spots[4].k > 0.01;
      // waking: first the coil in the eye warms, then the whole head heaves itself up
      if (seq >= 0) {
        const was = seq;
        seq += dt;
        const at = t => was < t && seq >= t;
        if (at(0.4)) snd.hum(1);
        if (at(1.5)) {
          snd.crackle(1);
          X.say('Far down in the metal, something turns over.', 4);
        }
        if (at(3.0)) {
          snd.rumble(1);
          dust.visible = true;
        }
        if (at(3.4)) {
          target = 1;
          X.jolt();
        }
        if (at(6.6)) snd.rumble(0.5);
        if (at(8.6)) {
          snd.chord([0, 2, 4, 5, 7, 9], 0.1, 0.2);
          X.say('The big head lifts its chin. It is awake.', 5);
        }
        if (seq > 14) {
          seq = -1;
          X.card();
        }
      }
      if (dust.visible) {
        const u = dust.material.uniforms.t;
        u.value += dt / 5.2;
        if (u.value > 1.1) {
          u.value = 0;
          dust.visible = false;
        }
      }
      if (k !== target) {
        const s = target ? sm(3.3, 8.4, seq < 0 ? 99 : seq) : 0;
        k = seq >= 0 ? io(s) : target;
      }
      const live = k > 0.02 ? k * (0.004 + 0.004 * Math.sin(T * 0.55)) : 0,
        shake = seq > 2.8 && seq < 8.4 ? Math.sin(seq * 47) * 0.012 * Math.sin(((seq - 2.8) / 5.6) * Math.PI) : 0;
      pose(k + live + shake);
      t2.copy(up).setY(-0.62 * (1 - k) + (live + shake) * 0.62);
      {
        // cold, the coil only smoulders. With power it climbs from red to amber, dips once or twice, and then holds, never quite steady
        const q = T + 37,
          on = seq >= 0 ? sm(1.2, 7.5, seq) : target,
          dip = seq > 1.6 && seq < 5 && Math.sin(seq * 9.3) * Math.sin(seq * 4.1) > 0.55 ? 0.35 : 1,
          sag = Math.sin(q * 0.47) * Math.sin(q * 0.83 + 2) > 0.8 ? 0.72 + 0.28 * Math.sin(q * 11) : 1,
          want =
            (0.13 + 0.02 * Math.sin(q * 1.7)) * (1 - on) +
            (0.7 + 0.035 * Math.sin(q * 7.1) + 0.025 * Math.sin(q * 13.7)) * on * dip * sag;
        call += ((near < 42 && seq < 0 ? 1 : 0) - call) * damp(1.2, dt);
        if (call < 0.05) code = 0;
        else code += dt;
        const key = MORSE[Math.floor(code / BEAT) % MORSE.length],
          tap = key ? (target ? 0.86 : 0.52) : 0.035,
          w2 = (want + (tap - want) * call) * (dim * 0.85 + 0.15);
        heat += (w2 - heat) * damp(call > 0.5 ? (w2 < heat ? 15 : 26) : w2 < heat ? 7 : 4.5, dt);
        BC.k.value = heat;
        H.eye2.value = heat;
        flick = heat / 0.7;
      }
      for (const p of panes) p.material.uniforms.k.value = k * (0.42 + 0.4 * breathe) * dim + pop * 0.05;
      for (const w of wires) {
        const on = lit(w.src) && spots[w.src].t > w.delay;
        w.k = on ? Math.min(w.n + 3, w.k + dt * 9) : Math.max(0, w.k - dt * 30);
        w.u.run.value = w.k * dim;
        w.u.lift.value.set(0, -0.62 * (1 - k), 0);
      }
      tongues.forEach((q, j) => {
        const e = spots[3].k,
          s = e * (1 + Math.sin(T * (5 + j) + j * 2) * 0.05);
        q.f.visible = e > 0.02;
        q.f.scale.set(q.w * (0.5 + 0.5 * s), Math.max(0.01, q.h * s), 1);
      });
      for (const m of fm) m.uniforms.k.value = Math.min(1, spots[3].k * 1.5);
      if (!here && seq < 0) {
        snd.hum(0);
        return;
      }
      snd.hum(k * cl(1 - near / 34) * dim);
      // torn cables spit when they feel like it, more often once there is power
      next -= dt;
      if (next <= 0) {
        burst = 3 + Math.floor(Math.random() * 4);
        next = (k > 0.5 ? 1.6 : 4) + Math.random() * (k > 0.5 ? 4 : 7);
        const o = tmp.copy(torn[Math.floor(Math.random() * 4)]).applyMatrix4(head.matrixWorld);
        snd.crackle(cl(1.15 - o.distanceTo(me.p) / 30) * 0.9);
        H.flash.value = 1;
        for (let i = 0; i < burst * (small ? 3 : 5); i++) {
          const a = Math.random() * TAU,
            u = Math.random(),
            sp = 1.5 + Math.random() * 4.2;
          sparks.push({
            p: o.clone(),
            v: V(Math.cos(a) * sp * 0.7 + 1, u * sp + 1, Math.sin(a) * sp * 0.7),
            t: 0,
            d: 0.35 + Math.random() * 0.85,
            b: 0
          });
        }
      }
      H.flash.value *= Math.exp(-9 * dt);
      for (let i = sparks.length - 1; i >= 0; i--) {
        const s = sparks[i];
        s.t += dt;
        if (s.t > s.d) {
          sparks.splice(i, 1);
          continue;
        }
        s.v.y -= 9.5 * dt;
        s.v.multiplyScalar(Math.exp(-0.7 * dt));
        s.p.addScaledVector(s.v, dt);
        const g = W.heightAt(s.p.x, s.p.z) + 0.05;
        if (s.p.y < g) {
          s.p.y = g;
          s.v.y *= -0.35;
          s.v.x *= 0.6;
          s.v.z *= 0.6;
        }
      }
      watch(dt, T, go);
      // the swing answers your wind
      {
        tmp.copy(swing.position);
        tmp.y -= 3.4 * sw.s;
        const e = Math.exp(-tmp.distanceToSquared(me.p) * 0.16) * (go ? 1 : 0);
        sv.vz += (-sv.z * 2.7 - sv.vz * 0.22 + me.v.x * e * 0.28) * dt;
        sv.vx += (-sv.x * 2.7 - sv.vx * 0.22 - me.v.z * e * 0.28) * dt;
        sv.z = cl(sv.z + sv.vz * dt, -0.9, 0.9);
        sv.x = cl(sv.x + sv.vx * dt, -0.9, 0.9);
        swing.rotation.set(
          sv.x + Math.sin(T * 0.71) * 0.035,
          Math.sin(T * 0.33) * 0.3,
          sv.z + Math.sin(T * 0.93) * 0.04
        );
      }
      for (const b of balloons) {
        tmp.set(
          b.a.x + Math.sin(T * 0.43 + b.o) * 1.1 + 1.5,
          b.a.y + b.l * 0.92 + Math.sin(T * 0.8 + b.o) * 0.16,
          b.a.z + Math.cos(T * 0.37 + b.o) * 0.9 + 0.6
        );
        const d = b.p.distanceTo(me.p);
        if (go && d < 2.6) b.v.addScaledVector(t2.copy(b.p).sub(me.p).normalize(), (2.6 - d) * 9 * dt);
        b.v.addScaledVector(tmp.sub(b.p), 2.2 * dt).multiplyScalar(Math.exp(-1.3 * dt));
        b.p.addScaledVector(b.v, dt);
        b.m.position.copy(b.p);
        b.m.rotation.set(
          b.v.z * 0.12,
          Math.sin(T * 0.29 + b.o) * 0.8 + HEAD.a,
          -b.v.x * 0.14 + Math.sin(T * 0.7 + b.o) * 0.07
        );
        const q = b.line.geometry.attributes.position;
        for (let i = 0; i < 9; i++) {
          const u = i / 8;
          q.setXYZ(
            i,
            b.a.x + (b.p.x - b.a.x) * u + Math.sin(u * 5 + T) * 0.06 * Math.sin(u * Math.PI),
            b.a.y + (b.p.y - 0.82 - b.a.y) * u - Math.sin(u * Math.PI) * 0.3,
            b.a.z + (b.p.z - b.a.z) * u
          );
        }
        q.needsUpdate = true;
      }
    },
    draw(dot, eye) {
      if (eye.distanceTo(head.position) > 95) return;
      const T = X.T();
      for (const s of sparks) {
        const a = 1 - s.t / s.d;
        dot(s.p, 0.1 + 0.12 * a, 1, 0.72, 0.4, 1.6 * a);
        for (let i = 1; i < 3; i++) dot(tmp.copy(s.p).addScaledVector(s.v, -0.012 * i), 0.08 * a, 1, 0.5, 0.2, a / i);
      }
      if (H.flash.value > 0.03)
        dot(tmp.copy(torn[0]).applyMatrix4(head.matrixWorld), 3.6, 0.75, 0.85, 1, H.flash.value * 0.7);
      tmp.set(...RAW.eyes.R);
      tmp.z += 0.3;
      dot(tmp.applyMatrix4(head.matrixWorld), 2.3, 1, 0.5, 0.14, heat * 0.24);
      for (const s of spots) {
        if (s.k > 0.02 && s.i !== 3) dot(s.l, s.i === 4 ? 4.4 : 3.2, 1, 0.68, 0.3, 0.42 * s.k);
        if (!lit(s.i))
          dot(
            s.p,
            2.3 + Math.sin(T * 1.6 + s.i) * 0.25,
            1,
            0.5,
            0.13,
            (s.i === 4 && count() < 4 ? 0.16 : 0.36) + 0.1 * Math.sin(T * 1.6 + s.i)
          );
      }
      if (!small || eye.distanceTo(head.position) < 45)
        for (const w of wires)
          if (w.k > 0.5)
            for (let i = 0; i < w.bulbs.length; i += small ? 2 : 1) {
              const b = w.bulbs[i],
                e = sm(0, 1.4, w.u.run.value - i - 1);
              if (e < 0.02) continue;
              const y = 4 * b.t * (1 - b.t),
                q = T * 0.8 + w.m.position.x + y * 0.4;
              tmp.copy(b.p);
              tmp.z += Math.sin(q) * 0.16 * y;
              tmp.x += Math.cos(q * 0.8) * 0.11 * y;
              tmp.y += w.u.lift.value.y * (w.h[0] * (1 - b.t) + w.h[1] * b.t);
              dot(tmp, 0.95, 1, 0.66, 0.28, 0.26 * e);
            }
      if (spots[3].k > 0.05)
        for (let i = 0; i < 14; i++) {
          const a = (T * 0.2 + i / 14) % 1;
          tmp.set(
            FIRE[0] + Math.sin(i * 7 + T * 0.9 + a * 3) * (0.12 + a * 0.55),
            fireY + 0.4 + a * 2.6,
            FIRE[1] + Math.cos(i * 5 + T * 0.7) * (0.12 + a * 0.45)
          );
          dot(tmp, 0.085, 1, 0.5, 0.15, (1 - a) * Math.min(1, a * 8) * spots[3].k);
        }
      if (cam.led > 0.02) dot(cam.lamp.getWorldPosition(tmp), 0.8, 1, 0.1, 0.06, 0.7 * cam.led);
    },
    blinked(p) {
      if (cam.eye.getWorldPosition(tmp).distanceTo(p) < 13 && cam.wake > 0.5) {
        cam.flinch = 1.6;
        X.snd.servo(0.8);
      }
    }
  };
  // asleep it hangs its head. Come close and it snaps awake, looks you over, and will not look away
  function watch(dt, T, go) {
    const me = X.me;
    cam.base.getWorldPosition(tmp);
    const d = tmp.distanceTo(me.p),
      see = go && d < 21;
    if (see && cam.wake < 0.01 && cam.next <= 0) {
      cam.wake = 0.011;
      cam.t = 0;
      X.snd.servo(cl(1.2 - d / 24));
      X.once('watch', 'Something on the helmet just turned to look at you.', 4);
    }
    cam.next -= dt;
    cam.t = (cam.t || 0) + dt;
    if (cam.wake > 0) cam.wake = Math.min(1, cam.wake + dt / 0.7);
    cam.flinch = Math.max(0, cam.flinch - dt);
    if (see) cam.lost = 0;
    else cam.lost += dt;
    if (cam.wake > 0 && cam.lost > 5.5) {
      cam.wake = 0;
      cam.next = 1.5;
      X.snd.servo(0.3);
    }
    let yaw = 0,
      pit = 0.75;
    if (cam.wake > 0) {
      t2.copy(cam.lost > 0 ? cam.last || me.p : me.p);
      if (see) (cam.last ||= V()).copy(me.p);
      cam.base.worldToLocal(t2);
      t2.y -= 1.3;
      yaw = Math.atan2(t2.x, t2.z);
      pit = -Math.atan2(t2.y, Math.hypot(t2.x, t2.z));
      if (cam.t < 1.1) {
        pit = -0.1;
        yaw = cam.yaw + Math.sin(cam.t * 9) * 0.22;
      } else if (cam.lost > 0.4) yaw += Math.sin((cam.lost - 0.4) * 1.9) * 0.75;
      if (cam.flinch > 0) {
        pit = -0.6;
        yaw += 0.5;
      }
      if (see && cam.t > 1.2) {
        cam.seek -= dt;
        if (Math.abs(Math.atan2(Math.sin(yaw - cam.ty), Math.cos(yaw - cam.ty))) > 0.5 && cam.seek < 0) {
          cam.seek = 1.4;
          cam.ty = yaw;
          X.snd.servo(cl(0.9 - d / 24) * 0.5);
        }
      }
    } else yaw = cam.yaw + 0;
    const e = Math.atan2(Math.sin(yaw - cam.yaw), Math.cos(yaw - cam.yaw)),
      sp = cam.wake > 0 ? 62 : 14;
    cam.vy += (e * sp - cam.vy * 11.5) * dt;
    cam.yaw += cl(cam.vy, -4.2, 4.2) * dt;
    cam.vp += ((cl(pit, -1.1, 0.95) - cam.pit) * sp - cam.vp * 11) * dt;
    cam.pit += cam.vp * dt;
    cam.y.rotation.y = cam.yaw;
    cam.p.rotation.x = cam.pit;
    const on = cam.wake > 0 ? (cam.t < 1 ? (Math.sin(cam.t * 34) > 0 ? 1 : 0.1) : 0.75 + 0.25 * Math.sin(T * 3)) : 0;
    cam.led += (on - cam.led) * damp(18, dt);
    cam.spin += ((cam.wake > 0 ? 3.4 : 0) - cam.spin) * damp(1.4, dt);
    cam.d.rotation.y += cam.spin * dt;
    cam.lamp.material.color.setRGB(0.1 + cam.led * 4, 0.02 + cam.led * 0.25, 0.015 + cam.led * 0.15);
    cam.eye.material.uniforms.k.value = cam.led;
    const ir = cam.eye.material.uniforms.iris;
    ir.value += ((cam.flinch > 0 ? 0.1 : cam.wake > 0 ? cl(0.2 + d * 0.02, 0.2, 0.55) : 0.62) - ir.value) * damp(6, dt);
  }
  return api;
}
