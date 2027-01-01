// The kids you can be. One skeleton for all of them, moved by hand-written, eased motion: they walk and run near the ground, and hang from the light when it lifts them.
import * as THREE from 'three';
import { grab, bakedMat, BONES } from './pack3d.js';
import { WARP, fistUni } from './slingshot.js';
import { U } from './world.js';
import { makeActs, makePuffs, CH } from './acts.js';
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z),
  Qt = () => new THREE.Quaternion(),
  damp = (k, dt) => 1 - Math.exp(-k * dt),
  cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)),
  sm = t => {
    t = cl(t);
    return t * t * (3 - 2 * t);
  },
  mix = (a, b, t) => a + (b - a) * t,
  TAU = Math.PI * 2;
const GR = 23,
  JUMP = 1.6,
  VJ = Math.sqrt(2 * GR * JUMP),
  STEP = 0.7;
export const WHO = [
    ['wisp', 'The wisp'],
    ['cat', 'Masked kid'],
    ['fox', 'Fox kid'],
    ['gas', 'Gas mask kid']
  ],
  TALL = { cat: 1.75, fox: 1.72, gas: 1.68 };
const IDQ = Qt(),
  t1k = V(),
  UP = [-1, 0, 1, 2, 3, 2, 5, 6, 2, 8, 9, 0, 11, 12, 0, 14, 15, 2],
  X = V(1, 0, 0),
  Y = V(0, 1, 0),
  Z = V(0, 0, 1);
export function makeRig(P) {
  const J = P.joints.map(a => V(...a)),
    E = {};
  for (const k in P.ends) E[k] = V(...P.ends[k]);
  const bones = Array.from({ length: BONES }, () => new THREE.Matrix4()),
    D = Array.from({ length: BONES }, Qt),
    at = Array.from({ length: BONES }, () => V()),
    one = V(1, 1, 1),
    t1 = V(),
    t2 = V(),
    t3 = V(),
    q1 = Qt(),
    m1 = new THREE.Matrix4();
  const dir = (a, b) => b.clone().sub(a).normalize(),
    bind = {
      5: dir(J[5], J[6]),
      6: dir(J[6], J[7]),
      7: dir(J[7], E.tipL),
      8: dir(J[8], J[9]),
      9: dir(J[9], J[10]),
      10: dir(J[10], E.tipR),
      11: dir(J[11], J[12]),
      12: dir(J[12], J[13]),
      14: dir(J[14], J[15]),
      15: dir(J[15], J[16])
    };
  // feet turn as a whole: which way the toes point when standing level
  for (const [i, e] of [
    [13, 'toeL'],
    [16, 'toeR']
  ]) {
    const d = E[e].clone().sub(J[i]);
    bind[i] = d.normalize();
  }
  const flat = V(0, bind[16].y, Math.sqrt(1 - Math.min(0.8, bind[16].y ** 2))).normalize();
  const ankle = Math.min(J[13].y, J[16].y) - P.lo[1],
    ground = P.lo[1],
    leg = {
      L: [J[11].distanceTo(J[12]), J[12].distanceTo(J[13])],
      R: [J[14].distanceTo(J[15]), J[15].distanceTo(J[16])]
    },
    reach = Math.min(leg.L[0] + leg.L[1], leg.R[0] + leg.R[1]);
  const place = i => {
      const p = UP[i];
      if (p < 0) return;
      at[i].copy(J[i]).sub(J[p]).applyQuaternion(D[p]).add(at[p]);
    },
    aim = (i, d, base) => {
      t3.copy(d);
      if (base) t3.applyQuaternion(base);
      D[i].setFromUnitVectors(bind[i], t3.normalize());
    };
  const bake = () => {
    for (let i = 0; i < BONES; i++) {
      t1.copy(J[i]).applyQuaternion(D[i]);
      bones[i].compose(t2.copy(at[i]).sub(t1), D[i], one);
    }
  };
  // two bones from hip to ankle, knee to the front
  const ik = (a, k, f, [l1, l2], goal, pole) => {
    place(a);
    t1.copy(goal).sub(at[a]);
    const L = cl(t1.length(), Math.abs(l1 - l2) + 0.02, (l1 + l2) * 0.999);
    t1.normalize();
    const c = cl((l1 * l1 + L * L - l2 * l2) / (2 * l1 * L), -1, 1),
      s = Math.sqrt(1 - c * c);
    t2.copy(pole).addScaledVector(t1, -pole.dot(t1)).normalize();
    const th = t1.clone().multiplyScalar(c).addScaledVector(t2, s),
      knee = at[a].clone().addScaledVector(th, l1),
      sh = at[a].clone().addScaledVector(t1, L).sub(knee).normalize();
    aim(a, th);
    place(k);
    aim(k, sh);
    place(f);
  };
  // shoulder to wrist: goal and elbow side in the rig's space. k: how much of it
  const arms = {
      5: [J[5].distanceTo(J[6]), J[6].distanceTo(J[7])],
      8: [J[8].distanceTo(J[9]), J[9].distanceTo(J[10])]
    },
    a1 = V(),
    a2 = V(),
    a3 = V(),
    aq = Qt();
  const arm = (a, goal, pole, palm, k) => {
    const [l1, l2] = arms[a];
    a1.copy(goal).sub(at[a]);
    const L = cl(a1.length(), Math.abs(l1 - l2) + 0.05, (l1 + l2) * 0.997);
    a1.normalize();
    const c = cl((l1 * l1 + L * L - l2 * l2) / (2 * l1 * L), -1, 1);
    a2.copy(pole).addScaledVector(a1, -pole.dot(a1)).normalize();
    a3.copy(a1)
      .multiplyScalar(c)
      .addScaledVector(a2, Math.sqrt(1 - c * c));
    D[a].slerp(aq.setFromUnitVectors(bind[a], a3), k);
    place(a + 1);
    a2.copy(at[a]).addScaledVector(a1, L).sub(at[a].clone().addScaledVector(a3, l1)).normalize();
    D[a + 1].slerp(aq.setFromUnitVectors(bind[a + 1], a2), k);
    place(a + 2);
    a2.y += palm;
    D[a + 2].slerp(aq.setFromUnitVectors(bind[a + 2], a2.normalize()), k);
  };
  const foot = Math.min(E.toeL.distanceTo(J[13]), E.toeR.distanceTo(J[16]));
  // half the height of the head: it may not go into the floor when a kid rolls over it
  const skull = Math.min((P.hi[1] - J[4].y) / 2, reach * 0.62);
  return { arm, foot, bones, D, at, J, bind, flat, ankle, ground, leg, reach, skull, place, aim, bake, ik, E };
}
// s: how fast it goes over the ground, 0 to 1. air: 0 standing, 1 hanging from the light. ph: steps so far. All of them already eased
export function poseKid(R, o) {
  const { D, at, J } = R,
    { s, air, ph, T, lean, rise, turn, head } = o,
    g = 1 - air,
    run = sm((s - 0.22) / 0.4),
    sw = Math.sin(ph),
    H = R.reach,
    br = Math.sin(T * 1.9),
    act = o.acts && o.acts.on ? o.acts.c : null,
    drag = o.acts ? o.acts.drag : null,
    size = H / 1.08,
    q = Qt(),
    e = new THREE.Euler(),
    rot = (i, x, y, z, base) => {
      D[i].setFromEuler(e.set(x, y, z, 'YXZ'));
      if (base) D[i].premultiply(base);
    };
  // the body rides over the standing leg in a walk, and springs from foot to foot in a run
  const F = o.feet,
    on = F ? [F[0].on, F[1].on] : [1, 1],
    side = (on[0] - on[1]) * g,
    walk = 1 - run,
    crouch = g * Math.min(1, o.land + (o.crouch || 0) * 0.8) * H * 0.34;
  at[0].copy(J[0]);
  at[0].y +=
    g *
      (s *
        H *
        (mix(0.035, 0.1, run) * Math.cos(2 * (ph - o.mid)) * (run > 0.5 ? -1 : 1) - mix(0.05, 0.1, run)) *
        Math.min(1, s * 4) +
        (1 - s) * br * H * 0.008) +
    air * Math.sin(T * 1.7) * H * 0.05 -
    crouch;
  at[0].z += g * s * H * mix(0.03, 0.05, run);
  at[0].x += o.sway * H + g * (1 - Math.min(1, s * 5)) * Math.sin(T * 0.55) * H * 0.05;
  if (act) {
    at[0].x += act[0] * size;
    at[0].y += act[1] * size;
    at[0].z += act[2] * size;
  }
  const goals = [0, 1].map(n => {
    const t = F && F[n],
      i = n ? -1 : 1,
      G = t ? V(t.x, t.y, t.z) : V(i * Math.abs(J[14].x), R.ground + R.ankle, 0),
      pt = (t ? t.pitch : 0) + (act ? act[CH.tt] : 0);
    if (pt > 0) {
      const fl = J[n ? 16 : 13].distanceTo(R.E[n ? 'toeR' : 'toeL']),
        y = R.flat.y,
        z = R.flat.z,
        c = Math.cos(pt),
        q = Math.sin(pt);
      G.y += fl * (y - y * c + z * q);
      G.z += fl * (z - z * c - y * q);
    }
    if (act) {
      const i0 = n ? CH.k : CH.f,
        w = act[i0] * (1 - act[i0 + 4]);
      if (w > 0) G.lerp(V(i * act[i0 + 1] * size, R.ground + R.ankle + act[i0 + 2] * size, act[i0 + 3] * size), w);
    }
    return G;
  }); // the heel turns about the toes, which stay put
  {
    let top = 1e9;
    if (F)
      for (let i = 0; i < 2; i++)
        if (F[i].on > 0.5) {
          const f = goals[i],
            L = R.reach * 0.995,
            d = Math.min(L * 0.78, Math.hypot(f.x - (i ? J[14].x : J[11].x) - at[0].x + J[0].x, f.z));
          top = Math.min(top, f.y + Math.sqrt(L * L - d * d) + J[0].y - J[i ? 14 : 11].y);
        }
    const need = (o.jump || 0) > 0.3 ? 0 : Math.min(0, top - at[0].y);
    R.sag = (R.sag || 0) + (need - (R.sag || 0)) * (need < (R.sag || 0) ? 0.45 : 0.2);
    at[0].y += R.sag * (1 - Math.max(air, o.jump || 0));
  }
  rot(
    0,
    g * (0.03 + s * mix(0.1, 0.3, run) + o.push * 0.18 + (o.crouch || 0) * 0.3) +
      air * (s * 0.62 + rise * 0.18) +
      o.land * g * 0.28 +
      (o.jump || 0) * (0.1 - 0.16 * (o.vy || 0)) +
      (act ? act[3] : 0),
    g * s * sw * -0.15 + (act ? act[4] : 0),
    g * (-o.sway * 0.55 - Math.sin(T * 0.55) * 0.02 * (1 - s)) - lean * (0.1 + s * 0.2) + (act ? act[5] : 0)
  );
  R.place(1);
  const tx = (act ? act[6] * 0.45 : 0) + (drag ? drag.z * 0.1 : 0),
    ty = (act ? act[7] * 0.45 : 0) + (o.acts ? o.acts.S.twist * 0.35 : 0),
    tz = (act ? act[8] * 0.45 : 0) - (drag ? drag.x * 0.1 : 0);
  rot(
    1,
    g * s * 0.04 + br * 0.012 - air * s * 0.1 + tx,
    g * s * sw * 0.12 + ty,
    g * o.sway * 0.5 + lean * 0.03 + tz,
    D[0]
  );
  R.place(2);
  rot(
    2,
    g * s * 0.02 + br * 0.022 - air * s * 0.12 + tx * 1.2,
    g * s * sw * 0.3 + ty * 1.2,
    g * o.sway * 0.45 + tz * 1.2,
    D[1]
  );
  R.place(3);
  // the head stays level and looks where you look
  const face = q
    .setFromEuler(
      e.set(
        cl(head.x, -0.5, 0.55) + br * 0.012 + air * s * 0.12 + (act ? act[9] : 0) + (drag ? drag.y * 0.12 : 0),
        cl(head.y, -0.75, 0.75) + (act ? act[10] : 0),
        -lean * 0.05 + Math.sin(T * 0.7) * 0.015 * (1 - s) + (act ? act[11] : 0) - (drag ? drag.x * 0.1 : 0),
        'YXZ'
      )
    )
    .clone();
  if (act && act[CH.tk] > 0) face.slerp(D[2], cl(act[CH.tk]));
  D[3].copy(D[2]).slerp(face, 0.5);
  R.place(4);
  D[4].copy(face);
  R.place(17);
  // heels over head: the body rises just as much as its big head and its back need to stay above the floor
  if (act && o.acts.S.move?.roll) {
    const mid = at[4].y + V(0, R.skull, 0).applyQuaternion(D[4]).y,
      up = Math.max(0, R.ground + R.skull * 0.94 - mid, R.ground + R.skull * 0.5 - at[3].y);
    for (const i of [0, 1, 2, 3, 4, 17]) at[i].y += up;
  }
  rot(17, o.pack * 0.22 - 0.02, 0, g * s * Math.cos(ph) * 0.03, D[2]);
  // arms swing against the legs: the shoulder leads, the elbow folds after it, and the hand is last, loose at the wrist
  const J1 = sm(o.jump || 0),
    vy = cl(o.vy || 0, -1, 1),
    lead = o.lead ? 1 : -1,
    A = sm(o.aim || 0);
  for (const [a, f, h, side] of [
    [5, 6, 7, 1],
    [8, 9, 10, -1]
  ]) {
    const way = -side * sw,
      late = -side * Math.cos(ph),
      w = Math.sin(T * 2.1 + side) * 0.1,
      k = g * (way * s * mix(0.75, 0.95, run) - run * s * 0.22) + br * 0.03 * (1 - s),
      d = V(side * mix(0.34, 0.27, run), -1, 0)
        .normalize()
        .applyAxisAngle(X, -k);
    const up = V(
      side * mix(1, 0.75, s),
      mix(-0.2 + w - rise * 0.28, -0.3 + w * 0.4, s),
      mix(0.12, -0.85, s)
    ).normalize();
    d.lerp(up, sm(air)).normalize();
    const bend =
        g * mix(0.34 + br * 0.04 + s * 0.3 + Math.max(0, way) * s * 0.55, 1.42 + way * 0.32, run) +
        air * mix(0.5, 0.25, s),
      fd = d.clone();
    fd.x = mix(fd.x, side * mix(0.04, -0.26, run), g);
    fd.normalize().applyAxisAngle(X, -bend);
    if (air > 0.01) fd.y += air * (1 - s) * 0.22;
    const hd = fd
      .clone()
      .applyAxisAngle(
        X,
        g * mix(0.3 - br * 0.05 - late * 0.5 * s, 0.24 - late * 0.34, run) + air * (0.34 - w * 1.6 + rise * 0.3)
      );
    hd.x -= side * 0.1 * g;
    if (J1 > 0.01) {
      // off the ground: one arm drives up with the knee, then both open out to catch the balance
      const r = sm(vy * 0.9 + 0.35),
        same = side === lead,
        u1 = same ? V(side * 0.5, -0.55, -0.75) : V(side * 0.45, 0.2, 0.85),
        f1 = same ? V(side * 0.25, -0.75, 0.35) : V(-side * 0.1, 0.95, 0.5),
        u2 = V(side, 0.22 + w, same ? 0.2 : -0.15),
        f2 = V(side * 0.62, 0.72, same ? 0.45 : 0.2),
        h2 = V(side * 1, 0.2 - w, 0.2);
      d.lerp(u2.normalize().lerp(u1.normalize(), r).normalize(), J1).normalize();
      fd.lerp(f2.normalize().lerp(f1.normalize(), r).normalize(), J1);
      hd.lerp(
        h2
          .normalize()
          .lerp(f1, r * 0.7)
          .normalize(),
        J1
      );
    }
    if (o.wave > 0 && side < 0) {
      const q = sm(o.wave),
        t = Math.sin(T * 9);
      d.lerp(V(-0.75, 0.5, 0.1).normalize(), q).normalize();
      fd.lerp(V(-0.2 + t * 0.22, 1, 0.15).normalize(), q);
      hd.lerp(V(-0.1 + Math.sin(T * 9 - 0.9) * 0.6, 1, 0.2).normalize(), q);
    }
    if (A > 0.01) {
      const c = Math.cos(o.tilt || 0),
        y = Math.sin(o.tilt || 0),
        p = o.pull || 0;
      if (side > 0) {
        // with the slingshot the arm goes out past the shoulder, so you can see what you hold
        const w = o.grip || 0;
        d.lerp(V(mix(-0.12, 0.62, w), y + mix(-0.02, 0.1, w), c).normalize(), A).normalize();
        fd.lerp(V(mix(-0.16, 0.3, w), y + mix(0.02, 0.16, w), c).normalize(), A);
        hd.lerp(V(mix(-0.1, 0.02, w), y + mix(0.35, 0.02, w), c).normalize(), A);
      } else {
        d.lerp(V(mix(-0.5, -0.92, p), y * 0.5 - 0.2, mix(0.7, 0.1, p)).normalize(), A).normalize();
        fd.lerp(V(mix(0.45, 0.8, p), y * 0.5 + 0.3, mix(0.8, 0.48, p)).normalize(), A);
        hd.lerp(V(0.55, y * 0.5 + 0.1, 0.75).normalize(), A);
      }
    }
    const St = o.sit || 0;
    if (St > 0.01) {
      const t = side * (o.steer || 0);
      d.lerp(V(side * 0.34, -0.62 - t * 0.16, 0.72).normalize(), St).normalize();
      fd.lerp(V(-side * 0.3, 0.12 - t * 0.34, 1).normalize(), St);
      hd.lerp(V(-side * 0.25, 0.3 - t * 0.3, 1).normalize(), St);
    }
    const B = A > 0.01 ? D[2].clone().slerp(IDQ, A) : D[2];
    if (drag && !A && !St) {
      // loose: the hands trail behind whatever the body does, the fingers most
      d.addScaledVector(drag, 0.2).normalize();
      fd.normalize().addScaledVector(drag, 0.5);
      hd.normalize().addScaledVector(drag, 1);
    }
    R.place(a);
    R.aim(a, d, B);
    R.place(f);
    R.aim(f, fd.normalize(), B);
    R.place(h);
    R.aim(h, hd.normalize(), B);
    const i0 = side > 0 ? CH.l : CH.r,
      hold = act ? act[i0] * (1 - A) * (1 - St) : 0;
    if (hold > 0.002) {
      const x = side * act[i0 + 1],
        g0 = act[i0 + 4],
        t0 = act[i0 + 5],
        goal = V(x, act[i0 + 2], act[i0 + 3]).multiplyScalar(size);
      goal.applyQuaternion(D[2]);
      goal
        .add(
          t1k
            .set(0, (J[5].y + J[8].y) / 2, (J[5].z + J[8].z) / 2)
            .sub(J[2])
            .applyQuaternion(D[2])
        )
        .add(at[2]);
      if (g0 > 0) goal.lerp(t1k.set(x * size, R.ground + act[i0 + 2] * size, act[i0 + 3] * size), g0);
      if (t0 > 0) {
        t1k.copy(o.acts.aim).sub(at[a]);
        const l = t1k.length(),
          hl = J[h].distanceTo(R.E[side > 0 ? 'tipL' : 'tipR']) * 0.8;
        t1k.multiplyScalar(Math.max(0.3, l - hl) / l).add(at[a]);
        goal.lerp(t1k, t0);
      }
      const e = act[i0 + 7];
      t1k.set(side * (0.35 + e * 0.75), -1 + e * 0.9, -0.55).applyQuaternion(D[2]);
      R.place(a);
      R.arm(a, goal, t1k, act[i0 + 6], hold);
    }
    // a stick in the hand stands upright: the wrist turns, and half of that comes from the forearm
    if (side > 0 && A * (o.grip || 0) > 0.01) {
      const k = A * o.grip;
      for (const [i, n, w] of [
        [f, fd, 0.5],
        [h, hd, 1]
      ]) {
        const c = Z.clone().applyQuaternion(D[i]),
          u = Y.clone().addScaledVector(n, -n.y).normalize();
        D[i].premultiply(q.setFromAxisAngle(n, Math.atan2(c.clone().cross(u).dot(n), c.dot(u)) * k * w));
      }
    }
  }
  // legs: each foot is where the walk put it, on its own spot of ground; loose and trailing in the air
  for (const [a, k, f, side, off, n] of [
    [11, 12, 13, 'L', 0, 0],
    [14, 15, 16, 'R', Math.PI, 1]
  ]) {
    const i = n ? -1 : 1,
      wide = Math.abs(J[14].x),
      t = F && F[n],
      pt = t ? t.pitch : 0,
      goal = goals[n];
    const kick = Math.sin(T * 2.4 + off) * (1 - s * 0.6),
      hip = at[0].clone(),
      hang = V(
        i * wide * 0.9,
        hip.y - H * mix(0.86 - i * 0.05, 0.74, s) + kick * H * 0.05 - rise * H * 0.06,
        hip.z + mix(0.05 + kick * 0.1 * H + i * 0.1 * H, -0.62 * H, s)
      );
    goal.lerp(hang, sm(air));
    if (J1 > 0.01) {
      const r = sm(vy * 0.9 + 0.35),
        L = i === lead,
        q = V(
          i * wide * 0.95,
          hip.y - H * mix(L ? 0.9 : 0.84, L ? 0.5 : 0.86, r),
          hip.z + H * mix(L ? 0.2 : -0.12, L ? 0.3 : -0.42, r)
        );
      goal.lerp(q, J1);
    }
    if (o.sit) goal.lerp(V(i * wide * 1.25, hip.y - H * 0.3, hip.z + H * 0.66), o.sit);
    const i0 = n ? CH.k : CH.f,
      fw = act ? act[i0] : 0,
      fb = fw * (act ? act[i0 + 4] : 0),
      pole = V(i * 0.14, 0, 1);
    if (fb > 0) {
      const hipJ = J[a].clone().sub(J[0]).applyQuaternion(D[0]).add(at[0]),
        q1 = V(i * act[i0 + 1] - J[a].x / size, act[i0 + 2], act[i0 + 3])
          .multiplyScalar(size)
          .applyQuaternion(D[0])
          .add(hipJ);
      goal.lerp(q1, fb);
      pole.lerp(V(i * 0.2, 0, 1).applyQuaternion(D[0]), fb);
    }
    R.ik(a, k, f, R.leg[side], goal, pole.normalize());
    const pitch = mix(
      g * pt + air * mix(0.55, 1.15, s),
      i === lead ? mix(0.1, 0.45, sm(vy * 0.9 + 0.35)) : mix(0.25, 1.1, sm(vy * 0.9 + 0.35)),
      J1
    );
    const toe = V(i * 0.12, 0, 0)
      .add(R.flat)
      .normalize()
      .applyAxisAngle(X, pitch + (act ? act[CH.tt] : 0));
    if (fw > 0) {
      const q1 = V(i * 0.12, 0, 0)
        .add(R.flat)
        .normalize()
        .applyAxisAngle(X, act[i0 + 5]);
      if (fb > 0) q1.lerp(q1.clone().applyQuaternion(D[0]), cl(act[i0 + 4]));
      toe.lerp(q1, fw);
    }
    R.aim(f, toe);
  }
  R.bake();
}
const shade = () =>
  new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    polygonOffset: true,
    polygonOffsetFactor: -2,
    polygonOffsetUnits: -2,
    uniforms: { k: { value: 0 } },
    vertexShader:
      'varying vec2 q;void main(){q=position.xz;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:
      'uniform float k;varying vec2 q;void main(){float r=length(q);gl_FragColor=vec4(0.,.004,.006,k*pow(max(0.,1.-r),1.6));}'
  });
export const blot = () => {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(2, 2).rotateX(-Math.PI / 2), shade());
  m.renderOrder = 2;
  m.frustumCulled = false;
  return m;
};
// every kid came with a mask of its own, loose in front of a whole head. This finds its pieces, so it can come off when another one goes on
const CHIN = { cat: 2.5, fox: 2.5, gas: 2.35 };
function unmask(g, id) {
  let full = g.index ? g.index.array : Uint32Array.from({ length: g.attributes.position.count }, (_, i) => i),
    bare = [];
  const p = g.attributes.position,
    n = p.count,
    up = Int32Array.from({ length: n }, (_, i) => i),
    top = i => {
      while (up[i] !== i) i = up[i] = up[up[i]];
      return i;
    },
    m = new Map(),
    box = new Map();
  for (let i = 0; i < n; i++) {
    const q = Math.round(p.getX(i) * 500) + ',' + Math.round(p.getY(i) * 500) + ',' + Math.round(p.getZ(i) * 500),
      o = m.get(q);
    if (o === undefined) m.set(q, i);
    else up[top(i)] = top(o);
  }
  for (let t = 0; t < full.length; t += 3) {
    const a = top(full[t]);
    up[top(full[t + 1])] = a;
    up[top(full[t + 2])] = a;
  }
  for (let i = 0; i < n; i++) {
    const r = top(i),
      b = box.get(r) || [9, 0, -9],
      y = p.getY(i);
    if (y < b[0]) b[0] = y;
    b[1] = Math.max(b[1], Math.abs(p.getX(i)));
    b[2] = Math.max(b[2], p.getZ(i));
    box.set(r, b);
  }
  const off = i => {
    const b = box.get(top(i));
    return b[0] > CHIN[id] && b[1] < 0.95 && b[2] > 0;
  };
  for (let t = 0; t < full.length; t += 3) if (!off(full[t])) bare.push(full[t], full[t + 1], full[t + 2]);
  // the gas mask kid has a whole body inside its clothes. Its hips came through the trousers on the run, so the part nobody can see is left out
  if (id === 'gas') {
    const under = i => {
        const b = box.get(top(i));
        return b[0] < 0.1 && b[1] > 1.5 && p.getY(i) < 1.45;
      },
      shown = I => {
        const r = [];
        for (let t = 0; t < I.length; t += 3)
          if (!(under(I[t]) && under(I[t + 1]) && under(I[t + 2]))) r.push(I[t], I[t + 1], I[t + 2]);
        return r;
      };
    full = shown(full);
    bare = shown(bare);
  }
  const A = new THREE.BufferAttribute(n > 65535 ? new Uint32Array(full) : new Uint16Array(full), 1),
    B = new THREE.BufferAttribute(n > 65535 ? new Uint32Array(bare) : new Uint16Array(bare), 1);
  g.setIndex(A);
  return v => {
    const w = v ? B : A;
    if (g.index !== w) g.setIndex(w);
  };
}
export function makeKids({ scene, W, compile, step = () => {}, splashy = null }) {
  const lift = { x: 0, y: 0, z: 0, t: 0 },
    fist = new THREE.Vector2(); // how far each hand is closed: left, right
  const kids = {},
    spot = blot(),
    st = {
      k: 0,
      s: 0,
      air: 0,
      ph: 0,
      y: null,
      face: 0,
      lean: 0,
      rise: 0,
      land: 0,
      pack: 0,
      pv: 0,
      wave: 0,
      vy: 0,
      was: 0,
      hx: 0,
      hy: 0,
      sway: 0,
      low: 0,
      wade: 0,
      push: 0,
      pv0: 0,
      mid: 0,
      cyc: 0,
      run: 0,
      jump: 0,
      crouch: 0,
      lead: 0,
      vy1: 0,
      aim: 0,
      pull: 0,
      tilt: 0
    },
    hop = { mode: 'ground', vy: 0, t: 0, buf: 0, coy: 0, was: false, wall: 0, slope: 0 },
    feet = [0, 1].map(() => ({
      x: 0,
      y: 0,
      z: 0,
      wx: 0,
      wy: 0,
      wz: 0,
      fx: 0,
      fy: 0,
      fz: 0,
      on: 1,
      t: 1,
      pitch: 0,
      p0: 0,
      ty: 0,
      new: true
    }));
  const acts = makeActs(),
    puffs = makePuffs(scene),
    env = { T: 0, v: 0, push: 0, swim: 0, wade: 0, fall: 0, air: 0, face: 0, u: 1, ph: 0, p: V(), vx: 0, vy: 0, vz: 0 };
  let fallT = 0,
    sunk = 0,
    soaked = 0,
    dry = 0,
    strokeT = 0;
  spot.visible = false;
  scene.add(spot);
  let now = null,
    want = 'wisp',
    busy = false,
    big = 1,
    bighead = 0;
  const go0 = () => {
    hop.mode = 'glide';
    hop.vy = 0;
    hop.t = 0;
  };
  const coming = {},
    load = id =>
      (coming[id] ||= make(id).catch(e => {
        delete coming[id];
        throw e;
      })); // asked for twice, made once
  async function make(id) {
    const P = await grab(id + '2'),
      R = makeRig(P),
      h = TALL[id] / (P.hi[1] - P.lo[1]),
      hands = fistUni(id, h, R),
      m = new THREE.Mesh(
        P.geo,
        bakedMat(P, { grit: 0, bones: R.bones, whole: true, pale: id === 'cat' ? 0.6 : 0, warp: WARP, uni: hands })
      );
    m.frustumCulled = false;
    m.visible = false;
    m.userData.always = true;
    scene.add(m);
    poseKid(R, { ...st, T: 0, head: { x: 0, y: 0 } });
    feet.forEach(f => (f.new = true));
    await compile(m);
    return (kids[id] = { id, P, R, m, h, hands, bare: unmask(P.geo, id) });
  }
  // One foot at a time. A foot that is down keeps its spot in the world until the body has passed over it; then it swings to where the next step will be needed.
  function gait(dt, me, k, u, v, low, up) {
    const R = k.R,
      H = R.reach * u,
      sf = Math.sin(st.face),
      cf = Math.cos(st.face),
      wide = Math.abs(R.J[14].x) * u,
      base = R.ground + R.ankle,
      floor = (x, z) => {
        const y = Math.max(W.heightAt(x, z), W.below(x, low + 0.6, z).y);
        return Math.abs(y - low) < 0.6 ? y : low;
      };
    const cad = Math.max(mix(1.35, 3.3, sm(v / 6.6)), (v * 0.25) / (1.25 * H)),
      C = v / cad,
      Ls = Math.min(1.25 * H, 0.62 * C),
      d = cl(Ls / Math.max(C, 0.001), 0.25, 0.62),
      run = sm((0.52 - d) / 0.2),
      go = v > 0.35 && !up;
    st.run = run;
    st.mid = Math.PI / 2 + d * Math.PI;
    if (go) st.cyc = (st.cyc + dt * cad) % 1;
    else if (up) st.cyc = 0;
    st.ph = st.cyc * TAU + Math.PI / 2;
    let sway = 0;
    const front = mix(0.45, 0.46, run),
      zc = ((R.J[11].z + R.J[14].z) / 2 - R.foot * 0.3) * u,
      rest = Math.max(R.J[13].z, R.J[16].z) * u,
      loc = f => {
        const x = f.wx - me.p.x,
          z = f.wz - me.p.z;
        f.x = (x * cf - z * sf) / u;
        f.z = (x * sf + z * cf) / u;
        f.y = base + (f.wy - st.y) / u;
      },
      put = (f, lx, lz) => {
        f.wx = me.p.x + lx * cf + lz * sf;
        f.wz = me.p.z - lx * sf + lz * cf;
        f.wy = floor(f.wx, f.wz);
      };
    const far = f => Math.hypot(f.x * u - f.n * wide, f.z * u - (go ? zc : rest));
    feet.forEach((f, i) => {
      f.n = i ? -1 : 1;
      const q = feet[1 - i],
        tx = f.n * wide * mix(1, mix(0.9, 0.74, run), cl(v / 1.5));
      if (f.new || up) {
        put(f, f.n * wide, rest + (i ? -0.05 * H : 0.05 * H));
        loc(f);
        f.on = 1;
        f.t = 1;
        f.pitch *= 1 - damp(8, dt);
        f.new = false;
        return;
      }
      const x = (st.cyc + (i ? 0.5 : 0)) % 1,
        down = go ? x < d : f.t >= 1;
      const lift = () => {
        loc(f);
        f.on = 0;
        f.t = 0;
        f.fx = f.x;
        f.fy = f.y;
        f.fz = f.z;
        f.p0 = f.pitch;
        f.x0 = go ? x : 0;
      };
      if (f.on) {
        loc(f);
        if (
          go
            ? !down || f.z * u < zc - Ls * (1 - front) - 0.16 * H || far(f) > 1.1 * H
            : far(f) > 0.16 * H && q.on && far(f) >= far(q)
        )
          lift();
        else {
          // the heel comes up as the body passes, the toes stay
          const u1 = go ? cl(x / d) : 0,
            want = go
              ? sm((u1 - 0.55) / 0.45) * mix(0.5, 0.62, run) - (1 - sm(u1 / 0.22)) * mix(0.32, 0.06, run) * cl(v / 1.2)
              : 0;
          f.pitch += (want - f.pitch) * damp(30, dt);
        }
      }
      if (!f.on) {
        const T1 = go ? (1 - d) / cad : 0.3;
        f.t = go
          ? Math.max(
              f.t,
              cl((x - Math.max(d, f.x0 > d ? f.x0 : d)) / Math.max(0.05, 1 - Math.max(d, f.x0 > d ? f.x0 : d)))
            )
          : Math.min(1, f.t + dt / T1);
        if (go && x < d) f.t = 1;
        const lz = go ? zc + Ls * front : rest + (i ? -0.05 : 0.05) * H,
          t = f.t,
          e = sm(t),
          m = ((-v * T1) / u) * (go ? 0.3 : 0),
          t2 = t * t,
          t3 = t2 * t,
          wx = me.p.x + tx * cf + lz * sf,
          wz = me.p.z - tx * sf + lz * cf;
        if (t < 0.05 || !f.ty) f.ty = floor(wx, wz);
        f.ty += (floor(wx, wz) - f.ty) * damp(12, dt);
        f.x = mix(f.fx, tx / u, e);
        f.z = f.fz * (2 * t3 - 3 * t2 + 1) + m * (t3 - 2 * t2 + t) + (lz / u) * (3 * t2 - 2 * t3) + m * (t3 - t2);
        const a = Math.pow(t, mix(0.72, 0.56, run)),
          hop =
            Math.sin(Math.PI * a) ** 1.3 *
            R.reach *
            (go ? mix(0.12, 0.36, run) * cl(0.4 + v / 3) + Math.min(0.5, st.wade) * 0.5 : 0.11);
        f.y = mix(f.fy, base + (f.ty - st.y) / u, e) + hop;
        f.pitch = go
          ? mix(f.p0, mix(-0.3, -0.04, run) * cl(v / 1.2), sm((t - 0.15) / 0.8)) +
            Math.sin(Math.PI * cl(t * 1.5)) * mix(0.1, 0.42, run)
          : f.p0 * (1 - e) + Math.sin(Math.PI * t) * 0.22;
        if (t >= 1) {
          f.on = 1;
          put(f, tx, lz);
          loc(f);
          f.ty = 0;
          step(f, v, run);
        }
      }
      sway += f.on ? f.n : 0;
    });
    const want = up ? 0 : sway * mix(0.085, 0.03, run) * cl(v / 1.1 + (feet[0].on && feet[1].on ? 0 : 0.6));
    st.sway += (want - st.sway) * damp(9, dt);
  }
  const kids_floor = () => (now ? TALL[now.id] * big * 0.62 : 0.5);
  // what holds a kid up at a spot: the highest firm thing no higher than one good step above the feet. It looks a little way round, so an edge or a gap between planks still counts
  function ground(x, z, sole) {
    const g = W.heightAt(x, z),
      up = sole + STEP,
      sf = Math.sin(st.face) * 0.2,
      cf = Math.cos(st.face) * 0.2;
    let y = g > -0.05 ? g : g > -0.9 ? Math.max(g, -0.5) : 0.12;
    for (const [a, b] of [
      [0, 0],
      [sf, cf],
      [-sf, -cf],
      [cf, -sf],
      [-cf, sf]
    ]) {
      const q = W.below(x + a, up, z + b);
      if (q.y > y && q.y > W.heightAt(x + a, z + b) + 0.02) y = q.y;
    }
    const b = W.boards.at(x, z, 1.02);
    if (b > y && b <= up) y = b;
    return y;
  }
  // up and down for somebody with weight: a quick crouch, a real arc, a landing. Keep holding past the top of the jump and the light takes hold of you
  let fell = null;
  const gear = { spring: 1, cloak: 0, twice: 0, hover: 0 };
  function move(dt, me, iy, o) {
    const off = kids_floor(),
      sole = me.p.y - off,
      g = ground(me.p.x, me.p.z, sole),
      gh = W.heightAt(me.p.x, me.p.z),
      deep = gh <= -0.9 && g < 0.13,
      press = iy > 0 && !hop.was;
    hop.was = iy > 0;
    hop.buf = press ? 0.16 : Math.max(0, hop.buf - dt);
    hop.coy = Math.max(0, hop.coy - dt);
    hop.t += dt;
    if ((lift.t -= dt) < 0) lift.x = lift.y = lift.z = 0;
    const go = m => {
        hop.mode = m;
        hop.t = 0;
      },
      leap = h => {
        hop.vy = Math.sqrt(2 * GR * h) * Math.sqrt(big);
        if (lift.t > 0) {
          me.v.x += cl(lift.x, -4, 4);
          me.v.z += cl(lift.z, -4, 4);
          hop.vy += cl(lift.y, 0, 2.2);
          lift.t = 0;
        }
        st.lead = feet[0].on ? 0 : 1;
        go('jump');
        o.say?.('jump');
      },
      land = () => {
        const hit = cl(-hop.vy / 11),
          hard = -hop.vy;
        me.p.y = Math.max(me.p.y, g + off - 0.3);
        fell = { hard, v: Math.hypot(me.v.x, me.v.z) };
        st.land = Math.max(st.land, 0.25 + hit * 0.75);
        hop.vy = 0;
        go('ground');
        o.say?.('land', hit);
      };
    if (hop.mode === 'ground') {
      hop.two = 0;
      if (deep) {
        go('glide');
        hop.vy = 0;
      } else if (sole > g + 0.62) {
        go('fall');
        hop.vy = 0;
        hop.coy = 0.12;
      } else {
        me.p.y += (g + off - me.p.y) * damp(18, dt);
        if (g - gh < 0.05 && g + off - me.p.y > 0.1) me.p.y = g + off - 0.1;
        /* a steep bank never swallows the feet */ me.v.y = 0;
        if (hop.buf > 0) {
          hop.buf = 0;
          hop.h = JUMP * gear.spring;
          go('crouch');
        }
        // walk into something up to chest height and you hop onto it
        else if (o.push > 0.45 && !o.railed && Math.hypot(o.x, o.z) > 0.1) {
          const l = Math.hypot(o.x, o.z),
            ax = o.x / l,
            az = o.z / l;
          let h = 0;
          const near = W.below(me.p.x + ax * 0.3, sole + STEP, me.p.z + az * 0.3).y - sole,
            steps = near > 0.12,
            far = W.below(me.p.x + ax * 0.55, sole + 1.3, me.p.z + az * 0.55).y - sole;
          hop.slope += (cl(far / 0.55, 0, 2) * (steps || far < STEP ? 1 : 0) - hop.slope) * damp(10, dt);
          if (!steps)
            for (const r of [0.5, 0.8]) {
              const q = W.below(me.p.x + ax * r, sole + 1.7, me.p.z + az * r);
              if (q.level > 0.6) h = Math.max(h, q.y - sole);
              const b = W.boards.at(me.p.x + ax * r, me.p.z + az * r, 1.02);
              if (b < sole + 1.65) h = Math.max(h, b - sole);
            }
          hop.wall = h > STEP && h < 1.65 ? hop.wall + dt : 0;
          if (hop.wall > 0.09) {
            hop.wall = 0;
            hop.h = h + 0.32;
            go('crouch');
          }
        } else {
          hop.wall = 0;
          hop.slope *= 1 - damp(10, dt);
        }
      }
    } else if (hop.mode === 'crouch') {
      me.p.y += (g + off - me.p.y) * damp(18, dt);
      me.v.y = 0;
      if (hop.t > 0.075) leap(hop.h);
    } else if (hop.mode === 'glide') {
      const want = iy ? me.v.y : o.still ? 0 : gear.hover ? -0.2 : gear.cloak ? -0.75 : -1.7;
      if (!iy) me.v.y += (want - me.v.y) * damp(2.2, dt);
      hop.vy = me.v.y;
      me.p.y += me.v.y * dt;
      if (sole <= g + 0.03 && !deep && me.v.y <= 0.01) land();
      else if (me.p.y < g + off + (deep ? 0.1 : 0)) {
        me.p.y += (g + off + (deep ? 0.1 : 0) - me.p.y) * damp(14, dt);
        me.v.y = Math.max(0, me.v.y);
      }
    } else {
      hop.vy = Math.max(-17, hop.vy - GR * (hop.vy < 0 ? 1.35 : 1) * dt);
      me.p.y += hop.vy * dt;
      me.v.y = hop.vy;
      if (hop.coy > 0 && hop.buf > 0) {
        hop.buf = hop.coy = 0;
        leap(JUMP * gear.spring);
      } else if (hop.buf > 0 && gear.twice && !hop.two && hop.t > 0.1) {
        hop.two = 1;
        hop.buf = 0;
        leap(JUMP * gear.spring * 1.05);
        o.say?.('fizz');
      } else if (iy > 0 && !gear.feet && hop.t > (hop.mode === 'jump' ? 0.42 : 0.1)) go('glide');
      else if (hop.vy < 0 && me.p.y - off <= g + 0.02) {
        if (deep) go('glide');
        else land();
      }
    }
    return hop.mode;
  }
  return {
    st,
    feetAt: feet,
    spot,
    get id() {
      return want;
    },
    get on() {
      return !!now;
    },
    get busy() {
      return busy;
    },
    get kid() {
      return now;
    },
    set size(v) {
      big = v;
    },
    get size() {
      return big;
    },
    set head(v) {
      bighead = v;
    },
    get head() {
      return bighead;
    },
    wave() {
      st.wave = 1.6;
    },
    acts,
    puffs,
    // do something with the body, if there is one: act('touch', { at, then }). then happens when the hand gets there, or right away without hands
    act(name, o = {}) {
      if (!now || this.seat || !acts.act(name, o)) {
        o.then?.();
        return false;
      }
      return true;
    },
    // what the hands do with the thing you chose, when it has no move of its own
    meet(f) {
      if (!f.p || /^(Dig|Cast)/.test(f.say || '') || acts.busy) return;
      if (/^(Talk|Ask|Listen|Say)/.test(f.say || '')) return;
      if (/^(Pick|Take|Grab|Collect)/.test(f.say || '')) this.grab(f.p);
      else if (st.y !== null) {
        const h = (f.p.y - st.y) / (TALL[now?.id] * big || 1);
        this.act('touch', { at: f.p.clone().setY(st.y + cl(h, 0.35, 0.95) * (TALL[now?.id] * big || 1)) });
      }
    },
    // the fitting move for a thing at p: down for it, up for it, or straight out
    grab(p, then, how = null) {
      const h = now && st.y !== null ? (p.y - st.y) / (TALL[now.id] * big) : 0.5;
      return this.act(how || (h < 0.3 ? 'pick' : h > 0.95 ? 'high' : 'touch'), { at: p, then });
    },
    async be(id) {
      want = id;
      if (id === 'wisp') {
        if (now) now.m.visible = false;
        now = null;
        spot.visible = false;
        return true;
      }
      busy = true;
      try {
        const k = await load(id);
        if (want !== id) return false;
        if (now) now.m.visible = false;
        now = k;
        st.y = null;
        st.k = 0;
        go0();
        feet.forEach(f => (f.new = true));
        return true;
      } catch {
        if (want === id) want = now ? now.id : 'wisp';
        return false;
      } finally {
        busy = false;
      }
    },
    hide() {
      if (now) now.m.visible = false;
      spot.visible = false;
    },
    get floor() {
      return kids_floor();
    },
    ground,
    move,
    hop,
    gear,
    fling(v) {
      hop.vy = v;
      hop.mode = 'fall';
      hop.t = 0;
    },
    get tall() {
      return now ? TALL[now.id] * big : 0;
    },
    get feet() {
      return st.y;
    },
    get face() {
      return st.face;
    },
    set face(a) {
      st.face = a;
    },
    // me: where the light is. The feet stay on the ground while the light is low, and leave it when it climbs
    seat: null,
    fist,
    // the floor moves, and everything about you that touches it moves along: both feet, the landing spot of a step, and for a moment after you jump, its push
    ride(dx, dy, dz, q, p, dt) {
      const c = Math.cos(q),
        n = Math.sin(q);
      if (st.y !== null) {
        st.y += dy;
        st.low += dy;
      }
      for (const f of feet) {
        const a = f.wx + dx - p.x,
          b = f.wz + dz - p.z;
        f.wx = p.x + a * c + b * n;
        f.wz = p.z - a * n + b * c;
        f.wy += dy;
        if (f.ty) f.ty += dy;
      }
      if (dt > 0) {
        const k = damp(12, dt);
        lift.x += (dx / dt - lift.x) * k;
        lift.y += (dy / dt - lift.y) * k;
        lift.z += (dz / dt - lift.z) * k;
        lift.t = 0.12;
      }
    },
    tick(dt, T, me, shown, look) {
      if (!now) return;
      if (this.seat) {
        acts.stop();
        const k = now,
          o = this.seat,
          u = k.h * big;
        st.sat = 1;
        st.k += (1 - st.k) * damp(5, dt);
        st.face = Math.atan2(2 * (o.q.x * o.q.z + o.q.w * o.q.y), 1 - 2 * (o.q.x * o.q.x + o.q.y * o.q.y));
        const hy = Math.atan2(Math.sin(look.yaw + Math.PI - st.face), Math.cos(look.yaw + Math.PI - st.face));
        st.hy += (cl(-o.st * 0.5 + (Math.abs(hy) < 1.9 ? hy * 0.3 : 0), -0.7, 0.7) - st.hy) * damp(7, dt);
        st.hx += (0.02 - st.hx) * damp(4, dt);
        st.s = st.air = st.jump = 0;
        poseKid(k.R, {
          feet: null,
          jump: 0,
          vy: 0,
          lead: 0,
          crouch: 0,
          aim: 0,
          pull: 0,
          tilt: 0,
          mid: 0,
          sway: 0,
          push: 0,
          run: 0,
          s: 0,
          air: 0,
          ph: 0,
          T,
          lean: o.st * 0.9,
          rise: 0,
          land: 0,
          pack: 0,
          wave: Math.min(1, st.wave * 2),
          sit: 1,
          steer: o.st,
          head: { x: st.hx, y: st.hy }
        });
        st.wave = Math.max(0, st.wave - dt);
        const J0 = k.R.J[0];
        k.m.visible = shown;
        k.m.scale.setScalar(u * (0.6 + 0.4 * sm(st.k)));
        k.m.quaternion.copy(o.q);
        k.m.position.copy(o.p).sub(V(J0.x, J0.y, J0.z).multiplyScalar(u).applyQuaternion(o.q));
        k.m.position.y += 0.1 * big;
        spot.visible = false;
        st.y = k.m.position.y + k.P.lo[1] * u;
        return TALL[k.id] * big;
      }
      if (st.sat) {
        st.sat = 0;
        st.y = null;
        now.m.rotation.set(0, st.face, 0);
        feet.forEach(f => (f.new = true));
      }
      const k = now,
        u = k.h * big,
        tall = TALL[k.id] * big,
        gh = W.heightAt(me.p.x, me.p.z),
        wet = gh < -0.05,
        sole = me.p.y - kids_floor(),
        low = ground(me.p.x, me.p.z, sole),
        wade = gh < -0.05 && gh > -0.9,
        deep = wet && !wade && low < 0.13,
        hopping = hop.mode === 'jump' || hop.mode === 'fall',
        flying = hop.mode === 'glide' || deep || (!hopping && sole > low + 0.5),
        // where it is deep and you are down at the water, you are in it
        swims = deep && flying && sole < low + 0.45 && me.v.y < 1.2;
      sunk += ((swims ? 1 : 0) - sunk) * damp(swims ? 5 : 7, dt);
      if (sunk < 0.002) sunk = 0;
      const to = flying ? Math.max(sole, low + (wet ? 0.22 : 0)) : hopping ? sole : low;
      if (st.y === null || Math.abs(st.y - to) > 6) st.y = to;
      st.low = low;
      st.firm = !deep;
      st.wade += ((wade && low < 0.05 && !flying && !hopping ? -low : 0) - st.wade) * damp(6, dt);
      const was = st.y,
        v0 = Math.hypot(me.v.x, me.v.z);
      st.y += (to - st.y) * damp(hopping ? 60 : 16, dt);
      const up = flying || hopping ? 1 : 0;
      st.air += ((flying ? 1 : 0) - st.air) * damp(flying ? 5 : 11, dt);
      st.jump += ((hopping ? 1 : 0) - st.jump) * damp(hopping ? 16 : 13, dt);
      st.crouch += ((hop.mode === 'crouch' ? 1 : 0) - st.crouch) * damp(hop.mode === 'crouch' ? 26 : 14, dt);
      st.vy1 += (hop.vy / VJ - st.vy1) * damp(14, dt);
      st.land += -st.land * damp(6.5, dt);
      const wetNow = sunk > 0.5,
        under = acts.look;
      fallT = hop.mode === 'fall' || (hop.mode === 'jump' && hop.vy < 0) ? fallT + dt : 0;
      if (fell) {
        const { hard, v } = fell;
        fell = null;
        if (!acts.busy) {
          if (hard > 14.5 && v > 2.2) acts.act('roll');
          else if (hard > 11.5) acts.act('drop');
        }
        if (!wet)
          puffs.puff(
            'dust',
            t1k.set(me.p.x, low, me.p.z),
            Math.round(3 + cl((hard - 7) / 8) * 15),
            0.7 + hard * 0.09,
            0.5
          );
        else puffs.puff('drop', t1k.set(me.p.x, Math.max(low, 0), me.p.z), 14, 1.4, 3);
      }
      if (wetNow) ((soaked = Math.min(1, soaked + dt)), (dry = 0));
      else if (soaked > 0.35 && !flying && !hopping && v0 < 0.6 && !acts.busy && st.wade < 0.08) {
        if ((dry += dt) > 0.35) {
          acts.act('shake');
          soaked = dry = 0;
        }
      } else if (!wet) soaked = Math.max(0, soaked - dt * 0.05);
      st.aim += ((me.aim ? 1 : 0) - st.aim) * damp(11, dt);
      st.pull += ((me.pull || 0) - st.pull) * damp(me.pull ? 12 : 30, dt);
      st.tilt += (cl(me.pitch + 0.06, -1, 1) - st.tilt) * damp(14, dt);
      const v = Math.hypot(me.v.x, me.v.z),
        s = cl(v / 7);
      st.s += (s - st.s) * damp(9, dt);
      st.push += (cl((v - st.pv0) / Math.max(dt, 0.001) / 22, -1, 1) - st.push) * damp(5, dt);
      st.pv0 = v;
      st.rise += (cl(me.v.y / 7, -1, 1) - st.rise) * damp(5, dt);
      const vy = (st.y - was) / Math.max(dt, 0.001);
      st.pv += ((vy - st.vy) * 0.5 - st.pack * 60 - st.pv * 7) * dt;
      st.vy = vy;
      st.pack = cl(st.pack + st.pv * dt, -1, 1);
      st.wave = Math.max(0, st.wave - dt);
      if (under && (v < 1.2 || acts.legs)) {
        const d = Math.atan2(under.x - me.p.x, under.z - me.p.z) - st.face;
        st.face += Math.atan2(Math.sin(d), Math.cos(d)) * damp(11, dt);
        st.lean += -st.lean * damp(6, dt);
      } else if (me.aim || v > 0.5) {
        const a = me.aim ? (me.front ?? me.yaw + Math.PI - 0.1) : Math.atan2(me.v.x, me.v.z),
          d = Math.atan2(Math.sin(a - st.face), Math.cos(a - st.face));
        st.face += d * damp(me.aim ? 16 : 9, dt);
        st.lean += (cl(d, -1, 1) * s - st.lean) * damp(6, dt);
      } else st.lean += -st.lean * damp(6, dt);
      {
        const a = look.yaw + Math.PI,
          d = Math.atan2(Math.sin(a - st.face), Math.cos(a - st.face)),
          c = Math.abs(d) < 1.9 ? cl(d, -0.75, 0.75) : 0;
        // the eyes go first: the head is there before the hand has started
        if (under) {
          const b = Math.atan2(under.x - me.p.x, under.z - me.p.z) - st.face,
            y = Math.atan2(
              st.y + tall * 0.66 - under.y,
              Math.max(0.35, Math.hypot(under.x - me.p.x, under.z - me.p.z))
            );
          st.hy += (cl(Math.atan2(Math.sin(b), Math.cos(b)), -0.9, 0.9) - st.hy) * damp(16, dt);
          st.hx += (cl(y * 0.7, -0.5, 0.55) - st.hx) * damp(14, dt);
        } else {
          st.hy += (c - st.hy) * damp(4, dt);
          st.hx += (-look.pitch * 0.55 - st.hx) * damp(4, dt);
        }
      }
      gait(dt, me, k, u, v, low, up);
      st.k += (1 - st.k) * damp(5, dt);
      // in the water the chin stays dry: upright when slow, flat on top of it when fast
      const plain = st.y - k.P.lo[1] * u,
        J = k.R.J,
        top = mix(plain, mix(0.36 - J[4].y * u, 0.15 - J[0].y * u, acts.S.fast), sunk);
      env.T = T;
      env.v = v;
      env.push = Math.hypot(me.ix || 0, me.iz || 0);
      env.swim = swims ? 1 : 0;
      env.wade = st.wade;
      env.fall = fallT;
      env.air = hopping || flying ? 1 : 0;
      env.face = st.face;
      env.u = u;
      env.ph = st.ph;
      env.p.set(me.p.x, top, me.p.z);
      env.vx = me.v.x;
      env.vy = hopping ? hop.vy : 0;
      env.vz = me.v.z;
      acts.tick(dt, env);
      if (sunk > 0.5 && (strokeT -= dt) < 0) {
        const f = acts.S.fast;
        strokeT = f > 0.5 ? 0.09 : 0.5;
        t1k.set(me.p.x - Math.sin(st.face) * 0.72 * f, 0.03, me.p.z - Math.cos(st.face) * 0.72 * f);
        puffs.puff('foam', t1k, f > 0.5 ? 2 : 1, 0.5, 0.5);
        if (f > 0.5) puffs.puff('drop', t1k, 3, 1, 2.6);
        else splashy?.(me.p.x, me.p.z, 0.9);
      }
      if (acts.name === 'shake' && acts.S.t > 0.25 && acts.S.t < 0.85 && Math.random() < 0.7)
        puffs.puff('drop', t1k.set(me.p.x, st.y + tall * (0.45 + 0.4 * Math.random()), me.p.z), 2, 2.4, 1.2);
      puffs.tick(dt, 0.35 + 0.65 * U.day.value);
      k.hands.fist.value.x += (fist.x - k.hands.fist.value.x) * damp(12, dt);
      k.hands.fist.value.y += (fist.y - k.hands.fist.value.y) * damp(14, dt);
      poseKid(k.R, {
        grip: k.hands.fist.value.x,
        feet,
        jump: st.jump,
        vy: st.vy1,
        lead: st.lead,
        crouch: st.crouch,
        aim: st.aim,
        pull: st.pull,
        tilt: st.tilt,
        mid: st.mid,
        sway: st.sway,
        push: st.push,
        run: st.run,
        s: st.s * (1 - sunk),
        air: sm(st.air) * (1 - sunk),
        acts,
        ph: st.ph,
        T,
        lean: st.lean,
        rise: st.rise,
        land: st.land,
        pack: st.pack,
        wave: Math.min(1, st.wave * 2),
        head: { x: st.hx, y: st.hy }
      });
      if (bighead) {
        const b = k.R.bones[4],
          a = k.R.at[4],
          z = 1 + bighead;
        b.premultiply(
          new THREE.Matrix4()
            .makeTranslation(a.x, a.y, a.z)
            .scale(V(z, z, z))
            .multiply(new THREE.Matrix4().makeTranslation(-a.x, -a.y, -a.z))
        );
      }
      k.m.visible = shown;
      k.m.position.set(me.p.x, top, me.p.z);
      k.m.rotation.y = st.face;
      k.m.scale.setScalar(u * (0.6 + 0.4 * sm(st.k)));
      const hgt = st.y - low;
      spot.visible = shown && hgt < 6 && !wet;
      spot.position.set(me.p.x, low + 0.04, me.p.z);
      spot.scale.setScalar((0.62 + hgt * 0.16) * big);
      spot.material.uniforms.k.value = 0.62 * Math.exp(-hgt * 0.5) * sm(st.k);
      return tall;
    }
  };
}
