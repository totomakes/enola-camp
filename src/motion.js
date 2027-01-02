// Real human movement (Mesh2Motion, CC0) for whoever has the kids' skeleton: what is in motion.json is how every joint is turned against its rest.
// Standing, walking, running and sprinting are mixed by how many of its own leg lengths a body covers in a second, always on the same foot.
import * as THREE from 'three';
import DATA from './motion.json';
import { makeStride } from './stride.js';
const N = 17,
  clips = {},
  cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)),
  sm = t => ((t = cl(t)), t * t * (3 - 2 * t)),
  X = new THREE.Vector3(1, 0, 0),
  rx = new THREE.Quaternion();
export function clip(name) {
  if (clips[name]) return clips[name];
  const c = DATA.clips[name],
    s = atob(c.q),
    a = new Uint8Array(s.length);
  for (let i = 0; i < a.length; i++) a[i] = s.charCodeAt(i);
  const I = new Int16Array(a.buffer),
    q = new Float32Array((I.length / 3) * 4);
  for (let i = 0, j = 0; i < I.length; i += 3, j += 4) {
    const x = I[i] / 32767,
      y = I[i + 1] / 32767,
      z = I[i + 2] / 32767;
    q[j] = x;
    q[j + 1] = y;
    q[j + 2] = z;
    q[j + 3] = Math.sqrt(Math.max(0, 1 - x * x - y * y - z * z));
  }
  // where every joint is on average: a big swing is brought back towards it
  const mid = Array.from({ length: N }, (_, i) => {
    const m = new THREE.Vector4(),
      t = new THREE.Vector4();
    for (let f = 0; f < c.n; f++) {
      t.fromArray(q, (f * N + i) * 4);
      if (t.dot(m) < 0) t.negate();
      m.add(t);
    }
    m.normalize();
    return new THREE.Quaternion(m.x, m.y, m.z, m.w);
  });
  return (clips[name] = { d: c.d, n: c.n, loop: c.loop, q, p: c.p, mid });
}
// u: where in the clip, 0 to 1
const qa = new THREE.Quaternion(),
  qb = new THREE.Quaternion();
function read(c, u, Q, P) {
  const f = cl(u) * (c.n - 1),
    i = Math.min(c.n - 2, Math.floor(f)),
    t = f - i;
  for (let b = 0; b < N; b++) {
    qa.fromArray(c.q, (i * N + b) * 4);
    qb.fromArray(c.q, ((i + 1) * N + b) * 4);
    Q[b].slerpQuaternions(qa, qb, t);
  }
  for (let a = 0; a < 3; a++) P[a] = c.p[i * 3 + a] * (1 - t) + c.p[i * 3 + 3 + a] * t;
}
// the same moment of a stride in every clip: 0 is the left foot coming down, a half the right one
const moment = (c, ph) => {
  const l = c.loop.L[0],
    r = l + ((c.loop.R[0] - l + 1) % 1);
  const u = ph < 0.5 ? l + (r - l) * ph * 2 : r + (l + 1 - r) * (ph - 0.5) * 2;
  return u % 1;
};
const GAITS = [
  // clip, how much of the swing of the arms is kept
  ['walk-happy', 0.9],
  ['run-female', 0.9],
  ['sprint', 0.74]
];
export function makeMotion(R) {
  const V = () => new THREE.Vector3(),
    D = Array.from({ length: N }, () => new THREE.Quaternion()),
    Q = Array.from({ length: N }, () => new THREE.Quaternion()),
    to = Array.from({ length: N }, (_, i) => {
      // its own rest against the one the movements were made for. The trunk, the head and the soles are level in both
      const q = new THREE.Quaternion();
      if (i > 4 && i !== 13 && i !== 16 && R.bind[i])
        q.setFromUnitVectors(R.bind[i], V().fromArray(DATA.rest[i]).normalize());
      return q;
    }),
    P = [0, 0, 0],
    p = V(),
    t = V(),
    sole = R.sole || { heel: -0.3, ball: 0.3 },
    own = makeStride(R, { tip: sole.ball + 0.4, ...sole }),
    OTHER = [0, 1, 2, 3, 4, 8, 9, 10, 5, 6, 7, 14, 15, 16, 11, 12, 13],
    Q2 = Array.from({ length: N }, () => new THREE.Quaternion()),
    LEG = [
      [11, 12, 13],
      [14, 15, 16]
    ],
    feet = LEG.map(([, , f]) => {
      // seen from the ankle: the end of the heel and the ball of the foot, both on the floor
      const y = R.ground - R.J[f].y;
      return {
        a: V(),
        knee: V(),
        hip: V(),
        heel: V(),
        ball: V(),
        h0: new THREE.Vector3(0, y, sole.heel - R.J[f].z),
        b0: new THREE.Vector3(0, y, sole.ball - R.J[f].z),
        q: D[f],
        pitch: 0,
        toe: 0,
        on: 1,
        u: 0
      };
    }),
    M = { D, p, feet, ph: 0, v: 0, go: 0, k: 1, steps: 0, duty: 0.5, wide: 0.1 };
  const add = (c, u, w, sum, keep) => {
    read(c, u, Q, P);
    const e = sum ? w / (sum + w) : 1;
    for (let b = 0; b < N; b++) {
      if (keep < 1 && b > 4 && b < 11) Q[b].slerp(c.mid[b], 1 - keep);
      if (e === 1) D[b].copy(Q[b]);
      else D[b].slerp(Q[b], e);
    }
    t.fromArray(P);
    e === 1 ? p.copy(t) : p.lerp(t, e);
    return sum + w;
  };
  // trunk and arms at one moment of a stride. People have a better side: what the left one does and, half a stride later,
  // what the right one does are put in the middle, so nobody limps
  const upper = (ph, w) => {
    let sum = 0;
    const one = u => {
      sum = 0;
      GAITS.forEach(([n, keep], i) => {
        if (w[i] > 0.001) {
          const c = clip(n);
          sum = add(c, moment(c, u % 1), w[i], sum, keep);
        }
      });
    };
    one(ph + 0.5);
    for (let b = 0; b < N; b++) Q2[OTHER[b]].set(D[b].x, -D[b].y, -D[b].z, D[b].w);
    one(ph);
    for (let b = 0; b < N; b++) D[b].slerp(Q2[b], 0.5);
  };
  // v: over the ground, in leg lengths a second. go: 0 standing, 1 on the way
  // short: more and shorter steps, for the way down
  M.tick = (dt, T, v, go, short = 1) => {
    M.v += (v - M.v) * (1 - Math.exp(-14 * dt));
    M.go += ((go ? 1 : 0) - M.go) * (1 - Math.exp(-(go ? 14 : 10) * dt));
    const s = M.v,
      a = sm((s - 2.9) / 2.1),
      b = sm((s - 6) / 4.5),
      w = [1 - a, a * (1 - b), a * b];
    const g = own.at(Math.max(0.3, s), short);
    M.steps = g.steps;
    if (go) M.ph = (M.ph + dt * M.steps) % 1;
    const duty = (M.duty = g.D);
    upper(M.ph, w);
    // the hips go over the foot that carries, as high as the legs make them
    p.set(
      Math.cos(2 * Math.PI * (M.ph - duty / 2)) * own.side(g),
      (R.ground + own.lift(g, M.ph) - R.J[11].y) / R.reach,
      own.ahead(g)
    );
    const high = p.y;
    if (M.go < 0.999) {
      const c = clip('idle-subtle');
      let u = (T / c.d) % 2;
      if (u > 1) u = 2 - u; // there and back again
      add(c, u, (1 - M.go) / Math.max(0.001, M.go), 1, 1);
      // (the hips hang less to one side than people's do: on short legs that is a bent knee)
      D[0].slerp(rx.identity(), 0.9 * (1 - M.go));
      // standing: knees soft, no more
      p.y = -0.006 + (high + 0.006) * M.go;
    }
    for (let b = 5; b < 11; b++) D[b].multiply(to[b]);
    // leaning does not take the hips off the legs they were put on
    t.copy(R.J[11]).sub(R.J[0]);
    t.x = 0;
    p.sub(t.clone().applyQuaternion(D[0]).sub(t).setX(0).divideScalar(R.reach));
    for (const n of [0, 1]) {
      const o = feet[n],
        i = n ? -1 : 1,
        [h, , f] = LEG[n],
        x = (M.ph + (n ? 0.5 : 0)) % 1,
        [y, z, a] = own.path(g, x);
      o.was = o.on;
      o.on = x < duty ? 1 : 0;
      o.u = o.on ? x / duty : (x - duty) / (1 - duty);
      o.pitch = a;
      // where it comes down, next to the hip, and how long until then
      o.land = own.path(g, 0)[1];
      o.left = o.on ? 0 : (1 - x) / g.steps;
      D[f].setFromAxisAngle(X, a);
      o.hip.copy(R.J[h]).addScaledVector(p, R.reach);
      o.knee.set(i * 0.1, 0, 1);
      o.a.set(i * own.wide(g), R.ground + y, o.hip.z + z);
      o.heel.copy(o.h0).applyQuaternion(D[f]).add(o.a);
      o.ball.copy(o.b0).applyQuaternion(D[f]).add(o.a);
      // the toes stay flat while the heel comes up
      const want = o.on ? cl(a, 0, 0.85) : 0;
      o.toe += (want - o.toe) * (1 - Math.exp(-(o.on ? 40 : 12) * dt));
    }
    return M;
  };
  M.start = lead => {
    // off with the foot that is free: the other one is half way through its time on the ground
    M.ph = lead ? 0.12 : 0.62;
  };
  return M;
}
// ---- what joints can do. Nothing stops dead: the last part of the way gets harder and harder
const RAD = Math.PI / 180,
  ease = (a, lo, hi, s = 14) => {
    // a stays as it is in the middle, and bends off over the last s degrees
    a /= RAD;
    if (a > hi - s) a = hi - s * Math.exp(-(a - hi + s) / s);
    if (a < lo + s) a = lo + s * Math.exp(-(lo + s - a) / s);
    return a * RAD;
  },
  u1 = new THREE.Vector3(),
  u2 = new THREE.Vector3(),
  ax = new THREE.Vector3(),
  q1 = new THREE.Quaternion(),
  q2 = new THREE.Quaternion();
// the elbow never locks straight and never folds flat; the upper arm stays out of the back, the head and the chest; the wrist follows
export function armLimits(R, a, side, k = 1) {
  const { D, bind } = R,
    f = a + 1,
    h = a + 2;
  q2.copy(D[2]).invert();
  u1.copy(bind[a]).applyQuaternion(D[a]).applyQuaternion(q2); // in the chest's own space
  const out = Math.atan2(u1.x * side, Math.hypot(u1.y, u1.z)),
    sw = Math.atan2(u1.z, -u1.y); // 0 hanging, + to the front
  // (R.wide: what he wears round his waist keeps his arms out)
  const o2 = ease(out, R.wide ?? -28, 88),
    s2 = ease(sw, -52, 158);
  if (Math.abs(o2 - out) + Math.abs(s2 - sw) > 1e-4 && Math.cos(out) > 0.15) {
    u2.set(Math.sin(o2) * side, -Math.cos(s2) * Math.cos(o2), Math.sin(s2) * Math.cos(o2));
    q1.setFromUnitVectors(u1, u2.normalize());
    q1.premultiply(D[2]).multiply(q2);
    if (k < 1) q1.slerp(q2.identity(), 1 - k);
    for (const i of [a, f, h]) D[i].premultiply(q1);
  }
  const bend = (i, j, lo, hi, s, front) => {
    u1.copy(bind[i]).applyQuaternion(D[i]);
    u2.copy(bind[j]).applyQuaternion(D[j]);
    const t = u1.angleTo(u2),
      w = ease(t, lo, hi, s);
    if (Math.abs(w - t) < 1e-4) return;
    ax.crossVectors(u1, u2);
    if (ax.lengthSq() < 1e-3 && front) ax.copy(X).negate().applyQuaternion(D[2]).addScaledVector(u1, -ax.dot(u1));
    if (ax.lengthSq() < 1e-8) return;
    q1.setFromAxisAngle(ax.normalize(), (w - t) * k);
    D[j].premultiply(q1);
    if (j === f) D[h].premultiply(q1);
  };
  bend(a, f, 14, 140, 8, true);
  bend(f, h, -60, 62, 16, false);
}
// an elbow or a knee folds so far (in degrees) and no further, and an elbow is never quite straight. a: the shoulder or the hip
export function foldLimit(R, a, most, least = -90) {
  const { D, bind } = R;
  u1.copy(bind[a]).applyQuaternion(D[a]);
  u2.copy(bind[a + 1]).applyQuaternion(D[a + 1]);
  const t = u1.angleTo(u2);
  if (t < (most - 8) * RAD && t > (least + 8) * RAD) return false;
  ax.crossVectors(u1, u2);
  // (straight: an elbow bends to the front)
  if (ax.lengthSq() < 1e-3 && least > 0) ax.copy(X).negate().applyQuaternion(D[2]).addScaledVector(u1, -ax.dot(u1));
  if (ax.lengthSq() < 1e-8) return false;
  q1.setFromAxisAngle(ax.normalize(), ease(t, least, most, 8) - t);
  D[a + 1].premultiply(q1);
  D[a + 2].premultiply(q1);
  R.place(a + 1);
  R.place(a + 2);
  return true;
}
// the head turns as far as a neck lets it
export function neckLimit(R) {
  const { D } = R;
  q1.copy(D[2]).invert().multiply(D[4]);
  const t = 2 * Math.acos(cl(Math.abs(q1.w))),
    w = Math.min(t, ease(t, -60, 72, 18));
  if (t - w < 1e-3) return;
  D[4].copy(D[2]).multiply(q2.identity().slerp(q1, w / t));
  D[3].copy(D[2]).slerp(D[4], 0.5);
}
// the foot bends at the ankle as far as an ankle does
export function ankleLimit(R, k, f) {
  const { D, bind } = R;
  u1.copy(bind[k]).applyQuaternion(D[k]);
  u2.copy(bind[f]).applyQuaternion(D[f]);
  const t = u1.angleTo(u2),
    w = ease(t, 34, 98, 9);
  if (Math.abs(w - t) < 1e-4) return;
  ax.crossVectors(u1, u2);
  if (ax.lengthSq() < 1e-6) return;
  D[f].premultiply(q1.setFromAxisAngle(ax.normalize(), w - t));
}
// a shoe that bends where the toes start. ball: where that is; toeB: how far, left and right
export const SHOE = `uniform vec2 toeB;uniform vec2 toeP;uniform float booted;mat3 wq;vec3 warp(vec3 p){wq=mat3(1.);int b=int(bi.x+.5);if(booted>0.&&b>10&&b<17){vec2 o=vec2(sign(p.x)*.34,-.085);p.xz=o+(p.xz-o)*(mix(vec2(booted>.8?.58:.7,booted>.8&&p.z>o.y?.42:.62),vec2(1.),smoothstep(booted+.17,booted+.33,p.y))+.05*smoothstep(booted+.2,booted+.31,p.y)*smoothstep(booted+.56,booted+.33,p.y));}if(b!=13&&b!=16)return p;float a=(b==13?toeB.x:toeB.y)*smoothstep(toeP.y-.16,toeP.y+.14,p.z);if(a<.002)return p;
float c=cos(a),s=sin(a);vec2 q=p.yz-toeP;wq=mat3(1.,0.,0.,0.,c,-s,0.,s,c);return vec3(p.x,toeP.x+c*q.x+s*q.y,toeP.y-s*q.x+c*q.y);}`;
