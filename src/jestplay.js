// Everything there is to do in Jesterday: seven dead things that give power again, the rides and booths they wake, and the antenna at the end
import * as THREE from 'three';
import { FORTUNES } from './seer.js';

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z),
  TAU = Math.PI * 2,
  cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)),
  sm = t => {
    t = cl(t);
    return t * t * (3 - 2 * t);
  },
  UP = V(0, 1, 0);

// how each dead thing is brought back: what the button says, and what is said when it works
export const WAKING = {
  'plaza-fire': { ask: 'Light the fire pit', done: 'The pit catches, and the whole plaza turns gold.' },
  'barrel-a': { ask: 'Light the barrel', done: 'The barrel roars. Somewhere a bell hums.' },
  'barrel-b': { ask: 'Light the barrel', done: 'Warm hands at last. A kettle starts to tick.' },
  dynamo: { ask: 'Pedal!', done: 'The lamp holds. Pedal power runs down the wire.' },
  generator: { ask: 'Pull the cord', done: 'It coughs, it shakes, it runs!' },
  batteries: { ask: 'Join the next lead', done: 'Six tired car batteries, one good spark.' },
  paddle: { ask: 'Kick the log loose', done: 'The log slips away and the river does the rest.' }
};
export const RIDENAMES = {
  seer: 'the fortune teller',
  striker: 'the high striker',
  carousel: 'the carousel',
  wheel: 'the big wheel',
  ducks: 'the duck shoot',
  stove: 'the kettle stove',
  'big-top': 'the big top'
};
// who you can talk to, and what the button says
const FOLK = {
    hooded: 'Talk to the Hooded Kid',
    nan: 'Talk to Not-A-Number',
    jada: 'Talk to jada1437',
    cleric1: 'Talk to the tall cleric',
    cleric2: 'Talk to the small cleric'
  },
  LEADS = 3,
  ROUND = 30,
  ENOUGH = 8;

// X: the game's own helpers. POWER: [{ id, n, wakes }]. things: id -> what the makers in carousel.js, bigwheel.js, midway.js, seer.js, paddle.js and dynamos.js give back
export function makeJestPlay(X, { POWER, things, out }) {
  const { me, kids, snd, say } = X,
    st = () => {
      const s = (X.G().jest ||= {});
      s.on ||= [];
      return s;
    },
    is = id => st().on.includes(id),
    woken = id => {
      const p = POWER.find(q => q.wakes === id);
      return !p || is(p.id);
    },
    T1 = V(),
    T2 = V(),
    seat = { p: V(), q: new THREE.Quaternion(), st: 0 },
    soon = [],
    after = (t, f) => soon.push({ t, f }),
    beams = [];
  let ride = null,
    game = null,
    leads = 0,
    lastPull = 9;

  const wake = (id, now) => {
    const p = POWER.find(q => q.id === id),
      src = things[id],
      to = things[p.wakes];
    src?.power?.(true, now);
    if (now) return to?.power?.(true, now);
    if (is(id)) return;
    const s = st();
    s.on.push(id);
    X.store();
    X.woke?.(id);
    X.jolt(0.3);
    snd.chord([0, 4, 7, 11], 0.07, 0.12);
    say(WAKING[id].done, 4.5);
    if (src && to) beams.push({ a: src.spot.clone(), b: to.spot.clone(), t: 0 });
    after(2.6, () => {
      to?.power?.(true);
      if (to) X.pop(to.spot);
      snd.chord([7, 11, 14], 0.08, 0.1);
      X.pay(me.p.clone().setY(me.p.y + 1), 10);
      say(`Lights! That is ${RIDENAMES[p.wakes]}. ${POWER.length - s.on.length || 'No'} dead things left.`, 5);
    });
    if (s.on.length === POWER.length)
      after(8.5, () => say('Everything hums. Only the antenna on top of the big top is still dark.', 7));
  };

  // one press on a dead thing
  const poke = id => {
    const t = things[id];
    if (id === 'dynamo') {
      const k = t.pedal();
      snd.tink(0.25 + k * 0.4);
      if (k >= 0.95) wake(id);
      else if (k > 0.5 && !st().half) {
        st().half = 1;
        say('Faster! The lamp is flickering.', 2.5);
      }
    } else if (id === 'generator') {
      if (lastPull < 0.45) return;
      lastPull = 0;
      const ok = t.pull();
      snd.growl(ok ? 0.8 : 0.35);
      X.jolt(0.12);
      ok ? wake(id) : say('It coughs. Again!', 1.8);
    } else if (id === 'batteries') {
      leads++;
      snd.crackle(0.5);
      X.pop(t.spot);
      leads >= LEADS ? wake(id) : say(`${leads} of ${LEADS} leads joined. Mind your fingers.`, 2.4);
    } else {
      id === 'paddle' ? (snd.clunk(0.9), snd.splash(0.8)) : snd.puff(0.8);
      wake(id);
    }
  };

  // ---- getting on and off
  const sit = (p, yaw, sway = 0) => {
      seat.p.copy(p);
      seat.q.setFromAxisAngle(UP, yaw);
      seat.st = sway;
      me.p.copy(p).setY(p.y + 0.5);
      me.v.set(0, 0, 0);
      kids.hop.mode = 'ground';
      kids.hop.vy = 0;
    },
    stop = () => {
      ride = null;
      kids.seat = null;
    },
    land = (x, z, y) => {
      stop();
      me.p.set(x, (y ?? X.W.heightAt(x, z)) + kids.floor + 0.05, z);
      me.v.set(0, 0, 0);
      snd.flap(0.5);
    };
  const ROUNDJOB = {
    carousel: {
      on() {
        const c = things.carousel;
        let best = 0,
          d = 1e9;
        c.seats.forEach((s, i) => {
          c.seat(i, T1);
          const q = T1.distanceToSquared(me.p);
          if (q < d) {
            d = q;
            best = i;
          }
        });
        ride = { k: 'carousel', i: best, t: 0, from: me.p.clone() };
        snd.chord([0, 4, 7], 0.05, 0.1);
      },
      step(dt) {
        const yaw = things.carousel.seat(ride.i, T1);
        ease(T1, yaw);
        if (ride.t > 20 && !st().horse) {
          st().horse = 1;
          X.store();
          X.pay(T1.clone().setY(T1.y + 1), 8);
          say('Once all the way round. The horse would like to go again.', 4);
        }
      },
      off() {
        const c = things.carousel,
          u = Math.atan2(me.p.z - c.solid.z, me.p.x - c.solid.x),
          r = c.solid.r + 0.8;
        land(c.solid.x + Math.cos(u) * r, c.solid.z + Math.sin(u) * r);
      },
      say: 'Hop off'
    },
    wheel: {
      on() {
        const w = things.wheel;
        w.wait(2.4);
        ride = { k: 'wheel', i: w.low(), t: 0, from: me.p.clone(), top: 0 };
        snd.clunk(0.6);
        say('Hold on to your hat.', 2.5);
      },
      step(dt) {
        const w = things.wheel,
          yaw = w.seat(ride.i, T1);
        ease(T1, yaw);
        ride.max = Math.max(ride.max ?? -99, T1.y);
        if (!ride.top && ride.t > 8 && T1.y < ride.max - 0.15) {
          ride.top = 1;
          say('From up here you can see every light you brought back.', 5);
          if (!st().top) {
            st().top = 1;
            X.store();
            X.pay(T1.clone().setY(T1.y + 1), 12);
          }
        }
        if (ride.out && w.low() === ride.i) {
          w.wait(2.6);
          ROUNDJOB.wheel.off(1);
        }
      },
      // it lets you out at the bottom only
      off(now) {
        const w = things.wheel;
        if (!now && w.low() !== ride.i) {
          ride.out = 1;
          return say('It lets you out at the bottom.', 2.5);
        }
        w.wait(2.6);
        land(w.deck.x, w.deck.z, w.deck.y);
      },
      say: 'Get out'
    }
  };
  // from where you stood into the saddle, eased
  const from = V(),
    ease = (p, yaw) => {
      const k = sm(ride.t / 0.7);
      if (k < 1) {
        from.copy(ride.from).lerp(p, k);
        from.y += Math.sin(k * Math.PI) * 0.7;
        sit(from, yaw);
      } else sit(p, yaw);
    };

  // ---- the striker: the light runs up and down the tower, and you hit when it is at the top
  const mark = () => Math.abs(Math.sin(game.t * 2.3 * (1 + Math.min(4, st().bells || 0) * 0.12))),
    swing = () => {
      const k = mark(),
        s = st();
      if (
        !things.striker.strike(k > 0.9 ? 1 : k * 0.98, (h, rang) => {
          if (!rang) {
            snd.clunk(0.4 + h * 0.5);
            return say(
              h > 0.75 ? 'So close!' : h > 0.45 ? 'Half way. Wait for the light to reach the top.' : 'A tickle.',
              2.5
            );
          }
          snd.chord([12, 16, 19, 24], 0.05, 0.16);
          X.jolt(0.35);
          X.pop(
            T2.copy(things.striker.spot)
              .setY(things.striker.spot.y + 3)
              .clone()
          );
          s.bells = (s.bells || 0) + 1;
          if (s.bells <= 5) X.pay(me.p.clone().setY(me.p.y + 1), [15, 10, 8, 6, 5][s.bells - 1]);
          X.store();
          say(s.bells === 1 ? 'DING! It gets faster every time you ring it.' : `DING! ${s.bells} bells.`, 3.5);
        })
      )
        return;
      snd.flap(0.8);
      game = null;
    };

  // ---- the ducks: knock over as many as you can in half a minute
  const duck = d => {
      d.down = 3.5;
      snd.quack(0.8);
      snd.tink(0.6);
      if (game?.k !== 'ducks') return;
      game.n++;
      if (game.n === ENOUGH) say('Eight! The rest is showing off.', 2.5);
    },
    tally = () => {
      const s = st(),
        n = game.n,
        best = s.ducks || 0;
      game = null;
      things.ducks.up();
      if (n >= ENOUGH && best < ENOUGH) X.pay(me.p.clone().setY(me.p.y + 1), 20);
      else if (n > best && n > 0) X.pay(me.p.clone().setY(me.p.y + 1), Math.min(10, n - best));
      s.ducks = Math.max(best, n);
      X.store();
      snd.chord(n >= ENOUGH ? [0, 4, 7, 12] : [0, 3], 0.07, 0.1);
      say(
        `${n} ${n === 1 ? 'duck' : 'ducks'}${n > best ? ', your best yet' : ''}.${n < ENOUGH ? ' Eight wins the prize.' : ''}`,
        4
      );
    };

  const api = {
    get on() {
      return !!ride;
    },
    get seat() {
      return ride ? seat : null;
    },
    get ride() {
      return ride;
    },
    get game() {
      return game;
    },
    get state() {
      return st();
    },
    wake,
    poke,
    // what was awake already, straight after Jesterday is built
    restore() {
      for (const id of st().on) wake(id, true);
      if (st().air) things.antenna?.power?.(true, true);
    },
    board: k => ROUNDJOB[k].on(),
    off: () => ride && ROUNDJOB[ride.k].off(),
    swing,
    play(k) {
      game = { k, t: 0, n: 0 };
      if (k === 'ducks') {
        things.ducks.up();
        say('Thirty seconds. Use your slingshot!', 3);
      } else say('The light climbs the tower. Hit when it reaches the bell.', 4);
      snd.start?.(0.4);
    },
    action() {
      if (!ride) return null;
      return { x: api.off, say: ride.out ? 'Out at the bottom' : ROUNDJOB[ride.k].say, p: me.p };
    },
    get clock() {
      return game?.k === 'ducks' ? `Ducks: ${game.n}, ${Math.max(0, ROUND - game.t).toFixed(0)} s` : '';
    },
    goal() {
      const s = st(),
        left = POWER.filter(p => !is(p.id));
      return s.air
        ? 'Jesterday: everything is awake'
        : left.length
          ? `Jesterday: ${s.on.length} of ${POWER.length} dead things awake. Next: ${left[0].n.toLowerCase()}`
          : 'Jesterday: climb the big top and switch on the antenna';
    },
    see(see) {
      if (ride || out(me.p.x, me.p.z) > 12) return;
      const put = (p, r, seen, x, t) =>
        p && me.p.distanceToSquared(p) < (r + 1) ** 2 && see(p, r, seen, { x, say: t, p });
      for (const p of POWER) {
        const t = things[p.id];
        if (!t || is(p.id)) continue;
        put(t.spot, 2.4, 0, () => poke(p.id), WAKING[p.id].ask);
      }
      for (const id in FOLK)
        if (things[id])
          put(
            things[id].spot,
            1.9,
            (st().met || []).includes(id) ? 1 : 0,
            () => {
              const s = st();
              s.met ||= [];
              if (!s.met.includes(id)) {
                s.met.push(id);
                X.store();
              }
              snd.chord([5, 9], 0.05, 0.06);
              say(things[id].say(), 6);
            },
            FOLK[id]
          );
      const ok = id => things[id] && woken(id);
      if (ok('carousel')) {
        const c = things.carousel;
        if (Math.hypot(me.p.x - c.solid.x, me.p.z - c.solid.z) < c.solid.r + 1.6)
          see(me.p.clone(), 2, 1, { x: () => api.board('carousel'), say: 'Ride the carousel', p: c.spot });
      }
      if (ok('wheel')) put(things.wheel.spot, 2.8, st().top ? 1 : 0, () => api.board('wheel'), 'Ride the big wheel');
      if (ok('seer'))
        put(
          things.seer.spot,
          2,
          (st().told || []).length === FORTUNES.length ? 1 : 0,
          () => {
            const f = things.seer.ask();
            if (!f) return;
            const s = st(),
              n = FORTUNES.indexOf(f);
            s.told ||= [];
            if (!s.told.includes(n)) {
              s.told.push(n);
              if (s.told.length === FORTUNES.length) X.pay(me.p.clone().setY(me.p.y + 1), 25);
            }
            X.store();
            snd.chord([0, 3, 6, 10], 0.16, 0.08);
            X.card(
              ['', 'Your fortune', [f], 'The fortune teller'],
              s.told.length,
              FORTUNES.length,
              'Jesterday fortune'
            );
          },
          'Ask for a fortune'
        );
      if (ok('striker'))
        game?.k === 'striker'
          ? put(things.striker.spot, 2.6, 0, swing, 'Hit it!')
          : put(things.striker.spot, 2.4, st().bells ? 1 : 0, () => api.play('striker'), 'Pick up the mallet');
      if (ok('ducks') && !game)
        put(things.ducks.spot, 2.8, st().ducks ? 1 : 0, () => api.play('ducks'), 'Shoot the ducks');
      if (things.antenna && st().on.length === POWER.length && !st().air)
        put(things.antenna.spot, 2.4, 0, api.air, 'Switch on the antenna');
    },
    // the last light
    air() {
      const s = st();
      if (s.air) return;
      s.air = 1;
      X.store();
      things.antenna?.power?.(true);
      X.jolt(0.6);
      for (const id in things) if (things[id].spot) after(Math.random() * 2, () => X.pop(things[id].spot));
      snd.chord([0, 4, 7, 12, 16, 19], 0.12, 0.14);
      X.pay(me.p.clone().setY(me.p.y + 1), 150);
      say('The antenna sings. Something far away finally hears us.', 8);
    },
    // what a slingshot can hit
    *marks() {
      if (!things.ducks || !woken('ducks') || me.p.distanceToSquared(things.ducks.spot) > 900) return;
      for (const d of things.ducks.ducks)
        if (d.down <= 0) {
          const p = d.g.getWorldPosition(V());
          p.y += 0.26;
          yield [p, 0.34, () => duck(d)];
        }
    },
    tick(dt, T, go) {
      for (const o of soon.filter(o => (o.t -= dt) <= 0)) {
        soon.splice(soon.indexOf(o), 1);
        o.f();
      }
      lastPull += dt;
      const eye = me.p;
      for (const id in things) {
        const t = things[id];
        if (t.step && (!t.spot || t.spot.distanceToSquared(eye) < 120 ** 2)) t.step(dt, T, eye);
      }
      if (ride) {
        // turned into a light, or taken somewhere else: the ride goes on without you
        if (!kids.on || (ride.at && ride.at.distanceToSquared(me.p) > 64)) return stop();
        ride.t += dt;
        ROUNDJOB[ride.k].step(dt);
        if (ride) (ride.at ||= V()).copy(me.p);
      }
      if (game) {
        game.t += dt;
        const t = things[game.k];
        if (me.p.distanceToSquared(t.spot) > (game.k === 'ducks' ? 14 : 5) ** 2) {
          game = null;
          say('Another time, then.', 2);
        } else if (game.k === 'ducks' && game.t >= ROUND) tally();
      }
      for (const b of beams) b.t += dt;
      while (beams.length && beams[0].t > 2.8) beams.shift();
    },
    draw(dot, T, eye) {
      for (const id in things) {
        const t = things[id];
        if (t.draw && t.spot.distanceToSquared(eye) < 130 ** 2) t.draw(dot, T);
      }
      // power running from the thing you woke to the ride it feeds
      for (const b of beams)
        for (let i = 0; i < 22; i++) {
          const k = sm((b.t - i * 0.035) / 2.1);
          if (k <= 0 || k >= 1) continue;
          T1.copy(b.a).lerp(b.b, k);
          T1.y += Math.sin(k * Math.PI) * 3 + Math.sin(T * 9 + i) * 0.1;
          dot(T1, 1.3 - i * 0.045, 1, 0.82, 0.45, 0.95 - i * 0.04);
        }
      if (game?.k === 'striker') {
        const s = things.striker,
          k = mark();
        T1.set(s.solid.x, s.solid.y0 + 1 + 0.5 + k * (s.solid.y1 - s.solid.y0 - 1.7), s.solid.z);
        T2.copy(s.spot).sub(T1).setY(0).normalize();
        T1.addScaledVector(T2, 0.34);
        dot(T1, 1.9, 1, k > 0.9 ? 0.95 : 0.5, k > 0.9 ? 0.5 : 0.3, 1);
      }
      // a dead thing glimmers a little, so that you can find it
      for (const p of POWER)
        if (!is(p.id) && things[p.id])
          dot(things[p.id].spot, 0.9 + 0.3 * Math.sin(T * 2.4), 0.55, 0.85, 1, 0.5 + 0.25 * Math.sin(T * 2.4));
    }
  };
  return api;
}
