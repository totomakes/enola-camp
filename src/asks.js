// The mosslings by the fire always want something. Small favours, three at a time, and a lantern berry to carry before it goes out.
import * as THREE from 'three';
import { Build } from './models.js';
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z),
  cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)),
  sm = t => {
    t = cl(t);
    return t * t * (3 - 2 * t);
  },
  damp = (k, dt) => 1 - Math.exp(-k * dt);
// id, what it listens for, how many, what they say, short form for the notebook, caps
export const ASKS = [
  ['pots', 'pot', 8, 'Pots are too loud when it rains. Break eight for us?', 'Smash 8 pots', 10],
  ['fish', 'fish', 2, 'We like the smell of the water. Catch us two fish. You can keep them.', 'Catch 2 fish', 10],
  [
    'ada',
    'relic',
    1,
    'Somebody should say hello to Ada. She is too big to come over.',
    'Visit the big Ada doll',
    10,
    'ada'
  ],
  [
    'berry1',
    'berry',
    1,
    'This lantern berry is for Centro. Run, it will not glow for long.',
    'Carry a lantern berry to Centro',
    20,
    'centro'
  ],
  [
    'high',
    'high',
    1,
    'What does it look like from up there? Stand on something tall and tell us.',
    'Stand on something taller than a house',
    12
  ],
  ['eyes', 'eye', 3, 'Painted eyes keep looking at us. Make three of them blink.', 'Hit 3 painted eyes', 15],
  [
    'cook',
    'cook',
    1,
    'We heard about the fish fry. Cook one thing and eat it where we can see.',
    'Cook a fish at a campfire',
    10
  ],
  [
    'long',
    'long',
    1,
    'How long is the longest fish? Longer than this stick? It is a 50 cm stick.',
    'Catch a fish longer than 50 cm',
    20
  ],
  ['tin', 'tin', 2, 'Something rattles under the ground. Dig up two tins.', 'Dig up 2 tins', 15],
  ['glide', 'glide', 1, 'We cannot fly. Hang in the air for six seconds and think of us.', 'Glide for 6 seconds', 12],
  [
    'berry2',
    'berry',
    1,
    'One more berry, a far one. Tiki is waiting at the end of the field.',
    'Carry a lantern berry to Tiki',
    30,
    'tiki'
  ],
  ['moss', 'moss', 1, 'One of us is still hiding. Please find them before breakfast.', 'Find another mossling', 20]
];
export function makeAsks(X) {
  const { scene, W, snd, me, kids, say, small } = X,
    G = X.G,
    tmp = V(),
    by = Object.fromEntries(ASKS.map(a => [a[0], a])),
    S = () => {
      const g = G();
      return (g.ask ||= { on: [], n: {}, done: [] });
    };
  const b = new Build(8450),
    N = small ? 20 : 32;
  b.mt = 1;
  b.add(
    (g => (g.index ? g.toNonIndexed() : g))(
      new THREE.LatheGeometry(
        new THREE.SplineCurve(
          [
            [0, -0.3],
            [0.14, -0.28],
            [0.27, -0.12],
            [0.28, 0.06],
            [0.18, 0.22],
            [0.05, 0.28],
            [0, 0.28]
          ].map(p => new THREE.Vector2(...p))
        ).getPoints(20),
        N
      )
    ),
    '#ff9a3c',
    [0, 0, 0],
    [0, 0, 0],
    [1, 1, 1],
    0,
    1,
    0.05
  );
  for (let i = 0; i < 5; i++) {
    const a = i * 1.257;
    b.blob(0.13, '#5f8a3a', Math.cos(a) * 0.13, 0.27, Math.sin(a) * 0.13, [1.2, 0.22, 0.7], { vary: 0.1 });
  }
  b.tube(
    [
      [0, 0.26, 0],
      [0.03, 0.36, 0.02],
      [0.1, 0.42, 0.03]
    ],
    0.022,
    0.012,
    '#4f6e30'
  );
  const berry = new THREE.Mesh(b.finish().geo, W.lit);
  berry.visible = false;
  berry.frustumCulled = false;
  berry.userData.always = true;
  scene.add(berry);
  let run = null,
    hang = 0,
    tall = 0,
    k = 0;
  const fill = () => {
    const s = S();
    for (const a of ASKS) {
      if (s.on.length >= 3) break;
      if (s.done.includes(a[0]) || s.on.includes(a[0])) continue;
      if (a[1] === 'moss' && (G().moss || []).length >= X.total) {
        s.done.push(a[0]);
        continue;
      }
      if (a[1] === 'eye' && (G().eyes || []).length > X.eyes - 3) {
        s.done.push(a[0]);
        continue;
      }
      if (a[1] === 'tin' && (G().tins || []).length > 8) {
        s.done.push(a[0]);
        continue;
      }
      s.on.push(a[0]);
    }
    return s;
  };
  const finish = a => {
    const s = S();
    s.on = s.on.filter(i => i !== a[0]);
    s.done.push(a[0]);
    X.pay(V(me.p.x, me.p.y + 0.6, me.p.z), a[5]);
    snd.chord([2, 4, 7, 11], 0.07, 0.09);
    const all = s.done.length >= ASKS.length;
    if (all) {
      (G().own ||= []).push('sprout');
      say('That was every favour. The mosslings grew you a hat. It is at the mask stall.', 8);
    } else say(`Favour done: ${a[4].toLowerCase()}. The mosslings by the fire have more.`, 5);
    X.store();
  };
  const api = {
    get carrying() {
      return run;
    },
    get count() {
      return S().done.length;
    },
    total: ASKS.length,
    by,
    fill,
    list: () => S().on.map(i => ({ a: by[i], n: S().n[i] || 0 })),
    tell(type, who) {
      const s = S();
      for (const id of [...s.on]) {
        const a = by[id];
        if (a[1] !== type || (a[6] && a[6] !== who)) continue;
        s.n[id] = (s.n[id] || 0) + 1;
        if (s.n[id] >= a[2]) finish(a);
      }
    },
    caught(id, cm) {
      api.tell('fish');
      if (cm >= 50) api.tell('long');
    },
    take(id) {
      const a = by[id],
        to = X.giant(a[6]);
      if (!to) return;
      const d = Math.hypot(to.x - me.p.x, to.z - me.p.z);
      run = { a, to, left: (d / 6.8) * 2 + 8, all: (d / 6.8) * 2 + 8 };
      snd.chord([4, 7], 0.06, 0.1);
      say(`Take it to ${to.n}. The light points the way.`, 5);
    },
    tick(dt, T, go) {
      if (!go) return;
      const s = S();
      if (kids.on && kids.hop.mode === 'glide') {
        hang += dt;
        if (hang > 6) {
          hang = -99;
          api.tell('glide');
        }
      } else hang = 0;
      if (
        kids.on &&
        s.on.includes('high') &&
        kids.hop.mode === 'ground' &&
        me.p.y - kids.tall - Math.max(0, W.heightAt(me.p.x, me.p.z)) > 4.2
      ) {
        tall += dt;
        if (tall > 0.6) api.tell('high');
      } else tall = 0;
      if (run) {
        run.left -= dt * (kids.st.wade > 0.5 ? 2.5 : 1);
        if (!kids.on) run.left = -1;
        const d = Math.hypot(run.to.x - me.p.x, run.to.z - me.p.z);
        if (d < run.to.r) {
          const a = run.a;
          run = null;
          api.tell('berry', a[6]);
        } else if (run.left <= 0) {
          run = null;
          snd.no();
          say('The berry went dark. They have another one by the fire.', 5);
        }
      }
    },
    show(dt, T) {
      k += ((run ? 1 : 0) - k) * damp(7, dt);
      berry.visible = k > 0.03 && kids.on;
      if (berry.visible) {
        X.hand(10, berry.position);
        X.hand(7, tmp);
        if (me.aim) berry.position.lerp(tmp, 0.5);
        berry.position.y += 0.12 * kids.tall;
        berry.rotation.set(Math.sin(T * 5) * 0.08, T * 0.6, 0);
        berry.scale.setScalar(0.62 * sm(k) * (run ? 0.75 + (0.25 * run.left) / run.all : 1));
      }
    },
    draw(dot, T) {
      if (!run) return;
      const L = run.left / run.all,
        f = 0.55 + 0.45 * L + Math.sin(T * (22 - 12 * L)) * 0.12 * (1 - L);
      dot(berry.position, 1.5 * f, 1, 0.62, 0.22, 0.5 * f);
      const dx = run.to.x - me.p.x,
        dz = run.to.z - me.p.z,
        d = Math.hypot(dx, dz);
      for (let i = 0; i < 6; i++) {
        const u = 1.6 + ((T * 2.2 + i) % 6) * 1.1;
        if (u > d) continue;
        dot(
          tmp.set(me.p.x + (dx / d) * u, me.p.y + 0.1 + Math.sin(u * 1.3 + T) * 0.12, me.p.z + (dz / d) * u),
          0.32,
          1,
          0.7,
          0.3,
          Math.sin(Math.min(1, (u - 1.6) / 6.6) * Math.PI) * 0.9
        );
      }
    }
  };
  return api;
}
