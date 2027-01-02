// The kids you can be. One skeleton for all of them, moved by hand-written, eased motion: they walk and run near the ground, and hang from the light when it lifts them.
import * as THREE from 'three';
import { grab, bakedMat, BONES } from './pack3d.js';
import { bareFace } from './bareface.js';
import { WARP, fistUni } from './slingshot.js';
import { U, litMat } from './world.js';
import { makeKidShape, dress, SKIN } from './newkid.js';
import { makeMotion, armLimits, foldLimit, neckLimit, ankleLimit, SHOE } from './motion.js';
import { makeActs, makePuffs, makeFlame, wordMove, IDLES, CH } from './acts.js';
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
    ['kid', 'Dark Sampo'],
    ['sampo', 'Sampo'],
    ['cat', 'Masked kid'],
    ['fox', 'Fox kid'],
    ['gas', 'Gas mask kid']
  ],
  TALL = { kid: 1.72, sampo: 1.72, cat: 1.75, fox: 1.72, gas: 1.68 };
const IDQ = Qt(),
  t1k = V(),
  t2k = V(),
  t3k = V(),
  t3q = new THREE.Quaternion(),
  t4k = Qt(),
  t5k = Qt(),
  reachTo = V(),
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
    // (a knee folds to about 38 degrees, and no further)
    const L = cl(t1.length(), Math.sqrt(l1 * l1 + l2 * l2 - 1.576 * l1 * l2), (l1 + l2) * 0.999);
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
    // (an elbow folds to about 42 degrees, and no further)
    const L = cl(a1.length(), Math.sqrt(l1 * l1 + l2 * l2 - 1.486 * l1 * l2), (l1 + l2) * 0.987);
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
  const span = J[8].distanceTo(J[9]) + J[9].distanceTo(J[10]) + J[10].distanceTo(E.tipR);
  return {
    geo: P.geo,
    span,
    arm,
    foot,
    bones,
    D,
    at,
    J,
    bind,
    flat,
    ankle,
    ground,
    leg,
    reach,
    skull,
    place,
    aim,
    bake,
    ik,
    E
  };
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
    // real movement, as far as nothing else has the body
    M = o.mo,
    mw = M ? g * (1 - sm(o.jump || 0)) * (1 - (o.sit || 0)) * (1 - Math.min(1, (o.dip || 0) * 1.2)) : 0,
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
    // dip: down before a jump
    dip = o.dip || 0,
    crouch = g * Math.min(1.25, o.land + (o.crouch || 0) * 0.8 + dip * mix(1.15, 0.55, run)) * H * 0.34,
    // what is left of a movement after the feet have stopped: forward, back, and still
    set = (o.settle || 0) * g,
    // twice in every stride: down on the foot, up over it
    beat = Math.cos(2 * (ph - o.mid));
  at[0].copy(J[0]);
  at[0].y +=
    g *
      (s * H * (mix(0.03, -0.045, run) * beat - mix(0.03, 0.045, run)) * Math.min(1, s * 4) +
        (1 - s) * br * H * 0.008) +
    air * Math.sin(T * 1.7) * H * 0.05 -
    crouch;
  at[0].z += g * s * H * mix(0.03, 0.05, run) - g * dip * H * 0.1 + set * H * 0.07;
  at[0].x += o.sway * H + g * (1 - Math.min(1, s * 5)) * Math.sin(T * 0.55) * H * 0.05;
  if (mw > 0)
    at[0].lerp(
      t1k.set(
        J[0].x + M.p.x * H + o.sway * H * (1 - M.go),
        J[0].y + M.p.y * H - crouch,
        J[0].z + M.p.z * H + set * H * 0.07
      ),
      mw
    );
  if (act) {
    at[0].x += act[0] * size;
    at[0].y += act[1] * size + o.acts.S.up;
    at[0].z += act[2] * size;
  }
  const real1 = mw > 0 ? mw * sm(M.go * 1.15) : 0,
    feetW = F && F[0].r && F[1].r ? mw : 0; // these feet are planned to the last detail, standing as well
  const goals = [0, 1].map(n => {
    const t = F && F[n],
      i = n ? -1 : 1,
      G = t ? V(t.x, t.y, t.z) : V(i * Math.abs(J[14].x), R.ground + R.ankle, 0),
      pt = (t ? t.pitch : 0) + (act ? act[CH.tt] : 0);
    if (feetW > 0) G.lerp(t.r, feetW);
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
    // the hop for something high: the legs stretch first, the rest leaves the ground
    if (act && o.acts.S.up > 0.07) {
      const up = o.acts.S.up - 0.07,
        k = cl(up / 0.16);
      G.y += up;
      G.lerp(
        V(
          i * Math.abs(J[14].x) * 1.05,
          G.y + (n ? 0.02 : 0.07) * k,
          // (they swing a little under him: one forward, one back)
          at[0].z + (n ? -0.1 : 0.06) * Math.cos(cl((o.acts.S.t - 0.3) / 0.34) * Math.PI) + 0.02
        ),
        k
      );
    }
    return G;
  }); // the heel turns about the toes, which stay put
  {
    let top = 1e9;
    if (F)
      for (let i = 0; i < 2; i++)
        if (F[i].on > 0.5 || (feetW > 0.5 && F[i].u > 0.45)) {
          // (the one about to land counts as well, more and more: downhill the body comes down with it, and the knee stays soft)
          const f = goals[i],
            near = F[i].on > 0.5 ? 0 : 1 - sm((F[i].u - 0.45) / 0.5),
            L = R.reach * (F[i].on > 0.5 ? 0.997 : 0.99 + near * 0.3),
            d = Math.min(L * 0.78, Math.hypot(f.x - (i ? J[14].x : J[11].x) - at[0].x + J[0].x, f.z));
          top = Math.min(top, f.y + Math.sqrt(L * L - d * d) + J[0].y - J[i ? 14 : 11].y);
        }
    // (at a run nobody squats to keep the last foot down: it leaves the ground)
    const deep = mix(1, 0.17, cl((s * 7 - 1.7) / 1.1)) * R.reach,
      need = (o.jump || 0) > 0.3 ? 0 : cl(top - at[0].y + real1 * 0.03 * H, -deep, 0);
    R.sag ||= 0;
    R.sag =
      (R.sag || 0) + (need - (R.sag || 0)) * (need < (R.sag || 0) ? 0.45 : mix(0.2, 0.075, cl((-R.sag - 0.12) * 4)));
    at[0].y += R.sag * (1 - Math.max(air, o.jump || 0));
  }
  rot(
    0,
    g *
      (0.02 +
        s * mix(0.05, 0.17, run) +
        o.push * 0.18 +
        (o.crouch || 0) * 0.3 +
        dip * mix(0.5, 0.18, run) +
        set * 0.16) +
      air * (s * 0.62 + rise * 0.18 + s * (Math.sin(T * 2.7) * 0.07 + Math.sin(T * 4.3) * 0.03)) +
      o.land * g * 0.28 +
      (o.jump || 0) * (0.1 - 0.16 * (o.vy || 0)) +
      (act ? act[3] : 0),
    g * s * sw * -mix(0.34, 0.2, run) + (act ? act[4] : 0),
    g * (-o.sway * 0.55 - Math.sin(T * 0.55) * 0.02 * (1 - s)) -
      lean * (0.1 + s * 0.2) +
      // (gliding he leans on the air, now on one side, now on the other)
      air * s * (Math.sin(T * 2.2) * 0.17 + Math.sin(T * 3.7 + 1) * 0.05) +
      (act ? act[5] : 0)
  );
  const own = Qt(),
    real = (i, x, y, z) => {
      if (!(mw > 0)) return;
      own.multiply(q.setFromEuler(e.set(x, y, z, 'YXZ')));
      q.setFromEuler(
        e.set(
          set * 0.14 + o.land * g * 0.24 + o.push * 0.12 + (o.crouch || 0) * 0.25,
          0,
          -lean * (0.08 + s * 0.16),
          'YXZ'
        )
      );
      D[i].slerp(q.multiply(M.D[i]).multiply(own), mw);
    };
  real(0, act ? act[3] : 0, act ? act[4] : 0, act ? act[5] : 0);
  R.place(1);
  const tx = (act ? act[6] * 0.45 : 0) + (drag ? drag.z * 0.1 : 0),
    ty = (act ? act[7] * 0.45 : 0) + (o.acts ? o.acts.S.twist * 0.35 : 0),
    tz = (act ? act[8] * 0.45 : 0) - (drag ? drag.x * 0.1 : 0);
  rot(
    1,
    g * (s * mix(0.02, 0.04, run) + dip * mix(0.18, 0.06, run) + set * 0.1) + br * 0.012 - air * s * 0.1 + tx,
    g * s * sw * mix(0.2, 0.14, run) + ty,
    g * o.sway * 0.5 + lean * 0.03 + tz,
    D[0]
  );
  real(1, tx, ty, tz);
  R.place(2);
  rot(
    2,
    g * (s * (mix(0.01, 0.03, run) + beat * 0.03) + dip * mix(0.16, 0.05, run) + set * 0.16) +
      br * 0.022 -
      air * s * 0.12 +
      tx * 1.2,
    g * s * sw * mix(0.62, 0.42, run) + ty * 1.2,
    g * (o.sway * 0.45 + s * walk * sw * 0.07) + tz * 1.2,
    D[1]
  );
  real(2, tx * 1.2, ty * 1.2, tz * 1.2);
  R.place(3);
  // the head stays level and looks where you look
  const face = q
    .setFromEuler(
      e.set(
        // a small nod on every step, and it arrives last when you stop
        cl(head.x, -0.5, 0.55) +
          br * 0.012 +
          air * s * 0.12 +
          g * (s * Math.cos(2 * (ph - o.mid) - 0.9) * mix(0.15, 0.07, run) + dip * 0.12 + (o.nod || 0) * 0.3) +
          (act ? act[9] : 0) +
          (drag ? drag.y * 0.12 : 0),
        cl(head.y, -0.75, 0.75) + g * s * sw * mix(0.1, 0.04, run) + (act ? act[10] : 0),
        g * s * sw * walk * -0.07 -
          lean * 0.05 +
          Math.sin(T * 0.7) * 0.015 * (1 - s) +
          (act ? act[11] : 0) -
          (drag ? drag.x * 0.1 : 0),
        'YXZ'
      )
    )
    .clone();
  if (mw > 0) {
    // the small movements of a real head, round to where you look
    own.copy(M.D[2]).invert().multiply(M.D[4]);
    face.multiply(q.identity().slerp(own, 0.45 * mw));
  }
  if (act && act[CH.tk] > 0) face.slerp(D[2], cl(act[CH.tk]));
  D[3].copy(D[2]).slerp(face, 0.5);
  R.place(4);
  D[4].copy(face);
  neckLimit(R);
  R.place(17);
  // heels over head: the body rises just as much as its big head and its back need to stay above the floor
  const rolls = act && o.acts.S.move?.roll;
  if (rolls) {
    // (the helmet is rounder and wider than the head in it)
    const mid = at[4].y + V(0, R.skull * 1.1, R.skull * 0.12).applyQuaternion(D[4]).y,
      up = Math.max(0, R.ground + R.skull * 1.26 - mid, R.ground + R.skull * 0.5 - at[3].y);
    for (const i of [0, 1, 2, 3, 4, 17]) at[i].y += up;
  }
  if (M) {
    // strapped on tight: with the back, and only a little late and soft on every step
    D[17]
      .copy(D[2])
      .slerp(D[1], rolls ? 0.5 : 0.25)
      .multiply(q.setFromAxisAngle(X, cl(o.pack, -1, 1) * 0.03));
    // (a round back takes the pack along with all of it, not with the shoulders alone)
    if (rolls) {
      at[17].lerp(t1k.copy(J[17]).sub(J[1]).applyQuaternion(D[1]).add(at[1]), 0.5);
      // and a round back comes out to meet it: the pack sinks in until it lies on, and slides down off the neck
      const round = sm((2 * Math.acos(Math.min(1, Math.abs(D[0].dot(D[2]))))) / 0.95);
      at[17].add(
        t1k
          .set(0, -0.06, 0.12)
          .multiplyScalar(H * round)
          .applyQuaternion(D[17])
      );
    }
    at[17].y += cl(-o.pack, -1, 1) * 0.02 * H * g;
  } else rot(17, o.pack * 0.22 - 0.02, 0, g * s * Math.cos(ph) * 0.03, D[2]);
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
      k = g * (way * s * mix(0.95, 1.12, run) - run * s * 0.2 + (o.nod || 0) * 0.5 * (1 - s)) + br * 0.03 * (1 - s),
      d = V(side * mix(0.34, 0.27, run), -1, 0)
        .normalize()
        .applyAxisAngle(X, -k);
    const up = V(
      side * mix(1, 0.75, s),
      mix(-0.2 + w - rise * 0.28, -0.3 + w * 1.1 + side * Math.sin(T * 2.2 - 0.6) * 0.34, s),
      mix(0.12, -0.85 + Math.sin(T * 2.7 + side * 0.9) * 0.24, s)
    ).normalize();
    d.lerp(up, sm(air)).normalize();
    const bend =
        g * mix(0.34 + br * 0.04 + s * 0.3 + Math.max(0, way) * s * 0.7, 1.62 + way * 0.3, run) +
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
    if (dip * g > 0.01) {
      // before a jump both arms go back, and the jump throws them up
      const q = sm(dip) * g * (1 - 0.8 * run);
      d.lerp(V(side * 0.3, -0.85, -0.52).normalize(), q).normalize();
      fd.lerp(V(side * 0.14, -0.98, 0.02).normalize(), q);
      hd.lerp(V(side * 0.1, -0.98, 0.1).normalize(), q);
    }
    if (J1 > 0.01) {
      // off the ground: one arm drives up with the knee, then both open out to catch the balance
      const r = sm(vy * 0.9 + 0.35),
        same = side === lead,
        u1 = same ? V(side * 0.42, -0.85, -0.42) : V(side * 0.36, -0.55, 0.75),
        f1 = same ? V(side * 0.2, -0.45, 0.8) : V(-side * 0.05, 0.55, 0.85),
        u2 = V(side * 0.6, -0.8 + w * 0.4, same ? 0.22 : -0.1),
        f2 = V(side * 0.42, -0.08, 0.85),
        h2 = V(side * 0.4, -0.15 - w, 0.9);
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
      if (o.glee) {
        // both arms up, all the way down
        const w = Math.sin(T * 7 + side) * 0.1;
        d.lerp(V(side * 0.72, 0.62 + w, 0.22).normalize(), o.glee).normalize();
        fd.lerp(V(side * 0.3 + w, 1, 0.12).normalize(), o.glee);
        hd.lerp(V(side * 0.45 - w, 1, 0.1).normalize(), o.glee);
      }
    }
    const B = A > 0.01 ? D[2].clone().slerp(IDQ, A) : D[2];
    if (drag && !A && !St) {
      // loose: the hands trail behind whatever the body does, the fingers most
      const loose = 1 - 0.75 * J1;
      d.addScaledVector(drag, 0.2 * loose).normalize();
      fd.normalize().addScaledVector(drag, 0.5 * loose);
      hd.normalize().addScaledVector(drag, loose);
    }
    R.place(a);
    R.aim(a, d, B);
    R.place(f);
    R.aim(f, fd.normalize(), B);
    R.place(h);
    R.aim(h, hd.normalize(), B);
    if (mw > 0) {
      const wa = mw * (1 - A) * (1 - (side < 0 ? sm(o.wave || 0) : 0));
      if (wa > 0.001) {
        // (a pack on the back and wide trousers: the elbows go a little further out than they did)
        q.setFromAxisAngle(Z, side * M.wide);
        own.copy(D[2]).multiply(t4k.copy(M.D[2]).invert());
        for (const i of [a, f, h]) {
          t5k.copy(own).multiply(q).multiply(M.D[i]);
          D[i].slerp(t5k, wa);
        }
        if (drag)
          for (const [i, n] of [
            [f, 0.35],
            [h, 0.7]
          ]) {
            t1k.copy(R.bind[i]).applyQuaternion(D[i]);
            t2k
              .copy(t1k)
              .addScaledVector(drag, n * wa)
              .normalize();
            D[i].premultiply(q.setFromUnitVectors(t1k, t2k));
          }
        R.place(f);
        R.place(h);
      }
    }
    armLimits(R, a, side);
    R.place(f);
    R.place(h);
    const i0 = side > 0 ? CH.l : CH.r,
      hold = act ? act[i0] * (o.acts.S.move?.free ? 1 : 1 - A) * (1 - St) : 0;
    if (hold > 0.002) {
      const x = side * act[i0 + 1],
        g0 = act[i0 + 4],
        t0 = sm(cl(act[i0 + 5] * 1.08)),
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
        reachTo.copy(t1k);
      }
      {
        // a hand never goes through the head, the chest or the floor: it slides round them
        const away = (c, r) => {
          t2k.copy(goal).sub(c);
          const l = t2k.length() || 1;
          if (l < r) goal.addScaledVector(t2k, (r / l - 1) * (1 - t0) * Math.min(1, l / (r * 0.15)));
        };
        t1k.copy(at[3]).sub(at[0]);
        const n = cl(t2k.copy(goal).sub(at[0]).dot(t1k) / t1k.lengthSq());
        t1k.multiplyScalar(n).add(at[0]);
        away(t1k, H * 0.25);
        t1k.set(0, R.skull, 0).applyQuaternion(D[4]).add(at[4]);
        away(t1k, R.skull * (o.acts.S.move?.near ? 1.02 : 1.28));
        goal.y = Math.max(goal.y, R.ground + H * (o.acts.S.move?.roll ? 0.26 : 0.07));
      }
      const e = act[i0 + 7];
      t1k.set(side * (0.35 + e * 0.75), -1 + e * 0.9, -0.55).applyQuaternion(D[2]);
      const keep = t0 > 0.02 ? [D[a].clone(), D[f].clone(), D[h].clone()] : null;
      if (keep) {
        // it is the fingertip that has to be there, not the wrist: find where the wrist goes for that, and blend it in
        const from = reachTo.clone();
        for (let n = 6; n-- && (n > 4 || t3k.lengthSq() > 1e-5);) {
          R.place(a);
          R.arm(a, reachTo, t1k, act[i0 + 6], hold);
          t3k
            .copy(R.E[side > 0 ? 'tipL' : 'tipR'])
            .sub(J[h])
            .applyQuaternion(D[h])
            .add(at[h]);
          reachTo.addScaledVector(t3k.sub(o.acts.aim), -0.85);
          // (not further than a hand is long, or it swings about when the thing is right in front of the chest)
          t2k
            .copy(reachTo)
            .sub(from)
            .clampLength(0, J[h].distanceTo(R.E[side > 0 ? 'tipL' : 'tipR']));
          reachTo.copy(from).add(t2k);
          D[a].copy(keep[0]);
          D[f].copy(keep[1]);
          D[h].copy(keep[2]);
        }
        goal.addScaledVector(reachTo.sub(from), t0);
      }
      R.place(a);
      R.arm(a, goal, t1k, act[i0 + 6], hold);
      if (keep) {
        // how much the straight arm is too short, whatever it is doing now: the feet and a hop make up for it
        t3k.copy(o.acts.aim).sub(at[a]);
        const l = t3k.length(),
          k = Math.max(0, l - R.span * 0.97) / l;
        // (close up it reaches this high; only what is above that needs a hop)
        o.acts.gap.y = Math.max(o.acts.gap.y, t3k.y - Math.sqrt(R.span * R.span * 0.94 - 0.08));
        o.acts.gap.z = Math.max(o.acts.gap.z, t3k.z * k);
        t3k
          .copy(R.E[side > 0 ? 'tipL' : 'tipR'])
          .sub(J[h])
          .applyQuaternion(D[h])
          .add(at[h]);
        o.acts.miss = t3k.distanceTo(o.acts.aim);
      }
    }
    const rod = o.sticks?.[side > 0 ? 0 : 1];
    if (rod?.k > 0.01) {
      // what the hand is closed round points somewhere: the forearm rolls, the wrist does the rest, as far as a wrist goes
      const n = t1k.copy(R.bind[f]).applyQuaternion(D[f]).normalize(),
        c = t2k.copy(Z).applyQuaternion(D[h]),
        a = Math.atan2(t3k.crossVectors(c, rod.l).dot(n), c.dot(rod.l) - c.dot(n) * rod.l.dot(n));
      q.setFromAxisAngle(n, cl(a, -1.3, 1.3) * 0.6 * rod.k);
      D[f].premultiply(q);
      D[h].premultiply(q);
      c.copy(Z).applyQuaternion(D[h]);
      const w = c.angleTo(rod.l);
      if (w > 1e-3)
        D[h].premultiply(q.setFromAxisAngle(t3k.crossVectors(c, rod.l).normalize(), Math.min(w, 1.1) * rod.k));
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
    const kick = Math.sin(T * 2.4 + off) * (1 - s) + Math.sin(T * 4.4 + off) * s * 1.5,
      hip = at[0].clone(),
      hang = V(
        i * wide * 0.9,
        hip.y - H * mix(0.86 - i * 0.05, 0.74, s) + kick * H * 0.05 - rise * H * 0.06,
        hip.z + mix(0.05 + kick * 0.1 * H + i * 0.1 * H, -0.62 * H, s)
      );
    goal.lerp(hang, sm(air));
    if (J1 > 0.01 || o.edge > 0.01) {
      const r = sm(vy * 0.9 + 0.35),
        L = i === lead,
        q = V(
          i * wide * 0.95,
          hip.y - H * mix(L ? 0.9 : 0.84, L ? 0.5 : 0.86, r),
          hip.z + H * mix(L ? 0.2 : -0.12, L ? 0.3 : -0.42, r)
        );
      // hopping up onto something: both feet stay tucked behind him until they are over its edge
      if (o.edge > 0.01)
        q.lerp(V(i * wide * 0.95, hip.y - H * (L ? 0.6 : 0.66), hip.z - H * (L ? 0.5 : 0.58)), Math.min(1, o.edge));
      goal.lerp(q, Math.max(J1, Math.min(1, (o.edge || 0) * 1.5)));
    }
    if (o.sit)
      goal.lerp(
        V(i * wide * 1.25, hip.y - H * 0.3, hip.z + H * 0.66).lerp(
          V(i * wide * 1.15, hip.y - H * 0.93 * Math.sin(o.legs || 0), hip.z + H * 0.93 * Math.cos(o.legs || 0)),
          o.glee || 0
        ),
        o.sit
      );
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
    // a knee folds to about 135 degrees: a foot that would end up in the seat of the trousers hangs lower instead
    if (!(fw > 0) && !(o.sit > 0)) {
      t2k.copy(J[a]).sub(J[0]).applyQuaternion(D[0]).add(at[0]);
      const near = 0.34 * R.reach,
        out = near * near - (goal.x - t2k.x) ** 2 - (goal.z - t2k.z) ** 2;
      if (out > 0) goal.y = Math.min(goal.y, t2k.y - Math.sqrt(out));
    }
    // a leg goes no further out to the side, or across under him, than a stride takes it: then the foot is picked up instead
    if (M && !(fw > 0) && !(o.sit > 0) && air < 0.5) {
      t2k.copy(J[a]).sub(J[0]).applyQuaternion(D[0]).add(at[0]);
      // (turning round on a foot takes the hip over it: that leg may stand wider)
      const far = mix(0.36, 0.62, o.loose || 0) * Math.max(0.45 * R.reach, t2k.y - goal.y),
        x = (goal.x - t2k.x) * i,
        x1 = cl(x, -far * 1.15, far);
      if (x !== x1) {
        goal.x += (x1 - x) * i;
        if (t) t.out = 1;
      }
    }
    const gy = R.ground + R.ankle + (o.gnd || 0),
      flat = o.gnd !== undefined && (J1 > 0.01 || fb > 0) ? 1 - cl((goal.y - gy) / (0.3 * H)) : 0;
    if (flat > 0) goal.y = Math.max(goal.y, gy);
    if (!(fw > 0) && !(o.sit > 0)) {
      // the knee is in front of the line from hip to foot, and above it when the foot is out in front: never beside it
      t2k.copy(J[a]).sub(J[0]).applyQuaternion(D[0]).add(at[0]);
      t1k.copy(goal).sub(t2k);
      const l = Math.hypot(t1k.y, t1k.z);
      if (l > 0.05) pole.set(i * 0.14, Math.max(0, t1k.z) / l, Math.max(0.15, -t1k.y / l));
    }
    if (feetW > 0.01 && !(fw > 0)) {
      t1k
        .copy(M.feet[n].knee)
        .normalize()
        .applyAxisAngle(Y, (t.rel || 0) * 0.5);
      t2k.copy(goal).sub(at[0]).normalize();
      t1k.addScaledVector(t2k, -t1k.dot(t2k));
      // (what was learnt from a walk says nothing about a foot up in front)
      if (t1k.z > 0.06) pole.normalize().lerp(t1k.normalize(), feetW * 0.8 * cl((-t2k.y - 0.25) / 0.35));
    }
    R.ik(a, k, f, R.leg[side], goal, pole.normalize());
    const sunk = act ? R.ground + H * 0.1 - at[k].y : 0;
    if (sunk > 0 && o.acts.legs) {
      // a knee on the floor is on it, not in it
      const turnTo = (j, to) => {
        t1k
          .copy(at[j + 1])
          .sub(at[j])
          .normalize();
        D[j].premultiply(q.setFromUnitVectors(t1k, t2k.copy(to).sub(at[j]).normalize()));
        R.place(j + 1);
      };
      turnTo(a, at[k].clone().add(V(0, sunk, 0)));
      turnTo(k, V(at[f].x, Math.max(at[f].y, goal.y), at[f].z));
    }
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
    if (feetW > 0 && !(fw > 0))
      D[f].slerp(
        t3q.setFromAxisAngle(Y, t.rel || 0).multiply(q.setFromAxisAngle(X, (t.g || 0) + (act ? act[CH.tt] : 0))),
        feetW * (1 - sm(air)) * (1 - J1)
      );
    if (flat > 0) D[f].slerp(IDQ, flat);
    if (M && !(fw > 0)) ankleLimit(R, k, f);
  }
  // nothing in a body gets anywhere at once: what wants to turn faster than muscles can, takes a few frames more
  if (o.dt > 0) {
    const old = (R.was ||= {});
    let cut = 0;
    for (const [i, p, w] of [
      [5, 2, 15],
      [6, 5, 17],
      [7, 6, 26],
      [8, 2, 15],
      [9, 8, 17],
      [10, 9, 26],
      [11, 0, 19],
      [12, 11, 21],
      [13, 12, 28],
      [14, 0, 19],
      [15, 14, 21],
      [16, 15, 28]
    ]) {
      const now = (R.now1 ||= {}),
        r = (now[i] ||= Qt()).copy(D[p]).invert().multiply(D[i]),
        was = old[i];
      if (!was) old[i] = r.clone();
      else {
        const a = 2 * Math.acos(Math.min(1, Math.abs(was.dot(r)))),
          m = w * o.dt * (i > 10 ? 1 + 0.6 * (o.loose || 0) : 1);
        if (a > m) {
          was.slerp(r, m / a);
          cut = 1;
        } else was.copy(r);
      }
    }
    if (cut)
      for (const [i, p] of [
        [5, 2],
        [6, 5],
        [7, 6],
        [8, 2],
        [9, 8],
        [10, 9],
        [11, 0],
        [12, 11],
        [13, 12],
        [14, 0],
        [15, 14],
        [16, 15]
      ]) {
        R.place(i);
        D[i].copy(D[p]).multiply(old[i]);
      }
    // (the short way from one pose to the next can lead through an elbow or a knee that is folded shut)
    for (const [a, p, most, least] of [
      [5, 2, 142, 14],
      [8, 2, 142, 14],
      [11, 0, 143],
      [14, 0, 143]
    ])
      if (foldLimit(R, a, most, least)) {
        old[a].copy(D[p]).invert().multiply(D[a]);
        old[a + 1]
          .copy(D[a])
          .invert()
          .multiply(D[a + 1]);
        old[a + 2]
          .copy(D[a + 1])
          .invert()
          .multiply(D[a + 2]);
      }
  }
  // (and however fast he turns, no sole goes into the floor: the knee gives)
  if (feetW > 0.5 && !act && air < 0.1 && J1 < 0.01)
    for (const [a, k, f, side, n] of [
      [11, 12, 13, 'L', 0],
      [14, 15, 16, 'R', 1]
    ]) {
      const fy = Math.min(F[n].on ? F[n].y - R.ankle : 1e9, R.ground + (o.gnd || 0));
      let deep = 0;
      for (const p of [M.feet[n].h0, M.feet[n].b0])
        deep = Math.max(deep, fy - at[f].y - t1k.copy(p).applyQuaternion(D[f]).y);
      if (deep > 0.004) {
        const pole = V(0, 0, 1).applyQuaternion(D[a]);
        R.ik(a, k, f, R.leg[side], at[f].clone().add(V(0, deep, 0)), pole);
      }
    }
  // coming down hard: the ground does not give, so the body does
  if (M && o.gnd !== undefined) {
    const n1 = o.acts?.name;
    let deep = 0;
    if ((o.jump || 0) > 0.01 || o.land > 0.03 || n1 === 'roll' || n1 === 'drop')
      for (const [n, f] of [
        [0, 13],
        [1, 16]
      ])
        for (const p of [M.feet[n].h0, M.feet[n].b0])
          deep = Math.max(deep, R.ground + o.gnd - at[f].y - t1k.copy(p).applyQuaternion(D[f]).y);
    // rolling, he lies on every side of himself: no tip of a mask, no edge of a shoe and no corner of the pack goes into the floor
    if (rolls)
      for (const b of [4, 13, 16, 17])
        for (const p of (R.tips ||= tips(R.geo, R.J))[b])
          deep = Math.max(deep, R.ground + o.gnd - at[b].y - t1k.copy(p).applyQuaternion(D[b]).y);
    R.lift = Math.max(deep, (R.lift || 0) * Math.exp(-32 * (o.dt || 0)));
    if (R.lift > 1e-3) for (const p of at) p.y += Math.min(R.lift, 0.6 * H);
  }
  R.bake();
}
// the points of his head, shoes and pack that stick out furthest, all round, of what he wears right now
function tips(g, J) {
  const pos = g.attributes.position,
    { bi, bw } = g.attributes,
    idx = g.index.array,
    seen = new Uint8Array(pos.count),
    out = {};
  for (const b of [4, 13, 16, 17]) {
    out[b] = [];
    for (let x = -1; x < 2; x++)
      for (let y = -1; y < 2; y++)
        for (let z = -1; z < 2; z++) if (x || y || z) out[b].push({ d: V(x, y, z).normalize(), m: -1e9, p: V() });
  }
  for (const i of idx) {
    if (seen[i]) continue;
    seen[i] = 1;
    const b = Math.round(bi.getX(i) * 1);
    if (!out[b] || bw.getX(i) < 0.9) continue;
    t1k.fromBufferAttribute(pos, i).sub(J[b]);
    for (const e of out[b]) {
      const m = t1k.dot(e.d);
      if (m > e.m) ((e.m = m), e.p.copy(t1k));
    }
  }
  for (const b in out) out[b] = out[b].filter(e => e.m > -1e8).map(e => e.p);
  return out;
}
// Dark Sampo: the same picture, in the dark
const SHADOW = {
  dec: 'uniform float booted;',
  paint:
    'if(vO.y<booted)discard;b=vec3(.012,.011,.016)+dot(b,vec3(.3,.59,.11))*.014;rough=mix(.62,.93,smoothstep(.3,.42,vO.y)*(1.-smoothstep(1.5,1.62,vO.y)));',
  after: 'c+=vec3(.16,.1,.3)*pow(1.-max(dot(n,V),0.),3.)*.55;'
};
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
export function makeKids({ scene, W, compile, step = () => {}, splashy = null, worn = () => 'jacket' }) {
  const lift = { x: 0, y: 0, z: 0, t: 0 },
    fist = new THREE.Vector2(), // how far each hand is closed: left, right
    sticks = [0, 1].map(() => ({ d: V(0, 1, 0), k: 0, to: 0 }));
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
      skid: 0,
      hard: 0,
      top: 0,
      v1: 0,
      v2: 0,
      settle: 0,
      sv: 0,
      nod: 0,
      nv: 0,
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
    flame = makeFlame(),
    past = V(),
    lastV = V(),
    env = { T: 0, v: 0, push: 0, swim: 0, wade: 0, fall: 0, air: 0, face: 0, u: 1, ph: 0, p: V(), vx: 0, vy: 0, vz: 0 };
  let fallT = 0,
    sunk = 0,
    soaked = 0,
    dry = 0,
    strokeT = 0,
    bored = 0,
    nth = 0,
    ran = 0,
    stuck = 0,
    edgeT = 0;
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
  // Dark Sampo: all black, with a cold rim of light
  async function camper(id) {
    // one body, two of them: as painted, and as his own shadow
    const dark = id === 'kid',
      P = { ...(await grab('sampo')) };
    P.geo = P.geo.clone();
    P.hi = [P.hi[0], 4.15, P.hi[2]]; // up to the crown: the ears of the mask stand above it
    const shoes = { toeB: { value: new THREE.Vector2() }, toeP: { value: new THREE.Vector2(0.12, 0.36) } },
      R = makeRig(P),
      h = TALL.kid / (P.hi[1] - P.lo[1]),
      all = P.geo.index.array,
      booted = { value: -9 }, // inside a boot there is no shoe and no trouser leg: this much of him is left out
      m = new THREE.Mesh(
        P.geo,
        bakedMat(P, {
          grit: 0,
          bones: R.bones,
          whole: true,
          warp: SHOE,
          uni: { ...shoes, booted },
          ...(dark ? SHADOW : { dec: 'uniform float booted;', paint: 'if(vO.y<booted)discard;' })
        })
      ),
      k = {
        id,
        P,
        R,
        m,
        h,
        mo: makeMotion(Object.assign(R, { sole: { heel: -0.42, ball: 0.36, tip: 0.76 } })),
        hands: { fist: { value: new THREE.Vector2() } },
        fit: 'kid',
        bare: () => {},
        mood: new THREE.Vector4(),
        blink: 2,
        boot: y => (booted.value = y),
        // what he takes off for what he puts on: his pack for another one, his mask for another one or for none (bare), his hair for a hat
        parts(mask, hat, back, bare) {
          // until his face is here his own mask stays on
          if (bare && !k.face) {
            k.faced ||= bareFace(
              k,
              P.geo.attributes.position.array,
              all.subarray(P.parts.figure[0], P.parts.figure[0] + P.parts.figure[1]),
              dark
            ).then(
              async f => {
                m.add(f.m);
                await compile(m);
                k.face = f;
              },
              () => {}
            );
            bare = mask = false;
          }
          if (k.face) k.face.m.visible = !!bare;
          const s = `${+!!mask}${+!!hat}${+!!back}${+!!bare}`;
          if (s === k.worn) return;
          k.worn = s;
          k.show([
            'figure',
            'straps',
            ...(back ? [] : ['pack']),
            ...(mask ? [] : ['mask']),
            ...((dark && !bare) || hat ? [] : ['hair'])
          ]);
        },
        // which of its things it wears: figure, straps, pack, mask, hair
        show(list) {
          const L = list.map(n =>
              n === 'figure' && k.face?.m.visible
                ? k.face.rest
                : all.subarray(P.parts[n][0], P.parts[n][0] + P.parts[n][1])
            ),
            I = new all.constructor(L.reduce((n, a) => n + a.length, 0));
          let n = 0;
          for (const a of L) {
            I.set(a, n);
            n += a.length;
          }
          P.geo.setIndex(new THREE.BufferAttribute(I, 1));
          R.tips = null;
        }
      };
    k.shoes = shoes.toeB.value;
    k.parts();
    m.frustumCulled = false;
    m.userData.always = true;
    m.visible = false;
    scene.add(m);
    poseKid(R, { ...st, T: 0, head: { x: 0, y: 0 } });
    feet.forEach(f => (f.new = true));
    await compile(m);
    return (kids[id] = k);
  }
  async function make(id) {
    if (id === 'kid' || id === 'sampo') return camper(id);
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
  const spotAt = new THREE.Vector3(),
    // from the ground into a seat, onto a roof and back: a hop, never a cut
    trip = { t: 9, a: V(), q: new THREE.Quaternion(), q1: new THREE.Quaternion(), was: V(), ok: 0, seat: 0, T: 0.42 },
    hopTo = (m, seat, dt, v) => {
      const d = trip.was.distanceTo(m.position);
      if (trip.ok && (seat !== trip.seat || d > 0.8 + v * dt * 4) && d > 0.25 && d < 5.5) {
        trip.a.copy(trip.was);
        trip.q.copy(trip.q1);
        trip.t = 0;
        trip.up = trip.seat === 2;
        trip.T = 0.36 + Math.min(0.16, d * 0.05);
      }
      trip.seat = seat;
      trip.was.copy(m.position);
      if (trip.t < trip.T) {
        trip.t += dt;
        const u = cl(trip.t / trip.T),
          e = u * u * (3 - 2 * u);
        m.position.lerpVectors(trip.a, trip.was, e);
        m.position.y += Math.sin(u * Math.PI) * ((trip.up ? 0.6 : 0.34) + Math.max(0, trip.a.y - trip.was.y) * 0.1);
        // out of a bed: up on the feet first, and then down to the floor
        m.quaternion.slerp(trip.q, 1 - (trip.up ? sm(cl(u * 1.5)) : e));
      } else trip.q1.copy(m.quaternion);
      trip.ok = 1;
    },
    aside = { k: 0, n: 0, x: 0, z: 0, on: 0, ok: 0 };
  // One foot at a time. A foot that is down keeps its spot in the world until the body has passed over it; then it swings to where the next step will be needed.
  function gait(dt, me, k, u, v, low, up, wish) {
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
    // How long a foot is down, as a part of the whole stride: less and less the faster it goes, with air under both feet from a jog on.
    // No foot is asked to stay down further away than a leg reaches without sitting into the knees, so quicker means more steps, not a squat
    const far1 = 0.8 * H,
      d0 = mix(0.62, 0.4, sm((v - 1.1) / 1.5)) - 0.18 * sm((v - 2.5) / 4),
      cad = Math.max(0.9, (v * d0) / far1),
      C = v / cad,
      Ls = Math.min(far1, d0 * C),
      d = cl(Ls / Math.max(C, 0.001), 0.2, 0.62),
      run = sm((0.52 - d) / 0.2);
    const // let go of it at speed, and the front foot is set against the ground before the other one comes up beside it
      halt = !wish && v < st.v1 - 0.02 && st.top > 2.6 && !up;
    if (halt && !st.skid) {
      const n = feet[0].on === feet[1].on ? (feet[0].z > feet[1].z ? 0 : 1) : feet[0].on ? 1 : 0;
      st.skid = 0.001;
      st.hard = cl((st.top - 2) / 4.5);
      feet.forEach((f, i) => (f.bk = k.mo ? (i === n ? 0.11 : -0.04) * H : (i === n ? 0.42 : -0.16) * st.hard * H));
    }
    if (st.skid) {
      st.skid += dt;
      if (st.skid > 0.34 && !k.mo) feet.forEach((f, i) => (f.bk = 0));
      if (wish || up || st.skid > 0.9) ((st.skid = 0), feet.forEach(f => (f.bk = 0)));
    }
    // turning back: where it is wanted to go is behind. One foot stops him, he turns on it, and the other one steps round
    const ax = (me.v.x - (st.vx ?? me.v.x)) / Math.max(dt, 0.004),
      az = (me.v.z - (st.vz ?? me.v.z)) / Math.max(dt, 0.004),
      gx0 = me.v.x + ax / 7,
      gz0 = me.v.z + az / 7,
      back = Math.hypot(gx0, gz0);
    st.vx = me.v.x;
    st.vz = me.v.z;
    if (k.mo && wish && !up && !st.piv && st.top > 2 && back > 1.5 && gx0 * sf + gz0 * cf < -0.55 * back)
      st.piv = 0.001;
    if (st.piv) {
      st.piv += dt;
      if (back > 1) st.to = Math.atan2(gx0, gz0);
      const d = st.to - st.face;
      if (!wish || up || st.piv > 0.6 || (st.piv > 0.3 && Math.cos(d) > 0.5 && me.v.x * gx0 + me.v.z * gz0 > 0))
        st.piv = 0;
    }
    st.top = Math.max(v, st.top - dt * 9);
    st.v1 = v;
    const go = v > 0.35 && !up && !st.skid && !st.piv,
      M = k.mo;
    if (M) {
      if (go && (M.go < 0.1 || st.planned)) M.start(feet[0].on && (!feet[1].on || feet[0].z > feet[1].z) ? 1 : 0);
      // down a hill the steps get shorter, or the front leg would have to pull the hips down with it
      let down = 0,
        uphill = 0;
      if (go && v > 0.5) {
        const nx = (me.v.x / v) * 0.35,
          nz = (me.v.z / v) * 0.35;
        const fall = (floor(me.p.x - nx, me.p.z - nz) - floor(me.p.x + nx, me.p.z + nz)) / 0.7;
        down = cl(fall, 0, 0.6);
        uphill = cl((-fall - 0.25) * 1.6) * run;
      }
      // running up a flight of steps the feet come down further ahead, or he would leave them behind
      st.uphill = (st.uphill || 0) + (uphill - (st.uphill || 0)) * damp(9, dt);
      st.down = (st.down || 0) + (down - (st.down || 0)) * damp(7, dt);
      M.tick(dt, U.T?.value ?? performance.now() / 1000, v / H, go, 1 + st.down * 1.1);
    }
    st.planned = M && !go;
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
    const far = f => Math.hypot(f.x * u - f.n * wide, f.z * u - (go ? zc : rest + (f.bk || 0)));
    const ma = Math.atan2(me.v?.x ?? 0, me.v?.z ?? 0) - st.face, // which way it goes, next to the way it faces
      mc = me.v && v > 0.5 ? Math.cos(ma) : 1,
      ms = me.v && v > 0.5 ? Math.sin(ma) : 0;
    // a sole tilted by a turns about its heel or its ball: how far that moves the ankle
    const tilt = (i, a, rel) => {
        const c = a > 0 ? M.feet[i].b0 : M.feet[i].h0,
          dz = c.z - c.y * Math.sin(a) - c.z * Math.cos(a);
        return t3k.set(dz * Math.sin(rel), c.y - c.y * Math.cos(a) + c.z * Math.sin(a), dz * Math.cos(rel));
      },
      turn = a => Math.atan2(Math.sin(a), Math.cos(a)),
      // where the body comes to rest, and which way it will look
      ahead = st.piv ? 0.08 : 1 / 9,
      dx = me.v.x * ahead + (st.piv ? ax * 0.004 : 0),
      dz = me.v.z * ahead + (st.piv ? az * 0.004 : 0),
      // (no step is longer than the leg that makes it)
      far1st = Math.min(1, (st.piv ? 0.45 : 1.6) / Math.max(0.01, Math.hypot(dx, dz) / H)),
      px = me.p.x + dx * far1st,
      pz = me.p.z + dz * far1st,
      pf = st.face + (st.piv ? turn(st.to - st.face) * 0.7 : 0);
    // standing, stopping and turning: a foot that is down stays on its spot of the world, and steps only when it is needed elsewhere
    const plant = (f, i) => {
      const q = feet[1 - i],
        r = f.r,
        lx = f.n * wide,
        lz = rest + (i ? -0.05 : 0.05) * H + (f.bk || 0),
        hx = px + lx * Math.cos(pf) + lz * Math.sin(pf),
        hz = pz - lx * Math.sin(pf) + lz * Math.cos(pf);
      if (f.mo) {
        // out of a step: a foot in the air goes on from where it is, as fast as it was
        f.mo = 0;
        f.px = f.lf = 0;
        f.up = 0;
        const t = tilt(i, f.g, turn(f.yaw - st.face));
        f.wx = me.p.x + ((r.x - t.x) * cf + (r.z - t.z) * sf) * u;
        f.wz = me.p.z + ((r.z - t.z) * cf - (r.x - t.x) * sf) * u;
        f.wy = (r.y - t.y - base) * u + st.y;
        f.ty = f.wy;
        f.t = 1;
        if (!f.on) swing(f, hx, hz, 1);
      }
      const dist = Math.hypot(hx - f.wx, hz - f.wz) / H;
      f.need = f.on ? dist + Math.abs(turn(pf - f.yaw)) * 0.33 : 0;
      f.held = f.on ? (f.held || 0) + dt : 0;
      if (
        f.on &&
        f.held > 0.05 &&
        f.need > 0.16 &&
        (q.on ? f.need >= (q.need || 0) : q.t > 0.6 || Math.hypot(f.wx - me.p.x, f.wz - me.p.z) > 0.78 * H)
      )
        swing(f, hx, hz, 0);
      if (!f.on) {
        f.t = Math.min(1, f.t + dt / f.T);
        // (turning back, a foot is over its new spot before it comes down on it: no shoe skates along the ground)
        const t = f.t,
          k1 = f.quick ? 0.78 : 1,
          t1 = Math.min(1, t / k1),
          t2 = t1 * t1,
          t3 = t2 * t1,
          e = 3 * t2 - 2 * t3,
          m = (t3 - 2 * t2 + t1) * f.T * k1,
          y = floor(hx, hz);
        f.ty += (y - f.ty) * damp(20, dt);
        f.wx = f.sx * (1 - e) + f.mx * m + hx * e;
        f.wz = f.sz * (1 - e) + f.mz * m + hz * e;
        f.wy = f.sy * (1 - e) + f.ty * e + Math.sin(Math.PI * t) * f.hi * H;
        f.yaw = f.y0 + turn(pf - f.y0) * sm(t * 1.1);
        f.g = mix(f.g0, -0.2 * f.far, sm(t / 0.8)) + Math.sin(Math.PI * t) * 0.12;
        if (t >= 1) {
          f.on = 1;
          f.held = 0;
          f.wy = f.ty = y;
          // (it comes down the way it hung, not the way he will look later)
          f.yaw = st.face + cl(turn(f.yaw - st.face), -0.7, 0.7);
          step(f, v, run);
        }
      } else {
        f.ty += (floor(f.wx, f.wz) - f.ty) * damp(20, dt);
        f.wy = f.ty;
        // further than an ankle turns: round on the ball of the foot
        const rel = turn(f.yaw - st.face);
        if (Math.abs(rel) > 0.8) {
          const y1 = st.face + Math.sign(rel) * 0.8,
            b = M.feet[i].b0.z * u;
          f.wx += (Math.sin(f.yaw) - Math.sin(y1)) * b;
          f.wz += (Math.cos(f.yaw) - Math.cos(y1)) * b;
          f.yaw = y1;
        }
      }
      // in the air it turns along with the leg it hangs on
      if (!f.on) f.yaw = st.face + cl(turn(f.yaw - st.face), -0.7, 0.7);
      loc(f);
      if (f.on) {
        // the heel comes up when he has gone on past it
        const b = (M.feet[i].hip.z - f.z) / R.reach;
        f.g += (cl((b - 0.22) * 1.2, 0, 0.8) - f.g) * damp(24, dt);
      }
      f.rel = turn(f.yaw - st.face);
      r.copy(tilt(i, f.g, f.rel)).add(t2k.set(f.x, f.y, f.z));
      f.pitch = 0;
      f.u = f.on ? 1 : f.t;
      sway += f.on ? f.n : 0;
    };
    const swing = (f, hx, hz, flying) => {
      const d = Math.hypot(hx - f.wx, hz - f.wz) / H;
      f.on = 0;
      f.t = 0;
      f.sx = f.wx;
      f.sy = f.wy;
      f.sz = f.wz;
      f.mx = flying ? me.v.x : 0;
      f.mz = flying ? me.v.z : 0;
      f.quick = st.piv > 0;
      // (turning back: no faster than the leg can follow, or the foot would still be on its way when it should stand)
      f.T = flying ? cl(0.1 + 0.09 * d, f.quick ? 0.17 : 0.13, 0.24) : cl(0.16 + 0.09 * d, 0.18, 0.27);
      f.hi = f.quick ? cl(0.13 + 0.1 * d, 0, 0.22) : flying ? 0.03 : cl(0.07 + 0.08 * d, 0, 0.15);
      f.g0 = f.g;
      f.y0 = f.yaw;
      f.far = cl(d);
    };
    feet.forEach((f, i) => {
      f.n = i ? -1 : 1;
      if (M && !go && !up && !f.new && f.r) return plant(f, i);
      if (M && go && !f.new) {
        // where the real foot is. Whatever touches the ground, heel or ball, does not slide: the body goes over it
        const c = M.feet[i],
          r = (f.r ||= V()),
          off = (f.off ||= V()),
          dz = c.a.z - c.hip.z,
          more1 = (st.uphill || 0) * 0.3 * R.reach,
          gx = c.a.x + (dz + more1) * ms,
          gz = c.hip.z + (dz + more1) * mc,
          tip = c.ball.y < c.heel.y ? c.ball : c.heel,
          rel = (f.rel = turn((f.yaw ?? st.face) - st.face)),
          cx = gx + (tip.z - c.a.z) * Math.sin(rel),
          cz = gz + (tip.z - c.a.z) * Math.cos(rel),
          world = (x, z) => [me.p.x + (x * cf + z * sf) * u, me.p.z + (z * cf - x * sf) * u];
        if (!f.mo) {
          // from standing: the step starts where the foot is
          loc(f);
          off.set(f.x + f.n * (f.px || 0) - gx, 0, f.z - gz);
          f.px = f.lf = 0;
          f.dy = r.y - (c.a.y + (f.wy - st.y) / u);
          f.dg = (f.g || 0) - c.pitch;
          f.dk = 0;
          f.soon = st.loose > 0.3 ? 2.6 : 1; // out of a turn the foot is picked up at once
          f.mo = 1;
          f.tip = null;
          f.ty = f.wy;
          f.bk = 0;
          f.yaw ??= st.face;
        }
        // a foot on the ground does not turn with him, until the ankle has had enough
        if (c.on) f.yaw = st.face + cl(rel, -0.6, 0.6);
        else f.yaw = st.face + rel * Math.exp(-dt * 16);
        // height and tilt glide over too: a foot that stood flat does not find itself in mid stride
        f.dk = Math.min(1, (f.dk ?? 1) + dt / 0.26);
        const late = 1 - sm(f.dk);
        f.g = c.pitch + (f.dg || 0) * late;
        f.u = c.u;
        if (c.on && !c.was) step(f, v, run);
        if (c.on && f.tip === tip) {
          const x = f.cx - me.p.x,
            z = f.cz - me.p.z;
          off.x = (x * cf - z * sf) / u - cx;
          off.z = (x * sf + z * cf) / u - cz;
          // turning round on the spot takes a foot further than a leg likes: it is picked up and put down where it belongs
          if (off.length() > mix(0.3, 0.2, run) * R.reach && !(f.up > 0)) f.up = 1;
          off.clampLength(0, mix(0.5, 0.3, run) * R.reach);
        }
        if (f.out && !(f.up > 0)) f.up = 1;
        f.out = 0;
        if (f.up > 0) {
          f.up = Math.max(0, f.up - dt / 0.22);
          off.multiplyScalar(Math.exp(-dt * 13));
        }
        if (!c.on) {
          off.multiplyScalar(Math.exp(-dt * 9));
          f.tip = null;
        } else f.tip = f.up > 0 ? null : tip;
        [f.cx, f.cz] = world(cx + off.x, cz + off.z);
        // a shoe is longer than a step is deep: where the toes would be inside the next step, the whole foot goes on top of it
        const fx = Math.sin(f.yaw),
          fz = Math.cos(f.yaw),
          // every foot passes the other one and goes up two steps: what counts is how far it is above the body, not above where it was
          top = Math.max(low, st.y) + 0.5,
          tread = (x, z, more = 0) => {
            const h = floor(x, z),
              h1 = floor(x + fx * 0.32 + me.v.x * more, z + fz * 0.32 + me.v.z * more);
            return h1 - h > 0.16 && h1 < top ? h1 : h;
          },
          [ax0, az0] = world(gx + off.x, gz + off.z);
        let fy = Math.max(floor(f.cx, f.cz), tread(ax0, az0));
        if (!c.on) {
          // on its way it is carried to the height of the spot where it comes down, over whatever is in between
          const lx = c.a.x + (c.land + more1) * ms,
            lz = c.hip.z + (c.land + more1) * mc,
            [ax1, az1] = world(lx, lz),
            near = tread(ax1 + me.v.x * c.left, az1 + me.v.z * c.left),
            // (more than a good step up is a thing to hop on, not one to step on)
            there = near > top ? f.ty : near;
          // and the shoe is up before it gets to the edge
          fy = Math.max(fy, tread(ax0, az0, Math.min(0.13, c.left) * 1.7));
          if (fy > top) fy = f.ty;
          fy = Math.max(there, mix(Math.max(fy, there), there, sm((c.u - 0.72) / 0.24)));
        }
        f.ty += (fy - f.ty) * damp(c.on ? 26 : fy > f.ty ? mix(30, 45, run) : 12, dt);
        r.set(
          gx + off.x,
          // (up a high step the knee has enough to do: no swing on top of that, and never up to the hip)
          Math.min(
            base +
              (c.a.y - base) * (1 - 0.8 * cl((f.ty - st.y) / 0.35)) +
              (f.ty - st.y) / u +
              Math.sin(Math.PI * (f.up || 0)) * 0.1 * R.reach +
              (f.dy || 0) * (f.dy < 0 ? 1 - sm(Math.min(1, f.dk * (f.soon || 1))) : late),
            c.hip.y + (R.sag || 0) - 0.33 * R.reach
          ),
          gz + off.z
        );
        {
          // up a step the shoe goes up first and then forward: it waits in front of the edge until it is over it
          // (on the run there is no time for that, except in front of something that is no step)
          let sole = st.y + (r.y - base) * u,
            back = 0;
          if (run > 0.1 && !c.on) {
            const h = Math.max(floor(ax0 + fx * 0.3, az0 + fz * 0.3), floor(ax0 + fx * 0.15, az0 + fz * 0.15)),
              y1 = Math.min(r.y + Math.max(0, h + 0.02 - sole) / u, c.hip.y + (R.sag || 0) - 0.33 * R.reach);
            if (h < top && y1 > r.y) {
              r.y += (y1 - r.y) * run;
              sole = st.y + (r.y - base) * u;
              f.ty = Math.max(f.ty, Math.min(h, sole));
            }
          }
          for (let most = mix(0.4, 0.24, run); back < most; back += 0.03) {
            const [bx, bz] = world(r.x - (ms * back) / u, r.z - (mc * back) / u),
              h = Math.max(floor(bx + fx * 0.3, bz + fz * 0.3), floor(bx + fx * 0.15, bz + fz * 0.15));
            // (a bench or a wall, all at once higher than any step)
            const wall =
              floor(bx, bz) < low + 0.16 && W.below(bx + fx * 0.36, low + 1.7, bz + fz * 0.36).y > low + 0.62;
            if (wall && most < 0.42) most = 0.42;
            if (h - sole < 0.03 && !wall) break;
          }
          f.wait = Math.max(back > 0 ? back : 0, (f.wait || 0) * Math.exp(-dt * 13));
          // the toes do not hang down over an edge
          if (!c.on) f.g *= 1 - 0.8 * cl((fy - st.low) / 0.2);
        }
        if (f.wait > 0.003) {
          r.x -= (ms * f.wait) / u;
          r.z -= (mc * f.wait) / u;
        }
        // (and for the moment it stops)
        f.x = r.x;
        f.z = r.z;
        f.y = base + (f.ty - st.y) / u;
        f.pitch = 0;
        f.on = c.on;
        f.t = c.on ? 1 : c.u;
        [f.wx, f.wz] = world(f.x, f.z);
        f.wy = f.ty;
        sway += f.on ? f.n : 0;
        return;
      }
      if (f.mo) {
        f.mo = 0;
        f.on = 1;
        f.t = 1;
        f.ty = 0;
      }
      const q = feet[1 - i],
        tx = f.n * wide * mix(1, mix(0.9, 0.74, run), cl(v / 1.5));
      if (f.new || up) {
        put(f, f.n * wide, rest + (i ? -0.05 * H : 0.05 * H));
        loc(f);
        f.on = 1;
        f.t = 1;
        f.pitch *= 1 - damp(8, dt);
        f.new = false;
        if (M) {
          f.yaw = st.face;
          f.rel = f.g = f.need = f.mo = 0;
          f.u = 1;
          (f.r ||= V()).set(f.x, f.y, f.z);
        }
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
              : f.bk < 0
                ? 0.4 * st.hard
                : 0;
          f.pitch += (want - f.pitch) * damp(30, dt);
        }
      }
      if (!f.on) {
        const T1 = go ? (1 - d) / cad : st.skid && st.skid < 0.34 ? 0.15 : 0.3;
        f.t = go
          ? Math.max(
              f.t,
              cl((x - Math.max(d, f.x0 > d ? f.x0 : d)) / Math.max(0.05, 1 - Math.max(d, f.x0 > d ? f.x0 : d)))
            )
          : Math.min(1, f.t + dt / T1);
        if (go && x < d) f.t = 1;
        const lz = go ? zc + Ls * front : rest + (i ? -0.05 : 0.05) * H + (f.bk || 0),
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
              (go ? mix(0.12, 0.36, run) * cl(0.4 + v / 3) + Math.min(0.5, st.wade) * 0.5 : 0.11) +
            // the foot that comes down waits for the ground: in between there is air under both
            (go ? run * 0.17 * R.reach * Math.sin(Math.PI * cl((t - 0.5) / 0.5)) : 0);
        f.y = mix(f.fy, base + (f.ty - st.y) / u, e) + hop;
        f.pitch = go
          ? mix(f.p0, mix(-0.3, -0.04, run) * cl(v / 1.2), sm((t - 0.15) / 0.8)) +
            Math.sin(Math.PI * cl(t * 1.5)) * mix(0.1, 0.42, run)
          : f.p0 * (1 - e) + Math.sin(Math.PI * t) * 0.22 - (f.bk > 0 ? e * 0.34 : 0);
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
    // two shoes never stand in each other: the one in the air goes round the one that is down, on its own side
    if (M && !up && feet.every(f => f.r && !f.new)) {
      const [a, b] = feet,
        need = Math.min(0.43, 1.85 * Math.abs(R.J[14].x)),
        // (only while he turns: straight on, his feet know their own way past each other)
        same =
          (1 - sm((Math.abs(a.r.y - b.r.y) - 0.2) / 0.16)) *
          (st.piv ? 1 : sm((Math.max(Math.abs(a.rel || 0), Math.abs(b.rel || 0)) - 0.12) / 0.25)),
        // along the middle of a shoe, from the heel to the toes
        at5 = (f, i, k) => {
          const l = mix(M.feet[i].h0.z + 0.2, M.feet[i].b0.z + 0.2, k / 4);
          return [f.r.x + Math.sin(f.rel || 0) * l, f.r.z + Math.cos(f.rel || 0) * l];
        },
        A = [0, 1, 2, 3, 4].map(k => at5(a, 0, k)),
        B = [0, 1, 2, 3, 4].map(k => at5(b, 1, k));
      let gap = 0;
      if (same > 0)
        for (; gap < 0.56; gap += 0.04)
          if (!A.some(([x, z]) => B.some(([x1, z1]) => Math.hypot(x + gap - x1, z - z1) < need))) break;
      const sa = a.on === b.on ? 0.5 : a.on ? 0.12 : 0.88;
      for (const [f, k] of [
        [a, sa],
        [b, 1 - sa]
      ]) {
        const want = gap * same * k;
        f.px = (f.px || 0) + (want - (f.px || 0)) * damp(want > (f.px || 0) ? 34 : 9, dt);
        f.r.x += f.n * f.px;
      }
      // and where there is no room beside it (a leg only goes so far out), it steps over: the higher one of the two
      {
        const side = Math.abs(R.J[14].x) + mix(0.36, 0.62, st.loose || 0) * 0.8 * R.reach,
          P = (f, i) =>
            [0, 1, 2, 3, 4].map(k => {
              const [x, z] = at5(f, i, k);
              return [x - f.r.x + f.n * Math.min(f.n * f.r.x, side), z];
            }),
          A1 = P(a, 0),
          B1 = P(b, 1);
        let near = 9;
        for (const [x, z] of A1) for (const [x1, z1] of B1) near = Math.min(near, Math.hypot(x - x1, z - z1));
        const turning = Math.max(
            st.loose || 0,
            sm((Math.max(Math.abs(a.rel || 0), Math.abs(b.rel || 0)) - 0.12) / 0.25)
          ),
          over = a.on ? b : b.on ? a : a.r.y >= b.r.y ? a : b,
          low = over === a ? b : a,
          k = a.on && b.on ? 0 : turning * sm((need + 0.32 - near) / 0.26);
        for (const f of feet) {
          const want = f === over ? k * Math.max(0, low.r.y + 0.54 - f.r.y) : 0;
          f.lf = (f.lf || 0) + (want - (f.lf || 0)) * damp(want > (f.lf || 0) ? 60 : f.on ? 45 : 18, dt);
          f.r.y += f.lf;
        }
      }
    }
    const want = up ? 0 : sway * mix(0.085, 0.03, run) * cl(v / 1.1 + (feet[0].on && feet[1].on ? 0 : 0.6));
    st.sway += (want - st.sway) * damp(9, dt);
  }
  const kids_floor = () => (now ? TALL[now.id] * big * 0.62 : 0.5);
  // what holds a kid up at a spot: the highest firm thing no higher than one good step above the feet. It looks a little way round, so an edge or a gap between planks still counts
  let deck = null;
  function ground(x, z, sole) {
    if (deck !== null) return deck;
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
        st.land = Math.max(st.land, 0.46 + hit * 0.54);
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
          hop.slope += (cl(far / 0.55, 0, 2) * (steps ? 1.7 : far < STEP ? 1 : 0) - hop.slope) * damp(10, dt);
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
      if (hop.t > (Math.hypot(me.v.x, me.v.z) > 3 ? 0.075 : 0.1)) leap(hop.h);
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
      if (!now) flame.act(name, o.at);
      if (!now || this.seat || !acts.act(name, o)) {
        o.then?.();
        return false;
      }
      return true;
    },
    flame,
    // what the hands do with the thing you chose. hold: for as long as this says so
    meet(f, hold = null) {
      if (!f.p || (acts.busy && !acts.idle)) return;
      const big1 = now && st.y !== null ? TALL[now.id] * big : 1,
        reach = (lo, hi) => f.p.clone().setY(st.y + cl((f.p.y - st.y) / big1, lo, hi) * big1),
        m = f.say
          ? wordMove(f.say)
          : f.mem
            ? 'peer'
            : f.play === 'bells'
              ? 'strike'
              : f.keep || f.relic
                ? 'grab'
                : 'touch';
      if (!m) return;
      if (f.lamp || f.ant || f.rip || f.fort) return hold && this.act('give', { at: f.p, hold });
      if (!now || st.y === null) return this.act(m === 'grab' ? 'pick' : m, { at: f.p });
      if (m === 'grab') return this.grab(f.p);
      this.act(m, {
        at: reach(...(m === 'open' || m === 'pet' ? [0.2, 0.6] : m === 'pull' ? [0.7, 1.15] : [0.35, 0.95]))
      });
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
        trip.ok = 0;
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
    // a bed: { p the middle of the mattress, a where the feet point }
    lie: null,
    // a roof that drives: the floor is there, whatever is below it
    get deck() {
      return deck;
    },
    set deck(y) {
      deck = y;
    },
    fist,
    // a stick in a hand: which way it points (left, right; in the world) and how firmly the wrist follows it
    sticks,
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
          sit: sm(cl((trip.seat ? trip.t / trip.T : 0) * 1.6 - 0.5)),
          steer: o.st,
          glee: o.glee || 0,
          legs: o.legs || 0,
          head: { x: st.hx, y: st.hy }
        });
        st.wave = Math.max(0, st.wave - dt);
        const J0 = k.R.J[0];
        k.m.visible = shown;
        k.m.scale.setScalar(u * (0.6 + 0.4 * sm(st.k)));
        k.m.quaternion.copy(o.q);
        k.m.position.copy(o.p).sub(V(J0.x, J0.y, J0.z).multiplyScalar(u).applyQuaternion(o.q));
        k.m.position.y += 0.1 * big;
        hopTo(k.m, 1, dt, 99);
        spot.visible = false;
        st.y = k.m.position.y + k.P.lo[1] * u;
        return TALL[k.id] * big;
      }
      if (st.sat) {
        st.sat = 0;
        acts.act('off');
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
        v0 = Math.hypot(me.v.x, me.v.z),
        j = low - (st.lowWas ?? low);
      // a step up or down comes all at once: the body takes its time over it, the feet do not
      if (!flying && !hopping && Math.abs(j) > 0.06 + v0 * dt * 1.2 && Math.abs(j) < 0.7)
        st.climb = (st.climb || 0) - j;
      st.lowWas = low;
      st.climb = flying || hopping ? 0 : cl((st.climb || 0) * (1 - damp(mix(8, 17, cl((v0 - 2) / 3)), dt)), -0.4, 0.4);
      st.y += (to + st.climb - st.y) * damp(hopping || st.land > 0.2 ? 60 : mix(16, 30, cl((v0 - 2) / 3)), dt);
      const up = flying || hopping ? 1 : 0;
      // how much of a bench he hops onto is still above his feet
      let edge = 0;
      if (hopping && hop.vy > -1 && v0 > 0.3)
        for (const a of [0, 0.25, 0.5]) {
          const y = W.below(me.p.x + (me.v.x / v0) * a, sole + 1.3, me.p.z + (me.v.z / v0) * a).y;
          edge = Math.max(edge, cl((y - sole + 0.04) / 0.2));
        }
      st.edge = (st.edge || 0) + (edge - (st.edge || 0)) * damp(edge > (st.edge || 0) ? 40 : 16, dt);
      if (st.edge < 0.005) st.edge = 0;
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
      {
        // seen from behind, the back would hide the hands: half a step out of the line, and the arm shows beside it
        const to1 = under ? Math.atan2(under.x - me.p.x, under.z - me.p.z) : 0,
          want = under && v < 0.6 && !wet && me.yaw !== undefined ? acts.open * cl(-Math.cos(to1 - me.yaw) * 1.6) : 0;
        if (want && !aside.on) {
          // only where there is room and floor for it
          aside.on = 1;
          aside.x = -Math.cos(to1);
          aside.z = Math.sin(to1);
          const n = Math.sign(want) * 0.5;
          t1k.set(me.p.x + aside.x * n, me.p.y, me.p.z + aside.z * n);
          aside.ok = Math.abs(ground(t1k.x, t1k.z, low + 0.3) - low) < 0.12 && !W.collide(t1k.clone(), 0.22) ? 1 : 0;
        } else if (!want && Math.abs(aside.k) < 0.02) aside.on = 0;
        aside.k += (want * aside.ok - aside.k) * damp(want ? 12 : 7, dt);
        // a little nearer too, or the short arms would not get there
        const r = aside.k * 0.38;
        let lack = 0;
        const n0 = aside.n;
        if (under && v < 0.6 && !wet && acts.near) {
          // as far in as the arm is short of it, or back if you stand on top of it
          const d0 = Math.hypot(under.x - me.p.x, under.z - me.p.z),
            sh = low + (k.R.J[8].y - k.R.ground) * u,
            dy = (under.y - sh) * (acts.legs ? 0.45 : 0.85),
            L = k.R.span * u * 0.9,
            far = cl(d0, aside.k ? 0.46 : 0.34, Math.sqrt(Math.max(0.16, L * L - dy * dy)));
          lack = cl(d0 - Math.sqrt(Math.max(0.03, far * far - r * r)), -0.25, 0.5) * acts.near;
          if (acts.gap.z > 0.01) lack = Math.min(0.62, Math.max(lack, n0 + acts.gap.z * u));
          if (!aside.on) {
            aside.x = -Math.cos(to1);
            aside.z = Math.sin(to1);
          }
        }
        aside.n += (lack - aside.n) * damp(lack ? 20 : 7, dt);
        const n = aside.n;
        spotAt.set(me.p.x + aside.x * r + aside.z * n, me.p.y, me.p.z + aside.z * r - aside.x * n);
      }
      if (under && (v < 1.2 || acts.legs)) {
        const to1 = Math.atan2(under.x - spotAt.x, under.z - spotAt.z),
          d = to1 - aside.k * 0.3 - st.face;
        st.face += Math.atan2(Math.sin(d), Math.cos(d)) * damp(11, dt);
        st.lean += -st.lean * damp(6, dt);
      } else if (acts.S.move?.turn && !me.aim && v < 0.6 && acts.S.t < acts.S.move.end - 0.4) {
        // what is done in front of the chest is turned to whoever watches
        if (acts.S.t < 0.05 || acts.S.face0 === undefined) acts.S.face0 = me.yaw + Math.PI;
        const a = acts.S.face0 + acts.S.move.turn - st.face;
        st.face += Math.atan2(Math.sin(a), Math.cos(a)) * damp(8, dt);
        st.lean += -st.lean * damp(6, dt);
      } else if (me.aim || v > 0.5) {
        const a = me.aim ? (me.front ?? me.yaw + Math.PI - 0.1) + (acts.S.move?.turn || 0) : Math.atan2(me.v.x, me.v.z),
          d = Math.atan2(Math.sin(a - st.face), Math.cos(a - st.face));
        // (turning back: one step to stop on, and only then round)
        st.face += d * damp(me.aim ? 16 : 9, dt) * (st.piv && !me.aim ? 0.75 * sm((st.piv - 0.07) / 0.2) : 1);
        st.lean += (cl(d, -1, 1) * s - st.lean) * damp(6, dt);
      } else st.lean += -st.lean * damp(6, dt);
      {
        const a = look.yaw + Math.PI,
          d = Math.atan2(Math.sin(a - st.face), Math.cos(a - st.face)),
          c = Math.abs(d) < 1.9 ? cl(d, -0.75, 0.75) : 0;
        // the eyes go first: the head is there before the hand has started
        const m0 = acts.S.move;
        if (under && !(m0?.hit && !m0.loop && acts.S.t > m0.hit + 0.34)) {
          const b = Math.atan2(under.x - spotAt.x, under.z - spotAt.z) - st.face,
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
      gait(dt, { p: spotAt, v: me.v }, k, u, v, low, up, me.jog > 0 || me.aim);
      {
        // the weight carries on when the feet do not: it swings forward over them, back, and comes to rest. The head and the arms are a little later
        const acc = cl((st.v2 - v) / Math.max(dt, 0.004) / 16, -0.6, 1.5) * (up ? 0 : 1);
        st.v2 = v;
        st.sv += (-acc * 95 - st.settle * 105 - st.sv * 7.2) * dt;
        st.settle = cl(st.settle + st.sv * dt, -0.8, 1.1);
        st.nv += ((st.settle - st.nod) * 130 - st.nv * 9) * dt;
        st.nod = cl(st.nod + st.nv * dt, -1, 1.2);
      }
      st.k += (1 - st.k) * damp(5, dt);
      // in the water the chin stays dry: upright when slow, flat on top of it when fast
      const plain = st.y - k.P.lo[1] * u,
        J = k.R.J,
        top = mix(plain, mix(0.36 - J[4].y * u, 0.15 - J[0].y * u, acts.S.fast), sunk);
      env.push = me.jog > 0 ? 1 : 0;
      {
        // how it really moves, next to how it wants to
        const go = Math.hypot(me.p.x - past.x, me.p.z - past.z) / Math.max(dt, 0.004),
          wish = env.push,
          sf = Math.sin(st.face),
          cf = Math.cos(st.face),
          on = !flying && !hopping && !wet;
        past.copy(me.p);
        // (setting off is slow as well, but it gets faster; and up a hill he is slow, but gets on: neither is a wall)
        const rising = v > (past.v || 0) + 0.3 * dt;
        past.v = v;
        stuck =
          on && wish > 0.5 && go < 0.7 && (go < v * 0.5 || v < 0.2) && !rising && !acts.legs
            ? Math.min(1, stuck + dt)
            : Math.max(0, stuck - dt * 4);
        env.wall = stuck > 0.22 ? 1 : 0;
        const pull = ((me.v.x - lastV.x) * sf + (me.v.z - lastV.z) * cf) / Math.max(dt, 0.004) / 26;
        lastV.copy(me.v);
        env.pull = on && !env.wall ? pull : 0;
        if (on && pull < -0.9 && v > 3.5 && Math.random() < 0.5)
          puffs.puff('dust', t1k.set(me.p.x + sf * 0.2, low, me.p.z + cf * 0.2), 1, 0.5, 0.3);
        ran = v > 5 && on ? Math.min(14, ran + dt) : Math.max(0, ran - dt * (v < 0.5 ? 0.6 : 0.25));
        // nothing to do: look about, scratch, mind the edge, get the breath back
        if (on && v < 0.3 && !wish && !acts.busy && !me.aim && !(st.wave > 0) && shown && !(st.crouch > 0.1)) {
          bored += dt;
          if (ran > 9 && bored > 0.25) {
            ran = 0;
            acts.act('puff');
          } else if ((edgeT -= dt) < 0) {
            edgeT = 0.3;
            if (bored < 0.7 && low - ground(me.p.x + sf * 0.55, me.p.z + cf * 0.55, low + 0.1) > 1.1) {
              edgeT = 9;
              acts.act('teeter');
            }
          }
          if (bored > 6) {
            bored = -1 - Math.random() * 3;
            acts.act(IDLES[(nth = (nth + 1 + Math.floor(Math.random() * 3)) % IDLES.length)]);
          }
        } else if (!acts.idle) bored = 0;
      }
      env.T = T;
      env.v = v;
      env.swim = swims ? 1 : 0;
      env.wade = st.wade;
      env.fall = fallT;
      env.air = hopping || flying ? 1 : 0;
      env.face = st.face;
      env.u = u;
      env.ph = st.ph;
      env.p.set(spotAt.x, top, spotAt.z);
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
      if (k.mood) {
        // it blinks now and then, sometimes twice, and smiles when it cheers or waves
        k.blink -= dt;
        if (k.blink < -0.17) k.blink = Math.random() < 0.18 ? 0.12 : 1.8 + Math.random() * 3.6;
        k.mood.x = k.blink < 0 ? Math.sin(cl(-k.blink / 0.17) * Math.PI) : 0;
        k.mood.y += ((st.wave > 0.1 ? 1 : 0.15) - k.mood.y) * damp(6, dt);
        k.mood.z = k.hands.fist.value.x;
        k.mood.w = k.hands.fist.value.y;
      }
      k.hands.fist.value.x += (fist.x - k.hands.fist.value.x) * damp(12, dt);
      k.hands.fist.value.y += (fist.y - k.hands.fist.value.y) * damp(14, dt);
      for (const s of sticks) {
        s.k += (s.to - s.k) * damp(9, dt);
        s.to = 0;
        (s.l ||= V()).copy(s.d).applyAxisAngle(Y, -st.face);
      }
      poseKid(k.R, {
        dt,
        sticks,
        grip: k.hands.fist.value.x,
        feet,
        jump: st.jump,
        vy: st.vy1,
        lead: st.lead,
        dip: st.crouch,
        aim: st.aim,
        pull: st.pull,
        tilt: st.tilt,
        mid: st.mid,
        sway: st.sway,
        mo: k.mo,
        push: st.push,
        settle: st.settle,
        nod: st.nod - st.settle * 0.5,
        run: st.run,
        s: st.s * (1 - sunk),
        air: sm(st.air) * (1 - sunk),
        acts,
        ph: st.ph,
        T,
        lean: st.lean,
        rise: st.rise,
        land: st.land,
        edge: st.edge,
        loose: (st.loose = (st.loose || 0) + ((st.piv ? 1 : 0) - (st.loose || 0)) * damp(st.piv ? 30 : 10, dt)),
        // (on the way up the top of a bench is not his ground yet)
        gnd: flying || (hopping && hop.vy > 0) ? undefined : (st.low - st.y) / u,
        pack: st.pack,
        wave: Math.min(1, st.wave * 2),
        head: { x: st.hx, y: st.hy }
      });
      if (k.shoes) {
        const w = k.boots && !k.give ? 0 : sm(k.mo.go);
        k.shoes.set(k.mo.feet[0].toe * w, k.mo.feet[1].toe * w);
      }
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
      k.m.position.set(spotAt.x, top, spotAt.z);
      k.m.rotation.set(0, st.face, 0);
      const bed = this.lie;
      if (bed) {
        // flat on the back: the soles towards the foot of the bed, the back on the blanket
        k.m.quaternion.setFromEuler(new THREE.Euler(-Math.PI / 2, bed.a, 0, 'YXZ'));
        k.m.position.copy(bed.p).add(t1k.set(0, -tall * 0.5 - 0.13, tall * 0.1).applyQuaternion(k.m.quaternion));
      }
      hopTo(k.m, bed ? 2 : 0, dt, Math.hypot(me.v.x, me.v.y, me.v.z));
      k.m.scale.setScalar(u * (0.6 + 0.4 * sm(st.k)));
      const hgt = st.y - low;
      spot.visible = shown && hgt < 6 && !wet;
      spot.position.set(spotAt.x, low + 0.04, spotAt.z);
      spot.scale.setScalar((0.62 + hgt * 0.16) * big);
      spot.material.uniforms.k.value = 0.62 * Math.exp(-hgt * 0.5) * sm(st.k);
      return tall;
    }
  };
}
