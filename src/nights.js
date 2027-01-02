// What there is to do in Ripio after bedtime. Lie down in anybody's bed and you get their dream. Six records are lost in the yard, and the pink player on the deck plays every one you bring home. There is a heap of mattresses, a row of tins to knock down, and something cold to drink.
import * as THREE from 'three';
import { Build } from './models.js';
import { on, rope, tire, WOODS } from './kit.js';
import { bed, disc } from './bunks.js';
import { TINT } from './streets.js';
import { makeRecords } from './records.js';
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z),
  damp = (k, dt) => 1 - Math.exp(-k * dt),
  cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)),
  sm = t => {
    t = cl(t);
    return t * t * (3 - 2 * t);
  },
  TAU = Math.PI * 2;
// id, name, what it does, caps, how long
export const DRINKS = [
  ['run', 'Cold mango', 'You run half as fast again.', 8, 30],
  ['jump', 'Mango and soda', 'Every jump goes half as high again.', 10, 45],
  ['glow', 'Mango with fireflies in it', 'You light far more of the dark. Do not chew.', 10, 60],
  ['luck', 'Sticky mango', 'Bottle caps stick to you: twice as many of them.', 15, 60]
];
// id, name, caps, what they look like
export const LIGHTS = [
  ['warm', 'The ones they came with', 0, 'Yellow, like every kitchen window.'],
  ['rose', 'Dipped in beetroot', 20, 'Pink, and a bit sticky.'],
  ['sea', 'Painted with pond water', 20, 'Green, the way a swamp looks at night.'],
  ['party', 'One of each', 45, 'Every bulb another colour. Free once all six records are home.']
];
// name, colour of the label, a hint, what it sounds like. The music itself is in records.js, in the same order
export const DISCS = [
  [
    'Rust lullaby',
    '#c8503a',
    'Somebody fell asleep to it. It is still by the bed.',
    'A slow waltz for a music box, with a soft guitar under it.'
  ],
  [
    'Catwalk two-step',
    '#3f7f8a',
    'Left up on the catwalk, where the wind turns it.',
    'A walking bass, brushes, and a clarinet up to no good.'
  ],
  [
    'Seven o\u2019clock at the gate',
    '#d8a63a',
    'The round table still has one on it.',
    'Somebody whistles on the way home. Everybody else claps.'
  ],
  [
    'Static, side B',
    '#8a5a7c',
    'Burukat FM never gives anything back.',
    'Slow, late and a little dusty. Good with the lights low.'
  ],
  [
    'Higher, higher',
    '#7d9860',
    'Above the mattresses, for whoever bounces highest.',
    'A steel pan that keeps climbing. Jump along.'
  ],
  [
    'Ten tins',
    '#2f5f78',
    'The prize at the tin stall. Knock down ten.',
    'A banjo, a horn, and tins hit on purpose for once.'
  ]
];
const PILE = { x: 242, z: -52.2, r: 1.55, h: 0.98 },
  RINGS = [3.2, 5, 7, 9.2],
  PRIZE = 11.2,
  GR = 23,
  ALLEY = 25,
  NEED = 10;
export const NIGHTKEEP = [
  [PILE.x, PILE.z],
  [PILE.x + 2, PILE.z],
  [PILE.x - 2, PILE.z],
  [PILE.x, PILE.z + 2],
  [PILE.x, PILE.z - 2]
];
export function makeNights(X, rip, junk) {
  const { scene, W, snd, me, kids, say, small } = X,
    G = X.G,
    tmp = V(),
    t2 = V(),
    music = makeRecords(snd, small),
    st = () => {
      const r = junk.state();
      r.discs ||= [];
      r.bulbs ||= [];
      r.bulb ||= 'warm';
      return r;
    },
    mesh = (fn, seed) => {
      Build.lite = small;
      const b = new Build(seed);
      b.mt = 5;
      fn(b);
      const q = b.finish(),
        m = new THREE.Mesh(q.geo, W.lit);
      Build.lite = false;
      rip.spare(m.geometry);
      m.castShadow = true;
      m.userData.always = m.userData.casts = true;
      m.frustumCulled = false;
      m.col = q.col;
      return m;
    };
  let ready = false,
    at = [],
    stand = null,
    slings = null,
    packs = null,
    sip = null,
    play = null,
    alley = null,
    tins = [],
    pile = null,
    air = 0,
    edge = 9,
    held = false,
    combo = 0,
    squash = 0,
    sq = 0,
    got = [],
    nap = null,
    cam = 0,
    late = 0,
    shot = null,
    beam = null,
    spin = null,
    veil = null,
    note = 0;
  const dark = k => {
    if (!veil) {
      veil = document.createElement('div');
      veil.setAttribute('aria-hidden', 'true');
      veil.style.cssText =
        'position:fixed;inset:0;background:#04090c;opacity:0;pointer-events:none;z-index:1;transition:opacity 1.3s cubic-bezier(.45,0,.2,1)';
      document.body.append(veil);
      void veil.offsetWidth;
    }
    veil.style.opacity = k;
  };
  function heap(b) {
    const C = [
      ['#efe6d2', ['#c8503a', '#3f6f5a']],
      ['#3f7f8a', ['#efe6d2', '#d8a63a']],
      ['#d8a63a', ['#8a5a7c', '#3f6f5a']],
      ['#8a5a7c', ['#efe6d2', '#d8a63a']]
    ];
    for (const [x, z, a, r] of [
      [-0.7, 0, 0, 0],
      [0.7, 0.05, 0.05, 0],
      [0, -0.55, 1.5, 1],
      [0.05, 0.5, 1.62, 1],
      [-0.3, 0, 0.2, 2],
      [0.55, 0.05, -0.15, 2],
      [0, 0, 0.8, 3]
    ]) {
      b.mt = 5;
      on(b, [x, r * 0.235, z], a, () => {
        b.box(1.25, 0.2, 2.1, C[(r + (x > 0 ? 1 : 0)) % 4][0], 0, 0.1, 0, [0, 0, 0], { bevel: 0.07, vary: 0.05 });
        for (const s of [-0.45, -0.15, 0.15, 0.45])
          for (const t of [-0.8, -0.4, 0, 0.4, 0.8]) b.blob(0.028, C[(r + 1) % 4][1][0], s, 0.205, t, [1, 0.5, 1]);
        for (const k of [0.03, 0.17])
          b.tube(
            [
              [-0.6, k, -1.03],
              [0.6, k, -1.03],
              [0.6, k, 1.03],
              [-0.6, k, 1.03],
              [-0.6, k, -1.03]
            ],
            0.016,
            0.016,
            C[(r + 2) % 4][1][1],
            { per: 1 }
          );
      });
    }
  }
  function mast(b) {
    b.mt = 2;
    for (const q of [-1, 1]) {
      b.cyl(0.07, 0.11, 12.6, '#6d5239', q * 2.5, 6.3, -0.3, [0, 0, q * 0.012], { seg: 10 });
      tire(b, q * 2.5, 0.14, -0.3, [Math.PI / 2, 0, 0], 0.42);
    }
    b.mt = 5;
    for (const h of RINGS) rope(b, [-2.45, h + 0.5, -0.3], [2.45, h + 0.5, -0.3], 0.28, 0.014, '#d9cfb8', 10);
    rope(b, [-2.4, PRIZE + 1, -0.3], [2.4, PRIZE + 1, -0.3], 0.25, 0.018, '#d9cfb8', 10);
    for (const [i, h] of RINGS.entries())
      for (const x of [-1.9, -1.25, 1.25, 1.9]) {
        const u = (x + 2.45) / 4.9,
          y = h + 0.5 - 0.28 * 4 * u * (1 - u);
        b.mt = 5;
        b.box(
          0.3,
          0.34,
          0.012,
          ['#c8503a', '#d8a63a', '#3f7f8a', '#8a5a7c'][(i + (x > 0 ? 1 : 0) + (Math.abs(x) > 1.5 ? 2 : 0)) % 4],
          x,
          y - 0.2,
          -0.3,
          [0, 0, 0.04],
          { vary: 0.05 }
        );
      }
    b.post(0.16, 12, 2.5, -0.3);
    b.post(0.16, 12, -2.5, -0.3);
  }
  const tinOf = c => b => {
    b.mt = 4;
    b.cyl(0.1, 0.1, 0.25, '#bdb6a8', 0, 0.125, 0, [0, 0, 0], { seg: 22 });
    b.mt = 7;
    b.cyl(0.103, 0.103, 0.16, c, 0, 0.125, 0, [0, 0, 0], { seg: 22 });
    b.blob(0.035, '#f4ead2', 0, 0.125, 0.1, [1, 1, 0.3]);
  };
  const loc = (o, x, y, z) =>
    V(o.x + x * Math.cos(o.a) + z * Math.sin(o.a), o.y + y, o.z + z * Math.cos(o.a) - x * Math.sin(o.a));
  function build() {
    ready = true;
    const S = rip.stand,
      one = k => S.find(o => o.k === k),
      near = (k, x, z) =>
        S.filter(o => o.k.startsWith(k)).sort((a, b) => Math.hypot(a.x - x, a.z - z) - Math.hypot(b.x - x, b.z - z))[0];
    const fs = near('food-stand', 294.6, -24);
    if (fs) stand = loc(fs, -0.8, 1.2, 1.9);
    const sl = one('hut-slings');
    if (sl) {
      slings = { o: sl, spot: loc(sl, 0.7, 1.3, 3.5) };
      const C = ['#c8402f', '#3f7f8a', '#d8a62e', '#7d9860', '#8a5a7c'];
      for (let i = 0; i < 9; i++) {
        const m = mesh(tinOf(C[i % 5]), 7600 + i),
          low = i < 5,
          p = loc(sl, low ? -0.35 + i * 0.53 : -1.1 + (i - 5) * 0.85, low ? 1.1 : 2.87, low ? 2.75 : 1.6);
        m.position.copy(p);
        scene.add(m);
        tins.push({ m, p, c: p.clone().setY(p.y + 0.13), up: 1, t: 0, v: V(), w: V() });
      }
    }
    const pk = one('hut-packs');
    if (pk) {
      packs = { o: pk, spot: loc(pk, 0.7, 1.3, 3.5), g: new THREE.Group() };
      packs.g.position.set(pk.x, pk.y, pk.z);
      packs.g.rotation.y = pk.a;
      for (const [i, id] of ['satchel', 'goggles', 'rocket'].entries()) {
        const m = X.model(id);
        if (!m) continue;
        m.position.set(-0.1 + i * 0.8, 1.42, 2.62);
        m.scale.setScalar(m.userData.s * 0.95);
        packs.g.add(m);
      }
      scene.add(packs.g);
    }
    const y = W.heightAt(PILE.x, PILE.z) - 0.03;
    pile = new THREE.Group();
    pile.position.set(PILE.x, y, PILE.z);
    pile.add(mesh(heap, 7620));
    scene.add(pile);
    const mm = mesh(mast, 7621);
    mm.position.copy(pile.position);
    scene.add(mm);
    pile.userData.mast = mm;
    pile.userData.y = y;
    W.addCol([
      { t: 1, x: PILE.x, z: PILE.z, w: 1.35, d: 1.35, y0: y - 1, y1: y + PILE.h },
      ...[-2.5, 2.5].map(q => ({ t: 0, x: PILE.x + q, z: PILE.z - 0.3, r: 0.16, y0: y - 1, y1: y + 12 }))
    ]);
    const B = rip.bunks,
      top = (x, z, h = 12) => W.below(x, h, z).y,
      walks = S.filter(o => o.k.startsWith('walk') && o.k !== 'walk-stairs' && o.k !== 'walk-lamp').sort(
        (a, b) => Math.hypot(b.x - 262, b.z + 53) - Math.hypot(a.x - 262, a.z + 53)
      ),
      rt = near('cable-spool', 252.8, -45.6),
      fm = near('radio-hut', 296.8, -90.8),
      H = B.house,
      wk = walks.find(o => top(o.x, o.z, 5) > 2) || walks[0];
    at = [
      loc(H, -3.55, 3.75, 0.9),
      wk ? V(wk.x, top(wk.x, wk.z, 5) + 0.8, wk.z) : null,
      rt ? V(rt.x, top(rt.x, rt.z, 4) + 0.7, rt.z) : null,
      fm ? V(294.2, W.heightAt(294.2, -92.4) + 1.25, -92.4) : null,
      V(PILE.x, y + PRIZE, PILE.z),
      null
    ];
    got = at.map((p, i) => {
      const m = mesh(b => disc(b, 0.36, DISCS[i][1]), 7640 + i);
      m.visible = false;
      if (p) m.position.copy(p);
      scene.add(m);
      return { i, p, m, k: 0 };
    });
    spin = mesh(b => disc(b, 0.22, '#c8503a'), 7650);
    spin.position.copy(B.deck).add(V(-0.05, 0.1, 0));
    spin.visible = false;
    scene.add(spin);
    X.again();
    TINT.set = st().bulb;
  }
  const take = o => {
    const s = st();
    if (s.discs.includes(o.i)) return;
    s.discs.push(o.i);
    snd.chord([0, 4, 7, 9, 12], 0.07, 0.08);
    X.pay(me.p.clone().setY(me.p.y + 0.6), 10);
    const n = s.discs.length;
    if (n === DISCS.length) {
      if (!s.bulbs.includes('party')) s.bulbs.push('party');
      say(
        `\u201c${DISCS[o.i][0]}\u201d. That is all six. The cat\u2019s counter gives you one bulb of every colour.`,
        7
      );
    } else
      say(
        `A record! \u201c${DISCS[o.i][0]}\u201d, ${n} of ${DISCS.length}.${n === 1 ? ' There is a pink player on the deck of the big house.' : ''}`,
        6
      );
    X.store();
    X.hud();
  };
  const api = {
    st,
    get spots() {
      return { stand, slings, packs };
    },
    get pile() {
      return pile;
    },
    get tins() {
      return tins;
    },
    get alley() {
      return alley;
    },
    get got() {
      return got;
    },
    get playing() {
      return play;
    },
    get combo() {
      return combo;
    },
    get sip() {
      return sip;
    },
    has: k => !!sip && sip.id === k,
    get left() {
      return sip ? Math.ceil(sip.t) : 0;
    },
    drink(id) {
      const d = DRINKS.find(q => q[0] === id);
      sip = { id, t: d[4], d };
      X.dress();
      snd.chord([4, 7, 9, 12], 0.07, 0.05);
      kids.wave();
      say(`${d[1]}. ${d[2]}`, 4);
    },
    lights(id) {
      const s = st();
      if (!s.bulbs.includes(id) && id !== 'warm') s.bulbs.push(id);
      s.bulb = TINT.set = id;
      snd.chord([2, 5, 9], 0.06, 0.07);
    },
    hints: () => DISCS.map((d, i) => (st().discs.includes(i) ? null : d[2])).filter(Boolean),
    play(i) {
      play = { i, n: -1 };
      music.play(i);
      spin.visible = true;
      snd.clunk(0.3);
    },
    music,
    hush() {
      play = null;
      music.stop();
      TINT.beat = 0;
      snd.clunk(0.3);
    },
    sleep(i) {
      if (nap) return;
      nap = { i, t: 0, f: 0 };
      kids.act('sleep', { hold: () => nap && nap.f < 2 });
      me.v.set(0, 0, 0);
      snd.chord([7, 4, 2, 0], 0.05, 0.32);
    },
    // from a corner of the room, so that you can see who is lying there
    view(c, dt) {
      // it stays for the stretch in the morning, unless you walk off
      if (nap) late = nap.f < 2 ? 0 : nap.t;
      else if (late) late = late > 2.7 || Math.hypot(me.v.x, me.v.z) > 0.5 ? 0 : late + dt;
      const on = (nap && nap.f < 2) || (late > 0 && late < 2.7);
      cam += ((on ? 1 : 0) - cam) * (1 - Math.exp(-(on ? 4.5 : 3) * dt));
      if (cam < 0.01) return (shot = null) || c;
      if (!shot) {
        const o = rip.bunks.beds[nap.i].lie;
        let best = -1;
        shot = { p: V(), l: o.p.clone() };
        for (let i = 0; i < 16; i++)
          for (const up of [1.5, 1.1]) {
            const a = o.a + (i / 16) * TAU,
              d = V(Math.sin(a), up * 0.62, Math.cos(a)).normalize();
            let l = 0.5;
            while (l < 3 && !W.collide(o.p.clone().addScaledVector(d, l), 0.22)) l += 0.1;
            const s = l + 0.5 * Math.cos(a - o.a) + 0.3 * Math.abs(Math.sin(a - o.a));
            if (s > best) {
              best = s;
              shot.p.copy(o.p).addScaledVector(d, Math.max(0.9, l - 0.15));
            }
          }
      }
      if (late && !kids.lie) shot.l.lerp(tmp.copy(me.p).setY(me.p.y + 0.2), damp(5, dt));
      const k = sm(cam);
      c.p.lerp(shot.p, k);
      c.l.lerp(shot.l, k);
      return c;
    },
    get asleep() {
      return !!nap;
    },
    start() {
      if (alley || !slings) return;
      alley = { t: ALLEY, n: 0, gold: 2 };
      for (const o of tins) {
        o.up = 1;
        o.t = 0;
      }
      snd.chord([0, 4, 7], 0.07, 0.1);
      say(`${X.touch ? 'Aim and let go' : 'Hold the mouse, aim and let go'}. Ten tins in ${ALLEY} seconds.`, 3.5);
    },
    *marks() {
      if (!ready || !kids.on) return;
      for (const o of tins)
        if (o.up > 0.9)
          yield [
            o.c,
            0.2,
            () => {
              if (!alley) {
                o.up = 0;
                o.t = 0;
                o.v.set((Math.random() - 0.5) * 2, 3, 0).add(tmp.copy(o.p).sub(me.p).setY(0).setLength(4));
                snd.tink(1);
                return;
              }
              alley.n++;
              o.up = 0;
              o.t = 0;
              o.v.set((Math.random() - 0.5) * 3, 3.4, 0).add(tmp.copy(o.p).sub(me.p).setY(0).setLength(5));
              snd.tink(1);
              snd.note(alley.n % 10, 0.07, 0.5);
              X.pop(o.c.clone());
              say(`${alley.n} ${alley.n === 1 ? 'tin' : 'tins'}. ${Math.ceil(alley.t)} s`, 0.9);
            }
          ];
    },
    see(see) {
      if (!ready || nap) return;
      const d2 = (p, r) => p && me.p.distanceToSquared(p) < r,
        B = rip.bunks;
      if (d2(stand, 90)) see(stand, 3.1, -0.2, { x: () => X.shop('bar'), say: 'Buy something cold', p: stand });
      if (slings && !alley && d2(slings.spot, 90))
        see(slings.spot, 3.3, 0.2, { x: () => X.shop('slings'), say: 'Look at the slings', p: slings.spot });
      if (packs && d2(packs.spot, 90))
        see(packs.spot, 3.3, 0.2, { x: () => X.shop('packs'), say: 'Look at the packs', p: packs.spot });
      if (d2(B.counter, 90))
        see(B.counter, 2.9, 0.2, { x: () => X.shop('lights'), say: 'Ask the cat about lights', p: B.counter });
      if (d2(B.deck, 40)) see(B.deck, 2.5, 0, { x: () => X.shop('discs'), say: 'Put a record on', p: B.deck });
      if (kids.on)
        for (const [i, b] of B.beds.entries())
          if (d2(b.p, 30))
            see(b.p, 2.9, st().slept?.includes(i) ? 1 : 0, {
              x: () => api.sleep(i),
              say: 'Lie down for a bit',
              p: b.p
            });
    },
    tick(dt, T, go) {
      if (!ready) {
        if (rip.bunks && rip.turn()) build();
        else return;
      }
      const s = st();
      if (sip) {
        sip.t -= dt;
        if (sip.t <= 0) {
          const w = sip.d[1];
          sip = null;
          X.dress();
          say(`The ${w.toLowerCase()} has worn off.`, 2.5);
        }
      }
      if (beam) {
        beam.t -= dt;
        if (beam.t <= 0 || me.p.distanceTo(beam.p) < 3) beam = null;
      }
      if (nap) {
        nap.t += dt;
        // you see yourself lie down before it gets dark
        if (!nap.f && nap.t > 0.55 && !kids.lie) kids.lie = rip.bunks.beds[nap.i].lie;
        if (!nap.f && nap.t > 0.75 && !nap.d) {
          nap.d = 1;
          dark(0.94);
        }
        // (the eyes open, you sit up with a stretch, and then it is down to the floor)
        if (nap.f === 2 && nap.t > 0.55) kids.lie = null;
        me.v.multiplyScalar(1 - damp(12, dt));
        if (!nap.f && nap.t > 1.5) {
          nap.f = 1;
          X.dream(nap.i);
          (s.slept ||= []).includes(nap.i) || s.slept.push(nap.i);
          X.store();
        } else if (nap.f === 1 && nap.t > 1.7 && !X.open()) {
          nap.f = 2;
          nap.t = 0;
          dark(0);
          snd.chord([0, 2, 4, 7], 0.05, 0.16);
          nap.up = 1;
        } else if (nap.f === 2 && nap.up && nap.t > 0.4) {
          nap.up = 0;
          kids.act('stretch');
        } else if (nap.f === 2 && nap.t > 1.1) {
          nap = null;
          kids.lie = null;
        }
      }
      if (go)
        for (const o of got)
          if (o.p && !s.discs.includes(o.i) && tmp.copy(me.p).sub(o.p).lengthSq() < (o.i === 4 ? 4.4 : 2.9)) take(o);
      // the tins
      for (const o of tins) {
        if (o.up >= 1) continue;
        o.t += dt;
        if (o.up === 0) {
          if (o.t < 1.3) {
            o.v.y -= 13 * dt;
            o.m.position.addScaledVector(o.v, dt);
            const g = W.heightAt(o.m.position.x, o.m.position.z) + 0.1;
            if (o.m.position.y < g) {
              if (Math.abs(o.v.y) > 1) snd.tink(0.25);
              o.m.position.y = g;
              o.v.y *= -0.4;
              o.v.x *= 0.6;
              o.v.z *= 0.6;
            }
            o.m.rotation.x += dt * 9;
            o.m.rotation.z += dt * 6;
          } else {
            o.up = 0.01;
            o.t = 0;
          }
        } else {
          o.up = Math.min(1, o.up + dt * 2.6);
          o.m.position.copy(o.p);
          o.m.rotation.set(0, 0, 0);
          const e = sm(o.up);
          o.m.scale.setScalar(Math.max(0.001, e + 0.18 * Math.sin(e * Math.PI)));
        }
      }
      if (alley) {
        alley.t -= dt;
        if (!kids.on || me.p.distanceTo(slings.spot) > 15) {
          alley = null;
          say('The tins get bored without you.', 3);
        } else if (alley.t <= 0) {
          const n = alley.n,
            best = n > (s.tins || 0);
          if (best) s.tins = n;
          alley = null;
          X.pay(slings.spot.clone(), Math.min(20, n));
          if (n >= NEED && !s.discs.includes(5)) {
            take(got[5]);
          } else
            say(
              n >= NEED
                ? `${n} tins!${best ? ' Your best yet.' : ''}`
                : `${n} ${n === 1 ? 'tin' : 'tins'}. ${s.discs.includes(5) ? `Your best is ${s.tins || n}.` : `Ten of them win the record.`}`,
              4.5
            );
          X.tell('tin');
          X.store();
        }
      }
      // the mattresses. Land on them and they throw you back; jump as you land and they throw you higher
      const j = X.jump();
      if (j && !held) edge = 0;
      held = j;
      edge += dt;
      const y = pile.userData.y,
        dx = PILE.x - me.p.x,
        dz = PILE.z - me.p.z,
        r = Math.hypot(dx, dz),
        feet = me.p.y - kids.floor;
      if (kids.on && go && r < 4) {
        if (feet > y + PILE.h + 0.3) air += dt;
        if (r < PILE.r && air > 0.12 && feet <= y + PILE.h + 0.14) {
          const good = edge < 0.26;
          combo = good ? Math.min(5, combo + 1) : Math.max(0, combo - 1);
          air = 0;
          squash = 1;
          const hi = combo ? [0, 2.9, 4.9, 7, 9.3, 11.6][combo] : 1.3;
          kids.fling(Math.sqrt(2 * GR * hi));
          me.p.y += 0.03;
          snd.pop ? snd.pop(0.6) : snd.clunk(0.3);
          snd.note(Math.min(9, combo * 2), 0.08, 0.6);
          if (good) X.pop(me.p.clone().setY(feet));
          if (!s.told) {
            s.told = 1;
            say('Jump just as you land, and the mattresses throw you higher.', 5);
            X.store();
          }
          edge = 9;
          note = 0;
        } else if (feet <= y + PILE.h + 0.05 && r > PILE.r) {
          combo = 0;
          air = 0;
        }
        if (air > 0.05 && combo) {
          me.v.x += (dx * 1.6 - me.v.x) * damp(3, dt);
          me.v.z += (dz * 1.6 - me.v.z) * damp(3, dt);
        }
        for (let i = note; i < RINGS.length; i++)
          if (me.p.y > y + RINGS[i]) {
            note = i + 1;
            snd.tink(0.8);
            const k = `${i}`,
              t = performance.now() / 1000;
            if ((api.cool[k] ?? -99) < t - 40) {
              api.cool[k] = t;
              X.pay(me.p.clone(), 2 + i);
            }
          }
      } else {
        combo = 0;
        air = 0;
      }
      squash *= Math.exp(-5 * dt);
      // the record player
      if (play) {
        const d = me.p.distanceTo(rip.bunks.deck),
          n = music.tick(dt, cl(1 - (d - 6) / 70), Math.max(X.loud(), nap ? 0.6 : 0));
        TINT.beat = Math.max(0, TINT.beat - dt * 2.4);
        if (n >= 0 && n !== play.n) {
          play.n = n;
          TINT.beat = 1;
          TINT.n++;
        }
      }
    },
    cool: {},
    lost(more) {
      const s = st(),
        L = got
          .filter(o => o.p && !s.discs.includes(o.i))
          .map(o => o.p)
          .concat(more.filter(p => p.x > 190));
      return L.sort((a, b) => a.distanceTo(me.p) - b.distanceTo(me.p))[0] || null;
    },
    point(p) {
      beam = { p: p.clone(), t: 60 };
      say('There. Follow the light before it fades.', 4);
    },
    show(dt, T, eye) {
      if (!ready) return;
      const s = st();
      pile.visible = pile.userData.mast.visible = Math.hypot(PILE.x - eye.x, PILE.z - eye.z) < 75;
      sq += (squash - sq) * damp(22, dt);
      const k = sq * 0.3 * Math.cos(sq * 5);
      pile.scale.set(1 + k * 0.25, 1 - k, 1 + k * 0.25);
      const tv = slings && slings.spot.distanceTo(eye) < 48;
      for (const o of tins) o.m.visible = tv;
      if (packs) packs.g.visible = packs.spot.distanceTo(eye) < 45;
      for (const o of got) {
        o.m.visible = !!o.p && !s.discs.includes(o.i) && o.p.distanceTo(eye) < 60;
        if (!o.m.visible) continue;
        o.m.position.y = o.p.y + Math.sin(T * 1.7 + o.i) * 0.07;
        o.m.rotation.set(Math.PI / 2 - 0.25, 0, T * 1.3 + o.i);
      }
      spin.visible = rip.bunks.deck.distanceTo(eye) < 40 && (play || s.discs.length > 0);
      if (play) spin.rotation.y -= dt * 3.5;
    },
    draw(dot, T, eye) {
      if (!ready) return;
      const s = st();
      for (const o of got)
        if (o.m.visible) {
          const c = new THREE.Color(DISCS[o.i][1]);
          dot(o.m.position, 2.2, c.r + 0.3, c.g + 0.3, c.b + 0.3, 0.34 + 0.1 * Math.sin(T * 2 + o.i));
          for (let i = 0; i < 5; i++) {
            const a = T * 1.1 + i * 1.257;
            dot(tmp.set(Math.cos(a) * 0.6, Math.sin(a) * 0.6, 0).add(o.m.position), 0.17, 1, 0.9, 0.6, 0.7);
          }
        }
      if (play)
        for (let i = 0; i < 6; i++) {
          const u = (T * 0.28 + i / 6) % 1,
            c = [
              [1, 0.6, 0.5],
              [0.6, 1, 0.8],
              [1, 0.85, 0.4]
            ][i % 3];
          dot(
            tmp
              .copy(rip.bunks.deck)
              .add(
                t2.set(Math.sin(i * 2.4 + T * 0.7) * (0.3 + u), 0.4 + u * 2.3, Math.cos(i * 2.4 + T * 0.7) * (0.3 + u))
              ),
            0.36 * (1 - u),
            ...c,
            0.8 * Math.sin(u * Math.PI)
          );
        }
      if (sip) {
        const c = { run: [1, 0.6, 0.14], jump: [0.7, 1, 0.7], glow: [1, 0.95, 0.55], luck: [1, 0.8, 0.3] }[sip.id];
        for (let i = 0; i < 4; i++) {
          const u = (T * 0.7 + i / 4) % 1;
          dot(
            tmp.set(
              me.p.x + Math.cos(i * 2 + T * 2) * 0.5,
              me.p.y - 0.6 + u * 1.3,
              me.p.z + Math.sin(i * 2 + T * 2) * 0.5
            ),
            0.2 * (1 - u),
            ...c,
            (1 - u) * 0.8
          );
        }
      }
      if (pile.visible && combo > 1)
        for (let i = 0; i < combo * 2; i++) {
          const u = (T * 2 + i / combo / 2) % 1;
          dot(
            tmp.set(me.p.x + Math.sin(i * 2.4) * 0.3, me.p.y - 0.5 - u * 1.4, me.p.z + Math.cos(i * 2.4) * 0.3),
            0.3 * (1 - u),
            1,
            0.7 + 0.2 * (i % 2),
            0.4,
            (1 - u) * 0.7
          );
        }
      if (beam) {
        const k = Math.min(1, beam.t / 4, (60 - beam.t) * 0.8);
        for (let i = 0; i < 26; i++) {
          const u = (i / 26 + T * 0.06) % 1;
          dot(
            tmp.set(beam.p.x + Math.sin(u * 9 + T) * 0.25, beam.p.y + u * 26, beam.p.z + Math.cos(u * 9 + T) * 0.25),
            1.5 - u * 0.7,
            1,
            0.8,
            0.4,
            0.5 * k * Math.sin(Math.min(1, (1 - u) * 2) * 1.57)
          );
        }
      }
      if (alley) for (const o of tins) if (o.up > 0.9) dot(o.c, 0.8, 1, 0.8, 0.45, 0.28);
    },
    map(x, P) {
      if (!ready) return;
      x.font = '700 15px system-ui,sans-serif';
      x.textAlign = 'center';
      x.lineWidth = 3;
      for (const [p, t] of [
        [stand, 'Drinks'],
        [slings?.spot, 'Slings'],
        [packs?.spot, 'Packs'],
        [rip.bunks.front, 'Beds, records, bulbs'],
        [pile.position, 'Mattresses']
      ])
        if (p) {
          const [a, b] = P(p);
          x.fillStyle = '#ffd98a';
          x.strokeStyle = '#2b1a10';
          x.strokeText(t, a, b - 9);
          x.fillText(t, a, b - 9);
        }
    }
  };
  return api;
}
