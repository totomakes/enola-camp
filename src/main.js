import { COST as SC } from './sculpt.js';
import * as THREE from 'three';
import { BAR_FIRE } from './buildings.js';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';
import D from './enola.json';
import { Build, S, KIND, rng } from './models.js';
import { YARD } from './yard.js';
import { makeWorld, W0, U, wx, letGo, pack } from './world.js';
import { makeFlags } from './flag.js';
import { makeLife, PERCH, gatorHerd } from './life.js';
import { makeWonder } from './wonder.js';
import { makePlay } from './play.js';
import { makeSound } from './sound.js';
import { makeKeepsakes, PLACES } from './keepsakes.js';
import { makeStash } from './stash.js';
import { makeFort, CARD_FORT, NEEDS } from './fort.js';
import { fence, outside, RING, HEAD } from './fortmap.js';
import { makeJestPlay } from './jestplay.js';
import { placeRides } from './jestrides.js';
import { makeClimb } from './climb.js';
import { POWER, fairOut } from './jestmap.js';
import { MOVED } from './jestmap.js';
import { Q, TOP, STEPS, after, helpings, climb, keeper, distances } from './pace.js';
import { makeTell } from './tell.js';
import { makeReal } from './real.js';
import { makeRelics, RELICS } from './relics.js';
import { beyond, bounds, DEN } from './relicmap.js';
import { makeKids, WHO } from './kids.js';
import { makeKat } from './kat.js';
import { makeRipSign } from './ripsign.js';
import { makeHeap } from './chatarron.js';
import { makeMods } from './mods.js';
import { makeStall, WEAR } from './stall.js';
import { makeTower, TOWER } from './tower.js';
import { makeTowers } from './towers.js';
import { makeCrossing, makeScales, RIVER, SCALES } from './courses.js';
import { makeTreehouse } from './treehouse.js';
import { makeRipio } from './ripio.js';
import { makeFirst } from './first.js';
import { makeJest } from './jest.js';
import { makeFirstQuest } from './firstquest.js';
import { LANES1 } from './firstmap.js';
import { firstOut } from './firstmap.js';
import { makeRipQuest, LORE as RIPLORE } from './ripquest.js';
import { CAMPWAYS } from './ways.js';
import { along, ripioBounds, wayOut, RIP } from './ripiomap.js';
import { TREE, meadow } from './treemap.js';
import { hold, edge } from './edges.js';
import { makeWorldMap } from './worldmap.js';
import { makeGaze } from './gaze.js';
import { makeKart } from './ripkart.js';
import { makeCraneRide } from './craneride.js';
import { makeGinger, RIGS, MADE, COSTK, GARAGE } from './ginger.js';
import { makeFinds, CASES } from './finds.js';
import { makeTinker, PARTS, DOG, STOPS, KEEP, KEEPJ } from './tinker.js';
import { makeExtras } from './extras.js';
import { LOOKS } from './kartlooks.js';
import { BODIES, SLOTS, STATS, slotOf, deal } from './karts.js';
import { makeNights, DRINKS, LIGHTS, DISCS } from './nights.js';
import { makeJunk, JUNK, TIP, KILO } from './junk.js';
import { heap } from './heap.js';
import { makeRadio, TINS } from './radio.js';
import { makeAsks, ASKS } from './asks.js';
import { makeFish } from './fish.js';
import { makeWilds, GEAR, MOSSN, EYEN } from './wilds.js';
import { makeFires, lantern, lampStand, lampGlass, waxCandle, flame, CANDLE, PURPLE } from './fire.js';

const $ = s => document.querySelector(s),
  V = (x, y, z) => new THREE.Vector3(x, y, z),
  clamp = (v, a, b) => Math.max(a, Math.min(b, v)),
  ease = t => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2),
  damp = (k, dt) => 1 - Math.exp(-k * dt);
// ---- loading: work in small bites, and say how far it is
let bite = performance.now(),
  shown = 0;
const LOADT = performance.now();
const tick = async (f, what) => {
  shown = Math.max(shown, f);
  if (performance.now() - bite < 24) return;
  $('#load').style.setProperty('--p', shown);
  $('#prog').setAttribute('aria-valuenow', Math.round(shown * 100));
  $('#begin').textContent = `Loading ${Math.round(shown * 100)}%`;
  $('#what').textContent = what;
  await new Promise(r => {
    const t = setTimeout(r, 80);
    requestAnimationFrame(() => {
      clearTimeout(t);
      setTimeout(r);
    });
  });
  bite = performance.now();
};
const stuck = () => {
  if (document.body.classList.contains('ready')) return;
  $('#what').textContent = 'Something went wrong while loading.';
  const b = $('#begin');
  b.textContent = 'Try again';
  b.disabled = false;
  b.onclick = () => location.reload();
};
addEventListener('error', stuck);
addEventListener('unhandledrejection', stuck);
await tick(0.02, 'Opening the gate');
const calmMotion = matchMedia('(prefers-reduced-motion: reduce)').matches,
  touch = matchMedia('(pointer: coarse)').matches;
let renderer;
try {
  renderer = new THREE.WebGLRenderer({ canvas: $('#view'), powerPreference: 'high-performance' });
} catch (e) {
  $('#nogl').hidden = false;
  throw e;
}
renderer.toneMapping = THREE.AgXToneMapping;
renderer.toneMappingExposure = 1.25;
const scene = new THREE.Scene(),
  cam = new THREE.PerspectiveCamera(58, 1, 0.15, 900);
const W = await makeWorld(scene, D, tick),
  fort = await makeFort({ scene, W, small: touch, tick }),
  snd = makeSound(touch);
// something fetched while you play is made ready off to the side first, so the picture never stops
const compile = async m => {
  const old = renderer.getRenderTarget();
  renderer.setRenderTarget(rt);
  const p = renderer.compileAsync(m, cam, scene).catch(() => {});
  renderer.getContext().flush();
  renderer.setRenderTarget(old);
  await p;
  const seen = new Set();
  m.traverse(o => {
    for (const u of Object.values(o.material?.uniforms || {}))
      if (u.value?.isTexture && u.value.image && !u.value.isRenderTargetTexture) seen.add(u.value);
  });
  for (const t of seen) {
    if (renderer.properties.has(t) && renderer.properties.get(t).__webglTexture) continue;
    renderer.initTexture(t);
    await new Promise(r => setTimeout(r, 30));
  }
};
const relics = makeRelics({ scene, W, renderer, cam, moonD: U.moonD.value, small: touch, compile });
await tick(0.8, 'Casting shadows');
W.keepTops();
if (touch)
  pack(
    scene,
    new Set(
      Object.keys(W.made)
        .filter(k => /^lily/.test(k) || PERCH.test(k.replace(/[~^]$/, '')))
        .flatMap(k => {
          const a = W.made[k].g.geo.attributes;
          return [a.normal, a.lc];
        })
    )
  );
await W.bake(renderer, () => tick(0.82, 'Casting shadows'));
await tick(0.84, 'Casting shadows');
// leaf edges carry see-through values; the finished picture never should
const RICH = { value: 1.45 },
  GRAIN = { value: 1 },
  DOTP = { value: 1 },
  // Film grain, worked out once: even, fine specks with no clumps (every speck is measured against its neighbours), so it never reads as a texture laid over the picture
  FILM = {
    value: (() => {
      const N = 256,
        raw = Float32Array.from({ length: N * N }, Math.random),
        px = new Uint8Array(N * N),
        at = (x, y) => raw[((y + N) % N) * N + ((x + N) % N)];
      for (let y = 0; y < N; y++)
        for (let x = 0; x < N; x++) {
          let near = 0;
          for (let j = -1; j < 2; j++) for (let i = -1; i < 2; i++) near += at(x + i, y + j);
          px[y * N + x] = Math.round(255 * (0.5 + (at(x, y) - near / 9) * 0.55));
        }
      const t = new THREE.DataTexture(px, N, N, THREE.RedFormat);
      t.wrapS = t.wrapT = THREE.RepeatWrapping;
      t.magFilter = t.minFilter = THREE.LinearFilter;
      t.needsUpdate = true;
      return t;
    })()
  },
  solidOut = () => {
    const o = new OutputPass();
    o.uniforms.rich = o.material.uniforms.rich = RICH;
    o.uniforms.time = o.material.uniforms.time = U.time;
    o.uniforms.grain = o.material.uniforms.grain = GRAIN;
    o.uniforms.dotp = o.material.uniforms.dotp = DOTP;
    o.uniforms.film = o.material.uniforms.film = FILM;
    o.material.fragmentShader = o.material.fragmentShader
      .replace('void main()', 'uniform float rich, time, grain, dotp; uniform sampler2D film;\nvoid main()')
      .replace(
        /}\s*$/,
        '{vec3 c = gl_FragColor.rgb; float l = dot(c, vec3(.299, .587, .114)), m = max(c.r, max(c.g, c.b)) - min(c.r, min(c.g, c.b)); c = mix(vec3(l), c, rich * (1. + .25 * (1. - m))); c = mix(c, c * c * (3. - 2. * c), .3); if (grain > 0.) { float y = dot(c, vec3(.299, .587, .114)); c *= mix(vec3(1.), mix(vec3(.9, 1.02, 1.07), vec3(1.06, 1., .9), smoothstep(.08, .62, y)), .8 * grain); vec2 v = vUv - .5; c *= 1. - .5 * grain * smoothstep(.34, .86, length(v * vec2(1.05, 1.))); float t = mod(time * 10., 64.), k = floor(t), f = t - k; f = f * f * (3. - 2. * f); vec2 p = gl_FragCoord.xy / dotp / 256., h = vec2(.7548777, .5698403); float n = mix(texture2D(film, p + floor(256. * fract(k * h)) / 256.).r, texture2D(film, p + floor(256. * fract(mod(k + 1., 64.) * h)) / 256.).r, f) - .5; n /= sqrt(f * f + (1. - f) * (1. - f)); c += n * (.018 + .22 * y * (1. - y)) * grain * vec3(1.04, 1., .95); } gl_FragColor = vec4(clamp(c, 0., 1.), 1.); } }'
      );
    return o;
  };
const rt = new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, samples: 4 }),
  comp = new EffectComposer(renderer, rt),
  bloom = new UnrealBloomPass(new THREE.Vector2(4, 4), 0.42, 0.5, 0.8);
comp.addPass(new RenderPass(scene, cam));
comp.addPass(bloom);
const last1 = solidOut();
last1.needsSwap = false;
comp.addPass(last1); // without the swap one big picture is enough, not two
// the soft glow is worked out at half size: it is blurred anyway, and it is the dearest part of the finish
{
  const full = bloom.setSize.bind(bloom);
  bloom.setSize = (w, h) => full(w / 2, h / 2);
}
const prMax = Math.min(devicePixelRatio || 1, touch ? 2 : 1.75),
  prMin = Math.min(prMax, 1);
let pr = prMin;
function size() {
  const w = innerWidth,
    h = innerHeight;
  cam.aspect = w / h;
  cam.fov = w < h ? 72 : 58;
  cam.updateProjectionMatrix();
  renderer.setPixelRatio(pr);
  renderer.setSize(w, h, false);
  comp.setPixelRatio(pr);
  comp.setSize(w, h);
  DOTP.value = Math.max(1, pr);
  PM.uniforms.px.value = ((h * pr) / Math.tan((cam.fov * Math.PI) / 360)) * 0.5;
}

const real = touch
  ? null
  : makeReal({
      scene,
      cam,
      comp,
      out: last1,
      water: W.water,
      land: W.land,
      points: {
        get value() {
          return PM.uniforms.px.value;
        },
        set value(v) {
          PM.uniforms.px.value = v;
        }
      }
    });
// one step plainer or richer: see pace.js. How far you see and how near leaves are real glide to their new places in the drawing loop
let farTo = STEPS[0].far,
  fadeTo = STEPS[0].fade;
function richness(n, now) {
  const q = STEPS[n];
  Q.level = n;
  const p = prMin + (prMax - prMin) * q.sharp;
  if (Math.abs(p - pr) > 0.01 || now) {
    pr = p;
    size();
  }
  const edges = touch ? Math.min(2, q.edges) : q.edges;
  if (rt.samples !== edges)
    for (const t of new Set([comp.renderTarget1, comp.renderTarget2, rt])) {
      t.samples = edges;
      t.dispose();
    }
  bloom.enabled = q.glow;
  real?.set(q.real, now);
  W.land(n < 2);
  if (touch) U.fine.value.set([2.6, 1.7][n] || 1, n < 2 ? 0.25 : 0);
  farTo = q.far;
  fadeTo = q.fade;
  if (now) {
    Q.far = farTo;
    Q.fade = fadeTo;
  }
}

// ---- what the player has done (kept in this browser)
const KEY = 'enola3d-v1',
  fresh = () => ({
    lan: D.lanterns.map(() => 0),
    ant: 0,
    read: [],
    swarm: 0,
    wake: false,
    done: false,
    pos: null,
    told: {},
    got: 0,
    kept: [],
    nights: 0,
    best: {},
    ghost: {},
    glow: 'warm',
    fort: [0, 0, 0, 0, 0],
    fortOn: 0,
    rip: { b: [0, 0, 0, 0, 0, 0, 0], seen: [], on: [], far: 0 },
    seen: [],
    who: 'kid',
    newkid: 1,
    caps: 0,
    moss: [],
    eyes: [],
    gear: [],
    own: [],
    wear: {},
    fish: {},
    basket: {},
    ate: [],
    tins: [],
    ask: null
  });
let G = fresh();
try {
  const o = JSON.parse(localStorage.getItem(KEY));
  if (o && Array.isArray(o.lan) && o.lan.length === D.lanterns.length) {
    G = { ...fresh(), newkid: 0, ...o };
    // the new kid is there once for everybody; who wants another one picks it again
    if (!G.newkid) ((G.newkid = 1), (G.who = 'kid'));
  }
  if (!G.told.dare30) {
    G.told.dare30 = 1;
    delete G.best.dare;
  }
  if (!G.told.bells4) {
    G.told.bells4 = 1;
    delete G.best.bells;
  }
  if (!G.told.hard46) {
    G.told.hard46 = 1;
    if (G.best.forty !== undefined) {
      G.told.k46 = 1;
      delete G.best.forty;
    }
  }
} catch {}
// the world is built and you are standing in it, behind the title
let woken = false;
const store = () => {
  try {
    // (before you have opened your eyes the last spot still counts)
    G.pos = (playing || !left.p ? me.p : left.p).toArray();
    G.moved = 1;
    if (playing || !G.look) G.look = [me.yaw, me.pitch];
    if (playing) G.ride = kart.on && !kart.race ? [kart.A.x, kart.A.y, kart.A.z, kart.A.h] : null;
    localStorage.setItem(KEY, JSON.stringify(G));
  } catch {}
};
const ANT = 35,
  limit = () =>
    (G.wake ? 50 : 15) + ((G.wear || {}).hat === 'sprout' ? 5 : 0) + ((G.wear || {}).back === 'lantern' ? 8 : 0),
  litN = () => G.lan.filter((v, i) => v >= D.lanterns[i].cost).length,
  isLit = i => G.lan[i] >= D.lanterns[i].cost;

// ---- lanterns, antenna light, memory marks
const basic = c => new THREE.MeshBasicMaterial({ color: c }),
  addB = (b, x, y, z) => {
    const m = new THREE.Mesh(b.finish().geo, W.lit);
    m.position.set(x, y, z);
    m.frustumCulled = touch;
    m.userData.always = true;
    scene.add(m);
    return m;
  };
const lamps = D.lanterns.map((l, i) => {
  const x = wx(l.c),
    z = wx(l.r),
    y = Math.max(0, W.heightAt(x, z)),
    b = new Build(90 + i);
  lampStand(b, i);
  const h = new Build(190 + i),
    hang = new THREE.Group();
  lantern(h); // the lamp swings from the crossbar
  hang.position.set(x, y + 3.02, z);
  hang.add(addB(h, 0, 0, 0));
  scene.add(hang);
  addB(b, x, y, z);
  const core = lampGlass(),
    wick = flame(CANDLE, 0.13, 0.4, 0, -1.19, 0);
  core.position.set(0, -1.03, 0);
  hang.add(wick, core);
  return { ...l, i, p: V(x, y + 1.99, z), core, wick, hang, sx: 0, sz: 0, vx: 0, vz: 0, k: 0, need: l.cost };
});
const mast = W.items.find(o => o.k === 'antenna-mast'),
  topP = V(mast.x, mast.y + 21.4, mast.z),
  topCore = new THREE.Mesh(new THREE.IcosahedronGeometry(0.42, 1), basic('#2a1210'));
topCore.position.copy(topP);
scene.add(topCore);
const beamM = new THREE.ShaderMaterial({
  transparent: true,
  depthWrite: false,
  side: THREE.DoubleSide,
  blending: THREE.AdditiveBlending,
  uniforms: { k: { value: 0 }, time: U.time },
  vertexShader: `varying vec2 q;void main(){q=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  fragmentShader: `uniform float k,time;varying vec2 q;void main(){float a=pow(1.-q.y,1.6)*(.7+.3*sin(q.y*60.-time*5.));gl_FragColor=vec4(vec3(1.,.45,.72)*a*k*.5,1.);}`
});
const beam = new THREE.Mesh(new THREE.CylinderGeometry(1.7, 0.28, 130, 20, 1, true), beamM);
beam.position.copy(topP).add(V(0, 65, 0));
beam.frustumCulled = false;
beam.visible = false;
scene.add(beam);
const mems = D.memories.map((m, i) => {
  const x = wx(m.c),
    z = wx(m.r),
    p = V(x, Math.max(0, W.heightAt(x, z)) + 1.9, z);
  for (let n = 0; n < 14; n++) {
    const q = p.clone();
    if (!W.collide(q, 0.75)) break;
    p.copy(q);
    p.y = Math.max(p.y, 1.3);
  }
  if (m.n === "Enola's Stash") {
    const o = W.items.find(q => q.k === 'stash-bunker');
    if (o) p.set(o.x - 0.2, o.y + 3.7, o.z + 2.7);
  }
  const near = lamps.reduce((a, l) => (l.p.distanceTo(p) < a.p.distanceTo(p) ? l : a));
  return { ...m, i, p, near, k: 0 };
});
const keeps = makeKeepsakes(scene, W, Math.min(8, renderer.capabilities.getMaxAnisotropy()));
{
  const b = W.items.find(o => o.k === 'blaze-bar');
  mems[0].p.set(b.x + 1.6, b.y + 2, b.z + 4.6);
}
const at = k => W.items.find(o => o.k === k),
  bar = at('blaze-bar'),
  paper = at('paper-lanterns'),
  cars = W.items.filter(o => o.k === 'car-sunk'),
  van = at('icecream-van');
const campAt = at('campfire'),
  fire = new THREE.Group();
fire.position.set(bar.x + BAR_FIRE[0], bar.y + 0.85, bar.z + BAR_FIRE[2]);
scene.add(fire);

// ---- everything you can use has purple candles standing beside it. Nothing else in camp burns purple
const VIOLET = new THREE.Color(0.58, 0.2, 1),
  candles = [],
  waxB = Object.assign(new Build(610), { mt: 1 }),
  WICKS = [
    [0, 0.62, 0],
    [0.27, 0.42, 0.1],
    [0.05, 0.3, 0.27]
  ];
for (const [x, y, z] of WICKS) waxCandle(waxB, x, y, z);
const wax = waxB.finish(0.022),
  postB = new Build(611);
postB.cyl(0.42, 0.42, 0.12, '#8d7566', 0.1, -0.06, 0.1, [0, 0, 0], { seg: 9 });
postB.cyl(0.13, 0.17, 3, '#6f5a50', 0.1, -1.6, 0.1, [0, 0, 0], { seg: 7 });
const post = postB.finish(0.03);

// the first firm, level surface straight below a point; leaves do not count
function floorAt(x, y, z) {
  const h = W.below(x, y, z);
  return h.level < 0.93 || y - h.y > 9 ? null : h.y;
}
function candle(p, on, dirs, y0 = p.y + 0.7) {
  let best = null;
  for (const d of dirs) {
    for (const [ang, k] of [
      [0, 1],
      [0.5, 1],
      [-0.5, 1],
      [1.1, 1.1],
      [-1.1, 1.1],
      [2, 1.2],
      [-2, 1.2],
      [3.1, 1.2]
    ]) {
      const a = d[0] + ang,
        x = p.x + Math.sin(a) * d[1] * k,
        z = p.z + Math.cos(a) * d[1] * k,
        hs = [
          [0, 0],
          [0.4, 0],
          [-0.18, 0.3],
          [0.1, -0.2],
          [0.05, 0.42]
        ].map(q => floorAt(x + q[0], y0, z + q[1]));
      if (hs.every(h => h !== null && h > 0.1 && Math.abs(h - hs[0]) < 0.07)) {
        best = [x, Math.max(...hs) - 0.01, z, 0];
        break;
      }
      if (!best && hs.every(h => h === null || h < 0.1) && !W.collide(V(x, 0.7, z), 0.45)) best = [x, 0.42, z, 1];
    }
    if (best && !best[3]) break;
  }
  if (!best) return;
  const g = new THREE.Group();
  g.position.set(best[0], best[1], best[2]);
  g.add(new THREE.Mesh(wax.geo, W.lit));
  if (best[3]) g.add(new THREE.Mesh(post.geo, W.lit));
  const fl = WICKS.map(([x, y, z]) => {
    const f = new THREE.Group();
    f.add(flame(PURPLE, 0.075, 0.27));
    f.position.set(x, y - 0.005, z);
    g.add(f);
    return f;
  });
  scene.add(g);
  candles.push({
    g,
    fl,
    p,
    on,
    at: V(best[0] + 0.1, best[1] + 0.85, best[2] + 0.1),
    post: best[3],
    k: 0,
    f: 0,
    o: Math.random() * 60
  });
}
const starM = basic('#8f5fe0'),
  noteTex = (() => {
    const c = document.createElement('canvas'),
      x = c.getContext('2d'),
      q = rng(77);
    c.width = 256;
    c.height = 328;
    x.fillStyle = '#ddd0ab';
    x.fillRect(0, 0, 256, 328);
    for (let i = 0; i < 46; i++) {
      const a = q() * 256,
        b = q() * 328,
        r = 12 + q() * 60,
        g = x.createRadialGradient(a, b, 0, a, b, r);
      g.addColorStop(0, `rgba(${q() < 0.6 ? '120,84,40' : '255,248,220'},${0.05 + q() * 0.1})`);
      g.addColorStop(1, 'rgba(120,84,40,0)');
      x.fillStyle = g;
      x.fillRect(0, 0, 256, 328);
    }
    const e = x.createLinearGradient(0, 0, 256, 0);
    for (const [t, a] of [
      [0, 0.4],
      [0.08, 0],
      [0.92, 0],
      [1, 0.4]
    ])
      e.addColorStop(t, `rgba(96,62,26,${a})`);
    x.fillStyle = e;
    x.fillRect(0, 0, 256, 328);
    x.fillStyle = 'rgba(90,60,30,.28)';
    x.fillRect(0, 163, 256, 2);
    x.fillStyle = 'rgba(255,250,230,.4)';
    x.fillRect(0, 165, 256, 2);
    x.strokeStyle = '#33291f';
    x.lineWidth = 2.6;
    x.lineCap = x.lineJoin = 'round';
    for (let l = 0; l < 10; l++) {
      let a = 28 + q() * 6;
      const y = 38 + l * 27,
        end = l === 9 ? 130 : 226 - q() * 26;
      while (a < end) {
        const w = 14 + q() * 30;
        x.beginPath();
        x.moveTo(a, y);
        for (let u = 0; u < w && a + u < end; u += 5)
          x.quadraticCurveTo(
            a + u + 2,
            y - (q() < 0.22 ? 15 : 8) * (0.6 + q() * 0.5),
            a + u + 5,
            y + (q() < 0.12 ? 8 : 0)
          );
        x.stroke();
        a += w + 9;
      }
    }
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 8;
    return t;
  })(),
  paperM = new THREE.MeshBasicMaterial({ map: noteTex, side: THREE.DoubleSide });
const pageG = new THREE.PlaneGeometry(0.5, 0.64, 10, 14);
{
  const a = pageG.attributes.position;
  for (let i = 0; i < a.count; i++) {
    const x = a.getX(i),
      y = a.getY(i);
    a.setZ(i, -Math.abs(y) * 0.16 + Math.sin(x * 5 + y * 3) * 0.014 + Math.max(0, x + y - 0.36) * 0.55);
  }
}
// a memory is a small folded note, so it cannot be taken for a firefly
mems.forEach(m => {
  const g = new THREE.Group();
  g.add(new THREE.Mesh(pageG, paperM));
  g.position.copy(m.p);
  scene.add(g);
  m.note = g;
});
// the red button: on what is left of the old tower's top floor. It wakes when the camp does, and pressing it calls Kid 46
const tower = W.items.find(o => o.k === 'old-tower'),
  redAt = V(tower.x, tower.y + 16.42, tower.z - 0.75),
  red = { k: 0, down: 0, t: 0 };
{
  const b = new Build(815);
  b.box(0.86, 0.16, 0.86, '#4a4540', 0, 0.08, 0);
  b.box(0.56, 0.74, 0.56, '#8a8378', 0, 0.52, 0);
  b.box(0.8, 0.16, 0.8, '#e0b23a', 0, 0.95, 0);
  for (const s of [-1, 1])
    for (const i of [-1, 0, 1]) {
      b.box(0.12, 0.17, 0.02, '#2a2522', i * 0.25, 0.95, s * 0.405, [0, 0, 0.5]);
      b.box(0.02, 0.17, 0.12, '#2a2522', s * 0.405, 0.95, i * 0.25, [0.5, 0, 0]);
    }
  b.cyl(0.31, 0.31, 0.07, '#3a3430', 0, 1.06, 0, [0, 0, 0], { seg: 14 });
  addB(b, redAt.x, tower.y + 15.13, redAt.z);
  red.cap = new THREE.Mesh(new THREE.CylinderGeometry(0.23, 0.25, 0.17, 18), basic('#3a0a08'));
  red.cap.position.set(redAt.x, tower.y + 16.29, redAt.z);
  red.y = red.cap.position.y;
  scene.add(red.cap);
}
function press() {
  if (red.t) return;
  if (!G.done) {
    snd.no();
    say('The red button does nothing. Maybe when the whole camp has power.', 5);
    return;
  }
  red.t = 0.9;
  snd.note(0, 0.16, 1.6);
  snd.snap(0.8);
  jolt = 0.6;
  say('Click.', 1.5);
}
function showRed(dt) {
  const on = G.done && !(play.run && play.run.kind === 'forty'),
    b = Math.pow(0.5 + 0.5 * Math.sin(T * 3.2), 2);
  red.k += ((on ? 0.45 + 0.55 * b : 0.05) - red.k) * damp(7, dt);
  red.down += ((red.t ? 1 : 0) - red.down) * damp(red.t ? 16 : 5, dt);
  red.cap.position.y = red.y - red.down * 0.1;
  red.cap.material.color.setRGB(0.16 + red.k * 2.6, 0.02 + red.k * 0.1, 0.02 + red.k * 0.08);
  red.s = (red.s || 0) + ((on && !play.run ? 1 : 0) - (red.s || 0)) * damp(1.6, dt);
  shaft.visible = red.s > 0.01;
  shaftM.uniforms.k.value = red.s * (0.45 + 0.45 * red.k);
  if (on) {
    dot(redAt, 3.4, 1, 0.1, 0.08, 0.55 * red.k);
    if (redAt.distanceTo(me.p) < 26) light(16, redAt, 11, redC, red.k * 1.5);
  }
  if (red.t && (red.t = Math.max(0, red.t - dt)) === 0 && playing && !play.run) play.start.forty();
}
const CREAM = new THREE.Color(1, 0.9, 0.78),
  SOUTH = { 0: 1, 1: 1, 2: 1, 4: 1, 6: 1 },
  wispAt = V(0, -99, 0);
const redC = new THREE.Color(1, 0.08, 0.06),
  shaftM = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    blending: THREE.AdditiveBlending,
    uniforms: { k: { value: 0 } },
    vertexShader: 'varying float y;void main(){y=uv.y;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:
      'uniform float k;varying float y;void main(){gl_FragColor=vec4(vec3(1.,.07,.05)*pow(max(0.,1.-y),1.5)*smoothstep(0.,.12,y)*k,1.);}'
  });
const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.75, 0.2, 13, 16, 1, true), shaftM);
shaft.position.copy(redAt);
shaft.position.y += 6.6;
shaft.renderOrder = 3;
shaft.visible = false;
scene.add(shaft);
// a game spot is a spinning star
const stars3 = [];
const makeCandles = () => {
  for (const k in play.MARK) {
    const sh = new THREE.Shape();
    for (let i = 0; i < 10; i++) {
      const a = (i * Math.PI) / 5 + Math.PI / 2,
        r = i % 2 ? 0.19 : 0.42;
      sh[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r);
    }
    const g = new THREE.ExtrudeGeometry(sh, { depth: 0.12, bevelEnabled: false });
    g.translate(0, 0, -0.06);
    const q = new THREE.Group();
    q.add(new THREE.Mesh(g, starM));
    q.position.copy(play.MARK[k]);
    q.visible = false;
    scene.add(q);
    stars3.push(q);
  }
  const turn = (a, ...r) => r.map(d => [a, d]);
  lamps.forEach(l => candle(l.p, () => (isLit(l.i) ? 0 : 1), [...turn(0, 0.75), ...turn(1.57, 1.5, 1.9)]));
  keeps.forEach(k => candle(k.p, () => (G.kept.includes(k.i) ? 0 : 1), turn(k.g.rotation.y + 0.75, 1.15, 1.5, 1.9)));
  mems.forEach(m => candle(m.p, () => (G.read.includes(m.i) ? 0 : 1), turn(m.i, 0.55, 0.9, 1.4)));
  fort.spots.forEach(s =>
    candle(
      s.p,
      () => (fort.lit(s.i) || fort.early(s) ? 0 : 1),
      turn(s.i === 3 ? 2 : Math.atan2(s.p.x - s.l.x, s.p.z - s.l.z), s.i === 3 ? 2 : 0.8, 1.3, 1.9)
    )
  );
  for (const k in play.MARK) candle(play.MARK[k], () => (G.done ? 1 : 0), turn(1, 0.7, 1.1, 1.6));
};
// flames breathe and flicker; the three nearest candles light what is around them, fading in and out with distance
function showCandles(dt, dk) {
  const hot = focus && focus.p,
    dim = (play.run ? 0.45 : 1) * (1 - dk);
  for (const m of mems) {
    m.note.position.set(m.p.x, m.p.y + Math.sin(T * 1.4 + m.i) * 0.12, m.p.z);
    m.note.rotation.set(0, T * 0.6 + m.i, Math.sin(T * 0.9 + m.i) * 0.12);
  }
  for (const q of stars3) {
    q.visible = G.done && !play.run;
    q.rotation.y = T * 0.9;
  }
  for (const c of candles) {
    c.d = c.at.distanceTo(me.p);
    c.f += ((hot === c.p ? 1 : 0) - c.f) * damp(6, dt);
    c.k += (c.on() * dim - c.k) * damp(2.2, dt);
    const t = T + c.o;
    c.b =
      c.k *
      (0.9 + 0.07 * Math.sin(t * 7.3) + 0.05 * Math.sin(t * 12.7 + 1.3) + 0.04 * Math.sin(t * 3.1)) *
      (1 + c.f * 0.55);
    c.g.visible = c.d < 75;
    if (!c.g.visible) continue;
    c.fl.forEach((f, i) => {
      const w = Math.sin(t * 6.1 + i * 2.4) * 0.5 + Math.sin(t * 10.3 + i) * 0.3;
      f.visible = c.b > 0.03;
      f.scale.set(c.b * (1 + c.f * 0.15), Math.max(0.01, c.b * (1.1 + w * 0.13)), c.b * (1 + c.f * 0.15));
      f.rotation.set(w * 0.09, 0, Math.sin(t * 4.3 + i * 1.7) * 0.1);
    });
  }
  const near = candles.filter(c => c.b > 0.03).sort((a, b) => a.d - b.d),
    lim = near[3] ? Math.min(near[3].d, 34) : 34;
  for (let i = 0; i < 3; i++) {
    const c = near[i];
    light(14 + i, c ? c.at : me.p, 7.5, VIOLET, c ? 2.1 * c.b * THREE.MathUtils.smoothstep(lim - c.d, 0, 4) : 0);
  }
}

// ---- the player: a small firefly
const me = {
  p: V(wx(26.9), 2.6, wx(5.2)),
  v: V(0, 0, 0),
  yaw: Math.atan2(10.4, -13.4),
  pitch: -0.14,
  pace: 0,
  calm: 0,
  blink: 0,
  face: Math.atan2(10.4, -13.4)
};
const gaze = makeGaze(cam, me);
// the crew fort has moved east: whoever fell asleep there wakes up in the same spot of it
if (G.pos && !G.moved && outside(G.pos[0] + MOVED.x, G.pos[2] + MOVED.z) < 3 && G.pos[0] > 54) {
  G.pos[0] += MOVED.x;
  G.pos[2] += MOVED.z;
}
G.moved = 1;
if (G.pos) me.p.fromArray(G.pos);
if (G.look) [me.yaw, me.pitch] = G.look;
const left = { p: G.pos ? me.p.clone() : null, ride: G.ride, t: 0, was: me.p.clone() };
// you: a will-o'-the-wisp. One flame drawn around a bending spine: round and bright below, a wavering tail above that leans away from where you fly
const body = new THREE.Group(),
  BONES = 8,
  spine = Array.from({ length: BONES }, (_, i) => V(0, i * 0.13, 0));
const wispM = new THREE.ShaderMaterial({
  transparent: true,
  depthWrite: false,
  blending: THREE.CustomBlending,
  blendSrc: THREE.OneFactor,
  blendDst: THREE.OneMinusSrcAlphaFactor,
  uniforms: { time: U.time, sp: { value: spine }, tint: { value: new THREE.Color() }, b: { value: 0 } },
  vertexShader: `varying vec2 q;void main(){q=position.xy;vec4 c=modelViewMatrix*vec4(0.,0.,0.,1.);c.xy+=position.xy;gl_Position=projectionMatrix*c;}`,
  fragmentShader: `uniform float time,b;uniform vec3 sp[${BONES}],tint;varying vec2 q;
  float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5);}
  float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
  void main(){float d=9.,at=0.;vec2 a=(mat3(viewMatrix)*sp[0]).xy;float up=clamp(length(q-a)*1.1,0.,1.);
  vec2 p=q+(vec2(n(q*4.5-vec2(0.,time*2.6)),n(q*4.5+vec2(7.,-time*2.6)))-.5)*.26*up;
  for(int i=1;i<${BONES};i++){vec2 e=(mat3(viewMatrix)*sp[i]).xy,v=e-a;float t=clamp(dot(p-a,v)/max(dot(v,v),1e-5),0.,1.),s=(float(i-1)+t)/${BONES - 1}.;float r=.2*pow(1.-s,.85)+.004;float k=length(p-a-v*t)-r*(1.+b*.5);if(k<d){d=k;at=s;}a=e;}
  float px=fwidth(d)*1.2,body=smoothstep(px,-px,d),mid=smoothstep(.0,-.05,d+.035+at*.05),heart=smoothstep(.0,-.05,d+.1+at*.25);
  float glow=exp(-max(d,0.)*7.)*.42*smoothstep(1.35,.7,length(q-vec2(0.,.3)));
  vec3 c=mix(tint*.72,tint*1.25+vec3(.06),mid);c=mix(c,mix(tint,vec3(1.),.8)*1.55,heart);c*=1.+b*1.3;
  float al=body*mix(.92,.5,smoothstep(.35,1.,at));gl_FragColor=vec4(c*al+tint*glow*(1.-body)*(1.+b*2.),al);}`
});
const wisp = new THREE.Mesh(new THREE.PlaneGeometry(3, 3), wispM);
wisp.frustumCulled = false;
wisp.renderOrder = 7;
scene.add(wisp);
const spark = [];
let sparkT = 0;
scene.add(body);

// ---- every point of light: wild ones, your swarm, ones in flight, far embers, drifting motes
const MAX = 1700,
  PG = new THREE.BufferGeometry(),
  pp = new Float32Array(MAX * 3),
  pc = new Float32Array(MAX * 4),
  ps = new Float32Array(MAX);
PG.setAttribute('position', new THREE.BufferAttribute(pp, 3));
PG.setAttribute('col', new THREE.BufferAttribute(pc, 4));
PG.setAttribute('sz', new THREE.BufferAttribute(ps, 1));
const PM = new THREE.ShaderMaterial({
  transparent: true,
  depthWrite: false,
  blending: THREE.AdditiveBlending,
  uniforms: { px: { value: 800 } },
  vertexShader: `uniform float px;attribute vec4 col;attribute float sz;varying vec4 c;void main(){c=col;vec4 p=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*p;gl_PointSize=clamp(sz*px/max(.2,-p.z),1.,300.);}`,
  fragmentShader: `varying vec4 c;void main(){float r=length(gl_PointCoord-.5)*2.;if(r>1.)discard;float g=pow(1.-r,2.6)*.55+smoothstep(.2,.06,r)*1.8;gl_FragColor=vec4(c.rgb*g*c.a,1.);}`
});
const pts = new THREE.Points(PG, PM);
pts.frustumCulled = false;
pts.renderOrder = 5;
scene.add(pts);
let pn = 0;
let dotK = 1;
const dot = (p, s, r, g, b, a) => {
  if (pn >= MAX) return;
  pp[pn * 3] = p.x;
  pp[pn * 3 + 1] = p.y;
  pp[pn * 3 + 2] = p.z;
  pc[pn * 4] = r;
  pc[pn * 4 + 1] = g;
  pc[pn * 4 + 2] = b;
  pc[pn * 4 + 3] = a * dotK;
  ps[pn++] = s;
};
const RIPSPOTS = [
  [6, 24.5],
  [9, 12],
  [14, 29],
  [20, 23.5],
  [23, 13],
  [27, 8],
  [31, 12],
  [26, 32],
  [31, 31],
  [11, 7],
  [15, 21],
  [28, 17]
]
  .map(([c, r]) => [(RIP.x + c * RIP.s) / S + 18, (RIP.z + r * RIP.s) / S + 18])
  .concat(
    [40, 84, 106, 140].map(s => {
      const [x, z] = along(s);
      return [x / S + 18, z / S + 18];
    })
  );
const SPOTS = [
  [12.2, 9],
  [21, 9.4],
  [17.2, 14.4],
  [21, 21],
  [6, 27.5],
  [20, 24],
  [28.5, 28.5],
  [29, 24.4],
  [30, 10.8],
  [24.2, 4.6],
  [10, 24],
  [5, 17],
  [17.5, 4.4],
  [27, 16],
  [24, 31],
  [4, 10],
  [26.4, 9.4],
  [40.2, 30.6],
  [38.2, 24.6],
  [40.4, 36.4],
  [49.4, 37],
  [53.4, 30.6],
  [36.8, 28.2],
  [45.6, 38.6],
  [22, 39.6],
  [27.2, 46.4],
  [17.2, 45.8],
  [22.6, 50.4]
];
const wild = [];
const spotP = i => {
  const [c, r] = SPOTS[i],
    x = wx(c),
    z = wx(r);
  return V(x, Math.max(0, W.heightAt(x, z)), z);
};
function place(w, si) {
  const s = spotP(si);
  w.spot = si;
  w.h.set(s.x + (Math.random() - 0.5) * 7, s.y + 1.1 + Math.random() * 2.6, s.z + (Math.random() - 0.5) * 7);
  W.collide(w.h, 0.5);
  w.p.copy(w.h);
  w.v.set(0, 0, 0);
  w.dead = 0;
  w.a = 0;
  w.scare = 0;
}
SPOTS.forEach((_, i) => {
  for (let k = 0; k < (i === 9 || i === 16 ? 3 : 2); k++) {
    const w = {
      extra: k > 0,
      p: V(0, 0, 0),
      h: V(0, 0, 0),
      v: V(0, 0, 0),
      o: Math.random() * 99,
      a: 0,
      scare: 0,
      dead: 0
    };
    place(w, i);
    if (w.extra && G.done) w.dead = 30;
    wild.push(w);
  }
});
const COST = 3,
  swarm = [],
  fly = [],
  loose = [];
let hush = 0,
  freeing = 0,
  freeT = 0,
  scout = null;
const motes = Array.from({ length: 60 }, () => ({
  p: V((Math.random() - 0.5) * 110, Math.random() * 11, (Math.random() - 0.5) * 110),
  o: Math.random() * 99
}));
const addSwarm = p => swarm.push({ p: p.clone(), v: V(0, 0, 0), o: Math.random() * 99, r: 0.55 + Math.random() * 0.9 });
for (let i = 0; i < G.swarm; i++) addSwarm(me.p);

// ---- cloth flags, and the animals
await tick(0.87, 'Waking the animals');
const flags = makeFlags(scene, W),
  stash = await makeStash(scene, W, rng(4646));
await tick(0.9, 'Waking the animals');
const flagAt = V(0, 4, -12),
  life = makeLife(scene, W, lamps),
  wonder = makeWonder({ scene, W, me, snd, dot, small: touch });
let jolt = 0;
const far = d => clamp(1 - d / 26, 0, 1),
  herd = {
    me: me.p,
    yaw: 0,
    pace: 0,
    hunt: false,
    fierce: false,
    rage: 0,
    guard: null,
    on(what, g) {
      if (what === 'stalk') {
        snd.growl(far(Math.hypot(g.x - me.p.x, g.z - me.p.z)));
        once(
          'stalk',
          touch
            ? 'Something is moving in the water. Fly higher, or tap Blink to dazzle it.'
            : 'Something is moving in the water. Fly higher, or press Q to dazzle it.',
          6
        );
      } else if (what === 'rear') snd.growl(1);
      else if (what === 'miss') snd.snap(0.6);
      else if (what === 'bite') {
        snd.snap(1);
        jolt = 1;
        me.v.x += Math.sin(g.yaw) * 9;
        me.v.z += Math.cos(g.yaw) * 9;
        me.v.y += 6;
        if (play.bite()) return;
        const n = spill(3);
        if (G.told.bite) say(`Snap! ${n} of your lights got away.`, 3);
        else once('bite', `The gator scared off ${n} of your lights. They only reach you when you fly low.`, 6);
      } else if (what === 'croak') snd.croak(far(g.d));
      else if (what === 'plip') snd.splash(far(g.d) * 0.35);
      else if (what === 'plop') snd.splash(far(g.d) * 0.6);
      else if (what === 'flap') snd.flap(far(g.d));
      else if (what === 'hoot') snd.hoot(far(g.d));
      else if (what === 'blinked') {
        snd.hoot(far(g.d) * 0.5);
        once('owl', 'The owl blinked back.', 4);
      }
    }
  };

// ---- the kids, the relics and the kat
// a hard knock shakes some of your lights loose
function spill(k) {
  const n = Math.min(k, swarm.length);
  for (let i = 0; i < n; i++) {
    const s = swarm.shift();
    loose.push({
      p: s.p,
      v: V((Math.random() - 0.5) * 9, 2 + Math.random() * 3, (Math.random() - 0.5) * 9),
      t: 0,
      o: Math.random() * 9
    });
  }
  G.swarm = swarm.length;
  giving = null;
  hud();
  store();
  return n;
}
let tugs = 0; // how often you have pulled: keys, or the stick changing its mind
const kids = makeKids({
    worn: () => (G.wear || {}).body,
    scene,
    W,
    compile,
    step: (f, v, run) => {
      if (!playing) return;
      const k =
        kids.st.wade > 0.08
          ? 'water'
          : W.boards.at(f.wx, f.wz) > W.heightAt(f.wx, f.wz) + 0.04 || f.wy > W.heightAt(f.wx, f.wz) + 0.15
            ? 'wood'
            : 'earth';
      snd.step(k, Math.min(1, 0.35 + v * 0.07));
      if (k === 'water') {
        life.ripple(f.wx, f.wz, 0.7 + run * 0.5, 1.1);
        if (run > 0.5) life.ripple(f.wx, f.wz, 1.3, 1.6);
      }
    }
  }),
  kat = makeKat({
    war: () =>
      play.run && play.run.kind === 'heap' && !play.run.over ? 0.45 + 0.55 * Math.min(1, (play.run.fed || 0) / 9) : 0,
    more: () => (G.rip && G.rip.junk && G.rip.junk.includes('tape') ? 1 : 0) + (stall.is('pan') ? 1 : 0),
    scene,
    W,
    snd,
    me,
    say: (...a) => say(...a),
    T: () => T,
    touch,
    compile,
    fling: v => {
      me.v.y = v;
      kids.fling(v);
    },
    tugs: () => tugs,
    held: f => {
      kids.fling(0);
      kids.face = f;
    },
    jolt: () => {
      jolt = 1;
    },
    nudge: k => {
      jolt = Math.max(jolt, k);
    },
    spill: k => spill(k),
    run: () => (play.run && play.run.kind === 'kat' && !play.run.over ? play.run : null),
    calm: () =>
      !!cine ||
      fort.inside(me.p) ||
      (!play.run && relics.by.vend && Math.hypot(me.p.x - relics.by.vend.x, me.p.z - relics.by.vend.z) < 7) ||
      stall.is('kat') ||
      (stall.is('flip') && me.pace < 0.08),
    love: () => stall.is('kat'),
    told: () => {
      const o = G.told.hunt;
      G.told.hunt = 1;
      store();
      return o;
    }
  });
relics.wire({ snd, me, sugar: () => once('rush', 'Sugar rush! You are quick for a while.', 4) });
relics.jolt = v => {
  jolt = Math.max(jolt, v);
};
const be = async id => {
  const ok = await kids.be(id);
  if (ok) {
    G.who = id;
    if (playing) {
      store();
      kids.wave();
      snd.chord([2, 5, 7], 0.05, 0.08);
      if (kids.on)
        once(
          'kid',
          touch
            ? 'Up jumps, hold it to glide. Hold Sling to aim. Your notebook is on the map.'
            : 'Space jumps, hold it to glide. Hold V or the left mouse button for the slingshot. N opens your notebook.',
          8
        );
    }
  } else if (kids.id !== id) say('That one could not be fetched. Check your connection and try again.', 5);
  showWho();
  return ok;
};
// ---- games and night rounds
const play = makePlay({
  tape: () => (G.rip && G.rip.junk && G.rip.junk.includes('tape') ? 1 : 0) + (stall.is('pan') ? 1 : 0),
  book: () => [
    `Mosslings: ${(G.moss || []).length} of ${MOSSN}. Painted eyes: ${(G.eyes || []).length} of ${EYEN}. Bottle caps: ${G.caps || 0}.`,
    'Something small hides wherever the forest looks arranged: a ring of toadstools, a pinwheel, a glowing stump. Smash pots and hit painted eyes with the slingshot, then spend the caps at the Burukatz machine.'
  ],
  kat,
  heap: () => chat,
  note: at => kids.act('note', { at }),
  prize: first => {
    wilds.pay(chat.S.p.clone().setY(chat.S.p.y + 3), first ? 120 : 30);
    if (first) {
      junk.state().glove = 1;
      later = {
        t: 6,
        f: () => say('It hands you its magnet, folded into a glove. Scrap comes to you from further away now.', 7)
      };
    }
  },
  bent: () => mods.bent(),
  endless: () => mods.M.blinks,
  scene,
  W,
  snd,
  me,
  life,
  lamps,
  body,
  herd,
  touch,
  fire: fire.position,
  G: () => G,
  T: () => T,
  say: (...a) => say(...a),
  store: () => store(),
  hud: () => hud(),
  topP,
  cam,
  live: () => playing && !panel && !cine,
  calm: calmMotion,
  eye: () => cam.position,
  busy: () => busy(),
  filming: () => !!cine,
  shot: c => {
    giving = null;
    cine = c;
  },
  unspin: () => {
    if (cine && cine.spin)
      cine = { t: 2.6, d: 3.6, from: cam.position.clone(), look: V(0, 2, 0), hold: cam.position.clone() };
  },
  jolt: () => {
    jolt = 1;
  },
  open: id => open(id),
  close: () => closePanel(),
  shed: n => {
    let k = 0;
    for (; k < n && swarm.length; k++) {
      const s = swarm.shift();
      loose.push({
        p: s.p,
        v: V((Math.random() - 0.5) * 5, 2.4 + Math.random() * 1.6, (Math.random() - 0.5) * 5),
        t: 0,
        o: Math.random() * 9,
        soft: 1
      });
    }
    if (k) {
      G.swarm = swarm.length;
      store();
      hud();
    }
    return k;
  },
  home: () => {
    keys.clear();
  },
  snap: () => {
    gaze.cut();
  },
  lockMouse: () => {
    if (touch) return;
    try {
      const q = cv.requestPointerLock && cv.requestPointerLock();
      q && q.catch && q.catch(() => {});
    } catch {}
  }
});
const fires = makeFires({
  scene,
  W,
  me,
  snd,
  small: touch,
  G: () => G,
  T: () => T,
  say: (...a) => say(...a),
  store: () => store(),
  hud: () => hud(),
  run: () => play.run || (busy() ? BUSY : null),
  lit: () => litN(),
  peek: () => play.forty.peek(),
  breakdown: () => play.start.forty(),
  call: p => {
    let n = 0;
    for (const w of wild)
      if (!w.dead && w.p.distanceTo(p) < 24) {
        w.call = 5;
        w.scare = 0;
        hush = 0;
        n++;
      }
    return n;
  },
  spots: [
    { n: 'the Blaze Bar', at: V(bar.x + BAR_FIRE[0], bar.y + 0.16, bar.z + BAR_FIRE[2]) },
    { n: 'the antenna', at: V(campAt.x, campAt.y + 0.1, campAt.z) }
  ]
});
const rip = makeRipio({
  scene,
  W,
  renderer,
  cam,
  small: touch,
  compile,
  moonD: U.moonD.value,
  me,
  keep: /[?&]keep/.test(location.search),
  keeps: () =>
    rq.lore
      .map(l => [l.p.x, l.p.z])
      .concat(
        CASES.filter(c => c[5]).map(c => c[1]),
        KEEP
      )
      .concat(kart.TR.P.filter((_, i) => i % 3 === 0).map(p => [p.x, p.z]))
      .concat(
        RIPLORE.filter(l => typeof l[4][0] === 'number').map(l => {
          const [x, z, a] = along(l[4][0]);
          return [x + Math.cos(a) * 3 * l[4][1], z - Math.sin(a) * 3 * l[4][1]];
        })
      ),
  furnish: o => rq.furnish(o),
  ready: () => {
    // the yard's flag is real cloth, like the others
    flags.add('ripio', V(63.07, W.heightAt(63, 116.9) + 4.45, 116.9), 2.7, 1.5, 3.1);
    for (const q of RIPSPOTS) {
      SPOTS.push(q);
      for (let k = 0; k < 2; k++) {
        const w = {
          extra: false,
          p: V(0, 0, 0),
          h: V(0, 0, 0),
          v: V(0, 0, 0),
          o: Math.random() * 99,
          a: 0,
          scare: 0,
          dead: 0,
          home: SPOTS.length - 1
        };
        place(w, w.home);
        wild.push(w);
      }
    }
  }
});
const first = makeFirst({
  scene,
  W,
  renderer,
  cam,
  small: touch,
  compile,
  moonD: U.moonD.value,
  keep: /[?&]keep/.test(location.search),
  // what there is to do in it is made further down, long before anybody walks there
  keeps: () => camp1.keeps(),
  furnish: o => camp1.furnish(o),
  grown: () => camp1.grown()
});
// the robot head, the crew's lights and the hanging scales, on the map of the carnival they lie next to
const headOn = (x, P, disc, name) => {
  const [a, b] = P(HEAD);
  x.save();
  x.translate(a, b);
  x.rotate(-HEAD.a);
  x.fillStyle = '#c94a3a';
  x.strokeStyle = '#efe4cd';
  x.lineWidth = 3;
  x.beginPath();
  x.moveTo(-17, 12);
  x.lineTo(-46, -18);
  x.lineTo(-20, -8);
  x.lineTo(-14, -28);
  x.lineTo(-4, -12);
  x.lineTo(12, -12);
  x.lineTo(20, -26);
  x.lineTo(22, -6);
  x.lineTo(34, -8);
  x.lineTo(17, 12);
  x.lineTo(0, 24);
  x.closePath();
  x.fill();
  x.stroke();
  if (G.fortOn) {
    x.fillStyle = '#ffd38a';
    x.beginPath();
    x.arc(7, 6, 4.5, 0, 7);
    x.fill();
  }
  x.restore();
  for (const s of fort.spots) disc(s.l, s.i === 4 ? 8 : 6, fort.lit(s.i) ? '#ffc45e' : '#141d21', '#ffc45e');
  name(HEAD, 'Robot head', -40);
};
const JMID = V(210, 1, 100),
  near3 = (p, r) => cam.position.distanceToSquared(p) < r * r;
// the rides of Jesterday, once they stand
let fair = null;
const jest = makeJest({
  goal: () => fair?.goal(),
  rides: async (jest, rest, fast) => {
    const was = Build.lite;
    Build.lite = touch;
    const things = await placeRides({ W, mat: W.lit, small: touch }, jest, rest, fast);
    Build.lite = was;
    climbs.push(makeClimb(climbX, { ...things['big-top'].course, on: () => jest.ready }));
    fair = makeJestPlay(
      {
        ...climbX,
        woke: id => {
          jest.glow.wake(id);
        },
        pop: p => wilds.burst(p),
        card: (L, n, m, k) => showLore(L, n, m, k)
      },
      { POWER: POWER.filter(p => things[p.id]), things, out: fairOut }
    );
    fair.restore();
    jest.glow.set(fair.state.on, fair.state.air);
  },
  marks: headOn,
  keeps: () => KEEPJ,
  scene,
  W,
  renderer,
  cam,
  small: touch,
  compile,
  moonD: U.moonD.value,
  keep: /[?&]keep/.test(location.search),
  me,
  snd,
  G: () => G,
  say: (...a) => say(...a),
  store: () => store(),
  hud: () => hud()
});
const fortX = {
  me,
  snd,
  G: () => G,
  T: () => T,
  say: (...a) => say(...a),
  once: (...a) => once(...a),
  store: () => store(),
  hud: () => hud(),
  jolt: () => {
    jolt = 1;
  },
  cine: c => {
    giving = null;
    cine = c;
  },
  card: () => showFort()
};
fort.wire(fortX);
// ---- the slingshot and the mosslings
const older = new Set();
scene.traverse(o => older.add(o));
const stall = makeStall({ scene, W, snd, me, kids, small: touch, G: () => G, hidden: () => hidden() }),
  hidden = () => [
    ...wilds.list.filter(m => !(G.moss || []).includes(m.i)).map(m => ({ p: m.p, moss: 1 })),
    ...wilds.eyes.map((e, i) => ({ p: e.p, i })).filter(e => !(G.eyes || []).includes(e.i)),
    ...keeps.filter(k => !G.kept.includes(k.i)),
    ...mems.filter(m => !G.read.includes(m.i))
  ];
const aimD = V(),
  wilds = makeWilds({
    bolts: () => junk.use('bolts'),
    kit: id => junk.use(id),
    hands: () => fishing.on || kart.on || cab.on || !!kids.seat || !!asks.carrying,
    lost: () => finds.marks(),
    twice: () => stall.is('crown') || fishing.has('caps') || nights.has('luck'),
    extra: () => stall.is('chain'),
    paint: () => stall.is('paint'),
    busy: () => fishing.on,
    tell: t => asks.tell(t),
    scene,
    W,
    snd,
    me,
    kids,
    touch,
    small: touch,
    G: () => G,
    camp: campAt,
    say: (...a) => say(...a),
    store: () => store(),
    hud: () => hud(),
    eye: () => cam.position,
    dir: () => cam.getWorldDirection(aimD),
    free: () =>
      playing &&
      !panel &&
      !cine &&
      !play.lock &&
      !tour &&
      !viewing &&
      !mods.M.ghost &&
      !fishing.on &&
      !kart.on &&
      !cab.on &&
      (!play.run || /night|kat|forty|heap/.test(play.run.kind)),
    // what else a seed can hit
    ping: k => {
      if (k === 'tin') snd.tink(1);
      else if (k === 'chime') snd.chord([4, 7, 9, 6], 0.05, 0.07);
      else if (k === 'soft') snd.flap(0.35);
      else if (k === 'tree') {
        snd.step('wood', 1);
        snd.rustle(1);
      } else {
        snd.step('wood', 1.4);
        snd.clunk(0.35);
      }
    },
    shed: p => life.shed(p),
    gain: n => gain(n),
    *marks(ember) {
      for (const [p, r, k, act, o] of life.marks())
        yield [
          p,
          r,
          () => {
            const at = p.clone();
            act();
            ({
              owl: () => {
                snd.hoot(1);
                snd.flap(1);
                once('sowl', 'The owl takes off, and drops what it was sitting on.', 4);
              },
              heron: () => snd.flap(1),
              frog: () => snd.croak(1),
              turtle: () => {
                snd.step('wood', 1.6);
                snd.tink(0.4);
                once('sturtle', 'Tok. It pulls its head in and waits for you to grow up.', 4);
              },
              snake: () => snd.splash(0.6),
              duck: () => snd.quack(1),
              bat: () => {
                snd.scatter();
                snd.flap(0.5);
              }
            })[k]();
            wilds.treat(o, at, 1, k === 'owl' ? 3 : k === 'bat' ? 3 : 1);
          },
          o
        ];
      for (const w of wild)
        if (!w.dead)
          yield [
            w.p,
            0.4,
            () => {
              w.scare = 1.4;
              snd.scatter();
            }
          ];
      yield* rq.marks();
      if (fair && jest.ready) yield* fair.marks();
      yield* nights.marks();
      for (const l of lamps)
        yield [
          l.p,
          0.55,
          () => {
            l.vx += (Math.random() - 0.5) * 5;
            l.vz += (Math.random() - 0.5) * 5;
            snd.note(l.i, 0.1, 1.6);
            if (!isLit(l.i) && ember && swarm.length) {
              const s = swarm.shift();
              G.swarm = swarm.length;
              fly.push({ a: s.p.clone(), p: s.p.clone(), t: 0, o: s.o, f: { lamp: l, p: l.p } });
              hud();
            }
          }
        ];
      if (ember)
        for (const f of fires.fires)
          if (fires.low(f) && swarm.length)
            yield [
              f.p,
              1,
              () => {
                const s = swarm.shift();
                G.swarm = swarm.length;
                fly.push({ a: s.p.clone(), p: s.p.clone(), t: 0, o: s.o, f: { fire: f, p: f.p } });
                hud();
              }
            ];
      for (const g of life.gators)
        if (g.y > -0.8)
          yield [
            t3.set(g.x, Math.max(0.1, g.y + 0.25), g.z),
            1.1,
            () => {
              life.dazzle(t3.set(g.x, 0, g.z), 2);
              snd.splash(0.7);
              once('sgator', 'Thump. It went under.', 2.5);
            }
          ];
      if (play.run && play.run.kind === 'forty')
        for (const s of play.forty.shades)
          if (s.on)
            yield [
              s.p,
              1.3,
              () => {
                s.stun = s.fear = 3.4;
                s.mode = '';
                s.t = 0;
                s.cd = 1.4;
                snd.scatter();
              }
            ];
      const v = relics.by.vend;
      if (v && v.u)
        yield [
          t3.set(v.x, 4, v.z),
          2.4,
          () => {
            jolt = Math.max(jolt, 0.25);
            snd.coin(0.6);
            if (v.work <= 0) {
              v.many = 0;
              v.work = 2.4;
            }
          }
        ];
      yield* kat.marks();
      yield* chat.marks();
    },
    // whatever lives close to where it lands hears it
    near(p, hit, wet) {
      if (wet) {
        life.ripple(p.x, p.z, 1.3, 1.6);
        snd.splash(0.35);
      } else if (!hit) snd.step(W.heightAt(p.x, p.z) > p.y - 0.15 ? 'earth' : 'wood', 0.8);
      const h = life.startle(p, 5);
      if (h.duck) snd.quack(0.8);
      if (h.frog) snd.croak(0.6);
      if (h.heron) snd.flap(0.5);
      for (const w of wild) if (!w.dead && w.p.distanceTo(p) < 3) w.scare = 0.8;
    }
  });
const fishing = makeFish({
  scene,
  W,
  snd,
  me,
  kids,
  face: a => gaze.face(a),
  small: touch,
  touch,
  G: () => G,
  say: (...a) => say(...a),
  store: () => store(),
  dress: () => dress(),
  pay: wilds.pay,
  hand: wilds.hand,
  ripple: (x, z) => life.ripple(x, z, 1, 1.3),
  tell: t => asks.tell(t),
  caught: (id, cm) => asks.caught(id, cm),
  stick: () => ({
    x:
      (keys.has('KeyD') || keys.has('ArrowRight') ? 1 : 0) -
      (keys.has('KeyA') || keys.has('ArrowLeft') ? 1 : 0) +
      stick.x,
    y: (keys.has('KeyS') || keys.has('ArrowDown') ? 1 : 0) - (keys.has('KeyW') || keys.has('ArrowUp') ? 1 : 0) + stick.y
  }),
  free: () => playing && !panel && !cine && !play.lock && !play.run && !mods.M.ghost
});
const FM = PLACES.findIndex(p => p[0] === 'burukat-radio'),
  giantOf = id => {
    const o = relics.by[id];
    return o && { x: o.p.x || o.x, z: o.p.z || o.z, r: (o.r || 4) + 2.5, n: RELICS[id].n };
  };
const asks = makeAsks({
  scene,
  W,
  snd,
  me,
  kids,
  small: touch,
  G: () => G,
  say: (...a) => say(...a),
  store: () => store(),
  pay: wilds.pay,
  hand: wilds.hand,
  total: MOSSN,
  eyes: EYEN,
  giant: giantOf
});
const vanish = makeTower({
  scene,
  W,
  snd,
  me,
  kids,
  small: touch,
  G: () => G,
  say: (...a) => say(...a),
  store: () => store(),
  pay: wilds.pay,
  tell: t => asks.tell(t),
  now: () => Date.now(),
  live: () => playing,
  keep: () => stall.is('buruka'),
  call: () => {
    for (const w of wild)
      if (!w.dead && w.p.distanceTo(me.p) < 40) {
        w.call = 6;
        w.scare = 0;
      }
  }
});
Build.lite = touch;
const climbX = {
    scene,
    W,
    snd,
    me,
    kids,
    G: () => G,
    say: (...a) => say(...a),
    store: () => store(),
    pay: wilds.pay,
    tell: t => asks.tell(t),
    jolt: v => (jolt = Math.max(jolt, v)),
    ripple: (x, z, s, l) => life.ripple(x, z, s, l),
    own: id => {
      if (!(G.own ||= []).includes(id)) G.own.push(id);
    }
  },
  climbs = makeTowers(climbX, Build);
const crossing = makeCrossing(climbX, Build, gatorHerd);
climbs.push(crossing, makeScales(climbX, Build));
Build.lite = false;
const rq = makeRipQuest(
  {
    ...climbX,
    climbs,
    small: touch,
    hud: () => hud(),
    jump: () => keys.has('Space') || up > 0,
    cine: c => {
      giving = null;
      cine = c;
    },
    later: (t, f) => {
      later = { t, f };
    },
    card: (L, n, m) => showLore(L, n, m)
  },
  rip
);
const junk = makeJunk(
  {
    ...climbX,
    glove: () => !!(G.rip && G.rip.glove) && !(G.off || []).includes('glove'),
    sack: () => stall.is('satchel'),
    hud: () => hud(),
    small: touch,
    riding: () => kart.on,
    shop: () => showJunk(),
    pop: p => wilds.burst(p)
  },
  rip
);
const kart = makeKart(
    {
      ...climbX,
      part: id => junk.use(id),
      shy: () => junk.shy > 5,
      help: () => mods.M.assist,
      small: touch,
      touch,
      hud: () => hud(),
      once: (...a) => once(...a),
      bent: () => mods.bent(),
      snap: () => {
        const f = $('#fade');
        f.classList.remove('go');
        void f.offsetWidth;
        f.classList.add('go');
        gaze.cut();
      },
      turnTo: a => gaze.face(a)
    },
    rip
  ),
  seatO = { p: V(), q: new THREE.Quaternion(), st: 0 };
let wideK = 0,
  padK = 0,
  juiceK = -1;
const clamp01 = v => Math.max(0, Math.min(1, v));
const ginger = makeGinger(
  {
    ...climbX,
    small: touch,
    shop: () => showGinger(),
    later: (t, f) => {
      later = { t, f };
    }
  },
  rip,
  kart
);
const finds = makeFinds(
  { ...climbX, small: touch, model: id => stall.model(id), give: id => give(id), goggles: () => stall.is('goggles') },
  rip
);
const tinker = makeTinker(
  {
    ...climbX,
    small: touch,
    shop: () => showBench(),
    once: (...a) => once(...a),
    jest: () => jest,
    stops: () => showStops(),
    busy: () =>
      kart.on ||
      cab.on ||
      !!(play.run && !play.run.over) ||
      !!cine ||
      house.clock !== null ||
      climbs.some(c => c.clock !== null && c.clock !== undefined)
  },
  rip,
  junk,
  finds
);
const nightX = {
    ...climbX,
    small: touch,
    touch,
    hud: () => hud(),
    jump: () => keys.has('Space') || up > 0,
    pop: p => wilds.burst(p),
    model: id => stall.model(id),
    open: () => !!panel,
    // what the record player makes room for: the kat's music, a game with music of its own, the hand radio
    loud: () => Math.max(kat.song.on, play.run ? 0.8 : 0, radio.on ? 0.35 + 0.5 * radio.sig : 0),
    dress: () => {},
    shop: k => ({ bar: showBar, slings: showSlings, packs: showPacks, lights: showLights, discs: showDiscs })[k](),
    again: () => {},
    dream: i => {
      const l = rq.lore.find(o => o.id === 'd' + i);
      if (l) rq.read(l);
    }
  },
  nights = makeNights(nightX, rip, junk);
// features that live on their own in src/extras
const cab = makeCraneRide({ ...climbX, small: touch, touch, bent: () => mods.bent() }, rip);
const extras = makeExtras({
  ...climbX,
  rip,
  small: touch,
  touch,
  hud: () => hud(),
  panel: redo => panelKit(redo),
  openPanel: title => {
    $('#plt').textContent = title;
    if (panel !== 'play') open('play');
  },
  closePanel: () => closePanel(),
  saved: id => ((G.extra ||= {})[id] ||= {}),
  go: (x, z) => mods0.go(V(x, W.heightAt(x, z) + 2.4, z), V(x, W.heightAt(x, z) + 1.5, z - 4), 0)
});
const camp1 = makeFirstQuest(
  {
    ...climbX,
    flags,
    climbs,
    small: touch,
    touch,
    hud: () => hud(),
    px: () => PM.uniforms.px.value,
    jump: () => keys.has('Space') || up > 0,
    bent: () => mods.bent(),
    pop: p => wilds.burst(p),
    model: id => stall.model(id),
    open: () => !!panel,
    dress: () => dress(),
    give: id => give(id),
    is: id => stall.is(id),
    more: n => mods0.more(n),
    cook: () => showCook(),
    wardrobe: () => showWear(),
    card: (L, n, m, t) => showLore(L, n, m, t),
    panel: redo => panelKit(redo),
    openPanel: title => {
      $('#plt').textContent = title;
      if (panel !== 'play') open('play');
    },
    closePanel: () => closePanel()
  },
  first
);
const ripSign = makeRipSign({ scene, W, small: touch }, rip),
  chat = makeHeap({
    ...climbX,
    small: touch,
    T: () => T,
    fling: v => {
      me.v.y = v;
      kids.fling(v);
    },
    power: () => junk.power,
    lives: () => junk.lives + (stall.is('pan') ? 1 : 0),
    run: () => (play.run && play.run.kind === 'heap' && !play.run.over ? play.run : null),
    begin: () => play.start.heap(),
    yard: () => rip.ready,
    film: () => !!cine,
    keeps: 0
  });
const TREEOFF = 'enola-tree-off',
  house = await makeTreehouse({
    scene,
    W,
    snd,
    me,
    kids,
    compile,
    small: touch,
    G: () => G,
    say: (...a) => say(...a),
    store: () => store(),
    pay: wilds.pay,
    call: () => {
      for (const w of wild)
        if (!w.dead && w.p.distanceTo(me.p) < 30) {
          w.call = 6;
          w.scare = 0;
        }
    }
  });
try {
  if (localStorage.getItem(TREEOFF)) house.set(false);
} catch {}
// Enola's pile of caps holds you, and lets you take a handful
const pile = stash && { x: stash.at.x - 0.15, y: stash.at.y - 2.2, z: stash.at.z - 0.35 };
if (pile)
  W.extra.push((x, y, z) => {
    const a = x - pile.x,
      b = z - pile.z;
    if (Math.abs(a) > 4 || Math.abs(b) > 4.5) return -99;
    const h = heap(a, b);
    return h > -0.5 && pile.y + h <= y ? pile.y + h : -99;
  });
const onPile = () =>
    pile &&
    Math.abs(me.p.x - pile.x) < 2.15 &&
    Math.abs(me.p.z - pile.z) < 1.95 &&
    me.p.y - (kids.on ? kids.floor : 0.5) > pile.y + 2.9 &&
    me.p.y < pile.y + 7,
  handful = () => {
    G.caps = (G.caps || 0) + 50;
    gain(50);
    snd.coin(0.6);
    wilds.burst(tmp.copy(me.p).setY(me.p.y - 0.6), 10, 0.7);
    hud();
    store();
  };
const radio = makeRadio({
  scene,
  W,
  snd,
  me,
  kids,
  small: touch,
  G: () => G,
  say: (...a) => say(...a),
  store: () => store(),
  pay: wilds.pay,
  hand: wilds.hand,
  tell: t => asks.tell(t),
  owns: () => G.kept.includes(FM),
  tower: () => vanish.signal()
});
if (touch)
  pack(
    {
      traverse: f => {
        const mine = [];
        scene.traverse(o => {
          if (!older.has(o)) mine.push(o);
        });
        mine.forEach(f);
      }
    },
    new Set()
  );
older.clear();
const mk2 = (t, c, x) => {
  const e = document.createElement(t);
  if (c) e.className = c;
  if (x !== undefined) e.textContent = x;
  return e;
};
function showAsks() {
  asks.fill();
  const box = $('#plb'),
    L = asks.list();
  $('#plt').textContent = 'The mosslings want something';
  box.replaceChildren(
    mk2(
      'p',
      '',
      L.length
        ? `They all talk at once. You have done ${asks.count} of ${asks.total} favours.`
        : 'They want nothing today. They just like that you came.'
    )
  );
  for (const { a, n } of L) {
    const d = mk2('div', 'gm'),
      t = mk2('div'),
      r = mk2('div', 'gb');
    t.append(mk2('h3', '', a[4]), mk2('p', '', `\u201c${a[3]}\u201d ${a[5]} caps.`));
    if (a[1] === 'berry') {
      const b = mk2('button', 'b hot', asks.carrying ? 'You are carrying one' : 'Take the berry');
      b.disabled = !kids.on || !!asks.carrying;
      b.onclick = () => {
        closePanel();
        asks.take(a[0]);
      };
      r.append(b);
    } else r.append(mk2('span', 'by', `${n} of ${a[2]}`));
    d.append(t, r);
    box.append(d);
  }
  const b = mk2('button', 'b hot', 'Back to the swamp');
  b.onclick = closePanel;
  $('#plr').replaceChildren(b);
  store();
  open('play');
}
function showBook() {
  const box = $('#plb'),
    sec = (h, lines) => {
      const d = mk2('div', 'nb');
      d.append(mk2('h3', '', h), ...lines.map(l => mk2('p', '', l)));
      return d;
    },
    F = fishing.FISH,
    f = G.fish || {},
    T2 = G.tins || [],
    own = WEAR.filter(w => stall.has(w[0]));
  $('#plt').textContent = 'The camp notebook';
  box.replaceChildren(
    sec('Favours for the mosslings', [
      ...asks.list().map(({ a, n }) => `${a[4]}${a[2] > 1 ? ` (${n} of ${a[2]})` : ''}.`),
      (G.moss || []).length
        ? `Done: ${asks.count} of ${asks.total}. They sit by the campfire under the antenna.`
        : 'Find your first mossling. Look wherever the forest seems arranged.'
    ]),
    sec(`Hidden things`, [
      `Mosslings: ${(G.moss || []).length} of ${MOSSN}. Painted eyes: ${(G.eyes || []).length} of ${EYEN}. Memories: ${G.read.length} of ${mems.length}. Keepsakes: ${G.kept.length} of ${keeps.length}. Relics: ${G.seen.length} of ${relics.list.length}.`
    ]),
    sec(`Fish: ${Object.keys(f).length} of ${fishing.KINDS.length}`, [
      ...fishing.KINDS.filter(k => f[k]).map(
        k => `${F[k].n}: best ${f[k].best} cm. ${F[k].dish}: ${F[k].say.toLowerCase()}.`
      ),
      ...(Object.keys(f).length < fishing.KINDS.length
        ? ['There are shapes in the water you have not met yet. Stand at the edge, look at the water and cast a line.']
        : [])
    ]),
    sec(
      `Tins: ${T2.length} of ${TINS.length}`,
      T2.length
        ? T2.map(i => `\u201c${TINS[i][2]}\u201d`)
        : [
            G.kept.includes(FM)
              ? `${touch ? 'Tap Radio' : 'Press T'} and turn slowly until the hiss becomes a song.`
              : 'Burukat FM plays by the Blaze Bar. Somebody left a hand radio there.'
          ]
    ),
    sec('The Vanishing Tower', [
      vanish.here
        ? 'It is standing in the relic field right now.'
        : G.told.tower
          ? `Gone again. It should be back in about ${vanish.next()} min.`
          : 'Somebody swears there is a tower in the relic field. There is only grass.',
      ...(G.best?.tower !== undefined ? [`Your fastest climb: ${G.best.tower} s.`] : [])
    ]),
    sec(
      'The bus that never ran',
      tinker.runs()
        ? [
            'It runs. Get on at any stop, or ring for it.',
            tinker.has('dog')
              ? 'The dog likes the roof best.'
              : 'The workbench still has table legs left over. They look like a dog.'
          ]
        : [
            `It stands by the path, just before Ripio, and it is missing ${PARTS.length - (G.rip?.fit || []).length} ${PARTS.length - (G.rip?.fit || []).length === 1 ? 'part' : 'parts'}.`,
            'There is a workbench across from Ginger\u2019s garage.'
          ]
    ),
    sec('The First Camp', camp1.book()),
    sec('Jesterday', jest.book()),
    sec('Who sells what', [
      'Sprite\u2019s stall in the relic field: masks and hats. The Burukatz machine: tricks for the slingshot and for your feet.',
      ...(G.first?.far
        ? [
            'In the First Camp: Pocket at GOODNEEDS has marshmallows, glow powder and news of lost cubes, Relish puts one topping on a hot dog, and the market buys fish and swaps scrap.'
          ]
        : []),
      ...(G.told?.ripio || G.rip?.junk || rip.ready
        ? [
            'In Ripio: the junk store buys scrap and sells tape, Packs sews things to carry, Slings has bolts and the tin game, the mango stand pours drinks, the cat\u2019s counter changes the bulbs, and Ginger builds karts.'
          ]
        : [])
    ]),
    sec(
      `Records: ${nights.st().discs.length} of ${DISCS.length}`,
      nights.hints().length ? nights.hints() : ['All six are home.']
    ),
    sec(
      `Lost suitcases: ${finds.n} of ${CASES.length}`,
      finds.n === CASES.length
        ? ['All of them found, and everything in them fits.']
        : ['Kids lose things. Listen for a small bell, and look for a glint.', ...finds.hints()]
    ),
    sec(`Wardrobe: ${own.length} of ${WEAR.filter(w => stall.fits(w[0])).length}`, [
      own.length
        ? own.map(w => w[2]).join(', ') + '.'
        : 'Sprite\u2019s mask stall stands in the relic field. Bring bottle caps.'
    ])
  );
  const b = mk2('button', 'b hot', 'Back to the swamp');
  b.onclick = closePanel;
  $('#plr').replaceChildren(b);
  if (panel !== 'play') open('play');
  $('#play').scrollTop = 0;
}
$('#nbb').onclick = () => {
  closePanel();
  setTimeout(showBook, 60);
};
$('#tune').onclick = () => radio.toggle();
function showCook() {
  const el = (t, c, x) => {
      const e = document.createElement(t);
      if (c) e.className = c;
      if (x !== undefined) e.textContent = x;
      return e;
    },
    box = $('#plb'),
    F = fishing.FISH;
  $('#plt').textContent = 'The fish fry';
  box.replaceChildren(el('p', '', 'One good bonfire, and whatever is in the basket. Each dish lasts two minutes.'));
  for (const [id, n] of fishing.basket()) {
    const d = el('div', 'gm'),
      t = el('div'),
      r = el('div', 'gb'),
      b = el('button', 'b hot', 'Cook and eat');
    t.append(el('h3', '', F[id].dish), el('p', '', `${F[id].say}. ${n} in the basket.`));
    b.onclick = () => {
      closePanel();
      fishing.eat(id);
      kids.act('eat');
      hud();
    };
    r.append(b);
    d.append(t, r);
    box.append(d);
  }
  const b = el('button', 'b', 'Back to the swamp');
  b.onclick = closePanel;
  $('#plr').replaceChildren(b);
  open('play');
}
// what you own can be put away and taken out again, whenever you like
const isOff = id => (G.off || []).includes(id),
  flipOff = id => {
    G.off = isOff(id) ? G.off.filter(k => k !== id) : [...(G.off || []), id];
    if (!isOff(id)) alone(id);
    snd.clunk(0.5);
    kart.fresh();
    dress();
  };
// two things cannot sit in the same place on a kart: the new one goes on, the other one waits
function alone(id) {
  const S = SLOTS.find(q => q[0] === slotOf(id));
  if (!S) return;
  const rest = S[2].map(q => q[0]).filter(k => k !== id);
  G.off = [
    ...new Set([
      ...(G.off || []).filter(k => k !== id),
      ...rest.filter(k => junk.has(k) || ginger.rig(k) || ginger.gear(k))
    ])
  ];
}
// which kart you drive: one of Ginger's bodies, the juice kart as she painted it, or just the juice kart
function takeKart(id) {
  const s = ginger.st();
  s.body = BODIES[id] ? id : 0;
  if (!s.body) s.plain = id === 'plain' ? 1 : 0;
  snd.clunk(0.7);
  ginger.bring();
  kart.fresh();
}
function myThings() {
  const r = G.rip || {},
    list = [],
    add = (title, id, n, how, on, f) => list.push({ title, id, n, how, on, f });
  for (const [id, slot, n, how] of WEAR)
    if (stall.has(id))
      add('Clothes', id, n, how, stall.wears(id), () => {
        stall.toggle(id);
        dress();
      });
  const gear = (title, id, n, how) => add(title, id, n, how, !isOff(id), () => flipOff(id));
  for (const [id, n, how] of GEAR) if (wilds.own(id)) gear(id === 'spring' ? 'Clothes' : 'Slingshot', id, n, how);
  for (const [id, n, how, , where] of JUNK)
    if (junk.has(id)) gear(where === 'kart' ? 'Kart' : where === 'slings' ? 'Slingshot' : 'Pockets', id, n, how);
  if (r.glove) gear('Pockets', 'glove', 'Magnet glove', 'Scrap comes to you from further away.');
  const who = kids.on ? kids.kid?.fit || kids.id : 'wisp';
  if (ginger.has(who))
    add('Kart', 'look', LOOKS[who].n, LOOKS[who].p, !ginger.st().plain && !ginger.st().body, () =>
      takeKart(ginger.st().plain || ginger.st().body ? who : 'plain')
    );
  for (const id in BODIES)
    if (ginger.has(id))
      add('Kart', id, BODIES[id].n, BODIES[id].p, ginger.st().body === id, () =>
        takeKart(ginger.st().body === id ? (ginger.st().plain ? 'plain' : who) : id)
      );
  for (const [, , L] of SLOTS)
    for (const [id, n, how] of L) if (n && ginger.gear(id)) gear('Kart', id, n, `${how} ${deal(id)}.`);
  for (const [id, n, how] of RIGS) if (ginger.rig(id)) gear('Kart', id, n, how);
  for (const [id, n, how] of DOG) if (tinker.has(id)) gear('The dog', id, n, how);
  return list;
}
function showMine() {
  const { el, btn, box, row, again } = panelKit(showMine),
    L = myThings();
  $('#plt').textContent = 'My things';
  box.replaceChildren(
    el(
      'p',
      '',
      L.length
        ? 'Everything you own. Put on what you want, and take off what you do not.'
        : 'Nothing yet. Look for lost suitcases, or buy something from the kids who sell things.'
    )
  );
  for (const title of ['Clothes', 'Pockets', 'Slingshot', 'Kart', 'The dog']) {
    const S = L.filter(o => o.title === title);
    if (!S.length) continue;
    box.append(el('h3', 'wg', title));
    for (const o of S)
      row(
        o.n,
        o.how,
        btn(
          o.id === 'dog' ? (o.on ? 'Send it home' : 'Call it') : o.on ? 'Take it off' : 'Put it on',
          () => {
            o.f();
            again();
          },
          true,
          !o.on
        )
      );
  }
  $('#plr').replaceChildren(btn('Done', closePanel, true));
  if (panel !== 'play') open('play');
  $('#play').classList.add('side');
}
const t3 = V(),
  dress = () => {
    kids.gear.spring =
      (stall.is('feather') ? 1.3 : 1) *
      (wilds.own('spring') && !isOff('spring') ? 2 : 1) *
      (fishing.has('jump') || nights.has('jump') ? 1.5 : 1) *
      (camp1.has('relish') ? 1.35 : 1);
    kids.gear.cloak = stall.is('moth') ? 1 : 0;
    kids.gear.twice = stall.is('rocket') ? 1 : 0;
    kids.gear.hover = stall.is('propeller') ? 1 : 0;
  };
nightX.dress = dress;
dress();
// something new: it goes on, and it says what it does
const give = id => {
  const w = WEAR.find(o => o[0] === id);
  stall.put(id);
  dress();
  kids.act('equip');
  store();
  hud();
  say(`${w[2]}! ${w[3]}${kids.on ? '' : ' It is cut for a kid.'}`, 7);
};
// dressing up: the panel goes to one side and you turn slowly in front of it
let fit = null;
function showWear() {
  const el = (t, c, x) => {
      const e = document.createElement(t);
      if (c) e.className = c;
      if (x !== undefined) e.textContent = x;
      return e;
    },
    box = $('#plb'),
    top = $('#play').scrollTop;
  $('#plt').textContent = 'Sprite\u2019s mask stall';
  box.replaceChildren(
    el(
      'p',
      '',
      kids.on
        ? `Road signs cut into faces, hung up to dry. Nobody is here, but there is a jar for caps. You have ${G.caps || 0}. Most of the rest is lying about somewhere: the notebook has hints.`
        : 'Everything here is cut for a kid. Press Y, choose a kid, and come back.'
    )
  );
  const kind = w => (stall.has(w[0]) ? 0 : w[4] ? 1 : 2);
  let group = -1;
  for (const w of WEAR.filter(w => stall.fits(w[0])).sort((a, b) => kind(a) - kind(b))) {
    const [id, slot, n, how, cost, lock] = w;
    if (kind(w) !== group) {
      group = kind(w);
      box.append(el('h3', 'wg', ['Yours', 'For sale here', 'Still out there'][group]));
    }
    const d = el('div', 'gm'),
      t = el('div'),
      r = el('div', 'gb'),
      has = stall.has(id),
      on = stall.wears(id),
      b = el(
        'button',
        'b' + (on || (!has && (G.caps || 0) >= cost) ? ' hot' : ''),
        has ? (on ? 'Take it off' : 'Wear it') : `${cost} caps`
      );
    b.disabled = !kids.on || (!has && (G.caps || 0) < cost);
    b.onclick = () => {
      if (!stall.has(id)) {
        if ((G.caps || 0) < cost) return;
        G.caps -= cost;
        (G.own ||= []).push(id);
        snd.coin(1);
      }
      snd.chord([3, 5, 8], 0.06, 0.07);
      stall.toggle(id);
      kids.act('equip');
      dress();
      store();
      hud();
      const i = [...box.querySelectorAll('button')].indexOf(b);
      showWear();
      box.querySelectorAll('button')[i]?.focus();
    };
    t.append(el('h3', '', n), el('p', '', how));
    r.append(b);
    if (!has && !cost) {
      b.textContent = lock;
      b.disabled = true;
    }
    d.append(t, r);
    box.append(d);
  }
  {
    const b = el('button', 'b hot', 'Back to the swamp');
    b.onclick = closePanel;
    $('#plr').replaceChildren(b);
  }
  if (panel !== 'play') open('play');
  $('#play').classList.add('side');
  $('#play').scrollTop = top;
  if (!fit) fit = { t: 0 };
}
// the machine takes caps, and gives you something for them
function showShop() {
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
    },
    box = $('#plb');
  $('#plt').textContent = 'The Burukatz machine';
  box.replaceChildren(
    el('p', '', `You have ${G.caps || 0} bottle caps. Pots, painted eyes and mosslings give you more.`)
  );
  for (const [id, n, how, cost] of GEAR) {
    const d = el('div', 'gm'),
      t = el('div'),
      r = el('div', 'gb'),
      has = wilds.own(id),
      b = btn(
        has ? (isOff(id) ? 'Put it on' : 'Take it off') : `${cost} caps`,
        () => {
          if (wilds.own(id)) {
            flipOff(id);
            store();
            return showShop();
          }
          if ((G.caps || 0) < cost) return;
          G.caps -= cost;
          (G.gear ||= []).push(id);
          dress();
          if (id !== 'spring') wilds.parade();
          snd.coin(1);
          snd.chord([2, 5, 7, 9], 0.08, 0.08);
          store();
          hud();
          showShop();
        },
        has ? isOff(id) : (G.caps || 0) >= cost
      );
    b.disabled = !has && (G.caps || 0) < cost;
    t.append(el('h3', '', n), el('p', '', how));
    r.append(b);
    d.append(t, r);
    box.append(d);
  }
  const d = el('div', 'gm'),
    t = el('div'),
    r = el('div', 'gb');
  t.append(
    el('h3', '', 'Shake it'),
    el('p', '', 'Every sweet inside rattles. Something big out there knows that sound.')
  );
  r.append(
    btn('Shake the machine', () => {
      closePanel();
      relics.shake(() => play.start.kat());
    })
  );
  d.append(t, r);
  box.append(d);
  $('#plr').replaceChildren(btn('Back to the swamp', closePanel, 1));
  if (panel !== 'play') open('play');
}
// the junk store: it buys everything, and sells what holds you together
function showJunk() {
  const { el, btn, box, row, again } = panelKit(showJunk),
    s = junk.state(),
    caps = () => G.caps || 0;
  $('#plt').textContent = 'The junk store';
  box.replaceChildren(
    el(
      'p',
      '',
      `The till looks you over, pocket by pocket. You have ${caps()} bottle caps${s.scrap ? ` and ${s.scrap} ${s.scrap === 1 ? 'piece' : 'pieces'} of scrap` : ''}.`
    ),
    el(
      'p',
      'by',
      'Packs is next door. Slings is down in the corner, and cold drinks are at the mango stand. Kart parts only at Ginger\u2019s.'
    )
  );
  row(
    'Sell your scrap',
    `Gears, springs and bolts with a gold star over them, all over the yard and on the map. ${KILO} caps a piece.`,
    btn(
      s.scrap ? `Sell ${s.scrap} for ${s.scrap * KILO} caps` : 'Nothing to weigh',
      () => {
        G.caps = caps() + s.scrap * KILO;
        s.scrap = 0;
        junk.sold();
        again();
      },
      s.scrap > 0
    )
  );
  const lost = nights.lost(finds.marks());
  row(
    'Ask the till',
    'It sees every pocket in town. It sends up a light over the closest lost thing.',
    btn(
      lost ? `${TIP} caps` : 'Nothing is lost',
      () => {
        if (caps() < TIP || !lost) return;
        G.caps -= TIP;
        junk.sold();
        nights.point(lost);
        store();
        hud();
        closePanel();
      },
      !!lost && caps() >= TIP
    )
  );
  forSale('junk', row, btn, again);
  $('#plr').replaceChildren(btn('Back to the yard', closePanel, true));
  if (panel !== 'play') open('play');
  $('#play').classList.add('side');
}
function forSale(where, row, btn, again) {
  const s = junk.state();
  for (const [id, n, how, cost, at] of JUNK) {
    if (at !== where) continue;
    const has = junk.has(id),
      k = where === 'kart',
      own = () => (k ? s.scrap : G.caps || 0);
    row(
      n,
      how,
      btn(
        has ? (isOff(id) ? 'Put it on' : 'Take it off') : `${cost} ${k ? 'scrap' : 'caps'}`,
        () => {
          if (junk.has(id)) {
            flipOff(id);
            return again();
          }
          if (own() < cost) return;
          k ? (s.scrap -= cost) : (G.caps -= cost);
          s.junk.push(id);
          if (where === 'slings') wilds.parade();
          if (k) alone(id);
          if (k) kart.fresh();
          junk.sold();
          snd.chord([2, 5, 7, 9], 0.08, 0.08);
          again();
        },
        has || own() >= cost,
        has ? isOff(id) : own() >= cost
      )
    );
  }
}
const sideShop = btn => {
    $('#plr').replaceChildren(btn('Back to the yard', closePanel, true));
    if (panel !== 'play') open('play');
    $('#play').classList.add('side');
  },
  capLine = () => `You have ${G.caps || 0} bottle caps.`;
// the mango stand: everything in a cup, and nothing lasts
function showBar() {
  const { el, btn, box, row, again } = panelKit(showBar);
  $('#plt').textContent = 'The mango stand';
  box.replaceChildren(el('p', '', `One cup at a time. ${capLine()}`));
  for (const [id, n, how, cost, t] of DRINKS) {
    const on = nights.has(id);
    row(
      n,
      `${how} ${t} seconds.`,
      btn(
        on ? `${nights.left} s left` : `${cost} caps`,
        () => {
          if ((G.caps || 0) < cost || nights.has(id)) return;
          G.caps -= cost;
          snd.coin(1);
          nights.drink(id);
          store();
          hud();
          closePanel();
        },
        kids.on && !on && (G.caps || 0) >= cost
      )
    );
  }
  if (!kids.on) box.append(el('p', 'by', 'Only the kids can drink. Press Y and choose one.'));
  sideShop(btn);
}
// slings: what flies, and something to fire it at
function showSlings() {
  const { el, btn, box, row, again } = panelKit(showSlings),
    b = junk.state().tins || 0;
  $('#plt').textContent = 'Slings';
  box.replaceChildren(el('p', '', `Everything here leaves your hand fast. ${capLine()}`));
  row(
    'Ten tins',
    `Knock down ten in ${25} seconds. ${b ? `Your best is ${b}.` : 'The prize is a record.'}`,
    btn(
      'Play',
      () => {
        closePanel();
        nights.start();
      },
      kids.on
    )
  );
  forSale('slings', row, btn, again);
  if (!kids.on) box.append(el('p', 'by', 'You need a kid\u2019s hands for this. Press Y and choose one.'));
  sideShop(btn);
}
// packs: three things a kid can carry, made out of scrap
function showPacks() {
  const { el, btn, box, row, again } = panelKit(showPacks),
    s = junk.state(),
    bits = s.scrap;
  $('#plt').textContent = 'Packs';
  box.replaceChildren(
    el(
      'p',
      '',
      bits
        ? `Everything is sewn from scrap, and paid in it. You have ${bits} ${bits === 1 ? 'piece' : 'pieces'}.`
        : 'Everything is sewn from scrap, and paid in it. Look for the gold stars all over the yard, or open the map.'
    )
  );
  for (const [id, cost] of MADE) {
    const w = WEAR.find(o => o[0] === id),
      has = stall.has(id),
      on = stall.is(id);
    row(
      w[2],
      w[3],
      btn(
        has ? (on ? 'Take it off' : 'Wear it') : `${cost} scrap`,
        () => {
          if (stall.has(id)) {
            stall.toggle(id);
            dress();
            again();
            return;
          }
          if (s.scrap < cost) return;
          s.scrap -= cost;
          snd.clunk(0.8);
          closePanel();
          give(id);
        },
        kids.on && (has || bits >= cost),
        !on
      )
    );
  }
  sideShop(btn);
}
// the counter under the big house: the cat knows about light
function showLights() {
  const { el, btn, box, row, again } = panelKit(showLights),
    s = nights.st();
  $('#plt').textContent = 'The cat\u2019s counter';
  box.replaceChildren(el('p', '', `The cat looks after every bulb in Ripio, and only that. ${capLine()}`));
  for (const [id, n, cost, how] of LIGHTS) {
    const has = !cost || s.bulbs.includes(id),
      on = s.bulb === id;
    row(
      n,
      how,
      btn(
        on ? 'Burning now' : has ? 'Light them' : `${cost} caps`,
        () => {
          if (!has) {
            if ((G.caps || 0) < cost) return;
            G.caps -= cost;
            snd.coin(1);
          }
          nights.lights(id);
          again();
        },
        !on && (has || (G.caps || 0) >= cost)
      )
    );
  }
  sideShop(btn);
}
function showDiscs() {
  const { el, btn, box, row, again } = panelKit(showDiscs),
    s = nights.st(),
    now = nights.playing;
  $('#plt').textContent = 'The pink player';
  box.replaceChildren(
    el(
      'p',
      '',
      s.discs.length === DISCS.length
        ? 'All six are home. The whole yard can hear it.'
        : `${s.discs.length} of ${DISCS.length} records are home. The bulbs in the yard move with the music.`
    )
  );
  DISCS.forEach((d, i) => {
    const has = s.discs.includes(i),
      on = now && now.i === i;
    row(
      has ? d[0] : 'An empty sleeve',
      has ? d[3] : d[2],
      btn(
        has ? (on ? 'Stop' : 'Play') : 'Lost',
        () => {
          on ? nights.hush() : nights.play(i);
          if (on) again();
          else closePanel();
        },
        has,
        !on
      )
    );
  });
  sideShop(btn);
}
let stand = null;
// Ginger's garage: scrap in, a kart of your own out
function showGinger(line) {
  const el = (t, c, x) => {
      const e = document.createElement(t);
      if (c) e.className = c;
      if (x !== undefined) e.textContent = x;
      return e;
    },
    btn = (x, f, ok, hot = ok) => {
      const b = el('button', 'b' + (hot ? ' hot' : ''), x);
      b.onclick = f;
      b.disabled = !ok;
      return b;
    },
    box = $('#plb'),
    s = ginger.st(),
    bits = junk.state().scrap,
    me1 = kids.on ? kids.kid?.fit || kids.id : 'wisp',
    word = line || ginger.hello(),
    redo = () => {
      store();
      hud();
      const t = $('#play').scrollTop;
      showGinger(word);
      $('#play').scrollTop = t;
    },
    row = (h, p, b) => {
      const d = el('div', 'gm'),
        t = el('div'),
        r = el('div', 'gb');
      t.append(el('h3', '', h), el('p', '', p));
      r.append(b);
      d.append(t, r);
      box.append(d);
    };
  $('#plt').textContent = 'Ginger\u2019s garage';
  box.replaceChildren(
    el('p', '', `\u201c${word}\u201d`),
    el(
      'p',
      '',
      bits
        ? `You have ${bits} ${bits === 1 ? 'piece' : 'pieces'} of scrap. She builds karts, she takes scrap, and that is all.`
        : 'She only takes scrap. Look for the gold stars all over the yard, or open the map.'
    )
  );
  const pay = n => {
    junk.state().scrap -= n;
    snd.tink(1);
  };
  // four bars: how it drives
  const bars = (v, n) => {
      const d = el('div', 'kb');
      if (n) d.append(el('b', '', n));
      STATS.forEach(([, name], i) => {
        const t = el('span', '', name),
          m = el('i');
        m.style.setProperty('--v', Math.round((v[i] / 8) * 100) + '%');
        m.setAttribute('role', 'img');
        m.setAttribute('aria-label', `${name} ${Math.round(v[i])} of 8`);
        d.append(t, m);
      });
      return d;
    },
    now = s.body && ginger.has(s.body) ? s.body : ginger.has(me1) && !s.plain ? me1 : 'plain',
    name = now === 'plain' ? 'The juice kart' : (BODIES[now] || LOOKS[now]).n,
    under = x => box.lastChild.firstChild.append(x);
  box.append(bars(kart.bars(), `${name}, as it stands`));
  box.append(el('h3', 'wg', 'Karts'));
  row(
    'The juice kart',
    'The crate that started it. Good at everything, best at nothing.',
    btn(now === 'plain' ? 'You drive this' : 'Drive this one', () => (takeKart('plain'), redo()), now !== 'plain')
  );
  under(bars(kart.bars('plain')));
  for (const id of [me1, ...Object.keys(BODIES), ...['cat', 'fox', 'gas', 'wisp'].filter(k => k !== me1)]) {
    const B = BODIES[id],
      L = B || LOOKS[id],
      has = ginger.has(id),
      cost = B ? B.cost : COSTK;
    row(
      L.n,
      B ? L.p : id === me1 ? `The juice kart, done up for you. ${L.p}` : L.p,
      !B && id !== me1
        ? btn(has ? `Waits for ${L.who}` : `For ${L.who}`, () => {}, false)
        : has
          ? btn(now === id ? 'You drive this' : 'Drive this one', () => (takeKart(id), redo()), now !== id)
          : btn(
              `${cost} scrap`,
              () => {
                if (junk.state().scrap < cost || ginger.has(id)) return;
                pay(cost);
                closePanel();
                ginger.make(id);
                store();
                hud();
              },
              bits >= cost
            )
    );
    if (B || id === me1) under(bars(kart.bars(id)));
  }
  box.append(el('h3', 'wg', 'Parts'), el('p', 'sm', 'They fit every kart. One in each place.'));
  for (const [slot, title, L] of SLOTS) {
    box.append(el('h4', 'ks', title));
    for (const [id, n0, how0, cost0] of L) {
      const old = JUNK.find(q => q[0] === id) || RIGS.find(q => q[0] === id),
        [, n, how, cost] = n0 ? [id, n0, how0, cost0] : old,
        own = () => junk.has(id) || ginger.rig(id) || ginger.gear(id),
        has = own(),
        on = has && !isOff(id);
      row(
        n,
        how,
        btn(
          has ? (on ? 'Take it off' : 'Put it on') : `${cost} scrap`,
          () => {
            if (own()) flipOff(id);
            else {
              if (junk.state().scrap < cost) return;
              pay(cost);
              if (JUNK.includes(old)) junk.state().junk.push(id);
              ginger.bolt(id);
              alone(id);
              kart.fresh();
            }
            ginger.bring();
            redo();
          },
          has || bits >= cost,
          has ? !on : bits >= cost
        )
      );
      if (deal(id)) under(el('p', 'sm', deal(id)));
    }
  }
  $('#plr').replaceChildren(btn('Back to the yard', closePanel, true));
  if (!stand && ginger.bring()) stand = { t: 0 };
  if (panel !== 'play') open('play');
  $('#play').classList.add('side');
}
// the workbench and the bus
const panelKit = redo => {
  const el = (t, c, x) => {
      const e = document.createElement(t);
      if (c) e.className = c;
      if (x !== undefined) e.textContent = x;
      return e;
    },
    btn = (x, f, ok, hot = ok) => {
      const b = el('button', 'b' + (hot ? ' hot' : ''), x);
      b.onclick = f;
      b.disabled = !ok;
      return b;
    },
    box = $('#plb');
  return {
    el,
    btn,
    box,
    again: () => {
      store();
      hud();
      const t = $('#play').scrollTop;
      redo();
      $('#play').scrollTop = t;
    },
    row: (h, p, b) => {
      const d = el('div', 'gm'),
        t = el('div'),
        r = el('div', 'gb');
      t.append(el('h3', '', h), el('p', '', p));
      r.append(b);
      d.append(t, r);
      box.append(d);
    }
  };
};
function showBench() {
  const { el, btn, box, row, again } = panelKit(showBench),
    bits = tinker.st().scrap;
  $('#plt').textContent = 'The workbench';
  box.replaceChildren(
    el('p', '', 'Everybody uses it. Nobody puts anything back.'),
    el(
      'p',
      '',
      bits
        ? `You have ${bits} ${bits === 1 ? 'piece' : 'pieces'} of scrap.`
        : 'You need scrap. Look for the gold stars all over the yard, or open the map.'
    )
  );
  const list = (title, L, done) => {
    box.append(el('h3', 'wg', title));
    for (const [id, n, how, cost] of L) {
      const has = tinker.has(id),
        wait = L === DOG && id !== 'dog' && !tinker.has('dog');
      row(
        n,
        how,
        btn(
          has ? done(id) : wait ? 'Dog first' : `${cost} scrap`,
          () => {
            if (tinker.has(id) || tinker.st().scrap < cost) return;
            tinker.make(id, cost);
            if (id === 'dog') {
              store();
              hud();
              closePanel();
            } else again();
          },
          !has && !wait && bits >= cost
        )
      );
    }
  };
  list('The dog', DOG, id => (id === 'dog' ? 'Made' : 'On the dog'));
  list('The bus that never ran', PARTS, id => (tinker.fitted(id) ? 'On the bus' : 'Made. Take it to the bus'));
  $('#plr').replaceChildren(btn('Back to the yard', closePanel, true));
  if (panel !== 'play') open('play');
  $('#play').classList.add('side');
}
function showStops() {
  const { el, btn, box, row } = panelKit(showStops);
  $('#plt').textContent = 'The bus';
  box.replaceChildren(el('p', '', 'Passengers ride on the roof. Hold on to something.'));
  STOPS.forEach(([n], i) => {
    const here = tinker.C.at === i;
    row(
      n,
      here
        ? 'You are here.'
        : i === 3 || i === 6
          ? 'East, past the river.'
          : i && i < 4
            ? 'Back towards camp.'
            : 'Out among the cars.',
      btn(
        here ? 'Here' : 'Ride',
        () => {
          closePanel();
          tinker.ride(i, (p, look) => mods0.go(p, look, 0));
        },
        !here
      )
    );
  });
  $('#plr').replaceChildren(btn('Stay here', closePanel, true));
  if (panel !== 'play') open('play');
  $('#play').classList.add('side');
}
// ---- the workshop behind Y
const OWN = 'enola3d-own',
  all = a => a.map((_, i) => i),
  lampsOn = () => {
    G.lan = D.lanterns.map(l => l.cost);
    G.wake = true;
    G.told.caught = G.told.call = 1;
  },
  QUESTS = [
    ['Everything in the First Camp', () => camp1.all()],
    ['Light every lantern', lampsOn],
    [
      'Wake the antenna',
      () => {
        lampsOn();
        G.ant = ANT;
        G.done = true;
        G.told.play = 1;
      }
    ],
    [
      'Find every memory',
      () => {
        G.read = all(mems);
      }
    ],
    [
      'Find every keepsake',
      () => {
        G.kept = all(keeps);
      }
    ],
    [
      'Power the robot',
      () => {
        G.fort = NEEDS.slice();
        G.fortOn = 1;
      }
    ],
    [
      'See every relic',
      () => {
        G.seen = relics.list.map(o => o.id);
      }
    ],
    [
      'Beat Chatarr\u00f3n',
      () => {
        G.told.heap = G.told.heapWon = 1;
        G.best.heap ??= 200;
        junk.state().glove = 1;
      }
    ],
    [
      'Light up Ripio',
      () => {
        rq.state().b = rq.COST.slice();
        rq.state().on = [0, 1, 2, 3];
        rq.state().far = 1;
      }
    ],
    ['Everything', () => QUESTS.slice(1, 8).forEach(q => q[1]())]
  ];
const refort = () => {
    fort.reset();
    fort.wire(fortX);
  },
  setSwarm = n => {
    while (swarm.length > n) swarm.pop();
    while (swarm.length < n)
      addSwarm(me.p.clone().add(V((Math.random() - 0.5) * 3, Math.random() * 2, (Math.random() - 0.5) * 3)));
    G.swarm = swarm.length;
  };
const SLIM = touch && Math.min(innerWidth, innerHeight) < 620;
const mods0 = {
    touch,
    sound: flip => (flip ? hush0() : snd.muted ? 'Sound off' : 'Sound on'),
    area: {
      get on() {
        return house.on;
      },
      set(v) {
        if (!v && house.inside(me.p)) mods0.go(V(-44, 3, 9), V(0, 3, 9));
        house.set(v);
        try {
          v ? localStorage.removeItem(TREEOFF) : localStorage.setItem(TREEOFF, '1');
        } catch {}
      }
    },
    caps: n => {
      G.caps = (G.caps || 0) + n;
      gain(n);
      hud();
      store();
    },
    me,
    snd,
    who: () => kids.id,
    be: id => be(id),
    changed: m => {
      if (m) RICH.value = 1.45 * m.colour;
      if (m) GRAIN.value = m.grain;
    },
    more: n => {
      setSwarm(Math.min(limit(), swarm.length + n));
      snd.chord([4, 6, 8], 0.05, 0.06);
      store();
      hud();
    },
    quests: QUESTS,
    saved: () => {
      try {
        return !!localStorage.getItem(OWN);
      } catch {
        return false;
      }
    },
    // your real progress is put aside before the first change, and can come back
    quest(f) {
      try {
        if (!localStorage.getItem(OWN)) localStorage.setItem(OWN, JSON.stringify(G));
      } catch {}
      f();
      G.mod = 1;
      later = null;
      giving = null;
      refort();
      snd.chord([0, 2, 4, 7, 9], 0.07, 0.08);
      store();
      hud();
    },
    back() {
      try {
        const o = JSON.parse(localStorage.getItem(OWN));
        if (!o) return;
        G = { ...fresh(), ...o, who: G.who };
        localStorage.removeItem(OWN);
      } catch {
        return;
      }
      later = null;
      giving = null;
      setSwarm(G.swarm);
      refort();
      store();
      hud();
      say('Your own progress is back.', 4);
    },
    get places() {
      return [
        ['Camp', V(wx(26.9), 2.6, wx(5.2)), V(0, 4, 0)],
        ['Antenna', V(topP.x + 6, 20, topP.z + 6), topP],
        ["Enola's stash", V(stash.at.x + 1, stash.at.y + 2, stash.at.z + 9), stash.at],
        ['The robot', V(HEAD.x - 16, 4, HEAD.z - 6), V(HEAD.x, 4, HEAD.z)],
        ['The relics', V(9, 2, 76), V(26, 6, 100)],
        ['The kat', V(-15, 2, 85), V(-40, 8, 86)],
        ['The clock', V(-13, 3, 114), V(-15, 11, 133)],
        ['The flip road', V(1, 3, 126), V(-4, 4, 110)],
        ['The gator crossing', V(25, 2.6, -30), V(12, 0, -31)],
        ['The scales', V(342, 3, 144), V(350, 8, 149.5)],
        ['Jesterday', V(178, 3, 64), V(202, 4, 62)],
        ['The carnival plaza', V(218, 3, 104), V(226, 2, 96)],
        ['The path to Ripio', V(44, 2.6, -29.8), V(68, 2, -34)],
        ['The Ripio sign', V(168, 2.6, -47), V(186.5, 5, -46.4)],
        ['The First Camp', V(62, 3, -86), V(66, 2, -104)],
        ['The First Camp\u2019s big fire', V(105, 3, -117), V(105, 1, -124)],
        ['The lamp line', V(104, 3, -141), V(98, 7, -148)],
        ['Ripio', V(199, 3, -46.4), V(240, 3, -46)],
        ['The junk store', V(0, 0, 0), V(1, 0, 0), 'junk'],
        ['The kart race', V(0, 0, 0), V(1, 0, 0), 'kart'],
        ['The Ripio crane', V(242, 3, -14), V(255.5, 10, -28)],
        ['The junk pit', V(317, 3, -114), V(340, 4, -114)],
        ...(house.on ? [['The treehouse', V(-66, 3, 8.5), V(TREE.x, 10, TREE.z)]] : [])
      ];
    },
    async go(p, look, k) {
      if (k) {
        const at = () => (k === 'kart' ? kart.onLap(kart.START - 9) : junk.spot);
        let q = at();
        if (!q) {
          closePanel();
          await mods0.go(V(199, 3, -46.4), V(240, 3, -46));
          junk.tick(0, false);
          q = at();
        }
        if (!q) return;
        const a = k === 'kart' ? { x: q.x + 2, z: q.z + 2 } : { x: junk.front.x, z: junk.front.z };
        p = V(a.x, 2, a.z);
        look = V(q.x, 2, q.z);
      }
      if (p.z > 8 && p.x > 112 && !jest.ready) {
        closePanel();
        say('Raising the tents of Jesterday. One moment.', 30);
        try {
          await new Promise(r => setTimeout(r, 60));
          jest.hurry();
          await jest.load(true);
        } catch {
          say('Jesterday could not be built. Try again.', 5);
          return;
        }
        toastT = 0;
      } else if (p.z < -80 && p.x < 168 && !first.ready) {
        closePanel();
        say('Lighting the lamps of the First Camp. One moment.', 30);
        try {
          await new Promise(r => setTimeout(r, 60));
          first.hurry();
          await first.load(true);
        } catch {
          say('The First Camp could not be built. Try again.', 5);
          return;
        }
        toastT = 0;
      } else if (p.z < 8 && (p.x > 168 || (p.x > 130 && p.z > -80)) && !rip.ready) {
        closePanel();
        say('Putting the junkyard together. One moment.', 30);
        try {
          await new Promise(r => setTimeout(r, 60));
          rip.hurry();
          await rip.load(true);
        } catch {
          say('Ripio could not be built. Try again.', 5);
          return;
        }
        toastT = 0;
      }
      if (kart.on) kart.leave();
      cab.off();
      if (play.run) play.stop(true);
      const f = $('#fade');
      f.classList.remove('go');
      void f.offsetWidth;
      f.classList.add('go');
      me.p.copy(p);
      W.collide(me.p, 0.6);
      me.p.y = Math.max(me.p.y, W.heightAt(p.x, p.z) + 1.2);
      me.v.set(0, 0, 0);
      me.yaw = Math.atan2(-(look.x - p.x), -(look.z - p.z));
      me.pitch = -0.1;
      gaze.cut();
      closePanel();
    },
    wear: {
      mine: () => showMine(),
      open: () => showWear(),
      all: () => {
        for (const w of WEAR) if (!stall.has(w[0])) (G.own ||= []).push(w[0]);
        store();
        snd.chord([0, 3, 5, 7], 0.06, 0.08);
      },
      bag: () => {
        const o = finds.bags
          .filter(o => !(G.bags || []).includes(o.i))
          .sort(
            (a, b) =>
              Math.hypot(a.c[1][0] - me.p.x, a.c[1][1] - me.p.z) - Math.hypot(b.c[1][0] - me.p.x, b.c[1][1] - me.p.z)
          )[0];
        if (!o) {
          say('Every suitcase is open already.');
          return;
        }
        const [x, z] = o.at ? [o.at.x, o.at.z] : o.c[1];
        mods0.go(V(x + 2.6, W.heightAt(x + 2.6, z) + 1.2, z + 1), V(x, W.heightAt(x, z) + 0.4, z), 0);
      }
    },
    night: {
      shop: k => nightX.shop(k),
      all: () => {
        const s = nights.st();
        s.discs = DISCS.map((_, i) => i);
        s.bulbs = ['rose', 'sea', 'party'];
        store();
        snd.chord([0, 3, 5, 7], 0.06, 0.08);
      },
      go: k =>
        k === 'bed'
          ? mods0.go(V(251, 2.4, -109.5), V(250.6, 2.5, -118), 0)
          : mods0.go(V(242, 2.4, -46.8), V(242, 2, -52.2), 0)
    },
    extras: () => [...extras.menu, ...camp1.menu(), ...jest.menu()],
    tinker: {
      shop: () => showBench(),
      all: () => {
        tinker.all();
        snd.chord([0, 3, 5, 7], 0.06, 0.08);
      },
      bus: () => {
        const c = tinker.C.at < 0 ? 0 : tinker.C.at,
          [, [x, z], a] = STOPS[c];
        mods0.go(V(x + Math.cos(a) * 3.4, 2.4, z - Math.sin(a) * 3.4), V(x, 2, z), 0);
      }
    },
    ginger: {
      shop: () => showGinger(),
      all: () => {
        const s = ginger.st();
        s.karts = ['cat', 'fox', 'gas', 'wisp'];
        s.rigs = RIGS.map(r => r[0]);
        s.bodies = Object.keys(BODIES);
        s.gear = SLOTS.flatMap(q => q[2].filter(p => p[1]).map(p => p[0]));
        for (const [, , L] of SLOTS) alone(L[junk.has(L[0][0]) || !L[1] ? 0 : 1][0]);
        s.plain = 0;
        kart.fresh();
        store();
        snd.chord([0, 3, 5, 7], 0.06, 0.08);
      }
    },
    async race() {
      const p = kart.onLap(kart.START);
      await mods0.go(V(p.x + 3, 1.8, p.z), V(p.x, 1, p.z));
      if (!rip.ready) return;
      if (!kart.built) kart.road();
      kart.enter();
      kart.begin();
    },
    junk: {
      shop: () => showJunk(),
      all: () => {
        const s = junk.state();
        for (const [id] of JUNK) if (!s.junk.includes(id)) s.junk.push(id);
        store();
        snd.chord([0, 3, 5, 7], 0.06, 0.08);
      },
      scrap: n => {
        junk.add(n);
        store();
        snd.coin(1);
      },
      glove: () => {
        junk.state().glove = 1;
        store();
        snd.chord([2, 4, 7], 0.06, 0.08);
      }
    },
    fight(k) {
      closePanel();
      play.start[k]();
    },
    steps: [
      ['auto', 'Automatic'],
      ['0', 'Lightest'],
      ['2', 'Medium'],
      [String(TOP), 'Best']
    ],
    beats: touch && [
      ['cool', 'Keeps the phone cool'],
      ['fast', 'Smoothest, runs warm']
    ],
    beat(id) {
      Q.gap = touch && id !== 'fast' ? 1000 / 30 : 0;
      keep.clear();
    },
    pin(id) {
      Q.cap = id === 'auto' ? 9 : +id;
      Q.top = 9;
      if (id !== 'auto') richness(+id);
      keep.clear();
    }
  },
  mods = makeMods(mods0);
// Y sends Kid 46 away, whatever he is in the middle of
function giveBack() {
  if (!playing || play.run?.kind !== 'forty') return false;
  play.stop(true);
  play.forty.calm();
  if (cine) cine = null;
  G.told.forty = 1;
  store();
  hud();
  snd.chord([0, 2, 4, 7, 9], 0.08, 0.14);
  say('The lights come back on. 46 will try again another night.', 5);
  return true;
}
function hush0() {
  snd.mute(!snd.muted);
  return ($('#snd').textContent = snd.muted ? 'Sound off' : 'Sound on');
}
function toggleMods() {
  if (giveBack()) return;
  if (panel === 'mods') return closePanel();
  if (!playing || cine || (play.run && play.run.kind === 'bells')) return;
  mods.draw();
  open('mods');
}
{
  let n = 0,
    t0 = 0;
  $('#tl').addEventListener('pointerdown', e => {
    if (e.target.closest('button')) return;
    const t = performance.now();
    n = t - t0 < 600 ? n + 1 : 1;
    t0 = t;
    if (n >= 5) {
      n = 0;
      toggleMods();
    }
  });
}
// on a phone the corner panel shows two lines, and the rest when it is tapped
{
  const B = document.body;
  B.classList.toggle('slim', SLIM);
  let t = 0;
  $('#tl').addEventListener('click', () => {
    if (!SLIM) return;
    clearTimeout(t);
    if (!B.classList.contains('tlopen')) {
      B.classList.add('tlopen');
      t = setTimeout(() => B.classList.remove('tlopen'), 9000);
    }
  });
  $('#menu').onclick = () => {
    $('#menu').blur();
    toggleMods();
  };
  $('#view').addEventListener('pointerdown', () => B.classList.remove('tlopen'));
}
// who you are can also be chosen before you start
function showWho() {
  document
    .querySelectorAll('#who button')
    .forEach(b => b.setAttribute('aria-pressed', b.dataset.id === (kids.busy ? kids.id : G.who)));
}
for (const [id, n] of WHO) {
  const b = document.createElement('button');
  b.className = 'b';
  b.type = 'button';
  b.dataset.id = id;
  b.textContent = n;
  b.onclick = async () => {
    b.classList.add('busy');
    await be(id);
    b.classList.remove('busy');
  };
  $('#whos').append(b);
}
showWho();
await tick(0.93, 'Lighting the candles');
makeCandles();
await tick(0.95, 'Lighting the candles');
const white = new THREE.Color(1, 1, 1),
  tmpC = new THREE.Color(),
  tint = new THREE.Color(0.15, 0.58, 1),
  mine = new THREE.Color(0.42, 0.78, 1),
  skies = [
    ['#3b2c4d', '#a583ac', '#f0a9b6'],
    ['#17404a', '#6fb3a8', '#ffd9a0'],
    ['#4a2b34', '#c08a86', '#ffc27a'],
    ['#1f2f5a', '#7f95cf', '#bcd0ff']
  ]
    .map(a => a.map(c => new THREE.Color(c)))
    .map(a => [a[0].multiplyScalar(0.62), a[1].multiplyScalar(0.5), a[2].multiplyScalar(0.52)]);
const dusks = [
  [0.3, 0.055, 0.16, 0.032, 0.028, 0.115],
  [0.34, 0.2, 0.05, 0.012, 0.062, 0.085],
  [0.46, 0.11, 0.03, 0.075, 0.022, 0.05],
  [0.06, 0.13, 0.36, 0.014, 0.026, 0.13]
].map(a => [new THREE.Color().setRGB(a[0] * 0.6, a[1] * 0.6, a[2] * 0.6), new THREE.Color().setRGB(a[3], a[4], a[5])]);
const redTip = 'Something red is blinking at the top of the old tower.';
const showPlay = () => {
  if (panel === 'play') return closePanel();
  if (!playing || cine || play.run) return;
  if (!G.done) return;
  play.list();
};

// ---- input
const keys = new Set(),
  stick = { id: null, x: 0, y: 0, ox: 0, oy: 0 },
  look = { id: null, x: 0, y: 0 };
let playing = false,
  panel = null,
  up = 0,
  giving = null,
  giveT = 0,
  focus = null,
  cine = null,
  toastT = 0,
  T = 0,
  saveT = 0,
  later = null,
  tipT = 0,
  viewing = null,
  tour = null;
const MOVE = {
  KeyW: 1,
  KeyA: 1,
  KeyS: 1,
  KeyD: 1,
  ArrowUp: 1,
  ArrowDown: 1,
  ArrowLeft: 1,
  ArrowRight: 1,
  Space: 1,
  KeyC: 1,
  ShiftLeft: 1,
  ShiftRight: 1
};
addEventListener('keydown', e => {
  if (e.metaKey || e.ctrlKey || e.altKey || !playing) return;
  if (e.target.closest && e.target.closest('button') && (e.code === 'Space' || e.code === 'Enter')) return;
  if (MOVE[e.code]) {
    keys.add(e.code);
    e.preventDefault();
  }
  if (e.repeat) return;
  if (MOVE[e.code]) tugs++;
  if (e.code === 'KeyE') act();
  if (e.code === 'KeyF') cab.driving ? cab.start() : find();
  if (e.code === 'KeyR') freeing = 1;
  if (e.code === 'KeyQ') blink();
  if (e.code === 'KeyV') wilds.hold();
  if (e.code === 'KeyM') toggleMap();
  if (e.code === 'KeyP') showPlay();
  if (e.code === 'KeyT') radio.toggle();
  if (e.code === 'KeyN') panel ? closePanel() : showBook();
  if (e.code === 'KeyY') toggleMods();
  if (e.code === 'KeyG') panel ? closePanel() : showMine();
  if (e.code === 'KeyX') cab.driving ? cab.out() : play.stop();
  if (e.code === 'Escape') closePanel();
});
addEventListener('keyup', e => {
  keys.delete(e.code);
  if (e.code === 'KeyR') freeing = 0;
});
addEventListener('blur', () => {
  keys.clear();
  up = freeing = 0;
});
document.addEventListener('visibilitychange', () => {
  if (document.hidden) {
    keys.clear();
    if (playing) store();
  }
});
addEventListener('pagehide', () => playing && store());
let beganT = -9,
  lookT = -9;
const cv = $('#view'),
  turn = (dx, dy, k) => {
    lookT = T;
    gaze.hand();
    me.yaw -= clamp(dx, -160, 160) * k;
    me.pitch = clamp(me.pitch - clamp(dy, -110, 110) * k, -1.15, 0.95);
  };
cv.addEventListener('pointerdown', e => {
  if (!playing) return;
  if (panel) {
    closePanel();
    return;
  }
  if (play.tap(e)) return;
  if (e.pointerType === 'touch') {
    if (e.clientX < innerWidth * 0.45 && stick.id === null) {
      Object.assign(stick, { id: e.pointerId, ox: e.clientX, oy: e.clientY, x: 0, y: 0 });
      const k = $('#stick');
      k.style.transform = `translate(${e.clientX - 56}px,${e.clientY - 56}px)`;
      k.classList.add('on');
    } else if (look.id === null) Object.assign(look, { id: e.pointerId, x: e.clientX, y: e.clientY });
  } else {
    Object.assign(look, { id: e.pointerId, x: e.clientX, y: e.clientY });
    try {
      const q = cv.requestPointerLock && cv.requestPointerLock();
      q && q.catch && q.catch(() => {});
    } catch {}
  }
  try {
    cv.setPointerCapture(e.pointerId);
  } catch {}
});
addEventListener('pointermove', e => {
  if (!playing) return;
  if (document.pointerLockElement === cv) {
    turn(e.movementX, e.movementY, 0.0023);
    return;
  }
  if (e.pointerId === stick.id) {
    let x = (e.clientX - stick.ox) / 52,
      y = (e.clientY - stick.oy) / 52;
    const l = Math.hypot(x, y);
    if (l > 1) {
      x /= l;
      y /= l;
    }
    stick.x = x;
    stick.y = y;
    $('#stick i').style.transform = `translate(${x * 36}px,${y * 36}px)`;
  } else if (e.pointerId === look.id) {
    turn(e.clientX - look.x, e.clientY - look.y, 0.0052);
    look.x = e.clientX;
    look.y = e.clientY;
  }
});
addEventListener('keyup', e => {
  if (e.code === 'KeyV') wilds.release();
});
addEventListener('mousedown', e => {
  if (e.button === 0 && document.pointerLockElement === cv && playing && !panel) wilds.hold();
});
addEventListener('mouseup', e => {
  if (e.button === 0) wilds.release();
});
addEventListener('blur', () => wilds.release(false));
{
  const b = $('#sling');
  b.addEventListener('pointerdown', e => {
    b.setPointerCapture(e.pointerId);
    wilds.hold();
    if (look.id === null) Object.assign(look, { id: e.pointerId, x: e.clientX, y: e.clientY });
  });
  for (const t of ['pointerup', 'pointercancel'])
    b.addEventListener(t, () => {
      wilds.release(t === 'pointerup');
      b.blur();
    });
}
const lift = e => {
  if (e.pointerId === stick.id) {
    stick.id = null;
    stick.x = stick.y = 0;
    $('#stick').classList.remove('on');
    $('#stick i').style.transform = '';
  }
  if (e.pointerId === look.id) look.id = null;
};
addEventListener('pointerup', lift);
addEventListener('pointercancel', lift);
for (const [id, d] of [
  ['#up', 1],
  ['#down', -1]
]) {
  const b = $(id);
  b.addEventListener('pointerdown', e => {
    up = d;
    b.setPointerCapture(e.pointerId);
  });
  for (const t of ['pointerup', 'pointercancel', 'lostpointercapture']) b.addEventListener(t, () => (up = 0));
}
$('#find').onclick = () => {
  find();
  $('#find').blur();
};
{
  const b = $('#free');
  b.addEventListener('pointerdown', e => {
    freeing = 1;
    b.setPointerCapture(e.pointerId);
  });
  for (const t of ['pointerup', 'pointercancel', 'lostpointercapture'])
    b.addEventListener(t, () => {
      freeing = 0;
      b.blur();
    });
  b.addEventListener('keydown', e => {
    if (e.code === 'Enter' || e.code === 'Space') freeing = 1;
  });
  b.addEventListener('keyup', () => (freeing = 0));
}
$('#act').onclick = () => act();
$('#blink').onclick = () => blink();
$('#mapb').onclick = () => toggleMap();
$('#plb2').onclick = () => showPlay();
$('#quit').onclick = () => play.stop();
$('#snd').onclick = () => hush0();

// ---- words on screen
// a small screen gets small notices: a slim line under the corner panel, one or two sentences at a time, gone as soon as it is read
const parts = [];
let quiet = 0;
const readIn = t => clamp(1 + t.length / 19, 1.5, 5),
  cutUp = t => {
    const out = [];
    for (const q of t.match(/[^.!?]+(?:[.!?]+[\u201d\u2019"]?|$)\s*/g) || [t]) {
      const l = out[out.length - 1];
      if (l && (l + q).trim().length <= 84) out[out.length - 1] = l + q;
      else out.push(q);
    }
    return out.map(q => q.trim()).filter(Boolean);
  };
function put(t, s) {
  const e = $('#say');
  e.textContent = t;
  e.classList.add('on');
  toastT = s;
  quiet = T;
}
// 46 and his mist keep away from somebody in the middle of something: a course, the treehouse, the vanishing tower, the kat's den, Ripio. And for a while after
const EDGE = {};
let inT = 0;
const BUSY = { kind: 'busy' };
let busyT = -99;
function busy() {
  const d = (x, z) => Math.hypot(me.p.x - x, me.p.z - z);
  if (
    kart.on ||
    cab.on ||
    (play.run && play.run.kind !== 'forty') ||
    house.run ||
    (house.on && meadow(me.p.x, me.p.z) < 2) ||
    vanish.clock !== null ||
    (vanish.here && d(TOWER.x, TOWER.z) < 12) ||
    d(DEN.x, DEN.z) < DEN.r + 6 ||
    me.p.x > 118 ||
    fishing.on ||
    climbs.some(c => c.run || c.carry || d(c.x, c.z) < 13)
  )
    busyT = T;
  return T - busyT < 25;
}
function say(t, s = 5) {
  if (!t) return;
  if (!SLIM) return put(t, s);
  parts.length = 0;
  const [a, ...b] = cutUp(t);
  parts.push(...b);
  put(a, b.length ? readIn(a) : Math.min(s, readIn(a)));
}
// a tip can wait: on a phone it never cuts another notice off, and never turns up in the middle of a climb, a fight or a game
const TELL = { bite: 1, ripwait: 1, edge: 1, caught: 1 },
  once = (k, t, s) => {
    if (G.told[k]) return;
    if (SLIM && !TELL[k] && (toastT > 0 || T - quiet < 9 || play.run || climbs.some(c => c.run))) return;
    G.told[k] = 1;
    say(t, s);
  };
// bottle caps: a big number where you look, and the counter jumps
let gainN = 0,
  gainT = 0;
function gain(n) {
  const e = $('#gain'),
    c = $('#caps');
  gainN += n;
  e.querySelector('b').textContent = '+' + gainN;
  e.classList.add('on');
  for (const [q, k] of [
    [e.querySelector('span'), 'hit'],
    [c, 'hit']
  ]) {
    q.classList.remove(k);
    void q.offsetWidth;
    q.classList.add(k);
  }
  snd.note(3 + Math.min(6, gainN), 0.05, 0.5);
  clearTimeout(gainT);
  gainT = setTimeout(() => {
    e.classList.remove('on');
    gainT = setTimeout(() => {
      gainN = 0;
    }, 420);
  }, 1500);
}
function hud() {
  $('#n').textContent = swarm.length;
  const bits = G.rip?.scrap || 0;
  $('#caps').innerHTML =
    (G.caps ? `<i class="cap"></i><b>${G.caps}</b> bottle ${G.caps === 1 ? 'cap' : 'caps'}` : '') +
    (bits || (rip.ready && me.p.x > 176 && me.p.z < 6) ? `<i class="bit"></i><b>${bits}</b> scrap` : '');
  $('#use').classList.toggle('on', swarm.length > 0);
  $('#find').disabled = swarm.length < COST;
  $('#lim').textContent = limit();
  $('#dots').innerHTML =
    lamps.map(l => `<i class="${isLit(l.i) ? 'on' : ''}" style="--f:${G.lan[l.i] / l.cost}"></i>`).join('') +
    `<b class="${G.done ? 'on' : ''}" style="--f:${G.ant / ANT}"></b>`;
  $('#dots').setAttribute('aria-label', `${litN()} of 8 lanterns lit. Antenna ${G.done ? 'lit' : 'dark'}.`);
  const coldF = fires.out();
  $('#goal').textContent =
    first.ready && first.inside(me.p)
      ? camp1.goal()
      : jest.ready && jest.inside(me.p)
        ? jest.goal()
        : relics.inside(me.p)
          ? `Relics: ${G.seen.length} of ${relics.list.length}`
          : coldF.length && !fort.inside(me.p)
            ? `Relight the fire at ${coldF[0].n}`
            : fort.inside(me.p) && !G.fortOn
              ? `Crew fort: ${fort.count()} of 5 lights`
              : G.done
                ? `Memories ${G.read.length} of ${mems.length}, keepsakes ${G.kept.length} of ${keeps.length}, stars ${play.stars()}`
                : G.wake
                  ? `Antenna: ${G.ant} of ${ANT}`
                  : `Lanterns lit: ${litN()} of 8`;
  $('#plb2').hidden = !G.done;
  $('#blink').textContent = G.wake && !(play.run && /dare|forty/.test(play.run.kind)) ? 'Call' : 'Blink';
}
function closePanel() {
  if (!panel) return;
  viewing = null;
  if (tour) {
    tour = null;
  }
  stand = null;
  if (fit) {
    fit = null;
  }
  $('#mem').classList.remove('low', 'side');
  const was = panel;
  setTimeout(() => {
    if (panel !== was) $('#' + was).classList.remove('side');
  }, 460);
  $('#' + panel).classList.remove('on');
  $('#' + panel).inert = true;
  panel = null;
  $('#sure').hidden = true;
  $('#over').hidden = false;
}
function open(id) {
  closePanel();
  panel = id;
  $('#' + id).inert = false;
  $('#' + id).classList.add('on');
  keys.clear();
  if (document.pointerLockElement) document.exitPointerLock();
}
function showMem(m) {
  $('#mt').textContent = m.n;
  const box = $('#ml');
  box.replaceChildren(
    ...m.l.map(t => {
      const p = document.createElement('p');
      p.textContent = t;
      if (/^remembered/.test(t)) p.className = 'by';
      return p;
    })
  );
  if (!G.read.includes(m.i)) {
    G.read.push(m.i);
    snd.chord([2, 4, 6, 9]);
    store();
    hud();
    if (G.read.length === mems.length) say('You found every memory in Enola.', 8);
  }
  $('#mc').textContent = `Memory ${G.read.length} of ${mems.length}`;
  open('mem');
  if (stash && m.n === "Enola's Stash") {
    $('#mem').classList.add('low', 'side');
    tour = { t: 0, a: Math.atan2(cam.position.x - stash.at.x, cam.position.z - stash.at.z), y: me.yaw };
  }
}
function showFort() {
  if (cine || play.run) return;
  $('#mt').textContent = CARD_FORT.n;
  $('#ml').replaceChildren(
    ...CARD_FORT.l.map(t => {
      const p = document.createElement('p');
      p.textContent = t;
      return p;
    })
  );
  $('#mc').textContent = 'The crew fort is awake';
  open('mem');
  $('#mem').classList.add('low');
  snd.chord([2, 4, 6, 9]);
}
function showRelic(o) {
  const R = RELICS[o.id];
  $('#mt').textContent = R.n;
  $('#ml').replaceChildren(
    ...[...R.l, `From: ${R.at}`].map((t, i, a) => {
      const p = document.createElement('p');
      p.textContent = t;
      if (i === a.length - 1) p.className = 'by';
      return p;
    })
  );
  const fresh = !G.seen.includes(o.id);
  asks.tell('relic', o.id);
  if (fresh) {
    G.seen.push(o.id);
    snd.chord([0, 3, 5, 8]);
    store();
    hud();
  }
  $('#mc').textContent = `Relic ${G.seen.length} of ${relics.list.length}`;
  open('mem');
  $('#mem').classList.add('low');
  if (fresh && G.seen.length === relics.list.length)
    later = { t: 0.1, f: () => say('You have stood under every relic.', 7) };
}
function showLore(L, n, m, place = 'Ripio') {
  $('#mt').textContent = L[1];
  $('#ml').replaceChildren(
    ...[...L[2], L[3]].map((t, i, a) => {
      const p = document.createElement('p');
      p.textContent = t;
      if (i === a.length - 1) p.className = 'by';
      return p;
    })
  );
  $('#mc').textContent = `${place} ${n} of ${m}`;
  open('mem');
  $('#mem').classList.add('low');
  hud();
}
function showKeep(k) {
  $('#mt').textContent = k.n;
  $('#ml').replaceChildren(
    ...k.l.map(t => {
      const p = document.createElement('p');
      p.textContent = t;
      return p;
    })
  );
  if (!G.kept.includes(k.i)) {
    G.kept.push(k.i);
    snd.chord([1, 3, 5, 8]);
    store();
    hud();
  }
  $('#mc').textContent = `Keepsake ${G.kept.length} of ${keeps.length}`;
  open('mem');
  $('#mem').classList.add('low');
  viewing = k;
  viewT = 0;
}
let viewT = 0;
document.querySelectorAll('.x').forEach(b => (b.onclick = closePanel));
$('#over').onclick = () => {
  $('#over').hidden = true;
  $('#sure').hidden = false;
  $('#no').focus();
};
$('#no').onclick = () => {
  $('#sure').hidden = true;
  $('#over').hidden = false;
};
$('#yes').onclick = () => {
  if (kart.on) kart.leave();
  cab.off();
  play.stop(true);
  G = fresh();
  fort.reset();
  later = cine = null;
  swarm.length = 0;
  fly.length = loose.length = 0;
  scout = null;
  hush = 0;
  giving = null;
  me.p.set(wx(26.9), 2.6, wx(5.2));
  me.v.set(0, 0, 0);
  me.yaw = Math.atan2(10.4, -13.4);
  gaze.cut();
  for (const l of lamps) l.k = 0;
  store();
  hud();
  closePanel();
  intro();
};
// where you are and which way you look
function mapMe(x, P, s = 1) {
  const [a, b] = P(me.p);
  x.translate(a, b);
  x.rotate(-me.yaw);
  x.scale(s, s);
  x.beginPath();
  x.moveTo(0, -17);
  x.lineTo(11, 12);
  x.lineTo(0, 6);
  x.lineTo(-11, 12);
  x.closePath();
  x.fillStyle = '#fff';
  x.strokeStyle = '#10181c';
  x.lineWidth = 4;
  x.stroke();
  x.fill();
}
function ripMap() {
  const c = $('#mapc'),
    x = c.getContext('2d');
  x.save();
  x.fillStyle = '#17302b';
  x.fillRect(0, 0, c.width, c.height);
  const w = c.height,
    dx = (c.width - w) / 2;
  x.translate(dx, 0);
  const P = rq.map(x, w);
  kart.map(x, P);
  cab.map(x, P);
  junk.map(x, P);
  ginger.map(x, P);
  tinker.map(x, P);
  nights.map(x, P);
  extras.map(x, P);
  chat.map(x, P);
  const disc = (p, r, f, s, t) => {
    const [a, b] = P(p);
    x.beginPath();
    x.arc(a, b, r, 0, 7);
    x.fillStyle = f;
    x.fill();
    if (s) {
      x.strokeStyle = s;
      x.lineWidth = 3;
      x.stroke();
    }
    if (t) {
      x.fillStyle = '#fff3dc';
      x.font = '700 15px system-ui,sans-serif';
      x.textAlign = 'center';
      x.fillText(t, a, b + 5);
    }
  };
  for (const l of rq.lore)
    if (l.p.x > 180) disc(l.p, 6, rq.state().seen.includes(l.id) ? '#bfe9e4' : '#141d21', '#bfe9e4');
  for (const d of rq.dead) disc(d.p, 6, rq.state().on.includes(d.i) ? '#fff0c0' : '#30343c', '#fff0c0');
  for (const s of rq.spots)
    disc(
      s.p,
      12,
      rq.lit(s.i) ? '#d8641e' : '#141d21',
      s.i === rq.next() ? '#fff3dc' : '#ffb27a',
      s.i < 6 ? String(s.i + 1) : 'R'
    );
  if (kart.at.x > 180) disc(kart.at, 11, '#3f9a94', '#efe4cd');
  disc(rq.climb, 12, rq.climb.done ? '#ffcf7a' : '#8a6a3a', '#efe4cd');
  mapMe(x, P);
  x.restore();
}
const world = makeWorldMap({
  W,
  me,
  snd,
  say,
  close: () => closePanel(),
  open() {
    if (panel !== 'map') toggleMap();
    world.tab(true);
  },
  // why you cannot leave just now, or nothing
  held: () =>
    cine
      ? 'In a moment. Something is happening here.'
      : play.run
        ? 'Finish this first, or stop it.'
        : kart.race
          ? 'Finish the race first.'
          : '',
  travel: (p, look) => mods0.go(p, look),
  scene,
  small: touch,
  ready: k => k === 'enola' || { first, ripio: rip, jest }[k].ready
});
function toggleMap() {
  if (panel === 'map') return closePanel();
  open('map');
  world.tab(false);
  if (camp1.map($('#mapc'), $('#mapc').getContext('2d'), P => mapMe($('#mapc').getContext('2d'), P, 1.15))) return;
  if (jest.map($('#mapc'), $('#mapc').getContext('2d'), P => mapMe($('#mapc').getContext('2d'), P, 1.15))) return;
  if (rip.ready && me.p.x > 120 && me.p.z < 20) return ripMap();
  const c = $('#mapc'),
    x = c.getContext('2d'),
    n = D.rows.length,
    q = c.width / 77,
    o = document.createElement('canvas'),
    y = o.getContext('2d');
  o.width = 154;
  o.height = 114;
  for (let r = 0; r < 114; r++)
    for (let kk = 0; kk < 154; kk++) {
      const k = kk - 34,
        a = k >> 1,
        b = r >> 1,
        u = wx(k / 2 + 0.25),
        v = wx(r / 2 + 0.25),
        f = Math.min(v > 50 ? beyond(u, v) : 99, house.on ? meadow(u, v) : 99);
      y.fillStyle =
        a >= 0 && a < n && b < n
          ? W.groundColor(a, b)
          : f < 1.5
            ? W.groundColor(k / 2, r / 2)
            : (k * 7 + r * 13) % 5
              ? '#17302b'
              : '#1d3a31';
      y.fillRect(kk, r, 1, 1);
    }
  x.imageSmoothingQuality = 'high';
  x.drawImage(o, 0, 0, c.width, c.height);
  x.fillStyle = 'rgba(8,16,20,.42)';
  x.fillRect(0, 0, c.width, c.height);
  x.strokeStyle = '#a08672';
  x.lineWidth = Math.max(1.6, q * 0.6);
  x.lineCap = 'round';
  for (const w of W.boards.walks) {
    x.beginPath();
    for (const p of w.pts) x.lineTo((p.x / S + 35) * q, (p.z / S + 18) * q);
    x.stroke();
  }
  x.fillStyle = '#a08672';
  for (const o of W.items)
    if (/^(walk|jetty|river-dock|rope)/.test(o.k)) {
      const L = /long/.test(o.k)
        ? [1, 3]
        : /broken/.test(o.k)
          ? [1, 3.5]
          : /rail/.test(o.k)
            ? [1, 2]
            : /rope/.test(o.k)
              ? [4, 0.6]
              : /jetty/.test(o.k)
                ? [1, 2]
                : /dock/.test(o.k)
                  ? [2, 2]
                  : [1, 1];
      const [w, h] = o.f ? [L[1], L[0]] : L;
      x.fillRect((o.x / S + 35 - w / 2) * q, (o.z / S + 18 - h / 2) * q, w * q, h * q);
    }
  const P = p => [(p.x / S + 35) * q, (p.z / S + 18) * q],
    disc = (p, r, f, s) => {
      x.beginPath();
      x.arc(...P(p), r, 0, 7);
      x.fillStyle = f;
      x.fill();
      if (s) {
        x.strokeStyle = s;
        x.lineWidth = 3;
        x.stroke();
      }
    };
  for (const l of lamps) {
    if (isLit(l.i)) {
      const [a, b] = P(l.p),
        g = x.createRadialGradient(a, b, 0, a, b, 62);
      g.addColorStop(0, 'rgba(255,190,90,.55)');
      g.addColorStop(1, 'rgba(255,190,90,0)');
      x.fillStyle = g;
      x.fillRect(a - 62, b - 62, 124, 124);
    }
    disc(l.p, 9, isLit(l.i) ? '#ffc45e' : '#141d21', '#ffc45e');
  }
  disc(topP, 11, G.done ? '#ff7cc4' : '#141d21', '#ff7cc4');
  for (const m of mems) disc(m.p, 6, G.read.includes(m.i) ? '#bfe9e4' : '#141d21', '#bfe9e4');
  for (const k of keeps) disc(k.p, 5, G.kept.includes(k.i) ? '#b9e07a' : '#141d21', '#b9e07a');
  for (const f of fires.fires) disc(f.p, 8, fires.left(f) > 0 ? '#ff6a2a' : '#30343c', '#ffb27a');
  if (G.done) for (const k in play.MARK) disc(play.MARK[k], 9, '#c39bff', '#f0e4ff');
  if (G.done) disc(redAt, 9, '#e8281e', '#ffc9bd');
  if (house.on) {
    const [a, b] = P(TREE);
    x.fillStyle = G.tree ? '#8fd06a' : '#3f7a45';
    x.strokeStyle = '#efe4cd';
    x.lineWidth = 3;
    x.beginPath();
    for (let i = 0; i < 7; i++) {
      const t = (i / 7) * 6.283;
      x.moveTo(a + Math.cos(t) * 13 + 9, b + Math.sin(t) * 13);
      x.arc(a + Math.cos(t) * 13, b + Math.sin(t) * 13, 9, 0, 7);
    }
    x.stroke();
    x.fill();
    x.beginPath();
    x.arc(a, b, 13, 0, 7);
    x.fill();
    x.fillStyle = '#c9553f';
    x.beginPath();
    x.moveTo(a - 11, b);
    x.lineTo(a, b - 11);
    x.lineTo(a + 11, b);
    x.fill();
    x.fillStyle = '#ffd38a';
    x.fillRect(a - 7, b, 14, 9);
  }
  {
    const e = { x: 56, z: -44 },
      [a, b] = P(e);
    x.save();
    x.font = '800 30px system-ui,sans-serif';
    const w = x.measureText('First Camp').width;
    x.shadowColor = 'rgba(0,0,0,.5)';
    x.shadowBlur = 14;
    x.fillStyle = '#3f8f88';
    x.beginPath();
    x.roundRect(a - 8, b - 26, w + 74, 52, 26);
    x.fill();
    x.shadowBlur = 0;
    x.fillStyle = x.strokeStyle = '#fff6e6';
    x.fillText('First Camp', a + 14, b + 11);
    x.lineWidth = 5;
    x.lineCap = x.lineJoin = 'round';
    x.beginPath();
    x.moveTo(a + w + 40, b + 12);
    x.lineTo(a + w + 40, b - 12);
    x.moveTo(a + w + 30, b - 2);
    x.lineTo(a + w + 40, b - 12);
    x.lineTo(a + w + 50, b - 2);
    x.stroke();
    x.restore();
  }
  const east = (word, e, size, col) => {
    const [a, b] = P(e),
      k = size / 40;
    x.save();
    x.font = `800 ${size}px system-ui,sans-serif`;
    const w = x.measureText(word).width;
    x.shadowColor = 'rgba(0,0,0,.5)';
    x.shadowBlur = 14;
    x.fillStyle = col;
    x.beginPath();
    x.roundRect(a - 8, b - 34 * k, w + 92 * k, 68 * k, 34 * k);
    x.fill();
    x.shadowBlur = 0;
    x.fillStyle = x.strokeStyle = '#fff6e6';
    x.fillText(word, a + 20 * k, b + 14 * k);
    x.lineWidth = 6 * k;
    x.lineCap = x.lineJoin = 'round';
    x.beginPath();
    x.moveTo(a + w + 36 * k, b);
    x.lineTo(a + w + 66 * k, b);
    x.moveTo(a + w + 54 * k, b - 12 * k);
    x.lineTo(a + w + 66 * k, b);
    x.lineTo(a + w + 54 * k, b + 12 * k);
    x.stroke();
    x.restore();
  };
  east('Jesterday', { x: 51, z: 30 }, 30, '#8a5aa8');
  east('Ripio', { x: 47, z: -29.8 }, 40, '#d8641e');
  {
    const K = kart.at;
    for (const q of kart.spots) if (q.x < 150 && !q.out) disc(q, 6, '#3f9a94', '#efe4cd');
    if (K.x < 130) disc(K, 10, '#3f9a94', '#efe4cd');
  }
  for (const c of climbs) if (c.x < 150 && c.z > -75) disc(c, 11, c.done ? '#ffcf7a' : '#8a6a3a', '#efe4cd');
  if (vanish.here) disc(TOWER, 11, '#c9a4ff', '#ff7cc4');
  disc(stall.spot, 9, '#ff8fb8', '#fff0d8');
  for (const s of radio.spots) if (G.tins?.includes(s.i)) disc(s.p, 5, '#8f74c9', '#efe4cd');
  for (const o of relics.list)
    disc(o, o.id === 'vend' ? 9 : 11, G.seen.includes(o.id) ? '#6fb1ff' : '#141d21', '#6fb1ff');
  {
    const [a, b] = P(DEN);
    x.fillStyle = '#b48cf0';
    x.strokeStyle = '#efe4cd';
    x.lineWidth = 3;
    x.beginPath();
    x.moveTo(a - 22, b - 26);
    x.lineTo(a - 7, b - 13);
    x.lineTo(a + 7, b - 13);
    x.lineTo(a + 22, b - 26);
    x.lineTo(a + 23, b + 3);
    x.quadraticCurveTo(a + 16, b + 20, a, b + 20);
    x.quadraticCurveTo(a - 16, b + 20, a - 23, b + 3);
    x.closePath();
    x.fill();
    x.stroke();
    x.fillStyle = '#ffd13d';
    for (const s of [-1, 1]) {
      x.beginPath();
      x.ellipse(a + s * 9, b + 1, 6.5, 4.5, s * -0.4, 0, 7);
      x.fill();
    }
  }
  const [a, b] = P(me.p);
  x.save();
  x.translate(a, b);
  x.rotate(-me.yaw);
  x.beginPath();
  x.moveTo(0, -17);
  x.lineTo(11, 12);
  x.lineTo(0, 6);
  x.lineTo(-11, 12);
  x.closePath();
  x.fillStyle = '#fff';
  x.strokeStyle = '#10181c';
  x.lineWidth = 4;
  x.stroke();
  x.fill();
  x.restore();
}

// ---- the rules
function act() {
  if (panel === 'mem') return closePanel();
  if (viewing && !panel) return;
  if (!playing || cine || !focus) return;
  const f = focus;
  kids.meet(f, () => giving === f);
  if (f.play === 'bells' && !panel) return play.start.bells();
  if (f.play) return showPlay();
  if (f.x) return f.x();
  if (f.red) return press();
  if (f.keep) return showKeep(f.keep);
  if (f.card) return showFort();
  if (f.relic) return f.relic.id === 'vend' && G.seen.includes('vend') ? showShop() : showRelic(f.relic);
  if (f.fort && fort.early(f.fort)) return fort.sputter();
  if (f.rip && !rq.ready2(f.rip)) return rq.refuse(f.rip);
  if (f.mem) {
    if (!isLit(f.mem.near.i)) {
      snd.no();
      say('Too dark to read. Light the lantern closest to it first.');
      return;
    }
    return showMem(f.mem);
  }
  if (f.ant && !G.wake) {
    snd.no();
    say(`The antenna is asleep. It wakes when all 8 lanterns are lit: ${8 - litN()} to go.`);
    return;
  }
  if (!swarm.length) {
    snd.no();
    say('You have no fireflies to give. Go gently near the water and some will join you.');
    return;
  }
  giving = f;
  giveT = 0;
}
// spend three: they fly ahead to the closest thing you have not found yet, and wait for you
function find() {
  if (!playing || cine || panel) return;
  if (scout) {
    say('Your scouts are still out. Follow the bright green light.', 4);
    return;
  }
  if (swarm.length < COST) {
    snd.no();
    say(`It takes ${COST} fireflies to go looking.`, 4);
    return;
  }
  const near = a => a.reduce((b, q) => (!b || q.p.distanceTo(me.p) < b.p.distanceTo(me.p) ? q : b), null),
    k =
      (rip.ready &&
        me.p.x > 176 &&
        near(junk.bits.filter(b => b.t <= 0).map(b => ({ p: b.p, h: 0.6, done: () => b.t > 0 })))) ||
      near([
        ...keeps
          .filter(k => !G.kept.includes(k.i))
          .map(k => ({ p: k.p, h: k.h * 0.5 + 0.5, done: () => G.kept.includes(k.i) })),
        ...mems
          .filter(m => !G.read.includes(m.i) && isLit(m.near.i))
          .map(m => ({ p: m.p, h: 0.4, done: () => G.read.includes(m.i) }))
      ]) ||
      near(lamps.filter(l => !isLit(l.i)).map(l => ({ p: l.p, h: 1.2, done: () => isLit(l.i) }))) ||
      (G.done &&
        near(
          fort.spots
            .filter(s => !fort.lit(s.i) && !fort.early(s))
            .map(s => ({ p: s.p, h: 0.8, done: () => fort.lit(s.i) }))
        )) ||
      (G.done ? null : { p: topP, h: 1, done: () => G.done });
  if (!k) {
    say('There is nothing left to find. Enola has shown you everything.', 5);
    return;
  }
  for (let i = 0; i < COST; i++) swarm.pop();
  G.swarm = swarm.length;
  scout = { p: me.p.clone(), v: V(0, 1, 0), to: k, at: 0, t: 0 };
  snd.chord([2, 5, 9], 0.05, 0.1);
  say('Three of them know where something is. Follow the green light.', 5);
  store();
  hud();
}
function blink() {
  if (!playing || cine || cab.on) return;
  if (kart.on && junk.use('horn')) {
    if (junk.honk() && kart.race) say('Honk! Nine-Bolt ducks.', 1.5);
    return;
  }
  if (me.blink > (mods.M.blinks ? 0.75 : 0) || !play.blink()) return;
  if (kat.hunt && !kat.blink(kat.hunt)) return;
  kids.wave();
  me.blink = 1;
  snd.note(6, 0.06, 0.6);
  fort.blinked(me.p);
  if (life.dazzle(me.p, 13)) {
    snd.splash(0.8);
    once('dazzle', 'Dazzled! It went under.', 3);
  }
  {
    const hit = life.startle(me.p, 10);
    if (hit.duck) snd.quack(0.8);
    if (hit.frog) snd.croak(0.6);
    if (hit.heron) snd.flap(0.5);
  }
  if (G.wake) {
    let n = 0;
    for (const w of wild)
      if (!w.dead && w.p.distanceTo(me.p) < 19) {
        w.call = 5;
        w.scare = 0;
        hush = 0;
        n++;
      }
    if (n) snd.chord([5, 7, 9], 0.04, 0.12);
  }
}
function arrive(f) {
  if (f.rip) {
    if (rq.left(f.rip) > 0 && rq.feed(f.rip)) giving = null;
    store();
    return hud();
  }
  if (f.fort) {
    if (fort.feed(f.fort)) giving = null;
    return;
  }
  if (f.fire) {
    if (fires.feed(f.fire)) {
      giving = null;
      asks.tell('fire');
    }
    store();
    return hud();
  }
  if (f.ant) {
    G.ant++;
    snd.note(G.ant % 10, 0.07);
    if (G.ant === ANT) {
      G.done = true;
      say(D.antennaLine, 9);
      snd.chord([0, 2, 4, 5, 7, 9], 0.1, 0.2);
      cine = { t: 0, d: 9.5, ant: 1 };
      giving = null;
      const n = mems.length - G.read.length;
      later = {
        t: calmMotion ? 5 : 10.5,
        f: () => {
          say(
            n
              ? `Enola is awake, and so is the forest around it. ${n === 1 ? 'One memory is' : n + ' memories are'} still out there. Look for the pale blue lights.`
              : 'Enola is awake, and you found every memory in it. Green lights mark keepsakes.',
            10
          );
          G.told.play = 1;
          later = {
            t: 11,
            f: () => {
              say(playTip, 9);
              later = { t: 12, f: () => say(redTip, 9) };
            }
          };
        }
      };
    }
  } else {
    const l = f.lamp;
    G.lan[l.i]++;
    snd.note((G.lan[l.i] - 1) % 10, 0.08);
    if (isLit(l.i)) {
      snd.chord([0, 2, 4, 7], 0.08);
      giving = null;
      const n = litN();
      if (n === 8) {
        G.wake = true;
        say(D.wake, 8);
        snd.chord([0, 2, 3, 5, 7, 9], 0.09, 0.17);
        cine = { t: 0, d: 8.5 };
        later = {
          t: calmMotion ? 3.5 : 9.2,
          f: () => {
            G.told.call = 1;
            say(
              'New power: your blink now calls every firefly near you. You can carry 50. Fly to the top of the antenna.',
              10
            );
          }
        };
      } else say(l.line, 7);
    }
  }
  store();
  hud();
}
const tmp = V(0, 0, 0),
  t2 = V(0, 0, 0),
  warm = new THREE.Color('#ffae4d'),
  pink = new THREE.Color('#ff5fb0'),
  fogN = new THREE.Color('#11282f'),
  fogW = new THREE.Color('#3b2c4d').multiplyScalar(0.62),
  skyN = new THREE.Color('#5f8a99'),
  skyW = new THREE.Color('#a583ac').multiplyScalar(0.5),
  moN = new THREE.Color('#bccbd2'),
  moW = new THREE.Color('#f0a9b6').multiplyScalar(0.52);
const light = (i, p, r, c, k) => {
  U.L.value[i].set(p.x, p.y, p.z, r);
  U.C.value[i].copy(c).multiplyScalar(k);
};

const SNOW = ['#8fa9b8', '#a9bfca', '#dbe9f2']
    .map(c => new THREE.Color(c))
    .concat(new THREE.Color().setRGB(1.9, 2.3, 2.9)),
  GOLD = ['#e0a87c', '#d8a48c', '#ffc078', '#f0a070'].map(c => new THREE.Color(c)),
  FAIR = ['#55304c', '#b0707a', '#d0a080']
    .map(c => new THREE.Color(c))
    .concat(new THREE.Color().setRGB(0.5, 0.17, 0.13), new THREE.Color().setRGB(0.05, 0.022, 0.1)),
  TEAL = ['#0d2b31', '#2c5660', '#5d757c']
    .map(c => new THREE.Color(c))
    .concat(new THREE.Color().setRGB(0.03, 0.12, 0.125), new THREE.Color().setRGB(0.008, 0.04, 0.05)),
  BL = {
    fog: new THREE.Color().setRGB(0.075, 0.003, 0.004),
    sky: new THREE.Color().setRGB(0.022, 0.004, 0.008),
    gnd: new THREE.Color().setRGB(0.012, 0.001, 0.002),
    gnd0: U.gnd.value.clone(),
    moon: new THREE.Color().setRGB(1.25, 0.045, 0.035),
    dusk: new THREE.Color().setRGB(0.42, 0.012, 0.01),
    zen: new THREE.Color().setRGB(0.012, 0, 0.002)
  };
let topK = 0;
// what holds you up: earth, the boards, a deck you can step onto, or the water. A kid wades where it is shallow
const moved = (what, hit) => {
  if (what === 'fizz') {
    me.fizz = 0.7;
    snd.flap(0.7);
    snd.chord([5, 9, 12], 0.04, 0.04);
    return;
  }
  const { x, z } = me.p,
    on =
      kids.st.wade > 0.08
        ? 'water'
        : W.boards.at(x, z) > W.heightAt(x, z) + 0.04 || kids.st.low > W.heightAt(x, z) + 0.15
          ? 'wood'
          : 'earth';
  snd.step(on, what === 'jump' ? 0.55 : 0.7 + hit * 0.5);
  if (what === 'land') {
    snd.step(on, 0.5 + hit * 0.5);
    if (on === 'water') {
      life.ripple(x, z, 1.5, 1.8);
      snd.splash(0.3 + hit * 0.4);
    }
  }
};
const slipP = V();
const floorHere = () => {
  const { x, z } = me.p,
    g = W.heightAt(x, z),
    b = W.boards.at(x, z);
  return kids.on ? kids.ground(x, z, me.p.y - kids.floor) : Math.max(0.12, g, b);
};
function step(dt) {
  T += dt;
  U.time.value = T;
  if (later && (later.t -= dt) <= 0) {
    const f = later.f;
    later = null;
    f();
  }
  const go = playing && !panel && !cine;
  if (!playing) {
    // nobody is pushed about while the world is still being built
    me.p.copy(left.was);
    me.v.set(0, 0, 0);
  } else if ((left.t += dt) > 3 && !play.run) {
    // phones close a page without a word: the spot is written down as you go
    left.t = 0;
    if (me.p.distanceToSquared(left.was) > 1) {
      left.was.copy(me.p);
      store();
    }
  }
  // flight: everything eases in and out
  let ix = 0,
    iz = 0,
    iy = 0,
    slow = 1;
  if (go && !play.lock) {
    ix =
      (keys.has('KeyD') || keys.has('ArrowRight') ? 1 : 0) -
      (keys.has('KeyA') || keys.has('ArrowLeft') ? 1 : 0) +
      stick.x;
    iz =
      (keys.has('KeyS') || keys.has('ArrowDown') ? 1 : 0) - (keys.has('KeyW') || keys.has('ArrowUp') ? 1 : 0) + stick.y;
    iy = (keys.has('Space') ? 1 : 0) - (keys.has('KeyC') ? 1 : 0) + up;
    if (keys.has('ShiftLeft') || keys.has('ShiftRight')) slow = 0.18;
    const l = Math.hypot(ix, iz);
    if (l > 1) {
      ix /= l;
      iz /= l;
    }
  }
  {
    const q = Math.round(stick.x * 1.4) * 3 + Math.round(stick.y * 1.4);
    if (q !== stick.q) {
      stick.q = q;
      if (q) tugs++;
    }
  }
  const sy = Math.sin(me.yaw),
    cy = Math.cos(me.yaw),
    walker = kids.on && go && !play.lock && !mods.M.ghost && !kart.on && !cab.on,
    onFoot = kids.on && kids.hop.mode !== 'glide',
    push = Math.min(1, Math.hypot(ix, iz)),
    SP =
      (onFoot ? 1 : 12.5) *
      slow *
      play.speed *
      mods.M.speed *
      (fishing.has('fast') ? 1.35 : 1) *
      (stall.is('clock') ? 1.2 : 1) *
      (onFoot && stall.is('skates') ? 1.33 : 1) *
      (stall.is('tube') && W.heightAt(me.p.x, me.p.z) < -0.35 && me.p.y < 2.2 ? 1.6 : 1) *
      (!onFoot && stall.is('propeller') ? 1.25 : 1) *
      (nights.has('run') ? 1.45 : 1) *
      (onFoot && camp1.has('mustard') ? 1.25 : 1) *
      (!onFoot && camp1.has('chili') ? 1.33 : 1) *
      (me.rush > 0 ? 1 + 0.45 * Math.min(1, (me.rush = Math.max(0, me.rush - dt))) : 1) *
      (onFoot
        ? ((me.jog = push > 0.1 ? Math.min(1, (me.jog || 0) + dt / (stall.is('scarf') ? 0.2 : 1.4)) : 0),
          play.run
            ? 8.6
            : (3.4 + 3.4 * me.jog * me.jog * (3 - 2 * me.jog)) *
              (1 - kids.st.wade * (stall.is('snout') || stall.is('welly') ? 0 : 0.8))) /
          (1 + (stall.is('foxy') ? 0 : kids.hop.slope * 0.75))
        : 1);
  me.ix = ix;
  me.iz = iz;
  tmp.set((ix * cy + iz * sy) * SP, iy * SP * 0.68, (-ix * sy + iz * cy) * SP);
  // a course seen from the side is played flat: left, right and up. Nobody can wander off into the depth of it
  const lane = climbs.find(c => c.lane !== undefined && c.lane !== null)?.lane;
  if (lane !== undefined) {
    tmp.x += (-ix * SP - tmp.x) * sideW;
    tmp.z *= 1 - sideW;
    me.v.z *= 1 - damp(12, dt) * sideW;
  }
  if (walker) {
    const vy = me.v.y;
    me.v.lerp(
      tmp,
      damp(
        kids.hop.mode === 'jump' || kids.hop.mode === 'fall'
          ? 2.6
          : onFoot
            ? tmp.x * tmp.x + tmp.z * tmp.z > 0.1
              ? 7
              : 9
            : 4.2,
        dt
      )
    );
    if (kids.hop.mode !== 'glide' || !iy) me.v.y = vy;
    me.p.x += me.v.x * dt;
    me.p.z += me.v.z * dt;
  } else
    me.v.lerp(
      tmp,
      damp(onFoot ? (tmp.x * tmp.x + tmp.z * tmp.z > 0.1 ? 6 : 8.5) : tmp.lengthSq() > 0.1 ? 4.2 : 3.1, dt)
    );
  if (kart.on) {
    kart.drive(
      dt,
      ix,
      iz,
      keys.has('Space') || up > 0,
      go,
      keys.has('ShiftLeft') || keys.has('ShiftRight') || keys.has('KeyC') || up < 0
    );
    if (go && T - lookT > 0.9) {
      const [a] = kart.view(dt);
      me.yaw = a;
      me.pitch += (-0.24 - me.pitch) * damp(1.8, dt);
    }
  } else if (cab.on) {
    me.v.set(0, 0, 0);
    cab.steer(dt, ix, iz, iy, go);
    if (go) cab.look(dt, T - lookT);
  } else if (!walker) me.p.addScaledVector(me.v, dt);
  {
    const kind = play.run && play.run.kind,
      shut = kind && kind !== 'night';
    EDGE.shut = shut;
    EDGE.den = kind === 'kat';
    EDGE.pit = kind === 'heap';
    EDGE.tree = house.on;
    EDGE.rip = rip.ready;
    if (go && rip.ready && me.p.x > 184 && me.p.z < 6 && !G.told.scrap2) {
      once(
        'scrap2',
        `Gold stars mark scrap: gears, springs and bolts. Fly or walk over one to take it. ${touch ? 'The map shows' : 'M opens the map, which shows'} them all.`,
        9
      );
      hud();
    }
    EDGE.first = first.ready;
    EDGE.jest = jest.ready;
    let held = true;
    // fetched early and quietly: a computer does it while you find your feet, a phone when you turn towards the path
    if (
      go &&
      rip.state === 0 &&
      first.state !== 1 &&
      jest.state !== 1 &&
      (touch || Q.slow ? (me.p.x > 20 && me.p.z < 20) || kart.on : T - beganT > 4)
    )
      rip.load();
    // the First Camp when you turn towards its paths, and never both at once
    if (go && first.state === 0 && rip.state !== 1 && jest.state !== 1 && me.p.x > 50 && me.p.z < -20 && me.p.x < 175)
      first.load();
    // Jesterday when you set out on the way east, or turn off the track behind Ripio
    const roomy = !touch && !Q.slow,
      byWheel =
        rip.ready &&
        !kart.on &&
        me.p.x > (roomy ? 190 : 225) &&
        me.p.x < (roomy ? 330 : 275) &&
        me.p.z > (roomy ? -110 : -45);
    if (go && jest.state === 0 && rip.state !== 1 && first.state !== 1 && ((me.p.x > 47 && me.p.z > 14) || byWheel))
      jest.load();
    if (jest.state === 1 && ((me.p.x > 88 && me.p.z > 14) || (byWheel && me.p.z > 2 && me.p.x > 250))) {
      jest.hurry(true);
      if (go) once('jestwait', 'Mist over the way. Somewhere behind it a barrel organ is out of tune.', 5);
    }
    if (go && jest.ready && me.p.x > 126 && me.p.z > 20 && me.p.x < 290)
      once('jest', 'Jesterday. A whole carnival, and not one light on.', 8);
    if (first.state === 1 && me.p.z < -56 && me.p.x < 130) {
      first.hurry();
      if (go) once('firstwait', 'Mist between the trees. Behind it somebody is lighting lamps.', 5);
    }
    if (rip.state === 1 && me.p.x > 126 && me.p.z < 6) {
      rip.hurry();
      if (go && me.p.x > 134) once('ripwait', 'The mist is thick here. Something big is waking up behind it.', 5);
    }
    if (go && house.inside(me.p))
      once('tree', 'A tree that somebody lives in. The way up starts at the ring of green lights.', 7);
    if (!shut && climbs.some(c => c.id === 'flip' && (c.run || c.carry))) held = false;
    /* the sky road goes over the trees */ if (
      mods.M.ghost &&
      !shut &&
      (Math.hypot(me.p.x - 10, me.p.z - 20) < 135 ||
        (rip.ready && me.p.x > 54 && me.p.x < 335 && Math.abs(me.p.z + 55) < 95) ||
        (first.ready && me.p.x > 46 && me.p.x < 164 && me.p.z < -30 && me.p.z > -190) ||
        (jest.ready && me.p.x > 46 && me.p.x < 392 && me.p.z > 6 && me.p.z < 190))
    )
      held = false;
    if (held && playing && hold(me.p, me.v, dt, EDGE) && go) once('edge', 'Past here the forest is dark.');
    if (go && fort.inside(me.p)) {
      once('fort', G.fortOn ? '' : 'Beyond the trees, something huge is lying in a clearing.', 6);
      if (!G.told.fort2 && toastT <= 0)
        once(
          'fort2',
          'A robot head. The crew wired lights all around it: three poles, a fire, and one big light up on the water tower.',
          9
        );
    }
    if (go && !play.run && me.p.z > 50 && relics.inside(me.p)) {
      if (!G.told.field) once('field', 'A long clearing. Things from every corner of the world came to rest here.', 7);
      if (me.p.x < -14 && !G.told.den && toastT <= 0)
        once('den', 'The ground is shaking. Something very big lives at this end.', 6);
    }
    const w = fort.inside(me.p) ? 1 : relics.inside(me.p) ? 2 : jest.ready && jest.inside(me.p) ? 3 : 0;
    inT = w === wasIn ? 0 : inT + dt;
    if (inT > 0.6) {
      inT = 0;
      wasIn = w;
      hud();
    }
  }
  if (walker) {
    const ox = me.p.x - me.v.x * dt,
      oz = me.p.z - me.v.z * dt,
      go1 = Math.hypot(me.v.x, me.v.z) * dt,
      feet = me.p.y - kids.floor;
    // from the water, a boardwalk is a ledge: you climb it, you do not wade through it
    {
      const b = W.boards.at(me.p.x, me.p.z),
        c = W.boards.at(ox, oz);
      if (b > feet + 0.7 && b < feet + kids.tall + 0.1 && !(c > feet + 0.7 && c < feet + kids.tall + 0.1)) {
        me.p.x = ox;
        me.p.z = oz;
      }
    }
    // stopped short: slip round whichever side is open instead of leaning into it
    if (
      W.collideBody(me.p, feet, kids.tall, 0.3) &&
      push > 0.3 &&
      go1 > 0.004 &&
      Math.hypot(me.p.x - ox, me.p.z - oz) < go1 * 0.55
    ) {
      const a0 = Math.atan2(tmp.x, tmp.z);
      let best = null,
        most = go1 * 0.3;
      for (const a of [0.5, 0.9, 1.35])
        for (const s of me.slip > 0 ? [1, -1] : [-1, 1]) {
          slipP.set(ox + Math.sin(a0 + a * s) * go1, me.p.y, oz + Math.cos(a0 + a * s) * go1);
          W.collideBody(slipP, feet, kids.tall, 0.3);
          const on =
            (slipP.x - ox) * Math.sin(a0 + a * s) +
            (slipP.z - oz) * Math.cos(a0 + a * s) +
            (s === me.slip ? go1 * 0.25 : 0);
          if (on > most) {
            most = on;
            best = [slipP.x, slipP.z, s];
          }
        }
      if (best && (best[2] === me.slip || T - (me.slipT || -9) > 0.45)) {
        me.p.x = best[0];
        me.p.z = best[1];
        if (best[2] !== me.slip) me.slipT = T;
        me.slip = best[2];
      } else if (best) {
        me.p.x = ox;
        me.p.z = oz;
      }
    }
    // wedged between two things, or a thing and the edge: stand still instead of being passed back and forth
    if (push > 0.1) {
      const mx = me.p.x - ox,
        mz = me.p.z - oz,
        m = Math.hypot(mx, mz);
      if (
        m > 0.012 &&
        m < 0.13 &&
        mx * tmp.x + mz * tmp.z < 0 &&
        me.v.x * tmp.x + me.v.z * tmp.z > 0 &&
        !climbs.some(c => c.run || c.carry) &&
        !play.run &&
        !house.run
      ) {
        me.p.x = ox;
        me.p.z = oz;
      }
    }
    // and never thrown: a thing that pushes back does it over a few frames, and a push that changes sides every frame is evened out
    if (!climbs.some(c => c.run || c.carry) && !house.run && !rq.hang) {
      let mx = me.p.x - ox,
        mz = me.p.z - oz;
      const m = Math.hypot(mx, mz),
        most = Math.max(go1 * 1.25, 0.03) + 0.05;
      if (m > most && m < 3) {
        mx *= most / m;
        mz *= most / m;
        me.p.x = ox + mx;
        me.p.z = oz + mz;
      }
      if (push > 0.1) {
        const L = Math.hypot(tmp.x, tmp.z) || 1,
          px = -tmp.z / L,
          pz = tmp.x / L,
          lat = mx * px + mz * pz,
          was = me.lat || 0;
        if (
          lat * was < 0 &&
          Math.min(Math.abs(lat), Math.abs(was)) > 0.006 &&
          Math.max(Math.abs(lat), Math.abs(was)) < 0.11
        ) {
          const k = (was - lat) * 0.5;
          me.p.x += px * k;
          me.p.z += pz * k;
        }
        me.lat = lat;
      } else me.lat = 0;
    }
    const railed = W.hold(me.p, ox, oz, feet);
    kids.move(dt, me, iy, {
      push,
      railed,
      x: tmp.x,
      z: tmp.z,
      still: !!play.run && !/kat|heap/.test(play.run.kind),
      say: moved
    });
  } else if (kart.on) kart.sync(dt);
  else if (!mods.M.ghost && !cab.on) W.collide(me.p, 0.42);
  const gy = walker || kart.on || cab.on ? -99 : floorHere() + kids.floor;
  if (me.p.y < gy) {
    me.p.y += (gy - me.p.y) * damp(14, dt);
    me.v.y = Math.max(0, me.v.y);
  }
  if (me.p.y > (house.on ? 27 + 9 * clamp((70 - Math.hypot(me.p.x - TREE.x, me.p.z - TREE.z)) / 25, 0, 1) : 27))
    me.p.y += (27 - me.p.y) * damp(6, dt);
  // a course seen from the side: looking about is allowed a little way, and the view settles back by itself, never in a tug of war with the hand on the mouse
  {
    const c = climbs.find(c => c.view && c.run);
    sideGo = !!c;
    if (c) sideC = c;
    if (c && go) {
      const off = Math.atan2(Math.sin(me.yaw - Math.PI), Math.cos(me.yaw - Math.PI)),
        rest = ease(clamp((T - lookT - 0.6) / 2.4, 0, 1)),
        lim = 3.15 - 2.6 * sideW;
      me.yaw += clamp(off * (1 - damp(3.4, dt) * rest), -lim, lim) - off;
      me.pitch = clamp(me.pitch + (-0.1 - me.pitch) * damp(2.6, dt) * rest, -1.15 + 0.65 * sideW, 0.95 - 0.73 * sideW);
    }
  }
  if (lane !== undefined && go) me.p.z += (lane - me.p.z) * damp(8, dt) * sideW;
  wilds.tick(dt, T, go);
  stall.tick(dt, T, go);
  fishing.tick(dt, T, go);
  vanish.tick(dt, T, go);
  house.tick(dt, T, go && !play.run, mods.bent());
  for (const c of climbs) c.tick(dt, T, go && !play.run, mods.bent());
  rq.tick(dt, T, go && !play.run);
  kart.tick(dt, go);
  cab.tick(dt, T, go, !!play.run || kart.on);
  junk.tick(dt, go);
  ginger.tick(dt, go);
  finds.tick(dt, T, go);
  tinker.tick(dt, T, go);
  if (go) world.tick(T);
  nights.tick(dt, T, go);
  extras.tick(dt, T, go);
  first.tick(dt);
  jest.tick(dt, T, go);
  if (fair && jest.ready && near3(JMID, 170)) {
    fair.tick(dt, T, go);
    jest.glow.step(dt, T, fair.state, cam.position);
  }
  camp1.tick(dt, T, go);
  chat.tick(dt, T, go);
  ripSign.tick(dt, T, cam.position);
  radio.tick(dt, T, go);
  asks.tick(dt, T, go);
  if (kids.on && go && G.kept.includes(FM) && !G.told.fm && toastT <= 0) {
    once(
      'fm',
      touch
        ? 'There is a spare hand radio here. Tap Radio to listen.'
        : 'There is a spare hand radio here. Press T to listen.',
      6
    );
  }
  {
    const t = asks.carrying,
      s = kart.clock
        ? kart.clock
        : cab.clock
          ? cab.clock
          : t
            ? `Lantern berry: ${Math.ceil(t.left)} s`
            : vanish.clock !== null
              ? `Tower: ${vanish.clock.toFixed(1)} s`
              : house.clock !== null
                ? `Climb: ${house.clock.toFixed(1)} s`
                : climbs.some(c => c.clock !== null)
                  ? `Climb: ${climbs.find(c => c.clock !== null).clock.toFixed(1)} s`
                  : camp1.clock || fair?.clock || '';
    if (s !== berryT) $('#berry').textContent = berryT = s;
  }
  {
    // in the kart the two buttons do kart things, and the jug shows what is left
    const on = kart.on ? 1 : 0;
    if (on !== padK) {
      padK = on;
      $('#up').textContent = on ? 'Jump' : 'Up';
      $('#down').textContent = on ? 'Juice' : 'Down';
      $('#juice').hidden = !on;
    }
    if (on) {
      const q = Math.round(kart.juice * 60);
      if (q !== juiceK) {
        juiceK = q;
        document
          .querySelectorAll('#juice i')
          .forEach((e, i) => e.style.setProperty('--f', clamp01(kart.juice * 3 - i)));
      }
      $('#juice').classList.toggle('dry', kart.dry > 0);
    }
  }
  $('#tune').hidden = !(kids.on && G.kept.includes(FM));
  if (fishing.has('call') && go && (callT -= dt) <= 0) {
    callT = 3;
    for (const w of wild)
      if (!w.dead && w.p.distanceTo(me.p) < 26) {
        w.call = 4;
        w.scare = 0;
      }
  }
  {
    const b = fishing.buff,
      t = b ? `${b.say} ${Math.floor(b.t / 60)}:${String(Math.floor(b.t % 60)).padStart(2, '0')}` : '';
    if (t !== buffT) $('#buff').textContent = buffT = t;
  }
  // the far clearing is fetched as you head for it
  if (playing && (askT -= dt) < 0) {
    askT = 0.5;
    if (me.p.z > 14 || play.run?.kind === 'kat') {
      relics.fetch(me.p.z > 50);
      if (me.p.z > 38) kat.load();
    }
  }
  const near = playing && (cam.position.z > 34 || play.run?.kind === 'kat');
  kat.tick(dt, T, play.run, near, go || (playing && !!cine));
  relics.hush = kat.song.on;
  relics.tick(dt, T, go, play.dark);
  me.pace = Math.hypot(me.v.x, me.v.z, me.v.y) / 12.5;
  me.calm = me.pace < 0.72 ? me.calm + dt : 0;
  me.blink = Math.max(0, me.blink - dt * (stall.is('whistle') ? 1.6 : 0.8));
  me.fizz = Math.max(0, (me.fizz || 0) - dt);
  // wild fireflies: rush and they bolt, go gently and they come
  hush = Math.max(0, hush - dt);
  const free = swarm.length < limit();
  let shy = false,
    full = false;
  for (const w of wild) {
    if (w.dead > 0) {
      w.dead -= dt;
      if (w.dead <= 0 && w.extra && G.done) w.dead = 30;
      if (w.dead <= 0) {
        let s,
          n = 0;
        if (w.home) s = w.home;
        else
          do s = Math.floor(Math.random() * 28);
          while (spotP(s).distanceTo(me.p) < 20 && n++ < 20);
        place(w, s);
      }
      continue;
    }
    w.call = Math.max(0, (w.call || 0) - dt);
    tmp.copy(me.p).sub(w.p);
    const d = tmp.length(),
      room = free && (w.call || (!hush && !G.done));
    if (
      go &&
      room &&
      G.got >= 6 &&
      d > 1.5 &&
      d < 4 &&
      me.pace > 0.85 &&
      !stall.is('yield') &&
      !w.call &&
      !w.scare &&
      !w.sure
    ) {
      w.scare = 0.9 + Math.random() * 0.4;
      w.sure = 6;
      shy = true;
    }
    w.sure = Math.max(0, (w.sure || 0) - dt);
    t2.copy(w.h).sub(w.p).multiplyScalar(0.7);
    t2.x += Math.sin(T * 0.9 + w.o) * 1.1;
    t2.y += Math.sin(T * 1.3 + w.o * 2) * 0.7;
    t2.z += Math.cos(T * 0.8 + w.o * 3) * 1.1;
    let k = 2;
    if (w.scare > 0) {
      w.scare = Math.max(0, w.scare - dt);
      t2.copy(tmp).multiplyScalar(-5.5 / Math.max(d, 0.5));
      t2.y = Math.abs(t2.y) * 0.3 + 0.8;
      if (w.p.distanceTo(w.h) > 13) t2.multiplyScalar(0.1);
      k = 4;
    } else if (
      go &&
      (w.call || (d < (stall.is('hook') ? 26 : 13) && me.calm > 0.15) || d < (stall.is('hook') ? 9 : 5))
    ) {
      if (room) {
        t2.copy(tmp).multiplyScalar((w.call ? 13 : 9) / Math.max(d, 0.6));
        if (d < 5) t2.addScaledVector(me.v, 0.9);
        t2.y += Math.sin(T * 5 + w.o) * 0.8;
        k = d < 5 ? 7 : 3;
        if (d < 2) {
          G.got++;
          w.dead = 26 + Math.random() * 16;
          addSwarm(w.p);
          G.swarm = swarm.length;
          snd.note(swarm.length % 10, 0.06, 1);
          hud();
          once(
            'caught',
            G.wake ? '' : 'It came to you. Your light reaches further now. Gather 8, then find a lantern on the water.',
            7
          );
          if (swarm.length >= limit()) say(`That's all you can carry: ${limit()}.`, 4);
          continue;
        }
      } else if (!free) full = d < 4;
    }
    w.v.lerp(t2, damp(k, dt));
    w.p.addScaledVector(w.v, dt);
    w.p.y = Math.max(w.p.y, Math.max(0, W.heightAt(w.p.x, w.p.z)) + 0.5);
    w.a += ((w.scare ? 0.14 : 1) - w.a) * damp(3, dt);
  }
  tipT -= dt;
  if (shy) {
    snd.scatter();
    if (tipT <= 0) {
      tipT = 14;
      say('Too fast! Let go of the keys for a second and they will come to you.', 5);
    }
  }
  if (go && free && !hush && G.got < 6 && !G.told.near && wild.some(w => !w.dead && w.p.distanceTo(me.p) < 12))
    once(
      'near',
      touch
        ? 'Fireflies! Lift your thumb and wait. They will fly to you.'
        : 'Fireflies! Let go of the keys and wait. They will fly to you.',
      7
    );
  // your swarm follows like a loose ribbon
  swarm.forEach((s, i) => {
    const a = T * (1.1 + (i % 5) * 0.16) + s.o,
      r = s.r + swarm.length * 0.012;
    tmp
      .set(
        me.p.x + Math.cos(a) * r - me.v.x * 0.07,
        me.p.y + 0.15 + Math.sin(a * 1.3 + i) * r * 0.55,
        me.p.z + Math.sin(a) * r - me.v.z * 0.07
      )
      .sub(s.p)
      .multiplyScalar(30);
    s.v.addScaledVector(tmp, dt).multiplyScalar(Math.exp(-7.5 * dt));
    s.p.addScaledVector(s.v, dt);
  });
  // letting go: they drift up and away, and leave you alone for a while
  if (freeing && go && swarm.length) {
    freeT -= dt;
    if (freeT <= 0) {
      freeT = 0.09;
      const s = swarm.shift();
      loose.push({
        p: s.p,
        v: V((Math.random() - 0.5) * 7, 2 + Math.random() * 2.5, (Math.random() - 0.5) * 7),
        t: 0,
        o: Math.random() * 9
      });
      hush = 25;
      G.swarm = swarm.length;
      snd.note(9 - (swarm.length % 10), 0.035, 0.8);
      hud();
      once(
        'free',
        G.wake
          ? 'Off they go. They will keep away until you call them.'
          : 'Off they go. They will keep their distance for a little while.',
        5
      );
    }
  } else freeT = 0;
  for (let i = loose.length - 1; i >= 0; i--) {
    const q = loose[i];
    q.t += dt;
    q.v.multiplyScalar(Math.exp(-0.35 * dt));
    q.p.addScaledVector(q.v, dt * (q.soft ? ease(clamp(q.t / 0.7, 0, 1)) : 1));
    q.p.x += Math.sin(q.t * 2 + q.o) * dt;
    if (q.t > 4.5) loose.splice(i, 1);
  }
  if (scout) {
    const s = scout,
      g = tmp.copy(s.to.p);
    g.y += s.to.h;
    const d = g.distanceTo(s.p),
      far = s.p.distanceTo(me.p);
    if (!s.at) {
      const lift = Math.min(3.5, d * 0.22);
      g.y += lift;
      g.sub(s.p)
        .normalize()
        .multiplyScalar(far > 13 ? 0 : Math.min(11, 2.5 + d * 1.6));
      s.v.lerp(g, damp(2.6, dt));
      s.p.addScaledVector(s.v, dt);
      W.collide(s.p, 0.3);
      if (d < 0.9) {
        s.at = 1;
        snd.chord([4, 7, 9], 0.05, 0.1);
      }
    } else {
      s.p.lerp(g, damp(3, dt));
      s.t += dt;
    }
    if (s.to.done() || s.t > 60) scout = null;
  }
  herd.yaw = me.yaw;
  herd.pace = me.pace;
  herd.others = crossing.others();
  herd.hunt =
    go &&
    !mods.M.calm &&
    !stall.is('stop') &&
    !stall.is('snout') &&
    !herd.others &&
    !(stall.is('flip') && me.pace < 0.08) &&
    (herd.fierce || (G.got > 3 && swarm.length > 0 && !giving && !(play.run && play.run.kind !== 'night')));
  play.update(dt, go);
  if (!panel) life.update(dt, herd);
  jolt += -jolt * damp(5, dt);
  flags.step(dt, me.p);
  lamps.forEach((l, i) => {
    const e = Math.exp(-l.p.distanceToSquared(me.p) * 0.22) * (go ? 1 : 0);
    l.vz += (-l.sz * 15 - l.vz * 1.1 + me.v.x * e * 0.7) * dt;
    l.vx += (-l.sx * 15 - l.vx * 1.1 - me.v.z * e * 0.7) * dt;
    l.sz = clamp(l.sz + l.vz * dt, -0.6, 0.6);
    l.sx = clamp(l.sx + l.vx * dt, -0.6, 0.6);
    l.hang.rotation.z = l.sz + Math.sin(T * 1.15 + i * 1.7) * 0.065;
    l.hang.rotation.x = l.sx + Math.sin(T * 0.83 + i * 2.3) * 0.04;
    const w = clamp(l.k * 1.1, 0, 1);
    l.wick.visible = w > 0.02;
    l.wick.scale.set(0.06 + 0.08 * w, 0.08 + 0.34 * w, 1);
  });
  {
    const p = U.puff.value,
      k = damp(8, dt);
    p.x += (me.p.x - p.x) * k;
    p.y += (me.p.y - p.y) * k;
    p.z += (me.p.z - p.z) * k;
    p.w += ((playing ? 0.4 + 0.75 * Math.min(1, me.pace) : 0) - p.w) * damp(4, dt);
  }
  fires.tick(dt, go && !fort.inside(me.p), play.dark);
  wonder.tick(dt, T, go);
  fort.tick(dt, T, go, play.dark);
  // what is close enough to use
  focus = null;
  if (go && !play.run) {
    let best = 9;
    const see = (p, reach, seen, f) => {
      const d = p.distanceTo(me.p);
      if (d > reach) return;
      const w = d - ((-(p.x - me.p.x) * sy - (p.z - me.p.z) * cy) / Math.max(d, 0.5)) * 1.8 + (seen ? 2.5 : 0);
      if (w < best) {
        best = w;
        focus = f;
      }
    };
    for (const l of lamps) if (!isLit(l.i)) see(l.p, 5.2, 0, { lamp: l, p: l.p });
    for (const m of mems) see(m.p, 4.4, G.read.includes(m.i), { mem: m, p: m.p });
    for (const k of keeps) see(k.p, 4, G.kept.includes(k.i), { keep: k, p: k.p });
    if (G.done) for (const k in play.MARK) see(play.MARK[k], 3.6, 0, { play: k, p: play.MARK[k] });
    see(redAt, 3.4, 0, { red: 1, p: redAt });
    for (const f of fires.fires)
      if (kids.on && !fires.low(f) && fishing.basket().length)
        see(f.p, 3.4, 0, { x: showCook, say: 'Cook your catch', p: f.p });
    if (!asks.carrying)
      wilds.seat.forEach((s, i) => {
        if (s.k > 0.5 && (G.moss || []).includes(i))
          see(s.p, 2.3, 0, { x: showAsks, say: 'Talk to the mosslings', p: s.p });
      });
    if (kids.on && G.kept.includes(FM)) {
      const s = radio.at();
      if (s) see(s.p, 3, 0, { x: () => radio.dig(s), say: 'Dig', p: s.p });
    }
    if (kids.on && vanish.k > 0.97 && !vanish.open)
      see(vanish.spot, 2.4, 0, { x: () => vanish.take(), say: 'Open the chest', p: vanish.spot });
    for (const s of house.spots()) see(s.p, s.r, 0, { x: s.x, say: s.say, p: s.p });
    for (const c of climbs) for (const s of c.spots()) see(s.p, s.r, 0, { x: s.x, say: s.say, p: s.p });
    rq.see(see);
    kart.see(see);
    if (!kart.on && !play.run) cab.see(see);
    junk.see(see);
    if (!kart.race) ginger.see(see);
    if (!kart.on && !play.run) {
      finds.see(see);
      tinker.see(see);
      world.see(see);
      nights.see(see);
      extras.see(see);
      camp1.see(see);
      if (jest.ready) {
        fair?.see(see);
      }
    }
    if (!play.run) chat.see(see);
    see(stall.spot, 3, 0, { x: showWear, say: 'Look at the masks', p: stall.spot });
    for (const f of fires.fires) if (fires.low(f)) see(f.p, 4.6, 0, { fire: f, p: f.p });
    for (const s of fort.spots) if (!fort.lit(s.i)) see(s.p, 5, 0, { fort: s, p: s.p });
    for (const o of relics.list) if (o.u) see(o.p, 5.2, G.seen.includes(o.id) && o.id !== 'vend', { relic: o, p: o.p });
    if (G.fortOn && fort.seq < 0) see(fort.card, 5, 2, { card: 1, p: fort.card });
    if (!G.done && topP.distanceTo(me.p) < 5.5) focus = { ant: 1, p: topP };
    if (onPile())
      focus = {
        x: handful,
        say: 'Grab 50 caps',
        p: tmp
          .copy(me.p)
          .setY(me.p.y - 0.7)
          .clone()
      };
  }
  if (radio.digging) focus = null;
  if (camp1.on) focus = go ? camp1.action() : null;
  if (fair?.on) focus = go ? fair.action() : null;
  if (kart.on) focus = go ? kart.action() : null;
  else if (cab.on) focus = go ? cab.action() : null;
  else if (fishing.on) focus = { x: () => {}, say: fishing.label, p: me.p };
  else if (!focus && !camp1.on && !fair?.on && fishing.water && go && !play.run)
    focus = { x: () => fishing.cast(), say: 'Cast a line', p: me.p };
  if (giving) {
    giveT -= dt;
    const out = fly.length,
      need = giving.rip
        ? rq.left(giving.rip) - out
        : giving.fort
          ? NEEDS[giving.fort.i] - fort.own()[giving.fort.i] - out
          : giving.fire
            ? (giving.fire.got ? giving.fire.need : fires.low(giving.fire) ? fires.wants(giving.fire) : 0) -
              giving.fire.got -
              out
            : giving.ant
              ? ANT - G.ant - out
              : giving.lamp.cost - G.lan[giving.lamp.i] - out;
    if (need <= 0 || giving.p.distanceTo(me.p) > 7) giving = null;
    else if (!swarm.length) {
      if (!out) {
        say(`${need} more to go. Your light is small now, so mind the dark.`);
        giving = null;
      }
    } else if (giveT <= 0) {
      giveT = giving.ant ? 0.07 : 0.12;
      const s = swarm.pop();
      G.swarm = swarm.length;
      fly.push({ a: s.p.clone(), p: s.p, f: giving, t: 0, o: Math.random() * 6 });
      hud();
    }
  }
  for (let i = fly.length - 1; i >= 0; i--) {
    const q = fly[i];
    q.t += dt / 0.85;
    const e = ease(Math.min(1, q.t));
    q.p.lerpVectors(q.a, q.f.p, e);
    q.p.y += Math.sin(e * Math.PI) * 1.3;
    q.p.x += Math.sin(e * 9 + q.o) * (1 - e) * e * 1.6;
    if (q.t >= 1) {
      fly.splice(i, 1);
      arrive(q.f);
    }
  }
  {
    const on = wilds.pick(),
      a = $('#aim');
    if (a.classList.contains('on') !== on) a.classList.toggle('on', on);
    if (on) a.style.setProperty('--k', wilds.S.pull.toFixed(3));
    const k = kids.on;
    if (document.body.classList.contains('kid') !== k) document.body.classList.toggle('kid', k);
  }
  const lab = $('#act');
  if (focus && !giving) {
    const l = focus.lamp,
      m = focus.mem;
    const t = focus.x
      ? focus.say
      : focus.relic
        ? !G.seen.includes(focus.relic.id)
          ? 'Look up'
          : focus.relic.id === 'vend'
            ? 'Use the machine'
            : 'Look again'
        : focus.card
          ? 'Read again'
          : focus.rip
            ? rq.ready2(focus.rip)
              ? `Give light: ${rq.left(focus.rip)} needed`
              : focus.rip.i === 6
                ? 'Try the radio tower'
                : `Try barrel number ${focus.rip.i + 1}`
            : focus.fort
              ? fort.early(focus.fort)
                ? 'Try the big light'
                : `Give light: ${NEEDS[focus.fort.i] - fort.own()[focus.fort.i]} needed`
              : focus.fire
                ? `${fires.left(focus.fire) <= 0 ? 'Relight' : 'Feed'} the fire: ${(focus.fire.got ? focus.fire.need : fires.wants(focus.fire)) - focus.fire.got} needed`
                : focus.play
                  ? 'Play'
                  : focus.red
                    ? 'Press the red button'
                    : focus.keep
                      ? G.kept.includes(focus.keep.i)
                        ? 'Look again'
                        : 'Look closer'
                      : m
                        ? isLit(m.near.i)
                          ? G.read.includes(m.i)
                            ? 'Read again'
                            : 'Read memory'
                          : 'Too dark to read'
                        : focus.ant
                          ? G.wake
                            ? `Give light: ${ANT - G.ant} needed`
                            : 'Antenna asleep'
                          : `Give light: ${l.cost - G.lan[l.i]} needed`;
    if (lab.dataset.t !== t) {
      lab.dataset.t = t;
      $('#actt').textContent = t;
    }
    lab.classList.add('on');
    lab.tabIndex = 0;
  } else {
    lab.classList.remove('on');
    lab.tabIndex = -1;
  }
  if (full)
    once(
      'full',
      touch
        ? 'You are full. Tap the corner panel to let some go, or to send three looking for something.'
        : 'You are full. Hold R to let some go, or press F to send three looking for something you missed.'
    );
  if (go && G.wake && !G.done && me.p.distanceTo(V(topP.x, 3, topP.z)) < 9)
    once('climb', 'Its lamp is at the very top. Hold ' + (touch ? 'Up' : 'Space') + ' to climb.');
  // lights
  const dk = play.dark,
    look46 = Math.max(dk, mods.red);
  renderer.toneMappingExposure = 1.25 - 0.2 * U.wake.value * (1 - dk);
  bloom.strength = (0.42 - 0.17 * U.wake.value * (1 - dk)) * (1 - 0.62 * U.day.value);
  U.wake.value += ((G.wake && play.charge < 0 ? 1 : 0) - U.wake.value) * damp(0.7, dt);
  const wk = U.wake.value,
    n = swarm.length;
  me.glow =
    (me.glow ?? 7) +
    (7.5 +
      Math.min(n, 15) * 0.72 * (1 - 0.5 * wk) * (1 - dk) +
      dk * 1.5 +
      (stall.is('bulb') ? 7.5 : 0) +
      (stall.is('lantern') ? 5 : 0) +
      (fishing.has('glow') || nights.has('glow') ? 8 : 0) +
      me.blink * 9 -
      (me.glow ?? 7)) *
      damp(3, dt);
  {
    const q = skies[G.nights % 4],
      e = damp(0.35, dt);
    fogW.lerp(q[0], e);
    skyW.lerp(q[1], e);
    moW.lerp(q[2], e);
    const h = dusks[G.nights % 4];
    U.dusk.value.lerp(h[0], e);
    U.zen.value.lerp(h[1], e);
  }
  U.fogC.value.lerpColors(fogN, fogW, wk);
  U.sky.value.lerpColors(skyN, skyW, wk);
  U.moonC.value.lerpColors(moN, moW, wk);
  U.blood.value = look46;
  if (look46 > 0) {
    U.fogC.value.lerp(BL.fog, look46);
    U.sky.value.lerp(BL.sky, look46);
    U.moonC.value.lerp(BL.moon, look46);
    U.dusk.value.lerp(BL.dusk, look46 * damp(2.5, dt));
    U.zen.value.lerp(BL.zen, look46 * damp(2.5, dt));
  }
  U.gnd.value.lerpColors(BL.gnd0, BL.gnd, look46);
  {
    const q = THREE.MathUtils.smoothstep(cam.position.x, 160, 196) * (1 - look46);
    if (q > 0) {
      U.fogC.value.lerp(TEAL[0], q);
      U.sky.value.lerp(TEAL[1], q);
      U.moonC.value.lerp(TEAL[2], q * 0.85);
      U.dusk.value.lerp(TEAL[3], q * damp(2.5, dt));
      U.zen.value.lerp(TEAL[4], q * damp(2.5, dt));
      // the more of the carnival is awake, the warmer its evening: teal gives way to plum and gold
      const w = q * jest.glow.mood;
      if (w > 0.001) {
        U.fogC.value.lerp(FAIR[0], w * 0.85);
        U.sky.value.lerp(FAIR[1], w * 0.8);
        U.moonC.value.lerp(FAIR[2], w * 0.6);
        U.dusk.value.lerp(FAIR[3], w * damp(2.5, dt));
        U.zen.value.lerp(FAIR[4], w * damp(2.5, dt));
      }
    }
  }
  const thick = dk > 0.02 ? 1 : mods.sky(dt, renderer);
  if (U.day.value > 0.01) {
    // by day the waking carnival stands in late gold light
    const w = THREE.MathUtils.smoothstep(cam.position.x, 160, 196) * jest.glow.mood * U.day.value;
    U.fogC.value.lerp(GOLD[0], w * 0.4);
    U.sky.value.lerp(GOLD[1], w * 0.4);
    U.moonC.value.lerp(GOLD[2], w * 0.5);
    U.dusk.value.lerp(GOLD[3], w * damp(5, dt) * 0.5);
  }
  if (camp1.snow > 0) {
    // somebody shook the globe: the whole world goes white
    const q = camp1.snow * (1 - look46) * 0.75;
    U.fogC.value.lerp(SNOW[0], q);
    U.sky.value.lerp(SNOW[1], q);
    U.moonC.value.lerp(SNOW[2], q * 0.7);
    U.gnd.value.lerp(SNOW[3], q);
  }
  play.glow(mine);
  const fg = playing ? 0.029 - Math.min(n, 15) * 0.0006 - wk * 0.004 + dk * 0.008 : 0.013;
  U.fogD.value += (fg * thick * mods.M.fog * (1 - 0.62 * house.high) - U.fogD.value) * damp(0.8, dt);
  light(
    0,
    wispAt,
    me.glow * Math.sqrt(mods.M.light),
    tmpC
      .copy(mine)
      .lerp(white, 0.4)
      .lerp(CREAM, sideK * 0.6),
    (playing ? 1.05 + Math.min(n, 15) * 0.045 + me.blink * 1.4 : 0) *
      mods.M.light *
      (1 - 0.74 * Math.min(1, U.day.value))
  ); // the sun does not need help
  const east = clamp((cam.position.x - 48) / 7, 0, 1),
    west = clamp((48 - cam.position.x) / 7, 0, 1),
    LENT = { 0: 1, 1: 1, 2: 1, 3: 1, 4: 1, 6: 1 },
    field = clamp((50 - cam.position.x) / 7, 0, 1),
    south = clamp((cam.position.z - 52) / 7, 0, 1) * field,
    north = Math.max(clamp((52 - cam.position.z) / 7, 0, 1), 1 - field);
  lamps.forEach((l, i) => {
    const f = G.lan[i] / l.cost,
      on = isLit(i);
    l.k +=
      ((l.out
        ? 0.03
        : on
          ? l.dim
            ? 0.16 + 0.1 * Math.sin(T * 9 + i)
            : 1
          : 0.13 + 0.03 * Math.sin(T * 1.6 + i) + f * 0.25) -
        l.k) *
      damp(2, dt);
    const fl = 1 + Math.sin(T * 7 + i * 9) * 0.035 + Math.sin(T * 13 + i) * 0.025;
    l.core.material.color.setRGB(
      0.05 + l.k * (3.2 - 1.3 * wk) * fl,
      0.025 + l.k * (1.05 - 0.45 * wk) * fl * (0.62 + 0.38 * Math.min(1, l.k * 1.6)),
      0.02 + l.k * 0.1
    );
    if (!(LENT[i] && east > 0) && !(south > 0 && SOUTH[i]))
      light(
        i + 1,
        l.p,
        8 + l.k * (17 - 5 * wk),
        warm,
        (l.k * (2.5 - 1.15 * wk) * fl + 0.06) * (LENT[i] ? west : 1) * (SOUTH[i] ? north : 1)
      );
  });
  if (cam.position.x > 300 && cam.position.z > 30) fort.light(light, clamp((cam.position.x - 300) / 8, 0, 1));
  else if (east > 0) jest.light(light, cam.position, T);
  if (south > 0) relics.light(light, south);
  const beamOn = G.done && play.charge < 0,
    lit = G.done ? Math.max(0, play.charge) * 0.9 : G.ant / ANT;
  topCore.material.color.setRGB(
    0.12 + (beamOn ? 5 : lit * 2),
    0.03 + (beamOn ? 1.3 : lit * 0.5),
    0.06 + (beamOn ? 2.8 : lit)
  );
  topK += ((beamOn ? 1.15 : lit * 0.9) - topK) * damp(2.5, dt);
  light(9, topP, 42, pink, topK);
  beamM.uniforms.k.value += ((beamOn ? 1 : 0) - beamM.uniforms.k.value) * damp(0.8, dt);
  beam.visible = beamM.uniforms.k.value > 0.01;
  const fk = 1 + Math.sin(T * 9) * 0.09 + Math.sin(T * 17) * 0.06 + Math.sin(T * 23.7) * 0.04,
    [fa, fb] = fires.fires,
    glowOf = f => 1.75 * fk * f.k * (1 + f.flare * 0.8) * (1 - dk);
  if (south > 0) {
    if (!kat.lamp(light, 10)) light(10, me.p, 1, warm, 0);
  } else if (!east) light(10, tmp.copy(fa.p).setY(fa.p.y + 0.5), 14, warm, glowOf(fa) * west * north);
  light(11, tmp.set(paper.x, paper.y + 2.4, paper.z), 13, warm, wk * 0.8);
  light(12, tmp.set(cars[1].x + 2.6, 0.6, cars[1].z), 11, warm, wk * 0.7);
  if (cam.position.distanceToSquared(fb.p) < cam.position.distanceToSquared(tmp.set(van.x, van.y, van.z)))
    light(13, tmp.copy(fb.p).setY(fb.p.y + 0.5), 14, warm, glowOf(fb));
  else light(13, tmp.set(van.x, van.y + 2, van.z + 3), 11, warm, wk * 0.7);
  rq.light(light, cam.position, T);
  camp1.light(light, cam.position, T);
  // draw the small lights
  pn = 0;
  dotK = 1 - 0.88 * dk;
  for (const w of wild)
    if (!w.dead) {
      const b = w.a * (0.62 + 0.38 * Math.sin(T * 2.6 + w.o * 5));
      dot(
        w.p,
        0.9 - 0.34 * wk - 0.2 * play.quiet,
        1,
        0.72,
        0.26,
        (0.25 + b * 0.9) * (1 - 0.3 * wk) * (1 - 0.8 * play.quiet)
      );
    }
  const dim = Math.min(1, Math.sqrt(12 / Math.max(1, swarm.length)));
  swarm.forEach((s, i) => {
    const q = play.quiet,
      far = i < 14 ? 1 : 0.55,
      k = i < 5 ? 1 - 0.55 * q : 1 - q;
    if (k > 0.02)
      dot(s.p, 0.4 * far * (1 - 0.3 * q), 1, 0.66, 0.22, (0.75 + 0.25 * Math.sin(T * 5 + s.o)) * dim * far * k);
  });
  loose.forEach(q => dot(q.p, 0.8, 1, 0.8, 0.32, ease(clamp((4.5 - q.t) / 2.5, 0, 1))));
  if (scout) {
    dot(scout.p, 3.2 + Math.sin(T * 5) * 0.4, 0.55, 1, 0.4, 0.85);
    for (let i = 0; i < 3; i++) {
      tmp.set(
        scout.p.x + Math.cos(T * 3 + i * 2.1) * 0.4,
        scout.p.y + Math.sin(T * 4 + i * 2) * 0.25,
        scout.p.z + Math.sin(T * 3 + i * 2.1) * 0.4
      );
      dot(tmp, 0.8, 0.8, 1, 0.5, 1);
    }
  }
  fly.forEach(q => dot(q.p, 1, 1, 0.72, 0.3, 1.2));
  for (const l of lamps)
    if (!isLit(l.i)) dot(l.p, 3.1 + Math.sin(T * 1.6 + l.i) * 0.3, 1, 0.5, 0.13, 0.4 + 0.1 * Math.sin(T * 1.6 + l.i));
    else dot(l.p, 5.5 - 2.3 * wk, 1, 0.6, 0.22, (0.2 - 0.08 * wk) * l.k);
  if (G.wake && !G.done) dot(topP, 5 + Math.sin(T * 2.4), 1, 0.3, 0.62, 0.5 + 0.3 * Math.sin(T * 2.4));
  if (beamOn) dot(topP, 7, 1, 0.4, 0.7, 0.28);
  for (const m of mems) {
    const r = G.read.includes(m.i),
      o = isLit(m.near.i);
    m.k += ((o ? 1 : 0.3) - m.k) * damp(2, dt);
    tmp.copy(m.p);
    tmp.y += Math.sin(T * 1.4 + m.i) * 0.16;
    dot(tmp, r ? 0.6 : 1.3, 0.6, 0.4, 1, 0.3 * m.k * (r ? 0.35 : 0.75 + 0.25 * Math.sin(T * 2 + m.i)));
  }
  showCandles(dt, dk);
  showRed(dt);
  if (mods.orbs.length) {
    mods.show(dot, dt, T);
    mods.light(light, me.p);
  }
  for (const c of candles) if (c.b > 0.03 && c.d < 60) dot(c.at, 2.4 + c.f * 1.1, 0.5, 0.2, 1, 0.3 * c.b);
  for (const k of keeps) {
    const hot = viewing === k ? 1 : focus && focus.keep === k ? 0.5 : 0;
    for (const m of k.mats) m.uniforms.hot.value += (hot - m.uniforms.hot.value) * damp(4, dt);
    if (k.spin && viewing === k) k.spin.rotation.y = Math.sin(viewT * 0.7) * 0.7;
    else if (k.spin) k.spin.rotation.y *= Math.exp(-2 * dt);
    if (k.globe && k.p.distanceTo(cam.position) < 24)
      for (let i = 0; i < 22; i++) {
        const a = i * 2.4 + T * 0.25,
          r = k.globe.r * Math.sqrt((i * 0.618) % 1),
          y = 1 - ((T * 0.13 + i * 0.37) % 1) * 1.5;
        tmp.set(k.p.x + Math.cos(a) * r, k.globe.y + y * k.globe.r, k.p.z + Math.sin(a) * r);
        dot(tmp, 0.05, 0.8, 0.9, 1, 0.8);
      }
  }
  for (const m of motes) {
    tmp.copy(m.p);
    tmp.x = wrap(tmp.x, cam.position.x);
    tmp.z = wrap(tmp.z, cam.position.z);
    tmp.x += Math.sin(T * 0.2 + m.o) * 3;
    tmp.y += Math.sin(T * 0.3 + m.o * 2);
    dot(tmp, 0.16, 0.5, 0.75, 0.8, 0.3);
  }
  if (playing) {
    dotK = 1;
    dot(tmp.copy(wispAt), 1.5 + me.blink * 3, tint.r, tint.g, tint.b, 0.22 + me.blink * 0.7);
    sparkT -= dt;
    if (sparkT <= 0 && spark.length < 3) {
      sparkT = 0.13;
      const a = Math.random() * 6.283;
      spark.push({ p: V(Math.cos(a) * 0.3, (Math.random() - 0.5) * 0.3, Math.sin(a) * 0.3), t: 0 });
    }
    for (let i = spark.length - 1; i >= 0; i--) {
      const q = spark[i];
      q.t += dt / 0.34;
      if (q.t >= 1) {
        spark.splice(i, 1);
        continue;
      }
      const e = 1 - ease(q.t);
      t2.copy(wispAt).addScaledVector(q.p, 1 + q.t * 0.25);
      dot(t2, 0.14 * e + 0.03, tint.r * 0.9 + 0.1, tint.g * 0.9 + 0.1, tint.b * 0.9 + 0.1, e * 0.7);
    }
    dotK = 1 - 0.88 * dk;
  }
  life.draw(dot, me.p);
  dotK = 1;
  play.draw(dot);
  wilds.draw(dot, T);
  stall.draw(dot, T);
  asks.draw(dot, T);
  vanish.draw(dot, T);
  house.draw(dot, T);
  for (const c of climbs) c.draw(dot, T);
  fires.draw(dot);
  fort.draw(dot, cam.position);
  rq.draw(dot, T, cam.position);
  kart.draw(dot, T, cam.position);
  cab.draw(dot, T, cam.position);
  junk.draw(dot, T, cam.position);
  ginger.draw(dot, T, cam.position);
  finds.draw(dot, T, cam.position);
  tinker.draw(dot, T, cam.position);
  nights.draw(dot, T, cam.position);
  extras.draw(dot, T, cam.position);
  camp1.draw(dot, T, cam.position);
  if (fair && jest.ready && near3(JMID, 170)) {
    fair.draw(dot, T, cam.position);
  }
  jest.draw(dot, T, cam.position);
  if (fair && jest.ready && near3(JMID, 170)) jest.glow.draw(dot, T);
  if (stall.is('goggles'))
    for (const b of junk.bits)
      if (b.t <= 0) {
        const d = b.p.distanceTo(cam.position);
        if (d < 70 && d > 4) {
          tmp
            .copy(b.p)
            .sub(cam.position)
            .multiplyScalar(3.4 / d)
            .add(cam.position);
          dot(tmp, Math.max(0.2, 5 / d) * (0.85 + 0.15 * Math.sin(T * 4 + d)), 0.45, 1, 0.85, 0.9);
        }
      }
  if (me.fizz > 0)
    for (let i = 0; i < 16; i++) {
      const u = (T * 2.2 + i / 16) % 1,
        a = i * 2.4;
      dot(
        tmp.set(me.p.x + Math.cos(a) * 0.25 * (1 + u), me.p.y - 0.35 - u * 1.5, me.p.z + Math.sin(a) * 0.25 * (1 + u)),
        0.38 * (1 - u),
        0.6,
        0.95,
        1,
        (1 - u) * me.fizz * 1.3
      );
    }
  chat.draw(dot, T, cam.position);
  ripSign.draw(dot, T, cam.position);
  if (near) relics.draw(dot, T);
  wonder.draw();
  PG.setDrawRange(0, pn);
  for (const k of ['position', 'col', 'sz']) PG.attributes[k].needsUpdate = true;
  body.visible = playing || woken;
  kids.size = mods.M.size;
  kids.head = mods.M.head ? 0.7 : 0;
  kart.show(cam.position);
  cab.show(dt, T, cam.position);
  junk.show(dt, T, cam.position);
  ginger.show(dt, T, cam.position);
  finds.show(dt, T, cam.position);
  tinker.show(dt, T, cam.position);
  nights.show(dt, T, cam.position);
  extras.show(dt, T, cam.position);
  camp1.show(dt, T, cam.position);
  kids.seat = kart.on ? kart.seat(seatO) : cab.seat() || fair?.seat || camp1.seat;
  {
    const w = kart.on && !calmMotion ? kart.rush : 0,
      was = wideK;
    wideK += (w - wideK) * damp(2.6, dt);
    if (Math.abs(wideK - was) > 1e-5) {
      cam.fov = (innerWidth < innerHeight ? 72 : 58) + 13 * wideK;
      cam.updateProjectionMatrix();
    }
  }
  kids.tick(dt, T, me, playing || woken, me);
  wilds.show(dt);
  stall.show(dt);
  fishing.show(dt, T, cam);
  radio.show(dt, T);
  asks.show(dt, T);
  vanish.show(dt, T);
  house.show(dt, T);
  for (const c of climbs) c.show(dt, T);
  rq.show(dt, T, cam.position);
  {
    const u = kids.on ? kids.tall : 0,
      a = me.yaw;
    sideK += ((u ? 1 : 0) - sideK) * damp(4, dt);
    const sd = 0.62 + 0.5 * wilds.aimK;
    tmp.set(Math.cos(a) * sd * u + Math.sin(a) * 0.3 * u, u * 0.42, -Math.sin(a) * sd * u + Math.cos(a) * 0.3 * u);
    wispOff.lerp(tmp, damp(5, dt));
    wispAt.copy(me.p).add(wispOff);
    wispAt.y += Math.sin(T * 2.3) * 0.07;
    kids.flame.tick(dt, me.p);
    wispAt.x += kids.flame.S.x;
    wispAt.y += kids.flame.S.y;
    wispAt.z += kids.flame.S.z;
  }
  body.position.copy(wispAt);
  if (Math.hypot(me.v.x, me.v.z) > 0.6) {
    const a = Math.atan2(-me.v.x, -me.v.z);
    me.face += Math.atan2(Math.sin(a - me.face), Math.cos(a - me.face)) * damp(7, dt);
  }
  body.rotation.set(-me.v.y * 0.03 - me.pace * 0.22, me.face + kids.flame.S.spin, 0);
  tint.setRGB(mine.r ** 2.2, mine.g ** 2.2, mine.b ** 2.2);
  wispM.uniforms.tint.value.copy(tint);
  wispM.uniforms.b.value = me.blink + Math.max(0, kids.flame.S.wide - 1) * 1.1;
  wisp.position.copy(body.position);
  {
    const dir = V(-me.v.x * 0.085, Math.max(0.4, 1 - me.v.y * 0.06), -me.v.z * 0.085).normalize(),
      sx = Math.cos(me.yaw),
      sz = -Math.sin(me.yaw),
      len = 0.125 * (1 + me.pace * 0.25) * kids.flame.S.tall;
    for (let i = 1; i < BONES; i++) {
      const sp = kids.flame.S.spin * 1.3 - i * 0.5,
        cu = Math.min(1, Math.abs(kids.flame.S.tall - 1) * 2) * 0.05 * i,
        w = (Math.sin(T * 4.2 - i * 0.85) * 0.1 * i) / BONES + (Math.sin(T * 6.7 - i * 1.3) * 0.045 * i) / BONES;
      t2.copy(dir).multiplyScalar(len * i);
      t2.x += sx * w + Math.cos(sp) * cu;
      t2.z += sz * w + Math.sin(sp) * cu;
      spine[i].lerp(t2, damp(13 - i * 1.2, dt));
    }
  }
  // camera
  armDt = dt;
  U.me.value.copy(me.p);
  gaze.tick(dt, wilds.aimK);
  if (!playing) {
    // the title lies over the very picture you go on with
    const c = camAt();
    U.near.value = 4.2;
    gaze.pose('me', c.p, gaze.look(c.p, c.l, gq), 1, dt);
  } else if (cine) {
    // the direction is turned, not the point looked at: a point that passes close by would whip the view round
    cine.t += dt;
    if (!cine.q) {
      cine.from ||= cam.position.clone();
      cine.q = gaze.angles(t2.set(0, 0, -1).applyQuaternion(cam.quaternion));
    }
    const k = cine.t / (calmMotion ? 3 : cine.d),
      e = ease(clamp(k * 2.4, 0, 1)),
      b = ease(clamp((k - 0.66) / 0.34, 0, 1)),
      a = gaze.yaw + (cine.spin ? (calmMotion ? 0 : ease(clamp(k, 0, 1)) * 6.283) : cine.t * 0.06);
    if (cine.hold) tmp.copy(cine.hold);
    else if (cine.spin) tmp.set(Math.sin(a) * 44, 31, Math.cos(a) * 44);
    else if (cine.at)
      tmp.set(
        cine.at.x + Math.sin(cine.t * 0.16) * 3.5,
        cine.at.y + cine.t * 0.18,
        cine.at.z + Math.sin(cine.t * 0.16) * 3.5
      );
    else if (cine.ant) tmp.set(topP.x + Math.sin(a) * 25, 9 + cine.t * 0.8, topP.z + Math.cos(a) * 25);
    else tmp.set(Math.sin(a) * 38, 25, Math.cos(a) * 38);
    t2.copy(cine.to ? cine.to : cine.ant ? V(topP.x, 21, topP.z) : V(0, 2, 0));
    const back = camAt(),
      p = cine.from.clone().lerp(tmp, e).lerp(back.p, b);
    const to = (cine.a = gaze.angles(t2.clone().sub(tmp), cine.a || cine.q)),
      end = (cine.b = gaze.angles(back.l.clone().sub(back.p), (b > 0 && cine.b) || to)),
      mid = i => {
        const q = cine.q[i] + (to[i] - cine.q[i]) * e;
        return q + (end[i] - q) * b;
      };
    gaze.pose(cine, p, gq2.setFromEuler(new THREE.Euler(mid(1), mid(0), 0, 'YXZ')), 0.9, dt);
    U.me.value.copy(p);
    if (k >= 1) cine = null;
  } else if (viewing) {
    viewT += dt;
    const k = viewing,
      dist = Math.max(2.1, k.h * (innerWidth < innerHeight ? 2.3 : 1.75)),
      a = Math.sin(viewT * 0.45) * 0.22;
    tmp
      .set(k.face.x * Math.cos(a) + k.face.z * Math.sin(a), 0.1, k.face.z * Math.cos(a) - k.face.x * Math.sin(a))
      .multiplyScalar(dist)
      .add(k.p);
    gaze.pose(k, tmp, gaze.look(tmp, t2.copy(k.p).setY(k.p.y - k.h * 0.3), gq), 1.5, dt);
    U.me.value.copy(cam.position);
    U.me.value.y += 0.1;
    U.near.value = 0.3;
    body.visible = body.visible && viewT < 0.5;
    pts.visible = true;
  } else if (fit) {
    // it finds the most open side, turns the kid to face you, and only sways there: nothing ever comes between
    fit.t += dt;
    const u = Math.max(0.9, kids.tall || 1.4),
      tall = innerWidth < innerHeight,
      r = tall ? 4 : 3.1,
      h = V(me.p.x, me.p.y + 0.1, me.p.z),
      arm = a => W.reach(h, t2.set(Math.sin(a), 0.11, Math.cos(a)).normalize(), r + 0.5) - 0.4;
    if (fit.a === undefined) {
      let best = -9;
      for (let i = 0; i < 24; i++) {
        const a = kids.face + (i * Math.PI) / 12,
          q = Math.min(...[-0.6, -0.3, 0, 0.3, 0.6].map(o => arm(a + o))) - 0.25 * (1 - Math.cos(a - kids.face));
        if (q > best) {
          best = q;
          fit.a = a;
        }
      }
    }
    const a = fit.a + (calmMotion ? 0 : Math.sin(fit.t * 0.5) * 0.42),
      turn = Math.atan2(Math.sin(fit.a - kids.face), Math.cos(fit.a - kids.face));
    kids.face += turn * damp(5, dt);
    const k = Math.max(1.2, Math.min(r, arm(a)));
    fit.r = fit.r ? fit.r + (k - fit.r) * damp(5, dt) : k;
    tmp.set(me.p.x + Math.sin(a) * fit.r, me.p.y + 0.35, me.p.z + Math.cos(a) * fit.r);
    t2.copy(me.p).setY(me.p.y + u * 0.05 - (tall ? 0.9 : 0));
    if (!tall) {
      t2.x -= (Math.cos(a) * 0.85 * fit.r) / r;
      t2.z += (Math.sin(a) * 0.85 * fit.r) / r;
    }
    U.near.value = 0.3;
    gaze.pose('fit', tmp, gaze.look(tmp, t2, gq), 1.4, dt);
  } else if (stand) {
    // while you choose, you look at your kart and not at the back of your own head
    stand.t += dt;
    const a = 0.3 + (calmMotion ? 0 : Math.sin(stand.t * 0.35) * 0.65),
      tall = innerWidth < innerHeight,
      r = tall ? 7.2 : 5.2,
      p = kart.at;
    tmp.set(p.x + Math.sin(a) * r, p.y + (tall ? 3 : 2), p.z + Math.cos(a) * r);
    t2.copy(p).setY(p.y + (tall ? -0.9 : 0.95));
    if (!tall) {
      t2.x -= Math.cos(a) * 1.25;
      t2.z += Math.sin(a) * 1.25;
    }
    U.near.value = 0.3;
    gaze.pose('stand', tmp, gaze.look(tmp, t2, gq), 1.6, dt);
    U.me.value.copy(p).setY(p.y + 3.4);
    body.visible = body.visible && stand.t < 0.4;
    pts.visible = true;
  } else if (tour) {
    // back away from the pile, then drift all the way round it
    tour.t += dt;
    const g = ease(clamp(tour.t / 3.2, 0, 1)),
      a = tour.a + (calmMotion ? 0 : Math.max(0, tour.t - 1.6 * (1 - Math.exp(-tour.t / 1.6))) * 0.15),
      tall = innerWidth < innerHeight,
      r = tall ? 10.5 : 7.6;
    tmp.set(
      stash.at.x + Math.sin(a) * r,
      stash.at.y + (tall ? 5.4 : 4.1) + (calmMotion ? 0 : Math.sin(tour.t * 0.21) * 0.5),
      stash.at.z + Math.cos(a) * r
    );
    t2.copy(stash.at);
    t2.y -= tall ? 1.9 : 0.5;
    if (!tall) {
      t2.x -= Math.cos(a) * 1.5;
      t2.z += Math.sin(a) * 1.5;
    }
    gaze.pose('tour', tmp, gaze.look(tmp, t2, gq), 3, dt);
    U.me.value.copy(stash.at).setY(stash.at.y + 5.2);
    body.visible = body.visible && g < 0.5;
    pts.visible = true;
  } else {
    U.near.value = 4.2;
    const own = play.view(),
      drv = cab.driving && !own,
      c =
        own ||
        (drv && cab.view(camAt(), gaze.yaw, gaze.pitch, innerWidth < innerHeight)) ||
        nights.view(chat.view(kat.view(sideView(camAt(), dt), dt)), dt);
    gaze.pose(own ? 'game' : drv ? 'cab' : 'me', c.p, gaze.look(c.p, c.l, gq), T - beganT < 0.2 ? 2.4 : 1.4, dt);
  }
  if (stash) stash.update(cam.position);
  rip.show(cam.position, first.show(cam.position) || jest.mine(cam.position));
  jest.show(cam.position);
  wisp.visible = body.visible;
  if (!body.visible) kids.hide();
  if (jolt > 0.01 && !calmMotion) {
    cam.position.x += Math.sin(T * 41) * jolt * 0.11;
    cam.position.y += Math.sin(T * 53) * jolt * 0.09;
  }
  U.eye.value.copy(cam.position);
  U.wisp.value.copy(me.p);
  if (toastT > 0 && (toastT -= dt) <= 0) {
    if (parts.length) {
      const t = parts.shift();
      put(t, readIn(t));
    } else $('#say').classList.remove('on');
  }
  if (playing && (saveT += dt) > 5) {
    saveT = 0;
    store();
  }
}
let callT = 0,
  buffT = '',
  berryT = '';
let wasIn = 0,
  askT = 0;
let sideK = 0;
const wispOff = V(0, 0, 0),
  wrap = (v, c) => c + ((((v - c + 55) % 110) + 110) % 110) - 55,
  gq = new THREE.Quaternion(),
  gq2 = new THREE.Quaternion();
let armDt = 0,
  armT = 0; // the camera for those courses runs on rails of its own. It follows the floor somebody stands on, not every hop, and nothing ever pulls it in
let sideC = null,
  sideGo = false,
  sideU = 0,
  sideW = 0;
const sideF = V(0, 0, 0),
  sideV = V(0, 0, 0);
function sideView(c, dt) {
  sideU = clamp(sideU + (sideGo ? dt / 0.9 : -dt / 1.1), 0, 1);
  if (!sideU) {
    sideW = 0;
    return c;
  }
  if (!sideW) {
    sideF.copy(me.p);
    sideV.set(0, 0, 0);
  }
  sideW = ease(sideU);
  const air = kids.hop.mode === 'jump' || kids.hop.mode === 'fall',
    gap = me.p.y - sideF.y,
    ty = air ? (gap > 2.1 ? me.p.y - 2.1 : gap < -0.5 ? me.p.y + 0.5 : sideF.y) : me.p.y;
  const wide = sideC && sideC.side,
    mid = wide ? clamp(me.p.x, sideC.x - wide, sideC.x + wide) : me.p.x;
  for (const [k, to, f] of [
    ['x', mid, 4.6],
    ['y', ty, 4],
    ['z', me.p.z, 4]
  ]) {
    const w = f,
      h = Math.min(dt, 0.05),
      a = (to - sideF[k]) * w * w - 2 * w * sideV[k];
    sideV[k] += a * h;
    sideF[k] += sideV[k] * h;
  } // it picks up speed and slows down, with no kick at either end
  const d = innerWidth < innerHeight ? 12.5 : 9.4,
    cp = Math.cos(gaze.pitch),
    q = sideF.clone().add(V(Math.sin(gaze.yaw) * cp * d, -Math.sin(gaze.pitch) * d + 0.9, Math.cos(gaze.yaw) * cp * d));
  if (wide) q.x = clamp(q.x, sideC.x - wide - 1, sideC.x + wide + 1);
  q.y = Math.max(q.y, Math.max(0, W.heightAt(q.x, q.z)) + 0.5);
  const l = sideF.clone();
  l.y += 0.55;
  return { p: c.p.clone().lerp(q, sideW), l: c.l.clone().lerp(l, sideW) };
}
function camAt() {
  const ak = wilds.aimK,
    d = (innerWidth < innerHeight ? 7.6 : 6.4) * (1 - 0.56 * ak) + kart.far * (0.7 + 1.1 * kart.rush),
    sn = Math.sin(gaze.yaw),
    cs = Math.cos(gaze.yaw),
    cp = Math.cos(gaze.pitch),
    o = V(sn * cp, -Math.sin(gaze.pitch), cs * cp),
    l = gaze.p.clone().add(V(-cs * 0.85 * ak, 0.75 + 0.2 * ak, sn * 0.85 * ak));
  const free = Math.max(0.9, house.arm(l, o, W.reach(l, o, d)));
  armT = performance.now(); // it comes in at once when a wall is in the way, and drifts back out when there is room
  const k = gaze.arm(free, armDt);
  const q = l.clone().addScaledVector(o, k);
  q.y = Math.max(q.y, Math.max(0, W.heightAt(q.x, q.z)) + 0.45);
  return { p: q, l: l.addScaledVector(o, -2) };
}

if (touch) Q.gap = 1000 / 30;
const GL = renderer.getContext(),
  keep = keeper(n => richness(n));
let last = 0,
  idleTo = 0;
function frame(t) {
  requestAnimationFrame(frame);
  if (window.ENOLA && window.ENOLA.hold) {
    last = t;
    return;
  }
  // two pictures still being drawn, or a breather after a heavy one: let the browser do its own work first
  if (Q.waiting > 1 || t < idleTo) return;
  const ms = t - last;
  // phones keep a steady, slower beat, and slower still behind a page of text: see Q.gap in pace.js
  if (Q.gap && ms < (panel ? Q.gap * 1.5 : Q.gap) - 5) return;
  last = t;
  if (ms > 5000) keep.clear();
  const dt = Math.min(0.05, Math.max(0.001, ms / 1000));
  if (Math.abs(farTo - Q.far) > 0.1)
    Q.far =
      farTo > 900 && Q.far > 130
        ? farTo
        : Q.far > 900
          ? 130
          : Q.far + ((farTo > 900 ? 160 : farTo) - Q.far) * damp(1.6, dt);
  Q.fade += (fadeTo - Q.fade) * damp(1.6, dt);
  const c = performance.now();
  step(dt * mods.slow);
  real?.step(dt);
  thinOut();
  comp.render();
  const cpu = performance.now() - c;
  Q.waiting++;
  after(GL, gpu => {
    Q.waiting--;
    Q.ms = gpu;
    if (gpu > 90) idleTo = performance.now() + Math.min(gpu * 0.5, 300);
    keep.seen(performance.now(), Math.max(cpu, gpu));
  });
}
document.addEventListener('visibilitychange', () => keep.clear());
function intro() {
  say(
    touch
      ? 'Left thumb flies, right thumb looks. Go gently: rushing scares the fireflies.'
      : 'Fly with WASD and look with the mouse. Space goes up, C goes down. Hold Shift to go gently.',
    9
  );
}
const playTip = touch
  ? 'There is more to do now. Tap Play for games and a new round every night.'
  : 'There is more to do now. Press P for games and a new round every night.';
function begin() {
  playing = true;
  beganT = T;
  if (G.who !== 'wisp' && kids.id !== G.who) be(G.who);
  snd.start();
  document.body.classList.add('play');
  $('#title').inert = true;
  hud();
  $('#begin').blur();
  if (left.ride && rip.ready && left.ride[0] > 47) {
    const [x, y, z, h] = left.ride;
    Object.assign(kart.A, { x, y: y + 0.1, z, h, a: h, v: 0 });
    kart.enter();
  }
  if (G.done) say(playTip, 8);
  else if (G.told.caught) say('Welcome back to Enola.', 4);
  else intro();
}
addEventListener('resize', size);
richness(0, true);
hud();
step(0.016);
for (let i = 0; i < 40; i++) step(0.05);
await tick(0.97, 'Almost there');
renderer.setRenderTarget(rt);
/* waiting here leaves the page free; drawing before the shaders are ready would freeze it until they are */ await Promise.race(
  [renderer.compileAsync(scene, cam).catch(() => {}), new Promise(r => setTimeout(r, 90000))]
);
renderer.setRenderTarget(null);
W.tile();
let warmList, warmed;
{
  // show everything once, one of each and a few at a time, so nothing has to be sent to the graphics chip in the middle of flight
  const all = [],
    back = [],
    t = new THREE.WebGLRenderTarget(16, 16, { type: THREE.HalfFloatType, samples: rt.samples });
  scene.traverse(o => {
    if (o === scene) return;
    back.push([o, o.visible, o.frustumCulled, o.isInstancedMesh ? o.count : 0]);
    const shown = o.isMesh || o.isPoints || o.isLine || o.isSprite;
    if (shown) {
      all.push(o);
      o.visible = true;
      o.frustumCulled = false;
      if (o.isInstancedMesh) o.count = Math.min(1, o.count);
    }
  });
  // a thing is only drawn when what holds it is shown, so each helping gets its own flat list
  const flat = new THREE.Scene(),
    tris = o => {
      const g = o.geometry;
      return g
        ? Math.min((g.index ? g.index.count : g.attributes.position?.count || 0) / 3, g.drawRange.count / 3) *
            (g.isInstancedBufferGeometry ? Math.min(g.instanceCount, 200) : 1) +
            1500
        : 1500;
    };
  scene.updateMatrixWorld(true);
  flat.matrixWorldAutoUpdate = false;
  Q.all = true;
  const kids = new Map(all.map(o => [o, o.children]));
  for (const o of all) o.children = [];
  warmList = all;
  warmed = await helpings(
    renderer,
    all,
    tris,
    part => {
      flat.children = part;
      renderer.setRenderTarget(t);
      renderer.render(flat, cam);
      renderer.setRenderTarget(null);
    },
    45000,
    f => tick(0.97 + 0.015 * f, 'Almost there')
  );
  for (const [o, c] of kids) o.children = c;
  flat.children = [];
  Q.all = false;
  t.dispose();
  for (const [o, v, f, n] of back) {
    o.visible = v;
    o.frustumCulled = f;
    if (o.isInstancedMesh) o.count = n;
  }
}
const thinOut = distances(scene, cam, touch);
W.keepTops();
if (!/[?&]keep/.test(location.search))
  letGo(warmList.slice(0, warmed).filter(o => o.geometry && !o.geometry.userData.land));
// if the graphics chip ever drops everything, there is nothing left here to give it again: save and start over
$('#view').addEventListener('webglcontextrestored', () => {
  if (playing) store();
  location.reload();
});
// left off on the way to Ripio or to the First Camp, or in one of them: all of it is built before you open your eyes, and you wake up on that very spot
const unbuilt = o =>
  edge(left.p.x, left.p.z, { shut: false, tree: false, rip: false, first: false, jest: false, ...o }) > -1;
// (which of them: the one whose ground the spot is on, and on a path between two the nearer one)
const needs =
  left.p && unbuilt({})
    ? left.p.z < -48 && left.p.x > 40 && left.p.x < (left.p.z < -80 ? 168 : 130)
      ? 'first'
      : [
          ['rip', { rip: true }],
          ['jest', { jest: true }],
          ['first', { first: true }]
        ].find(([, o]) => !unbuilt(o))?.[0] || (left.p.z >= 14 ? 'jest' : 'rip')
    : '';
const inFirst = needs === 'first',
  inJest = needs === 'jest';
if (needs) {
  try {
    let done = false;
    const job = (inFirst ? first : inJest ? jest : rip).load(true).then(() => (done = true));
    while (!done) {
      await Promise.race([job, new Promise(r => setTimeout(r, 120))]);
      bite = 0;
      await tick(
        0.985,
        inFirst
          ? 'Lighting the lamps of the First Camp'
          : inJest
            ? 'Raising the tents of Jesterday'
            : 'Putting the junkyard together'
      );
    }
    rip.rush = !inFirst && !inJest;
    for (let i = 0; i < 40 && !((inFirst || inJest || kart.built) && i > 12); i++) {
      step(0.016);
      bite = 0;
      await tick(0.965, inFirst || inJest ? 'Blowing on the embers' : 'Waking Ripio up');
    }
  } catch {}
  rip.rush = false;
}
if (left.p) me.p.copy(left.p);
me.v.set(0, 0, 0);
if (G.look) [me.yaw, me.pitch] = G.look;
if (G.who !== 'wisp' && kids.id !== G.who) await be(G.who);
woken = true;
// whoever has legs stands on them from the first moment on
if (kids.on) {
  me.p.y = kids.ground(me.p.x, me.p.z, me.p.y - kids.floor) + kids.floor;
  kids.hop.mode = 'ground';
}
left.was.copy(me.p);
gaze.cut();
for (let i = 0; i < 3; i++) step(0.016);
richness(
  await climb(
    renderer,
    n => richness(n, true),
    () => {
      thinOut();
      comp.render();
    },
    f => tick(0.985 + 0.015 * f, 'Almost there')
  ),
  true
);
bite = 0;
await tick(1, 'Ready');
$('#begin').textContent = G.told.caught || litN() ? 'Keep playing' : 'Play';
$('#begin').disabled = false;
$('#begin').onclick = begin;
document.body.classList.add('ready');
const loadMs = Math.round(performance.now() - LOADT);
requestAnimationFrame(t => {
  last = t;
  frame(t);
});
// `run` says how the game itself is doing on this computer: how long loading took, and which step of pace.js it holds
if (!new URLSearchParams(location.search).has('debug'))
  makeTell({
    G: () => G,
    store,
    idle: () => !panel && !cine && !play.run && !play.forty.dark,
    info: () => ({
      playing,
      load: loadMs,
      step: Q.level,
      ms: Math.round(Q.ms),
      slow: Q.slow,
      touch,
      w: innerWidth,
      h: innerHeight
    })
  }).start();
if (/[?&]debug/.test(location.search) && /[?&]ripio/.test(location.search))
  setTimeout(() => {
    begin();
    setTimeout(() => mods0.go(V(199, 3, -46.4), V(240, 3, -46)), 2500);
  }, 1500);
if (new URLSearchParams(location.search).has('debug'))
  window.ENOLA = {
    first,
    jest,
    camp1,
    LANES1,
    extras,
    tinker,
    nights,
    showBar,
    showLights,
    showDiscs,
    showPacks,
    showSlings,
    showBench,
    showStops,
    finds,
    give,
    dress,
    gaze,
    ripSign,
    ginger,
    showGinger,
    set later(v) {
      later = v;
    },
    kart,
    cab,
    chat,
    junk,
    showJunk,
    edge: (x, z) => edge(x, z, EDGE),
    world,
    stick,
    more: n => mods0.more(n),
    YARD,
    rip,
    rq,
    wayOut,
    ways: CAMPWAYS,
    get fair() {
      return fair;
    },
    ripioBounds,
    land: (x, z) => !fence(x, z, 18.6 * S, false) || !bounds(x, z),
    tower: vanish,
    climbs,
    house,
    pile,
    handful,
    onPile,
    radio,
    asks,
    showAsks,
    showBook,
    fishing,
    showCook,
    stall,
    WEAR,
    showWear,
    wilds,
    showShop,
    outside,
    beyond,
    pool: life,
    W0,
    fort,
    relics,
    kids,
    kat,
    mods,
    be,
    wonder,
    loadMs,
    fires,
    Q,
    richness,
    COST: SC,
    airMs: makeLife.airMs,
    scene,
    RICH,
    play,
    herd,
    flags,
    life,
    me,
    keeps,
    find,
    loose,
    setFree: v => (freeing = v),
    get scout() {
      return scout;
    },
    get viewing() {
      return viewing;
    },
    get G() {
      return G;
    },
    lamps,
    mems,
    candles,
    wild,
    swarm,
    topP,
    W,
    keys,
    step,
    render: () => comp.render(),
    get focus() {
      return focus;
    },
    get cine() {
      return cine;
    },
    act,
    blink,
    info: renderer.info,
    thinOut,
    get pr() {
      return pr;
    },
    cam,
    renderer,
    THREE,
    Build,
    KIND,
    U,
    real
  };
