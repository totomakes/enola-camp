// Sprite's mask stall: road signs cut into faces, and other things to wear. What you have on changes what you can do.
import * as THREE from 'three';
import { Build } from './models.js';
import { masks } from './masks.js';
import { boots } from './boots.js';
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z),
  damp = (k, dt) => 1 - Math.exp(-k * dt),
  TAU = Math.PI * 2,
  sm = t => {
    t = Math.max(0, Math.min(1, t));
    return t * t * (3 - 2 * t);
  };
// id, where it goes, name, what it does, caps
// what everybody has from the start
const YOURS = ['sampo', 'jacket', 'shirt', 'vest', 'cap'];
export const WEAR = [
  ['sampo', 'mask', 'Your own mask', 'Black lacquer and two sharp ears. It was always yours.', 0, 'You came with it'],
  [
    'foxy',
    'mask',
    'Fox mask',
    'Foxes never noticed hills. Steep ground does not slow you down.',
    0,
    'In the First Camp, behind a green door'
  ],
  [
    'cube',
    'hat',
    'Cube hat',
    'It smiles, and it bounces. Land hard, and up you go again.',
    0,
    'In the First Camp: it takes eight cubes to make one'
  ],
  [
    'scarf',
    'neck',
    'Ember\u2019s scarf',
    'Warm legs. You run at full speed from the very first step.',
    0,
    'In the First Camp. Somebody knits by a cold fire'
  ],
  ['stop', 'mask', 'Stop sign mask', 'Alligators do as they are told. None will come for you.', 30],
  ['yield', 'mask', 'Yield mask', 'Fireflies never bolt, however fast you run.', 25],
  ['way', 'mask', 'Arrow mask', 'Its arrow lights up and points at the closest thing you have not found.', 45],
  ['kat', 'mask', 'Burukatz mask', 'The giant kat takes you for family, and lets you pass.', 40],
  [
    'jacket',
    'body',
    'Sheepskin jacket',
    'Warm, with a striped shirt under it. What you wear when you wear nothing else.',
    0,
    'You came with it'
  ],
  [
    'shirt',
    'body',
    'Patched shirt',
    'With purple trousers, and a pack full of other people\u2019s treasures.',
    0,
    'You came with it'
  ],
  ['vest', 'body', 'Ranger\u2019s vest', 'Cords, pockets and a blue bedroll.', 0, 'You came with it'],
  [
    'cap',
    'hat',
    'Camp cap',
    'Mustard yellow, with a green band and a long tail. Yours from the first day.',
    0,
    'You came with it'
  ],
  ['crown', 'hat', 'Crown of Capz', 'The King of Capz had one. Everything that gives caps gives twice as many.', 60],
  ['bulb', 'hat', 'Bulb hat', 'A miner lost it, or threw it. It lights twice as much of the dark.', 20],
  ['shroom', 'hat', 'Toadstool hat', 'It hums when a mossling is hiding close to you.', 20],
  [
    'buruka',
    'mask',
    'Buruka\u2019s mask',
    'The Vanishing Tower waits for you, at any hour.',
    0,
    'Left at the top of a tower that is not always there'
  ],
  [
    'clock',
    'hat',
    'Second-hand hat',
    'Time runs, so do you: a fifth faster on your feet.',
    0,
    'Left at the top of Buruka\u2019s clock'
  ],
  [
    'flip',
    'mask',
    'Two-minded mask',
    'Stand still and nobody sees you. Not the alligators, not the giant kat.',
    0,
    'Left at the far end of the flip road'
  ],
  [
    'snout',
    'mask',
    'Alligator snout',
    'Alligators take you for one of them, and shallow water does not slow you down.',
    0,
    'Left on the far pier of the gator crossing'
  ],
  [
    'feather',
    'hat',
    'Counterweight feather',
    'You weigh a little less: every jump goes a third higher.',
    0,
    'Left at the top of the scales'
  ],
  [
    'hook',
    'hat',
    'Crane driver\u2019s helmet',
    'There is a magnet on top. Fireflies feel it from twice as far.',
    0,
    'Left at the top of the crane in Ripio'
  ],
  [
    'phones',
    'hat',
    'Burukat FM headphones',
    'The arrow mask and the toadstool hat in one: every four seconds they ping the closest hidden thing.',
    0,
    'Dig up all ten tins'
  ],
  ['sprout', 'hat', 'Mossling sprout', 'Five more fireflies can follow you.', 0, 'Do every favour for the mosslings'],
  ['moth', 'back', 'Moth wings', 'Hold jump to open them. You glide further, and fall slower.', 60],
  ['chain', 'neck', 'Bottle cap chain', 'Heavy, loud and lucky. Everything that gives caps gives one more.', 55],
  [
    'welly',
    'feet',
    'Rubber boots',
    'You wade through the swamp as if it was a lawn.',
    0,
    'In a lost suitcase, where the camp goes soggy'
  ],
  [
    'skates',
    'feet',
    'Roller skates',
    'They never matched, and they never stop. A third faster on your feet.',
    0,
    'In a lost suitcase, somewhere in Ripio'
  ],
  [
    'whistle',
    'neck',
    'Scout whistle',
    'You catch your breath quicker: the blink is back in half the time.',
    0,
    'In a lost suitcase, along the path to Ripio'
  ],
  [
    'propeller',
    'hat',
    'Propeller beanie',
    'It spins. In the air you never sink, and you fly a quarter faster.',
    0,
    'In a lost suitcase, near the big tree house'
  ],
  ['pan', 'hat', 'Saucepan', 'Bonk. One more life in every boss fight.', 0, 'In a lost suitcase, out with the relics'],
  [
    'lantern',
    'back',
    'Lantern pack',
    'Eight more fireflies can follow you, and you light more of the dark.',
    0,
    'In a lost suitcase, close to the giant helmet'
  ],
  [
    'tube',
    'waist',
    'Rubber ring',
    'It has a duck on it. Over water you are more than half as fast again.',
    0,
    'In a lost suitcase, in the clockmaker\u2019s yard'
  ],
  [
    'paint',
    'waist',
    'Paint belt',
    'Every shot you land bursts into colour, and the slingshot aims a good deal better.',
    0,
    'In a lost suitcase, close to Ripio'
  ],
  [
    'rocket',
    'back',
    'Soda rocket',
    'Shake well. Press jump again in the air for a second jump.',
    0,
    'Packs in Ripio sews it out of scrap'
  ],
  [
    'satchel',
    'back',
    'Magnet rucksack',
    'Scrap jumps into it from further off, and every piece counts twice.',
    0,
    'Packs in Ripio sews it out of scrap'
  ],
  [
    'goggles',
    'mask',
    'Welding goggles',
    'Scrap and lost suitcases shine right through the walls.',
    0,
    'Packs in Ripio makes them out of scrap'
  ]
];
export const STALL = { x: 3.4, z: 68.8, a: 1.25 };
// where things sit on each of the three: middle of the hat, a mask over the face (height, how far out, size), back of the pack
const FIT = {
  kid: { high: 2.62, hat: [4.0, -0.04, 0.5], face: [3.59, 0.38, 0.695], pack: -0.4 },
  cat: { hat: [3.7, 0.03, 0.6], face: [3.12, 0.76, 1.2], pack: -0.42 },
  fox: { hat: [3.62, 0.03, 0.58], face: [3.02, 0.63, 1.16], pack: -0.42 },
  gas: { hat: [3.42, 0.06, 0.6], face: [2.9, 0.65, 1.16], pack: -0.42 }
};
export function makeStall(X) {
  const on3 = (b, x, y, z, a, fn) => {
    const o = b.m,
      m = new THREE.Matrix4().compose(
        V(x, y, z),
        new THREE.Quaternion().setFromEuler(new THREE.Euler(0, a, 0)),
        V(1, 1, 1)
      );
    b.m = o ? o.clone().multiply(m) : m;
    fn();
    b.m = o;
  };
  const { scene, W, snd, me, kids, small } = X,
    G = X.G,
    tmp = V(),
    m4 = new THREE.Matrix4(),
    m5 = new THREE.Matrix4(),
    q = new THREE.Quaternion(),
    e = new THREE.Euler();
  const nx = g => (g.index ? g.toNonIndexed() : g),
    lathe = (b, pts, c, o = {}, p = [0, 0, 0], r = [0, 0, 0], s = [1, 1, 1]) =>
      b.add(
        nx(
          new THREE.LatheGeometry(
            new THREE.SplineCurve(pts.map(q => new THREE.Vector2(...q))).getPoints(small ? 16 : 28),
            small ? 22 : 40
          )
        ),
        c,
        p,
        r,
        s,
        0,
        o.glow || 0,
        o.vary ?? 0.05
      );
  const poly = (n, r, a = 0, sx = 1, sy = 1) =>
      Array.from({ length: n }, (_, i) => [Math.cos((i / n) * TAU + a) * r * sx, Math.sin((i / n) * TAU + a) * r * sy]),
    face = (pts, holes = []) => {
      const s = new THREE.Shape(pts.map(p => new THREE.Vector2(...p)));
      for (const h of holes) s.holes.push(new THREE.Path(h.map(p => new THREE.Vector2(...p))));
      return s;
    };
  // a flat plate, bent round a head
  const plate = (b, shape, d, c, z = 0, bend = 0.55, o = {}) => {
    const g = nx(
      new THREE.ExtrudeGeometry(shape, {
        depth: d,
        bevelEnabled: true,
        bevelSize: 0.012,
        bevelThickness: 0.01,
        bevelSegments: 2,
        curveSegments: 14
      })
    );
    const a = g.attributes.position;
    for (let i = 0; i < a.count; i++) {
      const x = a.getX(i);
      a.setZ(i, a.getZ(i) + z - x * x * bend);
    }
    g.deleteAttribute('uv');
    g.deleteAttribute('normal');
    g.computeVertexNormals();
    return b.add(g, c, [0, 0, 0], [0, 0, 0], [1, 1, 1], 0, o.glow || 0, o.vary ?? 0.04);
  };
  const oval = (x, y, r, k = 1.3, tilt = 0) =>
    poly(18, 1).map(([a, b]) => {
      const u = a * r,
        v = b * r * k;
      return [x + u * Math.cos(tilt) - v * Math.sin(tilt), y + u * Math.sin(tilt) + v * Math.cos(tilt)];
    });
  const heart = (x, y, k) => {
    const o = [];
    for (let i = 0; i < 28; i++) {
      const t = (i / 28) * TAU;
      o.push([
        x + 0.0066 * k * 16 * Math.sin(t) ** 3,
        y + 0.0066 * k * (13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t))
      ]);
    }
    return o;
  };
  // what fn makes, moved to a place, tipped back and made smaller
  const sized = (b, x, y, z, k, fn, tip = 0) => {
    const o = b.m,
      m = new THREE.Matrix4().compose(
        V(x, y, z),
        new THREE.Quaternion().setFromEuler(new THREE.Euler(tip, 0, 0)),
        V(k, k, k)
      );
    b.m = o ? o.clone().multiply(m) : m;
    fn();
    b.m = o;
  };
  // a flat strap of leather or wool lying on something: out(p, i) is the way out of it
  const band = (b, pts, out, w, t, c, o = {}) => {
    const n = pts.length,
      R = [
        [-0.5, 0.2],
        [-0.42, 0.9],
        [-0.2, 1],
        [0.2, 1],
        [0.42, 0.9],
        [0.5, 0.2],
        [0.42, 0],
        [-0.42, 0]
      ],
      S = pts.map((p, i) => {
        const a = V(...pts[o.loop ? (i + n - 1) % n : Math.max(0, i - 1)]),
          d = V(...pts[o.loop ? (i + 1) % n : Math.min(n - 1, i + 1)])
            .sub(a)
            .normalize(),
          u = V(...out(p, i)),
          side = V().crossVectors(d, u).normalize();
        u.crossVectors(side, d).normalize();
        return R.map(([x, y]) =>
          V(...p)
            .addScaledVector(side, x * w)
            .addScaledVector(u, y * t)
        );
      }),
      P = [],
      tri = (...q) => q.forEach(v => P.push(v.x, v.y, v.z));
    for (let i = 0; i < (o.loop ? n : n - 1); i++)
      for (let j = 0; j < 8; j++) {
        const a = S[i][j],
          c2 = S[i][(j + 1) % 8],
          d = S[(i + 1) % n][(j + 1) % 8],
          g = S[(i + 1) % n][j];
        tri(a, d, c2, a, g, d);
      }
    if (!o.loop)
      for (let j = 1; j < 7; j++) {
        tri(S[0][0], S[0][j], S[0][j + 1]);
        tri(S[n - 1][0], S[n - 1][j + 1], S[n - 1][j]);
      }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
    g.computeVertexNormals();
    return b.add(g, c, [0, 0, 0], [0, 0, 0], [1, 1, 1], 0, 0, o.vary ?? 0.03);
  };
  const smooth = (P, n, loop = false) =>
    new THREE.CatmullRomCurve3(
      P.map(p => V(...p)),
      loop,
      'centripetal'
    )
      .getSpacedPoints(n)
      .slice(0, loop ? n : n + 1)
      .map(p => p.toArray());
  // ---- made to the measure of the camp kid, in his own space: his waist over the trousers seen from above, his chest from the side
  const BELT = [0.345, 0.351, 0.373, 0.41, 0.447, 0.47, 0.466, 0.464, 0.436, 0.403, 0.355, 0.318, 0.306],
    beltAt = (a, d = 0) => {
      const u = Math.abs(Math.atan2(Math.sin(a), Math.cos(a))) / (Math.PI / 12),
        i = Math.min(11, Math.floor(u)),
        r = BELT[i] + (BELT[i + 1] - BELT[i]) * (u - i) + d;
      return [Math.sin(a) * r, Math.cos(a) * r + 0.05];
    },
    CHEST = [0.455, 0.4, 0.392, 0.388, 0.385, 0.381, 0.375, 0.366, 0.35, 0.324, 0.286, 0.242, 0.2],
    chestAt = y => {
      const u = Math.max(0, Math.min(11.99, (y - 1.96) / 0.06)),
        i = Math.floor(u);
      return CHEST[i] + (CHEST[i + 1] - CHEST[i]) * (u - i);
    };
  // round his neck, over his shoulders and down to his chest: close to him all the way
  const CORD = () => {
    const H = [
      [0, 2.392, 0.382],
      [0.091, 2.412, 0.369],
      [0.183, 2.447, 0.346],
      [0.266, 2.499, 0.303],
      [0.319, 2.561, 0.229],
      [0.334, 2.626, 0.136],
      [0.322, 2.694, 0.048],
      [0.297, 2.75, -0.027],
      [0.271, 2.778, -0.09],
      [0.235, 2.783, -0.141],
      [0.188, 2.779, -0.177],
      [0.138, 2.774, -0.201],
      [0.091, 2.77, -0.216],
      [0.045, 2.764, -0.222],
      [0, 2.759, -0.223]
    ];
    return smooth(
      [
        ...H,
        ...H.slice(1, -1)
          .reverse()
          .map(([x, y, z]) => [-x, y, z])
      ],
      64,
      true
    );
  };
  // what his own shoulder straps are sewn to when his pack is off: a padded back with a leather rim
  const padded = (b, c, rim) => {
    b.mt = 1;
    b.box(0.72, 0.76, 0.13, c, 0, 2.35, -0.325, [0, 0, 0], { bevel: 0.05, vary: 0.04 });
    const P = [];
    for (let i = 0; i < 40; i++) {
      const a = (i / 40) * TAU,
        k = v => Math.sign(v) * Math.abs(v) ** 0.35;
      P.push([k(Math.sin(a)) * 0.345, 2.35 + k(Math.cos(a)) * 0.365, -0.33]);
    }
    b.tube([...P, P[0]], 0.035, 0.035, rim, { per: 1 });
  };
  // low enough on his back for the big head to have room above it
  const low = (b, fn) => sized(b, 0, 0.219, -0.036, 0.86, fn);
  // or only four straps crossing on a ring
  const crossed = (b, c) => {
    b.mt = 1;
    for (const s of [-1, 1]) {
      band(
        b,
        smooth(
          [
            [s * 0.24, 2.68, -0.27],
            [s * 0.2, 2.6, -0.345],
            [s * 0.1, 2.48, -0.345],
            [0, 2.38, -0.335],
            [-s * 0.13, 2.25, -0.33],
            [-s * 0.26, 2.12, -0.335],
            [-s * 0.33, 2.06, -0.29]
          ],
          18
        ),
        () => [0, 0, -1],
        0.13,
        0.035 + (s > 0 ? 0.012 : 0),
        c
      );
    }
    b.mt = 4;
    b.cyl(0.1, 0.1, 0.03, '#b98b3a', 0, 2.38, -0.385, [Math.PI / 2, 0, 0], { seg: 28 });
    b.blob(0.05, '#d8a84a', 0, 2.38, -0.4, [1, 1, 0.5], { vary: 0 });
  };
  const bolt = (b, x, y, z) => b.blob(0.03, '#b9b3a6', x, y, z - x * x * 0.55, [1, 1, 0.5], { vary: 0 }),
    strap = b =>
      b.add(
        nx(new THREE.TorusGeometry(0.64, 0.022, 8, 40).rotateX(Math.PI / 2)),
        '#4a2c1c',
        [0, 0.05, -0.5],
        [0, 0, 0],
        [0.9, 1, 0.8],
        0,
        0,
        0.03
      );
  const MAKE = {
    stop(b) {
      b.mt = 4;
      plate(b, face(poly(8, 0.56, Math.PI / 8)), 0.03, '#efe6d6');
      plate(
        b,
        face(poly(8, 0.5, Math.PI / 8), [oval(-0.17, 0.1, 0.085, 1.5, 0.25), oval(0.17, 0.1, 0.085, 1.5, -0.25)]),
        0.02,
        '#c32a22',
        0.05
      );
      b.mt = 1;
      for (const s of [-1, 1]) plate(b, face(oval(s * 0.17, 0.1, 0.08, 1.5, -s * 0.25)), 0.004, '#17100e', 0.045);
      const T = [];
      for (let i = 0; i <= 8; i++) T.push([-0.28 + i * 0.07, i % 2 ? -0.12 : -0.2]);
      for (let i = 8; i >= 0; i--) T.push([-0.28 + i * 0.07, i % 2 ? -0.3 : -0.24]);
      plate(b, face(T), 0.012, '#f4ead8', 0.075);
      for (const s of [-1, 1]) bolt(b, 0, s * 0.43, 0.09);
    },
    yield(b) {
      b.mt = 4;
      const t = r => [
          [-0.6 * r, 0.42 * r],
          [0.6 * r, 0.42 * r],
          [0, -0.62 * r]
        ],
        round = P => {
          const o = [];
          P.forEach((p, i) => {
            const a = P[(i + 2) % 3],
              c = P[(i + 1) % 3];
            for (let k = 0; k <= 6; k++) {
              const u = k / 6,
                A = [p[0] + (a[0] - p[0]) * 0.14, p[1] + (a[1] - p[1]) * 0.14],
                C = [p[0] + (c[0] - p[0]) * 0.14, p[1] + (c[1] - p[1]) * 0.14];
              o.push([0, 1].map(j => A[j] * (1 - u) ** 2 + p[j] * 2 * u * (1 - u) + C[j] * u * u));
            }
          });
          return o;
        };
      plate(b, face(round(t(1.05))), 0.03, '#c8321f');
      plate(b, face(round(t(0.74)).map(p => [p[0], p[1] + 0.01])), 0.02, '#f2ead9', 0.045);
      b.mt = 1;
      for (const s of [-1, 1]) {
        plate(
          b,
          face(poly(18, 1).map(([a, c]) => [s * 0.17 + a * 0.1, 0.14 + Math.max(c, -0.15) * 0.1])),
          0.01,
          '#1a1412',
          0.072
        );
      }
      plate(b, face(poly(20, 1).map(([a, c]) => [a * 0.07, -0.08 + c * 0.05])), 0.012, '#c8321f', 0.072);
      for (const s of [-1, 1])
        for (const i of [0, 1])
          b.beam(
            [s * 0.2, -0.06 - i * 0.05, 0.07 - 0.025],
            [s * 0.38, -0.02 - i * 0.07, 0.07 - 0.08],
            0.008,
            '#3a2a22'
          );
    },
    way(b) {
      b.mt = 4;
      plate(b, face(poly(4, 0.6, 0)), 0.03, '#1d1a17');
      plate(
        b,
        face(poly(4, 0.54, 0), [oval(-0.17, 0.12, 0.075, 1, 0), oval(0.17, 0.12, 0.075, 1, 0)]),
        0.02,
        '#e8ad22',
        0.045
      );
      b.mt = 1;
      for (const s of [-1, 1]) plate(b, face(oval(s * 0.17, 0.12, 0.07, 1)), 0.004, '#14100d', 0.045);
      plate(
        b,
        face(
          [
            [-0.06, -0.3],
            [0.06, -0.3],
            [0.06, -0.08],
            [0.16, -0.08],
            [0, 0.12],
            [-0.16, -0.08],
            [-0.06, -0.08]
          ].map(p => [p[0], p[1] - 0.02])
        ),
        0.03,
        '#ffe9a8',
        0.07,
        0.55,
        { glow: 0.9 }
      );
    },
    kat(b) {
      b.mt = 1;
      plate(
        b,
        face(
          [
            [-0.46, 0.1],
            [-0.5, 0.58],
            [-0.2, 0.38],
            [0.2, 0.38],
            [0.5, 0.58],
            [0.46, 0.1],
            [0.4, -0.2],
            [0.2, -0.38],
            [-0.2, -0.38],
            [-0.4, -0.2]
          ].flatMap((p, i, P) => {
            const n = P[(i + 1) % P.length],
              a = P[(i + 9) % 10];
            return [
              [p[0] * 0.8 + a[0] * 0.2, p[1] * 0.8 + a[1] * 0.2],
              [p[0] * 0.94 + (a[0] + n[0]) * 0.03, p[1] * 0.94 + (a[1] + n[1]) * 0.03],
              [p[0] * 0.8 + n[0] * 0.2, p[1] * 0.8 + n[1] * 0.2]
            ];
          })
        ),
        0.05,
        '#b79be6'
      );
      for (const s of [-1, 1]) {
        plate(
          b,
          face([
            [s * 0.42, 0.47],
            [s * 0.27, 0.36],
            [s * 0.42, 0.26]
          ]),
          0.012,
          '#f2a3c4',
          0.065
        );
        plate(b, face(heart(s * 0.2, 0.06, 1.62)), 0.012, '#4a1030', 0.062);
        plate(b, face(heart(s * 0.2, 0.06, 1.34)), 0.014, '#ff4f9e', 0.076, 0.55, { glow: 0.75 });
        plate(b, face(oval(s * 0.2 - 0.06, 0.115, 0.022, 1.3, 0.5)), 0.006, '#ffe3f0', 0.094);
      }
      plate(
        b,
        face([
          [-0.05, -0.09],
          [0.05, -0.09],
          [0, -0.15]
        ]),
        0.014,
        '#f2a3c4',
        0.066
      );
      for (const s of [-1, 1]) {
        b.tube(
          [
            [0, -0.15, 0.08],
            [s * 0.05, -0.21, 0.078],
            [s * 0.13, -0.19, 0.07]
          ],
          0.012,
          0.009,
          '#4a3566'
        );
        for (const i of [0, 1])
          b.beam([s * 0.24, -0.1 - i * 0.06, 0.05], [s * 0.46, -0.06 - i * 0.09, -0.03], 0.008, '#4a3566');
      }
      for (const x of [-0.09, 0, 0.09])
        plate(
          b,
          face([
            [x - 0.025, 0.36],
            [x + 0.025, 0.36],
            [x, 0.22]
          ]),
          0.008,
          '#7c5cc0',
          0.068
        );
    },
    buruka(b) {
      b.mt = 1;
      plate(b, face(poly(40, 1).map(([a, c]) => [a * 0.5, c * 0.58 * (c < 0 ? 0.92 : 1)])), 0.05, '#2b2340');
      plate(b, face(poly(40, 1).map(([a, c]) => [a * 0.44, c * 0.52 * (c < 0 ? 0.92 : 1)])), 0.015, '#f2e6cf', 0.065);
      for (const s of [-1, 1]) {
        plate(b, face(oval(s * 0.17, 0.08, 0.11, 1.25, s * 0.2)), 0.012, '#2b2340', 0.085);
        plate(b, face(oval(s * 0.17, 0.08, 0.05, 1.25, s * 0.2)), 0.014, '#ff7cc4', 0.098, 0.55, { glow: 1 });
        plate(
          b,
          face([
            [s * 0.3, -0.12],
            [s * 0.4, -0.16],
            [s * 0.28, -0.26]
          ]),
          0.01,
          '#e0623a',
          0.085
        );
      }
      b.beam([0, 0.5, 0.06], [0, 0.86, -0.02], 0.018, '#c8402f');
      for (const [y, w] of [
        [0.66, 0.15],
        [0.75, 0.1]
      ])
        b.beam([-w, y, 0.02], [w, y, 0.02], 0.011, '#e9dcc4');
      b.blob(0.045, '#ff7cc4', 0, 0.89, -0.03, [1, 1, 1], { glow: 1, vary: 0 });
      for (const r of [0.1, 0.17, 0.24]) {
        const P = [];
        for (let i = 0; i <= 14; i++) {
          const a = Math.PI * (0.2 + (0.6 * i) / 14),
            x = Math.cos(a) * r;
          P.push([x, -0.36 + Math.sin(a) * r, 0.088 - x * x * 0.55]);
        }
        b.tube(P, 0.011, 0.011, '#8f74c9');
      }
    },
    crown(b) {
      b.mt = 4;
      const C = ['#d8a62e', '#c23a2c', '#2f8f86', '#e8d9b4', '#7a5cc4', '#e07b2a'];
      b.add(
        nx(new THREE.TorusGeometry(0.6, 0.045, 12, 48).rotateX(Math.PI / 2)),
        '#c8932a',
        [0, -0.02, 0],
        [0, 0, 0],
        [1, 1.2, 1],
        0,
        0,
        0.05
      );
      for (let i = 0; i < 12; i++) {
        const a = (i / 12) * TAU,
          tall = i % 3 === 0;
        for (let k = 0; k < (tall ? 3 : 1); k++) {
          const r = 0.605 - k * 0.01,
            y = 0.1 + k * 0.19;
          const g = nx(new THREE.CylinderGeometry(0.088, 0.104, 0.05, 22).rotateX(Math.PI / 2));
          b.add(g, C[(i * 2 + k) % 6], [Math.sin(a) * r, y, Math.cos(a) * r], [0, a, 0], [1, 1, 1], 0, 0, 0.1);
          b.add(
            nx(new THREE.CylinderGeometry(0.062, 0.062, 0.056, 20).rotateX(Math.PI / 2)),
            C[(i * 2 + k + 3) % 6],
            [Math.sin(a) * (r + 0.004), y, Math.cos(a) * (r + 0.004)],
            [0, a, 0],
            [1, 1, 1],
            0,
            0,
            0.05
          );
        }
      }
    },
    clock(b) {
      b.mt = 5;
      lathe(
        b,
        [
          [0.78, -0.05],
          [0.74, -0.02],
          [0.6, 0],
          [0.55, 0.03],
          [0.53, 0.3],
          [0.5, 0.52],
          [0.3, 0.56],
          [0, 0.57]
        ],
        '#2f8f86',
        { vary: 0.05 }
      );
      b.add(nx(new THREE.TorusGeometry(0.55, 0.035, 10, 44).rotateX(Math.PI / 2)), '#8c2f22', [0, 0.08, 0]);
      b.mt = 1;
      b.add(
        nx(new THREE.CylinderGeometry(0.24, 0.24, 0.05, 36).rotateX(Math.PI / 2)),
        '#fff0cf',
        [0, 0.28, 0.55],
        [-0.05, 0, 0],
        [1, 1, 1],
        0,
        0.5,
        0
      );
      b.mt = 4;
      b.add(nx(new THREE.TorusGeometry(0.24, 0.032, 10, 36)), '#b5832f', [0, 0.28, 0.57], [-0.05, 0, 0]);
      b.mt = 1;
      for (let i = 0; i < 12; i++) {
        const a = (i / 12) * TAU;
        b.box(0.016, 0.045, 0.02, '#2b2018', Math.sin(a) * 0.18, 0.28 + Math.cos(a) * 0.18, 0.578, [0, 0, -a]);
      }
      b.box(0.022, 0.13, 0.02, '#2b2018', -0.03, 0.32, 0.59, [0, 0, 0.5]);
      b.box(0.016, 0.19, 0.02, '#c8402f', 0.05, 0.35, 0.6, [0, 0, -0.6]);
    },
    flip(b) {
      b.mt = 1;
      const R = poly(48, 0.62).map(([a, k]) => [a, k * 1.08]),
        half = e =>
          face(
            R.filter(p => p[0] * e >= -0.001).sort(
              (p, q) => e * (Math.atan2(p[1], p[0] * e) - Math.atan2(q[1], q[0] * e))
            )
          );
      plate(b, half(1), 0.07, '#d4434f', 0);
      plate(b, half(-1), 0.07, '#2f7fc4', 0);
      b.box(0.03, 1.2, 0.03, '#f4ead2', 0, 0, 0.08);
      for (const a of [0.785, -0.785])
        b.box(0.3, 0.06, 0.03, '#ffd6cf', 0.25, 0.13, 0.085, [0, 0, a], { glow: 0.7, vary: 0 });
      b.add(
        nx(new THREE.TorusGeometry(0.12, 0.032, 10, 36)),
        '#cfeaff',
        [-0.25, 0.13, 0.085],
        [0, 0, 0],
        [1, 1, 0.6],
        0,
        0.7,
        0
      );
      const T = [];
      for (let k = 0; k <= 12; k++) {
        const u = (k / 12) * 2 - 1;
        T.push([u * 0.3, -0.27 + Math.sin(u * 3.1) * 0.07, 0.085]);
      }
      b.tube(T, 0.022, 0.022, '#2b2018');
    },
    snout(b) {
      b.mt = 1;
      const G1 = '#4f8a44',
        G2 = '#3c6d38';
      plate(b, face(poly(40, 1).map(([a, c]) => [a * 0.5, c * 0.46 + 0.04])), 0.06, G1);
      b.blob(0.56, G1, 0, 0.04, -0.14, [1, 0.94, 0.62], { rough: 0.02 });
      for (const s of [-1, 1]) {
        b.blob(0.17, G1, s * 0.24, 0.36, 0.12, [1, 1, 0.9], { rough: 0.04 });
        b.blob(0.115, '#ffe08a', s * 0.25, 0.38, 0.22, [1, 1, 0.7], { vary: 0, glow: 0.5, rough: 0 });
        b.blob(0.06, '#17100e', s * 0.25, 0.38, 0.295, [0.45, 1.2, 0.5], { vary: 0, rough: 0 });
        b.blob(0.07, G2, s * 0.13, 0.0, 0.74, [1, 0.8, 1], { rough: 0 });
        b.blob(0.03, '#17100e', s * 0.13, 0.03, 0.79, [1, 0.8, 1], { vary: 0, rough: 0 });
      }
      b.blob(0.3, G1, 0, -0.08, 0.42, [1.05, 0.42, 1.35], { rough: 0.03 });
      b.blob(0.28, '#c9c48a', 0, -0.2, 0.38, [1, 0.3, 1.3], { rough: 0.02 });
      for (const s of [-1, 1])
        for (let i = 0; i < 6; i++)
          b.add(
            new THREE.ConeGeometry(0.026, 0.09, 8).toNonIndexed(),
            '#f4ead2',
            [s * (0.29 - Math.max(0, i - 3) * 0.05), -0.17, 0.26 + i * 0.088],
            [Math.PI, 0, 0]
          );
      for (let i = 0; i < 4; i++)
        for (const s of [-1, 1])
          b.blob(0.04, G2, s * 0.1, 0.03 + 0.02 * i, 0.6 - i * 0.11, [1, 0.7, 1], { rough: 0.05 });
    },
    hook(b) {
      b.mt = 7;
      lathe(
        b,
        [
          [0.8, -0.06],
          [0.78, -0.02],
          [0.64, 0.02],
          [0.6, 0.06],
          [0.57, 0.24],
          [0.46, 0.42],
          [0.26, 0.52],
          [0, 0.55]
        ],
        '#e0a52e',
        { vary: 0.04 }
      );
      b.box(0.16, 0.06, 0.96, '#c98a1e', 0, 0.5, -0.02, [0, 0, 0]);
      b.mt = 4;
      const A = Array.from({ length: 13 }, (_, i) => {
        const a = Math.PI * (1 + i / 12);
        return [Math.cos(a) * 0.2, 0.78 + Math.sin(a) * 0.2, 0];
      });
      b.tube([[-0.2, 0.98, 0], ...A, [0.2, 0.98, 0]], 0.07, 0.07, '#c8402f');
      for (const s of [-1, 1]) b.cyl(0.075, 0.075, 0.11, '#e6e0d2', s * 0.2, 1.02, 0, [0, 0, 0], { seg: 18 });
      b.mt = 1;
      b.cyl(0.13, 0.13, 0.03, '#f0dbb4', 0, 0.22, 0.59, [Math.PI / 2, 0, 0], { seg: 26, vary: 0 });
    },
    feather(b) {
      b.mt = 5;
      lathe(
        b,
        [
          [0.84, -0.03],
          [0.83, 0.01],
          [0.7, 0],
          [0.61, 0.04],
          [0.59, 0.2],
          [0.53, 0.42],
          [0.4, 0.55],
          [0.2, 0.54],
          [0, 0.5]
        ],
        '#2f8f86',
        { vary: 0.05 }
      );
      // a band of red felt round it
      lathe(
        b,
        [
          [0.625, 0.03],
          [0.635, 0.09],
          [0.62, 0.17]
        ],
        '#a8402f',
        { vary: 0.03 }
      );
      b.mt = 4;
      b.cyl(0.13, 0.13, 0.05, '#c9962c', 0.5, 0.06, 0.36, [Math.PI / 2, 0, -0.9], { seg: 26 });
      b.mt = 1;
      const Q = new THREE.CatmullRomCurve3([
        V(0.46, 0.02, 0.36),
        V(0.52, 0.4, 0.2),
        V(0.5, 0.85, -0.1),
        V(0.36, 1.15, -0.5)
      ]).getPoints(22);
      b.tube(
        Q.map(p => p.toArray()),
        0.02,
        0.006,
        '#f4ead2'
      );
      const P = [];
      for (let i = 2; i < 22; i++)
        for (const s of [-1, 1]) {
          const w = k => 0.21 * Math.sin(Math.PI * Math.min(1, (k - 1.5) / 21)) ** 0.7,
            a = Q[i],
            c = Q[i + 1],
            f = (p, k) => [p.x + s * w(k) * 0.55, p.y + w(k) * 0.5, p.z + s * w(k) * 0.8],
            A = a.toArray(),
            C = c.toArray(),
            D = f(c, i + 1),
            E = f(a, i);
          for (const [q, o] of [
            [[A, C, D, A, D, E], 0],
            [[A, D, C, A, E, D], 0.006]
          ])
            for (const v of q) P.push(v[0] + o, v[1], v[2]);
        }
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
      g.computeVertexNormals();
      b.add(g, '#fff6e6', [0, 0, 0], [0, 0, 0], [1, 1, 1], 0, 0.18, 0.07);
    },
    bulb(b) {
      b.mt = 4;
      lathe(
        b,
        [
          [0.7, -0.02],
          [0.66, 0],
          [0.62, 0.05],
          [0.58, 0.2],
          [0.44, 0.38],
          [0.2, 0.48],
          [0, 0.5]
        ],
        '#d9982a',
        { vary: 0.08 }
      );
      b.add(nx(new THREE.TorusGeometry(0.66, 0.022, 8, 44).rotateX(Math.PI / 2)), '#a86d16', [0, 0, 0]);
      b.mt = 1;
      b.cyl(0.13, 0.15, 0.1, '#3b3631', 0, 0.22, 0.56, [Math.PI / 2, 0, 0], { seg: 24 });
      lathe(
        b,
        [
          [0, 0.2],
          [0.05, 0.195],
          [0.1, 0.15],
          [0.115, 0.09],
          [0.08, 0.02],
          [0.065, 0]
        ],
        '#ffe7ae',
        { glow: 1, vary: 0 },
        [0, 0.22, 0.6],
        [Math.PI / 2, 0, 0]
      );
      b.tube(
        [
          [0.1, 0.25, 0.54],
          [0.3, 0.4, 0.35],
          [0.38, 0.36, 0],
          [0.3, 0.2, -0.42]
        ],
        0.018,
        0.018,
        '#2a2622'
      );
    },
    phones(b, kid) {
      if (kid) {
        // close to his head, and above his ears: those are too long to go under
        b.mt = 1;
        const H = [
            [0.655, -0.14],
            [0.6, -0.055],
            [0.515, 0.05],
            [0.38, 0.13],
            [0.2, 0.2],
            [0, 0.222]
          ],
          A = smooth(
            [
              ...H,
              ...H.slice(0, -1)
                .reverse()
                .map(([x, y]) => [-x, y])
            ].map(([x, y]) => [x, y, 0]),
            30
          );
        b.tube(A, 0.045, 0.045, '#2c2530', { per: 1 });
        b.tube(
          A.slice(7, 24).map(([x, y]) => [x * 1.045, y + 0.03, 0]),
          0.036,
          0.036,
          '#e0a23c',
          { per: 1 }
        );
        for (const s of [-1, 1]) {
          const t = 0.3,
            on = d => [s * (0.605 + d * Math.cos(t)), -0.19 + d * Math.sin(t), 0],
            r = [0, 0, s * t];
          b.add(nx(new THREE.TorusGeometry(0.145, 0.062, 12, 32).rotateY(Math.PI / 2)), '#2c2530', on(0.045), r);
          b.add(nx(new THREE.CylinderGeometry(0.2, 0.19, 0.085, 32).rotateZ(Math.PI / 2)), '#d8743a', on(0.1), r);
          b.add(nx(new THREE.CylinderGeometry(0.105, 0.105, 0.03, 26).rotateZ(Math.PI / 2)), '#f0dcb0', on(0.145), r);
        }
        b.beam([0.74, -0.06, -0.05], [0.86, 0.62, -0.16], 0.012, '#c9c5ba');
        b.blob(0.033, '#ff6a4a', 0.86, 0.64, -0.16, [1, 1, 1], { glow: 1, vary: 0 });
        return;
      }
      b.mt = 1;
      const A = [];
      for (let i = 0; i <= 18; i++) {
        const a = (Math.PI * i) / 18;
        A.push([Math.cos(a) * 0.8, -0.5 + Math.sin(a), 0]);
      }
      b.tube(A, 0.05, 0.05, '#2c2530');
      b.tube(
        A.slice(4, 15).map(p => [p[0] * 0.96, p[1] - 0.035, p[2]]),
        0.045,
        0.045,
        '#e0a23c'
      );
      for (const s of [-1, 1]) {
        b.cyl(0.25, 0.25, 0.1, '#d8743a', s * 0.83, -0.5, 0, [0, 0, Math.PI / 2], { seg: 32 });
        b.add(nx(new THREE.TorusGeometry(0.19, 0.07, 12, 32).rotateY(Math.PI / 2)), '#2c2530', [s * 0.76, -0.5, 0]);
        b.cyl(0.13, 0.13, 0.03, '#f0dcb0', s * 0.89, -0.5, 0, [0, 0, Math.PI / 2], { seg: 26 });
      }
      b.beam([0.87, -0.36, -0.05], [1.05, 0.5, -0.18], 0.013, '#c9c5ba');
      b.blob(0.035, '#ff6a4a', 1.05, 0.52, -0.18, [1, 1, 1], { glow: 1, vary: 0 });
    },
    sprout(b, kid) {
      b.mt = 1;
      b.tube(
        [
          [0, 0.16, 0],
          [0.03, 0.4, 0.02],
          [-0.02, 0.62, 0]
        ],
        0.04,
        0.025,
        '#6a9a3c'
      );
      for (const [s, l] of [
        [-1, 0.5],
        [1, 0.42]
      ]) {
        const P = [],
          n = 12;
        for (let i = 0; i < n; i++)
          for (let j = 0; j < 6; j++) {
            const f = (u, v) => [
                s * u * l,
                0.6 + Math.sin(u * 2.2) * 0.18 + Math.abs(v) * 0.07,
                v * Math.sin(Math.PI * Math.min(0.999, u * 0.97 + 0.02)) * 0.21
              ],
              a = f(i / n, j / 3 - 1),
              c = f((i + 1) / n, j / 3 - 1),
              d = f((i + 1) / n, (j + 1) / 3 - 1),
              e2 = f(i / n, (j + 1) / 3 - 1);
            for (const k of [0, 1]) {
              const q2 = k ? [a, c, d, a, d, e2] : [a, d, c, a, e2, d];
              for (const p of q2) P.push(p[0], p[1] + (k ? 0.008 : 0), p[2]);
            }
          }
        const g = new THREE.BufferGeometry();
        g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
        g.computeVertexNormals();
        b.add(g, '#8cc24a', [0, 0, 0], [0, 0, 0], [1, 1, 1], 0.0, 0.15, 0.08);
      }
      if (kid) {
        // a cushion of moss that lies close to his head, ragged at the edge
        lathe(
          b,
          [
            [0.56, -0.26],
            [0.615, -0.2],
            [0.6, -0.1],
            [0.53, 0.02],
            [0.4, 0.13],
            [0.22, 0.21],
            [0, 0.24]
          ],
          '#7a9a3a',
          { vary: 0.12 }
        );
        for (let i = 0; i < 46; i++) {
          const a = i * 2.39996,
            u = Math.sqrt((i + 0.5) / 46),
            r = 0.6 * u;
          b.blob(
            0.075 + 0.03 * ((i * 7) % 5) * 0.25,
            ['#7a9a3a', '#8aac42', '#6b8c34'][i % 3],
            Math.sin(a) * r,
            0.235 - 0.44 * u ** 3.2,
            Math.cos(a) * r,
            [1, 0.62, 1],
            { vary: 0.1 }
          );
        }
        return;
      }
      lathe(
        b,
        [
          [0.66, 0.05],
          [0.62, 0.2],
          [0.44, 0.35],
          [0, 0.42]
        ],
        '#7a9a3a',
        { vary: 0.12 }
      );
    },
    shroom(b) {
      lathe(
        b,
        [
          [0.0, 0.62],
          [0.2, 0.6],
          [0.46, 0.48],
          [0.68, 0.24],
          [0.76, 0.04],
          [0.7, -0.04],
          [0.56, -0.02],
          [0.3, 0]
        ],
        '#c8402f',
        { vary: 0.07 }
      );
      lathe(
        b,
        [
          [0.7, -0.035],
          [0.55, -0.015],
          [0.3, 0.01],
          [0.0, 0.02]
        ],
        '#f0dfc0',
        { vary: 0.03 }
      );
      for (const [a, h, r] of [
        [0.4, 0.44, 0.085],
        [1.5, 0.3, 0.11],
        [2.5, 0.47, 0.07],
        [3.3, 0.25, 0.12],
        [4.3, 0.42, 0.09],
        [5.3, 0.22, 0.1],
        [0, 0.2, 0.09],
        [1, 0.55, 0.05],
        [3.9, 0.56, 0.05]
      ]) {
        const R = 0.76 * Math.sqrt(Math.max(0, 1 - ((h - 0.02) / 0.62) ** 1.7));
        b.blob(r, '#fff2dd', Math.sin(a) * R * 0.97, h, Math.cos(a) * R * 0.97, [1, 0.8, 1], { vary: 0, rough: 0.15 });
      }
    }
  };
  const ring = (b, r, t, c, p, rot = [Math.PI / 2, 0, 0], s = [1, 1, 1]) =>
    b.add(nx(new THREE.TorusGeometry(r, t, 9, 34)), c, p, rot, s, 0, 0, 0.04);
  Object.assign(MAKE, {
    goggles(b) {
      const B0 = b.m,
        Z = new THREE.Matrix4().makeTranslation(0, 0, -0.15);
      b.m = B0 ? B0.clone().multiply(Z) : Z;
      b.mt = 7;
      b.box(0.98, 0.36, 0.2, '#5a3a26', 0, 0.13, -0.06, [0, 0, 0], { bevel: 0.08, vary: 0.04 });
      for (const s of [-1, 1]) {
        b.mt = 4;
        b.cyl(0.235, 0.26, 0.17, '#a8743a', s * 0.25, 0.13, 0.06, [Math.PI / 2, 0, 0], { seg: 34, vary: 0.08 });
        ring(b, 0.232, 0.034, '#d8a84a', [s * 0.25, 0.13, 0.15], [0, 0, 0]);
        b.mt = 1;
        b.cyl(0.2, 0.215, 0.03, '#2f8f7a', s * 0.25, 0.13, 0.15, [Math.PI / 2, 0, 0], { seg: 34, glow: 0.5, vary: 0 });
        b.beam([s * 0.25 - 0.1, 0.2, 0.17], [s * 0.25 - 0.02, 0.25, 0.17], 0.012, '#eafff6', { glow: 0.7 });
        b.mt = 4;
        for (let i = 0; i < 6; i++) {
          const a = (i / 6) * TAU + 0.3;
          b.cyl(
            0.016,
            0.016,
            0.02,
            '#f0dcb0',
            s * 0.25 + Math.cos(a) * 0.235,
            0.13 + Math.sin(a) * 0.235,
            0.185,
            [Math.PI / 2, 0, 0],
            { seg: 6 }
          );
        }
        b.box(0.2, 0.1, 0.04, '#4a2c1c', s * 0.58, 0.13, -0.1, [0, s * 0.9, 0], { bevel: 0.012 });
      }
      b.mt = 4;
      b.box(0.1, 0.07, 0.07, '#a8743a', 0, 0.15, 0.07, [0, 0, 0], { bevel: 0.02 });
      b.m = B0;
    },
    propeller(b) {
      b.mt = 7;
      const C = ['#d8402f', '#f4ead2', '#3f7fb4', '#f0b83a'];
      for (let i = 0; i < 8; i++) {
        const P = [],
          n = 8,
          A = (i / 8) * TAU,
          E = ((i + 1) / 8) * TAU,
          f = (u, a) => {
            const t = (u * Math.PI) / 2,
              r = 0.6 * Math.cos(t) * (1 + 0.03 * Math.sin(((a - A) / (E - A)) * Math.PI));
            return [Math.sin(a) * r, 0.46 * Math.sin(t), Math.cos(a) * r];
          };
        for (let j = 0; j < n; j++)
          for (let k = 0; k < 5; k++) {
            const a0 = A + ((E - A) * k) / 5,
              a1 = A + ((E - A) * (k + 1)) / 5,
              p = f(j / n, a0),
              q = f(j / n, a1),
              r = f((j + 1) / n, a1),
              s = f((j + 1) / n, a0);
            P.push(...p, ...q, ...r, ...p, ...r, ...s);
          }
        const g = new THREE.BufferGeometry();
        g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
        g.computeVertexNormals();
        b.add(g, C[i % 4], [0, 0, 0], [0, 0, 0], [1, 1, 1], 0, 0, 0.04);
      }
      ring(b, 0.6, 0.04, '#3f7fb4', [0, 0.01, 0]);
      b.blob(0.07, '#f0b83a', 0, 0.47, 0, [1, 0.6, 1], { vary: 0 });
      b.mt = 4;
      b.cyl(0.018, 0.018, 0.22, '#c9c2b4', 0, 0.56, 0, [0, 0, 0], { seg: 10 });
    },
    pan(b) {
      b.mt = 4;
      lathe(
        b,
        [
          [0, 0.44],
          [0.3, 0.435],
          [0.52, 0.41],
          [0.575, 0.35],
          [0.59, 0.1],
          [0.6, -0.02],
          [0.645, -0.05],
          [0.65, -0.075],
          [0.6, -0.07],
          [0.57, -0.02],
          [0.555, 0.3],
          [0, 0.4]
        ],
        '#a9b3b8',
        { vary: 0.07 }
      );
      ring(b, 0.6, 0.012, '#d8d2c4', [0, 0.16, 0]);
      for (const [x, y, z] of [
        [0.2, 0.445, 0.1],
        [-0.25, 0.44, -0.12],
        [0.02, 0.445, -0.3]
      ])
        b.blob(0.07, '#8f999e', x, y, z, [1, 0.18, 1.2], { vary: 0 });
      b.box(0.1, 0.05, 0.2, '#8f999e', 0, 0.06, 0.66, [0, 0, 0], { bevel: 0.015 });
      for (const e of [-1, 1]) b.cyl(0.018, 0.018, 0.03, '#e6dccb', e * 0.03, 0.09, 0.62, [0, 0, 0], { seg: 8 });
      b.mt = 2;
      b.tube(
        [
          [0, 0.065, 0.74],
          [0, 0.09, 1.0],
          [0, 0.1, 1.28]
        ],
        0.05,
        0.062,
        '#7a4b2a',
        { per: 4 }
      );
      b.mt = 4;
      ring(b, 0.035, 0.012, '#8f999e', [0, 0.1, 1.38], [0, Math.PI / 2, 0]);
      b.mt = 7;
      b.box(0.22, 0.12, 0.012, '#f0c04a', -0.18, 0.22, 0.565, [0, -0.3, 0.2], { bevel: 0.004 });
    },
    foxy(b) {
      b.mt = 2;
      const O = '#d9642c',
        D = '#b04a1e',
        C = '#f4e6cc',
        K = '#2b1a16';
      plate(
        b,
        face([
          [-0.5, 0.52],
          [-0.3, 0.3],
          [0.3, 0.3],
          [0.5, 0.52],
          [0.52, 0.08],
          [0.36, -0.22],
          [0.1, -0.46],
          [-0.1, -0.46],
          [-0.36, -0.22],
          [-0.52, 0.08]
        ]),
        0.05,
        O
      );
      for (const s of [-1, 1]) {
        // ears, cheeks and the dark round the eyes, each its own piece of carved wood
        plate(
          b,
          face(
            [
              [s * 0.47, 0.46],
              [s * 0.33, 0.31],
              [s * 0.45, 0.24]
            ].sort((a, c) => (s > 0 ? 1 : -1) * (a[0] - c[0]))
          ),
          0.02,
          K,
          0.05
        );
        plate(
          b,
          face(
            [
              [0.5, 0.06],
              [0.35, -0.2],
              [0.1, -0.44],
              [0.08, -0.12],
              [0.28, 0.0]
            ].map(([x, y]) => [s * x, y])
          ),
          0.025,
          C,
          0.05
        );
        b.blob(0.1, K, s * 0.22, 0.1, 0.066, [1.15, 0.62, 0.3], { rough: 0, vary: 0 });
        b.blob(0.06, '#ffc23c', s * 0.22, 0.1, 0.09, [1, 0.72, 0.4], { rough: 0, vary: 0, glow: 0.9 });
        b.blob(0.03, K, s * 0.22, 0.1, 0.112, [0.5, 1.2, 0.4], { rough: 0, vary: 0 });
        b.mt = 8;
        for (const q of [-1, 0, 1])
          b.beam([s * 0.13, -0.24 + q * 0.03, 0.2], [s * 0.42, -0.24 + q * 0.09, 0.16], 0.005, '#efe3cc', { seg: 5 });
        b.mt = 2;
      }
      b.blob(0.17, O, 0, -0.14, 0.13, [0.85, 0.75, 1.35], { rough: 0.02 });
      b.blob(0.13, C, 0, -0.24, 0.14, [1, 0.5, 1.4], { rough: 0.02 });
      b.blob(0.058, K, 0, -0.1, 0.36, [1.1, 0.8, 0.8], { rough: 0, vary: 0 });
      for (const [x, y, w] of [
        [0, 0.22, 0.05],
        [0, 0.14, 0.035]
      ])
        b.box(w, 0.06, 0.012, D, x, y, 0.056, [0, 0, 0.78], { bevel: 0.004 });
    },
    cube(b) {
      b.mt = 1;
      const C = '#eda9a4';
      b.box(0.86, 0.72, 0.86, C, 0, 0.36, 0, [0, 0, 0], { bevel: 0.07, vary: 0.04 });
      b.box(0.94, 0.07, 0.94, '#c97f7c', 0, 0.015, 0, [0, 0, 0], { bevel: 0.03 });
      for (const s of [-1, 1]) {
        b.blob(0.055, '#2b1a16', s * 0.17, 0.44, 0.43, [1, 1.35, 0.4], { rough: 0, vary: 0 });
        b.blob(0.016, '#fff6e6', s * 0.17 + 0.015, 0.47, 0.452, [1, 1, 0.5], { rough: 0, vary: 0, glow: 0.6 });
        b.blob(0.06, '#e0786f', s * 0.29, 0.32, 0.425, [1.2, 0.7, 0.2], { rough: 0, vary: 0 });
      }
      b.tube(
        Array.from({ length: 9 }, (_, i) => {
          const a = Math.PI * (1.15 + (0.7 * i) / 8);
          return [Math.cos(a) * 0.12, 0.42 + Math.sin(a) * 0.12, 0.438];
        }),
        0.014,
        0.014,
        '#2b1a16'
      );
      // a window lit from inside, and a small flag on the roof
      b.box(0.02, 0.26, 0.26, '#ffcf7a', 0.43, 0.4, 0, [0, 0, 0], { glow: 1.1, vary: 0 });
      b.mt = 2;
      for (const [y, z, h, w] of [
        [0.4, 0, 0.28, 0.025],
        [0.4, 0, 0.025, 0.28],
        [0.54, 0, 0.03, 0.31],
        [0.26, 0, 0.03, 0.31]
      ])
        b.box(0.035, h, w, '#8a5c40', 0.437, y, z, [0, 0, 0]);
      b.cyl(0.014, 0.018, 0.34, '#8a5c40', -0.22, 0.88, -0.1, [0, 0, 0.08], { seg: 8 });
      b.mt = 5;
      b.box(0.2, 0.12, 0.012, '#3f8f88', -0.13, 0.98, -0.1, [0, 0.2, 0.05]);
    },
    scarf(b) {
      b.mt = 5;
      const C = ['#c8402f', '#f0b83a'],
        P = [];
      for (let i = 0; i <= 30; i++) {
        const a = (i / 30) * TAU;
        P.push([Math.sin(a) * 0.3, 0.17 - 0.1 * Math.cos(a) + Math.sin(a * 3) * 0.012, Math.cos(a) * 0.28 + 0.05]);
      }
      // two turns of thick wool, striped by hand
      for (let i = 0; i < 30; i++) b.tube([P[i], P[i + 1]], 0.095, 0.095, C[Math.floor(i / 3) % 2], { per: 1 });
      for (let i = 0; i < 30; i++)
        b.tube(
          [P[i], P[i + 1]].map(([x, y, z]) => [x * 0.92, y + 0.11, z * 0.92]),
          0.08,
          0.08,
          C[Math.floor(i / 3 + 1) % 2],
          { per: 1 }
        );
      for (const [s, n, t] of [
        [1, 6, 0.09],
        [-1, 4, -0.16]
      ])
        for (let i = 0; i < n; i++) {
          b.box(
            0.19,
            0.105,
            0.05,
            C[i % 2],
            s * (0.1 + i * 0.008),
            0.0 - i * 0.1,
            0.5 + Math.sin(i * 0.6) * 0.03,
            [0.06, 0, t],
            { bevel: 0.016 }
          );
          if (i === n - 1)
            for (let k = 0; k < 6; k++)
              b.beam(
                [s * (0.1 + i * 0.008) - 0.08 + k * 0.032, -0.04 - i * 0.1, 0.5 + Math.sin(i * 0.6) * 0.03],
                [s * (0.1 + i * 0.008) - 0.085 + k * 0.034, -0.13 - i * 0.1, 0.515],
                0.009,
                C[i % 2],
                { seg: 5 }
              );
        }
    },
    chain(b) {
      const n = 15,
        C = ['#d8a62e', '#c23a2c', '#2f8f86', '#e8d9b4', '#7a5cc4', '#e07b2a'];
      b.mt = 4;
      for (let i = 0; i < 40; i++) {
        const a = (i / 40) * TAU;
        ring(
          b,
          0.028,
          0.009,
          '#c9a24a',
          [Math.sin(a) * 0.41, 0.16 - 0.3 * (1 + Math.cos(a)) * 0.5 + 0.1, Math.cos(a) * 0.41 + 0.1],
          [i % 2 ? 1.57 : 0, a, 0]
        );
      }
      for (let i = 0; i < n; i++) {
        const a = (i / (n - 1) - 0.5) * 3.2,
          y = 0.26 - 0.3 * (1 + Math.cos(a)) * 0.5 - 0.07,
          x = Math.sin(a) * 0.44,
          z = Math.cos(a) * 0.44 + 0.1;
        on3(b, x, y, z, a, () => {
          b.cyl(0.068, 0.078, 0.03, C[(i * 5) % 6], 0, 0, 0, [Math.PI / 2, 0, 0], { seg: 20 });
          b.cyl(0.045, 0.045, 0.036, C[(i * 5 + 2) % 6], 0, 0, 0, [Math.PI / 2, 0, 0], { seg: 18 });
        });
      }
      on3(b, 0, -0.24, 0.57, 0, () => {
        b.cyl(0.15, 0.17, 0.045, '#d8a62e', 0, 0, 0, [Math.PI / 2, 0, 0], { seg: 30 });
        b.cyl(0.11, 0.11, 0.052, '#7a2f6a', 0, 0, 0, [Math.PI / 2, 0, 0], { seg: 26 });
        plate(b, face(heart(0, 0, 0.72)), 0.012, '#ff7cb4', 0.028, 0, { glow: 0.4 });
      });
    },
    whistle(b) {
      b.mt = 5;
      const P = [];
      for (let i = 0; i <= 24; i++) {
        const a = (i / 24) * TAU,
          // close round the neck, then down to a point on the chest
          u = (1 + Math.cos(a)) / 2;
        P.push([Math.sin(a) * 0.27, 0.27 - 0.5 * u ** 2.2, -0.2 + 0.66 * u ** 0.7]);
      }
      b.tube(P, 0.022, 0.022, '#c8402f', { per: 1 });
      b.tube(
        [
          [0, -0.23, 0.46],
          [0, -0.28, 0.46],
          [0.01, -0.33, 0.44]
        ],
        0.018,
        0.016,
        '#c8402f'
      );
      MAKE.pea(b);
    },
    pea(b) {
      b.mt = 4;
      ring(b, 0.035, 0.01, '#c9c2b4', [0, -0.35, 0.4], [0, Math.PI / 2, 0]);
      b.cyl(0.105, 0.105, 0.12, '#e0a82e', 0.03, -0.47, 0.4, [0, 0, Math.PI / 2], { seg: 28 });
      b.box(0.1, 0.07, 0.2, '#e0a82e', 0.03, -0.405, 0.51, [0.06, 0, 0], { bevel: 0.015 });
      b.box(0.075, 0.02, 0.05, '#2b2018', 0.03, -0.367, 0.45, [0, 0, 0]);
      for (const e of [-1, 1]) ring(b, 0.1, 0.012, '#a8701a', [0.03 + e * 0.06, -0.47, 0.4], [0, Math.PI / 2, 0]);
      b.blob(0.03, '#a8562e', 0.03, -0.43, 0.43, [1, 1, 1]);
    },
    lantern(b) {
      b.mt = 2;
      for (const s of [-1, 1]) b.box(0.09, 1.15, 0.07, '#8d6c49', s * 0.3, 0.05, 0, [0, 0, s * 0.03], { bevel: 0.02 });
      for (const y of [-0.38, 0.1, 0.55]) b.box(0.72, 0.09, 0.06, '#a07f58', 0, y, 0.0, [0, 0, 0], { bevel: 0.02 });
      b.mt = 5;
      for (const s of [-1, 1])
        b.tube(
          [
            [s * 0.28, 0.5, 0.02],
            [s * 0.34, 0.62, 0.3],
            [s * 0.33, 0.3, 0.62],
            [s * 0.3, -0.2, 0.5],
            [s * 0.28, -0.36, 0.05]
          ],
          0.045,
          0.045,
          '#6a4024',
          { per: 4 }
        );
      MAKE.light(b);
    },
    light(b) {
      b.mt = 4;
      for (const y of [-0.3, 0.46]) {
        b.cyl(0.27, 0.29, 0.07, '#b98b3a', 0, y, -0.3, [0, 0, 0], { seg: 32 });
      }
      b.cyl(0.12, 0.25, 0.15, '#b98b3a', 0, 0.57, -0.3, [0, 0, 0], { seg: 28 });
      ring(b, 0.09, 0.018, '#7a5534', [0, 0.7, -0.3], [0, 0, 0]);
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * TAU;
        b.beam(
          [Math.cos(a) * 0.25, -0.28, -0.3 + Math.sin(a) * 0.25],
          [Math.cos(a) * 0.25, 0.45, -0.3 + Math.sin(a) * 0.25],
          0.016,
          '#8a6428',
          { seg: 7 }
        );
      }
      b.mt = 1;
      b.blob(0.21, '#ffc860', 0, 0.08, -0.3, [0.95, 1.5, 0.95], { glow: 0.75, vary: 0.02, rough: 0 });
      for (let i = 0; i < 7; i++)
        b.blob(
          0.035,
          '#fff6c8',
          Math.cos(i * 2.4) * 0.17,
          -0.12 + i * 0.065,
          -0.3 + Math.sin(i * 2.4) * 0.17,
          [1, 1, 1],
          { glow: 1.5, vary: 0 }
        );
    },
    rocket(b, kid) {
      for (const s of [-1, 1]) {
        const c = s > 0 ? '#3fae8a' : '#d8502f';
        b.mt = 1;
        lathe(
          b,
          [
            [0, -0.42],
            [0.15, -0.42],
            [0.19, -0.36],
            [0.2, 0.1],
            [0.18, 0.28],
            [0.09, 0.46],
            [0.07, 0.6],
            [0, 0.6]
          ],
          c,
          { vary: 0.03, glow: 0.22 },
          [s * 0.23, 0.05, -0.16]
        );
        b.mt = 7;
        b.cyl(0.205, 0.205, 0.26, '#f4ead2', s * 0.23, -0.02, -0.16, [0, 0, 0], { seg: 30 });
        b.cyl(0.208, 0.208, 0.07, s > 0 ? '#d8402f' : '#3f7fb4', s * 0.23, -0.02, -0.16, [0, 0, 0], { seg: 30 });
        b.mt = 4;
        b.cyl(0.085, 0.085, 0.06, '#e0b23c', s * 0.23, 0.67, -0.16, [0, 0, 0], { seg: 20 });
        b.cyl(0.08, 0.14, 0.16, '#8f887d', s * 0.23, -0.45, -0.16, [0, 0, 0], { seg: 24 });
        b.mt = 1;
        b.cyl(0.1, 0.1, 0.02, '#8fe8ff', s * 0.23, -0.53, -0.16, [0, 0, 0], { seg: 20, glow: 0.9, vary: 0 });
        b.mt = 4;
        // (on his back the fins point away from his elbows)
        on3(b, s * 0.23, 0, -0.16, kid ? s * 0.75 : 0, () =>
          plate(
            b,
            face(
              [
                [0, 0],
                [0.2, -0.16],
                [0.2, -0.3],
                [0, -0.2]
              ].map(([x, y]) => [s * (0.19 + x), y - 0.12])
            ),
            0.025,
            '#d8a62e',
            -0.01,
            0
          )
        );
        if (kid) continue;
        b.mt = 5;
        b.tube(
          [
            [s * 0.2, 0.45, 0.02],
            [s * 0.34, 0.6, 0.3],
            [s * 0.33, 0.3, 0.62],
            [s * 0.3, -0.2, 0.5],
            [s * 0.26, -0.36, 0.0]
          ],
          0.045,
          0.045,
          '#4a2c1c',
          { per: 4 }
        );
      }
      b.mt = 7;
      for (const y of [-0.22, 0.2]) b.box(0.9, 0.09, 0.06, '#9aa3a8', 0, y, 0.04, [0, 0, 0], { bevel: 0.02 });
      b.mt = 8;
      b.tube(
        [
          [-0.23, 0.7, -0.16],
          [-0.1, kid ? 0.8 : 0.84, -0.2],
          [0.1, kid ? 0.8 : 0.84, -0.2],
          [0.23, 0.7, -0.16]
        ],
        0.025,
        0.025,
        '#2b2724',
        { per: 4 }
      );
    },
    satchel(b, kid) {
      b.mt = kid ? 1 : 7;
      b.box(0.86, 0.92, 0.42, '#5f7a4a', 0, 0.02, -0.16, [0, 0, 0], { bevel: 0.12, vary: 0.05 });
      b.box(0.88, 0.36, 0.44, '#4c6540', 0, 0.36, -0.17, [0.06, 0, 0], { bevel: 0.1, vary: 0.05 });
      b.box(0.5, 0.36, 0.14, '#6d8a56', 0, -0.18, -0.42, [0, 0, 0], { bevel: 0.05 });
      for (const s of [-1, 1]) {
        b.box(0.07, 0.46, 0.03, '#7a4a2c', s * 0.24, 0.14, -0.4, [0, 0, 0], { bevel: 0.01 });
        b.mt = 4;
        b.box(0.1, 0.07, 0.03, '#d8a84a', s * 0.24, 0.0, -0.42, [0, 0, 0], { bevel: 0.01 });
        b.mt = kid ? 1 : 5;
        if (kid) continue;
        b.tube(
          [
            [s * 0.28, 0.44, 0.02],
            [s * 0.34, 0.6, 0.3],
            [s * 0.33, 0.3, 0.62],
            [s * 0.3, -0.2, 0.5],
            [s * 0.28, -0.36, 0.05]
          ],
          0.045,
          0.045,
          '#7a4a2c',
          { per: 4 }
        );
      }
      if (!kid) MAKE.magnet(b);
    },
    magnet(b) {
      b.mt = 4;
      const A = Array.from({ length: 13 }, (_, i) => {
        const a = Math.PI * (1 + i / 12);
        return [Math.cos(a) * 0.25, 0.74 + Math.sin(a) * 0.25, -0.18];
      });
      b.tube([[-0.25, 0.98, -0.18], ...A, [0.25, 0.98, -0.18]], 0.09, 0.09, '#c8402f');
      for (const s of [-1, 1]) b.cyl(0.095, 0.095, 0.14, '#e6e0d2', s * 0.25, 1.03, -0.18, [0, 0, 0], { seg: 20 });
      for (const [x, y, r] of [
        [-0.25, 1.14, 0.4],
        [0.27, 1.13, 1.2],
        [0.1, 0.56, 0.3]
      ]) {
        b.cyl(0.06, 0.06, 0.035, '#b98a3c', x, y, -0.18, [r, 0, r], { seg: 6 });
        b.cyl(0.02, 0.02, 0.14, '#a59a90', x + 0.03, y + 0.03, -0.16, [r, r, 0], { seg: 8 });
      }
    },
    tube(b, kid) {
      b.mt = 1;
      const n = 12,
        C = ['#ff8a5c', '#fff1da'];
      for (let i = 0; i < n; i++) {
        const P = [];
        for (let k = 0; k <= 6; k++) {
          const a = ((i + k / 6) / n) * TAU;
          P.push([Math.sin(a) * 0.74, 0, Math.cos(a) * (kid ? 0.71 : 0.66)]);
        }
        b.tube(P, 0.2, 0.2, C[i % 2], { per: 1, seg: 18, vary: 0.02 });
      }
      const y = '#ffd23f';
      b.tube(
        [
          [0, 0.08, 0.8],
          [0, 0.3, 0.92],
          [0, 0.46, 0.94]
        ],
        0.1,
        0.1,
        y,
        { per: 4 }
      );
      b.blob(0.17, y, 0, 0.56, 0.96, [1, 0.95, 1.05], { rough: 0, vary: 0.02 });
      b.blob(0.085, '#ff7a2f', 0, 0.53, 1.14, [1.15, 0.5, 1.2], { rough: 0, vary: 0 });
      for (const s of [-1, 1]) {
        b.blob(0.038, '#fffaf0', s * 0.09, 0.61, 1.08, [1, 1, 0.7], { rough: 0, vary: 0 });
        b.blob(0.021, '#1b1512', s * 0.095, 0.612, 1.108, [1, 1, 0.6], { rough: 0, vary: 0 });
      }
      b.blob(0.05, y, 0, 0.73, 0.92, [0.5, 1, 0.9], { rough: 0 });
      b.cyl(0.03, 0.035, 0.05, '#fff1da', 0.3, 0.19, -0.58, [0, 0, 0], { seg: 12 });
    },
    paint(b) {
      b.mt = 5;
      const P = [];
      for (let i = 0; i <= 28; i++) {
        const a = (i / 28) * TAU;
        P.push([Math.sin(a) * 0.58, Math.cos(a * 2) * 0.012, Math.cos(a) * 0.5]);
      }
      for (const d of [-0.03, 0.03])
        b.tube(
          P.map(p => [p[0], p[1] + d, p[2]]),
          0.04,
          0.04,
          '#6a4024',
          { per: 1 }
        );
      b.mt = 4;
      b.box(0.17, 0.15, 0.04, '#d8a84a', 0, 0, 0.55, [0, 0, 0], { bevel: 0.02 });
      b.box(0.09, 0.07, 0.05, '#6a4024', 0, 0, 0.555, [0, 0, 0], { bevel: 0.01 });
      [
        [0.55, '#ff4f6a'],
        [1.15, '#ffc12e'],
        [-0.55, '#35b8a8'],
        [2.5, '#7a5cf0'],
        [3.14, '#ff8a2e'],
        [-2.5, '#4aa8ff']
      ].forEach(([a, c], i) => {
        const x = Math.sin(a) * 0.66,
          z = Math.cos(a) * 0.58,
          y = -0.12;
        b.mt = 4;
        b.cyl(0.1, 0.095, 0.2, '#b9b3a6', x, y, z, [0, 0, 0], { seg: 22 });
        b.cyl(0.106, 0.106, 0.018, '#8f887d', x, y + 0.1, z, [0, 0, 0], { seg: 22 });
        b.mt = 1;
        b.cyl(0.088, 0.088, 0.02, c, x, y + 0.108, z, [0, 0, 0], { seg: 22, glow: 0.25, vary: 0 });
        b.cyl(0.102, 0.1, 0.1, c, x, y - 0.02, z, [0, 0, 0], { seg: 22, vary: 0.03 });
        for (const q of [-0.5, 0.1, 0.6])
          b.blob(
            0.024,
            c,
            x + Math.sin(a + q) * 0.1,
            y + 0.06 - Math.abs(q) * 0.03,
            z + Math.cos(a + q) * 0.1,
            [1, 2, 1],
            { vary: 0, rough: 0 }
          );
      });
      b.mt = 2;
      b.beam([0.34, -0.02, -0.6], [0.42, 0.34, -0.66], 0.016, '#d6b37a');
      b.mt = 1;
      b.blob(0.035, '#ff4f6a', 0.435, 0.4, -0.67, [1, 1.7, 1], { vary: 0 });
    },
    // ---- the same things made for the camp kid, in his own space
    lantern2(b) {
      low(b, () => {
        padded(b, '#7d6a4c', '#5b3620');
        b.mt = 1;
        for (const s of [-1, 1]) b.box(0.08, 0.84, 0.06, '#8d6c49', s * 0.24, 2.36, -0.415, [0, 0, 0], { bevel: 0.02 });
        for (const y of [2.06, 2.66]) b.box(0.6, 0.08, 0.05, '#a07f58', 0, y, -0.44, [0, 0, 0], { bevel: 0.02 });
        // a little shelf to stand on, held from below
        b.box(0.56, 0.045, 0.54, '#a07f58', 0, 1.955, -0.68, [0, 0, 0], { bevel: 0.015 });
        for (const s of [-1, 1]) b.beam([s * 0.24, 2.16, -0.44], [s * 0.24, 1.97, -0.9], 0.02, '#8d6c49', { seg: 8 });
        sized(b, 0, 2.245, -0.44, 0.8, () => MAKE.light(b));
        // and a strap round its middle
        b.mt = 1;
        const P = [];
        for (let i = 0; i <= 20; i++) {
          const a = -2.25 + (i / 20) * 4.5;
          P.push([Math.sin(a) * 0.222, 2.37, -0.68 - Math.cos(a) * 0.222]);
        }
        P.unshift([-0.24, 2.37, -0.44]);
        P.push([0.24, 2.37, -0.44]);
        band(b, P, p => [p[0], 0, p[2] + 0.68], 0.07, 0.016, '#6a4024');
        b.mt = 4;
        b.box(0.09, 0.09, 0.02, '#d8a84a', 0, 2.37, -0.942, [0, 0, 0], { bevel: 0.006 });
      });
    },
    rocket2(b) {
      low(b, () => {
        padded(b, '#5f5a66', '#4a2c1c');
        sized(b, 0, 2.35, -0.437, 0.71, () => MAKE.rocket(b, true));
      });
    },
    satchel2(b) {
      low(b, () => {
        padded(b, '#5b6f45', '#5b3620');
        sized(b, 0, 2.31, -0.43, 0.78, () => MAKE.satchel(b, true));
        sized(b, 0, 2.85, -0.235, 0.56, () => MAKE.magnet(b), -1.42);
        b.mt = 1;
        // piping round the back of the bag, and a stitched hem on the lid
        const R = [];
        for (let i = 0; i <= 36; i++) {
          const a = (i / 36) * TAU,
            k = v => Math.sign(v) * Math.abs(v) ** 0.35;
          R.push([k(Math.sin(a)) * 0.325, 2.345 + k(Math.cos(a)) * 0.345, -0.722]);
        }
        b.tube(R, 0.013, 0.013, '#3d5233', { per: 1 });
        for (let i = 0; i < 15; i++)
          b.beam([-0.3 + i * 0.041, 2.48, -0.738], [-0.276 + i * 0.041, 2.48, -0.738], 0.006, '#d8c89a', { seg: 5 });
        // what holds the magnet on the lid
        band(
          b,
          [
            [-0.25, 2.725, -0.58],
            [-0.2, 2.775, -0.58],
            [-0.12, 2.822, -0.58],
            [0, 2.83, -0.58],
            [0.12, 2.822, -0.58],
            [0.2, 2.775, -0.58],
            [0.25, 2.725, -0.58]
          ],
          () => [0, 1, 0],
          0.08,
          0.02,
          '#7a4a2c'
        );
      });
    },
    moth2(b) {
      crossed(b, '#6a4024');
    },
    tube2(b) {
      crossed(b, '#6a4024');
    },
    paint2(b) {
      b.mt = 1;
      const at = (a, y, d) => {
          const [x, z] = beltAt(a, d);
          return [x, y, z];
        },
        P = Array.from({ length: 64 }, (_, i) => at((i / 64) * TAU, 2.1, 0.006));
      band(b, P, p => [p[0], 0, p[2] - 0.05], 0.13, 0.03, '#6a4024', { loop: true });
      // a rolled cloth under it, so that it lies snug where his waist is narrow
      b.tube(
        Array.from({ length: 65 }, (_, i) => at((i / 64) * TAU, 2.118 + Math.sin(i * 2.9) * 0.004, -0.038)),
        0.056,
        0.056,
        '#b08a58',
        { per: 1 }
      );
      // stitched along both edges
      for (const d of [-0.047, 0.047])
        b.tube(
          [...P, P[0]].map((_, i) => at((i / 64) * TAU, 2.1 + d, 0.037)),
          0.006,
          0.006,
          '#d8b078',
          { per: 1 }
        );
      b.mt = 4;
      const f = beltAt(0, 0.045)[1];
      b.box(0.18, 0.17, 0.03, '#d8a84a', 0, 2.1, f, [0, 0, 0], { bevel: 0.012 });
      b.box(0.1, 0.09, 0.04, '#6a4024', 0, 2.1, f, [0, 0, 0], { bevel: 0.01 });
      b.beam([-0.06, 2.1, f + 0.025], [0.07, 2.1, f + 0.025], 0.011, '#d8a84a', { seg: 8 });
      [
        [0.37, '#ff4f6a'],
        [0.74, '#ffc12e'],
        [-0.37, '#35b8a8'],
        [-0.74, '#7a5cf0']
      ].forEach(([a, c], i) => {
        const [x, z] = beltAt(a, 0.122),
          y = 2.1 - (i % 2) * 0.014;
        on3(b, x, y, z, a, () =>
          sized(b, 0, 0, 0, 0.88, () => {
            b.mt = 4;
            b.cyl(0.104, 0.097, 0.22, '#b9b3a6', 0, 0, 0, [0, 0, 0], { seg: 26 });
            b.cyl(0.111, 0.111, 0.018, '#8f887d', 0, 0.11, 0, [0, 0, 0], { seg: 26 });
            // the leather loop that holds it to the belt
            b.mt = 1;
            band(
              b,
              Array.from({ length: 17 }, (_, j) => {
                const t = -2.5 + (j / 16) * 5;
                return [Math.sin(t) * 0.1, 0.01, Math.cos(t) * 0.1];
              }),
              p => [p[0], 0, p[2]],
              0.06,
              0.016,
              '#7a4a2c'
            );
            b.mt = 1;
            b.cyl(0.094, 0.094, 0.02, c, 0, 0.114, 0, [0, 0, 0], { seg: 26, glow: 0.25, vary: 0 });
            // what ran over the edge
            for (const [q, l] of [
              [-0.7, 0.05],
              [-0.15, 0.085],
              [0.25, 0.04],
              [0.75, 0.065]
            ])
              b.blob(0.021, c, Math.sin(q) * 0.107, 0.1 - l * 0.5, Math.cos(q) * 0.107, [1, 1 + l * 22, 0.7], {
                vary: 0,
                rough: 0
              });
          })
        );
      });
      // a brush standing in the yellow one
      const [x, z] = beltAt(0.74, 0.122);
      b.mt = 1;
      b.beam([x, 2.16, z], [x + 0.03, 2.38, z + 0.05], 0.014, '#d6b37a', { seg: 10 });
      b.mt = 4;
      b.beam([x + 0.03, 2.38, z + 0.05], [x + 0.036, 2.43, z + 0.062], 0.021, '#b9b3a6', { seg: 12 });
      b.mt = 1;
      b.blob(0.03, '#ffc12e', x + 0.041, 2.475, z + 0.073, [0.9, 1.9, 0.9], { vary: 0 });
    },
    scarf2(b) {
      b.mt = 5;
      const C = ['#c8402f', '#f0b83a'],
        P = [];
      for (let i = 0; i <= 30; i++) {
        const a = (i / 30) * TAU;
        P.push([Math.sin(a) * 0.295, 2.765 - 0.1 * Math.cos(a) + Math.sin(a * 3) * 0.012, Math.cos(a) * 0.27 + 0.01]);
      }
      for (let i = 0; i < 30; i++) b.tube([P[i], P[i + 1]], 0.095, 0.095, C[Math.floor(i / 3) % 2], { per: 1 });
      for (let i = 0; i < 30; i++)
        b.tube(
          [P[i], P[i + 1]].map(([x, y, z]) => [x * 0.92, y + 0.11, z * 0.92]),
          0.08,
          0.08,
          C[Math.floor(i / 3 + 1) % 2],
          { per: 1 }
        );
      // the two ends come out under the knot and lie on his chest
      b.blob(0.105, C[0], 0.07, 2.64, 0.335, [1.05, 0.95, 0.75], { vary: 0.05 });
      for (const [x0, lean, n] of [
        [0.1, -0.06, 4],
        [-0.03, -0.12, 3]
      ]) {
        const at = y => [x0 + lean * (2.62 - y), y, Math.max(chestAt(y), chestAt(y - 0.05)) + (x0 > 0 ? 0.045 : 0.02)];
        for (let i = 0; i < n; i++)
          band(
            b,
            [0, 1, 2, 3].map(j => at(2.62 - (i + j / 3) * 0.1)),
            () => [0, 0.1, 1],
            0.18 + 0.012 * Math.sin(i * 2.1),
            0.045,
            C[(i + (x0 > 0 ? 0 : 1)) % 2]
          );
        for (let j = 0; j < 7; j++) {
          const p = at(2.62 - n * 0.1 + 0.01),
            x = p[0] - 0.075 + j * 0.025;
          b.beam(
            [x, p[1], p[2] + 0.025],
            [x + 0.004, p[1] - 0.08, p[2] + 0.03],
            0.009,
            C[(n + 1 + (x0 > 0 ? 0 : 1)) % 2],
            {
              seg: 5
            }
          );
        }
      }
    },
    chain2(b) {
      const C = ['#d8a62e', '#c23a2c', '#2f8f86', '#e8d9b4', '#7a5cc4', '#e07b2a'],
        P = CORD(),
        mid = V(0, 2.45, -0.03),
        face1 = V(0, 0, 1),
        // flat on him, looking away from him
        lay = (i, fn) => {
          const p = V(...P[(i + 64) % 64]),
            o = b.m;
          b.m = new THREE.Matrix4().compose(
            p,
            new THREE.Quaternion().setFromUnitVectors(face1, p.clone().sub(mid).normalize()),
            V(1, 1, 1)
          );
          fn();
          b.m = o;
        };
      b.mt = 4;
      for (let i = 0; i < 64; i++) lay(i, () => ring(b, 0.024, 0.008, '#c9a24a', [0, 0, 0], [i % 2 ? 1.2 : 0, 0, 0.6]));
      [-19, -15, -11, -7, 7, 11, 15, 19].forEach((i, n) =>
        lay(i, () => {
          b.cyl(0.062, 0.07, 0.026, C[(n * 5) % 6], 0, 0, 0.012, [Math.PI / 2, 0, 0], { seg: 20 });
          b.cyl(0.041, 0.041, 0.034, C[(n * 5 + 2) % 6], 0, 0, 0.012, [Math.PI / 2, 0, 0], { seg: 18 });
        })
      );
      on3(b, 0, 2.3, chestAt(2.3) + 0.03, 0, () => {
        b.cyl(0.125, 0.14, 0.04, '#d8a62e', 0, 0, 0, [Math.PI / 2, 0, 0], { seg: 30 });
        b.cyl(0.092, 0.092, 0.047, '#7a2f6a', 0, 0, 0, [Math.PI / 2, 0, 0], { seg: 26 });
        sized(b, 0, 0, 0, 0.82, () => plate(b, face(heart(0, 0, 0.72)), 0.012, '#ff7cb4', 0.028, 0, { glow: 0.4 }));
      });
    },
    whistle2(b) {
      b.mt = 1;
      const P = CORD();
      b.tube([...P, P[0]], 0.021, 0.021, '#c8402f', { per: 1 });
      b.blob(0.034, '#c8402f', 0, 2.385, 0.395, [1, 1.1, 0.8], { vary: 0.03 });
      b.tube(
        [
          [0, 2.38, 0.4],
          [0.004, 2.33, 0.425],
          [0.008, 2.285, 0.455]
        ],
        0.018,
        0.016,
        '#c8402f'
      );
      sized(b, 0, 2.58, 0.085, 0.86, () => MAKE.pea(b));
    },
    welly(b) {
      b.mt = 7;
      lathe(
        b,
        [
          [0.245, 0.62],
          [0.25, 0.58],
          [0.235, 0.55],
          [0.215, 0.3],
          [0.21, 0.16],
          [0.2, 0.05],
          [0, 0.03]
        ],
        '#e8b52c',
        { vary: 0.03 },
        [0, 0, -0.04]
      );
      b.blob(0.22, '#e8b52c', 0, 0.13, 0.2, [0.95, 0.68, 1.35], { vary: 0.02, rough: 0 });
      ring(b, 0.24, 0.03, '#c8402f', [0, 0.58, -0.04]);
      b.mt = 8;
      b.box(0.4, 0.07, 0.72, '#3a3230', 0, 0.035, 0.09, [0, 0, 0], { bevel: 0.03 });
      for (let i = 0; i < 6; i++)
        b.box(0.43, 0.035, 0.05, '#4a403c', 0, 0.02, -0.18 + i * 0.11, [0, 0, 0], { bevel: 0.01 });
      b.mt = 4;
      b.cyl(0.03, 0.03, 0.02, '#f4ead2', 0.2, 0.5, 0.05, [0, 0, 1.57], { seg: 12 });
    },
    skates(b, s) {
      const c = s > 0 ? '#e0517a' : '#3f9ab4';
      b.mt = 7;
      lathe(
        b,
        [
          [0.235, 0.56],
          [0.24, 0.53],
          [0.22, 0.5],
          [0.21, 0.32],
          [0.215, 0.2],
          [0.2, 0.12],
          [0, 0.11]
        ],
        c,
        { vary: 0.03 },
        [0, 0, -0.04]
      );
      b.blob(0.215, c, 0, 0.22, 0.19, [0.95, 0.62, 1.35], { vary: 0.02, rough: 0 });
      b.blob(0.14, '#f4ead2', 0, 0.2, 0.4, [1.15, 0.6, 0.7], { vary: 0, rough: 0 });
      for (let i = 0; i < 4; i++) {
        b.beam([-0.09, 0.3 + i * 0.06, 0.24 - i * 0.055], [0.09, 0.33 + i * 0.06, 0.24 - i * 0.055], 0.014, '#fff6e6', {
          seg: 6
        });
        b.beam([0.09, 0.3 + i * 0.06, 0.24 - i * 0.055], [-0.09, 0.33 + i * 0.06, 0.24 - i * 0.055], 0.014, '#fff6e6', {
          seg: 6
        });
      }
      b.mt = 4;
      b.box(0.34, 0.035, 0.72, '#b9b2a4', 0, 0.115, 0.09, [0, 0, 0], { bevel: 0.012 });
      for (const z of [-0.16, 0.34]) {
        b.cyl(0.022, 0.022, 0.5, '#8f887d', 0, 0.07, z, [0, 0, Math.PI / 2], { seg: 10 });
        for (const e of [-1, 1]) {
          b.mt = 7;
          b.cyl(0.085, 0.085, 0.1, e * s > 0 ? '#f0b83a' : '#f4ead2', e * 0.2, 0.07, z, [0, 0, Math.PI / 2], {
            seg: 22
          });
          b.mt = 4;
          b.cyl(0.03, 0.03, 0.11, '#57524c', e * 0.2, 0.07, z, [0, 0, Math.PI / 2], { seg: 12 });
        }
      }
      b.mt = 8;
      b.blob(0.06, '#c8402f', 0, 0.09, 0.5, [1, 1, 0.9], { vary: 0 });
    }
  });
  // a hat with a rim sits on top of a mask, tipped back, never across it: how high each mask reaches in the middle
  const BRIM = /^(hook|crown|clock|bulb|shroom|feather|propeller|pan|cube)$/,
    topOf = m => {
      if (m.userData.top === undefined) {
        const a = m.userData.pos || m.geometry.attributes.position;
        let t = 0.5;
        if (a.array && a.array.length)
          for (let i = 0; i < a.count; i++)
            if (Math.abs(a.getX(i)) < 0.34 && a.getZ(i) > -0.2) t = Math.max(t, a.getY(i));
        m.userData.top = t;
      }
      return m.userData.top;
    };
  const worn = {},
    mat = W.lit,
    mk = (id, fn) => {
      const b = new Build(8200 + Object.keys(worn).length);
      b.mt = 1;
      fn(b);
      const m = new THREE.Mesh(b.finish().geo, W.held);
      m.frustumCulled = false;
      m.matrixAutoUpdate = false;
      m.visible = false;
      m.castShadow = true;
      m.userData.always = true;
      topOf(m);
      scene.add(m);
      return (worn[id] = m);
    };
  for (const id of ['stop', 'yield', 'way', 'kat', 'buruka', 'flip', 'snout', 'goggles', 'foxy'])
    mk(id, b => {
      MAKE[id](b);
      strap(b);
    });
  for (const id of [
    'hook',
    'crown',
    'clock',
    'bulb',
    'shroom',
    'phones',
    'sprout',
    'feather',
    'propeller',
    'pan',
    'cube',
    'scarf',
    'chain',
    'whistle',
    'lantern',
    'rocket',
    'satchel',
    'tube',
    'paint'
  ])
    mk(id, b => MAKE[id](b));
  // how much of each height of him goes with the hips, the belly, the chest, the neck and the head: in front, and behind
  const SHARE = [
      [
        [1.96, 1, 0, 0, 0, 0],
        [2.07, 0.3, 0.67, 0.03, 0, 0],
        [2.2, 0.11, 0.76, 0.13, 0, 0],
        [2.32, 0.05, 0.69, 0.26, 0, 0],
        [2.44, 0, 0.46, 0.51, 0.03, 0],
        [2.56, 0, 0.15, 0.76, 0.09, 0],
        [2.68, 0, 0.02, 0.58, 0.37, 0.03],
        [2.8, 0, 0, 0.17, 0.7, 0.13],
        [2.95, 0, 0, 0.03, 0.57, 0.4]
      ],
      [
        [1.96, 0.94, 0.06, 0, 0, 0],
        [2.07, 0.34, 0.55, 0.11, 0, 0],
        [2.2, 0.04, 0.6, 0.36, 0, 0],
        [2.32, 0, 0.26, 0.74, 0, 0],
        [2.44, 0, 0.09, 0.91, 0, 0],
        [2.56, 0, 0, 0.93, 0.07, 0],
        [2.68, 0, 0, 0.77, 0.2, 0.03],
        [2.8, 0, 0, 0.26, 0.62, 0.12],
        [2.95, 0, 0, 0.06, 0.56, 0.38]
      ]
    ],
    shareAt = (y, z) => {
      const o = [0, 0, 0, 0, 0],
        f = Math.max(0, Math.min(1, (z + 0.1) / 0.2));
      SHARE.forEach((T, n) => {
        let i = 0;
        while (i < T.length - 2 && y > T[i + 1][0]) i++;
        const u = Math.max(0, Math.min(1, (y - T[i][0]) / (T[i + 1][0] - T[i][0])));
        for (let j = 0; j < 5; j++) o[j] += (n ? 1 - f : f) * (T[i][j + 1] * (1 - u) + T[i + 1][j + 1] * u);
      });
      return o;
    },
    mixed = new THREE.Matrix4(),
    // something stiff goes with him as the spot does that it is fastened to
    stiff = (k, w, y, z) => {
      const S = shareAt(y, z),
        M = mixed.elements.fill(0);
      S.forEach((v, j) => {
        if (v) k.R.bones[j].elements.forEach((c, i) => (M[i] += c * v));
      });
      w.matrix.multiplyMatrices(k.m.matrixWorld, mixed);
    },
    // something soft bends with him. from, to: between which heights a corner goes its own way; below and above it goes as one
    soft = (k, w, from, to = 9) => {
      const g = w.geometry;
      let d = w.userData.soft;
      if (!d.at) {
        // every corner once: the triangles share them
        const n = d.p.length / 3,
          seen = new Map();
        d.at = new Uint32Array(n);
        d.c = [];
        d.s = [];
        for (let i = 0; i < n; i++) {
          const q = i * 3,
            p = [d.p[q], d.p[q + 1], d.p[q + 2], d.n[q], d.n[q + 1], d.n[q + 2]],
            key = p.map(v => Math.round(v * 2000)).join();
          let j = seen.get(key);
          if (j === undefined) {
            seen.set(key, (j = seen.size));
            d.c.push(...p);
            d.s.push(...shareAt(Math.min(to, Math.max(from, p[1])), p[2]));
          }
          d.at[i] = j;
        }
        d.o = new Float32Array(d.c.length);
        g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(d.p), 3));
        g.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(d.n), 3));
        g.attributes.position.usage = g.attributes.normal.usage = THREE.DynamicDrawUsage;
      }
      const B = k.R.bones,
        { c, s, o, at } = d,
        M = mixed.elements;
      for (let i = 0, N = o.length / 6; i < N; i++) {
        M.fill(0);
        for (let j = 0; j < 5; j++) {
          const v = s[i * 5 + j];
          if (v) for (let h = 0, E = B[j].elements; h < 15; h++) M[h] += E[h] * v;
        }
        const q = i * 6,
          x = c[q],
          y = c[q + 1],
          z = c[q + 2],
          a = c[q + 3],
          b = c[q + 4],
          e2 = c[q + 5];
        for (let h = 0; h < 3; h++) {
          o[q + h] = M[h] * x + M[h + 4] * y + M[h + 8] * z + M[h + 12];
          o[q + h + 3] = M[h] * a + M[h + 4] * b + M[h + 8] * e2;
        }
      }
      const P = g.attributes.position.array,
        R = g.attributes.normal.array;
      for (let i = 0; i < at.length; i++)
        for (let h = 0, q = at[i] * 6; h < 3; h++) {
          P[i * 3 + h] = o[q + h];
          R[i * 3 + h] = o[q + h + 3];
        }
      g.attributes.position.needsUpdate = g.attributes.normal.needsUpdate = true;
      w.matrix.copy(k.m.matrixWorld);
    };
  // and for the camp kid: some in his own space (2), some only in another size
  for (const id of ['scarf', 'chain', 'whistle', 'lantern', 'rocket', 'satchel', 'moth', 'tube', 'paint'])
    mk(id + '2', MAKE[id + '2']);
  for (const id of ['scarf', 'chain', 'whistle', 'moth', 'tube', 'paint']) {
    const a = worn[id + '2'].geometry.attributes;
    worn[id + '2'].userData.soft = { p: a.position.array.slice(), n: a.normal.array.slice() };
  }
  for (const id of ['tube', 'phones', 'sprout']) mk(id + '1', b => MAKE[id](b, true));
  for (const id of ['welly', 'skates']) for (const s of [1, -1]) mk(id + (s > 0 ? 'L' : 'R'), b => MAKE[id](b, s));
  mk('vane', b => {
    b.mt = 7;
    for (const s of [-1, 1]) {
      const g = nx(
        new THREE.ExtrudeGeometry(
          face(
            [
              [0, -0.05],
              [0.2, -0.1],
              [0.5, -0.09],
              [0.56, 0],
              [0.5, 0.09],
              [0.2, 0.1],
              [0, 0.05]
            ].map(([x, y]) => [x * s, y * s])
          ),
          { depth: 0.018, bevelEnabled: true, bevelSize: 0.008, bevelThickness: 0.006, bevelSegments: 2 }
        ).rotateX(Math.PI / 2 - s * 0.22)
      );
      g.deleteAttribute('uv');
      b.add(g, s > 0 ? '#d8402f' : '#f0b83a', [0, 0, 0], [0, 0, 0], [1, 1, 1], 0, 0, 0.03);
    }
    b.mt = 4;
    b.blob(0.05, '#e6dccb', 0, 0.0, 0, [1, 0.8, 1], { vary: 0 });
  });
  // moth wings: one sheet each, painted ring by ring, a little thickness so both sides show
  const wing = s => {
    const b = new Build(8220),
      N = small ? 18 : 30,
      M = small ? 12 : 20,
      at = (u, v, hind) => {
        const L = hind ? 1.3 : 2.05,
          w =
            (hind ? 0.62 : 0.6) * Math.pow(Math.sin(Math.PI * Math.min(0.999, 0.06 + 0.94 * Math.pow(u, 1.45))), 0.72),
          A = hind ? -0.75 : 0.28,
          x = u * L,
          y = (v - 0.5) * 2 * w + Math.sin(v * Math.PI * 5) * 0.025 * u;
        return [
          s * (x * Math.cos(A) - y * Math.sin(A)),
          x * Math.sin(A) + y * Math.cos(A),
          (hind ? -0.035 : 0) - 0.22 * Math.sin(u * 2.2) * 0.5
        ];
      };
    const P = [],
      K = [];
    const col = new THREE.Color(),
      paint = (u, v, hind) => {
        const d = Math.hypot((u - 0.62) * 1.9, (v - 0.52) * 1.25),
          edge = Math.max(u, Math.abs(v - 0.5) * 1.75);
        let c = hind ? '#cf9a5c' : '#b57f48';
        if (edge > 0.9) c = '#4b2c1f';
        else if (edge > 0.83) c = '#f0dcae';
        else if (d < 0.07) c = '#120d12';
        else if (d < 0.13) c = '#58b0a6';
        else if (d < 0.185) c = '#f4e3b8';
        else if (d < 0.225) c = '#4b2c1f';
        else if (Math.abs(u - 0.3 - Math.sin(v * 9) * 0.02) < 0.035) c = '#6b3f28';
        else if (u < 0.18) c = '#ecd3a0';
        return col
          .set(c)
          .multiplyScalar(0.9 + 0.12 * Math.sin(v * 46))
          .clone();
      };
    for (const hind of [1, 0])
      for (const back of [0, 1])
        for (let i = 0; i < N; i++)
          for (let j = 0; j < M; j++) {
            const c = [
                [i, j],
                [i + 1, j],
                [i + 1, j + 1],
                [i, j + 1]
              ].map(([a, d]) => {
                const p = at(a / N, d / M, hind);
                p[2] -= back * 0.014;
                return [p, paint(a / N, d / M, hind)];
              }),
              F = s > 0 !== !!back ? [0, 1, 2, 0, 2, 3] : [0, 2, 1, 0, 3, 2];
            for (const k of F) {
              P.push(...c[k][0]);
              K.push(c[k][1]);
            }
          }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
    g.computeVertexNormals();
    b.mt = 1;
    b.add(g, '#ffffff', [0, 0, 0], [0, 0, 0], [1, 1, 1], 0, 0, 0);
    const o = b.finish().geo,
      a = o.attributes.color;
    K.forEach((c, i) => a.setXYZ(i, c.r, c.g, c.b));
    const m = new THREE.Mesh(o, W.held);
    m.frustumCulled = false;
    m.matrixAutoUpdate = false;
    m.visible = false;
    m.castShadow = true;
    m.userData.always = true;
    scene.add(m);
    return m;
  };
  const wings = [wing(-1), wing(1)];
  let open = 0,
    flap = 0;
  // ---- the stall: a counter of crates, a striped cloth, and masks drying on a string
  const gy = W.heightAt(STALL.x, STALL.z),
    root = new THREE.Group();
  root.position.set(STALL.x, gy - 0.03, STALL.z);
  root.rotation.y = STALL.a;
  scene.add(root);
  {
    const b = new Build(8230);
    b.mt = 2;
    for (const [x, z, h] of [
      [-1.7, -0.9, 2.5],
      [1.7, -0.9, 2.5],
      [-1.7, 0.9, 2.95],
      [1.7, 0.9, 2.95]
    ])
      b.cyl(0.06, 0.075, h + 0.3, '#7a5534', x, h / 2 - 0.15, z, [0, 0, 0], { seg: 12 });
    for (const [z, h] of [
      [-0.9, 2.5],
      [0.9, 2.95]
    ])
      b.beam([-1.95, h, z], [1.95, h, z], 0.05, '#7a5534', { seg: 10 });
    for (const x of [-1.7, 1.7]) b.beam([x, 2.48, -0.95], [x, 2.93, 0.95], 0.045, '#6d4a2c', { seg: 10 });
    for (let i = 0; i < 6; i++)
      b.box(0.62, 0.055, 0.8, ['#a87849', '#9a6a3d', '#b28452'][i % 3], -1.57 + i * 0.628, 1.0, 0.5, [
        0,
        ((i % 2) - 0.5) * 0.02,
        0
      ]);
    for (let k = 0; k < 4; k++)
      b.box(3.5, 0.2, 0.045, ['#8a5f38', '#9a6c41'][k % 2], 0, 0.13 + k * 0.235, 0.86, [0, 0, ((k % 2) - 0.5) * 0.012]);
    for (const x of [-1.6, 0, 1.6]) b.box(0.09, 0.98, 0.09, '#6d4a2c', x, 0.49, 0.45);
    b.solid(3.6, 1.05, 0.95, 0, -1, 0.5);
    b.solid(0.2, 2.6, 0.2, -1.7, -1, -0.9);
    b.solid(0.2, 2.6, 0.2, 1.7, -1, -0.9);
    // the cloth, sagging between its poles, scalloped in front
    b.mt = 5;
    const S = 14,
      D = 8,
      C = ['#c23a2c', '#efe3c8'];
    const top = (x, t) => {
      const h = 2.56 + t * 0.48 - Math.sin(t * Math.PI) * 0.13 - Math.sin((x / 3.9 + 0.5) * Math.PI) * 0.05;
      return [x, h, -1.05 + t * 2.3];
    };
    for (let i = 0; i < S; i++) {
      const x0 = -1.95 + (i / S) * 3.9,
        x1 = x0 + 3.9 / S,
        P = [];
      for (let k = 0; k < D; k++) {
        const a = top(x0, k / D),
          c = top(x1, k / D),
          d = top(x1, (k + 1) / D),
          f = top(x0, (k + 1) / D);
        P.push(...a, ...f, ...d, ...a, ...d, ...c);
      }
      const E = 6,
        f = top(x0, 1),
        g = top(x1, 1);
      for (let k = 0; k < E; k++) {
        const u = k / E,
          v = (k + 1) / E,
          w = t => [f[0] + (g[0] - f[0]) * t, f[1] + (g[1] - f[1]) * t, f[2]],
          dr = t => {
            const p = w(t);
            return [p[0], p[1] - 0.12 - 0.13 * Math.sin(t * Math.PI), p[2] + 0.03];
          };
        P.push(...w(u), ...dr(u), ...dr(v), ...w(u), ...dr(v), ...w(v));
      }
      for (const back of [0, 1]) {
        const q = P.slice();
        if (back)
          for (let t = 0; t < q.length; t += 9) {
            for (let j = 0; j < 3; j++) {
              const h = q[t + 3 + j];
              q[t + 3 + j] = q[t + 6 + j];
              q[t + 6 + j] = h;
            }
            for (let j = 1; j < 9; j += 3) q[t + j] -= 0.012;
          }
        const g2 = new THREE.BufferGeometry();
        g2.setAttribute('position', new THREE.Float32BufferAttribute(q, 3));
        g2.computeVertexNormals();
        b.add(g2, C[i % 2], [0, 0, 0], [0, 0, 0], [1, 1, 1], 0, 0, 0.05);
      }
    }
    // on the counter: paint pots, a brush, a jar for caps
    b.mt = 1;
    for (const [x, c] of [
      [-1.35, '#c23a2c'],
      [-1.12, '#e8ad22'],
      [-0.92, '#2f8f86']
    ]) {
      b.cyl(0.085, 0.08, 0.16, '#a8a399', x, 1.11, 0.62, [0, 0, 0], { seg: 20 });
      b.cyl(0.074, 0.074, 0.01, c, x, 1.192, 0.62, [0, 0, 0], { seg: 20 });
    }
    b.beam([-1.12, 1.17, 0.62], [-0.99, 1.44, 0.55], 0.012, '#d6b37a');
    lathe(
      b,
      [
        [0, 0],
        [0.15, 0.01],
        [0.17, 0.1],
        [0.17, 0.25],
        [0.12, 0.32],
        [0.13, 0.36]
      ],
      '#9fc4bd',
      { vary: 0.02 },
      [1.3, 1.03, 0.6]
    );
    for (let i = 0; i < 9; i++)
      b.cyl(
        0.045,
        0.052,
        0.024,
        ['#d8a62e', '#c23a2c', '#2f8f86'][i % 3],
        1.3 + Math.cos(i * 2.4) * 0.1,
        1.37 + (i % 3) * 0.022,
        0.6 + Math.sin(i * 2.4) * 0.07,
        [i, 0, i * 0.7],
        { seg: 16 }
      );
    // the board: SPRITE in brush strokes
    b.mt = 2;
    b.box(1.9, 0.44, 0.05, '#4f3a5e', 0, 3.27, 1.0, [-0.08, 0, 0.015]);
    for (const x of [-0.8, 0.8]) b.beam([x, 2.95, 0.95], [x, 3.1, 0.98], 0.03, '#6d4a2c');
    b.mt = 1;
    const GL = {
      S: [
        [
          [1, 0.9],
          [0.5, 1],
          [0.05, 0.78],
          [0.5, 0.52],
          [0.95, 0.28],
          [0.5, 0],
          [0, 0.12]
        ]
      ],
      P: [
        [
          [0.1, 0],
          [0.1, 1]
        ],
        [
          [0.1, 0.97],
          [0.7, 1],
          [0.95, 0.74],
          [0.7, 0.48],
          [0.1, 0.46]
        ]
      ],
      R: [
        [
          [0.1, 0],
          [0.1, 1]
        ],
        [
          [0.1, 0.97],
          [0.7, 1],
          [0.95, 0.74],
          [0.7, 0.5],
          [0.1, 0.47]
        ],
        [
          [0.45, 0.47],
          [0.95, 0]
        ]
      ],
      I: [
        [
          [0.5, 0],
          [0.5, 1]
        ]
      ],
      T: [
        [
          [0.5, 0],
          [0.5, 1]
        ],
        [
          [0, 0.97],
          [1, 1]
        ]
      ],
      E: [
        [
          [0.95, 1],
          [0.1, 0.97],
          [0.1, 0],
          [0.95, 0.03]
        ],
        [
          [0.1, 0.5],
          [0.8, 0.52]
        ]
      ]
    };
    [...'SPRITE'].forEach((ch, i) => {
      const c = ['#ffd24a', '#ff8fb8', '#7fe0d2', '#ffb04a', '#c9a4ff', '#ffe9c0'][i];
      for (const st of GL[ch]) {
        const P = new THREE.CatmullRomCurve3(
          st.map(p => V(-0.8 + i * 0.275 + p[0] * 0.19, 3.13 + p[1] * 0.27, 1.04)),
          false,
          'centripetal'
        )
          .getPoints(st.length > 2 ? 18 : 3)
          .map(p => [p.x, p.y, p.z]);
        b.tube(P, 0.019, 0.016, c, { per: 1, vary: 0 });
      }
    });
    b.beam([-1.68, 2.42, 0.98], [0, 2.3, 1.02], 0.009, '#3a2c20');
    b.beam([0, 2.3, 1.02], [1.68, 2.42, 0.98], 0.009, '#3a2c20');
    const f = b.finish(),
      m = new THREE.Mesh(f.geo, mat);
    m.castShadow = true;
    root.add(m);
    const c = Math.cos(STALL.a),
      s = Math.sin(STALL.a);
    W.addCol(
      f.col.map(o => {
        const w = o.w,
          d = o.d;
        return {
          t: 1,
          x: STALL.x + o.x * c + o.z * s,
          z: STALL.z - o.x * s + o.z * c,
          w: Math.abs(w * c) + Math.abs(d * s) * 0.9,
          d: Math.abs(w * s) + Math.abs(d * c) * 0.9,
          y0: gy + o.y0,
          y1: gy + o.y1
        };
      })
    );
  }
  const hung = ['stop', 'way', 'kat', 'yield'].map((id, i) => {
    const g = new THREE.Group(),
      m = new THREE.Mesh(new THREE.BufferGeometry(), mat),
      b = new Build(8240 + i);
    b.mt = 1;
    MAKE[id](b);
    b.beam([0, 0.5, 0], [0, 0.95, 0], 0.006, '#3a2c20');
    m.geometry = b.finish().geo;
    m.position.y = -0.78;
    m.scale.setScalar(0.78);
    g.add(m);
    g.position.set(-1.2 + i * 0.8, 2.33 + Math.abs(-1.2 + i * 0.8) * 0.07, 1.0);
    root.add(g);
    return { g, v: 0, a: 0, o: i * 1.7 };
  });
  for (const [i, id] of ['shroom', 'crown', 'bulb'].entries()) {
    const m = new THREE.Mesh(worn[id].geometry, mat);
    m.scale.setScalar(0.42);
    m.position.set(-0.42 + i * 0.62, 1.07, 0.58);
    m.rotation.y = i - 0.6;
    root.add(m);
  }
  // the same shape as his own, as soon as the files are here
  masks.start({ scene }).then(() =>
    hung.forEach(({ g }, i) => {
      const m = masks.one(['stop', 'way', 'kat', 'yield'][i]);
      if (!m) return;
      m.position.y = -0.24; // the string runs through behind the brow
      m.scale.setScalar(0.36);
      g.add(m);
      g.children[0].visible = false;
    })
  );
  // nothing chosen yet means his own mask; an empty name means none at all
  const on = s => (G().wear || {})[s] ?? (s === 'mask' ? 'sampo' : undefined),
    is = id => kids.on && Object.values(G().wear || {}).includes(id),
    // the clothes of the camp kid of before are of no use to anybody without them
    fits = id => !YOURS.includes(id) || id === 'sampo' || !!kids.kid?.dress,
    has = id =>
      (YOURS.includes(id) && fits(id)) ||
      (G().own || []).includes(id) ||
      (id === 'moth' && (G().gear || []).includes('cloak'));
  let pulse = 0,
    wide = 0,
    hum = 0,
    mark = null,
    spin = 3,
    turn = 0,
    turnT = 0;
  const m6 = new THREE.Matrix4(),
    wq = new THREE.Quaternion(),
    t2 = V(),
    WAIST = { kid: [0.76, 0.0], cat: [1.12, 0.04], fox: [1, 0.02], gas: [1, 0.02] },
    BACK = { kid: -0.02, cat: -0.44, fox: 0.0, gas: -0.3 };
  // shoes go over the shoes: how each foot lies in its own rest pose, where the sole is when it stands, and how big that foot is
  const FOOT = {
    kid: [
      [
        [0, 0, 0, 0, 0, 0],
        [0.45, -0.01, -0.03]
      ],
      [
        [0, 0, 0, 0, 0, 0],
        [-0.45, -0.01, -0.03]
      ],
      [1.62, 1.25, 1.66]
    ],
    cat: [
      [
        [0.164, 0.007, -0.059, 0.003, -0.017, -0.01],
        [0.265, -0.03, 0.05]
      ],
      [
        [-0.162, -0.006, 0.048, 0.003, 0.017, 0.01],
        [-0.265, -0.02, -0.05]
      ],
      [1.86, 1.6, 2.32]
    ],
    fox: [
      [
        [-0.027, 0.211, -0.592, 0.407, -0.091, -0.125],
        [0.3, 0.13, 0]
      ],
      [
        [0.02, 0.004, 0.035, -0.001, 0.064, 0.045],
        [-0.3, 0.17, -0.055]
      ],
      [0.98, 0.85, 0.8]
    ],
    gas: [
      [
        [-0.014, 0.02, -0.074, -0.002, -0.068, -0.057],
        [0.295, -0.02, 0.04]
      ],
      [
        [0.022, 0.007, 0.038, -0.002, 0.068, 0.057],
        [-0.3, -0.01, -0.07]
      ],
      [1, 0.9, 0.84]
    ]
  };
  const spot = V(STALL.x + Math.sin(STALL.a) * 1.7, gy + 1.2, STALL.z + Math.cos(STALL.a) * 1.7);
  return {
    spot,
    worn,
    wings,
    is,
    fits,
    has,
    get open() {
      return open;
    },
    slotOf: id => WEAR.find(w => w[0] === id)[1],
    // something new goes on at once
    model(id) {
      const w = worn[id] || worn[id + 'L'];
      if (!w) return null;
      // asked again until the file is here
      if (boots.has(id) && !boots.ready() && !boots.none()) return null;
      const m = masks.one(id, true) || (boots.has(id) && boots.one(id)) || new THREE.Mesh(w.geometry, mat);
      m.userData.s = masks.has(id) ? 0.42 : 0.62;
      m.userData.always = true;
      return m;
    },
    wears(id) {
      return on(this.slotOf(id)) === id;
    },
    put(id) {
      const g = G();
      if (!(g.own ||= []).includes(id)) g.own.push(id);
      (g.wear ||= {})[this.slotOf(id)] = id;
    },
    toggle(id) {
      const g = G(),
        s = this.slotOf(id);
      g.wear ||= {};
      if (s === 'mask') g.wear[s] = on(s) === id ? '' : id;
      else if (g.wear[s] === id) delete g.wear[s];
      else g.wear[s] = id;
    },
    tick(dt, T, go) {
      hung.forEach((h, i) => {
        const near = Math.exp(-tmp.set(spot.x, me.p.y, spot.z).distanceToSquared(me.p) * 0.25);
        h.v += (-h.a * 16 - h.v * 1.3 + Math.sin(T * 1.1 + h.o) * 0.35 + (me.v.x + me.v.z) * near * 0.5) * dt;
        h.a += h.v * dt;
        h.g.rotation.x = h.a * 0.7;
        h.g.rotation.z = Math.sin(T * 0.8 + h.o) * 0.05;
        h.g.rotation.y = Math.sin(T * 0.5 + h.o) * 0.25;
      });
      if ((is('shroom') || is('phones')) && go) {
        hum -= dt;
        if (hum <= 0) {
          const m = X.hidden()
              .filter(o => o.moss)
              .sort((a, b) => a.p.distanceToSquared(me.p) - b.p.distanceToSquared(me.p))[0],
            d = m ? m.p.distanceTo(me.p) : 99;
          hum = d < 26 ? 0.5 + d * 0.09 : 1;
          if (d < 26) {
            snd.note(2, 0.035 + 0.05 * (1 - d / 26), 0.5);
            snd.note(6, 0.03 + 0.04 * (1 - d / 26), 0.5, 0.09);
          }
        }
      }
      if ((is('way') || is('phones')) && go) {
        pulse += dt;
        if (pulse > 4) {
          pulse = 0;
          mark = X.hidden().sort((a, b) => a.p.distanceToSquared(me.p) - b.p.distanceToSquared(me.p))[0] || null;
          if (mark) snd.note(7, 0.03, 0.6);
        }
      }
    },
    // after the kid has moved
    show(dt) {
      const k = kids.kid,
        shown = kids.on && k.m.visible;
      for (const id in worn) worn[id].visible = false;
      for (const w of wings) w.visible = false;
      masks.hide();
      boots.hide();
      masks.tick(me.p);
      if (!shown) return;
      k.m.updateMatrixWorld();
      const fit = k.fit || k.id,
        F = FIT[fit],
        B = k.R.bones;
      m4.multiplyMatrices(k.m.matrixWorld, B[4]);
      const hat = on('hat');
      let mask = on('mask'),
        mine = false,
        bare = false;
      const own = fit === 'kid',
        // the one made for him, if there is one
        ofHis = id => (own && (worn[id + '2'] || worn[id + '1'])) || worn[id],
        inHis = (id, y, z, from = 0, to = 9) => {
          const w = own && worn[id + '2'];
          if (!w) return false;
          if (w.userData.soft) soft(k, w, from, to);
          else stiff(k, w, y, z);
          return (w.visible = true);
        };
      if (masks.on) {
        // on his own head it sits where his own sits
        const shown = masks.wearMask(
          k,
          mask || null,
          m4,
          fit === 'kid' ? null : m5.makeScale(F.face[2], F.face[2], F.face[2]).setPosition(0, F.face[0], F.face[1])
        );
        mine = shown === 'sampo';
        bare = !shown;
        mask = null;
      } else {
        bare = !mask;
        mine = !bare && !worn[mask];
      }
      k.bare(!mine);
      // (nobody swims with a pack on)
      const ring = own && on('waist') === 'tube';
      // (with a mask on he keeps his own hair under what is open on top)
      const airy = !bare && /^(phones|crown)$/.test(hat);
      k.parts?.(!mine, hat && worn[hat] && !airy, on('back') || ring, bare);
      // some hats sit on the hair, some hide it
      k.dress?.(on('body'));
      k.cap?.(
        hat === 'cap' ? 'cap' : hat && worn[hat] && !/^(crown|sprout|clock|bulb|phones)$/.test(hat) ? 'under' : 'hair'
      );
      const both = mask && worn[mask] && hat && worn[hat] && BRIM.test(hat) ? 1 : 0,
        ms = F.face[2] * (1 - 0.07 * both),
        my = F.face[0] - 0.04 * both;
      if (mask && worn[mask]) {
        const m = worn[mask];
        m5.makeScale(ms, ms, ms).setPosition(0, my, F.face[1] + (mask === 'yield' ? 0.11 : mask === 'kat' ? 0.05 : 0));
        m.matrix.multiplyMatrices(m4, m5);
        m.visible = true;
      }
      if (hat && worn[hat]) {
        const m = ofHis(hat),
          // behind the brow of a mask there is room for a smaller hat, tipped back
          // without a mask his hair is under it, a little wider: [size, up, to the front, longer]
          fit2 = (own &&
            bare &&
            k.face &&
            { cube: [1, 0.11, 0], sprout: [1.13, 0.02, 0.05, 1.08], phones: [1.01, 0.06, 0] }[hat]) || [1, 0, 0],
          under = own && !(bare && k.face) && BRIM.test(hat),
          // the cube goes over the whole head of hair
          s = (F.hat[2] / 0.6) * (hat === 'cube' ? (own ? 1.02 : 1.42) : under ? 0.85 : 1) * fit2[0],
          tip = hat !== 'cube' && (both || under) ? 0.3 : 0.1,
          up = both
            ? Math.max(
                0,
                Math.min(0.19, my + topOf(worn[mask]) * ms + 0.03 - (F.hat[0] - 0.06 * s + 0.7 * s * Math.sin(tip)))
              )
            : 0;
        m5.compose(
          tmp.set(
            0,
            F.hat[0] + up + fit2[1] - (hat === 'cube' ? (own ? 0.02 : 0.06) : 0),
            F.hat[1] + fit2[2] - 0.07 * (both || under) + (hat === 'cube' && !own ? 0.05 : 0)
          ),
          // (the handle of the pan goes out behind him then, not through the mask)
          q.setFromEuler(e.set(-tip, under && hat === 'pan' ? 2.5 : 0, 0.04 * (1 - both), 'XZY')),
          V(s, s, s * (fit2[3] || 1))
        );
        m.matrix.multiplyMatrices(m4, m5);
        m.visible = true;
      }
      if (hat === 'propeller') {
        const v = worn.vane,
          up = kids.hop.mode === 'glide' ? 26 : 3 + 7 * Math.min(1, me.pace * 2);
        spin += (up - spin) * damp(4, dt);
        turn += spin * dt;
        v.matrix.multiplyMatrices(worn.propeller.matrix, m5.makeRotationY(turn).setPosition(0, 0.68, 0));
        v.visible = true;
      }
      {
        const wt = on('waist');
        wide += ((ring ? 1 : 0) - wide) * damp(7, dt);
        // arms over the ring, not through it
        k.R.wide = wide > 0.01 ? -28 + 76 * wide : undefined;
        if (ring) inHis('tube', 2.35, -0.3);
        if (wt && worn[wt] && (ring || !inHis(wt, 2.12, 0.1, 2.1, 2.1))) {
          const J = k.R.J[0],
            w = (own && worn[wt + '1']) || worn[wt];
          if (own) m5.compose(tmp.set(0, 2.12, 0.07), q.setFromEuler(e.set(0.04, 0, 0)), V(0.67, 0.67, 0.67));
          else
            m5.compose(
              tmp.set(0, J.y + (wt === 'tube' ? 0.06 : 0.1), J.z + WAIST[fit][1]),
              q.setFromEuler(e.set(wt === 'tube' ? 0.06 : 0, 0, 0)),
              V(1, 1, 1).multiplyScalar(WAIST[fit][0] * (wt === 'tube' ? 1.04 : 1))
            );
          if (own) {
            stiff(k, w, 2.14, 0);
            w.matrix.multiply(m5);
          } else w.matrix.multiplyMatrices(m4.multiplyMatrices(k.m.matrixWorld, B[0]), m5);
          w.visible = true;
        }
      }
      {
        const nk = on('neck'),
          ft = on('feet'),
          bk = on('back');
        if (nk && worn[nk] && !inHis(nk, 2.3, 0.3, nk === 'scarf' ? 0 : 2.27)) {
          m5.compose(
            tmp.set(0, k.R.J[3].y - 0.06, k.R.J[3].z + 0.0),
            q.setFromEuler(e.set(0.06 + Math.sin((turnT += dt * 2)) * 0.02, 0, 0)),
            V(1, 1, 1)
          );
          worn[nk].matrix.multiplyMatrices(m4.multiplyMatrices(k.m.matrixWorld, B[2]), m5);
          worn[nk].visible = true;
        }
        // (a boot does not bend where a shoe does)
        k.boots = !!(ft && worn[ft + 'L']);
        // made over his own shoe, as soon as the file is here; the ones of before only if it never comes
        const made = k.boots && !!k.boot && boots.ready(),
          old = k.boots && (!k.boot || boots.none());
        k.boot?.(made ? boots.high(ft) : old ? (ft === 'welly' ? 0.66 : 0.58) : -9);
        k.give = made; // these know what his toes do
        if (made) boots.wear(k, ft, scene, (x, y, z) => Math.max(W.heightAt(x, z), W.below(x, y, z).y), W.heightAt, dt);
        if (old)
          for (const [s, j] of [
            ['L', 13],
            ['R', 16]
          ]) {
            const w = worn[ft + s],
              [I, at] = FOOT[fit][s === 'L' ? 0 : 1];
            m5.compose(tmp.set(I[0], I[1], I[2]), q.setFromEuler(e.set(I[3], I[4], I[5], 'YXZ')), V(1, 1, 1)).multiply(
              m6.compose(tmp.set(...at), q.identity(), t2.set(...FOOT[fit][2]))
            );
            w.matrix.multiplyMatrices(m4.multiplyMatrices(k.m.matrixWorld, B[j]), m5);
            w.visible = true;
          }
        if (bk && inHis(bk, 2.35, -0.3) && !worn[bk + '2'].userData.soft && bk !== 'moth') {
          // when he leans forward his head comes down on his back: the load gives way, down along it
          const w = worn[bk + '2'],
            n = tmp.set(0, 3.35, -0.45).applyMatrix4(B[4]).applyMatrix4(m5.copy(mixed).invert()),
            l = sm(Math.max(0, 3.35 - n.y + (-0.45 - n.z) * 0.5) / 0.52);
          w.matrix.multiply(m5.makeTranslation(0, -0.11 * l, 0));
        }
        if (bk && worn[bk] && !(own && worn[bk + '2'])) {
          m5.compose(tmp.set(0, F.high || 2.1, F.pack + BACK[fit]), q.setFromEuler(e.set(0, 0, 0)), V(1, 1, 1));
          worn[bk].matrix.multiplyMatrices(m4.multiplyMatrices(k.m.matrixWorld, B[2]), m5);
          worn[bk].visible = true;
        }
      }
      const air = kids.hop.mode === 'glide' && is('moth') ? 1 : 0;
      open += (air - open) * damp(air ? 9 : 6, dt);
      flap += dt * (3 + open * 5);
      if (on('back') === 'moth') {
        let lean = 0;
        if (own) {
          // on the ring in the middle of his back. They lean as he leans, but leave most of the turning to his shoulders
          stiff(k, wings[0], 2.38, -0.3);
          const M = mixed.elements;
          t2.set(0, 2.38, -0.385).applyMatrix4(mixed);
          lean = Math.atan2(M[6], M[5]);
          q.setFromRotationMatrix(mixed).slerp(wq.setFromAxisAngle(tmp.set(1, 0, 0), lean), 0.85);
          lean = sm(lean / 0.7);
          m4.multiplyMatrices(k.m.matrixWorld, m5.compose(t2, q, V(1, 1, 1)));
        } else m4.multiplyMatrices(k.m.matrixWorld, B[2]);
        wings.forEach((w, i) => {
          const s = i ? 1 : -1,
            o1 = sm(open),
            // (on his bare back they lie half open, small and low, one to each side, and hang lower when he bends forward: his head comes back then)
            shut = own ? 0.62 + 0.12 * lean : 1.5,
            size = own ? 0.62 + 0.38 * o1 : 1,
            a = (shut - Math.sin(flap * 0.5) * 0.04) * (1 - o1) + (0.62 + Math.sin(flap) * 0.24) * o1;
          /* shut they stand up behind the back; open they sweep behind the arms, never through them */ m5.compose(
            own
              ? tmp.set(s * 0.05, 0.06 * o1, -0.015)
              : tmp.set(s * 0.09, (F.high || 2.1) + 0.1 + 0.12 * o1, F.pack - 0.1),
            q.setFromEuler(
              e.set(
                -0.12 * o1 - (own ? 0.3 * lean * (1 - o1) : 0),
                s * a,
                s * ((own ? -0.04 - 0.42 * lean : 0.62) * (1 - o1) + 0.3 * o1),
                'YXZ'
              )
            ),
            V(size, size, size)
          );
          w.matrix.multiplyMatrices(m4, m5);
          w.visible = true;
        });
      }
    },
    draw(dot, T) {
      if ((is('way') || is('phones')) && mark && pulse < 2.4) {
        const d = mark.p.distanceTo(me.p);
        for (let i = 0; i < 9; i++) {
          const u = pulse * 6 - i * 0.55;
          if (u < 0.8 || u > Math.min(d, 9)) continue;
          tmp
            .copy(mark.p)
            .sub(me.p)
            .multiplyScalar(u / d)
            .add(me.p);
          dot(tmp, 0.6 - i * 0.04, 1, 0.8, 0.3, sm((2.4 - pulse) * 2) * (1 - i / 10));
        }
      }
    }
  };
}
