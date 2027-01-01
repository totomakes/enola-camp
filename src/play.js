// What there is to do once the camp is awake: a new round every night, and three games to replay for stars.
import * as THREE from 'three';
import { Build, S } from './models.js';
import { crown } from './buildings.js';
import { at } from './trim.js';
import { wx } from './world.js';
import { makeForty } from './forty.js';
import { makeBells, MODES } from './bells.js';
const V = (x, y, z) => new THREE.Vector3(x, y, z),
  TAU = Math.PI * 2,
  damp = (k, dt) => 1 - Math.exp(-k * dt),
  cl = (v, a, b) => Math.max(a, Math.min(b, v)),
  smooth = t => {
    t = cl(t, 0, 1);
    return t * t * (3 - 2 * t);
  },
  rnd = (a, b) => a + Math.random() * (b - a),
  $ = s => document.querySelector(s);
const seeded = s => {
  s = (s * 2654435761) >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
};
export const GLOWS = [
    ['warm', 'Sky', 0, [0.42, 0.78, 1]],
    ['rose', 'Rose', 2, [1, 0.36, 0.62]],
    ['mint', 'Mint', 5, [0.36, 1, 0.62]],
    ['violet', 'Violet', 9, [0.68, 0.5, 1]],
    ['dawn', 'Shifting', 14, null],
    ['blood', '46 red', 'k', [1, 0.16, 0.12]]
  ],
  CROWN = 20;
// rings: map column, map row, height
const COURSES = [
  {
    id: 'river',
    n: 'The river',
    rings: [
      [20, 5, 1.8],
      [22, 7.9, 2.2],
      [23.2, 10, 3.2],
      [24.6, 13, 1.6],
      [26, 16, 1.8],
      [26.1, 19, 2.4],
      [27, 22, 1.8],
      [28.8, 24.6, 2.6],
      [29.2, 27.2, 3],
      [30.2, 30, 1.8]
    ],
    from: [18.4, 3.2, 2.4]
  },
  {
    id: 'roofs',
    n: 'The rooftops',
    rings: [
      [12.2, 9.5, 8],
      [12.6, 6, 13],
      [9.5, 3.4, 17],
      [6.2, 6, 20],
      [6.6, 11, 21],
      [9.4, 17, 18],
      [14, 18.4, 11],
      [19, 19, 8.5],
      [24.6, 16, 13],
      [27.2, 21.4, 9],
      [30, 24.4, 5]
    ],
    from: [14, 13.8, 4.5]
  },
  {
    id: 'lagoon',
    n: 'The lagoon',
    rings: [
      [18.4, 23.6, 1.6],
      [16, 24, 1.4],
      [13.2, 23, 1.6],
      [10.4, 23.6, 1.4],
      [8, 25.2, 1.6],
      [9, 28, 2.4],
      [12, 29, 1.5],
      [15.4, 28.8, 1.6],
      [18, 27.6, 1.8],
      [20.4, 26.8, 3.4],
      [22.4, 23.8, 3.4]
    ],
    from: [21.6, 22.6, 2.6]
  }
];
const time = t => `${Math.floor(t / 60)}:${(t % 60).toFixed(1).padStart(4, '0')}`;

export function makePlay(X) {
  const { scene, W, snd, me, life, lamps, say, store } = X,
    G = () => X.G(),
    clear = (p, r = 0.8) => {
      for (let i = 0; i < 12; i++) {
        const q = p.clone();
        if (!W.collide(q, r)) break;
        p.copy(q);
      }
      p.y = Math.max(p.y, Math.max(0, W.heightAt(p.x, p.z)) + 1);
      return p;
    },
    spot = (c, r, y, k) => clear(V(wx(c), y, wx(r)), k);
  const fireP = X.fire.clone(),
    tmp = V(0, 0, 0);
  for (const c of COURSES) {
    {
      const one = c.rings.map(a => spot(...a, 1.5));
      c.p =
        c.id === 'river'
          ? [...one, ...one.slice(0, -1).reverse()]
          : c.id === 'roofs'
            ? [...one, ...one]
            : [...one, ...one, ...one];
    }
    c.s = spot(...c.from, 1);
    let L = 0;
    [c.s, ...c.p].reduce((a, b) => ((L += a.distanceTo(b)), b));
    c.len = L;
    c.medal = [L / 6 + 3, L / 8 + 2, L / 10.2 + 1];
  }
  // ---- rings for the race
  const ringG = new THREE.TorusGeometry(2, 0.1, 8, 40),
    rings = Array.from({ length: 38 }, () => {
      const m = new THREE.Mesh(
        ringG,
        new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })
      );
      m.visible = false;
      m.k = 0;
      scene.add(m);
      return m;
    });
  const bells = makeBells(X);
  {
    const b = new Build(720);
    crown(b, 0.11, 0.13);
    const m = b.finish(0.012),
      g = new THREE.Group();
    g.add(new THREE.Mesh(m.geo, W.lit));
    g.position.set(0, 0.17, 0);
    g.scale.setScalar(1.15);
    g.traverse(o => (o.frustumCulled = false));
    X.body.add(g);
    X.crown = g;
  }

  // ---- gator dare: sparks over water the gators can reach
  const dareAt = V(wx(15.6), 4.2, wx(24)),
    cells = [];
  for (const list of life.deep.big.filter(Array.isArray))
    for (const k of list) {
      const x = (k % 110) + 0.5 - 55,
        z = Math.floor(k / 110) + 0.5 - 55;
      if (
        Math.hypot(x, z) < 50 &&
        [1.2, 2.6, 4, 5.4].every(y => {
          const p = V(x, y, z);
          W.collide(p, 0.6);
          return Math.hypot(p.x - x, p.y - y, p.z - z) < 0.05;
        })
      )
        cells.push([x, z]);
    }
  const DARE = 30,
    GEMS = 12;
  clear(dareAt, 1);
  const forty = makeForty(X);
  const MARK = { night: spot(30.2, 24.6, 2.6), race: spot(22.4, 20.2, 2.8), bells: bells.at, dare: dareAt };
  const GAME = {
    race: {
      n: 'Light Run',
      how: 'Fly through the rings as fast as you can. Every ring gives you a push. Your best run flies with you.'
    },
    bells: {
      n: 'Echo Bells',
      how: `Fireflies fall onto four bell flowers. ${X.touch ? 'Tap a flower' : 'Press its arrow key, or click it,'} just as one lands, and it rings. Five misses, and some of your own fireflies fly off.`,
      medal: [60, 80, 95],
      u: 'out of 100'
    },
    wild: { n: 'Echo Bells, Wildfire', medal: [50, 70, 90], u: 'out of 100' },
    dare: {
      n: 'Gator Dare',
      how: 'Thirty seconds, twelve pink crystals, the whole swamp. Fly up to see where they are, dive to grab them, and be quick to build a chain. The more you take, the angrier the gators get.',
      medal: [15, 30, 50],
      u: 'points'
    },
    forty: {
      n: '46 Breakdown',
      how: 'Kid 46 has switched the camp off. Carry the last eight sparks to the top of the antenna. The shadows cut you off and lunge when their eyes flare. Three lives, and your blink takes five seconds to recharge.',
      medal: [120, 85, 65],
      timed: 1
    },
    kat: {
      n: 'Feed the Kat',
      how: 'The giant Burukat is not angry, it is hungry. Carry twelve sweets to its mouth. It changes its coat twice, and each coat fights its own way. Hide behind the stones, jump the rings, and blink to dazzle it.',
      medal: [240, 165, 115],
      timed: 1
    },
    heap: {
      n: 'Chatarr\u00f3n',
      how: `Everything Ripio threw away, on two legs, then on wheels, then spinning. ${X.touch ? 'Aim the slingshot' : 'Shoot'} at the glowing juice jugs it runs on, jump its rings and arms, and ${X.touch ? 'tap Blink' : 'press Q'} to dazzle it. The junk store sells things that help.`,
      medal: [200, 130, 80],
      timed: 1
    }
  };
  const timed = id => !!COURSES.find(q => q.id === id) || !!GAME[id].timed;
  const medalOf = (id, v) => {
    if (v === undefined || v === null) return 0;
    const c = COURSES.find(q => q.id === id),
      m = c ? c.medal : GAME[id].medal;
    return m.filter(t => (timed(id) ? v <= t : v >= t)).length;
  };
  const stars = () =>
      G().nights +
      ['river', 'roofs', 'lagoon', 'bells', 'wild', 'dare', 'forty', 'kat', 'heap'].reduce(
        (a, k) => a + medalOf(k, G().best[k]),
        0
      ),
    st = n => '★'.repeat(n) + '☆'.repeat(3 - n);

  // ---- the points in the dare are crystals, so nobody mistakes them for fireflies
  const beamG = new THREE.CylinderGeometry(0.09, 0.16, 15, 8, 1, true).translate(0, 8.2, 0),
    beamM = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending,
      vertexShader:
        'varying float y;void main(){y=uv.y;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader: 'varying float y;void main(){gl_FragColor=vec4(vec3(1.,.22,.68)*pow(max(0.,1.-y),1.4)*.85,1.);}'
    });
  const gems = Array.from({ length: GEMS }, (_, i) => {
    const b = new Build(760 + i);
    b.mt = 1;
    // a crystal: long narrow faces to a tip that leans, a waist, and smaller ones growing out of its foot
    const shard = (x, y, z, r, up, down, tx, tz, c, c2) =>
      at(
        b,
        x,
        y,
        z,
        tz,
        () => {
          b.cyl(0.015, r * 0.72, up * 0.4, c, r * 0.06, up * 0.8, 0, [0, 0, 0.05], { seg: 6, glow: 0.55, vary: 0.3 });
          b.cyl(r * 0.73, r, up * 0.62, c2, 0, up * 0.3, 0, [0, 0, 0], { seg: 6, glow: 0.42, vary: 0.3 });
          b.cyl(r, 0.015, down, c2, 0, -down / 2, 0, [0, 0, 0], { seg: 6, glow: 0.35, vary: 0.3 });
        },
        tx
      );
    shard(0, -0.1, 0, 0.27, 0.95, 0.5, 0, 0, '#ff6fcb', '#ee3fa8');
    for (let k = 0; k < 4; k++)
      shard(
        0,
        -0.22,
        0,
        0.12 + (k % 2) * 0.03,
        0.92 - k * 0.1,
        0.1,
        0.62 + (k % 3) * 0.16,
        k * 1.6 + i,
        '#ff9adb',
        '#e0288f'
      );
    const m = b.finish(0.05),
      g = new THREE.Group();
    g.add(new THREE.Mesh(m.geo, W.lit));
    g.traverse(o => (o.frustumCulled = false));
    g.visible = false;
    scene.add(g);
    const r = new THREE.Mesh(
      new THREE.RingGeometry(0.82, 1, 40).rotateX(-Math.PI / 2),
      new THREE.MeshBasicMaterial({
        color: new THREE.Color(1.5, 0.3, 0.95),
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending
      })
    );
    r.visible = false;
    r.renderOrder = 3;
    scene.add(r);
    const col = new THREE.Mesh(beamG, beamM);
    col.visible = false;
    col.frustumCulled = false;
    col.renderOrder = 3;
    scene.add(col);
    return { g, r, col };
  });

  // ---- running something
  let run = null,
    calm = 0,
    quiet = 0,
    lock = false,
    boost = 0,
    sky = [],
    shown = '';
  const board = (a, b) => {
    const t = a + '|' + b;
    if (t !== shown) {
      shown = t;
      $('#rt').textContent = a;
      $('#rs').textContent = b;
    }
  };
  const place = (p, look) => {
    me.p.copy(p);
    me.v.set(0, 0, 0);
    me.yaw = Math.atan2(-(look.x - p.x), -(look.z - p.z));
    me.pitch = -0.12;
    X.snap();
  };
  function begin(r) {
    stop(true);
    X.close();
    run = { t: 0, end: 0, ...r };
    boost = 0;
    shown = '';
    document.body.classList.add('game');
    X.hud();
    if (r.soft) return X.lockMouse();
    const f = $('#fade'),
      free = r.kind === 'bells';
    f.classList.remove('go');
    void f.offsetWidth;
    f.classList.add('go');
    if (!free) X.lockMouse();
  }
  function stop(quiet) {
    if (!run) return;
    if (run.kind === 'forty') {
      forty.end();
      if (!run.won && !quiet) {
        G().told.forty = 1;
        store();
      }
    }
    if (run.kind === 'kat') X.kat.end(run.won);
    if (run.kind === 'heap') X.heap().end(run.won);
    if (run.kind === 'dare') {
      X.herd.fierce = false;
      X.herd.rage = 0;
      X.herd.guard = null;
      X.unspin();
    }
    if (run.kind === 'bells') {
      bells.stop();
      X.home();
    }
    for (const l of lamps) l.dim = 0;
    run = null;
    lock = false;
    boost = 0;
    document.body.classList.remove('game', 'bells');
    if (!quiet) say('Stopped. Nothing is lost. Play it again any time.', 3.5);
    X.hud();
  }
  const start = {
    race(id) {
      const c = COURSES.find(q => q.id === id) || COURSES[0];
      begin({ kind: 'race', c, i: 0, wait: 3.2, rec: [], ghost: G().ghost[c.id] || null });
      place(c.s, c.p[0]);
      lock = true;
      rings.forEach((m, i) => {
        m.k = 0;
        m.pop = 0;
        if (c.p[i]) {
          m.position.copy(c.p[i]);
          const a = c.p[i - 1] || c.s,
            b = c.p[i + 1] || c.p[i];
          m.lookAt(tmp.copy(b).sub(a).add(c.p[i]));
        }
      });
    },
    bells(id) {
      if (!MODES[id]) return pick();
      G().told.bellsAt = id;
      begin({ kind: 'bells' });
      bells.start(id);
      if (document.exitPointerLock) document.exitPointerLock();
      lock = true;
      document.body.classList.add('bells');
      place(bells.stand, bells.look);
      say(
        X.touch
          ? 'Tap a flower just as its firefly lands.'
          : 'Press the arrow key just as a firefly lands on its flower.',
        4
      );
    },
    dare() {
      begin({ kind: 'dare', wait: 3.2, left: DARE, score: 0, chain: 0, ct: 0, blinks: 3, sparks: [], hits: 0 });
      {
        const c = V(0, 8, 0);
        clear(c, 1);
        place(c, dareAt);
      }
      lock = true;
      for (let i = 0; i < GEMS; i++) run.sparks.push(spark());
      X.herd.rage = 0;
      X.shot({ t: 0, d: orbits++ ? 5 : 7.4, spin: 1 });
      say('Twelve crystals, all over the swamp. Look for the pink beams.', 4.5);
    },
    forty() {
      G().told.forty = 1;
      store();
      begin({ kind: 'forty', soft: 1 });
      forty.start(run);
    },
    async kat() {
      if (!X.kat.ready) {
        say('Something big is waking up.', 6);
        if (!(await X.kat.load())) return say('The kat could not be fetched. Check your connection and try again.', 5);
        if (!X.live() && !$('.p.on')) return;
      }
      G().told.kat = 1;
      store();
      begin({ kind: 'kat' });
      place(V(-20, Math.max(0, W.heightAt(-20, 85)) + 1.2, 85), V(-46, 0, 86));
      X.kat.start(run);
      X.shot({ t: 0, d: 4.6, at: V(-33.5, 4.6, 86.5), to: V(-56, 9.2, 88) });
      say('The Burukat heard the sweets.', 4);
    },
    async heap() {
      const h = X.heap();
      await h.load();
      G().told.heap = 1;
      store();
      begin({ kind: 'heap' });
      const a = h.IN;
      place(V(a.x, W.heightAt(a.x, a.z) + 1.2, a.z), V(h.S.p.x, 0, h.S.p.z));
      h.start(run);
      X.shot({
        t: 0,
        d: 4.2,
        at: V(a.x + 2, a.y + W.heightAt(a.x, a.z) + 2.2, a.z + 5),
        to: V(h.S.p.x, W.heightAt(a.x, a.z) + 5.4, h.S.p.z)
      });
      say('The heap opens one headlamp. Then the other.', 4);
    },
    night() {
      const n = G().nights + 1,
        R = seeded(n + 11),
        pool = ['strays', 'stars', 'lamps', 'visit'],
        jobs = [];
      pool.splice(n === 1 ? 3 : Math.floor(R() * 4), 1);
      while (pool.length) jobs.push(pool.splice(Math.floor(R() * pool.length), 1)[0]);
      begin({ kind: 'night', n, R, jobs, j: -1 });
      place(MARK.night, fireP);
      nextJob();
    }
  };
  let orbits = 0;
  function spark() {
    let c = cells[0],
      gap = 0;
    for (let i = 0; i < 40; i++) {
      const q = cells[Math.floor(Math.random() * cells.length)],
        near = Math.min(
          Math.hypot(me.p.x - q[0], me.p.z - q[1]) * 0.8,
          ...run.sparks.map(s => Math.hypot(s.p.x - q[0], s.p.z - q[1]))
        );
      if (near > gap) {
        gap = near;
        c = q;
      }
      if (gap > 15) break;
    }
    const p = V(c[0], rnd(0.95, 1.5), c[1]);
    W.collide(p, 0.5);
    p.y = Math.max(0.9, p.y);
    return { p, a: 0, o: Math.random() * 9 };
  }

  function lose(r) {
    if (r.kind === 'kat') {
      Object.assign(r, {
        over: 1,
        end: 1.8,
        res: {
          lost: 1,
          id: 'kat',
          kind: 'kat',
          h: 'The kat is still hungry',
          sub: `It ate ${r.fed} of ${X.kat.FULL} sweets before your light went out.`,
          m: 0,
          gain: 0,
          s0: stars()
        }
      });
      return;
    }
    if (r.kind === 'heap') {
      Object.assign(r, {
        over: 1,
        end: 1.8,
        res: {
          lost: 1,
          id: 'heap',
          kind: 'heap',
          h: 'Swept onto the pile',
          sub: `You broke ${r.broken} of 8 things it runs on.`,
          m: 0,
          gain: 0,
          s0: stars()
        }
      });
      return;
    }
    Object.assign(r, {
      over: 1,
      end: 1.8,
      res: {
        lost: 1,
        id: 'forty',
        kind: 'forty',
        h: 'The shadows got you',
        sub: `Kid 46 wins this one. You brought ${r.gave} of 8 sparks to the top.`,
        m: 0,
        gain: 0,
        s0: stars()
      }
    });
    G().told.forty = 1;
    store();
  }
  function finish(id, v, line) {
    const g = G(),
      c = COURSES.find(q => q.id === id),
      old = g.best[id],
      tm = timed(id),
      off = X.bent(),
      better = !off && (old === undefined || (tm ? v < old : v > old)),
      s0 = stars();
    if (better && (tm || v > 0)) {
      g.best[id] = v;
      if (c) g.ghost[id] = run.rec;
    }
    const gain = stars() - s0;
    Object.assign(run, {
      over: 1,
      end: 1.1,
      res: {
        first: id === 'forty' && old === undefined && !g.told.k46,
        id,
        kind: run.kind,
        h: tm ? line || time(v) : line,
        sub:
          (timed(id) && !c
            ? `It took you ${time(v)}. `
            : run.kind === 'bells'
              ? `Longest run: ${bells.r.top} of ${bells.r.notes.length}. ${bells.r.lost ? `${bells.r.lost} of your fireflies flew off. ` : ''}`
              : '') +
          (off
            ? 'Not saved: speed or rules were changed in the workshop.'
            : better && old !== undefined
              ? 'New best!'
              : old !== undefined
                ? `Your best is ${tm ? time(old) : old}.`
                : 'First one on the board.'),
        m: medalOf(id, v),
        gain,
        s0
      }
    });
    lock = run.kind === 'bells';
    X.herd.fierce = false;
    snd.chord(better ? [0, 2, 4, 7, 9] : [0, 2, 4], 0.08, 0.1);
    store();
  }

  // ---- the night round: three jobs, never the same order twice in a row
  const PLACES = [
    [12.2, 9],
    [21, 9.4],
    [17.2, 14.4],
    [21, 21],
    [6, 27.5],
    [28.5, 28.5],
    [30, 10.8],
    [24.2, 4.6],
    [10, 24],
    [5, 17],
    [27, 16],
    [24, 31],
    [4, 10]
  ];
  function nextJob() {
    const r = run;
    r.j++;
    if (r.j >= r.jobs.length) {
      const s0 = stars();
      G().nights++;
      r.over = 1;
      r.end = 6.5;
      r.res = {
        kind: 'night',
        id: 'night',
        h: `Night ${r.n} is done`,
        sub: 'The sky over camp has changed. A new round is waiting.',
        m: 0,
        gain: 1,
        s0
      };
      for (let i = 0; i < 34; i++)
        sky.push({ p: fireP.clone().add(V(rnd(-3, 3), rnd(-0.5, 1), rnd(-3, 3))), t: -i * 0.11, o: Math.random() * 9 });
      snd.chord([0, 2, 4, 5, 7, 9], 0.09, 0.16);
      say('Everyone is home. Watch the sky.', 6);
      store();
      return;
    }
    const k = r.jobs[r.j],
      R = r.R,
      hard = Math.min(3, Math.floor(r.n / 3));
    r.k = k;
    r.got = 0;
    r.hold = 0;
    if (k === 'strays') {
      const a = PLACES.slice(),
        n = 3 + Math.min(2, hard);
      r.need = n;
      r.items = Array.from({ length: n }, () => {
        const [c, z] = a.splice(Math.floor(R() * a.length), 1)[0];
        return { p: spot(c, z, 1.6 + Math.max(0, W.heightAt(wx(c), wx(z))), 0.5), v: V(0, 0, 0), s: 0, o: R() * 9 };
      });
      say(
        `${n} little lights are lost. Touch them, then lead them back to the fire. If you race too far ahead, they stop and wait.`,
        7
      );
    }
    if (k === 'stars') {
      r.need = 4 + hard;
      r.star = null;
      r.w = 1.5;
      say(`Stars are falling over the camp. Catch ${r.need} before they land.`, 6);
    }
    if (k === 'lamps') {
      const a = lamps.map((_, i) => i),
        n = 3 + Math.min(2, hard);
      r.need = n;
      r.items = Array.from({ length: n }, () => {
        const l = lamps[a.splice(Math.floor(R() * a.length), 1)[0]];
        l.dim = 1;
        return { p: l.p, l };
      });
      say(`${n} lanterns are fading. Fly close to each one and ${X.touch ? 'tap Call' : 'press Q'} to wake it.`, 7);
    }
    if (k === 'visit') {
      const a = [
        { n: 'the duck family', at: () => life.ducks[0], h: 1.6 },
        { n: 'a turtle', at: () => life.turtles[r.n % 4], h: 1.6 },
        { n: 'a heron, slowly', at: () => life.herons[r.n % life.herons.length].p, h: 3 },
        { n: 'the gator king, from above', at: () => life.gators.find(g => g.king), h: 4.6 }
      ];
      const m = 2 + (hard > 0);
      r.need = m;
      r.items = Array.from({ length: m }, () => a.splice(Math.floor(R() * a.length), 1)[0]);
      say(
        `Say good night to ${r.items
          .map(i => i.n.split(',')[0])
          .join(', ')
          .replace(/, ([^,]*)$/, ' and $1')}. Stay close for a moment.`,
        7
      );
    }
  }
  const doneOne = () => {
    run.got++;
    snd.chord([2, 4, 7], 0.07, 0.08);
    if (run.got >= run.need) {
      run.gap = 1.6;
      snd.chord([0, 2, 4, 7, 9], 0.07, 0.1);
    }
  };

  function night(dt) {
    const r = run;
    if (r.gap) {
      r.gap -= dt;
      if (r.gap <= 0) {
        r.gap = 0;
        nextJob();
      }
      board(`Night ${r.n}`, 'Done!');
      return;
    }
    let goal = null,
      line = '';
    if (r.k === 'strays') {
      let with_ = 0;
      r.items.forEach((q, i) => {
        const d = q.p.distanceTo(me.p);
        if (q.s === 2) return;
        if (!q.s && d < 2.2) {
          q.s = 1;
          snd.note(3 + i, 0.07);
        }
        if (q.s === 1) {
          with_++;
          if (d > 24) {
            q.v.multiplyScalar(Math.exp(-3 * dt));
            q.far = 1;
          } else {
            q.far = 0;
            tmp
              .copy(me.p)
              .add(
                V(
                  Math.cos(r.t * 1.4 + i * 2) * 1.2,
                  0.3 + Math.sin(r.t * 2 + i) * 0.3,
                  Math.sin(r.t * 1.4 + i * 2) * 1.2
                )
              )
              .sub(q.p);
            const l = tmp.length();
            tmp.multiplyScalar(Math.min(11.6, l * 3) / Math.max(l, 0.01));
            q.v.lerp(tmp, damp(4, dt));
          }
          q.p.addScaledVector(q.v, dt);
          W.collide(q.p, 0.3);
          if (Math.hypot(q.p.x - fireP.x, q.p.z - fireP.z) < 5.5) {
            q.s = 2;
            doneOne();
          }
        }
      });
      const left = r.items.filter(q => !q.s || q.far),
        nr = left.sort((a, b) => a.p.distanceTo(me.p) - b.p.distanceTo(me.p))[0];
      goal = nr && with_ < 3 ? nr.p : with_ ? fireP : nr && nr.p;
      line = with_ ? `${r.got} of ${r.need} home, ${with_} with you` : `${r.got} of ${r.need} lost lights home`;
    }
    if (r.k === 'stars') {
      if (!r.star) {
        r.w -= dt;
        if (r.w <= 0) {
          const a = r.R() * TAU,
            d = 9 + r.R() * 13,
            x = cl(me.p.x + Math.cos(a) * d, -46, 46),
            z = cl(me.p.z + Math.sin(a) * d, -46, 46),
            g = Math.max(0, W.heightAt(x, z)) + 0.4;
          r.star = { p: V(x, 25, z), x, z, g, t: 0, d: Math.max(6, 9 - r.n * 0.3) };
          snd.chord([9, 7, 5], 0.05, 0.07);
        }
      } else {
        const s = r.star;
        s.t += dt / s.d;
        const e = s.t;
        s.p.set(
          s.x + Math.sin(e * 5) * 1.5,
          s.g + (22 - s.g) * (1 - smooth(e * 0.5) * 2 * (1 - 0.0)),
          s.z + Math.cos(e * 4) * 1.5
        );
        if (s.p.distanceTo(me.p) < 2.3) {
          r.star = null;
          r.w = 1.1;
          doneOne();
        } else if (s.t >= 1) {
          r.star = null;
          r.w = 1;
          snd.no();
        }
      }
      goal = r.star && r.star.p;
      line = `${r.got} of ${r.need} stars caught`;
    }
    if (r.k === 'lamps') {
      const left = r.items.filter(q => q.l.dim).sort((a, b) => a.p.distanceTo(me.p) - b.p.distanceTo(me.p));
      goal = left[0] && left[0].p;
      line = `${r.got} of ${r.need} lanterns awake`;
    }
    if (r.k === 'visit') {
      const q = r.items[r.got],
        a = q.at();
      goal = r.aim = (r.aim || V(0, 0, 0)).set(a.x, (a.y || 0) + q.h, a.z);
      const d = Math.hypot(a.x - me.p.x, a.z - me.p.z),
        near = d < 4.2 && Math.abs(me.p.y - goal.y) < 2.6;
      r.hold = cl(r.hold + (near ? dt : -dt * 0.7), 0, 2);
      line = r.hold > 0.1 ? `Stay with ${q.n.split(',')[0]}` : `Visit ${q.n}`;
      if (r.hold >= 2) {
        r.hold = 0;
        doneOne();
      }
    }
    r.goal = goal;
    board(`Night ${r.n}, job ${r.j + 1} of 3`, line);
  }

  function update(dt, go) {
    boost = Math.max(0, boost - dt * 0.8);
    forty.tick(dt, run, (G().best.forty !== undefined || !!G().told.k46) && !X.busy());
    if (go && !run && G().done && !G().told.forty) {
      calm += dt;
      if (calm > 75) {
        calm = -240;
        say('Something red is blinking at the top of the old tower.', 7);
      }
    }
    for (let i = sky.length - 1; i >= 0; i--) {
      const q = sky[i];
      q.t += dt;
      if (q.t > 0) {
        q.p.y += dt * (1.1 + smooth(q.t / 3) * 1.6);
        q.p.x += Math.sin(q.t * 0.7 + q.o) * dt * 0.7;
        q.p.z += Math.cos(q.t * 0.6 + q.o) * dt * 0.7;
      }
      if (q.t > 17) sky.splice(i, 1);
    }
    rings.forEach((m, i) => {
      const on = run && run.kind === 'race' && run.c.p[i] && !run.over,
        d = on ? i - run.i : 9,
        want = !on ? 0 : d < 0 ? 0 : d === 0 ? 1 : d === 1 ? 0.32 : d === 2 ? 0.12 : 0;
      m.k += (want - m.k) * damp(d < 0 ? 5 : 6, dt);
      m.pop = d < 0 ? (m.pop || 0) + dt : 0;
      m.visible = m.k > 0.01;
      m.scale.setScalar(1 + (d < 0 ? smooth(m.pop * 2.2) * 0.7 : 0) + (d === 0 ? Math.sin(X.T() * 4) * 0.035 : 0));
      m.material.color.setRGB(2.2 * m.k, 1.35 * m.k, 0.5 * m.k);
    });
    {
      const on = run && run.kind === 'dare' && !run.over;
      quiet +=
        ((on ||
        (run &&
          (run.kind === 'bells' || run.kind === 'kat' || run.kind === 'heap' || (run.kind === 'forty' && !run.won)))
          ? 1
          : 0) -
          quiet) *
        damp(4, dt);
      gems.forEach((m, i) => {
        const s = on && run.sparks[i];
        m.g.visible = m.r.visible = m.col.visible = !!s;
        if (!s) return;
        s.a += (1 - s.a) * damp(3, dt);
        const T = X.T(),
          k = smooth(s.a),
          u = (T * 0.55 + i / 3) % 1;
        m.g.position.set(s.p.x, s.p.y + Math.sin(T * 2.4 + s.o) * 0.1, s.p.z);
        m.g.rotation.y = T * 1.7 + i;
        {
          const f = Math.hypot(X.eye().x - s.p.x, X.eye().z - s.p.z);
          m.g.scale.setScalar(Math.max(0.001, k * (1.1 + smooth((f - 12) / 45) * 1.7)));
          m.col.position.copy(m.g.position);
          m.col.scale.set(1 + f * 0.035, Math.max(0.001, k), 1 + f * 0.035);
        }
        m.r.position.set(s.p.x, 0.06, s.p.z);
        m.r.scale.setScalar(0.5 + smooth(u) * 1.5);
        m.r.material.opacity = k * (1 - smooth(u)) * 0.8;
      });
    }
    bells.update(dt, G().done);
    if (X.crown) X.crown.visible = stars() >= CROWN;
    if (!run || !go) return;
    const r = run;
    r.t += dt;
    if (r.over) {
      r.end -= dt;
      if (r.end <= 0) {
        const q = r.res;
        stop(true);
        result(q);
      }
      return;
    }
    if (r.wait > 0) {
      const a = Math.ceil(r.wait);
      r.wait -= dt;
      const b = Math.ceil(r.wait);
      if (a !== b && b >= 0 && b <= 3) {
        if (b) {
          say(String(b), 1.2);
          snd.note(2, 0.08, 0.5);
        } else {
          say('Go!', 1);
          snd.note(7, 0.1, 0.9);
          lock = false;
          r.t = 0;
          if (r.kind === 'dare') {
            X.herd.fierce = true;
            for (const g of life.gators) g.cool = Math.min(g.cool, rnd(0.5, 2.5));
          }
        }
      }
      board(r.kind === 'race' ? r.c.n : 'Gator Dare', 'Get ready');
      if (r.wait > 0) return;
    }
    if (r.kind === 'race') {
      if (r.rec.length / 3 < r.t * 10 && r.rec.length < 5400)
        r.rec.push(+me.p.x.toFixed(1), +me.p.y.toFixed(1), +me.p.z.toFixed(1));
      const p = r.c.p[r.i];
      r.goal = p;
      if (p.distanceTo(me.p) < 2.25) {
        r.i++;
        boost = 1;
        snd.note(r.i % 10, 0.09, 1.2);
        if (r.i === r.c.p.length) return finish(r.c.id, +r.t.toFixed(1));
      }
      board(`${r.c.n}, ring ${r.i + 1} of ${r.c.p.length}`, time(r.t));
    }
    if (r.kind === 'bells') {
      const over = bells.play(dt),
        b = bells.r,
        n = bells.score();
      board(
        `Echo Bells, ${b.m.n}`,
        b.run > 2 ? `${b.run} in a row` : b.s < 0 ? 'Get ready' : `${b.hit} of ${b.notes.length}`
      );
      if (over) return finish(b.id, n, `${n} out of 100`);
    }
    if (r.kind === 'dare') {
      r.left -= dt;
      r.ct -= dt;
      X.herd.guard = r.sparks.reduce(
        (a, s) => (!a || s.p.distanceToSquared(me.p) < a.distanceToSquared(me.p) ? s.p : a),
        null
      );
      X.herd.rage += (Math.min(1, (r.score / 45) * 0.65 + (1 - r.left / DARE) * 0.45) - X.herd.rage) * damp(2, dt);
      if (r.ct <= 0) r.chain = 0;
      for (let i = 0; i < r.sparks.length; i++) {
        const s = r.sparks[i];
        if (s.p.distanceTo(me.p) < 1.8) {
          r.chain = Math.min(5, r.chain + 1);
          r.ct = 3.2;
          r.score += r.chain;
          snd.note(r.chain * 2 - 1, 0.09, 0.8);
          r.sparks[i] = spark();
        }
      }
      board(
        `Gator Dare, ${Math.max(0, Math.ceil(r.left))} seconds`,
        `${r.score} points${r.chain > 1 ? `, chain x${r.chain}` : ''}${r.blinks < 3 ? `, ${r.blinks} ${r.blinks === 1 ? 'blink' : 'blinks'} left` : ''}`
      );
      if (r.left <= 0) return finish('dare', r.score, `${r.score} points`);
    }
    if (r.kind === 'forty') {
      if (forty.play(dt, r)) {
        finish('forty', +r.t.toFixed(1), 'You brought the light back');
        r.end = 1.2;
      } else if (r.lost) lose(r);
      else board(`46 Breakdown, ${time(r.t)}, ${r.lives} ${r.lives === 1 ? 'life' : 'lives'}`, r.line || '');
    }
    if (r.kind === 'heap') {
      const h = X.heap();
      if (X.endless()) r.cool = 0;
      if (h.play(dt, r)) {
        const first = G().best.heap === undefined && !G().told.heapWon;
        finish('heap', +r.t.toFixed(1), 'Chatarr\u00f3n sits down');
        r.end = 5.4;
        h.end(true);
        {
          const q = h.S,
            a = q.face + 0.45;
          X.shot({
            t: 0,
            d: 5.2,
            at: V(q.p.x + Math.sin(a) * 13.5, q.p.y + 3.6, q.p.z + Math.cos(a) * 13.5),
            to: V(q.p.x, q.p.y + 4.4, q.p.z)
          });
        }
        G().told.heapWon = 1;
        X.prize(first);
        store();
      } else if (r.lost) lose(r);
      else board(`Chatarr\u00f3n, ${time(r.t)}, ${r.lives} ${r.lives === 1 ? 'life' : 'lives'}`, r.line || '');
    }
    if (r.kind === 'kat') {
      if (X.endless()) r.cool = 0;
      if (X.kat.play(dt, r)) {
        finish('kat', +r.t.toFixed(1), 'The kat is fast asleep');
        r.end = 4.6;
      } else if (r.lost) lose(r);
      else board(`Feed the Kat, ${time(r.t)}, ${r.lives} ${r.lives === 1 ? 'life' : 'lives'}`, r.line || '');
    }
    if (r.kind === 'night') night(dt);
  }

  // ---- lights
  function draw(dot) {
    const T = X.T(),
      g = G();
    X.kat.draw(dot, run && run.kind === 'kat' && !run.over ? run : null);
    forty.draw(dot, run && run.kind === 'forty' ? run : null);
    if (g.done && !run)
      for (const k in MARK) {
        const p = MARK[k];
        dot(p, 2.2, 0.7, 0.42, 1, 0.22);
      }
    bells.draw(dot);
    for (const q of sky)
      if (q.t > 0)
        dot(
          q.p,
          1.9,
          1,
          0.58 + Math.sin(q.o) * 0.12,
          0.25,
          smooth(q.t) * smooth((17 - q.t) / 5) * (0.85 + 0.15 * Math.sin(T * 6 + q.o))
        );
    if (!run || run.over) return;
    const r = run;
    if (r.kind === 'race') {
      if (r.ghost && !(r.wait > 0))
        for (let k = 0; k < 7; k++) {
          const f = (r.t - k * 0.07) * 10,
            i = Math.floor(f),
            a = r.ghost;
          if (i >= 0 && (i + 1) * 3 + 2 < a.length) {
            const u = f - i;
            tmp.set(
              a[i * 3] + (a[i * 3 + 3] - a[i * 3]) * u,
              a[i * 3 + 1] + (a[i * 3 + 4] - a[i * 3 + 1]) * u,
              a[i * 3 + 2] + (a[i * 3 + 5] - a[i * 3 + 2]) * u
            );
            dot(tmp, 1.5 - k * 0.16, 0.5, 0.85, 1, 0.7 - k * 0.09);
          }
        }
      if (r.goal) dot(r.goal, 1.2, 1, 0.7, 0.3, 0.5);
    }
    if (r.kind === 'dare')
      for (const s of r.sparks) {
        tmp.copy(s.p);
        dot(tmp, 3, 1, 0.2, 0.62, 0.3 * s.a);
      }
    if (r.kind === 'night' && !r.gap) {
      if (r.k === 'strays')
        for (const q of r.items)
          if (q.s < 2) {
            tmp.copy(q.p);
            if (!q.s) tmp.y += Math.sin(T * 2 + q.o) * 0.2;
            dot(tmp, 1.7, 1, 0.5, 0.78, 1);
          }
      if (r.k === 'stars' && r.star) {
        const s = r.star;
        dot(s.p, 3 + Math.sin(T * 9) * 0.3, 0.85, 0.92, 1, 1);
        for (let i = 1; i < 12; i++) {
          tmp.copy(s.p);
          tmp.y += i * 0.5;
          tmp.x += Math.sin(T * 5 + i) * 0.08;
          dot(tmp, 1.1 - i * 0.07, 0.7, 0.85, 1, 0.6 * (1 - i / 12));
        }
      }
      if (r.k === 'visit' && r.hold > 0)
        for (let i = 0; i < 14; i++)
          if (i / 14 < r.hold / 2) {
            const a = (i / 14) * TAU;
            tmp.set(me.p.x + Math.cos(a) * 1.1, me.p.y, me.p.z + Math.sin(a) * 1.1);
            dot(tmp, 0.5, 0.6, 1, 0.6, 1);
          }
    }
    // a line of small lights points at what comes next
    if (
      r.goal &&
      (r.kind === 'race' || r.kind === 'night' || r.kind === 'kat' || (r.kind === 'forty' && !forty.filming)) &&
      !(r.wait > 0)
    ) {
      const d = r.goal.distanceTo(me.p);
      if (d > 5)
        for (let i = 0; i < 6; i++) {
          const u = 1.4 + ((T * 2.2 + i * 0.75) % 4.5);
          tmp
            .copy(r.goal)
            .sub(me.p)
            .multiplyScalar(u / d)
            .add(me.p);
          dot(tmp, 0.42, 0.6, 1, 0.55, Math.sin(((u - 1.4) / 4.5) * Math.PI) * 0.9);
        }
      if (r.kind === 'night' && r.k !== 'stars')
        for (let i = 0; i < 16; i++) {
          tmp.copy(r.goal);
          tmp.y += 1 + i * 0.9 + ((T * 0.9) % 0.9);
          dot(tmp, 0.7, 0.6, 1, 0.55, 0.5 * (1 - i / 16) * smooth(d / 10));
        }
    }
  }

  // ---- the board: what to play, what you have won
  const el = (t, c, x) => {
      const e = document.createElement(t);
      if (c) e.className = c;
      if (x !== undefined) e.textContent = x;
      return e;
    },
    btn = (x, f, hot) => {
      const b = el('button', 'b' + (hot ? ' hot' : ''), x);
      b.onclick = f;
      return b;
    };
  const has = (c, s) => (c === 'k' ? G().best.forty !== undefined || !!G().told.k46 : s >= c);
  function glows(box) {
    const s = stars(),
      next = [
        ...GLOWS.filter(g => g[2] !== 'k').map(g => [g[2], `the ${g[1].toLowerCase()} glow`]),
        [CROWN, 'a crown']
      ].find(a => a[0] > s);
    box.append(
      el(
        'p',
        'sm',
        next
          ? `${s} ${s === 1 ? 'star' : 'stars'}. ${next[0] - s} more for ${next[1]}.`
          : `${s} stars. You have every glow, and the crown.`
      )
    );
    const row = el('div', 'glows');
    row.setAttribute('role', 'group');
    row.setAttribute('aria-label', 'Your glow');
    for (const [id, n, c, rgb] of GLOWS) {
      const b = btn(has(c, s) ? n : c === 'k' ? `${n}, beat Kid 46` : `${n}, ${c} ★`, () => {
          G().glow = id;
          store();
          list();
          snd.note(5, 0.06, 0.7);
        }),
        i = el('i');
      i.style.background = rgb
        ? `rgb(${rgb.map(v => Math.round(v * 255))})`
        : 'linear-gradient(90deg,#6cc8ff,#ff5c9e,#a37cff,#5cffa0)';
      b.prepend(i);
      b.disabled = !has(c, s);
      b.setAttribute('aria-pressed', G().glow === id);
      row.append(b);
    }
    box.append(row);
  }
  function list() {
    const box = $('#plb'),
      g = G();
    $('#plt').textContent = 'Play';
    box.replaceChildren();
    const item = (n, how, bs, sub) => {
      const d = el('div', 'gm'),
        t = el('div');
      t.append(el('h3', '', n), el('p', '', how));
      if (sub) t.append(el('p', 'sm', sub));
      const r = el('div', 'gb');
      r.append(...bs);
      d.append(t, r);
      box.append(d);
    };
    item(
      `Night ${g.nights + 1}`,
      'Three jobs around the camp, different every night. Finish them for a star and a new sky.',
      [btn('Start the night', start.night, 1)],
      g.nights ? `${g.nights} ${g.nights === 1 ? 'night' : 'nights'} done` : ''
    );
    {
      const [a, b] = X.book();
      item('The camp notebook', b, [], a);
    }
    item(
      GAME.race.n,
      GAME.race.how,
      COURSES.map(c => {
        const v = g.best[c.id],
          b = btn(c.n, () => start.race(c.id));
        b.append(el('small', '', v === undefined ? 'Not flown yet' : `${time(v)}  ${st(medalOf(c.id, v))}`));
        return b;
      })
    );
    if (g.told.forty)
      item(
        GAME.forty.n,
        GAME.forty.how,
        [btn('Play', start.forty)],
        g.best.forty === undefined
          ? 'The camp is waiting for you.'
          : `Best: ${time(g.best.forty)}  ${st(medalOf('forty', g.best.forty))}`
      );
    if (g.told.heap)
      item(
        GAME.heap.n,
        GAME.heap.how,
        [btn('Play', start.heap)],
        g.best.heap === undefined
          ? 'It is still standing.'
          : `Best: ${time(g.best.heap)}  ${st(medalOf('heap', g.best.heap))}`
      );
    if (g.told.kat)
      item(
        GAME.kat.n,
        GAME.kat.how,
        [btn('Play', start.kat)],
        g.best.kat === undefined
          ? 'It is still hungry.'
          : `Best: ${time(g.best.kat)}  ${st(medalOf('kat', g.best.kat))}`
      );
    item(GAME.bells.n, GAME.bells.how, bellBtns());
    item(
      GAME.dare.n,
      GAME.dare.how,
      [btn('Play', start.dare)],
      g.best.dare === undefined ? '' : `Best: ${g.best.dare} points  ${st(medalOf('dare', g.best.dare))}`
    );
    glows(box);
    $('#plr').replaceChildren(btn('Back to the swamp', X.close, 1));
  }
  // Echo Bells comes two ways. Choose with the arrow keys and Enter, 1 or 2, a click or a tap
  const bellBtns = () =>
    Object.keys(MODES).map(id => {
      const v = G().best[id],
        b = btn(MODES[id].n, () => start.bells(id));
      b.append(el('small', '', v === undefined ? 'Not played yet' : `${v}  ${st(medalOf(id, v))}`));
      return b;
    });
  function pick() {
    const box = $('#plb'),
      row = el('div', 'pick'),
      bs = bellBtns(),
      said = ['An easy float along the song.', 'Quicker and hectic. Even the fish get restless.'];
    bs.forEach((b, i) => b.insertBefore(el('span', '', said[i]), b.lastChild));
    $('#plt').textContent = GAME.bells.n;
    row.append(...bs);
    box.replaceChildren(el('p', '', GAME.bells.how), row);
    $('#plr').replaceChildren(btn('Back to the swamp', X.close));
    const open = () => row.isConnected && $('#play').classList.contains('on'),
      keys = e => {
        if (!open()) return removeEventListener('keydown', keys, true);
        const k = { ArrowLeft: 0, ArrowUp: 0, ArrowRight: 1, ArrowDown: 1 }[e.code],
          n = { Digit1: 0, Numpad1: 0, Digit2: 1, Numpad2: 1 }[e.code];
        if (n !== undefined && !e.repeat) {
          e.stopPropagation();
          return bs[n].click();
        }
        if (k === undefined) return;
        e.preventDefault();
        e.stopPropagation();
        bs[k].focus();
      };
    X.open('play');
    addEventListener('keydown', keys, true);
    let n = 0;
    const first = () => {
      const b = bs[G().told.bellsAt === 'wild' ? 1 : 0];
      if (!open() || bs.includes(document.activeElement)) return;
      b.focus();
      if (n++ < 60) setTimeout(first, 40);
    };
    first();
  }
  const SITE = 'https://enola-camp.vercel.app';
  function share(q) {
    const what = q.kind === 'night' ? q.h : `${(GAME[q.id] || GAME[q.kind]).n}: ${q.h.toLowerCase()}`,
      b = btn('Share', async () => {
        const d = { title: 'Camp Enola 3D', text: `${what} at Camp Enola. ${stars()} stars so far.`, url: SITE };
        try {
          if (navigator.share) return await navigator.share(d);
          await navigator.clipboard.writeText(`${d.text} ${SITE}`);
          b.textContent = 'Copied';
        } catch (e) {
          if (e.name === 'AbortError') return;
          b.textContent = 'Could not copy';
        }
        setTimeout(() => {
          b.textContent = 'Share';
        }, 1800);
      });
    return b;
  }
  function result(q) {
    const box = $('#plb');
    $('#plt').textContent = q.h;
    box.replaceChildren(el('p', '', q.sub));
    if (q.kind !== 'night') {
      box.append(el('div', 'big', st(q.m)));
      const c = COURSES.find(a => a.id === q.id),
        m = c ? c.medal : GAME[q.id].medal;
      if (q.lost)
        box.append(
          el(
            'p',
            'sm',
            q.kind === 'heap'
              ? 'Tip: shoot while it is stuck or dizzy, and blink when you need a moment. The junk store has a tin of bolts for the slingshot.'
              : q.kind === 'kat'
                ? 'Tip: put a stone between you and its eyes when they start to glow, then bring two sweets at once.'
                : 'Tip: save your blink for when two of them close in, and swerve as soon as the eyes flare.'
          )
        );
      else if (q.m < 3)
        box.append(
          el('p', 'sm', `Next star: ${timed(q.id) ? time(m[q.m]) + ' or faster' : `${m[q.m]} ${GAME[q.id].u}`}.`)
        );
    } else box.append(el('div', 'big', '★'));
    const won = [
      ...GLOWS.filter(g => (g[2] === 'k' ? q.first : g[2] > q.s0 && g[2] <= stars())).map(
        g => `the ${g[1].toLowerCase()} glow`
      ),
      ...(q.s0 < CROWN && stars() >= CROWN ? ['a crown'] : [])
    ];
    if (won.length) box.append(el('p', 'won', `You won ${won.join(' and ')}!`));
    glows(box);
    $('#plr').replaceChildren(
      btn('All games', () => list()),
      btn('Back to the swamp', X.close),
      share(q),
      btn(q.kind === 'night' ? `Start night ${G().nights + 1}` : 'Play again', () => start[q.kind](q.id), 1)
    );
    X.open('play');
  }
  return {
    forty,
    bells,
    get dark() {
      return forty.dark;
    },
    get charge() {
      return run && run.kind === 'forty' && run.blk && !run.won ? run.gave / 8 : -1;
    },
    MARK,
    COURSES,
    start,
    stop,
    tap: bells.tap,
    view: bells.view,
    update,
    draw,
    cells,
    stars,
    list() {
      list();
      X.open('play');
    },
    get run() {
      return run;
    },
    get lock() {
      return lock;
    },
    get quiet() {
      return quiet;
    },
    get speed() {
      return 1 + smooth(boost) * 0.4;
    },
    // a blink can wake a fading lantern, and is rationed during the dare
    blink() {
      if (!run || run.over) return true;
      if (run.kind === 'bells') return false;
      if (X.endless() && run.cool !== undefined) run.cool = 0;
      if (run.kind === 'forty' && !forty.blink(run)) return false;
      if (run.kind === 'kat' && !X.kat.blink(run)) return false;
      if (run.kind === 'heap' && !X.heap().blink(run)) return false;
      if (run.kind === 'dare') {
        if (run.wait > 0) return false;
        if (!run.blinks) {
          snd.no();
          say('No blinks left. Fly higher!', 2);
          return false;
        }
        if (!X.endless()) run.blinks--;
      }
      if (run.kind === 'night' && run.k === 'lamps' && !run.gap)
        for (const q of run.items)
          if (q.l.dim && q.p.distanceTo(me.p) < 6) {
            q.l.dim = 0;
            doneOne();
            break;
          }
      return true;
    },
    bite() {
      if (!run) return false;
      if (run.kind === 'dare') {
        run.hits++;
        run.chain = 0;
        const n = Math.min(5, run.score);
        run.score -= n;
        say(n ? `Snap! ${n} points gone.` : 'Snap!', 2);
        return true;
      }
      return false;
    },
    glow(out) {
      const g = GLOWS.find(a => a[0] === G().glow) || GLOWS[0];
      if (g[3]) return out.setRGB(...g[3]);
      return out.setHSL((X.T() * 0.05) % 1, 0.95, 0.66);
    }
  };
}
