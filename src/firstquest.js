// Everything there is to do in the First Camp: six memories that make something new appear, four fires, a swing, a slide, a boat, a flag, four stone foxes, eight smiling cubes, and the animals who live there.
import * as THREE from 'three';
import { masks } from './masks.js';
import { Build } from './models.js';
import { flame, flameMat } from './fire.js';
import { GATE1, LANES1, POND, lane1, letter1, pondAt, F1 } from './firstmap.js';
import { FIRSTWIRES } from './first.js';
import { makeLampLine } from './firstcourse.js';
import { U } from './world.js';
import * as Q from './firstprops.js';

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z),
  TAU = Math.PI * 2,
  cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)),
  sm = t => {
    t = cl(t);
    return t * t * (3 - 2 * t);
  },
  damp = (k, dt) => 1 - Math.exp(-k * dt),
  turn = (a, b) => Math.atan2(Math.sin(b - a), Math.cos(b - a));

// id, title, lines, signed, what appears, which cube, short hint
export const MEMORIES = [
  [
    'snow',
    'Snow in a jar',
    ['Shake it and the whole world goes white.'],
    'The First Camp',
    'rowboat-a',
    'cube-window',
    'Something by the big fire wants to be shaken.'
  ],
  [
    'signs',
    'The sign machine',
    ['It spits out a sign for any camp.'],
    'The First Camp',
    'a-frame',
    'cube-balcony',
    'A red machine by the garage still has paint in it.'
  ],
  [
    'lights',
    'Follow the lights',
    ['Four panels, laid along the trail. Walk it.'],
    'The First Camp',
    'tarp-tent',
    'cube-laundry',
    'Four pictures stand along the trail. The first is west of the big fire.'
  ],
  [
    'camp',
    'The old camp',
    [
      'Went back to the old camp tonight. Nothing changed, everything looked different.',
      'Traced those little paths in the lamplight and they felt brand new. A map you know by heart can still surprise you.'
    ],
    'Sampo',
    'radio-hut',
    'cube-lamp',
    'Somebody sewed a map of this place, out past the garage.'
  ],
  [
    'nope',
    'The trail signs',
    [
      'Someone fixed the trail signs tonight. They don\u2019t crash when they get a bad address anymore. They just say \u201cnope\u201d and stand there.',
      'Lost people can find us. That\u2019s the work.'
    ],
    'Sampo',
    'watch-tower',
    'cube-garden',
    'At the far end of the last path stands a sign with an opinion.'
  ],
  [
    'kid',
    'Wake the kid',
    ['Typed its number. It woke up.'],
    'The First Camp',
    'shack',
    'cube-open',
    'A wooden kid sits behind the workshop. Three tags hang about the camp.'
  ]
];
const LATEN = {
    'rowboat-a': 'a rowing boat on the pond',
    'a-frame': 'a small green house with a bed in it',
    'tarp-tent': 'a tent by the gate',
    'radio-hut': 'the radio hut',
    'watch-tower': 'the watch tower',
    shack: 'a shack in the trees'
  },
  STORIES = [
    [
      'couch',
      'The jar on the old couch',
      [
        'A jar left on the old couch, with holes poked in the lid. Somebody kept fireflies in here once.',
        'The lid is loose now. I think they let us go at the end of every night.'
      ],
      'You can keep a light without closing it in. Somebody here knew that.'
    ],
    [
      'page',
      'A page under a stone',
      ['One of the many pages found and collected by kidz. Every page contains 2 ink illustrations.'],
      'Seems like they might be all part of the same sketchbook.'
    ],
    [
      'book',
      'The broken mindbook',
      ['One of the items depicted in the journal, found in the author\u2019s travels.'],
      'It is said his massive collection lies hidden somewhere, forever lost.'
    ],
    [
      'night',
      'The night on the wall',
      ['The camp\u2019s old Episode 0 night painting on the garage billboard.'],
      'The paint is newer than the wall, and older than you.'
    ],
    [
      'globe',
      'A very small Otoco',
      [
        'A snow globe on the bench by the fire. A little Otoco under glass.',
        'Somebody carried it all the way down the mountain and left it where it was warm.'
      ],
      'Shake it and it snows on a kid who never gets cold. I think they missed the snow.'
    ]
  ],
  // where the smiling cubes sit: x, how high to look from, z
  CUBED = [
    [90, 5.6, -111.6, 'up in the treehouse'],
    [121, 12, -141.6, 'on a flat roof with a lit window'],
    [68.6, 2.2, -137.2, 'under the tower that says what it thinks'],
    [112.3, 2, -161.6, 'inside a house with whiskers'],
    [98.9, 20, -147.5, 'at the end of the lamp line'],
    [149.4, 9, -121.6, 'on top of a long trailer'],
    [136.6, 2, -101.4, 'out on the pond, pretending to be a lily'],
    [80.4, 2.4, -112.4, 'between the tomatoes']
  ],
  CUBEC = ['#eda9a4', '#8fc4b4', '#e9c46a', '#b59be0', '#f0e2c0', '#e58a5a', '#86b6d8', '#a8c46a'],
  FIREN = ['the middle of the camp', 'the gate', 'the pond', 'the fox house'],
  FIRELINE = [
    'The old fire remembers how to burn.',
    'The porch light of the forest is back on.',
    'Somebody used to roast corn on this one.',
    'Warm enough to tell stories again.'
  ],
  PANELS = [
    [93.2, -118.2],
    [84.7, -108.6],
    [74.5, -103],
    [73.6, -97]
  ],
  WORDS = [
    'HOME',
    'THIS WAY',
    'NOPE',
    'GOOD FISH',
    'BEWARE',
    'KIDZ ONLY',
    'NO NAPS',
    'LOST',
    'MY SPOT',
    'SNOW',
    'HELLO',
    'SOUP'
  ],
  PAINTS = [
    ['Red', '#c8321f'],
    ['Yellow', '#f0b83a'],
    ['Sea', '#3fa59c'],
    ['Violet', '#8a6ad8'],
    ['Cream', '#f6ecd6']
  ],
  TAGS = [
    ['7', 'the workshop'],
    ['2', 'the greenhouse'],
    ['5', 'the camper']
  ],
  BITES = [
    ['mustard', 'Mustard run', 'You run a quarter faster, and sparks come off your shoes. One minute.', 5],
    ['relish', 'Relish jump', 'Every jump goes a third higher. One minute.', 5],
    ['chili', 'Chili fly', 'You fly a third faster, and any cold fire near you lights by itself. One minute.', 8]
  ],
  FACES = ['Frog', 'Bear', 'Owl', 'Fox'];
export const FIRSTWEAR = ['foxy', 'cube', 'scarf'];

export function makeFirstQuest(X, first) {
  const { scene, W, snd, me, kids, say, small } = X,
    G = X.G,
    tmp = V(),
    t2 = V(),
    qt = new THREE.Quaternion(),
    UP = V(0, 1, 0),
    st = () => {
      const g = (G().first ||= {});
      for (const k of ['mem', 'cubes', 'fires', 'seen', 'signs', 'tags', 'met']) g[k] ||= [];
      return g;
    },
    has = id => st().mem.includes(id),
    ground = (x, z) => W.heightAt(x, z);
  let ready = false,
    made = null,
    keep = [],
    place = {},
    M = {}, // the meshes, by name
    course = null,
    ride = null,
    pend = null,
    beams = [],
    snow = 0,
    snowT = 0,
    shake = 9,
    trail = 99,
    step4 = 0,
    bite = null,
    dust = 0,
    nap = null,
    veil = null,
    stick = null,
    jarT = 0,
    lev = 9,
    arm = 0,
    song = null,
    foxes = [2, 1, 3, 0],
    foxA = [0, 0, 0, 0],
    door = null,
    carry = null,
    gong = 9,
    T1 = 0,
    soon = [],
    small1 = [];
  const after = (t, f) => soon.push({ t, f });

  // ------------------------------------------------------------ where things go
  const taken = [],
    find = (x, z, r, off = 1.5) => {
      for (let i = 0; i < 160; i++) {
        const a = i * 2.4,
          d = 0.17 * i ** 0.92,
          u = x + Math.cos(a) * d,
          v = z + Math.sin(a) * d;
        if (lane1(u, v) < off || pondAt(u, v) < 1.24) continue;
        if (Object.values(first.late).some(l => l.o && Math.hypot(l.o.x - u, l.o.z - v) < 2.6 + r)) continue;
        if (taken.some(t => Math.hypot(t[0] - u, t[1] - v) < t[2] + r)) continue;
        if (W.collide(V(u, ground(u, v) + 0.6, v), r)) continue;
        taken.push([u, v, r]);
        return V(u, ground(u, v), v);
      }
      return V(x, ground(x, z), z);
    };
  // after the camp's own things stand, before the plants grow
  const spread = () => {
    taken.length = 0;
    const A = first.at,
      P = (k, x, y, z) => {
        const o = A[k] || first.late[k]?.o;
        return V(o.x + x * Math.cos(o.a) + z * Math.sin(o.a), o.y + y, o.z + z * Math.cos(o.a) - x * Math.sin(o.a));
      };
    place = {
      P,
      machine: find(129.5, -135.4, 1),
      table: find(136.2, -154.2, 1.5),
      nope: find(143.2, -162.4, 0.7),
      kid: find(103, -90.1, 1.5),
      panels: PANELS.map(([x, z]) => find(x, z, 0.55, 1.7)),
      fires: [
        V(A.campfire.x, A.campfire.y, A.campfire.z),
        find(67, -102.4, 0.95, 2.1),
        find(125.4, -101.6, 0.95, 2.1),
        find(108.6, -154.6, 0.95, 1.9)
      ],
      tags: [find(101.2, -106, 0.4, 1.2), find(84.2, -109.8, 0.4, 1.2), find(91.4, -96.2, 0.4, 1.2)],
      ember: find(108.6, -120.6, 0.5, 0.4),
      relish: find(100.9, -110.4, 0.5, 0.9),
      row: find(124, -118.6, 0.5)
    };
    for (const p of place.fires.slice(1)) {
      const y = p.y;
      W.addCol([{ t: 0, x: p.x, z: p.z, r: 0.75, y0: y - 0.5, y1: y + 0.45 }]);
    }
    keep = taken.map(t => [t[0], t[1], t[2] + 0.35]).concat([[place.fires[0].x, place.fires[0].z, 1.4]]);
    // room to swing, to slide, and to sit down
    for (const z of [-113, -115.4, -117.6, -120, -122.4]) keep.push([87.4, z, 1.3]);
    for (const z of [-105, -106.5, -108]) keep.push([91.8, z, 1]);
    return keep;
  };

  // ------------------------------------------------------------ making them
  async function furnish(f) {
    const { group, rest, spare, fade, soft, cast } = f,
      P = place.P,
      geo = (fn, seed) => {
        Build.lite = small;
        const b = new Build(seed);
        fn(b);
        const q = b.finish();
        Build.lite = false;
        spare(q.geo);
        return q;
      },
      mesh = (g, mat, p, a = 0) => {
        const m = new THREE.Mesh(g, mat);
        if (p) m.position.copy(p);
        m.rotation.y = a;
        m.userData.always = m.userData.casts = true;
        group.add(m);
        return m;
      },
      put = async (name, fn, seed, p, a = 0, mat = soft, o = {}) => {
        const q = geo(fn, seed),
          m = mesh(q.geo, mat, p, a);
        if (q.col.length) f.walls(q.col, null, { ...p, x: p.x, y: p.y, z: p.z, a, s: 1 });
        if (o.still) {
          m.updateMatrixWorld();
          m.matrixAutoUpdate = false;
          cast.push(m);
        }
        M[name] = m;
        await rest();
        return m;
      };
    made = { geo, mesh, soft, fade, group, spare };
    const face = (p, x, z) => Math.atan2(x - p.x, z - p.z);
    // the six
    const bench = P('bench', 0.42, 0, 0);
    bench.y = W.below(bench.x, bench.y + 0.9, bench.z).y;
    if (bench.y < ground(bench.x, bench.z) + 0.2) bench.y = ground(bench.x, bench.z) + 0.52;
    place.globe = bench;
    await put('globe', Q.globe, 9301, bench, 0.3);
    {
      const g = Q.bubble();
      spare(g.geometry);
      M.globe.add(g);
    }
    await put('machine', Q.machine, 9302, place.machine, face(place.machine, 122, -132), fade, { still: 1 });
    await put(
      'lever',
      Q.lever,
      9303,
      V(0.73, 1.35, 0.05).applyAxisAngle(UP, M.machine.rotation.y).add(place.machine),
      M.machine.rotation.y
    );
    for (const [i, p] of place.panels.entries()) {
      const n = place.panels[i - 1] || V(99, 0, -121);
      await put('panel' + i, b => Q.panel(b, i), 9304 + i, p, face(p, n.x, n.z), fade, { still: 1 });
    }
    await put('table', Q.table, 9310, place.table, 0.25, fade, { still: 1 });
    await put('nope', Q.nopePost, 9311, place.nope, face(place.nope, 139, -160), fade, { still: 1 });
    await put('nopeArm', Q.nopeArm, 9312, place.nope.clone().setY(place.nope.y + 1.95), 0.4, fade);
    arm = 0.4;
    await put('board', Q.numberBoard, 9313, place.kid, face(place.kid, 102, -84), fade, { still: 1 });
    {
      const g = (M.kid = new THREE.Group()),
        a = M.board.rotation.y;
      g.position.copy(place.kid).setY(place.kid.y + 0.55);
      g.rotation.y = a;
      group.add(g);
      const J = {
        body: [0, 0.22, 0],
        head: [0, 0.55, 0],
        armL: [0.19, 0.44, 0],
        armR: [-0.19, 0.44, 0],
        legL: [0.09, 0, 0],
        legR: [-0.09, 0, 0]
      };
      M.K = {};
      const gs = {
        arm: geo(Q.PUPPET.arm, 9316).geo,
        leg: geo(Q.PUPPET.leg, 9317).geo,
        body: geo(Q.PUPPET.body, 9314).geo,
        head: geo(Q.PUPPET.head, 9315).geo
      };
      for (const k in J) {
        const m = mesh(gs[k.replace(/[LR]$/, '')], soft);
        g.add(m);
        m.position.set(...J[k]);
        M.K[k] = m;
      }
      place.home = g.position.clone();
      place.look = a;
      await rest();
    }
    M.tags = [];
    for (let i = 0; i < 3; i++) {
      // each hangs from a stick you can see from the path
      const p = place.tags[i];
      await put('pole' + i, Q.tagPole, 9320 + i, p, i, soft, { still: 1 });
      const q = V(0.29, 1.5, 0.06).applyAxisAngle(UP, i).add(p);
      M.tags.push(await put('tag' + i, b => Q.tag(b, TAGS[i][0]), 9325 + i, q, i));
      place.tags[i] = q;
    }
    // fires: stones and wood for the three new ones, and flames for all four
    for (const [i, p] of place.fires.entries()) {
      if (i) {
        await put('pit' + i, Q.pit, 9330 + i, p, i * 1.3, fade, { still: 1 });
      }
      const mats = [
          flameMat([1.5, 0.16, 0.01], [3.1, 0.85, 0.07], [4.2, 2.5, 0.6], { wild: 0.85, spd: 1.25 }),
          flameMat([1.2, 0.1, 0.01], [2.6, 0.6, 0.05], [3.6, 1.8, 0.35], { wild: 1.05, spd: 1.55 })
        ],
        fg = new THREE.Group(),
        s = i ? 0.82 : 1;
      fg.position.copy(p);
      fg.position.y += 0.1;
      for (const [m, w, h, x, z] of [
        [0, 0.62, 1.7, 0, 0],
        [1, 0.46, 1.2, 0.24, -0.16],
        [1, 0.44, 1.3, -0.24, 0.1],
        [1, 0.4, 1, 0.02, 0.28]
      ])
        fg.add(flame(mats[m], w * s, h * s, x * s, 0.02, z * s));
      group.add(fg);
      place.fires[i].f = { g: fg, mats, k: 0, got: 0, miss: 0, flare: 0 };
    }
    await rest();
    // four stone foxes, each with its own collar
    M.fox = [];
    for (let i = 0; i < 4; i++) {
      M.fox.push(
        await put(
          'fox' + i,
          b => Q.stoneFox(b, ['#c8503a', '#f0b83a', '#3f8f88', '#7a5cc4'][i]),
          9340 + i,
          P('fort-four-foxes', (i - 1.5) * 1.25, 0.54, 0),
          0,
          fade
        )
      );
      foxA[i] = (foxes[i] * Math.PI) / 2;
    }
    // the door of the fox house
    {
      const o = first.at['fort-fox-house'];
      await put('door', Q.foxDoor, 9350, P('fort-fox-house', -0.61, 0.1, 2.72), o.a, fade);
      door = { k: 0, col: { t: 1, x: o.x, z: o.z + 2.7, w: 0.64, d: 0.12, y0: o.y - 1, y1: o.y + 2.2 } };
      W.addCol([door.col]);
      const q = X.model('foxy');
      if (q) {
        // its chin stands on the stump
        q.position.copy(P('fort-fox-house', 0, masks.on ? 1.36 : 1.02, -1.2));
        q.scale.setScalar(masks.on ? 0.38 : 0.5);
        q.rotation.x = -0.35;
        group.add(q);
        M.mask = q;
      }
    }
    // the swing and the flag
    place.knot = P('tire-swing', 0.75, 4.62, 0);
    await put('swing', Q.swing, 9351, place.knot, 0, fade);
    place.flag = P('fort-flag-first', 0, 0, 0);
    // real cloth, like Enola's: the big one on its rope, and the old sheet by the path
    M.flag = X.flags.add('first', place.flag.clone().add(V(0.09, 0.95, 0)), 2.9, 1.62, 1.7);
    X.flags.add('sheet', P('flag', 0.09, 3.62, 0.02), 1.9, 1.05, 2.6);
    place.jar = P('fort-firefly-jar', 0, 1.4, 0);
    place.totem = P('fort-totem-first', 0, 1.3, 0);
    place.wall = P('fort-mask-wall', 0, 1.3, 0.5);
    place.hatch = P('goodneeds', -3.5, 1.3, 4.6);
    place.cart = P('food-cart', 0, 1.2, 0.9);
    place.market = P('market-stalls', 0, 1.2, 1.4);
    place.slide = P('treehouse', 1, 3.3, 1.9);
    place.st = [
      P('couch', 0, 0.8, 0.6),
      P('stump', 0, 0.8, 0),
      P('picnic-a', 0, 1, 0),
      P('billboard-garage', 0, 1.6, 5),
      place.globe.clone()
    ];
    place.beds = [
      [P('tent', 0, 0.6, 1.2), 'the orange tent'],
      [P('a-frame', -0.4, 1, 0.6), 'the green house', 'a-frame'],
      [P('tarp-tent', 0, 0.6, 0.8), 'the tent by the gate', 'tarp-tent'],
      [P('camper-solar', 0, 1.2, 2), 'the camper']
    ];
    // smiling cubes
    M.cubes = [];
    for (let i = 0; i < CUBED.length; i++) {
      const [x, h, z] = CUBED[i],
        b = W.below(x, h, z),
        y = i === 6 ? 0.02 : Math.max(b.y, ground(x, z)),
        m = await put('cube' + i, q => Q.cubeling(q, CUBEC[i]), 9360 + i, V(x, y, z), i * 0.8);
      m.userData.p = m.position.clone();
      M.cubes.push(m);
    }
    M.stick = await put('stick', Q.marshmallow, 9370, V(0, -50, 0));
    M.mallow = await put('mallow', b => Q.mallow(b, 0), 9371, V(0, -50, 0));
    M.mallow.userData.c = [0, 1, 2].map(d =>
      (d ? geo(b => Q.mallow(b, d), 9371).geo : M.mallow.geometry).attributes.color.array.slice()
    );
    // who lives here
    const dock = P('dock-rope', -0.85, 0.6, 0.6);
    const hatch = P('goodneeds', -3.5, 0, 3.25);
    hatch.y += 0.52;
    const at = {
      ember: [place.ember, face(place.ember, 105.2, -123.2)],
      pocket: [hatch, 0],
      ploop: [dock, 1.2],
      relish: [place.relish, 0.15]
    };
    M.folk = {};
    for (const [i, id] of Object.keys(Q.FOLK).entries()) {
      const o = Q.FOLK[id],
        sh = Q.SHOULDER(o),
        g = new THREE.Group(),
        gg = k => geo(b => Q.ANIMAL[k](b, o), 9380 + i * 5 + k.length);
      const parts = {};
      for (const [k, n, p] of [
        ['body', 'body', [0, 0, 0]],
        ['head', 'head', [0, 0.78, 0.02]],
        ['armL', 'arm', [sh[0], sh[1], sh[2]]],
        ['armR', 'arm', [-sh[0], sh[1], sh[2]]],
        ['tail', 'tail', [0, 0.25, -0.2]]
      ]) {
        if (n === 'tail' && o.frog) continue;
        if (k === 'armR') parts[k] = new THREE.Mesh(parts.armL.geometry, soft);
        else parts[k] = new THREE.Mesh(gg(n).geo, soft);
        parts[k].position.set(...p);
        parts[k].userData.always = parts[k].userData.casts = true;
        g.add(parts[k]);
        await rest();
      }
      const [p, a] = at[id];
      g.position.copy(p);
      g.rotation.y = a;
      g.scale.setScalar(o.s);
      group.add(g);
      if (id !== 'pocket') W.addCol([{ t: 0, x: p.x, z: p.z, r: 0.34, y0: p.y - 0.3, y1: p.y + 1.1 }]);
      M.folk[id] = {
        id,
        ph: i * 1.9,
        o,
        g,
        parts,
        a,
        yaw: 0,
        nod: 0,
        wave: 0,
        near: 0,
        talk: 0,
        i: 0,
        p: p.clone().setY(p.y + 0.9)
      };
    }
    // the boat's own wall goes away while you row it
    const c = first.at['cube-tower'];
    if (!course) {
      course = makeLampLine(
        { ...X, prize: () => say('The lamp line stays lit for you. The cube up here has been waiting all along.', 6) },
        c
      );
      X.climbs.push(course);
    }
    for (const s of st().signs) plant(s);
    if (st().foxes) {
      foxes = [2, 2, 2, 2];
      foxA = foxes.map(f => (f * Math.PI) / 2);
      door.k = 1;
      door.col.y0 = door.col.y1 = -90;
    }
    small1 = [
      M.globe,
      M.lever,
      M.kid,
      M.stick,
      M.mallow,
      ...M.tags,
      ...M.cubes,
      ...M.fox,
      ...Object.values(M.folk).map(f => f.g)
    ];
    ready = true;
  }
  // ------------------------------------------------------------ the lit thread along every footpath, and the same one on the cloth
  let lit = null;
  const thread = () => {
    if (lit) return;
    const t = place.table,
      pos = [],
      at = [],
      idx = [],
      // every path as one ribbon: P says where a spot of the camp is, w how wide the ribbon is there
      lay = (P, w, step) => {
        for (const l of LANES1) {
          const c = new THREE.CatmullRomCurve3(
              l.map(([x, z]) => V(x, 0, z)),
              false,
              'centripetal'
            ),
            n = Math.max(2, Math.round(c.getLength() / step)),
            i0 = pos.length / 3;
          for (let i = 0; i <= n; i++) {
            const p = c.getPointAt(i / n),
              d = c.getTangentAt(i / n),
              q = Math.hypot(p.x - t.x, p.z - t.z);
            for (const s of [-1, 1]) {
              pos.push(...P(p.x - d.z * w * s, p.z + d.x * w * s));
              at.push(q, s);
            }
            if (i < n) {
              const k = i0 + i * 2;
              idx.push(k, k + 1, k + 2, k + 1, k + 3, k + 2);
            }
          }
        }
      },
      mat = new THREE.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        side: THREE.DoubleSide,
        polygonOffset: true,
        polygonOffsetFactor: -3,
        polygonOffsetUnits: -12,
        uniforms: { t: { value: 0 }, time: U.time, day: U.day },
        vertexShader:
          'attribute vec2 at;varying vec2 a;void main(){a=at;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
        fragmentShader: `uniform float t,time,day;varying vec2 a;void main(){float r=t*9.-a.x,k=smoothstep(0.,5.,r)*smoothstep(22.,17.5,t),e=1.-abs(a.y),core=smoothstep(.35,.75,e),soft=smoothstep(0.,.6,e),front=exp(-r*r*.02)*step(0.,r),
  run=.72+.28*sin(time*3.-a.x*.55);vec3 c=mix(vec3(1.4,.2,.01),vec3(2.9,.95,.1),core)*(.6+.5*day)*(run+front*1.2);gl_FragColor=vec4(c,k*(soft*.5+core*.5));}`
      }),
      make = parent => {
        const g = new THREE.BufferGeometry();
        g.setAttribute('position', new THREE.Float32BufferAttribute(pos.splice(0), 3));
        g.setAttribute('at', new THREE.Float32BufferAttribute(at.splice(0), 2));
        g.setIndex(idx.splice(0));
        made.spare(g);
        const m = new THREE.Mesh(g, mat);
        m.renderOrder = 2;
        m.frustumCulled = false;
        m.visible = false;
        m.userData.always = true;
        parent.add(m);
        return m;
      };
    lay((x, z) => [x, ground(x, z) + 0.05, z], 0.24, small ? 0.8 : 0.45);
    const a = make(made.group);
    lay((x, z) => Q.onCloth(x, z), 1.1, 2);
    const b = make(M.table);
    b.updateMatrixWorld(true);
    lit = { mat, list: [a, b] };
  };
  // ------------------------------------------------------------ the snow it shakes loose: soft flakes, drawn over what is behind them so that they show by day
  let flakes = null;
  const snowfall = () => {
    const n = small ? 700 : 2200,
      g = new THREE.BufferGeometry(),
      p = new Float32Array(n * 3),
      r = new Float32Array(n * 2);
    for (let i = 0; i < n; i++) {
      p.set([(i * 0.618034) % 1, (i * 0.754878) % 1, (i * 0.569841) % 1], i * 3);
      r.set([(i * 0.3819) % 1, (i * 0.2451) % 1], i * 2);
    }
    g.setAttribute('position', new THREE.BufferAttribute(p, 3));
    g.setAttribute('r', new THREE.BufferAttribute(r, 2));
    flakes = new THREE.Points(
      g,
      new THREE.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        uniforms: { time: U.time, day: U.day, k: { value: 0 }, px: { value: 800 } },
        // the flakes live in a box that moves with you, so they never run out
        vertexShader: `uniform float time,px,k;attribute vec2 r;varying float a;void main(){vec3 B=vec3(22.,11.,22.);
  vec3 q=position*B+vec3(sin(time*.6+r.x*40.)*.5,-time*(.75+r.y*.8),cos(time*.5+r.y*40.)*.5);q=mod(q-cameraPosition+vec3(11.,4.5,11.),B);
  vec3 e=min(q,B-q);a=min(1.,min(e.x,min(e.y,e.z))/1.6)*k;vec4 p=viewMatrix*vec4(cameraPosition+q-vec3(11.,4.5,11.),1.);a*=smoothstep(.5,1.6,-p.z);gl_Position=projectionMatrix*p;gl_PointSize=clamp((.06+.075*r.x*r.x)*px/max(.3,-p.z),1.2,26.);}`,
        fragmentShader:
          'uniform float day;varying float a;void main(){float r=length(gl_PointCoord-.5)*2.;if(r>1.||a<.01)discard;gl_FragColor=vec4(mix(vec3(.3,.38,.55),vec3(1.15,1.2,1.3),day),a*.92*smoothstep(1.,.35,r));}'
      })
    );
    flakes.frustumCulled = false;
    flakes.renderOrder = 4;
    scene.add(flakes);
  };
  // ------------------------------------------------------------ signs out of the machine
  const signs = [];
  function plant(s) {
    const q = made.geo(b => Q.plankSign(b, WORDS[s[3]], PAINTS[s[4]][1]), 9400 + s[3]),
      m = made.mesh(q.geo, made.fade, V(s[0], ground(s[0], s[1]) - 0.04, s[1]), s[2]);
    scene.add(m);
    const o = { s, m, k: 0, p: V(s[0], ground(s[0], s[1]) + 1.1, s[1]) };
    m.scale.setScalar(0.001);
    signs.push(o);
    return o;
  }

  // ------------------------------------------------------------ what happens
  const beam = (p, t = 30, c = [1, 0.8, 0.4]) => beams.push({ p: p.clone(), t, n: t, c }),
    remember = id => {
      const s = st(),
        m = MEMORIES.find(q => q[0] === id),
        fresh = !s.mem.includes(id);
      if (fresh) {
        s.mem.push(id);
        X.pay(me.p.clone().setY(me.p.y + 1), 15);
        pend = { m, t: 0 };
        snd.chord([0, 4, 7, 9], 0.08, 0.1);
      }
      X.card(['', m[1], m[2], m[3]], s.mem.length, MEMORIES.length, 'First Camp memory');
      X.store();
      X.hud();
    },
    story = i => {
      const [id, t, L, by] = STORIES[i],
        s = st();
      if (!s.seen.includes(id)) {
        s.seen.push(id);
        X.pay(place.st[i].clone(), 5);
        snd.chord([0, 3, 5, 8]);
        if (s.seen.length === STORIES.length) X.pay(me.p.clone(), 25);
      }
      X.card(['', t, L, by], s.seen.length, STORIES.length, 'First Camp story');
      X.store();
    },
    // what is left, with a place and a name
    todo = () => {
      const s = st(),
        L = [],
        add = (p, n) => p && L.push({ p, n });
      if (!has('snow')) add(place.globe, 'a jar with weather in it');
      if (!has('signs')) add(place.machine, 'the sign machine');
      if (!has('lights')) add(place.panels[step4], 'a picture on the trail');
      if (!has('camp')) add(place.table, 'a map you can touch');
      if (!has('nope')) add(place.nope, 'a sign with an opinion');
      if (!has('kid')) add(place.home, 'somebody asleep');
      place.fires.forEach((p, i) => !s.fires.includes(i) && add(p, 'a cold fire'));
      M.cubes.forEach((m, i) => !s.cubes.includes(i) && add(m.userData.p, 'something square that smiles'));
      if (!s.foxes) add(M.fox[1].position, 'four foxes who cannot agree');
      if (!s.flag) add(place.flag, 'a flag lying low');
      if (course && !course.done)
        add(V(course.x + course.S[0].x, course.gy + 1, course.z + course.S[0].z), 'the lamp line');
      return L.sort((a, b) => a.p.distanceToSquared(me.p) - b.p.distanceToSquared(me.p));
    },
    dark = k => {
      if (!veil) {
        veil = document.createElement('div');
        veil.setAttribute('aria-hidden', 'true');
        veil.style.cssText =
          'position:fixed;inset:0;background:#04090c;opacity:0;pointer-events:none;z-index:1;transition:opacity 1.3s cubic-bezier(.45,0,.2,1)';
        document.body.append(veil);
        void veil.offsetWidth;
      }
      veil.style.opacity = k;
    },
    light1 = i => {
      const s = st(),
        f = place.fires[i].f;
      if (s.fires.includes(i)) return;
      s.fires.push(i);
      f.flare = 1;
      snd.chord([0, 2, 4, 7], 0.08);
      snd.crackle(1);
      X.pay(place.fires[i].clone().setY(place.fires[i].y + 0.8), 10);
      say(
        FIRELINE[i] +
          (s.fires.length === 4 ? ' That is all four. Ember wants to see you.' : ` ${s.fires.length} of 4.`),
        5
      );
      X.store();
      X.hud();
    },
    blow = i => {
      const f = place.fires[i].f,
        g = glowOf(T1, i);
      snd.puff(0.8);
      if (g > 0.66) {
        f.got++;
        f.flare = 1;
        snd.note(2 + f.got * 2, 0.08, 0.6);
        if (f.got >= 3) light1(i);
        else say(['', 'It caught a little. Again, when it glows.', 'Nearly. Once more.'][f.got], 2.5);
      } else {
        f.miss++;
        f.flare = 0.3;
        say(
          f.miss % 3 === 1 ? 'Too early. Wait until the embers are brightest, then blow.' : 'Ash. Wait for the glow.',
          2.5
        );
      }
    },
    glowOf = (T, i) => 0.5 + 0.5 * Math.sin(T * 2 + i * 1.7),
    face2 = i => {
      for (const j of [i, (i + 1) % 4]) foxes[j] = (foxes[j] + 1) % 4;
      snd.clunk(0.5);
      snd.note(i * 2, 0.06, 0.4);
      if (foxes.every(f => f === 2) && !st().foxes) {
        st().foxes = 1;
        X.store();
        snd.chord([0, 3, 7, 10], 0.08, 0.14);
        beam(V(first.at['fort-fox-house'].x, 0, first.at['fort-fox-house'].z + 3), 25, [1, 0.6, 0.3]);
        X.pay(M.fox[1].position.clone().setY(1.5), 20);
        say('All four look the same way. Far behind them, a green door opens.', 6);
      } else if (!st().foxes && !st().foxtold) {
        st().foxtold = 1;
        say('Turn one and its neighbour turns too. They want to look at the house that looks like them.', 6);
      }
    },
    bitten = id => !!bite && bite.id === id,
    fish = () => Object.entries(G().basket || {}).filter(e => e[1] > 0),
    sleep = i => {
      if (nap) return;
      nap = { i, t: 0, f: 0 };
      me.v.set(0, 0, 0);
      dark(0.94);
      snd.chord([7, 4, 2, 0], 0.05, 0.32);
    },
    DREAMS = [
      'You dream of a path with lamps on both sides. Somebody small is walking ahead of you, turning them on.',
      'You dream the house is a boat. All night it rocks, and nobody is steering, and nobody minds.',
      'You dream that the gate says your name. You do not remember telling it.',
      'You dream of a long road and a radio that only knows one song.'
    ];
  // ---- panels
  const showSigns = () => {
    const { el, btn, box } = X.panel(showSigns);
    X.openPanel('The sign machine');
    box.replaceChildren(
      el(
        'p',
        '',
        'Pick a paint and a word, and it spits out a sign. You can plant ten, in any camp, and take them back.'
      )
    );
    let c = st().paint ?? 1;
    const row = el('div', 'ms1'),
      pa = PAINTS.map(([n], i) =>
        btn(
          n,
          () => {
            st().paint = c = i;
            pa.forEach((b, j) => b.classList.toggle('hot', j === i));
          },
          true,
          i === c
        )
      );
    row.style.cssText = ws.style;
    row.append(...pa);
    box.append(row);
    const w = el('div');
    w.style.cssText = ws.style;
    w.append(
      ...WORDS.map((t, i) =>
        btn(
          t,
          () => {
            if (st().signs.length >= 10) return say('Ten signs is enough for anybody. Take one back first.', 4);
            X.closePanel();
            carry = { w: i, c };
            lev = 0;
            snd.clunk(0.9);
            after(0.5, () => {
              snd.pop(0.8);
              snd.coin(0.4);
              if (!has('signs')) remember('signs');
              else say(`A sign that says ${t}. Plant it wherever you like.`, 4);
            });
          },
          true,
          false
        )
      )
    );
    box.append(w);
    leave(btn);
  };
  const ws = { style: 'display:flex;flex-wrap:wrap;gap:.5em;margin:.7em 0' },
    leave = btn => {
      const r = document.querySelector('#plr');
      r.replaceChildren(btn('Back to the camp', () => X.closePanel(), true));
      document.querySelector('#play').classList.add('side');
    };
  const num = [0, 0, 0];
  const showNumber = () => {
    const { el, btn, box } = X.panel(showNumber);
    X.openPanel('The wooden kid');
    box.replaceChildren(
      el(
        'p',
        '',
        'Three dials on the board. The tags it lost hang about the camp: at the workshop, at the greenhouse and at the camper, in that order.'
      )
    );
    const w = el('div');
    w.style.cssText = 'display:flex;gap:.7em;margin:1em 0;justify-content:center';
    num.forEach((v, i) => {
      const b = btn(
        String(v),
        () => {
          num[i] = (num[i] + 1) % 10;
          b.textContent = num[i];
          snd.note(num[i], 0.06, 0.4);
          if (num.join('') === '725') {
            X.closePanel();
            after(0.5, () => {
              snd.chord([0, 2, 4, 5, 7, 9, 11], 0.07, 0.08);
              M.K.up = 0;
              remember('kid');
            });
          }
        },
        true,
        false
      );
      b.style.cssText = 'font-size:2.2em;min-width:2.1em;padding:.35em 0';
      w.append(b);
    });
    box.append(
      w,
      el(
        'p',
        'by',
        st().tags.length
          ? `Tags you have read: ${st()
              .tags.map(i => TAGS[i][0])
              .join(', ')}.`
          : 'You have not read any of the tags yet.'
      )
    );
    leave(btn);
  };
  const showTotem = () => {
    const { el, btn, box } = X.panel(showTotem);
    X.openPanel('The totem');
    const s = st();
    const p = el(
        'p',
        '',
        s.totem
          ? `It sings, you answer. Your longest song is ${s.totem}.`
          : 'It sings, you answer. Four faces, and each has its own voice.'
      ),
      w = el('div');
    w.style.cssText = 'display:grid;grid-template-columns:1fr 1fr;gap:.6em;margin:1em 0';
    const bs = FACES.map((n, i) => btn(n, () => sing(i), true, false));
    w.append(...bs);
    box.replaceChildren(p, w);
    song = { L: [], at: -1, t: 0.9, i: 0, bs, p };
    song.L.push(Math.floor(Math.random() * 4), Math.floor(Math.random() * 4), Math.floor(Math.random() * 4));
    leave(btn);
  };
  const voice = i => {
      gong = 0;
      gongI = i;
      snd.note([0, 2, 4, 7][i], 0.1, 0.8);
      [snd.croak, snd.growl, snd.hoot, snd.mew][i](0.35);
      if (song) {
        const b = song.bs[i];
        b.classList.add('hot');
        setTimeout(() => b.classList.remove('hot'), 330);
      }
    },
    sing = i => {
      if (!song || song.at >= 0 || song.t > 0) return;
      voice(i);
      if (song.L[song.i] !== i) {
        const n = song.L.length - 1,
          s = st(),
          rec = n > (s.totem || 2);
        if (rec) s.totem = n;
        X.store();
        song.p.textContent =
          n > 2
            ? `Not that one. You sang ${n} together.${rec ? ' Your longest yet.' : ''} It starts again.`
            : 'Not that one. It starts again.';
        snd.no();
        song.L = song.L.map(() => Math.floor(Math.random() * 4)).slice(0, 3);
        song.i = 0;
        song.t = 1.8;
        return;
      }
      song.i++;
      if (song.i < song.L.length) return;
      const n = song.L.length,
        s = st();
      if (n > (s.totem || 0)) {
        s.totem = n;
        if (n >= 4) X.pay(place.totem.clone(), n === 6 ? 40 : 6);
        X.store();
      }
      song.p.textContent = `${n} notes together. Here comes one more.`;
      song.L.push(Math.floor(Math.random() * 4));
      song.i = 0;
      song.t = 1.5;
    };
  let gongI = 0;
  const showRadio = () => {
    const { el, btn, box } = X.panel(showRadio);
    X.openPanel('The radio hut');
    const o = el('p', '', ''),
      r = el('input');
    o.style.cssText = 'font-size:2em;text-align:center;margin:.5em 0';
    r.type = 'range';
    Object.assign(r, { min: 88, max: 110, step: 0.1, value: st().dial || 96.2 });
    r.setAttribute('aria-label', 'Station');
    r.style.width = '100%';
    const h = el('p', 'by', 'Turn it slowly. Somebody is out there.'),
      up = () => {
        const v = +r.value,
          d = Math.abs(v - 108.7);
        o.textContent = v.toFixed(1);
        snd.scatter && d > 0.05 && Math.random() < 0.3 && snd.crackle(0.15);
        if (d < 3) snd.note(Math.max(0, 9 - Math.round(d * 3)), 0.04, 0.4);
        if (d < 0.05) {
          h.textContent = '108.7. The static sounds like somebody calling back.';
          snd.chord([0, 4, 7, 9, 7, 4], 0.06, 0.24);
          if (!st().radio) {
            st().radio = 1;
            X.pay(place.P('radio-hut', 0, 1.5, 2), 25);
            X.hud();
          }
        } else h.textContent = d < 3 ? 'Warmer.' : 'Static.';
        st().dial = v;
        X.store();
      };
    r.oninput = up;
    box.replaceChildren(o, r, h);
    o.textContent = (+r.value).toFixed(1);
    leave(btn);
  };
  const showPocket = () => {
    const { el, btn, box, row, again } = X.panel(showPocket),
      s = st(),
      c = G().caps || 0;
    X.openPanel('GOODNEEDS');
    box.replaceChildren(
      el('p', '', `Pocket: \u201cWhat you need is good. What you want is extra.\u201d You have ${c} bottle caps.`)
    );
    const buy = (n, f) => () => {
      if ((G().caps || 0) < n) return;
      G().caps -= n;
      snd.coin(1);
      f();
      again();
    };
    row(
      'Marshmallows',
      `Three of them. Roast one over any fire that burns here. You have ${s.marsh || 0}.`,
      btn(
        '6 caps',
        buy(6, () => (s.marsh = (s.marsh || 0) + 3)),
        c >= 6
      )
    );
    row(
      'Glow powder',
      'Rub it on your shoes. For two minutes every step leaves a light behind.',
      btn(
        dust > 0 ? `${Math.ceil(dust)} s left` : '12 caps',
        buy(12, () => (dust = 120)),
        c >= 12 && dust <= 0
      )
    );
    row(
      'A bag of fireflies',
      'Ten of them. They were only resting.',
      btn(
        '15 caps',
        buy(15, () => X.more(10)),
        c >= 15
      )
    );
    row(
      'The smiling cubes',
      s.cubes.length === 8
        ? 'All eight are home. Pocket counts them every night.'
        : `${s.cubes.length} of 8 are home. Bring them all, and there is a hat in it. Pocket will tell you where one of them went.`,
      btn(
        s.cubes.length === 8 ? 'All home' : '3 caps',
        () => {
          const i = CUBED.findIndex((_, j) => !s.cubes.includes(j));
          if (i < 0 || (G().caps || 0) < 3) return;
          G().caps -= 3;
          snd.coin(0.6);
          X.closePanel();
          beam(M.cubes[i].userData.p, 45, [1, 0.6, 0.8]);
          talk('pocket', `One of them is ${CUBED[i][3]}. I put a light on it.`);
          X.hud();
        },
        s.cubes.length < 8 && c >= 3
      )
    );
    leave(btn);
  };
  const showCart = () => {
    const { el, btn, box, row } = X.panel(showCart),
      c = G().caps || 0,
      s = st(),
      free = s.chef && s.chefday !== G().nights;
    X.openPanel('Hot dogs');
    box.replaceChildren(
      el(
        'p',
        '',
        `Relish: \u201cOne topping. That is the rule. Nobody knows who made it.\u201d ${free ? 'The first one tonight is on the house, chef.' : `You have ${c} bottle caps.`}`
      )
    );
    for (const [id, n, how, cost] of BITES)
      row(
        n,
        how,
        btn(
          bitten(id) ? `${Math.ceil(bite.t)} s left` : free ? 'Free' : `${cost} caps`,
          () => {
            if (!free) {
              if ((G().caps || 0) < cost) return;
              G().caps -= cost;
              snd.coin(0.8);
            } else s.chefday = G().nights;
            X.closePanel();
            bite = { id, t: 60, n };
            X.dress();
            snd.munch(1);
            kids.wave();
            say(`${n}. ${how}`, 4);
            X.store();
            X.hud();
          },
          !bitten(id) && (free || c >= cost)
        )
      );
    leave(btn);
  };
  const showMarket = () => {
    const { el, btn, box, row, again } = X.panel(showMarket),
      g = G(),
      r = (g.rip ||= {}),
      bits = r.scrap || 0,
      F = fish(),
      n = F.reduce((a, e) => a + e[1], 0);
    X.openPanel('The market');
    box.replaceChildren(
      el(
        'p',
        '',
        `Nobody minds the stalls. There is a tin for the money and a list. You have ${g.caps || 0} bottle caps and ${bits} scrap.`
      )
    );
    row(
      'Fish',
      n ? `You carry ${n}. Four caps for each.` : 'Catch some and bring them. Four caps for each.',
      btn(
        n ? `Sell ${n}` : 'No fish',
        () => {
          for (const [id] of fish()) g.basket[id] = 0;
          X.pay(me.p.clone().setY(me.p.y + 0.5), n * 4);
          snd.coin(1);
          again();
        },
        n > 0
      )
    );
    row(
      'Scrap for caps',
      'One piece of scrap for three caps.',
      btn(
        '1 scrap',
        () => {
          r.scrap--;
          g.caps = (g.caps || 0) + 3;
          snd.clunk(0.4);
          again();
        },
        bits > 0
      )
    );
    row(
      'Caps for scrap',
      'Somebody always brings a cart from Ripio.',
      btn(
        '6 caps',
        () => {
          g.caps -= 6;
          r.scrap = (r.scrap || 0) + 1;
          snd.coin(0.6);
          again();
        },
        (g.caps || 0) >= 6
      )
    );
    leave(btn);
  };

  // ------------------------------------------------------------ the animals talk
  const LINES = {
    ember: () => {
      const s = st(),
        L = [];
      if (s.fires.length === 4 && !s.scarf) {
        s.scarf = 1;
        X.give('scarf');
        return ['Four fires. I can feel my tail again. Here, I knitted this while I waited.'];
      }
      if (!s.met.includes('ember'))
        L.push('You came back. Everybody starts here, and then they forget. Sit down a minute.');
      const m = MEMORIES.find(q => !has(q[0]));
      if (m) L.push(m[6], 'Every memory you wake up puts something back where it was. I have been counting.');
      if (s.fires.length < 4)
        L.push(
          `There used to be four fires. ${s.fires.length ? `${4 - s.fires.length} ${s.fires.length === 3 ? 'is' : 'are'} still cold.` : 'All of them went out.'} Blow when the embers are brightest.`
        );
      L.push(
        'The foxes by the trail are older than me. They only want to look at the same thing.',
        'Listen to the totem. If you answer it right, it goes on.',
        'At night the lamp line looks like somebody climbing with a candle.'
      );
      return L;
    },
    ploop: () => {
      const s = st();
      if (!has('snow'))
        return [
          'I am a captain. I have a hat, and a pond, and no boat.',
          'The boat left when the snow did. Ask the jar by the fire.'
        ];
      if (!s.lap)
        return [
          'There she is! Seven lights on the water. Row through them all, and mind the lilies.',
          'There is a hole in her. It is above the water. Mostly.'
        ];
      if (s.lap > 28) return [`${s.lap} seconds. Good. My grandmother does it in 28, and she is a tadpole.`];
      if (!s.ace) {
        s.ace = 1;
        X.pay(M.folk.ploop.p.clone(), 40);
        X.store();
        return [`${s.lap} seconds! You are the captain now. I am also still the captain.`];
      }
      return ['Two captains, one pond. It works if nobody gives orders.'];
    },
    relish: () => {
      const s = st();
      if ((s.gold || 0) >= 3 && !s.chef) {
        s.chef = 1;
        X.store();
        X.hud();
        return ['Three golden ones! You have the hands. Your first hot dog is free now, every night. Chef.'];
      }
      if (!s.met.includes('relish')) return ['I cook. I do not talk. That was the talking.'];
      return s.chef
        ? ['Chef.']
        : [
            `A marshmallow is done when it is golden, not before, and not black. Show me three. You have ${s.gold || 0}.`,
            'Pocket sells them. Any fire will do.'
          ];
    }
  };
  const talk = (id, line) => {
    const f = M.folk[id],
      s = st();
    if (!line) {
      const L = LINES[id]();
      if (!s.met.includes(id)) {
        f.i = 0;
        line = L[0];
        s.met.push(id);
        X.pay(f.p.clone(), 3);
      } else line = L[f.i++ % L.length];
    }
    f.talk = Math.min(5, 1.2 + line.length * 0.035);
    f.wave = Math.max(f.wave, 1);
    f.say = 0;
    say(`${f.o.n}: \u201c${line}\u201d`, Math.min(9, 3 + line.length * 0.055));
    X.store();
  };

  // ------------------------------------------------------------ rides
  const boat = { a: 0, v: 0, w: 0, p: V(), home: null, t: 0, back: 0, tip: 0, lap: null },
    bobs = Array.from({ length: 7 }, (_, i) => {
      const a = 2.1 + (i * TAU) / 7;
      return V(POND.x + 0.8 + Math.cos(a) * POND.rx * 0.6, 0.35, POND.z + Math.sin(a) * POND.rz * 0.58);
    }),
    swing = { a: 0.06, w: 0, t: 0 },
    seat = { p: V(), q: new THREE.Quaternion(), st: 0 };
  let fly = null,
    fell = 0;
  const startSlide = () => {
      ride = { k: 'slide', t: 0 };
      snd.flap(0.8);
    },
    startSwing = () => {
      ride = { k: 'swing' };
      swing.w += 0.9;
      snd.clunk(0.3);
      if (!st().swing)
        say(
          `${X.touch ? 'Press Up' : 'Press space'} at the bottom of every swing to go higher. Let go on the way up.`,
          6
        );
    },
    startBoat = () => {
      const l = first.late['rowboat-a'];
      if (!boat.home) {
        boat.home = l.m.position.clone();
        boat.a0 = l.m.rotation.y;
        boat.p.copy(boat.home);
        boat.a = boat.a0;
      }
      boat.back = 0;
      for (const c of first.stand.find(o => o.k === 'rowboat-a')?.cols || []) {
        c.h0 ??= [c.y0, c.y1];
        c.y0 = c.y1 = -90;
      }
      ride = { k: 'boat' };
      boat.lap = null;
      snd.splash(0.4);
      say(
        X.touch
          ? 'Push the stick where you want to go. Seven lights, one after the other.'
          : 'Row with W, A, S and D. Seven lights, one after the other.',
        6
      );
    };
  const stop = () => {
    const r = ride;
    ride = null;
    kids.seat = null;
    return r;
  };
  const letGo = () => {
      if (ride?.k !== 'swing') return;
      stop();
      const L = Q.SWINGL,
        vz = swing.w * L * Math.cos(swing.a),
        vy = swing.w * L * Math.sin(swing.a);
      me.p.y += 0.25;
      kids.fling(Math.max(2.5, vy + 3.2));
      me.v.set(0, 0, vz * 1.25);
      fly = { x: me.p.x, z: me.p.z, v: vz * 1.25, t: 0 };
      snd.flap(0.9);
    },
    ashore = () => {
      // the closest dry spot, or the dock
      let best = null,
        d = 1e9;
      const look = (x, z, y) => {
        const q = Math.hypot(x - boat.p.x, z - boat.p.z);
        if (q < d) {
          d = q;
          best = V(x, y, z);
        }
      };
      const k = first.at['dock-rope'];
      look(k.x + 0.5, k.z + 1.6, k.y + 0.62);
      for (let i = 0; i < 24; i++) {
        const a = (i * TAU) / 24,
          x = POND.x + Math.cos(a) * POND.rx * 1.3,
          z = POND.z + Math.sin(a) * POND.rz * 1.3;
        if (!W.collide(V(x, ground(x, z) + 0.7, z), 0.5)) look(x, z, ground(x, z));
      }
      stop();
      boat.back = 0.01;
      hop = { a: me.p.clone(), b: best.setY(best.y + kids.floor + 0.05), t: 0 };
      snd.splash(0.5);
    };
  let hop = null;
  // how done it is after t seconds: 0 white, 1 golden, 2 burnt
  const toast = t => sm(t / 4.2) + sm((t - 6.2) / 1.6);
  const roast = i => {
      if (!(st().marsh > 0) || stick) return;
      st().marsh--;
      stick = { i, t: 0, k: 0 };
      snd.crackle(0.5);
      say('Hold it over the fire. Take it out when it is golden.', 3.5);
      X.store();
    },
    eat = () => {
      const t = stick.t,
        s = st();
      stick.done = 0.01;
      if (t < 4.2) say('Warm, white and sad. It needed longer.', 3);
      else if (t < 6.4) {
        s.gold = (s.gold || 0) + 1;
        snd.munch(1);
        snd.chord([4, 7, 9], 0.07, 0.06);
        me.rush = 12;
        X.pay(me.p.clone().setY(me.p.y + 0.6), 3);
        say(
          s.gold === 3 && !s.chef
            ? 'Golden. That makes three. Relish should hear about this.'
            : 'Golden. You feel quick.',
          3.5
        );
      } else say('That one is a torch now.', 3);
      X.store();
      X.hud();
    };

  const api = {
    st,
    spread,
    furnish,
    // asked for once the camp's own things stand, and then for every plant
    keeps: () => (keep.length ? keep : spread()),
    get place() {
      return place;
    },
    get M() {
      return M;
    },
    get course() {
      return course;
    },
    get ride() {
      return ride;
    },
    get snow() {
      return sm(snow);
    },
    get boat() {
      return boat;
    },
    bobs,
    get swing() {
      return swing;
    },
    get foxes() {
      return foxes;
    },
    get bite() {
      return bite;
    },
    get ready() {
      return ready;
    },
    get asleep() {
      return !!nap;
    },
    get seat() {
      return ride && ride.k !== 'hop' ? seat : null;
    },
    // somebody else decides where you are
    get on() {
      return !!ride || !!hop || !!nap || !!stick;
    },
    has: bitten,
    glow: i => glowOf(T1, i),
    blow,
    remember,
    todo,
    fish,
    talk,
    twist: face2,
    plant(w, c) {
      carry = { w, c };
      return place1();
    },
    eat,
    letGo,
    // first thing when the camp is built again: what stands already
    grown: () => MEMORIES.filter(m => has(m[0])).flatMap(m => [m[4], m[5]]),
    get clock() {
      return boat.lap ? `Seven lights: ${boat.lap.t.toFixed(1)} s` : stick && !stick.done ? 'Roasting' : '';
    },
    action() {
      if (ride?.k === 'swing') return { x: letGo, say: 'Let go', p: me.p };
      if (ride?.k === 'boat') return { x: ashore, say: 'Step ashore', p: me.p };
      if (stick && !stick.done) return { x: eat, say: 'Take it out', p: me.p };
      return null;
    },
    goal() {
      const s = st();
      return `First Camp: memories ${s.mem.length} of 6, cubes ${s.cubes.length} of 8, fires ${s.fires.length} of 4`;
    },
    see(see) {
      for (const o of signs)
        if (me.p.distanceToSquared(o.p) < 12 && !carry)
          see(o.p, 2, 2, { x: () => unplant(o), say: 'Take the sign back', p: o.p });
      if (carry && kids.on && kids.hop.mode === 'ground' && ground(me.p.x, me.p.z) > 0)
        see(tmp.copy(me.p).clone(), 2, 0, { x: place1, say: 'Plant the sign here', p: me.p });
      if (!ready || me.p.z > -76 || me.p.x > 172) return;
      const s = st(),
        d2 = (p, r) => p && me.p.distanceToSquared(p) < r * r,
        on = (p, r, seen, x, t) => d2(p, r + 1) && see(p, r, seen, { x, say: t, p }),
        late = k => first.late[k]?.on;
      on(place.globe, 2.6, has('snow') ? 1 : 0, () => shakeIt(), 'Shake it');
      on(
        t2
          .copy(place.machine)
          .setY(place.machine.y + 1.2)
          .clone(),
        2.9,
        0,
        showSigns,
        'Pull the lever'
      );
      on(
        tmp
          .copy(place.table)
          .setY(place.table.y + 1)
          .clone(),
        2.8,
        0,
        () => {
          thread();
          trail = 0;
          snd.chord([0, 2, 4, 5, 7, 9], 0.05, 0.16);
          remember('camp');
        },
        'Trace the paths'
      );
      on(
        place.nope.clone().setY(place.nope.y + 1.4),
        2.8,
        0,
        () => {
          const q = todo().find(o => o.p !== place.nope);
          snd.no();
          aim = q ? q.p : null;
          if (!has('nope')) remember('nope');
          else say(q ? `Nope. But that way there is ${q.n}.` : 'Nope. There is nothing left to find. Stay anyway.', 5);
          if (q) beam(q.p, 30);
        },
        'Ask the way'
      );
      if (!has('kid')) on(place.home, 2.8, 0, showNumber, 'Look at the dials');
      else
        on(
          M.kid.position.clone().setY(M.kid.position.y + 0.6),
          2.4,
          2,
          () => {
            kids.wave();
            M.K.wave = 2;
            snd.chord([7, 9, 12], 0.05, 0.07);
            say(
              [
                'It waves. It has only known you for a minute.',
                'It bows, and its hat falls off, and it catches it.',
                'Whatever you do, it does too. Try jumping.'
              ][Math.floor(Math.random() * 3)],
              3.5
            );
          },
          'Say hello'
        );
      if (!has('kid'))
        place.tags.forEach((p, i) =>
          on(
            p,
            2.6,
            s.tags.includes(i) ? 2 : 0,
            () => {
              if (!s.tags.includes(i)) s.tags.push(i);
              snd.tink(0.8);
              say(
                `A wooden tag from ${TAGS[i][1]}. It says ${TAGS[i][0]}.${s.tags.length === 3 ? ' That is all three. Workshop, greenhouse, camper.' : ''}`,
                5
              );
              X.store();
            },
            'Read the tag'
          )
        );
      place.fires.forEach((p, i) => {
        const q = V(p.x, p.y + 0.6, p.z);
        if (!s.fires.includes(i)) on(q, 3, 0, () => blow(i), 'Blow on the embers');
        else if (s.marsh > 0 && kids.on) on(q, 3, 1, () => roast(i), 'Roast a marshmallow');
        else if (kids.on && fish().length) on(q, 3, 1, () => X.cook(), 'Cook your catch');
      });
      if (!s.foxes)
        M.fox.forEach((m, i) => on(m.position.clone().setY(m.position.y + 0.5), 2, 0, () => face2(i), 'Turn the fox'));
      if (M.mask && s.foxes && !(G().own || []).includes('foxy'))
        on(
          M.mask.position,
          2.3,
          0,
          () => {
            X.give('foxy');
            X.store();
          },
          'Take the mask'
        );
      on(
        place.jar,
        2.9,
        jarT > 0 ? 2 : 0,
        () => {
          if (jarT > 0) {
            snd.tink(0.4);
            return say(`The jar is filling up again. Give them ${Math.ceil(jarT / 10) * 10} seconds.`, 3);
          }
          jarT = 150;
          X.more(8);
          say('You knock on the glass. Eight of them come out to see who it is.', 4);
        },
        'Knock on the jar'
      );
      on(place.totem, 2.6, 0, showTotem, 'Sing with the totem');
      on(place.wall, 2.9, 0, () => X.wardrobe(), 'Try on a face');
      if (!s.flag)
        on(
          place.flag.clone().setY(place.flag.y + 1.3),
          2.6,
          0,
          () => {
            s.pull = (s.pull || 0) + 1;
            snd.clunk(0.25);
            snd.note(s.pull, 0.07, 0.4);
            if (s.pull >= 7) {
              s.flag = 1;
              X.pay(place.flag.clone().setY(place.flag.y + 2), 15);
              snd.chord([0, 4, 7, 12], 0.08, 0.12);
              say('Up it goes. Now everybody on the path can see that the camp is open.', 5);
            }
            X.store();
          },
          'Pull the rope'
        );
      if (kids.on && !ride) {
        on(place.slide.clone().setY(place.slide.y + 0.9), 1.7, 0, startSlide, 'Slide down');
        on(tmp.set(place.knot.x, place.knot.y - 3.1, place.knot.z).clone(), 2.3, 0, startSwing, 'Get on the swing');
        if (late('rowboat-a') && boat.back === 0)
          on(first.late['rowboat-a'].m.position.clone().setY(0.8), 4, 0, startBoat, 'Get in the boat');
        for (const [i, [p, , k]] of place.beds.entries())
          if (!k || late(k)) on(p, 2.1, 2, () => sleep(i), 'Lie down for a bit');
      }
      if (late('radio-hut')) on(place.P('radio-hut', 0, 1.3, 1.9), 2.8, s.radio ? 1 : 0, showRadio, 'Turn the dial');
      if (late('watch-tower'))
        on(
          place.P('watch-tower', 0, 1.3, 1.6),
          3,
          0,
          () => {
            const L = todo();
            snd.chord([0, 5, 9, 12], 0.08, 0.1);
            for (const q of L) beam(q.p, 50);
            X.jolt(0.3);
            say(
              L.length
                ? `The beacon turns. ${L.length} ${L.length === 1 ? 'light stands' : 'lights stand'} over what you have not done yet.`
                : 'The beacon turns, and finds nothing left to show you.',
              6
            );
          },
          'Light the beacon'
        );
      if (late('shack'))
        on(
          place.P('shack', 0, 1.3, 2),
          2.6,
          1,
          () => {
            snd.clunk(0.6);
            after(0.5, () => snd.clunk(0.5));
            say(
              [
                'You knock. Somebody knocks back.',
                '\u201cNobody is home,\u201d says somebody.',
                'A light goes on, and off again. Very quietly.'
              ][knocks++ % 3],
              4
            );
          },
          'Knock'
        );
      for (const i in STORIES) {
        if (+i === 4 && !has('snow')) continue;
        if (+i === 4 ? s.seen.includes('globe') : false) continue;
        on(
          place.st[i],
          2.7,
          s.seen.includes(STORIES[i][0]) ? 2.4 : 0,
          () => story(+i),
          s.seen.includes(STORIES[i][0]) ? 'Look again' : 'Look closer'
        );
      }
      on(place.hatch, 2.8, 0, showPocket, 'Ask Pocket');
      on(place.cart, 2.4, 1, showCart, 'Buy a hot dog');
      on(place.market, 3, 1, showMarket, 'Look at the market');
      for (const id of ['ember', 'ploop', 'relish'])
        on(M.folk[id].p, 2.6, 0.2, () => talk(id), `Talk to ${M.folk[id].o.n}`);
    },
    tick(dt, T, go) {
      T1 = T;
      for (const o of soon.filter(o => (o.t -= dt) <= 0)) {
        soon.splice(soon.indexOf(o), 1);
        o.f();
      }
      // the cube hat bounces
      if (kids.hop.mode === 'fall') fell = Math.min(fell, kids.hop.vy);
      else {
        if (
          kids.hop.mode === 'ground' &&
          fell < -8.5 &&
          X.is('cube') &&
          kids.on &&
          go &&
          !ride &&
          !X.climbs.some(c => c.run)
        ) {
          kids.fling(Math.min(9, -fell * 0.6));
          snd.pop(0.6);
        }
        fell = 0;
      }
      // somewhere else, or not a kid any more: whatever you sat on goes on without you
      if (ride && (!kids.on || (ride.last && ride.last.distanceTo(me.p) > 6))) {
        if (ride.k === 'boat') boat.back = 0.01;
        ride = null;
      }
      for (const o of signs) o.k = Math.min(1, o.k + dt * 2.2);
      if (bite) {
        bite.t -= dt;
        if (bite.t <= 0) {
          say(`The ${bite.n.toLowerCase()} has worn off.`, 2.5);
          bite = null;
          X.dress();
        }
      }
      dust = Math.max(0, dust - dt);
      snowT = Math.max(0, snowT - dt);
      snow += ((snowT > 0 ? 1 : 0) - snow) * damp(snowT > 0 ? 1.1 : 0.5, dt);
      if (snow < 0.004) snow = 0;
      beams = beams.filter(
        b =>
          (b.t -= dt) > 0 &&
          !(b.t < b.n - 2 && Math.hypot(b.p.x - me.p.x, b.p.z - me.p.z) < 2.4 && (b.t = Math.min(b.t, 1.2)) < 0)
      );
      if (!ready) return;
      const s = st(),
        here = me.p.z < -78 && me.p.x < 172 && me.p.x > 38;
      jarT = Math.max(0, jarT - dt);
      shake += dt;
      trail += dt;
      lev += dt;
      gong += dt;
      if (here && go && !s.far) {
        s.far = 1;
        X.store();
        snd.chord([0, 3, 5, 7], 0.08, 0.12);
        say('THE FIRST CAMP. This is where everybody woke up, the first time.', 6);
        after(7, () => say('Talk to Ember, the fox by the big fire. Every memory you wake up puts something back.', 7));
      }
      // a memory puts something back
      if (pend && !X.open() && go) {
        pend.t += dt;
        if (pend.t > 0.7 && !pend.a) {
          pend.a = 1;
          const m = pend.m,
            l = first.late[m[4]];
          first.grow(m[4]);
          snd.chord([0, 2, 4, 7, 9], 0.07, 0.1);
          X.pop(t2.set(l.o.x, l.o.y + 1, l.o.z));
          beam(t2, 35);
          X.jolt(0.25);
          say(`Something is back: ${LATEN[m[4]]}. Follow the light.`, 6);
        }
        if (pend.t > 2.2) {
          const l = first.late[pend.m[5]];
          first.grow(pend.m[5]);
          beam(t2.copy(l.m.position), 20, [1, 0.6, 0.8]);
          snd.chord([5, 7, 12], 0.06, 0.1);
          pend = null;
          if (s.mem.length === 6 && !s.all) {
            s.all = 1;
            X.store();
            after(6.5, () => {
              X.pay(me.p.clone().setY(me.p.y + 1), 120);
              say('All six. The cube stack is as tall as it ever was, and the camp remembers you too.', 8);
            });
          }
        }
      }
      // the fires
      place.fires.forEach((p, i) => {
        const f = p.f,
          lit = s.fires.includes(i);
        f.k += ((lit ? 1 : 0) - f.k) * damp(1.6, dt);
        f.flare *= Math.exp(-2.2 * dt);
        if (!lit && bitten('chili') && Math.hypot(p.x - me.p.x, p.z - me.p.z) < 4) light1(i);
      });
      // cubes come along when you touch them
      if (go && here)
        M.cubes.forEach((m, i) => {
          if (s.cubes.includes(i) || m.userData.go) return;
          if (i === 3 && !s.foxes) return;
          if (
            tmp
              .copy(m.userData.p)
              .setY(m.userData.p.y + 0.6)
              .distanceToSquared(me.p) < 2.3
          ) {
            m.userData.go = 0.001;
            s.cubes.push(i);
            snd.chord([0, 4, 7, 11], 0.07, 0.07);
            X.pop(m.userData.p.clone().setY(m.userData.p.y + 0.3));
            X.pay(m.userData.p.clone().setY(m.userData.p.y + 0.4), 8);
            if (s.cubes.length === 8) {
              after(1, () => {
                X.give('cube');
                X.store();
              });
            } else say(`A cube with a smile. It goes home by itself. ${s.cubes.length} of 8.`, 4);
            X.store();
            X.hud();
          }
        });
      // four pictures
      if (go && here && !has('lights')) {
        const p = place.panels[step4];
        if (p && Math.hypot(p.x - me.p.x, p.z - me.p.z) < 2.9 && me.p.y < p.y + 4) {
          step4++;
          snd.chord([step4, step4 + 2, step4 + 4], 0.08, 0.1);
          X.pop(p.clone().setY(p.y + 1));
          if (step4 === 4) remember('lights');
          else
            say(
              [
                '',
                'A trail into the trees. The lights go on without you.',
                'A paper bag with a candle in it. Two more.',
                'Dots and dashes. They say HOME. One more.'
              ][step4],
              4.5
            );
        }
      }
      // the totem sings
      if (song) {
        if (!X.open()) song = null;
        else {
          song.t -= dt;
          if (song.t <= 0 && song.i === 0 && song.at < song.L.length && !song.heard) {
            song.at++;
            if (song.at < song.L.length) {
              voice(song.L[song.at]);
              song.t = 0.56;
            } else {
              song.at = -1;
              song.t = 0;
              song.heard = song.L.length;
              song.p.textContent = 'Your turn.';
            }
          }
          if (song.heard && (song.heard !== song.L.length || song.t > 0.5)) {
            song.heard = 0;
            song.at = -1;
          }
        }
      }
      if (nap) {
        nap.t += dt;
        me.v.multiplyScalar(1 - damp(12, dt));
        if (!nap.f && nap.t > 1.5) {
          nap.f = 1;
          X.card(
            ['', 'A dream', [DREAMS[nap.i]], `Slept in ${place.beds[nap.i][1]}`],
            nap.i + 1,
            place.beds.length,
            'Bed'
          );
        } else if (nap.f === 1 && nap.t > 1.7 && !X.open()) {
          nap.f = 2;
          nap.t = 0;
          dark(0);
          me.rush = 40;
          snd.chord([0, 2, 4, 7], 0.05, 0.16);
          say('Well rested. You run faster for a while.', 3.5);
        } else if (nap.f === 2 && nap.t > 1.1) nap = null;
      }
      if (stick) {
        if (stick.done) {
          stick.done += dt;
          if (stick.done > 0.7) stick = null;
        } else {
          stick.t += dt;
          if (stick.t > 9.5) eat();
          me.v.set(0, me.v.y, 0);
        }
      }
      // ---- rides
      const J = X.jump(),
        L = Q.SWINGL;
      if (hop) {
        hop.t += dt / 0.8;
        const u = sm(hop.t);
        me.p.lerpVectors(hop.a, hop.b, u);
        me.p.y += Math.sin(u * Math.PI) * 1.2;
        me.v.set(0, 0, 0);
        kids.hop.mode = 'fall';
        kids.hop.vy = kids.hop.t = 0;
        if (hop.t >= 1) hop = null;
      }
      // the swing hangs, and blows about a little
      const g = 9.8 / L;
      swing.w += (-g * Math.sin(swing.a) - swing.w * (ride?.k === 'swing' ? 0.06 : 0.45)) * dt;
      if (ride?.k !== 'swing') swing.w += Math.sin(T * 0.7) * 0.012 * dt * 6;
      swing.a += swing.w * dt;
      if (Math.abs(swing.a) > 1.15) {
        swing.a = 1.15 * Math.sign(swing.a);
        swing.w *= 0.4;
      }
      if (ride) {
        me.v.set(0, 0, 0);
        kids.hop.mode = 'ground';
        kids.hop.vy = 0;
      }
      // the view comes round behind you, so that you fly off ahead and not into the glass
      if ((ride?.k === 'swing' || ride?.k === 'slide') && (ride.view = (ride.view || 0) + dt) < 1.4)
        me.yaw += turn(me.yaw, Math.PI) * damp(4.5, dt) * sm(ride.view * 4);
      if (ride?.k === 'swing') {
        swing.t -= dt;
        if (J && !ride.held && swing.t <= 0) {
          const good = Math.abs(swing.a) < 0.4;
          swing.t = 0.35;
          if (good) {
            swing.w += Math.sign(swing.w || 1) * 0.42;
            snd.note(Math.min(9, Math.round(Math.abs(swing.w) * 3)), 0.06, 0.4);
            ride.got = (ride.got || 0) + 1;
          } else {
            swing.w *= 0.93;
            snd.flap(0.2);
          }
        }
        ride.held = J;
        if (Math.abs(swing.w) > 2.9) swing.w = 2.9 * Math.sign(swing.w);
        seat.p.set(
          place.knot.x,
          place.knot.y - Math.cos(swing.a) * (L + 0.1),
          place.knot.z + Math.sin(swing.a) * (L + 0.1)
        );
        seat.q.setFromEuler(E.set(-swing.a, 0, 0));
        seat.st = seat.glee = 0;
        me.p.copy(seat.p).setY(seat.p.y + 0.5);
      } else if (ride?.k === 'slide') {
        ride.t += dt * (0.35 + 1.1 * Math.min(1, ride.t * 1.3));
        const v = Math.min(1, ride.t / 1.5),
          D = 3.3,
          y =
            v < 0.1
              ? D
              : v > 0.86
                ? 0.42 - (v - 0.86) * 0.5
                : 0.42 + (D - 0.42) * (0.5 + 0.5 * Math.cos(((v - 0.1) / 0.76) * Math.PI)),
          o = first.at.treehouse,
          e = 0.01,
          slope =
            v < 0.1 || v > 0.86
              ? 0
              : (-(D - 0.42) * 0.5 * Math.sin(((v - 0.1) / 0.76) * Math.PI) * Math.PI) / 0.76 / 4.1;
        ride.s = (ride.s || 0) + (slope - (ride.s || 0)) * damp(14, dt + e * 0);
        seat.p.set(o.x + 1, o.y + y + 0.16, o.z + 2 + 4.1 * v);
        // you sit up and lean back a little; the legs lie along the slide
        ride.lean = (ride.lean || 0) + (Math.atan(-ride.s) - (ride.lean || 0)) * damp(9, dt);
        seat.q.setFromEuler(E.set(-0.16 + 0.12 * ride.lean, 0, 0));
        seat.legs = 0.04 + ride.lean * 1.05;
        seat.glee = sm(ride.t * 3.5);
        seat.st = 0;
        me.p.copy(seat.p).setY(seat.p.y + 0.5);
        if (Math.floor(ride.t * 9) !== ride.n) {
          ride.n = Math.floor(ride.t * 9);
          snd.note(Math.max(0, 9 - ride.n), 0.04, 0.2);
        }
        if (v >= 1) {
          stop();
          kids.fling(3.6);
          me.v.set(0, 0, 7);
          snd.pop(0.7);
          if (!s.slid) {
            s.slid = 1;
            X.pay(me.p.clone(), 5);
            X.store();
          }
        }
      }
      const l = first.late['rowboat-a'];
      if (l?.on && boat.home) {
        const rowing = ride?.k === 'boat';
        if (rowing) {
          const ix = me.ix || 0,
            iz = me.iz || 0,
            a = me.yaw,
            f = Math.hypot(ix, iz) > 0.15;
          boat.t += dt * (f ? 1 : 0.4);
          if (f) {
            // the stick says where to, the boat takes its time
            const dx = ix * Math.cos(a) + iz * Math.sin(a),
              dz = -ix * Math.sin(a) + iz * Math.cos(a),
              to = Math.atan2(dx, dz),
              d = turn(boat.a, to),
              pull = Math.max(0, Math.sin(boat.t * 5.2));
            boat.w += cl(d * 2.6, -2, 2) * dt * 3.4;
            boat.v += pull * 5.4 * Math.max(0.15, Math.cos(d)) * dt;
            if (pull > 0.5 !== !!boat.in) {
              boat.in = pull > 0.5;
              if (boat.in) {
                snd.splash(0.16);
                X.ripple(boat.p.x + Math.cos(boat.a) * 1.1, boat.p.z - Math.sin(boat.a) * 1.1, 0.5, 1.4);
                X.ripple(boat.p.x - Math.cos(boat.a) * 1.1, boat.p.z + Math.sin(boat.a) * 1.1, 0.5, 1.4);
              }
            }
          }
        } else if (boat.back > 0) {
          // it drifts home by itself
          tmp.copy(boat.home).sub(boat.p).setY(0);
          const d = tmp.length();
          if (d < 0.08) {
            boat.back = 0;
            boat.p.copy(boat.home);
            boat.v = boat.w = 0;
            for (const c of first.stand.find(o => o.k === 'rowboat-a')?.cols || []) if (c.h0) [c.y0, c.y1] = c.h0;
          } else {
            boat.p.addScaledVector(tmp, Math.min(1, dt * Math.min(0.9, 1.4 / d)));
            boat.a += turn(boat.a, boat.a0) * damp(1.2, dt);
          }
          boat.v *= Math.exp(-3 * dt);
        }
        boat.v *= Math.exp(-0.75 * dt);
        boat.w *= Math.exp(-2.6 * dt);
        boat.a += boat.w * dt;
        if (rowing) {
          const nx = boat.p.x + Math.sin(boat.a) * boat.v * dt,
            nz = boat.p.z + Math.cos(boat.a) * boat.v * dt,
            dock = Math.abs(nz + 108.4) < 4.9 && nx < first.at['dock-rope'].x + 2.5;
          if (Math.hypot((nx - POND.x) / POND.rx, (nz - POND.z) / POND.rz) < 0.8 && !dock) {
            boat.p.x = nx;
            boat.p.z = nz;
          } else {
            if (Math.abs(boat.v) > 0.8) snd.clunk(0.3);
            boat.v *= -0.35;
            // and a push back to open water
            boat.p.x += (POND.x + 1 - boat.p.x) * dt * 0.25;
            boat.p.z += (POND.z - boat.p.z) * dt * 0.25;
          }
        }
        boat.tip += (cl(boat.w * 0.14, -0.2, 0.2) - boat.tip) * damp(4, dt);
        const y = boat.home.y + Math.sin(T * 1.5) * 0.025;
        l.m.position.set(boat.p.x, y, boat.p.z);
        l.m.rotation.set(Math.sin(T * 1.1) * 0.014, boat.a, boat.tip + Math.sin(T * 1.3) * 0.016);
        if (rowing) {
          seat.p.set(boat.p.x, y + 0.5, boat.p.z);
          seat.q.setFromEuler(E.set(l.m.rotation.x, boat.a, l.m.rotation.z, 'YXZ'));
          seat.st = Math.sin(boat.t * 5.2) * 0.16;
          me.p.copy(seat.p).setY(seat.p.y + 0.6);
          // seven lights, in order
          if (!boat.lap && boat.v > 0.4) boat.lap = { t: 0, i: 0 };
          if (boat.lap) {
            boat.lap.t += dt;
            const q = bobs[boat.lap.i];
            if (Math.hypot(q.x - boat.p.x, q.z - boat.p.z) < 1.7) {
              boat.lap.i++;
              snd.note(boat.lap.i + 1, 0.09, 0.7);
              X.pop(q);
              if (boat.lap.i === 7) {
                const t = Math.round(boat.lap.t * 10) / 10,
                  one = !s.lap,
                  rec = one || t < s.lap;
                if (rec && !X.bent()) s.lap = t;
                X.pay(q.clone().setY(1), one ? 25 : 6);
                snd.chord([0, 4, 7, 9, 12], 0.08, 0.09);
                say(
                  `All seven lights in ${t} seconds.${!one && rec ? ' Your fastest yet.' : one ? ' Tell the captain.' : ` Your best is ${s.lap}.`}`,
                  5
                );
                boat.lap = null;
                boat.v *= 0.3;
                X.store();
              }
            }
          }
        } else boat.lap = null;
      }
      if (ride) (ride.last ||= V()).copy(me.p);
      // how far the swing threw you
      if (fly) {
        fly.t += dt;
        if (kids.hop.mode === 'ground' || fly.t > 4 || kids.hop.mode === 'glide') {
          const d = Math.round(Math.hypot(me.p.x - fly.x, me.p.z - fly.z) * 10) / 10;
          if (kids.hop.mode === 'ground' && fly.t > 0.2) {
            const one = !s.swing,
              rec = d > (s.swing || 0);
            if (rec && !X.bent()) s.swing = d;
            if (one || (rec && d > 5)) X.pay(me.p.clone(), one ? 8 : 5);
            say(`${d} metres through the air.${rec && !one ? ' Your longest yet.' : ''}`, 3.5);
            X.store();
          }
          fly = null;
        } else me.v.z += (fly.v - me.v.z) * 0.6;
      }
    },
    show(dt, T, eye) {
      if (snow > 0 && !flakes) snowfall();
      if (flakes) {
        flakes.visible = snow > 0.004;
        flakes.material.uniforms.k.value = sm(snow);
        flakes.material.uniforms.px.value = X.px();
      }
      if (lit) {
        lit.mat.uniforms.t.value = trail;
        for (const m of lit.list) m.visible = trail < 22;
      }
      for (const o of signs) {
        const u = o.k - 1,
          e = 1 + 2.2 * u * u * u + 1.2 * u * u;
        o.m.scale.setScalar(Math.max(0.001, o.off ? 1 - sm(o.k) : e));
        o.m.visible = o.p.distanceToSquared(eye) < 13000;
      }
      for (let i = signs.length - 1; i >= 0; i--)
        if (signs[i].off && signs[i].k >= 1) {
          signs[i].m.removeFromParent();
          signs[i].m.geometry.dispose();
          signs.splice(i, 1);
        }
      if (!ready || !first.group.visible) return;
      const s = st();
      // small things are not drawn from the other side of the camp
      for (const m of small1) m.visible = m.position.distanceToSquared(eye) < 6100;
      M.globe.rotation.z = shake < 1.2 ? Math.sin(shake * 34) * 0.3 * (1 - shake / 1.2) : 0;
      M.globe.position.y = place.globe.y + (shake < 1.2 ? Math.sin((shake / 1.2) * Math.PI) * 0.35 : 0);
      M.lever.rotation.z = lev < 1.4 ? -1.1 * Math.sin(Math.min(1, lev / 1.4) * Math.PI) : 0;
      if (aim) {
        // the arrow points along +x
        const a = Math.atan2(-(aim.z - place.nope.z), aim.x - place.nope.x);
        arm += turn(arm, a) * damp(3, dt);
      }
      M.nopeArm.rotation.y = arm + Math.sin(T * 0.9) * 0.02;
      for (const [i, m] of M.fox.entries()) {
        foxA[i] += turn(foxA[i], (foxes[i] * Math.PI) / 2) * damp(7, dt);
        m.rotation.y = foxA[i];
      }
      door.k += ((s.foxes ? 1 : 0) - door.k) * damp(1.6, dt);
      M.door.rotation.y = first.at['fort-fox-house'].a - sm(door.k) * 1.9;
      if (s.foxes && door.k > 0.4) door.col.y0 = door.col.y1 = -90;
      if (M.mask) M.mask.visible = !(G().own || []).includes('foxy');
      M.swing.rotation.x = -swing.a;
      M.swing.rotation.z = Math.sin(T * 0.6) * 0.012;
      const up = s.flag ? 1 : cl((s.pull || 0) / 7);
      flagK += (up - flagK) * damp(3.2, dt);
      M.flag.lift(flagK * 5.9);
      for (const [i, m] of M.tags.entries()) m.rotation.z = Math.sin(T * 1.7 + i * 2) * 0.13;
      M.cubes.forEach((m, i) => {
        const u = m.userData,
          p = u.p;
        if (u.go) {
          u.go += dt * 1.5;
          const k = Math.min(1, u.go);
          m.position.set(p.x, p.y + Math.sin(k * Math.PI * 0.5) * 1.5, p.z);
          m.rotation.y = i + k * 9;
          m.scale.setScalar(Math.max(0.001, 1 - sm(k * 1.1 - 0.1)));
          if (k >= 1) u.go = 0;
          return;
        }
        if (s.cubes.includes(i)) {
          // home: in a row at the foot of the stack, and hopping when you come by
          const q = place.row,
            j = s.cubes.indexOf(i),
            x = q.x + ((j % 4) - 1.5) * 0.46,
            z = q.z + Math.floor(j / 4) * 0.5,
            near = cl(1 - (Math.hypot(me.p.x - x, me.p.z - z) - 2) / 4);
          m.scale.setScalar(Math.min(1, m.scale.x + dt * 1.6));
          m.position.set(x, ground(x, z) + Math.abs(Math.sin(T * 4 + i)) * 0.3 * near, z);
          m.rotation.y = Math.sin(T * 0.5 + i) * 0.3;
        } else {
          m.position.set(
            p.x,
            p.y + Math.abs(Math.sin(T * 2.1 + i)) * 0.07 + (i === 6 ? Math.sin(T * 1.4) * 0.03 : 0),
            p.z
          );
          m.rotation.y = i * 0.8 + Math.sin(T * 0.8 + i) * 0.5;
        }
      });
      // the wooden kid does what you do
      const K = M.K,
        awake = has('kid') ? 1 : 0;
      K.k = (K.k ?? awake) + (awake - (K.k ?? awake)) * damp(1.3, dt);
      K.wave = Math.max(0, (K.wave || 0) - dt);
      {
        const k = sm(K.k),
          d = Math.hypot(me.p.x - place.home.x, me.p.z - place.home.z),
          near = d < 16 && kids.on ? 1 : 0,
          lift = near ? cl(me.p.y - kids.floor - ground(me.p.x, me.p.z), 0, 1.6) : 0,
          walk = near ? Math.min(1, me.pace || 0) : 0,
          beat = T * 3.1,
          dance = k * (1 - walk) * (0.35 + 0.65 * near);
        K.w = (K.w || 0) + (walk - (K.w || 0)) * damp(6, dt);
        K.y = (K.y || 0) + (lift * k * 0.8 - (K.y || 0)) * damp(14, dt);
        const ph = T * 8,
          q = V(Math.sin(place.look), 0, Math.cos(place.look)).multiplyScalar(0.95 * k);
        M.kid.position.set(place.home.x + q.x, 0, place.home.z + q.z);
        const gy = ground(M.kid.position.x, M.kid.position.z) + 0.5;
        M.kid.position.y =
          place.home.y +
          (gy - place.home.y) * k +
          Math.sin(k * Math.PI) * 0.35 +
          K.y +
          Math.abs(Math.sin(beat)) * 0.045 * dance;
        const a = Math.atan2(me.p.x - M.kid.position.x, me.p.z - M.kid.position.z);
        M.kid.rotation.y += turn(M.kid.rotation.y, near && k > 0.5 ? a : place.look) * damp(3, dt);
        K.head.rotation.set(
          (1 - k) * 0.5 + Math.sin(beat * 2) * 0.05 * dance,
          Math.sin(beat) * 0.18 * dance,
          (1 - k) * 0.16 + Math.sin(beat) * 0.12 * dance
        );
        K.body.rotation.set((1 - k) * 0.12, 0, Math.sin(beat) * 0.07 * dance);
        const w = Math.sin(ph) * 0.7 * K.w * k,
          up2 = sm(K.wave * 1.5);
        K.armL.rotation.set(
          -w + K.y * -1.6,
          0,
          0.15 + dance * (0.9 + 0.8 * Math.sin(beat)) + up2 * (2.2 + Math.sin(T * 13) * 0.35)
        );
        K.armR.rotation.set(w + K.y * -1.6, 0, -0.15 - dance * (0.9 - 0.8 * Math.sin(beat)));
        K.legL.rotation.set((1 - k) * -1.45 + w * 0.9, 0, 0.04 + Math.max(0, Math.sin(beat)) * 0.3 * dance);
        K.legR.rotation.set((1 - k) * -1.45 - w * 0.9, 0, -0.04 - Math.max(0, -Math.sin(beat)) * 0.3 * dance);
      }
      for (const id in M.folk) {
        const f = M.folk[id],
          P = f.parts,
          d = Math.hypot(me.p.x - f.g.position.x, me.p.z - f.g.position.z),
          near = d < 7.5 ? 1 : 0;
        if (near && !f.near && d < 6) f.wave = 1.7;
        if (d < 6 || d > 9) f.near = near;
        f.wave = Math.max(0, f.wave - dt);
        f.talk = Math.max(0, f.talk - dt);
        const a = Math.atan2(me.p.x - f.g.position.x, me.p.z - f.g.position.z),
          y = near ? cl(turn(f.g.rotation.y, a), -1, 1) : Math.sin(T * 0.37 + f.o.s * 9) * 0.45,
          br = Math.sin(T * 1.9 + f.o.s * 5);
        // somebody who talks to you turns round to do it
        const full =
            (f.talk > 0 || (near && Math.abs(f.yaw) > 0.85)) && id !== 'pocket' ? a : near ? f.g.rotation.y : f.a,
          off = turn(f.g.rotation.y, full);
        // the head is quick, the body comes after it, shuffling round on both feet
        f.tv = (f.tv || 0) + ((Math.abs(off) > 0.12 ? cl(off * 3.2, -2.6, 2.6) : 0) - (f.tv || 0)) * damp(7, dt);
        f.g.rotation.y += f.tv * dt;
        f.step = (f.step || 0) + Math.abs(f.tv) * dt * 4.5;
        f.yaw += (y - f.yaw) * damp(near ? 6 : 2.5, dt) - f.tv * dt * 0.8;
        // left alone, each has something to do
        f.job = (f.job || 0) + ((near ? 0 : sm(Math.sin(T * 0.5 + f.ph) * 2 + 1.3)) - (f.job || 0)) * damp(3, dt);
        const j = f.job,
          foot = Math.sin(f.step) * cl(Math.abs(f.tv)),
          sway = Math.sin(T * 0.7 + f.ph * 1.7);
        let jx = 0,
          jz = 0,
          jl = 0,
          jr = 0;
        if (id === 'ember')
          ((jx = 0.2 * j), (jl = -j * (0.75 + 0.3 * Math.sin(T * 3.1))), (jr = -j * 0.35)); // pokes the fire
        else if (id === 'pocket')
          ((jz = 0.07 * j * Math.sin(T * 1.7)),
            (jl = -j * (0.8 + 0.35 * Math.sin(T * 3.4))),
            (jr = -j * (0.8 - 0.35 * Math.sin(T * 3.4)))); // sorts what is for sale
        else if (id === 'ploop')
          ((jx = -0.1 * j), (jl = jr = -0.5 * j * Math.max(0, Math.sin(T * 1.1)))); // sings to the pond
        else ((jx = 0.12 * j), (jr = -j * (0.9 + 0.25 * Math.sin(T * 5.2))), (jl = -j * 0.55)); // stirs the pot
        f.nod += ((f.talk > 0 ? Math.sin(T * 11) * 0.09 : 0) - f.nod) * damp(12, dt);
        const croak = id === 'ploop' ? Math.max(0, Math.sin(T * 6.5)) * 0.05 * j : 0;
        P.body.scale.set(1 + br * 0.008 + croak, 1 + br * 0.014 - croak * 0.5, 1 + br * 0.012 + croak);
        P.body.rotation.set(jx * 0.5 + (f.talk > 0 ? 0.05 : 0), f.yaw * 0.16, sway * 0.03 + foot * 0.07 + jz);
        P.head.position.y = 0.78 + br * 0.008;
        P.head.position.x = -(sway * 0.03 + foot * 0.07 + jz) * 0.7;
        P.head.position.z = 0.02 + jx * 0.36;
        P.head.rotation.set(
          f.nod + (near ? -0.06 : 0.04) + jx * 0.8 - croak * 2,
          f.yaw,
          Math.sin(T * 0.8 + f.o.s) * 0.04
        );
        const w = sm(f.wave * 1.4);
        P.armL.rotation.set(
          jl + Math.sin(T * 1.3) * 0.06 - (f.talk > 0 ? 0.35 : 0) * (0.6 + 0.4 * Math.sin(T * 5)),
          0,
          0.17 + w * (2.15 + Math.sin(T * 12) * 0.3)
        );
        P.armR.rotation.set(
          jr + Math.sin(T * 1.3 + 2) * 0.06 - (f.talk > 0 ? 0.35 : 0) * (0.6 - 0.4 * Math.sin(T * 5)),
          0,
          -0.17
        );
        if (P.tail) P.tail.rotation.set(0, Math.sin(T * (1.4 + near * 2)) * (0.25 + near * 0.2), 0);
      }
      place.fires.forEach((p, i) => {
        const f = p.f,
          lit = f.k;
        f.g.visible = lit > 0.02;
        f.g.scale.setScalar(0.25 + 0.75 * sm(lit) + f.flare * 0.3);
        for (const m of f.mats)
          m.uniforms.k.value = sm(lit) * (1 + f.flare * 0.5) * (1 - snow * 0.25) * (0.42 + 0.58 * U.day.value);
      });
      // the marshmallow, held out from your side towards the fire
      M.stick.visible = M.mallow.visible = !!stick;
      if (stick) {
        const p = place.fires[stick.i];
        stick.k += ((stick.done ? 0 : 1) - stick.k) * damp(6, dt);
        const a = Math.atan2(p.x - me.p.x, p.z - me.p.z),
          d = Math.hypot(p.x - me.p.x, p.z - me.p.z);
        kids.face += turn(kids.face, a) * damp(8, dt);
        // held out to your right, so that you can see it past yourself; the tip stays at the edge of the flames
        const rx = -Math.cos(a),
          rz = Math.sin(a),
          up = (1 - stick.k) * 0.7 + Math.sin(T * 2) * 0.015;
        t2.set(
          me.p.x + Math.sin(a) * 0.22 + rx * 0.34,
          me.p.y - kids.floor + kids.tall * 0.5,
          me.p.z + Math.cos(a) * 0.22 + rz * 0.34
        );
        tmp
          .set(p.x - Math.sin(a) * 0.32 + rx * 0.66, p.y + 0.78, p.z - Math.cos(a) * 0.32 + rz * 0.66)
          .lerp(t2, 0.55 * (1 - stick.k));
        tmp.y += up;
        const g = tmp.sub(t2),
          l = g.length();
        M.stick.position.copy(t2);
        M.stick.rotation.set(-Math.asin(g.y / l), Math.atan2(g.x, g.z), 0, 'YXZ');
        M.stick.scale.set(1.3, 1.3, l / Q.MALLOW);
        M.mallow.position.copy(t2).add(g);
        M.mallow.rotation.set(M.stick.rotation.x, M.stick.rotation.y, T * 0.5, 'YXZ');
        M.mallow.scale.setScalar(1.5);
        // white, golden, black: you can watch it turn
        const w = toast(stick.t);
        if (Math.abs(w - (M.mallow.userData.w ?? -1)) > 0.01) {
          M.mallow.userData.w = w;
          const c = M.mallow.geometry.attributes.color,
            [c0, c1] = M.mallow.userData.c.slice(w < 1 ? 0 : 1),
            k = w < 1 ? w : w - 1;
          for (let i = 0; i < c.array.length; i++) c.array[i] = c0[i] + (c1[i] - c0[i]) * k;
          c.needsUpdate = true;
        }
      }
    },
    draw(dot, T, eye) {
      if (dust > 0 && kids.on) {
        for (const o of prints) {
          const u = (T - o.t) / 9;
          if (u < 1) dot(o.p, 0.4 * (1 - u * 0.5), 0.5, 1, 0.8, 0.75 * (1 - u) * Math.min(1, (T - o.t) * 6));
        }
        if (
          kids.hop.mode === 'ground' &&
          (!prints.length ||
            prints[prints.length - 1].p.distanceToSquared(tmp.copy(me.p).setY(me.p.y - kids.floor + 0.07)) > 0.5)
        ) {
          prints.push({
            p: tmp
              .copy(me.p)
              .setY(me.p.y - kids.floor + 0.07)
              .clone(),
            t: T
          });
          if (prints.length > 90) prints.shift();
        }
      } else if (prints.length) prints.length = 0;
      if (bite) {
        const c = { mustard: [1, 0.75, 0.2], relish: [0.6, 1, 0.4], chili: [1, 0.35, 0.15] }[bite.id];
        for (let i = 0; i < 5; i++) {
          const u = (T * 0.9 + i / 5) % 1;
          dot(
            tmp.set(
              me.p.x + Math.cos(i * 2.2 + T * 3) * 0.45 - me.v.x * u * 0.12,
              me.p.y - kids.floor + 0.1 + u * 0.7,
              me.p.z + Math.sin(i * 2.2 + T * 3) * 0.45 - me.v.z * u * 0.12
            ),
            0.24 * (1 - u),
            ...c,
            (1 - u) * 0.9
          );
        }
      }
      for (const b of beams) {
        const k = Math.min(1, b.t / 2.5, (b.n - b.t) * 0.9),
          n = beams.length > 6 ? 11 : 24;
        for (let i = 0; i < n; i++) {
          const u = (i / n + T * 0.06) % 1;
          dot(
            tmp.set(b.p.x + Math.sin(u * 9 + T) * 0.25, b.p.y + u * 24, b.p.z + Math.cos(u * 9 + T) * 0.25),
            (beams.length > 6 ? 1.9 : 1.5) - u * 0.7,
            ...b.c,
            0.5 * k * Math.sin(Math.min(1, (1 - u) * 2) * 1.57)
          );
        }
      }
      if (!ready || !first.group.visible) return;
      const s = st();
      place.fires.forEach((p, i) => {
        const f = p.f;
        if (f.k < 0.9) {
          const g = glowOf(T, i) * (1 - f.k);
          for (let j = 0; j < 7; j++) {
            const a = j * 2.4,
              r = 0.07 + (j % 3) * 0.11;
            dot(
              tmp.set(p.x + Math.cos(a) * r, p.y + 0.14, p.z + Math.sin(a) * r),
              0.34 + g * 0.3 + f.flare * 0.3,
              1,
              0.25 + g * 0.3,
              0.05,
              0.2 + g * g * 0.8 + f.flare * 0.4
            );
          }
        }
        if (f.k > 0.1)
          for (let j = 0; j < 9; j++) {
            const u = (T * (0.3 + (j % 3) * 0.06) + j / 9) % 1;
            dot(
              tmp.set(
                p.x + Math.sin(j * 2.4 + T * 1.1 + u * 3) * (0.15 + u * 0.5),
                p.y + 0.6 + u * 3.4,
                p.z + Math.cos(j * 2.4 + T + u * 2) * (0.15 + u * 0.5)
              ),
              0.11 * (1 - u) + 0.03,
              1,
              0.55,
              0.16,
              f.k * Math.sin(u * Math.PI)
            );
          }
      });
      // the jar, full of whoever is asleep in it
      const jk = jarT > 0 ? 0.25 + 0.75 * (1 - jarT / 150) : 1;
      for (let i = 0; i < Math.round(18 * jk); i++) {
        const a = T * (0.35 + (i % 4) * 0.1) + i * 2.4,
          r = 0.18 + 0.4 * ((i * 0.618) % 1);
        dot(
          tmp.set(
            place.jar.x + Math.cos(a) * r,
            place.jar.y - 0.55 + ((i * 0.37) % 1) * 1.1 + Math.sin(T + i) * 0.1,
            place.jar.z + Math.sin(a) * r
          ),
          0.2,
          1,
          0.85,
          0.4,
          0.5 + 0.4 * Math.sin(T * 2.3 + i * 2)
        );
      }
      if (gong < 0.8) {
        const y = [0.7, 2, 3.4, 4.6][gongI];
        dot(
          tmp.set(place.totem.x, place.totem.y - 1.3 + y, place.totem.z + 0.5),
          2.4,
          1,
          0.8,
          0.4,
          0.8 * (1 - gong / 0.8)
        );
      }
      // what is still waiting gives itself away with a small ring
      const ring = (p, c, r = 0.5, k = 1) => {
        if (eye.distanceToSquared(p) > 2200) return;
        for (let i = 0; i < 6; i++) {
          const a = T * 0.8 + (i * TAU) / 6;
          dot(
            tmp.set(p.x + Math.cos(a) * r, p.y + Math.sin(T * 1.7 + i) * 0.06, p.z + Math.sin(a) * r),
            0.17,
            ...c,
            0.65 * k
          );
        }
      };
      if (!has('snow'))
        ring(
          t2
            .copy(place.globe)
            .setY(place.globe.y + 0.35)
            .clone(),
          [0.8, 0.95, 1],
          0.36
        );
      if (!has('signs'))
        ring(
          t2
            .copy(place.machine)
            .setY(place.machine.y + 2.3)
            .clone(),
          [1, 0.7, 0.4],
          0.7
        );
      if (!has('camp'))
        ring(
          t2
            .copy(place.table)
            .setY(place.table.y + 1.15)
            .clone(),
          [1, 0.85, 0.5],
          0.8
        );
      if (!has('nope'))
        ring(
          t2
            .copy(place.nope)
            .setY(place.nope.y + 2.5)
            .clone(),
          [1, 0.6, 0.4],
          0.5
        );
      if (!has('kid'))
        for (const [i, p] of place.tags.entries()) if (!s.tags.includes(i)) ring(p, [0.9, 0.8, 0.5], 0.28);
      if (!has('lights')) {
        // lights run ahead to the next picture
        const a = step4 ? place.panels[step4 - 1] : V(99, 0, -120),
          b = place.panels[step4];
        if (b) {
          dot(t2.set(b.x, b.y + 1.1, b.z), 2, 1, 0.8, 0.45, 0.25 + 0.1 * Math.sin(T * 2));
          for (let i = 0; i < 12; i++) {
            const u = (i / 12 + T * 0.09) % 1,
              x = a.x + (b.x - a.x) * u,
              z = a.z + (b.z - a.z) * u;
            dot(
              tmp.set(x, ground(x, z) + 0.45 + 0.2 * Math.sin(u * 20 + T), z),
              0.3,
              1,
              0.8,
              0.4,
              0.75 * Math.sin(u * Math.PI)
            );
          }
        }
      }
      if (trail < 22) {
        // a lit thread runs along every footpath, from the map outwards
        for (const l of LANES1)
          for (let i = 0; i < l.length - 1; i++) {
            const [x0, z0] = l[i],
              [x1, z1] = l[i + 1],
              n = Math.max(1, Math.round(Math.hypot(x1 - x0, z1 - z0) / (small ? 4.5 : 2.6)));
            for (let j = 0; j < n; j++) {
              const x = x0 + ((x1 - x0) * j) / n,
                z = z0 + ((z1 - z0) * j) / n,
                q = Math.hypot(x - place.table.x, z - place.table.z),
                k = sm((trail * 9 - q) / 5) * sm((22 - trail) / 4);
              if (k > 0.02)
                dot(
                  tmp.set(x, ground(x, z) + 0.2, z),
                  0.34,
                  1,
                  0.78,
                  0.4,
                  k * (0.55 + 0.4 * Math.sin(T * 3 - q * 0.5))
                );
            }
          }
      }
      M.cubes.forEach((m, i) => {
        if (!s.cubes.includes(i) && !(i === 3 && !s.foxes))
          dot(tmp.copy(m.userData.p).setY(m.userData.p.y + 0.25), 1.1, 1, 0.75, 0.6, 0.16 + 0.05 * Math.sin(T * 2 + i));
      });
      if (ride?.k === 'boat')
        bobs.forEach((p, i) => {
          const at = boat.lap ? boat.lap.i : 0,
            k = i < at ? 0.12 : i === at ? 1 : 0.35;
          dot(
            tmp.set(p.x, 0.25 + Math.sin(T * 1.6 + i) * 0.05, p.z),
            i === at ? 2.2 + 0.3 * Math.sin(T * 5) : 1,
            1,
            i === at ? 0.85 : 0.6,
            0.45,
            k * 0.8
          );
          if (i === at)
            for (let j = 0; j < 5; j++) dot(tmp.set(p.x, 0.6 + j * 0.5, p.z), 0.5 - j * 0.07, 1, 0.9, 0.5, 0.5);
        });
      if (stick && !stick.done) {
        const g = cl(stick.t / 4.2),
          b = cl((stick.t - 6.4) / 1.6);
        t2.copy(M.mallow.position);
        // on fire, when it has been in too long
        if (b > 0)
          for (let i = 0; i < 4; i++) {
            const u = (T * 1.7 + i / 4) % 1;
            dot(tmp.copy(t2).setY(t2.y + 0.04 + u * 0.26), 0.3 * (1 - u * 0.6), 1, 0.45 - u * 0.25, 0.08, b * (1 - u));
          }
        if (g >= 1 && !b)
          for (let i = 0; i < 6; i++)
            dot(
              tmp.set(t2.x + Math.cos(i * 1.05 + T * 3) * 0.3, t2.y + Math.sin(i * 1.05 + T * 3) * 0.3, t2.z),
              0.16,
              1,
              0.9,
              0.4,
              0.9
            );
      }
    },
    light(put, eye, T) {
      if (!ready || eye.z > -62 || eye.x > 172 || eye.x < 36) return false;
      const F = 1 + Math.sin(T * 9) * 0.09 + Math.sin(T * 17) * 0.06,
        L = [];
      place.fires.forEach((p, i) => L.push([p, 17, FIREC, 1.55 * p.f.k * F + (1 - p.f.k) * 0.35 * glowOf(T, i), 0]));
      L.push([place.jar, 11, AMBER, 1.1, 0]);
      for (const [p, r, c, k] of lampsAt()) L.push([p, r, c, k, 0]);
      for (const w of FIRSTWIRES) L.push([w.p, 10, WARM, 1.15, 0]);
      for (const q of L) q[4] = q[0].distanceTo(eye);
      L.sort((a, b) => a[4] - b[4]);
      const edge = L[13] ? L[13][4] : 90;
      for (let i = 0; i < 13; i++) {
        const q = L[i];
        if (!q) put(i + 1, me.p, 1, WARM, 0);
        else put(i + 1, tmp.copy(q[0]).setY(q[0].y + 0.3), q[1], q[2], q[3] * cl((Math.min(75, edge) - q[4]) / 12));
      }
      return true;
    },
    // the camp's own map. Returns false when you are not there
    map(c, x, go) {
      if (!ready || me.p.z > -72 || me.p.x > 172) return false;
      x.save();
      x.fillStyle = '#17302b';
      x.fillRect(0, 0, c.width, c.height);
      const q = Math.min(c.height / 88, c.width / 128),
        P = p => [c.width / 2 + (p.x - 105) * q, c.height / 2 + (p.z + 128) * q],
        s = st();
      for (let i = 42; i < 168; i += 1.5)
        for (let j = -178; j < -84; j += 1.5) {
          const l = letter1(i, j),
            w = pondAt(i, j) < 1;
          if (!l && !w) continue;
          x.fillStyle = w ? '#2f6f78' : /[gfm]/.test(l) ? '#3f5a30' : /[~t]/.test(l) ? '#22453a' : '#4c4230';
          const [a, b] = P({ x: i, z: j });
          x.fillRect(a, b, q * 1.5 + 1, q * 1.5 + 1);
        }
      x.strokeStyle = '#d6bd8c';
      x.lineCap = x.lineJoin = 'round';
      x.lineWidth = 2.6 * q;
      for (const l of LANES1) {
        x.beginPath();
        for (const [u, v] of l) x.lineTo(...P({ x: u, z: v }));
        x.stroke();
      }
      for (const o of first.stand) {
        if (/pole|crate$|barrel|cone|stool|kerb|flag/.test(o.k)) continue;
        const big = /goodneeds|garage|trailer|stalls/.test(o.k)
            ? 9
            : /treehouse|gas|fox-house|camper|greenhouse|workshop|store|shack|cube-t|cube-s|a-frame/.test(o.k)
              ? 5.4
              : 2,
          [a, b] = P(o);
        x.save();
        x.translate(a, b);
        x.rotate(-o.a);
        x.fillStyle = /cube/.test(o.k)
          ? '#c98ab0'
          : /car|truck|taxi|pickup|camper|trailer/.test(o.k)
            ? '#6f8f94'
            : '#a8704a';
        x.fillRect((-big * q) / 2, (-big * q) / 3, big * q, big * q * 0.66);
        x.restore();
      }
      const disc = (p, r, f, e, t) => {
          const [a, b] = P(p);
          x.beginPath();
          x.arc(a, b, r, 0, 7);
          x.fillStyle = f;
          x.fill();
          x.strokeStyle = e;
          x.lineWidth = 3;
          x.stroke();
          if (t) {
            x.fillStyle = '#fff3dc';
            x.font = '700 20px system-ui,sans-serif';
            x.textAlign = 'center';
            x.fillText(t, a, b + 7);
          }
        },
        name = (p, t) => {
          const [a, b] = P(p);
          x.font = '700 23px system-ui,sans-serif';
          x.textAlign = 'center';
          x.lineWidth = 6;
          x.strokeStyle = '#1c130d';
          x.fillStyle = '#ffd98a';
          x.strokeText(t, a, b - 19);
          x.fillText(t, a, b - 19);
        };
      const six = {
        snow: place.globe,
        signs: place.machine,
        lights: place.panels[Math.min(3, step4)],
        camp: place.table,
        nope: place.nope,
        kid: place.home
      };
      MEMORIES.forEach((m, i) =>
        disc(six[m[0]], 16, has(m[0]) ? '#ffcf7a' : '#2b211d', '#ffb27a', has(m[0]) ? '' : String(i + 1))
      );
      place.fires.forEach((p, i) => disc(p, 10, s.fires.includes(i) ? '#ff8a2a' : '#30343c', '#ffd0a0'));
      if (course) disc(course, 13, course.done ? '#ffcf7a' : '#8a6a3a', '#efe4cd');
      name(place.hatch, 'GOODNEEDS');
      name(place.cart, 'Hot dogs');
      name(place.market, 'Market');
      name(first.at['cube-tower'], 'Lamp line');
      name(first.at['cube-stack'], 'Cubes');
      name(first.at.treehouse, 'Slide');
      name(first.at['fort-fox-house'], s.foxes ? 'Fox house' : 'Locked');
      name(place.totem, 'Totem');
      name({ x: POND.x + 2, z: POND.z }, has('snow') ? 'Boat' : 'Pond');
      name({ x: GATE1.x, z: GATE1.z + 3 }, 'To Enola and Ripio');
      go(P);
      x.restore();
      return true;
    },
    book() {
      const s = st();
      if (!s.far) return ['Somebody put up new signs on the path to Ripio. They point north, at the mist.'];
      const L = MEMORIES.filter(m => !has(m[0])).map(m => m[6]);
      return [
        `Memories: ${s.mem.length} of 6. Cubes: ${s.cubes.length} of 8. Fires: ${s.fires.length} of 4. Stories: ${s.seen.length} of ${STORIES.length}.`,
        ...L,
        ...(s.foxes ? [] : ['Four stone foxes look four ways. They would like to agree.']),
        ...(s.cubes.length < 8 ? ['Pocket, at the hatch of GOODNEEDS, knows where the cubes went.'] : []),
        ...(G().best?.lampline !== undefined ? [`The lamp line: ${G().best.lampline} s.`] : []),
        ...(s.lap ? [`Seven lights on the pond: ${s.lap} s.`] : []),
        ...(s.swing ? [`Off the swing: ${s.swing} m.`] : []),
        ...(s.totem ? [`Longest song with the totem: ${s.totem} notes.`] : [])
      ];
    },
    // the workshop: everything done, at once
    all() {
      const s = st();
      for (const m of MEMORIES)
        if (!s.mem.includes(m[0])) {
          s.mem.push(m[0]);
          if (ready) {
            first.grow(m[4]);
            first.grow(m[5]);
          }
        }
      s.all = s.far = s.foxes = s.flag = s.scarf = s.radio = 1;
      s.fires = [0, 1, 2, 3];
      s.cubes = CUBED.map((_, i) => i);
      foxes = [2, 2, 2, 2];
      for (const id of FIRSTWEAR) if (!(G().own ||= []).includes(id)) G().own.push(id);
    },
    menu: () => [
      ['Shake the snow globe', () => shakeIt(1)],
      ['Open GOODNEEDS', () => ready && showPocket()],
      ['Hot dogs', () => ready && showCart()],
      ['The sign machine', () => ready && showSigns()],
      ['The totem', () => ready && showTotem()]
    ]
  };
  const E = new THREE.Euler(),
    prints = [],
    FIREC = new THREE.Color('#ff8a34'),
    WARM = new THREE.Color('#ffc27a'),
    AMBER = new THREE.Color('#ffd76a'),
    ROSE = new THREE.Color('#ff9a7a');
  let aim = null,
    flagK = 0,
    knocks = 0,
    LA = null;
  const lampsAt = () => {
    if (!LA) {
      const P = place.P;
      LA = [
        [V(GATE1.x - 2.2, 2.4, GATE1.z + 0.4), 12, WARM, 1.5],
        [V(GATE1.x + 2.2, 2.4, GATE1.z + 0.4), 12, WARM, 1.5],
        [P('goodneeds', -3.5, 2.4, 4.4), 13, WARM, 1.7],
        [P('fort-mask-wall', 0, 2, 1.2), 11, WARM, 1.5],
        [P('fort-fox-house', 0, 2.6, 3.6), 13, AMBER, 1.5],
        [P('dock-rope', -1, 1.1, 2.8), 10, WARM, 1.4],
        [P('tent', 0.5, 0.7, 0.5), 8, WARM, 1.3],
        [P('treehouse', 0, 4.6, 0), 11, AMBER, 1.4],
        [P('cube-stack', 0, 2.2, 2.6), 11, ROSE, 1.2],
        [P('billboard-garage', 0, 2.6, 5.6), 13, AMBER, 1.2],
        [P('greenhouse', 0, 2.2, 0), 9, AMBER, 1.1],
        [P('workshop', 0, 2.4, 2.4), 11, WARM, 1.2],
        [P('food-stand', 0, 2, 1.4), 10, WARM, 1.2],
        [P('market-stalls', 0, 2, 1.6), 12, ROSE, 1.2],
        [P('camper-solar', 0, 2, 2), 10, WARM, 1.1],
        [P('street-lamp', 0, 4, 0.8), 15, AMBER, 1.6],
        [place.table.clone().setY(place.table.y + 1.2), 9, WARM, 1.4],
        [place.machine.clone().setY(place.machine.y + 1.8), 8, ROSE, 0.9]
      ];
    }
    const on = k => first.late[k]?.on;
    return LA.concat(
      on('a-frame') ? [[place.P('a-frame', 0, 1.8, 2.6), 11, AMBER, 1.4]] : [],
      on('radio-hut') ? [[place.P('radio-hut', 0, 2, 2.4), 11, WARM, 1.3]] : [],
      on('tarp-tent') ? [[place.P('tarp-tent', 0, 1.2, 1), 9, WARM, 1.2]] : [],
      on('watch-tower') ? [[place.P('watch-tower', 0, 5.6, 0), 16, AMBER, 1.5]] : [],
      course && me.p.distanceToSquared(t2.set(course.x, me.p.y, course.z)) < 1600
        ? course
            .lamps()
            .slice(-3)
            .map(p => [p, 7, WARM, 1.3])
        : []
    );
  };
  const shakeIt = quiet => {
      shake = 0;
      snowT = 60;
      for (let i = 0; i < 5; i++) after(i * 0.11, () => snd.tink(0.5));
      snd.chord([12, 9, 7, 5], 0.05, 0.14);
      if (quiet) return;
      if (!has('snow')) remember('snow');
      else say('It snows. The glass is warm.', 3.5);
    },
    place1 = () => {
      if (!carry) return;
      const a = kids.face,
        x = me.p.x + Math.sin(a) * 1.15,
        z = me.p.z + Math.cos(a) * 1.15;
      if (ground(x, z) < 0 || W.collide(V(x, ground(x, z) + 0.6, z), 0.2))
        return say('Not here. It needs soft ground.', 3);
      const s = [
        Math.round(x * 100) / 100,
        Math.round(z * 100) / 100,
        Math.round((a + Math.PI) * 100) / 100,
        carry.w,
        carry.c
      ];
      st().signs.push(s);
      if (!made) return;
      plant(s);
      carry = null;
      snd.clunk(0.7);
      X.pop(V(x, ground(x, z) + 0.2, z));
      X.store();
      return true;
    },
    unplant = o => {
      if (o.off) return;
      const L = st().signs;
      L.splice(L.indexOf(o.s), 1);
      carry = { w: o.s[3], c: o.s[4] };
      o.off = 1;
      o.k = 0;
      o.p.y = -99;
      snd.pop(0.6);
      say('It comes out easily. Plant it somewhere else.', 3);
      X.store();
    };
  return api;
}
