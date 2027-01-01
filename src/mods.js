// The hidden workshop: press Y, or tap Menu on a phone. Change the hour, the player, the rules. Records are not kept while a rule is bent.
import * as THREE from 'three';
import { U } from './world.js';
import { WHO } from './kids.js';
const $ = s => document.querySelector(s),
  C = (r, g, b) => new THREE.Color().setRGB(r, g, b),
  damp = (k, dt) => 1 - Math.exp(-k * dt);
// fog, light from above, light from below, sun or moon, glow at the horizon, top of the sky, then: how much day, brightness, how thick the fog is
const HOURS = {
  night: [
    C(0.006, 0.021, 0.029),
    C(0.115, 0.25, 0.32),
    C(0.033, 0.03, 0.027),
    C(0.5, 0.6, 0.65),
    C(0, 0, 0),
    C(0.007, 0.016, 0.042),
    0,
    1.25,
    1
  ],
  dusk: [
    C(0.03, 0.017, 0.05),
    C(0.19, 0.11, 0.2),
    C(0.033, 0.027, 0.03),
    C(0.46, 0.21, 0.25),
    C(0.24, 0.06, 0.12),
    C(0.032, 0.028, 0.115),
    0,
    1.12,
    0.95
  ],
  dawn: [
    C(0.27, 0.19, 0.22),
    C(0.4, 0.36, 0.5),
    C(0.1, 0.075, 0.07),
    C(1.35, 0.72, 0.45),
    C(0.5, 0.17, 0.08),
    C(0.12, 0.16, 0.36),
    0.55,
    1,
    0.62
  ],
  day: [
    C(0.22, 0.4, 0.56),
    C(0.27, 0.42, 0.66),
    C(0.12, 0.12, 0.06),
    C(2.15, 1.85, 1.3),
    C(0.1, 0.11, 0.08),
    C(0.03, 0.15, 0.5),
    1,
    0.95,
    0.2
  ]
};
const TIMES = [
  ['auto', 'As it is'],
  ['night', 'Night'],
  ['dusk', 'Dusk'],
  ['dawn', 'Dawn'],
  ['day', 'Day'],
  ['blood', 'Blood moon']
];
const PLAIN = {
  time: 'auto',
  speed: 1,
  size: 1,
  light: 1,
  fog: 1,
  colour: 1,
  ghost: false,
  blinks: false,
  calm: false,
  head: false,
  slow: false,
  assist: true,
  grain: 1,
  step: 'auto',
  beat: 'cool'
};
export function makeMods(X) {
  const M = { ...PLAIN },
    now = HOURS.night.map(v => (v.isColor ? v.clone() : v)),
    orbs = [];
  let k = 0,
    red = 0,
    ghostK = 0;
  const el = (t, c, x) => {
      const e = document.createElement(t);
      if (c) e.className = c;
      if (x !== undefined) e.textContent = x;
      return e;
    },
    btn = (x, f, on) => {
      const b = el('button', 'b', x);
      b.type = 'button';
      if (on !== undefined) b.setAttribute('aria-pressed', !!on);
      b.onclick = () => f(b);
      return b;
    };
  const group = (title, ...kids) => {
    const d = el('div', 'mg'),
      h = el('h3', '', title),
      r = el('div', 'mr');
    d.setAttribute('role', 'group');
    d.setAttribute('aria-label', title);
    r.append(...kids);
    d.append(h, r);
    return d;
  };
  const one = (title, list, get, set) => {
    const bs = list.map(([id, n]) =>
      btn(
        n,
        async b => {
          b.classList.add('busy');
          await set(id);
          b.classList.remove('busy');
          bs.forEach((q, i) => q.setAttribute('aria-pressed', list[i][0] === get()));
        },
        id === get()
      )
    );
    return group(title, ...bs);
  };
  const flip = (n, key) =>
    btn(
      n,
      b => {
        M[key] = !M[key];
        b.setAttribute('aria-pressed', M[key]);
        X.changed();
      },
      M[key]
    );
  const slide = (n, key, a, b, s, f = v => `${v.toFixed(1)}x`) => {
    const l = el('label', 'ms'),
      t = el('span', '', n),
      o = el('output', '', f(M[key])),
      i = el('input');
    i.type = 'range';
    Object.assign(i, { min: a, max: b, step: s, value: M[key] });
    i.oninput = () => {
      M[key] = +i.value;
      o.textContent = f(M[key]);
      X.changed();
    };
    l.append(t, i, o);
    return l;
  };
  function draw() {
    const at = $('#modb').scrollTop,
      box = $('#modb');
    box.replaceChildren(
      ...(X.touch
        ? [
            group(
              'Sound',
              btn(X.sound(), b => {
                b.textContent = X.sound(1);
              })
            )
          ]
        : []),
      one(
        'Play as',
        WHO,
        () => X.who(),
        async id => {
          await X.be(id);
        }
      ),
      group(
        'Your things',
        btn('Put on or take off', () => X.wear.mine()),
        btn('Open the wardrobe', () => X.wear.open()),
        btn('Own everything', b => {
          X.wear.all();
          b.textContent = 'All yours';
        }),
        btn('Go to the next lost suitcase', () => X.wear.bag())
      ),
      one(
        'Time of day',
        TIMES,
        () => M.time,
        id => {
          M.time = id;
        }
      ),
      group(
        'Lights',
        btn('10 more fireflies', () => X.more(10)),
        btn('Fill up', () => X.more(99)),
        btn('Leave a light here', () => {
          orbs.push({
            p: X.me.p.clone(),
            c: new THREE.Color().setHSL((orbs.length * 0.19 + 0.1) % 1, 0.75, 0.6),
            k: 0,
            o: Math.random() * 9
          });
          if (orbs.length > 60) orbs.shift();
          X.snd.note(orbs.length % 10, 0.06, 0.8);
        }),
        btn('Clear my lights', () =>
          orbs.forEach(o => {
            o.off = 1;
          })
        )
      ),
      group('Bottle caps', ...[10, 50, 250].map(n => btn(`Get ${n} caps`, () => X.caps(n)))),
      group(
        'Feel',
        slide('Flying speed', 'speed', 0.4, 4, 0.1),
        slide('Your light', 'light', 0.3, 3, 0.1),
        slide('Mist', 'fog', 0, 2.5, 0.1),
        slide('Colour', 'colour', 0, 1.8, 0.1),
        slide('Film grain', 'grain', 0, 2, 0.1),
        slide('Kid size', 'size', 0.5, 4, 0.1)
      ),
      ...(X.extras().length ? [group('New things', ...X.extras().map(([n, f]) => btn(n, () => f())))] : []),
      group(
        'Bend the rules',
        flip('Through walls', 'ghost'),
        flip('Endless blinks', 'blinks'),
        flip('Calm gators', 'calm'),
        flip('Big head', 'head'),
        flip('Slow motion', 'slow')
      ),
      group('Driving', flip('Steering help', 'assist')),
      group(
        'Finish a quest',
        ...X.quests.map(([n, f]) =>
          btn(n, () => {
            X.quest(f);
            draw();
          })
        ),
        ...(X.saved()
          ? [
              btn('Put my own progress back', () => {
                X.back();
                draw();
              })
            ]
          : [])
      ),
      group('Go to', ...X.places.map(([n, p, look, k]) => btn(n, () => X.go(p, look, k)))),
      group(
        'Ripio junkyard',
        btn('Race Nine-Bolt', () => X.race()),
        btn('Open the junk store', () => X.junk.shop()),
        btn('Packs', () => X.night.shop('packs')),
        btn('Slings', () => X.night.shop('slings')),
        btn('Mango drinks', () => X.night.shop('bar')),
        btn('Bulb colours', () => X.night.shop('lights')),
        btn('Play a record', () => X.night.shop('discs')),
        btn('All six records', b => {
          X.night.all();
          b.textContent = 'All home';
        }),
        btn('Go to the beds', () => X.night.go('bed')),
        btn('Go to the mattresses', () => X.night.go('pile')),
        btn('Talk to Ginger', () => X.ginger.shop()),
        btn('Use the workbench', () => X.tinker.shop()),
        btn('The dog and a working bus', b => {
          X.tinker.all();
          b.textContent = 'Both ready';
        }),
        btn('Go to the bus', () => X.tinker.bus()),
        btn('All of Ginger\u2019s karts', b => {
          X.ginger.all();
          b.textContent = 'All built';
        }),
        btn('Every part and upgrade', b => {
          X.junk.all();
          b.textContent = 'All yours';
        }),
        btn('Get 25 scrap', () => X.junk.scrap(25)),
        btn('Magnet glove', b => {
          X.junk.glove();
          b.textContent = 'Glove on';
        })
      ),
      one(
        'The treehouse area',
        [
          ['on', 'On'],
          ['off', 'Off']
        ],
        () => (X.area.on ? 'on' : 'off'),
        id => {
          X.area.set(id === 'on');
        }
      ),
      group(
        'Start a fight',
        btn('The giant kat', () => X.fight('kat')),
        btn('Chatarr\u00f3n', () => X.fight('heap')),
        btn('46 Breakdown', () => X.fight('forty'))
      ),
      one(
        'Picture',
        X.steps,
        () => M.step,
        id => {
          M.step = id;
          X.pin(id);
        }
      ),
      ...(X.beats
        ? [
            one(
              'Movement',
              X.beats,
              () => M.beat,
              id => {
                M.beat = id;
                X.beat(id);
              }
            )
          ]
        : []),
      group(
        'Start again',
        btn('Turn every change off', () => {
          const s = M.step;
          Object.assign(M, PLAIN);
          if (s !== 'auto') X.pin('auto');
          X.beat?.(M.beat);
          X.changed();
          draw();
        })
      ),
      el('p', 'by', $('#ver').textContent)
    );
    box.scrollTop = at;
    $('#modn').textContent = bent() ? 'Records are not saved while speed or rules are changed.' : '';
  }
  const bent = () => M.speed > 1 || M.ghost || M.blinks || M.calm || M.slow;
  const setAll = X.changed;
  X.changed = () => {
    setAll(M);
    $('#modn').textContent = bent() ? 'Records are not saved while speed or rules are changed.' : '';
  };
  return {
    M,
    orbs,
    draw,
    bent,
    get red() {
      return red;
    },
    get slow() {
      return M.slow ? 0.4 : 1;
    },
    // the hour slides over whatever the game itself wants the sky to be
    sky(dt, renderer) {
      const T = HOURS[M.time],
        e = damp(1.5, dt);
      k += ((T ? 1 : 0) - k) * e;
      red += ((M.time === 'blood' ? 1 : 0) - red) * e;
      if (k < 0.001 && red < 0.001) {
        U.day.value = U.tod.value = 0;
        return 1;
      }
      if (T)
        T.forEach((v, i) => {
          if (v.isColor) now[i].lerp(v, k < 0.05 ? 1 : e);
          else now[i] += (v - now[i]) * (k < 0.05 ? 1 : e);
        });
      const q = k * k * (3 - 2 * k);
      U.fogC.value.lerp(now[0], q);
      U.sky.value.lerp(now[1], q);
      U.gnd.value.lerp(now[2], q);
      U.moonC.value.lerp(now[3], q);
      const p = q * damp(9, dt);
      U.dusk.value.lerp(now[4], p);
      U.zen.value.lerp(now[5], p);
      U.tod.value = q;
      U.day.value = now[6] * q;
      renderer.toneMappingExposure += (now[7] - renderer.toneMappingExposure) * q;
      return 1 + (now[8] - 1) * q;
    },
    // lights you left behind; the three closest really light the ground
    show(dot, dt, T) {
      for (let i = orbs.length - 1; i >= 0; i--) {
        const o = orbs[i];
        o.k += ((o.off ? 0 : 1) - o.k) * damp(3, dt);
        if (o.off && o.k < 0.02) {
          orbs.splice(i, 1);
          continue;
        }
        o.y = o.p.y + Math.sin(T * 1.1 + o.o) * 0.12;
        o.at = (o.at || new THREE.Vector3()).set(o.p.x, o.y, o.p.z);
        dot(o.at, 1.9, o.c.r, o.c.g, o.c.b, 0.9 * o.k);
        dot(o.at, 0.5, 1, 1, 1, o.k);
      }
    },
    light(put, me) {
      const L = orbs.filter(o => o.at).sort((a, b) => a.p.distanceToSquared(me) - b.p.distanceToSquared(me));
      for (let i = 0; i < Math.min(3, L.length); i++) {
        const o = L[i],
          d = o.p.distanceTo(me),
          lim = L[3] ? L[3].p.distanceTo(me) : 45;
        put(
          16 - i,
          o.at,
          13,
          o.c,
          2.6 * o.k * Math.min(1, Math.max(0, (Math.min(lim, 45) - d) / 4 + (L[3] ? 0.15 : 0)))
        );
      }
    }
  };
}
