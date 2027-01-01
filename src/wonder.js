// Small things that notice you and mean nothing: seed clocks that blow away, mushrooms that puff, chimes that ring, hats that knock.
import * as THREE from 'three';
import { Build } from './models.js';
import { litMat } from './world.js';
import { MT, Tip } from './look.js';
import { CLOCKS, CAPS } from './flora.js';
import { crowd } from './pace.js';

const damp = (k, dt) => 1 - Math.exp(-k * dt),
  rnd = (a, b) => a + Math.random() * (b - a),
  ease = t => t * t * (3 - 2 * t);
const parasol = (b, o, d, l, r, H = 7, w = 1) => {
  // a stalk with a ring of fine hairs at its end
  const D = new THREE.Vector3(...d),
    U = Math.abs(D.y) > 0.9 ? new THREE.Vector3(1, 0, 0) : new THREE.Vector3(0, 1, 0),
    s = U.clone().cross(D).normalize(),
    t = D.clone().cross(s),
    at = (k, x, y) => [0, 1, 2].map(i => o[i] + d[i] * k + s.getComponent(i) * x + t.getComponent(i) * y);
  b.beam(o, at(l, 0, 0), 0.0035, '#cfc7a2', { r2: 0.0022, seg: 3 });
  for (let i = 0; i < H; i++) {
    const a = (i / H) * 6.283,
      c = Math.cos(a) * r,
      e = Math.sin(a) * r;
    b.beam(at(l, 0, 0), at(l + r * 0.55, c, e), 0.0032 * w, '#f4f1e4', { r2: 0.001 * w, seg: 3, glow: 0.35 });
  }
};
export function makeWonder({ scene, W, me, snd, dot, small }) {
  const at = (o, [x, y, z]) => {
      const c = Math.cos(o.a),
        s = Math.sin(o.a);
      return new THREE.Vector3(o.x + (x * c + z * s) * o.s, o.y + y * o.s, o.z + (z * c - x * s) * o.s);
    },
    list = k => W.by[k] || [],
    M = new THREE.Matrix4(),
    Q = new THREE.Quaternion(),
    S = new THREE.Vector3(),
    E = new THREE.Euler(),
    v = new THREE.Vector3();
  // ---- seed clocks: fly close and they scatter; new ones grow later
  const balls = list('flora-clock').flatMap(o => CLOCKS.map(c => ({ p: at(o, c), r: c[3] * o.s, k: 1, t: 0 }))),
    mesh = (n, f) => {
      const b = new Build(9);
      b.mt = MT.PLAIN;
      f(b);
      const m = new THREE.InstancedMesh(
        b.finish().geo,
        litMat(false, { gust: '0.', pose: 'vec3 pose(vec3 p){return p;}' }),
        n
      );
      m.frustumCulled = false;
      m.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
      m.userData.tiny = true;
      scene.add(m);
      return m;
    };
  const clock = (N, H, w) =>
      mesh(Math.max(1, balls.length), b => {
        b.blob(0.16, '#b5a878', 0, 0, 0, [1, 1, 1], { rough: 0 });
        for (let i = 0; i < N; i++) {
          const y = 1 - (2 * (i + 0.5)) / N,
            r = Math.sqrt(1 - y * y),
            a = i * 2.39996;
          parasol(
            b,
            [Math.cos(a) * r * 0.14, y * 0.14, Math.sin(a) * r * 0.14],
            [Math.cos(a) * r, y, Math.sin(a) * r],
            0.62,
            0.3,
            H,
            w
          );
        }
      }),
    B = clock(small ? 26 : 40),
    FAR = small ? clock(15, 4, 2.2) : clock(22, 5, 1.6),
    near = !small
      ? [
          crowd(B, balls.length, [], { reach: 1.2, to: 8 }),
          crowd(FAR, balls.length, [], { reach: 1.2, from: 8, tiny: 0.004 })
        ]
      : [
          crowd(B, balls.length, [], { reach: 1.2, plant: true, to: 7 }),
          crowd(FAR, balls.length, [], { reach: 1.2, plant: true, from: 7 })
        ];
  const seeds = [],
    SN = 110,
    F = mesh(SN, b => {
      parasol(b, [0, -0.1, 0], [0, 1, 0], 0.12, 0.075);
      b.blob(0.011, '#7a6440', 0, -0.105, 0, [1, 2, 1], { rough: 0 });
    });
  let dirty = true;
  const blow = (q, hard) => {
    q.k = 0;
    q.t = rnd(22, 34);
    dirty = true;
    snd.puff(0.8);
    const n = 15;
    for (let i = 0; i < n; i++) {
      if (seeds.length >= SN) seeds.shift();
      const a = Math.random() * 6.283,
        y = rnd(-0.6, 1),
        h = Math.sqrt(Math.max(0, 1 - y * y));
      seeds.push({
        p: q.p.clone().add(v.set(Math.cos(a) * h, y, Math.sin(a) * h).multiplyScalar(q.r * 0.8)),
        v: new THREE.Vector3(
          Math.cos(a) * h * rnd(0.5, 1.3),
          rnd(0.5, 1.3),
          Math.sin(a) * h * rnd(0.5, 1.3)
        ).addScaledVector(me.v, 0.1 + 0.12 * hard),
        t: 0,
        d: rnd(5, 8.5),
        o: Math.random() * 9
      });
    }
  };
  // ---- mushrooms, chimes, hats
  const caps = [
      ['flora-shroom', [0.74, 0.5, 1]],
      ['flora-shroom-teal', [0.42, 0.95, 0.85]]
    ].flatMap(([k, c]) => list(k).map(o => ({ o, c, p: at(o, [0, 0.35, 0]), w: 0 }))),
    dust = [];
  const bells = W.items
      .filter(o => /^(chime-post|paper-lanterns|bunting)$/.test(o.k))
      .map(o => ({
        p: at(o, [0, 2.4, 0]),
        r: o.k === 'chime-post' ? 2.6 : 3,
        w: 0,
        n: Math.floor(Math.random() * 10),
        soft: o.k === 'chime-post' ? 1 : 0.55
      })),
    hat = W.items.find(o => o.k === 'fort-helmets-enola'),
    hats = hat ? [-1.35, 0, 1.3].map(x => ({ p: at(hat, [x, 1.8, 0]), w: 0 })) : [];
  return {
    balls,
    seeds,
    caps,
    dust,
    bells,
    hats,
    blow,
    tick(dt, T, on) {
      const pace = Math.min(1, me.pace || 0);
      for (const q of balls) {
        const d = on ? q.p.distanceTo(me.p) : 99;
        if (q.k === 1 && d < 0.75 + pace * 0.55) blow(q, pace);
        else if (q.k < 1) {
          q.t -= dt;
          if (q.t < 0) {
            q.k = Math.min(1, q.k + dt / 5);
            dirty = true;
          }
        }
      }
      if (dirty) {
        dirty = false;
        balls.forEach((q, i) => {
          M.compose(
            q.p,
            Q.setFromAxisAngle(v.set(0, 1, 0), i * 1.7),
            S.setScalar(Math.max(0.0001, ease(q.k) * q.r * 1.06))
          );
          if (near) for (const c of near) M.toArray(c.at, i * 16);
          else B.setMatrixAt(i, M);
        });
        B.instanceMatrix.needsUpdate = true;
      }
      for (let i = seeds.length - 1; i >= 0; i--) {
        const q = seeds[i];
        q.t += dt;
        if (q.t > q.d) {
          seeds.splice(i, 1);
          continue;
        }
        const e = damp(1.1, dt);
        q.v.x += (Math.sin(T * 0.7 + q.o) * 0.45 + 0.25 - q.v.x) * e;
        q.v.z += (Math.cos(T * 0.6 + q.o * 1.7) * 0.4 - q.v.z) * e;
        q.v.y += (0.16 + Math.sin(T * 1.3 + q.o) * 0.22 - q.v.y) * e;
        v.copy(q.p).sub(me.p);
        const d = v.length();
        if (on && d < 1.6) q.v.addScaledVector(v, (dt * 5 * (1.6 - d)) / Math.max(d, 0.2));
        q.p.addScaledVector(q.v, dt);
      }
      F.count = seeds.length;
      F.visible = seeds.length > 0;
      seeds.forEach((q, i) =>
        F.setMatrixAt(
          i,
          M.compose(
            q.p,
            Q.setFromEuler(
              E.set(
                Math.sin(T * 1.1 + q.o) * 0.4 + q.v.z * 0.25,
                q.o + T * 0.4,
                Math.cos(T * 0.9 + q.o) * 0.4 - q.v.x * 0.25
              )
            ),
            S.setScalar(Math.max(0.0001, 1.15 * ease(Math.min(1, q.t * 5)) * ease(Math.min(1, (q.d - q.t) / 1.6))))
          )
        )
      );
      F.instanceMatrix.needsUpdate = true;
      for (const q of caps) {
        q.w -= dt;
        if (on && q.w < 0 && q.p.distanceTo(me.p) < 2.1) {
          q.w = 7;
          snd.puff(0.45);
          for (const c of CAPS)
            for (let i = 0; i < 5; i++) {
              if (dust.length > 150) break;
              const a = Math.random() * 6.283,
                p = at(q.o, c);
              dust.push({
                p,
                v: new THREE.Vector3(Math.cos(a) * rnd(0.15, 0.5), rnd(0.35, 0.95), Math.sin(a) * rnd(0.15, 0.5)),
                t: 0,
                d: rnd(1.8, 3.4),
                c: q.c,
                o: Math.random() * 9
              });
            }
        }
      }
      for (let i = dust.length - 1; i >= 0; i--) {
        const q = dust[i];
        q.t += dt;
        if (q.t > q.d) {
          dust.splice(i, 1);
          continue;
        }
        q.v.multiplyScalar(Math.exp(-1.2 * dt));
        q.p.addScaledVector(q.v, dt);
        q.p.x += Math.sin(T * 1.6 + q.o) * 0.12 * dt;
        q.p.y += 0.1 * dt;
      }
      for (const q of bells) {
        q.w -= dt;
        if (on && q.w < 0 && q.p.distanceTo(me.p) < q.r && pace > 0.08) {
          q.w = 0.16 + (1 - pace) * 0.3 + Math.random() * 0.14;
          q.n += Math.random() < 0.6 ? 1 : 3;
          snd.ring(q.n, (0.45 + pace * 0.55) * q.soft);
        }
      }
      for (const q of hats) {
        q.w -= dt;
        if (on && q.w < 0 && pace > 0.25 && q.p.distanceTo(me.p) < 1.35) {
          q.w = 1.1;
          snd.clonk(0.5 + pace * 0.5);
        }
      }
    },
    draw() {
      for (const q of dust) {
        const k = Math.min(1, q.t * 6) * ease(1 - q.t / q.d);
        dot(q.p, 0.055 + 0.03 * Math.sin(q.o), ...q.c, 0.6 * k);
      }
    }
  };
}
