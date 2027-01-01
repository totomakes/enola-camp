// How the camera turns. It never jumps to a new direction: it picks up speed, and it slows down.
// Three parts: the view follows the hand on a soft spring, it follows the player on another, and every change of shot is melted into the next one.
import * as THREE from 'three';

const smoother = x => x * x * x * (x * (x * 6 - 15) + 10),
  wrap = a => Math.atan2(Math.sin(a), Math.cos(a));
export function makeGaze(cam, me) {
  const g = { soft: 1, yaw: me.yaw, pitch: me.pitch, p: me.p.clone() },
    v = { arm: 0, yaw: 0, pitch: 0, x: 0, y: 0, z: 0 },
    none = new THREE.Quaternion();
  // a spring that arrives without ever swinging past, and gives the same picture at any frame rate
  const follow = (o, k, to, w, dt, s = k) => {
    const d = o[k] - to,
      e = Math.exp(-w * dt),
      t = (v[s] + w * d) * dt;
    o[k] = to + (d + t) * e;
    v[s] = (v[s] - w * t) * e;
  };
  const offP = new THREE.Vector3(),
    offQ = new THREE.Quaternion(),
    rawP = new THREE.Vector3(),
    rawQ = new THREE.Quaternion(),
    P = new THREE.Vector3(),
    Q = new THREE.Quaternion(),
    inv = new THREE.Quaternion(),
    eye = new THREE.Object3D();
  let len = 6,
    room = 6,
    held = 0,
    key = null,
    t = 1,
    D = 1,
    cut = true,
    turn = null;
  eye.isCamera = true;
  return Object.assign(g, {
    cut() {
      g.yaw = me.yaw;
      g.pitch = me.pitch;
      g.p.copy(me.p);
      for (const k in v) v[k] = 0;
      cut = true;
      turn = null;
      len = 0;
    },
    // somebody else wants you to face something: an unhurried turn, which your own hand can always take over
    face(a) {
      turn = { a: me.yaw, b: me.yaw + wrap(a - me.yaw), t: 0 };
    },
    hand() {
      turn = null;
    },
    tick(dt, aim) {
      if (turn) {
        turn.t = Math.min(1, turn.t + dt / (0.5 + Math.abs(turn.b - turn.a) * 0.25));
        me.yaw = turn.a + (turn.b - turn.a) * smoother(turn.t);
        if (turn.t >= 1) turn = null;
      }
      if (g.p.distanceToSquared(me.p) > 196) g.cut();
      const w = (14 + 18 * aim) * g.soft;
      follow(g, 'yaw', me.yaw, w, dt);
      follow(g, 'pitch', me.pitch, w, dt);
      follow(g.p, 'x', me.p.x, 24, dt);
      follow(g.p, 'z', me.p.z, 24, dt);
      follow(g.p, 'y', me.p.y, 10 * Math.sqrt(g.soft) + Math.min(12, Math.abs(g.p.y - me.p.y) * 6), dt);
    },
    // how far back it stands. A wall brings it in quickly but never in one frame; it waits a moment before it drifts out again, so a row of posts does not pump it
    arm(free, dt) {
      if (!len) {
        len = room = free;
        v.arm = 0;
      }
      held = free < room - 0.02 ? 0.35 : Math.max(0, held - dt);
      if (free < room || !held) room = free;
      const o = { k: len };
      follow(o, 'k', room, room < len ? 19 : 4.5, dt, 'arm');
      return (len = Math.max(0.8, o.k));
    },
    // a direction as two angles, counted on from the last ones so that a full turn never flips back
    angles(d, was) {
      const a = Math.atan2(-d.x, -d.z),
        b = Math.atan2(d.y, Math.hypot(d.x, d.z));
      return [was ? was[0] + wrap(a - was[0]) : a, b];
    },
    look(from, to, out) {
      eye.position.copy(from);
      eye.lookAt(to);
      return out.copy(eye.quaternion);
    },
    // k names the shot. A new name, or a picture that leaps, starts a melt that lasts d seconds
    pose(k, p, q, d, dt) {
      if (cut) {
        t = 1;
        cut = false;
      } else if (k !== key || rawP.distanceToSquared(p) > 9 || rawQ.angleTo(q) > 0.35) {
        offP.copy(P).sub(p);
        offQ.copy(Q).multiply(inv.copy(q).invert());
        if (offQ.w < 0) offQ.set(-offQ.x, -offQ.y, -offQ.z, -offQ.w);
        const a = offQ.angleTo(none);
        t = a + offP.length() > 0.01 ? 0 : 1;
        D = d * (0.55 + Math.min(0.75, a * 0.35 + offP.length() * 0.03));
      }
      key = k;
      rawP.copy(p);
      rawQ.copy(q);
      P.copy(p);
      Q.copy(q);
      if (t < 1) {
        t = Math.min(1, t + dt / D);
        const w = 1 - smoother(t);
        P.addScaledVector(offP, w);
        Q.copy(none).slerp(offQ, w).multiply(q);
      }
      cam.position.copy(P);
      cam.quaternion.copy(Q);
    }
  });
}
