// Fishing and the fish fry. An Oola kid taught the hungry forest kidz to wait, then net the flatfish; that night there was a bonfire.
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
// name, smallest and largest in cm, how hard it pulls, how often, what the dish does, and how long for
export const FISH = {
  flat: { n: 'Flatfish', cm: [18, 44], pull: 0.5, w: 5, dish: 'Fried flatfish', fx: 'fast', say: 'Quick feet' },
  moon: { n: 'Moon carp', cm: [25, 60], pull: 0.62, w: 4, dish: 'Moon carp soup', fx: 'glow', say: 'Bright light' },
  koi: { n: 'Ember koi', cm: [22, 52], pull: 0.7, w: 3, dish: 'Ember koi on a stick', fx: 'jump', say: 'High jumps' },
  perch: {
    n: 'Lantern perch',
    cm: [12, 30],
    pull: 0.45,
    w: 4,
    dish: 'Lantern perch in leaves',
    fx: 'call',
    say: 'Fireflies find you'
  },
  eel: { n: 'Bayou eel', cm: [40, 95], pull: 0.85, w: 2.4, dish: 'Smoked bayou eel', fx: 'caps', say: 'Double caps' },
  gar: {
    n: 'Grandfather gar',
    cm: [90, 170],
    pull: 1,
    w: 1,
    dish: 'Grandfather stew',
    fx: 'all',
    say: 'Everything at once'
  },
  shoe: { n: 'One left sneaker', junk: 4, w: 1.1, pull: 0.2 },
  tin: { n: 'Sealed tin of Burukatz', junk: 12, w: 0.8, pull: 0.3 }
};
const KINDS = Object.keys(FISH).filter(k => !FISH[k].junk),
  LAST = 120;
export function makeFish(X) {
  const { scene, W, snd, me, kids, say, small } = X,
    G = X.G,
    tmp = V(),
    t2 = V(),
    q = new THREE.Quaternion(),
    m4 = new THREE.Matrix4();
  // a fish: an oval drawn from nose to tail, painted vertex by vertex
  const body = o => {
    const N = small ? 26 : 46,
      M = small ? 14 : 24,
      P = [],
      K = [],
      c = new THREE.Color(),
      at = (u, a) => {
        const r = Math.pow(Math.sin(Math.PI * Math.pow(cl(u, 0.004, 0.996), o.nose)), o.fat),
          x = (u - 0.5) * o.L + 0,
          y = Math.sin(a) * r * o.H * (Math.sin(a) < 0 ? 0.85 : 1) + 0.03 * r + (o.S ? 0 : 0),
          z = Math.cos(a) * r * o.W;
        return [x, y, z];
      },
      quad = (A, B, C, D, ca, cb, cc, cd) => {
        P.push(...A, ...B, ...C, ...A, ...C, ...D);
        K.push(ca, cb, cc, ca, cc, cd);
      };
    const col = (u, a) => c.set(o.col(u, a)).clone();
    for (let i = 0; i < N; i++)
      for (let j = 0; j < M; j++) {
        const u = i / N,
          v = (i + 1) / N,
          a = (j / M) * 6.2832,
          b = ((j + 1) / M) * 6.2832;
        quad(at(u, a), at(u, b), at(v, b), at(v, a), col(u, a), col(u, b), col(v, b), col(v, a));
      }
    const fin = (pts, root, cf) => {
      const c1 = new THREE.Color(cf[0]),
        c2 = new THREE.Color(cf[1]);
      for (let i = 0; i < pts.length - 1; i++) {
        const r = root[i] || root[root.length - 1],
          s = root[i + 1] || root[root.length - 1];
        for (const k of [0, 1]) {
          const z = k ? -0.006 : 0.006,
            f = p => [p[0], p[1], (p[2] || 0) + z];
          const A = [f(r), f(s), f(pts[i + 1]), f(pts[i])];
          k ? quad(A[3], A[2], A[1], A[0], c2, c2, c1, c1) : quad(...A, c1, c1, c2, c2);
        }
      }
    };
    const T = -o.L / 2,
      h = o.tail || 0.2;
    fin(
      [
        [T - h, h * 1.1],
        [T - h * 0.82, h * 0.55],
        [T - h * 0.62, 0],
        [T - h * 0.82, -h * 0.55],
        [T - h, -h * 1.1]
      ].map(p => [p[0], p[1]]),
      [
        [T + 0.05, 0.035],
        [T + 0.03, 0.02],
        [T + 0.02, 0],
        [T + 0.03, -0.02],
        [T + 0.05, -0.035]
      ],
      o.fin
    );
    const top = u => at(u, Math.PI / 2),
      bot = u => at(u, -Math.PI / 2),
      D = o.dorsal || [0.32, 0.72, 0.1];
    const S = 9;
    fin(
      Array.from({ length: S }, (_, i) => {
        const u = D[0] + ((D[1] - D[0]) * i) / (S - 1),
          p = top(u);
        return [p[0] - 0.05, p[1] + D[2] * Math.sin(((i + 0.6) / S) * Math.PI) * (1 + 0.2 * (i % 2))];
      }),
      Array.from({ length: S }, (_, i) => top(D[0] + ((D[1] - D[0]) * i) / (S - 1))),
      o.fin
    );
    fin(
      Array.from({ length: 6 }, (_, i) => {
        const p = bot(0.25 + i * 0.05);
        return [p[0] - 0.05, p[1] - D[2] * 0.8 * Math.sin(((i + 0.7) / 6) * Math.PI)];
      }),
      Array.from({ length: 6 }, (_, i) => bot(0.25 + i * 0.05)),
      o.fin
    );
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
    g.computeVertexNormals();
    const b = new Build(8300);
    b.mt = 1;
    b.add(g, '#ffffff', [0, 0, 0], [0, 0, 0], [1, 1, 1], 0, 0, 0);
    for (const s of [-1, 1]) {
      const e = at(0.86, s > 0 ? 0.5 : Math.PI - 0.5);
      b.blob(0.032 * (o.eye || 1), '#f4e7b6', ...e, [1, 1, 0.6], { vary: 0, rough: 0 });
      b.blob(0.02 * (o.eye || 1), '#120e10', e[0] + 0.004, e[1], e[2] + s * 0.014, [1, 1, 0.6], { vary: 0, rough: 0 });
    }
    const geo = b.finish().geo,
      a = geo.attributes.color;
    K.forEach((k, i) => a.setXYZ(i, k.r, k.g, k.b));
    return geo;
  };
  const spots = (u, a, k, f) => Math.sin(u * k + Math.sin(a * 2) * 1.7) * Math.sin(a * f + u * k * 0.6);
  const LOOK = {
    flat: {
      L: 0.72,
      H: 0.3,
      W: 0.055,
      nose: 0.95,
      fat: 0.62,
      tail: 0.16,
      dorsal: [0.12, 0.88, 0.07],
      fin: ['#8a6a48', '#c9a574'],
      col: (u, a) => (spots(u, a, 21, 3) > 0.45 ? '#e0a95c' : spots(u, a, 13, 2) > 0.5 ? '#5f4a35' : '#96764f')
    },
    moon: {
      L: 0.8,
      H: 0.2,
      W: 0.12,
      nose: 0.85,
      fat: 0.7,
      tail: 0.22,
      fin: ['#8fb4c9', '#e9f4f6'],
      col: (u, a) =>
        Math.sin(a) > 0.55
          ? '#4f6f8c'
          : Math.sin(a) < -0.4
            ? '#f2f0e4'
            : Math.sin(u * 60) * Math.sin(a * 14) > 0.3
              ? '#d7e6ea'
              : '#a5c2cf'
    },
    koi: {
      L: 0.8,
      H: 0.18,
      W: 0.125,
      nose: 0.85,
      fat: 0.66,
      tail: 0.26,
      fin: ['#f4d9c0', '#ff9a55'],
      col: (u, a) => (spots(u, a, 11, 2) > 0.12 ? '#e8501f' : spots(u, a, 17, 3) > 0.62 ? '#2a1a18' : '#f7e9d8')
    },
    perch: {
      L: 0.58,
      H: 0.19,
      W: 0.09,
      nose: 0.9,
      fat: 0.68,
      tail: 0.16,
      dorsal: [0.3, 0.74, 0.15],
      fin: ['#d86a2a', '#ffc45e'],
      eye: 1.35,
      col: (u, a) =>
        Math.sin(u * 34) > 0.35 && Math.sin(a) > -0.3 ? '#3f5a34' : Math.sin(a) < -0.35 ? '#ffe2a0' : '#d7a63a'
    },
    eel: {
      L: 1.45,
      H: 0.085,
      W: 0.075,
      nose: 0.62,
      fat: 0.38,
      tail: 0.1,
      dorsal: [0.05, 0.7, 0.05],
      fin: ['#4a5a45', '#7d9468'],
      eye: 0.8,
      col: (u, a) => (Math.sin(a) < -0.3 ? '#c9c48c' : spots(u, a, 40, 2) > 0.4 ? '#2c3a2e' : '#566b4a')
    },
    gar: {
      L: 1.7,
      H: 0.17,
      W: 0.13,
      nose: 0.58,
      fat: 0.6,
      tail: 0.24,
      dorsal: [0.14, 0.3, 0.14],
      fin: ['#8a5a3a', '#c98b52'],
      col: (u, a) =>
        u > 0.9 ? '#7c7050' : Math.sin(a) < -0.35 ? '#e7dcb4' : spots(u, a, 30, 4) > 0.5 ? '#33402f' : '#7d8455'
    }
  };
  const mat = W.lit,
    mk = g => {
      const m = new THREE.Mesh(g, mat);
      m.visible = false;
      m.frustumCulled = false;
      m.userData.always = true;
      m.castShadow = true;
      scene.add(m);
      return m;
    },
    made = {},
    mesh = id => (made[id] ||= mk(LOOK[id] ? body(LOOK[id]) : junk(id)));
  const junk = id => {
    const b = new Build(8310);
    b.mt = 1;
    if (id === 'shoe') {
      b.blob(0.17, '#b8342c', -0.1, 0.1, 0, [1.05, 0.85, 0.72], { vary: 0.1, rough: 0.2 });
      b.blob(0.15, '#b8342c', 0.16, 0.05, 0, [1.35, 0.62, 0.72], { vary: 0.1, rough: 0.2 });
      for (const [x, r] of [
        [-0.14, 0.13],
        [-0.02, 0.125],
        [0.1, 0.13],
        [0.22, 0.14]
      ])
        b.blob(r, '#eee4d0', x, -0.045, 0, [1.05, 0.42, 0.86], { vary: 0.04, rough: 0.05 });
      b.cyl(0.085, 0.095, 0.05, '#2a1512', -0.13, 0.235, 0, [0, 0, 0.1], { seg: 20 });
      for (let i = 0; i < 3; i++)
        b.beam([0.02 + i * 0.07, 0.17 - i * 0.035, -0.07], [0.02 + i * 0.07, 0.17 - i * 0.035, 0.07], 0.012, '#f6efdf');
    } else {
      b.cyl(0.2, 0.2, 0.3, '#b79be6', 0, 0, 0, [0, 0, 0], { seg: 34 });
      b.cyl(0.205, 0.205, 0.03, '#c9c3b4', 0, 0.15, 0, [0, 0, 0], { seg: 34 });
      b.cyl(0.205, 0.205, 0.03, '#c9c3b4', 0, -0.15, 0, [0, 0, 0], { seg: 34 });
      for (const s of [-1, 1]) {
        b.blob(0.05, '#ffd23c', s * 0.07, 0.02, 0.19, [1, 0.75, 0.4], { vary: 0, rough: 0 });
        b.blob(0.018, '#16101c', s * 0.07, 0.02, 0.212, [0.6, 1.5, 0.4], { vary: 0, rough: 0 });
      }
    }
    return b.finish().geo;
  };
  // ---- rod, line, bob
  const SEG = 12,
    LN = 16,
    rodB = new Build(8320);
  rodB.mt = 2;
  rodB.cyl(1, 1, 1, '#a5743f', 0, 0, 0, [0, 0, 0], { seg: 10 });
  const rod = new THREE.InstancedMesh(rodB.finish().geo, mat, SEG),
    line = new THREE.InstancedMesh(
      new THREE.CylinderGeometry(1, 1, 1, 5),
      new THREE.MeshBasicMaterial({ color: '#d9e6e2', transparent: true, opacity: 0.55 }),
      LN
    );
  rod.name = 'rod';
  for (const m of [rod, line]) {
    m.frustumCulled = false;
    m.visible = false;
    m.userData.always = true;
    scene.add(m);
  }
  const bobB = new Build(8321);
  bobB.mt = 1;
  bobB.blob(0.085, '#d8352a', 0, 0.03, 0, [1, 1, 1], { vary: 0, rough: 0 });
  bobB.blob(0.082, '#f6efdf', 0, -0.02, 0, [1, 0.9, 1], { vary: 0, rough: 0 });
  bobB.cyl(0.011, 0.011, 0.15, '#2a1d16', 0, 0.14, 0);
  const bob = mk(bobB.finish().geo);
  const stick = (m, i, a, b, r) => {
    t2.copy(b).sub(a);
    const l = Math.max(0.001, t2.length());
    q.setFromUnitVectors(UP, t2.divideScalar(l));
    m.setMatrixAt(i, m4.compose(tmp.copy(a).add(b).multiplyScalar(0.5), q, t2.set(r, l * 1.04, r)));
  };
  let hands = '',
    fed = null;
  const S = { mode: '', t: 0, id: null, got: 0, strain: 0, pull: 0, next: 1, cm: 0, bend: 0, k: 0 },
    tip = V(),
    hand = V(),
    at = V(),
    from = V(),
    shade = { p: V(), a: 0 };
  let held = false,
    look = 0,
    near = null,
    buff = null;
  const el = s => document.querySelector(s);
  addEventListener('keydown', e => {
    if (e.code === 'KeyE' && !e.repeat && S.mode) {
      held = true;
      press();
    }
  });
  addEventListener('keyup', e => {
    if (e.code === 'KeyE') held = false;
  });
  addEventListener('mousedown', e => {
    if (e.button === 0 && S.mode && document.pointerLockElement) {
      held = true;
      press();
    }
  });
  addEventListener('mouseup', () => (held = false));
  {
    const b = el('#act');
    b.addEventListener('pointerdown', e => {
      if (!S.mode) return;
      b.setPointerCapture(e.pointerId);
      held = true;
      press();
    });
    for (const t of ['pointerup', 'pointercancel']) b.addEventListener(t, () => (held = false));
  }
  addEventListener('blur', () => (held = false));
  const deep = (x, z) => W.heightAt(x, z) < -0.42 && W.below(x, 4, z).y < 0.12 && !W.collide(tmp.set(x, 0.4, z), 0.25);
  const end = () => {
    me.front = null;
    S.mode = '';
    held = false;
    if (S.id) mesh(S.id).visible = false;
    S.id = null;
  };
  function choose() {
    const g = G(),
      have = g.fish || {},
      pool = me.p.z > 55,
      W2 = Object.entries(FISH).map(([id, f]) => [
        id,
        f.w *
          (id === 'flat' && pool ? 3 : 1) *
          (id === 'gar' ? (KINDS.filter(k => have[k]).length > 3 ? 2 : 0.3) : have[id] || f.junk ? 1 : 1.7)
      ]);
    let r = Math.random() * W2.reduce((s, w) => s + w[1], 0);
    for (const [id, w] of W2) if ((r -= w) <= 0) return id;
    return 'flat';
  }
  function press() {
    if (S.mode === 'wait') {
      S.mode = 'in';
      S.t = 0;
      snd.splash(0.15);
    } else if (S.mode === 'bite') {
      S.mode = 'reel';
      S.t = 0;
      S.got = 0.25;
      S.strain = 0.2;
      S.pull = 0;
      S.next = 0.9;
      snd.splash(0.6);
      snd.note(6, 0.07);
    }
  }
  const has = k => !!buff && (buff.fx === k || buff.fx === 'all');
  const api = {
    S,
    FISH,
    KINDS,
    has,
    get on() {
      return !!S.mode;
    },
    get buff() {
      return buff;
    },
    set held(v) {
      held = v;
    },
    press,
    end,
    // the water in front of your feet, if there is any worth a cast
    get water() {
      return near;
    },
    get label() {
      return S.mode === 'bite'
        ? 'Now!'
        : S.mode === 'reel'
          ? S.pull > 0
            ? 'Let it run!'
            : 'Hold to reel it in'
          : S.mode === 'show'
            ? 'Nice one'
            : 'Wait for it';
    },
    cast() {
      if (!near || !kids.on) return;
      at.copy(near);
      S.mode = 'cast';
      S.t = 0;
      S.id = null;
      kids.act('cast', { at: V(at.x, at.y + 0.6, at.z) });
      X.face(Math.atan2(-(at.x - me.p.x), -(at.z - me.p.z)));
      snd.flap(0.3);
      if (!G().told.fish) {
        G().told.fish = 1;
        say(
          X.touch
            ? 'Wait until the bob goes under, then press and hold the button.'
            : 'Wait until the bob goes under, then press and hold E.',
          6
        );
      }
    },
    basket: () => Object.entries(G().basket || {}).filter(e => e[1] > 0),
    eat(id) {
      const g = G(),
        f = FISH[id];
      if (!(g.basket?.[id] > 0)) return;
      g.basket[id]--;
      (g.ate ||= []).includes(id) || g.ate.push(id);
      fed = id;
      buff = { fx: f.fx, t: LAST, say: f.say };
      snd.munch(0.7);
      snd.chord([2, 5, 7, 9], 0.06, 0.1);
      if (g.ate.length === KINDS.length && !g.told.fry) {
        g.told.fry = 1;
        X.pay(V(me.p.x, me.p.y + 0.6, me.p.z), 20);
        say('Every dish there is. That was a proper fish fry.', 6);
      }
      X.tell('cook');
      X.dress();
      X.store();
    },
    tick(dt, T, go) {
      if (buff && go) {
        buff.t -= dt;
        if (buff.t <= 0) {
          buff = null;
          X.dress();
        }
      }
      const free = go && kids.on && X.free();
      look -= dt;
      if (!S.mode && look <= 0) {
        look = 0.25;
        near = null;
        if (free && Math.hypot(me.v.x, me.v.z) < 0.6 && kids.hop.mode === 'ground' && kids.st.wade < 0.25) {
          const a = me.yaw,
            sx = -Math.sin(a),
            sz = -Math.cos(a);
          for (const d of [4.5, 5.5, 3.6, 6.5])
            for (const k of [0, 0.3, -0.3]) {
              if (near) break;
              const x = me.p.x + (sx * Math.cos(k) - sz * Math.sin(k)) * d,
                z = me.p.z + (sz * Math.cos(k) + sx * Math.sin(k)) * d;
              if (deep(x, z) && deep(x + 0.6, z) && deep(x - 0.6, z) && deep(x, z + 0.6)) near = V(x, 0.02, z);
            }
        }
      }
      if (S.mode && (!free || (S.mode !== 'show' && Math.hypot(X.stick().x, X.stick().y) > 0.3))) {
        if (S.mode === 'reel') say('You walked off, and it got away.', 2.5);
        end();
      }
      S.k += ((S.mode && S.mode !== 'show' ? 1 : 0) - S.k) * damp(9, dt);
      if (!S.mode) return;
      S.t += dt;
      if (S.mode === 'cast' && S.t > 0.9) {
        S.mode = 'wait';
        S.t = 0;
        S.next = 2 + Math.random() * 4.5;
        S.nib = 1 + Math.floor(Math.random() * 3);
        snd.splash(0.4);
        X.ripple(at.x, at.z);
        S.id = choose();
        const a = Math.random() * 6.3;
        shade.p.set(at.x + Math.cos(a) * 4, -0.3, at.z + Math.sin(a) * 4);
        shade.a = 0;
      } else if (S.mode === 'wait') {
        if (S.t > S.next) {
          if (S.nib-- > 0) {
            S.t = 0;
            S.next = 0.7 + Math.random() * 1.3;
            S.dip = 1;
            snd.drip ? snd.drip(0.3) : snd.splash(0.12);
            X.ripple(at.x, at.z);
          } else {
            S.mode = 'bite';
            S.t = 0;
            snd.splash(0.55);
            snd.note(9, 0.06, 0.3);
            X.ripple(at.x, at.z);
          }
        }
      } else if (S.mode === 'bite' && S.t > 0.95) {
        say('Too slow. It took the bait and left.', 2.5);
        S.mode = 'in';
        S.t = 0;
        S.id = null;
      } else if (S.mode === 'reel') {
        const f = FISH[S.id];
        S.next -= dt;
        if (S.next <= 0) {
          if (S.pull > 0) {
            S.pull = 0;
            S.next = 1.1 + Math.random() * 1.3 - f.pull * 0.4;
          } else {
            S.pull = 1;
            S.next = 0.55 + Math.random() * 0.5 + f.pull * 0.35;
            snd.splash(0.45);
            X.ripple(at.x, at.z);
          }
        }
        const p = S.pull;
        S.got += (held ? (p ? 0.03 : 0.34 - f.pull * 0.12) : p ? -0.07 : -0.05) * dt;
        S.strain = cl(S.strain + (held ? (p ? 0.75 + f.pull * 0.55 : 0.1) : -0.9) * dt, 0, 1.01);
        const side = Math.sin(T * 2.2) * (p ? 1.6 : 0.5) * dt;
        const dx = at.x - me.p.x,
          dz = at.z - me.p.z,
          L = Math.hypot(dx, dz),
          want = 1.6 + (1 - cl(S.got)) * 4,
          r = (want - L) * damp(2, dt);
        const nx = at.x + (dx / L) * r - (dz / L) * side,
          nz = at.z + (dz / L) * r + (dx / L) * side;
        if (W.heightAt(nx, nz) < -0.1) {
          at.x = nx;
          at.z = nz;
        }
        if (Math.random() < dt * (p ? 7 : 2)) X.ripple(at.x, at.z);
        if (held && Math.random() < dt * 11) snd.note(p ? 1 : 3, 0.012, 0.08);
        if (S.strain >= 1) {
          snd.snap(0.6);
          say('The line snapped! Let go when it pulls.', 3);
          S.mode = 'in';
          S.t = 0;
          S.id = null;
        } else if (S.got <= 0) {
          say('It shook loose. Keep reeling when it rests.', 3);
          S.mode = 'in';
          S.t = 0;
          S.id = null;
        } else if (S.got >= 1) {
          S.mode = 'show';
          S.t = 0;
          from.copy(at).setY(0.1);
          snd.splash(0.8);
          snd.chord([2, 4, 7, 9], 0.07, 0.08);
          const g = G();
          if (f.junk) {
            say(`${f.n}. Well, it is worth ${f.junk} caps.`, 4);
          } else {
            const s = Math.pow(Math.random(), 1.4);
            S.cm = Math.round(f.cm[0] + (f.cm[1] - f.cm[0]) * s);
            const h = (g.fish ||= {})[S.id],
              best = !h || S.cm > h.best;
            g.fish[S.id] = { n: (h?.n || 0) + 1, best: Math.max(h?.best || 0, S.cm) };
            (g.basket ||= {})[S.id] = (g.basket[S.id] || 0) + 1;
            say(`${f.n}, ${S.cm} cm${!h ? '. Your first!' : best ? '. Your biggest yet!' : '.'}`, 4);
            X.caught?.(S.id, S.cm);
          }
          X.store();
        }
      } else if (S.mode === 'in' && S.t > 0.55) end();
      else if (S.mode === 'show' && S.t > 2.7) {
        const f = FISH[S.id];
        if (f.junk) X.pay(V(me.p.x, me.p.y + 0.9, me.p.z), f.junk);
        else if (!G().told.fry1) {
          G().told.fry1 = 1;
          say('Cook it at a campfire, and see what it does.', 5);
        }
        end();
      }
    },
    // after the kid has moved
    show(dt, T, camera) {
      const on = S.k > 0.02 && kids.on,
        b = el('#reel'),
        rl = S.mode === 'reel';
      if (b.classList.contains('on') !== rl) b.classList.toggle('on', rl);
      if (rl) {
        b.style.setProperty('--g', S.got.toFixed(3));
        b.style.setProperty('--s', S.strain.toFixed(3));
        b.classList.toggle('pull', S.pull > 0);
      }
      if (kids.acts && S.mode !== hands && !kids.seat) {
        // the kid and the rod belong together: waiting, pulling, and holding it up
        const now = S.mode;
        if (now === 'wait' && !(hands === 'cast' && kids.acts.name === 'cast' && kids.acts.S.t < 0.9)) {
          kids.act('rod', { hold: () => S.mode === 'wait' || S.mode === 'bite' });
          hands = now;
        } else if (now !== 'wait') {
          hands = now;
          if (now === 'reel') kids.act('reel', { hold: () => S.mode === 'reel' });
          else if (now === 'show') kids.act('show', { hold: () => S.mode === 'show' && S.t < 1.9 });
        }
      }
      rod.visible = on;
      // (once the fish is in his hands, line and float are wound up with the rod)
      const wound = S.mode === 'show' ? 1 - sm(S.t / 0.2) : 1;
      line.visible = bob.visible = on && !!S.mode && wound > 0.02;
      bob.scale.setScalar(Math.max(0.02, wound));
      if (on) {
        X.hand(7, hand);
        const a = me.yaw,
          k = kids.tall / 1.5,
          sw = S.mode === 'cast' ? Math.sin(cl(S.t / 0.5) * Math.PI) * 0.5 : 0,
          bend =
            S.mode === 'reel'
              ? 0.35 + S.strain * 0.6 + Math.sin(T * 31) * 0.04 * S.pull
              : S.mode === 'bite'
                ? 0.5
                : 0.05;
        S.bend += (bend - S.bend) * damp(11, dt);
        const ya = a - 0.5 * sm(S.k),
          d0 = 0,
          el0 = 0.8 + sw - S.bend * 0.15,
          L = 2.1 * k * sm(S.k),
          d = V(-Math.sin(ya), 0, -Math.cos(ya)),
          // swung back it leans out to his left, clear of his head
          up = UP.clone()
            .add(V(Math.cos(kids.st.face), 0, -Math.sin(kids.st.face)).multiplyScalar(sw * 0.9))
            .normalize(),
          pts = [];
        // the wrist turns so that the handle lies along the closed hand
        kids.sticks[0].d.copy(d).multiplyScalar(Math.cos(el0)).addScaledVector(up, Math.sin(el0)).normalize();
        kids.sticks[0].to = S.mode === 'show' ? 0 : 1;
        const grip = hand.clone().addScaledVector(kids.sticks[0].d, -0.3 * k);
        for (let i = 0; i <= SEG; i++) {
          const u = i / SEG,
            e = el0 - S.bend * u * u * 1.3,
            prev = pts[i - 1];
          pts.push(
            prev
              ? prev
                  .clone()
                  .addScaledVector(d, (Math.cos(e) * L) / SEG)
                  .addScaledVector(up, (Math.sin(e) * L) / SEG)
              : grip
          );
        }
        // whatever he does with it, it goes past his head and not through it
        const kid = kids.kid,
          b4 = kid?.R?.bones[4];
        if (b4) {
          const C = V(0, 3.62, 0.12).applyMatrix4(b4).applyMatrix4(kid.m.matrixWorld),
            rad = 0.98 * kid.h,
            w = C.clone().sub(hand),
            dir = pts[4].clone().sub(hand).normalize(),
            far = w.length(),
            on0 = w.dot(dir) / far,
            // (a hand that is nearer than that: straight past, and a little away from him)
            least = far > rad ? Math.asin(rad / far) : Math.PI / 2 + cl((rad - far) / rad, 0, 0.5),
            now = Math.acos(cl(on0, -1, 1));
          if (now < least) {
            const Q = new THREE.Quaternion().setFromAxisAngle(w.cross(dir).normalize(), least - now);
            for (const p of pts) p.sub(hand).applyQuaternion(Q).add(hand);
            kids.sticks[0].d.applyQuaternion(Q);
          }
        }
        for (let i = 0; i < SEG; i++) stick(rod, i, pts[i], pts[i + 1], 0.03 * k * (1 - (i / SEG) * 0.8));
        rod.instanceMatrix.needsUpdate = true;
        tip.copy(pts[SEG]);
        if (S.mode) {
          let bx = at.x,
            by = 0.03,
            bz = at.z;
          if (S.mode === 'cast') {
            const u = sm((S.t - 0.32) / 0.55);
            bob.position.lerpVectors(tip, at, u);
            bob.position.y += Math.sin(u * Math.PI) * 1.6;
          } else if (S.mode === 'in' || S.mode === 'show') {
            const u = sm(S.t / 0.5);
            bob.position.lerpVectors(at, tip, u);
          } else {
            S.dip = (S.dip || 0) * (1 - damp(6, dt));
            by =
              0.03 +
              Math.sin(T * 2.3) * 0.015 -
              S.dip * 0.12 -
              (S.mode === 'bite' ? 0.22 : S.mode === 'reel' ? 0.1 : 0);
            bob.position.set(bx, by, bz);
          }
          bob.rotation.set(Math.sin(T * 1.7) * 0.14 + (S.dip || 0) * 0.5, 0, Math.cos(T * 1.3) * 0.14);
          const sag = S.mode === 'reel' || S.mode === 'bite' ? 0.05 : 0.55,
            B = bob.position,
            p0 = V(),
            p1 = V();
          for (let i = 0; i < LN; i++) {
            const f = (u, o) => {
              o.lerpVectors(tip, B, u);
              o.y -= Math.sin(u * Math.PI) * sag;
              return o;
            };
            stick(line, i, f(i / LN, p0), f((i + 1) / LN, p1), 0.0055);
          }
          line.instanceMatrix.needsUpdate = true;
        }
      }
      // what is eaten is held in both hands, and gets less with every bite
      if (fed) {
        const m = mesh(fed),
          A = kids.acts?.S,
          eats = kids.acts?.name === 'eat' && !S.mode;
        if (eats) {
          X.hand(7, tmp);
          X.hand(10, t2);
          const bites = [0.45, 0.81, 1.17].reduce((n, t) => n + sm((A.t - t) / 0.12), 0);
          m.position.lerpVectors(tmp, t2, 0.5);
          m.rotation.set(0.25, kids.st.face + Math.PI / 2, 0);
          m.scale.setScalar(
            Math.max(0.001, kids.tall * 0.24 * sm(A.t / 0.2) * (1 - bites * 0.3) * sm((1.45 - A.t) / 0.15))
          );
          m.visible = true;
        }
        if (!eats || A.t > 1.5) {
          if (!S.id) m.visible = false;
          if (A && !eats) fed = null;
        }
      }
      // the fish: a shape coming up to the bait, and then the one over your head
      if (S.id && S.mode) {
        const m = mesh(S.id);
        if (S.mode === 'show') {
          const u = sm(S.t / 0.55),
            k = kids.tall * (0.78 + (FISH[S.id].cm ? (S.cm / FISH[S.id].cm[1]) * 0.4 : 0)) * 0.62;
          {
            X.hand(7, tmp);
            X.hand(10, t2);
            tmp.add(t2).multiplyScalar(0.5);
            const f = kids.st.face,
              near0 = LOOK[S.id] ? 0.06 : 0.1;
            tmp.x += Math.sin(f) * near0;
            tmp.z += Math.cos(f) * near0;
            tmp.y += 0.05 * kids.tall + Math.sin(T * 3) * 0.01;
          }
          // it comes round him, broadside on, and never through him: the way is a turn about his head that ends in front of it
          const s = k * sm((2.7 - S.t) * 5),
            b4 = kids.kid?.R?.bones?.[4],
            C = b4
              ? V(0, 3.62, 0.12).applyMatrix4(b4).applyMatrix4(kids.kid.m.matrixWorld)
              : V(me.p.x, me.p.y + 0.3 * kids.tall, me.p.z),
            B = m.geometry.boundingBox || (m.geometry.computeBoundingBox(), m.geometry.boundingBox),
            look = LOOK[S.id],
            h = kids.kid?.h || 0,
            // it rolls over on the way: how far it reaches up, and how far towards him, right now
            roll = (1 - u) * 7,
            ry = (B.max.y - B.min.y) * 0.5 * s,
            rz = (look ? look.W * 1.06 : (B.max.z - B.min.z) * 0.5) * s,
            tallNow = Math.hypot(ry * Math.cos(roll), rz * Math.sin(roll)),
            wideNow = Math.hypot(ry * Math.sin(roll), rz * Math.cos(roll)),
            a0 = Math.atan2(from.x - C.x, from.z - C.z),
            a1 = Math.atan2(tmp.x - C.x, tmp.z - C.z),
            // a fish lies with its belly on both palms; they are a little under the spot between the hands
            lie = look ? look.H * 0.85 * s - 0.115 : 0,
            y = from.y + (tmp.y + lie - from.y) * u + Math.sin(u * Math.PI) * 1.2;
          let turn = Math.atan2(Math.sin(a1 - a0), Math.cos(a1 - a0));
          // the short way round, and no change of mind while he turns to you
          if (S.t > 0.05 && S.turn !== undefined) turn += Math.round((S.turn - turn) / (Math.PI * 2)) * Math.PI * 2;
          S.turn = turn;
          const a = a0 + turn * u,
            r0 = Math.hypot(from.x - C.x, from.z - C.z),
            r1 = Math.hypot(tmp.x - C.x, tmp.z - C.z),
            // his mask is flat in front and wide at the sides
            off = a - kids.st.face,
            front = sm(Math.cos(off) * 2 - 1),
            over = Math.max(0, Math.abs(y - C.y) - tallNow) / (1.3 * h || 1),
            clear = over < 1 ? (1.02 + (0.71 - 1.02) * front) * h * Math.sqrt(1 - over * over) + wideNow : 0,
            r = Math.max(r0 + (r1 - r0) * u, clear);
          m.position.set(C.x + Math.sin(a) * r, y, C.z + Math.cos(a) * r);
          m.name = 'catch';
          m.rotation.order = 'YXZ';
          m.rotation.set(
            roll,
            a - Math.atan2(Math.sin(off), Math.cos(off)) * 0.25 * u * u * u + Math.sin(S.t * 2) * 0.06 * u,
            Math.sin(T * 13) * 0.12 * Math.exp(-S.t)
          );
          m.scale.setScalar(Math.max(0.001, s));
          m.visible = true;
          const w = (me.front = Math.atan2(camera.position.x - me.p.x, camera.position.z - me.p.z)),
            D = Math.atan2(Math.sin(w - kids.st.face), Math.cos(w - kids.st.face));
          kids.st.face += D * damp(7, dt);
        } else {
          m.visible = S.mode === 'wait' || S.mode === 'bite' || S.mode === 'reel';
          if (m.visible) {
            const near1 = S.mode === 'wait' ? 1.1 : 0.25,
              dx = at.x - shade.p.x,
              dz = at.z - shade.p.z,
              L = Math.hypot(dx, dz);
            shade.p.x += (dx / Math.max(L, 0.1)) * Math.min(L - near1, 2.4) * damp(1.6, dt);
            shade.p.z += (dz / Math.max(L, 0.1)) * Math.min(L - near1, 2.4) * damp(1.6, dt);
            m.position.set(shade.p.x, -0.26, shade.p.z);
            m.rotation.set(0, Math.atan2(-dz, dx) + Math.sin(T * (S.pull ? 15 : 5)) * 0.2, 0);
            m.scale.setScalar(0.75);
          }
        }
      }
    }
  };
  return api;
}
