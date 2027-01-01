// The overgrowth: agaves, spear leaves, moss, dark trailers and flowers too big to be true, growing on whatever stands still.
import * as THREE from 'three';
import { TAU, V, rr, pick, made, fuzz, mark, flower5 } from './kit.js';
import { TILE, MT } from './look.js';
import { limb } from './plants.js';

// a rosette of thick, channelled leaves
const agave = (n, len, c, tip) => b => {
  for (let i = 0; i < n; i++) {
    const t = i / n,
      a = i * 2.39996 + b.R() * 0.15,
      l = len * (1 - t * 0.42) * rr(b, 0.88, 1.12),
      rise = 0.18 + t * 1.25 + b.R() * 0.12,
      w = l * (0.2 + 0.05 * (1 - t)),
      C = Math.cos(a),
      S = Math.sin(a),
      rows = [];
    for (let k = 0; k <= 6; k++) {
      const q = k / 6,
        r = l * q * Math.cos(rise) + 0.05,
        y = l * q * Math.sin(rise) + l * 0.16 * Math.sin(q * 2.6) - l * 0.1 * q * q * (1 - t),
        h = w * 0.5,
        lift = h * 0.5 * (1 - q * 0.5);
      rows.push([
        [C * r - S * h, y + lift, S * r + C * h],
        [C * r, y, S * r],
        [C * r + S * h, y + lift, S * r - C * h]
      ]);
    }
    b.card(TILE.blade, rows, i % 5 === 4 ? tip : c, null, { sway: 0.03, vary: 0.14, pure: 1 });
  }
  made(b, MT.STONE, () => b.blob(len * 0.16, '#5c5546', 0, 0, 0, [1.6, 0.5, 1.6], { rough: 0.4 }));
};
const spears = (n, h, cols) => b => {
  for (let i = 0; i < n; i++) {
    const a = i * 2.39996 + b.R() * 0.4,
      l = h * rr(b, 0.72, 1.1),
      lean = rr(b, 0.12, 0.62),
      C = Math.cos(a),
      S = Math.sin(a),
      w = l * 0.15,
      tw = (b.R() - 0.5) * 0.8,
      rows = [];
    for (let k = 0; k <= 5; k++) {
      const q = k / 5,
        r = 0.06 + l * lean * q * q,
        y = l * q * (1 - lean * 0.35 * q),
        s = Math.sin(a + tw),
        c = Math.cos(a + tw);
      rows.push([
        [C * r - s * w, y + w * 0.3, S * r + c * w],
        [C * r, y, S * r],
        [C * r + s * w, y + w * 0.3, S * r - c * w]
      ]);
    }
    b.card(TILE.blade, rows, pick(b, cols), null, { sway: 0.3, vary: 0.12, pure: 1 });
  }
};
const mossy = (r, cols, n) => b => {
  for (let i = 0; i < 4; i++) {
    const a = i * 2.4,
      k = i ? r * 0.62 : 0,
      q = r * (i ? rr(b, 0.45, 0.62) : 0.8),
      x = Math.cos(a) * k,
      z = Math.sin(a) * k;
    made(b, MT.MOSS, () => b.blob(q * 0.9, cols[0], x, q * 0.25, z, [1, 0.75, 1], { rough: 0.25, d: 2 }));
    fuzz(b, x, q * 0.25, z, q * 0.92, q * 0.72, q * 0.92, Math.round((n * q) / r), 0.14 + q * 0.24, cols);
  }
};
// dark vines spilling over an edge, towards +x
const trailer = (len, cols) => b => {
  for (let i = 0; i < 30; i++) {
    const z = (b.R() - 0.5) * 1.7,
      k = 1 - Math.abs(z) * 0.5,
      l = len * k * rr(b, 0.55, 1.05),
      x = rr(b, 0, 0.5),
      w = rr(b, 0.4, 0.7);
    b.strip(
      TILE.trail,
      [
        [x - 0.5, 0.14 + b.R() * 0.1, z],
        [x - 0.1, 0.3 + b.R() * 0.1, z],
        [x + 0.16, 0.1, z + (b.R() - 0.5) * 0.1],
        [x + 0.22, -l * 0.5, z],
        [x + 0.16, -l, z + (b.R() - 0.5) * 0.2]
      ],
      [(b.R() - 0.5) * 0.9, 0, 1],
      w,
      pick(b, cols),
      [0.8, 0.5, z * 0.4],
      { sway: 0.1, vary: 0.25, v0: 1, v1: 0, pure: 1 }
    );
  }
  for (let i = 0; i < 16; i++) {
    const a = b.R() * TAU,
      r = b.R() * 0.55;
    b.strip(
      TILE.ivy,
      [
        [Math.cos(a) * r * 0.5 - 0.25, 0.02, Math.sin(a) * r],
        [Math.cos(a) * r * 0.9 - 0.25, 0.4, Math.sin(a) * r * 1.5]
      ],
      [-Math.sin(a), 0, Math.cos(a)],
      0.4,
      pick(b, cols),
      [Math.cos(a), 1, Math.sin(a)],
      { sway: 0.15, vary: 0.25, pure: 1 }
    );
  }
};
const wire = (h, cols) => b => {
  for (let i = 0; i < 9; i++) {
    const a = i * 1.13,
      l = h * rr(b, 0.7, 1.1),
      lean = rr(b, 0.1, 0.55) * l,
      C = Math.cos(i * 2.4),
      S = Math.sin(i * 2.4);
    b.strip(
      TILE.twig,
      [
        [0, -0.05, 0],
        [C * lean * 0.4, l * 0.5, S * lean * 0.4],
        [C * lean, l, S * lean]
      ],
      [Math.cos(a), 0, Math.sin(a)],
      l * 1.05,
      pick(b, cols),
      [C * 0.6, 1, S * 0.6],
      { sway: 0.3, vary: 0.25, pure: 1 }
    );
  }
};
const alternate = b => {
  const T = '#6d7148',
    P = [
      [0, -0.1, 0],
      [0.08, 1, 0],
      [0.02, 2, 0.05],
      [0.12, 3, 0.02]
    ];
  limb(b, P, 0.05, 0.02, T, 6);
  limb(
    b,
    [
      [0.05, 1.9, 0.03],
      [0.4, 2.5, 0.2],
      [0.62, 3.2, 0.3]
    ],
    0.03,
    0.012,
    T,
    5
  );
  const lf = (p, a, l, c) => {
    const d = [Math.cos(a), 0.35, Math.sin(a)];
    b.strip(
      TILE.leaf,
      [
        p,
        [p[0] + d[0] * l * 0.5, p[1] + 0.22 * l, p[2] + d[2] * l * 0.5],
        [p[0] + d[0] * l, p[1] + 0.12 * l, p[2] + d[2] * l]
      ],
      [-d[2], 0.2, d[0]],
      l * 0.4,
      c,
      [d[0] * 0.3, 1, d[2] * 0.3],
      { sway: 0.5, vary: 0.14, pure: 1, cup: 0.14 }
    );
  };
  for (let i = 0; i < 17; i++) {
    const t = 0.2 + (i / 17) * 0.8,
      k = t * 3,
      j = Math.min(2, Math.floor(k)),
      p = P[j].map((v, q) => v + (P[j + 1][q] - v) * (k - j));
    lf(
      p,
      i * Math.PI + 0.3 + b.R() * 0.5,
      rr(b, 0.55, 0.8) * (1.15 - t * 0.4),
      i === 9 ? '#b9803a' : pick(b, ['#7f8453', '#8f9160', '#6f7a4e'])
    );
  }
  for (let i = 0; i < 6; i++) {
    const t = i / 5;
    lf([0.4 + 0.22 * t, 2.5 + 0.7 * t, 0.2 + 0.1 * t], i * 2.6, 0.5, pick(b, ['#7f8453', '#8f9160']));
  }
};

// a flower as big as you are. It is closed until you come near; see BLOOM
export const HEAD = [0.34, 1.5, 0],
  FACE = new THREE.Vector3(0.62, 0.72, 0.12).normalize();
const bloom = (col, col2, sz) => b => {
  limb(b, [[0, -0.1, 0], [0.1, 0.6, 0.04], [0.16, 1.15, 0.02], HEAD], 0.045, 0.03, '#6d7a4a', 6);
  for (let i = 0; i < 4; i++) {
    const a = i * 1.9 + 0.6;
    b.strip(
      TILE.leaf,
      [
        [0.06, 0.18 + i * 0.16, 0],
        [Math.cos(a) * 0.4, 0.45 + i * 0.16, Math.sin(a) * 0.4],
        [Math.cos(a) * 0.85, 0.32 + i * 0.14, Math.sin(a) * 0.85]
      ],
      [-Math.sin(a), 0, Math.cos(a)],
      0.36,
      '#5f7a45',
      [Math.cos(a) * 0.3, 1, Math.sin(a) * 0.3],
      { sway: 0.2 }
    );
  }
  const u = V(0, 0, 1).cross(FACE).normalize(),
    v = FACE.clone().cross(u),
    P = (t, k, h, w) => {
      const c = Math.cos(t),
        s = Math.sin(t);
      return [0, 1, 2].map(
        i =>
          HEAD[i] +
          (u.getComponent(i) * c + v.getComponent(i) * s) * k +
          (v.getComponent(i) * c - u.getComponent(i) * s) * w +
          FACE.getComponent(i) * h
      );
    };
  for (let i = 0; i < 5; i++) {
    const t = (i / 5) * TAU + b.R() * 0.1,
      w = sz * 0.52,
      L = (i % 2) * 0.02,
      rows = [];
    for (let k = 0; k <= 5; k++) {
      const q = k / 5,
        r = sz * (0.04 + 1.0 * q),
        h = sz * (0.34 * Math.sin(q * 2.1) - 0.1 * q * q) + L,
        W = w * (0.34 + 1.0 * Math.sin(Math.min(1, q * 1.15) * 1.65));
      rows.push(
        [-1, -0.5, 0, 0.5, 1].map(e =>
          P(t, r, h + sz * (0.13 * e * e * (1 - q * 0.7) + 0.025 * Math.sin(e * 5 + i + k)), e * W * 0.82)
        )
      );
    }
    b.card(TILE.petal, rows, i % 2 ? col : col2, null, { sway: 0, vary: 0.05, pure: 1 });
  }
  made(b, MT.PLAIN, () => {
    b.blob(sz * 0.1, '#a9a04a', ...P(0, 0, sz * 0.06, 0), [1, 1, 1], { d: 1, rough: 0.1, glow: 0.2 });
    for (let i = 0; i < 11; i++) {
      const a = i * 2.4,
        k = sz * (0.05 + 0.012 * i),
        e = P(a, k * 1.6, sz * 0.34, 0);
      b.beam(P(a, k * 0.5, sz * 0.05, 0), e, 0.008, '#e8d98a', { r2: 0.006 });
      b.blob(sz * 0.026, '#f0dc86', ...e, [1, 1, 1], { d: 0, glow: 0.6 });
    }
  });
};
// petals fold round the flower's own axis; opening follows your light, with a soft ease
export const BLOOM = {
  gust: '.6',
  pose: `vec3 pose(vec3 p){if(lc.w<${(9.5 + TILE.petal).toFixed(1)}||lc.w>${(10.5 + TILE.petal).toFixed(1)})return p;
#ifdef USE_INSTANCING
vec3 at=(modelMatrix*instanceMatrix*vec4(${HEAD.map(v => v.toFixed(3)).join()},1.)).xyz;
#else
vec3 at=vec3(0.);
#endif
float k=smoothstep(9.,2.6,distance(at,wisp));k=mix(.16+.05*sin(time*.7+at.x),1.,k*k*(3.-2.*k));vec3 h=vec3(${HEAD.map(v => v.toFixed(3)).join()}),x=vec3(${FACE.toArray()
    .map(v => v.toFixed(4))
    .join()}),o=p-h;float a=dot(o,x);vec3 r=o-x*a;float l=length(r);if(l<.001)return p;float t=(1.-k)*1.22*smoothstep(0.,.35,l),c=cos(t),s=sin(t);return h+(r/l)*(l*c-a*s*.4)*mix(.82,1.,k)+x*(a*c+l*s);}`,
  dec: 'attribute vec4 lc;uniform vec3 wisp;'
};

// ---- the rest of what notices you. ctr = the middle and size of each flower, axs = the way it points
const WHO = `attribute vec4 ctr;attribute vec3 axs;uniform vec3 wisp;float near4(vec3 c,float a,float b){
#ifdef USE_INSTANCING
c=(modelMatrix*instanceMatrix*vec4(c,1.)).xyz;
#endif
float k=smoothstep(a,b,distance(c,wisp));return k*k*(3.-2.*k);}`;
// petals close towards their own axis, and open as you come
export const OPEN = {
  dec: WHO,
  pose: `vec3 pose(vec3 p){if(ctr.w<=0.)return p;float k=mix(.2+.05*sin(time*.8+ctr.x*3.+ctr.z*5.),1.,near4(ctr.xyz,7.5,2.));vec3 o=p-ctr.xyz;float a=dot(o,axs);vec3 r=o-axs*a;float l=length(r);if(l<.0005)return p;float t=(1.-k)*1.2*smoothstep(0.,.55*ctr.w,l),c=cos(t),s=sin(t);return ctr.xyz+(r/l)*(l*c-max(a,0.)*s*.5)*mix(.72,1.,k)+axs*(a*c+l*s);}`
};
// mushroom caps: shut like a bell, then they swell and lift
export const SHROOM = {
  gust: '.3',
  dec: WHO,
  pose: `vec3 pose(vec3 p){if(ctr.w<=0.)return p;float k=near4(ctr.xyz,6.5,1.8);vec3 o=p-ctr.xyz;float b=.03*sin(time*2.2+ctr.x*9.)*k;o.xz*=mix(.58,1.14,k)+b;o.y*=mix(1.5,.82,k)-b;return ctr.xyz+o+vec3(0.,.04*k,0.);}`
};
// fiddleheads: each frond is drawn straight, then rolled up from its tip. axs = the way it leans, ctr.w = its length
export const FIDDLE = {
  gust: '.4',
  dec: WHO,
  pose: `vec3 pose(vec3 p){if(ctr.w<=0.)return p;float L=ctr.w,k=near4(ctr.xyz,8.,2.2);vec2 A=axs.xz,W=vec2(-A.y,A.x),d=p.xz-ctr.xz;float s=p.y,u=dot(d,A),v=dot(d,W)*mix(.34,1.,k),s0=L*mix(.4,1.04,k),e=max(0.,s-s0),R=.15*L,r=R*max(.12,1.-1.25*e/L),f=e/(.105*L)*(1.+.02*sin(time*1.3+ctr.x*4.)),q=min(s,s0)/L;
vec2 o=vec2(R-r*cos(f),min(s,s0)+r*sin(f))+vec2(cos(f),-sin(f))*u;if(e<=0.)o=vec2(u,s);o.x+=L*q*q*mix(.12,.62,k);o.y-=L*q*q*q*.2*k;return vec3(ctr.x+A.x*o.x+W.x*v,o.y,ctr.z+A.y*o.x+W.y*v);}`
};
// hats on posts nod out of your way
export const NOD = {
  dec: 'attribute vec4 ctr;',
  world:
    'if(ctr.w>0.){vec3 c=(m*vec4(ctr.xyz,1.)).xyz,o=w.xyz-c;vec2 d=c.xz-puff.xz;float f=exp(-(dot(d,d)+(c.y-puff.y)*(c.y-puff.y))*.22)*puff.w,a=f*(.2+.1*sin(time*8.+ctr.x*3.));vec2 n=d/(length(d)+.3);o.y-=dot(n,o.xz)*a;o.xz+=n*a*(o.y+.35);w.xyz=c+o;}'
};
// hands every corner the flower it belongs to
export const tellMarks = (geo, marks, flip) => {
  const n = geo.attributes.position.count,
    C = new Float32Array(n * 4),
    A = new Float32Array(n * 3);
  for (const [s, e, [x, y, z, w], [a, b, c]] of marks)
    for (let i = s; i < e; i++) {
      C.set(flip ? [z, y, x, w] : [x, y, z, w], i * 4);
      A.set(flip ? [c, b, a] : [a, b, c], i * 3);
    }
  geo.setAttribute('ctr', new THREE.BufferAttribute(C, 4));
  geo.setAttribute('axs', new THREE.BufferAttribute(A, 3));
};
// a carpet of small moonflowers: they open one after another, so a wave of them follows you
const stars = b => {
  for (let i = 0; i < 11; i++) {
    const a = i * 2.39996,
      r = 0.16 + Math.sqrt(i / 11) * 1.0,
      x = Math.cos(a) * r,
      z = Math.sin(a) * r,
      h = rr(b, 0.14, 0.42),
      t = [x + rr(b, -0.06, 0.06), h, z + rr(b, -0.06, 0.06)];
    limb(b, [[x, -0.08, z], [x, h * 0.5, z], t], 0.014, 0.009, '#66784c', 5);
    flower5(
      b,
      ...t,
      rr(b, 0.15, 0.24),
      pick(b, ['#a49be0', '#8f7dd6', '#c2b8ea']),
      [rr(b, -0.3, 0.3), 1, rr(b, -0.3, 0.3)],
      { sway: 0.1, glow: 0.035, heart: '#ffe9a8' }
    );
    for (let k = 0; k < 2; k++) {
      const q = a + 1 + k * 2.6,
        l = rr(b, 0.16, 0.26);
      b.strip(
        TILE.leaf,
        [
          [x, 0.01, z],
          [x + Math.cos(q) * l * 0.5, 0.1, z + Math.sin(q) * l * 0.5],
          [x + Math.cos(q) * l, 0.05, z + Math.sin(q) * l]
        ],
        [-Math.sin(q), 0, Math.cos(q)],
        l * 0.8,
        '#58733f',
        [0, 1, 0],
        { sway: 0.1 }
      );
    }
  }
};
// caps on thin stalks, dark until your light touches them
export const CAPS = [
  [0, 0.52, 0, 0.2],
  [0.24, 0.34, 0.1, 0.15],
  [-0.2, 0.4, 0.16, 0.16],
  [-0.06, 0.24, -0.25, 0.13],
  [0.2, 0.2, -0.2, 0.1],
  [-0.32, 0.18, -0.1, 0.1]
];
const shrooms = (c, c2) => b => {
  for (const [x, h, z, r] of CAPS) {
    const lx = x * 0.72,
      lz = z * 0.72;
    made(b, MT.PLAIN, () => {
      limb(
        b,
        [
          [lx, -0.08, lz],
          [lx + (x - lx) * 0.3, h * 0.5, lz + (z - lz) * 0.3],
          [x, h, z]
        ],
        r * 0.2,
        r * 0.13,
        '#cfc4d8',
        8
      );
      mark(b, [x, h, z, r], [0, 1, 0], () => {
        const P = [
          [0, 0.62],
          [0.25, 0.59],
          [0.5, 0.5],
          [0.72, 0.35],
          [0.9, 0.15],
          [1, -0.06],
          [0.97, -0.12],
          [0.86, -0.06],
          [0.6, 0.1],
          [0.3, 0.17],
          [0.1, 0.18]
        ].map(p => new THREE.Vector2(p[0] * r, p[1] * r));
        b.add(new THREE.LatheGeometry(P, 26), c, [x, h, z], [0, 0, 0], [1, 1, 1], 0, 0.75, 0.04);
        for (let i = 0; i < 9; i++) {
          const a = i * 2.4,
            q = 0.25 + 0.55 * (i / 9),
            y = 0.62 * Math.sqrt(1 - q * q * 0.86);
          b.blob(
            r * (0.1 - i * 0.005),
            c2,
            x + Math.cos(a) * q * r,
            h + y * r * 0.97,
            z + Math.sin(a) * q * r,
            [1, 0.5, 1],
            { rough: 0, glow: 1 }
          );
        }
      });
    });
  }
};
const fiddles = b => {
  for (let i = 0; i < 6; i++) {
    const a = i * 1.05 + rr(b, -0.2, 0.2),
      A = [Math.cos(a), 0, Math.sin(a)],
      W = [-A[2], 0, A[0]],
      L = rr(b, 1.0, 1.55),
      x = A[0] * 0.1,
      z = A[2] * 0.1;
    mark(b, [x, 0, z, L], A, () => {
      limb(
        b,
        Array.from({ length: 12 }, (_, k) => [x, -0.05 + ((L + 0.05) * k) / 11, z]),
        0.026,
        0.007,
        '#7d7a45',
        6
      );
      for (let k = 0; k < 15; k++) {
        const t = 0.2 + (k / 15) * 0.79,
          y = t * L,
          l = L * 0.3 * Math.sin(Math.min(1, (t - 0.1) * 1.7) * Math.PI * 0.5) * Math.pow(1.06 - t, 0.7);
        for (const s of [-1, 1])
          b.strip(
            TILE.leaf,
            [
              [x, y, z],
              [x + W[0] * s * l * 0.5 + A[0] * 0.02, y + l * 0.16, z + W[2] * s * l * 0.5 + A[2] * 0.02],
              [x + W[0] * s * l, y + l * 0.2, z + W[2] * s * l]
            ],
            [0, 1, 0],
            L * 0.062,
            k % 3 ? '#7f9a4a' : '#93ab58',
            A,
            { sway: 0, vary: 0.1 }
          );
      }
    });
  }
};
// seed clocks; the balls themselves live in wonder.js, because they can be blown away
export const CLOCKS = [
  [0, 0.92, 0, 0.17],
  [0.34, 0.68, 0.16, 0.145],
  [-0.26, 0.76, 0.24, 0.15],
  [-0.1, 0.54, -0.32, 0.125]
];
const clocks = b => {
  for (const [x, h, z] of CLOCKS)
    limb(
      b,
      [
        [x * 0.3, -0.08, z * 0.3],
        [x * 0.7, h * 0.5, z * 0.7],
        [x, h, z]
      ],
      0.017,
      0.011,
      '#8a8f58',
      6
    );
  for (let i = 0; i < 9; i++) {
    const a = i * 0.7,
      l = rr(b, 0.35, 0.55),
      C = Math.cos(a),
      S = Math.sin(a);
    b.strip(
      TILE.blade,
      [
        [0, 0.01, 0],
        [C * l * 0.5, 0.16, S * l * 0.5],
        [C * l, 0.05, S * l]
      ],
      [-S, 0, C],
      0.11,
      i % 3 ? '#64803f' : '#7a8f47',
      [0, 1, 0],
      { sway: 0.1 }
    );
  }
};

export const FLORA = {
  'flora-star': stars,
  'flora-shroom': shrooms('#9a6fe0', '#e7d4ff'),
  'flora-shroom-teal': shrooms('#4fb3a6', '#d2fff2'),
  'flora-fiddle': fiddles,
  'flora-clock': clocks,
  'flora-agave-teal': agave(30, 1.35, '#6f9c92', '#8aa895'),
  'flora-agave-olive': agave(24, 1.2, '#8f8d5c', '#a5905f'),
  'flora-spear': spears(8, 2.3, ['#5f8a55', '#4f7c56', '#7f9a58']),
  'flora-moss': mossy(0.55, ['#6d7422', '#959a2c', '#7f8628'], 46),
  'flora-moss-dark': mossy(0.42, ['#4a5a28', '#64762f', '#566a2b'], 36),
  'flora-trail': trailer(1.7, ['#3d2b37', '#4b3342', '#33262f', '#574049']),
  'flora-trail-green': trailer(1.5, ['#5c7040', '#6f8248', '#4a5d39']),
  'flora-wire': wire(1.7, ['#4a3944', '#3a2d36', '#5b4650']),
  'flora-stem': alternate,
  'flora-bloom': bloom('#e2a49c', '#d8948f', 0.62),
  'flora-bloom-pale': bloom('#e6cdbb', '#dfbda9', 0.52),
  'flora-grass': b => {
    for (let i = 0; i < 5; i++) {
      const a = i * 1.26 + b.R(),
        c = Math.cos(a),
        s = Math.sin(a),
        l = rr(b, 0.42, 0.75),
        x = (b.R() - 0.5) * 0.5,
        z = (b.R() - 0.5) * 0.5;
      b.strip(
        TILE.grass,
        [
          [x, -0.05, z],
          [x + c * 0.12, l, z + s * 0.12]
        ],
        [-s, 0, c],
        l * 1.15,
        pick(b, ['#71803f', '#5f6f3c', '#8a8a4c']),
        [c * 0.2, 1, s * 0.2],
        { sway: 0.5, vary: 0.2 }
      );
    }
  },
  'flora-clover': b => {
    fuzz(b, 0, 0, 0, 0.5, 0.1, 0.5, 12, 0.3, ['#66752f', '#7b8536', '#56682f'], { low: 0.9 });
  }
};
