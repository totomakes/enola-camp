// Burukat FM: a hand radio that hisses, and sings when it points at something buried. Ten tins are out there, each with a note inside.
import * as THREE from 'three';
import { Build } from './models.js';
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z),
  cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)),
  sm = t => {
    t = cl(t);
    return t * t * (3 - 2 * t);
  },
  damp = (k, dt) => 1 - Math.exp(-k * dt),
  UP = V(0, 1, 0);
export const TINS = [
  [38.9, -42.3, 'Two boats, one oar. We take turns going in circles.'],
  [-27.9, -38.9, 'The bridge creaks on the third plank. Step on two and four.'],
  [34.7, 68.7, 'Sprite still owes me a yield sign. I yielded. That was the deal.'],
  [-37.4, 35.2, 'An Oola kid showed us how. Wait first. Then the net.'],
  [60.7, 46.5, 'We counted our steps over the stream. Eight. Always eight.'],
  [-22.3, 66.8, 'Do not trade with the giant kat. It pays in hair.'],
  [-10.2, 100.1, 'The King of Capz lost his crown around here. He dug ten holes. They were the wrong ten.'],
  [102.8, 14.8, 'If you can read this, you walked a long way for a tin. Sit down. Look up.'],
  [40.3, 98.2, 'I heard the forest hum tonight. It was a tower. In the morning there was only grass.'],
  [87.7, 43, 'Buruka does not hide the tower. It is only there at certain hours. Keep the radio on.']
];
export function makeRadio(X) {
  const { scene, W, snd, me, kids, small, say } = X,
    G = X.G,
    tmp = V(),
    t2 = V(),
    q = new THREE.Quaternion(),
    e = new THREE.Euler(),
    m4 = new THREE.Matrix4(),
    el = s => document.querySelector(s),
    mat = W.lit,
    nx = g => (g.index ? g.toNonIndexed() : g);
  const spots = TINS.map(([x, z, note], i) => {
      const y = W.heightAt(x, z);
      return { i, p: V(x, y + 0.9, z), x, y, z, note, seen: 0 };
    }),
    mk = b => {
      const m = new THREE.Mesh(b.finish().geo, mat);
      m.castShadow = true;
      m.visible = false;
      m.frustumCulled = false;
      m.userData.always = true;
      scene.add(m);
      return m;
    },
    rbox = (b, w, h, d, r, c, p = [0, 0, 0]) => {
      const s = new THREE.Shape(),
        x = w / 2 - r,
        y = h / 2 - r;
      s.absarc(x, y, r, 0, Math.PI / 2);
      s.absarc(-x, y, r, Math.PI / 2, Math.PI);
      s.absarc(-x, -y, r, Math.PI, Math.PI * 1.5);
      s.absarc(x, -y, r, Math.PI * 1.5, Math.PI * 2);
      const g = new THREE.ExtrudeGeometry(s, {
        depth: d - 0.03,
        bevelEnabled: true,
        bevelSize: 0.015,
        bevelThickness: 0.015,
        bevelSegments: 3,
        curveSegments: 8
      });
      g.translate(0, 0, -d / 2 + 0.015);
      b.add(nx(g), c, p, [0, 0, 0], [1, 1, 1], 0, 0, 0.06);
    };
  // the radio in your hand
  const rb = new Build(8401);
  rb.mt = 1;
  rbox(rb, 0.46, 0.3, 0.13, 0.06, '#d8743a');
  rbox(rb, 0.4, 0.24, 0.02, 0.04, '#f0dcb0', [0, 0, 0.065]);
  for (let i = 0; i < 5; i++)
    rb.beam([-0.16, -0.07 + i * 0.035, 0.082], [-0.02, -0.07 + i * 0.035, 0.082], 0.008, '#4a3426');
  rb.cyl(0.045, 0.05, 0.03, '#3a2c24', 0.1, 0.03, 0.09, [Math.PI / 2, 0, 0], { seg: 22 });
  rb.box(0.15, 0.03, 0.012, '#ffe9a0', 0.1, -0.065, 0.08);
  rb.beam([0.1, -0.05, 0.09], [0.1, -0.08, 0.09], 0.004, '#c8321f');
  rb.beam([-0.17, 0.14, 0], [-0.3, 0.62, -0.05], 0.009, '#c9c5ba');
  rb.blob(0.018, '#c9c5ba', -0.3, 0.63, -0.05);
  rb.tube(
    [
      [-0.19, 0.14, 0],
      [-0.1, 0.24, 0],
      [0.1, 0.24, 0],
      [0.19, 0.14, 0]
    ],
    0.014,
    0.014,
    '#4a3426'
  );
  const set = mk(rb);
  // the tin: body, and a lid on a hinge
  const tb = new Build(8402);
  tb.mt = 4;
  rbox(tb, 0.62, 0.26, 0.42, 0.05, '#8f74c9', [0, 0.13, 0]);
  tb.mt = 1;
  for (const s of [-1, 1]) {
    tb.blob(0.045, '#ffd23c', s * 0.09, 0.14, 0.215, [1.1, 0.8, 0.3], { vary: 0 });
    tb.blob(0.016, '#17101c', s * 0.09, 0.14, 0.228, [0.6, 1.6, 0.3], { vary: 0 });
  }
  tb.box(0.56, 0.02, 0.36, '#2a2030', 0, 0.255, 0);
  const tin = mk(tb),
    lb = new Build(8403);
  lb.mt = 4;
  rbox(lb, 0.65, 0.07, 0.45, 0.03, '#a98be0', [0, 0.035, 0.21]);
  lb.mt = 1;
  lb.box(0.09, 0.05, 0.02, '#d9cfae', 0, 0.01, 0.445);
  const lid = mk(lb);
  // a spade somebody made: half a broom, a flattened tin, and a lot of wire
  const pb = new Build(8406);
  pb.mt = 2;
  pb.tube(
    [
      [0, 0, 0],
      [0.006, -0.2, 0.004],
      [-0.004, -0.46, -0.004]
    ],
    0.02,
    0.017,
    '#9a6a40',
    { per: 3 }
  );
  pb.beam([-0.075, 0.005, 0], [0.075, -0.005, 0.004], 0.019, '#86593a', { seg: 9 });
  pb.mt = 5;
  for (let i = 0; i < 4; i++)
    pb.cyl(0.027, 0.027, 0.016, i % 2 ? '#3f8f88' : '#e0c890', 0, -0.05 - i * 0.017, 0, [0.1 * (i - 1), 0, 0.12]);
  pb.mt = 4;
  {
    const S = new THREE.Shape();
    S.moveTo(-0.085, -0.42);
    S.bezierCurveTo(-0.1, -0.52, -0.09, -0.6, -0.012, -0.665);
    S.bezierCurveTo(0.075, -0.61, 0.1, -0.52, 0.08, -0.415);
    S.lineTo(0.03, -0.4);
    S.lineTo(-0.035, -0.405);
    const g = new THREE.ExtrudeGeometry(S, {
        depth: 0.012,
        bevelSize: 0.003,
        bevelThickness: 0.003,
        bevelSegments: 1,
        curveSegments: 6
      }),
      a = g.attributes.position;
    for (let i = 0; i < a.count; i++) a.setZ(i, a.getZ(i) - 0.006 + (a.getX(i) / 0.09) ** 2 * 0.022);
    pb.add(nx(g), '#c9583a', [0, 0, 0], [0, 0, 0], [1, 1, 1], 0, 0, 0.1);
  }
  for (let i = 0; i < 3; i++)
    pb.cyl(0.026, 0.026, 0.01, '#a9a49a', 0, -0.405 - i * 0.02, 0.002, [0.15 - 0.1 * i, 0, 0]);
  const spade = mk(pb);
  // loose soil where each one lies, and clods that fly
  const sb = new Build(8404);
  sb.mt = 3;
  for (let i = 0; i < 15; i++) {
    const a = i * 2.4,
      r = Math.sqrt(i / 15) * 0.55;
    sb.blob(
      0.17 + (i % 4) * 0.035,
      ['#5a3d2a', '#6d4a30', '#4d3423'][i % 3],
      Math.cos(a) * r,
      0.02 + (1 - r) * 0.09,
      Math.sin(a) * r,
      [1, 0.55, 1],
      { vary: 0.14, rough: 0.2 }
    );
  }
  const heap = new THREE.InstancedMesh(sb.finish().geo, mat, spots.length),
    cb = new Build(8405);
  cb.mt = 3;
  cb.blob(0.07, '#5f4029', 0, 0, 0, [1, 0.8, 1.1], { vary: 0.15, rough: 0.3 });
  const CN = small ? 16 : 30,
    clod = new THREE.InstancedMesh(cb.finish().geo, mat, CN),
    fly = Array.from({ length: CN }, () => ({ p: V(0, -99, 0), v: V(), t: 9 }));
  for (const m of [heap, clod]) {
    m.frustumCulled = false;
    m.userData.always = true;
    m.castShadow = true;
    scene.add(m);
  }
  let on = false,
    sig = 0,
    near = null,
    beat = 0,
    hiss = null,
    gain = null,
    dig = null,
    ci = 0,
    k = 0,
    air = 0;
  const done = i => (G().tins || []).includes(i),
    own = () => X.owns();
  const sound = v => {
    const T = snd.tap;
    if (!T.A || !T.out) return;
    if (!hiss) {
      const n = T.A.sampleRate * 2,
        b = T.A.createBuffer(1, n, T.A.sampleRate),
        d = b.getChannelData(0);
      for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (0.6 + 0.4 * Math.sin(i / 2900));
      hiss = T.A.createBufferSource();
      hiss.buffer = b;
      hiss.loop = true;
      const f = T.A.createBiquadFilter();
      f.type = 'bandpass';
      f.frequency.value = 2300;
      f.Q.value = 0.8;
      gain = T.A.createGain();
      gain.gain.value = 0;
      hiss.connect(f).connect(gain).connect(T.out);
      hiss.start();
    }
    gain.gain.setTargetAtTime(v, T.A.currentTime, 0.08);
  };
  const sl = V(),
    sr = V(),
    sd = V(),
    fling = V();
  const clods = (p, n, dir = null) => {
      for (let i = 0; i < n; i++) {
        const o = fly[ci++ % CN],
          a = Math.random() * 6.3,
          s = 0.8 + Math.random() * 1.6;
        o.p.set(p.x, p.y + 0.1, p.z);
        if (dir)
          o.v
            .set(Math.cos(a) * 0.5, 2 + Math.random() * 1.6, Math.sin(a) * 0.5)
            .addScaledVector(dir, 1 + Math.random() * 1.4);
        else o.v.set(Math.cos(a) * s, 2.2 + Math.random() * 2, Math.sin(a) * s);
        o.t = 0;
      }
    },
    TUNE = [4, 7, 9, 7, 4, 2, 4, 9];
  return {
    spots,
    get on() {
      return on;
    },
    get sig() {
      return sig;
    },
    get near() {
      return near;
    },
    get digging() {
      return !!dig;
    },
    toggle() {
      if (!own()) {
        say('You have no radio yet. Burukat FM plays by the Blaze Bar.', 4);
        return;
      }
      if (!kids.on) {
        say('Only the kids can carry the radio.', 4);
        return;
      }
      on = !on;
      snd.note(on ? 5 : 2, 0.05);
      if (on && !G().told.radio) {
        G().told.radio = 1;
        say('Turn slowly. When the hiss becomes a song, walk that way.', 6);
      }
    },
    at() {
      for (const s of spots)
        if (!done(s.i) && !dig) {
          const d = Math.hypot(me.p.x - s.x, me.p.z - s.z);
          if (d < 1.7 && Math.abs(me.p.y - s.y) < 2.6) return s;
        }
      return null;
    },
    dig(s) {
      if (dig) return;
      // down on one knee first, and close enough to reach it
      const d = Math.max(0.2, Math.hypot(me.p.x - s.x, me.p.z - s.z));
      dig = { s, n: 0, t: -0.35, up: 0, h: 1, x: (me.p.x - s.x) / d, z: (me.p.z - s.z) / d, age: 0 };
      kids.act('dig', { at: sd.set(s.x, s.y + 0.12, s.z) });
    },
    tick(dt, T, go) {
      if (!kids.on) on = false;
      const left = spots.filter(s => !done(s.i));
      near = null;
      let want = 0;
      if (on) {
        const aims = left.map(s => ({ x: s.x, z: s.z }));
        const tw = X.tower?.();
        if (tw) aims.push(tw);
        let best = 1e9;
        for (const s of aims) {
          const d = Math.hypot(s.x - me.p.x, s.z - me.p.z);
          if (d < best) {
            best = d;
            near = s;
          }
        }
        if (near) {
          const a = Math.atan2(-(near.x - me.p.x), -(near.z - me.p.z)) - me.yaw,
            f = Math.pow(Math.max(0, Math.cos(a) * 0.5 + 0.5), 5);
          want = cl(best < 2.5 ? 1 : (0.28 + 0.72 * Math.pow(cl(1 - best / 95), 1.3)) * (0.08 + 0.92 * f));
        }
      }
      sig += (want - sig) * damp(6, dt);
      const quiet = !go;
      sound(on && !quiet ? 0.05 * (1 - sig) + 0.004 : 0);
      if (on && go) {
        beat -= dt;
        if (beat <= 0) {
          beat = 0.62 - 0.4 * sig;
          if (sig > 0.16) {
            snd.note(TUNE[k++ % TUNE.length], 0.012 + 0.06 * sig, 0.5);
          }
        }
      }
      if (dig) {
        const s = dig.s;
        dig.t += dt;
        me.v.multiplyScalar(1 - damp(14, dt));
        dig.age += dt;
        {
          const r = 0.52 * kids.tall,
            k = damp(7, dt) * sm(1.2 - dig.age);
          me.p.x += (s.x + dig.x * r - me.p.x) * k;
          me.p.z += (s.z + dig.z * r - me.p.z) * k;
        }
        dig.h += (1 - dig.n * 0.24 - dig.h) * damp(12, dt);
        if (dig.toss > 0 && (dig.toss -= dt) <= 0) {
          const f = kids.face;
          clods(
            sd.set(s.x, s.y + 0.1, s.z),
            9,
            fling.set(-Math.cos(f) * 1 - Math.sin(f) * 0.25, 0, Math.sin(f) * 1 - Math.cos(f) * 0.25)
          );
        }
        if (dig.n < 3 && dig.t > 0.42) {
          dig.t = 0;
          dig.n++;
          dig.toss = 0.11;
          kids.puffs.puff('earth', s, 7, 0.9, 2);
          kids.puffs.puff('dust', s, 3, 0.5, 0.4);
          snd.thud ? snd.thud(0.4) : snd.snap(0.25);
        } else if (dig.n === 3) {
          dig.up += dt;
          if (dig.up > 0.75 && !dig.pop) {
            dig.pop = 1;
            const g = G();
            (g.tins ||= []).push(s.i);
            snd.chord([2, 4, 7, 9], 0.07, 0.08);
            X.pay(V(s.x, s.y + 0.7, s.z), 12);
            const n = g.tins.length;
            say(`\u201c${s.note}\u201d`, 7);
            if (n === spots.length) {
              (g.own ||= []).push('phones');
              setTimeout(() => say('That was the last tin. There are headphones in it, in your size.', 7), 7200);
            }
            X.tell('tin');
            X.store();
          }
          if (dig.up > 4.2) dig = null;
        }
      }
      for (const o of fly)
        if (o.t < 1.4) {
          o.t += dt;
          o.v.y -= 9.5 * dt;
          o.p.addScaledVector(o.v, dt);
          const g = W.heightAt(o.p.x, o.p.z) + 0.03;
          if (o.p.y < g) {
            o.p.y = g;
            o.v.multiplyScalar(0.2);
          }
        }
    },
    show(dt, T) {
      const b = el('#radio'),
        vis = on && kids.on;
      if (b.classList.contains('on') !== vis) b.classList.toggle('on', vis);
      if (vis) {
        b.style.setProperty('--s', sig.toFixed(3));
        const t =
          sig > 0.93 && near && near.hum
            ? 'Look up'
            : sig > 0.9
              ? 'Dig here'
              : sig > 0.55
                ? 'Very close'
                : sig > 0.25
                  ? 'A song, far away'
                  : near
                    ? 'Only hiss. Turn around.'
                    : 'Nothing but hiss tonight';
        if (b._t !== t) b.lastChild.textContent = b._t = t;
      }
      air += ((vis && !me.aim ? 1 : 0) - air) * damp(10, dt);
      set.visible = air > 0.03 && kids.kid.m.visible;
      if (set.visible) {
        X.hand(10, set.position);
        const f = kids.st.face;
        set.position.x += Math.sin(f) * 0.05 * kids.tall;
        set.position.z += Math.cos(f) * 0.05 * kids.tall;
        set.position.y -= 0.03 * kids.tall;
        set.rotation.set(-0.5 + Math.sin(T * 9) * 0.02 * sig, f + Math.PI, 0.1, 'YXZ');
        set.scale.setScalar(0.42 * kids.tall * sm(air));
      }
      spots.forEach((s, i) => {
        const gone = done(i) && !(dig && dig.s === s),
          d = Math.hypot(me.p.x - s.x, me.p.z - s.z);
        s.seen += ((d < 9 && (on || s.seen > 0.5) ? 1 : 0) - s.seen) * damp(3, dt);
        const w = gone ? 0 : sm(s.seen),
          h = dig && dig.s === s ? dig.h : 1,
          wob = on && d < 3.5 ? 1 + Math.sin(T * 11) * 0.03 : 1;
        heap.setMatrixAt(
          i,
          m4.compose(
            tmp.set(s.x, s.y - 0.02, s.z),
            q.setFromAxisAngle(UP, i * 1.9),
            t2.set(w * (1.3 - 0.3 * h) * wob || 1e-5, w * h * wob || 1e-5, w * (1.3 - 0.3 * h) * wob || 1e-5)
          )
        );
      });
      heap.instanceMatrix.needsUpdate = true;
      fly.forEach((o, i) => {
        const s = sm((1.4 - o.t) * 4);
        clod.setMatrixAt(i, m4.compose(o.p, q.setFromEuler(e.set(o.t * 7 + i, i, o.t * 5)), t2.setScalar(s || 1e-5)));
      });
      clod.instanceMatrix.needsUpdate = true;
      // the spade: both hands hold it, then it stands in the heap until you get up
      const A = kids.acts.S,
        digs = dig && kids.acts.name === 'dig' && kids.kid;
      spade.visible = !!digs && A.t > 0.12 && A.t < 5;
      if (spade.visible) {
        X.hand(10, sr);
        X.hand(7, sl);
        const z = kids.tall / 1.75,
          f = kids.face,
          near = sm((A.t - 0.3) / 0.15),
          rest = sm((A.t - 1.78) / 0.25) * (1 - sm((A.t - 4.6) / 0.3));
        sd.copy(sl)
          .sub(sr)
          .normalize()
          .lerp(t2.set(Math.sin(f) * 0.3, -1, Math.cos(f) * 0.3).normalize(), 1 - near)
          .normalize();
        // the blade is always on the far side, never at his own knee
        const fw = sd.x * Math.sin(f) + sd.z * Math.cos(f);
        if (fw < 0.3) sd.addScaledVector(t2.set(Math.sin(f), 0, Math.cos(f)), 0.3 - fw).normalize();
        spade.position.copy(sr);
        q.setFromUnitVectors(t2.set(0, -1, 0), sd);
        spade.quaternion.copy(q).multiply(q.setFromAxisAngle(UP, f));
        if (rest > 0) {
          spade.position.lerp(
            tmp.set(
              dig.s.x - Math.cos(f) * 0.5,
              dig.s.y + 0.46 * z + Math.sin(rest * Math.PI) * 0.12,
              dig.s.z + Math.sin(f) * 0.5
            ),
            rest
          );
          spade.quaternion.slerp(q.setFromEuler(e.set(0.12, f + 0.4, 0.2, 'YXZ')), rest);
        }
        spade.scale.setScalar(z * sm((A.t - 0.12) / 0.12) * sm((5 - A.t) / 0.2) || 1e-4);
      }
      const open = dig && dig.n === 3;
      tin.visible = lid.visible = !!open;
      if (open) {
        const s = dig.s,
          u = sm(dig.up / 0.5),
          out = sm((4.2 - dig.up) * 2.5),
          a = Math.atan2(me.p.x - s.x, me.p.z - s.z);
        tin.position.set(s.x, s.y - 0.35 + u * 0.4 + Math.sin(u * Math.PI) * 0.22, s.z);
        tin.rotation.y = a;
        tin.scale.setScalar(Math.max(0.001, out * 1.15));
        const o = sm((dig.up - 0.6) / 0.4);
        tmp.set(0, 0.26, -0.21).applyAxisAngle(UP, a).multiplyScalar(tin.scale.x);
        lid.position.copy(tin.position).add(tmp);
        lid.rotation.set(-1.9 * o, a, 0, 'YXZ');
        lid.scale.copy(tin.scale);
      }
    },
    count: () => (G().tins || []).length
  };
}
